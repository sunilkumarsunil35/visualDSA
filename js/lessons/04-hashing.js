/* Chapter 5 — Hashing */
(function () {
  const add = (l) => COURSE.add(5, l);
  const codeSum = s => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);

  add({
    slug: 'hash-tables', title: 'Hash Tables', blurb: 'Turn a key into an array index.',
    time: 'O(1) average', space: 'O(n)',
    code: ['hash(key) = (sum of character codes) % m', '', 'put(key, val):', '  i = hash(key)', '  add (key, val) to bucket[i]', '', 'get(key):', '  i = hash(key)', '  search bucket[i] for key'],
    build(S) {
      const m = 7, b = Array.from({ length: m }, () => []);
      S.concept('An array you index with words', '<p>Arrays give O(1) access by <b>number</b>. A hash function converts any key — a word, an object — into a number in <code>0..m-1</code>, so we can use an array anyway.</p>', { type: 'buckets', buckets: b }, { line: 1 });
      for (const k of ['cat', 'dog', 'owl', 'bee', 'ant']) {
        const s = codeSum(k), i = s % m; b[i].push(k);
        S.add(`put("${k}")`, `<p>Character codes of "${k}" add up to ${s}; ${s} % ${m} = <b>${i}</b>. Store it in bucket ${i}.${b[i].length > 1 ? ` Bucket ${i} already had a key — a <b>collision</b>; both live in a short chain.` : ''}</p>`,
          V.multi(V.kv({ key: k, 'code sum': s, index: `${s} % ${m} = ${i}` }, { index: 'active' }), { type: 'buckets', buckets: b, bhl: { [i]: 'active' }, hl: { [i + ',' + (b[i].length - 1)]: 'active' } }), { line: [3, 4, 5] });
      }
      const k = 'owl', i = codeSum(k) % m;
      S.add('get("owl")', `<p>Hash again → bucket ${i}, then scan that one short chain. We never look at the other buckets.</p>`, V.multi(V.kv({ key: k, index: i }, { index: 'done' }), { type: 'buckets', buckets: b, bhl: { [i]: 'done' }, hl: { [i + ',' + b[i].indexOf(k)]: 'done' } }), { line: [7, 8, 9] });
      S.done('O(1) on average', '<p>With a good hash function keys spread evenly, so chains stay short and lookups are constant time on average. If every key collided, a lookup would degrade to O(n).</p>', V.cards([{ h: 'Deterministic', b: 'The same key must always hash to the same index.' }, { h: 'Uniform', b: 'Keys should spread evenly over all buckets.' }, { h: 'Fast', b: 'Hashing should cost about as much as reading the key.' }]));
    }
  });

  add({
    slug: 'collision-handling', title: 'Collision Handling', blurb: 'Chaining vs. open addressing.',
    time: 'O(1 + α) average', space: 'O(n)',
    code: ['// chaining', 'bucket[h(k)].append(k)', '', '// linear probing', 'i = h(k)', 'while table[i] occupied:', '  i = (i + 1) % m', 'table[i] = k'],
    build(S) {
      const m = 7, keys = [10, 17, 24, 5, 12];
      const b = Array.from({ length: m }, () => []);
      S.concept('Two keys, one slot', `<p>With h(k) = k % ${m}, the keys 10, 17 and 24 all map to 3. Collisions are unavoidable; the question is how to store both keys.</p>`, V.kv(Object.fromEntries(keys.map(k => [`h(${k})`, k % m]))));
      for (const k of keys) { const i = k % m; b[i].push(k); S.add(`Chaining: insert ${k}`, `<p>Append to the list at bucket ${i}.${b[i].length > 1 ? ' The chain grows.' : ''}</p>`, { type: 'buckets', buckets: b, bhl: { [i]: 'active' }, hl: { [i + ',' + (b[i].length - 1)]: 'active' } }, { line: 2 }); }
      const t = Array(m).fill(null); const asB = () => t.map(x => (x == null ? [] : [x]));
      for (const k of keys) {
        let i = k % m; const tried = [];
        while (t[i] != null) { tried.push(i); i = (i + 1) % m; }
        t[i] = k;
        S.add(`Probing: insert ${k}`, tried.length ? `<p>h(${k}) = ${k % m} is taken${tried.length > 1 ? `, and so ${tried.length > 2 ? 'are' : 'is'} ${tried.slice(1).join(', ')}` : ''}. Step forward until a free slot: ${i}.</p>` : `<p>Slot ${i} is free.</p>`,
          { type: 'buckets', open: true, buckets: asB(), bhl: V.merge(V.hl(tried, 'compare'), { [i]: 'active' }) }, { line: [5, 6, 7, 8] });
      }
      S.done('Trade-offs', '<p>Chaining is simple and tolerates high load. Open addressing keeps everything in one array (cache friendly) but suffers from <b>clustering</b> — runs of full slots that make probes longer — and needs care when deleting.</p>', V.cards([{ h: 'Chaining', b: 'Lists per bucket. Load factor can exceed 1.' }, { h: 'Linear probing', b: 'Next free slot. Fast, but clusters form.' }, { h: 'Double hashing', b: 'Step size from a second hash breaks up clusters.' }]));
    }
  });

  add({
    slug: 'resizing-rehashing', title: 'Resizing & Rehashing', blurb: 'Keep the load factor low by growing the table.',
    time: 'O(1) amortized', space: 'O(n)',
    code: ['put(k):', '  insert k', '  if size / m > 0.75:', '    new table of size 2m', '    for every key x: insert x using x % (2m)', '    m = 2m'],
    build(S) {
      let m = 4; let b = Array.from({ length: m }, () => []); let n = 0;
      const show = (hl, bhl) => V.multi({ type: 'buckets', buckets: b, hl, bhl }, V.kv({ size: n, m, 'load factor': (n / m).toFixed(2) }, { 'load factor': n / m > 0.75 ? 'bad' : '' }));
      S.concept('Load factor α = size / m', '<p>As a table fills, chains lengthen and lookups slow down. Most implementations grow the table once α passes a threshold such as 0.75.</p>', show({}, {}));
      const keys = [3, 7, 10, 6];
      for (const k of keys) { const i = k % m; b[i].push(k); n++; S.add(`insert ${k}`, `<p>${k} % ${m} = ${i}. α is now ${(n / m).toFixed(2)}.</p>`, show({ [i + ',' + (b[i].length - 1)]: 'active' }, {}), { line: [1, 2, 3] }); }
      const old = b; m = 8; b = Array.from({ length: m }, () => []);
      S.add('α > 0.75: double to 8 buckets', '<p>A bigger table means a different <code>% m</code>, so every key\'s position may change. We cannot copy buckets as-is; each key must be <b>rehashed</b>.</p>', V.multi({ type: 'buckets', buckets: old, caption: 'old table (m = 4)' }, V.kv({ 'new m': 8 })), { line: 4 });
      for (const k of keys) { const i = k % m; b[i].push(k); S.add(`rehash ${k} → ${i}`, `<p>${k} % 8 = ${i}.</p>`, show({ [i + ',' + (b[i].length - 1)]: 'active' }, {}), { line: 5 }); }
      S.done('Chains got shorter', '<p>The resize cost O(n), but like dynamic arrays it happens rarely enough that inserts stay O(1) amortized.</p>', show({}, {}), { line: 6 });
    }
  });

  add({
    slug: 'sets-maps', title: 'Sets & Maps', blurb: 'Hash-based membership and lookup in practice.',
    time: 'O(n)', space: 'O(n)',
    code: ['twoSum(a, target):', '  seen = {}            // value → index', '  for i in 0..n-1:', '    need = target - a[i]', '    if need in seen: return (seen[need], i)', '    seen[a[i]] = i'],
    build(S) {
      const a = [3, 8, 4, 1, 6], t = 10; const seen = {};
      S.concept('Remember what you have seen', '<p>A <b>set</b> answers "is x present?"; a <b>map</b> answers "what is stored for x?" Both in O(1) on average. Classic use: find two numbers summing to 10 in one pass.</p>', V.multi(V.arr(a), V.kv({ target: t })), { line: [1, 2] });
      for (let i = 0; i < a.length; i++) {
        const need = t - a[i];
        if (need in seen) { S.done(`Found ${need} + ${a[i]}`, `<p>${need} was seen at index ${seen[need]}. Without the map we would compare every pair — O(n²). With it: O(n).</p>`, V.multi(V.arr(a, { hl: { [i]: 'done', [seen[need]]: 'done' }, pointers: { i } }), V.kv({ need, seen: JSON.stringify(seen).replace(/"/g, '') }, { need: 'done' })), { line: 5 }); break; }
        seen[a[i]] = i;
        S.add(`a[${i}] = ${a[i]}, need ${need}`, `<p>${need} is not in the map yet. Record ${a[i]} → ${i}.</p>`, V.multi(V.arr(a, { hl: V.merge(V.span(0, i - 1, 'dim'), { [i]: 'active' }), pointers: { i } }), V.kv({ need, seen: JSON.stringify(seen).replace(/"/g, '') }, { need: 'bad' })), { line: [4, 5, 6] });
      }
    }
  });

  add({
    slug: 'bloom-filters', title: 'Bloom Filters', blurb: 'Tiny memory, "definitely not" or "probably yes".',
    time: 'O(k)', space: 'm bits',
    code: ['add(x):', '  for each hash h1..hk: bits[h(x)] = 1', '', 'mightContain(x):', '  for each hash: if bits[h(x)] == 0: return false', '  return true      // maybe!'],
    build(S) {
      const m = 16; const bits = Array(m).fill(0);
      const h1 = w => codeSum(w) % m, h2 = w => [...w].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 1009, 7) % m;
      const show = (hl) => V.arr(bits, { hl: V.merge(Object.fromEntries(bits.map((b, i) => [i, b ? 'path' : ''])), hl) });
      S.concept('A bit array and k hash functions', '<p>Instead of storing items, set a few bits per item. 16 bits, two hash functions. No item is ever stored.</p>', show({}), { line: 1 });
      const added = ['cat', 'dog', 'fox'];
      for (const w of added) { const a = h1(w), b = h2(w); bits[a] = 1; bits[b] = 1; S.add(`add("${w}")`, `<p>h1 = ${a}, h2 = ${b}. Set both bits.</p>`, V.multi(show({ [a]: 'active', [b]: 'active' }), V.kv({ h1: a, h2: b })), { line: 2 }); }
      const qd = 'dog'; S.add('Query "dog" → maybe', `<p>Bits ${h1(qd)} and ${h2(qd)} are both 1. It was probably added — but see the next steps.</p>`, show({ [h1(qd)]: 'done', [h2(qd)]: 'done' }), { line: [4, 5, 6] });
      const cands = ['cow', 'bat', 'emu', 'yak', 'elk', 'ape', 'rat', 'hen', 'pig', 'owl', 'gnu', 'eel', 'koi', 'ant', 'bee', 'cod', 'jay'];
      const neg = cands.find(w => !bits[h1(w)] || !bits[h2(w)]);
      if (neg) S.add(`Query "${neg}" → definitely not`, `<p>Bit ${!bits[h1(neg)] ? h1(neg) : h2(neg)} is 0. Had "${neg}" been added, that bit would be 1. A zero is proof.</p>`, show({ [h1(neg)]: bits[h1(neg)] ? 'done' : 'bad', [h2(neg)]: bits[h2(neg)] ? 'done' : 'bad' }), { line: 5 });
      const fp = cands.find(w => bits[h1(w)] && bits[h2(w)]);
      if (fp) S.add(`Query "${fp}" → false positive`, `<p>"${fp}" was never added, yet bits ${h1(fp)} and ${h2(fp)} were set by other words. Bloom filters can say "yes" wrongly, never "no" wrongly.</p>`, show({ [h1(fp)]: 'compare', [h2(fp)]: 'compare' }), { line: 6 });
      S.done('Where they are used', '<p>Databases check a Bloom filter before a slow disk read; browsers once used them for unsafe-URL lists. More bits and a well-chosen k make false positives rare. Items cannot be removed in the basic version.</p>', show({}));
    }
  });
})();
