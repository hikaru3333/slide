// 夜明けの城 — 武器の絵（32×32 で描き直し）
// 何の武器かひと目で分かるように：刃・頭・銃身など金属の部分だけに段階の色をのせ、
// 木の柄・革の巻き・真鍮の金具は本来の色のまま。最後に濃い縁取りをつけて、小さくても形が読めるようにする。
// 近接武器は左下が柄・右上が先。飛び道具は右向き。
'use strict';
const WA = (() => {
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  // 段階ごとの金属：木（1）・鉄・鋼・金・白銀、その先は段階の色をまぜた鋼
  const metal = T => { const base = T <= 1 ? '#a8a49a' : T === 2 ? '#a8b0bc' : T === 3 ? '#c8d4e4' : T === 4 ? '#e8c060' : T === 5 ? '#f0f4fa' : mix('#c8d0dc', TIER_COL[T] || '#c8d0dc', .45); return { L: mix(base, '#ffffff', .55), M: base, D: mix(base, '#1a1a24', .45) }; };
  const WOOD = { L: '#b07a44', M: '#7a4a28', D: '#4a2a16' }, LEATHER = { L: '#8a5a38', M: '#5a3420', D: '#341c10' }, BRASS = { L: '#ffe29a', M: '#c8a050', D: '#7a5a24' };
  // 描く道具
  const P = (c, pts, fill) => { c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); };
  const L = (c, x0, y0, x1, y1, w, col, cap = 'round') => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  const C = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  // 柄：木か革。巻きの筋を入れる
  const haft = (c, x0, y0, x1, y1, w, mat, wraps = 0) => { L(c, x0, y0, x1, y1, w, mat.D); L(c, x0 - .5, y0 - .5, x1 - .5, y1 - .5, w - 1.5, mat.M); L(c, x0 - 1, y0 - 1, x1 - 1, y1 - 1, 1, mat.L);
    for (let k = 1; k <= wraps; k++) { const t = k / (wraps + 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; L(c, x - w * .45, y - w * .45 + 1.2, x + w * .45, y + w * .45 - 1.2, 1, mat.D, 'butt'); } };
  // 刃（菱形の細長い板）：光る縁と影の側に分けて塗る
  const blade = (c, x0, y0, x1, y1, w, m, tipLen = 4) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, px = -uy, py = ux, h = w / 2, bx = x1 - ux * tipLen, by = y1 - uy * tipLen;
    P(c, [[x0 + px * h, y0 + py * h], [bx + px * h, by + py * h], [x1, y1], [bx - px * h, by - py * h], [x0 - px * h, y0 - py * h]], m.D);
    P(c, [[x0 + px * h, y0 + py * h], [bx + px * h, by + py * h], [x1, y1], [x0, y0]], m.L);
    L(c, x0 + ux * 1, y0 + uy * 1, bx - ux * 1, by - uy * 1, 1, m.M, 'butt'); };
  const guard = (c, x, y, ang, len, col) => { const px = Math.cos(ang), py = Math.sin(ang); L(c, x - px * len, y - py * len, x + px * len, y + py * len, 3, col.D); L(c, x - px * len, y - py * len - .7, x + px * len, y + py * len - .7, 1.5, col.L); };
  const glow = (c, x, y, r, col) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const DIAG = -Math.PI / 4; // 柄から先へ：右上向き
  const D = {
    wrench(c, m) { haft(c, 8, 26, 19, 15, 4.5, { L: '#d8dce4', M: '#9aa0ac', D: '#5a5e68' }); C(c, 22, 11, 6, '#5a5e68'); C(c, 22, 11, 5, '#a8aeb8'); P(c, [[22, 11], [29, 6], [27, 2], [21, 7]], '#000'); c.globalCompositeOperation = 'destination-out'; P(c, [[21, 10], [28, 4], [26, 1], [19, 7]], '#000'); c.globalCompositeOperation = 'source-over'; C(c, 9, 25, 3, '#5a5e68'); C(c, 9, 25, 1.5, '#1a1a20'); },
    dagger(c, m) { blade(c, 14, 18, 27, 5, 4.5, m, 4); guard(c, 13.5, 18.5, Math.PI / 4, 4.5, BRASS); haft(c, 7, 25, 12, 20, 3.5, LEATHER, 2); C(c, 6, 26, 2, BRASS.M); },
    sword(c, m) { blade(c, 12, 20, 29, 3, 5.5, m, 5); L(c, 14, 18, 25, 7, 1, m.D, 'butt'); guard(c, 11.5, 20.5, Math.PI / 4, 6, BRASS); haft(c, 5, 27, 10, 22, 3.5, LEATHER, 2); C(c, 4, 28, 2.4, BRASS.M); C(c, 3.6, 27.6, 1, BRASS.L); },
    spear(c, m) { haft(c, 3, 30, 22, 11, 3, WOOD); L(c, 20, 13, 23, 10, 3, BRASS.M); P(c, [[21, 9], [26, 3], [30, 2], [29, 6], [23, 11]], m.D); P(c, [[21, 9], [26, 3], [30, 2], [25, 6]], m.L); L(c, 22, 10, 28.5, 3.5, 1, m.M); },
    whip(c, m) { haft(c, 4, 29, 11, 22, 4, LEATHER, 2); C(c, 3.5, 29.5, 2, BRASS.M); c.strokeStyle = LEATHER.D; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(11, 22); c.bezierCurveTo(22, 12, 30, 22, 22, 26); c.bezierCurveTo(14, 30, 12, 14, 24, 8); c.quadraticCurveTo(28, 6, 30, 3); c.stroke(); c.strokeStyle = LEATHER.L; c.lineWidth = 1; c.stroke(); },
    axe(c, m) { haft(c, 5, 30, 20, 7, 3.5, WOOD, 1); // 頭：三日月の刃と、反対側の短い突起
      P(c, [[17, 6], [23, 2], [30, 6], [30, 16], [24, 14], [20, 10]], m.D); P(c, [[17, 6], [23, 2], [30, 6], [29, 10], [22, 9]], m.L); L(c, 23.5, 3, 30, 7.5, 1.2, mix(m.L, '#ffffff', .5)); P(c, [[17, 6], [12, 7], [13, 11], [18, 10]], m.M); R(c, 17, 6, 4, 5, BRASS.D); },
    hammer(c, m) { haft(c, 5, 30, 18, 12, 3.5, WOOD, 1); P(c, [[11, 9], [20, 0], [29, 9], [20, 18]], m.D); P(c, [[11, 9], [20, 0], [24, 4], [15, 13]], m.L); P(c, [[24, 4], [29, 9], [27, 11], [22, 6]], m.M); L(c, 15.5, 4.5, 24.5, 13.5, 2, BRASS.M, 'butt'); },
    mstar(c, m) { haft(c, 3, 30, 12, 21, 3.5, WOOD, 1); c.strokeStyle = '#7a7e88'; c.lineWidth = 1.5; c.setLineDash([2, 1]); c.beginPath(); c.moveTo(12, 21); c.quadraticCurveTo(14, 14, 19, 13); c.stroke(); c.setLineDash([]);
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; P(c, [[23 + Math.cos(a) * 4, 10 + Math.sin(a) * 4], [23 + Math.cos(a + .25) * 9, 10 + Math.sin(a + .25) * 9], [23 + Math.cos(a + .5) * 4, 10 + Math.sin(a + .5) * 4]], m.D); }
      C(c, 23, 10, 5.5, m.D); C(c, 22.3, 9.3, 4.3, m.M); C(c, 21, 8, 1.8, m.L); },
    crossbow(c, m) { // 台：木の銃床。先に弓、弦、矢
      P(c, [[1, 17], [20, 15], [22, 18], [6, 21], [2, 23]], WOOD.D); P(c, [[1, 17], [20, 15], [21, 16.5], [2, 19]], WOOD.M); R(c, 7, 20, 3, 5, WOOD.D);
      c.strokeStyle = m.D; c.lineWidth = 2.6; c.beginPath(); c.moveTo(18, 4); c.quadraticCurveTo(25, 16, 18, 28); c.stroke(); c.strokeStyle = m.L; c.lineWidth = 1; c.stroke();
      L(c, 18, 4.5, 11, 16, .8, '#e8e0c8'); L(c, 18, 27.5, 11, 16, .8, '#e8e0c8'); L(c, 9, 15, 30, 13.5, 1.6, '#6a6a70'); P(c, [[28, 12], [31, 13.4], [28, 15]], '#d8dce8'); P(c, [[9, 14], [11, 13], [11, 16], [9, 16]], '#c83a2a'); },
    twinbow(c, m) { D.crossbow(c, m); L(c, 9, 18.5, 29, 17.5, 1.6, '#6a6a70'); P(c, [[27, 16], [30, 17.4], [27, 19]], '#d8dce8'); },
    repeater(c, m) { D.crossbow(c, m); R(c, 9, 6, 9, 8, WOOD.D); R(c, 10, 7, 7, 6, WOOD.M); for (let k = 0; k < 3; k++) L(c, 11 + k * 2, 3, 11 + k * 2, 8, 1, '#d8dce8'); R(c, 9, 13, 9, 1.5, BRASS.M); },
    blunder(c, m) { // らっぱ銃：木の銃床と、先が広がった真鍮の筒
      P(c, [[1, 20], [12, 15], [14, 18], [5, 25], [1, 25]], WOOD.D); P(c, [[1, 20], [12, 15], [12.5, 16.5], [2, 22]], WOOD.M);
      P(c, [[11, 14], [24, 12], [31, 7], [31, 21], [24, 17], [11, 18]], BRASS.D); P(c, [[11, 14], [24, 12], [31, 7], [31, 12], [24, 14], [11, 15.5]], BRASS.L); R(c, 30, 7, 1.5, 14, '#3a2a14'); R(c, 12, 17, 3, 5, '#4a4a54'); },
    scatter(c, m) { // 散弾銃：二本の長い銃身、前の握り、木の銃床
      P(c, [[1, 19], [10, 16], [12, 20], [4, 24], [1, 24]], WOOD.D); P(c, [[1, 19], [10, 16], [10.5, 17.5], [2, 21]], WOOD.M);
      R(c, 10, 12, 21, 3, m.D); R(c, 10, 12, 21, 1, m.L); R(c, 10, 15, 21, 3, m.D); R(c, 10, 15, 21, 1, m.M); R(c, 30, 12, 1.5, 6, '#1a1a20'); R(c, 16, 17.5, 8, 3.5, WOOD.M); for (let k = 0; k < 3; k++) R(c, 17 + k * 2.5, 18, 1, 2.5, WOOD.D); R(c, 9, 18, 3, 4, '#3a3a44'); },
    rifle(c, m) { // ライフル：細長い銃身と、上の照準器
      P(c, [[0, 18], [9, 15], [12, 18], [3, 22], [0, 22]], WOOD.D); P(c, [[0, 18], [9, 15], [9.5, 16.5], [1, 20]], WOOD.M); P(c, [[9, 15], [20, 14.5], [20, 17.5], [12, 18]], WOOD.M);
      R(c, 12, 13, 20, 2, m.D); R(c, 12, 13, 20, .8, m.L); R(c, 11, 7, 11, 3.6, '#2a2a34'); C(c, 21.5, 8.8, 2.2, '#2a2a34'); C(c, 21.5, 8.8, 1.3, '#9fe8ff'); R(c, 14, 10.5, 1.5, 3, '#2a2a34'); R(c, 18, 10.5, 1.5, 3, '#2a2a34'); L(c, 12, 16, 14, 19, 1.2, '#5a5a66'); C(c, 14, 19.5, 1.2, '#5a5a66'); },
    bombgun(c, m) { // 投げ弾の筒：太く短い筒と、回る弾倉
      P(c, [[1, 20], [9, 17], [10, 21], [3, 25], [1, 25]], WOOD.D); R(c, 9, 10, 20, 8, m.D); R(c, 9, 10, 20, 2.5, m.L); R(c, 28, 9, 3, 10, m.D); C(c, 29.5, 14, 2.6, '#1a1a20');
      C(c, 13, 19, 5, '#3a3a44'); C(c, 13, 19, 4, '#5a5a66'); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; C(c, 13 + Math.cos(a) * 2.6, 19 + Math.sin(a) * 2.6, .9, '#1a1a20'); } },
    rocket(c, m) { // ロケット砲：肩にかつぐ筒。先から赤い弾頭がのぞく
      R(c, 2, 11, 24, 8, '#4a5a34'); R(c, 2, 11, 24, 2.5, '#6a7a4a'); R(c, 0, 10, 4, 10, '#3a4428'); R(c, 24, 10, 3, 10, '#3a4428'); P(c, [[27, 12], [31, 15], [27, 18]], '#c83a2a'); P(c, [[27, 12], [31, 15], [28, 15]], '#ff6a5a');
      R(c, 9, 19, 3, 7, '#3a2a1a'); R(c, 15, 19, 3, 5, '#3a2a1a'); R(c, 10, 6, 6, 5, '#2a3020'); R(c, 11, 7, 2, 2, '#9fe8ff'); for (let k = 0; k < 3; k++) R(c, 6 + k * 6, 11, 1, 8, m.D); },
    beam(c, m) { // 光の杖：真鍮の杖の先に、青く光る玉
      haft(c, 4, 29, 20, 13, 3, BRASS); glow(c, 24, 8, 9, 'rgba(127,230,255,.8)'); C(c, 24, 8, 4.5, '#3a8ac8'); C(c, 24, 8, 3.5, '#7fe6ff'); C(c, 22.8, 6.8, 1.3, '#ffffff');
      for (const a of [0, 2.1, 4.2]) L(c, 21 + Math.cos(a) * 1, 11 + Math.sin(a), 21 + Math.cos(a) * 5, 11 + Math.sin(a) * 5 - 3, 1.5, BRASS.D); },
    laser(c, m) { // 光線銃：輪のついた銃身と、赤いレンズ
      P(c, [[4, 17], [9, 17], [8, 27], [3, 27]], '#3a3a48'); P(c, [[4, 17], [9, 17], [8.5, 20], [4, 20]], '#5a5a6a');
      R(c, 3, 11, 20, 7, m.D); R(c, 3, 11, 20, 2.5, m.L); for (let k = 0; k < 3; k++) { R(c, 12 + k * 4, 9.5, 2, 10, BRASS.D); R(c, 12 + k * 4, 9.5, 1, 10, BRASS.L); }
      R(c, 23, 12, 6, 5, m.M); glow(c, 30, 14.5, 5, 'rgba(255,80,80,.9)'); C(c, 29.5, 14.5, 2.2, '#ff5a5a'); C(c, 29, 14, .8, '#ffffff'); },
    prism(c, m) { D.laser(c, m); P(c, [[20, 2], [27, 14], [13, 14]], 'rgba(216,244,255,.9)'); P(c, [[20, 2], [27, 14], [21, 14]], 'rgba(140,200,255,.7)'); for (const [col, y] of [['#ff6a6a', 6], ['#ffe06a', 8], ['#6aff9a', 10], ['#6ac8ff', 12]]) L(c, 25, y, 31, y - 2, 1, col); },
    flamer(c, m, T, blue) { // 火炎放射器：燃料の缶と、先に火の口
      const T1 = blue ? '#3a5aa8' : '#a83a2a', T2 = blue ? '#6a8ad8' : '#d85a3a'; R(c, 2, 10, 9, 14, T1); R(c, 2, 10, 9, 3, T2); R(c, 3, 9, 7, 1.5, '#5a5a66'); C(c, 6.5, 18, 1.5, '#e8e0c8');
      R(c, 10, 14, 15, 4, m.D); R(c, 10, 14, 15, 1.5, m.L); R(c, 13, 18, 3, 6, '#3a3a44'); R(c, 24, 13, 3, 6, m.D);
      glow(c, 29.5, 15.5, 5, blue ? 'rgba(110,200,255,.9)' : 'rgba(255,160,60,.9)'); P(c, [[27, 13], [31, 15.5], [27, 18]], blue ? '#9fe0ff' : '#ffd166'); },
    bomb(c, m, T) { const r = T >= 3 ? 10 : 8; C(c, 15, 18, r, '#1a1a22'); C(c, 13, 16, r - 2, '#3a3a48'); C(c, 11, 13, 2, '#8a8a9a'); R(c, 12, 18 - r - 3, 6, 4, m.D); R(c, 12, 18 - r - 3, 6, 1.3, m.L);
      c.strokeStyle = '#c8a070'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(15, 18 - r - 3); c.quadraticCurveTo(19, 18 - r - 8, 23, 18 - r - 6); c.stroke(); glow(c, 24, 18 - r - 6, 4, 'rgba(255,200,80,.9)'); C(c, 24, 18 - r - 6, 1.3, '#ffffff'); },
    flameaxe(c, m) { D.axe(c, { L: '#ffd080', M: '#ff7a3a', D: '#8a2a1a' }); glow(c, 25, 8, 8, 'rgba(255,140,60,.55)'); for (const [x, y] of [[24, 2], [28, 4], [30, 10]]) P(c, [[x - 1.5, y + 2], [x, y - 3], [x + 1.5, y + 2]], '#ffd166'); },
    thunderblade(c, m) { D.sword(c, { L: '#e8f4ff', M: '#9fc8ff', D: '#3a5aa8' }); c.strokeStyle = '#fff06a'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(14, 18); c.lineTo(17, 13); c.lineTo(19, 15); c.lineTo(22, 9); c.lineTo(24, 11); c.lineTo(28, 4); c.stroke(); glow(c, 21, 11, 9, 'rgba(255,240,106,.35)'); },
    shadowdagger(c, m) { glow(c, 21, 11, 10, 'rgba(120,60,200,.45)'); D.dagger(c, { L: '#b090e8', M: '#6a4aa8', D: '#2a1a4a' }); for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(160,120,255,${.6 - k * .15})`; c.lineWidth = 1; c.beginPath(); c.arc(24 - k * 3, 6 + k * 4, 3 + k, 3, 5.5); c.stroke(); } },
    icespear(c, m) { haft(c, 3, 30, 21, 12, 3, { L: '#c8d8e8', M: '#7a9ab8', D: '#3a5a7a' }); P(c, [[19, 12], [24, 3], [31, 1], [29, 8], [21, 14]], 'rgba(120,200,255,.95)'); P(c, [[19, 12], [24, 3], [31, 1], [25, 7]], '#e8f8ff'); L(c, 22, 9, 29, 3, .8, '#ffffff'); for (const [x, y] of [[17, 15], [21, 16], [16, 11]]) C(c, x, y, .9, '#e8f8ff'); },
    blueflamer(c, m, T) { D.flamer(c, m, T, true); },
    cog(c, m) { c.save(); c.translate(16, 16); for (let k = 0; k < 8; k++) { c.rotate(Math.PI / 4); R(c, -3, -14, 6, 7, m.D); R(c, -2, -13, 4, 6, m.M); } c.restore(); C(c, 16, 16, 9.5, m.M); C(c, 14.5, 14.5, 7, m.L); C(c, 16, 16, 5.5, m.M); C(c, 16, 16, 3.4, '#2a1c10'); for (let k = 0; k < 4; k++) L(c, 16, 16, 16 + Math.cos(k * 1.57 + .4) * 8, 16 + Math.sin(k * 1.57 + .4) * 8, 1.4, m.D); C(c, 16, 16, 1.8, BRASS.M); },
    sickle(c, m) { c.lineCap = 'round'; for (let k = 0; k < 7; k++) { c.strokeStyle = k % 2 ? '#8a90a0' : '#b8bece'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(4 + k * 1.9, 28 - Math.sin(k * .7) * 5 - k * .8, 2.1, 1.3, k, 0, 7); c.stroke(); } haft(c, 15, 27, 22, 14, 3.4, WOOD, 2); c.strokeStyle = m.D; c.lineWidth = 6; c.beginPath(); c.arc(16, 13, 10, -2.7, .1); c.stroke(); c.strokeStyle = m.M; c.lineWidth = 4; c.stroke(); c.strokeStyle = m.L; c.lineWidth = 1.4; c.beginPath(); c.arc(16, 13, 8.4, -2.6, 0); c.stroke(); P(c, [[4, 7], [9, 3], [8, 10]], m.L); C(c, 23, 13, 1.8, BRASS.M); },
  };
  return { D, metal };
})();
// 段階の印（右上の星・下の点）。32 の大きさで描く
function waMarks(c, T) {
  c.fillStyle = TIER_COL[T] || '#a07850';
  if (T <= 5) { for (let k = 0; k < T; k++) { c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(31 - k * 6 - 5, 27, 5, 5); c.fillStyle = TIER_COL[T] || '#a07850'; c.fillRect(31 - k * 6 - 4, 28, 3, 3); } return; }
  c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(23, 0, 9, 9); c.fillStyle = TIER_COL[T]; c.fillRect(27, 0, 1, 9); c.fillRect(23, 4, 9, 1); c.fillRect(26, 3, 3, 3); c.fillStyle = '#ffffff'; c.fillRect(27, 4, 1, 1);
  for (let k = 0; k < 5; k++) { c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(31 - k * 6 - 5, 27, 5, 5); c.fillStyle = k < T - 5 ? TIER_COL[T] : 'rgba(255,255,255,.3)'; c.fillRect(31 - k * 6 - 4, 28, 3, 3); }
  if (T > 10) { c.fillStyle = TIER_COL[T]; c.fillRect(0, 0, 4, 2); c.fillRect(0, 0, 2, 4); }
}
// 武器の絵（32×32）。描いたあとに濃い縁取りをつける
wIcon = function (id) {
  if (WICON[id]) return WICON[id];
  const W = WEAPONS[id], T = W.tier, art = document.createElement('canvas'); art.width = art.height = 32; const a = art.getContext('2d');
  const fn = WA.D[W.g] || WA.D[W.b] || WA.D.sword; fn(a, WA.metal(T), T);
  const out = document.createElement('canvas'); out.width = out.height = 32; const c = out.getContext('2d');
  const sh = document.createElement('canvas'); sh.width = sh.height = 32; const s = sh.getContext('2d'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) s.drawImage(art, dx, dy); s.globalCompositeOperation = 'source-in'; s.fillStyle = 'rgba(16,10,14,.9)'; s.fillRect(0, 0, 32, 32);
  if (T >= 6) { const o = document.createElement('canvas'); o.width = o.height = 32; const oc = o.getContext('2d'); for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) oc.drawImage(art, dx, dy); oc.globalCompositeOperation = 'source-in'; oc.fillStyle = TIER_COL[T]; oc.globalAlpha = .55; oc.fillRect(0, 0, 32, 32); c.drawImage(o, 0, 0); }
  c.drawImage(sh, 0, 0); c.drawImage(art, 0, 0); waMarks(c, T);
  out.big = 1; return (WICON[id] = out);
};
