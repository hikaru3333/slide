'use strict';
// ================= 敵ごとに出やすいもの ＋ アイテム図鑑 =================
// FAVOR：敵の種類ごとに、倒したときに出やすいもの（いつもの落とし物に加えて、この確率で落とす）
//   素材名 … その素材 / 'w:系統' … その系統の武器（その面で出る段階）/ 'c:種類' … その種類のカード / 'f:使い魔'
const FAVOR = {
  rat: [['wood', .15], ['nail', .15], ['c:knock', .02]],
  war: [['gear', .2], ['spring2', .08], ['w:sword', .03]],
  machine: [['goldgear', .15], ['w:crossbow', .05]],
  spider: [['c:para', .03], ['f:weaver', .02]],
  bat: [['f:bat', .09], ['c:homing', .02]],
  beetle: [['f:beetle', .09], ['tin', .06]],
  wyvern: [['f:wyvern', .08], ['c:fire', .03]],
  brute: [['ratchet', .06], ['w:hammer', .04], ['f:stag', .04]],
  pump: [['can', .1], ['c:ice', .02]],
  keeper: [['oldlamp', .08], ['c:fan', .03], ['f:firefly', .05]],
  golem: [['core', .05], ['w:mstar', .04], ['f:scarab', .04]],
  sentry: [['magnet', .06], ['w:laser', .04], ['f:thunderbird', .04]],
  mole: [['powder', .15], ['w:bomb', .04], ['f:pillbug', .05]],
  pickman: [['nail', .2], ['w:axe', .04]],
  snowman: [['c:ice', .04], ['f:frostmoth', .04]],
  wraith: [['c:ghost', .03], ['f:moth', .04]],
  armork: [['w:spear', .04], ['w:whip', .03]],
  snuffer: [['oldlamp', .05], ['c:blast', .03]],
  corker: [['powder', .1], ['w:bombgun', .04]],
  tapster: [['w:flamer', .04], ['c:fire', .03]],
  cagebot: [['c:shock', .04], ['w:beam', .03]],
  doll: [['w:dagger', .05], ['c:multi', .03]],
  // 第2章
  cook: [['w:flameaxe', .03], ['c:poison', .04], ['wood', .15]], potlid: [['w:axe', .04], ['c:knock', .04], ['tin', .08]], cauldron: [['c:poison', .3], ['c:fire', .25]],
  pincrab: [['w:thunderblade', .03], ['nail', .2], ['c:shock', .03]], bubble: [['can', .06], ['c:knock', .02]], eel: [['c:shock', .08], ['magnet', .1], ['f:thunderbird', .03]], tub: [['c:shock', .3], ['c:ice', .25]],
  bookworm: [['w:shadowdagger', .03], ['c:split', .04], ['wood', .15]], flybook: [['c:homing', .03], ['oldlamp', .05]], inkblob: [['c:poison', .04], ['powder', .1], ['f:moth', .02]], tome: [['c:split', .3], ['c:homing', .25]],
  vineflower: [['w:scatter', .03], ['c:fire', .05], ['wood', .15]], beebot: [['c:homing', .03], ['f:firefly', .03], ['nail', .1]], flytrap: [['c:poison', .3], ['c:knock', .25]],
  mimic: [['w:rocket', .04], ['c:giant', .05], ['goldgear', .08]], coinroll: [['c:giant', .03], ['gear', .2]], goldgolem: [['c:giant', .3], ['c:blast', .25]],
  mirrorling: [['c:reflect', .05], ['w:prism', .02]], lampbot: [['c:reflect', .03], ['oldlamp', .08]], prismknight: [['c:reflect', .3], ['c:fan', .25]],
  dancer: [['w:repeater', .03], ['c:multi', .04]], drummer: [['c:knock', .04], ['tin', .08]], conductor: [['c:multi', .3], ['c:para', .25]],
  pikeman: [['w:rifle', .03], ['c:gravity', .03], ['nail', .15]], cannoncart: [['c:gravity', .05], ['powder', .2]], captain: [['c:gravity', .3], ['c:blast', .25]],
  chimera: [['w:icespear', .03], ['w:blueflamer', .03], ['c:ice', .04]], protodrone: [['c:gravity', .03], ['spring2', .08]], homunculus: [['c:ice', .3], ['c:fire', .25]],
  shade16: [['c:reflect', .04], ['w:shadowdagger', .02]], mannequin: [['c:multi', .03], ['wood', .2]],
  // 中ボス
  // 第2章の使い魔：その面の強敵が落とす（何度でも同じ確率）
  hound: [['w:blunder', .25]], crab: [['c:shock', .25]], knight: [['w:twinbow', .25]], sawbot: [['w:whip', .25]],
  drillmole: [['w:bomb', .25]], yeti: [['f:icedrake', .35], ['w:spear', .2]], graveknight: [['c:vamp', .08]], barrelgolem: [['w:flamer', .25]],
};
for (const [k, t] of [['chef', 'salamander'], ['washer', 'jelly'], ['owl', 'owlet'], ['gardener', 'mandrake'], ['vaultlord', 'griffin'], ['mirrorwitch', 'mirrorfox'], ['ballerina', 'swan'], ['warmachine', 'hawk'], ['protoking', 'hydra'], ['weldspider', 'timemoth'], ['tinkerer', 'dawndragon']]) (FAVOR[k] = FAVOR[k] || []).push(['f:' + t, ['warmachine', 'protoking', 'weldspider', 'tinkerer'].includes(k) ? .3 : .4]);
// 図鑑に並べる素材
const DEX_MATS = ['gear', 'nail', 'wood', 'powder', 'goldgear', 'core', 'oldlamp', 'spring2', 'tin', 'ratchet', 'magnet', 'can'];
// 一覧は開くたびに作る（あとの面で足した使い魔・カード・武器が抜けないように）
let WFAM_ = null, WFAM_N = 0; const WFAM = () => { const n = Object.keys(WEAPONS).length; if (n !== WFAM_N) { WFAM_N = n; WFAM_ = [...new Set(Object.values(WEAPONS).map(w => w.g))].filter(f => f !== 'wrench'); } return WFAM_; };
// 図鑑で一度手に入れたもの
S.dex = S.dex || {};
function dexMark(k) { if (!S.dex[k]) S.dex[k] = 1; }
const dexHas = k => {
  if (k.startsWith('m:')) return !!S.seen[k.slice(2)];
  if (k.startsWith('f:')) return !!S.dex[k] || hasFam(k.slice(2));
  if (k.startsWith('c:')) { const t = k.slice(2); return !!S.dex[k] || S.inv.cards.some(c => c.t === t) || S.inv.w.some(w => w.ench.some(c => c && c.t === t)); }
  if (k.startsWith('w:')) { const id = k.slice(2); return !!S.dex[k] || S.inv.w.some(w => w.id === id); }
  return false;
};
// 手に入れたら図鑑に載る
{ const aw = addWeapon, ac = addCard, af = addFam;
  addWeapon = function (id, quiet) { dexMark('w:' + id); return aw(id, quiet); };
  addCard = function (c, quiet) { dexMark('c:' + (typeof c === 'string' ? c : c.t)); return ac(c, quiet); };
  addFam = function (t, quiet) { dexMark('f:' + t); return af(t, quiet); }; }
// 使い魔のドロップは FAVOR にまとめた（前の決め打ちは止める）
famDrop = function () {};
// 出やすいものを落とす
function favorItem(k) {
  if (k.startsWith('w:')) { const fam = k.slice(2), hi = tierMax(STAGE); let ids = Object.keys(WEAPONS).filter(id => WEAPONS[id].g === fam && WEAPONS[id].tier <= hi && WEAPONS[id].tier >= hi - 1 && wAvail(id)); if (!ids.length) ids = Object.keys(WEAPONS).filter(id => WEAPONS[id].g === fam && WEAPONS[id].tier <= hi); if (!ids.length) return null; return 'w:' + ids[Math.random() * ids.length | 0]; }
  if (k.startsWith('c:')) { const t = k.slice(2), top = cardTopT(t, STAGE); return 'c:' + t + ':' + Math.max(1, top - (Math.random() < .6 ? 1 : 0)); }
  if (k.startsWith('f:')) { const t = k.slice(2); return pickups.some(q => q.kind === k) ? null : k; }
  return k;
}
{ const df = defeat;
  defeat = function (n) {
    const r = df(n);
    const L = FAVOR[n.kind]; if (L && !n.favored) { n.favored = 1; for (const [k, p] of L) if (LKR(p, k === 'c:luck')) { const it = favorItem(k); if (it) drop(it, n.x + (Math.random() - .5) * 20, n.y + 10, 1); } }
    return r; }; }
// 敵が出てくる面（図鑑で、どの面で倒すとどの段階が出るかを正しく示すため）
const ENEMY_ST = {
  rat: [1, 2, 3, 11], war: [1, 2, 3], machine: [1], spider: [1, 2, 3, 4, 5, 6, 7, 11, 12, 13], bat: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13], brute: [1, 2, 3, 4, 5, 6, 8],
  beetle: [1, 2, 3, 4, 5], wyvern: [2, 3, 4, 5], pump: [2], keeper: [3], golem: [4, 5, 6, 8], sentry: [4, 5, 6, 8], mole: [5], pickman: [5, 6, 8, 9],
  snowman: [6], wraith: [7], armork: [7], snuffer: [7], corker: [8], tapster: [8], cagebot: [9], doll: [10], cook: [11], potlid: [11], cauldron: [11], chef: [11], pincrab: [12], bubble: [12], eel: [12], tub: [12], washer: [12], bookworm: [13], flybook: [13], inkblob: [13], tome: [13], owl: [13],
  hound: [1], crab: [2], knight: [3], sawbot: [4], drillmole: [5], yeti: [6], graveknight: [7], barrelgolem: [8],
  boss: [1], pboss: [2], tboss: [3], colossus: [4], driller: [5], frostworks: [6], priest: [7], brewer: [8], winch: [9], marionette: [10], pierrot: [10],
};
// 第2章後半（14〜20面）
Object.assign(ENEMY_ST, { vineflower: [14], beebot: [14], flytrap: [14], gardener: [14], mimic: [15], coinroll: [15], goldgolem: [15], vaultlord: [15],
  mirrorling: [16], lampbot: [16], prismknight: [16], mirrorwitch: [16], dancer: [17], drummer: [17], conductor: [17], ballerina: [17],
  pikeman: [18], cannoncart: [18, 20], captain: [18], warmachine: [18], chimera: [19, 20], protodrone: [19, 20], homunculus: [19], protoking: [19], tinkerer: [20], weldspider: [20] });
for (const [k, st] of [['spider', [14, 15, 17, 19]], ['bat', [14, 15, 16, 17, 18, 19]], ['sentry', [15, 16, 18, 19, 20]], ['bat', [10]], ['wyvern', [9]], ['mole', [9]], ['corker', [9]], ['wraith', [9]], ['snowman', [9]], ['tapster', [9]], ['armork', [9]], ['brute', [9]], ['golem', [9]], ['shade16', [16]], ['mannequin', [17]]]) ENEMY_ST[k] = [...new Set([...(ENEMY_ST[k] || []), ...st])].sort((a, b) => a - b);
// 中ボスが落とす武器（まだ持っていないとき）
const MID_W = { flytrap: 'scatter_9', goldgolem: 'rocket_9', prismknight: 'prism_10', conductor: 'repeater_10', captain: 'rifle_11', homunculus: 'icespear_11', cauldron: 'flameaxe_7', tub: 'thunderblade_7', tome: 'shadowdagger_7', hound: 'sword', crab: 'spear', knight: 'laser', sawbot: 'beam2', drillmole: 'hammer3', yeti: 'axe4', graveknight: 'whip4', barrelgolem: 'twinbow_6',
  weldspider: 'blueflamer_12', bigvane: 'cog_12', secondknight: 'sickle_13', kite: 'bolter_13', shears: 'sickle_15', guardlord: 'hammer_15' };
// 武器の段階 T が、面 s の敵の落とし物として出るか（その面の上から二段）／隠し部屋で出るか（その面の上と、さらに一つ上）
const wTierAt = (T, s) => T <= tierMax(s) && T >= tierMax(s) - 1;
// 上位の新しい種類は from の面から
const sEff = s => s + (s % 1 ? 1.5 : 0); // 裏の面（7.5 など）は、出る物が一つ先の面と同じ
const wFromOk = (id, s) => WEAPONS[id].only ? s === WEAPONS[id].only : !WEAPONS[id].from || sEff(s) >= WEAPONS[id].from;
const wTierSecret = (T, s) => T <= tierMax(s) + 1 && T >= tierMax(s);
// ふだんの落とし物の確率 [カード, 武器]（種類を問わない。実際に倒して数えた値）
const GENP = { rat: [.005, 0], war: [.036, .008], machine: [.078, .017], spider: [.008, 0], bat: [.009, 0], brute: [.058, .025], beetle: [.019, 0], wyvern: [.026, 0], pump: [.020, .005], keeper: [.042, .014], golem: [.054, 0], sentry: [.044, 0], mole: [.030, 0], pickman: [.040, 0], snowman: [.038, 0], wraith: [.043, 0], armork: [.046, 0], snuffer: [.030, 0], corker: [.032, 0], tapster: [.044, 0], cook: [.038, 0], potlid: [.048, 0], pincrab: [.035, 0], eel: [.046, 0], bookworm: [.041, 0], flybook: [.020, 0], inkblob: [.037, 0], vineflower: [.043, 0], beebot: [.016, 0], mimic: [.064, 0], coinroll: [.032, 0], mirrorling: [.032, 0], lampbot: [.034, 0], dancer: [.032, 0], drummer: [.033, 0], pikeman: [.031, 0], cannoncart: [.032, 0], chimera: [.044, 0], protodrone: [.027, 0] };
const wPool = (s, fam) => Object.keys(WEAPONS).filter(id => id !== 'wrench' && (!fam || WEAPONS[id].g === fam) && wTierAt(WEAPONS[id].tier, s) && wFromOk(id, s));
const cPool = s => CARD_T.filter(t => !RARE_CARDS.includes(t) && (!CARD_FROM[t] || sEff(s) >= CARD_FROM[t]));
const beaten = k => !!(S.kills && S.kills[k]);
// どこから出るか：[{ kind, st:[面…], p:確率 }]。確率の高い順。'*any' はどの敵でも、'*secret' は隠し部屋。何度倒しても同じ確率
// 中ボス・面のボス（ボスの第一形態は何も落とさないので除く）。HB：4面・14面の隠しボス
const HB = ['mossguard', 'rootking', 'armillary'], isMidK = k => !HB.includes(k) && !!(FOES[k] && FOES[k].mid), isBossK = k => HB.includes(k) || ['boss', 'pboss', 'tboss'].includes(k) || !!(FOES[k] && FOES[k].boss && !FOES[k].phase1);
const stOf = q => [...new Set(Object.keys(ENEMY_ST).filter(q).flatMap(k => ENEMY_ST[k]))].sort((a, b) => a - b);
const lk = (p, s, flat) => Math.min(DROP_MAX, p * (flat ? 1 : chMul(s)) * luckMul()), byCh = L => [0, 1, 2].map(c => L.filter(s => chOf(s) === c)).filter(A => A.length) /* 章ごとに確率がちがうので分けて載せる */, any1 = L => 1 - L.reduce((a, p) => a * (1 - p), 1); // 何回かのくじの、どれかで出る確率
function dexSources(k) {
  const out = [], add = (kind, sts, p, raw) => { if (!raw && (kind[0] !== '*' || (kind === '*any' && !k.startsWith('m:')))) { for (const A of byCh(sts)) add(kind, A, lk(p, A[0], k === 'c:luck'), 1); return; } /* 幸運のカードの分も入れて見せる */ if (sts.length && p > 0) { const o = out.find(q => q.kind === kind && (kind === '*secret' || k.startsWith('m:') && kind === '*any' || chOf(q.st[0]) === chOf(sts[0]))); if (o) { o.p = Math.max(o.p, p); o.st = [...new Set([...o.st, ...sts])].sort((a, b) => a - b); } else out.push({ kind, st: sts, p }); } };
  if (window.GIFT30 && GIFT30.includes(k)) return [{ kind: '*gift', st: [30], p: 1 }, { kind: 'mirrorgirl', st: [30], p: 1 }]; // スパナとカラクリ鳥で、鏡の少女に勝つ
  const all = []; for (let s = 1; s <= STAGES_NOW; s++) all.push(s);
  if (k.startsWith('w:')) {
    const id = k.slice(2), W = WEAPONS[id]; if (!W) return out; const fam = 'w:' + W.g, T = W.tier, at1 = s => wTierAt(T, s) && wFromOk(id, s);
    for (const [kind, w] of Object.entries(BOSS_W)) if (w === k && isBossK(kind)) add(kind, ENEMY_ST[kind] || [], DROP_P.bossW); if (id === 'bombgun2') add('driller', [5], DROP_P.bossW);
    for (const [kind, w] of Object.entries(MID_W)) if (w === id) add(kind, (ENEMY_ST[kind] || []).filter(s => s !== 29) /* 29面の「記憶」は、その面の武器を落とす */, S.inv.w.some(w => w.id === id) ? DROP_P.midW / Math.max(1, wPool((ENEMY_ST[kind] || [1])[0]).length) : DROP_P.midW);
    for (const [kind, L] of Object.entries(FAVOR)) for (const [it, p] of L) if (it === fam) { const st = (ENEMY_ST[kind] || []).filter(at1); if (st.length) add(kind, st, Math.max(...st.map(s => p / wPool(s, W.g).length))); }
    for (const [kind, [, p]] of Object.entries(GENP)) if (p > 0) { const st = (ENEMY_ST[kind] || []).filter(at1); if (st.length) add(kind, st, Math.max(...st.map(s => p / wPool(s).length))); }
    const sec = all.filter(s => wTierSecret(T, s) && wFromOk(id, s)); if (sec.length) add('*secret', sec, Math.max(...sec.map(s => { const n = Object.keys(WEAPONS).filter(q => q !== 'wrench' && WEAPONS[q].tier === T && wFromOk(q, s)).length; return .5 * (T === tierMax(s) + 1 ? .2 : .8) / n; })));
  } else {
    const key = k.startsWith('m:') ? k.slice(2) : k;
    for (const [kind, L] of Object.entries(FAVOR)) for (const [it, p] of L) if (it === key) add(kind, ENEMY_ST[kind] || [], p);
    if (k === 'f:weaver') add('pierrot', [10], .4);
    if (k === 'f:bird') add('*bird', [1], 1);
    if (k.startsWith('c:')) { const t = k.slice(2), from = CARD_FROM[t] || 1, sts = all.filter(s => s >= from), bs = stOf(isBossK).filter(s => sEff(s) >= from), ms = stOf(isMidK).filter(s => sEff(s) >= from), avg = (L, f) => L.reduce((a, s) => a + f(s), 0) / Math.max(1, L.length);
      if (t === 'inf') for (const q of HB) add(q, ENEMY_ST[q], .14); if (t === 'timestop') add('tinkerer', [20], .3);
      else if (t === 'vamp' || t === 'inf') for (const [kind, sts2] of Object.entries(ENEMY_ST)) { if (FOES[kind] && FOES[kind].boss && !FOES[kind].phase1 || ['boss', 'pboss', 'tboss'].includes(kind)) add(kind, sts2, t === 'vamp' ? (FOES[kind] && FOES[kind].chapter ? .4 : .2) : .15); }
      else if (!RARE_CARDS.includes(t)) { for (const A of byCh(bs)) add('*boss', A, avg(A, s => { const q = .88 / cPool(s).length; return any1([lk(.6, s) * q, lk(.4, s) * q, lk(.3, s) * q]); }), 1); for (const A of byCh(ms)) add('*mid', A, avg(A, s => { const q = lk(DROP_P.midCard, s) / cPool(s).length; return any1([q, q]); }), 1); const g0 = Object.entries(GENP).filter(([q]) => (ENEMY_ST[q] || []).some(s => s >= from)).map(([, v]) => v[0]); add('*any', sts, g0.reduce((a, b) => a + b, 0) / g0.length / cPool(20).length); add('*secret', sts, .5 / cPool(20).length); } }
    if (k.startsWith('m:') && ['gear', 'nail', 'wood', 'powder'].includes(key)) add('*any', all, { gear: .96, nail: .94, wood: .88, powder: .81 }[key]);
    if (key === 'goldgear') for (const [q, p] of [['machine', .45], ['keeper', .3], ['mimic', .32], ['cogling', .16]]) add(q, ENEMY_ST[q], p);
    if (key === 'goldgear' || key === 'core') { for (const A of byCh(stOf(isBossK))) add('*boss', A, lk(.6, A[0]), 1); if (key === 'goldgear') for (const A of byCh(stOf(isMidK))) add('*mid', A, lk(DROP_P.midGold, A[0]), 1); }
    if (key === 'core') for (const [q, p] of [['war', .25], ['pump', .12]]) add(q, ENEMY_ST[q], p);
  }
  return out.sort((a, b) => b.p - a.p);
}
// 面の並びを短く：続きは「-」でつなぐ。長いときは最初と最後だけ
const runTxt = st => { const G = []; for (const s of st) { const q = G[G.length - 1]; if (q && q[1] === s - 1) q[1] = s; else G.push([s, s]); } return G.map(([a, b]) => a === b ? a : b === a + 1 ? a + ',' + b : a + '-' + b).join(','); };
// 裏の面は「裏5」のように、地図と同じ番号で。長い並びのとなりの裏の面は、その範囲に含めて省く
const stTxt = st0 => { const all = [...new Set(st0)], st = all.filter(s => s % 1 === 0), br = all.filter(s => s % 1 && !(st.length > 2 ? st.includes(Math.floor(s)) || st.includes(Math.ceil(s)) : st.includes(Math.floor(s)) && st.includes(Math.ceil(s)))).map(s => URA[s].no);
  const cut = (L, n) => { const t = runTxt(L); return t.length <= n ? t : L[0] + '-' + L[L.length - 1]; }; return (st.length ? cut(st, br.length ? 5 : 7) : '') + (br.length ? '裏' + cut(br, 3) : ''); };
const pctTxt = p => p >= .995 ? '100%' : p >= .1 ? Math.round(p * 100) + '%' : p >= .001 ? (p * 100).toFixed(1) + '%' : (p * 100).toFixed(2) + '%';

// ---- 絵：シルエット（未開放）と灰色のカード ----
const DEXC = {};
function dexIcon(k, own) {
  const id = k + (own ? '' : '#'); if (DEXC[id]) return DEXC[id];
  const isCard = k.startsWith('c:'), c = document.createElement('canvas'); c.width = isCard ? 24 : 16; c.height = isCard ? 32 : 16; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  if (isCard) { drawCard(x, { t: k.slice(2), lv: 1 }, 0, 0, 1); if (!own) { x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, 24, 32); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(40,36,48,.55)'; x.fillRect(0, 0, 24, 32); } }
  else { glyph(x, k.startsWith('m:') ? k.slice(2) : k.startsWith('w:') ? k.slice(2) : k, 0, 0, 1); if (!own) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#3e3850'; x.fillRect(0, 0, 16, 16); } }
  return (DEXC[id] = c);
}
// 敵の小さな絵（その場で描く）
function enemyPortrait(kind, x, y, s = 30) {
  g.save(); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y, s, s); g.beginPath(); g.rect(x, y, s, s); g.clip();
  if (kind === '*gift') { glyph(g, 'wrench', x + 1, y + 5, .75); glyph(g, 'f:bird', x + 9, y + 1, .75); g.restore(); return; }
  if (kind === '*bird') { glyph(g, 'f:bird', x + 7, y + 7, 1); g.restore(); return; }
  if (kind === '*any') { g.fillStyle = '#7c5232'; g.fillRect(x + 6, y + 8, 20, 18); g.fillStyle = '#5a3a22'; g.fillRect(x + 6, y + 16, 20, 2); g.fillRect(x + 15, y + 8, 2, 18); g.restore(); return; }
  if (kind === '*boss' || kind === '*mid') { const b = kind === '*boss', P = (c, ...p) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + p[0], y + p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(x + p[i], y + p[i + 1]); g.closePath(); g.fill(); }; const k = s / 21; g.translate(x, y); g.scale(k, k); g.translate(-x, -y); // 王冠＝面のボス全部、角の兜＝中ボス全部
    if (b) { P('#6a4410', 2, 17, 1, 5, 6, 10, 10.5, 2, 15, 10, 20, 5, 19, 17); P('#ffd24a', 3.4, 15.6, 2.8, 8, 6.6, 12, 10.5, 5, 14.4, 12, 18.2, 8, 17.6, 15.6); g.fillStyle = '#e04a5a'; g.fillRect(x + 9, y + 12, 3, 3); } else { P('#2a3040', 4, 18, 3, 9, 7, 5, 14, 5, 18, 9, 17, 18); P('#8a96b4', 5, 17, 4.4, 9.6, 7.6, 6.4, 13.4, 6.4, 16.6, 9.6, 16, 17); P('#e8d8b0', 4, 9, 1, 2, 7, 6); P('#e8d8b0', 17, 9, 20, 2, 14, 6); g.fillStyle = '#14141c'; g.fillRect(x + 6, y + 10, 9, 2); g.fillRect(x + 9.6, y + 10, 2, 6); } g.restore(); return; }
  if (kind === '*secret') { g.fillStyle = '#4a2a5a'; g.fillRect(x + 6, y + 12, 20, 14); g.fillStyle = '#5a3a6a'; g.fillRect(x + 5, y + 7, 22, 7); g.fillStyle = '#c8a050'; g.fillRect(x + 5, y + 7, 22, 2); g.fillRect(x + 15, y + 12, 2, 14); g.fillStyle = '#ffd27a'; g.fillRect(x + 14, y + 14, 4, 3); g.restore(); return; }
  const im = portrait(kind); if (im) { const [bx, by, bw, bh] = im.box, k = Math.min((s - 2) / bw, (s - 2) / bh, 1), W = Math.max(1, Math.round(bw * k)), H = Math.max(1, Math.round(bh * k)); g.imageSmoothingEnabled = k < 1; g.imageSmoothingQuality = 'high'; g.drawImage(im, bx, by, bw, bh, Math.round(x + (s - W) / 2), Math.round(y + s - 1 - H), W, H); g.imageSmoothingEnabled = false; }
  else { g.fillStyle = '#5a5470'; g.fillRect(x + s / 2 - 4, y + s / 2 - 4, 8, 8); }
  g.restore();
}
// 敵の全身を一度だけ大きな紙に描き、体のある所だけを切り取っておく（足しか写らない・何も写らないのを防ぐ）
const PORT = {}, DRAW2 = (typeof HOOK !== 'undefined' && HOOK.drawEnemy) || {}; // 2面の敵の描き方は、読み込んだ時点の HOOK にある
const PNAME = { pboss: 'PBoss', tboss: 'TBoss', armork: 'ArmorK', graveknight: 'GraveKnight', barrelgolem: 'BarrelGolem' };
const PSET = { mole: { st: 'up' }, wraith: { a: 1 }, war: { dir: 'down' }, eel: { up: 1 }, shade16: { flash: 1 } };
function portrait(kind) {
  if (PORT[kind] !== undefined) return PORT[kind];
  if (!IMG.girl) return null;
  const W = 420, H = 340, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), G = g, np = parts.length; let ok = false;
  let made = {}; const cap = PNAME[kind] || kind[0].toUpperCase() + kind.slice(1), nE = enemies.length; try { made = (0, eval)('typeof make' + cap + ' === "function" ? make' + cap + '(200, 200) : {}') || {}; } catch (e) { } enemies.length = nE;
  const n = Object.assign({ kind, hx: 200, hy: 200, hp: 10, maxHp: 10, t: 1, face: 1, dir: 'down', flash: 0, stun: 0, vx: 0, vy: 0, cd: 1, h: 0, a: 0, cx: 200, cy: 200, dd: [0, 1], step: 0, owner: { hp: 0 }, wob: 0 }, made, { x: 200, y: 200, st: 'idle', sc: 1, bsc: 1, t: 1 }, PSET[kind] || {}); n.hp = n.maxHp = Math.max(1, n.maxHp || 10);
  for (const mode2 of ['idle', 'walk', 'fight', 'sleep']) { if (!(PSET[kind] && PSET[kind].st)) n.st = mode2; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.translate(10, 90); x.imageSmoothingEnabled = false; g = x;
    try { const f = kind === 'keeper' ? drawKeeper : kind === 'tboss' ? drawTBoss : ['pump', 'pboss', 'valve'].includes(kind) ? DRAW2[kind] : null; if (f) f(n); else if (FOES[kind] && FOES[kind].draw) FOES[kind].draw(n); else drawEnemy(n); } catch (e) { } g = G;
    x.setTransform(1, 0, 0, 1, 0, 0); const im = x.getImageData(0, 0, W, H), d = im.data, X = new Array(W).fill(0), Y = new Array(H).fill(0); let N = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 110) { X[i]++; Y[j]++; N++; }
    if (N < 30) continue; ok = true; const lo = A => A.findIndex(v => v > 1), hi = A => { let i = A.length - 1; while (i > 0 && A[i] <= 1) i--; return i; }; let x0 = Math.max(0, lo(X) - 1), x1 = Math.min(W - 1, hi(X) + 1), y0 = Math.max(0, lo(Y) - 1), y1 = Math.min(H - 1, hi(Y) + 1);
    if (y1 - y0 > 190) y0 = y1 - 190; const o = CRISP.finish(c, { soft: 1 }); o.box = [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; PORT[kind] = o; break; }
  parts.length = Math.min(parts.length, np); if (!ok) PORT[kind] = null; return PORT[kind];
}

// ---- 図鑑の一覧（持ち物画面の4つ目の見出し）----
const DEX_PITCH = 22;
function dexRows() {
  const rows = [];
  rows.push({ head: 'm', items: DEX_MATS.map(m => 'm:' + m) });
  for (const cat of ['hinder', 'attack', 'guard']) rows.push({ head: 'f', items: FAM_T.filter(t => famCat(t) === cat).map(t => 'f:' + t) });
  for (let q = 0; q < CARD_T.length; q += 16) rows.push({ head: 'c', items: CARD_T.slice(q, q + 16).map(t => 'c:' + t) });
  for (const f of WFAM()) { const ids = Object.keys(WEAPONS).filter(id => WEAPONS[id].g === f && WEAPONS[id].tier <= tierMax(STAGES_NOW) + 1 /* その先の段階は、21面から */ && (WEAPONS[id].gift || WEAPONS[id].only ? WEAPONS[id].gift || wTierAt(WEAPONS[id].tier, WEAPONS[id].only) : !WEAPONS[id].from || WEAPONS[id].tier >= tierMax(WEAPONS[id].from) - 1)).sort((a, b) => WEAPONS[a].tier - WEAPONS[b].tier); rows.push({ head: 'w', fam: f, items: ids.map(id => 'w:' + id) }); }
  return rows;
}
window.dexCount = () => { let n = 0, all = 0; for (const r of dexRows()) for (const k of r.items) { all++; if (dexHas(k)) n++; } return n; };
window.drawDex = function (cells, sel, box, RX, TY, GB, W, scroll) {
  const rows = dexRows(), vis = Math.max(1, Math.floor((GB - TY) / DEX_PITCH)), maxS = Math.max(0, rows.length - vis), sc = Math.max(0, Math.min(scroll, maxS));
  rows.forEach((r, ri) => {
    const vr = ri - sc, y = TY + vr * DEX_PITCH, hidden = vr < 0 || vr >= vis;
    if (!hidden) { // 行の頭：種類の印
      g.fillStyle = r.head === 'm' ? '#c8a070' : r.head === 'f' ? '#9fe08a' : r.head === 'c' ? '#c8a0ff' : '#ff9a4d'; g.fillRect(RX - 4, y + 2, 3, 16); }
    r.items.forEach((k, i) => {
      const x = RX + 2 + i * DEX_PITCH, ci = cells.length, own = dexHas(k);
      cells.push({ x, y, w: 20, h: 20, info: { dex: k }, grid: 3, row: ri, ghost: hidden, act: () => SFX.pick() });
      if (hidden) return;
      box(x, y, 20, 20, sel(ci), own ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.25)');
      const ic = dexIcon(k, own);
      if (k.startsWith('c:')) g.drawImage(ic, x + 4, y + 2, 12, 16); else g.drawImage(ic, x + 2, y + 2);
    });
  });
  return { tot: rows.length, vis, sc };
};
// 選んだものの説明：大きな絵と、出やすい敵の絵
window.drawDexInfo = function (k, x, y, w) {
  const own = dexHas(k), ic = dexIcon(k, own);
  if (k.startsWith('c:')) g.drawImage(ic, x + 6, y + 2, 24, 32); else g.drawImage(ic, x + 4, y + 2, 32, 32);
  if (own && k.startsWith('w:')) { const T = WEAPONS[k.slice(2)].tier; g.fillStyle = TIER_COL[T] || '#a07850'; g.fillRect(x + 4, y + 36, 32, 3); }
  // 出やすい敵（下の数字はその敵からこれが出る面）
  const src = dexSources(k);
  g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(x + 44, y + 12); g.lineTo(x + 52, y + 18); g.lineTo(x + 44, y + 24); g.closePath(); g.fill();
  if (!src.length) { // まだどこからも出ない
    g.strokeStyle = '#8a8098'; g.lineWidth = 2; g.beginPath(); g.arc(x + 72, y + 13, 6, Math.PI, 0); g.stroke(); g.fillStyle = '#8a8098'; g.fillRect(x + 64, y + 13, 16, 12); g.fillStyle = '#2a2436'; g.fillRect(x + 71, y + 17, 2, 4); return; }
  // 上から：敵の絵・出る面・一体倒したときに落ちる確率（薄く）
  const n = Math.floor((w - 60) / 38); src.slice(0, n).forEach((o, i) => { const px = x + 58 + i * 38; enemyPortrait(o.kind, px + 5, y + 1, 21);
    dexDigits(stTxt(o.st), px + 15, y + 27);
    const pt = pctTxt(o.p), pw = [...pt].reduce((a, c) => a + (c === '.' ? 3 : 5), 0); g.globalAlpha = .6; numTxt(pt, px + 15 - pw / 2, y + 33, '#c8c0dc'); g.globalAlpha = 1; });
};

// 数字と「-」「,」を小さく（真ん中寄せ）
function dexDigits(txt, cx, y) {
  txt = String(txt); const cw = ch => ch === '裏' ? 8 : 5, wd = [...txt].reduce((a, c) => a + cw(c), 0); let xx = cx - wd / 2;
  for (const ch of txt) { if (ch === '裏') { g.save(); g.font = 'bold 8px sans-serif'; g.textAlign = 'start'; g.textBaseline = 'middle'; g.fillStyle = '#9fd8ff'; g.fillText(ch, xx - .5, y - .5); g.restore(); } else if (ch === '-') { g.fillStyle = '#c8c0d8'; g.fillRect(xx, y - 1, 3, 1); } else if (ch === ',') { g.fillStyle = '#c8c0d8'; g.fillRect(xx + 1, y + 1, 1, 2); } else digitsC(+ch, xx, y, '#ffe29a'); xx += cw(ch); }
}
// 裏の面の敵（出る面）
Object.assign(ENEMY_ST, { mossling: [4, 7.5, 17.5], stoneimp: [4, 7.5, 8.5, 18.5], crow: [8.5, 18.5], lizard: [18.5], mosstoad: [7.5], moonserpent: [7.5], gargoyle: [8.5], gatekeeper: [8.5], hornbeetle: [17.5], dragonbloom: [17.5], rooflizard: [18.5], crowking: [18.5], mossguard: [4], rootking: [14] });
for (const [k, st] of [['bat', [7.5, 8.5, 17.5, 18.5]], ['wraith', [7.5]], ['spider', [8.5, 17.5]], ['golem', [8.5]], ['sentry', [8.5]], ['sproutling', [17.5]], ['vineflower', [17.5, 18.5]], ['beebot', [17.5]]]) ENEMY_ST[k] = [...new Set([...(ENEMY_ST[k] || []), ...st])].sort((a, b) => a - b); // 裏の面に出る、ふだんの敵
