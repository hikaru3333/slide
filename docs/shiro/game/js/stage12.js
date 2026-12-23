// 夜明けの城 — ステージ12「洗濯場」
// 城じゅうの布を洗う大きな洗濯場。床はところどころ水びたしで、洗濯物の列が視界をさえぎる。
// 仕掛け：
//   濡れた床 … 電気（雷のカード・雷の大剣・雷鳥・うなぎ）が濡れた床に触れると、つながった水たまりじゅうに広がる。
//               上にいる敵はまとめて痺れて痛む。ただし少女が濡れた所に立っていれば、自分も感電する
//   絞り機 … 壁のすき間のローラーが回っている間は、近くの者を吸い寄せて挟む。止まっている間に抜ける。敵を挟ませることもできる
//   洗濯物 … 吊られた布は向こうが見えない。斬るか燃やすと落ちる
// 中ボス：大たらいの怪（渦を起こして引き寄せる・水をまいて床を濡らす。回ったあとは目を回す）
// ボス：大洗濯機（部屋じゅうを水びたしにしてから電気を流す。排水の栓をひねると周りが乾く。電気を流したあとは扉が開いて弱い）
'use strict';
const S12 = { wet: null, zap: null, held: 0, gate: [], drain: {}, flood: null };
const ARENA12 = [4, 24, 36, 44];
const GATES12 = [{ x: 52, gy: 10, ph: 0 }, { x: 56, gy: 10, ph: 2.3 }];
const VALVES12 = [[9, 28], [31, 28], [20, 41]];
const gate12 = gt => { const t = (time + gt.ph) % 5.5; return t < 3 ? 'run' : t > 5 ? 'warn' : 'stop'; };
const wetAt = (x, y) => !!(S12.wet && S12.wet[y] && S12.wet[y][x]);
function build12() {
  const m = blankMap(64, 46);
  // 北西の入口
  room(m, 2, 2, 14, 12); m[3][3] = 'W'; for (const x of [6, 11]) m[2][x] = 'T'; for (const [x, y] of [[13, 11], [12, 11], [3, 11]]) m[y][x] = 'k';
  fillM(m, 15, 6, 16, 8, '.');
  // 大洗い場：水たまり（r）、洗い桶（9：うなぎが潜む）、洗濯物の列（s）
  room(m, 17, 2, 46, 20); for (const x of [22, 30, 38, 44]) m[2][x] = 'T';
  for (const [x0, y0, x1, y1] of [[19, 4, 27, 10], [33, 4, 41, 9], [26, 12, 37, 18], [40, 14, 46, 19], [17, 15, 22, 20]]) fillM(m, x0, y0, x1, y1, 'r');
  for (const [x, y] of [[23, 7], [37, 6], [31, 15]]) { m[y][x] = m[y][x + 1] = '9'; }
  for (const [y, xs] of [[11, [18, 19, 20, 21, 24, 25, 26, 27, 28, 32, 33, 34, 35, 39, 40, 41, 42, 43]], [5, [29, 30, 31]], [17, [38, 39, 43, 44]]]) for (const x of xs) m[y][x] = 's';
  fillM(m, 47, 9, 48, 11, '.');
  // 絞り機の回廊：二つの壁にローラーのすき間（R）
  room(m, 49, 2, 61, 20); for (const gt of GATES12) { fillM(m, gt.x, 3, gt.x, 20, '#'); m[gt.gy][gt.x] = m[gt.gy + 1][gt.x] = 'R'; }
  fillM(m, 57, 14, 61, 20, 'r'); m[19][60] = 'h';
  // 南の干し場（中ボス）：洗濯物の迷路
  room(m, 42, 26, 61, 44); for (const x of [46, 52, 57]) m[26][x] = 'T'; fillM(m, 58, 21, 59, 26, '.');
  for (const [y, x0, x1] of [[30, 43, 55], [33, 48, 61], [37, 43, 52], [40, 50, 61], [42, 43, 48]]) for (let x = x0; x <= x1; x++) if ((x + y) % 5) m[y][x] = 's';
  fillM(m, 54, 34, 60, 36, 'r');
  // 西へ：中ボスを倒すと開く扉 → 大洗濯機の部屋
  fillM(m, 37, 33, 39, 36, '.'); fillM(m, 40, 33, 41, 36, 'Z');
  room(m, 4, 24, 36, 44); for (const x of [8, 16, 24, 32]) m[24][x] = 'T'; for (const [x, y] of VALVES12) m[y][x] = '7';
  for (const [x, y] of [[13, 10], [45, 19], [61, 3], [43, 43], [60, 27]]) m[y][x] = 'c';
  for (const [x, y] of [[2, 5], [18, 19], [50, 19], [61, 43], [5, 43]]) m[y][x] = 'o';
  return m;
}
const s12solid = c => c === '9' || c === '7' ? true : c === 'r' || c === 's' || c === 'R' ? false : undefined;
const s12sight = c => c === 's' ? true : c === '9' || c === '7' || c === 'r' || c === 'R' ? false : undefined;
function s12tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  const floor = () => { gg.fillStyle = (x * 3 + y * 5) % 7 < 3 ? '#3e4652' : '#465060'; gg.fillRect(X, Y, TS, TS); gg.strokeStyle = 'rgba(0,0,0,.25)'; gg.lineWidth = 1; gg.strokeRect(X + .5, Y + .5, TS - 1, TS - 1); gg.fillStyle = 'rgba(255,255,255,.05)'; gg.fillRect(X + 2, Y + 2, 12, 2); };
  if (c === '.' || c === 'r' || c === 's' || c === 'R' || c === 'h') { floor(); return c !== 'h'; }
  if (c === '9') { floor(); gg.fillStyle = '#6a4a2a'; gg.fillRect(X + 1, Y + 2, TS - 2, TS - 4); gg.fillStyle = '#8a6a3a'; gg.fillRect(X + 1, Y + 2, TS - 2, 3); gg.fillStyle = '#2a5a7a'; gg.fillRect(X + 4, Y + 6, TS - 8, TS - 12); gg.fillStyle = 'rgba(200,230,255,.4)'; gg.fillRect(X + 6, Y + 9, 8, 2); return true; }
  if (c === '7') { floor(); gg.fillStyle = '#3a3a44'; gg.beginPath(); gg.arc(X + 16, Y + 18, 12, 0, 7); gg.fill(); gg.fillStyle = '#5a5a66'; gg.beginPath(); gg.arc(X + 16, Y + 18, 8, 0, 7); gg.fill(); gg.fillStyle = '#1a1a22'; for (let k = 0; k < 4; k++) gg.fillRect(X + 10 + k * 3, Y + 15, 2, 7); return true; }
  return false;
}
// ---- 濡れた床と電気 ----
function initWet12() { S12.wet = MAP.map(r => r.map(c => c === 'r')); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === 'r') MAP[y][x] = '.'; }
// (tx,ty) から、つながった濡れた床へ電気を広げる（最大 180 マス）。who：'girl' は少女の電気、'foe' は敵の電気
function zapWet12(tx, ty, who, dmg) {
  if (!wetAt(tx, ty)) return false;
  const cur = S12.zap; if (cur && (cur.who === 'foe' ? who !== 'foe' || cur.t < .25 : who !== 'foe' && cur.t < .25)) return false;
  const seen = new Set(), q = [[tx, ty]], CAP = who === 'foe' ? 3000 : 180; seen.add(tx + ',' + ty);
  for (let i = 0; i < q.length && q.length < CAP; i++) { const [x, y] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (!seen.has(k) && wetAt(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } }
  S12.zap = { tiles: seen, list: q, t: 0, dur: .6, who, dmg, hit: new Set() }; tone(2400, 300, .3, 'sawtooth', .04); noise(.3, .05, 4000);
  return true;
}
window.onShockHit = function (n, h, dmg) { if (STAGE !== 12) return; zapWet12(n.x / TS | 0, (n.y - 4) / TS | 0, 'girl', dmg); };
function zapUpdate12(dt) {
  const z = S12.zap; if (!z) return; z.t += dt; if (z.t > z.dur) { S12.zap = null; return; }
  for (const n of enemies) { if (n.hp <= 0 || z.hit.has(n) || n.st === 'sleep') continue; if (z.tiles.has((n.x / TS | 0) + ',' + ((n.y - 4) / TS | 0))) { z.hit.add(n); const d = z.who === 'girl' ? z.dmg * .6 : n.maxHp * (isBig(n) ? .005 : .25); _damage(n, d, n.x, n.y - 10, 'shock'); if (z.who === 'girl') popAdd(n, d, '#9fe8ff'); if (!isBig(n)) n.stun = Math.max(n.stun || 0, .8); } }
  if (!z.hit.has('girl') && mode === 'play' && z.tiles.has((girl.x / TS | 0) + ',' + ((girl.y - 4) / TS | 0))) { z.hit.add('girl'); hurtGirl(z.who === 'girl' ? 1 : 2, girl.x, girl.y + 10); girl.slowT = Math.max(girl.slowT || 0, 1); for (let k = 0; k < 10; k++) sparks(girl.x, girl.y - 10, '#9fe8ff', 1); }
}
function drawWet12(ox, oy) {
  if (!S12.wet) return; const x0 = Math.max(0, ox / TS | 0), y0 = Math.max(0, oy / TS | 0), x1 = Math.min(MW - 1, (ox + VW) / TS | 0), y1 = Math.min(MH - 1, (oy + VH) / TS | 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!S12.wet[y][x] || solidAt(x, y)) continue; const X = x * TS, Y = y * TS;
    g.fillStyle = 'rgba(90,150,210,.32)'; g.fillRect(X, Y, TS, TS);
    const sh = (time * .7 + x * .37 + y * .23) % 1; g.fillStyle = `rgba(220,240,255,${.18 * Math.sin(sh * Math.PI)})`; g.fillRect(X + 4 + ((x * 7 + y * 3) % 14), Y + 6 + ((x * 5 + y) % 16), 10, 2);
    if (!wetAt(x, y - 1)) { g.fillStyle = 'rgba(200,230,255,.25)'; g.fillRect(X, Y, TS, 2); } }
  const z = S12.zap; if (z) { const a = 1 - z.t / z.dur; for (const [x, y] of z.list) { if (x < x0 || x > x1 || y < y0 || y > y1) continue; const X = x * TS, Y = y * TS; g.fillStyle = z.who === 'girl' ? `rgba(160,230,255,${.35 * a})` : `rgba(255,240,140,${.4 * a})`; g.fillRect(X, Y, TS, TS); g.strokeStyle = z.who === 'girl' ? `rgba(230,250,255,${a})` : `rgba(255,250,200,${a})`; g.lineWidth = 1; g.beginPath(); g.moveTo(X + Math.random() * TS, Y + Math.random() * TS); for (let k = 0; k < 3; k++) g.lineTo(X + Math.random() * TS, Y + Math.random() * TS); g.stroke(); } }
}

// ================= 雑魚：洗濯ばさみ蟹 =================
// 横歩きで素早く寄ってきて、はさみで少女をつかむ（つかまると動けない。叩けばほどける）
window.makePincrab = (x, y) => mk('pincrab', x, y, 34, { side: Math.random() < .5 ? 1 : -1 });
FOES.pincrab = {
  kb: 80, fade: 1, hit: n => ({ x: n.x, y: n.y - 10, r: 11 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'idle') { if (seesGirl(n, 220)) n.st = 'walk'; return; }
    n.face = dx >= 0 ? 1 : -1; n.cd -= dt;
    if (n.st === 'walk') { const px = -dy / d, py = dx / d, sw = Math.sin(n.t * 3) > 0 ? 1 : -1; move(n, (dx / d * .8 + px * sw * .6) * 120 * dt, (dy / d * .8 + py * sw * .6) * 120 * dt, 8); if (d < 24 && n.cd <= 0) { n.st = 'pinch'; n.t = 0; } }
    else if (n.st === 'pinch') { if (n.t > .25 && !n.did) { n.did = 1; tone(1700, 900, .05, 'triangle', .04); tone(1500, 800, .05, 'triangle', .03, .06); if (d < 30 && !(girl.inv > 0)) { hurtGirl(1, n.x, n.y); S12.held = 2.6; S12.holder = n; S12.sq = 0; n.st = 'drag'; n.t = 0; n.dg = Math.atan2(-dy, -dx); return; } } if (n.t > .6) { n.st = 'walk'; n.cd = 2; n.did = 0; } }
    else if (n.st === 'drag') { // 掴んだまま後ずさりして、少女を引きずる（壁にはめり込まない）
      if (!(S12.holder === n && S12.held > 0)) { n.st = 'walk'; n.cd = 2.2; n.did = 0; return; }
      const v = 70; if (move(n, Math.cos(n.dg) * v * dt, Math.sin(n.dg) * v * dt, 8)) n.dg += 1.6 + Math.random();
      const tx = n.x + Math.cos(n.dg + Math.PI) * 18, ty = n.y + Math.sin(n.dg + Math.PI) * 10, k = Math.min(1, dt * 10); move(girl, (tx - girl.x) * k, (ty - girl.y) * k, 6);
      // 締め付け：0.9秒ごとに痛い（逃げるには Z を連打）
      S12.sq += dt; if (S12.sq > .9) { S12.sq = 0; girl.inv = 0; hurtGirl(1, n.x, n.y); SFX.thunk(); } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, f = n.face, leg = Math.sin(n.t * 18); shadow(x, y, 12);
    flashDraw(() => {
      if (dead) { g.fillStyle = '#c8a878'; g.fillRect(x - 10, y - 4, 20, 4); g.fillStyle = '#8a6a4a'; g.fillRect(x - 4, y - 7, 8, 3); return; }
      g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; for (let k = 0; k < 3; k++) for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(x + s2 * 6, y - 8); g.lineTo(x + s2 * (13 + k * 2), y - 2 + (k + leg * s2) % 3); g.stroke(); }
      g.fillStyle = '#b8865a'; g.beginPath(); g.ellipse(x, y - 10, 11, 7, 0, 0, 7); g.fill(); g.fillStyle = '#d8a878'; g.fillRect(x - 8, y - 15, 16, 3);
      // 洗濯ばさみのはさみ（大きい木のばね）
      const op = n.st === 'pinch' && n.t < .25 ? .6 : n.st === 'pinch' ? 0 : .25 + Math.abs(Math.sin(n.t * 4)) * .2;
      g.save(); g.translate(x + f * 12, y - 14); g.fillStyle = '#e8d0a0'; g.save(); g.rotate(-op * f); g.fillRect(0, -2, f * 14, 4); g.restore(); g.save(); g.rotate(op * f); g.fillRect(0, -2, f * 14, 4); g.restore(); g.fillStyle = '#8a8a9a'; g.fillRect(-2, -4, 4, 8); g.restore();
      g.fillStyle = '#1a1a22'; g.fillRect(x - 4, y - 19, 2, 4); g.fillRect(x + 2, y - 19, 2, 4); g.fillStyle = '#ffffff'; g.fillRect(x - 4, y - 19, 1, 1); g.fillRect(x + 2, y - 19, 1, 1);
    }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; if (S12.holder === n) S12.held = 0; lootMats(n, 5, 14); cardDrop(n, .07); },
};
// ================= 雑魚：シャボン玉 =================
// ふわふわ寄ってきて、触れると弾ける（足が遅くなる）。叩くとすぐ割れる
window.makeBubble = (x, y) => mk('bubble', x, y, 8, { ph: Math.random() * 6 });
FOES.bubble = {
  kb: 140, fade: 1, hit: n => ({ x: n.x, y: n.y - 22, r: 10 }),
  update(n, dt, dx, dy, d) { if (n.hp <= 0) return; n.ph += dt; if (n.st === 'idle') { if (d < 260) n.st = 'drift'; return; } const sp = 40; n.x += (dx / d * sp + Math.cos(n.ph * 1.3) * 25) * dt; n.y += (dy / d * sp + Math.sin(n.ph * 1.7) * 20) * dt; if (d < 18) { pop12(n); n.hp = 0; defeat(n); } },
  draw(n) { if (n.hp <= 0) return; const x = n.x, y = n.y - 22 + Math.sin(n.ph * 2) * 4, r = 10 + Math.sin(n.ph * 3) * 1; g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(n.x, n.y, 7, 2, 0, 0, 7); g.fill(); const gr = g.createRadialGradient(x - 3, y - 3, 1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.7)'); gr.addColorStop(.6, 'rgba(180,220,255,.25)'); gr.addColorStop(1, `hsla(${(n.ph * 80) % 360},80%,75%,.6)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(x - 5, y - 6, 3, 2); },
  defeat(n) { pop12(n); n.st = 'dead'; if (Math.random() < .3) lootMats(n, 2, 8); },
};
function pop12(n) { if (n.popped) return; n.popped = 1; tone(1800, 2600, .08, 'sine', .04); for (let k = 0; k < 10; k++) parts.push({ x: n.x, y: n.y - 22, vx: (Math.random() - .5) * 90, vy: (Math.random() - .5) * 90, life: .4, col: 'rgba(220,240,255,.8)', g: 0 }); if (Math.hypot(girl.x - n.x, girl.y - n.y) < 34) { girl.slowT = Math.max(girl.slowT || 0, 2); hurtGirl(1, n.x, n.y); } }
// ================= 雑魚：桶のうなぎ =================
// 洗い桶に潜んでいる。ときどき顔を出し、濡れた床へ電気を流す（顔を出している間だけ叩ける）
window.makeEel = (x, y) => mk('eel', x, y, 70, { st: 'under', up: 0, cd: 2 + Math.random() * 2 });
FOES.eel = {
  kb: 0, fade: 1, hit: n => ({ x: n.x, y: n.y - 18, r: 10 }),
  armor: n => n.up < .6 ? { mul: 0, armored: true } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.cd -= dt;
    if (n.st === 'under') { n.up = Math.max(0, n.up - dt * 3); if (n.cd <= 0 && d < 330) { n.st = 'rise'; n.t = 0; } }
    else if (n.st === 'rise') { n.up = Math.min(1, n.t / .5); if (n.t > 1.1) { n.st = 'zap'; n.t = 0; } }
    else if (n.st === 'zap') { if (!n.did) { n.did = 1; // 桶のまわりの濡れた床へ電気
        const tx = n.x / TS | 0, ty = n.y / TS | 0; let ok = false; for (const [a, b] of [[0, 1], [1, 1], [-1, 0], [2, 0], [0, -1], [1, -1]]) if (zapWet12(tx + a, ty + b, 'foe', 0)) { ok = true; break; }
        if (!ok) { const a = Math.atan2(girl.y - 16 - (n.y - 20), girl.x - n.x); fshot(n.x, n.y - 20, Math.cos(a) * 150, Math.sin(a) * 150, { col: '#9fe8ff', r: 5 }); } for (let k = 0; k < 12; k++) sparks(n.x, n.y - 20, '#9fe8ff', 1); }
      if (n.t > 1.2) { n.st = 'under'; n.cd = 3 + Math.random() * 2; n.did = 0; } }
  },
  draw(n) { const x = n.x, y = n.y, up = n.up || 0, dead = n.hp <= 0; if (dead) return; if (up < .05) { g.fillStyle = 'rgba(200,230,255,.5)'; g.beginPath(); g.arc(x + Math.sin(time * 3) * 6, y - 10, 2, 0, 7); g.fill(); return; }
    flashDraw(() => { g.save(); g.beginPath(); g.rect(x - 30, y - 70, 60, 58); g.clip(); const h = 34 * up, sway = Math.sin(time * 5) * 4;
      g.fillStyle = '#2a4a5a'; g.beginPath(); g.moveTo(x - 7, y - 10); g.quadraticCurveTo(x + sway, y - 10 - h * .6, x - 2 + sway, y - 10 - h); g.lineTo(x + 8 + sway, y - 10 - h); g.quadraticCurveTo(x + 8 + sway * .5, y - 10 - h * .5, x + 7, y - 10); g.fill();
      g.fillStyle = '#4a7a8a'; g.fillRect(x - 1 + sway, y - 8 - h, 10, 3); g.fillStyle = n.st === 'zap' ? '#ffffff' : '#fff06a'; g.fillRect(x + 1 + sway, y - 6 - h, 2, 2); g.fillRect(x + 5 + sway, y - 6 - h, 2, 2); g.restore();
      if (n.st === 'rise' && n.t > .6) { g.strokeStyle = 'rgba(160,230,255,.8)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + 3, y - 20 - h * .6); g.lineTo(x + 3 + (Math.random() - .5) * 30, y - 20 - h * .6 + (Math.random() - .5) * 30); g.stroke(); } } }, n.flash > 0); },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 6, 14); cardDrop(n, .1); },
};

// ================= 中ボス：大たらいの怪 =================
window.makeTub = (x, y) => mk('tub', x, y, 24000, { st: 'sleep', spin: 0 });
FOES.tub = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [10, ['pincrab', 'bubble']], [7, ['pincrab', 'bubble', 'bubble']]] },
  hit: n => ({ x: n.x, y: n.y - 30, r: 30 }),
  armor: n => n.st === 'dizzy' ? { mul: 1.9, armored: false } : n.st === 'whirl' ? { mul: .4, armored: true } : { mul: .85, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'walk'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'walk') { if (d > 80) move(n, dx / d * 60 * dt, dy / d * 60 * dt, 22); if (d < 40) hurtGirl(1, n.x, n.y); n.cd -= dt;
      if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = r < .3 ? 'whirl' : r < .55 ? 'splash' : r < .8 ? 'scrub' : 'bubbles'; if (n.st === 'scrub') { n.dd = [dx / d, dy / d]; rings.push({ x: n.x, y: n.y, r: 44, t: 0, dur: .5, warn: true }); } } }
    // 渦：回りながら少女を引き寄せる。終わると目を回す
    else if (n.st === 'whirl') { n.spin += dt * 12; if (n.t > .4 && n.t < 3) { const pull = (p >= 3 ? 115 : 90) * (1 + .6 * Math.max(0, 1 - d / 340)) * dt; if (d < 340) move(girl, -dx / d * pull, -dy / d * pull); if (d < 46) hurtGirl(1, n.x, n.y); if (Math.random() < .25) { const a = Math.random() * 6.28; fshot(n.x + Math.cos(a) * 30, n.y - 24, Math.cos(a) * 130, Math.sin(a) * 130, { col: '#cfe6ff', r: 5 }); } for (let k = 0; k < 2; k++) { const a = n.spin + k * 3.14, rr = 40 + (n.t * 60) % 80; parts.push({ x: n.x + Math.cos(a) * rr, y: n.y + Math.sin(a) * rr * .6, vx: -Math.sin(a) * 60, vy: Math.cos(a) * 36, life: .4, col: 'rgba(200,230,255,.7)', g: 0 }); } }
      if (n.t > 3) { n.st = 'dizzy'; n.t = 0; } }
    else if (n.st === 'dizzy') { if (n.t > 1.8) { n.st = 'walk'; n.cd = .8; } }
    // 水をまく：落ちた所が濡れる（濡れた所は電気が広がる…少女にも、敵にも）
    else if (n.st === 'splash') { if (n.t > .5 && !n.did) { n.did = 1; SFX.hiss(); const pts = []; for (let k = 0; k < 2 + p; k++) { const a = Math.random() * 6.28, rr = k ? 40 + Math.random() * 110 : 0; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 34, .8, 1, '#9fd8ec'); later(.8, () => { for (const [px, py] of pts) wetCircle12(px, py, 2); }); } if (n.t > 1.4) { n.st = 'walk'; n.cd = p >= 3 ? .6 : .9; } }
    else if (n.st === 'scrub') { if (n.t > .5) { const hit = move(n, n.dd[0] * 300 * dt, n.dd[1] * 300 * dt, 22); if (d < 46) hurtGirl(2, n.x, n.y); if (hit || n.t > 1.4) { n.st = 'walk'; n.cd = .8; if (hit) { shake = 6; SFX.slam(); } } } }
    else if (n.st === 'bubbles') { if (n.t > .5 && !n.did) { n.did = 1; for (let k = 0; k < 2 + p; k++) { const b = makeBubble(n.x + (Math.random() - .5) * 60, n.y + (Math.random() - .5) * 40); b.minion = true; b.st = 'drift'; enemies.push(b); } tone(1200, 2400, .3, 'sine', .04); } if (n.t > 1) { n.st = 'walk'; n.cd = .8; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, sp = n.st === 'whirl' ? n.spin : 0;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 36, 10, 0, 0, 7); g.fill();
    if (n.st === 'whirl' && n.t > .4) { g.strokeStyle = 'rgba(160,210,255,.35)'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x, y, 60 + k * 50, (60 + k * 50) * .55, 0, sp * .3 + k, sp * .3 + k + 4); g.stroke(); } }
    flashDraw(() => {
      if (dead) { g.fillStyle = '#6a4a2a'; g.beginPath(); g.ellipse(x, y - 8, 34, 12, 0, 0, 7); g.fill(); g.fillStyle = '#9fd8ec'; g.beginPath(); g.ellipse(x + 30, y, 22, 6, 0, 0, 7); g.fill(); return; }
      const step = n.st === 'walk' ? Math.sin(n.t * 7) * 3 : 0;
      g.fillStyle = '#3a3440'; for (const [ox, s2] of [[-18, 1], [-6, -1], [6, 1], [18, -1]]) g.fillRect(x + ox + step * s2 - 2, y - 14, 5, 14);
      g.save(); g.translate(x, y - 32); g.rotate(Math.sin(sp) * .15);
      g.fillStyle = '#7a5232'; g.beginPath(); g.moveTo(-34, -14); g.lineTo(34, -14); g.lineTo(28, 18); g.lineTo(-28, 18); g.closePath(); g.fill();
      g.fillStyle = '#5a3a22'; for (const yy of [-8, 4, 14]) g.fillRect(-33 + Math.abs(yy) * .1, yy, 66 - Math.abs(yy) * .2, 3); g.fillStyle = '#8a8a9a'; g.fillRect(-36, -16, 72, 4);
      g.fillStyle = '#9fd8ec'; g.beginPath(); g.ellipse(0, -16, 32, 6, 0, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-20 + k * 13 + Math.sin(time * 3 + k) * 3, -20, 4 + (k % 2) * 2, 0, 7); g.fill(); }
      g.fillStyle = n.st === 'dizzy' ? '#ffd27a' : '#ff5a4a'; g.fillRect(-14, -4, 6, 5); g.fillRect(8, -4, 6, 5);
      // たわしの腕
      for (const s2 of [-1, 1]) { const sw = n.st === 'scrub' ? Math.sin(n.t * 30) * .5 : Math.sin(time * 2 + s2) * .2; g.save(); g.translate(s2 * 34, -6); g.rotate(s2 * (.6 + sw)); g.fillStyle = '#8a8a9a'; g.fillRect(-2, 0, 4, 18); g.fillStyle = '#c8a050'; g.fillRect(-7, 18, 14, 7); g.fillStyle = '#e8d080'; for (let k = 0; k < 4; k++) g.fillRect(-6 + k * 4, 25, 2, 4); g.restore(); }
      g.restore();
    }, n.flash > 0);
    if (n.st === 'dizzy' && !dead) stars(x, y - 66);
  },
  defeat(n) { midDefeat(n, 'thunderblade_7'); },
};
function wetCircle12(px, py, R) { const tx = px / TS | 0, ty = py / TS | 0; for (let y = ty - R; y <= ty + R; y++) for (let x = tx - R; x <= tx + R; x++) if (y >= 0 && x >= 0 && y < MH && x < MW && Math.hypot(x - tx, y - ty) <= R + .3 && !solidAt(x, y) && !drained12(x, y)) S12.wet[y][x] = true; }
const drained12 = (x, y) => VALVES12.some(([vx, vy], i) => S12.drain[i] > 0 && Math.hypot(x - vx, y - vy) <= 4.5);

// ================= ボス：大洗濯機 =================
window.makeWasher = (x, y) => ({ kind: 'washer', x, y, hx: x, hy: y, hp: 80000, maxHp: 80000, st: 'sleep', t: 0, cd: 2, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, combo: 0, drum: 0, door: 0 });
FOES.washer = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[12, ['bubble', 'bubble']], [10, ['pincrab', 'bubble']], [8, ['pincrab', 'pincrab', 'bubble']]] },
  hit: n => ({ x: n.x, y: n.y - 46, r: 36 }),
  armor: n => n.door > 0 ? { mul: 2, armored: false } : n.st === 'spin' ? { mul: .3, armored: true } : { mul: .55, armored: true },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.door = Math.max(0, n.door - dt); n.drum += dt * (n.st === 'spin' ? 16 : 2);
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 4; k++) tone(200, 100, .5, 'square', .06, k * .22); } return; }
    if (n.st === 'wake') { if (n.t > 1.6) { n.st = 'idle'; n.cd = .8; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    const A = ARENA12; if (!['spin', 'flood', 'charge'].includes(n.st) && d > 130) move(n, dx / d * (p >= 3 ? 70 : 52) * dt, dy / d * (p >= 3 ? 70 : 52) * dt, 26);
    n.x = Math.max((A[0] + 2) * TS, Math.min((A[2] - 1) * TS, n.x)); n.y = Math.max((A[1] + 4) * TS, Math.min((A[3] - .5) * TS, n.y));
    if (n.st === 'idle') { n.cd -= dt; if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; const r = Math.random();
        if (n.combo % 4 === 0) { n.st = 'flood'; SFX.hiss(); }
        else n.st = r < .3 ? 'spin' : r < .55 ? 'hose' : r < .78 ? 'laundry' : 'foam'; } }
    // 水びたし：部屋じゅうの床を濡らす（排水の栓をひねった所は乾いたまま）→ 電気をためて → 流す
    else if (n.st === 'flood') { if (!n.did) { n.did = 1; S12.flood = { x: n.x, y: n.y, t: 0 }; } const R = Math.min(1, n.t / 1.3) * 34; for (let y = A[1] + 1; y <= A[3]; y++) for (let x = A[0]; x <= A[2]; x++) if (Math.hypot(x * TS - n.x, y * TS - n.y) / TS < R && !solidAt(x, y) && !drained12(x, y)) S12.wet[y][x] = true; if (n.t > 1.4) { n.st = 'charge'; n.t = 0; n.did = 0; } }
    else if (n.st === 'charge') { if (Math.random() < .5) zaps.push({ x0: n.x + (Math.random() - .5) * 60, y0: n.y - 60, x1: n.x + (Math.random() - .5) * 120, y1: n.y + (Math.random() - .5) * 40, t: 0 }); if (n.t > (p >= 3 ? 1.2 : 1.6)) { n.st = 'release'; n.t = 0; n.did = 0; } }
    else if (n.st === 'release') { if (!n.did) { n.did = 1; shake = 10; const tx = n.x / TS | 0, ty = n.y / TS | 0; let ok = false; for (let r2 = 0; r2 < 4 && !ok; r2++) for (const [a, b] of [[0, r2], [r2, 0], [-r2, 0], [0, -r2]]) if (zapWet12(tx + a, ty + b, 'foe', 0)) { ok = true; break; } n.door = p >= 3 ? 2.6 : 3.2; SFX.gate(); }
      if (n.t > .9) { n.st = 'idle'; n.cd = .5; // 水が引いていく
        for (let y = A[1]; y <= A[3]; y++) for (let x = A[0]; x <= A[2]; x++) if (S12.wet[y][x] && Math.random() < .7) S12.wet[y][x] = false; } }
    // 脱水：ドラムが回り、少女を引き寄せながら洗濯物を飛ばす（布に当たると鈍る）
    else if (n.st === 'spin') { if (n.t > .5 && n.t < 3.2) { const pull = (p >= 3 ? 115 : 88) * (1 + .6 * Math.max(0, 1 - d / 420)) * dt; if (d < 420) move(girl, -dx / d * pull, -dy / d * pull); if (d < 56) hurtGirl(2, n.x, n.y); n.sp = (n.sp || 0) + dt; if (n.sp > (p >= 3 ? .12 : .18)) { n.sp = 0; const a = n.drum * .4; for (let q = 0; q < 2; q++) { const b = a + q * 3.14; fshot(n.x + Math.cos(b) * 36, n.y - 46 + Math.sin(b) * 20, Math.cos(b) * 150, Math.sin(b) * 150, { col: ['#e8e0d0', '#c8d8f0', '#f0c8c8'][(n.drum | 0) % 3], r: 7, slow: 1.2 }); } } }
      if (n.t > 3.4) { n.st = 'idle'; n.cd = .7; if (p >= 2) n.door = 1.6; } }
    // ホースの水：ぐるりとなぎ払い、通った所が濡れる
    else if (n.st === 'hose') { if (n.t > .6 && !n.did) { n.did = 1; const a0 = Math.atan2(dy, dx) - 1; sweepBeam(n.x, n.y - 30, 240, a0, 1.3, 1.6, 1); if (p >= 2) sweepBeam(n.x, n.y - 30, 240, a0 + Math.PI, 1.3, 1.6, 1); n.ha = a0; } if (n.did && n.t < 2.2) { for (const s2 of p >= 2 ? [0, Math.PI] : [0]) { const a = n.ha + s2 + (n.t - .6) * 1.3; for (let r2 = 40; r2 < 240; r2 += 40) wetCircle12(n.x + Math.cos(a) * r2, n.y - 30 + Math.sin(a) * r2 * .7, 0); } } if (n.t > 2.4) { n.st = 'idle'; n.cd = p >= 3 ? .5 : .8; } }
    // 洗濯物を投げる：大きな布が広がって飛ぶ（当たると鈍る）
    else if (n.st === 'laundry') { if (n.t > .5 && !n.did) { n.did = 1; const a = Math.atan2(girl.y - 16 - (n.y - 50), girl.x - n.x), N = 3 + p * 2; for (let k = 0; k < N; k++) { const o = (k - (N - 1) / 2) * .2; fshot(n.x, n.y - 50, Math.cos(a + o) * 130, Math.sin(a + o) * 130, { col: '#e8e0d0', r: 9, slow: 2 }); } SFX.swing(); } if (n.t > 1.1) { n.st = 'idle'; n.cd = p >= 3 ? .5 : .8; } }
    // 泡の波：床をはう波（足が遅くなる）
    else if (n.st === 'foam') { if (n.t > .4 && !n.did) { n.did = 1; for (let k = 0; k < p; k++) later(k * .45, () => shockwave(n.x, n.y, 300, 130, 1)); tone(400, 200, .5, 'sine', .05); } if (n.t > 1.4) { n.st = 'idle'; n.cd = .8; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, open = n.door > 0;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 46, 12, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#c8ccd8'; g.fillRect(x - 40, y - 30, 80, 30); g.fillStyle = '#3a3a44'; g.beginPath(); g.ellipse(x, y - 15, 20, 12, 0, 0, 7); g.fill(); g.fillStyle = '#9fd8ec'; g.beginPath(); g.ellipse(x + 40, y + 2, 30, 7, 0, 0, 7); g.fill(); return; }
      const step = n.st === 'idle' ? 0 : Math.sin(time * 8) * 3, shiver = n.st === 'charge' ? (Math.random() - .5) * 3 : n.st === 'spin' ? Math.sin(n.drum * 2) * 2 : 0;
      g.fillStyle = '#3a3440'; for (const [ox, s2] of [[-30, 1], [-12, -1], [12, 1], [30, -1]]) g.fillRect(x + ox + step * s2 - 3, y - 20, 6, 20);
      const X = x + shiver;
      g.fillStyle = '#d8dce8'; g.fillRect(X - 44, y - 92, 88, 72); g.fillStyle = '#b8bcc8'; g.fillRect(X - 44, y - 92, 88, 8); g.fillStyle = '#9a9ead'; g.fillRect(X - 44, y - 26, 88, 6);
      // 操作盤：つまみと、電気のランプ
      for (let k = 0; k < 3; k++) { g.fillStyle = '#5a5a66'; g.beginPath(); g.arc(X - 26 + k * 14, y - 87, 3, 0, 7); g.fill(); }
      g.fillStyle = n.st === 'charge' ? ((time * 14 | 0) % 2 ? '#fff06a' : '#ff6a3d') : '#7fe6ff'; g.fillRect(X + 22, y - 89, 12, 4);
      // 丸い扉：中で洗濯物が回る。開くと中の歯車の心臓が見える
      g.fillStyle = '#5a5a66'; g.beginPath(); g.arc(X, y - 54, 26, 0, 7); g.fill(); g.fillStyle = open ? '#2a1a20' : '#2a4a6a'; g.beginPath(); g.arc(X, y - 54, 20, 0, 7); g.fill();
      if (open) { g.fillStyle = (time * 10 | 0) % 2 ? '#ff6a6a' : '#ffd27a'; for (let k = 0; k < 8; k++) { const a = k * .785 + time * 3; g.fillRect(X + Math.cos(a) * 10 - 2, y - 54 + Math.sin(a) * 10 - 2, 4, 4); } g.beginPath(); g.arc(X, y - 54, 6, 0, 7); g.fill();
        g.fillStyle = '#8a8a9a'; g.save(); g.translate(X + 26, y - 54); g.rotate(-1.2 * Math.min(1, (3.2 - n.door) * 4)); g.beginPath(); g.arc(-26, 0, 22, 0, 7); g.fill(); g.restore(); }
      else { for (let k = 0; k < 4; k++) { const a = n.drum + k * 1.57; g.fillStyle = ['#e8e0d0', '#c8d8f0', '#f0c8c8', '#d8f0c8'][k]; g.beginPath(); g.ellipse(X + Math.cos(a) * 10, y - 54 + Math.sin(a) * 10, 8, 5, a, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(X - 12, y - 66, 8, 3); }
      g.strokeStyle = '#8a8a9a'; g.lineWidth = 3; g.beginPath(); g.arc(X, y - 54, 23, 0, 7); g.stroke();
      // ホース（左右）
      for (const s2 of [-1, 1]) { g.strokeStyle = '#4a5a6a'; g.lineWidth = 5; g.beginPath(); g.moveTo(X + s2 * 44, y - 70); g.quadraticCurveTo(X + s2 * 66, y - 60 + Math.sin(time * 3 + s2) * 6, X + s2 * 58, y - 36); g.stroke(); g.fillStyle = '#c8a050'; g.fillRect(X + s2 * 58 - 4, y - 38, 8, 6); }
    }, n.flash > 0);
  },
  defeat(n) { bossDown(n); S12.flood = null; S12.zap = null; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (inRect(x * TS, y * TS, ARENA12)) S12.wet[y][x] = false; },
};

// 少女がはさまれている間は動けない（叩くとほどける）
const _spdMul12 = spdMul;
spdMul = function () { return _spdMul12() * (STAGE === 12 && S12.held > 0 ? .02 : 1); };

defineStage(12, {
  build: build12, start: [7, 7], cp: [4.5, 4.6], benches: [[3, 3, 4.5, 4.6], [60, 18, 58.5, 18.6]],
  loot: { '13,10': 'card', '45,19': 'w:thunderblade_7', '61,3': 'goldgear', '43,43': 'card', '60,27': 'card' },
  spawn(E) {
    E(makePincrab, [[25, 13], [35, 17], [42, 6], [20, 18], [50, 6], [54, 15], [58, 5], [47, 31], [58, 38], [45, 41]]);
    E(makeBubble, [[29, 9], [40, 12], [53, 8], [60, 12], [50, 35], [56, 42], [44, 29]]);
    E(makeEel, [[23.5, 7.6], [37.5, 6.6], [31.5, 15.6]]);
    E(makeBat, [[10, 6], [44, 34]]); E(makeSpider, [[60, 30], [43, 38]]);
  },
  mid: { make: makeTub, at: [51, 36] }, boss: { make: makeWasher, at: [20, 33] }, arena: ARENA12, needMid: true, stairs: [20, 25],
  lantern: 110, ambient: .36, tint: 'rgba(120,170,220,.07)',
  solid: s12solid, sight: s12sight, tile: s12tile, under: drawWet12,
  onStart() { HOOK.shotThru = c => c === '9'; initWet12(); S12.zap = null; S12.held = 0; S12.drain = {}; S12.flood = null; },
  onRespawn() { S12.zap = null; S12.held = 0; S12.flood = null; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (inRect(x * TS, y * TS, ARENA12)) S12.wet[y][x] = false; },
  update(dt) {
    if (S12.held > 0) { S12.held -= dt; if (girl.atk > .18 && !S12.mash) { S12.held -= .32; S12.mash = 1; } if (!(girl.atk > .18)) S12.mash = 0; if (S12.held <= 0) unstickGirl12(); if (!S12.holder || S12.holder.hp <= 0) S12.held = 0; }
    zapUpdate12(dt);
    for (const k in S12.drain) S12.drain[k] = Math.max(0, S12.drain[k] - dt);
    if (mode !== 'play') return;
    // 洗濯物：斬る・燃やすと落ちる
    if (girl.atk > .03) { const R = 50, cx = girl.x, cy = girl.y - 16; for (let ty = (cy - R) / TS | 0; ty <= (cy + R) / TS; ty++) for (let tx = (cx - R) / TS | 0; tx <= (cx + R) / TS; tx++) if (at(tx, ty) === 's' && Math.hypot(TC(tx) - cx, TC(ty) - cy) < R) tear12(tx, ty); }
    for (const b of bolts) { const tx = b.x / TS | 0, ty = (b.y + 14) / TS | 0; if (at(tx, ty) === 's' && (b.fire || b.kind === 'jet' || b.kind === 'slash')) tear12(tx, ty); }
    for (const f of flames) { const tx = f.x / TS | 0, ty = (f.y - 8) / TS | 0; if (at(tx, ty) === 's') tear12(tx, ty); }
    // 絞り機：回っている間、近くの者を引き寄せる。すき間に入ると挟まれる
    for (const gt of GATES12) { const st = gate12(gt); if (st !== 'run') continue; const X = TC(gt.x), Y = (gt.gy + 1) * TS + 4;
      const ex = X - girl.x, ey = Y - girl.y, e = Math.hypot(ex, ey) || 1; if (e < 140) move(girl, ex / e * 125 * dt * (1 - e / 175), ey / e * 125 * dt * (1 - e / 175));
      if (Math.abs(girl.x - X) < 14 && girl.y > gt.gy * TS && girl.y < (gt.gy + 2) * TS + 8) { if (!(girl.inv > 0)) { hurtGirl(2, X, Y); girl.kx = (girl.x < X ? -1 : 1) * 320; } }
      for (const n of enemies) { if (n.hp <= 0 || isBig(n)) continue; const fx2 = X - n.x, fy2 = Y - n.y, f2 = Math.hypot(fx2, fy2) || 1; if (f2 < 120) { move(n, fx2 / f2 * 120 * dt, fy2 / f2 * 120 * dt, 6); if (f2 < 20 && !(n.envHit > time)) { n.envHit = time + .4; damage(n, n.maxHp * .5, X, Y, 'heavy'); } } } }
    // 排水の栓：近くで E（または叩く）で、まわりの床が乾く（しばらくのあいだ）
    VALVES12.forEach(([vx, vy], i) => { if (S12.drain[i] > 0) return; if ((girl.atk > .03 && Math.hypot(girl.x - TC(vx), girl.y - 16 - TC(vy)) < 50) || bolts.some(b => Math.hypot(b.x - TC(vx), b.y - TC(vy)) < 18)) openValve12(i); });
    for (let i = 0; i < VALVES12.length; i++) if (S12.drain[i] > 0) { const [vx, vy] = VALVES12[i]; for (let y = vy - 5; y <= vy + 5; y++) for (let x = vx - 5; x <= vx + 5; x++) if (S12.wet[y] && Math.hypot(x - vx, y - vy) <= 4.5) S12.wet[y][x] = false; }
  },
  interact(L) { VALVES12.forEach(([vx, vy], i) => { if (!(S12.drain[i] > 0) && Math.hypot(girl.x - TC(vx), girl.y - (vy + 1.2) * TS) < 44) L.push({ p: [TC(vx), (vy + 1.2) * TS], act: () => openValve12(i) }); }); },
  objs(objs) {
    // 吊られた洗濯物：揺れる布。色とりどり
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === 's') { const X = x * TS, Y = y * TS, col = ['#e8e0d0', '#c8d8f0', '#f0d0c8', '#d8e8c8', '#e8d8f0'][(x * 7 + y * 3) % 5];
      objs.push({ y: Y + TS, d: () => { const sw = Math.sin(time * 2 + x * .7) * 3; g.strokeStyle = '#8a8070'; g.lineWidth = 1; g.beginPath(); g.moveTo(X, Y - 6); g.lineTo(X + TS, Y - 6); g.stroke(); g.fillStyle = col; g.beginPath(); g.moveTo(X + 1, Y - 6); g.lineTo(X + TS - 1, Y - 6); g.lineTo(X + TS - 2 + sw, Y + 22); g.quadraticCurveTo(X + 16 + sw, Y + 26, X + 2 + sw, Y + 22); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(X + 10 + sw * .5, Y - 4, 3, 24); g.fillStyle = '#c8a050'; g.fillRect(X + 6, Y - 8, 2, 5); g.fillRect(X + 24, Y - 8, 2, 5); } }); }
    // 絞り機のローラー
    for (const gt of GATES12) { const X = gt.x * TS, Y = gt.gy * TS, st = gate12(gt); objs.push({ y: (gt.gy + 2) * TS + 2, d: () => {
      const rot = st === 'run' ? time * 12 : 0; for (const [yy, s2] of [[Y - 6, 1], [Y + 2 * TS + 6, -1]]) { g.fillStyle = '#4a4a56'; g.fillRect(X - 4, yy - 10, TS + 8, 20); g.fillStyle = '#8a8a9a'; for (let k = 0; k < 5; k++) { const ph = ((k / 5 + rot * s2 / 6.28) % 1 + 1) % 1; g.fillRect(X - 4, yy - 10 + ph * 20, TS + 8, 2); } g.fillStyle = '#c8a050'; g.fillRect(X - 6, yy - 4, 4, 8); g.fillRect(X + TS + 2, yy - 4, 4, 8); }
      if (st === 'run') { g.fillStyle = 'rgba(200,230,255,.25)'; g.fillRect(X, Y, TS, 2 * TS); for (let k = 0; k < 2; k++) parts.push({ x: X + Math.random() * TS, y: Y + Math.random() * 2 * TS, vx: (Math.random() - .5) * 20, vy: 30, life: .3, col: 'rgba(200,230,255,.7)', g: 0 }); }
      else if (st === 'warn') { g.fillStyle = `rgba(255,120,60,${.2 + .2 * ((time * 10 | 0) % 2)})`; g.fillRect(X, Y, TS, 2 * TS); } } }); }
    // 排水の栓：開いている間は渦と、残り時間
    VALVES12.forEach(([vx, vy], i) => { if (!(S12.drain[i] > 0)) return; objs.push({ y: (vy + 1) * TS, d: () => { const X = TC(vx), Y = TC(vy) + 2, k = S12.drain[i] / 14; g.strokeStyle = 'rgba(160,210,255,.5)'; g.lineWidth = 2; for (let q = 0; q < 3; q++) { g.beginPath(); g.arc(X, Y, 8 + q * 6, time * 4 + q, time * 4 + q + 3); g.stroke(); } g.fillStyle = '#ffd27a'; g.fillRect(X - 14, Y - 24, 28 * k, 3); g.strokeStyle = 'rgba(255,210,122,.3)'; g.lineWidth = 1; g.beginPath(); g.ellipse(X, Y + 4, 4.5 * TS, 4.5 * TS * .6, 0, 0, 7); g.stroke(); } }); });
    // つかまっている間：はさみのしるし
    if (S12.held > 0) objs.push({ y: girl.y + 2, d: () => { g.strokeStyle = '#e8d0a0'; g.lineWidth = 2; g.beginPath(); g.arc(girl.x, girl.y - 16, 14 + Math.sin(time * 20) * 2, 0, 7); g.stroke(); keycap(girl.x - 6, girl.y - 52, 'Z'); } });
  },
  lights(L) { const z = S12.zap; if (z) for (let i = 0; i < z.list.length; i += 6) { const [x, y] = z.list[i]; L.push({ x: TC(x), y: TC(y), r: 50 }); } for (const gt of GATES12) L.push({ x: TC(gt.x), y: (gt.gy + 1) * TS, r: 50 }); for (const [vx, vy] of VALVES12) L.push({ x: TC(vx), y: TC(vy), r: 40 }); },
});
function tear12(tx, ty) { MAP[ty][tx] = '.'; dirty = true; tone(300, 200, .1, 'triangle', .03); for (let k = 0; k < 8; k++) parts.push({ x: TC(tx) + (Math.random() - .5) * 24, y: ty * TS + Math.random() * 20, vx: (Math.random() - .5) * 60, vy: 20 + Math.random() * 30, life: .7, col: ['#e8e0d0', '#c8d8f0', '#f0d0c8'][k % 3], g: 30 }); }
function openValve12(i) { S12.drain[i] = 14; SFX.gate(); tone(300, 150, .6, 'sine', .05); const [vx, vy] = VALVES12[i]; for (let k = 0; k < 14; k++) parts.push({ x: TC(vx), y: TC(vy), vx: (Math.random() - .5) * 80, vy: (Math.random() - .5) * 50, life: .6, col: 'rgba(160,210,255,.7)', g: 0 }); }

// 壁に埋まっていたら、いちばん近い床へ出す（カニに掴まれた後など）
function unstickGirl12() { const tx = girl.x / TS | 0, ty = (girl.y - 4) / TS | 0; if (!solidAt(tx, ty) && !solidAt((girl.x - 6) / TS | 0, girl.y / TS | 0) && !solidAt((girl.x + 6) / TS | 0, girl.y / TS | 0)) return;
  for (let r = 1; r < 6; r++) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r], [r, -r], [-r, r]]) if (!solidAt(tx + a, ty + b)) { girl.x = TC(tx + a); girl.y = TC(ty + b) + 6; return; } }
