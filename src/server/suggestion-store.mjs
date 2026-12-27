import { createHmac, randomUUID } from 'node:crypto';
import { isIP } from 'node:net';

const prefix = 'tcl:suggest:';
// One operation across instances. The record is also the deduplication marker.
const intake = `
local attempts = tonumber(redis.call('GET', KEYS[1]) or '0')
if attempts >= 5 then return 'client_limit' end
if tonumber(redis.call('GET', KEYS[2]) or '0') >= 30 then return 'inbox_limit' end
if redis.call('INCR', KEYS[1]) == 1 then redis.call('EXPIRE', KEYS[1], 60) end
if redis.call('EXISTS', KEYS[3]) == 1 then return 'duplicate' end
if redis.call('INCR', KEYS[2]) == 1 then redis.call('EXPIRE', KEYS[2], 3600) end
redis.call('SET', KEYS[3], ARGV[1], 'EX', 2592000)
if ARGV[2] == 'off' then return 'stored' end
if ARGV[2] == 'hold' then return 'filtered' end
if redis.call('EXISTS', KEYS[4]) == 1 then return 'deferred' end
if tonumber(redis.call('GET', KEYS[5]) or '0') >= 12 then return 'deferred' end
redis.call('SET', KEYS[4], 'cooldown', 'EX', 300)
if redis.call('INCR', KEYS[5]) == 1 then redis.call('EXPIRE', KEYS[5], 86400) end
return 'notify'
`;

function networkAddress(address) {
  if (!address || address.includes('%')) return 'unavailable';
  if (isIP(address) === 4) return address;
  if (isIP(address) !== 6) return 'unavailable';
  const canonical = new URL(`http://[${address}]/`).hostname.slice(1, -1);
  if (canonical.startsWith('::ffff:')) {
    return canonical.slice(7).split(':').flatMap(word => {
      const value = Number.parseInt(word, 16);
      return [value >> 8, value & 255];
    }).join('.');
  }
  const [left, right] = canonical.split('::');
  const words = left ? left.split(':') : [];
  if (right !== undefined) {
    const tail = right ? right.split(':') : [];
    words.push(...Array(8 - words.length - tail.length).fill('0'), ...tail);
  }
  return words.slice(0, 4).join(':');
}

export function suggestionStore(env, fetcher = fetch) {
  const url = new URL(env.UPSTASH_REDIS_REST_URL);
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  const secret = env.TCL_SUGGEST_KEY?.trim();
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.upstash.io') || url.href !== url.origin + '/' ||
      url.port || !token || !/^[a-f0-9]{64}$/i.test(secret ?? '')) throw new Error('Invalid intake configuration');

  async function command(...args) {
    const response = await fetcher(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
      redirect: 'error',
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) throw new Error('Intake store unavailable');
    const data = await response.json();
    if (data.error || data.result === undefined) throw new Error('Intake store rejected command');
    return data.result;
  }

  const digest = (purpose, value) => createHmac('sha256', Buffer.from(secret, 'hex')).update(purpose + '\0' + value).digest('hex');
  const cooldown = prefix + 'mail:cooldown';

  return {
    async save(data, address, mailEnabled) {
      const id = randomUUID();
      const record = JSON.stringify({ id, receivedAt: new Date().toISOString(), ...data });
      const normalized = [data.topic, data.details].map(value => value.normalize('NFC').replace(/\s+/gu, ' ').trim().toLowerCase());
      const duplicate = digest('content', JSON.stringify([...normalized, data.email.toLowerCase()]));
      // Keep link-heavy submissions in the private inbox for review.
      const links = (data.topic + '\n' + data.details).match(/https?:\/\/[^\s<>"'`]+/gi) ?? [];
      let mail = 'off';
      if (mailEnabled) mail = new Set(links).size >= 3 ? 'hold' : 'send';
      const status = await command('EVAL', intake, 5,
        prefix + 'client:' + digest('ip', networkAddress(address)), prefix + 'inbox:hour',
        prefix + 'record:' + duplicate, cooldown, prefix + 'mail:day', record, mail);
      if (!['client_limit', 'duplicate', 'inbox_limit', 'stored', 'filtered', 'deferred', 'notify'].includes(status)) {
        throw new Error('Unknown intake result');
      }
      return { id, status };
    },
    async pauseMail() {
      if (await command('SET', cooldown, 'paused', 'EX', 1800) !== 'OK') {
        throw new Error('Could not pause notifications');
      }
    },
  };
}

export function suggestionNotifier(env, fetcher = fetch) {
  const { RESEND_API_KEY, TCL_SUGGEST_FROM, TCL_SUGGEST_TO } = env;
  if (![RESEND_API_KEY, TCL_SUGGEST_FROM, TCL_SUGGEST_TO].every(value => value?.trim())) return null;
  return async (id, { topic, details, email }) => {
    try {
      const response = await fetcher('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_API_KEY.trim()}`, 'Content-Type': 'application/json',
          'Idempotency-Key': `tcl-suggest/${id}` },
        body: JSON.stringify({
          from: TCL_SUGGEST_FROM.trim(), to: [TCL_SUGGEST_TO.trim()], reply_to: email || undefined,
          subject: 'The Cascade Lounge — Article suggestion',
          text: [topic, details, email && `Reply to ${email}`].filter(Boolean).join('\n\n'),
        }),
        redirect: 'error',
        signal: AbortSignal.timeout(4000),
      });
      return response.ok;
    } catch { return false; }
  };
}
