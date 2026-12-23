// 夜明けの城 — ステージ13「書庫」
// 天井まで届く本棚の迷路。棚はカラクリで動き、決まった拍子で左右へすべって道を変える。床にはこぼれたインク。
// 仕掛け：
//   動く本棚 … 6秒ごとに左右へ3マスすべる（1秒前に棚が揺れて、ほこりが落ちる）。すべった先にいる者は押し出される
//   インクだまり … 踏むと足が遅くなる。インクの怪が通った跡にもできる（しばらくで乾く）
// 中ボス：辞書の巨人（本を積み上げた巨人。本を投げる・ページの刃。叩きつけたあとは背の留め金が外れて弱い）
// ボス：司書の機械フクロウ（暗がりを飛び回り、本棚の上にとまって呪文を唱える。
//        部屋の両端のハンドルで棚を動かすと、とまっていた棚ごと落ちて目を回す）
'use strict';
const S13 = { shelf: {}, ink: null, owlPerch: null, lever: {}, shiftT: {} };
// 動く棚：y の列の区間 [x0, x1] が、6秒ごとに dx マスずれる（A ↔ B）
const SHELF13 = [
  { id: 'h1', y: 31, segs: [[18, 23], [27, 32], [36, 41]], dx: 3, ph: 0, T: 6 },
  { id: 'h2', y: 35, segs: [[21, 26], [30, 35], [39, 44]], dx: -3, ph: 2, T: 6 },
  { id: 'h3', y: 39, segs: [[18, 23], [27, 32], [36, 41]], dx: 3, ph: 4, T: 6 },
  { id: 'a1', y: 7, segs: [[31, 36], [41, 46], [51, 56]], dx: 3, ph: 1, T: 8, arena: 1 },
  { id: 'a2', y: 12, segs: [[34, 39], [44, 49], [54, 58]], dx: -3, ph: 3, T: 8, arena: 1 },
  { id: 'a3', y: 17, segs: [[31, 36], [41, 46], [51, 56]], dx: 3, ph: 5, T: 8, arena: 1 },
];
const ARENA13 = [28, 2, 61, 22], LEVERS13 = [[30, 2, ['a1', 'a2', 'a3']], [59, 2, ['a1', 'a2', 'a3']]];
function build13() {
  const m = blankMap(64, 46);
  // 南東の入口
  room(m, 49, 34, 61, 44); m[35][50] = 'W'; for (const x of [53, 58]) m[34][x] = 'T'; for (const [x, y] of [[60, 43], [61, 43], [61, 42]]) m[y][x] = 'k';
  // 閲覧の大広間：動く棚の列
  room(m, 17, 28, 46, 44); for (const x of [20, 28, 36, 44]) m[28][x] = 'T';
  for (const [x0, y0, x1, y1] of [[24, 42, 28, 44], [34, 29, 38, 30], [43, 41, 46, 44]]) fillM(m, x0, y0, x1, y1, 'i');
  // 西の書架（動かない棚が縦に並ぶ）
  room(m, 2, 20, 14, 44); for (const x of [5, 8, 11]) for (let y = 22; y <= 42; y++) if (y % 7 !== (x % 3) + 2) m[y][x] = '8';
  fillM(m, 3, 30, 4, 34, 'i'); fillM(m, 12, 38, 14, 40, 'i'); m[43][3] = 'h';
  // 北西の禁書庫（中ボス）
  room(m, 2, 2, 24, 17); for (const x of [6, 12, 18]) m[2][x] = 'T'; for (let x = 3; x <= 23; x++) if (x % 6) { m[3][x] = '8'; } for (const y of [7, 12]) for (const x of [4, 5, 20, 21]) m[y][x] = '8';
  // 中ボスを倒すと開く扉 → 大閲覧室（ボス）
  fillM(m, 25, 8, 26, 11, '.'); fillM(m, 27, 8, 27, 11, 'Z');
  room(m, 28, 2, 61, 22); for (const x of [36, 44, 52]) m[2][x] = 'T'; fillM(m, 29, 20, 31, 22, 'i'); fillM(m, 58, 20, 61, 22, 'i');
  // 通り道（部屋を描いたあと）
  fillM(m, 47, 38, 48, 40, '.'); fillM(m, 15, 33, 16, 35, '.'); fillM(m, 7, 18, 8, 20, '.');
  for (const [x, y] of [[61, 35], [3, 21], [23, 16], [45, 29], [14, 26]]) m[y][x] = 'c';
  for (const [x, y] of [[49, 43], [17, 43], [2, 16], [24, 5], [9, 43]]) m[y][x] = 'o';
  return m;
}
// 棚を今の位置に置き直す（すべる）
function placeShelf13(sh, k) {
  for (const [a, b] of sh.segs) for (let x = a; x <= b; x++) for (const o of [0, sh.dx]) { const xx = x + o; if (MAP[sh.y][xx] === '8') MAP[sh.y][xx] = '.'; }
  for (const [a, b] of sh.segs) for (let x = a; x <= b; x++) { const xx = x + (k ? sh.dx : 0); MAP[sh.y][xx] = '8'; }
  S13.shelf[sh.id] = k; dirty = true; if (typeof reachT !== 'undefined') reachT = -1;
  // 棚の入った所にいた者は押し出す
  const pushOut = e => { const tx = e.x / TS | 0, ty = (e.y - 4) / TS | 0; if (at(tx, ty) !== '8') return; for (const dy of [1, -1, 2, -2]) if (!solidAt(tx, ty + dy)) { e.y = TC(ty + dy) + 6; return true; } };
  if (pushOut(girl) && !(girl.inv > 0)) { hurtGirl(1, girl.x, sh.y * TS); }
  for (const n of enemies) if (n.hp > 0) pushOut(n);
  // フクロウがその棚にとまっていたら、落ちて目を回す
  const o = enemies.find(e => e.kind === 'owl' && e.hp > 0 && e.perch && e.perch.id === sh.id); if (o) { o.st = 'fall'; o.t = 0; o.perch = null; SFX.slam(); }
  /* 棚がすべる音：木のきしみと、揺れた本のかさかさ（重い低音にしない） */ sndAt(TC((sh.segs[0][0] + sh.segs[sh.segs.length - 1][1]) / 2), TC(sh.y), () => { noise(.3, .014, 2600); noise(.12, .01, 4000, .22); tone(760, 700, .05, 'triangle', .008, .3); }, 190, 330);
}
const shelfPhase13 = sh => { const t = (time + sh.ph) % (sh.T * 2); return t < sh.T ? 0 : 1; };
const shelfWarn13 = sh => { const t = (time + sh.ph) % sh.T; return t > sh.T - 1; };
const s13solid = c => c === '8' ? true : c === 'i' ? false : undefined;
const s13sight = c => c === '8' ? true : c === 'i' ? false : undefined;
function s13tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  const floor = () => { gg.fillStyle = (x + y) % 2 ? '#3a2a22' : '#40302a'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(0,0,0,.2)'; gg.fillRect(X, Y + TS - 3, TS, 3); gg.fillStyle = 'rgba(255,220,160,.04)'; gg.fillRect(X, Y, TS, 3); if ((x * 7 + y * 13) % 11 === 0) { gg.fillStyle = 'rgba(0,0,0,.12)'; gg.fillRect(X + 3, Y + 14, TS - 6, 2); } };
  if (c === '.' || c === 'i') { floor(); return true; }
  if (c === '8') { floor(); // 本棚：上は暗い天板、前に色とりどりの背表紙
    gg.fillStyle = '#2a1810'; gg.fillRect(X, Y - 14, TS, TS + 14); gg.fillStyle = '#4a2e1c'; gg.fillRect(X, Y - 14, TS, 4);
    for (let r = 0; r < 2; r++) { let bx = X + 2; let q = x * 5 + y * 3 + r * 7; while (bx < X + TS - 3) { const w = 3 + (q % 3), h = 10 + (q % 4); gg.fillStyle = ['#8a2a2a', '#2a5a3a', '#2a3a6a', '#8a6a2a', '#5a2a5a', '#6a4a2a'][q % 6]; gg.fillRect(bx, Y - 8 + r * 15 + (14 - h), w, h); gg.fillStyle = 'rgba(255,220,150,.35)'; gg.fillRect(bx, Y - 8 + r * 15 + (14 - h) + 2, w, 1); bx += w + 1; q = (q * 7 + 3) % 97; } gg.fillStyle = '#3a2416'; gg.fillRect(X, Y + 6 + r * 15, TS, 2); }
    return true; }
  return false;
}
// ---- インクだまり（床の上に重ねて描く） ----
const inkAt = (x, y) => S13.ink && S13.ink[y] && S13.ink[y][x] > 0;
function initInk13() { S13.ink = MAP.map(r => r.map(c => c === 'i' ? 1e9 : 0)); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === 'i') MAP[y][x] = '.'; }
function addInk13(px, py, R, life = 10) { const tx = px / TS | 0, ty = py / TS | 0; for (let y = ty - R; y <= ty + R; y++) for (let x = tx - R; x <= tx + R; x++) if (S13.ink[y] && x >= 0 && x < MW && Math.hypot(x - tx, y - ty) <= R + .3 && !solidAt(x, y)) S13.ink[y][x] = Math.max(S13.ink[y][x], life); }
function drawInk13(ox, oy) {
  if (!S13.ink) return; const x0 = Math.max(0, ox / TS | 0), y0 = Math.max(0, oy / TS | 0), x1 = Math.min(MW - 1, (ox + VW) / TS | 0), y1 = Math.min(MH - 1, (oy + VH) / TS | 0);
  const on = (x, y) => S13.ink[y] && S13.ink[y][x] > 0 && !solidAt(x, y), hsh = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5; return v - Math.floor(v); };
  // 1) 墨のかたまり：つながったマスは一つの水たまりに。ふちは不規則な丸の重なり
  for (let pass = 0; pass < 2; pass++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!on(x, y)) continue; const v = S13.ink[y][x], a = Math.min(1, v / 2), X = x * TS, Y = y * TS;
    g.fillStyle = pass ? `rgba(8,6,18,${.9 * a})` : `rgba(70,56,120,${.45 * a})`; const grow = pass ? 0 : 3;
    g.beginPath(); for (let k = 0; k < 5; k++) { const cx = X + 6 + hsh(x, y, k) * 20, cy = Y + 8 + hsh(x, y, k + 9) * 18, r = 6 + hsh(x, y, k + 20) * 6 + grow; g.moveTo(cx + r, cy); g.ellipse(cx, cy, r, r * .78, 0, 0, 7); }
    g.fill(); g.beginPath(); if (on(x + 1, y)) g.ellipse(X + TS, Y + 17, 15 + grow, 9 + grow, 0, 0, 7); if (on(x + 1, y) && on(x, y + 1) && on(x + 1, y + 1)) { /* 四マスの角の穴をふさぐ */ g.moveTo(X + TS + 17, Y + TS); g.ellipse(X + TS, Y + TS, 17, 17, 0, 0, 7); } if (on(x, y + 1)) { g.moveTo(X + 27 + grow, Y + TS + 1); g.ellipse(X + 16, Y + TS + 1, 11 + grow, 14 + grow, 0, 0, 7); } g.fill();
    if (pass && !on(x + 1, y) && !on(x - 1, y) && !on(x, y + 1)) { // ふちのしずく
      for (let k = 0; k < 4; k++) { const ang = hsh(x, y, k + 40) * 6.28, rr = 17 + hsh(x, y, k + 50) * 6; g.beginPath(); g.arc(X + 16 + Math.cos(ang) * rr, Y + 18 + Math.sin(ang) * rr * .7, 1 + hsh(x, y, k + 60) * 2, 0, 7); g.fill(); } } }
  // 2) 照り：上からの光の筋と、ゆらぐ小さなつや
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!on(x, y)) continue; const a = Math.min(1, S13.ink[y][x] / 2), X = x * TS, Y = y * TS, s1 = hsh(x, y, 70);
    if (s1 < .7) { g.strokeStyle = `rgba(190,180,255,${.5 * a})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(X + 10 + s1 * 14, Y + 12 + hsh(x, y, 71) * 8, 5 + s1 * 4, 2, -.3, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    if (hsh(x, y, 72) < .6) { g.fillStyle = `rgba(240,235,255,${(.6 + .3 * Math.sin(time * 2 + x + y)) * a})`; g.fillRect(X + 8 + hsh(x, y, 73) * 16 | 0, Y + 10 + hsh(x, y, 74) * 12 | 0, 3, 1); g.fillRect(X + 9 + hsh(x, y, 73) * 16 | 0, Y + 11 + hsh(x, y, 74) * 12 | 0, 1, 1); }
    if (S13.ink[y][x] < 1.5) { g.fillStyle = `rgba(60,50,40,${.25 * (1 - a)})`; g.fillRect(X + 4, Y + 6, 24, 20); } }
}

// ================= 雑魚：本の虫 =================
// 本の間から顔を出す大きな虫。紙きれを扇に吐いて、また潜る（潜っている間は叩けない）
window.makeBookworm = (x, y) => mk('bookworm', x, y, 36, { up: 0, st: 'under' });
FOES.bookworm = {
  kb: 40, fade: 1, hit: n => ({ x: n.x, y: n.y - 14, r: 11 }),
  armor: n => n.up < .5 ? { mul: 0, armored: true } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.cd -= dt; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'under') { n.up = Math.max(0, n.up - dt * 3); if (d > 50) move(n, dx / d * 55 * dt, dy / d * 55 * dt, 8); if (n.cd <= 0 && d < 220) { n.st = 'rise'; n.t = 0; } }
    else if (n.st === 'rise') { n.up = Math.min(1, n.t / .4); if (n.t > .6) { n.st = 'spit'; n.t = 0; n.did = 0; } }
    else if (n.st === 'spit') { if (!n.did) { n.did = 1; const a = Math.atan2(girl.y - 16 - (n.y - 20), girl.x - n.x); for (let k = -2; k <= 2; k++) fshot(n.x, n.y - 20, Math.cos(a + k * .2) * 150, Math.sin(a + k * .2) * 150, { col: '#efe6d2', r: 4, paper: 1 }); tone(900, 400, .15, 'triangle', .03); } if (n.t > .9) { n.st = 'under'; n.cd = 2.2 + Math.random(); } }
  },
  draw(n) {
    const x = n.x, y = n.y, up = n.up || 0, dead = n.hp <= 0;
    g.fillStyle = 'rgba(40,30,20,.6)'; g.beginPath(); g.ellipse(x, y, 13, 5, 0, 0, 7); g.fill(); for (let k = 0; k < 3; k++) { g.fillStyle = ['#8a2a2a', '#2a5a3a', '#2a3a6a'][k]; g.fillRect(x - 10 + k * 7, y - 4, 6, 4); }
    if (dead || up < .05) { if (!dead && Math.random() < .1) parts.push({ x: x + (Math.random() - .5) * 16, y: y - 3, vx: 0, vy: -10, life: .4, col: 'rgba(200,180,140,.6)', g: 0 }); return; }
    flashDraw(() => { const h = 26 * up, sway = Math.sin(time * 4) * 3;
      for (let k = 0; k < 5; k++) { const f = k / 4; g.fillStyle = k % 2 ? '#c8b080' : '#b89a68'; g.beginPath(); g.arc(x + sway * f, y - 4 - h * f, 7 - k * .4, 0, 7); g.fill(); }
      g.fillStyle = '#efe6d2'; g.beginPath(); g.arc(x + sway, y - 8 - h, 7, 0, 7); g.fill(); g.fillStyle = '#2a2230'; g.fillRect(x + sway - 4 + n.face * 2, y - 10 - h, 2, 3); g.fillRect(x + sway + 1 + n.face * 2, y - 10 - h, 2, 3);
      g.fillStyle = '#3a2a1a'; g.fillRect(x + sway - 6, y - 16 - h, 12, 2); g.fillRect(x + sway - 4, y - 16 - h, 1, -3); g.strokeStyle = '#c8a050'; g.lineWidth = 1; g.strokeRect(x + sway - 6.5, y - 12.5 - h, 5, 4); g.strokeRect(x + sway + 1.5, y - 12.5 - h, 5, 4); }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 6, 14); cardDrop(n, .08); for (let k = 0; k < 10; k++) parts.push({ x: n.x, y: n.y - 14, vx: (Math.random() - .5) * 60, vy: -Math.random() * 60, life: .8, col: '#efe6d2', g: 40 }); },
};
// ================= 雑魚：飛ぶ本 =================
window.makeFlybook = (x, y) => mk('flybook', x, y, 22, { ph: Math.random() * 6, col: ['#8a2a2a', '#2a5a3a', '#2a3a6a', '#5a2a5a'][Math.random() * 4 | 0] });
FOES.flybook = {
  kb: 120, fade: 1, hit: n => ({ x: n.x, y: n.y - 26, r: 10 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.ph += dt * (n.st === 'dive' ? 22 : 10);
    if (n.st === 'idle') { if (seesGirl(n, 230)) { n.st = 'circle'; n.cd = 1; } return; }
    if (n.st === 'circle') { const a = n.ph * .15 + n.x * .01, tx = girl.x + Math.cos(a) * 90, ty = girl.y + Math.sin(a) * 60; n.x += (tx - n.x) * Math.min(1, dt * 1.6); n.y += (ty - n.y) * Math.min(1, dt * 1.6); n.cd -= dt; if (n.cd <= 0) { n.st = 'dive'; n.t = 0; n.dd = [dx / d, dy / d]; } }
    else if (n.st === 'dive') { n.x += n.dd[0] * 240 * dt; n.y += n.dd[1] * 240 * dt; if (d < 16) hurtGirl(1, n.x, n.y); if (n.t > .55) { n.st = 'circle'; n.cd = 1.6 + Math.random(); } }
  },
  draw(n) { const x = n.x, y = n.y - 26 + Math.sin(n.ph * .5) * 3, dead = n.hp <= 0, fl = Math.abs(Math.sin(n.ph)); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(n.x, n.y, 8, 3, 0, 0, 7); g.fill();
    flashDraw(() => { if (dead) { g.fillStyle = n.col; g.fillRect(n.x - 8, n.y - 4, 16, 4); return; }
      for (const s2 of [-1, 1]) { g.fillStyle = n.col; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + s2 * 12, y + 6 - fl * 10); g.lineTo(x + s2 * 12, y - 6 - fl * 10); g.lineTo(x, y - 6); g.closePath(); g.fill(); g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + s2 * 10, y + 4 - fl * 8); g.lineTo(x + s2 * 10, y - 4 - fl * 8); g.lineTo(x, y - 4); g.closePath(); g.fill(); }
      g.fillStyle = '#ff5a4a'; g.fillRect(x - 3, y - 2, 2, 2); g.fillRect(x + 1, y - 2, 2, 2); g.fillStyle = '#c8a050'; g.fillRect(x - 1, y - 7, 2, 14); }, n.flash > 0); },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 3, 10); cardDrop(n, .05); for (let k = 0; k < 6; k++) parts.push({ x: n.x, y: n.y - 26, vx: (Math.random() - .5) * 60, vy: -Math.random() * 40, life: .8, col: '#efe6d2', g: 40 }); },
};
// ================= 雑魚：インクの怪 =================
// ぴょんぴょん跳ねるインクの塊。通った跡がインクだまりになる。倒すと小さな二つに分かれる
window.makeInkblob = (x, y, small) => mk('inkblob', x, y, small ? 12 : 30, { small: !!small, hop: Math.random() });
FOES.inkblob = {
  kb: 60, fade: 1, hit: n => ({ x: n.x, y: n.y - (n.small ? 6 : 10), r: n.small ? 7 : 11 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.hop += dt * (n.small ? 4 : 3); if (n.st === 'idle') { if (seesGirl(n, 230)) n.st = 'walk'; return; }
    const air = Math.sin(n.hop * Math.PI) > 0; if (air) move(n, dx / d * (n.small ? 90 : 70) * dt, dy / d * (n.small ? 90 : 70) * dt, 7); else if (Math.random() < dt * 3) addInk13(n.x, n.y - 4, 0, 6);
    if (d < (n.small ? 14 : 20) && n.cd <= 0) { hurtGirl(1, n.x, n.y); n.cd = 1; } n.cd -= dt;
  },
  draw(n) { const x = n.x, h = Math.max(0, Math.sin(n.hop * Math.PI)) * (n.small ? 8 : 12), y = n.y - h, s = n.small ? .6 : 1, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(n.x, n.y, 10 * s, 3 * s, 0, 0, 7); g.fill(); if (dead) return;
    flashDraw(() => { const sq = h < 2 ? 1.25 : .9; g.fillStyle = '#1a1430'; g.beginPath(); g.ellipse(x, y - 8 * s, 11 * s * sq, 9 * s / sq, 0, 0, 7); g.fill(); g.fillStyle = '#3a3070'; g.beginPath(); g.ellipse(x - 3 * s, y - 11 * s, 4 * s, 3 * s, 0, 0, 7); g.fill(); g.fillStyle = '#e8e0ff'; g.fillRect(x - 4 * s, y - 9 * s, 2, 3); g.fillRect(x + 2 * s, y - 9 * s, 2, 3); }, n.flash > 0); },
  defeat(n) { SFX.squeak(); n.st = 'dead'; addInk13(n.x, n.y - 4, n.small ? 0 : 1, 8); if (!n.small && !n.minion) for (const s2 of [-1, 1]) { const m = makeInkblob(n.x + s2 * 14, n.y, true); m.st = 'walk'; m.sc = 0; enemies.push(m); } lootMats(n, n.small ? 2 : 5, 12); if (!n.small) cardDrop(n, .07); },
};

// ================= 中ボス：辞書の巨人 =================
window.makeTome = (x, y) => mk('tome', x, y, 26000, { st: 'sleep', open: 0 });
FOES.tome = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [10, ['flybook', 'flybook']], [8, ['flybook', 'bookworm']]] },
  hit: n => ({ x: n.x, y: n.y - 40, r: 28 }),
  armor: n => n.open > 0 ? { mul: 1.9, armored: false } : { mul: .6, armored: true },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.open = Math.max(0, n.open - dt);
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'walk'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'walk') { if (d > 90) move(n, dx / d * 50 * dt, dy / d * 50 * dt, 22); if (d < 40) hurtGirl(1, n.x, n.y); n.cd -= dt;
      if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = r < .3 ? 'throw' : r < .55 ? 'pages' : r < .85 ? 'slam' : 'inkwell'; if (n.st === 'pages') { n.pa = Math.atan2(dy, dx); for (const o of p >= 2 ? [-.6, -.2, .2, .6] : [-.4, 0, .4]) lineShot(n.x, n.y - 30, n.pa + o, 300, .7, 1); } } }
    // 本を投げる：放物線で飛んで、落ちた所で開いて紙が散る
    else if (n.st === 'throw') { if (n.t > .5 && !n.did) { n.did = 1; const pts = []; for (let k = 0; k < 2 + p; k++) { const a = Math.random() * 6.28, rr = k ? 30 + Math.random() * 100 : 0; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 30, 1, 1, '#c8a878'); later(1, () => { for (const [px, py] of pts) for (let q = 0; q < 6; q++) { const a = q * 1.047; fshot(px, py - 10, Math.cos(a) * 110, Math.sin(a) * 110, { col: '#efe6d2', r: 4, paper: 1, life: 1 }); } }); } if (n.t > 1.5) { n.st = 'walk'; n.cd = p >= 3 ? .6 : 1; } }
    else if (n.st === 'pages') { if (n.t > 1.1) { n.st = 'walk'; n.cd = .8; } }
    // 叩きつける：衝撃が広がる。そのあと背の留め金が外れて、表紙が開く（弱い）
    else if (n.st === 'slam') { if (n.t > .8 && !n.did) { n.did = 1; SFX.slam(); shake = 9; rings.push({ x: n.x, y: n.y, r: 60, t: 0, dur: .3, wave: true }); if (d < 70) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, 240, 170, 1); if (p >= 2) later(.4, () => shockwave(n.x, n.y, 240, 170, 1)); n.open = 2.8; } if (n.t > 3.2) { n.st = 'walk'; n.cd = .8; } }
    // インク壺：あたりをインクだまりにする
    else if (n.st === 'inkwell') { if (n.t > .5 && !n.did) { n.did = 1; const pts = []; for (let k = 0; k < 4 + p * 2; k++) { const a = Math.random() * 6.28, rr = 40 + Math.random() * 140; pts.push([n.x + Math.cos(a) * rr, n.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 26, .9, 1, '#3a3070'); later(.9, () => { for (const [px, py] of pts) addInk13(px, py, 1, 12); }); } if (n.t > 1.4) { n.st = 'walk'; n.cd = .8; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, op = n.open > 0;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 32, 10, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { for (let k = 0; k < 8; k++) { g.fillStyle = ['#8a2a2a', '#2a5a3a', '#2a3a6a', '#8a6a2a'][k % 4]; g.fillRect(x - 36 + (k * 13) % 70, y - 8 - (k % 3) * 4, 16, 6); } return; }
      const step = n.st === 'walk' ? Math.sin(n.t * 6) * 3 : 0, lift = n.st === 'slam' && n.t < .8 ? -n.t * 14 : 0;
      // 脚：分厚い本を二冊ずつ
      for (const s2 of [-1, 1]) { g.fillStyle = '#5a2a2a'; g.fillRect(x + s2 * 12 - 7 + step * s2, y - 22, 14, 22); g.fillStyle = '#efe6d2'; g.fillRect(x + s2 * 12 - 6 + step * s2, y - 20, 12, 2); }
      // 胴：積み重ねた本。表紙が開くと、中の歯車の心臓が光る
      const cols = ['#2a3a6a', '#8a6a2a', '#2a5a3a', '#5a2a5a', '#8a2a2a'];
      for (let k = 0; k < 5; k++) { const yy = y - 24 - k * 11 + lift, ww = 46 - (k % 2) * 6, sh = op ? (k % 2 ? 1 : -1) * 6 : Math.sin(time * 2 + k) * 1.5; g.fillStyle = cols[k]; g.fillRect(x - ww / 2 + sh, yy - 10, ww, 10); g.fillStyle = '#efe6d2'; g.fillRect(x - ww / 2 + sh + 2, yy - 3, ww - 4, 2); g.fillStyle = '#c8a050'; g.fillRect(x - ww / 2 + sh, yy - 10, 3, 10); }
      if (op) { g.fillStyle = (time * 10 | 0) % 2 ? '#ffd27a' : '#ff9a4d'; g.beginPath(); g.arc(x, y - 50 + lift, 8, 0, 7); g.fill(); }
      // 頭：開いた本。目は栞の赤
      const hy = y - 84 + lift; g.fillStyle = '#6a2a3a'; g.beginPath(); g.moveTo(x, hy + 4); g.lineTo(x - 22, hy - 6); g.lineTo(x - 22, hy + 12); g.lineTo(x, hy + 18); g.lineTo(x + 22, hy + 12); g.lineTo(x + 22, hy - 6); g.closePath(); g.fill();
      g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(x, hy + 4); g.lineTo(x - 19, hy - 4); g.lineTo(x - 19, hy + 10); g.lineTo(x, hy + 16); g.lineTo(x + 19, hy + 10); g.lineTo(x + 19, hy - 4); g.closePath(); g.fill();
      g.fillStyle = '#c8b898'; for (let k = 0; k < 3; k++) { g.fillRect(x - 16, hy + 1 + k * 4, 12, 1); g.fillRect(x + 4, hy + 1 + k * 4, 12, 1); }
      g.fillStyle = '#c03a3a'; g.fillRect(x - 10, hy + 2, 4, 4); g.fillRect(x + 6, hy + 2, 4, 4); g.fillRect(x - 1, hy + 16, 2, 10);
      // 腕：分厚い本の拳
      for (const s2 of [-1, 1]) { const up = n.st === 'slam' && n.t < .8 ? -20 : 0; g.fillStyle = '#4a2a1a'; g.fillRect(x + s2 * 26 - 3, y - 70 + up + lift, 6, 24); g.fillStyle = cols[s2 > 0 ? 3 : 1]; g.fillRect(x + s2 * 28 - 8, y - 48 + up + lift, 16, 12); }
    }, n.flash > 0);
  },
  defeat(n) { midDefeat(n, 'shadowdagger_7'); },
};

// ================= ボス：司書の機械フクロウ =================
window.makeOwl = (x, y) => ({ kind: 'owl', x, y, hx: x, hy: y, hp: 70000, maxHp: 70000, st: 'sleep', t: 0, cd: 2, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, combo: 0, h: 40, perch: null, wing: 0 });
FOES.owl = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[12, ['flybook', 'flybook']], [10, ['flybook', 'inkblob']], [8, ['flybook', 'flybook', 'inkblob']]] },
  hit: n => ({ x: n.x, y: n.y - 30 - n.h, r: 26 }),
  armor: n => n.st === 'dazed' ? { mul: 2.2, armored: false } : n.st === 'read' ? { mul: .5, armored: true } : { mul: .75, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.wing += dt * (n.st === 'read' || n.st === 'dazed' ? 3 : 14);
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 2; k++) tone(500, 300, .6, 'sine', .06, k * .5); } return; }
    if (n.st === 'wake') { n.h = 40 + Math.sin(n.t * 3) * 10; if (n.t > 1.6) { n.st = 'idle'; n.cd = .8; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1; const A = ARENA13;
    // 飛び回る：少女の上の方を、ゆっくり回る
    if (['idle', 'glyph', 'books', 'ink', 'pages'].includes(n.st)) { n.orb = (n.orb || 0) + dt * .6; const tx = girl.x + Math.cos(n.orb) * 150, ty = girl.y - 20 + Math.sin(n.orb * 1.3) * 70; n.x += (tx - n.x) * Math.min(1, dt * 1.2); n.y += (ty - n.y) * Math.min(1, dt * 1.2); n.h += (50 - n.h) * Math.min(1, dt * 3); }
    n.x = Math.max((A[0] + 1) * TS, Math.min((A[2]) * TS, n.x)); n.y = Math.max((A[1] + 3) * TS, Math.min((A[3] + .5) * TS, n.y));
    if (n.st === 'idle') { n.cd -= dt; if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; const r = Math.random();
        if (n.combo % 3 === 0) { // 棚の上にとまって呪文を読む（とまる棚を選ぶ。すぐ動く棚は避ける）
          const opts = []; for (const sh of SHELF13) if (sh.arena && !shelfWarn13(sh)) { const k = S13.shelf[sh.id] || 0; for (const [a, b] of sh.segs) opts.push({ id: sh.id, x: TC((a + b) / 2 + (k ? sh.dx : 0)), y: TC(sh.y) }); }
          const o = opts.sort((a, b) => Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y))[Math.random() * Math.min(3, opts.length) | 0];
          if (o) { n.perch = o; n.st = 'land'; } else n.st = 'glyph'; }
        else n.st = r < .28 ? 'glyph' : r < .5 ? 'dive' : r < .7 ? 'pages' : r < .85 ? 'ink' : 'books';
        if (n.st === 'dive') { n.dd = [dx / d, dy / d]; n.dx0 = n.x; n.dy0 = n.y; lineShot(n.x, n.y - 10, Math.atan2(dy, dx), 340, .7, 2); } } }
    else if (n.st === 'land') { const ex = n.perch.x - n.x, ey = n.perch.y - n.y, e = Math.hypot(ex, ey); n.x += ex * Math.min(1, dt * 4); n.y += ey * Math.min(1, dt * 4); n.h += (38 - n.h) * Math.min(1, dt * 4); if (e < 6 || n.t > 1.2) { n.st = 'read'; n.t = 0; SFX.pick(); } }
    // 棚の上で読む：うずまきの文字の弾。読んでいる間は硬いが、その棚を動かすと落ちる
    else if (n.st === 'read') { if (!n.perch || !(S13.shelf[n.perch.id] !== undefined)) { n.st = 'idle'; n.cd = .5; } n.sp = (n.sp || 0) + dt; if (n.t > .4 && n.sp > (p >= 3 ? .08 : .12)) { n.sp = 0; for (let q = 0; q < 3; q++) { const a = n.t * 2.4 + q * 2.094; fshot(n.x, n.y - n.h - 30, Math.cos(a) * 130, Math.sin(a) * 130, { col: '#d8c8ff', r: 5, glyph: 1, over: 1 }); } } n.aim = (n.aim || 0) + dt; if (n.t > .6 && n.aim > (p >= 3 ? .7 : 1)) { n.aim = 0; const a0 = Math.atan2(girl.y - 16 - (n.y - n.h - 30), girl.x - n.x), M = p >= 2 ? 5 : 3; for (let q = 0; q < M; q++) fshot(n.x, n.y - n.h - 30, Math.cos(a0 + (q - (M - 1) / 2) * .18) * 190, Math.sin(a0 + (q - (M - 1) / 2) * .18) * 190, { col: '#ffd8a0', r: 5, glyph: 1, over: 1, home: .5 }); tone(900, 600, .12, 'triangle', .03); }
      if (n.t > 4) { n.st = 'idle'; n.cd = .6; n.perch = null; } }
    else if (n.st === 'fall') { n.h = Math.max(0, n.h - dt * 160); if (n.h <= 0) { n.st = 'dazed'; n.t = 0; shake = 8; for (let k = 0; k < 20; k++) parts.push({ x: n.x, y: n.y - 20, vx: (Math.random() - .5) * 80, vy: -Math.random() * 60, life: .9, col: '#efe6d2', g: 40 }); } }
    else if (n.st === 'dazed') { if (n.t > 3.2) { n.st = 'idle'; n.cd = .5; } }
    // 文字の輪：二重の輪が広がる
    else if (n.st === 'glyph') { const N = 10 + 3 * p; if (n.t > .4 && !n.did) { n.did = 1; for (let k = 0; k < N; k++) { const a = k / N * 6.28; fshot(n.x, n.y - n.h - 30, Math.cos(a) * 120, Math.sin(a) * 120, { col: '#d8c8ff', r: 5, glyph: 1, over: 1 }); } tone(700, 1400, .3, 'sine', .04); } if (n.t > .8 && n.did === 1 && p >= 2) { n.did = 2; for (let k = 0; k < N; k++) { const a = (k + .5) / N * 6.28; fshot(n.x, n.y - n.h - 30, Math.cos(a) * 150, Math.sin(a) * 150, { col: '#ffd8a0', r: 5, glyph: 1, over: 1 }); } } if (n.t > .55 && n.did >= 1 && !n.aimd) { n.aimd = 1; const a0 = Math.atan2(girl.y - 16 - (n.y - n.h - 30), girl.x - n.x); for (let q = -2; q <= 2; q++) fshot(n.x, n.y - n.h - 30, Math.cos(a0 + q * .14) * 210, Math.sin(a0 + q * .14) * 210, { col: '#fff0c0', r: 5, glyph: 1, over: 1 }); }
      if (n.t > 1.3) { n.st = 'idle'; n.cd = p >= 3 ? .4 : .7; n.aimd = 0; } }
    // 急降下：予告の線の上を一気に飛び抜ける
    else if (n.st === 'dive') { if (n.t > .7) { const sp = 420; n.x += n.dd[0] * sp * dt; n.y += n.dd[1] * sp * dt; n.h = Math.max(6, n.h - dt * 200); if (Math.hypot(girl.x - n.x, girl.y - n.y) < 30) hurtGirl(2, n.x, n.y); } if (n.t > 1.6) { n.st = 'idle'; n.cd = .6; } }
    // ページの壁：何本もの線が順に走る
    else if (n.st === 'pages') { if (!n.did) { n.did = 1; const horiz = Math.random() < .5, N = 3 + p; for (let k = 0; k < N; k++) { const off = (k - (N - 1) / 2) * 70; if (horiz) lineShot(A[0] * TS, girl.y - 14 + off, 0, (A[2] - A[0] + 1) * TS, .8 + k * .15, 1); else lineShot(girl.x + off, A[1] * TS, Math.PI / 2, (A[3] - A[1] + 1) * TS, .8 + k * .15, 1); } } if (n.t > 1.8) { n.st = 'idle'; n.cd = .6; } }
    // インクの雨：あちこちに落ちてインクだまりになる
    else if (n.st === 'ink') { if (!n.did) { n.did = 1; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 5 + p * 2; k++) { const a = Math.random() * 6.28, rr = 30 + Math.random() * 160; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 26, 1, 1, '#3a3070'); later(1, () => { for (const [px, py] of pts) addInk13(px, py, 1, 10); }); } if (n.t > 1.4) { n.st = 'idle'; n.cd = .6; } }
    else if (n.st === 'books') { if (n.t > .4 && !n.did) { n.did = 1; for (let k = 0; k < 2 + (p >> 1); k++) summon(n, 'flybook'); tone(400, 800, .3, 'triangle', .04); } if (n.t > 1) { n.st = 'idle'; n.cd = .6; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, h = n.h || 0, fly = !['read', 'dazed', 'land'].includes(n.st) && !dead;
    if (n.st === 'dive' && n.t < .7) { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * n.t / .7})`; g.lineWidth = 20; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + n.dd[0] * 340, y - 10 + n.dd[1] * 340); g.stroke(); }
    g.fillStyle = `rgba(0,0,0,${.4 - Math.min(.25, h / 300)})`; g.beginPath(); g.ellipse(x, y, 26 - h * .1, 8, 0, 0, 7); g.fill();
    flashDraw(() => {
      const Y = y - h; if (dead) { g.fillStyle = '#6a5a4a'; g.beginPath(); g.ellipse(x, y - 8, 26, 10, 0, 0, 7); g.fill(); g.fillStyle = '#c8a050'; g.fillRect(x - 4, y - 12, 8, 4); return; }
      // 翼：真鍮の羽根を重ねた機械の翼
      const fl = fly ? Math.sin(n.wing) * .9 : .25 + Math.sin(n.wing) * .05;
      for (const s2 of [-1, 1]) { g.save(); g.translate(x + s2 * 14, Y - 36); g.rotate(s2 * (-.4 - fl)); for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#a8823a' : '#c8a050'; g.fillRect(s2 > 0 ? 0 : -34 + k * 2, -4 + k * 5, 34 - k * 4, 5); } g.restore(); }
      // 胴と顔：丸い真鍮の体、眼鏡の大きな目
      g.fillStyle = '#7a5a3a'; g.beginPath(); g.ellipse(x, Y - 30, 18, 22, 0, 0, 7); g.fill(); g.fillStyle = '#c8b090'; g.beginPath(); g.ellipse(x, Y - 24, 11, 14, 0, 0, 7); g.fill();
      g.strokeStyle = '#8a6a4a'; g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 8, Y - 30 + k * 6); g.quadraticCurveTo(x, Y - 27 + k * 6, x + 8, Y - 30 + k * 6); g.stroke(); }
      g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(x - 18, Y - 46); g.lineTo(x - 12, Y - 62); g.lineTo(x - 6, Y - 48); g.fill(); g.beginPath(); g.moveTo(x + 18, Y - 46); g.lineTo(x + 12, Y - 62); g.lineTo(x + 6, Y - 48); g.fill();
      for (const s2 of [-1, 1]) { g.fillStyle = '#efe6d2'; g.beginPath(); g.arc(x + s2 * 7, Y - 42, 7, 0, 7); g.fill(); g.strokeStyle = '#c8a050'; g.lineWidth = 2; g.beginPath(); g.arc(x + s2 * 7, Y - 42, 7, 0, 7); g.stroke();
        if (n.st === 'dazed') { g.strokeStyle = '#2a2230'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + s2 * 7 - 3, Y - 45); g.lineTo(x + s2 * 7 + 3, Y - 39); g.moveTo(x + s2 * 7 + 3, Y - 45); g.lineTo(x + s2 * 7 - 3, Y - 39); g.stroke(); }
        else { g.fillStyle = n.st === 'read' ? '#c060ff' : '#ff9a3a'; g.beginPath(); g.arc(x + s2 * 7 + n.face, Y - 42, 3, 0, 7); g.fill(); } }
      g.fillStyle = '#c8a050'; g.beginPath(); g.moveTo(x - 3, Y - 36); g.lineTo(x + 3, Y - 36); g.lineTo(x, Y - 31); g.fill();
      // 読んでいる本（とまっている間）
      if (n.st === 'read') { g.fillStyle = '#4a2a5a'; g.fillRect(x - 14, Y - 14, 28, 4); g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(x, Y - 12); g.lineTo(x - 14, Y - 18); g.lineTo(x - 14, Y - 12); g.lineTo(x, Y - 8); g.lineTo(x + 14, Y - 12); g.lineTo(x + 14, Y - 18); g.closePath(); g.fill();
        for (let k = 0; k < 3; k++) { const a = n.t * 3 + k * 2.1; g.fillStyle = 'rgba(216,200,255,.7)'; g.font = '8px serif'; g.fillText('ᚠᚱᛟ'[k], x + Math.cos(a) * 22 - 3, Y - 30 + Math.sin(a) * 14); } }
      // 爪
      g.fillStyle = '#3a3440'; g.fillRect(x - 8, Y - 10, 3, 6); g.fillRect(x + 5, Y - 10, 3, 6);
    }, n.flash > 0);
    if (n.st === 'dazed' && !dead) stars(x, y - 70);
  },
  defeat(n) { bossDown(n); n.h = 0; n.perch = null; },
};

defineStage(13, {
  build: build13, start: [55, 40], cp: [51.5, 36.6], benches: [[50, 35, 51.5, 36.6], [3, 43, 4.5, 41.6]],
  loot: { '61,35': 'card', '3,21': 'w:shadowdagger_7', '23,16': 'goldgear', '45,29': 'card', '14,26': 'card' },
  spawn(E) {
    E(makeBookworm, [[22, 33], [33, 37], [42, 41], [28, 29], [7, 25], [10, 36], [13, 30], [18, 8], [56, 38]]);
    E(makeFlybook, [[30, 33], [40, 30], [20, 42], [6, 31], [12, 23], [15, 12], [22, 6]]);
    E(makeInkblob, [[37, 43], [26, 37], [4, 40], [9, 28], [20, 14]]);
    E(makeBat, [[44, 32], [3, 26]]); E(makeSpider, [[58, 42], [12, 42]]);
  },
  mid: { make: makeTome, at: [13, 10] }, boss: { make: makeOwl, at: [44, 10] }, arena: ARENA13, needMid: true, stairs: [44, 3],
  lantern: 120, ambient: .2, tint: 'rgba(120,80,40,.08)',
  solid: s13solid, sight: s13sight, tile: s13tile, under: drawInk13,
  onStart() { initInk13(); S13.shelf = {}; for (const sh of SHELF13) placeShelf13(sh, shelfPhase13(sh)); S13.lever = {}; S13.forced = {}; },
  onRespawn() { for (let y = ARENA13[1]; y <= ARENA13[3]; y++) for (let x = ARENA13[0]; x <= ARENA13[2]; x++) if (S13.ink[y] && S13.ink[y][x] < 1e8) S13.ink[y][x] = 0; },
  update(dt) {
    // 棚：拍子が変わったら置き直す（ハンドルで動かした棚は、次の拍子までそのまま）
    for (const sh of SHELF13) { const k = (shelfPhase13(sh) + (S13.forced[sh.id] || 0)) % 2; if (S13.shelf[sh.id] !== k) placeShelf13(sh, k); }
    for (const k in S13.lever) S13.lever[k] = Math.max(0, S13.lever[k] - dt);
    // インク：乾く。踏むと遅くなる
    if (S13.ink) { for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const v = S13.ink[y][x]; if (v > 0 && v < 1e8) S13.ink[y][x] = v - dt; } if (mode === 'play' && inkAt(girl.x / TS | 0, (girl.y - 4) / TS | 0)) { girl.slowT = Math.max(girl.slowT || 0, .35); if (Math.random() < .2) parts.push({ x: girl.x + (Math.random() - .5) * 10, y: girl.y - 2, vx: 0, vy: -10, life: .3, col: 'rgba(40,30,80,.7)', g: 0 }); } }
    if (mode !== 'play') return;
    LEVERS13.forEach(([lx, ly, ids], i) => { if (S13.lever[i] > 0) return; if ((girl.atk > .03 && Math.hypot(girl.x - TC(lx), girl.y - 16 - (ly + 1) * TS) < 50) || bolts.some(b => Math.hypot(b.x - TC(lx), b.y - (ly + 1) * TS) < 18)) pullLever13(i); });
  },
  interact(L) { LEVERS13.forEach(([lx, ly], i) => { if (!(S13.lever[i] > 0) && Math.hypot(girl.x - TC(lx), girl.y - (ly + 1.3) * TS) < 44) L.push({ p: [TC(lx), (ly + 1.3) * TS], act: () => pullLever13(i) }); }); },
  objs(objs) {
    // 動く前の棚：揺れて、ほこりが落ちる
    for (const sh of SHELF13) if (shelfWarn13(sh)) { const k = S13.shelf[sh.id] || 0; for (const [a, b] of sh.segs) { const x0 = (a + (k ? sh.dx : 0)) * TS, x1 = (b + 1 + (k ? sh.dx : 0)) * TS; objs.push({ y: (sh.y + 1) * TS, d: () => { g.fillStyle = `rgba(255,200,120,${.12 + .1 * ((time * 12 | 0) % 2)})`; g.fillRect(x0, sh.y * TS - 14, x1 - x0, TS + 14); const dx2 = sh.dx * (k ? -1 : 1); g.fillStyle = 'rgba(255,220,150,.5)'; for (let q = 0; q < 3; q++) { const ax = (dx2 > 0 ? x1 + 4 : x0 - 4) + dx2 * q * 3; g.beginPath(); g.moveTo(ax, sh.y * TS + 8); g.lineTo(ax - Math.sign(dx2) * 6, sh.y * TS + 2); g.lineTo(ax - Math.sign(dx2) * 6, sh.y * TS + 14); g.closePath(); g.fill(); } if (Math.random() < .3) parts.push({ x: x0 + Math.random() * (x1 - x0), y: sh.y * TS - 12, vx: 0, vy: 20, life: .6, col: 'rgba(200,180,150,.6)', g: 20 }); } }); } }
    // ハンドル（大閲覧室の両端の壁）
    LEVERS13.forEach(([lx, ly], i) => { const X = TC(lx), Y = ly * TS; objs.push({ y: (ly + 1) * TS + 1, d: () => { const used = S13.lever[i] > 0; g.fillStyle = '#3a3440'; g.fillRect(X - 9, Y + 10, 18, 18); g.fillStyle = '#5a5466'; g.fillRect(X - 9, Y + 10, 18, 3); g.save(); g.translate(X, Y + 19); g.rotate(used ? time * 6 : time * .6); g.strokeStyle = '#c8a050'; g.lineWidth = 3; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(q * 1.571) * 9, Math.sin(q * 1.571) * 9); g.stroke(); } g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); g.restore(); if (used) { g.fillStyle = '#ffd27a'; g.fillRect(X - 10, Y + 4, 20 * S13.lever[i] / 6, 2); } else { const a = .2 + .2 * Math.sin(time * 5); g.fillStyle = `rgba(255,226,154,${a})`; g.fillRect(X - 11, Y + 8, 22, 22); } } }); });
  },
  lights(L) { for (const [lx, ly] of LEVERS13) L.push({ x: TC(lx), y: (ly + 1) * TS, r: 50 }); const o = enemies.find(e => e.kind === 'owl' && e.hp > 0 && SK.bossOn); if (o) L.push({ x: o.x, y: o.y - (o.h || 0) - 40, r: 70 }); },
  glow(G) { const o = enemies.find(e => e.kind === 'owl' && e.hp > 0); if (o && SK.bossOn) G.push({ x: o.x, y: o.y - (o.h || 0) - 42, r: 30, c: o.st === 'read' ? 'rgba(192,96,255,.35)' : 'rgba(255,154,58,.25)' }); },
});
// ハンドル：大閲覧室の棚を、すぐに全部すべらせる（6秒は使えない）
function pullLever13(i) { S13.lever[i] = 6; SFX.lever ? SFX.lever() : SFX.clank(); for (const id of LEVERS13[i][2]) S13.forced[id] = ((S13.forced[id] || 0) + 1) % 2; tone(220, 110, .5, 'square', .05); }
