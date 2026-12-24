// 夜明けの城 — 絵の仕上げ
// 面で塗っただけの絵に、ドット絵らしい仕上げを足す：濃い縁取り・上からの光・下と右の影・影の際の市松
// 部品どうしの境目（色が大きく変わる所）にも光と影を入れるので、箱を並べた体も厚みが出る
'use strict';
const CRISP = (() => {
  const mk2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // src の画素を読み、縁取りと陰影だけの画素を dst に書く。inPlace なら元の絵も固い輪郭にして重ねる
  function shade(sd, dd, w, h, opt) {
    const s = sd.data, d = dd.data, W4 = w * 4, TH = 150, OL = opt.outline === undefined ? .85 : opt.outline, base = opt.base; d.fill(0);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * W4 + x * 4, a = s[i + 3];
      if (a < TH) { // 外側：となりに体があれば縁取り（となりの色をぐっと暗くした色）
        if (!OL) continue; const n = s[i + W4 + 3] >= TH ? i + W4 : s[i + 4 + 3] >= TH ? i + 4 : s[i - 4 + 3] >= TH ? i - 4 : s[i - W4 + 3] >= TH ? i - W4 : -1;
        if (n >= 0) { d[i] = s[n] * .16 + 8; d[i + 1] = s[n + 1] * .14 + 5; d[i + 2] = s[n + 2] * .18 + 10; d[i + 3] = 255 * OL; } continue; }
      const r = s[i], gg = s[i + 1], b = s[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      if (base) { d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; }
      if (mx > 235 && mx - mn > 90) continue; // 光る目・灯りはそのまま
      const lum = r * .3 + gg * .59 + b * .11, at = k => s[k + 3] >= TH ? s[k] * .3 + s[k + 1] * .59 + s[k + 2] * .11 : -99;
      const up = at(i - W4), dn = at(i + W4), lf = at(i - 4), rt = at(i + 4), dn2 = y < h - 2 ? at(i + W4 * 2) : -99, ED = 22; let v = 0;
      if (up < 0 || Math.abs(up - lum) > ED) v += .24; else if (lf < 0 || Math.abs(lf - lum) > ED) v += .11;
      if (dn < 0 || Math.abs(dn - lum) > ED) v -= .34; else if (rt < 0 || Math.abs(rt - lum) > ED) v -= .22; else if ((dn2 < 0 || Math.abs(dn2 - lum) > ED) && (x + y) % 2) v -= .2;
      if (!v) continue;
      if (base) { const t = v > 0 ? 255 : 0, k = Math.abs(v); d[i] += (t - r) * k; d[i + 1] += ((v > 0 ? 246 : 6) - gg) * k; d[i + 2] += ((v > 0 ? 224 : 26) - b) * k; }
      else if (v > 0) { d[i] = 255; d[i + 1] = 246; d[i + 2] = 224; d[i + 3] = 255 * v; } else { d[i] = 8; d[i + 1] = 6; d[i + 2] = 26; d[i + 3] = -255 * v; }
    }
  }
  // 小さな絵（一度だけ）：固い輪郭にして返す
  function finish(src, opt = {}) { const w = src.width, h = src.height, x = src.getContext('2d'), out = mk2(w, h), o = out.getContext('2d'), sd = x.getImageData(0, 0, w, h), dd = o.createImageData(w, h); shade(sd, dd, w, h, { base: 1, ...opt });
    if (opt.soft) { for (let i = 0; i < sd.data.length; i += 4) if (!dd.data[i + 3] && sd.data[i + 3]) { dd.data[i] = sd.data[i]; dd.data[i + 1] = sd.data[i + 1]; dd.data[i + 2] = sd.data[i + 2]; dd.data[i + 3] = sd.data[i + 3]; } } o.putImageData(dd, 0, 0); return out; }
  const pool = {};
  const buf2 = (w, h) => pool[w + 'x' + h] || (pool[w + 'x' + h] = (() => { const a = mk2(w, h), b = mk2(w, h), ax = a.getContext('2d', { willReadFrequently: true }), bx = b.getContext('2d', { willReadFrequently: true }); return { a, b, ax, bx, dd: bx.createImageData(w, h) }; })());
  // 動く絵：fn が描いた絵の上に、縁取りと陰影だけを重ねる。cx,cy は箱の左上（世界の座標）
  // 手加減の段（PERF.lv）が 1 以上なら、縁取りと陰影は数コマのあいだ使い回す（絵そのものは毎コマ描く）。key は敵そのもの、または仕掛けの場所
  const objC = new WeakMap(), posC = new Map(); let turn = 0, sweep = 0;
  function live(fn, bx0, by0, w, h, key) {
    const lv = PERF.lv; if (!lv || !key) return live0(fn, bx0, by0, w, h);
    const C = typeof key === 'string' ? posC : objC; let c = C.get(key); const now = time * 60; if (c && c.w === w && c.h === h && now < c.next && now >= c.born) { c.seen = now; g.drawImage(c.cv, bx0, by0); return; }
    // 動く物は毎コマ場所（key）が変わる。初めて見た場所では画像を作らず、その場で描くだけにする（二コマ同じ場所にいたら使い回し用を作る）
    if (C === posC && (!c || !c.cv)) { if (!c || now - c.seen > 6) { C.set(key, { seen: now }); if (++sweep > 200) { sweep = 0; for (const [q, v] of posC) if (Math.abs(now - v.seen) > 120) posC.delete(q); } return live0(fn, bx0, by0, w, h); } }
    if (!c || c.w !== w || c.h !== h) { const cv = mk2(w, h); c = { cv, cx: cv.getContext('2d'), w, h }; C.set(key, c); }
    const k = C === posC ? (lv > 1 ? 16 : 8) : (lv > 1 ? 6 : 3); c.born = c.seen = now; c.next = now + k - .5 + (turn++ % 3); live0(fn, bx0, by0, w, h, c.cx); g.drawImage(c.cv, bx0, by0);
    if (++sweep > 200) { sweep = 0; for (const [q, v] of posC) if (Math.abs(now - v.seen) > 120) posC.delete(q); } }
  function live0(fn, bx0, by0, w, h, to) { const B = buf2(w, h), G = g; B.ax.setTransform(1, 0, 0, 1, 0, 0); B.ax.globalAlpha = 1; B.ax.globalCompositeOperation = 'source-over'; B.ax.clearRect(0, 0, w, h); B.ax.setTransform(1, 0, 0, 1, -bx0, -by0); B.ax.imageSmoothingEnabled = false;
    const np = parts.length; g = B.ax; try { fn(); } finally { g = G; parts.length = Math.min(parts.length, np); }
    shade(B.ax.getImageData(0, 0, w, h), B.dd, w, h, {}); if (to) { to.putImageData(B.dd, 0, 0); return; } B.bx.putImageData(B.dd, 0, 0); g.drawImage(B.b, bx0, by0); }
  return { finish, live, mk2 };
})();
// ---- 敵の絵に重ねる ----
// はじめから 1 ドットずつ描いてある絵（鼠・番兵など）はそのまま
const CRISP_SKIP = new Set(['rat', 'machine', 'war', 'boss', 'jailer', 'pump']);
// 大きな敵の箱（幅・足元から上・下）
const CRISP_BOX = { marionette: [340, 260, 60], pierrot: [260, 240, 60], tinkerer: [300, 260, 60], weldspider: [240, 160, 60], winch: [260, 200, 50], colossus: [200, 170, 40], warmachine: [200, 170, 40], frostworks: [180, 170, 40], pboss: [180, 160, 40], owl: [200, 170, 40], vaultlord: [180, 180, 40] };
const _drawEnemyC = drawEnemy;
drawEnemy = function (n) {
  // 画面から遠い雑魚は描かない（ボス・中ボス・その部品は、長い腕や予告が画面に入ることがあるので描く）
  if (!isBig(n) && !n.bossPart && (n.x < cam.x - 240 || n.x > cam.x + VW + 240 || n.y < cam.y - 200 || n.y > cam.y + VH + 260)) return;
  _drawEnemyC(n); if (CRISP_SKIP.has(n.kind) || window.NO_CRISP) return;
  const B = CRISP_BOX[n.kind] || (isBig(n) || n.bossPart ? [160, 150, 36] : [72, 72, 14]), x = Math.floor(n.x - B[0] / 2), y = Math.floor(n.y - B[1] - (n.h || 0));
  if (!window.CRISP_ALL) if (x + B[0] < cam.x || x > cam.x + VW || y + B[1] + B[2] < cam.y || y > cam.y + VH) return;
  const st = [bird.t]; CRISP.live(() => _drawEnemyC(n), x, y, B[0], B[1] + B[2], n);
};
// ---- 仕掛けの絵にも重ねる ----
// 一度目はふつうに描きながら、描いた範囲（箱）を測る。小さな物（176×176 まで）だけ、二度目を別の紙に描いて縁取りと陰影を作る
{ let G = null, x0 = 0, y0 = 0, x1 = 0, y1 = 0; const seen = (x, y) => { const m = G.getTransform(), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; };
  const M = { fillRect: (x, y, w, h) => { seen(x, y); seen(x + w, y + h); }, strokeRect: (x, y, w, h) => { seen(x, y); seen(x + w, y + h); }, moveTo: seen, lineTo: seen, rect: (x, y, w, h) => { seen(x, y); seen(x + w, y + h); }, quadraticCurveTo: (a, b, x, y) => { seen(a, b); seen(x, y); }, bezierCurveTo: (a, b, c, d, x, y) => { seen(a, b); seen(c, d); seen(x, y); }, arc: (x, y, r) => { seen(x - r, y - r); seen(x + r, y + r); }, ellipse: (x, y, a, b) => { const r = Math.max(a, b); seen(x - r, y - r); seen(x + r, y + r); }, drawImage: (im, ...a) => { const [x, y, w, h] = a.length > 4 ? a.slice(4) : a.length > 2 ? a : [a[0], a[1], im.width, im.height]; seen(x, y); seen(x + w, y + h); } };
  const fns = {}, P = new Proxy({}, { get: (t, k) => { const v = G[k]; if (typeof v !== 'function') return v; return fns[k] || (fns[k] = M[k] ? (...a) => { M[k](...a); return G[k](...a); } : (...a) => G[k](...a)); }, set: (t, k, v) => { G[k] = v; return true; } });
  window.crispProp = (o, ox, oy) => { if (window.NO_CRISP || o.raw) return o; const d = o.d; return { y: o.y, d: () => {
    if (G) return d(); G = g; x0 = y0 = 1e9; x1 = y1 = -1e9; g = P; try { d(); } finally { g = G; G = null; }
    if (x1 < 0 || y1 < 0 || x0 > VW || y0 > VH) return; const w = x1 - x0, h = y1 - y0; if (w > 172 || h > 172 || w < 3 || h < 3) return;
    const q = v => v <= 28 ? 32 : v <= 60 ? 64 : v <= 92 ? 96 : v <= 124 ? 128 : 176; { const X = Math.floor(x0 + ox) - 2, Y = Math.floor(y0 + oy) - 2, W = q(w), H = q(h); CRISP.live(d, X, Y, W, H, STAGE + ':' + X + ',' + Y + ',' + W + ',' + H + ',' + Math.round(o.y)); } } }; }; }
