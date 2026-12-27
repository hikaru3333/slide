// 夜明けの城 — 裏の道（分岐）：4面と14面の隠し通路・隠しボス・隠し階段と、裏の面で使う部品・雑魚
//   4面  → 裏1（7.5）月影の苔洞窟 → 裏2（8.5）城壁の迷路 → 10面
//   14面 → 裏3（17.5）根の突き抜けた天井裏 → 裏4（18.5）蔦の屋根 → 20面
// 番号が小数なので、敵の強さ・落とし物・守りの式はそのまま「三つ先の面」なみになる（表は arsenal.js）
'use strict';
const URA = { 7.5: { no: 1, prev: 4, next: 8.5 }, 8.5: { no: 2, prev: 7.5, next: 10 }, 17.5: { no: 3, prev: 14, next: 18.5 }, 18.5: { no: 4, prev: 17.5, next: 20 }, 26.5: { no: 5, prev: 23, next: 27 } };

// ================= 部品：ボスの頭 =================
const P3 = n => n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3;
const aimG = (x, y) => Math.atan2(girl.y - 16 - y, girl.x - x);
const RU = (a, b) => a + Math.random() * (b - a);
// 技の表 M と、ふだんの歩き方から、ボスの動きを組み立てる。技は同じものが続かないように選ぶ
//   M[技] = { w 重み, when(n,d,p), start(n,dx,dy,d,p), run(n,dt,dx,dy,d,p) → true で終わり, cd 次までの間 }
function brainU(M, o = {}) {
  const fn = function (n, dt, dx, dy, d) { const names = Object.keys(M); // 技はあとから足せる（fn.M）
    if (n.hp <= 0) return; d = d || 1; const p = P3(n);
    if (n.st === 'sleep') { if (o.wake ? o.wake(n) : !o.mid && SK.bossOn) { n.st = 'roar'; n.t = 0; SFX.alert(); tone(140, 80, 1, 'sawtooth', .07); shake = 6; } else if (o.mid) wakeMid(n, o.R || 230); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'idle'; n.t = 0; n.cd = .6; } return; }
    if (o.always) o.always(n, dt, dx, dy, d, p);
    if (n.st === 'daze') { if (n.t > (n.dz || 1.8)) { n.st = 'idle'; n.t = 0; n.cd = .4; } return; }
    if (n.st === 'idle') { if (!n.noFace) n.face = dx >= 0 ? 1 : -1; if (o.walk) o.walk(n, dt, dx, dy, d, p); n.cd -= dt; if (n.cd > 0) return;
      const L = names.filter(k => k !== n.last && (!M[k].when || M[k].when(n, d, p))); if (!L.length) { n.last = ''; return; }
      let r = Math.random() * L.reduce((a, k) => a + (M[k].w || 1), 0), pick = L[0]; for (const k of L) { r -= M[k].w || 1; if (r <= 0) { pick = k; break; } }
      n.st = pick; n.last = pick; n.t = 0; n.did = 0; n.dd = [dx / d, dy / d]; if (M[pick].start) M[pick].start(n, dx, dy, d, p); return; }
    const m = M[n.st]; if (!m) { n.st = 'idle'; return; }
    if (m.run(n, dt, dx, dy, d, p) && n.st !== 'daze') { n.st = 'idle'; n.t = 0; n.cd = (m.cd || .9) * (n.hidden ? (p >= 3 ? .6 : p >= 2 ? .8 : 1) : p >= 3 ? 1 : p >= 2 ? 1.05 : 1.1); }
  };
  fn.M = M; return fn;
}
// 予告だけの線（当たらない）
const teleU = (x, y, a, len, delay) => hazards.push({ k: 'line', x, y, a, len, t: -delay, dur: .02, dmg: 0, hit: true });
const daze = (n, t = 1.8) => { n.st = 'daze'; n.t = 0; n.dz = t; shake = Math.max(shake, 7); SFX.slam(); };
const fanShot = (x, y, a, N, sp, gap, o) => { for (let k = 0; k < N; k++) { const b = a + (k - (N - 1) / 2) * gap; fshot(x, y, Math.cos(b) * sp, Math.sin(b) * sp, { ...o }); } };
const ringShot = (x, y, N, sp, a0, o) => { for (let k = 0; k < N; k++) { const b = a0 + k / N * 6.283; fshot(x, y, Math.cos(b) * sp, Math.sin(b) * sp, { ...o }); } };
const puffU = (x, y, N, col, sp = 60, g0 = 60) => { for (let k = 0; k < N; k++) parts.push({ x: x + RU(-8, 8), y: y + RU(-6, 6), vx: RU(-sp, sp), vy: RU(-sp, sp * .3), life: RU(.5, 1.1), col, g: g0, s: 2 + (k % 2) }); };
const keepIn = (n, A, m = 1) => { n.x = Math.max((A[0] + m) * TS, Math.min((A[2] + 1 - m) * TS, n.x)); n.y = Math.max((A[1] + 2 + m * .5) * TS, Math.min((A[3] + .8) * TS, n.y)); };
const Eo = (col, x, y, rx, ry = rx, r = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); };
const Po = (col, ...p) => { g.fillStyle = col; g.beginPath(); g.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.closePath(); g.fill(); };
const Li = (col, w, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.stroke(); g.lineCap = 'butt'; };
const Cu = (col, w, x0, y0, cx, cy, x1, y1) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); g.lineCap = 'butt'; };
const hsh = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };

// 地図づくり：通路のすぐ上の岩を壁の面にする
function faceWalls(m, x0 = 0, y0 = 0, x1 = m[0].length - 1, y1 = m.length - 1, open = '.') { for (let y = y1; y > y0; y--) for (let x = x0; x <= x1; x++) if (open.includes(m[y][x]) && m[y - 1][x] === '#') m[y - 1][x] = 'w'; }
function wayU(m, pts, w = 1, c = '.') { for (let i = 0; i < pts.length - 1; i++) { let [x, y] = pts[i]; const [X, Y] = pts[i + 1]; for (;;) { fillM(m, x, y, x + w - 1, y + w - 1, c); if (x === X && y === Y) break; x += Math.sign(X - x); y += Math.sign(Y - y); } } }
function blobU(m, cx, cy, rx, ry, c = '.') { for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) { if (y < 2 || x < 1 || y > m.length - 2 || x > m[0].length - 2) continue; const a = Math.atan2((y - cy) / ry, (x - cx) / rx), q = 1 + .1 * Math.sin(a * 3 + cx) + .07 * Math.sin(a * 7 + cy); if (Math.hypot((x - cx) / rx, (y - cy) / ry) < q) m[y][x] = c; } }

// ================= 雑魚：苔玉（きのこを背負った苔のかたまり） =================
// ぽよぽよ跳ねて近づき、ときどき胞子をふく（吸うと足が遅くなる）
window.makeMossling = (x, y) => mk('mossling', x, y, 26, { cap: Math.random() * 3 | 0 });
FOES.mossling = {
  kb: 100, fade: 1, hit: n => ({ x: n.x, y: n.y - 12, r: 11 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; if (n.st === 'idle') { if (seesGirl(n, 210)) { n.st = 'hop'; n.t = 0; } return; }
    n.face = dx >= 0 ? 1 : -1; n.cd -= dt;
    if (n.st === 'hop') { const k = n.t % .7; if (k < .4) move(n, dx / d * 95 * dt, dy / d * 95 * dt, 8); if (d < 15) hurtGirl(1, n.x, n.y); if (n.cd <= 0 && d < 120) { n.st = 'puff'; n.t = 0; n.did = 0; rings.push({ x: n.x, y: n.y, r: 48, t: 0, dur: .6, warn: true }); } }
    else if (n.st === 'puff') { if (n.t > .6 && !n.did) { n.did = 1; puffU(n.x, n.y - 14, 16, 'rgba(180,240,150,.8)', 80, -10); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 48) { hurtGirl(1, n.x, n.y); girl.slowT = Math.max(girl.slowT || 0, 1.6); } tone(260, 160, .2, 'triangle', .04); } if (n.t > 1) { n.st = 'hop'; n.t = 0; n.cd = 2.4; } }
  },
  draw(n) {
    g.save(); corpseFade(n); const k = n.st === 'hop' ? n.t % .7 : 9, h = k < .4 ? Math.sin(k / .4 * Math.PI) * 9 : 0, sq = k > .4 && k < .55 ? 1.2 : n.st === 'puff' ? 1 + Math.sin(n.t * 30) * .06 + n.t * .2 : 1; shadow(n.x, n.y, 10); const x = n.x, y = n.y - h;
    flashDraw(() => { Eo('#2e5a30', x, y - 8, 11 * sq, 9 / sq); Eo('#4a8a44', x - 2, y - 10, 8 * sq, 6 / sq); for (let q = 0; q < 6; q++) { g.fillStyle = q % 2 ? '#7ac05a' : '#3a7038'; g.fillRect(x - 9 + q * 3.4, y - 13 + (q * 5) % 7, 2, 3); }
      g.fillStyle = '#fff8d8'; g.fillRect(x - 5 + n.face * 3, y - 9, 3, 4); g.fillRect(x + 2 + n.face * 3, y - 9, 3, 4); g.fillStyle = '#1a2418'; g.fillRect(x - 4 + n.face * 4, y - 8, 1, 2); g.fillRect(x + 3 + n.face * 4, y - 8, 1, 2);
      const C = [['#7ad8ff', '#c8f4ff'], ['#c88aff', '#ecd0ff'], ['#ffb05a', '#ffe0b0']][n.cap]; g.fillStyle = '#e8e0c8'; g.fillRect(x - 2, y - 20, 4, 6); Eo(C[0], x, y - 20, 8, 5); Eo(C[1], x - 2, y - 22, 3, 1.6); }, n.flash > 0); g.restore();
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 4); cardDrop(n, .06); puffU(n.x, n.y - 10, 8, '#6ab04a'); },
};
// ================= 雑魚：石像の小鬼 =================
// 石のふりをしていて（硬い）、近づくと目が光って飛びかかる
window.makeStoneimp = (x, y) => mk('stoneimp', x, y, 34, { st: 'stone', h: 0 });
FOES.stoneimp = {
  kb: 60, fade: 1, hit: n => ({ x: n.x, y: n.y - 18 - n.h, r: 12 }), armor: n => n.st === 'stone' ? { mul: .25, armored: true } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.face = dx >= 0 ? 1 : -1; n.cd -= dt;
    if (n.st === 'stone' || n.st === 'idle') { n.h = Math.max(0, n.h - dt * 60); if (d < 130 && n.cd <= 0 && seesGirl(n, 130)) { n.st = 'wake'; n.t = 0; tone(180, 320, .25, 'sawtooth', .04); } return; }
    if (n.st === 'wake') { n.h = Math.min(20, n.h + dt * 40); if (n.t > .55) { n.st = 'swoop'; n.t = 0; n.dd = [dx / d, dy / d]; n.k = 0; } }
    else if (n.st === 'swoop') { const hit = flyMove(n, n.dd[0] * 270 * dt, n.dd[1] * 270 * dt); if (d < 17) hurtGirl(1, n.x, n.y); if (hit || n.t > .55) { n.k++; if (n.k < 3) { n.st = 'turn'; n.t = 0; } else { n.st = 'stone'; n.cd = 2; for (let q = 0; q < 5; q++) sparks(n.x, n.y, '#8a8a9a', 1); } } }
    else if (n.st === 'turn') { flyMove(n, -dy / d * 50 * dt, dx / d * 50 * dt); if (n.t > .4) { n.st = 'swoop'; n.t = 0; n.dd = [dx / d, dy / d]; } }
  },
  draw(n) {
    g.save(); corpseFade(n); shadow(n.x, n.y, 10); const st = n.st === 'stone' || n.st === 'idle', y = n.y - n.h, a = st ? 0 : Math.sin(time * 18) * 7, C = st ? ['#5a5c6a', '#7c7e8e', '#44465a'] : ['#5a5a78', '#8486a8', '#3e3e5a']; g.translate(n.x, 0); g.scale(n.face, 1);
    flashDraw(() => { for (const s of [-1, 1]) { Po(C[2], s * 4, y - 22, s * 19, y - 32 - a, s * 17, y - 20 - a * .5, s * 12, y - 16); Li(C[1], 1, s * 4, y - 22, s * 19, y - 32 - a); }
      Eo(C[0], 0, y - 13, 9, 11); Eo(C[1], 1, y - 16, 5, 5); g.fillStyle = C[0]; g.fillRect(-8, y - 5, 5, 5); g.fillRect(3, y - 5, 5, 5); Eo(C[0], 2, y - 26, 7, 6.5); Po(C[1], -3, y - 30, -6, y - 37, 0, y - 32); Po(C[1], 4, y - 31, 8, y - 38, 8, y - 30); g.fillStyle = st ? '#2a2c3a' : '#ffb03a'; g.fillRect(2, y - 28, 2, 2); g.fillRect(6, y - 28, 2, 2); g.fillStyle = '#2a2c3a'; g.fillRect(3, y - 23, 6, 1);
      if (st) { Eo('#4a7a44', -4, y - 8, 4, 2); Eo('#5a9a4c', 4, y - 32, 3, 1.5); } }, n.flash > 0); g.restore();
  },
  defeat(n) { SFX.clank(); n.st = 'dead'; lootMats(n, 5); cardDrop(n, .07); puffU(n.x, n.y - 14, 10, '#7c7e8e', 90, 200); },
};
// ================= 雑魚：からす =================
// 屋根の上をぴょんぴょん歩き、狙いを定めて急降下。落とし物をくわえて飛ぶことはしない
window.makeCrow = (x, y) => mk('crow', x, y, 20, { h: 0 });
FOES.crow = {
  kb: 140, fade: 1, hit: n => ({ x: n.x, y: n.y - 10 - n.h, r: 11 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.face = dx >= 0 ? 1 : -1; n.cd -= dt;
    if (n.st === 'idle') { n.h = Math.max(0, n.h - 60 * dt); if (seesGirl(n, 260)) { n.st = 'rise'; n.t = 0; tone(520, 360, .18, 'sawtooth', .04); tone(500, 340, .18, 'sawtooth', .04, .22); } return; }
    if (n.st === 'rise') { n.h = Math.min(46, n.h + 110 * dt); const a = time * 1.6 + n.hx; flyMove(n, (dx / d * (d > 130 ? 1 : -.4) + Math.cos(a) * .7) * 80 * dt, (dy / d * (d > 130 ? 1 : -.4) + Math.sin(a) * .7) * 80 * dt); if (n.cd <= 0 && n.t > .6) { n.st = 'aim'; n.t = 0; n.dd = [dx / d, dy / d]; tone(700, 420, .2, 'sawtooth', .05); } }
    else if (n.st === 'aim') { if (n.t > .38) { n.st = 'dive'; n.t = 0; } }
    else if (n.st === 'dive') { n.h = Math.max(6, 46 - n.t * 170) + Math.max(0, n.t - .5) * 120; const hit = flyMove(n, n.dd[0] * 330 * dt, n.dd[1] * 330 * dt); if (d < 17 && n.h < 26) hurtGirl(1, n.x, n.y); if (hit || n.t > .75) { n.st = 'rise'; n.t = 0; n.cd = 1.3 + Math.random(); } }
  },
  draw(n) {
    g.save(); corpseFade(n); shadow(n.x, n.y, 8 - n.h * .06); const y = n.y - 6 - n.h, fly = n.st !== 'idle', f = n.st === 'dive' ? -4 : Math.sin(time * 16 + n.hx) * 9, hop = fly ? 0 : Math.abs(Math.sin(time * 3 + n.hx)) * 2; g.translate(n.x, 0); g.scale(n.face, 1);
    flashDraw(() => { if (fly) for (const s of [0, 1]) { const col = s ? '#23253a' : '#383c58'; Po(col, -3, y - 5, -12 + s * 4, y - 10 - f, -20 + s * 5, y - 6 - f * 1.3, -13 + s * 3, y - 2 - f * .4, 4, y - 2); Po(col, 2, y - 5, 11, y - 11 - f, 18, y - 7 - f * 1.2, 11, y - 2); }
      Eo('#23253a', 0, y - 4 - hop, 9, 5.5, -.15); Po('#1a1c2c', -7, y - 4 - hop, -16, y - 1 - hop, -15, y + 2 - hop, -5, y - 1 - hop); Eo('#2c3048', 7, y - 9 - hop, 4.8); Po('#e0b050', 10, y - 10 - hop, 17, y - 7 - hop, 10, y - 6 - hop); g.fillStyle = n.st === 'aim' ? '#ff5a3a' : '#ffe08a'; g.fillRect(7, y - 11 - hop, 2, 2); g.fillStyle = 'rgba(140,150,220,.5)'; g.fillRect(-4, y - 8 - hop, 7, 1); if (!fly) { g.fillStyle = '#c89040'; g.fillRect(-1, y + 1 - hop, 1, 4 + hop); g.fillRect(3, y + 1 - hop, 1, 4 + hop); } }, n.flash > 0); g.restore();
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 3); cardDrop(n, .05); famDrop(n, 'hawk', .01); for (let k = 0; k < 8; k++) parts.push({ x: n.x, y: n.y - 20, vx: RU(-60, 60), vy: RU(-50, 0), life: 1.2, col: '#2c3048', g: 30, s: 3 }); },
};
// ================= 雑魚：屋根のとかげ =================
// 瓦と同じ色になって待ち伏せ、すばやく走って噛みつく
window.makeLizard = (x, y) => mk('lizard', x, y, 24, { hue: Math.random() < .5 ? 0 : 1, da: 0 });
FOES.lizard = {
  kb: 110, fade: 1, hit: n => ({ x: n.x, y: n.y - 6, r: 12 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.cd -= dt;
    if (n.st === 'idle') { if (d < 170 && seesGirl(n, 170)) { n.st = 'run'; n.t = 0; } return; }
    if (n.st === 'run') { const a = Math.atan2(dy, dx) + Math.sin(time * 2.4 + n.hx) * (d > 70 ? .9 : .2); n.da = a; const stop = n.t % 1.1 > .75; if (!stop) move(n, Math.cos(a) * 150 * dt, Math.sin(a) * 150 * dt, 8); if (d < 72 && n.cd <= 0) { n.st = 'coil'; n.t = 0; n.dd = [dx / d, dy / d]; n.da = Math.atan2(dy, dx); } }
    else if (n.st === 'coil') { if (n.t > .32) { n.st = 'bite'; n.t = 0; } }
    else if (n.st === 'bite') { move(n, n.dd[0] * 360 * dt, n.dd[1] * 360 * dt, 8); if (d < 17) hurtGirl(1, n.x, n.y); if (n.t > .24) { n.st = 'flee'; n.t = 0; } }
    else if (n.st === 'flee') { n.da = Math.atan2(-dy, -dx); move(n, -dx / d * 170 * dt, -dy / d * 170 * dt, 8); if (n.t > .5) { n.st = 'run'; n.t = 0; n.cd = .9 + Math.random(); } }
  },
  draw(n) {
    g.save(); corpseFade(n); if (n.st === 'idle' && n.hp > 0) g.globalAlpha = .42; shadow(n.x, n.y, 9); const w = Math.sin(time * (n.st === 'run' || n.st === 'flee' ? 20 : 3) + n.hx) * 4, C = n.hue ? ['#4a7a4a', '#7ab860', '#2e5234'] : ['#8a5a44', '#c08a60', '#5e3a30']; g.translate(n.x, n.y - 5); g.rotate(n.da || 0);
    flashDraw(() => { Cu(C[0], 5, -8, 0, -16, w, -26, -w); Cu(C[2], 2, -16, w * .5, -22, w * .4, -28, -w); for (const [x, s] of [[-5, 1], [-5, -1], [6, 1], [6, -1]]) Li(C[2], 2.5, x, s * 3, x + s * w * .7 + 2, s * 9); Eo(C[0], 0, 0, 11, 5.5); Eo(C[1], 0, -1, 8, 2.4); for (let k = 0; k < 4; k++) { g.fillStyle = C[2]; g.fillRect(-7 + k * 4, -3 + (k % 2) * 3, 2, 2); } Eo(C[0], 13, 0, 6, 4.5); g.fillStyle = '#ffe26a'; g.fillRect(13, -4, 2, 2); g.fillRect(13, 2, 2, 2); if (n.st === 'coil' || (time * 1.3 + n.hx) % 2 < .15) Li('#ff5a7a', 1, 18, 0, 25, 0); }, n.flash > 0); g.restore();
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 4); cardDrop(n, .06); },
};
Object.assign(FAVOR, { mossling: [['c:poison', .04], ['wood', .15], ['f:moth', .02]], stoneimp: [['c:knock', .04], ['nail', .15], ['w:hammer', .02]], crow: [['c:homing', .04], ['gear', .15], ['w:dagger', .02]], lizard: [['c:para', .04], ['powder', .15], ['w:whip', .02]] });

// ================= 隠し通路 =================
const HID = {
  4: { door: [63, 34], side: 1, to: 7.5, kind: 'mossguard', ref: 5000, th: 7.5, area: [63, 3, 111, 45], bench: [83, 24, 84.5, 25.6], arena: [87, 4, 109, 20], gate: [[98, 21]], at: [98, 11], stairs: [98, 5],
    ext(m) { for (const r of m) while (r.length < 113) r.push('#');
      // 細く長い、曲がりくねった抜け道。途中で苔の小部屋（作業台）
      wayU(m, [[64, 34], [76, 34], [76, 43], [92, 43], [92, 38], [80, 38], [80, 32], [95, 32], [95, 28], [70, 28], [70, 22], [79, 22], [79, 26], [82, 26]]); room(m, 82, 23, 87, 28); m[24][83] = 'W'; m[23][85] = 'T'; wayU(m, [[87, 26], [98, 26], [98, 20]]);
      room(m, 87, 4, 109, 20); for (const x of [91, 105]) m[4][x] = 'T'; for (const [x, y] of [[89, 7], [107, 7], [89, 18], [107, 18]]) m[y][x] = 'P'; faceWalls(m, 63, 1); return m; },
    mobs: E => { E(makeMossling, [[72, 34], [84, 43], [90, 38], [86, 32], [92, 28], [76, 28], [74, 22]]); E(makeBat, [[76, 40], [80, 35], [95, 30]]); E(makeStoneimp, [[92, 41], [70, 25]]); } },
  14: { door: [65, 16], side: 0, to: 17.5, kind: 'rootking', ref: 85000, th: 17.5, area: [62, 16, 106, 45], bench: [78, 39, 79.5, 40.6], arena: [88, 26, 105, 44], gate: [[87, 41], [87, 42]], at: [97, 34], stairs: [97, 27],
    ext(m) { // 根が城の壁を突き破ってできた、くねった道
      wayU(m, [[65, 17], [65, 26], [83, 26], [83, 31], [66, 31], [66, 43], [73, 43], [73, 35], [80, 35], [80, 38]]); room(m, 77, 38, 83, 44); m[39][78] = 'W'; m[38][82] = 'T'; m[38][80] = '.'; fillM(m, 84, 41, 87, 42, '.');
      room(m, 88, 26, 105, 44); for (const x of [91, 102]) m[26][x] = 'T'; faceWalls(m, 62, 24); for (let y = 17; y < 24; y++) for (const x of [64, 66]) if (m[y][x] === '.') m[y][x] = '#'; return m; },
    mobs: E => { E(makeSproutling, [[65, 22], [78, 26], [70, 31], [66, 38], [73, 39]]); E(makeVineflower, [[83, 29], [67, 43], [77, 35]]); E(makeSpider, [[72, 26], [66, 34]]); } },
};
const HR = { st: 0, open: false, hits: 0, hitT: 0, on: false, dead: false, deadT: 0, stairs: false };
const hidD = () => HID[STAGE];
function hidBoss(D) { const n = window['make' + D.kind[0].toUpperCase() + D.kind.slice(1)](TC(D.at[0]), TC(D.at[1])); n.bsc = 1; n.hp = n.maxHp = D.ref * 1.6 * (EHP[STAGE] || 1) * HARD[STAGE][2]; n.hidden = 1; enemies.push(n); return n; }
const hidGate = (D, shut) => { for (const [x, y] of D.gate) MAP[y][x] = shut ? '#' : '.'; dirty = true; reachT = -1; };
function hidOpen(D) { if (HR.open) return; HR.open = true; for (const [x, y, c] of D.diff) MAP[y][x] = c; MAP[D.door[1]][D.door[0]] = '.'; scanLights(); D.mobs((mkf, L) => { for (const [x, y] of L) enemies.push(mkf(TC(x), TC(y))); }); hidBoss(D); dirty = true; reachT = -1; const X = TC(D.door[0]), Y = TC(D.door[1]); SFX.boom(); shake = 9; for (let k = 0; k < 40; k++) parts.push({ x: X + RU(-14, 14), y: Y + RU(-14, 14), vx: RU(-120, 120), vy: RU(-140, 10), life: 1.1, col: k % 3 ? '#6a6a74' : STAGE === 4 ? '#6ab04a' : STAGE === 23 ? '#c8963a' : '#7a5030', g: 260, s: 3 }); for (let k = 0; k < 4; k++) tone(330 * [1, 1.25, 1.5, 2][k], 330, .6, 'triangle', .05, .3 + k * .16); }
// 面の地図に、通路と奥の部屋を彫り足す。面が始まったら、通路の雑魚とボスを置く
// 見つけるまでは、ただの岩のまま（通路が透けて見えないように）。違いだけを覚えておき、壁が崩れたときに彫る
const hidExt = (D, m) => { const full = D.ext(m.map(r => (typeof r === 'string' ? r.split('') : r).slice())), W = full[0].length; D.diff = []; for (const r of m) while (r.length < W) r.push('#'); for (let y = 0; y < m.length; y++) for (let x = 0; x < W; x++) if (full[y][x] !== m[y][x]) D.diff.push([x, y, full[y][x]]); return m; };
buildStage4 = (f => function () { return hidExt(HID[4], f().map(r => typeof r === 'string' ? r.split('') : r)); })(buildStage4);
STAGE_D[14].build = (f => () => hidExt(HID[14], f()))(STAGE_D[14].build);
const hidWrap = n => { window['startStage' + n] = (f => function () {
  const r = f.apply(this, arguments), D = HID[n]; Object.assign(HR, { st: n, open: false, hits: 0, hitT: 0, on: false, dead: false, deadT: 0, stairs: false, hint: 0 }); S.exitTo = 0;
  const t0 = HOOK.tile; HOOK.tile = (gg, x, y, c) => hidTile(gg, x, y, c, D) || (t0 ? t0(gg, x, y, c) : false);
  const r0 = HOOK.respawn; HOOK.respawn = () => { r0(); if (HR.dead || !HR.open) return; for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].hidden) enemies.splice(i, 1); hidBoss(D); HR.on = false; hidGate(D, false); };
  const i0 = HOOK.interact; HOOK.interact = (L, P) => { i0(L, P); if (!HR.open) return; const b = D.bench; L.push({ p: P(b[0] + .5, b[1] + 1.2), act: () => { if (n === 4) S4.cp = [b[2], b[3]]; else SK.cp = [b[2], b[3]]; workbench(); }, bench: true }); };
  return r; })(window['startStage' + n]); };
hidWrap(4); hidWrap(14); // 23面は moonkit.js
// 通路の床と壁：4面は苔むした岩、14面は根のからむ石
function hidTile(gg, x, y, c, D) {
  if (D.tile) return D.tile(gg, x, y, c);
  const [x0, y0, x1, y1] = D.area; if (x < x0 || x > x1 || y < y0 || y > y1 || (x === x0 && STAGE === 4) || (STAGE === 14 && y < 24 && x !== 65)) return false; const X = x * TS, Y = y * TS, th = lookTheme(D.th);
  if (c === 'U') { gg.drawImage(th.f, (x % 8) * TS, (y % 8) * TS, TS, TS, X, Y, TS, TS); for (let k = 0; k < 5; k++) { gg.fillStyle = k % 2 ? '#3a4a44' : '#6a8074'; gg.fillRect(X + 2, Y + 2 + k * 6, 28, 6); } return true; }
  if (c === '.' || c === 'W' || c === 'P') { gg.drawImage(th.f, (x % 8) * TS, (y % 8) * TS, TS, TS, X, Y, TS, TS); if (STAGE === 14 && hsh(x, y) < .5) rootBit(gg, X, Y, x, y); return true; }
  if (c === 'w' || c === 'T') { const up = at(x, y - 1) === '#'; gg.drawImage(th.w, x % 8 * TS, up ? 0 : 32, TS, up ? 64 : 32, X, Y - (up ? TS : 0), TS, up ? 64 : 32); if (c === 'T') { gg.fillStyle = '#1a1614'; gg.fillRect(X + 13, Y + 8, 6, 12); gg.fillStyle = '#7a6a54'; gg.fillRect(X + 12, Y + 6, 8, 3); } return true; }
  return false;
}
function rootBit(gg, X, Y, x, y) { gg.strokeStyle = hsh(y, x) < .5 ? '#5a3c22' : '#6e4c2c'; gg.lineWidth = 2 + hsh(x, y + 3) * 3; gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(X + hsh(x, y + 1) * 32, Y); gg.bezierCurveTo(X + 32 * hsh(x + 1, y), Y + 10, X + 32 * hsh(x, y + 9), Y + 22, X + hsh(x + 5, y) * 32, Y + 32); gg.stroke(); gg.lineCap = 'butt'; }

window.secretUpdate = (f => function (dt) {
  f(dt); const D = hidD(); if (!D || HR.st !== STAGE || mode !== 'play') return; S.exitTo = 0; HR.hitT -= dt;
  const X = TC(D.door[0]) + (D.side === 2 ? TS / 2 : 0), Y = TC(D.door[1]);
  // 壁：まわりよりほんの少し色がちがうだけ。その前で壁に向いて三回叩く（矢や弾でもよい）。爆発なら一発。叩くとひびが見えてくる
  if (!HR.open) { const w = bolts.some(b => Math.hypot(b.x - X, b.y + 10 - Y) < (D.side === 2 ? 38 : 24)) || (girl.atk > .03 && girl.dir === ['down', 'right', 'up'][D.side] && Math.abs(D.side === 1 ? girl.y - 6 - Y : girl.x - X) < (D.side === 2 ? 36 : 20) && Math.hypot(girl.x - X, girl.y - 6 - Y) < (D.side === 2 ? 64 : 54));
    if (w && HR.hitT <= 0) { HR.hitT = .3; HR.hits++; SFX.thunk(); shake = Math.max(shake, 3); puffU(X, Y, 10, STAGE === 4 ? '#7a8a7a' : '#7a5030', 80, 200); if (HR.hits >= 3) hidOpen(D); }
  }
  const b = enemies.find(n => n.hidden);
  if (!HR.on && !HR.dead && inRect(girl.x, girl.y, [D.arena[0] + 1, D.arena[1], D.arena[2], D.arena[3] - 1])) { HR.on = true; hidGate(D, true); SFX.gate(); }
  if (HR.dead) { HR.deadT += dt; if (HR.deadT > 2 && !HR.stairs) { HR.stairs = true; hidGate(D, false); MAP[D.stairs[1]][D.stairs[0]] = 'U'; dirty = true; SFX.gate(); for (let k = 0; k < 6; k++) tone(392 * [1, 1.2, 1.5, 1.8, 2, 2.4][k], 392, .8, 'triangle', .05, k * .22); }
    if (HR.stairs && Math.abs(girl.x - TC(D.stairs[0])) < 14 && Math.abs(girl.y - (D.stairs[1] + .8) * TS) < 14) { S.exitTo = D.to; askExit(); } }
})(window.secretUpdate);
window.secretExplode = (f => function (x, y, R) { f(x, y, R); const D = hidD(); if (D && HR.st === STAGE && !HR.open && Math.hypot(TC(D.door[0]) - x, TC(D.door[1]) - y) < R + 26) hidOpen(D); })(window.secretExplode);
window.secretLights = (f => function (L) { f(L); const D = hidD(); if (!D || HR.st !== STAGE) return; const X = TC(D.door[0]) + (D.side === 2 ? TS / 2 : 0), Y = TC(D.door[1]);
  if (!HR.open && HR.hits) L.push({ x: X - (D.side === 1 ? 12 : 0), y: Y + (D.side === 1 ? 0 : D.side ? 14 : -12), r: 34 + 5 * Math.sin(time * 2.3) });
  if (girl.x > (D.area[0] - 6) * TS && girl.y > (D.area[1] - 4) * TS && (HR.open)) { for (const [x, y, r] of hidShafts(D)) L.push({ x, y, r: r * (.75 + .25 * moonK(x)) }); L.push({ x: girl.x, y: girl.y - 14, r: 120 }); if (HR.on || HR.dead) L.push({ x: TC((D.arena[0] + D.arena[2]) / 2), y: TC((D.arena[1] + D.arena[3]) / 2), r: 330 }); } })(window.secretLights);
const moonK = x => { const v = Math.sin(time * .9 + x * .013) + Math.sin(time * 2.3 + x * .031) * .5; return Math.max(.15, Math.min(1, .62 + v * .4)); };
const hidShafts = D => D._s || (D._s = (D.lamps ? D.lamps : STAGE === 4 ? [[70, 34], [76, 39], [86, 43], [92, 40], [84, 38], [88, 32], [95, 30], [80, 28], [70, 25], [92, 26]] : [[65, 21], [70, 26], [78, 26], [83, 29], [74, 31], [66, 36], [69, 43], [73, 39], [79, 35]]).map(([x, y]) => [TC(x), TC(y), 74]));
window.secretObjs = (f => function (objs) {
  f(objs); const D = hidD(); if (!D || HR.st !== STAGE) return; const X = D.door[0] * TS, Y = D.door[1] * TS, on = (x, y, r) => x > cam.x - r && x < cam.x + VW + r && y > cam.y - r && y < cam.y + VH + r;
  if (D.objs) { D.objs(objs, X, Y, on); return; } if (on(X, Y, 80)) objs.push({ y: HR.open ? -1e5 : Y + TS + 1, d: () => { const a = .5 + .3 * Math.sin(time * 2.3), h = HR.hits;
    if (!HR.open && !h) { g.fillStyle = STAGE === 4 ? 'rgba(120,170,150,.13)' : 'rgba(190,130,70,.15)'; g.fillRect(X, Y, TS, TS); return; }
    if (STAGE === 4) { // 苔のしみ出したひび。奥から月の光がもれる
      if (HR.open) { Eo('rgba(170,220,255,.12)', X + 4, Y + 18, 26, 18); return; }
      g.fillStyle = 'rgba(10,10,14,.75)'; g.fillRect(X, Y, 10, TS); Li('#0a0a10', 3 + h, X, Y + 2, X + 7, Y + 10, X + 2, Y + 18, X + 9, Y + 25, X + 3, Y + 32); Li(`rgba(190,230,255,${a})`, 1.5 + h * .8, X, Y + 2, X + 7, Y + 10, X + 2, Y + 18, X + 9, Y + 25, X + 3, Y + 32); if (h) Li(`rgba(190,230,255,${a})`, 1.5, X + 2, Y + 18, X - 8, Y + 14, X - 13, Y + 20); return; }
    // 壁を突き破った太い根
    for (let k = 0; k < 6; k++) { const s = k - 2.5, x1 = X + 16 + s * 17, y1 = Y - 14 - (k * 7) % 13; if (HR.open && Math.abs(s) < 1) continue; Cu('#3a2414', 9 - h, X + 16 + s * 4, Y + 20, X + 16 + s * 10, Y - 6, x1, y1); Cu(k % 2 ? '#7a5230' : '#8e6238', 5.5 - h * .6, X + 15 + s * 4, Y + 20, X + 15 + s * 10, Y - 7, x1 - 1, y1 - 1); }
    if (!HR.open) { g.fillStyle = 'rgba(8,6,8,.8)'; g.beginPath(); g.ellipse(X + 16, Y + 12, 12, 13, 0, 0, 7); g.fill(); for (let k = 0; k < 4 - h; k++) Cu(k % 2 ? '#6e4a2a' : '#8a5e36', 5, X + 4 + k * 8, Y + 27, X + 20 - k * 5, Y + 10, X + 6 + k * 7, Y - 4); Eo(`rgba(190,240,130,${a * .5})`, X + 16, Y + 12, 7, 8); } for (let k = 0; k < 5; k++) Eo('#5aa04a', X + 2 + k * 8, Y - 8 - (k * 5) % 9, 4, 2, k); } });
  if (!HR.open || girl.x < (D.area[0] - 8) * TS) return;
  for (const [x, y] of hidShafts(D)) if (on(x, y, 60)) objs.push({ y: y + 6, d: () => { const q = hsh(x, y); if (STAGE === 4) { for (let k = 0; k < 3; k++) { const mx = x - 10 + k * 9, mh = 5 + hsh(k, x) * 6; g.fillStyle = '#d8d8c0'; g.fillRect(mx - 1, y + 10 - mh, 2, mh); Eo(k % 2 ? '#7ad8ff' : '#a8f0c0', mx, y + 10 - mh, 4, 2.5); } } else { Cu('#6e4a2a', 4, x - 16, y - 18, x - 4 + q * 10, y - 4, x - 14, y + 12); Eo('#5aa04a', x - 9, y - 4, 5, 2.4, .6); Eo('#7ac05a', x - 12, y + 6, 4, 2, -.4); } } });
  if (HR.on && !HR.dead) for (const [x, y] of D.gate) objs.push({ y: (y + 1) * TS + 2, d: () => { const GX = TC(x), GY = TC(y); if (STAGE === 4) { Eo('#3e4450', GX, GY, 19, 17); Eo('#5a6270', GX - 3, GY - 4, 13, 10); Eo('#4a7a44', GX + 2, GY - 11, 10, 4); } else for (let k = 0; k < 4; k++) Cu(k % 2 ? '#6e4a2a' : '#8a5e36', 7, GX - 16, GY - 14 + k * 9, GX, GY - 20 + k * 13, GX + 16, GY - 12 + k * 9); } });
})(window.secretObjs);
// 月の光の筋（通路と奥の部屋）
window.extraGlowDraw = (f => function () { if (f) f(); const D = hidD(); if (!D || HR.st !== STAGE || !HR.open || STAGE !== 4 || PERF.lv > 1) return; for (const [x, y] of hidShafts(D)) { if (x < cam.x - 60 || x > cam.x + VW + 60 || y < cam.y - 60 || y > cam.y + VH + 160) continue; moonShaft(x, y + 6, 26, 130, moonK(x)); } })(window.extraGlowDraw);
function moonShaft(x, y, w, h, k) { g.fillStyle = `rgba(150,190,255,${.10 * k})`; g.beginPath(); g.moveTo(x + 18 - w * .25, y - h); g.lineTo(x + 18 + w * .25, y - h); g.lineTo(x + w, y); g.lineTo(x - w, y); g.closePath(); g.fill(); g.fillStyle = `rgba(200,225,255,${.12 * k})`; g.beginPath(); g.ellipse(x, y, w, w * .42, 0, 0, 7); g.fill(); }

// 隠しボスを倒した：ふだんより一段上の武器と、上等のカード
function hidDown(n) {
  const D = hidD(); SFX.boom(); shake = 14; n.st = 'down'; n.t = 0; HR.dead = true; HR.deadT = 0; fshots.length = 0; hazards.length = 0; pend.length = 0; for (const e of enemies) if (e.minion && e.hp > 0) e.hp = 0;
  // 何度倒しても同じ確率：武器60%（その半分は一段上）、カード60%×2、金の歯車・炉心
  S.kills = S.kills || {}; S.kills[n.kind] = (S.kills[n.kind] || 0) + 1; lootMats(n, 10, 60);
  const hi = tierMax(STAGE) + (Math.random() < .5 ? 1 : 0), ids = Object.keys(WEAPONS).filter(i => i !== 'wrench' && WEAPONS[i].tier === hi && wAvail(i)); if (ids.length && LKR(.6)) drop('w:' + ids[Math.random() * ids.length | 0], n.x, n.y + 40, 1);
  for (const o of [-44, 44]) if (LKR(.6)) drop(rollCard(true, .12), n.x + o, n.y + 66, 1); if (LKR(.6)) drop('goldgear', n.x - 24, n.y + 52, 3); if (LKR(.6)) drop('core', n.x + 24, n.y + 52, 2);
  for (let k = 0; k < 50; k++) sparks(n.x, n.y - 30, k % 2 ? '#ffd27a' : '#bfe0ff', 1);
}
const hidWake = n => HR.on;

// ================= 4面の隠しボス：月影の石守り =================
// 苔むした石と歯車の番人。胸に月の石を抱いている。壁に突っこむと目を回し、胸が開く
window.makeMossguard = (x, y) => mk('mossguard', x, y, 9000, { st: 'sleep', arm: 0 });
FOES.mossguard = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [11, ['mossling', 'mossling']], [9, ['mossling', 'bat', 'mossling']]] },
  hit: n => ({ x: n.x, y: n.y - 40, r: 28 }), armor: n => n.st === 'daze' ? { mul: 1.8, armored: false } : { mul: .75, armored: false },
  update: brainU({
    slam: { w: 1.2, when: (n, d) => d < 150, start: n => { rings.push({ x: n.x, y: n.y, r: 92, t: 0, dur: .75, warn: true }); }, run(n, dt, dx, dy, d, p) { n.arm = n.t < .75 ? -Math.min(1, n.t * 2) : Math.max(0, 1 - (n.t - .75) * 2); if (n.t > .75 && !n.did) { n.did = 1; SFX.slam(); shake = 9; if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 92) hurtGirl(2, n.x, n.y); for (let k = 0; k < p; k++) later(.05 + k * .38, () => shockwave(n.x, n.y, 270, 190, 1)); } return n.t > 1.3 + p * .2; } },
    rocks: { w: 1, start: n => tone(200, 90, .4, 'sawtooth', .05), run(n, dt, dx, dy, d, p) { n.arm = -Math.abs(Math.sin(n.t * 6)) * .6; if (n.did < 2 + p && n.t > .35 + n.did * .42) { n.did++; const P = [[girl.x, girl.y]]; for (let k = 0; k < p; k++) P.push([girl.x + RU(-120, 120), girl.y + RU(-80, 80)]); eruptAt(P, 32, .8, 1, '#8a9a8a'); } return n.t > 1.6 + p * .42; } },
    beam: { w: .9, when: (n, d, p) => p >= 2, start: n => { tone(400, 900, .8, 'triangle', .05); }, run(n, dt, dx, dy, d, p) { if (n.t > .8 && !n.did) { n.did = 1; const a = aimG(n.x, n.y - 40) + .9; for (let k = 0; k < p; k++) sweepBeam(n.x, n.y - 40, 300, a + k * 6.283 / p, .95, 3, 2); } return n.t > 3.9; } },
    rush: { w: 1.3, start: (n, dx, dy, d) => { n.k = 0; teleU(n.x, n.y - 10, Math.atan2(dy, dx), 320, .6); }, run(n, dt, dx, dy, d, p) { if (n.t < .6) return false; const hit = move(n, n.dd[0] * 380 * dt, n.dd[1] * 380 * dt, 20); if (d < 40) hurtGirl(2, n.x, n.y); if (Math.random() < .5) puffU(n.x, n.y, 1, '#7a8a7a', 30); if (hit) { n.k++; if (n.k < p) { n.t = .25; n.dd = [dx / d, dy / d]; teleU(n.x, n.y - 10, Math.atan2(dy, dx), 300, .35); shake = 6; SFX.slam(); return false; } daze(n, 2.2); return true; } return n.t > 1.8; } },
    moon: { w: 1, run(n, dt, dx, dy, d, p) { if (n.did < 3 + p && n.t > .6 + n.did * .3) { ringShot(n.x, n.y - 44, 12 + p * 2, 145, n.did * .16, { col: '#bfe0ff', r: 5, life: 3.2 }); n.did++; tone(900 + n.did * 80, 700, .15, 'triangle', .04); } return n.t > 1.3 + p * .3; } },
  }, { wake: hidWake, walk: (n, dt, dx, dy, d, p) => { n.arm *= .9; if (d > 80) move(n, dx / d * (40 + p * 6) * dt, dy / d * (40 + p * 6) * dt, 20); keepIn(n, HID[4].arena); } }),
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, sl = n.st === 'sleep', hurt = n.st === 'daze', bob = sl || dead ? 0 : Math.sin(time * 3) * 1.5, wk = n.st === 'idle' ? Math.sin(time * 7) * 4 : 0; Eo('rgba(0,0,0,.45)', x, y, 40, 12);
    const stone = (X, Y, r, q = .8) => { Eo('#2c343c', X, Y + 1.5, r + 1.5, r * q + 1.5); Eo('#5a6874', X, Y, r, r * q); Eo('#7c8c98', X - r * .25, Y - r * .3, r * .6, r * q * .45); Eo('#4a7a44', X, Y - r * q * .75, r * .7, r * .22); Eo('#7ab85a', X - r * .2, Y - r * q * .85, r * .35, r * .12); };
    flashDraw(() => { if (dead) { stone(x - 26, y - 8, 14); stone(x + 20, y - 7, 16); stone(x, y - 12, 18); stone(x + 34, y - 4, 8); return; }
      stone(x - 15 + wk * .4, y - 8, 11); stone(x + 15 - wk * .4, y - 8, 11); stone(x, y - 38 + bob, 28, .85);
      // 胸の月の石：弱っているとき大きく輝く
      const mk0 = sl ? .25 : hurt ? 1 : .6 + .25 * Math.sin(time * 4); Eo('#161c28', x, y - 38 + bob, 13); Eo(`rgba(190,225,255,${mk0})`, x, y - 38 + bob, 10); Eo('#161c28', x + 5, y - 41 + bob, 7.5);
      const A = n.arm * 26; for (const s of [-1, 1]) { stone(x + s * 34, y - 40 + bob + A * .4, 11); stone(x + s * 41, y - 20 + A, 14); } stone(x, y - 70 + bob, 15, .8); g.fillStyle = '#10141e'; g.fillRect(x - 10 + n.face * 3, y - 73 + bob, 20, 6); g.fillStyle = sl ? '#3a4454' : hurt ? '#6a7484' : '#9fe0ff'; g.fillRect(x - 7 + n.face * 4, y - 72 + bob, 4, 4); g.fillRect(x + 3 + n.face * 4, y - 72 + bob, 4, 4);
      Cu('#6a8a4a', 2, x - 8, y - 80 + bob, x - 12, y - 92, x - 4, y - 94); Eo('#8ad05a', x - 3, y - 95, 4, 2.4); Eo('#7ad8ff', x + 9, y - 83 + bob, 6, 3.6); }, n.flash > 0); if (hurt && !dead) stars(x, y - 96);
  },
  defeat(n) { hidDown(n); },
};
// ================= 14面の隠しボス：根の王 =================
// 城の壁を突き破った根のかたまり。地を這う根・とげの輪・追う種。地に潜って足元から突き上げ、出てきた直後は芯がむき出し
window.makeRootking = (x, y) => mk('rootking', x, y, 90000, { st: 'sleep', up: 1, grow: 0 });
FOES.rootking = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [11, ['sproutling', 'sproutling']], [9, ['sproutling', 'sproutling', 'vineflower']]] },
  hit: n => n.up < .4 ? { x: -9999, y: -9999, r: 1 } : { x: n.x, y: n.y - 44, r: 30 }, armor: n => n.st === 'daze' ? { mul: 1.8, armored: false } : { mul: .75, armored: false },
  update: brainU({
    lash: { w: 1.2, start(n, dx, dy, d, p) { const a = Math.atan2(dy, dx), N = 3 + p * 2; for (let k = 0; k < N; k++) lineShot(n.x, n.y - 14, a + (k - (N - 1) / 2) * .3, 330, .75, 2); }, run: (n, dt, dx, dy, d, p) => { if (p >= 2 && n.t > .9 && !n.did) { n.did = 1; const a = Math.atan2(dy, dx) + .15, N = 4 + p; for (let k = 0; k < N; k++) lineShot(n.x, n.y - 14, a + (k - N / 2) * .3, 330, .6, 2); } return n.t > 1.2 + (p >= 2 ? .7 : 0); } },
    chase: { w: 1.1, run(n, dt, dx, dy, d, p) { if (n.did < 7 + p * 3 && n.t > .2 + n.did * .2) { n.did++; eruptAt([[girl.x + RU(-8, 8), girl.y + RU(-6, 6)]], 26, .62, 1, '#8a6a3a'); } return n.t > 2 + p * .6; } },
    thorn: { w: 1, start: n => rings.push({ x: n.x, y: n.y, r: 80, t: 0, dur: .7, warn: true }), run(n, dt, dx, dy, d, p) { if (n.t > .7 && !n.did) { n.did = 1; SFX.slam(); shake = 8; if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 80) hurtGirl(2, n.x, n.y); for (let k = 0; k < p + 1; k++) later(k * .34, () => { shockwave(n.x, n.y, 260, 180, 1); ringShot(n.x, n.y - 30, 10 + p * 2, 130, k * .2, { col: '#d0a050', r: 4 }); }); } return n.t > 1.6 + p * .3; } },
    seeds: { w: 1, run(n, dt, dx, dy, d, p) { if (n.did < 4 + p * 2 && n.t > .4 + n.did * .18) { n.did++; const a = -Math.PI / 2 + RU(-1.2, 1.2); fshot(n.x, n.y - 80, Math.cos(a) * 150, Math.sin(a) * 150, { col: '#b8f06a', r: 5, home: 1.7, life: 4 }); tone(600, 900, .08, 'triangle', .03); } return n.t > 1.7 + p * .3; } },
    dig: { w: 1.1, when: (n, d, p) => d > 90 || p > 1, run(n, dt, dx, dy, d, p) { if (n.t < .6) { n.up = Math.max(0, 1 - n.t / .6); return false; } if (n.t < 1.5) { n.up = 0; if (d > 6) { n.x += dx / d * 260 * dt; n.y += dy / d * 260 * dt; } keepIn(n, HID[14].arena, 1.5); if (Math.random() < .5) puffU(n.x, n.y, 1, '#6a4a2a', 40); return false; } if (!n.did) { n.did = 1; rings.push({ x: n.x, y: n.y, r: 64, t: 0, dur: .5, warn: true }); } if (n.t > 2 && n.did === 1) { n.did = 2; SFX.boom(); shake = 10; if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 64) hurtGirl(2, n.x, n.y); puffU(n.x, n.y - 10, 24, '#7a5a34', 140, 240); if (p >= 2) ringShot(n.x, n.y - 20, 12, 140, 0, { col: '#d0a050', r: 4 }); } n.up = Math.min(1, Math.max(0, (n.t - 2) * 4)); if (n.t > 2.35) { n.up = 1; daze(n, 1.7); return true; } return false; } },
  }, { wake: hidWake, always: (n, dt) => { if (n.st !== 'dig') n.up = 1; }, walk: (n, dt, dx, dy, d, p) => { if (d > 90) { n.x += dx / d * 30 * dt; n.y += dy / d * 30 * dt; } keepIn(n, HID[14].arena, 1.5); } }),
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, sl = n.st === 'sleep', hurt = n.st === 'daze', u = dead ? .35 : n.up, sw = Math.sin(time * 1.7) * 3; Eo('rgba(0,0,0,.45)', x, y, 44, 14); Eo('#3a2616', x, y - 1, 34, 10);
    if (u < .05) { for (let k = 0; k < 5; k++) Eo('#5a3c22', x - 18 + k * 9, y - 3 + (k % 2) * 3, 7, 5); return; }
    flashDraw(() => { g.save(); g.beginPath(); g.rect(x - 90, y - 150, 180, 156); g.clip(); const Y = y + (1 - u) * 100;
      for (let k = 0; k < 7; k++) { const s = (k - 3) / 3, L = 44 + (k % 2) * 12; Cu('#2e1c10', 9, x + s * 14, Y - 14, x + s * L, Y - 24 + Math.sin(time * 2 + k) * 4, x + s * (L + 12), Y + 2); Cu(k % 2 ? '#6e4a2a' : '#85592f', 6, x + s * 14, Y - 15, x + s * L, Y - 26 + Math.sin(time * 2 + k) * 4, x + s * (L + 12), Y); }
      // 胴：より合わさった根
      Eo('#2e1c10', x, Y - 44, 31, 36); for (let k = 0; k < 6; k++) Cu(k % 2 ? '#7a5230' : '#94683a', 8, x - 22 + k * 9, Y - 12, x - 34 + k * 14 + sw, Y - 46, x - 16 + k * 6.5, Y - 76); const c0 = sl ? .3 : hurt ? 1 : .55 + .2 * Math.sin(time * 5); Eo('#1a0c08', x, Y - 42, 14, 16); Eo(`rgba(255,${hurt ? 190 : 120},70,${c0})`, x, Y - 42, 10, 12); Eo(`rgba(255,240,190,${c0 * .8})`, x - 3, Y - 46, 3.5, 5);
      // 顔と、枝の冠
      Eo('#5a3c22', x + sw * .5, Y - 84, 17, 15); Eo('#7a5230', x - 3 + sw * .5, Y - 88, 11, 8); for (const s of [-1, 1]) { Eo('#140a08', x + s * 7 + sw * .5, Y - 84, 4.5, 3.6); if (!sl) Eo(hurt ? '#a08050' : '#c8ff6a', x + s * 7 + sw * .5, Y - 84, 2.4); } Li('#140a08', 2.5, x - 7 + sw * .5, Y - 75, x - 2 + sw * .5, Y - 72, x + 3 + sw * .5, Y - 75, x + 8 + sw * .5, Y - 72);
      for (let k = 0; k < 5; k++) { const s = k - 2, ax = x + s * 7 + sw * .5; Li('#5a3c22', 4, ax, Y - 95, ax + s * 5, Y - 112 - (k % 2) * 8); Li('#8a6238', 1.5, ax, Y - 95, ax + s * 5, Y - 112 - (k % 2) * 8); Eo('#5aa04a', ax + s * 5 + 4, Y - 110 - (k % 2) * 8, 6, 3, .5); Eo('#8ad05a', ax + s * 5 - 3, Y - 114 - (k % 2) * 8, 5, 2.6, -.6); }
      for (const s of [-1, 1]) { const lift = n.st === 'lash' || n.st === 'thorn' ? -26 : 0; Cu('#2e1c10', 12, x + s * 26, Y - 60, x + s * 56, Y - 66 + lift, x + s * 52, Y - 26 + lift); Cu('#85592f', 8, x + s * 26, Y - 61, x + s * 56, Y - 67 + lift, x + s * 52, Y - 27 + lift); for (let k = -1; k <= 1; k++) Li('#6e4a2a', 3, x + s * 52, Y - 28 + lift, x + s * 52 + k * 7, Y - 14 + lift); } g.restore(); }, n.flash > 0); if (hurt && !dead) stars(x, y - 124);
  },
  defeat(n) { hidDown(n); },
};
Object.assign(FAVOR, { mossguard: [['c:reflect', .3], ['w:hammer', .4]], rootking: [['c:poison', .3], ['w:scatter', .4]] });
