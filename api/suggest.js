// Server only. Never return provider responses or include visitor input in headers other than Reply-To.
async function sendEmail({ topic, details, email }) {
  const missing = ['RESEND_API_KEY', 'TCL_SUGGEST_FROM', 'TCL_SUGGEST_TO']
    .filter(name => !process.env[name]?.trim());
  if (missing.length) {
    console.error('Suggestion email is missing production settings', { missing });
    return false;
  }

  const { RESEND_API_KEY, TCL_SUGGEST_FROM, TCL_SUGGEST_TO } = process.env;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY.trim()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: TCL_SUGGEST_FROM.trim(), to: [TCL_SUGGEST_TO.trim()], reply_to: email || undefined,
        subject: 'The Cascade Lounge — Article suggestion',
        text: [topic, details, email && `Reply to ${email}`].filter(Boolean).join('\n\n'),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error('Resend rejected the suggestion email', { status: response.status });
    return response.ok;
  } catch (error) {
    console.error(error?.name === 'TimeoutError' ? 'Suggestion email request timed out' : 'Suggestion email request failed');
    return false;
  }
}

// Best-effort per-instance throttling, bounded so stale addresses cannot accumulate.
const recent = new Map();
function limited(ip) {
  const now = Date.now();
  for (const [key, record] of recent) if (record.until <= now) recent.delete(key);
  if (!recent.has(ip)) {
    if (recent.size >= 2000) return true;
    recent.set(ip, { count: 0, until: now + 60000 });
  }
  return ++recent.get(ip).count > 5;
}

export async function handleSuggestion(req, res, deliver) {
  const finish = code => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.headers.accept?.includes('application/json')) {
      res.writeHead(code, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: code === 200 }));
    } else {
      res.writeHead(303, { Location: code === 200 ? '/suggest/thanks/' : '/suggest/#suggestion-error' }).end();
    }
  };
  if (req.method !== 'POST') return res.writeHead(405, { Allow: 'POST' }).end();
  if (req.headers['sec-fetch-site'] === 'cross-site') return finish(403);
  if (req.headers['content-type']?.split(';')[0] !== 'application/x-www-form-urlencoded') return finish(415);
  if (Number(req.headers['content-length']) > 24000) return finish(413);
  try {
    let body = req.body;
    if (body === undefined) {
      let raw = '';
      req.setEncoding('utf8');
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 24000) return finish(413);
      }
      body = Object.fromEntries(new URLSearchParams(raw));
    }
    const { topic, details = '', email = '', website } = body;
    if (website) return finish(200);
    if (![topic, details, email].every(value => typeof value === 'string') ||
        !topic.trim() || topic.length > 160 || details.length > 2000 || email.length > 254 ||
        (email && !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*$/i.test(email))) return finish(400);
    if (deliver === sendEmail && limited(req.headers['x-real-ip'] || req.socket.remoteAddress)) return finish(429);
    const sent = await deliver({ topic: topic.trim(), details: details.trim(), email });
    return finish(sent ? 200 : 503);
  } catch {
    return finish(503);
  }
}

export default function suggest(req, res) {
  return handleSuggestion(req, res, sendEmail);
}
