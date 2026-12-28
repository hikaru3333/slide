// 夜明けの城 — 装備（v13）
// 近接(Z)・右手(X)・左手(C)・使い魔(Q) の4枠に、拾った武器と使い魔を自由に付け替える。
// 武器は「系統 × 段階（木→鉄→鋼→金）」。段階が上がるほど素の威力が大きく跳ね上がる。
// 作業台の強化（1段 +12%）は伸びが緩いので、新しい段階の武器に持ち替えたほうが強い。
// 遠距離武器は撃つたびに素材を使う。エンチャントカードは武器ごとに2枚まで、レベル付きで、同系統は掛け算。
'use strict';

// ================= 武器のカタログ =================
// g：元にする絵　tier：1木 2鉄 3鋼 4金（5以降は今後の面で使う。docs/アイデア在庫.md）
const TIER_TINT = { 1: null, 2: ['#b8c0d0', .18], 3: ['#8fc0ff', .22], 4: ['#ffd27a', .26], 5: ['#ffffff', .3] };
// 段階6から上（面が進むと出てくる）：暁・星・月・紅・翠・蒼・紫・金剛・虹 …
const TIER_HI = ['#ff9a6a', '#7fe6ff', '#d8c8ff', '#ff5a7a', '#7fe08a', '#4a8aff', '#c060ff', '#e8f8ff', '#ffd040', '#ff80c0', '#80fff0', '#ffffff'];
const TIER_COL = ['', '#a07850', '#c8d0e0', '#5fa8ff', '#ffc23a', '#f4f0ff', ...TIER_HI];
TIER_HI.forEach((c, i) => { TIER_TINT[6 + i] = [c, .32]; });
const WEAPONS = {
  // 近接。reach：体の中心から届く距離（前と横と少し後ろまで）
  wrench: { g: 'wrench', tier: 1, t: 'melee', dmg: 3, reach: 24, cd: .42 },
  dagger: { g: 'dagger', tier: 2, t: 'melee', dmg: 3, reach: 24, cd: .16 },
  dagger2: { g: 'dagger', tier: 3, t: 'melee', dmg: 7, reach: 25, cd: .15 },
  dagger3: { g: 'dagger', tier: 4, t: 'melee', dmg: 14, reach: 26, cd: .14 },
  sword: { g: 'sword', tier: 2, t: 'melee', dmg: 11, reach: 34, cd: .55 },
  sword2: { g: 'sword', tier: 3, t: 'melee', dmg: 22, reach: 36, cd: .52 },
  sword3: { g: 'sword', tier: 4, t: 'melee', dmg: 40, reach: 38, cd: .5 },
  spear: { g: 'spear', tier: 2, t: 'melee', dmg: 16, reach: 50, cd: .9 },
  spear2: { g: 'spear', tier: 3, t: 'melee', dmg: 30, reach: 54, cd: .85 },
  spear3: { g: 'spear', tier: 4, t: 'melee', dmg: 55, reach: 58, cd: .8 },
  // arc：当たる向きの広さ（小さいほど後ろまで当たる。-1 で全周）　lash：鞭・鎖の絵　quake：当たった所のまわりにも衝撃
  whip: { g: 'whip', tier: 2, t: 'melee', dmg: 4, reach: 70, cd: .3, arc: 0, lash: 1 },
  whip2: { g: 'whip', tier: 3, t: 'melee', dmg: 9, reach: 74, cd: .28, arc: 0, lash: 1 },
  whip3: { g: 'whip', tier: 4, t: 'melee', dmg: 17, reach: 78, cd: .26, arc: 0, lash: 1 },
  axe: { g: 'axe', tier: 2, t: 'melee', dmg: 14, reach: 42, cd: .62, arc: -.15 },
  axe2: { g: 'axe', tier: 3, t: 'melee', dmg: 28, reach: 44, cd: .6, arc: -.15 },
  axe3: { g: 'axe', tier: 4, t: 'melee', dmg: 50, reach: 46, cd: .58, arc: -.15 },
  hammer: { g: 'hammer', tier: 2, t: 'melee', dmg: 30, reach: 44, cd: 1.2, arc: 0, quake: 38 },
  hammer2: { g: 'hammer', tier: 3, t: 'melee', dmg: 58, reach: 46, cd: 1.15, arc: 0, quake: 44 },
  hammer3: { g: 'hammer', tier: 4, t: 'melee', dmg: 100, reach: 48, cd: 1.1, arc: 0, quake: 50 },
  mstar: { g: 'mstar', tier: 3, t: 'melee', dmg: 40, reach: 74, cd: 1.45, arc: -1.01, lash: 1 },
  mstar2: { g: 'mstar', tier: 4, t: 'melee', dmg: 80, reach: 80, cd: 1.4, arc: -1.01, lash: 1 },
  // 段階5「白銀」（6面から）
  dagger4: { g: 'dagger', tier: 5, t: 'melee', dmg: 26, reach: 28, cd: .13 },
  sword4: { g: 'sword', tier: 5, t: 'melee', dmg: 72, reach: 40, cd: .48 },
  spear4: { g: 'spear', tier: 5, t: 'melee', dmg: 98, reach: 62, cd: .76 },
  whip4: { g: 'whip', tier: 5, t: 'melee', dmg: 31, reach: 84, cd: .24, arc: 0, lash: 1 },
  axe4: { g: 'axe', tier: 5, t: 'melee', dmg: 90, reach: 48, cd: .55, arc: -.15 },
  hammer4: { g: 'hammer', tier: 5, t: 'melee', dmg: 180, reach: 50, cd: 1.05, arc: 0, quake: 56 },
  mstar3: { g: 'mstar', tier: 5, t: 'melee', dmg: 145, reach: 86, cd: 1.35, arc: -1.01, lash: 1 },
  // 遠距離。cost は per 発ぶんの代金
  crossbow: { g: 'crossbow', tier: 1, t: 'gun', dmg: 3, cd: .5, cost: { nail: 1 }, per: 3 },
  crossbow2: { g: 'crossbow', tier: 2, t: 'gun', dmg: 8, cd: .45, cost: { nail: 1 }, per: 2 },
  crossbow3: { g: 'crossbow', tier: 4, t: 'gun', dmg: 22, cd: .38, cost: { nail: 1, gear: 1 }, per: 2 },
  blunder: { g: 'blunder', tier: 2, t: 'gun', dmg: 5, cd: .9, cost: { nail: 1, powder: 1 }, per: 2, pellets: 5 },
  blunder2: { g: 'blunder', tier: 3, t: 'gun', dmg: 10, cd: .85, cost: { nail: 1, powder: 1 }, per: 2, pellets: 6 },
  beam: { g: 'beam', tier: 3, t: 'gun', dmg: 14, cd: .45, cost: { gear: 1 }, per: 2, pierce: 2 },
  beam2: { g: 'beam', tier: 4, t: 'gun', dmg: 26, cd: .42, cost: { gear: 1 }, per: 2, pierce: 3 },
  laser: { g: 'laser', tier: 3, t: 'gun', dmg: 28, cd: 1.0, cost: { gear: 2, nail: 1 }, per: 1 },
  laser2: { g: 'laser', tier: 4, t: 'gun', dmg: 52, cd: .95, cost: { gear: 2, nail: 1 }, per: 1 },
  bomb: { g: 'bomb', tier: 1, t: 'gun', dmg: 8, cd: .8, cost: { powder: 1 }, per: 1, R: 40 },
  bomb2: { g: 'bomb', tier: 3, t: 'gun', dmg: 20, cd: .8, cost: { powder: 1 }, per: 1, R: 54 },
  // 火炎放射器：近くを焼き続ける（木を燃料にする）　二連ボウガン：2本同時　爆弾銃：まっすぐ飛んで当たると爆発
  flamer: { g: 'flamer', tier: 2, t: 'gun', dmg: 2, cd: .12, cost: { wood: 1 }, per: 10 },
  flamer2: { g: 'flamer', tier: 3, t: 'gun', dmg: 3.5, cd: .12, cost: { wood: 1 }, per: 12 },
  flamer3: { g: 'flamer', tier: 4, t: 'gun', dmg: 6, cd: .11, cost: { wood: 1 }, per: 14 },
  twinbow: { g: 'twinbow', tier: 2, t: 'gun', dmg: 6, cd: .5, cost: { nail: 1 }, per: 1, twin: 2 },
  twinbow2: { g: 'twinbow', tier: 3, t: 'gun', dmg: 12, cd: .46, cost: { nail: 1 }, per: 1, twin: 2 },
  twinbow3: { g: 'twinbow', tier: 4, t: 'gun', dmg: 21, cd: .42, cost: { nail: 1 }, per: 1, twin: 2 },
  bombgun: { g: 'bombgun', tier: 3, t: 'gun', dmg: 18, cd: .75, cost: { powder: 1 }, per: 2, R: 46 },
  bombgun2: { g: 'bombgun', tier: 4, t: 'gun', dmg: 34, cd: .7, cost: { powder: 1 }, per: 2, R: 56 },
  crossbow4: { g: 'crossbow', tier: 5, t: 'gun', dmg: 40, cd: .34, cost: { nail: 1, gear: 1 }, per: 2 },
  twinbow4: { g: 'twinbow', tier: 5, t: 'gun', dmg: 38, cd: .4, cost: { nail: 1, gear: 1 }, per: 2, twin: 2 },
  blunder3: { g: 'blunder', tier: 5, t: 'gun', dmg: 19, cd: .8, cost: { nail: 1, powder: 1 }, per: 2, pellets: 7 },
  beam3: { g: 'beam', tier: 5, t: 'gun', dmg: 47, cd: .4, cost: { gear: 1 }, per: 2, pierce: 4 },
  laser3: { g: 'laser', tier: 5, t: 'gun', dmg: 95, cd: .9, cost: { gear: 2, nail: 1 }, per: 1 },
  flamer4: { g: 'flamer', tier: 5, t: 'gun', dmg: 11, cd: .1, cost: { wood: 1 }, per: 16 },
  bombgun3: { g: 'bombgun', tier: 5, t: 'gun', dmg: 62, cd: .65, cost: { powder: 1 }, per: 2, R: 64 },
};
// 段階6〜17：各系統の一番上の武器をもとに、1段ごとに威力1.3倍（届く距離と速さも少しずつ伸びる）。名前は「系統_段階」
const TIER_TOP = 17;
(() => {
  const top = {}; for (const [id, W] of Object.entries(WEAPONS)) if (id !== 'wrench' && (!top[W.g] || WEAPONS[top[W.g]].tier < W.tier)) top[W.g] = id;
  // 段階6より上：一段上がるごとに威力2.2倍（強化10段ぶん＝1+0.12×10）。間隔は少しずつ短く
  for (const [gname, id] of Object.entries(top)) { const B = WEAPONS[id]; for (let T = B.tier + 1; T <= TIER_TOP; T++) { const k = T - B.tier, W = Object.assign({}, B, { tier: T, dmg: +(B.dmg * Math.pow(2.2, k)).toFixed(1), cd: +(B.cd * Math.pow(.985, k)).toFixed(3) }); if (B.reach) W.reach = Math.round(B.reach * (1 + .015 * k)); if (B.R) W.R = Math.round(B.R * (1 + .02 * k)); if (B.quake) W.quake = Math.round(B.quake * (1 + .02 * k)); if (B.pierce) W.pierce = B.pierce + (k / 3 | 0); WEAPONS[gname + '_' + T] = W; } }
  // 爆弾銃は「まっすぐ飛ぶ爆弾」：一発の威力と爆発の広さは、同じ段階の爆弾とまったく同じ（撃つ間隔だけ少し短い）
  for (const W of Object.values(WEAPONS)) if (W.g === 'bombgun') { const B = Object.values(WEAPONS).find(b => b.g === 'bomb' && b.tier === W.tier); if (B) { W.dmg = B.dmg; W.R = B.R; } }
})();
// ================= 上位の新しい種類（第2章から）=================
// 元の系統の動き（b）を受け継ぎ、素で効果を纏う（innate：段階が上がると効果のLvも上がる）。from の面から出るようになる。
// 段階7が基本。そこから一段ごとに威力2.2倍（ほかの系統と同じ）
const NEW_FAM = {
  flameaxe:     { b: 'axe',    t: 'melee', from: 11, base: { dmg: 90 * 4.84 * 1.1, reach: 52, cd: .55, arc: -.15 }, innate: T => ({ fire: Math.min(8, 2 + (T - 7)) }) },
  thunderblade: { b: 'sword',  t: 'melee', from: 12, base: { dmg: 72 * 4.84 * 1.1, reach: 46, cd: .46 }, innate: T => ({ shock: Math.min(8, 2 + (T - 7)) }), bolt: 1 },
  shadowdagger: { b: 'dagger', t: 'melee', from: 13, base: { dmg: 26 * 4.84 * 1.15, reach: 30, cd: .12 }, innate: T => ({ homing: Math.min(5, 1 + ((T - 7) >> 1)), ghost: 1 }), shade: 1 },
};
for (const [g0, F] of Object.entries(NEW_FAM)) for (let T = 7; T <= TIER_TOP; T++) { const k = T - 7, B = F.base, W = Object.assign({}, B, { g: g0, b: F.b, t: F.t, tier: T, from: F.from, innate: F.innate, bolt: F.bolt, shade: F.shade, dmg: +(B.dmg * Math.pow(2.2, k)).toFixed(1), cd: +(B.cd * Math.pow(.985, k)).toFixed(3) }); if (B.reach) W.reach = Math.round(B.reach * (1 + .015 * k)); if (B.R) W.R = Math.round(B.R * (1 + .02 * k)); if (B.pierce) W.pierce = B.pierce + (k / 3 | 0); WEAPONS[g0 + '_' + T] = W; }
// 武器の動き：上位の種類は元の系統と同じ動き
const WB = W => W.b || W.g;
// その面でもう出てくる武器か（上位の新しい種類は from の面から）
// only：その面だけに出る武器（裏5 の重力砲）
const wAvail = id => WEAPONS[id].only ? STAGE === WEAPONS[id].only || S.debug : !WEAPONS[id].from || STAGE + (STAGE % 1 ? 1.5 : 0) >= WEAPONS[id].from || S.debug;
// 面ごとに出る武器の段階：1〜3面は面+1まで、そこからは2面ごとに1段ずつ上がる（4,5面→4、6,7面→5、8,9面→6、10,11面→7 …）
// 裏の面（7.5・8.5・17.5・18.5 のように小数の番号）は、強さは番号どおりで、出る物だけ一段上
const tierMax = st => (st % 1 ? 1 : 0) + (st <= 3 ? st + 1 : 4 + Math.floor((st - 4) / 2));
// 届く距離のめやす（装備画面の棒グラフ用）
const RANGE_G = { crossbow: 360, twinbow: 360, blunder: 130, beam: 380, laser: 380, bomb: 115, flamer: 90, bombgun: 230 };
const wRange = W => W.t === 'melee' ? W.reach : RANGE_G[WB(W)] || 200;
// ================= エンチャントカード { t, lv } =================
// multi：連射 +lv回（同系統は掛け算）　para：平行に ×(lv+1)　fan：扇に ×(lv+1)
// blast：着弾の爆風　ghost：壁抜け（Lv2は敵も貫く）　fire：通った跡が燃える
// shock：電撃（追加ダメージ・しびれ・隣へ連鎖）　ice：氷結（追加ダメージ・鈍る・4回で凍る）
// vamp：当てるたびに体力が少しずつ戻る（ボスのまれな落とし物）　homing：追尾　knock：当てた敵を大きく弾き飛ばす（ボスは少しだけ）　inf：素材を使わない（ボスだけが落とす）
const CARD_T = ['multi', 'para', 'fan', 'blast', 'ghost', 'fire', 'shock', 'ice', 'homing', 'knock', 'poison', 'split', 'vamp', 'inf'];
// 第2章から出るカード（その面から先で出る）
const CARD_FROM = { poison: 11, split: 13 };
const cardOk = t => !CARD_FROM[t] || STAGE + (STAGE % 1 ? 1.5 : 0) >= CARD_FROM[t] || S.debug;
const RARE_CARDS = ['vamp', 'inf']; // ボスだけが落とす
const CARD_COL = { multi: '#ffd27a', para: '#9fe08a', fan: '#9fd8ec', blast: '#ff8a5a', ghost: '#c8a0ff', fire: '#ff6a3d', shock: '#fff06a', ice: '#a8e8ff', homing: '#ff9ad8', knock: '#e0b880', poison: '#8ae04a', split: '#ffb0e0', vamp: '#ff6a8a', inf: '#ffe8a0' };
// 数が増えるカード（連射・並列・扇）は4まで。威力が増えるカードは面が進むと8まで出る
// 30面で出切るように作ってある。20面では、弾数の三系統が7倍（ボス8倍）、属性が Lv11 まで
const CARD_MAX = { multi: 9, para: 9, fan: 9, blast: 15, ghost: 2, fire: 15, shock: 15, ice: 15, homing: 8, knock: 8, poison: 15, split: 6, vamp: 6, inf: 1 };
// 面ごとに出るカードの強さ：1〜3面は面と同じ、そこからは2面ごとに1つ上がる（ボスは+1）
const cardTop = st => st <= 3 ? st : 3 + Math.floor((st - 3) / 2);
// 種類ごとの、その面で出る一番上の Lv。弾数の三系統は掛け算で効くので、ゆっくり上がる
//   弾数（Lv+1 倍）：1面2倍・2〜4面3倍・5〜8面4倍・9〜12面5倍・13〜16面6倍・17〜20面7倍・21〜24面8倍・25〜28面9倍・29〜30面10倍
//   属性：1〜3面は面と同じ、そこから2面ごとに +1（20面 Lv11、30面 Lv16→15）　　ほか：30面で上限になるように等分
const CARD_MULT = ['multi', 'para', 'fan'], CARD_ELEM = ['fire', 'shock', 'ice', 'poison', 'blast'];
const cardTopT = (t, st) => st % 1 ? cardTopT(t, st + 2.5) : Math.max(1, Math.min(CARD_MAX[t], CARD_MULT.includes(t) ? (st <= 1 ? 1 : 2 + Math.floor((st - 1) / 4)) : CARD_ELEM.includes(t) ? cardTop(st) : Math.max(Math.min(st, 2), Math.ceil(CARD_MAX[t] * st / 30))));
// 合成で作れるのは、行ける一番先の面で出る Lv の二つ上まで
const fuseTop = t => { let hi = STAGE; try { for (const k in SAVE.cleared) if (SAVE.cleared[k]) hi = Math.max(hi, Math.min(+k + 1, STAGES_NOW)); } catch (e) { } return Math.min(CARD_MAX[t], cardTopT(t, hi) + 2); };
// 使い魔は三つの系統。種類ごとに、効き方・強さ・飛ぶ速さ・使える間隔がちがう
//   hinder（妨害）：痺れ・糸（遅くする）・混乱・氷結。範囲は一体だけか周り全部か。強化で効く時間と飛ぶ速さが伸びる（範囲と間隔は変わらない）
//   attack（攻撃）：音波・炎・電気・氷。強化で威力・飛ぶ速さ・攻撃の間隔が伸びる。肩にいる間も、近づいた敵を自動で攻撃する
//   guard（防御）：肩にいる間、ダメージを減らす（軽減）か、一定の確率で無効にする。はじめの値と上限は格ごとに上がり、強化40段で上限に届く。軽減しても必ず1は入る。飛ばすと体当たり
const FAMDEF = {
  bird:        { cat: 'hinder', eff: 'shock', R: 0,  dur: 3,   spd: 150, cd: 4 },
  firefly:     { cat: 'hinder', eff: 'shock', R: 60, dur: 1.6, spd: 220, cd: 3.5 },
  weaver:      { cat: 'hinder', eff: 'web',   R: 70, dur: 4,   spd: 120, cd: 3 },
  moth:        { cat: 'hinder', eff: 'conf',  R: 80, dur: 3,   spd: 160, cd: 5 },
  frostmoth:   { cat: 'hinder', eff: 'ice',   R: 0,  dur: 2.5, spd: 200, cd: 4 },
  bat:         { cat: 'attack', eff: 'sonic', R: 64, pow: 5,  spd: 180, cd: 2.4, pR: 62, pPow: 2,   pCd: 1.4 },
  wyvern:      { cat: 'attack', eff: 'fire',  R: 56, pow: 10, spd: 150, cd: 3.5, pR: 74, pPow: 6.5, pCd: 2 },
  thunderbird: { cat: 'attack', eff: 'elec', from: 9, R: 130, pow: 7, spd: 240, cd: 2.8, pR: 90, pPow: 3,   pCd: 1.2 },
  icedrake:    { cat: 'attack', eff: 'ice',   R: 50, pow: 9,  spd: 130, cd: 3.2, pR: 80, pPow: 3,   pCd: 1.6 },
  beetle:      { cat: 'guard', def: 'block',  base: .25, max: .55, pow: 18, spd: 130, cd: 3 },
  stag:        { cat: 'guard', def: 'block',  base: .20, max: .50, pow: 30, spd: 110, cd: 3.5 },
  scarab:      { cat: 'guard', def: 'reduce', base: .30, max: .62, pow: 12, spd: 170, cd: 2.5 },
  pillbug:     { cat: 'guard', def: 'reduce', base: .35, max: .66, pow: 8,  spd: 100, cd: 3 },
};
const FAM_T = Object.keys(FAMDEF);
const FAM_CD = Object.fromEntries(FAM_T.map(t => [t, FAMDEF[t].cd]));
const FAM_CAT_COL = { hinder: '#c8a0ff', attack: '#ff9a4d', guard: '#9fe08a' };
const MATS = ['gear', 'nail', 'wood', 'powder', 'goldgear', 'core'];
const BIGK = ['boss', 'pboss', 'valve', 'tboss', 'cboss'];
const isBig = n => BIGK.includes(n.kind) || (FOES[n.kind] && (FOES[n.kind].mid || FOES[n.kind].boss));

S.inv = { w: [{ id: 'wrench', lv: 0, ench: [null, null] }], cards: [], fams: [] };
S.eq = { melee: 0, right: -1, left: -1, fam: 'bird' };
S.grow = { hp: 0, spd: 0 };
S.mid = {};
girl.cdR = 0; girl.cdL = 0; girl.reSwing = 0; girl.reT = 0;

const matN = k => k === 'gear' ? S.gears : (S.mats[k] || 0);
const canPay = c => Object.entries(c).every(([k, n]) => matN(k) >= n);
function pay(c) { if (!canPay(c)) return false; for (const [k, n] of Object.entries(c)) { if (k === 'gear') S.gears -= n; else S.mats[k] -= n; } return true; }
const wOf = slot => { const i = S.eq[slot]; return i >= 0 ? S.inv.w[i] : null; };
const wDmg = w => WEAPONS[w.id].dmg * (1 + .12 * w.lv) * (window.curseOf ? 1 + .2 * curseOf(w) : 1) * (window.blessPow ? blessPow() : 1);
// 足の速さ：強化で上がるのは「上限」（1段 +8%）。実際の速さは S.grow.run（%、0＝いつも上限）で、100%〜上限のあいだに決める
const spdMax = () => 100 + 8 * (S.grow ? S.grow.spd : 0) + (window.swiftAdd ? swiftAdd() : 0);
const spdNow = () => S.grow && S.grow.run ? Math.min(spdMax(), Math.max(100, S.grow.run)) : spdMax();
function spdMul() { return spdNow() / 100; }
let spdTip = 0; // 頭の上に出す表示の残り時間
function spdSet(d) { // d：-1 遅く／+1 速く。20%きざみ。上限まで上げると「いつも上限」に戻り、強化すればそのまま速くなる
  const M = spdMax(), v = spdNow(), n = d < 0 ? Math.max(100, Math.ceil(v / 20 - 1) * 20) : Math.floor(v / 20 + 1) * 20; if (d < 0 ? v <= 100 : v >= M) { spdTip = 1.6; return SFX.clank(); }
  S.grow.run = n >= M ? 0 : n; spdTip = 1.6; tone(500 + n * .8, 500 + n * 1.1, .06, 'triangle', .05); }
const owns = id => S.inv.w.some(w => w.id === id);
const cardKey = c => c.t + ':' + c.lv;
// 武器にかかっているカードをまとめる（同系統は掛け算）
function fx(w) {
  const r = { vol: 1, para: 1, fan: 1, blast: 0, ghost: 0, fire: 0, shock: 0, ice: 0, homing: 0, knock: 0, poison: 0, split: 0, vamp: 0, inf: false, giant: 0, reflect: 0, gravity: 0, timestop: 0, prism: 0 };
  // 弾数の三系統（連射・平行・扇）：同じ系統どうしは倍率を足し算、違う系統どうしは掛け算
  //   例：扇3倍＋扇3倍＋平行3倍 →（3＋3）×3＝18発。連射も別の系統として掛かる
  const FAM = { multi: 'vol', para: 'para', fan: 'fan' }, sum = { vol: 0, para: 0, fan: 0 }, add = (k, x) => { sum[k] += x; };
  const take = c => { if (!c) return; if (FAM[c.t]) add(FAM[c.t], c.lv + 1); else if (c.t === 'inf') r.inf = true; else r[c.t] = (r[c.t] || 0) + c.lv; };
  if (w) for (const c of w.ench) take(c);
  // おまけのエンチャント（カードと同じ足し方）
  if (w && w.bonus) for (const c of w.bonus) take(c);
  // 上位の種類が素で纏う効果（弾数は「＋k」＝k+1倍として同じ系統に足す。ほかはカードに足し算）
  const W = w && WEAPONS[w.id]; if (W && W.innate) { const o = W.innate(W.tier); for (const k in o) { if (k === 'vol' || k === 'para' || k === 'fan') add(k, o[k] + 1); else r[k] = (r[k] || 0) + o[k]; } }
  for (const k in sum) if (sum[k]) r[k] = sum[k];
  return r;
}

// ---- 武器の「おまけのエンチャント」：段階6からの武器は、拾ったときにカードの二枠とは別に、ランダムで効果が付いていることがある ----
// 弾数・連射（連射・平行・扇）は段階6から。属性など（炎・雷・氷・毒・爆風・追尾・ノックバック・分裂・壁抜け）は段階8から。
// 数：段階6は40%で1つ、7・8は1つ（30%で2つ）、9からは2つ、12からは2つ（40%で3つ）。Lv は段階が高いほど高くなりやすい（例：平行 Lv3＝弾数4倍）
const BONUS_COUNT = ['multi', 'para', 'fan'], BONUS_ELEM = ['fire', 'shock', 'ice', 'poison', 'blast', 'homing', 'knock', 'split', 'ghost'];
function rollBonus(T) {
  if (T < 6) return [];
  const n = T >= 12 ? 2 + (Math.random() < .4 ? 1 : 0) : T >= 9 ? 2 : T >= 7 ? 1 + (Math.random() < .3 ? 1 : 0) : (Math.random() < .4 ? 1 : 0), out = [];
  for (let k = 0, tries = 0; k < n && tries < 20; tries++) {
    const pool = T >= 8 && Math.random() < .5 ? BONUS_ELEM : BONUS_COUNT, t = pool[Math.random() * pool.length | 0];
    if (out.some(b => b.t === t)) continue;
    const top = Math.min(CARD_MAX[t], 1 + Math.floor((T - 6) / 2)), lv = Math.max(1, Math.min(top, 1 + Math.floor(Math.random() * Math.random() * (top + 1))));
    out.push({ t, lv }); k++;
  }
  return out;
}
function addWeapon(id, quiet) {
  S.inv.w.push({ id, lv: 0, ench: [null, null], bonus: rollBonus(WEAPONS[id].tier, WEAPONS[id]) }); const i = S.inv.w.length - 1, W = WEAPONS[id];
  // 持ち替えは自分で（装備画面）。手が空いているときだけ、そこに持たせる
  if (W.t !== 'melee') { if (S.eq.right < 0) S.eq.right = i; else if (S.eq.left < 0) S.eq.left = i; }
  if (!quiet) notify('w:' + id);
}
function addCard(c, quiet) { if (typeof c === 'string') c = { t: c, lv: 1 }; S.inv.cards.push(c); if (!quiet) notify('c:' + cardKey(c)); }
// ---- 使い魔は一匹ずつ別の個体。{ id, t: 種類, lv: 強化, ench: カードの二枠, bonus: おまけのエンチャント, fav }。同じ種類を何匹でも持てる ----
const newFam = (t, o = {}) => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), t, lv: 0, ench: [null, null], bonus: rollFamBonus(t), ...o });
let FAMV = null, FAMX = 1; // FAMV：画面で性能を見ている個体　FAMX：カードによる威力の倍率（使い魔が攻撃している間だけ）
const curFam = () => S.inv.fams.find(f => f.id === S.eq.fid && f.t === S.eq.fam) || S.inv.fams.find(f => f.t === S.eq.fam) || null;
const hasFam = t => S.inv.fams.some(f => f.t === t);
// 使い魔のおまけ：格（出会う面）が高いほど付きやすく、Lv も高い。第1章では氷竜・雷鳥・黄金虫・鉄ダンゴだけ、ときどき1つ
const famRank = t => (FAMDEF[t] && FAMDEF[t].from) || (['thunderbird', 'icedrake', 'scarab', 'pillbug'].includes(t) ? 8 : 0);
function rollFamBonus(t) {
  const r = famRank(t); if (r < 8) return [];
  const n = r >= 18 ? 2 + (Math.random() < .4 ? 1 : 0) : r >= 15 ? 2 : r >= 11 ? 1 + (Math.random() < .3 ? 1 : 0) : Math.random() < .4 ? 1 : 0, out = [];
  for (let k = 0, tries = 0; k < n && tries < 20; tries++) { const pool = Math.random() < .5 ? BONUS_COUNT : BONUS_ELEM, q = pool[Math.random() * pool.length | 0]; if (out.some(b => b.t === q)) continue;
    const top = Math.min(CARD_MAX[q], 1 + Math.floor((r - 8) / 3)); out.push({ t: q, lv: Math.max(1, Math.min(top, 1 + Math.floor(Math.random() * Math.random() * (top + 1)))) }); k++; }
  return out; }
function addFam(t, quiet) { if (t !== 'bird' || !hasFam('bird')) { const f = newFam(t); S.inv.fams.push(f); if (!curFam()) setFam(f); } if (!quiet) notify('f:' + t); }
function notify(kind) { S.notes.push({ icon: kind, t: 0 }); SFX.craft(); burst(girl.x, girl.y - 30, '#ffd27a', 24); }
// 面が進むほど、強いレベルのカードが出る。ボスは強いカードと無限カードを落とす
function rollCard(boss, infP = .25) {
  const pool = CARD_T.filter(t => !RARE_CARDS.includes(t) && cardOk(t)); let t = pool[Math.random() * pool.length | 0];
  if (boss && Math.random() < infP) t = 'inf';
  const top = Math.min(CARD_MAX[t], cardTopT(t, STAGE) + (boss ? 1 : 0)), low = Math.max(1, top - 1);
  const lv = Math.min(CARD_MAX[t], low + (Math.random() < .4 ? 1 : 0));
  return 'c:' + t + ':' + Math.min(lv, top);
}
// 決まったランクの武器を無作為に（宝箱の 'w6' など）
function rollRank(t) { const ids = Object.keys(WEAPONS).filter(id => WEAPONS[id].tier === t && id !== 'wrench' && wAvail(id)); return ids.length ? 'w:' + ids[Math.random() * ids.length | 0] : rollWeapon(); }
function rollWeapon() {
  const hi = tierMax(STAGE), ids = Object.keys(WEAPONS).filter(id => WEAPONS[id].tier <= hi && WEAPONS[id].tier >= hi - 1 && id !== 'wrench' && wAvail(id));
  return 'w:' + ids[Math.random() * ids.length | 0];
}

// ---- 絵（文字なし）。c は描く先のキャンバス ----
function glyph(c, name, x, y, s = 1) {
  if (WEAPONS[name]) { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(s, s); c.drawImage(wIcon(name), 0, 0, 16, 16); c.restore(); return; }
  c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(s, s);
  const L = (x0, y0, x1, y1, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  const R = (x0, y0, w, h, col) => { c.fillStyle = col; c.fillRect(x0, y0, w, h); };
  switch (name) {
    case 'g:sword': L(3, 13, 13, 3, '#2a2230', 4); L(4, 12, 13, 3, '#e8eef8', 2); L(3, 9, 7, 13, '#a8752e', 2); L(1, 15, 4, 12, '#6a4428', 2); break;
    case 'g:dagger': L(6, 11, 12, 5, '#2a2230', 4); L(7, 10, 12, 5, '#d8e0ee', 2); L(5, 8, 8, 12, '#a8752e', 2); L(3, 14, 6, 11, '#6a4428', 2); break;
    case 'g:spear': L(2, 14, 12, 4, '#7c5232', 2); c.fillStyle = '#d8e0ee'; c.beginPath(); c.moveTo(15, 1); c.lineTo(10, 3); c.lineTo(13, 6); c.closePath(); c.fill(); R(10, 5, 2, 2, '#a8752e'); break;
    case 'g:blunder': R(1, 8, 5, 4, '#6a4428'); R(5, 7, 7, 3, '#a8752e'); c.fillStyle = '#c8962e'; c.beginPath(); c.moveTo(11, 6); c.lineTo(15, 4); c.lineTo(15, 12); c.lineTo(11, 10); c.closePath(); c.fill(); R(6, 10, 2, 3, '#4a3020'); break;
    case 'g:beam': R(2, 7, 9, 5, '#2e4a54'); R(3, 8, 7, 1, '#4e7a88'); R(4, 11, 3, 4, '#1e3038'); c.fillStyle = '#7fe6ff'; c.beginPath(); c.arc(13, 9, 3, 0, 7); c.fill(); R(12, 8, 2, 2, '#e8fbff'); break;
    case 'g:laser': R(1, 8, 6, 5, '#3a2a3a'); R(6, 8, 9, 2, '#6a5a6e'); R(14, 7, 2, 4, '#ff3a3a'); R(3, 12, 3, 3, '#2a1a2a'); R(7, 10, 5, 1, '#ff8080'); break;
    case 'g:whip': c.strokeStyle = '#8a5a32'; c.lineWidth = 2; c.beginPath(); c.moveTo(3, 14); c.quadraticCurveTo(2, 4, 9, 5); c.quadraticCurveTo(15, 6, 14, 12); c.stroke(); c.strokeStyle = '#c89a6a'; c.lineWidth = 1; c.beginPath(); c.moveTo(14, 12); c.lineTo(12, 15); c.stroke(); R(1, 12, 4, 4, '#4a3020'); R(2, 13, 2, 2, '#a8752e'); break;
    case 'g:flameaxe': L(3, 14, 11, 4, '#4a2a1a', 2); L(4, 13, 10, 5, '#8a4a28', 1); c.fillStyle = '#3a3440'; c.beginPath(); c.moveTo(8, 1); c.quadraticCurveTo(17, 2, 15, 11); c.lineTo(10, 7); c.closePath(); c.fill();
      c.fillStyle = '#ff6a3d'; c.beginPath(); c.moveTo(12, 1); c.quadraticCurveTo(17, 3, 15, 11); c.lineTo(14, 9); c.quadraticCurveTo(15, 4, 11, 2); c.closePath(); c.fill(); R(13, 3, 1, 4, '#ffd166'); R(9, 4, 2, 2, '#ffd166'); R(5, 1, 1, 1, '#ff9a4d'); R(3, 4, 1, 1, '#ffd166'); break;
    case 'g:thunderblade': L(2, 14, 14, 2, '#2a2230', 5); L(3, 13, 14, 2, '#dfe8ff', 3); L(5, 11, 13, 3, '#fff06a', 1); R(8, 6, 1, 1, '#ffffff'); R(11, 4, 1, 1, '#ffffff');
      L(2, 9, 7, 14, '#c8a050', 2); R(4, 11, 2, 2, '#fff06a'); L(1, 15, 3, 13, '#3a2a5a', 2); R(14, 0, 1, 3, '#fff06a'); R(15, 1, 1, 1, '#fff06a'); break;
    case 'g:shadowdagger': c.fillStyle = '#1a1024'; c.beginPath(); c.moveTo(6, 11); c.quadraticCurveTo(9, 3, 15, 1); c.quadraticCurveTo(12, 6, 8, 12); c.closePath(); c.fill();
      c.strokeStyle = '#e078ff'; c.lineWidth = 1; c.beginPath(); c.moveTo(7, 10); c.quadraticCurveTo(10, 4, 15, 1); c.stroke(); L(4, 9, 8, 13, '#5a3a7a', 2); L(2, 15, 5, 12, '#3a2a4a', 2); R(3, 12, 1, 1, '#e078ff'); R(12, 7, 1, 1, '#c060ff'); break;
    case 'g:axe': L(3, 14, 11, 4, '#7c5232', 2); c.fillStyle = '#d8e0ee'; c.beginPath(); c.moveTo(9, 2); c.quadraticCurveTo(16, 3, 15, 10); c.lineTo(11, 7); c.closePath(); c.fill(); c.fillStyle = '#8a94a8'; c.fillRect(9, 4, 3, 3); break;
    case 'g:hammer': L(3, 15, 10, 6, '#7c5232', 2); c.fillStyle = '#8a94a8'; c.save(); c.translate(11, 5); c.rotate(-.7); c.fillRect(-6, -3, 12, 6); c.fillStyle = '#d8e0ee'; c.fillRect(-6, -3, 12, 2); c.restore(); break;
    case 'g:mstar': R(1, 12, 3, 4, '#7c5232'); c.strokeStyle = '#a0a8b8'; c.lineWidth = 1; c.beginPath(); c.moveTo(3, 12); c.lineTo(6, 9); c.lineTo(8, 9); c.lineTo(9, 7); c.stroke(); c.fillStyle = '#5a6070'; c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? 3 : 5.5; c.lineTo(11.5 + Math.cos(a) * rr, 5 + Math.sin(a) * rr); } c.closePath(); c.fill(); c.fillStyle = '#9aa4b8'; c.fillRect(10, 4, 2, 2); break;
    case 'g:flamer': R(1, 9, 4, 5, '#5a3a28'); R(4, 7, 4, 6, '#a83a2a'); R(5, 8, 2, 4, '#d85a3a'); R(8, 9, 5, 2, '#6a6a7a'); c.fillStyle = '#ff9a3d'; c.beginPath(); c.moveTo(13, 7); c.lineTo(16, 10); c.lineTo(13, 12); c.closePath(); c.fill(); R(13, 9, 2, 2, '#ffe29a'); break;
    case 'g:twinbow': { const i = ATLAS.icons2.indexOf('crossbow'); c.globalAlpha = .75; c.drawImage(IMG.icons2, (i % 8) * 16, (i / 8 | 0) * 16, 16, 16, 2, -2, 14, 14); c.globalAlpha = 1; c.drawImage(IMG.icons2, (i % 8) * 16, (i / 8 | 0) * 16, 16, 16, -1, 3, 14, 14); break; }
    case 'g:bombgun': R(1, 8, 5, 4, '#6a4428'); R(5, 6, 8, 5, '#3a3e4a'); R(5, 6, 8, 1, '#6a7080'); R(12, 5, 3, 7, '#2a2e38'); R(6, 11, 2, 3, '#4a3020'); c.fillStyle = '#1a1a22'; c.beginPath(); c.arc(14, 3, 2.5, 0, 7); c.fill(); R(15, 0, 1, 2, '#ffb060'); break;
    case 'key': c.drawImage(IMG.icons, 16, 0, 16, 16, 0, 0, 16, 16); break;
    case 'ckey': // 城の中へ通じる大きな鍵（金の輪に赤い石）
      c.strokeStyle = '#ffd27a'; c.lineWidth = 2; c.beginPath(); c.arc(5, 5, 3.5, 0, 7); c.stroke(); R(4, 4, 2, 2, '#e02a4a'); L(7.5, 7.5, 14, 14, '#ffd27a', 2); R(11, 12, 3, 2, '#ffd27a'); R(9, 10, 2, 3, '#ffd27a'); R(1, 1, 1, 1, '#ffffff'); break;
    case 'boot': R(5, 2, 5, 9, '#7c5232'); R(5, 10, 9, 4, '#7c5232'); R(4, 13, 11, 2, '#3a2414'); R(6, 4, 3, 1, '#a8752e'); L(1, 6, 4, 6, '#ffe29a', 1); L(0, 9, 3, 9, '#ffe29a', 1); break;
    case 'f:bat': c.fillStyle = '#3a3448'; c.beginPath(); c.moveTo(8, 6); c.lineTo(1, 3); c.lineTo(3, 9); c.lineTo(5, 8); c.lineTo(8, 12); c.lineTo(11, 8); c.lineTo(13, 9); c.lineTo(15, 3); c.closePath(); c.fill(); R(6, 6, 4, 4, '#5a5068'); R(6, 7, 1, 1, '#ff5a4a'); R(9, 7, 1, 1, '#ff5a4a'); break;
    case 'f:beetle': c.fillStyle = '#3e5a2e'; c.beginPath(); c.ellipse(8, 9, 6, 5, 0, 0, 7); c.fill(); L(8, 4, 8, 14, '#1e2e16', 1); R(6, 2, 4, 3, '#2a3a20'); R(7, 0, 2, 2, '#a8752e'); R(4, 7, 2, 1, '#8ab06a'); break;
    case 'f:wyvern': c.fillStyle = '#a83a2a'; c.beginPath(); c.moveTo(3, 4); c.lineTo(8, 8); c.lineTo(13, 4); c.lineTo(11, 11); c.lineTo(8, 13); c.lineTo(5, 11); c.closePath(); c.fill(); R(7, 5, 3, 4, '#c85a3a'); R(9, 3, 3, 3, '#c85a3a'); R(11, 4, 1, 1, '#ffe29a'); R(12, 6, 3, 1, '#ff9a4d'); break;
    case 'f:bird': c.drawImage(IMG.bird, 0, 0, 16, 16, 0, 0, 16, 16); break;
    case 'f:weaver': L(8, 0, 8, 5, 'rgba(240,240,255,.8)', 1); c.fillStyle = '#5a4a6a'; c.beginPath(); c.ellipse(8, 10, 4, 4, 0, 0, 7); c.fill(); c.beginPath(); c.arc(8, 6, 2.5, 0, 7); c.fill(); for (const s2 of [-1, 1]) for (let k = 0; k < 3; k++) L(8 + s2 * 3, 8 + k * 2, 8 + s2 * 7, 6 + k * 4, '#8a7aa0', 1); R(7, 5, 1, 1, '#ffd27a'); R(9, 5, 1, 1, '#ffd27a'); break;
    case 'f:firefly': c.fillStyle = 'rgba(255,240,120,.35)'; c.beginPath(); c.arc(8, 11, 6, 0, 7); c.fill(); R(6, 4, 4, 5, '#3a3a2a'); R(6, 9, 4, 5, '#fff07a'); R(7, 10, 2, 3, '#ffffff'); c.fillStyle = 'rgba(220,230,255,.75)'; c.beginPath(); c.ellipse(4, 6, 3, 2, -.4, 0, 7); c.fill(); c.beginPath(); c.ellipse(12, 6, 3, 2, .4, 0, 7); c.fill(); L(7, 4, 5, 1, '#3a3a2a', 1); L(9, 4, 11, 1, '#3a3a2a', 1); break;
    case 'f:moth': c.fillStyle = '#7a5a9a'; c.beginPath(); c.ellipse(4, 7, 4, 5, -.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(12, 7, 4, 5, .3, 0, 7); c.fill(); c.fillStyle = '#c8a0ff'; c.beginPath(); c.arc(4, 7, 1.6, 0, 7); c.fill(); c.beginPath(); c.arc(12, 7, 1.6, 0, 7); c.fill(); R(4, 7, 1, 1, '#ffd27a'); R(12, 7, 1, 1, '#ffd27a'); R(7, 4, 2, 9, '#3a2a4a'); L(7, 4, 5, 1, '#c8a0ff', 1); L(9, 4, 11, 1, '#c8a0ff', 1); break;
    case 'f:frostmoth': c.fillStyle = '#bfe8ff'; c.beginPath(); c.moveTo(8, 8); c.lineTo(1, 2); c.lineTo(2, 10); c.closePath(); c.fill(); c.beginPath(); c.moveTo(8, 8); c.lineTo(15, 2); c.lineTo(14, 10); c.closePath(); c.fill(); c.fillStyle = '#e8fbff'; c.beginPath(); c.moveTo(8, 9); c.lineTo(3, 14); c.lineTo(6, 9); c.closePath(); c.fill(); c.beginPath(); c.moveTo(8, 9); c.lineTo(13, 14); c.lineTo(10, 9); c.closePath(); c.fill(); R(7, 4, 2, 9, '#4a6a8a'); R(7, 5, 1, 1, '#ffffff'); break;
    case 'f:thunderbird': c.fillStyle = '#3a4a7a'; c.beginPath(); c.moveTo(1, 6); c.lineTo(8, 9); c.lineTo(15, 6); c.lineTo(11, 12); c.lineTo(8, 14); c.lineTo(5, 12); c.closePath(); c.fill(); R(6, 4, 4, 6, '#5a6aa8'); R(9, 3, 3, 3, '#5a6aa8'); R(12, 4, 2, 1, '#ffd27a'); R(10, 4, 1, 1, '#fff07a'); L(3, 2, 5, 5, '#fff07a', 1); L(5, 5, 3, 7, '#fff07a', 1); L(13, 9, 15, 12, '#fff07a', 1); break;
    case 'f:icedrake': c.fillStyle = '#4a8aa8'; c.beginPath(); c.moveTo(3, 4); c.lineTo(8, 8); c.lineTo(13, 4); c.lineTo(11, 11); c.lineTo(8, 13); c.lineTo(5, 11); c.closePath(); c.fill(); R(7, 5, 3, 4, '#7ac0d8'); R(9, 3, 3, 3, '#7ac0d8'); R(11, 4, 1, 1, '#ffffff'); R(12, 6, 3, 1, '#e8fbff'); R(14, 5, 1, 3, '#bfe8ff'); R(4, 3, 1, 2, '#e8fbff'); break;
    case 'f:stag': c.fillStyle = '#5a3a24'; c.beginPath(); c.ellipse(8, 10, 5, 5, 0, 0, 7); c.fill(); L(8, 6, 8, 15, '#2a1a10', 1); R(6, 4, 4, 3, '#3a2418'); L(6, 4, 3, 0, '#8a5a34', 2); L(3, 0, 5, 1, '#8a5a34', 1); L(10, 4, 13, 0, '#8a5a34', 2); L(13, 0, 11, 1, '#8a5a34', 1); R(5, 8, 2, 1, '#a87a4a'); break;
    case 'f:scarab': c.fillStyle = '#a8862a'; c.beginPath(); c.ellipse(8, 9, 6, 5, 0, 0, 7); c.fill(); c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(6, 7, 2, 2, 0, 0, 7); c.fill(); L(8, 4, 8, 14, '#5a4a1a', 1); R(6, 2, 4, 3, '#7a6018'); R(4, 1, 2, 2, '#ffd27a'); R(10, 1, 2, 2, '#ffd27a'); break;
    case 'f:pillbug': c.fillStyle = '#5a6070'; c.beginPath(); c.ellipse(8, 9, 7, 5, 0, 0, 7); c.fill(); c.fillStyle = '#7a8090'; for (let k = 0; k < 5; k++) c.fillRect(3 + k * 2.5, 5, 1.5, 8); R(1, 8, 2, 2, '#3a404a'); R(1, 8, 1, 1, '#ffd27a'); break;
    case 'dex': R(2, 1, 12, 14, '#7a4a28'); R(3, 2, 10, 12, '#c8a070'); R(8, 2, 1, 12, '#7a4a28'); R(4, 4, 3, 1, '#5a3418'); R(4, 6, 3, 1, '#5a3418'); R(10, 4, 2, 2, '#ffd27a'); R(10, 8, 2, 2, '#9fe08a'); break;
    default:
      if (name.startsWith('c:')) { const [, t, lv] = name.split(':'); cardMini(c, t, +lv || 1); break; }
      if (name === 'card') { R(2, 0, 12, 16, '#efe6d2'); R(3, 1, 10, 14, '#6a5a8a'); R(4, 2, 8, 12, '#2a2240'); c.fillStyle = '#ffd27a'; c.font = 'bold 10px serif'; c.textAlign = 'center'; c.fillText('?', 8, 12); c.textAlign = 'start'; break; }
      if (name.startsWith('w:')) { c.restore(); return glyph(c, name.slice(2), x, y, s); }
      { const i = ATLAS.icons2.indexOf(name); if (i >= 0) c.drawImage(IMG.icons2, (i % 8) * 16, (i / 8 | 0) * 16, 16, 16, 0, 0, 16, 16); }
  }
  c.restore();
}
// 小さいカード（16×16）：落ちているとき・通知に使う。色の札に、太い記号ひとつ
// 炎の形：根元の中央が (x, y)、大きさ k（1で約10×13）。先が三つに割れて、右へなびく
function firePath(c, x, y, k) { const P = (a, b) => [x + a * k, y - b * k]; c.beginPath(); c.moveTo(...P(0, 0)); c.bezierCurveTo(...P(-5.5, 0), ...P(-6, 4.5), ...P(-3.8, 7.8)); c.quadraticCurveTo(...P(-3.2, 6.2), ...P(-2.2, 5.8)); c.bezierCurveTo(...P(-2.8, 8.6), ...P(-1.2, 11), ...P(1.6, 13)); c.bezierCurveTo(...P(1.2, 10.4), ...P(3.2, 9.4), ...P(3.4, 6.6)); c.quadraticCurveTo(...P(4.2, 7.4), ...P(4.1, 8.8)); c.bezierCurveTo(...P(6.4, 5), ...P(5.4, 0), ...P(0, 0)); c.closePath(); }
function cardMini(c, t, lv) {
  const col = CARD_COL[t] || '#efe6d2', R = (x, y, w, h, cl) => { c.fillStyle = cl; c.fillRect(x, y, w, h); }, L = (x0, y0, x1, y1, cl, w) => { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  R(1, 0, 14, 16, RARE_CARDS.includes(t) ? '#ffd27a' : '#efe6d2'); R(2, 1, 12, 14, col); const D = '#1a1520';
  const ar = (x, y, a, len) => { c.save(); c.translate(x, y); c.rotate(a); R(-len / 2, -1, len, 2, D); c.fillStyle = D; c.beginPath(); c.moveTo(len / 2 + 2, 0); c.lineTo(len / 2 - 1, -3); c.lineTo(len / 2 - 1, 3); c.closePath(); c.fill(); c.restore(); };
  switch (t) {
    case 'multi': for (let k = 0; k < 3; k++) { c.fillStyle = D; c.beginPath(); c.moveTo(3 + k * 3.5, 4); c.lineTo(7 + k * 3.5, 8); c.lineTo(3 + k * 3.5, 12); c.lineTo(5 + k * 3.5, 8); c.closePath(); c.fill(); } break;
    case 'para': for (let k = 0; k < 3; k++) ar(7, 4 + k * 4, 0, 7); break;
    case 'fan': { c.strokeStyle = D; c.lineWidth = 1.6; for (let k = -1; k <= 1; k++) { const a = k * .6, tx = 3 + Math.cos(a) * 10, ty = 8 + Math.sin(a) * 10; c.beginPath(); c.moveTo(3, 8); c.lineTo(tx, ty); c.stroke(); c.save(); c.translate(tx, ty); c.rotate(a); c.fillStyle = D; c.beginPath(); c.moveTo(2, 0); c.lineTo(-2, -2.5); c.lineTo(-2, 2.5); c.closePath(); c.fill(); c.restore(); } R(2, 7, 2, 2, D); break; } // 一点から広がる矢
    case 'blast': c.fillStyle = D; c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? 2.5 : 6; c.lineTo(8 + Math.cos(a) * rr, 8 + Math.sin(a) * rr); } c.closePath(); c.fill(); break;
    case 'ghost': R(7, 2, 3, 12, '#6a5a4a'); c.globalAlpha = .6; ar(8, 8, 0, 10); c.globalAlpha = 1; break;
    case 'fire': c.fillStyle = D; firePath(c, 8, 14.5, 1); c.fill(); c.fillStyle = col; firePath(c, 8.2, 13.6, .5); c.fill(); break;
    case 'shock': c.fillStyle = D; c.beginPath(); c.moveTo(10, 1); c.lineTo(4, 9); c.lineTo(8, 9); c.lineTo(6, 15); c.lineTo(12, 7); c.lineTo(8, 7); c.closePath(); c.fill(); break;
    case 'ice': for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; L(8 - Math.cos(a) * 6, 8 - Math.sin(a) * 6, 8 + Math.cos(a) * 6, 8 + Math.sin(a) * 6, D, 2); } break;
    case 'homing': c.strokeStyle = D; c.lineWidth = 2; c.beginPath(); c.moveTo(3, 13); c.quadraticCurveTo(3, 4, 11, 5); c.stroke(); ar(11, 5, .2, 2); c.beginPath(); c.arc(12, 11, 2, 0, 7); c.stroke(); break;
    case 'knock': R(9, 4, 5, 8, D); ar(5, 8, 0, 5); R(14, 5, 1, 1, D); R(14, 9, 1, 1, D); break;
    case 'vamp': c.fillStyle = '#c8203a'; c.beginPath(); c.moveTo(8, 13); c.bezierCurveTo(1, 8, 3, 3, 6, 4); c.bezierCurveTo(7, 4, 8, 5, 8, 6); c.bezierCurveTo(8, 5, 9, 4, 10, 4); c.bezierCurveTo(13, 3, 15, 8, 8, 13); c.fill(); R(5, 6, 1, 1, '#ffd0da'); break;
    case 'poison': R(7, 3, 2, 2, '#5a4a3a'); c.fillStyle = D; c.beginPath(); c.moveTo(6, 5); c.lineTo(10, 5); c.lineTo(12, 10); c.quadraticCurveTo(8, 14, 4, 10); c.closePath(); c.fill(); R(7, 8, 2, 2, col); break;
    case 'split': ar(5, 8, 0, 5); ar(11, 8, -.6, 3); ar(11, 8, 0, 3); ar(11, 8, .6, 3); break;
    case 'inf': c.strokeStyle = D; c.lineWidth = 2; c.beginPath(); c.ellipse(5.5, 8, 3, 2.5, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(10.5, 8, 3, 2.5, 0, 0, 7); c.stroke(); break;
  }
  if (t !== 'inf') { const n = t === 'para' || t === 'fan' || t === 'multi' ? lv + 1 : lv; for (let k = 0; k < Math.min(5, n); k++) R(3 + k * 2.5, 13, 2, 2, k < n - 5 ? '#ffc23a' : '#ffffff'); }
}
// 武器の絵：元の絵に、段階の色の縁取りと右下の段階の点（作ったら覚えておく）
const WICON = {};
function wIcon(id) {
  if (WICON[id]) return WICON[id];
  const W = WEAPONS[id], cv2 = document.createElement('canvas'); cv2.width = cv2.height = 16; const c = cv2.getContext('2d');
  if (['wrench', 'crossbow', 'bomb'].includes(W.g)) { const i = ATLAS.icons2.indexOf(W.g === 'bomb' && W.tier >= 3 ? 'bigbomb' : W.g); c.drawImage(IMG.icons2, (i % 8) * 16, (i / 8 | 0) * 16, 16, 16, 0, 0, 16, 16); }
  else glyph(c, 'g:' + W.g, 0, 0);
  const tt = TIER_TINT[W.tier]; if (tt) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = tt[1]; c.fillStyle = tt[0]; c.fillRect(0, 0, 16, 16); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  // 段階の色で1ドットの縁取り（鉄から上）。金・白銀は少し光らせる
  if (W.tier >= 2) { const o = document.createElement('canvas'); o.width = o.height = 16; const oc = o.getContext('2d'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) oc.drawImage(cv2, dx, dy); oc.globalCompositeOperation = 'source-in'; oc.fillStyle = TIER_COL[W.tier]; oc.fillRect(0, 0, 16, 16); oc.globalCompositeOperation = 'destination-out'; oc.drawImage(cv2, 0, 0); c.drawImage(o, 0, 0); }
  if (W.tier >= 4) { c.fillStyle = '#ffffff'; c.fillRect(2, 2, 1, 1); c.fillRect(1, 3, 1, 1); c.fillRect(3, 3, 1, 1); c.fillRect(2, 4, 1, 1); }
  c.fillStyle = TIER_COL[W.tier] || '#a07850';
  if (W.tier <= 5) for (let k = 0; k < W.tier; k++) c.fillRect(15 - k * 3 - 2, 14, 2, 2);
  else { // 段階6から上：右上に段階の色の星、下の点は（段階−5）個を明るく
    c.fillRect(13, 0, 1, 5); c.fillRect(11, 2, 5, 1); c.fillStyle = '#ffffff'; c.fillRect(13, 2, 1, 1);
    for (let k = 0; k < 5; k++) { c.fillStyle = k < W.tier - 5 ? TIER_COL[W.tier] : 'rgba(255,255,255,.35)'; c.fillRect(15 - k * 3 - 2, 14, 2, 2); }
    if (W.tier > 10) { c.fillStyle = TIER_COL[W.tier]; c.fillRect(0, 0, 2, 1); c.fillRect(0, 0, 1, 2); } }
  return (WICON[id] = cv2);
}
// エンチャントカード：24×32。何が起きるかが絵で分かるように。右上にレベル
function drawCard(c, card, x, y, s = 1) {
  const t = card.t, lv = card.lv || 1, col = CARD_COL[t];
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = RARE_CARDS.includes(t) ? '#ffd27a' : '#efe6d2'; c.fillRect(0, 0, 24, 32); c.fillStyle = col; c.fillRect(2, 2, 20, 28); { /* 地：属性の色がにじむ札。四隅に金具 */ const gr = c.createRadialGradient(12, 17, 1, 12, 17, 17); gr.addColorStop(0, col + '66'); gr.addColorStop(1, col + '0c'); c.fillStyle = '#15111c'; c.fillRect(3, 3, 18, 26); c.fillStyle = gr; c.fillRect(3, 3, 18, 26); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, 0, 24, 1); c.fillRect(0, 0, 1, 32); c.fillStyle = 'rgba(60,40,30,.55)'; c.fillRect(0, 31, 24, 1); c.fillRect(23, 0, 1, 32); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(3, 3, 18, 1); c.fillRect(3, 3, 1, 26); c.fillStyle = '#8a6a34'; for (const [qx, qy] of [[0, 0], [0, 29], [21, 29]]) c.fillRect(qx, qy, 3, 3); }
  c.save(); c.beginPath(); c.rect(3, 3, 18, 26); c.clip(); c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowOffsetX = s; c.shadowOffsetY = s;
  const arrow = (ax, ay, a, cl = '#efe6d2', len = 8) => { c.save(); c.translate(ax, ay); c.rotate(a); c.fillStyle = cl; c.fillRect(-len / 2, -1, len, 2); c.beginPath(); c.moveTo(len / 2 + 3, 0); c.lineTo(len / 2 - 1, -3); c.lineTo(len / 2 - 1, 3); c.closePath(); c.fill(); c.restore(); };
  if (t === 'multi') { const n = Math.min(4, lv + 1); for (let k = 0; k < n; k++) arrow(5 + k * 4, 17, 0, col, 4); }
  if (t === 'para') { const n = Math.min(4, lv + 1); for (let k = 0; k < n; k++) arrow(12, 8 + k * (16 / Math.max(1, n - 1 || 1)) + (n === 1 ? 8 : 0), 0, col, 10); }
  if (t === 'fan') { const n = Math.min(5, lv + 1); c.strokeStyle = col; c.lineWidth = 2; for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * (n > 3 ? .32 : .45), tx = 5 + Math.cos(a) * 14, ty = 18 + Math.sin(a) * 14; c.beginPath(); c.moveTo(5, 18); c.lineTo(tx, ty); c.stroke(); c.save(); c.translate(tx, ty); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(3, 0); c.lineTo(-2, -3); c.lineTo(-2, 3); c.closePath(); c.fill(); c.restore(); } c.fillStyle = col; c.beginPath(); c.arc(5, 18, 2, 0, 7); c.fill(); } // 一点から広がる
  if (t === 'blast') { arrow(8, 22, -.8, '#efe6d2', 7); c.fillStyle = col; c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? 4 : 8; c.lineTo(15 + Math.cos(a) * r, 11 + Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = '#fff0c0'; c.fillRect(14, 10, 3, 3); }
  if (t === 'ghost') { c.fillStyle = '#6a5a4a'; c.fillRect(10, 6, 5, 20); c.fillStyle = '#4a3a2e'; for (let k = 0; k < 4; k++) c.fillRect(10, 9 + k * 5, 5, 1); c.globalAlpha = .55; arrow(12, 16, 0, col, 14); c.globalAlpha = 1; arrow(19, 16, 0, col, 2); arrow(4, 16, 0, col, 2); }
  if (t === 'fire') { // 大きな炎と、床を左右へ広がる小さな炎
    c.fillStyle = '#5a2414'; c.beginPath(); c.ellipse(12, 26, 9, 2.6, 0, 0, 7); c.fill();
    for (const [X, z] of [[5.6, .42], [18.6, .42]]) { c.fillStyle = col; firePath(c, X, 27, z); c.fill(); c.fillStyle = '#ffd166'; firePath(c, X, 26.6, z * .5); c.fill(); }
    c.fillStyle = '#e8401c'; firePath(c, 12, 27, 1.55); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#ff9a3c'; firePath(c, 12.2, 26.4, 1.08); c.fill(); c.fillStyle = '#ffe07a'; firePath(c, 12.2, 26, .64); c.fill(); c.fillStyle = '#fffbe0'; firePath(c, 12.2, 25.6, .3); c.fill(); }
  if (t === 'shock') { c.fillStyle = col; c.beginPath(); c.moveTo(14, 5); c.lineTo(7, 17); c.lineTo(12, 17); c.lineTo(9, 27); c.lineTo(17, 13); c.lineTo(12, 13); c.closePath(); c.fill(); }
  if (t === 'ice') { c.strokeStyle = col; c.lineWidth = 2; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(12 - Math.cos(a) * 8, 16 - Math.sin(a) * 8); c.lineTo(12 + Math.cos(a) * 8, 16 + Math.sin(a) * 8); c.stroke(); } c.fillStyle = '#ffffff'; c.fillRect(11, 15, 2, 2); }
  if (t === 'homing') { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(5, 25); c.quadraticCurveTo(6, 8, 16, 10); c.stroke(); arrow(16, 10, .15, col, 2); c.strokeStyle = '#efe6d2'; c.lineWidth = 1; c.beginPath(); c.arc(17, 20, 3, 0, 7); c.stroke(); }
  if (t === 'knock') { c.fillStyle = col; c.fillRect(13, 11, 7, 11); c.fillStyle = '#1a1520'; c.fillRect(15, 14, 1, 2); c.fillRect(18, 14, 1, 2); arrow(7, 16, 0, '#efe6d2', 6); c.fillStyle = col; for (let k = 0; k < Math.min(3, lv); k++) c.fillRect(21, 12 + k * 4, 2 + k, 1); c.fillRect(4, 26, 17, 1); }
  if (t === 'vamp') { c.fillStyle = col; c.beginPath(); c.moveTo(12, 25); c.bezierCurveTo(2, 17, 4, 8, 9, 9); c.bezierCurveTo(11, 9, 12, 11, 12, 12); c.bezierCurveTo(12, 11, 13, 9, 15, 9); c.bezierCurveTo(20, 8, 22, 17, 12, 25); c.fill(); c.fillStyle = '#ffd0da'; c.fillRect(8, 12, 2, 2); arrow(19, 26, -Math.PI / 2, '#efe6d2', 5); arrow(5, 26, -Math.PI / 2, '#efe6d2', 5); }
  if (t === 'poison') { // 毒の小瓶と、したたる滴
    c.fillStyle = '#5a4a3a'; c.fillRect(10, 6, 4, 3); c.fillStyle = col; c.beginPath(); c.moveTo(10, 9); c.lineTo(14, 9); c.lineTo(17, 18); c.quadraticCurveTo(12, 24, 7, 18); c.closePath(); c.fill();
    c.fillStyle = '#2a4a1a'; c.beginPath(); c.arc(12, 17, 2.5, 0, 7); c.fill(); c.fillStyle = '#1a1520'; c.fillRect(10, 16, 1, 1); c.fillRect(13, 16, 1, 1);
    c.fillStyle = col; c.beginPath(); c.moveTo(16, 21); c.quadraticCurveTo(19, 25, 16, 27); c.quadraticCurveTo(13, 25, 16, 21); c.fill(); c.fillStyle = '#d8ffb0'; c.fillRect(9, 11, 1, 4); }
  if (t === 'split') { arrow(8, 16, 0, '#efe6d2', 8); for (const a of [-.6, 0, .6]) arrow(17, 16, a, col, 6); c.fillStyle = '#ffffff'; c.fillRect(12, 15, 2, 2); }
  if (t === 'inf') { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.ellipse(8, 16, 4, 3, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(16, 16, 4, 3, 0, 0, 7); c.stroke(); }
  c.restore();
  // レベル：右上の小さな札
  if (t !== 'inf') { c.fillStyle = t === 'vamp' ? '#ffd27a' : '#efe6d2'; const xm = t === 'multi' || t === 'para' || t === 'fan', sym = xm ? 'x' : '', lw = (sym + (xm ? lv + 1 : lv)).length * 4.3 + 1.5; c.fillRect(24 - Math.max(9, lw), 0, Math.max(9, lw), 8); c.fillStyle = '#2a2230'; c.font = 'bold 7px monospace'; c.textAlign = 'center'; c.fillText(sym + (xm ? lv + 1 : lv), 24 - Math.max(9, lw) / 2, 7); c.textAlign = 'start'; }
  c.restore();
}
const _icon = icon;
icon = function (name, x, y, a = 1) {
  if (WEAPONS[name] || /^[wcf]:/.test(name) || name === 'boot' || name === 'key' || name === 'ckey') { g.globalAlpha = a; glyph(g, name.startsWith('w:') ? name.slice(2) : name, x, y); g.globalAlpha = 1; return; }
  _icon(name, x, y, a);
};
window.iconTo = (c, name, x, y, s) => glyph(c, name.startsWith('w:') ? name.slice(2) : name, x, y, s);

// ================= 属性の効き方と、ボスの止まりにくさ =================
// 炎系：炎も氷も効かない。雪系：氷が効かない（炎はよく効く）。電気系：雷が効かない。水もの：炎が効きにくい
const ELEM_T = {
  fire: ['wyvern', 'chef', 'cauldron', 'colossus'], snow: ['snowman', 'yeti', 'frostworks'],
  elec: ['dynamo', 'winch', 'eel', 'washer', 'sentry', 'cagebot'], water: ['tub', 'bubble', 'pump', 'crab'],
};
const RESIST = {}; for (const k of ELEM_T.fire) RESIST[k] = { fire: 0, ice: 0 }; for (const k of ELEM_T.snow) RESIST[k] = { ice: 0, fire: 1.5 }; for (const k of ELEM_T.elec) RESIST[k] = { shock: 0 }; for (const k of ELEM_T.water) RESIST[k] = { fire: .5 };
// ダメージの種類 kind（fire / shock / ice）に対する倍率。0 は無効
window.elemMul = (n, kind) => { const R = RESIST[n.kind]; return R && R[kind] !== undefined ? R[kind] : 1; };
// ボス・中ボス・ボスの部品は、凍る・痺れる時間が短く（6面から半分、11面から約3分の1）、止まったあとしばらくは止まらない（6面から7秒、11面から10秒）
// ---- 妨害への耐性 ----
// 敵は面が進むほど、氷結・痺れ・糸・混乱が短くしか効かなくなる。こちらの「貫き」（カードのLv・使い魔の格と強化）が高いほど押し切れる
//   効く時間の倍率 = 1 ÷ (1 + 耐性 ÷ 貫き)　　雑魚の耐性：5面まで0 → 10面1 → 20面3　　ボス：0.33 → 1 → 20面4.5
// 効いたあと少しのあいだは、次が入らない（耐性が高く、貫きが低いほど長い）。ボスの仕掛けで止まるぶんには関わらない
const ccRes = big => big ? (STAGE <= 5 ? .33 : STAGE <= 10 ? 1 : 1.86 + .3 * (STAGE - 11)) : Math.max(0, (STAGE - 5) * .2);
const ccRate = (n, P) => 1 / (1 + ccRes(isBig(n) || n.bossPart) / Math.max(.1, P));
const ccMark = (n, P) => { n._ccp = Math.max(n._ccp || 0, P); };
const cardPrc = lv => 1 + .45 * (Math.min(15, lv) - 1);
const ccK = () => STAGE >= 11 ? .35 : STAGE >= 6 ? .5 : .75, ccGap = () => STAGE >= 11 ? 6 : STAGE >= 6 ? 4.5 : 3;
function ccCheck(n) {
  const big = isBig(n) || n.bossPart, R = RESIST[n.kind] || {}, P = n._ccp || 0; n._ccp = 0;
  // 前の残り：前に見てから過ぎた時間を引く（引かないと、毎コマ当て続けたとき「前の残り」に戻るだけで、いつまでも切れない）
  const el = Math.max(0, time - (n._cct ?? time)), pr = v => Math.max(0, (v || 0) - el); n._cct = time;
  const fz = n.frozen || 0, pf = pr(n._pfz), st = n.stun || 0, ps = pr(n._pst), ch = n.chill || 0, pc = pr(n._pch), cf = n.conf || 0, pcf = pr(n._pcf);
  const res = ccRes(big), k = P ? 1 / (1 + res / P) : big ? ccK() : 1, wait = big ? ccGap() / (1 + .06 * Math.max(0, P - 1)) : P ? .5 * res / P : 0, imm = n.ccImm > time; let used = 0, cut = 0;
  // 効く長さを耐性ぶん縮める。前の残りより短ければ、そのまま
  const put = (now, was) => { if (imm) { cut = 1; return was; } const v = big && !P ? was + (now - was) * k : Math.max(was, now * k); used = Math.max(used, v); if (k < .6) cut = 1; return v; };
  if (fz > pf + .01) n.frozen = R.ice === 0 ? pf : put(fz, pf);
  if (ch > pc + .01) n.chill = R.ice === 0 && !(n.web > 0) ? pc : P ? Math.max(pc, ch * k) : ch;
  if (n.web > n.chill) n.web = n.chill;
  // 痺れ：ボスの仕掛けで止まった時（vuln が付く。1面・2面のボスの壁や柱）は、そのまま
  if (st > ps + .01 && !(n.vuln > 0)) { if (R.shock === 0 && !big && !n._rg) n.stun = ps; else if (n.kind !== 'boss' && (big || P)) n.stun = put(st, ps); }
  if (cf > pcf + .01 && (big || P)) n.conf = put(cf, pcf);
  if (big ? used > 0 : used > .3) n.ccImm = time + used + (big ? Math.max(wait, used * 1.3) : wait); // ボスは、止まった時間の1.3倍は次が入らない（止めっぱなしにはできない）
  if (cut && P && !(n.resT > time - 2.5)) n.resT = time;
  n._rg = 0; n._pfz = n.frozen || 0; n._pst = n.stun || 0; n._pch = n.chill || 0; n._pcf = n.conf || 0;
}

// ================= 当たったときの属性 =================
const zaps = [];
// 電気のダメージ：1 〜 期待値の2倍 のあいだで一様にばらつく（平均すると期待値どおり）。期待値そのものは、ほかの属性より高い
const SHOCK_E = .6, zapRoll = E => 1 + Math.random() * Math.max(0, 2 * E - 1);
function onHit(n, h, f, dmg) {
  if (f.vamp && n.hp > -1e9) { // 回復：当てるたびに少しずつためて、たまったら体力1つ（間隔は0.7秒より短くならない）
    girl.vampPool = (girl.vampPool || 0) + .1 * f.vamp; girl.vampT = girl.vampT || 0;
    if (girl.vampPool >= 1 && time - girl.vampT > .7 && girl.hp < girl.maxHp) { girl.vampPool -= 1; girl.vampT = time; girl.hp = Math.min(girl.maxHp, girl.hp + 1); SFX.heal(); for (let k = 0; k < 8; k++) parts.push({ x: h.x, y: h.y, vx: (girl.x - h.x) * 2 + (Math.random() - .5) * 40, vy: (girl.y - 20 - h.y) * 2, life: .5, col: '#ff6a8a', g: 0 }); }
    girl.vampPool = Math.min(girl.vampPool, 2);
  }
  if (f.knock && n.hp > 0 && !n.frozen) { // ノックバック：少女から遠ざかる向きに弾く
    const ux = n.x - girl.x, uy = n.y - girl.y, d = Math.hypot(ux, uy) || 1, big = isBig(n), p = (big ? 18 : 150) * f.knock;
    n.vx = (n.vx || 0) + ux / d * p; n.vy = (n.vy || 0) + uy / d * p; const sp = Math.hypot(n.vx, n.vy), mx = big ? 60 : 520; if (sp > mx) { n.vx *= mx / sp; n.vy *= mx / sp; }
    if (!big) { ccMark(n, cardPrc(f.knock)); n.stun = Math.max(n.stun || 0, .1 * f.knock); }
  }
  if (n.hp <= 0) return;
  // 炎：燃えて、しばらく続けてダメージを受ける（当てた分だけ燃え残りがたまり、2.5秒ほどかけて燃え尽きる）。床の炎はいままでどおり
  if (f.fire && n.hp > 0 && elemMul(n, 'fire') > 0) n.burn = (n.burn || 0) + dmg * .18 * f.fire;
  // 毒：当てるたびに毒がたまり（最大16回ぶん）、たまった量だけ毎秒ダメージ。最後に当ててから6秒で抜ける。ゆっくり効いて、当て続けるほど強い
  if (f.poison && n.hp > 0) { const add = dmg * .05 * f.poison; n.psn = Math.min((n.psn || 0) + add, Math.max(n.psn || 0, add * 16)); n.psnT = 6; }
  if (f.shock && elemMul(n, 'shock') > 0) { // 電撃：ぶれの大きい追加ダメージ（たまに大きく跳ねる）・ときどき痺れ・近くの1体へ飛び移る
    const E = dmg * SHOCK_E * f.shock, add = zapRoll(E), crit = add > E * 1.7;
    _damage(n, add, h.x, h.y, 'shock'); popAdd(n, add, crit ? '#ffffff' : '#fff06a'); if (window.onShockHit) onShockHit(n, h, add);
    if (crit) { for (let k = 0; k < 10; k++) sparks(h.x, h.y, k % 2 ? '#ffffff' : '#fff06a', 1); tone(1600, 400, .12, 'square', .03); }
    if (n.hp > 0 && Math.random() < Math.min(.45, .06 * f.shock)) ccMark(n, cardPrc(f.shock)), n.stun = Math.max(n.stun || 0, isBig(n) ? .25 : .6 + .08 * f.shock);
    let best = null, bd = 70; for (const m of enemies) { if (m === n || m.hp <= 0 || m.st === 'sleep') continue; const q = enemyHitbox(m), d = Math.hypot(q.x - h.x, q.y - h.y); if (d < bd) { bd = d; best = m; } }
    if (best) { const q = enemyHitbox(best); zaps.push({ x0: h.x, y0: h.y, x1: q.x, y1: q.y, t: 0 }); damage(best, zapRoll(dmg * .25 * f.shock), h.x, h.y, 'shock'); }
    zaps.push({ x0: h.x - 6, y0: h.y - 8, x1: h.x + 6, y1: h.y + 8, t: 0 });
  }
  if (f.ice && n.hp > 0 && elemMul(n, 'ice') > 0) { // 氷結：いつも同じだけの追加ダメージ・鈍る・当て続けると凍る（ボスも、ためれば少しだけ凍る）
    const add = dmg * .32 * f.ice; ccMark(n, cardPrc(f.ice)); _damage(n, add, h.x, h.y, 'ice'); popAdd(n, add, '#a8e8ff');
    n.chill = Math.max(n.chill || 0, 1.2 + .3 * f.ice); n.frost = (n.frost || 0) + 1;
    const need = Math.max(2, 6 - f.ice) * (isBig(n) ? 4 : 1);
    if (n.hp > 0 && n.frost >= need) { n.frozen = isBig(n) ? .5 + .05 * f.ice : .9 + .3 * f.ice; n.frost = 0; sparks(h.x, h.y, '#e8fbff', 12); tone(2800, 1600, .2, 'triangle', .04); }
  }
}

// ================= 近接 =================
attack = function () {
  if (mode !== 'play' || girl.atkCd > 0) return;
  const w = wOf('melee'), W = WEAPONS[w.id], f = fx(w);
  // 連射のカード：何回振っても、次に振れるまで（W.cd）の間に収める
  // 一振りが短くなりすぎると当たりが出ない。振る回数は間隔に入るぶんまでにして、減らした分は一振りの威力にまとめる（合計の強さは倍率どおり）
  const vol0 = Math.max(1, Math.round(f.vol)), vol = Math.min(vol0, Math.max(1, Math.floor(W.cd * .9 / .06))), slot = W.cd * .9 / vol; const left = girl.reSwing > 0 && girl.mw === w ? girl.reSwing * (girl.swMul || 1) : 0; /* 振り切れなかった分は、次の一振りへ持ち越す */ girl.swMul = (vol0 + Math.min(left, vol0)) / vol; girl.swNew = 1;
  girl.idleT = 0; girl.mw = w; girl.atkMax = Math.max(.045, Math.min(.22, slot * .7)); girl.atk = girl.atkMax; girl.atkCd = W.cd; girl.hitList = new Set(); SFX.swing();
  girl.reSwing = vol - 1; girl.reGap = Math.max(.02, slot - girl.atkMax); girl.reT = girl.reGap;
  if (f.ghost || f.homing) slashWave(w, f);
  if (W.bolt) bladeBolt(w); if (W.dawn) dawnWave(w, f); if (W.kw) kingWave(w, f);
};
// 分裂：当たると、その先へ小さな弾が割れて飛ぶ（Lv+1 個。威力は 35%。割れた弾はもう割れない）
function splitShot(b, n) {
  const N = 1 + b.split, a0 = Math.atan2(b.vy, b.vx), sp = Math.max(240, Math.hypot(b.vx, b.vy) * .9), f = Object.assign({}, b.f || {}, { split: 0, blast: 0 });
  for (let k = 0; k < N; k++) { const a = a0 + (k - (N - 1) / 2) * (1.4 / Math.max(1, N - 1)); const q = mkShot('shard', b.x, b.y, Math.cos(a) * sp, Math.sin(a) * sp, b.dmg * .35, f, { life: .35, frag: 1 }); q.hits.add(n); bolts.push(q); }
  tone(1400, 2000, .06, 'triangle', .02);
}
// 雷の大剣：振るたびに、前の敵へ稲妻が走る（素の電撃）
function bladeBolt(w) {
  const [dx, dy] = DV[girl.dir]; let best = null, bd = 150;
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n), ex = h.x - girl.x, ey = h.y - (girl.y - 16), d = Math.hypot(ex, ey); if (d < bd && (ex * dx + ey * dy) / (d || 1) > .3) { bd = d; best = n; } }
  if (!best) return; const h = enemyHitbox(best), dmg = zapRoll(wDmg(w) * .4 * (girl.swMul || 1)), x0 = girl.x + dx * 20, y0 = girl.y - 18 + dy * 10;
  zaps.push({ x0, y0, x1: h.x, y1: h.y, t: 0 }); zaps.push({ x0: (x0 + h.x) / 2 + (Math.random() - .5) * 20, y0: (y0 + h.y) / 2 + (Math.random() - .5) * 20, x1: h.x, y1: h.y, t: 0 });
  _damage(best, dmg, x0, y0, 'shock'); popAdd(best, dmg, '#fff06a'); if (window.onShockHit) onShockHit(best, h, dmg); if (!isBig(best) && Math.random() < .25) ccMark(best, 2), best.stun = Math.max(best.stun || 0, .5); tone(2200, 500, .12, 'square', .03);
}
function slashWave(w, f) { // すり抜け・追尾のカード：振るたびに斬撃が飛ぶ
  const [dx, dy] = DV[girl.dir], n0 = Math.max(1, Math.round(f.para * f.fan)), n = Math.min(9, n0), SD = wDmg(w) * (WEAPONS[w.id].shade ? .9 : .7) * (girl.swMul || 1) * n0 / n; // 斬撃の数は9まで。超えた分は威力にまとめる
  for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * .22, c = Math.cos(a), s = Math.sin(a); bolts.push(mkShot('slash', girl.x - dx * 4, girl.y - 16 - dy * 4, (dx * c - dy * s) * 320, (dx * s + dy * c) * 320, SD, f, { life: .4 + .2 * f.homing, pierce: 99, ghost: !!f.ghost, shade: !!WEAPONS[w.id].shade })); }
}
const BACK = -.35; // これより後ろは当たらない（約110度まで）
function meleeBack(w, f) { const a = WEAPONS[w.id].arc ?? BACK; return Math.min(a, f.fan >= 3 ? -1.01 : f.fan >= 2 ? -.6 : 9); }
function meleeR(w, f) { return WEAPONS[w.id].reach + Math.min(72, 6 * (f.para - 1) + 6 * (f.fan - 1)); }
// 向きの判定：敵の中心ではなく、体のどこかがかかれば当たる。手元（体まで30点以内）は、どの武器でも横と斜め後ろまで当たる
const inSwing = (c, back, d, r) => Math.acos(Math.max(-1, Math.min(1, c))) <= Math.max(Math.acos(Math.max(-1, back)), d - r < 30 ? 2.1 : 0) + Math.asin(Math.min(1, r / d)) * .8;
function meleeTick(dt) {
  if (girl.reSwing > 0 && girl.atk <= 0 && !girl.swNew) { girl.reT -= dt; if (girl.reT <= 0) { girl.reSwing--; girl.reT = girl.reGap || .1; girl.atk = girl.atkMax; girl.hitList = new Set(); SFX.swing(); const f = fx(girl.mw); if (f.ghost || f.homing) slashWave(girl.mw, f); if (WEAPONS[girl.mw.id].bolt) bladeBolt(girl.mw); if (WEAPONS[girl.mw.id].dawn) dawnWave(girl.mw, f); if (WEAPONS[girl.mw.id].kw) kingWave(girl.mw, f); } }
  if (!girl.hitList || (!girl.swNew && (!(girl.atk > 0) || girl.atk <= Math.min(.03, (girl.atkMax || .1) * .3)))) return; girl.swNew = 0; // 振り始めの一度は、画面が遅くても必ず当たりを見る
  const w = girl.mw || wOf('melee'), f = fx(w), [dx, dy] = DV[girl.dir];
  const cx = girl.x, cy = girl.y - 16, R = meleeR(w, f), back = meleeBack(w, f);
  for (const n of enemies) {
    if (girl.hitList.has(n)) continue; const h = enemyHitbox(n), ex = h.x - cx, ey = h.y - cy, d = Math.hypot(ex, ey) || 1;
    if (d - h.r <= R && (d - h.r < 8 || inSwing((ex * dx + ey * dy) / d, back, d, h.r))) { girl.hitList.add(n); meleeHit(n, h, w); }
  }
  for (let ty = (cy - R) / TS | 0; ty <= (cy + R + 16) / TS; ty++) for (let tx = (cx - R) / TS | 0; tx <= (cx + R) / TS; tx++) {
    const k = 'p' + tx + ',' + ty; if (!'ock'.includes(at(tx, ty)) || girl.hitList.has(k)) continue;
    const px = Math.max(tx * TS, Math.min(cx, tx * TS + TS)), py = Math.max(ty * TS - 16, Math.min(cy, ty * TS + 16)), ex = px - cx, ey = py - cy, d = Math.hypot(ex, ey) || 1;
    if (d <= R && ((ex * dx + ey * dy) / d >= back || d < 10)) { girl.hitList.add(k); hitProp(tx, ty, 2); }
  }
}
const heldW = id => typeof WA !== 'undefined' && id !== 'wrench' && typeof held28 !== 'undefined' ? held28(WA.D[WEAPONS[id].g] ? WEAPONS[id].g : WEAPONS[id].b, WEAPONS[id].tier) : wIcon(id); // 手に持つ絵：段の点と星のない姿
function drawSwing() {
  const w = girl.mw || wOf('melee'); if (!w) return; const f = fx(w), [dx, dy] = DV[girl.dir];
  const k = 1 - girl.atk / girl.atkMax, base = Math.atan2(dy, dx), sweep = Math.min(3.1, Math.acos(Math.max(-1, Math.min(1, meleeBack(w, f)))) + .02), a = base - sweep + k * sweep * 2;
  const cx = girl.x, cy = girl.y - 16, R = meleeR(w, f);
  const col = WEAPONS[w.id].shade ? [200, 110, 255] : f.dawn ? [255, 226, 122] : f.shock ? [255, 240, 120] : f.ice ? [168, 232, 255] : f.fire ? [255, 150, 80] : WEAPONS[w.id].tier >= 4 ? [255, 220, 140] : [230, 236, 250];
  // 上位の種類は振った跡も凝る：戦斧は火の粉、大剣は小さな稲妻、短剣は影の尾
  { const W0 = WEAPONS[w.id]; if (W0.g === 'flameaxe' && Math.random() < .7) parts.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, vx: (Math.random() - .5) * 40, vy: -40 - Math.random() * 40, life: .45, col: Math.random() < .5 ? '#ffd166' : '#ff6a3d', g: 0 });
    if (W0.g === 'thunderblade' && Math.random() < .5) { const ex = cx + Math.cos(a) * R, ey = cy + Math.sin(a) * R; zaps.push({ x0: ex, y0: ey, x1: ex + (Math.random() - .5) * 24, y1: ey + (Math.random() - .5) * 24, t: .05 }); }
    if (W0.g === 'shadowdagger') for (let q = 1; q <= 3; q++) { g.fillStyle = `rgba(90,30,120,${.25 / q})`; g.beginPath(); g.arc(cx + Math.cos(a - q * .25) * R * .8, cy + Math.sin(a - q * .25) * R * .8, 6, 0, 7); g.fill(); } }
  for (let q = 0; q < 3; q++) { g.strokeStyle = `rgba(${col},${(.8 - q * .22) * (1 - k * .5)})`; g.lineWidth = 3 + q * 3; g.beginPath(); g.arc(cx, cy, R - 4 - q * 3, base - sweep, a); g.stroke(); }
  const WW = WEAPONS[w.id];
  { const gr = g.createRadialGradient(cx, cy, 6, cx, cy, R); gr.addColorStop(0, `rgba(${col},${.1 * (1 - k * .5)})`); gr.addColorStop(1, `rgba(${col},${.3 * (1 - k * .5)})`); g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R - 2, base - sweep, a); g.closePath(); g.fill(); } // 振った範囲：手元から先まで当たることが見えるように塗る
  if (WW.lash) { // 鞭・モーニングスター：腕から先へ伸びる紐（鎖）と先端
    const tx = cx + Math.cos(a) * (R - 4), ty = cy + Math.sin(a) * (R - 4), mx = cx + Math.cos(a - .35) * R * .55, my = cy + Math.sin(a - .35) * R * .55;
    for (let q = 3; q > 0; q--) { const b = a - q * .2; if (b < base - sweep) continue; g.strokeStyle = `rgba(${col},${.34 - q * .08})`; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(b - .35) * R * .55, cy + Math.sin(b - .35) * R * .55, cx + Math.cos(b) * (R - 4), cy + Math.sin(b) * (R - 4)); g.stroke(); } // 紐の残像
    g.strokeStyle = WB(WW) === 'whip' ? '#8a5a32' : '#a0a8b8'; g.lineWidth = 2; if (WB(WW) !== 'whip') g.setLineDash([3, 2]);
    g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(mx, my, tx, ty); g.stroke(); g.setLineDash([]);
    if (WB(WW) === 'mstar') { g.fillStyle = WW.tier >= 4 ? '#c8a050' : '#5a6070'; g.beginPath(); for (let q = 0; q < 16; q++) { const b = q * Math.PI / 8 + time * 9, rr = q % 2 ? 5 : 9; g.lineTo(tx + Math.cos(b) * rr, ty + Math.sin(b) * rr); } g.closePath(); g.fill(); g.fillStyle = '#d8e0ee'; g.fillRect(tx - 2, ty - 3, 3, 3); }
    else { g.fillStyle = '#ffe29a'; g.fillRect(tx - 1, ty - 1, 3, 3); }
    return;
  }
  g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 4); const sc = Math.max(1, Math.min(2.6, R / 20));
  if (w.id === 'wrench') { g.rotate(-Math.PI / 4); g.drawImage(IMG.wrench, R - 20, -3); } else { g.scale(sc, sc); g.drawImage(heldW(w.id), -3, -13, 16, 16); }
  g.restore();
}
meleeHit = function (n, h, w) {
  w = w || wOf('melee'); const f = fx(w), WW = WEAPONS[w.id], heavy = ['sword', 'spear', 'axe', 'hammer', 'mstar'].includes(WB(WW)), dmg = wDmg(w) * (girl.swMul || 1);
  damage(n, dmg, girl.x, girl.y, heavy ? 'heavy' : 'melee');
  if (heavy) { for (let k = 0; k < 8; k++) sparks(h.x, h.y, '#e8eef8', 1); shake = Math.max(shake, 2); }
  if (WW.quake && !girl.quaked) { girl.quaked = true; setTimeout(() => girl.quaked = false, 0); explodeAt(h.x, h.y + 10, WW.quake, dmg * .5, { quiet: true }); shake = Math.max(shake, 5); SFX.slam && SFX.slam(); }
  if (f.blast) explodeAt(h.x, h.y + 10, 24 + 8 * Math.min(8, f.blast), dmg * (.3 + .1 * f.blast), { quiet: true });
  if (f.fire) for (let k = 0; k < 1 + f.fire; k++) flame(h.x + (Math.random() - .5) * 24, h.y + 10 + (Math.random() - .5) * 16, f.fire);
  onHit(n, h, f, dmg);
  if (f.split && !girl.splitDone) { girl.splitDone = true; setTimeout(() => girl.splitDone = false, 0); const [dx, dy] = DV[girl.dir]; splitShot({ x: h.x, y: h.y, vx: dx * 300, vy: dy * 300, dmg, f, split: f.split }, n); }
};

// ================= 遠距離（右手 X・左手 C） =================
const volleys = []; let VOLN = 1; // VOLN：今の一撃が何回の連射に分かれているか
function fireHand(slot) {
  if (mode !== 'play') return; const w = wOf(slot), cdk = slot === 'right' ? 'cdR' : 'cdL';
  if (!w) { SFX.clank(); return; } if (girl[cdk] > 0) return;
  const W = WEAPONS[w.id], f = fx(w);
  if (!f.inf) { if (w.left > 0) w.left--; else if (pay(W.cost)) w.left = (W.per || 1) - 1; else { SFX.clank(); girl[cdk] = .3; S.noAmmo = { slot, t: .6 }; return; } }
  girl[cdk] = W.cd; girl.idleT = 0;
  const dir = girl.dir, wV = Math.max(1, Math.round(f.vol)), nV = W.g === 'moon' || W.tur ? 1 : Math.min(wV, 10), vk = wV / nV, gap = Math.min(.09, W.cd * .9 / nV); for (let k = 0; k < nV; k++) volleys.push({ t: k * gap, w, dir, mul: vk, nV }); // 連射：10回を超える分は1回の威力に。どの回も同じ威力（合計は倍率どおり）
}
shoot = () => fireHand('right');
throwBomb = () => fireHand('left');
function aimDir(dir, lead = 1) { // lead：弾が届くまでの敵の動きを先読みする（一瞬で届くレーザーは 0）
  let [dx, dy] = DV[dir || girl.dir], best = null, bd = 1e9;
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n), ex = h.x - girl.x, ey = h.y - (girl.y - 18), d = Math.hypot(ex, ey); if (d > 320) continue; if ((ex * dx + ey * dy) / d > .82 && d < bd) { bd = d; const lt = lead ? d / 300 : 0, lx = ex + (n.evx || 0) * lt, ly = ey + (n.evy || 0) * lt, ld = Math.hypot(lx, ly) || 1; best = [lx / ld, ly / ld]; } }
  return best || [dx, dy];
}
function mkShot(kind, x, y, vx, vy, dmg, f, o = {}) {
  return Object.assign({ kind, x, y, vx, vy, life: 1.2, hits: new Set(), dmg, pierce: f.ghost >= 2 ? 2 : 0, ghost: f.ghost > 0, blast: f.blast, fire: f.fire, shock: f.shock, ice: f.ice, homing: f.homing, poison: f.poison, split: f.split, fd: 0, f }, o);
}
let BUNDLE = 1; // まとめた本数（見た目を太く・重ねて描くため）
function emit(w, dir, mul = 1) {
  const W = WEAPONS[w.id], f = fx(w), [dx, dy] = aimDir(dir, WB(W) !== 'laser'), ox = girl.x + dx * 10, oy = girl.y - 18 + dy * 6, dmg0 = wDmg(w) * mul;
  // 扇（fan）× 平行（para）。倍率（＝強さ）に上限はない。ただし実際に出す本数には上限を置いて処理を軽くし、
  // 減らした本数の分だけ1本の威力を上げる（合計の強さは倍率どおり）。減らすときも、全体の広がりと左右対称は変えない
  const wF = Math.max(1, Math.round(f.fan)), wP = Math.max(1, Math.round(f.para * (W.twin || 1))), B0 = WB(W);
  const capT = Math.min(B0 === 'laser' ? 12 : B0 === 'bomb' || B0 === 'bombgun' ? 8 : B0 === 'flamer' ? 12 : B0 === 'blunder' ? 9 : 24, Math.max(9, 90 / VOLN | 0)); // 連射が多いときは一回の本数を減らす（減らした分は1本の威力に）
  let nF = Math.min(wF, 9), nP = Math.min(wP, 6); while (nF * nP > capT) { if (nP > 1 && nP >= nF) nP--; else nF--; }
  // 左右対称：本数を減らしても、元の弾を等分した、それぞれの真ん中に置く（外側の弾に威力が偏らないように）
  const stepW = wF > 4 ? Math.min(.16, 2.6 / (wF - 1)) : .22, span = (wF - 1) * stepW, step = nF > 1 ? (span + stepW) / nF : 0, spanP = Math.min(54, (wP - 1) * 7) /* 広がりすぎて的から外れないように */, stepP = nP > 1 ? spanP * wP / (wP - 1) / nP : 0;
  const bundle = (wF / nF) * (wP / nP), dmgC = dmg0 * bundle; BUNDLE = bundle; const BT = B0 === 'bomb' ? bombTarget(...DV[dir || girl.dir], f.ghost > 0) : null;
  for (let i = 0; i < nF; i++) {
    const a = (i - (nF - 1) / 2) * step, c = Math.cos(a), s = Math.sin(a), ux = dx * c - dy * s, uy = dx * s + dy * c, px = -uy, py = ux, dmg = dmgC;
    for (let j = 0; j < nP; j++) {
      const off = (j - (nP - 1) / 2) * stepP, sx = ox + px * off, sy = oy + py * off;
      if (WB(W) === 'crossbow' || WB(W) === 'twinbow') bolts.push(mkShot('bolt', sx, sy, ux * 300, uy * 300, dmg, f));
      else if (WB(W) === 'flamer') for (let k = 0; k < 2; k++) { const b = (Math.random() - .5) * .34, sp = 220 + Math.random() * 50, c2 = Math.cos(b), s2 = Math.sin(b); bolts.push(mkShot('jet', sx, sy, (ux * c2 - uy * s2) * sp, (ux * s2 + uy * c2) * sp, dmg, f, { life: .38, pierce: 99 })); }
      else if (WB(W) === 'bombgun') bolts.push(mkShot('shell', sx, sy, ux * 270, uy * 270, dmg, f, { life: .85, R: W.R + 10 * Math.min(8, f.blast) }));
      else if (WB(W) === 'blunder') { const np = Math.max(2, Math.min(W.pellets, Math.floor(40 / (nF * nP)))), pd = dmg * W.pellets / np; /* 粒を減らした分は1粒の威力に */ for (let k = 0; k < np; k++) { const b = (Math.random() - .5) * .62, sp = 300 + Math.random() * 60, c2 = Math.cos(b), s2 = Math.sin(b); bolts.push(mkShot('pellet', sx, sy, (ux * c2 - uy * s2) * sp, (ux * s2 + uy * c2) * sp, pd, f, { life: .42 })); } /* 粒を減らした分も威力に上乗せ */ }
      else if (WB(W) === 'beam') bolts.push(mkShot('orb', sx, sy, ux * 380, uy * 380, dmg, f, { life: 1, pierce: W.pierce + (f.ghost >= 2 ? 2 : 0) }));
      else if (WB(W) === 'laser') laserShot(sx, sy, ux, uy, dmg, f);
      else if (WB(W) === 'bomb') lobBomb(ux, uy, dmg, f, W.R, off, a, BT);
    }
  }
  BUNDLE = 1;
  if (WB(W) === 'flamer') { noise(.1, .025, 700); }
  else if (WB(W) === 'bombgun') { shake = Math.max(shake, 2); tone(160, 90, .15, 'square', .05); }
  else if (WB(W) === 'blunder') { shake = Math.max(shake, 3); SFX.boom(); } else if (WB(W) === 'laser') tone(1800, 300, .25, 'sawtooth', .05); else if (WB(W) === 'beam') tone(900, 1400, .12, 'triangle', .05); else if (W.g === 'bomb') SFX.swing(); else SFX.bolt();
  for (let k = 0; k < 5; k++) sparks(ox + dx * 6, oy + dy * 6, WB(W) === 'beam' ? '#7fe6ff' : WB(W) === 'laser' ? '#ff6a6a' : '#ffe29a', 1);
}
const beams = [];
function laserShot(x, y, ux, uy, dmg, f) {
  const ghost = f.ghost > 0; let L = 0;
  for (; L < 380; L += 4) if (!ghost && solidAt((x + ux * L) / TS | 0, (y + uy * L + 14) / TS | 0) && !(HOOK.shotThru && HOOK.shotThru(at((x + ux * L) / TS | 0, (y + uy * L + 14) / TS | 0)))) break;
  const x1 = x + ux * L, y1 = y + uy * L; beams.push({ x0: x, y0: y, x1, y1, t: 0, col: f.dawn ? '255,226,122' : f.ice ? '168,232,255' : f.shock ? '255,240,120' : '255,80,80' });
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n), t = Math.max(0, Math.min(L, (h.x - x) * ux + (h.y - y) * uy)); if (Math.hypot(x + ux * t - h.x, y + uy * t - h.y) < h.r + 5) { KBK = gunKB(f); damage(n, dmg, x, y, 'laser'); KBK = 1; onHit(n, h, f, dmg); if (f.fire) fireLand(h.x, Math.max(h.y + 12, Math.min(h.y + 34, n.y - 8)), f.fire, dmg); } }
  if (f.fire) fireLand(x1 - ux * 6, y1 + 12 - uy * 6, f.fire, dmg);
  if (f.blast) explodeAt(x1, y1 + 12, 26 + 8 * Math.min(8, f.blast), dmg * (.3 + .1 * f.blast), { kb: gunKB(f) });
  if (!ghost) { const tx = x1 / TS | 0, ty = (y1 + 14) / TS | 0; if ('ock'.includes(at(tx, ty))) hitProp(tx, ty); }
}
// 爆弾の狙い：届く範囲（約6マス）で、向いている側にいる一番近い敵。くっついている敵も狙う
function bombTarget(dx, dy, ghost, skip) {
  let best = null, bd = 1e9; const see = n => { if (ghost) return true; const L = Math.hypot(n.x - girl.x, n.y - girl.y); for (let q = 6; q < L - 6; q += 6) if (blocksSight((girl.x + (n.x - girl.x) * q / L) / TS | 0, (girl.y - 4 + (n.y - girl.y) * q / L) / TS | 0)) return false; return true; };
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep' || n === skip) continue; const h = enemyHitbox(n); if (h.x < -999) continue; const ex = n.x - girl.x, ey = n.y - girl.y, d = Math.hypot(ex, ey), e = Math.max(0, d - h.r * .6); if (e < 190 && e < bd && (d < 34 || (ex * dx + ey * dy) / d > .5) && see(n)) { bd = e; best = n; } }
  return best;
}
// T：狙った敵。個数が増えても、全部その敵のまわりに落とす（扇の外側は、同じ距離で少しずつ横へ。その先に別の敵がいればそちらへ）
function lobBomb(ux, uy, dmg, f, R0, off, a, T) {
  const ghost = f.ghost > 0, R = (R0 || 40) + 10 * Math.min(8, f.blast); let tx, ty, hit = null;
  if (T) {
    const lead = n => [n.x + Math.max(-40, Math.min(40, (n.evx || 0) * .5)), n.y + Math.max(-40, Math.min(40, (n.evy || 0) * .5))]; hit = a ? null : T; [tx, ty] = lead(T);
    if (a) { const ex = tx - girl.x, ey = ty - girl.y, c = Math.cos(a), s = Math.sin(a); tx = girl.x + ex * c - ey * s; ty = girl.y + ex * s + ey * c; for (const n of enemies) if (n !== T && n.hp > 0 && n.st !== 'sleep' && Math.hypot(n.x - tx, n.y - ty) < 60) { hit = n; [tx, ty] = lead(n); break; } }
    const o = Math.max(-R * .55, Math.min(R * .55, off * 3)); tx -= uy * o; ty += ux * o;
  } else { tx = girl.x + ux * 112 - uy * off * 3; ty = girl.y + uy * 112 + ux * off * 3; }
  // 途中の壁で止まる（敵を狙うときは、水や穴の上は越える）
  const stop = hit ? blocksSight : solidAt; if (!ghost) { const L = Math.hypot(tx - girl.x, ty - girl.y) || 1; let s = 0; for (; s < L; s += 6) if (stop((girl.x + (tx - girl.x) * s / L) / TS | 0, (girl.y - (hit ? 4 : 0) + (ty - girl.y) * s / L) / TS | 0)) break; if (s < L) { tx = girl.x + (tx - girl.x) * Math.max(0, s - 10) / L; ty = girl.y + (ty - girl.y) * Math.max(0, s - 10) / L; } }
  bombs.push({ sx: girl.x, sy: girl.y, tx, ty, x: girl.x, y: girl.y, h: 20, t: 0, landed: false, R, dmg, f });
}
updateBombs = function (dt) {
  for (let i = bombs.length - 1; i >= 0; i--) {
    const b = bombs[i]; b.t += dt;
    if (!b.landed) { const k = Math.min(1, b.t / .55); b.x = b.sx + (b.tx - b.sx) * k; b.y = b.sy + (b.ty - b.sy) * k; b.h = 20 + Math.sin(k * Math.PI) * 46 - 20 * k; if (k >= 1) { b.landed = true; b.t = 0; b.h = 0; SFX.thunk(); } }
    else if (b.t > .35 || (b.t > .05 && enemies.some(n => { if (n.hp <= 0 || n.st === 'sleep') return false; const h = enemyHitbox(n); return Math.hypot(n.x - b.x, (n.y - b.y) / .8) < (b.R || 40) * .6 + h.r * .5; }))) { // 落ちた所に敵がいれば、逃げられる前にすぐ爆発
      explodeAt(b.x, b.y, b.R || 40, b.dmg || 6, { f: b.f });
      fireBlast(b.x, b.y, b.R || 40, b.dmg || 6, b.f);
      bombs.splice(i, 1);
    }
  }
};
// 炎のカード：爆発のあとに爆風（炎の輪）が広がり、床がしばらく燃える。爆弾・爆弾銃・ロケット砲で共通
function fireBlast(x, y, R, dmg, f) {
  if (!f || !f.fire) return; const N = 4 + Math.min(8, f.fire) * 2, rx = Math.max(26, R * .5);
  for (let k = 0; k < N; k++) { const a = k / N * 6.28; flame(x + Math.cos(a) * rx, y + Math.sin(a) * rx * .62, f.fire, Math.max(f.fire * (1 + .6 * (STAGE - 1)), dmg * .01)); }
  fireRing2(x, y - 6, R * 1.15, '#ff8a3d', '#ffd166');
}
// 爆弾銃・ロケット砲の弾がはじける
let shellT = -9; // 続けざまの爆発では、画面が一瞬止まる演出・音・揺れを0.2秒に1回だけにする（連射すると止まってばかりになるのを防ぐ）
function shellBoom(b, x, y) { const q = time >= shellT && time - shellT < .2, hs = hitStop; if (!q) shellT = time; explodeAt(x, y, b.R, b.dmg, { f: b.f, quiet: q }); if (q) hitStop = hs; fireBlast(x, y, b.R, b.dmg, b.f); }
let boomT = -9; // 爆発の一瞬の止めも、続けては起こさない
function explodeAt(x, y, Rr, dmg, o = {}) {
  if (!o.quiet) { SFX.boom(); shake = Math.max(shake, 6); if (!(time >= boomT && time - boomT < .45)) { hitStop = .03; boomT = time; } }
  rings.push({ x, y, r: Rr, t: 0, dur: .35, wave: true });
  for (let k = 0; k < Rr * .7; k++) sparks(x, y - 6, k % 3 ? '#ffb060' : '#fff0c0', 1);
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n); if (Math.hypot(h.x - x, (h.y - y + 10) * .8) < Rr + h.r * .6) { KBK = o.f ? gunKB(o.f) : o.kb || 1; damage(n, dmg, x, y, 'bomb'); KBK = 1; if (o.f) onHit(n, h, o.f, dmg); } }
  for (let ty = (y - Rr) / TS | 0; ty <= (y + Rr) / TS; ty++) for (let tx = (x - Rr) / TS | 0; tx <= (x + Rr) / TS; tx++) if ('ock'.includes(at(tx, ty)) && Math.hypot(tx * TS + 16 - x, ty * TS + 16 - y) < Rr + 12) { hitProp(tx, ty); if ('ock'.includes(at(tx, ty))) hitProp(tx, ty); }
  if (HOOK.explode) HOOK.explode(x, y, Rr);
  if (window.secretExplode) secretExplode(x, y, Rr);
}
explode = (x, y) => explodeAt(x, y, 40, 6);
const flames = [];
function flame(x, y, lv = 1, dm = 0) { if (flames.length > 70) flames.shift(); flames.push({ x, y, t: 0, life: 1.6 + .4 * Math.min(8, lv), tick: .1, dmg: dm || lv * (1 + .6 * (STAGE - 1)), r: 12 + 2 * Math.min(8, lv) }); }
// 飛び道具の炎：着弾した所から外へ広がる。Lv が高いほど広く、数も多い。
// 同じ所に続けて当たったときは、新しく置かずに燃え直す（連射しても重くならず、炎の傷だけが何重にもならない）
const landed = [];
function fireLand(x, y, lv, dmg = 0) {
  while (landed.length && !(time - landed[0].t < 1.2 && time >= landed[0].t)) landed.shift();
  const L = Math.min(8, lv), dm = Math.max(lv * (1 + .6 * (STAGE - 1)), dmg * .01), R = 16 + 5 * L, q = landed.find(e => Math.hypot(e.x - x, (e.y - y) * 1.4) < R * .6);
  if (q) { for (const f of q.F) { f.t = Math.min(f.t, .3); f.dmg = Math.max(f.dmg, dm); } return; }
  const N = 3 + Math.min(6, L), F = []; const put = (ax, ay) => { flame(x, y, lv, dm); const f = flames[flames.length - 1]; f.ox = x; f.oy = y; f.ax = ax; f.ay = ay; F.push(f); };
  put(0, 0); const a0 = Math.random() * 6.28; for (let k = 0; k < N; k++) { const a = a0 + k / N * 6.283; put(Math.cos(a) * R, Math.sin(a) * R * .62); }
  landed.push({ x, y, t: time, F }); if (landed.length > 14) landed.shift(); fireRing2(x, y - 4, R * 1.1, '#ff8a3d', '#ffd166'); }

updateBolts = function (dt) {
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    if (!b.kind) { bolts.splice(i, 1); continue; }
    if (b.homing) { // 追尾：近い敵へ向きを曲げる
      let best = null, bd = 230; for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep' || b.hits.has(n)) continue; const h = enemyHitbox(n), d = Math.hypot(h.x - b.x, h.y - b.y); if (d < bd) { bd = d; best = h; } }
      if (best) { const sp = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vy, b.vx), ta = Math.atan2(best.y - b.y, best.x - b.x); let da = ta - a; da = Math.atan2(Math.sin(da), Math.cos(da)); const na = a + Math.max(-1, Math.min(1, da)) * (3 + 2 * b.homing) * dt; b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp; }
    }
    if (b.fire && b.kind !== 'jet') { b.fd += Math.hypot(b.vx, b.vy) * dt; if (b.fd > 14) { b.fd = 0; if (parts.length < 260) parts.push({ x: b.x, y: b.y, vx: 0, vy: -14, life: .22, col: Math.random() < .5 ? '#ff8a3d' : '#ffd166', g: 0 }); } } // 飛んでいる間は火の粉だけ。炎は着弾した所に広がる
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    let gone = false;
    for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep' || b.hits.has(n)) continue; const h = enemyHitbox(n);
      // 爆弾銃・ロケット砲：直撃しなくても、敵のすぐ脇を通りすぎるところで爆発する
      if (b.kind === 'shell' && (h.x - b.x) * b.vx + (h.y - b.y) * b.vy <= 0 && Math.hypot(h.x - b.x, h.y - b.y) < h.r + b.R * .55) { shellBoom(b, b.x, b.y + 12); gone = true; break; }
      if (Math.hypot(h.x - b.x, h.y - b.y) < h.r + (b.kind === 'slash' ? 15 : b.kind === 'orb' ? 6 : 3)) { /* 斬撃は見た目の弧と同じ幅で当たる */
      if (b.kind === 'shell') { shellBoom(b, b.x, b.y + 12); gone = true; break; }
      b.hits.add(n); KBK = b.kind === 'slash' ? 1 : gunKB(b.f); damage(n, b.dmg, b.x - b.vx * .05, b.y - b.vy * .05, b.kind === 'slash' ? 'melee' : b.kind === 'jet' ? 'fire' : 'bolt'); KBK = 1; onHit(n, h, b.f || {}, b.dmg); if (b.fire) fireLand(h.x, Math.max(h.y + 12, Math.min(h.y + 34, n.y - 8)), b.fire, b.dmg);
      if (b.split && !b.frag) splitShot(b, n);
      if (b.ball) for (const m of enemies) { if (m === n || m.hp <= 0 || m.st === 'sleep') continue; const q = enemyHitbox(m); if (Math.hypot(q.x - b.x, q.y - b.y) < 36 + q.r) damage(m, b.dmg * .4, b.x, b.y, 'bolt'); } // 鉄の弾：破片が、まわりの敵にも4割
      if (b.blast) explodeAt(b.x, b.y + 12, 24 + 8 * Math.min(8, b.blast), b.dmg * (.3 + .1 * b.blast), { quiet: b.kind === 'pellet', kb: b.kind === 'slash' ? 1 : gunKB(b.f) });
      if (b.pierce > 0) b.pierce--; else { gone = true; break; }
    } }
    const onFoe = gone;
    if (!gone && !b.ghost && solidAt(b.x / TS | 0, (b.y + 14) / TS | 0) && !(HOOK.shotThru && HOOK.shotThru(at(b.x / TS | 0, (b.y + 14) / TS | 0)))) {
      gone = true; if (b.kind === 'shell') shellBoom(b, b.x - b.vx * .03, b.y + 12 - b.vy * .03); else if (b.kind !== 'pellet' && b.kind !== 'jet') SFX.thunk();
      const tx = b.x / TS | 0, ty = (b.y + 14) / TS | 0; if ('ock'.includes(at(tx, ty))) hitProp(tx, ty, b.kind === 'slash' ? 2 : 1);
      if (b.blast) explodeAt(b.x - b.vx * .03, b.y + 12 - b.vy * .03, 24 + 8 * Math.min(8, b.blast), b.dmg * (.3 + .1 * b.blast), { quiet: b.kind === 'pellet', kb: b.kind === 'slash' ? 1 : gunKB(b.f) });
    }
    if (b.life <= 0 || b.x < 0 || b.y < 0 || b.x > MW * TS || b.y > MH * TS) { if (!gone && b.kind === 'shell') shellBoom(b, b.x, b.y + 12); gone = true; }
    if (gone && !onFoe && b.fire && b.kind !== 'shell') fireLand(b.x - b.vx * .04, b.y + 12 - b.vy * .04, b.fire, b.dmg); // 壁に当たった所、届く先で落ちた所
    if (gone) bolts.splice(i, 1);
  }
  for (let i = shocks.length - 1; i >= 0; i--) { shocks[i].t += dt; if (shocks[i].t > .25) shocks.splice(i, 1); }
  for (let i = zaps.length - 1; i >= 0; i--) { zaps[i].t += dt; if (zaps[i].t > .15) zaps.splice(i, 1); }
};
function drawShots() {
  for (const b of bolts) {
    const tint = b.f && b.f.dawn ? '#ffe27a' : b.ice ? '#a8e8ff' : b.shock ? '#fff06a' : b.fire ? '#ff9a4d' : null;
    if (b.ball) { const c = tint || '#6a6a7c'; g.fillStyle = '#14141c'; g.beginPath(); g.arc(b.x, b.y, 4.6, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(b.x, b.y, 3.6, 0, 7); g.fill(); g.fillStyle = '#d8dcea'; g.fillRect(b.x - 2, b.y - 2.4, 2, 2); }
    else if (b.kind === 'bolt') { g.strokeStyle = tint || '#c8a070'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .025, b.y - b.vy * .025); g.stroke(); g.fillStyle = b.ghost ? '#d8c0ff' : '#e8eef8'; g.fillRect(b.x - 1, b.y - 1, 2, 2); }
    else if (b.kind === 'jet') { const age = .38 - b.life, rr = 3 + age * 16; g.fillStyle = tint ? tint : age < .12 ? 'rgba(255,240,170,.9)' : `rgba(255,${150 - age * 200 | 0},60,${Math.max(0, .85 - age * 1.8)})`; g.beginPath(); g.arc(b.x, b.y, rr, 0, 7); g.fill(); }
    else if (b.kind === 'shell') { g.fillStyle = '#1a1a22'; g.beginPath(); g.arc(b.x, b.y, 5, 0, 7); g.fill(); g.fillStyle = '#4a4a58'; g.fillRect(b.x - 2, b.y - 3, 2, 2); g.fillStyle = (time * 20 | 0) % 2 ? '#ffd166' : '#ff6a3d'; g.fillRect(b.x - b.vx * .02 - 1, b.y - b.vy * .02 - 1, 3, 3); }
    else if (b.kind === 'pellet') { g.fillStyle = tint || '#ffe29a'; g.fillRect(b.x - 1.5, b.y - 1.5, 3, 3); }
    else if (b.kind === 'orb') { g.fillStyle = 'rgba(127,230,255,.35)'; g.beginPath(); g.arc(b.x - b.vx * .02, b.y - b.vy * .02, 4, 0, 7); g.fill(); g.fillStyle = tint || '#7fe6ff'; g.beginPath(); g.arc(b.x, b.y, 4, 0, 7); g.fill(); g.fillStyle = '#e8fbff'; g.fillRect(b.x - 1, b.y - 1, 2, 2); }
    else if (b.kind === 'shard') { g.fillStyle = tint || '#ffb0e0'; g.beginPath(); g.moveTo(b.x + b.vx * .012, b.y + b.vy * .012); g.lineTo(b.x - b.vy * .008, b.y + b.vx * .008); g.lineTo(b.x + b.vy * .008, b.y - b.vx * .008); g.closePath(); g.fill(); }
    else if (b.kind === 'slash' && b.shade) { const a = Math.atan2(b.vy, b.vx), al = Math.min(1, b.life * 4); for (let q = 0; q < 3; q++) { g.strokeStyle = q ? `rgba(90,30,120,${al * .6})` : `rgba(230,120,255,${al})`; g.lineWidth = 4 - q; g.beginPath(); g.arc(b.x - Math.cos(a) * (10 + q * 5), b.y - Math.sin(a) * (10 + q * 5), 12, a - 1.1, a + 1.1); g.stroke(); } }
    else if (b.kind === 'slash') { const a = Math.atan2(b.vy, b.vx); g.strokeStyle = b.homing ? `rgba(255,154,216,${Math.min(1, b.life * 4)})` : `rgba(216,200,255,${Math.min(1, b.life * 4)})`; g.lineWidth = 3; g.beginPath(); g.arc(b.x - Math.cos(a) * 10, b.y - Math.sin(a) * 10, 12, a - 1.1, a + 1.1); g.stroke(); }
  }
}

// ================= 敵の鈍り・凍結 =================
const _updateEnemy = updateEnemy;
// 雑魚は、少女が遠く（約11マス）へ離れてしばらくすると見失い、元の場所へ帰る。ボス・中ボスはどこまでも追う
const LEASH = 360, LEASH_BACK = 220;
function leash(n, dt) {
  if (n.hp <= 0 || isBig(n) || n.minion || n.unique || n.st === 'sleep') return false;
  if (n.hx === undefined) { n.hx = n.x; n.hy = n.y; } if (n.st0 === undefined) n.st0 = n.st;
  const d = Math.hypot(girl.x - n.x, girl.y - n.y);
  if (n.home) {
    if (d < LEASH_BACK) { n.home = false; n.lostT = 0; return false; }
    const ex = n.hx - n.x, ey = n.hy - n.y, e = Math.hypot(ex, ey);
    if (Math.abs(n.x - girl.x) > VW * .75 || Math.abs(n.y - girl.y) > VH * .75 || e < 6) { n.x = n.hx; n.y = n.hy; n.home = false; n.lostT = 0; return true; } // 見えない所では、すぐ持ち場に戻る
    move(n, ex / e * 70 * dt, ey / e * 70 * dt, 6); n.t = (n.t || 0) + dt; n.flash = Math.max(0, (n.flash || 0) - dt); return true;
  }
  if (d > LEASH) { n.lostT = (n.lostT || 0) + dt; if (n.lostT > 1.5) { n.home = true; n.st = n.st0; n.vx = n.vy = 0; n.cd = 1; return true; } } else n.lostT = 0;
  return false;
}
updateEnemy = function (n, dt) {
  ccCheck(n);
  if (n.psn > 0 && n.hp > 0 && !(girl.tsT > 0)) { n.psnT -= dt; n.psnK = (n.psnK || 0) + dt; if (n.psnK >= .5) { _damage(n, n.psn * n.psnK, n.x, n.y - 10, 'poison'); popAdd(n, n.psn * n.psnK, '#8ae04a'); n.psnK = 0; } if (n.psnT <= 0) n.psn = 0; if (Math.random() < .2) parts.push({ x: n.x + (Math.random() - .5) * 14, y: enemyHitbox(n).y + 6, vx: 0, vy: -14, life: .6, col: Math.random() < .5 ? 'rgba(138,224,74,.8)' : 'rgba(90,180,60,.7)', g: 0 }); }
  if (n.burn > 0 && n.hp > 0 && !(girl.tsT > 0)) { n.burnT = (n.burnT || 0) + dt; if (n.burnT >= .25) { const d = Math.min(n.burn, Math.max(n.burn * n.burnT / 2.5, 1)); n.burn -= d; _damage(n, d, n.x, n.y - 10, 'fire'); n.burnT = 0; if (n.burn < .5) n.burn = 0; } if (Math.random() < .3) parts.push({ x: n.x + (Math.random() - .5) * 16, y: enemyHitbox(n).y + (Math.random() - .5) * 10, vx: 0, vy: -30, life: .35, col: Math.random() < .5 ? '#ffd166' : '#ff8a3d', g: 0 }); }
  if (mode === 'play' && leash(n, dt)) return;
  if (n.frozen > 0) { n.frozen -= dt; n.flash = Math.max(0, n.flash - dt); return; }
  // 共鳴の縛り：雑魚は動けない。ボスと部品は半分の速さ
  if (n.bind > 0) { n.bind -= dt; if (!isBig(n) && !n.bossPart) { n.flash = Math.max(0, n.flash - dt); n.vx = n.vy = 0; return; } dt *= .5; }
  { const big = isBig(n), was = n.chill > 0; if (was) { n.chill -= dt; if (!(n.stun > 0)) dt *= n.web > 0 ? (big ? .6 : .36) : big ? .75 : .5; } if (n.web > 0) n.web -= dt; if (!was && n.dragT > time && !(n.stun > 0)) dt *= big ? .78 : .6; }
  // 混乱：雑魚はふらふら歩き回り、近くの仲間に当たる。大きな敵は動きがにぶる
  if (n.conf > 0) { n.conf -= dt;
    if (!isBig(n) && !(n.stun > 0)) { n.confA += (Math.random() - .5) * 6 * dt; if (move(n, Math.cos(n.confA) * 40 * dt, Math.sin(n.confA) * 40 * dt, 6)) n.confA += Math.PI; n.confT = (n.confT || 0) - dt;
      if (n.confT <= 0) { n.confT = .6; for (const m of enemies) if (m !== n && m.hp > 0 && m.st !== 'sleep' && Math.hypot(m.x - n.x, m.y - n.y) < 46) { damage(m, 3 * famPow(), n.x, n.y, 'melee'); break; } }
      n.t = (n.t || 0) + dt; n.flash = Math.max(0, (n.flash || 0) - dt); return; }
    if (isBig(n)) dt *= .55; }
  // 根：足をつかまれた雑魚は、その場から動けない（攻撃はしてくる）。糸の残りの3分の2のあいだ
  if (n.web > 0) { if (n.rootN) { n.rootN = 0; n.rootS = n.web / 3; } if (n.rootS > 0 && n.web > n.rootS && !isBig(n) && !n.bossPart) { const x = n.x, y = n.y; _updateEnemy(n, dt); if (Math.hypot(n.x - x, n.y - y) < 14) { n.x = x; n.y = y; } return; } } else n.rootS = 0;
  return _updateEnemy(n, dt);
};

// ================= 使い魔（Q） =================
// 威力は種類ごとに決まった値（FAMDEF の P）で、どの面でも同じ。強くするのは強化とカードだけ。値の表は familiar.js
const foeHard = st => (HPMUL[st] || 1) * (EHP[st] || 1);
const famPow = (t = S.eq.fam || 'bird') => ((FAMDEF[t] || {}).P || 1) * FAMX * (window.bondMul ? bondMul() : 1) * (window.curseOf ? 1 + .2 * curseOf(curFam()) : 1) * (window.blessPow ? blessPow() : 1);
const famPrc = t => ((FAMDEF[t] || {}).prc || 1) * (1 + .08 * famLv(t));
// 使い魔の強化（作業台）。系統ごとに伸びるものがちがう（FAMDEF の説明を参照）
const famLv = t => { if (FAMV && FAMV.t === t) return FAMV.lv; const c = curFam(); return c && c.t === t ? c.lv : S.inv.fams.reduce((m, f) => f.t === t ? Math.max(m, f.lv) : m, 0); }, famMul = t => 1 + ((FAMDEF[t] || {}).from ? .12 : .25) * famLv(t); // 第2章の使い魔は、武器と同じ1段12%
const famCat = t => (FAMDEF[t] || FAMDEF.bird).cat;
// 攻撃の間隔：攻撃系だけ強化で短くなる
const famSpd = t => famCat(t) === 'attack' ? 1 + (FAMDEF[t].from ? .03 : .06) * famLv(t) : 1;
const famFly = t => (FAMDEF[t] || FAMDEF.bird).spd * (1 + .03 * famLv(t));
// 糸と墨は、鈍る時間が1.5倍
const famShow = t => famDur(t) * (FAMDEF[t].eff === 'web' ? 1.5 : 1);
const famDur = t => (FAMDEF[t].dur || 0) * (1 + .08 * famLv(t));
// 防御：格（出会う面の早さ）ごとに、はじめの守り base と上限 max がちがう。強化40段で上限に届く。最高の90%は第3章の使い魔のために空けてある
const GUARD_LV = 40;
const famDef = t => { const D = FAMDEF[t]; return D && D.cat === 'guard' ? D.base + ((D.max || .6) - D.base) * Math.min(1, famLv(t) / GUARD_LV) : 0; };
window.famFlySpeed = () => famFly(S.eq.fam || 'bird');
const hpMulNow = () => famPow() * .75;
const famTargets = (x, y, R, one) => one ? [one] : enemies.filter(m => m.hp > 0 && m.st !== 'sleep' && (() => { const q = enemyHitbox(m); return Math.hypot(q.x - x, q.y - y) < R; })());
// 妨害：大きな敵（中ボス・ボス）には効く時間が短く、氷結は凍らずに鈍るだけ
const RING_T = 1.2, RING_K = .2;
function hinder(m, eff, dur) {
  if (!isBig(m)) { m.ccImm = 0; if (eff !== 'conf') m.vx = m.vy = 0; } // 体当たりの勢いで滑っていかないように、その場で止める
  if (!m._ccp) ccMark(m, famPrc(S.eq.fam || 'bird'));
  const big = isBig(m), d = big ? dur * .75 : dur, h = enemyHitbox(m); m.dragT = Math.max(m.dragT || 0, time + 1.5 + dur * (big ? .8 : 1)); // 余韻：止まったあとも、しばらく動きも攻撃も遅い（耐性で効かなかったときも、これだけは残る）
  if (eff === 'shock') { m.stun = Math.max(m.stun || 0, d); if (m.kind === 'war' || m.kind === 'boss') m.st = m.st === 'sleep' ? m.st : 'stun'; for (let k = 0; k < 6; k++) sparks(h.x, h.y, '#fff07a', 1); }
  // 鐘の響き：音なので、電気の効かない敵も気絶する。響いている間は受ける傷が増える（ringT。ボスにも同じ長さ）
  else if (eff === 'ring') { m._rg = 1; m.stun = Math.max(m.stun || 0, d); m.ringT = Math.max(m.ringT || 0, time + dur * RING_T); if (m.kind === 'war' || m.kind === 'boss') m.st = m.st === 'sleep' ? m.st : 'stun'; for (let k = 0; k < 6; k++) sparks(h.x, h.y, '#ffd890', 1); }
  else if (eff === 'web' || eff === 'root') { if (eff === 'root') m.rootN = 1; m.chill = Math.max(m.chill || 0, d * 1.5); m.web = Math.max(m.web || 0, d * 1.5); for (let k = 0; k < 8; k++) parts.push({ x: h.x + (Math.random() - .5) * 30, y: h.y + (Math.random() - .5) * 30, vx: 0, vy: 0, life: .8, col: 'rgba(240,240,255,.8)', g: 0 }); }
  else if (eff === 'conf') { m.conf = Math.max(m.conf || 0, d); m.confA = Math.random() * 6.28; }
  else if (eff === 'ice') { if (big) m.chill = Math.max(m.chill || 0, d * 2); else m.frozen = Math.max(m.frozen || 0, d); for (let k = 0; k < 8; k++) sparks(h.x, h.y, '#e8fbff', 1); }
}
function chainZap(x0, y0, first, N, dmg, R) {
  const hit = new Set(); let cur = first, px = x0, py = y0;
  for (let k = 0; k < N && cur; k++) { hit.add(cur); const h = enemyHitbox(cur); damage(cur, zapRoll(dmg * 1.25), px, py, 'shock'); if (window.onShockHit && k === 0) onShockHit(cur, h, dmg); ccMark(cur, famPrc(S.eq.fam || 'bird')); cur.stun = Math.max(cur.stun || 0, isBig(cur) ? .05 : .25);
    let lx = px, ly = py; for (let q = 1; q <= 6; q++) { const f = q / 6, nx = px + (h.x - px) * f + (q < 6 ? (Math.random() - .5) * 14 : 0), ny = py + (h.y - py) * f + (q < 6 ? (Math.random() - .5) * 14 : 0); parts.push({ x: nx, y: ny, vx: 0, vy: 0, life: .18, col: q % 2 ? '#fff07a' : '#e8fbff', g: 0 }); lx = nx; ly = ny; }
    px = h.x; py = h.y; let nb = null, bd = R; for (const m of enemies) { if (m.hp <= 0 || m.st === 'sleep' || hit.has(m)) continue; const q = enemyHitbox(m), d = Math.hypot(q.x - px, q.y - py); if (d < bd) { bd = d; nb = m; } } cur = nb; }
  tone(1800, 600, .15, 'square', .03);
}
function iceBurst(x, y, R, dmg) {
  rings.push({ x, y: y + 10, r: R, t: 0, dur: .3, wave: true }); for (let k = 0; k < 14; k++) { const a = Math.random() * 6.28; parts.push({ x, y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, life: .4, col: k % 2 ? '#e8fbff' : '#9fd8ec', g: 0 }); }
  for (const m of famTargets(x, y, R)) { damage(m, dmg, x, y, 'ice'); m.chill = Math.max(m.chill || 0, 3); m.frost = (m.frost || 0) + 2; ccMark(m, famPrc(S.eq.fam || 'bird')); if (!isBig(m) && m.frost >= 4) { m.frozen = 1.2; m.frost = 0; } }
  tone(2600, 1400, .25, 'triangle', .04);
}
function famHit(n) {
  const t = S.eq.fam || 'bird', D = FAMDEF[t] || FAMDEF.bird, big = isBig(n), P = famPow() * famMul(t), h = enemyHitbox(n);
  bird.cd = FAM_CD[t] / famSpd(t);
  if (D.cat === 'hinder') {
    if (t === 'bird') { damage(n, (1 + 2 * famLv('bird')) * famPow(), bird.x, bird.y, 'melee'); SFX.wind(); }
    else damage(n, 2 * famPow(), bird.x, bird.y, 'melee');
    const list = D.R ? famTargets(h.x, h.y, D.R) : [n]; if (D.R && !list.includes(n)) list.push(n);
    for (const m of list) hinder(m, D.eff, famDur(t));
    if (D.R) rings.push({ x: h.x, y: h.y + 10, r: D.R, t: 0, dur: .35, wave: true });
    if (D.eff === 'conf') tone(500, 900, .4, 'sine', .04); else if (D.eff === 'web') tone(2400, 1800, .2, 'sine', .03); else if (D.eff === 'ice') tone(2600, 1600, .2, 'triangle', .04); else tone(1600, 900, .15, 'square', .03);
  } else if (D.cat === 'guard') { // 体当たり
    damage(n, D.pow * P, bird.x, bird.y - 30, 'heavy'); shake = Math.max(shake, t === 'stag' ? 8 : 5); hitStop = .05; SFX.slam(); for (let k = 0; k < 18; k++) sparks(h.x, h.y, k % 2 ? '#8ab06a' : '#e8eef8', 1);
    if (!big) { ccMark(n, 1.5); n.stun = Math.max(n.stun || 0, t === 'stag' ? 1 : .6); }
  } else if (t === 'bat') sonic(h.x, h.y, D.R, D.pow * P, .3);
  else if (t === 'wyvern') { damage(n, D.pow * P, bird.x, bird.y, 'fire'); for (let k = 0; k < 6; k++) flame(h.x + (Math.random() - .5) * D.R, h.y + 12 + (Math.random() - .5) * 32, 2, D.pow * P * .07); noise(.5, .06, 900); tone(200, 90, .4, 'sawtooth', .05); }
  else if (t === 'thunderbird') chainZap(bird.x, bird.y, n, 5, D.pow * P, D.R);
  else if (t === 'icedrake') iceBurst(h.x, h.y, D.R, D.pow * P);
}
function sonic(x, y, R, dmg, stun) {
  for (let k = 0; k < 3; k++) rings.push({ x, y: y + 10, r: R * (.4 + k * .3), t: -k * .06, dur: .3, wave: true });
  tone(3200, 2400, .2, 'sine', .035);
  for (const m of enemies) { if (m.hp <= 0 || m.st === 'sleep') continue; const q = enemyHitbox(m); if (Math.hypot(q.x - x, q.y - y) < R) { damage(m, dmg, x, y, 'melee'); if (!isBig(m)) { ccMark(m, famPrc(S.eq.fam || 'bird')); m.stun = Math.max(m.stun || 0, stun); } } }
}
// 肩にとまっている間の働き：攻撃系は近づいた敵を自動で攻撃する（防御系は hurtGirl で守る）
function famPassive(dt) {
  if (bird.st !== 'shoulder' || !curFam()) return;
  const t = S.eq.fam, D = FAMDEF[t]; if (!D || D.cat !== 'attack') return;
  S.famT = (S.famT || 0) - dt; if (S.famT > 0) return;
  let near = null, bd = D.pR;
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n), d = Math.hypot(h.x - girl.x, h.y - girl.y + 16); if (d < bd) { bd = d; near = n; } }
  if (!near) { S.famT = .2; return; }
  const P = famPow() * famMul(t), h = enemyHitbox(near), sp = famSpd(t);
  if (t === 'bat') sonic(girl.x, girl.y - 16, D.pR, D.pPow * P, .2);
  else if (t === 'wyvern') { damage(near, D.pPow * hpMulNow() * famMul(t), bird.x, bird.y, 'fire'); flame(h.x, h.y + 12, 1, D.pPow * P * .06); for (let k = 0; k < 6; k++) parts.push({ x: bird.x, y: bird.y - 10, vx: (h.x - bird.x) * 2 + (Math.random() - .5) * 30, vy: (h.y - bird.y) * 2, life: .25, col: k % 2 ? '#ffd166' : '#ff8a3d', g: 0 }); }
  else if (t === 'thunderbird') chainZap(bird.x, bird.y, near, 2, D.pPow * P, 90);
  else if (t === 'icedrake') { damage(near, D.pPow * P, bird.x, bird.y, 'ice'); near.chill = Math.max(near.chill || 0, 1.5); for (let k = 0; k < 6; k++) parts.push({ x: bird.x, y: bird.y - 10, vx: (h.x - bird.x) * 2.5, vy: (h.y - bird.y) * 2.5, life: .25, col: '#e8fbff', g: 0 }); tone(2400, 1800, .1, 'triangle', .03); }
  S.famT = D.pCd / sp;
}
const _hurtGirl = hurtGirl;
// 敵の一撃の重さ。体力の伸びに合わせて、どの面でも「弱い一撃で6回前後、重い一撃で3回」で倒れるように
const DMGMUL = { 1: 1, 2: 1, 3: 1.5, 4: 2.5, 5: 3.2, 6: 4, 7: 4.8, 8: 5.6, 9: 6.2, 10: 6.8 };
for (let s2 = 11; s2 <= 20; s2++) DMGMUL[s2] = 6.8 + .68 * (s2 - 10);
hurtGirl = function (amt, fx2, fy) {
  if (girl.inv > 0 || mode !== 'play') return _hurtGirl(amt, fx2, fy);
  const ft = S.eq.fam, FD = FAMDEF[ft], guard = FD && FD.cat === 'guard' && bird.st === 'shoulder' && !!curFam();
  // 防御系：確率で無効（身代わりに受け止める）
  if (guard && FD.def === 'block' && Math.random() < famDef(ft)) {
    girl.inv = .5; SFX.armor(); for (let k = 0; k < 10; k++) sparks(bird.x, bird.y - 10, '#8ab06a', 1); rings.push({ x: girl.x, y: girl.y - 10, r: 22, t: 0, dur: .25, wave: true }); if (window.famGuarded) famGuarded(); return;
  }
  // 無効のカード（使い魔の守りとは別に、もう一度くじを引く＝掛け算）
  const BD = bodyDef(); if (BD.dodge > 0 && Math.random() < BD.dodge) { girl.inv = .5; dodgeFx(); return; }
  let dmg = amt * (DMGMUL[STAGE] || 2);
  // 防御系：軽減（どれだけ強くしても必ず1は入る）
  if (guard && FD.def === 'reduce') { dmg *= 1 - famDef(ft); for (let k = 0; k < 5; k++) sparks(bird.x, bird.y - 10, '#c8b060', 1); if (window.famGuarded) famGuarded(); }
  // 4面から：一発で減るのは、最大体力の45%まで（体力を伸ばしていなくても、一撃では倒れない）
  if (STAGE >= 4) dmg = Math.min(dmg, Math.max(1, girl.maxHp * .45));
  // 軽減のカード（45%の上限のあとに掛けるので、重い一撃にもそのまま効く）
  if (BD.ward > 0) { dmg *= 1 - BD.ward; wardFx(); }
  return _hurtGirl(Math.max(1, Math.ceil(dmg - 1e-9)), fx2, fy);
};
const _drawBird = drawBird;
drawBird = function () {
  const t = S.eq.fam || 'bird';
  if (t === 'bird' || bird.st === 'broken' || bird.st === 'wind') return _drawBird();
  g.save(); if (bird.cd > 0 && bird.st === 'shoulder') g.globalAlpha = .55;
  const flap = ['fly', 'back', 'hop', 'pull'].includes(bird.st) ? Math.sin(bird.t * 30) : 0, y = bird.y - 12 + flap;
  if (t === 'beetle' && bird.st === 'pull') g.translate((Math.random() - .5) * 3, 0);
  glyph(g, 'f:' + t, bird.x - 8, y);
  if (t === 'wyvern' && bird.st === 'pull') { for (let k = 0; k < 3; k++) parts.push({ x: bird.x + 4, y: bird.y - 4, vx: (Math.random() - .5) * 40, vy: 30 + Math.random() * 30, life: .3, col: k % 2 ? '#ffd166' : '#ff8a3d', g: 0 }); }
  g.restore();
};
const _repairBird = repairBird;
repairBird = function () { _repairBird(); addFam('bird', true); setFam('bird'); };
function setFam(t) { // t：種類の名前か、個体
  const o = typeof t === 'string' ? S.inv.fams.find(f => f.t === t) : t; t = o ? o.t : t;
  if (bird.st === 'broken' && t !== 'bird') { bird.st = 'shoulder'; bird.x = girl.x; bird.y = girl.y - 34; }
  S.eq.fam = t; S.eq.fid = o ? o.id : null; bird.cd = 0;
}

// ================= 敵の強さは面ごとに上がる =================
const HPMUL = { 1: 1, 2: 2, 3: 3.5, 4: 5.5, 5: 7.5, 6: 9.5, 7: 11.5, 8: 13.5, 9: 15.5, 10: 18 };
for (let s2 = 11; s2 <= 20; s2++) HPMUL[s2] = 18 * Math.pow(1.12, s2 - 10);
// 段階6より上の武器が強くなった（一段2.2倍）分、8・9面は1.7倍、10面は2.9倍、敵（雑魚・中ボス・ボス・ボスの手や発電機）の体力を上げる
const EHP = { 8: 1.7, 9: 1.7, 10: 2.9 };
// 第2章：その面で出る武器の段階に合わせて（一段2.2倍）、さらに一面ごとに少しずつ硬く
for (let s2 = 11; s2 <= 20; s2++) EHP[s2] = 2.9 * Math.pow(2.2, tierMax(s2) - 7) * Math.pow(1.15, s2 - 10);
// 難しさの上乗せ（4面から）。その面に着いた頃のふつうの装備で倒すまでの時間を測り、後の面ほど長くなるように決めた値 [雑魚, 中ボス, ボス]
const HARD = { 4: [2.2, 3, 2.9], 5: [2.8, 1.8, 2.5], 6: [2, 1.3, 1.6], 7: [5, 4.5, 3.8], 8: [3.3, 1.8, 1.3], 9: [3.5, 2.5, 3.2], 10: [3.5, 2.5, 3.6], 11: [6, 4.5, 4.5], 12: [4.5, 3.2, 2.4], 13: [6, 4.5, 4.5], 14: [6, 2.8, 2.3], 15: [5.5, 4.5, 4], 16: [2.4, 2.4, 2.2], 17: [5, 4.5, 4.5], 18: [2.4, 2.8, 2.4], 19: [5, 4.5, 4.3], 20: [1.6, 2, 1] };
// 裏の面：4面から入る 7.5・8.5 は7〜9面、14面から入る 17.5・18.5 は17〜19面なみ（三つ先の強さ）
Object.assign(DMGMUL, { 7.5: 5.3, 8.5: 6, 17.5: 12, 18.5: 12.7 });
Object.assign(HPMUL, { 7.5: 12.5, 8.5: 14.5, 17.5: 18 * Math.pow(1.12, 7.5), 18.5: 18 * Math.pow(1.12, 8.5) });
Object.assign(EHP, { 7.5: 1.5, 8.5: 1.7, 17.5: 88, 18.5: 222 });
Object.assign(HARD, { 7.5: [2.6, 2, 1.8], 8.5: [3.2, 2.6, 2.7], 17.5: [4, 3.4, 3.4], 18.5: [3.4, 3, 3.2] });
function scaleEnemy(n) {
  if (!n.bsc && (isBig(n) || n.bossPart)) { n.bsc = 1; const H = HARD[STAGE] || [1, 1, 1], b = (EHP[STAGE] || 1) * (FOES[n.kind] && FOES[n.kind].mid ? H[1] : H[2]); n.maxHp = (n.maxHp || n.hp) * b; n.hp = n.hp * b; }
  if (n.sc) return; n.sc = 1; if (isBig(n)) return;
  const m = (HPMUL[STAGE] || 7.5 * Math.pow(1.3, STAGE - 5)) * (EHP[STAGE] || 1) * (HARD[STAGE] ? HARD[STAGE][0] : 1); n.maxHp = (n.maxHp || n.hp) * m; n.hp = n.hp * m;
}

// ================= ドロップ =================
function lootMats(n, count, spread = 14) {
  count = Math.round(count * (1 + .3 * (STAGE - 1)));
  for (let k = 0; k < count; k++) { const r = Math.random(), m = r < .36 ? 'gear' : r < .66 ? 'nail' : r < .86 ? 'wood' : 'powder'; drop(m, n.x + (Math.random() - .5) * spread * 2, n.y + 4 + (Math.random() - .5) * spread, 1); }
}
// 大物の落とし物の確率（初めてでも、何度目でも同じ）
const DROP_P = { bossW: .5, midW: .45, midCard: .45, midGold: .6 };
const LOOT = { rat: [3, .01, 0], war: [6, .06, .02], machine: [8, .15, .03], pump: [5, .05, .01], keeper: [6, .08, .03], valve: [3, 0, 0] };
const BREAD = { mole: .2, pickman: .3, rat: .1, war: .25, machine: .4, pump: .2, keeper: .25, bat: .12, beetle: .15, wyvern: .2, spider: .1, brute: .35, golem: .3, sentry: .2 };
const BOSS_W = { boss: 'w:crossbow2', pboss: 'w:dagger2', tboss: 'w:sword2', colossus: 'w:sword3', driller: 'w:mstar2', frostworks: 'w:crossbow_6', priest: 'w:sword_6', brewer: 'w:hammer_7', winch: 'w:mstar_7', marionette: 'w:laser_8', pierrot: 'w:laser_8', chef: 'w:flameaxe_8', washer: 'w:thunderblade_8', owl: 'w:shadowdagger_8' };
const _defeat = defeat;
defeat = function (n) {
  _defeat(n);
  if (LKR(BREAD[n.kind] || 0, 1)) drop('bread', n.x - 6, n.y + 10, 1);
  if (FOES[n.kind] && FOES[n.kind].mid) for (let k = 0; k < 3; k++) drop('bread', n.x - 30 + k * 30, n.y + 40, 1);
  const L = LOOT[n.kind]; if (L) { lootMats(n, L[0]); if (LKR(L[1] * (STAGE % 1 ? .9 : .5))) drop(rollCard(), n.x, n.y + 14, 1); if (LKR(L[2] * (STAGE % 1 ? .9 : .5))) drop(rollWeapon(), n.x - 10, n.y + 16, 1); } // ふだんの敵の武器・カードは控えめに（半分）
  if (['boss', 'pboss', 'tboss'].includes(n.kind) || (FOES[n.kind] && FOES[n.kind].boss && !FOES[n.kind].phase1)) {
    // 何度倒しても同じ確率：武器50%、カード60%・40%・30%、金の歯車60%、炉心60%、回復カード20%（章のボスは40%）
    S.kills = S.kills || {}; S.kills[n.kind] = (S.kills[n.kind] || 0) + 1;
    lootMats({ x: n.x, y: n.y + 46 }, 8, 30); for (let k = 0; k < 3; k++) drop('bread', n.x - 30 + k * 30, n.y + 80, 1);
    [.6, .4, .3].forEach((p, k) => { if (LKR(p)) drop(rollCard(true, .12), n.x - 40 + k * 40, n.y + (k === 1 ? 96 : 50), 1); });
    if (LKR(.6)) drop('goldgear', n.x - 20, n.y + 64, 2); if (LKR(.6)) drop('core', n.x + 20, n.y + 64, 1);
    if (BOSS_W[n.kind] && LKR(DROP_P.bossW)) drop(BOSS_W[n.kind], n.x + 60, n.y + 70, 1);
    if (LKR((FOES[n.kind] && FOES[n.kind].chapter ? .4 : .2))) drop('c:vamp:' + Math.min(CARD_MAX.vamp, 1 + (STAGE / 5 | 0)), n.x, n.y + 120, 1);
  }

};
const _collect = collect;
collect = function (p) {
  if (/^w:/.test(p.kind)) return addWeapon(p.kind.slice(2));
  if (/^c:/.test(p.kind)) { const [, t, lv] = p.kind.split(':'); return addCard({ t, lv: +lv || 1 }); }
  if (/^f:/.test(p.kind)) return addFam(p.kind.slice(2));
  if (p.kind === 'card') { const [, t, lv] = rollCard().split(':'); return addCard({ t, lv: +lv }); }
  return _collect(p);
};
for (const [k, v] of Object.entries({ '15,4': 'card', '22,14': 'w:bomb', '34,4': 'w:dagger', '23,22': 'card', '17,13': 'goldgear', '54,2': 'card', '50,22': 'goldgear' })) FIXED_LOOT[k] = v;

// ================= 倒した雑魚は、離れていれば少しずつ戻る =================
const NO_RESPAWN = ['boss', 'pboss', 'valve', 'tboss', 'cboss'];
function snapshotSpawns() {
  if (window.hardSpawn) hardSpawn(); // 数を増やし、強い個体を混ぜる（hard.js）
  S.tplStage = STAGE; S.tpl = [];
  enemies.forEach((n, i) => { if (n.hp <= 0 || NO_RESPAWN.includes(n.kind) || (FOES[n.kind] && (FOES[n.kind].mid || FOES[n.kind].boss)) || n.minion || n.unique) return; n.sid = n.sid || 's' + STAGE + '_' + i; S.tpl.push({ sid: n.sid, d: JSON.stringify(Object.assign({}, n, { chill: 0, frozen: 0, frost: 0, stun: 0 })) }); });
}
const RESPAWN_T = 35, RESPAWN_D = 420;
function trickleRespawn() {
  if (!S.tpl) return; S.deadAt = S.deadAt || {};
  for (const t of S.tpl) {
    if (enemies.some(e => e.sid === t.sid && e.hp > 0)) { delete S.deadAt[t.sid]; continue; }
    if (S.deadAt[t.sid] === undefined) { S.deadAt[t.sid] = S.playT; continue; }
    if (S.playT - S.deadAt[t.sid] < RESPAWN_T) continue;
    const n = JSON.parse(t.d); if (Math.hypot(n.x - girl.x, n.y - girl.y) < RESPAWN_D) continue;
    for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].sid === t.sid) enemies.splice(i, 1);
    n.t = 0; enemies.push(n); delete S.deadAt[t.sid];
  }
}

// ================= 毎フレーム =================
function arsenalUpdate(dt, FZ) {
  for (const n of enemies) scaleEnemy(n);
  if (S.tplStage !== STAGE && mode === 'play') snapshotSpawns();
  for (const n of enemies) { if (n.ox !== undefined && dt > 0) { n.evx = n.evx * .7 + (n.x - n.ox) / dt * .3; n.evy = n.evy * .7 + (n.y - n.oy) / dt * .3; } else { n.evx = 0; n.evy = 0; } n.ox = n.x; n.oy = n.y; }
  for (let i = pops.length - 1; i >= 0; i--) { pops[i].t += dt; pops[i].y -= 22 * dt; if (pops[i].t > .7) pops.splice(i, 1); }
  if (FZ) return;
  S.rsT = (S.rsT || 0) - dt; if (S.rsT <= 0) { S.rsT = 1; if (mode === 'play') trickleRespawn(); }
  if (mode === 'play') famPassive(dt);
  girl.cdR = Math.max(0, girl.cdR - dt); girl.cdL = Math.max(0, girl.cdL - dt);
  if (S.noAmmo) { S.noAmmo.t -= dt; if (S.noAmmo.t <= 0) S.noAmmo = null; }
  for (let i = volleys.length - 1; i >= 0; i--) { volleys[i].t -= dt; if (volleys[i].t <= 0) { if (mode === 'play') { VOLN = volleys[i].nV || 1; try { emit(volleys[i].w, volleys[i].dir, volleys[i].mul); } finally { VOLN = 1; } } volleys.splice(i, 1); } }
  for (let i = beams.length - 1; i >= 0; i--) { beams[i].t += dt; if (beams[i].t > .16) beams.splice(i, 1); }
  for (let i = flames.length - 1; i >= 0; i--) {
    const f = flames[i]; f.t += dt; f.tick -= dt; if (f.ax !== undefined) { const k = Math.min(1, f.t / .28), e = 1 - (1 - k) * (1 - k); f.x = f.ox + f.ax * e; f.y = f.oy + f.ay * e; if (solidAt(f.x / TS | 0, (f.y - 2) / TS | 0)) { f.ax *= .6; f.ay *= .6; f.x = f.ox + f.ax * e; f.y = f.oy + f.ay * e; } } // 着弾点から外へ広がる。壁の中へは入らない
    if (Math.random() < .5) parts.push({ x: f.x + (Math.random() - .5) * f.r, y: f.y - 4 + (Math.random() - .5) * f.r * .5, vx: 0, vy: -24 - Math.random() * 20, life: .35, col: Math.random() < .5 ? '#ff8a3d' : '#ffd166', g: -20 });
    if (f.tick <= 0) { f.tick = .35; for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n); if (Math.hypot(h.x - f.x, (h.y + 12 - f.y) / .7) < f.r + h.r * .5) damage(n, f.dmg, f.x, f.y, 'fire'); } }
    if (f.t > f.life) flames.splice(i, 1);
  }
  if (window.foesUpdate) foesUpdate(dt);
}
function extraObjs(objs) { if (window.foesObjs) foesObjs(objs); }
function extraLights(L) { for (const f of flames) L.push({ x: f.x, y: f.y - 6, r: 18 }); const sb = new Set(); for (const b of beams) { const x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2, k = (x / 14 | 0) + ',' + (y / 14 | 0); if (sb.has(k)) continue; sb.add(k); L.push({ x, y, r: 60 }); } /* ほぼ同じ所の明かりは一つ */ if (window.foesLights) foesLights(L); }
function extraGlow(G) { for (const f of flames) G.push({ x: f.x, y: f.y - 6, r: 22, c: 'rgba(255,120,40,.25)' }); }
// 稲妻：同じ明るさの線をまとめて一度に描く。まったく同じ二点を結ぶ線は三本まで（それ以上は重なって見分けがつかない）
function drawZaps() {
  if (!zaps.length) return; const B = [[], [], [], [], []], seen = new Map(), x0 = cam.x - 40, x1 = cam.x + VW + 40, y0 = cam.y - 40, y1 = cam.y + VH + 40;
  for (let i = zaps.length - 1; i >= 0; i--) { const z = zaps[i]; if (Math.max(z.x0, z.x1) < x0 || Math.min(z.x0, z.x1) > x1 || Math.max(z.y0, z.y1) < y0 || Math.min(z.y0, z.y1) > y1) continue;
    const k = (z.x0 / 3 | 0) + ',' + (z.y0 / 3 | 0) + ',' + (z.x1 / 3 | 0) + ',' + (z.y1 / 3 | 0), c = seen.get(k) || 0; if (c >= 3) continue; seen.set(k, c + 1); B[Math.min(4, Math.max(0, z.t / .03 | 0))].push(z); }
  g.lineWidth = 2; const J = () => (Math.random() - .5) * 10;
  B.forEach((L, b) => { if (!L.length) return; g.strokeStyle = `rgba(255,245,150,${1 - (b + .5) / 5})`; g.beginPath(); for (const z of L) { g.moveTo(z.x0, z.y0); for (let q = 1; q < 5; q++) { const f = q / 5; g.lineTo(z.x0 + (z.x1 - z.x0) * f + J(), z.y0 + (z.y1 - z.y0) * f + J()); } g.lineTo(z.x1, z.y1); } g.stroke(); });
}
function extraGlowDraw() {
  for (const b of beams) { const a = 1 - b.t / .16, k = Math.min(4, Math.sqrt(b.w || 1)); g.strokeStyle = `rgba(${b.col},${a})`; g.lineWidth = (6 * a + 1) * k; g.beginPath(); g.moveTo(b.x0, b.y0); g.lineTo(b.x1, b.y1); g.stroke(); g.strokeStyle = `rgba(255,240,240,${a})`; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(b.x0, b.y0); g.lineTo(b.x1, b.y1); g.stroke(); }
  drawZaps();
  for (const f of flames) { const a = Math.min(1, (f.life - f.t) * 2); const r = g.createRadialGradient(f.x, f.y - 4, 0, f.x, f.y - 4, f.r + 6); r.addColorStop(0, `rgba(255,140,50,${.45 * a})`); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(f.x - f.r - 6, f.y - f.r - 10, (f.r + 6) * 2, (f.r + 6) * 2); }
  for (const b of bolts) if (b.kind === 'orb') { const r = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, 14); r.addColorStop(0, 'rgba(127,230,255,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(b.x - 14, b.y - 14, 28, 28); }
  if (window.foesGlowDraw) foesGlowDraw();
  g.save(); g.globalCompositeOperation = 'source-over';
  for (const n of enemies) { if (n.hp <= 0) continue; const h = enemyHitbox(n); if (n.frozen > 0) { g.fillStyle = 'rgba(180,230,255,.45)'; g.fillRect(h.x - h.r - 2, h.y - h.r - 2, h.r * 2 + 4, h.r * 2 + 4); g.strokeStyle = '#e8fbff'; g.lineWidth = 1; g.strokeRect(h.x - h.r - 1.5, h.y - h.r - 1.5, h.r * 2 + 3, h.r * 2 + 3); } else if (n.chill > 0 && !(n.web > 0)) { g.fillStyle = 'rgba(168,232,255,.5)'; for (let k = 0; k < 3; k++) g.fillRect(h.x + Math.cos(time * 3 + k * 2) * h.r, h.y + Math.sin(time * 3 + k * 2) * h.r * .6, 2, 2); }
    if (n.web > 0 && !(n.rootS > 0)) { g.strokeStyle = 'rgba(240,240,255,.55)'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 4; k++) { const a = k * .785; g.moveTo(h.x - Math.cos(a) * h.r, h.y - Math.sin(a) * h.r); g.lineTo(h.x + Math.cos(a) * h.r, h.y + Math.sin(a) * h.r); } g.stroke(); g.beginPath(); g.arc(h.x, h.y, h.r * .6, 0, 7); g.stroke(); }
    if (n.resT > time - .5) { const sx = h.x - 4, sy = h.y - h.r - 16; g.globalAlpha = Math.min(1, (n.resT + .5 - time) * 4); g.fillStyle = '#1a1420'; g.beginPath(); g.moveTo(sx - 1, sy - 1); g.lineTo(sx + 9, sy - 1); g.lineTo(sx + 9, sy + 5); g.lineTo(sx + 4, sy + 11); g.lineTo(sx - 1, sy + 5); g.fill(); g.fillStyle = '#b0a8c8'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 8, sy); g.lineTo(sx + 8, sy + 5); g.lineTo(sx + 4, sy + 9.5); g.lineTo(sx, sy + 5); g.fill(); g.fillStyle = '#6a6284'; g.fillRect(sx + 4, sy, 4, 5); g.globalAlpha = 1; }
    // 痺れ・気絶：自分で星を出さない敵にも、頭の上に星。鐘の響き：体のまわりに金の音の輪
    if (n.stun > 0 && !starQ.some(q => Math.abs(q[0] - n.x) < 6 && q[1] < n.y && n.y - q[1] < 140)) stars0(h.x, h.y - h.r - 7);
    if (n.ringT > time) { const al = Math.min(1, (n.ringT - time) * 3), r = Math.min(40, h.r + 4); g.lineWidth = 1.5; for (let k = 0; k < 2; k++) { const q = (time * 1.6 + k * .5) % 1; g.strokeStyle = `rgba(255,216,130,${(1 - q) * .8 * al})`; g.beginPath(); g.ellipse(h.x, h.y, r * (.7 + q * .6), r * (.5 + q * .45), 0, 0, 7); g.stroke(); } }
    if (n.rootS > 0 && n.web > n.rootS && !isBig(n)) { for (const s of [-1, 0, 1]) { const X = n.x + s * h.r * .6, H = 11 + 2 * Math.sin(time * 5 + s); g.strokeStyle = '#4a3018'; g.lineWidth = 3; g.beginPath(); g.moveTo(X + s * 5, n.y + 3); g.quadraticCurveTo(X + s * 6, n.y - H * .5, X - s * 2, n.y - H); g.stroke(); g.strokeStyle = '#7ab04a'; g.lineWidth = 1; g.stroke(); } }
    if (n.conf > 0) { for (let k = 0; k < 3; k++) { const a = time * 4 + k * 2.09; g.fillStyle = k % 2 ? '#c8a0ff' : '#ffd27a'; g.beginPath(); g.arc(h.x + Math.cos(a) * 12, h.y - h.r - 8 + Math.sin(a) * 4, 2.5, 0, 7); g.fill(); } } }
  for (const p of pops) { g.globalAlpha = Math.min(1, (0.7 - p.t) * 4); const s = popTxt(p.v), w = s.length * 5 + 2 - (s.includes('.') ? 2 : 0); g.fillStyle = 'rgba(10,10,18,.7)'; g.fillRect(p.x - w / 2, p.y - 6, w, 8); numTxt(s, p.x - w / 2 + 1, p.y, p.col); }
  g.restore();
}

// ================= 与えたダメージを数字で出す =================
const pops = [];
// 6けたまではそのまま、100万からは「1.23m」（m＝100万）、10億からは「1.23b」（b＝10億）
const popTxt = v => { const f = (x, u) => (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)) + u; return v < 1e6 ? String(Math.round(v)) : v < 999.5e6 ? f(v / 1e6, 'm') : f(v / 1e9, 'b'); };
const _damage = damage;
function popAdd(n, v, col) { const h = enemyHitbox(n); pops.push({ n, x: h.x + 10 + (Math.random() - .5) * 8, y: h.y - h.r - 10, v: Math.max(1, Math.round(v)), t: 0, col }); if (pops.length > 50) pops.shift(); }
damage = function (n, amt, fx2, fy, kind) {
  const before = n.hp; _damage(n, amt, fx2, fy, kind);
  const dealt = before - n.hp; /* 数字に上限はない */ if (!(dealt > 0) || !(before > 0)) return;
  const h = enemyHitbox(n), v = Math.max(1, Math.round(dealt));
  const near = pops.find(p => p.n === n && p.t < .12 && kind === 'fire'); if (near) { near.v += v; return; }
  pops.push({ n, x: h.x + (Math.random() - .5) * 8, y: h.y - h.r - 4, v, t: 0, col: kind === 'fire' ? '#ffb060' : dealt < amt * .8 ? '#9aa4b8' : '#ffffff' });
  if (pops.length > 50) pops.shift();
};

// ================= 作業台・装備の画面 =================
let held = null, etab = 0; S.atBench = false;
// 持ち物の一覧が収まらないときのスクロール（段の数）。武器・カードそれぞれ
const escroll = [0, 0, 0, 0];
workbench = function () {
  rest('bench'); S.atBench = true;
  if (S.frame && S.spring && !owns('crossbow')) { S.frame = false; S.spring = false; addWeapon('crossbow'); S.crossbow = true; }
  openEquip(true);
};
function openEquip(bench) { S.atBench = !!bench; mode = 'craft'; craftSel = 0; held = null; craftCells = []; selWant = null; selLast = null; act1 = null; itPos = null; }
function closeEquip() { if (held) { S.inv.cards.push(held); held = null; } mode = 'play'; S.atBench = false; }
const hpCost = lv => ({ gear: 3 + 2 * lv, nail: 2 + lv });
const spdCost = lv => ({ wood: 2 + lv, gear: 2 + lv });
const powCost = (lv, tier) => Object.assign({ gear: (3 + 2 * lv) * Math.max(1, tier - 1), nail: 1 + lv }, lv % 4 === 3 ? { goldgear: 1 } : {});
function equipGun(i) {
  if (S.eq.right === i) { S.eq.right = -1; if (S.eq.left < 0) S.eq.left = i; return; }
  if (S.eq.left === i) { S.eq.left = -1; return; }
  if (S.eq.right < 0) S.eq.right = i; else if (S.eq.left < 0) S.eq.left = i; else S.eq.right = i;
}
// 武器を分解して素材に戻す（段階が高いほど多く戻る）
// ---- 捨てる（作業台で）：捨てる前に確かめる。捨てると素材になる ----
let confirmD = null; // { ic: 絵, gain: 手に入る素材, ok: 捨てる }
const salvageGain = w => { const T = WEAPONS[w.id].tier, o = { gear: 3 * T + w.lv * 2, nail: 2 * T }; if (T >= 3) o.goldgear = 1; return o; };
const cardGain = c => { const o = { gear: 2 + 3 * c.lv, nail: c.lv }; if (c.lv >= 4) o.goldgear = 1; if (RARE_CARDS.includes(c.t)) o.core = 1; return o; };
const famGain = f => { const L = f.lv; return { gear: 10 + 6 * L, nail: 5 + L, goldgear: 1 + (L >> 2) }; };
function payOut(o) { for (const [k, n] of Object.entries(o)) { if (k === 'gear') S.gears += n; else S.mats[k] = (S.mats[k] || 0) + n; } }
function askDiscard(ic, gain, ok) { confirmD = { ic, gain, ok, init: 1 }; SFX.clank(); }
function dropCard(key) { if (isFav({ c: key })) { SFX.clank(); return; } const i = S.inv.cards.findIndex(c => cardKey(c) === key); if (i < 0) return; const c = S.inv.cards[i]; S.inv.cards.splice(i, 1); payOut(cardGain(c)); SFX.craft(); burst(girl.x, girl.y - 30, '#cfd6e6', 16); }
function dropFam(f) { if (f.t === 'bird' || f.fav || f === curFam()) { SFX.clank(); return; } const o = famGain(f); for (const c of f.ench) if (c) S.inv.cards.push(c); S.inv.fams.splice(S.inv.fams.indexOf(f), 1); payOut(o); SFX.craft(); burst(girl.x, girl.y - 30, '#cfd6e6', 16); }
// お気に入り：捨てる・合成するの対象から外れる。武器と使い魔は一つずつ、カードは種類とLvごと
S.inv.favC = {};
const isFav = it => it.w ? !!it.w.fav : it.c ? !!(S.inv.favC && S.inv.favC[it.c]) : it.f ? !!it.f.fav : false;
function toggleFav(it) { const v = !isFav(it); if (it.w) it.w.fav = v; else if (it.c) { S.inv.favC = S.inv.favC || {}; if (v) S.inv.favC[it.c] = 1; else delete S.inv.favC[it.c]; } else it.f.fav = v; v ? tone(1400, 2000, .12, 'triangle', .04) : SFX.pick(); }
function starMark(x, y, r = 4.5) { g.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, rr = q % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.lineWidth = 2; g.strokeStyle = '#2a2230'; g.stroke(); g.fillStyle = '#ffd23a'; g.fill(); }
const trashIcon = (x, y, w, h) => { g.fillStyle = '#cfd6e6'; g.fillRect(x + w / 2 - 4, y + 2, 8, 2); g.fillRect(x + w / 2 - 1, y + 3, 2, h - 5); };
function salvage(i) {
  const w = S.inv.w[i], T = WEAPONS[w.id].tier; if (w.fav || S.eq.melee === i || S.eq.right === i || S.eq.left === i) { SFX.clank(); return; }
  for (const c of w.ench) if (c) S.inv.cards.push(c);
  S.gears += 3 * T + w.lv * 2; S.mats.nail = (S.mats.nail || 0) + 2 * T; if (T >= 3) S.mats.goldgear = (S.mats.goldgear || 0) + 1;
  S.inv.w.splice(i, 1); for (const k of ['melee', 'right', 'left']) if (S.eq[k] > i) S.eq[k]--;
  SFX.craft(); burst(girl.x, girl.y - 30, '#cfd6e6', 16);
}
// 同じカード3枚 → 1つ上のレベル1枚
function fuse(key) {
  const [t, lv] = key.split(':'), L = +lv; if (L >= fuseTop(t)) { SFX.clank(); return; }
  let n = 0; for (let i = S.inv.cards.length - 1; i >= 0 && n < 3; i--) if (cardKey(S.inv.cards[i]) === key) { S.inv.cards.splice(i, 1); n++; }
  S.inv.cards.push({ t, lv: L + 1 }); SFX.craft(); shake = 2; burst(girl.x, girl.y - 30, CARD_COL[t], 24);
}
function drawCostList(c, x, y) {
  let xx = x; for (const [k, n] of Object.entries(c)) { icon(k, xx, y); digitsC(n, xx + 17, y + 9, matN(k) >= n ? '#9fe08a' : '#e07a6a'); xx += 17 + String(n).length * 5 + 6; }
}
function stackCards() { // 同じカードはまとめて表示する
  const m = new Map(); for (const c of S.inv.cards) { const k = cardKey(c); m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].map(([k, n]) => { const [t, lv] = k.split(':'); return { k, t, lv: +lv, n }; }).sort((a, b) => CARD_T.indexOf(a.t) - CARD_T.indexOf(b.t) || b.lv - a.lv);
}
// ---- 名前と、文字の道具 ----
const txt = (t, x, y, col = '#e4dcf0', sz = 11, al = 'start') => { g.font = sz + 'px sans-serif'; g.textAlign = al; g.fillStyle = col; g.fillText(t, x, y); g.textAlign = 'start'; };
const CARD_NAME = { multi: '連射', para: '平行', fan: '扇', blast: '爆風', ghost: '壁抜け', fire: '炎', shock: '雷', ice: '氷', homing: '追尾', knock: 'はじき', poison: '毒', split: '分裂', giant: '巨大化', reflect: '反射', gravity: '重力', timestop: '時止め', vamp: '回復', inf: '無限' };
const FAM_NAME = { bird: 'カラクリ鳥', puffer: '針ふぐ', octopus: '墨だこ', turtle: '水晶亀', firefly: '雷蛍', weaver: '糸繰り蜘蛛', moth: '惑わし蛾', frostmoth: '霜蝶', bat: 'コウモリ', wyvern: '飛竜', thunderbird: '雷鳥', icedrake: '氷竜', beetle: '甲虫', stag: 'クワガタ', scarab: '黄金虫', pillbug: '鉄ダンゴ', salamander: '火とかげ', jelly: '雷くらげ', owlet: '羽ふくろう', mandrake: '根の精', griffin: '金の獅子鷲', mirrorfox: '鏡ぎつね', swan: '白鳥', hawk: '砲台鷹', hydra: '双頭竜', timemoth: '時の蝶', dawndragon: '暁の竜', bellbat: '鐘つき蝙蝠' };
const W_NAME = { wrench: 'スパナ', dagger: 'ダガー', sword: '長剣', spear: '槍', whip: '鞭', axe: '斧', hammer: '鎚', mstar: '星球', crossbow: 'ボウガン', blunder: 'ラッパ銃', beam: '光の杖', laser: '光線銃', bomb: '爆弾', flamer: '火炎放射', twinbow: '二連弓', bombgun: '爆弾銃', flameaxe: '炎の戦斧', thunderblade: '雷の大剣', shadowdagger: '影の短剣', scatter: '散弾銃', rocket: 'ロケット砲', prism: 'プリズム', repeater: '連弩', rifle: 'ライフル', icespear: '氷の槍', blueflamer: '蒼炎放射' };
const wName = w => (W_NAME[WEAPONS[w.id].g] || '') + ' ★' + WEAPONS[w.id].tier + (w.lv ? ' +' + w.lv : '');
const cName = k => { const [t, l] = k.split(':'); return (CARD_NAME[t] || t) + (t === 'inf' ? '' : CARD_MULT.includes(t) ? ' ' + (+l + 1) + '倍' : ' Lv' + l); };
const cDesc = (t, l) => ({ dawn: '当たった所から光の柱が立ち上がり、まとめて特大のダメージ。まわりにも半分', curse: '威力 +' + 20 * l + '%。そのかわり、受けるダメージも +' + 6 * l + '%', multi: '一度の攻撃を ' + (l + 1) + '回くり返す', para: '横に ' + (l + 1) + '本ならべて撃つ（近接は届く距離がのびる）', fan: '扇に ' + (l + 1) + '本ひろげて撃つ（近接は後ろまで当たる）', blast: '当たった所が爆ぜて、まわりにも傷を負わせる', ghost: '壁をすり抜ける' + (l > 1 ? '。敵も貫く' : ''), fire: '当たった所から炎が広がり、床が燃える。敵は燃えつづける', shock: '電撃。1〜期待値の2倍までばらつき、となりへ伝わる', ice: '動きを鈍らせ、当てつづけると凍る', homing: '近くの敵を追いかける', knock: '敵をはじき飛ばす', poison: '当てるほど毒がたまり、じわじわ効く', split: '当たると ' + (l + 1) + 'つに割れて飛ぶ', giant: '弾が大きくなり、当たりやすく強くなる', reflect: '壁で ' + l + '回はね返る', gravity: '当たった所へ、まわりの敵を吸い寄せる', reson: '3回当てるごとに、まわりの敵を縛る。縛られた敵は受ける傷 +' + (10 + 5 * l) + '%', timestop: 'まれに、敵の時間を止める', vamp: '当てるたびに、少しずつ体力がもどる', inf: '素材を使わずに撃てる', ward: '受けるダメージを ' + wardPct(l) + '%減らす（どの枠でも効く。重ねると掛け算）', luck: '敵が物を落とす確率と素材の数を +' + luckPct(l) + '%（どの枠でも。足し算）', bond: '使い魔の攻撃を +' + 20 * l + '%（どの枠でも効く。重ねると足し算）', bloom: '倒した敵から花が咲き、敵を撃つ。触れると体力がもどる', vital: '最大の体力を +' + vitalAt(l) + '（どの枠でも効く。重ねると足し算）', swift: '足の速さの上限を +' + swiftAt(l) + '%（どの枠でも。足し算）', dodge: '攻撃を ' + wardPct(l) + '%で無効にする（どの枠でも効く。重ねると掛け算）' })[t] || '';
// 使い魔に挿したときの効き方（武器とちがうものだけ）
const cDescF = (t, l) => ({ multi: '攻撃を ' + (l + 1) + '回つづける', para: '一度に ' + (l + 1) + '体へ（敵が少なければ重ねて当てる）', fan: '一度に ' + (l + 1) + '体へ（敵が少なければ重ねて当てる）', homing: '肩から、もっと遠くの敵を狙う', ghost: '飛ぶのが速くなる', giant: '攻撃の範囲と威力が増す', split: '当たると、まわりの ' + (l + 1) + '体にも傷が飛び散る', reflect: '当たったあと、次の敵へ ' + l + '回はね返る', inf: '攻撃の間隔が半分になる' })[t] || cDesc(t, l);
// いま「できること」の相手（ボタンの上へ動いても忘れない）
let act1 = null;
const same1 = (a, b) => !!a && !!b && (a.w ? a.w === b.w : a.c ? a.c === b.c : a.f ? a.f === b.f : false), on1 = it => same1(act1, it);
const cell1 = () => { const L = craftNew.filter(c => c.info && c.it && !c.now && same1(c.it, act1)); return L.find(c => typeof c.grid === 'number') || L[0]; };
const mark1 = (x, y, w, h) => { g.strokeStyle = 'rgba(255,210,122,.7)'; g.lineWidth = 1; g.strokeRect(x - .5, y - .5, w + 1, h + 1); };
let craftNew = [];
const canFuse = st => S.atBench && st.n >= 3 && !isFav({ c: st.k }) && st.lv < fuseTop(st.t);
function fuseAll() { let n = 0; for (let g1 = 0; g1 < 200; g1++) { const st = stackCards().find(canFuse); if (!st) break; fuse(st.k); n++; } return n; }
// 選んでいる所は「何番目か」ではなく「何か」で覚える。装備・強化・合成・お気に入りで並びが変わっても、同じ物を選んだままにする
let selWant = null, selLast = null, itPos = null;
const sameCell = (a, b) => { if (!a || !b || !!a.now !== !!b.now) return false; if (a.now) return a.bk === b.bk; if (a.it || b.it) return !!a.it && !!b.it && (a.grid === b.grid) && same1(a.it, b.it); const p = a.info && a.info.dex, q = b.info && b.info.dex; if (p || q) return p === q; return a.x === b.x && a.y === b.y; };
drawCraft = function () {
  g.fillStyle = 'rgba(4,4,10,.72)'; g.fillRect(0, 0, VW, VH);
  const X0 = 8, Y0 = 26, W = VW - 16, H = VH - 34;
  g.fillStyle = '#1a1520'; g.fillRect(X0, Y0, W, H); g.strokeStyle = '#a8752e'; g.lineWidth = 2; g.strokeRect(X0 + 1, Y0 + 1, W - 2, H - 2);
  g.fillStyle = '#0a0810'; g.fillRect(0, 0, VW, 25);
  let mx = X0 + 6; for (const m of MATS) { icon(m, mx, 6); digitsC(matN(m), mx + 18, 15, '#ffe29a'); mx += 44; }
  g.fillStyle = '#2a2230'; g.fillRect(VW - 52, 3, 48, 20); g.strokeStyle = '#a8752e'; g.lineWidth = 1; g.strokeRect(VW - 51.5, 3.5, 47, 19); g.strokeStyle = '#efe6d2'; g.lineWidth = 2; g.beginPath(); g.moveTo(VW - 46, 8); g.lineTo(VW - 36, 18); g.moveTo(VW - 36, 8); g.lineTo(VW - 46, 18); g.stroke(); keycap(VW - 30, 5, 'Q');
  const cells = [], bench = S.atBench, want = selWant || craftCells[craftSel], keep = !!confirmD && !confirmD.init; let found = -1; craftNew = cells; selWant = null;
  const sel = i => { if (keep) return false; if (found < 0 && sameCell(cells[i], want)) found = i; return i === found; };
  const box = (x, y, w, h, on, tint) => { g.fillStyle = tint || 'rgba(255,255,255,.05)'; g.fillRect(x, y, w, h); g.strokeStyle = on ? '#ffd27a' : 'rgba(255,255,255,.12)'; g.lineWidth = on ? 2 : 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); };
  // ---- 左：装備中の4枠 ----
  [['melee', 'Z'], ['right', 'X'], ['left', 'C'], ['fam', 'Q']].forEach(([slot, key], r) => {
    const y = Y0 + 8 + r * 50, x = X0 + 30;
    keycap(X0 + 8, y + 12, key);
    const ci = cells.length, w = slot === 'fam' ? null : wOf(slot), cf = slot === 'fam' ? curFam() : null, E = w || cf;
    cells.push({ x, y, w: 40, h: 40, info: w ? { w, eq: true } : slot === 'fam' && cf ? { fam: cf.t, fo: cf } : null, it: w ? { w } : cf ? { f: cf } : null, grid: 'slot' + slot, act: () => { if (slot === 'right' || slot === 'left') S.eq[slot] = -1; } });
    box(x, y, 40, 40, sel(ci), 'rgba(255,210,122,.08)');
    if (cf) { glyph(g, 'f:' + cf.t, x + 4, y + 4, 2); if (cf.lv) { g.fillStyle = '#9fe08a'; g.fillRect(x + 30, y + 4, 5, 1); g.fillRect(x + 32, y + 2, 1, 5); digitsC(cf.lv, x + 30, y + 12, '#9fe08a'); } }
    else if (w) { glyph(g, w.id, x + 4, y + 4, 2); if (w.lv) { g.fillStyle = '#9fe08a'; g.fillRect(x + 30, y + 4, 5, 1); g.fillRect(x + 32, y + 2, 1, 5); digitsC(w.lv, x + 30, y + 12, '#9fe08a'); } }
    if (E) {
      for (let k = 0; k < 2; k++) {
        const cx = x + 48 + k * 30, ci2 = cells.length, c = E.ench[k];
        cells.push({ x: cx, y: y + 2, w: 26, h: 36, info: c ? { card: c, onFam: !!cf } : null, ench: 1, act: () => { const old = E.ench[k]; E.ench[k] = held; held = old; SFX.pick(); } });
        box(cx, y + 2, 26, 36, sel(ci2), 'rgba(0,0,0,.3)'); if (c) drawCard(g, c, cx + 1, y + 4, 1); else { g.strokeStyle = 'rgba(255,255,255,.15)'; g.setLineDash([2, 2]); g.strokeRect(cx + 4.5, y + 6.5, 17, 27); g.setLineDash([]); }
      }
      if (cf) { // 使い魔：カードによる倍率と、おまけ
        const f = fx(cf), n = f.vol * f.fan * f.para; if (n > 1) { g.fillStyle = '#9a93b3'; g.fillRect(x + 112, y + 8, 3, 1); g.fillRect(x + 113, y + 7, 1, 3); numTxt(famSoft(n).toFixed(1), x + 118, y + 10, '#ffd27a'); } }
      if (w) {
      // 威力の目安（1発あたり×連射×弾数）
      const f = fx(w), W2 = WEAPONS[w.id], n = W2.t === 'melee' ? f.vol : f.vol * f.fan * f.para * (W2.twin || 1) * (W2.pellets || 1);
      digitsC(Math.round(wDmg(w)), x + 112, y + 10, '#ffffff'); if (n > 1) { g.fillStyle = '#9a93b3'; g.fillRect(x + 113 + String(Math.round(wDmg(w))).length * 5, y + 8, 3, 1); g.fillRect(x + 114 + String(Math.round(wDmg(w))).length * 5, y + 7, 1, 3); digitsC(n, x + 119 + String(Math.round(wDmg(w))).length * 5, y + 10, '#ffd27a'); }
      if (W2.cost) { if (f.inf) { g.strokeStyle = '#ffe8a0'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x + 118, y + 27, 4, 3, 0, 0, 7); g.ellipse(x + 126, y + 27, 4, 3, 0, 0, 7); g.stroke(); } else drawCostList(W2.cost, x + 112, y + 20); }
      }
      // おまけのエンチャント（紫の縁）
      if (E.bonus) E.bonus.forEach((b, q) => { const bx = x + 112 + q * 12, by = y + 34; g.save(); g.translate(bx, by); g.scale(.62, .62); cardMini(g, b.t, b.lv); g.restore(); g.strokeStyle = '#d080ff'; g.lineWidth = 1; g.strokeRect(bx - .5, by - .5, 11, 11); });
    }
  });
  // ---- 右：持ち物（武器は種類と段階で並べる） ----
  // 縦の割り付け：一覧 → 選んだ物の説明 → できること（装備・合成・捨てる）→ 作業台での強化
  const RX = X0 + 214, GY = bench ? Y0 + 288 : Y0 + 330, ACY = GY - 25, INY = ACY - 40;
  g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(RX - 6, Y0 + 4, W - 214, GY - 6 - Y0);
  const order = S.inv.w.map((w, i) => i).sort((a, b) => { const A = WEAPONS[S.inv.w[a].id], B = WEAPONS[S.inv.w[b].id]; return (A.t === 'melee' ? 0 : 1) - (B.t === 'melee' ? 0 : 1) || B.tier - A.tier || S.inv.w[b].lv - S.inv.w[a].lv; });
  // 見出し：武器・カード・使い魔を切り替えて見る（数が増えても一画面に収まるように）
  const TABS = [['sword', S.inv.w.length], ['c:fire:1', S.inv.cards.length], ['f:bird', S.inv.fams.length], ['dex', window.dexCount ? dexCount() : 0]];
  TABS.forEach(([ic, cnt], k) => { const x = RX + k * 70, y = Y0 + 6, ci = cells.length; cells.push({ x, y, w: 64, h: 22, act: () => { etab = k; SFX.pick(); } });
    box(x, y, 64, 22, sel(ci), etab === k ? 'rgba(255,210,122,.22)' : 'rgba(0,0,0,.2)'); g.globalAlpha = etab === k ? 1 : .55; glyph(g, ic, x + 6, y + 3, 1); g.globalAlpha = 1; digitsC(cnt, x + 34, y + 15, etab === k ? '#ffffff' : '#6a6480'); });
  if (held && etab !== 1) etab = 1;
  const TY = Y0 + 34;
  // 武器がとても多いときは小さく並べる
  const smallW = S.inv.w.length > (bench ? 55 : 66), PW = smallW ? 28 : 36, PH = smallW ? 28 : 36, NW = smallW ? 14 : 11, IS = smallW ? 24 : 32;
  // 一覧の見える範囲（下の説明欄の上まで）。収まらない分は上下にスクロールする
  const GB = INY - 3, rowsW = Math.ceil(order.length / NW), visW = Math.max(1, Math.floor((GB - TY) / PH)); escroll[0] = Math.max(0, Math.min(escroll[0], rowsW - visW));
  if (etab === 0) order.forEach((i, k) => {
    const row = k / NW | 0, vr = row - escroll[0], w = S.inv.w[i], x = RX + (k % NW) * PW, y = TY + vr * PH, ci = cells.length, eq = S.eq.melee === i || S.eq.right === i || S.eq.left === i;
    const hidden = vr < 0 || vr >= visW;
    cells.push({ x, y, w: IS, h: IS, info: { w }, it: { w }, grid: 0, row, ghost: hidden, act: () => { if (WEAPONS[w.id].t === 'melee') S.eq.melee = i; else equipGun(i); SFX.pick(); } });
    if (hidden) return;
    box(x, y, IS, IS, sel(ci), eq ? 'rgba(255,210,122,.12)' : null); glyph(g, w.id, x, y, IS / 16);
    if (w.bonus && w.bonus.length) for (let q = 0; q < w.bonus.length; q++) { g.fillStyle = '#d080ff'; g.fillRect(x + 2 + q * 4, y + 2, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(x + 2 + q * 4, y + 2, 1, 1); }
    const mark = S.eq.melee === i ? 'Z' : S.eq.right === i ? 'X' : S.eq.left === i ? 'C' : null; if (mark) { }
    if (mark) { g.fillStyle = '#efe6d2'; g.fillRect(x + IS - 10, y + 1, 9, 9); g.fillStyle = '#2a2230'; g.font = 'bold 8px monospace'; g.textAlign = 'center'; g.fillText(mark, x + IS - 5.5, y + 8.5); g.textAlign = 'start'; }
    if (w.lv) digitsC(w.lv, x + 2, y + 4, '#9fe08a');
    w.ench.forEach((c, j) => { if (c) { g.fillStyle = CARD_COL[c.t]; g.fillRect(x + 1 + j * 6, y + IS - 6, 5, 5); } });
    if (w.fav) starMark(x + IS - 6, y + IS - 6);
    if (on1({ w })) mark1(x, y, IS, IS);
  });
  const cy0 = TY;
  const stacks = etab === 1 ? stackCards() : [];
  const rowsC = Math.ceil((stacks.length + (held ? 1 : 0)) / 13), visC = Math.max(1, Math.floor((GB - cy0) / 37)); escroll[1] = Math.max(0, Math.min(escroll[1], rowsC - visC));
  stacks.forEach((st, k) => {
    const row = k / 13 | 0, vr = row - escroll[1], x = RX + (k % 13) * 30, y = cy0 + vr * 37, ci = cells.length, hidden = vr < 0 || vr >= visC;
    cells.push({ x, y, w: 26, h: 34, info: { card: st }, it: { c: st.k }, grid: 1, row, ghost: hidden, act: () => {
      const i = S.inv.cards.findIndex(c => cardKey(c) === st.k);
      if (held && cardKey(held) === st.k) { S.inv.cards.push(held); held = null; } // 持っているカードを元に戻す
      else { if (held) S.inv.cards.push(held); held = S.inv.cards.splice(i, 1)[0]; }
      SFX.pick();
    } });
    if (hidden) return;
    box(x, y, 26, 34, sel(ci), 'rgba(0,0,0,.25)'); drawCard(g, st, x + 1, y + 1, 1);
    if (st.n > 1) { const nw = String(st.n).length * 5 + 3; g.fillStyle = '#2a2230'; g.fillRect(x + 26 - nw, y + 25, nw, 9); digitsC(st.n, x + 28 - nw, y + 31, '#ffd27a'); }
    // 3枚そろって合成できる札：左上に金の上向き矢印（ゆっくり光る）
    if (canFuse(st)) { const a1 = .65 + .35 * Math.sin(time * 5); g.fillStyle = '#2a2230'; g.fillRect(x - 1, y - 1, 11, 11); g.fillStyle = `rgba(255,210,122,${a1})`; g.beginPath(); g.moveTo(x + 4.5, y); g.lineTo(x, y + 5); g.lineTo(x + 3, y + 5); g.lineTo(x + 3, y + 9); g.lineTo(x + 6, y + 9); g.lineTo(x + 6, y + 5); g.lineTo(x + 9, y + 5); g.closePath(); g.fill(); }
    if (isFav({ c: st.k })) starMark(x + 5, y + 5);
    if (on1({ c: st.k })) mark1(x, y, 26, 34);
  });
  // 持っているカードを置く場所（どこにも挿さずに戻す）
  if (held && etab === 1) { const k = stacks.length, x = RX + (k % 13) * 30, y = cy0 + ((k / 13 | 0) - escroll[1]) * 37, ci = cells.length; cells.push({ x, y, w: 26, h: 34, act: () => { S.inv.cards.push(held); held = null; SFX.pick(); } }); box(x, y, 26, 34, sel(ci), 'rgba(255,255,255,.08)'); g.strokeStyle = '#ffd27a'; g.setLineDash([2, 2]); g.strokeRect(x + 4.5, y + 4.5, 17, 25); g.setLineDash([]); g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(x + 13, y + 26); g.lineTo(x + 8, y + 18); g.lineTo(x + 18, y + 18); g.closePath(); g.fill(); }
  // 使い魔：一匹ずつ並べる（妨害 → 攻撃 → 防御、格の高い順）。左上の色が系統、紫の点がおまけ、下の色がカード
  const CO = { hinder: 0, attack: 1, guard: 2 }, famL = etab === 2 ? S.inv.fams.slice().sort((a, b) => CO[famCat(a.t)] - CO[famCat(b.t)] || FAM_T.indexOf(b.t) - FAM_T.indexOf(a.t) || b.lv - a.lv) : [], rowsF = Math.ceil(famL.length / 11), visF = Math.max(1, Math.floor((GB - TY) / 36)); escroll[2] = Math.max(0, Math.min(escroll[2], rowsF - visF));
  famL.forEach((f, k) => {
    const row = k / 11 | 0, vr = row - escroll[2], x = RX + (k % 11) * 36, y = TY + vr * 36, ci = cells.length, hidden = vr < 0 || vr >= visF, on = f === curFam();
    cells.push({ x, y, w: 32, h: 32, info: { fam: f.t, fo: f }, it: { f }, grid: 2, row, ghost: hidden, act: () => { setFam(f); SFX.flap(); } });
    if (hidden) return;
    box(x, y, 32, 32, sel(ci), on ? 'rgba(255,210,122,.15)' : null); glyph(g, 'f:' + f.t, x, y, 2); g.fillStyle = FAM_CAT_COL[famCat(f.t)]; g.fillRect(x + 1, y + 1, 5, 3);
    f.bonus.forEach((b, q) => { g.fillStyle = '#d080ff'; g.fillRect(x + 8 + q * 4, y + 1, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(x + 8 + q * 4, y + 1, 1, 1); });
    f.ench.forEach((c, j) => { if (c) { g.fillStyle = CARD_COL[c.t]; g.fillRect(x + 1 + j * 6, y + 26, 5, 5); } });
    if (on) { g.fillStyle = '#efe6d2'; g.fillRect(x + 22, y + 1, 9, 9); g.fillStyle = '#2a2230'; g.font = 'bold 8px monospace'; g.textAlign = 'center'; g.fillText('Q', x + 26.5, y + 8.5); g.textAlign = 'start'; }
    if (f.lv) digitsC(f.lv, x + (f.lv > 9 ? 13 : 15), y + 30, '#9fe08a');
    if (f.fav) starMark(x + 26, y + 26); if (on1({ f })) mark1(x, y, 32, 32);
  });
  // ---- 下：作業台での強化（上限なし） ----
  g.fillStyle = bench ? 'rgba(255,210,122,.07)' : 'rgba(255,255,255,.03)'; g.fillRect(X0 + 6, GY - 4, W - 12, Y0 + H - GY);
  if (bench) { g.drawImage(IMG.props2, 0, 0, 32, 32, X0 + 8, GY + 4, 32, 32); txt('強化', X0 + 13, GY + 48, '#c8b48a', 10); } else txt('強化・合成・捨てるは、作業台で休んだときにできます', X0 + 14, GY + 9, '#8a8098', 11);
  const G = [
    { ic: 'lamp_on', lv: S.grow.hp, cost: hpCost(S.grow.hp), buy: () => { S.grow.hp++; girl.maxHp = maxHp(); girl.hp = girl.maxHp; } },
    { ic: 'boot', lv: S.grow.spd, cost: spdCost(S.grow.spd), buy: () => { S.grow.spd++; } },
    ...['melee', 'right', 'left'].map(s => wOf(s)).filter(Boolean).map(w => ({ ic: w.id, lv: w.lv, cost: powCost(w.lv, WEAPONS[w.id].tier), buy: () => { w.lv++; } })),
  ];
  const cf0 = curFam(); if (cf0 && !(cf0.t === 'bird' && bird.st === 'broken')) G.push({ ic: 'f:' + cf0.t, lv: cf0.lv, cost: powCost(cf0.lv, 3), buy: () => { cf0.lv++; } });
  const pitch = Math.min(114, (W - 52) / G.length), cw = pitch - 4;
  if (bench) G.forEach((o, i) => {
    const x = X0 + 44 + i * pitch, y = GY, ci = cells.length;
    cells.push({ x, y, w: cw, h: 52, act: () => { if (!bench) { SFX.clank(); return; } if (!pay(o.cost)) { SFX.clank(); return; } o.buy(); SFX.craft(); shake = 2; burst(girl.x, girl.y - 30, '#9fe08a', 20); } });
    { const can = canPay(o.cost); box(x, y, cw, 52, sel(ci), can ? 'rgba(159,224,138,.12)' : null); }
    g.globalAlpha = bench ? 1 : .45;
    glyph(g, o.ic, x + 3, y + 2, 2);
    g.fillStyle = '#9fe08a'; g.fillRect(x + 6, y + 42, 5, 1); g.fillRect(x + 8, y + 40, 1, 5); digitsC(o.lv, x + 14, y + 44, '#ffe29a');
    Object.entries(o.cost).forEach(([k, n], j) => { icon(k, x + 40, y + 1 + j * 17); digitsC(n, x + 59, y + 10 + j * 17, matN(k) >= n ? '#9fe08a' : '#e07a6a'); });
    g.globalAlpha = 1;
  });
  // 図鑑（4つ目の見出し）：手に入れたものは色つき、まだのものは影、カードは灰色
  let dexR = null; if (etab === 3 && window.drawDex) { dexR = drawDex(cells, sel, box, RX, TY, GB, W, escroll[3]); escroll[3] = dexR.sc; }
  // 選んでいた物を、いまの並びの中から探し直す。無くなっていたら（捨てた・合成した）すぐ近くの物へ
  const settle = () => { if (keep) return; if (found < 0) found = cells.findIndex(c => sameCell(c, want));
    if (found < 0 && want && !want.now && want.it) { found = cells.findIndex(c => !c.now && c.it && same1(c.it, want.it)); if (found < 0) found = cells.findIndex(c => !c.now && typeof want.grid === 'string' && c.x === want.x && c.y === want.y); } // 枠からはずした物は、一覧の同じ物へ
    if (found < 0 && want && !(want.now)) { const near = (P, L) => { let b = -1, bd = 1e9; L.forEach(i => { const d = Math.hypot(cells[i].x - P.x, cells[i].y - P.y); if (d < bd) { bd = d; b = i; } }); return b; }, all = cells.map((_, i) => i); let L = all.filter(i => cells[i].grid === want.grid && want.grid != null && !cells[i].ghost); if (!L.length) L = all.filter(i => !cells[i].ghost); found = near(want, L); }
    if (found >= 0) craftSel = found; };
  settle();
  // スクロールの目印と▲▼（押すと一段ずつ動く。マウスのホイールや、指で上下になぞっても動く）
  { const tot = [rowsW, rowsC, rowsF, dexR && dexR.tot][etab], vis = [visW, visC, visF, dexR && dexR.vis][etab];
    if (tot > vis) { const bx = RX - 6 + (W - 214) - 14, top = TY, bot = GB, th = Math.max(16, (bot - top - 32) * vis / tot), ty = top + 16 + (bot - top - 32 - th) * escroll[etab] / (tot - vis);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(bx + 4, top + 16, 4, bot - top - 32); g.fillStyle = '#ffd27a'; g.fillRect(bx + 4, ty, 4, th);
      for (const [dy, yy] of [[-1, top], [1, bot - 14]]) { const ci = cells.length; cells.push({ x: bx, y: yy, w: 12, h: 14, act: () => { escroll[etab] += dy; SFX.pick(); } }); box(bx, yy, 12, 14, sel(ci), 'rgba(0,0,0,.3)'); g.fillStyle = (dy < 0 ? escroll[etab] > 0 : escroll[etab] < tot - vis) ? '#ffd27a' : '#5a5470'; g.beginPath(); if (dy < 0) { g.moveTo(bx + 6, yy + 4); g.lineTo(bx + 2, yy + 10); g.lineTo(bx + 10, yy + 10); } else { g.moveTo(bx + 6, yy + 10); g.lineTo(bx + 2, yy + 4); g.lineTo(bx + 10, yy + 4); } g.closePath(); g.fill(); } }
    // 矢印キーで見えていない段へ動いたら、そこが見えるまで送る
    const c1 = cells[craftSel]; if (!keep && c1 && c1.grid === etab && c1.row != null && !sameCell(c1, selLast)) { if (c1.row < escroll[etab]) escroll[etab] = c1.row; else if (c1.row >= escroll[etab] + vis) escroll[etab] = c1.row - vis + 1; } }
  { const c0 = keep || (found < 0 && want && want.now) ? null : cells[Math.min(craftSel, cells.length - 1)]; if (c0 && !c0.now) selLast = c0; if (c0 && c0.info) drawInfo(c0.info, RX - 2, INY, W - 222); else if (cell1()) drawInfo(cell1().info, RX - 2, INY, W - 222);
    if (c0 && c0.it) act1 = c0.it;
    // 選んでいた物が無くなったとき（ボタンで捨てた・合成した）は、その場所のとなりの物を選び直す
    const q = cell1(); if (q && typeof q.grid === 'number') itPos = { x: q.x, y: q.y, grid: q.grid }; else if (act1 && !q && itPos && itPos.grid === etab && !(act1.w ? S.inv.w.includes(act1.w) : act1.f ? S.inv.fams.includes(act1.f) : S.inv.cards.some(c => cardKey(c) === act1.c))) { let b = null, bd = 1e9; for (const c of cells) if (c.it && c.grid === etab && !c.ghost) { const d = Math.hypot(c.x - itPos.x, c.y - itPos.y); if (d < bd) { bd = d; b = c; } } if (b) { act1 = b.it; if (want && want.now && !keep) selWant = b; } } }
  // ---- できること：選んだ物の名前と、文字のボタン（キーでも、押しても一回で効く）----
  if (etab < 3) { const cz = cell1(), it = cz && cz.it; let bx = RX - 2; g.fillStyle = 'rgba(10,8,16,.6)'; g.fillRect(RX - 2, ACY, W - 222, 20);
    const btn = (key, label, act, on = true, col = 'rgba(255,210,122,.2)') => { g.font = '11px sans-serif'; const kw = key && !window.TOUCH ? 17 : 0, w2 = g.measureText(label).width + 12 + kw, x2 = bx, ci = cells.length; cells.push({ x: x2, y: ACY, w: w2, h: 20, now: 1, bk: key, hot: on ? key : '', it, act: () => on ? act() : SFX.clank() }); box(x2, ACY, w2, 20, sel(ci), on ? col : 'rgba(255,255,255,.03)'); if (kw) keycap(x2 + 3, ACY + 2, key, on ? 1 : .35); txt(label, x2 + 6 + kw, ACY + 14, on ? '#fff4dc' : '#6a6480', 11); bx += w2 + 5; };
    const RED = 'rgba(224,110,90,.28)', GOLD = 'rgba(255,200,90,.34)';
    const ce = cells[craftSel];
    if (held) { txt('持っているカードを、左の武器か使い魔の枠に E で挿します', RX + 4, ACY + 14, '#ffe29a', 11); }
    else if (ce && ce.ench && !keep) { txt(ce.info ? cName(ce.info.card.t + ':' + ce.info.card.lv) + '（挿してあるカード。E で外して手に持つ）' : 'カードの枠（空き）。カードを手に持って E で挿す', RX + 4, ACY + 14, '#ffe29a', 11); }
    else if (it) { const nm = it.w ? wName(it.w) : it.c ? cName(it.c) : (FAM_NAME[it.f.t] || '') + (it.f.lv ? ' +' + it.f.lv : ''), fav = isFav(it), favBtn = () => btn('R', fav ? '★お気に入り' : '☆お気に入り', () => toggleFav(it), true, fav ? 'rgba(255,210,58,.34)' : 'rgba(255,255,255,.08)'); txt(nm, RX + 4, ACY + 14, '#ffffff', 11); g.font = '11px sans-serif'; bx = Math.max(RX + 78, RX + 12 + g.measureText(nm).width);
      if (it.w) { const i = S.inv.w.indexOf(it.w), eq = [S.eq.melee, S.eq.right, S.eq.left].includes(i); btn('E', eq && WEAPONS[it.w.id].t !== 'melee' ? 'はずす' : eq ? '装備中' : '装備する', cz.act, !(eq && WEAPONS[it.w.id].t === 'melee')); favBtn(); btn('G', '捨てて素材にする', () => askDiscard('w:' + it.w.id, salvageGain(it.w), () => salvage(S.inv.w.indexOf(it.w))), bench && !eq && !fav, RED); }
      else if (it.c) { const st = stacks.find(q => q.k === it.c); if (st) { btn('E', '挿す', cz.act); const full = st.lv >= fuseTop(st.t); btn('F', full ? '合成はここまで' : canFuse(st) ? '3枚→' + cName(st.t + ':' + (st.lv + 1)) : st.n < 3 ? '合成まで' + (3 - st.n) + '枚' : '合成', () => fuse(st.k), canFuse(st), GOLD); btn('G', '捨てる', () => askDiscard('c:' + st.t + ':' + st.lv, cardGain(st), () => dropCard(st.k)), bench && !fav, RED); favBtn(); } }
      else if (it.f) { const f = it.f, on = f === curFam(); btn('E', on ? '連れている' : '連れていく', cz.act, !on); favBtn(); if (f.t !== 'bird') btn('G', '手放して素材にする', () => askDiscard('f:' + f.t, famGain(f), () => dropFam(f)), bench && !on && !fav, RED); } }
    if (!held && !it) txt('一覧から選ぶと、ここに「できること」が出ます', RX + 4, ACY + 14, '#8a8098', 11);
    // まとめて合成：見出しの右
    if (etab === 1 && bench && !held) { const fs = stacks.filter(canFuse), n = fs.reduce((a, q) => a + (q.n / 3 | 0), 0); if (n) { const x2 = RX + 284, ci = cells.length, w2 = W - 214 - 296; cells.push({ x: x2, y: Y0 + 6, w: w2, h: 22, now: 1, bk: 'all', act: () => { confirmD = { ic: 'fuse', gain: {}, n, init: 1, title: '同じカード3枚ずつを、上のカード1枚にまとめますか？', yes: 'まとめる', ok: fuseAll }; SFX.pick(); } }); box(x2, Y0 + 6, w2, 22, sel(ci), 'rgba(255,200,90,.3)'); txt('まとめて合成（' + n + '回）', x2 + 6, Y0 + 21, '#fff4dc', 11); } } }
  craftCells = cells;
  if (!keep) { if (found < 0 && want) { found = cells.findIndex(c => sameCell(c, want)); if (found < 0 && want.now) { const q = cell1(); found = q ? cells.indexOf(q) : Math.max(0, cells.findIndex(c => !c.now && selLast && c.x === selLast.x && c.y === selLast.y)); } } if (found >= 0) craftSel = found; if (craftSel >= cells.length) craftSel = cells.length - 1; }
  const backC = cells[craftSel];
  // 捨てる前の確かめ：捨てるものの絵 → 手に入る素材。✓で捨てる、✕（はじめはこちらを選んでいる）でやめる
  if (confirmD) {
    cells.length = 0; g.fillStyle = 'rgba(8,6,14,.72)'; g.fillRect(0, 0, VW, VH);
    const bw = 340, bh = 140, bx = (VW - bw) / 2, by = (VH - bh) / 2 - 6; g.fillStyle = '#1e1a2a'; g.fillRect(bx, by, bw, bh); g.strokeStyle = '#e07a6a'; g.lineWidth = 2; g.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
    txt(confirmD.title || '捨てて、下の素材にしますか？（元には戻せません）', VW / 2, by + 20, '#ffffff', 12, 'center'); const ic = confirmD.ic, fu = ic === 'fuse', by0 = by; { const by = by0 + 20; if (fu) { for (let k = 0; k < 3; k++) drawCard(g, { t: 'fire', lv: 1 }, bx + 98 + k * 8, by + 12, 1); g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(bx + 158, by + 22); g.lineTo(bx + 170, by + 29); g.lineTo(bx + 158, by + 36); g.fill(); drawCard(g, { t: 'fire', lv: 2 }, bx + 186, by + 12, 1); } else {
    if (ic.startsWith('c:')) { const [, t, lv] = ic.split(':'); drawCard(g, { t, lv: +lv }, bx + 20, by + 14, 1); } else glyph(g, ic, bx + 16, by + 14, 2);
    trashIcon(bx + 56, by + 22, 20, 20); g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(bx + 84, by + 24); g.lineTo(bx + 94, by + 30); g.lineTo(bx + 84, by + 36); g.closePath(); g.fill();
    { let xx = bx + 104; for (const [k, n] of Object.entries(confirmD.gain)) { icon(k, xx, by + 22); g.fillStyle = '#9fe08a'; g.fillRect(xx + 17, by + 29, 4, 1); g.fillRect(xx + 18.5, by + 27.5, 1, 4); digitsC(n, xx + 23, by + 31, '#9fe08a'); xx += 23 + String(n).length * 5 + 8; } } } }
    const B = [{ ok: 1, x: bx + 40, col: fu ? 'rgba(255,200,90,.3)' : 'rgba(224,122,106,.3)', t: confirmD.yes || '捨てる' }, { ok: 0, x: bx + 180, col: 'rgba(255,255,255,.08)', t: 'やめる' }];
    if (confirmD.init) { confirmD.init = 0; confirmD.back = backC; craftSel = fu ? 0 : 1; } craftSel = Math.min(craftSel, 1);
    B.forEach(o => { const ci = cells.length; cells.push({ x: o.x, y: by + 92, w: 120, h: 32, now: 1, bk: 'cf' + o.ok, act: () => { const d = confirmD; confirmD = null; selWant = d.back; if (o.ok) d.ok(); else SFX.pick(); } }); const on = ci === craftSel; box(o.x, by + 92, 120, 32, on, o.col); txt(o.t, o.x + 60, by + 113, on ? '#ffffff' : '#c8c0d8', 14, 'center'); });
  }
  const c = cells[craftSel]; if (c && !c.ghost && !c.now) { keycap(c.x + c.w - 12, c.y + c.h - 12, 'E'); if (held) drawCard(g, held, c.x + c.w - 10, c.y - 18, .8); }
};
craftKey = function (k) {
  const cur = craftCells[craftSel];
  const mv = (dx, dy) => { if (!cur) return; const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2; let best = -1, bd = 1e9; craftCells.forEach((c, i) => { if (i === craftSel) return; const ex = c.x + c.w / 2 - cx, ey = c.y + c.h / 2 - cy; if (dx && Math.sign(ex) !== dx) return; if (dy && Math.sign(ey) !== dy) return; if (dx && Math.abs(ex) < 4) return; if (dy && Math.abs(ey) < 4) return; const d = dx ? Math.abs(ex) + Math.abs(ey) * 2.5 : Math.abs(ey) + Math.abs(ex) * 1.2; if (d < bd) { bd = d; best = i; } }); if (best >= 0) craftSel = best; };
  if (k === 'arrowleft' || k === 'a') mv(-1, 0); else if (k === 'arrowright' || k === 'd') mv(1, 0);
  else if (k === 'arrowup' || k === 'w') mv(0, -1); else if (k === 'arrowdown' || k === 's') mv(0, 1);
  else if (k === 'e' || k === ' ' || k === 'enter') { if (cur) cur.act(); }
  else if ((k === 'f' || k === 'g' || k === 'r') && !confirmD) { const b = craftCells.find(c => c.hot === k.toUpperCase()); if (b) b.act(); else SFX.clank(); }
  else if (['escape', 'q', 'i', 'tab'].includes(k)) { if (confirmD) { selWant = confirmD.back; confirmD = null; SFX.pick(); return; } if (held && k === 'q') { S.inv.cards.push(held); held = null; SFX.pick(); return; } closeEquip(); } // カードを持っていたら、Qはまずカードを戻す
};

// 体力のランプ：数が増えたら間隔を詰め、12個を超えたら2段、24個を超えたら「ランプ×数字」にする（上の真ん中のボスの体力の帯に重ならないように）
function drawLamps(hp, max, x, y) {
  hp = Math.max(0, Math.ceil(hp));
  // 体力がとても多いときは、ランタンの油の入ったガラス管で見せる（数字は出さない）。1目盛りがランプ1つ
  if (max > 24) {
    const low = hp <= max * .3, W = Math.min(180, max * 5), u = W / max, bx = x + 18, by = y + 4;
    drawLamps.trail = Math.max(hp, (drawLamps.trail == null || drawLamps.trail > max ? hp : drawLamps.trail) - 6 * (1 / 60)); const tr = Math.min(max, drawLamps.trail);
    icon(hp > 0 ? 'lamp_on' : 'lamp_off', x, y);
    g.fillStyle = '#1a1620'; g.fillRect(bx - 2, by - 2, W + 4, 12); g.fillStyle = '#3a3448'; g.fillRect(bx - 1, by - 1, W + 2, 10);
    g.fillStyle = '#0e0c14'; g.fillRect(bx, by, W, 8);
    g.fillStyle = 'rgba(255,240,220,.55)'; g.fillRect(bx, by, tr * u, 8); // さっき減った分（白く残って、ゆっくり消える）
    const blink = low && (time * 4 | 0) % 2; g.fillStyle = blink ? '#ff5a4a' : low ? '#e07a3a' : '#f0a030'; g.fillRect(bx, by, hp * u, 8);
    g.fillStyle = blink ? '#ffb0a0' : '#ffe29a'; g.fillRect(bx, by, hp * u, 2); // 油の表面の光
    if (hp > 0) { const wob = Math.sin(time * 6) * .8; g.fillStyle = 'rgba(255,250,220,.8)'; g.fillRect(bx + hp * u - 1, by + 1 + wob, 1, 5); }
    const step = u >= 4 ? 1 : 5; g.fillStyle = 'rgba(10,8,16,.7)'; for (let k = step; k < max; k += step) g.fillRect(bx + Math.round(k * u), by + (k % 5 ? 5 : 3), 1, k % 5 ? 3 : 5);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(bx, by + 1, W, 1);
    return;
  }
  const rows = max > 12 ? 2 : 1, perRow = Math.ceil(max / rows), per = perRow <= 6 ? 16 : Math.max(8, Math.min(12, Math.floor(140 / perRow)));
  for (let k = 0; k < max; k++) { const r = k < perRow ? 0 : 1, c = r ? k - perRow : k; icon(k < hp ? 'lamp_on' : 'lamp_off', x + c * per + r * per / 2, y + r * 11); }
}
// 選んだ物の性能を絵で見せる：威力（星）・届く距離（矢印）・速さ（羽）の棒。装備中の同じ種類と比べて▲▼
// 使い魔の系統と効き方の小さな絵
function catIcon(cat, x, y) {
  g.fillStyle = FAM_CAT_COL[cat];
  if (cat === 'attack') { g.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, rr = q % 2 ? 2.5 : 6; g.lineTo(x + 6 + Math.cos(a) * rr, y + 6 + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  else if (cat === 'guard') { g.beginPath(); g.moveTo(x + 1, y + 1); g.lineTo(x + 11, y + 1); g.lineTo(x + 11, y + 6); g.lineTo(x + 6, y + 12); g.lineTo(x + 1, y + 6); g.closePath(); g.fill(); }
  else { g.strokeStyle = FAM_CAT_COL[cat]; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 14; k++) { const a = k * .55, rr = k * .45; g.lineTo(x + 6 + Math.cos(a) * rr, y + 6 + Math.sin(a) * rr); } g.stroke(); }
}
function effIcon(eff, x, y) {
  if (eff === 'shock' || eff === 'elec') { g.fillStyle = '#fff07a'; g.beginPath(); g.moveTo(x + 7, y); g.lineTo(x + 2, y + 7); g.lineTo(x + 6, y + 7); g.lineTo(x + 4, y + 12); g.lineTo(x + 10, y + 5); g.lineTo(x + 6, y + 5); g.closePath(); g.fill(); }
  else if (eff === 'web') { g.strokeStyle = '#e8e8f8'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 4; k++) { const a = k * .785; g.moveTo(x + 6 - Math.cos(a) * 6, y + 6 - Math.sin(a) * 6); g.lineTo(x + 6 + Math.cos(a) * 6, y + 6 + Math.sin(a) * 6); } g.stroke(); g.beginPath(); g.arc(x + 6, y + 6, 3.5, 0, 7); g.stroke(); }
  else if (eff === 'ring') { g.fillStyle = '#ffd890'; g.beginPath(); g.moveTo(x + 2, y + 9); g.quadraticCurveTo(x + 3, y + 1, x + 6, y + 1); g.quadraticCurveTo(x + 9, y + 1, x + 10, y + 9); g.fill(); g.fillRect(x + 1, y + 8.5, 10, 1.5); g.beginPath(); g.arc(x + 6, y + 11, 1.3, 0, 7); g.fill(); }
  else if (eff === 'root') { g.lineWidth = 2; for (const [s, c] of [[0, '#8a6a3a'], [1, '#7ab04a']]) { g.strokeStyle = c; g.lineWidth = s ? .8 : 2.4; g.beginPath(); for (const o of [2, 6, 10]) { g.moveTo(x + o, y + 12); g.quadraticCurveTo(x + o + 3, y + 7, x + o - 1, y + 2); } g.stroke(); } }
  else if (eff === 'ink') { g.fillStyle = '#7a68b8'; g.beginPath(); g.moveTo(x + 6, y); g.quadraticCurveTo(x + 12, y + 7, x + 6, y + 9); g.quadraticCurveTo(x, y + 7, x + 6, y); g.fill(); g.beginPath(); g.ellipse(x + 6, y + 10, 6, 2, 0, 0, 7); g.fill(); }
  else if (eff === 'conf') { for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#c8a0ff' : '#ffd27a'; g.beginPath(); g.arc(x + 6 + Math.cos(k * 2.1) * 4, y + 6 + Math.sin(k * 2.1) * 4, 2.2, 0, 7); g.fill(); } }
  else if (eff === 'ice') { g.strokeStyle = '#bfe8ff'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 3; k++) { const a = k * 1.047; g.moveTo(x + 6 - Math.cos(a) * 6, y + 6 - Math.sin(a) * 6); g.lineTo(x + 6 + Math.cos(a) * 6, y + 6 + Math.sin(a) * 6); } g.stroke(); }
  else if (eff === 'feather') { g.fillStyle = '#e8d0a0'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + 11, y + 2 + k * 4); g.lineTo(x + 3, y + 1 + k * 4); g.lineTo(x + 3, y + 4 + k * 4); g.closePath(); g.fill(); } }
  else if (eff === 'bomb') { g.fillStyle = '#5a5a6a'; g.beginPath(); g.arc(x + 5, y + 8, 4, 0, 7); g.fill(); g.fillStyle = '#ffd166'; g.fillRect(x + 8, y + 1, 3, 3); }
  else if (eff === 'duo') { effIcon('fire', x - 2, y); g.save(); g.translate(x + 5, y + 3); g.scale(.7, .7); effIcon('ice', 0, 0); g.restore(); }
  else if (eff === 'dawn') { g.fillStyle = '#ffd166'; g.beginPath(); g.arc(x + 6, y + 9, 4, Math.PI, 0); g.fill(); for (let k = 0; k < 5; k++) { const a = Math.PI + k * .785; g.fillRect(x + 5.3 + Math.cos(a) * 6, y + 8 + Math.sin(a) * 6, 1.6, 1.6); } }
  else if (eff === 'time') { timeIcon(x, y, '#ffe29a'); }
  else if (eff === 'sonic') { g.strokeStyle = '#c8a0ff'; g.lineWidth = 1.5; for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(x + 2, y + 6, k * 3, -.8, .8); g.stroke(); } }
  else if (eff === 'fire') { g.fillStyle = '#ff8a3d'; g.beginPath(); g.moveTo(x + 6, y); g.quadraticCurveTo(x + 12, y + 7, x + 6, y + 12); g.quadraticCurveTo(x, y + 7, x + 6, y); g.fill(); g.fillStyle = '#ffd166'; g.fillRect(x + 5, y + 6, 2, 4); }
  else if (eff === 'block') { g.strokeStyle = '#9fe08a'; g.lineWidth = 2; g.beginPath(); g.arc(x + 6, y + 6, 5, 0, 7); g.moveTo(x + 2.5, y + 9.5); g.lineTo(x + 9.5, y + 2.5); g.stroke(); }
  else if (eff === 'reduce') { g.fillStyle = '#9fe08a'; g.beginPath(); g.moveTo(x + 6, y + 12); g.lineTo(x + 1, y + 6); g.lineTo(x + 4, y + 6); g.lineTo(x + 4, y); g.lineTo(x + 8, y); g.lineTo(x + 8, y + 6); g.lineTo(x + 11, y + 6); g.closePath(); g.fill(); }
}
// 一体だけ／周り全部
function rangeIcon(R, x, y) { g.strokeStyle = '#9fd8ec'; g.fillStyle = '#9fd8ec'; g.lineWidth = 1.5; if (!R) { g.beginPath(); g.arc(x + 6, y + 6, 2.5, 0, 7); g.fill(); g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + 3, y + 6); g.moveTo(x + 9, y + 6); g.lineTo(x + 12, y + 6); g.stroke(); } else { const k = Math.min(6, 2 + R / 25); g.beginPath(); g.arc(x + 6, y + 6, k, 0, 7); g.stroke(); for (let q = 0; q < 3; q++) g.fillRect(x + 6 + Math.cos(q * 2.1) * (k - 2.5) - 1, y + 6 + Math.sin(q * 2.1) * (k - 2.5) - 1, 2, 2); } }
function timeIcon(x, y, col) { g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 6, y + 6, 5, 0, 7); g.moveTo(x + 6, y + 6); g.lineTo(x + 6, y + 3); g.moveTo(x + 6, y + 6); g.lineTo(x + 9, y + 7); g.stroke(); }
// 使い魔の性能：系統の絵と、伸び方の棒（強化で伸びるものは右に小さな上向き矢印）
// いまの面の雑魚に、元の時間の何割が効くか
const ccEff = t => 1 / (1 + ccRes(false) / famPrc(t));
// 貫き：盾を突き抜ける矢
function prcIcon(x, y) { g.strokeStyle = '#8a7a90'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 6, y + 1); g.lineTo(x + 11, y + 1); g.lineTo(x + 11, y + 7); g.lineTo(x + 8, y + 11); g.lineTo(x + 5, y + 7); g.lineTo(x + 5, y + 1); g.closePath(); g.stroke(); g.fillStyle = '#ff9ad8'; g.fillRect(x, y + 5, 9, 2); g.beginPath(); g.moveTo(x + 13, y + 6); g.lineTo(x + 8, y + 3); g.lineTo(x + 8, y + 9); g.closePath(); g.fill(); }
function famStats(t, x, y, w) {
  const D = FAMDEF[t]; if (!D) return; catIcon(D.cat, x, y + 1); effIcon(D.def || D.ic || D.eff, x + 16, y + 1);
  const items = [];
  const up = (on) => on;
  if (D.cat === 'hinder') { rangeIcon(D.R, x, y + 17); if (D.R) numTxt(String(D.R), x + 14, y + 25, '#cfeaf4'); items.push(['dur', famShow(t) / 8, 1, '#c8a0ff'], ['prc', famPrc(t) / 12, 1, '#ff9ad8'], ['spd', famFly(t) / 400, 1, '#9fe08a'], ['frq', 1 / D.cd / (1 / 1.2), 0, '#ffd27a']); }
  else if (D.cat === 'attack') items.push(['rng', D.R, 0, 0], ['pow', Math.min(1, Math.log10(1 + D.pow * famPow(t) * famMul(t)) / 6), 1, '#ff9a4d'], ['spd', famFly(t) / 400, 1, '#9fe08a'], ['frq', famSpd(t) / D.cd / (1 / 1.2), 1, '#ffd27a']);
  else items.push(['def', famDef(t), 1, '#9fe08a'], ['pow', Math.min(1, Math.log10(1 + D.pow * famPow(t) * famMul(t)) / 6), 1, '#ff9a4d'], ['spd', famFly(t) / 400, 1, '#9fe08a'], ...(D.heal ? [['heal', 6 / (D.heal / (1 + .04 * famLv(t))), 1, '#ff8aa0']] : []));
  const cw = (w - 34) / 2;
  items.forEach(([k, v, grows, col], i) => {
    const bx = x + 34 + (i % 2) * cw, by = y + (i / 2 | 0) * 16;
    if (k === 'rng') { rangeIcon(v, bx, by); if (v) numTxt(String(v), bx + 15, by + 8, '#cfeaf4'); return; }
    if (k === 'prc') prcIcon(bx, by); else if (k === 'heal') { g.fillStyle = '#ff6a8a'; g.fillRect(bx + 1, by + 3, 4, 4); g.fillRect(bx + 7, by + 3, 4, 4); g.fillRect(bx + 2, by + 5, 8, 4); g.fillRect(bx + 4, by + 9, 4, 2); } else if (k === 'dur') timeIcon(bx, by, '#c8a0ff'); else if (k === 'frq') { g.fillStyle = '#ffd27a'; for (let q = 0; q < 3; q++) g.fillRect(bx + q * 4, by + 3, 2, 7); } else if (k === 'def') effIcon(D.def, bx, by); else statIcon(k, bx, by);
    const bw = cw - 70; g.fillStyle = '#2a2436'; g.fillRect(bx + 15, by + 3, bw, 6); g.fillStyle = col; g.fillRect(bx + 15, by + 3, Math.max(2, bw * Math.min(1, v)), 6);
    if (k === 'dur') { g.fillStyle = 'rgba(20,14,30,.72)'; const f0 = Math.max(2, bw * Math.min(1, v)); g.fillRect(bx + 15 + f0 * ccEff(t), by + 3, f0 * (1 - ccEff(t)), 6); }
    if (k === 'def') { const m = D.max || .6; g.fillStyle = 'rgba(159,224,138,.25)'; g.fillRect(bx + 15 + bw * v, by + 3, bw * (m - v), 6); g.fillStyle = '#ffffff'; g.fillRect(bx + 15 + bw * m, by + 1, 1, 10); }
    // 数字：効く時間（秒）・飛ぶ速さ（点/秒）・間隔（秒）・威力・守り（%）
    const num = k === 'heal' ? (D.heal / (1 + .04 * famLv(t))).toFixed(1) + 's' : k === 'def' ? Math.round(v * 100) + '-' + Math.round((D.max || .6) * 100) + '%' : k === 'prc' ? famPrc(t).toFixed(1) : k === 'dur' ? (famShow(t) * ccEff(t)).toFixed(1) + 's' : k === 'spd' ? String(Math.round(famFly(t))) : k === 'frq' ? (D.cd / famSpd(t)).toFixed(1) + 's' : fmtN(D.pow * famPow(t) * famMul(t));
    const nw = numTxt(num, bx + bw + 19, by + 8, '#ffe29a');
    if (grows) { const ax = bx + bw + 22 + nw; g.fillStyle = '#9fe08a'; g.beginPath(); g.moveTo(ax + 3, by + 2); g.lineTo(ax, by + 7); g.lineTo(ax + 6, by + 7); g.closePath(); g.fill(); }
  });
}
// 小さな数字（3×5の点）。数字のほか . k m % s を書ける。大きな数は 12.3k・4.5m のように縮める
const NUMG = { b: '100100110101110', '.': '000000000000010', k: '100100101110101', m: '000110111101101', '%': '101001010100101', s: '000011010001110', '-': '000000111000000' };
function numTxt(str, x, y, col) { g.fillStyle = col; let xx = x; for (const ch of String(str)) { const d = /[0-9]/.test(ch) ? DIG[+ch] : NUMG[ch]; if (d) for (let k = 0; k < 15; k++) if (d[k] === '1') g.fillRect(xx + (k % 3), y + (k / 3 | 0) - 2, 1, 1); xx += ch === '.' ? 3 : 5; } return xx - x; }
const fmtN = v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'm' : v >= 1e4 ? (v / 1e3).toFixed(v >= 1e5 ? 0 : 1) + 'k' : v >= 100 ? String(Math.round(v)) : v >= 10 ? (Math.round(v * 10) / 10).toFixed(v >= 10 ? 0 : 1) : (Math.round(v * 10) / 10).toFixed(1);
function statIcon(k, x, y) {
  if (k === 'pow') { g.fillStyle = '#ff9a4d'; g.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, rr = q % 2 ? 2.5 : 6; g.lineTo(x + 6 + Math.cos(a) * rr, y + 6 + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  if (k === 'rng') { g.fillStyle = '#9fd8ec'; g.fillRect(x, y + 5, 9, 2); g.beginPath(); g.moveTo(x + 12, y + 6); g.lineTo(x + 8, y + 2); g.lineTo(x + 8, y + 10); g.closePath(); g.fill(); }
  if (k === 'spd') { g.fillStyle = '#9fe08a'; g.beginPath(); g.moveTo(x + 2, y + 11); g.quadraticCurveTo(x + 3, y + 1, x + 12, y + 1); g.quadraticCurveTo(x + 9, y + 9, x + 2, y + 11); g.fill(); g.fillStyle = '#2a2230'; g.fillRect(x + 4, y + 6, 5, 1); }
}
function drawInfo(info, x, y, w) {
  g.fillStyle = 'rgba(10,8,16,.85)'; g.fillRect(x, y, w, 36); g.strokeStyle = 'rgba(255,210,122,.35)'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, 35);
  if (info.w) {
    const it = info.w, W = WEAPONS[it.id], f = fx(it); glyph(g, it.id, x + 4, y + 2, 2);
    const cur = W.t === 'melee' ? wOf('melee') : (wOf('right') && wOf('right') !== it ? wOf('right') : wOf('left'));
    const val = (q, k) => { const Q = WEAPONS[q.id], fq = fx(q), shots = Q.t === 'melee' ? fq.vol : fq.vol * fq.fan * fq.para * (Q.twin || 1) * (Q.pellets || 1); return k === 'pow' ? wDmg(q) * shots : k === 'rng' ? wRange(Q) : 1 / Q.cd; };
    const MAXV = { pow: Math.max(60, ...Object.keys(WEAPONS).filter(id => WEAPONS[id].tier <= Math.max(5, tierMax(STAGE) + 1)).map(id => WEAPONS[id].dmg * (WEAPONS[id].pellets || 1) * (WEAPONS[id].twin || 1))) * 1.2, rng: 380, spd: 1 / .1 };
    ['pow', 'rng', 'spd'].forEach((k, i) => {
      const bx = x + 42 + i * ((w - 50) / 3), bw = (w - 50) / 3 - 58, v = val(it, k), fr = k === 'pow' ? Math.sqrt(Math.min(1, v / MAXV.pow)) : Math.min(1, v / MAXV[k]);
      // 数字：威力＝一回押したときの合計ダメージ、射程＝点（ドット）、速さ＝一秒に何回
      numTxt(k === 'spd' ? (Math.round(v * 10) / 10).toFixed(1) : fmtN(v), bx + bw + 28, y + 20, k === 'pow' ? '#ffd0a8' : k === 'rng' ? '#cfeaf4' : '#d8f4cc');
      statIcon(k, bx, y + 12); g.fillStyle = '#2a2436'; g.fillRect(bx + 15, y + 15, bw, 6); g.fillStyle = k === 'pow' ? '#ff9a4d' : k === 'rng' ? '#9fd8ec' : '#9fe08a'; g.fillRect(bx + 15, y + 15, Math.max(2, bw * fr), 6);
      if (cur && cur !== it && !info.eq) { const c2 = val(cur, k); if (Math.abs(v - c2) > c2 * .03) { const up = v > c2; g.fillStyle = up ? '#9fe08a' : '#e07a6a'; g.beginPath(); if (up) { g.moveTo(bx + bw + 20, y + 14); g.lineTo(bx + bw + 16, y + 20); g.lineTo(bx + bw + 24, y + 20); } else { g.moveTo(bx + bw + 20, y + 22); g.lineTo(bx + bw + 16, y + 16); g.lineTo(bx + bw + 24, y + 16); } g.closePath(); g.fill(); } }
    });
    if (k2(W)) drawCostList(W.cost, x + w - 40, y + 4);
    // 素で纏う効果（上位の種類）：小さなカードの絵と Lv
    let ix = x + 42; if (W.innate) { const o = W.innate(W.tier); for (const [t2, lv2] of Object.entries(o)) { g.save(); g.translate(ix, y + 26); g.scale(.75, .75); cardMini(g, t2, lv2); g.restore(); g.strokeStyle = '#ffd27a'; g.lineWidth = 1; g.strokeRect(ix - .5, y + 25.5, 13, 13); ix += 16; } if (W.shield) { txt('無効 ' + wardPct(shieldLv(W.tier)) + '%', ix, y + 36, '#7ae0c0', 11); ix += 62; } }
    // おまけのエンチャント（紫の縁）
    if (it.bonus && it.bonus.length) { ix += 4; for (const b of it.bonus) { g.save(); g.translate(ix, y + 26); g.scale(.75, .75); cardMini(g, b.t, b.lv); g.restore(); g.strokeStyle = '#d080ff'; g.lineWidth = 1; g.strokeRect(ix - .5, y + 25.5, 13, 13); ix += 16; } }
  } else if (info.card) { const [ct, cl] = [info.card.t, +info.card.lv]; drawCard(g, info.card, x + 6, y + 2, 1); txt(cName(ct + ':' + cl), x + 40, y + 15, '#ffe29a', 12); txt(info.onFam ? cDescF(ct, cl) : cDesc(ct, cl), x + 40, y + 29, '#d8d0e6', 11); }
  else if (info.dex) { if (window.drawDexInfo) drawDexInfo(info.dex, x, y, w); }
  else if (info.fam) { const V0 = FAMV; FAMV = info.fo || null; glyph(g, 'f:' + info.fam, x + 4, y + 2, 2); const L = famLv(info.fam), bn = info.fo ? info.fo.bonus : []; g.fillStyle = '#9fe08a'; g.fillRect(x + 42, y + (bn.length ? 9 : 15), 7, 2); g.fillRect(x + 44.5, y + (bn.length ? 6.5 : 12.5), 2, 7); digitsC(L, x + 52, y + (bn.length ? 12 : 18), '#ffe29a');
    bn.forEach((b, q) => { const bx = x + 39 + q * 12, by = y + 20; g.save(); g.translate(bx, by); g.scale(.66, .66); cardMini(g, b.t, b.lv); g.restore(); g.strokeStyle = '#d080ff'; g.lineWidth = 1; g.strokeRect(bx - .5, by - .5, 11.5, 11.5); }); famStats(info.fam, x + 78, y + 4, w - 82); FAMV = V0; const t1 = famDesc(info.fam); g.fillStyle = 'rgba(10,8,16,.92)'; g.fillRect(x, y - 16, w, 15); if (t1) txt(t1, x + 5, y - 5, '#ffe29a', 10); }
}
const k2 = W => !!W.cost;
// 落ちている武器・カードは2倍の大きさで、段階や種類の色で光らせる
window.bigPickup = k => { if (k.startsWith('w:') && WEAPONS[k.slice(2)]) { const c = TIER_COL[WEAPONS[k.slice(2)].tier] || '#a07850'; return { col: 'rgba(' + parseInt(c.slice(1, 3), 16) + ',' + parseInt(c.slice(3, 5), 16) + ',' + parseInt(c.slice(5, 7), 16) + ',A)' }; } if (k.startsWith('f:')) return { col: 'rgba(200,255,200,A)' }; return null; };
// ================= 画面の下の表示 =================
drawHUD = function () {
  g.fillStyle = 'rgba(216,208,230,.35)'; g.font = '8px monospace'; g.textAlign = 'right'; g.fillText('v32.2', VW - 4, 34); if (S.debug) { g.fillStyle = '#ff6a6a'; g.fillText('DEBUG', VW - 32, 34); } g.textAlign = 'start';
  if (!window.TOUCH && mode === 'play') drawMenuButton();
  drawLamps(girl.hp, girl.maxHp, 8, 8);
  let hx = 6; const hy = VH - 38;
  const famOk = bird.st !== 'broken' && bird.st !== 'wind' && !!curFam();
  for (const [slot, key] of [['melee', 'Z'], ['right', 'X'], ['left', 'C'], ['fam', 'Q']]) {
    const w = slot === 'fam' ? null : wOf(slot), ok = slot === 'fam' ? famOk : !!w, sw = 44;
    g.fillStyle = 'rgba(10,10,18,.9)'; g.fillRect(hx, hy, sw, 32); g.strokeStyle = ok ? 'rgba(255,210,122,.35)' : 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.strokeRect(hx + .5, hy + .5, sw - 1, 31);
    if (slot === 'fam') { if (famOk) { const cf = curFam(); glyph(g, 'f:' + cf.t, hx + 6, hy + 8); cf.ench.forEach((c, k) => { if (c) { g.fillStyle = CARD_COL[c.t]; g.fillRect(hx + sw - 8, hy + 3 + k * 7, 5, 6); } }); if (cf.lv) digitsC(cf.lv, hx + 26, hy + 27, '#9fe08a'); } if (famOk && bird.cd > 0) { g.fillStyle = 'rgba(10,10,18,.65)'; g.fillRect(hx + 1, hy + 1, sw - 2, 30 * Math.min(1, bird.cd / FAM_CD[S.eq.fam])); } }
    else if (w) {
      const W = WEAPONS[w.id], f = fx(w), cost = W.cost && !f.inf ? W.cost : null, shots = cost ? Math.min(99, Math.min(...Object.entries(cost).map(([k, n]) => Math.floor(matN(k) / n))) * (W.per || 1) + (w.left || 0)) : -1;
      glyph(g, w.id, hx + 4, hy + 8); if (shots === 0) { g.fillStyle = 'rgba(10,10,18,.6)'; g.fillRect(hx + 4, hy + 8, 16, 16); }
      if (shots >= 0) digitsC(shots, hx + 22, hy + 16, shots === 0 ? '#e07a6a' : '#ffe29a');
      else if (f.inf) { g.strokeStyle = '#ffe8a0'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(hx + 25, hy + 15, 3, 2, 0, 0, 7); g.ellipse(hx + 31, hy + 15, 3, 2, 0, 0, 7); g.stroke(); }
      w.ench.forEach((c, k) => { if (c) { g.fillStyle = CARD_COL[c.t]; g.fillRect(hx + sw - 8, hy + 3 + k * 7, 5, 6); } });
      if (w.lv) digitsC(w.lv, hx + 22, hy + 27, '#9fe08a');
      const cd = slot === 'right' ? girl.cdR : slot === 'left' ? girl.cdL : girl.atkCd, cdMax = W.cd;
      if (cd > 0) { g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(hx + 1, hy + 30, (sw - 2) * Math.min(1, cd / cdMax), 1); }
      if (S.noAmmo && S.noAmmo.slot === slot) { g.strokeStyle = '#e07a6a'; g.lineWidth = 2; g.strokeRect(hx + 1, hy + 1, sw - 2, 30); }
    }
    keycap(hx - 3, hy - 10, key, ok ? 1 : .5);
    hx += sw + 8;
  }
  let rx = VW - 6; const ry = VH - 22;
  const box = (draw) => { rx -= 22; g.fillStyle = 'rgba(10,10,18,.85)'; g.fillRect(rx, ry - 2, 20, 20); draw(rx + 2, ry); };
  const mat = (name, n) => { const sw = 18 + String(n).length * 5 + 4; rx -= sw + 2; g.fillStyle = 'rgba(10,10,18,.85)'; g.fillRect(rx, ry - 2, sw, 20); icon(name, rx + 2, ry); digitsC(n, rx + 19, ry + 9, '#ffe29a'); };
  if (S.windKey) box((x, y) => icon('windkey', x, y));
  if (S.crank) box((x, y) => drawCrank(x + 8, y + 9, .7));
  if (S.spring) box((x, y) => icon('spring', x, y)); if (S.frame) box((x, y) => icon('frame', x, y));
  if (S.hasKey) box((x, y) => g.drawImage(IMG.icons, 16, 0, 16, 16, x, y, 16, 16));
  if (girl.hasGear) box((x, y) => g.drawImage(IMG.icons, 0, 0, 16, 16, x, y, 16, 16));
  for (const m of ['core', 'goldgear', 'powder', 'wood', 'nail', 'gear']) if (matN(m)) mat(m, matN(m));
  if (mode !== 'craft') S.notes.slice(0, 3).forEach((n, i) => { n.t += 1 / 60; const a = Math.min(1, n.t * 4, (3 - n.t) * 2); if (a <= 0) return; const x = VW - 44, y = 40 + i * 40; g.globalAlpha = a; g.fillStyle = 'rgba(26,21,32,.9)'; g.fillRect(x, y, 36, 36); g.strokeStyle = '#ffd27a'; g.strokeRect(x + .5, y + .5, 35, 35); if (/^c:/.test(n.icon)) { const [, t, lv] = n.icon.split(':'); drawCard(g, { t, lv: +lv || 1 }, x + 6, y + 2, 1); } else glyph(g, n.icon, x + 2, y + 2, 2); g.globalAlpha = 1; });
  S.notes = S.notes.filter(n => n.t < 3);
  if (HOOK.hud) HOOK.hud();
  const b = enemies.find(n => n.kind === 'boss');
  if (b && S.bossLock && b.st !== 'dying') bossBarDraw(b.hp / b.maxHp, '#8e2233');
  const m = enemies.find(n => FOES[n.kind] && (FOES[n.kind].mid || FOES[n.kind].boss) && n.st !== 'sleep' && n.hp > 0);
  if (m && m.twin) twinBars(m); else if (m) { bossBarDraw(m.hp / m.maxHp, FOES[m.kind].boss ? '#8e2233' : '#b8742e', FOES[m.kind].boss ? 10 : 24); if (FOES[m.kind].bars) FOES[m.kind].bars(m); }
};
const MENU_BTN = { x: VW - 58, y: 3, w: 54, h: 22 };
function drawMenuButton() {
  const b = MENU_BTN; g.fillStyle = 'rgba(26,21,32,.9)'; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = 'rgba(255,210,122,.6)'; g.lineWidth = 1; g.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1);
  const x = b.x + 5, y = b.y + 4; g.fillStyle = '#7c5232'; g.fillRect(x, y + 4, 16, 11); g.fillStyle = '#5a3a22'; g.fillRect(x, y + 4, 16, 5); g.fillStyle = '#a8752e'; g.fillRect(x + 7, y + 7, 3, 3); g.strokeStyle = '#5a3a22'; g.lineWidth = 2; g.beginPath(); g.arc(x + 8, y + 4, 5, Math.PI, 0); g.stroke();
  keycap(b.x + 30, b.y + 3, 'I');
}
// 二体組の中ボス：体力の帯を二本ならべる（左＝赤い方、右＝青い方）。倒れた方は灰色に×、残って怒っている方は点滅する
function twinBars(m) {
  const [a, b] = m.tint ? [m.twin, m] : [m, m.twin], y = 24, w = 98;
  [[a, '#d0404a', '#f0a0a0'], [b, '#4a80d8', '#a8ccf4']].forEach(([n, c, c2], i) => { const x = VW / 2 - 102 + i * 106, dead = n.hp <= 0, mad = !dead && n.twin.hp <= 0;
    g.fillStyle = 'rgba(10,10,18,.75)'; g.fillRect(x, y, w, 8); g.fillStyle = dead ? '#4a4658' : mad && (time * 6 | 0) % 2 ? c2 : c; g.fillRect(x + 2, y + 2, dead ? w - 4 : (w - 4) * Math.max(0, n.hp / n.maxHp), 4);
    g.fillStyle = dead ? '#6a6478' : c2; g.fillRect(i ? x + w - 1 : x - 2, y - 1, 3, 10); if (dead) { g.strokeStyle = '#c8c0d8'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + w / 2 - 4, y); g.lineTo(x + w / 2 + 4, y + 8); g.moveTo(x + w / 2 + 4, y); g.lineTo(x + w / 2 - 4, y + 8); g.stroke(); } }); }
function bossBarDraw(f, col, y = 10) { g.fillStyle = 'rgba(10,10,18,.75)'; g.fillRect(VW / 2 - 102, y, 204, 8); g.fillStyle = col; g.fillRect(VW / 2 - 100, y + 2, 200 * Math.max(0, f), 4); g.fillStyle = '#e8b85a'; g.fillRect(VW / 2 - 104, y - 1, 3, 10); g.fillRect(VW / 2 + 101, y - 1, 3, 10); }

// ================= デバッグ =================
// デバッグ（1面の牢の中だけ。コマンドは game.js）：遊んで進んだセーブに近い強さにする。
// 体力39・足の速さ36・飛竜レベル14（糸繰りの人形8、ほかの使い魔も8）・全部の武器をレベル6以上・カードは全種類全レベル・素材は9999
const DEBUG_PROFILE = { hp: 39, spd: 36, fam: { wyvern: 14, weaver: 8, bird: 8, bat: 8, beetle: 8 }, wlv: 6,
  eq: { melee: ['sword4', [{ t: 'vamp', lv: 3 }, { t: 'fire', lv: 5 }]], right: ['beam3', [{ t: 'para', lv: 3 }, { t: 'shock', lv: 5 }]], left: ['crossbow4', [{ t: 'fan', lv: 3 }, { t: 'ice', lv: 5 }]] } };
applyDebug = function () {
  const P = DEBUG_PROFILE;
  for (const id of Object.keys(WEAPONS)) if (!owns(id)) addWeapon(id, true);
  S.inv.w.forEach(w => w.lv = Math.max(w.lv, P.wlv));
  for (const t of CARD_T) for (let lv = 1; lv <= Math.min(CARD_MAX[t], cardTopT(t, 20) + 1); lv++) if (!S.inv.cards.some(c => c.t === t && c.lv === lv)) addCard({ t, lv }, true);
  for (const t of FAM_T) if (!hasFam(t)) addFam(t, true);
  for (const f of S.inv.fams) f.lv = Math.max(f.lv, P.fam[f.t] || 8);
  S.grow.hp = Math.max(S.grow.hp, P.hp); S.grow.spd = Math.max(S.grow.spd, P.spd);
  // 装備：セーブで持っている装備がまだ弱い（はじめから遊んだばかり）なら、強い組み合わせを持たせる。強い装備ならそのまま
  for (const [slot, [id, ench]] of Object.entries(P.eq)) { const cur = wOf(slot); if (cur && cur.lv >= P.wlv && WEAPONS[cur.id].tier >= 4) continue; const i = S.inv.w.findIndex(w => w.id === id); if (i >= 0) { S.eq[slot] = i; if (!S.inv.w[i].ench.some(Boolean)) S.inv.w[i].ench = ench.map(c => ({ ...c })); } }
  if (!S.eq.fam || S.eq.fam === 'bird') setFam('wyvern');
  for (const m of MATS.concat(['oldlamp', 'spring2', 'tin', 'ratchet', 'magnet', 'can'])) { if (m === 'gear') S.gears = 9999; else S.mats[m] = 9999; see(m); }
  S.crossbow = true; S.bombs = true;
  if (bird.st === 'broken' || bird.st === 'wind') { bird.st = 'shoulder'; bird.cd = 0; }
  girl.maxHp = maxHp(); girl.hp = girl.maxHp;
};
see = function (kind) { S.seen[kind] = 1; };

// 持ち物画面：ホイールや指でなぞって一覧を上下に送る
cv.addEventListener('wheel', e => { if (mode !== 'craft') return; e.preventDefault(); escroll[etab] = Math.max(0, escroll[etab] + Math.sign(e.deltaY)); }, { passive: false });
{ let sy = null; cv.addEventListener('pointerdown', e => { if (mode === 'craft') sy = e.clientY; }); cv.addEventListener('pointermove', e => { if (mode !== 'craft' || sy == null) return; const r = cv.getBoundingClientRect(), d = (e.clientY - sy) / r.height * VH; if (Math.abs(d) > 28) { escroll[etab] = Math.max(0, escroll[etab] - Math.sign(d)); sy = e.clientY; } }); cv.addEventListener('pointerup', () => { sy = null; }); }
