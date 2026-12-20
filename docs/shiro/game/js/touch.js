// 夜明けの城 — スマホ・タブレット用の操作（指で触れる端末だけで出る）
// 左側：どこに触れてもそこがスティックになる。右側：Z 近接 / X 弩 / C 爆弾 / Q 鳥 / E 調べる。
// ボタンはキーボードのキーを押したことにして、ゲーム本体の操作をそのまま使う。
'use strict';
(function () {
  const want = /[#?&]touch/.test(location.href);
  const coarse = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (!want && !coarse) return;
  window.TOUCH = true;

  const css = document.createElement('style');
  css.textContent = `
  html,body{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}
  #tc{position:fixed;inset:0;pointer-events:none;z-index:5;font-family:monospace}
  #tc .stickzone{position:absolute;left:0;top:0;bottom:0;width:42%;pointer-events:auto}
  #tc .base{position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;border:2px solid rgba(239,230,210,.28);background:rgba(10,10,18,.25);transition:opacity .2s}
  #tc .knob{position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:rgba(239,230,210,.55);box-shadow:0 2px 0 rgba(0,0,0,.4)}
  #tc .btn{position:absolute;border-radius:50%;background:rgba(10,10,18,.55);border:2px solid rgba(255,210,122,.55);pointer-events:auto;display:grid;place-items:center}
  #tc .btn.on{background:rgba(255,210,122,.35)}
  #tc .btn.off{opacity:.3}
  #tc .btn canvas{image-rendering:pixelated;width:32px;height:32px}
  #tc .btn .k{position:absolute;right:-4px;top:-6px;background:#efe6d2;color:#2a2230;font:bold 12px monospace;padding:1px 4px;border-radius:2px;box-shadow:0 2px 0 #c9bc9f}
  #tc .btn .big{color:#efe6d2;font:bold 22px monospace}
  #tc .esc{right:14px;top:14px;width:44px;height:44px;display:none}
  #rot{position:fixed;inset:0;background:#07070b;z-index:9;display:none;place-items:center;color:#d8d0e6;font:14px monospace;text-align:center}
  #rot .ph{width:46px;height:78px;border:3px solid #efe6d2;border-radius:8px;margin:0 auto 18px;animation:rt 2s ease-in-out infinite}
  @keyframes rt{0%,30%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}
  @media (orientation:portrait){#rot{display:grid}}`;
  document.head.appendChild(css);
  const meta = document.querySelector('meta[name=viewport]');
  if (meta) meta.content = 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';

  const tc = document.createElement('div'); tc.id = 'tc'; document.body.appendChild(tc);
  const rot = document.createElement('div'); rot.id = 'rot'; rot.innerHTML = '<div><div class="ph"></div>よこ向きにしてね</div>'; document.body.appendChild(rot);

  // ---- キーを押したことにする ----
  const held = {};
  const press = k => { if (held[k]) return; held[k] = true; dispatchEvent(new KeyboardEvent('keydown', { key: k })); };
  const release = k => { if (!held[k]) return; held[k] = false; dispatchEvent(new KeyboardEvent('keyup', { key: k })); };
  const tap = k => { press(k); setTimeout(() => release(k), 60); };

  // 最初に触れたとき：音を鳴らせるようにし、全画面・横向き固定を試す
  let first = true;
  addEventListener('pointerdown', () => {
    if (!first) return; first = false;
    try { AC = AC || new AudioContext(); AC.resume(); const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0); } catch (e) { }
    try { const el = document.documentElement, r = (el.requestFullscreen || el.webkitRequestFullscreen || (() => { })).call(el); if (r && r.catch) r.catch(() => { }); } catch (e) { }
    try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { }); } catch (e) { }
  }, { capture: true });

  // ---- スティック ----
  const zone = document.createElement('div'); zone.className = 'stickzone'; tc.appendChild(zone);
  const base = document.createElement('div'); base.className = 'base'; const knob = document.createElement('div'); knob.className = 'knob'; base.appendChild(knob); tc.appendChild(base);
  let sid = null, sx = 0, sy = 0;
  const home = () => { base.style.left = '84px'; base.style.top = (innerHeight - 92) + 'px'; base.style.opacity = .45; knob.style.left = '56px'; knob.style.top = '56px'; };
  home(); addEventListener('resize', home);
  const DIRS = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] };
  function setDir(dx, dy) {
    const m = Math.hypot(dx, dy), on = {};
    if (m > 18) { const ux = dx / m, uy = dy / m; if (ux > .38) on.arrowright = 1; if (ux < -.38) on.arrowleft = 1; if (uy > .38) on.arrowdown = 1; if (uy < -.38) on.arrowup = 1; }
    for (const k in DIRS) on[k] ? press(k) : release(k);
  }
  zone.addEventListener('pointerdown', e => {
    e.preventDefault(); if (sid !== null) return; sid = e.pointerId; zone.setPointerCapture(sid);
    sx = e.clientX; sy = e.clientY; base.style.left = sx + 'px'; base.style.top = sy + 'px'; base.style.opacity = 1;
  });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== sid) return; let dx = e.clientX - sx, dy = e.clientY - sy; const m = Math.hypot(dx, dy), R = 44;
    if (m > R) { dx *= R / m; dy *= R / m; }
    knob.style.left = 56 + dx + 'px'; knob.style.top = 56 + dy + 'px'; setDir(dx, dy);
  });
  const end = e => { if (e.pointerId !== sid) return; sid = null; setDir(0, 0); home(); };
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);

  // ---- ボタン ----
  const B = [
    { k: 'z', ic: 1, r: 18, b: 26, s: 70, ok: () => true, icx: () => (wOf('melee') || {}).id || 'wrench' },
    { k: 'x', ic: 1, r: 98, b: 12, s: 58, ok: () => !!wOf('right'), icx: () => (wOf('right') || {}).id || '' },
    { k: 'c', ic: 1, r: 104, b: 82, s: 52, ok: () => !!wOf('left'), icx: () => (wOf('left') || {}).id || '' },
    { k: 'q', ic: 1, r: 26, b: 110, s: 54, ok: () => bird.st !== 'broken' && bird.st !== 'wind' && S.inv.fams.includes(S.eq.fam), icx: () => 'f:' + S.eq.fam },
    { k: 'e', ic: null, r: 170, b: 22, s: 52, ok: () => true },
  ];
  for (const d of B) {
    const el = document.createElement('div'); el.className = 'btn';
    Object.assign(el.style, { right: `calc(${d.r}px + env(safe-area-inset-right))`, bottom: d.b + 'px', width: d.s + 'px', height: d.s + 'px' });
    if (d.ic) { d.cv = document.createElement('canvas'); d.cv.width = d.cv.height = 16; el.appendChild(d.cv); }
    else { const t = document.createElement('div'); t.className = 'big'; t.textContent = '✋'; t.style.filter = 'grayscale(1) brightness(1.6)'; el.appendChild(t); }
    const kk = document.createElement('div'); kk.className = 'k'; kk.textContent = d.k.toUpperCase(); el.appendChild(kk);
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); el.classList.add('on'); press(d.k); });
    const up = e => { el.classList.remove('on'); release(d.k); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
    d.el = el; tc.appendChild(el);
  }
  const esc = document.createElement('div'); esc.className = 'btn esc'; esc.innerHTML = '<div class="big">×</div>'; tc.appendChild(esc);
  const menu = document.createElement('div'); menu.className = 'btn esc'; menu.innerHTML = '<div class="big">≡</div>'; tc.appendChild(menu);
  menu.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); tap('i'); });
  esc.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); tap('escape'); });

  // 絵が読み込まれたら、ボタンにゲームと同じ絵を描く。持っていない武器は薄く。
  function paint(d, name) {
    if (d.drawn === name) return; const c = d.cv.getContext('2d'); c.clearRect(0, 0, 16, 16);
    if (!IMG.icons2 || !IMG.bird || typeof ATLAS === 'undefined') return; if (name) iconTo(c, name, 0, 0, 1);
    d.drawn = name;
  }
  (function loop() {
    try {
      for (const d of B) { if (d.cv) paint(d, d.icx ? d.icx() : d.ic); d.el.classList.toggle('off', !d.ok()); d.el.style.display = mode === 'play' || mode === 'intro' ? 'grid' : 'none'; }
      base.style.display = zone.style.display = mode === 'play' || mode === 'intro' ? '' : 'none';
      esc.style.display = mode === 'craft' ? 'grid' : 'none'; menu.style.display = mode === 'play' ? 'grid' : 'none';
    } catch (e) { }
    requestAnimationFrame(loop);
  })();

  if (typeof resize === 'function') resize();
})();
