// 夜明けの城 — ステージ5「鉱石の坑道」
// 暗い鉱山。灯りは少女のランタンと、光る鉱石だけ。
// 仕掛け：トロッコの線路（レバーで分かれ道を切り替え、トロッコをぶつけて岩の壁を崩す）、天井からの落石。
// 中ボス：大モグラ掘削機（潜って足元から飛び出す）。ボス：大掘削車「岩喰い」（正面のドリルは硬い。背中の排気口が弱点）。
'use strict';
const S5 = { sw: false, broken: false, carts: [], rocks: [], rockT: 2, leverCd: 0, cp: [4.5, 38.6], bossOn: false, bossDead: false, deadT: 0, stairs: false, crystals: [] };
const T5 = v => (v + .5) * TS;
// 線路：ひと回りの輪（時計回り）と、北への分かれ道
const LOOP = [[20, 33], [56, 33], [56, 43], [20, 43]].map(([x, y]) => [T5(x), T5(y)]);
const LOOP_SEG = LOOP.map((p, i) => { const q = LOOP[(i + 1) % 4]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
const LOOP_LEN = LOOP_SEG.reduce((a, b) => a + b, 0), JUNC = LOOP_SEG[0], SPUR_LEN = 11 * TS;
function loopPos(d) { d = ((d % LOOP_LEN) + LOOP_LEN) % LOOP_LEN; for (let i = 0; i < 4; i++) { if (d <= LOOP_SEG[i]) { const p = LOOP[i], q = LOOP[(i + 1) % 4], k = d / LOOP_SEG[i]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, Math.atan2(q[1] - p[1], q[0] - p[0])]; } d -= LOOP_SEG[i]; } return LOOP[0]; }
const cartPos = c => c.spur ? [T5(56), T5(33) - c.d, -Math.PI / 2] : loopPos(c.d);

function buildStage5() {
  const W = 78, H = 50, m = Array.from({ length: H }, () => Array(W).fill('#'));
  const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y][x] = c; };
  // 入口の部屋（上の工房から降りてきた）
  fill(2, 36, 14, 36, 'w'); fill(2, 37, 14, 46, '.'); m[37][3] = 'W'; m[36][6] = m[36][11] = 'T'; fill(15, 40, 15, 44, '.');
  // 線路の大広間
  fill(16, 29, 60, 29, 'w'); fill(16, 30, 60, 46, '.');
  for (let x = 20; x <= 56; x++) m[33][x] = m[43][x] = '='; for (let y = 33; y <= 43; y++) m[y][20] = m[y][56] = '=';
  m[38][38] = '!'; for (const x of [24, 36, 48]) m[29][x] = 'T';
  // 北への分かれ道と、崩せる岩の壁
  fill(54, 19, 58, 29, '.'); for (let y = 22; y <= 32; y++) m[y][56] = '='; fill(54, 21, 58, 21, 'R'); m[29][54] = m[29][58] = 'w';
  // 脇の小部屋（大広間の北西）
  fill(16, 19, 26, 19, 'w'); fill(16, 20, 26, 28, '.'); fill(21, 29, 22, 29, '.'); m[19][21] = 'T';
  // 光る鉱石の洞窟（落石あり・中ボス）
  fill(40, 1, 75, 1, 'w'); fill(40, 2, 75, 18, '.');
  for (const [x, y] of [[44, 4], [47, 14], [52, 7], [58, 15], [63, 3], [67, 12], [72, 6], [70, 16], [49, 10], [61, 9]]) m[y][x] = 'Y';
  for (const [x, y] of [[46, 9], [55, 12], [66, 6], [71, 11]]) m[y][x] = 'P';
  fill(39, 6, 39, 10, 'Z');
  // 控えの間（作業台）
  fill(33, 4, 38, 4, 'w'); fill(33, 5, 38, 11, '.'); m[5][34] = 'W'; m[4][37] = 'T'; fill(32, 7, 32, 9, '.');
  // 大掘削車の間
  // 大掘削車の間：脇の小部屋（y20〜28）とは壁で分ける。入れるのは控えの間からだけ
  fill(3, 1, 31, 1, 'w'); fill(3, 2, 31, 17, '.'); for (const x of [8, 16, 24]) m[1][x] = 'T';
  for (const [x, y] of [[9, 7], [22, 7], [9, 14], [22, 14], [15, 13]]) m[y][x] = 'P';
  for (const [x, y] of [[4, 3], [30, 16], [5, 16]]) m[y][x] = 'Y';
  // 小道具と宝箱
  for (const [x, y] of [[13, 38], [3, 45], [30, 31], [44, 45], [59, 31], [17, 27], [25, 21], [42, 3], [74, 17], [36, 11], [55, 20]]) m[y][x] = 'o';
  for (const [x, y] of [[12, 45], [17, 21], [25, 27], [59, 45], [74, 3], [41, 17], [37, 10]]) m[y][x] = 'c';
  for (const [x, y] of [[4, 40], [33, 45], [52, 31], [60, 36], [26, 24]]) m[y][x] = 'k';
  return m;
}

// ---- 地形 ----
const s5solid = c => c === '=' || c === 'U' ? false : c === 'R' || c === 'Y' || c === '!' ? true : undefined;
const s5sight = c => c === '=' || c === 'Y' || c === '!' ? false : c === 'R' ? true : undefined;
function floor5(gg, x, y) { const i = ATLAS.tiles['floor' + (x * 5 + y * 11) % 6]; gg.drawImage(IMG.tiles, (i % 8) * TS, (i / 8 | 0) * TS, TS, TS, x * TS, y * TS, TS, TS); gg.fillStyle = 'rgba(90,55,25,.42)'; gg.fillRect(x * TS, y * TS, TS, TS); gg.fillStyle = 'rgba(40,25,12,.5)'; if ((x * 7 + y * 3) % 5 === 0) gg.fillRect(x * TS + (x * 13 % 24), y * TS + (y * 7 % 24), 4, 3); }
function s5tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === '=') { // 線路：枕木とレール
    floor5(gg, x, y); const h = '=!'.includes(at(x - 1, y)) || '=!'.includes(at(x + 1, y)), v = at(x, y - 1) === '=' || at(x, y + 1) === '=';
    gg.fillStyle = '#4a3020'; if (h) for (let k = 0; k < 4; k++) gg.fillRect(X + 2 + k * 8, Y + 8, 4, 16); if (v) for (let k = 0; k < 4; k++) gg.fillRect(X + 8, Y + 2 + k * 8, 16, 4);
    gg.fillStyle = '#8a94a8'; if (h) { gg.fillRect(X, Y + 10, TS, 2); gg.fillRect(X, Y + 20, TS, 2); } if (v) { gg.fillRect(X + 10, Y, 2, TS); gg.fillRect(X + 20, Y, 2, TS); }
    return true;
  }
  if (c === 'R') { // 崩せる岩の壁（ひびが入っている）
    floor5(gg, x, y); for (const [ox, oy, r] of [[9, 20, 10], [22, 18, 11], [15, 9, 9], [26, 6, 6]]) { gg.fillStyle = '#5a4a3a'; gg.beginPath(); gg.arc(X + ox, Y + oy, r, 0, 7); gg.fill(); gg.fillStyle = '#7a6650'; gg.beginPath(); gg.arc(X + ox - 2, Y + oy - 3, r * .5, 0, 7); gg.fill(); }
    gg.strokeStyle = '#2a1e14'; gg.lineWidth = 1; gg.beginPath(); gg.moveTo(X + 6, Y + 4); gg.lineTo(X + 14, Y + 16); gg.lineTo(X + 10, Y + 28); gg.moveTo(X + 22, Y + 8); gg.lineTo(X + 18, Y + 22); gg.stroke(); return true;
  }
  if (c === 'Y') { floor5(gg, x, y); return true; } // 鉱石の結晶は objs で描く（光るので）
  if (c === '!') { floor5(gg, x, y); return true; }
  if (c === 'U') { floor5(gg, x, y); for (let k = 0; k < 5; k++) { gg.fillStyle = k % 2 ? '#3a2e28' : '#5a4a3e'; gg.fillRect(X + 2, Y + 2 + k * 6, 28, 6); } return true; }
  return false;
}
function crystal(x, y, s = 1) {
  const X = T5(x), Y = (y + 1) * TS - 2, p = .75 + .25 * Math.sin(time * 2 + x * 1.7);
  for (const [ox, h, w] of [[-8, 18, 6], [0, 28, 8], [8, 16, 6], [-3, 12, 5]]) { g.fillStyle = `rgba(120,230,255,${.75 * p})`; g.beginPath(); g.moveTo(X + ox - w, Y); g.lineTo(X + ox, Y - h * s); g.lineTo(X + ox + w, Y); g.closePath(); g.fill(); g.fillStyle = 'rgba(230,252,255,.8)'; g.fillRect(X + ox - 1, Y - h * s + 4, 2, h * s * .4); }
}
function drawCart(c) {
  const [x, y, a] = cartPos(c), hor = Math.abs(Math.cos(a)) > .5, w = hor ? 30 : 22, h = hor ? 18 : 24;
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y + 8, w * .6, 5, 0, 0, 7); g.fill();
  g.fillStyle = '#2a2a30'; for (const [ox, oy] of hor ? [[-10, 6], [10, 6]] : [[-8, 9], [8, 9]]) { g.beginPath(); g.arc(x + ox, y + oy, 4, 0, 7); g.fill(); }
  g.fillStyle = '#6a4a30'; g.fillRect(x - w / 2, y - h + 4, w, h - 2); g.fillStyle = '#8a6a44'; g.fillRect(x - w / 2, y - h + 4, w, 3); g.fillStyle = '#3a2a1a'; g.fillRect(x - w / 2 + 3, y - h + 8, w - 6, 2);
  g.fillStyle = '#5a5a66'; for (const [ox, r] of [[-6, 5], [3, 6], [8, 4]]) { g.beginPath(); g.arc(x + ox * (w / 30), y - h + 4, r, Math.PI, 0); g.fill(); } g.fillStyle = '#7fe6ff'; g.fillRect(x - 2, y - h + 1, 3, 3);
  g.fillStyle = '#ffd166'; g.fillRect(x + Math.cos(a) * w * .45 - 2, y - 6 + Math.sin(a) * h * .3, 4, 3);
}
function s5objs(objs) {
  for (const [x, y] of S5.crystals) objs.push({ y: (y + 1) * TS, d: () => crystal(x, y) });
  for (const c of S5.carts) { const [, y] = cartPos(c); objs.push({ y: y + 10, d: () => drawCart(c) }); }
  // レバー：倒れている向きで、分かれ道の向きがわかる
  objs.push({ y: 38 * TS + 28, d: () => { const X = T5(38), Y = 38 * TS + 26, on = S5.sw && !S5.broken; g.fillStyle = '#2a2430'; g.fillRect(X - 10, Y - 6, 20, 10); g.strokeStyle = '#a8752e'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, Y - 4); g.lineTo(X + (on ? -9 : 9), Y - 22); g.stroke(); g.fillStyle = on ? '#9fe08a' : '#c0392b'; g.fillRect(X + (on ? -12 : 6), Y - 26, 6, 6); } });
  // 分かれ道の標識：線路が曲がる向きに矢印
  objs.push({ y: 33 * TS + 30, d: () => { const X = T5(57) + 6, Y = T5(33) - 4, on = S5.sw && !S5.broken; g.fillStyle = '#3a2a1a'; g.fillRect(X - 1, Y - 18, 3, 22); g.fillStyle = '#efe6d2'; g.fillRect(X - 8, Y - 30, 17, 13); g.fillStyle = on ? '#2a7a3a' : '#7a2a2a'; g.save(); g.translate(X, Y - 23); g.rotate(on ? -Math.PI / 2 : Math.PI / 2); g.beginPath(); g.moveTo(5, 0); g.lineTo(-3, -4); g.lineTo(-3, 4); g.closePath(); g.fill(); g.fillRect(-6, -1, 4, 2); g.restore(); } });
  // 落石：影が濃くなってから落ちる
  for (const r of S5.rocks) objs.push({ y: r.y + 2, d: () => {
    const k = Math.min(1, r.t / r.warn);
    if (r.t < r.warn) { g.fillStyle = `rgba(0,0,0,${.15 + .4 * k})`; g.beginPath(); g.ellipse(r.x, r.y, 6 + 12 * k, 3 + 5 * k, 0, 0, 7); g.fill(); const fy = r.y - 200 * (1 - k); g.fillStyle = '#6a5a48'; g.beginPath(); g.arc(r.x, fy - 10, 8, 0, 7); g.fill(); }
    else { g.fillStyle = '#5a4a3a'; for (const [ox, oy] of [[-6, 0], [5, 1], [0, -4]]) { g.beginPath(); g.arc(r.x + ox, r.y + oy, 4, 0, 7); g.fill(); } }
  } });
}
function toggleSwitch() { if (S5.leverCd > 0 || S5.broken) { if (S5.broken) SFX.clank(); return; } S5.leverCd = .8; S5.sw = !S5.sw; SFX.lever(); setTimeout(() => SFX.gate(), 150); }

// ================= 雑魚：掘削モグラ機・ツルハシ人形 =================
window.makeMole = (x, y) => mk('mole', x, y, 16);
window.makePickman = (x, y) => mk('pickman', x, y, 22, { thr: 2 });
Object.assign(FOES, {
  // 地面に潜って近づき、足元から飛び出す。潜っている間は攻撃が効かない
  mole: {
    kb: 70, fade: 1, hit: n => n.st === 'under' || n.st === 'rise' ? { x: n.x, y: n.y - 4, r: 9 } : { x: n.x, y: n.y - 12, r: 11 },
    armor: n => n.st === 'under' || n.st === 'rise' ? { mul: 0, armored: true } : { mul: 1, armored: false },
    update(n, dt, dx, dy, d) {
      if (n.hp <= 0) return; n.face = dx >= 0 ? 1 : -1; n.cd -= dt;
      if (n.st === 'idle') { if (seesGirl(n, 200)) { n.st = 'under'; n.t = 0; } return; }
      if (n.st === 'under') { move(n, dx / d * 75 * dt, dy / d * 75 * dt, 6); if (Math.random() < dt * 10) sparks(n.x + (Math.random() - .5) * 10, n.y, '#8a6a4a', 1); if (d < 24 || n.t > 4) { n.st = 'rise'; n.t = 0; rings.push({ x: n.x, y: n.y, r: 24, t: 0, dur: .6, warn: true }); } }
      else if (n.st === 'rise') { if (n.t > .6) { n.st = 'up'; n.t = 0; SFX.thunk(); for (let k = 0; k < 10; k++) sparks(n.x, n.y - 4, '#8a6a4a', 1); if (d < 26) hurtGirl(1, n.x, n.y); } }
      else if (n.st === 'up') { if (d < 18 && n.cd <= 0) { hurtGirl(1, n.x, n.y); n.cd = 1; } if (n.t > 1.8) { n.st = 'under'; n.t = 0; } }
    },
    draw(n) {
      const x = n.x, y = n.y, dead = n.hp <= 0;
      if (!dead && (n.st === 'under' || n.st === 'rise' || n.st === 'idle')) { const sh = n.st === 'rise' ? Math.sin(time * 60) * 1.5 : 0; g.fillStyle = '#4a3828'; g.beginPath(); g.ellipse(x + sh, y - 2, 11, 5, 0, Math.PI, 0); g.fill(); g.fillStyle = '#6a5038'; for (let k = 0; k < 4; k++) g.fillRect(x - 8 + k * 5 + sh, y - 5 - (k % 2) * 2, 3, 2); if (n.st === 'idle') { g.fillStyle = '#b8c0d0'; g.fillRect(x - 1, y - 9, 2, 4); } return; }
      shadow(x, y, 10);
      flashDraw(() => {
        if (dead) { g.fillStyle = '#4a3a2e'; g.fillRect(x - 10, y - 5, 20, 5); return; }
        g.fillStyle = '#5a4636'; g.beginPath(); g.ellipse(x, y - 9, 11, 8, 0, 0, 7); g.fill(); g.fillStyle = '#7a604a'; g.beginPath(); g.ellipse(x - n.face * 2, y - 12, 6, 4, 0, 0, 7); g.fill();
        g.fillStyle = '#b8c0d0'; g.beginPath(); g.moveTo(x + n.face * 9, y - 13); g.lineTo(x + n.face * 20, y - 9); g.lineTo(x + n.face * 9, y - 5); g.closePath(); g.fill(); g.fillStyle = '#6a7080'; for (let k = 0; k < 3; k++) g.fillRect(x + n.face * (11 + k * 3) - 1, y - 10 + ((time * 30 + k) | 0) % 3, 2, 1);
        g.fillStyle = '#ff5a4a'; g.fillRect(x + n.face * 5 - 1, y - 14, 2, 2);
      }, n.flash > 0);
    },
    defeat(n) { SFX.squeak && SFX.squeak(); n.st = 'dead'; lootMats(n, 5, 14); cardDrop(n, .06); },
  },
  // ツルハシを振りかぶってから振り下ろす。離れていると投げてくる
  pickman: {
    kb: 50, fade: 1, hit: n => ({ x: n.x, y: n.y - 24, r: 11 }),
    update(n, dt, dx, dy, d) {
      if (n.hp <= 0) return; n.thr -= dt;
      if (n.st === 'idle') { if (seesGirl(n, 220)) n.st = 'walk'; return; }
      if (n.st === 'walk') { n.face = dx >= 0 ? 1 : -1; if (d > 36) move(n, dx / d * 44 * dt, dy / d * 44 * dt, 7); n.cd -= dt;
        if (d < 46 && n.cd <= 0) { n.st = 'wind'; n.t = 0; SFX.hiss && SFX.hiss(); }
        else if (d > 90 && d < 230 && n.thr <= 0 && los(n.x, n.y - 24, girl.x, girl.y - 16)) { n.st = 'throw'; n.t = 0; } }
      else if (n.st === 'wind') { if (n.t > .55) { SFX.swing(); for (let k = 0; k < 6; k++) sparks(n.x + n.face * 26, n.y - 6, '#cfd6e6', 1); if (d < 50 && dx * n.face > -10) hurtGirl(1, n.x, n.y); n.st = 'rest'; n.t = 0; n.cd = 1.4; } }
      else if (n.st === 'throw') { if (n.t > .45) { const a = Math.atan2(girl.y - 16 - (n.y - 30), girl.x - n.x); fshot(n.x, n.y - 30, Math.cos(a) * 170, Math.sin(a) * 170, { col: '#b8c0d0', r: 6 }); SFX.swing(); n.st = 'walk'; n.thr = 3.2; } }
      else if (n.st === 'rest') { if (n.t > .8) n.st = 'walk'; }
    },
    draw(n) {
      const x = n.x, y = n.y, dead = n.hp <= 0, f = n.face, wind = n.st === 'wind', pr = wind && (n.t * 12 | 0) % 2; shadow(x, y, 10);
      flashDraw(() => {
        if (dead) { g.fillStyle = '#5a4430'; g.fillRect(x - 12, y - 6, 24, 6); g.fillStyle = '#b8c0d0'; g.fillRect(x + 4, y - 9, 10, 2); return; }
        const st = n.st === 'walk' ? Math.sin(n.t * 9) * 2 : 0;
        g.fillStyle = '#3a2a1e'; g.fillRect(x - 6 + st, y - 12, 5, 12); g.fillRect(x + 1 - st, y - 12, 5, 12);
        g.fillStyle = pr ? '#ffffff' : '#7a5a3a'; g.fillRect(x - 9, y - 32, 18, 21); g.fillStyle = '#5a4028'; g.fillRect(x - 9, y - 20, 18, 3);
        g.fillStyle = '#c8a878'; g.fillRect(x - 6, y - 42, 12, 11); g.fillStyle = '#c8962e'; g.fillRect(x - 8, y - 46, 16, 5); g.fillStyle = '#ffe29a'; g.fillRect(x + f * 3 - 2, y - 46, 4, 3); g.fillStyle = '#2a1a10'; g.fillRect(x + f * 2, y - 37, 2, 2);
        // ツルハシ：振りかぶると頭の上、振り下ろすと前
        g.save(); g.translate(x + f * 8, y - 28); g.rotate(f * (wind ? -2.2 + Math.min(1, n.t / .55) * .4 : n.st === 'rest' ? .6 : -.3)); g.fillStyle = '#7c5232'; g.fillRect(-1, -20, 3, 22); g.fillStyle = '#b8c0d0'; g.beginPath(); g.moveTo(-10, -18); g.quadraticCurveTo(0, -24, 12, -18); g.lineTo(0, -20); g.closePath(); g.fill(); g.restore();
      }, n.flash > 0);
    },
    defeat(n) { SFX.boom(); n.st = 'dead'; lootMats(n, 6, 16); cardDrop(n, .08); },
  },
});

// ================= 中ボス：大モグラ掘削機 =================
window.makeDrillmole = (x, y) => mk('drillmole', x, y, 4000, { st: 'sleep', dd: [1, 0] });
FOES.drillmole = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [10, ['mole', 'mole']], [7, ['mole', 'pickman']]] },
  hit: n => n.st === 'under' || n.st === 'emerge' ? { x: n.x, y: n.y - 6, r: 14 } : { x: n.x, y: n.y - 20, r: 22 },
  armor: n => n.st === 'under' || n.st === 'emerge' || n.st === 'digdown' ? { mul: 0, armored: true } : n.st === 'stuck' ? { mul: 1.8, armored: false } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1) { n.st = 'walk'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3;
    if (n.st !== 'under' && n.st !== 'dash') n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'walk') { if (d > 70) move(n, dx / d * 55 * dt, dy / d * 55 * dt, 14); n.cd -= dt;
      if (n.cd <= 0) { const r = Math.random(); n.t = 0; n.did = 0;
        if (r < .4) { n.st = 'digdown'; SFX.thunk(); } else if (r < .72) { n.st = 'dprep'; n.dd = [dx / d, dy / d]; SFX.alert(); } else n.st = 'rocks'; } }
    else if (n.st === 'digdown') { if (Math.random() < dt * 20) sparks(n.x, n.y - 4, '#8a6a4a', 1); if (n.t > .5) { n.st = 'under'; n.t = 0; } }
    else if (n.st === 'under') { move(n, dx / (d || 1) * 165 * dt, dy / (d || 1) * 165 * dt, 12); if (Math.random() < dt * 18) sparks(n.x + (Math.random() - .5) * 20, n.y, '#8a6a4a', 1); if (n.t > 1.5 || d < 10) { n.st = 'emerge'; n.t = 0; rings.push({ x: n.x, y: n.y, r: 46, t: 0, dur: .7, warn: true }); } }
    else if (n.st === 'emerge') { if (n.t > .7) { shake = 7; SFX.slam(); rings.push({ x: n.x, y: n.y, r: 46, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .7) < 46) hurtGirl(2, n.x, n.y); const N = p >= 3 ? 14 : 8; for (let k = 0; k < N; k++) { const a = k / N * 6.28; fshot(n.x, n.y - 16, Math.cos(a) * 160, Math.sin(a) * 160, { col: '#8a6a4a', r: 5 }); } n.st = 'up'; n.t = 0; } }
    else if (n.st === 'up') { if (n.t > .9) { n.st = 'walk'; n.cd = 1.2; } }
    else if (n.st === 'dprep') { if (n.t < .45) n.dd = [dx / d, dy / d]; n.face = n.dd[0] >= 0 ? 1 : -1; if (n.t > .8) { n.st = 'dash'; n.t = 0; SFX.stomp(); } }
    else if (n.st === 'dash') { const hit = move(n, n.dd[0] * 300 * dt, n.dd[1] * 300 * dt, 16); if (d < 28) hurtGirl(1, n.x, n.y); sparks(n.x, n.y - 8, '#ffd27a', 1); if (hit) { n.st = 'stuck'; n.t = 0; SFX.slam(); shake = 8; const pts = []; for (let k = 0; k < 2 + p; k++) pts.push([girl.x + (Math.random() - .5) * 140, girl.y + (Math.random() - .5) * 90]); eruptAt(pts, 32, .9, 1, '#a08060'); } else if (n.t > .9) { n.st = 'walk'; n.cd = 1; } }
    else if (n.st === 'stuck') { if (n.t > 1.6) { n.st = 'walk'; n.cd = .8; } }
    else if (n.st === 'rocks') { if (!n.did) { n.did = 1; SFX.slam(); shake = 4; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 2 + p * 2; k++) { const a = Math.random() * 6.28, rr = 40 + Math.random() * 80; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 34, .9, 1, '#a08060'); } if (n.t > 1.1) { n.st = 'walk'; n.cd = 1.2; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, f = n.face;
    if (n.st === 'dprep') { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * Math.min(1, n.t / .6)})`; g.lineWidth = 12; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + n.dd[0] * 230, y - 8 + n.dd[1] * 230); g.stroke(); }
    if (!dead && (n.st === 'under' || n.st === 'emerge')) { const sh = n.st === 'emerge' ? Math.sin(time * 60) * 2 : 0; g.fillStyle = '#4a3828'; g.beginPath(); g.ellipse(x + sh, y - 3, 24, 10, 0, Math.PI, 0); g.fill(); g.fillStyle = '#6a5038'; for (let k = 0; k < 7; k++) g.fillRect(x - 18 + k * 6 + sh, y - 8 - (k % 2) * 3, 4, 3); return; }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 26, 8, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#3a2e24'; g.fillRect(x - 24, y - 10, 48, 10); g.fillStyle = '#8a94a8'; g.fillRect(x + 10, y - 14, 16, 6); return; }
      const low = n.st === 'digdown' ? Math.min(1, n.t / .5) * 16 : 0;
      g.save(); g.beginPath(); g.rect(x - 60, y - 70, 120, 70 - low * .2); g.clip();
      g.fillStyle = '#2a2a30'; g.fillRect(x - 24, y - 12 + low, 48, 10);
      g.fillStyle = n.st === 'dprep' && (n.t * 12 | 0) % 2 ? '#ffffff' : '#6a4e38'; g.beginPath(); g.ellipse(x, y - 24 + low, 24, 16, 0, 0, 7); g.fill();
      g.fillStyle = '#8a6a4a'; g.beginPath(); g.ellipse(x - f * 4, y - 30 + low, 13, 7, 0, 0, 7); g.fill();
      g.fillStyle = '#a8b0c0'; g.beginPath(); g.moveTo(x + f * 18, y - 34 + low); g.lineTo(x + f * 46, y - 22 + low); g.lineTo(x + f * 18, y - 12 + low); g.closePath(); g.fill();
      g.fillStyle = '#5a6070'; const sp = n.st === 'dash' || n.st === 'dprep' ? 50 : 18; for (let k = 0; k < 5; k++) { const o = ((time * sp + k * 6) % 28); g.fillRect(x + f * (20 + o) - 1, y - 30 + low + o * .28, 2, 12 - o * .35); }
      g.fillStyle = '#ffd166'; g.fillRect(x + f * 10 - 3, y - 36 + low, 6, 4); g.fillStyle = '#ff5a4a'; g.fillRect(x + f * 4 - 1, y - 32 + low, 3, 3);
      g.restore();
    }, n.flash > 0);
    if (n.st === 'stuck' && !dead) stars(x, y - 46);
  },
  defeat(n) { midDefeat(n, 'hammer3'); },
};

// ================= ボス：大掘削車「岩喰い」 =================
window.makeDriller = (x, y) => ({ kind: 'driller', x, y, hx: x, hy: y, hp: 6500, maxHp: 6500, st: 'sleep', t: 0, cd: 2, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, ang: 0, combo: 0 });
const DRILL_DIR = n => [Math.cos(n.ang), Math.sin(n.ang)];
FOES.driller = {
  boss: 1, kb: 0, cfg: { on: n => S5.bossOn && n.hp > 0, sum: [[11, ['mole', 'mole']], [8, ['mole', 'pickman']], [6, ['pickman', 'mole', 'mole', 'bat']]] },
  hit: n => ({ x: n.x, y: n.y - 20, r: 30 }),
  // 正面（ドリル）は硬い。背中の排気口が弱点。壁にぶつかって止まっている間はどこからでも効く
  armor(n, kind, fx2, fy) {
    const [cx, cy] = DRILL_DIR(n), ux = fx2 - n.x, uy = fy - (n.y - 20), d = Math.hypot(ux, uy) || 1, dot = (ux * cx + uy * cy) / d;
    if (n.st === 'stall') return { mul: dot > .5 ? 1 : 1.6, armored: false };
    if (dot > .45) return { mul: .3, armored: true }; if (dot < -.45) return { mul: 1.8, armored: false }; return { mul: 1, armored: false };
  },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { if (S5.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 4; k++) tone(90, 60, .8, 'sawtooth', .08, k * .3); shake = 6; } return; }
    if (n.st === 'wake') { n.ang = Math.atan2(dy, dx); if (n.t > 1.5) { n.st = 'roam'; n.t = 0; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3, want = Math.atan2(girl.y - n.y, girl.x - n.x);
    let da = Math.atan2(Math.sin(want - n.ang), Math.cos(want - n.ang));
    if (n.st !== 'charge' && n.st !== 'stall') { if (d < 40) hurtGirl(1, n.x, n.y); }
    if (n.st === 'roam') {
      n.ang += Math.max(-1.3 * dt, Math.min(1.3 * dt, da)); const [cx, cy] = DRILL_DIR(n); if (d > 110) move(n, cx * 30 * dt, cy * 30 * dt, 26); n.cd -= dt;
      if (n.cd <= 0) { const r = Math.random(); n.t = 0; n.did = 0;
        if (Math.abs(da) < .7 && r < .5) { n.st = 'cprep'; n.combo = p >= 3 ? 2 : 1; SFX.alert(); } else if (r < .75) n.st = 'spin'; else { n.st = 'quake'; rings.push({ x: n.x, y: n.y, r: 90, t: 0, dur: .8, warn: true }); } }
    } else if (n.st === 'cprep') { if (n.t < .5) n.ang = want; if (n.t > (p >= 3 ? .65 : .95)) { n.st = 'charge'; n.t = 0; SFX.stomp(); } }
    else if (n.st === 'charge') {
      const [cx, cy] = DRILL_DIR(n);
      // 進む先の柱は砕いて進む
      for (const s of [30, 40]) { const tx = (n.x + cx * s) / TS | 0, ty = (n.y - 6 + cy * s) / TS | 0; if (at(tx, ty) === 'P' && solidAt(tx, ty)) { S.cracks[tx + ',' + ty] = 2; dirty = true; SFX.boom(); shake = 8; for (let k = 0; k < 20; k++) sparks(tx * TS + 16, ty * TS, '#a8a0b0', 1); } }
      const hit = move(n, cx * 330 * dt, cy * 330 * dt, 26); if (d < 42) hurtGirl(2, n.x, n.y); for (let k = 0; k < 2; k++) sparks(n.x + cx * 40, n.y - 18 + cy * 20, '#ffd27a', 1);
      if (hit) { n.st = 'stall'; n.t = 0; shake = 10; SFX.slam(); const pts = []; for (let k = 0; k < 3 + p * 2; k++) pts.push([girl.x + (Math.random() - .5) * 220, girl.y + (Math.random() - .5) * 150]); eruptAt(pts, 36, 1, 1, '#a08060'); }
      else if (n.t > 1.6) { n.st = 'roam'; n.cd = 1; }
    }
    else if (n.st === 'stall') { if (n.t > (p >= 3 ? 1.2 : 1.8)) { if (n.combo > 1) { n.combo--; n.st = 'cprep'; n.t = .3; SFX.alert(); } else { n.st = 'roam'; n.cd = 1; } } }
    else if (n.st === 'spin') {
      n.ang += Math.max(-.8 * dt, Math.min(.8 * dt, da)); n.tick = (n.tick || 0) - dt;
      if (n.tick <= 0) { n.tick = p >= 2 ? .07 : .1; const [cx, cy] = DRILL_DIR(n); for (let k = 0; k < (p >= 3 ? 3 : 2); k++) { const a = n.ang + (Math.random() - .5) * 1.2; fshot(n.x + cx * 44, n.y - 20 + cy * 26, Math.cos(a) * 210, Math.sin(a) * 210, { col: '#b09070', r: 4 }); } noise(.05, .02, 1600); }
      if (n.t > 1.6) { n.st = 'roam'; n.cd = 1.2; }
    }
    else if (n.st === 'quake') { if (n.t > .8 && !n.did) { n.did = 1; SFX.slam(); shake = 10; rings.push({ x: n.x, y: n.y, r: 90, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 90) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, 300, 170, 1); if (p >= 2) { const pts = []; for (let k = 0; k < 4; k++) pts.push([girl.x + (Math.random() - .5) * 160, girl.y + (Math.random() - .5) * 110]); eruptAt(pts, 34, 1, 1, '#a08060'); } if (p >= 3) later(.5, () => shockwave(n.x, n.y, 300, 170, 1)); } if (n.t > 1.5) { n.st = 'roam'; n.cd = 1; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0;
    if (n.st === 'cprep') { const [cx, cy] = DRILL_DIR(n); g.strokeStyle = `rgba(255,90,60,${.3 + .5 * Math.min(1, n.t / .6)})`; g.lineWidth = 40; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + cx * 400, y - 10 + cy * 400); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 46, 14, 0, 0, 7); g.fill();
    flashDraw(() => {
      g.save(); g.translate(x, y - 20); g.rotate(n.ang);
      // 履帯
      g.fillStyle = '#22222a'; g.fillRect(-36, -26, 64, 10); g.fillRect(-36, 16, 64, 10); g.fillStyle = '#3a3a44'; const o = (time * (n.st === 'charge' ? 60 : 12)) % 8; for (let k = -36; k < 28; k += 8) { g.fillRect(k + o, -26, 3, 10); g.fillRect(k + o, 16, 3, 10); }
      // 車体
      g.fillStyle = dead ? '#3a3028' : '#7a5e40'; g.fillRect(-34, -18, 58, 36); g.fillStyle = dead ? '#2a2420' : '#9a7a52'; g.fillRect(-34, -18, 58, 5);
      g.fillStyle = '#4a3a2a'; g.fillRect(-14, -10, 18, 20); g.fillStyle = dead ? '#2a1a1a' : '#ffd166'; g.fillRect(-2, -6, 4, 4); g.fillRect(-2, 3, 4, 4);
      // 背中の排気口（弱点）：赤く脈打つ
      const hot = dead ? 0 : .5 + .5 * Math.sin(time * 6); g.fillStyle = '#3a3a44'; g.fillRect(-42, -12, 10, 8); g.fillRect(-42, 4, 10, 8); g.fillStyle = `rgba(255,${120 + hot * 80 | 0},60,${.5 + .5 * hot})`; g.fillRect(-44, -10, 4, 4); g.fillRect(-44, 6, 4, 4);
      // ドリル
      g.fillStyle = dead ? '#5a5a60' : '#b8c0d0'; g.beginPath(); g.moveTo(24, -16); g.lineTo(62, 0); g.lineTo(24, 16); g.closePath(); g.fill();
      if (!dead) { g.fillStyle = '#6a7080'; const sp = n.st === 'charge' || n.st === 'spin' || n.st === 'cprep' ? 60 : 14; for (let k = 0; k < 5; k++) { const q = (time * sp + k * 8) % 38; g.fillRect(24 + q, -16 + q * .42, 2, 32 - q * .84); } }
      g.restore();
      if (dead) for (let k = 0; k < 2; k++) { g.fillStyle = `rgba(90,90,100,${.3 + .2 * Math.sin(time * 3 + k)})`; g.beginPath(); g.arc(x - 10 + k * 14, y - 50 - ((time * 20 + k * 30) % 30), 6 + ((time * 6 + k * 3) % 4), 0, 7); g.fill(); }
    }, n.flash > 0);
    if (n.st === 'stall' && !dead) stars(x, y - 58);
  },
  defeat(n) { SFX.boom(); shake = 12; n.st = 'down'; S5.bossDead = true; S5.deadT = 0; fshots.length = 0; hazards.length = 0; pend.length = 0; for (const e of enemies) if (e.minion && e.hp > 0) e.hp = 0; if (!(S.kills && S.kills.driller) || Math.random() < .12) drop('w:bombgun2', n.x - 60, n.y + 70, 1); },
};

// ---- フック一式 ----
function newCarts() { S5.carts = [0, 1, 2].map(k => ({ d: k * LOOP_LEN / 3 + 40, spur: false })); }
function stage5Hooks() {
  for (const k of Object.keys(HOOK)) delete HOOK[k];
  HOOK.solid = s5solid; HOOK.sight = s5sight; HOOK.tile = s5tile; HOOK.objs = s5objs;
  HOOK.loot = { '12,45': 'w:flamer3', '17,21': 'w:axe3', '25,27': 'w:bombgun', '59,45': 'w:twinbow3', '74,3': 'w:whip3', '41,17': 'card', '37,10': 'goldgear' };
  HOOK.interact = (L, P) => {
    L.push({ p: P(3.5, 38.2), act: () => { S5.cp = [4.5, 38.6]; workbench(); }, bench: true });
    L.push({ p: P(34.5, 6.2), act: () => { S5.cp = [35.5, 6.8]; workbench(); }, bench: true });
    L.push({ p: P(38.5, 39.3), act: toggleSwitch });
  };
  HOOK.birdTargets = () => S5.broken || S5.leverCd > 0 ? [] : [{ x: T5(38), y: 38.4 * TS, act: toggleSwitch }];
  HOOK.lights = L => {
    L.push({ x: girl.x, y: girl.y - 14, r: 92 }); // 少女のランタン
    for (const [x, y] of S5.crystals) L.push({ x: T5(x), y: y * TS + 10, r: 70 });
    for (const c of S5.carts) { const [x, y] = cartPos(c); L.push({ x, y: y - 8, r: 46 }); }
    const b = enemies.find(e => e.kind === 'driller'); if (b && b.st !== 'sleep') L.push({ x: b.x, y: b.y - 20, r: 120 });
  };
  HOOK.glow = G => { for (const [x, y] of S5.crystals) G.push({ x: T5(x), y: y * TS + 14, r: 52, c: 'rgba(110,220,255,.22)' }); if (S5.stairs) G.push({ x: T5(16), y: 3.5 * TS, r: 60, c: 'rgba(255,220,150,.3)' }); };
  HOOK.groundAfter = gg => { gg.fillStyle = 'rgba(60,35,15,.16)'; gg.fillRect(0, 0, MW * TS, MH * TS); };
  HOOK.hud = () => { };
  HOOK.respawn = () => {
    girl.x = S5.cp[0] * TS; girl.y = S5.cp[1] * TS; girl.maxHp = maxHp(); girl.hp = girl.maxHp; girl.inv = 1.5; girl.dir = 'down'; girl.kx = girl.ky = 0;
    if (bird.st !== 'broken') { bird.st = 'shoulder'; bird.cd = 0; }
    if (window.resetMids) resetMids(); S5.rocks.length = 0;
    if (!S5.bossDead) { for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].kind === 'driller' || enemies[i].minion) enemies.splice(i, 1); enemies.push(makeDriller(T5(16), 10 * TS)); S5.bossOn = false; }
    bolts.length = 0; rings.length = 0; bombs.length = 0; dirty = true; mode = 'intro'; fade = 1;
  };
  HOOK.update = dt => {
    S5.leverCd = Math.max(0, S5.leverCd - dt);
    if (mode !== 'play') return;
    // トロッコ
    for (let i = S5.carts.length - 1; i >= 0; i--) {
      const c = S5.carts[i], v = 135 * dt;
      if (c.spur) { c.d += v; if (c.d >= SPUR_LEN - 8) { // 岩の壁にぶつかる
          S5.carts.splice(i, 1); const X = T5(56), Y = 21.6 * TS; SFX.boom(); shake = 12; rings.push({ x: X, y: Y, r: 60, t: 0, dur: .4, wave: true }); for (let k = 0; k < 40; k++) sparks(X + (Math.random() - .5) * 60, Y, k % 2 ? '#8a6a4a' : '#ffd27a', 1);
          if (!S5.broken) { S5.broken = true; S5.sw = false; for (let x = 54; x <= 58; x++) MAP[21][x] = '.'; dirty = true; setTimeout(() => SFX.gate(), 300); drop('nail', X - 10, Y + 20, 4); drop('gear', X + 10, Y + 20, 4); }
          setTimeout(() => S5.carts.push({ d: 40, spur: false }), 2500); continue; } }
      else { const before = c.d % LOOP_LEN; c.d += v; const after = c.d % LOOP_LEN; if (S5.sw && !S5.broken && before < JUNC && (after >= JUNC || after < before)) { c.spur = true; c.d = 0; SFX.clank(); } }
      const [x, y] = cartPos(c);
      if (Math.hypot(girl.x - x, girl.y - y) < 18) hurtGirl(2, x, y - 20);
      for (const n of enemies) if (n.hp > 0 && n.st !== 'sleep' && !isBig(n) && Math.hypot(n.x - x, n.y - y) < 20 && !(n.cartT > 0)) { n.cartT = .6; damage(n, 60, x, y - 20, 'heavy'); }
    }
    for (const n of enemies) if (n.cartT > 0) n.cartT -= dt;
    // 落石：光る鉱石の洞窟と、大掘削車の間（戦っている間）
    const inCave = girl.x > 40 * TS && girl.y < 19 * TS, inBoss = S5.bossOn && !S5.bossDead;
    if (inCave || inBoss) { S5.rockT -= dt; if (S5.rockT <= 0) { S5.rockT = inBoss ? 1.3 + Math.random() : 2.2 + Math.random(); for (let k = 0; k < (inBoss ? 2 : 1); k++) { const x = girl.x + (Math.random() - .5) * 180, y = girl.y + (Math.random() - .5) * 120; if (!solidAt(x / TS | 0, y / TS | 0)) S5.rocks.push({ x, y, t: 0, warn: 1 }); } } }
    for (let i = S5.rocks.length - 1; i >= 0; i--) { const r = S5.rocks[i], was = r.t < r.warn; r.t += dt;
      if (was && r.t >= r.warn) { SFX.thunk(); for (let k = 0; k < 8; k++) sparks(r.x, r.y - 4, '#8a6a4a', 1); if (Math.hypot(girl.x - r.x, (girl.y - r.y) * 1.3) < 20) hurtGirl(1, r.x, r.y - 10); for (const n of enemies) if (n.hp > 0 && !isBig(n) && Math.hypot(n.x - r.x, n.y - r.y) < 20) damage(n, 30, r.x, r.y - 10, 'heavy'); }
      if (r.t > r.warn + 2.5) S5.rocks.splice(i, 1); }
    // 大掘削車の間に入ったら戦い
    if (!S5.bossOn && !S5.bossDead && girl.x < 31.6 * TS && girl.y < 18 * TS && S.mid[5]) S5.bossOn = true;
    if (S5.bossDead) { S5.deadT += dt; if (S5.deadT > 2.5 && !S5.stairs) { S5.stairs = true; MAP[3][16] = 'U'; dirty = true; SFX.gate(); for (let k = 0; k < 5; k++) tone(392 * [1, 1.25, 1.5, 2, 1.5][k], 392, .7, 'triangle', .05, k * .3); } }
    if (S5.stairs && Math.abs(girl.x - T5(16)) < 14 && Math.abs(girl.y - 3.8 * TS) < 14) { mode = 'next'; fade = 0; }
  };
}

window.startStage5 = function () {
  STAGE = 5; MAP = buildStage5(); MW = MAP[0].length; MH = MAP.length; stage5Hooks();
  ground = null; dirty = true; scanLights(); scanTrays(); S.trays = {}; S.propHit = {}; S.kegs = {};
  enemies.length = 0; pickups.length = 0; bolts.length = 0; bombs.length = 0; rings.length = 0; fires.length = 0;
  if (window.resetMids) resetMids();
  Object.assign(S5, { sw: false, broken: false, rocks: [], rockT: 2, leverCd: 0, cp: [4.5, 38.6], bossOn: false, bossDead: false, deadT: 0, stairs: false });
  S5.crystals = []; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === 'Y') S5.crystals.push([x, y]);
  newCarts();
  const E = (f, list) => { for (const [x, y] of list) enemies.push(f(T5(x), T5(y))); };
  E(makeMole, [[10, 42], [12, 39], [30, 38], [46, 40], [24, 45], [50, 8], [60, 14], [70, 9]]);
  E(makePickman, [[28, 36], [44, 36], [52, 45], [19, 24], [24, 22], [48, 15], [66, 15]]);
  E(makeGolem, [[34, 45], [58, 38]]); E(makeSentry, [[59, 30], [74, 10]]);
  E(makeBat, [[30, 32], [50, 34], [45, 5], [68, 4]]); E(makeSpider, [[55, 24], [57, 26], [42, 12]]);
  E(makeWyvern, [[56, 4], [72, 14]]); E(makeBeetle, [[52, 12], [64, 6]]); E(makeBrute, [[22, 26]]);
  enemies.push(makeDrillmole(T5(62), T5(9)), makeDriller(T5(16), 10 * TS));
  girl.x = T5(7); girl.y = 43 * TS; girl.dir = 'right'; girl.kx = girl.ky = 0; girl.hp = girl.maxHp;
  if (bird.st !== 'broken') bird.st = 'shoulder';
  S.checkpoint = 'bench'; S.bossLock = false; cam.x = 0; cam.y = 0; mode = 'intro'; fade = 1;
};
