const submitTool = /(?:^|[_.:/-])submit(?:$|[_.:/-])/i;

function contentText(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.flatMap(block => {
    switch (block?.type) {
      case 'text':
        return typeof block.text === 'string' ? [block.text] : [];
      case 'file':
      case 'image':
        return [block.attachment?.name, block.name, block.title, block.caption, block.alt]
          .filter(value => typeof value === 'string' && value);
      default:
        return [];
    }
  }).join('\n');
}

function argumentText(value) {
  return typeof value === 'string' ? value : value === undefined ? '' : JSON.stringify(value);
}

export function collectContext(observation) {
  const { events, inheritedEventCount = 0, source } = observation;
  const calls = new Map();
  const fragments = [];
  let firstInput = true;
  let title;
  let status = 'inactive';

  function add(kind, text, event, tool) {
    if (text?.trim()) fragments.push({ kind, text, seq: event.seq, ...(tool ? { tool } : {}) });
  }

  // Forked sessions carry their inherited context. Use it for matches, but only
  // this child's own turns and title can set its displayed state.
  for (const [index, event] of events.entries()) {
    const data = event.data ?? {};
    const own = index >= inheritedEventCount;
    switch (event.type) {
      case 'system/message':
      case 'developer/message':
        add('system', contentText(data.message?.content), event);
        break;
      case 'user/message':
        if (event.surfaceOp?.op === 'replace') break; // Source compaction summary is indexed separately.
        add(firstInput ? 'input' : 'message', contentText(data.content), event);
        break;
      case 'assistant/message':
        firstInput = false;
        add('assistant', contentText(data.message?.content), event);
        break;
      case 'tool/call':
        if (data.callId && typeof data.name === 'string') calls.set(data.callId, data.name);
        add('call', [data.name, argumentText(data.arguments)].filter(Boolean).join('\n'), event, data.name);
        break;
      case 'tool/result': {
        const tool = calls.get(data.message?.toolCallId);
        add(tool && submitTool.test(tool) ? 'submission' : 'result', contentText(data.message?.content), event, tool);
        break;
      }
      case 'compaction/summary':
        if (typeof data.summary === 'string') add('summary', data.summary, event);
        break;
      case 'session/title':
        if (own && typeof data.title === 'string') title = data.title;
        break;
      case 'turn/start':
        if (own) status = source === 'live' ? 'running' : 'inactive';
        break;
      case 'turn/end':
        if (own) status = data.reason?.kind === 'completed' ? 'completed' : 'inactive';
        break;
    }
  }

  return { title, status, fragments, refresh: source === 'live' };
}
