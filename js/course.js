/* Course registry + helpers shared by every lesson file. */
window.COURSE = {
  chapters: [
    'Foundations', 'Arrays & Strings', 'Linked Lists', 'Stacks & Queues', 'Hashing', 'Trees', 'Heaps',
    'Graphs', 'Sorting & Searching', 'Greedy Algorithms', 'Backtracking', 'Dynamic Programming',
    'Bit Manipulation', 'Hard Problems'
  ],
  lessons: [],
  /* lesson: {slug, title, ch (1-based chapter), blurb, code:[lines], time, space, build(S) -> void} */
  add(ch, lesson) { lesson.ch = ch; this.lessons.push(lesson); }
};

/* Step builder passed to each lesson's build(). */
window.Steps = function () {
  const steps = [];
  const api = {
    steps,
    /* add(title, html, viz, {line, kind, note}) */
    add(title, text, viz, o = {}) {
      steps.push({ title, text, viz: JSON.parse(JSON.stringify(viz)), line: o.line, kind: o.kind || (steps.length === 0 ? 'concept' : 'step'), note: o.note });
      return api;
    },
    concept(title, text, viz, o = {}) { return api.add(title, text, viz, Object.assign({ kind: 'concept' }, o)); },
    done(title, text, viz, o = {}) { return api.add(title, text, viz, Object.assign({ kind: 'result' }, o)); }
  };
  return api;
};

/* Small viz constructors */
window.V = {
  arr: (values, o = {}) => Object.assign({ type: 'array', values: values.slice() }, o),
  bars: (values, o = {}) => Object.assign({ type: 'bars', values: values.slice() }, o),
  list: (values, o = {}) => Object.assign({ type: 'list', values: values.slice() }, o),
  bt: (vals, o = {}) => Object.assign({ type: 'btree', vals: vals.slice() }, o),
  tree: (root, o = {}) => Object.assign({ type: 'tree', root }, o),
  graph: (g, o = {}) => Object.assign({ type: 'graph', nodes: g.nodes, edges: g.edges, directed: g.directed }, o),
  grid: (cells, o = {}) => Object.assign({ type: 'grid', cells: cells.map(r => r.slice()) }, o),
  stack: (values, o = {}) => Object.assign({ type: 'stack', values: values.slice() }, o),
  kv: (obj, hl = {}) => ({ type: 'kv', items: Object.entries(obj).map(([k, v]) => [k, Array.isArray(v) ? '[' + v.join(', ') + ']' : v, hl[k]]) }),
  cards: (items, o = {}) => Object.assign({ type: 'cards', items }, o),
  text: (text, c) => ({ type: 'text', text, c }),
  multi: (...panels) => ({ type: 'multi', panels: panels.filter(Boolean) }),
  row: (...panels) => ({ type: 'row', panels: panels.filter(Boolean) }),
  /* highlight helpers */
  hl(...pairs) { const o = {}; for (let i = 0; i < pairs.length; i += 2) { const k = pairs[i]; if (Array.isArray(k)) k.forEach(x => { if (x != null) o[x] = pairs[i + 1]; }); else if (k != null) o[k] = pairs[i + 1]; } return o; },
  span(a, b, c) { const o = {}; for (let i = a; i <= b; i++) o[i] = c; return o; },
  merge(...os) { return Object.assign({}, ...os); }
};

/* Helpers for heap-indexed sparse binary trees */
window.BT = {
  fromLevel(arr) { return arr.slice(); },
  bstInsert(t, x) { let i = 0; const path = []; while (t[i] != null) { path.push(i); i = x < t[i] ? 2 * i + 1 : 2 * i + 2; } t[i] = x; path.push(i); return path; },
  find(t, x) { return t.findIndex(v => v === x); },
  /* move subtree rooted at src to dst (dst must be empty region) */
  moveSubtree(t, src, dst) {
    const items = [];
    (function collect(s, d) { if (s >= t.length || t[s] == null) return; items.push([s, d]); collect(2 * s + 1, 2 * d + 1); collect(2 * s + 2, 2 * d + 2); })(src, dst);
    const vals = items.map(([s]) => t[s]);
    items.forEach(([s]) => { t[s] = null; });
    items.forEach(([, d], k) => { t[d] = vals[k]; });
  },
  trim(t) { while (t.length && t[t.length - 1] == null) t.pop(); return t; }
};
