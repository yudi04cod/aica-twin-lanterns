// Aica Twin Lanterns - a spot-the-difference game.
// Two near-identical festival pictures sit side by side; click (or move the
// keyboard reticle and press Enter) on every spot where they differ.

import { FEATURES, PALETTES, SCENE_W, SCENE_H, drawScene } from './scene.js';

const W = 1280;
const H = 720;
const PANELS = [
  { x: 36, y: 116, w: 592, h: 496 },
  { x: 652, y: 116, w: 592, h: 496 },
];

const LEVELS = [
  {
    name: 'Round 1 - Harbour Dusk', palette: 0, seed: 11, time: 90, hints: 3,
    diffs: ['moon', 'cat', 'sailStripe', 'bigLantern', 'awning'],
  },
  {
    name: 'Round 2 - Festival Peak', palette: 1, seed: 23, time: 105, hints: 3,
    diffs: ['firework', 'flag', 'sign', 'stringLamp', 'fish', 'pagodaWin', 'floatLamp'],
  },
  {
    name: 'Round 3 - Moonrise Finale', palette: 2, seed: 37, time: 120, hints: 2,
    diffs: ['shooting', 'brightStar', 'bridgeLamp', 'drum', 'moon', 'cat', 'sign', 'sailStripe', 'bigLantern'],
  },
];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  mode: 'title', // title | playing | paused | clear | win | lose
  level: 0,
  found: new Set(),
  score: 0,
  mistakes: 0,
  hintsLeft: 0,
  timeLeft: 0,
  hintUntil: 0,
  hintId: null,
  flashes: [], // {x, y, ok, until} in logical canvas coords
  message: '',
  messageUntil: 0,
  reticle: { x: W / 2, y: 360, visible: false },
  muted: false,
  lastTick: performance.now(),
  totalFound: 0,
};

function level() {
  return LEVELS[state.level];
}

function remaining() {
  return level().diffs.length - state.found.size;
}

function announce(text) {
  statusEl.textContent = text;
}

function startLevel(index, keepScore) {
  state.level = index;
  state.found = new Set();
  state.hintsLeft = level().hints;
  state.timeLeft = level().time;
  state.hintId = null;
  state.flashes = [];
  if (!keepScore) {
    state.score = 0;
    state.mistakes = 0;
    state.totalFound = 0;
  }
  state.mode = 'playing';
  state.message = level().name + ': find ' + level().diffs.length + ' differences!';
  state.messageUntil = performance.now() + 2600;
  announce(state.message);
}

function endRound(won) {
  if (won) {
    const bonus = Math.ceil(state.timeLeft) * 10;
    state.score += bonus;
    if (state.level === LEVELS.length - 1) {
      state.mode = 'win';
      announce('You found every difference. Final score ' + state.score + '.');
    } else {
      state.mode = 'clear';
      announce('Round clear! Time bonus ' + bonus + '.');
    }
    playArpeggio();
  } else {
    state.mode = 'lose';
    announce('Time up. ' + remaining() + ' differences were still hidden.');
    playBuzz();
  }
}

// ---------- sound: tiny WebAudio synth, no audio files ----------
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function tone(freq, dur, type, gain, when) {
  if (state.muted || !audioCtx) return;
  const t0 = audioCtx.currentTime + (when || 0);
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(gain || 0.12, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function playChime() {
  tone(880, 0.22, 'sine', 0.14, 0);
  tone(1318, 0.3, 'sine', 0.1, 0.07);
}

function playBuzz() {
  tone(160, 0.28, 'sawtooth', 0.07, 0);
  tone(120, 0.32, 'sawtooth', 0.06, 0.05);
}

function playArpeggio() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.13, i * 0.11));
}

// ---------- input ----------
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

const BUTTONS = [
  { id: 'hint', label: 'Hint (H)', x: 36, y: 632, w: 150, h: 52 },
  { id: 'pause', label: 'Pause (P)', x: 202, y: 632, w: 150, h: 52 },
  { id: 'restart', label: 'Restart (R)', x: 368, y: 632, w: 170, h: 52 },
  { id: 'sound', label: 'Sound (M)', x: 554, y: 632, w: 150, h: 52 },
];

function pressButton(id) {
  ensureAudio();
  if (id === 'hint') useHint();
  else if (id === 'pause') togglePause();
  else if (id === 'restart') startLevel(0, false);
  else if (id === 'sound') {
    state.muted = !state.muted;
    state.message = state.muted ? 'Sound off' : 'Sound on';
    state.messageUntil = performance.now() + 1400;
  }
}

function togglePause() {
  if (state.mode === 'playing') {
    state.mode = 'paused';
    announce('Paused.');
  } else if (state.mode === 'paused') {
    state.mode = 'playing';
    announce('Resumed. ' + remaining() + ' differences remain.');
  }
}

function useHint() {
  if (state.mode !== 'playing') return;
  if (state.hintsLeft <= 0) {
    state.message = 'No hints left this round.';
    state.messageUntil = performance.now() + 1600;
    return;
  }
  const unfound = level().diffs.filter((id) => !state.found.has(id));
  if (unfound.length === 0) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 150);
  state.hintId = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 1800;
  tone(660, 0.18, 'triangle', 0.1, 0);
  announce('Hint shown. ' + state.hintsLeft + ' hints left.');
}

function guessAt(lx, ly) {
  if (state.mode !== 'playing') return;
  for (const panel of PANELS) {
    if (lx < panel.x || lx > panel.x + panel.w || ly < panel.y || ly > panel.y + panel.h) continue;
    const sx = ((lx - panel.x) / panel.w) * SCENE_W;
    const sy = ((ly - panel.y) / panel.h) * SCENE_H;
    for (const id of level().diffs) {
      if (state.found.has(id)) continue;
      const f = FEATURES.find((feat) => feat.id === id);
      if (Math.hypot(sx - f.x, sy - f.y) <= f.r + 8) {
        state.found.add(id);
        state.totalFound += 1;
        state.score += 200;
        if (state.hintId === id) state.hintId = null;
        state.flashes.push({ x: lx, y: ly, ok: true, until: performance.now() + 650 });
        state.message = 'Found: ' + f.label + ' (+200)';
        state.messageUntil = performance.now() + 2200;
        playChime();
        announce('Found one. ' + remaining() + ' differences remain.');
        if (remaining() === 0) endRound(true);
        return;
      }
    }
    // A click inside a picture that hits nothing: penalty.
    state.mistakes += 1;
    state.score = Math.max(0, state.score - 50);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.flashes.push({ x: lx, y: ly, ok: false, until: performance.now() + 650 });
    state.message = 'Not a difference. -50 points, -5 seconds.';
    state.messageUntil = performance.now() + 1800;
    playBuzz();
    announce('Wrong spot. ' + remaining() + ' differences remain.');
    if (state.timeLeft <= 0) endRound(false);
    return;
  }
}

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = toLogical(event);
  state.reticle.visible = false;
  if (state.mode === 'title') {
    startLevel(0, false);
    return;
  }
  if (state.mode === 'clear') {
    startLevel(state.level + 1, true);
    return;
  }
  if (state.mode === 'win' || state.mode === 'lose') {
    startLevel(0, false);
    return;
  }
  if (state.mode === 'paused') {
    togglePause();
    return;
  }
  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  guessAt(p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  ensureAudio();
  if (key === 'enter' || key === ' ') {
    event.preventDefault();
    if (state.mode === 'title' || state.mode === 'win' || state.mode === 'lose') startLevel(0, false);
    else if (state.mode === 'clear') startLevel(state.level + 1, true);
    else if (state.mode === 'paused') togglePause();
    else if (state.reticle.visible) guessAt(state.reticle.x, state.reticle.y);
    return;
  }
  if (key === 'h') pressButton('hint');
  else if (key === 'p') pressButton('pause');
  else if (key === 'r') pressButton('restart');
  else if (key === 'm') pressButton('sound');
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    state.reticle.visible = true;
    const step = event.shiftKey ? 42 : 14;
    if (key === 'arrowleft') state.reticle.x -= step;
    if (key === 'arrowright') state.reticle.x += step;
    if (key === 'arrowup') state.reticle.y -= step;
    if (key === 'arrowdown') state.reticle.y += step;
    state.reticle.x = Math.max(20, Math.min(W - 20, state.reticle.x));
    state.reticle.y = Math.max(100, Math.min(H - 90, state.reticle.y));
  }
});

// ---------- drawing ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || '600') + ' ' + size + 'px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#171233');
  g.addColorStop(1, '#0b0820');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawHud(now) {
  text('AICA TWIN LANTERNS', 36, 34, 25, '#ffd166', 'left', '800');
  text(level().name, 36, 68, 19, '#cfd6ff', 'left', '600');

  // The remaining counter: the heart of the HUD.
  const rem = remaining();
  rr(470, 14, 340, 76, 16);
  ctx.fillStyle = '#241b4d';
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text('DIFFERENCES REMAINING', W / 2, 36, 15, '#9fb0ff', 'center', '700');
  text(String(rem), W / 2 - 82, 68, 38, '#ffffff', 'center', '800');
  text('of ' + level().diffs.length + '  ·  found ' + state.found.size, W / 2 - 48, 70, 18, '#cfd6ff', 'left', '600');
  // Progress pips.
  level().diffs.forEach((id, i) => {
    const x = W / 2 - (level().diffs.length - 1) * 13 + i * 26;
    ctx.beginPath();
    ctx.arc(x, 98, 7, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(id) ? '#7bf1a8' : '#3a3170';
    ctx.fill();
    ctx.strokeStyle = '#8f9be0';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  });

  text('Score ' + state.score, 1244, 34, 24, '#ffffff', 'right', '800');
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const urgent = secs <= 15 && state.mode === 'playing';
  text('Time ' + secs + 's', 1244, 68, 21, urgent && Math.floor(now / 400) % 2 === 0 ? '#ff6b6b' : '#cfd6ff', 'right', '700');
  // Timer bar.
  rr(994, 86, 250, 9, 4);
  ctx.fillStyle = '#2c2460';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, state.timeLeft / level().time));
  rr(994, 86, 250 * frac, 9, 4);
  ctx.fillStyle = urgent ? '#ff6b6b' : '#ffd166';
  ctx.fill();
  text('Hints ' + state.hintsLeft + '  ·  Misses ' + state.mistakes, 36, 98, 16, '#9fb0ff', 'left', '600');
}

function drawPanels(now) {
  const pal = PALETTES[level().palette];
  const altered = new Set(level().diffs);
  PANELS.forEach((panel, i) => {
    // Frame and label.
    rr(panel.x - 5, panel.y - 5, panel.w + 10, panel.h + 10, 18);
    ctx.fillStyle = '#0d0a24';
    ctx.fill();
    ctx.strokeStyle = i === 0 ? '#5a4fa3' : '#b98a2f';
    ctx.lineWidth = 3;
    ctx.stroke();
    drawScene(ctx, panel.x, panel.y, panel.w, panel.h, pal, level().seed, i === 0 ? new Set() : altered, now);
    rr(panel.x + 14, panel.y + 12, 118, 30, 15);
    ctx.fillStyle = 'rgba(10,8,32,0.72)';
    ctx.fill();
    text(i === 0 ? 'ORIGINAL' : 'TWIN', panel.x + 73, panel.y + 28, 16, '#ffe9b8', 'center', '800');
  });

  // Markers on found differences, mirrored on both pictures.
  for (const id of state.found) {
    const f = FEATURES.find((feat) => feat.id === id);
    for (const panel of PANELS) {
      const mx = panel.x + (f.x / SCENE_W) * panel.w;
      const my = panel.y + (f.y / SCENE_H) * panel.h;
      ctx.save();
      ctx.shadowColor = '#7bf1a8';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = '#7bf1a8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(mx, my, f.r * (panel.w / SCENE_W) + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#7bf1a8';
      ctx.beginPath();
      ctx.arc(mx, my - f.r * (panel.w / SCENE_W) - 6, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0b3d22';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx - 5, my - f.r * (panel.w / SCENE_W) - 6);
      ctx.lineTo(mx - 1.5, my - f.r * (panel.w / SCENE_W) - 2);
      ctx.lineTo(mx + 6, my - f.r * (panel.w / SCENE_W) - 11);
      ctx.stroke();
    }
  }

  // Hint ring pulses around one unfound difference on both pictures.
  if (state.hintId && now < state.hintUntil) {
    const f = FEATURES.find((feat) => feat.id === state.hintId);
    const pulse = 1 + 0.16 * Math.sin(now * 0.012);
    for (const panel of PANELS) {
      const mx = panel.x + (f.x / SCENE_W) * panel.w;
      const my = panel.y + (f.y / SCENE_H) * panel.h;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(mx, my, (f.r + 14) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Click flashes.
  state.flashes = state.flashes.filter((fl) => now < fl.until);
  for (const fl of state.flashes) {
    const a = Math.max(0, (fl.until - now) / 650);
    ctx.globalAlpha = a;
    ctx.strokeStyle = fl.ok ? '#7bf1a8' : '#ff6b6b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(fl.x, fl.y, 30 - a * 12, 0, Math.PI * 2);
    ctx.stroke();
    if (!fl.ok) {
      ctx.beginPath();
      ctx.moveTo(fl.x - 11, fl.y - 11);
      ctx.lineTo(fl.x + 11, fl.y + 11);
      ctx.moveTo(fl.x + 11, fl.y - 11);
      ctx.lineTo(fl.x - 11, fl.y + 11);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Keyboard reticle.
  if (state.reticle.visible && state.mode === 'playing') {
    const { x, y } = state.reticle;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 30, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 30, y);
    ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 30);
    ctx.stroke();
  }
}

function drawBottomBar(now) {
  for (const b of BUTTONS) {
    rr(b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = '#241b4d';
    ctx.fill();
    ctx.strokeStyle = '#5a4fa3';
    ctx.lineWidth = 2;
    ctx.stroke();
    const label = b.id === 'hint' ? 'Hint (H) · ' + state.hintsLeft
      : b.id === 'pause' ? (state.mode === 'paused' ? 'Resume (P)' : 'Pause (P)')
      : b.id === 'sound' ? (state.muted ? 'Sound off (M)' : 'Sound (M)')
      : b.label;
    text(label, b.x + b.w / 2, b.y + b.h / 2 + 1, 18, '#e6e9ff', 'center', '700');
  }
  if (now < state.messageUntil && state.message) {
    text(state.message, 1244, 646, 19, '#ffe9b8', 'right', '700');
  } else {
    text('Click a difference in either picture · arrows + Enter also work', 1244, 646, 17, '#9fb0ff', 'right', '600');
  }
  text('Wrong click: -50 pts, -5s · Hint: -150 pts · Find: +200', 1244, 676, 15, '#6f7cc4', 'right', '600');
}

function drawOverlay(title, lines, accent) {
  ctx.fillStyle = 'rgba(8,6,26,0.78)';
  ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 360, 150, 720, 420, 24);
  ctx.fillStyle = '#1b1444';
  ctx.fill();
  ctx.strokeStyle = accent || '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(title, W / 2, 222, 46, '#ffd166', 'center', '800');
  lines.forEach((line, i) => {
    text(line, W / 2, 292 + i * 38, 21, '#e6e9ff', 'center', '600');
  });
}

function draw(now) {
  drawBackground();
  drawHud(now);
  drawPanels(now);
  drawBottomBar(now);

  if (state.mode === 'title') {
    drawOverlay('Aica Twin Lanterns', [
      'Two festival pictures, side by side - almost identical.',
      'Click every spot where the TWIN differs from the ORIGINAL.',
      '3 rounds · 5, then 7, then 9 differences · beat the clock.',
      'Wrong clicks cost points and time. Hints are precious.',
      '',
      'Click or press Enter to start',
    ]);
  } else if (state.mode === 'paused') {
    drawOverlay('Paused', [
      remaining() + ' differences still hiding.',
      'Score ' + state.score + ' · Time left ' + Math.ceil(state.timeLeft) + 's',
      '',
      'Click or press P to resume',
    ], '#5a4fa3');
  } else if (state.mode === 'clear') {
    drawOverlay('Round Clear!', [
      'Every difference found in ' + level().name + '.',
      'Score ' + state.score + ' · Misses ' + state.mistakes,
      '',
      'Click or press Enter for the next round',
    ], '#7bf1a8');
  } else if (state.mode === 'win') {
    drawOverlay('Festival Master!', [
      'You found all ' + state.totalFound + ' differences across 3 rounds.',
      'Final score ' + state.score + ' · Misses ' + state.mistakes,
      '',
      'Click or press Enter to play again',
    ], '#7bf1a8');
  } else if (state.mode === 'lose') {
    const missed = level().diffs
      .filter((id) => !state.found.has(id))
      .map((id) => FEATURES.find((f) => f.id === id).label);
    drawOverlay('The Lanterns Dim...', [
      'Time up in ' + level().name + '.',
      'Still hidden: ' + missed.slice(0, 3).join('; ') + (missed.length > 3 ? '; ...' : ''),
      'Score ' + state.score,
      '',
      'Click or press Enter to try again',
    ], '#ff6b6b');
  }
}

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.mode === 'playing' && !shot) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endRound(false);
    }
  }
  draw(now);
  requestAnimationFrame(frame);
}

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale * (window.devicePixelRatio || 1));
  canvas.height = Math.round(H * scale * (window.devicePixelRatio || 1));
  canvas.style.width = Math.round(W * scale) + 'px';
  canvas.style.height = Math.round(H * scale) + 'px';
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
}

window.addEventListener('resize', resize);
resize();

// Screenshot staging: ?shot=start|play|play2|end renders a fixed, honest
// mid-game state (real markers, real counter) for the entry screenshots.
if (shot === 'start') {
  state.mode = 'title';
} else if (shot === 'play') {
  startLevel(0, false);
  state.found = new Set(['moon', 'bigLantern']);
  state.totalFound = 2;
  state.score = 400;
  state.timeLeft = 64;
  state.message = 'Found: the great lantern changed colour (+200)';
  state.messageUntil = performance.now() + 60000;
} else if (shot === 'play2') {
  startLevel(1, false);
  state.found = new Set(['firework', 'sign', 'fish']);
  state.totalFound = 8;
  state.score = 1850;
  state.mistakes = 1;
  state.hintsLeft = 2;
  state.timeLeft = 78;
  state.hintId = 'flag';
  state.hintUntil = performance.now() + 60000;
  state.message = 'Hint shown - one difference is ringed in gold.';
  state.messageUntil = performance.now() + 60000;
} else if (shot === 'end') {
  startLevel(2, false);
  state.found = new Set(level().diffs);
  state.totalFound = 21;
  state.score = 5120;
  state.mistakes = 2;
  state.timeLeft = 41;
  state.mode = 'win';
}

announce('Aica Twin Lanterns. Click or press Enter to start.');
requestAnimationFrame(frame);
