// Shared painting helpers: colour shading, soft shapes, glow, grain.
// Everything is drawn with canvas 2D vector shapes — no images, no fonts
// beyond the system stack, no network.
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f >= 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
export function alpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
export function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
export function glowHalo(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(color.startsWith('#') ? color : '#ffd166', 0.55));
  g.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
// Pattern overlay (stripes / dots) clipped to a circle — the visible cue for
// "pattern changed" differences on roofs, sails, shells, umbrellas & co.
export function patternOverlay(ctx, x, y, r, pattern, color) {
  if (!pattern) return;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.globalAlpha = 0.5; ctx.fillStyle = color;
  if (pattern === 1) {
    for (let i = -3; i <= 3; i++) ctx.fillRect(x + i * r * 0.42 - r * 0.1, y - r, r * 0.2, r * 2);
  } else {
    for (let ix = -2; ix <= 2; ix++)
      for (let iy = -2; iy <= 2; iy++)
        circle(ctx, x + ix * r * 0.45 + (iy % 2) * r * 0.2, y + iy * r * 0.45, r * 0.11, color);
  }
  ctx.restore();
}
// Ground-contact shadow: a wide soft pool plus a darker core right under
// the element, so things sit ON the ground instead of floating over it.
// strength 0..1 scales with depth (nearer = darker, crisper).
export function shadowEllipse(ctx, x, y, rx, strength = 0.6) {
  ellipse(ctx, x, y, rx * 1.18, rx * 0.3, `rgba(20,16,40,${0.1 + 0.1 * strength})`);
  ellipse(ctx, x, y, rx * 0.78, rx * 0.2, `rgba(16,12,36,${0.16 + 0.2 * strength})`);
}
