window.__ModuleLoader__.load({
  id: 'dsh-subagent-search',
  factory(require) {
    const React = require('react');
    const { createPortal } = require('react-dom');
    const { createElement: h, useCallback, useEffect, useId, useMemo, useRef, useState } = React;
    const css = `
      .dss-trigger, .dss-panel {
        --dss-panel: #fbfcff;
        --dss-border: #c9d5e7;
        --dss-line: #e0e6ef;
        --dss-text: #1d2636;
        --dss-muted: #59667b;
        --dss-field: #fff;
        --dss-accent: #0d59cf;
        --dss-selected: #dbe8fc;
        --dss-selected-text: #183a70;
        --dss-track: #e8edf5;
        --dss-thumb: #fff;
        --dss-done: #147545;
        --dss-done-bg: #e3f3e9;
        --dss-scroll: #a5b4cc;
        --dss-warn: #844b14;
      }
      body[data-ds-dark-theme] :is(.dss-trigger,.dss-panel) {
        color-scheme: dark;
        --dss-panel: #242a35;
        --dss-border: #48556a;
        --dss-line: #3c4656;
        --dss-text: #edf1f8;
        --dss-muted: #a5b0c3;
        --dss-field: #1a202a;
        --dss-accent: #91b9ff;
        --dss-selected: #344a6c;
        --dss-selected-text: #edf4ff;
        --dss-track: #1c212a;
        --dss-thumb: #3c475a;
        --dss-done: #88deaa;
        --dss-done-bg: #2c413b;
        --dss-scroll: #62738a;
        --dss-warn: #ffd191;
      }
      .dss-trigger, .dss-panel, .dss-panel * { box-sizing: border-box; }
      .dss-trigger, .dss-panel button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 0;
        font: inherit;
        color: inherit;
        background: transparent;
        cursor: pointer;
      }
      .dss-trigger {
        flex: none;
        inline-size: 29px;
        block-size: 28px;
        border-radius: 7px;
        color: var(--dss-muted);
      }
      .dss-trigger:is(:hover,[aria-expanded=true]) { color: var(--dss-accent); background: var(--dss-selected); }
      .dss-glass {
        position: relative;
        display: inline-block;
        flex: none;
        inline-size: 10px;
        block-size: 10px;
        margin: 0 3px 3px 0;
        border: 1.6px solid currentColor;
        border-radius: 50%;
      }
      .dss-glass::after {
        position: absolute;
        content: "";
        inline-size: 5px;
        block-size: 1.5px;
        right: -4px;
        bottom: -2px;
        background: currentColor;
        transform: rotate(45deg);
        border-radius: 2px;
      }
      .dss-panel {
        position: fixed;
        z-index: 1500;
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 14px 16px 12px;
        border: 1px solid var(--dss-border);
        border-radius: 16px;
        background: var(--dss-panel);
        color: var(--dss-text);
        box-shadow: 0 15px 34px #11182725;
        font: 13px/1.45 system-ui, "Noto Sans CJK SC", "Microsoft YaHei UI", sans-serif;
        container-type: inline-size;
      }
      .dss-panel h2 { margin: 0; font-size: 15px; font-weight: 700; }
      .dss-panel .dss-field {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 42px;
        padding: 4px 9px 4px 12px;
        border: 1px solid var(--dss-border);
        border-radius: 9px;
        background: var(--dss-field);
        color: var(--dss-muted);
      }
      .dss-panel .dss-field:focus-within { border-color: var(--dss-accent); color: var(--dss-accent); }
      .dss-panel input {
        width: 100%;
        min-width: 0;
        padding: 3px 0;
        border: 0;
        outline: none;
        font: inherit;
        font-size: 14px;
        color: var(--dss-text);
        background: transparent;
      }
      .dss-panel input::placeholder { color: var(--dss-muted); }
      .dss-panel .dss-clear {
        flex: none;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: var(--dss-track);
        color: var(--dss-muted);
        font-size: 17px;
      }
      .dss-panel .dss-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px 10px;
        min-width: 0;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--dss-line);
      }
      .dss-panel .dss-segments {
        display: grid;
        grid-template-columns: repeat(3,minmax(0,1fr));
        max-width: 100%;
        padding: 3px;
        border-radius: 8px;
        background: var(--dss-track);
      }
      .dss-panel .dss-segments button {
        min-width: 0;
        min-height: 24px;
        padding: 2px 12px;
        border: 1px solid transparent;
        border-radius: 6px;
        color: var(--dss-muted);
        font-size: 12px;
      }
      .dss-panel .dss-segments button[aria-pressed=true] {
        border-color: var(--dss-line);
        background: var(--dss-thumb);
        color: var(--dss-accent);
        font-weight: 650;
      }
      .dss-panel .dss-count { color: var(--dss-muted); font-size: 12px; font-variant-numeric: tabular-nums; }
      .dss-panel .dss-notice { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--dss-warn); font-size: 12px; }
      .dss-panel .dss-notice button { padding: 2px 7px; border-radius: 5px; color: var(--dss-accent); flex: none; }
      .dss-panel .dss-results {
        display: grid;
        align-content: start;
        gap: 4px;
        margin: -3px -6px 0;
        padding: 0 3px;
        max-height: 340px;
        min-height: 0;
        overflow: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        scrollbar-color: var(--dss-scroll) transparent;
      }
      .dss-panel .dss-row {
        display: grid;
        gap: 8px;
        width: 100%;
        min-width: 0;
        padding: 8px 11px;
        border-radius: 9px;
        text-align: start;
        justify-content: stretch;
      }
      .dss-panel .dss-row[aria-selected=true], .dss-panel .dss-row:hover:enabled {
        background: var(--dss-selected);
        color: var(--dss-selected-text);
      }
      .dss-panel .dss-row:disabled { cursor: default; opacity: .75; }
      .dss-panel .dss-row-title {
        display: grid;
        grid-template-columns: auto minmax(0,1fr) auto auto;
        align-items: center;
        gap: 8px;
      }
      .dss-panel .dss-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dss-muted); }
      .dss-panel [data-status=completed] .dss-dot { background: var(--dss-done); }
      .dss-panel [data-status=running] .dss-dot { background: var(--dss-accent); }
      .dss-panel .dss-title, .dss-panel .dss-agent {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dss-panel .dss-title { font-weight: 650; }
      .dss-panel .dss-agent { font-size: 11px; opacity: .78; }
      .dss-panel .dss-state {
        padding: 2px 7px;
        border-radius: 12px;
        background: var(--dss-track);
        color: var(--dss-muted);
        font-size: 11px;
        white-space: nowrap;
      }
      .dss-panel [data-status=completed] .dss-state { background: var(--dss-done-bg); color: var(--dss-done); }
      .dss-panel [data-status=running] .dss-state { color: var(--dss-accent); }
      .dss-panel .dss-chevron {
        width: 6px;
        height: 6px;
        margin: 0 4px 0 1px;
        border: solid currentColor;
        border-width: 1.5px 1.5px 0 0;
        transform: rotate(45deg);
      }
      .dss-panel .dss-snippets {
        display: block;
        min-width: 0;
        padding: 0 8px;
        border: 1px solid var(--dss-line);
        border-radius: 8px;
        background: var(--dss-panel);
        color: var(--dss-text);
      }
      .dss-panel .dss-snippet {
        display: grid;
        grid-template-columns: 62px minmax(0,1fr);
        align-items: baseline;
        padding: 6px 0;
        gap: 6px;
        font-size: 12px;
        overflow-wrap: anywhere;
      }
      .dss-panel .dss-snippet + .dss-snippet { border-top: 1px solid var(--dss-line); }
      .dss-panel .dss-source { color: var(--dss-muted); font-size: 11px; font-weight: 600; }
      .dss-panel mark { color: var(--dss-accent); background: transparent; font-weight: 700; }
      .dss-panel .dss-empty { margin: 4px 2px; color: var(--dss-muted); font-size: 12px; }
      .dss-trigger:focus-visible, .dss-panel button:focus-visible { outline: 2px solid var(--dss-accent); outline-offset: 2px; }
      @container (max-width: 330px) {
        .dss-panel .dss-row { padding-inline: 8px; }
        .dss-panel .dss-state { padding-inline: 5px; }
        .dss-panel .dss-snippet { grid-template-columns: 52px minmax(0,1fr); }
      }
    `;

    const title = '查找子智能体';
    const endpoint = '/api/dsh-subagent-search/query';
    const pageSize = 40;
    const empty = [];
    const statusNames = { running: '运行中', completed: '已完成', inactive: '未运行', external: '外部' };
    const sources = { system: '系统提示词', input: '基础输入', call: '工具调用', result: '工具返回',
      submission: '提交结果', message: '会话消息', assistant: '回复正文', summary: '压缩摘要' };

    function post(body, options) {
      return fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        ...options,
      });
    }

    async function search(body, signal, receive) {
      const response = await post(body, { signal });
      if (!response.ok) throw new Error((await response.json().catch(() => null))?.error || '搜索请求失败');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let pending = '';
      try {
        for (;;) {
          const { done, value } = await reader.read();
          pending += decoder.decode(value, { stream: !done });
          const lines = pending.split('\n');
          pending = lines.pop();
          for (const line of lines) if (line) receive(JSON.parse(line));
          if (done) {
            if (pending.trim()) receive(JSON.parse(pending));
            break;
          }
        }
      } finally {
        reader.releaseLock();
      }
    }

    function compareRows(a, b) {
      return (b.score ?? 0) - (a.score ?? 0) || b.createdAt - a.createdAt || a.id.localeCompare(b.id);
    }

    function statusFor(item, summaries, statuses) {
      if (item.mode === 'external') return 'external';
      const summary = summaries[item.id];
      const running = statuses.get(item.id)?.running ?? summary?.running;
      if (running === true) return 'running';
      if (summary?.projectionValues?.subagentTiming?.lastTurnCompleted === true) return 'completed';
      // A live status update may have stopped a turn the search saw running.
      if (running === false && item.status === 'running') return 'inactive';
      return item.status ?? 'inactive';
    }

    function renderMatches(text, terms) {
      const matches = [];
      let cursor = 0;
      while (cursor < text.length) {
        let first = -1;
        let chosen = '';
        for (const term of terms) {
          const at = text.indexOf(term, cursor);
          if (at < 0 || (first >= 0 && (at > first || (at === first && term.length <= chosen.length)))) continue;
          first = at;
          chosen = term;
        }
        if (first < 0) {
          matches.push(text.slice(cursor));
          break;
        }
        if (first > cursor) matches.push(text.slice(cursor, first));
        matches.push(h('mark', { key: first }, chosen));
        cursor = first + chosen.length;
      }
      return matches;
    }

    function ResultRow({ item, selected, terms, id, choose }) {
      const label = item.label || item.title || item.name || item.id;
      return h('button', { className: 'dss-row', type: 'button', role: 'option', id,
        tabIndex: -1, 'aria-selected': selected, 'data-status': item.status, disabled: item.mode === 'external',
        onClick: () => choose(item) },
      h('span', { className: 'dss-row-title' },
        h('span', { className: 'dss-dot', 'aria-hidden': true }),
        h('span', null,
          h('span', { className: 'dss-title', title: label }, renderMatches(label, terms)),
          h('span', { className: 'dss-agent', title: item.id }, renderMatches(item.name || item.id, terms))),
        h('span', { className: 'dss-state' }, statusNames[item.status]),
        h('span', { className: item.mode === 'external' ? undefined : 'dss-chevron', 'aria-hidden': true })),
      item.snippets?.length > 0 && h('span', { className: 'dss-snippets' },
        item.snippets.map((hit, i) => h('span', { key: i, className: 'dss-snippet', title: hit.tool },
          h('span', { className: 'dss-source' }, sources[hit.kind]),
          h('span', null, renderMatches(hit.text, terms))))));
    }

    function position(anchor) {
      const box = anchor.getBoundingClientRect();
      const width = Math.min(524, window.innerWidth - 24);
      const top = box.bottom + 7;
      return {
        left: Math.max(12, Math.min(box.left - 120, window.innerWidth - width - 12)),
        top, width, maxHeight: Math.max(0, window.innerHeight - top - 12),
      };
    }

    function SearchPanel({ parent, scope, anchor, entries, summaries, statuses, query, setQuery, filter, setFilter, close, openChild }) {
      const input = useRef(null);
      const panel = useRef(null);
      const composing = useRef(false);
      const listId = useId();
      const [placement, setPlacement] = useState(() => position(anchor.current));
      const [attempt, setAttempt] = useState(0);
      const [activeId, setActiveId] = useState('');
      const [limit, setLimit] = useState(pageSize);
      const [state, setState] = useState(null);
      const normalized = query.trim();
      const terms = useMemo(() => [...new Set(normalized.split(/\s+/u).filter(Boolean))], [normalized]);

      useEffect(() => {
        input.current?.focus();
        const relocate = () => { if (anchor.current) setPlacement(position(anchor.current)); };
        const outside = event => {
          if (!panel.current?.contains(event.target) && !anchor.current?.contains(event.target)) close(false);
        };
        const escape = event => {
          if (event.key === 'Escape' && !event.isComposing && !composing.current && event.keyCode !== 229) {
            event.preventDefault();
            event.stopPropagation();
            close(true);
          }
        };
        const resize = new ResizeObserver(relocate);
        if (anchor.current?.parentElement) resize.observe(anchor.current.parentElement);
        window.addEventListener('resize', relocate);
        document.addEventListener('pointerdown', outside, true);
        document.addEventListener('keydown', escape, true);
        return () => {
          resize.disconnect();
          window.removeEventListener('resize', relocate);
          document.removeEventListener('pointerdown', outside, true);
          document.removeEventListener('keydown', escape, true);
        };
      }, [anchor, close]);

      useEffect(() => () => {
        void post({ parent, scope, close: true }, { keepalive: true }).catch(() => {});
      }, [parent, scope]);

      useEffect(() => {
        if (!normalized || composing.current) return undefined;
        const abort = new AbortController();
        const hits = new Map();
        let terminal = false;
        const timer = window.setTimeout(async () => {
          try {
            await search({ parent, scope, query: normalized }, abort.signal, event => {
              if (abort.signal.aborted) return;
              if (event.type === 'error') throw new Error(event.error);
              for (const item of event.hits ?? empty) hits.set(item.id, item);
              terminal = event.type === 'complete';
              setState({ query: normalized, attempt, rows: [...hits.values()].sort(compareRows),
                total: event.total, local: event.local, checked: event.checked, unread: event.unread, done: terminal });
            });
            if (!terminal && !abort.signal.aborted) throw new Error('读取中断，请重试');
          } catch (error) {
            if (abort.signal.aborted) return;
            setState({ query: normalized, attempt, rows: [...hits.values()].sort(compareRows), done: true,
              total: entries.length, error: error.message });
          }
        }, 140);
        return () => {
          window.clearTimeout(timer);
          abort.abort();
        };
      }, [normalized, parent, scope, attempt, entries.length]);

      const found = normalized && state?.query === normalized && state.attempt === attempt ? state : null;
      const candidates = normalized ? found?.rows ?? empty : [...entries].sort(compareRows);
      const rows = candidates.map(row => ({ ...row, status: statusFor(row, summaries, statuses) }))
        .filter(row => filter === 'all' || row.status === filter);
      const selectable = rows.filter(row => row.mode !== 'external');
      const current = selectable.find(row => row.id === activeId) ?? selectable[0];
      const rowId = id => listId + '-' + id;
      const total = found?.total ?? entries.length;
      const loading = Boolean(normalized && !found?.done);
      const notice = found?.error || (found?.done && found.unread > 0 && '已读取 ' +
        (found.local - found.unread) + ' / ' + found.local + ' 个会话的上下文');

      function resetSelection() {
        setActiveId('');
        setLimit(pageSize);
      }

      function changeQuery(value) {
        resetSelection();
        setQuery(value);
      }

      function choose(item) {
        if (!item || item.mode === 'external') return;
        close(false);
        const mode = item.mode === 'one-shot' || item.mode === 'continuable' ? item.mode : 'unknown';
        openChild({ parentSessionId: parent, childSessionId: item.id, mode });
      }

      function keydown(event) {
        if (event.isComposing || composing.current || event.keyCode === 229) return;
        if (event.key === 'Enter') {
          event.preventDefault();
          choose(current);
        } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && current) {
          event.preventDefault();
          const index = selectable.indexOf(current);
          const next = selectable[Math.max(0, Math.min(selectable.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))];
          setActiveId(next.id);
          if (rows.indexOf(next) >= limit) setLimit(rows.indexOf(next) + pageSize);
          requestAnimationFrame(() => document.getElementById(rowId(next.id))?.scrollIntoView({ block: 'nearest' }));
        }
      }

      return createPortal(h('section', { ref: panel, className: 'dss-panel', role: 'dialog', 'aria-label': title, style: placement },
        h('h2', null, title),
        h('div', { className: 'dss-field' },
          h('span', { className: 'dss-glass', 'aria-hidden': true }),
          h('input', { ref: input, type: 'text', role: 'combobox', spellCheck: false, autoComplete: 'off',
            'aria-label': '搜索关键词', 'aria-controls': listId, 'aria-expanded': true,
            'aria-activedescendant': current ? rowId(current.id) : undefined,
            placeholder: '搜索名称、编号或上下文', value: query, onKeyDown: keydown,
            onCompositionStart: () => { composing.current = true; },
            onCompositionEnd: event => { composing.current = false; changeQuery(event.currentTarget.value); setAttempt(x => x + 1); },
            onChange: event => changeQuery(event.target.value) }),
          query && h('button', { className: 'dss-clear', type: 'button', 'aria-label': '清空搜索',
            onClick: () => { changeQuery(''); input.current?.focus(); } }, '×')),
        h('div', { className: 'dss-bar' },
          h('div', { className: 'dss-segments', role: 'group', 'aria-label': '会话状态' },
            [['all', '全部'], ['running', '运行中'], ['completed', '已完成']].map(([value, label]) =>
              h('button', { type: 'button', key: value, 'aria-pressed': filter === value,
                onClick: () => { resetSelection(); setFilter(value); } }, label))),
          h('span', { className: 'dss-count', role: 'status' },
            loading ? '搜索中 ' + (found?.checked ?? 0) + ' / ' + total : rows.length + ' / ' + total)),
        notice && h('div', { className: 'dss-notice' }, notice,
          h('button', { type: 'button', onClick: () => setAttempt(x => x + 1) }, '重试')),
        h('div', { className: 'dss-results', role: 'listbox', 'aria-label': '子智能体搜索结果', id: listId,
          onScroll: event => {
            const el = event.currentTarget;
            if (el.scrollHeight - el.scrollTop - el.clientHeight < 80 && limit < rows.length) setLimit(limit + pageSize);
          } },
          rows.slice(0, limit).map(item => h(ResultRow, { key: item.id, id: rowId(item.id),
            item, terms, selected: current?.id === item.id, choose }))),
        rows.length === 0 && !loading && !found?.error && h('p', { className: 'dss-empty' },
          found?.unread ? '已读取的会话中没有匹配项' : '没有符合条件的子智能体')),
      document.body);
    }

    function SearchAction(props) {
      const { sessionId, useSession, useSessions, useSessionStatus, refresh, openChild } = props;
      const isChild = useSession(snapshot => Boolean(snapshot.subagent));
      const summary = useSessions(state => state.byId[sessionId]);
      const catalog = useSessions(state => state.projectionsBySession[sessionId]);
      const summaries = useSessions(state => state.byId);
      const statuses = useSessionStatus(value => value);
      const entries = catalog?.values.subagentCatalog ?? empty;
      const trigger = useRef(null);
      const [scope, setScope] = useState(null);
      const [query, setQuery] = useState('');
      const [filter, setFilter] = useState('all');

      useEffect(() => {
        if (isChild || summary?.origin === 'subagent' || catalog) return;
        void refresh(sessionId).catch(() => {});
      }, [isChild, summary?.origin, catalog, refresh, sessionId]);

      const close = useCallback(restore => {
        setScope(null);
        if (restore) queueMicrotask(() => trigger.current?.focus());
      }, []);

      if (isChild || summary?.origin === 'subagent' || !entries.length) return null;
      return h(React.Fragment, null,
        h('button', { ref: trigger, className: 'dss-trigger', type: 'button', title,
          'aria-label': title, 'aria-haspopup': 'dialog', 'aria-expanded': Boolean(scope),
          onClick: () => {
            if (scope) close(true);
            else {
              const bits = crypto.getRandomValues(new Uint8Array(16));
              setScope(Array.from(bits, byte => byte.toString(16).padStart(2, '0')).join(''));
            }
          } },
          h('span', { className: 'dss-glass', 'aria-hidden': true })),
        scope && h(SearchPanel, { parent: sessionId, scope, anchor: trigger, entries, summaries, statuses,
          query, setQuery, filter, setFilter, close, openChild }));
    }

    return {
      inject: ['slots', 'sessions', 'uiWorkspace'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style');
          style.textContent = css;
          document.head.append(style);
          return () => style.remove();
        });
        const refresh = id => ctx.sessions.refreshProjections(id);
        const openChild = address => ctx.uiWorkspace.openSession(address);
        ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
          name: 'conversation.session.header.actions',
          id: 'dsh-subagent-search',
          order: 11,
        }, props => h(SearchAction, { ...props, key: props.sessionId, refresh, openChild })));
      },
    };
  },
});
