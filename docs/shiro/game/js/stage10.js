// 夜明けの城 — ステージ10「地下劇場」（第1章の終わり）
// 城の地下の古い人形劇場。客席の向こうの舞台に、ひびの入った道化の大人形が吊られている。
// 章のボス：糸繰りの大人形。舞台の奥に天井から吊られた巨体（胴・頭・両手）。舞台に上がると鉄格子が下りる。
// 飛び回る両手を壊し、むき出しになった頭を壊すと倒れる（遅いと両手が組み直される）。
'use strict';
const S10 = { fall: 0, candy: [], wreck: null, tremble: 0 };
// 舞台（S）は x23〜59・y4〜15。戦いが始まると、舞台の前（y16）に鉄格子が下りて客席へ降りられなくなる
const STAGE10 = [23, 4, 59, 15], BARS10 = 16, BODY10 = [40, 5, 44, 6], HEADY10 = 6.2 * TS;
function build10() {
  const m = blankMap(64, 44);
  room(m, 2, 28, 20, 40); m[29][3] = 'W'; for (const x of [8, 15]) m[28][x] = 'T'; fillM(m, 21, 32, 21, 35, '.');
  room(m, 22, 3, 60, 42); fillM(m, 23, 4, 59, 15, 'S'); fillM(m, BODY10[0], BODY10[1], BODY10[2], BODY10[3], 'y');
  for (const y of [20, 25, 30, 35]) { fillM(m, 24, y, 58, y, 'R'); for (const x of [30, 31, 40, 41, 50, 51]) m[y][x] = '.'; }
  for (const x of [26, 56]) m[3][x] = 'T';
  for (const [x, y] of [[19, 39], [59, 41]]) m[y][x] = 'c'; for (const [x, y] of [[3, 39], [19, 30], [23, 41]]) m[y][x] = 'o';
  return m;
}
const s10solid = c => c === 'S' ? false : c === 'R' || c === 'y' || c === 'B' ? true : undefined;
const s10sight = c => c === 'S' || c === 'R' || c === 'y' || c === 'B' ? false : undefined;
function s10tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === 'S') { gg.fillStyle = '#5a3a22'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#6a4a2a'; for (let k = 0; k < 4; k++) gg.fillRect(X, Y + k * 8, TS, 7); gg.fillStyle = '#3a2414'; gg.fillRect(X + (y % 2 ? 10 : 22), Y, 1, TS); if (y === 12) { gg.fillStyle = '#c8a050'; gg.fillRect(X, Y + TS - 4, TS, 4); } return true; }
  if (c === 'y') { gg.fillStyle = '#5a3a22'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#6a4a2a'; for (let k = 0; k < 4; k++) gg.fillRect(X, Y + k * 8, TS, 7); return true; }
  if (c === 'B') { floorTile(gg, x, y, 'rgba(40,10,20,.3)'); gg.fillStyle = '#2a2a32'; gg.fillRect(X, Y + 2, TS, 4); gg.fillRect(X, Y + TS - 6, TS, 4); for (let k = 0; k < 4; k++) { gg.fillStyle = '#5a5a66'; gg.fillRect(X + 3 + k * 8, Y - 18, 3, TS + 16); gg.fillStyle = '#8a8a9a'; gg.fillRect(X + 3 + k * 8, Y - 18, 1, TS + 16); } return true; }
  if (c === 'R') { floorTile(gg, x, y, 'rgba(40,10,20,.3)'); gg.fillStyle = '#6a1a24'; gg.fillRect(X + 2, Y + 4, 28, 24); gg.fillStyle = '#8a2a34'; gg.fillRect(X + 2, Y + 4, 28, 8); gg.fillStyle = '#3a1a14'; gg.fillRect(X + 4, Y + 26, 4, 6); gg.fillRect(X + 24, Y + 26, 4, 6); return true; }
  return false;
}
function stageDecor(objs) {
  // 舞台の幕（両脇）と、前の列の親方の道具袋
  objs.push({ y: 4 * TS, d: () => { for (const s2 of [0, 1]) { const X = s2 ? 56 * TS : 23 * TS, w = 4 * TS; for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#7a1a2a' : '#9a2a3a'; g.fillRect(X + k * w / 6, 3 * TS, w / 6, 10 * TS); } g.fillStyle = '#c8a050'; g.fillRect(X, 3 * TS, w, 6); } g.fillStyle = '#7a1a2a'; g.fillRect(23 * TS, 3 * TS, 37 * TS, 14); g.fillStyle = '#c8a050'; for (let k = 0; k < 37; k++) g.fillRect(23 * TS + k * TS + 12, 3 * TS + 12, 8, 4); } });
  objs.push({ y: 17 * TS, d: () => { const X = TC(44), Y = 17 * TS + 20; g.fillStyle = '#5a3a22'; g.fillRect(X - 12, Y - 14, 24, 14); g.fillStyle = '#7a5232'; g.fillRect(X - 12, Y - 14, 24, 4); g.fillStyle = '#b8c0d0'; g.fillRect(X - 4, Y - 22, 2, 10); g.fillStyle = '#c8a050'; g.fillRect(X + 3, Y - 20, 4, 8); g.fillStyle = '#7a5232'; g.fillRect(X - 14, Y - 6, 4, 6); } });
}

// ================= 手下：踊る小人形 =================
window.makeDoll = (x, y) => mk('doll', x, y, 30, { hop: Math.random() });
FOES.doll = {
  kb: 80, fade: 1, hit: n => ({ x: n.x, y: n.y - 16, r: 9 }),
  update(n, dt, dx, dy, d) { if (n.hp <= 0) return; n.hop += dt * 3; n.face = dx >= 0 ? 1 : -1; if (n.st === 'idle') n.st = 'hop'; move(n, dx / d * 70 * dt, dy / d * 70 * dt, 6); if (d < 16 && n.cd <= 0) { hurtGirl(1, n.x, n.y); n.cd = 1; } n.cd -= dt; },
  draw(n) {
    const x = n.x, y = n.y - Math.abs(Math.sin(n.hop * 3)) * 6, dead = n.hp <= 0; shadow(n.x, n.y, 7);
    flashDraw(() => {
      if (dead) { g.fillStyle = '#c8a878'; g.fillRect(n.x - 8, n.y - 3, 16, 3); return; }
      g.fillStyle = '#c8a878'; g.fillRect(x - 3, y - 6, 2, 6); g.fillRect(x + 1, y - 6, 2, 6); g.fillStyle = n.kind === 'doll' && (n.hop | 0) % 2 ? '#9a2a3a' : '#2a5a8a'; g.fillRect(x - 6, y - 18, 12, 12); g.fillStyle = '#efe6d2'; g.beginPath(); g.arc(x, y - 23, 6, 0, 7); g.fill(); g.fillStyle = '#2a1a10'; g.fillRect(x - 3 + n.face, y - 24, 1, 2); g.fillRect(x + 2 + n.face, y - 24, 1, 2); g.fillStyle = '#c0392b'; g.fillRect(x - 1, y - 21, 3, 1);
      g.strokeStyle = 'rgba(220,220,240,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 29); g.lineTo(x, y - 90); g.stroke();
    }, n.flash > 0);
  },
  defeat(n) { SFX.thunk(); n.st = 'dead'; lootMats(n, 3, 12); },
};

// ================= 章のボス：糸繰りの大人形 =================
// 舞台の奥に、天井から吊られた巨大な道化の人形。見えるのは胴と頭と両手だけで、胴はほとんど動かない。
// 両手は舞台じゅうを飛び回って叩き・薙ぎ払い・掴みかかる。両手が動いている間、頭はほとんど傷つかない。
// 両手を壊すと頭がむき出しになる。しばらく頭を壊せないと、両手は組み直されて戻ってくる。両手と頭を壊せば倒れる。
const S10B = { turn: 0 };
const hands10 = n => enemies.filter(e => e.kind === 'mhand' && e.owner === n);
const stageClamp10 = o => { o.x = Math.max((STAGE10[0] + .6) * TS, Math.min((STAGE10[2] + .4) * TS, o.x)); o.y = Math.max((STAGE10[1] + .8) * TS, Math.min((STAGE10[3] + .7) * TS, o.y)); };
window.makeMarionette = (x, y) => ({ kind: 'marionette', x: 42 * TS, y: 6 * TS, hx: 42 * TS, hy: 6 * TS, hp: 18000, maxHp: 18000, st: 'sleep', t: 0, cd: 3, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, a: 0, expT: 0, clack: 0 });
function makeHands10(B) { for (const s2 of [-1, 1]) enemies.push({ kind: 'mhand', owner: B, side: s2, x: B.x + s2 * 150, y: 10 * TS, hx: B.x + s2 * 150, hy: 10 * TS, h: 40, hp: 13000, maxHp: 13000, st: 'idle', t: 0, cd: 2 + (s2 > 0 ? 1.5 : 0), stun: 0, flash: 0, vx: 0, vy: 0, sc: true, unique: true, bossPart: true, a: Math.random() * 6 }); }
FOES.mhand = {
  kb: 0, hit: n => ({ x: n.x, y: n.y - n.h - 14, r: 24 }),
  armor: n => n.owner.st === 'wake' ? { mul: 0, armored: true } : n.st === 'stuck' ? { mul: 1.6, armored: false } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    const B = n.owner; if (n.hp <= 0 || B.hp <= 0 || B.st === 'sleep' || B.st === 'wake') return;
    const mate = hands10(B).find(e => e !== n), rage = !mate || mate.hp <= 0, sp = rage ? 1.35 : 1; n.a += dt;
    if (n.st === 'idle') { // 少女の横あたりを漂う
      const tx = girl.x + n.side * 110 + Math.cos(n.a * 1.7) * 55, ty = girl.y - 10 + Math.sin(n.a * 2.9) * 45, ex = tx - n.x, ey = ty - n.y, e = Math.hypot(ex, ey) || 1, v = Math.min(e * 3, 170 * sp);
      n.x += ex / e * v * dt; n.y += ey / e * v * dt; n.h += (44 + Math.sin(n.a * 3) * 8 - n.h) * Math.min(1, dt * 4); stageClamp10(n);
      n.cd -= dt * sp; if (n.cd <= 0 && (rage || S10B.turn !== n.side || n.cd < -1.2)) { S10B.turn = n.side; n.t = 0; n.did = 0; const r = Math.random();
        if (r < .34) { n.st = 'slam'; n.tx = girl.x; n.ty = girl.y; rings.push({ x: n.tx, y: n.ty, r: 50, t: 0, dur: .75 / sp, warn: true }); }
        else if (r < .58) { n.st = 'sweepPrep'; n.ty = girl.y; n.sx = n.side < 0 ? (STAGE10[0] + .8) * TS : (STAGE10[2] + .2) * TS; }
        else if (r < .82) { n.st = 'grabPrep'; }
        else n.st = 'flick'; } }
    else if (n.st === 'slam') { const T = .75 / sp, k = Math.min(1, n.t / T); if (k < 1) { n.x += (n.tx - n.x) * Math.min(1, dt * 8); n.y += (n.ty - n.y) * Math.min(1, dt * 8); n.h = 44 + 70 * k; }
      else if (!n.did) { n.did = 1; n.h = 0; n.x = n.tx; n.y = n.ty; SFX.slam(); shake = 10; rings.push({ x: n.x, y: n.y, r: 56, t: 0, dur: .3, wave: true }); for (let q = 0; q < 14; q++) sparks(n.x, n.y - 4, '#c8a878', 1); if (Math.hypot(girl.x - n.x, (girl.y - n.y) * 1.3) < 58) hurtGirl(2, n.x, n.y); if (rage) eruptAt([[n.x - 70, n.y], [n.x + 70, n.y], [n.x, n.y + 50], [n.x, n.y - 50]], 26, .5, 1, '#c8a878'); n.st = 'stuck'; n.t = 0; } }
    else if (n.st === 'stuck') { n.h = 0; if (n.t > (rage ? .7 : 1.1)) { n.st = 'idle'; n.cd = 1.6; } }
    else if (n.st === 'sweepPrep') { const ex = n.sx - n.x, ey = n.ty - n.y, e = Math.hypot(ex, ey) || 1; n.x += ex / e * Math.min(e, 420 * dt); n.y += ey / e * Math.min(e, 420 * dt); n.h += (14 - n.h) * Math.min(1, dt * 6); if (e < 6 && n.t > .5) { n.st = 'sweep'; n.t = 0; n.vx = -n.side * 480 * sp; SFX.swing(); } }
    else if (n.st === 'sweep') { n.x += n.vx * dt; if (!n.hitG && Math.abs(girl.x - n.x) < 30 && Math.abs(girl.y - n.y) < 34) { n.hitG = 1; hurtGirl(1, n.x - n.vx * .1, n.y); } if (Math.random() < .5) parts.push({ x: n.x, y: n.y - 10, vx: 0, vy: 0, life: .3, col: 'rgba(230,220,200,.5)', g: 0 });
      if (n.x < (STAGE10[0] + .6) * TS || n.x > (STAGE10[2] + .4) * TS) { stageClamp10(n); n.st = 'idle'; n.cd = 1.3; n.hitG = 0; } }
    else if (n.st === 'grabPrep') { n.h += (30 - n.h) * Math.min(1, dt * 6); if (n.t < .45) n.gd = [dx / d, dy / d]; if (n.t > .65) { n.st = 'grab'; n.t = 0; SFX.swing(); } }
    else if (n.st === 'grab') { n.x += n.gd[0] * 430 * sp * dt; n.y += n.gd[1] * 430 * sp * dt; stageClamp10(n); if (!n.hitG && Math.hypot(girl.x - n.x, girl.y - n.y) < 34) { n.hitG = 1; hurtGirl(1, n.x, n.y); girl.slowT = Math.max(girl.slowT || 0, 1.5); } if (n.t > .55) { n.st = 'idle'; n.cd = 1.4; n.hitG = 0; } }
    else if (n.st === 'flick') { if (n.t > .5 && !n.did) { n.did = 1; const a = Math.atan2(girl.y - 16 - (n.y - n.h - 14), girl.x - n.x); for (let k = -2; k <= 2; k++) fshot(n.x, n.y - n.h - 14, Math.cos(a + k * .18) * 230, Math.sin(a + k * .18) * 230, { col: '#efe6d2', r: 4, life: 2.5 }); tone(1400, 700, .15, 'square', .03); } if (n.t > .9) { n.st = 'idle'; n.cd = 1.2; } }
    if (n.st !== 'sweep' && n.st !== 'stuck' && n.h < 20 && Math.hypot(girl.x - n.x, girl.y - n.y) < 26) hurtGirl(1, n.x, n.y);
  },
  draw(n) { drawHand10(n); },
  defeat(n) { n.st = 'dead'; n.h = 0; SFX.boom(); shake = 9; for (let k = 0; k < 30; k++) sparks(n.x, n.y - 14, k % 2 ? '#efe6d2' : '#c8a878', 1); tone(500, 80, 1, 'sawtooth', .06); if (hands10(n.owner).every(e => e.hp <= 0)) { n.owner.expT = 0; rings.push({ x: n.owner.x, y: n.owner.y - 60, r: 90, t: 0, dur: .7, wave: true }); } },
};
function drawHand10(n) {
  const B = n.owner, dead = n.hp <= 0, x = n.x, y = n.y - n.h, open = n.st === 'sweep' || n.st === 'sweepPrep' || n.st === 'grabPrep' || n.st === 'idle', fist = n.st === 'slam' || n.st === 'stuck', s2 = n.side;
  if (B.st === 'sleep' && !SK.bossOn) return; if (B.st === 'crash' && B.t > 1.2) return;
  // 吊り糸
  g.strokeStyle = dead ? 'rgba(200,200,220,.25)' : 'rgba(230,230,250,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 10, y - 30); g.lineTo(x - 30, y - 400); g.moveTo(x + 10, y - 30); g.lineTo(x + 30, y - 400); g.stroke();
  shadow(n.x, n.y, 20 - Math.min(12, n.h / 10));
  if (n.st === 'sweepPrep' && n.t > .2) { g.fillStyle = `rgba(255,80,60,${.15 + .15 * ((time * 10 | 0) % 2)})`; g.fillRect(STAGE10[0] * TS, n.ty - 30, (STAGE10[2] - STAGE10[0] + 1) * TS, 50); }
  if (n.st === 'grabPrep' && n.gd) { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * Math.min(1, n.t / .6)})`; g.lineWidth = 14; g.beginPath(); g.moveTo(n.x, n.y - 8); g.lineTo(n.x + n.gd[0] * 230, n.y - 8 + n.gd[1] * 230); g.stroke(); }
  // 長い腕：肩から肘、肘から手首へ。届かない時は、腕が不気味に伸びる
  const [sx, sy] = shoulder10(B, s2), wx = dead ? n.x : x, wy = dead ? n.y - 10 : y - 30, dd = Math.hypot(wx - sx, wy - sy), L1 = 140, L2 = 140, st = Math.max(1, dd / (L1 + L2 - 4)), l1 = L1 * st, l2 = L2 * st;
  const base = Math.atan2(wy - sy, wx - sx), cosA = Math.max(-1, Math.min(1, (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd || 1))), bend = dead ? .2 : -s2;
  const a1 = base + bend * Math.acos(cosA) + (dead ? 0 : Math.sin(time * 2.2 + s2) * .05), ex = sx + Math.cos(a1) * l1, ey = sy + Math.sin(a1) * l1, a2 = Math.atan2(wy - ey, wx - ex);
  const limb = (x0, y0, x1, y1, w0, w1) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a); g.fillStyle = '#d8ccb0'; g.beginPath(); g.moveTo(x0 + nx * w0, y0 + ny * w0); g.lineTo(x1 + nx * w1, y1 + ny * w1); g.lineTo(x1 - nx * w1, y1 - ny * w1); g.lineTo(x0 - nx * w0, y0 - ny * w0); g.closePath(); g.fill(); g.strokeStyle = '#7a6a54'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 - nx * w0, y0 - ny * w0); g.lineTo(x1 - nx * w1, y1 - ny * w1); g.stroke(); g.strokeStyle = 'rgba(90,70,50,.5)'; g.beginPath(); g.moveTo(x0 + (x1 - x0) * .3, y0 + (y1 - y0) * .3 + 3); g.lineTo(x0 + (x1 - x0) * .55, y0 + (y1 - y0) * .55 - 2); g.stroke(); };
  if (st > 1.05 && !dead) { g.strokeStyle = `rgba(255,80,80,${Math.min(.6, (st - 1) * 2)})`; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(wx, wy); g.stroke(); g.setLineDash([]); }
  limb(sx, sy, ex, ey, 9, 7); limb(ex, ey, wx, wy, 7, 5);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(ex, ey, 8, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(ex, ey, 3, 0, 7); g.fill();
  g.strokeStyle = dead ? 'rgba(200,200,220,.2)' : 'rgba(230,230,250,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ex, ey - 6); g.lineTo(ex + s2 * 20, ey - 420); g.stroke(); // 肘の吊り糸
  flashDraw(() => {
    const W = '#ece2cc', D = '#b8a888', J = '#8a6a4a';
    // 手は腕の向き（手首→指先）に沿って回る。指は待っている間もぴくぴく動く
    g.save(); g.translate(wx, wy + 30); g.rotate(a2 - Math.PI / 2 + (n.st === 'sweep' ? -s2 * .4 : 0) + (dead ? s2 * .8 : Math.sin(time * 3 + s2) * .08)); g.scale(s2, 1);
    // 袖口のひだ（赤）と手首の釘
    g.fillStyle = '#7a1a2a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(-4 + k * 3, -34 + (k % 2) * 3, 10, 6, 0, 0, 7); g.fill(); }
    g.fillStyle = D; g.fillRect(-9, -30, 18, 10); g.fillStyle = J; g.beginPath(); g.arc(0, -25, 3, 0, 7); g.fill();
    // 手のひら
    g.fillStyle = W; g.beginPath(); g.ellipse(0, -8, 20, 17, 0, 0, 7); g.fill(); g.fillStyle = D; g.beginPath(); g.ellipse(4, -4, 12, 9, 0, 0, 7); g.fill();
    g.strokeStyle = '#6a5a4a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, -14); g.lineTo(-2, -2); g.lineTo(8, -6); g.stroke(); // ひび
    // 指：関節ごとに曲がる
    const curl = dead ? .9 : fist ? 1.3 : n.st === 'grab' ? -.05 : n.st === 'grabPrep' ? .25 + Math.sin(time * 30) * .1 : open ? .2 + Math.sin(time * 5 + s2) * .25 : .6;
    for (let f = 0; f < 4; f++) { const bx = -12 + f * 8, a0 = Math.PI / 2 + (f - 1.5) * .12; let px = bx, py = 6, a = a0; for (let seg = 0; seg < 3; seg++) { const L = seg === 0 ? 11 : 8, nx = px + Math.cos(a) * L, ny = py + Math.sin(a) * L; g.strokeStyle = W; g.lineWidth = 6 - seg; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); g.fillStyle = J; g.fillRect(nx - 1, ny - 1, 2, 2); px = nx; py = ny; a += curl + (n.hp > 0 ? Math.sin(time * 7 + f * 1.3 + seg) * .1 : 0); } }
    // 親指
    g.strokeStyle = W; g.lineWidth = 6; g.beginPath(); g.moveTo(16, -10); g.lineTo(26, -2 + (fist ? 6 : 0)); g.lineTo(fist ? 18 : 30, 8); g.stroke();
    g.restore();
  }, n.flash > 0);
  if (n.st === 'stuck' && !dead) stars(n.x, n.y - 40);
  if (!dead) { g.fillStyle = '#2a2436'; g.fillRect(n.x - 18, n.y - n.h - 58, 36, 3); g.fillStyle = '#ffd27a'; g.fillRect(n.x - 18, n.y - n.h - 58, 36 * n.hp / n.maxHp, 3); }
}
FOES.marionette = {
  boss: 1, chapter: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0 && hands10(n).every(e => e.hp <= 0), sum: [[9, ['doll', 'doll']], [7, ['doll', 'doll', 'doll']], [6, ['doll', 'doll', 'doll', 'bat']]] },
  hit: n => ({ x: n.x, y: HEADY10, r: 40 }),
  armor: n => n.st === 'wake' ? { mul: 0, armored: true } : hands10(n).some(e => e.hp > 0) ? { mul: .05, armored: true } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.x = n.hx; n.y = n.hy; n.a += dt;
    if (n.st === 'sleep') { n.desc = 0; n.eye = 0; if (SK.bossOn) { n.st = 'wake'; n.t = 0; n.ev = 0; if (!hands10(n).length) makeHands10(n); for (const h of hands10(n)) { h.h = 460; h.x = n.x + h.side * 170; h.y = 10.5 * TS; } } return; }
    // 登場：明かりが落ち、天井の闇から巨体が吊り下ろされ、ガクンと止まる。目に赤い火が灯り、あごが笑うように鳴り、両手が舞台に叩きつけられる
    if (n.st === 'wake') { const t = n.t, H0 = hands10(n), once = (k, f) => { if (n.ev < k) { n.ev = k; f(); } };
      once(1, () => { SFX.alert(); tone(110, 55, 1.6, 'sawtooth', .06); });
      if (t > .8 && t < 3) { const k = (t - .8) / 2.2; n.desc = 1 - Math.pow(1 - k, 3); if (Math.random() < .25) parts.push({ x: n.x + (Math.random() - .5) * 300, y: 2.6 * TS, vx: 0, vy: 30 + Math.random() * 40, life: 1.4, col: 'rgba(160,150,140,.6)', g: 40 }); if ((t * 4 | 0) !== ((t - .016) * 4 | 0)) tone(120 + Math.random() * 40, 80, .25, 'sawtooth', .04); }
      if (t >= 3) once(2, () => { n.desc = 1; shake = 12; SFX.slam(); for (let k = 0; k < 30; k++) parts.push({ x: n.x + (Math.random() - .5) * 220, y: 9 * TS, vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 60, life: 1, col: 'rgba(140,120,100,.6)', g: 120 }); });
      if (t > 3.4) { n.eye = Math.min(1, (t - 3.4) / .5); once(3, () => { tone(80, 400, .6, 'sine', .06); for (let k = 0; k < 14; k++) tone(220 + (k % 2) * 60, 110, .05, 'square', .05, .5 + k * .07); }); }
      H0.forEach((h, i) => { const td = 4.6 + i * .6; if (t > td) { const k = Math.min(1, (t - td) / .3); h.h = 460 * (1 - k * k); if (k >= 1) once(4 + i, () => { h.h = 0; shake = 10; SFX.slam(); rings.push({ x: h.x, y: h.y, r: 60, t: 0, dur: .35, wave: true }); for (let q = 0; q < 12; q++) sparks(h.x, h.y - 4, '#c8a878', 1); }); } });
      if (t > 6.6) { for (const h of H0) { h.h = 40; h.st = 'idle'; } n.st = 'idle'; n.cd = 1.5; } return; }
    const H = hands10(n), bare = H.every(e => e.hp <= 0), sp = bare ? 1.5 : 1;
    // カタカタ：あごが鳴る
    n.clack -= dt; if (n.clack <= 0) { n.clack = bare ? .12 : .25 + Math.random() * .4; tone(bare ? 260 : 180, 120, .05, 'square', .025); }
    // むき出しの頭を壊せないでいると、両手が組み直されて戻ってくる
    if (bare) { n.expT += dt; if (n.expT > 24) { n.expT = 0; for (const e of H) { e.hp = e.maxHp * .5; e.st = 'idle'; e.cd = 2; e.h = 40; e.x = n.x + e.side * 150; e.y = 10 * TS; e.flash = .4; } SFX.wind(); for (let k = 0; k < 6; k++) tone(300 + k * 120, 300, .2, 'triangle', .04, k * .08); } }
    if (n.st === 'idle') { n.cd -= dt * sp; if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = r < .4 ? 'gaze' : r < .75 ? 'needles' : 'clatter'; if (n.st === 'clatter') rings.push({ x: n.x, y: n.y + 40, r: 120, t: 0, dur: .9, warn: true }); } }
    else if (n.st === 'gaze') { if (n.t > .9 && !n.did) { n.did = 1; const a = Math.atan2(girl.y - HEADY10, girl.x - n.x); for (const ex of [-17, 17]) sweepBeam(n.x + ex, HEADY10 + 12, 460, a - .7 * Math.sign(ex), .9 * Math.sign(ex) * (bare ? 1.2 : 1), 1.5, 1); noise(1, .04, 2000); } if (n.t > 2.4) { n.st = 'idle'; n.cd = bare ? 1.2 : 2.6; } }
    else if (n.st === 'needles') { if (n.t > .6 && !n.did) { n.did = 1; const N = bare ? 7 : 5; for (let k = 0; k < N; k++) { const a = Math.PI / 2 + (k - (N - 1) / 2) * .32; fshot(n.x, HEADY10 - 24, Math.cos(a) * 140, Math.sin(a) * 140, { col: '#ff8a9a', r: 5, home: 1.3, life: 4.5 }); } tone(900, 300, .4, 'triangle', .05); } if (n.t > 1.4) { n.st = 'idle'; n.cd = bare ? 1.2 : 2.4; } }
    else if (n.st === 'clatter') { if (n.t > .9 && !n.did) { n.did = 1; shockwave(n.x, n.y + 40, 380, 220, 1); if (bare) later(.45, () => shockwave(n.x, n.y + 40, 380, 220, 1)); for (let k = 0; k < 10; k++) tone(200 + Math.random() * 200, 100, .05, 'square', .04, k * .04); } if (n.t > 1.6) { n.st = 'idle'; n.cd = bare ? 1 : 2.2; } }
  },
  draw(n) { drawBody10(n); },
  // 頭を壊すと：吊り糸が次々に切れ、巨体が舞台へ崩れ落ちる。残骸の中から、糸の切れた道化の人形が立ち上がる（第二段階）
  phase1: 1,
  defeat(n) { n.st = 'crash'; n.hp = 0; n.t = 0; n.crash = 0; fshots.length = 0; hazards.length = 0; for (const e of hands10(n)) { e.hp = 0; e.st = 'dead'; } for (const e of enemies) if (e.kind === 'doll' && e.hp > 0) e.hp = 0;
    for (let k = 0; k < 8; k++) tone(1400 - k * 120, 300, .12, 'triangle', .05, k * .12);
    // 1.2秒：舞台に叩きつけられて砕ける → 陶器の破片・布・関節の釘・帽子が飛び散り、割れた頭だけが真ん中に残る
    later(1.2, () => { if (!enemies.includes(n)) return; SFX.boom(); SFX.slam(); shake = 20; fillM(MAP, BODY10[0], BODY10[1], BODY10[2], BODY10[3], 'S'); dirty = true;
      const cx = n.x, cy = 8.6 * TS; S10.wreck = [{ type: 'skull', x: cx, y: cy, z: 40, vx: 0, vy: 0, vz: 60, rot: Math.PI, va: 0 }];
      for (let q = 0; q < 34; q++) { const a = Math.random() * 6.28, sp = 80 + Math.random() * 260; S10.wreck.push({ type: ['shard', 'shard', 'shard', 'cloth', 'cloth', 'peg', 'tooth'][q % 7], x: cx + Math.cos(a) * 20, y: cy + Math.sin(a) * 14, z: 30 + Math.random() * 40, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .7, vz: 120 + Math.random() * 220, rot: Math.random() * 6, va: (Math.random() - .5) * 18, sz: 4 + Math.random() * 9 }); }
      for (const s2 of [-1, 1]) S10.wreck.push({ type: 'leg', x: cx + s2 * 60, y: cy - 30, z: 80, vx: s2 * 60, vy: 20, vz: 50, rot: s2 * 1.2, va: s2 * 3 }, { type: 'arm', x: cx + s2 * 130, y: cy + 10, z: 40, vx: s2 * 40, vy: 30, vz: 80, rot: s2 * .4, va: s2 * 2 });
      S10.wreck.push({ type: 'hat', x: cx + 40, y: cy + 10, z: 60, vx: 140, vy: 60, vz: 160, rot: 0, va: 6 });
      for (let q = 0; q < 70; q++) parts.push({ x: cx + (Math.random() - .5) * 320, y: cy + (Math.random() - .5) * 60, vx: (Math.random() - .5) * 220, vy: -40 - Math.random() * 140, life: 1.4, col: q % 2 ? 'rgba(200,190,170,.7)' : 'rgba(120,100,90,.6)', g: 160 }); });
    // 3.0〜：残骸がかたかた震え、くすくす笑う声 → 4.2：割れた頭が内側から弾け、細長い道化が這い出す
    later(3.0, () => { if (!enemies.includes(n)) return; S10.tremble = 1; for (let k = 0; k < 10; k++) tone(700 + (k % 3) * 160, 500, .06, 'square', .03, k * .11); });
    later(4.2, () => { if (!enemies.includes(n) || SK.bossDead) return; S10.tremble = 0; const sk = (S10.wreck || []).find(w => w.type === 'skull'); if (sk) { sk.type = 'skullOpen'; for (let q = 0; q < 10; q++) S10.wreck.push({ type: 'shard', x: sk.x, y: sk.y, z: 10, vx: (Math.random() - .5) * 300, vy: (Math.random() - .5) * 200, vz: 200, rot: 0, va: 9, sz: 6 + Math.random() * 6 }); }
      const P = makePierrot(n.x, 8.6 * TS + 12); enemies.push(P); shake = 8; SFX.boom(); for (let q = 0; q < 30; q++) sparks(P.x, P.y - 40, q % 2 ? '#efe6d2' : '#c03a5a', 1); tone(300, 1200, .6, 'square', .04); }); },
};
// 巨大な道化：胴（ひだ襟・菱形の服・釘の関節）と、ひびの入った白い顔。あごがカタカタ鳴り、目は少女を追う
// 吊られた胴はゆっくり揺れる（肩の位置は腕の付け根にも使う）
const sway10 = () => Math.sin(time * .55) * 7 + Math.sin(time * 1.3) * 2;
const shoulder10 = (B, side) => [B.x + sway10() + side * 92, HEADY10 - 58 + (B.crash || 0) * 260 + Math.sin(time * .9 + side) * 2 - (1 - (B.desc == null ? 1 : B.desc)) * 520];
function drawBody10(n) {
  if (n.st === 'sleep') return;
  const DY = -(1 - (n.desc == null ? 1 : n.desc)) * 520, cr = n.crash || 0, gone = n.st === 'crash' && n.t > 1.2; if (gone) return;
  g.save(); g.translate(0, DY + cr * 200);
  const X = n.x + (n.hp > 0 ? sway10() : 0) + (n.st === 'crash' ? Math.sin(n.t * 30) * (1 - cr) * 4 : 0), dead = n.hp <= 0, H = hands10(n), bare = !dead && H.length && H.every(e => e.hp <= 0);
  const jit = dead ? 0 : (bare ? 2.2 : 1) * ((time * 30 | 0) % 2 ? 1 : -1) * (Math.random() < .5 ? 1 : 0), HY = HEADY10, HX = X + jit, SY = HY - 52;
  // 天井から吊る糸（逆さに吊られているので、足と腰から上へ）。崩れるときは切れて垂れる
  const cut = n.st === 'crash' ? Math.min(5, n.t / .14 | 0) : 0;
  [-60, -26, 0, 26, 60].forEach((o, i) => { g.strokeStyle = 'rgba(230,230,250,.5)'; g.lineWidth = 1.5; g.beginPath(); if (i < cut) { g.moveTo(X + o, SY - 150); g.quadraticCurveTo(X + o + 20, SY - 60, X + o + 10, SY - 30); } else { g.moveTo(X + o, SY - 150); g.lineTo(X + o * 1.3, -DY - cr * 260 - 40); } g.stroke(); });
  flashDraw(() => {
    // 逆さの胴：肩が下（頭の上）、腰と脚は上の暗がりへ
    g.fillStyle = '#5a1a24'; g.beginPath(); g.moveTo(X - 104, SY); g.quadraticCurveTo(X - 112, SY - 14, X - 96, SY - 24); g.lineTo(X - 70, SY - 120); g.lineTo(X + 70, SY - 120); g.lineTo(X + 96, SY - 24); g.quadraticCurveTo(X + 112, SY - 14, X + 104, SY); g.closePath(); g.fill();
    g.save(); g.clip(); for (let rr = 0; rr < 6; rr++) for (let c = -5; c <= 5; c++) { if ((rr + c) % 2) continue; const cx = X + c * 22, cy = SY - 12 - rr * 22; g.fillStyle = '#d8ccb0'; g.beginPath(); g.moveTo(cx, cy - 11); g.lineTo(cx + 11, cy); g.lineTo(cx, cy + 11); g.lineTo(cx - 11, cy); g.closePath(); g.fill(); }
    const sh = g.createLinearGradient(0, SY - 30, 0, SY - 130); sh.addColorStop(0, 'rgba(10,4,8,0)'); sh.addColorStop(1, 'rgba(10,4,8,.9)'); g.fillStyle = sh; g.fillRect(X - 120, SY - 130, 240, 110); g.restore();
    // 脚：上へのびて天井の暗がりに消える（だらりと揺れる）
    for (const s2 of [-1, 1]) { const lx = X + s2 * 40, sw = Math.sin(time * .8 + s2) * 6; const lg = g.createLinearGradient(0, SY - 116, 0, SY - 240); lg.addColorStop(0, '#7a1a2a'); lg.addColorStop(.6, 'rgba(90,20,30,.7)'); lg.addColorStop(1, 'rgba(20,6,10,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(lx - 18, SY - 116); g.lineTo(lx + 18, SY - 116); g.lineTo(lx + 12 + sw, SY - 240); g.lineTo(lx - 12 + sw, SY - 240); g.closePath(); g.fill(); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(lx, SY - 118, 8, 0, 7); g.fill(); }
    for (const s2 of [-1, 1]) { g.fillStyle = '#c8a050'; g.beginPath(); g.arc(X + s2 * 92, SY - 6, 9, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(X + s2 * 92, SY - 6, 4, 0, 7); g.fill(); }
    for (let k = 0; k < 3; k++) { g.fillStyle = '#c8a050'; g.beginPath(); g.arc(X, SY - 30 - k * 24, 6, 0, 7); g.fill(); }
    g.strokeStyle = '#2a1410'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + 30, SY - 4); g.lineTo(X + 18, SY - 40); g.lineTo(X + 34, SY - 70); g.stroke();
    // ひだ襟（首のまわり、頭の上）
    for (let k = -6; k <= 6; k++) { g.fillStyle = k % 2 ? '#efe6d2' : '#cfc4aa'; g.beginPath(); g.ellipse(X + k * 11, SY + 4, 9, 12, 0, 0, 7); g.fill(); }
    // 頭（逆さ）：帽子と鈴が下へ垂れ、口が目の上にある
    g.save(); g.translate(HX, HY); g.rotate(Math.PI + (n.st === 'crash' ? cr * .6 : Math.sin(time * .7) * .04));
    for (const [sx, sw] of [[-1, 0], [0, 1], [1, 2]]) { const swy = Math.sin(time * 2 + sw) * 6, tx = sx * 56 + swy, ty = -62 + Math.abs(sx) * 30; g.fillStyle = sw === 1 ? '#2a4a7a' : '#7a1a2a'; g.beginPath(); g.moveTo(-34 + sw * 22, -36); g.quadraticCurveTo(sx * 30, -92, tx, ty); g.lineTo(-14 + sw * 22, -38); g.closePath(); g.fill(); g.fillStyle = '#e0b040'; g.beginPath(); g.arc(tx, ty + 4, 6, 0, 7); g.fill(); g.fillStyle = '#7a5a1a'; g.fillRect(tx - 1, ty + 5, 2, 4); }
    g.fillStyle = '#c8a050'; g.fillRect(-40, -40, 80, 7);
    const fg = g.createRadialGradient(-12, -16, 6, 0, 0, 52); fg.addColorStop(0, '#fbf5e6'); fg.addColorStop(.7, '#e4d8bc'); fg.addColorStop(1, '#a89878'); g.fillStyle = fg; g.beginPath(); g.ellipse(0, -2, 40, 44, 0, 0, 7); g.fill();
    g.strokeStyle = '#5a4a3a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(14, -40); g.lineTo(8, -24); g.lineTo(16, -14); g.lineTo(10, 0); if (bare || dead) { g.moveTo(-30, -20); g.lineTo(-18, -12); g.lineTo(-24, 4); g.moveTo(26, 10); g.lineTo(34, 22); g.moveTo(-6, -42); g.lineTo(-2, -30); } g.stroke();
    const ea = Math.atan2(girl.y - HY, girl.x - HX) + Math.PI; // 逆さなので、向きも逆に回す
    for (const ex of [-15, 15]) { g.fillStyle = '#0c0608'; g.beginPath(); g.ellipse(ex, -10, 10, 12, 0, 0, 7); g.fill(); g.fillStyle = '#3a1418'; g.beginPath(); g.ellipse(ex, -6, 8, 6, 0, 0, 7); g.fill();
      if (!dead && (n.eye == null || n.eye > 0)) { const glow = (n.eye == null ? 1 : n.eye) * (n.st === 'gaze' && n.t < .9 ? .6 + .4 * Math.sin(time * 30) : bare ? .9 : .7); g.fillStyle = `rgba(255,40,50,${glow})`; g.beginPath(); g.arc(ex + Math.cos(ea) * 4, -10 + Math.sin(ea) * 4, n.st === 'gaze' ? 4 : 2.5, 0, 7); g.fill(); }
      g.fillStyle = '#3a2a4a'; g.beginPath(); g.moveTo(ex - 2, 2); g.lineTo(ex + 2, 2); g.lineTo(ex, 14); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(200,60,70,.45)'; g.beginPath(); g.arc(-27, 8, 7, 0, 7); g.arc(27, 8, 7, 0, 7); g.fill();
    const jaw = dead ? 14 : (Math.sin(time * (bare ? 46 : 26)) > 0 ? 1 : 0) * (bare ? 10 : 6) + (n.st === 'clatter' ? 8 : 0);
    g.fillStyle = '#1a0a0c'; g.fillRect(-18, 16, 36, 6 + jaw); g.fillStyle = '#efe6d2'; for (let k = 0; k < 6; k++) { g.fillRect(-16 + k * 6, 16, 4, 4); g.fillRect(-16 + k * 6, 18 + jaw, 4, 4); }
    g.fillStyle = '#9a2030'; g.fillRect(-20, 13, 40, 3); g.fillRect(-24, 11, 5, 3); g.fillRect(19, 11, 5, 3);
    g.fillStyle = '#e4d8bc'; g.fillRect(-20, 22 + jaw, 40, 14); g.strokeStyle = '#5a4a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-20, 14); g.lineTo(-20, 36 + jaw); g.moveTo(20, 14); g.lineTo(20, 36 + jaw); g.stroke();
    g.fillStyle = '#8a6a4a'; g.beginPath(); g.arc(-20, 18, 2, 0, 7); g.arc(20, 18, 2, 0, 7); g.fill();
    g.restore();
  }, n.flash > 0);
  g.restore();
  if (!dead && SK.bossOn && n.st !== 'wake' && hands10(n).some(e => e.hp > 0)) { g.strokeStyle = `rgba(255,226,154,${.25 + .15 * Math.sin(time * 6)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(HX, HY, 50, 54, 0, 0, 7); g.stroke(); }
}
// ================= 第二段階：糸の切れた道化（手品師） =================
// ひょろ長い手足の道化。切れた糸をぶら下げ、煙とともに消えては現れる。手品で弾幕を張る：
// トランプの渦・扇撃ち・トランプの輪・帽子から鳩・天井の糸を引いて大きな飴玉を転がし落とす（転がって爆発）
window.makePierrot = (x, y) => ({ kind: 'pierrot', x, y, hx: x, hy: y, hp: 36000, maxHp: 36000, st: 'emerge', t: 0, cd: 1, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, h: 0, a: 0, tx: x, ty: y, n2: 0 });
const pierrotHand10 = (n, side) => { const k = n.st === 'emerge' ? Math.min(1, n.t / 1.6) : 1; const up = ['spiral', 'ring', 'string'].includes(n.st) ? 1 : 0, fwd = ['fan', 'doves'].includes(n.st) ? 1 : 0; return [n.x + n.face * side * (18 + fwd * 34 * (side > 0 ? 1 : .3)) * k, n.y - 78 * k - up * 54 * k + (1 - up) * 26 * k]; };
function card10(x, y, a, sp, o = {}) { fshot(x, y, Math.cos(a) * sp, Math.sin(a) * sp, Object.assign({ card: true, col: '#f4f0e8', r: 5, life: 4 }, o)); }
FOES.pierrot = {
  boss: 1, chapter: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0 && n.st !== 'emerge', sum: [[14, ['doll', 'doll']], [12, ['doll', 'doll', 'doll']], [10, ['doll', 'doll', 'doll']]] },
  hit: n => n.mad && n.st !== 'snap' ? { x: n.x, y: n.y - 30, r: 22 } : { x: n.x, y: n.y - 62, r: 17 },
  armor: n => n.st === 'emerge' || n.st === 'vanish' || n.st === 'snap' ? { mul: 0, armored: true } : n.mad ? (n.st === 'dazed' ? { mul: .85, armored: false } : { mul: .5, armored: false }) : n.st === 'bow' ? { mul: 1.6, armored: false } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.a += dt;
    // 体力が半分を切ると：手足が逆向きに折れ、首が裏返り、四つ足で這い回るサーカスの狂気に
    if (!n.mad && n.hp < n.maxHp * .5 && n.st !== 'emerge') { n.mad = 1; n.st = 'snap'; n.t = 0; n.did = 0; fshots.length = 0; S10.candy.length = 0; }
    if (n.st === 'snap') { const k = n.t; if ((k * 5 | 0) !== n.did) { n.did = k * 5 | 0; tone(90 + Math.random() * 60, 40, .12, 'square', .06); shake = Math.max(shake, 4); for (let q = 0; q < 4; q++) sparks(n.x + (Math.random() - .5) * 30, n.y - 50 - Math.random() * 40, '#efe6d2', 1); }
      if (k > 2.6 && !n.boom) { n.boom = 1; SFX.boom(); shake = 12; for (let q = 0; q < 60; q++) parts.push({ x: n.x, y: n.y - 40, vx: (Math.random() - .5) * 300, vy: -60 - Math.random() * 200, life: 1.6, col: ['#ff5a8a', '#5ac8ff', '#ffd040', '#7fe08a', '#ffffff'][q % 5], g: 200 }); for (let q = 0; q < 6; q++) tone([523, 659, 784, 1046, 784, 659][q], 523, .14, 'square', .045, q * .1); }
      if (k > 3.2) { n.st = 'scuttle'; n.cd = .6; n.boom = 0; } return; }
    if (n.mad) return madUpdate10(n, dt, dx, dy, d);
    const p = n.hp > n.maxHp * .75 ? 1 : n.hp > n.maxHp * .6 ? 2 : 3; if (n.st !== 'vanish') n.face = dx >= 0 ? 1 : -1;
    const idle = (cd) => { n.st = 'walk'; n.cd = cd; n.did = 0; };
    if (n.st === 'emerge') { if (n.t > 1.8) idle(.8); return; }
    if (n.st === 'walk') { // 長い脚でゆらゆら間合いをとる
      const want = d < 150 ? -1 : d > 230 ? 1 : 0, sx = dx / (d || 1), sy = dy / (d || 1); n.x += (sx * want + Math.cos(n.a * 1.3) * .6) * 90 * dt; n.y += (sy * want + Math.sin(n.a * 1.7) * .4) * 70 * dt; stageClamp10(n);
      n.cd -= dt * (1 + (p - 1) * .2); if (n.cd <= 0) { n.t = 0; n.did = 0; n.n2 = (n.n2 || 0) + 1; const r = Math.random();
        n.st = n.n2 % 4 === 0 && spotLit10() < 3 ? 'vanish' : r < .24 ? 'spiral' : r < .46 ? 'fan' : r < .64 ? 'ring' : r < .82 ? 'string' : 'doves'; if (n.st === 'ring' || n.st === 'spiral') tone(500, 900, .3, 'triangle', .04); } }
    else if (n.st === 'spiral') { // トランプの渦：回りながら吐き出す
      const T = 1.6 + p * .2; n.sp = (n.sp || 0) + dt; const gap = p >= 3 ? .045 : .07; while (n.sp > gap) { n.sp -= gap; const [hx, hy] = pierrotHand10(n, 1), a = n.t * (p >= 2 ? 5.5 : 4.5); card10(hx, hy, a, 150); card10(hx, hy, a + Math.PI, 150); if (p >= 2) card10(hx, hy, -a * .7 + 1, 120, { col: '#ffd0d8' }); }
      if (n.t > T) { n.st = 'bow'; n.t = 0; } }
    else if (n.st === 'fan') { const N = p >= 3 ? 4 : 3; for (let v = 0; v < N; v++) if (n.t > .3 + v * .3 && (n.did | 0) <= v) { n.did = v + 1; const [hx, hy] = pierrotHand10(n, 1), a0 = Math.atan2(girl.y - 16 - hy, girl.x - hx); for (let k = -3; k <= 3; k++) card10(hx, hy, a0 + k * .13 + (v % 2 ? .065 : 0), 260 + v * 20); tone(1500, 900, .06, 'square', .03); } if (n.t > .5 + N * .3) idle(.9); }
    else if (n.st === 'ring') { // 輪：すき間のある輪が広がる。二重の輪はずれて回る
      if (!n.did) { n.did = 1; const N = 20, gap = Math.random() * 6.28; for (let k = 0; k < N; k++) { const a = k / N * 6.28; if (Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < .4) continue; card10(n.x, n.y - 60, a, 130); } }
      if (p >= 2 && n.t > .6 && n.did === 1) { n.did = 2; const N = 20, gap = Math.random() * 6.28; for (let k = 0; k < N; k++) { const a = k / N * 6.28 + .15; if (Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < .4) continue; card10(n.x, n.y - 60, a, 160, { col: '#ffd0d8' }); } }
      if (n.t > 1.2) idle(1); }
    else if (n.st === 'doves') { if (n.t > .5 && !n.did) { n.did = 1; const N = 3 + p; for (let k = 0; k < N; k++) { const a = -Math.PI / 2 + (k - (N - 1) / 2) * .5; fshot(n.x, n.y - 104, Math.cos(a) * 120, Math.sin(a) * 120, { dove: true, col: '#ffffff', r: 6, home: 1.5, life: 5 }); } for (let q = 0; q < 16; q++) parts.push({ x: n.x, y: n.y - 104, vx: (Math.random() - .5) * 60, vy: -40 * Math.random(), life: .8, col: 'rgba(255,255,255,.8)', g: 30 }); tone(900, 1400, .2, 'triangle', .04); } if (n.t > 1.1) idle(1.1); }
    else if (n.st === 'string') { // 天井から下がる糸を引くと、大きな飴玉が落ちてきて転がり、爆発する
      if (n.t > .8 && !n.did) { n.did = 1; const N = p >= 3 ? 2 : 1; for (let k = 0; k < N; k++) { const x = Math.max((STAGE10[0] + 2) * TS, Math.min((STAGE10[2] - 2) * TS, girl.x + (k ? 140 : -60) * (Math.random() < .5 ? 1 : -1))); S10.candy.push({ x, y: (STAGE10[1] + 1.5) * TS, z: 260, vz: 0, vx: 0, vy: 0, t: 0, rot: 0, col: ['#ff5a8a', '#5ac8ff', '#ffd040'][Math.random() * 3 | 0] }); } SFX.clank(); tone(300, 150, .3, 'sawtooth', .04); }
      if (n.t > 1.3) idle(1.2); }
    else if (n.st === 'bow') { if (n.t > .7) idle(.6); } // 手品のあとの一礼（隙）
    else if (n.st === 'vanish') { // 煙で消えて、別の場所へ現れる
      if (n.t > .4 && !n.did) { n.did = 1; for (let q = 0; q < 24; q++) parts.push({ x: n.x + (Math.random() - .5) * 30, y: n.y - Math.random() * 90, vx: (Math.random() - .5) * 40, vy: -20, life: 1, col: 'rgba(200,190,220,.7)', g: -10 }); const a = Math.random() * 6.28; n.x = girl.x + Math.cos(a) * 190; n.y = girl.y + Math.sin(a) * 110; stageClamp10(n); for (let q = 0; q < 24; q++) parts.push({ x: n.x + (Math.random() - .5) * 30, y: n.y - Math.random() * 90, vx: (Math.random() - .5) * 40, vy: -20, life: 1, col: 'rgba(200,190,220,.7)', g: -10 }); tone(1200, 300, .2, 'sine', .04); }
      if (n.t > .8) idle(.4); }
  },
  draw(n) { if (n.mad && n.st !== 'snap') drawPierrotMad10(n); else drawPierrot10(n); },
  // 倒すと：立ち上がって舞台の真ん中へ戻り、深く一礼して、爆ぜて砕ける。あとに城の中へ通じる鍵が残る
  defeat(n) { n.st = 'finale'; n.t = 0; n.mad = 0; n.h = 0; n.fin = 0; fshots.length = 0; hazards.length = 0; S10.candy.length = 0; for (const e of enemies) if (e.minion && e.hp > 0) e.hp = 0; tone(600, 300, .6, 'triangle', .05); },
};
// ---- 狂ったあと：四つ足で這い回るサーカス ----
// 動き：舞台を蜘蛛のように這い回る。技：ナイフ投げの的（少女のまわりに並んだナイフが一斉に飛ぶ）・ジャグリング（落ちてくる玉）
// 人間大砲（壁まで一直線。壁に当たると目を回す＝狙い目）・火吹き・飛びかかり
function madUpdate10(n, dt, dx, dy, d) {
  const left = n.hp / (n.maxHp * .5), p = left > .66 ? 1 : left > .33 ? 2 : 3, sp = 1 + (p - 1) * .18; n.face = dx >= 0 ? 1 : -1;
  if (Math.random() < dt * 3) parts.push({ x: n.x + (Math.random() - .5) * 40, y: n.y - 20, vx: (Math.random() - .5) * 40, vy: -30, life: 1, col: ['#ff5a8a', '#5ac8ff', '#ffd040', '#7fe08a'][Math.random() * 4 | 0], g: 60 });
  const crawl = (tx, ty, v) => { const ex = tx - n.x, ey = ty - n.y, e = Math.hypot(ex, ey) || 1; n.x += ex / e * Math.min(e, v * dt); n.y += ey / e * Math.min(e, v * dt); stageClamp10(n); return e; };
  const back = cd => { n.st = 'scuttle'; n.cd = cd; n.did = 0; };
  if (n.st === 'scuttle') { n.hopT = (n.hopT || 0) - dt; if (n.hopT <= 0) { n.hopT = .14 + Math.random() * .18; const a = Math.random() * 6.28, rr = 90 + Math.random() * 110; n.tx = girl.x + Math.cos(a) * rr; n.ty = girl.y + Math.sin(a) * rr * .7; if (Math.random() < .5) tone(150 + Math.random() * 80, 90, .04, 'square', .03); }
    crawl(n.tx, n.ty, 360 * sp); if (d < 26) hurtGirl(1, n.x, n.y);
    // 這いながらも、トランプを撃ち続ける
    n.shotT = (n.shotT || 0) - dt; if (n.shotT <= 0) { n.shotT = p >= 3 ? .28 : p >= 2 ? .36 : .45; const a = Math.atan2(dy, dx); for (let k = -1; k <= 1; k++) fshot(n.x, n.y - 24, Math.cos(a + k * .22) * 250, Math.sin(a + k * .22) * 250, { card: true, col: '#f4f0e8', r: 5, life: 1.8 }); }
    n.cd -= dt * sp * 1.6; if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = r < .22 ? 'knives' : r < .42 ? 'juggle' : r < .62 ? 'cannonPrep' : r < .82 ? 'fire' : 'pounce';
      if (n.st === 'cannonPrep') { n.cdir = [dx / d, dy / d]; SFX.alert(); } if (n.st === 'pounce') { n.px = girl.x; n.py = girl.y; rings.push({ x: n.px, y: n.py, r: 40, t: 0, dur: .55, warn: true }); } } }
  else if (n.st === 'knives') { // ナイフ投げの的：少女のまわりに輪になって並び、少しして一斉に飛び込む（すき間から抜ける）
    if (!n.did) { n.did = 1; n.ring = []; const N = 20 + p * 4, gap = Math.random() * 6.28, R = 125; for (let k = 0; k < N; k++) { const a = k / N * 6.28; if (Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < .34) continue; n.ring.push([girl.x + Math.cos(a) * R, girl.y - 16 + Math.sin(a) * R * .75]); } n.rc = [girl.x, girl.y - 16]; tone(1200, 1200, .4, 'triangle', .04); }
    if (n.t > .9 && n.did === 1) { n.did = 2; for (const [x, y] of n.ring) { const a = Math.atan2(n.rc[1] - y, n.rc[0] - x); fshot(x, y, Math.cos(a) * 300, Math.sin(a) * 300, { col: '#d8e0ee', r: 4, life: 1.2 }); } n.ring = null; tone(1600, 600, .2, 'square', .04); }
    if (n.t > 1.2 && n.did === 2 && p >= 2) { n.did = 3; const N = 18; for (let k = 0; k < N; k++) { const a = k / N * 6.28 + .17; fshot(n.x, n.y - 24, Math.cos(a) * 170, Math.sin(a) * 170, { card: true, col: '#ffd0d8', r: 5, life: 2.4 }); } }
    if (n.t > 1.5) back(.4); }
  else if (n.st === 'juggle') { // ジャグリングの玉：落ちる所に色つきの影、少しして落ちて弾ける
    if (!n.did) { n.did = 1; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 6 + p * 2; k++) { const a = Math.random() * 6.28, rr = 40 + Math.random() * 140; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } const col = ['#ff5a8a', '#5ac8ff', '#ffd040'][Math.random() * 3 | 0]; eruptAt(pts, 30, .9, 1, col); later(.9, () => { for (const [px, py] of pts.slice(0, 4 + p)) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + Math.random(); fshot(px, py - 10, Math.cos(a) * 160, Math.sin(a) * 160, { col, r: 4, life: 1.2 }); } }); for (let q = 0; q < 5; q++) tone(600 + q * 100, 600, .08, 'triangle', .03, q * .12); }
    if (n.t > 1.3) back(.35); }
  else if (n.st === 'cannonPrep') { if (n.t < .5) n.cdir = [dx / d, dy / d]; if (n.t > .7 / sp) { n.st = 'cannon'; n.t = 0; SFX.boom(); shake = 6; for (let q = 0; q < 20; q++) parts.push({ x: n.x, y: n.y - 20, vx: (Math.random() - .5) * 200, vy: -80 - Math.random() * 100, life: 1, col: ['#ff5a8a', '#5ac8ff', '#ffd040'][q % 3], g: 200 }); } }
  else if (n.st === 'cannon') { n.x += n.cdir[0] * 760 * dt; n.y += n.cdir[1] * 760 * dt; const ox = n.x, oy = n.y; stageClamp10(n); if (!n.hitG && Math.hypot(girl.x - n.x, girl.y - n.y) < 32) { n.hitG = 1; hurtGirl(1, n.x, n.y); }
    if (Math.random() < .7) parts.push({ x: n.x, y: n.y - 20, vx: 0, vy: 0, life: .5, col: ['#ff5a8a', '#5ac8ff', '#ffd040'][Math.random() * 3 | 0], g: 0 });
    n.spr = (n.spr || 0) - dt; if (n.spr <= 0) { n.spr = .05; const a = Math.atan2(n.cdir[1], n.cdir[0]) + Math.PI / 2 * (Math.random() < .5 ? 1 : -1); fshot(n.x, n.y - 20, Math.cos(a) * 140, Math.sin(a) * 140, { card: true, col: '#f4f0e8', r: 5, life: 1.6 }); }
    if (ox !== n.x || oy !== n.y || n.t > 1.2) { n.hitG = 0; SFX.slam(); shake = 10; if (p >= 2 && !n.bounced) { n.bounced = 1; n.st = 'cannonPrep'; n.t = .3; } else { n.bounced = 0; n.st = 'dazed'; n.t = 0; } } }
  else if (n.st === 'dazed') { if (n.t > .9) back(.3); }
  else if (n.st === 'fire') { // 火吹き：松明をくわえて、炎を薙ぎ払う
    if (n.t > .7 && !n.did) { n.did = 1; const a = Math.atan2(dy, dx); sweepBeam(n.x, n.y - 30, 240, a - 1, p >= 2 ? 1.6 : 1.2, 1.3, 1); if (p >= 2) sweepBeam(n.x, n.y - 30, 240, a + 1, -1.4, 1.3, 1); noise(1.2, .05, 900); }
    if (n.t > .8 && n.t < 2 && (n.t * 8 | 0) !== ((n.t - dt) * 8 | 0)) { const a = Math.atan2(dy, dx) + (Math.random() - .5) * 1.4; fshot(n.x, n.y - 30, Math.cos(a) * 210, Math.sin(a) * 210, { col: '#ff8a3c', r: 6, life: 1.6 }); }
    if (n.t > 2.1) back(.35); }
  else if (n.st === 'pounce') { const T = .55; if (n.t < T) { n.h = Math.sin(n.t / T * Math.PI) * 70; n.x += (n.px - n.x) * Math.min(1, dt * 7); n.y += (n.py - n.y) * Math.min(1, dt * 7); }
    else if (!n.did) { n.did = 1; n.h = 0; SFX.slam(); shake = 6; if (Math.hypot(girl.x - n.x, girl.y - n.y) < 44) hurtGirl(1, n.x, n.y); for (let ring = 0; ring < (p >= 3 ? 2 : 1); ring++) later(ring * .2, () => { for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28 + ring * .22; fshot(n.x, n.y - 14, Math.cos(a) * (200 + ring * 40), Math.sin(a) * (200 + ring * 40), { card: true, col: '#f4f0e8', r: 5, life: 1.5 }); } }); }
    if (n.t > T + .3) back(.3); }
}
// 四つ足の狂った道化：上体を反らせて手足をついた逆さの橋の姿勢。首は裏返って逆さの仮面がこちらを見る
function drawPierrotMad10(n) {
  const dead = n.hp <= 0, x = n.x, y = n.y - (n.h || 0), f = n.face, gait = n.st === 'scuttle' || n.st === 'cannon' ? n.a * 16 : n.a * 3, jit = dead ? 0 : (Math.random() - .5) * 2;
  if (n.st === 'knives' && n.ring) for (const [kx, ky] of n.ring) { g.save(); g.translate(kx, ky); g.rotate(Math.atan2(n.rc[1] - ky, n.rc[0] - kx)); g.fillStyle = '#d8e0ee'; g.fillRect(-6, -1.5, 12, 3); g.fillStyle = '#7a1a2a'; g.fillRect(-10, -2, 4, 4); g.restore(); }
  if (n.st === 'cannonPrep' && n.cdir) { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * Math.min(1, n.t / .6)})`; g.lineWidth = 14; g.beginPath(); g.moveTo(n.x, n.y - 10); g.lineTo(n.x + n.cdir[0] * 600, n.y - 10 + n.cdir[1] * 600); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(n.x, n.y, 30, 7, 0, 0, 7); g.fill();
  flashDraw(() => {
    g.save(); g.translate(x + jit, y); if (dead) { g.rotate(f * .3); } g.scale(f * 1.35, 1.35); if (n.st === 'cannon') g.rotate(-.2);
    const hipX = -22, shX = 20, bodyY = -34 + Math.sin(gait * 2) * 2 + (n.st === 'dazed' ? 8 : 0);
    const leg = (ax, ay, side, ph, isArm) => { const st = Math.sin(gait + ph) * 10, fx = ax + (isArm ? 10 : -8) + st, kx = ax + (isArm ? -6 : 8) * side * .6 + st * .3, ky = ay - 16 - Math.abs(Math.cos(gait + ph)) * 6;
      g.lineCap = 'round'; if (isArm) { g.strokeStyle = '#1a1a22'; g.lineWidth = 5; g.beginPath(); g.moveTo(ax, ay); g.lineTo(kx, ky); g.lineTo(fx, -2); g.stroke(); g.fillStyle = '#f4f0e8'; g.beginPath(); g.arc(fx, -2, 4, 0, 7); g.fill(); g.strokeStyle = '#f4f0e8'; g.lineWidth = 1.5; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(fx, -2); g.lineTo(fx + 4 + q * 2, 1 + q * .5); g.stroke(); } }
      else { for (const [x0, y0, x1, y1] of [[ax, ay, kx, ky], [kx, ky, fx, -2]]) for (let q = 0; q < 4; q++) { g.strokeStyle = q % 2 ? '#1a1a22' : '#efe6d2'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0 + (x1 - x0) * q / 4, y0 + (y1 - y0) * q / 4); g.lineTo(x0 + (x1 - x0) * (q + 1) / 4, y0 + (y1 - y0) * (q + 1) / 4); g.stroke(); } g.fillStyle = '#7a1a2a'; g.beginPath(); g.moveTo(fx - 4, -3); g.quadraticCurveTo(fx - 16, -2, fx - 18, -10); g.quadraticCurveTo(fx - 12, 2, fx + 4, 2); g.closePath(); g.fill(); }
      g.fillStyle = '#c8a050'; g.beginPath(); g.arc(kx, ky, 2.5, 0, 7); g.fill(); };
    leg(hipX, bodyY, -1, Math.PI, false); leg(shX, bodyY, -1, 0, true); // 奥の手足
    // 反り返った胴（燕尾が垂れる）
    g.fillStyle = '#1a1a22'; g.beginPath(); g.moveTo(hipX - 4, bodyY - 4); g.quadraticCurveTo(0, bodyY - 16, shX + 4, bodyY - 6); g.lineTo(shX + 2, bodyY + 6); g.quadraticCurveTo(0, bodyY - 2, hipX - 2, bodyY + 6); g.closePath(); g.fill();
    g.fillStyle = '#9a1a3a'; for (let k = 0; k < 3; k++) { const cx = hipX + 10 + k * 12, cy = bodyY - 6 - Math.sin(k) * 2; g.beginPath(); g.moveTo(cx, cy - 3); g.lineTo(cx + 3, cy); g.lineTo(cx, cy + 3); g.lineTo(cx - 3, cy); g.closePath(); g.fill(); }
    g.fillStyle = '#1a1a22'; g.beginPath(); g.moveTo(hipX, bodyY); g.lineTo(hipX - 12, bodyY + 18 + Math.sin(time * 6) * 3); g.lineTo(hipX - 4, bodyY + 4); g.closePath(); g.fill();
    leg(hipX, bodyY, 1, 0, false); leg(shX, bodyY, 1, Math.PI, true); // 手前の手足
    // 裏返った首と逆さの仮面（口が上、目が下）。帽子は失くしている
    g.save(); g.translate(shX + 8, bodyY + 12); g.rotate(Math.PI + Math.sin(time * 7) * .25 + (n.st === 'dazed' ? Math.sin(time * 12) * .6 : 0));
    for (let k = -2; k <= 2; k++) { g.fillStyle = k % 2 ? '#efe6d2' : '#cfc4aa'; g.beginPath(); g.ellipse(k * 3.5, 9, 3.5, 4, 0, 0, 7); g.fill(); }
    g.fillStyle = '#f4eee0'; g.beginPath(); g.moveTo(-7, -2); g.quadraticCurveTo(-8, -16, 0, -20); g.quadraticCurveTo(8, -16, 7, -2); g.quadraticCurveTo(3, 8, 0, 9); g.quadraticCurveTo(-3, 8, -7, -2); g.fill();
    g.fillStyle = '#0c0608'; g.beginPath(); g.ellipse(-3, -10, 2.5, 3.5, .3, 0, 7); g.ellipse(4, -10, 2.5, 3.5, -.3, 0, 7); g.fill(); g.fillStyle = dead ? '#3a1418' : '#ff2a3a'; g.beginPath(); g.arc(-3, -10, 1.3, 0, 7); g.arc(4, -10, 1.3, 0, 7); g.fill();
    g.strokeStyle = '#9a2030'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(0, 8 + Math.sin(time * 20) * 2, 6, 0); g.stroke(); g.fillStyle = '#1a0a0c'; g.fillRect(-4, 1, 8, 2 + ((time * 24 | 0) % 2) * 2);
    if (n.st === 'fire' && n.t < .9) { g.fillStyle = (time * 12 | 0) % 2 ? '#ffd166' : '#ff7a3c'; g.fillRect(-1, 2, 2, 8); }
    g.restore();
    g.strokeStyle = 'rgba(230,230,250,.5)'; g.lineWidth = 1; for (const [sx, L] of [[hipX, 24], [shX, 30], [0, 18]]) { const w2 = Math.sin(time * 5 + sx) * 6; g.beginPath(); g.moveTo(sx, bodyY - 6); g.quadraticCurveTo(sx + w2, bodyY - 6 - L * .6, sx + w2 * 1.4 + 4, bodyY - 6 - L); g.stroke(); }
    g.restore();
  }, n.flash > 0);
  if (n.st === 'dazed' && !dead) stars(n.x, n.y - 60);
}
// 撃破の演出：舞台の真ん中で一礼 → 爆散 → 鍵
function finale10(dt) {
  if (S10.keyFly) { const k = S10.keyFly; k.t += dt; const u = Math.min(1, k.t / 1.3), e = u * u * (3 - 2 * u); k.x = k.x0 + (k.tx - k.x0) * e; k.y = k.y0 + (k.ty - k.y0) * e; k.z = Math.sin(u * Math.PI) * 70; if (u >= 1) { S10.keyFly = null; drop('ckey', k.tx, k.ty, 1); SFX.pick(); for (let q = 0; q < 20; q++) sparks(k.tx, k.ty - 10, '#ffd27a', 1); } }
  const n = enemies.find(e => e.kind === 'pierrot' && e.st === 'finale'); if (!n) return; n.a += dt; n.ft = (n.ft || 0) + dt; const T = n.ft;
  // ぼろぼろで、ひょろひょろと立ち上がる（その場で）→ よろけながら一礼 → 爆ぜる
  n.battered = 1; n.face = girl.x >= n.x ? 1 : -1; n.rise = Math.min(1, T / 1.6); n.bowing = T > 1.9 ? Math.min(1, (T - 1.9) / .5) : 0;
  if ((T * 3 | 0) !== ((T - dt) * 3 | 0) && T < 1.8) { tone(120 + Math.random() * 60, 60, .1, 'square', .04); for (let q = 0; q < 3; q++) sparks(n.x + (Math.random() - .5) * 20, n.y - 50, '#efe6d2', 1); }
  if (T > 2.1 && T < 2.9 && (T * 6 | 0) !== ((T - dt) * 6 | 0)) noise(.12, .05, 2500 + Math.random() * 1500); // 拍手
  if (T > 3.1 && n.fin !== 2) { n.fin = 2; n.bowing = 0;
    SFX.boom(); shake = 18; for (let q = 0; q < 80; q++) parts.push({ x: n.x, y: n.y - 50, vx: (Math.random() - .5) * 420, vy: -80 - Math.random() * 260, life: 1.8, col: ['#ff5a8a', '#5ac8ff', '#ffd040', '#7fe08a', '#ffffff', '#1a1a22'][q % 6], g: 260 });
    S10.wreck = S10.wreck || []; for (let q = 0; q < 16; q++) { const a = Math.random() * 6.28, sp = 120 + Math.random() * 200; S10.wreck.push({ type: q % 3 ? 'shard' : 'peg', x: n.x, y: n.y, z: 50, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .7, vz: 200 + Math.random() * 150, rot: 0, va: (Math.random() - .5) * 20, sz: 4 + Math.random() * 6 }); }
    bossDown(n); n.st = 'gone'; S10.fall = 0; openBars10();
    // 鍵は砕けた所から舞台の真ん中へ、きらめきながら滑っていく
    S10.keyFly = { x0: n.x, y0: n.y, x: n.x, y: n.y, tx: 42 * TS, ty: 9.8 * TS, t: -.6, z: 0 };
    for (let q = 0; q < 5; q++) tone([523, 659, 784, 1046, 1318][q], 523, .5, 'triangle', .05, .6 + q * .15);
    if (!(S.kills && S.kills.pierrot)) drop('f:weaver', n.x - 40, n.y + 30, 1); }
}
// 鍵を拾うと、上への階段が開く（城の中、第2章へ）
const _collect10 = collect;
collect = function (p) { if (p.kind === 'ckey') { SK.gotKey = true; SFX.craft(); burst(p.x, p.y - 16, '#ffd27a', 40); for (let q = 0; q < 4; q++) tone(784 + q * 196, 784, .3, 'triangle', .05, q * .1); S.notes.push({ icon: 'ckey', t: 0 }); return; } return _collect10(p); };
// 飴玉：天井から落ち、弾んでから少女の方へ転がる。2.6秒たつか、少女や壁に触れると爆発して破片をまく
function candyUpdate10(dt) {
  for (let i = S10.candy.length - 1; i >= 0; i--) { const c = S10.candy[i]; c.t += dt;
    if (c.z > 0 || c.vz > 0) { c.vz -= 900 * dt; c.z += c.vz * dt; if (c.z <= 0) { c.z = 0; if (c.vz < -200) { c.vz = -c.vz * .35; shake = Math.max(shake, 5); SFX.thunk(); } else c.vz = 0; } }
    else { const dx = girl.x - c.x, dy = girl.y - c.y, d = Math.hypot(dx, dy) || 1; c.vx += dx / d * 260 * dt; c.vy += dy / d * 180 * dt; const v = Math.hypot(c.vx, c.vy); if (v > 170) { c.vx *= 170 / v; c.vy *= 170 / v; } c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vx * dt / 22; }
    const wall = c.x < (STAGE10[0] + .5) * TS || c.x > (STAGE10[2] + .5) * TS || c.y > (STAGE10[3] + .8) * TS;
    if (c.t > 2.9 || wall || (c.z < 10 && Math.hypot(girl.x - c.x, girl.y - c.y) < 30)) { S10.candy.splice(i, 1); SFX.boom(); shake = 9; rings.push({ x: c.x, y: c.y, r: 72, t: 0, dur: .35, wave: true }); if (Math.hypot(girl.x - c.x, (girl.y - c.y) * 1.2) < 74) hurtGirl(1, c.x, c.y);
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; fshot(c.x, c.y - 10, Math.cos(a) * 190, Math.sin(a) * 190, { col: c.col, r: 4, life: 1.4 }); } for (let q = 0; q < 24; q++) sparks(c.x, c.y - 10, q % 2 ? c.col : '#ffffff', 1); } }
}
function drawCandy10(c) {
  const R = 22, y = c.y - R - c.z, warn = c.t > 2.2 && (c.t * 10 | 0) % 2;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(c.x, c.y, R * (1 - Math.min(.6, c.z / 500)), 7, 0, 0, 7); g.fill();
  if (c.z > 0) { g.strokeStyle = 'rgba(230,230,250,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(c.x, y - R); g.lineTo(c.x, y - 400); g.stroke(); }
  g.save(); g.translate(c.x, y); g.fillStyle = warn ? '#ffffff' : c.col; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); g.rotate(c.rot); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-R, k * 10 - 12); g.quadraticCurveTo(0, k * 10 + 6, R, k * 10 - 12); g.stroke(); } g.restore();
  for (const s2 of [-1, 1]) { g.fillStyle = c.col; g.beginPath(); g.moveTo(s2 * R, 0); g.lineTo(s2 * (R + 12), -9); g.lineTo(s2 * (R + 12), 9); g.closePath(); g.fill(); } // 包み紙のねじり
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-7, -8, 6, 4, -.5, 0, 7); g.fill(); g.restore();
}
// 砕けた大人形の残骸（舞台に残る）
function wreckUpdate10(dt) { for (const w of S10.wreck || []) { if (w.z > 0 || w.vz > 0) { w.vz -= 800 * dt; w.z += w.vz * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.rot += w.va * dt; if (w.z <= 0) { w.z = 0; w.vz = w.vz < -120 ? -w.vz * .3 : 0; w.vx *= .5; w.vy *= .5; w.va *= .4; } } else { w.vx *= .9; w.vy *= .9; } if (S10.tremble) { w.jx = (Math.random() - .5) * 3; } else w.jx = 0; } }
function drawWreck10(w) {
  g.save(); g.translate(w.x + (w.jx || 0), w.y - w.z); g.rotate(w.rot);
  if (w.type === 'shard') { g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(-w.sz, -w.sz * .4); g.lineTo(w.sz * .8, -w.sz * .6); g.lineTo(w.sz * .2, w.sz * .7); g.closePath(); g.fill(); g.strokeStyle = '#8a7a62'; g.lineWidth = 1; g.stroke(); }
  else if (w.type === 'tooth') { g.fillStyle = '#f4eee0'; g.fillRect(-2, -3, 4, 6); }
  else if (w.type === 'cloth') { g.fillStyle = '#7a1a2a'; g.fillRect(-w.sz, -w.sz * .6, w.sz * 2, w.sz * 1.2); g.fillStyle = '#d8ccb0'; g.beginPath(); g.moveTo(0, -w.sz * .5); g.lineTo(w.sz * .5, 0); g.lineTo(0, w.sz * .5); g.lineTo(-w.sz * .5, 0); g.closePath(); g.fill(); }
  else if (w.type === 'peg') { g.fillStyle = '#c8a050'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; g.fillRect(-1, -1, 2, 2); }
  else if (w.type === 'leg') { g.fillStyle = '#7a1a2a'; g.fillRect(-12, -40, 24, 80); g.fillStyle = '#2a1410'; g.fillRect(-14, 34, 28, 12); }
  else if (w.type === 'arm') { g.fillStyle = '#d8ccb0'; g.fillRect(-6, -50, 12, 100); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); }
  else if (w.type === 'hat') { g.fillStyle = '#2a4a7a'; g.beginPath(); g.moveTo(-18, 6); g.quadraticCurveTo(0, -30, 26, -16); g.lineTo(14, 8); g.closePath(); g.fill(); g.fillStyle = '#e0b040'; g.beginPath(); g.arc(26, -14, 5, 0, 7); g.fill(); }
  else if (w.type === 'skull' || w.type === 'skullOpen') { // 割れた大きな顔（逆さのまま床に）
    const open = w.type === 'skullOpen'; g.fillStyle = '#e4d8bc'; g.beginPath(); g.ellipse(0, 0, 40, 30, 0, open ? .3 : 0, open ? Math.PI - .3 : 7); g.fill();
    if (!open) { g.fillStyle = '#0c0608'; for (const ex of [-15, 15]) { g.beginPath(); g.ellipse(ex, 8, 9, 7, 0, 0, 7); g.fill(); } g.fillStyle = '#1a0a0c'; g.fillRect(-16, -14, 32, 6); }
    else { g.fillStyle = '#1a0a0c'; g.beginPath(); g.ellipse(0, 4, 32, 18, 0, 0, Math.PI); g.fill(); }
    g.strokeStyle = '#5a4a3a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-30, -6); g.lineTo(-10, 4); g.lineTo(-18, 18); g.moveTo(8, -24); g.lineTo(14, -6); g.lineTo(30, 6); g.stroke(); }
  g.restore();
}
// ひょろ長い道化：細い胴、長い手足（白黒の縞の脚・長い指の白手袋）、先の反ったとがり靴、細長い仮面、高いシルクハット
function drawPierrot10(n) {
  if (n.st === 'gone') return;
  const dead = n.hp <= 0 && n.st !== 'finale', em = n.st === 'emerge' ? Math.min(1, n.t / 1.6) : n.battered ? .55 + .45 * n.rise : 1, x = n.x, y = n.y, f = n.face, wob = dead ? 0 : Math.sin(time * 3) * 2;
  if (n.st === 'vanish' && n.t > .3 && n.t < .5) return;
  if (n.st === 'snap') { g.save(); g.translate((Math.random() - .5) * 6 * Math.min(1, n.t), 0); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 16, 5, 0, 0, 7); g.fill();
  flashDraw(() => {
    g.save(); g.translate(x, y); if (dead) { g.rotate(f * 1.45); g.translate(0, 12); } if (n.battered) { g.rotate(Math.sin(time * 3.3) * .16 * (1.2 - n.rise * .6) + Math.sin(time * 11) * .03); g.translate(Math.sin(time * 2.1) * 3, 0); } g.scale(f, 1);
    const H = em, bowK = n.bowing ? Math.min(1, n.bowing) : 0, hip = -46 * H, sh = -86 * H + bowK * 18, stride = n.st === 'walk' ? Math.sin(n.a * 7) * 9 : 0;
    const limb = (x0, y0, x1, y1, x2, y2, c1, c2, w) => { g.lineCap = 'round'; g.strokeStyle = c1; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = c2; g.lineWidth = w - 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(x1, y1, 2.5, 0, 7); g.fill(); };
    // 脚（縞の長靴下）と、先が反り返ったとがり靴
    for (const s2 of [-1, 1]) { const kx = s2 * 6 + stride * s2 * .5, fx = s2 * 9 + stride * s2; g.save(); g.lineCap = 'round';
      const segs = [[s2 * 4, hip, kx + s2 * 6, hip / 2], [kx + s2 * 6, hip / 2, fx, -3]]; for (const [ax, ay, bx, by] of segs) for (let k = 0; k < 6; k++) { g.strokeStyle = k % 2 ? '#1a1a22' : '#efe6d2'; g.lineWidth = 5; g.beginPath(); g.moveTo(ax + (bx - ax) * k / 6, ay + (by - ay) * k / 6); g.lineTo(ax + (bx - ax) * (k + 1) / 6, ay + (by - ay) * (k + 1) / 6); g.stroke(); }
      g.fillStyle = '#c8a050'; g.beginPath(); g.arc(kx + s2 * 6, hip / 2, 3, 0, 7); g.fill();
      g.fillStyle = '#7a1a2a'; g.beginPath(); g.moveTo(fx - 5, -4); g.quadraticCurveTo(fx + 14, -2, fx + 16, -12); g.quadraticCurveTo(fx + 12, 2, fx - 5, 2); g.closePath(); g.fill(); g.fillStyle = '#e0b040'; g.beginPath(); g.arc(fx + 16, -12, 2.5, 0, 7); g.fill(); g.restore(); }
    // 燕尾の上着と細い胴（黒と深紅の菱形）
    g.fillStyle = '#1a1a22'; g.beginPath(); g.moveTo(-9, sh + 6); g.lineTo(9, sh + 6); g.lineTo(11, hip + 4); g.lineTo(4, hip + 22 + Math.sin(time * 5) * 3); g.lineTo(0, hip + 6); g.lineTo(-4, hip + 22 + Math.sin(time * 5 + 1) * 3); g.lineTo(-11, hip + 4); g.closePath(); g.fill();
    g.fillStyle = '#9a1a3a'; for (let k = 0; k < 4; k++) { const cy = sh + 12 + k * 9; g.beginPath(); g.moveTo(0, cy - 4); g.lineTo(4, cy); g.lineTo(0, cy + 4); g.lineTo(-4, cy); g.closePath(); g.fill(); }
    for (let k = -3; k <= 3; k++) { g.fillStyle = k % 2 ? '#efe6d2' : '#cfc4aa'; g.beginPath(); g.ellipse(k * 3.5, sh + 4, 3.5, 4.5, 0, 0, 7); g.fill(); }
    // 長い腕と、指の長い白手袋（手品の手つき）
    for (const s2 of [-1, 1]) { const [hx0, hy0] = pierrotHand10(n, s2), hx = (hx0 - x) * f, hy = hy0 - y, ex = s2 * 14 + (hx - s2 * 8) * .45 + s2 * 8, ey = sh + (hy - sh) * .5 + 8;
      limb(s2 * 8, sh + 6, ex, ey, hx, hy, '#1a1a22', '#2a2a36', 5);
      g.fillStyle = '#f4f0e8'; g.beginPath(); g.arc(hx, hy, 4.5, 0, 7); g.fill(); g.strokeStyle = '#f4f0e8'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * .45 + Math.sin(time * 9 + k + s2) * .2; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a) * 9, hy + Math.sin(a) * 9); g.stroke(); }
      if (s2 > 0 && ['fan', 'spiral'].includes(n.st)) for (let k = 0; k < 4; k++) { g.save(); g.translate(hx, hy - 6); g.rotate(-.6 + k * .3); g.fillStyle = '#f4f0e8'; g.fillRect(-3, -12, 7, 10); g.fillStyle = '#c0203a'; g.fillRect(0, -9, 2, 2); g.restore(); } }
    // 糸を引く：手から天井へ
    if (n.st === 'string' && n.t < 1) { const [hx0, hy0] = pierrotHand10(n, 1); g.strokeStyle = 'rgba(240,240,255,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo((hx0 - x) * f, hy0 - y); g.lineTo((hx0 - x) * f + 4, -420); g.stroke(); }
    // 首と細長い仮面、高いシルクハット
    g.save(); g.translate(0, sh - 4 + wob * .3); g.rotate(dead ? 0 : Math.round(Math.sin(time * 2.2)) * .18 + (n.st === 'bow' ? .5 : 0) + bowK * .9);
    g.fillStyle = '#f4eee0'; g.beginPath(); g.moveTo(-7, -2); g.quadraticCurveTo(-8, -16, 0, -20); g.quadraticCurveTo(8, -16, 7, -2); g.quadraticCurveTo(3, 8, 0, 9); g.quadraticCurveTo(-3, 8, -7, -2); g.fill();
    g.fillStyle = '#0c0608'; g.beginPath(); g.ellipse(-3, -10, 2, 3, .3, 0, 7); g.ellipse(4, -10, 2, 3, -.3, 0, 7); g.fill(); g.fillStyle = dead ? '#3a1418' : '#ff3a5a'; g.fillRect(-3.5, -10, 1, 1); g.fillRect(3.5, -10, 1, 1);
    g.strokeStyle = '#2a2a4a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -6); g.lineTo(-3.5, 0); g.stroke();
    g.strokeStyle = '#9a2030'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-5, 1); g.quadraticCurveTo(0, 6 + (dead ? 0 : Math.sin(time * 14) * 1.5), 5, 1); g.stroke();
    if (!n.battered) { g.fillStyle = '#1a1a22'; g.fillRect(-9, -22, 18, 3); g.fillRect(-6, -42, 12, 21); g.fillStyle = '#9a1a3a'; g.fillRect(-6, -27, 12, 3); }
    else { g.strokeStyle = '#5a4a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -18); g.lineTo(-1, -10); g.lineTo(-4, -2); g.moveTo(5, -16); g.lineTo(2, -6); g.stroke(); g.fillStyle = '#1a0a0c'; g.beginPath(); g.moveTo(3, -20); g.lineTo(8, -14); g.lineTo(7, -20); g.closePath(); g.fill(); }
    g.restore();
    // 切れた糸
    g.strokeStyle = 'rgba(230,230,250,.55)'; g.lineWidth = 1; for (const [sx, sy, L] of [[-8, sh + 10, 28], [8, sh + 8, 34], [0, sh - 44, 30], [-6, hip / 2, 20], [6, hip / 2, 24]]) { const w2 = Math.sin(time * 4 + sx) * 6; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + w2, sy - L * .6, sx + w2 * 1.5 + 4, sy - L); g.stroke(); }
    g.restore();
  }, n.flash > 0);
  if (n.st === 'snap') { g.restore(); const k = Math.min(1, n.t / 2.6); g.fillStyle = `rgba(255,40,60,${.25 * k + .15 * Math.sin(time * 30)})`; g.beginPath(); g.arc(n.x, n.y - 92, 10 + k * 8, 0, 7); g.fill(); }
  if (n.st === 'bow' && !dead) stars(n.x, n.y - 120);
}
function closeBars10() { for (let x = STAGE10[0]; x <= STAGE10[2]; x++) MAP[BARS10][x] = 'B'; if (girl.y > BARS10 * TS - 4 && girl.y < (BARS10 + 1) * TS + 4) girl.y = BARS10 * TS - 6; dirty = true; SFX.gate(); shake = 6; }
function openBars10() { for (let x = STAGE10[0]; x <= STAGE10[2]; x++) if (MAP[BARS10][x] === 'B') MAP[BARS10][x] = '.'; dirty = true; }


// ================= 舞台照明（7面の燭台のような助け） =================
// 舞台の両脇の通路に照明が4つ。叩く・撃つ・爆発・E・鳥で点く。点いている照明は、ボスを照らす。
//   1つ点くごとに、ボス（大人形・その手・道化）へのダメージ +25%（4つで2倍）。3つ以上点いていると、道化は煙で消えられない。
//   点けた照明は20秒のあいだ消されない。ボスはときどきカードを投げて照明を割る（体力が半分を切ると早く）。
const SPOT10 = [[22, 6], [60, 6], [22, 13], [60, 13]], SPOT10G = 20;
const SP10 = { lit: {}, at: {}, cd: 18 };
const spotKey10 = i => 's' + i;
function spotLit10() { return SPOT10.filter((_, i) => SP10.lit[spotKey10(i)]).length; }
const spotGuard10 = i => SP10.lit[spotKey10(i)] && time - (SP10.at[spotKey10(i)] || -99) < SPOT10G;
function spotOn10(i) { const k = spotKey10(i); if (SP10.lit[k]) return; SP10.lit[k] = 1; SP10.at[k] = time; SFX.gate(); tone(300, 900, .4, 'triangle', .05); const [x, y] = SPOT10[i]; for (let q = 0; q < 16; q++) sparks(TC(x), y * TS + 6, '#fff3c0', 1); }
function spotOff10(i) { const k = spotKey10(i); if (!SP10.lit[k] || spotGuard10(i)) return; delete SP10.lit[k]; SFX.clank(); tone(500, 120, .3, 'square', .04); const [x, y] = SPOT10[i]; for (let q = 0; q < 14; q++) sparks(TC(x), y * TS + 6, q % 2 ? '#cfd6e6' : '#fff3c0', 1); }
function spotReset10() { SP10.lit = {}; SP10.at = {}; SP10.cd = 18; }
const spotBoss10 = () => enemies.find(e => (e.kind === 'pierrot' || e.kind === 'marionette') && e.hp > 0 && e.st !== 'gone' && e.st !== 'crash');
// ダメージを上げる
for (const k of ['marionette', 'mhand', 'pierrot']) { const F = FOES[k]; if (!F) continue; const o = F.armor; F.armor = function (n, ...a) { const r = o ? o.call(this, n, ...a) : { mul: 1, armored: false }; if (!r || r.mul <= 0) return r; const c = spotLit10(); return { mul: r.mul * (1 + .25 * c), armored: r.armored && c < 2 }; }; }
function spotUpdate10(dt) {
  if (mode !== 'play') return;
  // 点ける：叩く・撃つ
  SPOT10.forEach(([x, y], i) => { if (SP10.lit[spotKey10(i)]) return; const X = TC(x), Y = y * TS + 8;
    if (girl.atk > .03 && Math.hypot(girl.x - X, girl.y - 16 - Y) < 56) return spotOn10(i);
    for (const b of bolts) if (Math.hypot(b.x - X, b.y - Y) < 18) return spotOn10(i);
    if (typeof beams !== 'undefined') for (const b of beams) if (segD(X, Y, b.x0, b.y0, b.x1, b.y1) < 12) return spotOn10(i); });
  // ボスが照明を割る
  const B = spotBoss10(); if (!B || !SK.bossOn || SK.bossDead || B.st === 'wake' || B.st === 'emerge' || B.st === 'snap') return;
  SP10.cd -= dt; if (SP10.cd > 0) return;
  SP10.cd = B.hp < B.maxHp * .5 ? 13 : 18;
  const can = SPOT10.map((_, i) => i).filter(i => SP10.lit[spotKey10(i)] && !spotGuard10(i)); if (!can.length) return;
  const i = can[Math.random() * can.length | 0], [x, y] = SPOT10[i], sx = B.x, sy = B.kind === 'pierrot' ? B.y - 40 : HEADY10, tx = TC(x), ty = y * TS + 8, T = .8;
  rings.push({ x: tx, y: ty + 10, r: 26, t: 0, dur: T, warn: true });
  fshot(sx, sy, (tx - sx) / T, (ty - sy) / T, { col: '#ff6a8a', r: 5, life: T, card: 1 }); later(T, () => spotOff10(i));
}
function spotObjs10(objs) {
  const B = spotBoss10();
  SPOT10.forEach(([x, y], i) => { const X = TC(x), Y = y * TS, on = !!SP10.lit[spotKey10(i)], gd = spotGuard10(i);
    objs.push({ y: Y + 30, d: () => {
      // 光の帯：照明からボスへ
      if (on && B && SK.bossOn) { const bx = B.x, by = B.kind === 'pierrot' ? B.y - 30 : HEADY10 + 10, a = Math.atan2(by - (Y + 8), bx - X), L = Math.hypot(bx - X, by - (Y + 8)); g.save(); g.translate(X, Y + 8); g.rotate(a); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, `rgba(255,243,192,${gd ? .38 : .26})`); gr.addColorStop(1, 'rgba(255,243,192,.03)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -4); g.lineTo(L, -34); g.lineTo(L, 34); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore(); }
      // 台と灯具
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(X, Y + 28, 10, 3, 0, 0, 7); g.fill();
      g.fillStyle = '#3a3440'; g.fillRect(X - 1, Y + 12, 3, 16); g.fillRect(X - 7, Y + 26, 15, 3);
      const face = x < 40 ? 1 : -1; g.fillStyle = '#5a5466'; g.fillRect(X - 7, Y + 2, 14, 11); g.fillStyle = on ? (gd ? '#fffbe0' : '#fff3c0') : '#2a2630'; g.fillRect(face > 0 ? X + 5 : X - 8, Y + 3, 3, 9);
      if (on && gd) { const k = (SPOT10G - (time - SP10.at[spotKey10(i)])) / SPOT10G; g.fillStyle = '#ffd27a'; g.fillRect(X - 8, Y - 3, 16 * k, 2); }
      if (!on) { const a = .2 + .25 * Math.max(0, 1 - Math.hypot(girl.x - X, girl.y - Y) / 180) * (.5 + .5 * Math.sin(time * 5)); g.fillStyle = `rgba(255,243,192,${a})`; g.fillRect(X - 8, Y + 1, 16, 13); } } }); });
}
function spotLights10(L) { SPOT10.forEach(([x, y], i) => { if (SP10.lit[spotKey10(i)]) L.push({ x: TC(x), y: y * TS + 8, r: spotGuard10(i) ? 120 : 96 }); }); const B = spotBoss10(); if (B && SK.bossOn && spotLit10()) L.push({ x: B.x, y: B.kind === 'pierrot' ? B.y - 30 : HEADY10, r: 50 + 18 * spotLit10() }); }

defineStage(10, {
  build: build10, start: [10, 35], cp: [4.5, 30.6], benches: [[3, 29, 4.5, 30.6]],
  loot: { '19,39': 'goldgear', '59,41': 'card' },
  spawn(E) { E(makeDoll, [[12, 33], [16, 37]]); },
  boss: { make: makeMarionette, at: [42, 6] }, arena: [23, 4, 59, 14], needMid: false, needKey: true, stairs: [41, 5],
  onBoss() { HOOK.shotThru = c => c === 'y' || c === 'B'; closeBars10(); HOOK.camY = ty => SK.bossOn && !SK.bossDead ? Math.min(ty, 2.6 * TS) : ty; },
  onRespawn() { spotReset10(); openBars10(); S10.candy.length = 0; S10.wreck = null; S10.tremble = 0; if (!SK.bossDead) { fillM(MAP, BODY10[0], BODY10[1], BODY10[2], BODY10[3], 'y'); dirty = true; } },
  interact(L) { SPOT10.forEach(([x, y], i) => { if (!SP10.lit[spotKey10(i)] && Math.hypot(girl.x - TC(x), girl.y - (y + 1) * TS) < 44) L.push({ p: [TC(x), (y + 1) * TS], act: () => spotOn10(i) }); }); },
  birdTargets: () => SPOT10.map(([x, y], i) => ({ x: TC(x), y: y * TS + 8, i })).filter(o => !SP10.lit[spotKey10(o.i)]).map(o => ({ x: o.x, y: o.y, act: () => spotOn10(o.i) })),
  explode(x, y, R) { SPOT10.forEach(([sx, sy], i) => { if (Math.hypot(TC(sx) - x, sy * TS + 8 - y) < R + 20) spotOn10(i); }); },
  onStart() { spotReset10(); HOOK.shotThru = c => c === 'y' || c === 'B'; },
  lantern: () => { const b = bossOf(); if (b && b.st === 'wake') return b.t < 3.4 ? 46 : 60; return b && SK.bossOn && b.hp > 0 && b.hp < b.maxHp * .3 ? 64 : 84; }, tint: 'rgba(60,20,30,.14)',
  solid: s10solid, sight: s10sight, tile: s10tile,
  objs(objs) { stageDecor(objs); spotObjs10(objs); for (const w of S10.wreck || []) objs.push({ y: w.y, d: () => drawWreck10(w) }); for (const c of S10.candy) objs.push({ y: c.y + 2, d: () => drawCandy10(c) }); if (S10.keyFly && S10.keyFly.t > 0) { const k = S10.keyFly; objs.push({ y: k.y, d: () => { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(k.x, k.y, 8, 3, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,226,154,${.3 + .2 * Math.sin(time * 10)})`; g.beginPath(); g.arc(k.x, k.y - 12 - k.z, 14, 0, 7); g.fill(); glyph(g, 'ckey', k.x - 16, k.y - 28 - k.z, 2); if (Math.random() < .5) sparks(k.x, k.y - 12 - k.z, '#ffd27a', 1); } }); } },
  update(dt) { spotUpdate10(dt); finale10(dt); wreckUpdate10(dt); if (mode === 'play') candyUpdate10(dt); for (const n of enemies) if (n.kind === 'marionette' && n.st === 'crash') { n.crash = Math.min(1, Math.max(0, (n.t - .8) / .4) ** 2); }
    if (SK.bossDead) { S10.fall = Math.min(3, S10.fall + dt); if (S10.fall > 1.4 && at(BODY10[0], BODY10[1]) === 'y') { fillM(MAP, BODY10[0], BODY10[1], BODY10[2], BODY10[3], 'S'); dirty = true; SFX.slam(); shake = 10; } } },
  lights(L) { spotLights10(L); const b = enemies.find(e => e.kind === 'pierrot' && e.st !== 'gone') || bossOf(); const early = b && b.st === 'wake' && b.t < 3; if (b && SK.bossOn && !early) { L.push({ x: b.x, y: b.kind === 'pierrot' ? b.y - 40 : HEADY10, r: b.st === 'wake' ? 120 + Math.min(1, (b.t - 3) / .4) * 60 : 170 }); for (const e of hands10(b)) if (e.hp > 0) L.push({ x: e.x, y: e.y - e.h, r: 80 }); } if (!early) for (const x of [30, 52]) L.push({ x: TC(x), y: 8 * TS, r: 110 }); },
  glow(G) { const b = bossOf(); if (b && SK.bossOn && b.hp > 0) G.push({ x: b.x, y: b.kind === 'pierrot' ? b.y - 40 : HEADY10, r: 120, c: 'rgba(255,120,130,.12)' }); },
});
