// Backdrops: identical in both panels (seeded once per puzzle), they give
// each world its depth — gradient sky, celestial body, far silhouette,
// mid-ground band, textured foreground, water shimmer, vignette and grain.
// The differences live in the elements scattered on top (scene.js).
import { makeRng } from './rng.js';
import { shade, alpha, circle, ellipse, poly, line, glowHalo } from './paint.js';
import { W, H } from './scene.js';

const DARK_SKY = new Set(['market', 'desert', 'station', 'clockwork']);

function skyStars(ctx, rng, n, maxY) {
  for (let i = 0; i < n; i++) {
    const x = rng.range(0, W), y = rng.range(0, maxY), r = rng.range(0.7, 2.1);
    ctx.globalAlpha = rng.range(0.35, 0.95);
    circle(ctx, x, y, r, '#ffffff');
    if (r > 1.7) { line(ctx, x - 5, y, x + 5, y, 'rgba(255,255,255,0.5)', 1); line(ctx, x, y - 5, x, y + 5, 'rgba(255,255,255,0.5)', 1); }
  }
  ctx.globalAlpha = 1;
}

function celestial(ctx, world, rng) {
  const x = rng.range(120, W - 120), y = rng.range(64, 128);
  if (world.celestial === 'sun') {
    glowHalo(ctx, x, y, 130, '#ffd166');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, x + Math.cos(a) * 40, y + Math.sin(a) * 40, x + Math.cos(a) * 54, y + Math.sin(a) * 54, 'rgba(255,209,102,0.75)', 4);
    }
    circle(ctx, x, y, 34, '#ffe3a3'); circle(ctx, x, y, 27, '#ffd166');
  } else if (world.celestial === 'moon') {
    glowHalo(ctx, x, y, 96, '#f7ede2');
    // True crescent path (no dark disc painted over the gradient sky).
    ctx.beginPath();
    ctx.arc(x, y, 30, Math.PI * 0.32, Math.PI * 1.68, false);
    ctx.quadraticCurveTo(x - 6, y, x + Math.cos(Math.PI * 0.32) * 30, y + Math.sin(Math.PI * 0.32) * 30);
    ctx.closePath();
    ctx.fillStyle = '#f7ede2'; ctx.fill();
    circle(ctx, x - 14, y - 8, 5, '#e3d5c2'); circle(ctx, x - 8, y + 12, 4, '#e3d5c2');
  } else if (world.celestial === 'planet') {
    glowHalo(ctx, x, y, 110, '#4cc9f0');
    const g = ctx.createRadialGradient(x - 14, y - 14, 6, x, y, 44);
    g.addColorStop(0, '#9be7ff'); g.addColorStop(0.6, '#3a86c8'); g.addColorStop(1, '#1d4e7a');
    circle(ctx, x, y, 42, g);
    ellipse(ctx, x - 12, y - 8, 16, 9, 'rgba(128,237,153,0.8)', -0.4);
    ellipse(ctx, x + 14, y + 14, 13, 7, 'rgba(128,237,153,0.7)', 0.3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.32);
    ctx.beginPath(); ctx.ellipse(0, 0, 66, 15, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(247,237,226,0.75)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
  }
  return { x, y };
}

function farSilhouette(ctx, world, rng) {
  const base = 348, col = world.far;
  if (world.backdrop === 'mountains' || world.backdrop === 'forest') {
    for (let layer = 0; layer < 2; layer++) {
      const c = layer ? shade(col, -0.12) : alpha(col, 0.75);
      const pts = [[-20, base]];
      let x = -20;
      while (x < W + 40) {
        const peakY = base - rng.range(90, 190) + layer * 46;
        pts.push([x + rng.range(50, 110), peakY]);
        x += rng.range(110, 190);
        pts.push([x, base - rng.range(16, 54) + layer * 30]);
      }
      pts.push([W + 20, base]);
      poly(ctx, pts, c);
      if (world.backdrop === 'mountains' && layer === 0) { // snow caps
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        for (const [px, py] of pts) if (py < base - 120) poly(ctx, [[px - 17, py + 24], [px, py], [px + 17, py + 24], [px + 6, py + 17], [px, py + 25], [px - 7, py + 16]], 'rgba(255,255,255,0.92)');
      }
      if (world.backdrop === 'forest') { // tree-line bumps
        for (let i = 0; i < 46; i++) {
          const tx = rng.range(0, W), ty = base - rng.range(0, 26) + layer * 22, r = rng.range(13, 30);
          circle(ctx, tx, ty - r * 0.5, r, c);
        }
      }
    }
  } else if (world.backdrop === 'city' || world.backdrop === 'canal' || world.backdrop === 'station') {
    let x = -10;
    while (x < W + 10) {
      const bw = rng.range(46, 96), bh = rng.range(90, 215);
      ctx.fillStyle = alpha(col, rng.range(0.8, 1));
      ctx.fillRect(x, base - bh, bw, bh);
      if (rng.chance(0.45)) poly(ctx, [[x - 3, base - bh], [x + bw / 2, base - bh - rng.range(18, 40)], [x + bw + 3, base - bh]], shade(col, -0.18));
      if (rng.chance(0.3)) { ctx.fillRect(x + bw / 2 - 3, base - bh - 34, 6, 36); circle(ctx, x + bw / 2, base - bh - 38, 5, '#ffd166'); }
      for (let wy = base - bh + 14; wy < base - 16; wy += 21)
        for (let wx = x + 8; wx < x + bw - 10; wx += 17)
          if (rng.chance(0.55)) { ctx.fillStyle = rng.chance(0.8) ? 'rgba(255,209,102,0.9)' : 'rgba(190,230,255,0.85)'; ctx.fillRect(wx, wy, 8, 11); }
      x += bw + rng.range(2, 12);
    }
  } else if (world.backdrop === 'dunes') {
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath(); ctx.moveTo(-20, base);
      for (let x = -20; x <= W + 20; x += 40)
        ctx.lineTo(x, base - 30 - layer * 34 - Math.sin(x / 150 + layer * 2.1) * 34 - rng.range(0, 8));
      ctx.lineTo(W + 20, base); ctx.closePath();
      ctx.fillStyle = alpha(shade(col, layer * 0.14), 0.85); ctx.fill();
    }
  } else if (world.backdrop === 'sea') {
    poly(ctx, [[-20, base], [90, base - 74], [210, base - 38], [330, base]], alpha(col, 0.85));
    poly(ctx, [[470, base], [610, base - 92], [740, base - 44], [820, base]], alpha(col, 0.9));
    for (let i = 0; i < 26; i++) ellipse(ctx, rng.range(0, W), rng.range(base - 60, base - 6), rng.range(8, 22), 5, alpha(shade(col, -0.15), 0.6));
  } else if (world.backdrop === 'reef') {
    for (let i = 0; i < 7; i++) { // god rays
      const x = rng.range(0, W);
      poly(ctx, [[x, 0], [x + 42, 0], [x + 130, base + 90], [x + 40, base + 90]], 'rgba(190,240,255,0.10)');
    }
    for (let i = 0; i < 30; i++) {
      const x = rng.range(0, W), r = rng.range(24, 74);
      circle(ctx, x, base + rng.range(-6, 30), r, alpha(col, rng.range(0.5, 0.95)));
    }
  }
}

function groundBands(ctx, world, rng) {
  // mid band
  ctx.beginPath(); ctx.moveTo(0, 356);
  for (let x = 0; x <= W; x += 50) ctx.lineTo(x, 356 + Math.sin(x / 170) * 13 + rng.range(-3, 3));
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  const g1 = ctx.createLinearGradient(0, 340, 0, H);
  g1.addColorStop(0, world.mid); g1.addColorStop(1, shade(world.mid, -0.22));
  ctx.fillStyle = g1; ctx.fill();
  // foreground band
  ctx.beginPath(); ctx.moveTo(0, 478);
  for (let x = 0; x <= W; x += 50) ctx.lineTo(x, 478 + Math.sin(x / 140 + 2) * 12 + rng.range(-3, 3));
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  const g2 = ctx.createLinearGradient(0, 460, 0, H);
  g2.addColorStop(0, world.ground); g2.addColorStop(1, world.ground2);
  ctx.fillStyle = g2; ctx.fill();
  if (world.water) { // shimmer + reflections
    for (let i = 0; i < 90; i++) {
      const y = rng.range(372, H - 14), len = rng.range(12, 52);
      ctx.globalAlpha = rng.range(0.1, 0.4);
      line(ctx, rng.range(0, W - len), y, rng.range(0, W - len) + len, y, '#dff6ff', rng.range(1.4, 3));
    }
    ctx.globalAlpha = 1;
  } else { // speckled texture: pebbles, petals, snow sparkle, sand
    for (let i = 0; i < 240; i++) {
      const y = rng.range(366, H - 8);
      ctx.globalAlpha = rng.range(0.08, 0.3);
      circle(ctx, rng.range(0, W), y, rng.range(1, 3.4), rng.chance(0.5) ? '#ffffff' : shade(world.ground2, -0.3));
    }
    ctx.globalAlpha = 1;
    // a soft winding path
    ctx.beginPath(); ctx.moveTo(W * 0.42, H);
    ctx.bezierCurveTo(W * 0.36, 520, W * 0.58, 470, W * 0.5, 392);
    ctx.strokeStyle = 'rgba(255,244,214,0.20)'; ctx.lineWidth = 44; ctx.lineCap = 'round'; ctx.stroke();
  }
}

// Small ground detail scattered with perspective: tiny and pale near the
// horizon, bigger and darker in front — grass tufts, pebbles, petals, foam.
function groundDetail(ctx, world, rng) {
  for (let i = 0; i < 150; i++) {
    const y = 368 + Math.pow(rng.next(), 1.35) * (H - 380);
    const t = (y - 368) / (H - 368); // 0 horizon -> 1 front
    const x = rng.range(6, W - 6), r = 1.6 + t * 5.2;
    ctx.globalAlpha = 0.14 + t * 0.3;
    if (world.water) { // foam flecks / sparkle on the water
      ellipse(ctx, x, y, r * 2.1, r * 0.42, '#eaf9ff');
    } else if (rng.chance(0.55)) { // grass / fern tuft: three blades
      ctx.strokeStyle = shade(world.ground2, -0.25);
      ctx.lineWidth = 1 + t * 1.6; ctx.lineCap = 'round';
      for (const dx of [-r, 0, r]) {
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + dx * 0.4, y - r * 1.5, x + dx, y - r * 2.3); ctx.stroke();
      }
    } else { // pebble / petal / snow lump with a lit top
      ellipse(ctx, x, y, r * 1.25, r * 0.62, shade(world.ground2, -0.18));
      ellipse(ctx, x - r * 0.3, y - r * 0.28, r * 0.62, r * 0.3, 'rgba(255,255,255,0.55)');
    }
  }
  ctx.globalAlpha = 1;
}

// Soft silhouetted foliage framing the bottom corners — the classic
// picture-book foreground that makes the scene feel deep. Dark, blurred
// shapes only (no hard detail), identical in both panels.
function foregroundFrame(ctx, world, rng) {
  const col = shade(world.ground2, -0.42);
  for (const side of [0, 1]) {
    const cx = side ? W + 26 : -26;
    for (let i = 0; i < 9; i++) {
      const x = cx + (side ? -1 : 1) * rng.range(0, 118);
      const y = H + rng.range(-6, 26) - rng.range(0, 54);
      const r = rng.range(30, 74);
      ctx.globalAlpha = rng.range(0.32, 0.55);
      circle(ctx, x, y, r, col);
    }
    // a few hanging leaves from the top corner
    for (let i = 0; i < 5; i++) {
      const x = cx + (side ? -1 : 1) * rng.range(0, 84);
      ctx.globalAlpha = rng.range(0.2, 0.38);
      ellipse(ctx, x, rng.range(-24, 16), rng.range(16, 34), rng.range(9, 18), col, rng.range(-0.7, 0.7));
    }
  }
  ctx.globalAlpha = 1;
}

export function drawBackdrop(ctx, world, seed) {
  const rng = makeRng('backdrop-' + seed + '-' + world.id);
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, world.sky[0]); sky.addColorStop(0.55, world.sky[1]); sky.addColorStop(1, world.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  if (DARK_SKY.has(world.id)) skyStars(ctx, rng, 130, 300);
  if (world.id === 'reef') skyStars(ctx, rng, 60, 420); // marine snow
  celestial(ctx, world, rng);
  farSilhouette(ctx, world, rng);
  // Horizon haze: a pale band where far silhouette meets ground.
  const hz = ctx.createLinearGradient(0, 306, 0, 392);
  hz.addColorStop(0, 'rgba(255,255,255,0)');
  hz.addColorStop(0.55, alpha(world.sky[2], 0.34));
  hz.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hz; ctx.fillRect(0, 306, W, 86);
  groundBands(ctx, world, rng);
  groundDetail(ctx, world, rng);
  foregroundFrame(ctx, world, rng);
}

export function drawFinish(ctx, seed) {
  const rng = makeRng('grain-' + seed);
  for (let i = 0; i < 420; i++) {
    ctx.globalAlpha = rng.range(0.02, 0.07);
    circle(ctx, rng.range(0, W), rng.range(0, H), rng.range(0.6, 1.8), rng.chance(0.5) ? '#ffffff' : '#14102a');
  }
  ctx.globalAlpha = 1;
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(10,8,30,0)'); v.addColorStop(1, 'rgba(10,8,30,0.30)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
