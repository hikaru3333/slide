// 夜明けの城 — ステージ21「城壁の上」（第3章のはじまり）
// 真夜中の城壁。強い風が、弾も体も流す。
// 仕掛け：
//   風 … 右か左へ吹く。体が押され、弾も流される。追い風の矢は遠くへ、向かい風の敵の矢は手前に落ちる。見張り石の風下は平気
//   帆の橋 … 決まった向きの風が吹いている間だけ、帆がふくらんで伸びる。風が変わると巻き上がり、上にいると落ちて即死
//   風見の柱 … 中ボスを倒すと、風は自分では変わらなくなる。柱をたたく（または E）と、風の向きが逆になる
//   矢の雨 … 開けた所では、ときどき矢が降る。落ちる所に赤い輪が出る
// 中ボス：大風見鶏（風に乗ると速い。ふちにぶつかると目を回す。倒すまで風の向きを変えつづける）
// ボス：見張りの気球（空から爆弾を落とす。つなぎ綱を3本とも切ると落ちてきて弱い。しばらくすると、綱を結び直して浮かぶ）
'use strict';
const W21 = { dir: 1, t: 6, warn: 0, k: 1, vanes: [], cd: 0, rain: 3 };
// 見張り石：[x,y] から 2×1 マス
const MER21 = [[8, 33], [20, 36], [29, 35], [44, 32], [53, 38], [45, 12], [54, 15], [75, 31], [80, 34], [93, 32], [90, 43], [72, 42]];
// 帆の橋：[x0,y0,x1,y1, 風の向き]
const BR21 = [[34, 34, 39, 37, 1], [61, 12, 66, 15, -1], [85, 30, 89, 33, 1], [80, 43, 85, 46, -1]];
// 中ボスのあとは柱でしか風を変えられないので、どの屋根から始めても必ず一本は手が届くように置く（開始の屋根・中央の屋根の橋の両側・東の二つ・ボスの屋根）
const VANE21 = [[9, 35], [29, 37], [43, 34], [57, 13], [82, 31], [95, 35], [96, 45], [75, 44], [30, 50]];
const onBr21 = () => brAt21(girl.x / TS | 0, (girl.y - 4) / TS | 0) >= 0; // 橋の上にいる間は、流れ弾が柱に当たっても風は変わらない
const auto21 = () => !(S.mid && S.mid[21]);
const brOn21 = i => W21.dir === BR21[i][4] ? 1 : 0;
const brAt21 = (x, y) => BR21.findIndex(b => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]);
const shel21 = o => MER21.some(([x, y]) => { const dx = (o.x - (x + 1) * TS) * W21.dir; return Math.abs(o.y - 8 - TC(y)) < 36 && dx > 0 && dx < 96; });
function flip21(sound = true) { W21.dir = -W21.dir; W21.k = .1; W21.t = 7; reachT = -1; if (sound) { noise(1.4, .06, 600); tone(500, 260, .6, 'sine', .04); }
  // 巻き上がった橋の上にいた者は落ちる
  BR21.forEach((b, i) => { if (brOn21(i)) return; const on = o => o.x > b[0] * TS && o.x < (b[2] + 1) * TS && o.y - 4 > b[1] * TS && o.y - 4 < (b[3] + 1) * TS; for (const e of enemies) if (e.hp > 0 && !isBig(e) && on(e) && !['bat', 'crow', 'stoneimp'].includes(e.kind)) { e.hp = 0; e.st = 'dead'; e.t = 1.5; } if (mode === 'play' && on(girl)) fallU(); }); }
function build21() {
  const m = Array.from({ length: 66 }, () => Array(104).fill('v')), roof = (a, b, c, d) => fillM(m, a, b, c, d, '.');
  roof(2, 30, 16, 42); roof(17, 34, 33, 38); roof(40, 28, 58, 42); roof(48, 20, 52, 27); roof(40, 8, 60, 19); roof(67, 4, 92, 22);
  roof(78, 23, 82, 27); fillM(m, 78, 24, 82, 24, 'Z'); roof(71, 28, 84, 37); roof(90, 28, 99, 36); roof(93, 37, 96, 40); roof(86, 41, 99, 48); roof(66, 40, 79, 53); roof(61, 50, 65, 52); roof(26, 46, 60, 61);
  BR21.forEach(b => fillM(m, b[0], b[1], b[2], b[3], 'b')); for (const [x, y] of MER21) fillM(m, x, y, x + 1, y, 'N');
  for (const [x, y] of [[29, 48], [57, 48], [29, 59], [57, 59]]) m[y][x] = 'P';
  m[32][5] = 'W'; m[41][69] = 'W'; for (const [x, y] of [[3, 41], [57, 29], [41, 18], [91, 6], [98, 29], [87, 47], [78, 52]]) m[y][x] = 'c'; for (const [x, y] of [[14, 41], [41, 41], [59, 9], [68, 21], [72, 36], [98, 47], [27, 60]]) m[y][x] = 'o'; for (const [x, y] of [[32, 38], [42, 29], [91, 21]]) m[y][x] = 'k';
  return m;
}
// ---- 雑魚：弩兵の人形 ----
// ねらいを定めてから矢を撃つ。矢は風で流れ、向かい風だと手前で落ちる
window.makeArcher = (x, y) => mk('archer', x, y, 30, { a: 0 });
FOES.archer = {
  kb: 70, fade: 1, hit: n => ({ x: n.x, y: n.y - 17, r: 12 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; if (n.st === 'idle') { if (seesGirl(n, 330)) { n.st = 'walk'; n.t = 0; n.cd = .4 + Math.random(); } return; }
    n.face = dx >= 0 ? 1 : -1; n.cd -= dt;
    if (n.st === 'walk') { const w = d > 250 ? 1 : d < 120 ? -1 : 0, s = Math.sin(time * .8 + n.hx) > 0 ? 1 : -1; move(n, (dx / d * w - dy / d * s * .5) * 62 * dt, (dy / d * w + dx / d * s * .5) * 62 * dt, 8); if (n.cd <= 0 && d < 340 && los(n.x, n.y - 18, girl.x, girl.y - 16)) { n.st = 'aim'; n.t = 0; n.a = Math.atan2(dy, dx); teleU(n.x, n.y - 16, n.a, 300, .62); tone(300, 420, .3, 'triangle', .03); } }
    else if (n.st === 'aim') { if (n.t < .3) n.a = Math.atan2(dy, dx); if (n.t > .62) { for (const o of [-.09, .09]) fshot(n.x + Math.cos(n.a) * 12, n.y - 18, Math.cos(n.a + o) * 250, Math.sin(n.a + o) * 250, { col: '#ffe0b0', r: 4, arrow: 1, life: 2 }); SFX.bolt(); n.st = 'load'; n.t = 0; } }
    else if (n.st === 'load') { if (n.t > .7) { n.st = 'walk'; n.cd = 1.3 + Math.random(); } }
  },
  draw(n) {
    g.save(); corpseFade(n); shadow(n.x, n.y, 11); const x = n.x, y = n.y, bob = n.st === 'walk' ? Math.abs(Math.sin(time * 9 + n.hx)) * 2 : 0, a = n.st === 'aim' ? n.a : n.face > 0 ? .1 : Math.PI - .1;
    flashDraw(() => { g.fillStyle = '#2a2436'; g.fillRect(x - 6, y - 8, 5, 8); g.fillRect(x + 1, y - 8, 5, 8); Po('#1c3a4a', x - 9, y - 6, x - 7, y - 24 - bob, x + 7, y - 24 - bob, x + 9, y - 6); Po('#2e5a70', x - 7, y - 8, x - 6, y - 23 - bob, x + 1, y - 23 - bob, x - 1, y - 8); g.fillStyle = '#c8a050'; g.fillRect(x - 8, y - 13, 16, 2); Eo('#d8b890', x, y - 29 - bob, 6, 6); Po('#1c3a4a', x - 8, y - 28 - bob, x, y - 41 - bob, x + 8, y - 28 - bob, x + 5, y - 31 - bob, x - 5, y - 31 - bob); g.fillStyle = n.st === 'aim' ? '#ff5a3a' : '#ffd27a'; g.fillRect(x - 3 + n.face * 2, y - 29 - bob, 2, 2); g.fillRect(x + 1 + n.face * 2, y - 29 - bob, 2, 2); Po('#c8483a', x + 3, y - 40 - bob, x + 11 + W21.dir * 5, y - 44 - bob, x + 5, y - 35 - bob);
      g.save(); g.translate(x + Math.cos(a) * 6, y - 18 - bob); g.rotate(a); g.fillStyle = '#6a4428'; g.fillRect(-6, -2, 18, 4); g.strokeStyle = '#a8b0c0'; g.lineWidth = 2; const pl = n.st === 'load' ? 2 : 6; g.beginPath(); g.moveTo(8, -9); g.quadraticCurveTo(13, 0, 8, 9); g.stroke(); g.strokeStyle = '#e8e0d0'; g.lineWidth = 1; g.beginPath(); g.moveTo(8, -9); g.lineTo(8 - pl, 0); g.lineTo(8, 9); g.stroke(); if (n.st === 'aim') { g.fillStyle = '#ffe0b0'; g.fillRect(0, -1, 14, 2); } g.restore(); }, n.flash > 0); g.restore();
  },
  defeat(n) { SFX.wound(); n.st = 'dead'; lootMats(n, 5); cardDrop(n, .07); },
};
// ---- 雑魚：小さな風見鶏 ----
// 柱から外れて跳ねまわる鉄の鶏。くるくる回り、風下へ突進するときはとても速い
window.makeCockerel = (x, y) => mk('cockerel', x, y, 26, { sp: 0 });
FOES.cockerel = {
  kb: 90, fade: 1, hit: n => ({ x: n.x, y: n.y - 14, r: 12 }), armor: n => n.st === 'spin' ? { mul: .5, armored: true } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.cd -= dt; n.sp += dt * (n.st === 'spin' ? 22 : 0);
    if (n.st === 'idle') { if (seesGirl(n, 240)) { n.st = 'hop'; n.t = 0; } return; }
    if (n.st === 'hop') { n.face = dx >= 0 ? 1 : -1; if (n.t % .5 < .3) move(n, dx / d * 90 * dt, dy / d * 90 * dt, 8); if (d < 16) hurtGirl(1, n.x, n.y); if (n.cd <= 0 && d < 190) { n.st = 'wind'; n.t = 0; } }
    else if (n.st === 'wind') { n.sp += dt * n.t * 40; if (n.t > .5) { n.st = 'spin'; n.t = 0; n.dd = [dx / d, dy / d]; tone(700, 1100, .25, 'triangle', .03); } }
    else if (n.st === 'spin') { const v = 200 * (n.dd[0] * W21.dir > .3 ? 1.7 : n.dd[0] * W21.dir < -.3 ? .7 : 1), hit = move(n, n.dd[0] * v * dt, n.dd[1] * v * dt, 8); if (d < 18) hurtGirl(1, n.x, n.y); if (hit || n.t > .8) { n.st = 'dizzy'; n.t = 0; } }
    else if (n.st === 'dizzy') { if (n.t > .9) { n.st = 'hop'; n.t = 0; n.cd = 1.2 + Math.random(); } }
  },
  draw(n) { g.save(); corpseFade(n); shadow(n.x, n.y, 10); const h = n.st === 'hop' && n.t % .5 < .3 ? Math.sin(n.t % .5 / .3 * 3.14) * 7 : 0; g.translate(n.x, n.y - h); g.scale(n.st === 'spin' || n.st === 'wind' ? Math.cos(n.sp) || .1 : n.face, 1); flashDraw(() => rooster21(1), n.flash > 0); g.restore(); if (n.st === 'dizzy') stars(n.x, n.y - 32); },
  defeat(n) { SFX.clank(); n.st = 'dead'; lootMats(n, 5); cardDrop(n, .06); },
};
// 鉄の鶏の絵（原点が足元、右向き）
function rooster21(s, hot) { const q = v => v * s; Li('#2a2430', q(2), 0, 0, 0, q(-8)); Po('#1e2a3a', q(-5), q(-8), q(-16), q(-22), q(-13), q(-26), q(-8), q(-20), q(-9), q(-28), q(-4), q(-20)); Po('#3a5068', q(-4), q(-10), q(-13), q(-21), q(-7), q(-18), q(-7), q(-24), q(-2), q(-17)); Eo('#3a4a60', 0, q(-14), q(9), q(7)); Eo('#5a7088', q(-1), q(-16), q(6), q(4)); Po('#3a4a60', q(3), q(-15), q(6), q(-27), q(12), q(-26), q(9), q(-12)); Eo('#4a6078', q(9), q(-27), q(4.4)); Po('#c8342e', q(5), q(-30), q(6), q(-36), q(8.5), q(-32), q(10.5), q(-37), q(12), q(-31)); Po('#e8b040', q(12.5), q(-29), q(18), q(-26), q(12.5), q(-25)); Po('#c8342e', q(12), q(-25), q(13.5), q(-20), q(10), q(-23)); g.fillStyle = hot ? '#ff5a3a' : '#ffe08a'; g.fillRect(q(9), q(-29), q(2), q(2)); }

// ---- 中ボス：大風見鶏 ----
window.makeBigvane = (x, y) => mk('bigvane', x, y, 30000, { st: 'sleep', h: 0, sp: 0 });
FOES.bigvane = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [11, ['cockerel', 'cockerel']], [9, ['cockerel', 'crow', 'cockerel']]] }, hit: n => ({ x: n.x, y: n.y - 34 - n.h, r: 26 }),
  armor: n => n.st === 'daze' ? { mul: 1.9, armored: false } : n.st === 'dash' ? { mul: .5, armored: true } : { mul: .9, armored: false },
  update: brainU({
    dash: { w: 1.6, start(n, dx, dy, d) { n.k = 0; n.dd = [dx / d, dy / d]; teleU(n.x, n.y - 10, Math.atan2(dy, dx), 460, .6); }, run(n, dt, dx, dy, d, p) { n.sp += dt * 24; if (n.t < .6) return false; const down = n.dd[0] * W21.dir, v = 380 * (down > .3 ? 1.45 : down < -.3 ? .75 : 1), hit = move(n, n.dd[0] * v * dt, n.dd[1] * v * dt, 18); if (d < 36) hurtGirl(2, n.x, n.y); if (Math.random() < .6) puffU(n.x, n.y, 1, '#c8d0e0', 40); if (hit) { if (down > .3 || n.k >= p) { daze(n, 2.4); return true; } n.k++; n.t = .2; n.dd = [dx / d, dy / d]; teleU(n.x, n.y - 10, Math.atan2(dy, dx), 460, .4); shake = 6; SFX.clank(); return false; } return n.t > 1.6; } },
    turn: { w: 1.1, start: n => { tone(400, 800, .5, 'triangle', .05); W21.warn = .9; }, run(n, dt, dx, dy, d, p) { n.sp += dt * 14; if (n.t > .9 && !n.did) { n.did = 1; flip21(); ringShot(n.x, n.y - 30, 12 + p * 3, 140, n.t, { col: '#cfe0ff', r: 5, arrow: 1 }); shake = 6; } return n.t > 1.4; } },
    quills: { w: 1.1, run(n, dt, dx, dy, d, p) { if (n.did < 3 + p && n.t > .35 + n.did * .34) { fanShot(n.x, n.y - 34, aimG(n.x, n.y - 34) + (n.did % 2 ? .1 : -.1), 5 + p, 205, .2, { col: '#a8c0e0', r: 5, arrow: 1 }); n.did++; SFX.swing(); } return n.t > .9 + (3 + p) * .34; } },
    peck: { w: 1.2, when: (n, d) => d < 150, start: n => rings.push({ x: n.x, y: n.y, r: 88, t: 0, dur: .65, warn: true }), run(n, dt, dx, dy, d, p) { n.h = n.t < .65 ? Math.sin(n.t / .65 * 3.14) * 40 : 0; if (n.t > .65 && !n.did) { n.did = 1; SFX.slam(); shake = 8; if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 88) hurtGirl(2, n.x, n.y); for (let k = 0; k < p; k++) later(k * .3, () => shockwave(n.x, n.y, 240, 185, 1)); } return n.t > 1.2; } },
    crow: { w: .9, when: (n, d, p) => p >= 2, start: () => { tone(500, 900, .3, 'sawtooth', .05); tone(900, 600, .5, 'sawtooth', .05, .3); }, run(n, dt, dx, dy, d, p) { if (n.did < 5 + p * 2 && n.t > .5 + n.did * .2) { n.did++; eruptAt([[girl.x + RU(-90, 90) , girl.y + RU(-70, 70)], [girl.x, girl.y]].slice(n.did % 2), 28, .75, 1, '#cfe0ff'); } return n.t > 2.4 + p * .2; } },
  }, { mid: 1, walk(n, dt, dx, dy, d, p) { n.sp *= .9; if (d > 90) move(n, dx / d * (56 + p * 8) * dt, dy / d * (56 + p * 8) * dt, 18); } }),
  draw(n) { const x = n.x, y = n.y, dead = n.hp <= 0, sl = n.st === 'sleep', hurt = n.st === 'daze'; Eo('rgba(0,0,0,.4)', x, y, 34, 11); if (dead) { Eo('#3a4a60', x, y - 8, 34, 10); Po('#c8342e', x + 20, y - 12, x + 30, y - 22, x + 36, y - 10); return; }
    g.save(); g.translate(x, y - n.h); const spin = ['dash', 'turn'].includes(n.st); g.scale(spin ? Math.cos(n.sp) || .1 : n.face, 1); if (hurt) g.rotate(.18 + Math.sin(time * 9) * .05);
    flashDraw(() => { Li('#2a2430', 6, 0, 2, 0, -18); for (const s of [-1, 1]) Li('#5a5468', 4, 0, -10, s * 26, -10); g.fillStyle = '#c8a050'; g.fillRect(-28, -13, 5, 6); g.fillRect(23, -13, 5, 6); g.save(); g.translate(0, -8); rooster21(2.2, !sl && !hurt); g.restore(); if (sl) Li('#5a7088', 3, 14, -72, 24, -72); }, n.flash > 0); g.restore(); if (hurt) stars(x, y - 96); },
  defeat(n) { midDefeat(n, 'cog_12'); W21.t = 7; },
};

// ---- ボス：見張りの気球 ----
window.makeLookout = (x, y) => mk('lookout', x, y, 90000, { st: 'sleep', h: 0, fall: 0, vx2: 0, wasP: 1 });
const moor21 = () => enemies.filter(e => e.kind === 'mooring');
window.makeMooring = (x, y) => mk('mooring', x, y, 2600, { bossPart: true, unique: true, sc: 1, st: 'on', no: 0 });
FOES.mooring = {
  kb: 0, hit: n => n.hp > 0 ? { x: n.x, y: n.y - 14, r: 16 } : { x: -9999, y: -9999, r: 1 },
  update(n) { n.vx = n.vy = 0; n.x = n.hx; n.y = n.hy; if (n.flash > .1) n.shk = .2; n.shk = Math.max(0, (n.shk || 0) - .016); },
  draw(n) { const x = n.x + (n.shk > 0 ? Math.sin(time * 70) * 2 : 0), y = n.y; Eo('rgba(0,0,0,.4)', x, y, 17, 6); flashDraw(() => { Eo('#2a2430', x, y - 3, 15, 6); g.fillStyle = '#3e3850'; g.fillRect(x - 12, y - 14, 24, 11); g.fillStyle = '#6a6480'; g.fillRect(x - 12, y - 14, 24, 3); g.fillStyle = '#5a5470'; g.fillRect(x - 4, y - 25, 8, 13); if (n.hp > 0) { for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#c8a868' : '#a8844a'; g.fillRect(x - 8, y - 23 + k * 3, 16, 3); } const a = .5 + .5 * Math.sin(time * 5 + n.no); g.fillStyle = `rgba(255,120,90,${a})`; g.fillRect(x - 9, y - 12, 3, 3); g.fillRect(x + 6, y - 12, 3, 3); } else Cu('#a8844a', 2, x + 3, y - 20, x + 14, y - 12, x + 11, y - 2); }, n.flash > 0); },
  defeat(n) { n.st = 'cut'; n.t = 0; SFX.wound(); tone(700, 200, .3, 'sawtooth', .05); for (let k = 0; k < 16; k++) sparks(n.x, n.y - 18, k % 2 ? '#e8c890' : '#c8a868', 1); },
};
const upB = n => n.h > 30;
FOES.lookout = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[13, ['archer', 'archer']], [12, ['archer', 'cockerel', 'archer']], [10, ['cockerel', 'archer', 'crow', 'crow']]] },
  hit: n => ({ x: n.x, y: n.y - 46 - n.h * .75, r: 34 }), armor: n => n.st === 'daze' || n.st === 'crash' ? { mul: 2, armored: false } : { mul: .5, armored: true },
  update(n, dt, dx, dy, d) {
    const p = P3(n); if (n.hp > 0 && n.st !== 'sleep' && n.st !== 'roar') {
      if (p > n.wasP) { n.wasP = p; shake = 9; SFX.boom(); for (let k = 0; k < 40; k++) sparks(n.x, n.y - 60 - n.h, k % 2 ? '#ffb060' : '#fff0c0', 1); n.st = 'idle'; n.t = 0; n.cd = 1; }
      const M = moor21(), up = n.r29 || M.some(e => e.hp > 0);
      if (!up && !n.down) { n.down = 1; n.st = 'crash'; n.t = 0; fshots.length = 0; tone(600, 80, .8, 'sawtooth', .08); }
      if (n.st === 'crash') { n.h = Math.max(0, n.h - (60 + n.t * 420) * dt); if (n.h <= 0) { daze(n, 7 - p * .7); SFX.boom(); shake = 13; shockwave(n.x, n.y, 200, 200, 1); puffU(n.x, n.y, 26, '#c8b8a0', 160, 200); } return; }
      if (n.down && n.st !== 'daze') { n.down = 0; for (const e of M) { e.hp = e.maxHp; e.st = 'on'; e.flash = .3; for (let k = 0; k < 8; k++) sparks(e.x, e.y - 20, '#e8c890', 1); } tone(200, 600, .5, 'triangle', .05); }
      if (n.st !== 'daze') n.h = Math.min(92, n.h + 70 * dt);
    }
    if (n.st === 'roar') n.h = Math.min(92, n.h + 60 * dt); FOES.lookout.ai(n, dt, dx, dy, d);
    if (n.hp > 0 && n.h > 20 && !['daze', 'sleep'].includes(n.st)) n.x += W21.dir * 9 * dt; keepIn(n, [27, 47, 59, 60], 1.5);
  },
  ai: brainU({
    bomb: { w: 1.5, start(n, dx, dy) { n.to = [girl.x + dx * .5, girl.y + dy * .3]; tone(300, 200, .4, 'square', .04); }, run(n, dt, dx, dy, d, p) { const ex = n.to[0] - n.x, ey = n.to[1] - n.y, q = Math.hypot(ex, ey) || 1; if (q > 8) { n.x += ex / q * (150 + p * 20) * dt; n.y += ey / q * (150 + p * 20) * dt; } if (n.did < 7 + p * 2 && n.t > .2 + n.did * .2) { n.did++; eruptAt([[n.x + RU(-20, 20), n.y + RU(-10, 24)]], 38, .8, 2, '#ff9a4d'); } if (q < 10 && n.did < 5) n.to = [girl.x + RU(-60, 60), girl.y + RU(-50, 50)]; return n.t > 2 + p * .4; } },
    gun: { w: 1.3, run(n, dt, dx, dy, d, p) { if (n.did < 10 + p * 5 && n.t > .5 + n.did * .1) { const y = n.y - 34 - n.h, a = aimG(n.x, y) + Math.sin(n.did * .55) * .42; fshot(n.x, y, Math.cos(a) * 230, Math.sin(a) * 230, { col: '#ffd27a', r: 5, arrow: 1 }); if (n.did % 2) tone(700, 300, .06, 'square', .025); n.did++; } return n.t > 1 + (10 + p * 5) * .1; } },
    lamp: { w: 1.1, start: n => { n.sx = n.x; n.sy = n.y; }, run(n, dt, dx, dy, d, p) { if (n.t < 1.5) { const ex = girl.x - n.sx, ey = girl.y - n.sy, q = Math.hypot(ex, ey) || 1, v = Math.min(q, 210 * dt); n.sx += ex / q * v; n.sy += ey / q * v; return false; } if (!n.did) { n.did = 1; SFX.alert(); const P = [[n.sx, n.sy]]; for (let k = 0; k < 5 + p * 2; k++) { const a = k / (5 + p * 2) * 6.283, r = 58 + (k % 2) * 26; P.push([n.sx + Math.cos(a) * r, n.sy + Math.sin(a) * r * .7]); } eruptAt(P, 34, .75, 2, '#ffe08a'); } return n.t > 2.5; } },
    hook: { w: 1.1, start(n, dx, dy, d, p) { n.hk = []; }, run(n, dt, dx, dy, d, p) { if (n.did < p + 1 && n.t > .1 + n.did * .55) { n.did++; const a = Math.atan2(girl.y - n.y, girl.x - n.x); n.hk.push([a, n.t + .6]); lineShot(n.x, n.y, a, 330, .6, 2); tone(180, 320, .3, 'sawtooth', .04); } return n.t > 1.4 + p * .55; } },
    gale: { w: 1, when: (n, d, p) => p >= 2, start: () => { W21.warn = 1; tone(300, 700, .9, 'sine', .05); }, run(n, dt, dx, dy, d, p) { if (n.t > 1 && !n.did) { n.did = 1; flip21(); } if (n.t > 1 && n.did < 10 + p * 3 && n.t > 1 + n.did * .14) { n.did++; const X = W21.dir > 0 ? 26.6 * TS : 60.4 * TS; fshot(X, (47.5 + Math.random() * 13.5) * TS, W21.dir * 210, RU(-14, 14), { col: '#cfe0ff', r: 5, life: 5 }); } return n.t > 1.2 + (10 + p * 3) * .14; } },
    oil: { w: 1, when: (n, d, p) => p >= 3, run(n, dt, dx, dy, d) { n.x += dx / d * 60 * dt; n.y += dy / d * 60 * dt; if (n.did < 12 && n.t > .3 + n.did * .16) { n.did++; const a = n.did * .9; eruptAt([[n.x + Math.cos(a) * (30 + n.did * 9), n.y + Math.sin(a) * (22 + n.did * 6)]], 32, .7, 2, '#ff6a3d'); } return n.t > 2.6; } },
  }, { walk(n, dt, dx, dy, d, p) { const w = d > 170 ? 1 : d < 90 ? -.5 : 0, s = Math.sin(time * .6) > 0 ? 1 : -1; n.x += (dx / d * w - dy / d * s * .7) * (56 + p * 10) * dt; n.y += (dy / d * w + dx / d * s * .7) * (56 + p * 10) * dt; } }),
  draw(n) {
    const x = n.x, h = n.h, dead = n.hp <= 0, sl = n.st === 'sleep', hurt = n.st === 'daze' || dead, p = dead ? 3 : P3(n), y = n.y - h, sw = hurt ? .22 : Math.sin(time * 1.6) * .04 + W21.dir * .05; Eo(`rgba(0,0,10,${.45 - h * .002})`, x, n.y, 42 - h * .12, 14 - h * .04);
    if (n.st === 'lamp' && n.t < 1.6) { Eo('rgba(255,240,170,.2)', n.sx, n.sy, 42, 28); g.fillStyle = 'rgba(255,240,170,.12)'; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(n.sx - 42, n.sy); g.lineTo(n.sx + 42, n.sy); g.fill(); }
    if (n.st === 'hook') for (const [a, t1] of n.hk || []) if (n.t > t1 - .05 && n.t < t1 + .3) { const X = x + Math.cos(a) * 310, Y = n.y + Math.sin(a) * 310; Li('#6a6480', 4, x, y - 20, X, Y - 8); Li('#c8ccd8', 5, X - 9, Y - 12, X, Y, X + 9, Y - 12); }
    // つなぎ綱
    if (!dead) for (const e of moor21()) if (e.hp > 0) { Cu('#2a1e14', 4, e.x, e.y - 22, (e.x + x) / 2, (e.y + y) / 2 + 14, x, y - 26); Cu('#c8a868', 2.4, e.x, e.y - 22, (e.x + x) / 2, (e.y + y) / 2 + 14, x, y - 26); }
    g.save(); g.translate(x, y - 24); g.rotate(sw);
    flashDraw(() => { // 籠
      Po('#2e1e14', -26, -10, 26, -10, 21, 20, -21, 20); Po('#7a5230', -24, -9, 24, -9, 19, 18, -19, 18); for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#8e6238' : '#634022'; g.fillRect(-22 + k * 9.4, -8, 6, 25); } g.fillStyle = '#c8a050'; g.fillRect(-26, -12, 52, 4); g.fillRect(-20, 15, 40, 3);
      for (const s of p >= 2 ? [-1, 1] : [1]) { g.fillStyle = '#2a2a36'; g.fillRect(s * 24 - 5, -6, 10, 9); Li('#3a3a48', 7, s * 24, 0, s * 38, 4); Eo('#14141c', s * 38, 4, 3.6); }
      // 乗っている見張り（仮面の人形）
      Eo('#d8c8a8', 0, -20, 8, 8); Po('#7a2030', -11, -21, 0, -36, 11, -21); g.fillStyle = hurt ? '#4a4038' : '#ff5a3a'; g.fillRect(-4, -21, 3, 3); g.fillRect(2, -21, 3, 3); Li('#3a2a20', 2, -7, -14, 7, -14);
      // 気嚢
      const sq = hurt ? .62 : 1 + Math.sin(time * 2) * .015, top = -52; for (const s of [-1, 1]) { Li('#a8844a', 1.6, s * 22, -10, s * 34, top - 6); Li('#a8844a', 1.6, s * 8, -11, s * 13, top); } g.save(); g.translate(hurt ? 14 : 0, top - 24 * sq); g.scale(1, sq); Eo('#1c1424', 0, 0, 54, 40); Eo('#6e2434', 0, 0, 52, 38); for (let k = -2; k <= 2; k++) Eo(k % 2 ? '#c8a050' : '#8e3446', k * 20, 0, 10 - Math.abs(k) * 1.5, 37.5 - Math.abs(k) * 7.5); Eo('rgba(255,230,200,.22)', -16, -16, 20, 11, -.5); Eo('#1c1424', 0, 3, 15, 11); Eo('#f0e0c0', 0, 3, 13, 9); const ex = Math.max(-6, Math.min(6, (girl.x - x) * .04)); Eo(p >= 3 ? '#ff4a2a' : '#c86a1a', sl ? 0 : ex, 3, 6, sl ? 1 : 7); if (!sl) Eo('#1a0c08', ex, 3, 2.6, 5); if (p >= 2) { g.fillStyle = '#d8b890'; g.save(); g.rotate(.3); g.fillRect(-36, -18, 13, 10); g.restore(); Li('#1c1424', 1.4, 24, -22, 30, -12, 25, -6); } g.restore();
      if (p >= 3 && !dead) for (let k = 0; k < 5; k++) { const f = 7 + Math.sin(time * 13 + k * 2) * 4; Po(k % 2 ? '#ff8a3d' : '#ffd166', -34 + k * 17 - 5, -88 + Math.abs(k - 2) * 7, -34 + k * 17 + W21.dir * 5, -88 + Math.abs(k - 2) * 7 - f * 2.2, -34 + k * 17 + 5, -88 + Math.abs(k - 2) * 7); } }, n.flash > 0); g.restore(); if (hurt && !dead) stars(x, y - 130);
  },
  defeat(n) { n.h = 0; for (const e of moor21()) e.hp = 0; bossDown(n); for (let k = 0; k < 60; k++) sparks(n.x + RU(-40, 40), n.y - RU(20, 110), k % 2 ? '#ffb060' : '#fff0c0', 1); },
};

const openU = o => Object.assign(HOOK, { shotThru: c => c === 'v' || c === 'b' }, o); // 穴や水の上は、弾が飛びこえる
const night21 = (gg, x, y, up, wall) => { const X = x * TS, Y = y * TS, k = y / MH; gg.fillStyle = `rgb(${9 + k * 12 | 0},${12 + k * 15 | 0},${32 + k * 24 | 0})`; gg.fillRect(X, Y, TS, TS); if (hsh(x * 3, y * 7) < .12) { gg.fillStyle = hsh(y, x) < .4 ? 'rgba(255,200,110,.55)' : 'rgba(190,205,255,.35)'; gg.fillRect(X + hsh(x, y) * 28, Y + hsh(y, x) * 28, 2, 2); } if (up) wall(X, Y); };
const wallU = (gg, X, Y, x, y) => { gg.fillStyle = '#343850'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#4e546e'; for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) gg.fillRect(X + q * 12 - (r % 2) * 5 + 1, Y + r * 11 + 1, 10, 9); gg.fillStyle = '#767c98'; gg.fillRect(X, Y, TS, 4); gg.fillStyle = 'rgba(8,10,28,.45)'; gg.fillRect(X, Y + 14, TS, 18); };
defineStage(21, {
  build: build21, start: [5, 38], cp: [6.5, 33.7], benches: [[5, 32, 6.5, 33.7], [69, 41, 70.5, 42.7]],
  loot: { '3,41': 'card', '57,29': 'w:cog_12', '41,18': 'card', '91,6': 'goldgear', '98,29': 'card', '87,47': 'goldgear', '78,52': 'card' },
  spawn(E) { E(makeArcher, [[27, 36], [45, 30], [55, 34], [50, 23], [43, 11], [57, 17], [74, 34], [92, 30], [97, 34], [89, 46], [97, 43]]); E(makeCockerel, [[13, 39], [23, 37], [47, 38], [56, 40], [47, 16], [53, 10], [79, 30], [94, 39], [92, 46]]); E(makeCrow, [[20, 35], [49, 41], [56, 12], [82, 36], [95, 31], [88, 42]]); E(makeStoneimp, [[31, 37], [42, 39], [59, 18], [73, 30], [98, 45]]); E(makePikeman, [[51, 31], [48, 13]]); E(makeCannoncart, [[56, 31], [83, 29]]); },
  mid: { make: (x, y) => makeBigvane(x, y), at: [80, 12] }, boss: { make: (x, y) => makeLookout(x, y), at: [43, 52], parts() { [[33, 51], [53, 51], [43, 59]].forEach(([x, y], i) => { const e = makeMooring(TC(x), TC(y)); e.no = i; enemies.push(e); }); } }, arena: [26, 46, 60, 61], needMid: true, stairs: [43, 48],
  lantern: 190, ambient: .8, tint: 'rgba(50,70,160,.09)',
  solid: (c, x, y) => c === 'v' || c === 'N' ? true : c === 'b' ? !brOn21(brAt21(x, y)) : undefined, sight: c => c === 'v' || c === 'b' ? false : c === 'N' ? true : undefined,
  tile(gg, x, y, c) { const X = x * TS, Y = y * TS, th = lookTheme(21); if (c === 'v' || c === 'b') { const u = at(x, y - 1); night21(gg, x, y, u !== 'v' && u !== 'b' && u !== '#' && y > 0, (a, b) => wallU(gg, a, b, x, y)); const dn = at(x, y + 1); if (c === 'v' && dn !== 'v' && dn !== 'b' && dn !== '#') { gg.fillStyle = '#4a506a'; gg.fillRect(X, Y + 20, TS, 12); if (x % 2) { gg.fillStyle = '#5c6280'; gg.fillRect(X, Y + 4, TS, 18); gg.fillStyle = '#8a90ac'; gg.fillRect(X, Y + 4, TS, 3); gg.fillStyle = '#3a4058'; gg.fillRect(X + TS - 3, Y + 7, 3, 15); } gg.fillStyle = '#767c98'; gg.fillRect(X, Y + 20, TS, 2); } return true; }
    if (c === 'N') { gg.drawImage(th.f, x % 8 * TS, y % 8 * TS, TS, TS, X, Y, TS, TS); return true; } return false; },
  onStart() { Object.assign(W21, { dir: 1, t: 6, warn: 0, k: 1, cd: 0, rain: 3 }); W21.vanes = VANE21.map(([x, y]) => ({ x: TC(x), y: TC(y), t: 0 })); openU(); },
  onRespawn() { W21.t = 7; W21.k = 1; openU(); },
  update(dt) {
    W21.k = Math.min(1, W21.k + dt * 1.4); W21.cd -= dt; if (W21.warn > 0) W21.warn -= dt; if (mode !== 'play') return;
    if (auto21()) { W21.t -= dt; if (W21.t < 1.3 && W21.warn <= 0) { W21.warn = W21.t; tone(500, 380, .5, 'sine', .03); } if (W21.t <= 0) flip21(); }
    // 風見の柱（中ボスのあと）
    for (const v of W21.vanes) { v.t = Math.max(0, v.t - dt); if (!auto21() && W21.cd <= 0 && !onBr21() && hitU(v.x, v.y - 18, 40)) { W21.cd = 1.3; v.t = .5; SFX.clank(); flip21(); } }
    // 体が流される・弾が流される
    const f = W21.dir * W21.k; if (!shel21(girl) && !(SK.bossDead && SK.bossOn)) move(girl, f * 24 * spdMul() * dt, 0);
    for (const b of bolts) if (!b.back) { b.vx += f * 85 * dt; if (b.vx * f > 0) b.life += dt * .35; }
    for (const s of fshots) if (s.arrow) { s.vx += f * 75 * dt; if (s.vx * f < -40) { s.life -= dt * 1.3; s.vy += 26 * dt; } }
    // 矢の雨：開けた所にいるとき
    if (!SK.bossOn && inRect(girl.x, girl.y, [71, 28, 99, 48])) { W21.rain -= dt; if (W21.rain <= 0) { W21.rain = 2.9; const P = []; for (let k = 0; k < 4; k++) P.push([girl.x + RU(-95, 95), girl.y + RU(-65, 65)]); if (!shel21(girl)) P.push([girl.x + f * 16, girl.y]); eruptAt(P, 25, .95, 1, '#ffe0b0'); tone(900, 300, .7, 'triangle', .025); } }
  },
  interact(L) { if (!auto21()) for (const v of W21.vanes) L.push({ p: [v.x, v.y + 8], act: () => { if (W21.cd > 0) return; W21.cd = 1.3; v.t = .5; SFX.clank(); flip21(); } }); },
  objs(objs) {
    // 帆の橋
    BR21.forEach((b, i) => { const x0 = b[0] * TS, y0 = b[1] * TS, w = (b[2] - b[0] + 1) * TS, h = (b[3] - b[1] + 1) * TS; if (!seenU(x0 + w / 2, y0 + h / 2, 170)) return; const on = brOn21(i), k = on ? W21.k : Math.max(0, 1 - W21.k * 1.6), wn = on && W21.warn > 0; objs.push({ y: -1e5, d: () => { const L0 = b[4] > 0 ? x0 : x0 + w, s = b[4]; if (k > .02) { const W0 = w * k, X = s > 0 ? L0 : L0 - W0; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(X, y0 + h - 4, W0, 12); for (let q = 0; q < h / 16; q++) { const wob = Math.sin(time * (wn ? 26 : 5) + q) * (wn ? 3 : 1.4); g.fillStyle = q % 2 ? '#b8a888' : '#d8caa8'; g.fillRect(X, y0 + q * 16 + wob, W0, 16); g.fillStyle = 'rgba(90,60,40,.3)'; g.fillRect(X, y0 + q * 16 + 14 + wob, W0, 2); } for (let q = 0; q < W0; q += 30) { g.fillStyle = '#6a4a2c'; g.fillRect(s > 0 ? X + q : X + W0 - q - 5, y0 - 2, 5, h + 4); } if (wn && (time * 10 | 0) % 2) { g.fillStyle = 'rgba(255,90,60,.28)'; g.fillRect(X, y0, W0, h); } }
        g.fillStyle = '#4a3220'; g.fillRect(L0 - 6, y0 - 8, 12, h + 14); g.fillStyle = '#8a6238'; g.fillRect(L0 - 6, y0 - 8, 4, h + 14); if (k < .5) { g.fillStyle = '#c8b894'; for (let q = 0; q < h; q += 9) g.fillRect(L0 - 9, y0 + q, 18, 7); }
        const cx = x0 + w / 2, cy = y0 + h / 2; g.globalAlpha = on ? .5 : .8; Po(on ? '#7a5a38' : '#8fb0e8', cx + s * 16, cy, cx - s * 6, cy - 11, cx - s * 6, cy - 4, cx - s * 16, cy - 4, cx - s * 16, cy + 4, cx - s * 6, cy + 4, cx - s * 6, cy + 11); g.globalAlpha = 1; } }); });
    // 見張り石
    for (const [x, y] of MER21) if (seenU(TC(x), TC(y), 80)) objs.push({ y: (y + 1) * TS, d: () => { const X = x * TS + 2, Y = y * TS; Eo('rgba(0,0,10,.4)', X + 30, Y + 31, 36, 8); g.fillStyle = '#2c3048'; g.fillRect(X, Y - 26, 60, 57); for (let q = 0; q < 5; q++) for (let w = 0; w < 4; w++) { g.fillStyle = hsh(x + w, y + q) < .5 ? '#5e6482' : '#525874'; g.fillRect(X + 1 + w * 15 - (q % 2) * 5 + (w ? 0 : (q % 2) * 5), Y - 24 + q * 11, 13, 9); } g.fillStyle = '#8a90ac'; g.fillRect(X - 2, Y - 29, 20, 7); g.fillRect(X + 42, Y - 29, 20, 7); g.fillStyle = '#6e7490'; g.fillRect(X + 18, Y - 25, 24, 4); } });
    // 風見の柱
    for (const v of W21.vanes) if (seenU(v.x, v.y, 80)) objs.push({ y: v.y + 4, d: () => { const live = !auto21(), sp = v.t > 0 ? Math.cos(v.t * 26) : W21.dir; Eo('rgba(0,0,0,.4)', v.x, v.y + 3, 13, 5); g.fillStyle = '#4a4660'; g.fillRect(v.x - 10, v.y - 6, 20, 8); g.fillStyle = '#7a7690'; g.fillRect(v.x - 10, v.y - 6, 20, 2); Li('#3a3448', 5, v.x, v.y - 5, v.x, v.y - 40); Li(live ? '#e8c050' : '#6a6480', 2, v.x, v.y - 5, v.x, v.y - 40); g.save(); g.translate(v.x, v.y - 36); g.scale(sp || .1, 1); Po(live ? '#ffd27a' : '#7a7690', 24, 0, 10, -7, 10, -3, -16, -3, -22, -9, -22, 9, -16, 3, 10, 3, 10, 7); g.translate(-2, 2); g.scale(.8, .8); rooster21(1, live); g.restore(); if (live && (time * 2 | 0) % 2) Eo('rgba(255,220,120,.18)', v.x, v.y - 34, 26, 20); } });
    // 旗：風の向きがわかる
    for (const [x, y] of [[3, 31], [15, 31], [26, 34], [41, 28], [57, 41], [41, 8], [59, 8], [68, 5], [91, 5], [72, 28], [98, 28], [87, 41], [98, 48], [67, 52], [28, 47], [58, 47]]) if (seenU(TC(x), TC(y), 90)) objs.push({ y: TC(y), d: () => { const X = TC(x), Y = TC(y), s = W21.dir * W21.k, fl = W21.warn > 0 ? 26 : 9; Li('#2e2a3c', 4, X, Y, X, Y - 62); Eo('#c8a050', X, Y - 63, 3); g.fillStyle = '#8e2a3a'; g.beginPath(); g.moveTo(X, Y - 60); for (let k = 0; k <= 6; k++) g.lineTo(X + s * k * 6, Y - 60 + Math.sin(time * fl - k * .9) * k * .7 + (1 - Math.abs(s)) * k * 4); for (let k = 6; k >= 0; k--) g.lineTo(X + s * k * 6, Y - 42 + Math.sin(time * fl - k * .9) * k * .7 + (1 - Math.abs(s)) * k * 4); g.fill(); g.fillStyle = '#e8c050'; g.fillRect(X + s * 13 - 3, Y - 54 + Math.sin(time * fl - 2) * 1.5, 6, 6); } });
  },
  lights(L) { L.push({ x: girl.x, y: girl.y - 14, r: 240 }); if (SK.bossOn) L.push({ x: TC(43), y: TC(54), r: 520 }); for (const v of W21.vanes) if (seenU(v.x, v.y, 60)) L.push({ x: v.x, y: v.y - 20, r: 70 }); },
  glow(G) { if (!auto21()) for (const v of W21.vanes) G.push({ x: v.x, y: v.y - 34, r: 34, c: 'rgba(255,210,110,.2)' }); },
  // 風のすじ
  drawGlow(ox, oy) { const f = W21.dir * W21.k, N = PERF.lv ? 18 : 36; for (let k = 0; k < N; k++) { const s = 300 + (k * 41) % 320, X = ox + (((time * s * W21.dir + k * 173) % (VW + 80)) + VW + 80) % (VW + 80) - 40, Y = oy + (k * 71 + Math.sin(time * 2 + k) * 16) % VH; g.fillStyle = `rgba(205,220,255,${.2 * Math.abs(f)})`; g.fillRect(X, Y, 26 + (k % 4) * 9, 1); if (k % 6 === 0) { g.fillStyle = `rgba(150,130,90,${.7 * Math.abs(f)})`; g.fillRect(X, Y + 3, 4, 2); } } },
});
