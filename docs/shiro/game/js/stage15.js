// 夜明けの城 — ステージ15「宝物庫」
// 王の宝が眠る地下の金庫。金の床、宝の山、そして盗人よけの罠だらけ。
// 仕掛け：
//   崩れる床（ひびの入った金の床）… 上に1秒近くいると崩れて穴になる（しばらくで元に戻る）。落ちると即死（雑魚も）
//   落とし穴の広間 … 底の見えない穴の上に、崩れる床の細い道が一本。立ち止まらずに渡る
//   宝箱もどき … 本物の宝箱にまじって置かれている。近づくと口を開けて跳びかかる
// 中ボス：金のゴーレム（重い叩きつけ。腕を飛ばすと、戻るまで片腕＝弱い）
// ボス：宝物庫の番人（金庫の扉の胴をもつ大きな騎士。盾の突進は、穴の上を通ると落ちてはまる＝弱い）
'use strict';
const S15 = { crumb: {}, hole: {}, safe: [0, 0] };
const ARENA15 = [26, 31, 61, 44];
function build15() {
  const m = blankMap(64, 46);
  // 西の入口（見張りの部屋）
  room(m, 2, 18, 13, 30); m[19][3] = 'W'; for (const x of [5, 10]) m[18][x] = 'T';
  // 大金庫：崩れる床の帯と、柱、宝の山
  room(m, 16, 14, 40, 30); for (const x of [20, 28, 36]) m[14][x] = 'T';
  for (const [x0, y0, x1, y1] of [[18, 20, 23, 21], [26, 25, 33, 27], [35, 17, 38, 22], [18, 28, 22, 29]]) fillM(m, x0, y0, x1, y1, 'u');
  for (const [x, y] of [[24, 18], [32, 18], [24, 23], [37, 26]]) m[y][x] = 'P';
  for (const [x, y] of [[17, 15], [39, 15], [39, 29], [30, 22]]) m[y][x] = '$';
  // 北の回廊：真ん中は落とし穴の広間。崩れる床の細い道を渡る
  room(m, 16, 2, 44, 11); for (const x of [20, 26, 40]) m[2][x] = 'T'; m[3][17] = 'W';
  fillM(m, 31, 3, 38, 11, 'H'); for (const [x, y] of [[31, 6], [32, 6], [33, 6], [34, 6], [34, 7], [34, 8], [35, 8], [36, 8], [36, 7], [36, 6], [36, 5], [37, 5], [38, 5]]) m[y][x] = 'u';
  for (const [x, y] of [[18, 9], [27, 4], [43, 10]]) m[y][x] = '$';
  // 東の金の間（中ボス）
  room(m, 47, 2, 61, 22); for (const x of [50, 58]) m[2][x] = 'T'; for (const [x, y] of [[49, 4], [59, 4], [49, 20], [59, 20]]) m[y][x] = '$';
  // 宝物庫の奥（ボス）：崩れる床がところどころ
  room(m, 26, 31, 61, 44); for (const x of [32, 42, 52]) m[31][x] = 'T';
  for (const [x0, y0, x1, y1] of [[30, 35, 33, 37], [40, 39, 44, 41], [50, 34, 53, 36], [55, 40, 58, 42], [34, 41, 36, 43], [45, 33, 47, 34]]) fillM(m, x0, y0, x1, y1, 'u');
  // 通り道（部屋を描いたあと）
  fillM(m, 14, 23, 15, 25, '.'); fillM(m, 27, 12, 29, 14, '.'); fillM(m, 45, 5, 46, 7, '.');
  fillM(m, 53, 23, 55, 31, '.'); fillM(m, 53, 27, 55, 27, 'Z');
  for (const [x, y] of [[12, 29], [39, 21], [17, 10], [43, 3], [60, 21]]) m[y][x] = 'c';
  for (const [x, y] of [[2, 29], [16, 29], [40, 30], [44, 11], [26, 44]]) m[y][x] = 'o';
  return m;
}
const s15solid = c => c === 'O' || c === 'H' || c === '$' ? true : c === 'u' ? false : undefined;
const s15sight = c => c === 'O' || c === 'H' || c === '$' || c === 'u' ? false : undefined;
function s15tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  const floor = () => { gg.fillStyle = (x + y) % 2 ? '#2a2026' : '#30242a'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(200,160,80,.18)'; gg.fillRect(X, Y, TS, 1); gg.fillRect(X, Y, 1, TS); if ((x + y) % 4 === 0) { gg.fillStyle = 'rgba(200,160,80,.25)'; gg.fillRect(X + 14, Y + 14, 4, 4); } };
  if (c === '.') { floor(); return true; }
  if (c === 'u') { // 崩れる床：金色のタイルに、ひび
    gg.fillStyle = (x + y) % 2 ? '#8a6a2a' : '#9a7a32'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#c8a050'; gg.fillRect(X + 1, Y + 1, TS - 2, 2); gg.fillStyle = 'rgba(0,0,0,.25)'; gg.fillRect(X, Y + TS - 3, TS, 3);
    gg.strokeStyle = '#3a2a10'; gg.lineWidth = 1; gg.beginPath(); gg.moveTo(X + 6 + (x * 5) % 8, Y + 4); gg.lineTo(X + 14, Y + 14); gg.lineTo(X + 10, Y + 22); gg.moveTo(X + 14, Y + 14); gg.lineTo(X + 24, Y + 18 + (y % 3) * 2); gg.stroke(); return true; }
  if (c === 'O' || c === 'H') { // 穴：底が見えない。ふちに石
    gg.fillStyle = '#050308'; gg.fillRect(X, Y, TS, TS); const up = at(x, y - 1); if (up !== 'O' && up !== 'H') { gg.fillStyle = '#2a1e18'; gg.fillRect(X, Y, TS, 8); gg.fillStyle = '#4a3a2a'; gg.fillRect(X, Y, TS, 2); }
    gg.fillStyle = 'rgba(120,90,40,.12)'; gg.fillRect(X + 10, Y + 18, 2, 2); return true; }
  if (c === '$') { floor(); // 宝の山：金貨と杯
    gg.fillStyle = '#8a6a2a'; gg.beginPath(); gg.ellipse(X + 16, Y + 22, 15, 9, 0, 0, 7); gg.fill(); gg.fillStyle = '#c8a050'; gg.beginPath(); gg.ellipse(X + 16, Y + 18, 13, 8, 0, Math.PI, 0); gg.fill();
    gg.fillStyle = '#ffd27a'; for (let k = 0; k < 9; k++) { gg.beginPath(); gg.ellipse(X + 6 + (k * 7) % 20, Y + 13 + (k * 5) % 10, 3, 1.5, 0, 0, 7); gg.fill(); } gg.fillStyle = '#e0c070'; gg.fillRect(X + 20, Y + 4, 6, 8); gg.fillRect(X + 22, Y + 12, 2, 4); gg.fillRect(X + 19, Y + 16, 8, 2); gg.fillStyle = '#c83a4a'; gg.fillRect(X + 22, Y + 7, 2, 2); return true; }
  return false;
}
// ---- 崩れる床 ----
function collapse15(x, y) {
  MAP[y][x] = 'O'; S15.hole[x + ',' + y] = 9; delete S15.crumb[x + ',' + y]; dirty = dirty || 'lite'; // lite：変わったマスのまわりだけ塗り直す if (typeof reachT !== 'undefined') reachT = -1;
  for (let k = 0; k < 8; k++) parts.push({ x: TC(x) + (Math.random() - .5) * 24, y: TC(y), vx: (Math.random() - .5) * 30, vy: 20 + Math.random() * 40, life: .7, col: k % 2 ? '#9a7a32' : '#5a4a2a', g: 200 }); if (!(time - S15.sndT < .1 && time >= S15.sndT)) { S15.sndT = time; noise(.3, .04, 300); } // 音は0.1秒に一度まで
  const on = e => (e.x / TS | 0) === x && ((e.y - 4) / TS | 0) === y;
  if (mode === 'play' && on(girl)) fall15();
  for (const n of enemies) if (n.hp > 0 && on(n)) { if (n.kind === 'vaultlord') sink15(n); else if (!isBig(n)) { n.hp = 0; _damage(n, n.maxHp * 99, n.x, n.y, 'heavy'); } }
}
// 穴に落ちると即死（雑魚も）
function fall15() { if (mode !== 'play') return; for (let k = 0; k < 10; k++) parts.push({ x: girl.x, y: girl.y - 10, vx: (Math.random() - .5) * 40, vy: 40, life: .5, col: '#e8dcc0', g: 200 }); tone(500, 60, .9, 'sine', .06); SFX.hurt(); girl.inv = 0; girl.hp = 0; mode = 'fall'; fade = 0; }
function sink15(n) { n.st = 'sunk'; n.t = 0; n.sunk = 3.6; SFX.slam(); shake = 10; for (let k = 0; k < 20; k++) parts.push({ x: n.x, y: n.y - 10, vx: (Math.random() - .5) * 120, vy: -Math.random() * 80, life: .8, col: '#9a7a32', g: 160 }); }

// ================= 雑魚：宝箱もどき =================
window.makeMimic = (x, y) => mk('mimic', x, y, 60, { st: 'hide', open: 0, hop: 0 });
FOES.mimic = {
  kb: 40, fade: 1, hit: n => ({ x: n.x, y: n.y - 12 - (n.h || 0), r: 13 }),
  armor: n => n.st === 'hide' ? { mul: .2, armored: true } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'hide') { n.open = 0; if (d < 70 || n.flash > 0) { n.st = 'reveal'; n.t = 0; tone(200, 600, .3, 'sawtooth', .05); } return; }
    if (n.st === 'reveal') { n.open = Math.min(1, n.t * 3); if (n.t > .5) { n.st = 'hop'; n.cd = .3; } return; }
    if (n.st === 'hop') { n.cd -= dt; n.h = Math.max(0, n.h - dt * 60); if (n.cd <= 0) { n.st = 'leap'; n.t = 0; n.dd = [dx / d, dy / d]; n.L = Math.min(130, d + 10); } }
    else if (n.st === 'leap') { const k = Math.min(1, n.t / .5); n.h = Math.sin(k * Math.PI) * 26; move(n, n.dd[0] * n.L / .5 * dt, n.dd[1] * n.L / .5 * dt, 10); n.open = .4 + .6 * Math.abs(Math.sin(n.t * 12));
      if (k >= 1) { n.st = 'hop'; n.cd = .7 + Math.random() * .4; n.h = 0; if (Math.hypot(girl.x - n.x, girl.y - n.y) < 26) hurtGirl(1, n.x, n.y); SFX.thunk(); } }
  },
  draw(n) {
    const x = n.x, y = n.y, h = n.h || 0, o = n.open || 0, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 14 - h * .1, 5, 0, 0, 7); g.fill();
    flashDraw(() => { const Y = y - h; if (dead) { g.fillStyle = '#4a2a18'; g.fillRect(x - 13, y - 10, 26, 10); g.fillStyle = '#8a6a2a'; g.fillRect(x - 13, y - 10, 26, 2); return; }
      g.fillStyle = '#6a3a1e'; g.fillRect(x - 13, Y - 14, 26, 14); g.fillStyle = '#c8a050'; g.fillRect(x - 13, Y - 14, 26, 2); g.fillRect(x - 13, Y - 2, 26, 2); g.fillRect(x - 2, Y - 14, 4, 14);
      // ふた：開くと赤い舌と歯
      g.save(); g.translate(x - 13, Y - 14); g.rotate(-o * .9); g.fillStyle = '#7a4424'; g.fillRect(0, -10, 26, 10); g.fillStyle = '#c8a050'; g.fillRect(0, -10, 26, 2); g.fillRect(11, -10, 4, 10);
      if (o > .1) { g.fillStyle = '#efe6d2'; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(2 + k * 4, 0); g.lineTo(4 + k * 4, 4); g.lineTo(6 + k * 4, 0); g.fill(); } } g.restore();
      if (o > .1) { g.fillStyle = '#2a0a10'; g.fillRect(x - 11, Y - 15, 22, 3 + o * 3); g.fillStyle = '#c83a4a'; g.beginPath(); g.ellipse(x + n.face * 4, Y - 13 + o * 3, 6, 3, 0, 0, 7); g.fill(); g.fillStyle = '#ffd166'; g.fillRect(x - 7, Y - 18 - o * 6, 3, 2); g.fillRect(x + 4, Y - 18 - o * 6, 3, 2);
        g.fillStyle = '#efe6d2'; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x - 11 + k * 4, Y - 12); g.lineTo(x - 9 + k * 4, Y - 16); g.lineTo(x - 7 + k * 4, Y - 12); g.fill(); } }
      else if ((time * 2 + x) % 3 < .15) { g.fillStyle = '#ffffff'; g.fillRect(x + 8, Y - 10, 2, 2); } }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 10, 18); cardDrop(n, .12); if (LKR(.3)) drop('goldgear', n.x, n.y + 10, 1); for (let k = 0; k < 14; k++) parts.push({ x: n.x, y: n.y - 14, vx: (Math.random() - .5) * 90, vy: -Math.random() * 90, life: .9, col: '#ffd27a', g: 160 }); },
};
// ================= 雑魚：転がる金貨 =================
// 大きな金貨のカラクリ。まっすぐ転がって壁で跳ね返る。ときどき止まって回り、少女の方へ向き直る
window.makeCoinroll = (x, y) => mk('coinroll', x, y, 34, { a: Math.random() * 6.28, sp: 0, rot: 0 });
FOES.coinroll = {
  kb: 60, fade: 1, hit: n => ({ x: n.x, y: n.y - 14, r: 12 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.rot += dt * n.sp * .2;
    if (n.st === 'idle') { if (seesGirl(n, 230)) { n.st = 'spin'; n.t = 0; } return; }
    if (n.st === 'spin') { n.sp = Math.max(0, n.sp - dt * 300); if (n.t > .7) { n.st = 'roll'; n.t = 0; n.a = Math.atan2(dy, dx); n.sp = 180; tone(900, 1300, .15, 'triangle', .03); } }
    else if (n.st === 'roll') { n.sp = Math.min(260, n.sp + dt * 120); const vx = Math.cos(n.a) * n.sp * dt, vy = Math.sin(n.a) * n.sp * dt, ox = n.x, oy = n.y; move(n, vx, 0, 10); let hit = 0; if (Math.abs(n.x - ox) < Math.abs(vx) * .5) { n.a = Math.PI - n.a; hit = 1; } move(n, 0, vy, 10); if (Math.abs(n.y - oy) < Math.abs(vy) * .5) { n.a = -n.a; hit = 1; }
      // 跳ね返り：音は0.12秒に一度まで。すき間に挟まって跳ねつづけたら、止まって向き直る
      n.bn = Math.max(0, (n.bn || 0) - dt * 4); if (hit) { n.bn++; if (!(time - n.bs < .12)) { n.bs = time; tone(2700, 2000, .08, 'triangle', .025); } if (n.bn > 5) { n.bn = 0; n.st = 'spin'; n.t = 0; } }
      if (d < 18 && n.cd <= 0) { hurtGirl(1, n.x, n.y); n.cd = .8; } n.cd -= dt; if (n.t > 3.5 + Math.random()) { n.st = 'spin'; n.t = 0; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 10, 3, 0, 0, 7); g.fill();
    flashDraw(() => { if (dead) { g.fillStyle = '#8a6a2a'; g.beginPath(); g.ellipse(x, y - 3, 11, 4, 0, 0, 7); g.fill(); return; }
      const w = n.st === 'spin' ? Math.abs(Math.cos(time * 14)) * 12 + 2 : 12, lean = n.st === 'roll' ? Math.cos(n.a) * .15 : 0;
      g.save(); g.translate(x, y - 14); g.rotate(lean); g.fillStyle = '#8a6a2a'; g.beginPath(); g.ellipse(1, 0, w, 13, 0, 0, 7); g.fill(); g.fillStyle = '#e0b850'; g.beginPath(); g.ellipse(0, 0, w, 13, 0, 0, 7); g.fill();
      if (w > 6) { g.strokeStyle = '#a8822a'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, w * .75, 10, 0, 0, 7); g.stroke(); g.fillStyle = '#a8822a'; g.save(); g.scale(w / 12, 1); g.rotate(n.rot); g.fillRect(-4, -1, 8, 2); g.fillRect(-1, -6, 2, 12); g.restore(); g.fillStyle = '#c83a2a'; g.fillRect(-4 * w / 12, -4, 2, 2); g.fillRect(2 * w / 12, -4, 2, 2); }
      g.restore(); }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 5, 12); cardDrop(n, .06); for (let k = 0; k < 10; k++) parts.push({ x: n.x, y: n.y - 14, vx: (Math.random() - .5) * 80, vy: -Math.random() * 70, life: .8, col: '#ffd27a', g: 160 }); },
};

// ================= 中ボス：金のゴーレム =================
window.makeGoldgolem = (x, y) => mk('goldgolem', x, y, 30000, { st: 'sleep', armOut: 0, arm: null });
FOES.goldgolem = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [11, ['coinroll', 'coinroll']], [9, ['coinroll', 'mimic']]] },
  hit: n => ({ x: n.x, y: n.y - 44, r: 28 }),
  armor: n => n.armOut > 0 ? { mul: 2, armored: false } : { mul: .65, armored: true },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'walk'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    // 飛ばした腕：まっすぐ飛び、壁か一定の距離で止まって戻ってくる
    if (n.arm) { const A = n.arm; A.t += dt; if (!A.back) { A.x += A.vx * dt; A.y += A.vy * dt; if (solidAt(A.x / TS | 0, (A.y + 10) / TS | 0) || A.t > 1.1) { A.back = 1; A.t = 0; shake = 4; SFX.thunk(); } } else if (A.t > (p >= 3 ? .6 : 1.2)) { const ex = n.x - A.x, ey = n.y - 40 - A.y, e = Math.hypot(ex, ey); A.x += ex / e * 300 * dt; A.y += ey / e * 300 * dt; if (e < 20) { n.arm = null; n.armOut = 0; } }
      if (Math.hypot(girl.x - A.x, girl.y - 16 - A.y) < 20) hurtGirl(2, A.x, A.y); n.armOut = 1; }
    if (n.st === 'walk') { if (d > 80) move(n, dx / d * 40 * dt, dy / d * 40 * dt, 24); if (d < 40) hurtGirl(1, n.x, n.y); n.cd -= dt;
      if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = !n.arm && r < .35 ? 'punch' : r < .7 ? 'slam' : 'shower'; if (n.st === 'punch') lineShot(n.x, n.y - 40, Math.atan2(dy, dx), 360, .6, 2); } }
    // 腕を飛ばす：予告の線の上を拳が飛ぶ。戻るまで片腕（弱い）
    else if (n.st === 'punch') { if (n.t > .6 && !n.did) { n.did = 1; const a = Math.atan2(girl.y - 16 - (n.y - 40), girl.x - n.x); n.arm = { x: n.x + Math.cos(a) * 20, y: n.y - 40, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, t: 0 }; SFX.boom(); } if (n.t > 1) { n.st = 'walk'; n.cd = .6; } }
    // 叩きつけ：衝撃と、金のかけらが噴き上がる
    else if (n.st === 'slam') { if (n.t > .9 && !n.did) { n.did = 1; SFX.slam(); shake = 9; if (d < 70) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, 260, 160, 1); const pts = []; for (let k = 0; k < 2 + p; k++) { const a = Math.random() * 6.28, rr = 40 + Math.random() * 120; pts.push([girl.x + Math.cos(a) * rr * (k ? 1 : 0), girl.y + Math.sin(a) * rr * .7 * (k ? 1 : 0)]); } eruptAt(pts, 26, .8, 1, '#ffd27a'); } if (n.t > 1.6) { n.st = 'walk'; n.cd = .8; } }
    // 金貨のしぶき：上に投げた金貨が雨になって落ちてくる
    else if (n.st === 'shower') { if (n.t > .5 && !n.did) { n.did = 1; const N = 8 + p * 4; for (let k = 0; k < N; k++) { const a = k / N * 6.28 + Math.random() * .3, sp = 90 + Math.random() * 60; fshot(n.x, n.y - 60, Math.cos(a) * sp, Math.sin(a) * sp, { col: '#ffd27a', r: 4 }); } tone(1200, 600, .3, 'triangle', .04); } if (n.t > 1.2) { n.st = 'walk'; n.cd = .7; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 30, 10, 0, 0, 7); g.fill();
    if (n.arm) { const A = n.arm; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(A.x, A.y + 40, 10, 4, 0, 0, 7); g.fill(); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(A.x, A.y, 11, 0, 7); g.fill(); g.fillStyle = '#ffe29a'; g.fillRect(A.x - 6, A.y - 7, 5, 3); g.fillStyle = '#8a6a2a'; for (let k = 0; k < 3; k++) g.fillRect(A.x - 6 + k * 4, A.y + 2, 3, 6); if (!A.back) for (let k = 0; k < 2; k++) parts.push({ x: A.x - A.vx * .02, y: A.y, vx: 0, vy: 0, life: .3, col: 'rgba(255,200,100,.6)', g: 0 }); }
    flashDraw(() => {
      if (dead) { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#c8a050' : '#8a6a2a'; g.fillRect(x - 30 + k * 10, y - 10 - (k % 3) * 4, 12, 10); } return; }
      const step = n.st === 'walk' ? Math.sin(n.t * 5) * 2 : 0, lift = n.st === 'slam' && n.t < .9 ? -n.t * 12 : 0;
      for (const s2 of [-1, 1]) { g.fillStyle = '#8a6a2a'; g.fillRect(x + s2 * 12 - 8 + step * s2, y - 22, 16, 22); g.fillStyle = '#c8a050'; g.fillRect(x + s2 * 12 - 8 + step * s2, y - 22, 16, 3); }
      const by = y - 22 + lift; g.fillStyle = '#b89040'; g.beginPath(); g.moveTo(x - 28, by - 46); g.lineTo(x + 28, by - 46); g.lineTo(x + 22, by); g.lineTo(x - 22, by); g.closePath(); g.fill(); g.fillStyle = '#e0c070'; g.fillRect(x - 28, by - 46, 56, 4);
      g.fillStyle = '#c83a4a'; g.beginPath(); g.arc(x, by - 26, 7, 0, 7); g.fill(); g.fillStyle = '#ffb0b0'; g.fillRect(x - 3, by - 30, 3, 3);
      // 腕（片方は飛ばしていると無い）
      for (const s2 of [-1, 1]) { if (n.arm && s2 === n.face) { g.fillStyle = '#3a2a1a'; g.fillRect(x + s2 * 28 - 3, by - 42, 6, 6); continue; } g.fillStyle = '#a8823a'; g.fillRect(x + s2 * 32 - 7, by - 44 + (lift ? -10 : 0), 14, 30); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(x + s2 * 32, by - 10 + (lift ? -10 : 0), 10, 0, 7); g.fill(); }
      g.fillStyle = '#c8a050'; g.fillRect(x - 12, by - 64, 24, 18); g.fillStyle = '#2a1a10'; g.fillRect(x - 8, by - 58, 16, 5); g.fillStyle = (time * 4 | 0) % 2 ? '#ffd166' : '#ffa040'; g.fillRect(x - 6, by - 57, 4, 3); g.fillRect(x + 2, by - 57, 4, 3);
      g.fillStyle = '#ffd27a'; for (let k = 0; k < 3; k++) g.fillRect(x - 10 + k * 8, by - 70, 4, 6);
    }, n.flash > 0);
    if (n.armOut > 0 && !dead) stars(x, y - 100);
  },
  defeat(n) { n.arm = null; midDefeat(n, 'rocket_9'); },
};

// ================= ボス：宝物庫の番人 =================
window.makeVaultlord = (x, y) => mk('vaultlord', x, y, 90000, { st: 'sleep', combo: 0, sunk: 0, door: 0 });
FOES.vaultlord = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[14, ['coinroll', 'mimic']], [12, ['coinroll', 'coinroll', 'mimic']], [10, ['mimic', 'mimic', 'coinroll']]] },
  hit: n => ({ x: n.x, y: n.y - 50 + (n.st === 'sunk' ? 30 : 0), r: 30 }),
  armor: n => n.st === 'sunk' ? { mul: 2.4, armored: false } : n.door > 0 ? { mul: 1.6, armored: false } : n.st === 'charge' ? { mul: .4, armored: true } : { mul: .75, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.door = Math.max(0, n.door - dt);
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 3; k++) tone(120, 80, .4, 'square', .07, k * .3); } return; }
    if (n.st === 'wake') { if (n.t > 1.6) { n.st = 'idle'; n.cd = .8; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1; const A = ARENA15;
    if (n.st === 'sunk') { if (n.t > 3.6) { n.st = 'climb'; n.t = 0; const tx = n.x / TS | 0, ty = (n.y - 4) / TS | 0; for (let r = 1; r < 5; r++) { let ok = false; for (const [a, b] of [[0, -r], [0, r], [r, 0], [-r, 0]]) if (!solidAt(tx + a, ty + b)) { n.x = TC(tx + a); n.y = TC(ty + b) + 6; ok = true; break; } if (ok) break; } } return; }
    if (n.st === 'climb') { if (n.t > .6) { n.st = 'idle'; n.cd = .4; } return; }
    if (n.st === 'idle') { n.cd -= dt; if (d > 110) move(n, dx / d * (p >= 3 ? 55 : 40) * dt, dy / d * (p >= 3 ? 55 : 40) * dt, 26);
      if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; const r = Math.random();
        n.st = n.combo % 3 === 0 ? 'charge' : r < .28 ? 'coins' : r < .52 ? 'sweep' : r < .78 ? 'slam' : p >= 2 ? 'rain' : 'coins';
        if (n.st === 'charge') { n.dd = [dx / d, dy / d]; lineShot(n.x, n.y - 30, Math.atan2(dy, dx), 600, .9, 2); tone(100, 200, .7, 'sawtooth', .06); } } }
    // 盾の突進：穴の上を通ると落ちてはまる（弱い）
    else if (n.st === 'charge') { if (n.t > .9) { const sp = p >= 3 ? 420 : 360, st2 = sp * dt, nx = n.x + n.dd[0] * st2, ny = n.y + n.dd[1] * st2, c = at(nx / TS | 0, (ny - 4) / TS | 0);
        if (c === 'O' || c === 'H') { n.x = TC(nx / TS | 0); n.y = TC((ny - 4) / TS | 0) + 6; sink15(n); return; }
        const ox = n.x, oy = n.y; move(n, n.dd[0] * st2, n.dd[1] * st2, 26); if (Math.hypot(girl.x - n.x, girl.y - n.y) < 42) hurtGirl(2, n.x, n.y);
        if (Math.hypot(n.x - ox, n.y - oy) < st2 * .3 || n.t > 2.4) { n.st = 'reel'; n.t = 0; SFX.slam(); shake = 8; n.door = 2; } } }
    else if (n.st === 'reel') { if (n.t > (p >= 3 ? .8 : 1.2)) { n.st = 'idle'; n.cd = .5; } }
    // 金貨の大砲：胴の扉が開いて、金貨を扇に撃つ（扉が開いている間は弱い）
    else if (n.st === 'coins') { n.door = Math.max(n.door, .3); const N = 5 + p * 2; if (n.t > .6 && n.did < 2 + (p >= 3)) { const k2 = n.did; n.did++; n.t = .3; const a = Math.atan2(girl.y - 16 - (n.y - 44), girl.x - n.x); for (let k = 0; k < N; k++) { const o = (k - (N - 1) / 2) * .14 + (k2 % 2) * .07; fshot(n.x, n.y - 44, Math.cos(a + o) * 170, Math.sin(a + o) * 170, { col: '#ffd27a', r: 5 }); } SFX.boom(); } if (n.did >= 2 + (p >= 3) && n.t > .7) { n.st = 'idle'; n.cd = .7; n.door = 1.2; } }
    // 大剣のなぎ払い
    else if (n.st === 'sweep') { if (n.t > .5 && !n.did) { n.did = 1; const a0 = Math.atan2(dy, dx) - 1.2; sweepBeam(n.x, n.y - 40, 170, a0, 2.4, 1, 2); SFX.swing(); } if (n.t > 1.6) { n.st = 'idle'; n.cd = .6; } }
    // 足踏み：衝撃で、少女のまわりの崩れる床がまとめて崩れる（穴ができる＝誘い込む好機）
    else if (n.st === 'slam') { if (n.t > .8 && !n.did) { n.did = 1; SFX.slam(); shake = 9; shockwave(n.x, n.y, 300, 160, 1); if (d < 70) hurtGirl(2, n.x, n.y);
        const gx = girl.x / TS | 0, gy = (girl.y - 4) / TS | 0, nx = n.x / TS | 0, ny = (n.y - 4) / TS | 0; for (let y = gy - 4; y <= gy + 4; y++) for (let x = gx - 4; x <= gx + 4; x++) if (at(x, y) === 'u' && !(Math.abs(x - nx) <= 1 && Math.abs(y - ny) <= 1)) S15.crumb[x + ',' + y] = Math.max(S15.crumb[x + ',' + y] || 0, .55); }
      if (n.t > 1.5) { n.st = 'idle'; n.cd = .6; } }
    // 黄金の雨（第2段階から）
    else if (n.st === 'rain') { if (!n.did) { n.did = 1; const pts = []; for (let k = 0; k < 6 + p * 3; k++) pts.push([TC(A[0] + 1 + Math.random() * (A[2] - A[0] - 2)), TC(A[1] + 2 + Math.random() * (A[3] - A[1] - 2))]); pts.push([girl.x, girl.y]); eruptAt(pts, 26, 1, 1, '#ffd27a'); } if (n.t > 1.6) { n.st = 'idle'; n.cd = .6; } }
    n.x = Math.max((A[0] + 1.5) * TS, Math.min((A[2] - .5) * TS, n.x)); n.y = Math.max((A[1] + 2.5) * TS, Math.min((A[3] + .5) * TS, n.y));
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, sk = n.st === 'sunk' ? Math.min(1, n.t * 4) * 30 : n.st === 'climb' ? (1 - n.t / .6) * 30 : 0;
    if (n.st === 'charge' && n.t < .9) { g.strokeStyle = `rgba(255,200,80,${.15 + .4 * n.t})`; g.lineWidth = 34; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + n.dd[0] * 600, y - 30 + n.dd[1] * 600); g.stroke(); }
    if (!sk) { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y, 34, 11, 0, 0, 7); g.fill(); }
    g.save(); if (sk) { g.beginPath(); g.rect(x - 80, y - 160, 160, 160 - 2); g.clip(); }
    flashDraw(() => {
      if (dead) { g.fillStyle = '#5a4a2a'; g.fillRect(x - 30, y - 18, 60, 16); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(x, y - 18, 12, Math.PI, 0); g.fill(); return; }
      const Y = y + sk, step = n.st === 'idle' ? Math.sin(time * 5) * 2 : 0;
      for (const s2 of [-1, 1]) { g.fillStyle = '#4a4a58'; g.fillRect(x + s2 * 13 - 8 + step * s2, Y - 26, 16, 26); g.fillStyle = '#c8a050'; g.fillRect(x + s2 * 13 - 9 + step * s2, Y - 6, 18, 6); }
      // 胴：金庫の扉。開くと中に金貨の砲
      const by = Y - 26; g.fillStyle = '#5a5a68'; g.fillRect(x - 28, by - 54, 56, 54); g.fillStyle = '#7a7a8a'; g.fillRect(x - 28, by - 54, 56, 4); g.fillStyle = '#c8a050'; g.fillRect(x - 30, by - 54, 4, 54); g.fillRect(x + 26, by - 54, 4, 54);
      const op = n.door > 0 || n.st === 'coins' ? 1 : 0; if (op) { g.fillStyle = '#1a1018'; g.beginPath(); g.arc(x, by - 26, 17, 0, 7); g.fill(); g.fillStyle = '#ffd27a'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x - 8 + (k % 3) * 8, by - 30 + (k / 3 | 0) * 8, 3, 0, 7); g.fill(); } g.fillStyle = '#4a4a58'; g.fillRect(x - 36, by - 40, 10, 30); }
      else { g.fillStyle = '#4a4a58'; g.beginPath(); g.arc(x, by - 26, 17, 0, 7); g.fill(); g.strokeStyle = '#c8a050'; g.lineWidth = 2; g.beginPath(); g.arc(x, by - 26, 17, 0, 7); g.stroke(); g.save(); g.translate(x, by - 26); g.rotate(time * .5); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillStyle = '#c8a050'; g.fillRect(-2, -14, 4, 10); } g.restore(); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, by - 26, 4, 0, 7); g.fill(); }
      // 兜と盾と大剣
      g.fillStyle = '#6a6a7a'; g.fillRect(x - 14, by - 76, 28, 22); g.fillStyle = '#c8a050'; g.fillRect(x - 16, by - 80, 32, 5); g.fillRect(x - 2, by - 90, 4, 12); g.fillStyle = '#1a1018'; g.fillRect(x - 10, by - 68, 20, 4); g.fillStyle = n.st === 'charge' ? '#ff5a3a' : '#ffd166'; g.fillRect(x - 8, by - 67, 5, 2); g.fillRect(x + 3, by - 67, 5, 2);
      const sx = x - n.face * 34; g.fillStyle = '#8a6a2a'; g.beginPath(); g.moveTo(sx - 12, by - 60); g.lineTo(sx + 12, by - 60); g.lineTo(sx + 12, by - 20); g.lineTo(sx, by - 8); g.lineTo(sx - 12, by - 20); g.closePath(); g.fill(); g.fillStyle = '#c8a050'; g.fillRect(sx - 2, by - 56, 4, 40); g.fillRect(sx - 10, by - 42, 20, 4);
      const ang = n.st === 'sweep' && n.t > .5 ? Math.atan2(girl.y - y, girl.x - x) - 1.2 + Math.min(1, (n.t - .5) / 1) * 2.4 : -1.2 * n.face; g.save(); g.translate(x + n.face * 30, by - 40); g.rotate(ang); g.fillStyle = '#d8dce8'; g.fillRect(0, -3, 70, 6); g.fillStyle = '#ffffff'; g.fillRect(4, -3, 62, 1); g.fillStyle = '#c8a050'; g.fillRect(-4, -8, 6, 16); g.restore();
    }, n.flash > 0);
    g.restore();
    if (n.st === 'sunk' && !dead) { g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.ellipse(x, y, 40, 12, 0, 0, 7); g.fill(); stars(x, y - 60); }
    if (n.st === 'reel' && !dead) stars(x, y - 100);
  },
  defeat(n) { bossDown(n); },
};

defineStage(15, {
  build: build15, start: [7, 25], cp: [4.5, 20.6], benches: [[3, 19, 4.5, 20.6], [17, 3, 18.5, 4.6]],
  loot: { '12,29': 'card', '39,21': 'w:rocket_8', '17,10': 'card', '43,3': 'goldgear', '60,21': 'card' },
  spawn(E) {
    E(makeMimic, [[34, 15], [22, 29], [29, 9], [42, 4], [8, 20], [38, 29]]);
    E(makeCoinroll, [[20, 17], [30, 20], [35, 28], [24, 6], [42, 8], [10, 27]]);
    E(makeSentry, [[19, 24], [39, 16]]); E(makeBat, [[28, 16], [20, 5], [44, 6]]); E(makeSpider, [[12, 21]]);
  },
  mid: { make: makeGoldgolem, at: [54, 11] }, boss: { make: makeVaultlord, at: [44, 37] }, arena: ARENA15, needMid: true, stairs: [44, 32],
  lantern: 130, ambient: .3, tint: 'rgba(160,120,40,.07)',
  solid: s15solid, sight: s15sight, tile: s15tile,
  onStart() { S15.crumb = {}; S15.hole = {}; S15.safe = [girl.x, girl.y]; },
  onRespawn() { for (const k in S15.hole) { const [x, y] = k.split(',').map(Number); if (MAP[y][x] === 'O') MAP[y][x] = 'u'; } S15.hole = {}; S15.crumb = {}; dirty = true; S15.safe = [girl.x, girl.y]; },
  update(dt) {
    // 穴は時間で元に戻る（上に誰かいたら少し待つ）
    let nR = 0; for (const k in S15.hole) { S15.hole[k] -= dt; if (S15.hole[k] <= 0) { if (nR >= 2) continue; const [x, y] = k.split(',').map(Number); if (enemies.some(n => n.hp > 0 && (n.x / TS | 0) === x && ((n.y - 4) / TS | 0) === y)) { S15.hole[k] = .5; continue; } nR++; MAP[y][x] = 'u'; delete S15.hole[k]; dirty = dirty || 'lite'; if (typeof reachT !== 'undefined') reachT = -1; } }
    // ひびの床：乗っている間に時間がたまり、0.9秒で崩れる
    if (mode === 'play') { const gx = girl.x / TS | 0, gy = (girl.y - 4) / TS | 0; if (at(gx, gy) === 'u') S15.crumb[gx + ',' + gy] = (S15.crumb[gx + ',' + gy] || 0) + dt; else if (!solidAt(gx, gy)) S15.safe = [girl.x, girl.y]; }
    let nC = 0; // 一コマに崩すのは2枚まで（まとめて崩れるときは、さざ波のように順に落ちる）
    for (const k in S15.crumb) { const [x, y] = k.split(',').map(Number); if (at(x, y) !== 'u') { delete S15.crumb[k]; continue; } const gx = girl.x / TS | 0, gy = (girl.y - 4) / TS | 0; if (!(gx === x && gy === y) && S15.crumb[k] < .55) S15.crumb[k] = Math.max(0, S15.crumb[k] - dt * .5); if (S15.crumb[k] >= .9) { if (nC++ < 2) collapse15(x, y); } else if (S15.crumb[k] >= .55) S15.crumb[k] += dt; }
  },
  objs(objs) {
    // 崩れかけの床：揺れて、砂がこぼれる
    for (const k in S15.crumb) { const v = S15.crumb[k]; if (v < .1) continue; const [x, y] = k.split(',').map(Number); objs.push({ y: y * TS, d: () => { const X = x * TS + Math.sin(time * 50) * v * 3, Y = y * TS; g.strokeStyle = `rgba(30,20,10,${Math.min(1, v * 1.6)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(X + 2, Y + 8); g.lineTo(X + 16, Y + 16); g.lineTo(X + 30, Y + 6); g.moveTo(X + 16, Y + 16); g.lineTo(X + 12, Y + 30); g.stroke(); if (Math.random() < .3) parts.push({ x: X + Math.random() * TS, y: Y + TS * .6, vx: 0, vy: 30, life: .3, col: '#9a7a32', g: 120 }); } }); }
  },
  lights(L) { },
  glow(G) { const n = enemies.find(e => e.kind === 'vaultlord' && e.hp > 0); if (n && (n.door > 0 || n.st === 'coins')) G.push({ x: n.x, y: n.y - 70, r: 30, c: 'rgba(255,210,122,.35)' }); },
});
