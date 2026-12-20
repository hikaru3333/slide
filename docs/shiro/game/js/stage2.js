// 夜明けの城 — ステージ2「地下水路」
// 水門の輪で水路の水を流す／止める。水路1を流れる水が水車を回し、水車が跳ね橋を降ろす。
// 敵：放水番兵（据え付けの水鉄砲）。ボス：大ポンプ（左右の圧力弁を壊すと炉心が露出）。
'use strict';
const S2 = { g1: true, g2: true, g3: true, lv1: 1, lv2: 1, lv3: 1, wheelA: 0, bridge: 1, sluiceCd: 0, bossOn: false, bossDead: false, stairs: false, deadT: 0, cp: [5.5, 3.6], shots: [], wake: 0 };

function buildStage2() {
  const W = 48, H = 58, m = Array.from({ length: H }, () => Array(W).fill('#'));
  const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y][x] = c; };
  fill(1, 1, 30, 1, 'w'); fill(1, 2, 30, 6, '.');          // 北岸
  fill(1, 7, 30, 8, '1');                                   // 水路1（東へ流れる）
  fill(1, 9, 30, 23, '.');                                  // 南の広間
  fill(31, 1, 32, 1, 'w'); fill(31, 2, 32, 44, '2');        // 水路2（南へ流れ、貯水池の東を下る）
  fill(1, 24, 30, 24, 'w'); m[24][14] = m[24][15] = '.'; fill(1, 25, 30, 44, '.'); // 貯水池
  fill(1, 33, 30, 34, '3');                                 // 水路3（貯水池を東西に横切る）
  for (const x of [4, 10, 20, 26]) m[24][x] = 'T'; for (const x of [7, 17, 23]) m[24][x] = 'M';
  for (const [x, y] of [[8, 28], [20, 29], [12, 39], [18, 41], [27, 37]]) m[y][x] = 'P';
  for (const [x, y] of [[3, 27], [28, 26], [4, 43], [15, 37], [29, 43]]) m[y][x] = 'k';
  for (const [x, y] of [[13, 26], [24, 31], [7, 37], [22, 43], [2, 40]]) m[y][x] = 'c';
  for (const [x, y] of [[29, 30], [9, 43], [25, 27]]) m[y][x] = 'o';
  fill(33, 1, 46, 1, 'w'); fill(33, 2, 46, 9, '.');         // 東の岸
  fill(34, 10, 46, 11, 'v'); fill(39, 10, 40, 11, 'b');     // 落とし穴と跳ね橋
  fill(34, 12, 46, 23, '.');                                // ボスの間
  fill(26, 7, 27, 8, 'O');                                  // 水車
  for (const x of [4, 10, 16, 22, 28, 36, 43]) m[1][x] = 'T';
  for (const x of [2, 7, 13, 19, 25, 34, 40, 45]) if (m[1][x] === 'w') m[1][x] = 'M';
  m[9][15] = 'q'; m[51][25] = 'j'; m[32][5] = 'y';
  // v10：貯水池の下に地下貯水槽。大蟹を倒すまで、水門Bの前は鉄格子
  m[45][14] = m[45][15] = '.'; fill(4, 46, 28, 46, 'w'); m[46][14] = m[46][15] = '.'; fill(4, 47, 28, 56, '.'); fill(21, 47, 21, 56, 'Z');
  for (const x of [6, 11, 18, 24]) m[46][x] = 'T'; for (const [x, y] of [[8, 50], [16, 50], [8, 54], [16, 54]]) m[y][x] = 'P';
  for (const [x, y] of [[5, 48], [27, 55], [19, 56]]) m[y][x] = 'k'; for (const [x, y] of [[27, 48], [5, 56]]) m[y][x] = 'c';           // 水門A・水門B（貯水池の南）・水門C
  m[2][5] = 'W'; m[2][36] = 'W'; m[25][22] = 'W';                            // 作業台
  for (const [x, y] of [[12, 3], [20, 5], [3, 12], [25, 18], [18, 22], [44, 3], [9, 11]]) m[y][x] = 'k';
  for (const [x, y] of [[8, 4], [28, 20], [14, 16], [23, 10], [42, 7]]) m[y][x] = 'c';
  for (const [x, y] of [[10, 22], [29, 12], [2, 5], [35, 8]]) m[y][x] = 'o';
  m[13][12] = 't'; m[4][38] = 't';
  m[16][36] = 'P'; m[16][44] = 'P'; m[20][38] = 'P'; m[20][42] = 'P';
  return m;
}

// ---- 地形のきまり ----
HOOK.solid = (c, tx, ty) => {
  if (STAGE !== 2) return undefined;
  if (c === '1') return S2.lv1 > .3;
  if (c === '2') return S2.lv2 > .3;
  if (c === '3') return S2.lv3 > .3;
  if (c === 'y') return true;
  if (c === 'O' || c === 'v' || c === 'q' || c === 'j') return true;
  if (c === 'b') return S2.bridge < .9;
  if (c === 'U') return false;
  return undefined;
};
HOOK.sight = (c) => { if (STAGE !== 2) return undefined; if ('123Ovbqjy'.includes(c)) return false; return undefined; };
HOOK.loot = { '8,4': 'w:blunder', '28,20': 'w:crossbow2', '27,48': 'card', '5,56': 'goldgear' };

// ---- 地面の描画（タイルの上書き）----
const WET = { bed: '#1e2a2e', bedL: '#2a3a3e', mud: '#3a3226', mudD: '#2a2418', mudL: '#5a4a32' };
function stoneFloor(gg, x, y) { const i = ATLAS.tiles['floor' + (x * 7 + y * 13) % 6]; gg.drawImage(IMG.tiles, (i % 8) * TS, (i / 8 | 0) * TS, TS, TS, x * TS, y * TS, TS, TS); }
const LV2 = c => c === '2' ? S2.lv2 : c === '3' ? S2.lv3 : S2.lv1;
HOOK.tile = (gg, x, y, c) => {
  if (STAGE !== 2) return false;
  const X = x * TS, Y = y * TS;
  if (c === '1' || c === '2' || c === '3' || c === 'O') {
    const dry = LV2(c) < .3;
    gg.fillStyle = dry ? WET.mud : WET.bed; gg.fillRect(X, Y, TS, TS);
    const r = (x * 31 + y * 17) % 7;
    gg.fillStyle = dry ? WET.mudD : WET.bedL; for (let k = 0; k < 6; k++) gg.fillRect(X + (r * 5 + k * 11) % 30, Y + (k * 7 + r * 3) % 30, 3, 2);
    if (dry) { gg.fillStyle = WET.mudL; gg.fillRect(X + (r * 4) % 24, Y + 10 + r, 6, 1); gg.fillStyle = 'rgba(80,120,140,.5)'; gg.fillRect(X + 6 + r, Y + 20, 7, 3); }
    // 岸のふち
    gg.fillStyle = '#4a5468'; const up = at(x, y - 1), dn = at(x, y + 1);
    if (!'123O'.includes(up)) gg.fillRect(X, Y, TS, 3); if (!'123O'.includes(dn)) gg.fillRect(X, Y + TS - 2, TS, 2);
    return true;
  }
  if (c === 'v' || c === 'b') {
    gg.fillStyle = '#030306'; gg.fillRect(X, Y, TS, TS);
    if (at(x, y - 1) !== 'v' && at(x, y - 1) !== 'b') { gg.fillStyle = '#2a3040'; gg.fillRect(X, Y, TS, 6); gg.fillStyle = '#151820'; gg.fillRect(X, Y + 6, TS, 6); }
    return true;
  }
  if (c === 'U') { stoneFloor(gg, x, y); for (let k = 0; k < 5; k++) { gg.fillStyle = k % 2 ? '#2a3040' : '#3e4658'; gg.fillRect(X + 2, Y + 2 + k * 6, 28, 6); } gg.fillStyle = 'rgba(255,200,120,.25)'; gg.fillRect(X + 2, Y + 2, 28, 6); return true; }
  if ('qjky'.includes(c)) { stoneFloor(gg, x, y); return true; }
  return false;
};
HOOK.groundAfter = (gg) => { if (STAGE !== 2) return; gg.fillStyle = 'rgba(20,70,70,.14)'; gg.fillRect(0, 0, MW * TS, MH * TS); };

// ---- 動く水・水車・跳ね橋 ----
HOOK.drawUnder = (ox, oy) => {
  if (STAGE !== 2) return;
  const x0 = Math.max(0, ox / TS | 0), y0 = Math.max(0, oy / TS | 0);
  for (let y = y0; y < Math.min(MH, y0 + VHT + 2); y++) for (let x = x0; x < Math.min(MW, x0 + VWT + 2); x++) {
    const c = at(x, y); if (!'123O'.includes(c)) continue;
    const lv = LV2(c); if (lv <= .02) continue;
    const X = x * TS, Y = y * TS, flowX = c !== '2';
    g.globalAlpha = .9 * lv; g.fillStyle = '#1f5a78'; g.fillRect(X, Y, TS, TS); g.globalAlpha = .9 * lv;
    const sp = time * 40;
    for (let k = 0; k < 3; k++) {
      const o = ((sp + k * 11 + x * 7 + y * 5) % 32);
      g.fillStyle = k ? '#3f8eb0' : '#9fd8ec';
      if (flowX) g.fillRect(X + o, Y + 6 + k * 9 + ((x + k) % 2) * 2, 6, 1); else g.fillRect(X + 6 + k * 9, Y + o, 1, 6);
    }
    g.globalAlpha = 1;
  }
  // 跳ね橋：水車が回っている間だけ降りる
  for (const [bx, by] of [[39, 10], [40, 10], [39, 11], [40, 11]]) {
    const X = bx * TS, Y = by * TS, k = S2.bridge;
    if (k > .05) { g.fillStyle = '#5a3a22'; g.fillRect(X, Y + (1 - k) * 10, TS, TS * k); g.fillStyle = '#7c5232'; for (let i = 0; i < 4; i++) g.fillRect(X, Y + (1 - k) * 10 + i * 8 * k, TS, 2); }
  }
  if (S2.bridge < .95) { g.fillStyle = '#5a3a22'; g.fillRect(39 * TS, 9 * TS + 20, 64, 12 * (1 - S2.bridge)); }
  g.strokeStyle = '#8a94a8'; g.lineWidth = 1; g.beginPath(); g.moveTo(39 * TS + 2, 9 * TS + 2); g.lineTo(39 * TS + 2, 10 * TS + 2 + S2.bridge * 50); g.moveTo(41 * TS - 2, 9 * TS + 2); g.lineTo(41 * TS - 2, 10 * TS + 2 + S2.bridge * 50); g.stroke();
};
function drawWheel() {
  const cx = 27 * TS, cy = 8 * TS, R = 30, a = S2.wheelA;
  g.fillStyle = '#3a2414'; g.fillRect(cx - 4, cy - 40, 8, 40);
  g.strokeStyle = '#5a3a22'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  g.lineWidth = 3; for (let k = 0; k < 8; k++) { const t = a + k * Math.PI / 4; g.strokeStyle = '#7c5232'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(t) * R, cy + Math.sin(t) * R); g.stroke(); g.fillStyle = '#7c5232'; g.fillRect(cx + Math.cos(t) * (R + 2) - 4, cy + Math.sin(t) * (R + 2) - 4, 8, 8); }
  g.fillStyle = '#a8752e'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
  // 水車から跳ね橋へ：軸の歯車と鎖（壁づたい）
  g.fillStyle = '#a8752e'; g.beginPath(); g.arc(cx, cy - 44, 7, 0, 7); g.fill(); g.fillStyle = '#3a2414'; g.beginPath(); g.arc(cx, cy - 44, 3, 0, 7); g.fill();
}
function drawSluice(x, y, open) {
  const X = x * TS + 16, Y = y * TS + 20;
  g.fillStyle = '#3e4658'; g.fillRect(X - 10, Y - 4, 20, 14); g.fillStyle = '#5a6478'; g.fillRect(X - 10, Y - 4, 20, 3);
  g.fillStyle = '#2a3040'; g.fillRect(X - 2, Y - 22, 4, 20);
  const a = open ? time * 0 + 0.4 : 0;
  g.strokeStyle = open ? '#6fb6d0' : '#a8752e'; g.lineWidth = 3; g.beginPath(); g.arc(X, Y - 22, 10, 0, 7); g.stroke();
  g.lineWidth = 2; for (let k = 0; k < 4; k++) { const t = (x * 3 + (open ? 1 : 0) * .8) + k * Math.PI / 2 + S2.sluiceSpin * (open ? 1 : -1); g.beginPath(); g.moveTo(X, Y - 22); g.lineTo(X + Math.cos(t) * 10, Y - 22 + Math.sin(t) * 10); g.stroke(); }
  g.fillStyle = open ? '#6fb6d0' : '#8a94a8'; g.fillRect(X - 2, Y - 24, 4, 4);
}
S2.sluiceSpin = 0;
HOOK.objs = (objs) => {
  if (STAGE !== 2) return;
  objs.push({ y: 8 * TS + 34, d: drawWheel });
  objs.push({ y: 9 * TS + 30, d: () => drawSluice(15, 9, S2.g1) });
  objs.push({ y: 51 * TS + 30, d: () => drawSluice(25, 51, S2.g2) });
  objs.push({ y: 32 * TS + 30, d: () => drawSluice(5, 32, S2.g3) });
  for (const s of S2.shots) objs.push({ y: s.y + 16, d: () => { g.fillStyle = '#9fd8ec'; g.fillRect(s.x - 2, s.y - 2, 5, 5); g.fillStyle = '#e8f8ff'; g.fillRect(s.x - 1, s.y - 1, 2, 2); g.fillStyle = 'rgba(159,216,236,.5)'; g.fillRect(s.x - s.vx * .03 - 1, s.y - s.vy * .03 - 1, 3, 3); } });
  for (const [x, y] of [[34.5, 12.5], [45.5, 12.5], [34.5, 22.8], [45.5, 22.8]]) objs.push({ y: y * TS + 4, d: () => { g.fillStyle = '#2a3040'; g.fillRect(x * TS - 3, y * TS - 26, 6, 28); g.fillStyle = '#ffb060'; g.fillRect(x * TS - 4, y * TS - 32, 8, 6); } });
};

// ---- 光 ----
HOOK.lights = (L) => {
  if (STAGE !== 2) return;
  for (const [x, y] of [[34.5, 12.5], [45.5, 12.5], [34.5, 22.8], [45.5, 22.8]]) L.push({ x: x * TS, y: y * TS - 20, r: 120 });
  for (const s of S2.shots) L.push({ x: s.x, y: s.y, r: 10 });
  for (const n of enemies) { if (n.kind === 'pump' && n.hp > 0) L.push({ x: n.x, y: n.y - 20, r: 30 }); if (n.kind === 'pboss') L.push({ x: n.x, y: n.y - 40, r: n.hp > 0 ? 120 : 60 }); }
};
HOOK.glow = (G) => {
  if (STAGE !== 2) return;
  for (const [x, y] of [[34.5, 12.5], [45.5, 12.5], [34.5, 22.8], [45.5, 22.8]]) G.push({ x: x * TS, y: y * TS - 26, r: 110, c: 'rgba(255,170,90,.24)' });
  for (const n of enemies) { if (n.kind === 'pump' && n.hp > 0 && n.st === 'charge') G.push({ x: n.x, y: n.y - 18, r: 26, c: 'rgba(120,210,240,.5)' }); if (n.kind === 'pboss' && n.hp > 0) G.push({ x: n.x, y: n.y - 44, r: 70, c: allValvesDown() ? 'rgba(255,110,40,.35)' : 'rgba(120,200,230,.18)' }); }
  if (S2.stairs) G.push({ x: 40.5 * TS, y: 13.5 * TS, r: 60, c: 'rgba(255,220,150,.3)' });
};

// ---- 調べる・鳥 ----
function toggleSluice(which) {
  if (S2.sluiceCd > 0) return; S2.sluiceCd = 1.2;
  if (which === 'A') S2.g1 = !S2.g1; else if (which === 'B') S2.g2 = !S2.g2; else S2.g3 = !S2.g3;
  SFX.lever(); setTimeout(() => SFX.gate(), 200); shake = 3;
}
HOOK.interact = (L, P) => {
  L.push({ p: P(5.5, 3.2), act: () => { S2.cp = [5.5, 3.6]; workbench(); }, bench: true });
  L.push({ p: P(36.5, 3.2), act: () => { S2.cp = [36.5, 3.6]; workbench(); }, bench: true });
  L.push({ p: P(15.5, 10.3), act: () => toggleSluice('A') });
  L.push({ p: P(25.5, 52.3), act: () => toggleSluice('B') });
  L.push({ p: P(5.5, 31.6), act: () => toggleSluice('C') });
  L.push({ p: P(22.5, 26.2), act: () => { S2.cp = [22.5, 26.7]; workbench(); }, bench: true });
};
HOOK.birdTargets = () => S2.sluiceCd > 0 ? [] : [{ x: 15.5 * TS, y: 9.4 * TS, act: () => toggleSluice('A') }, { x: 25.5 * TS, y: 51.4 * TS, act: () => toggleSluice('B') }, { x: 5.5 * TS, y: 32.4 * TS, act: () => toggleSluice('C') }];

// ---- 敵：放水番兵 ----
function makePump(x, y) { return { kind: 'pump', x: x * TS, y: y * TS, hp: 9, maxHp: 9, st: 'idle', t: Math.random(), cd: 1 + Math.random(), flash: 0, stun: 0, vx: 0, vy: 0, face: 1, fired: 0 }; }
function fireShot(x, y, ang, sp = 170) { S2.shots.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 2.2 }); }
HOOK.hitbox = {
  pump: n => ({ x: n.x, y: n.y - 22, r: 14 }),
  valve: n => ({ x: n.x, y: n.y - 10, r: 13 }),
  pboss: n => ({ x: n.x, y: n.y - 48, r: 22 }),
};
HOOK.enemy = {
  pump(n, dt, dx, dy, dist) {
    const ty = girl.y - 18 - (n.y - 22), tx = girl.x - n.x, d = Math.hypot(tx, ty);
    n.face = tx >= 0 ? 1 : -1;
    const sees = d < 240 && los(n.x, n.y - 22, girl.x, girl.y - 18);
    if (n.st === 'idle') { n.cd -= dt; if (n.cd <= 0 && sees) { n.st = 'charge'; n.t = 0; SFX.hiss(); n.aim = Math.atan2(ty, tx); } }
    else if (n.st === 'charge') { n.aim = Math.atan2(ty, tx); if (n.t > .65) { n.st = 'fire'; n.t = 0; n.fired = 0; } }
    else if (n.st === 'fire') { if (n.t > n.fired * .14 && n.fired < 3) { fireShot(n.x + n.face * 14, n.y - 22, n.aim + (n.fired - 1) * .08); n.fired++; noise(.08, .04, 1500); } if (n.fired >= 3) { n.st = 'idle'; n.cd = 1.6 + Math.random() * .6; } }
  },
  valve(n) { const b = enemies.find(e => e.kind === 'pboss'); if (b) { n.x = b.x + n.side * 46; n.y = b.y - 6; } },
  pboss(n, dt, dx, dy, dist) { updatePBoss(n, dt); },
};
HOOK.drawEnemy = {
  pump(n) {
    const f = n.hp <= 0 ? 2 : n.st === 'charge' && (n.t * 10 | 0) % 2 ? 1 : 0;
    g.save(); if (n.face < 0) { g.translate(Math.round(n.x) * 2, 0); g.scale(-1, 1); }
    flashDraw(() => g.drawImage(IMG.pump, f * 32, 0, 32, 44, Math.round(n.x - 16), Math.round(n.y - 42), 32, 44), n.flash > 0); g.restore();
    if (n.st === 'charge' && n.hp > 0) { g.strokeStyle = `rgba(120,210,240,${.25 + .4 * (n.t / .65)})`; g.lineWidth = 1; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(n.x + n.face * 14, n.y - 22); g.lineTo(n.x + n.face * 14 + Math.cos(n.aim) * 120, n.y - 22 + Math.sin(n.aim) * 120); g.stroke(); g.setLineDash([]); }
    if (n.stun > 0 && n.hp > 0) stars(n.x, n.y - 48);
  },
  valve(n) {
    const X = n.x, Y = n.y; g.fillStyle = '#2a3040'; g.fillRect(X - 6, Y - 6, 12, 10);
    if (n.hp > 0) { flashDraw(() => { g.strokeStyle = '#c0392b'; g.lineWidth = 3; g.beginPath(); g.arc(X, Y - 12, 10, 0, 7); g.stroke(); g.lineWidth = 2; for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + time * .5; g.beginPath(); g.moveTo(X, Y - 12); g.lineTo(X + Math.cos(t) * 10, Y - 12 + Math.sin(t) * 10); g.stroke(); } g.fillStyle = '#e8eef8'; g.fillRect(X - 3, Y - 26, 6, 5); g.fillStyle = '#c0392b'; g.fillRect(X - 1, Y - 25, 2, 3); }, n.flash > 0); if (Math.random() < .08) steam(X, Y - 22); }
    else { g.strokeStyle = '#4a3030'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y - 10, 8, .3, 2.6); g.stroke(); if (Math.random() < .2) steam(X, Y - 14); }
  },
  pboss(n) { drawPBoss(n); },
};
HOOK.armor = {
  pboss: (n, kind) => allValvesDown() ? { mul: n.vuln > 0 ? 1.5 : 1, armored: false } : { mul: 0, armored: true },
};
HOOK.defeat = {
  pump(n) { SFX.wound(); n.st = 'down'; drop('nail', n.x - 10, n.y + 6, 2); drop('gear', n.x + 10, n.y + 6, 1); if (Math.random() < .12) drop('core', n.x, n.y + 12, 1); },
  valve(n) { SFX.boom(); shake = 6; for (let k = 0; k < 20; k++) steam(n.x, n.y - 16); if (allValvesDown()) { const b = enemies.find(e => e.kind === 'pboss'); if (b) { b.vuln = 2.5; b.st = 'idle'; b.cd = 1.5; SFX.alert(); } } },
  pboss(n) { SFX.boom(); shake = 10; S2.bossDead = true; S2.deadT = 0; },
};
const allValvesDown = () => !enemies.some(e => e.kind === 'valve' && e.hp > 0);

// ---- ボス：大ポンプ ----
function makePBoss() { return { kind: 'pboss', x: 40.5 * TS, y: 18.6 * TS, hp: 660, maxHp: 660, st: 'sleep', t: 0, cd: 2, flash: 0, stun: 0, vx: 0, vy: 0, vuln: 0, sweep: null, ringAt: null, hose: 0 }; }
function makeValve(side) { return { kind: 'valve', side, x: 40.5 * TS + side * 46, y: 18.6 * TS - 6, hp: 100, maxHp: 100, st: 'on', t: 0, flash: 0, stun: 0, vx: 0, vy: 0 }; }
function updatePBoss(n, dt) {
  n.vuln = Math.max(0, n.vuln - dt); n.hose += dt;
  if (n.st === 'sleep') { if (girl.y > 12.4 * TS && girl.x > 33.5 * TS) { n.st = 'wake'; n.t = 0; S2.bossOn = true; SFX.hiss(); } return; }
  if (n.st === 'wake') { if (Math.random() < .5) steam(n.x + (Math.random() - .5) * 60, n.y - 70); if (n.t > 1.5) { n.st = 'idle'; n.t = 0; } return; }
  const p2 = allValvesDown(), gx = girl.x, gy = girl.y - 16, nx = n.x + 0, ny = n.y - 60, dist = Math.hypot(gx - n.x, girl.y - n.y);
  // 体当たり
  if (dist < 30 && mode === 'play') hurtGirl(1, n.x, n.y);
  if (n.st === 'idle') {
    n.cd -= dt;
    // 歩いて間合いを詰める（重いので遅い）
    if (dist > 70) { const sp = (p2 ? 40 : 28) * dt; move(n, (girl.x - n.x) / dist * sp, (girl.y - n.y) / dist * sp, 22); n.walk = (n.walk || 0) + dt; }
    if (n.cd <= 0) {
      const r = Math.random();
      if (r < (p2 ? .3 : .25) && dist > 90) { n.st = 'dashprep'; n.t = 0; n.dd = [(girl.x - n.x) / dist, (girl.y - n.y) / dist]; SFX.alert(); }
      else if (r < (p2 ? .42 : .38)) { n.st = 'geyser'; n.t = 0; const pts = [[girl.x, girl.y]]; for (let k = 0; k < (p2 ? 6 : 4); k++) { const a = Math.random() * 6.28, rr = 40 + Math.random() * 60; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 32, .9, 1); }
      else if (r < (p2 ? .55 : .48)) { n.st = 'spinjet'; n.t = 0; n.fired = 0; SFX.hiss(); }
      else if (p2 && r < .7) { n.st = 'burst'; n.t = 0; rings.push({ x: n.x, y: n.y, r: 92, t: 0, dur: 1.0, warn: true }); SFX.hiss(); }
      else if (dist < 150 && r < .65) { n.st = 'slam'; n.t = 0; n.ringAt = [girl.x, girl.y]; rings.push({ x: girl.x, y: girl.y, r: 44, t: 0, dur: p2 ? .65 : .85, warn: true }); SFX.hiss(); }
      else { n.st = 'aim'; n.t = 0; n.sweep = Math.atan2(gy - ny, gx - nx); SFX.hiss(); }
    }
  } else if (n.st === 'dashprep') {
    if (n.t > (p2 ? .55 : .75)) { n.st = 'dash'; n.t = 0; SFX.stomp(); }
  } else if (n.st === 'dash') {
    const sp = (p2 ? 270 : 230) * dt, hit = move(n, n.dd[0] * sp, n.dd[1] * sp, 22);
    if (Math.random() < .5) steam(n.x, n.y - 10);
    if (hit || n.t > 1.0) { n.st = 'idle'; n.cd = 1.2; if (hit) { SFX.slam(); shake = 9; n.stun = 1.3; n.vuln = 1.6; for (let k = 0; k < 20; k++) sparks(n.x + n.dd[0] * 30, n.y - 20, '#9fd8ec', 1); } }
  } else if (n.st === 'aim') {
    if (n.t > .7) { n.st = 'jet'; n.t = 0; n.fired = 0; n.dir = Math.random() < .5 ? 1 : -1; }
  } else if (n.st === 'jet') {
    const count = p2 ? 14 : 10, dur = 1.0;
    while (n.fired < count && n.t > n.fired * dur / count) { const a = n.sweep + n.dir * (-.35 + .7 * n.fired / (count - 1)); fireShot(nx, ny, a, p2 ? 210 : 180); n.fired++; noise(.05, .03, 1500); }
    if (n.t > dur) { n.st = 'idle'; n.cd = p2 ? 1.3 : 2.0; }
  } else if (n.st === 'slam') {
    if (n.t > (p2 ? .65 : .85)) { SFX.slam(); shake = 8; rings.push({ x: n.ringAt[0], y: n.ringAt[1], r: 44, t: 0, dur: .35, wave: true }); for (let k = 0; k < 14; k++) sparks(n.ringAt[0], n.ringAt[1], '#9fd8ec', 1); if (Math.hypot(girl.x - n.ringAt[0], girl.y - n.ringAt[1]) < 44) hurtGirl(1, n.ringAt[0], n.ringAt[1]); n.st = 'idle'; n.cd = p2 ? 1.1 : 1.8; if (p2) n.vuln = Math.max(n.vuln, 1); }
  } else if (n.st === 'geyser') { if (n.t > 1.1) { n.st = 'idle'; n.cd = 1.2; }
  } else if (n.st === 'spinjet') { // 4方向の放水を回しながら撃つ
    const N = p2 ? 40 : 28; while (n.fired < N && n.t > .4 + n.fired * .07) { for (let q = 0; q < 4; q++) fireShot(n.x, n.y - 50, n.fired * .19 + q * Math.PI / 2, 140); n.fired++; }
    if (n.t > .5 + N * .07) { n.st = 'idle'; n.cd = 1.4; n.vuln = 1.2; }
  } else if (n.st === 'burst') {
    if (n.t > 1.0) { SFX.boom(); shake = 8; for (let k = 0; k < 40; k++) steam(n.x + (Math.random() - .5) * 160, n.y - 10 + (Math.random() - .5) * 80); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 92) hurtGirl(1, n.x, n.y); n.vuln = 1.8; n.st = 'idle'; n.cd = 1.8; for (let k = 0; k < 2; k++) if (enemies.filter(e => e.kind === 'rat' && e.hp > 0).length < 4) { const rr = makeRat(n.x + (k ? 50 : -50), n.y + 30); rr.st = 'chase'; enemies.push(rr); } }
  }
}
function drawPBoss(n) {
  if (n.st === 'dashprep') { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * Math.sin(n.t * 30) ** 2})`; g.lineWidth = 10; g.beginPath(); g.moveTo(n.x, n.y - 6); g.lineTo(n.x + n.dd[0] * 400, n.y - 6 + n.dd[1] * 400); g.stroke(); }
  const X = n.x, Y = n.y, dead = n.hp <= 0, p2 = allValvesDown(), fl = n.flash > 0;
  const body = () => {
    // 台座とタンク
    g.fillStyle = '#20262e'; g.fillRect(X - 52, Y - 8, 104, 12);
    g.fillStyle = '#3a4a56'; g.fillRect(X - 40, Y - 84, 80, 78); g.fillStyle = '#4e6270'; g.fillRect(X - 40, Y - 84, 24, 78); g.fillStyle = '#2a3640'; g.fillRect(X + 22, Y - 84, 18, 78);
    g.fillStyle = '#4e6270'; g.beginPath(); g.ellipse(X, Y - 84, 40, 12, 0, 0, 7); g.fill(); g.fillStyle = '#2a3640'; g.beginPath(); g.ellipse(X, Y - 84, 30, 8, 0, 0, 7); g.fill();
    for (const yy of [-70, -40, -14]) { g.fillStyle = '#a8752e'; g.fillRect(X - 40, Y + yy, 80, 3); }
    // 煙突
    g.fillStyle = '#2a3640'; g.fillRect(X + 14, Y - 112, 12, 30); g.fillStyle = '#4e6270'; g.fillRect(X + 12, Y - 114, 16, 4);
    // 炉心（弁が生きている間は鉄格子で守られている）
    g.fillStyle = '#140c0c'; g.fillRect(X - 16, Y - 64, 32, 30);
    g.fillStyle = dead ? '#3a2020' : p2 ? (n.vuln > 0 ? '#ffd27a' : '#ff7a3c') : '#5ab0d0'; g.fillRect(X - 13, Y - 61, 26, 24);
    if (!p2) { g.fillStyle = '#5a6478'; for (let k = 0; k < 5; k++) g.fillRect(X - 14 + k * 7, Y - 64, 2, 30); g.fillRect(X - 16, Y - 52, 32, 2); }
    // 筒先（ホース）
    const aim = n.sweep ?? 1.6, sw = n.st === 'jet' ? aim + n.dir * (-.35 + .7 * Math.min(1, n.t / 1.0)) : aim;
    g.strokeStyle = '#2a3640'; g.lineWidth = 7; g.beginPath(); g.moveTo(X, Y - 60); g.quadraticCurveTo(X + Math.cos(sw) * 20 + Math.sin(n.hose * 2) * 6, Y - 70, X + Math.cos(sw) * 30, Y - 60 + Math.sin(sw) * 30); g.stroke();
    g.fillStyle = '#a8752e'; g.fillRect(X + Math.cos(sw) * 30 - 4, Y - 64 + Math.sin(sw) * 30, 8, 8);
  };
  flashDraw(body, fl);
  if (n.vuln > 0 && !dead) { g.strokeStyle = `rgba(255,220,120,${.5 + .5 * Math.sin(time * 20)})`; g.lineWidth = 2; g.strokeRect(X - 17.5, Y - 65.5, 35, 32); }
  if (n.st === 'aim') { g.strokeStyle = 'rgba(120,210,240,.5)'; g.setLineDash([4, 4]); g.lineWidth = 1; for (const o of [-.35, .35]) { g.beginPath(); g.moveTo(X, Y - 60); g.lineTo(X + Math.cos(n.sweep + o) * 200, Y - 60 + Math.sin(n.sweep + o) * 200); g.stroke(); } g.setLineDash([]); }
  if (n.stun > 0 && !dead) stars(X, Y - 120);
  if (Math.random() < (dead ? .3 : .06)) steam(X + 20, Y - 116);
}
HOOK.hud = () => {
  if (STAGE !== 2) return;
  const b = enemies.find(n => n.kind === 'pboss');
  if (b && S2.bossOn && b.hp > 0) {
    const vs = enemies.filter(e => e.kind === 'valve'), tot = b.maxHp + vs.reduce((a, v) => a + v.maxHp, 0), cur = Math.max(0, b.hp) + vs.reduce((a, v) => a + Math.max(0, v.hp), 0);
    bossBar += (cur / tot - bossBar) * .2;
    g.fillStyle = 'rgba(10,10,18,.75)'; g.fillRect(VW / 2 - 102, 10, 204, 8); g.fillStyle = '#2a6a86'; g.fillRect(VW / 2 - 100, 12, 200 * Math.max(0, bossBar), 4); g.fillStyle = '#e8b85a'; g.fillRect(VW / 2 - 104, 9, 3, 10); g.fillRect(VW / 2 + 101, 9, 3, 10);
    vs.forEach((v, i) => { g.fillStyle = v.hp > 0 ? '#c0392b' : '#3a2a2a'; g.fillRect(VW / 2 - 12 + i * 16, 22, 8, 8); });
  }
};

// ---- 毎フレーム ----
HOOK.update = (dt) => {
  if (STAGE !== 2) return;
  S2.sluiceCd = Math.max(0, S2.sluiceCd - dt);
  const o1 = S2.lv1 > .3, o2 = S2.lv2 > .3, o3 = S2.lv3 > .3, mv = (v, t) => v + Math.sign(t - v) * Math.min(Math.abs(t - v), dt * .9);
  S2.lv1 = mv(S2.lv1, S2.g1 ? 1 : 0); S2.lv2 = mv(S2.lv2, S2.g2 ? 1 : 0); S2.lv3 = mv(S2.lv3, S2.g3 ? 1 : 0);
  if (o1 !== S2.lv1 > .3 || o2 !== S2.lv2 > .3 || o3 !== S2.lv3 > .3) { dirty = true; pushOutOfWater(); }
  S2.wheelA += dt * 2.2 * S2.lv1;
  const tb = S2.lv1 > .5 ? 1 : 0; S2.bridge += Math.sign(tb - S2.bridge) * Math.min(Math.abs(tb - S2.bridge), dt * .6);
  S2.sluiceSpin += dt * 3 * (S2.sluiceCd > 0 ? 1 : 0);
  // 敵の水の弾
  for (let i = S2.shots.length - 1; i >= 0; i--) {
    const s = S2.shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    let gone = s.life <= 0 || blocksSight(s.x / TS | 0, (s.y + 14) / TS | 0);
    if (!gone && mode === 'play' && Math.hypot(girl.x - s.x, girl.y - 16 - s.y) < 9) { hurtGirl(1, s.x - s.vx * .1, s.y - s.vy * .1); gone = true; }
    if (gone) { for (let k = 0; k < 4; k++) sparks(s.x, s.y, '#9fd8ec', 1); S2.shots.splice(i, 1); }
  }
  // ボスを倒したら、上へ続く階段が現れる
  if (S2.bossDead) { S2.deadT += dt; if (S2.deadT > 2 && !S2.stairs) { S2.stairs = true; MAP[13][40] = 'U'; dirty = true; SFX.craft(); for (let k = 0; k < 30; k++) burst(40.5 * TS, 13.5 * TS, '#ffd27a', 1); } }
  if (S2.stairs && mode === 'play' && Math.abs(girl.x - 40.5 * TS) < 14 && Math.abs(girl.y - 13.8 * TS) < 14) { mode = 'next'; fade = 0; }
};
// 水を流したとき、水路の中にいたら岸へ押し出す
function pushOutOfWater() {
  if (!solidAt(girl.x / TS | 0, girl.y / TS | 0)) return;
  for (let r = 1; r < 6; r++) for (const [dx, dy] of [[0, -r], [0, r], [-r, 0], [r, 0]]) { const tx = (girl.x / TS | 0) + dx, ty = (girl.y / TS | 0) + dy; if (!solidAt(tx, ty)) { girl.x = tx * TS + 16; girl.y = ty * TS + 20; return; } }
}

// ---- 倒れたとき ----
HOOK.respawn = () => {
  girl.x = S2.cp[0] * TS; girl.y = S2.cp[1] * TS; girl.maxHp = maxHp(); girl.hp = girl.maxHp; girl.inv = 1.5; girl.dir = 'down'; girl.kx = girl.ky = 0;
  if (bird.st !== 'broken') { bird.st = 'shoulder'; bird.cd = 0; }
  if (window.resetMids) resetMids();
  if (!S2.bossDead) { for (let i = enemies.length - 1; i >= 0; i--) if (['pboss', 'valve'].includes(enemies[i].kind)) enemies.splice(i, 1); enemies.push(makePBoss(), makeValve(-1), makeValve(1)); S2.bossOn = false; }
  S2.shots.length = 0; bolts.length = 0; rings.length = 0; bombs.length = 0; dirty = true;
  mode = 'intro'; fade = 1;
};

// ---- ステージ2を始める ----
window.startStage2 = function () {
  STAGE = 2; MAP = buildStage2(); MW = MAP[0].length; MH = MAP.length;
  ground = null; dirty = true; scanLights(); scanTrays(); S.trays = {}; S.propHit = {}; S.kegs = {};
  enemies.length = 0; pickups.length = 0; bolts.length = 0; bombs.length = 0; rings.length = 0; fires.length = 0; S2.shots.length = 0;
  for (const [x, y] of [[10, 14], [22, 12.5], [16, 21], [6, 27], [18, 30], [10, 41], [24, 39], [14, 43], [28, 29]]) enemies.push(makeRat(x * TS, y * TS));
  for (const [x, y] of [[21, 15.5], [8, 16.5], [43, 6.5], [27, 12], [11, 29.5], [10, 38.5], [22, 37.5], [28, 41.5], [3, 36.5]]) enemies.push(makePump(x, y));
  enemies.push(makeWar(6.5 * TS, 18.6 * TS, 'down'), makeWar(16.5 * TS, 27.6 * TS, 'down'), makeWar(20.5 * TS, 40.6 * TS, 'left'), makeWar(38.5 * TS, 4.6 * TS, 'down'));
  enemies.push(makePBoss(), makeValve(-1), makeValve(1));
  enemies.push(makeCrab(12 * TS, 52 * TS));
  for (const [x, y] of [[12, 12], [24, 18], [9, 30], [22, 41], [10, 49]]) enemies.push(makeBat(x * TS, y * TS));
  for (const [x, y] of [[17, 4], [27, 27], [6, 42]]) enemies.push(makeBeetle(x * TS, y * TS));
  for (const [x, y] of [[40, 5], [16, 39]]) enemies.push(makeWyvern(x * TS, y * TS));
  for (const [x, y] of [[4, 25], [26, 30], [12, 36], [26, 50], [6, 52]]) enemies.push(makeSpider(x * TS, y * TS));
  enemies.push(makeBrute(23 * TS, 43 * TS), makeBrute(14 * TS, 18 * TS));
  drop('goldgear', 31.9 * TS, 16.6 * TS, 1); // 水路2の底に沈んでいる
  drop('core', 31.6 * TS, 38.6 * TS, 1);
  girl.x = 3.5 * TS; girl.y = 3.6 * TS; girl.dir = 'down'; girl.kx = girl.ky = 0; girl.hp = girl.maxHp;
  if (bird.st !== 'broken') bird.st = 'shoulder';
  S.checkpoint = 'bench'; S2.cp = [5.5, 3.6]; S.bossLock = false;
  cam.x = 0; cam.y = 0; mode = 'intro'; fade = 1;
};
