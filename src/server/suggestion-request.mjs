const MAX_BODY = 24_000;
const fields = new Set(['topic', 'details', 'email', 'website']);
const emailPattern = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

function verifiedOrigin(request, origins) {
  const target = new URL(request.url).origin;
  const site = request.headers.get('sec-fetch-site');
  if (!origins.includes(target) || (site && site !== 'same-origin')) return false;
  const origin = request.headers.get('origin');
  if (origin !== null) return origin === target;
  const referer = request.headers.get('referer');
  if (referer === null) return site === 'same-origin';
  try { return new URL(referer).origin === target; } catch { return false; }
}

async function readForm(body) {
  const reader = body?.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  let bytes = 0;
  let raw = '';
  if (reader) {
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > MAX_BODY) return null;
        raw += decoder.decode(value, { stream: true });
      }
      raw += decoder.decode();
    } finally {
      reader.releaseLock();
    }
  }
  const result = new Map();
  const decode = value => decodeURIComponent(value.replaceAll('+', ' '));
  for (const pair of raw.split('&', fields.size + 1)) {
    const separator = pair.indexOf('=');
    if (separator < 0) throw new Error('Invalid form field');
    const key = decode(pair.slice(0, separator));
    if (!fields.has(key) || result.has(key)) throw new Error('Invalid form field');
    result.set(key, decode(pair.slice(separator + 1)));
  }
  return result;
}

function response(request, status, retryAfter) {
  const headers = new Headers({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' });
  if (retryAfter) headers.set('Retry-After', String(retryAfter));
  if (status === 405) {
    headers.set('Allow', 'POST');
    return new Response(null, { status, headers });
  }
  if (request.headers.get('accept')?.includes('application/json')) {
    headers.set('Content-Type', 'application/json');
    return new Response(JSON.stringify({ ok: status === 200 }), { status, headers });
  }
  headers.set('Location', status === 200 ? '/suggest/thanks/' : '/suggest/#suggestion-error');
  return new Response(null, { status: 303, headers });
}

export async function handleSuggestion(request, { origins, accept, report = () => {} }) {
  const reject = (status, event, retryAfter) => {
    report(event);
    return response(request, status, retryAfter);
  };
  if (request.method !== 'POST') return response(request, 405);
  if (!verifiedOrigin(request, origins)) return reject(403, 'origin_rejected');
  const type = request.headers.get('content-type') ?? '';
  const encoding = request.headers.get('content-encoding');
  if (!/^application\/x-www-form-urlencoded(?:\s*;\s*charset\s*=\s*(?:"utf-8"|utf-8))?$/i.test(type) ||
      (encoding && encoding.toLowerCase() !== 'identity')) return reject(415, 'invalid_media_type');
  const length = request.headers.get('content-length');
  if (length !== null && !/^\d+$/.test(length)) return reject(400, 'invalid_form');
  if (Number(length) > MAX_BODY) return reject(413, 'payload_too_large');

  let form;
  try { form = await readForm(request.body); } catch { return reject(400, 'invalid_form'); }
  if (!form) return reject(413, 'payload_too_large');
  if (form.get('website')) {
    report('honeypot');
    return response(request, 200);
  }

  const topic = form.get('topic') ?? '';
  const details = (form.get('details') ?? '').replace(/\r\n?/g, '\n');
  const email = form.get('email') ?? '';
  if (!topic.trim() || topic.length > 160 || /[\u0000-\u001f\u007f-\u009f]/u.test(topic) ||
      details.length > 2000 || /[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/u.test(details) ||
      email.length > 254 || (email && (email.indexOf('@') > 64 || /\s/u.test(email) || !emailPattern.test(email)))) {
    return reject(400, 'invalid_form');
  }

  try {
    const outcome = await accept({ topic: topic.trim(), details, email });
    if (outcome === 'client_limit') return reject(429, outcome, 60);
    if (outcome === 'inbox_limit') return reject(429, outcome, 3600);
    return response(request, 200);
  } catch {
    return reject(503, 'intake_unavailable', 60);
  }
}
