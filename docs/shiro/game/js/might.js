// 夜明けの城 — 第3章（21面〜）の大物の強さ「力くらべ」
//   弾数のカードは掛け算で伸びるので、同じ面でも装備しだいで火力が何十倍も変わる。決まった体力だけでは、育った装備に追いつかない
//   そこで、戦いが始まったときに、少女の火力（両手の武器・近接・使い魔）を見積もって、体力を決める
//     体力 ＝ もとの体力 × 底上げ × （火力 ÷ その面の目安）の0.42乗（0.4倍〜12倍）
//   0.42乗なので、火力が10倍なら体力は約2.6倍（倒すまでの時間は約4分の1）。強い装備ほど早く倒せるのは変わらない。目安より弱い装備なら、体力は下がる
'use strict';
const MIGHT = { from: 21, up: { mid: 1.4, boss: 1.2 }, pow: .42, lo: .4, hi: 12 }, MG = { st: -1, t: 0 };
const elemUp = f => 1 + .55 * (f.shock || 0) + .3 * (f.ice || 0) + .17 * (f.fire || 0) + .08 * (f.poison || 0) + 1 * (f.dawn || 0); // 属性の追加ダメージ
function wDps(w) {
  if (!w || !WEAPONS[w.id]) return 0; const W = WEAPONS[w.id], f = fx(w), n = W.t === 'melee' ? f.vol : f.vol * f.fan * f.para * (W.twin || 1) * (W.pellets || 1);
  return wDmg(w) * n / W.cd * elemUp(f) * (1 + .12 * (f.giant || 0)) * (W.tur ? 13 : W.g === 'moon' ? 8 : W.shield >= 2 ? 1.6 : W.t === 'melee' ? .8 : 1); }
function famDps() { const c = curFam(), D = c && FAMDEF[c.t]; if (!D || D.cat !== 'attack') return 0; const f = famFx(); return famPow(c.t) * famMul(c.t) * 8 * f.vol * f.fan * f.para * elemUp(f); }
const girlDps = () => Math.max(1, wDps(wOf('right')) + wDps(wOf('left')) + .5 * wDps(wOf('melee')) + famDps());
// その面の目安：その面で出る一番上の段階の銃を両手に持ち、弾数のカードを二系統さした火力
const BASEW = {}; for (const W of Object.values(WEAPONS)) if (W.t !== 'melee' && !W.shield && !W.tur && W.g !== 'moon') (BASEW[W.tier] = BASEW[W.tier] || []).push(W.dmg * (W.pellets || 1) * (W.twin || 1) / W.cd); for (const t in BASEW) { const L = BASEW[t].sort((a, b) => a - b); BASEW[t] = L[L.length >> 1]; }
const refDps = s => { const T = Math.min(TIER_TOP, tierMax(s)), m = cardTopT('multi', s) + 1; return BASEW[T] * (1 + .12 * (3 + s * .25)) * 2 * m * m * 1.5; };
const mightNow = () => Math.max(MIGHT.lo, Math.min(MIGHT.hi, Math.pow(girlDps() / refDps(STAGE), MIGHT.pow)));
const mightOn = n => STAGE >= MIGHT.from && n.hp > 0 && n.bsc && (isBig(n) || n.bossPart || n.kind === 'kingshield');
{ const u0 = updateEnemy; updateEnemy = function (n, dt) {
  if (!mightOn(n) || n.st === 'sleep' || n.mgT > time && n.mgT < time + 2) return u0(n, dt);
  n.mgT = time + 1; if (n.half && !n.mgt && n.twin && n.twin.mgt) n.mgt = n.twin.mgt; // 途中で分かれた片割れは、体力をもう引き継いでいる
  const F = FOES[n.kind], f = (F && F.mid ? MIGHT.up.mid : MIGHT.up.boss) * mightNow(), k = f / (n.mgt || 1);
  if (!n.mgt || k > 1.08) { n.mgt = f; n.maxHp *= k; if (n.hp > 1) n.hp *= k; } // 戦いの途中で持ち替えて強くなったら、残りの割合はそのままで体力が増える。下がることはない
  return u0(n, dt); }; }
// 大物との戦いの間は、受ける一撃が4割重い（一発で最大体力の45%まで、という上限は同じ）
const bigFight = () => STAGE >= MIGHT.from && (SK.bossOn && !SK.bossDead || enemies.some(n => n.hp > 0 && FOES[n.kind] && FOES[n.kind].mid && n.st !== 'sleep' && Math.hypot(n.x - girl.x, n.y - girl.y) < 460));
{ const h0 = hurtGirl; hurtGirl = function (a, x, y) { return h0(bigFight() ? a * 1.4 : a, x, y); }; }
