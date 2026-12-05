import { Readable } from 'node:stream';
import { collectContext } from './context.mjs';
import { matchSession, tokenize } from './search.mjs';

export const name = 'dsh-subagent-search';
export const inject = ['connection', 'sessionQuery'];

const path = '/api/dsh-subagent-search/query';
const batchSize = 4;
const scopeLifetime = 120_000;
const maxScopes = 8;
const encoder = new TextEncoder();
const headers = { 'cache-control': 'no-store' };

function response(status, error) {
  return Response.json({ error }, { status, headers });
}

async function observe(sessionQuery, id, options, read) {
  const observation = await sessionQuery.observeSession(id, options);
  try {
    options.signal.throwIfAborted();
    return read(observation);
  } finally {
    observation[Symbol.dispose]();
  }
}

function validId(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{1,180}$/u.test(id);
}

function validScope(scope) {
  return typeof scope === 'string' && /^[a-f0-9]{32}$/u.test(scope);
}

export function apply(ctx) {
  const scopes = new Map();

  function release(key) {
    const state = scopes.get(key);
    if (!state) return;
    scopes.delete(key);
    clearTimeout(state.expiration);
    state.active?.abort();
  }

  function scopeFor(key) {
    let state = scopes.get(key);
    if (!state) {
      if (scopes.size >= maxScopes) release(scopes.keys().next().value);
      state = { children: new Map() };
    }
    scopes.delete(key);
    scopes.set(key, state);
    clearTimeout(state.expiration);
    return state;
  }

  async function catalog(parent, signal) {
    return observe(ctx.sessionQuery, parent, { projectionMode: 'all', signal }, observation => {
      if (observation.header.origin === 'subagent') return null;
      const entries = observation.projections?.values.subagentCatalog ?? [];
      return [...new Map(entries.map(entry => [entry.id, entry])).values()];
    });
  }

  async function childContext(entry, parent, state, signal) {
    if (entry.mode === 'external') return { status: 'external', fragments: [] };
    const cached = state.children.get(entry.id);
    if (cached && !cached.refresh) return cached;
    try {
      const data = await observe(ctx.sessionQuery, entry.id, { projectionMode: 'none', signal }, observation => {
        if (observation.header.parentSession && observation.header.parentSession !== parent) return null;
        return collectContext(observation);
      });
      if (data) {
        state.children.set(entry.id, data);
        return data;
      }
    } catch {
      signal.throwIfAborted();
    }
    // Keep searchable identity for old, missing or unreadable session logs.
    return { status: 'inactive', fragments: [], unread: true };
  }

  async function* results(parent, terms, state, signal) {
    try {
      const entries = await catalog(parent, signal);
      if (entries === null) {
        yield { type: 'error', error: '请在主会话中查找子智能体' };
        return;
      }
      const total = entries.length;
      const local = entries.filter(entry => entry.mode !== 'external').length;
      let unread = 0;
      yield { type: 'progress', total, local, checked: 0, unread, hits: [] };

      for (let offset = 0; offset < total; offset += batchSize) {
        signal.throwIfAborted();
        const batch = await Promise.all(entries.slice(offset, offset + batchSize).map(async entry => {
          const data = await childContext(entry, parent, state, signal);
          if (data.unread) unread++;
          return matchSession({
            id: entry.id,
            name: entry.name,
            label: entry.label,
            mode: entry.mode,
            createdAt: entry.createdAt ?? 0,
            title: data.title,
            status: data.status,
          }, data.fragments, terms);
        }));
        signal.throwIfAborted();
        yield { type: 'progress', total, local, checked: Math.min(offset + batchSize, total),
          unread, hits: batch.filter(Boolean) };
      }
      yield { type: 'complete', total, local, checked: total, unread };
    } catch {
      if (!signal.aborted) yield { type: 'error', error: '无法读取当前会话的子智能体目录' };
    }
  }

  function eventStream(parent, terms, key, request) {
    const state = scopeFor(key);
    state.active?.abort();
    const controller = new AbortController();
    state.active = controller;
    // Explicit supersession also covers transports that do not propagate a fetch abort.
    const signal = AbortSignal.any([controller.signal, request.signal]);
    const iterable = (async function* () {
      try {
        for await (const update of results(parent, terms, state, signal)) {
          if (signal.aborted) break;
          yield encoder.encode(JSON.stringify(update) + '\n');
        }
      } finally {
        if (state.active === controller && scopes.get(key) === state) {
          state.active = undefined;
          state.expiration = setTimeout(() => release(key), scopeLifetime);
          state.expiration.unref?.();
        }
      }
    })();
    const body = Readable.toWeb(Readable.from(iterable, { objectMode: false }));
    return new Response(body, { headers: { ...headers, 'content-type': 'application/x-ndjson; charset=utf-8' } });
  }

  ctx.effect(() => {
    const unregister = ctx.connection.fetch.register({
      path,
      methods: ['POST'],
      requestBody: 'buffered',
      async fetch(request) {
        if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
          return response(415, '查询请求格式无效');
        }
        const input = await request.json().catch(() => null);
        if (!validId(input?.parent) || !validScope(input.scope)) return response(400, '查询范围无效');
        const key = input.parent + ':' + input.scope;
        if (input.close === true) {
          release(key);
          return new Response(null, { status: 204, headers });
        }
        if (typeof input.query !== 'string' || input.query.length > 1200) return response(400, '查询词过长');
        const terms = tokenize(input.query);
        if (!terms.length || terms.length > 32) return response(400, '请输入 1 至 32 个关键词');
        return eventStream(input.parent, terms, key, request);
      },
    });
    return () => {
      unregister();
      for (const key of scopes.keys()) release(key);
    };
  }, 'dsh-subagent-search: scoped queries');
}
