// 夜明けの城 — ステージ3「時計塔の機関室」（v9）
// 塔の時間を握っているのは敵の「時計番」。懐中時計を掲げると時が止まり、少女も鳥も動けなくなる。
// その間に時計番は短剣を少女のまわりに置き、時が動き出すと一斉に飛んでくる。
// 構えている時計番を殴れば止められる。床は自分で回り、刃は揺れ、門は上がり下がりを繰り返す。
'use strict';
const S3 = { ct: 0, desat: 0, stop: 0, stopper: null, stopCd: 3, cp: [5.5, 32.6], safe: [5.5, 34.6], knives: [], bossOn: false, bossDead: false, deadT: 0, stairs: false, ripple: null };
const PLANKS3 = [{ x: 13, y: 34, ph: 0 }, { x: 50, y: 24, ph: .6 }, { x: 50, y: 30, ph: 1.7 }];
const BLADES3 = [
  { x: 27, y0: 14.8, y1: 19.6, ph: 0 }, { x: 31, y0: 14.8, y1: 19.6, ph: 1.4 }, { x: 35, y0: 14.8, y1: 19.6, ph: 2.6 },
  { x: 42, y0: 27.8, y1: 32.6, ph: .5 }, { x: 38, y0: 27.8, y1: 32.6, ph: 2.0 }, { x: 34, y0: 27.8, y1: 32.6, ph: 3.1 }];
const GATES3 = [{ x: 41, y0: 15, y1: 19, ph: 0 }, { x: 29, y0: 28, y1: 32, ph: 4.5 }];

function buildStage3() {
  const W = 64, H = 40, m = Array.from({ length: H }, () => Array(W).fill('#'));
  const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y][x] = c; };
  fill(2, 30, 10, 30, 'w'); fill(2, 31, 10, 37, '.'); m[31][3] = 'W';                 // 上ってきた部屋
  fill(11, 32, 15, 36, 'v'); m[34][13] = '*';                                          // 回る床A（西から乗り、北へ降りる）
  fill(12, 22, 14, 31, '.');                                                           // 北への細い通路
  fill(3, 12, 22, 12, 'w'); fill(3, 13, 22, 21, '.');                                  // 歯車の広間
  fill(23, 14, 40, 14, 'w'); fill(23, 15, 40, 19, '.');                                // 刃の廊下1
  fill(41, 14, 41, 14, 'w'); fill(41, 15, 41, 19, '=');                                // 巻き上げ門1
  fill(42, 5, 58, 5, 'w'); fill(42, 6, 58, 21, '.'); m[6][56] = 'W'; m[21][49] = m[21][50] = m[21][51] = 'Z'; // 機関の大広間（騎士を倒すまで、南の回る床への口は鉄格子）
  fill(48, 22, 52, 26, 'v'); m[24][50] = '*'; m[27][50] = '.'; fill(48, 28, 52, 32, 'v'); m[30][50] = '*'; // 回る床B・C（南へ降り、Cで西へ曲がる）
  fill(30, 27, 47, 27, 'w'); fill(30, 28, 47, 32, '.'); m[28][46] = 'W';               // 刃の廊下2
  fill(29, 27, 29, 27, 'w'); fill(29, 28, 29, 32, '=');                                // 巻き上げ門2
  fill(17, 22, 28, 22, 'w'); fill(17, 23, 28, 38, '.');                                // 時計番の間
  for (const [x, y] of [[4, 30], [8, 30], [5, 12], [11, 12], [17, 12], [26, 14], [33, 14], [38, 14], [45, 5], [51, 5], [56, 5], [33, 27], [40, 27], [19, 22], [26, 22]]) m[y][x] = 'T';
  for (const [x, y] of [[6, 30], [8, 12], [20, 12], [29, 14], [48, 5], [36, 27], [44, 27], [24, 22]]) if (m[y][x] === 'w') m[y][x] = 'M';
  for (const [x, y] of [[9, 36], [4, 20], [21, 14], [57, 20], [43, 7], [31, 31], [18, 37], [27, 37]]) m[y][x] = 'k';
  for (const [x, y] of [[3, 36], [10, 14], [19, 20], [39, 18], [44, 20], [57, 8], [36, 29], [45, 32]]) m[y][x] = 'c';
  for (const [x, y] of [[8, 32], [16, 14], [24, 15], [53, 7], [42, 12], [33, 32], [17, 24]]) m[y][x] = 'o';
  for (const [x, y] of [[8, 17], [16, 17], [47, 12], [53, 12], [47, 17], [53, 17], [20, 29], [25, 29], [20, 34], [25, 34]]) m[y][x] = 'P';
  return m;
}

// ---- 塔の仕掛け（時が止まると全部止まる） ----
function plankAngle(p) {
  const T = 3.2, t = S3.ct + p.ph, k = Math.floor(t / T), f = t - k * T, turn = f > T - .5 ? (f - (T - .5)) / .5 : 0;
  return (k + turn * turn * (3 - 2 * turn)) * Math.PI / 2;
}
function plankCovers(p, tx, ty) {
  const q = plankAngle(p) / (Math.PI / 2), r = q - Math.round(q); if (Math.abs(r) > .12) return tx === p.x && ty === p.y;
  return Math.round(q) % 2 !== 0 ? tx === p.x && Math.abs(ty - p.y) <= 2 : ty === p.y && Math.abs(tx - p.x) <= 2;
}
const gateH = gt => { const t = (S3.ct + gt.ph) % 9; return t < 3 ? t / 3 : t < 6 ? 1 : 1 - (t - 6) / 3; };
const gateAt = tx => GATES3.find(gt => gt.x === tx);
// 振り子の刃：天井の支点から吊られ、廊下を横切る向き（南北）に往復する。危ないのは先の刃だけ
function bladeBob(b) { const mid = (b.y0 + b.y1) / 2 * TS, A = ((b.y1 - b.y0) / 2 - .15) * TS, ph = S3.ct * 1.9 + b.ph; return { x: b.x * TS + 16, y: mid + Math.sin(ph) * A, vy: Math.cos(ph), top: b.y0 * TS, mid, A }; }
function segDist(px, py, s) { const vx = s.x1 - s.x0, vy = s.y1 - s.y0, t = Math.max(0, Math.min(1, ((px - s.x0) * vx + (py - s.y0) * vy) / (vx * vx + vy * vy))); return Math.hypot(px - s.x0 - vx * t, py - s.y0 - vy * t); }

// ---- 時を止める ----
function beginStop(who, dur) {
  S3.stop = dur; S3.stopper = who; S3.ripple = { x: who.x, y: who.y - 30, t: 0 };
  tone(900, 90, .7, 'sawtooth', .06); noise(.4, .05, 500); shake = 4;
}
function endStop() {
  const w = S3.stopper; S3.stop = 0; S3.stopper = null; S3.stopCd = w && w.kind === 'tboss' ? 1.5 : 5.5;
  tone(120, 600, .4, 'sawtooth', .05); for (let k = 0; k < 4; k++) tone(1600, 1500, .03, 'square', .03, .15 + k * .1);
  if (w && w.hp > 0) { w.st = 'spent'; w.t = 0; }
}
function placeKnife(cx, cy, a, r, wait) { S3.knives.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, a: a + Math.PI, wait, v: 0, life: 2 }); noise(.05, .04, 5000); }

// ---- 地形 ----
const s3solid = (c, tx, ty) => {
  if (c === 'v') return !PLANKS3.some(p => plankCovers(p, tx, ty));
  if (c === '*' || c === 'U') return false;
  if (c === '=') return gateH(gateAt(tx)) < .75;
  return undefined;
};
const s3sight = (c, tx) => c === 'v' || c === '*' ? false : c === '=' ? gateH(gateAt(tx)) < .5 : undefined;
function floor3(gg, x, y) { const i = ATLAS.tiles['floor' + (x * 7 + y * 13) % 6]; gg.drawImage(IMG.tiles, (i % 8) * TS, (i / 8 | 0) * TS, TS, TS, x * TS, y * TS, TS, TS); }
function s3tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === 'v' || c === '*') {
    gg.fillStyle = '#05050a'; gg.fillRect(X, Y, TS, TS);
    gg.fillStyle = '#1a1410'; const r = (x * 13 + y * 7) % 5; for (let k = 0; k < 3; k++) gg.fillRect(X + (r * 6 + k * 9) % 28, Y + (k * 11 + r * 4) % 28, 4, 4);
    if (!'v*'.includes(at(x, y - 1))) { gg.fillStyle = '#2a2a36'; gg.fillRect(X, Y, TS, 6); gg.fillStyle = '#14141c'; gg.fillRect(X, Y + 6, TS, 6); }
    return true;
  }
  if (c === '=' || c === 'U') { floor3(gg, x, y); if (c === 'U') for (let k = 0; k < 5; k++) { gg.fillStyle = k % 2 ? '#2a3040' : '#3e4658'; gg.fillRect(X + 2, Y + 2 + k * 6, 28, 6); } return true; }
  return false;
}
function gearShape(cx, cy, R, teeth, a, col, hole) {
  g.fillStyle = col; g.beginPath();
  for (let k = 0; k < teeth * 2; k++) { const t = a + k * Math.PI / teeth, r = k % 2 ? R : R + 5; g.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r); }
  g.closePath(); g.fill(); if (hole) { g.fillStyle = hole; g.beginPath(); g.arc(cx, cy, R * .35, 0, 7); g.fill(); }
}
function s3under() {
  for (const [x, y, R, s] of [[6, 30.2, 20, 1], [14, 12.1, 24, -.8], [30, 14.1, 22, 1], [50, 5.1, 26, -.7], [38, 27.1, 20, .9], [22.5, 22.1, 30, .5]]) gearShape(x * TS, y * TS, R, 10, S3.ct * s, '#3a3024', '#1a1410');
  for (const p of PLANKS3) {
    const a = plankAngle(p), cx = p.x * TS + 16, cy = p.y * TS + 16;
    g.save(); g.translate(cx, cy); g.rotate(a);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-82, -11, 164, 28);
    g.fillStyle = '#6a4428'; g.fillRect(-80, -14, 160, 28); g.fillStyle = '#7c5232'; for (let k = -80; k < 80; k += 16) g.fillRect(k, -14, 14, 28);
    g.fillStyle = '#8a94a8'; g.fillRect(-80, -14, 160, 2); g.fillRect(-80, 12, 160, 2);
    g.restore(); g.fillStyle = 'rgba(255,210,122,.15)'; g.beginPath(); g.arc(cx, cy, 16, 0, 7); g.fill(); gearShape(cx, cy, 11, 8, a, '#a8752e', '#3a2414');
  }
  for (const gt of GATES3) {
    const h = gateH(gt), X = gt.x * TS, top = gt.y0 * TS, len = (gt.y1 - gt.y0 + 1) * TS;
    g.fillStyle = '#2a2a36'; g.fillRect(X, top, 4, len); g.fillRect(X + 28, top, 4, len);
    g.fillStyle = '#6a7084'; for (let k = 0; k < 4; k++) g.fillRect(X + 5 + k * 7, top, 3, len * (1 - h) + 2);
    g.fillStyle = '#8a94a8'; for (let r = 0; r * TS < len * (1 - h); r++) g.fillRect(X + 4, top + r * TS + 10, 24, 3);
  }
}
function drawBlade(b) {
  const o = bladeBob(b);
  // 床の溝：刃が通る筋
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(o.x - 3, o.mid - o.A - 6, 6, o.A * 2 + 12);
  g.fillStyle = 'rgba(255,80,60,.10)'; g.fillRect(o.x - 14, o.mid - o.A - 10, 28, o.A * 2 + 20);
  g.strokeStyle = '#4a4458'; g.lineWidth = 3; g.beginPath(); g.moveTo(o.x, o.top - 8); g.lineTo(o.x, o.y); g.stroke();
  g.fillStyle = '#2a2430'; g.beginPath(); g.arc(o.x, o.top - 8, 5, 0, 7); g.fill();
  // 刃（進む向きに刃先）
  const dir = o.vy >= 0 ? 1 : -1; g.fillStyle = 'rgba(200,210,230,.18)'; g.fillRect(o.x - 14, o.y - dir * 20, 28, dir * 14);
  g.fillStyle = '#b8c0d0'; g.beginPath(); g.ellipse(o.x, o.y, 15, 9, 0, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : 2 * Math.PI); g.fill();
  g.fillStyle = '#e8eef8'; g.fillRect(o.x - 13, o.y + dir * 7, 26, 2); g.fillStyle = '#4a4458'; g.fillRect(o.x - 3, o.y - 3, 6, 6);
}
function drawKnife(k) { g.save(); g.translate(k.x, k.y); g.rotate(k.a); g.fillStyle = '#d8e0ee'; g.beginPath(); g.moveTo(9, 0); g.lineTo(-3, -2.5); g.lineTo(-3, 2.5); g.closePath(); g.fill(); g.fillStyle = '#a8752e'; g.fillRect(-7, -1.5, 4, 3); g.fillRect(-4, -3.5, 2, 7); g.restore(); }
function s3objs(objs) {
  for (const b of BLADES3) { const o = bladeBob(b); objs.push({ y: o.y + 10, d: () => drawBlade(b) }); }
  for (const k of S3.knives) objs.push({ y: k.y + 14, d: () => drawKnife(k) });
}

// ---- 敵：時計番（小） ----
function makeKeeper(x, y) { return { kind: 'keeper', x: x * TS, y: y * TS, hp: 9, maxHp: 9, st: 'walk', t: 0, flash: 0, stun: 0, vx: 0, vy: 0, face: 1, placed: 0 }; }
function updateKeeper(n, dt) {
  const dx = girl.x - n.x, dy = girl.y - n.y, d = Math.hypot(dx, dy); n.face = dx >= 0 ? 1 : -1;
  if (n.st === 'walk') {
    const sees = d < 200 && los(n.x, n.y - 20, girl.x, girl.y - 18);
    if (sees && d > 90) move(n, dx / d * 26 * dt, dy / d * 26 * dt, 6); else if (sees && d < 60) move(n, -dx / d * 30 * dt, -dy / d * 30 * dt, 6);
    if (sees && S3.stopCd <= 0 && S3.stop <= 0 && mode === 'play') { n.st = 'wind'; n.t = 0; S3.stopCd = 99; }
  } else if (n.st === 'wind') { // 懐中時計を掲げる：この間に殴れば止められる
    if (n.flash > 0) { n.st = 'walk'; S3.stopCd = 2.5; SFX.armor(); return; }
    if ((n.t * 8 | 0) !== ((n.t - dt) * 8 | 0)) tone(2400 - n.t * 800, 2300, .02, 'square', .03);
    if (n.t > 1.0) { n.st = 'stop'; n.t = 0; n.placed = 0; beginStop(n, 2.0); }
  } else if (n.st === 'stop') {
    if (d > 50) move(n, dx / d * 90 * dt, dy / d * 90 * dt, 6);
    const base = Math.atan2(n.y - girl.y, n.x - girl.x);
    while (n.placed < 3 && n.t > .35 + n.placed * .45) { placeKnife(girl.x, girl.y - 16, base + (n.placed - 1) * .9, 58, .2 + n.placed * .12); n.placed++; }
    if (S3.stop <= 0) n.st = 'spent';
  } else if (n.st === 'spent') { if (n.t > 2.2) { n.st = 'walk'; n.t = 0; } }
  if (d < 18 && mode === 'play' && S3.stop <= 0) hurtGirl(1, n.x, n.y);
}
function drawKeeperBody(n, k) {
  const X = Math.round(n.x), Y = Math.round(n.y), f = n.face, dead = n.hp <= 0, w = n.st === 'wind' || n.st === 'stop';
  const step = n.st === 'walk' && !dead ? Math.sin(n.t * 8) * 2 : 0;
  g.save(); g.translate(X, Y); g.scale(k, k);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 0, 10, 4, 0, 0, 7); g.fill();
  if (dead) { g.fillStyle = '#2a2e3a'; g.fillRect(-12, -6, 24, 7); g.fillStyle = '#c8bca0'; g.beginPath(); g.arc(14, -4, 6, 0, 7); g.fill(); g.restore(); return; }
  g.fillStyle = '#1e222c'; g.fillRect(-6 + step, -12, 4, 12); g.fillRect(2 - step, -12, 4, 12);
  g.fillStyle = '#2e3644'; g.beginPath(); g.moveTo(-10, -10); g.lineTo(10, -10); g.lineTo(8, -32); g.lineTo(-8, -32); g.closePath(); g.fill();
  g.fillStyle = '#3e4a5c'; g.fillRect(-8, -32, 3, 22); g.fillStyle = '#a8752e'; g.fillRect(-1, -30, 2, 18);
  // 文字盤の頭
  g.fillStyle = '#1a1520'; g.beginPath(); g.arc(0, -41, 10, 0, 7); g.fill(); g.fillStyle = w ? '#fff2c8' : '#e8dcc0'; g.beginPath(); g.arc(0, -41, 8, 0, 7); g.fill();
  g.strokeStyle = '#2a2230'; g.lineWidth = 1.5; const ha = w ? -Math.PI / 2 : time * 2; g.beginPath(); g.moveTo(0, -41); g.lineTo(Math.cos(ha) * 6, -41 + Math.sin(ha) * 6); g.moveTo(0, -41); g.lineTo(Math.cos(time * .3) * 4, -41 + Math.sin(time * .3) * 4); g.stroke();
  // 懐中時計を掲げる腕
  g.strokeStyle = '#2e3644'; g.lineWidth = 3; g.beginPath(); g.moveTo(f * 8, -28); g.lineTo(f * (w ? 12 : 11), w ? -46 : -16); g.stroke();
  if (w) { g.fillStyle = '#e8b85a'; g.beginPath(); g.arc(f * 13, -49, 4, 0, 7); g.fill(); g.fillStyle = '#fff4d0'; g.fillRect(f * 13 - 1, -50, 2, 2); }
  g.restore();
}
function drawKeeper(n) { flashDraw(() => drawKeeperBody(n, 1), n.flash > 0); if (n.st === 'spent' && n.hp > 0) { if (Math.random() < .2) steam(n.x, n.y - 50); stars(n.x, n.y - 54); } }

// ---- ボス：時計番の長 ----
function makeTBoss() { return { kind: 'tboss', x: 22.5 * TS, y: 28 * TS, hp: 900, maxHp: 900, st: 'sleep', t: 0, cd: 2, stopT: 5, flash: 0, stun: 0, vx: 0, vy: 0, face: 1, placed: 0, dd: [0, 0] }; }
function updateTBoss(n, dt) {
  if (n.st === 'sleep') { if (girl.x < 28.5 * TS && girl.y > 22.5 * TS && girl.x > 16.5 * TS) { n.st = 'walk'; n.t = 0; S3.bossOn = true; SFX.alert(); for (let k = 0; k < 3; k++) tone(330, 330, .6, 'triangle', .08, k * .5); } return; }
  if (n.hp <= 0) return;
  const p2 = n.hp <= n.maxHp / 2, dx = girl.x - n.x, dy = girl.y - n.y, d = Math.hypot(dx, dy) || 1; n.face = dx >= 0 ? 1 : -1;
  if (n.st !== 'stop') n.stopT -= dt;
  if (d < 24 && mode === 'play' && S3.stop <= 0) hurtGirl(1, n.x, n.y);
  if (n.st === 'walk') {
    n.cd -= dt; const sp = (p2 ? 62 : 46) * dt; if (d > 40) move(n, dx / d * sp, dy / d * sp, 10);
    if (n.stopT <= 0 && S3.stop <= 0) { n.st = 'wind'; n.t = 0; }
    else if (n.cd <= 0) {
      if (d < 74) { n.st = 'swingprep'; n.t = 0; n.ring = { x: n.x + dx / d * 30, y: n.y + dy / d * 22 }; rings.push({ x: n.ring.x, y: n.ring.y, r: 50, t: 0, dur: p2 ? .4 : .55, warn: true }); SFX.hiss(); }
      else { const r = Math.random();
        if (r < .4) { n.st = 'dashprep'; n.t = 0; n.dd = [dx / d, dy / d]; SFX.alert(); }
        else if (r < .65) { n.st = 'bells'; n.t = 0; const cx = 22.5 * TS, cy = 30.5 * TS, N = p2 ? 12 : 8; for (let k = 0; k < N; k++) { const a = k / N * 6.28 - 1.57; later(k * .12, () => eruptAt([[cx + Math.cos(a) * 140, cy + Math.sin(a) * 150]], 40, .8, 1, '#ffd27a')); } later(.2, () => eruptAt([[girl.x, girl.y]], 36, .9, 1, '#ffd27a')); for (let k = 0; k < 3; k++) tone(660, 660, .5, 'triangle', .05, k * .3); }
        else if (r < .85) { n.st = 'hands'; n.t = 0; const a0 = Math.atan2(girl.y - n.y, girl.x - n.x) + Math.PI * .6; rings.push({ x: n.x, y: n.y, r: 170, t: 0, dur: .7, warn: true }); later(.7, () => { sweepBeam(n.x, n.y - 30, 180, a0, p2 ? -2.4 : -1.8, 2.6); if (p2) sweepBeam(n.x, n.y - 30, 180, a0 + Math.PI, -2.4, 2.6); }); }
        else n.cd = .5; }
    }
  } else if (n.st === 'bells') { if (n.t > 1.8) { n.st = 'walk'; n.cd = .8; }
  } else if (n.st === 'hands') { if (n.t > 3.4) { n.st = 'spent'; n.t = 1; } 
  } else if (n.st === 'swingprep') {
    if (n.t > (p2 ? .4 : .55)) { SFX.slam(); shake = 6; rings.push({ x: n.ring.x, y: n.ring.y, r: 50, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.ring.x, (girl.y - n.ring.y) / .6) < 50) hurtGirl(1, n.x, n.y); n.st = 'walk'; n.cd = p2 ? .7 : 1.1; }
  } else if (n.st === 'dashprep') {
    if (n.t > (p2 ? .45 : .6)) { n.st = 'dash'; n.t = 0; SFX.stomp(); }
  } else if (n.st === 'dash') {
    const sp = (p2 ? 330 : 280) * dt, hit = move(n, n.dd[0] * sp, n.dd[1] * sp, 10); if (Math.random() < .6) sparks(n.x, n.y - 20, '#ffd27a', 1);
    if (hit || n.t > .7) { n.st = 'walk'; n.cd = .9; if (hit) { shake = 6; SFX.slam(); n.stun = .9; } }
  } else if (n.st === 'wind') { // 大きな文字盤が背に浮かぶ。殴っても止まらない
    if ((n.t * 10 | 0) !== ((n.t - dt) * 10 | 0)) tone(2600 - n.t * 1200, 2400, .02, 'square', .035);
    if (n.t > 1.1) { n.st = 'stop'; n.t = 0; n.placed = 0; beginStop(n, p2 ? 2.6 : 2.3); n.gap = Math.floor(Math.random() * 8); }
  } else if (n.st === 'stop') {
    // 止まった世界で少女の背後へ回り、短剣の輪を置く（どこか1か所だけ隙間がある）
    const tx = girl.x - Math.cos(n.t * 2) * 90, ty = girl.y + 40, td = Math.hypot(tx - n.x, ty - n.y); if (td > 6) move(n, (tx - n.x) / td * 160 * dt, (ty - n.y) / td * 160 * dt, 10);
    const N = p2 ? 12 : 9;
    while (n.placed < N && n.t > .3 + n.placed * (1.4 / N)) { if (n.placed !== n.gap && n.placed !== (n.gap + 1) % N) placeKnife(girl.x, girl.y - 16, n.placed * Math.PI * 2 / N, 64, .3); n.placed++; }
    if (p2 && n.placed >= N && !n.outer) { n.outer = 1; for (let k = 0; k < 8; k++) placeKnife(girl.x, girl.y - 16, k * Math.PI / 4 + .4, 112, .75); }
    if (S3.stop <= 0) { n.st = 'spent'; n.outer = 0; }
  } else if (n.st === 'spent') { // 時を止めた反動で、しばらく動けない（狙い目）
    if (Math.random() < .3) steam(n.x + (Math.random() - .5) * 20, n.y - 70);
    if (n.t > 2.2) { n.st = 'walk'; n.t = 0; n.cd = .6; n.stopT = p2 ? 6 : 8.5; }
  }
}
function drawTBoss(n) {
  if (n.st === 'dashprep') { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * Math.sin(n.t * 30) ** 2})`; g.lineWidth = 8; g.beginPath(); g.moveTo(n.x, n.y - 8); g.lineTo(n.x + n.dd[0] * 260, n.y - 8 + n.dd[1] * 260); g.stroke(); }
  if (n.st === 'wind' || n.st === 'stop') { const a = Math.min(1, n.t * 2); g.globalAlpha = .55 * a; gearShape(n.x, n.y - 64, 34, 14, -n.t * 3, '#6a5a3a'); g.fillStyle = '#e8dcc0'; g.beginPath(); g.arc(n.x, n.y - 64, 28, 0, 7); g.fill(); g.strokeStyle = '#2a2230'; g.lineWidth = 3; g.beginPath(); g.moveTo(n.x, n.y - 64); g.lineTo(n.x + Math.cos(n.t * 9) * 22, n.y - 64 + Math.sin(n.t * 9) * 22); g.stroke(); g.globalAlpha = 1; }
  flashDraw(() => drawKeeperBody(n, 1.7), n.flash > 0);
  if (n.hp > 0) { // 大剣
    const f = n.face, X = n.x, Y = n.y; g.strokeStyle = '#c8d0e0'; g.lineWidth = 4; g.beginPath(); g.moveTo(X - f * 16, Y - 40); g.lineTo(X - f * 30, Y - 4); g.stroke(); g.fillStyle = '#a8752e'; g.fillRect(X - f * 16 - 4, Y - 44, 8, 4);
    if (n.st === 'spent') { stars(n.x, n.y - 92); }
  }
}

// ---- 落ちる・門に挟まれる ----
function checkFall() {
  const tx = girl.x / TS | 0, ty = (girl.y - 4) / TS | 0, c = at(tx, ty);
  if (c === 'v' && !PLANKS3.some(p => plankCovers(p, tx, ty))) {
    for (let k = 0; k < 10; k++) burst(girl.x, girl.y - 10, '#3a3024', 1); noise(.4, .05, 300);
    girl.x = S3.safe[0]; girl.y = S3.safe[1]; girl.inv = 0; girl.kx = girl.ky = 0; hurtGirl(1, girl.x, girl.y - 40);
  } else if (c !== 'v' && c !== '*') S3.safe = [girl.x, girl.y];
  // 真ん中の歯車の上にいると、回るあいだ中心へ寄せられる（一緒に回る）
  if (c === '*') { const p = PLANKS3.find(q => q.x === tx && q.y === ty), q = plankAngle(p) / (Math.PI / 2); if (Math.abs(q - Math.round(q)) > .02) { girl.x += ((tx + .5) * TS - girl.x) * .25; girl.y += ((ty + .7) * TS - girl.y) * .25; } }
  if (c === '=' && gateH(gateAt(tx)) < .75) { girl.x = girl.x < (tx + .5) * TS ? (tx - .6) * TS : (tx + 1.6) * TS; shake = 3; }
}

// ---- フック一式 ----
function stage3Hooks() {
  for (const k of Object.keys(HOOK)) delete HOOK[k];
  HOOK.solid = s3solid; HOOK.sight = s3sight; HOOK.tile = s3tile; HOOK.drawUnder = s3under; HOOK.objs = s3objs;
  HOOK.loot = { '57,8': 'core', '45,32': 'goldgear', '3,36': 'w:beam', '19,20': 'goldgear', '44,20': 'w:blunder2', '36,29': 'card' };
  HOOK.groundAfter = gg => { gg.fillStyle = 'rgba(70,50,20,.10)'; gg.fillRect(0, 0, MW * TS, MH * TS); };
  HOOK.frozen = () => S3.stop > 0;
  HOOK.freeze = n => S3.stop > 0 && n !== S3.stopper;
  HOOK.interact = (L, P) => {
    L.push({ p: P(3.5, 32.2), act: () => { S3.cp = [4.5, 33]; workbench(); }, bench: true });
    L.push({ p: P(56.5, 7.2), act: () => { S3.cp = [55.5, 7.8]; workbench(); }, bench: true });
    L.push({ p: P(46.5, 29.2), act: () => { S3.cp = [45.5, 29.8]; workbench(); }, bench: true });
  };
  HOOK.birdTargets = () => [];
  HOOK.hitbox = { keeper: n => ({ x: n.x, y: n.y - 26, r: 11 }), tboss: n => ({ x: n.x, y: n.y - 44, r: 20 }) };
  HOOK.enemy = { keeper: updateKeeper, tboss: updateTBoss };
  HOOK.drawEnemy = { keeper: drawKeeper, tboss: drawTBoss };
  HOOK.armor = { tboss: n => n.st === 'spent' ? { mul: 1.6, armored: false } : n.st === 'wind' ? { mul: .4, armored: true } : { mul: 1, armored: false } };
  HOOK.defeat = {
    keeper: n => { SFX.wound(); if (S3.stopper === n) endStop(); drop('gear', n.x - 8, n.y + 6, 2); drop('nail', n.x + 8, n.y + 6, 1); if (Math.random() < .3) drop('goldgear', n.x, n.y + 12, 1); if (n.st === 'wind') S3.stopCd = 2; },
    tboss: n => { S3.bossDead = true; S3.deadT = 0; if (S3.stopper === n) endStop(); S3.knives.length = 0; SFX.boom(); shake = 10; for (let k = 0; k < 6; k++) tone(392 * (k % 2 ? 1.5 : 1), 392, 1.6, 'triangle', .07, k * .45); },
  };
  HOOK.lights = L => { for (const k of S3.knives) L.push({ x: k.x, y: k.y, r: 10 }); for (const n of enemies) if ((n.kind === 'keeper' || n.kind === 'tboss') && (n.st === 'wind' || n.st === 'stop')) L.push({ x: n.x, y: n.y - 40, r: 60 }); };
  HOOK.glow = G => {
    for (const n of enemies) if ((n.kind === 'keeper' || n.kind === 'tboss') && n.hp > 0 && n.st === 'wind') G.push({ x: n.x + n.face * 13, y: n.y - 49, r: 40 + n.t * 30, c: 'rgba(255,220,140,.35)' });
    for (const p of PLANKS3) G.push({ x: p.x * TS + 16, y: p.y * TS + 16, r: 24, c: 'rgba(255,200,120,.12)' });
    if (S3.stairs) G.push({ x: 22.5 * TS, y: 24.5 * TS, r: 60, c: 'rgba(255,220,150,.3)' });
  };
  HOOK.drawGlow = (ox, oy) => {
    if (S3.ripple) { const r = S3.ripple, a = 1 - r.t / .8; g.strokeStyle = `rgba(200,220,255,${a * .6})`; g.lineWidth = 3; g.beginPath(); g.arc(r.x, r.y, r.t * 700, 0, 7); g.stroke(); }
    if (S3.desat > .01) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${S3.desat * .9})`; g.fillRect(ox, oy, VW, VH); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(40,40,80,${S3.desat * .18})`; g.fillRect(ox, oy, VW, VH); g.restore(); }
    // 時を止めた者だけは色を持つ
    const w = S3.stopper; if (w && S3.desat > .3) { g.save(); g.globalCompositeOperation = 'source-over'; if (w.kind === 'tboss') drawTBoss(w); else drawKeeper(w); g.restore(); }
  };
  HOOK.hud = () => {
    const b = enemies.find(n => n.kind === 'tboss');
    if (b && S3.bossOn && b.hp > 0) { bossBar += (b.hp / b.maxHp - bossBar) * .2; g.fillStyle = 'rgba(10,10,18,.75)'; g.fillRect(VW / 2 - 102, 10, 204, 8); g.fillStyle = '#c8962e'; g.fillRect(VW / 2 - 100, 12, 200 * Math.max(0, bossBar), 4); g.fillStyle = '#e8b85a'; g.fillRect(VW / 2 - 104, 9, 3, 10); g.fillRect(VW / 2 + 101, 9, 3, 10); }
    if (S3.stop > 0) { const a = .5 + .5 * Math.sin(time * 10); g.strokeStyle = `rgba(180,200,255,${.25 + .25 * a})`; g.lineWidth = 4; g.strokeRect(2, 2, VW - 4, VH - 4); }
  };
  HOOK.respawn = () => {
    girl.x = S3.cp[0] * TS; girl.y = S3.cp[1] * TS; S3.safe = [girl.x, girl.y]; girl.maxHp = maxHp(); girl.hp = girl.maxHp; girl.inv = 1.5; girl.dir = 'down'; girl.kx = girl.ky = 0;
    if (bird.st !== 'broken') { bird.st = 'shoulder'; bird.cd = 0; }
    S3.stop = 0; S3.stopper = null; S3.stopCd = 3; S3.desat = 0; S3.knives.length = 0; if (window.resetMids) resetMids();
    for (const n of enemies) if (n.kind === 'keeper' && n.hp > 0) { n.st = 'walk'; n.t = 0; }
    if (!S3.bossDead) { for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].kind === 'tboss') enemies.splice(i, 1); enemies.push(makeTBoss()); S3.bossOn = false; }
    bolts.length = 0; rings.length = 0; bombs.length = 0; dirty = true; mode = 'intro'; fade = 1;
  };
  HOOK.update = dt => {
    S3.desat += ((S3.stop > 0 ? 1 : 0) - S3.desat) * Math.min(1, dt * 8);
    if (S3.ripple) { S3.ripple.t += dt; if (S3.ripple.t > .8) S3.ripple = null; }
    if (S3.stop > 0) { S3.stop -= dt; if (S3.stop <= 0 || !S3.stopper || S3.stopper.hp <= 0) endStop(); }
    else { const b = S3.ct; S3.ct += dt; S3.stopCd = Math.max(0, S3.stopCd - dt); if (Math.floor(S3.ct) !== Math.floor(b)) tone(2200, 2000, .02, 'square', .012); }
    // 短剣：時が動き出すと、少し間をおいて飛ぶ
    for (let i = S3.knives.length - 1; i >= 0; i--) {
      const k = S3.knives[i]; if (S3.stop > 0) continue;
      if (k.wait > 0) { k.wait -= dt; continue; }
      k.v = Math.min(300, k.v + 900 * dt); k.x += Math.cos(k.a) * k.v * dt; k.y += Math.sin(k.a) * k.v * dt; k.life -= dt;
      let gone = k.life <= 0 || blocksSight(k.x / TS | 0, (k.y + 14) / TS | 0);
      if (!gone && mode === 'play' && Math.hypot(girl.x - k.x, girl.y - 16 - k.y) < 9) { hurtGirl(1, k.x - Math.cos(k.a) * 10, k.y - Math.sin(k.a) * 10); gone = true; }
      if (gone) { sparks(k.x, k.y, '#d8e0ee', 3); S3.knives.splice(i, 1); }
    }
    if (mode !== 'play' || S3.stop > 0) return;
    checkFall();
    for (const b of BLADES3) { const o = bladeBob(b); if (Math.abs(girl.x - o.x) < 13 && Math.abs(girl.y - 10 - o.y) < 15) hurtGirl(1, girl.x + (girl.x < o.x ? 20 : -20), girl.y); }
    if (S3.bossDead) { S3.deadT += dt; if (S3.deadT > 2.5 && !S3.stairs) { S3.stairs = true; MAP[24][22] = 'U'; dirty = true; SFX.craft(); for (let k = 0; k < 30; k++) burst(22.5 * TS, 24.5 * TS, '#ffd27a', 1); } }
    if (S3.stairs && Math.abs(girl.x - 22.5 * TS) < 14 && Math.abs(girl.y - 24.8 * TS) < 14) { mode = 'next'; fade = 0; }
  };
}

window.startStage3 = function () {
  STAGE = 3; MAP = buildStage3(); MW = MAP[0].length; MH = MAP.length; stage3Hooks();
  ground = null; dirty = true; scanLights(); scanTrays(); S.trays = {}; S.propHit = {}; S.kegs = {};
  enemies.length = 0; pickups.length = 0; bolts.length = 0; bombs.length = 0; rings.length = 0; fires.length = 0; S3.knives.length = 0;
  for (const [x, y] of [[5, 35], [8, 33], [13, 25], [10, 17], [18, 15], [28, 17], [33, 16], [45, 10], [53, 15], [36, 30], [44, 31]]) enemies.push(makeRat(x * TS, y * TS));
  enemies.push(makeWar(6.5 * TS, 15.6 * TS, 'right'), makeWar(20.5 * TS, 19.6 * TS, 'left'), makeWar(46.5 * TS, 9.6 * TS, 'down'), makeWar(55.5 * TS, 18.6 * TS, 'left'));
  for (const [x, y] of [[16, 15], [37, 17], [50, 12], [40, 30]]) enemies.push(makeKeeper(x, y));
  enemies.push(makeTBoss());
  enemies.push(makeKnight(50 * TS, 15 * TS));
  for (const [x, y] of [[6, 33], [13, 26], [9, 15], [33, 17], [52, 9], [38, 30]]) enemies.push(makeBat(x * TS, y * TS));
  for (const [x, y] of [[20, 16], [45, 18], [35, 29]]) enemies.push(makeBeetle(x * TS, y * TS));
  for (const [x, y] of [[30, 16], [56, 14], [44, 30]]) enemies.push(makeWyvern(x * TS, y * TS));
  for (const [x, y] of [[8, 35], [18, 19], [55, 10], [32, 31]]) enemies.push(makeSpider(x * TS, y * TS));
  enemies.push(makeBrute(12 * TS, 14 * TS), makeBrute(57 * TS, 18 * TS));
  S3.ct = 0; S3.stop = 0; S3.stopper = null; S3.stopCd = 3; S3.desat = 0; S3.cp = [4.5, 33];
  girl.x = 5.5 * TS; girl.y = 34.6 * TS; S3.safe = [girl.x, girl.y]; girl.dir = 'right'; girl.kx = girl.ky = 0; girl.hp = girl.maxHp;
  if (bird.st !== 'broken') bird.st = 'shoulder';
  S.checkpoint = 'bench'; S.bossLock = false; cam.x = 0; cam.y = 0; mode = 'intro'; fade = 1;
};
