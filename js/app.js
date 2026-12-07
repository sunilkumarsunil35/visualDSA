/* visualDSA — app shell: sidebar, routing (?lesson=slug&step=n), step player. */
(function () {
  const C = window.COURSE, L = C.lessons;
  const $ = s => document.querySelector(s);
  const main = $('#main'), nav = $('#chapters');
  const cache = {};
  let cur = null, stepIdx = 0, timer = null;

  const store = {
    get() { try { return JSON.parse(localStorage.getItem('vdsa-progress') || '{}'); } catch (e) { return {}; } },
    set(p) { try { localStorage.setItem('vdsa-progress', JSON.stringify(p)); } catch (e) { } }
  };
  let progress = store.get();

  function stepsOf(lesson) {
    if (!cache[lesson.slug]) {
      const S = Steps();
      try { lesson.build(S); } catch (e) { console.error(lesson.slug, e); S.add('Error', 'This lesson failed to build: ' + e.message, V.text('error')); }
      cache[lesson.slug] = S.steps;
    }
    return cache[lesson.slug];
  }

  /* ---------- sidebar ---------- */
  function renderNav(filter = '') {
    const f = filter.trim().toLowerCase();
    let html = '', n = 0;
    C.chapters.forEach((name, ci) => {
      const ls = L.filter(l => l.ch === ci + 1 && (!f || (l.title + ' ' + (l.blurb || '') + ' ' + name).toLowerCase().includes(f)));
      if (!ls.length) return;
      const done = ls.filter(l => progress[l.slug]).length;
      const open = f || (cur && cur.ch === ci + 1);
      html += `<details ${open ? 'open' : ''}><summary><span class="chn">${String(ci + 1).padStart(2, '0')}</span> ${name}<span class="cnt">${done}/${ls.length}</span></summary><ul>`;
      for (const l of ls) {
        n++;
        html += `<li><a href="?lesson=${l.slug}&step=1" data-slug="${l.slug}" class="${cur && cur.slug === l.slug ? 'on' : ''} ${progress[l.slug] ? 'done' : ''}">${l.title}</a></li>`;
      }
      html += '</ul></details>';
    });
    nav.innerHTML = html || '<p class="muted pad">No lessons match.</p>';
    const total = L.length, done = L.filter(l => progress[l.slug]).length;
    $('#progressMini').innerHTML = `<span>${done} / ${total}</span><i style="--p:${(done / total * 100).toFixed(1)}%"></i>`;
  }

  /* ---------- home ---------- */
  function renderHome() {
    cur = null; stop();
    document.title = 'visualDSA — Data Structures & Algorithms, step by step';
    let html = `<section class="hero"><p class="eyebrow">${L.length} LESSONS · ${C.chapters.length} CHAPTERS · ONE PATH</p>
      <h1>Data structures & algorithms you can <em>watch</em>.</h1>
      <p class="lead">Each lesson breaks an idea into named steps. Every step shows the data, explains what just changed,
      and highlights the line of pseudocode doing the work. Use <kbd>←</kbd> <kbd>→</kbd> to move, <kbd>Space</kbd> to play.</p>
      <a class="btn primary" href="?lesson=${L[0].slug}&step=1">Start with ${L[0].title} →</a></section><section class="chgrid">`;
    C.chapters.forEach((name, ci) => {
      const ls = L.filter(l => l.ch === ci + 1);
      html += `<div class="chcard"><div class="chhead"><span class="chn">${String(ci + 1).padStart(2, '0')}</span><h3>${name}</h3></div><ol>` +
        ls.map(l => `<li><a href="?lesson=${l.slug}&step=1" data-slug="${l.slug}" class="${progress[l.slug] ? 'done' : ''}">${l.title}</a></li>`).join('') + '</ol></div>';
    });
    main.innerHTML = html + '</section>';
    main.scrollTop = 0;
    renderNav($('#search').value);
  }

  /* ---------- lesson ---------- */
  function openLesson(slug, step, push) {
    const lesson = L.find(l => l.slug === slug);
    if (!lesson) return renderHome();
    const changed = !cur || cur.slug !== slug;
    cur = lesson;
    const steps = stepsOf(lesson);
    stepIdx = Math.max(0, Math.min(steps.length - 1, (step || 1) - 1));
    if (changed) { stop(); buildLessonShell(lesson, steps); renderNav($('#search').value); }
    showStep(push);
  }

  function buildLessonShell(lesson, steps) {
    const idx = L.indexOf(lesson), chLessons = L.filter(l => l.ch === lesson.ch);
    document.title = lesson.title + ' · visualDSA';
    main.innerHTML = `
      <div class="lesson">
        <div class="lhead">
          <div><h1>${lesson.title}</h1><p class="muted">${lesson.blurb || ''}</p></div>
          <div class="badge"><span class="chn">${String(lesson.ch).padStart(2, '0')}</span> ${C.chapters[lesson.ch - 1]}<small>Lesson ${chLessons.indexOf(lesson) + 1} of ${chLessons.length}</small></div>
        </div>
        <div class="grid">
          <section class="stage">
            <div class="canvas" id="canvas"></div>
            <div class="player">
              <button class="iconbtn" id="prevBtn" aria-label="Previous step">‹</button>
              <button class="btn" id="playBtn">▶ Play</button>
              <button class="iconbtn" id="nextBtn" aria-label="Next step">›</button>
              <span class="stepno" id="stepNo"></span>
            </div>
            <ol class="timeline" id="timeline">${steps.map((s, i) => `<li><button data-i="${i}" title="${s.title.replace(/"/g, '&quot;')}"><b>${i + 1}</b><span>${s.title}</span></button></li>`).join('')}</ol>
          </section>
          <aside class="side">
            <div class="explain" id="explain"></div>
            <div class="code"><div class="codeh">Pseudocode</div><pre id="code"></pre></div>
            <div class="cx"><span>Time <b>${lesson.time || '—'}</b></span><span>Space <b>${lesson.space || '—'}</b></span></div>
            <div class="lnav">
              ${idx > 0 ? `<a href="?lesson=${L[idx - 1].slug}&step=1" data-slug="${L[idx - 1].slug}">← ${L[idx - 1].title}</a>` : '<span></span>'}
              ${idx < L.length - 1 ? `<a href="?lesson=${L[idx + 1].slug}&step=1" data-slug="${L[idx + 1].slug}">${L[idx + 1].title} →</a>` : ''}
            </div>
          </aside>
        </div>
      </div>`;
    $('#prevBtn').onclick = () => go(-1);
    $('#nextBtn').onclick = () => go(1);
    $('#playBtn').onclick = () => (timer ? stop() : play());
    $('#timeline').onclick = e => { const b = e.target.closest('button'); if (b) { stop(); stepIdx = +b.dataset.i; showStep(); } };
    main.scrollTop = 0;
  }

  function showStep(push) {
    const steps = stepsOf(cur), s = steps[stepIdx];
    $('#canvas').innerHTML = VizRender(s.viz);
    $('#canvas').firstChild.classList.add('enter');
    const kindLabel = { concept: 'Concept', step: 'Step', result: 'Result' }[s.kind] || 'Step';
    const last = stepIdx === steps.length - 1;
    const nextT = last ? (L[L.indexOf(cur) + 1] ? 'Next lesson' : 'Finish') : 'Next: ' + steps[stepIdx + 1].title;
    $('#explain').innerHTML = `<div class="ehead"><span>Step ${stepIdx + 1} / ${steps.length}</span><span class="kind k-${s.kind}">${kindLabel}</span></div>
      <h2>${s.title}</h2><div class="etext">${s.text}</div>${s.note ? `<div class="note"><b>Note</b>${s.note}</div>` : ''}
      <div class="ebtns"><button class="btn" id="backB" ${stepIdx === 0 ? 'disabled' : ''}>← Back</button><button class="btn primary" id="fwdB">${nextT}</button></div>`;
    $('#backB').onclick = () => go(-1);
    $('#fwdB').onclick = () => { if (last) { const nx = L[L.indexOf(cur) + 1]; if (nx) openLesson(nx.slug, 1, true); } else go(1); };
    const hl = new Set([].concat(s.line || []));
    $('#code').innerHTML = (cur.code || []).map((ln, i) => `<span class="${hl.has(i + 1) ? 'hot' : ''}"><i>${i + 1}</i>${ln.replace(/&/g, '&amp;').replace(/</g, '&lt;') || ' '}</span>`).join('');
    $('#stepNo').textContent = `${stepIdx + 1} / ${steps.length}`;
    document.querySelectorAll('#timeline button').forEach((b, i) => { b.classList.toggle('on', i === stepIdx); b.classList.toggle('past', i < stepIdx); });
    const on = document.querySelector('#timeline button.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    if (last && !progress[cur.slug]) { progress[cur.slug] = 1; store.set(progress); renderNav($('#search').value); }
    const url = `?lesson=${cur.slug}&step=${stepIdx + 1}`;
    if (push) history.pushState(null, '', url); else history.replaceState(null, '', url);
  }

  function go(d) {
    const n = stepsOf(cur).length, k = stepIdx + d;
    if (k < 0 || k >= n) return false;
    stepIdx = k; showStep(); return true;
  }
  function play() {
    if (stepIdx === stepsOf(cur).length - 1) { stepIdx = 0; showStep(); }
    $('#playBtn').textContent = '❚❚ Pause';
    timer = setInterval(() => { if (!go(1)) stop(); }, 2200);
  }
  function stop() { clearInterval(timer); timer = null; const b = $('#playBtn'); if (b) b.textContent = '▶ Play'; }

  /* ---------- routing ---------- */
  function route(push) {
    const p = new URLSearchParams(location.search);
    const slug = p.get('lesson');
    if (slug) openLesson(slug, parseInt(p.get('step'), 10) || 1, push); else renderHome();
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-slug]');
    if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); closeMenu(); openLesson(a.dataset.slug, 1, true); }
  });
  $('#homeLink').addEventListener('click', e => { e.preventDefault(); history.pushState(null, '', location.pathname); renderHome(); });
  window.addEventListener('popstate', () => route(false));
  document.addEventListener('keydown', e => {
    if (!cur || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') { stop(); go(1); }
    else if (e.key === 'ArrowLeft') { stop(); go(-1); }
    else if (e.key === ' ') { e.preventDefault(); timer ? stop() : play(); }
  });
  $('#search').addEventListener('input', e => renderNav(e.target.value));
  $('#themeBtn').onclick = () => {
    const d = document.documentElement.dataset.theme === 'dark' ? '' : 'dark';
    document.documentElement.dataset.theme = d; try { localStorage.setItem('vdsa-theme', d); } catch (e) { }
  };
  const closeMenu = () => document.body.classList.remove('menu');
  $('#menuBtn').onclick = () => document.body.classList.toggle('menu');
  $('#scrim').onclick = closeMenu;

  route(false);
})();
