// 夜明けの城 — 第2章の後半区間（中ボスのあと → ボスの前）
// 各面：中ボスの先にあったボス部屋を奥へ移し、空いた場所に「前半とは違う仕掛け」の区間を作る。
// 区間の出口に作業台の部屋をはさんでから、ボス部屋へ入る。
// ボス部屋の中の仕掛けの座標（植木鉢・大砲など）は、移した分だけずらす（毎回の作り直しでずれが重ならないよう、元の値から計算する）。
'use strict';
const W2 = {};
// 地図を広げる（足りない分は壁）
function widen2(m, W, H) { while (m.length < H) m.push(Array(m[0].length).fill('#')); for (const r of m) while (r.length < W) r.push('#'); return m; }
// 部屋（壁も含めて）を丸ごと動かす。元の場所は壁で埋める
function moveRoom2(m, A, dx, dy) {
  const x0 = A[0] - 1, y0 = A[1], x1 = A[2] + 1, y1 = A[3] + 1, blk = [];
  for (let y = y0; y <= y1; y++) { blk.push(m[y].slice(x0, x1 + 1)); for (let x = x0; x <= x1; x++) m[y][x] = '#'; }
  widen2(m, x1 + dx + 2, y1 + dy + 2); blk.forEach((r, i) => r.forEach((c, j) => { m[y0 + dy + i][x0 + dx + j] = c; }));
}
// 座標の入った定数を「元の値＋ずれ」にする道具
function keepOrig2(list) { return list.map(([obj, keys]) => [obj, keys, JSON.parse(JSON.stringify(keys.map(k => obj[k])))]); }
// 面に後半区間をつける
function wing2(n, cfg) {
  const D = STAGE_D[n]; if (!D) return; const A = D.arena, A0 = A.slice(), boss0 = D.boss.at.slice(), st0 = D.stairs.slice(), b0 = D.build;
  const SH = cfg.shift ? cfg.shift() : []; // [[配列, 戻す関数, ずらす関数]]
  D.build = () => {
    for (const s of SH) s.restore(); A.splice(0, 4, ...A0);
    const m = b0(); if (cfg.close) for (const [x, y, c] of cfg.close) m[y][x] = c || '#';
    moveRoom2(m, A0, cfg.dx || 0, cfg.dy || 0); A.splice(0, 4, A0[0] + (cfg.dx || 0), A0[1] + (cfg.dy || 0), A0[2] + (cfg.dx || 0), A0[3] + (cfg.dy || 0));
    for (const s of SH) s.apply(cfg.dx || 0, cfg.dy || 0);
    if (cfg.size) widen2(m, cfg.size[0], cfg.size[1]); cfg.carve(m); return m;
  };
  D.boss.at = [boss0[0] + (cfg.dx || 0), boss0[1] + (cfg.dy || 0)]; D.stairs = [st0[0] + (cfg.dx || 0), st0[1] + (cfg.dy || 0)];
  if (cfg.bench) D.benches.push(cfg.bench); Object.assign(D.loot = D.loot || {}, cfg.loot || {});
  const sp = D.spawn; D.spawn = E => { sp(E); if (cfg.spawn) cfg.spawn(E); };
  const wrapF = (k, fn) => { if (!fn) return; const o = D[k]; D[k] = o ? function (...a) { o.apply(this, a); return fn.apply(this, a); } : fn; };
  for (const k of ['update', 'objs', 'interact', 'lights', 'glow', 'onStart', 'onRespawn']) wrapF(k, cfg[k]);
  if (cfg.under) { const o = D.under; D.under = (ox, oy) => { if (o) o(ox, oy); cfg.under(ox, oy); }; }
  for (const k of ['solid', 'sight']) if (cfg[k]) { const o = D[k], f = cfg[k]; D[k] = (c, x, y) => { const v = f(c, x, y); return v !== undefined ? v : o ? o(c, x, y) : undefined; }; }
  if (cfg.tile) { const o = D.tile, f = cfg.tile; D.tile = (gg, x, y, c) => f(gg, x, y, c) || (o ? o(gg, x, y, c) : false); }
}
// 配列の座標をずらす登録：get で中身、set で書き戻し
function shiftPts2(arr, fx = (p, dx, dy) => { p[0] += dx; p[1] += dy; }) { const orig = JSON.parse(JSON.stringify(arr)); return { restore() { arr.splice(0, arr.length, ...JSON.parse(JSON.stringify(orig))); }, apply(dx, dy) { for (const p of arr) fx(p, dx, dy); } }; }
const hitBy2 = (X, Y, r) => (girl.atk > .03 && Math.hypot(girl.x - X, girl.y - 16 - Y) < r) || bolts.some(b => Math.hypot(b.x - X, b.y + 14 - Y) < 16);
const onTile2 = (e, x, y) => (e.x / TS | 0) === x && ((e.y - 4) / TS | 0) === y;

// =============== 11面「厨房」後半：配膳路 ===============
// 線路を配膳車が行き来する（轢かれると痛い。雑魚も轢かれる）。線路の端のブレーキを叩くと、その線路の車が6秒止まる
// 北の食器棚から、皿が回りながら飛んでくる
const CARTS11 = [{ y: 8, x0: 65, x1: 89, sp: 170, ph: 0 }, { y: 12, x0: 65, x1: 89, sp: -210, ph: 9 }, { y: 16, x0: 65, x1: 89, sp: 190, ph: 18 }];
const CUPS11 = [70, 78, 86];
wing2(11, {
  dx: 98, size: [124, 44], close: [[23, 9, '#'], [23, 10, '#'], [23, 11, '#'], [23, 12, '#']],
  shift: () => [shiftPts2(BOVENS11, (o, dx) => { o.x += dx; })],
  carve(m) {
    fillM(m, 62, 11, 63, 13, '.'); fillM(m, 62, 11, 62, 13, 'Z');
    room(m, 64, 4, 90, 20); for (const x of CUPS11) m[4][x] = 'n'; for (const x of [67, 82]) m[4][x] = 'T';
    for (const C of CARTS11) for (let x = C.x0; x <= C.x1; x++) m[C.y][x] = '=';
    for (const [x, y] of [[66, 6], [72, 10], [84, 14], [76, 18], [88, 6]]) m[y][x] = 'k'; m[19][89] = 'c'; m[5][65] = 'o';
    fillM(m, 91, 11, 91, 13, '.'); room(m, 92, 8, 97, 15); m[9][93] = 'W'; fillM(m, 98, 11, 99, 13, '.');
  },
  bench: [93, 9, 94.5, 10.6], loot: { '89,19': 'card' },
  spawn(E) { E(makeCook, [[70, 6], [80, 10], [74, 14], [86, 18]]); E(makePotlid, [[68, 18], [84, 6]]); },
  solid: c => c === '=' ? false : c === 'n' ? true : undefined, sight: c => c === '=' ? false : undefined,
  tile(gg, x, y, c) { if (c !== '=') return false; const X = x * TS, Y = y * TS; gg.fillStyle = (x + y) % 2 ? '#3a2a24' : '#40302a'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#5a3a22'; for (let k = 0; k < 4; k++) gg.fillRect(X + k * 8 + 1, Y + 6, 4, 20); gg.fillStyle = '#8a8a96'; gg.fillRect(X, Y + 9, TS, 3); gg.fillRect(X, Y + 21, TS, 3); gg.fillStyle = '#c8ccd8'; gg.fillRect(X, Y + 9, TS, 1); gg.fillRect(X, Y + 21, TS, 1); return true; },
  onStart() { W2.c11 = CARTS11.map(C => ({ ...C, x: TC(C.x0) + ((C.ph * 40) % ((C.x1 - C.x0) * TS)), v: C.sp, stop: 0 })); W2.cup11 = CUPS11.map((x, i) => ({ x, t: i * .7 })); },
  update(dt) {
    if (!W2.c11) return;
    for (const c of W2.c11) { c.stop = Math.max(0, c.stop - dt); if (!c.stop) { c.x += c.v * dt; if (c.x < TC(c.x0)) { c.x = TC(c.x0); c.v = Math.abs(c.v); } if (c.x > TC(c.x1)) { c.x = TC(c.x1); c.v = -Math.abs(c.v); } }
      const Y = TC(c.y) + 8; if (mode === 'play' && !c.stop && Math.abs(girl.x - c.x) < 22 && Math.abs(girl.y - Y) < 14) hurtGirl(2, c.x, Y);
      if (!c.stop) for (const e of enemies) if (e.hp > 0 && !isBig(e) && Math.abs(e.x - c.x) < 22 && Math.abs(e.y - Y) < 14 && !(e.envHit > time)) { e.envHit = time + .5; _damage(e, e.maxHp * .7, c.x, Y, 'heavy'); }
      // 線路の西の端のブレーキ
      if (!c.stop && mode === 'play' && hitBy2(TC(c.x0) - 16, TC(c.y), 30)) { c.stop = 6; SFX.clank(); tone(300, 120, .4, 'square', .04); } }
    if (mode !== 'play') return;
    for (const cp of W2.cup11) { cp.t -= dt; const X = TC(cp.x), Y = TC(5); if (cp.t <= 0 && Math.hypot(girl.x - X, girl.y - Y) < 330 && girl.x > 63 * TS && girl.x < 91 * TS) { cp.t = 2.4; const a = Math.atan2(girl.y - 16 - Y, girl.x - X); for (const o of [-.2, 0, .2]) fshot(X, Y, Math.cos(a + o) * 150, Math.sin(a + o) * 150, { col: '#efe6d2', r: 5 }); tone(1400, 900, .12, 'triangle', .03); } }
  },
  objs(objs) {
    if (!W2.c11) return;
    for (const c of W2.c11) { const X = c.x, Y = TC(c.y) + 8; objs.push({ y: Y + 4, d: () => { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(X - 20, Y - 2, 40, 6); g.fillStyle = '#6a4a2a'; g.fillRect(X - 20, Y - 22, 40, 18); g.fillStyle = '#8a6a3a'; g.fillRect(X - 20, Y - 22, 40, 3); g.fillStyle = '#c8ccd8'; g.fillRect(X - 16, Y - 30, 14, 8); g.fillRect(X + 2, Y - 28, 12, 6); g.fillStyle = '#e8e0d0'; g.beginPath(); g.ellipse(X - 9, Y - 31, 8, 3, 0, 0, 7); g.fill();
      for (const s2 of [-1, 1]) { g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(X + s2 * 13, Y - 3, 4, 0, 7); g.fill(); } if (c.stop) { g.fillStyle = '#c83a2a'; g.fillRect(X - 3, Y - 40, 6, 6); } } });
      objs.push({ y: TC(c.y) + 10, d: () => { const X = TC(c.x0) - 16, Y = TC(c.y); g.fillStyle = '#3a3a46'; g.fillRect(X - 6, Y - 2, 12, 14); g.save(); g.translate(X, Y); g.rotate(c.stop ? .7 : -.5); g.fillStyle = '#8a8a96'; g.fillRect(-2, -16, 4, 16); g.fillStyle = '#c83a2a'; g.beginPath(); g.arc(0, -17, 4, 0, 7); g.fill(); g.restore(); } }); }
    for (const cp of W2.cup11) objs.push({ y: TC(5), d: () => { const X = cp.x * TS, Y = 4 * TS; g.fillStyle = '#5a3a22'; g.fillRect(X, Y - 16, TS, TS + 12); g.fillStyle = '#7a5a34'; g.fillRect(X + 2, Y - 14, TS - 4, 3); for (let k = 0; k < 3; k++) { g.fillStyle = '#e8e0d0'; g.beginPath(); g.ellipse(X + 16, Y - 6 + k * 7, 10, 3, 0, 0, 7); g.fill(); } } });
  },
});

// =============== 12面「洗濯場」後半：乾燥室 ===============
// 床の送風口が順番に熱い風を吹き上げ、乗っている者を矢印の向きへ強く押し流す。押された先の熱いアイロン台（焼けた鉄板）は痛い
// 風が吹くと、干したシーツが大きくめくれ上がる（見通しが変わる）
const VENTS12 = [{ x0: 8, y0: 27, x1: 12, y1: 31, dx: 1, dy: 0, ph: 0 }, { x0: 18, y0: 33, x1: 22, y1: 37, dx: 0, dy: -1, ph: 1.4 }, { x0: 26, y0: 27, x1: 30, y1: 31, dx: -1, dy: 0, ph: 2.8 }, { x0: 8, y0: 38, x1: 12, y1: 42, dx: 0, dy: -1, ph: 4.2 }, { x0: 26, y0: 38, x1: 30, y1: 42, dx: -1, dy: 0, ph: .7 }];
wing2(12, {
  dy: 30, size: [64, 77],
  shift: () => [shiftPts2(VALVES12)],
  carve(m) {
    room(m, 4, 24, 36, 44); for (const x of [8, 16, 24, 32]) m[24][x] = 'T'; fillM(m, 37, 33, 39, 36, '.');
    for (const V of VENTS12) fillM(m, V.x0, V.y0, V.x1, V.y1, 'v');
    for (const [x0, y0, x1, y1] of [[14, 26, 15, 30], [33, 33, 35, 34], [5, 34, 6, 36], [22, 42, 24, 43], [15, 39, 16, 40]]) fillM(m, x0, y0, x1, y1, 'y');
    for (const x of [6, 18, 30]) for (let y = 32; y <= 33; y++) if (m[y][x] === '.') m[y][x] = 'l';
    m[25][35] = 'c'; m[43][5] = 'o';
    room(m, 15, 46, 25, 51); m[47][16] = 'W'; fillM(m, 19, 45, 21, 46, '.'); fillM(m, 19, 52, 21, 54, '.');
  },
  bench: [16, 47, 17.5, 48.6], loot: { '35,25': 'card' },
  spawn(E) { E(makeBubble, [[12, 26], [28, 35], [20, 40]]); E(makePincrab, [[30, 25], [6, 41], [24, 30]]); E(makeEel, [[16, 33]]); },
  solid: c => c === 'v' || c === 'y' || c === 'l' ? false : undefined, sight: c => c === 'v' || c === 'y' ? false : c === 'l' ? true : undefined,
  tile(gg, x, y, c) { const X = x * TS, Y = y * TS;
    if (c === 'v') { gg.fillStyle = '#2a3036'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#1a1e22'; for (let k = 0; k < 4; k++) gg.fillRect(X + 2, Y + 3 + k * 7, TS - 4, 3); return true; }
    if (c === 'y') { gg.fillStyle = '#4a3a30'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#8a4a2a'; gg.fillRect(X + 2, Y + 2, TS - 4, TS - 4); gg.fillStyle = '#c86a3a'; gg.fillRect(X + 4, Y + 4, TS - 8, 3); return true; }
    if (c === 'l') { gg.fillStyle = (x + y) % 2 ? '#2e3a44' : '#34404a'; gg.fillRect(X, Y, TS, TS); return true; } return false; },
  update(dt) {
    W2.t12 = (W2.t12 || 0) + dt; const on = V => ((W2.t12 + V.ph) % 5) < 2.4;
    for (const V of VENTS12) { if (!on(V)) continue; const push = e => { const tx = e.x / TS | 0, ty = (e.y - 4) / TS | 0; if (tx >= V.x0 && tx <= V.x1 && ty >= V.y0 && ty <= V.y1) move(e, V.dx * 230 * dt, V.dy * 230 * dt, 6); };
      if (mode === 'play') push(girl); for (const e of enemies) if (e.hp > 0 && !isBig(e)) push(e); }
    // 焼けた鉄板
    const hot = e => MAP[(e.y - 4) / TS | 0] && MAP[(e.y - 4) / TS | 0][e.x / TS | 0] === 'y';
    if (mode === 'play' && hot(girl)) hurtGirl(1, girl.x, girl.y + 10);
    for (const e of enemies) if (e.hp > 0 && !isBig(e) && hot(e) && !(e.envHit > time)) { e.envHit = time + .5; damage(e, e.maxHp * .25, e.x, e.y, 'fire'); }
  },
  objs(objs) {
    const on = V => ((W2.t12 + V.ph) % 5) < 2.4, pre = V => ((W2.t12 + V.ph) % 5) > 4.2;
    for (const V of VENTS12) objs.push({ y: 1e5 - 3, d: () => { if (!on(V) && !pre(V)) return; const X0 = V.x0 * TS, Y0 = V.y0 * TS, w = (V.x1 - V.x0 + 1) * TS, h = (V.y1 - V.y0 + 1) * TS, a = on(V) ? .5 : .2;
      g.fillStyle = `rgba(255,190,140,${a * .25})`; g.fillRect(X0, Y0, w, h); g.strokeStyle = `rgba(255,230,210,${a})`; g.lineWidth = 2;
      for (let k = 0; k < 6; k++) { const px = X0 + ((k * 37 + time * 140 * V.dx) % w + w) % w, py = Y0 + ((k * 53 + time * 140 * V.dy) % h + h) % h; g.beginPath(); g.moveTo(px, py); g.lineTo(px + V.dx * 14 + (V.dx ? 0 : 3), py + V.dy * 14 + (V.dy ? 0 : 3)); g.stroke(); } } });
    // 干したシーツ（風でめくれる）
    for (const x of [6, 18, 30]) objs.push({ y: 33 * TS + 30, d: () => { const flap = VENTS12.some(V => on(V) && Math.abs((V.x0 + V.x1) / 2 - x) < 8) ? Math.sin(time * 18) * 10 : Math.sin(time * 2 + x) * 2; g.strokeStyle = '#8a8a96'; g.lineWidth = 1; g.beginPath(); g.moveTo(x * TS - 40, 32 * TS - 8); g.lineTo(x * TS + 72, 32 * TS - 8); g.stroke();
      g.fillStyle = 'rgba(232,236,244,.92)'; g.beginPath(); g.moveTo(x * TS - 36, 32 * TS - 8); g.lineTo(x * TS + 68, 32 * TS - 8); g.lineTo(x * TS + 68 + flap, 34 * TS + 4); g.lineTo(x * TS - 36 + flap, 34 * TS + 4); g.closePath(); g.fill(); g.fillStyle = 'rgba(160,190,220,.4)'; g.fillRect(x * TS - 30, 32 * TS - 4, 6, 50); } });
  },
});

// =============== 13面「書庫」後半：封印の閲覧室 ===============
// 鍵になる3冊の本が、部屋のあちこちの台にある。1冊ずつ運んで、東の書見台に置く。3冊そろうと奥の扉が開く
// 本を運んでいる間は、足が少し遅く、飛ぶ本がまわりに集まってくる
const BOOKS13 = [[33, 5], [56, 19], [31, 19]], LECTERN13 = [58, 8], DOOR13 = [[62, 11], [62, 12], [62, 13]];
wing2(13, {
  dx: 42, size: [107, 46],
  shift: () => [shiftPts2(SHELF13, (s, dx) => { if (s.arena) s.segs.forEach(sg => { sg[0] += dx; sg[1] += dx; }); }), shiftPts2(LEVERS13)],
  carve(m) {
    room(m, 28, 2, 61, 22); for (const x of [32, 40, 48, 56]) m[2][x] = 'T';
    // 読書机の列（物陰）と、本棚の柱
    fillM(m, 27, 8, 27, 11, 'Z'); for (const [x0, y0] of [[36, 6], [44, 6], [36, 15], [44, 15], [50, 10], [40, 11]]) fillM(m, x0, y0, x0 + 2, y0, 'j');
    for (const [x, y] of [[30, 10], [30, 14], [53, 4], [53, 20], [47, 3]]) m[y][x] = 'b';
    for (const [x, y] of BOOKS13) m[y][x] = 'Q'; m[LECTERN13[1]][LECTERN13[0]] = 'Y';
    for (const [x, y] of DOOR13) m[y][x] = '!'; m[21][60] = 'c'; m[3][29] = 'o';
    room(m, 63, 9, 68, 15); m[10][64] = 'W'; fillM(m, 69, 11, 69, 13, '.');
  },
  bench: [64, 10, 65.5, 11.6], loot: { '60,21': 'card' },
  spawn(E) { E(makeFlybook, [[38, 9], [48, 18], [34, 16], [52, 6]]); E(makeInkblob, [[42, 13], [56, 14]]); E(makeBookworm, [[46, 9]]); },
  solid: (c, x, y) => c === 'j' || c === 'b' || c === 'Y' || c === 'Q' ? true : c === '!' ? !(W2.b13 >= 3) : undefined,
  sight: c => c === 'j' || c === 'Y' || c === 'Q' ? false : c === 'b' ? true : c === '!' ? !(W2.b13 >= 3) : undefined,
  tile(gg, x, y, c) { if (!'jbYQ!'.includes(c)) return false; const X = x * TS, Y = y * TS; gg.fillStyle = (x + y) % 2 ? '#2a2430' : '#2e2834'; gg.fillRect(X, Y, TS, TS);
    if (c === 'j') { gg.fillStyle = '#4a3020'; gg.fillRect(X, Y + 6, TS, 20); gg.fillStyle = '#6a4a2a'; gg.fillRect(X, Y + 6, TS, 4); gg.fillStyle = '#e8dcc0'; gg.fillRect(X + 6, Y + 2, 12, 6); }
    if (c === 'b') { gg.fillStyle = '#3a2418'; gg.fillRect(X + 2, Y - 18, TS - 4, TS + 16); for (let k = 0; k < 4; k++) { gg.fillStyle = ['#7a2a2a', '#2a4a7a', '#4a6a2a', '#7a5a2a'][(k + x) % 4]; gg.fillRect(X + 4, Y - 14 + k * 10, TS - 8, 7); } }
    return true; },
  onStart() { W2.b13 = 0; W2.carry13 = -1; W2.got13 = [0, 0, 0]; }, onRespawn() { if (W2.carry13 >= 0) { W2.got13[W2.carry13] = 0; W2.carry13 = -1; } },
  update(dt) {
    if (mode !== 'play' || !W2.got13) return; if (W2.carry13 >= 0) girl.slowT = Math.max(girl.slowT || 0, .1);
    // 運んでいると、飛ぶ本が寄ってくる
    if (W2.carry13 >= 0) { W2.sum13 = (W2.sum13 || 0) - dt; if (W2.sum13 <= 0 && enemies.filter(e => e.kind === 'flybook' && e.hp > 0).length < 8) { W2.sum13 = 5; const a = Math.random() * 6.28, m = makeFlybook(girl.x + Math.cos(a) * 200, girl.y + Math.sin(a) * 140); m.st = 'fly'; enemies.push(m); } }
  },
  interact(L) {
    if (!W2.got13) return;
    BOOKS13.forEach(([x, y], i) => { if (!W2.got13[i] && W2.carry13 < 0 && Math.hypot(girl.x - TC(x), girl.y - TC(y) - 26) < 46) L.push({ p: [TC(x), TC(y) + 24], act: () => { W2.got13[i] = 1; W2.carry13 = i; SFX.pick(); } }); });
    const [lx, ly] = LECTERN13; if (W2.carry13 >= 0 && Math.hypot(girl.x - TC(lx), girl.y - TC(ly) - 26) < 50) L.push({ p: [TC(lx), TC(ly) + 24], act: () => { W2.carry13 = -1; W2.b13++; SFX.craft(); for (let k = 0; k < 12; k++) sparks(TC(lx), TC(ly) - 20, '#ffd27a', 1); if (W2.b13 >= 3) { dirty = true; if (typeof reachT !== 'undefined') reachT = -1; SFX.gate(); shake = 5; } } });
  },
  objs(objs) {
    if (!W2.got13) return;
    BOOKS13.forEach(([x, y], i) => objs.push({ y: (y + 1) * TS, d: () => { const X = TC(x), Y = TC(y); g.fillStyle = '#4a3a30'; g.fillRect(X - 8, Y - 4, 16, 18); g.fillStyle = '#6a5a48'; g.fillRect(X - 10, Y - 6, 20, 4); if (!W2.got13[i]) { const b = Math.sin(time * 2 + i) * 2; g.fillStyle = ['#a82a2a', '#2a5aa8', '#2a8a4a'][i]; g.fillRect(X - 8, Y - 20 + b, 16, 12); g.fillStyle = '#ffd27a'; g.fillRect(X - 8, Y - 20 + b, 2, 12); g.fillRect(X - 2, Y - 16 + b, 5, 4); } } }));
    const [lx, ly] = LECTERN13; objs.push({ y: (ly + 1) * TS, d: () => { const X = TC(lx), Y = TC(ly); g.fillStyle = '#5a3a24'; g.fillRect(X - 4, Y - 6, 8, 20); g.fillStyle = '#7a5a34'; g.beginPath(); g.moveTo(X - 16, Y - 6); g.lineTo(X + 16, Y - 6); g.lineTo(X + 12, Y - 16); g.lineTo(X - 12, Y - 16); g.closePath(); g.fill(); for (let k = 0; k < 3; k++) { g.fillStyle = k < W2.b13 ? ['#a82a2a', '#2a5aa8', '#2a8a4a'][k] : 'rgba(0,0,0,.4)'; g.fillRect(X - 13 + k * 9, Y - 20, 8, 5); } } });
    if (!(W2.b13 >= 3)) for (const [x, y] of DOOR13) objs.push({ y: (y + 1) * TS, d: () => { const X = x * TS, Y = y * TS; g.fillStyle = '#3a2418'; g.fillRect(X, Y - 20, TS, TS + 20); g.fillStyle = '#c8a050'; g.fillRect(X + 4, Y - 16, TS - 8, 3); g.beginPath(); g.arc(X + 16, Y, 5, 0, 7); g.fill(); g.fillStyle = '#1a1018'; g.fillRect(X + 15, Y, 2, 5); } });
    if (W2.carry13 >= 0) objs.push({ y: girl.y + 2, d: () => { g.fillStyle = ['#a82a2a', '#2a5aa8', '#2a8a4a'][W2.carry13]; g.fillRect(girl.x - 8, girl.y - 52, 16, 12); g.fillStyle = '#ffd27a'; g.fillRect(girl.x - 8, girl.y - 52, 2, 12); } });
  },
  glow(G) { if (!W2.got13) return; BOOKS13.forEach(([x, y], i) => { if (!W2.got13[i]) G.push({ x: TC(x), y: TC(y) - 16, r: 22, c: 'rgba(255,210,122,.3)' }); }); },
});

// =============== 14面：栄養液の溜まりと「芽吹き」 ===============
// あちこちにこぼれた栄養液の溜まりから、ときどき歩く植物が湧いてくる（少女が近すぎず遠すぎないとき）
const POOLS14 = [[20, 35], [25, 41], [38, 39], [43, 28], [36, 43], [8, 28], [5, 42], [18, 13], [57, 42], [10, 36]];
window.makeSproutling = (x, y) => mk('sproutling', x, y, 30, { st: 'rise', h: 0 });
FOES.sproutling = {
  kb: 90, fade: 1, hit: n => ({ x: n.x, y: n.y - 14, r: 10 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'rise') { n.h = Math.min(1, n.t / .9); if (n.t > .9) { n.st = 'walk'; n.cd = .8; } return; }
    if (n.st === 'walk') { const sp = 55 + Math.sin(n.t * 8) * 15; if (d > 30) move(n, dx / d * sp * dt, dy / d * sp * dt, 8); n.cd -= dt; if (d < 60 && n.cd <= 0) { n.st = 'lunge'; n.t = 0; n.dd = [dx / d, dy / d]; } }
    else if (n.st === 'lunge') { if (n.t > .25 && n.t < .5) { move(n, n.dd[0] * 260 * dt, n.dd[1] * 260 * dt, 8); if (d < 18) hurtGirl(1, n.x, n.y); } if (n.t > .9) { n.st = 'walk'; n.cd = 1.2; } }
  },
  draw(n) { const x = n.x, y = n.y, dead = n.hp <= 0, h = n.h ?? 1; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y, 9, 3, 0, 0, 7); g.fill();
    if (dead) { g.fillStyle = '#4a6a2a'; g.fillRect(x - 7, y - 3, 14, 3); return; }
    flashDraw(() => { g.save(); g.beginPath(); g.rect(x - 30, y - 60, 60, 60); g.clip(); const Y = y + (1 - h) * 26, st = Math.sin(n.t * 10) * 3;
      g.strokeStyle = '#3a6a2a'; g.lineWidth = 2; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(x + s2 * 3, Y - 8); g.lineTo(x + s2 * 7 + st * s2, Y); g.stroke(); }
      g.fillStyle = '#6aa83a'; g.beginPath(); g.ellipse(x, Y - 14, 9, 8, 0, 0, 7); g.fill(); g.fillStyle = '#8ad05a'; g.beginPath(); g.ellipse(x - 3, Y - 17, 4, 3, 0, 0, 7); g.fill();
      const open = n.st === 'lunge' ? .9 : .3 + Math.abs(Math.sin(time * 4)) * .2; g.fillStyle = '#c83a4a'; g.beginPath(); g.ellipse(x + n.face * 5, Y - 14, 4, 6 * open, 0, 0, 7); g.fill(); g.fillStyle = '#efe6d2'; g.fillRect(x + n.face * 5 - 1, Y - 14 - 5 * open, 2, 2);
      g.fillStyle = '#4a9a3a'; for (const s2 of [-1, 1]) { g.beginPath(); g.ellipse(x + s2 * 10, Y - 20, 7, 3, s2 * .6 + Math.sin(time * 6) * .2, 0, 7); g.fill(); } g.fillStyle = '#9fe06a'; g.fillRect(x - 1, Y - 26, 2, 5); g.restore(); }, n.flash > 0); },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 3, 10); cardDrop(n, .04); for (let k = 0; k < 8; k++) parts.push({ x: n.x, y: n.y - 14, vx: (Math.random() - .5) * 60, vy: -Math.random() * 60, life: .7, col: '#8ad05a', g: 80 }); },
};
RESIST.sproutling = { fire: 1.6 };

// =============== 14面「温室」後半：種まきの畑 ===============
// 畝のならぶ畑を、耕運機が一列ずつ往復しながら下りてくる（触れると痛い。雑魚も耕される）
// 花粉の霧が漂い、中にいると足が遅くなって少しずつ痛い。送風機を叩くと、6秒間その列の霧を吹き飛ばす
wing2(14, {
  dx: 42, size: [107, 46],
  shift: () => [shiftPts2(POTS14)],
  carve(m) {
    room(m, 28, 2, 61, 22); for (const x of [32, 40, 48, 56]) m[2][x] = 'T';
    fillM(m, 27, 8, 27, 11, 'Z'); for (let y = 5; y <= 20; y += 3) for (let x = 31; x <= 58; x++) if ((x % 7) !== 3) m[y][x] = 'u';
    for (const y of [6, 12, 18]) m[y][28] = 'f'; m[21][60] = 'c'; m[3][59] = 'o';
    fillM(m, 62, 11, 62, 13, '.'); room(m, 63, 9, 68, 15); m[10][64] = 'W'; fillM(m, 69, 11, 69, 13, '.');
    for (const [x, y] of POOLS14) if (m[y][x] === '.') m[y][x] = '~';
  },
  bench: [64, 10, 65.5, 11.6], loot: { '60,21': 'card' },
  spawn(E) { E(makeVineflower, [[34, 8], [52, 14], [44, 20]]); E(makeBeebot, [[40, 6], [50, 10], [36, 16]]); },
  solid: c => c === 'u' || c === '~' ? false : c === 'f' ? true : undefined, sight: c => c === 'u' || c === 'f' || c === '~' ? false : undefined,
  tile(gg, x, y, c) { const X = x * TS, Y = y * TS; if (c === '~') { gg.fillStyle = (x + y) % 2 ? '#3e4a3a' : '#44503e'; gg.fillRect(X, Y, TS, TS); return true; } if (c === 'u') { gg.fillStyle = '#3a2a1e'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#5a3a26'; gg.beginPath(); gg.ellipse(X + 16, Y + 18, 16, 8, 0, Math.PI, 0); gg.fill(); gg.fillStyle = '#6ac04a'; for (let k = 0; k < 3; k++) { gg.fillRect(X + 6 + k * 9, Y + 6, 2, 6); gg.fillRect(X + 4 + k * 9, Y + 6, 6, 2); } return true; } if (c === 'f') { gg.fillStyle = '#3e4a3a'; gg.fillRect(X, Y, TS, TS); return true; } return false; },
  onStart() { W2.pool14 = POOLS14.map((p, i) => ({ p, t: 3 + i * 1.3 })); W2.plow14 = { row: 0, x: TC(31), v: 120 }; W2.fan14 = {}; W2.fog14 = [[34, 6], [44, 9], [54, 12], [38, 15], [50, 18], [32, 20]].map(([x, y], i) => ({ x: TC(x), y: TC(y), ph: i })); },
  update(dt) {
    // 栄養液の溜まりから芽吹きが湧く
    if (W2.pool14 && mode === 'play') for (const q of W2.pool14) { const [x, y] = q.p; if (MAP[y][x] !== '~') continue; const d = Math.hypot(girl.x - TC(x), girl.y - TC(y)); q.t -= dt;
      if (q.t <= 0 && d > 90 && d < 380 && enemies.filter(e => e.kind === 'sproutling' && e.hp > 0).length < 6) { q.t = 9 + Math.random() * 4; const m = makeSproutling(TC(x), TC(y) + 8); enemies.push(m); tone(300, 500, .3, 'sine', .03); for (let k = 0; k < 8; k++) parts.push({ x: TC(x), y: TC(y) + 6, vx: (Math.random() - .5) * 60, vy: -50, life: .6, col: '#9fe06a', g: 120 }); } }
    if (!W2.plow14) return; const P = W2.plow14, rows = [5, 8, 11, 14, 17, 20], Y = TC(rows[P.row]) + 6; P.x += P.v * dt;
    if (P.x > TC(58)) { P.x = TC(58); P.v = -Math.abs(P.v); P.row = (P.row + 1) % rows.length; } if (P.x < TC(31)) { P.x = TC(31); P.v = Math.abs(P.v); P.row = (P.row + 1) % rows.length; }
    if (mode === 'play' && Math.abs(girl.x - P.x) < 26 && Math.abs(girl.y - Y) < 16) hurtGirl(2, P.x, Y);
    for (const e of enemies) if (e.hp > 0 && !isBig(e) && Math.abs(e.x - P.x) < 26 && Math.abs(e.y - Y) < 16 && !(e.envHit > time)) { e.envHit = time + .6; _damage(e, e.maxHp, P.x, Y, 'heavy'); }
    for (const k in W2.fan14) W2.fan14[k] = Math.max(0, W2.fan14[k] - dt);
    for (const y of [6, 12, 18]) if (!(W2.fan14[y] > 0) && mode === 'play' && hitBy2(TC(28), TC(y), 40)) { W2.fan14[y] = 6; SFX.clank(); }
    for (const f of W2.fog14) { const blown = Object.keys(W2.fan14).some(y => W2.fan14[y] > 0 && Math.abs(TC(+y) - f.y) < 90); f.a = Math.max(0, Math.min(1, (f.a ?? 1) + (blown ? -dt * 2 : dt * .3))); f.ox = blown ? (f.ox || 0) + dt * 200 : (f.ox || 0) * (1 - dt);
      if (f.a > .3 && mode === 'play' && Math.hypot(girl.x - f.x - (f.ox || 0), girl.y - f.y) < 60) { girl.slowT = Math.max(girl.slowT || 0, .3); if (Math.random() < dt * .8) hurtGirl(1, f.x, f.y); } }
  },
  under(ox, oy) { // 栄養液の溜まり：光る緑の液と、泡
    for (const [x, y] of POOLS14) { if (!MAP[y] || MAP[y][x] !== '~') continue; const X = TC(x), Y = TC(y) + 6; if (X < ox - 60 || X > ox + VW + 60 || Y < oy - 60 || Y > oy + VH + 60) continue;
      g.fillStyle = 'rgba(60,140,40,.55)'; g.beginPath(); g.ellipse(X, Y, 26, 11, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(140,230,90,.55)'; g.beginPath(); g.ellipse(X - 3, Y - 1, 18, 7, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(220,255,180,.7)'; g.fillRect(X - 10, Y - 3, 5, 1); for (let k = 0; k < 3; k++) { const ph = (time * .8 + k * .33 + x) % 1; g.strokeStyle = `rgba(200,255,150,${1 - ph})`; g.lineWidth = 1; g.beginPath(); g.arc(X - 12 + k * 11, Y - ph * 6, 1.5 + ph * 2, 0, 7); g.stroke(); } } },
  objs(objs) {
    if (!W2.plow14) return; const P = W2.plow14, Y = TC([5, 8, 11, 14, 17, 20][P.row]) + 6;
    objs.push({ y: Y + 4, d: () => { const X = P.x, d = Math.sign(P.v); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(X - 24, Y - 2, 48, 6); g.fillStyle = '#7a3a2a'; g.fillRect(X - 20, Y - 26, 34, 20); g.fillStyle = '#a84a2a'; g.fillRect(X - 20, Y - 26, 34, 4); g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(X - 12, Y - 6, 8, 0, 7); g.arc(X + 8, Y - 4, 5, 0, 7); g.fill();
      g.save(); g.translate(X + d * 22, Y - 10); for (let k = 0; k < 4; k++) { g.rotate(time * 10 * d); g.fillStyle = '#c8ccd8'; g.fillRect(-1, -12, 3, 12); } g.restore(); g.fillStyle = '#5a5a66'; g.fillRect(X - 4, Y - 40, 4, 14); if (Math.random() < .3) parts.push({ x: X - d * 20, y: Y - 2, vx: -d * 30, vy: -30, life: .5, col: '#5a3a26', g: 120 }); } });
    for (const y of [6, 12, 18]) objs.push({ y: TC(y) + 12, d: () => { const X = 28 * TS + 16, Y = TC(y); g.fillStyle = '#4a4a56'; g.fillRect(X - 10, Y - 14, 20, 26); g.save(); g.translate(X, Y - 2); g.rotate(W2.fan14[y] > 0 ? time * 30 : time * 2); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillStyle = '#c8ccd8'; g.fillRect(-2, -10, 4, 10); } g.restore(); } });
    for (const f of W2.fog14) if (f.a > .05) objs.push({ y: 1e5 - 4, d: () => { for (let k = 0; k < 5; k++) { const a = time * .5 + f.ph + k * 1.3, x = f.x + (f.ox || 0) + Math.cos(a) * 24, y = f.y - 10 + Math.sin(a * 1.3) * 14; g.fillStyle = `rgba(230,220,120,${.18 * f.a})`; g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill(); } } });
  },
});

// =============== 15面「宝物庫」後半：大金庫の扉 ===============
// 部屋を南北に仕切る壁の真ん中に、巨大な丸い金庫の扉（回る二重の輪）。輪の切れ目が両側にそろったときだけ、中を通り抜けられる
// 輪の中には宝箱。壁の金貨砲がときどき金貨を撃つ。輪に挟まれると外へはじき出される
const VAULT15 = { cx: 44, cy: 38, r0: 3, r1: 5 };
const ringA15 = () => (W2.t15 || 0) * .45;
function ringSolid15(x, y) { const dx = x - VAULT15.cx, dy = y - VAULT15.cy, r = Math.hypot(dx, dy); if (r < VAULT15.r0 - .5 || r > VAULT15.r1 + .5) return false;
  const a = Math.atan2(dy, dx), outer = r > (VAULT15.r0 + VAULT15.r1) / 2, rot = outer ? ringA15() : -ringA15() * 1.3; for (const g0 of [0, Math.PI]) { let d = a - (g0 + rot); d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < .42) return false; } return true; }
wing2(15, {
  dx: 42, size: [106, 46],
  carve(m) {
    room(m, 26, 31, 61, 44); for (const x of [30, 38, 50, 58]) m[31][x] = 'T'; fillM(m, 53, 27, 55, 27, 'Z'); fillM(m, 53, 28, 55, 31, '.');
    // 仕切りの壁（真ん中の金庫の扉の所だけ空ける）と、金庫の輪
    for (let y = 32; y <= 44; y++) for (let x = 42; x <= 46; x++) { const r = Math.hypot(x - VAULT15.cx, y - VAULT15.cy); if (r > VAULT15.r1 + .5) m[y][x] = '#'; }
    for (let y = 32; y <= 44; y++) for (let x = 38; x <= 50; x++) { const r = Math.hypot(x - VAULT15.cx, y - VAULT15.cy); if (r >= VAULT15.r0 - .5 && r <= VAULT15.r1 + .5) m[y][x] = '@'; }
    m[38][44] = 'c'; for (const [x, y] of [[29, 34], [58, 42], [33, 43]]) m[y][x] = '$';
    fillM(m, 62, 37, 62, 39, '.'); room(m, 63, 34, 66, 40); m[35][64] = 'W'; fillM(m, 67, 37, 67, 39, '.');
  },
  bench: [64, 35, 65.5, 36.6], loot: { '44,38': 'goldgear' },
  spawn(E) { E(makeMimic, [[30, 40], [56, 34]]); E(makeCoinroll, [[34, 36], [52, 41], [58, 37]]); E(makeSentry, [[28, 33], [60, 43]]); },
  solid: (c, x, y) => c === '@' ? ringSolid15(x, y) : undefined, sight: c => c === '@' ? false : undefined,
  tile(gg, x, y, c) { if (c !== '@') return false; const X = x * TS, Y = y * TS; gg.fillStyle = (x + y) % 2 ? '#2a2026' : '#30242a'; gg.fillRect(X, Y, TS, TS); return true; },
  update(dt) {
    W2.t15 = (W2.t15 || 0) + dt;
    // 輪に挟まれたら外へはじき出す
    const kick = e => { const tx = e.x / TS | 0, ty = (e.y - 4) / TS | 0; if (MAP[ty] && MAP[ty][tx] === '@' && ringSolid15(tx, ty)) { const dx = e.x - TC(VAULT15.cx), dy = e.y - TC(VAULT15.cy), d = Math.hypot(dx, dy) || 1, out = d > (VAULT15.r0 + VAULT15.r1) / 2 * TS; e.x += dx / d * (out ? 40 : -40); e.y += dy / d * (out ? 40 : -40); return true; } };
    if (mode === 'play' && kick(girl)) hurtGirl(1, TC(VAULT15.cx), TC(VAULT15.cy)); for (const e of enemies) if (e.hp > 0 && !isBig(e)) kick(e);
    // 壁の金貨砲
    W2.can15 = (W2.can15 || 0) - dt; if (W2.can15 <= 0 && mode === 'play' && girl.x > 26 * TS && girl.x < 62 * TS && girl.y > 31 * TS) { W2.can15 = 2.6; for (const [x, y] of [[26, 33], [61, 43]]) { const X = TC(x), Y = TC(y), a = Math.atan2(girl.y - 16 - Y, girl.x - X); for (const o of [-.15, .15]) fshot(X, Y, Math.cos(a + o) * 150, Math.sin(a + o) * 150, { col: '#ffd27a', r: 4 }); } tone(1200, 800, .1, 'triangle', .03); }
  },
  objs(objs) {
    // 回る金庫の輪：鋲を打った厚い鋼の輪。切れ目は暗い
    objs.push({ y: TC(VAULT15.cy) - 60, d: () => { const X = TC(VAULT15.cx), Y = TC(VAULT15.cy); for (const [r, rot, col] of [[(VAULT15.r1 - .5) * TS, ringA15(), '#8a8a9a'], [(VAULT15.r0 + .5) * TS, -ringA15() * 1.3, '#c8a050']]) {
      g.lineWidth = 26; g.strokeStyle = '#2a2a34'; g.beginPath(); for (const g0 of [0, Math.PI]) { g.moveTo(X + Math.cos(g0 + rot + .42) * r, Y + Math.sin(g0 + rot + .42) * r); g.arc(X, Y, r, g0 + rot + .42, g0 + rot + Math.PI - .42); } g.stroke();
      g.lineWidth = 20; g.strokeStyle = col; g.beginPath(); for (const g0 of [0, Math.PI]) { g.moveTo(X + Math.cos(g0 + rot + .45) * r, Y + Math.sin(g0 + rot + .45) * r); g.arc(X, Y, r, g0 + rot + .45, g0 + rot + Math.PI - .45); } g.stroke();
      g.fillStyle = '#1a1a20'; for (let k = 0; k < 16; k++) { const a = rot + k / 16 * 6.28; let d = Math.atan2(Math.sin(a - rot), Math.cos(a - rot)); if (Math.abs(d) < .5 || Math.abs(Math.abs(d) - Math.PI) < .5) continue; g.beginPath(); g.arc(X + Math.cos(a) * r, Y + Math.sin(a) * r, 2.5, 0, 7); g.fill(); } }
      g.fillStyle = '#4a4a58'; g.beginPath(); g.arc(X, Y, 14, 0, 7); g.fill(); g.save(); g.translate(X, Y); g.rotate(ringA15() * 2); g.fillStyle = '#c8a050'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillRect(-2, -13, 4, 9); } g.restore(); } });
    for (const [x, y] of [[26, 33], [61, 43]]) objs.push({ y: TC(y) + 10, d: () => { const X = TC(x), Y = TC(y); g.fillStyle = '#8a6a2a'; g.fillRect(X - 10, Y - 12, 20, 22); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(X, Y - 2, 7, 0, 7); g.fill(); g.fillStyle = '#1a1018'; g.beginPath(); g.arc(X, Y - 2, 3.5, 0, 7); g.fill(); } });
  },
});

// =============== 16面「鏡の回廊」後半：闇の間 ===============
// 真っ暗な部屋。影の兵は、少女の手元の灯りの近くでしか見えない。北の壁の鏡にだけ、影の兵の姿がいつも映っている
window.makeShade16 = (x, y) => mk('shade16', x, y, 46, {});
FOES.shade16 = {
  kb: 70, fade: 1, hit: n => ({ x: n.x, y: n.y - 18, r: 11 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.face = dx >= 0 ? 1 : -1; n.cd -= dt;
    if (n.st === 'idle') { if (d < 260) n.st = 'stalk'; return; }
    if (n.st === 'stalk') { if (d > 40) move(n, dx / d * 70 * dt, dy / d * 70 * dt, 9); if (d < 54 && n.cd <= 0) { n.st = 'cut'; n.t = 0; n.cd = 1.3; } }
    else if (n.st === 'cut') { if (n.t > .35 && !n.did) { n.did = 1; if (d < 52) hurtGirl(1, n.x, n.y); SFX.swing(); } if (n.t > .7) { n.st = 'stalk'; n.did = 0; } }
  },
  draw(n) { if (n.hp <= 0) return; const d = Math.hypot(girl.x - n.x, girl.y - n.y), a = Math.max(0, Math.min(1, (110 - d) / 50)) + (n.flash > 0 ? .8 : 0); if (a <= 0) return;
    g.save(); g.globalAlpha = Math.min(1, a); const x = n.x, y = n.y; g.fillStyle = '#0a0a14'; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.lineTo(x + 6, y - 26); g.lineTo(x - 6, y - 26); g.closePath(); g.fill(); g.beginPath(); g.arc(x, y - 30, 7, 0, 7); g.fill();
    g.fillStyle = '#a060ff'; g.fillRect(x - 4 + n.face * 2, y - 31, 2, 2); g.fillRect(x + 1 + n.face * 2, y - 31, 2, 2); if (n.st === 'cut') { g.strokeStyle = '#c8a8ff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 16, 26, -1 + n.face, 1 + n.face); g.stroke(); } g.restore(); },
  defeat(n) { n.st = 'dead'; tone(300, 100, .4, 'sine', .04); lootMats(n, 5, 12); cardDrop(n, .07); for (let k = 0; k < 14; k++) parts.push({ x: n.x, y: n.y - 18, vx: (Math.random() - .5) * 80, vy: -Math.random() * 60, life: .8, col: '#3a2a5a', g: 30 }); },
};
const inDark16 = (x, y) => x > 44 * TS && x < 62 * TS && y > 2 * TS && y < 21 * TS;
wing2(16, {
  dx: 27, size: [92, 46],
  shift: () => [shiftPts2(SPOTS16), { restore() { EMIT16[1][0] = 45; for (const k of Object.keys(MIRRORS16)) if (MIRRORS16[k] && +k.split(',')[0] >= 71) { const [x, y] = k.split(',').map(Number); MIRRORS16[(x - 27) + ',' + y] = MIRRORS16[k]; delete MIRRORS16[k]; } },
    apply(dx) { EMIT16[1][0] = 45 + dx; for (const k of Object.keys(MIRRORS16)) { const [x, y] = k.split(',').map(Number); if (x >= 44 && x <= 61) { MIRRORS16[(x + dx) + ',' + y] = MIRRORS16[k]; delete MIRRORS16[k]; } } } }],
  carve(m) {
    room(m, 44, 2, 61, 20); fillM(m, 43, 8, 43, 10, 'Z');
    for (const [x, y] of [[48, 6], [55, 6], [51, 12], [47, 16], [57, 15]]) m[y][x] = 'P'; m[19][60] = 'c';
    fillM(m, 62, 9, 62, 11, '.'); room(m, 63, 7, 68, 13); m[8][64] = 'W'; fillM(m, 69, 9, 70, 11, '.');
  },
  bench: [64, 8, 65.5, 9.6], loot: { '60,19': 'card' },
  spawn(E) { E(makeShade16, [[50, 9], [56, 12], [48, 18], [58, 5], [53, 16]]); E(makeLampbot, [[59, 18]]); },
  objs(objs) {
    if (!inDark16(girl.x, girl.y)) return;
    // 北の壁の鏡に映る影の兵
    for (const n of enemies) if (n.kind === 'shade16' && n.hp > 0 && inDark16(n.x, n.y)) objs.push({ y: 1e5, d: () => { const X = n.x, Y = 3 * TS + 6 + (n.y - 3 * TS) * .08; g.fillStyle = 'rgba(160,120,255,.55)'; g.beginPath(); g.moveTo(X - 6, Y); g.lineTo(X + 6, Y); g.lineTo(X + 4, Y + 16); g.lineTo(X - 4, Y + 16); g.closePath(); g.fill(); g.beginPath(); g.arc(X, Y - 4, 5, 0, 7); g.fill(); } });
    // 闇：少女のまわりだけ明るい
    objs.push({ y: 1e5 - 1, d: () => { const gr = g.createRadialGradient(girl.x, girl.y - 16, 30, girl.x, girl.y - 16, 120); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(2,2,8,.94)'); g.save(); g.beginPath(); g.rect(44 * TS, 3 * TS, 18 * TS, 18 * TS); g.clip(); g.fillStyle = gr; g.fillRect(44 * TS, 3 * TS, 18 * TS, 18 * TS); g.restore();
      g.fillStyle = 'rgba(180,200,255,.06)'; g.fillRect(44 * TS, 2 * TS, 18 * TS, TS + 6); } });
  },
});

// =============== 17面「舞踏の間」後半：衣装部屋 ===============
// たくさんのマネキンの中に、少女が背中を向けたときだけ近づいてくる人形がまぎれている（見ている間は止まって固い）
// レールに吊られた衣装が流れてきて、ぶつかると押される
window.makeMannequin = (x, y) => mk('mannequin', x, y, 60, {});
const watching17 = n => { const [dx, dy] = DV[girl.dir], ex = n.x - girl.x, ey = n.y - girl.y, d = Math.hypot(ex, ey) || 1; return (dx * ex + dy * ey) / d > .3; };
FOES.mannequin = {
  kb: 20, fade: 1, hit: n => ({ x: n.x, y: n.y - 22, r: 11 }),
  armor: n => watching17(n) ? { mul: .4, armored: true } : { mul: 1.6, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.cd -= dt; if (d > 300) return;
    if (watching17(n)) { n.st = 'freeze'; return; }
    n.st = 'creep'; n.face = dx >= 0 ? 1 : -1; if (d > 26) move(n, dx / d * 120 * dt, dy / d * 120 * dt, 9); else if (n.cd <= 0) { n.cd = 1; hurtGirl(1, n.x, n.y); }
  },
  draw(n) { const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 9, 3, 0, 0, 7); g.fill(); if (dead) { g.fillStyle = '#c8b8a0'; g.fillRect(x - 10, y - 4, 20, 4); return; }
    flashDraw(() => { g.fillStyle = '#5a4a3a'; g.fillRect(x - 1, y - 12, 2, 12); g.fillRect(x - 6, y - 2, 12, 2); g.fillStyle = '#d8c8b0'; g.beginPath(); g.moveTo(x - 8, y - 12); g.lineTo(x + 8, y - 12); g.lineTo(x + 6, y - 32); g.lineTo(x - 6, y - 32); g.closePath(); g.fill(); g.beginPath(); g.ellipse(x, y - 38, 6, 7, 0, 0, 7); g.fill();
      if (n.st === 'creep') { g.fillStyle = '#c83a4a'; g.fillRect(x - 3 + n.face * 2, y - 39, 2, 2); g.fillRect(x + 1 + n.face * 2, y - 39, 2, 2); } }, n.flash > 0); },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 6, 14); cardDrop(n, .08); },
};
const RAILS17 = [{ y: 6, sp: 70 }, { y: 11, sp: -90 }, { y: 16, sp: 80 }];
wing2(17, {
  dx: 42, size: [106, 46],
  carve(m) {
    room(m, 26, 2, 61, 19); fillM(m, 25, 8, 25, 10, 'Z'); for (const x of [30, 38, 46, 54]) m[2][x] = 'T';
    for (const [x, y] of [[30, 8], [34, 4], [40, 9], [46, 4], [50, 14], [56, 9], [32, 17], [44, 13], [58, 17], [38, 18], [53, 4]]) m[y][x] = '5'; m[18][60] = 'c';
    fillM(m, 62, 10, 62, 12, '.'); room(m, 63, 8, 66, 14); m[9][64] = 'W'; fillM(m, 67, 10, 67, 12, '.');
  },
  bench: [64, 9, 65.5, 10.6], loot: { '60,18': 'card' },
  spawn(E) { E(makeMannequin, [[36, 7], [48, 9], [42, 15], [55, 13], [33, 13], [58, 6]]); E(makeDrummer, [[52, 17]]); },
  solid: c => c === '5' ? true : undefined, sight: c => c === '5' ? false : undefined,
  tile(gg, x, y, c) { if (c !== '5') return false; const X = x * TS, Y = y * TS; gg.fillStyle = (x + y) % 2 ? '#3a2a30' : '#40303a'; gg.fillRect(X, Y, TS, TS); return true; },
  onStart() { W2.c17 = RAILS17.map((R, i) => ({ ...R, items: [0, 1, 2, 3].map(k => ({ x: TC(27) + k * 9 * TS + i * 3 * TS })) })); },
  update(dt) {
    if (!W2.c17) return;
    for (const R of W2.c17) for (const it of R.items) { it.x += R.sp * dt; if (it.x > TC(61)) it.x -= 35 * TS; if (it.x < TC(26)) it.x += 35 * TS; const Y = TC(R.y) + 8;
      if (mode === 'play' && Math.abs(girl.x - it.x) < 18 && Math.abs(girl.y - Y) < 16) move(girl, Math.sign(R.sp) * 260 * dt, 0, 6); }
  },
  objs(objs) {
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === '5') objs.push({ y: (y + 1) * TS, d: () => { const X = TC(x), Y = (y + 1) * TS - 2; g.fillStyle = '#5a4a3a'; g.fillRect(X - 1, Y - 12, 2, 12); g.fillRect(X - 6, Y - 2, 12, 2); g.fillStyle = '#c8b8a0'; g.beginPath(); g.moveTo(X - 8, Y - 12); g.lineTo(X + 8, Y - 12); g.lineTo(X + 6, Y - 32); g.lineTo(X - 6, Y - 32); g.closePath(); g.fill(); g.beginPath(); g.ellipse(X, Y - 38, 6, 7, 0, 0, 7); g.fill(); g.fillStyle = ['#8a2a4a', '#2a4a8a', '#6a5a2a'][(x + y) % 3]; g.fillRect(X - 8, Y - 30, 16, 10); } });
    if (!W2.c17) return;
    for (const R of W2.c17) { objs.push({ y: TC(R.y) - 20, d: () => { g.strokeStyle = '#8a8a96'; g.lineWidth = 2; g.beginPath(); g.moveTo(26 * TS, TC(R.y) - 22); g.lineTo(62 * TS, TC(R.y) - 22); g.stroke(); } });
      for (const it of R.items) objs.push({ y: TC(R.y) + 10, d: () => { const X = it.x, Y = TC(R.y) - 22; g.strokeStyle = '#c8ccd8'; g.lineWidth = 1; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y + 6); g.stroke(); g.fillStyle = ['#a83a5a', '#3a5aa8', '#a88a3a', '#5a3a8a'][(it.x / TS | 0) % 4]; g.beginPath(); g.moveTo(X - 12, Y + 6); g.lineTo(X + 12, Y + 6); g.lineTo(X + 16 + Math.sin(time * 3) * 2, Y + 34); g.lineTo(X - 16 + Math.sin(time * 3) * 2, Y + 34); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(X - 8, Y + 8, 4, 24); } }); }
  },
});

// =============== 18面「兵舎と武器庫」後半：演習場 ===============
// 堀に架かる跳ね橋：レバーを叩くと下りて、10秒で上がる（上がるとき橋の上の者は堀に落ちる）
// 堀の東は地雷原。地雷は踏むと一拍おいて爆発する（雑魚も吹き飛ぶ）。地面の小さな鋲が目印
function lower18() { W2.br18 = 10; SFX.clank(); tone(200, 120, .6, 'sawtooth', .04); dirty = true; if (typeof reachT !== 'undefined') reachT = -1; }
const MINES18 = [[48, 5], [51, 8], [54, 4], [49, 13], [53, 11], [56, 15], [50, 17], [57, 7], [59, 12], [47, 9], [55, 18], [52, 14]];
wing2(18, {
  dx: 42, size: [107, 46],
  shift: () => [shiftPts2(CANNONS18, (p, dx) => { if (p[2] === null) p[0] += dx; })],
  carve(m) {
    room(m, 28, 2, 61, 19); fillM(m, 27, 8, 27, 10, 'Z'); for (const x of [32, 40, 50, 58]) m[2][x] = 'T';
    fillM(m, 43, 3, 44, 19, '~'); for (const [x, y] of [[32, 6], [36, 12], [32, 16], [38, 5]]) m[y][x] = 'a'; m[18][60] = 'c';
    fillM(m, 62, 10, 62, 12, '.'); room(m, 63, 8, 68, 14); m[9][64] = 'W'; fillM(m, 69, 10, 69, 12, '.');
  },
  bench: [64, 9, 65.5, 10.6], loot: { '60,18': 'card' },
  spawn(E) { E(makePikesquad, [[34, 9], [52, 15]]); E(makeCannoncart, [[57, 10], [38, 16]]); },
  solid: (c, x, y) => c === '~' ? !(W2.br18 > 0 && y >= 10 && y <= 12) : undefined, sight: c => c === '~' ? false : undefined,
  tile(gg, x, y, c) { if (c !== '~') return false; const X = x * TS, Y = y * TS; gg.fillStyle = '#1a2a34'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#24404e'; gg.fillRect(X + 2, Y + 4, TS - 4, TS - 4); return true; },
  interact(L) { if (!(W2.br18 > 0)) for (const lx of [41, 46]) if (Math.hypot(girl.x - TC(lx), girl.y - TC(9) - 26) < 50) L.push({ p: [TC(lx), TC(9) + 22], act: lower18 }); },
  under() { drawMoat18(); },
  onStart() { W2.br18 = 0; W2.ang18 = 0; W2.mine18 = MINES18.map(p => ({ p, t: 0, gone: 0 })); }, onRespawn() { W2.br18 = 0; W2.ang18 = 0; if (W2.mine18) for (const q of W2.mine18) { q.t = 0; q.gone = 0; } },
  update(dt) {
    if (!W2.mine18) return; const was = W2.br18 > 0; W2.br18 = Math.max(0, W2.br18 - dt); W2.ang18 = W2.ang18 || 0; W2.ang18 += ((W2.br18 > 0 ? 1 : 0) - W2.ang18 > 0 ? 1 : -1) * Math.min(Math.abs((W2.br18 > 0 ? 1 : 0) - W2.ang18), dt / .7);
    if (was && !(W2.br18 > 0)) { SFX.clank(); dirty = true; if (typeof reachT !== 'undefined') reachT = -1; const onB = e => { const tx = e.x / TS | 0, ty = (e.y - 4) / TS | 0; return (tx === 43 || tx === 44) && ty >= 10 && ty <= 12; };
      if (mode === 'play' && onB(girl)) { for (let k = 0; k < 14; k++) parts.push({ x: girl.x, y: girl.y - 4, vx: (Math.random() - .5) * 120, vy: -60 - Math.random() * 60, life: .6, col: k % 2 ? '#7ab0c8' : '#d8eef8', g: 220 }); tone(500, 60, .9, 'sine', .06); SFX.hurt(); girl.inv = 0; girl.hp = 0; mode = 'fall'; fade = 0; } /* 橋が上がって足場が消えたら堀に落ちて即死 */ for (const e of enemies) if (e.hp > 0 && !isBig(e) && onB(e)) _damage(e, e.maxHp * 9, e.x, e.y, 'heavy'); }
    if (mode === 'play' && !(W2.br18 > 0) && (hitBy2(TC(41), TC(9), 50) || hitBy2(TC(46), TC(9), 50))) lower18();
    for (const q of W2.mine18) { if (q.gone) continue; const [x, y] = q.p; const on = e => onTile2(e, x, y);
      if (!q.t && ((mode === 'play' && on(girl)) || enemies.some(e => e.hp > 0 && !isBig(e) && on(e)))) { q.t = .45; tone(1800, 1800, .1, 'square', .04); }
      if (q.t) { q.t -= dt; if (q.t <= 0) { q.gone = 1; explodeAt(TC(x), TC(y), 56, 0, { quiet: false }); if (mode === 'play' && Math.hypot(girl.x - TC(x), girl.y - TC(y)) < 56) hurtGirl(2, TC(x), TC(y)); for (const e of enemies) if (e.hp > 0 && Math.hypot(e.x - TC(x), e.y - TC(y)) < 56) _damage(e, isBig(e) ? e.maxHp * .02 : e.maxHp * 2, TC(x), TC(y), 'heavy'); } } }
  },
  objs(objs) {
    if (!W2.mine18) return; const down = W2.br18 > 0;
    drawBridge18(objs);
    for (const [lx] of [[41], [46]]) objs.push({ y: TC(9) + 8, d: () => { const X = TC(lx), Y = TC(9); g.fillStyle = '#3a3a46'; g.fillRect(X - 6, Y - 2, 12, 12); g.save(); g.translate(X, Y); g.rotate(down ? .7 : -.7); g.fillStyle = '#8a8a96'; g.fillRect(-2, -16, 4, 16); g.fillStyle = '#c83a2a'; g.beginPath(); g.arc(0, -17, 4, 0, 7); g.fill(); g.restore(); } });
    for (const q of W2.mine18) if (!q.gone) { const [x, y] = q.p; objs.push({ y: TC(y), d: () => { const X = TC(x), Y = TC(y) + 6; g.fillStyle = '#3a3a2a'; g.beginPath(); g.ellipse(X, Y, 7, 3, 0, 0, 7); g.fill(); g.fillStyle = q.t ? ((time * 16 | 0) % 2 ? '#ff5a3a' : '#ffd166') : '#6a6a5a'; g.fillRect(X - 1, Y - 2, 2, 2); } }); }
  },
});

// =============== 19面「兄弟子の研究室」後半：暴走実験室 ===============
// 発電機が3台。叩くと回り出し、22秒動く。3台が同時に動くと、奥の扉が開く（一度開けば開いたまま）
// 発電機が動き出すと、床の配線に電気の線が走り（踏むと痛い）、近くの水槽が次々に割れて試作品が出てくる
const GENS19 = [[31, 5], [48, 19], [57, 6]], DOOR19 = [[62, 11], [62, 12], [62, 13]];
wing2(19, {
  dx: 44, size: [109, 46],
  shift: () => { const oc = JSON.parse(JSON.stringify(COILS19)), ob = JSON.parse(JSON.stringify(BELTS19)); return [{ restore() { COILS19.splice(0, 9, ...JSON.parse(JSON.stringify(oc))); BELTS19.splice(0, 9, ...JSON.parse(JSON.stringify(ob))); },
    apply(dx) { for (const pr of COILS19) for (const p of pr) if (p[1] <= 22) p[0] += dx; for (const B of BELTS19) if (B[1] <= 22) { B[0] += dx; B[2] += dx; } } }]; },
  carve(m) {
    room(m, 26, 2, 61, 22); fillM(m, 25, 8, 25, 10, 'Z'); for (const x of [32, 40, 48, 56]) m[2][x] = 'T';
    for (const [x, y] of GENS19) m[y][x] = '6'; for (const [x, y] of [[36, 10], [44, 6], [52, 14], [40, 17], [56, 10], [33, 15]]) m[y][x] = 'V';
    for (const [x, y] of DOOR19) m[y][x] = '!'; m[21][60] = 'c'; m[3][27] = 'o';
    room(m, 63, 9, 68, 15); m[10][64] = 'W'; fillM(m, 69, 11, 69, 13, '.');
  },
  bench: [64, 10, 65.5, 11.6], loot: { '60,21': 'card' },
  spawn(E) { E(makeChimera, [[38, 6], [50, 11], [30, 18]]); E(makeProtodrone, [[44, 14], [55, 18]]); E(makeSentry, [[59, 3]]); },
  solid: c => c === '6' ? true : c === '!' ? !W2.open19 : undefined, sight: c => c === '6' ? false : c === '!' ? !W2.open19 : undefined,
  tile(gg, x, y, c) { if (c !== '6' && c !== '!') return false; const X = x * TS, Y = y * TS; gg.fillStyle = (x + y) % 2 ? '#2e3236' : '#32363a'; gg.fillRect(X, Y, TS, TS); return true; },
  onStart() { W2.gen19 = GENS19.map(() => 0); W2.open19 = false; W2.zap19 = 0; }, onRespawn() { W2.gen19 = GENS19.map(() => 0); },
  update(dt) {
    if (!W2.gen19) return; W2.gen19 = W2.gen19.map(v => Math.max(0, v - dt));
    if (mode === 'play') GENS19.forEach(([x, y], i) => { if (W2.gen19[i] > 0) return; if (hitBy2(TC(x), TC(y) - 10, 46)) startGen19(i); });
    if (!W2.open19 && W2.gen19.every(v => v > 0)) { W2.open19 = true; dirty = true; if (typeof reachT !== 'undefined') reachT = -1; SFX.gate(); shake = 6; tone(400, 1600, 1, 'sawtooth', .05); }
    // 配線の電気：動いている発電機から扉へ、2秒ごとに線が走る
    W2.zap19 -= dt; if (W2.zap19 <= 0 && mode === 'play' && girl.x > 26 * TS && girl.x < 62 * TS) { W2.zap19 = 2; GENS19.forEach(([x, y], i) => { if (W2.gen19[i] > 0) { const a = Math.atan2(TC(12) - TC(y), TC(62) - TC(x)); lineShot(TC(x), TC(y) - 10, a, Math.hypot(TC(62) - TC(x), TC(12) - TC(y)), .8, 1); } }); }
  },
  interact(L) { if (W2.gen19) GENS19.forEach(([x, y], i) => { if (!(W2.gen19[i] > 0) && Math.hypot(girl.x - TC(x), girl.y - TC(y) - 26) < 50) L.push({ p: [TC(x), TC(y) + 22], act: () => startGen19(i) }); }); },
  objs(objs) {
    if (!W2.gen19) return;
    GENS19.forEach(([x, y], i) => { const on = W2.gen19[i] > 0; objs.push({ y: (y + 1) * TS, d: () => { const X = TC(x), Y = TC(y); g.fillStyle = '#3a3a46'; g.fillRect(X - 14, Y - 14, 28, 26); g.fillStyle = '#5a5a66'; g.fillRect(X - 14, Y - 14, 28, 4);
      g.save(); g.translate(X, Y - 2); g.rotate(on ? time * 12 : 0); g.strokeStyle = '#c8a050'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.stroke(); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -9); g.stroke(); } g.restore();
      g.fillStyle = on ? '#fff06a' : '#4a4a3a'; g.beginPath(); g.arc(X, Y - 20, 4, 0, 7); g.fill(); if (on) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(X - 12, Y + 14, 24, 4); g.fillStyle = '#fff06a'; g.fillRect(X - 12, Y + 14, 24 * W2.gen19[i] / 22, 4); if (Math.random() < .3) sparks(X, Y - 20, '#fff06a', 1); } } }); });
    if (!W2.open19) for (const [x, y] of DOOR19) objs.push({ y: (y + 1) * TS, d: () => { const X = x * TS, Y = y * TS; g.fillStyle = '#3a3a46'; g.fillRect(X, Y - 20, TS, TS + 20); g.fillStyle = '#5a5a66'; for (let k = 0; k < 4; k++) g.fillRect(X + 2, Y - 18 + k * 12, TS - 4, 3); const n = W2.gen19.filter(v => v > 0).length; for (let k = 0; k < 3; k++) { g.fillStyle = k < n ? '#fff06a' : '#2a2a20'; g.fillRect(X + 6 + k * 7, Y - 14, 5, 5); } } });
  },
  lights(L) { if (W2.gen19) GENS19.forEach(([x, y], i) => { if (W2.gen19[i] > 0) L.push({ x: TC(x), y: TC(y), r: 70 }); }); },
});
function startGen19(i) { W2.gen19[i] = 22; SFX.clank(); tone(200, 800, .8, 'sawtooth', .05); const [gx, gy] = GENS19[i];
  // 近くの水槽が次々に割れる
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === 'V' && Math.hypot(x - gx, y - gy) < 10 && x > 25 && x < 62) { const X = x, Y = y; later(.6 + Math.random() * 2.5, () => { if (MAP[Y][X] === 'V') { S19.vats[X + ',' + Y] = 2; hitVat19(X, Y); } }); } }

// ---- 18面の跳ね橋：東の岸に蝶番。下りると板張りの橋、上がると東の岸に立つ。鎖は門柱の滑車から ----
function drawMoat18() { // 堀の水：ゆっくり流れるさざ波と、石の縁
  const X = 43 * TS, W = 2 * TS;
  for (let y = 3; y <= 19; y++) { const Y = y * TS;
    g.strokeStyle = 'rgba(160,210,230,.18)'; g.lineWidth = 1; for (let k = 0; k < 2; k++) { const yy = Y + ((time * 14 + k * 16 + y * 7) % TS); g.beginPath(); g.moveTo(X + 6 + k * 20, yy); g.quadraticCurveTo(X + 14 + k * 20, yy - 3, X + 22 + k * 20, yy); g.stroke(); }
    g.fillStyle = '#4a4a52'; g.fillRect(X - 3, Y, 3, TS); g.fillRect(X + W, Y, 3, TS); g.fillStyle = '#5e5e68'; g.fillRect(X - 3, Y + (y % 2 ? 0 : 16), 3, 2); g.fillRect(X + W, Y + (y % 2 ? 8 : 24), 3, 2); }
}
function deck18(L) { // 蝶番を原点に、西へ -L..0、北→南 0..H の板の面（呼ぶ側で傾きをかける）
  const H = 3 * TS - 4, x = -L, y = 2;
  const n = Math.max(1, Math.round(L / 9)), bw = L / n;
  for (let k = 0; k < n; k++) { const bx = x + k * bw, sh = ((k * 37) % 5) * 5; g.fillStyle = `rgb(${112 + sh},${78 + sh * .7},${44 + sh * .4})`; g.fillRect(bx, y, bw - 1, H);
    g.fillStyle = 'rgba(60,38,20,.35)'; g.fillRect(bx + bw * .3, y + 6 + (k * 13) % 20, 1, 16); g.fillRect(bx + bw * .65, y + 30 + (k * 7) % 30, 1, 20);
    g.fillStyle = 'rgba(255,230,180,.12)'; g.fillRect(bx, y, 1, H); g.fillStyle = 'rgba(30,18,10,.7)'; g.fillRect(bx + bw - 1, y, 1, H); }
  g.fillStyle = '#4a3220'; g.fillRect(x - 1, y - 3, L + 2, 5); g.fillRect(x - 1, y + H - 2, L + 2, 5);
  for (const fx of [.08, .5, .92]) { const bx = x + L * fx - 3; g.fillStyle = '#3a3a44'; g.fillRect(bx, y - 3, 6, H + 6); g.fillStyle = '#8a8a96'; g.fillRect(bx + 2, y + 4, 2, 2); g.fillRect(bx + 2, y + H / 2, 2, 2); g.fillRect(bx + 2, y + H - 6, 2, 2); }
  g.fillStyle = '#5a5a66'; g.fillRect(x - 2, y - 3, 4, H + 6);
}
function drawBridge18(objs) {
  const X = 43 * TS, Y = 10 * TS, a = W2.ang18 || 0, hx = X + 2 * TS + 6, full = 2 * TS + 12, warn = W2.br18 > 0 && W2.br18 < 2.5 && (time * 8 | 0) % 2;
  const th = (1 - Math.max(a, .24)) * Math.PI / 2, L = full * Math.cos(th), lift = full * Math.sin(th) * .8;
  const posts = [[hx + 8, Y - 2], [hx + 8, Y + 3 * TS + 2]];
  // 床に描く（下りている間）：少女や敵より下
  objs.push({ y: a > .55 ? -1e5 : Y + 3 * TS - 1, d: () => {
    const Yb = Y + 3 * TS - 2, H = 3 * TS - 4;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(hx - L, Y + 6, L, H); // 水面の影
    // 南の側面（板の厚み）：蝶番は地面、先は持ち上がる
    if (lift > 1) { g.fillStyle = '#3a2618'; g.beginPath(); g.moveTo(hx, Yb + 2); g.lineTo(hx - L, Yb + 2 - lift); g.lineTo(hx - L, Yb + 9 - lift); g.lineTo(hx, Yb + 9); g.closePath(); g.fill(); }
    g.save(); g.transform(1, lift / Math.max(L, 1), 0, 1, hx, Y); deck18(L); if (lift > 1) { g.fillStyle = `rgba(0,0,0,${.18 * (1 - a)})`; g.fillRect(-L, 0, L, H + 4); } g.restore();
    if (warn && a > .9) { g.fillStyle = 'rgba(255,90,60,.35)'; g.fillRect(X, Y, 2 * TS, 3 * TS); }
    // 鎖：門柱の上の滑車から、板の西の端へ。下りている間はたるむ
    const tipY = k => Y + 2 + k * H - lift, tx = hx - L + 2;
    for (const [px, py] of posts) { const north = py < Y + TS, ey = tipY(north ? 0 : 1), sx = px, sy = py - 34, my = Math.max(sy, ey) + 14 * a;
      g.strokeStyle = '#2a2a30'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + tx) / 2, my, tx, ey); g.stroke();
      g.strokeStyle = '#8a8a96'; g.lineWidth = 1.5; g.setLineDash([3, 2]); g.lineDashOffset = -a * 40; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + tx) / 2, my, tx, ey); g.stroke(); g.setLineDash([]); }
  } });
  // 門柱：石の柱と滑車（ふつうの高さで並べる）
  for (const [px, py] of posts) objs.push({ y: py + 6, d: () => { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(px, py + 6, 10, 4, 0, 0, 7); g.fill(); g.fillStyle = '#5a5a64'; g.fillRect(px - 8, py - 36, 16, 42); g.fillStyle = '#6e6e7a'; g.fillRect(px - 8, py - 36, 16, 4); g.fillStyle = '#44444e'; for (let k = 0; k < 3; k++) g.fillRect(px - 8, py - 24 + k * 10, 16, 1);
    g.fillStyle = '#3a3a44'; g.beginPath(); g.arc(px, py - 36, 6, 0, 7); g.fill(); g.strokeStyle = '#8a8a96'; g.lineWidth = 1; g.beginPath(); g.arc(px, py - 36, 6, time * (W2.br18 > 0 !== (a > .99) ? 6 : 0), time * (W2.br18 > 0 !== (a > .99) ? 6 : 0) + 4); g.stroke(); } });
}
