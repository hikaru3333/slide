// 夜明けの城 — ステージ17「舞踏の間」
// 王妃が踊った大広間。オルゴールの音楽がいつまでも鳴りつづけ、人形たちが踊っている。
// 仕掛け：
//   拍子 … 音楽は4拍で一小節。床の市松模様は、小節ごとに明るい組と暗い組が交代で「光る」
//           3拍目に次に光る組がぼんやり光り、1拍目で強く光る（その上にいると痛い）
//   踊り子人形の組 … 二体で輪になって回り、1拍目にくるりと斬りつける
//   太鼓の兵隊 … 1拍目ごとに太鼓を打ち、まわりに波が広がる
// 中ボス：指揮者人形（拍に合わせて音符を撃つ。4小節ごとにおじぎをして止まる＝弱い）
// ボス：オルゴールの踊り子（つま先で回る刃のスカート、跳んで降りる。
//        ときどきぜんまいが切れて止まる＝弱い。段階が進むと曲が速くなる）
'use strict';
const S17 = { beat: 0, prev: -1, tempo: .6, ph: 0, flash: 0, warn: 0 };
const ARENA17 = [26, 2, 61, 19];
// 拍子：拍の番号と、小節の中の何拍目か
const beatNo17 = () => Math.floor(S17.ph / S17.tempo), inBar17 = () => beatNo17() % 4;
const litSet17 = () => (Math.floor(beatNo17() / 4)) % 2; // この小節で光る組（(x+y)%2）
function build17() {
  const m = blankMap(64, 46);
  // 西の控えの間（入口）
  room(m, 2, 30, 13, 44); m[31][3] = 'W'; for (const x of [6, 10]) m[30][x] = 'T';
  // 大広間：市松の踊りの床
  room(m, 16, 22, 47, 44); for (const x of [20, 28, 36, 44]) m[22][x] = 'T'; fillM(m, 18, 25, 45, 43, '+');
  for (const [x, y] of [[21, 28], [42, 28], [21, 39], [42, 39]]) m[y][x] = 'P';
  // 東の楽屋
  room(m, 50, 22, 61, 44); m[23][51] = 'W'; for (const x of [54, 58]) m[22][x] = 'T';
  // 北西の楽団の席（中ボス）
  room(m, 2, 2, 22, 18); for (const x of [6, 12, 18]) m[2][x] = 'T'; fillM(m, 5, 6, 19, 15, '+'); for (const [x, y] of [[4, 4], [20, 4], [4, 16], [20, 16]]) m[y][x] = '%';
  // 舞台（ボス）
  fillM(m, 23, 8, 24, 10, '.'); fillM(m, 25, 8, 25, 10, 'Z');
  room(m, 26, 2, 61, 19); for (const x of [32, 40, 48, 56]) m[2][x] = 'T'; fillM(m, 28, 4, 59, 18, '+');
  // 通り道（部屋を描いたあと）
  fillM(m, 14, 36, 15, 38, '.'); fillM(m, 48, 30, 49, 32, '.'); fillM(m, 18, 19, 19, 22, '.');
  for (const [x, y] of [[12, 43], [17, 23], [61, 43], [3, 17], [46, 43]]) m[y][x] = 'c';
  for (const [x, y] of [[2, 43], [47, 23], [50, 43], [22, 3], [16, 43]]) m[y][x] = 'o';
  return m;
}
const s17solid = c => c === '%' ? true : c === '+' ? false : undefined;
const s17sight = c => c === '+' ? false : c === '%' ? false : undefined;
function s17tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === '.' || c === '%') { gg.fillStyle = (x + y) % 2 ? '#3a2a30' : '#40303a'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(0,0,0,.2)'; gg.fillRect(X, Y + TS - 2, TS, 2); gg.fillStyle = 'rgba(200,120,140,.06)'; gg.fillRect(X + 2, Y + 2, TS - 4, 1);
    if (c === '%') { gg.fillStyle = '#2a1a20'; gg.fillRect(X + 6, Y + 4, 20, 22); gg.fillStyle = '#8a6a3a'; gg.fillRect(X + 6, Y + 4, 20, 3); gg.fillStyle = '#c8a050'; gg.beginPath(); gg.ellipse(X + 16, Y + 2, 12, 5, 0, 0, 7); gg.fill(); gg.fillStyle = '#2a1a10'; gg.fillRect(X + 14, Y - 8, 4, 10); } return true; }
  if (c === '+') { // 踊りの床：寄せ木の市松
    const a = (x + y) % 2; gg.fillStyle = a ? '#6a4a30' : '#d8c8a8'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = a ? 'rgba(0,0,0,.15)' : 'rgba(120,90,60,.15)'; for (let k = 0; k < 4; k++) gg.fillRect(X + (a ? 0 : k * 8), Y + (a ? k * 8 : 0), a ? TS : 1, a ? 1 : TS);
    gg.fillStyle = 'rgba(255,255,255,.08)'; gg.fillRect(X, Y, TS, 2); return true; }
  return false;
}
// 光る床（毎フレーム、床の上に重ねて描く）
function drawFloor17(ox, oy) {
  const bb = inBar17(), set = litSet17(), nextSet = 1 - set, f = (S17.ph % S17.tempo) / S17.tempo;
  const x0 = Math.max(0, ox / TS | 0), y0 = Math.max(0, oy / TS | 0), x1 = Math.min(MW - 1, (ox + VW) / TS | 0), y1 = Math.min(MH - 1, (oy + VH) / TS | 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (MAP[y][x] !== '+') continue; const p = (x + y) % 2, X = x * TS, Y = y * TS;
    if (bb === 0 && p === set && f < .6) { const a = 1 - f / .6; g.fillStyle = `rgba(255,${120 + 80 * a | 0},160,${.55 * a + .1})`; g.fillRect(X + 1, Y + 1, TS - 2, TS - 2); g.strokeStyle = `rgba(255,240,250,${.8 * a})`; g.lineWidth = 2; g.strokeRect(X + 3, Y + 3, TS - 6, TS - 6); }
    else if (bb === 3 && p === nextSet) { g.fillStyle = `rgba(255,150,190,${.12 + .14 * f})`; g.fillRect(X + 2, Y + 2, TS - 4, TS - 4); g.strokeStyle = `rgba(255,200,230,${.25 + .3 * f})`; g.lineWidth = 1; g.strokeRect(X + 4.5, Y + 4.5, TS - 9, TS - 9); }
    else if (f < .15) { g.fillStyle = 'rgba(255,230,200,.05)'; g.fillRect(X, Y, TS, TS); } }
}

// ================= 雑魚：踊り子人形 =================
// 二体で一組。真ん中の点（少女へゆっくり近づく）のまわりを回り、1拍目にくるりと斬る
// 相方への参照は保存しない（敵の出し直しは JSON で写すため）
const pair17 = (a, b) => { Object.defineProperty(a, 'pair', { value: b, writable: true, enumerable: false }); Object.defineProperty(b, 'pair', { value: a, writable: true, enumerable: false }); };
window.makeDancer = (x, y) => { const a = mk('dancer', x - 16, y, 38, { side: 0, cx: x, cy: y }), b = mk('dancer', x + 16, y, 38, { side: 1, cx: x, cy: y }); pair17(a, b); enemies.push(b); return a; };
FOES.dancer = {
  kb: 60, fade: 1, hit: n => ({ x: n.x, y: n.y - 20, r: 10 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.face = dx >= 0 ? 1 : -1; if (n.pair && n.pair.minion) n.minion = true;
    if (n.st === 'idle') { if (seesGirl(n, 220)) { n.st = 'waltz'; if (n.pair && n.pair.hp > 0) n.pair.st = 'waltz'; } return; }
    const P = n.pair && n.pair.hp > 0 ? n.pair : null, lead = !P || n.side === 0;
    if (lead) { const ex = girl.x - n.cx, ey = girl.y - n.cy, e = Math.hypot(ex, ey) || 1; n.cx += ex / e * Math.min(e, 46) * dt; n.cy += ey / e * Math.min(e, 46) * dt; if (P) { P.cx = n.cx; P.cy = n.cy; } }
    const R = P ? 30 : 0, a = S17.ph * Math.PI * 2 / (S17.tempo * 4) + n.side * Math.PI, tx = n.cx + Math.cos(a) * R, ty = n.cy + Math.sin(a) * R * .6;
    if (!n.spin) move(n, (tx - n.x) * Math.min(1, dt * 8), (ty - n.y) * Math.min(1, dt * 8), 8);
    if (S17.down) { n.spin = .4; if (d < 56) hurtGirl(1, n.x, n.y); rings.push({ x: n.x, y: n.y, r: 44, t: 0, dur: .25, wave: true }); }
    if (n.spin) { n.spin = Math.max(0, n.spin - dt); }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, sp = n.spin ? n.spin * 30 : 0; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 10, 3, 0, 0, 7); g.fill();
    flashDraw(() => { if (dead) { g.fillStyle = n.side ? '#4a5a8a' : '#8a3a5a'; g.fillRect(x - 10, y - 4, 20, 4); return; }
      const col = n.side ? '#5a6aaa' : '#aa4a6a', c2 = n.side ? '#8a9ad8' : '#d87a9a', bob = Math.abs(Math.sin(S17.ph * Math.PI / S17.tempo)) * 2;
      g.save(); g.translate(x, y - bob); g.scale(Math.cos(sp) || .2, 1);
      g.fillStyle = col; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.lineTo(4, -16); g.lineTo(-4, -16); g.closePath(); g.fill(); g.fillStyle = c2; for (let k = 0; k < 4; k++) g.fillRect(-10 + k * 6, -3, 3, 3);
      g.fillStyle = col; g.fillRect(-4, -26, 8, 11); g.fillStyle = '#efe0d8'; g.beginPath(); g.arc(0, -31, 6, 0, 7); g.fill(); g.fillStyle = '#2a1a20'; g.fillRect(-2, -32, 1, 2); g.fillRect(2, -32, 1, 2); g.fillStyle = '#c83a4a'; g.fillRect(-1, -28, 2, 1);
      g.fillStyle = n.side ? '#3a3a5a' : '#5a2a2a'; g.fillRect(-6, -38, 12, 3);
      g.strokeStyle = '#d8dce8'; g.lineWidth = 2; g.beginPath(); g.moveTo(6, -22); g.lineTo(18, -30 + (n.spin ? 14 : 0)); g.stroke(); g.restore(); }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 4, 12); cardDrop(n, .06); for (let k = 0; k < 8; k++) parts.push({ x: n.x, y: n.y - 20, vx: (Math.random() - .5) * 70, vy: -Math.random() * 60, life: .8, col: n.side ? '#8a9ad8' : '#d87a9a', g: 60 }); },
};
// ================= 雑魚：太鼓の兵隊 =================
window.makeDrummer = (x, y) => mk('drummer', x, y, 46, { hit2: 0 });
FOES.drummer = {
  kb: 50, fade: 1, hit: n => ({ x: n.x, y: n.y - 22, r: 11 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.face = dx >= 0 ? 1 : -1; n.hit2 = Math.max(0, n.hit2 - dt * 4);
    if (n.st === 'idle') { if (seesGirl(n, 230)) n.st = 'march'; return; }
    if (d > 110) move(n, dx / d * 30 * dt, dy / d * 30 * dt, 8); else if (d < 70) move(n, -dx / d * 26 * dt, -dy / d * 26 * dt, 8);
    if (S17.beatHit) { n.hit2 = 1; if (inBar17() === 0) shockwave(n.x, n.y, 170, 150, 1); else if (inBar17() === 2 && d < 260) { const a = Math.atan2(girl.y - 16 - (n.y - 24), girl.x - n.x); fshot(n.x, n.y - 24, Math.cos(a) * 130, Math.sin(a) * 130, { col: '#ffd0e0', r: 4 }); } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 11, 3, 0, 0, 7); g.fill();
    flashDraw(() => { if (dead) { g.fillStyle = '#8a2a2a'; g.fillRect(x - 10, y - 5, 20, 5); return; }
      const st = Math.sin(S17.ph * Math.PI / S17.tempo) * 2; for (const s2 of [-1, 1]) { g.fillStyle = '#2a2a3a'; g.fillRect(x + s2 * 4 - 2, y - 10 + (s2 > 0 ? st : -st) * .5, 4, 10); }
      g.fillStyle = '#a82a2a'; g.fillRect(x - 7, y - 26, 14, 17); g.fillStyle = '#ffd27a'; for (let k = 0; k < 3; k++) g.fillRect(x - 5, y - 23 + k * 5, 10, 1);
      g.fillStyle = '#efe0d8'; g.beginPath(); g.arc(x, y - 31, 6, 0, 7); g.fill(); g.fillStyle = '#2a2a3a'; g.fillRect(x - 6, y - 44, 12, 10); g.fillStyle = '#ffd27a'; g.fillRect(x - 6, y - 36, 12, 2); g.fillStyle = '#2a1a20'; g.fillRect(x - 3, y - 32, 1, 2); g.fillRect(x + 2, y - 32, 1, 2);
      g.fillStyle = '#e8e0d0'; g.beginPath(); g.ellipse(x, y - 14, 11, 5, 0, 0, 7); g.fill(); g.fillStyle = '#c83a3a'; g.fillRect(x - 11, y - 14, 22, 6); g.fillStyle = '#e8e0d0'; g.beginPath(); g.ellipse(x, y - 14, 11, 4, 0, 0, 7); g.fill();
      g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(x + s2 * 8, y - 22); g.lineTo(x + s2 * 4, y - 14 - (n.hit2 > .5 && s2 > 0 ? 0 : 8)); g.stroke(); } }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 5, 12); cardDrop(n, .07); },
};

// ================= 中ボス：指揮者人形 =================
window.makeConductor = (x, y) => mk('conductor', x, y, 30000, { st: 'sleep', bow: 0, bar0: 0 });
FOES.conductor = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [12, ['drummer']], [9, ['dancer', 'drummer']]] },
  hit: n => ({ x: n.x, y: n.y - 36 + (n.bow > 0 ? 10 : 0), r: 22 }),
  armor: n => n.bow > 0 ? { mul: 2.1, armored: false } : { mul: .7, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.bow = Math.max(0, n.bow - dt);
    if (n.st === 'sleep') { wakeMid(n); n.bar0 = Math.floor(beatNo17() / 4); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'lead'; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1; if (n.bow > 0) return;
    if (d > 150) move(n, dx / d * 34 * dt, dy / d * 34 * dt, 20); else if (d < 90) move(n, -dx / d * 30 * dt, -dy / d * 30 * dt, 20);
    if (!S17.beatHit) return; const bb = inBar17(), bar = Math.floor(beatNo17() / 4) - n.bar0;
    // 4小節ごとに、おじぎ（止まる）
    if (bar % 4 === 3 && bb === 0) { n.bow = S17.tempo * 4 - .1; tone(500, 400, .3, 'sine', .04); return; }
    const pat = bar % 4, a = Math.atan2(girl.y - 16 - (n.y - 50), girl.x - n.x);
    if (pat === 0) { const N = 4 + p * 2; for (let k = 0; k < N; k++) { const b = k / N * 6.28 + bb * .3; fshot(n.x, n.y - 50, Math.cos(b) * 120, Math.sin(b) * 120, { col: ['#ffd0e0', '#d0e0ff'][bb % 2], r: 4 }); } }
    else if (pat === 1) { for (const o of p >= 2 ? [-.3, 0, .3] : [-.15, .15]) fshot(n.x, n.y - 50, Math.cos(a + o) * 190, Math.sin(a + o) * 190, { col: '#fff0a0', r: 5 }); }
    else if (pat === 2 && bb % 2 === 0) { lineShot(n.x, n.y - 40, a + (bb ? .3 : -.3), 360, S17.tempo * .9, 1); if (p >= 3) lineShot(n.x, n.y - 40, a, 360, S17.tempo * .9, 1); }
    else if (pat === 2 && bb === 3) shockwave(n.x, n.y, 260, 150, 1);
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, bw = n.bow > 0 ? Math.min(1, (S17.tempo * 4 - n.bow) * 4) : 0; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 22, 7, 0, 0, 7); g.fill();
    flashDraw(() => { if (dead) { g.fillStyle = '#1a1a24'; g.fillRect(x - 20, y - 8, 40, 8); g.fillStyle = '#efe6d2'; g.fillRect(x - 4, y - 12, 8, 4); return; }
      for (const s2 of [-1, 1]) { g.fillStyle = '#1a1a24'; g.fillRect(x + s2 * 6 - 4, y - 24, 8, 24); }
      g.save(); g.translate(x, y - 24); g.rotate(bw * .9 * n.face);
      g.fillStyle = '#1a1a28'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(12, -32); g.lineTo(-12, -32); g.closePath(); g.fill(); g.fillStyle = '#1a1a28'; g.beginPath(); g.moveTo(-12, -4); g.lineTo(-22, 14); g.lineTo(-8, 0); g.fill(); g.beginPath(); g.moveTo(12, -4); g.lineTo(22, 14); g.lineTo(8, 0); g.fill();
      g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(-4, -32); g.lineTo(4, -32); g.lineTo(0, -18); g.fill(); g.fillStyle = '#c83a4a'; g.fillRect(-3, -31, 6, 3);
      g.fillStyle = '#e8dcd0'; g.beginPath(); g.arc(0, -40, 9, 0, 7); g.fill(); g.fillStyle = '#d8d8e0'; g.beginPath(); g.arc(-6, -46, 6, 0, 7); g.arc(6, -46, 6, 0, 7); g.arc(0, -49, 6, 0, 7); g.fill(); g.fillStyle = '#2a2a3a'; g.fillRect(-4, -41, 2, 2); g.fillRect(2, -41, 2, 2);
      // 指揮棒：拍に合わせて振る
      const sw = Math.sin(S17.ph * Math.PI * 2 / S17.tempo) * .9; g.save(); g.translate(n.face * 12, -26); g.rotate(-1.2 * n.face + sw); g.fillStyle = '#1a1a28'; g.fillRect(-2, -2, 10, 4); g.fillStyle = '#ffffff'; g.fillRect(8, -1, 22, 2); g.restore(); g.restore();
      if (S17.flash > 0) { g.fillStyle = `rgba(255,220,240,${S17.flash * .5})`; g.beginPath(); g.arc(x + n.face * 30, y - 60, 6, 0, 7); g.fill(); } }, n.flash > 0);
    if (n.bow > 0 && !dead) stars(x, y - 76);
  },
  defeat(n) { midDefeat(n, 'repeater_10'); },
};

// ================= ボス：オルゴールの踊り子 =================
window.makeBallerina = (x, y) => mk('ballerina', x, y, 90000, { st: 'sleep', combo: 0, spin: 0, wind: 12, h: 0 });
FOES.ballerina = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[13, ['dancer']], [11, ['dancer', 'drummer']], [9, ['dancer', 'dancer']]] },
  hit: n => ({ x: n.x, y: n.y - 50 - n.h, r: 26 }),
  armor: n => n.st === 'rundown' ? { mul: 2.3, armored: false } : n.st === 'pirouette' ? { mul: .4, armored: true } : { mul: .8, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); } return; }
    if (n.st === 'wake') { n.spin += dt * 4; if (n.t > 1.8) { n.st = 'idle'; n.cd = .5; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; S17.tempo = p >= 3 ? .45 : p >= 2 ? .52 : .6; n.face = dx >= 0 ? 1 : -1; const A = ARENA17;
    // ぜんまい：時間とともに巻きが切れていく。切れると止まる
    if (n.st !== 'rundown') { n.wind -= dt; if (n.wind <= 0 && n.st === 'idle') { n.st = 'rundown'; n.t = 0; tone(600, 200, 1.2, 'sine', .05); } }
    if (n.st === 'rundown') { n.spin += dt * Math.max(0, 2 - n.t); if (n.t > 3.6) { n.st = 'idle'; n.cd = .4; n.wind = 11 + Math.random() * 3; for (let k = 0; k < 6; k++) tone(800 + k * 100, 900, .06, 'triangle', .03, k * .06); } return; }
    n.spin += dt * (n.st === 'pirouette' ? 18 : 3);
    if (n.st === 'idle') { n.cd -= dt; if (d > 120) move(n, dx / d * 60 * dt, dy / d * 60 * dt, 24);
      if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; const r = Math.random(); n.st = r < .3 ? 'pirouette' : r < .55 ? 'jete' : r < .8 ? 'notes' : p >= 2 ? 'grand' : 'notes'; } }
    // つま先旋回：刃のスカートで回りながら追ってくる
    else if (n.st === 'pirouette') { if (n.t > .5) { move(n, dx / d * (p >= 3 ? 150 : 120) * dt, dy / d * (p >= 3 ? 150 : 120) * dt, 24); if (d < 52) hurtGirl(2, n.x, n.y); if (Math.random() < .3) parts.push({ x: n.x + Math.cos(n.spin) * 34, y: n.y - 30, vx: Math.cos(n.spin) * 80, vy: 0, life: .3, col: '#ffd0e0', g: 0 }); } if (n.t > 2.6) { n.st = 'idle'; n.cd = .6; } }
    // 大きな跳躍：少女のいた所へ降りてくる
    else if (n.st === 'jete') { if (!n.did) { n.did = 1; n.jx = n.x; n.jy = n.y; n.tx = girl.x; n.ty = girl.y; rings.push({ x: girl.x, y: girl.y, r: 60, t: 0, dur: 1, warn: true }); }
      const k = Math.min(1, n.t / 1); n.x = n.jx + (n.tx - n.jx) * k; n.y = n.jy + (n.ty - n.jy) * k; n.h = Math.sin(k * Math.PI) * 120;
      if (k >= 1 && n.did === 1) { n.did = 2; n.h = 0; SFX.slam(); shake = 9; rings.push({ x: n.x, y: n.y, r: 60, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.x, girl.y - n.y) < 60) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, 240, 170, 1); }
      if (n.t > 1.6) { n.st = 'idle'; n.cd = .5; } }
    // 音符の輪：拍ごとに一輪
    else if (n.st === 'notes') { if (S17.beatHit && n.t > .2) { n.did++; const N = 8 + p * 2; for (let k = 0; k < N; k++) { const a = k / N * 6.28 + n.did * .2; fshot(n.x, n.y - 50, Math.cos(a) * 125, Math.sin(a) * 125, { col: ['#ffd0e0', '#d0e0ff', '#fff0a0'][n.did % 3], r: 4 }); } } if (n.did >= 4) { n.st = 'idle'; n.cd = .4; } }
    // 大円舞（第2段階から）：部屋の端を回りながら、真ん中へ音符を撒く
    else if (n.st === 'grand') { const cx = TC((A[0] + A[2]) / 2), cy = TC((A[1] + A[3]) / 2) + 20, a = n.t * 1.4, tx = cx + Math.cos(a) * 300, ty = cy + Math.sin(a) * 150; n.x += (tx - n.x) * Math.min(1, dt * 3); n.y += (ty - n.y) * Math.min(1, dt * 3);
      if (S17.beatHit) { const b = Math.atan2(girl.y - n.y, girl.x - n.x); for (const o of [-.25, 0, .25]) fshot(n.x, n.y - 50, Math.cos(b + o) * 170, Math.sin(b + o) * 170, { col: '#ffd0e0', r: 5 }); } if (n.t > 4.5) { n.st = 'idle'; n.cd = .5; } }
    n.x = Math.max((A[0] + 1.5) * TS, Math.min((A[2] - .5) * TS, n.x)); n.y = Math.max((A[1] + 3) * TS, Math.min((A[3] + .5) * TS, n.y));
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, h = n.h || 0; g.fillStyle = `rgba(0,0,0,${.4 - Math.min(.3, h / 300)})`; g.beginPath(); g.ellipse(x, y, 30 - h * .1, 9, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#d8a0b8'; g.beginPath(); g.ellipse(x, y - 6, 34, 9, 0, 0, 7); g.fill(); g.fillStyle = '#efe0d8'; g.beginPath(); g.arc(x + 20, y - 10, 8, 0, 7); g.fill(); return; }
      const Y = y - h, sp = n.spin;
      // オルゴールの台（いつも足元にある）
      if (!h) { g.fillStyle = '#5a3a2a'; g.fillRect(x - 18, y - 10, 36, 10); g.fillStyle = '#c8a050'; g.fillRect(x - 18, y - 10, 36, 2); }
      // 脚：片足のつま先立ち
      g.fillStyle = '#f0e0e8'; g.fillRect(x - 2, Y - 34, 4, 26); g.save(); g.translate(x, Y - 30); g.rotate(1.2 + Math.sin(sp) * .2); g.fillRect(0, -2, 22, 4); g.restore();
      // スカート：回る刃のチュチュ
      for (let k = 0; k < 10; k++) { const a = sp + k / 10 * 6.28, c = Math.cos(a), s = Math.sin(a); g.fillStyle = k % 2 ? '#e8b0c8' : '#f8d0e0'; g.beginPath(); g.moveTo(x, Y - 40); g.lineTo(x + c * 36, Y - 38 + s * 9); g.lineTo(x + Math.cos(a + .6) * 36, Y - 38 + Math.sin(a + .6) * 9); g.closePath(); g.fill();
        if (n.st === 'pirouette') { g.fillStyle = '#e8eef8'; g.fillRect(x + c * 36 - 1, Y - 39 + s * 9, 3, 2); } }
      g.fillStyle = '#e898b8'; g.fillRect(x - 8, Y - 60, 16, 20); g.fillStyle = '#f0e0e8'; g.beginPath(); g.arc(x, Y - 68, 9, 0, 7); g.fill(); g.fillStyle = '#5a3a2a'; g.beginPath(); g.arc(x, Y - 76, 6, 0, 7); g.fill();
      g.fillStyle = '#2a1a20'; g.fillRect(x - 4, Y - 69, 2, 2); g.fillRect(x + 2, Y - 69, 2, 2); g.fillStyle = '#e85a7a'; g.fillRect(x - 1, Y - 64, 3, 1);
      // 腕：頭の上で輪
      g.strokeStyle = '#f0e0e8'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, Y - 76, 14, 10, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      // 背中のぜんまい（巻きが減ると遅く回る）
      g.save(); g.translate(x - n.face * 10, Y - 52); g.rotate(n.st === 'rundown' ? n.t * .3 : time * (1 + n.wind * .3)); g.fillStyle = '#c8a050'; g.fillRect(-1, -8, 2, 16); g.beginPath(); g.ellipse(0, -9, 5, 3, 0, 0, 7); g.ellipse(0, 9, 5, 3, 0, 0, 7); g.fill(); g.restore();
    }, n.flash > 0);
    if (n.st === 'rundown' && !dead) stars(x, y - 100);
  },
  defeat(n) { bossDown(n); S17.tempo = .6; },
};

defineStage(17, {
  build: build17, start: [7, 38], cp: [4.5, 32.6], benches: [[3, 31, 4.5, 32.6], [51, 23, 52.5, 24.6]],
  loot: { '12,43': 'card', '17,23': 'card', '61,43': 'w:repeater_9', '3,17': 'goldgear', '46,43': 'card' },
  spawn(E) {
    E(makeDancer, [[26, 30], [37, 36], [30, 41], [55, 34], [12, 10]]);
    E(makeDrummer, [[40, 26], [24, 38], [44, 41], [57, 28], [8, 7], [18, 13]]);
    E(makeBat, [[32, 25], [10, 36]]); E(makeSpider, [[56, 42]]);
  },
  mid: { make: makeConductor, at: [12, 10] }, boss: { make: makeBallerina, at: [44, 11] }, arena: ARENA17, needMid: true, stairs: [44, 3],
  lantern: 130, ambient: .45, tint: 'rgba(200,120,160,.06)',
  solid: s17solid, sight: s17sight, tile: s17tile, under: drawFloor17,
  onStart() { S17.ph = 0; S17.prev = -1; S17.tempo = .6; },
  onRespawn() { S17.tempo = .6; },
  update(dt) {
    S17.ph += dt; const b = beatNo17(); S17.beatHit = b !== S17.prev; S17.down = S17.beatHit && inBar17() === 0; S17.prev = b; S17.flash = Math.max(0, S17.flash - dt * 4);
    if (S17.beatHit) { S17.flash = 1; const MEL = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 659, 587], bb = inBar17(); // オルゴールの音
      if (mode === 'play') { tone(MEL[b % 16], MEL[b % 16] * .998, .5, 'triangle', bb === 0 ? .03 : .018); if (bb === 0) tone(MEL[b % 16] / 2, MEL[b % 16] / 2, .6, 'sine', .02); } }
    // 1拍目：光った組の床にいると痛い
    if (S17.down && mode === 'play') { const gx = girl.x / TS | 0, gy = (girl.y - 4) / TS | 0; if (MAP[gy] && MAP[gy][gx] === '+' && (gx + gy) % 2 === litSet17()) hurtGirl(1, girl.x, girl.y + 10); }
  },
  objs(objs) {
    // シャンデリア：拍に合わせて揺れる
    for (const [cx, cy] of [[24, 27], [39, 27], [24, 39], [39, 39], [ARENA17[0] + 10, 9], [ARENA17[0] + 26, 9], [12, 9]]) objs.push({ y: 1e5 - 1, d: () => { const X = TC(cx), Y = TC(cy) - 70, sw = Math.sin(S17.ph * Math.PI / S17.tempo / 2) * 3; g.strokeStyle = 'rgba(200,160,80,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X, Y - 40); g.lineTo(X + sw, Y); g.stroke();
      g.fillStyle = 'rgba(200,160,80,.85)'; g.beginPath(); g.ellipse(X + sw, Y, 18, 5, 0, 0, 7); g.fill(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; g.fillStyle = `rgba(255,230,170,${.7 + .3 * S17.flash})`; g.fillRect(X + sw + Math.cos(a) * 16 - 1, Y - 6 + Math.sin(a) * 4, 2, 4); } } });
  },
  lights(L) { for (const [cx, cy] of [[24, 27], [39, 27], [24, 39], [39, 39], [ARENA17[0] + 10, 9], [ARENA17[0] + 26, 9], [12, 9]]) L.push({ x: TC(cx), y: TC(cy), r: 70 + 20 * S17.flash }); },
  glow(G) { },
});
