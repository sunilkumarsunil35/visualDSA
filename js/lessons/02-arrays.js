/* Chapter 2 — Arrays & Strings */
(function () {
  const add = (l) => COURSE.add(2, l);

  /* ---------------- Arrays ---------------- */
  add({
    slug: 'arrays', title: 'Arrays', blurb: 'Fixed-size, contiguous, instant access by index.',
    time: 'O(1) read · O(n) insert', space: 'O(n)',
    code: ['read(a, i):', '  return a[i]', '', 'insert(a, i, x):', '  for j = size-1 down to i:', '    a[j+1] = a[j]       // shift right', '  a[i] = x; size++', '', 'remove(a, i):', '  for j = i to size-2:', '    a[j] = a[j+1]       // shift left', '  size--'],
    build(S) {
      let a = [5, 12, 7, 3, 9, null, null, null];
      S.concept('Boxes in a row', '<p>An array is a block of equal-sized slots. This one has room for 8 values and currently holds 5 — the dashed slots are unused capacity.</p>', V.multi(V.arr(a), V.kv({ size: 5, capacity: 8 })));
      S.add('Read a[3] in one step', '<p>Because slots are contiguous, the address of <code>a[3]</code> is computed directly. No matter how long the array, reading by index is <b>O(1)</b>.</p>', V.arr(a, { hl: { 3: 'active' }, pointers: { i: 3 } }), { line: [1, 2] });
      S.add('Insert 4 at index 1', '<p>Slot 1 is taken. To make room every element from index 1 onward must slide one place right — starting from the <b>end</b> so nothing is overwritten.</p>', V.arr(a, { hl: { 1: 'compare' }, pointers: { i: 1 } }), { line: 4 });
      for (let j = 4; j >= 1; j--) {
        a[j + 1] = a[j];
        S.add(`Shift a[${j}] → a[${j + 1}]`, `<p>Copy ${a[j]} one slot right.</p>`, V.arr(a, { hl: { [j + 1]: 'active', [j]: 'dim' }, pointers: { j } }), { line: [5, 6] });
      }
      a[1] = 4;
      S.add('Write the new value', '<p>Slot 1 is free, write 4. Inserting near the front cost 4 shifts: insert is <b>O(n)</b> in the worst case.</p>', V.multi(V.arr(a, { hl: { 1: 'done' } }), V.kv({ size: 6, shifts: 4 })), { line: 7 });
      S.add('Remove index 2', '<p>Removing leaves a hole, so everything after it slides left to close the gap.</p>', V.arr(a, { hl: { 2: 'bad' }, pointers: { i: 2 } }), { line: 9 });
      for (let j = 2; j <= 4; j++) { a[j] = a[j + 1]; S.add(`Shift a[${j + 1}] → a[${j}]`, `<p>Copy ${a[j]} one slot left.</p>`, V.arr(a, { hl: { [j]: 'active' }, pointers: { j } }), { line: [10, 11] }); }
      a[5] = null;
      S.done('Fast reads, slow middle edits', '<p>Arrays shine when you mostly read by index or append at the end. Inserting or deleting in the middle costs a shift of everything after it.</p>', V.multi(V.arr(a), V.cards([{ h: 'read / write a[i]', b: 'O(1)', c: 'done' }, { h: 'insert / delete at end', b: 'O(1)', c: 'done' }, { h: 'insert / delete in middle', b: 'O(n) shifts', c: 'bad' }])), { line: 12 });
    }
  });

  /* ---------------- Dynamic Arrays ---------------- */
  add({
    slug: 'dynamic-arrays', title: 'Dynamic Arrays', blurb: 'Grow by doubling; appends are O(1) amortized.',
    time: 'O(1) amortized push', space: 'O(n)',
    code: ['push(x):', '  if size == capacity:', '    new = allocate(2 * capacity)', '    copy all items into new', '    data = new', '  data[size] = x', '  size++'],
    build(S) {
      let cap = 1, data = [null], size = 0, copies = 0;
      const show = (hl, extra) => V.multi(V.arr(data, { hl, caption: `capacity ${cap}` }), extra, V.kv({ size, capacity: cap, 'total copies': copies }));
      S.concept('An array that grows', '<p>A dynamic array (ArrayList, vector, Python list) wraps a fixed array and replaces it with a bigger one when it fills up. We start with capacity 1.</p>', show({}));
      for (let x = 1; x <= 9; x++) {
        const v = x * 10;
        if (size === cap) {
          const old = data.slice();
          cap *= 2; data = old.concat(Array(cap - old.length).fill(null)); copies += size;
          S.add(`Full! Double to ${cap}`, `<p>No room for ${v}. Allocate a new block of ${cap} slots and copy the ${size} existing item${size > 1 ? 's' : ''} across (${size} copies).</p>`,
            V.multi(V.arr(old, { hl: V.span(0, old.length - 1, 'dim'), caption: 'old block' }), V.arr(data, { hl: V.span(0, size - 1, 'compare'), caption: `new block · capacity ${cap}` }), V.kv({ size, capacity: cap, 'total copies': copies }, { 'total copies': 'compare' })), { line: [2, 3, 4, 5] });
        }
        data[size] = v; size++;
        S.add(`Push ${v}`, `<p>There is space, so ${v} goes straight into slot ${size - 1}. That is a single write.</p>`, show({ [size - 1]: 'active' }), { line: [6, 7] });
      }
      S.done('Amortized O(1)', `<p>9 pushes caused only ${copies} copies in total, fewer than 2 per push. Because the capacity doubles, expensive resizes get rarer as the array grows. Averaged over all pushes, each one is <b>O(1)</b>.</p>`, show({}), { note: 'Growing by a fixed +10 instead of ×2 would make n pushes cost O(n²) total.' });
    }
  });

  /* ---------------- Two Pointers ---------------- */
  add({
    slug: 'two-pointers', title: 'Two Pointers', blurb: 'Walk inward from both ends of a sorted array.',
    time: 'O(n)', space: 'O(1)',
    code: ['pairSum(a, target):     // a is sorted', '  L = 0; R = n - 1', '  while L < R:', '    s = a[L] + a[R]', '    if s == target: return (L, R)', '    if s < target: L++   // need bigger', '    else: R--            // need smaller', '  return none'],
    build(S) {
      const a = [1, 3, 4, 6, 8, 11, 14], t = 10;
      let L = 0, R = a.length - 1;
      S.concept('Find two numbers that add to 10', '<p>Checking every pair is O(n²). Since the array is <b>sorted</b> we can do better: start one pointer at each end.</p>', V.multi(V.arr(a, { pointers: { L, R } }), V.kv({ target: t })), { line: [1, 2] });
      while (L < R) {
        const s = a[L] + a[R];
        if (s === t) { S.done('Found it', `<p>${a[L]} + ${a[R]} = ${t}. Each step discarded one element for good, so the scan is <b>O(n)</b>.</p>`, V.multi(V.arr(a, { pointers: { L, R }, hl: { [L]: 'done', [R]: 'done' }, range: [L, R] }), V.kv({ target: t, sum: s }, { sum: 'done' })), { line: 5 }); break; }
        if (s < t) { S.add(`${a[L]} + ${a[R]} = ${s} is too small`, `<p>Every pair using a[L] = ${a[L]} with something left of R is even smaller. a[L] can never be in the answer — move <b>L right</b>.</p>`, V.multi(V.arr(a, { pointers: { L, R }, hl: { [L]: 'bad', [R]: 'compare' }, range: [L, R] }), V.kv({ target: t, sum: s }, { sum: 'compare' })), { line: [4, 6] }); L++; }
        else { S.add(`${a[L]} + ${a[R]} = ${s} is too big`, `<p>a[R] = ${a[R]} paired with the smallest remaining value is still too big, so it is useless — move <b>R left</b>.</p>`, V.multi(V.arr(a, { pointers: { L, R }, hl: { [L]: 'compare', [R]: 'bad' }, range: [L, R] }), V.kv({ target: t, sum: s }, { sum: 'compare' })), { line: [4, 7] }); R--; }
      }
    }
  });

  /* ---------------- Sliding Window ---------------- */
  add({
    slug: 'sliding-window', title: 'Sliding Window', blurb: 'Grow the right edge, shrink the left edge, never restart.',
    time: 'O(n)', space: 'O(k)',
    code: ['longestUnique(s):', '  L = 0; seen = {}; best = 0', '  for R in 0..n-1:', '    while s[R] in seen:', '      remove s[L] from seen; L++', '    add s[R] to seen', '    best = max(best, R - L + 1)', '  return best'],
    build(S) {
      const s = 'abcbdaeb'.split(''); let L = 0, best = 0, bestW = null; const seen = new Set();
      const show = (R, hl, wins) => V.multi(V.arr(s, { pointers: { L, R }, window: wins || [L, R], hl }), V.kv({ window: s.slice(L, (R == null ? L - 1 : R) + 1).join('') || '—', seen: '{' + [...seen].join(',') + '}', best }));
      S.concept('Longest run with no repeated letter', '<p>A window <code>[L, R]</code> always holds distinct letters. <b>R</b> moves forward every step; <b>L</b> only moves forward when a duplicate forces it.</p>', V.multi(V.arr(s), V.kv({ best: 0 })), { line: [1, 2] });
      for (let R = 0; R < s.length; R++) {
        while (seen.has(s[R])) {
          S.add(`'${s[R]}' is already inside`, `<p>Adding s[${R}] would duplicate '${s[R]}'. Drop s[${L}] = '${s[L]}' from the left.</p>`, show(R, { [R]: 'bad', [L]: 'compare' }, [L, R - 1]), { line: [4, 5] });
          seen.delete(s[L]); L++;
        }
        seen.add(s[R]);
        const len = R - L + 1; const nb = len > best; if (nb) { best = len; bestW = [L, R]; }
        S.add(`Extend to '${s.slice(L, R + 1).join('')}'`, `<p>Add '${s[R]}'. Window length ${len}${nb ? ' — a new best.' : '.'}</p>`, show(R, { [R]: nb ? 'done' : 'active' }), { line: [6, 7] });
      }
      S.done(`Answer: ${best}`, `<p>The longest window was '${s.slice(bestW[0], bestW[1] + 1).join('')}'. Each letter entered the window once and left at most once, so the whole scan is <b>O(n)</b>, not O(n²).</p>`, V.multi(V.arr(s, { window: bestW, hl: V.span(bestW[0], bestW[1], 'done') }), V.kv({ best })), { line: 8 });
    }
  });

  /* ---------------- Prefix Sums ---------------- */
  add({
    slug: 'prefix-sums', title: 'Prefix Sums', blurb: 'Precompute running totals to answer range sums in O(1).',
    time: 'O(n) build · O(1) query', space: 'O(n)',
    code: ['build(a):', '  P[0] = 0', '  for i in 0..n-1:', '    P[i+1] = P[i] + a[i]', '', 'rangeSum(l, r):   // inclusive', '  return P[r+1] - P[l]'],
    build(S) {
      const a = [3, 1, 4, 1, 5, 9, 2]; const P = [0, null, null, null, null, null, null, null];
      S.concept('Many range-sum questions', '<p>"What is the sum of a[2..5]?" Adding the elements each time costs O(n) per question. With a little preparation, every question costs O(1).</p>', V.multi(V.arr(a, { label: 'a' }), V.arr(P, { label: 'P', hl: { 0: 'done' } })), { line: [1, 2] });
      for (let i = 0; i < a.length; i++) {
        P[i + 1] = P[i] + a[i];
        S.add(`P[${i + 1}] = ${P[i]} + ${a[i]}`, `<p>P[${i + 1}] is the total of the first ${i + 1} element${i ? 's' : ''}.</p>`, V.multi(V.arr(a, { label: 'a', hl: V.merge(V.span(0, i - 1, 'dim'), { [i]: 'active' }) }), V.arr(P, { label: 'P', hl: { [i]: 'compare', [i + 1]: 'active' } })), { line: [3, 4] });
      }
      S.add('Query sum(2, 5)', '<p>The sum of a[2..5] is "everything up to 5" minus "everything before 2": <code>P[6] − P[2] = 23 − 4 = 19</code>.</p>', V.multi(V.arr(a, { label: 'a', hl: V.span(2, 5, 'done') }), V.arr(P, { label: 'P', hl: { 6: 'active', 2: 'bad' } }), V.kv({ 'P[6]': 23, 'P[2]': 4, sum: 19 }, { sum: 'done' })), { line: [6, 7] });
      S.done('One subtraction per query', '<p>Build once in O(n), then each query is O(1). The same idea extends to 2-D grids (sum of a rectangle) and to counting subarrays with a given sum using a hash map of prefix values.</p>', V.multi(V.arr(a, { label: 'a', hl: V.span(0, 2, 'done') }), V.arr(P, { label: 'P', hl: { 3: 'active', 0: 'bad' } }), V.kv({ 'sum(0,2) = P[3] − P[0]': 8 })));
    }
  });

  /* ---------------- Maximum Subarray ---------------- */
  add({
    slug: 'maximum-subarray', title: 'Maximum Subarray', blurb: "Kadane's algorithm: extend or restart.",
    time: 'O(n)', space: 'O(1)',
    code: ['maxSub(a):', '  cur = best = a[0]', '  for i in 1..n-1:', '    cur = max(a[i], cur + a[i])  // extend or restart', '    best = max(best, cur)', '  return best'],
    build(S) {
      const a = [-2, 1, -3, 4, -1, 2, 1, -5, 4];
      let cur = a[0], best = a[0], start = 0, bs = 0, be = 0;
      S.concept('Best contiguous sum', '<p>Which run of neighbours has the largest total? At every index we ask one question: is it better to <b>extend</b> the run ending at the previous index, or <b>restart</b> here?</p>', V.multi(V.arr(a, { hl: { 0: 'active' } }), V.kv({ cur, best })), { line: [1, 2] });
      for (let i = 1; i < a.length; i++) {
        const ext = cur + a[i]; const restart = a[i] > ext;
        if (restart) { cur = a[i]; start = i; } else cur = ext;
        const nb = cur > best; if (nb) { best = cur; bs = start; be = i; }
        S.add(restart ? `Restart at ${a[i]}` : `Extend with ${a[i]}`, restart ? `<p>The run so far sums to ${ext - a[i]}, which only drags ${a[i]} down. Start fresh: cur = ${cur}.</p>` : `<p>cur + ${a[i]} = ${cur} is at least ${a[i]} alone, so keep the run going.${nb ? ' New best!' : ''}</p>`,
          V.multi(V.arr(a, { window: [start, i], hl: V.merge(V.span(bs, be, 'done'), { [i]: 'active' }) }), V.kv({ cur, best }, { cur: 'active', best: nb ? 'done' : '' })), { line: nb ? [4, 5] : 4 });
      }
      S.done(`Maximum sum ${best}`, `<p>The run a[${bs}..${be}] = [${a.slice(bs, be + 1).join(', ')}] totals ${best}. One pass, two variables.</p>`, V.arr(a, { hl: V.span(bs, be, 'done'), window: [bs, be] }), { line: 6 });
    }
  });

  /* ---------------- Merge Intervals ---------------- */
  add({
    slug: 'merge-intervals', title: 'Merge Intervals', blurb: 'Sort by start, then fold overlapping ranges together.',
    time: 'O(n log n)', space: 'O(n)',
    code: ['merge(iv):', '  sort iv by start', '  out = [iv[0]]', '  for each [s, e] in iv[1..]:', '    if s <= out.last.end:        // overlap', '      out.last.end = max(out.last.end, e)', '    else:', '      out.append([s, e])', '  return out'],
    build(S) {
      const raw = [[8, 10], [1, 3], [15, 17], [2, 6], [9, 12], [16, 18]];
      const iv = raw.slice().sort((x, y) => x[0] - y[0]);
      const items = (list, hl) => list.map(([s, e], i) => ({ s, e, label: '#' + i, c: hl[i] }));
      S.concept('Overlapping meetings', '<p>Combine any intervals that overlap into one. In the order given, overlaps are hard to spot.</p>', { type: 'intervals', items: items(raw, {}), max: 18 });
      S.add('Sort by start time', '<p>After sorting, any interval that overlaps the current merged block must come right after it.</p>', { type: 'intervals', items: items(iv, {}), max: 18 }, { line: 2 });
      const out = [iv[0].slice()];
      const show = (hlIn, hlOut) => V.multi({ type: 'intervals', items: items(iv, hlIn), max: 18, caption: 'input (sorted)' }, { type: 'intervals', items: out.map(([s, e], i) => ({ s, e, label: 'out', c: hlOut[i] })), max: 18, caption: 'merged' });
      S.add('Seed the output', '<p>The first interval starts the first merged block.</p>', show({ 0: 'done' }, { 0: 'active' }), { line: 3 });
      for (let i = 1; i < iv.length; i++) {
        const [s, e] = iv[i], last = out[out.length - 1];
        if (s <= last[1]) { const old = last[1]; last[1] = Math.max(last[1], e); S.add(`[${s}, ${e}] overlaps`, `<p>${s} ≤ ${old}, so it joins the current block, which now ends at ${last[1]}.</p>`, show({ [i]: 'active' }, { [out.length - 1]: 'active' }), { line: [5, 6] }); }
        else { out.push([s, e]); S.add(`[${s}, ${e}] starts a new block`, `<p>${s} &gt; ${last[1]}: there is a gap, so the previous block is final.</p>`, show({ [i]: 'compare' }, { [out.length - 1]: 'compare' }), { line: [7, 8] }); }
      }
      S.done(`${out.length} merged intervals`, '<p>Sorting dominates at O(n log n); the merge itself is a single O(n) pass.</p>', show({}, Object.fromEntries(out.map((_, i) => [i, 'done']))), { line: 9 });
    }
  });

  /* ---------------- Pattern Matching ---------------- */
  add({
    slug: 'pattern-matching', title: 'Pattern Matching', blurb: 'Slide the pattern along the text and compare.',
    time: 'O(n·m)', space: 'O(1)',
    code: ['find(text, pat):', '  for s in 0..n-m:              // every shift', '    j = 0', '    while j < m and text[s+j] == pat[j]:', '      j++', '    if j == m: return s', '  return -1'],
    build(S) {
      const t = 'ABABDABACD'.split(''), p = 'ABAC'.split(''), n = t.length, m = p.length;
      const show = (s, j, ok) => {
        const th = {}, ph = {};
        for (let k = 0; k < j; k++) { th[s + k] = 'done'; ph[k] = 'done'; }
        if (j < m) { th[s + j] = ok ? 'done' : 'bad'; ph[j] = ok ? 'done' : 'bad'; }
        return V.multi(V.arr(t, { hl: th, cols: n, label: 'text' }), V.arr(p, { hl: ph, cols: n, offset: s, label: 'pattern', noIdx: true }));
      };
      S.concept('Where does "ABAC" appear?', '<p>The brute-force approach lines the pattern up at every position of the text and compares letter by letter.</p>', show(0, 0, null).panels ? V.multi(V.arr(t, { cols: n, label: 'text' }), V.arr(p, { cols: n, label: 'pattern', noIdx: true })) : null, { line: 1 });
      for (let s = 0; s <= n - m; s++) {
        let j = 0; while (j < m && t[s + j] === p[j]) j++;
        if (j === m) { S.done(`Match at shift ${s}`, `<p>All ${m} letters agree. In the worst case (e.g. text "AAAA…B", pattern "AA…B") every shift compares almost m letters: <b>O(n·m)</b>.</p>`, show(s, m, true), { line: 6 }); break; }
        S.add(`Shift ${s}: mismatch at j = ${j}`, `<p>${j ? `${j} letter${j > 1 ? 's' : ''} matched, then` : 'Immediately'} '${t[s + j]}' ≠ '${p[j]}'. Slide the pattern one place right and start over at j = 0.</p>`, show(s, j, false), { line: [2, 3, 4, 5] });
      }
    }
  });

  /* ---------------- KMP ---------------- */
  add({
    slug: 'kmp-search', title: 'KMP Search', blurb: 'Never re-read text: reuse what the pattern already matched.',
    time: 'O(n + m)', space: 'O(m)',
    code: ['// lps[i] = longest proper prefix of pat[0..i]', '//          that is also a suffix', 'search(text, pat):', '  j = 0', '  for i in 0..n-1:', '    while j > 0 and text[i] != pat[j]:', '      j = lps[j-1]          // fall back', '    if text[i] == pat[j]: j++', '    if j == m:', '      report i-m+1; j = lps[j-1]'],
    build(S) {
      const p = 'ABABC'.split(''), t = 'ABABDABABCA'.split(''), m = p.length, n = t.length;
      const lps = Array(m).fill(0);
      S.concept('Remember what matched', '<p>When naive search hits a mismatch it throws away everything it learned. KMP pre-computes, for each prefix of the pattern, how much of it can be <b>reused</b> after a mismatch.</p>', V.multi(V.arr(p, { label: 'pat' }), V.arr(Array(m).fill(null), { label: 'lps' })), { line: [1, 2] });
      for (let i = 1, len = 0; i < m;) {
        if (p[i] === p[len]) { len++; lps[i] = len; S.add(`lps[${i}] = ${len}`, `<p>"${p.slice(0, i + 1).join('')}" ends with "${p.slice(0, len).join('')}", which is also how it begins.</p>`, V.multi(V.arr(p, { label: 'pat', hl: V.merge(V.span(0, len - 1, 'path'), V.span(i - len + 1, i, 'active')) }), V.arr(lps.map((v, k) => (k <= i ? v : null)), { label: 'lps', hl: { [i]: 'active' } }))); i++; }
        else if (len) len = lps[len - 1];
        else { lps[i] = 0; S.add(`lps[${i}] = 0`, `<p>No prefix of "${p.slice(0, i + 1).join('')}" is also a suffix of it.</p>`, V.multi(V.arr(p, { label: 'pat', hl: { [i]: 'compare' } }), V.arr(lps.map((v, k) => (k <= i ? v : null)), { label: 'lps', hl: { [i]: 'active' } }))); i++; }
      }
      const show = (i, j, st) => {
        const s = i - j; const th = {}, ph = {};
        for (let k = 0; k < j; k++) { th[s + k] = 'done'; ph[k] = 'done'; }
        if (st && j < m) { th[i] = st; ph[j] = st; }
        return V.multi(V.arr(t, { cols: n, label: 'text', hl: th, pointers: { i } }), V.arr(p, { cols: n, offset: s, label: 'pat', noIdx: true, hl: ph }), V.kv({ j, lps: lps }));
      };
      let j = 0;
      for (let i = 0; i < n; i++) {
        while (j > 0 && t[i] !== p[j]) {
          const nj = lps[j - 1];
          S.add(`Mismatch at i = ${i}: j ${j} → ${nj}`, `<p>'${t[i]}' ≠ '${p[j]}'. The last ${nj} matched letters are also the pattern's first ${nj}, so slide the pattern and continue from j = ${nj}. <b>i never moves back.</b></p>`, show(i, j, 'bad'), { line: [6, 7] });
          j = nj;
        }
        if (t[i] === p[j]) j++;
        else S.add(`Mismatch at i = ${i}, j = 0`, `<p>'${t[i]}' does not start the pattern; move on.</p>`, show(i, 0, 'bad'), { line: 8 });
        if (j === m) { S.done(`Match at ${i - m + 1}`, '<p>Every text letter was examined a bounded number of times: <b>O(n + m)</b> in total.</p>', show(i + 1, m, null), { line: [9, 10] }); break; }
        if (j && (i === n - 1 || t[i + 1] !== p[j])) S.add(`Matched ${j} letter${j > 1 ? 's' : ''}`, `<p>text[${i - j + 1}..${i}] agrees with pat[0..${j - 1}].</p>`, show(i + 1, j, null), { line: 8 });
      }
    }
  });

  /* ---------------- 2D Arrays ---------------- */
  add({
    slug: '2d-arrays', title: '2D Arrays', blurb: 'Rows and columns stored as one flat block.',
    time: 'O(1) access · O(r·c) traversal', space: 'O(r·c)',
    code: ['// r rows, c columns, row-major layout', 'index(i, j) = i * c + j', '', 'spiral(g):', '  top, bot, left, right = 0, r-1, 0, c-1', '  while top <= bot and left <= right:', '    walk top row → ; top++', '    walk right col ↓ ; right--', '    walk bottom row ← ; bot--', '    walk left col ↑ ; left++'],
    build(S) {
      const R = 3, C = 4; const g = Array.from({ length: R }, (_, i) => Array.from({ length: C }, (_, j) => i * C + j + 1));
      const flat = g.flat();
      const heads = { rowHeads: ['r0', 'r1', 'r2'], colHeads: ['c0', 'c1', 'c2', 'c3'] };
      S.concept('A grid of rows and columns', '<p>A 2-D array is addressed by two indices, <code>g[row][col]</code>. Memory is one-dimensional though, so the rows are laid out one after another.</p>', V.multi(V.grid(g, heads), V.arr(flat, { caption: 'how it sits in memory (row-major)' })));
      S.add('g[1][2] → flat index 6', '<p>Skip 1 full row of 4, then 2 more: <code>1 × 4 + 2 = 6</code>. Still a single calculation, so access is O(1).</p>', V.multi(V.grid(g, Object.assign({ hl: { '1,2': 'active', '1,0': 'compare', '1,1': 'compare', '0,0': 'dim', '0,1': 'dim', '0,2': 'dim', '0,3': 'dim' }, rowHl: 1, colHl: 2 }, heads)), V.arr(flat, { hl: V.merge(V.span(0, 3, 'dim'), V.span(4, 5, 'compare'), { 6: 'active' }) })), { line: 2 });
      S.add('Row-by-row traversal', '<p>Looping rows outside and columns inside visits cells in memory order, which is cache friendly.</p>', V.multi(V.grid(g, Object.assign({ hl: Object.fromEntries(flat.map((_, k) => [Math.floor(k / C) + ',' + (k % C), k < 8 ? 'done' : ''])) }, heads)), V.arr(flat, { hl: V.span(0, 7, 'done') })));
      // spiral
      const order = []; let top = 0, bot = R - 1, left = 0, right = C - 1;
      const sides = [];
      while (top <= bot && left <= right) {
        let s = []; for (let j = left; j <= right; j++) s.push([top, j]); sides.push(['top row →', s]); top++;
        s = []; for (let i = top; i <= bot; i++) s.push([i, right]); if (s.length) sides.push(['right column ↓', s]); right--;
        if (top <= bot) { s = []; for (let j = right; j >= left; j--) s.push([bot, j]); if (s.length) sides.push(['bottom row ←', s]); bot--; }
        if (left <= right) { s = []; for (let i = bot; i >= top; i--) s.push([i, left]); if (s.length) sides.push(['left column ↑', s]); left++; }
      }
      const vis = {};
      sides.forEach(([name, cells], k) => {
        Object.keys(vis).forEach(key => { vis[key] = 'done'; });
        cells.forEach(([i, j]) => { vis[i + ',' + j] = 'active'; order.push(g[i][j]); });
        S.add(`Spiral: ${name}`, `<p>Walk the ${name.split(' ').slice(0, 2).join(' ')}, then shrink that boundary inward.</p>`, V.multi(V.grid(g, Object.assign({ hl: Object.assign({}, vis) }, heads)), V.kv({ order: order.slice() })), { line: [7, 8, 9, 10][Math.min(k % 4, 3)] });
      });
      S.done('Spiral complete', '<p>Four shrinking boundaries visit every cell exactly once: O(r·c).</p>', V.multi(V.grid(g, Object.assign({ hl: Object.fromEntries(flat.map((_, k) => [Math.floor(k / C) + ',' + (k % C), 'done'])) }, heads)), V.kv({ order })));
    }
  });
})();
