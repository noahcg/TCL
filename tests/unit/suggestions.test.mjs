import { test } from 'node:test';
import assert from 'node:assert/strict';
import { suggestionEndpoint } from '../../api/suggest.js';

const origin = 'https://lounge.example';
const env = {
  VERCEL: '1', VERCEL_ENV: 'production', TCL_SITE_URL: origin,
  UPSTASH_REDIS_REST_URL: 'https://fixture.upstash.io', UPSTASH_REDIS_REST_TOKEN: 'store-token',
  TCL_SUGGEST_KEY: 'a'.repeat(64), RESEND_API_KEY: 'mail-token', TCL_SUGGEST_FROM: 'sender@example.org',
  TCL_SUGGEST_TO: 'private@example.org',
};

function request(body, { headers = {}, method = 'POST', url = origin, stream = false } = {}) {
  return new Request(url + '/api/suggest/', {
    method, headers: { Origin: url, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded',
      'X-Forwarded-For': '192.0.2.1', ...headers },
    ...(body === undefined ? {} : { body: typeof body === 'string' || stream ? body : new URLSearchParams(body) }),
    ...(stream ? { duplex: 'half' } : {}),
  });
}

test('rejects unsolicited origins, ambiguous fields, malformed encodings and unsafe email addresses before I/O', async () => {
  const endpoint = suggestionEndpoint(env, () => assert.fail('unexpected provider call'), () => {});
  assert.equal((await endpoint(request(undefined, { method: 'GET' }))).headers.get('allow'), 'POST');
  for (const headers of [{ Origin: 'https://other.example' }, { Origin: 'null' }, { 'Sec-Fetch-Site': 'same-site' },
    { 'Sec-Fetch-Site': 'cross-site' }]) {
    assert.equal((await endpoint(request({ topic: 'Grid' }, { headers }))).status, 403);
  }
  assert.equal((await endpoint(request({ topic: 'Grid' }, { url: 'https://unlisted.example' }))).status, 403);
  for (const headers of [{ 'Content-Type': 'application/json' }, { 'Content-Type': 'application/x-www-form-urlencoded; charset=utf-16' },
    { 'Content-Encoding': 'gzip' }]) {
    assert.equal((await endpoint(request({ topic: 'Grid' }, { headers }))).status, 415);
  }
  for (const body of ['topic=Grid&topic=Flex', 'topic=Grid&to=reader@example.org', 'topic=%ff', 'topic=%',
    'topic=Grid&%74opic=Flex', 'topic=', 'topic=+',
    { topic: 'a'.repeat(161) }, { topic: 'a', details: 'a'.repeat(2001) },
    { topic: 'a', email: 'reader@example.org\r\nBcc: a@example.org' },
    { topic: 'a', email: 'reader@example.org\n' }, { topic: 'a', email: 'reader@-example.org' }]) {
    assert.equal((await endpoint(request(body))).status, 400);
  }
  assert.equal((await endpoint(request({ website: 'filled' }))).status, 200);
  const missingOrigin = new Request(origin + '/api/suggest/', {
    method: 'POST', body: new URLSearchParams({ topic: 'Grid' }), headers: { Accept: 'application/json' },
  });
  assert.equal((await endpoint(missingOrigin)).status, 403);
});

test('limits upload bytes before parsing even without Content-Length', async () => {
  const endpoint = suggestionEndpoint(env, () => assert.fail('unexpected provider call'), () => {});
  const stream = new ReadableStream({
    start(controller) {
      const bytes = new TextEncoder().encode('topic=' + 'é'.repeat(6500));
      controller.enqueue(bytes);
      controller.enqueue(bytes);
    },
  });
  assert.equal((await endpoint(request(stream, { stream: true }))).status, 413);
  assert.equal((await endpoint(request({ topic: 'Grid' }, { headers: { 'Content-Length': '24001' } }))).status, 413);
});

test('keeps technical text intact and provider identities out of client responses and events', async () => {
  const calls = [];
  const events = [];
  const endpoint = suggestionEndpoint(env, async (url, options) => {
    calls.push({ url: String(url), ...options, body: JSON.parse(options.body) });
    return Response.json({ result: 'notify' });
  }, event => events.push(event));
  const details = '    <button>Demo</button>\n\t@supports (a: b) { .card:has(> img) { --色: "é"; } }\n';
  const response = await endpoint(request({ topic: '  How does :has() work?  ', details, email: 'reader+css@example.org' }));
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('access-control-allow-origin'), null);
  assert.equal(calls.length, 2);
  assert.match(calls[0].body[3], /^tcl:suggest:client:[a-f0-9]{64}$/);
  const record = JSON.parse(calls[0].body[8]);
  assert.equal(record.details, details);
  assert.deepEqual(calls[1].body.to, [env.TCL_SUGGEST_TO]);
  assert.equal(calls[1].body.reply_to, 'reader+css@example.org');
  assert.equal(calls[1].body.html, undefined);
  assert.match(calls[1].body.text, /--色/);
  assert.equal(calls[1].headers['Idempotency-Key'], 'tcl-suggest/' + record.id);
  assert.ok(calls.every(call => call.redirect === 'error'));
  assert.deepEqual(events, []);
});

test('handles provider outages, applies retry guidance, and keeps preview isolated', async () => {
  const events = [];
  const commands = [];
  const fetcher = async (url, options) => {
    commands.push(JSON.parse(options.body));
    if (String(url).includes('resend.com')) return new Response('provider-only details', { status: 429 });
    return Response.json({ result: commands.length === 1 ? 'notify' : 'OK' });
  };
  const endpoint = suggestionEndpoint(env, fetcher, event => events.push(event));
  assert.equal((await endpoint(request({ topic: 'Subgrid' }))).status, 200);
  assert.deepEqual(commands[2], ['SET', 'tcl:suggest:mail:cooldown', 'paused', 'EX', 1800]);
  assert.deepEqual(events, ['notification_unavailable']);

  for (const [result, status, retry] of [['client_limit', 429, '60'], ['inbox_limit', 429, '3600'],
    [undefined, 503, '60']]) {
    const restricted = suggestionEndpoint(env, async () => Response.json({ result }), () => {});
    const response = await restricted(request({ topic: 'Grid' }));
    assert.equal(response.status, status);
    assert.equal(response.headers.get('retry-after'), retry);
    assert.deepEqual(await response.json(), { ok: false });
  }
  const inboxOnly = suggestionEndpoint({ ...env, RESEND_API_KEY: '' }, async (url, { body }) => {
    assert.equal(String(url), 'https://fixture.upstash.io/');
    assert.equal(JSON.parse(body).at(-1), 'off');
    return Response.json({ result: 'stored' });
  }, () => assert.fail('inbox-only deployment logged a mail warning'));
  assert.equal((await inboxOnly(request({ topic: 'Grid' }))).status, 200);

  const unconfigured = suggestionEndpoint({}, () => assert.fail('unknown deployment used providers'), () => {});
  assert.equal((await unconfigured(request({ topic: 'Grid' }))).status, 503);

  const preview = suggestionEndpoint({ ...env, VERCEL_TARGET_ENV: 'preview' },
    () => assert.fail('preview used production services'), () => {});
  const native = new Request(origin + '/api/suggest/', { method: 'POST',
    headers: { Referer: origin + '/suggest/' }, body: new URLSearchParams({ topic: 'Grid' }) });
  const response = await preview(native);
  assert.equal(response.status, 303);
  assert.equal(response.headers.get('location'), '/suggest/thanks/');
});
