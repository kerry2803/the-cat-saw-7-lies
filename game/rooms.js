// The Cat Saw 7 Lies — procedural cozy rooms that lie.
// Every room is generated from a seed: 10 room types x 20 seeds = 200 rooms.
// The right panel is the left panel with exactly N explicit mutations applied
// (remove / recolor / resize / swap / count-plus-or-minus-one), so the game
// always knows precisely how many differences exist. No accidental extras.

export const PANEL_W = 560;
export const PANEL_H = 420;
export const TAP_RADIUS = 54;
export const RING_RADIUS = 42;
export const MODES = [5, 7, 10, 12];
export const SEEDS_PER_TYPE = 20;

export const OBJECT_COLORS = [
  '#e4572e', '#f2b134', '#2a9d8f', '#4361ee', '#ef476f',
  '#7b5ea7', '#43aa8b', '#f15bb5', '#0096c7', '#90be6d',
];

// Object slots: wall row, two shelf rows, counter row. Centres are far enough
// apart that found-rings (r=42) never overlap when mutations respect spacing.
export const SLOTS = [
  { x: 62, y: 68 }, { x: 152, y: 60 }, { x: 242, y: 70 }, { x: 332, y: 60 }, { x: 422, y: 70 }, { x: 502, y: 62 },
  { x: 62, y: 152 }, { x: 152, y: 146 }, { x: 242, y: 154 }, { x: 332, y: 146 }, { x: 422, y: 154 }, { x: 502, y: 148 },
  { x: 62, y: 238 }, { x: 152, y: 244 }, { x: 242, y: 236 }, { x: 332, y: 244 }, { x: 422, y: 236 }, { x: 502, y: 240 },
  { x: 92, y: 342 }, { x: 192, y: 348 }, { x: 292, y: 340 }, { x: 392, y: 348 }, { x: 482, y: 342 },
];

const COUNTABLE = new Set(['books', 'candles', 'jars', 'stars', 'bottles', 'mugs']);

export const ROOM_TYPES = [
  { id: 'kitchen', name: 'Kitchen', wall: '#f7e3c3', wallDark: '#eecfa3', floor: '#b5794e', accent: '#c75146', furniture: 'counter',
    props: ['kettle', 'mug', 'jars', 'plant', 'clock', 'picture', 'teapot', 'pan', 'bowl', 'candles', 'basket', 'cake', 'bottles', 'vase'] },
  { id: 'bedroom', name: 'Bedroom', wall: '#dfe7f5', wallDark: '#c3d2ea', floor: '#8a6a52', accent: '#5b7fb8', furniture: 'bed',
    props: ['lamp', 'books', 'picture', 'plant', 'clock', 'hat', 'shoe', 'candles', 'vase', 'ball', 'basket', 'stars', 'mug', 'key'] },
  { id: 'workshop', name: 'Workshop', wall: '#e8ddcb', wallDark: '#d6c5a5', floor: '#7d5f45', accent: '#d97b29', furniture: 'workbench',
    props: ['hammer', 'key', 'jars', 'lamp', 'clock', 'bottles', 'basket', 'mug', 'picture', 'plant', 'books', 'hat', 'ball', 'candles'] },
  { id: 'cafe', name: 'Café', wall: '#f9ead2', wallDark: '#f0d7ae', floor: '#9c6b4f', accent: '#2a9d8f', furniture: 'cafeCounter',
    props: ['mugs', 'cake', 'teapot', 'plant', 'picture', 'clock', 'jars', 'vase', 'candles', 'bowl', 'basket', 'lamp', 'books', 'stars'] },
  { id: 'shed', name: 'Garden Shed', wall: '#dde8d0', wallDark: '#c2d6ab', floor: '#8a6a4a', accent: '#5a9367', furniture: 'pottingBench',
    props: ['plant', 'wateringCan', 'mushroom', 'basket', 'jars', 'hat', 'bottles', 'vase', 'key', 'lamp', 'clock', 'shoe', 'ball', 'picture'] },
  { id: 'library', name: 'Library', wall: '#ead9c2', wallDark: '#d9bf9c', floor: '#6f4f37', accent: '#8c4a2f', furniture: 'bookcase',
    props: ['books', 'lamp', 'clock', 'picture', 'candles', 'plant', 'key', 'vase', 'mug', 'stars', 'basket', 'hat', 'bowl', 'teapot'] },
  { id: 'bathroom', name: 'Bathroom', wall: '#d9f0ee', wallDark: '#b7e0dc', floor: '#7fa8a0', accent: '#2a9d8f', furniture: 'tub',
    props: ['duck', 'bottles', 'plant', 'picture', 'candles', 'basket', 'mug', 'vase', 'clock', 'bowl', 'stars', 'hat', 'jars', 'lamp'] },
  { id: 'nursery', name: 'Nursery', wall: '#fde8ec', wallDark: '#f8ccd6', floor: '#b08968', accent: '#ef7d9b', furniture: 'crib',
    props: ['ball', 'stars', 'duck', 'books', 'lamp', 'picture', 'plant', 'basket', 'hat', 'shoe', 'mushroom', 'cake', 'vase', 'clock'] },
  { id: 'bakery', name: 'Bakery', wall: '#fdf0d5', wallDark: '#f6dcab', floor: '#a9744f', accent: '#e07a5f', furniture: 'bakeryCounter',
    props: ['cake', 'jars', 'mugs', 'basket', 'teapot', 'plant', 'picture', 'clock', 'candles', 'bowl', 'vase', 'books', 'stars', 'lamp'] },
  { id: 'attic', name: 'Attic', wall: '#e6ddf0', wallDark: '#cfc0e2', floor: '#7a5c48', accent: '#7b5ea7', furniture: 'trunk',
    props: ['key', 'hat', 'books', 'lamp', 'clock', 'picture', 'basket', 'candles', 'shoe', 'ball', 'stars', 'mushroom', 'vase', 'bottles'] },
];

export const TOTAL_ROOMS = ROOM_TYPES.length * SEEDS_PER_TYPE; // 200

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(list, rand) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const MUTATION_CYCLE = ['remove', 'recolor', 'swap', 'count', 'resize', 'recolor', 'remove', 'swap', 'resize', 'count', 'recolor', 'swap'];

/**
 * Generate one room. roomIndex 0..199 picks type + seed; differenceCount is 5/7/10/12.
 * Returns { roomIndex, type, seed, left[], right[], mutations[] } where each
 * mutation records slot, centre, kind of lie and a plain-English label.
 */
export function generateRoom(roomIndex, differenceCount) {
  const type = ROOM_TYPES[roomIndex % ROOM_TYPES.length];
  const seedNumber = Math.floor(roomIndex / ROOM_TYPES.length) + 1; // 1..20
  const rand = mulberry32(0x9e3779b9 ^ (roomIndex * 2654435761) ^ (differenceCount * 97));

  const left = SLOTS.map((slot, i) => {
    const kind = type.props[Math.floor(rand() * type.props.length)];
    return {
      slot: i, x: slot.x, y: slot.y, kind,
      color: OBJECT_COLORS[Math.floor(rand() * OBJECT_COLORS.length)],
      scale: 0.92 + rand() * 0.16,
      count: COUNTABLE.has(kind) ? 3 + Math.floor(rand() * 2) : 1,
      variant: Math.floor(rand() * 3),
    };
  });

  // Pick mutation slots: greedy with ring-spacing, retrying shuffled orders.
  let chosen = null;
  for (let attempt = 0; attempt < 400 && !chosen; attempt++) {
    const order = shuffled(SLOTS.map((_, i) => i), rand);
    const picked = [];
    for (const idx of order) {
      if (picked.length >= differenceCount) break;
      const s = SLOTS[idx];
      if (picked.every((p) => Math.hypot(SLOTS[p].x - s.x, SLOTS[p].y - s.y) >= 2 * RING_RADIUS + 4)) picked.push(idx);
    }
    if (picked.length === differenceCount) chosen = picked;
  }
  if (!chosen) throw new Error(`could not place ${differenceCount} mutations in room ${roomIndex}`);

  const right = left.map((o) => ({ ...o }));
  const mutations = chosen.map((slotIdx, n) => {
    const base = left[slotIdx];
    const target = right[slotIdx];
    let lie = MUTATION_CYCLE[n % MUTATION_CYCLE.length];
    if (lie === 'count' && !COUNTABLE.has(base.kind)) lie = 'swap';
    if (lie === 'remove') {
      target.removed = true;
    } else if (lie === 'recolor') {
      const far = OBJECT_COLORS.filter((c) => c !== base.color);
      target.color = far[(OBJECT_COLORS.indexOf(base.color) + 5) % far.length] || far[0];
      if (target.color === base.color) target.color = far[0];
    } else if (lie === 'resize') {
      target.scale = base.scale > 1 ? base.scale * 0.52 : base.scale * 1.62;
    } else if (lie === 'swap') {
      const others = type.props.filter((k) => k !== base.kind);
      target.kind = others[Math.floor(rand() * others.length)];
      target.count = COUNTABLE.has(target.kind) ? 3 : 1;
    } else if (lie === 'count') {
      target.count = base.count >= 4 ? base.count - 2 : base.count + 2;
    }
    return {
      id: n, slot: slotIdx, x: base.x, y: base.y, lie,
      label: lieLabel(lie, base, target),
    };
  });

  return { roomIndex, type, seedNumber, differenceCount, left, right, mutations };
}

function lieLabel(lie, base, target) {
  const name = base.kind.replace(/([A-Z])/g, ' $1').toLowerCase();
  if (lie === 'remove') return `the ${name} vanished`;
  if (lie === 'recolor') return `the ${name} changed colour`;
  if (lie === 'resize') return target.scale > base.scale ? `the ${name} grew` : `the ${name} shrank`;
  if (lie === 'count') return `the ${name} changed number (${base.count} → ${target.count})`;
  return `the ${name} became a ${target.kind.replace(/([A-Z])/g, ' $1').toLowerCase()}`;
}

/** Nearest unfound mutation within the generous tap radius, or null. */
export function hitTest(mutations, foundIds, x, y) {
  let best = null;
  let bestDist = TAP_RADIUS;
  for (const m of mutations) {
    if (foundIds.has(m.id)) continue;
    const d = Math.hypot(m.x - x, m.y - y);
    if (d <= bestDist) { best = m; bestDist = d; }
  }
  return best;
}

/** Which quadrant Miso the witness cat stares at: the first unfound lie. */
export function catGaze(mutations, foundIds) {
  const next = mutations.filter((m) => !foundIds.has(m.id))
    .sort((a, b) => (a.y - b.y) || (a.x - b.x))[0];
  if (!next) return { dx: 0, dy: 0, words: 'Miso purrs — every lie caught!' };
  const dx = next.x < PANEL_W / 2 ? -1 : 1;
  const dy = next.y < PANEL_H / 2 ? -1 : 1;
  const words = `Miso stares ${dy < 0 ? 'up' : 'down'}-${dx < 0 ? 'left' : 'right'}… a lie hides there`;
  return { dx, dy, words, mutationId: next.id };
}

// ------------------------------------------------------------------ drawing
const INK = '#3d2b23';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function stroke(ctx, w = 3) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.stroke(); }
function fillStroke(ctx, fill, w = 3) { ctx.fillStyle = fill; ctx.fill(); stroke(ctx, w); }

/** Draw one code-drawn object. s ≈ half-size in px. */
export function drawObject(ctx, o) {
  if (o.removed) return;
  const s = 30 * o.scale;
  const { x, y, color } = o;
  ctx.save();
  ctx.translate(x, y);
  // soft ground shadow so every object reads at thumbnail size
  ctx.beginPath(); ctx.ellipse(0, s * 0.92, s * 0.78, s * 0.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(61,43,35,0.16)'; ctx.fill();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  switch (o.kind) {
    case 'plant': case 'mushroom': {
      if (o.kind === 'mushroom') {
        rr(ctx, -s * 0.34, -s * 0.1, s * 0.68, s * 0.95, s * 0.3); fillStroke(ctx, '#fff4e0');
        ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.95, Math.PI, 0); ctx.closePath(); fillStroke(ctx, color);
        circ(ctx, -s * 0.4, -s * 0.45, s * 0.16, '#fff'); circ(ctx, s * 0.35, -s * 0.62, s * 0.13, '#fff'); circ(ctx, s * 0.05, -s * 0.3, s * 0.11, '#fff');
      } else {
        ctx.strokeStyle = '#2f7d4f'; ctx.lineWidth = s * 0.14;
        for (const a of [-0.7, -0.25, 0.25, 0.7]) {
          ctx.beginPath(); ctx.moveTo(0, s * 0.25);
          ctx.quadraticCurveTo(Math.sin(a) * s * 0.7, -s * 0.5, Math.sin(a) * s * 1.05, -s * 0.95); ctx.stroke();
          circ(ctx, Math.sin(a) * s * 1.05, -s * 0.95, s * 0.3, '#43aa8b'); stroke(ctx, 2.5);
        }
        ctx.beginPath(); ctx.moveTo(-s * 0.62, s * 0.2); ctx.lineTo(s * 0.62, s * 0.2); ctx.lineTo(s * 0.45, s * 0.95); ctx.lineTo(-s * 0.45, s * 0.95); ctx.closePath();
        fillStroke(ctx, color);
      }
      break;
    }
    case 'lamp': {
      ctx.beginPath(); ctx.moveTo(-s * 0.72, -s * 0.15); ctx.lineTo(-s * 0.38, -s * 0.95); ctx.lineTo(s * 0.38, -s * 0.95); ctx.lineTo(s * 0.72, -s * 0.15); ctx.closePath();
      fillStroke(ctx, color);
      ctx.strokeStyle = INK; ctx.lineWidth = s * 0.13;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.15); ctx.lineTo(0, s * 0.75); ctx.stroke();
      rr(ctx, -s * 0.5, s * 0.72, s, s * 0.24, s * 0.1); fillStroke(ctx, INK);
      circ(ctx, 0, -s * 0.5, s * 0.2, '#fff7cc');
      break;
    }
    case 'mug': case 'mugs': {
      const n = o.kind === 'mugs' ? o.count : 1;
      for (let i = 0; i < n; i++) {
        const ox = (i - (n - 1) / 2) * s * 0.72;
        rr(ctx, ox - s * 0.42, -s * 0.55, s * 0.84, s * 1.25, s * 0.14); fillStroke(ctx, i % 2 ? '#fff4e0' : color);
        ctx.beginPath(); ctx.arc(ox + s * 0.52, s * 0.05, s * 0.34, -1.25, 1.25); stroke(ctx, s * 0.17);
        circ(ctx, ox, s * 0.05, s * 0.16, i % 2 ? color : '#fff');
      }
      break;
    }
    case 'jars': case 'bottles': {
      for (let i = 0; i < o.count; i++) {
        const ox = (i - (o.count - 1) / 2) * s * 0.66;
        const c = OBJECT_COLORS[(OBJECT_COLORS.indexOf(color) + i * 3) % OBJECT_COLORS.length];
        if (o.kind === 'jars') {
          rr(ctx, ox - s * 0.3, -s * 0.6, s * 0.6, s * 1.4, s * 0.16); fillStroke(ctx, c);
          rr(ctx, ox - s * 0.34, -s * 0.88, s * 0.68, s * 0.3, s * 0.08); fillStroke(ctx, '#fff4e0');
        } else {
          rr(ctx, ox - s * 0.26, -s * 0.25, s * 0.52, s * 1.05, s * 0.16); fillStroke(ctx, c);
          rr(ctx, ox - s * 0.13, -s * 0.95, s * 0.26, s * 0.75, s * 0.08); fillStroke(ctx, c);
          rr(ctx, ox - s * 0.17, -s * 1.05, s * 0.34, s * 0.2, s * 0.05); fillStroke(ctx, '#f2b134');
        }
      }
      break;
    }
    case 'books': {
      for (let i = 0; i < o.count; i++) {
        const ox = (i - (o.count - 1) / 2) * s * 0.44;
        const c = OBJECT_COLORS[(OBJECT_COLORS.indexOf(color) + i * 2) % OBJECT_COLORS.length];
        rr(ctx, ox - s * 0.2, -s * 0.85 + (i % 2) * s * 0.12, s * 0.4, s * 1.7 - (i % 2) * s * 0.12, s * 0.06);
        fillStroke(ctx, c);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillRect(ox - s * 0.2, -s * 0.55 + (i % 2) * s * 0.12, s * 0.4, s * 0.16);
      }
      break;
    }
    case 'candles': {
      for (let i = 0; i < o.count; i++) {
        const ox = (i - (o.count - 1) / 2) * s * 0.66;
        const h = s * (1.15 - (i % 2) * 0.35);
        rr(ctx, ox - s * 0.24, s * 0.85 - h, s * 0.48, h, s * 0.1); fillStroke(ctx, i % 2 ? '#fff4e0' : color);
        ctx.beginPath(); ctx.ellipse(ox, s * 0.72 - h, s * 0.17, s * 0.3, 0, 0, Math.PI * 2); fillStroke(ctx, '#ffb703', 2.5);
      }
      break;
    }
    case 'stars': {
      for (let i = 0; i < o.count; i++) {
        const ox = (i - (o.count - 1) / 2) * s * 0.78;
        star(ctx, ox, (i % 2 ? s * 0.28 : -s * 0.3), s * 0.44, i % 2 ? '#f2b134' : color);
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-s * 1.1, -s * 0.85); ctx.quadraticCurveTo(0, -s * 0.2, s * 1.1, -s * 0.85); ctx.stroke();
      break;
    }
    case 'clock': {
      circ(ctx, 0, 0, s * 0.95, color); stroke(ctx, 4);
      circ(ctx, 0, 0, s * 0.76, '#fffaf0'); stroke(ctx, 2.5);
      ctx.strokeStyle = INK; ctx.lineWidth = s * 0.13;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.52); ctx.moveTo(0, 0); ctx.lineTo(s * 0.4, s * 0.22); ctx.stroke();
      circ(ctx, 0, 0, s * 0.11, INK);
      break;
    }
    case 'picture': {
      rr(ctx, -s * 0.85, -s * 0.95, s * 1.7, s * 1.9, s * 0.1); fillStroke(ctx, '#8a5a3b', 4);
      rr(ctx, -s * 0.66, -s * 0.76, s * 1.32, s * 1.52, s * 0.06); fillStroke(ctx, '#bfe3f0', 2);
      circ(ctx, s * 0.32, -s * 0.42, s * 0.24, '#ffb703'); stroke(ctx, 2);
      ctx.beginPath(); ctx.moveTo(-s * 0.66, s * 0.76); ctx.lineTo(-s * 0.15, -s * 0.05); ctx.lineTo(s * 0.25, s * 0.4); ctx.lineTo(s * 0.5, s * 0.1); ctx.lineTo(s * 0.66, s * 0.76); ctx.closePath();
      fillStroke(ctx, color, 2.5);
      break;
    }
    case 'kettle': case 'teapot': {
      ctx.beginPath(); ctx.ellipse(0, s * 0.25, s * 0.78, s * 0.68, 0, 0, Math.PI * 2); fillStroke(ctx, color, 3.5);
      ctx.beginPath(); ctx.moveTo(s * 0.62, s * 0.1); ctx.lineTo(s * 1.15, -s * 0.42); ctx.lineTo(s * 0.78, s * 0.42); ctx.closePath(); fillStroke(ctx, color);
      ctx.beginPath(); ctx.arc(-s * 0.72, s * 0.1, s * 0.42, Math.PI * 0.6, Math.PI * 1.55); stroke(ctx, s * 0.16);
      circ(ctx, 0, -s * 0.48, s * 0.2, INK);
      circ(ctx, -s * 0.25, s * 0.2, s * 0.17, 'rgba(255,255,255,0.75)');
      break;
    }
    case 'pan': {
      circ(ctx, -s * 0.25, 0, s * 0.78, color); stroke(ctx, 4);
      circ(ctx, -s * 0.25, 0, s * 0.58, '#4a4a52'); stroke(ctx, 2);
      circ(ctx, -s * 0.25, 0, s * 0.3, '#ffb703'); stroke(ctx, 2.5);
      rr(ctx, s * 0.45, -s * 0.13, s * 0.85, s * 0.26, s * 0.12); fillStroke(ctx, INK);
      break;
    }
    case 'bowl': {
      ctx.beginPath(); ctx.arc(0, -s * 0.25, s * 0.9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.closePath(); fillStroke(ctx, color, 3.5);
      for (const [ox, c] of [[-s * 0.42, '#e4572e'], [0, '#f2b134'], [s * 0.42, '#90be6d']]) { circ(ctx, ox, -s * 0.42, s * 0.32, c); stroke(ctx, 2.5); }
      rr(ctx, -s * 0.4, s * 0.62, s * 0.8, s * 0.2, s * 0.08); fillStroke(ctx, INK);
      break;
    }
    case 'ball': {
      circ(ctx, 0, 0, s * 0.9, color); stroke(ctx, 4);
      ctx.beginPath(); ctx.arc(0, 0, s * 0.9, -0.6, 0.9); ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.24; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.9, Math.PI - 0.9, Math.PI + 0.6); ctx.stroke();
      circ(ctx, -s * 0.3, -s * 0.35, s * 0.16, 'rgba(255,255,255,0.8)');
      break;
    }
    case 'hat': {
      ctx.beginPath(); ctx.ellipse(0, s * 0.55, s * 1.05, s * 0.3, 0, 0, Math.PI * 2); fillStroke(ctx, color, 3.5);
      ctx.beginPath(); ctx.moveTo(-s * 0.6, s * 0.55); ctx.quadraticCurveTo(-s * 0.58, -s * 0.85, 0, -s * 0.88); ctx.quadraticCurveTo(s * 0.58, -s * 0.85, s * 0.6, s * 0.55); ctx.closePath(); fillStroke(ctx, color, 3.5);
      ctx.fillStyle = '#fff4e0'; ctx.fillRect(-s * 0.62, s * 0.28, s * 1.24, s * 0.24);
      break;
    }
    case 'basket': {
      ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.72, Math.PI, 0); stroke(ctx, s * 0.14);
      ctx.beginPath(); ctx.moveTo(-s * 0.85, s * 0.05); ctx.lineTo(s * 0.85, s * 0.05); ctx.lineTo(s * 0.62, s * 0.92); ctx.lineTo(-s * 0.62, s * 0.92); ctx.closePath();
      fillStroke(ctx, color, 3.5);
      ctx.strokeStyle = 'rgba(61,43,35,0.55)'; ctx.lineWidth = 3;
      for (const yy of [0.32, 0.58]) { ctx.beginPath(); ctx.moveTo(-s * 0.78, s * yy); ctx.lineTo(s * 0.78, s * yy); ctx.stroke(); }
      circ(ctx, -s * 0.35, -s * 0.08, s * 0.28, '#e4572e'); stroke(ctx, 2.5);
      circ(ctx, s * 0.3, -s * 0.14, s * 0.3, '#f2b134'); stroke(ctx, 2.5);
      break;
    }
    case 'vase': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.15); ctx.quadraticCurveTo(-s * 0.75, s * 0.35, -s * 0.5, s * 0.9);
      ctx.lineTo(s * 0.5, s * 0.9); ctx.quadraticCurveTo(s * 0.75, s * 0.35, s * 0.3, -s * 0.15); ctx.closePath();
      fillStroke(ctx, color, 3.5);
      ctx.strokeStyle = '#2f7d4f'; ctx.lineWidth = s * 0.1;
      for (const a of [-0.55, 0, 0.55]) {
        ctx.beginPath(); ctx.moveTo(0, -s * 0.1); ctx.lineTo(Math.sin(a) * s * 0.85, -s * 0.8); ctx.stroke();
        circ(ctx, Math.sin(a) * s * 0.85, -s * 0.85, s * 0.3, a === 0 ? '#ef476f' : '#f2b134'); stroke(ctx, 2.5);
        circ(ctx, Math.sin(a) * s * 0.85, -s * 0.85, s * 0.12, '#fff');
      }
      break;
    }
    case 'cake': {
      rr(ctx, -s * 0.85, s * 0.62, s * 1.7, s * 0.22, s * 0.1); fillStroke(ctx, '#fff4e0');
      rr(ctx, -s * 0.72, -s * 0.05, s * 1.44, s * 0.68, s * 0.1); fillStroke(ctx, color, 3.5);
      rr(ctx, -s * 0.5, -s * 0.62, s, s * 0.6, s * 0.1); fillStroke(ctx, '#fff4e0', 3.5);
      for (const ox of [-s * 0.32, 0, s * 0.32]) { circ(ctx, ox, -s * 0.78, s * 0.17, '#e63946'); stroke(ctx, 2.5); }
      break;
    }
    case 'hammer': {
      ctx.save(); ctx.rotate(-0.6);
      rr(ctx, -s * 0.14, -s * 0.2, s * 0.28, s * 1.25, s * 0.1); fillStroke(ctx, '#b5794e');
      rr(ctx, -s * 0.75, -s * 0.95, s * 1.5, s * 0.55, s * 0.14); fillStroke(ctx, color, 3.5);
      ctx.restore();
      break;
    }
    case 'key': {
      ctx.save(); ctx.rotate(0.7);
      circ(ctx, 0, -s * 0.55, s * 0.48, 'none'); ctx.strokeStyle = color; ctx.lineWidth = s * 0.24; ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.62, 0, Math.PI * 2); ctx.stroke();
      rr(ctx, -s * 0.13, -s * 0.15, s * 0.26, s * 1.15, s * 0.08); fillStroke(ctx, color);
      rr(ctx, s * 0.1, s * 0.55, s * 0.45, s * 0.24, s * 0.06); fillStroke(ctx, color);
      rr(ctx, s * 0.1, s * 0.92, s * 0.34, s * 0.22, s * 0.06); fillStroke(ctx, color);
      ctx.restore();
      break;
    }
    case 'shoe': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.85, s * 0.55); ctx.lineTo(-s * 0.85, -s * 0.55); ctx.quadraticCurveTo(-s * 0.2, -s * 0.5, s * 0.15, s * 0.05);
      ctx.quadraticCurveTo(s * 0.75, s * 0.2, s * 0.92, s * 0.55); ctx.closePath();
      fillStroke(ctx, color, 3.5);
      rr(ctx, -s * 0.92, s * 0.52, s * 1.9, s * 0.3, s * 0.12); fillStroke(ctx, '#fff4e0');
      ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.11;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.45 + i * s * 0.3, -s * 0.32 + i * s * 0.18); ctx.lineTo(-s * 0.15 + i * s * 0.3, -s * 0.14 + i * s * 0.18); ctx.stroke(); }
      break;
    }
    case 'duck': {
      ctx.beginPath(); ctx.ellipse(-s * 0.1, s * 0.35, s * 0.82, s * 0.58, 0, 0, Math.PI * 2); fillStroke(ctx, color, 3.5);
      circ(ctx, s * 0.48, -s * 0.38, s * 0.46, color); stroke(ctx, 3.5);
      ctx.beginPath(); ctx.ellipse(s * 0.95, -s * 0.3, s * 0.3, s * 0.17, 0, 0, Math.PI * 2); fillStroke(ctx, '#f4841f', 2.5);
      circ(ctx, s * 0.58, -s * 0.5, s * 0.1, INK);
      ctx.beginPath(); ctx.ellipse(-s * 0.25, s * 0.3, s * 0.42, s * 0.28, -0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill(); stroke(ctx, 2.5);
      break;
    }
    case 'wateringCan': {
      rr(ctx, -s * 0.62, -s * 0.35, s * 1.1, s * 1.2, s * 0.18); fillStroke(ctx, color, 3.5);
      ctx.beginPath(); ctx.moveTo(s * 0.42, s * 0.45); ctx.lineTo(s * 1.15, -s * 0.25); ctx.lineTo(s * 0.95, s * 0.72); ctx.closePath(); fillStroke(ctx, color);
      circ(ctx, s * 1.12, -s * 0.32, s * 0.24, '#fff4e0'); stroke(ctx, 2.5);
      ctx.beginPath(); ctx.arc(-s * 0.62, s * 0.2, s * 0.42, Math.PI * 0.5, Math.PI * 1.6); stroke(ctx, s * 0.15);
      circ(ctx, -s * 0.1, s * 0.25, s * 0.2, 'rgba(255,255,255,0.8)');
      break;
    }
    default: {
      circ(ctx, 0, 0, s * 0.85, color); stroke(ctx, 4);
      star(ctx, 0, 0, s * 0.5, '#fff');
    }
  }
  ctx.restore();
}

function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.48 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  fillStroke(ctx, fill, 2.5);
}

function drawFurniture(ctx, type) {
  const y = 318;
  ctx.save();
  ctx.lineJoin = 'round';
  // rug
  ctx.beginPath(); ctx.ellipse(PANEL_W / 2, 404, 210, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = type.accent; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
  switch (type.furniture) {
    case 'bed': {
      rr(ctx, 58, y - 46, 26, 118, 10); fillStroke(ctx, '#8a5a3b', 3.5);
      rr(ctx, 78, y + 6, 424, 62, 14); fillStroke(ctx, '#fff4e0', 3.5);
      rr(ctx, 250, y + 6, 252, 62, 14); fillStroke(ctx, type.accent, 3.5);
      rr(ctx, 96, y - 18, 118, 44, 16); fillStroke(ctx, '#ffffff', 3.5);
      break;
    }
    case 'tub': {
      ctx.beginPath();
      ctx.moveTo(92, y - 6); ctx.lineTo(468, y - 6); ctx.quadraticCurveTo(460, y + 74, 372, y + 78);
      ctx.lineTo(188, y + 78); ctx.quadraticCurveTo(100, y + 74, 92, y - 6); ctx.closePath();
      fillStroke(ctx, '#ffffff', 4);
      ctx.beginPath(); ctx.ellipse(280, y - 6, 188, 17, 0, 0, Math.PI * 2); fillStroke(ctx, '#a8dadc', 3);
      ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(112, y - 6); ctx.lineTo(112, y - 48); ctx.quadraticCurveTo(112, y - 66, 142, y - 62); ctx.stroke();
      break;
    }
    case 'crib': {
      rr(ctx, 96, y - 34, 368, 104, 12); fillStroke(ctx, '#fff7f0', 3.5);
      ctx.strokeStyle = type.accent; ctx.lineWidth = 8;
      for (let i = 0; i < 9; i++) { const bx = 128 + i * 38; ctx.beginPath(); ctx.moveTo(bx, y - 26); ctx.lineTo(bx, y + 58); ctx.stroke(); }
      rr(ctx, 88, y - 48, 384, 20, 9); fillStroke(ctx, type.accent, 3);
      break;
    }
    case 'bookcase': {
      rr(ctx, 84, y - 40, 392, 112, 8); fillStroke(ctx, '#7a4a2b', 4);
      for (let r = 0; r < 2; r++) {
        for (let i = 0; i < 11; i++) {
          const c = OBJECT_COLORS[(i * 3 + r * 5) % OBJECT_COLORS.length];
          rr(ctx, 104 + i * 33, y - 26 + r * 52, 22, 42, 3); fillStroke(ctx, c, 2);
        }
      }
      break;
    }
    case 'trunk': {
      rr(ctx, 108, y - 22, 344, 92, 16); fillStroke(ctx, '#8a5a3b', 4);
      ctx.beginPath(); ctx.arc(280, y - 20, 172, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#a06a42', 4);
      for (const bx of [168, 280, 392]) { rr(ctx, bx - 13, y - 92, 26, 162, 6); fillStroke(ctx, type.accent, 2.5); }
      rr(ctx, 258, y - 34, 44, 48, 8); fillStroke(ctx, '#f2b134', 3);
      break;
    }
    default: { // counters / benches
      rr(ctx, 66, y - 14, 428, 22, 8); fillStroke(ctx, '#8a5a3b', 3.5);
      rr(ctx, 82, y + 8, 396, 66, 8); fillStroke(ctx, type.accent, 3.5);
      for (let i = 0; i < 3; i++) {
        rr(ctx, 104 + i * 128, y + 20, 104, 42, 6);
        ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill(); stroke(ctx, 2.5);
        circ(ctx, 156 + i * 128, y + 41, 6, '#fff4e0'); stroke(ctx, 2);
      }
      if (type.furniture === 'cafeCounter' || type.furniture === 'bakeryCounter') {
        for (let i = 0; i < 7; i++) {
          ctx.beginPath();
          ctx.moveTo(70 + i * 60, y - 62); ctx.lineTo(130 + i * 60, y - 62); ctx.lineTo(122 + i * 60, y - 34); ctx.lineTo(78 + i * 60, y - 34); ctx.closePath();
          fillStroke(ctx, i % 2 ? '#fff4e0' : type.accent, 2.5);
        }
      }
      if (type.furniture === 'workbench' || type.furniture === 'pottingBench') {
        ctx.strokeStyle = 'rgba(61,43,35,0.4)'; ctx.lineWidth = 3;
        for (let i = 0; i < 12; i++) { circ(ctx, 92 + i * 34, y - 44, 3.5, 'rgba(61,43,35,0.45)'); }
      }
    }
  }
  ctx.restore();
}

/** Draw a whole panel: shell, shelves, furniture, objects. */
export function drawRoomPanel(ctx, room, side) {
  const { type } = room;
  ctx.save();
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  // wall with a wallpaper pattern per room type, so types read as different
  // rooms, not recolours. Identical on both panels — never a difference.
  ctx.fillStyle = type.wall; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.fillStyle = type.wallDark;
  ctx.strokeStyle = type.wallDark;
  if (type.id === 'kitchen' || type.id === 'bathroom' || type.id === 'bakery') {
    // tile grid
    ctx.lineWidth = 2.5;
    for (let gx = 35; gx < PANEL_W; gx += 35) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 306); ctx.stroke();
    }
    for (let gy = 35; gy < 306; gy += 35) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(PANEL_W, gy); ctx.stroke();
    }
  } else if (type.id === 'cafe' || type.id === 'library') {
    // café / library vertical stripes
    for (let gx = 14; gx < PANEL_W; gx += 56) ctx.fillRect(gx, 0, 20, 306);
  } else if (type.id === 'bedroom' || type.id === 'nursery' || type.id === 'attic') {
    // sleepy stars
    for (let gy = 30; gy < 300; gy += 54) {
      for (let gx = (gy % 108 === 30 ? 30 : 57); gx < PANEL_W; gx += 54) {
        star(ctx, gx, gy, 8, type.wallDark);
      }
    }
  } else {
    // workshop / garden shed: horizontal planks with nail dots
    ctx.lineWidth = 3;
    for (let gy = 42; gy < 306; gy += 42) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(PANEL_W, gy); ctx.stroke();
      for (let gx = 24; gx < PANEL_W; gx += 92) {
        ctx.beginPath(); ctx.arc(gx, gy - 21, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // arched niches behind the wall rows
  for (const cx of [107, 287, 467]) {
    ctx.beginPath();
    ctx.moveTo(cx - 82, 292); ctx.lineTo(cx - 82, 92); ctx.arc(cx, 92, 82, Math.PI, 0); ctx.lineTo(cx + 82, 292); ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.34)'; ctx.fill();
    ctx.strokeStyle = 'rgba(61,43,35,0.22)'; ctx.lineWidth = 3; ctx.stroke();
  }
  // floor
  ctx.fillStyle = type.floor; ctx.fillRect(0, 306, PANEL_W, PANEL_H - 306);
  ctx.strokeStyle = 'rgba(61,43,35,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 306); ctx.lineTo(PANEL_W, 306); ctx.stroke();
  for (let fx = 40; fx < PANEL_W; fx += 80) {
    ctx.beginPath(); ctx.moveTo(fx, 308); ctx.lineTo(fx - 18, PANEL_H); ctx.stroke();
  }
  // shelves under the three wall rows
  for (const sy of [108, 194, 284]) {
    rr(ctx, 22, sy, PANEL_W - 44, 13, 6); fillStroke(ctx, '#8a5a3b', 3);
    for (const bx of [60, 280, 500]) {
      ctx.beginPath(); ctx.moveTo(bx, sy + 13); ctx.lineTo(bx + 16, sy + 13); ctx.lineTo(bx, sy + 30); ctx.closePath();
      ctx.fillStyle = '#6f4527'; ctx.fill();
    }
  }
  drawFurniture(ctx, type);
  const objects = side === 'left' ? room.left : room.right;
  for (const o of objects) drawObject(ctx, o);
  ctx.restore();
}
