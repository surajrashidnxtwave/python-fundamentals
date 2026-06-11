// ════════════════════════════════════════════════════════════════════
// INTERACTIVE PLAYER ENGINE  (shared by the portal and the standalone
// player.html in each video folder)
//
// One createPlayer() per video. Each instance fetches <base>/script.json +
// <base>/audio/manifest.json and streams <base>/audio/seg_NN.mp3. Seekable,
// clock-based playback with a cue-list animation model. Supports scenes:
//   title · grid · compare · code_grid · code_live · recap
// and interactive widgets: slice_cell · predict · pyodide_cell.
//
// Grid is OPTIONAL: scenes without a `grid` (variables, booleans, plain
// code) render cleanly — gridHTML() returns '' when there is no word.
// ════════════════════════════════════════════════════════════════════

/* shared Pyodide loader (lazy, loaded once) */
let _pyodide = null, _pyLoading = null;
function ensurePyodide(onReady, onProgress) {
  if (_pyodide) { if (onReady) onReady(); return Promise.resolve(_pyodide); }
  if (!_pyLoading) {
    if (onProgress) onProgress('loading Python…');
    _pyLoading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js';
      s.onload = async () => {
        try {
          _pyodide = await loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/' });
          resolve(_pyodide);
        } catch (e) { reject(e); }
      };
      s.onerror = () => reject(new Error('Could not load Python (needs internet)'));
      document.head.appendChild(s);
    });
  }
  _pyLoading.then(() => { if (onReady) onReady(); }).catch(e => { if (onProgress) onProgress('Python failed to load — needs internet'); });
  return _pyLoading;
}

function escapeHTML(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function fmtTime(s) { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

function createPlayer(mount, base, opts) {
  opts = opts || {};
  let SCRIPT = null, manifest = null, audioEl = null, audioBust = 0, idx = 0, paused = false, usingAudio = false, waiting = false;
  let rafId = null, segPos = 0, segDur = 0, lastTs = 0, dragging = false, started = false, destroyed = false;
  let sceneCues = [], curSlide = null, curSeg = null;

  mount.innerHTML = `
    <div class="player-stage">
      <div class="chrome">
        <span class="pdot r"></span><span class="pdot y"></span><span class="pdot g"></span>
        <span class="file">${escapeHTML(opts.fileLabel || 'player')}</span>
      </div>
      <div class="canvas"></div>
      <div class="ix-wait">Interactive — try it, then press Continue ▸</div>
      <div class="scrubber" title="Click or drag to seek within this segment">
        <div class="scrub-track"><div class="scrub-fill"></div><div class="scrub-head"></div></div>
      </div>
      <div class="controls" style="display:none">
        <button class="prev" title="Previous (←)">⏮</button>
        <button class="toggle" title="Play / Pause (space)">⏸ Pause</button>
        <button class="next" title="Next (→)">⏭</button>
        <span class="ptime">0:00 / 0:00</span>
        <div class="timeline"></div>
        <button class="replay" title="Restart">↻</button>
        <button class="fs" title="Fullscreen (f)">⛶</button>
        <span class="seg"></span>
      </div>
      <div class="gate">
        <div class="gatebadge">${escapeHTML(opts.gateBadge || '')}</div>
        <h2>${escapeHTML(opts.gateTitle || '')}</h2>
        <p>${opts.gateDesc || ''}</p>
        <button class="start">▶ Play</button>
        <p style="font-size:12px">No audio yet? It runs on estimated timings.</p>
      </div>
    </div>`;

  const stage = mount.querySelector('.player-stage');
  const $ = s => stage.querySelector(s);
  const canvas = $('.canvas'), segLabel = $('.seg'), controls = $('.controls'), gate = $('.gate'),
    toggleBtn = $('.toggle'), ixWait = $('.ix-wait'), prevBtn = $('.prev'), nextBtn = $('.next'),
    timeline = $('.timeline'), scrubber = $('.scrubber'), scrubFill = $('.scrub-fill'),
    scrubHead = $('.scrub-head'), timeLabel = $('.ptime');

  /* ---------- builders ---------- */
  function gridHTML(cfg) {
    if (!cfg || !cfg.word) return '';      // optional grid: no word → no grid
    const word = cfg.word, len = [...word].length;
    const excl = cfg.exclude || [];
    let cells = [...word].map((ch, i) => {
      const neg = cfg.reveal_negative ? `<div class="nidx">${i - len}</div>` : '';
      const ex = excl.includes(i) ? ' excluded' : '';
      return `<div class="cell${ex}" data-i="${i}">
        <div class="pointer">▼</div>
        <div class="glyph">${ch === ' ' ? '&nbsp;' : ch}</div>
        <div class="idx">${i}</div>${neg}
      </div>`;
    }).join('');
    return `<div class="grid${cfg.compact ? ' compact' : ''}">${cells}</div>`;
  }

  function codeBlockHTML(lines, activeLine) {
    const rows = (lines || []).map((ln, i) => {
      const active = (ln.hl || i === activeLine) ? ' active' : '';
      return `<div class="codeline${active}"><span class="lnum">${i + 1}</span><span class="ltext">${escapeHTML(ln.text)}</span></div>`;
    }).join('');
    return `<div class="codeblock">${rows}</div>`;
  }

  function pyodideWidgetHTML(cfg) {
    return `<div class="widget pyw" data-w="pyodide">
      <div class="pyeditor"><textarea class="pycode" spellcheck="false">${escapeHTML(cfg.starter_code || '')}</textarea></div>
      <div class="pyrow">
        <button class="btn pyrun">▶ Run</button>
        <span class="pystatus">loading Python…</span>
      </div>
      <pre class="pyout" aria-live="polite"></pre>
      ${cfg.hint ? `<div class="pyhint">💡 ${escapeHTML(cfg.hint)}</div>` : ''}
    </div>`;
  }

  function sliceWidgetHTML(cfg) {
    return `<div class="widget" data-w="slice">
      <div class="wrow">s[<input class="ixIn" type="number" min="${cfg.min}" max="${cfg.max}" value="0">]
        <button class="btn ixRun">Run</button></div>
      <div class="ixfb"></div>
    </div>`;
  }
  function predictWidgetHTML(cfg) {
    const optBtns = cfg.options.map((o, i) => `<button class="wopt" data-i="${i}">${escapeHTML(o)}</button>`).join('');
    return `<div class="widget" data-w="predict">
      <div class="wopts">${optBtns}</div>
      <div class="explain pxExp"></div>
    </div>`;
  }

  function buildSlide(seg) {
    const s = document.createElement('section');
    s.className = 'slide'; s.dataset.seg = seg.id;
    const eye = seg.eyebrow ? `<div class="eyebrow">${seg.eyebrow}</div>` : '';

    if (seg.scene === 'title' || seg.scene === 'recap') {
      if (seg.scene === 'recap') {
        const lis = seg.recap_points.map((p, i) => `<li><span class="n">${i + 1}</span><span>${p}</span></li>`).join('');
        s.innerHTML = `${eye}<h1>${seg.heading || ''}</h1><ul class="vrecap">${lis}</ul>`;
      } else {
        s.innerHTML = `${eye}<h1>${seg.heading}</h1>${seg.sub ? `<p class="sub">${seg.sub}</p>` : ''}`;
      }
    }
    else if (seg.scene === 'grid') {
      const cap = seg.caption ? `<div class="caption">${seg.caption}</div>` : '';
      let inner = `${eye}${cap}${gridHTML(seg.grid)}`;
      if (seg.kind === 'narration') inner += `<div class="expr">${seg.expr || ''}</div>`;
      if (seg.kind === 'interactive' && seg.widget === 'slice_cell') inner += sliceWidgetHTML(seg.config);
      if (seg.kind === 'interactive' && seg.widget === 'predict') inner += predictWidgetHTML(seg.config);
      s.innerHTML = inner;
    }
    else if (seg.scene === 'compare') {
      const c = seg.compare;
      const col = (d) => `<div class="cmpcol">
          <div class="cmplabel">${d.label}</div>
          ${gridHTML({ word: c.word, reveal_index: true })}
          <div class="cmpres">→ ${d.result}</div><div class="cmptag">${d.tag}</div>
        </div>`;
      s.innerHTML = `${eye}<div class="caption">${seg.caption || ''}</div>
        <div class="compare">${col(c.left)}${col(c.right)}</div>`;
    }
    else if (seg.scene === 'code_grid') {
      const cap = seg.caption ? `<div class="caption">${seg.caption}</div>` : '';
      const gridCfg = Object.assign({ compact: true }, seg.grid || {});
      let inner = `${eye}${cap}${codeBlockHTML(seg.code, seg.active_line)}${gridHTML(gridCfg)}
        <div class="expr">${seg.expr || ''}</div>`;
      if (seg.kind === 'interactive' && seg.widget === 'predict') inner += predictWidgetHTML(seg.config);
      s.innerHTML = inner;
    }
    else if (seg.scene === 'code_live') {
      const cap = seg.caption ? `<div class="caption">${seg.caption}</div>` : '';
      s.innerHTML = `${eye}${cap}${pyodideWidgetHTML(seg.config)}`;
    }
    canvas.appendChild(s);
    return s;
  }

  /* ---------- per-scene animation (cue-list model, seekable) ---------- */
  function setHighlight(slide, list, mode) {
    slide.querySelectorAll('.cell').forEach(c => {
      c.classList.remove('hot', 'span');
      const i = +c.dataset.i;
      if (list && list.includes(i)) c.classList.add(mode === 'span' ? 'span' : 'hot');
    });
  }
  function setPointer(slide, pos) {
    slide.querySelectorAll('.pointer').forEach(p => p.classList.remove('show'));
    if (pos == null) return;
    const cell = slide.querySelector(`.cell[data-i="${pos}"]`);
    if (cell) cell.querySelector('.pointer').classList.add('show');
  }

  function buildCues(slide, seg, durSec) {
    const cues = [];
    const idxEls = [...slide.querySelectorAll('.idx')];
    const negEls = [...slide.querySelectorAll('.nidx')];
    if (seg.grid?.reveal_index) {
      idxEls.forEach((el, i) => cues.push({ t: 120 * i + 150, fn: () => el.classList.add('show') }));
    }
    if (seg.grid?.reveal_negative) {
      const baseT = 120 * idxEls.length + 250;
      negEls.forEach((el, i) => {
        const order = seg.grid.walk_from_end ? (negEls.length - 1 - i) : i;
        cues.push({ t: baseT + 120 * order, fn: () => el.classList.add('show') });
      });
    }
    if (seg.expr_steps && seg.expr_steps.length) {
      const exprEl = slide.querySelector('.expr');
      seg.expr_steps.forEach(st => {
        const t = Math.max(0, (st.at || 0) * durSec * 1000);
        cues.push({ t, fn: () => {
          setHighlight(slide, st.highlight, 'hot');
          setPointer(slide, st.pointer);
          if (exprEl && st.expr != null) exprEl.innerHTML = st.expr;
        }});
      });
    } else if (seg.grid && seg.grid.highlight) {
      cues.push({ t: 400, fn: () => { setHighlight(slide, seg.grid.highlight, 'hot'); setPointer(slide, seg.grid.pointer); } });
    }
    if (seg.scene === 'compare') {
      const cols = [...slide.querySelectorAll('.cmpcol')]; const c = seg.compare;
      cues.push({ t: 500, fn: () => setHighlight(cols[0], c.left.highlight, 'hot') });
      cues.push({ t: 1400, fn: () => setHighlight(cols[1], c.right.highlight, 'span') });
    }
    if (seg.scene === 'recap') {
      slide.querySelectorAll('.vrecap li').forEach((li, i) =>
        cues.push({ t: 400 + 500 * i, fn: () => li.classList.add('in') }));
    }
    cues.sort((a, b) => a.t - b.t);
    return cues;
  }

  function resetSceneVisuals(slide) {
    slide.querySelectorAll('.idx,.nidx').forEach(e => e.classList.remove('show'));
    slide.querySelectorAll('.cell').forEach(c => c.classList.remove('hot', 'span'));
    slide.querySelectorAll('.pointer').forEach(p => p.classList.remove('show'));
    slide.querySelectorAll('.vrecap li').forEach(li => li.classList.remove('in'));
  }

  function applyCuesUpTo(slide, posMs) {
    resetSceneVisuals(slide);
    sceneCues.forEach(c => { if (c.t <= posMs) c.fn(); });
  }

  /* ---------- interactive wiring ---------- */
  function wireInteractive(slide, seg) {
    if (seg.widget === 'slice_cell') {
      const inp = slide.querySelector('.ixIn'), run = slide.querySelector('.ixRun'), fb = slide.querySelector('.ixfb');
      const word = seg.config.word;
      const doRun = () => {
        let v = parseInt(inp.value, 10);
        if (isNaN(v) || v < seg.config.min || v > seg.config.max) { fb.style.color = '#ff9a9a'; fb.textContent = `Pick 0 to ${seg.config.max}`; return; }
        setHighlight(slide, [v], 'hot'); setPointer(slide, v);
        fb.style.color = 'var(--pgreen)'; fb.textContent = `s[${v}] → '${word[v]}'`;
      };
      run.onclick = doRun;
      inp.onkeydown = e => { if (e.key === 'Enter') doRun(); };
    }
    if (seg.widget === 'predict') {
      const exp = slide.querySelector('.pxExp');
      slide.querySelectorAll('.wopt').forEach(btn => {
        btn.onclick = () => {
          const i = +btn.dataset.i, correct = seg.config.correct_index;
          slide.querySelectorAll('.wopt').forEach(b => b.style.pointerEvents = 'none');
          if (i === correct) { btn.classList.add('correct'); }
          else { btn.classList.add('wrong'); slide.querySelectorAll('.wopt')[correct].classList.add('correct'); }
          if (seg.config.reveal_highlight) {
            setHighlight(slide, seg.config.reveal_highlight, 'hot');
            setPointer(slide, seg.config.reveal_highlight[0]);
          }
          exp.textContent = seg.config.explanation;
        };
      });
    }
    if (seg.widget === 'pyodide_cell') {
      const runBtn = slide.querySelector('.pyrun');
      const status = slide.querySelector('.pystatus');
      const out = slide.querySelector('.pyout');
      const code = slide.querySelector('.pycode');

      const markReady = () => { status.textContent = 'Python ready'; status.classList.add('ready'); runBtn.disabled = false; };
      if (_pyodide) { markReady(); }
      else {
        runBtn.disabled = true; status.textContent = 'loading Python…';
        ensurePyodide(markReady, (msg) => { status.textContent = msg; });
      }

      if (runBtn.dataset.wired === '1') return;
      runBtn.dataset.wired = '1';
      const run = async () => {
        out.classList.remove('err'); out.textContent = 'running…';
        try {
          const py = await ensurePyodide();
          py.runPython(`import sys,io\n_b=io.StringIO()\nsys.stdout=_b`);
          let result;
          try { result = py.runPython(code.value); }
          finally { py.runPython(`sys.stdout=sys.__stdout__`); }
          let printed = py.runPython(`_b.getvalue()`);
          let text = (printed || '');
          if (result !== undefined && result !== null && String(result) !== 'undefined' && text === '') text = String(result);
          out.textContent = text !== '' ? text : '(no output — add a print())';
        } catch (e) {
          out.classList.add('err');
          out.textContent = String(e.message || e).split('\n').slice(-6).join('\n');
        }
      };
      runBtn.onclick = run;
    }
  }

  /* ---------- playback engine (clock-based, seekable) ---------- */
  function stopClock() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  function stopPlayback() {
    stopClock();
    if (usingAudio && audioEl) { audioEl.pause(); }
    waiting = false; ixWait.classList.remove('show');
  }

  function showSlide(i) {
    canvas.querySelectorAll('.slide').forEach(s => s.classList.remove('on'));
    const seg = SCRIPT.segments[i];
    const slide = canvas.querySelector(`.slide[data-seg="${seg.id}"]`);
    slide.classList.add('on');
    segLabel.textContent = `${i + 1} / ${SCRIPT.segments.length} · ${seg.eyebrow || ''}`;
    updateTimeline(i);
    prevBtn.disabled = i <= 0;
    nextBtn.disabled = i >= SCRIPT.segments.length - 1;
    return slide;
  }
  function durationFor(i) {
    if (usingAudio && manifest?.segments?.[i]?.duration) return manifest.segments[i].duration;
    return SCRIPT.segments[i].est_seconds;
  }

  function updateScrub() {
    const pct = segDur > 0 ? Math.min(100, (segPos / segDur) * 100) : 0;
    scrubFill.style.width = pct + '%';
    scrubHead.style.left = pct + '%';
    timeLabel.textContent = `${fmtTime(segPos)} / ${fmtTime(segDur)}`;
  }

  function renderAt(posMs) {
    if (curSlide) applyCuesUpTo(curSlide, posMs);
    updateScrub();
  }

  function tick(ts) {
    if (destroyed) return;
    if (paused || waiting) { lastTs = ts; rafId = requestAnimationFrame(tick); return; }
    if (!lastTs) lastTs = ts;
    const dt = (ts - lastTs) / 1000; lastTs = ts;
    if (usingAudio && audioEl && !audioEl.paused) {
      segPos = audioEl.currentTime;
    } else {
      segPos += dt;
    }
    renderAt(segPos * 1000);
    if (segPos >= segDur - 0.02) {
      segPos = segDur; renderAt(segDur * 1000);
      onSegmentEnd(); return;
    }
    rafId = requestAnimationFrame(tick);
  }

  function onSegmentEnd() {
    stopClock();
    const seg = SCRIPT.segments[idx];
    if (seg.kind === 'interactive') { enterWaitState(); }
    else if (idx < SCRIPT.segments.length - 1) { playIndex(idx + 1); }
    else finish();
  }

  function playIndex(i) {
    stopPlayback();
    paused = false; waiting = false; lastTs = 0;
    toggleBtn.textContent = '⏸ Pause';
    if (i >= SCRIPT.segments.length) { finish(); return; }
    idx = i;
    curSeg = SCRIPT.segments[i];
    curSlide = showSlide(i);
    segDur = durationFor(i);
    segPos = 0;
    sceneCues = buildCues(curSlide, curSeg, segDur);
    if (curSeg.kind === 'interactive') wireInteractive(curSlide, curSeg);
    renderAt(0);
    if (usingAudio && audioEl) {
      audioEl.src = `${base}/audio/${curSeg.id}.mp3?v=${audioBust}`;
      audioEl.currentTime = 0; audioEl.play().catch(() => {});
    }
    rafId = requestAnimationFrame(tick);
  }

  function seekFrac(frac) {
    if (!curSeg) return;
    frac = Math.max(0, Math.min(1, frac));
    segPos = frac * segDur;
    if (usingAudio && audioEl) { try { audioEl.currentTime = segPos; } catch (e) {} }
    renderAt(segPos * 1000);
    lastTs = 0;
    if (waiting && frac < 0.999) { waiting = false; ixWait.classList.remove('show'); toggleBtn.textContent = '⏸ Pause'; if (!rafId) rafId = requestAnimationFrame(tick); }
  }

  function jumpTo(i) {
    i = Math.max(0, Math.min(SCRIPT.segments.length - 1, i));
    playIndex(i);
  }

  /* ---------- timeline ---------- */
  function buildTimeline() {
    timeline.innerHTML = '';
    SCRIPT.segments.forEach((seg, i) => {
      const t = document.createElement('div');
      t.className = 'ptick' + (seg.kind === 'interactive' ? ' ix' : '');
      const kindTag = seg.kind === 'interactive' ? ' · interactive' : '';
      t.innerHTML = `<span class="tip"><span class="num">${i + 1}</span> ${seg.eyebrow || seg.scene}${kindTag}</span>`;
      t.onclick = () => jumpTo(i);
      timeline.appendChild(t);
    });
  }
  function updateTimeline(active) {
    [...timeline.children].forEach((t, i) => {
      t.classList.toggle('active', i === active);
      t.classList.toggle('done', i < active);
    });
  }

  function enterWaitState() {
    waiting = true; ixWait.classList.add('show');
    segPos = segDur; updateScrub();
    toggleBtn.textContent = '▸ Continue';
  }
  function leaveWaitState() {
    waiting = false; ixWait.classList.remove('show');
    toggleBtn.textContent = '⏸ Pause';
    playIndex(idx + 1);
  }

  function finish() {
    stopClock(); toggleBtn.textContent = '✓ Done'; segLabel.textContent = 'Complete';
    if (opts.onFinish) opts.onFinish();
  }

  function pause() {
    paused = true;
    if (usingAudio && audioEl) audioEl.pause();
    toggleBtn.textContent = '▶ Resume';
  }
  function resume() {
    paused = false; lastTs = 0;
    toggleBtn.textContent = '⏸ Pause';
    if (usingAudio && audioEl) audioEl.play().catch(() => {});
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  toggleBtn.onclick = () => {
    if (waiting) { leaveWaitState(); return; }
    paused ? resume() : pause();
  };
  prevBtn.onclick = () => { if (idx > 0) jumpTo(idx - 1); };
  nextBtn.onclick = () => { if (idx < SCRIPT.segments.length - 1) jumpTo(idx + 1); };
  $('.replay').onclick = () => jumpTo(0);
  const fsBtn = $('.fs');
  function toggleFullscreen() {
    if (document.fullscreenElement === stage) { document.exitFullscreen(); }
    else { stage.requestFullscreen().catch(() => {}); }
  }
  fsBtn.onclick = toggleFullscreen;
  function onFsChange() {
    fsBtn.textContent = document.fullscreenElement === stage ? '🗗' : '⛶';
    fsBtn.title = document.fullscreenElement === stage ? 'Exit fullscreen (f)' : 'Fullscreen (f)';
  }
  document.addEventListener('fullscreenchange', onFsChange);

  /* ---------- scrubber seeking ---------- */
  function fracFromEvent(e) {
    const track = scrubber.querySelector('.scrub-track');
    const r = track.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    return r.width > 0 ? x / r.width : 0;
  }
  function startDrag(e) {
    if (!started || !curSeg) return;
    dragging = true; scrubber.classList.add('dragging');
    seekFrac(fracFromEvent(e));
    e.preventDefault();
  }
  function moveDrag(e) { if (dragging) seekFrac(fracFromEvent(e)); }
  function endDrag() { dragging = false; scrubber.classList.remove('dragging'); }
  scrubber.addEventListener('mousedown', startDrag);
  document.addEventListener('mousemove', moveDrag);
  document.addEventListener('mouseup', endDrag);
  scrubber.addEventListener('touchstart', startDrag, { passive: false });
  document.addEventListener('touchmove', moveDrag, { passive: false });
  document.addEventListener('touchend', endDrag);

  /* ---------- keyboard ---------- */
  function kb(e) {
    if (!started || destroyed) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === ' ') { e.preventDefault(); toggleBtn.click(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prevBtn.click(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); nextBtn.click(); }
    else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFullscreen(); }
  }

  /* ---------- boot ---------- */
  async function loadManifest() {
    try { const r = await fetch(`${base}/audio/manifest.json`, { cache: 'no-store' }); if (r.ok) { manifest = await r.json(); usingAudio = true; } }
    catch (e) { usingAudio = false; }
  }
  async function boot() {
    try {
      SCRIPT = await (await fetch(`${base}/script.json`, { cache: 'no-store' })).json();
    } catch (e) {
      gate.innerHTML = `<h2>Could not load script.json</h2>
        <p>Serve this folder over HTTP — from the project root run
        <code>python -m http.server 8000</code> and open it in the browser.</p>`;
      return;
    }
    SCRIPT.segments.forEach(buildSlide);
    buildTimeline();
  }
  $('.start').onclick = async () => {
    if (!SCRIPT) return;
    audioBust = Date.now();
    audioEl = new Audio(); audioEl.preload = 'auto';
    await loadManifest();
    if (!usingAudio) { audioEl = null; }
    gate.style.display = 'none'; controls.style.display = 'flex';
    started = true;
    if (SCRIPT.segments.some(s => s.widget === 'pyodide_cell')) ensurePyodide();
    playIndex(0);
  };
  boot();

  function destroy() {
    destroyed = true;
    stopPlayback();
    if (document.fullscreenElement === stage) document.exitFullscreen().catch(() => {});
    document.removeEventListener('fullscreenchange', onFsChange);
    if (audioEl) { audioEl.pause(); audioEl.src = ''; audioEl = null; }
    document.removeEventListener('mousemove', moveDrag);
    document.removeEventListener('mouseup', endDrag);
    document.removeEventListener('touchmove', moveDrag);
    document.removeEventListener('touchend', endDrag);
    mount.innerHTML = '';
  }

  return { destroy, kb };
}
