import test from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../src/host.mjs';

function harness() {
  const reads = [];
  const entries = [
    { id: 'a', mode: 'one-shot', label: '设备块', createdAt: 1 },
    { id: 'b', mode: 'continuable', createdAt: 2 },
    { id: 'stale', mode: 'unknown', label: '设备块', createdAt: 3 },
    { id: 'external', mode: 'external', label: '设备块 tag', createdAt: 4 },
    { id: 'foreign', mode: 'unknown', label: '另一个主会话', createdAt: 5 },
  ];
  let route;
  let cleanup;
  const ctx = {
    effect(register) { cleanup = register(); },
    connection: { fetch: { register(options) { route = options; return () => {}; } } },
    sessionQuery: {
      async observeSession(id) {
        reads.push(id);
        if (id === 'stale') throw new Error('old format');
        if (id === 'parent') {
          return { header: {}, projections: { values: { subagentCatalog: entries } }, [Symbol.dispose]() {} };
        }
        return { header: { origin: 'subagent', parentSession: id === 'foreign' ? 'another' : 'parent' },
          source: id === 'b' ? 'live' : 'prepared',
          events: [{ type: 'user/message', data: { content: [{ type: 'text', text: 'tag' }] } }],
          [Symbol.dispose]() {} };
      },
    },
  };
  apply(ctx);
  const scope = '1'.repeat(32);
  return {
    reads, cleanup,
    async request(input) {
      return route.fetch(new Request('http://localhost' + route.path, {
        method: 'POST', body: JSON.stringify({ parent: 'parent', scope, ...input }),
        headers: { 'content-type': 'application/json' },
      }));
    },
  };
}

async function search(host, query) {
  const result = await host.request({ query });
  assert.equal(result.status, 200);
  return (await result.text()).trim().split('\n').map(JSON.parse);
}

test('progress covers the whole directory, combines context and metadata, isolates unread and external', async t => {
  const host = harness();
  t.after(host.cleanup);
  const events = await search(host, '设备块 tag');
  const hits = events.flatMap(update => update.hits ?? []);
  assert.deepEqual(hits.map(item => item.id), ['a', 'external']);
  assert.ok(!host.reads.includes('external'));
  assert.equal(events.at(-1).total, 5);
  assert.equal(events.at(-1).unread, 2);
  assert.equal(events.at(-1).type, 'complete');
  assert.equal(events[0].checked, 0);

  await search(host, 'tag');
  assert.equal(host.reads.filter(id => id === 'a').length, 1);
  assert.equal(host.reads.filter(id => id === 'b').length, 2);
  assert.equal((await host.request({ close: true })).status, 204);
  await search(host, 'tag');
  assert.equal(host.reads.filter(id => id === 'a').length, 2);
});

test('rejects searches rooted at a child and invalid query input', async t => {
  const host = harness();
  t.after(host.cleanup);
  assert.equal((await host.request({ query: '', scope: 'not-a-scope' })).status, 400);
  const result = await host.request({ parent: 'a', query: 'tag' });
  const events = (await result.text()).trim().split('\n').map(JSON.parse);
  assert.equal(events[0].type, 'error');
  assert.deepEqual(host.reads, ['a']);
});
