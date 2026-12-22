// 夜明けの城 — 面づくりの共通部品（6面から使う）
// 作業台・倒れたときのやり直し・ボス戦の始まり・ボスを倒したあとの階段・明かり、を一か所にまとめる。
'use strict';
const SK = { n: 0, cp: [0, 0], bossOn: false, bossDead: false, deadT: 0, stairs: false, D: null };
const TC = v => (v + .5) * TS; // マスの中心
function fillM(m, x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m[y]) m[y][x] = c; }
function blankMap(W, H) { return Array.from({ length: H }, () => Array(W).fill('#')); }
// 部屋：上の1列が壁、その下が床
function room(m, x0, y0, x1, y1) { fillM(m, x0, y0, x1, y0, 'w'); fillM(m, x0, y0 + 1, x1, y1, '.'); }
const inRect = (px, py, r) => px >= r[0] * TS && px <= (r[2] + 1) * TS && py >= r[1] * TS && py <= (r[3] + 1) * TS;
function floorTile(gg, x, y, tint) { const i = ATLAS.tiles['floor' + (x * 5 + y * 11) % 6]; gg.drawImage(IMG.tiles, (i % 8) * TS, (i / 8 | 0) * TS, TS, TS, x * TS, y * TS, TS, TS); if (tint) { gg.fillStyle = tint; gg.fillRect(x * TS, y * TS, TS, TS); } }
function stairsTile(gg, x, y) { floorTile(gg, x, y); for (let k = 0; k < 5; k++) { gg.fillStyle = k % 2 ? '#3a3040' : '#5a5068'; gg.fillRect(x * TS + 2, y * TS + 2 + k * 6, 28, 6); } }
const bossOf = () => enemies.find(e => FOES[e.kind] && FOES[e.kind].boss && e.hp > 0) || enemies.find(e => FOES[e.kind] && FOES[e.kind].boss);
// ボスを倒したとき（各ボスの defeat から呼ぶ）
function bossDown(n) { SFX.boom(); shake = 12; n.st = 'down'; SK.bossDead = true; SK.deadT = 0; fshots.length = 0; hazards.length = 0; pend.length = 0; for (const e of enemies) if (e.minion && e.hp > 0) e.hp = 0; }

// ---- 少女が鈍る（冷気・雪玉・ガスなど）：girl.slowT 秒のあいだ足が遅くなる ----
const _spdMulK = spdMul;
spdMul = function () { return _spdMulK() * (girl.slowT > 0 ? .55 : 1); };
// 雪玉など、当たると鈍る敵の弾（fshot の slow）
const _hurtK = hurtGirl;
hurtGirl = function (amt, fx2, fy) { return _hurtK(amt, fx2, fy); };

// ---- 火を運ぶ：炭火の台（h）で E を押すと、燃える炭を持つ。氷の塊・樽の山などに使う ----
function carryDraw() { if (!girl.coal || mode !== 'play') return; const x = girl.x + 8, y = girl.y - 50 + Math.sin(time * 6); g.fillStyle = '#3a2418'; g.fillRect(x - 4, y, 8, 5); g.fillStyle = (time * 10 | 0) % 2 ? '#ffd166' : '#ff7a3d'; g.beginPath(); g.moveTo(x - 4, y); g.quadraticCurveTo(x, y - 12, x + 4, y); g.fill(); }
function brazierTile(gg, x, y) { floorTile(gg, x, y); }
function brazierDraw(x, y, lit = true) {
  const X = TC(x), Y = (y + 1) * TS - 4; g.fillStyle = '#3a3440'; g.fillRect(X - 3, Y - 14, 6, 14); g.fillStyle = '#5a5060'; g.fillRect(X - 11, Y - 20, 22, 7); g.fillStyle = '#2a1a12'; g.fillRect(X - 9, Y - 22, 18, 3);
  if (lit) for (let k = 0; k < 3; k++) { g.fillStyle = k === 1 ? '#ffd166' : '#ff7a3d'; const fx2 = X - 6 + k * 6, h = 8 + Math.sin(time * 9 + k * 2) * 3; g.beginPath(); g.moveTo(fx2 - 4, Y - 21); g.quadraticCurveTo(fx2, Y - 21 - h * 2, fx2 + 4, Y - 21); g.fill(); }
}
// 塊（同じ文字がつながった所）をまとめて消す
function clearGroup(tx, ty, ch, to = '.') { const st = [[tx, ty]], seen = new Set(); let n = 0; while (st.length) { const [x, y] = st.pop(), k = x + ',' + y; if (seen.has(k) || at(x, y) !== ch) continue; seen.add(k); MAP[y][x] = to; n++; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) st.push([x + dx, y + dy]); } dirty = true; return n; }
function adjTile(ch, R = 1) { const gx = girl.x / TS | 0, gy = (girl.y - 6) / TS | 0; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (at(gx + dx, gy + dy) === ch) return [gx + dx, gy + dy]; return null; }

// ================= 面をひとつ定義する =================
// D: build, start:[x,y], cp:[x,y], benches:[[bx,by,cpx,cpy]], loot, spawn(E), mid:{make,at:[x,y]}, boss:{make,at:[x,y]}, arena:[x0,y0,x1,y1], needMid,
//    stairs:[x,y], lantern, tint, solid, sight, tile, under, objs, lights, glow, drawGlow, interact, birdTargets, explode, update, onStart, onRespawn
// 炭火の台の場所：面が変わったときだけ数え直す（毎コマ面じゅうを探さない）
let coalL = [], coalM = null, coalV = -1;
function coals() { if (coalM !== MAP || coalV !== window.GROUND_V) { coalM = MAP; coalV = window.GROUND_V; coalL = []; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === 'h') coalL.push([x, y]); } return coalL; }
function defineStage(n, D) {
  (window.STAGE_D = window.STAGE_D || {})[n] = D; // 後から面の作りを足せるように（wing2.js）
  window['startStage' + n] = function () {
    STAGE = n; MAP = D.build(); MW = MAP[0].length; MH = MAP.length; SK.D = D;
    for (const k of Object.keys(HOOK)) delete HOOK[k];
    Object.assign(SK, { n, cp: D.cp.slice(), bossOn: false, bossDead: false, deadT: 0, stairs: false, gotKey: false });
    girl.coal = false; girl.slowT = 0;
    HOOK.solid = (c, x, y) => c === 'U' ? false : c === 'h' ? true : D.solid ? D.solid(c, x, y) : undefined;
    HOOK.sight = (c, x, y) => c === 'U' || c === 'h' ? false : D.sight ? D.sight(c, x, y) : undefined;
    HOOK.tile = (gg, x, y, c) => c === 'U' ? (stairsTile(gg, x, y), true) : c === 'h' ? (floorTile(gg, x, y, D.floorTint), true) : D.tile ? (D.tile(gg, x, y, c) || (!'#wMnBmTLGKREDsSpr|gxdZqJ'.includes(c) && c !== '.' && D.tile(gg, x, y, '.'))) : false;
    if (D.under) HOOK.drawUnder = D.under; if (D.back) HOOK.drawBack = D.back;
    HOOK.objs = objs => { for (const [x, y] of coals()) { const X = x, Y = y; objs.push({ y: (Y + 1) * TS, d: () => brazierDraw(X, Y) }); } objs.push({ y: girl.y + 1, d: carryDraw }); if (D.objs) D.objs(objs); };
    HOOK.loot = D.loot || {};
    HOOK.groundAfter = gg => { if (D.tint) { gg.fillStyle = D.tint; gg.fillRect(0, 0, MW * TS, MH * TS); } };
    HOOK.interact = (L, P) => {
      for (const b of D.benches) L.push({ p: P(b[0] + .5, b[1] + 1.2), act: () => { SK.cp = [b[2], b[3]]; workbench(); }, bench: true });
      // 炭火の台：燃える炭を持つ
      if (!girl.coal) { const h = adjTile('h'); if (h) L.push({ p: [TC(h[0]), (h[1] + 1) * TS + 6], act: () => { girl.coal = true; SFX.pick(); tone(300, 600, .2, 'triangle', .04); } }); }
      if (D.interact) D.interact(L, P);
    };
    if (D.birdTargets) HOOK.birdTargets = D.birdTargets;
    HOOK.lights = L => {
      L.push({ x: girl.x, y: girl.y - 14, r: typeof D.lantern === 'function' ? D.lantern() : D.lantern || 80 });
      if (girl.coal) L.push({ x: girl.x + 8, y: girl.y - 50, r: 60 });
      for (const [x, y] of coals()) L.push({ x: TC(x), y: y * TS + 10, r: 90 });
      if (D.lights) D.lights(L);
      const b = bossOf(); if (b && b.st !== 'sleep' && SK.bossOn) L.push({ x: b.x, y: b.y - 30, r: 150 });
    };
    HOOK.glow = G => { for (const [x, y] of coals()) G.push({ x: TC(x), y: y * TS + 6, r: 50, c: 'rgba(255,140,60,.25)' }); if (SK.stairs) G.push({ x: TC(D.stairs[0]), y: TC(D.stairs[1]), r: 60, c: 'rgba(255,220,150,.3)' }); if (D.glow) D.glow(G); };
    if (D.drawGlow) HOOK.drawGlow = D.drawGlow;
    // 部屋のほの明るさ：暗い所の暗さの上限（地下は 200。数が小さいほど明るい）
    HOOK.ambA = D.ambient ? Math.round(200 - D.ambient * 90) : 0;
    HOOK.hud = () => { };
    if (D.explode) HOOK.explode = D.explode;
    HOOK.respawn = () => {
      girl.x = SK.cp[0] * TS; girl.y = SK.cp[1] * TS; girl.maxHp = maxHp(); girl.hp = girl.maxHp; girl.inv = 1.5; girl.dir = 'down'; girl.kx = girl.ky = 0; girl.coal = false; girl.slowT = 0;
      if (bird.st !== 'broken') { bird.st = 'shoulder'; bird.cd = 0; }
      if (window.resetMids) resetMids();
      if (!SK.bossDead) { for (let i = enemies.length - 1; i >= 0; i--) if ((FOES[enemies[i].kind] && FOES[enemies[i].kind].boss) || enemies[i].minion || enemies[i].bossPart) enemies.splice(i, 1); const B = D.boss.make(TC(D.boss.at[0]), TC(D.boss.at[1])); enemies.push(B); if (D.boss.parts) D.boss.parts(B); SK.bossOn = false; }
      if (D.onRespawn) D.onRespawn();
      bolts.length = 0; rings.length = 0; bombs.length = 0; dirty = true; mode = 'intro'; fade = 1;
    };
    HOOK.update = dt => {
      if (girl.slowT > 0) girl.slowT -= dt;
      if (D.update) D.update(dt);
      if (mode !== 'play') return;
      if (!SK.bossOn && !SK.bossDead && inRect(girl.x, girl.y, D.arena) && (!D.needMid || S.mid[n])) { SK.bossOn = true; if (D.onBoss) D.onBoss(); }
      if (SK.bossDead) { SK.deadT += dt; if (SK.deadT > 2.5 && !SK.stairs && (!D.needKey || SK.gotKey)) { SK.stairs = true; MAP[D.stairs[1]][D.stairs[0]] = 'U'; dirty = true; SFX.gate(); for (let k = 0; k < 5; k++) tone(392 * [1, 1.25, 1.5, 2, 1.5][k], 392, .7, 'triangle', .05, k * .3); } }
      if (SK.stairs && Math.abs(girl.x - TC(D.stairs[0])) < 14 && Math.abs(girl.y - (D.stairs[1] + .8) * TS) < 14) askExit();
    };
    ground = null; dirty = true; scanLights(); scanTrays(); S.trays = {}; S.propHit = {}; S.kegs = {};
    enemies.length = 0; pickups.length = 0; bolts.length = 0; bombs.length = 0; rings.length = 0; fires.length = 0; fshots.length = 0; hazards.length = 0; pend.length = 0;
    if (window.resetMids) resetMids();
    const E = (f, list) => { for (const [x, y] of list) enemies.push(f(TC(x), TC(y))); };
    D.spawn(E);
    if (D.mid) enemies.push(D.mid.make(TC(D.mid.at[0]), TC(D.mid.at[1])));
    const B = D.boss.make(TC(D.boss.at[0]), TC(D.boss.at[1])); enemies.push(B); if (D.boss.parts) D.boss.parts(B);
    if (D.onStart) D.onStart();
    girl.x = TC(D.start[0]); girl.y = TC(D.start[1]); girl.dir = 'right'; girl.kx = girl.ky = 0; girl.hp = girl.maxHp;
    if (bird.st !== 'broken') bird.st = 'shoulder';
    S.checkpoint = 'bench'; S.bossLock = false; cam.x = 0; cam.y = 0; mode = 'intro'; fade = 1;
  };
}

// ---- 当たると鈍る雪玉など：fshot に slow を付ける ----
const _foesUpdK = foesUpdate;
foesUpdate = function (dt) {
  for (const s of fshots) if (s.slow && !s.slowDone && mode === 'play' && Math.hypot(girl.x - s.x, girl.y - 16 - s.y) < s.r + 5 && !(girl.inv > 0)) { s.slowDone = true; girl.slowT = Math.max(girl.slowT || 0, s.slow); }
  return _foesUpdK(dt);
};
// 少女が鈍っているときは、足元に青い霜
const _drawGirlK = drawGirl;
drawGirl = function () { _drawGirlK(); if (girl.slowT > 0 && mode === 'play') { g.fillStyle = 'rgba(168,232,255,.5)'; for (let k = 0; k < 5; k++) g.fillRect(girl.x - 10 + k * 5, girl.y - 2 - ((k * 7 + (time * 20 | 0)) % 6), 2, 2); } };

// ---- 共通の小さな絵 ----
function crack(x, y, s = 1) { g.strokeStyle = 'rgba(20,14,10,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 6 * s, y - 8 * s); g.lineTo(x, y); g.lineTo(x + 4 * s, y + 8 * s); g.stroke(); }

// 時止め（カード）：敵が止まる（呼び出しも止まる）。いちばん外側で包む
{ const _uE = updateEnemy; updateEnemy = function (n, dt) { if (window.TSTOP > 0 && n.hp > 0) return; return _uE(n, dt); }; }
