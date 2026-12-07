/* Chapter 1 — Foundations */
(function () {
  const add = (l) => COURSE.add(1, l);

  /* ---------------- Big-O ---------------- */
  add({
    slug: 'big-o', title: 'Big-O Notation', blurb: 'Describe how work grows as the input grows.',
    time: 'varies', space: '—',
    code: ['first(a):', '  return a[0]', '', 'halve(a, x):', '  while range not empty:', '    check middle, drop half', '',
      'total(a):', '  for each item in a:', '    add it', '', 'pairs(a):', '  for each item i in a:', '    for each item j in a:', '      compare i and j'],
    build(S) {
      const lg = n => Math.max(1, Math.log2(Math.max(n, 1)));
      const fs = { 'O(1)': () => 1, 'O(log n)': n => lg(n), 'O(n)': n => n, 'O(n²)': n => n * n };
      const kinds = { 'O(1)': '1', 'O(log n)': 'log', 'O(n)': 'n', 'O(n²)': 'n2' };
      const series = (on) => Object.keys(fs).map(label => ({ label, kind: kinds[label], c: on ? (on === label ? 'active' : 'dim') : '' }));
      const counts = (n, hot) => V.kv(Object.fromEntries(Object.entries(fs).map(([k, f]) => [k, Math.round(f(n))])), hot ? { [hot]: 'active' } : {});
      const plot = (n, on) => ({ type: 'plot', maxN: 32, maxY: 64, at: n, series: series(on) });
      S.concept('Count steps, not seconds',
        '<p>A stopwatch measures your machine, not your algorithm. Instead we count the <b>basic steps</b> an algorithm performs and ask how that count changes as the input size <code>n</code> grows.</p><p>Four routines, each working on <b>n = 2</b> items, all finish in a handful of steps.</p>',
        V.multi(plot(2), counts(2)), { note: 'For tiny inputs every algorithm looks fast. Growth is what separates them.' });
      S.add('Grow the input to 8', '<p>Quadrupling the input from 2 to 8 barely moves <code>O(1)</code> and <code>O(log n)</code>, but the nested-loop routine jumps from 4 to 64 steps.</p>', V.multi(plot(8), counts(8)));
      S.add('Grow it to 32', '<p>At n = 32 the quadratic routine needs 1,024 steps — off the top of the chart. The linear one needs 32, the logarithmic one just 5.</p>', V.multi(plot(32), counts(32)));
      S.add('O(1): constant', '<p>Reading <code>a[0]</code> costs the same whether the array has 3 items or 3 million. The step count does not depend on <code>n</code>.</p>', V.multi(plot(32, 'O(1)'), counts(32, 'O(1)')), { line: [1, 2] });
      S.add('O(log n): logarithmic', '<p>Each step throws away half of what is left. Doubling <code>n</code> adds just <b>one</b> step. Binary search is the classic example.</p>', V.multi(plot(32, 'O(log n)'), counts(32, 'O(log n)')), { line: [4, 5, 6] });
      S.add('O(n): linear', '<p>Touch every item once. Twice the input means twice the work.</p>', V.multi(plot(32, 'O(n)'), counts(32, 'O(n)')), { line: [8, 9, 10] });
      S.add('O(n²): quadratic', '<p>A loop inside a loop: for each item, look at every item again. Doubling <code>n</code> multiplies the work by four.</p>', V.multi(plot(32, 'O(n²)'), counts(32, 'O(n²)')), { line: [12, 13, 14, 15] });
      S.done('Keep only the dominant term', '<p>Big-O describes the <b>shape</b> of growth, so we drop constants and smaller terms.</p>',
        V.cards([{ h: '3n + 5  →  O(n)', b: 'Constant factors and additions do not change the shape of the line.' },
          { h: 'n² + 100n  →  O(n²)', b: 'For large n the square dwarfs the linear part.' },
          { h: 'Worst case by default', b: 'Unless stated otherwise, Big-O reports the worst case input of size n.', c: 'active' }]));
    }
  });

  /* ---------------- Memory & Pointers ---------------- */
  add({
    slug: 'memory-pointers', title: 'Memory & Pointers', blurb: 'Values live at addresses; pointers store addresses.',
    time: 'O(1) access', space: '—',
    code: ['x = 42            // store a value', 'a = [7, 3, 9, 5]  // contiguous block', 'addr(a[i]) = base + i * size', 'p = &a[2]         // p holds an address', 'print *p          // follow it: 9', 'p = p + 1         // next element', 'p = null          // points nowhere'],
    build(S) {
      const addrs = ['0x100', '0x104', '0x108', '0x10C', '0x110', '0x114', '0x118', '0x11C'];
      const mem = (vals, hl, ptr) => V.arr(vals, { idxLabels: addrs, hl, pointers: ptr, caption: 'memory (4-byte slots)' });
      const blank = [null, null, null, null, null, null, null, null];
      S.concept('Memory is a long row of numbered boxes', '<p>Your program\'s memory is a huge array of bytes. Every box has an <b>address</b>. Here each slot is 4 bytes wide, so addresses go up by 4.</p>', mem(blank));
      const m1 = blank.slice(); m1[0] = 42;
      S.add('A variable is a named box', '<p><code>x = 42</code> picks a free slot (address <code>0x100</code>) and writes 42 into it. The name <code>x</code> is just the compiler\'s label for that address.</p>', V.multi(mem(m1, { 0: 'active' }), V.kv({ x: '@0x100' })), { line: 1 });
      const m2 = m1.slice(); [7, 3, 9, 5].forEach((v, i) => { m2[2 + i] = v; });
      S.add('An array is one contiguous block', '<p>The four elements of <code>a</code> sit side by side, starting at the <b>base address</b> <code>0x108</code>.</p>', V.multi(mem(m2, V.span(2, 5, 'active')), V.kv({ x: '@0x100', a: '@0x108' })), { line: 2 });
      S.add('Index → address in one calculation', '<p>To find <code>a[2]</code> the CPU computes <code>0x108 + 2 × 4 = 0x110</code> and jumps straight there. No scanning — that is why array indexing is <b>O(1)</b>.</p>', V.multi(mem(m2, V.merge(V.span(2, 5, 'dim'), { 4: 'active' })), V.kv({ 'base': '0x108', 'i': 2, 'size': 4, 'address': '0x110' }, { address: 'active' })), { line: 3 });
      const m3 = m2.slice(); m3[7] = '0x110';
      S.add('A pointer stores an address', '<p><code>p</code> is itself a variable in memory (at <code>0x11C</code>). Its value is not 9 — it is the <b>address</b> where 9 lives.</p>', V.multi(mem(m3, { 7: 'path', 4: 'active' }, { p: 4 }), V.kv({ p: '0x110' }, { p: 'path' })), { line: 4 });
      S.add('Dereference: follow the arrow', '<p><code>*p</code> means "go to the address stored in p and read what is there": the value 9.</p>', V.multi(mem(m3, { 7: 'path', 4: 'done' }, { p: 4 }), V.kv({ p: '0x110', '*p': 9 }, { '*p': 'done' })), { line: 5 });
      const m4 = m2.slice(); m4[7] = '0x114';
      S.add('Pointer arithmetic', '<p>Adding 1 to a pointer moves it by one <b>element</b> (4 bytes), not one byte. Now <code>p</code> points at the 5.</p>', V.multi(mem(m4, { 7: 'path', 5: 'active' }, { p: 5 }), V.kv({ p: '0x114', '*p': 5 }, { p: 'path' })), { line: 6 });
      const m5 = m2.slice(); m5[7] = 'null';
      S.done('Null: pointing nowhere', '<p><code>null</code> is a reserved "no address" value. Linked structures use it to mark the end. Dereferencing null is a crash — always check before you follow.</p>', V.multi(mem(m5, { 7: 'bad' }), V.kv({ p: 'null' }, { p: 'bad' })), { line: 7, note: 'References in Java/Python are pointers with the arithmetic taken away.' });
    }
  });

  /* ---------------- Recursion ---------------- */
  add({
    slug: 'recursion', title: 'Recursion', blurb: 'A function that solves a problem by calling itself on a smaller one.',
    time: 'O(n) calls', space: 'O(n) stack',
    code: ['fact(n):', '  if n <= 1:', '    return 1          // base case', '  return n * fact(n-1) // recursive case'],
    build(S) {
      const N = 4;
      const chain = (k, results, hot) => {
        // build a chain tree fact(4) -> fact(3) ... up to depth k
        let node = null;
        for (let d = k; d >= 0; d--) {
          const n = N - d;
          node = { label: `fact(${n})`, children: node ? [node] : [], note: results[n] != null ? '= ' + results[n] : null, c: hot === n ? 'active' : results[n] != null ? 'done' : '' };
        }
        return node;
      };
      const frames = (k, hot) => { const a = []; for (let d = 0; d <= k; d++) a.push(`fact(${N - d})`); return V.stack(a, { hl: { [a.length - 1]: hot }, capacity: 4, label: 'call stack', x: 640, width: 120 }); };
      S.concept('Solve a smaller copy of the same problem', '<p>A recursive function has two parts: a <b>base case</b> it can answer directly, and a <b>recursive case</b> that shrinks the problem and calls itself.</p><p>We will compute <code>fact(4) = 4 × 3 × 2 × 1</code>.</p>', V.cards([{ h: 'Base case', b: 'fact(1) = 1. Stops the recursion.', c: 'done' }, { h: 'Recursive case', b: 'fact(n) = n × fact(n−1). Each call is one smaller.', c: 'active' }]), { line: [1, 2, 3, 4] });
      for (let k = 0; k < N; k++) {
        const n = N - k;
        S.add(`Call fact(${n})`, n > 1 ? `<p><code>${n}</code> is not the base case, so fact(${n}) must wait for <code>fact(${n - 1})</code>. A new <b>frame</b> is pushed on the call stack.</p>` : '<p><code>n = 1</code> is the base case. It returns 1 straight away — no further calls.</p>',
          V.row(V.tree(chain(k, n === 1 ? { 1: 1 } : {}, n)), frames(k, 'active')), { line: n > 1 ? 4 : [2, 3] });
      }
      const res = { 1: 1 };
      for (let n = 2; n <= N; n++) {
        res[n] = res[n - 1] * n;
        S.add(`fact(${n}) returns ${res[n]}`, `<p>fact(${n - 1}) handed back ${res[n - 1]}, so fact(${n}) computes <code>${n} × ${res[n - 1]} = ${res[n]}</code> and its frame is popped.</p>`,
          V.row(V.tree(chain(N - 1, Object.assign({}, res), n)), frames(N - n, 'done')), { line: 4 });
      }
      S.done('Depth costs memory', '<p>Every pending call holds a stack frame, so fact(n) uses <b>O(n)</b> stack space. Forget the base case and the stack grows until the program crashes with a <i>stack overflow</i>.</p>',
        V.cards([{ h: 'Time', b: 'n calls, constant work each: O(n).' }, { h: 'Space', b: 'n frames alive at the deepest point: O(n).' }, { h: 'Checklist', b: 'Base case reachable? Input shrinks every call? Results combined correctly?', c: 'active' }]));
    }
  });

  /* ---------------- Divide & Conquer ---------------- */
  add({
    slug: 'divide-and-conquer', title: 'Divide & Conquer', blurb: 'Split, solve the halves, combine.',
    time: 'O(n)', space: 'O(log n)',
    code: ['maxOf(a, lo, hi):', '  if lo == hi: return a[lo]     // one item', '  mid = (lo + hi) / 2', '  left  = maxOf(a, lo, mid)     // divide', '  right = maxOf(a, mid+1, hi)', '  return max(left, right)       // combine'],
    build(S) {
      const a = [3, 8, 1, 9, 4, 7, 2, 6];
      const mk = (lo, hi, d, showD, solved, hot) => {
        if (d > showD) return null;
        const mid = (lo + hi) >> 1;
        const key = lo + '-' + hi;
        const best = Math.max(...a.slice(lo, hi + 1));
        const node = { label: a.slice(lo, hi + 1).join(' '), c: hot === key ? 'active' : solved.has(key) ? 'done' : '', note: solved.has(key) ? 'max ' + best : null, children: [] };
        if (lo < hi) node.children = [mk(lo, mid, d + 1, showD, solved, hot), mk(mid + 1, hi, d + 1, showD, solved, hot)].filter(Boolean);
        return node;
      };
      S.concept('Three moves: divide, conquer, combine', '<p>Find the largest value in 8 numbers by <b>splitting</b> the array in half, finding the max of each half (recursively), and <b>combining</b> with one comparison.</p>', V.tree(mk(0, 7, 0, 0, new Set())), { line: 1 });
      for (let d = 1; d <= 3; d++) S.add(`Divide: level ${d}`, d < 3 ? `<p>Each piece splits at its midpoint. There are now ${2 ** d} pieces of size ${8 >> d}.</p>` : '<p>Pieces of size 1 are the base case: the max of one number is that number.</p>', V.tree(mk(0, 7, 0, d, new Set())), { line: d < 3 ? [3, 4, 5] : 2 });
      const solved = new Set(); const order = [];
      (function post(lo, hi) { if (lo < hi) { const m = (lo + hi) >> 1; post(lo, m); post(m + 1, hi); } order.push([lo, hi]); })(0, 7);
      order.filter(([l, h]) => l === h).forEach(([l, h]) => solved.add(l + '-' + h));
      S.add('Conquer the leaves', '<p>All eight single-item pieces are solved immediately.</p>', V.tree(mk(0, 7, 0, 3, solved)), { line: 2 });
      for (const [lo, hi] of order.filter(([l, h]) => l < h)) {
        solved.add(lo + '-' + hi);
        const m = (lo + hi) >> 1, L = Math.max(...a.slice(lo, m + 1)), Rr = Math.max(...a.slice(m + 1, hi + 1));
        S.add(`Combine ${hi - lo + 1} items`, `<p>max(${L}, ${Rr}) = <b>${Math.max(L, Rr)}</b>. One comparison merges two solved halves.</p>`, V.tree(mk(0, 7, 0, 3, new Set(solved), lo + '-' + hi)), { line: 6 });
      }
      for (const [lo, hi] of order) solved.add(lo + '-' + hi);
      S.done('The answer bubbles up', '<p>The root reports 9. The recurrence <code>T(n) = 2T(n/2) + O(1)</code> solves to <b>O(n)</b>; merge sort, quick sort and binary search all follow this same pattern with different combine steps.</p>', V.tree(mk(0, 7, 0, 3, solved)));
    }
  });
})();
