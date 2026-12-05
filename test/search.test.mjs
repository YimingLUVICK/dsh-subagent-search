import test from 'node:test';
import assert from 'node:assert/strict';
import { collectContext } from '../src/context.mjs';
import { matchSession, tokenize } from '../src/search.mjs';

const text = value => [{ type: 'text', text: value }];
const event = (type, data) => ({ type, data });
const row = { id: 'ses_block_139', label: 'BE B00139 · BK250314102852', name: 'agent-1' };

test('extracts system, multipart input, calls, results, submissions and compression evidence', () => {
  const trace = [
    event('system/message', { message: { content: text('独立机电设备或继续探索') } }),
    event('user/message', { content: [{ type: 'image', attachment: { name: 'B00139.png', bytes: 'secret-image-bytes' } }] }),
    event('user/message', { content: text('当前块 B00139，检查初始图 B00139.png') }),
    event('turn/start', { turn: 0 }),
    event('tool/call', { callId: 'lookup', name: 'query_block_info', arguments: { page: 1 } }),
    event('tool/result', { message: { toolCallId: 'lookup', content: text('{"layer":"HVAC-阀门","name":"BK250314102852"}') } }),
    event('tool/call', { callId: 'submit', name: 'submit_decision', arguments: '{"decision":"explore"}' }),
    event('tool/result', { message: { toolCallId: 'submit', content: text('{"outcome":"finished","decision":"explore"}') } }),
    event('assistant/message', { message: { content: [{ type: 'thinking', text: 'private-reasoning' }, ...text('当前是组合块')] } }),
    event('compaction/summary', { summary: '史料摘要' }),
    event('turn/end', { reason: { kind: 'completed' } }),
  ];
  const context = collectContext({ events: trace, source: 'prepared' });
  assert.equal(context.status, 'completed');
  assert.ok(context.fragments.some(fragment => fragment.kind === 'input' && fragment.text.includes('当前块 B00139')));
  assert.ok(!context.fragments.some(fragment => /secret-image-bytes|private-reasoning/.test(fragment.text)));
  assert.ok(matchSession(row, context.fragments, tokenize('继续探索 HVAC-阀门 finished 史料摘要')));
  assert.ok(matchSession(row, context.fragments, tokenize('query_block_info page agent-1')));

  const hit = matchSession(row, context.fragments, tokenize('  BK250314102852 finished finished '));
  assert.deepEqual(new Set(hit.snippets.map(item => item.kind)), new Set(['result', 'submission']));
  assert.equal(matchSession(row, context.fragments, tokenize('bk250314102852 finished')), null);
});

test('all tags are required independently for each child and punctuation stays literal', () => {
  const terms = tokenize('BC$1 结束');
  assert.equal(matchSession({ id: 'a', label: 'BC$1' }, [], terms), null);
  assert.equal(matchSession({ id: 'b', label: '结束' }, [], terms), null);
  assert.ok(matchSession({ id: 'c', label: 'BC$1' }, [{ kind: 'input', text: '结束' }], terms));
  assert.equal(matchSession({ id: 'c', label: 'BC11' }, [{ kind: 'input', text: '结束' }], terms), null);
});

test('a fork can search inherited text while retaining its own title and turn status', () => {
  const events = [
    event('session/title', { title: '祖先标题' }),
    event('user/message', { content: text('可查旧内容') }),
    event('turn/end', { reason: { kind: 'completed' } }),
    event('turn/start', { turn: 1 }),
  ];
  const context = collectContext({ events, inheritedEventCount: 3, source: 'live' });
  assert.equal(context.title, undefined);
  assert.equal(context.status, 'running');
  assert.ok(matchSession(row, context.fragments, tokenize('可查旧内容')));
});

test('directory identity outranks a term present only in a shared system prompt', () => {
  const terms = tokenize('探测器');
  const identity = matchSession({ id: 'a', title: '感烟探测器' }, [], terms);
  const prompt = matchSession({ id: 'b' }, [{ kind: 'system', text: '不要识别探测器' }], terms);
  assert.ok(identity.score > prompt.score);
});
