// Lantern Lake Fishing — all drawing. Canvas is a fixed 1280x720 stage, CSS-scaled.
import { SPECIES, SPOTS, DEPTHS, UPGRADES, DAY_GOAL, mulberry } from './data.js';

export const W = 1280, H = 720;
const WATER_Y = 318;
const rng = mulberry(20261214);
const stars = Array.from({ length: 150 }, () => ({ x: rng() * W, y: rng() * 250, r: 0.6 + rng() * 1.6, p: rng() * 6.28 }));
const pinesFar = Array.from({ length: 90 }, (_, i) => ({ x: (i / 90) * W + rng() * 10, s: 0.5 + rng() * 0.8 }));
const pinesNear = Array.from({ length: 46 }, (_, i) => ({ x: (i / 46) * W + rng() * 16, s: 0.9 + rng() * 1.1 }));
const ripples = Array.from({ length: 170 }, () => ({ x: rng() * W, y: WATER_Y + 8 + rng() * 380, w: 14 + rng() * 70, p: rng() * 6.28, sp: 0.4 + rng() * 1.1 }));
const lilies = Array.from({ length: 26 }, () => ({ x: 60 + rng() * 1160, y: WATER_Y + 60 + rng() * 320, r: 9 + rng() * 20, flower: rng() < 0.4 }));
const reeds = Array.from({ length: 70 }, (_, i) => ({ x: i * 19 + rng() * 12, h: 46 + rng() * 80, p: rng() * 6.28 }));
const fireflies = Array.from({ length: 42 }, () => ({ x: rng() * W, y: 240 + rng() * 380, p: rng() * 6.28, sp: 0.3 + rng() * 0.7 }));

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, alpha = 0.78) {
  c.fillStyle = `rgba(16,20,44,${alpha})`; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(255,196,110,0.55)'; c.lineWidth = 1.5; rr(c, x, y, w, h, 14); c.stroke();
}
function text(c, s, x, y, size, color = '#fff4e0', align = 'left', weight = 700) {
  c.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(10,8,30,0.65)'; c.fillText(s, x + 1.5, y + 1.5);
  c.fillStyle = color; c.fillText(s, x, y);
}
function pine(c, x, baseY, s, color) {
  c.fillStyle = color;
  c.fillRect(x - 2 * s, baseY - 14 * s, 4 * s, 14 * s);
  for (let i = 0; i < 3; i++) {
    const wdt = (30 - i * 7) * s, y = baseY - (10 + i * 20) * s;
    c.beginPath(); c.moveTo(x - wdt / 2, y); c.lineTo(x + wdt / 2, y); c.lineTo(x, y - 30 * s); c.closePath(); c.fill();
  }
}
function lantern(c, x, y, r, t, warm = '#ffb03a') {
  const flick = 0.85 + 0.15 * Math.sin(t * 7 + x);
  const g = c.createRadialGradient(x, y, 1, x, y, r * 4.2);
  g.addColorStop(0, 'rgba(255,190,90,0.55)'); g.addColorStop(1, 'rgba(255,160,60,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 4.2 * flick, 0, 6.29); c.fill();
  c.fillStyle = warm; rr(c, x - r * 0.62, y - r, r * 1.24, r * 2, r * 0.55); c.fill();
  c.fillStyle = '#fff3d0'; rr(c, x - r * 0.34, y - r * 0.72, r * 0.68, r * 1.44, r * 0.3); c.fill();
  c.strokeStyle = 'rgba(120,50,20,0.8)'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x - r * 0.62, y - r * 0.35); c.lineTo(x + r * 0.62, y - r * 0.35);
  c.moveTo(x - r * 0.62, y + r * 0.35); c.lineTo(x + r * 0.62, y + r * 0.35); c.stroke();
  c.fillStyle = '#7a3418'; c.fillRect(x - r * 0.4, y - r - 4, r * 0.8, 4); c.fillRect(x - r * 0.4, y + r, r * 0.8, 4);
}
export function drawFish(c, x, y, size, sp, flip = 1, alpha = 1, angle = 0) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(flip, 1); c.globalAlpha = alpha;
  const L = size, Hh = size * 0.42;
  // tail
  c.fillStyle = sp.fin;
  c.beginPath(); c.moveTo(-L * 0.42, 0); c.lineTo(-L * 0.72, -Hh * 0.62); c.lineTo(-L * 0.66, 0);
  c.lineTo(-L * 0.72, Hh * 0.62); c.closePath(); c.fill();
  // body
  const g = c.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
  g.addColorStop(0, sp.color); g.addColorStop(0.55, sp.color); g.addColorStop(1, sp.belly);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-L * 0.48, 0);
  c.quadraticCurveTo(-L * 0.1, -Hh * 0.62, L * 0.28, -Hh * 0.34);
  c.quadraticCurveTo(L * 0.52, -Hh * 0.1, L * 0.52, 0);
  c.quadraticCurveTo(L * 0.52, Hh * 0.1, L * 0.28, Hh * 0.34);
  c.quadraticCurveTo(-L * 0.1, Hh * 0.62, -L * 0.48, 0);
  c.fill();
  // dorsal + pectoral fins
  c.fillStyle = sp.fin;
  c.beginPath(); c.moveTo(-L * 0.12, -Hh * 0.42); c.quadraticCurveTo(L * 0.08, -Hh * 0.85, L * 0.24, -Hh * 0.36);
  c.quadraticCurveTo(L * 0.02, -Hh * 0.3, -L * 0.12, -Hh * 0.42); c.fill();
  c.beginPath(); c.moveTo(L * 0.12, Hh * 0.18); c.quadraticCurveTo(L * 0.02, Hh * 0.62, -L * 0.14, Hh * 0.4);
  c.quadraticCurveTo(L * 0.02, Hh * 0.22, L * 0.12, Hh * 0.18); c.fill();
  // gill + scale arcs + eye + mouth
  c.strokeStyle = 'rgba(20,20,40,0.35)'; c.lineWidth = Math.max(1.4, size * 0.02);
  c.beginPath(); c.arc(L * 0.3, 0, Hh * 0.34, -1.1, 1.1); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(L * (0.05 - i * 0.16), 0, Hh * 0.3, -1.0, 1.0); c.stroke(); }
  c.fillStyle = '#14142e'; c.beginPath(); c.arc(L * 0.38, -Hh * 0.12, Math.max(2.2, size * 0.045), 0, 6.29); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(L * 0.395, -Hh * 0.16, Math.max(0.9, size * 0.018), 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(20,20,40,0.55)'; c.beginPath(); c.arc(L * 0.47, Hh * 0.08, size * 0.05, 0.4, 2.2); c.stroke();
  c.restore();
}

function drawSky(c, S) {
  const t = S.time;
  const g = c.createLinearGradient(0, 0, 0, WATER_Y + 40);
  g.addColorStop(0, '#1b1e4b'); g.addColorStop(0.42, '#4a2a63'); g.addColorStop(0.72, '#b34a5e'); g.addColorStop(1, '#f08a4b');
  c.fillStyle = g; c.fillRect(0, 0, W, WATER_Y + 2);
  for (const s of stars) {
    c.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.9 + s.p));
    c.fillStyle = '#ffeecf'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.29); c.fill();
  }
  c.globalAlpha = 1;
  // moon + halo
  const mx = 928, my = 112;
  const halo = c.createRadialGradient(mx, my, 10, mx, my, 150);
  halo.addColorStop(0, 'rgba(255,240,200,0.5)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
  c.fillStyle = halo; c.beginPath(); c.arc(mx, my, 150, 0, 6.29); c.fill();
  c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(mx, my, 42, 0, 6.29); c.fill();
  c.fillStyle = 'rgba(220,190,150,0.5)';
  [[-14, -8, 9], [12, 14, 7], [18, -16, 5], [-4, 20, 6]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(mx + dx, my + dy, r, 0, 6.29); c.fill(); });
  // ridges with pine silhouettes (two depths)
  const ridge = (base, amp, color, pines, pineColor, seedOff) => {
    c.fillStyle = color; c.beginPath(); c.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 32) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seedOff)) * amp - Math.sin(x * 0.013 + seedOff * 2) * amp * 0.3;
      c.lineTo(x, y);
    }
    c.lineTo(W, WATER_Y); c.closePath(); c.fill();
    for (const p of pines) {
      const y = base - Math.abs(Math.sin(p.x * 0.004 + seedOff)) * amp - Math.sin(p.x * 0.013 + seedOff * 2) * amp * 0.3;
      pine(c, p.x, y + 6, p.s, pineColor);
    }
  };
  ridge(292, 118, '#3d2a5e', pinesFar, '#33234f', 1.7);
  ridge(316, 74, '#241a42', pinesNear, '#1a1233', 4.2);
  // string of festival lanterns across the far shore
  c.strokeStyle = 'rgba(20,14,40,0.8)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(30, 196); c.quadraticCurveTo(640, 268, 1250, 182); c.stroke();
  for (let i = 0; i < 13; i++) {
    const u = i / 12, x = 30 + u * 1220;
    const y = (1 - u) * (1 - u) * 196 + 2 * (1 - u) * u * 268 + u * u * 182;
    lantern(c, x, y + 16, 8.5, t + i, ['#ffb03a', '#ff7a59', '#ffd76a', '#ff9ecb'][i % 4]);
  }
  // mist bands
  c.fillStyle = 'rgba(255,220,200,0.10)';
  for (let i = 0; i < 3; i++) {
    const y = 272 + i * 22 + Math.sin(t * 0.24 + i * 2) * 4;
    c.beginPath(); c.ellipse(640 + Math.sin(t * 0.1 + i) * 60, y, 760, 13, 0, 0, 6.29); c.fill();
  }
}

function drawWater(c, S) {
  const t = S.time;
  const g = c.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, '#7a3d63'); g.addColorStop(0.18, '#3c2a63'); g.addColorStop(0.55, '#1d2350'); g.addColorStop(1, '#101736');
  c.fillStyle = g; c.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sunset + moon reflection columns
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 6 + i * 8.6, wob = Math.sin(t * 2.2 + i * 1.7) * (4 + i * 0.55);
    c.fillStyle = `rgba(255,${150 + (i % 5) * 12},80,${0.5 - i * 0.008})`;
    rr(c, 600 + wob - (26 + i * 2.6) / 2, y, 26 + i * 2.6, 3.4, 2); c.fill();
    c.fillStyle = `rgba(255,243,214,${0.55 - i * 0.009})`;
    rr(c, 928 - wob - (20 + i * 2.1) / 2, y, 20 + i * 2.1, 3.2, 2); c.fill();
  }
  // ripples
  c.lineWidth = 2;
  for (const r of ripples) {
    const a = 0.10 + 0.16 * Math.abs(Math.sin(t * r.sp + r.p));
    c.strokeStyle = `rgba(190,215,255,${a})`;
    const x = r.x + Math.sin(t * 0.5 + r.p) * 9;
    c.beginPath(); c.moveTo(x - r.w / 2, r.y); c.quadraticCurveTo(x, r.y - 3.5, x + r.w / 2, r.y); c.stroke();
  }
  // lily pads + flowers
  for (const l of lilies) {
    c.fillStyle = 'rgba(38,110,74,0.9)';
    c.beginPath(); c.ellipse(l.x, l.y + Math.sin(t + l.x) * 1.6, l.r, l.r * 0.36, 0, 0.5, 5.8); c.lineTo(l.x, l.y); c.fill();
    c.strokeStyle = 'rgba(140,230,170,0.5)'; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(l.x, l.y + Math.sin(t + l.x) * 1.6, l.r, l.r * 0.36, 0, 0.5, 5.8); c.stroke();
    if (l.flower) {
      c.fillStyle = '#ff9ecb';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.28;
        c.beginPath(); c.ellipse(l.x + Math.cos(a) * 5, l.y - 3 + Math.sin(a) * 2.4, 5, 3, a, 0, 6.29); c.fill();
      }
      c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(l.x, l.y - 3, 3, 0, 6.29); c.fill();
    }
  }
  // spot markers: glowing rings at the three fishing spots
  SPOTS.forEach((sp, i) => {
    const x = sp.x * W, y = WATER_Y + 118 + i * 46;
    const sel = S.spot === i;
    c.strokeStyle = sel ? 'rgba(255,200,110,0.95)' : 'rgba(200,215,255,0.4)';
    c.lineWidth = sel ? 3 : 2;
    c.setLineDash([9, 7]); c.lineDashOffset = -t * 22;
    c.beginPath(); c.ellipse(x, y, 86, 21, 0, 0, 6.29); c.stroke(); c.setLineDash([]);
    lantern(c, x - 92, y - 8, 7, t + i * 3, sp.hue);
    if (sel) text(c, sp.name.toUpperCase(), x, y - 36, 15, '#ffd76a', 'center', 800);
  });
  // fish shadows cruising under the surface
  for (const sh of S.shadows) {
    const bob = Math.sin(t * 2 + sh.phase) * 3;
    drawFish(c, sh.x, sh.y + bob, sh.size, sh.sp, sh.dir, 0.42);
    c.strokeStyle = 'rgba(200,225,255,0.35)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(sh.x, sh.y - sh.size * 0.24, sh.size * 0.42, 5, 0, 0, 6.29); c.stroke();
  }
}

function drawDockAndAngler(c, S) {
  const t = S.time;
  // dock planks from left edge
  c.fillStyle = '#4a2c1c';
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 ? '#5a3822' : '#4e301e';
    c.fillRect(0, 566 + i * 3, 330 - i * 6, 15);
  }
  c.fillStyle = '#6b4429'; c.fillRect(0, 560, 336, 12);
  c.strokeStyle = 'rgba(30,16,8,0.7)'; c.lineWidth = 2;
  for (let x = 26; x < 336; x += 42) { c.beginPath(); c.moveTo(x, 560); c.lineTo(x - 8, 596); c.stroke(); }
  c.fillStyle = '#3a2214';
  [40, 170, 300].forEach((x) => c.fillRect(x, 588, 16, 96));
  // crates, bucket, tackle box, spare lanterns on the dock
  c.fillStyle = '#7a4f2a'; rr(c, 26, 516, 62, 46, 5); c.fill();
  c.strokeStyle = '#4e301e'; c.lineWidth = 3; rr(c, 26, 516, 62, 46, 5); c.stroke();
  c.beginPath(); c.moveTo(26, 539); c.lineTo(88, 539); c.stroke();
  c.fillStyle = '#2e6f8e'; c.beginPath(); c.moveTo(104, 562); c.lineTo(112, 524); c.lineTo(146, 524); c.lineTo(154, 562); c.closePath(); c.fill();
  c.fillStyle = '#bfe9ff'; c.beginPath(); c.ellipse(129, 524, 17, 4.5, 0, 0, 6.29); c.fill();
  drawFish(c, 129, 520, 34, SPECIES[7], 1, 1, -0.5);
  c.fillStyle = '#b83a2a'; rr(c, 160, 536, 52, 26, 5); c.fill();
  c.fillStyle = '#ffd76a'; c.fillRect(178, 530, 16, 8);
  lantern(c, 316, 522, 13, t);
  c.strokeStyle = '#2c1a0e'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(316, 562); c.lineTo(316, 510); c.quadraticCurveTo(316, 494, 302, 492); c.stroke();
  lantern(c, 58, 492, 10, t + 4);
  // angler: seated silhouette with straw hat, scarf, holding the rod
  const ax = 238, ay = 560, breathe = Math.sin(t * 1.6) * 1.6;
  c.fillStyle = '#191233';
  c.beginPath(); c.ellipse(ax, ay - 6, 34, 12, 0, 0, 6.29); c.fill(); // crossed legs base
  c.beginPath(); // torso leaning into the fight
  const lean = S.phase === 'fight' ? -10 - S.tension * 0.08 : 2;
  c.moveTo(ax - 20, ay - 8); c.quadraticCurveTo(ax - 24 + lean, ay - 62 + breathe, ax - 6 + lean, ay - 78 + breathe);
  c.lineTo(ax + 18 + lean, ay - 74 + breathe); c.quadraticCurveTo(ax + 24, ay - 40, ax + 20, ay - 8); c.closePath(); c.fill();
  c.fillStyle = '#e2543e'; // scarf
  c.beginPath(); c.ellipse(ax + 6 + lean, ay - 76 + breathe, 15, 7, 0.25, 0, 6.29); c.fill();
  c.beginPath(); c.moveTo(ax - 4 + lean, ay - 72); c.quadraticCurveTo(ax - 26, ay - 56 + Math.sin(t * 3) * 4, ax - 34, ay - 38);
  c.lineTo(ax - 22, ay - 36); c.quadraticCurveTo(ax - 14, ay - 54, ax + 2 + lean, ay - 66); c.closePath(); c.fill();
  c.fillStyle = '#f2c094'; c.beginPath(); c.arc(ax + 8 + lean, ay - 92 + breathe, 14, 0, 6.29); c.fill(); // head
  c.fillStyle = '#e8b64c'; // straw hat
  c.beginPath(); c.ellipse(ax + 8 + lean, ay - 100 + breathe, 27, 7, -0.08, 0, 6.29); c.fill();
  c.beginPath(); c.ellipse(ax + 8 + lean, ay - 106 + breathe, 15, 9, 0, 3.14, 6.29); c.fill();
  c.fillStyle = '#b83a2a'; c.fillRect(ax - 7 + lean, ay - 103 + breathe, 30, 4);
  // arms to rod grip
  const gripX = ax + 44 + lean, gripY = ay - 62 + breathe;
  c.strokeStyle = '#191233'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(ax + 14 + lean, ay - 66 + breathe); c.quadraticCurveTo(ax + 34, ay - 58, gripX, gripY); c.stroke();
  c.fillStyle = '#f2c094'; c.beginPath(); c.arc(gripX, gripY, 7, 0, 6.29); c.fill();
  // rod: bends with tension / cast power
  const bend = S.phase === 'fight' ? 26 + S.tension * 1.15 : S.phase === 'charge' ? -S.power * 0.55 : 14;
  const tipX = gripX + 238, tipY = gripY - 128 + bend;
  const midX = gripX + 128, midY = gripY - 96 + bend * 0.42;
  c.strokeStyle = '#8a5a30'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(gripX - 26, gripY + 16); c.quadraticCurveTo(midX, midY, tipX, tipY); c.stroke();
  c.strokeStyle = '#c98d4e'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(gripX - 26, gripY + 16); c.quadraticCurveTo(midX, midY, tipX, tipY); c.stroke();
  c.fillStyle = '#2e6f8e'; c.beginPath(); c.arc(gripX + 12, gripY + 14, 11, 0, 6.29); c.fill(); // reel
  c.strokeStyle = '#ffd76a'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(gripX + 12, gripY + 14, 6.5, t * (S.reeling ? 14 : 0.6), t * (S.reeling ? 14 : 0.6) + 4.2); c.stroke();
  S._tip = { x: tipX, y: tipY };
  // foreground reeds
  c.strokeStyle = 'rgba(16,44,40,0.95)'; c.lineWidth = 4; c.lineCap = 'round';
  for (const r of reeds) {
    if (r.x > 330 && r.x < 1010) continue;
    const sway = Math.sin(t * 1.3 + r.p) * 7;
    c.beginPath(); c.moveTo(r.x, H + 4);
    c.quadraticCurveTo(r.x + sway * 0.4, H - r.h * 0.6, r.x + sway, H - r.h); c.stroke();
    if (r.h > 92) { c.fillStyle = '#5a3a1e'; c.beginPath(); c.ellipse(r.x + sway, H - r.h - 8, 4.5, 13, sway * 0.02, 0, 6.29); c.fill(); }
  }
}

function drawLineAndFish(c, S) {
  const t = S.time, tip = S._tip || { x: 520, y: 380 };
  const inWater = ['wait', 'bite', 'fight'].includes(S.phase);
  if (S.phase === 'cast' && S.castPos) {
    c.strokeStyle = 'rgba(255,244,214,0.9)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + S.castPos.x) / 2, Math.min(tip.y, S.castPos.y) - 70, S.castPos.x, S.castPos.y); c.stroke();
    lantern(c, S.castPos.x, S.castPos.y, 5, t, '#ffd76a');
    return;
  }
  if (!inWater || !S.bobber) return;
  const b = S.bobber;
  const sag = S.phase === 'fight' ? 6 + (100 - S.tension) * 0.22 : 46;
  c.strokeStyle = S.phase === 'fight' && S.tension > 82 ? 'rgba(255,120,90,0.95)' : 'rgba(255,244,214,0.92)';
  c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo((tip.x + b.x) / 2, (tip.y + b.y) / 2 + sag, b.x, b.y); c.stroke();
  if (S.phase === 'fight' && S.hookFish) {
    // the hooked fish thrashing at the line's end, half out of the water
    const jump = Math.abs(Math.sin(t * 5.2)) * (S.surge ? 46 : 26);
    const fx = b.x, fy = b.y - jump;
    c.strokeStyle = 'rgba(210,235,255,0.8)'; c.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.ellipse(b.x, b.y + 4, 26 + i * 17 + Math.sin(t * 6 + i) * 4, 6 + i * 3.4, 0, 0, 6.29); c.stroke();
    }
    drawFish(c, fx, fy, S.hookFish.size, S.hookFish.sp, -1, 1, Math.sin(t * 5.2) * 0.55);
    text(c, `${S.hookFish.sp.name} · ${S.hookFish.kg.toFixed(2)} kg`, fx, fy - S.hookFish.size * 0.52, 17, '#ffe9a3', 'center', 800);
    if (S.surge) text(c, 'SURGE! EASE OFF!', fx, fy - S.hookFish.size * 0.52 - 28, 20, '#ff8a70', 'center', 900);
  } else {
    // bobber + rings; bite = plunging + !
    const dip = S.phase === 'bite' ? 9 + Math.sin(t * 26) * 3 : Math.sin(t * 2.6) * 2.6;
    c.strokeStyle = 'rgba(210,235,255,0.75)'; c.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      const r = 13 + i * 13 + ((t * 26 + i * 9) % 13);
      c.globalAlpha = 0.85 - i * 0.24;
      c.beginPath(); c.ellipse(b.x, b.y + 3, r, r * 0.3, 0, 0, 6.29); c.stroke();
    }
    c.globalAlpha = 1;
    lantern(c, b.x, b.y - 6 + dip, 6.5, t, S.phase === 'bite' ? '#ff5a4a' : '#ffd76a');
    if (S.phase === 'bite') {
      const s = 30 + Math.sin(t * 18) * 5;
      c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(b.x, b.y - 58, 21, 0, 6.29); c.fill();
      c.strokeStyle = '#fff4e0'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y - 58, 21, 0, 6.29); c.stroke();
      text(c, '!', b.x, b.y - 57, s, '#ffffff', 'center', 900);
      text(c, 'HOOK IT — SPACE / CLICK!', b.x, b.y - 96, 19, '#ffd76a', 'center', 900);
    } else if (S.nibble) {
      text(c, 'nibble…', b.x, b.y - 42, 16, '#bfe9ff', 'center', 700);
    }
  }
  // splash particles
  for (const p of S.particles) {
    c.globalAlpha = Math.max(0, p.life);
    c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.29); c.fill();
  }
  c.globalAlpha = 1;
}

function meter(c, x, y, w, h, frac, zones, markerLabel) {
  // zones: [ [endFrac, color], ... ]
  let from = 0;
  for (const [end, color] of zones) {
    c.fillStyle = color; rr(c, x + from * w, y, (end - from) * w, h, 6); c.fill();
    from = end;
  }
  c.strokeStyle = 'rgba(255,244,224,0.85)'; c.lineWidth = 2; rr(c, x, y, w, h, 6); c.stroke();
  const mx = x + Math.max(0, Math.min(1, frac)) * w;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.moveTo(mx - 8, y - 4); c.lineTo(mx + 8, y - 4); c.lineTo(mx, y + 8); c.closePath(); c.fill();
  c.fillRect(mx - 2, y, 4, h);
  if (markerLabel) text(c, markerLabel, mx, y + h + 13, 14, '#ffffff', 'center', 800);
}

function drawHUD(c, S) {
  const t = S.time;
  // top bar
  panel(c, 12, 10, W - 24, 52, 0.82);
  lantern(c, 44, 36, 10, t);
  text(c, 'LANTERN LAKE FISHING', 66, 36, 25, '#ffd76a', 'left', 900);
  const hh = Math.floor(S.clockMin / 60), mm = Math.floor(S.clockMin % 60);
  const chips = [
    [`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, 'evening clock'],
    [`${S.score.toLocaleString('en-US')}`, 'score'],
    [`${S.coins} coins`, 'wallet'],
    [`${S.caught} caught`, 'tonight'],
    [`${S.dayWorth} / ${DAY_GOAL}`, 'day worth'],
  ];
  let cx = 452;
  for (const [v, label] of chips) {
    c.fillStyle = 'rgba(255,196,110,0.16)'; rr(c, cx, 17, 148, 38, 10); c.fill();
    c.strokeStyle = 'rgba(255,196,110,0.45)'; c.lineWidth = 1.2; rr(c, cx, 17, 148, 38, 10); c.stroke();
    text(c, v, cx + 74, 30, 19, '#fff4e0', 'center', 900);
    text(c, label, cx + 74, 47, 11.5, '#ffc46e', 'center', 700);
    cx += 158;
  }
  // left panel: spots + depth + lure
  panel(c, 12, 72, 212, 252);
  text(c, 'FISHING SPOTS', 118, 94, 16, '#ffd76a', 'center', 900);
  SPOTS.forEach((sp, i) => {
    const y = 112 + i * 52, sel = S.spot === i;
    c.fillStyle = sel ? 'rgba(255,176,58,0.3)' : 'rgba(255,255,255,0.07)';
    rr(c, 22, y, 192, 44, 10); c.fill();
    c.strokeStyle = sel ? '#ffb03a' : 'rgba(255,255,255,0.22)'; c.lineWidth = sel ? 2.4 : 1.2;
    rr(c, 22, y, 192, 44, 10); c.stroke();
    lantern(c, 44, y + 22, 8, t + i * 2, sp.hue);
    text(c, `${i + 1}  ${sp.name}`, 62, y + 15, 16.5, sel ? '#ffe9a3' : '#e8ecff', 'left', 800);
    text(c, sp.sub, 62, y + 33, 12, '#aebbe8', 'left', 600);
  });
  text(c, `DEPTH  ${DEPTHS[S.depth].toUpperCase()}`, 118, 282, 16, '#bfe9ff', 'center', 900);
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i === S.depth ? '#57b8ff' : 'rgba(255,255,255,0.18)';
    rr(c, 52 + i * 46, 296, 38, 12, 6); c.fill();
  }
  text(c, 'W/S depth · A/D spot', 118, 320 - 2, 12, '#aebbe8', 'center', 600);
  // right panel: tonight's log mini + goal
  panel(c, W - 224, 72, 212, 252);
  text(c, "TONIGHT'S LOG", W - 118, 94, 16, '#ffd76a', 'center', 900);
  const rows = SPECIES.map((sp) => ({ sp, n: (S.log[sp.id] || {}).n || 0, best: (S.log[sp.id] || {}).best || 0 }))
    .sort((a, b) => b.n - a.n || b.sp.rarity - a.sp.rarity).slice(0, 6);
  rows.forEach((r, i) => {
    const y = 120 + i * 27;
    drawFish(c, W - 196, y, 30, r.sp, 1, r.n ? 1 : 0.32);
    text(c, r.sp.name, W - 174, y, 12.5, r.n ? '#fff4e0' : '#7e8ab5', 'left', 700);
    text(c, r.n ? `x${r.n} · ${r.best.toFixed(1)}kg` : '—', W - 24, y, 13, '#ffc46e', 'right', 800);
  });
  text(c, `DAY WORTH  ${S.dayWorth} / ${DAY_GOAL}`, W - 118, 292, 15, '#ffe9a3', 'center', 900);
  c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, W - 204, 304, 172, 11, 6); c.fill();
  c.fillStyle = '#ffb03a'; rr(c, W - 204, 304, 172 * Math.min(1, S.dayWorth / DAY_GOAL), 11, 6); c.fill();
  // bottom action panel: prompt + meter
  panel(c, 322, 622, 636, 88, 0.86);
  text(c, S.prompt, 640, 644, 21, '#fff4e0', 'center', 900);
  if (S.phase === 'charge' || S.phase === 'aim') {
    text(c, 'CAST POWER', 372, 680, 14, '#ffc46e', 'left', 800);
    meter(c, 478, 670, 420, 18, S.power / 100,
      [[0.45, '#3f9e63'], [0.78, '#e8b64c'], [1, '#e2543e']], `${Math.round(S.power)}%`);
  } else if (S.phase === 'fight') {
    text(c, 'LINE TENSION', 356, 680, 14, S.surge ? '#ff8a70' : '#ffc46e', 'left', 800);
    const danger = S.owned.includes('line') ? 0.9 : 0.82;
    meter(c, 478, 668, 420, 18, S.tension / 100,
      [[0.22, '#57b8ff'], [danger, '#3f9e63'], [1, '#e2543e']], `${Math.round(S.tension)}`);
    text(c, `fish ${Math.max(0, S.fishDist).toFixed(1)} m out`, 898, 699, 13.5, '#bfe9ff', 'right', 700);
  } else if (S.phase === 'bite') {
    text(c, 'HOOK WINDOW', 348, 680, 13, '#ff8a70', 'left', 800);
    meter(c, 478, 668, 420, 18, Math.max(0, S.hookWindow / S.hookWindowMax),
      [[0.3, '#e2543e'], [0.7, '#e8b64c'], [1, '#3f9e63']], 'NOW!');
  } else {
    text(c, 'SPACE / CLICK cast · hold to reel · L log · B shop · M sound', 640, 684, 15.5, '#aebbe8', 'center', 700);
  }
  if (S.message && S.messageT > 0) {
    c.globalAlpha = Math.min(1, S.messageT);
    panel(c, 440, 84, 400, 44, 0.85);
    text(c, S.message, 640, 106, 19, '#ffe9a3', 'center', 900);
    c.globalAlpha = 1;
  }
  // fireflies everywhere
  for (const f of fireflies) {
    const x = f.x + Math.sin(t * f.sp + f.p) * 26, y = f.y + Math.cos(t * f.sp * 0.8 + f.p) * 14;
    const a = 0.25 + 0.65 * Math.abs(Math.sin(t * 1.4 + f.p));
    c.globalAlpha = a; c.fillStyle = '#ffe98a';
    c.beginPath(); c.arc(x, y, 2.4, 0, 6.29); c.fill();
    c.globalAlpha = a * 0.3; c.beginPath(); c.arc(x, y, 6.5, 0, 6.29); c.fill();
  }
  c.globalAlpha = 1;
}

function drawCatchCard(c, S) {
  const f = S.hookFish; if (!f) return;
  const k = Math.min(1, S.countT);
  const ease = 1 - Math.pow(1 - k, 3);
  c.fillStyle = 'rgba(8,8,28,0.45)'; c.fillRect(0, 0, W, H);
  const x = 390, y = 128, w = 500, h = 392;
  panel(c, x, y, w, h, 0.95);
  lantern(c, x + 42, y + 42, 12, S.time); lantern(c, x + w - 42, y + 42, 12, S.time + 2);
  text(c, 'CATCH COUNTED!', 640, y + 40, 30, '#ffd76a', 'center', 900);
  // water tank strip with the fish big
  const g = c.createLinearGradient(0, y + 66, 0, y + 196);
  g.addColorStop(0, '#2a3a7a'); g.addColorStop(1, '#141c44');
  c.fillStyle = g; rr(c, x + 28, y + 66, w - 56, 130, 14); c.fill();
  c.strokeStyle = 'rgba(140,200,255,0.6)'; c.lineWidth = 2; rr(c, x + 28, y + 66, w - 56, 130, 14); c.stroke();
  for (let i = 0; i < 22; i++) {
    c.fillStyle = 'rgba(190,225,255,0.5)';
    c.beginPath(); c.arc(x + 50 + ((i * 97) % 400), y + 84 + ((i * 53 + S.time * 22) % 100), 2.6, 0, 6.29); c.fill();
  }
  drawFish(c, 640, y + 132 + Math.sin(S.time * 2.4) * 4, 250, f.sp, 1, 1, Math.sin(S.time * 2.4) * 0.05);
  text(c, f.sp.name, 640, y + 224, 30, '#fff4e0', 'center', 900);
  const starsStr = '★'.repeat(f.sp.rarity) + '☆'.repeat(5 - f.sp.rarity);
  text(c, `${starsStr}  rarity ${f.sp.rarity}/5`, 640, y + 254, 18, '#ffd76a', 'center', 800);
  const stats = [
    [`${(f.kg * ease).toFixed(2)} kg`, 'weight'],
    [`${Math.round(f.cm * ease)} cm`, 'length'],
    [`+${Math.round(f.value * ease)} coins`, 'sold value'],
    [`+${Math.round(f.points * ease)} pts`, 'score'],
  ];
  stats.forEach(([v, label], i) => {
    const sx = x + 34 + i * 112;
    c.fillStyle = 'rgba(255,196,110,0.16)'; rr(c, sx, y + 276, 104, 56, 10); c.fill();
    text(c, v, sx + 52, y + 296, 19, '#ffe9a3', 'center', 900);
    text(c, label, sx + 52, y + 318, 12, '#ffc46e', 'center', 700);
  });
  text(c, `Day worth now ${S.dayWorth} / ${DAY_GOAL}  ·  ${S.caught} caught tonight`, 640, y + 356, 17, '#bfe9ff', 'center', 800);
  text(c, 'SPACE / CLICK — cast again', 640, y + h + 30, 18, '#ffffff', 'center', 900);
}

function drawPanelOverlay(c, S) {
  c.fillStyle = 'rgba(8,8,28,0.55)'; c.fillRect(0, 0, W, H);
  const x = 300, y = 92, w = 680, h = 520;
  panel(c, x, y, w, h, 0.96);
  lantern(c, x + 40, y + 40, 11, S.time); lantern(c, x + w - 40, y + 40, 11, S.time + 2);
  if (S.panel === 'log') {
    text(c, "CATCH LOG — 9 SPECIES OF LANTERN LAKE", 640, y + 40, 24, '#ffd76a', 'center', 900);
    SPECIES.forEach((sp, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const cx = x + 28 + col * 216, cy = y + 72 + row * 128;
      const rec = S.log[sp.id] || { n: 0, best: 0 };
      c.fillStyle = rec.n ? 'rgba(255,196,110,0.14)' : 'rgba(255,255,255,0.05)';
      rr(c, cx, cy, 200, 114, 12); c.fill();
      c.strokeStyle = rec.n ? 'rgba(255,196,110,0.6)' : 'rgba(255,255,255,0.16)'; c.lineWidth = 1.6;
      rr(c, cx, cy, 200, 114, 12); c.stroke();
      drawFish(c, cx + 100, cy + 36, 118, sp, 1, rec.n ? 1 : 0.3);
      text(c, rec.n ? sp.name : '??? undiscovered', cx + 100, cy + 74, 16, rec.n ? '#fff4e0' : '#7e8ab5', 'center', 800);
      text(c, rec.n ? `caught x${rec.n} · best ${rec.best.toFixed(2)} kg` : `${'★'.repeat(sp.rarity)} · ${DEPTHS[sp.depth]} water`,
        cx + 100, cy + 96, 13, '#ffc46e', 'center', 700);
    });
    text(c, `Day worth ${S.dayWorth} / ${DAY_GOAL} · score ${S.score.toLocaleString('en-US')} · L / ESC close`, 640, y + h - 26, 17, '#bfe9ff', 'center', 800);
  } else if (S.panel === 'shop') {
    text(c, 'LANTERN SHOP — UPGRADES', 640, y + 40, 26, '#ffd76a', 'center', 900);
    text(c, `Wallet ${S.coins} coins · day worth ${S.dayWorth} / ${DAY_GOAL}`, 640, y + 72, 17, '#bfe9ff', 'center', 800);
    UPGRADES.forEach((up, i) => {
      const cy = y + 100 + i * 86, owned = S.owned.includes(up.id);
      c.fillStyle = owned ? 'rgba(79,201,138,0.18)' : 'rgba(255,196,110,0.12)';
      rr(c, x + 36, cy, w - 72, 72, 12); c.fill();
      c.strokeStyle = owned ? '#4fc98a' : 'rgba(255,196,110,0.55)'; c.lineWidth = 1.8;
      rr(c, x + 36, cy, w - 72, 72, 12); c.stroke();
      lantern(c, x + 76, cy + 36, 11, S.time + i, owned ? '#4fc98a' : '#ffb03a');
      text(c, `${i + 1}. ${up.name}`, x + 112, cy + 26, 21, '#fff4e0', 'left', 900);
      text(c, up.desc, x + 112, cy + 50, 15, '#aebbe8', 'left', 600);
      text(c, owned ? 'OWNED ✓' : `${up.cost} coins`, x + w - 60, cy + 36, 20, owned ? '#4fc98a' : '#ffd76a', 'right', 900);
    });
    text(c, 'Keys 1–4 buy · B / ESC close · sell every catch automatically', 640, y + h - 26, 16, '#bfe9ff', 'center', 700);
  }
}

export function draw(c, S) {
  drawSky(c, S);
  drawWater(c, S);
  drawDockAndAngler(c, S);
  drawLineAndFish(c, S);
  drawHUD(c, S);
  if (S.phase === 'catch') drawCatchCard(c, S);
  if (S.panel) drawPanelOverlay(c, S);
}
