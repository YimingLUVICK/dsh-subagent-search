const contextWeight = {
  submission: 9,
  result: 8,
  input: 7,
  message: 7,
  call: 6,
  assistant: 5,
  summary: 4,
  system: 1,
};

const identityWeight = { id: 23, title: 21, label: 21, agent: 20 };
const snippetLimit = 84;

export function tokenize(query) {
  return [...new Set(query.trim().split(/\s+/u).filter(Boolean))];
}

function excerpt(text, term) {
  const at = text.indexOf(term);
  const width = Math.max(snippetLimit, term.length + 40);
  const start = Math.max(0, at - Math.floor((width - term.length) * 0.4));
  const end = Math.min(text.length, start + width);
  return (start > 0 ? '…' : '') + text.slice(start, end).replace(/\s+/gu, ' ').trim() + (end < text.length ? '…' : '');
}

export function matchSession(row, fragments, terms) {
  const best = new Map(terms.map(term => [term, 0]));
  for (const [field, value] of Object.entries({
    id: row.id, title: row.title, label: row.label, agent: row.name,
  })) {
    if (!value) continue;
    for (const term of terms) {
      if (!value.includes(term)) continue;
      const strength = identityWeight[field] + (value === term ? 6 : value.startsWith(term) ? 3 : 0);
      best.set(term, Math.max(best.get(term), strength));
    }
  }

  const candidates = [];
  for (const fragment of fragments) {
    const matched = terms.filter(term => fragment.text.includes(term));
    if (!matched.length) continue;
    const weight = contextWeight[fragment.kind];
    candidates.push({ fragment, matched, weight });
    for (const term of matched) best.set(term, Math.max(best.get(term), weight));
  }
  if ([...best.values()].some(score => score === 0)) return null;

  const snippets = [];
  const uncovered = new Set(terms);
  while (snippets.length < 2 && uncovered.size) {
    // Prefer covering different tags over showing two copies of the same hit.
    let leading;
    let coverage = 0;
    for (const candidate of candidates) {
      const matches = candidate.matched.filter(term => uncovered.has(term));
      if (!matches.length) continue;
      if (matches.length < coverage ||
          (matches.length === coverage && leading.weight >= candidate.weight)) continue;
      leading = { ...candidate, term: matches[0] };
      coverage = matches.length;
    }
    if (!leading) break;
    const { fragment, term } = leading;
    const text = excerpt(fragment.text, term);
    snippets.push({ kind: fragment.kind, tool: fragment.tool, text, termIndex: terms.indexOf(term) });
    for (const matched of leading.matched) {
      if (text.includes(matched)) uncovered.delete(matched);
    }
  }

  return {
    ...row,
    snippets: snippets.sort((a, b) => a.termIndex - b.termIndex).map(({ termIndex, ...snippet }) => snippet),
    score: [...best.values()].reduce((total, score) => total + score, 0),
  };
}
