// 夜明けの城 — 28面の見た目・隠し部屋・落とし物と、新しいカード・使い魔
//   呪い（28〜・カード）… さした武器（使い魔）の威力が Lv1つにつき +20%。そのかわり、受けるダメージも Lv1つにつき +6%
//   夢喰い獏（28〜・使い魔）… 妨害。まわりの敵を眠らせ、飛んでくる弾を食べる
'use strict';
{ const K = LOOKKIT;
  // 28 王の寝室：紫紺の寄せ木、星の象眼
  LOOK[28] = { cap: '#140e28', amb: 150, mote: 'soul', floor(c, r) { for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { const o = ((x + y) / 32) % 2; c.fillStyle = K.mix(o ? '#5a4c84' : '#4a3e72', .93 + r() * .14); c.fillRect(x, y, 32, 32); c.fillStyle = 'rgba(20,10,44,.35)'; for (let k = 1; k < 4; k++) o ? c.fillRect(x, y + k * 8, 32, 1) : c.fillRect(x + k * 8, y, 1, 32); c.fillStyle = 'rgba(200,180,255,.13)'; c.fillRect(x, y, 32, 1); c.fillRect(x, y, 1, 32); c.fillStyle = 'rgba(10,4,30,.45)'; c.fillRect(x, y + 31, 32, 1); c.fillRect(x + 31, y, 1, 32); } for (let y = 0; y < 256; y += 128) for (let x = 0; x < 256; x += 128) { c.fillStyle = '#b89ae0'; c.beginPath(); for (let k = 0; k < 8; k++) { const R = k % 2 ? 2.6 : 8, a = k * .7854; c.lineTo(x + 64 + Math.cos(a) * R, y + 64 + Math.sin(a) * R); } c.fill(); } },
    wall(c, r) { K.panel(c, r, { w: 64, base: '#46307a', lo: '#1c1040', hi: '#6a50a8' }); for (let x = 0; x < 256; x += 64) { for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(214,190,255,.2)'; c.beginPath(); c.arc(x + 14 + (k % 2) * 32, 15 + (k >> 1) * 22, 6, .6, 5.2); c.arc(x + 17 + (k % 2) * 32, 14 + (k >> 1) * 22, 5, 5, .8, true); c.fill(); } c.fillStyle = '#6a4a8a'; c.fillRect(x, 0, 5, 64); c.fillStyle = '#c8a0e8'; c.fillRect(x, 0, 2, 64); } c.fillStyle = '#c8b070'; c.fillRect(0, 0, 256, 3); K.skirt(c, '#1c1040', '#c8b070'); }, deco: ['portrait', 'portrait', 'banner'] };
}
Object.assign(SECRET, { 28: { room: [92, 21, 98, 26], door: [92, 23], kind: 'trio', at: [[67, 16], [73, 16], [86, 16]] } });
{ const S0 = window.AMB_SCN, C = window.AMB_KIT; if (S0 && C) S0[28] = { bed: () => C.bed(260, 900, .004), ev: [[5, 10, () => C.chime(C.R(900, 1500), .006)], [8, 15, () => C.chime(C.R(420, 560), .006)]] }; } // 静かな夜気・遠いオルゴール
Object.assign(CRISP_BOX, { nightling: [90, 90, 20], pillowbug: [110, 110, 24], nightshade: [180, 180, 40], dreamgirl: [360, 330, 70] });
NO_RESPAWN.push('nightshade', 'dreamgirl');
Object.assign(HARD, { 28: [1.1, 4.8, 4.6] });
Object.assign(ENEMY_ST, { nightling: [28], pillowbug: [28], nightshade: [28], dreamgirl: [28] });
Object.assign(FAVOR, { nightling: [['c:curse', .05], ['c:ghost', .03]], pillowbug: [['c:swift', .05], ['c:vital', .04]], nightshade: [['c:curse', .4], ['w:karashield', .3]], dreamgirl: [['f:baku', .35], ['c:curse', .35], ['c:luck', .12]] });
Object.assign(BOSS_W, { dreamgirl: 'w:bolter_17' }); MID_W.nightshade = 'beamturret_16';

// ================= カード：呪い =================
CARD_T.splice(CARD_T.indexOf('timestop'), 0, 'curse');
Object.assign(CARD_FROM, { curse: 28 }); Object.assign(CARD_COL, { curse: '#b04ae0' }); Object.assign(CARD_MAX, { curse: 10 }); Object.assign(CARD_NAME, { curse: '呪い' });
const cursePow = l => .2 * l, curseHurt = l => .06 * l;
window.curseOf = E => { let s = 0; if (E) for (const c of [...(E.ench || []), ...(E.bonus || [])]) if (c && c.t === 'curse') s += +c.lv; return s; };
window.curseTake = () => 1 + gearSum('curse', curseHurt);
CARD_ART2.curse = (c, k, D) => { c.fillStyle = D; c.beginPath(); c.arc(8 * k, 6.8 * k, 4.6 * k, 0, 7); c.fill(); c.fillRect(5.2 * k, 9.5 * k, 5.6 * k, 3.4 * k); c.fillStyle = 'rgba(255,255,255,.92)'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(8 * k + s * .8 * k, 7.6 * k); c.lineTo(8 * k + s * 3.4 * k, 5.4 * k); c.lineTo(8 * k + s * 3 * k, 8.2 * k); c.fill(); } for (const x of [6, 7.6, 9.2]) c.fillRect(x * k, 11 * k, .9 * k, 2.4 * k); c.strokeStyle = D; c.lineWidth = 1.2 * k; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(8 * k + s * 4 * k, 4 * k); c.quadraticCurveTo(8 * k + s * 6.4 * k, 2.4 * k, 8 * k + s * 5 * k, .8 * k); c.stroke(); } };
{ const h0 = hurtGirl; hurtGirl = function (a, x, y) { return h0(a * curseTake(), x, y); }; } // 一発の上限（最大体力の45%）は、ほかと同じ

// ================= 使い魔：夢喰い獏 =================
Object.assign(FAMDEF, { baku: { cat: 'hinder', eff: 'ring', R: 160, dur: 3, spd: 250, cd: 3.4, prc: 11, pow: 10, cap: 99, from: 28, P: 5200 } }); if (!FAM_T.includes('baku')) FAM_T.push('baku'); FAM_CD.baku = FAMDEF.baku.cd;
FAM_NAME.baku = '夢喰い獏'; FAM_DESC.baku = 'まわりの敵を眠らせ、近くの弾を食べる。眠っている間は傷 +20%';
function bakuEat(x, y, R) { let k = 0; for (let i = fshots.length - 1; i >= 0; i--) { const s = fshots[i]; if (Math.hypot(s.x - x, s.y - y) > R) continue; fshots.splice(i, 1); if (k++ < 14) parts.push({ x: s.x, y: s.y, vx: (bird.x - s.x) * 3, vy: (bird.y - 8 - s.y) * 3, life: .32, col: '#d8b0ff', g: 0, s: 4 }); } if (k) tone(500, 900, .15, 'sine', .04); return k; }
{ const h0 = hinderNear; hinderNear = function (dt, t, D) { const a = S.famT || 0; h0(dt, t, D); if (t === 'baku' && S.famT > a) { bakuEat(girl.x, girl.y - 16, 150); for (const m of nearFoes(girl.x, girl.y - 16, 130)) parts.push({ x: m.x, y: m.y - 50, vx: 10, vy: -26, life: 1, col: '#ffffff', g: 0, s: 3 }); } }; }
{ const f0 = famHit; famHit = function (n) { const t = S.eq.fam, h = t === 'baku' ? enemyHitbox(n) : null; const r = f0(n); if (h) bakuEat(h.x, h.y, 170); return r; }; }
FA.A.baku = (c, f) => { const E = (col, x, y, a, b = a, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); }, L = (col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  // 夜色の前半身と白い後ろ半分、長く曲がる鼻、星の模様
  E('#1a0e34', 13, 19, 10.6, 7.6); for (const x of [6, 11, 17, 21]) { L('#1a0e34', 5, x, 22, x + (x % 2 ? f : -f) * .6, 28); L(x < 12 ? '#e8e0fa' : '#5a3ca8', 2.8, x, 22, x + (x % 2 ? f : -f) * .6, 27.4); } E('#e8e0fa', 9, 18.6, 6.6, 6); E('#5a3ca8', 17, 18.6, 6.4, 6.2); E('#8a68e0', 16, 16, 4.6, 2.8, -.2); E('#fff0a0', 18, 20, 1.2); E('#fff0a0', 14.6, 18, .9);
  E('#1a0e34', 23.4, 13, 6.4, 5.8); E('#5a3ca8', 23.4, 13, 5.2, 4.6); E('#8a68e0', 22.6, 11.2, 3, 1.9); L('#1a0e34', 5.4, 27, 14, 30, 17, 29, 21 + f * .6); L('#8a68e0', 3, 27, 14, 29.6, 17, 28.8, 20.6 + f * .6); E('#1a0e34', 19.6, 7.6, 2.8, 3.4); E('#e8e0fa', 19.6, 7.8, 1.5, 2); L('#1a0e34', 1.6, 24, 12.6, 26, 13.4, 27, 12.6); };

// ---- 面の数 ----
