// 夜明けの城 — ステージ7「地下墓所」
// 暗い墓所。火皿（L）は叩くか E で灯せる。部屋の火皿を全部灯すと、封じられた扉（D）が開く。
// 明かりのない暗がりに居続けると、床から亡者の手が伸びる（火皿を灯すと安全になる）。亡霊は明かりの外ではほとんど傷つかない（火皿の明かりの中へおびき出す）。燭台持ちは灯した火を消しに行く。
// 中ボス：墓守の大鎧（正面の盾が硬い。背中が弱い）。ボス：燭台の司祭（燭台の火を消してまわる。灯っている燭台が多いほど弱る）
'use strict';
const BR7 = { A: [[5, 29], [17, 29], [5, 34], [17, 34]], B: [[50, 32], [56, 32], [50, 42], [56, 42]], C: [[13, 12], [45, 12], [29, 3], [29, 23]] };
// 十字の礼拝堂（ボスの間）：横の腕と縦の柱の二つの長方形
const CHAPEL7 = [[12, 9, 46, 16], [23, 2, 35, 24]], ARENA7 = [12, 1, 46, 24];
// 明かりのない所では、床から亡者の手が伸びる（入口の部屋・控えの間・礼拝堂はのぞく）
const SAFE7 = [[2, 38, 11, 44], [50, 22, 58, 27], ARENA7];
const S7 = { lit: {}, open: {}, darkT: 3 };
const DOOR7 = { A: [[21, 30], [22, 30], [21, 31], [22, 31], [21, 32], [22, 32]], B: [[53, 28], [54, 28], [55, 28], [53, 29], [54, 29], [55, 29]] };
const litKey = (x, y) => x + ',' + y;
const isLit = (x, y) => !!S7.lit[litKey(x, y)];
function allBr() { const r = []; for (const k in BR7) for (const [x, y] of BR7[k]) r.push([x, y, k]); return r; }
function litNear(px, py, R = 140) { for (const [x, y] of allBr()) if (isLit(x, y) && Math.hypot(TC(x) - px, TC(y) - py) < R) return true; return false; }
// 灯した火はしばらく（GRACE7秒）消されない。そのあいだに次の燭台へ走れる
const GRACE7 = 20, S7at = {};
const guarded7 = (x, y) => isLit(x, y) && time - (S7at[litKey(x, y)] || -99) < GRACE7;
function lightBr(x, y) { const k = litKey(x, y); if (S7.lit[k]) return; S7.lit[k] = true; S7at[k] = time; SFX.pick(); tone(500, 900, .3, 'triangle', .05); for (let q = 0; q < 14; q++) sparks(TC(x), y * TS + 6, '#ffd166', 1); check7(); }
function snuff(x, y) { const k = litKey(x, y); if (!S7.lit[k] || guarded7(x, y)) return; delete S7.lit[k]; tone(400, 120, .4, 'sine', .05); for (let q = 0; q < 10; q++) parts.push({ x: TC(x), y: y * TS + 4, vx: (Math.random() - .5) * 20, vy: -20 - Math.random() * 20, life: .9, col: 'rgba(120,120,140,.6)', g: -5 }); }
function check7() { for (const k of ['A', 'B']) if (!S7.open[k] && BR7[k].every(([x, y]) => isLit(x, y))) { S7.open[k] = true; for (const [x, y] of DOOR7[k]) MAP[y][x] = '.'; dirty = true; SFX.gate(); shake = 4; } }
const litCount7 = () => BR7.C.filter(([x, y]) => isLit(x, y)).length;

// 地図：南西の入口 → 埋葬の広間（火皿A、北に小さな納骨室）→ 扉A → 長い回廊 → 南東の納骨堂（火皿B）→ 扉B
//       → 控えの間 → 北東の墓守の間（二体の大鎧）→ 十字の礼拝堂（燭台の司祭）。暗い所では亡者の手に気をつける
function build7() {
  const m = blankMap(60, 46);
  room(m, 2, 38, 11, 44); m[39][3] = 'W'; m[38][7] = 'T'; fillM(m, 5, 37, 6, 38, '.');
  room(m, 2, 26, 20, 36); for (const [x, y] of [[9, 31], [13, 31], [11, 28], [11, 35]]) m[y][x] = 'P';
  fillM(m, 6, 23, 7, 26, '.'); room(m, 2, 14, 10, 22);
  for (const [x, y] of DOOR7.A) m[y][x] = 'D';
  room(m, 23, 28, 47, 33); for (const [x, y] of [[28, 31], [34, 30], [40, 32], [44, 30]]) m[y][x] = 'P';
  room(m, 48, 29, 58, 44); for (const [x, y] of [[53, 36], [53, 38]]) m[y][x] = 'P';
  for (const [x, y] of DOOR7.B) m[y][x] = 'D';
  room(m, 50, 22, 58, 27); m[23][51] = 'W'; m[22][57] = 'T'; fillM(m, 53, 21, 55, 22, '.');
  room(m, 48, 1, 58, 20); for (const x of [50, 56]) m[1][x] = 'T'; for (const [x, y] of [[50, 14], [56, 14]]) m[y][x] = 'P';
  fillM(m, 47, 11, 47, 14, 'Z');
  room(m, 12, 8, 46, 16); room(m, 23, 1, 35, 24); for (const [x, y] of [[25, 10], [33, 10], [25, 15], [33, 15]]) m[y][x] = 'P';
  for (const x of [16, 42]) m[8][x] = 'T'; for (const x of [25, 33]) m[1][x] = 'T';
  for (const k in BR7) for (const [x, y] of BR7[k]) m[y][x] = 'L';
  for (const [x, y] of [[9, 16], [3, 15], [57, 43], [24, 29], [57, 19]]) m[y][x] = 'c';
  for (const [x, y] of [[3, 44], [19, 27], [46, 29], [49, 43], [57, 2], [3, 21]]) m[y][x] = 'o';
  for (const [x, y] of [[10, 44], [3, 27], [8, 21], [30, 33], [38, 29], [57, 30], [49, 19]]) m[y][x] = 'k';
  return m;
}
const s7solid = c => c === 'L' || c === 'D' ? true : undefined;
const s7sight = c => c === 'L' ? false : c === 'D' ? true : undefined;
function s7tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === 'L') { floorTile(gg, x, y, 'rgba(30,20,40,.3)'); return true; }
  if (c === 'D') { floorTile(gg, x, y); gg.fillStyle = '#3a3448'; gg.fillRect(X, Y - 8, TS, TS + 8); gg.fillStyle = '#5a5070'; gg.fillRect(X + 2, Y - 6, TS - 4, 3); gg.fillStyle = '#c8a0ff'; gg.fillRect(X + 13, Y + 6, 6, 6); gg.fillStyle = '#2a2236'; gg.fillRect(X + 15, Y + 8, 2, 2); return true; }
  return false;
}
function brDraw(x, y) {
  const X = TC(x), Y = (y + 1) * TS - 4, lit = isLit(x, y);
  g.fillStyle = '#4a4458'; g.fillRect(X - 4, Y - 18, 8, 18); g.fillStyle = '#6a6080'; g.fillRect(X - 12, Y - 24, 24, 7); g.fillStyle = '#2a2236'; g.fillRect(X - 10, Y - 26, 20, 3);
  if (lit) for (let k = 0; k < 3; k++) { g.fillStyle = k === 1 ? '#ffe29a' : '#ffa44d'; const fx2 = X - 6 + k * 6, h = 8 + Math.sin(time * 9 + k * 2 + x) * 3; g.beginPath(); g.moveTo(fx2 - 4, Y - 25); g.quadraticCurveTo(fx2, Y - 25 - h * 2, fx2 + 4, Y - 25); g.fill(); }
  else { g.fillStyle = 'rgba(160,150,180,.4)'; g.fillRect(X - 1, Y - 32 - (time * 8 % 6), 2, 3); }
}

// ================= 雑魚 =================
window.makeWraith = (x, y) => mk('wraith', x, y, 20, { a: Math.random() * 6 });
window.makeArmorK = (x, y) => mk('armork', x, y, 45, { dir: 'down' });
window.makeArmork = window.makeArmorK; // 呼び出し（召喚）用の名前
window.makeSnuffer = (x, y) => mk('snuffer', x, y, 18);
const inLight = n => litNear(n.x, n.y - 20);
FOES.wraith = {
  kb: 60, fade: 1, hit: n => ({ x: n.x, y: n.y - 26, r: 11 }),
  armor: n => inLight(n) ? { mul: 1, armored: false } : { mul: .2, armored: true },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.a += dt * 2;
    if (n.st === 'idle') { if (d < 240) n.st = 'drift'; return; }
    n.face = dx >= 0 ? 1 : -1; const want = d > 90 ? 1 : d < 50 ? -1 : 0;
    flyMove(n, (dx / d * want * 55 + Math.cos(n.a) * 20) * dt, (dy / d * want * 55 + Math.sin(n.a * 1.3) * 16) * dt);
    if (d < 22 && n.cd <= 0) { hurtGirl(1, n.x, n.y); n.cd = 1; } n.cd -= dt;
    if (n.cd <= 0 && d < 220 && Math.random() < dt * .8) { const a = Math.atan2(girl.y - 16 - (n.y - 26), girl.x - n.x); fshot(n.x, n.y - 26, Math.cos(a) * 120, Math.sin(a) * 120, { col: '#b8a0ff', r: 6, slow: 1 }); n.cd = 2.4; }
  },
  draw(n) {
    const x = n.x, y = n.y - 8 + Math.sin(n.a * 2) * 3, dead = n.hp <= 0, L = inLight(n);
    g.save(); g.globalAlpha = dead ? Math.max(0, 1 - n.t * 2) : L ? .95 : .55;
    flashDraw(() => {
      g.fillStyle = L ? '#cfc8e8' : '#8a80b0'; g.beginPath(); g.moveTo(x - 12, y); g.quadraticCurveTo(x - 14, y - 30, x, y - 36); g.quadraticCurveTo(x + 14, y - 30, x + 12, y); for (let k = 0; k < 4; k++) g.lineTo(x + 12 - k * 8 - 4, y - (k % 2 ? 6 : 0)); g.closePath(); g.fill();
      g.fillStyle = '#1a1424'; g.fillRect(x - 6, y - 30, 12, 9); g.fillStyle = L ? '#ff8a6a' : '#c8a0ff'; g.fillRect(x - 4 + n.face, y - 27, 2, 2); g.fillRect(x + 2 + n.face, y - 27, 2, 2);
    }, n.flash > 0);
    g.restore();
  },
  defeat(n) { SFX.wound(); n.st = 'dead'; lootMats(n, 6, 16); cardDrop(n, .08); for (let k = 0; k < 14; k++) parts.push({ x: n.x, y: n.y - 20, vx: (Math.random() - .5) * 60, vy: -Math.random() * 60, life: .7, col: 'rgba(200,190,240,.7)', g: 0 }); },
};
FOES.armork = {
  kb: 20, fade: 1, hit: n => ({ x: n.x, y: n.y - 26, r: 12 }),
  armor(n, kind, fx2, fy) { const v = DV[n.dir || 'down'], ux = fx2 - n.x, uy = fy - n.y, d = Math.hypot(ux, uy) || 1; return (ux * v[0] + uy * v[1]) / d > .35 ? { mul: .2, armored: true } : { mul: 1.2, armored: false }; },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'idle') { if (seesGirl(n, 220)) n.st = 'walk'; return; }
    if (n.st === 'walk') { n.dir = dirTo(dx, dy); if (d > 36) move(n, dx / d * 30 * dt, dy / d * 30 * dt, 8); n.cd -= dt; if (d < 70 && n.cd <= 0) { n.st = 'aim'; n.t = 0; n.ta = Math.atan2(girl.y - 14 - (n.y - 20), girl.x - n.x); lineShot(n.x, n.y - 20, n.ta, 80, .6, 1); } }
    else if (n.st === 'aim') { if (n.t > .9) { n.st = 'walk'; n.cd = 1.6; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, v = DV[n.dir || 'down']; shadow(x, y, 11);
    flashDraw(() => {
      if (dead) { g.fillStyle = '#5a5868'; g.fillRect(x - 14, y - 6, 28, 6); g.fillStyle = '#7a7890'; g.fillRect(x - 4, y - 10, 10, 5); return; }
      g.fillStyle = '#3a3848'; g.fillRect(x - 7, y - 14, 5, 14); g.fillRect(x + 2, y - 14, 5, 14);
      g.fillStyle = '#6a6880'; g.fillRect(x - 10, y - 36, 20, 23); g.fillStyle = '#8a88a0'; g.fillRect(x - 10, y - 36, 20, 3);
      g.fillStyle = '#7a7890'; g.fillRect(x - 7, y - 48, 14, 12); g.fillStyle = '#1a1424'; g.fillRect(x - 5, y - 43, 10, 2); g.fillStyle = '#c8a0ff'; g.fillRect(x - 3, y - 43, 2, 2); g.fillRect(x + 1, y - 43, 2, 2);
      // 盾は向いている側に
      g.fillStyle = '#8a7a5a'; g.fillRect(x + v[0] * 12 - 6, y - 34 + v[1] * 6, 12, 18); g.fillStyle = '#c8a050'; g.fillRect(x + v[0] * 12 - 1, y - 30 + v[1] * 6, 2, 10);
      g.strokeStyle = '#b8c0d0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - v[0] * 8, y - 24); g.lineTo(x + v[0] * 26 - v[1] * 8, y - 24 + v[1] * 20); g.stroke();
    }, n.flash > 0);
  },
  defeat(n) { SFX.armor(); n.st = 'dead'; lootMats(n, 7, 18); cardDrop(n, .1); },
};
FOES.snuffer = {
  kb: 90, fade: 1, hit: n => ({ x: n.x, y: n.y - 14, r: 9 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    let best = null, bd = 1e9; for (const [x, y] of allBr()) if (isLit(x, y) && !guarded7(x, y)) { const q = Math.hypot(TC(x) - n.x, TC(y) - n.y); if (q < bd && q < 420) { bd = q; best = [x, y]; } }
    if (best) { const tx = TC(best[0]), ty = (best[1] + 1.4) * TS, ex = tx - n.x, ey = ty - n.y, e = Math.hypot(ex, ey) || 1; if (e > 10) { move(n, ex / e * 60 * dt, ey / e * 60 * dt, 6); n.sn = 0; } else { n.sn = (n.sn || 0) + dt; if (n.sn > 4.5) { snuff(best[0], best[1]); n.sn = 0; } } n.face = ex >= 0 ? 1 : -1; }
    else if (d < 120) { move(n, -dx / d * 50 * dt, -dy / d * 50 * dt, 6); n.face = dx >= 0 ? -1 : 1; }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; shadow(x, y, 8);
    flashDraw(() => {
      if (dead) { g.fillStyle = '#4a3a4a'; g.fillRect(x - 8, y - 4, 16, 4); return; }
      const st = Math.sin(n.t * 10) * 1.5; g.fillStyle = '#3a2a3a'; g.fillRect(x - 5, y - 8, 4, 8 + st); g.fillRect(x + 1, y - 8, 4, 8 - st);
      /* 火消しの小鬼：ずきんの外套・とがった耳・光る目 */ g.fillStyle = '#4a3458'; g.beginPath(); g.moveTo(x - 10, y - 5); g.lineTo(x - 7, y - 20); g.lineTo(x + 7, y - 20); g.lineTo(x + 10, y - 5); g.closePath(); g.fill(); g.fillStyle = '#7a5a8a'; g.beginPath(); g.moveTo(x - 9, y - 17); g.quadraticCurveTo(x - 9, y - 30, x - n.face * 5, y - 36); g.quadraticCurveTo(x + 9, y - 30, x + 9, y - 17); g.closePath(); g.fill(); g.fillStyle = '#1c1024'; g.beginPath(); g.ellipse(x + n.face * 2, y - 20, 6, 5, 0, 0, 7); g.fill(); g.fillStyle = '#ffd27a'; g.fillRect(x + n.face * 2 - 3, y - 22, 2, 3); g.fillRect(x + n.face * 2 + 2, y - 22, 2, 3); g.fillStyle = '#c8a050'; g.fillRect(x - 8, y - 12, 16, 2); g.fillRect(x - 2, y - 13, 4, 4);
      g.strokeStyle = '#8a8070'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + n.face * 6, y - 16); g.lineTo(x + n.face * 14, y - 32); g.stroke(); g.fillStyle = '#a89878'; g.beginPath(); g.moveTo(x + n.face * 14 - 5, y - 30); g.lineTo(x + n.face * 14 + 5, y - 30); g.lineTo(x + n.face * 14, y - 38); g.closePath(); g.fill();
      if (n.sn > 0) { g.fillStyle = '#ff6a6a'; g.fillRect(x - 8, y - 34, 16 * Math.min(1, n.sn / 2), 2); }
    }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 5, 14); cardDrop(n, .06); },
};

// ================= 中ボス：墓守の大鎧 =================
window.makeGraveKnight = (x, y) => mk('graveknight', x, y, 6500, { st: 'sleep', dir: 'down', dd: [0, 1] });
// 墓守は二体ひと組。片方が倒れると、残った方が怒って速くなる。二体とも倒すと中ボス撃破
window.makeGraveKnightPair = (x, y) => {
  const a = mk('graveknight', x, y, 5200, { st: 'sleep', dir: 'down', dd: [0, 1] }); let bx = x + 4 * TS; if (solidAt(bx / TS | 0, (y - 4) / TS | 0)) bx = x - 4 * TS;
  const b = mk('graveknight', bx, y, 5200, { st: 'sleep', dir: 'down', dd: [0, 1] }); a.twin = b; b.twin = a; a.tint = 0; b.tint = 1; enemies.push(b); return a;
};
FOES.graveknight = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [0], [11, ['armork']]] },
  hit: n => ({ x: n.x, y: n.y - 30, r: 22 }),
  armor(n, kind, fx2, fy) { if (n.st === 'stagger') return { mul: 1.8, armored: false }; const v = DV[n.dir], ux = fx2 - n.x, uy = fy - n.y, d = Math.hypot(ux, uy) || 1, dot = (ux * v[0] + uy * v[1]) / d; return dot > .3 ? { mul: .6, armored: true } : dot < -.3 ? { mul: 1.6, armored: false } : { mul: 1, armored: false }; },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { wakeMid(n); if (n.st === 'roar' && n.twin && n.twin.st === 'sleep') { n.twin.st = 'roar'; n.twin.t = .3; } return; }
    if (n.st === 'roar') { if (n.t > 1.1) { n.st = 'walk'; n.cd = n.tint ? 2.2 : 1; } return; }
    const alone = n.twin && n.twin.hp <= 0, p = alone ? 3 : n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3;
    // 二体のときは、片方が正面、もう片方は少女の背中側へ回り込もうとする（挟み撃ち）
    let gx = dx, gy = dy, gd = d; if (n.twin && !alone && n.tint) { const tw = n.twin, ux = girl.x - tw.x, uy = girl.y - tw.y, ud = Math.hypot(ux, uy) || 1; const px = girl.x + ux / ud * 90, py = girl.y + uy / ud * 70; gx = px - n.x; gy = py - n.y; gd = Math.hypot(gx, gy) || 1; }
    if (n.st === 'walk') { n.dir = dirTo(dx, dy); const sp = alone ? 62 : 42; if (gd > 30 && d > 60) move(n, gx / gd * sp * dt, gy / gd * sp * dt, 18); n.cd -= dt * (n.twin && !alone ? .7 : 1); // 二体いる間は、一体ずつの攻撃の間隔が少し長い
      if (n.cd <= 0) { n.t = 0; n.did = 0; n.rep = p >= 3 ? 2 : 1; if (d < 110 && Math.random() < .6) { n.st = 'sweep'; const v = DV[n.dir]; rings.push({ x: n.x + v[0] * 30, y: n.y + v[1] * 20, r: 76, t: 0, dur: .9, warn: true }); } else { n.st = 'bprep'; n.dd = [dx / d, dy / d]; SFX.alert(); } } }
    else if (n.st === 'sweep') { if (n.t > .9 && !n.did) { n.did = 1; SFX.swing(); shake = 5; const v = DV[n.dir], ux = girl.x - n.x, uy = girl.y - n.y, q = Math.hypot(ux, uy) || 1; if (q < 92 && (ux * v[0] + uy * v[1]) / q > -.25) hurtGirl(2, n.x, n.y); for (let k = 0; k < 12; k++) sparks(n.x + v[0] * 40 + (Math.random() - .5) * 60, n.y + v[1] * 30, '#cfd6e6', 1); }
      if (n.t > 1.3) { if (--n.rep > 0) { n.t = 0; n.did = 0; n.dir = dirTo(girl.x - n.x, girl.y - n.y); const v = DV[n.dir]; rings.push({ x: n.x + v[0] * 30, y: n.y + v[1] * 20, r: 76, t: 0, dur: .6, warn: true }); n.t = .2; } else { n.st = 'walk'; n.cd = 1; } } }
    else if (n.st === 'bprep') { if (n.t < .4) n.dd = [dx / d, dy / d]; n.dir = dirTo(n.dd[0], n.dd[1]); if (n.t > .75) { n.st = 'bash'; n.t = 0; SFX.stomp(); } }
    else if (n.st === 'bash') { const hit = move(n, n.dd[0] * 300 * dt, n.dd[1] * 300 * dt, 18); if (d < 34) hurtGirl(2, n.x, n.y); if (hit) { n.st = 'stagger'; n.t = 0; shake = 8; SFX.slam(); } else if (n.t > .55) { n.st = 'walk'; n.cd = 1; } }
    else if (n.st === 'stagger') { if (n.t > 1.6) { n.st = 'walk'; n.cd = .8; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, v = DV[n.dir || 'down'];
    if (n.st === 'bprep') { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * Math.min(1, n.t / .5)})`; g.lineWidth = 16; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + n.dd[0] * 200, y - 8 + n.dd[1] * 200); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 24, 8, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#4a4858'; g.fillRect(x - 26, y - 10, 52, 10); g.fillStyle = '#6a6878'; g.fillRect(x - 8, y - 16, 16, 6); return; }
      const pr = (n.st === 'sweep' && n.t < .8 || n.st === 'bprep') && (n.t * 12 | 0) % 2;
      g.fillStyle = '#2a2836'; g.fillRect(x - 12, y - 20, 9, 20); g.fillRect(x + 3, y - 20, 9, 20);
      g.fillStyle = pr ? '#ffffff' : '#5a5870'; g.fillRect(x - 18, y - 52, 36, 34); g.fillStyle = '#7a7890'; g.fillRect(x - 18, y - 52, 36, 4); g.fillStyle = '#3a3848'; g.fillRect(x - 2, y - 48, 4, 28);
      g.fillStyle = '#6a6880'; g.fillRect(x - 11, y - 70, 22, 18); g.fillStyle = '#1a1424'; g.fillRect(x - 8, y - 62, 16, 3); g.fillStyle = '#ff6a8a'; g.fillRect(x - 6, y - 62, 3, 3); g.fillRect(x + 3, y - 62, 3, 3);
      g.fillStyle = n.tint ? '#3a6a8a' : '#8a3a4a'; g.fillRect(x - 2, y - 78, 4, 9); if (n.twin && n.twin.hp <= 0) { g.fillStyle = (time * 8 | 0) % 2 ? '#ff5a5a' : '#ff9a6a'; g.fillRect(x - 6, y - 62, 3, 3); g.fillRect(x + 3, y - 62, 3, 3); }
      g.fillStyle = '#8a7a5a'; g.fillRect(x + v[0] * 20 - 10, y - 50 + v[1] * 8, 20, 28); g.fillStyle = '#c8a050'; g.fillRect(x + v[0] * 20 - 2, y - 44 + v[1] * 8, 4, 16);
      const sw = n.st === 'sweep' ? Math.min(1, n.t / .8) * 2.6 - 1.3 : -.6, a = Math.atan2(v[1], v[0]) + sw; g.strokeStyle = '#d8e0ee'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - v[0] * 6, y - 34); g.lineTo(x + Math.cos(a) * 62, y - 34 + Math.sin(a) * 40); g.stroke();
    }, n.flash > 0);
    if (n.st === 'stagger' && !dead) stars(x, y - 86);
  },
  defeat(n) { if (n.twin && n.twin.hp > 0) { n.st = 'dead'; SFX.boom(); shake = 7; for (let k = 0; k < 24; k++) sparks(n.x, n.y - 20, '#cfd6e6', 1); const t = n.twin; t.flash = .3; tone(140, 70, .9, 'sawtooth', .08); rings.push({ x: t.x, y: t.y - 30, r: 60, t: 0, dur: .6, wave: true }); return; } midDefeat(n, 'whip4'); },
};

// ================= ボス：燭台の司祭 =================
window.makePriest = (x, y) => ({ kind: 'priest', x, y, hx: x, hy: y, hp: 15000, maxHp: 15000, st: 'sleep', t: 0, cd: 2, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, tp: 6, sn: 10 });
FOES.priest = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[14, ['wraith']], [11, ['wraith', 'snuffer']], [9, ['wraith', 'wraith']]] },
  hit: n => ({ x: n.x, y: n.y - 34, r: 20 }),
  armor: () => { const c = litCount7(); return { mul: .25 + .35 * c, armored: c < 2 }; },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 3; k++) tone(220, 110, .9, 'sine', .07, k * .35); } return; }
    if (n.st === 'wake') { if (n.t > 1.5) { n.st = 'idle'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    // 少女から距離をとって漂う
    const want = d < 130 ? -1 : d > 220 ? 1 : 0; move(n, dx / d * want * 50 * dt, dy / d * want * 50 * dt, 16);
    n.tp -= dt; n.sn -= dt;
    if (n.sn <= 0) { n.sn = p >= 3 ? 14 : 20; const lit = BR7.C.filter(([x, y]) => isLit(x, y) && !guarded7(x, y)); if (lit.length) { const [bx, by] = lit[Math.random() * lit.length | 0]; hazards.push({ k: 'line', x: n.x, y: n.y - 34, a: Math.atan2(by * TS - (n.y - 34), TC(bx) - n.x), len: Math.hypot(TC(bx) - n.x, by * TS - (n.y - 34)), t: -.6, dur: .3, dmg: 1 }); later(.6, () => snuff(bx, by)); } }
    if (n.tp <= 0) { n.tp = p >= 3 ? 4.5 : 6.5; for (let k = 0; k < 16; k++) parts.push({ x: n.x, y: n.y - 30, vx: (Math.random() - .5) * 80, vy: (Math.random() - .5) * 80, life: .5, col: 'rgba(200,160,255,.7)', g: 0 }); for (let k = 0; k < 10; k++) { const R7 = CHAPEL7[Math.random() * 2 | 0], nx = TC(R7[0] + 1 + Math.random() * (R7[2] - R7[0] - 2)), ny = TC(R7[1] + 1 + Math.random() * (R7[3] - R7[1] - 2)); if (!solidAt(nx / TS | 0, ny / TS | 0) && Math.hypot(nx - girl.x, ny - girl.y) > 140) { n.x = nx; n.y = ny; break; } } tone(1200, 300, .3, 'sine', .04); }
    if (n.st === 'idle') { n.cd -= dt; if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = p >= 2 && r < .3 ? 'souls' : r < .45 ? 'wisp' : r < .78 ? 'pillar' : 'ring'; if (n.st === 'ring') rings.push({ x: n.x, y: n.y, r: 80, t: 0, dur: .8, warn: true }); } }
    else if (n.st === 'wisp') { if (n.t > .5 && !n.did) { n.did = 1; const a = Math.atan2(girl.y - 16 - (n.y - 34), girl.x - n.x), N = p >= 2 ? 6 : 5; for (let k = 0; k < N; k++) { const o = (k - (N - 1) / 2) * .22; fshot(n.x, n.y - 34, Math.cos(a + o) * 130, Math.sin(a + o) * 130, { col: '#c8a0ff', r: 6, slow: 1 }); } tone(800, 1200, .3, 'sine', .04); } if (n.t > 1.1) { n.st = 'idle'; n.cd = p >= 3 ? .9 : 1.3; } }
    // 迷い火：ゆっくり追いかけてくる魂の火（壁や柱に当たると消える）
    else if (n.st === 'souls') { if (n.t > .6 && !n.did) { n.did = 1; const N = p >= 3 ? 4 : 3; for (let k = 0; k < N; k++) { const a = -Math.PI / 2 + (k - (N - 1) / 2) * .9; fshot(n.x + Math.cos(a) * 20, n.y - 50, Math.cos(a) * 95, Math.sin(a) * 95, { col: '#9fe0ff', r: 7, home: 1.7, life: 5 }); } tone(400, 900, .5, 'sine', .05); } if (n.t > 1.3) { n.st = 'idle'; n.cd = p >= 3 ? .9 : 1.2; } }
    else if (n.st === 'pillar') { if (!n.did) { n.did = 1; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 2 + p; k++) { const a = Math.random() * 6.28, rr = 40 + Math.random() * 100; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 30, 1, 1, '#ffa44d'); } if (n.t > 1.4) { n.st = 'idle'; n.cd = p >= 3 ? .9 : 1.3; } }
    else if (n.st === 'ring') { if (n.t > .8 && !n.did) { n.did = 1; shockwave(n.x, n.y, 260, 160, 1); if (p >= 2) later(.4, () => shockwave(n.x, n.y, 260, 160, 1)); } if (n.t > 1.4) { n.st = 'idle'; n.cd = 1; } }
  },
  draw(n) {
    const x = n.x, y = n.y - 6 + Math.sin(time * 2) * 3, dead = n.hp <= 0, c = litCount7();
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(n.x, n.y, 18, 6, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#3a2a4a'; g.beginPath(); g.ellipse(n.x, n.y - 4, 22, 6, 0, 0, 7); g.fill(); g.fillStyle = '#c8a050'; g.fillRect(n.x - 2, n.y - 10, 4, 8); return; }
      g.fillStyle = c >= 2 ? '#5a3a6a' : '#3a2a4a'; g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x - 12, y - 46); g.lineTo(x + 12, y - 46); g.lineTo(x + 18, y); g.closePath(); g.fill();
      g.fillStyle = '#c8a050'; g.fillRect(x - 2, y - 44, 4, 40); g.fillStyle = '#2a1a30'; g.beginPath(); g.arc(x, y - 52, 10, 0, 7); g.fill();
      g.fillStyle = c >= 2 ? '#ff8a6a' : '#c8a0ff'; g.fillRect(x - 5 + n.face * 2, y - 54, 3, 3); g.fillRect(x + 2 + n.face * 2, y - 54, 3, 3);
      // 背中の燭台（灯っている燭台の数だけ火）
      g.fillStyle = '#c8a050'; g.fillRect(x - 20, y - 70, 40, 3); for (let k = 0; k < 4; k++) { g.fillRect(x - 18 + k * 12, y - 76, 3, 7); if (k < c) { g.fillStyle = '#ffd166'; g.fillRect(x - 18 + k * 12, y - 82, 3, 5); g.fillStyle = '#c8a050'; } }
      g.strokeStyle = '#8a7a5a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + n.face * 16, y - 10); g.lineTo(x + n.face * 20, y - 64); g.stroke();
    }, n.flash > 0);
  },
  defeat(n) { bossDown(n); },
};

defineStage(7, {
  build: build7, start: [6, 42], cp: [4.5, 40.6], benches: [[3, 39, 4.5, 40.6], [51, 23, 52.5, 24.6]],
  loot: { '9,16': 'w:twinbow3', '3,15': 'card', '57,43': 'w:spear4', '24,29': 'card', '57,19': 'goldgear' },
  spawn(E) {
    E(makeWraith, [[10, 30], [15, 33], [6, 18], [30, 30], [38, 31], [45, 32], [52, 36], [55, 40], [52, 5], [55, 17]]);
    E(makeArmorK, [[8, 33], [32, 32], [42, 30], [54, 34], [53, 10]]); E(makeSnuffer, [[14, 28], [36, 30], [51, 39], [55, 6]]);
    E(makeBat, [[18, 35], [27, 30], [56, 38], [9, 19]]); E(makeSpider, [[4, 16], [45, 29], [49, 31], [57, 33]]);
  },
  mid: { make: makeGraveKnightPair, at: [51, 9] }, boss: { make: makePriest, at: [29, 12] }, arena: ARENA7, needMid: true, stairs: [26, 2],
  lantern: () => SK.bossOn && !SK.bossDead && (bossOf() || {}).hp < (bossOf() || {}).maxHp * .3 ? 56 : 72, tint: 'rgba(40,20,60,.18)', floorTint: 'rgba(30,20,40,.2)',
  solid: s7solid, sight: s7sight, tile: s7tile,
  objs(objs) { for (const [x, y] of allBr()) objs.push({ y: (y + 1) * TS, d: () => brDraw(x, y) }); },
  interact(L) { for (const [x, y] of allBr()) if (!isLit(x, y) && Math.hypot(girl.x - TC(x), girl.y - (y + 1.4) * TS) < 40) L.push({ p: [TC(x), (y + 1.3) * TS], act: () => lightBr(x, y) }); },
  birdTargets: () => allBr().filter(([x, y]) => !isLit(x, y)).map(([x, y]) => ({ x: TC(x), y: (y + .3) * TS, act: () => lightBr(x, y) })),
  explode(x, y, R) { for (const [bx, by] of allBr()) if (Math.hypot(TC(bx) - x, TC(by) - y) < R + 20) lightBr(bx, by); },
  onStart() { S7.lit = {}; S7.open = {}; S7.darkT = 3; },
  onRespawn() { for (const [x, y] of BR7.C) delete S7.lit[litKey(x, y)]; },
  update(dt) {
    if (mode !== 'play') return;
    // 叩く・撃つ・炎で火皿が灯る
    for (const [x, y] of allBr()) { if (isLit(x, y)) continue; const X = TC(x), Y = y * TS + 10;
      if (girl.atk > .03 && Math.hypot(girl.x - X, girl.y - 16 - Y) < 56) lightBr(x, y);
      else for (const b of bolts) if (Math.hypot(b.x - X, b.y - Y) < 18) { lightBr(x, y); break; }
      for (const f of flames) if (Math.hypot(f.x - X, f.y - Y - 20) < 24) lightBr(x, y); }
    // 亡者の手：火皿の明かりから離れた暗がりに居続けると、足元から手が伸びてくる（予告の輪が出てから）
    const dark = !litNear(girl.x, girl.y, 170) && !SAFE7.some(R => inRect(girl.x, girl.y, R));
    if (dark) { S7.darkT -= dt; if (S7.darkT <= 0) { S7.darkT = 2.6 + Math.random() * 1.2; const pts = [[girl.x + girl.kx * .05, girl.y]]; for (let k = 0; k < 2; k++) { const a = Math.random() * 6.28; pts.push([girl.x + Math.cos(a) * 60, girl.y + Math.sin(a) * 40]); } eruptAt(pts, 28, .85, 1, '#8a6ab8'); tone(180, 90, .6, 'sine', .05); for (let k = 0; k < 8; k++) parts.push({ x: girl.x + (Math.random() - .5) * 40, y: girl.y, vx: 0, vy: -25, life: .8, col: 'rgba(140,110,190,.6)', g: 0 }); } }
    else S7.darkT = Math.max(S7.darkT, 1.6);
  },
  lights(L) { for (const [x, y] of allBr()) if (isLit(x, y)) L.push({ x: TC(x), y: y * TS + 6, r: guarded7(x, y) ? 160 + 8 * Math.sin(time * 6) : 140 }); },
  glow(G) { for (const [x, y] of allBr()) if (isLit(x, y)) G.push({ x: TC(x), y: y * TS + 4, r: 60, c: 'rgba(255,170,90,.28)' }); },
});
