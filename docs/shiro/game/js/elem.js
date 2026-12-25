// 夜明けの城 — 敵の属性攻撃：床に残る炎と、毒
//   炎：敵の火の玉・ロケット・火柱が当たった所に、2.4秒ほど炎が残る。踏むと痛い（弱い一撃の半分）。主人公は燃えつづけない
//   毒：毒をもつ敵の攻撃を受けると、毒が1つたまる（5つまで）。1つにつき毎秒、最大体力の1.5%ずつ減る。2秒ごとに1つ抜ける
//       毒だけでは倒れない（体力1で止まる）。パンを食べるか、作業台で休むと消える。軽減のカードで減り方が弱まり、無効のカードで防いだ攻撃では毒を受けない
//   どちらも4面から。雷と氷（冷気）はそのまま
'use strict';
const FIRECOL = new Set(['#ff8a3d', '#ff8a3c', '#ff9a4d', '#ff6a3d', '#ffb060', '#ffa44d', '#ffb040']);
const PSNCOL = new Map([['#c8e070', 1], ['#b0e040', 1], ['#b8f06a', 1], ['#a8f08a', 1], ['#a8e060', 2]]); // つる花・大食いの捕虫花・根の王・苔蛙の胞子・大樽の親方のガス
const VENOM = { spider: 1, mossling: 1, sproutling: 1, flytrap: 1, mosstoad: 1, dragonbloom: 1 }; // かみつき・体当たりに毒がある敵
const PSN_MAX = 5, PSN_T = 2, PSN_P = .015;
const efires = []; let elMAP = null;
const elemOn = () => STAGE >= 4;
function efire(x, y, life = 2.4) {
  if (!elemOn() || solidAt(x / TS | 0, (y - 4) / TS | 0)) return;
  const q = efires.find(f => Math.hypot(f.x - x, (f.y - y) * 1.3) < 22); if (q) { if (q.t > .4) q.t = .3; return; } // 重ならないように。近くにあれば燃え直す
  efires.push({ x, y, t: 0, life }); if (efires.length > 26) efires.shift(); }
function poisonGirl(n = 1) { if (!elemOn() || mode !== 'play') return; girl.psn = Math.min(PSN_MAX, (girl.psn || 0) + n); girl.psnT = PSN_T; tone(300, 170, .25, 'sawtooth', .03); for (let k = 0; k < 8; k++) parts.push({ x: girl.x + (Math.random() - .5) * 16, y: girl.y - 10 - Math.random() * 20, vx: 0, vy: -20, life: .6, col: '#8ae04a', g: 0 }); }
const cureGirl = () => { girl.psn = 0; girl.psnT = 0; };
// 弾に属性の印をつける（弾の色で見分ける）
fshot = (f0 => function (x, y, vx, vy, o = {}) { const k = fshots.length; f0(x, y, vx, vy, o); const s = fshots[k]; if (s) { if (FIRECOL.has(s.col)) s.efire = 1; if (PSNCOL.has(s.col)) s.psn = PSNCOL.get(s.col); } })(fshot);
// 噴き上がり：火なら跡に炎が残り、毒なら当たったとき毒を受ける
eruptAt = (f0 => function (pts, r, delay, dmg, col) { const k = pend.length; f0(pts, r, delay, dmg, col); const fi = FIRECOL.has(col), ps = PSNCOL.get(col); if (!fi && !ps) return; const step = Math.max(1, Math.ceil(pts.length / 6));
  for (let i = 0; i < pts.length && k + i < pend.length; i++) { const p = pend[k + i], g0 = p.fn, [x, y] = pts[i]; p.fn = () => { const h = girl.hp; g0(); if (ps && girl.hp < h) poisonGirl(ps); if (fi && i % step === 0) efire(x, y); }; } })(eruptAt);
for (const k in VENOM) { const F = FOES[k]; if (F && F.update) F.update = (u => function () { const h = girl.hp, r = u.apply(this, arguments); if (girl.hp < h) poisonGirl(VENOM[k]); return r; })(F.update); }
foesUpdate = (f0 => function (dt) {
  if (elMAP !== MAP || mode === 'fall' || mode === 'intro') { if (elMAP !== MAP || mode === 'fall') efires.length = 0; elMAP = MAP; cureGirl(); }
  const L = fshots.filter(s => s.efire || s.psn), h0 = girl.hp, near = L.filter(s => s.psn && Math.hypot(girl.x - s.x, girl.y - 16 - s.y) < s.r + 14);
  const r = f0(dt);
  if (L.length) { const left = new Set(fshots); for (const s of L) if (!left.has(s)) { if (s.efire && (Math.random() < .55 || s.home)) efire(s.x - s.vx * .02, s.y + 16 - s.vy * .02); if (s.psn && girl.hp < h0 && near.includes(s)) poisonGirl(s.psn); } }
  if (mode === 'play' && !(window.TSTOP > 0)) for (let i = efires.length - 1; i >= 0; i--) { const f = efires[i]; f.t += dt; if (f.t > f.life) { efires.splice(i, 1); continue; } if (f.t > .25 && f.t < f.life - .3 && Math.hypot(girl.x - f.x, (girl.y - f.y) * 1.4) < 13) hurtGirl(.5, f.x, f.y); if (Math.random() < dt * 4) parts.push({ x: f.x + (Math.random() - .5) * 12, y: f.y - 8, vx: 0, vy: -30, life: .4, col: Math.random() < .5 ? '#ffb040' : '#ff5a2a', g: 0 }); }
  if (mode === 'play' && girl.psn > 0) { if (girl.hp > 1) girl.hp = Math.max(1, girl.hp - girl.psn * PSN_P * girl.maxHp * (1 - bodyDef().ward) * dt); girl.psnT -= dt; if (girl.psnT <= 0) { girl.psn--; girl.psnT = PSN_T; } if (Math.random() < dt * 5) parts.push({ x: girl.x + (Math.random() - .5) * 16, y: girl.y - 8 - Math.random() * 20, vx: 0, vy: -18, life: .5, col: '#8ae04a', g: 0 }); }
  return r; })(foesUpdate);
collect = (f0 => function (p) { if (p.kind === 'bread') cureGirl(); return f0(p); })(collect);
workbench = (f0 => function () { cureGirl(); return f0.apply(this, arguments); })(workbench);
window.secretObjs = (f0 => function (objs) { f0(objs);
  for (const f of efires) objs.push({ y: f.y + 1, d: () => { const k = Math.min(1, f.t * 5) * Math.min(1, (f.life - f.t) * 2.5); // 敵の炎：赤黒い焦げ跡の輪の上に、赤い炎（自分の炎は橙）
    g.fillStyle = 'rgba(60,10,6,.55)'; g.beginPath(); g.ellipse(f.x, f.y, 14, 6.5, 0, 0, 7); g.fill(); g.strokeStyle = `rgba(255,70,40,${.75 * k})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(f.x, f.y, 13, 6, 0, 0, 7); g.stroke();
    for (let q = 0; q < 3; q++) { const X = f.x - 7 + q * 7, h = (q === 1 ? 20 : 13) * k * (.85 + .2 * Math.sin(time * 11 + q * 2 + f.x)), sw = Math.sin(time * 7 + q + f.y) * 2; for (const [w, hh, c] of [[5, 1, '#d8301c'], [3.2, .72, '#ff7a2a'], [1.6, .42, '#ffe08a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(X - w, f.y); g.quadraticCurveTo(X - w, f.y - h * hh * .6, X + sw, f.y - h * hh); g.quadraticCurveTo(X + w, f.y - h * hh * .6, X + w, f.y); g.fill(); } } } });
  if (girl.psn > 0 && mode === 'play') objs.push({ y: girl.y + 3, d: () => { const n = girl.psn, X = girl.x - n * 4.5 + 4.5, Y = girl.y - 56 + Math.sin(time * 4); for (let k = 0; k < n; k++) { const x = X + k * 9; g.fillStyle = '#1a2a10'; g.beginPath(); g.arc(x, Y, 4.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 3.6, Y - 2); g.lineTo(x, Y - 8); g.lineTo(x + 3.6, Y - 2); g.fill(); g.fillStyle = '#8ae04a'; g.beginPath(); g.arc(x, Y, 3.2, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 2.4, Y - 2); g.lineTo(x, Y - 6.2); g.lineTo(x + 2.4, Y - 2); g.fill(); g.fillStyle = '#e8ffd0'; g.fillRect(x - 1.6, Y - .5, 1.4, 1.4); } } }); })(window.secretObjs);
window.secretLights = (f0 => function (L) { f0(L); let k = 0; for (const f of efires) if (Math.abs(f.x - cam.x - VW / 2) < VW * .7 && k++ < 10) L.push({ x: f.x, y: f.y - 6, r: 34 }); })(window.secretLights);
// ---- 足の速さを変えたとき、頭の上にしばらく出す ----
window.secretObjs = (f0 => function (objs) { f0(objs); if (spdTip > 0 && mode === 'play') objs.push({ y: 1e6, d: () => { const v = spdNow(), M = spdMax(), a = Math.min(1, spdTip * 3), x = girl.x, y = girl.y - 74; g.globalAlpha = a; g.fillStyle = 'rgba(10,8,16,.8)'; g.fillRect(x - 46, y - 12, 92, 24); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x - 40, y + 5, 80, 3); g.fillStyle = v < M ? '#9fe08a' : '#ffe29a'; g.fillRect(x - 40, y + 5, 80 * v / M, 3); txt('速さ ' + Math.round(v) + '% / ' + M + '%', x, y + 1, '#fff4dc', 10, 'center'); g.globalAlpha = 1; } }); })(window.secretObjs);
foesUpdate = (f0 => function (dt) { if (spdTip > 0) spdTip -= dt; return f0(dt); })(foesUpdate);
