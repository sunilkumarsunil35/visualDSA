/* visualDSA — SVG renderers. Every visual state is a plain object {type, ...}
   and render(viz) turns it into an SVG string. No dependencies. */
(function () {
  const W = 800;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sc = k => (k ? ' s-' + k : '');
  const T = (x, y, t, c = '', extra = '') => `<text x="${x}" y="${y}" class="${c}" ${extra}>${esc(t)}</text>`;
  const STATES = ['', 'active', 'compare', 'done', 'path', 'bad', 'dim', 'muted'];

  function arrow(x1, y1, x2, y2, c = '') {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="edge${sc(c)}" marker-end="url(#ah${c ? '-' + c : ''})"/>`;
  }
  function caption(v, y) {
    return v.caption ? { s: T(W / 2, y + 16, v.caption, 'cap'), h: 30 } : { s: '', h: 0 };
  }
  function wrap(text, max) {
    const words = String(text).split(' '); const lines = []; let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > max) { if (cur) lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
    if (cur) lines.push(cur); return lines;
  }
  function pointerLabels(ptrs, n) {
    const by = {};
    for (const [name, idx] of Object.entries(ptrs || {})) {
      if (idx == null || idx < 0 || idx >= n) continue;
      (by[idx] = by[idx] || []).push(name);
    }
    return by;
  }

  const R = {};

  /* ---------- array: cells with indices, pointers, window ---------- */
  R.array = function (v, y0) {
    const vals = v.values, n = vals.length, cols = v.cols || n;
    const gap = v.gap != null ? v.gap : 6;
    const size = v.size || Math.max(22, Math.min(58, Math.floor((W - 40) / Math.max(cols, 1)) - gap));
    const tot = cols * size + (cols - 1) * gap, x0 = (W - tot) / 2, off = v.offset || 0;
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const by = pointerLabels(v.pointers, n);
    const maxStack = Math.max(0, ...Object.values(by).map(a => a.length));
    const cy = y + (maxStack ? 20 * maxStack + 16 : 4);
    const cx = i => x0 + (i + off) * (size + gap) + size / 2;
    for (const [idx, names] of Object.entries(by)) {
      const x = cx(+idx);
      names.forEach((nm, k) => { s += T(x, cy - 18 - 20 * (names.length - 1 - k), nm, 'ptr'); });
      s += arrow(x, cy - 14, x, cy - 3, 'ptr');
    }
    if (v.window) {
      const [l, r] = v.window;
      if (l <= r && l >= 0 && r < n) s += `<rect x="${cx(l) - size / 2 - 5}" y="${cy - 5}" width="${(r - l) * (size + gap) + size + 10}" height="${size + 10}" rx="11" class="win"/>`;
    }
    const fs = size >= 40 ? 18 : size >= 30 ? 14 : 12;
    for (let i = 0; i < n; i++) {
      let st = v.hl && v.hl[i];
      if (!st && v.range && (i < v.range[0] || i > v.range[1])) st = 'dim';
      const x = cx(i) - size / 2;
      const empty = vals[i] === null || vals[i] === undefined || vals[i] === '';
      s += `<rect x="${x}" y="${cy}" width="${size}" height="${size}" rx="${Math.min(10, size / 4)}" class="cell${sc(st)}${empty && !st ? ' empty' : ''}"/>`;
      if (!empty) s += T(cx(i), cy + size / 2 + fs * 0.36, vals[i], 'val', `font-size="${fs}"`);
      if (!v.noIdx) s += T(cx(i), cy + size + 15, v.idxLabels ? v.idxLabels[i] : i, 'idx');
    }
    if (v.label) s += T(x0 + off * (size + gap) - 10, cy + size / 2 + 5, v.label, 'lbl', 'text-anchor="end"');
    return { s, h: cy - y0 + size + (v.noIdx ? 8 : 24) };
  };

  /* ---------- bars: for sorting ---------- */
  R.bars = function (v, y0) {
    const vals = v.values, n = vals.length, maxV = v.max || Math.max(...vals, 1);
    const gap = 6, bw = Math.min(54, (W - 60) / n - gap), tot = n * bw + (n - 1) * gap, x0 = (W - tot) / 2;
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const H = v.height || 190, base = y + H + 18;
    for (let i = 0; i < n; i++) {
      let st = v.hl && v.hl[i];
      if (!st && v.range && (i < v.range[0] || i > v.range[1])) st = 'dim';
      const h = Math.max(4, (vals[i] / maxV) * H), x = x0 + i * (bw + gap);
      s += `<rect x="${x}" y="${base - h}" width="${bw}" height="${h}" rx="5" class="cell${sc(st)}"/>`;
      s += T(x + bw / 2, base - h - 6, vals[i], 'val small');
      s += T(x + bw / 2, base + 15, i, 'idx');
    }
    const by = pointerLabels(v.pointers, n);
    for (const [idx, names] of Object.entries(by)) s += T(x0 + idx * (bw + gap) + bw / 2, base + 33, names.join(' '), 'ptr');
    return { s, h: base - y0 + (Object.keys(by).length ? 42 : 24) };
  };

  /* ---------- linked list ---------- */
  R.list = function (v, y0) {
    const vals = v.values, n = vals.length;
    const bw = n > 7 ? 58 : 72, bh = 42, gap = v.doubly ? 46 : 40;
    const tot = n * bw + (n - 1) * gap, x0 = (W - tot) / 2;
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const by = pointerLabels(v.pointers, n);
    const maxStack = Math.max(0, ...Object.values(by).map(a => a.length));
    const top = y + (maxStack ? 20 * maxStack + 16 : 6);
    const X = i => x0 + i * (bw + gap);
    for (const [idx, names] of Object.entries(by)) {
      const x = X(+idx) + bw / 2;
      names.forEach((nm, k) => { s += T(x, top - 18 - 20 * (names.length - 1 - k), nm, 'ptr'); });
      s += arrow(x, top - 14, x, top - 3, 'ptr');
    }
    const links = v.links || vals.map((_, i) => (i < n - 1 ? i + 1 : null));
    const lc = v.linkHl || {};
    let below = 0;
    links.forEach((t, i) => {
      const my = top + bh / 2 - (v.doubly ? 7 : 0);
      if (t === null || t === undefined) {
        if (!v.hideNull) s += T(X(i) + bw - 9, my + 5, '∅', 'nul');
        return;
      }
      if (t === i + 1) s += arrow(X(i) + bw - 2, my, X(t) - 2, my, lc[i]);
      else if (t < i || t > i + 1) {
        below = 1;
        const x1 = X(i) + bw / 2 + 10, x2 = X(t) + bw / 2 - 10, yb = top + bh + 34;
        s += `<path d="M${x1} ${top + bh} C ${x1} ${yb}, ${x2} ${yb}, ${x2} ${top + bh + 2}" class="edge${sc(lc[i])}" fill="none" marker-end="url(#ah${lc[i] ? '-' + lc[i] : ''})"/>`;
      }
    });
    if (v.doubly) for (let i = 1; i < n; i++) {
      const my = top + bh / 2 + 8;
      s += arrow(X(i) + 2, my, X(i - 1) + bw + 2, my, 'muted');
    }
    for (let i = 0; i < n; i++) {
      const st = v.hl && v.hl[i];
      s += `<rect x="${X(i)}" y="${top}" width="${bw}" height="${bh}" rx="9" class="cell${sc(st)}"/>`;
      s += `<line x1="${X(i) + bw - 18}" y1="${top + 6}" x2="${X(i) + bw - 18}" y2="${top + bh - 6}" class="divider"/>`;
      s += T(X(i) + (bw - 18) / 2, top + bh / 2 + 6, vals[i], 'val', 'font-size="16"');
      if (v.notes && v.notes[i] != null) s += T(X(i) + bw / 2, top + bh + 16 + (below ? 34 : 0), v.notes[i], 'idx');
    }
    return { s, h: top - y0 + bh + (below ? 44 : 14) + (v.notes ? 18 : 0) };
  };

  /* ---------- binary tree from heap-indexed sparse array ---------- */
  R.btree = function (v, y0) {
    const vals = v.vals; let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const order = [], depth = {};
    (function ino(i, d) { if (i >= vals.length || vals[i] == null) return; depth[i] = d; ino(2 * i + 1, d + 1); order.push(i); ino(2 * i + 2, d + 1); })(0, 0);
    if (!order.length) return { s: s + T(W / 2, y + 30, '(empty tree)', 'idx'), h: cap.h + 50 };
    const n = order.length, sp = Math.min(70, (W - 60) / n), x0 = (W - (n - 1) * sp) / 2;
    const maxD = Math.max(...Object.values(depth)), lh = maxD > 3 ? 58 : 68;
    const pos = {}; order.forEach((i, k) => { pos[i] = [x0 + k * sp, y + 28 + depth[i] * lh]; });
    const r = n > 12 ? 16 : 20;
    for (const i of order) if (i > 0) {
      const p = (i - 1) >> 1; if (!pos[p]) continue;
      s += `<line x1="${pos[p][0]}" y1="${pos[p][1]}" x2="${pos[i][0]}" y2="${pos[i][1]}" class="edge${sc(v.ehl && v.ehl[i])}"/>`;
    }
    for (const i of order) {
      const [x, yy] = pos[i];
      s += `<circle cx="${x}" cy="${yy}" r="${r}" class="node${sc(v.hl && v.hl[i])}"/>`;
      s += T(x, yy + 5, vals[i], 'val', `font-size="${r > 16 ? 15 : 12}"`);
      if (v.notes && v.notes[i] != null) s += T(x, yy + r + 14, v.notes[i], 'note');
      if (v.pointers) for (const [nm, idx] of Object.entries(v.pointers)) if (idx === i) s += T(x, yy - r - 7, nm, 'ptr');
    }
    return { s, h: cap.h + 28 + maxD * lh + r + (v.notes ? 26 : 12) };
  };

  /* ---------- n-ary tree {label, c, children, note, ec} ---------- */
  R.tree = function (v, y0) {
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    let leaf = 0, maxD = 0; const nodes = [];
    (function lay(nd, d) {
      maxD = Math.max(maxD, d); nd._d = d;
      const kids = (nd.children || []).filter(Boolean);
      if (!kids.length) nd._x = leaf++;
      else { kids.forEach(k => lay(k, d + 1)); nd._x = (kids[0]._x + kids[kids.length - 1]._x) / 2; }
      nodes.push(nd);
    })(v.root, 0);
    const lw = Math.max(1, leaf - 1);
    const maxLabel = Math.max(...nodes.map(n => String(n.label).length));
    const bw = Math.max(34, Math.min(130, maxLabel * 8 + 16));
    const sp = Math.min(bw + 14, (W - bw - 20) / lw), x0 = (W - (leaf - 1) * sp) / 2;
    const lh = v.levelH || (maxD > 4 ? 52 : 62);
    const P = nd => [x0 + nd._x * sp, y + 22 + nd._d * lh];
    for (const nd of nodes) for (const k of (nd.children || []).filter(Boolean)) {
      const [a, b] = P(nd), [c, d] = P(k);
      s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="edge${sc(k.ec)}"/>`;
      if (k.elabel != null) s += T((a + c) / 2 + (c < a ? -8 : 8), (b + d) / 2 + 2, k.elabel, 'note');
    }
    for (const nd of nodes) {
      const [x, yy] = P(nd);
      s += `<rect x="${x - bw / 2}" y="${yy - 15}" width="${bw}" height="30" rx="15" class="node${sc(nd.c)}"/>`;
      s += T(x, yy + 5, nd.label, 'val', 'font-size="13"');
      if (nd.note != null) s += T(x, yy + 29, nd.note, 'note');
    }
    return { s, h: cap.h + 22 + maxD * lh + 38 };
  };

  /* ---------- graph ---------- */
  R.graph = function (v, y0) {
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const pos = {}; let maxY = 0;
    for (const nd of v.nodes) { pos[nd.id] = [nd.x, y + nd.y]; maxY = Math.max(maxY, nd.y); }
    const r = 20, eh = v.ehl || {}, nh = v.hl || {};
    const key = (a, b) => (eh[a + '-' + b] !== undefined ? a + '-' + b : !v.directed && eh[b + '-' + a] !== undefined ? b + '-' + a : null);
    for (const e of v.edges) {
      const [a, b, w] = e; const [x1, y1] = pos[a], [x2, y2] = pos[b];
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
      const k = key(a, b), st = k ? eh[k] : '';
      const bend = e[3] || 0;
      if (bend) {
        const mx = (x1 + x2) / 2 - dy / L * bend, my = (y1 + y2) / 2 + dx / L * bend;
        const ex = x2 - (x2 - mx) / Math.hypot(x2 - mx, y2 - my) * (r + 3), ey = y2 - (y2 - my) / Math.hypot(x2 - mx, y2 - my) * (r + 3);
        s += `<path d="M${x1} ${y1} Q ${mx} ${my} ${ex} ${ey}" fill="none" class="edge${sc(st)}" ${v.directed ? `marker-end="url(#ah${st ? '-' + st : ''})"` : ''}/>`;
        if (w != null) s += `<g><rect x="${mx - 13}" y="${my - 10}" width="26" height="18" rx="5" class="wbg"/>${T(mx, my + 4, w, 'w')}</g>`;
        continue;
      }
      const sx = x1 + dx / L * r, sy = y1 + dy / L * r, ex = x2 - dx / L * (r + (v.directed ? 3 : 0)), ey = y2 - dy / L * (r + (v.directed ? 3 : 0));
      s += `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" class="edge${sc(st)}" ${v.directed ? `marker-end="url(#ah${st ? '-' + st : ''})"` : ''}/>`;
      if (w != null) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; s += `<rect x="${mx - 13}" y="${my - 10}" width="26" height="18" rx="5" class="wbg"/>${T(mx, my + 4, w, 'w')}`; }
    }
    for (const nd of v.nodes) {
      const [x, yy] = pos[nd.id];
      s += `<circle cx="${x}" cy="${yy}" r="${r}" class="node${sc(nh[nd.id])}"/>`;
      s += T(x, yy + 5, nd.label != null ? nd.label : nd.id, 'val', 'font-size="15"');
      if (v.notes && v.notes[nd.id] != null) s += T(x, yy - r - 7, v.notes[nd.id], 'gnote');
    }
    return { s, h: cap.h + maxY + 34 };
  };

  /* ---------- grid / table ---------- */
  R.grid = function (v, y0) {
    const rows = v.cells.length, cols = Math.max(...v.cells.map(r => r.length));
    const hasRH = !!v.rowHeads, hasCH = !!v.colHeads;
    const cs = v.size || Math.max(24, Math.min(50, Math.floor((W - 80) / (cols + (hasRH ? 1 : 0))), Math.floor(330 / (rows + (hasCH ? 1 : 0)))));
    const tot = (cols + (hasRH ? 1 : 0)) * cs, x0 = (W - tot) / 2 + (hasRH ? cs : 0);
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const gy = y + (hasCH ? cs * 0.8 : 4);
    const fs = cs >= 40 ? 15 : 12;
    if (hasCH) v.colHeads.forEach((h, c) => { s += T(x0 + c * cs + cs / 2, gy - 8, h, 'idx' + (v.colHl === c ? ' hot' : '')); });
    if (hasRH) v.rowHeads.forEach((h, r) => { s += T(x0 - 10, gy + r * cs + cs / 2 + 5, h, 'idx' + (v.rowHl === r ? ' hot' : ''), 'text-anchor="end"'); });
    for (let r = 0; r < rows; r++) for (let c = 0; c < v.cells[r].length; c++) {
      const st = v.hl && v.hl[r + ',' + c];
      const val = v.cells[r][c];
      s += `<rect x="${x0 + c * cs + 1.5}" y="${gy + r * cs + 1.5}" width="${cs - 3}" height="${cs - 3}" rx="${v.square ? 2 : 6}" class="cell${sc(st)}${v.checker && (r + c) % 2 ? ' alt' : ''}"/>`;
      if (val !== null && val !== undefined && val !== '') s += T(x0 + c * cs + cs / 2, gy + r * cs + cs / 2 + fs * 0.36, val, 'val', `font-size="${String(val).length > 3 ? fs - 3 : fs}"`);
    }
    return { s, h: gy - y0 + rows * cs + 10 };
  };

  /* ---------- vertical stack ---------- */
  R.stack = function (v, y0) {
    const vals = v.values, cap0 = Math.max(v.capacity || 0, vals.length, 1);
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const ch = cap0 > 7 ? 28 : 34, w = v.width || 140, x = (v.x != null ? v.x : W / 2) - w / 2;
    const bottom = y + 10 + cap0 * ch;
    s += `<path d="M${x - 6} ${y + 4} V ${bottom + 6} H ${x + w + 6} V ${y + 4}" class="well" fill="none"/>`;
    vals.forEach((val, i) => {
      const yy = bottom - (i + 1) * ch;
      s += `<rect x="${x}" y="${yy + 2}" width="${w}" height="${ch - 4}" rx="6" class="cell${sc(v.hl && v.hl[i])}"/>`;
      s += T(x + w / 2, yy + ch / 2 + 5, val, 'val', 'font-size="14"');
    });
    if (vals.length) s += T(x + w + 18, bottom - vals.length * ch + ch / 2 + 5, '← top', 'ptr', 'text-anchor="start"');
    if (v.label) s += T(x + w / 2, bottom + 24, v.label, 'idx');
    return { s, h: bottom - y0 + (v.label ? 34 : 14) };
  };

  /* ---------- hash buckets with chains ---------- */
  R.buckets = function (v, y0) {
    const b = v.buckets, rh = b.length > 8 ? 34 : 42;
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const x0 = 190, bw = 44, cw = 66;
    b.forEach((chain, i) => {
      const yy = y + i * rh;
      s += T(x0 - 14, yy + rh / 2 + 4, i, 'idx', 'text-anchor="end"');
      s += `<rect x="${x0}" y="${yy + 3}" width="${bw}" height="${rh - 6}" rx="6" class="cell${sc(v.bhl && v.bhl[i])}${chain.length ? '' : ' empty'}"/>`;
      if (v.open) { if (chain.length) s += T(x0 + bw / 2, yy + rh / 2 + 5, chain[0], 'val', 'font-size="13"'); return; }
      chain.forEach((k, j) => {
        const x = x0 + bw + 30 + j * (cw + 30);
        s += arrow(x - 30 + (j ? 0 : 0), yy + rh / 2, x - 3, yy + rh / 2, '');
        s += `<rect x="${x}" y="${yy + 4}" width="${cw}" height="${rh - 8}" rx="6" class="cell${sc(v.hl && v.hl[i + ',' + j])}"/>`;
        s += T(x + cw / 2, yy + rh / 2 + 5, k, 'val', 'font-size="13"');
      });
    });
    return { s, h: cap.h + b.length * rh + 8 };
  };

  /* ---------- key/value chips ---------- */
  R.kv = function (v, y0) {
    const items = v.items.filter(Boolean); let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const widths = items.map(([k, val]) => Math.max(70, (String(k).length + String(val).length) * 8.4 + 34));
    const rows = []; let cur = [], cw = 0;
    items.forEach((it, i) => { if (cw + widths[i] > W - 40 && cur.length) { rows.push(cur); cur = []; cw = 0; } cur.push(i); cw += widths[i] + 10; });
    if (cur.length) rows.push(cur);
    rows.forEach((row, ri) => {
      const tot = row.reduce((a, i) => a + widths[i] + 10, -10); let x = (W - tot) / 2; const yy = y + ri * 40;
      row.forEach(i => {
        const [k, val, st] = items[i];
        s += `<rect x="${x}" y="${yy}" width="${widths[i]}" height="32" rx="16" class="chip${sc(st)}"/>`;
        s += `<text x="${x + widths[i] / 2}" y="${yy + 21}" class="chipt"><tspan class="k">${esc(k)}</tspan>${String(val) !== '' ? ' = ' : ''}<tspan class="v">${esc(val)}</tspan></text>`;
        x += widths[i] + 10;
      });
    });
    return { s, h: cap.h + rows.length * 40 + 4 };
  };

  /* ---------- cards: concept boxes ---------- */
  R.cards = function (v, y0) {
    const items = v.items, cols = v.cols || Math.min(3, items.length);
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const gap = 14, cw = (W - 40 - gap * (cols - 1)) / cols, chars = Math.floor(cw / 7.4);
    const rowsN = Math.ceil(items.length / cols);
    let yy = y;
    for (let r = 0; r < rowsN; r++) {
      const row = items.slice(r * cols, r * cols + cols);
      const lines = row.map(it => wrap(it.b || '', chars));
      const ch = 48 + Math.max(...lines.map(l => l.length)) * 18;
      row.forEach((it, k) => {
        const x = 20 + k * (cw + gap);
        s += `<rect x="${x}" y="${yy}" width="${cw}" height="${ch}" rx="12" class="card${sc(it.c)}"/>`;
        s += T(x + 14, yy + 26, it.h, 'cardh', 'text-anchor="start"');
        lines[k].forEach((ln, j) => { s += T(x + 14, yy + 50 + j * 18, ln, 'cardb', 'text-anchor="start"'); });
      });
      yy += ch + gap;
    }
    return { s, h: yy - y0 };
  };

  /* ---------- bits rows ---------- */
  R.bits = function (v, y0) {
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const n = Math.max(...v.rows.map(r => r.bits.length)), cs = Math.min(40, (W - 300) / n), x0 = 200;
    if (v.showPos !== false) for (let i = 0; i < n; i++) s += T(x0 + i * cs + cs / 2, y + 12, n - 1 - i, 'idx');
    const top = y + (v.showPos !== false ? 20 : 0);
    v.rows.forEach((row, r) => {
      const yy = top + r * (cs + 10);
      if (row.op) s += T(x0 - 120, yy + cs / 2 + 5, row.op, 'ptr');
      s += T(x0 - 14, yy + cs / 2 + 5, row.label, 'lbl', 'text-anchor="end"');
      const b = row.bits.padStart(n, ' ');
      for (let i = 0; i < n; i++) {
        if (b[i] === ' ') continue;
        const st = (row.hl && row.hl[n - 1 - i]) || (b[i] === '1' ? 'on' : '');
        s += `<rect x="${x0 + i * cs + 1.5}" y="${yy}" width="${cs - 3}" height="${cs}" rx="6" class="cell${sc(st)}"/>`;
        s += T(x0 + i * cs + cs / 2, yy + cs / 2 + 5, b[i], 'val', 'font-size="15"');
      }
      if (row.value != null) s += T(x0 + n * cs + 16, yy + cs / 2 + 5, row.value, 'lbl', 'text-anchor="start"');
      if (row.line) s += `<line x1="${x0 - 4}" y1="${yy - 6}" x2="${x0 + n * cs + 4}" y2="${yy - 6}" class="rule"/>`;
    });
    return { s, h: top - y0 + v.rows.length * (cs + 10) + 4 };
  };

  /* ---------- interval bars on a number line ---------- */
  R.intervals = function (v, y0) {
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const max = v.max || Math.max(...v.items.map(i => i.e)), min = v.min || 0;
    const x0 = 110, x1 = W - 40, X = t => x0 + (t - min) / (max - min) * (x1 - x0);
    const rh = v.items.length > 7 ? 26 : 32;
    v.items.forEach((it, i) => {
      const yy = y + 6 + i * rh;
      if (it.label != null) s += T(x0 - 12, yy + rh / 2 + 3, it.label, 'lbl', 'text-anchor="end"');
      s += `<rect x="${X(it.s)}" y="${yy + 3}" width="${Math.max(4, X(it.e) - X(it.s))}" height="${rh - 8}" rx="6" class="cell${sc(it.c)}"/>`;
      s += T((X(it.s) + X(it.e)) / 2, yy + rh / 2 + 3, `${it.s}–${it.e}`, 'val small');
    });
    const ay = y + 10 + v.items.length * rh;
    s += `<line x1="${x0}" y1="${ay}" x2="${x1}" y2="${ay}" class="rule"/>`;
    for (let t = min; t <= max; t++) s += T(X(t), ay + 16, t, 'idx');
    if (v.cursor != null) s += `<line x1="${X(v.cursor)}" y1="${y}" x2="${X(v.cursor)}" y2="${ay}" class="cursor"/>`;
    return { s, h: ay - y0 + 26 };
  };

  /* ---------- growth plot (Big-O) ---------- */
  R.plot = function (v, y0) {
    let s = '', y = y0; const cap = caption(v, y); s += cap.s; y += cap.h;
    const x0 = 90, x1 = 640, h = 230, base = y + h + 10, maxN = v.maxN, maxY = v.maxY;
    const X = n => x0 + n / maxN * (x1 - x0), Y = val => base - Math.min(val, maxY) / maxY * h;
    s += `<line x1="${x0}" y1="${base}" x2="${x1}" y2="${base}" class="rule"/><line x1="${x0}" y1="${base}" x2="${x0}" y2="${base - h}" class="rule"/>`;
    s += T((x0 + x1) / 2, base + 30, 'input size n →', 'idx'); s += T(x0 - 14, base - h - 8, 'steps', 'idx');
    const F = { '1': () => 1, log: n => Math.max(1, Math.log2(Math.max(n, 1))), n: n => n, nlogn: n => n * Math.max(1, Math.log2(Math.max(n, 1))), n2: n => n * n, exp: n => 2 ** n };
    for (const s0 of v.series) {
      const se = Object.assign({}, s0, { f: s0.f || F[s0.kind] });
      const pts = []; for (let k = 1; k <= 60; k++) { const n = k / 60 * maxN; pts.push(`${X(n).toFixed(1)},${Y(se.f(n)).toFixed(1)}`); }
      s += `<polyline points="${pts.join(' ')}" fill="none" class="curve${sc(se.c)}"/>`;
      const endN = Math.min(maxN, se.f(maxN) > maxY ? (function () { let lo = 0, hi = maxN; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; se.f(m) > maxY ? hi = m : lo = m; } return lo; })() : maxN);
      s += T(Math.min(X(endN) + 8, x1 + 6), Y(se.f(endN)) + 4, se.label, 'clabel' + sc(se.c), 'text-anchor="start"');
    }
    if (v.at != null) {
      s += `<line x1="${X(v.at)}" y1="${base}" x2="${X(v.at)}" y2="${base - h}" class="cursor"/>`;
      s += T(X(v.at), base + 16, 'n = ' + v.at, 'ptr');
    }
    return { s, h: base - y0 + 40 };
  };

  R.text = function (v, y0) {
    const lines = wrap(v.text, 80); let s = '';
    lines.forEach((l, i) => { s += T(W / 2, y0 + 20 + i * 22, l, v.c || 'cap'); });
    return { s, h: lines.length * 22 + 12 };
  };

  R.multi = function (v, y0) {
    let s = '', y = y0;
    for (const p of v.panels.filter(Boolean)) { const r = R[p.type](p, y); s += r.s; y += r.h + (v.gap != null ? v.gap : 16); }
    return { s, h: y - y0 };
  };
  R.row = function (v, y0) { // panels side by side: each panel {type, x, ...} rendered with width shift
    let s = '', maxH = 0; const n = v.panels.length;
    v.panels.forEach((p, i) => {
      const r = R[p.type](p, y0); const dx = (i - (n - 1) / 2) * (W / n);
      s += `<g transform="translate(${dx} 0)">${r.s}</g>`; maxH = Math.max(maxH, r.h);
    });
    return { s, h: maxH };
  };

  function defs() {
    return '<defs>' + STATES.concat(['ptr']).map(k =>
      `<marker id="ah${k ? '-' + k : ''}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="mk${sc(k)}"/></marker>`).join('') + '</defs>';
  }

  window.VizRender = function (viz) {
    const r = R[viz.type](viz, 14);
    const h = Math.max(240, r.h + 24), dy = Math.max(0, (h - r.h - 24) / 2);
    return `<svg viewBox="0 0 ${W} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">${defs()}<g transform="translate(0 ${dy})">${r.s}</g></svg>`;
  };
})();
