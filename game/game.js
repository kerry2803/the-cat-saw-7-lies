// The Cat Saw 7 Lies — game logic.
// Miso the witness cat sits between the two panels and always stares at the
// quadrant hiding the next lie. Tap either panel; the ring mirrors on both.
import {
  PANEL_W, PANEL_H, RING_RADIUS, TOTAL_ROOMS,
  generateRoom, hitTest, catGaze, drawRoomPanel,
} from './rooms.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot'); // deterministic screenshot states: cover|map|hint|complete

const state = {
  roomIndex: 0,
  mode: 7,
  pace: 'relax',
  room: null,
  found: new Set(),
  revealed: new Set(),
  hintsLeft: 3,
  hintId: null,
  mistakes: 0,
  finished: false,
  secondsLeft: 60,
  timerId: null,
  wrongMark: null,
  completed: {}, // roomIndex -> stars
};

function loadProgress() {
  if (SHOT) return;
  try {
    const raw = localStorage.getItem('catSawLies.v1');
    if (raw) state.completed = JSON.parse(raw).completed || {};
  } catch { /* private mode: play without saving */ }
}
function saveProgress() {
  if (SHOT) return;
  try { localStorage.setItem('catSawLies.v1', JSON.stringify({ completed: state.completed })); } catch { /* ignore */ }
}

function startRoom(roomIndex, mode = state.mode) {
  state.roomIndex = ((roomIndex % TOTAL_ROOMS) + TOTAL_ROOMS) % TOTAL_ROOMS;
  state.mode = mode;
  state.room = generateRoom(state.roomIndex, mode);
  state.found = new Set();
  state.revealed = new Set();
  state.hintsLeft = 3;
  state.hintId = null;
  state.mistakes = 0;
  state.finished = false;
  state.wrongMark = null;
  state.secondsLeft = 60;
  stopTimer();
  if (state.pace === 'blitz' && !SHOT) startTimer();
  document.querySelectorAll('.mode-btn').forEach((b) =>
    b.classList.toggle('is-active', Number(b.dataset.mode) === mode));
  $('banner').hidden = true;
  log(`Tap either panel where the rooms disagree. <b>Miso's stare</b> points at the quadrant hiding a lie.`);
  redraw();
}

function starsFor() {
  let stars = 3;
  if (state.hintsLeft < 3) stars -= 1;
  if (state.mistakes >= 3) stars -= 1;
  return Math.max(1, stars);
}

function finishRoom(won) {
  state.finished = true;
  stopTimer();
  const banner = $('banner');
  if (won) {
    const stars = starsFor();
    if (!state.completed[state.roomIndex] || state.completed[state.roomIndex] < stars) {
      state.completed[state.roomIndex] = stars;
      saveProgress();
    }
    banner.innerHTML = `<span class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span> Room cleared — all ${state.mode} lies caught. Miso approves.`;
  } else {
    banner.innerHTML = `The room confesses — missed lies are ringed in blue. Miso saw them all along.`;
    banner.style.background = '#4361ee';
  }
  if (won) banner.style.background = '#2a9d8f';
  banner.hidden = false;
  redraw();
}

/** One tap, on either panel, in panel coordinates. Returns what happened. */
function tapAt(x, y, side) {
  if (state.finished) return 'finished';
  const hit = hitTest(state.room.mutations, state.found, x, y);
  if (hit) {
    state.found.add(hit.id);
    if (state.hintId === hit.id) state.hintId = null;
    state.wrongMark = null;
    pop(660 + state.found.size * 60);
    log(`Caught! <b>${cap(hit.label)}</b> — ${state.found.size} of ${state.mode}.`);
    if (state.found.size === state.mode) { finishRoom(true); return 'won'; }
    redraw();
    return 'found';
  }
  state.mistakes += 1;
  state.wrongMark = { x, y, side };
  const canvas = side === 'left' ? $('panelLeft') : $('panelRight');
  canvas.classList.remove('shake');
  void canvas.offsetWidth;
  canvas.classList.add('shake');
  log(`No lie there — Miso blinks slowly. (${state.mistakes} wrong tap${state.mistakes > 1 ? 's' : ''}, no lives lost)`);
  redraw();
  return 'wrong';
}

function useHint() {
  if (state.finished || state.hintsLeft <= 0) return;
  const next = state.room.mutations.find((m) => !state.found.has(m.id));
  if (!next) return;
  state.hintsLeft -= 1;
  state.hintId = next.id;
  log(`Miso puts a paw on it: <b>${cap(next.label)}</b>. (hint rings in amber, costs a star)`);
  redraw();
}

function revealAll() {
  if (state.finished) return;
  for (const m of state.room.mutations) {
    if (!state.found.has(m.id)) state.revealed.add(m.id);
  }
  finishRoom(false);
}

function startTimer() {
  stopTimer();
  state.timerId = setInterval(() => {
    state.secondsLeft -= 1;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      redraw();
      revealAll();
      log('Blitz time up — the room confesses.');
      return;
    }
    redraw();
  }, 1000);
}
function stopTimer() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = null;
}

let audioCtx = null;
function pop(freq) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.2);
  } catch { /* sound is optional */ }
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function log(html) { $('lieLog').innerHTML = html; }

// ------------------------------------------------------------------ drawing
function drawRing(ctx, m, style) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(m.x, m.y, RING_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.stroke();
  ctx.beginPath();
  ctx.arc(m.x, m.y, RING_RADIUS, 0, Math.PI * 2);
  if (style === 'hint') ctx.setLineDash([10, 8]);
  ctx.strokeStyle = style === 'found' ? '#1d9e75' : style === 'hint' ? '#f4841f' : '#4361ee';
  ctx.lineWidth = 6; ctx.stroke();
  ctx.setLineDash([]);
  // badge: meaning is never colour alone
  const bx = m.x + RING_RADIUS * 0.72;
  const by = m.y - RING_RADIUS * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2);
  ctx.fillStyle = style === 'found' ? '#1d9e75' : style === 'hint' ? '#f4841f' : '#4361ee';
  ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '900 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(style === 'found' ? '✓' : style === 'hint' ? '?' : '!', bx, by + 1);
  ctx.restore();
}

function drawPanel(canvas, side) {
  const ctx = canvas.getContext('2d');
  drawRoomPanel(ctx, state.room, side);
  for (const m of state.room.mutations) {
    if (state.found.has(m.id)) drawRing(ctx, m, 'found');
    else if (state.revealed.has(m.id)) drawRing(ctx, m, 'revealed');
    else if (state.hintId === m.id) drawRing(ctx, m, 'hint');
  }
  if (state.wrongMark && state.wrongMark.side === side) {
    const { x, y } = state.wrongMark;
    ctx.save();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
    ctx.stroke();
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
    ctx.stroke();
    ctx.restore();
  }
}

/** Miso: ears, whiskers, and pupils that track the next lie's quadrant. */
function drawCat(gaze) {
  const canvas = $('catCanvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const cx = 52; const cy = 58;
  // The whole face turns toward the lie's quadrant, not just the pupils,
  // so the stare reads at contact-sheet size.
  const fx = gaze.dx * 7; const fy = gaze.dy * 3;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // tail
  ctx.strokeStyle = '#e8873a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(cx + 30, cy + 48);
  ctx.quadraticCurveTo(cx + 52, cy + 30, cx + 44, cy + 2); ctx.stroke();
  ctx.strokeStyle = '#3d2b23'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(cx + 30, cy + 48);
  ctx.quadraticCurveTo(cx + 52, cy + 30, cx + 44, cy + 2); ctx.stroke();
  // body
  ctx.beginPath(); ctx.ellipse(cx, cy + 42, 30, 20, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f4a259'; ctx.fill(); ctx.strokeStyle = '#3d2b23'; ctx.lineWidth = 3; ctx.stroke();
  // ears: the ear on the lie's side perks up and tilts toward it
  for (const dir of [-1, 1]) {
    const perk = dir === gaze.dx ? 5 : 0;
    ctx.beginPath();
    ctx.moveTo(cx + dir * 34 + fx * 0.4, cy - 22);
    ctx.lineTo(cx + dir * 40 + fx * 0.7, cy - 54 - perk);
    ctx.lineTo(cx + dir * 8 + fx * 0.4, cy - 38);
    ctx.closePath();
    ctx.fillStyle = '#f4a259'; ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + dir * 30 + fx * 0.4, cy - 28);
    ctx.lineTo(cx + dir * 34 + fx * 0.7, cy - 46 - perk);
    ctx.lineTo(cx + dir * 15 + fx * 0.4, cy - 36);
    ctx.closePath();
    ctx.fillStyle = '#ef7d9b'; ctx.fill();
  }
  // head
  ctx.beginPath(); ctx.ellipse(cx, cy, 42, 36, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f4a259'; ctx.fill(); ctx.strokeStyle = '#3d2b23'; ctx.lineWidth = 3.5; ctx.stroke();
  // forehead stripes follow the turned face
  ctx.strokeStyle = '#c96a24'; ctx.lineWidth = 4;
  for (const off of [-14, 0, 14]) {
    ctx.beginPath(); ctx.moveTo(cx + off + fx * 0.7, cy - 34); ctx.lineTo(cx + off + fx * 0.7, cy - 22); ctx.stroke();
  }
  // eyes: pupils pushed hard into the lie's corner of each eye
  for (const dir of [-1, 1]) {
    const ex = cx + dir * 17 + fx; const ey = cy - 6 + fy;
    ctx.beginPath(); ctx.ellipse(ex, ey, 11, 12.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#3d2b23'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ex + gaze.dx * 6.2, ey + gaze.dy * 4.8, 4.4, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#22301f'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + gaze.dx * 6.2 - 1.5, ey + gaze.dy * 4.8 - 2.5, 1.6, 0, Math.PI * 2);
    ctx.fillStyle = '#fff'; ctx.fill();
  }
  // nose + mouth, shifted with the turned face
  ctx.beginPath();
  ctx.moveTo(cx + fx - 5, cy + fy + 9); ctx.lineTo(cx + fx + 5, cy + fy + 9); ctx.lineTo(cx + fx, cy + fy + 15); ctx.closePath();
  ctx.fillStyle = '#e56b8c'; ctx.fill(); ctx.strokeStyle = '#3d2b23'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#3d2b23'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx + fx - 6, cy + fy + 14, 6, 0.15 * Math.PI, 0.95 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + fx + 6, cy + fy + 14, 6, 0.05 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // whiskers lean toward the lie too
  ctx.lineWidth = 2;
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + fx + dir * 24, cy + fy + 8 + i * 6);
      ctx.lineTo(cx + fx + dir * 44, cy + fy + 2 + i * 8 + gaze.dy * 3);
      ctx.stroke();
    }
  }
  // raised paw on the lie's side, high for up-quadrants, low for down
  if (gaze.dx !== 0) {
    const px = cx + gaze.dx * 40;
    const py = cy + (gaze.dy < 0 ? 4 : 42);
    ctx.beginPath();
    ctx.ellipse(px, py, 11, 9, gaze.dx * gaze.dy * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#f4a259'; ctx.fill(); ctx.strokeStyle = '#3d2b23'; ctx.lineWidth = 3; ctx.stroke();
    ctx.lineWidth = 2;
    for (const off of [-4.5, 0, 4.5]) {
      ctx.beginPath();
      ctx.moveTo(px + off, py - 6);
      ctx.lineTo(px + off, py - 1);
      ctx.stroke();
    }
  }
}

function redraw() {
  drawPanel($('panelLeft'), 'left');
  drawPanel($('panelRight'), 'right');
  const gaze = catGaze(state.room.mutations, state.found);
  drawCat(state.finished && state.revealed.size ? { dx: 0, dy: 0 } : gaze);
  $('speech').textContent = state.finished
    ? (state.revealed.size ? 'Miso knew. Miso always knows.' : 'Miso purrs — every lie caught!')
    : gaze.words;
  $('counter').textContent = `${state.found.size} / ${state.mode}`;
  $('roomName').textContent = `${state.room.type.name} · Room ${state.roomIndex + 1} of ${TOTAL_ROOMS}`;
  $('roomSub').textContent = state.pace === 'blitz'
    ? 'Blitz — catch them before the clock does'
    : 'Relax mode — no clock, just Miso';
  $('hintsLeft').textContent = state.hintsLeft;
  const chip = $('timerChip');
  chip.hidden = state.pace !== 'blitz';
  chip.textContent = `0:${String(state.secondsLeft).padStart(2, '0')}`;
  const cleared = Object.keys(state.completed).length;
  $('progressText').textContent = `${cleared} of ${TOTAL_ROOMS} rooms cleared`;
  $('progressFill').style.width = `${(cleared / TOTAL_ROOMS) * 100}%`;
}

// ------------------------------------------------------------------ room map
function buildMap() {
  const grid = $('mapGrid');
  grid.innerHTML = '';
  for (let i = 0; i < TOTAL_ROOMS; i++) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'map-cell'
      + (state.completed[i] ? ' done' : '')
      + (i === state.roomIndex ? ' now' : '');
    cell.textContent = state.completed[i] ? '★'.repeat(state.completed[i]) : String(i + 1);
    cell.title = `Room ${i + 1}`;
    cell.addEventListener('click', () => {
      $('mapOverlay').hidden = true;
      startRoom(i);
    });
    grid.appendChild(cell);
  }
}

// ------------------------------------------------------------------ wiring
function panelTap(event, side) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * PANEL_W;
  const y = ((event.clientY - rect.top) / rect.height) * PANEL_H;
  tapAt(x, y, side);
}
$('panelLeft').addEventListener('click', (e) => panelTap(e, 'left'));
$('panelRight').addEventListener('click', (e) => panelTap(e, 'right'));
$('hintBtn').addEventListener('click', useHint);
$('revealBtn').addEventListener('click', revealAll);
$('nextBtn').addEventListener('click', () => startRoom(state.roomIndex + 1));
$('mapBtn').addEventListener('click', () => { buildMap(); $('mapOverlay').hidden = false; });
$('mapClose').addEventListener('click', () => { $('mapOverlay').hidden = true; });
$('dailyBtn').addEventListener('click', () => {
  const now = new Date();
  const daySeed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
  startRoom(daySeed % TOTAL_ROOMS);
  log('Today\'s daily room — same lies for everyone, all day.');
});
document.querySelectorAll('.mode-btn').forEach((b) =>
  b.addEventListener('click', () => startRoom(state.roomIndex, Number(b.dataset.mode))));
document.querySelectorAll('.pace-btn').forEach((b) =>
  b.addEventListener('click', () => {
    state.pace = b.dataset.pace;
    document.querySelectorAll('.pace-btn').forEach((x) => x.classList.toggle('is-active', x === b));
    startRoom(state.roomIndex);
  }));
document.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'n' || e.key === 'N') startRoom(state.roomIndex + 1);
  else if (e.key === 'r' || e.key === 'R') revealAll();
  else if (e.key === 'm' || e.key === 'M') { buildMap(); $('mapOverlay').hidden = !$('mapOverlay').hidden; }
  else if (['1', '2', '3', '4'].includes(e.key)) startRoom(state.roomIndex, [5, 7, 10, 12][Number(e.key) - 1]);
});

// ------------------------------------------------- deterministic shot states
// One shared progress story across all four shots: 37 rooms already cleared
// (rooms 2–39 except room 12), so cover/map/blitz all read 37 of 200 and
// clearing room 12 in the complete shot brings it to 38.
function seedShotProgress() {
  for (let i = 1; i <= 38; i++) {
    if (i !== 11) state.completed[i] = 1 + (i % 3);
  }
}
function applyShot() {
  if (SHOT === 'cover') {
    startRoom(0, 7); // Kitchen, room 1
    seedShotProgress();
    for (const m of state.room.mutations.slice(0, 3)) state.found.add(m.id);
    log('Caught 3 of 7 — <b>the room is lying</b>, and Miso saw every bit of it.');
    redraw();
  } else if (SHOT === 'map') {
    startRoom(23, 10);
    seedShotProgress();
    buildMap();
    $('mapOverlay').hidden = false;
    redraw();
  } else if (SHOT === 'hint') {
    state.pace = 'blitz';
    document.querySelectorAll('.pace-btn').forEach((x) =>
      x.classList.toggle('is-active', x.dataset.pace === 'blitz'));
    startRoom(33, 10); // Café, room 34
    seedShotProgress();
    state.secondsLeft = 42;
    for (const m of state.room.mutations.slice(0, 5)) state.found.add(m.id);
    state.hintsLeft = 2;
    state.hintId = state.room.mutations[5].id;
    log('Blitz + hint: Miso puts a paw on it — <b>amber ring, both panels</b>.');
    redraw();
  } else if (SHOT === 'complete') {
    startRoom(11, 7); // Bedroom, room 12 — the one room not yet cleared
    seedShotProgress();
    for (const m of state.room.mutations) state.found.add(m.id);
    state.completed[11] = 3;
    finishRoom(true);
  }
}

loadProgress();
if (SHOT) applyShot();
else startRoom(0, 7);

// exposed for headless playtests
window.__catLies = { state, tapAt, startRoom, useHint, revealAll };
