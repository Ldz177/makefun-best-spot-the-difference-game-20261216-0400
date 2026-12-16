// Drawable elements, part 2: buildings, boats and objects. Same local
// coordinate convention as elements-nature.js. Lit windows / bulbs follow
// el.glow, so a "light toggled" difference is unmistakable once spotted.
import { shade, circle, ellipse, poly, line, rrect } from './paint.js';

const ink = 'rgba(24,18,44,0.55)';
function outline(ctx, w = 2.4) { ctx.strokeStyle = ink; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
function win(ctx, x, y, w, h, lit) {
  rrect(ctx, x, y, w, h, 2, lit ? '#ffd166' : '#9fc6dd'); outline(ctx, 1.8);
  line(ctx, x + w / 2, y, x + w / 2, y + h, ink, 1.4);
}
function numBadge(ctx, el, x, y, r, bg) {
  circle(ctx, x, y, r, bg); outline(ctx, 2);
  ctx.fillStyle = '#2b2340'; ctx.font = `bold ${r * 1.25}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(el.num), x, y + 1);
}

export const BUILT = {
  house(ctx, el, C, C2) {
    rrect(ctx, 12, -34, 10, 22, 2, '#8a6a5a'); outline(ctx, 2);
    circle(ctx, 17, -40, 6, 'rgba(255,255,255,0.75)'); circle(ctx, 22, -50, 8, 'rgba(255,255,255,0.55)');
    rrect(ctx, -30, -8, 60, 44, 3, shade(C, 0.45)); outline(ctx);
    poly(ctx, [[-38, -6], [0, -38], [38, -6]], C); outline(ctx);
    poly(ctx, [[-38, -6], [0, -38], [0, -6]], shade(C, 0.18));
    win(ctx, -24, 2, 14, 16, el.glow); win(ctx, 12, 2, 14, 16, !el.glow);
    rrect(ctx, -7, 8, 15, 28, 6, C2); outline(ctx, 2);
    circle(ctx, 4, 23, 2.2, '#ffd166');
    numBadge(ctx, el, 0, -18, 8.5, '#f7ede2');
    for (const dx of [-26, 22]) { circle(ctx, dx, 34, 5, '#e56b8c'); circle(ctx, dx + 7, 36, 4, '#ffd166'); }
  },
  tower(ctx, el, C, C2) {
    rrect(ctx, -17, -34, 34, 72, 4, shade(C, 0.35)); outline(ctx);
    for (let i = -1; i <= 1; i++) rrect(ctx, i * 13 - 5, -46, 10, 14, 2, shade(C, 0.1));
    poly(ctx, [[-22, -34], [0, -58], [22, -34]], C2); outline(ctx);
    line(ctx, 0, -58, 0, -72, ink, 2.6);
    poly(ctx, [[0, -72], [17, -66], [0, -60]], C);
    win(ctx, -7, -22, 14, 17, el.glow); win(ctx, -7, 4, 14, 17, !el.glow);
    rrect(ctx, -8, 18, 16, 20, 7, shade(C, -0.25)); outline(ctx, 2);
    for (const y of [-8, 14]) line(ctx, -17, y, 17, y, 'rgba(24,18,44,0.25)', 2.4);
  },
  clockTower(ctx, el, C, C2) {
    rrect(ctx, -18, -30, 36, 68, 4, shade(C, 0.4)); outline(ctx);
    poly(ctx, [[-24, -30], [0, -60], [24, -30]], C2); outline(ctx);
    circle(ctx, 0, -62, 4.5, '#ffd166');
    circle(ctx, 0, -12, 16, '#f7ede2'); outline(ctx);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line(ctx, Math.cos(a) * 12.5, -12 + Math.sin(a) * 12.5, Math.cos(a) * 14.5, -12 + Math.sin(a) * 14.5, ink, 1.8);
    }
    const ha = ((el.num % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    line(ctx, 0, -12, Math.cos(ha) * 9, -12 + Math.sin(ha) * 9, '#2b2340', 3.4);
    line(ctx, 0, -12, 0, -24, '#2b2340', 2.4);
    circle(ctx, 0, -12, 2.6, C);
    win(ctx, -7, 10, 14, 16, el.glow);
    rrect(ctx, -8, 24, 16, 14, 6, shade(C, -0.2)); outline(ctx, 2);
  },
  clock(ctx, el, C, C2) {
    circle(ctx, 0, 0, 27, C); outline(ctx);
    circle(ctx, 0, 0, 21, '#f7ede2'); outline(ctx, 2);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      circle(ctx, Math.cos(a) * 16.5, Math.sin(a) * 16.5, i % 3 ? 1.6 : 2.6, C2);
    }
    const ha = ((el.num % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    line(ctx, 0, 0, Math.cos(ha) * 11, Math.sin(ha) * 11, '#2b2340', 4);
    line(ctx, 0, 0, Math.cos(ha + 2.2) * 15, Math.sin(ha + 2.2) * 15, '#2b2340', 2.8);
    circle(ctx, 0, 0, 3.4, C2);
    circle(ctx, -17, -25, 7, C2); circle(ctx, 17, -25, 7, C2);
  },
  dome(ctx, el, C, C2) {
    rrect(ctx, -32, 6, 64, 32, 3, shade(C, 0.42)); outline(ctx);
    ctx.beginPath(); ctx.arc(0, 8, 32, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = C; ctx.fill(); outline(ctx);
    for (const dx of [-20, -7, 7, 20]) {
      ctx.beginPath(); ctx.moveTo(dx, 8);
      ctx.quadraticCurveTo(dx * 0.7, -18, 0, -24);
      ctx.strokeStyle = shade(C, -0.3); ctx.lineWidth = 2.2; ctx.stroke();
    }
    line(ctx, 0, -24, 0, -38, ink, 2.6); circle(ctx, 0, -41, 4.5, '#ffd166');
    win(ctx, -24, 16, 12, 15, el.glow); win(ctx, 12, 16, 12, 15, !el.glow);
    rrect(ctx, -7, 14, 14, 24, 6, C2); outline(ctx, 2);
  },
  lighthouse(ctx, el, C, C2) {
    poly(ctx, [[-16, 40], [-10, -30], [10, -30], [16, 40]], '#f7ede2'); outline(ctx);
    for (const [y, h] of [[-18, 13], [4, 14], [26, 14]]) {
      const wTop = 11.5 - (y + 30) * 0.03, wBot = wTop + 2.4;
      poly(ctx, [[-wTop, y], [wTop, y], [wBot, y + h], [-wBot, y + h]], C);
    }
    rrect(ctx, -13, -44, 26, 15, 3, '#332b45'); outline(ctx, 2);
    circle(ctx, 0, -36, 6.5, el.glow ? '#ffe66d' : '#8fa3b8');
    poly(ctx, [[-16, -44], [0, -60], [16, -44]], C2); outline(ctx, 2);
    if (el.glow) {
      poly(ctx, [[6, -36], [58, -50], [58, -22]], 'rgba(255,230,109,0.35)');
      poly(ctx, [[-6, -36], [-58, -50], [-58, -22]], 'rgba(255,230,109,0.35)');
    }
    rrect(ctx, -6, 22, 12, 18, 5, shade(C, -0.3)); outline(ctx, 2);
    poly(ctx, [[-30, 44], [-14, 34], [16, 34], [32, 44]], '#6b7a8f');
  },
  stall(ctx, el, C, C2) {
    rrect(ctx, -34, 8, 68, 30, 3, '#9a6a3f'); outline(ctx);
    for (const dx of [-30, 26]) rrect(ctx, dx, -22, 6, 34, 2, '#7a4a2b');
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-40 + i * 13.4, -22); ctx.lineTo(-40 + (i + 1) * 13.4, -22);
      ctx.lineTo(-34 + (i + 1) * 11.4, -40); ctx.lineTo(-34 + i * 11.4, -40);
      ctx.closePath(); ctx.fillStyle = i % 2 ? '#f7ede2' : C; ctx.fill(); outline(ctx, 1.6);
    }
    for (let i = 0; i < 5; i++) circle(ctx, -26 + i * 13, 2, 6.4, i % 2 ? C2 : shade(C, 0.25));
    for (let i = 0; i < 4; i++) circle(ctx, -19 + i * 13, -8, 5.4, i % 2 ? shade(C2, 0.3) : '#ffd166');
    numBadge(ctx, el, 26, 24, 9, '#f7ede2');
    if (el.glow) { circle(ctx, -30, -14, 4.5, '#ffe66d'); circle(ctx, 30, -14, 4.5, '#ffe66d'); }
  },
  boat(ctx, el, C, C2) {
    poly(ctx, [[-42, 8], [42, 8], [30, 30], [-28, 30]], C); outline(ctx);
    rrect(ctx, -44, 0, 88, 10, 4, shade(C, -0.25)); outline(ctx, 2);
    rrect(ctx, -16, -22, 34, 23, 3, '#f7ede2'); outline(ctx, 2);
    win(ctx, -10, -16, 11, 11, el.glow); win(ctx, 5, -16, 11, 11, !el.glow);
    rrect(ctx, 20, -14, 8, 14, 2, '#8a6a5a');
    circle(ctx, 24, -20, 5, 'rgba(255,255,255,0.7)');
    numBadge(ctx, el, 0, 19, 8, '#f7ede2');
    for (const dx of [-34, 34]) { circle(ctx, dx, 16, 5, '#ffffff'); outline(ctx, 1.8); circle(ctx, dx, 16, 2.2, C2); }
    ellipse(ctx, 0, 36, 40, 5, 'rgba(220,245,255,0.5)');
  },
  sailboat(ctx, el, C, C2) {
    line(ctx, 0, -46, 0, 12, '#7a4a2b', 4);
    poly(ctx, [[3, -44], [3, 8], [34, 8]], '#f7ede2'); outline(ctx, 2);
    poly(ctx, [[-3, -36], [-3, 8], [-27, 8]], C); outline(ctx, 2);
    poly(ctx, [[0, -46], [16, -41], [0, -36]], C2);
    numBadge(ctx, el, 15, -14, 8, shade(C2, 0.45));
    poly(ctx, [[-40, 12], [42, 12], [28, 32], [-26, 32]], shade(C, -0.18)); outline(ctx);
    line(ctx, -40, 12, 42, 12, shade(C, 0.3), 4);
    ellipse(ctx, 0, 38, 38, 5, 'rgba(220,245,255,0.5)');
  },
  lamp(ctx, el, C) {
    rrect(ctx, -3, -6, 6, 42, 3, '#332b45');
    poly(ctx, [[-13, 38], [13, 38], [8, 28], [-8, 28]], '#332b45');
    rrect(ctx, -11, -30, 22, 26, 5, el.glow ? '#ffe9a8' : '#b8c9d9'); outline(ctx);
    line(ctx, 0, -30, 0, -4, ink, 2);
    poly(ctx, [[-15, -30], [0, -44], [15, -30]], C); outline(ctx, 2);
    circle(ctx, 0, -17, 5.5, el.glow ? '#fff3c4' : '#8fa3b8');
  },
  lantern(ctx, el, C, C2) {
    line(ctx, 0, -34, 0, -24, ink, 2.4);
    ellipse(ctx, 0, 0, 19, 24, el.glow ? shade(C, 0.25) : shade(C, -0.15)); outline(ctx);
    for (const dx of [-11, 0, 11]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(dx) + 3, 24, 0, 0, Math.PI * 2);
      ctx.strokeStyle = shade(C, -0.35); ctx.lineWidth = 2; ctx.stroke();
    }
    rrect(ctx, -9, -27, 18, 6, 2, C2); rrect(ctx, -9, 21, 18, 6, 2, C2);
    line(ctx, 0, 27, 0, 38, C2, 3);
    poly(ctx, [[-4, 38], [4, 38], [0, 48]], C2);
    if (el.glow) ellipse(ctx, 0, 0, 9, 14, 'rgba(255,240,190,0.85)');
  },
  flag(ctx, el, C, C2) {
    line(ctx, -14, -34, -14, 36, '#7a4a2b', 4.4);
    circle(ctx, -14, -37, 4.5, '#ffd166');
    ctx.beginPath(); ctx.moveTo(-14, -33);
    ctx.quadraticCurveTo(6, -40, 28, -30);
    ctx.quadraticCurveTo(8, -22, -14, -14); ctx.closePath();
    ctx.fillStyle = C; ctx.fill(); outline(ctx, 2);
    circle(ctx, 4, -27, 5.5, C2);
  },
  bunting(ctx, el, C, C2) {
    ctx.beginPath(); ctx.moveTo(-52, -14);
    ctx.quadraticCurveTo(0, 12, 52, -14);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();
    const cols = [C, C2, '#ffd166', shade(C, 0.35), shade(C2, 0.3)];
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7, x = -52 + t * 104;
      const y = -14 + Math.sin(t * Math.PI) * 17;
      poly(ctx, [[x - 8, y], [x + 8, y], [x, y + 17]], cols[i % cols.length]); outline(ctx, 1.6);
    }
  },
  sign(ctx, el, C, C2) {
    rrect(ctx, -3.4, -6, 7, 42, 3, '#7a4a2b'); outline(ctx, 2);
    rrect(ctx, -27, -34, 54, 32, 6, C); outline(ctx);
    rrect(ctx, -22, -29, 44, 22, 4, '#f7ede2');
    ctx.fillStyle = shade(C, -0.25); ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(el.num), 0, -17);
    circle(ctx, -27, -34, 4, C2); circle(ctx, 27, -34, 4, C2);
    poly(ctx, [[-12, 36], [12, 36], [7, 28], [-7, 28]], '#6b7a8f');
  },
  barrel(ctx, el, C) {
    ctx.beginPath();
    ctx.moveTo(-17, -24); ctx.quadraticCurveTo(-23, 0, -17, 26);
    ctx.lineTo(17, 26); ctx.quadraticCurveTo(23, 0, 17, -24); ctx.closePath();
    ctx.fillStyle = C; ctx.fill(); outline(ctx);
    ellipse(ctx, 0, -24, 17, 6, shade(C, 0.35)); outline(ctx, 2);
    for (const y of [-12, 4, 18]) {
      ctx.beginPath(); ctx.moveTo(-20.5, y); ctx.quadraticCurveTo(0, y + 5, 20.5, y);
      ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 4.4; ctx.stroke();
    }
    line(ctx, -7, -20, -8, 22, shade(C, -0.3), 2.4); line(ctx, 7, -20, 8, 22, shade(C, -0.3), 2.4);
  },
  crate(ctx, el, C, C2) {
    rrect(ctx, -24, -22, 48, 46, 3, C); outline(ctx);
    line(ctx, -24, -22, 24, 24, shade(C, -0.35), 4);
    line(ctx, 24, -22, -24, 24, shade(C, -0.35), 4);
    rrect(ctx, -24, -22, 48, 46, 3, null); outline(ctx);
    numBadge(ctx, el, 0, 1, 10, '#f7ede2');
    circle(ctx, -24, -22, 4, C2); circle(ctx, 24, 24, 4, C2);
  },
  anchor(ctx, el, C) {
    ctx.strokeStyle = shade(C, -0.15); ctx.lineCap = 'round';
    circle(ctx, 0, -26, 8, null);
    ctx.beginPath(); ctx.arc(0, -26, 8, 0, Math.PI * 2);
    ctx.strokeStyle = shade(C, -0.15); ctx.lineWidth = 5; ctx.stroke();
    line(ctx, 0, -18, 0, 26, shade(C, -0.15), 6.4);
    line(ctx, -17, -8, 17, -8, shade(C, -0.15), 5.4);
    ctx.beginPath(); ctx.arc(0, 4, 25, Math.PI * 0.12, Math.PI * 0.88);
    ctx.strokeStyle = shade(C, -0.15); ctx.lineWidth = 6.4; ctx.stroke();
    poly(ctx, [[-25, 12], [-34, 0], [-15, 2]], C); outline(ctx, 2);
    poly(ctx, [[25, 12], [34, 0], [15, 2]], C); outline(ctx, 2);
  },
  pumpkin(ctx, el, C) {
    for (const dx of [-14, 0, 14]) ellipse(ctx, dx, 2, 16, 21, shade(C, dx === 0 ? 0.08 : -0.1));
    ellipse(ctx, 0, 2, 27, 22, null); outline(ctx);
    line(ctx, 0, -18, 3, -30, '#3e7a4a', 6);
    ellipse(ctx, 10, -26, 9, 4.6, '#4c9a5e', 0.5);
    poly(ctx, [[-13, -4], [-5, -4], [-9, 3]], '#4a2c14');
    poly(ctx, [[5, -4], [13, -4], [9, 3]], '#4a2c14');
    ctx.beginPath(); ctx.arc(0, 6, 12, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 3.4; ctx.stroke();
    if (el.glow) { circle(ctx, -9, -1, 3, '#ffe66d'); circle(ctx, 9, -1, 3, '#ffe66d'); }
  },
  umbrella(ctx, el, C, C2) {
    line(ctx, 0, -6, 0, 30, '#7a4a2b', 4);
    ctx.beginPath(); ctx.arc(0, 30, 8, 0, Math.PI); ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI + (i * Math.PI) / 6, a1 = Math.PI + ((i + 1) * Math.PI) / 6;
      ctx.beginPath(); ctx.moveTo(0, -8);
      ctx.arc(0, -8, 38, a0, a1); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#f7ede2' : C; ctx.fill(); outline(ctx, 1.8);
    }
    line(ctx, 0, -46, 0, -54, C2, 4); circle(ctx, 0, -56, 4, C2);
  },
  snowman(ctx, el, C, C2) {
    circle(ctx, 0, 18, 21, '#ffffff'); outline(ctx, 2);
    circle(ctx, 0, -8, 15, '#ffffff'); outline(ctx, 2);
    poly(ctx, [[2, -9], [20, -5], [2, -3]], '#f2a541');
    circle(ctx, -5, -13, 2.4, '#1c1830'); circle(ctx, 6, -14, 2.4, '#1c1830');
    circle(ctx, -8, -6, 3.6, 'rgba(247,168,184,0.8)');
    rrect(ctx, -13, -32, 26, 6, 3, C); rrect(ctx, -9, -46, 18, 16, 3, C); outline(ctx, 2);
    rrect(ctx, -9, -35, 18, 5, 2, C2);
    line(ctx, -16, 8, -34, -6, '#7a4a2b', 4); line(ctx, 16, 8, 33, -2, '#7a4a2b', 4);
    for (const y of [10, 19, 28]) circle(ctx, 0, y, 2.8, '#332b45');
    ctx.beginPath(); ctx.arc(0, -2, 12, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = C2; ctx.lineWidth = 7; ctx.stroke();
  },
  windmill(ctx, el, C, C2) {
    poly(ctx, [[-17, 38], [-9, -22], [9, -22], [17, 38]], shade(C, 0.4)); outline(ctx);
    poly(ctx, [[-13, -22], [0, -38], [13, -22]], C2); outline(ctx, 2);
    win(ctx, -6, 2, 12, 14, el.glow);
    rrect(ctx, -7, 20, 14, 18, 6, shade(C, -0.25)); outline(ctx, 2);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.5;
      ctx.save(); ctx.translate(0, -30); ctx.rotate(a);
      rrect(ctx, -4, -44, 15, 40, 4, 'rgba(247,237,226,0.95)'); outline(ctx, 2);
      line(ctx, 0, 0, 0, -44, '#7a4a2b', 3.4);
      ctx.restore();
    }
    circle(ctx, 0, -30, 5.5, C);
  },
  tent(ctx, el, C, C2) {
    poly(ctx, [[-40, 28], [0, -30], [40, 28]], C); outline(ctx);
    poly(ctx, [[0, -30], [40, 28], [12, 28]], shade(C, -0.16));
    poly(ctx, [[-13, 28], [0, -6], [13, 28]], '#3a2c22'); outline(ctx, 2);
    poly(ctx, [[0, -6], [13, 28], [3, 28]], C2);
    line(ctx, 0, -30, 0, -44, ink, 2.6);
    poly(ctx, [[0, -44], [16, -39], [0, -34]], C2);
    for (const dx of [-40, 40]) line(ctx, dx, 28, dx * 1.18, 36, ink, 2);
    if (el.glow) circle(ctx, 0, 12, 6, 'rgba(255,209,102,0.9)');
  },
  telescope(ctx, el, C, C2) {
    line(ctx, -4, 8, -20, 36, '#7a4a2b', 4.4);
    line(ctx, 2, 8, 16, 36, '#7a4a2b', 4.4);
    line(ctx, -1, 10, -2, 38, '#5e3a20', 4.4);
    ctx.save(); ctx.rotate(-0.62);
    rrect(ctx, -30, -9, 62, 18, 8, C); outline(ctx);
    rrect(ctx, 22, -11, 14, 22, 5, C2); outline(ctx, 2);
    rrect(ctx, -38, -6, 10, 12, 4, shade(C, -0.3));
    circle(ctx, 36, 0, 6, '#bfe9ff');
    ctx.restore();
    circle(ctx, 30, -26, 3, '#ffd166'); circle(ctx, 40, -16, 2.2, '#ffffff');
  },
  bridge(ctx, el, C, C2) {
    ctx.beginPath(); ctx.moveTo(-58, 16);
    ctx.quadraticCurveTo(0, -26, 58, 16);
    ctx.lineTo(58, 30); ctx.quadraticCurveTo(0, -10, -58, 30); ctx.closePath();
    ctx.fillStyle = C; ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.moveTo(-58, 8); ctx.quadraticCurveTo(0, -34, 58, 8);
    ctx.strokeStyle = shade(C, -0.3); ctx.lineWidth = 5; ctx.stroke();
    for (let i = -4; i <= 4; i++) {
      const x = i * 13, y = -8 - Math.cos(i / 4.6) * 16 + 8;
      line(ctx, x, y - 8, x, y + 8, shade(C, -0.3), 3.4);
    }
    for (const dx of [-40, 40]) { circle(ctx, dx, -16, 5.5, el.glow ? '#ffe66d' : '#b8c9d9'); outline(ctx, 2); }
    ellipse(ctx, 0, 36, 46, 5, 'rgba(220,245,255,0.45)');
    circle(ctx, 0, -24, 5, C2);
  },
  fountain(ctx, el, C, C2) {
    ellipse(ctx, 0, 28, 42, 12, shade(C, 0.2)); outline(ctx);
    ellipse(ctx, 0, 25, 36, 9, '#9fdcf0');
    rrect(ctx, -5, -6, 10, 32, 4, shade(C, -0.1)); outline(ctx, 2);
    ellipse(ctx, 0, -8, 22, 7, shade(C, 0.25)); outline(ctx, 2);
    circle(ctx, 0, -20, 7, C2); outline(ctx, 2);
    ctx.strokeStyle = 'rgba(180,235,255,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(s * 26, -26, s * 34, 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(s * 18, -16, s * 22, 20); ctx.stroke();
    }
    for (const [x, y] of [[-30, 14], [30, 12], [-14, 20], [16, 22]]) circle(ctx, x, y, 2.6, '#ffffff');
  },
  rocket(ctx, el, C, C2) {
    poly(ctx, [[-12, 14], [-26, 36], [-8, 32]], C2); outline(ctx, 2);
    poly(ctx, [[12, 14], [26, 36], [8, 32]], C2); outline(ctx, 2);
    ctx.beginPath(); ctx.moveTo(0, -48);
    ctx.quadraticCurveTo(17, -22, 14, 18); ctx.lineTo(-14, 18);
    ctx.quadraticCurveTo(-17, -22, 0, -48);
    ctx.fillStyle = '#f7ede2'; ctx.fill(); outline(ctx);
    poly(ctx, [[0, -48], [11, -28], [-11, -28]], C);
    circle(ctx, 0, -8, 9, '#9fdcf0'); outline(ctx, 2.6);
    circle(ctx, -3, -11, 3, '#ffffff');
    rrect(ctx, -14, 10, 28, 9, 3, C);
    poly(ctx, [[-8, 34], [0, 52], [8, 34]], '#f2a541');
    poly(ctx, [[-4.5, 34], [0, 45], [4.5, 34]], '#ffe66d');
  },
  satellite(ctx, el, C, C2) {
    rrect(ctx, -13, -13, 26, 26, 5, C); outline(ctx);
    circle(ctx, 0, 0, 7, el.glow ? '#ffe66d' : '#9fdcf0'); outline(ctx, 2);
    for (const s of [-1, 1]) {
      line(ctx, s * 13, 0, s * 20, 0, ink, 3.4);
      rrect(ctx, s > 0 ? 20 : -46, -11, 26, 22, 3, C2); outline(ctx, 2);
      for (let i = 1; i < 3; i++) line(ctx, (s > 0 ? 20 : -46) + i * 8.6, -11, (s > 0 ? 20 : -46) + i * 8.6, 11, shade(C2, -0.35), 2);
      line(ctx, s > 0 ? 20 : -46, 0, s > 0 ? 46 : -20, 0, shade(C2, -0.35), 2);
    }
    line(ctx, 0, -13, 0, -26, ink, 2.6); circle(ctx, 0, -29, 4, '#ef476f');
  },
  gear(ctx, el, C, C2) {
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i * Math.PI) / 4);
      rrect(ctx, -6, -32, 12, 15, 3, C); outline(ctx, 2);
      ctx.restore();
    }
    circle(ctx, 0, 0, 23, C); outline(ctx);
    circle(ctx, 0, 0, 14, shade(C, 0.3)); outline(ctx, 2);
    circle(ctx, 0, 0, 7, C2); outline(ctx, 2);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.4;
      circle(ctx, Math.cos(a) * 18, Math.sin(a) * 18, 2.8, shade(C, -0.35));
    }
  },
  sled(ctx, el, C, C2) {
    ctx.beginPath(); ctx.moveTo(-34, 22); ctx.lineTo(26, 22);
    ctx.quadraticCurveTo(42, 22, 40, 6);
    ctx.strokeStyle = shade(C, -0.25); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    for (const dx of [-24, 0, 22]) line(ctx, dx, 22, dx, 8, '#7a4a2b', 4);
    for (let i = 0; i < 3; i++) rrect(ctx, -34, -4 + i * 6, 66, 5, 2.4, i % 2 ? C2 : C);
    rrect(ctx, -30, -22, 8, 20, 3, C); outline(ctx, 2);
    circle(ctx, 14, -14, 10, '#f7ede2'); outline(ctx, 2);
    rrect(ctx, 4, -8, 20, 12, 5, C2); outline(ctx, 2);
    poly(ctx, [[40, 6], [52, 14], [38, 16]], '#e56b8c');
  },
};
