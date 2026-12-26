// 夜明けの城 — 29面のボスラッシュ：1〜27面の全ボス（隠しボスも）が、四、五体ずつまとめて出てくる
//   形態変化のあるボス（10・20・27面）は最終形態だけ。昔のボスは、もともとの部屋の広さを前提に動くので、
//   戦いのあいだだけ、部屋の範囲を表す配列を踊り場のものに差し替える（homeOn／homeOff）
'use strict';
// at 踊り場（0〜4）、L [種類, …]
const WAVE29 = [
  { at: 0, L: ['boss', 'pboss', 'tboss', 'colossus', 'mossguard'] },
  { at: 1, L: ['driller', 'frostworks', 'priest', 'moonserpent', 'brewer'] },
  { at: 2, L: ['gatekeeper', 'winch', 'pierrot', 'chef', 'washer'] },
  { at: 3, L: ['owl', 'gardener', 'rootking', 'vaultlord'] },
  { at: 3, L: ['mirrorwitch', 'ballerina', 'dragonbloom', 'warmachine'] },
  { at: 4, L: ['crowking', 'protoking', 'tinkerer', 'lookout', 'grandbell'] },
  { at: 4, L: ['dialmaster', 'stormdragon', 'cagequeen', 'gardenheart', 'kingblade'] },
];
const RUSHK = WAVE29.flatMap(w => w.L), HP29 = i => 6000 + 350 * i;
const HOME29 = () => [ARENA6, ARENA7, ARENA8, ARENA11, ARENA12, ARENA13, ARENA14, ARENA15, ARENA16, ARENA17, ARENA18, ARENA19, ARENA20, AR24, AR25, AR26, AR27, STAGE10, HID[4].arena, HID[14].arena];
let homeSave = null;
function homeOn(R) { homeOff(); const H = HOME29(); homeSave = { a: H.map(q => q.slice()), c: C27.slice(), s: SPOTS16.map(q => q.slice()), k: [CX20, CY20, RX20, RY20] }; for (const q of H) for (let i = 0; i < 4; i++) q[i] = R[i]; const x = (R[0] + R[2] + 1) / 2 * TS, y = (R[1] + R[3] + 1) / 2 * TS; C27[0] = x; C27[1] = y; { const cx = (R[0] + R[2]) >> 1, cy = (R[1] + R[3]) >> 1;[[-9, -4], [-9, 4], [9, -4], [9, 4], [0, 0]].forEach(([a, b], i) => { SPOTS16[i][0] = cx + a; SPOTS16[i][1] = cy + b; }); } CX20 = x; CY20 = y; RX20 = (R[2] - R[0] + 1) / 2 * TS; RY20 = (R[3] - R[1] + 1) / 2 * TS; }
function homeOff() { if (!homeSave) return; const H = HOME29(); H.forEach((q, i) => homeSave.a[i].forEach((v, k) => q[k] = v)); C27[0] = homeSave.c[0]; C27[1] = homeSave.c[1]; homeSave.s.forEach((q, i) => { SPOTS16[i][0] = q[0]; SPOTS16[i][1] = q[1]; });[CX20, CY20, RX20, RY20] = homeSave.k; homeSave = null; }
// ほかの面を始める前に、必ず元へ戻す
for (const k of Object.keys(window)) if (/^startStage[\d.]+$/.test(k)) { const f = window[k]; window[k] = function () { homeOff(); return f.apply(this, arguments); }; }
const rush = () => STAGE === 29 ? enemies.filter(e => e.r29 && e.hp > 0) : [];
const WAKE29 = { boss: 'wake', pboss: 'wake', tboss: 'wake', colossus: 'wake', driller: 'wake' }; // ほかは、眠りから自分で起きる
const FIN29 = { tinkerer: n => { n.giant = 1; n.form = 3; n.gform = 3; n.sit = 1; n.landed = 1; n.st = 'gidle'; S20.plugs = []; S20.king = 'out'; }, kingblade: n => { n.giant = 1; n.form = 3; n.other = n.twin = null; n.st = 'idle'; }, pierrot: n => { n.mad = 1; n.st = 'snap'; }, winch: n => { n.st = 'wake'; }, tboss: n => { n.st = 'walk'; n.stopT = 1e9; }, mossguard: n => { n.st = 'roar'; }, rootking: n => { n.st = 'roar'; } };
function bornRush(k, x, y, hp) { const nE = enemies.length, n = window['make' + (PNAME[k] || k[0].toUpperCase() + k.slice(1))](x, y); enemies.length = nE; Object.assign(n, { x, y, hx: x, hy: y, hp, maxHp: hp, r29: 1, twin: null, t: 0 }); if (n.cx !== undefined) { n.cx = x; n.cy = y; } if (FIN29[k]) FIN29[k](n); enemies.push(n); return n; }
// 床を書きかえる技（26面の心臓が床を落とすなど）は、もとの面の側で床を戻していた。ここでは穴が空いたままになり、
// 誰も動けなくなるので、床は落とさない。念のため、踊り場の床は毎コマ元の形と見くらべて直す
{ const d0 = dropT; dropT = function (L, t) { return STAGE === 29 ? 0 : d0(L, t); }; }
let floor29 = null;
const floorKeep = R => { floor29 = { R, m: MAP.slice(R[1], R[3] + 1).map(q => q.slice(R[0], R[2] + 1)) }; };
function floorFix() { if (!floor29) return; const { R, m } = floor29; let c = 0; for (let y = R[1]; y <= R[3]; y++) for (let x = R[0]; x <= R[2]; x++) { const w = m[y - R[1]][x - R[0]], h = MAP[y][x]; if (h !== w && !(h === '.' && 'coku'.includes(w))) { MAP[y][x] = w; c = 1; } } if (c) { dirty = true; reachT = -1; } }
function callRush(w) { const W = WAVE29[w], R = land29(W.at), N = W.L.length, mx = (R[0] + R[2] + 1) / 2 * TS, sp = (R[2] - R[0] - 5) / Math.max(1, N - 1) * TS; homeOn(R); floorKeep(R); rushFxClear(); S29.cur = 1; reachT = -1; W.L.forEach((k, q) => { const x = mx + (q - (N - 1) / 2) * sp, y = TC(R[1] + (q % 2 ? 6 : 4)); bornRush(k, x, y, HP29(w)); for (let e = 0; e < 26; e++) { const a = e * .2417; parts.push({ x: x + Math.cos(a) * 80, y: y - 20 + Math.sin(a) * 54, vx: -Math.cos(a) * 140, vy: -Math.sin(a) * 90, life: .6, col: e % 2 ? '#ffb060' : '#8ac8ff', g: 0, s: 4 }); } }); SFX.alert(); shake = 11; tone(120, 60, 1.2, 'sawtooth', .08); }
function rushOff() { floorFix(); floor29 = null; reachT = -1; homeOff(); rushFxClear(); for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].r29 || S29.cur && (enemies[i].minion || enemies[i].bossPart)) enemies.splice(i, 1); S29.cur = 0; S29.wait = 0; girl.tsT = 0; fshots.length = hazards.length = pend.length = 0; }
function rushTick(dt) {
  if (girl.tsT > 0 && (girl.tsT = Math.max(0, girl.tsT - dt)) === 0) TSTOP = 0; // 少女の時を止める技が残っていても、必ず解ける
  if (S29.clr >= WAVE29.length) return; const W = WAVE29[S29.clr], R = land29(W.at);
  if (!S29.cur) { if (!S29.ped && S29.open >= W.at && inRect(girl.x, girl.y, [R[0], R[1], R[2], R[3] - 2])) { S29.wait += dt; if (S29.wait > .5) { S29.wait = 0; callRush(S29.clr); } } return; }
  floorFix(); if (!rush().length) { floor29 = null; S29.cur = 0; S29.clr++; homeOff(); rushFxClear(); for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].kind !== 'gategiant') enemies.splice(i, 1); fshots.length = hazards.length = pend.length = 0; later(.8, () => STAGE === 29 && offer29(W.at)); return; }
  if (!inRect(girl.x, girl.y, [R[0] - 1, R[1] - 2, R[2] + 1, R[3] + 3])) return rushOff();
  rushFx(dt);
  // 踊り場の外へは出さない
  for (const n of rush()) { if (n.kind === 'dialmaster') { n.fp = 9; n.sT = time; n.und = 1; S23.stop = 0; if (n.P) for (const q of n.P) { q[0] = DG(q[0], (R[0] + 1) * TS, R[2] * TS); q[1] = DG(q[1], (R[1] + 1) * TS, (R[3] + .8) * TS); } } if (n.kind === 'tboss') { n.stopT = 99; if (n.st === 'wind' || n.st === 'stop') { n.st = 'walk'; n.cd = 1; } } /* 時は止めさせない */}
}
const inHall29 = n => { if (!S29.cur || S29.clr >= WAVE29.length) return; const R = land29(WAVE29[S29.clr].at); n.x = DG(n.x, (R[0] + 1) * TS, R[2] * TS); n.y = DG(n.y, (R[1] + 1) * TS, (R[3] + .8) * TS); };
// 動かしているあいだだけ「ボス戦の最中」にする。眠っていたら起こす。手下は全部で三体まで
{ const u0 = updateEnemy; updateEnemy = function (n, dt) { if (!n.r29 || STAGE !== 29) return u0(n, dt); if (n.hp <= 0) return; const b = SK.bossOn, l = S.bossLock, nE = enemies.length; SK.bossOn = true; S.bossLock = true; try { if (n.st === 'sleep') { const w = WAKE29[n.kind]; if (w) { n.st = w; n.t = 0; } } u0(n, dt * .85); } finally { SK.bossOn = b; S.bossLock = l; } inHall29(n); if (enemies.length > nE && !S29.cur) enemies.length = nE; else if (enemies.length > nE) { let c = 0; for (let i = 0; i < enemies.length; i++) if (enemies[i].minion && enemies[i].hp > 0 && ++c > 3) enemies.splice(i--, 1); } }; }
{ const f0 = defeat; defeat = function (n) {
  if (!n.r29 || STAGE !== 29) return f0(n); if (n.done29) return; n.done29 = 1; n.hp = 0; n.st = 'dead'; n.t = 0; SFX.boom(); shake = 11;
  const x = n.x, y = n.y; lootMats(n, 10, 40); if (LKR(DROP_P.midGold)) drop('goldgear', x, y + 20, 2); if (LKR(DROP_P.midCard * .6)) drop(rollCard(), x + 20, y + 14, 1); for (const [k, p] of FAVOR[n.kind] || []) if (LKR(p * .6)) { const it = favorItem(k); if (it) drop(it, x + RU(-24, 24), y + 16, 1); }
  rings.push({ x, y: y - 20, r: 120, t: 0, dur: .5, wave: true }); for (let k = 0; k < 46; k++) parts.push({ x: x + RU(-30, 30), y: y - RU(0, 70), vx: RU(-60, 60), vy: RU(-140, -30), life: 1, col: k % 2 ? '#ffd890' : '#a8d8ff', g: -20, s: 3 }); S.kills = S.kills || {}; S.kills[n.kind] = (S.kills[n.kind] || 0) + 1; later(.01, () => { const q = enemies.indexOf(n); if (q >= 0) enemies.splice(q, 1); }); }; }
// 体力：頭の上に一本ずつ、画面の上には全員ぶんを合わせた一本
function rushObjs(objs) { if (S29.cur) rushFxObjs(objs); { const n = rush().find(e => e.kind === 'dialmaster' && e.st === 'skip' && e.P); if (n) objs.push({ y: -8e4, d: () => { for (const [c, w] of [[`rgba(255,70,90,${.3 + .25 * Math.sin(time * 22)})`, 44], ['rgba(255,220,220,.8)', 2]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); n.P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.lineCap = 'butt'; g.lineJoin = 'miter'; } } }); } for (const n of rush()) { const h = enemyHitbox(n), X = h.x > -900 ? h.x : n.x, Y = Math.max(cam.y + 24, (h.x > -900 ? h.y - h.r : n.y - 60) - 16); if (!seenU(n.x, n.y, 90)) continue; objs.push({ y: 9.2e6, d: () => { g.fillStyle = 'rgba(16,10,22,.8)'; g.fillRect(X - 27, Y, 54, 7); g.fillStyle = '#d0404a'; g.fillRect(X - 25, Y + 2, 50 * Math.max(0, n.hp / n.maxHp), 3); } }); } }
function rushHud() { const W = S29.cur && WAVE29[S29.clr]; if (!W) return; const N = W.L.length, w = (204 - (N - 1) * 4) / N; W.L.forEach((k, i) => { const n = enemies.find(e => e.r29 && e.kind === k && e.hp > 0), x = VW / 2 - 102 + i * (w + 4); g.fillStyle = 'rgba(10,10,18,.75)'; g.fillRect(x, 10, w, 8); g.fillStyle = n ? '#c02c40' : '#4a4658'; g.fillRect(x + 2, 12, n ? (w - 4) * Math.max(0, n.hp / n.maxHp) : w - 4, 4); }); }
{ const b0 = bossBarDraw; bossBarDraw = function () { if (STAGE === 29 && S29.cur) return; return b0.apply(this, arguments); }; for (const k of RUSHK) if (FOES[k] && FOES[k].bars) { const f = FOES[k].bars; FOES[k].bars = n => { if (!n.r29) f(n); }; } }
// ================= 昔のボスの攻撃の後始末 =================
// 落ちる氷・炎・茨・墨・水・落雷・降る剣など、もとの面の側で動かしていたものを、ここでも同じように動かす（もとの面からの写し）
function rushFx(dt) { const fz = window.TSTOP > 0, frozen = fz;
  for (let i = S2.shots.length - 1; i >= 0; i--) {
    const s = S2.shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    let gone = s.life <= 0 || blocksSight(s.x / TS | 0, (s.y + 14) / TS | 0);
    if (!gone && mode === 'play' && Math.hypot(girl.x - s.x, girl.y - 16 - s.y) < 9) { hurtGirl(1, s.x - s.vx * .1, s.y - s.vy * .1); gone = true; }
    if (gone) { for (let k = 0; k < 4; k++) sparks(s.x, s.y, '#9fd8ec', 1); S2.shots.splice(i, 1); }
  }
  for (let i = S6.ice.length - 1; i >= 0; i--) { const r = S6.ice[i], was = r.t < r.warn; r.t += dt; if (was && r.t >= r.warn) { sndAt(r.x, r.y, SFX.thunk); for (let q = 0; q < 8; q++) sparks(r.x, r.y - 4, '#dff2ff', 1); if (Math.hypot(girl.x - r.x, (girl.y - r.y) * 1.3) < 18) hurtGirl(1, r.x, r.y - 10); } if (r.t > r.warn + 2) S6.ice.splice(i, 1); }
  for (const p of S8.puffs) { p.t += dt; if (Math.hypot(girl.x - p.x, girl.y - p.y) < p.r) girl.slowT = Math.max(girl.slowT || 0, .6); }
  for (let i = S8.puffs.length - 1; i >= 0; i--) if (S8.puffs[i].boom || S8.puffs[i].t > S8.puffs[i].life) S8.puffs.splice(i, 1);
  for (let i = S11.fires.length - 1; i >= 0; i--) { const f = S11.fires[i]; f.t += dt; if (mode === 'play' && Math.hypot(girl.x - f.x, (girl.y - f.y) * 1.3) < 16) hurtGirl(1, f.x, f.y); if (f.t > f.life) S11.fires.splice(i, 1); }
  if (S12.held > 0) { S12.held -= dt; if (girl.atk > .18 && !S12.mash) { S12.held -= .32; S12.mash = 1; } if (!(girl.atk > .18)) S12.mash = 0; if (S12.held <= 0) unstickGirl12(); if (!S12.holder || S12.holder.hp <= 0) S12.held = 0; }
  if (S13.ink) { for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const v = S13.ink[y][x]; if (v > 0 && v < 1e8) S13.ink[y][x] = v - dt; } if (mode === 'play' && inkAt(girl.x / TS | 0, (girl.y - 4) / TS | 0)) { girl.slowT = Math.max(girl.slowT || 0, .35); if (Math.random() < .2) parts.push({ x: girl.x + (Math.random() - .5) * 10, y: girl.y - 2, vx: 0, vy: -10, life: .3, col: 'rgba(40,30,80,.7)', g: 0 }); } }
  for (let i = S14.thorns.length - 1; i >= 0; i--) { const th = S14.thorns[i]; th.t += dt;
      if (mode === 'play' && Math.hypot(girl.x - th.x, girl.y - th.y) < 18) { hurtGirl(1, th.x, th.y); girl.slowT = Math.max(girl.slowT || 0, .5); }
      if (girl.atk > .03 && Math.hypot(girl.x - th.x, girl.y - 16 - (th.y - 12)) < 46 && th.hitT !== Math.floor(time * 4)) { th.hitT = Math.floor(time * 4); th.hp--; for (let k = 0; k < 4; k++) parts.push({ x: th.x, y: th.y - 10, vx: (Math.random() - .5) * 60, vy: -40, life: .5, col: '#4a7a2a', g: 80 }); }
      for (const b of bolts) if (Math.hypot(b.x - th.x, b.y + 14 - th.y) < 16) { th.hp -= b.fire || b.kind === 'jet' ? 3 : 1; b.life = 0; }
      if (flames.some(f => Math.hypot(f.x - th.x, f.y - th.y) < 20)) th.hp = 0;
      if (th.hp <= 0 || th.t > 40) { S14.thorns.splice(i, 1); for (let k = 0; k < 8; k++) parts.push({ x: th.x, y: th.y - 8, vx: (Math.random() - .5) * 80, vy: -50, life: .6, col: '#6a5a2a', g: 80 }); } }
  for (let i = S18.balls.length - 1; i >= 0; i--) { const b = S18.balls[i]; b.y += b.vy * dt; if (Math.random() < .6) parts.push({ x: b.x + (Math.random() - .5) * 6, y: b.y - 10, vx: 0, vy: -20, life: .4, col: 'rgba(160,160,160,.5)', g: -10 });
      if (mode === 'play' && Math.abs(girl.x - b.x) < 16 && Math.abs(girl.y - 12 - b.y) < 16) hurtGirl(2, b.x, b.y - 20);
      for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep' || b.hit.has(n)) continue; const h = enemyHitbox(n); if (Math.abs(h.x - b.x) < h.r + 10 && Math.abs(h.y - b.y) < h.r + 12) { b.hit.add(n);
        if (n.kind === 'warmachine') { _damage(n, n.maxHp * .05, b.x, b.y, 'heavy'); n.st = 'stagger'; n.t = 0; SFX.slam(); shake = 10; b.y = 1e9; break; }
        else if (isBig(n)) _damage(n, n.maxHp * .03, b.x, b.y, 'heavy'); else _damage(n, n.maxHp * 2, b.x, b.y, 'heavy'); } }
      if (b.y >= b.L || b.y > MH * TS) { S18.balls.splice(i, 1); for (let k = 0; k < 10; k++) parts.push({ x: b.x, y: Math.min(b.y, b.L), vx: (Math.random() - .5) * 100, vy: -Math.random() * 60, life: .5, col: '#8a7a6a', g: 120 }); sndAt(b.x, Math.min(b.y, b.L), SFX.thunk); } }
  for (let i = RV.length - 1; i >= 0; i--) { const r = RV[i]; if (!fshots.includes(r.s)) { RV.splice(i, 1); continue; } if (frozen) continue; r.t += dt; const k = r.t < .95 ? 1 : r.t < 1.45 ? 0 : -1.25; r.s.vx = r.vx * k; r.s.vy = r.vy * k; if (r.t > 2.5) r.s.life = 0; }
  for (let i = R24.str.length - 1; i >= 0; i--) { const s = R24.str[i]; s.t += dt; if (s.t >= s.T) { R24.str.splice(i, 1); hit24(s); } }
  for (let i = R24.el.length - 1; i >= 0; i--) if ((R24.el[i].t += dt) > .45) R24.el.splice(i, 1);
  for (let i = ORB24.length - 1; i >= 0; i--) { const o = ORB24[i]; o.t += dt; if (Math.hypot(girl.x - o.x, girl.y - 8 - o.y) < 18) hurtGirl(1, o.x, o.y); if (o.t > 1.7) { ORB24.splice(i, 1); ringShot(o.x, o.y - 10, 5, 170, i, { col: '#fff07a', r: 4, life: 1.6 }); } }
  for (let i = RAIN27.length - 1; i >= 0; i--) { const s = RAIN27[i]; if (fz) continue; const was = s.t; s.t += dt; if (was < 0 && s.t >= 0) { if (Math.hypot(girl.x - s.x, (girl.y - s.y) / .75) < 27) hurtGirl(2, s.x, s.y - 10); puffU(s.x, s.y, 4, '#d8c8b8', 60, 80); if (i % 3 === 0) SFX.thunk(); } if (s.t > .8) RAIN27.splice(i, 1); }
  for (let i = cutQ.length - 1; i >= 0; i--) { if (fz) continue; cutQ[i].t += dt; if (cutQ[i].T ? cutQ[i].t >= 0 : cutQ[i].t > .5) cutQ.splice(i, 1); }
  pans11(dt); zapUpdate12(dt); candyTick29(dt);
  { S17.ph += dt; const b = beatNo17(); S17.beatHit = b !== S17.prev; S17.prev = b; }
  S27.orb += dt * 1.5; if (S20.rocks) S20.rocks.length = 0; if (R24.arc && (R24.arc.t += dt) > .5) R24.arc = null;
}
function rushFxObjs(objs) {
  for (const s of S2.shots) objs.push({ y: s.y + 16, d: () => { g.fillStyle = '#9fd8ec'; g.fillRect(s.x - 2, s.y - 2, 5, 5); g.fillStyle = '#e8f8ff'; g.fillRect(s.x - 1, s.y - 1, 2, 2); g.fillStyle = 'rgba(159,216,236,.5)'; g.fillRect(s.x - s.vx * .03 - 1, s.y - s.vy * .03 - 1, 3, 3); } });
  for (const r of S6.ice) objs.push({ y: r.y + 2, d: () => { const k = Math.min(1, r.t / r.warn); if (r.t < r.warn) { g.fillStyle = `rgba(0,0,0,${.15 + .4 * k})`; g.beginPath(); g.ellipse(r.x, r.y, 5 + 10 * k, 3 + 4 * k, 0, 0, 7); g.fill(); const fy = r.y - 200 * (1 - k); g.fillStyle = '#c8e8ff'; g.beginPath(); g.moveTo(r.x - 4, fy - 24); g.lineTo(r.x + 4, fy - 24); g.lineTo(r.x, fy); g.closePath(); g.fill(); } else { g.fillStyle = 'rgba(200,232,255,.7)'; g.fillRect(r.x - 6, r.y - 2, 12, 3); } } });
  for (const q of S11.pans) objs.push({ y: q.cake ? (q.ty || q.y) : q.y + 40, d: () => { if (q.cake) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(q.tx, q.ty, 12, 4, 0, 0, 7); g.fill(); g.save(); g.translate(q.x, q.y); g.rotate(q.t * 12); g.fillStyle = '#c8823a'; g.beginPath(); g.ellipse(0, 0, 12, 7, 0, 0, 7); g.fill(); g.fillStyle = '#e8a85a'; g.beginPath(); g.ellipse(-2, -2, 7, 4, 0, 0, 7); g.fill(); g.restore(); for (let k = 0; k < 2; k++) parts.push({ x: q.x, y: q.y, vx: (Math.random() - .5) * 30, vy: 20, life: .3, col: '#ff8a3d', g: 0 }); }
      else { g.save(); g.translate(q.x, q.y); g.rotate(q.t * 16); g.fillStyle = '#8a8a9a'; g.beginPath(); g.ellipse(0, 0, 16, 8, 0, 0, 7); g.fill(); g.fillStyle = '#c8ccd8'; g.fillRect(-3, -3, 6, 6); g.restore(); } } });
  for (const f of S11.fires || []) objs.push({ y: f.y, d: () => { const k = 1 - f.t / f.life; for (let q = 0; q < 3; q++) { g.fillStyle = q === 1 ? '#ffd166' : '#ff7a3d'; const fx2 = f.x - 6 + q * 6, h = (7 + Math.sin(time * 9 + q * 2 + f.x) * 3) * k; g.beginPath(); g.moveTo(fx2 - 4, f.y); g.quadraticCurveTo(fx2, f.y - h * 2, fx2 + 4, f.y); g.fill(); } } });
  for (const th of S14.thorns) objs.push({ y: th.y, d: () => { const gr = Math.min(1, th.t / .4); g.fillStyle = '#3a4a1a'; g.beginPath(); g.ellipse(th.x, th.y - 6 * gr, 15 * gr, 9 * gr, 0, 0, 7); g.fill(); g.strokeStyle = '#8a7a3a'; g.lineWidth = 1.5; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; g.beginPath(); g.moveTo(th.x + Math.cos(a) * 8 * gr, th.y - 6 * gr + Math.sin(a) * 5 * gr); g.lineTo(th.x + Math.cos(a) * 17 * gr, th.y - 6 * gr + Math.sin(a) * 11 * gr); g.stroke(); } g.fillStyle = '#c83a4a'; g.fillRect(th.x - 2, th.y - 10 * gr, 3, 3); } });
  for (const b of S18.balls) objs.push({ y: b.y + 14, d: () => { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(b.x, b.y + 14, 9, 3, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a20'; g.beginPath(); g.arc(b.x, b.y, 9, 0, 7); g.fill(); g.fillStyle = '#5a5a66'; g.fillRect(b.x - 4, b.y - 5, 3, 3); } });
  for (const s of R24.str) { const x = s.rod ? s.rod.x : s.x, y = s.rod ? s.rod.y : s.y, k = s.t / s.T; if (!seenU(x, y, 300)) continue; objs.push({ y: -8e4, d: () => { for (const q of s.w) { const [a, b] = q.split(','); g.fillStyle = `rgba(255,236,110,${.1 + .16 * k * (1 + Math.sin(time * 20)) / 2})`; g.fillRect(a * TS, b * TS, TS, TS); } g.strokeStyle = `rgba(255,226,90,${.5 + .5 * k})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y, s.rod ? 24 : s.R, (s.rod ? 24 : s.R) * .75, 0, 0, 7); g.stroke(); g.fillStyle = `rgba(255,226,90,${.2 * k})`; g.beginPath(); g.ellipse(x, y, s.R * k, s.R * .75 * k, 0, 0, 7); g.fill(); } }); objs.push({ y: 1e6, d: () => { g.fillStyle = `rgba(255,240,160,${.12 + .2 * k})`; g.fillRect(x - 1, y - 260, 2, 200); } }); }
  for (const e of R24.el) objs.push({ y: 1e6, d: () => { const a = 1 - e.t / .45; for (const q of e.w) { const [x, y] = q.split(',').map(Number); if (x * TS < cam.x - TS || x * TS > cam.x + VW || y * TS < cam.y - TS || y * TS > cam.y + VH) continue; g.fillStyle = `rgba(210,235,255,${a * .4})`; g.fillRect(x * TS, y * TS, TS, TS); if (hsh(x + (time * 20 | 0), y) < .5) Li(`rgba(255,250,170,${a})`, 1.6, x * TS + 4, y * TS + RU(4, 28), x * TS + 16, y * TS + RU(4, 28), x * TS + 28, y * TS + RU(4, 28)); } if (e.w.size && !e.big && e.y === undefined) return; const y1 = e.rod ? e.y - 70 : e.y - 4; let x = e.x + RU(-20, 20), y = y1 - 330; const P = [x, y]; while (y < y1 - 30) { y += 34; x += (e.x - x) * .25 + RU(-15, 15); P.push(x, y); } P.push(e.x, y1); Li(`rgba(140,190,255,${a * .7})`, 9 * a + 2, ...P); Li(`rgba(255,255,230,${a})`, 3, ...P); Eo(`rgba(230,240,255,${a * .5})`, e.x, y1, 34 * a, 22 * a); } });
  for (const o of ORB24) objs.push({ y: o.y, d: () => { const r = 9 + Math.sin(time * 20) * 2 + Math.max(0, o.t - 1.2) * 14; Eo('rgba(255,240,110,.28)', o.x, o.y - 10, r + 7); Eo('#fff07a', o.x, o.y - 10, r * .7); Eo('#ffffff', o.x, o.y - 11, r * .35); } });
  for (const s of RAIN27) objs.push({ y: s.t < 0 ? -7e4 : s.y, d: () => { const k = s.t < 0 ? 1 + s.t / s.T : 1; g.strokeStyle = `rgba(255,90,70,${.4 + .5 * k})`; g.lineWidth = 2; g.beginPath(); g.ellipse(s.x, s.y, 25, 17, 0, 0, 7); g.stroke(); if (s.t < 0) { g.fillStyle = `rgba(255,70,60,${.24 * k})`; g.beginPath(); g.ellipse(s.x, s.y, 25 * k, 17 * k, 0, 0, 7); g.fill(); } } });
  for (const s of RAIN27) if (s.t > -.16) objs.push({ y: s.y + 1, d: () => { g.save(); if (s.t > .5) g.globalAlpha = Math.max(0, 1 - (s.t - .5) / .3); sword27(s.x, s.y - 46 + Math.min(0, s.t) * 900, 1.571, 48, 6, 1); g.restore(); } });
  for (const c of cutQ) objs.push({ y: c.T ? -8e4 : 9e5, d: () => { g.save(); g.translate(c.x, c.y); g.rotate(c.a); if (c.T) { const k = 1 + c.t / c.T; g.fillStyle = `rgba(255,60,50,${.12 + .2 * k})`; g.fillRect(0, -c.w, c.L, c.w * 2); g.fillStyle = `rgba(255,120,90,${.3 + .3 * k})`; g.fillRect(0, -c.w * k, c.L, c.w * 2 * k); g.strokeStyle = 'rgba(255,220,200,.8)'; g.lineWidth = 2; g.strokeRect(0, -c.w, c.L, c.w * 2); } else { const k = 1 - c.t / .5; g.fillStyle = `rgba(255,240,200,${k * .8})`; g.beginPath(); g.moveTo(10, 0); g.lineTo(c.L * .6, -c.w * k); g.lineTo(c.L, 0); g.lineTo(c.L * .6, c.w * k); g.fill(); g.fillStyle = 'rgba(30,10,20,.4)'; g.fillRect(20, -3, c.L - 30, 6); } g.restore(); } });
  for (const c of S10.candy) objs.push({ y: c.y + 2, d: () => drawCandy10(c) });
  objs.push({ y: -8.4e4, d: () => { for (const p of S8.puffs) if (!p.boom) { const a = Math.min(1, p.t * 2, (p.life - p.t) / 2); for (let k = 0; k < 5; k++) { const q = k * 1.7 + p.x * .01; gasBlob8(p.x + Math.cos(time * .7 + q) * p.r * .45, p.y - 6 + Math.sin(time * .9 + q) * p.r * .25, p.r * (.7 + .15 * Math.sin(time + q)), .22 * a); } }
    for (const w of S8.wisps) { const k = w.t / w.life; gasBlob8(w.x, w.y, w.r * (1 + k), .14 * Math.sin(k * Math.PI)); }
  },

  interact(L) {
    if (!girl.coal) return; } });
}
function candyTick29(dt) {
  for (let i = S10.candy.length - 1; i >= 0; i--) { const c = S10.candy[i]; c.t += dt;
    if (c.z > 0 || c.vz > 0) { c.vz -= 900 * dt; c.z += c.vz * dt; if (c.z <= 0) { c.z = 0; if (c.vz < -200) { c.vz = -c.vz * .35; shake = Math.max(shake, 5); SFX.thunk(); } else c.vz = 0; } }
    else { const dx = girl.x - c.x, dy = girl.y - c.y, d = Math.hypot(dx, dy) || 1; c.vx += dx / d * 260 * dt; c.vy += dy / d * 180 * dt; const v = Math.hypot(c.vx, c.vy); if (v > 170) { c.vx *= 170 / v; c.vy *= 170 / v; } c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vx * dt / 22; }
    const wall = c.x < (STAGE10[0] + .5) * TS || c.x > (STAGE10[2] + .5) * TS || c.y > (STAGE10[3] + .8) * TS;
    if (c.t > 2.9 || wall || (c.z < 10 && Math.hypot(girl.x - c.x, girl.y - c.y) < 30)) { S10.candy.splice(i, 1); SFX.boom(); shake = 9; rings.push({ x: c.x, y: c.y, r: 72, t: 0, dur: .35, wave: true }); if (Math.hypot(girl.x - c.x, (girl.y - c.y) * 1.2) < 74) hurtGirl(1, c.x, c.y);
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; fshot(c.x, c.y - 10, Math.cos(a) * 190, Math.sin(a) * 190, { col: c.col, r: 4, life: 1.4 }); } for (let q = 0; q < 24; q++) sparks(c.x, c.y - 10, q % 2 ? c.col : '#ffffff', 1); } }
}
// 戦いを始める前に、もとの面の置き物をすべて空にする
function rushFxClear() { S2.shots.length = 0; S6.ice.length = 0; S6.allIce = false; S8.puffs.length = 0; S8.wisps = []; S11.fires = []; S11.pans = []; S11.steam = []; S11.bossOven = false; Object.assign(S12, { wet: MAP.map(r => r.map(() => false)), zap: null, held: 0, holder: null, flood: null, drain: {} }); S13.ink = MAP.map(r => r.map(() => 0)); S14.thorns = []; S15.crumb = {}; S16.abeam = []; S17.ph = 0; S17.prev = -1; S18.balls = []; S20.rocks = []; S20.plugs = []; S23.bl = null; RV.length = 0; R24.rods = []; R24.str = []; R24.el = []; R24.arc = null; R24.puds = null; ORB24.length = 0; B25.gc = null; B25.snaps = []; B25.birds = []; Object.assign(G26, { spr: [], pol: [], sun: [], buds: [], cut: [], shr: 0 }); RAIN27.length = cutQ.length = WALL27.length = 0; S27.pil = []; S10.candy.length = 0; }
// もとの部屋の仕掛けがないと成り立たない技は、使わない
{ const OFF = { grandbell: ['toll'], dialmaster: ['pend', 'stop', 'undo', 'numeral'], stormdragon: ['storm'], cagequeen: ['grand', 'bars', 'steal'], gardenheart: ['seeds', 'pollen', 'dawn'], kingblade: ['press'] };
  for (const k in OFF) for (const m of OFF[k]) { const M = FOES[k].update.M[m], w0 = M.when; M.when = (n, d, p) => !n.r29 && (!w0 || w0(n, d, p)); } }
