// 夜明けの城 — 第3章（21〜23面）の後半：中ボス → ボスの間の仕掛けと、中ボス・ボスの新しい技
//   21：風いかだ … 風だけで動く筏。風見の帆柱をたたいて左右へ流し、柵のすき間を抜ける
//   22：拍の床 … 鐘の拍に合わせて色つきの床が鳴る。鳴らない色へ移りつづける／揺れる吊り鐘の足場
//   23：時の写し身 … 六秒前・十二秒前の自分が、同じ道をついてくる。いっしょに床の板を踏む
// 23面の中ボスとボスには、時止めが効かない（noStop）。向こうが時を止めてくる
'use strict';
const DG = (a, b, c) => Math.max(b, Math.min(c, a));
// ================= 動く足場：少女だけが、穴の上でも乗っていられる =================
let RIDE = [], RIDEOK = 0; // { x, y, w, h, dx, dy }（左上と大きさ、点）
const rideAt = (x, y) => RIDE.find(r => x > r.x - 7 && x < r.x + r.w + 7 && y - 4 > r.y - 7 && y - 4 < r.y + r.h + 7);
const overV = (x, y) => at(x / TS | 0, (y - 4) / TS | 0) === 'v';
{ const m0 = move; move = function (e, dx, dy, hw) {
  if (e !== girl || !RIDE.some(r => girl.x > r.x - 20 && girl.x < r.x + r.w + 20 && girl.y > r.y - 20 && girl.y < r.y + r.h + 24)) return m0(e, dx, dy, hw);
  RIDEOK = 1; try { let hit = false; const x = e.x; if (m0(e, dx, 0, hw)) hit = true; if (overV(e.x, e.y) && !rideAt(e.x, e.y)) { e.x = x; hit = true; } const y = e.y; if (m0(e, 0, dy, hw)) hit = true; if (overV(e.x, e.y) && !rideAt(e.x, e.y)) { e.y = y; hit = true; } return hit; } finally { RIDEOK = 0; } }; }
// 足場を (dx,dy) 動かす。穴の上に乗っている少女もいっしょに
function rideMove(r, dx, dy) { if (rideAt(girl.x, girl.y) === r && overV(girl.x, girl.y)) { girl.x += dx; girl.y += dy; } r.x += dx; r.y += dy; }

// ================= 時止め：かける側と、かけられる側 =================
const stopG = () => girl.tsT > 0;
{ const s0 = spdMul; spdMul = function () { return girl.tsT > 0 ? 0 : s0(); }; }
{ const a0 = attack; attack = function () { if (!stopG()) return a0(); }; const f0 = fireHand; fireHand = function (s) { if (!stopG()) return f0(s); }; const b0 = sendBird; sendBird = function (t) { if (!stopG()) return b0(t); }; }
{ const u0 = updateBolts; updateBolts = function (dt) { if (!stopG()) return u0(dt); }; }
{ const u0 = updateEnemy; updateEnemy = function (n, dt) {
  const F = FOES[n.kind]; if (n.st === 'idle' && F && F.maxCd && n.cd > F.maxCd) n.cd = F.maxCd; // 技と技の間を短く
  if (!(window.TSTOP > 0 && F && F.noStop)) return u0(n, dt); const t = TSTOP; TSTOP = 0; try { return u0(n, dt); } finally { TSTOP = Math.max(TSTOP, t); } }; }
// 敵が時を止める。青いレバーで時を止めている間なら、ぶつかって失敗する
function foeStop(n, s) { if (S23.stop > 0) { TSTOP = 0; S23.stop = 0; daze(n, 4.5); shake = 12; SFX.boom(); rings.push({ x: n.x, y: n.y - 50, r: 160, t: 0, dur: .5, wave: true }); for (let k = 0; k < 40; k++) sparks(n.x, n.y - 50, k % 2 ? '#8ac8ff' : '#ffffff', 1); return false; }
  girl.tsT = s; TSTOP = Math.max(TSTOP, s); girl.kx = girl.ky = 0; tone(1400, 160, .8, 'sine', .08); tone(700, 80, .9, 'triangle', .06, .05); return true; }
const castRing = (n, T, col = '#a8c8ff') => { for (let k = 0; k < 16; k++) { const a = k * .3927; parts.push({ x: n.x + Math.cos(a) * 110, y: n.y - 50 + Math.sin(a) * 90, vx: -Math.cos(a) * 110 / T, vy: -Math.sin(a) * 90 / T, life: T, col, g: 0, s: 3 }); } };
// 止まった時の中に並べる短剣。すき間 gap 本ぶんを空ける
function knives(N, R, gap, sp, o = {}) { const g0 = Math.random() * N | 0, X = girl.x, Y = girl.y - 14; for (let k = 0; k < N; k++) { if ((k + N - g0) % N < gap) continue; const a = k / N * 6.2832 + (o.a || 0), x = X + Math.cos(a) * R, y = Y + Math.sin(a) * R * .85; if (solidAt(x / TS | 0, (y + 14) / TS | 0)) continue; fshot(x, y, -Math.cos(a) * sp, -Math.sin(a) * sp * .85, { knife: 1, r: 5, col: '#cfe0ff', life: 2.2, dmg: 2 }); } }
const slam = (n, R, dmg = 2) => { SFX.slam(); shake = Math.max(shake, 9); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < R) hurtGirl(dmg, n.x, n.y); };
const segHit = (ax, ay, bx, by, r) => { const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, t = DG(((girl.x - ax) * vx + (girl.y - ay) * vy) / L, 0, 1); return Math.hypot(girl.x - ax - vx * t, girl.y - ay - vy * t) < r; };

// 面の定義に、あとから足す
function addon(n, X) { const D = STAGE_D[n], w = (k, f) => { const o = D[k]; D[k] = f(o); };
  w('build', o => () => X.build(o()));
  w('solid', o => (c, x, y) => { const r = X.solid && X.solid(c, x, y); return r !== undefined ? r : o ? o(c, x, y) : undefined; });
  w('sight', o => (c, x, y) => c === 'v' || (X.see && X.see.includes(c)) ? false : o ? o(c, x, y) : undefined);
  w('tile', o => (gg, x, y, c) => (X.tile && X.tile(gg, x, y, c)) || (o ? o(gg, x, y, c) : false));
  const after = () => { const s0 = HOOK.shotThru; HOOK.shotThru = c => c === 'v' || (X.see && X.see.includes(c)) || (s0 ? s0(c) : false); girl.tsT = 0; TSTOP = 0; if (X.reset) X.reset(); };
  w('onStart', o => () => { RIDE = []; if (o) o(); if (X.start) X.start(); after(); }); w('onRespawn', o => () => { if (o) o(); after(); });
  w('update', o => dt => { if (girl.tsT > 0) { girl.tsT = Math.max(0, girl.tsT - dt); if (!girl.tsT) { TSTOP = 0; SKF.t = .1; tick23(3); tone(200, 1200, .25, 'sine', .06); } } const x = girl.x; if (o) o(dt); X.update(dt, x); });
  w('objs', o => L => { o(L); X.objs(L); if (stopG()) L.push({ y: 1e7, d: () => { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,.9)'; g.fillRect(cam.x, cam.y, VW, VH); g.restore(); g.fillStyle = 'rgba(120,140,220,.1)'; g.fillRect(cam.x, cam.y, VW, VH); } }); });
  if (X.interact) w('interact', o => (L, P) => { if (o) o(L, P); X.interact(L, P); });
  if (X.lights) w('lights', o => L => { if (o) o(L); X.lights(L); });
  for (const [k, f] of [['mid', X.midHp], ['boss', X.bossHp]]) { const mk0 = D[k].make; D[k].make = (x, y) => { const n = mk0(x, y); for (const e of [n, n.twin]) if (e && !e.up3) { e.up3 = 1; e.hp *= f; e.maxHp *= f; } return n; }; }
  if (X.benches) D.benches.push(...X.benches); if (X.spawn) w('spawn', o => E => { o(E); X.spawn(E); }); }
for (const s of Object.keys(window)) if (/^startStage/.test(s)) { const f0 = window[s]; window[s] = function () { RIDE = []; girl.tsT = 0; return f0.apply(this, arguments); }; }
const pitTile = (gg, x, y, c, lip = '#4a3a2c', hi = '#8a6a48') => { if (c !== 'v') return false; const X = x * TS, Y = y * TS; gg.fillStyle = '#07060d'; gg.fillRect(X, Y, TS, TS); if (at(x, y - 1) !== 'v') { gg.fillStyle = lip; gg.fillRect(X, Y, TS, 12); gg.fillStyle = hi; gg.fillRect(X, Y, TS, 3); gg.fillStyle = 'rgba(0,0,0,.45)'; gg.fillRect(X, Y + 12, TS, 8); } return true; };

// ================================================================ 21 城壁の上
// 風いかだ：下り → 左 → 上り。左右は風まかせ（帆柱をたたくか E で向きが変わる）
const RAFT = { s: 0, off: 0, v: 0, run: false, hit: new Set(), W: 5 * TS, H: 4 * TS, home: 0, wait: 0 }, RPX = [92.5, 72.5], RY = [51, 95, 56], RLEN = [44, 20, 39];
const RTOT = RLEN[0] + RLEN[1] + RLEN[2];
const raftC = s => s < RLEN[0] ? [RPX[0], RY[0] + s, 1] : s < RLEN[0] + RLEN[1] ? [RPX[0] - (s - RLEN[0]), RY[1], 0] : [RPX[1], RY[1] - (s - RLEN[0] - RLEN[1]), 1];
// 柵：s 位置（マス）, c すき間の中心（マス、左右のずれ）, 半分の広さ, 種類（0 茨の柵 / 1 雷雲 / 2 弓の塔つき）
const GATES = [[8, -3, 4, 0], [14, 3, 4, 0], [20, -3.5, 3.9, 2], [26, 3.5, 3.9, 1], [32, -1, 3.7, 0], [37, 4, 3.8, 2], [70, 3, 3.9, 0], [76, -3.5, 3.8, 1], [82, 2.5, 3.6, 2], [87, -3, 3.7, 0], [92, 2, 3.6, 1]];
const raftR = () => RIDE[0];
function raftSet() { const [cx, cy, v] = raftC(RAFT.s), r = raftR(), X = (cx + (v ? RAFT.off : 0)) * TS - RAFT.W / 2, Y = cy * TS - RAFT.H / 2; rideMove(r, X - r.x, Y - r.y); }
function raftHome(e) { Object.assign(RAFT, { s: e ? RTOT : 0, off: 0, v: 0, run: false, home: e, wait: 0 }); RAFT.hit.clear(); raftSet(); }
const onRaft = () => !!raftR() && rideAt(girl.x, girl.y) === raftR();
const mast = () => { const r = raftR(); return [r.x + r.w / 2, r.y + r.h / 2 - 6]; };
const TORN = [];
const tornado = (x, y, life = 7) => TORN.push({ x, y, t: 0, life, s: Math.random() * 9 });
function tornUpdate(dt, R) {
  for (let i = TORN.length - 1; i >= 0; i--) { const q = TORN[i]; q.t += dt; if (q.t > q.life || tstop()) { if (q.t > q.life) TORN.splice(i, 1); continue; }
    const dx = girl.x - q.x, dy = girl.y - q.y, d = Math.hypot(dx, dy) || 1; q.x += (W21.dir * W21.k * 95 + dx / d * 46 + Math.sin(time * 2 + q.s) * 30) * dt; q.y += (dy / d * 52 + Math.cos(time * 1.7 + q.s) * 34) * dt; q.x = DG(q.x, (R[0] + 1) * TS, R[2] * TS); q.y = DG(q.y, (R[1] + 1.5) * TS, R[3] * TS);
    if (q.t < .7) continue; if (d < 135) move(girl, -dx / d * 34 * spdMul() * (1 - d / 170) * dt, -dy / d * 34 * spdMul() * (1 - d / 170) * dt); if (d < 24) { hurtGirl(2, q.x, q.y); }
    // 風で気球へ送り返すと、綱が切れる
    const B = bossOf(); if (B && B.kind === 'lookout' && B.h > 30 && !(B.tnT > time) && Math.hypot(B.x - q.x, B.y - q.y) < 62 && q.t > 1.6) { B.tnT = time + 1.5; const m = moor21().find(e => e.hp > 0); if (m) { m.hp = 0; m.maxHp = m.maxHp; FOES.mooring.defeat(m); } _damage(B, B.maxHp * .015, B.x, B.y, 'heavy'); shake = 9; SFX.boom(); q.t = q.life; } } }
function tornDraw(objs) { for (const q of TORN) if (seenU(q.x, q.y, 90)) objs.push({ y: q.y + 2, d: () => { const a = Math.min(1, q.t / .7, (q.life - q.t) * 2); Eo(`rgba(0,0,10,${.35 * a})`, q.x, q.y, 26, 9); for (let k = 0; k < 9; k++) { const h = k * 9, w = 7 + k * 3.6, x = q.x + Math.sin(time * 7 + k * .6 + q.s) * (2 + k * .9); g.strokeStyle = `rgba(${190 + k * 6},${205 + k * 4},235,${a * (.75 - k * .04)})`; g.lineWidth = 5; g.beginPath(); g.ellipse(x, q.y - h, w, w * .32, 0, time * 11 + k, time * 11 + k + 4.4); g.stroke(); } } }); }
BR21.pop(); // 四本目の橋の代わりに、筏で渡る
addon(21, { midHp: 1.4, bossHp: 1.5, benches: [[88, 41, 89.5, 42.7]],
  build(m) { widen2(m, 108, 106); for (const r of m) for (let x = 0; x < r.length; x++) if (r[x] === '#') r[x] = 'v'; fillM(m, 80, 43, 85, 46, 'v'); m[41][88] = 'W'; return m; },
  solid: c => c === 'v' ? !RIDEOK : undefined,
  start() { RIDE = [{ x: 0, y: 0, w: RAFT.W, h: RAFT.H }]; raftHome(0); }, reset() { TORN.length = 0; raftHome(0); },
  update(dt, x0) {
    if (mode !== 'play') return; const M = STAGE_D[21], R0 = SK.bossOn ? M.arena : [67, 4, 92, 22]; tornUpdate(dt, R0);
    const on = onRaft() && overV(girl.x, girl.y), any = onRaft();
    if (on) girl.x = x0; // 筏の上では、体は風に流されない（帆が受ける）
    if (!any) { RAFT.wait = 0; if (RAFT.run) { RAFT.run = false; } // 近い方の岸へ迎えに来ておく
      const e = inRect(girl.x, girl.y, [60, 39, 79, 55]) ? 1 : 0; if (RAFT.home !== e || (RAFT.s > 0 && RAFT.s < RTOT)) raftHome(e); return; }
    if (!RAFT.run) { if (RAFT.home === -1) return; RAFT.wait += dt; if (on && RAFT.wait > .5) { RAFT.run = true; RAFT.dir = RAFT.home ? -1 : 1; RAFT.hit.clear(); SFX.gate(); tone(300, 500, .5, 'triangle', .05); } return; }
    // 帆柱をたたく
    const [mx, my] = mast(); if (W21.cd <= 0 && girl.atk > .03 && Math.hypot(girl.x - mx, girl.y - 12 - my) < 44) raftFlip();
    const s0 = RAFT.s, [, , v] = raftC(s0); let sp = 4.7; if (!v) sp = 5 - W21.dir * RAFT.dir * W21.k * 2.4; RAFT.s = DG(RAFT.s + sp * RAFT.dir * dt, 0, RTOT);
    // 左右：風に押されて流れる
    if (v) { RAFT.v += (W21.dir * W21.k * 7.4 - RAFT.v) * Math.min(1, dt * 4.2); RAFT.off += RAFT.v * dt; if (Math.abs(RAFT.off) > 6) { RAFT.off = DG(RAFT.off, -6, 6); RAFT.v = 0; } }
    const ed = Math.min(RAFT.s, RTOT - RAFT.s, Math.abs(RAFT.s - RLEN[0]), Math.abs(RAFT.s - RLEN[0] - RLEN[1])); if (ed < 4) { const lim = Math.max(0, ed * 1.6); RAFT.off += (DG(RAFT.off, -lim, lim) - RAFT.off) * Math.min(1, dt * 12); if (ed < .3) RAFT.off = 0; }
    raftSet();
    GATES.forEach(([s, c, w, k], i) => { const a = Math.abs(RAFT.s - s); if (k === 2 && a < 5 && a > 2 && !(RAFT['f' + i] > time)) { RAFT['f' + i] = time + 1.3; const [cx, cy] = raftC(s); for (const q of [-1, 1]) { const X = (cx + c + q * (w + 1.2)) * TS, Y = cy * TS - 26; fshot(X, Y, Math.cos(aimG(X, Y)) * 230, Math.sin(aimG(X, Y)) * 230, { col: '#ffe0b0', r: 4, life: 2.4 }); } SFX.bolt(); }
      if (RAFT.hit.has(i) || a > .9) return; if (Math.abs(RAFT.off - c) + 2.5 > w + .35) { RAFT.hit.add(i); girl.inv = 0; hurtGirl(k === 1 ? 3 : 2, girl.x, girl.y - 20); shake = 9; RAFT.v = Math.sign(c - RAFT.off) * 6; SFX.boom(); const r = raftR(); for (let q = 0; q < 24; q++) sparks(r.x + Math.random() * r.w, r.y + Math.random() * r.h, k === 1 ? '#c8e0ff' : '#a8844a', 1); } else if (a < .3) { RAFT.hit.add(i); tone(700, 1000, .12, 'triangle', .04); } });
    if (!SK.bossOn && (RAFT.cw || 0) < time && RAFT.s > 10 && RAFT.s < RTOT - 14) { RAFT.cw = time + 6; if (enemies.filter(e => e.kind === 'crow' && e.hp > 0 && e.raft).length < 3) for (const q of [-1, 1]) { const e = makeCrow(girl.x + q * 260, girl.y - 60); e.raft = 1; e.minion = true; e.st = 'circle'; enemies.push(e); } }
    if (RAFT.s <= 0 || RAFT.s >= RTOT) { RAFT.run = false; RAFT.home = -1; RAFT.off = 0; raftSet(); SFX.thunk(); for (const e of enemies) if (e.raft && e.hp > 0) { e.hp = 0; e.st = 'dead'; e.t = 1; } /* 一度降りるまで、折り返さない */ }
  },
  interact(L) { if (RAFT.run && onRaft()) L.push({ p: [girl.x, girl.y], act: raftFlip }); },
  lights(L) { const r = raftR(); if (r && seenU(r.x, r.y, 300)) L.push({ x: r.x + r.w / 2, y: r.y + r.h / 2, r: 420 }); },
  objs(objs) { tornDraw(objs); const r = raftR(); if (!r) return;
    // 綱（筏の道）
    if (seenU(r.x, r.y, 700)) objs.push({ y: -2e5, d: () => { g.strokeStyle = 'rgba(200,190,160,.22)'; g.lineWidth = 3; g.setLineDash([10, 12]); g.beginPath(); g.moveTo(RPX[0] * TS, 49 * TS); g.lineTo(RPX[0] * TS, RY[1] * TS); g.lineTo(RPX[1] * TS, RY[1] * TS); g.lineTo(RPX[1] * TS, 54 * TS); g.stroke(); g.setLineDash([]); } });
    if (seenU(r.x + 80, r.y + 60, 160)) { const bob = RAFT.run ? Math.sin(time * 3) * 1.5 : 0, X = r.x, Y = r.y + bob; objs.push({ y: -1e5, d: () => { g.fillStyle = 'rgba(0,0,10,.35)'; g.fillRect(X + 10, Y + 20, r.w, r.h); g.fillStyle = '#2c1c10'; g.fillRect(X - 3, Y - 3, r.w + 6, r.h + 12); for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? '#8a6238' : '#7a5430'; g.fillRect(X + k * r.w / 10, Y, r.w / 10 - 1, r.h); g.fillStyle = 'rgba(255,230,180,.16)'; g.fillRect(X + k * r.w / 10, Y, 2, r.h); } g.fillStyle = '#5a3c20'; g.fillRect(X, Y + 14, r.w, 7); g.fillRect(X, Y + r.h - 22, r.w, 7); for (const [a, b] of [[4, 4], [r.w - 4, 4], [4, r.h - 4], [r.w - 4, r.h - 4]]) { Eo('#2a1e14', X + a, Y + b, 7); Eo('#c8a868', X + a, Y + b, 4.5); } } });
      const [mx, my] = mast(); objs.push({ y: my + 6, d: () => { const w = W21.dir * W21.k, y = my + bob; Li('#2a1e14', 8, mx, y + 4, mx, y - 86); Li('#8a6238', 5, mx, y + 4, mx, y - 86); g.fillStyle = '#d8caa8'; g.beginPath(); g.moveTo(mx, y - 82); g.quadraticCurveTo(mx + w * 52, y - 62, mx + w * 34, y - 24); g.lineTo(mx, y - 20); g.fill(); g.strokeStyle = '#6a5a40'; g.lineWidth = 2; g.stroke(); Po('#c8342e', mx, y - 96, mx + w * 22, y - 91, mx, y - 86); if (RAFT.run) { const k = .5 + .3 * Math.sin(time * 6); g.globalAlpha = k; Po('#ffd27a', mx + w * 74, y - 50, mx + w * 58, y - 60, mx + w * 58, y - 40); g.globalAlpha = 1; } } }); }
    GATES.forEach(([s, c, w, k], i) => { const [cx, cy] = raftC(s), Y = cy * TS; if (!seenU(cx * TS, Y, 330)) return; const lx = (cx - 9.2) * TS, rx = (cx + 9.2) * TS, a = (cx + c - w) * TS, b = (cx + c + w) * TS, nx = !RAFT.hit.has(i);
      objs.push({ y: Y + 8, d: () => { for (const [x0, x1] of [[lx, a], [b, rx]]) { if (k === 1) { for (let q = x0; q < x1; q += 26) { const wob = Math.sin(time * 2 + q) * 4; Eo('#232840', q + 13, Y - 6 + wob, 22, 15); Eo('#3c4468', q + 13, Y - 12 + wob, 19, 11); } if ((time * 7 + i | 0) % 3 === 0) { const q = x0 + Math.random() * (x1 - x0); Li('#fff6a0', 2, q, Y - 2, q + 8, Y + 14, q - 4, Y + 22, q + 6, Y + 40); } }
          else { g.fillStyle = '#241a24'; g.fillRect(x0, Y - 8, x1 - x0, 12); g.fillStyle = '#5a4438'; g.fillRect(x0, Y - 7, x1 - x0, 5); for (let q = x0 + 4; q < x1; q += 15) Po('#8a8498', q - 5, Y - 5, q, Y - 26, q + 5, Y - 5); for (let q = x0 + 11; q < x1; q += 15) Po('#6a6480', q - 5, Y, q, Y + 18, q + 5, Y); } }
        for (const [x, d] of [[a, -1], [b, 1]]) { g.fillStyle = '#2a2436'; g.fillRect(x + (d < 0 ? -20 : 0), Y - 44, 20, 52); g.fillStyle = '#5a5470'; g.fillRect(x + (d < 0 ? -18 : 2), Y - 42, 16, 48); Eo(nx ? '#ffb040' : '#5a5060', x + d * 10, Y - 50, 6); if (nx) Eo('rgba(255,180,80,.25)', x + d * 10, Y - 50, 15); if (k === 2) { Eo('#c8483a', x + d * 10, Y - 62, 7); Po('#1c3a4a', x + d * 10 - 8, Y - 62, x + d * 10, Y - 77, x + d * 10 + 8, Y - 62); } } } }); });
  } });
function raftFlip() { if (W21.cd > 0) return; W21.cd = .28; flip21(false); W21.k = .45; SFX.clank(); tone(W21.dir > 0 ? 620 : 480, 560, .12, 'triangle', .05); }
FOES.bigvane.maxCd = .35; FOES.lookout.maxCd = .3;
Object.assign(FOES.bigvane.update.M, {
  // 竜巻：風に流されながら追ってくる
  torn: { w: 1.4, start: () => { tone(200, 700, .8, 'sawtooth', .05); }, run(n, dt, dx, dy, d, p) { n.sp += dt * 20; if (n.did < p && n.t > .4 + n.did * .3) { const a = n.did * 2.1 + n.t; tornado(n.x + Math.cos(a) * 40, n.y + Math.sin(a) * 26, 6 + p); n.did++; } return n.t > .8 + p * .3; } },
  // 群れの突撃：横一列の線が、段ちがいに二〜四回
  flock: { w: 1.4, start: () => { tone(700, 1100, .3, 'sawtooth', .05); tone(900, 1300, .3, 'sawtooth', .05, .2); }, run(n, dt, dx, dy, d, p) { if (n.did < p + 1 && n.t > .1 + n.did * .62) { const o = n.did++ % 2; for (let y = 6; y < 23; y += 2) { const Y = (y + o) * TS; lineShot(W21.dir > 0 ? 67 * TS : 93 * TS, Y, W21.dir > 0 ? 0 : Math.PI, 26 * TS, .72, 2); } SFX.swing(); } return n.t > .9 + (p + 1) * .62; } },
  // 羽の渦：回りながら撃ち続け、少女を引き寄せる
  gyre: { w: 1.2, when: (n, d, p) => p >= 2, run(n, dt, dx, dy, d, p) { n.sp += dt * 26; const q = 30 * spdMul() * dt; if (n.t > .4) move(girl, -dx / d * q, -dy / d * q); if (n.t > .5 + n.did * .1 && n.did < 24) { const a = n.did * .47; for (let k = 0; k < p; k++) fshot(n.x, n.y - 34, Math.cos(a + k * 6.283 / p) * 200, Math.sin(a + k * 6.283 / p) * 200, { col: '#a8c0e0', r: 5, arrow: 1 }); n.did++; } if (d < 34) hurtGirl(2, n.x, n.y); return n.t > 3.1; } },
});
FOES.lookout.armor = n => n.st === 'daze' || n.st === 'crash' ? { mul: 2, armored: false } : n.h < 26 ? { mul: 1.3, armored: false } : { mul: .5, armored: true };
Object.assign(FOES.lookout.ai.M, {
  // 絨毯爆撃：端から端へ爆発の壁が走る。すき間の道が蛇行する
  carpet: { w: 1.6, start(n, dx, dy, d, p) { n.cd0 = Math.random() < .5 ? 1 : -1; n.gp = 53 + RU(-3, 3); tone(260, 180, 1, 'square', .05); SFX.alert(); }, run(n, dt, dx, dy, d, p) { const N = 12; if (n.did < N && n.t > .3 + n.did * (.17 - p * .02)) { const k = n.did++, x = n.cd0 > 0 ? 28 + k * 2.75 : 58.5 - k * 2.75; n.gp = DG(n.gp + RU(-2.6, 2.6), 49.5, 58); const P = []; for (let y = 48; y <= 61; y += 2.3) if (Math.abs(y - n.gp) > 1.9) P.push([x * TS, y * TS]); eruptAt(P, 40, .8, 2, '#ff9a4d'); } n.x += (n.cd0 * 60) * dt; return n.t > 2.7; } },
  // 竜巻：風見の柱で風を変え、気球へ送り返すと綱が一本切れる
  torn: { w: 1.5, start: () => { tone(200, 700, .8, 'sawtooth', .05); }, run(n, dt, dx, dy, d, p) { if (n.did < 1 + p && n.t > .3 + n.did * .35) { n.did++; const L = W21.dir > 0; tornado((L ? 28 : 58) * TS, RU(49, 59) * TS, 8); } return n.t > 1 + p * .3; } },
  // 急降下：燃える籠ごと、三度落ちてくる（低い間は弱い）
  dive: { w: 1.5, when: (n, d, p) => p >= 2, start(n) { n.k = 0; n.to = [girl.x, girl.y]; rings.push({ x: girl.x, y: girl.y, r: 86, t: 0, dur: .75, warn: true }); }, run(n, dt, dx, dy, d, p) { if (n.t < .5) { const e = Math.min(1, dt * 9); n.x += (n.to[0] - n.x) * e; n.y += (n.to[1] - n.y) * e; return false; } if (!n.did) { n.h = Math.max(0, n.h - 620 * dt); if (n.h <= 0) { n.did = 1; n.t0 = n.t; slam(n, 86, 3); shockwave(n.x, n.y, 300, 260, 2); ringShot(n.x, n.y - 14, 12 + p * 2, 200, Math.random(), { col: '#ff9a4d', r: 5 }); } return false; } n.h = Math.max(0, n.h - 70 * dt); if (n.t > n.t0 + .55) { if (n.k++ < p) { n.t = 0; n.did = 0; n.h = 60; n.to = [girl.x, girl.y]; rings.push({ x: girl.x, y: girl.y, r: 86, t: 0, dur: .75, warn: true }); return false; } return n.t > n.t0 + 1.3; } return false; } },
  // 矢の壁：風下へ、すき間のある壁が続けて流れてくる
  gale: { w: 1.4, start: () => { W21.warn = .8; tone(300, 700, .9, 'sine', .05); }, run(n, dt, dx, dy, d, p) { if (n.t > .8 && !n.did) { n.did = 1; flip21(); n.gp = RU(50, 58); } if (n.did && n.did < 3 + p && n.t > .9 + n.did * .72) { n.did++; n.gp = DG(n.gp + RU(-5, 5), 49, 59); const X = W21.dir > 0 ? 26.7 * TS : 60.3 * TS; for (let y = 47.6; y < 61.6; y += .72) if (Math.abs(y - n.gp) > 1.5) fshot(X, y * TS, W21.dir * 215, 0, { col: '#cfe0ff', r: 5, life: 5, arrow: 1 }); SFX.bolt(); } return n.t > 1.4 + (3 + p) * .72; } },
});

// ================================================================ 22 鐘楼
// 拍の床：3色の床のうち、毎拍「鳴らない色」がひとつだけ。ほかの色に立っていると痛い
const BEAT = { on: false, t: 0, n: 0, safe: 0, next: 1, left: 0, R: null, T: 1.05, sz: 2 }, BCOL = ['255,120,120', '120,200,255', '255,215,110'];
const bcol = (x, y) => { const R = BEAT.R, a = (x - R[0]) / BEAT.sz | 0, b = (y - R[1]) / BEAT.sz | 0; return (a + b * 2 + (b >> 1)) % 3; };
const LANE = [73, 9, 96, 12];
function beatOn(R, sz, T, left) { Object.assign(BEAT, { on: true, t: 0, n: 0, R, sz, T, left, safe: Math.random() * 3 | 0, fl: 0 }); }
function beatUpdate(dt) { if (!BEAT.on) return; if (window.TSTOP > 0) return; BEAT.t += dt; BEAT.fl = Math.max(0, (BEAT.fl || 0) - dt * 4); if (BEAT.t < BEAT.T) { const h = BEAT.T * .5; if (BEAT.t >= h && BEAT.t - dt < h) tone([523, 659, 784][BEAT.safe], 520, .09, 'sine', .03); return; }
  BEAT.t -= BEAT.T; BEAT.n++; BEAT.fl = 1; BEAT.was = BEAT.safe; const tx = girl.x / TS | 0, ty = (girl.y - 4) / TS | 0, R = BEAT.R; tone([523, 659, 784][BEAT.safe], 520, .5, 'sine', .06); tone([262, 330, 392][BEAT.safe], 260, .3, 'triangle', .04);
  if (tx >= R[0] && tx <= R[2] && ty >= R[1] && ty <= R[3] && !solidAt(tx, ty) && bcol(tx, ty) !== BEAT.safe) { hurtGirl(2, girl.x, girl.y + 10); stunG(.25); }
  BEAT.safe = (BEAT.safe + 1 + (Math.random() * 2 | 0)) % 3; if (BEAT.left > 0 && --BEAT.left === 0) BEAT.on = false; }
function beatDraw(objs) { if (!BEAT.on) return; const R = BEAT.R; if (!seenU((R[0] + R[2]) / 2 * TS, (R[1] + R[3]) / 2 * TS, (R[2] - R[0]) * TS)) return; objs.push({ y: -9e4, d: () => { const k = BEAT.t / BEAT.T; for (let y = R[1]; y <= R[3]; y += 1) for (let x = R[0]; x <= R[2]; x += 1) { if (x * TS > cam.x + VW || x * TS + TS < cam.x || y * TS > cam.y + VH || y * TS + TS < cam.y || solidAt(x, y)) continue; const c = bcol(x, y), sf = c === BEAT.safe; g.fillStyle = `rgba(${BCOL[c]},${sf ? .5 : .13})`; g.fillRect(x * TS, y * TS, TS, TS); if (BEAT.fl > 0 && c !== BEAT.was) { g.fillStyle = `rgba(255,255,255,${.65 * BEAT.fl})`; g.fillRect(x * TS, y * TS, TS, TS); } else if (!sf && k > .45) { g.fillStyle = `rgba(255,60,40,${(k - .45) * .75})`; g.fillRect(x * TS, y * TS, TS, TS); } if (sf && (x - R[0]) % BEAT.sz === 0 && (y - R[1]) % BEAT.sz === 0) { g.strokeStyle = `rgba(255,255,255,${.5 + .4 * Math.sin(time * 14)})`; g.lineWidth = 2; g.strokeRect(x * TS + 2, y * TS + 2, BEAT.sz * TS - 4, Math.min(BEAT.sz, R[3] - y + 1) * TS - 4); } } } }); }
// 吊り鐘の足場：[左端の最小, 左端の最大, 幅, 位相]（マス）
const GOND = [[84, 90, 4, 0], [73, 76, 4, 1.57], [66, 69, 4, -1.57], [54, 57, 5, 1.57], [46, 49, 5, -1.57]], GONT = { t: 0, drop: 2 };
const gondX = (q, t) => (q[0] + q[1]) / 2 * TS + (q[1] - q[0]) / 2 * TS * Math.sin(t * 1.75 + q[3]) * 1.0;
const BALL = []; // 双子が投げ合う鐘
addon(22, { midHp: 1.15, bossHp: 1.5, benches: [[67, 9, 68.5, 10.7]],
  build(m) { fillM(m, 44, 21, 45, 24, '#'); fillM(m, 36, 2, 100, 13, '#');
    room(m, 66, 8, 100, 12); room(m, 36, 2, 100, 6); fillM(m, 97, 7, 100, 8, '.'); fillM(m, 69, 13, 71, 14, '.'); fillM(m, 69, 13, 71, 13, 'Z'); fillM(m, 40, 7, 42, 18, '.');
    fillM(m, 84, 3, 93, 6, 'v'); fillM(m, 66, 3, 79, 6, 'v'); fillM(m, 46, 3, 61, 6, 'v'); m[9][67] = 'W'; for (const [x, y] of [[100, 12], [37, 3]]) m[y][x] = 'c'; for (const [x, y] of [[100, 3], [63, 3], [66, 12]]) m[y][x] = 'o';
    faceWalls(m, 30, 0, 103, 20, '.XZv'); for (const [x, y] of [[74, 8], [82, 8], [90, 8], [40, 2], [54, 2], [64, 2], [73, 2], [81, 2], [95, 2]]) if (m[y][x] === 'w') m[y][x] = 'T'; return m; },
  solid: c => c === 'v' ? !RIDEOK : undefined, tile: (gg, x, y, c) => pitTile(gg, x, y, c),
  start() { RIDE = GOND.map(q => ({ x: gondX(q, 0), y: 3 * TS - 4, w: q[2] * TS, h: 4 * TS + 4 })); GONT.t = 0; }, reset() { BEAT.on = false; BALL.length = 0; },
  spawn(E) { E(makeChorist, [[80, 10], [92, 11], [81, 4], [63, 5]]); E(makeBellimp, [[86, 10], [95, 4], [64, 4], [44, 5]]); E(makeBat, [[72, 5], [53, 4]]); },
  update(dt) { if (mode !== 'play') return; const fz = window.TSTOP > 0; if (!fz) { GONT.t += dt; GOND.forEach((q, i) => rideMove(RIDE[i], gondX(q, GONT.t) - RIDE[i].x, 0)); }
    const inL = inRect(girl.x, girl.y, [72, 8, 97, 12]); if (inL && !BEAT.on) beatOn(LANE, 2, 1.1, 0); if (BEAT.on && BEAT.R === LANE) { if (!inL) BEAT.on = false; else BEAT.T = girl.x > 86 * TS ? .85 : 1.05; }
    beatUpdate(dt);
    // 上の回廊：天井の鐘が落ちてくる
    if (!fz && inRect(girl.x, girl.y, [44, 2, 96, 6])) { GONT.drop -= dt; if (GONT.drop <= 0) { GONT.drop = 1.7; const P = [[girl.x, girl.y]]; for (let k = 0; k < 2; k++) P.push([girl.x + RU(-150, 150), RU(4, 6.6) * TS]); eruptAt(P, 32, .85, 2, '#ffd890'); tone(660, 640, .5, 'sine', .04); } }
    for (let i = BALL.length - 1; i >= 0; i--) { const b = BALL[i], T = b.to; if (T.hp <= 0 || b.k <= 0) { BALL.splice(i, 1); continue; } if (fz) continue; if (b.w > 0) { b.w -= dt; if (b.w <= 0) teleU(b.x, b.y, Math.atan2(T.y - b.y, T.x - b.x), Math.hypot(T.x - b.x, T.y - b.y), .02); continue; } const dx = T.x - b.x, dy = T.y - b.y, d = Math.hypot(dx, dy) || 1, s = b.sp * dt; if (d < s + 14) { b.k--; b.to = T.twin; b.w = .16; tone(T.tint ? 660 : 495, 490, .5, 'sine', .06); ringShot(T.x, T.y - 30, 9, 190, b.k * .3, { col: '#ffd890', r: 5, note: 1 }); T.arm = -1; } else { b.x += dx / d * s; b.y += dy / d * s; } if (Math.hypot(girl.x - b.x, girl.y - b.y) < 27) hurtGirl(2, b.x, b.y); } },
  lights(L) { for (const [x, y] of [[76, 10], [86, 10], [95, 10], [98, 5], [88, 4], [73, 4], [54, 4], [41, 10]]) if (seenU(TC(x), TC(y), 200)) L.push({ x: TC(x), y: TC(y), r: 170 }); },
  objs(objs) { beatDraw(objs); for (const b of BALL) objs.push({ y: b.y + 8, d: () => { Eo('rgba(0,0,0,.35)', b.x, b.y + 4, 22, 8); bellArt(b.x, b.y - 18, 1.35, time * 13); } });
    RIDE.forEach((r, i) => { if (!seenU(r.x + r.w / 2, r.y, 160)) return; const a = Math.cos(GONT.t * 1.75 + GOND[i][3]) * .1; objs.push({ y: -1e5, d: () => { for (const s of [10, r.w - 10]) { Li('#1a1420', 5, r.x + s, r.y + 6, r.x + s - a * 300, r.y - 190); Li('#a8844a', 2, r.x + s, r.y + 6, r.x + s - a * 300, r.y - 190); } g.fillStyle = '#23160c'; g.fillRect(r.x - 2, r.y, r.w + 4, r.h + 8); for (let k = 0; k * 16 < r.h; k++) { g.fillStyle = k % 2 ? '#8a6238' : '#7a5430'; g.fillRect(r.x, r.y + 2 + k * 16, r.w, 15); g.fillStyle = 'rgba(255,230,180,.15)'; g.fillRect(r.x, r.y + 2 + k * 16, r.w, 2); } g.fillStyle = '#c8a050'; g.fillRect(r.x, r.y, 5, r.h + 6); g.fillRect(r.x + r.w - 5, r.y, 5, r.h + 6); } }); objs.push({ y: r.y + r.h + 40, d: () => { for (const s of [16, r.w - 16]) bellArt(r.x + s, r.y + r.h + 24, .8, a * 4); } }); }); } });
FOES.ringer.maxCd = .4; FOES.grandbell.maxCd = .3;
Object.assign(FOES.ringer.update.M, {
  // 鐘の投げ合い：二体の間を、大きな鐘が飛びかう
  toss: { w: 1.6, when: n => n.twin.hp > 0 && !BALL.length, run(n, dt, dx, dy, d, p) { n.arm = -Math.min(1, n.t * 2); if (n.t > .5 && !n.did) { n.did = 1; n.arm = 1; BALL.push({ x: n.x, y: n.y, to: n.twin, k: 5 + p, sp: 430 + p * 50, w: .01 }); SFX.swing(); } return n.t > .9; } },
  // 大回転：槌を伸ばして回る。二体は逆まわり
  whirl: { w: 1.2, run(n, dt, dx, dy, d, p) { n.arm = Math.sin(n.t * 20); if (n.t > .55 && !n.did) { n.did = 1; const a = Math.atan2(dy, dx) + 1.2, N = n.twin.hp <= 0 ? 4 : 2; for (let k = 0; k < N; k++) sweepBeam(n.x, n.y - 14, 200, a + k * 6.283 / N, (n.tint ? -1 : 1) * 2.1, 2.6, 2); } if (!n.did) rings.push({ x: n.x, y: n.y, r: 200, t: 0, dur: .05, warn: true }); return n.t > 3.3; } },
  // 連打：走りこみながら三連の大槌
  rush: { w: 1.4, start(n) { n.k = 0; rings.push({ x: girl.x, y: girl.y, r: 64, t: 0, dur: .55, warn: true }); n.to = [girl.x, girl.y]; }, run(n, dt, dx, dy, d, p) { n.arm = n.t < .5 ? -1 : 1; if (n.t < .5) { const ex = n.to[0] - n.x, ey = n.to[1] - n.y, q = Math.hypot(ex, ey) || 1; if (q > 20) move(n, ex / q * 420 * dt, ey / q * 420 * dt, 16); return false; } if (!n.did) { n.did = 1; slam({ x: n.to[0], y: n.to[1] }, 64); shockwave(n.to[0], n.to[1], 150, 230, 1); tone(330 + n.k * 60, 320, .6, 'sine', .06); } if (n.t > .72) { if (n.k++ < 2 + (n.twin.hp <= 0 ? 2 : 0)) { n.t = 0; n.did = 0; n.to = [girl.x, girl.y]; rings.push({ x: girl.x, y: girl.y, r: 64, t: 0, dur: .55, warn: true }); return false; } daze(n, 1.4); return true; } return false; } },
});
const cbell = () => M22.bells.filter(b => b.arena);
Object.assign(FOES.grandbell.update.M, {
  // 輪唱：隅の四つの鐘が次々に鳴り、輪が交わる
  canon: { w: 1.6, start(n) { n.od = [0, 1, 2, 3].sort(() => Math.random() - .5); }, run(n, dt, dx, dy, d, p) { const N = 4 + p * 2, S = .46 - p * .05; n.sw = Math.sin(n.t * 9) * .12; if (n.did < N && n.t > .2 + n.did * S) { const b = cbell()[n.od[n.did % 4]], f = [523, 659, 784, 1047][n.did % 4]; n.did++; if (b) { b.sw = 1; rings.push({ x: b.x, y: b.y, r: 40, t: 0, dur: .5, warn: true }); later(.5, () => { shockwave(b.x, b.y, 640, 270, 2); tone(f, f * .99, 1, 'sine', .06); }); } } return n.t > .8 + N * S; } },
  // 拍の床：部屋じゅうの床が鳴る。大鐘は攻撃を続ける
  floor: { w: 1.5, when: () => !BEAT.on, start: () => { SFX.alert(); }, run(n, dt, dx, dy, d, p) { n.sw = Math.sin(n.t * 12) * .2; if (!n.did) { n.did = 1; beatOn([2, 5, 30, 30], 3, 1.5 - p * .15, 6 + p * 2); } return n.t > .8; } },
  // 子鐘：降ってきた鐘が、少しして鳴りひびく
  brood: { w: 1.4, run(n, dt, dx, dy, d, p) { if (n.did < 4 + p * 2 && n.t > .2 + n.did * .24) { const a = n.did++, x = a % 2 ? TC(RU(4, 28)) : girl.x, y = a % 2 ? TC(RU(7, 28)) : girl.y; eruptAt([[x, y]], 42, .7, 2, '#ffd890'); const e = { x, y, t: 0 }; KID.push(e); } return n.t > .9 + (4 + p * 2) * .24; } },
  // 大跳ね：四隅へ跳ね、着くたびに輪と音符
  bound: { w: 1.3, when: (n, d, p) => p >= 2, start(n) { n.k = 0; n.fr = [n.x, n.y]; n.to = [girl.x, girl.y]; rings.push({ x: girl.x, y: girl.y, r: 80, t: 0, dur: .6, warn: true }); }, run(n, dt, dx, dy, d, p) { const t = n.t / .6; if (t < 1) { n.x = n.fr[0] + (n.to[0] - n.fr[0]) * t; n.y = n.fr[1] + (n.to[1] - n.fr[1]) * t; n.h = Math.sin(t * 3.14) * 110; keepIn(n, [2, 4, 30, 30], 2); return false; } n.h = 0; if (!n.did) { n.did = 1; slam(n, 80, 3); tone(147, 140, 1, 'sine', .09); shockwave(n.x, n.y, 260, 250, 2); ringShot(n.x, n.y - 20, 10 + p * 2, 200, n.k * .2, { col: '#ffd890', r: 5, note: 1 }); } if (n.t > .85) { if (n.k++ < 1 + p) { n.t = 0; n.did = 0; n.fr = [n.x, n.y]; n.to = [girl.x, girl.y]; rings.push({ x: girl.x, y: girl.y, r: 80, t: 0, dur: .6, warn: true }); return false; } return n.t > 1.3; } return false; } },
});
const KID = [];
{ const D = STAGE_D[22], u0 = D.update, o0 = D.objs, r0 = D.onRespawn; D.update = dt => { u0(dt); if (mode !== 'play') return; if (!SK.bossOn || SK.bossDead) KID.length = 0; if (window.TSTOP > 0) return; for (let i = KID.length - 1; i >= 0; i--) { const e = KID[i]; e.t += dt; if (e.t > 2.1) { KID.splice(i, 1); shockwave(e.x, e.y, 170, 200, 1); ringShot(e.x, e.y - 14, 8, 170, i, { col: '#ffd890', r: 5, note: 1 }); tone(990, 980, .5, 'sine', .04); } } };
  D.onRespawn = () => { r0(); KID.length = 0; };
  D.objs = L => { o0(L); for (const e of KID) L.push({ y: e.y + 6, d: () => { const f = Math.max(0, .7 - e.t) * 400, sh = e.t > 1.3 ? Math.sin(e.t * 50) * .25 : 0; Eo('rgba(0,0,0,.35)', e.x, e.y + 3, 16, 6); bellArt(e.x, e.y - 18 - f, 1.05, sh); if (e.t > 1.3) { g.strokeStyle = `rgba(255,120,80,${.5 + .4 * Math.sin(time * 25)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(e.x, e.y, 30, 18, 0, 0, 7); g.stroke(); } } }); }; }

// ================================================================ 23 時計塔
// 写し身：この区間で歩いた跡を覚えておき、6秒前・12秒前の姿を出す
const EC = { log: [], t: 0, door: [0, 0, 0], done: [false, false, false] }, ECR = [105, 11, 147, 43], ECD = 6;
const PLATE = [[119, 21, 0], [133, 21, 1], [141, 21, 1], [137, 37, 2], [130, 33, 2], [123, 37, 2]];
const EDOOR = [[127, 17, 128, 19], [136, 26, 138, 26], [105, 36, 105, 38]]; // 写し身の扉
const room3 = () => inRect(girl.x, girl.y, [108, 27, 147, 42]);
const ghosts = () => { const L = [], N = room3() ? 2 : 1; for (let k = 1; k <= N; k++) { const q = EC.log[EC.log.length - 1 - k * ECD * 30]; if (q) L.push(q); } return L; };
const dIdx = c => '123'.indexOf(c);
addon(23, { midHp: 1.5, bossHp: 1.6, benches: [[110, 13, 111.5, 14.7]], see: '123',
  build(m) { widen2(m, 150, 72); fillM(m, 87, 29, 89, 31, '#'); fillM(m, 87, 32, 89, 32, 'w'); fillM(m, 103, 18, 107, 20, '.'); fillM(m, 104, 18, 104, 20, 'Z');
    room(m, 108, 12, 126, 24); fillM(m, 127, 17, 128, 19, '1'); room(m, 129, 12, 146, 24); fillM(m, 136, 25, 138, 28, '.'); fillM(m, 136, 26, 138, 26, '2'); room(m, 108, 28, 146, 42); fillM(m, 136, 28, 138, 28, '.'); fillM(m, 98, 36, 107, 38, '.'); fillM(m, 105, 36, 105, 38, '3');
    for (const [x, y] of [[113, 16], [123, 23], [132, 16], [143, 16], [116, 32], [126, 36], [134, 36], [143, 32], [143, 40]]) m[y][x] = 'P'; m[13][110] = 'W'; for (const [x, y] of [[125, 13], [145, 23], [109, 41]]) m[y][x] = 'c'; for (const [x, y] of [[109, 23], [145, 41]]) m[y][x] = 'o'; m[29][109] = 'k';
    faceWalls(m, 96, 0, 149, 71, '.123Z'); for (const [x, y] of [[115, 12], [121, 12], [134, 12], [142, 12], [114, 28], [122, 28], [130, 28], [143, 28]]) if (m[y][x] === 'w') m[y][x] = 'T'; return m; },
  solid: c => { const i = dIdx(c); return i >= 0 ? !(EC.done[i] || EC.door[i] > 0) : undefined; },
  tile(gg, x, y, c) { if (dIdx(c) < 0) return false; const th = lookTheme(23); gg.drawImage(th.f, x % 8 * TS, y % 8 * TS, TS, TS, x * TS, y * TS, TS, TS); return true; },
  spawn(E) { E(makeTickman, [[122, 18], [140, 17], [114, 35], [131, 39], [142, 36]]); E(makeCogling, [[134, 15], [124, 33], [112, 39]]); E(makeStoneimp, [[137, 33], [118, 31]]); },
  start() { EC.done = [false, false, false]; }, reset() { EC.log.length = 0; EC.door = [0, 0, 0]; UNDO.log.length = 0; SKF.t = 0; },
  update(dt) { if (SKF.t > 0) SKF.t -= dt; if (mode !== 'play') return;
    if (inRect(girl.x, girl.y, ECR)) { EC.t += dt; while (EC.t >= 1 / 30) { EC.t -= 1 / 30; EC.log.push([girl.x, girl.y, girl.dir, girl.moving]); if (EC.log.length > 370) EC.log.shift(); } } else EC.log.length = 0;
    const who = [[girl.x, girl.y], ...ghosts()], now = PLATE.map(([x, y]) => who.some(q => Math.abs(q[0] - TC(x)) < 22 && Math.abs(q[1] - 4 - TC(y)) < 22)); EC.k = now.map((v, i) => v ? 1 : Math.max(0, ((EC.k || [])[i] || 0) - dt)); const P = EC.k.map(v => v > 0); // 離れても1秒は沈んだまま
    PLATE.forEach((_, i) => { if (P[i] && !(EC.p || [])[i]) { SFX.thunk(); tone(500 + i * 60, 700, .15, 'triangle', .04); } }); EC.p = P;
    EDOOR.forEach((d, i) => { const was = EC.done[i] || EC.door[i] > 0, near = girl.x > (d[0] - .6) * TS && girl.x < (d[2] + 1.6) * TS && girl.y > (d[1] - .5) * TS && girl.y < (d[3] + 1.8) * TS; const all = PLATE.every((q, k) => q[2] !== i || P[k]); if (all) EC.door[i] = .25; else if (!(EC.door[i] > 0 && near)) EC.door[i] = Math.max(0, EC.door[i] - dt); if (i && all) EC.done[i] = true; if (!i && girl.x > 129.4 * TS && girl.x < 147 * TS) EC.done[0] = true; const now = EC.done[i] || EC.door[i] > 0; if (now !== was) { reachT = -1; SFX.gate(); if (now) tone(392, 385, .8, 'sine', .05); } }); },
  lights(L) { for (const [x, y] of PLATE) if (seenU(TC(x), TC(y), 100)) L.push({ x: TC(x), y: TC(y), r: 90 }); for (const q of ghosts()) L.push({ x: q[0], y: q[1] - 14, r: 70 }); for (const [x, y] of [[117, 17], [137, 17], [115, 35], [128, 35], [140, 35]]) if (seenU(TC(x), TC(y), 220)) L.push({ x: TC(x), y: TC(y), r: 190 }); },
  objs(objs) {
    PLATE.forEach(([x, y, d], i) => { if (!seenU(TC(x), TC(y), 60)) return; objs.push({ y: -9e4, d: () => { const X = TC(x), Y = TC(y), on = (EC.p || [])[i], dn = EC.done[d]; g.fillStyle = '#1a1424'; g.fillRect(X - 20, Y - 18, 40, 38); g.fillStyle = on || dn ? '#3a78b8' : '#5a5270'; g.fillRect(X - 17, Y - 15 + (on ? 3 : 0), 34, 30); g.fillStyle = on || dn ? '#a8dcff' : '#8a80a4'; g.fillRect(X - 17, Y - 15 + (on ? 3 : 0), 34, 3); g.strokeStyle = on || dn ? '#e8f8ff' : '#c8a050'; g.lineWidth = 2; g.beginPath(); g.moveTo(X - 7, Y - 8); g.lineTo(X + 7, Y - 8); g.lineTo(X - 7, Y + 9); g.lineTo(X + 7, Y + 9); g.closePath(); g.stroke(); } }); });
    EDOOR.forEach((d, i) => { if (!seenU(TC(d[0]), TC(d[1]), 160)) return; const op = EC.done[i] || EC.door[i] > 0; for (let y = d[1]; y <= d[3]; y++) for (let x = d[0]; x <= d[2]; x++) objs.push({ y: y * TS + 28, d: () => { const X = x * TS, Y = y * TS, h = op ? 5 : 40; for (let k = 0; k < 4; k++) { g.fillStyle = '#141a2c'; g.fillRect(X + 1 + k * 8, Y + 28 - h, 7, h); g.fillStyle = '#5a90c8'; g.fillRect(X + 2 + k * 8, Y + 28 - h, 4, h); g.fillStyle = '#b8e0ff'; g.fillRect(X + 2 + k * 8, Y + 28 - h, 1, h); } if (!op) { g.fillStyle = '#c8a050'; g.fillRect(X, Y - 6, TS, 4); g.fillRect(X, Y + 12, TS, 4); } } });
      if (!EC.done[i]) { const N = PLATE.filter(q => q[2] === i), X = (d[0] + d[2] + 1) / 2 * TS, Y = d[1] * TS - 34; objs.push({ y: 1e5, d: () => N.forEach((q, k) => { const on = (EC.p || [])[PLATE.indexOf(q)]; Eo('#141a2c', X + (k - (N.length - 1) / 2) * 16, Y, 7); Eo(on ? '#8ad4ff' : '#4a4660', X + (k - (N.length - 1) / 2) * 16, Y, 5); }) }); } });
    const G = ghosts(); G.forEach((q, i) => objs.push({ y: q[1], d: () => { const o = { x: girl.x, y: girl.y, dir: girl.dir, inv: girl.inv, atk: girl.atk, moving: girl.moving }; Object.assign(girl, { x: q[0], y: q[1], dir: q[2], inv: 0, atk: 0, moving: q[3] }); g.save(); g.globalAlpha = .5 - i * .1; try { drawGirl(); } finally { Object.assign(girl, o); g.restore(); } Eo(`rgba(110,190,255,.22)`, q[0], q[1] - 16, 17, 24); g.strokeStyle = 'rgba(170,220,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(q[0], q[1] - 50, 6, -1.57, -1.57 + 6.283 * ((time * .5) % 1)); g.stroke(); txt(String((i + 1) * ECD), q[0], q[1] - 58, '#cfeaff', 10, 'center'); } }));
    // 時飛ばし：一瞬、色が裏返る
    if (SKF.t > 0) objs.push({ y: 2e7, d: () => { g.save(); g.globalCompositeOperation = 'difference'; g.fillStyle = `rgba(255,255,255,${Math.min(1, SKF.t * 9)})`; g.fillRect(cam.x, cam.y, VW, VH); g.restore(); } });
    for (const n of enemies) if (n.hp > 0 && (n.st === 'skip' || n.st === 'undo')) objs.push({ y: 1e6, d: () => {
      if (n.st === 'skip' && n.P) { for (let k = 1; k < n.P.length; k++) { const [a, b] = n.P[k - 1], [c, d] = n.P[k]; g.strokeStyle = `rgba(255,70,90,${.3 + .25 * Math.sin(time * 22)})`; g.lineWidth = 44; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.strokeStyle = 'rgba(255,220,220,.8)'; g.lineWidth = 2; g.stroke(); g.lineCap = 'butt'; } }
      if (n.st === 'undo') { const k = Math.min(1, n.t / 3.8), br = DG((n.u0 - n.hp) / n.need, 0, 1), y = n.y - 58; for (let q = 0; q < 3; q++) { g.strokeStyle = `rgba(120,255,190,${.6 - q * .15})`; g.lineWidth = 3; g.beginPath(); g.arc(n.x, y, 62 + q * 11, -time * 5 + q, -time * 5 + q + 4.2); g.stroke(); } g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 9; g.beginPath(); g.arc(n.x, y, 98, -1.57, 4.713); g.stroke(); g.strokeStyle = '#6affb0'; g.lineWidth = 6; g.beginPath(); g.arc(n.x, y, 98, -1.57, -1.57 + 6.283 * k); g.stroke(); g.strokeStyle = '#ff5a5a'; g.lineWidth = 6; g.beginPath(); g.arc(n.x, y, 108, -1.57, -1.57 + 6.283 * br); g.stroke(); } } });
  } });
BLADE23.push([137, 27, 40, .5], [118, 37, 90, 1.2]);
const SKF = { t: 0 }, UNDO = { log: [], t: 0 };
for (const k of ['secondknight', 'dialmaster']) FOES[k].noStop = 1; FOES.secondknight.maxCd = .3; FOES.dialmaster.maxCd = .3;
// 時飛ばし：通る道が赤く見え、次の瞬間にはもう斬り終わっている
const skipMove = (N, w, extra) => ({ w, start(n, dx, dy, d, p) { n.k = 0; skipPath(n, N(p)); }, run(n, dt, dx, dy, d, p) { const T = [.8, .66, .54][p - 1]; if (n.t < T) return false; if (!n.did) { n.did = 1; SKF.t = .13; const P = n.P; let h = false; for (let k = 1; k < P.length; k++) if (segHit(...P[k - 1], ...P[k], 27)) h = true; const e = P[P.length - 1]; for (let k = 1; k < P.length; k++) for (let q = 0; q < 7; q++) sparks(P[k - 1][0] + (P[k][0] - P[k - 1][0]) * q / 7, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * q / 7 - 14, '#cfe0ff', 1); n.x = e[0]; n.y = e[1]; n.P = null; shake = 8; SFX.swing(); tone(2400, 300, .18, 'square', .04); if (h) hurtGirl(3, girl.x, girl.y - 10); if (extra) extra(n, p); } if (n.t > T + .22 && n.k++ < p) { n.t = 0; n.did = 0; skipPath(n, N(p)); return false; } return n.t > T + .45; } });
function skipPath(n, N) { const B = n.kind === 'dialmaster' ? [75, 48, 101, 67] : [77, 10, 100, 27], P = [[n.x, n.y]], ok = (x, y) => [DG(x, B[0] * TS, B[2] * TS), DG(y, B[1] * TS, B[3] * TS)]; const a = Math.atan2(girl.y - n.y, girl.x - n.x); P.push(ok(girl.x + Math.cos(a) * 110, girl.y + Math.sin(a) * 90)); for (let k = 1; k < N; k++) { const b = Math.random() * 6.28, [x, y] = P[P.length - 1], c = Math.atan2(girl.y + Math.sin(b) * 50 - y, girl.x + Math.cos(b) * 50 - x); P.push(ok(x + Math.cos(c) * RU(190, 300), y + Math.sin(c) * RU(150, 240))); } n.P = P; tone(300, 900, .3, 'triangle', .04); }
// ---- 秒針の騎士：一秒を盗む ----
FOES.secondknight.update = brainU({
  // 秒刻みの連続突き
  cut: { w: 1.6, start(n, dx, dy, d, p) { n.k = 0; aimK(n, p); }, run(n, dt, dx, dy, d, p) { const T = [.44, .36, .3][p - 1]; if (n.t < T) return false; if (n.t < T + .2) { const hit = move(n, n.dd[0] * 1250 * dt, n.dd[1] * 1250 * dt, 16); if (d < 42) hurtGirl(2, n.x, n.y); for (let q = 0; q < 2; q++) parts.push({ x: n.x, y: n.y - 20 - q * 14, vx: 0, vy: 0, life: .3, col: 'rgba(200,220,255,.7)', g: 0, s: 5 }); if (!hit) return false; } SFX.swing(); tick23(2); if (n.k % 2) fanShot(n.x, n.y - 26, Math.atan2(dy, dx), 3 + p, 230, .22, { col: '#cfe0ff', r: 5 }); if (n.k++ < 2 + p) { n.t = 0; aimK(n, p); return false; } n.st = 'spin'; n.last = 'spin'; n.t = 0; n.did = 0; rings.push({ x: n.x, y: n.y, r: 112, t: 0, dur: .5, warn: true }); return false; } },
  spin: { w: .7, start: n => { rings.push({ x: n.x, y: n.y, r: 112, t: 0, dur: .5, warn: true }); }, run(n, dt, dx, dy, d, p) { if (n.t < .5) return false; if (!n.did) { n.did = 1; slam(n, 112); for (let k = 0; k < p + 1; k++) later(k * .22, () => n.hp > 0 && ringShot(n.x, n.y - 24, 13, 200, k * .24, { col: '#ffd890', r: 5 })); } if (n.t > .9) { daze(n, 2 - p * .25); } return false; } },
  // 時止め：少女の時を止め、まわりに刃の線と短剣を並べる
  stop: { w: 2.6, start(n) { rings.push({ x: n.x, y: n.y - 30, r: 100, t: 0, dur: .75, warn: true }); castRing(n, .75); tone(200, 1400, .7, 'sine', .06); }, run(n, dt, dx, dy, d, p) { if (n.t > .75 && !n.did) { n.did = 1; if (!foeStop(n, 1.55)) return true; n.n2 = 0; } if (n.did && n.n2 < 4 + p && n.t > .9 + n.n2 * .18) { const k = n.n2++, a = Math.random() * 6.28, o = [0, 34, -34, 62, -62, 90, -90][k], X = girl.x + Math.cos(a + 1.571) * o, Y = girl.y - 10 + Math.sin(a + 1.571) * o; n.x = DG(X - Math.cos(a) * 130, 77 * TS, 101 * TS); n.y = DG(Y - Math.sin(a) * 110, 10.5 * TS, 27.5 * TS); lineShot(X - Math.cos(a) * 230, Y - Math.sin(a) * 230, a, 460, 2.3 - n.t + .42, 2); tick23(2.5); for (let q = 0; q < 6; q++) sparks(n.x, n.y - 30, '#cfe0ff', 1); if (k === 0) knives(p >= 2 ? 22 : 16, 175, 5, 230 + p * 25); } return n.t > 2.95; } },
  skip: skipMove(p => p, 1.4),
  throw: { w: 1, when: (n, d) => d > 130, run(n, dt, dx, dy, d, p) { if (n.did < 1 + p && n.t > .1 + n.did * .34) { const o = n.did++ % 2 ? .13 : 0; for (let k = 0; k < 5; k++) lineShot(n.x, n.y - 12, Math.atan2(dy, dx) + (k - 2) * .26 + o, 440, .46, 2); tick23(2); } return n.t > .8 + p * .34; } },
}, { mid: 1, always: n => { if (n.st === 'idle') n.k = 0; }, walk(n, dt, dx, dy, d) { if (d > 100) move(n, dx / d * 90 * dt, dy / d * 90 * dt, 16); } });
function aimK(n, p) { const L = p >= 2 ? .22 : 0, a = Math.atan2(girl.y - n.y + (girl.vy || 0) * L, girl.x - n.x + (girl.vx || 0) * L); n.dd = [Math.cos(a), Math.sin(a)]; n.face = n.dd[0] >= 0 ? 1 : -1; teleU(n.x, n.y - 10, a, 250, .3); }
// ---- 文字盤の主：時止め・時飛ばし・時戻し ----
FOES.dialmaster.armor = n => S23.stop > 0 ? { mul: 2.4, armored: false } : n.st === 'daze' ? { mul: 2, armored: false } : n.st === 'undo' ? { mul: 1, armored: false } : { mul: .75, armored: true };
{ const M = FOES.dialmaster.update.M, u0 = FOES.dialmaster.update; delete M.rush; M.numeral.w = .9; M.accel.when = (n, d, p) => p >= 2; M.pend.when = () => !S23.bl; M.pend.run = n => n.t > .5; // 振り子は、ほかの技と重ねる
  Object.assign(M, {
    stop: { w: 1.8, start(n, dx, dy, d, p) { castRing(n, 1.25); castRing(n, 1, '#ffe29a'); tone(160, 1500, 1.2, 'sine', .08); rings.push({ x: n.x, y: n.y - 40, r: 130, t: 0, dur: 1.25, warn: true }); }, run(n, dt, dx, dy, d, p) { if (n.t < 1.25) { n.hr += dt * n.t * 14; n.mn -= dt * n.t * 18; if (S23.stop > 0 && n.t > .1) { foeStop(n, 0); return true; } return false; } const S = 1.35 + p * .2; if (!n.did) { n.did = 1; if (!foeStop(n, S)) return true; n.n2 = 0; } const T = n.t - 1.25;
      if (n.n2 === 0 && T > .15) { n.n2 = 1; knives(24, 165, 5, 300); tick23(2.5); } if (n.n2 === 1 && T > .5) { n.n2 = 2; knives(p >= 2 ? 28 : 20, 240, 6, 300, { a: .1 }); tick23(2.5); } if (n.n2 === 2 && T > .85) { n.n2 = 3; const a = Math.random() * 6.28, r = 190; n.x = DG(girl.x + Math.cos(a) * r, 76 * TS, 101 * TS); n.y = DG(girl.y + Math.sin(a) * r, 49 * TS, 67 * TS); tick23(2.5); for (let k = 0; k < 2 + p * 2; k++) lineShot(n.x, n.y - 10, Math.atan2(girl.y - n.y, girl.x - n.x) + (k - .5 - p) * .3, 460, S - T + .75, 2); }
      return T > S + .5; } },
    skip: skipMove(p => p + 1, 1.7, (n, p) => ringShot(n.x, n.y - 40, 9 + p * 3, 230, Math.random(), { col: '#ff9ab0', r: 5 })),
    // 時戻し：八秒前の体力と場所へ戻ろうとする。止めるには、輪が閉じる前に攻めきるか、レバーを引く
    undo: { w: 3, when: n => !(n.uT > time) && n.hp < n.maxHp * .5, start(n) { n.und = 1; n.u0 = n.hp; n.need = n.maxHp * .06; tone(900, 200, 3.6, 'triangle', .06); SFX.alert(); }, run(n, dt, dx, dy, d, p) { n.hr -= dt * 16; n.mn -= dt * 24; if (S23.stop > 0 || n.u0 - n.hp > n.need) { n.uT = time + 24; if (S23.stop > 0) foeStop(n, 0); else { daze(n, 2.8); SFX.boom(); for (let k = 0; k < 30; k++) sparks(n.x, n.y - 58, '#6affb0', 1); } return true; } if (n.t < 3.8) return false; n.uT = time + 30; SKF.t = .16; const to = n.maxHp; n.fp = 1; n.wasP = 1; n.und = 0; UNDO.log.length = 0; if (to > n.hp) { popAdd(n, to - n.hp, '#6affb0'); n.hp = to; } n._hp0 = n.hp; const o = UNDO.log[Math.max(0, UNDO.log.length - 7)]; if (o && inRect(o[1], o[2], [74, 47, 102, 67])) { for (let k = 0; k < 14; k++) sparks(girl.x, girl.y - 14, '#a8ffd0', 1); girl.x = o[1]; girl.y = o[2]; } fshots.length = 0; RV.length = 0; shake = 10; SFX.heal(); ringShot(n.x, n.y - 56, 20, 220, 0, { col: '#8affc0', r: 5 }); return true; } },
    // 長針と短針：二本の針がちがう速さで回り、途中で逆に回りだす
    hands: { w: 1.5, start(n) { tone(196, 392, .8, 'sine', .07); n.sweep = []; rings.push({ x: n.x, y: n.y, r: 120, t: 0, dur: .8, warn: true }); }, run(n, dt, dx, dy, d, p) { if (n.t < .8) return false; if (!n.did) { n.did = 1; const a = Math.atan2(dy, dx), V = [[1.15, 2], [-.62, 3.6]]; if (p >= 3) V.push([1.15, 5.1]); for (const [v, o] of V) { sweepBeam(n.x, n.y - 14, 470, a + o, v, 4.6, 2); n.sweep.push(hazards[hazards.length - 1]); } } if (n.did === 1 && n.t > 3.1) { n.did = 2; for (const h of n.sweep) h.va *= -1.25; tick23(3); SFX.clank(); } n.sweep.forEach((h, i) => { if (i < 2) n[i ? 'hr' : 'mn'] = h.a; }); if (n.t > 1 + (n.q = n.q || 0) * .9 && n.q < 5) { n.q++; ringShot(n.x, n.y - 56, 7 + p, 165, n.q * .4, { col: '#ffd890', r: 5 }); } if (n.t > 5.4) { n.q = 0; return true; } return false; } },
  });
  FOES.dialmaster.update = function (n, dt, dx, dy, d) { if (n.hp > 0 && SK.bossOn) { UNDO.t += dt; if (UNDO.t > .5) { UNDO.t = 0; UNDO.log.push([n.hp, girl.x, girl.y]); if (UNDO.log.length > 16) UNDO.log.shift(); } const p = P3(n); if (!n.und && n.hp < n.maxHp * .45 && n.st !== 'daze') { n.hp = n.maxHp * .45; n.sweep = []; n.P = null; n.st = n.last = 'undo'; n.t = 0; n.did = 0; n.dd = [0, 1]; M.undo.start(n); } else if ((p > (n.fp || 0) || time - (n.sT || 0) > 12) && n.st === 'idle') { n.fp = Math.max(n.fp || 0, p); n.sT = time; n.st = n.last = 'stop'; n.t = 0; n.did = 0; n.dd = [0, 1]; M.stop.start(n, dx, dy, d, p); } } return u0(n, dt, dx, dy, d); }; FOES.dialmaster.update.M = M; }
// 騎士は、目をさました直後と、体力の段が変わるたびに、かならず時を止める
{ const u0 = FOES.secondknight.update, M = u0.M; FOES.secondknight.update = function (n, dt, dx, dy, d) { if (n.hp > 0 && n.st === 'idle' && (P3(n) > (n.fp || 0) || time - (n.sT || 0) > 10)) { n.fp = Math.max(n.fp || 0, P3(n)); n.sT = time; n.st = n.last = 'stop'; n.t = 0; n.did = 0; n.dd = [0, 1]; M.stop.start(n); } return u0(n, dt, dx, dy, d); }; FOES.secondknight.update.M = M; }
// 落とし物：体力・俊足のカードを落としやすい敵
for (const [k, it, p] of [['golem', 'c:vital', .04], ['brute', 'c:vital', .05], ['crab', 'c:vital', .25], ['yeti', 'c:vital', .25], ['goldgolem', 'c:vital', .3], ['ringer', 'c:vital', .3], ['rat', 'c:swift', .02], ['cockerel', 'c:swift', .05], ['tickman', 'c:swift', .04], ['hound', 'c:swift', .2], ['prismknight', 'c:swift', .25], ['bigvane', 'c:swift', .3], ['secondknight', 'c:swift', .3]]) (FAVOR[k] = FAVOR[k] || []).push([it, p]);
// 新しい区間の宝箱
Object.assign(STAGE_D[22].loot, { '100,12': 'card', '37,3': 'goldgear' }); Object.assign(STAGE_D[23].loot, { '125,13': 'card', '145,23': 'card', '109,41': 'goldgear' });
