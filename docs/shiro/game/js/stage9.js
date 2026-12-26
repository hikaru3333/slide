// 夜明けの城 — ステージ9「大昇降機」
// 四つの昇降機の床が渡り板でつながり、いっしょに上がる。レバーを引くと上がり始め、敵が4回押し寄せる（ここが中ボスの代わり）。
// 波を一つ退けるたびに床が一つ壊れて落ち、足場がだんだん狭くなる。縦穴の壁が下へ流れていく。落ちてくる破片にも注意。
// 上に着くと扉が開き、巻き上げ機の主（ボス）の間へ。
// ボス：巻き上げ機の主（電気の綱を振り回す・鉤爪で床を叩く・籠の手下を落とす。鉤爪が床に刺さっている間が狙い目）
'use strict';
const S9 = { rise: false, wave: 0, waveT: 0, rubble: [], rubT: 2, off: 0, done: false, phase: 'idle', bt: 0, broken: {}, fall: [] };
// 四つの昇降機の床（2×2）。渡り板でつながっていて、いっしょに上がる。敵の波を一つ退けるたびに、床が一つずつ壊れて落ちていく
const PLAT9 = { A: [18, 21, 26, 28], B: [30, 21, 38, 28], C: [18, 32, 26, 39], D: [30, 32, 38, 39] };
const WALK9 = [[27, 24, 29, 25, 'A', 'B'], [27, 35, 29, 36, 'C', 'D'], [21, 29, 22, 31, 'A', 'C'], [34, 29, 35, 31, 'B', 'D']];
const BREAK9 = ['C', 'D', 'A']; // 壊れていく順。最後は右上（B）の床だけで戦う
const SHAFT9 = [16, 20, 40, 41];
const WAVES9 = [
  [['makePickman', 3], ['makeMole', 3], ['makeCorker', 2]],
  [['makeBat', 4], ['makeWyvern', 2], ['makeWraith', 2]],
  [['makeSnowman', 3], ['makeTapster', 2], ['makeArmorK', 2]],
  [['makeBrute', 2], ['makeGolem', 2], ['makeCorker', 3], ['makeWraith', 2]],
];
function build9() {
  const m = blankMap(50, 44);
  room(m, 2, 32, 14, 41); m[33][3] = 'W'; m[32][8] = 'T'; fillM(m, 15, 35, 15, 38, '.');
  room(m, 16, 19, 40, 41); fillM(m, SHAFT9[0], SHAFT9[1], SHAFT9[2], SHAFT9[3], 'v'); for (const x of [20, 36]) m[19][x] = 'T'; fillM(m, 27, 19, 29, 19, 'Z');
  for (const k in PLAT9) { const [x0, y0, x1, y1] = PLAT9[k]; fillM(m, x0, y0, x1, y1, 'e'); }
  for (const [x0, y0, x1, y1] of WALK9) fillM(m, x0, y0, x1, y1, 'e');
  fillM(m, 16, 35, 17, 36, 'e'); m[33][21] = '!';
  room(m, 23, 12, 33, 18); m[13][24] = 'W'; m[12][32] = 'T'; fillM(m, 27, 11, 29, 12, '.');
  room(m, 6, 1, 44, 10); for (const x of [12, 25, 38]) m[1][x] = 'T'; for (const [x, y] of [[14, 6], [36, 6]]) m[y][x] = 'P';
  for (const [x, y] of [[13, 40], [33, 17], [43, 9]]) m[y][x] = 'c';
  for (const [x, y] of [[4, 40], [13, 34], [24, 14], [7, 9]]) m[y][x] = 'o';
  return m;
}
const s9solid = c => c === 'e' ? false : c === '!' || c === 'v' ? true : undefined;
const s9sight = c => c === 'e' || c === '!' || c === 'v' ? false : undefined;
function s9tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === 'v') { gg.clearRect(X, Y, TS, TS); return true; } // 縦穴は透かしておき、奥（s9back）を先に描く
  if (c === 'e') {
    gg.fillStyle = '#3a3a44'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#4a4a56'; gg.fillRect(X + 1, Y + 1, TS - 2, TS - 2); gg.fillStyle = '#2a2a32'; gg.fillRect(X + 3, Y + 3, 2, 2); gg.fillRect(X + TS - 5, Y + 3, 2, 2); gg.fillRect(X + 3, Y + TS - 5, 2, 2); gg.fillRect(X + TS - 5, Y + TS - 5, 2, 2);
    // 床の縁：下は厚み、横と上は黄色と黒の縞
    const V = (dx, dy) => at(x + dx, y + dy) === 'v';
    if (V(0, 1)) { gg.fillStyle = '#22222a'; gg.fillRect(X, Y + TS - 7, TS, 7); gg.fillStyle = '#5a5a66'; gg.fillRect(X, Y + TS - 7, TS, 1); }
    const stripe = (x0, y0, w, h) => { for (let k = 0; k < Math.max(w, h); k += 6) { gg.fillStyle = (k / 6 | 0) % 2 ? '#1a1a1a' : '#d8a830'; if (w > h) gg.fillRect(x0 + k, y0, Math.min(6, w - k), h); else gg.fillRect(x0, y0 + k, w, Math.min(6, h - k)); } };
    if (V(0, -1)) stripe(X, Y, TS, 3); if (V(-1, 0)) stripe(X, Y, 3, TS); if (V(1, 0)) stripe(X + TS - 3, Y, 3, TS);
    return true;
  }
  if (c === '!') { gg.fillStyle = '#4a4a56'; gg.fillRect(X, Y, TS, TS); return true; }
  return false;
}
// 縦穴の壁が下へ流れていく（床が上がっていると分かるように）。壊れた床は回りながら落ちていく
// 地面より先に描く（穴ごしに見える）。複雑な形の切り抜きは、スマホでは一筆ごとに重いので使わない
function s9back(ox, oy) {
  const X0 = SHAFT9[0] * TS, Y0 = SHAFT9[1] * TS, X1 = (SHAFT9[2] + 1) * TS, Y1 = (SHAFT9[3] + 1) * TS, H = Y1 - Y0, o = S9.off;
  g.save(); g.fillStyle = '#0c0c12'; g.fillRect(ox - 8, oy - 8, VW + 16, VH + 16);
  // 置いていかれた入口の部屋が下へ遠ざかる
  if (S9.low) g.drawImage(S9.low.img, S9.low.x * TS, S9.low.y * TS + S9.lowDrop);
  g.fillStyle = '#0c0c12'; g.fillRect(X0, Y0, X1 - X0, H);
  g.fillStyle = 'rgba(120,120,150,.07)'; for (let y = Y0 + (o * .6 % 24); y < Y1; y += 24) g.fillRect(X0, y, X1 - X0, 1); // 遠くの壁の継ぎ目
  for (let k = 0; k < 8; k++) { const y = Y0 + ((k * 170 + o) % (H + 170)) - 170; g.fillStyle = '#26262e'; g.fillRect(X0, y, X1 - X0, 12); g.fillStyle = '#3a3a46'; g.fillRect(X0, y, X1 - X0, 2); g.fillStyle = '#15151b'; for (let x = X0 + 10; x < X1; x += 40) g.fillRect(x, y + 4, 4, 4); }
  for (let k = 0; k < 4; k++) { const y = Y0 + ((k * 330 + o * 1.0 + 90) % (H + 330)) - 330; g.fillStyle = 'rgba(255,200,110,.75)'; g.fillRect(X0 + 6, y, 6, 4); g.fillRect(X1 - 12, y + 40, 6, 4); g.fillStyle = 'rgba(255,200,110,.12)'; g.fillRect(X0, y - 20, 50, 44); g.fillRect(X1 - 50, y + 20, 50, 44); }
  g.strokeStyle = '#4a4a56'; g.lineWidth = 3; for (const x of [X0 + 20, (X0 + X1) / 2, X1 - 20]) { g.beginPath(); g.moveTo(x, Y0); g.lineTo(x, Y1); g.stroke(); }
  // 床を吊る綱（残っている床の四隅から真上へ）
  g.strokeStyle = 'rgba(160,160,180,.6)'; g.lineWidth = 2; for (const k in PLAT9) if (!S9.broken[k]) { const [x0, y0, x1] = PLAT9[k]; for (const x of [x0 * TS + 6, (x1 + 1) * TS - 6]) { g.beginPath(); g.moveTo(x, Y0); g.lineTo(x, y0 * TS); g.stroke(); } }
  // 最上階：ボスの間と控えの間が上から下りてくる
  if (S9.high && S9.phase === 'arrive') g.drawImage(S9.high.img, S9.high.x * TS, S9.high.y * TS + S9.highOff);
  for (const f of S9.fall) { g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.fillStyle = f.girl ? '#c0392b' : '#3a3a44'; g.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); g.fillStyle = '#d8a830'; g.fillRect(-f.w / 2, -f.h / 2, f.w, 3); g.restore(); }
  g.restore();
}
function s9under() {
  // 壊れかけの床：赤く点滅し、きしむ
  if (S9.phase === 'break') { const [x0, y0, x1, y1] = PLAT9[S9.bk], a = .12 + .18 * ((time * (S9.bt < 1 ? 14 : 6) | 0) % 2); g.fillStyle = `rgba(255,60,40,${a})`; g.fillRect(x0 * TS, y0 * TS, (x1 - x0 + 1) * TS, (y1 - y0 + 1) * TS); g.strokeStyle = 'rgba(255,90,60,.8)'; g.lineWidth = 2; g.strokeRect(x0 * TS + 1, y0 * TS + 1, (x1 - x0 + 1) * TS - 2, (y1 - y0 + 1) * TS - 2); }
}
const tilesOf9 = k => { const [x0, y0, x1, y1] = PLAT9[k], L = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L.push([x, y]); for (const w of WALK9) if (w[4] === k || w[5] === k) for (let y = w[1]; y <= w[3]; y++) for (let x = w[0]; x <= w[2]; x++) L.push([x, y]); return L; };
// 逃げる時間：少女の今の足の速さで、隣の床まで歩き切れる長さ（短くても3.2秒）
function warn9(k) {
  const bad = new Set(tilesOf9(k).map(p => p.join())), s = [girl.x / TS | 0, (girl.y - 4) / TS | 0], q = [[...s, 0]], seen = new Set([s.join()]); let d = 0;
  for (let i = 0; i < q.length; i++) { const [x, y, n] = q[i]; if (!bad.has(x + ',' + y)) { d = n; break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, kk = X + ',' + Y; if (seen.has(kk) || !'e!'.includes(at(X, Y))) continue; seen.add(kk); q.push([X, Y, n + 1]); } }
  return Math.max(3.2, 1.2 + d * TS * 1.1 / (62 * spdMul()));
}
function setVoid9(list) { for (const [x, y] of list) if (at(x, y) === 'e' || at(x, y) === '!') MAP[y][x] = 'v'; dirty = true; }
function nearestFloor9(px, py) { let best = null, bd = 1e9; for (let y = SHAFT9[1]; y <= SHAFT9[3]; y++) for (let x = SHAFT9[0]; x <= SHAFT9[2]; x++) if (at(x, y) === 'e') { const d = Math.hypot(TC(x) - px, TC(y) - py); if (d < bd) { bd = d; best = [x, y]; } } return best; }
// 床が一つ落ちる：上にいた敵は落ちていき、少女は近くの床へ飛び移る（少し痛い）
function collapse9(k) {
  const list = tilesOf9(k), on = (px, py) => list.some(([x, y]) => x === (px / TS | 0) && y === ((py - 4) / TS | 0));
  S9.broken[k] = true; const [x0, y0, x1, y1] = PLAT9[k];
  for (let q = 0; q < 6; q++) S9.fall.push({ x: (x0 + Math.random() * (x1 - x0 + 1)) * TS, y: (y0 + Math.random() * (y1 - y0 + 1)) * TS, w: 50 + Math.random() * 70, h: 30 + Math.random() * 40, vy: 0, a: 0, va: (Math.random() - .5) * 2 });
  for (const n of enemies) if (n.hp > 0 && !['bat', 'wyvern', 'wraith'].includes(n.kind) && on(n.x, n.y)) { n.hp = 0; n.st = 'dead'; n.fell = true; }
  for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].fell) enemies.splice(i, 1);
  setVoid9(list);
  // 壊れる床に乗っていたら、床と一緒に縦穴の底へ（即死）
  if (on(girl.x, girl.y)) { S9.fall.push({ x: girl.x, y: girl.y - 20, w: 18, h: 30, vy: -60, a: 0, va: 3, girl: true }); girl.hp = 0; mode = 'fall'; fade = 0; tone(600, 80, 1.4, 'sine', .07); }
  SFX.slam(); shake = 12; for (let q = 0; q < 4; q++) tone(90 - q * 10, 40, .8, 'sawtooth', .07, q * .15);
}
// 上に着いた：残った床から扉へ渡り板が伸びる
// 昇降機と一緒には動かない所：下の入口の部屋（置いていかれる）と、上のボスの間・控えの間（最後に上から下りてくる）
const RIDE9 = [18, 21, 38, 39], LOW9 = [2, 31, 15, 42], HIGH9 = [5, 0, 45, 19];
// 部屋の絵を写し取る。入口の部屋はすぐ要るのでその場で、最上階は着くまでに少しずつ塗る（レバーを引いた瞬間に仕事を集めない）
function snap9(R, now) { const s = groundSnap(R, MAP.map(r => r.slice())); if (now) s.step(99); s.tiles = MAP.slice(R[1], R[3] + 1).map(r => r.slice(R[0], R[2] + 1)); return s; }
function hide9(R) { const [x0, y0, x1, y1] = R; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (MAP[y][x] !== '#') MAP[y][x] = 'v'; dirty = true; }
function restore9(snap) { snap.tiles.forEach((row, j) => row.forEach((c, i) => { MAP[snap.y + j][snap.x + i] = c; })); dirty = true; }
function arrive9(fresh) {
  for (let y = 20; y <= 25; y++) for (let x = 27; x <= 29; x++) MAP[y][x] = 'e'; dirty = true;
  if (!fresh) return;
  if (S9.high) restore9(S9.high); for (let y = 20; y <= 25; y++) for (let x = 27; x <= 29; x++) MAP[y][x] = 'e';
  S.mid[9] = true; S9.rise = false; S9.phase = 'done'; SFX.gate(); shake = 14; SFX.slam(); for (let q = 0; q < 40; q++) parts.push({ x: (HIGH9[0] + Math.random() * (HIGH9[2] - HIGH9[0])) * TS, y: 19.6 * TS, vx: (Math.random() - .5) * 80, vy: -20 - Math.random() * 40, life: 1, col: 'rgba(140,130,120,.6)', g: 60 }); for (let k = 0; k < 5; k++) tone(392 * [1, 1.25, 1.5, 2, 1.5][k], 392, .6, 'triangle', .05, k * .25);
  lootMats({ x: TC(34), y: TC(25) }, 14, 50); for (let k = 0; k < 3; k++) drop('bread', TC(32 + k * 2), TC(26), 1); if (LKR(.6)) drop(rollCard(), TC(36), TC(23), 1); if (LKR(.6)) drop('goldgear', TC(33), TC(23), 2);
}
function lever9() { /* 乗っていないのに鳥で引いて、置いていかれるのを防ぐ */ if (S9.rise || S.mid[9] || !inRect(girl.x, girl.y, RIDE9)) { SFX.clank(); return; } S9.rise = true; S9.wave = 0; S9.waveT = 3; S9.phase = 'wave'; setVoid9([[16, 35], [17, 35], [16, 36], [17, 36]]); S9.low = snap9(LOW9, true); S9.high = snap9(HIGH9); S9.lowDrop = 0; hide9(LOW9); hide9(HIGH9); for (let i = enemies.length - 1; i >= 0; i--) { const e = enemies[i]; if (!e.wave && !(FOES[e.kind] && FOES[e.kind].boss) && !e.bossPart && (inRect(e.x, e.y, LOW9) || inRect(e.x, e.y, HIGH9))) enemies.splice(i, 1); } SFX.lever(); setTimeout(() => SFX.gate(), 200); shake = 6; for (let k = 0; k < 4; k++) tone(80, 60, .8, 'sawtooth', .06, k * .3); }
function spawnWave(i) {
  for (const [mk2, cnt] of WAVES9[i]) for (let k = 0; k < cnt; k++) for (let q = 0; q < 12; q++) {
    const F = []; for (const k in PLAT9) if (!S9.broken[k]) { const [x0, y0, x1, y1] = PLAT9[k]; F.push([x0 + Math.random() * (x1 - x0 + 1), y0 + 1 + Math.random() * (y1 - y0)]); } const pick = F[Math.random() * F.length | 0], x = pick[0] * TS, y = pick[1] * TS; if (at(x / TS | 0, (y - 4) / TS | 0) !== 'e' || Math.hypot(x - girl.x, y - girl.y) < (F.length > 1 ? 150 : 90)) continue;
    const n = window[mk2](x, y); n.minion = true; n.wave = true; n.st = n.kind === 'bat' ? 'circle' : n.kind === 'wyvern' ? 'keep' : n.kind === 'mole' ? 'under' : n.kind === 'wraith' ? 'drift' : n.kind === 'brute' || n.kind === 'golem' ? 'walk' : n.kind === 'armork' || n.kind === 'pickman' || n.kind === 'tapster' ? 'walk' : n.kind === 'corker' ? 'run' : n.kind === 'snowman' ? 'roll' : n.st;
    scaleEnemy(n); enemies.push(n); for (let s = 0; s < 10; s++) sparks(x, y - 10, '#ffd27a', 1); break;
  }
  SFX.alert(); shake = 4;
}

// ================= 雑魚：籠の手下（ボスが落とす） =================
window.makeCagebot = (x, y) => mk('cagebot', x, y, 22, { a: Math.random() * 6 });
FOES.cagebot = {
  kb: 60, fade: 1, hit: n => ({ x: n.x, y: n.y - 30, r: 11 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.a += dt * 1.8;
    const tx = girl.x + Math.cos(n.a) * 90, ty = girl.y + Math.sin(n.a) * 60, ex = tx - n.x, ey = ty - n.y, e = Math.hypot(ex, ey) || 1; flyMove(n, ex / e * Math.min(e, 110 * dt), ey / e * Math.min(e, 110 * dt));
    n.cd -= dt; if (n.cd <= 0 && d < 200) { n.cd = 2.4; lineShot(n.x, n.y - 30, Math.atan2(girl.y - 14 - (n.y - 30), girl.x - n.x), 160, .6, 1); tone(1200, 1800, .3, 'square', .02); }
  },
  draw(n) {
    const x = n.x, y = n.y - 30, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(n.x, n.y, 9, 3, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#5a5a66'; g.fillRect(n.x - 8, n.y - 4, 16, 4); return; }
      g.fillStyle = '#8a8a9a'; g.fillRect(x - 10, y - 2, 20, 2); g.fillRect(x - 10, y + 12, 20, 2); for (let k = 0; k < 5; k++) g.fillRect(x - 10 + k * 5, y - 2, 1, 16); g.fillStyle = '#ffd166'; g.fillRect(x - 2, y + 4, 4, 4);
      g.fillStyle = '#5a5a66'; g.fillRect(x - 1, y - 8, 2, 6); const w = Math.abs(Math.sin(time * 40)) * 12; g.fillStyle = '#b8c0d0'; g.fillRect(x - w, y - 9, w * 2, 2);
    }, n.flash > 0);
  },
  defeat(n) { SFX.boom(); n.st = 'dead'; lootMats(n, 4, 14); },
};

// ================= ボス：巻き上げ機の主 =================
// 部屋の両端の発電機が、巻き上げ機の主に電気を送っている。発電機が一つでも動いている間、主は電気の膜に守られて傷つかない
// 発電機は壊せる。片方だけ壊した間は、壊れたまま待っている（動き直さない）。二つとも止めると守りが消え、それから数えて動き直す
// 動き直すたびに体力が減り、三度目に両方を壊すと、もう動かない（どんな武器でも、続ければ必ず倒せる）
const DYN9 = B => B.hp < B.maxHp * .3 ? 12 : B.hp < B.maxHp * .6 ? 14 : 16;
const dynamos9 = n => enemies.filter(e => e.kind === 'dynamo' && e.owner === n);
const shielded9 = n => dynamos9(n).some(e => e.hp > 0);
function makeDynamos(B) { for (const [tx, ty] of [[14, 8], [36, 8]]) enemies.push({ kind: 'dynamo', owner: B, x: TC(tx), y: TC(ty) + 8, hx: TC(tx), hy: TC(ty) + 8, hp: 2600, maxHp: 2600, st: 'on', t: 0, stun: 0, flash: 0, vx: 0, vy: 0, sc: true, unique: true, bossPart: true, regrow: 0, fire: 2 + Math.random() * 2 }); }
FOES.dynamo = {
  kb: 0, hit: n => ({ x: n.x, y: n.y - 22, r: 18 }),
  update(n, dt) {
    const B = n.owner; if (B.hp <= 0 || B.st === 'sleep' || B.st === 'wake') return;
    if (n.hp <= 0) return;
    // 体力が減ってくると、追いかけてくる電気の火花を飛ばす
    if (B.hp < B.maxHp * .6) { n.fire -= dt; if (n.fire <= 0) { n.fire = B.hp < B.maxHp * .3 ? 3.2 : 4.5; const a = Math.atan2(girl.y - 16 - (n.y - 30), girl.x - n.x); fshot(n.x, n.y - 30, Math.cos(a) * 120, Math.sin(a) * 120, { col: '#9fe8ff', r: 6, home: 2, life: 4.5 }); tone(900, 1800, .2, 'square', .03); } }
  },
  draw(n) {
    const x = n.x, y = n.y, on = n.hp > 0, B = n.owner;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 20, 6, 0, 0, 7); g.fill();
    flashDraw(() => {
      g.fillStyle = '#3a3a46'; g.fillRect(x - 16, y - 34, 32, 34); g.fillStyle = '#5a5a66'; g.fillRect(x - 16, y - 34, 32, 4);
      g.fillStyle = on ? '#a8752e' : '#4a3a2a'; for (let k = 0; k < 5; k++) g.fillRect(x - 10, y - 28 + k * 5, 20, 3);
      g.fillStyle = on ? ((time * 12 | 0) % 2 ? '#9fe8ff' : '#e8fbff') : '#2a2a32'; g.fillRect(x - 4, y - 44, 8, 10);
      if (!on) { g.fillStyle = '#ffd27a'; if (B.dynT > 0 && !(B.downs >= 3)) { g.fillStyle = '#2a2436'; g.fillRect(x - 14, y - 6, 28, 3); g.fillStyle = B.dynT < 4 && (time * 6 | 0) % 2 ? '#ff6a3d' : '#ffd27a'; g.fillRect(x - 14, y - 6, 28 * (1 - B.dynT / (B.dynM || 16)), 3); } if (Math.random() < .2) parts.push({ x: x + (Math.random() - .5) * 20, y: y - 30, vx: 0, vy: -20, life: .8, col: 'rgba(120,120,130,.6)', g: 0 }); }
    }, n.flash > 0);
    // 主へ伸びる電気の線（動いている間だけ、ぎざぎざに光る）
    if (on && B.hp > 0 && B.st !== 'sleep') { g.strokeStyle = `rgba(159,232,255,${.5 + .4 * Math.random()})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 44); const ex = B.x, ey = B.y - 72, N = 10; for (let k = 1; k <= N; k++) { const f = k / N; g.lineTo(x + (ex - x) * f + (k < N ? (Math.random() - .5) * 14 : 0), y - 44 + (ey - (y - 44)) * f - Math.sin(f * Math.PI) * 30 + (k < N ? (Math.random() - .5) * 14 : 0)); } g.stroke(); }
    if (on) { g.fillStyle = '#2a2436'; g.fillRect(x - 14, y - 52, 28, 3); g.fillStyle = '#9fe8ff'; g.fillRect(x - 14, y - 52, 28 * n.hp / n.maxHp, 3); }
  },
  defeat(n) { SFX.boom(); shake = 5; n.st = 'off'; { const B = n.owner; if (!shielded9(B) && B.hp > 0) { B.downs = (B.downs || 0) + 1; B.dynT = B.dynM = DYN9(B); } } for (let k = 0; k < 20; k++) sparks(n.x, n.y - 24, k % 2 ? '#9fe8ff' : '#ffd27a', 1); if (!shielded9(n.owner)) { tone(600, 100, .8, 'sawtooth', .07); rings.push({ x: n.owner.x, y: n.owner.y - 60, r: 70, t: 0, dur: .6, wave: true }); } },
};
window.makeWinch = (x, y) => ({ kind: 'winch', x, y, hx: x, hy: y, hp: 32000, maxHp: 32000, st: 'sleep', t: 0, cd: 2, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, cx: x, cy: y, a: 0, slams: 0 });
FOES.winch = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[11, ['cagebot', 'cagebot']], [8, ['cagebot', 'bat']], [6, ['cagebot', 'cagebot', 'wyvern']]] },
  hit: n => n.st === 'stuck' ? { x: n.cx, y: n.cy - 14, r: 22 } : { x: n.x, y: n.y - 60, r: 30 },
  armor: n => shielded9(n) ? { mul: 0, armored: true } : n.st === 'stuck' ? { mul: 1.6, armored: false } : { mul: .7, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { if (SK.bossOn) { if (!dynamos9(n).length) makeDynamos(n); n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 4; k++) tone(120, 70, .7, 'square', .05, k * .25); } return; }
    if (n.st === 'wake') { if (n.t > 1.5) { n.st = 'idle'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.a += dt;
    // 止めた発電機は、しばらくすると動き直す（倒れた敵は動かないので、主がここで数える）
    if (n.dynT > 0 && !(n.downs >= 3)) { n.dynT -= dt; if (n.dynT <= 0) for (const e of dynamos9(n)) { e.hp = e.maxHp * (n.downs >= 2 ? .5 : .75); e.st = 'on'; e.flash = .3; SFX.wind(); tone(200, 900, .6, 'square', .05); for (let k = 0; k < 12; k++) sparks(e.x, e.y - 24, '#9fe8ff', 1); } }
    if (n.st !== 'stuck' && n.st !== 'claw' && n.st !== 'magnet') { const tx = Math.max(10 * TS, Math.min(40 * TS, girl.x + Math.cos(n.a * .7) * 80)), ty = Math.max(3 * TS, Math.min(7 * TS, girl.y - 70)); n.x += (tx - n.x) * Math.min(1, dt * .8); n.y += (ty - n.y) * Math.min(1, dt * .8); n.cx = n.x; n.cy = n.y; }
    if (n.st === 'idle') { n.cd -= dt; if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = r < .32 ? 'claw' : r < .52 ? 'cables' : r < .7 ? 'grid' : r < .86 ? 'hail' : 'magnet'; if (n.st === 'claw') { n.slams = p; n.tx = girl.x; n.ty = girl.y; rings.push({ x: n.tx, y: n.ty, r: 48, t: 0, dur: p >= 3 ? .7 : .85, warn: true }); } } }
    else if (n.st === 'claw') { const T = p >= 3 ? .7 : .85; const k = Math.min(1, n.t / T); n.cx = n.x + (n.tx - n.x) * k; n.cy = (n.y - 40) + (n.ty - (n.y - 40)) * k * k; if (n.t > T && !n.did) { n.did = 1; SFX.slam(); shake = 10; rings.push({ x: n.tx, y: n.ty, r: 48, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.tx, (girl.y - n.ty) / .7) < 48) hurtGirl(2, n.tx, n.ty); shockwave(n.tx, n.ty, 220, 170, 1); n.st = 'stuck'; n.t = 0; n.cx = n.tx; n.cy = n.ty; } }
    else if (n.st === 'stuck') { n.slams = (n.slams || 1);
      // 体力が減ると、鉤爪を引き上げて何度も続けて叩きつける（最後の一回のあとだけ長く刺さったまま）
      if (n.slams > 1 && n.t > .45) { n.slams--; n.st = 'claw'; n.t = 0; n.did = 0; n.tx = girl.x; n.ty = girl.y; rings.push({ x: n.tx, y: n.ty, r: 48, t: 0, dur: .7, warn: true }); }
      else if (n.slams <= 1 && n.t > (p >= 3 ? 1.1 : 1.4)) { n.st = 'idle'; n.cd = .6; } }
    // 天井から鉄の檻・木箱を雨のように落とす
    else if (n.st === 'hail') { if (!n.did) { n.did = 1; const pts = []; for (let k = 0; k < 4 + p * 3; k++) { const a = Math.random() * 6.28, rr = k === 0 ? 0 : 30 + Math.random() * 150; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .6]); } eruptAt(pts, 32, 1, 2, '#b8c0d0'); later(.9, () => { shake = Math.max(shake, 5); SFX.slam(); }); } if (n.t > 1.6) { n.st = 'idle'; n.cd = p >= 3 ? .5 : .8; } }
    // 磁石：少女を本体へ引き寄せながら、電気の火花をばらまく
    else if (n.st === 'magnet') { if (n.t < 2.2) { const ex = n.x - girl.x, ey = n.y - girl.y, e = Math.hypot(ex, ey) || 1; if (e > 60) move(girl, ex / e * (70 + 20 * p) * dt, ey / e * (70 + 20 * p) * dt); n.mg = (n.mg || 0) + dt; if (n.mg > (p >= 3 ? .18 : .26)) { n.mg = 0; const a = Math.random() * 6.28; fshot(n.x, n.y - 60, Math.cos(a) * 110, Math.sin(a) * 110 + 40, { col: '#9fe8ff', r: 5, life: 3 }); } if (Math.random() < .4) parts.push({ x: girl.x, y: girl.y - 14, vx: (n.x - girl.x) * .8, vy: (n.y - 60 - girl.y) * .8, life: .3, col: 'rgba(159,232,255,.7)', g: 0 }); }
      if (n.t > 2.6) { n.st = 'idle'; n.cd = .6; } }
    else if (n.st === 'cables') { if (n.t > .6 && !n.did) { n.did = 1; const a0 = Math.atan2(girl.y - n.y, girl.x - n.x) - 1; sweepBeam(n.x, n.y - 40, 240, a0, 1.3, 1.8, 1); sweepBeam(n.x, n.y - 40, 240, a0 + Math.PI, 1.3, 1.8, 1); if (p >= 3) sweepBeam(n.x, n.y - 40, 240, a0 + Math.PI / 2, -1.3, 1.8, 1); tone(400, 1600, 1.5, 'sawtooth', .03); } if (n.t > 2.4) { n.st = 'idle'; n.cd = p >= 3 ? .4 : .7; } }
    else if (n.st === 'grid') { if (!n.did) { n.did = 1; const N = 2 + p; for (let k = 0; k < N; k++) { const y = girl.y + (k - (N - 1) / 2) * 70; lineShot(7 * TS, y - 14, 0, 37 * TS, .9 + k * .1, 1); } if (p >= 2) for (let k = 0; k < 2; k++) { const x = girl.x + (k - .5) * 90; lineShot(x, 2 * TS, Math.PI / 2, 9 * TS, 1.2, 1); } } if (n.t > 1.6) { n.st = 'idle'; n.cd = p >= 3 ? .4 : .7; } }
  },
  draw(n) {
    if (S9.rise && !S.mid[9]) return; // 昇降機が上がっている間、上の部屋はまだ来ていない
    const x = n.x, y = n.y, dead = n.hp <= 0, st = n.st === 'stuck';
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 40, 10, 0, 0, 7); g.fill();
    flashDraw(() => {
      // 鉤爪までの鎖
      g.strokeStyle = '#8a8a9a'; g.lineWidth = 3; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x, y - 48); g.lineTo(n.cx, n.cy - 20); g.stroke(); g.setLineDash([]);
      g.fillStyle = dead ? '#3a3a44' : st ? '#c8a050' : '#8a8a9a'; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(n.cx, n.cy - 26); g.lineTo(n.cx + s2 * 18, n.cy - 6); g.lineTo(n.cx + s2 * 10, n.cy); g.lineTo(n.cx + s2 * 4, n.cy - 18); g.closePath(); g.fill(); }
      if (st) { g.fillStyle = (time * 10 | 0) % 2 ? '#ffd166' : '#ff6a3d'; g.fillRect(n.cx - 4, n.cy - 30, 8, 8); }
      // 本体：大きな巻き上げ機
      g.fillStyle = dead ? '#2a2a32' : '#4a4a56'; g.fillRect(x - 40, y - 96, 80, 50); g.fillStyle = '#6a6a7a'; g.fillRect(x - 40, y - 96, 80, 5);
      g.fillStyle = '#7a5a3a'; g.beginPath(); g.arc(x, y - 72, 18, 0, 7); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + time * (dead ? 0 : 2); g.beginPath(); g.moveTo(x, y - 72); g.lineTo(x + Math.cos(a) * 18, y - 72 + Math.sin(a) * 18); g.stroke(); }
      g.fillStyle = dead ? '#2a1a1a' : '#ff5a4a'; g.fillRect(x - 32, y - 88, 8, 6); g.fillRect(x + 24, y - 88, 8, 6);
      for (const s2 of [-1, 1]) { g.fillStyle = '#5a5a66'; g.fillRect(x + s2 * 46 - 6, y - 90, 12, 30); const w = Math.abs(Math.sin(time * 30 + s2)) * 16; g.fillStyle = '#b8c0d0'; g.fillRect(x + s2 * 46 - w, y - 96, w * 2, 3); }
    }, n.flash > 0);
    if (st && !dead) stars(n.cx, n.cy - 40);
    if (!dead && n.st !== 'sleep' && shielded9(n)) { g.strokeStyle = `rgba(159,232,255,${.45 + .25 * Math.sin(time * 9)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 70, 58, 40, 0, 0, 7); g.stroke(); g.fillStyle = 'rgba(159,232,255,.08)'; g.fill(); }
  },
  defeat(n) { bossDown(n); n.cx = n.x; n.cy = n.y; for (const e of dynamos9(n)) e.hp = 0; },
};

defineStage(9, {
  build: build9, start: [8, 37], cp: [4.5, 34.6], benches: [[3, 33, 4.5, 34.6], [24, 13, 25.5, 14.6]],
  loot: { '13,40': 'card', '33,17': 'goldgear', '43,9': 'card' },
  spawn(E) { E(makePickman, [[10, 38]]); E(makeBat, [[12, 35]]); },
  boss: { make: makeWinch, at: [25, 5] }, arena: [6, 2, 44, 10], needMid: true, stairs: [25, 3],
  lantern: 84, tint: 'rgba(60,60,80,.12)',
  lights(L) { { const X0 = SHAFT9[0] * TS, Y0 = SHAFT9[1] * TS, X1 = (SHAFT9[2] + 1) * TS, H = (SHAFT9[3] + 1) * TS - Y0; for (let k = 0; k < 4; k++) { const y = Y0 + ((k * 330 + S9.off + 90) % (H + 330)) - 330; L.push({ x: X0 + 9, y, r: 70 }, { x: X1 - 9, y: y + 40, r: 70 }); } } for (const k in PLAT9) if (!S9.broken[k]) { const [x0, y0, x1, y1] = PLAT9[k]; L.push({ x: (x0 + x1 + 1) / 2 * TS, y: (y0 + y1 + 1) / 2 * TS, r: 150 }); } for (const e of enemies) if (e.kind === 'dynamo' && e.hp > 0 && e.owner.st !== 'sleep') L.push({ x: e.x, y: e.y - 40, r: 70 }); },
  solid: s9solid, sight: s9sight, tile: s9tile, under: s9under, back: s9back,
  objs(objs) {
    if (at(21, 33) === '!') objs.push({ y: 33 * TS + 28, d: () => { const X = TC(21), Y = 33 * TS + 26, on = S9.rise || S.mid[9]; g.fillStyle = '#2a2430'; g.fillRect(X - 10, Y - 6, 20, 10); g.strokeStyle = '#a8752e'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, Y - 4); g.lineTo(X + (on ? -10 : 10), Y - 22); g.stroke(); g.fillStyle = on ? '#9fe08a' : '#c0392b'; g.fillRect(X + (on ? -13 : 7), Y - 26, 6, 6); } });
    for (const r of S9.rubble) objs.push({ y: r.y + 2, d: () => { const k = Math.min(1, r.t / r.warn); if (r.t < r.warn) { g.fillStyle = `rgba(0,0,0,${.15 + .4 * k})`; g.beginPath(); g.ellipse(r.x, r.y, 5 + 11 * k, 3 + 4 * k, 0, 0, 7); g.fill(); const fy = r.y - 220 * (1 - k); g.fillStyle = '#6a6a76'; g.fillRect(r.x - 7, fy - 14, 14, 10); } } });
    // 上がる進み具合：右の壁の目盛り
    if (S9.rise || S.mid[9]) objs.push({ y: 0, d: () => { const X = 41 * TS + 8, y0 = 21 * TS, h = 18 * TS, fr = S.mid[9] ? 1 : Math.min(1, S9.wave / 4); g.fillStyle = '#1a1a22'; g.fillRect(X, y0, 10, h); g.fillStyle = '#ffd27a'; g.fillRect(X + 2, y0 + h * (1 - fr), 6, h * fr); for (let k = 1; k < 4; k++) { g.fillStyle = '#5a5a66'; g.fillRect(X - 2, y0 + h * k / 4, 14, 2); } } });
  },
  interact(L, P) { if (!S9.rise && !S.mid[9]) L.push({ p: P(21.5, 34.3), act: lever9 }); },
  birdTargets: () => !S9.rise && !S.mid[9] && inRect(girl.x, girl.y, RIDE9) ? [{ x: TC(21), y: 33.4 * TS, act: lever9 }] : [],
  onStart() { Object.assign(S9, { rise: false, wave: 0, waveT: 0, rubble: [], rubT: 2, off: 0, done: false, phase: 'idle', bt: 0, broken: {}, fall: [] }); if (S.mid[9]) arrive9(); },
  onRespawn() {
    // 入口からやり直すときは、昇降機もはじめから（ボスを倒していなければ）。上の控えの間からなら、そのまま
    const atStart = SK.cp[1] > 30;
    if (!SK.bossDead && (atStart || !S.mid[9])) { S.mid[9] = false; Object.assign(S9, { rise: false, wave: 0, waveT: 0, phase: 'idle', broken: {}, low: null, high: null, lowDrop: 0, highOff: 0, off: 0 }); S9.fall.length = 0; for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].wave) enemies.splice(i, 1); MAP = build9(); dirty = true; }
    S9.rubble.length = 0; },
  update(dt) {
    for (let i = S9.fall.length - 1; i >= 0; i--) { const f = S9.fall[i]; f.vy += 500 * dt; f.y += f.vy * dt; f.a += f.va * dt; if (f.y > (SHAFT9[3] + 8) * TS) S9.fall.splice(i, 1); }
    if (mode !== 'play') return;
    if (S9.rise && !S.mid[9]) {
      if (S9.high && !S9.high.done && (S9.snapT = (S9.snapT || 0) + 1) % 6 === 0) S9.high.step(1);
      if (S9.phase !== 'arrive') S9.off += dt * 110; S9.lowDrop = (S9.lowDrop || 0) + dt * 110; if (S9.lowDrop > 2000) S9.low = null; if (Math.random() < dt * 3) shake = Math.max(shake, 1);
      const alive = enemies.filter(e => e.wave && e.hp > 0).length; S9.waveT -= dt;
      if (S9.phase === 'wave') {
        if (S9.wave === 0 && S9.waveT <= 0) { spawnWave(0); S9.wave = 1; S9.waveT = 30; }
        else if (S9.wave > 0 && (alive === 0 || S9.waveT <= 0)) { if (S9.wave < 4) { S9.phase = 'break'; S9.bk = BREAK9[S9.wave - 1]; S9.bt = warn9(S9.bk); SFX.alert(); } else if (alive === 0) { S9.phase = 'arrive'; if (S9.high) S9.high.step(99); S9.arrT = 0; S9.highOff = -700; tone(70, 50, 1.2, 'sawtooth', .07); } }
      } else if (S9.phase === 'break') { S9.bt -= dt; if (Math.random() < dt * 10) { const [x0, y0, x1, y1] = PLAT9[S9.bk]; sparks((x0 + Math.random() * (x1 - x0 + 1)) * TS, (y1 + 1) * TS, '#ffd27a', 1); } if (Math.random() < dt * 2) tone(140 + Math.random() * 60, 90, .3, 'sawtooth', .03);
        if (S9.bt <= 0) { collapse9(S9.bk); S9.phase = 'gap'; S9.bt = 1.8; } }
      else if (S9.phase === 'arrive') { S9.arrT += dt; const k = Math.min(1, S9.arrT / 1.4); S9.highOff = -700 * (1 - k * k); S9.off += dt * 110 * (1 - k); if (k >= 1) arrive9(true); }
      else if (S9.phase === 'gap') { S9.bt -= dt; if (S9.bt <= 0) { spawnWave(S9.wave); S9.wave++; S9.waveT = 30; S9.phase = 'wave'; } }
      // 落ちてくる破片
      S9.rubT -= dt; if (S9.rubT <= 0) { S9.rubT = 1.1 + Math.random() * .8; const x = girl.x + (Math.random() - .5) * 200, y = girl.y + (Math.random() - .5) * 140; if (!solidAt(x / TS | 0, y / TS | 0)) S9.rubble.push({ x, y, t: 0, warn: .9 }); }
    }
    for (let i = S9.rubble.length - 1; i >= 0; i--) { const r = S9.rubble[i], was = r.t < r.warn; r.t += dt; if (was && r.t >= r.warn) { SFX.thunk(); for (let q = 0; q < 8; q++) sparks(r.x, r.y - 4, '#8a8a9a', 1); if (Math.hypot(girl.x - r.x, (girl.y - r.y) * 1.3) < 18) hurtGirl(1, r.x, r.y - 10); } if (r.t > r.warn + .5) S9.rubble.splice(i, 1); }
  },
});
