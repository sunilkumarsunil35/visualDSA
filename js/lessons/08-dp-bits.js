/* Chapter 12 — Dynamic Programming, 13 — Bit Manipulation, 14 — Hard Problems */
(function () {
  const L12 = (l) => COURSE.add(12, l), L13 = (l) => COURSE.add(13, l), L14 = (l) => COURSE.add(14, l);
  const allHl = (cells, c) => { const o = {}; cells.forEach((r, i) => r.forEach((_, j) => { o[i + ',' + j] = c; })); return o; };

  /* ---------------- Memoization ---------------- */
  L12({
    slug: 'memoization', title: 'Memoization', blurb: 'Cache answers to repeated subproblems (top-down DP).',
    time: 'O(n)', space: 'O(n)',
    code: ['memo = {}', 'fib(n):', '  if n <= 1: return n', '  if n in memo: return memo[n]     // cache hit', '  memo[n] = fib(n-1) + fib(n-2)', '  return memo[n]'],
    build(S) {
      const naive = n => ({ label: `f(${n})`, children: n > 1 ? [naive(n - 1), naive(n - 2)] : [] });
      const count = t => 1 + t.children.reduce((s, k) => s + count(k), 0);
      const t5 = naive(5);
      (function mark(t) { if (t.label === 'f(3)' || t.label === 'f(2)') t.c = 'compare'; t.children.forEach(mark); })(t5);
      S.concept('Plain recursion repeats itself', `<p>fib(5) calls fib(3) twice and fib(2) three times (orange). The tree has ${count(t5)} calls, and it roughly doubles with each extra n: O(2ⁿ).</p>`, V.tree(t5), { line: [2, 3, 5] });
      // replay the memoized calls, snapshotting the growing call tree
      const snaps = []; const memo2 = {};
      const r2 = { label: 'f(5)', children: [] };
      (function call(n, node) {
        if (n <= 1) { node.note = '= ' + n; node.c = 'done'; snaps.push([`f(${n}) is a base case`, `<p>Return ${n}.</p>`, 3, JSON.parse(JSON.stringify(r2)), JSON.stringify(memo2)]); return n; }
        if (memo2[n] != null) { node.c = 'path'; node.note = 'memo'; snaps.push([`f(${n}): cache hit`, `<p>memo[${n}] = ${memo2[n]} is already stored. Return it — the whole subtree below is skipped.</p>`, 4, JSON.parse(JSON.stringify(r2)), JSON.stringify(memo2)]); return memo2[n]; }
        node.c = 'active';
        const a = { label: `f(${n - 1})`, children: [] }; node.children.push(a); const x = call(n - 1, a);
        const b = { label: `f(${n - 2})`, children: [] }; node.children.push(b); const y = call(n - 2, b);
        memo2[n] = x + y; node.c = 'done'; node.note = '= ' + memo2[n];
        snaps.push([`f(${n}) = ${memo2[n]}`, `<p>Both answers are in: store memo[${n}] = ${x} + ${y}.</p>`, 5, JSON.parse(JSON.stringify(r2)), JSON.stringify(memo2)]);
        return memo2[n];
      })(5, r2);
      snaps.forEach(([t, h, line, tr, m]) => S.add(t, h, V.multi(V.tree(tr), V.kv({ memo: m.replace(/"/g, '') })), { line }));
      S.done('From exponential to linear', `<p>Only ${count(r2)} calls instead of ${count(t5)}. Each fib(k) is computed once: O(n) time, O(n) memory for the cache and the recursion.</p>`, V.tree(r2));
    }
  });

  L12({
    slug: 'tabulation', title: 'Tabulation', blurb: 'Fill a table bottom-up, smallest subproblems first.',
    time: 'O(n)', space: 'O(n) → O(1)',
    code: ['// ways to climb n stairs taking 1 or 2 steps', 'dp[0] = 1; dp[1] = 1', 'for i in 2..n:', '  dp[i] = dp[i-1] + dp[i-2]', 'return dp[n]'],
    build(S) {
      const n = 7; const dp = Array(n + 1).fill(null); dp[0] = 1; dp[1] = 1;
      S.concept('Climbing stairs', '<p>How many ways to climb 7 stairs, 1 or 2 at a time? The last move came from stair i−1 or i−2, so <code>ways(i) = ways(i−1) + ways(i−2)</code>. Instead of recursing, fill a table from the bottom.</p>', V.arr(dp, { hl: { 0: 'done', 1: 'done' }, caption: 'dp[i] = ways to reach stair i' }), { line: [1, 2] });
      for (let i = 2; i <= n; i++) { dp[i] = dp[i - 1] + dp[i - 2]; S.add(`dp[${i}] = ${dp[i - 1]} + ${dp[i - 2]}`, `<p>Both inputs are already in the table — no recursion, no cache lookups.</p>`, V.arr(dp, { hl: { [i]: 'active', [i - 1]: 'compare', [i - 2]: 'compare' }, pointers: { i } }), { line: [3, 4] }); }
      S.done(`${dp[n]} ways`, '<p>Tabulation avoids recursion overhead and stack limits. Since each entry needs only the previous two, we could keep just two variables: O(1) space.</p>', V.arr(dp, { hl: { [n]: 'done' } }), { line: 5 });
    }
  });

  L12({
    slug: 'grid-paths', title: 'Grid Paths', blurb: 'Count paths moving only right or down.',
    time: 'O(r·c)', space: 'O(r·c)',
    code: ['dp[0][0] = 1', 'for each cell (i, j) in row order:', '  if blocked: dp[i][j] = 0', '  else: dp[i][j] = dp[i-1][j] + dp[i][j-1]', 'return dp[r-1][c-1]'],
    build(S) {
      const R = 4, C = 5; const block = new Set(['1,1', '2,3']);
      const dp = Array.from({ length: R }, () => Array(C).fill(''));
      const base = () => { const o = {}; block.forEach(k => { o[k] = 'dim'; }); return o; };
      S.concept('Top-left to bottom-right', '<p>Moving only right or down, how many routes avoid the grey blocks? Every route into a cell arrives from above or from the left.</p>', V.grid(dp, { hl: V.merge(base(), { '0,0': 'active', [(R - 1) + ',' + (C - 1)]: 'path' }) }), { line: 1 });
      for (let i = 0; i < R; i++) {
        for (let j = 0; j < C; j++) { if (block.has(i + ',' + j)) dp[i][j] = 0; else if (!i && !j) dp[i][j] = 1; else dp[i][j] = (i ? dp[i - 1][j] : 0) + (j ? dp[i][j - 1] : 0); }
        const hl = base(); for (let j = 0; j < C; j++) if (!block.has(i + ',' + j)) hl[i + ',' + j] = 'active';
        S.add(`Fill row ${i}`, i === 0 ? '<p>The top row can only be reached from the left: 1 way each.</p>' : `<p>Each cell adds the value above and the value to the left. Blocked cells hold 0.</p>`, V.grid(dp, { hl }), { line: [2, 3, 4] });
      }
      S.done(`${dp[R - 1][C - 1]} paths`, '<p>One pass over the grid. Without obstacles the answer is the binomial coefficient C(r+c−2, r−1); DP handles any obstacle layout.</p>', V.grid(dp, { hl: V.merge(base(), { [(R - 1) + ',' + (C - 1)]: 'done' }) }), { line: 5 });
    }
  });

  L12({
    slug: 'knapsack', title: 'Knapsack', blurb: '0/1 choices under a weight limit.',
    time: 'O(n·W)', space: 'O(n·W)',
    code: ['dp[i][w] = best value using first i items, capacity w', 'for i in 1..n:', '  for w in 0..W:', '    dp[i][w] = dp[i-1][w]                       // skip item i', '    if wt[i] <= w:', '      dp[i][w] = max(dp[i][w], dp[i-1][w-wt[i]] + val[i])  // take'],
    build(S) {
      const items = [[1, 1], [3, 4], [4, 5], [5, 7]], W = 7; const n = items.length;
      const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
      const rh = ['∅'].concat(items.map(([w, v], i) => `#${i + 1} w${w} v${v}`)), ch = [...Array(W + 1).keys()].map(String);
      const show = (hl, upto) => V.grid(dp.map((r, i) => r.map(x => (i <= upto ? x : ''))), { rowHeads: rh, colHeads: ch, hl });
      S.concept('Pack the most value into weight 7', '<p>Each item is taken whole or left behind. Row i, column w answers: "best value using the first i items with capacity w".</p>', show({}, 0), { line: 1 });
      for (let i = 1; i <= n; i++) {
        const [wt, val] = items[i - 1]; const hl = {};
        for (let w = 0; w <= W; w++) { dp[i][w] = dp[i - 1][w]; if (wt <= w && dp[i - 1][w - wt] + val > dp[i][w]) { dp[i][w] = dp[i - 1][w - wt] + val; hl[i + ',' + w] = 'active'; } else hl[i + ',' + w] = 'dim'; }
        S.add(`Item ${i}: weight ${wt}, value ${val}`, `<p>For each capacity: skip it (copy the value above) or take it (value ${val} + best of the row above at w − ${wt}). Blue cells chose to take it.</p>`, show(hl, i), { line: [2, 3, 4, 5, 6] });
      }
      const take = []; let w = W; const path = {};
      for (let i = n; i > 0; i--) { path[i + ',' + w] = 'path'; if (dp[i][w] !== dp[i - 1][w]) { take.push(i); w -= items[i - 1][0]; } }
      S.done(`Best value ${dp[n][W]}`, `<p>Trace back from the bottom-right: wherever the value differs from the row above, that item was taken → items ${take.reverse().map(i => '#' + i).join(' and ')}. A greedy "best value per kilo" pick would not guarantee this.</p>`, show(V.merge(path, { [n + ',' + W]: 'done' }), n));
    }
  });

  L12({
    slug: 'coin-change', title: 'Coin Change', blurb: 'Fewest coins for every amount up to the target.',
    time: 'O(amount · coins)', space: 'O(amount)',
    code: ['dp[0] = 0; dp[x] = ∞ for x > 0', 'for x in 1..amount:', '  for c in coins:', '    if c <= x: dp[x] = min(dp[x], dp[x-c] + 1)', 'return dp[amount]'],
    build(S) {
      const coins = [1, 3, 4], A = 6; const dp = Array(A + 1).fill('∞'); dp[0] = 0;
      S.concept('Coins {1, 3, 4}, amount 6', '<p>Greedy failed here (4+1+1). DP tries every coin as the <b>last</b> coin: dp[x] = 1 + min over c of dp[x − c].</p>', V.arr(dp, { hl: { 0: 'done' }, caption: 'dp[x] = fewest coins for amount x' }), { line: 1 });
      for (let x = 1; x <= A; x++) {
        const opts = coins.filter(c => c <= x).map(c => [c, dp[x - c] + 1]); const best = opts.reduce((a, b) => (b[1] < a[1] ? b : a));
        dp[x] = best[1];
        S.add(`dp[${x}] = ${dp[x]}`, `<p>Options: ${opts.map(([c, v]) => `coin ${c} → dp[${x - c}] + 1 = ${v}`).join('; ')}. Best uses coin ${best[0]}.</p>`, V.arr(dp, { hl: V.merge(V.hl(opts.map(([c]) => x - c), 'compare'), { [x - best[0]]: 'path', [x]: 'active' }), pointers: { x } }), { line: [2, 3, 4] });
      }
      S.done(`${dp[A]} coins`, '<p>dp[6] = 2 (3 + 3). Each amount checks each coin once: O(amount × coins). Recording which coin won lets you list the coins too.</p>', V.arr(dp, { hl: { [A]: 'done', 3: 'path' } }), { line: 5 });
    }
  });

  L12({
    slug: 'longest-increasing-subsequence', title: 'Longest Increasing Subsequence', blurb: 'Best chain ending at each index.',
    time: 'O(n²) · O(n log n) with patience', space: 'O(n)',
    code: ['for i in 0..n-1:', '  dp[i] = 1', '  for j in 0..i-1:', '    if a[j] < a[i]: dp[i] = max(dp[i], dp[j] + 1)', 'return max(dp)'],
    build(S) {
      const a = [10, 9, 2, 5, 3, 7, 101, 18]; const dp = Array(a.length).fill(null); const prv = Array(a.length).fill(-1);
      S.concept('Increasing, not necessarily contiguous', '<p>dp[i] = length of the longest increasing subsequence that <b>ends</b> at a[i]. To extend, look back for smaller values.</p>', V.multi(V.arr(a, { label: 'a' }), V.arr(dp, { label: 'dp' })), { line: [1, 2] });
      for (let i = 0; i < a.length; i++) {
        dp[i] = 1; const cand = [];
        for (let j = 0; j < i; j++) if (a[j] < a[i]) { cand.push(j); if (dp[j] + 1 > dp[i]) { dp[i] = dp[j] + 1; prv[i] = j; } }
        S.add(`dp[${i}] = ${dp[i]} (a = ${a[i]})`, cand.length ? `<p>Smaller earlier values: ${cand.map(j => a[j]).join(', ')}. Extend the best of them${prv[i] >= 0 ? ` (${a[prv[i]]}, length ${dp[prv[i]]})` : ''}.</p>` : '<p>Nothing smaller before it: a chain of length 1.</p>', V.multi(V.arr(a, { label: 'a', hl: V.merge(V.hl(cand, 'compare'), { [i]: 'active' }, prv[i] >= 0 ? { [prv[i]]: 'path' } : {}) }), V.arr(dp, { label: 'dp', hl: { [i]: 'active' } })), { line: [3, 4] });
      }
      let best = dp.indexOf(Math.max(...dp)); const seq = []; for (let k = best; k >= 0; k = prv[k]) seq.unshift(k);
      S.done(`Length ${dp[best]}`, `<p>Follow the back-pointers: ${seq.map(k => a[k]).join(' → ')}. A cleverer method keeps the smallest tail for each length and binary-searches it, giving O(n log n).</p>`, V.multi(V.arr(a, { label: 'a', hl: V.hl(seq, 'done') }), V.arr(dp, { label: 'dp', hl: { [best]: 'done' } })), { line: 5 });
    }
  });

  L12({
    slug: 'sequences', title: 'Sequences', blurb: 'Longest common subsequence of two strings.',
    time: 'O(n·m)', space: 'O(n·m)',
    code: ['dp[i][j] = LCS of A[0..i) and B[0..j)', 'if A[i-1] == B[j-1]:', '  dp[i][j] = dp[i-1][j-1] + 1        // extend the match', 'else:', '  dp[i][j] = max(dp[i-1][j], dp[i][j-1])  // drop one char'],
    build(S) {
      const A = 'ABCBDAB', B = 'BDCAB'; const n = A.length, m = B.length;
      const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
      const rh = ['·'].concat(A.split('')), chh = ['·'].concat(B.split(''));
      const show = (hl, upto) => V.grid(dp.map((r, i) => r.map(x => (i <= upto ? x : ''))), { rowHeads: rh, colHeads: chh, hl });
      S.concept('What do two strings share, in order?', `<p>"${A}" and "${B}". A subsequence keeps order but may skip letters. Cell (i, j) holds the LCS length of the first i letters of A and the first j of B.</p>`, show({}, 0), { line: 1 });
      for (let i = 1; i <= n; i++) {
        const hl = {};
        for (let j = 1; j <= m; j++) { if (A[i - 1] === B[j - 1]) { dp[i][j] = dp[i - 1][j - 1] + 1; hl[i + ',' + j] = 'active'; } else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); }
        S.add(`Row '${A[i - 1]}'`, `<p>Blue cells are matches with '${A[i - 1]}': diagonal + 1. Other cells take the larger of above / left.</p>`, show(hl, i), { line: [2, 3, 4, 5] });
      }
      let i = n, j = m; const path = {}; let s = '';
      while (i && j) { if (A[i - 1] === B[j - 1]) { path[i + ',' + j] = 'done'; s = A[i - 1] + s; i--; j--; } else { path[i + ',' + j] = 'path'; if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; } }
      S.done(`LCS = "${s}" (length ${dp[n][m]})`, '<p>Walk back from the corner: a diagonal step on a match contributes that letter. The same table shape solves diff tools, DNA alignment and edit distance.</p>', show(path, n));
    }
  });

  L12({
    slug: 'edit-distance', title: 'Edit Distance', blurb: 'Fewest inserts, deletes and replacements to turn one word into another.',
    time: 'O(n·m)', space: 'O(n·m)',
    code: ['dp[i][0] = i; dp[0][j] = j', 'if A[i-1] == B[j-1]: dp[i][j] = dp[i-1][j-1]', 'else: dp[i][j] = 1 + min(', '    dp[i-1][j],      // delete', '    dp[i][j-1],      // insert', '    dp[i-1][j-1])    // replace'],
    build(S) {
      const A = 'kitten', B = 'sitting'; const n = A.length, m = B.length;
      const dp = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : '')));
      const rh = ['·'].concat(A.split('')), chh = ['·'].concat(B.split(''));
      const show = (hl) => V.grid(dp, { rowHeads: rh, colHeads: chh, hl });
      const edge = {}; for (let i = 0; i <= n; i++) edge[i + ',0'] = 'path'; for (let j = 0; j <= m; j++) edge['0,' + j] = 'path';
      S.concept('kitten → sitting', '<p>Cell (i, j) = cost to turn the first i letters of "kitten" into the first j of "sitting". The first row and column are pure inserts or deletes.</p>', show(edge), { line: 1 });
      for (let i = 1; i <= n; i++) {
        const hl = {};
        for (let j = 1; j <= m; j++) { if (A[i - 1] === B[j - 1]) { dp[i][j] = dp[i - 1][j - 1]; hl[i + ',' + j] = 'done'; } else { dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]); hl[i + ',' + j] = 'active'; } }
        S.add(`Row '${A[i - 1]}'`, '<p>Green: letters match, copy the diagonal for free. Blue: 1 + cheapest of delete (above), insert (left), replace (diagonal).</p>', show(hl), { line: [2, 3, 4, 5, 6] });
      }
      S.done(`Distance ${dp[n][m]}`, '<p>k→s (replace), e→i (replace), insert g. Spell-checkers, fuzzy search and DNA comparison all use this table.</p>', show({ [n + ',' + m]: 'done' }));
    }
  });

  /* ================= Bit Manipulation ================= */
  const bin = (x, w = 8) => (x >>> 0).toString(2).padStart(w, '0').slice(-w);
  L13({
    slug: 'bits-masks', title: 'Bits & Masks', blurb: 'AND, OR, XOR, shifts and single-bit edits.',
    time: 'O(1)', space: 'O(1)',
    code: ['a & b    // 1 where both are 1', 'a | b    // 1 where either is 1', 'a ^ b    // 1 where they differ', 'x << k   // multiply by 2^k', 'x | (1 << k)    // set bit k', 'x & ~(1 << k)   // clear bit k', 'x ^ (1 << k)    // toggle bit k', '(x >> k) & 1    // read bit k'],
    build(S) {
      const a = 13, b = 11;
      S.concept('Numbers are rows of bits', '<p>13 in binary is 00001101: 8 + 4 + 1. Bit k is worth 2<sup>k</sup>. Bitwise operators work on every position at once.</p>', { type: 'bits', rows: [{ label: 'a', bits: bin(a), value: a }, { label: 'b', bits: bin(b), value: b }] });
      [['AND', '&', a & b, 1], ['OR', '|', a | b, 2], ['XOR', '^', a ^ b, 3]].forEach(([nm, op, r, line]) => S.add(`a ${op} b (${nm})`, nm === 'AND' ? '<p>1 only where both rows have 1.</p>' : nm === 'OR' ? '<p>1 where at least one row has 1.</p>' : '<p>1 where the rows differ. XOR-ing with the same value twice undoes itself.</p>', { type: 'bits', rows: [{ label: 'a', bits: bin(a), value: a }, { label: 'b', bits: bin(b), value: b }, { label: 'a ' + op + ' b', bits: bin(r), value: r, line: true, hl: Object.fromEntries(bin(r).split('').reverse().map((c, i) => [i, c === '1' ? 'active' : ''])) }] }, { line }));
      S.add('Shift left: a << 2', '<p>Every bit moves two places up: 13 × 4 = 52. Right shift divides by powers of two.</p>', { type: 'bits', rows: [{ label: 'a', bits: bin(a), value: a }, { label: 'a << 2', bits: bin(a << 2), value: a << 2, line: true }] }, { line: 4 });
      const k = 4, mask = 1 << k;
      S.add('A mask selects one bit', `<p><code>1 << ${k}</code> = ${mask} has only bit ${k} set. Combine it with OR, AND-NOT or XOR to edit just that bit.</p>`, { type: 'bits', rows: [{ label: 'mask', bits: bin(mask), value: mask, hl: { [k]: 'path' } }] });
      S.add(`Set bit ${k}`, '<p>OR with the mask turns it on, leaving the rest alone.</p>', { type: 'bits', rows: [{ label: 'a', bits: bin(a), value: a }, { label: 'mask', bits: bin(mask), hl: { [k]: 'path' } }, { label: 'a | mask', bits: bin(a | mask), value: a | mask, line: true, hl: { [k]: 'active' } }] }, { line: 5 });
      S.add('Clear bit 2', '<p>AND with the inverted mask forces that bit to 0.</p>', { type: 'bits', rows: [{ label: 'a', bits: bin(a), value: a }, { label: '~(1<<2)', bits: bin(~4) }, { label: 'result', bits: bin(a & ~4), value: a & ~4, line: true, hl: { 2: 'bad' } }] }, { line: 6 });
      S.done('Toggle and test', '<p><code>a ^ (1 << 1)</code> flips bit 1 (13 → 15). <code>(a >> 3) & 1</code> reads bit 3 (= 1). All in a single CPU instruction.</p>', { type: 'bits', rows: [{ label: 'a', bits: bin(a), value: a }, { label: 'a ^ 2', bits: bin(a ^ 2), value: a ^ 2, line: true, hl: { 1: 'active' } }] }, { line: [7, 8] });
    }
  });

  L13({
    slug: 'bit-tricks', title: 'Bit Tricks', blurb: 'Clever one-liners built on binary arithmetic.',
    time: 'O(1) / O(set bits)', space: 'O(1)',
    code: ['x & (x - 1)     // drop the lowest set bit', 'x > 0 and x & (x-1) == 0   // power of two?', 'count = 0; while x: x &= x-1; count++   // popcount', 'x & -x          // isolate lowest set bit', 'xor of all     // single non-paired value'],
    build(S) {
      const x = 44;
      S.concept('x − 1 flips the lowest 1 and the zeros after it', '<p>44 = 101100. Subtracting 1 borrows from the lowest set bit: 101011. AND-ing the two clears exactly that bit.</p>', { type: 'bits', rows: [{ label: 'x', bits: bin(x), value: x, hl: { 2: 'compare' } }, { label: 'x − 1', bits: bin(x - 1), value: x - 1 }, { label: 'x & (x−1)', bits: bin(x & (x - 1)), value: x & (x - 1), line: true, hl: { 2: 'bad' } }] }, { line: 1 });
      S.add('Power of two test', '<p>A power of two has exactly one set bit, so clearing it leaves 0. 32 passes, 44 does not.</p>', { type: 'bits', rows: [{ label: '32', bits: bin(32), value: '' }, { label: '32 & 31', bits: bin(0), value: '0 ✓', line: true }, { label: '44 & 43', bits: bin(44 & 43), value: (44 & 43) + ' ✗' }] }, { line: 2 });
      let y = x, c = 0; const rows = [{ label: 'x', bits: bin(y), value: y }];
      while (y) { y &= y - 1; c++; rows.push({ label: `step ${c}`, bits: bin(y), value: y }); }
      S.add(`Popcount: ${c} set bits`, '<p>Each iteration removes one set bit, so the loop runs once per 1-bit rather than once per bit position.</p>', { type: 'bits', rows }, { line: 3 });
      S.add('x & −x isolates the lowest set bit', '<p>In two\'s complement, −x = ~x + 1. Only the lowest set bit survives the AND: 44 → 4. Fenwick trees use this to jump between ranges.</p>', { type: 'bits', rows: [{ label: 'x', bits: bin(x), value: x }, { label: '−x', bits: bin(-x), value: '' }, { label: 'x & −x', bits: bin(x & -x), value: x & -x, line: true, hl: { 2: 'active' } }] }, { line: 4 });
      const arr = [4, 1, 2, 1, 2]; let acc = 0; const xr = [];
      arr.forEach(v => { acc ^= v; xr.push({ label: `^ ${v}`, bits: bin(acc, 4), value: acc }); });
      S.done('Find the unpaired number', '<p>In [4, 1, 2, 1, 2] every value but one appears twice. Since v ^ v = 0 and XOR is order-independent, XOR-ing everything leaves the loner: 4. O(n) time, O(1) memory.</p>', { type: 'bits', rows: xr }, { line: 5 });
    }
  });

  L13({
    slug: 'bitsets', title: 'Bitsets', blurb: 'A set packed into the bits of an integer.',
    time: 'O(1) per op (word-sized)', space: 'n bits',
    code: ['// element i is in the set  ⇔  bit i is 1', 'add(S, i):      S | (1 << i)', 'has(S, i):      (S >> i) & 1', 'union:          A | B', 'intersection:   A & B', 'all subsets:    for m in 0 .. 2^n - 1'],
    build(S) {
      const names = ['a', 'b', 'c', 'd']; const set = m => '{' + names.filter((_, i) => m >> i & 1).join(',') + '}';
      const A = 0b1011, B = 0b0110;
      S.concept('One bit per element', '<p>For the universe {a, b, c, d}, bit 0 = a, bit 1 = b, and so on. The number 11 (1011) is the set {a, b, d}.</p>', { type: 'bits', rows: [{ label: 'A', bits: bin(A, 4), value: set(A) }] }, { line: 1 });
      S.add('Union is OR', '<p>Set operations become single instructions.</p>', { type: 'bits', rows: [{ label: 'A', bits: bin(A, 4), value: set(A) }, { label: 'B', bits: bin(B, 4), value: set(B) }, { label: 'A | B', bits: bin(A | B, 4), value: set(A | B), line: true }] }, { line: 4 });
      S.add('Intersection is AND', '<p>Only shared elements survive.</p>', { type: 'bits', rows: [{ label: 'A', bits: bin(A, 4), value: set(A) }, { label: 'B', bits: bin(B, 4), value: set(B) }, { label: 'A & B', bits: bin(A & B, 4), value: set(A & B), line: true }] }, { line: 5 });
      const rows = []; for (let m = 0; m < 16; m += 1) rows.push([m, bin(m, 4), set(m)]);
      S.done('Counting = enumerating subsets', '<p>Counting from 0 to 2ⁿ − 1 visits every subset exactly once. This drives bitmask DP, e.g. the travelling salesman over small n. A 64-bit word holds a set of 64; arrays of words (bitsets) scale further.</p>', V.grid(rows, { colHeads: ['mask', 'bits', 'set'], size: 26 }), { line: 6 });
    }
  });

  /* ================= Hard Problems ================= */
  L14({
    slug: 'p-vs-np', title: 'P vs NP', blurb: 'Easy to check versus easy to solve.',
    time: '—', space: '—',
    code: ['// verify a certificate in polynomial time:', 'verify(nums, target, chosen):', '  return sum(chosen) == target and chosen ⊆ nums', '', '// find one: no known polynomial algorithm', 'solve(nums, target): try all 2^n subsets'],
    build(S) {
      const nums = [3, 34, 4, 12, 5, 2];
      S.concept('Some problems seem to need brute force', '<p>Subset sum: does some subset of these numbers add up to 9? With n numbers there are 2ⁿ subsets. Nobody knows a fundamentally faster general method.</p>', V.multi(V.arr(nums), V.kv({ target: 9 })), { line: [5, 6] });
      S.add('But checking an answer is easy', '<p>If someone hands you {4, 5}, you add two numbers and confirm in moments. A proposed answer that is quick to check is called a <b>certificate</b>.</p>', V.multi(V.arr(nums, { hl: { 2: 'done', 4: 'done' } }), V.kv({ '4 + 5': 9 }, { '4 + 5': 'done' })), { line: [1, 2, 3] });
      S.add('P and NP', '<p><b>P</b>: problems solvable in polynomial time. <b>NP</b>: problems whose yes-answers can be <i>verified</i> in polynomial time. Every P problem is in NP.</p>', V.cards([{ h: 'P', b: 'Sorting, shortest paths, MST, matching, primality testing.', c: 'done' }, { h: 'NP', b: 'Everything in P, plus: subset sum, SAT, graph colouring, Hamiltonian cycle, TSP (decision).', c: 'active' }]));
      S.add('NP-complete: the hardest in NP', '<p>Every NP problem can be translated (reduced) into SAT in polynomial time. So can it be into subset sum, 3-colouring, TSP and thousands of others. These are <b>NP-complete</b>: a fast algorithm for any one of them gives a fast algorithm for all of NP.</p>', V.tree({ label: 'NP-complete', c: 'bad', children: [{ label: 'SAT' }, { label: 'Subset Sum' }, { label: '3-Colouring' }, { label: 'Hamiltonian Cycle' }, { label: 'TSP (decision)' }] }));
      S.add('The open question', '<p>Is P = NP? If yes, every efficiently checkable problem is efficiently solvable — and much of modern cryptography breaks. Most researchers believe P ≠ NP, but nobody has proved it. It is one of the Millennium Prize Problems.</p>', V.cards([{ h: 'If P = NP', b: 'Fast algorithms exist for scheduling, routing, protein folding… and for breaking RSA-style keys.', c: 'compare' }, { h: 'If P ≠ NP', b: 'Some problems are inherently hard; we rely on approximation, heuristics and special cases.', c: 'active' }]));
      S.done('What to do with a hard problem', '<p>Recognise it early, then: use exponential algorithms on small inputs (backtracking, bitmask DP), exploit special structure, approximate (MST-based TSP within 2×), or use heuristics and solvers (SAT/ILP).</p>', V.cards([{ h: 'Small n', b: 'Backtracking with pruning, bitmask DP' }, { h: 'Pseudo-polynomial', b: 'Subset sum / knapsack DP when numbers are small' }, { h: 'Approximate', b: 'Greedy or LP-based guarantees' }]));
    }
  });
})();
