// 夜明けの城 — 28面の最終形態「目覚めた姫」：本体当てと、少女の武器の撃ち合い
//   体力の三分の一ごとに、夢のように全員が消えて、別の所へ散らばり、本体当てがまた始まる
//   本体も幻影も、一人ずつ違う武器（どれもフルエンチャント）を持って撃ってくる。段が進むほど、高ランクの武器になる
//   幻影にも弾や使い魔は向かうが、傷はつかない。本体も、確率で攻撃を無効にする
'use strict';
const NUL28 = [0, .15, .22, .3], HM28 = [], WP28 = { 1: ['repeater', 'scatter', 'sword', 'bombgun'], 2: ['rocket', 'laser', 'icespear', 'blueflamer', 'cog'], 3: ['rocket', 'laser', 'bolter', 'dawnblade', 'prism', 'rifle'] };
const WT28 = { 1: 9, 2: 13, 3: 17 }, CAP28 = { 1: 2, 2: 3, 3: 3 };
const muz28 = n => [n.x + Math.cos(n.aim) * 20, n.y - 20 + Math.sin(n.aim) * 15];
function sh28(n, a, sp, o) { const [x, y] = muz28(n); fshot(x, y, Math.cos(a) * sp, Math.sin(a) * sp, Object.assign({ r: 5, life: 3, dmg: 2 }, o)); return fshots[fshots.length - 1]; }
// 追尾：dl 秒まっすぐ飛んでから、T 秒のあいだ少女へ曲がる。sp があれば、終わりに分かれる（多段）
const home28 = (s, turn, T, o = {}) => { if (s) HM28.push(Object.assign({ s, turn, T, t: 0, dl: 0 }, o)); return s; };
function hmTick(dt) { if (!HM28.length) return; const A = new Set(fshots); for (let i = HM28.length - 1; i >= 0; i--) { const h = HM28[i], s = h.s; h.t += dt; if (!A.has(s)) { HM28.splice(i, 1); if (h.n) split28(h, s); continue; } if (h.t < h.dl) continue; if (h.t > h.dl + h.T) { HM28.splice(i, 1); if (h.n) { s.life = 0; split28(h, s); } continue; }
    const v = Math.hypot(s.vx, s.vy), a = Math.atan2(s.vy, s.vx), b = Math.atan2(girl.y - 14 - s.y, girl.x - s.x), q = Math.atan2(Math.sin(b - a), Math.cos(b - a)), c = a + Math.max(-h.turn * dt, Math.min(h.turn * dt, q)), w = Math.min(h.vm || v, v + (h.ac || 0) * dt); s.vx = Math.cos(c) * w; s.vy = Math.sin(c) * w; if (s.rk && Math.random() < .5) parts.push({ x: s.x - Math.cos(c) * 11, y: s.y - Math.sin(c) * 11, vx: RU(-12, 12), vy: RU(-12, 12), life: .4, col: Math.random() < .4 ? '#ffb060' : 'rgba(210,200,230,.6)', g: 0, s: 3 }); if (h.n && Math.hypot(girl.x - s.x, girl.y - 14 - s.y) < 46) h.t = 99; } }
function split28(h, s) { if (h.done) return; h.done = 1; rings.push({ x: s.x, y: s.y, r: 34, t: 0, dur: .25, wave: true }); SFX.boom(); if (Math.hypot(girl.x - s.x, girl.y - 14 - s.y) < 34) hurtGirl(3, s.x, s.y); const a0 = Math.random() * 6.28; for (let k = 0; k < h.n; k++) { const a = a0 + k / h.n * 6.2832; fshot(s.x, s.y, Math.cos(a) * 170, Math.sin(a) * 170, { col: '#ffb060', r: 4, life: 1.9, dmg: 2, rk: .6 }); home28(fshots[fshots.length - 1], h.t2 || 1.5, .9, { dl: .22, ac: 160, vm: 270 }); } }
// ================= 武器ごとの撃ち方（true で撃ち終わり） =================
const every = (n, T0, iv, N, f) => { while (n.did < N && n.t > T0 + n.did * iv) { f(n.did); n.did++; n.kick = 1; } return n.did >= N && n.t > T0 + N * iv + .25; };
const ARMS28 = {
  // 連弩：連射・三方・少し追尾
  repeater: (n, p) => every(n, .4, .075, 26, k => { for (const o of [-.16, 0, .16]) { const s = sh28(n, n.aim + o, 300, { col: '#ffe27a', r: 4 }); if (!o) home28(s, .9, .8); } if (k % 3 === 0) tone(900, 1400, .05, 'triangle', .03); }),
  // 散弾銃：広い扇を三度。弾は途中で分かれる
  scatter: (n, p) => every(n, .55, .6, 3, () => { for (let k = 0; k < 13; k++) sh28(n, n.aim + (k - 6) * .1 + RU(-.03, .03), RU(230, 360), { col: '#ffb070', r: 4, life: 1.5 }); SFX.boom(); shake = Math.max(shake, 5); }),
  // 長剣：斬撃が飛ぶ。平行に三枚ずつ
  sword: (n, p) => every(n, .5, .38, 5, k => { for (const o of k % 2 ? [-.34, 0, .34] : [-.12, .12]) sh28(n, n.aim + o, 370, { col: '#cfe0ff', r: 9, life: 1.4, wv: '#bcd4ff' }); n.sw = 1; SFX.swing(); }),
  // 爆弾銃：逃げ道に連鎖する爆弾
  bombgun: (n, p) => every(n, .4, .42, 5, () => { const v = girl.moving ? 34 * spdMul() : 0, [vx, vy] = DV[girl.dir], x = girl.x + vx * v, y = girl.y + vy * v; eruptAt([[x, y], [x + RU(-90, 90), y + RU(-70, 70)]], 44, .8, 2, '#ffb060'); const a0 = Math.random() * 6; later(.45, () => eruptAt([0, 1, 2, 3].map(k => [x + Math.cos(a0 + k * 1.571) * 74, y + Math.sin(a0 + k * 1.571) * 60]), 32, .75, 2, '#ff8a4a')); SFX.thunk(); }),
  // 追尾多段ロケット：追ってきて、近くで弾け、小さなロケットに分かれてまた追う
  rocket: (n, p) => every(n, .5, p > 2 ? .2 : .3, p > 2 ? 7 : 4, k => { home28(sh28(n, n.aim + (k % 2 ? 1 : -1) * (.5 + k * .1), 165, { col: '#ff8a4a', r: 7, life: 5, dmg: 3, rk: 1 }), p > 2 ? 2.7 : 2.1, 1.7, { dl: .15, ac: 90, vm: 260, n: p > 2 ? 7 : 5, t2: p > 2 ? 1.9 : 1.4 }); tone(200, 90, .25, 'sawtooth', .05); }),
  // 多段連射レーザー：平行な光の束を、狙いなおしながら連射
  laser: (n, p) => every(n, .35, p > 2 ? .19 : .27, p > 2 ? 15 : 8, k => { const N = p > 2 ? 5 : 3, [x, y] = muz28(n), a = Math.atan2(girl.y - 12 - y, girl.x - x) + (k % 3 - 1) * (p > 2 ? .13 : .08), c = Math.cos(a), s = Math.sin(a); for (let q = 0; q < N; q++) { const o = (q - (N - 1) / 2) * 15; lineShot(x - s * o, y + c * o, a, 640, .5, p > 2 ? 3 : 2); } tone(1800, 700, .09, 'square', .025); }),
  // 氷の槍：速い槍の扇。刺さった先が凍って弾ける
  icespear: (n, p) => every(n, .5, .4, 5, k => { for (let q = 0; q < 5; q++) sh28(n, n.aim + (q - 2) * .17, 430, { col: '#bfe8ff', r: 5, life: 1.6, ice: 1 }); const L = []; for (let q = 0; q < 4; q++) L.push([girl.x + RU(-120, 120), girl.y + RU(-90, 90)]); eruptAt(L, 32, .8, 2, '#bfe8ff'); tone(1700, 900, .15, 'triangle', .04); }),
  // 蒼炎放射：うねる炎で薙ぐ
  blueflamer: (n, p) => every(n, .55, .05, 52, k => { const w = Math.sin(k * .16) * .62; for (const o of [-.1, .1]) sh28(n, n.aim + w + o, RU(300, 360), { col: '#6ac8ff', r: 6, life: 1.05, flm: 1 }); if (k % 8 === 0) noise(.2, .05, 900); }),
  // 投げ歯車：輪になって広がり、向きを変えて集まってくる
  cog: (n, p) => every(n, .5, .8, 3, k => { for (let q = 0; q < 12; q++) home28(sh28(n, n.aim + q * .5236 + k * .2, 190, { col: '#e8bc5c', r: 7, life: 3.4, cg: 1 }), 5.5, .55, { dl: .75, ac: 220, vm: 300 }); SFX.clank(); }),
  // 雷管杖：足もとへ雷を連射。杖から稲妻が走る
  bolter: (n, p) => every(n, .4, .13, 20, k => { const v = girl.moving ? 26 * spdMul() * (k % 3) : 0, [vx, vy] = DV[girl.dir], x = girl.x + vx * v + RU(-26, 26), y = girl.y + vy * v + RU(-20, 20), L = [[x, y]]; if (k % 2) L.push([girl.x + RU(-170, 170), girl.y + RU(-120, 120)]); eruptAt(L, 33, .55, 3, '#fff07a'); const [mx, my] = muz28(n); later(.55, () => { for (const [X, Y] of L) zaps.push({ x0: X + RU(-30, 30), y0: Y - 230, x1: X, y1: Y, t: .16 }); if (k % 4 === 0) zaps.push({ x0: mx, y0: my, x1: x, y1: y - 10, t: .12 }); }); if (k % 2) tone(2200, 500, .08, 'square', .03); }),
  // 暁の剣：光の刃を五枚ずつ
  dawnblade: (n, p) => every(n, .45, .34, 7, k => { for (let q = 0; q < 5; q++) sh28(n, n.aim + (q - 2) * (k % 2 ? .3 : .17), 430, { col: '#ffd870', r: 10, life: 1.5, dmg: 3, wv: '#ffcf60' }); n.sw = 1; SFX.swing(); }),
  // プリズム：回る光の柱と、七色の扇
  prism(n, p) { if (n.t > .75 && !n.k1) { n.k1 = 1; const s = Math.random() < .5 ? 1 : -1, [x, y] = muz28(n); for (let k = 0; k < 4; k++) sweepBeam(x, y, 620, n.aim + .8 + k * 1.571, s * .62, 3.2, 3); } if (n.t < .75 && Math.random() < .6) sparks(...muz28(n), '#ffffff', 1); if (n.t > .9 + n.did * .24 && n.did < 11) { const k = n.did++; n.kick = 1; for (let q = 0; q < 7; q++) sh28(n, n.aim + (q - 3) * .2 + Math.sin(k) * .1, 260, { col: ['#ff6a7a', '#ffa04a', '#ffe27a', '#8ae08a', '#6ac8ff', '#8a8aff', '#d88aff'][q], r: 5 }); } return n.t > 4.1; },
  // 重力弾のライフル：引き寄せて、撃ち抜く
  rifle(n, p) { const dx = n.x - girl.x, dy = n.y - girl.y, d = Math.hypot(dx, dy) || 1; if (n.t < 1.9) { if (d > 60) move(girl, dx / d * (60 + 26 * spdMul()) * dt28, dy / d * (60 + 26 * spdMul()) * dt28); if (Math.random() < .7) { const a = Math.random() * 6.28; parts.push({ x: n.x + Math.cos(a) * 150, y: n.y - 20 + Math.sin(a) * 110, vx: -Math.cos(a) * 260, vy: -Math.sin(a) * 190, life: .5, col: '#b48aff', g: 0, s: 3 }); } } if (n.did < 7 && n.t > .5 + n.did * .28) { n.did++; n.kick = 1; const [x, y] = muz28(n); lineShot(x, y, Math.atan2(girl.y - 12 - y, girl.x - x), 700, .42, 3); tone(1200, 200, .12, 'square', .04); } if (n.t > 2.5 && !n.k1) { n.k1 = 1; shockwave(n.x, n.y, 330, 260, 3); ringShot(n.x, n.y - 20, 22, 220, Math.random(), { col: '#b48aff', r: 6, dmg: 2 }); SFX.boom(); shake = Math.max(shake, 9); } return n.t > 3; },
};
let dt28 = 0;
// 手に持つ武器の絵（持ち物画面の段階の印はつけない）
const HELD28 = {}, held28 = (k, T) => { const id = k + T; if (HELD28[id]) return HELD28[id]; const mk0 = () => { const c = document.createElement('canvas'); c.width = c.height = 34; return c; }, art = mk0(), a = art.getContext('2d'); a.translate(1, 1); (WA.D[k] || WA.D.sword)(a, WA.metal(T), T); const out = mk0(), c = out.getContext('2d'), sh = mk0(), q = sh.getContext('2d'); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) q.drawImage(art, x, y); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#100a14'; q.fillRect(0, 0, 34, 34); c.drawImage(sh, 0, 0); c.drawImage(art, 0, 0); return (HELD28[id] = out); };
// ================= 動き：本体も幻影も同じ =================
const all28 = () => enemies.filter(e => (e.kind === 'dreamphantom' || e.kind === 'dreamgirl') && e.hp > 0);
function float28(n, dt, dx, dy, d, v) { const s = d > 230 ? 1 : d < 130 ? -1 : 0, o = Math.sin(n.a * .45 + n.sd) > 0 ? 1 : -1; move(n, (dx / d * s - dy / d * o * .7) * v * dt, (dy / d * s + dx / d * o * .7) * v * dt, 12); for (const e of all28()) if (e !== n) { const ex = n.x - e.x, ey = n.y - e.y, q = Math.hypot(ex, ey) || 1; if (q < 100) move(n, ex / q * 45 * dt, ey / q * 45 * dt, 12); } const [x, y] = inAr28(n.x, n.y, 1); n.x = x; n.y = y; n.w = (n.w || 0) + dt * 4; }
function prinTick(n, dt, dx, dy, d) {
  dt28 = dt; const real = n.kind === 'dreamgirl', B = real ? n : n.own, p = B.ph3; n.a += dt; n.ap = Math.min(1, (n.ap ?? 1) + dt * 1.6); n.kick = Math.max(0, (n.kick || 0) - dt * 7); if (n.sw && n.kick <= 0) n.sw = 0; n.dir = faceDir(dx, dy); const t = Math.atan2(girl.y - 14 - (n.y - 20), dx), q = Math.atan2(Math.sin(t - (n.aim || 0)), Math.cos(t - (n.aim || 0))); n.aim = (n.aim || 0) + q * Math.min(1, dt * (n.wp === 'blueflamer' ? 2.2 : 8));
  if (real) { if (n.st === 'veil') return veilTick(n, dt); if (p < 3 && n.hp <= n.maxHp * (1 - p / 3)) { n.ph3++; return veil28(n); } }
  if (n.st === 'arm') { float28(n, dt, dx, dy, d, 30); if (ARMS28[n.wp](n, p)) { n.st = 'idle'; n.t = 0; n.cd = RU(.7, 1.7) * (p > 2 ? .75 : 1); } return; }
  n.act = 'arm'; float28(n, dt, dx, dy, d, 74); n.cd -= dt; if (n.cd <= 0) { if (all28().filter(e => e.st === 'arm').length >= CAP28[p]) { n.cd = .15; return; } n.st = 'arm'; n.t = 0; n.did = 0; n.k1 = 0; rings.push({ x: n.x, y: n.y - 20, r: 30, t: 0, dur: .4, warn: true }); }
}
// 夢幻：全員が溶けて消え、しばらく羽と星だけになり、別の場所へ現れる
function veil28(n) { n.st = 'veil'; n.t = 0; n.did = 0; n.act = 'arm'; n.sd = Math.random() * 6; HM28.length = 0; clear28(); S28.veil = .01; for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].kind === 'dreamphantom') { poof28(enemies[i].x, enemies[i].y); enemies.splice(i, 1); } for (const [x, y] of [[n.x, n.y]]) for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28; parts.push({ x, y: y - 24, vx: Math.cos(a) * RU(20, 150), vy: Math.sin(a) * RU(20, 110) - 30, life: RU(.8, 1.6), col: ['#fff6d8', '#d8b8ff', '#ffd0e8'][k % 3], g: -12, s: 3 }); } for (let k = 0; k < 6; k++) tone([1568, 1319, 1047, 880, 784, 659][k], 520, .7, 'sine', .05, k * .13); }
function veilTick(n, dt) { if (n.t < 1.9) return; const p = n.ph3, W = WP28[p].slice().sort(() => Math.random() - .5), N = W.length, a0 = Math.random() * 6.28, P = W.map((_, k) => { const a = a0 + k / N * 6.2832; return inAr28(girl.x + Math.cos(a) * 205, girl.y + Math.sin(a) * 150, 2); });
  const i0 = Math.random() * N | 0; W.forEach((w, k) => { const o = { wp: w, wt: WT28[p], ap: 0, st: 'idle', t: 0, did: 0, cd: 1 + (k * 7 % N) * .45, sd: k * 1.7, act: 'arm', aim: 0, a: n.a, w: Math.random() * 6, dir: 'down', kick: 0, sw: 0, tr: [] }; if (k === i0) Object.assign(n, o, { x: P[k][0], y: P[k][1] }); else { const e = mk('dreamphantom', P[k][0], P[k][1], 1, Object.assign({ form: 3, mir: [], sq: 0, h: 0, bite: 0, minion: true, sc: 1, bsc: 1 }, o)); e.hp = e.maxHp = n.maxHp; e.own = n; enemies.push(e); } poof28(...P[k]); });
  // 描く順や狙われる順で本体が分からないように、並びも混ぜる
  const L = all28().sort(() => Math.random() - .5); for (const e of L) enemies.splice(enemies.indexOf(e), 1); enemies.push(...L); SFX.pick(); tone(660, 1320, .5, 'sine', .06); }
FOES.dreamphantom = {
  kb: 0, fade: 1, hit: n => ({ x: n.x, y: n.y - 23, r: 15 }), armor: () => ({ mul: 0, armored: true }),
  update(n, dt, dx, dy, d) { n.hp = n.maxHp; const B = n.own; if (!B || B.hp <= 0) { n.hp = 0; n.st = 'dead'; n.t = 0; poof28(n.x, n.y); return; } if (B.st === 'daze') { n.ap = Math.max(.15, (n.ap ?? 1) - dt * 3); n.st = 'idle'; n.cd = Math.max(n.cd, .8); return; } prinTick(n, dt, dx, dy, d); },
  draw(n) { if (n.hp <= 0) return; g.save(); if (S28.lamps.some(l => l.on > 0 && Math.hypot(l.x - n.x, l.y - n.y) < 132)) g.globalAlpha *= .38; prinDraw(n, true); g.restore(); },
  defeat(n) { n.st = 'dead'; n.t = 0; },
};
// ================= 絵 =================
function prinObjs(objs) {
  const B = enemies.find(e => e.kind === 'dreamgirl'); if (!B || B.form !== 3) return;
  for (const s of fshots) { if (!(s.rk || s.wv || s.cg || s.ice)) continue; if (!seenU(s.x, s.y, 40)) continue; objs.push({ y: s.y + 18, d: () => { g.save(); g.translate(s.x, s.y); const a = Math.atan2(s.vy, s.vx); g.rotate(s.cg ? time * 9 : a); if (s.rk) { g.scale(s.rk, s.rk); Po('#ffcf6a', -12, -3, -20 - Math.random() * 7, 0, -12, 3); Po('#2a1424', -12, -6, 6, -6, 15, 0, 6, 6, -12, 6); Po('#e84a4a', -10, -4, 5, -4, 12, 0, 5, 4, -10, 4); Po('#ffd0c0', -10, -4, 5, -4, 8, -2, -10, -1.4); Po('#2a1424', -14, -9, -6, -5, -12, -3); Po('#2a1424', -14, 9, -6, 5, -12, 3); } else if (s.wv) { g.lineCap = 'round'; for (const [c, w, r] of [[s.wv + '55', 12, 19], [s.wv, 6, 20], ['#ffffff', 3, 21]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(-17, 0, r, -1.15, 1.15); g.stroke(); } } else if (s.cg) { g.fillStyle = '#2a1a10'; for (let k = 0; k < 8; k++) { g.rotate(.7854); g.fillRect(-3, -12, 6, 8); } Eo('#2a1a10', 0, 0, 9); Eo('#e8bc5c', 0, 0, 7); Eo('#2a1a10', 0, 0, 2.6); } else { Po('#1a3a5a', -14, -4, 9, -4, 18, 0, 9, 4, -14, 4); Po('#d8f4ff', -12, -2.4, 8, -2.4, 15, 0, 8, 2.4, -12, 2.4); } g.restore(); } }); }
  // 夢幻のあいだ：画面が淡い光に沈み、羽が舞う
  if (B.st === 'veil') { const k = Math.min(1, B.t * 1.6, (2.1 - B.t) * 3); if (k > 0) objs.push({ y: 9.4e6, d: () => { g.fillStyle = `rgba(196,170,255,${.34 * k})`; g.fillRect(cam.x, cam.y, VW, VH); for (let q = 0; q < 34; q++) { const h = hsh(q, 5), u = (time * (.14 + h * .15) + h) % 1, x = cam.x + (hsh(q, 9) * VW + Math.sin(time * 1.3 + q) * 30), y = cam.y + VH * (1 - u); g.save(); g.globalAlpha = k * Math.sin(u * 3.14); g.translate(x, y); g.rotate(Math.sin(time * 2 + q) * .9 + q); if (q % 3) { Eo('#ffffff', 0, 0, 9, 3); Li('#d8b8ff', 1, -9, 0, 9, 0); } else { g.fillStyle = '#fff2a0'; g.fillRect(-1, -6, 2, 12); g.fillRect(-6, -1, 12, 2); } g.restore(); } } }); }
}
// 少女と同じ背丈（48点）。ふんわり広がる金の長い髪が、顔を隠している
function princess28(x, y, dir, w, o = {}) {
  const act = o.act || '', f = dir === 'left' ? -1 : 1, side = dir === 'left' || dir === 'right', back = dir === 'up', kn = act === 'kneel', s = Math.sin(w * 1.4), D = '#2c1c40', y0 = y + (kn ? 7 : 0) - 2 + Math.sin(time * 2 + x * .01) * 1.4 * (kn ? 0 : 1), hx = x + (side ? f : 0), hy = y0 - 33; g.save();
  if (!kn) for (const q of [-1, 1]) { Eo(D, x + q * 3.2, y - 1.4, 3.2, 2.5); Eo('#ff9ac0', x + q * 3.2, y - 1.8, 2.1, 1.6); }
  // 髪の一房：根もと(a)から、外へふくらんで毛先が巻く
  const v = Math.sin(time * 1.9 + x * .02) * 2, lock = (c, a, b, len, wd, k) => { const X = hx + a, Y = hy - 5, ex = hx + b + v * (b > 0 ? 1.2 : .8) + Math.sin(time * 2.3 + k) * 1.2, ey = hy + len, mx = hx + b * 1.18; g.fillStyle = c; g.beginPath(); g.moveTo(X - wd * .5, Y); g.quadraticCurveTo(mx - wd * .7, hy + len * .45, ex - wd * .3, ey - 2); g.quadraticCurveTo(ex + (b > 0 ? 3 : -3), ey + 2.4, ex + wd * .55, ey - 4); g.quadraticCurveTo(mx + wd * .7, hy + len * .4, X + wd * .5, Y); g.fill(); };
  const mane = () => { for (const [a, b, L] of [[-7, -17, 25], [7, 17, 25], [-6, -11, 29], [6, 11, 29], [-2, -4, 30], [2, 4, 30]]) lock(D, a, b, L + 1, 11.4, a); for (const [a, b, L, c] of [[-7, -16.4, 24, '#c8902c'], [7, 16.4, 24, '#c8902c'], [-6, -10.6, 28, '#e8b440'], [6, 10.6, 28, '#e8b440'], [-2, -4, 29, '#d8a038'], [2, 4, 29, '#d8a038']]) lock(c, a, b, L, 8.6, a); for (const [a, b, L] of [[-7, -15, 21], [6, 13, 24], [-4, -8, 25]]) lock('#ffdc80', a, b, L, 2.6, a); };
  if (!back) mane(); const hem = kn ? 12.5 : 10.5 + Math.abs(s) * .6; Po(D, x - 6, y0 - 26, x + 6, y0 - 26, x + hem + 1, y - 3, x - hem - 1, y - 3); Po('#d8ccf4', x - 4.8, y0 - 25, x + 4.8, y0 - 25, x + hem - .4, y - 4.4, x - hem + .4, y - 4.4); Po('#ffffff', x - 4.6, y0 - 25, x + 1.4, y0 - 25, x + 1, y - 5, x - hem + 1, y - 5); g.fillStyle = '#e8b440'; g.fillRect(x - hem + .6, y - 6.4, hem * 2 - 1.2, 1.8); g.fillStyle = '#ff9ac0'; g.fillRect(x - 5, y0 - 19, 10, 2.2); Eo('#ffe27a', x - 4, y0 - 12, 1); Eo('#ffe27a', x + 3.4, y0 - 9.4, 1);
  const arm = (sx, X, Y) => { Li(D, 5, x + sx, y0 - 23, X, Y); Li('#f4ecff', 3, x + sx, y0 - 23, X, Y); Eo('#ffe0cc', X, Y, 1.9); }, c = Math.cos(o.aim || 0), u = Math.sin(o.aim || 0);
  const tool = () => {
    if (act === 'arm' && o.wp) { const bl = o.wp === 'sword' || o.wp === 'dawnblade', kb = (o.kick || 0) * (bl ? -7 : 4), X = x + c * (12 - kb), Y = y0 - 19 + u * (9 - kb * .7); arm(c > 0 ? 4 : -4, X, Y); if (!bl) arm(c > 0 ? 1 : -1, X + c * 5, Y + u * 5); g.save(); g.translate(X, Y); g.rotate((o.aim || 0) + (bl ? (o.kick || 0) * 1.5 - .5 : 0)); if (c < 0) g.scale(1, -1); g.rotate(.7854); g.scale(.92, .92); g.drawImage(held28(o.wp, o.wt || 16), -10, -24); g.restore(); }
    else if (act === 'offer') { arm(-5, x - 12, y0 - 37); arm(5, x + 12, y0 - 37); } else if (kn) { arm(-4, x - 3, y0 - 15); arm(4, x + 3, y0 - 15); } else { arm(-5, x - 7, y0 - 14); arm(5, x + 7, y0 - 14); } };
  if (back) tool(); Eo(D, hx, hy, 11.6, 11); Eo('#e8b440', hx, hy, 10, 9.4);
  if (back) mane(); else {
    // 前髪：額から頬まで、ふわりと覆う。のぞくのは口もとだけ
    Eo('#ffe6d4', hx + (side ? f * 2 : 0), hy + 5.6, 4.6, 3.6); Li('#c86a7a', 1.1, hx + (side ? f * 2.4 : 0) - 1.2, hy + 7, hx + (side ? f * 2.4 : 0) + 1.2, hy + 7);
    const F = side ? f * 2.6 : 0; for (const [a, b, L, c2] of [[-6, -9.4, 14, '#d8a038'], [6, 9.4, 14, '#d8a038'], [-3.4, -5.6, 11.4, '#e8b440'], [3.4, 5.4, 11.4, '#e8b440'], [0, F * .6 - .6, 9.4, '#f0c050']]) { lock(D, a, b, L + 1, 7.6, a + 9); lock(c2, a, b, L, 6, a + 9); } lock('#ffe490', -4, -6, 9, 2.2, 3); lock('#ffe490', 1.4, 2 + F * .4, 7, 1.8, 5); lock('#ffe490', 5.6, 8, 11, 2, 6); }
  Eo('#ffe490', hx - 3, hy - 6.4, 4.4, 2.2);
  Po(D, hx - 6, hy - 7.4, hx - 7, hy - 15, hx - 3, hy - 12, hx, hy - 17, hx + 3, hy - 12, hx + 7, hy - 15, hx + 6, hy - 7.4); Po('#ffd24a', hx - 4.8, hy - 8.4, hx - 5.6, hy - 13, hx - 2.8, hy - 10.6, hx, hy - 15, hx + 2.8, hy - 10.6, hx + 5.6, hy - 13, hx + 4.8, hy - 8.4); Eo('#ff7ab8', hx, hy - 10, 1.3); if (!back) tool(); g.restore(); }
