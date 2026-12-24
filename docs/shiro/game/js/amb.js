// 夜明けの城 — 面ごとの背景の環境音（音楽ではなく、その場所らしい物音）
// 音はすべてその場で合成する。効果音より小さく、ずっと鳴る「床（ベッド）」と、ときどき鳴る「出来事」でできている。
// 重く低い音（足音・地鳴りのような音）は使わない。
'use strict';
(function () {
  let master = null, bedNodes = [], curKey = null, nextEv = [], noiseBuf = null;
  const A = () => typeof AC !== 'undefined' ? AC : null;
  const R = (a, b) => a + Math.random() * (b - a);

  function nb(ac) { if (noiseBuf) return noiseBuf; const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return noiseBuf = b; }
  // ---- 出来事の音（master につなぐ） ----
  function ping(f0, f1, dur, type = 'sine', vol = .02, delay = 0, pan = 0) {
    const ac = A(); if (!ac || !master) return; const t = ac.currentTime + delay, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur / 4)); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let out = v; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; v.connect(p); out = p; }
    o.connect(v); out.connect(master); o.start(t); o.stop(t + dur + .05);
  }
  function burst(dur, vol = .02, hp = 1000, lp = 12000, delay = 0, pan = 0) {
    const ac = A(); if (!ac || !master) return; const t = ac.currentTime + delay, s = ac.createBufferSource(), h = ac.createBiquadFilter(), l = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = nb(ac); h.type = 'highpass'; h.frequency.value = hp; l.type = 'lowpass'; l.frequency.value = lp;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + Math.min(.03, dur / 3)); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let out = v; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; v.connect(p); out = p; }
    s.connect(h); h.connect(l); l.connect(v); out.connect(master); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  // ---- 床：ずっと鳴る、フィルタをかけた雑音（ゆっくり揺らすこともできる） ----
  function bed(lo, hi, vol, lfo = 0, lfoRate = .1) {
    const ac = A(), s = ac.createBufferSource(), h = ac.createBiquadFilter(), l = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = nb(ac); s.loop = true; h.type = 'highpass'; h.frequency.value = lo; l.type = 'lowpass'; l.frequency.value = hi; v.gain.value = vol;
    s.connect(h); h.connect(l); l.connect(v); v.connect(master); s.start();
    const nodes = [s]; if (lfo) { const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = lfoRate; og.gain.value = vol * lfo; o.connect(og); og.connect(v.gain); o.start(); nodes.push(o); }
    bedNodes.push(...nodes);
  }
  function hum(f, vol, type = 'sine', trem = 0, rate = 4) { // 澄んだ持続音（機械の唸りやガラスの響き）
    const ac = A(), o = ac.createOscillator(), v = ac.createGain(), l = ac.createBiquadFilter(); o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = Math.max(400, f * 3); v.gain.value = vol;
    o.connect(l); l.connect(v); v.connect(master); o.start(); bedNodes.push(o);
    if (trem) { const t = ac.createOscillator(), tg = ac.createGain(); t.frequency.value = rate; tg.gain.value = vol * trem; t.connect(tg); tg.connect(v.gain); t.start(); bedNodes.push(t); }
  }

  // ---- 部品 ----
  const drip = () => { const f = R(1400, 2400); ping(f, f * .55, .18, 'sine', .022, 0, R(-.7, .7)); if (Math.random() < .4) ping(f * .8, f * .5, .12, 'sine', .012, .25, R(-.7, .7)); };
  const chain = () => { const p = R(-.8, .8); for (let k = 0; k < 4; k++) ping(R(1800, 2600), R(1200, 1600), .06, 'triangle', .008, k * R(.05, .09), p); };
  const squeak = () => { const p = R(-.8, .8); for (let k = 0; k < 2; k++) ping(R(3200, 3800), 2600, .05, 'sine', .006, k * .1, p); };
  const creak = (base = 260) => { const p = R(-.6, .6); ping(base, base * R(.8, 1.15), R(.35, .6), 'sawtooth', .004, 0, p); ping(base * 2.01, base * 1.9, .4, 'triangle', .004, .05, p); };
  const page = () => { const p = R(-.6, .6); burst(.12, .012, 2500, 9000, 0, p); burst(.18, .009, 3000, 10000, .16, p); };
  const bubble = (lo = 250, hi = 700) => { const p = R(-.7, .7), n = 1 + (Math.random() * 3 | 0); for (let k = 0; k < n; k++) { const f = R(lo, hi); ping(f, f * 1.8, .07, 'sine', .014, k * R(.06, .14), p); } };
  const chime = (f = R(1800, 2800), vol = .01) => { const p = R(-.8, .8); ping(f, f * .995, 1.6, 'sine', vol, 0, p); ping(f * 2.76, f * 2.74, .9, 'sine', vol * .4, 0, p); };
  const clink = () => { const p = R(-.7, .7); ping(R(2400, 3400), 2000, .12, 'triangle', .01, 0, p); if (Math.random() < .5) ping(R(2600, 3600), 2200, .1, 'triangle', .007, .09, p); };
  const coins = () => { const p = R(-.7, .7), n = 3 + (Math.random() * 5 | 0); for (let k = 0; k < n; k++) ping(R(3500, 5200), R(3000, 4000), .07, 'triangle', .006, k * R(.03, .08), p); };
  const tick = (f, vol = .008) => ping(f, f * .9, .03, 'triangle', vol);
  const zap = () => { const p = R(-.7, .7); burst(R(.05, .15), .012, 3000, 12000, 0, p); ping(R(900, 1400), 300, .08, 'square', .004, 0, p); };
  const owl = () => { const p = R(-.9, .9); ping(420, 390, .35, 'sine', .01, 0, p); ping(400, 370, .55, 'sine', .01, .5, p); };
  const scrub = () => { const p = R(-.6, .6), n = 3 + (Math.random() * 3 | 0); for (let k = 0; k < n; k++) burst(.14, .008, 1200, 5000, k * .2, p); };
  const sizzle = () => burst(R(.4, .9), .008, 4000, 12000, 0, R(-.5, .5));
  const steam = () => burst(R(.5, 1), .008, 2500, 9000, 0, R(-.6, .6));
  const leaves = () => burst(R(.3, .7), .006, 3000, 9000, 0, R(-.8, .8));
  const insect = () => { const ac = A(); if (!ac) return; const p = R(-.8, .8); for (let k = 0; k < 6; k++) ping(R(3800, 4400), 3600, .04, 'square', .0025, k * .06, p); };
  const snare = () => burst(.08, .006, 1500, 6000, 0, -.6); // 遠くの小太鼓（軽い）
  // オルゴール：短い旋律をときどき
  const SCALE = [523, 587, 622, 698, 784, 831, 932, 1047];
  const musicbox = (waltz) => { const n = waltz ? 6 : 5; let i = Math.random() * 4 | 0; for (let k = 0; k < n; k++) { i = Math.max(0, Math.min(SCALE.length - 1, i + [-2, -1, 1, 2][Math.random() * 4 | 0])); const f = SCALE[i]; ping(f, f, waltz && k % 3 ? .5 : .9, 'triangle', .007, k * (waltz ? .38 : .45)); ping(f * 2, f * 2, .5, 'sine', .003, k * (waltz ? .38 : .45)); } };

  // ---- 面ごとの音の設計 ----
  // bed：床の音。ev：[最短間隔, 最長間隔, 音] の並び
  const SCN = {
    map: { bed: () => bed(300, 1800, .006, .6, .07), ev: [[4, 9, () => insect()]] },                               // 夜の城の外：風と虫
    1: { bed: () => bed(200, 900, .006, .4, .05), ev: [[1.5, 4, drip], [8, 16, chain], [12, 25, squeak]] },        // 地下牢：しずく・鎖・鼠
    2: { bed: () => { bed(500, 2400, .016, .5, .12); bed(1500, 5000, .004); }, ev: [[1, 3, drip], [2, 5, () => bubble(300, 800)]] }, // 地下水路：流れる水
    3: { bed: () => bed(1000, 3000, .003), ev: [[.5, .5, () => { tick(2200); tick(1600, .006); }], [6, 12, () => chime(R(900, 1300), .006)]] }, // 時計の機関：秒を刻む
    4: { bed: () => bed(2500, 8000, .003, .8, .6), ev: [[3, 7, () => sizzle()], [6, 12, () => chime(R(1600, 2200), .008)], [9, 15, () => burst(.8, .006, 400, 1500)]] }, // 工房：炉のはぜる音・金床・ふいご
    5: { bed: () => bed(300, 1400, .007, .6, .06), ev: [[4, 9, () => chime(R(2400, 3000), .006)], [3, 7, () => burst(.15, .008, 2000, 7000)]] }, // 鉱山：風・遠くのつるはし・小石
    6: { bed: () => bed(600, 2000, .01, .8, .09), ev: [[5, 10, () => chime(R(2600, 3600), .008)], [7, 14, () => creak(180)]] }, // 氷室：冷たい風・氷の鳴る音
    7: { bed: () => { bed(300, 1200, .006, .7, .05); hum(220, .0025, 'sine', .5, .2); }, ev: [[10, 20, () => chime(R(600, 800), .006)], [4, 9, () => burst(1.2, .004, 1500, 5000)]] }, // 地下墓所：すきま風・遠い鐘
    8: { bed: () => bed(400, 1500, .004), ev: [[2, 5, () => bubble(200, 500)], [5, 10, () => creak(300)], [2, 5, drip]] }, // 酒蔵：発酵の泡・樽のきしみ
    9: { bed: () => { bed(400, 1600, .008, .6, .08); hum(110, .002, 'sawtooth'); }, ev: [[5, 10, chain], [8, 14, () => creak(200)]] }, // 大昇降機：縦穴の風・鎖
    10: { bed: () => bed(800, 3000, .003), ev: [[7, 14, () => musicbox(false)], [9, 18, () => creak(240)]] }, // 地下劇場：どこかのオルゴール
    11: { bed: () => bed(3500, 10000, .004, .5, .3), ev: [[1.5, 4, () => bubble(200, 600)], [3, 7, clink], [5, 9, sizzle]] }, // 厨房：鍋の泡・皿・油
    12: { bed: () => bed(400, 1600, .012, .7, .15), ev: [[1.5, 3.5, drip], [4, 8, scrub], [5, 10, steam], [3, 6, () => bubble(300, 900)]] }, // 洗濯場：水の揺れ・こする音・湯気
    13: { bed: () => bed(1500, 4000, .0015), ev: [[1.2, 1.2, () => tick(900, .004)], [4, 9, page], [9, 18, () => creak(560)], [15, 30, owl]] }, // 書庫：静けさ・柱時計・ページ・梟
    14: { bed: () => bed(2500, 8000, .003, .6, .2), ev: [[3, 7, insect], [4, 8, leaves], [2, 5, drip]] }, // 温室：虫・葉ずれ・しずく
    15: { bed: () => hum(330, .0018, 'sine', .4, .3), ev: [[4, 9, coins], [8, 15, () => chime(R(1200, 1600), .005)]] }, // 宝物庫：硬貨の音・澄んだ響き
    16: { bed: () => { hum(880, .0015, 'sine', .6, .25); hum(1318, .001, 'sine', .6, .17); }, ev: [[4, 8, () => chime(R(2000, 3200), .007)]] }, // 鏡の回廊：ガラスの響き
    17: { bed: () => bed(1500, 5000, .002), ev: [[8, 14, () => musicbox(true)], [5, 10, leaves]] }, // 衣装部屋：遠くのワルツ・衣ずれ
    18: { bed: () => bed(500, 2000, .006, .5, .1), ev: [[.6, .6, () => { if ((performance.now() / 600 | 0) % 8 < 4) snare(); }], [6, 12, clink], [8, 14, chain]] }, // 演習場：遠くの小太鼓・金具
    19: { bed: () => { hum(120, .0018, 'sawtooth', .5, 9); bed(2000, 6000, .002); }, ev: [[2, 5, zap], [2, 5, () => bubble(300, 900)]] }, // 研究室：電気の唸り・火花・水槽の泡
    20: { bed: () => { hum(120, .0018, 'sawtooth', .5, 9); bed(1200, 4000, .003, .5, .3); }, ev: [[1.5, 4, zap], [3, 6, () => bubble(300, 900)], [5, 9, () => creak(180)]] },
    7.5: { bed: () => { bed(300, 1300, .007, .6, .06); hum(440, .0012, 'sine', .4, .15); }, ev: [[1.2, 3.5, drip], [6, 12, () => chime(R(1400, 2100), .006)], [5, 11, squeak]] }, // 月影の苔洞窟：しずく・かすかな響き・こうもり
    8.5: { bed: () => bed(350, 1700, .011, .6, .09), ev: [[4, 9, chain], [6, 12, insect], [9, 18, owl]] }, // 城壁の迷路：夜風・鎖・梟
    17.5: { bed: () => bed(500, 2200, .004, .6, .1), ev: [[3, 7, () => creak(260)], [3, 7, leaves], [5, 11, insect]] }, // 天井裏：床板のきしみ・葉ずれ
    18.5: { bed: () => bed(350, 2000, .014, .7, .1), ev: [[5, 11, () => { ping(560, 380, .18, 'sawtooth', .006); ping(540, 360, .18, 'sawtooth', .006, .25); }], [3, 7, leaves], [10, 20, owl]] }, // 屋根の上：強い風・からす
  };
  window.AMB_KIT = { bed, hum, chain, creak, squeak, chime, clink, tick, leaves, owl, R, burst, ping };
  window.AMB_SCN = SCN; let evCount = 0; window.AMB_STATE = () => ({ key: curKey, beds: bedNodes.length, ev: evCount });

  function stop() { for (const n of bedNodes) { try { n.stop(); } catch (e) { } } bedNodes = []; }
  function start(key) {
    const ac = A(); if (!ac) return; if (!master) { master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); }
    stop(); curKey = key; const S0 = SCN[key]; if (!S0) return;
    try { S0.bed && S0.bed(); } catch (e) { }
    nextEv = (S0.ev || []).map(([a, b]) => ac.currentTime + R(a, b) * (a === b ? 1 : .5));
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(0, ac.currentTime); master.gain.linearRampToValueAtTime(window.AMB_VOL ?? 1, ac.currentTime + 2);
  }
  setInterval(() => {
    const ac = A(); if (!ac || ac.state !== 'running') return;
    const m = typeof mode !== 'undefined' ? mode : '';
    const key = m === 'title' || m === 'map' ? 'map' : typeof STAGE !== 'undefined' ? STAGE : null;
    if (key !== curKey) start(key);
    const S0 = SCN[curKey]; if (!S0 || !S0.ev) return;
    // 一時停止・持ち物画面のあいだは出来事の音を止める（床の音は小さく続く）
    if (m === 'pause' || m === 'craft') return;
    S0.ev.forEach(([a, b, fn], i) => { if (ac.currentTime >= nextEv[i]) { nextEv[i] = ac.currentTime + R(a, b); try { fn(); evCount++; } catch (e) { console.error(e); } } });
  }, 100);
})();
