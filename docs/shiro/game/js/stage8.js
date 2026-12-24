// 夜明けの城 — ステージ8「酒蔵」
// 樽の通り道（壁の口から樽が転がってくる）・発酵ガス（中にいると眠く足が遅くなる。火が付くと爆発）・積み樽の壁（爆発でしか崩れない）。
// ガスへの火の付け方：燃える炭を持って E で投げ込む（少しして爆発するので離れる）／火の攻撃／爆発。
// 中ボス：樽転がし（丸まって転がり、壁で跳ね返る）。ボス：大醸造機（自分の出したガスの爆発に巻き込まれると止まる）
'use strict';
const S8 = { burnt: {}, barrels: [], puffs: [], lanes: [], fuse: [] };
// 樽の通り道。wide は通路いっぱいの大樽（壁のくぼみに逃げ込む）。stop まで転がると止まって割れる
const LANES8 = [
  { x0: 59, y0: 4, cy: 4.5, dx: -1, dy: 0, ph: 0, wide: 58, yr: [3, 6], stop: 11 },
  { x0: 4, y0: 12, cy: 12.6, dx: 1, dy: 0, ph: 1.4, wide: 58, yr: [11, 14], stop: 61 },
  { x0: 9, y0: 35, dx: 1, dy: 0, ph: .3, arena: 1 }, { x0: 60, y0: 41, dx: -1, dy: 0, ph: 2, arena: 1 },
];
const ARENA8 = [8, 31, 61, 44];
// 地図：北西の入口 → 樽の大通路（東から大樽が転がる。南のくぼみに逃げる）→ 第二通路（西から大樽。発酵ガスと積み樽の壁）
//       → 西の樽置き場（樽転がし）→ 控えの間 → 南の醸造場（大醸造機）。樽置き場の南に、ガスと積み樽で閉じた小部屋
function build8() {
  const m = blankMap(64, 46);
  room(m, 2, 2, 9, 9); m[3][3] = 'W'; m[2][6] = 'T'; fillM(m, 10, 3, 10, 6, '.');
  room(m, 11, 2, 59, 6); m[4][60] = m[5][60] = 'Q'; for (const x of [20, 30, 40, 50]) m[2][x] = 'T';
  for (const x of [16, 21, 26, 31, 36, 41, 46, 51]) fillM(m, x, 7, x + 1, 8, '.'); // 大樽よけのくぼみ（5マスおき）
  
  room(m, 4, 10, 61, 14); m[12][3] = m[13][3] = 'Q'; for (const x of [8, 12, 18, 24, 29, 35, 40, 46, 52, 57]) fillM(m, x, 15, x + 1, 16, '.'); m[15][41] = 'h';
  fillM(m, 14, 11, 17, 14, 'G'); fillM(m, 32, 11, 33, 14, 'K'); fillM(m, 34, 11, 37, 14, 'G'); fillM(m, 46, 11, 49, 14, 'G');
  
  room(m, 2, 18, 44, 29); for (const x of [10, 22, 34]) m[18][x] = 'T';
  for (const [x, y] of [[12, 21], [13, 21], [12, 22], [30, 26], [31, 26], [31, 27], [38, 21], [39, 21], [20, 28], [21, 28]]) m[y][x] = 'k';
  fillM(m, 45, 22, 47, 25, '.'); fillM(m, 46, 22, 46, 25, 'Z');
  room(m, 48, 18, 58, 29); m[19][49] = 'W'; m[18][53] = 'T'; m[28][57] = 'h';
   room(m, 8, 31, 61, 44); m[35][8] = 'Q'; m[41][62] = 'Q'; m[43][9] = 'h'; m[33][60] = 'h'; for (const x of [16, 28, 40, 52]) m[31][x] = 'T';
  // 閉じた小部屋：ガスに火を付けると、隣の積み樽が崩れる
   room(m, 2, 31, 6, 44); m[33][5] = 'h'; fillM(m, 2, 38, 6, 39, 'G'); fillM(m, 2, 40, 6, 40, 'K');
  for (const [x, y] of [[3, 43], [17, 8], [47, 8], [25, 16], [57, 20]]) m[y][x] = 'c';
  for (const [x, y] of [[8, 9], [37, 8], [61, 14], [43, 19], [3, 28], [58, 28], [60, 44]]) m[y][x] = 'o';
  for (const [x, y] of [[2, 9], [27, 8], [53, 16], [40, 28], [9, 33], [9, 44]]) m[y][x] = 'k';
  // 部屋どうしをつなぐ通り道（部屋の壁を描いたあとで開ける）
  fillM(m, 56, 7, 58, 10, '.'); fillM(m, 5, 15, 7, 18, '.'); fillM(m, 52, 30, 54, 31, '.'); fillM(m, 3, 30, 4, 31, '.');
  return m;
}
const s8solid = c => c === 'G' ? false : c === 'K' || c === 'Q' ? true : undefined;
const s8sight = c => c === 'G' ? false : c === 'K' ? true : undefined;
function s8tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === 'G') { floorTile(gg, x, y, 'rgba(90,60,30,.3)'); return true; }
  if (c === 'K') { floorTile(gg, x, y); for (const [ox, oy] of [[0, 16], [16, 16], [8, 2]]) { gg.fillStyle = '#6a4428'; gg.fillRect(X + ox, Y + oy - 8, 16, 14); gg.fillStyle = '#8a5a32'; gg.fillRect(X + ox + 1, Y + oy - 7, 14, 3); gg.fillStyle = '#3a2a1a'; gg.fillRect(X + ox, Y + oy - 2, 16, 2); } return true; }
  if (c === 'Q') { wallTile(gg, x, y); gg.fillStyle = '#1a1210'; gg.fillRect(X + 4, Y + 6, 24, 22); gg.fillStyle = '#5a3a22'; gg.fillRect(X + 2, Y + 4, 28, 3); return true; }
  return false;
}
// ---- ガス ----
const gasAt = (tx, ty) => at(tx, ty) === 'G' && !(S8.burnt[tx + ',' + ty] > 0);
function gasGroup(tx, ty) { const st = [[tx, ty]], seen = new Set(), out = []; while (st.length) { const [x, y] = st.pop(), k = x + ',' + y; if (seen.has(k) || !gasAt(x, y)) continue; seen.add(k); out.push([x, y]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) st.push([x + dx, y + dy]); } return out; }
function blastAt(x, y, R, big) {
  if (window.secretExplode) secretExplode(x, y, R);
  SFX.boom(); shake = Math.max(shake, big ? 10 : 7); rings.push({ x, y, r: R, t: 0, dur: .4, wave: true }); for (let k = 0; k < 16; k++) sparks(x, y - 6, k % 2 ? '#a8e060' : '#ffb060', 1);
  if (Math.hypot(girl.x - x, (girl.y - y) * 1.1) < R) hurtGirl(3, x, y);
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n); if (Math.hypot(h.x - x, h.y - y) < R + h.r + (n.kind === 'brewer' ? 60 : 0)) { if (n.kind === 'brewer') { n.stall = 3.5; damage(n, 1500, x, y, 'bomb'); } else if (!isBig(n)) damage(n, 260, x, y, 'bomb'); else damage(n, 300, x, y, 'bomb'); } }
  for (let ty = (y - R) / TS | 0; ty <= (y + R) / TS; ty++) for (let tx = (x - R) / TS | 0; tx <= (x + R) / TS; tx++) { if (at(tx, ty) === 'K') { clearGroup(tx, ty, 'K'); SFX.gate(); } if ('ock'.includes(at(tx, ty))) hitProp(tx, ty); }
}
function ignite(tx, ty) {
  const grp = gasGroup(tx, ty); if (!grp.length) return;
  grp.forEach(([x, y], i) => { S8.burnt[x + ',' + y] = 14; if (i % 3 === 0) later(i * .02, () => blastAt(TC(x), TC(y), 44)); });
  // 隣の積み樽も崩れる
  for (const [x, y] of grp) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(x + dx, y + dy) === 'K') { clearGroup(x + dx, y + dy, 'K'); SFX.gate(); }
}
function igniteNear(px, py, R) {
  for (let ty = (py - R) / TS | 0; ty <= (py + R) / TS; ty++) for (let tx = (px - R) / TS | 0; tx <= (px + R) / TS; tx++) if (gasAt(tx, ty)) { ignite(tx, ty); return; }
  for (const p of S8.puffs) if (!p.boom && Math.hypot(p.x - px, p.y - py) < p.r + R) { p.boom = true; blastAt(p.x, p.y, p.r + 20, true); }
}
function rollBarrel(x, y, vx, vy, from, L) { const yr = L && L.yr; S8.barrels.push({ x, y: yr ? (yr[0] + yr[1] + 1) / 2 * TS : y, vx, vy, t: 0, hit: false, from, wide: L && L.wide || 0, yTop: yr ? yr[0] * TS : 0, yBot: yr ? (yr[1] + 1) * TS : 0, stop: L && L.stop != null ? TC(L.stop) : null }); }

// ================= 雑魚 =================
window.makeCorker = (x, y) => mk('corker', x, y, 16);
window.makeTapster = (x, y) => mk('tapster', x, y, 34, { thr: 1.5 });
FOES.corker = {
  kb: 80, fade: 1, hit: n => ({ x: n.x, y: n.y - 8, r: 9 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'idle') { if (seesGirl(n, 220)) n.st = 'run'; return; }
    n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'run') { move(n, dx / d * 95 * dt, dy / d * 95 * dt, 6); n.cd -= dt; if (d < 90 && n.cd <= 0) { n.st = 'aim'; n.t = 0; n.dd = [dx / d, dy / d]; } }
    else if (n.st === 'aim') { if (n.t > .45) { n.st = 'lunge'; n.t = 0; SFX.swing(); } }
    else if (n.st === 'lunge') { const hit = move(n, n.dd[0] * 300 * dt, n.dd[1] * 300 * dt, 6); if (d < 18 && !n.bit) { n.bit = 1; hurtGirl(1, n.x, n.y); } if (hit || n.t > .35) { n.st = 'run'; n.cd = 1.4; n.bit = 0; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; shadow(x, y, 8);
    flashDraw(() => {
      if (dead) { g.fillStyle = '#5a3a22'; g.fillRect(x - 8, y - 4, 16, 4); return; }
      if (n.st === 'aim') { g.strokeStyle = `rgba(255,90,60,${(n.t * 12 | 0) % 2 ? .6 : .3})`; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + n.dd[0] * 90, y - 6 + n.dd[1] * 90); g.stroke(); }
      g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(x, y - 9, 10, 7, 0, 0, 7); g.fill(); g.fillStyle = '#9a6a3a'; g.fillRect(x - 6, y - 14, 4, 3);
      g.strokeStyle = '#b8c0d0'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(x + n.face * (8 + k * 3), y - 9 + (k % 2 ? 3 : -3)); g.stroke();
      g.fillStyle = '#2a1a10'; for (let k = 0; k < 3; k++) g.fillRect(x - 7 + k * 6, y - 3, 2, 3); g.fillStyle = '#ffd27a'; g.fillRect(x + n.face * 5, y - 12, 2, 2);
    }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 5, 14); cardDrop(n, .06); },
};
FOES.tapster = {
  kb: 40, fade: 1, hit: n => ({ x: n.x, y: n.y - 24, r: 12 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.thr -= dt;
    if (n.st === 'idle') { if (seesGirl(n, 240)) n.st = 'walk'; return; }
    n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'walk') { if (d > 140) move(n, dx / d * 36 * dt, dy / d * 36 * dt, 8); else if (d < 80) move(n, -dx / d * 30 * dt, -dy / d * 30 * dt, 8); if (d < 24 && n.cd <= 0) { hurtGirl(1, n.x, n.y); n.cd = 1; } n.cd -= dt; if (n.thr <= 0 && d < 280) { n.st = 'lift'; n.t = 0; } }
    else if (n.st === 'lift') { if (n.t > .6) { rollBarrel(n.x + n.face * 14, n.y, dx / d * 170, dy / d * 170, n); SFX.thunk(); n.st = 'walk'; n.thr = 3.2; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, f = n.face; shadow(x, y, 10);
    flashDraw(() => {
      if (dead) { g.fillStyle = '#5a4430'; g.fillRect(x - 12, y - 6, 24, 6); return; }
      const st = Math.sin(n.t * 8) * 2; g.fillStyle = '#3a2a1e'; g.fillRect(x - 6 + st, y - 12, 5, 12); g.fillRect(x + 1 - st, y - 12, 5, 12);
      g.fillStyle = '#6a5a4a'; g.fillRect(x - 9, y - 32, 18, 21); g.fillStyle = '#8a3a2a'; g.fillRect(x - 9, y - 24, 18, 4);
      /* 酒蔵の職人：革の前掛け・ひげ・帽子・腰の木槌 */ g.fillStyle = '#a8703c'; g.fillRect(x - 6 + f, y - 29, 12, 17); g.fillStyle = '#7a4a24'; g.fillRect(x - 6 + f, y - 21, 12, 2); g.fillStyle = '#e8e0d0'; g.fillRect(x - 11, y - 31, 4, 12); g.fillRect(x + 7, y - 31, 4, 12); g.fillStyle = '#d8b088'; g.fillRect(x - 11, y - 20, 4, 4); g.fillRect(x + 7, y - 20, 4, 4);
      g.fillStyle = '#d8b088'; g.beginPath(); g.ellipse(x, y - 38, 7, 7, 0, 0, 7); g.fill(); g.fillStyle = '#8a3a1c'; g.beginPath(); g.ellipse(x + f, y - 33, 6.5, 4.5, 0, 0, 7); g.fill(); g.fillStyle = '#d8b088'; g.fillRect(x + f * 5 - 1, y - 38, 3, 3); g.fillStyle = '#2a1a10'; g.fillRect(x + f * 2, y - 40, 2, 2); g.fillStyle = '#4a5a3a'; g.fillRect(x - 8, y - 45, 16, 4); g.fillRect(x - 6, y - 48, 12, 4); g.fillStyle = '#c8a050'; g.fillRect(x - 6, y - 45, 12, 1);
      if (n.st === 'lift' || n.thr < .6) { const up = n.st === 'lift' ? Math.min(1, n.t / .6) : 0; g.fillStyle = '#6a4428'; g.fillRect(x - 9, y - 58 - up * 4, 18, 16); g.fillStyle = '#3a2a1a'; g.fillRect(x - 9, y - 52 - up * 4, 18, 2); }
    }, n.flash > 0);
  },
  defeat(n) { SFX.thunk(); n.st = 'dead'; lootMats(n, 7, 18); cardDrop(n, .1); },
};

// ================= 中ボス：樽転がし =================
window.makeBarrelGolem = (x, y) => mk('barrelgolem', x, y, 9000, { st: 'sleep', dd: [1, 0], bounce: 0 });
FOES.barrelgolem = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [10, ['corker', 'corker']], [7, ['corker', 'tapster']]] },
  hit: n => ({ x: n.x, y: n.y - 26, r: 24 }),
  armor: n => n.st === 'dizzy' ? { mul: 1.8, armored: false } : n.st === 'roll' ? { mul: .3, armored: true } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1.1) { n.st = 'walk'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3;
    if (n.st !== 'roll') n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'walk') { if (d > 70) move(n, dx / d * 45 * dt, dy / d * 45 * dt, 18); if (d < 34) hurtGirl(1, n.x, n.y); n.cd -= dt;
      if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); if (r < .45) { n.st = 'curl'; n.dd = [dx / d, dy / d]; SFX.alert(); } else if (r < .7) n.st = 'slam'; else n.st = 'throw'; } }
    else if (n.st === 'curl') { if (n.t < .5) n.dd = [dx / d, dy / d]; if (n.t > .8) { n.st = 'roll'; n.t = 0; n.bounce = p >= 3 ? 4 : 3; SFX.stomp(); } }
    else if (n.st === 'roll') { const hit = move(n, n.dd[0] * 290 * dt, n.dd[1] * 290 * dt, 18); if (d < 34 && !(n.hitT > 0)) { hurtGirl(2, n.x, n.y); n.hitT = .6; } n.hitT -= dt;
      if (hit) { shake = 5; SFX.thunk(); if (--n.bounce <= 0) { n.st = 'dizzy'; n.t = 0; SFX.slam(); } else { const a = Math.atan2(girl.y - n.y, girl.x - n.x) + (Math.random() - .5) * .6; n.dd = [Math.cos(a), Math.sin(a)]; } } }
    else if (n.st === 'dizzy') { if (n.t > 2) { n.st = 'walk'; n.cd = .8; } }
    else if (n.st === 'slam') { if (n.t > .7 && !n.did) { n.did = 1; SFX.slam(); shake = 6; const pts = []; for (let k = 0; k < 8 + p * 2; k++) { const a = k / (8 + p * 2) * 6.28, rr = 60 + (k % 2) * 40; pts.push([n.x + Math.cos(a) * rr, n.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 26, .5, 1, '#c8a070'); } if (n.t > 1.5) { n.st = 'walk'; n.cd = 1; } }
    else if (n.st === 'throw') { if (n.t > .6 && !n.did) { n.did = 1; for (const o of p >= 2 ? [-.25, 0, .25] : [0]) { const a = Math.atan2(dy, dx) + o; rollBarrel(n.x, n.y, Math.cos(a) * 190, Math.sin(a) * 190, n); } SFX.thunk(); } if (n.t > 1.1) { n.st = 'walk'; n.cd = 1; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, f = n.face;
    if (n.st === 'curl') { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * Math.min(1, n.t / .6)})`; g.lineWidth = 20; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + n.dd[0] * 240, y - 8 + n.dd[1] * 240); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 26, 8, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#5a3a22'; g.fillRect(x - 26, y - 10, 52, 10); for (let k = 0; k < 3; k++) { g.fillStyle = '#3a2a1a'; g.fillRect(x - 24 + k * 18, y - 10, 2, 10); } return; }
      if (n.st === 'roll' || n.st === 'curl') { g.save(); g.translate(x, y - 22); g.rotate(n.st === 'roll' ? time * 14 * (n.dd[0] >= 0 ? 1 : -1) : 0); g.fillStyle = '#7a4a28'; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, 0, 8 + k * 7, 0, 7); g.stroke(); } g.fillStyle = '#c8a050'; g.fillRect(-2, -22, 4, 44); g.restore(); return; }
      g.fillStyle = '#3a2a1a'; g.fillRect(x - 16, y - 16, 10, 16); g.fillRect(x + 6, y - 16, 10, 16);
      g.fillStyle = '#7a4a28'; g.fillRect(x - 24, y - 52, 48, 38); g.fillStyle = '#3a2a1a'; for (let k = 0; k < 3; k++) g.fillRect(x - 24, y - 48 + k * 12, 48, 3); g.fillStyle = '#9a6a3a'; g.fillRect(x - 24, y - 52, 48, 4);
      g.fillStyle = '#5a3a22'; g.fillRect(x - 32, y - 46, 9, 24); g.fillRect(x + 23, y - 46, 9, 24);
      g.fillStyle = '#ffd27a'; g.fillRect(x + f * 8 - 2, y - 40, 4, 4); g.fillRect(x + f * 16 - 2, y - 40, 4, 4);
    }, n.flash > 0);
    if (n.st === 'dizzy' && !dead) stars(x, y - 62);
  },
  defeat(n) { midDefeat(n, 'twinbow_6'); },
};

// ================= ボス：大樽の親方（転がりまわる大樽） =================
// 立ち上がっては倒れ込み、壁に跳ね返りながら転がりまわる。壁に何度もぶつかると目を回す（弱る）。
// 発酵ガスに火を付けて巻きこむと、長く目を回して大きく弱る（いままでどおり）
window.makeBrewer = (x, y) => ({ kind: 'brewer', x, y, hx: x, hy: y, hp: 34000, maxHp: 34000, st: 'sleep', t: 0, cd: 2, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, stall: 0, dizzy: 0, roll: 0, rp: 0, ra: 0, h: 0 });
const BR8R = 34; // 大樽の半径
function rollStep8(n, dt) {
  // 縦と横を別々に動かし、ぶつかった向きだけ跳ね返す
  let bounced = false;
  for (let s2 = 0; s2 < 2; s2++) { const sx = n.rvx * dt / 2, sy = n.rvy * dt / 2;
    if (move(n, sx, 0, BR8R - 6)) { n.rvx = -n.rvx; bounced = true; }
    if (move(n, 0, sy, BR8R - 6)) { n.rvy = -n.rvy; bounced = true; } }
  n.rp += Math.hypot(n.rvx, n.rvy) * dt / BR8R; n.ra = Math.atan2(n.rvy, n.rvx);
  return bounced;
}
function aimRoll8(n, spd, lead) { const tx = girl.x + (lead ? girl.vx || 0 : 0) * .3, ty = girl.y, a = Math.atan2(ty - n.y, tx - n.x); n.rvx = Math.cos(a) * spd; n.rvy = Math.sin(a) * spd; n.ra = a; }
FOES.brewer = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[12, ['corker', 'corker']], [9, ['corker', 'tapster']], [7, ['corker', 'corker', 'tapster']]] },
  hit: n => ({ x: n.x, y: n.y - 30 - n.h, r: 38 }),
  armor: n => n.stall > 0 ? { mul: 1.9, armored: false } : n.dizzy > 0 ? { mul: 1.25, armored: false } : n.st === 'roll' || n.st === 'hop' ? { mul: .25, armored: true } : { mul: .45, armored: true },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.stall = Math.max(0, n.stall - dt); n.dizzy = Math.max(0, n.dizzy - dt);
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 3; k++) tone(90, 60, .9, 'sawtooth', .08, k * .35); } return; }
    if (n.st === 'wake') { if (n.t > 1.5) { n.st = 'idle'; n.cd = .6; } return; }
    if (n.stall > 0 || n.dizzy > 0) { n.st = 'idle'; n.h = 0; n.cd = Math.max(n.cd, .4); if (Math.random() < .3) steam(n.x + (Math.random() - .5) * 60, n.y - 60); return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    const ROLL = [0, 360, 450, 540][p];
    if (n.st === 'idle') { n.cd -= dt; if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random();
        n.st = r < .5 ? 'tip' : r < .64 ? 'hop' : r < .76 ? 'spin' : r < .86 ? 'puff' : r < .94 ? 'spark' : 'bottles';
        if (n.st === 'tip') { n.bounce = 1 + p; aimRoll8(n, ROLL, p >= 2); }
        if (n.st === 'hop') { n.hops = p; n.hx0 = n.x; n.hy0 = n.y; n.tx = girl.x; n.ty = girl.y; rings.push({ x: n.tx, y: n.ty, r: 60, t: 0, dur: .75, warn: true }); } } }
    // 倒れこむ前の身ぶるい（転がる向きの床に土ぼこり）
    else if (n.st === 'tip') { if (Math.random() < .5) parts.push({ x: n.x + Math.cos(n.ra) * 36, y: n.y, vx: (Math.random() - .5) * 60, vy: -20, life: .5, col: 'rgba(140,110,80,.6)', g: 0 });
      if (n.t > (p >= 3 ? .35 : .5)) { n.st = 'roll'; n.t = 0; n.tr = 0; SFX.wind(); noise(.4, .06, 200); } }
    else if (n.st === 'roll') {
      if (rollStep8(n, dt)) { shake = Math.max(shake, 6); SFX.slam(); for (let k = 0; k < 10; k++) sparks(n.x, n.y - 20, k % 2 ? '#8a5a34' : '#c8a050', 1);
        n.bounce--;
        // 跳ね返ると、少女のほうへ向き直す（体力が減るほど正確に）
        if (n.bounce > 0) { const a = Math.atan2(girl.y - n.y, girl.x - n.x), b = Math.atan2(n.rvy, n.rvx), w = p >= 3 ? .8 : p >= 2 ? .55 : .3, c = b + Math.atan2(Math.sin(a - b), Math.cos(a - b)) * w; n.rvx = Math.cos(c) * ROLL; n.rvy = Math.sin(c) * ROLL;
          // 体力が減ると、ぶつかるたびに酒のしぶき（たまを周りへ）
          if (p >= 2) { const N = p >= 3 ? 12 : 8; for (let k = 0; k < N; k++) { const a2 = k / N * 6.28 + Math.random() * .2; fshot(n.x, n.y - 20, Math.cos(a2) * 150, Math.sin(a2) * 150, { col: '#e8c060', r: 5 }); } } }
        else { n.st = 'idle'; n.h = 0; n.dizzy = p >= 3 ? 1.0 : 1.4; n.cd = .3; shake = 9; rings.push({ x: n.x, y: n.y, r: 70, t: 0, dur: .3, wave: true }); } }
      // 転がりながら、小さな樽をはじき出す（横へ）・ガスを残す
      n.tr += dt; if (p >= 2 && n.tr > (p >= 3 ? .22 : .32)) { n.tr = 0; const sgn = Math.random() < .5 ? -1 : 1, px = -n.rvy, py = n.rvx, l = Math.hypot(px, py) || 1; fshot(n.x, n.y - 20, px / l * 170 * sgn, py / l * 170 * sgn, { col: '#c8a050', r: 6 }); }
      if (p >= 3 && Math.random() < dt * 1.2 && S8.puffs.length < 10) S8.puffs.push({ x: n.x, y: n.y, r: 30, t: 0, life: 10, boom: false });
      if (d < BR8R + 10) hurtGirl(2, n.x, n.y);
      if (n.t > 9) { n.st = 'idle'; n.cd = .5; } }
    // 跳ねてのしかかる（体力が減ると続けて何度も）
    else if (n.st === 'hop') { const T = .75, k = Math.min(1, n.t / T); n.x = n.hx0 + (n.tx - n.hx0) * k; n.y = n.hy0 + (n.ty - n.hy0) * k; n.h = Math.sin(k * Math.PI) * 120; n.rp += dt * 8;
      if (n.t >= T) { n.h = 0; while (solidAt(n.x / TS | 0, n.y / TS | 0)) n.y -= 4; SFX.slam(); shake = 10; rings.push({ x: n.x, y: n.y, r: 66, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 66) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, 200, 170, 1);
        const N = 6 + p * 2; for (let q = 0; q < N; q++) { const a = q / N * 6.28; fshot(n.x, n.y - 16, Math.cos(a) * 130, Math.sin(a) * 130, { col: '#e8c060', r: 5 }); }
        n.hops--; if (n.hops > 0) { n.t = -.25; n.hx0 = n.x; n.hy0 = n.y; n.tx = girl.x; n.ty = girl.y; rings.push({ x: n.tx, y: n.ty, r: 60, t: 0, dur: 1, warn: true }); } else { n.st = 'idle'; n.cd = p >= 3 ? .4 : .7; } } }
    // その場でぐるぐる回って、酒をまき散らす（うずまき）
    else if (n.st === 'spin') { n.rp += dt * 14; n.sp = (n.sp || 0) + dt; if (n.sp > .07) { n.sp = 0; const a = n.t * (p >= 3 ? 5 : 4); for (let q = 0; q < (p >= 2 ? 3 : 2); q++) { const b = a + q * 6.28 / (p >= 2 ? 3 : 2); fshot(n.x + Math.cos(b) * 30, n.y - 24 + Math.sin(b) * 20, Math.cos(b) * 140, Math.sin(b) * 140, { col: '#e8c060', r: 5 }); } }
      if (n.t > 2.2) { n.st = 'idle'; n.cd = .6; } }
    else if (n.st === 'puff') { if (n.t > .5 && !n.did) { n.did = 1; noise(.6, .04, 400); for (let k = 0; k < 1 + p; k++) { const a = Math.atan2(dy, dx) + (Math.random() - .5) * 1.6, rr = 50 + Math.random() * Math.min(d, 170); S8.puffs.push({ x: n.x + Math.cos(a) * rr, y: n.y + Math.sin(a) * rr * .8, r: 34 + Math.random() * 10, t: 0, life: 14, boom: false }); } } if (n.t > 1) { n.st = 'idle'; n.cd = p >= 3 ? .4 : .7; } }
    else if (n.st === 'spark') { if (!n.did) { n.did = 1; let best = null, bd = 1e9; for (const q of S8.puffs) if (!q.boom) { const e = Math.hypot(q.x - girl.x, q.y - girl.y); if (e < bd) { bd = e; best = q; } } if (best && bd < 160) { rings.push({ x: best.x, y: best.y, r: best.r + 20, t: 0, dur: 1, warn: true }); later(1, () => { if (!best.boom) { best.boom = true; blastAt(best.x, best.y, best.r + 20, true); } }); } else eruptAt([[girl.x, girl.y]], 34, 1, 2, '#ffb060'); } if (n.t > 1.1) { n.st = 'idle'; n.cd = .7; } }
    else if (n.st === 'bottles') { if (!n.did) { n.did = 1; const pts = []; for (let k = 0; k < 3 + p * 2; k++) { const a = Math.random() * 6.28, rr = Math.random() * 110; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 30, 1.1, 2, '#a8e060'); } if (n.t > 1.3) { n.st = 'idle'; n.cd = p >= 3 ? .4 : .7; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, st = n.stall > 0 || n.dizzy > 0, lying = !dead && (n.st === 'roll' || n.st === 'hop' || n.st === 'spin');
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 50 - n.h * .12, 13 - n.h * .03, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (lying) {
        // 横倒しの大樽：転がる向きに対して軸が直角。胴の板と箍が転がる向きへ流れる
        g.save(); g.translate(x, y - 30 - n.h); g.rotate(n.st === 'spin' ? n.rp : n.ra + Math.PI / 2);
        const L = 40, R = BR8R; g.fillStyle = '#7a4a28'; g.beginPath(); g.moveTo(-L, -R * .8); g.quadraticCurveTo(0, -R * 1.15, L, -R * .8); g.lineTo(L, R * .8); g.quadraticCurveTo(0, R * 1.15, -L, R * .8); g.closePath(); g.fill();
        g.save(); g.clip(); g.fillStyle = '#5a3418'; const ph = (n.rp * R) % 14; for (let k = -6; k <= 6; k++) g.fillRect(-L, k * 14 + ph - 1, L * 2, 2);
        g.fillStyle = '#3a2a1a'; for (const hx of [-26, -9, 9, 26]) g.fillRect(hx - 2, -R * 1.2, 4, R * 2.4); g.restore();
        g.fillStyle = '#5a3418'; for (const s2 of [-1, 1]) { g.beginPath(); g.ellipse(s2 * L, 0, 6, R * .8, 0, 0, 7); g.fill(); }
        g.restore();
        // 怒った目（いつも上を向いて光る）
        g.fillStyle = '#ffd27a'; g.fillRect(x - 14, y - 50 - n.h, 8, 5); g.fillRect(x + 6, y - 50 - n.h, 8, 5); g.fillStyle = '#ff6a3d'; g.fillRect(x - 12, y - 49 - n.h, 4, 3); g.fillRect(x + 8, y - 49 - n.h, 4, 3);
        return;
      }
      // 立っている大樽（顔つき）。身ぶるい中は揺れる
      const wob = n.st === 'tip' ? Math.sin(time * 50) * 3 : 0, X = x + wob;
      g.fillStyle = dead ? '#3a2a1a' : '#7a4a28'; g.beginPath(); g.moveTo(X - 36, y - 2); g.quadraticCurveTo(X - 48, y - 44, X - 36, y - 86); g.lineTo(X + 36, y - 86); g.quadraticCurveTo(X + 48, y - 44, X + 36, y - 2); g.closePath(); g.fill();
      g.fillStyle = '#5a3418'; for (let k = -3; k <= 3; k++) g.fillRect(X + k * 11 - 1, y - 84, 2, 80);
      g.fillStyle = '#3a2a1a'; for (const hy of [-78, -58, -30, -10]) g.fillRect(X - 42, y + hy, 84, 4);
      g.fillStyle = '#5a3418'; g.beginPath(); g.ellipse(X, y - 86, 36, 9, 0, 0, 7); g.fill(); g.fillStyle = '#3a2418'; g.beginPath(); g.ellipse(X, y - 86, 28, 6, 0, 0, 7); g.fill();
      g.fillStyle = st ? '#ff6a3d' : dead ? '#2a1a10' : '#ffd27a'; g.fillRect(X - 20, y - 64, 12, 6); g.fillRect(X + 8, y - 64, 12, 6);
      g.fillStyle = '#8a8a9a'; g.fillRect(X - 5, y - 34, 10, 8); g.fillStyle = dead ? '#3a3a40' : '#e8c060'; g.fillRect(X - 2, y - 26, 4, 4 + (time * 6) % 4);
    }, n.flash > 0);
    if (st && !dead) stars(x, y - 100);
  },
  defeat(n) { n.h = 0; n.st = 'idle'; bossDown(n); S8.puffs.length = 0; },
};

// ---- 絵：転がる樽・発酵槽・ガス ----
// 通路いっぱいの大樽：横倒しの樽が、縦向きの軸で転がってくる（上から見た円柱）。影は樽の真下
function drawBarrel8(b) {
  if (!b.wide) { // 小さな樽：横から見た丸い樽が転がる
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(b.x, b.y, 12, 4, 0, 0, 7); g.fill();
    g.save(); g.translate(b.x, b.y - 11); g.rotate(b.t * 10 * (b.vx + b.vy >= 0 ? 1 : -1)); g.fillStyle = '#7a4a28'; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); g.strokeStyle = '#1c0f08'; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.stroke(); g.fillStyle = '#c8a050'; g.fillRect(-1, -11, 2, 22); g.restore(); return;
  }
  // 大樽：横倒しで、軸は通路を横切る向き（画面の上下）。手前（南）の鏡板がこちらを向き、胴は奥へのびる。
  // 胴の上面と鏡板はつながった一つの円柱として描く。転がると、鏡板が回り、胴の板の継ぎ目が横へ流れる
  const yS = b.yBot - 2, yN = b.yTop + 10, R = 26, dir = Math.sign(b.vx) || 1, ang = b.x / R; // 右へ転がると時計回り、左へは反時計回り
  const fy = yS - R, by = yN - R * .9; // 鏡板の中心／胴の奥の端
  g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(b.x + 3, (yN + yS) / 2 + 2, R + 3, (yS - yN) / 2 + 2, 0, 0, 7); g.fill();
  // 胴（中ほどがふくらむ樽の形）
  const bulge = 5, side = sgn => { g.lineTo(b.x + sgn * R, by); g.quadraticCurveTo(b.x + sgn * (R + bulge * 2), (by + fy) / 2, b.x + sgn * R, fy); };
  const cg = g.createLinearGradient(b.x - R - bulge, 0, b.x + R + bulge, 0); cg.addColorStop(0, '#24150a'); cg.addColorStop(.28, '#6e4222'); cg.addColorStop(.5, '#a8703e'); cg.addColorStop(.72, '#6e4222'); cg.addColorStop(1, '#24150a');
  g.fillStyle = cg; g.beginPath(); g.ellipse(b.x, by, R, R * .42, 0, Math.PI, 0, false); g.quadraticCurveTo(b.x + R + bulge * 2, (by + fy) / 2, b.x + R, fy); g.lineTo(b.x - R, fy); g.quadraticCurveTo(b.x - R - bulge * 2, (by + fy) / 2, b.x - R, by); g.closePath(); g.fill();
  g.strokeStyle = '#1a0d06'; g.lineWidth = 2.5; g.stroke();
  g.save(); g.clip();
  g.strokeStyle = 'rgba(28,14,6,.6)'; g.lineWidth = 1; for (let k = 0; k < 14; k++) { const a = -ang + k * Math.PI / 7, sn = Math.sin(a); if (sn <= 0) continue; const px = b.x + Math.cos(a) * (R + bulge); g.beginPath(); g.moveTo(px, by - R); g.lineTo(px, fy + 2); g.stroke(); }
  for (const f of [.3, .72]) { const y = by + (fy - by) * f; g.strokeStyle = '#3a3a42'; g.lineWidth = 5; g.beginPath(); g.moveTo(b.x - R - bulge * 2, y + 3); g.quadraticCurveTo(b.x, y - 4, b.x + R + bulge * 2, y + 3); g.stroke(); g.strokeStyle = '#8a8a96'; g.lineWidth = 1; g.beginPath(); g.moveTo(b.x - R - bulge * 2, y + 1); g.quadraticCurveTo(b.x, y - 6, b.x + R + bulge * 2, y + 1); g.stroke(); }
  g.restore();
  // 手前の鏡板：胴の手前の端にぴったり重なる円。転がりに合わせて板目が回る
  g.save(); g.translate(b.x, fy); g.scale(1, .92);
  g.fillStyle = '#3a3a42'; g.beginPath(); g.arc(0, 0, R + 1, 0, 7); g.fill(); g.fillStyle = '#5a3a1e'; g.beginPath(); g.arc(0, 0, R - 3, 0, 7); g.fill();
  const dg = g.createRadialGradient(-8, -8, 2, 0, 0, R); dg.addColorStop(0, '#b07a46'); dg.addColorStop(1, '#6a4020'); g.fillStyle = dg; g.beginPath(); g.arc(0, 0, R - 5, 0, 7); g.fill();
  g.rotate(ang); g.strokeStyle = 'rgba(60,34,14,.8)'; g.lineWidth = 1.5; for (const o of [-14, -7, 0, 7, 14]) { const h = Math.sqrt(Math.max(0, (R - 5) ** 2 - o * o)); g.beginPath(); g.moveTo(o, -h); g.lineTo(o, h); g.stroke(); }
  g.fillStyle = '#2a180c'; g.beginPath(); g.arc(0, -12, 3.5, 0, 7); g.fill(); g.fillStyle = '#c8a050'; g.fillRect(-1, -13, 2, 2);
  g.restore();
  g.strokeStyle = 'rgba(255,230,180,.22)'; g.lineWidth = 2; g.beginPath(); g.arc(b.x, fy, R - 1, Math.PI * 1.05, Math.PI * 1.45); g.stroke();
  if ((b.t * 8 | 0) % 2) for (let k = 0; k < 2; k++) parts.push({ x: b.x - dir * R, y: yS - Math.random() * 10, vx: -dir * 24, vy: -12, life: .45, col: 'rgba(90,70,50,.5)', g: 0 });
}
// 発酵槽：通路の壁ぎわの大きな樽。口の栓がゆるみ、泡と一緒にガスが漏れている
const VATS8 = [[15.5, 10], [35.5, 10], [47.5, 10], [4, 37]];
function drawVat8(v) {
  const X = v[0] * TS, Y = (v[1] + 1) * TS - 4, R = 26;
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(X, Y + 2, R + 4, 7, 0, 0, 7); g.fill();
  const cg = g.createLinearGradient(X - R, 0, X + R, 0); cg.addColorStop(0, '#3a2414'); cg.addColorStop(.4, '#7a4a28'); cg.addColorStop(1, '#2a180c'); g.fillStyle = cg; g.fillRect(X - R, Y - 46, R * 2, 46);
  for (const y of [Y - 40, Y - 22, Y - 6]) { g.fillStyle = '#4a4a52'; g.fillRect(X - R, y, R * 2, 4); }
  g.fillStyle = '#5a3a20'; g.beginPath(); g.ellipse(X, Y - 46, R, 9, 0, 0, 7); g.fill(); g.fillStyle = '#4a5a1a'; g.beginPath(); g.ellipse(X, Y - 46, R - 5, 6, 0, 0, 7); g.fill();
  for (let k = 0; k < 4; k++) { const a = time * 2 + k * 1.6, bx = X + Math.cos(a) * 12, r2 = 1.5 + ((time * 3 + k) % 1) * 2.5; g.strokeStyle = 'rgba(200,220,120,.7)'; g.lineWidth = 1; g.beginPath(); g.arc(bx, Y - 46 + Math.sin(a) * 3, r2, 0, 7); g.stroke(); }
  g.fillStyle = '#c8a050'; g.fillRect(X + 8, Y - 18, 10, 5); g.fillStyle = 'rgba(190,210,110,.7)'; const drip = (time * 1.5) % 1; g.fillRect(X + 16, Y - 13 + drip * 12, 2, 4);
}
// もやの一かたまり：中心が濃く、ふちが消える丸いぼかし
// もやの絵は一度だけ作って使い回す（毎コマ何十回もぼかしを作ると、スマホで重い）
let GASB8 = null;
function gasBlob8(x, y, r, a) { if (a <= 0 || x + r < cam.x - 10 || x - r > cam.x + VW + 10 || y + r < cam.y - 10 || y - r > cam.y + VH + 10) return;
  if (!GASB8) { GASB8 = document.createElement('canvas'); GASB8.width = GASB8.height = 64; const c = GASB8.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(160,178,82,1)'); gr.addColorStop(.55, 'rgba(140,160,70,.55)'); gr.addColorStop(1, 'rgba(120,140,60,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }
  const o = g.globalAlpha; g.globalAlpha = o * a; g.drawImage(GASB8, x - r, y - r, r * 2, r * 2); g.globalAlpha = o; }
function gasTile8(x, y) {
  const X = TC(x), Y = y * TS + 20, s1 = x * 1.7 + y * 2.3;
  gasBlob8(X + Math.cos(time * .35 + s1) * 10, Y + Math.sin(time * .3 + s1) * 5, 30, .2);
  gasBlob8(X + Math.cos(time * .5 + s1 * 2) * 14, Y - 10 + Math.sin(time * .45 + s1) * 6, 22, .1);
  gasBlob8(X + Math.sin(time * .25 + s1) * 8, y * TS + 28, 26, .1); // 床にたまる層
}
defineStage(8, {
  build: build8, start: [6, 6], cp: [4.5, 4.6], benches: [[3, 3, 4.5, 4.6], [49, 19, 50.5, 20.6]],
  loot: { '3,43': 'w6', '17,8': 'card', '47,8': 'w:beam3', '25,16': 'card', '57,20': 'goldgear' },
  spawn(E) {
    E(makeCorker, [[30, 4], [44, 5], [26, 12], [52, 13], [14, 24], [30, 22], [38, 27], [56, 4]]);
    E(makeTapster, [[41, 12], [10, 26], [36, 20], [21, 4]]); E(makeBat, [[22, 4], [55, 12], [25, 27], [8, 13]]);
    E(makeGolem, [[16, 27], [42, 25]]); E(makeBrute, [[33, 24]]); E(makePickman, [[20, 12], [28, 25]]); E(makeSentry, [[58, 12]]);
  },
  mid: { make: makeBarrelGolem, at: [22, 24] }, boss: { make: makeBrewer, at: [34, 37] }, arena: ARENA8, needMid: true, stairs: [34, 32],
  lantern: 80, tint: 'rgba(90,55,25,.14)', floorTint: 'rgba(90,60,30,.2)',
  solid: s8solid, sight: s8sight, tile: s8tile,
  objs(objs) {
    for (const b of S8.barrels) if (b.x > cam.x - 70 && b.x < cam.x + VW + 70 && (b.wide ? b.yBot : b.y) > cam.y - 40 && (b.wide ? b.yTop : b.y) < cam.y + VH + 80) objs.push({ y: b.wide ? b.yBot : b.y + 2, raw: 1, d: () => drawBarrel8(b) });
    for (const v of VATS8) objs.push({ y: (v[1] + 1) * TS, d: () => drawVat8(v) });
    for (const f of S8.fuse) objs.push({ y: f.y + 1, d: () => { g.fillStyle = '#3a2418'; g.fillRect(f.x - 4, f.y - 6, 8, 5); g.fillStyle = (time * 16 | 0) % 2 ? '#ffd166' : '#ff6a3d'; g.fillRect(f.x - 1, f.y - 12, 3, 5); } });
  },
  drawGlow() {
    // 発酵ガス：床をはう重たい黄緑のもや。燃えた所はしばらく無い
    const x1 = Math.min(MW - 1, (cam.x + VW) / TS + 2 | 0), y1 = Math.min(MH - 1, (cam.y + VH) / TS + 2 | 0); for (let y = Math.max(0, (cam.y / TS | 0) - 2); y <= y1; y++) for (let x = Math.max(0, (cam.x / TS | 0) - 2); x <= x1; x++) if (gasAt(x, y)) gasTile8(x, y);
    for (const p of S8.puffs) if (!p.boom) { const a = Math.min(1, p.t * 2, (p.life - p.t) / 2); for (let k = 0; k < 5; k++) { const q = k * 1.7 + p.x * .01; gasBlob8(p.x + Math.cos(time * .7 + q) * p.r * .45, p.y - 6 + Math.sin(time * .9 + q) * p.r * .25, p.r * (.7 + .15 * Math.sin(time + q)), .22 * a); } }
    for (const w of S8.wisps) { const k = w.t / w.life; gasBlob8(w.x, w.y, w.r * (1 + k), .14 * Math.sin(k * Math.PI)); }
  },

  interact(L) {
    if (!girl.coal) return;
    // 燃える炭をガスへ投げ込む（1.2秒後に爆発）
    const gx = girl.x / TS | 0, gy = (girl.y - 6) / TS | 0; let tgt = null;
    for (let r = 0; r <= 3 && !tgt; r++) for (let dy = -r; dy <= r && !tgt; dy++) for (let dx = -r; dx <= r && !tgt; dx++) if (gasAt(gx + dx, gy + dy)) tgt = [gx + dx, gy + dy];
    let pf = null; if (!tgt) for (const p of S8.puffs) if (!p.boom && Math.hypot(p.x - girl.x, p.y - girl.y) < p.r + 70) pf = p;
    if (tgt || pf) L.push({ p: [girl.x, girl.y], act: () => { girl.coal = false; SFX.swing(); const X = tgt ? TC(tgt[0]) : pf.x, Y = tgt ? TC(tgt[1]) : pf.y; const f = { x: X, y: Y }; S8.fuse.push(f); rings.push({ x: X, y: Y, r: 50, t: 0, dur: 1.2, warn: true }); later(1.2, () => { S8.fuse.splice(S8.fuse.indexOf(f), 1); if (tgt) ignite(tgt[0], tgt[1]); else if (!pf.boom) { pf.boom = true; blastAt(pf.x, pf.y, pf.r + 20, true); } }); } });
  },
  explode(x, y, R) { if (!S8.inBlast) { S8.inBlast = true; igniteNear(x, y, R); S8.inBlast = false; } for (let ty = (y - R) / TS | 0; ty <= (y + R) / TS; ty++) for (let tx = (x - R) / TS | 0; tx <= (x + R) / TS; tx++) if (at(tx, ty) === 'K') { clearGroup(tx, ty, 'K'); SFX.gate(); } },
  onStart() { S8.burnt = {}; S8.barrels = []; S8.puffs = []; S8.fuse = []; S8.wisps = []; S8.lanes = LANES8.map(L => ({ ...L, cd: L.ph })); },
  onRespawn() { S8.puffs.length = 0; S8.barrels.length = 0; S8.fuse.length = 0; },
  update(dt) {
    for (const k in S8.burnt) if ((S8.burnt[k] -= dt) <= 0) delete S8.burnt[k];
    if (mode !== 'play') return;
    // 樽の通り道
    for (const L of S8.lanes) { if (L.arena && !(SK.bossOn && !SK.bossDead)) continue; L.cd -= dt; if (L.cd <= 0) { L.cd = L.arena ? 2.6 : 3.3; rollBarrel(TC(L.x0) + (L.dx ? -L.dx * 10 : 0), (L.cy != null ? L.cy + .5 : L.y0 + .6) * TS + (L.dy ? -10 : 0), L.dx * (L.wide ? 130 : 150), L.dy * 150, null, L); } }
    for (let i = S8.barrels.length - 1; i >= 0; i--) { const b = S8.barrels[i]; b.t += dt; let hit; if (b.wide) { b.x += b.vx * dt; b.y += b.vy * dt; hit = (b.stop != null && (b.vx < 0 ? b.x < b.stop : b.x > b.stop)) || solidAt((b.x + Math.sign(b.vx) * 18) / TS | 0, (b.y - 10) / TS | 0); if (Math.random() < .2) shake = Math.max(shake, 1.5); } else hit = move(b, b.vx * dt, b.vy * dt, 8);
      if (!b.hit && (b.wide ? Math.abs(girl.x - b.x) < 28 && girl.y > b.yTop - 4 && girl.y < b.yBot + 12 : Math.hypot(girl.x - b.x, girl.y - b.y) < 16)) { b.hit = true; hurtGirl(2, b.x - b.vx * .1, b.y - b.vy * .1); }
      // 敵もひく：大樽は一度の通過につき一回だけ、まとめて大ダメージ（前は触れている間ずっと当て続け、そのたびに時間が止まっていた）
      for (const n of enemies.slice()) if (n !== b.from && n.hp > 0 && !isBig(n) && n.st !== 'sleep' && !(b.done && b.done.has(n)) && (b.wide ? Math.abs(n.x - b.x) < 30 && n.y > b.yTop - 4 && n.y < b.yBot + 12 : Math.hypot(n.x - b.x, n.y - b.y) < 18)) { const hs = hitStop; window.BARREL_KILL = 1; try { sndAt(n.x, n.y, () => damage(n, b.wide ? Math.max(4200, n.maxHp * 4) : 150, b.x, b.y, 'heavy')); } finally { window.BARREL_KILL = 0; hitStop = hs; } if (b.wide) (b.done = b.done || new Set()).add(n); else hit || (b.t = 99); }
      if (hit || b.t > (b.wide ? 12 : 6)) { S8.barrels.splice(i, 1); sndAt(b.x, b.y, SFX.thunk); for (let k = 0; k < 8; k++) sparks(b.x, b.y - 8, '#8a5a32', 1); } }
    // ガスの切れはし：発酵槽や溜まりから、ゆっくり立ちのぼって消える
    S8.wisps = S8.wisps || []; for (let i = S8.wisps.length - 1; i >= 0; i--) { const w = S8.wisps[i]; w.t += dt; w.x += w.vx * dt; w.y -= 8 * dt; if (w.t > w.life) S8.wisps.splice(i, 1); }
    if (Math.random() < dt * 4) { const tx = girl.x / TS | 0, ty = girl.y / TS | 0; for (let q = 0; q < 6; q++) { const x = tx + (Math.random() * 24 - 12 | 0), y = ty + (Math.random() * 14 - 7 | 0); if (gasAt(x, y)) { S8.wisps.push({ x: TC(x) + (Math.random() - .5) * 20, y: y * TS + 20, r: 10 + Math.random() * 8, vx: (Math.random() - .5) * 10, t: 0, life: 2.5 + Math.random() * 1.5 }); break; } } }
    // ガス：中にいると眠く足が遅い。火に触れると爆発
    if (gasAt(girl.x / TS | 0, (girl.y - 6) / TS | 0)) girl.slowT = Math.max(girl.slowT || 0, .6);
    for (const p of S8.puffs) { p.t += dt; if (Math.hypot(girl.x - p.x, girl.y - p.y) < p.r) girl.slowT = Math.max(girl.slowT || 0, .6); }
    for (let i = S8.puffs.length - 1; i >= 0; i--) if (S8.puffs[i].boom || S8.puffs[i].t > S8.puffs[i].life) S8.puffs.splice(i, 1);
    for (const f of flames) igniteNear(f.x, f.y - 10, 12);
    for (const b of bolts) if (b.kind === 'jet' || b.fire) igniteNear(b.x, b.y + 10, 8);
  },
  // 奥の小部屋の宝箱：金色に光る（ランク6の武器が入っている）
  lights(L) { if (at(3, 43) === 'c') L.push({ x: TC(3), y: TC(43) - 8, r: 78 }); },
  glow(G) { if (at(3, 43) === 'c') G.push({ x: TC(3), y: TC(43) - 4, r: 40 + Math.sin(time * 3) * 6, c: 'rgba(255,214,110,.42)' }); for (const f of S8.fuse) G.push({ x: f.x, y: f.y - 10, r: 30, c: 'rgba(255,140,60,.4)' }); },
});
