// Drawable elements, part 1: sky, plants and creatures. Each function draws
// in local coordinates centred on (0,0) at scale 1; the dispatcher applies
// position, scale and flip. C / C2 are the element's two accent colours.
import { shade, circle, ellipse, poly, line, rrect } from './paint.js';

const ink = 'rgba(24,18,44,0.55)';
function outline(ctx, w = 2.4) { ctx.strokeStyle = ink; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }

export const NATURE = {
  cloud(ctx, el, C) {
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ellipse(ctx, 0, 6, 40, 17, 'rgba(255,255,255,0.94)');
    circle(ctx, -20, 0, 19, '#ffffff'); circle(ctx, 2, -10, 25, '#ffffff'); circle(ctx, 24, 1, 17, '#ffffff');
    ellipse(ctx, 0, 13, 36, 11, 'rgba(190,205,235,0.55)');
    circle(ctx, -8, -14, 7, shade(C, 0.55));
  },
  bird(ctx, el, C) {
    ellipse(ctx, 0, 2, 19, 12, C); outline(ctx);
    circle(ctx, 16, -7, 9, C); outline(ctx);
    poly(ctx, [[24, -8], [36, -4], [24, -1]], '#f2a541');
    circle(ctx, 18, -9, 2.4, '#1c1830');
    ctx.beginPath(); ctx.ellipse(-3, 0, 13, 7, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = shade(C, -0.25); ctx.fill(); outline(ctx, 2);
    poly(ctx, [[-17, 0], [-32, -8], [-30, 6]], shade(C, -0.35));
    ellipse(ctx, 4, 7, 11, 6, 'rgba(255,255,255,0.75)');
  },
  gull(ctx, el, C) {
    ellipse(ctx, 0, 4, 20, 11, '#f7f4ec'); outline(ctx);
    circle(ctx, 17, -5, 8.5, '#f7f4ec'); outline(ctx);
    poly(ctx, [[24, -6], [38, -2], [24, 1]], '#f2a541');
    circle(ctx, 19, -7, 2.2, '#1c1830');
    ctx.beginPath(); ctx.ellipse(-4, -2, 14, 6, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = shade(C, 0.15); ctx.fill(); outline(ctx, 2);
    line(ctx, -2, 14, -2, 22, '#f2a541', 2.6); line(ctx, 7, 14, 7, 22, '#f2a541', 2.6);
  },
  kite(ctx, el, C, C2) {
    poly(ctx, [[0, -30], [20, -4], [0, 26], [-20, -4]], C); outline(ctx);
    poly(ctx, [[0, -30], [20, -4], [0, -4]], C2);
    poly(ctx, [[0, 26], [-20, -4], [0, -4]], shade(C, 0.3));
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(14, 44, 2, 60);
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
    for (const [x, y] of [[8, 40], [6, 52]]) poly(ctx, [[x, y], [x + 11, y - 5], [x + 11, y + 6]], C2);
  },
  balloon(ctx, el, C, C2) {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.ellipse(0, -12, 26, 30, 0, Math.PI * (0.5 + i * 0.16), Math.PI * (0.5 + (i + 1) * 0.16));
      ctx.lineTo(0, -12); ctx.closePath();
      ctx.fillStyle = i % 2 ? C : C2; ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(0, -12, 26, 30, 0, 0, Math.PI * 2); outline(ctx);
    line(ctx, -13, 14, -8, 28, ink, 2); line(ctx, 13, 14, 8, 28, ink, 2);
    rrect(ctx, -11, 28, 22, 15, 3, '#9a6a3f'); outline(ctx, 2);
    ellipse(ctx, -9, -24, 7, 12, 'rgba(255,255,255,0.5)', -0.4);
  },
  star(ctx, el, C) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 8 : 18;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    poly(ctx, pts, C); outline(ctx, 2);
    circle(ctx, 0, 0, 3.4, shade(C, 0.5));
  },
  snowflake(ctx, el, C) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3, x = Math.cos(a) * 17, y = Math.sin(a) * 17;
      line(ctx, 0, 0, x, y, '#ffffff', 3.4);
      line(ctx, x * 0.62, y * 0.62, x * 0.62 + Math.cos(a + 0.8) * 7, y * 0.62 + Math.sin(a + 0.8) * 7, '#ffffff', 2.4);
      line(ctx, x * 0.62, y * 0.62, x * 0.62 + Math.cos(a - 0.8) * 7, y * 0.62 + Math.sin(a - 0.8) * 7, '#ffffff', 2.4);
    }
    circle(ctx, 0, 0, 4, C);
  },
  planet(ctx, el, C, C2) {
    circle(ctx, 0, 0, 24, C); outline(ctx);
    ellipse(ctx, -7, -6, 10, 6, shade(C, 0.35), -0.4);
    ellipse(ctx, 9, 9, 8, 5, shade(C, -0.2), 0.3);
    ctx.save(); ctx.rotate(-0.3);
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = C2; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 10, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.strokeStyle = shade(C2, 0.4); ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  },
  comet(ctx, el, C) {
    for (let i = 0; i < 4; i++)
      line(ctx, 8, -2 + i * 3, -34 - i * 4, -16 + i * 9, `rgba(160,220,255,${0.75 - i * 0.16})`, 5 - i);
    circle(ctx, 12, 0, 12, '#dff6ff'); circle(ctx, 12, 0, 8, C);
  },
  firefly(ctx, el, C) {
    ellipse(ctx, -7, -6, 9, 5, 'rgba(255,255,255,0.75)', -0.6);
    ellipse(ctx, 7, -6, 9, 5, 'rgba(255,255,255,0.75)', 0.6);
    ellipse(ctx, 0, 2, 7, 10, '#3a3348'); outline(ctx, 2);
    circle(ctx, 0, 8, 5.5, '#ffe66d');
  },
  leaf(ctx, el, C) {
    ctx.beginPath(); ctx.moveTo(0, -18);
    ctx.quadraticCurveTo(18, -4, 4, 16); ctx.quadraticCurveTo(-14, 6, 0, -18);
    ctx.fillStyle = C; ctx.fill(); outline(ctx, 2);
    line(ctx, 0, -16, 2, 20, shade(C, -0.35), 2.4);
  },
  butterfly(ctx, el, C, C2) {
    ellipse(ctx, -13, -8, 14, 10, C, -0.6); outline(ctx, 2);
    ellipse(ctx, 13, -8, 14, 10, C, 0.6); outline(ctx, 2);
    ellipse(ctx, -11, 8, 11, 8, C2, 0.5); ellipse(ctx, 11, 8, 11, 8, C2, -0.5);
    circle(ctx, -14, -9, 3.4, '#ffffff'); circle(ctx, 14, -9, 3.4, '#ffffff');
    ellipse(ctx, 0, 0, 3.6, 13, '#332b45');
    line(ctx, 0, -12, -8, -22, ink, 2); line(ctx, 0, -12, 8, -22, ink, 2);
    circle(ctx, -8, -22, 2.6, C); circle(ctx, 8, -22, 2.6, C);
  },
  pine(ctx, el, C) {
    rrect(ctx, -4, 16, 8, 20, 2, '#7a4a2b');
    for (let i = 0; i < 3; i++) {
      const w = 34 - i * 8, y = 22 - i * 19;
      poly(ctx, [[-w / 2, y], [0, y - 30], [w / 2, y]], shade(C, i * 0.13 - 0.1)); outline(ctx, 2);
    }
    circle(ctx, 0, -40, 4, '#ffd166');
    for (const [x, y] of [[-10, 6], [9, -6], [-6, -20]]) circle(ctx, x, y, 3, '#e4572e');
  },
  roundTree(ctx, el, C, C2) {
    rrect(ctx, -4.5, 8, 9, 30, 3, '#7a4a2b'); outline(ctx, 2);
    line(ctx, 0, 14, -16, -2, '#7a4a2b', 5); line(ctx, 0, 12, 17, -4, '#7a4a2b', 5);
    circle(ctx, -19, -12, 20, shade(C, -0.12)); circle(ctx, 19, -14, 21, shade(C, -0.05));
    circle(ctx, 0, -28, 25, C); outline(ctx, 2);
    for (const [x, y] of [[-16, -26], [12, -36], [20, -12], [-4, -14], [4, -48]])
      circle(ctx, x, y, 4, C2);
    ellipse(ctx, -10, -36, 11, 7, 'rgba(255,255,255,0.28)', -0.4);
  },
  cactus(ctx, el, C) {
    rrect(ctx, -9, -34, 18, 70, 9, C); outline(ctx);
    rrect(ctx, -26, -16, 12, 30, 6, shade(C, -0.08)); outline(ctx, 2);
    rrect(ctx, 14, -24, 12, 36, 6, shade(C, 0.08)); outline(ctx, 2);
    line(ctx, -3, -28, -3, 30, shade(C, -0.3), 2.4); line(ctx, 4, -28, 4, 30, shade(C, 0.3), 2.4);
    circle(ctx, 0, -38, 7, '#ef476f'); circle(ctx, 0, -38, 3, '#ffd166');
  },
  flower(ctx, el, C, C2) {
    line(ctx, 0, 18, 0, -2, '#3e7a4a', 3.4);
    ellipse(ctx, -8, 10, 9, 4.5, '#4c9a5e', -0.5); ellipse(ctx, 8, 13, 9, 4.5, '#4c9a5e', 0.5);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ellipse(ctx, Math.cos(a) * 11, -12 + Math.sin(a) * 11, 9, 6.5, C, a);
    }
    circle(ctx, 0, -12, 7, C2); outline(ctx, 2);
    circle(ctx, 0, -12, 2.6, shade(C2, -0.3));
  },
  mushroom(ctx, el, C) {
    rrect(ctx, -8, -2, 16, 24, 6, '#f7ede2'); outline(ctx, 2);
    ctx.beginPath(); ctx.arc(0, -2, 27, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = C; ctx.fill(); outline(ctx);
    for (const [x, y, r] of [[-13, -14, 5], [4, -22, 6], [15, -10, 4], [-2, -9, 3.4]])
      circle(ctx, x, y, r, 'rgba(255,255,255,0.92)');
    ellipse(ctx, 0, 22, 20, 5, 'rgba(60,90,50,0.5)');
  },
  coral(ctx, el, C, C2) {
    ctx.strokeStyle = C; ctx.lineCap = 'round';
    const branch = (x, y, a, len, w) => {
      if (len < 9) { circle(ctx, x, y, w * 0.85, C2); return; }
      const nx = x + Math.cos(a) * len, ny = y + Math.sin(a) * len;
      line(ctx, x, y, nx, ny, C, w);
      branch(nx, ny, a - 0.42, len * 0.72, w * 0.74);
      branch(nx, ny, a + 0.36, len * 0.76, w * 0.74);
    };
    branch(0, 30, -Math.PI / 2, 30, 11);
    branch(-14, 32, -Math.PI / 2 - 0.4, 20, 8);
    branch(15, 32, -Math.PI / 2 + 0.45, 18, 8);
  },
  kelp(ctx, el, C) {
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.moveTo(dx, 34);
      ctx.bezierCurveTo(dx - 12, 10, dx + 12, -12, dx, -34);
      ctx.strokeStyle = shade(C, dx === 0 ? 0.1 : -0.12); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
      circle(ctx, dx, -36, 5, shade(C, 0.3));
    }
  },
  rock(ctx, el, C) {
    poly(ctx, [[-30, 20], [-22, -8], [-4, -24], [18, -16], [30, 8], [24, 20]], shade(C, -0.05)); outline(ctx);
    poly(ctx, [[-22, -8], [-4, -24], [4, 2], [-10, 14]], shade(C, 0.28));
    line(ctx, 4, 2, 22, 12, shade(C, -0.35), 2.4);
    ellipse(ctx, -12, -14, 8, 4, 'rgba(255,255,255,0.4)', -0.5);
  },
  fish(ctx, el, C, C2) {
    poly(ctx, [[-16, 0], [-32, -15], [-32, 15]], C2); outline(ctx, 2);
    ellipse(ctx, 2, 0, 24, 14, C); outline(ctx);
    ctx.beginPath(); ctx.ellipse(-2, -13, 11, 6, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = C2; ctx.fill(); outline(ctx, 2);
    for (const dx of [-8, 2]) {
      ctx.beginPath(); ctx.arc(dx, 0, 11, -1.1, 1.1);
      ctx.strokeStyle = shade(C, -0.3); ctx.lineWidth = 3.4; ctx.stroke();
    }
    circle(ctx, 15, -4, 3.6, '#ffffff'); circle(ctx, 16, -4, 2, '#1c1830');
    ellipse(ctx, 6, 7, 12, 5, 'rgba(255,255,255,0.55)');
  },
  jellyfish(ctx, el, C, C2) {
    ctx.beginPath(); ctx.arc(0, 2, 24, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = C; ctx.globalAlpha = 0.88; ctx.fill(); ctx.globalAlpha = 1; outline(ctx, 2);
    ellipse(ctx, -8, -12, 9, 6, 'rgba(255,255,255,0.55)', -0.4);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 9, 4);
      ctx.quadraticCurveTo(i * 9 + 7, 18, i * 9, 34);
      ctx.strokeStyle = i % 2 ? C2 : shade(C, 0.2); ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.stroke();
    }
    circle(ctx, -6, -4, 2.4, '#332b45'); circle(ctx, 7, -4, 2.4, '#332b45');
  },
  bubble(ctx, el, C) {
    circle(ctx, 0, 0, 15, 'rgba(220,245,255,0.28)');
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.2; ctx.stroke();
    ellipse(ctx, -5, -6, 4.5, 7, 'rgba(255,255,255,0.8)', -0.5);
    circle(ctx, 7, 8, 3, C);
  },
  turtle(ctx, el, C, C2) {
    ellipse(ctx, -20, 12, 10, 6, shade(C, 0.15), 0.6); ellipse(ctx, 20, 12, 10, 6, shade(C, 0.15), -0.6);
    ellipse(ctx, 0, 0, 27, 20, C); outline(ctx);
    ellipse(ctx, 0, -2, 18, 13, C2); outline(ctx, 2);
    for (const [x, y] of [[-9, -7], [8, -8], [0, 4], [-12, 4], [12, 3]])
      circle(ctx, x, y, 4.6, shade(C2, -0.25));
    circle(ctx, 30, -6, 9, shade(C, 0.25)); outline(ctx, 2);
    circle(ctx, 33, -8, 2.2, '#1c1830');
    ctx.beginPath(); ctx.arc(31, -2, 4, 0.2, 1.6); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
  },
  shell(ctx, el, C, C2) {
    ctx.beginPath(); ctx.arc(0, 8, 24, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath();
    ctx.fillStyle = C; ctx.fill(); outline(ctx);
    for (let i = -2; i <= 2; i++) line(ctx, 0, 10, i * 11, -13 + Math.abs(i) * 4, shade(C, -0.3), 2.6);
    ellipse(ctx, 0, 12, 15, 6, C2); outline(ctx, 2);
  },
  starfish(ctx, el, C) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 11 : 25;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    poly(ctx, pts, C); outline(ctx);
    for (const [x, y] of [[0, -12], [-11, 4], [11, 4], [0, 2], [-6, 12], [7, 12]])
      circle(ctx, x, y, 2.6, 'rgba(255,255,255,0.85)');
  },
  crab(ctx, el, C) {
    for (const s of [-1, 1]) {
      line(ctx, s * 14, 8, s * 30, 18, shade(C, -0.2), 4);
      line(ctx, s * 15, 2, s * 32, 6, shade(C, -0.2), 4);
      circle(ctx, s * 27, -13, 10, C); outline(ctx, 2);
      poly(ctx, [[s * 27, -22], [s * 36, -30], [s * 34, -14]], shade(C, 0.2));
    }
    ellipse(ctx, 0, 2, 21, 15, C); outline(ctx);
    line(ctx, -6, -10, -7, -20, ink, 2.6); line(ctx, 6, -10, 7, -20, ink, 2.6);
    circle(ctx, -7, -22, 4, '#ffffff'); circle(ctx, 7, -22, 4, '#ffffff');
    circle(ctx, -7, -22, 2, '#1c1830'); circle(ctx, 7, -22, 2, '#1c1830');
    ctx.beginPath(); ctx.arc(0, 4, 7, 0.3, Math.PI - 0.3); ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();
  },
  cat(ctx, el, C, C2) {
    ctx.beginPath(); ctx.moveTo(-16, 14); ctx.quadraticCurveTo(-34, 8, -30, -14);
    ctx.strokeStyle = shade(C, -0.15); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    ellipse(ctx, 0, 10, 17, 15, C); outline(ctx);
    circle(ctx, 4, -12, 14, C); outline(ctx);
    poly(ctx, [[-7, -22], [-9, -36], [3, -26]], C); outline(ctx, 2);
    poly(ctx, [[9, -25], [17, -36], [18, -20]], C); outline(ctx, 2);
    poly(ctx, [[-5, -26], [-6, -32], [0, -27]], '#f7a8b8');
    poly(ctx, [[12, -27], [15, -32], [16, -24]], '#f7a8b8');
    circle(ctx, -1, -13, 2.4, '#1c1830'); circle(ctx, 10, -13, 2.4, '#1c1830');
    poly(ctx, [[3, -8], [7, -8], [5, -5]], '#e56b8c');
    ellipse(ctx, 2, 14, 9, 10, shade(C, 0.45));
    rrect(ctx, -8, -1, 24, 6, 3, C2);
    circle(ctx, 5, 7, 3.6, '#ffd166');
    ellipse(ctx, -10, 24, 8, 4.5, shade(C, -0.1)); ellipse(ctx, 12, 24, 8, 4.5, shade(C, -0.1));
  },
  fox(ctx, el, C) {
    poly(ctx, [[-14, 6], [-36, 20], [-30, -4]], shade(C, -0.1)); outline(ctx, 2);
    poly(ctx, [[-36, 20], [-27, 12], [-24, 20]], '#ffffff');
    ellipse(ctx, 0, 10, 19, 13, C); outline(ctx);
    poly(ctx, [[8, -22], [30, -8], [12, 4], [-2, -8]], C); outline(ctx);
    poly(ctx, [[2, -20], [-2, -36], [12, -26]], C); outline(ctx, 2);
    poly(ctx, [[14, -24], [16, -38], [24, -24]], shade(C, -0.12)); outline(ctx, 2);
    poly(ctx, [[20, -12], [30, -8], [18, -2]], '#ffffff');
    circle(ctx, 28, -8, 3, '#1c1830'); circle(ctx, 13, -14, 2.4, '#1c1830');
    for (const dx of [-11, 11]) { rrect(ctx, dx - 3.4, 18, 7, 15, 3, shade(C, -0.25)); }
  },
  deer(ctx, el, C) {
    ellipse(ctx, 0, 8, 24, 15, C); outline(ctx);
    line(ctx, 18, 0, 28, -22, C, 11);
    ellipse(ctx, 31, -26, 11, 8, C, -0.4); outline(ctx, 2);
    poly(ctx, [[39, -30], [48, -24], [38, -19]], shade(C, 0.35));
    circle(ctx, 46, -24, 2.8, '#1c1830'); circle(ctx, 30, -29, 2.4, '#1c1830');
    for (const s of [-1, 1]) {
      line(ctx, 26, -34, 20 + s * 6, -52, '#8a6a45', 3.4);
      line(ctx, 23 + s * 3, -44, 15 + s * 9, -50, '#8a6a45', 2.6);
      line(ctx, 22 + s * 5, -48, 27 + s * 8, -58, '#8a6a45', 2.6);
    }
    for (const dx of [-16, -6, 12, 20]) rrect(ctx, dx - 3, 18, 6.4, 20, 3, shade(C, -0.2));
    for (const [x, y] of [[-12, 2], [2, -2], [12, 6], [-4, 12]]) circle(ctx, x, y, 3.4, 'rgba(255,255,255,0.8)');
    poly(ctx, [[-23, 0], [-32, -8], [-28, 8]], '#ffffff');
  },
  owl(ctx, el, C, C2) {
    ellipse(ctx, 0, 2, 17, 22, C); outline(ctx);
    poly(ctx, [[-15, -14], [-17, -28], [-4, -19]], shade(C, -0.15));
    poly(ctx, [[15, -14], [17, -28], [4, -19]], shade(C, -0.15));
    ellipse(ctx, -15, 4, 7, 15, shade(C, -0.25), 0.25); ellipse(ctx, 15, 4, 7, 15, shade(C, -0.25), -0.25);
    circle(ctx, -7, -9, 7.5, '#ffffff'); circle(ctx, 7, -9, 7.5, '#ffffff');
    circle(ctx, -7, -9, 3.6, '#1c1830'); circle(ctx, 7, -9, 3.6, '#1c1830');
    circle(ctx, -8, -10.5, 1.3, '#ffffff'); circle(ctx, 6, -10.5, 1.3, '#ffffff');
    poly(ctx, [[-3.4, -2], [3.4, -2], [0, 3]], '#f2a541');
    ellipse(ctx, 0, 12, 10, 11, C2);
    for (const y of [6, 12, 18]) line(ctx, -6, y, 6, y, shade(C2, -0.3), 2);
    line(ctx, -7, 24, -7, 29, '#f2a541', 3); line(ctx, 7, 24, 7, 29, '#f2a541', 3);
  },
  frog(ctx, el, C, C2) {
    ellipse(ctx, -18, 14, 13, 7, shade(C, -0.15), 0.5); ellipse(ctx, 18, 14, 13, 7, shade(C, -0.15), -0.5);
    ellipse(ctx, 0, 4, 22, 17, C); outline(ctx);
    circle(ctx, -11, -13, 8, C); outline(ctx, 2); circle(ctx, 11, -13, 8, C); outline(ctx, 2);
    circle(ctx, -11, -14, 4.6, '#ffffff'); circle(ctx, 11, -14, 4.6, '#ffffff');
    circle(ctx, -11, -14, 2.4, '#1c1830'); circle(ctx, 11, -14, 2.4, '#1c1830');
    ellipse(ctx, 0, 12, 13, 9, shade(C, 0.5));
    ctx.beginPath(); ctx.arc(0, 0, 11, 0.35, Math.PI - 0.35); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();
    circle(ctx, -15, 2, 4.4, 'rgba(247,168,184,0.8)'); circle(ctx, 15, 2, 4.4, 'rgba(247,168,184,0.8)');
    circle(ctx, 0, -20, 5, C2);
  },
  snail(ctx, el, C, C2) {
    ellipse(ctx, 4, 16, 28, 9, shade(C2, 0.25)); outline(ctx, 2);
    circle(ctx, -8, -4, 21, C); outline(ctx);
    ctx.beginPath(); ctx.arc(-8, -4, 13, 0, Math.PI * 1.7); ctx.strokeStyle = shade(C, -0.35); ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(-8, -4, 6, 0, Math.PI * 1.8); ctx.stroke();
    line(ctx, 24, 8, 30, -14, shade(C2, 0.1), 4); line(ctx, 17, 8, 18, -16, shade(C2, 0.1), 4);
    circle(ctx, 31, -16, 4.6, '#ffffff'); circle(ctx, 18, -18, 4.6, '#ffffff');
    circle(ctx, 31, -16, 2.2, '#1c1830'); circle(ctx, 18, -18, 2.2, '#1c1830');
    circle(ctx, 26, 6, 3.6, 'rgba(247,168,184,0.85)');
  },
  plant(ctx, el, C, C2) {
    poly(ctx, [[-15, 8], [15, 8], [11, 30], [-11, 30]], C2); outline(ctx, 2);
    rrect(ctx, -17, 2, 34, 9, 3, shade(C2, -0.2)); outline(ctx, 2);
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.beginPath(); ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(Math.sin(a) * 22, -14, Math.sin(a) * 30, -30 + Math.abs(a) * 10);
      ctx.strokeStyle = C; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
      circle(ctx, Math.sin(a) * 30, -30 + Math.abs(a) * 10, 4.6, shade(C, 0.3));
    }
  },
};
