import { test } from 'node:test';
import assert from 'node:assert/strict';
import suggest from '../../api/suggest.js';

process.env.TCL_SUGGEST_FROM = 'sender@example.org';
process.env.TCL_SUGGEST_TO = 'private@example.org';

async function post(body, ip = '192.0.2.1') {
  const req = { method: 'POST', body, headers: {
    accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded', 'x-real-ip': ip,
  } };
  const res = {
    setHeader() {},
    writeHead(code) { this.code = code; return this; },
    end(json) { this.json = JSON.parse(json); },
  };
  await suggest(req, res);
  assert.deepEqual(res.json, { ok: res.code === 200 });
  return res.code;
}

test('suggestion validation, private mail routing and spam limits', async t => {
  const sent = [];
  const diagnostics = t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    sent.push(JSON.parse(options.body));
    return sent.length === 3 ? { ok: false, status: 403 } : { ok: true };
  });
  process.env.RESEND_API_KEY = 'fixture';
  const topic = 'CSS Grid';
  for (const body of [{ topic: ' ' }, { topic: ['a'] }, { topic: 'a'.repeat(161) },
    { topic, details: 'a'.repeat(2001) }, { topic, email: 'reader@example.org\r\nBcc: a@example.org' }]) {
    assert.equal(await post(body), 400);
  }
  assert.equal(await post({ topic, website: 'bot' }), 200);
  assert.equal(sent.length, 0);
  assert.equal(await post({ topic, to: 'visitor@example.org' }), 200);
  assert.deepEqual(sent[0].to, ['private@example.org']);
  assert.equal(sent[0].reply_to, undefined);
  assert.equal(await post({ topic, email: 'reader@example.org', details: 'Nested grids' }), 200);
  assert.equal(sent[1].reply_to, 'reader@example.org');
  assert.match(sent[1].text, /Nested grids/);
  assert.equal(await post({ topic }), 503);
  assert.deepEqual(diagnostics.mock.calls[0].arguments, ['Resend rejected the suggestion email', { status: 403 }]);
  assert.equal(await post({ topic }), 200);
  assert.equal(await post({ topic }), 200);
  assert.equal(await post({ topic }), 429);
  assert.equal(sent.length, 5);
});

test('missing delivery configuration is logged by name and kept out of the response', async t => {
  const diagnostics = t.mock.method(console, 'error', () => {});
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('mail service must not be called'));
  const sendingKey = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try {
    // A separate address gives this test its own throttling window.
    assert.equal(await post({ topic: 'Subgrid' }, '192.0.2.2'), 503);
    assert.deepEqual(diagnostics.mock.calls[0].arguments, [
      'Suggestion email is missing production settings', { missing: ['RESEND_API_KEY'] },
    ]);
    assert.equal(fetch.mock.callCount(), 0);
  } finally {
    if (sendingKey !== undefined) process.env.RESEND_API_KEY = sendingKey;
  }
});
