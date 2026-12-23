// 夜明けの城 — ボス戦の間は、部屋から出られない（作業台へ戻って回復してから戦い直すのを防ぐ）
// 面のボスだけ。中ボスは今までどおり出入り自由。倒したとき・倒れてやり直すときに開く
'use strict';
const LOCK = { on: false, st: 0, bars: [], t: 0 };
// 戦う部屋の広さ [x0,y0,x1,y1]。書いていない面は、その面の arena をそのまま使う（1面は専用の門が閉まる）
const LOCK_R = { 2: [34, 12, 46, 23], 3: [17, 23, 28, 38], 4: [2, 8, 16, 31], 5: [3, 2, 31, 17], 10: [22, 4, 60, 42], 20: [68, 3, 104, 36] };
const lockOn = () => STAGE === 1 ? false : STAGE === 2 ? S2.bossOn && !S2.bossDead : STAGE === 3 ? S3.bossOn && !S3.bossDead : STAGE === 4 ? S4.bossOn && !S4.bossDead : STAGE === 5 ? S5.bossOn && !S5.bossDead : SK.n === STAGE && SK.bossOn && !SK.bossDead;
const lockR = () => LOCK_R[STAGE] || (SK.D && SK.D.arena);
const inLock = (x, y, R) => x - 6 >= R[0] * TS && x + 6 < (R[2] + 1) * TS && y - 4 >= R[1] * TS && y < (R[3] + 1) * TS;
{ const m = move; move = function (e, dx, dy, hw) { if (e !== girl || !LOCK.on) return m(e, dx, dy, hw); const R = lockR(), x = e.x, y = e.y; if (!R || !inLock(x, y, R)) return m(e, dx, dy, hw);
  let hit = m(e, dx, 0, hw); if (!inLock(e.x, e.y, R)) { e.x = x; hit = true; LOCK.bump = .4; } const y1 = e.y; if (m(e, 0, dy, hw)) hit = true; if (!inLock(e.x, e.y, R)) { e.y = y1; hit = true; LOCK.bump = .4; } return hit; }; }
const _suL = window.secretUpdate; window.secretUpdate = function (dt) { _suL(dt); LOCK.bump = Math.max(0, (LOCK.bump || 0) - dt);
  const R = lockR();
  // 入口をまたいだ瞬間に始まる面では、少しだけ中へ寄せてから閉める（すき間から後ずさりで出られないように）
  if (!LOCK.on && R && lockOn() && !inLock(girl.x, girl.y, R)) { const x = Math.max(R[0] * TS + 7, Math.min((R[2] + 1) * TS - 7, girl.x)), y = Math.max(R[1] * TS + 5, Math.min((R[3] + 1) * TS - 1, girl.y)); if (Math.hypot(x - girl.x, y - girl.y) < 26 && !solidAt(x / TS | 0, (y - 4) / TS | 0)) { girl.x = x; girl.y = y; } }
  const want = !!(R && lockOn() && inLock(girl.x, girl.y, R)) || (LOCK.on && LOCK.st === STAGE && lockOn()); if (want === LOCK.on) { if (LOCK.on) LOCK.t += dt; return; }
  LOCK.on = want; LOCK.st = STAGE; if (!want) { if (mode === 'play') SFX.gate(); return; } LOCK.t = 0; LOCK.bars = []; SFX.gate();
  const add = (x, y, v) => { if (MAP[y] && x >= 0 && x < MW && !solidAt(x, y)) LOCK.bars.push([x, y, v]); };
  for (let x = R[0]; x <= R[2]; x++) { if (!solidAt(x, R[1])) add(x, R[1] - 1, 0); if (MAP[R[3]] && !solidAt(x, R[3])) add(x, R[3] + 1, 0); } for (let y = R[1]; y <= R[3]; y++) { if (!MAP[y]) continue; if (!solidAt(R[0], y)) add(R[0] - 1, y, 1); if (!solidAt(R[2], y)) add(R[2] + 1, y, 1); } };
// 戦っている間は作業台も使えない（念のため）
{ const w = workbench; workbench = function () { if (LOCK.on) { SFX.clank(); return; } return w(); }; }
// 出口をふさぐ赤い鉄の柵
const _soL = window.secretObjs; window.secretObjs = function (objs) { _soL(objs); if (!LOCK.on || LOCK.st !== STAGE) return; const up = Math.min(1, LOCK.t * 4), hot = LOCK.bump > 0 ? 1 : .45 + .2 * Math.sin(time * 4);
  for (const [x, y, v] of LOCK.bars) { const X = x * TS, Y = y * TS; if (X < cam.x - 40 || X > cam.x + VW + 40 || Y < cam.y - 50 || Y > cam.y + VH + 50) continue; objs.push({ y: Y + 28, d: () => { g.fillStyle = `rgba(255,60,50,${hot * .28})`; g.fillRect(X, Y + 8, TS, 22); for (let k = 0; k < (v ? 2 : 4); k++) { const bx = v ? X + 8 + k * 11 : X + 2 + k * 8, by = Y + 28 - (v ? k * 8 : 0), h = 38 * up; g.fillStyle = '#1a1620'; g.fillRect(bx - 1, by - h, 7, h); g.fillStyle = '#6a6478'; g.fillRect(bx, by - h, 4, h); g.fillStyle = '#a8a0b8'; g.fillRect(bx, by - h, 1, h); g.fillStyle = '#c83a34'; g.beginPath(); g.moveTo(bx - 1, by - h); g.lineTo(bx + 2, by - h - 8); g.lineTo(bx + 6, by - h); g.fill(); } g.fillStyle = '#4a4456'; g.fillRect(X, Y + 6, TS, 4); } }); } };
