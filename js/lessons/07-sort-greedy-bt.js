/* Chapter 9 — Sorting & Searching, 10 — Greedy, 11 — Backtracking */
(function () {
  const L9 = (l) => COURSE.add(9, l), L10 = (l) => COURSE.add(10, l), L11 = (l) => COURSE.add(11, l);

  /* ---------------- Binary Search ---------------- */
  L9({
    slug: 'binary-search', title: 'Binary Search', blurb: 'Halve a sorted range every step.',
    time: 'O(log n)', space: 'O(1)',
    code: ['search(a, x):', '  lo = 0; hi = n - 1', '  while lo <= hi:', '    mid = (lo + hi) / 2', '    if a[mid] == x: return mid', '    if a[mid] < x: lo = mid + 1', '    else: hi = mid - 1', '  return -1'],
    build(S) {
      const a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], x = 23; let lo = 0, hi = a.length - 1;
      S.concept(`Find ${x} in a sorted array`, '<p>Look at the middle. Because the array is sorted, one comparison tells us which half <b>cannot</b> contain the target — discard it.</p>', V.multi(V.arr(a, { pointers: { lo, hi } }), V.kv({ target: x })), { line: [1, 2] });
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (a[mid] === x) { S.done(`Found at index ${mid}`, `<p>Only ${Math.ceil(Math.log2(a.length + 1))} comparisons at most for 10 items; a million items need about 20.</p>`, V.arr(a, { pointers: { mid }, hl: { [mid]: 'done' }, range: [lo, hi] }), { line: 5 }); break; }
        const go = a[mid] < x;
        S.add(`a[${mid}] = ${a[mid]} ${go ? '<' : '>'} ${x}`, `<p>The target must be to the ${go ? 'right' : 'left'} of mid. Discard ${go ? 'lo..mid' : 'mid..hi'}.</p>`, V.arr(a, { pointers: { lo, mid, hi }, hl: { [mid]: 'compare' }, range: [lo, hi] }), { line: [4, go ? 6 : 7] });
        if (go) lo = mid + 1; else hi = mid - 1;
      }
    }
  });

  L9({
    slug: 'binary-search-on-the-answer', title: 'Binary Search on the Answer', blurb: 'Search a range of candidate answers with a yes/no test.',
    time: 'O(n log(range))', space: 'O(1)',
    code: ['// smallest ship capacity that delivers all boxes in D days', 'feasible(cap): greedily fill each day; count days <= D?', 'lo = max(w); hi = sum(w)', 'while lo < hi:', '  mid = (lo + hi) / 2', '  if feasible(mid): hi = mid     // works, try smaller', '  else: lo = mid + 1             // too small'],
    build(S) {
      const w = [3, 2, 2, 4, 1, 4], D = 3; let lo = Math.max(...w), hi = w.reduce((a, b) => a + b, 0);
      const days = cap => { const g = []; let cur = 0, d = 0; w.forEach((x, i) => { if (cur + x > cap) { d++; cur = 0; } cur += x; g[i] = d; }); return g; };
      const cls = ['active', 'done', 'path', 'compare', 'bad', 'dim'];
      S.concept('The answer is a number in a range', `<p>Boxes must ship in order within ${D} days. Capacity ${lo} (largest box) is the least that could ever work; ${hi} (everything in one day) always works. And if capacity c works, any c' &gt; c works too — the yes/no answers are <b>monotonic</b>, so we can binary-search them.</p>`, V.multi(V.arr(w, { caption: 'box weights' }), V.kv({ lo, hi, days: D })), { line: [1, 2, 3] });
      while (lo < hi) {
        const mid = (lo + hi) >> 1; const g = days(mid); const need = Math.max(...g) + 1; const ok = need <= D;
        S.add(`Try capacity ${mid}`, `<p>Filling greedily needs ${need} day${need > 1 ? 's' : ''} (colours). ${ok ? `That fits, so the answer is ≤ ${mid}: hi = ${mid}.` : `Too many, so the answer is &gt; ${mid}: lo = ${mid + 1}.`}</p>`, V.multi(V.arr(w, { hl: Object.fromEntries(g.map((d, i) => [i, cls[d % 6]])) }), V.kv({ lo, mid, hi, 'days needed': need }, { 'days needed': ok ? 'done' : 'bad' })), { line: ok ? [5, 6] : [5, 7] });
        if (ok) hi = mid; else lo = mid + 1;
      }
      S.done(`Minimum capacity ${lo}`, '<p>log₂(range) feasibility checks, each O(n). The pattern applies whenever "does x work?" flips from no to yes exactly once.</p>', V.arr(w, { hl: Object.fromEntries(days(lo).map((d, i) => [i, cls[d % 6]])) }));
    }
  });

  /* ---------------- Simple Sorts ---------------- */
  L9({
    slug: 'simple-sorts', title: 'Simple Sorts', blurb: 'Bubble, selection and insertion sort.',
    time: 'O(n²)', space: 'O(1)',
    code: ['insertionSort(a):', '  for i in 1..n-1:', '    x = a[i]; j = i - 1', '    while j >= 0 and a[j] > x:', '      a[j+1] = a[j]; j--       // shift right', '    a[j+1] = x', '', 'bubble:    swap adjacent pairs out of order, repeat', 'selection: find the minimum, swap it to the front'],
    build(S) {
      const b = [5, 2, 4, 6, 1, 3];
      S.concept('Three quadratic classics', '<p><b>Bubble</b> swaps neighbours, <b>selection</b> repeatedly picks the minimum, <b>insertion</b> grows a sorted prefix. First a look at one bubble pass.</p>', V.bars(b), { line: 8 });
      for (let j = 0; j < b.length - 1; j++) { const sw = b[j] > b[j + 1]; S.add(`Bubble: compare ${b[j]}, ${b[j + 1]}`, sw ? '<p>Out of order — swap.</p>' : '<p>In order.</p>', V.bars(b, { hl: { [j]: sw ? 'bad' : 'compare', [j + 1]: sw ? 'bad' : 'compare' } }), { line: 8 }); if (sw) [b[j], b[j + 1]] = [b[j + 1], b[j]]; }
      S.add('After one pass', '<p>The largest value has bubbled to the end. n − 1 passes finish the job.</p>', V.bars(b, { hl: { [b.length - 1]: 'done' } }));
      const a = [5, 2, 4, 6, 1, 3];
      S.add('Insertion sort', '<p>Like sorting a hand of cards: take the next card and slide it left into place among the cards already sorted.</p>', V.bars(a, { hl: { 0: 'done' } }), { line: 1 });
      for (let i = 1; i < a.length; i++) {
        const x = a[i]; let j = i - 1; while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; } a[j + 1] = x;
        S.add(`Insert ${x}`, `<p>${i - 1 - j ? `${i - 1 - j} larger value${i - 1 - j > 1 ? 's' : ''} shift right; ` : ''}${x} lands at index ${j + 1}. The first ${i + 1} values are sorted.</p>`, V.bars(a, { hl: V.merge(V.span(0, i, 'done'), { [j + 1]: 'active' }) }), { line: [3, 4, 5, 6] });
      }
      S.done('When to use them', '<p>All three are O(n²) in the worst case. Insertion sort is O(n) on nearly-sorted data and is used inside fast library sorts for small sub-arrays.</p>', V.cards([{ h: 'Bubble', b: 'Simple; mostly educational. Stable.' }, { h: 'Selection', b: 'Fewest swaps (n − 1). Not stable.' }, { h: 'Insertion', b: 'Great for small or nearly sorted input. Stable.', c: 'done' }]));
    }
  });

  /* ---------------- Merge Sort ---------------- */
  L9({
    slug: 'merge-sort', title: 'Merge Sort', blurb: 'Sort the halves, then merge them.',
    time: 'O(n log n)', space: 'O(n)',
    code: ['mergeSort(a, lo, hi):', '  if lo >= hi: return', '  mid = (lo + hi) / 2', '  mergeSort(a, lo, mid)', '  mergeSort(a, mid+1, hi)', '  merge the two sorted halves'],
    build(S) {
      const a = [38, 27, 43, 3, 9, 82, 10, 15];
      S.concept('Divide and conquer sorting', '<p>Split until pieces have one element (already sorted). Then merge neighbouring sorted pieces with a two-pointer walk.</p>', V.bars(a), { line: [1, 2, 3] });
      (function ms(lo, hi) {
        if (lo >= hi) return; const mid = (lo + hi) >> 1; ms(lo, mid); ms(mid + 1, hi);
        const L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1);
        const m = []; let i = 0, j = 0; while (i < L.length || j < R.length) m.push(j >= R.length || (i < L.length && L[i] <= R[j]) ? L[i++] : R[j++]);
        S.add(`Merge [${L.join(',')}] + [${R.join(',')}]`, `<p>Both halves are sorted. Repeatedly take the smaller front item → [${m.join(', ')}].</p>`, V.bars(a, { hl: V.merge(V.span(lo, mid, 'compare'), V.span(mid + 1, hi, 'path')), range: [lo, hi] }), { line: 6 });
        m.forEach((v, k) => { a[lo + k] = v; });
        S.add(`Merged ${lo}..${hi}`, '<p>This range is now sorted.</p>', V.bars(a, { hl: V.span(lo, hi, 'done'), range: [lo, hi] }), { line: 6 });
      })(0, a.length - 1);
      S.done('Guaranteed O(n log n)', '<p>log₂ n levels of merging, O(n) work per level. Stable, predictable, and ideal for linked lists and external (on-disk) sorting. Cost: O(n) extra memory for merging.</p>', V.bars(a, { hl: V.span(0, a.length - 1, 'done') }));
    }
  });

  /* ---------------- Quick Sort ---------------- */
  L9({
    slug: 'quick-sort', title: 'Quick Sort', blurb: 'Partition around a pivot, recurse on both sides.',
    time: 'O(n log n) avg · O(n²) worst', space: 'O(log n)',
    code: ['quickSort(a, lo, hi):', '  if lo >= hi: return', '  p = partition(a, lo, hi)', '  quickSort(a, lo, p-1); quickSort(a, p+1, hi)', '', 'partition(a, lo, hi):      // Lomuto', '  pivot = a[hi]; i = lo', '  for j in lo..hi-1:', '    if a[j] < pivot: swap a[i], a[j]; i++', '  swap a[i], a[hi]; return i'],
    build(S) {
      const a = [7, 2, 1, 8, 6, 3, 5, 4]; const fixed = new Set(); let first = true;
      S.concept('Pick a pivot, split around it', '<p>Partitioning moves everything smaller than the pivot to its left and everything larger to its right. The pivot is then in its <b>final</b> position.</p>', V.bars(a), { line: [1, 2, 3, 4] });
      (function qs(lo, hi) {
        if (lo > hi) return; if (lo === hi) { fixed.add(lo); return; }
        const pv = a[hi]; let i = lo;
        for (let j = lo; j < hi; j++) {
          const sm = a[j] < pv;
          if (first) S.add(`${a[j]} vs pivot ${pv}`, sm ? `<p>${a[j]} &lt; ${pv}: swap it into the "small" zone at i = ${i}.</p>` : `<p>${a[j]} ≥ ${pv}: leave it.</p>`, V.bars(a, { pointers: { i, j }, range: [lo, hi], hl: V.merge(V.span(lo, i - 1, 'path'), { [hi]: 'active', [j]: sm ? 'done' : 'compare' }) }), { line: [8, 9] });
          if (sm) { [a[i], a[j]] = [a[j], a[i]]; i++; }
        }
        [a[i], a[hi]] = [a[hi], a[i]]; fixed.add(i);
        S.add(`Pivot ${pv} placed at ${i}`, `<p>${first ? 'Swap the pivot between the zones.' : `Partition ${lo}..${hi} around ${pv}.`} Left: smaller values; right: larger.</p>`, V.bars(a, { range: [lo, hi], hl: V.merge(V.span(lo, i - 1, 'path'), V.span(i + 1, hi, 'compare'), V.hl([...fixed], 'done')) }), { line: first ? 10 : 3 });
        first = false; qs(lo, i - 1); qs(i + 1, hi);
      })(0, a.length - 1);
      S.done('Fast in practice', '<p>Balanced splits give O(n log n); in-place partitioning is very cache friendly. A bad pivot on every call (e.g. sorted input with last-element pivot) degrades to O(n²) — random or median-of-three pivots avoid it.</p>', V.bars(a, { hl: V.span(0, a.length - 1, 'done') }));
    }
  });

  L9({
    slug: 'quickselect', title: 'Quickselect', blurb: 'Find the k-th smallest without fully sorting.',
    time: 'O(n) average', space: 'O(1)',
    code: ['select(a, k):', '  lo = 0; hi = n - 1', '  loop:', '    p = partition(a, lo, hi)', '    if p == k: return a[p]', '    if k < p: hi = p - 1      // recurse one side only', '    else: lo = p + 1'],
    build(S) {
      const a = [7, 2, 1, 8, 6, 3, 5, 4], k = 2; let lo = 0, hi = a.length - 1;
      S.concept('3rd smallest (k = 2)', '<p>After a partition the pivot sits in its sorted position. If that position is k, we are done; otherwise only <b>one</b> side can contain the answer.</p>', V.bars(a, { pointers: { k } }), { line: [1, 2] });
      for (; ;) {
        const pv = a[hi]; let i = lo; for (let j = lo; j < hi; j++) if (a[j] < pv) { [a[i], a[j]] = [a[j], a[i]]; i++; } [a[i], a[hi]] = [a[hi], a[i]];
        if (i === k) { S.done(`a[${k}] = ${a[k]}`, '<p>Expected work n + n/2 + n/4 + … ≈ 2n: linear on average, versus O(n log n) to sort.</p>', V.bars(a, { hl: { [k]: 'done' }, pointers: { k } }), { line: 5 }); break; }
        S.add(`Pivot ${pv} lands at ${i}`, `<p>${k < i ? `k = ${k} &lt; ${i}: keep only the left part.` : `k = ${k} &gt; ${i}: keep only the right part.`}</p>`, V.bars(a, { range: [lo, hi], hl: { [i]: 'active' }, pointers: { k } }), { line: [4, k < i ? 6 : 7] });
        if (k < i) hi = i - 1; else lo = i + 1;
      }
    }
  });

  L9({
    slug: 'counting-radix-sort', title: 'Counting & Radix Sort', blurb: 'Sort without comparisons by counting digits.',
    time: 'O(n + k) · O(d·(n + b))', space: 'O(n + k)',
    code: ['countingSort(a, maxValue):', '  count[v]++ for each v', '  prefix-sum count → final positions', '  place each v (right to left, for stability)', '', 'radixSort(a):', '  for each digit d from least significant:', '    stable counting sort by digit d'],
    build(S) {
      const a = [4, 2, 2, 8, 3, 3, 1]; const c = Array(9).fill(0);
      S.concept('Small integer keys', '<p>If values are small integers, we can count how many times each value appears instead of comparing them.</p>', V.multi(V.arr(a, { label: 'a' }), V.arr(c, { label: 'count' })), { line: 1 });
      a.forEach((v, i) => { c[v]++; });
      S.add('Count every value', '<p>One pass fills the counts: count[v] = how many times v occurs.</p>', V.multi(V.arr(a, { label: 'a', hl: V.span(0, a.length - 1, 'dim') }), V.arr(c, { label: 'count', hl: Object.fromEntries(c.map((x, i) => [i, x ? 'active' : ''])) })), { line: 2 });
      const out = []; c.forEach((x, v) => { for (let k = 0; k < x; k++) out.push(v); });
      S.add('Write values out in order', '<p>Walk the count array from 0 to max. Total work O(n + k) where k is the value range.</p>', V.multi(V.arr(c, { label: 'count' }), V.arr(out, { label: 'out', hl: V.span(0, out.length - 1, 'done') })), { line: [3, 4] });
      let r = [170, 45, 75, 90, 802, 24, 2, 66];
      S.add('Radix sort: big numbers, digit by digit', '<p>Range 0..802 is too wide for one counting array. Instead sort by the ones digit, then tens, then hundreds — each pass a <b>stable</b> counting sort over 10 digits.</p>', V.arr(r), { line: [6, 7, 8] });
      ['ones', 'tens', 'hundreds'].forEach((name, d) => {
        const p = 10 ** d; r = r.slice().sort((x, y) => Math.floor(x / p) % 10 - Math.floor(y / p) % 10);
        S.add(`Pass: ${name} digit`, `<p>Ordered by the ${name} digit; ties keep their previous order, so earlier passes are not undone.</p>`, V.multi(V.arr(r), V.kv({ digits: r.map(x => Math.floor(x / p) % 10).join(' ') })), { line: [7, 8] });
      });
      S.done('Beating n log n', '<p>Neither algorithm compares two elements, so the comparison lower bound does not apply. They need integer-like keys with a bounded range or digit count.</p>', V.arr(r, { hl: V.span(0, r.length - 1, 'done') }));
    }
  });

  L9({
    slug: 'stability-sorting-limit', title: 'Stability & the Sorting Limit', blurb: 'Why equal keys matter, and why n log n is a floor.',
    time: 'Ω(n log n) for comparison sorts', space: '—',
    code: ['// a comparison sort learns only from questions "a < b?"', '// n! possible orderings must be told apart', '// a binary decision tree with n! leaves has height', '//   >= log2(n!) ≈ n log2 n'],
    build(S) {
      S.concept('Stable sorting', '<p>Sort these cards by number. A <b>stable</b> sort keeps equal keys in their original order: 3♠ stays before 3♥.</p>', V.multi(V.arr(['3♠', '1♦', '3♥', '2♣'], { caption: 'input', size: 50 }), V.arr(['1♦', '2♣', '3♠', '3♥'], { caption: 'stable', hl: { 2: 'done', 3: 'done' }, size: 50 }), V.arr(['1♦', '2♣', '3♥', '3♠'], { caption: 'unstable (also correctly sorted!)', hl: { 2: 'bad', 3: 'bad' }, size: 50 })));
      S.add('Why stability matters', '<p>Sort a table by name, then stably by city: rows within each city stay alphabetical. Multi-key sorting and radix sort depend on it.</p>', V.cards([{ h: 'Stable', b: 'Merge, insertion, bubble, counting, Timsort', c: 'done' }, { h: 'Not stable', b: 'Quick sort, heap sort, selection sort', c: 'bad' }]));
      const leaf = (t) => ({ label: t, c: 'done' });
      const dt = { label: 'a<b?', children: [{ label: 'b<c?', elabel: 'y', children: [Object.assign(leaf('a b c'), { elabel: 'y' }), { label: 'a<c?', elabel: 'n', children: [Object.assign(leaf('a c b'), { elabel: 'y' }), Object.assign(leaf('c a b'), { elabel: 'n' })] }] }, { label: 'a<c?', elabel: 'n', children: [Object.assign(leaf('b a c'), { elabel: 'y' }), { label: 'b<c?', elabel: 'n', children: [Object.assign(leaf('b c a'), { elabel: 'y' }), Object.assign(leaf('c b a'), { elabel: 'n' })] }] }] };
      S.add('Sorting as a game of questions', '<p>Every comparison sort can be drawn as a decision tree. For 3 items there are 3! = 6 possible orders, so the tree needs 6 leaves — and at least 3 levels.</p>', V.tree(dt), { line: [1, 2] });
      S.done('The n log n floor', '<p>A binary tree with n! leaves is at least log₂(n!) deep, and log₂(n!) grows like n log₂ n. So <b>no</b> comparison sort can beat O(n log n) in the worst case — merge sort and heap sort are optimal.</p>', V.kv({ 'n = 10': '10! ≈ 3.6M orders → ≥ 22 comparisons', 'n = 1000': '≥ ~8,530 comparisons' }), { line: [3, 4] });
    }
  });

  /* ================= Greedy ================= */
  L10({
    slug: 'interval-scheduling', title: 'Interval Scheduling', blurb: 'Pick the meeting that ends earliest.',
    time: 'O(n log n)', space: 'O(1)',
    code: ['sort intervals by end time', 'lastEnd = -∞', 'for [s, e] in intervals:', '  if s >= lastEnd:', '    take it; lastEnd = e', '  else: skip (overlaps)'],
    build(S) {
      const iv = [[1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [5, 9], [6, 10], [8, 11], [8, 12], [2, 14], [12, 16]].sort((x, y) => x[1] - y[1]);
      const st = {}; let last = -1;
      const show = (cur) => ({ type: 'intervals', max: 16, items: iv.map(([s, e], i) => ({ s, e, c: i === cur && !st[i] ? 'compare' : st[i] || '' })), cursor: last >= 0 ? last : null });
      S.concept('Fit the most meetings in one room', '<p>Greedy rule: among the meetings that still fit, choose the one that <b>finishes first</b>. It leaves the most room for everything else. Sorted by end time:</p>', show(-1), { line: 1 });
      iv.forEach(([s, e], i) => {
        if (s >= last) { st[i] = 'done'; last = e; S.add(`Take ${s}–${e}`, `<p>Starts at ${s}, after the last chosen meeting ended. Room is now busy until ${e}.</p>`, show(i), { line: [4, 5] }); }
        else { st[i] = 'dim'; S.add(`Skip ${s}–${e}`, `<p>Starts at ${s}, before ${last}: it overlaps.</p>`, show(i), { line: 6 }); }
      });
      S.done(`${Object.values(st).filter(x => x === 'done').length} meetings`, '<p>Exchange argument: any optimal schedule can swap its first meeting for the earliest-ending one without losing anything. Repeating that argument proves the greedy choice optimal.</p>', show(-1));
    }
  });

  L10({
    slug: 'huffman-coding', title: 'Huffman Coding', blurb: 'Merge the two rarest symbols until one tree remains.',
    time: 'O(n log n)', space: 'O(n)',
    code: ['pq = leaf node per symbol, keyed by frequency', 'while pq has more than one node:', '  a = pq.popMin(); b = pq.popMin()', '  pq.push(node(a.freq + b.freq, a, b))', 'code = path from root: left 0, right 1'],
    build(S) {
      const f = { a: 5, b: 9, c: 12, d: 13, e: 16, f: 45 };
      let pq = Object.entries(f).map(([s, w]) => ({ label: `${s}:${w}`, w, sym: s, children: [] }));
      const forest = (hl) => ({ label: 'queue', c: 'muted', children: pq.slice().sort((x, y) => x.w - y.w).map(t => Object.assign(JSON.parse(JSON.stringify(t)), { ec: 'dim', c: hl.includes(t) ? 'active' : t.c })) });
      S.concept('Frequent symbols get short codes', '<p>Fixed-length codes waste bits. Huffman builds a binary tree bottom-up so frequent symbols end up near the root (short codes) and rare ones deep down.</p>', V.tree(forest([])), { line: 1 });
      while (pq.length > 1) {
        pq.sort((x, y) => x.w - y.w); const [a, b] = pq.splice(0, 2);
        const nd = { label: String(a.w + b.w), w: a.w + b.w, children: [Object.assign(a, { elabel: 0 }), Object.assign(b, { elabel: 1 })] };
        pq.push(nd);
        S.add(`Merge ${a.label.split(':')[0]} + ${b.label.split(':')[0]}`, `<p>The two lightest trees (${a.w} and ${b.w}) become children of a new node weighing ${a.w + b.w}.</p>`, V.tree(forest([nd])), { line: [2, 3, 4] });
      }
      const codes = {}; (function walk(n, p) { if (n.sym) codes[n.sym] = p || '0'; (n.children || []).forEach((k, i) => walk(k, p + i)); })(pq[0], '');
      const bits = Object.entries(f).reduce((s, [k, w]) => s + w * codes[k].length, 0);
      S.done('Read off the codes', `<p>Left = 0, right = 1. No code is a prefix of another, so decoding is unambiguous. Total: ${bits} bits, versus ${3 * 100} with fixed 3-bit codes.</p>`, V.multi(V.tree(pq[0]), V.kv(codes)), { line: 5 });
    }
  });

  L10({
    slug: 'when-greedy-fails', title: 'When Greedy Fails', blurb: 'Locally best is not always globally best.',
    time: '—', space: '—',
    code: ['greedyCoins(amount, coins):', '  while amount > 0:', '    take the largest coin <= amount', '', '// coins {1, 3, 4}, amount 6', '// greedy: 4 + 1 + 1   (3 coins)', '// best:   3 + 3       (2 coins)'],
    build(S) {
      S.concept('Make 6 with coins {1, 3, 4}', '<p>The greedy rule "always take the largest coin that fits" works for everyday currency. Does it always work?</p>', V.arr([1, 3, 4], { caption: 'coin types', noIdx: true }), { line: [1, 2, 3] });
      S.add('Greedy takes 4', '<p>4 is the largest coin ≤ 6. Remaining: 2.</p>', V.multi(V.arr([4], { hl: { 0: 'active' }, noIdx: true }), V.kv({ remaining: 2 })), { line: 3 });
      S.add('Then 1 and 1', '<p>Only 1s fit now. Greedy uses 3 coins.</p>', V.multi(V.arr([4, 1, 1], { hl: { 1: 'compare', 2: 'compare' }, noIdx: true }), V.kv({ coins: 3 }, { coins: 'bad' })), { line: 6 });
      S.add('But 3 + 3 uses 2', '<p>The early choice of 4 looked best but blocked a better overall answer. The greedy-choice property does not hold for this coin set.</p>', V.multi(V.arr([3, 3], { hl: { 0: 'done', 1: 'done' }, noIdx: true }), V.kv({ coins: 2 }, { coins: 'done' })), { line: 7 });
      S.done('How to tell', '<p>Greedy is correct only when you can prove it, usually by an exchange argument. Otherwise explore all choices efficiently — dynamic programming solves coin change for any coin set.</p>', V.cards([{ h: 'Greedy works', b: 'Interval scheduling, Huffman, Dijkstra, Kruskal/Prim, fractional knapsack', c: 'done' }, { h: 'Greedy fails', b: 'Arbitrary coin systems, 0/1 knapsack, longest path', c: 'bad' }]));
    }
  });

  /* ================= Backtracking ================= */
  L11({
    slug: 'subsets', title: 'Subsets', blurb: 'Include or exclude each element: a binary decision tree.',
    time: 'O(n · 2ⁿ)', space: 'O(n)',
    code: ['subsets(i, cur):', '  if i == n: output cur; return', '  subsets(i+1, cur)              // exclude a[i]', '  cur.push(a[i])', '  subsets(i+1, cur)              // include a[i]', '  cur.pop()                       // undo'],
    build(S) {
      const a = [1, 2, 3]; const out = [];
      const build = (i, cur, upto, path) => {
        const key = cur.join(',') + '|' + i; const label = '{' + cur.join(',') + '}';
        if (!upto.has(key)) return null;
        const node = { label, c: path.has(key) ? (i === a.length ? 'done' : 'active') : i === a.length ? 'path' : '', children: [] };
        if (i < a.length) node.children = [build(i + 1, cur, upto, path), build(i + 1, cur.concat(a[i]), upto, path)].map((k, j) => k && Object.assign(k, { elabel: j ? '+' + a[i] : '−' }));
        return node;
      };
      const seen = new Set(); const steps = [];
      (function rec(i, cur, path) { const key = cur.join(',') + '|' + i; seen.add(key); path = path.concat(key); if (i === a.length) { out.push('{' + cur.join(',') + '}'); steps.push([new Set(seen), new Set(path), out.slice()]); return; } rec(i + 1, cur, path); rec(i + 1, cur.concat(a[i]), path); })(0, [], []);
      S.concept('Every element: in or out', '<p>For [1, 2, 3], walk a decision tree: at depth i decide whether a[i] is in. Each leaf is one subset; there are 2³ = 8.</p>', V.tree(build(0, [], new Set(['|0']), new Set())), { line: 1 });
      steps.forEach(([sn, path, o], k) => S.add(`Leaf ${o[o.length - 1]}`, k === 0 ? '<p>Exclude everything first: the empty set.</p>' : '<p>Backtrack to the latest undecided choice, flip it, and go down again.</p>', V.multi(V.tree(build(0, [], sn, path), { levelH: 56 }), V.kv({ found: o.length })), { line: [2, 3, 4, 5, 6] }));
      S.done('2ⁿ subsets', `<p>${out.join(' ')}. Copying each subset costs up to n, so O(n·2ⁿ) overall. The "undo" step is the heart of backtracking: one shared list, modified and restored.</p>`, V.tree(build(0, [], seen, new Set())));
    }
  });

  L11({
    slug: 'permutations', title: 'Permutations', blurb: 'Choose an unused element for each position.',
    time: 'O(n · n!)', space: 'O(n)',
    code: ['perm(cur, used):', '  if len(cur) == n: output cur; return', '  for x in a:', '    if x not used:', '      use x; cur.push(x)', '      perm(cur, used)', '      cur.pop(); unuse x       // backtrack'],
    build(S) {
      const a = [1, 2, 3]; const shown = new Set(); const out = [];
      const build = (cur, path) => { const key = cur.join(''); if (!shown.has(key)) return null; return { label: cur.length ? cur.join(' ') : 'start', c: path.has(key) ? (cur.length === a.length ? 'done' : 'active') : cur.length === a.length ? 'path' : '', children: a.filter(x => !cur.includes(x)).map(x => build(cur.concat(x), path)) }; };
      shown.add('');
      S.concept('Fill positions one by one', '<p>The first slot has 3 options, the next 2, the last 1: 3! = 6 orderings. Track which elements are used; undo after exploring.</p>', V.tree(build([], new Set())), { line: 1 });
      (function rec(cur, path) {
        const key = cur.join(''); shown.add(key); path = new Set([...path, key]);
        if (cur.length === a.length) { out.push(cur.join('')); S.add(`Found ${cur.join(' ')}`, out.length === 1 ? '<p>Go deep with the smallest unused element each time.</p>' : '<p>Undo the last choices and take the next unused option.</p>', V.multi(V.tree(build([], path)), V.kv({ found: out.length })), { line: [2, 3, 4, 5, 6, 7] }); return; }
        for (const x of a) if (!cur.includes(x)) rec(cur.concat(x), path);
      })([], new Set());
      S.done('n! leaves', `<p>${out.join(', ')}. Factorial growth is brutal: 10 items already have 3.6 million orderings.</p>`, V.tree(build([], new Set())));
    }
  });

  L11({
    slug: 'n-queens', title: 'N-Queens', blurb: 'Place queens row by row; retreat on conflict.',
    time: 'O(n!)', space: 'O(n)',
    code: ['place(row):', '  if row == n: solution!', '  for col in 0..n-1:', '    if safe(row, col):          // no column/diagonal clash', '      put queen; place(row + 1)', '      remove queen              // backtrack'],
    build(S) {
      const n = 4; const q = [];
      const board = (hl) => { const cells = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (q[r] === c ? '♛' : ''))); return V.grid(cells, { hl, checker: true, square: true, size: 56 }); };
      const safe = (r, c) => q.every((qc, qr) => qc !== c && Math.abs(qc - c) !== r - qr);
      S.concept('4 queens, no attacks', '<p>Queens attack along rows, columns and diagonals. Place one queen per row; if a row has no safe column, <b>backtrack</b> and move the previous queen.</p>', board({}), { line: 1 });
      let done = false;
      (function place(r) {
        if (r === n) { done = true; S.done('Solution found', '<p>Every row has a queen and none attack each other. Pruning means we never explored most of the 4⁴ = 256 raw placements.</p>', board(Object.fromEntries(q.map((c, rr) => [rr + ',' + c, 'done']))), { line: 2 }); return; }
        for (let c = 0; c < n && !done; c++) {
          if (!safe(r, c)) continue;
          q[r] = c;
          S.add(`Row ${r}: queen at column ${c}`, `<p>Column ${c} is safe from the queens above.</p>`, board(Object.fromEntries(q.map((cc, rr) => [rr + ',' + cc, rr === r ? 'active' : 'done']))), { line: [3, 4, 5] });
          place(r + 1);
          if (done) return;
          S.add(`Backtrack from row ${r}`, `<p>No way to finish with a queen at (${r}, ${c}). Remove it and try the next column.</p>`, board({ [r + ',' + c]: 'bad' }), { line: 6 });
          q.length = r;
        }
        if (!done && r < n) { const blocked = {}; for (let c = 0; c < n; c++) blocked[r + ',' + c] = 'dim'; }
      })(0);
    }
  });

  L11({
    slug: 'solving-a-maze', title: 'Solving a Maze', blurb: 'Depth-first exploration with undo.',
    time: 'O(cells)', space: 'O(cells)',
    code: ['solve(r, c):', '  if outside, wall or visited: return false', '  mark visited; push (r, c) on path', '  if (r, c) is exit: return true', '  for each direction (down, right, up, left):', '    if solve(neighbour): return true', '  pop (r, c) from path            // dead end', '  return false'],
    build(S) {
      const M = ['S.#...', '.##.#.', '...#..', '#.#..#', '..#.#.', '#...E.'].map(r => r.split(''));
      const R = M.length, C = M[0].length; const vis = new Set(), path = [], dead = new Set();
      const show = (cur) => { const cells = M.map(r => r.map(ch => (ch === '#' ? '' : ch === '.' ? '' : ch))); const hl = {}; M.forEach((r, i) => r.forEach((ch, j) => { if (ch === '#') hl[i + ',' + j] = 'dim'; })); dead.forEach(k => { hl[k] = 'bad'; }); path.forEach(k => { hl[k] = 'path'; }); if (cur) hl[cur] = 'active'; return V.grid(cells, { hl, size: 48 }); };
      S.concept('Find a way from S to E', '<p>Grey cells are walls. Walk forward while you can; when stuck, retreat to the last junction with an untried direction.</p>', show(null), { line: 1 });
      let steps = 0;
      const solve = (r, c) => {
        if (r < 0 || c < 0 || r >= R || c >= C || M[r][c] === '#' || vis.has(r + ',' + c)) return false;
        vis.add(r + ',' + c); path.push(r + ',' + c); steps++;
        if (M[r][c] === 'E') { S.done('Exit reached', `<p>The purple cells are the path, red cells were dead ends. Each cell is entered at most once: O(cells).</p>`, show(r + ',' + c), { line: 4 }); return true; }
        if (steps % 2 === 1 || steps < 4) S.add(`Step into (${r}, ${c})`, '<p>Try down, right, up, left in that order.</p>', show(r + ',' + c), { line: [3, 5] });
        for (const [dr, dc] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (solve(r + dr, c + dc)) return true;
        path.pop(); dead.add(r + ',' + c);
        S.add(`Dead end at (${r}, ${c})`, '<p>Every direction failed. Pop this cell off the path and back up.</p>', show(null), { line: [7, 8] });
        return false;
      };
      solve(0, 0);
    }
  });
})();
