// 夜明けの城 — ステージ23「時計塔」
// 大きな文字盤の裏側。底の見えない穴の上を、巨大な針が一秒ごとに時を刻む。
// 仕掛け：
//   時計の針 … 針は橋。乗ると、一秒ごとに針といっしょに回る（落ちることはない）。向こう岸に来たら降りる
//   時のレバー … たたく（または E）と6秒だけ時が止まる。針も敵も敵の弾も止まる
//   時刻合わせ … 壁の時計をたたくたびに針が一時間進む。となりの絵と同じ時刻にすると、格子が開く
//   振り子の刃 … 通路を左右に揺れる。止まった時の中では止まる
// 中ボス：秒針の騎士（一秒に一度だけ、恐ろしく速く動く。四回動くと、ぜんまいが切れて止まる）
// ボス：文字盤の主（ふだんは硬い。時のレバーで時を止めると、胸の扉が開いて振り子が見える＝弱い）
'use strict';
const S23 = { a: [0, 0, 0], tick: 0, turn: 0, cd: 0, stop: 0, dial: 3, want: 7, open: false, lev: [], pend: [] };
// 穴と針：c 中心, R 穴の半径, hands [長さ, 一秒に進む角度, 両側か]
const PIT23 = [
  { c: [30.5, 50.5], R: 10, hands: [[10.8, Math.PI / 12, true]] },
  { c: [58.5, 19.5], R: 10, hands: [[10.8, Math.PI / 12, false], [10.8, -Math.PI / 8, false]] },
];
const LEV23 = [[17, 48], [55, 31], [70, 16], [76, 53], [100, 53], [50, 51]];
const DIAL23 = [62, 41];
const tstop = () => window.TSTOP > 0;
const inPit = (px, py) => at(px / TS | 0, (py - 4) / TS | 0) === 'v';
const pitOf = (px, py) => PIT23.findIndex(p => Math.hypot(px / TS - p.c[0], (py - 4) / TS - p.c[1]) < p.R + 1.6);
// 針の上か：中心の丸い台（半径1.5）か、針の幅（1.05マス）の中
function onHand(px, py) { const i = pitOf(px, py); if (i < 0) return -1; const P = PIT23[i], x = px / TS - P.c[0], y = (py - 4) / TS - P.c[1]; if (Math.hypot(x, y) < 1.5) return 9; for (let k = 0; k < P.hands.length; k++) { const [L, , both] = P.hands[k], a = S23.a[i * 2 + k] || 0, u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a); if (Math.abs(v) < 1.05 && (both ? Math.abs(u) : u) < L && (both || u > -.5)) return k; } return -1; }
let PITOK = 0;
{ const m0 = move; move = function (e, dx, dy, hw) {
  if (e !== girl || STAGE !== 23 || pitOf(girl.x, girl.y) < 0) return m0(e, dx, dy, hw);
  // 少女だけは、針の上なら穴の上を歩ける。ふちからは落ちない
  PITOK = 1; try { let hit = false; const x = e.x; if (m0(e, dx, 0, hw)) hit = true; if (inPit(e.x, e.y) && onHand(e.x, e.y) < 0) { e.x = x; hit = true; } const y = e.y; if (m0(e, 0, dy, hw)) hit = true; if (inPit(e.x, e.y) && onHand(e.x, e.y) < 0) { e.y = y; hit = true; } return hit; } finally { PITOK = 0; } }; }
function stopTime(s = 6) { if (S23.cd > 0) return false; S23.cd = s + 5; S23.stop = s; TSTOP = Math.max(TSTOP || 0, s); tone(1200, 200, .7, 'sine', .07); tone(600, 100, .9, 'triangle', .05, .1); shake = Math.max(shake, 4); return true; }
function build23() {
  const m = blankMap(106, 72);
  const pit = (P, x0, y0, x1, y1) => { fillM(m, x0, y0, x1, y0, 'w'); fillM(m, x0, y0 + 1, x1, y1, 'v'); };
  room(m, 2, 44, 14, 57); fillM(m, 15, 49, 18, 51, '.'); pit(0, 19, 39, 42, 61); fillM(m, 19, 47, 20, 53, '.'); fillM(m, 41, 47, 42, 53, '.'); fillM(m, 43, 49, 47, 51, '.');
  room(m, 48, 41, 70, 57); fillM(m, 57, 36, 60, 41, '.'); fillM(m, 57, 40, 60, 40, '='); room(m, 50, 31, 68, 35); fillM(m, 57, 36, 60, 39, '.');
  pit(1, 47, 8, 70, 30); fillM(m, 54, 29, 63, 30, '.'); fillM(m, 54, 31, 63, 31, '.'); fillM(m, 69, 15, 70, 24, '.'); fillM(m, 71, 18, 74, 20, '.');
  room(m, 75, 7, 102, 28); fillM(m, 87, 29, 89, 32, '.'); fillM(m, 87, 30, 89, 30, 'Z'); room(m, 80, 32, 97, 41); fillM(m, 87, 32, 89, 32, '.'); fillM(m, 87, 42, 89, 45, '.'); room(m, 73, 45, 103, 68); fillM(m, 87, 45, 89, 45, '.');
  for (const [x, y] of [[53, 46], [67, 46], [53, 53], [67, 53], [79, 12], [98, 12], [79, 24], [98, 24], [77, 50], [99, 50], [77, 64], [99, 64]]) m[y][x] = 'P';
  m[45][4] = 'W'; m[33][82] = 'W'; m[32][52] = 'W'; for (const [x, y] of [[3, 56], [49, 56], [70, 43], [67, 34], [101, 27], [96, 40], [76, 9]]) m[y][x] = 'c'; for (const [x, y] of [[13, 46], [60, 56], [101, 9], [81, 40]]) m[y][x] = 'o'; m[56][70] = 'k'; m[34][51] = 'k';
  faceWalls(m, 0, 0, 105, 71, '.=Z'); for (const [x, y] of [[8, 44], [23, 39], [38, 39], [52, 41], [69, 41], [54, 31], [52, 8], [66, 8], [79, 7], [97, 7], [85, 32], [94, 32], [77, 45], [98, 45]]) if (m[y][x] === 'w') m[y][x] = 'T';
  return m;
}
// ---- 雑魚：秒針兵 ----
// 一秒に一歩だけ、きっちり前へ突く。動いた直後にたたく
window.makeTickman = (x, y) => mk('tickman', x, y, 32, { k: 0 });
FOES.tickman = {
  kb: 60, fade: 1, hit: n => ({ x: n.x, y: n.y - 18, r: 12 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; if (n.st === 'idle') { if (seesGirl(n, 280)) { n.st = 'tick'; n.t = Math.random() * .5; n.did = 0; } return; }
    const T = 1; if (n.st === 'tick') { if (n.t > T - .5 && !n.did) { n.did = 1; n.dd = [dx / d, dy / d]; n.face = dx >= 0 ? 1 : -1; if (d < 130) teleU(n.x, n.y - 10, Math.atan2(dy, dx), 86, .5); } if (n.t > T) { n.st = 'step'; n.t = 0; n.did = 0; n.k++; if (d < 300) tick23(); } }
    else if (n.st === 'step') { if (n.t < .14) { move(n, n.dd[0] * 540 * dt, n.dd[1] * 540 * dt, 8); if (d < 24) hurtGirl(1, n.x, n.y); } else { n.st = 'tick'; n.t = .14; } }
  },
  draw(n) { g.save(); corpseFade(n); shadow(n.x, n.y, 10); const x = n.x, y = n.y, f = n.face, go = n.st === 'step', ld = n.st === 'tick' && n.did;
    flashDraw(() => { g.fillStyle = '#2a2230'; g.fillRect(x - 6 - (go ? 4 : 0), y - 8, 5, 8); g.fillRect(x + 1 + (go ? 4 : 0), y - 8, 5, 8); Eo('#3a2a1a', x, y - 18, 10.5, 10.5); Eo('#c8a050', x, y - 18, 9.6, 9.6); Eo('#f4ead0', x, y - 18, 7.6, 7.6); for (let k = 0; k < 12; k++) { const a = k * .5236; g.fillStyle = '#4a3a2a'; g.fillRect(x + Math.cos(a) * 6.4 - .6, y - 18 + Math.sin(a) * 6.4 - .6, 1.3, 1.3); } const a = n.k * .5236 - 1.57; Li('#c8302a', 1.6, x, y - 18, x + Math.cos(a) * 6, y - 18 + Math.sin(a) * 6); Eo('#3a2a1a', x, y - 18, 1.4); Po('#5a5470', x - 7, y - 28, x - 4, y - 39, x + 4, y - 39, x + 7, y - 28); g.fillStyle = '#1a1420'; g.fillRect(x - 5, y - 34, 10, 3); g.fillStyle = ld ? '#ff5a3a' : '#ffd27a'; g.fillRect(x - 3 + f * 2, y - 34, 2, 2); g.fillRect(x + 1 + f * 2, y - 34, 2, 2); g.fillStyle = '#c8a050'; g.fillRect(x - 1, y - 43, 2, 5);
      const b = go || ld ? Math.atan2(n.dd ? n.dd[1] : 0, n.dd ? n.dd[0] : f) : f > 0 ? -.5 : Math.PI + .5, L = go ? 34 : ld ? 14 : 22; Li('#6a4428', 3, x + Math.cos(b) * 4, y - 16 + Math.sin(b) * 4, x + Math.cos(b) * (L - 8), y - 16 + Math.sin(b) * (L - 8)); Li('#e0e4f0', 3, x + Math.cos(b) * (L - 8), y - 16 + Math.sin(b) * (L - 8), x + Math.cos(b) * L, y - 16 + Math.sin(b) * L); }, n.flash > 0); g.restore(); },
  defeat(n) { SFX.clank(); n.st = 'dead'; lootMats(n, 6); cardDrop(n, .07); for (let k = 0; k < 8; k++) sparks(n.x, n.y - 18, '#ffd890', 1); },
};
let tkT = -9; const tick23 = (v = 1) => { if (time - tkT < .08) return; tkT = time; tone(1900, 1500, .03, 'square', .022 * v); tone(900, 700, .04, 'triangle', .03 * v); };
// ---- 雑魚：転がる歯車 ----
// 壁で跳ね返りながら転がる。横倒しになって止まったときが狙い目
window.makeCogling = (x, y) => mk('cogling', x, y, 30, { rot: 0 });
FOES.cogling = {
  kb: 80, fade: 1, hit: n => ({ x: n.x, y: n.y - 13, r: 13 }), armor: n => n.st === 'roll' ? { mul: .55, armored: true } : { mul: 1.1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; if (n.st === 'idle') { if (seesGirl(n, 250)) { n.st = 'rise'; n.t = 0; } return; }
    if (n.st === 'rise') { n.rot += dt * n.t * 20; if (n.t > .6) { n.st = 'roll'; n.t = 0; n.k = 0; n.dd = [dx / d, dy / d]; tone(260, 420, .25, 'sawtooth', .03); } }
    else if (n.st === 'roll') { const v = 235; n.rot += dt * 14; const x = n.x, y = n.y; move(n, n.dd[0] * v * dt, 0, 9); const hx = Math.abs(n.x - x) < .01 && Math.abs(n.dd[0]) > .1; move(n, 0, n.dd[1] * v * dt, 9); const hy = Math.abs(n.y - y) < .01 && Math.abs(n.dd[1]) > .1; if (hx) n.dd[0] *= -1; if (hy) n.dd[1] *= -1; if (hx || hy) { n.k++; for (let q = 0; q < 3; q++) sparks(n.x, n.y - 10, '#ffd890', 1); if (d < 260) SFX.clank(); } if (d < 19) hurtGirl(1, n.x, n.y); if (n.t > 2.4 || n.k > 4) { n.st = 'flop'; n.t = 0; } }
    else if (n.st === 'flop') { if (n.t > 1.5) { n.st = 'rise'; n.t = 0; } }
  },
  draw(n) { g.save(); corpseFade(n); shadow(n.x, n.y, 11); const flat = n.st === 'flop' || n.st === 'idle' ? .42 : 1; g.translate(n.x, n.y - 13 * flat); g.scale(1, flat); g.rotate(n.rot);
    flashDraw(() => { for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * .7854); g.fillStyle = '#3a2814'; g.fillRect(-3.4, -15, 6.8, 7); g.fillStyle = '#a87a34'; g.fillRect(-2.4, -14, 4.8, 6); g.restore(); } Eo('#3a2814', 0, 0, 11.5); Eo('#c8963a', 0, 0, 10.5); Eo('#e8c068', -2, -2, 7.5); Eo('#5a3c1a', 0, 0, 6); Eo('#f4ead0', 0, 0, 4.6); Eo(n.st === 'roll' ? '#ff4a2a' : '#8a5a2a', 0, 0, 2.4); }, n.flash > 0); g.restore(); },
  defeat(n) { SFX.clank(); n.st = 'dead'; lootMats(n, 6); cardDrop(n, .06); if (Math.random() < .1) drop('goldgear', n.x, n.y + 8, 1); },
};

// ---- 中ボス：秒針の騎士 ----
window.makeSecondknight = (x, y) => mk('secondknight', x, y, 30000, { st: 'sleep', k: 0, dd: [0, 1] });
FOES.secondknight = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [11, ['tickman', 'tickman']], [9, ['tickman', 'cogling', 'tickman']]] }, hit: n => ({ x: n.x, y: n.y - 34, r: 23 }),
  armor: n => n.st === 'daze' ? { mul: 2, armored: false } : { mul: .8, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; if (n.st === 'sleep') { wakeMid(n); return; } if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'wait'; n.t = 0; n.k = 0; } return; }
    const p = P3(n), T = [1, .82, .66][p - 1]; if (n.st === 'daze') { if (n.t > n.dz) { n.st = 'wait'; n.t = 0; n.k = 0; } return; }
    if (n.st === 'wait') { if (!n.aim && n.t > T * .35) { n.aim = 1; const lead = p >= 2 ? .3 : 0, a = Math.atan2(dy + (girl.vy || 0) * lead, dx + (girl.vx || 0) * lead); n.dd = [Math.cos(a), Math.sin(a)]; n.face = n.dd[0] >= 0 ? 1 : -1; n.mode = n.k === 3 ? 'spin' : d > 210 ? 'throw' : 'cut'; if (n.mode === 'cut') teleU(n.x, n.y - 10, a, 250, T * .65); else if (n.mode === 'spin') rings.push({ x: n.x, y: n.y, r: 104, t: 0, dur: T * .65, warn: true }); }
      if (n.t > T) { n.t = 0; n.aim = 0; n.st = n.mode; n.did = 0; tick23(2); } }
    else if (n.st === 'cut') { const hit = move(n, n.dd[0] * 1150 * dt, n.dd[1] * 1150 * dt, 16); if (d < 42) hurtGirl(2, n.x, n.y); for (let q = 0; q < 2; q++) parts.push({ x: n.x, y: n.y - 20 - q * 14, vx: 0, vy: 0, life: .3, col: 'rgba(200,220,255,.7)', g: 0, s: 5 }); if (n.t > .2 || hit) { SFX.swing(); next(n); if (p >= 2) fanShot(n.x, n.y - 26, Math.atan2(dy, dx), 3 + p, 210, .22, { col: '#cfe0ff', r: 5 }); } }
    else if (n.st === 'throw') { if (!n.did) { n.did = 1; for (let k = 0; k < 2 + p; k++) lineShot(n.x, n.y - 12, Math.atan2(dy, dx) + (k - (1 + p) / 2) * .22, 380, .42, 2); } if (n.t > .5) next(n); }
    else if (n.st === 'spin') { if (!n.did) { n.did = 1; SFX.slam(); shake = 9; if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 104) hurtGirl(2, n.x, n.y); ringShot(n.x, n.y - 24, 12, 165, 0, { col: '#ffd890', r: 5 }); if (p >= 2) later(.25, () => n.hp > 0 && ringShot(n.x, n.y - 24, 12, 165, .26, { col: '#ffd890', r: 5 })); } if (n.t > .4) { daze(n, 2.8 - p * .25); } }
    function next(n) { n.st = 'wait'; n.t = 0; n.k++; }
  },
  draw(n) { const x = n.x, y = n.y, dead = n.hp <= 0, sl = n.st === 'sleep', hurt = n.st === 'daze', f = n.face, spin = n.st === 'spin'; Eo('rgba(0,0,0,.4)', x, y, 27, 9);
    flashDraw(() => { if (dead) { Eo('#4a4660', x, y - 8, 30, 9); Eo('#f4ead0', x + 6, y - 13, 9, 7); return; } const dn = hurt || sl ? 6 : 0; g.fillStyle = '#26203a'; g.fillRect(x - 13, y - 22 + dn, 9, 22 - dn); g.fillRect(x + 4, y - 22 + dn, 9, 22 - dn); g.fillStyle = '#6a6488'; g.fillRect(x - 13, y - 9, 9, 4); g.fillRect(x + 4, y - 9, 9, 4); Po('#7a2038', x - f * 6, y - 52 + dn, x - f * 30 + Math.sin(time * 3) * 3, y - 16, x - f * 22, y - 6, x - f * 2, y - 22); Po('#34305a', x - 20, y - 54 + dn, x + 20, y - 54 + dn, x + 14, y - 20 + dn, x - 14, y - 20 + dn); Po('#5a5690', x - 17, y - 52 + dn, x, y - 52 + dn, x - 2, y - 22 + dn, x - 11, y - 22 + dn); Eo('#c8a050', x, y - 38 + dn, 12); Eo('#f4ead0', x, y - 38 + dn, 10); const a = (n.k || 0) * 1.5708 - 1.5708; for (let k = 0; k < 4; k++) { const b = k * 1.5708 - 1.5708; Li('#4a3a2a', 1.6, x + Math.cos(b) * 7, y - 38 + dn + Math.sin(b) * 7, x + Math.cos(b) * 9, y - 38 + dn + Math.sin(b) * 9); } Li('#c8302a', 2, x, y - 38 + dn, x + Math.cos(a) * 8, y - 38 + dn + Math.sin(a) * 8); for (const s of [-1, 1]) { Eo('#26203a', x + s * 21, y - 50 + dn, 9, 8); Eo('#6a66a0', x + s * 21, y - 52 + dn, 7, 5); } Po('#34305a', x - 11, y - 56 + dn, x - 12, y - 72 + dn, x, y - 80 + dn, x + 12, y - 72 + dn, x + 11, y - 56 + dn); Po('#6a66a0', x - 9, y - 58 + dn, x - 10, y - 71 + dn, x, y - 78 + dn, x - 1, y - 58 + dn); g.fillStyle = '#0e0a18'; g.fillRect(x - 8, y - 68 + dn, 16, 4); g.fillStyle = sl ? '#3a3450' : hurt ? '#6a6480' : '#ff5a3a'; g.fillRect(x - 5 + f * 2, y - 68 + dn, 3, 3); g.fillRect(x + 2 + f * 2, y - 68 + dn, 3, 3); g.fillStyle = '#c8a050'; g.fillRect(x - 1.5, y - 92 + dn, 3, 13);
      // 秒針の剣
      const b = hurt || sl ? 1.4 : spin ? time * 30 : n.st === 'cut' ? Math.atan2(n.dd[1], n.dd[0]) : n.aim ? Math.atan2(n.dd[1], n.dd[0]) + 2.4 * f : f > 0 ? -.9 : Math.PI + .9; const hx = x + f * 20, hy = y - 38 + dn; Li('#1a1428', 7, hx, hy, hx + Math.cos(b) * 64, hy + Math.sin(b) * 64); Li('#c8302a', 4, hx, hy, hx + Math.cos(b) * 63, hy + Math.sin(b) * 63); Li('#ff9a8a', 1.4, hx, hy, hx + Math.cos(b) * 60, hy + Math.sin(b) * 60); Eo('#c8a050', hx + Math.cos(b) * 12, hy + Math.sin(b) * 12, 5); }, n.flash > 0); if (hurt) stars(x, y - 94); },
  defeat(n) { midDefeat(n, 'sickle_13'); },
};

// ---- ボス：文字盤の主 ----
window.makeDialmaster = (x, y) => mk('dialmaster', x, y, 90000, { st: 'sleep', hr: 0, mn: 0, op: 0, wasP: 1 });
const RV = []; // 巻き戻る弾
FOES.dialmaster = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0 && !tstop(), sum: [[14, ['tickman', 'tickman']], [12, ['cogling', 'tickman', 'cogling']], [10, ['tickman', 'cogling', 'tickman', 'cogling']]] },
  hit: n => ({ x: n.x, y: n.y - 58, r: 40 }), armor: n => S23.stop > 0 ? { mul: 2.4, armored: false } : n.st === 'daze' ? { mul: 1.8, armored: false } : { mul: .8, armored: true },
  update: brainU({
    hour: { w: 1.6, start(n, dx, dy) { n.k = 0; n.aim = Math.round(Math.atan2(dy, dx) / .5236) * .5236; fan23(n); }, run(n, dt, dx, dy, d, p) { const df = Math.atan2(Math.sin(n.aim - n.hr), Math.cos(n.aim - n.hr)); n.hr += df * Math.min(1, dt * 9); if (n.t > 1.05 && n.k < p) { n.k++; n.t = .1; n.aim = Math.round(Math.atan2(dy, dx) / .5236) * .5236; fan23(n); tick23(2); return false; } return n.t > 1.4; } },
    numeral: { w: 1.2, run(n, dt, dx, dy, d, p) { if (n.did < 4 + p && n.t > .3 + n.did * .5) { const q = n.did, r = 74 + (q % 3) * 58, P = []; for (let k = 0; k < 12; k++) if ((k + q) % 3 !== 0 || p >= 3 && (k + q) % 4) P.push([n.x + Math.cos(k * .5236) * r, n.y + Math.sin(k * .5236) * r * .82]); eruptAt(P.filter(([a, b]) => inRect(a, b, [73, 46, 103, 68])), 30, .85, 2, '#ffe0a0'); n.did++; n.mn += .5236; tick23(2); } return n.t > 1.2 + (4 + p) * .5; } },
    rewind: { w: 1.3, start: () => { tone(300, 900, .6, 'triangle', .05); }, run(n, dt, dx, dy, d, p) { if (n.did < 2 + p && n.t > .3 + n.did * .28) { const L0 = fshots.length; ringShot(n.x, n.y - 56, 13 + p * 2, 175, n.did * .24, { col: n.did % 2 ? '#a8c8ff' : '#ffd890', r: 5, life: 5 }); for (let k = L0; k < fshots.length; k++) RV.push({ s: fshots[k], t: 0, vx: fshots[k].vx, vy: fshots[k].vy }); n.did++; } n.mn -= dt * 6; return n.t > 3.4; } },
    pend: { w: 1.2, when: (n, d, p) => p >= 2, start(n) { S23.bl = { t: 0, dur: 4.6, x: girl.x, a: 0 }; tone(180, 160, .8, 'sine', .07); }, run: n => n.t > 2.2 },
    rush: { w: 1.1, start(n, dx, dy, d) { n.k = 0; n.dd = [dx / d, dy / d]; teleU(n.x, n.y - 10, Math.atan2(dy, dx), 260, .7); rings.push({ x: n.x + dx / d * Math.min(d, 200), y: n.y + dy / d * Math.min(d, 200), r: 70, t: 0, dur: .8, warn: true }); }, run(n, dt, dx, dy, d, p) { if (n.t < .7) return false; if (n.t < .95) { move(n, n.dd[0] * 760 * dt, n.dd[1] * 760 * dt, 24); if (d < 52) hurtGirl(2, n.x, n.y); return false; } if (!n.did) { n.did = 1; SFX.slam(); shake = 10; if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 78) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, 240, 190, 1); } if (n.k < p - 1 && n.t > 1.25) { n.k++; n.did = 0; n.t = .15; n.dd = [dx / d, dy / d]; teleU(n.x, n.y - 10, Math.atan2(dy, dx), 260, .55); return false; } return n.t > 1.6; } },
    accel: { w: 1, when: (n, d, p) => p >= 3, run(n, dt, dx, dy, d) { n.hr += dt * 9; n.mn += dt * 15; if (n.did < 34 && n.t > .5 + n.did * .075) { const a = n.did * .5236 + n.t; for (const o of [0, 3.1416]) fshot(n.x, n.y - 56, Math.cos(a + o) * 180, Math.sin(a + o) * 180, { col: '#ff9a6a', r: 5, life: 4 }); if (n.did % 3 === 0) tick23(1.4); n.did++; } return n.t > 3.4; } },
  }, { always(n, dt, dx, dy, d, p) { if (p > n.wasP) { n.wasP = p; shake = 11; SFX.boom(); fshots.length = 0; RV.length = 0; for (let k = 0; k < 40; k++) sparks(n.x, n.y - 60, k % 2 ? '#ffe29a' : '#a8c8ff', 1); shockwave(n.x, n.y, 240, 190, 1); S23.cd = Math.min(S23.cd, 2); } if (n.st === 'idle') { n.hr += dt * .5; n.mn += dt * 2; } }, walk(n, dt, dx, dy, d, p) { if (d > 120) move(n, dx / d * (44 + p * 10) * dt, dy / d * (44 + p * 10) * dt, 24); } }),
  draw(n) { const x = n.x, y = n.y, dead = n.hp <= 0, sl = n.st === 'sleep', p = dead ? 3 : P3(n), op = S23.stop > 0 && !dead ? 1 : n.st === 'daze' ? .8 : 0; n.op += (op - n.op) * .2; const cy = y - 58, bob = sl || dead ? 0 : Math.sin(time * 2) * 2; Eo('rgba(0,0,0,.45)', x, y, 46, 15);
    flashDraw(() => { const w = n.st === 'idle' ? Math.sin(time * 5) * 5 : 0; for (const s of [-1, 1]) { Li('#1e1828', 11, x + s * 18, y - 26, x + s * 27, y - 13 - s * w * .5, x + s * 25, y - 2 - Math.max(0, s * w)); Li('#a8803a', 6, x + s * 18, y - 26, x + s * 27, y - 13 - s * w * .5, x + s * 25, y - 2 - Math.max(0, s * w)); Eo('#4a3820', x + s * 27, y - 1 - Math.max(0, s * w), 11, 5); }
      // 腕：時計の針
      if (!dead) { const A = [[n.hr, 58, '#2e2a4a', '#7a76b0'], [n.mn, 74, '#5a1a20', '#d8483a']]; for (const [a, L, c0, c1] of A) { const X = x + Math.cos(a) * L, Y = cy + bob + Math.sin(a) * L * .85, bx = x + Math.cos(a) * 34, by = cy + bob + Math.sin(a) * 34 * .85, px = -Math.sin(a), py = Math.cos(a); Li(c0, 9, bx, by, X, Y); Li(c1, 5, bx, by, X, Y); Po(c0, X + px * 11, Y + py * 11, X + Math.cos(a) * 22, Y + Math.sin(a) * 20, X - px * 11, Y - py * 11); Po(c1, X + px * 7, Y + py * 7, X + Math.cos(a) * 17, Y + Math.sin(a) * 15, X - px * 7, Y - py * 7); } }
      const Y = cy + bob; Eo('#1e1828', x, Y, 45); Eo('#8a6428', x, Y, 43); Eo('#c8983e', x, Y, 41); Eo('#6a4a1e', x, Y, 36.5); Eo(p >= 3 ? '#f0c8a0' : '#f4ead0', x, Y, 35); for (let k = 0; k < 12; k++) { const a = k * .5236; Li('#3a2a20', k % 3 ? 2 : 4, x + Math.cos(a) * 28, Y + Math.sin(a) * 28, x + Math.cos(a) * 33, Y + Math.sin(a) * 33); } Eo('rgba(255,255,255,.35)', x - 13, Y - 15, 15, 8, -.6);
      // 胸の扉と振り子
      const o = n.op; g.fillStyle = '#1a1018'; g.fillRect(x - 13, Y - 4, 26, 30); if (o > .05) { const q = Math.sin(time * (S23.stop > 0 ? 0 : 4)) * .5; Li('#ffe29a', 2, x, Y - 3, x + Math.sin(q) * 18, Y + 15); Eo(`rgba(255,190,90,${.5 * o})`, x + Math.sin(q) * 18, Y + 16, 13); Eo('#ff8a3a', x + Math.sin(q) * 18, Y + 16, 7); Eo('#fff0c0', x + Math.sin(q) * 18 - 1, Y + 15, 4); } for (const s of [-1, 1]) { const W = 13 * (1 - o * .82); g.fillStyle = '#7a5428'; g.fillRect(s > 0 ? x + 13 - W : x - 13, Y - 4, W, 30); g.fillStyle = '#a87838'; g.fillRect(s > 0 ? x + 13 - W : x - 13, Y - 4, W, 3); g.fillStyle = '#e8c050'; if (o < .5) g.fillRect(x + s * 3 - 1, Y + 9, 2, 4); }
      // 目
      if (sl || dead) for (const s of [-1, 1]) Li('#3a2a20', 3, x + s * 7, Y - 14, x + s * 17, Y - 13); else for (const s of [-1, 1]) { Po('#2a1a18', x + s * 5, Y - 12, x + s * 19, Y - 21, x + s * 20, Y - 11, x + s * 8, Y - 7); Eo(p >= 3 ? '#ff4a2a' : p >= 2 ? '#ffa03a' : '#8ac8ff', x + s * 13 + n.face * 1.5, Y - 13, 4, 3.4); } Po('#1e1828', x - 24, Y - 40, x - 19, Y - 60, x - 8, Y - 48, x, Y - 66, x + 8, Y - 48, x + 19, Y - 60, x + 24, Y - 40); Po('#d8a848', x - 21, Y - 41, x - 18, Y - 55, x - 8, Y - 45, x, Y - 61, x + 8, Y - 45, x + 18, Y - 55, x + 21, Y - 41);
      if (p >= 2) { Li('#2a1a18', 1.6, x + 22, Y - 24, x + 13, Y - 26, x + 9, Y - 33); Li('#2a1a18', 1.6, x - 30, Y + 8, x - 21, Y + 13, x - 24, Y + 22); } if (p >= 3) { Li('#2a1a18', 2, x + 32, Y + 6, x + 20, Y + 4, x + 24, Y + 19, x + 15, Y + 28); if (Math.random() < .3 && !dead) sparks(x + RU(-25, 25), Y + RU(-20, 20), '#ffb060', 1); } }, n.flash > 0); if (n.st === 'daze') stars(x, y - 128); },
  defeat(n) { RV.length = 0; S23.bl = null; bossDown(n); for (let k = 0; k < 12; k++) tone(196, 190, 1.2, 'sine', .05, k * .32); },
};
const fan23 = n => { for (const o of [-.22, 0, .22]) lineShot(n.x, n.y - 20, n.aim + o, 440, .9, 2); };

function lever23(i) { const l = S23.lev[i]; if (S23.cd > 0 || tstop()) { SFX.clank(); return; } l.t = .6; stopTime(SK.bossOn && !SK.bossDead ? 4.5 : 6); }
defineStage(23, {
  build: build23, start: [5, 53], cp: [5.5, 46.7], benches: [[4, 45, 5.5, 46.7], [82, 33, 83.5, 34.7], [52, 32, 53.5, 33.7]],
  loot: { '3,56': 'card', '49,56': 'goldgear', '70,43': 'card', '67,34': 'card', '101,27': 'w:laser_13', '96,40': 'card', '76,9': 'goldgear' },
  spawn(E) { E(makeTickman, [[11, 53], [17, 50], [51, 49], [57, 45], [63, 50], [69, 54], [58, 54], [62, 33], [72, 19]]); E(makeCogling, [[12, 48], [45, 50], [60, 47], [66, 44], [55, 51], [65, 33], [84, 38]]); E(makeBat, [[26, 45], [35, 56], [52, 14], [64, 24], [55, 26]]); E(makeGolem, [[70, 48], [92, 37]]); E(makeStoneimp, [[52, 44], [68, 51], [90, 39]]); },
  mid: { make: (x, y) => makeSecondknight(x, y), at: [90, 18] }, boss: { make: (x, y) => makeDialmaster(x, y), at: [88, 57] }, arena: [73, 45, 103, 68], needMid: true, stairs: [88, 48],
  lantern: 130, ambient: .66, tint: 'rgba(60,70,140,.05)',
  solid: c => c === 'v' ? !PITOK : c === '=' ? !S23.open : undefined, sight: c => c === 'v' || c === '=' ? false : undefined,
  tile(gg, x, y, c) { const X = x * TS, Y = y * TS, th = lookTheme(23); if (c === '=') { gg.drawImage(th.f, x % 8 * TS, y % 8 * TS, TS, TS, X, Y, TS, TS); return true; } if (c !== 'v') return false; gg.fillStyle = '#07060d'; gg.fillRect(X, Y, TS, TS); const P = PIT23[y > 36 ? 0 : 1], d = Math.hypot(x + .5 - P.c[0], y + .5 - P.c[1]); gg.fillStyle = `rgba(120,96,60,${Math.max(0, .16 - d * .012)})`; gg.fillRect(X, Y, TS, TS); const u = at(x, y - 1); if (u !== 'v') { gg.fillStyle = '#3e3244'; gg.fillRect(X, Y, TS, 13); gg.fillStyle = '#6a5a6a'; gg.fillRect(X, Y, TS, 3); gg.fillStyle = 'rgba(0,0,0,.4)'; gg.fillRect(X, Y + 13, TS, 8); } return true; },
  onStart() { Object.assign(S23, { a: [Math.PI / 4, 0, Math.PI / 2 + Math.PI / 12 * 2, -Math.PI / 4], tick: 0, turn: 0, cd: 0, stop: 0, dial: Math.random() * 12 | 0, open: false, bl: null }); S23.want = (S23.dial + 3 + (Math.random() * 7 | 0)) % 12; S23.lev = LEV23.map(([x, y]) => ({ x: TC(x), y: TC(y), t: 0 })); RV.length = 0; TSTOP = 0; HOOK.shotThru = c => c === 'v' || c === '='; },
  onRespawn() { Object.assign(S23, { cd: 0, stop: 0, bl: null }); RV.length = 0; TSTOP = 0; HOOK.shotThru = c => c === 'v' || c === '='; },
  update(dt) {
    S23.cd = Math.max(0, S23.cd - dt); S23.stop = Math.max(0, S23.stop - dt); if (mode !== 'play') return; const frozen = tstop();
    // 針：一秒ごとに、すっと回る。乗っている少女もいっしょに
    if (!frozen) { S23.tick += dt; if (S23.tick >= 1) { S23.tick -= 1; S23.turn = .22; if (pitOf(girl.x, girl.y) >= 0) tick23(1.5); }
      if (S23.turn > 0) { const s = Math.min(dt, S23.turn); S23.turn -= s; const i = pitOf(girl.x, girl.y), on = i >= 0 && inPit(girl.x, girl.y) ? onHand(girl.x, girl.y) : -1; PIT23.forEach((P, q) => P.hands.forEach((h, k) => { const da = h[1] * s / .22; S23.a[q * 2 + k] += da; if (q === i && k === on) { const cx = P.c[0] * TS, cy = P.c[1] * TS + 4; let x = girl.x - cx, y = girl.y - cy; const rr = Math.hypot(x, y), lim = 10.2 * TS; if (rr > lim) { x *= lim / rr; y *= lim / rr; } girl.x = cx + x * Math.cos(da) - y * Math.sin(da); girl.y = cy + x * Math.sin(da) + y * Math.cos(da); } })); } }
    // レバーと時計
    S23.lev.forEach((l, i) => { l.t = Math.max(0, l.t - dt); if (S23.cd <= 0 && !frozen && hitU(l.x, l.y - 14, 36)) lever23(i); });
    S23.dcd = Math.max(0, (S23.dcd || 0) - dt); if (!S23.open && S23.dcd <= 0 && hitU(TC(DIAL23[0]), TC(DIAL23[1]) + 18, 40)) dial23();
    // 振り子の刃（通路）とボスの振り子
    if (!frozen) S23.pt = (S23.pt || 0) + dt; const pt = S23.pt || 0;
    for (const [x, y, r, o] of BLADE23) { const X = TC(x) + Math.sin(pt * 1.9 + o) * r, Y = TC(y); if (!frozen && Math.hypot(girl.x - X, girl.y - 8 - Y) < 22) hurtGirl(2, X, Y); }
    const B = S23.bl; if (B && !frozen) { B.t += dt; const u = B.t - 1; if (u > 0) { const k = Math.sin(u * 3.2), X = (88.5 + k * 13.5) * TS; B.X = X; if (Math.abs(girl.x - X) < 26 && Math.abs(Math.cos(u * 3.2)) > .12) hurtGirl(2, X, girl.y); } if (B.t > B.dur) S23.bl = null; }
    // 巻き戻る弾：止まって、出てきた道を戻る
    for (let i = RV.length - 1; i >= 0; i--) { const r = RV[i]; if (!fshots.includes(r.s)) { RV.splice(i, 1); continue; } if (frozen) continue; r.t += dt; const k = r.t < .95 ? 1 : r.t < 1.45 ? 0 : -1.25; r.s.vx = r.vx * k; r.s.vy = r.vy * k; if (r.t > 2.5) r.s.life = 0; }
  },
  interact(L) { S23.lev.forEach((l, i) => L.push({ p: [l.x, l.y + 12], act: () => lever23(i) })); if (!S23.open) L.push({ p: [TC(DIAL23[0]), TC(DIAL23[1]) + 22], act: dial23 }); },
  objs(objs) {
    // 穴の上の針
    PIT23.forEach((P, i) => { const cx = P.c[0] * TS, cy = P.c[1] * TS + 4; if (!seenU(cx, cy, 380)) return; objs.push({ y: -1e5, d: () => { for (const [gx, gy, r, n, v] of [[-4.6, -4.4, 3.4, 14, .25], [4.9, -3.6, 2.7, 11, -.32], [-3.4, 5.2, 2.9, 12, -.3], [4.6, 4.8, 3.6, 15, .24], [.4, -7.4, 1.8, 9, .5], [-8, .8, 1.7, 9, -.5]]) { const R = r * TS, q = (S23.pt || 0) * v; g.save(); g.translate(cx + gx * TS, cy + gy * TS); g.rotate(q); g.fillStyle = '#2c2126'; for (let k = 0; k < n; k++) { g.rotate(6.2832 / n); g.fillRect(R - 3, -7, 13, 14); } g.beginPath(); g.arc(0, 0, R, 0, 7); g.arc(0, 0, R * .66, 0, 7, true); g.fill(); g.fillStyle = '#3d2e2c'; g.beginPath(); g.arc(0, 0, R - 5, 0, 7); g.arc(0, 0, R * .72, 0, 7, true); g.fill(); g.fillStyle = '#2c2126'; for (let k = 0; k < 4; k++) { g.rotate(1.5708); g.fillRect(-6, 0, 12, R * .7); } g.fillStyle = '#4a3830'; g.beginPath(); g.arc(0, 0, R * .2, 0, 7); g.fill(); g.restore(); }
      g.strokeStyle = 'rgba(200,160,90,.16)'; g.lineWidth = 6; for (const r of [.55, .95]) { g.beginPath(); g.arc(cx, cy, P.R * TS * r, 0, 7); g.stroke(); } for (let k = 0; k < 12; k++) { const a = k * .5236; g.fillStyle = 'rgba(220,180,110,.3)'; g.save(); g.translate(cx + Math.cos(a) * P.R * TS * .86, cy + Math.sin(a) * P.R * TS * .86); g.rotate(a); g.fillRect(-14, -4, 28, k % 3 ? 5 : 9); g.restore(); }
      P.hands.forEach((h, k) => { const a = S23.a[i * 2 + k], L = h[0] * TS, x0 = h[2] ? -L : 0; g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x0 + 6, -26, L - x0, 66); g.fillStyle = '#20182a'; g.fillRect(x0, -36, L - x0, 72); const C = k ? ['#5a3038', '#7e4450', '#a8646c'] : ['#4a4468', '#645e88', '#8a84b0']; g.fillStyle = C[0]; g.fillRect(x0 + 2, -34, L - x0 - 4, 68); for (let q = x0 + 4; q < L - 20; q += 34) { g.fillStyle = C[1]; g.fillRect(q, -30, 31, 60); g.fillStyle = C[2]; g.fillRect(q, -30, 31, 2); g.fillStyle = '#c8a050'; for (const s of [-24, 22]) { g.fillRect(q + 4, s, 3, 3); g.fillRect(q + 24, s, 3, 3); } } g.fillStyle = '#c8a050'; g.fillRect(x0, -36, L - x0, 4); g.fillRect(x0, 32, L - x0, 4); g.fillStyle = 'rgba(255,220,130,.75)'; for (const s of h[2] ? [-1, 1] : [1]) { g.beginPath(); g.moveTo(s * (L - 34), -15); g.lineTo(s * (L - 8), 0); g.lineTo(s * (L - 34), 15); g.fill(); } g.restore(); });
      Eo('#20182a', cx, cy, 52); Eo('#8a6428', cx, cy, 49); Eo('#c8983e', cx, cy, 45); Eo('#6a4a1e', cx, cy, 30); Eo('#a87c34', cx, cy, 27); for (let k = 0; k < 6; k++) { const a = k * 1.047; Eo('#5a3c18', cx + Math.cos(a) * 37, cy + Math.sin(a) * 37, 3.4); } } }); });
    // 時のレバー
    for (const l of S23.lev) if (seenU(l.x, l.y)) objs.push({ y: l.y + 4, d: () => { const rdy = S23.cd <= 0, k = l.t > 0 || S23.stop > 0 ? 1 : -1; Eo('rgba(0,0,0,.4)', l.x, l.y + 3, 14, 5); g.fillStyle = '#2e2838'; g.fillRect(l.x - 12, l.y - 8, 24, 10); g.fillStyle = '#6a6078'; g.fillRect(l.x - 12, l.y - 8, 24, 3); Li('#2a2430', 6, l.x, l.y - 7, l.x + k * 13, l.y - 27); Li('#c8b8a0', 3, l.x, l.y - 7, l.x + k * 13, l.y - 27); Eo(rdy ? '#4a9aff' : '#5a5468', l.x + k * 13, l.y - 28, 6); if (rdy) Eo('#d8f0ff', l.x + k * 13 - 1.5, l.y - 30, 2.4); Eo('#c8a050', l.x, l.y - 38 - (rdy ? Math.sin(time * 4) * 2 : 0), 0); if (!rdy) { g.strokeStyle = 'rgba(120,190,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(l.x, l.y - 44, 7, -1.57, -1.57 + 6.283 * (1 - S23.cd / 11)); g.stroke(); } } });
    // 時刻合わせの時計と、答えの絵
    const X = TC(DIAL23[0]), Y = (DIAL23[1]) * TS + 6; if (seenU(X, Y, 120)) objs.push({ y: Y + 27, d: () => { const face = (x, r, h, c) => { Eo('#2a1e14', x, Y, r + 4); Eo(c, x, Y, r + 2.5); Eo('#f4ead0', x, Y, r); for (let k = 0; k < 12; k++) { const a = k * .5236; g.fillStyle = '#4a3a2a'; g.fillRect(x + Math.cos(a) * (r - 3) - 1, Y + Math.sin(a) * (r - 3) - 1, k % 3 ? 1.6 : 2.6, k % 3 ? 1.6 : 2.6); } const a = h * .5236 - 1.5708; Li('#8a2a24', 3.4, x, Y, x + Math.cos(a) * (r - 6), Y + Math.sin(a) * (r - 6)); Eo('#3a2a1a', x, Y, 2.4); }; face(X, 19, S23.dial, S23.open ? '#7ad07a' : '#c8a050'); g.fillStyle = '#4a3420'; g.fillRect(X + 32, Y - 20, 40, 40); g.fillStyle = '#28304e'; g.fillRect(X + 35, Y - 17, 34, 34); face(X + 52, 11, S23.want, '#a8b8e0'); Eo('#f8f0c8', X + 40, Y - 12, 2.6); if (!S23.open && (time * 2 | 0) % 2) { g.strokeStyle = 'rgba(255,226,140,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, 24, 0, 7); g.stroke(); } } });
    if (!S23.open) for (let x = 57; x <= 60; x++) if (seenU(TC(x), TC(40))) objs.push({ y: 41 * TS, d: () => { const a = x * TS, b = 40 * TS; for (let k = 0; k < 4; k++) { g.fillStyle = '#1c1624'; g.fillRect(a + 1 + k * 8, b - 14, 6, 46); g.fillStyle = '#8a84b0'; g.fillRect(a + 2 + k * 8, b - 14, 3, 46); } g.fillStyle = '#c8a050'; g.fillRect(a, b, TS, 4); g.fillRect(a, b + 18, TS, 4); } });
    // 振り子の刃
    const blade = (x, y, top, s = 1) => { Li('#2a2430', 5, top, y - 250, x, y - 26 * s); Li('#8a8498', 2, top, y - 250, x, y - 26 * s); Eo('rgba(0,0,0,.35)', x, y + 6, 24 * s, 7); g.fillStyle = '#2a2430'; g.beginPath(); g.arc(x, y - 18 * s, 25 * s, .1, 3.04); g.fill(); g.fillStyle = '#b8c0d0'; g.beginPath(); g.arc(x, y - 19 * s, 22 * s, .1, 3.04); g.fill(); g.fillStyle = '#eef4ff'; g.beginPath(); g.arc(x, y - 19 * s, 22 * s, 1, 2.6); g.fill(); g.fillStyle = '#7a5428'; g.fillRect(x - 20 * s, y - 24 * s, 40 * s, 6); };
    const pt = S23.pt || 0; for (const [x, y, r, o] of BLADE23) if (seenU(TC(x), TC(y), 160)) objs.push({ y: TC(y) + 8, d: () => blade(TC(x) + Math.sin(pt * 1.9 + o) * r, TC(y), TC(x)) });
    const B = S23.bl; if (B) objs.push({ y: 1e6, d: () => { if (B.t < 1) { const a = .2 + .2 * Math.sin(time * 20); g.fillStyle = `rgba(255,80,60,${a})`; g.fillRect(74 * TS, 46 * TS, 5 * TS, 23 * TS); g.fillRect(98 * TS, 46 * TS, 5 * TS, 23 * TS); return; } for (let y = 48; y < 69; y += 5) blade(B.X || 0, y * TS, 88.5 * TS, 1.15); } });
    if (tstop()) objs.push({ y: 1e6, d: () => { g.fillStyle = 'rgba(120,150,255,.06)'; g.fillRect(cam.x, cam.y, VW, VH); } });
  },
  lights(L) { PIT23.forEach(P => L.push({ x: P.c[0] * TS, y: P.c[1] * TS, r: 330 })); for (const l of S23.lev) if (seenU(l.x, l.y, 60)) L.push({ x: l.x, y: l.y - 20, r: 60 }); for (const [x, y] of [[62, 42], [88, 9], [88, 24], [57, 53]]) L.push({ x: TC(x), y: TC(y), r: 130 }); if (SK.bossOn) L.push({ x: TC(88), y: TC(57), r: 450 }); },
  glow(G) { for (const l of S23.lev) if (S23.cd <= 0) G.push({ x: l.x - 13, y: l.y - 28, r: 26, c: 'rgba(80,160,255,.28)' }); },
});
const BLADE23 = [[45, 50, 42, 0], [58.5, 38, 50, 1.6], [72.5, 19, 40, .8]]; // [x, y, 揺れ幅, ずれ]
function dial23() { if (S23.open || (S23.dcd || 0) > 0) return; S23.dcd = .32; S23.dial = (S23.dial + 1) % 12; tick23(2); if (S23.dial === S23.want) later(.55, () => { if (S23.open || S23.dial !== S23.want) return; S23.open = true; reachT = -1; dirty = true; SFX.gate(); for (let k = 0; k < 4; k++) tone(392, 385, 1, 'sine', .06, k * .4); }); }
