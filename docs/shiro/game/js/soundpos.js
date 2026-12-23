// 夜明けの城 — 音の遠さ：敵や仕掛けの音は、近くで鳴ったものだけ聞こえる
// 画面の外の足音や「どすん」が、どこにいても重く響くのを防ぐ。画面の揺れも同じだけ弱くする
'use strict';
let SRC = null; // いま音を出している物 { x, y, near, far, min }
const hearAt = (x, y, near = 230, far = 420) => { const d = Math.hypot(girl.x - x, girl.y - y); return d <= near ? 1 : d >= far ? 0 : 1 - (d - near) / (far - near); };
const hearK = () => SRC ? Math.max(SRC.min || 0, hearAt(SRC.x, SRC.y, SRC.near, SRC.far)) : 1;
function sndAt(x, y, fn, near, far) { const s = SRC; SRC = { x, y, near, far }; try { fn(); } finally { SRC = s; } }
{ const t = tone; tone = function (a, b, d, type, vol = .06, delay) { const k = hearK(); if (k > .03) t(a, b, d, type, vol * k, delay); }; }
{ const n = noise; noise = function (d, vol = .05, hp, delay) { const k = hearK(); if (k > .03) n(d, vol * k, hp, delay); }; }
// あとから鳴る音（予告のあとの一撃など）も、出した敵の場所で鳴らす
{ const l = later; later = function (t, fn) { const s = SRC; l(t, s ? () => { const q = SRC; SRC = s; try { fn(); } finally { SRC = q; } } : fn); }; }
{ const u = updateEnemy; updateEnemy = function (n, dt) { const s = SRC, sh = shake; SRC = { x: n.x, y: n.y, min: FOES[n.kind] && FOES[n.kind].boss && n.st !== 'sleep' ? .6 : 0 }; try { return u(n, dt); } finally { const k = hearK(); if (shake > sh && k < 1) shake = sh + (shake - sh) * k; SRC = s; } }; }
// 13面（図書館）：静かな所なので、大きな物が落ちても「ばさっ」と本の音にする
{ const book = v => { noise(.22, .07 * v, 1100); noise(.3, .035 * v, 3200, .06); tone(420, 330, .1, 'triangle', .03 * v); }; for (const k of ['slam', 'boom', 'stomp', 'thunk']) { const f = SFX[k]; SFX[k] = () => STAGE === 13 ? book(k === 'thunk' ? .6 : 1) : f(); } }
