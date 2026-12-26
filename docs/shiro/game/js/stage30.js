// 夜明けの城 — ステージ30「王の間」（最後の面）：地図と道中・中ボス
// 道のり：玄関（鍵の大扉）→ 壊す試練 → 光の試練 → 直す試練 → 人形の舞踏会（中ボス）→ 肖像の回廊 → 王の間
//        → 王の案内で隠し通路 → 鏡の間（本当の最後）→ 朝
//   壊す試練 … 四つの炉を壊すと格子が開く。炉は炎の腕を回す
//   光の試練 … 鏡をたたいて（操作ボタンでも）向きを変え、朝日の筋を日の錠まで届ける
//   直す試練 … 壊れた機械を歯車で直すと味方になる。三つの波をしのぐ。直した機械は、王との戦いで大砲を運んでくる
//   肖像の回廊 … 影の兵は、朝日の帯の中でだけ傷つき、溶ける
// 王は king30.js、鏡の間から先は mirror30.js、見た目と報酬は ch3g.js
'use strict';
const S30 = { ph: 0, key: 0, open: [], sun: 0, spd: 1, rdt: 1 / 60, mir: [], beam: [], lock: 0, bot: [], wave: 0, wT: 0, kf: 1, kd: 0, npc: null, dl: null, ui: null, dev: null, arm: null, sky: 0, scene: 0, t: 0, dead: 0, t0: 0 };
const AR30 = [24, 22, 64, 39], MR30 = [72, 10, 104, 37], BALL30 = [18, 67, 54, 94], HALL30 = [4, 43, 14, 94], OFF30 = [0, 0, -1, -1];
// 扉：[x0,y0,x1,y1]
const G30 = { key: [25, 112, 26, 114], a: [55, 108, 57, 110], b: [70, 96, 72, 98], c: [55, 82, 57, 84], d: [15, 78, 17, 80], thr: [43, 19, 45, 21], mir: [87, 38, 89, 40] };
const gate30 = (x, y) => { for (const k in G30) { const r = G30[k]; if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return k; } return null; };
const isOpen30 = k => S30.open.includes(k);
function open30(k) { if (isOpen30(k)) return; S30.open.push(k); const r = G30[k]; dirty = true; window.dirtyX = 0; SFX.gate(); shake = Math.max(shake, 5); for (let i = 0; i < 14; i++) puffU(TC(r[0]) + RU(0, (r[2] - r[0]) * TS), TC(r[1]) + RU(0, (r[3] - r[1]) * TS), 1, '#d8c0a0', 60, 60); }
function reset30() { Object.assign(S30, { ph: 0, key: 0, open: [], sun: 0, spd: 1, mir: MIR30.map(([tx, ty, k]) => ({ tx, ty, k, sp: 0, cd: 0 })), beam: [], lock: 0, bot: BOT30.map(([x, y]) => ({ x: TC(x), y: TC(y) + 10, on: 0, t: 0, f: 1 })), wave: 0, wT: 0, wq: 0, kf: 1, kd: 0, npc: null, dl: null, ui: null, dev: null, arm: null, can: null, cT: 7, sky: 0, sky2: 0, t: 0, did: 0, brk: 0, drip: 0, tur: [], fx: 0, fy: 0, core: 0, fling: null, inShadow: 0, fall: 0 }); HM28.length = 0; BAND29.length = 0; delete LOCK_R[30]; }
function build30() {
  reset30(); if (SK.D && SK.n === 30) SK.D.arena = AR30;
  const m = Array.from({ length: 122 }, () => Array(110).fill('#')), F = (a, b, c, d, k = '.') => fillM(m, a, b, c, d, k);
  F(4, 108, 24, 118); F(25, 112, 28, 114); F(29, 102, 54, 118); F(55, 108, 57, 110); F(58, 101, 86, 118); F(70, 95, 72, 100); F(58, 74, 86, 94); F(55, 82, 57, 84); F(18, 67, 54, 94); F(15, 78, 17, 80); F(4, 43, 14, 94); F(8, 40, 10, 42); F(4, 31, 17, 39); F(18, 35, 23, 37); F(24, 22, 64, 39);
  F(43, 12, 45, 21); F(43, 12, 68, 14); F(66, 12, 68, 62); F(66, 60, 90, 62); F(87, 38, 89, 62); F(72, 10, 104, 37);
  faceWalls(m); for (const k in G30) { const r = G30[k]; F(...r, 'g'); }
  F(72, 4, 104, 9, 'm');
  for (const [x, y] of [[9, 107], [78, 73], [10, 30], [80, 59]]) m[y][x] = 'W';
  for (const [x, y] of [[23, 117], [30, 103], [52, 117], [59, 102], [84, 117], [85, 75], [20, 93], [53, 68], [5, 93], [13, 44], [16, 32], [66, 62]]) m[y][x] = 'c';
  for (const [x, y] of [[5, 117], [23, 109], [30, 117], [53, 103], [59, 117], [85, 102], [59, 75], [85, 93], [5, 32], [16, 38]]) m[y][x] = 'c'; for (const [x, y] of [[6, 117], [53, 117], [85, 117], [59, 93]]) m[y][x] = 'o'; m[117][7] = 'k'; m[38][4] = 'k';
  return m;
}
const in30 = (R, x, y, m = 1) => [DG(x, (R[0] + m) * TS, (R[2] + 1 - m) * TS), DG(y, (R[1] + m) * TS, (R[3] + .6) * TS)];
const W30 = T => T / (S30.spd || 1);
const born30 = (k, x, y, hp, o = {}) => { const n0 = enemies.length, e = window['make' + (PNAME[k] || k[0].toUpperCase() + k.slice(1))](x, y); enemies.length = n0; Object.assign(e, { x, y, hx: x, hy: y, minion: true, t: 0 }, o); if (hp) { e.hp = e.maxHp = hp; e.sc = e.bsc = 1; } enemies.push(e); return e; };
const clear30 = () => { fshots.length = hazards.length = pend.length = 0; HM28.length = 0; for (const e of enemies) if (e.minion && e.hp > 0) { e.hp = 0; e.st = 'dead'; e.t = 1; } };
const poof30 = (x, y, c = ['#fff6e8', '#e8d0dc'], N = 16) => { for (let k = 0; k < N; k++) parts.push({ x: x + RU(-10, 10), y: y - RU(0, 44), vx: RU(-70, 70), vy: RU(-70, 10), life: RU(.4, .9), col: c[k % c.length], g: 0, s: 3 }); };

// ================= 朝日の帯 =================
//   王の間：窓から差す縦の帯。肖像の回廊：横の帯。帯の中では、影は溶け、王の鎧もゆるむ
const suns30 = () => { const L = [], t = S30.sun, f = S30.kf; if (cam.y < 43 * TS && cam.x + VW > 22 * TS && cam.x < 66 * TS) { const N = f >= 5 ? 0 : 3; for (let k = 0; k < N; k++) L.push({ v: 1, x: TC(44) + Math.sin(t * .16 + k * 2.094) * 17 * TS, w: 52 + (f - 1) * 7, y0: 22 * TS, y1: 40 * TS }); } if (cam.x < 16 * TS && cam.y > 34 * TS) for (let k = 0; k < 5; k++) L.push({ v: 0, y: (44 + ((t * .9 + k * 10.4) % 52)) * TS, w: 50, x0: 4 * TS, x1: 15 * TS }); return L; };
let SUNL = []; const inSun30 = (x, y) => SUNL.some(s => s.v ? Math.abs(x - s.x) < s.w && y > s.y0 && y < s.y1 : Math.abs(y - s.y) < s.w && x > s.x0 && x < s.x1);

// ================= 雑魚：影の兵 =================
window.makeKage30 = (x, y) => mk('kage30', x, y, 46, { s: Math.random() * 9 });
FOES.kage30 = {
  kb: 50, fade: 1, hit: n => ({ x: n.x, y: n.y - 24, r: 13 }), armor: n => inSun30(n.x, n.y) ? { mul: 1.8, armored: false } : { mul: .12, armored: true },
  update(n, dt, dx, dy, d) { if (n.hp <= 0) return; if (n.st === 'idle') { if (seesGirl(n, 270)) { n.st = 'walk'; n.t = 0; n.cd = 1 + Math.random(); } return; } n.cd -= dt; n.face = dx >= 0 ? 1 : -1;
    if (inSun30(n.x, n.y)) { damage(n, n.maxHp * .5 * dt, n.x, n.y, 'fire'); if (Math.random() < .5) parts.push({ x: n.x + RU(-9, 9), y: n.y - RU(4, 40), vx: 0, vy: -46, life: .5, col: '#ffd890', g: 0, s: 3 }); if (n.hp <= 0) return; }
    if (n.st === 'walk') { if (d > 24) move(n, dx / d * 78 * dt, dy / d * 78 * dt, 9); if (d < 22) hurtGirl(2, n.x, n.y); if (n.cd <= 0 && d < 240) { n.st = 'cut'; n.t = 0; n.did = 0; n.da = Math.atan2(dy, dx); teleU(n.x, n.y - 10, n.da, 210, .5); } }
    else if (n.st === 'cut') { if (n.t > .5 && n.t < .72) { move(n, Math.cos(n.da) * 820 * dt, Math.sin(n.da) * 820 * dt, 9); if (d < 26) hurtGirl(3, n.x, n.y); } if (n.t > .72 && !n.did) { n.did = 1; fanShot(n.x, n.y - 20, aimG(n.x, n.y - 20), 3, 210, .3, { col: '#9a7ae0', r: 5, dmg: 2 }); } if (n.t > 1.1) { n.st = 'walk'; n.t = 0; n.cd = RU(1.4, 2.6); } } },
  draw(n) { g.save(); corpseFade(n); const L = inSun30(n.x, n.y), y = n.y, w = Math.sin(time * 6 + n.s) * 3; g.globalAlpha *= L ? .75 : .92; Eo('rgba(0,0,0,.4)', n.x, y, 13, 5); flashDraw(() => { const D = L ? '#7a4a5a' : '#120a22', C = L ? '#d89a78' : '#2c1e4c'; Po(D, n.x - 13, y - 34, n.x + 13, y - 34, n.x + 11 + w, y + 1, n.x + 4, y - 5, n.x, y + 2, n.x - 4, y - 5, n.x - 11 - w, y + 1); Po(C, n.x - 10, y - 32, n.x + 4, y - 32, n.x + 2, y - 8, n.x - 8, y - 6); Eo(D, n.x, y - 42, 9.4, 9.8); Po(D, n.x - 9, y - 46, n.x - 11, y - 57, n.x - 4, y - 51, n.x, y - 60, n.x + 4, y - 51, n.x + 11, y - 57, n.x + 9, y - 46); Li(D, 4, n.x + n.face * 10, y - 26, n.x + n.face * 22, y - 34); Li(L ? '#ffe0b0' : '#8a6ad8', 2, n.x + n.face * 20, y - 20, n.x + n.face * 26, y - 50); }, n.flash > 0); g.restore(); },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 6); cardDrop(n, .06); poof30(n.x, n.y, ['#5a3ca8', '#ffd890']); },
};
// ================= 壊す試練：炉 =================
window.makeBoiler30 = (x, y) => mk('boiler30', x, y, 150, { unique: 1, a: Math.random() * 6, n0: 0 });
FOES.boiler30 = {
  kb: 0, fade: 1, hit: n => ({ x: n.x, y: n.y - 26, r: 25 }), armor: () => ({ mul: 1, armored: false }),
  update(n, dt, dx, dy, d) { if (n.hp <= 0) return; if (n.st === 'idle') { if (d < 330) { n.st = 'on'; n.t = 0; n.cd = .6; } return; } n.cd -= dt; if (d > 460) { n.st = 'idle'; return; }
    if (n.cd <= 0) { n.cd = 4.6; const s = Math.random() < .5 ? 1 : -1, a = Math.random() * 6.28; for (let k = 0; k < 2; k++) lineShot(n.x, n.y - 14, a + k * 3.1416, 190, .7, 0); later(.7, () => { if (n.hp > 0) for (let k = 0; k < 2; k++) sweepBeam(n.x, n.y - 14, 190, a + k * 3.1416, s * 1.25, 3.2, 3); }); later(2.2, () => n.hp > 0 && ringShot(n.x, n.y - 20, 12, 130, Math.random(), { col: '#ffa04a', r: 5, dmg: 2 })); } },
  draw(n) { g.save(); corpseFade(n); const q = n.hp / n.maxHp, x = n.x, y = n.y, s = Math.sin(time * 20) * (q < .4 ? 1.5 : .4); Eo('rgba(0,0,0,.4)', x, y + 2, 32, 11); flashDraw(() => { Po('#1c1218', x - 28 + s, y - 46, x + 28 + s, y - 46, x + 31, y + 2, x - 31, y + 2); Po('#8a4a30', x - 25 + s, y - 43, x + 25 + s, y - 43, x + 28, y - 1, x - 28, y - 1); Po('#c87a4a', x - 25 + s, y - 43, x - 9 + s, y - 43, x - 11, y - 1, x - 28, y - 1); for (const Y of [-34, -10]) { g.fillStyle = '#e8bc5c'; g.fillRect(x - 28, y + Y, 56, 4); } Eo('#1c1218', x, y - 20, 13); Eo('#ff7a2a', x, y - 20, 10.6); Eo('#ffe27a', x, y - 19 + Math.sin(time * 12) * 1.5, 6); for (const X of [-6, 0, 6]) Li('#1c1218', 2, x + X, y - 31, x + X, y - 9); for (const X of [-16, 16]) { g.fillStyle = '#1c1218'; g.fillRect(x + X - 6, y - 68, 12, 24); g.fillStyle = '#a8a0b0'; g.fillRect(x + X - 4, y - 66, 8, 21); } if (q < .6) crack(x - 12, y - 28, 1.3); if (q < .3) crack(x + 14, y - 14, 1.6); }, n.flash > 0); if (n.hp > 0 && Math.random() < .25) parts.push({ x: x + (Math.random() < .5 ? -16 : 16), y: y - 70, vx: 4, vy: -26, life: 1, col: 'rgba(200,190,200,.5)', g: 0, s: 5 }); g.restore(); },
  defeat(n) { n.st = 'dead'; SFX.boom(); shake = 11; rings.push({ x: n.x, y: n.y - 20, r: 90, t: 0, dur: .4, wave: true }); for (let k = 0; k < 30; k++) sparks(n.x, n.y - 20, k % 2 ? '#ffb050' : '#fff0b0', 1); lootMats(n, 10, 20); },
};
// ================= 光の試練 =================
//   鏡は四枚。朝日の筋は西の窓（58,106）から東へ。日の錠は北の格子の横（78,103）
const MIR30 = [[64, 106, 0], [64, 114, 0], [78, 114, 1], [78, 109, 0], [71, 109, 0]], SUN0 = [58, 106], LOCK30 = [71, 102];
function beam30() { // 0＝「／」 1＝「＼」
  let [x, y] = SUN0, dx = 1, dy = 0; const P = [[TC(x) - 16, TC(y)]]; let ok = false; for (let i = 0; i < 90; i++) { x += dx; y += dy; if (x === LOCK30[0] && y === LOCK30[1]) { P.push([TC(x), TC(y)]); ok = true; break; } const m = S30.mir.find(q => q.tx === x && q.ty === y); if (m) { P.push([TC(x), TC(y)]); [dx, dy] = m.k ? [dy, dx] : [-dy, -dx]; continue; } const c = at(x, y); if (c === '#' || c === 'w' || c === 'g' || c === 'W') { P.push([TC(x) - dx * 16, TC(y) - dy * 16]); break; } } S30.beam = P; return ok; }
function turn30(m) { if (m.cd > 0 || isOpen30('b')) return; m.cd = .45; m.k = 1 - m.k; m.sp = 1; SFX.clank(); tone(700, 1100, .15, 'triangle', .05); if (beam30()) { S30.lock = .01; SFX.craft(); } }
// ================= 直す試練：機械 =================
const BOT30 = [[64, 82, 0], [72, 79, 1], [80, 82, 2]], FIX30 = 40;
const fix30 = b => { if (b.on) return; if (S.gears < FIX30) { SFX.clank(); b.no = 1; return; } S.gears -= FIX30; b.on = 1; b.t = 0; SFX.craft(); for (let k = 0; k < 24; k++) sparks(b.x, b.y - 20, k % 2 ? '#8af0c0' : '#ffe27a', 1); if (S30.bot.every(q => q.on) && !S30.wave) { S30.wave = 1; S30.wT = 1.6; } };
const WV30 = [['guard27', 'guard27', 'pikeman', 'stoneimp', 'stoneimp', 'cogling', 'cogling'], ['armork', 'guard27', 'beelancer', 'beelancer', 'tickman', 'pikeman', 'pikeman', 'bellimp'], ['armork', 'armork', 'guard27', 'guard27', 'tickman', 'tickman', 'cockerel', 'beelancer', 'bellimp']];
function bots30(dt) {
  const king = S30.ph === 1 && S30.kf === 4 && SK.bossOn;
  S30.bot.forEach((b, i) => { b.no = Math.max(0, (b.no || 0) - dt); if (!b.on) return; b.t += dt; b.cd = (b.cd || 0) - dt; b.up = Math.max(0, (b.up || 0) - dt * 4); if (S30.ph >= 2 || SK.bossOn && !king) return;
    const near = Math.hypot(girl.x - b.x, girl.y - b.y), a = i * 2.094 + 1, gx = girl.x + Math.cos(a) * 62, gy = girl.y + Math.sin(a) * 40; if (king) return; if (near > 620) { b.x = girl.x; b.y = girl.y + 10; poof30(b.x, b.y); return; }
    const ex = gx - b.x, ey = gy - b.y, e = Math.hypot(ex, ey); b.mv = e > 14; if (b.mv) { const v = Math.min(e / dt, (90 + near * .5)); b.x += ex / e * v * dt; b.y += ey / e * v * dt; b.w = (b.w || 0) + dt * 9; b.f = ex > 0 ? 1 : -1; }
    if (b.cd <= 0) { let q = null, bd = 300; for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep' || n.kind === 'dollhost') continue; const h = enemyHitbox(n), d = Math.hypot(h.x - b.x, h.y - b.y); if (d < bd) { bd = d; q = n; } } if (q) { b.cd = [.8, 1.1, .6][i]; b.up = 1; const h = enemyHitbox(q); b.f = h.x > b.x ? 1 : -1; zaps.push({ x0: b.x + b.f * 14, y0: b.y - 24, x1: h.x, y1: h.y, t: .1 }); damage(q, q.maxHp * (isBig(q) ? .001 : q.kind === 'facedoll' ? .02 : .16), b.x, b.y, 'bolt'); tone(900, 500, .07, 'square', .02); } } });
  if (S30.wave > 0 && S30.wave < 5) { if (S30.wT > 0) { S30.wT -= dt; if (S30.wT <= 0) { if (S30.wave > 3) { S30.wave = 5; open30('c'); return; } WV30[S30.wave - 1].forEach((k, i) => later(i * .22, () => { if (STAGE !== 30) return; const a = Math.random() * 6.28, [x, y] = in30([58, 74, 86, 94], girl.x + Math.cos(a) * RU(170, 260), girl.y + Math.sin(a) * RU(120, 200), 2); poof30(x, y, ['#8a6ad8', '#ffd890']); born30(k, x, y, 0, { w30: 1 }); })); S30.wq = 2.4; } } else { S30.wq -= dt; if (S30.wq <= 0 && !enemies.some(e => e.w30 && e.hp > 0)) { S30.wave++; S30.wT = 1.2; } } }
}
function bot30Art(b, i) { const x = b.x, y = b.y, f = b.f || 1, on = b.on, w = on ? Math.sin((b.w || 0)) * 3 * (b.mv ? 1 : 0) : 0, C = ['#7ac8b0', '#e0a860', '#8aa8e0'][i], D = '#1c1824'; Eo('rgba(0,0,0,.35)', x, y + 1, 17, 6); g.save(); g.translate(x, y); if (!on) g.rotate(.5); g.scale(f, 1); for (const s of [-6, 6]) { Li(D, 7, s, -12, s + w * (s > 0 ? 1 : -1), -1); Li('#8a8498', 4, s, -12, s + w * (s > 0 ? 1 : -1), -2); } g.fillStyle = D; g.fillRect(-14, -34, 28, 24); g.fillStyle = on ? C : '#6a6474'; g.fillRect(-12, -32, 24, 20); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-12, -32, 8, 20); g.fillStyle = '#e8bc5c'; g.fillRect(-12, -20, 24, 3); g.fillStyle = D; g.fillRect(-10, -48, 20, 15); g.fillStyle = on ? '#e8e0d0' : '#7a7480'; g.fillRect(-8, -46, 16, 11); Eo(D, 3, -40.5, 4); if (on) Eo('#8af0c0', 3, -40.5, 2.6); Li(D, 3, 0, -48, 0, -54); Eo(on ? '#ffe27a' : '#5a5460', 0, -55, 2.6);
  if (i === 0) { Li(D, 9, 6, -25, 24 - (b.up || 0) * 5, -25); Li('#a8a0b8', 5, 6, -25, 23 - (b.up || 0) * 5, -25); } else if (i === 1) { Li(D, 6, 8, -26, 18, -20 - (b.up || 0) * 14); Eo(D, 20, -20 - (b.up || 0) * 14, 8); Eo('#c8c0d0', 20, -20 - (b.up || 0) * 14, 6); } else { for (const Y of [-29, -21]) { Li(D, 6, 6, Y, 20, Y); Li('#e8bc5c', 3, 6, Y, 19, Y); } } g.restore(); if (!on) { g.fillStyle = 'rgba(14,8,18,.8)'; if (Math.hypot(girl.x - x, girl.y - y) < 110) { Eo('rgba(14,8,18,.82)', x, y - 60, 24, 10); icon('gear', x - 20, y - 68); digitsC(FIX30, x + 12, y - 56, b.no ? '#ff6a5a' : S.gears >= FIX30 ? '#ffe29a' : '#e07a6a'); } if (Math.random() < .06) sparks(x + RU(-8, 8), y - 20, '#8ac8ff', 2); } }

// ================= 人形の絵（少女と同じ背丈・顔はない） =================
//   o: pal 磁器の色, act 'arm'（武器を持つ）/'hang'（吊られている）, wp, wt, aim, kick, bare（服を着ていない）, k 大きさ, tilt 首のかたむき
const DPAL = { white: ['#3a2c40', '#e8dce4', '#ffffff', '#b8a4b8'], black: ['#000000', '#1a1622', '#4a4460', '#08060e'] };
const DRS30 = [['#8a3a5a', '#c85a80'], ['#3a5a8a', '#6a94d0'], ['#4a7a5a', '#7ac08a'], ['#7a5a2a', '#d8a850'], ['#5a4488', '#9a7ad0'], ['#6a2a2a', '#c85048']];
function doll30(x, y, dir, w, o = {}) {
  const P = DPAL[o.pal || 'white'], [D, C, H, S0] = P, side = dir === 'left' || dir === 'right', f = dir === 'left' ? -1 : 1, back = dir === 'up', s = Math.sin(w * 1.5), k = o.k || 1; g.save(); g.translate(x, y); g.scale(k * (side ? f : 1), k); const aim = side && f < 0 ? Math.PI - (o.aim || 0) : o.aim || 0, ca = Math.cos(aim), sa = Math.sin(aim), bare = o.bare, R = DRS30[(o.v || 0) % 6];
  // 脚（球の関節）
  for (const q of [-1, 1]) { const kx = q * 3.4 + s * q * (side ? 3 : .6), ky = -9 + (side ? 0 : Math.max(0, s * q) * -2), fx = q * 3.2 + s * q * (side ? 6 : .8), fy = -1 - Math.max(0, s * q) * 3; Li(D, 5, q * 2.8, -17, kx, ky, fx, fy); Li(C, 3, q * 2.8, -17, kx, ky, fx, fy); Eo(S0, kx, ky, 1.9); Eo(D, fx + (side ? 1 : 0), fy + .6, 3, 1.9); }
  const arm = (sx, X, Y) => { const mx = (sx + X) / 2 + (sx > 0 ? 2 : -2), my = (-27 + Y) / 2 + 2; Li(D, 4.6, sx, -27, mx, my, X, Y); Li(C, 2.7, sx, -27, mx, my, X, Y); Eo(S0, mx, my, 1.7); Eo(H, X, Y, 1.7); };
  const tool = () => { if (o.act === 'arm' && o.wp) { const bl = o.wp === 'sword' || o.wp === 'dawnblade', kb = (o.kick || 0) * (bl ? -7 : 4), X = ca * (13 - kb), Y = -20 + sa * (8 - kb * .7); arm(ca > 0 ? 5 : -5, X, Y); if (!bl) arm(ca > 0 ? 1 : -1, X + ca * 5, Y + sa * 5); g.save(); g.translate(X, Y); g.rotate(aim + (bl ? (o.kick || 0) * 1.5 - .5 : 0)); if (ca < 0) g.scale(1, -1); g.rotate(.7854); g.scale(.86, .86); g.drawImage(held28(o.wp, o.wt || 13), -10, -24); g.restore(); } else if (o.act === 'up') { arm(-5, -12, -44); arm(5, 12, -44); } else { arm(-5, -8 - s * (side ? 3 : 0), -14); arm(5, 8 + s * (side ? 3 : 0), -14); } };
  if (back) tool();
  // 胴と服
  Po(D, -6, -30, 6, -30, 5, -16, -5, -16); Po(C, -4.6, -29, 4.6, -29, 3.8, -17, -3.8, -17); Eo(S0, 0, -21, 2.4, 1.6);
  if (!bare) { const h = 11 + Math.abs(s); Po(D, -6.4, -30, 6.4, -30, 5, -21, h + 1, -6, -h - 1, -6, -5, -21); Po(R[0], -5, -29, 5, -29, 3.8, -21, h - .6, -7.4, -h + .6, -7.4, -3.8, -21); Po(R[1], -4.8, -29, 1, -29, 0, -21, 1, -7.4, -h + 1, -7.4, -3.8, -21); for (let q = 0; q < 5; q++) Eo(q % 2 ? '#ffffff' : '#f0d8e4', -h + 2 + q * (h - 2) / 2, -7, 2.6, 1.7); g.fillStyle = '#ffffff'; g.fillRect(-3, -30, 6, 2); }
  // 頭：つるりとした、顔のない面
  g.save(); g.translate(side ? 1 : 0, -37.6); g.rotate(o.tilt || 0); Eo(D, 0, 0, 9.6, 10.4); Eo(C, 0, 0, 8.3, 9.1); Eo(H, -2.6, -3, 3.6, 4.2, .5); Eo(S0, 3.4, 4, 3, 2.4); if (!bare) { Po(D, -9.4, -1, -9.8, -8, -4, -11.6, 4, -11.6, 9.8, -8, 9.4, -1, 7, -5.4, 0, -7.4, -7, -5.4); Po(R[0], -8.4, -3, -8.6, -7.6, -3.6, -10.4, 3.6, -10.4, 8.6, -7.6, 8.4, -3, 6.4, -6.4, 0, -8.4, -6.4, -6.4); for (const q of [-1, 1]) { Eo(D, q * 9.4, -1, 3, 6.4, q * -.2); Eo(R[0], q * 9.4, -1, 2, 5.4, q * -.2); } if (back) { Eo(R[0], 0, 0, 8.4, 9.2); Eo(R[1], -2.4, -2, 3.4, 5); } Po('#ffffff', -10, -7, -4, -9, -9, -13); Po('#ffffff', -4, -9, 0, -13, -7, -14); } else { Li(D, 1, 0, -9, 0, 8); if (o.red) Eo(o.red, 0, 0, 2); } g.restore(); if (!back) tool(); g.restore();
}

// ================= 中ボス：人形の舞踏会 =================
//   三幕。8体 → 10体 → 12体の、少女と同じ大きさの人形。28面の姫と同じ武器を一体ずつ違えて持つ。幕が進むほど高ランクの武器になる
//   幕の間は、みな糸に吊られて消え、輪になって降りてくる。ふだんは輪になって踊りながら、何体かずつ撃つ
const ACT30 = { 1: ['repeater', 'scatter', 'sword', 'bombgun', 'icespear', 'repeater', 'sword', 'scatter'], 2: ['rocket', 'laser', 'icespear', 'blueflamer', 'cog', 'sword', 'repeater', 'bombgun', 'laser', 'rocket'], 3: ['rocket', 'laser', 'bolter', 'dawnblade', 'prism', 'rifle', 'cog', 'blueflamer', 'dawnblade', 'bolter', 'laser', 'icespear'] };
const ATIER = { 1: 10, 2: 13, 3: 17 }, ACAP = { 1: 3, 2: 4, 3: 4 };
const dolls30 = () => enemies.filter(e => e.kind === 'facedoll' && e.hp > 0);
window.makeDollhost = (x, y) => mk('dollhost', x, y, 52000, { st: 'sleep', act3: 0, a: 0, sd: 1 });
window.makeFacedoll = (x, y) => mk('facedoll', x, y, 200, { wp: 'sword', v: 0, a: 0, k: 0, aim: 0, dir: 'down', kick: 0, z: 0 });
function curtain30(n) { n.act3++; n.st = 'curtain'; n.t = 0; n.did = 0; n.sd *= -1; const W = ACT30[n.act3], hp = n.maxHp / 3 / W.length; fshots.length = hazards.length = pend.length = 0; HM28.length = 0; tone(1568, 784, 1.2, 'triangle', .05); for (let k = 0; k < 6; k++) tone([784, 988, 1175, 988, 1319, 1175][k], 700, .5, 'triangle', .045, k * .2);
  W.forEach((wp, k) => { const a = k / W.length * 6.2832; born30('facedoll', TC(36) + Math.cos(a) * 330, TC(81) + Math.sin(a) * 225, hp, { wp, wt: ATIER[n.act3], v: k, k: a, st: 'hang', z: 260, cd: 1.6 + (k * 5 % W.length) * .4, own: n, unique: 1 }); }); }
FOES.dollhost = {
  mid: 1, kb: 0, hit: () => ({ x: -9999, y: -9999, r: 0 }), armor: () => ({ mul: 0, armored: true }),
  update(n, dt) { if (n.hp <= 0) return; n.a += dt; if (n.st === 'sleep') { if (inRect(girl.x, girl.y, [18, 68, 52, 94]) && girl.x < 52 * TS) { n.st = 'curtain0'; n.t = 0; SFX.gate(); } return; } if (n.st === 'curtain0') { if (n.t > .5) curtain30(n); return; } const L = dolls30(); if (n.st === 'curtain') { if (n.t > 1.4) { n.st = 'dance'; n.t = 0; } return; }
    n.hp = Math.max(1, n.maxHp * (3 - n.act3) / 3 + L.reduce((a, e) => a + e.hp, 0)); if (!L.length) { if (n.act3 < 3) curtain30(n); else { n.hp = 0; defeat(n); } } },
  draw(n) { if (n.hp <= 0) return; }, bars(n) { for (const f of [1 / 3, 2 / 3]) { g.fillStyle = 'rgba(255,226,154,.85)'; g.fillRect(VW / 2 - 100 + 200 * f, 25, 1, 6); } },
  defeat(n) { n.x = TC(36); n.y = TC(80); for (const e of enemies) if (e.kind === 'facedoll') e.hp = 0; fshots.length = hazards.length = pend.length = 0; HM28.length = 0; midDefeat(n, 'bolter_17'); open30('d'); for (let k = 0; k < 5; k++) tone([1319, 1175, 988, 784, 659][k], 660, .8, 'triangle', .05, k * .2); },
};
FOES.facedoll = {
  kb: 24, fade: 1, hit: n => n.st === 'hang' ? { x: -9999, y: -9999, r: 0 } : { x: n.x, y: n.y - 24, r: 14 }, armor: n => ({ mul: n.st === 'hang' ? 0 : 1, armored: n.st === 'hang' }),
  update(n, dt, dx, dy, d) { if (n.hp <= 0) return; const B = n.own; dt28 = dt; n.kick = Math.max(0, n.kick - dt * 7); if (n.st === 'hang') { n.z = Math.max(0, 260 * (1 - Math.max(0, n.t - .2) / 1)); n.dir = 'down'; if (n.t > 1.25) { n.st = 'idle'; n.t = 0; n.z = 0; } return; }
    const t = Math.atan2(girl.y - 14 - (n.y - 20), dx), q = Math.atan2(Math.sin(t - n.aim), Math.cos(t - n.aim)); n.aim += q * Math.min(1, dt * (n.wp === 'blueflamer' ? 2.2 : 8)); n.dir = faceDir(dx, dy);
    // 踊り：少女を囲む輪。内と外が逆に回る
    const p = B.act3, arm = n.st === 'arm', L = dolls30(), i = L.indexOf(n), inn = i % 2, N = Math.max(1, L.length), a = B.a * (inn ? .5 : -.38) * B.sd + i / N * 6.2832, r = (inn ? 158 : 232) + Math.sin(B.a * 1.3) * 22, [gx, gy] = in30(BALL30, girl.x + Math.cos(a) * r, girl.y + Math.sin(a) * r * .74, 1.4), ex = gx - n.x, ey = gy - n.y, e = Math.hypot(ex, ey) || 1, v = Math.min(e / dt, arm ? 34 : 128); move(n, ex / e * v * dt, ey / e * v * dt, 8); n.w = (n.w || 0) + dt * (arm ? 3 : 7);
    if (d < 20) hurtGirl(3, n.x, n.y); if (arm) { if (ARMS28[n.wp](n, p)) { n.st = 'idle'; n.t = 0; n.cd = RU(.7, 1.6); } return; } n.cd -= dt; if (n.cd <= 0) { if (L.filter(o => o.st === 'arm').length >= Math.min(ACAP[p], Math.ceil(N / 2))) { n.cd = .2; return; } n.st = 'arm'; n.t = 0; n.did = 0; n.k1 = 0; rings.push({ x: n.x, y: n.y - 20, r: 30, t: 0, dur: .4, warn: true }); } },
  draw(n) { if (n.hp <= 0 && n.t > .5) return; g.save(); corpseFade(n); const y = n.y - n.z; Eo('rgba(0,0,0,.35)', n.x, n.y + 1, 12, 4.4); g.strokeStyle = `rgba(255,240,230,${n.st === 'hang' ? .7 : .16})`; g.lineWidth = 1; for (const q of [-9, 0, 9]) { g.beginPath(); g.moveTo(n.x + q, y - (q ? 26 : 46)); g.lineTo(n.x + q * 1.6, y - 330); g.stroke(); } flashDraw(() => doll30(n.x, y, n.dir, n.w || 0, { v: n.v, act: n.st === 'hang' ? 'up' : 'arm', wp: n.wp, wt: n.wt, aim: n.aim, kick: n.kick, tilt: Math.sin(time * 2 + n.k) * .18 }), n.flash > 0); g.restore(); },
  defeat(n) { n.st = 'dead'; SFX.shatter ? SFX.shatter() : SFX.clank(); lootMats(n, 3); for (let k = 0; k < 14; k++) parts.push({ x: n.x + RU(-6, 6), y: n.y - RU(8, 44), vx: RU(-120, 120), vy: RU(-150, 20), life: RU(.5, 1), col: k % 3 ? '#fff6f8' : DRS30[n.v % 6][1], g: 360, s: 3 }); },
};

// ================= 面 =================
const skyAt30 = (x, y) => S30.sky > 0 && x >= 24 && x <= 64 && y >= 19 && y <= 29 && !((S30.kf >= 5 || S30.ph >= 2) && x >= 40 && x <= 48);
defineStage(30, {
  build: build30, start: [7, 114], cp: [10.5, 108.7], benches: [[9, 107, 10.5, 108.7], [78, 73, 79.5, 74.7], [10, 30, 11.5, 31.7], [80, 59, 81.5, 60.7]],
  loot: { '23,117': 'card', '30,103': 'goldgear', '52,117': 'card', '59,102': 'card', '84,117': 'w:rifle_17', '85,75': 'goldgear', '20,93': 'card', '53,68': 'goldgear', '5,93': 'card', '13,44': 'w:prism_17', '16,32': 'card', '66,62': 'card' },
  spawn(E) {
    E(makeGuard27, [[18, 111], [20, 116], [22, 110]]); E(makeTickman, [[16, 116]]);
    E(makeBoiler30, [[34, 106], [49, 106], [34, 115], [49, 115]]); E(makeArmork, [[41, 110], [45, 104]]); E(makePikeman, [[38, 104], [41, 116]]); E(makeCogling, [[46, 111], [37, 111], [52, 110]]); E(makeBeelancer, [[44, 116]]);
    E(makeStoneimp, [[66, 104], [82, 104], [74, 117]]); E(makeBellimp, [[82, 112], [62, 110]]); E(makeGuard27, [[74, 106], [67, 116]]); E(makePikeman, [[75, 111]]);
    E(makeKage30, [[9, 88], [6, 84], [12, 80], [8, 74], [11, 70], [6, 68], [9, 63], [12, 60], [7, 57], [10, 52], [6, 49], [12, 48]]);
  },
  mid: { make: (x, y) => makeDollhost(x, y), at: [36, 80] }, boss: { make: () => S30.kd ? makeMirrorgirl(TC(88), 12 * TS) : makeCogking(KX, S30.kf === 4 ? 27 * TS : KY), at: [44, 28] },
  arena: AR30, needMid: true, stairs: [88, 11], lantern: 190, ambient: .75, tint: 'rgba(255,190,120,.05)',
  solid: (c, x, y) => c === 'm' ? !(S30.ph === 9 && x >= 87 && x <= 89) : c === 'g' ? !isOpen30(gate30(x, y)) : c === '.' && S30.sky && skyAt30(x, y) ? !armAt30(TC(x), TC(y)) : undefined,
  sight: (c, x, y) => c === 'g' ? undefined : c === 'm' ? true : undefined,
  tile(gg, x, y, c) { if (c !== '.' && c !== 'g' && c !== 'm') return false; const X = x * TS, Y = y * TS, th = lookTheme(30); if (c === 'm') { gg.fillStyle = '#2a2038'; gg.fillRect(X, Y, TS, TS); return true; } gg.drawImage(th.f, x % 8 * TS, y % 8 * TS, TS, TS, X, Y, TS, TS); const red = x >= 42 && x <= 46 && y >= 12 && y <= 41 && !(x < 43 && y < 22) && !(x > 45 && y < 22) || y >= 112 && y <= 114 && x < 58 || x >= 7 && x <= 11 && y >= 40 && y <= 94 || x >= 86 && x <= 90 && y <= 62 && y >= 10 && (y < 38 || x > 86 && x < 90);
    if (red) { gg.fillStyle = (x + y) % 2 ? '#8e2038' : '#a02a42'; gg.fillRect(X, Y, TS, TS); const L = at(x - 1, y), e = (dx, dy) => { const X1 = x + dx, Y1 = y + dy; return !(X1 >= 42 && X1 <= 46 && Y1 >= 12 && Y1 <= 41 || Y1 >= 112 && Y1 <= 114 && X1 < 58 || X1 >= 7 && X1 <= 11 && Y1 >= 40 && Y1 <= 94 || X1 >= 86 && X1 <= 90 && Y1 <= 62 && Y1 >= 10); }; gg.fillStyle = '#ffd27a'; if (e(-1, 0)) gg.fillRect(X + 3, Y, 3, TS); if (e(1, 0)) gg.fillRect(X + 26, Y, 3, TS); if (e(0, -1)) gg.fillRect(X, Y + 3, TS, 3); if (e(0, 1)) gg.fillRect(X, Y + 26, TS, 3); }
    if (x >= 72 && y >= 10 && y <= 37) { gg.fillStyle = 'rgba(50,60,140,.3)'; gg.fillRect(X, Y, TS, TS); }
    if (inRect(TC(x), TC(y), BALL30)) { const r = Math.hypot(x - 36, y - 80.5); if (Math.abs(r - 12) < .5 || Math.abs(r - 6) < .5) { gg.fillStyle = 'rgba(255,216,130,.5)'; gg.fillRect(X, Y, TS, TS); } } return true; },
  onStart() { SK.D.arena = AR30; S30.t0 = S.playT || 0; HOOK.hud = hud30; HOOK.camY = cam30; girl.tsT = 0; TSTOP = 0; beam30(); if (S30.key === undefined) S30.key = 0; },
  onRespawn() { S30.fall++; HM28.length = 0; BAND29.length = 0; S30.dev = S30.arm = S30.can = null; S30.ui = null; S30.tur = []; S30.fling = null; LOCK.on = false; girl.tsT = 0; TSTOP = 0;
    if (S30.kd && S30.ph < 9) { S30.ph = S30.ph >= 4 ? 3 : S30.ph; S30.t = 0; S30.did = 0; S30.brk = 0; S30.dl = null; SK.D.arena = OFF30; SK.bossOn = false; if (S30.ph === 2) { S30.ph = 3; S30.npc.st = 'walk'; open30('thr'); } } else if (!S30.kd) S30.ph = 0;
    if (S30.wave > 0 && S30.wave < 5) { S30.wave = Math.max(1, S30.wave); S30.wT = 2; } dirty = true; },
  update(dt) {
    S30.rdt = dt; if (girl.tsT > 0 && S30.ph === 6) girl.tsT = Math.max(0, girl.tsT - dt); if (S30.sky) S30.sky += dt; if (mode !== 'play') return; const fz = window.TSTOP > 0; if (!fz) { S30.sun += dt; hmTick(dt); } SUNL = suns30();
    if (S30.ph === 0 && SK.bossOn) S30.ph = 1; for (let i = BAND29.length - 1; i >= 0; i--) if ((BAND29[i].t += dt) > 0) BAND29.splice(i, 1);
    // 鍵の大扉
    if (!isOpen30('key')) { if (!S30.key && Math.hypot(girl.x - TC(24), girl.y - TC(113)) < 74) { S30.key = .01; tone(784, 1175, .5, 'triangle', .06); } if (S30.key) { S30.key += dt; if (S30.key > 1.9) { open30('key'); for (let q = 0; q < 5; q++) tone([523, 659, 784, 1047, 1319][q], 520, .5, 'triangle', .06, q * .1); } } }
    if (!isOpen30('a')) { S30.aT = enemies.some(e => e.kind === 'boiler30' && e.hp > 0) ? 0 : (S30.aT || 0) + dt; if (S30.aT > .6) open30('a'); }
    for (const m of S30.mir) { m.cd = Math.max(0, m.cd - dt); m.sp = Math.max(0, m.sp - dt * 3); if (!m.cd && !isOpen30('b') && hitU(TC(m.tx), TC(m.ty) - 8, 34)) turn30(m); } if (S30.lock && !isOpen30('b')) { S30.lock += dt; if (S30.lock > 1.2) open30('b'); }
    // 作業台のある部屋に着いたら、倒れてもそこから（触れなくてもよい）
    if (S30.ph === 0 && !SK.bossOn) { if (S30.wave >= 5 && !S.mid[30] && inRect(girl.x, girl.y, [58, 74, 86, 94])) SK.cp = [79.5, 74.7]; else if (inRect(girl.x, girl.y, [4, 31, 17, 39])) SK.cp = [11.5, 31.7]; } else if (S30.ph === 3 && inRect(girl.x, girl.y, [66, 58, 90, 62])) SK.cp = [81.5, 60.7];
    bots30(dt); if (!fz) { devTick(dt); armTick(dt); cannonTick(dt); } scene30(dt); npc9(dt);
    // 3の姿の風・4の姿：空の上に取り残されない
    if (S30.sky && solidAt(girl.x / TS | 0, (girl.y - 4) / TS | 0) && girl.y < 30 * TS && girl.y > 18 * TS && girl.x > 24 * TS && girl.x < 65 * TS) girl.y = 30.7 * TS;
  },
  interact(L) {
    if (!isOpen30('b')) for (const m of S30.mir) L.push({ p: [TC(m.tx), TC(m.ty) + 16], act: () => turn30(m) }); for (const b of S30.bot) if (!b.on) L.push({ p: [b.x, b.y + 14], act: () => fix30(b) });
    const v = S30.dev; if (v && !v.done && v.t > .45) L.push({ p: [v.x, v.y + 12], act: useDev }); const C = S30.can; if (C && C.st === 1) L.push({ p: [C.x, C.y + 16], act: fireCan });
  },
  objs(objs) {
    const vis = (x, y, r = 90) => seenU(x, y, r);
    // 扉
    for (const k in G30) { const r = G30[k]; if (isOpen30(k)) continue; const X = r[0] * TS, Y = (r[3] + 1) * TS, W = (r[2] - r[0] + 1) * TS, H = (r[3] - r[1] + 1) * TS; if (!vis(X + W / 2, Y - H / 2, 160)) continue; objs.push({ y: Y - 4, d: () => { const D = '#1c1218'; if (k === 'thr') { g.fillStyle = '#6a3448'; g.fillRect(X, Y - H - 20, W, H + 20); return; } g.fillStyle = D; g.fillRect(X - 3, Y - H - 30, W + 6, H + 32); g.fillStyle = k === 'key' || k === 'mir' ? '#7a4a24' : '#4a3a50'; g.fillRect(X + 1, Y - H - 26, W - 2, H + 26); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(X + 1, Y - H - 26, W / 2 - 2, H + 26); g.fillStyle = '#d8a848'; for (let q = 0; q < 4; q++) g.fillRect(X + 1, Y - H - 20 + q * (H + 20) / 4, W - 2, 5); g.fillStyle = D; g.fillRect(X + W / 2 - 1, Y - H - 26, 2, H + 26); const cx = X + W / 2, cy = Y - H / 2 - 12; Eo(D, cx, cy, 17); Eo('#d8a848', cx, cy, 14); Eo('#fff0b8', cx - 3, cy - 4, 6); Eo(D, cx, cy - 2, 4.6); Po(D, cx - 2.4, cy, cx + 2.4, cy, cx + 4.4, cy + 10, cx - 4.4, cy + 10); if (k === 'd' || k === 'c' || k === 'a' || k === 'b') for (const s of [-1, 1]) Eo('#c83a5a', cx + s * 24, cy, 4); } }); }
    if (S30.key && !isOpen30('key')) objs.push({ y: 9e5, d: () => { const q = Math.min(1, S30.key / 1.4), e = q * q * (3 - 2 * q); key28(girl.x + (TC(25) + 16 - girl.x) * e, girl.y - 56 + (113 * TS - girl.y + 40) * e - Math.sin(q * 3.14) * 34, 1 + q * .4); } });
    // 光の試練：窓・筋・鏡・日の錠
    if (vis(TC(71), TC(109), 560)) { const P = S30.beam; objs.push({ y: -7e4, d: () => { g.lineJoin = 'round'; for (const [c, w] of [['rgba(255,200,90,.22)', 26], ['rgba(255,226,140,.5)', 13], ['#fffbe0', 4.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } const e = P[P.length - 1]; Eo('rgba(255,236,170,.6)', e[0], e[1], 13 + Math.sin(time * 8) * 3); } });
      for (const m of S30.mir) objs.push({ y: TC(m.ty) + 10, d: () => { const x = TC(m.tx), y = TC(m.ty); Eo('rgba(0,0,0,.35)', x, y + 11, 17, 6); Po('#1c1218', x - 13, y + 13, x - 8, y - 1, x + 8, y - 1, x + 13, y + 13); Po('#c89a44', x - 10, y + 11, x - 6, y + 1, x + 6, y + 1, x + 10, y + 11); g.save(); g.translate(x, y - 6); g.rotate((m.k ? 1 : -1) * .7854 * (1 - m.sp * 2)); g.fillStyle = '#1c1218'; g.fillRect(-23, -6, 46, 12); g.fillStyle = '#d8a848'; g.fillRect(-21, -4, 42, 8); g.fillStyle = '#c8e8ff'; g.fillRect(-18, -2.6, 36, 5.2); g.fillStyle = '#ffffff'; g.fillRect(-18, -2.6, 36, 1.8); g.restore(); } });
      const [lx, ly] = LOCK30; objs.push({ y: -6.9e4, d: () => { const x = TC(lx), y = TC(ly), on = S30.lock > 0; Eo('#1c1218', x, y, 25, 19); Eo('#a87830', x, y, 22, 16); Eo(on ? '#fff0a0' : '#4a3a50', x, y, 15, 11); for (let k = 0; k < 8; k++) { const a = k * .7854 + (on ? time : 0); Li(on ? '#ffd24a' : '#7a6a80', 3, x + Math.cos(a) * 9, y + Math.sin(a) * 7, x + Math.cos(a) * 19, y + Math.sin(a) * 14); } } }); }
    // 直す試練と、連れている機械
    if (S30.ph < 2 && !(S30.kf === 4 && S30.ph === 1)) S30.bot.forEach((b, i) => { if (vis(b.x, b.y)) objs.push({ y: b.y, d: () => bot30Art(b, i) }); });
    // 朝日の帯
    for (const s of SUNL) objs.push({ y: -6.8e4, d: () => { g.save(); g.globalCompositeOperation = 'lighter'; const q = s.v ? g.createLinearGradient(s.x - s.w, 0, s.x + s.w, 0) : g.createLinearGradient(0, s.y - s.w, 0, s.y + s.w); q.addColorStop(0, 'rgba(255,190,90,0)'); q.addColorStop(.18, 'rgba(255,170,80,.16)'); q.addColorStop(.5, 'rgba(255,190,100,.24)'); q.addColorStop(.82, 'rgba(255,170,80,.16)'); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; if (s.v) g.fillRect(s.x - s.w, s.y0, s.w * 2, s.y1 - s.y0); else g.fillRect(s.x0, s.y - s.w, s.x1 - s.x0, s.w * 2); g.restore(); } });
    // 王の間：大窓と柱、4の姿からは空
    if (vis(KX, 21 * TS, 700) && cam.y < 24 * TS) { if (!S30.sky) objs.push({ y: -9e4, d: () => { for (const x of [28, 35, 53, 60]) { const X = TC(x), Y = 22 * TS; g.fillStyle = '#1c1218'; g.fillRect(X - 36, Y - 78, 72, 74); Eo('#1c1218', X, Y - 78, 36, 30); const q = g.createLinearGradient(0, Y - 108, 0, Y); q.addColorStop(0, '#fff2c8'); q.addColorStop(1, '#ff9a6a'); g.fillStyle = q; g.fillRect(X - 31, Y - 78, 62, 70); Eo('#fff2c8', X, Y - 78, 31, 25); g.fillStyle = '#a87830'; g.fillRect(X - 1.5, Y - 103, 3, 95); g.fillRect(X - 31, Y - 50, 62, 3); } } });
      else objs.push({ y: -9e4, d: () => { const k = S30.kf >= 5 || S30.ph >= 2, X0 = 23 * TS, X1 = 66 * TS, Y0 = 13 * TS, Y1 = 30 * TS; const R = k ? [[X0, 40 * TS], [49 * TS, X1]] : [[X0, X1]]; for (const [a, b] of R) { const q = g.createLinearGradient(0, Y0, 0, Y1); q.addColorStop(0, '#6a8ad0'); q.addColorStop(.5, '#f0a890'); q.addColorStop(1, '#ffdca0'); g.fillStyle = q; g.fillRect(a, Y0, b - a, Y1 - Y0); g.save(); g.beginPath(); g.rect(a, Y0, b - a, Y1 - Y0); g.clip(); for (let i = 0; i < 16; i++) { const x = X0 + ((i * 191 + time * (7 + i % 5)) % (X1 - X0 + 160)) - 80, y = Y0 + (i * 71 % (Y1 - Y0)); g.fillStyle = 'rgba(255,240,226,.4)'; g.beginPath(); g.ellipse(x, y, 56, 13, 0, 0, 7); g.ellipse(x + 28, y - 9, 30, 11, 0, 0, 7); g.fill(); } g.restore(); g.fillStyle = '#3a2430'; for (let x = a; x < b; x += 26) { const h = 8 + hsh(x, 3) * 18; Po('#3a2430', x, Y1 + 3, x + 26, Y1 + 3, x + 18, Y1 - h * .5, x + 8, Y1 - h * .2); } } } }); }
    kingObjs30(objs); mirrorObjs30(objs);
  },
  lights(L) { const R = [[4, 108, 24, 118], [29, 102, 54, 118], [58, 101, 86, 118], [58, 74, 86, 94], [18, 67, 54, 94], [4, 43, 14, 94], [4, 31, 17, 39], [24, 22, 64, 39], [72, 4, 104, 37]]; for (const r of R) if (inRect(girl.x, girl.y, [r[0] - 1, r[1] - 1, r[2] + 1, r[3] + 1])) { L.push({ x: girl.x, y: girl.y, r: 420 }); L.push({ x: DG(girl.x, (r[0] + 5) * TS, (r[2] - 4) * TS), y: DG(girl.y - 90, (r[1] + 2) * TS, r[3] * TS), r: 420 }); } for (const b of S30.bot) if (b.on) L.push({ x: b.x, y: b.y, r: 70 }); const P = S30.npc; if (P) L.push({ x: P.x, y: P.y - 20, r: 150 }); },
  glow(G) { for (const e of enemies) if (e.kind === 'boiler30' && e.hp > 0) G.push({ x: e.x, y: e.y - 20, r: 60, c: 'rgba(255,130,50,.28)' }); },
});
const cam30 = y => { const n = kingOf(), H = MH * TS - VH; if (S30.ph === 1 && n && n.hp > 0) { if (n.form !== 2 && n.form !== 5) return Math.max(12 * TS, girl.y - VH + 34, Math.min(girl.y - 150, n.y - (n.form === 4 ? 200 : 222))); return Math.max(14 * TS, Math.min(y, Math.max(girl.y - VH + 40, n.y - 215))); } if (S30.ph === 4 && girl.y < 26 * TS) return Math.max(3 * TS, girl.y - VH + 44); if (S30.ph >= 4 && girl.y < 20 * TS) return Math.max(3 * TS, Math.min(H, girl.y - VH + 130)); return y; };
