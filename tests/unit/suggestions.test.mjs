import { test } from 'node:test';
import assert from 'node:assert/strict';
import suggest from '../../api/suggest.js';

async function post(body) {
  const req = { method: 'POST', body, headers: {
    accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded', 'x-real-ip': '192.0.2.1',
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
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    sent.push(JSON.parse(options.body));
    return { ok: sent.length !== 3 };
  });
  process.env.TCL_SUGGEST_FROM = 'sender@example.org';
  process.env.TCL_SUGGEST_TO = 'private@example.org';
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
  assert.equal(await post({ topic }), 200);
  assert.equal(await post({ topic }), 200);
  assert.equal(await post({ topic }), 429);
  assert.equal(sent.length, 5);
});
