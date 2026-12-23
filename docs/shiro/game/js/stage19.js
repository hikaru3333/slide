// 夜明けの城 — ステージ19「兄弟子の研究室」
// 親方のもう一人の弟子が使っていた研究室。試作品だらけで、壁には「王の体」の設計図が貼られている。
// 仕掛け：
//   運び帯 … 上に乗ると流される（雑魚も）。壁のレバーで向きが逆になる
//   雷の塔 … 5秒ごとに力をため、となりの塔へ雷が走る（間にいると痛い。雑魚も焼ける）
//   試作品の水槽 … 叩き割ると、素材か、中の試作品（混ざった姿の敵）が出てくる
// 中ボス：写し取りの人形（少女が最後に使った武器のまねをする。3回ごとに調整で止まる＝弱い）
// ボス：「王の体」の試作（これまでの第2章のボスの技を順に使う。
//        雷の塔の間で雷を浴びると、体が焼けついて止まる＝弱い）
'use strict';
const S19 = { flip: 1, lever: 0, vats: {}, arcT: 0, lastW: 'melee' };
const ARENA19 = [26, 2, 61, 22];
// 運び帯：[x0, y0, x1, y1, dx]（dx は右へ 1、左へ -1。レバーで逆になる）
const BELTS19 = [[18, 30, 43, 31, 1], [18, 38, 43, 39, -1], [30, 6, 57, 7, -1], [30, 16, 57, 17, 1]];
// 雷の塔の組
const COILS19 = [[[24, 34], [36, 34]], [[34, 11], [54, 11]], [[44, 4], [44, 19]]];
function build19() {
  const m = blankMap(64, 46);
  // 南東の入口
  room(m, 48, 34, 61, 44); m[35][49] = 'W'; for (const x of [52, 58]) m[34][x] = 'T';
  // 大作業場：運び帯と雷の塔、試作品の水槽
  room(m, 16, 26, 45, 44); for (const x of [20, 28, 36, 42]) m[26][x] = 'T';
  for (const [x0, y0, x1, y1] of BELTS19.slice(0, 2)) fillM(m, x0, y0, x1, y1, '_');
  for (const [x, y] of [[18, 28], [26, 28], [40, 28], [20, 42], [32, 42], [42, 42], [30, 35]]) m[y][x] = 'V';
  // 西の設計図の部屋
  room(m, 2, 26, 13, 44); m[27][3] = 'W'; for (const [x, y] of [[5, 32], [10, 32], [5, 38], [10, 38]]) m[y][x] = 'a';
  // 北西の物置（中ボス）
  room(m, 2, 2, 22, 21); for (const x of [6, 12, 18]) m[2][x] = 'T'; for (const [x, y] of [[4, 4], [20, 4], [4, 19], [20, 19]]) m[y][x] = 'V';
  // 最奥の組み立て場（ボス）
  fillM(m, 23, 8, 24, 10, '.'); fillM(m, 25, 8, 25, 10, 'Z');
  room(m, 26, 2, 61, 22); for (const x of [32, 40, 48, 56]) m[2][x] = 'T';
  for (const [x0, y0, x1, y1] of BELTS19.slice(2)) fillM(m, x0, y0, x1, y1, '_');
  for (const pair of COILS19) for (const [x, y] of pair) m[y][x] = ';';
  // 通り道（部屋を描いたあと）
  fillM(m, 46, 38, 47, 40, '.'); fillM(m, 14, 33, 15, 35, '.'); fillM(m, 7, 22, 8, 26, '.');
  for (const [x, y] of [[61, 35], [2, 43], [45, 27], [21, 3], [16, 43]]) m[y][x] = 'c';
  for (const [x, y] of [[48, 43], [13, 27], [45, 43], [2, 20], [44, 43]]) m[y][x] = 'o';
  return m;
}
// '_' 運び帯、';' 雷の塔、'V' 水槽、'a' 図面の台
const s19solid = c => c === ';' || c === 'a' ? true : c === 'V' ? true : c === '_' ? false : undefined;
const s19sight = c => c === ';' || c === '_' || c === 'V' ? false : c === 'a' ? false : undefined;
const beltAt19 = (x, y) => { for (const B of BELTS19) if (x >= B[0] && x <= B[2] && y >= B[1] && y <= B[3]) return B[4] * S19.flip; return 0; };
function s19tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  const floor = () => { gg.fillStyle = (x + y) % 2 ? '#2e3236' : '#32363a'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(0,0,0,.25)'; gg.fillRect(X, Y + TS - 1, TS, 1); gg.fillRect(X + TS - 1, Y, 1, TS); if ((x * 7 + y * 11) % 17 === 0) { gg.fillStyle = 'rgba(120,200,160,.1)'; gg.beginPath(); gg.ellipse(X + 16, Y + 18, 9, 4, 0, 0, 7); gg.fill(); } };
  if (c === '.' || c === ';' || c === 'V' || c === '_') { floor(); if (c === '_') { gg.fillStyle = '#1e2024'; gg.fillRect(X, Y + 1, TS, TS - 2); gg.fillStyle = '#3a3a40'; gg.fillRect(X, Y + 1, TS, 2); gg.fillRect(X, Y + TS - 3, TS, 2); } return true; }
  if (c === 'a') { floor(); gg.fillStyle = '#5a4a3a'; gg.fillRect(X + 2, Y + 4, TS - 4, 20); gg.fillStyle = '#2a4a7a'; gg.fillRect(X + 4, Y + 2, TS - 8, 16); gg.strokeStyle = '#c8e0ff'; gg.lineWidth = 1; gg.strokeRect(X + 7.5, Y + 5.5, 10, 8); gg.beginPath(); gg.moveTo(X + 20, Y + 6); gg.lineTo(X + 26, Y + 14); gg.stroke(); return true; }
  return false;
}
// 運び帯（毎フレーム、床の上に描く：流れる筋）
function drawBelts19(ox, oy) {
  for (const B of BELTS19) { const d = B[4] * S19.flip, x0 = B[0] * TS, y0 = B[1] * TS, w = (B[2] - B[0] + 1) * TS, h = (B[3] - B[1] + 1) * TS; if (x0 > ox + VW || x0 + w < ox || y0 > oy + VH || y0 + h < oy) continue;
    g.save(); g.beginPath(); g.rect(x0, y0 + 3, w, h - 6); g.clip(); const off = (time * 70 * d) % 16; g.fillStyle = 'rgba(200,180,80,.5)';
    for (let x = x0 - 32 + off; x < x0 + w + 16; x += 16) for (let y = y0 + 6; y < y0 + h - 6; y += 12) { g.beginPath(); g.moveTo(x + (d > 0 ? 6 : 0), y + 3); g.lineTo(x + (d > 0 ? 0 : 6), y); g.lineTo(x + (d > 0 ? 0 : 6), y + 6); g.closePath(); g.fill(); } g.restore(); }
}
// 雷の塔：5秒ごと。最後の1.2秒でためて、0.4秒走る
const coilPhase19 = () => (S19.arcT % 5);
const arcOn19 = () => coilPhase19() > 4.6;
function hitVat19(x, y) {
  const k = x + ',' + y, v = S19.vats[k] = (S19.vats[k] || 0) + 1; for (let i = 0; i < 6; i++) parts.push({ x: TC(x), y: TC(y) - 20, vx: (Math.random() - .5) * 80, vy: -Math.random() * 60, life: .5, col: '#a8e8d0', g: 120 }); tone(1600, 1200, .08, 'triangle', .03);
  if (v >= 3) { MAP[y][x] = '.'; dirty = true; if (typeof reachT !== 'undefined') reachT = -1; noise(.4, .06, 2000); for (let i = 0; i < 24; i++) parts.push({ x: TC(x), y: TC(y) - 20, vx: (Math.random() - .5) * 160, vy: -Math.random() * 120, life: .8, col: i % 3 ? '#a8e8d0' : '#e8f8ff', g: 200 });
    if ((x * 7 + y * 3) % 5 < 3) { const c = makeChimera(TC(x), TC(y) + 6); c.st = 'walk'; enemies.push(c); } else { drop(Math.random() < .5 ? rollCard() : 'goldgear', TC(x), TC(y) + 10, 1); for (let i = 0; i < 4; i++) drop(['gear', 'nail', 'powder'][i % 3], TC(x) + (i - 2) * 6, TC(y) + 14, 2); } }
}

// ================= 雑魚：試作品（混ざった姿） =================
// 生まれるたびに、二つの癖がまざる（炎の唾・氷の粒・紙の刃・太鼓の波・跳ねる・突進）。見た目もまざる
const MODS19 = ['fire', 'ice', 'paper', 'drum', 'hop', 'dash'];
window.makeChimera = (x, y) => { const a = MODS19[Math.random() * 6 | 0]; let b = a; while (b === a) b = MODS19[Math.random() * 6 | 0]; return mk('chimera', x, y, 56, { m1: a, m2: b, hop: 0 }); };
FOES.chimera = {
  kb: 50, fade: 1, hit: n => ({ x: n.x, y: n.y - 18 - (n.h || 0), r: 12 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.cd -= dt; n.face = dx >= 0 ? 1 : -1; const has = k => n.m1 === k || n.m2 === k;
    if (n.st === 'idle') { if (seesGirl(n, 230)) n.st = 'walk'; return; }
    if (n.st === 'walk') { if (has('hop')) { n.hop += dt * 2.5; n.h = Math.max(0, Math.sin(n.hop * Math.PI)) * 18; if (n.h > 0) move(n, dx / d * 80 * dt, dy / d * 80 * dt, 10); } else if (d > 70) move(n, dx / d * 45 * dt, dy / d * 45 * dt, 10);
      if (has('dash') && n.cd <= 0 && d < 200) { n.st = 'dash'; n.t = 0; n.dd = [dx / d, dy / d]; lineShot(n.x, n.y - 16, Math.atan2(dy, dx), 220, .5, 1); n.cd = 2.5; return; }
      if (n.cd <= 0 && d < 260) { n.cd = 2 + Math.random() * .6; const a = Math.atan2(girl.y - 16 - (n.y - 24), girl.x - n.x);
        if (has('fire')) for (const o of [-.2, 0, .2]) fshot(n.x, n.y - 24, Math.cos(a + o) * 140, Math.sin(a + o) * 140, { col: '#ff9a4d', r: 4 });
        if (has('ice')) for (const o of [-.1, .1]) fshot(n.x, n.y - 24, Math.cos(a + o) * 110, Math.sin(a + o) * 110, { col: '#a8e8ff', r: 5 });
        if (has('paper')) for (let k = -2; k <= 2; k++) fshot(n.x, n.y - 24, Math.cos(a + k * .18) * 150, Math.sin(a + k * .18) * 150, { col: '#efe6d2', r: 4, paper: 1 });
        if (has('drum')) shockwave(n.x, n.y, 170, 150, 1);
        if (!has('fire') && !has('ice') && !has('paper') && !has('drum')) fshot(n.x, n.y - 24, Math.cos(a) * 160, Math.sin(a) * 160, { col: '#a8e8d0', r: 4 }); } }
    else if (n.st === 'dash') { if (n.t > .5) { move(n, n.dd[0] * 300 * dt, n.dd[1] * 300 * dt, 10); if (d < 20) hurtGirl(1, n.x, n.y); } if (n.t > 1) n.st = 'walk'; }
  },
  draw(n) {
    const x = n.x, y = n.y, h = n.h || 0, dead = n.hp <= 0, has = k => n.m1 === k || n.m2 === k; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 12, 4, 0, 0, 7); g.fill();
    flashDraw(() => { if (dead) { g.fillStyle = '#4a5a50'; g.fillRect(x - 10, y - 5, 20, 5); return; } const Y = y - h;
      // 足：跳ねるならばね、突進なら車輪、ほかは鉄の脚
      if (has('hop')) { g.strokeStyle = '#8a8a9a'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(x + (k % 2 ? 4 : -4), Y - k * 2); g.stroke(); }
      else if (has('dash')) { g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(x, Y - 5, 6, 0, 7); g.fill(); g.fillStyle = '#6a6a7a'; g.fillRect(x - 1, Y - 10, 2, 10); }
      else for (const s2 of [-1, 1]) { g.fillStyle = '#4a4a56'; g.fillRect(x + s2 * 5 - 2, Y - 10, 4, 10); }
      // 胴：つぎはぎ。左右で色がちがう
      const c1 = { fire: '#a83a2a', ice: '#4a8aa8', paper: '#c8b890', drum: '#a82a2a', hop: '#6a8a4a', dash: '#5a5a7a' };
      g.fillStyle = c1[n.m1]; g.fillRect(x - 10, Y - 28, 10, 18); g.fillStyle = c1[n.m2]; g.fillRect(x, Y - 28, 10, 18); g.fillStyle = '#c8a050'; for (let k = 0; k < 4; k++) g.fillRect(x - 1, Y - 27 + k * 5, 2, 2);
      // 頭：癖ごとの頭（鍋・氷の角・本・太鼓）
      if (has('fire')) { g.fillStyle = '#6a6a7a'; g.beginPath(); g.ellipse(x, Y - 32, 9, 5, 0, 0, 7); g.fill(); g.fillStyle = '#ff9a4d'; g.fillRect(x - 2, Y - 40, 4, 5); }
      else if (has('paper')) { g.fillStyle = '#8a2a2a'; g.fillRect(x - 8, Y - 38, 16, 9); g.fillStyle = '#efe6d2'; g.fillRect(x - 7, Y - 36, 14, 2); }
      else if (has('drum')) { g.fillStyle = '#e8e0d0'; g.beginPath(); g.ellipse(x, Y - 32, 9, 5, 0, 0, 7); g.fill(); g.fillStyle = '#c83a3a'; g.fillRect(x - 9, Y - 34, 18, 4); }
      else { g.fillStyle = '#a8e8ff'; g.beginPath(); g.moveTo(x - 8, Y - 28); g.lineTo(x, Y - 42); g.lineTo(x + 8, Y - 28); g.fill(); }
      g.fillStyle = '#ff5a4a'; g.fillRect(x - 4 + n.face * 2, Y - 24, 2, 2); g.fillStyle = '#5affb0'; g.fillRect(x + 2 + n.face * 2, Y - 24, 2, 2); }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 6, 14); cardDrop(n, .09); for (let k = 0; k < 10; k++) sparks(n.x, n.y - 20, k % 2 ? '#5affb0' : '#ff5a4a', 1); },
};
// ================= 雑魚：試作の飛び機 =================
window.makeProtodrone = (x, y) => mk('protodrone', x, y, 30, { ph: Math.random() * 6 });
FOES.protodrone = {
  kb: 120, fade: 1, hit: n => ({ x: n.x, y: n.y - 34, r: 10 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.ph += dt * 20;
    if (n.st === 'idle') { if (seesGirl(n, 240)) { n.st = 'hunt'; n.cd = 1.5; } return; }
    const tx = girl.x + Math.cos(time * .8 + n.hx) * 40, ty = girl.y + Math.sin(time * .8 + n.hx) * 30; n.x += (tx - n.x) * Math.min(1, dt * 1.1); n.y += (ty - n.y) * Math.min(1, dt * 1.1);
    n.cd -= dt; if (n.cd <= 0 && d < 90) { n.cd = 2.4; eruptAt([[n.x, n.y]], 30, .9, 1, '#ffb040'); tone(800, 300, .3, 'square', .03); }
  },
  draw(n) { const x = n.x, y = n.y - 34 + Math.sin(n.ph * .2) * 3, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(n.x, n.y, 9, 3, 0, 0, 7); g.fill(); if (dead) { g.fillStyle = '#4a4a56'; g.fillRect(n.x - 6, n.y - 3, 12, 3); return; }
    flashDraw(() => { for (const s2 of [-1, 1]) { g.fillStyle = '#5a5a66'; g.fillRect(x + s2 * 6, y - 2, s2 * 8, 2); g.fillStyle = 'rgba(220,230,240,.5)'; g.beginPath(); g.ellipse(x + s2 * 14, y - 3, 7, 1.5 + Math.abs(Math.sin(n.ph)) * 1.5, 0, 0, 7); g.fill(); }
      g.fillStyle = '#4a5a56'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = '#5affb0'; g.fillRect(x - 2, y - 2, 4, 3); g.fillStyle = '#ffb040'; g.beginPath(); g.arc(x, y + 8, 3, 0, 7); g.fill(); }, n.flash > 0); },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 3, 10); cardDrop(n, .05); },
};

// ================= 中ボス：写し取りの人形 =================
// 少女が最後に使った武器（近接・飛び道具・爆弾）をまねる
window.makeHomunculus = (x, y) => mk('homunculus', x, y, 32000, { st: 'sleep', cnt: 0 });
FOES.homunculus = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [12, ['protodrone']], [10, ['chimera', 'protodrone']]] },
  hit: n => ({ x: n.x, y: n.y - 30, r: 18 }),
  armor: n => n.st === 'tune' ? { mul: 2.1, armored: false } : { mul: .75, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'walk'; n.cd = .8; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'walk') { const w = S19.lastW; if (w === 'melee' ? d > 50 : d > 170) move(n, dx / d * 70 * dt, dy / d * 70 * dt, 16); else if (w !== 'melee' && d < 120) move(n, -dx / d * 60 * dt, -dy / d * 60 * dt, 16); n.cd -= dt;
      if (n.cd <= 0) { n.t = 0; n.did = 0; n.cnt++; if (n.cnt % 4 === 0) { n.st = 'tune'; tone(400, 200, .6, 'sine', .04); } else { n.st = 'copy'; n.mode = w; if (w === 'melee') { n.dd = [dx / d, dy / d]; lineShot(n.x, n.y - 20, Math.atan2(dy, dx), 200, .5, 2); } } } }
    // まね：近接なら踏み込んで斬る、飛び道具なら連射、爆弾なら放物線で投げる
    else if (n.st === 'copy') {
      if (n.mode === 'melee') { if (n.t > .5 && n.t < .8) { move(n, n.dd[0] * 560 * dt, n.dd[1] * 560 * dt, 16); if (d < 40) hurtGirl(2, n.x, n.y); } if (n.t > .9 && !n.did && p >= 2) { n.did = 1; rings.push({ x: n.x, y: n.y, r: 70, t: 0, dur: .3, wave: true }); if (d < 70) hurtGirl(2, n.x, n.y); } if (n.t > 1.3) { n.st = 'walk'; n.cd = .6; } }
      else if (n.mode === 'bomb') { if (n.t > .4 && n.did < 2 + p) { n.did++; n.t = .1; const a = Math.random() * 6.28, r = n.did === 1 ? 0 : 30 + Math.random() * 70; eruptAt([[girl.x + Math.cos(a) * r, girl.y + Math.sin(a) * r * .7]], 40, .9, 2, '#ff9a4d'); SFX.swing(); } if (n.did >= 2 + p && n.t > .5) { n.st = 'walk'; n.cd = .7; } }
      else { n.sp = (n.sp || 0) + dt; if (n.t > .3 && n.t < 1.6 && n.sp > (p >= 3 ? .12 : .18)) { n.sp = 0; const a = Math.atan2(girl.y - 16 - (n.y - 30), girl.x - n.x); for (const o of p >= 2 ? [-.12, .12] : [0]) fshot(n.x, n.y - 30, Math.cos(a + o) * 230, Math.sin(a + o) * 230, { col: '#c8a070', r: 3 }); tone(900, 600, .05, 'square', .02); } if (n.t > 1.8) { n.st = 'walk'; n.cd = .7; } } }
    else if (n.st === 'tune') { if (Math.random() < .3) sparks(n.x, n.y - 40, '#5affb0', 1); if (n.t > 2.2) { n.st = 'walk'; n.cd = .5; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 18, 6, 0, 0, 7); g.fill();
    flashDraw(() => { if (dead) { g.fillStyle = '#6a4a4a'; g.fillRect(x - 16, y - 8, 32, 8); g.fillStyle = '#c8a050'; g.fillRect(x - 4, y - 12, 8, 4); return; }
      // 少女に似た大きな人形。頭巾は灰色、顔はのっぺらぼう、継ぎ目に歯車
      const tw = n.st === 'tune' ? Math.sin(n.t * 30) * 2 : 0; g.fillStyle = '#6a6a7a'; g.beginPath(); g.moveTo(x - 16, y); g.lineTo(x + 16, y); g.lineTo(x + 10, y - 34); g.lineTo(x - 10, y - 34); g.closePath(); g.fill();
      g.fillStyle = '#8a8a9a'; g.beginPath(); g.arc(x + tw, y - 44, 13, 0, 7); g.fill(); g.fillStyle = '#d8ccc0'; g.beginPath(); g.ellipse(x + tw + n.face * 3, y - 42, 8, 9, 0, 0, 7); g.fill();
      /* 継ぎ目の糸・一つ目のレンズ・胸の歯車・裾の縁 */ g.strokeStyle = '#8a7a78'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + tw + n.face * 3, y - 51); g.lineTo(x + tw + n.face * 3, y - 34); g.stroke(); for (let k = 0; k < 3; k++) { g.fillStyle = '#5a4a48'; g.fillRect(x + tw + n.face * 3 - 2, y - 39 + k * 2.5, 4, 1); } g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(x + tw + n.face * 5, y - 44, 4, 0, 7); g.fill(); g.fillStyle = '#4a4a5a'; g.fillRect(x - 16, y - 5, 32, 3); g.fillRect(x - 11, y - 34, 22, 3); g.fillStyle = '#c8a050'; for (let k = 0; k < 8; k++) { const a = k * .785 + time; g.fillRect(x + Math.cos(a) * 6 - 1, y - 18 + Math.sin(a) * 6 - 1, 3, 3); } g.beginPath(); g.arc(x, y - 18, 5, 0, 7); g.fill(); g.fillStyle = '#3a2a1a'; g.fillRect(x - 1, y - 19, 3, 3);
      g.fillStyle = '#5affb0'; g.fillRect(x + tw + n.face * 5 - 1, y - 45, 3, 3); g.strokeStyle = '#c8a050'; g.lineWidth = 1; g.beginPath(); g.arc(x, y - 18, 5, 0, 7); g.stroke();
      // 手のまね道具
      const w = n.st === 'copy' ? n.mode : S19.lastW; g.save(); g.translate(x + n.face * 14, y - 22); if (w === 'melee') { g.rotate(n.st === 'copy' && n.t > .5 ? 0 : -1 * n.face); g.fillStyle = '#d8dce8'; g.fillRect(0, -2, 22 * n.face, 4); } else if (w === 'bomb') { g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(n.face * 6, 0, 6, 0, 7); g.fill(); g.fillStyle = '#ffd166'; g.fillRect(n.face * 6, -9, 2, 3); } else { g.fillStyle = '#6a4428'; g.fillRect(0, -2, 16 * n.face, 4); g.fillStyle = '#8a8a9a'; g.fillRect(n.face * 10, -6, 2, 12); } g.restore(); }, n.flash > 0);
    if (n.st === 'tune' && !dead) stars(x, y - 66);
  },
  defeat(n) { midDefeat(n, 'icespear_11'); },
};

// ================= ボス：「王の体」の試作 =================
// 胸に兄弟子の印。背中の差し込み口に「型」を差し替えながら、これまでのボスの技を順に使う
const MODES19 = ['chef', 'washer', 'owl', 'gardener', 'vault', 'mirror', 'ballet', 'siege'];
window.makeProtoking = (x, y) => mk('protoking', x, y, 100000, { st: 'sleep', combo: 0, mode: 0, burn: 0 });
FOES.protoking = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[14, ['chimera']], [12, ['chimera', 'protodrone']], [10, ['chimera', 'chimera', 'protodrone']]] },
  hit: n => ({ x: n.x, y: n.y - 54, r: 32 }),
  armor: n => n.st === 'burnt' ? { mul: 2.8, armored: false } : n.st === 'swap' ? { mul: 1.4, armored: false } : { mul: .75, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.burn = Math.max(0, n.burn - dt);
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 5; k++) tone(200 + k * 80, 100, .3, 'sawtooth', .05, k * .2); } return; }
    if (n.st === 'wake') { if (n.t > 2) { n.st = 'idle'; n.cd = .6; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1; const A = ARENA19;
    if (n.st === 'burnt') { if (Math.random() < .4) sparks(n.x + (Math.random() - .5) * 40, n.y - 60, '#fff06a', 1); if (n.t > 4.5) { n.st = 'idle'; n.cd = .4; } return; }
    if (n.st === 'idle') { n.cd -= dt; if (d > 130) move(n, dx / d * (p >= 3 ? 55 : 42) * dt, dy / d * (p >= 3 ? 55 : 42) * dt, 28);
      if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; if (n.combo % 2 === 0) { n.st = 'swap'; n.mode = (n.mode + 1 + (Math.random() * 2 | 0)) % MODES19.length; tone(300, 900, .4, 'square', .04); } else n.st = 'act'; } }
    // 型の差し替え（少し弱い）
    else if (n.st === 'swap') { if (n.t > .9) { n.st = 'act'; n.t = 0; n.did = 0; } }
    else if (n.st === 'act') { const M = MODES19[n.mode], a = Math.atan2(girl.y - 16 - (n.y - 50), girl.x - n.x);
      if (M === 'chef') { if (n.t > .5 && n.did < 3) { n.did++; n.t = .3; for (let k = -2; k <= 2; k++) fshot(n.x, n.y - 50, Math.cos(a + k * .2) * 160, Math.sin(a + k * .2) * 160, { col: '#ff9a4d', r: 5 }); SFX.swing(); } if (n.did >= 3 && n.t > .6) n.st = 'idle'; }
      else if (M === 'washer') { if (!n.did) { n.did = 1; const a0 = a - 1.2; sweepBeam(n.x, n.y - 50, 280, a0, 1.5, 1.6, 1); if (p >= 2) sweepBeam(n.x, n.y - 50, 280, a0 + Math.PI, 1.5, 1.6, 1); } if (n.t > 2) n.st = 'idle'; }
      else if (M === 'owl') { if (n.t > .4 && n.did < 2) { n.did++; n.t = .1; const N = 12 + p * 2; for (let k = 0; k < N; k++) { const b = (k + n.did * .5) / N * 6.28; fshot(n.x, n.y - 50, Math.cos(b) * 130, Math.sin(b) * 130, { col: '#d8c8ff', r: 5, glyph: 1 }); } } if (n.did >= 2 && n.t > .6) n.st = 'idle'; }
      else if (M === 'gardener') { if (!n.did) { n.did = 1; n.dd = [dx / d, dy / d]; lineShot(n.x, n.y - 20, Math.atan2(dy, dx), 480, .8, 2); } if (n.t > .8 && n.t < 1.8) { move(n, n.dd[0] * 400 * dt, n.dd[1] * 400 * dt, 28); if (d < 44) hurtGirl(2, n.x, n.y); } if (n.t > 2.1) n.st = 'idle'; }
      else if (M === 'vault') { if (!n.did) { n.did = 1; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 5 + p * 2; k++) pts.push([TC(A[0] + 1 + Math.random() * (A[2] - A[0] - 2)), TC(A[1] + 2 + Math.random() * (A[3] - A[1] - 2))]); eruptAt(pts, 28, 1, 1, '#ffd27a'); } if (n.t > 1.6) n.st = 'idle'; }
      else if (M === 'mirror') { if (!n.did) { n.did = 1; for (let k = 0; k < 3 + p; k++) lineShot(n.x, n.y - 40, a + (k - (2 + p) / 2) * .3, 520, .8 + k * .1, 1); } if (n.t > 1.6) n.st = 'idle'; }
      else if (M === 'ballet') { n.sp = (n.sp || 0) + dt; if (n.t > .4 && n.sp > .1) { n.sp = 0; for (let q = 0; q < 3; q++) { const b = n.t * 2.4 + q * 2.094; fshot(n.x, n.y - 50, Math.cos(b) * 135, Math.sin(b) * 135, { col: '#ffd0e0', r: 4 }); } } if (n.t > 2.8) n.st = 'idle'; }
      else if (M === 'siege') { if (n.t > .5 && n.did < 2 + p) { n.did++; n.t = .3; const b = a + (Math.random() - .5) * 1.2; fshot(n.x, n.y - 70, Math.cos(b) * 110, Math.sin(b) * 110, { col: '#ff6a3d', r: 6, home: 1.5, life: 4 }); } if (n.did >= 2 + p && n.t > .8) n.st = 'idle'; }
      if (n.st === 'idle') n.cd = p >= 3 ? .4 : .7; }
    n.x = Math.max((A[0] + 2) * TS, Math.min((A[2] - 1) * TS, n.x)); n.y = Math.max((A[1] + 4) * TS, Math.min((A[3] + .5) * TS, n.y));
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y, 36, 11, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#4a4a56'; g.fillRect(x - 34, y - 16, 68, 14); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(x, y - 18, 10, Math.PI, 0); g.fill(); return; }
      const st = Math.sin(time * 3) * 2, bt = n.st === 'burnt';
      for (const s2 of [-1, 1]) { g.fillStyle = '#3a3a46'; g.fillRect(x + s2 * 14 - 7, y - 26 + (s2 > 0 ? st : -st), 14, 26); g.fillStyle = '#c8a050'; g.fillRect(x + s2 * 14 - 8, y - 6, 16, 6); }
      // 胴：作りかけの王の体。胸の扉は開いたまま、中に歯車と配線
      const by = y - 26; g.fillStyle = '#5a5a68'; g.beginPath(); g.moveTo(x - 30, by - 50); g.lineTo(x + 30, by - 50); g.lineTo(x + 24, by); g.lineTo(x - 24, by); g.closePath(); g.fill(); g.fillStyle = '#7a7a8a'; g.fillRect(x - 30, by - 50, 60, 4);
      g.fillStyle = '#1a1a20'; g.fillRect(x - 14, by - 40, 28, 26); g.save(); g.translate(x, by - 27); g.rotate(time * (bt ? 0 : 2)); g.fillStyle = '#c8a050'; for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillRect(-2, -11, 4, 5); } g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.restore();
      g.strokeStyle = '#c83a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 14, by - 20); g.quadraticCurveTo(x - 22, by - 10, x - 18, by); g.stroke(); g.strokeStyle = '#3a8ac8'; g.beginPath(); g.moveTo(x + 14, by - 30); g.quadraticCurveTo(x + 24, by - 20, x + 20, by - 6); g.stroke();
      // 頭：王冠の形の台座だけ（冠はない）。目はひとつ
      g.fillStyle = '#6a6a7a'; g.fillRect(x - 14, by - 72, 28, 22); g.fillStyle = '#8a8a9a'; for (let k = 0; k < 5; k++) g.fillRect(x - 14 + k * 6, by - 78 + (k % 2) * 2, 4, 6);
      g.fillStyle = bt ? '#8a8a8a' : '#5affb0'; g.beginPath(); g.arc(x + n.face * 2, by - 62, 5, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(x + n.face * 2 - 1, by - 64, 2, 2);
      // 背中の差し込み口：今の型の色
      const MC = { chef: '#ff9a4d', washer: '#9fd8ec', owl: '#c060ff', gardener: '#6ac04a', vault: '#ffd27a', mirror: '#e8f4ff', ballet: '#ffb0d0', siege: '#8a2a2a' }; g.fillStyle = MC[MODES19[n.mode]]; g.fillRect(x - n.face * 32 - 5, by - 44, 10, 24); g.fillStyle = '#1a1a20'; g.fillRect(x - n.face * 32 - 2, by - 40, 4, 16);
      if (n.st === 'swap') { g.fillStyle = `rgba(255,255,255,${.3 + .3 * Math.sin(time * 30)})`; g.fillRect(x - n.face * 32 - 7, by - 46, 14, 28); }
      // 腕：太い鉄の腕
      for (const s2 of [-1, 1]) { g.fillStyle = '#4a4a56'; g.fillRect(x + s2 * 34 - 6, by - 46, 12, 34); g.fillStyle = '#6a6a7a'; g.beginPath(); g.arc(x + s2 * 34, by - 10, 9, 0, 7); g.fill(); }
      if (bt) { g.strokeStyle = 'rgba(255,240,106,.8)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); let px = x - 30 + Math.random() * 60, py = by - 50; g.moveTo(px, py); for (let q = 0; q < 4; q++) { px += (Math.random() - .5) * 20; py += 12; g.lineTo(px, py); } g.stroke(); } }
    }, n.flash > 0);
    if (n.st === 'burnt' && !dead) stars(x, y - 110);
  },
  defeat(n) { bossDown(n); },
};

defineStage(19, {
  build: build19, start: [55, 40], cp: [50.5, 36.6], benches: [[49, 35, 50.5, 36.6], [3, 27, 4.5, 28.6]],
  loot: { '61,35': 'card', '2,43': 'w:blueflamer_10', '45,27': 'card', '21,3': 'goldgear', '16,43': 'card' },
  spawn(E) {
    E(makeChimera, [[24, 33], [38, 36], [30, 41], [20, 40], [8, 35], [10, 14], [16, 8]]);
    E(makeProtodrone, [[34, 29], [42, 33], [22, 36], [6, 29], [14, 12], [56, 38]]);
    E(makeSentry, [[44, 37]]); E(makeBat, [[28, 34], [11, 40]]); E(makeSpider, [[58, 42]]);
  },
  mid: { make: makeHomunculus, at: [12, 11] }, boss: { make: makeProtoking, at: [44, 12] }, arena: ARENA19, needMid: true, stairs: [36, 3],
  lantern: 130, ambient: .38, tint: 'rgba(90,200,150,.05)',
  solid: s19solid, sight: s19sight, tile: s19tile, under: drawBelts19,
  onStart() { S19.flip = 1; S19.vats = {}; S19.arcT = 0; S19.lastW = 'melee'; },
  onRespawn() { },
  update(dt) {
    S19.arcT += dt; S19.lever = Math.max(0, S19.lever - dt);
    // 少女が最後に使った武器の種類（写し取りの人形がまねる）
    if (girl.atk > .03) S19.lastW = 'melee'; else if (bolts.length) S19.lastW = bolts.some(b => b.kind === 'shell') ? 'bomb' : 'gun'; if (typeof bombs !== 'undefined' && bombs.length) S19.lastW = 'bomb';
    // 運び帯：上の者を流す
    const push = (e, r) => { const tx = e.x / TS | 0, ty = (e.y - 4) / TS | 0, b = beltAt19(tx, ty); if (b) move(e, b * 70 * dt, 0, r); };
    if (mode === 'play') push(girl, 6); for (const n of enemies) if (n.hp > 0 && (!isBig(n) || n.kind === 'protoking') && !n.h) push(n, n.kind === 'protoking' ? 28 : 8); /* ボスも運び帯で流れる */
    // 雷の塔：力をためて、組の塔へ雷が走る
    const on = arcOn19(); if (on && !S19.wasOn) { const q = COILS19.map(([[a, b], [c, e]]) => [TC((a + c) / 2), TC((b + e) / 2)]).sort((a, b) => Math.hypot(a[0] - girl.x, a[1] - girl.y) - Math.hypot(b[0] - girl.x, b[1] - girl.y))[0]; sndAt(q[0], q[1], () => { tone(2400, 700, .3, 'sawtooth', .035); noise(.4, .05, 4000); }); shake = Math.max(shake, 3 * hearAt(q[0], q[1])); } S19.wasOn = on;
    S19.force = S19.force || []; COILS19.forEach((pr, i) => { S19.force[i] = Math.max(0, (S19.force[i] || 0) - dt); S19.fcd = S19.fcd || []; S19.fcd[i] = Math.max(0, (S19.fcd[i] || 0) - dt);
      // 少女が塔を叩くと、その組がすぐに放電する（3秒に一度）
      if (mode === 'play' && !S19.fcd[i] && pr.some(([x, y]) => (girl.atk > .03 && Math.hypot(girl.x - TC(x), girl.y - 16 - TC(y) + 20) < 46) || bolts.some(b => Math.hypot(b.x - TC(x), b.y + 14 - TC(y) + 20) < 18))) { S19.force[i] = .5; S19.fcd[i] = 3; tone(2400, 200, .4, 'sawtooth', .05); noise(.3, .06, 4000); } });
    COILS19.forEach(([[ax, ay], [bx, by]], ci) => { if (!(on || S19.force[ci] > 0)) return; const P = [[TC(ax), TC(ay) - 30], [TC(bx), TC(by) - 30]], near = (px, py, r) => { const vx = P[1][0] - P[0][0], vy = P[1][1] - P[0][1], L2 = vx * vx + vy * vy, t = Math.max(0, Math.min(1, ((px - P[0][0]) * vx + (py - P[0][1]) * vy) / L2)); return Math.hypot(P[0][0] + vx * t - px, P[0][1] + vy * t - py) < r; };
      if (mode === 'play' && near(girl.x, girl.y - 30, 18)) hurtGirl(1, girl.x, girl.y - 30);
      for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; if (n.kind === 'protoking') { if (n.st !== 'burnt' && n.burn <= 0 && near(n.x, n.y - 54, 60)) { n.st = 'burnt'; n.t = 0; n.burn = 5; _damage(n, n.maxHp * .06, n.x, n.y - 50, 'heavy'); SFX.slam(); shake = 8; } } else if (!isBig(n) && near(n.x, n.y - 20, 22) && !(n.envHit > time)) { n.envHit = time + .5; damage(n, n.maxHp * .5, n.x, n.y - 20, 'heavy'); } } });
    if (mode !== 'play') return;
    // 水槽：叩くと割れる
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === 'V') { const X = TC(x), Y = TC(y); if (girl.atk > .03 && Math.hypot(girl.x - X, girl.y - 16 - Y) < 44 && S19['vh' + x + y] !== Math.floor(time * 4)) { S19['vh' + x + y] = Math.floor(time * 4); hitVat19(x, y); } for (const b of bolts) if (Math.abs(b.x - X) < 14 && Math.abs(b.y + 14 - Y) < 16 && !b['v' + x + y]) { b['v' + x + y] = 1; b.life = 0; hitVat19(x, y); } }
    // レバー：運び帯の向きを逆に
    const [lx, ly] = [17, 27]; if (S19.lever <= 0 && ((girl.atk > .03 && Math.hypot(girl.x - TC(lx), girl.y - 16 - TC(ly) + 20) < 40))) flip19();
  },
  interact(L) { if (S19.lever <= 0 && Math.hypot(girl.x - TC(17), girl.y - TC(27) - 10) < 44) L.push({ p: [TC(17), TC(27) + 6], act: flip19 }); },
  objs(objs) {
    // 雷の塔
    const ph = coilPhase19(), charge = Math.max(0, (ph - 3.4) / 1.2);
    for (const pair of COILS19) for (const [x, y] of pair) objs.push({ y: (y + 1) * TS, d: () => { const X = TC(x), Y = TC(y); g.fillStyle = '#3a3a46'; g.fillRect(X - 10, Y - 2, 20, 16); g.fillStyle = '#6a4a2a'; for (let k = 0; k < 6; k++) g.fillRect(X - 6, Y - 6 - k * 6, 12, 4); g.fillStyle = '#c8a050'; g.fillRect(X - 7, Y - 40, 14, 3);
      g.fillStyle = `rgba(255,240,106,${.3 + .7 * charge})`; g.beginPath(); g.arc(X, Y - 46, 7 + charge * 3, 0, 7); g.fill(); if (charge > 0 && Math.random() < charge) sparks(X, Y - 46, '#fff06a', 1); } });
    COILS19.forEach(([[ax, ay], [bx, by]], ci) => { if (arcOn19() || (S19.force && S19.force[ci] > 0)) objs.push({ y: 1e5, d: () => { for (const [w, c] of [[6, 'rgba(255,240,106,.3)'], [2, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); let px = TC(ax), py = TC(ay) - 46; g.moveTo(px, py); const N = 10; for (let k = 1; k <= N; k++) { px = TC(ax) + (TC(bx) - TC(ax)) * k / N + (k < N ? (Math.random() - .5) * 18 : 0); py = TC(ay) - 46 + (TC(by) - TC(ay)) * k / N + (k < N ? (Math.random() - .5) * 18 : 0); g.lineTo(px, py); } g.stroke(); } } }); });
    // 水槽：緑の液に、ぼんやりと試作品の影
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === 'V') { const hits = S19.vats[x + ',' + y] || 0; objs.push({ y: (y + 1) * TS, d: () => { const X = x * TS, Y = y * TS; g.fillStyle = '#3a3a46'; g.fillRect(X + 2, Y + 18, TS - 4, 12); g.fillStyle = 'rgba(90,220,160,.45)'; g.fillRect(X + 4, Y - 26, TS - 8, 44); g.fillStyle = 'rgba(20,40,30,.6)'; g.beginPath(); g.ellipse(X + 16, Y - 4 + Math.sin(time + x) * 2, 7, 10, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(220,255,240,.5)'; g.fillRect(X + 7, Y - 24, 2, 36); if (Math.random() < .05) parts.push({ x: X + 8 + Math.random() * 16, y: Y + 10, vx: 0, vy: -20, life: 1, col: 'rgba(200,255,230,.6)', g: -10 }); g.fillStyle = '#5a5a66'; g.fillRect(X + 2, Y - 30, TS - 4, 5);
      if (hits) { g.strokeStyle = '#e8fff4'; g.lineWidth = 1; g.beginPath(); g.moveTo(X + 10, Y - 20); g.lineTo(X + 16, Y - 10); g.lineTo(X + 12, Y); if (hits > 1) { g.moveTo(X + 22, Y - 18); g.lineTo(X + 18, Y - 6); } g.stroke(); } } }); }
    // レバー
    objs.push({ y: TC(27) + 8, d: () => { const X = TC(17), Y = TC(27); g.fillStyle = '#3a3a46'; g.fillRect(X - 8, Y - 6, 16, 14); g.save(); g.translate(X, Y - 2); g.rotate(S19.flip > 0 ? -.6 : .6); g.fillStyle = '#8a8a9a'; g.fillRect(-2, -16, 4, 16); g.fillStyle = '#c83a2a'; g.beginPath(); g.arc(0, -17, 4, 0, 7); g.fill(); g.restore(); } });
    // 壁の設計図：「王の体」
    objs.push({ y: 26 * TS + 1, d: () => { const X = 4 * TS, Y = 26 * TS - 30; g.fillStyle = '#1e3a6a'; g.fillRect(X, Y, 120, 48); g.strokeStyle = 'rgba(200,225,255,.8)'; g.lineWidth = 1; g.strokeRect(X + 3.5, Y + 3.5, 113, 41);
      const cx = X + 40, cy = Y + 26; g.beginPath(); g.rect(cx - 10, cy - 8, 20, 16); g.moveTo(cx - 6, cy - 8); g.lineTo(cx - 6, cy - 16); g.lineTo(cx - 2, cy - 12); g.lineTo(cx, cy - 18); g.lineTo(cx + 2, cy - 12); g.lineTo(cx + 6, cy - 16); g.lineTo(cx + 6, cy - 8); g.moveTo(cx - 10, cy - 4); g.lineTo(cx - 18, cy + 6); g.moveTo(cx + 10, cy - 4); g.lineTo(cx + 18, cy + 6); g.moveTo(cx - 6, cy + 8); g.lineTo(cx - 8, cy + 16); g.moveTo(cx + 6, cy + 8); g.lineTo(cx + 8, cy + 16); g.stroke();
      g.beginPath(); g.arc(cx, cy, 3, 0, 7); g.stroke(); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(X + 66, Y + 10 + k * 8); g.lineTo(X + 110 - (k % 2) * 14, Y + 10 + k * 8); g.stroke(); } g.beginPath(); g.moveTo(cx + 3, cy); g.lineTo(X + 64, Y + 12); g.stroke(); } });
  },
  lights(L) { const c = Math.max(0, (coilPhase19() - 3.4) / 1.2); for (const pair of COILS19) for (const [x, y] of pair) L.push({ x: TC(x), y: TC(y) - 30, r: 40 + c * 60 }); },
  glow(G) { for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === 'V') G.push({ x: TC(x), y: TC(y) - 10, r: 22, c: 'rgba(90,220,160,.18)' }); },
});
function flip19() { S19.flip *= -1; S19.lever = .8; SFX.clank(); tone(300, 200, .3, 'square', .04); }
