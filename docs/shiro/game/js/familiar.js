// 夜明けの城 — 使い魔の第2章（11〜20面で一体ずつ仲間になる）と、全部の使い魔の絵
//  妨害 … くらげ（12）・根の精（14）・鏡ぎつね（16）・時の蝶（20）
//  攻撃 … 火とかげ（11）・羽ふくろう（13）・砲台鷹（18）・双頭竜（19）・暁の竜（20）
//  防御 … 金の獅子鷲（15）・白鳥（17）
// prc：妨害の貫き。敵の耐性をどれだけ押し切れるか
'use strict';
Object.assign(FAMDEF, {
  salamander: { cat: 'attack', eff: 'fire',  R: 70,  pow: 13, spd: 190, cd: 3,   pR: 110, pPow: 3.5, pCd: 1.2, cap: 14, from: 11 },
  jelly:      { cat: 'hinder', eff: 'shock', R: 95,  dur: 2.2, spd: 200, cd: 3.2, prc: 3, pow: 5, cap: 15, from: 12 },
  owlet:      { cat: 'attack', eff: 'feather', R: 150, pow: 2.6, spd: 250, cd: 2.6, pR: 160, pPow: 1.3, pCd: 1.1, cap: 16, from: 13, n: 6 },
  mandrake:   { cat: 'hinder', eff: 'root',  R: 115, dur: 4,   spd: 160, cd: 3.2, prc: 4, pow: 6, cap: 17, from: 14 },
  griffin:    { cat: 'guard', def: 'reduce', base: .50, max: .80, pow: 26, spd: 210, cd: 2.6, cap: 19, from: 15 },
  mirrorfox:  { cat: 'hinder', eff: 'conf',  R: 130, dur: 4,   spd: 240, cd: 4,   prc: 5.5, pow: 6, cap: 19, from: 16 },
  swan:       { cat: 'guard', def: 'block',  base: .52, max: .82, pow: 18, spd: 220, cd: 2.6, heal: 14, cap: 20, from: 17 },
  hawk:       { cat: 'attack', eff: 'bomb',  R: 85,  pow: 20, spd: 300, cd: 3,   pR: 190, pPow: 5,  pCd: 1.5, cap: 20, from: 18 },
  hydra:      { cat: 'attack', eff: 'duo',   R: 85,  pow: 22, spd: 200, cd: 3,   pR: 150, pPow: 6,  pCd: 1.1, cap: 99, from: 19 },
  timemoth:   { cat: 'hinder', eff: 'time',  R: 170, dur: 3,   spd: 280, cd: 6,   prc: 10, pow: 9, cap: 99, from: 23 },
  puffer:     { cat: 'attack', eff: 'spike', R: 80,  pow: 10, spd: 170, cd: 3,   pR: 92,  pPow: 2.6, pCd: 1.3, cap: 15, from: 12 },
  octopus:    { cat: 'hinder', eff: 'web', ic: 'ink',   R: 90,  dur: 3.4, spd: 175, cd: 3.4, prc: 2.8, pow: 5, cap: 15, from: 12 },
  turtle:     { cat: 'guard', def: 'block',  base: .50, max: .78, pow: 20, spd: 160, cd: 2.8, cap: 19, from: 16 },
  bellbat:    { cat: 'hinder', eff: 'ring',  R: 150, dur: 2.6, spd: 270, cd: 3.6, prc: 9.5, pow: 9, cap: 99, from: 22 },
  flock:      { cat: 'attack', eff: 'feather', R: 210, pow: 3.2, spd: 310, cd: 2.4, pR: 230, pPow: 1.6, pCd: 1, cap: 99, from: 25, n: 9 },
  petaldrake: { cat: 'guard', def: 'reduce', base: .60, max: .90, pow: 24, spd: 240, cd: 2.4, cap: 99, from: 26 },
  dawndragon: { cat: 'attack', eff: 'dawn',  R: 90,  pow: 26, spd: 260, cd: 3,   pR: 210, pPow: 7.5,  pCd: 1.3, cap: 99, from: 20 },
});
for (const [t, p] of [['bird', 1], ['firefly', 1.2], ['weaver', 1.2], ['moth', 1.4], ['frostmoth', 1.5]]) FAMDEF[t].prc = p;
// P：使い魔の強さ（どの面でも同じ）。同じころに手に入る武器と、だいたい同じ1秒あたりのダメージになるように決めてある。
//  攻撃系が一番高く、防御系・妨害系の体当たりはその半分以下。格が一つ上がるごとの伸びは、武器の段階の伸び（2.2倍）に合わせる
for (const [t, P] of Object.entries({
  bat: 7.5, wyvern: 5.5, thunderbird: 62, icedrake: 26, salamander: 160, owlet: 470, hawk: 1900, hydra: 2400, dawndragon: 4000,
  beetle: 5.5, stag: 6, scarab: 10, pillbug: 7.5, griffin: 380, swan: 1100,
  bird: .5, firefly: 6, weaver: 5, moth: 10, frostmoth: 10, jelly: 200, mandrake: 330, mirrorfox: 900, timemoth: 4400, bellbat: 3400, flock: 9000, petaldrake: 5200, puffer: 180, octopus: 170, turtle: 620 })) FAMDEF[t].P = P;
for (const t in FAMDEF) if (!FAM_T.includes(t)) { FAM_T.push(t); FAM_CD[t] = FAMDEF[t].cd; }

// ================= 使い魔に挿したカード =================
// FAMF：いま攻撃している使い魔のカードの効き目。これがあるあいだに当たった敵へ、武器と同じ属性の効果（onHit）をかける
let FAMF = null, FAMN = 0, famBusy = 0;
// 弾数の倍率は、武器と同じくそのまま威力に掛かる（5倍なら5倍、49倍なら49倍）。属性の効き目も武器と同じ
const famSoft = n => n;
const famFx = () => fx(curFam()), famShots = f => Math.max(1, Math.round(f.para * f.fan * f.vol));
function withFam(f, X, fn) { const a = FAMF, b = FAMX, t = S.eq.fam, D = FAMDEF[t]; FAMF = f; FAMX = X * (1 + .12 * f.giant); FAMN = 0; if (D && (f.giant || f.homing)) FAMDEF[t] = Object.assign({}, D, { R: D.R * (1 + .15 * f.giant), pR: (D.pR || 0) * (1 + .15 * f.homing) }); try { fn(); } finally { FAMF = a; FAMX = b; FAMDEF[t] = D; } }
{ const _dF = damage; damage = function (n, a, x, y, kind) {
  _dF(n, a, x, y, kind); const F = FAMF; if (!F || famBusy) return; famBusy = 1; const h = enemyHitbox(n);
  try { onHit(n, h, F, a); if (F.blast && FAMN < 4) explodeAt(h.x, h.y + 10, 24 + 8 * Math.min(8, F.blast), a * (.15 + .05 * F.blast), { quiet: true });
    if ((F.split || F.reflect) && !FAMN) { const L = nearFoes(h.x, h.y, 130).filter(m => m !== n), go = (m, k) => { if (!m) return; const q = enemyHitbox(m); zaps.push({ x0: h.x, y0: h.y, x1: q.x, y1: q.y, t: 0 }); damage(m, a * k, h.x, h.y, 'bolt'); }; if (F.split) for (let k = 0; k <= F.split; k++) go(L[k], .35); if (F.reflect) for (let k = 0; k < F.reflect; k++) go(L[k], .5); }
    FAMN++; } finally { famBusy = 0; } }; }
// 防御の使い魔：カードを挿しておくと、守ったときにまわりの敵へ反撃する
let famGT = 0;
window.famGuarded = () => { const c = curFam(); if (!c || time < famGT || !(c.ench.some(Boolean) || c.bonus.length)) return; famGT = time + .8; const f = famFx(), D = FAMDEF[c.t]; withFam(f, famSoft(famShots(f)), () => { rings.push({ x: girl.x, y: girl.y - 6, r: 72, t: 0, dur: .3, wave: true }); for (const m of famTargets(girl.x, girl.y - 14, 72).slice(0, 8)) damage(m, D.pow * .5 * famPow(c.t) * famMul(c.t), girl.x, girl.y, 'heavy'); }); };

// ================= 動き =================
const quills = []; // 飛んでいく羽・火の玉・砲弾（当たるまで追う）
function quill(kind, x, y, n, dmg, o = {}) { const h = enemyHitbox(n), a = Math.atan2(h.y - y, h.x - x) + (o.sp || 0); quills.push({ kind, x, y, n, dmg, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, t: 0, ...o }); }
const nearFoes = (x, y, R) => enemies.filter(m => m.hp > 0 && m.st !== 'sleep').map(m => { const h = enemyHitbox(m); return { m, d: Math.hypot(h.x - x, h.y - y) }; }).filter(o => o.d < R).sort((a, b) => a.d - b.d).map(o => o.m);
function dawnBeam(x0, y0, x1, y1, dmg, w) { const quiet = beams.length >= 7; /* 重なりすぎる筋は、当たりだけ残して描かない */ const d = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / d, uy = (y1 - y0) / d; let L = 0; for (; L < 420; L += 6) if (L > d && solidAt((x0 + ux * L) / TS | 0, (y0 + uy * L + 14) / TS | 0)) break;
  if (!quiet) beams.push({ x0, y0, x1: x0 + ux * L, y1: y0 + uy * L, t: 0, col: '255,190,110', w }); for (const m of enemies) { if (m.hp <= 0 || m.st === 'sleep') continue; const h = enemyHitbox(m), k = (h.x - x0) * ux + (h.y - y0) * uy; if (k < 0 || k > L) continue; if (Math.abs((h.x - x0) * uy - (h.y - y0) * ux) < h.r + 6 + w * 2) { damage(m, dmg, x0, y0, 'fire'); if (!quiet) sparks(h.x, h.y, '#ffe0a0', 4); } }
  if (quiet) return; tone(900, 300, .25, 'sawtooth', .03); tone(1400, 1400, .2, 'sine', .03); }
const _famHitF = famHit;
famHit = function (n) {
  const t = S.eq.fam, D = FAMDEF[t]; if (!D || !D.from || t === 'thunderbird') return _famHitF(n); // 雷鳥の攻撃は、もとの処理にある
  const h = enemyHitbox(n), P = famPow(t) * famMul(t), pw = D.pow * P, big = isBig(n); bird.cd = D.cd / famSpd(t);
  if (D.cat === 'hinder') {
    const L = famTargets(h.x, h.y, D.R); if (!L.includes(n)) L.push(n); rings.push({ x: h.x, y: h.y + 10, r: D.R, t: 0, dur: .4, wave: true });
    for (const m of L) { damage(m, pw, bird.x, bird.y, t === 'jelly' ? 'shock' : 'melee'); if (m.hp > 0) { ccMark(m, famPrc(t)); hinder(m, D.eff === 'time' ? 'ice' : D.eff, famDur(t)); } }
    if (t === 'octopus') { inkAtU(h.x, h.y + 10, D.R, famDur(t)); }
    else if (t === 'jelly') { for (const m of L.slice(0, 8)) { const q = enemyHitbox(m); zaps.push({ x0: h.x, y0: h.y - 14, x1: q.x, y1: q.y, t: 0 }); } tone(1800, 500, .25, 'square', .03); }
    else if (t === 'bellbat') { for (let k = 0; k < 3; k++) later(.02 + k * .1, () => rings.push({ x: h.x, y: h.y + 10, r: D.R * (.5 + k * .28), t: 0, dur: .35, wave: true })); tone(660, 650, .7, 'sine', .06); tone(1320, 1310, .5, 'sine', .03); tone(1980, 1960, .3, 'triangle', .015); }
    else if (t === 'mandrake') { for (const m of L) for (let k = 0; k < 5; k++) roots.push({ x: m.x + (k - 2) * 7, y: m.y + 3, t: -k * .03, life: 1 + famDur(t) * .3, s: Math.random() * 6 }); tone(140, 70, .4, 'sawtooth', .05); }
    else if (t === 'mirrorfox') { for (let k = 0; k < 18; k++) { const a = k / 18 * 6.28; parts.push({ x: h.x, y: h.y, vx: Math.cos(a) * D.R * 2, vy: Math.sin(a) * D.R * 1.6, life: .45, col: k % 3 ? '#c0f0ff' : '#ffb0e0', g: 0 }); } tone(1200, 2200, .3, 'sine', .04); }
    else if (t === 'timemoth') { TSTOP = Math.max(TSTOP, 1.6 * ccRate(n, famPrc(t)) + .02 * famLv(t)); tone(1200, 200, .7, 'sine', .06); tone(600, 100, .8, 'triangle', .04, .1); }
    return; }
  if (D.cat === 'guard') { damage(n, pw, bird.x, bird.y - 30, 'heavy'); shake = Math.max(shake, 6); hitStop = .05; SFX.slam(); for (const m of famTargets(h.x, h.y, 60)) if (m !== n) damage(m, pw * .5, bird.x, bird.y, 'heavy'); for (let k = 0; k < 20; k++) sparks(h.x, h.y, t === 'swan' ? '#ffffff' : k % 2 ? '#ffd27a' : '#fff0c0', 1); if (!big) { ccMark(n, 3); n.stun = Math.max(n.stun || 0, 1); } return; }
  if (t === 'puffer') { spikeU(h.x, h.y, D.R, pw); shake = Math.max(shake, 5); }
  else if (t === 'salamander') { for (const m of famTargets(h.x, h.y, D.R)) damage(m, pw, bird.x, bird.y, 'fire'); for (let k = 0; k < 7; k++) flame(h.x + (Math.random() - .5) * D.R * 1.4, h.y + 12 + (Math.random() - .5) * 50, 3, pw * .06); fireRing2(h.x, h.y, D.R, '#ff8a3d'); noise(.5, .07, 800); }
  else if (t === 'owlet' || t === 'flock') { const L = nearFoes(h.x, h.y, D.R); if (!L.length) L.push(n); for (let k = 0; k < D.n; k++) quill('feather', bird.x, bird.y, L[k % L.length], pw, { sp: (k - (D.n - 1) / 2) * .5 }); tone(1600, 700, .2, 'triangle', .04); }
  else if (t === 'raiju') { const L = nearFoes(h.x, h.y, 190).filter(m => m !== n); raijuBolt([n, ...L], pw, 5, 1); }
  else if (t === 'dawnbird') hououHit(n, h, pw);
  else if (t === 'hawk') { explodeAt(h.x, h.y + 10, D.R, pw); shake = Math.max(shake, 9); }
  else if (t === 'hydra') { for (const m of famTargets(h.x, h.y, D.R)) { damage(m, pw * .5, bird.x, bird.y, 'fire'); damage(m, pw * .5, bird.x, bird.y, 'ice'); ccMark(m, 5); m.chill = Math.max(m.chill || 0, 2.5); } for (let k = 0; k < 6; k++) flame(h.x + (Math.random() - .5) * D.R * 1.3, h.y + 12 + (Math.random() - .5) * 50, 3, pw * .05); fireRing2(h.x, h.y, D.R, '#ff8a3d', '#bfe8ff'); noise(.4, .07, 700); tone(2600, 1400, .25, 'triangle', .04); }
  else if (t === 'dawndragon') { const a = Math.atan2(h.y - (girl.y - 40), h.x - girl.x); for (const o of [-.16, 0, .16]) dawnBeam(bird.x - Math.cos(a) * 60, bird.y - Math.sin(a) * 60 - 8, h.x + Math.cos(a + o * 6) * 20 * Math.abs(o * 6), h.y + Math.sin(a + o * 6) * 20 * Math.abs(o * 6), pw * (o ? .3 : .6), o ? 2 : 6); fireRing2(h.x, h.y, D.R, '#ffd166', '#ff9ab0'); for (const m of famTargets(h.x, h.y, D.R)) damage(m, pw * .4, h.x, h.y, 'fire'); shake = Math.max(shake, 8); }
};
function fireRing2(x, y, R, c1, c2) { rings.push({ x, y: y + 10, r: R, t: 0, dur: .35, wave: true }); for (let k = 0; k < 26; k++) { const a = Math.random() * 6.28, v = R * (1 + Math.random() * 1.6); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75, life: .4, col: c2 && k % 2 ? c2 : k % 3 ? c1 : '#fff0c0', g: 0 }); } }
const _famPassiveF = famPassive;
famPassive = function (dt) {
  const t = S.eq.fam, D = FAMDEF[t]; if (D && D.cat === 'hinder') return hinderNear(dt, t, D); if (!D || !D.from || t === 'thunderbird') return _famPassiveF(dt);
  if (bird.st !== 'shoulder' || !curFam()) return;
  if (D.heal) { if (girl.hp >= girl.maxHp || girl.hp <= 0) { S.famH = 0; return; } S.famH = (S.famH || 0) + dt * (1 + .04 * famLv(t)); if (S.famH >= D.heal) { S.famH = 0; girl.hp = Math.min(girl.maxHp, girl.hp + 1); SFX.heal(); for (let k = 0; k < 8; k++) parts.push({ x: bird.x + (Math.random() - .5) * 20, y: bird.y, vx: (Math.random() - .5) * 20, vy: 18, life: .9, col: '#ffffff', g: 0 }); } return; }
  if (D.cat !== 'attack') return;
  S.famT = (S.famT || 0) - dt; if (S.famT > 0) return; const L = nearFoes(girl.x, girl.y - 16, D.pR); if (!L.length) { S.famT = .2; return; }
  const n = L[0], h = enemyHitbox(n), pw = D.pPow * famPow(t) * famMul(t); S.famT = D.pCd / famSpd(t);
  if (t === 'puffer') spikeU(girl.x, girl.y - 16, D.pR, pw);
  else if (t === 'salamander') quill('fire', bird.x, bird.y - 6, n, pw, { R: 34 });
  else if (t === 'owlet' || t === 'flock') for (let k = 0; k < 3; k++) quill('feather', bird.x, bird.y - 6, L[k % L.length], pw, { sp: (k - 1) * .6 });
  else if (t === 'hawk') quill('shell', bird.x, bird.y - 6, n, pw, { R: 50 });
  else if (t === 'hydra') { S.famK = (S.famK || 0) + 1; quill(S.famK % 2 ? 'fire' : 'frost', bird.x, bird.y - 6, n, pw, { R: 40 }); }
  else if (t === 'dawndragon') dawnBeam(bird.x, bird.y - 8, h.x, h.y, pw, 2.5);
  else if (t === 'raiju') raijuBolt(L, pw, 3);
  else if (t === 'dawnbird') dawnRays(L, pw, 3, 2.5);
};
const roots = [], inks = [];
damage = (d0 => function (n, a, x, y, k) { return d0(n, n.ringT > time ? a * (1 + RING_K) : a, x, y, k); })(damage);
// 痺れの星を自分で描く敵を覚えておき、二重に描かない
const stars0 = (x, y) => { for (let k = 0; k < 4; k++) { const a = time * 6 + k * 1.571, X = Math.round(x + Math.cos(a) * 10), Y = Math.round(y + Math.sin(a) * 3.5); g.fillStyle = 'rgba(50,30,10,.8)'; g.fillRect(X - 2, Y - 1, 5, 3); g.fillRect(X - 1, Y - 2, 3, 5); g.fillStyle = '#ffe25a'; g.fillRect(X - 1, Y, 3, 1); g.fillRect(X, Y - 1, 1, 3); } }, starQ = []; stars = function (x, y) { if (starQ.length > 60) starQ.length = 0; starQ.push([x, y]); stars0(x, y); };
// 使い魔が何をするか（持ち物画面の一行）
const FAM_DESC = {
  bird: '一体を長めに痺れさせ、動きを止める', firefly: 'まわりの敵を痺れさせ、少しのあいだ止める', jelly: '広い範囲に放電。まわりの敵を痺れさせて止める',
  weaver: '糸をかけ、まわりの敵の動きを3分の1の速さにする', octopus: '動きを3分の1に。残った墨だまりに入った雑魚は鈍り、ふらつく', mandrake: '根が足をつかむ。雑魚は動けず（攻撃はする）、解けても鈍い',
  moth: '混乱。敵は攻撃をやめてふらつき、仲間を傷つける', mirrorfox: '広い範囲を長く混乱させる。敵はふらつき、仲間を傷つける', frostmoth: '一体を凍らせて止める。ボスは凍らず、鈍るだけ',
  timemoth: '敵と弾の時間をすべて止め、近くの敵は凍らせる', bellbat: '鐘の音で広く気絶させる（電気が効かない敵にも）。響く間は傷 +20%',
  bat: '音波でまわりの敵を傷つけ、雑魚を一瞬止める', wyvern: '炎を吐き、床も燃やす', puffer: 'ふくらんで、まわり全部に針を飛ばす', thunderbird: '稲妻が、近くの敵へ次々に伝わる', icedrake: '氷の爆発。まわりを鈍らせ、続けて当てると凍る',
  salamander: '炎の輪で、まわりの敵と床を焼く', owlet: '敵を追いかける羽を、たくさん飛ばす', hawk: '砲弾を撃ち込み、まわりごと爆破する', hydra: '炎と氷を同時に吐き、焼きながら鈍らせる', dawndragon: '敵を貫く、三本の光線',
  beetle: '受ける攻撃を、ときどき無効にする', stag: '受ける攻撃を、ときどき無効にする。体当たりが強い', scarab: '受けるダメージを減らす', pillbug: '受けるダメージを大きく減らす',
  turtle: '攻撃をときどき無効にし、守ると水晶を飛ばして反撃', griffin: '受けるダメージを半分以下にする', swan: '攻撃をよく無効にし、少しずつ体力を回復する' };
const FAM_BOSS = { shock: 'ボスは短く', ring: '', web: 'ボスは4分の3', root: 'ボスは鈍るだけ', conf: 'ボスは鈍るだけ' };
function famDesc(t) { const D = FAMDEF[t]; if (!D) return ''; if (D.cat === 'hinder') { const b = FAM_BOSS[D.eff]; return (FAM_DESC[t] || '') + (b ? '。' + b : ''); } return FAM_DESC[t] || ''; }
// 妨害系：肩にいる間、すぐ近くまで来た敵へ自動で妨害する。ダメージは飛ばしたとき（Q）の半分、効く時間は9割
const HN_R = 112;
function hinderNear(dt, t, D) {
  if (bird.st !== 'shoulder' || !curFam()) return; S.famT = (S.famT || 0) - dt; if (S.famT > 0) return;
  let L = nearFoes(girl.x, girl.y - 16, HN_R); if (!L.length) { S.famT = .2; return; } S.famT = D.cd * .8; L = D.R ? L.slice(0, 8) : L.slice(0, 1);
  const P = famPow(t), pw = .5 * (D.from ? D.pow * P * famMul(t) : t === 'bird' ? (1 + 2 * famLv('bird')) * P : 2 * P), eff = D.eff === 'time' ? 'ice' : D.eff, du = famDur(t) * .9;
  const col = { shock: '#fff07a', web: t === 'octopus' ? '#6a5a9a' : '#f0f0ff', conf: '#e0a0ff', ice: '#c8f0ff', ring: '#ffd890', root: '#8ac04a' }[eff];
  if (D.R) { rings.push({ x: girl.x, y: girl.y - 4, r: HN_R, t: 0, dur: .3, wave: true }); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; parts.push({ x: girl.x, y: girl.y - 14, vx: Math.cos(a) * 190, vy: Math.sin(a) * 150, life: .32, col, g: 0 }); } }
  for (const m of L) { const h = enemyHitbox(m); damage(m, pw, girl.x, girl.y - 16, eff === 'shock' ? 'shock' : eff === 'ice' ? 'ice' : 'melee'); if (m.hp > 0) { ccMark(m, famPrc(t)); hinder(m, eff, du); } if (!D.R || eff === 'shock') zaps.push({ x0: bird.x, y0: bird.y - 6, x1: h.x, y1: h.y, t: 0 }); }
  // 時の蝶：まわりの時間も止める（Q の半分の長さ）　墨だこ：足元に小さな墨だまり（広さ・時間とも控えめ）
  if (t === 'timemoth') { TSTOP = Math.max(TSTOP, .65 * (1.6 * ccRate(L[0], famPrc(t)) + .02 * famLv(t))); tone(1200, 200, .5, 'sine', .05); tone(600, 100, .6, 'triangle', .03, .08); return; }
  if (t === 'octopus') { const h = enemyHitbox(L[0]); inkAtU(h.x, h.y + 10, D.R * .6, 0); const q = inks[inks.length - 1]; q.dur = (2 + famDur(t) * .5) * .8; }
  if (eff === 'root') for (const m of L) for (let k = 0; k < 3; k++) roots.push({ x: m.x + (k - 1) * 8, y: m.y + 3, t: -k * .03, life: 1, s: Math.random() * 6 });
  if (eff === 'ring') { tone(660, 650, .5, 'sine', .04); tone(1320, 1310, .3, 'sine', .02); return; }
  tone(eff === 'ice' ? 2400 : eff === 'web' ? 500 : 1500, eff === 'conf' ? 1900 : 800, .14, 'triangle', .03);
}
// 針ふぐ：ふくらんで、まわり全部に針
function spikeU(x, y, R, dmg) { for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283 + Math.random() * .1; parts.push({ x: x + Math.cos(a) * 8, y: y + Math.sin(a) * 8, vx: Math.cos(a) * R * 3.4, vy: Math.sin(a) * R * 3, life: .28, col: k % 3 ? '#fff0c0' : '#ffb84a', g: 0, s: 3 }); } rings.push({ x, y: y + 10, r: R, t: 0, dur: .22, wave: true }); for (const m of famTargets(x, y, R)) damage(m, dmg, x, y, 'bolt'); S.famPuff = time + .35; tone(520, 180, .16, 'triangle', .05); noise(.08, .03, 3000); }
// 墨だこ：墨だまり。入った敵は足が鈍り、ねらいを外しやすい
function inkAtU(x, y, R, dur) { if (inks.length > 5) inks.shift(); inks.push({ x, y, R, t: 0, dur: Math.min(6, 2 + dur * .5), s: Math.random() * 9 }); for (let k = 0; k < 16; k++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 120; parts.push({ x, y: y - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - 30, life: .45, col: k % 3 ? '#2a2448' : '#6a5a9a', g: 160, s: 3 }); } tone(180, 90, .25, 'sine', .06); }
// 水晶亀：守ったとき、まわりの敵へ水晶のかけらを飛ばす（カードがなくても）
{ const g0 = window.famGuarded; let last = -9; window.famGuarded = () => { if (S.eq.fam === 'turtle' && time - last > .5) { last = time; const D = FAMDEF.turtle, L = nearFoes(girl.x, girl.y - 16, 200), pw = D.pow * .8 * famPow('turtle') * famMul('turtle'); for (let k = 0; k < Math.min(6, L.length * 2); k++) quill('shard', girl.x, girl.y - 20, L[k % L.length], pw, { sp: (k - 2.5) * .5 }); if (L.length) tone(2200, 1500, .25, 'triangle', .04); } return g0(); }; }
const _updBoltsF = updateBolts;
updateBolts = function (dt) {
  _updBoltsF(dt);
  for (let i = inks.length - 1; i >= 0; i--) { const q = inks[i]; q.t += dt; if (q.t > q.dur) { inks.splice(i, 1); continue; } for (const m of enemies) if (m.hp > 0 && !isBig(m) && Math.hypot(m.x - q.x, (m.y - q.y) * 1.3) < q.R) { m.chill = Math.max(m.chill || 0, .3); if (!(m.conf > 0) && Math.random() < dt * .5) { m.conf = .7; m.confA = Math.random() * 6.28; } } }
  for (let i = roots.length - 1; i >= 0; i--) { roots[i].t += dt; if (roots[i].t > roots[i].life) roots.splice(i, 1); }
  for (let i = quills.length - 1; i >= 0; i--) { FAMF = null; const q = quills[i]; q.t += dt; if (q.t > 2.2 || STAGE !== (q.s || (q.s = STAGE))) { quills.splice(i, 1); continue; }
    if (!(q.n.hp > 0)) { const L = nearFoes(q.x, q.y, 140); if (!L.length) { quills.splice(i, 1); continue; } q.n = L[0]; }
    const h = enemyHitbox(q.n), a = Math.atan2(h.y - q.y, h.x - q.x), c = Math.atan2(q.vy, q.vx); let da = a - c; da = Math.atan2(Math.sin(da), Math.cos(da)); const na = c + Math.max(-1, Math.min(1, da)) * (6 + q.t * 14) * dt, sp = 230 + q.t * 200; q.vx = Math.cos(na) * sp; q.vy = Math.sin(na) * sp; q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.kind !== 'feather' && q.kind !== 'shard' && Math.random() < .7) parts.push({ x: q.x, y: q.y, vx: 0, vy: -10, life: .3, col: q.kind === 'frost' ? '#bfe8ff' : q.kind === 'shell' ? 'rgba(170,160,160,.6)' : Math.random() < .5 ? '#ffd166' : '#ff8a3d', g: 0 });
    if (Math.hypot(h.x - q.x, h.y - q.y) < h.r + 6) { quills.splice(i, 1); FAMF = q.f || null; FAMN = 0; // 撃ったときのカードの効き目で当たる
      if (q.kind === 'feather' || q.kind === 'shard') { damage(q.n, q.dmg, q.x, q.y, 'bolt'); sparks(q.x, q.y, q.kind === 'shard' ? '#a8f0e8' : '#efe0c0', 3); }
      else if (q.kind === 'shell') explodeAt(q.x, q.y + 10, q.R, q.dmg, { quiet: 1 });
      else { const ice = q.kind === 'frost'; for (const m of famTargets(q.x, q.y, q.R)) { damage(m, q.dmg, q.x, q.y, ice ? 'ice' : 'fire'); if (ice) { ccMark(m, 5); m.chill = Math.max(m.chill || 0, 1.5); } } for (let k = 0; k < 10; k++) sparks(q.x, q.y, ice ? '#e8fbff' : '#ffb060', 1); } } }
  FAMF = null;
};
const _drawShotsF = drawShots;
drawShots = function () { for (const q of inks) { const k = Math.min(1, q.t * 5) * Math.min(1, (q.dur - q.t) * 2); g.fillStyle = `rgba(30,24,56,${.5 * k})`; g.beginPath(); for (let a = 0; a <= 24; a++) { const b = a / 24 * 6.283, r = q.R * k * (.8 + .13 * Math.sin(b * 5 + q.s) + .07 * Math.sin(b * 9 + q.s * 2)); g.lineTo(q.x + Math.cos(b) * r, q.y + Math.sin(b) * r / 1.3); } g.fill(); g.fillStyle = `rgba(130,115,190,${.28 * k})`; g.beginPath(); g.ellipse(q.x - q.R * .25, q.y - q.R * .22, q.R * .3, q.R * .1, -.2, 0, 7); g.fill(); } _drawShotsF();
  for (const r of roots) { if (r.t < 0) continue; const k = Math.min(1, r.t * 6) * Math.min(1, (r.life - r.t) * 4), H = 16 * k; g.strokeStyle = '#4a3018'; g.lineWidth = 3; g.beginPath(); g.moveTo(r.x, r.y); g.quadraticCurveTo(r.x + Math.sin(r.s) * 6, r.y - H * .6, r.x + Math.sin(r.s + 1) * 5, r.y - H); g.stroke(); g.strokeStyle = '#7ab04a'; g.lineWidth = 1; g.stroke(); }
  for (const q of quills) { const a = Math.atan2(q.vy, q.vx); g.save(); g.translate(q.x, q.y); g.rotate(a);
    if (q.kind === 'feather') { g.fillStyle = '#6a4a2a'; g.fillRect(-7, -.5, 13, 1); g.fillStyle = '#e8d0a0'; g.beginPath(); g.moveTo(7, 0); g.lineTo(1, -2.5); g.lineTo(-6, -1.5); g.lineTo(-6, 1.5); g.lineTo(1, 2.5); g.fill(); }
    else if (q.kind === 'shard') { g.fillStyle = '#1a4a50'; g.beginPath(); g.moveTo(8, 0); g.lineTo(0, -4); g.lineTo(-7, 0); g.lineTo(0, 4); g.fill(); g.fillStyle = '#8af0e0'; g.beginPath(); g.moveTo(6, 0); g.lineTo(0, -2.6); g.lineTo(-5, 0); g.lineTo(0, 2.6); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-1, -1, 4, 1); }
    else if (q.kind === 'shell') { g.fillStyle = '#1a1a22'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.fillStyle = '#8a8a9a'; g.fillRect(-1, -3, 2, 2); }
    else { const f = q.kind === 'fire'; g.fillStyle = f ? '#ff6a2a' : '#7ac8ff'; g.beginPath(); g.moveTo(6, 0); g.quadraticCurveTo(0, -6, -10, 0); g.quadraticCurveTo(0, 6, 6, 0); g.fill(); g.fillStyle = f ? '#ffe090' : '#ffffff'; g.beginPath(); g.arc(1, 0, 2.5, 0, 7); g.fill(); } g.restore(); }
};

// ================= 絵（32×32。羽ばたきは f = -1〜1） =================
const FA = (() => {
  const P = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
  const E = (c, col, x, y, rx, ry = rx, a = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); };
  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const L = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const eye = (c, x, y, col = '#ffe060') => { R(c, '#140e18', x, y, 2, 2); R(c, col, x + 1, y, 1, 1); };
  // 竜の翼：骨と膜
  const wing = (c, x, y, s, f, bone, skin, dark) => { const u = -10 * (.4 + .6 * Math.max(-.6, f)); P(c, skin, x, y, x - 5 * s, y + u, x - 13 * s, y + u - 1, x - 12 * s, y + 3 + u * .3, x - 8.5 * s, y + 1 + u * .2, x - 6 * s, y + 5, x - 3 * s, y + 3); P(c, dark, x - 5 * s, y + u + 1, x - 8.5 * s, y + 1 + u * .2, x - 6 * s, y + 5, x - 4 * s, y + 1); L(c, bone, 1.5, x, y, x - 5 * s, y + u, x - 13 * s, y + u - 1); L(c, bone, .8, x - 5 * s, y + u, x - 8.5 * s, y + 1 + u * .2); };
  const A = {
    firefly(c, f) { E(c, 'rgba(220,240,255,.75)', 11, 12 - f * 2, 5, 2.5, -.5 - f * .3); E(c, 'rgba(220,240,255,.75)', 21, 12 - f * 2, 5, 2.5, .5 + f * .3); E(c, '#3a3428', 16, 13, 3, 4); E(c, '#ffe860', 16, 19, 3.6, 4.5); E(c, '#fffbd0', 16, 19.5, 1.8, 2.6); R(c, '#8a7a20', 13, 17, 6, 1); E(c, '#b84a2a', 16, 9.5, 2.6, 2.2); L(c, '#3a3428', 1, 15, 8, 12, 4); L(c, '#3a3428', 1, 17, 8, 20, 4); },
    weaver(c, f) { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) L(c, k % 2 ? '#6a5480' : '#8a70a0', 1.4, 16 + s * 3, 15 + k, 16 + s * (9 + (k === 1 || k === 2 ? 2 : 0)), 9 + k * 4 + f, 16 + s * (11 + (k === 1 || k === 2 ? 2 : 0)), 15 + k * 4); E(c, '#5a4070', 16, 20, 5.5, 6); E(c, '#8a68a8', 15, 18, 3, 3); P(c, '#e8c060', 16, 17, 18, 21, 16, 25, 14, 21); E(c, '#6a4e84', 16, 12, 3.6, 3.2); eye(c, 13, 11, '#ff7090'); eye(c, 17, 11, '#ff7090'); L(c, 'rgba(240,240,255,.7)', 1, 16, 14, 16, 1); },
    moth(c, f) { const w = 1 - Math.abs(f) * .3; for (const s of [-1, 1]) { P(c, '#7a509a', 16, 13, 16 + s * 6 * w, 4, 16 + s * 13 * w, 5, 16 + s * 13 * w, 13, 16 + s * 7 * w, 17); P(c, '#9a70ba', 16, 15, 16 + s * 9 * w, 17, 16 + s * 9 * w, 24, 16 + s * 4 * w, 25); E(c, '#ffd27a', 16 + s * 9 * w, 9.5, 2.6 * w, 2.6); E(c, '#3a1a4a', 16 + s * 9 * w, 9.5, 1.2 * w, 1.2); E(c, '#e0a0ff', 16 + s * 6.5 * w, 20, 1.3 * w, 1.3); } E(c, '#4a3058', 16, 16, 2.2, 6.5); E(c, '#d8c0e8', 16, 10, 2.4, 2); L(c, '#d8c0e8', 1, 15, 9, 11, 3); L(c, '#d8c0e8', 1, 17, 9, 21, 3); },
    frostmoth(c, f) { const w = 1 - Math.abs(f) * .3; for (const s of [-1, 1]) { P(c, '#9fd8f4', 16, 13, 16 + s * 5 * w, 4, 16 + s * 13 * w, 2, 16 + s * 12 * w, 12, 16 + s * 6 * w, 16); P(c, '#e4f8ff', 16, 13, 16 + s * 6 * w, 6, 16 + s * 11 * w, 5, 16 + s * 8 * w, 12); P(c, '#6ab0dc', 16, 16, 16 + s * 9 * w, 17, 16 + s * 11 * w, 27, 16 + s * 4 * w, 22); L(c, '#ffffff', .8, 16, 13, 16 + s * 11 * w, 4); } E(c, '#3a6a94', 16, 16, 1.8, 6.5); E(c, '#d0f0ff', 16, 9.5, 2.2, 2); L(c, '#d0f0ff', 1, 15, 8, 12, 3); L(c, '#d0f0ff', 1, 17, 8, 20, 3); },
    bat(c, f) { const u = f * 5; for (const s of [-1, 1]) { P(c, '#4a3a5c', 16, 14, 16 + s * 6, 9 - u, 16 + s * 14, 8 - u, 16 + s * 13, 17 - u * .3, 16 + s * 10, 15 - u * .3, 16 + s * 8, 19, 16 + s * 5, 17); P(c, '#6c5686', 16, 14, 16 + s * 6, 9 - u, 16 + s * 9, 13 - u * .4, 16 + s * 6, 16); } E(c, '#54436a', 16, 17, 4, 5); P(c, '#54436a', 12, 13, 11, 6, 15, 10); P(c, '#54436a', 20, 13, 21, 6, 17, 10); P(c, '#e09ab0', 12.5, 11, 12, 8, 14, 10); P(c, '#e09ab0', 19.5, 11, 20, 8, 18, 10); E(c, '#6a5684', 16, 13, 4, 3.4); eye(c, 13, 12, '#ff5a5a'); eye(c, 17, 12, '#ff5a5a'); R(c, '#ffffff', 14, 15, 1, 2); R(c, '#ffffff', 17, 15, 1, 2); },
    wyvern(c, f) { wing(c, 14, 14, 1, f, '#8a2a1c', '#d8643a', '#a83c24'); L(c, '#b03a24', 3, 13, 20, 7, 24, 3, 22); P(c, '#ffd166', 4, 19, 0, 22, 4, 24); E(c, '#c8482c', 15, 18, 6, 4.5); E(c, '#f0b070', 16, 20, 4, 2.2); L(c, '#c8482c', 4, 19, 16, 23, 10); E(c, '#d8543a', 24, 9, 4, 3); R(c, '#d8543a', 25, 9, 5, 3); P(c, '#ffe0a0', 22, 7, 19, 3, 24, 6); eye(c, 24, 7); wing(c, 19, 15, -.55, f, '#8a2a1c', '#e87a4a', '#b84a2c'); L(c, '#8a2a1c', 1.5, 14, 22, 13, 26); L(c, '#8a2a1c', 1.5, 18, 22, 18, 26); },
    thunderbird(c, f) { const u = f * 6; P(c, '#3a4c90', 14, 14, 8, 8 - u, 1, 9 - u, 3, 13 - u * .6, 2, 16 - u * .4, 6, 16, 6, 20, 12, 19); P(c, '#6a84d8', 14, 14, 8, 8 - u, 3, 10 - u, 9, 14 - u * .3); P(c, '#4a60b0', 10, 20, 2, 26, 8, 25, 7, 29, 14, 22); E(c, '#5a74c8', 16, 18, 6, 5); E(c, '#dfe8ff', 18, 20, 3.5, 3); E(c, '#5a74c8', 22, 11, 4, 3.8); P(c, '#fff06a', 19, 9, 15, 3, 20, 6, 20, 1, 24, 7); P(c, '#ffb040', 25, 10, 31, 12, 25, 13); eye(c, 22, 10, '#fff06a'); P(c, '#4a60b0', 18, 15, 25, 9 - u, 28, 13 - u, 25, 18); L(c, '#fff06a', 1.2, 5, 11 - u, 8, 14, 6, 15, 9, 18); },
    icedrake(c, f) { wing(c, 14, 14, 1, f, '#3a7aa0', '#8ad0ec', '#5aa0c8'); L(c, '#5aa8cc', 3, 13, 20, 7, 24, 3, 21); P(c, '#ffffff', 4, 18, 1, 20, 3, 24, 6, 22); E(c, '#6ab8d8', 15, 18, 6, 4.5); E(c, '#e4f8ff', 16, 20, 4, 2.2); for (let k = 0; k < 3; k++) P(c, '#ffffff', 10 + k * 3, 14, 11 + k * 3, 10, 13 + k * 3, 14); L(c, '#6ab8d8', 4, 19, 16, 23, 10); E(c, '#7ac8e4', 24, 9, 4, 3); R(c, '#7ac8e4', 25, 9, 5, 3); P(c, '#ffffff', 22, 7, 20, 2, 25, 6); eye(c, 24, 7, '#ffffff'); wing(c, 19, 15, -.55, f, '#3a7aa0', '#a8e0f4', '#6ab0d4'); },
    beetle(c, f) { if (f) for (const s of [-1, 1]) E(c, 'rgba(220,240,255,.7)', 16 + s * 9, 17, 5, 2.4, s * (.5 - f * .4)); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) L(c, '#2a3a1c', 1.3, 16 + s * 5, 15 + k * 3, 16 + s * 9, 14 + k * 4, 16 + s * 10, 17 + k * 4); E(c, '#3a6a2c', 16, 18, 6.5, 7.5); E(c, '#6aa84a', 14, 15.5, 3, 4); L(c, '#1c3a16', 1, 16, 12, 16, 25); E(c, '#2a4a20', 16, 10.5, 4.4, 3); P(c, '#2a4a20', 14.5, 9, 15, 2, 12, 0, 17, 0.5, 20, 0, 17.5, 3, 17.5, 9); eye(c, 13, 10); eye(c, 18, 10); },
    stag(c, f) { if (f) for (const s of [-1, 1]) E(c, 'rgba(240,220,200,.7)', 16 + s * 9, 18, 5, 2.4, s * (.5 - f * .4)); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) L(c, '#3a2012', 1.3, 16 + s * 5, 16 + k * 3, 16 + s * 9, 15 + k * 4, 16 + s * 10, 18 + k * 4); E(c, '#6a3a20', 16, 20, 6, 7); E(c, '#a8683c', 14, 17.5, 2.6, 4); L(c, '#3a1c0e', 1, 16, 14, 16, 26); E(c, '#4a2614', 16, 12, 4.6, 3.2); for (const s of [-1, 1]) { L(c, '#7a4424', 2.4, 16 + s * 3, 10, 16 + s * 7, 6, 16 + s * 6, 2, 16 + s * 3, 1); L(c, '#7a4424', 1.5, 16 + s * 7, 6, 16 + s * 4, 5); } eye(c, 12, 12, '#ff8a4a'); eye(c, 19, 12, '#ff8a4a'); },
    scarab(c, f) { for (const s of [-1, 1]) { E(c, f ? 'rgba(255,240,200,.75)' : '#8a6a1c', 16 + s * 8, 17, 6, 3, s * (.7 - f * .5)); for (let k = 0; k < 2; k++) L(c, '#6a4a10', 1.4, 16 + s * 5, 19 + k * 3, 16 + s * 10, 22 + k * 3); } E(c, '#c89a30', 16, 19, 6.5, 7); E(c, '#ffe08a', 13.8, 16, 2.4, 3.4); L(c, '#6a4a10', 1, 16, 13, 16, 26); R(c, '#2a9aa8', 12, 13, 8, 2); E(c, '#a87a20', 16, 11, 4.5, 2.6); E(c, '#ff5a4a', 16, 5.5, 3, 3); E(c, '#ffc0a0', 15, 4.5, 1, 1); L(c, '#a87a20', 1.3, 12.5, 10, 11, 5, 13, 3.5); L(c, '#a87a20', 1.3, 19.5, 10, 21, 5, 19, 3.5); },
    pillbug(c, f) { E(c, '#5a6070', 16, 18, 10, 6.5); P(c, '#5a6070', 6, 18, 26, 18, 25, 24, 7, 24); for (let k = 0; k < 6; k++) { R(c, k % 2 ? '#8a92a4' : '#6e7688', 8 + k * 3, 13 + Math.abs(k - 2.5) * .9, 2.4, 11 - Math.abs(k - 2.5) * .8); } R(c, '#c8a050', 7, 22, 18, 1.5); for (let k = 0; k < 5; k++) L(c, '#3a3e4a', 1.3, 9 + k * 3.5, 24, 8.5 + k * 3.5 + f, 27); E(c, '#4a5060', 26, 20, 2.8, 3); eye(c, 26, 18); L(c, '#4a5060', 1, 27, 17, 30, 13); },
    // ---- 第2章 ----
    salamander(c, f) { L(c, '#a83018', 4, 12, 20, 6, 24, 4, 19, 8, 16); L(c, '#ffb040', 1.5, 6, 23, 5, 19, 8, 17); for (let k = 0; k < 4; k++) P(c, k % 2 ? '#ffd860' : '#ff9030', 9 + k * 3.2, 14, 9 + k * 3.2 + f, 6 + (k % 2) * 3, 13 + k * 3.2, 14); E(c, '#d8482a', 16, 18, 7, 4.8); E(c, '#ffc078', 17, 20.5, 5, 2.2); E(c, '#e85a34', 24, 13, 5, 4); R(c, '#e85a34', 25, 13, 6, 3.5); eye(c, 24, 11, '#ffffff'); R(c, '#7a1a0c', 26, 16, 5, 1); for (const [x, o] of [[12, f], [20, -f]]) { L(c, '#b03820', 2.4, x, 21, x - 1 + o, 26); L(c, '#ffb040', 1.2, x - 2 + o, 26.5, x + 1.5 + o, 26.5); } P(c, '#fff0a0', 6, 13, 4, 18, 9, 18); },
    jelly(c, f) { for (let k = 0; k < 5; k++) { const x = 9 + k * 3.5, w = Math.sin(k * 2 + f * 2) * 2; L(c, k % 2 ? '#fff06a' : '#a8b8ff', 1.4, x, 16, x + w, 21, x - w, 25, x + w, 29); } P(c, '#6a78d8', 5, 16, 6, 9, 11, 4, 21, 4, 26, 9, 27, 16, 23, 18, 20, 16, 16, 18, 12, 16, 9, 18); P(c, '#a8b4ff', 8, 12, 9, 8, 13, 5, 16, 5, 12, 9, 11, 14); E(c, '#fff8b0', 16, 12, 3.5, 3); eye(c, 12, 13, '#ffffff'); eye(c, 18, 13, '#ffffff'); L(c, '#fff06a', 1, 21, 7, 23, 10, 21, 10, 23, 13); },
    owlet(c, f) { const u = f * 5; for (const s of [-1, 1]) { P(c, '#7a5630', 16 + s * 4, 14, 16 + s * 10, 9 - u, 16 + s * 15, 11 - u, 16 + s * 14, 16 - u * .4, 16 + s * 12, 19, 16 + s * 6, 21); for (let k = 0; k < 3; k++) L(c, '#d8b070', 1.3, 16 + s * (6 + k * 2.6), 14 - u * .5, 16 + s * (7.5 + k * 2.6), 19 - k - u * .2); } E(c, '#8a643a', 16, 18, 6.5, 8); E(c, '#f0dcb0', 16, 20.5, 4, 5); for (let k = 0; k < 3; k++) R(c, '#a8804a', 14 + (k % 2) * 2, 18 + k * 2.5, 2, 1); P(c, '#8a643a', 10, 10, 9, 3, 14, 7); P(c, '#8a643a', 22, 10, 23, 3, 18, 7); E(c, '#c8a050', 12.7, 11.5, 3.6, 3.6); E(c, '#c8a050', 19.3, 11.5, 3.6, 3.6); E(c, '#fffbe0', 12.7, 11.5, 2.3, 2.3); E(c, '#fffbe0', 19.3, 11.5, 2.3, 2.3); R(c, '#201018', 12, 11, 2, 2); R(c, '#201018', 18, 11, 2, 2); P(c, '#ff9a3a', 14.8, 13, 17.2, 13, 16, 16.5); L(c, '#ff9a3a', 1.4, 13, 26, 13, 28); L(c, '#ff9a3a', 1.4, 19, 26, 19, 28); },
    mandrake(c, f) { for (const [a, b] of [[-9, 4], [-4, 0], [3, 1], [9, 5]]) { P(c, '#4a9a3a', 16, 12, 16 + a - 2, b + 5 + f, 16 + a, b + f, 16 + a + 3, b + 5 + f); L(c, '#a8e070', .9, 16, 11, 16 + a, b + 3 + f); } E(c, '#ff80a0', 15, 4 - f, 2.2, 2.2); E(c, '#fff0a0', 15, 4 - f, 1, 1); P(c, '#b8804a', 10, 13, 16, 10.5, 22, 13, 23, 19, 19, 26, 16, 24, 13, 26, 9, 19); P(c, '#dca868', 11, 14, 15, 12, 14, 20, 11, 19); L(c, '#8a5a30', 2, 10, 17, 5, 20 + f, 3, 18 + f); L(c, '#8a5a30', 2, 22, 17, 27, 20 - f, 29, 18 - f); L(c, '#8a5a30', 2.2, 14, 25, 12, 29); L(c, '#8a5a30', 2.2, 18, 25, 20, 29); eye(c, 13, 16, '#c0ff80'); eye(c, 18, 16, '#c0ff80'); R(c, '#4a2a14', 14, 20, 4, 2); },
    griffin(c, f) { const u = f * 6; P(c, '#a87820', 13, 14, 8, 6 - u, 1, 5 - u, 3, 10 - u * .7, 1, 13 - u * .5, 5, 15, 5, 18, 11, 18); P(c, '#ffd870', 13, 14, 8, 6 - u, 3, 6 - u, 7, 12 - u * .4); for (let k = 0; k < 3; k++) L(c, '#fff0b0', 1, 10 - k * 2.4, 14 - k, 7 - k * 2.4, 9 - u * .8); L(c, '#c8963a', 2, 8, 21, 3, 25, 4, 28); E(c, '#8a5a1c', 4, 28.5, 2, 1.6); E(c, '#dcae4a', 14, 20, 7, 4.8); L(c, '#b8862c', 2.6, 10, 23, 9, 28); L(c, '#b8862c', 2.6, 18, 23, 19, 28); E(c, '#fff4d8', 20, 15, 4.5, 5); E(c, '#fff4d8', 23, 10, 4.4, 4); P(c, '#fff4d8', 20, 8, 19, 3, 23, 6); P(c, '#ff9a2a', 26, 9, 31, 11, 28, 14, 26, 12.5); eye(c, 23, 9, '#ff5a3a'); R(c, '#e03a3a', 17, 17, 6, 1.6); E(c, '#60e0ff', 20, 19, 1.6, 1.6); },
    mirrorfox(c, f) { for (let k = 0; k < 3; k++) { const a = -2.6 - k * .42 + f * .08, x = 9 + Math.cos(a) * 9, y = 20 + Math.sin(a) * 13; P(c, '#8ab4e0', 11, 21, x - 3, y + 3, x, y - 3, x + 4, y + 3); P(c, '#ffffff', x - 2, y + 1, x, y - 3, x + 2.5, y + 1); } E(c, '#b8d4f4', 16, 21, 6.5, 4.4); L(c, '#7aa4d4', 2.2, 12, 23, 11 + f, 28); L(c, '#7aa4d4', 2.2, 20, 23, 21 - f, 28); E(c, '#ffffff', 19, 21, 3, 3.4); P(c, '#b8d4f4', 17, 12, 17, 5, 21, 9); P(c, '#b8d4f4', 23, 10, 27, 5, 27, 12); P(c, '#ffb0e0', 18, 10, 18, 7, 20, 9); P(c, '#c8e0fa', 17, 11, 27, 11, 26, 15, 22, 19, 18, 15); P(c, '#ffffff', 20, 15, 24, 15, 22, 19); eye(c, 19, 12, '#ff80d0'); eye(c, 24, 12, '#ff80d0'); R(c, '#201828', 21.5, 17.5, 1.5, 1.5); P(c, '#e8fbff', 20.5, 9, 22, 6.5, 23.5, 9, 22, 11); },
    swan(c, f) { const u = f * 5; P(c, '#dfe6f4', 13, 17, 7, 7 - u, 1, 6 - u, 3, 11 - u * .6, 2, 15 - u * .3, 6, 18, 6, 21, 13, 22); P(c, '#ffffff', 13, 17, 7, 7 - u, 3, 8 - u, 8, 15 - u * .3); for (let k = 0; k < 3; k++) L(c, '#b0bcd8', .9, 11 - k * 2.6, 19 - k, 8 - k * 2.6, 13 - u * .5); P(c, '#eef2fa', 8, 19, 2, 21, 7, 25); E(c, '#f8faff', 14, 21, 7.5, 5); L(c, '#ffffff', 3.4, 19, 19, 23, 16, 22, 11, 23, 7); E(c, '#ffffff', 24, 6.5, 3, 2.6); P(c, '#ff9a3a', 26, 6, 31, 8, 26, 8.5); R(c, '#201828', 25, 7, 2, 1); eye(c, 23, 5, '#ffffff'); P(c, '#ffd86a', 21, 4, 21, 0, 23, 2, 24.5, 0, 26, 2, 27, 0.5, 26.5, 4); E(c, '#8ae0ff', 18, 23, 1.3, 1.3); },
    hawk(c, f) { const u = f * 6; P(c, '#4a5468', 14, 14, 9, 7 - u, 0, 6 - u, 2, 10 - u * .7, 1, 13 - u * .5, 5, 15 - u * .2, 5, 18, 12, 19); P(c, '#8a96ac', 14, 14, 9, 7 - u, 2, 7 - u, 8, 12 - u * .4); R(c, '#c83a2a', 4, 9 - u * .7, 3, 2); P(c, '#3a4254', 9, 20, 1, 24, 3, 27, 12, 23); E(c, '#5a667c', 15, 19, 7, 5); for (let k = 0; k < 3; k++) R(c, '#c8a050', 11 + k * 3, 18, 1.4, 1.4); R(c, '#2a2e3a', 12, 22, 13, 4); R(c, '#7a8498', 12, 22, 13, 1.4); R(c, '#14141c', 24, 21.5, 3, 5); E(c, '#6a768c', 22, 12, 4.4, 4); R(c, '#c83a2a', 19, 8, 6, 2); P(c, '#e0a83a', 25, 11, 31, 14, 27, 16, 25, 14.5); R(c, '#14141c', 21, 11, 5, 2.4); R(c, '#ff5a3a', 23, 11, 2, 2); },
    hydra(c, f) { wing(c, 13, 16, 1, f, '#3a5a3a', '#7ab86a', '#4a8a4c'); L(c, '#3a7a4a', 3, 11, 23, 5, 27, 2, 24); E(c, '#4a9a5a', 14, 21, 7, 5); E(c, '#d8f0a0', 15, 23.5, 4.5, 2.2); L(c, '#c8502c', 3.8, 16, 19, 18, 13, 17, 8); L(c, '#4a9ac8', 3.8, 19, 20, 24, 18, 25, 14); E(c, '#d85a34', 18, 6, 4, 3.2); R(c, '#d85a34', 19, 6, 6, 3); P(c, '#ffd166', 15, 5, 12, 1, 18, 3); eye(c, 18, 4, '#fff06a'); R(c, '#ffd166', 24, 9, 2, 1.5); E(c, '#5ab0dc', 26, 12.5, 3.8, 3); R(c, '#5ab0dc', 26, 12.5, 5.5, 3); P(c, '#ffffff', 23, 11, 21, 7, 26, 10); eye(c, 26, 10.5, '#ffffff'); L(c, '#2a5a34', 2, 11, 25, 10, 29); L(c, '#2a5a34', 2, 18, 25, 18, 29); },
    timemoth(c, f) { const w = 1 - Math.abs(f) * .28; for (const s of [-1, 1]) { P(c, '#c8963a', 16, 14, 16 + s * 5 * w, 2, 16 + s * 14 * w, 1, 16 + s * 15 * w, 11, 16 + s * 8 * w, 17); P(c, '#fff0c8', 16, 14, 16 + s * 6 * w, 4, 16 + s * 12.5 * w, 3, 16 + s * 13 * w, 10, 16 + s * 8 * w, 15); P(c, '#6a5ab8', 16, 16, 16 + s * 11 * w, 17, 16 + s * 12 * w, 25, 16 + s * 8 * w, 29, 16 + s * 4 * w, 23); P(c, '#b0a0f0', 16, 17, 16 + s * 9 * w, 18, 16 + s * 9 * w, 24, 16 + s * 5 * w, 21); E(c, '#2a2438', 16 + s * 9.5 * w, 8, 3.4 * w, 3.4); E(c, '#fffbe8', 16 + s * 9.5 * w, 8, 2.6 * w, 2.6); L(c, '#2a2438', .9, 16 + s * 9.5 * w, 8, 16 + s * 9.5 * w, 6); L(c, '#2a2438', .9, 16 + s * 9.5 * w, 8, 16 + s * 11 * w, 8.7); } E(c, '#8a6420', 16, 17, 2.2, 7.5); for (let k = 0; k < 3; k++) R(c, '#ffe29a', 14, 14 + k * 3, 4, 1); E(c, '#ffe29a', 16, 9, 2.6, 2.3); L(c, '#ffe29a', 1, 15, 8, 12, 3, 10, 3); L(c, '#ffe29a', 1, 17, 8, 20, 3, 22, 3); },
    puffer(c, f) { const r = 9 + f * 1.2; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; P(c, k % 2 ? '#fff0c0' : '#e8b050', 15 + Math.cos(a - .16) * r, 16 + Math.sin(a - .16) * r * .92, 15 + Math.cos(a) * (r + 5), 16 + Math.sin(a) * (r + 5) * .92, 15 + Math.cos(a + .16) * r, 16 + Math.sin(a + .16) * r * .92); } P(c, '#e8963a', 5, 16, 0, 11 + f * 2, 1, 16, 0, 21 - f * 2); E(c, '#e8a83a', 15, 15.5, r, r * .92); E(c, '#fff6e0', 16, 19.5, r * .8, r * .52); for (const [x, y] of [[10, 10], [15, 8], [8, 14], [14, 12]]) E(c, '#a8641c', x, y, 1.5, 1.2); P(c, '#c87a28', 13, 17, 8, 20 + f, 13, 21); E(c, '#ffffff', 20, 13.5, 3, 3); E(c, '#201828', 21, 13.5, 1.6, 1.8); R(c, '#ffffff', 21, 12.5, 1, 1); E(c, '#d8604a', 24, 18, 1.8, 1.4); E(c, '#ffb0a0', 19, 18, 1.5, 1); },
    octopus(c, f) { for (let k = 0; k < 6; k++) { const x = 6.5 + k * 3.8, w = Math.sin(k * 1.7 + f * 2) * 2.2; L(c, '#4a3a7a', 3.4, 16 + (x - 16) * .7, 17, x + w * .4, 23, x + w + (x < 16 ? -2 : 2), 28); L(c, '#8a74c8', 1.6, 16 + (x - 16) * .7, 17, x + w * .4, 23, x + w + (x < 16 ? -2 : 2), 28); R(c, '#e0c8ff', x + w * .4 - .5, 23, 1.2, 1.2); } E(c, '#5a4894', 16, 11, 8.6, 9); E(c, '#8a74c8', 14.4, 9, 6, 6.2); E(c, '#b8a4ec', 12.6, 6.4, 2.4, 1.8); E(c, '#ffffff', 12.6, 13.6, 2.7, 2.9); E(c, '#ffffff', 19.6, 13.6, 2.7, 2.9); E(c, '#1a1228', 13.1, 14, 1.5, 1.8); E(c, '#1a1228', 20, 14, 1.5, 1.8); E(c, '#2a2050', 16.2, 18, 1.6, 1.3); E(c, 'rgba(255,140,190,.6)', 10, 17, 1.4, .9); E(c, 'rgba(255,140,190,.6)', 22.4, 17, 1.4, .9); },
    turtle(c, f) { for (const [x, o] of [[8, f], [21, -f]]) { L(c, '#3a6a4a', 3.6, x, 22, x - 1 + o, 28); R(c, '#8ac890', x - 2.6 + o, 27, 3.4, 1.4); } P(c, '#4a8a5a', 5, 21, 0, 23 + f * .5, 5, 24); E(c, '#5aa06a', 26, 17.5, 4.4, 3.8); E(c, '#8ad09a', 25.6, 16, 2.6, 1.6); eye(c, 26, 15, '#80fff0'); R(c, '#2a4a34', 27, 19, 3, 1); E(c, '#2a5a60', 14, 21, 10.5, 4); P(c, '#1e5a64', 3, 21, 6, 13, 14, 9, 22, 13, 25, 21); P(c, '#3aa0a0', 5, 20, 8, 14, 14, 11, 14, 20); for (const [x, y, h, w] of [[9, 15, 9, 3], [14, 12, 12, 3.6], [19, 15, 8, 2.8]]) { P(c, '#4ac8c0', x - w, y, x - w * .5, y - h * .7, x + .4, y - h, x + w, y - h * .5, x + w, y); P(c, '#c8fff4', x - w * .6, y, x - w * .3, y - h * .65, x + .2, y - h * .9, x, y); } R(c, '#c8e8c0', 5, 20.4, 19, 1.4); },
    bellbat(c, f) { const u = f * 6; for (const s of [-1, 1]) { P(c, '#2e2a4a', 16, 13, 16 + s * 6, 7 - u, 16 + s * 15, 5 - u, 16 + s * 14, 15 - u * .3, 16 + s * 11, 13 - u * .3, 16 + s * 9, 18, 16 + s * 5, 16); P(c, '#5a5488', 16, 13, 16 + s * 6, 8 - u, 16 + s * 11, 9 - u * .7, 16 + s * 7, 15); } E(c, '#3e3a62', 16, 14, 4.6, 5); P(c, '#3e3a62', 12, 11, 11, 4, 15, 8); P(c, '#3e3a62', 20, 11, 21, 4, 17, 8); P(c, '#e0a0b8', 12.6, 9, 12, 5.5, 14.4, 8); P(c, '#e0a0b8', 19.4, 9, 20, 5.5, 17.6, 8); eye(c, 13, 12); eye(c, 18, 12); R(c, '#6a4a1a', 15, 18, 2, 3); P(c, '#c8963a', 11, 28, 12.4, 22, 16, 20, 19.6, 22, 21, 28); P(c, '#ffe29a', 12.6, 27, 13.6, 22.6, 15, 21.4, 14.6, 27); R(c, '#8a6020', 10, 27.5, 12, 1.8); E(c, '#5a3c14', 16 + f, 30, 1.6, 1.4); },
    dawndragon(c, f) { wing(c, 14, 13, 1.05, f, '#c8782a', '#ffc070', '#f07a5a'); L(c, '#e8a850', 3.4, 12, 21, 6, 26, 2, 24, 3, 20); P(c, '#fff4c8', 3, 21, 0, 17, 4, 15, 6, 19); E(c, '#f0c060', 15, 19.5, 6.8, 5.2); E(c, '#fff4d8', 16.5, 21.5, 4.6, 2.8); for (let k = 0; k < 3; k++) P(c, '#ff7a6a', 9 + k * 3, 16, 9 + k * 3, 11, 12 + k * 3, 15); L(c, '#f0c060', 4.6, 19, 17, 22, 12, 23, 9); E(c, '#ffd87a', 24, 8, 4.6, 3.6); R(c, '#ffd87a', 25, 8, 6, 3.6); P(c, '#ffffff', 22, 6, 17, 2, 24, 4); P(c, '#ffffff', 25, 5, 24, 0, 28, 5); eye(c, 25, 6, '#80f0ff'); R(c, '#a85a1c', 27, 10.5, 4, 1); wing(c, 19, 15, -.6, f, '#c8782a', '#ffd890', '#ff9a70'); E(c, '#80f0ff', 19, 18, 1.8, 1.8); L(c, '#c88a34', 2.2, 12, 24, 11, 28); L(c, '#c88a34', 2.2, 18, 24, 19, 28); },
  };
  const cache = {}, FR = [0, 1, .3, -1];
  const get = (t, k = 0) => cache[t + k] || (cache[t + k] = (() => { const c = CRISP.mk2(34, 34), x = c.getContext('2d'); x.translate(1, 1); if (A[t]) A[t](x, FR[k]); else { x.imageSmoothingEnabled = false; x.drawImage(IMG.bird, k ? 16 + ((k & 1) * 16) : 0, 0, 16, 16, 4, 5, 24, 24); }
    if (!A[t]) return c; const o = CRISP.finish(c, { soft: 1 }), d = o.getContext('2d').getImageData(0, 0, 34, 34).data; let a = 34, b = 34, e = 0, h = 0; for (let y = 0; y < 34; y++) for (let q = 0; q < 34; q++) if (d[(y * 34 + q) * 4 + 3] > 40) { a = Math.min(a, q); b = Math.min(b, y); e = Math.max(e, q); h = Math.max(h, y); } o.box = [a, b, e - a + 1, h - b + 1]; return o; })());
  return { A, get };
})();
// 小さな絵（図鑑・持ち物・落とし物）：中身の大きさに合わせて枠いっぱいに
const _glyphF = glyph;
glyph = function (c, name, x, y, s = 1) {
  if (typeof name === 'string' && name.startsWith('f:') && FA.A[name.slice(2)]) { const im = FA.get(name.slice(2)), [a, b, w, h] = im.box, W = 16 * s, k = Math.min(W / w, W / h); c.save(); c.imageSmoothingEnabled = k < 1; c.drawImage(im, a, b, w, h, Math.round(x + (W - w * k) / 2), Math.round(y + (W - h * k) / 2), Math.round(w * k), Math.round(h * k)); c.restore(); return; }
  return _glyphF(c, name, x, y, s);
};
// 肩と空の上の使い魔：元の大きさで描く（第2章の仲間は大きい）。向きは進む方へ
const _drawBirdF = drawBird;
drawBird = function () {
  const t = S.eq.fam || 'bird'; if (!FA.A[t] || bird.st === 'broken' || bird.st === 'wind') return _drawBirdF();
  const D = FAMDEF[t], air = ['fly', 'back', 'hop', 'pull'].includes(bird.st), hover = D.from || air, k = air ? 1 + (time * 14 | 0) % 3 : D.from ? [0, 1, 2, 3][(time * 7 | 0) % 4] : 0, im = FA.get(t, k), big = (D.from ? 1 : .72) * (t === 'puffer' && S.famPuff > time ? 1.4 : 1), W = 34 * big;
  let dir = girl.dir === 'left' ? -1 : 1; if (bird.st === 'fly' && bird.target) { const T = bird.target.enemy || bird.target; dir = T.x < bird.x ? -1 : 1; } else if (bird.st === 'back') dir = girl.x < bird.x ? -1 : 1;
  const bx = Math.round(bird.x + (bird.st === 'shoulder' && D.from ? -dir * 16 : 0)), by = Math.round(bird.y + 4 - W + (hover ? Math.sin(time * 4) * 2 : 0) + (D.from ? 1 : 0));
  g.save(); if (bird.cd > 0 && bird.st === 'shoulder') g.globalAlpha = .6; g.translate(bx, 0); g.scale(dir, 1); g.imageSmoothingEnabled = false; g.drawImage(im, -W / 2, by, W, W); g.restore();
  if (D.from && Math.random() < .12) { const col = { salamander: '#ff8a3d', jelly: '#fff06a', owlet: '#e8d0a0', mandrake: '#8ae04a', griffin: '#ffd870', mirrorfox: '#c0f0ff', swan: '#ffffff', hawk: '#8a96ac', hydra: '#7ab86a', timemoth: '#ffe29a', dawndragon: '#ffc070', bellbat: '#ffd890', puffer: '#ffd890', octopus: '#8a74c8', turtle: '#8af0e0', flock: '#ffe29a', dawnbird: '#ff9a4a', petaldrake: '#ffb0d0' }[t]; parts.push({ x: bird.x + (Math.random() - .5) * 24, y: bird.y - 8, vx: 0, vy: 12, life: .5, col, g: 0 }); }
};

// ---- カードの効き目を、体当たり（Q）と肩からの攻撃にかける。回数・数は倍率どおり（多すぎる分は一回の威力にまとめる）----
{ const fh = famHit; famHit = function (n) {
  const t = S.eq.fam, f = famFx(), K = Math.max(1, Math.round(f.para * f.fan)), V = Math.max(1, Math.round(f.vol)), k = Math.min(K, 5), v = Math.min(V, 4);
  const shot = m0 => { const h = enemyHitbox(m0), L = [m0, ...nearFoes(h.x, h.y, 170).filter(m => m !== m0)], X = famSoft(K * V) / v * Math.min(k, L.length) / k; for (let i = 0; i < k; i++) { const m = L[i % L.length]; if (m.hp > 0) withFam(f, X, () => fh(m)); } };
  shot(n); if (f.inf) bird.cd *= .5;
  for (let j = 1; j < v; j++) later(j * .13, () => { if (S.eq.fam !== t) return; const h = enemyHitbox(n), m = n.hp > 0 ? n : nearFoes(h.x, h.y, 200)[0], c = bird.cd; if (m) shot(m); bird.cd = c; }); };
  const fp = famPassive; famPassive = function (dt) {
    const c = curFam(); if (!c || !['attack', 'hinder'].includes(famCat(c.t))) return fp(dt); const f = famFx(), M = famShots(f), m = Math.min(M, 5), X = famSoft(M) / m, was = S.famT || 0;
    withFam(f, X, () => fp(dt)); if (was - dt > 0 || S.famT === .2) return; if (f.inf) S.famT *= .5;
    for (let j = 1; j < m; j++) later(j * .08, () => { if (S.eq.fam !== c.t) return; const T = S.famT; S.famT = 0; withFam(f, X, () => fp(0)); S.famT = T; }); };
  const ff = window.famFlySpeed; window.famFlySpeed = () => ff() * (1 + .3 * famFx().ghost); }
{ const q0 = quill; quill = function (kind, x, y, n, dmg, o = {}) { return q0(kind, x, y, n, dmg, { ...o, f: FAMF }); }; }
