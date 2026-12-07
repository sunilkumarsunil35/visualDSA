/* Chapter 3 — Linked Lists, Chapter 4 — Stacks & Queues */
(function () {
  const L3 = (l) => COURSE.add(3, l), L4 = (l) => COURSE.add(4, l);

  /* ---------------- Singly Linked Lists ---------------- */
  L3({
    slug: 'singly-linked-lists', title: 'Singly Linked Lists', blurb: 'Nodes scattered in memory, chained by next pointers.',
    time: 'O(1) insert at known node · O(n) search', space: 'O(n)',
    code: ['node = { value, next }', '', 'walk(head):', '  cur = head', '  while cur != null: visit cur; cur = cur.next', '', 'pushFront(x):  n = new(x); n.next = head; head = n', '', 'insertAfter(p, x):', '  n = new(x); n.next = p.next; p.next = n', '', 'removeAfter(p):', '  p.next = p.next.next'],
    build(S) {
      let vals = [4, 8, 15, 16];
      S.concept('A chain of nodes', '<p>Each node stores a value and a <b>next</b> pointer to the following node. The list itself is just a pointer to the first node, the <code>head</code>. The last node points to null (∅).</p>', V.list(vals, { pointers: { head: 0 } }), { line: 1 });
      for (let i = 0; i < vals.length; i++) S.add(`Walk: visit ${vals[i]}`, i ? `<p>Follow <code>cur.next</code> to reach ${vals[i]}. There is no index arithmetic — reaching the k-th node takes k hops, <b>O(n)</b>.</p>` : '<p>Start at head.</p>', V.list(vals, { pointers: { head: 0, cur: i }, hl: V.merge(V.span(0, i - 1, 'done'), { [i]: 'active' }) }), { line: [4, 5] });
      vals = [2, 4, 8, 15, 16];
      S.add('Push 2 at the front', '<p>Create the node, point it at the old head, move head. Three pointer writes, no shifting: <b>O(1)</b>.</p>', V.list(vals, { pointers: { head: 0 }, hl: { 0: 'done' }, linkHl: { 0: 'active' } }), { line: 7 });
      S.add('Insert 10 after 8: step 1', '<p>New node 10 first points where 8 points (15). The list is not yet changed for anyone walking it.</p>', V.list([2, 4, 8, 15, 16, 10], { pointers: { p: 2, n: 5 }, links: [1, 2, 3, 4, null, 3], hl: { 2: 'compare', 5: 'active' }, linkHl: { 5: 'active' } }), { line: [9, 10] });
      vals = [2, 4, 8, 10, 15, 16];
      S.add('Insert 10 after 8: step 2', '<p>Now redirect 8.next to the new node. Order matters: doing this first would lose the rest of the list.</p>', V.list(vals, { pointers: { p: 2 }, hl: { 2: 'compare', 3: 'done' }, linkHl: { 2: 'active' } }), { line: 10 });
      S.add('Remove the node after 10', '<p>To delete 15 we need its <b>predecessor</b>. Point 10 past it, to 16.</p>', V.list(vals, { pointers: { p: 3 }, links: [1, 2, 3, 5, 5, null], hl: { 3: 'compare', 4: 'bad' }, linkHl: { 3: 'active' } }), { line: [12, 13] });
      vals = [2, 4, 8, 10, 16];
      S.done('Pointers, not positions', '<p>15 is unreachable and gets freed. Linked lists trade O(1) random access for O(1) insert/delete at a node you already hold.</p>', V.list(vals, { pointers: { head: 0 }, hl: V.span(0, 4, 'done') }));
    }
  });

  /* ---------------- Doubly Linked Lists ---------------- */
  L3({
    slug: 'doubly-linked-lists', title: 'Doubly Linked Lists', blurb: 'Pointers in both directions: delete any node in O(1).',
    time: 'O(1) insert/delete at node', space: 'O(n)',
    code: ['node = { prev, value, next }', '', 'insertAfter(a, x):', '  b = a.next; n = new(x)', '  n.prev = a; n.next = b', '  a.next = n; b.prev = n', '', 'remove(n):', '  n.prev.next = n.next', '  n.next.prev = n.prev'],
    build(S) {
      S.concept('Two pointers per node', '<p>Each node also remembers its <b>prev</b> neighbour (lower arrows). We can walk backwards, and a node can unlink itself without searching for its predecessor.</p>', V.list([3, 7, 9, 12], { doubly: true, pointers: { head: 0, tail: 3 } }), { line: 1 });
      S.add('Insert 8 between 7 and 9', '<p>Hold <code>a</code> = 7 and <code>b</code> = 9. The new node points back to a and forward to b.</p>', V.list([3, 7, 8, 9, 12], { doubly: true, pointers: { a: 1, n: 2, b: 3 }, hl: { 1: 'compare', 2: 'active', 3: 'compare' } }), { line: [3, 4, 5] });
      S.add('Rewire the neighbours', '<p>Now a.next and b.prev both point at 8. Four pointer writes total, independent of list length.</p>', V.list([3, 7, 8, 9, 12], { doubly: true, hl: { 2: 'done' }, linkHl: { 1: 'active', 2: 'active' } }), { line: 6 });
      S.add('Remove 9 using only its pointer', '<p>From 9 we can see both neighbours. Link 8 → 12 and 12 → 8 and 9 drops out.</p>', V.list([3, 7, 8, 9, 12], { doubly: true, pointers: { n: 3 }, links: [1, 2, 4, 4, null], hl: { 3: 'bad', 2: 'compare', 4: 'compare' } }), { line: [8, 9, 10] });
      S.done('Used everywhere', '<p>Browser history, undo stacks, LRU caches and the deque in most standard libraries are doubly linked. The cost is one extra pointer per node.</p>', V.list([3, 7, 8, 12], { doubly: true, pointers: { head: 0, tail: 3 }, hl: V.span(0, 3, 'done') }));
    }
  });

  /* ---------------- Fast & Slow Pointers ---------------- */
  L3({
    slug: 'fast-slow-pointers', title: 'Fast & Slow Pointers', blurb: 'One pointer runs twice as fast: find middles and cycles.',
    time: 'O(n)', space: 'O(1)',
    code: ['middle(head):', '  slow = fast = head', '  while fast and fast.next:', '    slow = slow.next', '    fast = fast.next.next', '  return slow', '', 'hasCycle(head):', '  same loop; if slow == fast: return true', '  return false'],
    build(S) {
      const a = [1, 2, 3, 4, 5, 6, 7];
      let s = 0, f = 0;
      S.concept('Tortoise and hare', '<p><code>slow</code> moves one node per step; <code>fast</code> moves two. When fast reaches the end, slow is exactly halfway.</p>', V.list(a, { pointers: { slow: s, fast: f } }), { line: [1, 2] });
      while (f + 2 < a.length || f + 1 < a.length) { s++; f = Math.min(f + 2, a.length - 1); S.add(`slow → ${a[s]}, fast → ${a[f]}`, f === a.length - 1 ? '<p>fast has no next node: stop.</p>' : '<p>Advance both.</p>', V.list(a, { pointers: { slow: s, fast: f }, hl: { [s]: 'active', [f]: 'compare' } }), { line: [3, 4, 5] }); if (f === a.length - 1) break; }
      S.add(`Middle is ${a[s]}`, '<p>No length count needed, one pass.</p>', V.list(a, { pointers: { slow: s }, hl: { [s]: 'done' } }), { line: 6 });
      const b = [1, 2, 3, 4, 5, 6]; const links = [1, 2, 3, 4, 5, 2]; const nx = i => links[i];
      s = 0; f = 0;
      S.add('Now a list with a cycle', '<p>6 points back to 3. A plain walk would loop forever. If there is a cycle, the fast pointer must eventually <b>lap</b> the slow one inside it.</p>', V.list(b, { links, hideNull: true, pointers: { slow: 0, fast: 0 }, linkHl: { 5: 'bad' } }), { line: 8 });
      for (let k = 0; k < 10; k++) {
        s = nx(s); f = nx(nx(f));
        const met = s === f;
        S.add(met ? `They meet at ${b[s]}` : `slow → ${b[s]}, fast → ${b[f]}`, met ? "<p>Inside the cycle the gap between them shrinks by one each step, so they must meet. That proves there's a cycle, using O(1) extra memory.</p>" : '<p>The gap inside the loop closes by one node per step.</p>',
          V.list(b, { links, hideNull: true, pointers: met ? { 'slow=fast': s } : { slow: s, fast: f }, hl: met ? { [s]: 'done' } : { [s]: 'active', [f]: 'compare' }, linkHl: { 5: 'bad' } }), { line: met ? 9 : [4, 5] });
        if (met) break;
      }
    }
  });

  /* ---------------- Reversing a List ---------------- */
  L3({
    slug: 'reversing-a-list', title: 'Reversing a List', blurb: 'Flip every next pointer with three variables.',
    time: 'O(n)', space: 'O(1)',
    code: ['reverse(head):', '  prev = null; cur = head', '  while cur != null:', '    nxt = cur.next     // save the rest', '    cur.next = prev    // flip', '    prev = cur; cur = nxt', '  return prev          // new head'],
    build(S) {
      const a = [1, 2, 3, 4, 5]; const links = [1, 2, 3, 4, null];
      S.concept('Turn every arrow around', '<p>We walk the list once. At each node we point its <code>next</code> backward, but first save where it used to point so we do not lose the rest of the chain.</p>', V.list(a, { links: links.slice(), pointers: { cur: 0 } }), { line: [1, 2] });
      let prev = null;
      for (let cur = 0; cur < a.length; cur++) {
        const nxt = cur + 1 < a.length ? cur + 1 : null;
        links[cur] = prev;
        const ptr = { cur }; if (prev != null) ptr.prev = prev; if (nxt != null) ptr.nxt = nxt;
        S.add(`Flip ${a[cur]}`, `<p>Save nxt = ${nxt != null ? a[nxt] : 'null'}, point ${a[cur]}.next at ${prev != null ? a[prev] : 'null'}, then advance.</p>`, V.list(a, { links: links.slice(), pointers: ptr, hl: V.merge(V.span(0, cur - 1, 'done'), { [cur]: 'active' }), linkHl: { [cur]: 'active' } }), { line: [4, 5, 6] });
        prev = cur;
      }
      S.done('prev is the new head', '<p>cur fell off the end; prev holds the old tail, which is now the head. One pass, three pointers, O(1) extra space.</p>', V.list([5, 4, 3, 2, 1], { pointers: { head: 0 }, hl: V.span(0, 4, 'done') }), { line: 7 });
    }
  });

  /* ---------------- Merging Sorted Lists ---------------- */
  L3({
    slug: 'merging-sorted-lists', title: 'Merging Sorted Lists', blurb: 'Zip two sorted chains into one.',
    time: 'O(n + m)', space: 'O(1)',
    code: ['merge(a, b):', '  dummy = new node; tail = dummy', '  while a and b:', '    if a.value <= b.value: tail.next = a; a = a.next', '    else: tail.next = b; b = b.next', '    tail = tail.next', '  tail.next = a or b    // attach leftovers', '  return dummy.next'],
    build(S) {
      const A = [1, 4, 7], B = [2, 3, 8, 9]; let i = 0, j = 0; const out = [];
      const show = (hlA, hlB) => V.multi(V.list(A, { pointers: i < A.length ? { a: i } : {}, hl: V.merge(V.span(0, i - 1, 'dim'), hlA) }), V.list(B, { pointers: j < B.length ? { b: j } : {}, hl: V.merge(V.span(0, j - 1, 'dim'), hlB) }), out.length ? V.list(out, { pointers: { tail: out.length - 1 }, hl: { [out.length - 1]: 'done' } }) : V.text('result: (empty — dummy node only)'));
      S.concept('Two sorted lists', '<p>Compare the fronts, take the smaller, advance that list. A <b>dummy</b> head node avoids a special case for the first pick.</p>', show({}, {}), { line: [1, 2] });
      while (i < A.length && j < B.length) {
        if (A[i] <= B[j]) { out.push(A[i]); S.add(`Take ${A[i]} from a`, `<p>${A[i]} ≤ ${B[j]}.</p>`, show({ [i]: 'active' }, { [j]: 'compare' }), { line: [4, 6] }); i++; }
        else { out.push(B[j]); S.add(`Take ${B[j]} from b`, `<p>${B[j]} &lt; ${A[i]}.</p>`, show({ [i]: 'compare' }, { [j]: 'active' }), { line: [5, 6] }); j++; }
      }
      const rest = i < A.length ? A.slice(i) : B.slice(j); out.push(...rest);
      i = A.length; j = B.length;
      S.done('Attach the leftovers', `<p>One list ran out; the rest of the other (${rest.join(', ')}) is already sorted, so link it on in one step. No nodes were copied — only next pointers changed.</p>`, show({}, {}), { line: [7, 8] });
    }
  });

  /* ---------------- LRU Cache ---------------- */
  L3({
    slug: 'lru-cache', title: 'LRU Cache', blurb: 'Hash map + doubly linked list = O(1) get and put.',
    time: 'O(1) get/put', space: 'O(capacity)',
    code: ['get(k):', '  if k not in map: return miss', '  move node to front; return value', '', 'put(k, v):', '  if k in map: update, move to front', '  else:', '    if full: evict tail; delete from map', '    insert new node at front; map[k] = node'],
    build(S) {
      const cap = 3; let list = [];
      const show = (hl) => V.multi(list.length ? V.list(list.map(([k, v]) => k + ':' + v), { doubly: true, pointers: { MRU: 0, LRU: list.length - 1 }, hl }) : V.text('(empty)'), V.kv({ map: '{' + list.map(([k]) => k).sort().join(', ') + '}', capacity: cap }));
      S.concept('Evict the least recently used', '<p>A cache with room for 3 items. When it is full, throw out the item that was used <b>longest ago</b>. The list keeps items in recency order; the map jumps straight to any node.</p>', show({}));
      const ops = [['put', 1, 'A'], ['put', 2, 'B'], ['put', 3, 'C'], ['get', 1], ['put', 4, 'D'], ['get', 2], ['get', 3]];
      for (const [op, k, v] of ops) {
        const at = list.findIndex(([x]) => x === k);
        if (op === 'get') {
          if (at < 0) { S.add(`get(${k}) → miss`, `<p>${k} is not in the map. It was evicted earlier.</p>`, show({}), { line: [1, 2] }); continue; }
          const [node] = list.splice(at, 1); list.unshift(node);
          S.add(`get(${k}) → ${node[1]}`, `<p>Found via the map in O(1). Unlink it and move it to the front: it is now the most recently used.</p>`, show({ 0: 'active' }), { line: [1, 3] });
        } else {
          if (list.length === cap) { const ev = list[list.length - 1]; S.add(`Cache full: evict ${ev[0]}`, `<p>Before inserting ${k}, remove the tail (${ev[0]}:${ev[1]}) — the least recently used — from both list and map.</p>`, show({ [list.length - 1]: 'bad' }), { line: 8 }); list.pop(); }
          list.unshift([k, v]);
          S.add(`put(${k}, ${v})`, '<p>New node goes to the front of the list and into the map.</p>', show({ 0: 'done' }), { line: 9 });
        }
      }
      S.done('Why both structures?', '<p>The map alone cannot tell which key is oldest; the list alone needs O(n) to find a key. Together every operation is a constant number of pointer moves.</p>', show({}));
    }
  });

  /* ================= Stacks & Queues ================= */
  L4({
    slug: 'stacks', title: 'Stacks', blurb: 'Last in, first out.',
    time: 'O(1) push/pop', space: 'O(n)',
    code: ['push(x): data.append(x)', 'pop():   return data.removeLast()', 'peek():  return data.last', 'empty(): return size == 0'],
    build(S) {
      const st = [];
      S.concept('A pile of plates', '<p>You can only add to, look at, or remove from the <b>top</b>. The last item pushed is the first one popped (LIFO).</p>', V.stack(st, { capacity: 5 }));
      for (const x of [3, 7, 1]) { st.push(x); S.add(`push(${x})`, `<p>${x} lands on top.</p>`, V.stack(st, { capacity: 5, hl: { [st.length - 1]: 'active' } }), { line: 1 }); }
      S.add('pop() → 1', '<p>Remove the top. 1 was pushed last, so it leaves first.</p>', V.stack(st, { capacity: 5, hl: { [st.length - 1]: 'bad' } }), { line: 2 }); st.pop();
      S.add('peek() → 7', '<p>Look without removing.</p>', V.stack(st, { capacity: 5, hl: { [st.length - 1]: 'compare' } }), { line: 3 });
      st.push(9); S.add('push(9)', '<p>All operations touch only the top: O(1).</p>', V.stack(st, { capacity: 5, hl: { [st.length - 1]: 'active' } }), { line: 1 });
      S.done('Where stacks appear', '<p>Undo history, the function call stack, depth-first search, expression parsing, and backtracking all rely on LIFO order.</p>', V.stack(st, { capacity: 5, hl: V.span(0, st.length - 1, 'done') }));
    }
  });

  L4({
    slug: 'balanced-brackets', title: 'Balanced Brackets', blurb: 'A stack remembers which bracket must close next.',
    time: 'O(n)', space: 'O(n)',
    code: ['balanced(s):', '  st = []', '  for ch in s:', '    if ch is an opener: st.push(ch)', '    else:', '      if st empty or st.pop() != match(ch):', '        return false', '  return st is empty'],
    build(S) {
      const s = '{[()()]}('.split('').slice(0, 8); const st = [];
      const show = (i, st0, hl) => V.row(V.arr(s, { pointers: i != null ? { i } : {}, hl: V.merge(V.span(0, (i == null ? s.length : i) - 1, 'done'), hl || {}), size: 40 }), V.stack(st0, { capacity: 4, width: 80, label: 'stack' }));
      S.concept('Every closer must match the latest opener', '<p>Openers wait on a stack. A closer must match the opener on <b>top</b> — the most recent unclosed one.</p>', show(null, []), { line: [1, 2] });
      s.forEach((ch, i) => {
        if ('{[('.includes(ch)) { st.push(ch); S.add(`'${ch}' opens`, '<p>Push it and wait for its partner.</p>', show(i, st, { [i]: 'active' }), { line: 4 }); }
        else { const top = st[st.length - 1]; st.pop(); S.add(`'${ch}' closes '${top}'`, '<p>Top of stack is the matching opener. Pop it.</p>', show(i, st, { [i]: 'done' }), { line: [5, 6] }); }
      });
      S.done('Balanced', '<p>The string ended with an empty stack. Failure cases: a closer meets the wrong opener like <code>"(]"</code>, a closer finds the stack empty like <code>")("</code>, or openers remain at the end like <code>"(("</code>.</p>', show(null, []), { line: 8 });
    }
  });

  L4({
    slug: 'queues', title: 'Queues', blurb: 'First in, first out.',
    time: 'O(1) enqueue/dequeue', space: 'O(n)',
    code: ['enqueue(x): data[rear] = x; rear++', 'dequeue():  x = data[front]; front++; return x', 'size():     rear - front'],
    build(S) {
      const d = Array(8).fill(null); let f = 0, r = 0;
      const show = (hl) => V.arr(d, { pointers: { front: f, rear: r }, hl: V.merge(V.span(0, f - 1, 'dim'), hl) });
      S.concept('A line at a counter', '<p>Items join at the <b>rear</b> and leave from the <b>front</b>: first in, first out.</p>', show({}));
      for (const x of [5, 8, 2]) { d[r] = x; r++; S.add(`enqueue(${x})`, '<p>Write at rear, move rear right.</p>', show({ [r - 1]: 'active' }), { line: 1 }); }
      S.add('dequeue() → 5', '<p>The oldest item leaves. Moving <code>front</code> right is O(1); shifting everything left would be O(n).</p>', show({ [f]: 'bad' }), { line: 2 }); d[f] = null; f++;
      for (const x of [6, 1]) { d[r] = x; r++; S.add(`enqueue(${x})`, '<p>Rear keeps moving right.</p>', show({ [r - 1]: 'active' }), { line: 1 }); }
      S.add('dequeue() → 8', '<p>Front moves right again.</p>', show({ [f]: 'bad' }), { line: 2 }); d[f] = null; f++;
      S.done('The wasted space problem', '<p>Slots left of <code>front</code> are dead space and rear will hit the end soon. The fix is to wrap around — a circular buffer (next lesson) — or use a linked list.</p>', show({}), { note: 'Queues drive breadth-first search, task scheduling and buffering.' });
    }
  });

  L4({
    slug: 'circular-buffer', title: 'Circular Buffer', blurb: 'A fixed array whose ends wrap around.',
    time: 'O(1)', space: 'O(capacity)',
    code: ['enqueue(x):', '  if count == cap: full', '  data[tail] = x; tail = (tail + 1) % cap; count++', 'dequeue():', '  if count == 0: empty', '  x = data[head]; head = (head + 1) % cap; count--'],
    build(S) {
      const cap = 5, d = Array(cap).fill(null); let h = 0, t = 0, c = 0;
      const show = (hl, note) => V.multi(V.arr(d, { pointers: { head: h, tail: t }, hl }), V.kv({ count: c, capacity: cap }));
      S.concept('Reuse the freed slots', '<p>Indices advance with <code>% cap</code>, so after slot 4 comes slot 0. The array behaves like a ring.</p>', show({}));
      const enq = x => { d[t] = x; const at = t; t = (t + 1) % cap; c++; S.add(`enqueue(${x})`, `<p>Write at ${at}, tail → ${t}.</p>`, show({ [at]: 'active' }), { line: 3 }); };
      const deq = () => { const at = h; S.add(`dequeue() → ${d[at]}`, `<p>Read at ${at}, head → ${(h + 1) % cap}.</p>`, show({ [at]: 'bad' }), { line: 6 }); d[at] = null; h = (h + 1) % cap; c--; };
      ['a', 'b', 'c', 'd'].forEach(enq); deq(); deq();
      enq('e');
      d[t] = 'f'; const at = t; t = (t + 1) % cap; c++;
      S.add('enqueue(f) wraps around', `<p>tail was 4; (4 + 1) % 5 = <b>0</b>. The slot freed by the first dequeue is reused.</p>`, show({ [at]: 'active' }), { line: 3 });
      enq('g');
      S.done('Full: count == capacity', '<p>head == tail again, but count tells us the ring is full rather than empty. Audio buffers, network queues and logging rings all work this way.</p>', show(V.span(0, 4, 'done')), { line: 2 });
    }
  });

  L4({
    slug: 'deques', title: 'Deques', blurb: 'Double-ended queue: push and pop at both ends.',
    time: 'O(1) at either end', space: 'O(n)',
    code: ['pushFront(x)   pushBack(x)', 'popFront()     popBack()', 'peekFront()    peekBack()'],
    build(S) {
      let d = [];
      const show = (hl) => d.length ? V.arr(d, { pointers: { front: 0, back: d.length - 1 }, hl }) : V.text('(empty deque)');
      S.concept('A queue and a stack in one', '<p>A deque allows insertion and removal at <b>both</b> ends in O(1). Typically built as a circular buffer or a doubly linked list.</p>', show({}));
      const ops = [['pushBack', 5], ['pushFront', 3], ['pushBack', 8], ['pushFront', 1], ['popBack'], ['popFront']];
      for (const [op, x] of ops) {
        if (op === 'pushBack') { d.push(x); S.add(`pushBack(${x})`, '<p>Add on the right.</p>', show({ [d.length - 1]: 'active' }), { line: 1 }); }
        if (op === 'pushFront') { d.unshift(x); S.add(`pushFront(${x})`, '<p>Add on the left.</p>', show({ 0: 'active' }), { line: 1 }); }
        if (op === 'popBack') { S.add(`popBack() → ${d[d.length - 1]}`, '<p>Remove from the right.</p>', show({ [d.length - 1]: 'bad' }), { line: 2 }); d.pop(); }
        if (op === 'popFront') { S.add(`popFront() → ${d[0]}`, '<p>Remove from the left.</p>', show({ 0: 'bad' }), { line: 2 }); d.shift(); }
      }
      S.done('Uses', '<p>Sliding-window maximum, palindrome checks, 0-1 BFS and work-stealing schedulers all need fast access to both ends.</p>', show(V.span(0, d.length - 1, 'done')));
    }
  });

  L4({
    slug: 'monotonic-stack', title: 'Monotonic Stack', blurb: 'Keep the stack sorted to answer "next greater" questions.',
    time: 'O(n)', space: 'O(n)',
    code: ['nextGreater(a):', '  ans = [-1] * n; st = []      // indices', '  for i in 0..n-1:', '    while st and a[st.top] < a[i]:', '      ans[st.pop()] = a[i]', '    st.push(i)', '  return ans'],
    build(S) {
      const a = [4, 5, 2, 10, 8, 3, 9]; const ans = Array(a.length).fill(null); const st = [];
      const show = (i, hl, ah) => V.multi(V.arr(a, { label: 'a', pointers: i != null ? { i } : {}, hl }), V.arr(ans, { label: 'ans', hl: ah }), V.kv({ stack: st.map(k => a[k]) }));
      S.concept('Next greater element', '<p>For each value, find the first larger value to its right. The stack holds indices still <b>waiting</b> for an answer; their values decrease from bottom to top.</p>', show(null, {}, {}), { line: [1, 2] });
      a.forEach((x, i) => {
        const resolved = [];
        while (st.length && a[st[st.length - 1]] < x) { const k = st.pop(); ans[k] = x; resolved.push(k); }
        st.push(i);
        S.add(resolved.length ? `${x} answers ${resolved.map(k => a[k]).join(', ')}` : `${x} waits`, resolved.length ? `<p>${x} is bigger than the waiting value${resolved.length > 1 ? 's' : ''} on top, so it is their next greater element. Pop them, then push ${x}.</p>` : `<p>${x} is not bigger than the top, so nothing is resolved. Push it; the stack stays decreasing.</p>`,
          show(i, V.merge(V.hl(resolved, 'done'), { [i]: 'active' }), V.hl(resolved, 'done')), { line: resolved.length ? [4, 5, 6] : 6 });
      });
      st.forEach(k => { ans[k] = -1; });
      S.done('Leftovers get -1', '<p>Indices still on the stack never found a bigger value. Each index is pushed once and popped at most once: <b>O(n)</b>.</p>', show(null, {}, V.span(0, a.length - 1, 'done')), { line: 7 });
    }
  });

  L4({
    slug: 'monotonic-queue', title: 'Monotonic Queue', blurb: 'Sliding-window maximum in O(n) with a deque.',
    time: 'O(n)', space: 'O(k)',
    code: ['windowMax(a, k):', '  dq = []   // indices, values decreasing', '  for i in 0..n-1:', '    if dq.front == i - k: dq.popFront()   // left the window', '    while dq and a[dq.back] <= a[i]: dq.popBack()', '    dq.pushBack(i)', '    if i >= k-1: output a[dq.front]'],
    build(S) {
      const a = [1, 3, -1, -3, 5, 3, 6, 7], k = 3; const dq = []; const out = [];
      const show = (i, hl) => V.multi(V.arr(a, { pointers: { i }, window: [Math.max(0, i - k + 1), i], hl: V.merge(V.hl(dq, 'path'), hl) }), V.kv({ deque: dq.map(j => a[j]), output: out.length ? out : '—' }));
      S.concept('Maximum of every window of 3', '<p>The deque keeps candidate indices whose values are <b>decreasing</b>. The front is always the current maximum. A smaller value behind a larger, newer one can never be a max again.</p>', V.arr(a), { line: [1, 2] });
      a.forEach((x, i) => {
        let why = [];
        if (dq.length && dq[0] === i - k) { why.push(`index ${dq[0]} slid out of the window`); dq.shift(); }
        const dropped = []; while (dq.length && a[dq[dq.length - 1]] <= x) dropped.push(a[dq.pop()]);
        if (dropped.length) why.push(`${x} beats ${dropped.join(', ')}, which can never be a max now`);
        dq.push(i);
        if (i >= k - 1) out.push(a[dq[0]]);
        S.add(`i = ${i}, value ${x}`, `<p>${why.length ? why.join('; ') + '.' : 'Nothing to drop.'} ${i >= k - 1 ? `Window max = front = <b>${a[dq[0]]}</b>.` : 'Window not full yet.'}</p>`, show(i, { [i]: 'active', [dq[0]]: i >= k - 1 ? 'done' : 'path' }), { line: i >= k - 1 ? [5, 6, 7] : [5, 6] });
      });
      S.done('Linear time', `<p>Output: [${out.join(', ')}]. Each index enters and leaves the deque at most once, so the total work is O(n) regardless of k.</p>`, V.kv({ output: out }, { output: 'done' }));
    }
  });
})();
