// Pure puzzle generation: seed -> two element lists (A and B) + the exact
// list of differences between them. No DOM here, so dev/test-logic.mjs can
// import this in Node and prove all 240 campaign puzzles (and a year of
// dailies) are valid: exact difference count, in bounds, non-overlapping.
import { makeRng, clamp } from './rng.js';
import { WORLDS, PUZZLES_PER_WORLD, DIFF_TYPES, DIFF_LABELS } from './worlds.js';

export const W = 800, H = 600;

// Approximate drawn radius of each kind at scale 1 (used for hit areas,
// spacing and difference markers).
export const KIND_R = {
  cloud: 42, bird: 20, kite: 24, balloon: 30, star: 16, lantern: 22, bunting: 46,
  firefly: 12, snowflake: 16, planet: 34, comet: 26, satellite: 26, fish: 26,
  jellyfish: 28, bubble: 15, turtle: 30, leaf: 16, butterfly: 18, lighthouse: 40,
  tower: 38, house: 46, pine: 38, dome: 42, roundTree: 44, cactus: 34, coral: 36,
  rock: 30, kelp: 30, boat: 46, sailboat: 44, lamp: 30, flag: 26, stall: 48,
  snowman: 32, windmill: 44, tent: 42, telescope: 34, bridge: 58, fountain: 42,
  clockTower: 42, rocket: 40, gear: 30, barrel: 26, crate: 28, cat: 26, sign: 30,
  anchor: 28, flower: 20, gull: 22, pumpkin: 28, umbrella: 36, sled: 32,
  mushroom: 28, deer: 38, fox: 32, owl: 24, shell: 24, starfish: 24, crab: 28,
  frog: 26, snail: 26, clock: 30, plant: 28,
};
const ASYMMETRIC = new Set(['bird', 'kite', 'cat', 'fox', 'deer', 'owl',
  'fish', 'turtle', 'gull', 'flag', 'telescope', 'rocket', 'satellite', 'comet', 'snail',
  'crab', 'frog', 'sled', 'umbrella', 'leaf', 'butterfly']);
const NUMBERED = new Set(['sign', 'clock', 'clockTower', 'house', 'stall', 'boat', 'crate']);
// Pattern overlays only where stripes/dots read as decoration, never as noise.
const PATTERNED = new Set(['balloon', 'kite', 'umbrella', 'sailboat', 'boat', 'stall',
  'shell', 'starfish', 'fish', 'turtle', 'mushroom', 'pumpkin', 'barrel', 'crate', 'tent']);
const SHAPE_SWAP = {
  pine: 'roundTree', roundTree: 'pine', star: 'snowflake', snowflake: 'star',
  flower: 'mushroom', mushroom: 'flower', barrel: 'crate', crate: 'barrel',
  cat: 'owl', owl: 'cat', boat: 'sailboat', sailboat: 'boat', rock: 'coral',
  coral: 'rock', shell: 'starfish', starfish: 'shell', lantern: 'lamp', lamp: 'lantern',
  house: 'tower', tower: 'house', pumpkin: 'barrel', tent: 'house', cactus: 'pine',
  fish: 'jellyfish', jellyfish: 'fish', balloon: 'kite', kite: 'balloon',
  snowman: 'pine', frog: 'turtle', turtle: 'frog', gear: 'clock', clock: 'gear',
  sign: 'lamp', dome: 'tower', bridge: 'fountain', fountain: 'bridge',
};

const BANDS = [
  { key: 'sky', pool: 'skyPool', y: [46, 196], n: [10, 14], s: [0.7, 1.15], gap: 58 },
  { key: 'far', pool: 'farPool', y: [216, 336], n: [7, 10], s: [0.75, 1.05], gap: 76 },
  { key: 'mid', pool: 'midPool', y: [330, 468], n: [11, 15], s: [0.85, 1.2], gap: 72 },
  { key: 'fore', pool: 'forePool', y: [452, 556], n: [11, 15], s: [0.9, 1.3], gap: 70 },
];

function scatter(rng, world) {
  const els = [];
  let id = 0;
  for (const band of BANDS) {
    const count = rng.int(band.n[0], band.n[1]);
    let placed = 0, tries = 0;
    while (placed < count && tries < count * 60) {
      tries++;
      const kind = rng.pick(world[band.pool]);
      const x = rng.range(52, W - 52), y = rng.range(band.y[0], band.y[1]);
      // Depth cue: lower in the picture = nearer = larger. Within a band the
      // scale ramps ~±20% top-to-bottom, on top of the band's own size range,
      // so a house at the horizon is visibly smaller than one in front.
      const bandT = (y - band.y[0]) / (band.y[1] - band.y[0]);
      const s = rng.range(band.s[0], band.s[1]) * (0.8 + 0.42 * bandT);
      const r = (KIND_R[kind] || 30) * s;
      if (x - r < 8 || x + r > W - 8 || y - r < 6 || y + r > H - 4) continue;
      if (els.some((e) => e.band === band.key && Math.hypot(e.x - x, e.y - y) < band.gap)) continue;
      els.push({
        id: id++, kind, x, y, s, band: band.key,
        c: rng.int(0, world.accents.length - 1),
        c2: rng.int(0, world.accents.length - 1),
        variant: rng.int(0, 3),
        flip: NUMBERED.has(kind) ? false : rng.chance(0.5), // never mirror a number
        pattern: PATTERNED.has(kind) ? rng.int(0, 2) : 0,
        glow: rng.chance(0.35),
        num: rng.int(1, 12), shadow: band.key !== 'sky',
        depth: clamp((y - 36) / (H - 72), 0, 1),
        seed: rng.int(1, 999999),
      });
      placed++;
    }
  }
  return els;
}

function cloneEls(els) { return els.map((e) => ({ ...e })); }

// Pick diff targets spread across the picture (greedy max-min distance over a
// shuffled candidate list) so differences never cluster in one corner.
function pickTargets(rng, els, n) {
  const cands = rng.shuffle(els.filter((e) => (KIND_R[e.kind] || 30) * e.s >= 17));
  const chosen = [];
  for (const e of cands) {
    if (chosen.length >= n) break;
    if (chosen.every((c) => Math.hypot(c.x - e.x, c.y - e.y) > 118)) chosen.push(e);
  }
  for (const e of cands) { // relax if the scene was tight
    if (chosen.length >= n) break;
    if (!chosen.includes(e) && chosen.every((c) => Math.hypot(c.x - e.x, c.y - e.y) > 84)) chosen.push(e);
  }
  return chosen;
}

export function generatePuzzle(seedStr, worldIndex, diffCount) {
  const world = WORLDS[worldIndex % WORLDS.length];
  const rng = makeRng(seedStr);
  const a = scatter(rng, world);
  const b = cloneEls(a);
  const byId = new Map(b.map((e) => [e.id, e]));
  // Reserve one slot for the genuinely "added" element on bigger puzzles,
  // so the total difference count is exactly diffCount.
  const targets = pickTargets(rng, a, diffCount >= 6 ? diffCount - 1 : diffCount);
  const types = rng.shuffle(DIFF_TYPES.slice());
  const diffs = [];
  let extraId = 10000;

  const feasible = (type, t) =>
    type !== 'added' &&
    (type !== 'flipped' || ASYMMETRIC.has(t.kind)) &&
    (type !== 'number' || NUMBERED.has(t.kind)) &&
    (type !== 'shape' || SHAPE_SWAP[t.kind]) &&
    (type !== 'pattern' || PATTERNED.has(t.kind)) &&
    (type !== 'shadow' || t.band !== 'sky');
  const usedTypes = new Set();
  targets.forEach((t, i) => {
    // Prefer an unused, feasible type so each puzzle mixes many kinds of lie.
    let type = types.find((ty) => !usedTypes.has(ty) && feasible(ty, t))
      || types.find((ty) => feasible(ty, t)) || 'colour';
    usedTypes.add(type);
    const elB = byId.get(t.id);
    const d = {
      id: diffs.length, type, label: DIFF_LABELS[type],
      ax: t.x, ay: t.y, bx: t.x, by: t.y,
      r: clamp((KIND_R[t.kind] || 30) * t.s * 1.2, 32, 60),
    };
    if (type === 'missing') {
      const ix = b.indexOf(elB); if (ix >= 0) b.splice(ix, 1);
    } else if (type === 'colour') {
      elB.c = (elB.c + rng.int(1, world.accents.length - 1)) % world.accents.length;
    } else if (type === 'size') {
      elB.s = t.s > 1.02 ? t.s * 0.6 : t.s * 1.55;
    } else if (type === 'moved') {
      const dx = (t.x < W / 2 ? 1 : -1) * rng.range(48, 64);
      const dy = rng.range(-20, 20);
      elB.x = clamp(t.x + dx, 46, W - 46); elB.y = clamp(t.y + dy, 40, H - 36);
      d.bx = elB.x; d.by = elB.y; d.r = Math.max(d.r, 46);
    } else if (type === 'flipped') {
      elB.flip = !elB.flip;
    } else if (type === 'pattern') {
      elB.pattern = (elB.pattern + 1 + rng.int(0, 1)) % 3;
    } else if (type === 'count') {
      const twin = { ...elB, id: extraId++, x: clamp(t.x + 40, 40, W - 40), y: clamp(t.y - 12, 36, H - 30), s: t.s * 0.72 };
      b.push(twin); d.bx = twin.x; d.by = twin.y; d.r = Math.max(d.r, 44);
    } else if (type === 'light') {
      elB.glow = !elB.glow;
    } else if (type === 'number') {
      elB.num = ((elB.num + rng.int(1, 11) - 1) % 12) + 1;
    } else if (type === 'shape') {
      elB.kind = SHAPE_SWAP[t.kind];
    } else if (type === 'shadow') {
      elB.shadow = !elB.shadow;
    }
    diffs.push(d);
  });

  // One genuinely "added" element: present only in B, in a free spot.
  if (diffs.length < diffCount && diffCount >= 6) {
    for (let tries = 0; tries < 900 && diffs.length < diffCount; tries++) {
      const kind = rng.pick(world.forePool.concat(world.midPool));
      const x = rng.range(64, W - 64), y = rng.range(320, 548);
      if (diffs.some((d) => Math.hypot(d.ax - x, d.ay - y) < 104)) continue;
      if (a.some((e) => Math.hypot(e.x - x, e.y - y) < 50)) continue;
      const el = {
        id: extraId++, kind, x, y, s: rng.range(0.9, 1.2), band: 'fore',
        c: rng.int(0, world.accents.length - 1), c2: rng.int(0, world.accents.length - 1),
        variant: rng.int(0, 3), flip: NUMBERED.has(kind) ? false : rng.chance(0.5),
        pattern: PATTERNED.has(kind) ? rng.int(0, 2) : 0,
        glow: rng.chance(0.4), num: rng.int(1, 12), shadow: true,
        depth: clamp((y - 36) / (H - 72), 0, 1), seed: rng.int(1, 999999),
      };
      b.push(el);
      diffs.push({
        id: diffs.length, type: 'added', label: DIFF_LABELS.added,
        ax: x, ay: y, bx: x, by: y, r: clamp((KIND_R[kind] || 30) * el.s * 1.2, 32, 60),
      });
      break;
    }
  }

  // Last-resort top-up: if no free spot existed for an "added" element,
  // recolour a far-away element so the count is still exact.
  while (diffs.length < diffCount) {
    const rest = rng.shuffle(a.filter((e) =>
      !targets.includes(e) && diffs.every((d) => Math.hypot(d.ax - e.x, d.ay - e.y) > 92)));
    if (!rest.length) break;
    const t = rest[0], elB = byId.get(t.id);
    if (elB) elB.c = (elB.c + 2) % world.accents.length;
    diffs.push({
      id: diffs.length, type: 'colour', label: DIFF_LABELS.colour,
      ax: t.x, ay: t.y, bx: t.x, by: t.y,
      r: clamp((KIND_R[t.kind] || 30) * t.s * 1.2, 32, 60),
    });
    targets.push(t);
  }

  const sortEls = (els) => els.slice().sort((p, q) => p.y - q.y);
  return {
    seed: seedStr, world, worldIndex: worldIndex % WORLDS.length,
    a: sortEls(a), b: sortEls(b), diffs,
    backdropSeed: rng.int(1, 999999),
  };
}

// Campaign: 10 worlds x 24 puzzles = 240. Differences grow 5 -> 11 across
// each world (a new difference roughly every three or four puzzles).
export function campaignPuzzle(index) {
  const worldIndex = Math.floor(index / PUZZLES_PER_WORLD);
  const inWorld = index % PUZZLES_PER_WORLD;
  const diffCount = 5 + Math.floor((inWorld * 7) / PUZZLES_PER_WORLD); // 5..11
  const p = generatePuzzle(`campaign-${index}-v3`, worldIndex, diffCount);
  p.index = index; p.inWorld = inWorld; p.title = `${p.world.name} ${inWorld + 1}`;
  return p;
}

export function dailyPuzzle(dateStr) {
  const rng = makeRng('daily-world-' + dateStr);
  const worldIndex = rng.int(0, WORLDS.length - 1);
  const p = generatePuzzle('daily-' + dateStr + '-v3', worldIndex, 8);
  p.title = 'Daily · ' + dateStr;
  return p;
}

export function freePuzzle(seedStr, worldIndex, diffCount) {
  const p = generatePuzzle(seedStr, worldIndex, diffCount);
  p.title = p.world.name;
  return p;
}

// Independent validation used by the Node test and (cheaply) at runtime.
export function validatePuzzle(p, expectedDiffs) {
  const errors = [];
  if (expectedDiffs != null && p.diffs.length !== expectedDiffs)
    errors.push(`diff count ${p.diffs.length} != ${expectedDiffs}`);
  if (p.a.length < 38) errors.push(`scene too sparse: ${p.a.length} elements`);
  for (const d of p.diffs) {
    for (const [x, y] of [[d.ax, d.ay], [d.bx, d.by]])
      if (x < 20 || x > W - 20 || y < 16 || y > H - 12) errors.push(`diff ${d.id} out of bounds`);
    if (d.r < 28 || d.r > 64) errors.push(`diff ${d.id} bad radius ${d.r}`);
  }
  for (let i = 0; i < p.diffs.length; i++)
    for (let j = i + 1; j < p.diffs.length; j++) {
      const d = Math.hypot(p.diffs[i].ax - p.diffs[j].ax, p.diffs[i].ay - p.diffs[j].ay);
      if (d < 80) errors.push(`diffs ${i}/${j} too close: ${d.toFixed(0)}`);
    }
  const types = new Set(p.diffs.map((d) => d.type));
  if (p.diffs.length >= 6 && types.size < 5) errors.push(`too few diff types: ${types.size}`);
  return errors;
}

// Hit test shared by game + tests. panel is 'a' or 'b'.
export function hitDiff(p, panel, x, y, found) {
  let best = null, bestD = Infinity;
  for (const d of p.diffs) {
    if (found.has(d.id)) continue;
    const cx = panel === 'a' ? d.ax : d.bx, cy = panel === 'a' ? d.ay : d.by;
    const dist = Math.hypot(x - cx, y - cy);
    if (dist <= d.r && dist < bestD) { best = d; bestD = dist; }
  }
  return best;
}
