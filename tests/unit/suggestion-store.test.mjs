import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { promisify } from 'node:util';
import { suggestionStore } from '../../src/server/suggestion-store.mjs';

const redisServer = process.env.TCL_TEST_REDIS_SERVER || 'redis-server';
const redisCli = process.env.TCL_TEST_REDIS_CLI || 'redis-cli';
let available = true;
try {
  for (const binary of [redisServer, redisCli]) execFileSync(binary, ['--version'], { stdio: 'ignore' });
} catch {
  if (process.env.TCL_REQUIRE_REDIS_TESTS === '1') throw new Error('Redis test binaries are required');
  available = false;
}

test('Redis atomically persists, deduplicates, rate limits and reserves notification capacity',
  { skip: available ? false : 'Redis binaries unavailable', timeout: 15000 }, async t => {
    const directory = await mkdtemp(join(tmpdir(), 'tcl-redis-'));
    const socket = join(directory, 'r.sock');
    const redis = spawn(redisServer, ['--port', '0', '--unixsocket', socket, '--unixsocketperm', '700',
      '--dir', directory, '--save', '', '--appendonly', 'no'], { stdio: 'ignore' });
    t.after(async () => {
      if (redis.exitCode === null && redis.signalCode === null) {
        await new Promise(resolve => { redis.once('close', resolve); redis.kill(); });
      }
      await rm(directory, { recursive: true, force: true });
    });
    const cli = async (...args) => {
      const { stdout } = await promisify(execFile)(redisCli, ['-s', socket, '--raw', ...args.map(String)]);
      return stdout.trimEnd();
    };
    for (let attempt = 0; ; attempt++) {
      try { assert.equal(await cli('PING'), 'PONG'); break; }
      catch (error) { if (attempt === 49) throw error; await setTimeout(40); }
    }
    assert.equal(await cli('ACL', 'SETUSER', 'tcl-app', 'on', '>fixture-pass', '~tcl:suggest:*',
      '-@all', '+eval', '+get', '+exists', '+incr', '+expire', '+set'), 'OK');
    const appCli = async (...args) => {
      const { stdout } = await promisify(execFile)(redisCli,
        ['-s', socket, '--raw', '--user', 'tcl-app', ...args.map(String)],
        { env: { ...process.env, REDISCLI_AUTH: 'fixture-pass' } });
      return stdout.trimEnd();
    };
    assert.match(await appCli('GET', 'other:key'), /^NOPERM/);
    assert.match(await appCli('SCAN', 0), /^NOPERM/);
    const fetcher = async (_, { body }) => {
      const result = await appCli(...JSON.parse(body));
      assert.doesNotMatch(result, /^(ERR |NOPERM )/);
      return Response.json({ result });
    };
    const env = { UPSTASH_REDIS_REST_URL: 'https://fixture.upstash.io', UPSTASH_REDIS_REST_TOKEN: 'fixture',
      TCL_SUGGEST_KEY: 'a'.repeat(64) };
    const first = suggestionStore(env, fetcher);
    const second = suggestionStore(env, fetcher);
    const suggestion = { topic: 'Has or is?', details: '  :has(> .x) ', email: '' };

    const same = await Promise.all([
      first.save(suggestion, '192.0.2.1', true),
      second.save({ ...suggestion, topic: 'HAS   OR IS?' }, '192.0.2.2', true),
    ]);
    assert.deepEqual(same.map(({ status }) => status).sort(), ['duplicate', 'notify']);
    const [key] = (await cli('KEYS', 'tcl:suggest:record:*')).split('\n');
    assert.equal(JSON.parse(await cli('GET', key)).id, same.find(result => result.status === 'notify').id);
    assert.ok(Number(await cli('TTL', key)) >= 2591990);

    await first.pauseMail();
    assert.ok(Number(await cli('TTL', 'tcl:suggest:mail:cooldown')) >= 1790);
    assert.equal((await second.save({ ...suggestion, topic: 'Subgrid' }, '192.0.2.3', true)).status, 'deferred');
    assert.equal((await first.save({ ...suggestion, topic: 'References',
      details: 'https://example.org/a https://example.org/b https://example.org/c' }, '192.0.2.4', true)).status, 'filtered');
    assert.equal((await cli('KEYS', 'tcl:suggest:record:*')).split('\n').length, 3);
    assert.equal(await cli('GET', 'tcl:suggest:mail:day'), '1');
    assert.equal((await first.save({ ...suggestion, topic: 'Inbox only' }, '192.0.2.8', false)).status, 'stored');
    assert.equal(await cli('GET', 'tcl:suggest:mail:day'), '1');
    await cli('DEL', 'tcl:suggest:mail:cooldown');
    await cli('SET', 'tcl:suggest:mail:day', 12, 'EX', 86400);
    assert.equal((await second.save({ ...suggestion, topic: 'Anchors' }, '192.0.2.5', true)).status, 'deferred');
    for (let index = 1; index <= 5; index++) {
      assert.equal((await first.save({ ...suggestion, topic: `Grid ${index}` }, `2001:db8::${index}`, true)).status, 'deferred');
    }
    assert.equal((await second.save({ ...suggestion, topic: 'More grid' }, '2001:0db8:0:0::6', true)).status, 'client_limit');
    const clientKeys = await cli('KEYS', 'tcl:suggest:client:*');
    assert.doesNotMatch(clientKeys, /192\.0\.2|2001:db8/);
    await cli('SET', 'tcl:suggest:inbox:hour', 30, 'EX', 3600);
    assert.equal((await second.save({ ...suggestion, topic: 'More anchors' }, '192.0.2.7', true)).status, 'inbox_limit');
    assert.equal((await cli('KEYS', 'tcl:suggest:record:*')).split('\n').length, 10);
  });
