// Second Glance — game controller.
// 160 campaign puzzles across 10 worlds, a date-seeded Daily, penalty-free
// Zen, 90-second Blitz chains and a magnifying Hint Lens mode. Click either
// picture; found differences ring gold on both. H hint, Z lens, P pause,
// L atlas, N next, M mute, Esc close.
import { WORLDS, TOTAL_PUZZLES, PUZZLES_PER_WORLD } from './worlds.js';
import { campaignPuzzle, dailyPuzzle, freePuzzle, hitDiff, validatePuzzle, W, H } from './scene.js';
import { renderScene, drawMarker, drawHintPulse, drawMistake } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const cvA = $('cv-a'), cvB = $('cv-b'), fx = $('fx');
const ctxA = cvA.getContext('2d'), ctxB = cvB.getContext('2d'), ctxFx = fx.getContext('2d');
const offA = document.createElement('canvas'), offB = document.createElement('canvas');
offA.width = offB.width = W; offA.height = offB.height = H;

const store = {
  get(k, d) { try { const v = localStorage.getItem('second-glance-' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('second-glance-' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};

const S = {
  mode: 'campaign',
  index: store.get('index', 0),
  stars: store.get('stars', {}),
  puzzle: null, found: new Set(), foundAt: new Map(),
  score: 0, streak: 0, mistakes: 0, hints: 0,
  startedAt: 0, elapsedBefore: 0, paused: false, over: false, won: false,
  blitzLeft: 90, blitzChain: 0, zenSeed: 1,
  hintId: null, hintUntil: 0, mistakesFx: [], particles: [],
  lensOn: false, lensPanel: null, staged: false,
};

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const multiplier = () => Math.min(5, 1 + Math.floor(S.streak / 3));

function setMessage(html) { $('message').innerHTML = html; }

function loadPuzzle(puzzle, label) {
  S.puzzle = puzzle;
  S.found = new Set(); S.foundAt = new Map();
  S.mistakes = 0; S.hints = 0; S.streak = 0;
  S.over = false; S.won = false; S.paused = false;
  S.hintId = null; S.mistakesFx = [];
  S.startedAt = performance.now(); S.elapsedBefore = 0;
  renderScene(offA.getContext('2d'), puzzle, 'a');
  renderScene(offB.getContext('2d'), puzzle, 'b');
  $('world-label').textContent = puzzle.world.name;
  $('puzzle-label').textContent = label;
  $('stars-label').textContent = puzzle.world.sub;
  $('btn-next').classList.add('hidden');
  const errs = validatePuzzle(puzzle, puzzle.diffs.length);
  if (errs.length) console.warn('puzzle validation', errs);
  buildDots(); updateHud();
}

function startMode(mode, keepScore = false) {
  S.mode = mode;
  document.querySelectorAll('.mode').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  if (!keepScore) { S.score = 0; S.blitzChain = 0; }
  S.lensOn = mode === 'lens';
  $('btn-lens').classList.toggle('on', S.lensOn);
  if (mode === 'campaign') {
    loadPuzzle(campaignPuzzle(S.index), `Puzzle ${S.index + 1} of ${TOTAL_PUZZLES} · ${WORLDS[Math.floor(S.index / PUZZLES_PER_WORLD)].name} ${S.index % PUZZLES_PER_WORLD + 1}/${PUZZLES_PER_WORLD}`);
    setMessage('Click a difference in <b>either</b> picture. Gold rings mark what you found.');
  } else if (mode === 'daily') {
    loadPuzzle(dailyPuzzle(todayStr()), `Daily puzzle · ${todayStr()} · 8 differences`);
    setMessage('One puzzle a day, the same for every cartographer. <b>8 differences.</b>');
  } else if (mode === 'zen') {
    S.zenSeed = (Date.now() % 100000) + 1;
    nextZen();
  } else if (mode === 'blitz') {
    S.blitzLeft = 90; S.blitzChain = 0;
    nextBlitz();
  } else if (mode === 'lens') {
    S.zenSeed = (Date.now() % 100000) + 7;
    nextLens();
  }
  updateHud();
}
function nextZen() {
  const w = S.zenSeed % WORLDS.length;
  loadPuzzle(freePuzzle('zen-' + S.zenSeed, w, 7), `Zen · no timer, no penalties`);
  S.zenSeed += 13;
  setMessage('Zen: breathe out. <b>No timer, no penalties</b> — hints are free.');
}
function nextLens() {
  const w = (S.zenSeed * 3) % WORLDS.length;
  loadPuzzle(freePuzzle('lens-' + S.zenSeed, w, 9), `Hint Lens · 9 differences, magnifier on`);
  S.zenSeed += 17;
  setMessage('The <b>magnifying lens</b> follows your cursor. Nine differences hide here.');
}
function nextBlitz() {
  const w = (S.blitzChain * 7 + 2) % WORLDS.length;
  loadPuzzle(freePuzzle('blitz-' + Date.now() + '-' + S.blitzChain, w, 6),
    `Blitz chain ${S.blitzChain + 1} · +8s per find`);
  setMessage('<b>90 seconds!</b> Each find adds 8s, each mistake costs 3s. Chain puzzles!');
}

function buildDots() {
  const dots = $('dots'); dots.innerHTML = '';
  S.puzzle.diffs.forEach(() => {
    const d = document.createElement('span'); d.className = 'dot'; dots.appendChild(d);
  });
}
function updateHud() {
  if (!S.puzzle) return;
  const total = S.puzzle.diffs.length, found = S.found.size;
  $('remain').textContent = total - found;
  $('found').textContent = `${found} / ${total}`;
  $('score').textContent = S.score.toLocaleString('en-US');
  $('streak').textContent = '×' + multiplier();
  [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i < found));
}
function elapsed() {
  if (S.paused || S.over) return S.elapsedBefore;
  return S.elapsedBefore + (performance.now() - S.startedAt) / 1000;
}

function burst(x, y, panel) {
  const stage = $('stage').getBoundingClientRect();
  const cv = (panel === 'a' ? cvA : cvB).getBoundingClientRect();
  const sx = (cv.left - stage.left + (x / W) * cv.width) * (fx.width / stage.width);
  const sy = (cv.top - stage.top + (y / H) * cv.height) * (fx.height / stage.height);
  const cols = ['#ffd166', '#ef476f', '#4cc9f0', '#80ed99', '#f7ede2'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 1.4 + Math.random() * 4.2;
    S.particles.push({ x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6, life: 1, c: cols[i % cols.length], r: 2.4 + Math.random() * 3.4 });
  }
}
function confetti() {
  const cols = ['#ffd166', '#ef476f', '#4cc9f0', '#80ed99', '#c77dff', '#f7ede2'];
  for (let i = 0; i < 170; i++)
    S.particles.push({
      x: Math.random() * fx.width, y: -20 - Math.random() * 220,
      vx: (Math.random() - 0.5) * 2.2, vy: 2 + Math.random() * 3.4,
      life: 1.6, c: cols[i % cols.length], r: 3 + Math.random() * 4.4, rect: true,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
    });
}

function onFind(d, panel) {
  S.found.add(d.id); S.foundAt.set(d.id, performance.now());
  S.streak++;
  const pts = 100 * multiplier();
  S.score += pts;
  if (S.mode === 'blitz') S.blitzLeft += 8;
  sfx.find(S.streak);
  burst(panel === 'a' ? d.ax : d.bx, panel === 'a' ? d.ay : d.by, panel);
  const left = S.puzzle.diffs.length - S.found.size;
  setMessage(left > 0
    ? `<b>+${pts}</b> — ${d.label}. <b>${left}</b> still hiding.`
    : `<b>+${pts}</b> — that was the last one!`);
  updateHud();
  if (left === 0) completePuzzle();
}

function completePuzzle() {
  S.won = true; S.over = true; S.elapsedBefore = elapsed();
  const secs = Math.round(S.elapsedBefore);
  const penalty = S.mistakes * 2 + S.hints * 3;
  const stars = penalty === 0 && secs < 180 ? 3 : penalty <= 5 ? 2 : 1;
  const timeBonus = S.mode === 'zen' ? 0 : Math.max(0, 300 - secs * 2);
  S.score += timeBonus;
  sfx.complete(); confetti();
  if (S.mode === 'campaign') {
    S.stars[S.index] = Math.max(S.stars[S.index] || 0, stars);
    store.set('stars', S.stars);
  }
  if (S.mode === 'blitz') {
    S.blitzChain++;
    setMessage(`Chain <b>${S.blitzChain}</b> cleared in ${fmtTime(secs)}! Next picture…`);
    updateHud();
    setTimeout(() => { if (S.mode === 'blitz' && S.blitzLeft > 0) nextBlitz(); }, 1400);
    return;
  }
  updateHud();
  $('btn-next').classList.remove('hidden');
  const totalStars = Object.values(S.stars).reduce((a, b) => a + b, 0);
  showOverlay(
    S.mode === 'daily' ? 'Daily complete' : 'Puzzle complete',
    `${S.puzzle.world.name} — every difference found.`,
    `<div class="big-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
     <div class="stat-row">
       <span>Time <b>${fmtTime(secs)}</b></span>
       <span>Mistakes <b>${S.mistakes}</b></span>
       <span>Hints <b>${S.hints}</b></span>
       <span>Time bonus <b>+${timeBonus}</b></span>
       <span>Score <b>${S.score.toLocaleString('en-US')}</b></span>
       ${S.mode === 'campaign' ? `<span>Atlas stars <b>${totalStars} / ${TOTAL_PUZZLES * 3}</b></span>` : ''}
     </div>`,
    [
      { label: '↺ Replay', fn: () => { hideOverlay(); startMode(S.mode, true); } },
      { label: '▦ Atlas', fn: showAtlas },
      { label: 'Next puzzle →', gold: true, fn: () => { hideOverlay(); nextPuzzle(); } },
    ]);
}

function nextPuzzle() {
  if (S.mode === 'campaign') {
    S.index = (S.index + 1) % TOTAL_PUZZLES;
    store.set('index', S.index);
    startMode('campaign', true);
  } else if (S.mode === 'zen') nextZen();
  else if (S.mode === 'lens') nextLens();
  else startMode(S.mode, true);
}

function onMistake(x, y, panel) {
  S.mistakes++; S.streak = 0;
  S.mistakesFx.push({ x, y, panel, at: performance.now() });
  sfx.mistake();
  if (S.mode === 'blitz') S.blitzLeft = Math.max(0, S.blitzLeft - 3);
  if (S.mode !== 'zen') S.score = Math.max(0, S.score - 40);
  setMessage(S.mode === 'zen' ? 'Not there — no penalty in Zen.' : '<b>−40</b> — nothing differs there. Streak reset.');
  updateHud();
}

function canvasPos(ev, cv) {
  const r = cv.getBoundingClientRect();
  return { x: ((ev.clientX - r.left) / r.width) * W, y: ((ev.clientY - r.top) / r.height) * H };
}
function handleClick(panel) {
  return (ev) => {
    if (!S.puzzle || S.over || S.paused) return;
    const { x, y } = canvasPos(ev, panel === 'a' ? cvA : cvB);
    const d = hitDiff(S.puzzle, panel, x, y, S.found);
    if (d) onFind(d, panel); else onMistake(x, y, panel);
  };
}
cvA.addEventListener('click', handleClick('a'));
cvB.addEventListener('click', handleClick('b'));

// Magnifying lens: follows the cursor over either panel, 2.2x zoom.
const lens = $('lens'), lensCtx = $('lens-cv').getContext('2d');
function moveLens(panel) {
  return (ev) => {
    if (!S.lensOn || !S.puzzle) { lens.style.display = 'none'; return; }
    const cv = panel === 'a' ? cvA : cvB;
    const stage = $('stage').getBoundingClientRect(), r = cv.getBoundingClientRect();
    const { x, y } = canvasPos(ev, cv);
    lens.style.display = 'block';
    lens.style.left = (ev.clientX - stage.left - 110) + 'px';
    lens.style.top = (ev.clientY - stage.top - 110) + 'px';
    const zoom = 2.2, src = 220 / zoom;
    lensCtx.clearRect(0, 0, 220, 220);
    lensCtx.drawImage(panel === 'a' ? offA : offB, x - src / 2, y - src / 2, src, src, 0, 0, 220, 220);
    lensCtx.strokeStyle = 'rgba(255,209,102,0.9)'; lensCtx.lineWidth = 2;
    lensCtx.beginPath(); lensCtx.arc(110, 110, 26, 0, Math.PI * 2); lensCtx.stroke();
    void r;
  };
}
cvA.addEventListener('mousemove', moveLens('a'));
cvB.addEventListener('mousemove', moveLens('b'));
cvA.addEventListener('mouseleave', () => lens.style.display = 'none');
cvB.addEventListener('mouseleave', () => lens.style.display = 'none');

function useHint() {
  if (!S.puzzle || S.over || S.paused) return;
  const left = S.puzzle.diffs.filter((d) => !S.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  S.hintId = d.id; S.hintUntil = performance.now() + 2600; S.hints++;
  if (S.mode !== 'zen' && S.mode !== 'lens') S.score = Math.max(0, S.score - 150);
  sfx.hint();
  setMessage(`Hint: look where the <b>blue ring</b> pulses — ${d.label}.`);
  updateHud();
}

function showOverlay(title, sub, bodyHtml, actions) {
  $('ov-title').textContent = title;
  $('ov-sub').textContent = sub;
  $('ov-body').innerHTML = bodyHtml;
  const box = $('ov-actions'); box.innerHTML = '';
  for (const a of actions) {
    const b = document.createElement('button');
    b.className = 'ctl' + (a.gold ? ' gold' : ''); b.textContent = a.label;
    b.onclick = () => { sfx.click(); a.fn(); };
    box.appendChild(b);
  }
  $('overlay').classList.remove('hidden');
}
function hideOverlay() { $('overlay').classList.add('hidden'); }

function showAtlas() {
  const totalStars = Object.values(S.stars).reduce((a, b) => a + b, 0);
  const done = Object.keys(S.stars).length;
  let html = '';
  WORLDS.forEach((w, wi) => {
    html += `<div class="world-block"><h3>${wi + 1}. ${w.name} <span>— ${w.sub}</span></h3><div class="level-grid">`;
    for (let i = 0; i < PUZZLES_PER_WORLD; i++) {
      const idx = wi * PUZZLES_PER_WORLD + i, st = S.stars[idx] || 0;
      html += `<button class="level-btn ${st ? 'done' : ''} ${idx === S.index && S.mode === 'campaign' ? 'current' : ''}" data-idx="${idx}">${i + 1}<small>${st ? '★'.repeat(st) : '·'}</small></button>`;
    }
    html += '</div></div>';
  });
  showOverlay('The Atlas',
    `${done} of ${TOTAL_PUZZLES} puzzles solved · ${totalStars} of ${TOTAL_PUZZLES * 3} stars. Differences grow from 5 to 10 across each world.`,
    html, [{ label: 'Close', gold: true, fn: hideOverlay }]);
  document.querySelectorAll('.level-btn').forEach((b) => b.onclick = () => {
    S.index = Number(b.dataset.idx); store.set('index', S.index);
    hideOverlay(); startMode('campaign', true);
  });
}

function showHelp() {
  showOverlay('How to play', 'Two pictures. One of them is lying, a little.',
    `<ul class="howto">
      <li>Click a difference in <b>either</b> picture — gold rings mark it on both.</li>
      <li>Twelve kinds of lie: vanished, appeared, colour, size, moved, flipped, pattern, count, light, number, shape and shadow.</li>
      <li>Streaks raise your multiplier to ×5. Mistakes cost 40, hints 150 (free in Zen and Lens).</li>
      <li><b>Campaign</b> 160 puzzles · <b>Daily</b> one seeded puzzle a day · <b>Zen</b> no timer · <b>Blitz</b> 90-second chains · <b>Hint Lens</b> magnifier, 9 differences.</li>
      <li>Keys: <b>H</b> hint · <b>Z</b> lens · <b>P</b> pause · <b>L</b> atlas · <b>N</b> next · <b>M</b> mute · <b>Esc</b> close.</li>
    </ul>`,
    [{ label: 'Start looking', gold: true, fn: hideOverlay }]);
}

function togglePause() {
  if (S.over) return;
  S.paused = !S.paused;
  if (S.paused) {
    S.elapsedBefore = elapsed();
    showOverlay('Paused', 'The pictures will wait. They are good at that.', '',
      [{ label: '▶ Resume', gold: true, fn: () => { hideOverlay(); togglePause(); } }]);
  } else {
    S.startedAt = performance.now();
  }
  $('btn-pause').textContent = S.paused ? '▶ Resume' : '❚❚ Pause';
}

document.querySelectorAll('.mode').forEach((b) => b.onclick = () => { sfx.click(); startMode(b.dataset.mode); });
$('btn-hint').onclick = useHint;
$('btn-lens').onclick = () => {
  S.lensOn = !S.lensOn;
  $('btn-lens').classList.toggle('on', S.lensOn);
  if (!S.lensOn) lens.style.display = 'none';
  setMessage(S.lensOn ? 'Lens on — hover either picture to magnify.' : 'Lens off.');
};
$('btn-pause').onclick = togglePause;
$('btn-restart').onclick = () => startMode(S.mode, true);
$('btn-levels').onclick = showAtlas;
$('btn-next').onclick = nextPuzzle;
$('btn-sound').onclick = () => {
  setMuted(!isMuted());
  $('btn-sound').textContent = isMuted() ? '♪ Sound off' : '♪ Sound on';
  if (!isMuted()) sfx.click();
};
$('overlay').addEventListener('click', (ev) => { if (ev.target === $('overlay')) hideOverlay(); });
document.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'z') $('btn-lens').click();
  else if (k === 'p') togglePause();
  else if (k === 'l') showAtlas();
  else if (k === 'n' && S.won) nextPuzzle();
  else if (k === 'm') $('btn-sound').click();
  else if (k === '?') showHelp();
  else if (k === 'escape') hideOverlay();
});

// Render loop: static scenes from offscreen, animated markers/hints/fx on top.
let lastTickSecond = -1;
function frame(now) {
  requestAnimationFrame(frame);
  if (!S.puzzle) return;
  for (const [ctx, off, panel] of [[ctxA, offA, 'a'], [ctxB, offB, 'b']]) {
    ctx.drawImage(off, 0, 0);
    for (const d of S.puzzle.diffs) {
      if (!S.found.has(d.id)) continue;
      const age = Math.min(1, (now - (S.foundAt.get(d.id) || now)) / 320);
      const pop = 1 - Math.pow(1 - age, 3);
      drawMarker(ctx, panel === 'a' ? d.ax : d.bx, panel === 'a' ? d.ay : d.by, d.r, pop);
    }
    if (S.hintId != null && now < S.hintUntil) {
      const d = S.puzzle.diffs[S.hintId];
      drawHintPulse(ctx, panel === 'a' ? d.ax : d.bx, panel === 'a' ? d.ay : d.by, d.r, now / 1000);
    }
    for (const m of S.mistakesFx.filter((m) => m.panel === panel))
      drawMistake(ctx, m.x, m.y, (now - m.at) / 650);
  }
  S.mistakesFx = S.mistakesFx.filter((m) => now - m.at < 650);
  // fx particles
  ctxFx.clearRect(0, 0, fx.width, fx.height);
  S.particles = S.particles.filter((p) => p.life > 0);
  for (const p of S.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += p.rect ? 0.045 : 0.09; p.life -= 0.011;
    ctxFx.save(); ctxFx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctxFx.fillStyle = p.c;
    if (p.rect) {
      p.rot += p.vr;
      ctxFx.translate(p.x, p.y); ctxFx.rotate(p.rot);
      ctxFx.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1);
    } else {
      ctxFx.beginPath(); ctxFx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctxFx.fill();
    }
    ctxFx.restore();
  }
  // timers
  if (S.staged) return;
  if (S.mode === 'zen') {
    $('timer').textContent = '∞'; $('timer-label').textContent = 'zen';
  } else if (S.mode === 'blitz' && !S.over) {
    if (!S.paused) S.blitzLeft -= 1 / 60;
    $('timer').textContent = fmtTime(Math.max(0, S.blitzLeft));
    $('timer-label').textContent = 'blitz left';
    $('timer').style.color = S.blitzLeft < 12 ? '#ef476f' : '';
    const sec = Math.ceil(S.blitzLeft);
    if (sec !== lastTickSecond && sec <= 5 && sec > 0) { lastTickSecond = sec; sfx.tick(); }
    if (S.blitzLeft <= 0 && !S.over) {
      S.over = true;
      showOverlay('Time!', `Blitz over — you chained ${S.blitzChain} puzzle${S.blitzChain === 1 ? '' : 's'}.`,
        `<div class="stat-row"><span>Score <b>${S.score.toLocaleString('en-US')}</b></span><span>Chain <b>${S.blitzChain}</b></span></div>`,
        [{ label: '↺ Blitz again', gold: true, fn: () => { hideOverlay(); startMode('blitz'); } },
         { label: 'Campaign', fn: () => { hideOverlay(); startMode('campaign'); } }]);
    }
  } else {
    $('timer').textContent = fmtTime(elapsed());
    $('timer-label').textContent = S.mode === 'daily' ? 'daily time' : 'time';
    $('timer').style.color = '';
  }
}

// Staged screenshots (?shot=1..4): deterministic puzzles, several found,
// several still hiding, HUD mid-game. Also used by shots.json.
function stageShot(n) {
  S.staged = true;
  const shots = {
    1: { mode: 'campaign', index: 5, found: 3, score: 1250, streak: 3, time: '1:24',
         msg: '<b>+200</b> — a colour changed. <b>{left}</b> still hiding.' },
    2: { mode: 'campaign', index: 21, found: 4, score: 2100, streak: 4, time: '2:07',
         msg: '<b>+200</b> — a light toggled. <b>{left}</b> still hiding.' },
    3: { mode: 'daily', found: 4, score: 1750, streak: 2, time: '1:48',
         msg: '<b>+100</b> — something vanished. <b>{left}</b> still hiding.' },
    4: { mode: 'blitz', found: 3, score: 3400, streak: 6, time: '0:47',
         msg: '<b>+300</b> — a pattern changed. <b>{left}</b> still hiding. Chain 4!' },
  };
  const cfg = shots[n] || shots[1];
  if (cfg.mode === 'campaign') { S.index = cfg.index; startMode('campaign', true); }
  else if (cfg.mode === 'daily') {
    startMode('daily', true);
    // re-stage daily onto the reef for colour variety, same 8-diff shape
    loadPuzzle(freePuzzle('daily-shot-reef', 4, 8), 'Daily puzzle · Coral Reef · 8 differences');
  } else {
    S.blitzChain = 3;
    document.querySelectorAll('.mode').forEach((b) => b.classList.toggle('active', b.dataset.mode === 'blitz'));
    S.mode = 'blitz';
    loadPuzzle(freePuzzle('blitz-shot-clockwork', 9, 6), 'Blitz chain 4 · +8s per find');
  }
  S.score = cfg.score; S.streak = cfg.streak;
  S.puzzle.diffs.slice(0, cfg.found).forEach((d) => {
    S.found.add(d.id); S.foundAt.set(d.id, performance.now() - 1000);
  });
  $('timer').textContent = cfg.time;
  $('timer-label').textContent = cfg.mode === 'blitz' ? 'blitz left' : 'time';
  setMessage(cfg.msg.replace('{left}', S.puzzle.diffs.length - S.found.size));
  updateHud();
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) stageShot(Number(params.get('shot')) || 1);
else startMode('campaign');
requestAnimationFrame(frame);
