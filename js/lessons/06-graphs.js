/* Chapter 8 — Graphs */
(function () {
  const add = (l) => COURSE.add(8, l);
  const N = (id, x, y) => ({ id, x, y });
  /* Undirected weighted sample graph */
  const G = {
    nodes: [N('A', 110, 110), N('B', 260, 30), N('C', 260, 190), N('D', 430, 40), N('E', 430, 200), N('F', 580, 120), N('G', 720, 190)],
    edges: [['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5], ['C', 'D', 8], ['C', 'E', 10], ['D', 'F', 2], ['E', 'F', 3], ['F', 'G', 6]]
  };
  const unweighted = { nodes: G.nodes, edges: G.edges.map(([a, b]) => [a, b]) };
  const adj = (g, directed) => { const m = {}; g.nodes.forEach(n => { m[n.id] = []; }); g.edges.forEach(([a, b, w]) => { m[a].push([b, w]); if (!directed) m[b].push([a, w]); }); Object.values(m).forEach(l => l.sort((x, y) => (x[0] < y[0] ? -1 : 1))); return m; };
  const ek = (a, b) => a + '-' + b;

  add({
    slug: 'graph-representation', title: 'Graph Representation', blurb: 'Vertices, edges, adjacency lists and matrices.',
    time: 'list: O(V+E) space · matrix: O(V²)', space: '—',
    code: ['// adjacency list', 'adj[A] = [B, C]', 'adj[B] = [A, C, D]', '...', '// adjacency matrix', 'M[u][v] = 1 if edge u–v else 0'],
    build(S) {
      const g = unweighted, A = adj(g);
      S.concept('Dots and lines', '<p>A <b>graph</b> is a set of vertices (nodes) connected by edges. Roads between cities, friendships, web links and task dependencies are all graphs.</p>', V.graph(g));
      S.add('Neighbours of B', '<p>B is connected to A, C and D. Its <b>degree</b> is 3.</p>', V.graph(g, { hl: { B: 'active', A: 'compare', C: 'compare', D: 'compare' }, ehl: { 'A-B': 'active', 'B-C': 'active', 'B-D': 'active' } }));
      S.add('Adjacency list', '<p>For each vertex store a list of its neighbours. Total size is O(V + E), ideal for sparse graphs. Iterating a vertex\'s neighbours costs its degree.</p>', V.multi(V.graph(g, { hl: { B: 'active' } }), { type: 'kv', items: Object.entries(A).map(([k, l]) => [k, l.map(x => x[0]).join(' '), k === 'B' ? 'active' : '']) }), { line: [1, 2, 3, 4] });
      const ids = g.nodes.map(n => n.id); const M = ids.map(u => ids.map(v => (A[u].some(x => x[0] === v) ? 1 : 0)));
      const hl = {}; ids.forEach((v, j) => { if (M[1][j]) hl['1,' + j] = 'active'; });
      S.add('Adjacency matrix', '<p>A V × V table: row u, column v is 1 if there is an edge. "Is u connected to v?" is O(1), but it always uses O(V²) memory.</p>', V.grid(M, { rowHeads: ids, colHeads: ids, hl, rowHl: 1 }), { line: [5, 6] });
      S.done('Directed and weighted variants', '<p>Edges can have a direction (one-way streets) and a weight (distance, cost). Lists store (neighbour, weight) pairs; matrices store the weight instead of 1.</p>', V.graph(G));
    }
  });

  add({
    slug: 'breadth-first-search', title: 'Breadth-First Search', blurb: 'Explore in rings of increasing distance.',
    time: 'O(V + E)', space: 'O(V)',
    code: ['bfs(s):', '  dist[s] = 0; queue = [s]', '  while queue:', '    u = queue.popFront()', '    for v in adj[u]:', '      if v not visited:', '        dist[v] = dist[u] + 1', '        queue.pushBack(v)'],
    build(S) {
      const g = unweighted, A = adj(g); const dist = { A: 0 }; const q = ['A']; const done = new Set(); const tree = {};
      const show = (u, newOnes) => V.multi(V.graph(g, { hl: Object.fromEntries(g.nodes.map(n => [n.id, n.id === u ? 'active' : newOnes.includes(n.id) ? 'compare' : done.has(n.id) ? 'done' : dist[n.id] != null ? 'path' : ''])), notes: Object.assign({}, dist), ehl: Object.assign({}, tree) }), V.kv({ queue: q.length ? q.join(' ') : '—' }));
      S.concept('Ripples on a pond', '<p>Visit the start, then all vertices 1 edge away, then 2 edges away, and so on. A <b>queue</b> guarantees closer vertices are processed first. Numbers above nodes are distances.</p>', show(null, []), { line: [1, 2] });
      while (q.length) {
        const u = q.shift(); const nw = [];
        for (const [v] of A[u]) if (dist[v] == null) { dist[v] = dist[u] + 1; q.push(v); nw.push(v); tree[ek(u, v)] = 'done'; }
        done.add(u);
        S.add(`Dequeue ${u}`, nw.length ? `<p>New neighbours ${nw.join(', ')} get distance ${dist[u] + 1} and join the back of the queue.</p>` : `<p>All neighbours of ${u} were already discovered.</p>`, show(u, nw), { line: nw.length ? [4, 5, 6, 7, 8] : [4, 5, 6] });
      }
      S.done('Shortest paths in unweighted graphs', '<p>Green edges form the BFS tree. Every vertex was reached by the fewest possible edges. Each vertex and edge is handled once: O(V + E).</p>', show(null, []));
    }
  });

  add({
    slug: 'depth-first-search', title: 'Depth-First Search', blurb: 'Go as deep as possible, then backtrack.',
    time: 'O(V + E)', space: 'O(V)',
    code: ['dfs(u):', '  mark u visited', '  for v in adj[u]:', '    if v not visited:', '      dfs(v)', '  // u finished: all reachable from u explored'],
    build(S) {
      const g = unweighted, A = adj(g); const vis = new Set(), fin = new Set(); const stack = []; const order = []; const tree = {};
      const show = (u) => V.multi(V.graph(g, { hl: Object.fromEntries(g.nodes.map(n => [n.id, n.id === u ? 'active' : fin.has(n.id) ? 'done' : vis.has(n.id) ? 'path' : ''])), notes: Object.fromEntries(order.map((x, i) => [x, '#' + (i + 1)])), ehl: Object.assign({}, tree) }), V.kv({ 'call stack': stack.length ? stack.join(' → ') : '—' }));
      S.concept('Follow one path to its end', '<p>DFS dives along an edge to an unvisited neighbour, then from there to another, until stuck. Then it <b>backtracks</b> to the most recent vertex with unexplored options. Recursion provides the stack.</p>', show(null), { line: 1 });
      (function dfs(u) {
        vis.add(u); stack.push(u); order.push(u);
        S.add(`Visit ${u}`, `<p>Mark ${u} (visit #${order.length}) and look at its neighbours in order.</p>`, show(u), { line: [2, 3] });
        for (const [v] of A[u]) if (!vis.has(v)) { tree[ek(u, v)] = 'path'; dfs(v); }
        fin.add(u); stack.pop();
        S.add(`${u} finished`, stack.length ? `<p>No unvisited neighbours left. Return to ${stack[stack.length - 1]}.</p>` : '<p>The start vertex is finished, so the search is complete.</p>', show(u), { line: 6 });
      })('A');
      S.done('Uses of DFS', '<p>Purple edges form the DFS tree. DFS is the backbone of cycle detection, topological sort, strongly connected components and maze solving.</p>', show(null));
    }
  });

  add({
    slug: 'connected-components', title: 'Connected Components', blurb: 'Label each island of the graph.',
    time: 'O(V + E)', space: 'O(V)',
    code: ['label = 0', 'for each vertex s:', '  if s not visited:', '    label++', '    bfs/dfs from s, tagging every vertex with label'],
    build(S) {
      const g = { nodes: [N('1', 100, 60), N('2', 220, 30), N('3', 180, 170), N('4', 380, 70), N('5', 480, 170), N('6', 380, 190), N('7', 640, 60), N('8', 700, 180)], edges: [['1', '2'], ['1', '3'], ['2', '3'], ['4', '5'], ['4', '6'], ['5', '6'], ['7', '8']] };
      const A = adj(g); const comp = {}; const cls = ['active', 'done', 'path', 'compare']; let c = 0;
      S.concept('Some vertices cannot reach others', '<p>A <b>connected component</b> is a maximal group of vertices that can all reach each other. Here there are several separate islands.</p>', V.graph(g), { line: [1, 2] });
      for (const s of g.nodes.map(n => n.id)) {
        if (comp[s] != null) continue;
        c++; const q = [s]; comp[s] = c; const members = [s];
        while (q.length) { const u = q.shift(); for (const [v] of A[u]) if (comp[v] == null) { comp[v] = c; q.push(v); members.push(v); } }
        S.add(`Component ${c} from ${s}`, `<p>${s} is unlabelled, so start a new search. It reaches ${members.join(', ')} — all get label ${c}.</p>`, V.graph(g, { hl: Object.fromEntries(Object.entries(comp).map(([k, v]) => [k, cls[(v - 1) % 4]])), notes: Object.assign({}, comp) }), { line: [3, 4, 5] });
      }
      S.done(`${c} components`, '<p>Every vertex and edge is processed once overall: O(V + E). Union-Find (later) solves the same problem when edges arrive one at a time.</p>', V.graph(g, { hl: Object.fromEntries(Object.entries(comp).map(([k, v]) => [k, cls[(v - 1) % 4]])), notes: comp }));
    }
  });

  add({
    slug: 'cycle-detection', title: 'Cycle Detection', blurb: 'Three colours reveal a back edge.',
    time: 'O(V + E)', space: 'O(V)',
    code: ['// white = unvisited, grey = on stack, black = done', 'dfs(u):', '  color[u] = grey', '  for v in adj[u]:', '    if color[v] == grey: CYCLE!     // back edge', '    if color[v] == white: dfs(v)', '  color[u] = black'],
    build(S) {
      const g = { directed: true, nodes: [N('A', 110, 110), N('B', 270, 40), N('C', 450, 40), N('D', 370, 190), N('E', 230, 200), N('F', 620, 120)], edges: [['A', 'B'], ['A', 'E'], ['B', 'C'], ['C', 'D'], ['D', 'B'], ['C', 'F'], ['E', 'D']] };
      const A = adj(g, true); const col = {}; const eh = {}; let found = false;
      const show = (u) => V.graph(g, { hl: Object.fromEntries(g.nodes.map(n => [n.id, n.id === u && col[u] === 'grey' ? 'active' : col[n.id] === 'grey' ? 'compare' : col[n.id] === 'black' ? 'done' : ''])), notes: Object.fromEntries(Object.entries(col).map(([k, v]) => [k, v])), ehl: Object.assign({}, eh) });
      S.concept('Does following arrows ever loop back?', '<p>In a directed graph, a cycle exists exactly when DFS finds an edge to a vertex that is still <b>on the current path</b> (grey). Black vertices are finished and safe.</p>', show(null), { line: 1 });
      (function dfs(u) {
        if (found) return;
        col[u] = 'grey';
        S.add(`Enter ${u}`, `<p>${u} turns grey: it is on the current path.</p>`, show(u), { line: 3 });
        for (const [v] of A[u]) {
          if (found) return;
          if (col[v] === 'grey') { eh[ek(u, v)] = 'bad'; found = true; S.done(`Back edge ${u} → ${v}`, `<p>${v} is grey — it is an ancestor of ${u} on the current path. Following ${u} → ${v} returns to it: a cycle (${v} → … → ${u} → ${v}).</p>`, show(u), { line: 5 }); return; }
          if (!col[v]) { eh[ek(u, v)] = 'path'; dfs(v); }
        }
        if (found) return;
        col[u] = 'black';
        S.add(`${u} finished`, `<p>All edges out of ${u} explored without trouble. ${u} turns black.</p>`, show(null), { line: 7 });
      })('A');
    }
  });

  add({
    slug: 'topological-sort', title: 'Topological Sort', blurb: "Order tasks so every prerequisite comes first (Kahn's algorithm).",
    time: 'O(V + E)', space: 'O(V)',
    code: ['indeg[v] = number of incoming edges', 'queue = all v with indeg 0', 'while queue:', '  u = queue.pop(); output u', '  for v in adj[u]:', '    indeg[v]--', '    if indeg[v] == 0: queue.push(v)', 'if output size < V: graph has a cycle'],
    build(S) {
      const g = { directed: true, nodes: [N('wake', 90, 60), N('shower', 260, 30), N('coffee', 260, 170), N('dress', 450, 50), N('eat', 450, 190), N('leave', 650, 110)], edges: [['wake', 'shower'], ['wake', 'coffee'], ['shower', 'dress'], ['coffee', 'eat'], ['dress', 'leave'], ['eat', 'leave'], ['shower', 'eat']] };
      g.nodes.forEach(n => { n.label = n.id[0].toUpperCase(); });
      const A = adj(g, true); const indeg = {}; g.nodes.forEach(n => { indeg[n.id] = 0; }); g.edges.forEach(([, b]) => indeg[b]++);
      const out = [], q = g.nodes.filter(n => !indeg[n.id]).map(n => n.id); const eh = {};
      const show = (u) => V.multi(V.graph(g, { hl: Object.fromEntries(g.nodes.map(n => [n.id, n.id === u ? 'active' : out.includes(n.id) ? 'done' : q.includes(n.id) ? 'compare' : ''])), notes: Object.fromEntries(g.nodes.map(n => [n.id, out.includes(n.id) ? n.id : `${n.id} · in ${indeg[n.id]}`])), ehl: Object.assign({}, eh) }), V.kv({ queue: q.join(', ') || '—', order: out.join(' → ') || '—' }));
      S.concept('Dependencies form a DAG', '<p>An arrow X → Y means "X before Y". A <b>topological order</b> lists every task after all of its prerequisites. Labels show each node\'s in-degree: unmet prerequisites.</p>', V.multi(V.graph(g, { notes: Object.fromEntries(g.nodes.map(n => [n.id, n.id])) })), { line: 1 });
      S.add('Start with tasks that have no prerequisites', '<p>Only "wake" has in-degree 0.</p>', show(null), { line: 2 });
      while (q.length) {
        const u = q.shift(); out.push(u); const freed = [];
        for (const [v] of A[u]) { indeg[v]--; eh[ek(u, v)] = 'dim'; if (!indeg[v]) { q.push(v); freed.push(v); } }
        S.add(`Do "${u}"`, `<p>Output it and cross off its outgoing edges.${freed.length ? ` ${freed.map(f => `"${f}"`).join(' and ')} now ha${freed.length > 1 ? 've' : 's'} no unmet prerequisites.` : ''}</p>`, show(u), { line: [4, 5, 6, 7] });
      }
      S.done('A valid order', `<p>${out.join(' → ')}. If a cycle existed, some vertices would never reach in-degree 0 and the output would be short — so Kahn's algorithm doubles as a cycle check.</p>`, show(null), { line: 8 });
    }
  });

  add({
    slug: 'strongly-connected-components', title: 'Strongly Connected Components', blurb: "Kosaraju's two-pass DFS.",
    time: 'O(V + E)', space: 'O(V)',
    code: ['1. DFS the graph; push each vertex when it finishes', '2. reverse every edge', '3. pop vertices in reverse finish order;', '   each DFS on the reversed graph = one SCC'],
    build(S) {
      const nodes = [N('1', 90, 60), N('2', 230, 30), N('3', 170, 180), N('4', 370, 110), N('5', 520, 40), N('6', 520, 190), N('7', 700, 110)];
      const edges = [['1', '2'], ['2', '3'], ['3', '1'], ['3', '4'], ['4', '5'], ['5', '6'], ['6', '4'], ['6', '7']];
      const g = { directed: true, nodes, edges }; const gr = { directed: true, nodes, edges: edges.map(([a, b]) => [b, a]) };
      S.concept('Mutually reachable groups', '<p>In a directed graph, an SCC is a maximal set where every vertex can reach every other. Collapsing each SCC to a single node always leaves a DAG.</p>', V.graph(g));
      const A = adj(g, true); const vis = new Set(); const fin = [];
      (function dfs(u) { vis.add(u); for (const [v] of A[u]) if (!vis.has(v)) dfs(v); fin.push(u); })('1');
      g.nodes.forEach(n => { if (!vis.has(n.id)) (function dfs(u) { vis.add(u); for (const [v] of A[u]) if (!vis.has(v)) dfs(v); fin.push(u); })(n.id); });
      S.add('Pass 1: record finish order', `<p>A normal DFS from 1. Vertices are listed as they finish: ${fin.join(', ')}. The last to finish (${fin[fin.length - 1]}) lies in a "source" component.</p>`, V.multi(V.graph(g, { notes: Object.fromEntries(fin.map((v, i) => [v, 'f' + (i + 1)])) }), V.kv({ 'finish order': fin.join(' ') })), { line: 1 });
      S.add('Pass 2: reverse every edge', '<p>Reversing edges keeps each SCC intact but stops a search from leaking into other components when we start in the right order.</p>', V.graph(gr, { ehl: Object.fromEntries(gr.edges.map(([a, b]) => [ek(a, b), 'compare'])) }), { line: 2 });
      const RA = adj(gr, true); const seen = new Set(); const comp = {}; let c = 0; const cls = ['active', 'done', 'path', 'compare'];
      for (const s of fin.slice().reverse()) {
        if (seen.has(s)) continue; c++; const mem = [];
        (function dfs(u) { seen.add(u); comp[u] = c; mem.push(u); for (const [v] of RA[u]) if (!seen.has(v)) dfs(v); })(s);
        S.add(`SCC ${c}: {${mem.sort().join(', ')}}`, `<p>Start from ${s}, the latest-finishing unassigned vertex. In the reversed graph it reaches exactly its own component.</p>`, V.graph(gr, { hl: Object.fromEntries(Object.entries(comp).map(([k, v]) => [k, cls[(v - 1) % 4]])) }), { line: [3, 4] });
      }
      S.done(`${c} components`, '<p>Two DFS passes plus one reversal: O(V + E). Tarjan\'s algorithm finds the same components in a single pass using low-link values.</p>', V.graph(g, { hl: Object.fromEntries(Object.entries(comp).map(([k, v]) => [k, cls[(v - 1) % 4]])), notes: comp }));
    }
  });

  add({
    slug: 'shortest-paths', title: 'Shortest Paths', blurb: "Dijkstra's algorithm for non-negative weights.",
    time: 'O((V + E) log V)', space: 'O(V)',
    code: ['dist[*] = ∞; dist[s] = 0; pq = {(0, s)}', 'while pq:', '  (d, u) = pq.popMin()', '  if u done: continue; mark u done', '  for (v, w) in adj[u]:', '    if d + w < dist[v]:', '      dist[v] = d + w; prev[v] = u', '      pq.push((dist[v], v))'],
    build(S) {
      const A = adj(G); const dist = {}; G.nodes.forEach(n => { dist[n.id] = Infinity; }); dist.A = 0; const done = new Set(); const prev = {};
      const notes = () => Object.fromEntries(Object.entries(dist).map(([k, v]) => [k, v === Infinity ? '∞' : v]));
      const treeE = () => Object.fromEntries(Object.entries(prev).map(([v, u]) => [ek(u, v), 'done']));
      S.concept('Cheapest route from A', '<p>Edges have travel costs. Dijkstra repeatedly <b>finalises</b> the unfinished vertex with the smallest known distance, then tries to improve its neighbours through it.</p>', V.graph(G, { notes: notes(), hl: { A: 'active' } }), { line: 1 });
      while (done.size < G.nodes.length) {
        let u = null; for (const n of G.nodes) if (!done.has(n.id) && (u == null || dist[n.id] < dist[u])) u = n.id;
        done.add(u); const imp = []; const eh = treeE();
        for (const [v, w] of A[u]) if (!done.has(v)) { eh[ek(u, v)] = eh[ek(u, v)] || 'compare'; if (dist[u] + w < dist[v]) { imp.push(`${v}: ${dist[v] === Infinity ? '∞' : dist[v]} → ${dist[u] + w}`); dist[v] = dist[u] + w; prev[v] = u; } }
        const eh2 = Object.assign(treeE(), Object.fromEntries(Object.entries(eh).filter(([, c]) => c === 'compare')));
        S.add(`Finalise ${u} (${dist[u]})`, `<p>${u} has the smallest tentative distance, so no cheaper route to it can exist. ${imp.length ? 'Relax its edges: ' + imp.join(', ') + '.' : 'No neighbour improves.'}</p>`, V.graph(G, { notes: notes(), hl: Object.fromEntries(G.nodes.map(n => [n.id, n.id === u ? 'active' : done.has(n.id) ? 'done' : ''])), ehl: eh2 }), { line: imp.length ? [3, 4, 5, 6, 7, 8] : [3, 4, 5] });
      }
      let path = ['G']; while (prev[path[0]]) path.unshift(prev[path[0]]);
      const pe = {}; for (let i = 0; i + 1 < path.length; i++) pe[ek(path[i], path[i + 1])] = 'path';
      S.done(`A → G costs ${dist.G}`, `<p>Following prev pointers back from G gives ${path.join(' → ')}. Note A → B directly costs 4, but A → C → B costs only 3. With a binary heap the whole run is O((V + E) log V). Negative edges break the "finalised" guarantee — see Bellman–Ford.</p>`, V.graph(G, { notes: notes(), hl: V.hl(path, 'path'), ehl: pe }));
    }
  });

  add({
    slug: 'bellman-ford', title: 'Bellman–Ford', blurb: 'Relax every edge, V−1 times. Handles negative weights.',
    time: 'O(V·E)', space: 'O(V)',
    code: ['dist[*] = ∞; dist[s] = 0', 'repeat V-1 times:', '  for each edge (u, v, w):', '    if dist[u] + w < dist[v]: dist[v] = dist[u] + w', '  stop early if nothing changed', 'one more pass: any improvement ⇒ negative cycle'],
    build(S) {
      const g = { directed: true, nodes: [N('S', 90, 110), N('A', 290, 40), N('B', 290, 190), N('C', 490, 40), N('D', 670, 120)], edges: [['A', 'C', 3], ['A', 'D', 7], ['C', 'D', 1], ['B', 'A', -2], ['B', 'C', 6], ['S', 'A', 5], ['S', 'B', 2]] };
      const dist = { S: 0, A: Infinity, B: Infinity, C: Infinity, D: Infinity };
      const notes = () => Object.fromEntries(Object.entries(dist).map(([k, v]) => [k, v === Infinity ? '∞' : v]));
      S.concept('A negative edge', '<p>B → A costs −2. Dijkstra could finalise A too early at 5. Bellman–Ford makes no early commitments: it simply relaxes <b>every</b> edge, round after round.</p>', V.graph(g, { notes: notes(), ehl: { 'B-A': 'bad' } }), { line: 1 });
      for (let round = 1; round < g.nodes.length; round++) {
        const ch = []; const eh = {};
        for (const [u, v, w] of g.edges) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; ch.push(`${v} = ${dist[v]}`); eh[ek(u, v)] = 'active'; }
        S.add(`Round ${round}`, ch.length ? `<p>Edges are always scanned in the same order (A→C, A→D, C→D, B→A, B→C, S→A, S→B). Improved: ${ch.join(', ')}.</p>` : '<p>No distance changed, so they are final. Stop early.</p>', V.graph(g, { notes: notes(), ehl: eh, hl: Object.fromEntries(ch.map(c => [c[0], 'active'])) }), { line: ch.length ? [2, 3, 4] : 5 });
        if (!ch.length) break;
      }
      S.done('Shortest distances found', `<p>A = 0 via S → B → A, which uses the negative edge. Each round extends correct paths by one edge, so V − 1 rounds always suffice. If a V-th round still improves something, a <b>negative cycle</b> exists and "shortest" is undefined.</p>`, V.graph(g, { notes: notes(), hl: V.hl(['S', 'A', 'B', 'C', 'D'], 'done') }), { line: 6 });
    }
  });

  add({
    slug: 'floyd-warshall', title: 'Floyd–Warshall', blurb: 'All-pairs shortest paths with a 3-loop DP.',
    time: 'O(V³)', space: 'O(V²)',
    code: ['D = weight matrix (∞ if no edge, 0 on diagonal)', 'for k in V:            // allow k as a stopover', '  for i in V:', '    for j in V:', '      D[i][j] = min(D[i][j], D[i][k] + D[k][j])'],
    build(S) {
      const ids = ['1', '2', '3', '4'];
      const g = { directed: true, nodes: [N('1', 150, 50), N('2', 400, 30), N('3', 400, 190), N('4', 650, 110)], edges: [['1', '2', 3], ['2', '3', 2], ['1', '3', 8], ['3', '4', 1], ['4', '1', 2], ['2', '4', 7]] };
      const I = 1e9; const D = ids.map((a, i) => ids.map((b, j) => (i === j ? 0 : I)));
      g.edges.forEach(([a, b, w]) => { D[ids.indexOf(a)][ids.indexOf(b)] = w; });
      const fmt = () => D.map(r => r.map(x => (x >= I ? '∞' : x)));
      S.concept('Every pair at once', '<p>Start with direct edge weights. Then, for each vertex k in turn, ask: does going <b>through k</b> shorten any i → j route?</p>', V.multi(V.graph(g), V.grid(fmt(), { rowHeads: ids, colHeads: ids })), { line: 1 });
      for (let k = 0; k < ids.length; k++) {
        const hl = {}; const ch = [];
        for (let i = 0; i < 4; i++) { hl[i + ',' + k] = 'path'; hl[k + ',' + i] = 'path'; }
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (D[i][k] + D[k][j] < D[i][j]) { D[i][j] = D[i][k] + D[k][j]; hl[i + ',' + j] = 'active'; ch.push(`${ids[i]}→${ids[j]} = ${D[i][j]}`); }
        S.add(`Allow stopover ${ids[k]}`, `<p>Row and column ${ids[k]} (purple) supply the detours. ${ch.length ? 'Improved: ' + ch.join(', ') + '.' : 'Nothing improves.'}</p>`, V.multi(V.graph(g, { hl: { [ids[k]]: 'path' } }), V.grid(fmt(), { rowHeads: ids, colHeads: ids, hl, rowHl: k, colHl: k })), { line: [2, 3, 4, 5] });
      }
      S.done('Done after V rounds', '<p>Three nested loops: O(V³), tiny code, handles negative edges (a negative number on the diagonal reveals a negative cycle). Best for dense graphs with up to a few hundred vertices.</p>', V.grid(fmt(), { rowHeads: ids, colHeads: ids, hl: Object.fromEntries(ids.flatMap((_, i) => ids.map((_, j) => [i + ',' + j, 'done']))) }));
    }
  });

  add({
    slug: 'union-find', title: 'Union-Find', blurb: 'Disjoint sets with near-constant union and find.',
    time: 'O(α(n)) ≈ O(1)', space: 'O(n)',
    code: ['find(x):', '  if parent[x] != x: parent[x] = find(parent[x])  // compress', '  return parent[x]', '', 'union(a, b):', '  ra, rb = find(a), find(b)', '  if ra == rb: return', '  attach smaller tree under larger; update size'],
    build(S) {
      const n = 8; const p = [...Array(n).keys()]; const sz = Array(n).fill(1);
      const forest = (hl) => { const kids = i => p.map((q, j) => (q === i && j !== i ? j : -1)).filter(j => j >= 0); const mk = i => ({ label: String(i), c: hl[i] || '', children: kids(i).map(mk) }); return { label: 'sets', c: 'muted', children: p.map((q, i) => (q === i ? i : -1)).filter(i => i >= 0).map(i => Object.assign(mk(i), { ec: 'dim' })) }; };
      const show = (hl) => V.multi(V.tree(forest(hl)), V.arr(p, { label: 'parent', hl }));
      const find = x => { while (p[x] !== x) x = p[x]; return x; };
      S.concept('Everyone starts alone', '<p>Each element points to a <b>parent</b>; a root points to itself and names its set. Initially there are 8 one-element sets.</p>', show({}));
      for (const [a, b] of [[0, 1], [2, 3], [4, 5], [1, 3], [6, 7], [5, 7], [3, 7]]) {
        const ra = find(a), rb = find(b);
        let [big, small] = sz[ra] >= sz[rb] ? [ra, rb] : [rb, ra];
        p[small] = big; sz[big] += sz[small];
        S.add(`union(${a}, ${b})`, `<p>Roots are ${ra} and ${rb}. Hang the smaller tree (root ${small}) under the larger (root ${big}). Union by size keeps trees shallow.</p>`, show({ [small]: 'active', [big]: 'done' }), { line: [5, 6, 7, 8] });
      }
      const x = 6; const path = []; let y = x; while (p[y] !== y) { path.push(y); y = p[y]; }
      S.add(`find(${x}): walk to the root`, `<p>${path.concat(y).join(' → ')}. The root ${y} names the set.</p>`, show(V.merge(V.hl(path, 'compare'), { [y]: 'done' })), { line: [1, 2, 3] });
      path.forEach(q => { p[q] = y; });
      S.done('Path compression', `<p>On the way back, every node on that path is re-pointed straight at the root. With union by size + compression, a sequence of operations costs almost O(1) each (inverse Ackermann).</p>`, show(V.merge(V.hl(path, 'active'), { [y]: 'done' })), { line: 2 });
    }
  });

  add({
    slug: 'minimum-spanning-trees', title: 'Minimum Spanning Trees', blurb: "Kruskal: cheapest edges first, skip cycles.",
    time: 'O(E log E)', space: 'O(V)',
    code: ['sort edges by weight', 'for (u, v, w) in edges:', '  if find(u) != find(v):     // different trees', '    take edge; union(u, v)', '  else: skip (would form a cycle)', 'stop after V-1 edges'],
    build(S) {
      const edges = G.edges.slice().sort((x, y) => x[2] - y[2]); const p = {}; G.nodes.forEach(n => { p[n.id] = n.id; });
      const find = x => (p[x] === x ? x : (p[x] = find(p[x])));
      const eh = {}; let total = 0, taken = 0;
      S.concept('Connect everything as cheaply as possible', '<p>A <b>spanning tree</b> links all V vertices with V − 1 edges and no cycles. The minimum one has the smallest total weight. Kruskal\'s greedy idea: always take the cheapest edge that does not create a cycle.</p>', V.multi(V.graph(G), V.kv({ 'sorted edges': edges.map(e => `${e[0]}${e[1]}:${e[2]}`).join(' ') })), { line: 1 });
      for (const [u, v, w] of edges) {
        if (taken === G.nodes.length - 1) break;
        const ok = find(u) !== find(v);
        if (ok) { p[find(u)] = find(v); eh[ek(u, v)] = 'done'; total += w; taken++; }
        else eh[ek(u, v)] = 'bad';
        S.add(`${ok ? 'Take' : 'Skip'} ${u}–${v} (${w})`, ok ? `<p>${u} and ${v} are in different trees, so this edge joins them. Total = ${total}.</p>` : `<p>${u} and ${v} are already connected; adding this edge would close a cycle.</p>`, V.multi(V.graph(G, { ehl: Object.assign({}, eh), hl: { [u]: ok ? 'active' : 'bad', [v]: ok ? 'active' : 'bad' } }), V.kv({ 'edges taken': taken, total })), { line: ok ? [3, 4] : 5 });
        if (!ok) delete eh[ek(u, v)];
      }
      S.done(`MST weight ${total}`, '<p>Sorting dominates: O(E log E). Union-Find makes each cycle check nearly O(1). Remaining heavier edges never need to be looked at.</p>', V.graph(G, { ehl: eh, hl: Object.fromEntries(G.nodes.map(n => [n.id, 'done'])) }), { line: 6 });
    }
  });

  add({
    slug: 'prims-algorithm', title: 'Prim’s Algorithm', blurb: 'Grow one tree by its cheapest outgoing edge.',
    time: 'O(E log V)', space: 'O(V)',
    code: ['inTree = {start}', 'pq = edges leaving start', 'while tree has < V vertices:', '  (w, u, v) = pq.popMin()', '  if v in inTree: continue', '  add v and edge u–v to the tree', '  push all edges leaving v'],
    build(S) {
      const A = adj(G); const inT = new Set(['A']); const eh = {}; let total = 0;
      S.concept('Grow outward from one vertex', '<p>Prim keeps a single tree. At every step it looks at all edges crossing from the tree to the outside and takes the <b>cheapest</b>.</p>', V.graph(G, { hl: { A: 'done' } }), { line: [1, 2] });
      while (inT.size < G.nodes.length) {
        let best = null; const cross = {};
        for (const u of inT) for (const [v, w] of A[u]) if (!inT.has(v)) { cross[ek(u, v)] = 'compare'; if (!best || w < best[2]) best = [u, v, w]; }
        const [u, v, w] = best; inT.add(v); total += w;
        S.add(`Add ${v} via ${u}–${v} (${w})`, `<p>Orange edges cross the boundary; ${u}–${v} is the cheapest of them. Tree weight ${total}.</p>`, V.graph(G, { hl: Object.fromEntries([...inT].map(x => [x, x === v ? 'active' : 'done'])), ehl: Object.assign({}, cross, eh, { [ek(u, v)]: 'active' }) }), { line: [3, 4, 5, 6, 7] });
        eh[ek(u, v)] = 'done';
      }
      S.done(`Same total: ${total}`, '<p>Prim and Kruskal produce trees of equal weight. Prim with a heap suits dense graphs and adjacency lists; Kruskal suits edge lists.</p>', V.graph(G, { ehl: eh, hl: Object.fromEntries(G.nodes.map(n => [n.id, 'done'])) }));
    }
  });
})();
