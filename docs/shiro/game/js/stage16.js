// 夜明けの城 — ステージ16「鏡の回廊」
// 壁一面に鏡が並ぶ長い回廊。灯台のような光の筒が、まっすぐ光の帯を放っている。
// 仕掛け：
//   回る鏡 … 叩く（または E）と「／」→「＼」→「よける（光が素通り）」と向きが変わる。光の帯を曲げる
//   光の帯 … 当たると痛い（雑魚には効く。映し身は光で消える）。光の受け石に当てると、北の扉が開く
//   鏡は弾も跳ね返す（少女の弾も、敵の弾も）
// 中ボス：水晶の騎士（前の盾は少女の弾を跳ね返す。後ろと横は弱い。ゆっくりしか振り向けない）
// ボス：鏡の魔女人形（5つの場所を渡り歩く。次に出る場所はきらめきで分かる。
//        部屋の光の帯を鏡で曲げて当てると、まぶしさで落ちる＝弱い）
'use strict';
const S16 = { mir: {}, lit: false, open: false, beam: [], abeam: [], hurtT: 0 };
// 光の筒：[x, y, dx, dy]
const EMIT16 = [[9, 25, 1, 0], [45, 11, 1, 0]];
const SENSOR16 = [38, 23], DOOR16 = [[37, 20], [38, 20], [39, 20]];
const ARENA16 = [44, 2, 61, 20], SPOTS16 = [[49, 5], [49, 17], [55, 5], [55, 17], [59, 11]];
// 鏡の最初の向き（'/' '\\' か '-'＝よけている）
const MIRRORS16 = { '22,25': '/', '22,30': '/', '38,30': '\\', '30,30': '-', '49,11': '/', '55,11': '\\' };
function build16() {
  const m = blankMap(64, 46);
  // 南の入口
  room(m, 24, 36, 39, 44); m[37][25] = 'W'; for (const x of [28, 35]) m[36][x] = 'T';
  // 鏡の回廊（東西に長い）
  room(m, 8, 22, 55, 33); for (const x of [14, 26, 44, 52]) m[22][x] = 'T'; m[23][12] = 'W';
  m[SENSOR16[1]][SENSOR16[0]] = '@';
  // 北の扉（光で開く）と、水晶の騎士の広間（中ボス）
  room(m, 8, 2, 40, 17); for (const x of [12, 20, 28, 36]) m[2][x] = 'T';
  for (const [x, y] of [[14, 6], [14, 13], [33, 6], [33, 13]]) m[y][x] = '{';
  fillM(m, 37, 18, 39, 22, '.'); for (const [x, y] of DOOR16) m[y][x] = '!';
  // 魔女の鏡の間（ボス）
  fillM(m, 41, 8, 42, 10, '.'); fillM(m, 43, 8, 43, 10, 'Z');
  room(m, 44, 2, 61, 20); for (const x of [48, 54, 58]) m[2][x] = 'T';
  for (const [x, y] of [[47, 3], [61, 3], [47, 19], [61, 19], [52, 9], [52, 13]]) m[y][x] = '{';
  // 西の物置（隠し部屋の前）
  room(m, 2, 30, 6, 44); fillM(m, 7, 31, 7, 32, '.');
  // 通り道（部屋を描いたあと）
  fillM(m, 30, 34, 32, 36, '.');
  for (const [k] of Object.entries(MIRRORS16)) { const [x, y] = k.split(',').map(Number); m[y][x] = '^'; }
  m[EMIT16[0][1]][EMIT16[0][0] - 1] = '#'; m[EMIT16[0][1]][EMIT16[0][0]] = 'e'; m[EMIT16[1][1]][EMIT16[1][0]] = 'e';
  for (const [x, y] of [[38, 43], [54, 32], [9, 3], [3, 43], [60, 19]]) m[y][x] = 'c';
  for (const [x, y] of [[24, 43], [8, 33], [55, 23], [40, 3], [2, 31]]) m[y][x] = 'o';
  return m;
}
// '^' は鏡の台（向きは S16.mir）。'e' は光の筒、'@' は受け石、'!' は扉、'{' は大きな姿見
const s16solid = c => c === '^' || c === 'e' || c === '@' || c === '{' ? true : c === '!' ? !S16.open : undefined;
const s16sight = c => c === '^' || c === 'e' || c === '@' ? false : c === '{' ? true : c === '!' ? !S16.open : undefined;
function s16tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  const floor = () => { gg.fillStyle = (x + y) % 2 ? '#26283a' : '#2a2c40'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(180,200,255,.06)'; gg.fillRect(X, Y, TS, 2); gg.fillStyle = 'rgba(0,0,0,.2)'; gg.fillRect(X, Y + TS - 2, TS, 2); if ((x * 3 + y * 7) % 13 === 0) { gg.fillStyle = 'rgba(200,220,255,.12)'; gg.fillRect(X + 8, Y + 8, 2, 2); } };
  if (c === '.' || c === '^' || c === 'e' || c === '@' || c === '!') { floor(); return true; }
  if (c === 'w') { // 鏡の壁：銀の枠に、ぼんやり映る青
    gg.fillStyle = '#3a3a4a'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#6a7a9a'; gg.fillRect(X + 3, Y + 3, TS - 6, TS - 7); const sh = ((x * 7) % 5) / 5; gg.fillStyle = `rgba(200,220,255,${.2 + sh * .2})`; gg.fillRect(X + 6, Y + 5, 3, TS - 12); gg.fillRect(X + 11, Y + 5, 1, TS - 14);
    gg.fillStyle = '#c8ccd8'; gg.fillRect(X, Y, TS, 2); gg.fillRect(X, Y + TS - 4, TS, 4); return true; }
  if (c === '{') { floor(); return true; } // 姿見は objs で描く
  return false;
}
// ---- 光の帯：光の筒から、鏡で曲がりながら進む ----
const mirAt16 = (x, y) => S16.mir[x + ',' + y];
function traceBeam16(e) {
  let [x, y, dx, dy] = e, out = [], guard = 0; const sx = x, sy = y;
  while (guard++ < 120) { x += dx; y += dy; const c = at(x, y);
    if (c === '^') { const m = mirAt16(x, y); if (m === '/') { const t = dx; dx = -dy; dy = -t; } else if (m === '\\') { const t = dx; dx = dy; dy = t; } out.push([x, y, 1]); continue; }
    if (c === '@') { out.push([x, y, 2]); break; }
    if (solidAt(x, y) && c !== '^') { out.push([x, y, 0]); break; } out.push([x, y, 0]); }
  return { sx, sy, pts: out };
}
function rotMirror16(x, y) { const k = x + ',' + y, cur = S16.mir[k]; S16.mir[k] = cur === '/' ? '\\' : cur === '\\' ? '-' : '/'; tone(900, 1300, .1, 'triangle', .04); for (let i = 0; i < 6; i++) sparks(TC(x), TC(y) - 20, '#e8f4ff', 1); S16.rotT = S16.rotT || {}; S16.rotT[k] = time; }
// 光の帯の道のり（ピクセルの折れ線）
function beamPoly16(B) { const P = [[TC(B.sx), TC(B.sy) - 18]]; for (const [x, y, k] of B.pts) if (k) P.push([TC(x), TC(y) - 18]); const L = B.pts[B.pts.length - 1]; if (L && !L[2]) P.push([TC(L[0]) - 0, TC(L[1]) - 18]); return P; }
const segHit16 = (P, px, py, r) => { for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L2)); if (Math.hypot(ax + vx * t - px, ay + vy * t - py) < r) return true; } return false; };

// 次に魔女が出る場所へ光の帯を届けるには、ボス部屋の鏡をどの向きにすればよいか（いちばん少ない手数の組み合わせ）
function hint16(k) {
  const keys = Object.keys(S16.mir).filter(q => { const [x, y] = q.split(',').map(Number); return inRect(TC(x), TC(y), ARENA16); }), save = keys.map(q => S16.mir[q]), [sx, sy] = SPOTS16[k];
  let best = null; const ST = ['/', '\\', '-'];
  for (let c = 0; c < Math.pow(3, keys.length); c++) { let v = c, ch = 0; keys.forEach((q, i) => { S16.mir[q] = ST[v % 3]; v = v / 3 | 0; if (S16.mir[q] !== save[i]) ch++; });
    if (segHit16(beamPoly16(traceBeam16(EMIT16[1])), TC(sx), TC(sy) - 40, 40) && (!best || ch < best.ch)) best = { ch, set: keys.map(q => [q, S16.mir[q]]) }; }
  keys.forEach((q, i) => { S16.mir[q] = save[i]; }); return best ? best.set : [];
}

// ================= 雑魚：映し身 =================
// 少女の鏡写し。軸（現れた所）をはさんで、少女と反対側へ動く。同じ高さに並ぶと撃ってくる。光に当たると消える
window.makeMirrorling = (x, y) => mk('mirrorling', x, y, 40, { ax: x, fl: 0 });
FOES.mirrorling = {
  kb: 80, fade: 1, hit: n => ({ x: n.x, y: n.y - 16, r: 10 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.cd -= dt; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'idle') { if (seesGirl(n, 220)) { n.st = 'copy'; n.cd = 1; tone(1400, 700, .3, 'sine', .03); } return; }
    const tx = 2 * n.ax - girl.x, ty = girl.y, ex = tx - n.x, ey = ty - n.y, e = Math.hypot(ex, ey); if (e > 4) move(n, ex / e * Math.min(e * 3, 95) * dt, ey / e * Math.min(e * 3, 95) * dt, 8);
    if (Math.abs(dy) < 18 && n.cd <= 0 && d < 300) { n.cd = 1.3; const a = Math.atan2(girl.y - n.y, girl.x - n.x); fshot(n.x, n.y - 18, Math.cos(a) * 200, Math.sin(a) * 200, { col: '#a8d8ff', r: 4 }); tone(1100, 900, .08, 'triangle', .03); }
  },
  draw(n) { const x = n.x, y = n.y, dead = n.hp <= 0; if (dead) return; const a = .55 + .15 * Math.sin(time * 6 + x);
    g.save(); g.globalAlpha = a; flashDraw(() => { // 少女に似た、青く透けた姿
      g.fillStyle = '#5a7aba'; g.beginPath(); g.moveTo(x - 8, y - 2); g.lineTo(x + 8, y - 2); g.lineTo(x + 5, y - 18); g.lineTo(x - 5, y - 18); g.closePath(); g.fill();
      g.fillStyle = '#7a9ada'; g.beginPath(); g.arc(x, y - 22, 7, 0, 7); g.fill(); g.fillStyle = '#c8d8ff'; g.fillRect(x - 3 + n.face * 2, y - 23, 5, 4); g.fillStyle = '#1a2a4a'; g.fillRect(x - 1 + n.face * 3, y - 22, 1, 2);
      g.strokeStyle = 'rgba(220,240,255,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 6, y - 16); g.lineTo(x - 2, y - 8); g.stroke(); }, n.flash > 0); g.restore();
    g.fillStyle = 'rgba(160,200,255,.2)'; g.beginPath(); g.ellipse(x, y, 8, 3, 0, 0, 7); g.fill(); },
  defeat(n) { n.st = 'dead'; tone(1600, 400, .3, 'sine', .04); lootMats(n, 4, 12); cardDrop(n, .07); for (let k = 0; k < 14; k++) parts.push({ x: n.x, y: n.y - 16, vx: (Math.random() - .5) * 100, vy: -Math.random() * 80, life: .8, col: k % 2 ? '#c8e0ff' : '#ffffff', g: 80 }); },
};
// ================= 雑魚：灯の番兵 =================
// 台の上で回る灯。ときどき光の刃でなぎ払う。閉じている間は硬い
window.makeLampbot = (x, y) => mk('lampbot', x, y, 50, { a: 0, open: 0 });
FOES.lampbot = {
  kb: 0, fade: 1, hit: n => ({ x: n.x, y: n.y - 22, r: 12 }),
  armor: n => n.open < .5 ? { mul: .3, armored: true } : { mul: 1.2, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.a += dt * (n.st === 'sweep' ? 0 : 1.2);
    if (n.st === 'idle') { n.open = Math.max(0, n.open - dt); if (seesGirl(n, 240)) { n.cd -= dt; if (n.cd <= 0) { n.st = 'open'; n.t = 0; } } return; }
    if (n.st === 'open') { n.open = Math.min(1, n.t * 2); if (n.t > .6) { n.st = 'sweep'; n.t = 0; sweepBeam(n.x, n.y - 26, 200, Math.atan2(dy, dx) - .7, 1, 1.4, 1); tone(600, 1200, .4, 'sawtooth', .03); } }
    else if (n.st === 'sweep') { if (n.t > 1.6) { n.st = 'idle'; n.cd = 2.2 + Math.random(); } }
  },
  draw(n) { const x = n.x, y = n.y, dead = n.hp <= 0, o = n.open || 0; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 12, 4, 0, 0, 7); g.fill();
    flashDraw(() => { g.fillStyle = '#4a4a5a'; g.fillRect(x - 9, y - 14, 18, 14); g.fillStyle = '#6a6a7a'; g.fillRect(x - 11, y - 16, 22, 4); if (dead) return;
      g.fillStyle = '#c8ccd8'; g.beginPath(); g.arc(x, y - 24, 9, 0, 7); g.fill(); g.fillStyle = '#3a3a4a'; for (let k = 0; k < 4; k++) { const a = n.a + k * Math.PI / 2, op = .3 + o * .9; g.beginPath(); g.moveTo(x, y - 24); g.arc(x, y - 24, 9, a, a + Math.PI / 2 - op); g.closePath(); g.fill(); }
      g.fillStyle = o > .3 ? '#fff4c0' : '#8a8a6a'; g.beginPath(); g.arc(x, y - 24, 3 + o * 2, 0, 7); g.fill(); }, n.flash > 0); },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 5, 12); cardDrop(n, .07); for (let k = 0; k < 8; k++) sparks(n.x, n.y - 24, '#fff4c0', 1); },
};

// ================= 中ボス：水晶の騎士 =================
window.makePrismknight = (x, y) => mk('prismknight', x, y, 30000, { st: 'sleep', fa: Math.PI / 2 });
const front16 = n => { const a = Math.atan2(girl.y - n.y, girl.x - n.x); let da = a - n.fa; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.abs(da) < 1.05; };
FOES.prismknight = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [12, ['mirrorling', 'mirrorling']], [9, ['mirrorling', 'lampbot']]] },
  hit: n => ({ x: n.x, y: n.y - 36, r: 22 }),
  armor: n => front16(n) ? { mul: .15, armored: true } : { mul: 1.8, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'walk'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3;
    // ゆっくり振り向く（盾が前）
    if (n.st !== 'lunge') { const ta = Math.atan2(dy, dx); let da = ta - n.fa; da = Math.atan2(Math.sin(da), Math.cos(da)); n.fa += Math.max(-1, Math.min(1, da)) * (p >= 3 ? 1.6 : 1.1) * dt; } n.face = Math.cos(n.fa) >= 0 ? 1 : -1;
    // 盾：前から来た少女の弾を跳ね返す
    for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i], sx = n.x + Math.cos(n.fa) * 22, sy = n.y - 30 + Math.sin(n.fa) * 14; if (Math.hypot(b.x - sx, b.y - sy) < 24 && (b.vx * Math.cos(n.fa) + b.vy * Math.sin(n.fa)) < 0 && b.kind !== 'jet') { bolts.splice(i, 1); const a = Math.atan2(girl.y - 16 - sy, girl.x - sx); fshot(sx, sy, Math.cos(a) * 210, Math.sin(a) * 210, { col: '#c8f0ff', r: 4 }); tone(1600, 1200, .06, 'triangle', .03); } }
    if (n.st === 'walk') { if (d > 90) move(n, dx / d * 42 * dt, dy / d * 42 * dt, 20); n.cd -= dt;
      if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = r < .3 ? 'lunge' : r < .6 ? 'shards' : r < .85 ? 'prism' : 'pillars'; if (n.st === 'lunge') { n.dd = [Math.cos(n.fa), Math.sin(n.fa)]; lineShot(n.x, n.y - 20, n.fa, 300, .6, 2); } } }
    // 突き：まっすぐ踏み込む。止まったあとは背中ががら空き（振り向きが遅い）
    else if (n.st === 'lunge') { if (n.t > .6 && n.t < 1.1) { move(n, n.dd[0] * 520 * dt, n.dd[1] * 520 * dt, 20); if (d < 36) hurtGirl(2, n.x, n.y); } if (n.t > 1.9) { n.st = 'walk'; n.cd = .6; } }
    else if (n.st === 'shards') { const N = 5 + p * 2; if (n.t > .5 && !n.did) { n.did = 1; for (let k = 0; k < N; k++) { const a = n.fa + (k - (N - 1) / 2) * .17; fshot(n.x, n.y - 36, Math.cos(a) * 170, Math.sin(a) * 170, { col: '#c8f0ff', r: 4 }); } tone(1400, 900, .2, 'triangle', .04); } if (n.t > 1) { n.st = 'walk'; n.cd = .7; } }
    // 虹の刃：三本の光の線が広がって走る
    else if (n.st === 'prism') { if (!n.did) { n.did = 1; const a0 = Math.atan2(dy, dx); for (const o of p >= 2 ? [-.5, -.25, 0, .25, .5] : [-.35, 0, .35]) lineShot(n.x, n.y - 30, a0 + o, 340, .8, 1); } if (n.t > 1.4) { n.st = 'walk'; n.cd = .7; } }
    else if (n.st === 'pillars') { if (!n.did) { n.did = 1; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 2 + p * 2; k++) { const a = Math.random() * 6.28, rr = 40 + Math.random() * 130; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 24, .9, 1, '#c8f0ff'); } if (n.t > 1.4) { n.st = 'walk'; n.cd = .6; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 24, 8, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#a8d8f0' : '#e8f8ff'; g.beginPath(); g.moveTo(x - 24 + k * 8, y - 2); g.lineTo(x - 20 + k * 8, y - 14 - (k % 3) * 4); g.lineTo(x - 16 + k * 8, y - 2); g.fill(); } return; }
      const step = n.st === 'walk' ? Math.sin(n.t * 6) * 2 : 0;
      for (const s2 of [-1, 1]) { g.fillStyle = '#7aa8c8'; g.fillRect(x + s2 * 8 - 5 + step * s2, y - 20, 10, 20); }
      g.fillStyle = '#a8d8f0'; g.beginPath(); g.moveTo(x - 16, y - 54); g.lineTo(x + 16, y - 54); g.lineTo(x + 12, y - 20); g.lineTo(x - 12, y - 20); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(x - 10, y - 52); g.lineTo(x - 4, y - 52); g.lineTo(x - 8, y - 24); g.closePath(); g.fill();
      g.fillStyle = '#c8e8ff'; g.beginPath(); g.moveTo(x, y - 78); g.lineTo(x + 11, y - 64); g.lineTo(x, y - 54); g.lineTo(x - 11, y - 64); g.closePath(); g.fill(); g.fillStyle = '#ff5ab0'; g.fillRect(x - 6 + n.face * 2, y - 66, 4, 2); g.fillRect(x + 2 + n.face * 2, y - 66, 4, 2);
      // 盾：前に構えた大きな水晶の板
      const sx = x + Math.cos(n.fa) * 22, sy = y - 30 + Math.sin(n.fa) * 14; g.save(); g.translate(sx, sy); g.rotate(n.fa); g.fillStyle = 'rgba(200,240,255,.85)'; g.beginPath(); g.moveTo(0, -20); g.lineTo(6, -12); g.lineTo(6, 12); g.lineTo(0, 20); g.lineTo(-4, 12); g.lineTo(-4, -12); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(0, -14, 2, 22); g.restore();
      if (n.st === 'lunge' && n.t < .6) { g.fillStyle = 'rgba(255,90,176,.6)'; g.beginPath(); g.arc(x, y - 36, 30 * (1 - n.t), 0, 7); g.fill(); }
    }, n.flash > 0);
  },
  defeat(n) { midDefeat(n, 'prism_10'); },
};

// ================= ボス：鏡の魔女人形 =================
window.makeMirrorwitch = (x, y) => mk('mirrorwitch', x, y, 85000, { st: 'sleep', combo: 0, spot: 4, next: -1, dz: 0, dzCd: 0, fade: 1 });
FOES.mirrorwitch = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[13, ['mirrorling', 'mirrorling']], [11, ['mirrorling', 'mirrorling', 'lampbot']], [9, ['mirrorling', 'mirrorling', 'mirrorling']]] },
  hit: n => ({ x: n.x, y: n.y - 46, r: n.st === 'gone' ? 0 : 24 }),
  armor: n => n.st === 'dazzle' ? { mul: 2.3, armored: false } : n.st === 'gone' || n.st === 'fadeout' ? { mul: 0, armored: true } : { mul: .8, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.dzCd = Math.max(0, n.dzCd - dt);
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 4; k++) tone(1200 - k * 200, 600, .4, 'sine', .05, k * .2); } return; }
    if (n.st === 'wake') { if (n.t > 1.6) { n.st = 'idle'; n.cd = .6; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    // 光の帯に当たると、まぶしさで落ちる（同じことは6秒に一度まで）
    if (n.st !== 'dazzle' && n.st !== 'gone' && n.dzCd <= 0 && S16.abeam.length && segHit16(S16.abeam, n.x, n.y - 46, 40)) { n.st = 'dazzle'; n.t = 0; n.dzCd = 6; _damage(n, n.maxHp * .03, n.x, n.y - 46, 'heavy'); SFX.slam(); shake = 6; for (let k = 0; k < 20; k++) sparks(n.x, n.y - 46, '#fff8c0', 1); }
    if (n.st === 'dazzle') { if (n.t > 3.2) { n.st = 'fadeout'; n.t = 0; } return; }
    if (n.st === 'idle') { n.cd -= dt; if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; const r = Math.random();
        n.st = n.combo % 3 === 0 ? 'fadeout' : r < .3 ? 'shards' : r < .55 ? 'beams' : r < .8 ? 'ring' : p >= 2 ? 'kaleido' : 'shards'; } }
    // 消えて、次の場所へ（次に出る場所は、少し前からきらめく）
    else if (n.st === 'fadeout') { if (n.t > .5) { n.st = 'gone'; n.t = 0; let k = n.spot; while (k === n.spot) k = Math.random() * SPOTS16.length | 0; n.next = k; n.hint = hint16(k); } }
    else if (n.st === 'gone') { if (n.t > (p >= 3 ? 1.8 : p >= 2 ? 2.2 : 2.6)) { n.spot = n.next; n.next = -1; n.x = TC(SPOTS16[n.spot][0]); n.y = TC(SPOTS16[n.spot][1]) + 6; n.st = 'idle'; n.cd = .4; tone(800, 1600, .2, 'sine', .04); } }
    // 鏡のかけら：扇に
    else if (n.st === 'shards') { const N = 7 + p * 2; if (n.t > .5 && n.did < 1 + (p >= 2)) { const k2 = n.did++; n.t = .2; const a = Math.atan2(girl.y - 16 - (n.y - 46), girl.x - n.x); for (let k = 0; k < N; k++) { const o = (k - (N - 1) / 2) * .13 + k2 * .065; fshot(n.x, n.y - 46, Math.cos(a + o) * 170, Math.sin(a + o) * 170, { col: '#e8f4ff', r: 4 }); } tone(1500, 1000, .15, 'triangle', .04); } if (n.did >= 1 + (p >= 2) && n.t > .7) { n.st = 'idle'; n.cd = .7; } }
    // 姿見から姿見へ走る光の線
    else if (n.st === 'beams') { if (!n.did) { n.did = 1; const A0 = ARENA16[0], M = [[A0 + 3, 3], [A0 + 17, 3], [A0 + 3, 19], [A0 + 17, 19]].map(([x, y]) => [TC(x), TC(y)]); for (let k = 0; k < 2 + p; k++) { const [ax, ay] = M[Math.random() * 4 | 0], a = Math.atan2(girl.y - ay, girl.x - ax); lineShot(ax, ay, a + (k ? (Math.random() - .5) * .4 : 0), 600, .8 + k * .2, 1); } } if (n.t > 1.6) { n.st = 'idle'; n.cd = .6; } }
    else if (n.st === 'ring') { if (n.t > .5 && !n.did) { n.did = 1; for (let k = 0; k < p; k++) later(k * .45, () => shockwave(n.x, n.y, 320, 150, 1)); } if (n.t > 1.4) { n.st = 'idle'; n.cd = .6; } }
    // 万華鏡（第2段階から）：うずまき
    else if (n.st === 'kaleido') { n.sp = (n.sp || 0) + dt; if (n.t > .4 && n.sp > .09) { n.sp = 0; for (let q = 0; q < 4; q++) { const a = n.t * 1.8 * (q % 2 ? -1 : 1) + q * 1.571; fshot(n.x, n.y - 46, Math.cos(a) * 130, Math.sin(a) * 130, { col: ['#ff9ad8', '#9fd8ff', '#fff06a', '#9fe08a'][q], r: 4 }); } } if (n.t > 3) { n.st = 'idle'; n.cd = .6; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0;
    if (n.next >= 0) { const [sx, sy] = SPOTS16[n.next]; for (let k = 0; k < 3; k++) { const a = time * 5 + k * 2.1; g.fillStyle = '#ffffff'; g.fillRect(TC(sx) + Math.cos(a) * 14, TC(sy) - 30 + Math.sin(a) * 20, 2, 2); } g.strokeStyle = `rgba(220,240,255,${.3 + .3 * Math.sin(time * 10)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(TC(sx), TC(sy) + 6, 18, 6, 0, 0, 7); g.stroke(); }
    if (n.st === 'gone') return;
    const al = n.st === 'fadeout' ? 1 - n.t / .5 : 1; g.save(); g.globalAlpha = Math.max(0, al);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 20, 6, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#6a6a8a'; g.fillRect(x - 20, y - 8, 40, 8); g.fillStyle = '#c8ccd8'; g.fillRect(x - 10, y - 14, 20, 6); return; }
      const fl = Math.sin(time * 2) * 3, Y = y - 10 + fl;
      // 裾：鏡のかけらを縫い付けたドレス
      g.fillStyle = '#3a3a6a'; g.beginPath(); g.moveTo(x - 22, Y); g.lineTo(x + 22, Y); g.lineTo(x + 10, Y - 40); g.lineTo(x - 10, Y - 40); g.closePath(); g.fill();
      for (let k = 0; k < 7; k++) { g.fillStyle = (time * 3 + k) % 3 < .3 ? '#ffffff' : '#a8c8f0'; g.fillRect(x - 16 + k * 5, Y - 8 - (k % 3) * 9, 3, 3); }
      g.fillStyle = '#e8e0f0'; g.beginPath(); g.arc(x, Y - 50, 10, 0, 7); g.fill(); g.fillStyle = '#2a2a4a'; g.fillRect(x - 12, Y - 60, 24, 6); g.fillRect(x - 13, Y - 56, 5, 16); g.fillRect(x + 8, Y - 56, 5, 16);
      g.fillStyle = n.st === 'dazzle' ? '#ffffff' : '#c060ff'; g.fillRect(x - 5, Y - 52, 3, 2); g.fillRect(x + 2, Y - 52, 3, 2);
      // 頭の上の鏡（手鏡の冠）
      g.fillStyle = '#c8a050'; g.beginPath(); g.ellipse(x, Y - 72, 9, 11, 0, 0, 7); g.fill(); g.fillStyle = '#d8e8ff'; g.beginPath(); g.ellipse(x, Y - 72, 6, 8, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 3, Y - 77, 2, 6);
      if (n.st === 'dazzle') { g.fillStyle = 'rgba(255,250,200,.35)'; g.beginPath(); g.arc(x, Y - 50, 30 + Math.sin(time * 20) * 4, 0, 7); g.fill(); }
    }, n.flash > 0); g.restore();
    if (n.st === 'dazzle' && !dead) stars(x, y - 96);
  },
  defeat(n) { bossDown(n); },
};

defineStage(16, {
  build: build16, start: [31, 41], cp: [26.5, 38.6], benches: [[25, 37, 26.5, 38.6], [12, 23, 13.5, 24.6]],
  loot: { '38,43': 'card', '54,32': 'w:prism_9', '9,3': 'card', '3,43': 'goldgear', '60,19': 'card' },
  spawn(E) {
    E(makeMirrorling, [[18, 28], [34, 27], [46, 29], [24, 10], [30, 6], [50, 27]]);
    E(makeLampbot, [[28, 32], [44, 23], [52, 31], [18, 4], [38, 15], [4, 36]]);
    E(makeBat, [[16, 30], [40, 31], [20, 14]]); E(makeSentry, [[48, 24]]);
  },
  mid: { make: makePrismknight, at: [24, 10] }, boss: { make: makeMirrorwitch, at: [59, 11] }, arena: ARENA16, needMid: true, stairs: [52, 3],
  lantern: 120, ambient: .35, tint: 'rgba(120,140,220,.06)',
  solid: s16solid, sight: s16sight, tile: s16tile,
  onStart() { S16.mir = Object.assign({}, MIRRORS16); S16.open = false; S16.rotT = {}; },
  onRespawn() { },
  update(dt) {
    // 光の帯：回廊と、ボスの部屋
    const B = traceBeam16(EMIT16[0]); S16.beam = beamPoly16(B); const last = B.pts[B.pts.length - 1];
    if (last && last[2] === 2 && !S16.open) { S16.open = true; dirty = true; if (typeof reachT !== 'undefined') reachT = -1; SFX.gate(); tone(600, 1200, .8, 'sine', .05); shake = 4; for (const [x, y] of DOOR16) for (let k = 0; k < 6; k++) sparks(TC(x), TC(y) - 10, '#fff4c0', 1); }
    S16.abeam = SK.bossOn && !SK.bossDead ? beamPoly16(traceBeam16(EMIT16[1])) : [];
    // 光に触れた者：少女は痛い、雑魚は焼ける、映し身は消える
    S16.hurtT -= dt;
    for (const P of [S16.beam, S16.abeam]) { if (P.length < 2) continue;
      if (mode === 'play' && S16.hurtT <= 0 && segHit16(P, girl.x, girl.y - 16, 10)) { hurtGirl(1, girl.x, girl.y - 30); S16.hurtT = 1; }
      for (const n of enemies) if (n.hp > 0 && n.st !== 'sleep' && !isBig(n) && segHit16(P, n.x, n.y - 16, 12) && !(n.envHit > time)) { n.envHit = time + .3; damage(n, n.maxHp * (n.kind === 'mirrorling' ? .6 : .12), n.x, n.y - 16, 'fire'); } }
    // 鏡は弾を跳ね返す（少女の弾も、敵の弾も）
    const bounce = (b, mine) => { const tx = (b.x + b.vx * dt) / TS | 0, ty = (b.y + b.vy * dt + 14) / TS | 0; if (at(tx, ty) !== '^') return;
      if (mine && inRect(TC(tx), TC(ty), ARENA16)) { if ((S16.rotT[tx + ',' + ty] || 0) < time - .25) rotMirror16(tx, ty); b.life = 0; return; } /* ボス部屋の鏡は、少女の弾で回せる */ const m = mirAt16(tx, ty); if (m === '-') return; if (b.mirT === tx + ',' + ty) return; b.mirT = tx + ',' + ty; const vx = b.vx, vy = b.vy; if (m === '/') { b.vx = -vy; b.vy = -vx; } else { b.vx = vy; b.vy = vx; } b.x = TC(tx); b.y = TC(ty) - 14; if (b.hits) b.hits.clear(); sparks(b.x, b.y, '#e8f4ff', 2); };
    for (const b of bolts) if (b.kind !== 'jet') bounce(b, true); for (const s of fshots) bounce(s, false);
    if (mode !== 'play') return;
    for (const k in S16.mir) { const [x, y] = k.split(',').map(Number); if ((S16.rotT[k] || 0) > time - .4) continue; if ((girl.atk > .03 && Math.hypot(girl.x - TC(x), girl.y - 16 - TC(y)) < 44) || bolts.some(b => b.kind === 'jet' && Math.hypot(b.x - TC(x), b.y + 14 - TC(y)) < 14)) rotMirror16(x, y); }
  },
  interact(L) { for (const k in S16.mir) { const [x, y] = k.split(',').map(Number); if ((S16.rotT[k] || 0) > time - .3) continue; if (Math.hypot(girl.x - TC(x), girl.y - TC(y) - 28) < 46) L.push({ p: [TC(x), TC(y) + 24], act: () => rotMirror16(x, y) }); } },
  objs(objs) {
    // 光の筒
    for (const [ex, ey, dx] of EMIT16) objs.push({ y: (ey + 1) * TS, d: () => { const X = TC(ex), Y = TC(ey); g.fillStyle = '#4a4a5a'; g.fillRect(X - 10, Y - 6, 20, 22); g.fillStyle = '#c8a050'; g.fillRect(X - 12, Y - 26, 24, 22); g.fillStyle = '#fff8d0'; g.beginPath(); g.arc(X + dx * 10, Y - 18, 7, 0, 7); g.fill(); } });
    // 受け石：光が当たると明るくなる
    objs.push({ y: (SENSOR16[1] + 1) * TS, d: () => { const X = TC(SENSOR16[0]), Y = TC(SENSOR16[1]); g.fillStyle = '#4a4a5a'; g.fillRect(X - 10, Y - 4, 20, 18); g.fillStyle = S16.open ? '#fff4c0' : '#6a6aa0'; g.beginPath(); g.moveTo(X, Y - 34); g.lineTo(X + 10, Y - 14); g.lineTo(X, Y - 2); g.lineTo(X - 10, Y - 14); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(X - 3, Y - 26, 2, 10); } });
    // 扉：光で開く（開くと消える）
    if (!S16.open) for (const [x, y] of DOOR16) objs.push({ y: (y + 1) * TS, d: () => { const X = x * TS, Y = y * TS; g.fillStyle = '#4a4a6a'; g.fillRect(X, Y - 24, TS, TS + 24); g.fillStyle = '#6a6a9a'; g.fillRect(X + 2, Y - 22, TS - 4, 4); g.fillStyle = '#c8ccd8'; g.fillRect(X + 14, Y - 14, 4, 30); g.fillStyle = '#8a8ab0'; g.beginPath(); g.arc(X + 16, Y - 2, 6, 0, 7); g.fill(); } });
    // 回る鏡：台と、向きのある鏡の板
    for (const k in S16.mir) { const [x, y] = k.split(',').map(Number), m = S16.mir[k]; objs.push({ y: (y + 1) * TS - 2, d: () => { const X = TC(x), Y = TC(y); g.fillStyle = '#3a3a4a'; g.fillRect(X - 8, Y + 4, 16, 10); g.fillStyle = '#5a5a6a'; g.fillRect(X - 2, Y - 14, 4, 18);
      const spin = (S16.rotT[k] || 0) > time - .2 ? (time - S16.rotT[k]) * 8 : 0; g.save(); g.translate(X, Y - 18); g.rotate((m === '/' ? -Math.PI / 4 : m === '\\' ? Math.PI / 4 : Math.PI / 2) - spin); g.fillStyle = '#c8a050'; g.fillRect(-15, -4, 30, 8); g.fillStyle = m === '-' ? '#5a6a8a' : '#d8e8ff'; g.fillRect(-13, -2, 26, 4); g.fillStyle = '#ffffff'; g.fillRect(-9, -2, 6, 1); g.restore(); } }); }
    // ヒント：魔女が次に出る場所へ光を届けるための鏡の向き（金色の影）
    const W = enemies.find(e => e.kind === 'mirrorwitch' && e.hp > 0 && e.next >= 0); if (W && W.hint) for (const [q, m] of W.hint) { if (S16.mir[q] === m) continue; const [x, y] = q.split(',').map(Number); objs.push({ y: 1e5 - 1, d: () => { const X = TC(x), Y = TC(y) - 18; g.save(); g.translate(X, Y); g.rotate(m === '/' ? -Math.PI / 4 : m === '\\' ? Math.PI / 4 : Math.PI / 2); g.strokeStyle = `rgba(255,210,122,${.5 + .4 * Math.sin(time * 10)})`; g.lineWidth = 2; g.strokeRect(-16, -5, 32, 10); g.restore(); } }); }
    // 大きな姿見
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === '{') objs.push({ y: (y + 1) * TS, d: () => { const X = x * TS, Y = y * TS; g.fillStyle = '#8a6a2a'; g.fillRect(X + 2, Y - 34, TS - 4, TS + 30); g.fillStyle = '#7a8aaa'; g.fillRect(X + 5, Y - 31, TS - 10, TS + 22); g.fillStyle = `rgba(220,235,255,${.3 + .15 * Math.sin(time + x)})`; g.fillRect(X + 8, Y - 28, 4, TS + 12); g.fillRect(X + 14, Y - 28, 2, TS + 4); g.fillStyle = '#c8a050'; g.fillRect(X + 12, Y - 38, 8, 5); } });
    // 光の帯（いちばん上に描く）
    for (const P of [S16.beam, S16.abeam]) if (P.length > 1) objs.push({ y: 1e5, d: () => { for (const [w, col] of [[9, 'rgba(255,240,180,.18)'], [5, 'rgba(255,248,210,.45)'], [2, 'rgba(255,255,255,.95)']]) { g.strokeStyle = col; g.lineWidth = w + Math.sin(time * 30) * .5; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (const [px, py] of P) g.lineTo(px, py); g.stroke(); } } });
  },
  lights(L) { for (const P of [S16.beam, S16.abeam]) for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], n = Math.max(1, Math.hypot(bx - ax, by - ay) / 90 | 0); for (let k = 0; k <= n; k++) L.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n + 18, r: 46 }); } },
  glow(G) { if (S16.open) G.push({ x: TC(SENSOR16[0]), y: TC(SENSOR16[1]) - 18, r: 26, c: 'rgba(255,244,192,.35)' }); },
});
