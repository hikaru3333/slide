// 夜明けの城 — ステージ14「温室」
// ガラス張りの大きな温室。床を水路が横切り、カラクリの植物が育っている。
// 仕掛け：
//   栄養液の栓 … 回すと栄養液が管を走り、水路の岸の苗に届く。豆の木のような太いつるが伸びて水路の上に橋ができる（16秒で枯れて沈む）
//   栄養液の溜まり … あちこちにこぼれた栄養液から、歩く植物（芽吹き）が湧いてくる
//   橋が沈むとき上にいると水に落ちる（岸に戻され、少し痛い）。上にいた雑魚は沈む
//   つる花 … 近づくと開いて種を撃つ。閉じている間は硬い
// 中ボス：大食いの捕虫花（首を伸ばして噛みつく。外すと頭が床に刺さって動けない＝弱い）
// ボス：温室の庭師カラクリ（大ばさみの突進・種の爆弾・ホースの水。
//        部屋の四隅の植木鉢の栓を回すと、巨大なつるが伸びて、近くにいる庭師をからめ取る）
'use strict';
const S14 = { bridge: {}, valve: {}, pot: {}, thorns: [], spray: [] };
// 水路の橋：栓 v（[x,y]）を回すと、tiles のマスがつるの橋になる
const BRIDGES14 = [
  { id: 'b1', valves: [[36, 29], [26, 29]], tiles: [[30, 31], [31, 31], [32, 31], [30, 32], [31, 32], [32, 32]] },
  { id: 'b2', valves: [[36, 41], [26, 41]], tiles: [[30, 40], [31, 40], [32, 40], [30, 41], [31, 41], [32, 41]] },
  { id: 'b3', valves: [[11, 25], [11, 21]], tiles: [[6, 23], [6, 24], [7, 23], [7, 24], [8, 23], [8, 24]] },
];
const ARENA14 = [28, 2, 61, 22], POTS14 = [[31, 5], [58, 5], [31, 19], [58, 19]];
function build14() {
  const m = blankMap(64, 46);
  // 南東の入口（苗の部屋）
  room(m, 49, 34, 61, 44); m[35][50] = 'W'; for (const x of [53, 58]) m[34][x] = 'T';
  for (const [x, y] of [[60, 43], [61, 43], [61, 42]]) m[y][x] = 'k';
  // 大温室：真ん中を南北に水路が通る
  room(m, 17, 26, 46, 44); for (const x of [20, 28, 36, 44]) m[26][x] = 'T';
  fillM(m, 30, 27, 32, 44, 'v');
  for (const [x, y] of [[22, 30], [25, 36], [40, 34], [43, 30], [21, 42], [44, 42]]) fillM(m, x, y, x + 1, y + 1, 'F');
  for (const b of BRIDGES14.slice(0, 2)) for (const [x, y] of b.valves) m[y][x] = 'Q';
  // 西の鉢植え小屋：北への道に細い水路
  room(m, 2, 20, 14, 44); for (const x of [5, 9]) m[20][x] = 'T';
  fillM(m, 2, 23, 14, 24, 'v'); m[25][11] = 'Q'; m[21][11] = 'Q'; m[43][3] = 'W';
  for (const [x, y] of [[4, 30], [10, 32], [4, 38], [11, 40]]) fillM(m, x, y, x + 1, y, 'F');
  // 北西の捕虫花の部屋（中ボス）
  room(m, 2, 2, 24, 18); for (const x of [6, 12, 18]) m[2][x] = 'T'; for (const [x, y] of [[4, 4], [21, 4], [4, 15], [21, 15]]) fillM(m, x, y, x + 1, y + 1, 'F');
  fillM(m, 25, 8, 26, 11, '.'); fillM(m, 27, 8, 27, 11, 'Z');
  // 庭師の大温室（ボス）
  room(m, 28, 2, 61, 22); for (const x of [36, 44, 52]) m[2][x] = 'T';
  for (const [x, y] of POTS14) { fillM(m, x - 1, y - 1, x, y, 'F'); }
  // 通り道（部屋を描いたあと）
  fillM(m, 47, 38, 48, 40, '.'); fillM(m, 15, 33, 16, 35, '.'); fillM(m, 7, 19, 8, 20, '.');
  for (const [x, y] of [[61, 35], [3, 21], [23, 17], [45, 27], [18, 43]]) m[y][x] = 'c';
  for (const [x, y] of [[49, 43], [17, 27], [13, 43], [24, 3], [46, 44]]) m[y][x] = 'o';
  return m;
}
const s14solid = c => c === 'v' || c === 'F' || c === 'Q' ? true : c === '=' ? false : undefined;
const s14sight = c => c === 'v' || c === '=' || c === 'Q' ? false : c === 'F' ? false : undefined;
function s14tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  const floor = () => { gg.fillStyle = (x + y) % 2 ? '#3e4a3a' : '#44503e'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(0,0,0,.18)'; gg.fillRect(X, Y + TS - 2, TS, 2); gg.fillRect(X + TS - 2, Y, 2, TS);
    if ((x * 7 + y * 3) % 9 === 0) { gg.fillStyle = 'rgba(120,180,80,.35)'; for (let k = 0; k < 5; k++) gg.fillRect(X + 4 + k * 5, Y + 24 - (k % 3) * 2, 2, 4 + (k % 3) * 2); } };
  if (c === '.') { floor(); return true; }
  if (c === 'w') { // ガラスの壁：鉄の枠と、外の夜空
    gg.fillStyle = '#1c2a34'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(140,200,230,.18)'; gg.fillRect(X + 2, Y + 2, TS - 4, TS - 6);
    gg.fillStyle = 'rgba(220,240,255,.25)'; gg.fillRect(X + 5, Y + 4, 2, 10); gg.fillRect(X + 8, Y + 4, 1, 6); gg.fillStyle = '#3a4a4a'; gg.fillRect(X, Y, TS, 2); gg.fillRect(X, Y + TS - 4, TS, 4); gg.fillRect(X + TS / 2 - 1, Y, 2, TS);
    if ((x * 13) % 7 === 0) { gg.fillStyle = '#efe6d2'; gg.fillRect(X + 22, Y + 8, 1, 1); } return true; }
  if (c === 'v') { // 水路：石のふちと、ゆれる水
    gg.fillStyle = '#1a3040'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#24465a'; gg.fillRect(X, Y + 6, TS, TS - 6);
    const L = at(x - 1, y), Rr = at(x + 1, y); gg.fillStyle = '#5a6a5a'; if (L !== 'v' && L !== '=') gg.fillRect(X, Y, 3, TS); if (Rr !== 'v' && Rr !== '=') gg.fillRect(X + TS - 3, Y, 3, TS); return true; }
  if (c === '=') { // つるの橋（下は水路）
    gg.fillStyle = '#24465a'; gg.fillRect(X, Y, TS, TS); return true; }
  if (c === 'F') { floor(); // 植木鉢：素焼きの大きな鉢と、カラクリの葉
    { const q = (x * 7 + y * 13) % 3, PT = (col, ...p) => { gg.fillStyle = col; gg.beginPath(); gg.moveTo(X + p[0], Y + p[1]); for (let i = 2; i < p.length; i += 2) gg.lineTo(X + p[i], Y + p[i + 1]); gg.closePath(); gg.fill(); };
      gg.fillStyle = 'rgba(0,0,0,.35)'; gg.beginPath(); gg.ellipse(X + 16, Y + 30, 14, 4, 0, 0, 7); gg.fill(); PT('#1e0e0a', 3, 12, 29, 12, 25, 32, 7, 32); PT('#a8552e', 5, 14, 27, 14, 24, 31, 8, 31); PT('#d07a48', 6, 15, 12, 15, 12, 31, 9, 31); PT('#7a3a20', 22, 15, 27, 15, 24, 31, 20, 31); gg.fillStyle = '#e8b070'; for (let k = 0; k < 5; k++) gg.fillRect(X + 9 + k * 3, Y + 21 + (k % 2) * 2, 2, 1);
      gg.fillStyle = '#1e0e0a'; gg.fillRect(X + 1, Y + 8, 30, 7); gg.fillStyle = '#b8603a'; gg.fillRect(X + 2, Y + 9, 28, 5); gg.fillStyle = '#e09a68'; gg.fillRect(X + 2, Y + 9, 28, 1); gg.fillStyle = '#2a180e'; gg.fillRect(X + 5, Y + 7, 22, 3);
      const lf = [[-.2, 11, 6], [.5, 13, 9], [1.1, 14, 14], [1.57, 15, 16], [2, 14, 20], [2.6, 13, 24], [3.3, 11, 27]]; for (const [dk, gr] of [[1, '#142c14'], [0, q === 1 ? '#5aa04a' : '#3f8a3c']]) for (const [a0, l, bx] of lf) { const ex = X + bx + Math.cos(a0) * -l * .8, ey = Y + 9 - Math.sin(a0) * l * .8; gg.strokeStyle = gr; gg.lineWidth = dk ? 5 : 3; gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(X + 16, Y + 8); gg.quadraticCurveTo(X + 16, Y + 1, X + 32 - (ex - X), Math.max(Y - 7, ey)); gg.stroke(); }
      gg.strokeStyle = '#a8e080'; gg.lineWidth = 1; gg.beginPath(); gg.moveTo(X + 16, Y + 6); gg.lineTo(X + 12, Y - 3); gg.moveTo(X + 17, Y + 6); gg.lineTo(X + 22, Y - 1); gg.stroke(); gg.fillStyle = ['#ff8ab0', '#ffd166', '#c8a050'][q]; for (const [fx, fy] of [[9, 1], [22, -2]]) { gg.beginPath(); gg.arc(X + fx, Y + fy, 2.4, 0, 7); gg.fill(); } gg.fillStyle = '#fff8d8'; gg.fillRect(X + 8, Y, 1, 1); gg.fillRect(X + 21, Y - 3, 1, 1); } return true; }
  if (c === 'Q') { floor(); return true; } // 栓は objs で描く
  return false;
}
// ---- 橋 ----
const bridgeOn14 = id => S14.bridge[id] > 0;
function growBridge14(b, vi = 0) {
  if (S14.valve[b.id] > 0 || bridgeOn14(b.id)) return; S14.valve[b.id] = 2; SFX.clank(); tone(300, 600, .4, 'triangle', .05);
  // 水が管を走って、少しして芽に届く
  const [vx, vy] = b.valves[vi], [tx, ty] = b.tiles[0]; S14.spray.push({ x0: TC(vx), y0: TC(vy), x1: TC(tx), y1: TC(ty), t: 0 });
  later(.6, () => { S14.bridge[b.id] = 16; for (const [x, y] of b.tiles) MAP[y][x] = '='; dirty = true; if (typeof reachT !== 'undefined') reachT = -1; noise(.4, .04, 900); for (const [x, y] of b.tiles) for (let k = 0; k < 3; k++) parts.push({ x: TC(x), y: TC(y), vx: (Math.random() - .5) * 40, vy: -30, life: .6, col: '#6ac04a', g: 40 }); });
}
function sinkBridge14(b) {
  for (const [x, y] of b.tiles) MAP[y][x] = 'v'; dirty = true; S14.bridge[b.id] = 0; if (typeof reachT !== 'undefined') reachT = -1; noise(.4, .05, 400);
  const onIt = e => { const tx = e.x / TS | 0, ty = (e.y - 4) / TS | 0; return b.tiles.some(([x, y]) => x === tx && y === ty); };
  if (mode === 'play' && onIt(girl)) { splash14(girl.x, girl.y); tone(500, 60, .9, 'sine', .06); SFX.hurt(); girl.inv = 0; girl.hp = 0; mode = 'fall'; fade = 0; } /* 足場が消えたら水路に落ちて即死 */
  for (const n of enemies) if (n.hp > 0 && !isBig(n) && onIt(n)) { splash14(n.x, n.y); _damage(n, n.maxHp * 2, n.x, n.y, 'heavy'); }
}
function outOfWater14(e) { const tx = e.x / TS | 0, ty = (e.y - 4) / TS | 0; for (let r = 1; r < 6; r++) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r], [r, -r], [-r, r]]) if (!solidAt(tx + a, ty + b)) { e.x = TC(tx + a); e.y = TC(ty + b) + 6; return; } }
function splash14(x, y) { for (let k = 0; k < 14; k++) parts.push({ x, y: y - 4, vx: (Math.random() - .5) * 120, vy: -60 - Math.random() * 60, life: .6, col: k % 2 ? '#9fd8ec' : '#e8f8ff', g: 220 }); tone(500, 200, .25, 'sine', .05); }

// ================= 雑魚：つる花 =================
// 床に根を張ったカラクリの花。近づくと開いて種を撃つ。もっと近いと、つるで叩く
window.makeVineflower = (x, y) => mk('vineflower', x, y, 44, { open: 0, st: 'bud' });
FOES.vineflower = {
  kb: 0, fade: 1, hit: n => ({ x: n.x, y: n.y - 20, r: 12 }),
  armor: n => n.open < .5 ? { mul: .25, armored: true } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.cd -= dt; n.face = dx >= 0 ? 1 : -1; const see = d < 230 && seesGirl(n, 230);
    n.open = Math.max(0, Math.min(1, n.open + (see ? dt * 2 : -dt))); if (n.open < 1) return;
    if (d < 64 && n.cd <= 0) { n.cd = 1.4; lineShot(n.x, n.y - 16, Math.atan2(dy, dx), 74, .45, 1); tone(300, 150, .2, 'sawtooth', .03); return; }
    if (n.cd <= 0) { n.cd = 2 + Math.random() * .6; const a = Math.atan2(girl.y - 16 - (n.y - 30), girl.x - n.x); for (let k = -1; k <= 1; k++) fshot(n.x, n.y - 30, Math.cos(a + k * .25) * 140, Math.sin(a + k * .25) * 140, { col: '#c8e070', r: 4 }); tone(700, 300, .1, 'triangle', .03); }
  },
  draw(n) {
    const x = n.x, y = n.y, o = n.open, dead = n.hp <= 0;
    g.fillStyle = '#5a3a22'; g.beginPath(); g.ellipse(x, y - 2, 12, 5, 0, 0, 7); g.fill(); g.fillStyle = '#3a2418'; g.beginPath(); g.ellipse(x, y - 3, 9, 3, 0, 0, 7); g.fill();
    if (dead) { g.fillStyle = '#4a5a3a'; g.fillRect(x - 8, y - 5, 16, 3); return; }
    flashDraw(() => { const sw = Math.sin(time * 2 + x) * 2; g.strokeStyle = '#3a7a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 3); g.quadraticCurveTo(x - 6, y - 14, x + sw, y - 26); g.stroke();
      g.fillStyle = '#4a9a3a'; g.beginPath(); g.ellipse(x - 7, y - 12, 6, 2.5, -.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 6, y - 16, 6, 2.5, .5, 0, 7); g.fill();
      const hx = x + sw, hy = y - 30; // 花：金属の花びら。開くと赤い芯（種を撃つ口）
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + time * .3, r = 3 + o * 7; g.fillStyle = k % 2 ? '#c8a050' : '#e0c070'; g.beginPath(); g.ellipse(hx + Math.cos(a) * r, hy + Math.sin(a) * r * .8, 3 + o * 3, 2 + o, a, 0, 7); g.fill(); }
      g.fillStyle = o > .5 ? '#c83a2a' : '#6a5a2a'; g.beginPath(); g.arc(hx, hy, 3 + o * 2, 0, 7); g.fill(); if (o > .5) { g.fillStyle = '#ffd166'; g.fillRect(hx - 1, hy - 1, 2, 2); } }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 5, 12); cardDrop(n, .07); for (let k = 0; k < 10; k++) parts.push({ x: n.x, y: n.y - 26, vx: (Math.random() - .5) * 70, vy: -Math.random() * 60, life: .8, col: k % 2 ? '#c8a050' : '#4a9a3a', g: 60 }); },
};
// ================= 雑魚：蜂の機械 =================
// 群れで飛ぶ真鍮の蜂。ふわふわ回って、狙いを定めると針で突っ込む
window.makeBeebot = (x, y) => mk('beebot', x, y, 16, { ph: Math.random() * 6, h: 30 });
FOES.beebot = {
  kb: 140, fade: 1, hit: n => ({ x: n.x, y: n.y - n.h, r: 8 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.ph += dt * 30;
    if (n.st === 'idle') { if (seesGirl(n, 240)) { n.st = 'hover'; n.cd = .6 + Math.random(); } return; }
    if (n.st === 'hover') { const a = time * 2 + n.hx * .1, tx = girl.x + Math.cos(a) * 70, ty = girl.y + Math.sin(a * 1.3) * 50; n.x += (tx - n.x) * Math.min(1, dt * 2.4); n.y += (ty - n.y) * Math.min(1, dt * 2.4); n.cd -= dt; if (n.cd <= 0) { n.st = 'aim'; n.t = 0; n.dd = [dx / d, dy / d]; tone(1200, 1500, .15, 'square', .02); } }
    else if (n.st === 'aim') { if (n.t > .35) { n.st = 'dash'; n.t = 0; } }
    else if (n.st === 'dash') { n.x += n.dd[0] * 300 * dt; n.y += n.dd[1] * 300 * dt; if (d < 14) { hurtGirl(1, n.x, n.y); n.st = 'hover'; n.cd = 1.5; } if (n.t > .5) { n.st = 'hover'; n.cd = 1 + Math.random(); } }
  },
  draw(n) { const x = n.x, y = n.y - n.h + Math.sin(n.ph * .1) * 2, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(n.x, n.y, 6, 2, 0, 0, 7); g.fill();
    if (dead) { g.fillStyle = '#8a6a2a'; g.fillRect(n.x - 4, n.y - 3, 8, 3); return; }
    flashDraw(() => { const fl = Math.sin(n.ph) * 4; g.fillStyle = 'rgba(220,240,255,.6)'; g.beginPath(); g.ellipse(x - 4, y - 6 - fl * .3, 5, 2 + Math.abs(fl) * .4, -.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 4, y - 6 - fl * .3, 5, 2 + Math.abs(fl) * .4, .4, 0, 7); g.fill();
      g.fillStyle = '#c8a050'; g.beginPath(); g.ellipse(x, y, 7, 5, 0, 0, 7); g.fill(); g.fillStyle = '#2a2230'; g.fillRect(x - 3, y - 4, 2, 8); g.fillRect(x + 1, y - 4, 2, 8);
      const fx2 = n.st === 'aim' || n.st === 'dash' ? (n.dd ? n.dd[0] : 0) : n.face; g.fillStyle = '#ff5a3a'; g.fillRect(x + (fx2 > 0 ? 4 : -6), y - 2, 2, 2); g.fillStyle = '#e8eef8'; g.fillRect(x + (fx2 > 0 ? -9 : 7), y, 3, 1); }, n.flash > 0); },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 2, 10); cardDrop(n, .04); for (let k = 0; k < 6; k++) sparks(n.x, n.y - n.h, '#c8a050', 1); },
};

// ================= 中ボス：大食いの捕虫花 =================
window.makeFlytrap = (x, y) => mk('flytrap', x, y, 28000, { st: 'sleep', hx2: 0, hy2: 0, stuck: 0 });
FOES.flytrap = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [11, ['beebot', 'beebot']], [9, ['beebot', 'vineflower']]] },
  hit: n => ({ x: n.x + n.hx2, y: n.y - 46 + n.hy2, r: 24 }),
  armor: n => n.stuck > 0 ? { mul: 2, armored: false } : { mul: .7, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.stuck = Math.max(0, n.stuck - dt);
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'idle'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    // 頭はふだん少女の方へ少し首を伸ばす
    const reach = n.st === 'bite' && n.t > .6 && n.t < 1 ? 1 : 0, want = n.st === 'stuck' ? [n.bx, n.by] : reach ? [n.bx, n.by] : [dx / d * 18, dy / d * 10];
    n.hx2 += (want[0] - n.hx2) * Math.min(1, dt * (reach ? 14 : 3)); n.hy2 += (want[1] - n.hy2) * Math.min(1, dt * (reach ? 14 : 3));
    if (n.st === 'idle') { n.cd -= dt; if (d > 140) move(n, dx / d * 28 * dt, dy / d * 28 * dt, 22);
      if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = d < 200 && r < .4 ? 'bite' : r < .65 ? 'spit' : r < .85 ? 'roots' : 'pollen';
        if (n.st === 'bite') { const L = Math.min(170, d + 20); n.bx = dx / d * L; n.by = dy / d * L * .9 + 46; lineShot(n.x, n.y - 30, Math.atan2(dy, dx), L, .6, 2); tone(200, 400, .3, 'sawtooth', .05); } } }
    // 噛みつき：外すと頭が床に刺さる（弱い）
    else if (n.st === 'bite') { if (n.t > .6 && !n.did) { n.did = 1; SFX.slam(); shake = 6; const hx = n.x + n.bx, hy = n.y - 46 + n.by; if (Math.hypot(girl.x - hx, girl.y - 16 - hy) < 34) hurtGirl(2, hx, hy); else { n.st = 'stuck'; n.t = 0; n.stuck = 2.6; for (let k = 0; k < 14; k++) parts.push({ x: hx, y: hy + 10, vx: (Math.random() - .5) * 100, vy: -Math.random() * 60, life: .6, col: '#5a4a3a', g: 120 }); } }
      if (n.t > 1.4) { n.st = 'idle'; n.cd = p >= 3 ? .5 : .8; } }
    else if (n.st === 'stuck') { if (Math.random() < .2) parts.push({ x: n.x + n.hx2, y: n.y - 40 + n.hy2, vx: (Math.random() - .5) * 30, vy: -20, life: .4, col: '#8a7a5a', g: 30 }); if (n.t > 2.6) { n.st = 'idle'; n.cd = .4; } }
    // 酸の種：扇に吐く
    else if (n.st === 'spit') { const N = 5 + p * 2; if (n.t > .5 && n.did < 1 + (p >= 2)) { const ph = n.did; n.did++; const a = Math.atan2(girl.y - 16 - (n.y - 46), girl.x - n.x); for (let k = 0; k < N; k++) { const o = (k - (N - 1) / 2) * .16 + ph * .08; fshot(n.x + n.hx2, n.y - 46 + n.hy2, Math.cos(a + o) * 150, Math.sin(a + o) * 150, { col: '#b0e040', r: 5 }); } tone(500, 200, .2, 'square', .04); n.t = .3; } if (n.did >= 1 + (p >= 2) && n.t > .8) { n.st = 'idle'; n.cd = .8; } }
    // 根：少女の足元から突き上げる
    else if (n.st === 'roots') { if (!n.did) { n.did = 1; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 2 + p * 2; k++) { const a = Math.random() * 6.28, rr = 30 + Math.random() * 120; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 26, .9, 1, '#6a8a3a'); } if (n.t > 1.4) { n.st = 'idle'; n.cd = .7; } }
    // 花粉：まわりに広がる波（足が遅くなる）
    else if (n.st === 'pollen') { if (n.t > .5 && !n.did) { n.did = 1; for (let k = 0; k < p; k++) later(k * .5, () => shockwave(n.x, n.y, 280, 120, 1)); for (let k = 0; k < 30; k++) parts.push({ x: n.x + (Math.random() - .5) * 60, y: n.y - 40, vx: (Math.random() - .5) * 120, vy: (Math.random() - .5) * 60, life: 1.2, col: 'rgba(255,230,120,.7)', g: 0 }); } if (n.t > 1.6) { n.st = 'idle'; n.cd = .8; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 34, 11, 0, 0, 7); g.fill();
    flashDraw(() => {
      // 根と葉
      g.fillStyle = '#3a6a2a'; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + .3; g.beginPath(); g.ellipse(x + Math.cos(a) * 22, y - 4 + Math.sin(a) * 6, 16, 6, a, 0, 7); g.fill(); }
      g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(x, y - 6, 20, 9, 0, 0, 7); g.fill(); if (dead) { g.fillStyle = '#5a4a2a'; g.beginPath(); g.ellipse(x + 20, y - 6, 18, 8, .3, 0, 7); g.fill(); return; }
      // 首：茎のつながり
      const hx = x + n.hx2, hy = y - 46 + n.hy2; g.strokeStyle = '#4a8a3a'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y - 10); g.quadraticCurveTo(x - n.hx2 * .3, y - 40, hx, hy); g.stroke(); g.strokeStyle = '#2a5a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 3, y - 10); g.quadraticCurveTo(x - n.hx2 * .3 + 3, y - 40, hx + 3, hy); g.stroke();
      // 頭：二枚貝のような口。とげの歯
      const open = n.st === 'bite' && n.t < .6 ? .2 + n.t : n.st === 'stuck' ? .1 : .55 + Math.sin(time * 3) * .15, a0 = Math.atan2(n.hy2 + 20, n.hx2 || .01);
      g.save(); g.translate(hx, hy); g.rotate(n.st === 'stuck' ? Math.PI / 2 : n.hx2 >= 0 ? 0 : Math.PI); if (n.hx2 < 0 && n.st !== 'stuck') g.scale(1, -1);
      for (const s2 of [-1, 1]) { g.save(); g.rotate(s2 * open * .8); g.fillStyle = '#6aaa3a'; g.beginPath(); g.ellipse(14, 0, 20, 11, 0, s2 > 0 ? 0 : Math.PI, s2 > 0 ? Math.PI : Math.PI * 2); g.fill(); g.fillStyle = '#c83a4a'; g.beginPath(); g.ellipse(14, 0, 16, 7, 0, s2 > 0 ? 0 : Math.PI, s2 > 0 ? Math.PI : Math.PI * 2); g.fill();
        g.fillStyle = '#efe6d2'; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(2 + k * 5.5, 0); g.lineTo(4 + k * 5.5, s2 * 5); g.lineTo(6 + k * 5.5, 0); g.fill(); } g.restore(); }
      g.restore();
      if (n.stuck > 0) stars(hx, hy - 22);
    }, n.flash > 0);
  },
  defeat(n) { midDefeat(n, 'scatter_9'); },
};

// ================= ボス：温室の庭師カラクリ =================
window.makeGardener = (x, y) => mk('gardener', x, y, 85000, { st: 'sleep', combo: 0, tangle: 0, sn: 0 });
FOES.gardener = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[13, ['beebot', 'beebot']], [11, ['beebot', 'beebot', 'vineflower']], [9, ['beebot', 'beebot', 'beebot']]] },
  hit: n => ({ x: n.x, y: n.y - 44, r: 30 }),
  armor: n => n.tangle > 0 ? { mul: 2.3, armored: false } : n.st === 'charge' ? { mul: .5, armored: true } : { mul: .8, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.tangle = Math.max(0, n.tangle - dt); n.sn += dt * (n.st === 'charge' ? 30 : 6);
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 3; k++) tone(300 + k * 100, 200, .3, 'square', .05, k * .2); } return; }
    if (n.st === 'wake') { if (n.t > 1.5) { n.st = 'idle'; n.cd = .8; } return; }
    if (n.tangle > 0) { n.st = 'tangled'; return; } if (n.st === 'tangled') { n.st = 'idle'; n.cd = .5; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1; const A = ARENA14;
    if (n.st === 'idle') { n.cd -= dt; if (d > 120) move(n, dx / d * (p >= 3 ? 70 : 50) * dt, dy / d * (p >= 3 ? 70 : 50) * dt, 26);
      if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; const r = Math.random();
        n.st = n.combo % 4 === 0 && p >= 2 ? 'storm' : r < .32 ? 'charge' : r < .56 ? 'seeds' : r < .78 ? 'hose' : 'clip';
        if (n.st === 'charge') { n.dd = [dx / d, dy / d]; lineShot(n.x, n.y - 20, Math.atan2(dy, dx), 520, .8, 2); tone(150, 300, .6, 'sawtooth', .05); } } }
    // 大ばさみの突進：予告の線の上を走り抜ける。壁に当たると少しよろける
    else if (n.st === 'charge') { if (n.t > .8) { const sp = p >= 3 ? 460 : 400, ox = n.x, oy = n.y; move(n, n.dd[0] * sp * dt, n.dd[1] * sp * dt, 26); if (Math.hypot(girl.x - n.x, girl.y - n.y) < 40) hurtGirl(2, n.x, n.y); if (Math.hypot(n.x - ox, n.y - oy) < sp * dt * .3 || n.t > 2) { n.st = 'reel'; n.t = 0; SFX.slam(); shake = 7; } } }
    else if (n.st === 'reel') { if (n.t > (p >= 3 ? .5 : .9)) { n.st = 'idle'; n.cd = .5; } }
    // 種の爆弾：落ちた所にとげの茂みが生える（触ると痛い・燃やすか切ると消える）
    else if (n.st === 'seeds') { if (!n.did) { n.did = 1; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 2 + p; k++) { const a = Math.random() * 6.28, rr = 50 + Math.random() * 140; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 28, 1, 1, '#8aa040'); later(1, () => { for (const [px, py] of pts) if (!solidAt(px / TS | 0, (py - 4) / TS | 0) && S14.thorns.length < 14) S14.thorns.push({ x: px, y: py, hp: 3, t: 0 }); }); } if (n.t > 1.5) { n.st = 'idle'; n.cd = .7; } }
    // ホースの水：ぐるりとなぎ払う
    else if (n.st === 'hose') { if (n.t > .5 && !n.did) { n.did = 1; const a0 = Math.atan2(dy, dx) - 1.1; sweepBeam(n.x, n.y - 50, 260, a0, 1.4, 1.6, 1); if (p >= 2) sweepBeam(n.x, n.y - 50, 260, a0 + Math.PI, 1.4, 1.6, 1); } if (n.t > 2.2) { n.st = 'idle'; n.cd = .7; } }
    // 刈り込み：まわりを大ばさみで二度切る
    else if (n.st === 'clip') { if (n.t > .5 && n.did < 1) { n.did = 1; rings.push({ x: n.x, y: n.y, r: 80, t: 0, dur: .35, wave: true }); if (d < 90) hurtGirl(2, n.x, n.y); SFX.swing(); } if (n.t > 1 && n.did < 2 && p >= 2) { n.did = 2; rings.push({ x: n.x, y: n.y, r: 110, t: 0, dur: .35, wave: true }); if (d < 120) hurtGirl(2, n.x, n.y); SFX.swing(); } if (n.t > 1.4) { n.st = 'idle'; n.cd = .6; } }
    // 花粉の嵐（第2段階から）：うずまきに種がばらまかれる
    else if (n.st === 'storm') { n.sp = (n.sp || 0) + dt; if (n.t > .5 && n.sp > .1) { n.sp = 0; for (let q = 0; q < 3; q++) { const a = n.t * 2.2 + q * 2.094; fshot(n.x, n.y - 50, Math.cos(a) * 140, Math.sin(a) * 140, { col: '#ffe070', r: 4 }); } } if (n.t > 3.5) { n.st = 'idle'; n.cd = .8; } }
    n.x = Math.max((A[0] + 2) * TS, Math.min((A[2] - 1) * TS, n.x)); n.y = Math.max((A[1] + 3) * TS, Math.min((A[3]) * TS, n.y));
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, tg = n.tangle > 0;
    if (n.st === 'charge' && n.t < .8) { g.strokeStyle = `rgba(255,90,60,${.2 + .4 * n.t})`; g.lineWidth = 30; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x + n.dd[0] * 520, y - 20 + n.dd[1] * 520); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 34, 11, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#4a5a4a'; g.fillRect(x - 30, y - 16, 60, 14); g.fillStyle = '#c8a050'; g.fillRect(x - 6, y - 22, 12, 6); return; }
      const bob = n.st === 'charge' ? Math.sin(n.sn) * 3 : Math.sin(time * 3) * 1.5;
      // 車輪の足
      for (const s2 of [-1, 1]) { g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(x + s2 * 20, y - 8, 9, 0, 7); g.fill(); g.strokeStyle = '#6a6a7a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + s2 * 20 + Math.cos(n.sn) * 7, y - 8 + Math.sin(n.sn) * 7); g.lineTo(x + s2 * 20 - Math.cos(n.sn) * 7, y - 8 - Math.sin(n.sn) * 7); g.stroke(); }
      // 胴：緑の鉄の箱。前掛け
      const by = y - 20 + bob; g.fillStyle = '#3a5a3a'; g.fillRect(x - 24, by - 40, 48, 40); g.fillStyle = '#4a7a4a'; g.fillRect(x - 24, by - 40, 48, 5); g.fillStyle = '#8a6a4a'; g.fillRect(x - 16, by - 30, 32, 28); g.fillStyle = '#6a4a2a'; g.fillRect(x - 10, by - 22, 20, 8);
      // 頭：じょうろ。注ぎ口からしずく
      g.fillStyle = '#7a8a8a'; g.beginPath(); g.ellipse(x, by - 50, 16, 12, 0, 0, 7); g.fill(); g.fillStyle = '#9aaaaa'; g.fillRect(x - 12, by - 58, 24, 4);
      g.strokeStyle = '#7a8a8a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + n.face * 12, by - 50); g.lineTo(x + n.face * 30, by - 62); g.stroke(); g.fillStyle = '#5a6a6a'; g.beginPath(); g.arc(x + n.face * 31, by - 63, 4, 0, 7); g.fill();
      g.fillStyle = n.st === 'storm' ? '#ffe070' : tg ? '#8a8a8a' : '#9fe8ff'; g.fillRect(x - 7, by - 52, 4, 3); g.fillRect(x + 3, by - 52, 4, 3);
      // 大ばさみの腕
      const open = n.st === 'clip' ? Math.abs(Math.sin(n.t * 10)) : n.st === 'charge' ? .2 : .5;
      for (const s2 of [-1, 1]) { const ax = x + s2 * 26, ay = by - 26; g.save(); g.translate(ax, ay); g.rotate(s2 > 0 ? 0 : Math.PI); g.fillStyle = '#5a5a66'; g.fillRect(0, -3, 14, 6); g.translate(14, 0); for (const o of [-1, 1]) { g.save(); g.rotate(o * open * .5); g.fillStyle = '#c8ccd8'; g.beginPath(); g.moveTo(0, -2 * o); g.lineTo(30, -1 * o); g.lineTo(0, 3 * o); g.fill(); g.restore(); } g.fillStyle = '#c8a050'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); g.restore(); }
      // からまったつる
      if (tg) { g.strokeStyle = '#4a9a3a'; g.lineWidth = 4; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x - 30, by - 4 - k * 10); g.quadraticCurveTo(x, by - 14 - k * 10 + Math.sin(time * 3 + k) * 4, x + 30, by - 6 - k * 10); g.stroke(); } g.fillStyle = '#6ac04a'; for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(x - 26 + k * 8, by - 10 - (k * 13) % 40, 4, 2, k, 0, 7); g.fill(); } }
    }, n.flash > 0);
    if (n.st === 'reel' || tg) stars(x, y - 86);
  },
  defeat(n) { bossDown(n); S14.thorns.length = 0; },
};
// 植木鉢の栓：巨大なつるが伸び、近くの庭師をからめ取る
function potVine14(i) {
  if (S14.pot[i] > 0) return; S14.pot[i] = 12; const [px, py] = POTS14[i], X = px * TS, Y = py * TS; SFX.clank(); tone(200, 500, .6, 'triangle', .05);
  S14.spray.push({ x0: X, y0: Y, x1: X, y1: Y, t: 0, vine: 1 });
  later(.8, () => { rings.push({ x: X, y: Y, r: 120, t: 0, dur: .5, wave: true }); noise(.5, .05, 600); shake = 5;
    for (const n of enemies) if (n.hp > 0 && Math.hypot(n.x - X, n.y - Y) < 130) { if (n.kind === 'gardener') { n.tangle = 3.6; n.st = 'tangled'; _damage(n, n.maxHp * .02, n.x, n.y - 40, 'heavy'); } else if (!isBig(n)) _damage(n, n.maxHp, n.x, n.y, 'heavy'); }
    for (let k = 0; k < 30; k++) { const a = Math.random() * 6.28, r = Math.random() * 120; parts.push({ x: X + Math.cos(a) * r, y: Y + Math.sin(a) * r * .7, vx: 0, vy: -30, life: .8, col: k % 2 ? '#4a9a3a' : '#6ac04a', g: 40 }); } });
}

defineStage(14, {
  build: build14, start: [55, 40], cp: [51.5, 36.6], benches: [[50, 35, 51.5, 36.6], [3, 43, 4.5, 41.6]],
  loot: { '61,35': 'card', '3,21': 'w:scatter_8', '23,17': 'goldgear', '45,27': 'card', '18,43': 'card' },
  spawn(E) {
    E(makeVineflower, [[24, 33], [38, 37], [42, 28], [20, 39], [6, 35], [12, 28], [8, 12], [17, 6], [56, 38]]);
    E(makeBeebot, [[35, 30], [40, 42], [44, 36], [26, 28], [20, 30], [8, 40], [11, 36], [14, 10], [20, 13]]);
    E(makeSpider, [[58, 42], [27, 43]]); E(makeBat, [[10, 26]]);
  },
  mid: { make: makeFlytrap, at: [13, 10] }, boss: { make: makeGardener, at: [45, 12] }, arena: ARENA14, needMid: true, stairs: [45, 3],
  lantern: 150, ambient: .55, tint: 'rgba(80,140,60,.06)',
  solid: s14solid, sight: s14sight, tile: s14tile,
  onStart() { S14.bridge = {}; S14.valve = {}; S14.pot = {}; S14.thorns = []; S14.spray = []; },
  onRespawn() { S14.thorns = []; S14.pot = {}; },
  update(dt) {
    for (const b of BRIDGES14) { if (S14.valve[b.id] > 0) S14.valve[b.id] -= dt; if (S14.bridge[b.id] > 0) { S14.bridge[b.id] -= dt; if (S14.bridge[b.id] <= 0) sinkBridge14(b); } }
    for (const k in S14.pot) S14.pot[k] = Math.max(0, S14.pot[k] - dt);
    for (let i = S14.spray.length - 1; i >= 0; i--) { S14.spray[i].t += dt; if (S14.spray[i].t > .8) S14.spray.splice(i, 1); }
    // とげの茂み：触ると痛くて遅くなる。斬る・燃やすと消える
    for (let i = S14.thorns.length - 1; i >= 0; i--) { const th = S14.thorns[i]; th.t += dt;
      if (mode === 'play' && Math.hypot(girl.x - th.x, girl.y - th.y) < 18) { hurtGirl(1, th.x, th.y); girl.slowT = Math.max(girl.slowT || 0, .5); }
      if (girl.atk > .03 && Math.hypot(girl.x - th.x, girl.y - 16 - (th.y - 12)) < 46 && th.hitT !== Math.floor(time * 4)) { th.hitT = Math.floor(time * 4); th.hp--; for (let k = 0; k < 4; k++) parts.push({ x: th.x, y: th.y - 10, vx: (Math.random() - .5) * 60, vy: -40, life: .5, col: '#4a7a2a', g: 80 }); }
      for (const b of bolts) if (Math.hypot(b.x - th.x, b.y + 14 - th.y) < 16) { th.hp -= b.fire || b.kind === 'jet' ? 3 : 1; b.life = 0; }
      if (flames.some(f => Math.hypot(f.x - th.x, f.y - th.y) < 20)) th.hp = 0;
      if (th.hp <= 0 || th.t > 40) { S14.thorns.splice(i, 1); for (let k = 0; k < 8; k++) parts.push({ x: th.x, y: th.y - 8, vx: (Math.random() - .5) * 80, vy: -50, life: .6, col: '#6a5a2a', g: 80 }); } }
    if (mode !== 'play') return;
    // 叩いても回せる
    for (const b of BRIDGES14) b.valves.forEach(([vx, vy], vi) => { if (!(S14.valve[b.id] > 0) && !bridgeOn14(b.id) && ((girl.atk > .03 && Math.hypot(girl.x - TC(vx), girl.y - 16 - TC(vy)) < 46) || bolts.some(q => Math.hypot(q.x - TC(vx), q.y + 14 - TC(vy)) < 16))) growBridge14(b, vi); });
    POTS14.forEach(([px, py], i) => { if (!(S14.pot[i] > 0) && SK.bossOn && ((girl.atk > .03 && Math.hypot(girl.x - px * TS, girl.y - 16 - py * TS) < 50) || bolts.some(q => Math.hypot(q.x - px * TS, q.y + 14 - py * TS) < 22))) potVine14(i); });
  },
  interact(L) {
    for (const b of BRIDGES14) b.valves.forEach(([vx, vy], vi) => { if (!(S14.valve[b.id] > 0) && !bridgeOn14(b.id) && Math.hypot(girl.x - TC(vx), girl.y - TC(vy) - 30) < 50) L.push({ p: [TC(vx), TC(vy) + 26], act: () => growBridge14(b, vi) }); });
    POTS14.forEach(([px, py], i) => { if (!(S14.pot[i] > 0) && SK.bossOn && Math.hypot(girl.x - px * TS, girl.y - py * TS - 30) < 56) L.push({ p: [px * TS, py * TS + 30], act: () => potVine14(i) }); });
  },
  objs(objs) {
    // 豆の木の橋：岸の苗から太い茎がねじれながら伸び、大きな葉とまきひげが水路を覆う。枯れる前は茶色くなって揺れる
    for (const b of BRIDGES14) { const xs = b.tiles.map(t => t[0]), ys = b.tiles.map(t => t[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), horiz = (x1 - x0) >= (y1 - y0);
      const on = bridgeOn14(b.id), grow = on ? Math.min(1, (16 - S14.bridge[b.id]) / .7) : 0, left = S14.bridge[b.id] || 0, wilt = on && left < 3;
      // 苗：橋の両岸に一本ずつ（いつも見える。栄養液を待っている）
      const ends = horiz ? [[x0 - 1, (y0 + y1) / 2], [x1 + 1, (y0 + y1) / 2]] : [[(x0 + x1) / 2, y0 - 1], [(x0 + x1) / 2, y1 + 1]];
      for (const [ex, ey] of ends) objs.push({ y: TC(ey) + 12, d: () => { const X = TC(ex), Y = TC(ey) + 8; g.fillStyle = '#5a3a24'; g.beginPath(); g.ellipse(X, Y + 2, 9, 4, 0, 0, 7); g.fill(); const h = on ? 18 : 10 + Math.sin(time * 2 + ex) * 1;
        g.strokeStyle = '#4a9a3a'; g.lineWidth = on ? 6 : 2.5; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X - 4, Y - h / 2, X, Y - h); g.stroke(); g.fillStyle = '#7ad05a'; g.beginPath(); g.ellipse(X - 5, Y - h + 2, 5, 2.5, -.6, 0, 7); g.ellipse(X + 5, Y - h, 5, 2.5, .6, 0, 7); g.fill(); } });
      if (!on) continue;
      objs.push({ y: -1e5, d: () => { const sh = wilt ? Math.sin(time * 20) * 1.5 : 0, A = horiz ? [TC(x0) - 16, TC((y0 + y1) / 2) + 4] : [TC((x0 + x1) / 2), TC(y0) - 16], B = horiz ? [TC(x1) + 16, A[1]] : [A[0], TC(y1) + 16], L = Math.hypot(B[0] - A[0], B[1] - A[1]) * grow, ux = (B[0] - A[0]) / Math.hypot(B[0] - A[0], B[1] - A[1]), uy = (B[1] - A[1]) / Math.hypot(B[0] - A[0], B[1] - A[1]), px = -uy, py = ux;
        const col = wilt ? ['#6a6a2a', '#8a7a3a', '#9a8a3a'] : ['#2e6a24', '#4a9a3a', '#7ad05a'];
        // 二本の茎がねじれあう
        for (let s2 = 0; s2 < 2; s2++) { g.strokeStyle = col[s2]; g.lineWidth = 9 - s2 * 3; g.beginPath(); for (let t = 0; t <= L; t += 4) { const w = Math.sin(t / 14 + s2 * Math.PI) * 7, x = A[0] + ux * t + px * w + sh, y = A[1] + uy * t + py * w * .6; t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
        // 葉の足場：大きなハート形の葉が橋の幅いっぱいに
        for (let t = 10; t < L; t += 18) { const x = A[0] + ux * t + sh, y = A[1] + uy * t, s3 = (t / 18 | 0) % 2 ? 1 : -1; g.fillStyle = col[1]; g.beginPath(); g.ellipse(x + px * 12 * s3, y + py * 8 * s3, 13, 7, Math.atan2(uy, ux) + .5 * s3, 0, 7); g.fill(); g.fillStyle = col[2]; g.beginPath(); g.ellipse(x + px * 12 * s3 - 2, y + py * 8 * s3 - 2, 7, 3, Math.atan2(uy, ux) + .5 * s3, 0, 7); g.fill();
          g.strokeStyle = col[0]; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + px * 18 * s3, y + py * 12 * s3); g.stroke(); }
        // まきひげ
        for (let t = 20; t < L; t += 30) { const x = A[0] + ux * t, y = A[1] + uy * t - 6; g.strokeStyle = col[2]; g.lineWidth = 1.5; g.beginPath(); for (let a = 0; a < 9; a += .5) g.lineTo(x + Math.cos(a + time) * (a * .9), y - 4 + Math.sin(a + time) * (a * .9) - a); g.stroke(); }
        if (grow < 1) for (let k = 0; k < 2; k++) parts.push({ x: A[0] + ux * L, y: A[1] + uy * L, vx: (Math.random() - .5) * 40, vy: -40, life: .4, col: '#9fe06a', g: 60 }); } }); }
    // 栄養液の栓：赤い輪のハンドルと、栄養液の管
    for (const b of BRIDGES14) for (const [vx, vy] of b.valves) { const X = TC(vx), Y = vy * TS, used = S14.valve[b.id] > 0 || bridgeOn14(b.id); objs.push({ y: Y + TS, d: () => { g.fillStyle = '#5a6a6a'; g.fillRect(X - 4, Y + 6, 8, TS - 6); g.fillStyle = '#7a8a8a'; g.fillRect(X - 6, Y + 4, 12, 4);
      g.save(); g.translate(X, Y + 2); g.rotate(used ? time * 8 : 0); g.strokeStyle = '#c83a2a'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); g.moveTo(0, -7); g.lineTo(0, 7); g.stroke(); g.restore();
      if (bridgeOn14(b.id)) { g.fillStyle = '#9fe06a'; g.fillRect(X - 1, Y + 10 + (time * 40 % 14), 2, 3); } } }); }
    // 管を走る水
    for (const s of S14.spray) if (!s.vine) objs.push({ y: 1e5, d: () => { const k = Math.min(1, s.t / .6); g.strokeStyle = 'rgba(150,230,90,.85)'; g.lineWidth = 3; g.setLineDash([4, 4]); g.lineDashOffset = -time * 60; g.beginPath(); g.moveTo(s.x0, s.y0); g.lineTo(s.x0 + (s.x1 - s.x0) * k, s.y0 + (s.y1 - s.y0) * k); g.stroke(); g.setLineDash([]); } });
    // とげの茂み
    for (const th of S14.thorns) objs.push({ y: th.y, d: () => { const gr = Math.min(1, th.t / .4); g.fillStyle = '#3a4a1a'; g.beginPath(); g.ellipse(th.x, th.y - 6 * gr, 15 * gr, 9 * gr, 0, 0, 7); g.fill(); g.strokeStyle = '#8a7a3a'; g.lineWidth = 1.5; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; g.beginPath(); g.moveTo(th.x + Math.cos(a) * 8 * gr, th.y - 6 * gr + Math.sin(a) * 5 * gr); g.lineTo(th.x + Math.cos(a) * 17 * gr, th.y - 6 * gr + Math.sin(a) * 11 * gr); g.stroke(); } g.fillStyle = '#c83a4a'; g.fillRect(th.x - 2, th.y - 10 * gr, 3, 3); } });
    // 植木鉢の栓（ボス戦）と、伸びる巨大なつる
    POTS14.forEach(([px, py], i) => { const X = px * TS, Y = py * TS + 4, cd = S14.pot[i] || 0; objs.push({ y: Y + 26, d: () => { g.fillStyle = '#5a6a6a'; g.fillRect(X - 3, Y + 8, 6, 14); g.save(); g.translate(X, Y + 22); g.rotate(cd > 0 ? time * 6 : 0); g.strokeStyle = cd > 0 ? '#6a6a6a' : '#c83a2a'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.stroke(); g.restore();
      if (cd > 8.4) { const gr = Math.min(1, (12 - cd) / .8), wv = Math.max(0, cd - 8.4) / 3.6; g.strokeStyle = `rgba(74,154,58,${wv})`; g.lineWidth = 7; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + .2; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a + .6) * 60 * gr, Y + Math.sin(a + .6) * 40 * gr, X + Math.cos(a) * 120 * gr, Y + Math.sin(a) * 80 * gr); g.stroke(); } } } }); });
  },
  lights(L) { for (const b of BRIDGES14) if (bridgeOn14(b.id)) L.push({ x: TC(b.tiles[0][0]) + 16, y: TC(b.tiles[0][1]), r: 60 }); },
  glow(G) { for (const th of S14.thorns) G.push({ x: th.x, y: th.y - 8, r: 14, c: 'rgba(200,60,80,.2)' }); },
});
