/* Chapter 6 — Trees, Chapter 7 — Heaps */
(function () {
  const L6 = (l) => COURSE.add(6, l), L7 = (l) => COURSE.add(7, l);
  const T0 = [8, 3, 10, 1, 6, null, 14, null, null, 4, 7];

  /* ---------------- Binary Trees ---------------- */
  L6({
    slug: 'binary-trees', title: 'Binary Trees', blurb: 'Nodes with at most two children.',
    time: '—', space: 'O(n)',
    code: ['node = { value, left, right }', '', 'height(n):', '  if n == null: return -1', '  return 1 + max(height(n.left), height(n.right))'],
    build(S) {
      const t = T0;
      S.concept('Branching instead of a chain', '<p>A binary tree node has up to two child pointers: <b>left</b> and <b>right</b>. The single top node is the <b>root</b>.</p>', V.bt(t, { hl: { 0: 'active' }, pointers: { root: 0 } }), { line: 1 });
      S.add('Parents and children', '<p>3 and 10 are children of 8; 8 is their parent. Nodes sharing a parent are siblings.</p>', V.bt(t, { hl: { 0: 'compare', 1: 'active', 2: 'active' } }));
      S.add('Leaves', '<p>A node with no children is a <b>leaf</b>: here 1, 4, 7 and 14.</p>', V.bt(t, { hl: V.hl([3, 9, 10, 6], 'done') }));
      S.add('Depth', '<p>Depth = number of edges from the root. 8 is depth 0; 4 and 7 are depth 3.</p>', V.bt(t, { notes: { 0: 'd0', 1: 'd1', 2: 'd1', 3: 'd2', 4: 'd2', 6: 'd2', 9: 'd3', 10: 'd3' } }));
      S.add('Height', '<p>Height of a node = longest path down to a leaf. Computed bottom-up: leaves are 0, each parent is 1 + the taller child.</p>', V.bt(t, { notes: { 0: 'h3', 1: 'h2', 2: 'h1', 3: 'h0', 4: 'h1', 6: 'h0', 9: 'h0', 10: 'h0' }, hl: { 0: 'active' } }), { line: [3, 4, 5] });
      S.done('Why height matters', '<p>Most tree operations walk one root-to-leaf path, costing O(height). A balanced tree of n nodes has height ≈ log₂ n; a degenerate one (every node has one child) has height n−1 — just a linked list.</p>', V.row(V.bt([4, 2, 6, 1, 3, 5, 7], { caption: 'balanced: h = 2' }), V.bt([1, null, 2, null, null, null, 3, null, null, null, null, null, null, null, 4], { caption: 'degenerate: h = 3' })));
    }
  });

  /* ---------------- Tree Traversals ---------------- */
  L6({
    slug: 'tree-traversals', title: 'Tree Traversals', blurb: 'Pre-order, in-order, post-order and level-order.',
    time: 'O(n)', space: 'O(h)',
    code: ['inorder(n):', '  if n == null: return', '  inorder(n.left)', '  visit(n)', '  inorder(n.right)', '', 'preorder:  visit, left, right', 'postorder: left, right, visit', 'levelorder: queue, row by row'],
    build(S) {
      const t = T0; const kids = i => [2 * i + 1, 2 * i + 2].filter(j => t[j] != null);
      const pre = [], ino = [], post = [];
      (function walk(i) { if (t[i] == null) return; pre.push(i); walk(2 * i + 1); ino.push(i); walk(2 * i + 2); post.push(i); })(0);
      const lvl = []; const q = [0]; while (q.length) { const i = q.shift(); lvl.push(i); q.push(...kids(i)); }
      const numbered = (ord) => Object.fromEntries(ord.map((i, k) => [i, '#' + (k + 1)]));
      S.concept('Four ways to visit every node', '<p>Depth-first traversals differ only in <b>when</b> the node itself is visited relative to its subtrees. Level-order goes row by row.</p>', V.bt(t), { line: [1, 2, 3, 4, 5] });
      ino.forEach((i, k) => S.add(`In-order: visit ${t[i]}`, k === 0 ? '<p>Go left as far as possible first. 1 has no left child, so it is visited first.</p>' : `<p>Left subtree of ${t[i]} is finished; visit it, then go right.</p>`, V.multi(V.bt(t, { hl: V.merge(V.hl(ino.slice(0, k), 'done'), { [i]: 'active' }), notes: numbered(ino.slice(0, k + 1)) }), V.kv({ output: ino.slice(0, k + 1).map(j => t[j]) })), { line: 4 }));
      S.add('In-order of a BST is sorted', '<p>This tree is a binary search tree, so in-order yields 1, 3, 4, 6, 7, 8, 10, 14 — ascending.</p>', V.multi(V.bt(t, { notes: numbered(ino), hl: V.hl(ino, 'done') }), V.kv({ inorder: ino.map(j => t[j]) }, { inorder: 'done' })));
      S.add('Pre-order: node first', '<p>Visit, then left, then right. Useful for copying a tree or serialising it.</p>', V.multi(V.bt(t, { notes: numbered(pre), hl: { [pre[0]]: 'active' } }), V.kv({ preorder: pre.map(j => t[j]) })), { line: 7 });
      S.add('Post-order: node last', '<p>Left, right, then visit. Children are finished before their parent — perfect for deleting a tree or computing heights.</p>', V.multi(V.bt(t, { notes: numbered(post), hl: { [post[post.length - 1]]: 'active' } }), V.kv({ postorder: post.map(j => t[j]) })), { line: 8 });
      S.done('Level-order: breadth first', '<p>Use a queue: take a node, enqueue its children. Rows come out top to bottom.</p>', V.multi(V.bt(t, { notes: numbered(lvl), hl: V.hl(lvl, 'path') }), V.kv({ levelorder: lvl.map(j => t[j]) })), { line: 9 });
    }
  });

  /* ---------------- LCA ---------------- */
  L6({
    slug: 'lowest-common-ancestor', title: 'Lowest Common Ancestor', blurb: 'The deepest node that has both targets below it.',
    time: 'O(n)', space: 'O(h)',
    code: ['lca(n, p, q):', '  if n == null or n == p or n == q: return n', '  L = lca(n.left, p, q)', '  R = lca(n.right, p, q)', '  if L and R: return n      // split point', '  return L or R'],
    build(S) {
      const t = T0, p = 4, q = 7; const notes = {}, hl = {};
      const tgt = V.hl([BT.find(t, p), BT.find(t, q)], 'compare');
      S.concept(`LCA of ${p} and ${q}`, '<p>Walk the tree post-order. Each call reports whether it found p or q beneath it. The first node to hear "found" from <b>both</b> sides is the answer.</p>', V.bt(t, { hl: tgt }), { line: 1 });
      let ans = null;
      (function lca(i) {
        if (t[i] == null) return null;
        if (t[i] === p || t[i] === q) { notes[i] = '→' + t[i]; hl[i] = 'compare'; S.add(`${t[i]} is a target`, `<p>Return ${t[i]} up to the parent without searching below it.</p>`, V.bt(t, { hl: Object.assign({}, hl, { [i]: 'active' }), notes: Object.assign({}, notes) }), { line: 2 }); return i; }
        const L = lca(2 * i + 1), R = lca(2 * i + 2);
        let ret;
        if (L != null && R != null) { ret = i; ans = i; notes[i] = 'LCA'; hl[i] = 'done'; S.add(`${t[i]} hears from both sides`, `<p>Left returned ${t[L]}, right returned ${t[R]}. ${t[i]} is where the paths to p and q split: the lowest common ancestor.</p>`, V.bt(t, { hl: Object.assign({}, hl), notes: Object.assign({}, notes) }), { line: 5 }); }
        else { ret = L != null ? L : R; notes[i] = ret != null ? '→' + t[ret] : '∅'; if (ret == null) hl[i] = 'dim'; S.add(`${t[i]} returns ${ret != null ? t[ret] : 'null'}`, ret != null ? `<p>Only one side found something; pass ${t[ret]} upward.</p>` : '<p>Neither target is below here.</p>', V.bt(t, { hl: Object.assign({}, hl, { [i]: 'active' }), notes: Object.assign({}, notes) }), { line: 6 }); }
        return ret;
      })(0);
      S.done(`Answer: ${t[ans]}`, '<p>Every node is visited at most once: O(n). In a BST you can do better — walk down from the root and stop where p and q go different ways, O(h).</p>', V.bt(t, { hl: V.merge(tgt, { [ans]: 'done' }) }));
    }
  });

  /* ---------------- BST ---------------- */
  L6({
    slug: 'binary-search-trees', title: 'Binary Search Trees', blurb: 'Left is smaller, right is bigger — at every node.',
    time: 'O(h)', space: 'O(n)',
    code: ['search(n, x):', '  while n != null:', '    if x == n.value: return n', '    n = x < n.value ? n.left : n.right', '  return null', '', 'insert(x): search for x; attach a new leaf', '           where the search fell off'],
    build(S) {
      const t = []; const seq = [8, 3, 10, 1, 6, 14, 4, 7];
      S.concept('The BST rule', '<p>For every node, all values in its left subtree are smaller and all in its right subtree are larger. That lets each comparison discard a whole subtree.</p>', V.bt(T0), {});
      for (const x of seq) { const path = BT.bstInsert(t, x); S.add(`Insert ${x}`, path.length > 1 ? `<p>Compare and go ${path.slice(0, -1).map(i => (x < t[i] ? 'left of ' : 'right of ') + t[i]).join(', ')}. Attach as a new leaf.</p>` : '<p>Empty tree: 8 becomes the root.</p>', V.bt(t, { hl: V.merge(V.hl(path.slice(0, -1), 'compare'), { [path[path.length - 1]]: 'active' }) }), { line: [7, 8] }); }
      const x = 7; let i = 0; const path = [];
      while (t[i] != null) { path.push(i); if (t[i] === x) break; S.add(`Search ${x}: at ${t[i]}`, `<p>${x} ${x < t[i] ? '&lt;' : '&gt;'} ${t[i]}, go ${x < t[i] ? 'left' : 'right'}.</p>`, V.bt(t, { hl: V.merge(V.hl(path.slice(0, -1), 'path'), { [i]: 'compare' }) }), { line: [2, 4] }); i = x < t[i] ? 2 * i + 1 : 2 * i + 2; }
      S.done(`Found ${x} in ${path.length} steps`, '<p>Search and insert follow one root-to-leaf path: O(h). That is O(log n) if the tree stays balanced, but O(n) if values arrive sorted and the tree degenerates.</p>', V.bt(t, { hl: V.merge(V.hl(path.slice(0, -1), 'path'), { [i]: 'done' }) }), { line: 3 });
    }
  });

  /* ---------------- BST Deletion ---------------- */
  L6({
    slug: 'bst-deletion', title: 'BST Deletion', blurb: 'Three cases: leaf, one child, two children.',
    time: 'O(h)', space: 'O(1)',
    code: ['delete(n):', '  if n is a leaf: remove it', '  elif n has one child: replace n by that child', '  else:', '    s = smallest node in n.right   // successor', '    copy s.value into n', '    delete s                        // case 1 or 2'],
    build(S) {
      const t = [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, null, null, 13];
      S.concept('Removing without breaking the order', '<p>Deleting must keep the BST rule intact. How depends on how many children the node has.</p>', V.bt(t));
      S.add('Case 1: delete leaf 1', '<p>No children — just cut it off.</p>', V.bt(t, { hl: { 3: 'bad' } }), { line: 2 });
      t[3] = null;
      S.add('Leaf removed', '<p>Nothing else moves.</p>', V.bt(t));
      S.add('Case 2: delete 10 (one child)', '<p>10 has only a right child. Its whole subtree (14 and 13) can move up into 10\'s spot — every value there is still bigger than 8.</p>', V.bt(t, { hl: { 2: 'bad', 6: 'compare', 13: 'compare' } }), { line: 3 });
      t[2] = null; BT.moveSubtree(t, 6, 2);
      S.add('Child subtree lifted', '<p>14 is now 8\'s right child.</p>', V.bt(t, { hl: { 2: 'done', 5: 'done' } }));
      S.add('Case 3: delete 3 (two children)', '<p>Neither child can simply take its place. Instead find its <b>in-order successor</b>: the smallest value in its right subtree. Go right once, then left as far as possible → 4.</p>', V.bt(t, { hl: { 1: 'bad', 4: 'path', 9: 'compare' } }), { line: [4, 5] });
      t[1] = 4;
      S.add('Copy the successor up', '<p>Write 4 into the node being deleted. The order still holds: 4 is bigger than everything on the left and smaller than everything else on the right.</p>', V.bt(t, { hl: { 1: 'active', 9: 'bad' } }), { line: 6 });
      t[9] = null; BT.trim(t);
      S.done('Delete the old successor', '<p>The successor has no left child by construction, so removing it is always case 1 or case 2. All three cases cost O(h).</p>', V.bt(t, { hl: { 1: 'done' } }), { line: 7 });
    }
  });

  /* ---------------- Balanced Trees ---------------- */
  L6({
    slug: 'balanced-trees', title: 'Balanced Trees', blurb: 'AVL rotations keep the height at O(log n).',
    time: 'O(log n)', space: 'O(n)',
    code: ['balance(n) = height(n.left) - height(n.right)', 'after each insert, walk back up:', '  if balance > 1 or balance < -1: rotate', '', 'rotateLeft(x):', '  y = x.right', '  x.right = y.left', '  y.left = x          // y is the new subtree root'],
    build(S) {
      S.concept('Sorted input breaks a plain BST', '<p>Inserting 10, 20, 30 in order makes a chain. AVL trees store each node\'s <b>balance factor</b> (left height − right height) and fix any node that reaches ±2.</p>', V.bt([10, null, 20, null, null, null, 30], { notes: { 0: 'b −2', 2: 'b −1', 6: 'b 0' }, hl: { 0: 'bad' } }), { line: [1, 2, 3] });
      S.add('Rotate left at 10', '<p>20 moves up to become the root; 10 becomes its left child. The in-order sequence (10, 20, 30) is unchanged, so it is still a valid BST.</p>', V.bt([20, 10, 30], { notes: { 0: 'b 0', 1: 'b 0', 2: 'b 0' }, hl: { 0: 'active' } }), { line: [5, 6, 7, 8] });
      S.add('Insert 40', '<p>Balance factors are within ±1. No fix needed.</p>', V.bt([20, 10, 30, null, null, null, 40], { notes: { 0: 'b −1', 2: 'b −1' }, hl: { 6: 'active' } }));
      S.add('Insert 50: 30 is unbalanced', '<p>30 now leans right by 2. Walk up from the new leaf and fix the first unbalanced node.</p>', V.bt([20, 10, 30, null, null, null, 40, null, null, null, null, null, null, null, 50], { notes: { 0: 'b −2', 2: 'b −2', 6: 'b −1' }, hl: { 2: 'bad', 14: 'active' } }), { line: [2, 3] });
      S.add('Rotate left at 30', '<p>40 takes 30\'s place, with 30 on the left and 50 on the right.</p>', V.bt([20, 10, 40, null, null, 30, 50], { hl: { 2: 'active' }, notes: { 0: 'b −1', 2: 'b 0' } }), { line: [5, 6, 7, 8] });
      S.done('Height stays logarithmic', '<p>Rotations are O(1) pointer swaps, and at most O(log n) nodes are checked per insert. Left-left, right-right, left-right and right-left cases each have a matching single or double rotation. Red-black trees use the same idea with looser rules.</p>', V.cards([{ h: 'AVL', b: 'Strict: |balance| ≤ 1. Faster lookups.' }, { h: 'Red-black', b: 'Looser: fewer rotations on insert/delete. Used by Java TreeMap and C++ std::map.' }, { h: 'B-tree', b: 'Many keys per node. Used by databases and file systems.' }]));
    }
  });

  /* ---------------- Tries ---------------- */
  L6({
    slug: 'tries', title: 'Tries', blurb: 'A tree of characters for prefix lookups.',
    time: 'O(length of word)', space: 'O(total characters)',
    code: ['insert(word):', '  n = root', '  for ch in word:', '    if ch not in n.kids: n.kids[ch] = new node', '    n = n.kids[ch]', '  n.isWord = true', '', 'startsWith(prefix): follow the characters;', '  true if the path exists'],
    build(S) {
      const root = { kids: {} };
      const toTree = (n, ch, path, newSet) => ({ label: ch, c: newSet && newSet.has(n) ? 'active' : path && path.has(n) ? 'path' : n.end ? 'done' : '', children: Object.keys(n.kids).sort().map(k => toTree(n.kids[k], k, path, newSet)) });
      S.concept('Shared prefixes share nodes', '<p>Each edge is one character. A word is a path from the root; green nodes mark where a complete word ends.</p>', V.tree(toTree(root, '•')), { line: 1 });
      for (const w of ['car', 'cat', 'cart', 'dog', 'do']) {
        let n = root; const fresh = new Set(); const path = new Set();
        for (const ch of w) { if (!n.kids[ch]) { n.kids[ch] = { kids: {} }; fresh.add(n.kids[ch]); } n = n.kids[ch]; path.add(n); }
        n.end = true;
        S.add(`Insert "${w}"`, fresh.size ? `<p>${w.length - fresh.size ? `The first ${w.length - fresh.size} letter${w.length - fresh.size > 1 ? 's' : ''} already exist${w.length - fresh.size > 1 ? '' : 's'}; ` : ''}${fresh.size} new node${fresh.size > 1 ? 's are' : ' is'} added.</p>` : `<p>Every letter of "${w}" is already in the trie, so we only mark the last node as a word end.</p>`, V.tree(toTree(root, '•', path, fresh)), { line: [3, 4, 5, 6] });
      }
      let n = root; const path = new Set(); for (const ch of 'ca') { n = n.kids[ch]; path.add(n); }
      S.add('startsWith("ca")', '<p>Follow c → a. The path exists, and every word below it (car, cart, cat) shares that prefix. Cost depends on the prefix length, not on how many words are stored.</p>', V.tree(toTree(root, '•', path)), { line: [8, 9] });
      S.done('Autocomplete, spell-check, routing', '<p>Tries power search suggestions, dictionary lookups and IP routing tables (on bits instead of letters).</p>', V.tree(toTree(root, '•')));
    }
  });

  /* ---------------- Segment Trees ---------------- */
  L6({
    slug: 'segment-trees', title: 'Segment Trees', blurb: 'Range queries and point updates in O(log n).',
    time: 'O(log n) query/update', space: 'O(n)',
    code: ['// each node stores the sum of a range [l, r]', 'query(node, ql, qr):', '  if node range inside [ql, qr]: return node.sum', '  if no overlap: return 0', '  return query(left) + query(right)', '', 'update(i, x): change the leaf, then fix sums', '              on the path to the root'],
    build(S) {
      const a = [2, 1, 5, 3, 4, 2];
      const mk = (l, r, f) => { const m = (l + r) >> 1; const sum = a.slice(l, r + 1).reduce((x, y) => x + y, 0); const st = f ? f(l, r) : ''; return { label: `[${l},${r}] ${sum}`, c: st, children: l === r ? [] : [mk(l, m, f), mk(m + 1, r, f)] }; };
      S.concept('A tree of ranges', '<p>The root covers the whole array; each node splits its range in half. Every node stores the sum of its range.</p>', V.multi(V.arr(a), V.tree(mk(0, a.length - 1))), { line: 1 });
      const ql = 1, qr = 4;
      const cls = (l, r) => (l >= ql && r <= qr ? 'done' : r < ql || l > qr ? 'dim' : 'compare');
      const used = (l, r) => { const c = cls(l, r); if (c === 'done') { const m0 = -1; } return c; };
      // only the topmost fully-covered nodes are 'done'
      const top = (l, r, parentDone) => { const c = cls(l, r); if (parentDone) return 'dim'; return c; };
      const mk2 = (l, r, pd) => { const m = (l + r) >> 1; const c = top(l, r, pd); const sum = a.slice(l, r + 1).reduce((x, y) => x + y, 0); return { label: `[${l},${r}] ${sum}`, c, children: l === r ? [] : [mk2(l, m, pd || c === 'done' || c === 'dim'), mk2(m + 1, r, pd || c === 'done' || c === 'dim')] }; };
      S.add(`Query sum(${ql}, ${qr})`, '<p>Orange nodes partly overlap the query, so we look inside them. Green nodes lie entirely inside: take their stored sum without going deeper. Grey nodes are skipped.</p>', V.multi(V.arr(a, { hl: V.span(ql, qr, 'done') }), V.tree(mk2(0, a.length - 1, false))), { line: [2, 3, 4, 5] });
      S.add('Combine the pieces', `<p>[1,1] + [2,2] + [3,4] = 1 + 5 + 7 = <b>13</b>. At most about 2 nodes per level are used: O(log n).</p>`, V.kv({ 'sum(1,4)': 13 }, { 'sum(1,4)': 'done' }), { line: 5 });
      a[2] = 0;
      const onPath = (l, r) => (l <= 2 && 2 <= r ? 'active' : '');
      S.done('Update a[2] = 0', '<p>Only the nodes whose ranges contain index 2 change — one per level, O(log n). A prefix-sum array would need O(n) to update.</p>', V.multi(V.arr(a, { hl: { 2: 'active' } }), V.tree(mk(0, a.length - 1, onPath))), { line: [7, 8] });
    }
  });

  /* ================= Heaps ================= */
  const heapView = (h, hl, cap) => V.multi(V.bt(h, { hl }), V.arr(h, { hl, caption: cap || 'stored as an array' }));
  function siftUp(h, i, S, less, label) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (less(h[i], h[p])) { S.add(`${label}: swap ${h[i]} ↑ ${h[p]}`, `<p>${h[i]} beats its parent ${h[p]}, so they swap.</p>`, heapView(h, { [i]: 'active', [p]: 'compare' }), { line: 3 }); [h[i], h[p]] = [h[p], h[i]]; i = p; }
      else { S.add(`${label}: ${h[i]} settles`, `<p>Parent ${h[p]} is in order, stop.</p>`, heapView(h, { [i]: 'done', [p]: 'compare' }), { line: 3 }); return; }
    }
    S.add(`${label}: reached the root`, '<p>Nothing above to compare with.</p>', heapView(h, { 0: 'done' }), { line: 3 });
  }
  function siftDown(h, i, n, S, less, label, line, extra) {
    for (; ;) {
      const l = 2 * i + 1, r = l + 1; let b = i;
      if (l < n && less(h[l], h[b])) b = l; if (r < n && less(h[r], h[b])) b = r;
      const view = (hl) => extra ? extra(hl) : heapView(h.slice(0, n).concat(h.slice(n).map(() => null)).slice(0, n), hl);
      if (b === i) { if (S) S.add(`${label}: ${h[i]} settles`, '<p>No child beats it. Heap order restored.</p>', view({ [i]: 'done' }), { line }); return; }
      if (S) S.add(`${label}: swap ${h[i]} ↓ ${h[b]}`, `<p>${h[b]} is the better child; swap it up.</p>`, view({ [i]: 'compare', [b]: 'active' }), { line });
      [h[i], h[b]] = [h[b], h[i]]; i = b;
    }
  }
  const minL = (x, y) => x < y, maxL = (x, y) => x > y;

  L7({
    slug: 'binary-heaps', title: 'Binary Heaps', blurb: 'A complete tree where every parent beats its children.',
    time: 'O(log n) push/pop · O(1) peek', space: 'O(n)',
    code: ['// min-heap: parent <= children; children of i at 2i+1, 2i+2', 'push(x):', '  append x; sift up while smaller than parent', '', 'popMin():', '  top = h[0]; h[0] = h.last; remove last', '  sift down: swap with smaller child while bigger', '  return top'],
    build(S) {
      const h = [3, 5, 8, 9, 6, 10];
      S.concept('Smallest on top', '<p>A <b>min-heap</b> only promises that each parent is ≤ its children. That is weaker than a BST, but enough to keep the minimum at the root. The tree is <b>complete</b>, so it packs perfectly into an array: children of index i live at 2i+1 and 2i+2.</p>', heapView(h, { 0: 'done' }), { line: 1 });
      h.push(2);
      S.add('push(2)', '<p>Append at the next free spot (the end of the array), then repair upward.</p>', heapView(h, { 6: 'active' }), { line: [2, 3] });
      siftUp(h, 6, S, minL, 'Sift up');
      S.add('popMin() → 2', '<p>The minimum is the root. Move the last element into its place and shrink the heap.</p>', heapView(h, { 0: 'bad', 6: 'compare' }), { line: [5, 6] });
      h[0] = h.pop();
      siftDown(h, 0, h.length, S, minL, 'Sift down', 7);
      S.done('Logarithmic repairs', '<p>A complete tree of n nodes has height ⌊log₂ n⌋, so both sift-up and sift-down take O(log n).</p>', heapView(h, { 0: 'done' }), { line: 8 });
    }
  });

  L7({
    slug: 'building-a-heap', title: 'Building a Heap', blurb: 'Heapify an array bottom-up in O(n).',
    time: 'O(n)', space: 'O(1)',
    code: ['heapify(a):', '  for i = n/2 - 1 down to 0:   // last parent first', '    siftDown(a, i)'],
    build(S) {
      const h = [9, 4, 7, 1, 8, 2, 6, 3];
      S.concept('Fix an arbitrary array in place', '<p>Pushing n items one by one costs O(n log n). Faster: leaves are already valid one-node heaps, so sift down each <b>parent</b>, starting from the last one and moving toward the root.</p>', heapView(h, V.hl([4, 5, 6, 7], 'dim')), { line: 1 });
      for (let i = (h.length >> 1) - 1; i >= 0; i--) {
        S.add(`Sift down index ${i} (${h[i]})`, `<p>Both subtrees of index ${i} are already heaps; push ${h[i]} down until it fits.</p>`, heapView(h, { [i]: 'compare' }), { line: 2 });
        siftDown(h, i, h.length, S, minL, `  i=${i}`, 3);
      }
      S.done('Why O(n)?', '<p>Half the nodes are leaves (0 work), a quarter sink at most 1 level, an eighth at most 2… The sum n/4·1 + n/8·2 + … stays below n.</p>', heapView(h, V.span(0, h.length - 1, 'done')));
    }
  });

  L7({
    slug: 'priority-queues', title: 'Priority Queues', blurb: 'Always serve the most urgent item next.',
    time: 'O(log n)', space: 'O(n)',
    code: ['pq.push(task, priority)    // heap push', 'pq.pop()                   // heap popMin', 'pq.peek()                  // h[0]'],
    build(S) {
      const names = { 1: 'outage', 2: 'security bug', 3: 'login bug', 4: 'feature', 5: 'typo' };
      const h = [];
      const show = (hl) => V.multi(h.length ? V.bt(h, { hl, notes: Object.fromEntries(h.map((p, i) => [i, names[p]])) }) : V.text('(empty)'), V.kv({ queue: h.map(p => p) }));
      S.concept('Not first-come, first-served', '<p>A priority queue hands out the item with the <b>best priority</b> (here: lowest number). A binary min-heap is the standard implementation.</p>', V.cards(Object.entries(names).map(([p, n]) => ({ h: 'priority ' + p, b: n }))));
      for (const p of [4, 2, 5, 1, 3]) {
        h.push(p); let i = h.length - 1; while (i > 0 && h[i] < h[(i - 1) >> 1]) { const q = (i - 1) >> 1; [h[i], h[q]] = [h[q], h[i]]; i = q; }
        S.add(`push "${names[p]}" (${p})`, `<p>Inserted and sifted up to index ${i}.</p>`, show({ [i]: 'active' }), { line: 1 });
      }
      for (let k = 0; k < 2; k++) {
        const top = h[0]; S.add(`pop → "${names[top]}"`, '<p>The root is always the most urgent task.</p>', show({ 0: 'done' }), { line: 2 });
        h[0] = h[h.length - 1]; h.pop(); siftDown(h, 0, h.length, null, minL);
      }
      S.done('Used by schedulers and graph algorithms', '<p>Dijkstra, Prim, A*, event simulations, and OS schedulers all pop the "best" next item repeatedly.</p>', show({}));
    }
  });

  L7({
    slug: 'top-k-problems', title: 'Top-K Problems', blurb: 'Keep a small heap of the best k seen so far.',
    time: 'O(n log k)', space: 'O(k)',
    code: ['topK(stream, k):', '  h = min-heap', '  for x in stream:', '    if size(h) < k: push x', '    elif x > h.min: pop; push x   // replace weakest', '  return h'],
    build(S) {
      const st = [5, 1, 9, 3, 7, 8, 2, 6], k = 3; const h = [];
      const push = x => { h.push(x); let i = h.length - 1; while (i > 0 && h[i] < h[(i - 1) >> 1]) { const q = (i - 1) >> 1; [h[i], h[q]] = [h[q], h[i]]; i = q; } };
      const show = (i, hl) => V.multi(V.arr(st, { pointers: { x: i }, hl: V.merge(V.span(0, i - 1, 'dim'), { [i]: 'active' }) }), h.length ? V.bt(h, { hl, caption: `min-heap of size ≤ ${k}` }) : null);
      S.concept(`Largest ${k} values from a stream`, `<p>Sorting everything costs O(n log n) and O(n) memory. Instead keep a <b>min-heap</b> of size ${k}: its root is the weakest of the current top ${k}, the one to kick out.</p>`, V.arr(st), { line: [1, 2] });
      st.forEach((x, i) => {
        if (h.length < k) { push(x); S.add(`${x}: heap not full`, '<p>Push it.</p>', show(i, {}), { line: 4 }); }
        else if (x > h[0]) { const out = h[0]; h[0] = x; siftDown(h, 0, h.length, null, minL); S.add(`${x} beats ${out}`, `<p>${x} &gt; min ${out}: replace the root and sift down.</p>`, show(i, { 0: 'compare' }), { line: 5 }); }
        else S.add(`${x} is too small`, `<p>${x} ≤ min ${h[0]}; it cannot be in the top ${k}.</p>`, show(i, { 0: 'bad' }), { line: 5 });
      });
      S.done(`Top ${k}: ${h.slice().sort((a, b) => b - a).join(', ')}`, '<p>Each item costs O(log k). For k ≪ n this beats sorting, and it works on streams too big to fit in memory.</p>', V.bt(h, { hl: V.span(0, h.length - 1, 'done') }), { line: 6 });
    }
  });

  L7({
    slug: 'median-of-a-stream', title: 'Median of a Stream', blurb: 'Two heaps balance the lower and upper halves.',
    time: 'O(log n) per insert', space: 'O(n)',
    code: ['add(x):', '  if lo empty or x <= lo.max: lo.push(x) else hi.push(x)', '  rebalance so |lo| == |hi| or |lo| == |hi| + 1', 'median():', '  if sizes equal: (lo.max + hi.min) / 2', '  else: lo.max'],
    build(S) {
      const lo = [], hi = []; // lo: max-heap (we show sorted desc), hi: min-heap
      const show = (hlx) => V.multi(V.row(V.arr(lo.slice().sort((a, b) => a - b), { caption: 'lo (max-heap)', hl: lo.length ? { [lo.length - 1]: 'active' } : {}, noIdx: true, size: 40 }), V.arr(hi.slice().sort((a, b) => a - b), { caption: 'hi (min-heap)', hl: hi.length ? { 0: 'active' } : {}, noIdx: true, size: 40 })), V.kv({ median: med() }, { median: 'done' }));
      const med = () => (!lo.length ? '—' : lo.length === hi.length ? (Math.max(...lo) + Math.min(...hi)) / 2 : Math.max(...lo));
      S.concept('Split the numbers in two halves', '<p><code>lo</code> holds the smaller half with its <b>largest</b> on top; <code>hi</code> holds the larger half with its <b>smallest</b> on top. The median sits at the boundary.</p>', V.cards([{ h: 'lo: max-heap', b: 'Every value ≤ every value in hi.' }, { h: 'hi: min-heap', b: 'Sizes differ by at most one.' }]));
      for (const x of [5, 15, 1, 3, 8, 7]) {
        if (!lo.length || x <= Math.max(...lo)) lo.push(x); else hi.push(x);
        let note = '';
        if (lo.length > hi.length + 1) { const m = Math.max(...lo); lo.splice(lo.indexOf(m), 1); hi.push(m); note = ` lo got too big, so its max ${m} moves to hi.`; }
        else if (hi.length > lo.length) { const m = Math.min(...hi); hi.splice(hi.indexOf(m), 1); lo.push(m); note = ` hi got bigger, so its min ${m} moves to lo.`; }
        S.add(`add(${x})`, `<p>Placed in ${lo.includes(x) ? 'lo' : 'hi'}.${note} Median = <b>${med()}</b>.</p>`, show(), { line: note ? [2, 3] : 2 });
      }
      S.done('Each insert is O(log n)', '<p>With real heaps every add is a few pushes/pops, and the median is always readable in O(1) from the two tops.</p>', show(), { line: [4, 5, 6] });
    }
  });

  L7({
    slug: 'heap-sort', title: 'Heap Sort', blurb: 'Build a max-heap, then repeatedly move the max to the end.',
    time: 'O(n log n)', space: 'O(1)',
    code: ['heapSort(a):', '  heapify a as a MAX-heap', '  for end = n-1 down to 1:', '    swap a[0], a[end]     // max to its final spot', '    siftDown(a, 0, end)   // heap shrinks by one'],
    build(S) {
      const a = [4, 10, 3, 5, 1, 8, 2];
      const view = (n, hl) => V.multi(V.bt(a.slice(0, n), { hl }), V.arr(a, { hl: V.merge(V.span(n, a.length - 1, 'done'), hl), caption: 'array (green = sorted)' }));
      S.concept('Sorting with a heap, in place', '<p>Turn the array into a <b>max-heap</b>; the largest value is then at index 0. Swap it to the end, shrink the heap, repair, repeat.</p>', view(a.length, {}), { line: 1 });
      for (let i = (a.length >> 1) - 1; i >= 0; i--) siftDown(a, i, a.length, null, maxL);
      S.add('Max-heap built', '<p>Heapify in O(n). The maximum, 10, is at the root.</p>', view(a.length, { 0: 'active' }), { line: 2 });
      for (let end = a.length - 1; end >= 1; end--) {
        [a[0], a[end]] = [a[end], a[0]];
        siftDown(a, 0, end, null, maxL);
        S.add(`Place ${a[end]} at index ${end}`, `<p>Swap the max to position ${end}, which is now final. Sift the new root down within the remaining ${end} element${end > 1 ? 's' : ''}.</p>`, view(end, { 0: end > 1 ? 'active' : 'done' }), { line: [3, 4, 5] });
      }
      S.done('Sorted', '<p>n − 1 extractions at O(log n) each: O(n log n) worst case, O(1) extra memory. It is not stable and is cache-unfriendly, so quick sort usually wins in practice.</p>', view(0, {}));
    }
  });
})();
