// Lantern Lake Fishing — game logic: cast, wait, bite, hook, tension fight, catch, log, shop.
import { SPECIES, SPOTS, UPGRADES, mulberry } from './data.js';
import { draw, W, H } from './render.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const rand = mulberry(shot ? 777 : (Date.now() % 100000));

const S = {
  time: shot ? 12.4 : 0, clockMin: 17 * 60 + 5,
  phase: 'aim', spot: 1, depth: 1, power: 62, powerDir: 1,
  tension: 0, fishDist: 0, surge: false, surgeT: 0, nextSurge: 3,
  dangerT: 0, slackT: 0, reeling: false, holding: false,
  bobber: null, castPos: null, castT: 0, castFrom: null, castTo: null,
  waitT: 0, nibble: false, nibbleT: 0, hookWindow: 0, hookWindowMax: 1.05,
  hookFish: null, countT: 0, panel: null,
  coins: 35, score: 0, dayWorth: 0, caught: 0,
  log: {}, owned: [], shadows: [], particles: [],
  prompt: 'Pick a spot, then HOLD SPACE / CLICK to charge your cast',
  message: '', messageT: 0, muted: false, _tip: { x: 520, y: 380 },
};
function fx(name, arg) { if (!S.muted && sfx[name]) sfx[name](arg); }
function say(msg) { S.message = msg; S.messageT = 2.6; }

function spawnShadows() {
  S.shadows = SPECIES.map((sp, i) => ({
    sp, x: 300 + rand() * 880, y: 392 + (i % 3) * 62 + rand() * 34,
    size: 42 + sp.rarity * 9 + rand() * 16, dir: rand() < 0.5 ? 1 : -1,
    speed: 14 + rand() * 26, phase: rand() * 6.28,
  }));
}
spawnShadows();

function pickFish() {
  const pool = SPECIES.filter((sp) => sp.spots.includes(S.spot));
  let total = 0;
  const weights = pool.map((sp) => {
    let w = 10 / sp.rarity;
    if (sp.depth === S.depth) w *= 2.6;
    if (sp.depth === SPOTS[S.spot].depthBias) w *= 1.5;
    if (S.owned.includes('lantern') && sp.rarity >= 4) w *= 2.2;
    total += w; return w;
  });
  let roll = rand() * total, sp = pool[0];
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { sp = pool[i]; break; } }
  const t = Math.pow(rand(), 1.35);
  const kg = sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t;
  const cm = Math.round(sp.cm[0] + (sp.cm[1] - sp.cm[0]) * t);
  return {
    sp, kg, cm, size: 92 + kg * 15 + sp.rarity * 7,
    value: Math.max(4, Math.round(kg * sp.value)),
    points: Math.round(kg * 90 + sp.rarity * 65),
  };
}

function splash(x, y, n = 16, color = '#cfeaff') {
  for (let i = 0; i < n; i++) {
    S.particles.push({
      x, y, vx: (rand() - 0.5) * 190, vy: -60 - rand() * 190,
      r: 1.6 + rand() * 3.2, life: 0.55 + rand() * 0.5, color,
    });
  }
}

function startCharge() {
  if (S.phase !== 'aim' || S.panel) return;
  S.phase = 'charge'; S.power = 0; S.powerDir = 1;
  S.prompt = 'Release to cast — land the glow bobber in the ring!';
}
function releaseCast() {
  if (S.phase !== 'charge') return;
  fx('cast');
  const spotX = SPOTS[S.spot].x * W;
  const tx = Math.max(392, Math.min(1004, spotX + (S.power - 55) * 3.1));
  const ty = 418 + S.depth * 52 + S.power * 0.55;
  S.castFrom = { ...S._tip }; S.castTo = { x: tx, y: ty };
  S.castPos = { ...S._tip }; S.castT = 0; S.phase = 'cast';
  S.prompt = 'Cast away…';
  S.clockMin += 6;
}
function landBobber() {
  S.bobber = { ...S.castTo }; S.castPos = null;
  fx('plip'); splash(S.bobber.x, S.bobber.y, 14);
  const depthMatch = SPECIES.some((sp) => sp.spots.includes(S.spot) && sp.depth === S.depth);
  let wait = 2.1 + rand() * 3.4;
  wait /= SPOTS[S.spot].bite;
  if (depthMatch) wait *= 0.72;
  if (S.owned.includes('lure')) wait *= 0.65;
  S.waitT = wait; S.phase = 'wait'; S.nibble = false;
  S.prompt = `Bobber down at ${SPOTS[S.spot].name} — watch for the bite!`;
}
function startBite() {
  S.phase = 'bite'; S.hookWindow = S.hookWindowMax; S.nibble = false;
  fx('bite'); splash(S.bobber.x, S.bobber.y, 20);
  S.prompt = 'BITE! Press SPACE / CLICK to hook it!';
}
function hook() {
  if (S.phase === 'bite') {
    S.hookFish = pickFish();
    S.phase = 'fight'; S.tension = 42; S.fishDist = 13 + S.power / 7;
    S.surge = false; S.nextSurge = 2.2 + rand() * 1.6; S.dangerT = 0; S.slackT = 0;
    fx('hook'); splash(S.bobber.x, S.bobber.y, 26);
    S.prompt = 'HOOKED! HOLD to reel — keep tension in the green!';
  } else if (S.phase === 'wait') {
    S.phase = 'aim'; S.bobber = null; fx('escape');
    say('Too early — you yanked the lure away');
    S.prompt = 'Pick a spot, then HOLD SPACE / CLICK to charge your cast';
  }
}
function landCatch() {
  const f = S.hookFish;
  S.phase = 'catch'; S.countT = 0; S.caught++;
  S.coins += f.value; S.score += f.points; S.dayWorth += f.value;
  const rec = S.log[f.sp.id] || { n: 0, best: 0 };
  rec.n++; rec.best = Math.max(rec.best, f.kg); S.log[f.sp.id] = rec;
  fx('catchFanfare', f.sp.rarity); setTimeout(() => fx('coin'), 420);
  splash(330, 540, 30, '#ffe9a3');
  S.prompt = `${f.sp.name} landed and counted!`;
  S.bobber = null;
}
function loseFish(reason) {
  S.phase = 'aim'; S.bobber = null; S.hookFish = null; S.surge = false;
  fx(reason === 'snap' ? 'snap' : 'escape');
  say(reason === 'snap' ? 'LINE SNAPPED — ease off in the red!' : 'It slipped the hook — keep some tension on!');
  S.prompt = 'Pick a spot, then HOLD SPACE / CLICK to charge your cast';
}
function buy(i) {
  const up = UPGRADES[i]; if (!up || S.owned.includes(up.id)) return;
  if (S.coins < up.cost) { say(`Need ${up.cost} coins for ${up.name}`); return; }
  S.coins -= up.cost; S.owned.push(up.id); fx('buy');
  say(`${up.name} equipped!`);
}
function endEvening() {
  S.panel = 'log';
  say(S.dayWorth >= 420 ? 'Day worth goal smashed — lantern festival!' : 'Evening over — check the log, fish again tomorrow');
  S.clockMin = 17 * 60 + 5; S.dayWorth = 0; S.caught = 0;
}

function update(dt) {
  if (!shot) S.time += dt;
  else S.time += dt * 0.12; // near-frozen deterministic demo frame
  if (S.messageT > 0) S.messageT -= dt;
  for (const sh of S.shadows) {
    sh.x += sh.dir * sh.speed * dt;
    if (sh.x > 1240) { sh.x = 1240; sh.dir = -1; }
    if (sh.x < 280) { sh.x = 280; sh.dir = 1; }
    if (S.phase === 'wait' && S.bobber && Math.abs(sh.x - S.bobber.x) < 190) {
      sh.x += Math.sign(S.bobber.x - sh.x) * 22 * dt; // curious shadows drift to the bobber
    }
  }
  S.particles = S.particles.filter((p) => {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt;
    return p.life > 0;
  });
  if (S.panel || shot) return;
  S.clockMin += dt * 0.55;
  if (S.clockMin >= 22 * 60) { endEvening(); return; }

  if (S.phase === 'charge') {
    S.power += S.powerDir * 88 * dt;
    if (S.power >= 100) { S.power = 100; S.powerDir = -1; }
    if (S.power <= 0) { S.power = 0; S.powerDir = 1; }
  } else if (S.phase === 'cast') {
    S.castT += dt / 0.78;
    const k = Math.min(1, S.castT);
    S.castPos.x = S.castFrom.x + (S.castTo.x - S.castFrom.x) * k;
    S.castPos.y = S.castFrom.y + (S.castTo.y - S.castFrom.y) * k - Math.sin(k * Math.PI) * 150;
    if (k >= 1) landBobber();
  } else if (S.phase === 'wait') {
    S.waitT -= dt;
    S.nibbleT -= dt;
    if (S.waitT < 1.1 && S.waitT > 0.25 && !S.nibble) { S.nibble = true; fx('nibble'); }
    if (S.waitT <= 0) startBite();
  } else if (S.phase === 'bite') {
    S.hookWindow -= dt;
    if (S.hookWindow <= 0) {
      S.phase = 'aim'; S.bobber = null; fx('escape');
      say('Missed the hook window — it stole the bait');
      S.prompt = 'Pick a spot, then HOLD SPACE / CLICK to charge your cast';
    }
  } else if (S.phase === 'fight') {
    const f = S.hookFish;
    S.nextSurge -= dt;
    if (!S.surge && S.nextSurge <= 0) {
      S.surge = true; S.surgeT = 0.85 + rand() * 0.4; fx('surge');
      splash(S.bobber.x, S.bobber.y, 22);
    }
    if (S.surge) {
      S.surgeT -= dt;
      if (S.surgeT <= 0) { S.surge = false; S.nextSurge = 2.3 + rand() * 1.8; }
    }
    S.reeling = S.holding;
    const rodBoost = S.owned.includes('rod') ? 1.25 : 1;
    if (S.holding) {
      S.tension += (13 + f.sp.fight * 11 + (S.surge ? 30 : 0)) * dt;
      if (S.tension < 94) S.fishDist -= 2.7 * rodBoost * dt;
      if (rand() < dt * 9) fx('reel');
      if (rand() < dt * 2.2) splash(S.bobber.x, S.bobber.y, 5);
    } else {
      S.tension -= 24 * dt;
      S.fishDist += (S.surge ? 1.7 : 0.32) * dt;
    }
    S.tension = Math.max(0, Math.min(100, S.tension));
    S.bobber.x = 352 + S.fishDist * 27;
    S.bobber.y = 468 + S.depth * 26 + Math.sin(S.time * 5.2) * 4;
    const dangerAt = S.owned.includes('line') ? 95 : 90;
    S.dangerT = S.tension > dangerAt ? S.dangerT + dt : Math.max(0, S.dangerT - dt * 2);
    S.slackT = S.tension < 5 ? S.slackT + dt : 0;
    if (S.dangerT > 0.75) loseFish('snap');
    else if (S.slackT > 2.3) loseFish('slack');
    else if (S.fishDist <= 0.35) landCatch();
  } else if (S.phase === 'catch') {
    S.countT = Math.min(1, S.countT + dt / 0.95);
  }
}

// ---- deterministic demo states for screenshots (?shot=fight|catch|log|bite) ----
function demoSetup() {
  S.coins = 128; S.score = 2840; S.dayWorth = 296; S.caught = 7; S.clockMin = 19 * 60 + 42;
  S.log = {
    minnow: { n: 2, best: 0.31 }, perch: { n: 1, best: 0.84 }, carp: { n: 1, best: 2.6 },
    trout: { n: 1, best: 1.7 }, bass: { n: 1, best: 2.2 }, koi: { n: 1, best: 2.84 },
  };
  S.owned = ['lure'];
  if (shot === 'fight') {
    S.phase = 'fight'; S.spot = 1; S.depth = 1; S.tension = 71; S.surge = true; S.reeling = true;
    S.fishDist = 8.4; S.bobber = { x: 352 + 8.4 * 27, y: 494 };
    const sp = SPECIES[7];
    S.hookFish = { sp, kg: 2.84, cm: 57, size: 172, value: 312, points: 536 };
    S.prompt = 'HOOKED! HOLD to reel — keep tension in the green!';
    splash(S.bobber.x, S.bobber.y, 26);
    S.particles.forEach((p) => { p.y -= 26 + rand() * 60; p.life = 0.9; });
  } else if (shot === 'catch') {
    S.phase = 'catch'; S.spot = 0; S.depth = 0; S.countT = 1; S.caught = 8;
    S.dayWorth = 496; S.coins = 440; S.score = 3376; // 184 + 312 counted, 128 + 312 coins
    const sp = SPECIES[7];
    S.hookFish = { sp, kg: 2.84, cm: 57, size: 172, value: 312, points: 536 };
    S.prompt = 'Lantern Koi landed and counted!';
  } else if (shot === 'log') {
    S.phase = 'aim'; S.panel = 'log'; S.spot = 2; S.depth = 2;
    S.prompt = 'Pick a spot, then HOLD SPACE / CLICK to charge your cast';
  } else if (shot === 'bite') {
    S.phase = 'bite'; S.spot = 2; S.depth = 2; S.hookWindow = 0.72;
    S.bobber = { x: SPOTS[2].x * W - 30, y: 522 };
    S.prompt = 'BITE! Press SPACE / CLICK to hook it!';
    splash(S.bobber.x, S.bobber.y, 20);
    S.particles.forEach((p) => { p.y -= 18 + rand() * 44; p.life = 0.9; });
  }
}
if (shot) demoSetup();

// ---- input: keyboard + mouse ----
function press() {
  ensureAudio();
  if (S.panel) { S.panel = null; return; }
  if (S.phase === 'aim') startCharge();
  else if (S.phase === 'bite' || S.phase === 'wait') hook();
  else if (S.phase === 'catch' && S.countT >= 0.55) {
    S.phase = 'aim'; S.hookFish = null;
    S.prompt = 'Pick a spot, then HOLD SPACE / CLICK to charge your cast';
  }
  S.holding = true;
}
function release() {
  S.holding = false;
  if (S.phase === 'charge') releaseCast();
}
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  ensureAudio();
  if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
  else if (k === 'a' || k === 'arrowleft') { S.spot = (S.spot + 2) % 3; S.depth = SPOTS[S.spot].depthBias; }
  else if (k === 'd' || k === 'arrowright') { S.spot = (S.spot + 1) % 3; S.depth = SPOTS[S.spot].depthBias; }
  else if (k === 'w' || k === 'arrowup') S.depth = Math.max(0, S.depth - 1);
  else if (k === 's' || k === 'arrowdown') S.depth = Math.min(2, S.depth + 1);
  else if (k === 'l') S.panel = S.panel === 'log' ? null : 'log';
  else if (k === 'b') S.panel = S.panel === 'shop' ? null : 'shop';
  else if (k === 'escape') S.panel = null;
  else if (k === 'm') { S.muted = !S.muted; say(S.muted ? 'Sound off' : 'Sound on'); }
  else if (['1', '2', '3', '4'].includes(k)) {
    if (S.panel === 'shop') buy(Number(k) - 1);
    else if (Number(k) <= 3) { S.spot = Number(k) - 1; S.depth = SPOTS[S.spot].depthBias; }
  }
});
addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });
canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width), y = (e.clientY - r.top) * (H / r.height);
  ensureAudio();
  if (S.panel === 'shop') {
    for (let i = 0; i < 4; i++) {
      const cy = 192 + i * 86;
      if (x > 336 && x < 944 && y > cy && y < cy + 72) { buy(i); return; }
    }
    S.panel = null; return;
  }
  if (S.panel) { S.panel = null; return; }
  if (x < 224 && y > 104 && y < 272 && S.phase === 'aim') {
    S.spot = Math.min(2, Math.floor((y - 112) / 52));
    S.depth = SPOTS[S.spot].depthBias; return;
  }
  press();
});
addEventListener('pointerup', release);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt);
  draw(ctx, S);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
