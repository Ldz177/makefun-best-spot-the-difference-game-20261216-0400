// Scene renderer: backdrop + sorted elements + finish, plus the found
// markers, hint pulse and mistake marks the UI overlays. Both panels render
// through this exact path; only the element list differs.
import { drawBackdrop, drawFinish } from './backdrop.js';
import { NATURE } from './elements-nature.js';
import { BUILT } from './elements-built.js';
import { glowHalo, patternOverlay, shadowEllipse, circle } from './paint.js';
import { KIND_R, W, H } from './scene.js';

const DRAW = { ...NATURE, ...BUILT };
export const DRAWABLE_KINDS = Object.keys(DRAW);

export function drawElement(ctx, el, world) {
  const fn = DRAW[el.kind];
  if (!fn) return;
  const C = world.accents[el.c % world.accents.length];
  const C2 = world.accents[el.c2 % world.accents.length];
  const r = (KIND_R[el.kind] || 30) * el.s;
  if (el.shadow && el.band !== 'sky') shadowEllipse(ctx, el.x, el.y + r * 0.82, r * 0.85);
  if (el.glow) glowHalo(ctx, el.x, el.y, r * 1.9, '#ffd166');
  ctx.save();
  ctx.translate(el.x, el.y);
  ctx.scale(el.s * (el.flip ? -1 : 1), el.s);
  fn(ctx, el, C, C2, world);
  ctx.restore();
  if (el.pattern) patternOverlay(ctx, el.x, el.y, r * 0.62, el.pattern, 'rgba(255,255,255,0.85)');
}

export function renderScene(ctx, puzzle, panel) {
  ctx.clearRect(0, 0, W, H);
  drawBackdrop(ctx, puzzle.world, puzzle.backdropSeed);
  for (const el of panel === 'a' ? puzzle.a : puzzle.b) drawElement(ctx, el, puzzle.world);
  drawFinish(ctx, puzzle.backdropSeed);
}

// A found difference: double ring + tick badge, identical on both panels so
// screenshots read instantly. pop is 0..1 for the find animation.
export function drawMarker(ctx, x, y, r, pop = 1, colour = '#ffd166') {
  const rr = r * (0.6 + 0.4 * pop);
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.75 * pop;
  ctx.beginPath(); ctx.arc(x, y, rr + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,16,44,0.65)'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rr + 5, 0, Math.PI * 2);
  ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rr - 2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  const bx = x + rr * 0.78, by = y - rr * 0.78;
  circle(ctx, bx, by, 12, colour);
  ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,16,44,0.7)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 5.5, by + 0.5); ctx.lineTo(bx - 1.5, by + 4.5); ctx.lineTo(bx + 6, by - 4.5);
  ctx.strokeStyle = '#2b2340'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}

export function drawHintPulse(ctx, x, y, r, t) {
  const rr = r + 14 + Math.sin(t * 6) * 7;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(76,201,240,0.95)'; ctx.lineWidth = 4;
  ctx.setLineDash([12, 9]); ctx.lineDashOffset = -t * 46; ctx.stroke();
  ctx.restore();
}

export function drawMistake(ctx, x, y, age) {
  const s = 15 * (1 + age * 0.7);
  ctx.save(); ctx.globalAlpha = Math.max(0, 1 - age);
  ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s);
  ctx.stroke(); ctx.restore();
}
