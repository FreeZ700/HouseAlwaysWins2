// ---------- sfx ----------
function createSfx(bus) {
  'use strict';
  const ac = bus.ac, SR = ac.sampleRate, TAU = Math.PI * 2;
  const R = (a, b) => a + Math.random() * (b - a);
  const vary = (x, k = .05) => x * R(1 - k, 1 + k);
  const num = (x, lo, hi, d) => { x = +x; return x === x ? Math.min(hi, Math.max(lo, x)) : d; };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const PENT = [50, 53, 55, 57, 60, 62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89, 91, 93];

  // ---- shared resources, built once ----
  function loopBuffer(sec, gen) {
    const n = Math.floor(SR * sec), x = Math.floor(SR * .08), raw = new Float32Array(n + x);
    gen(raw);
    const b = ac.createBuffer(1, n, SR), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = i < x ? raw[i] * (i / x) + raw[n + i] * (1 - i / x) : raw[i]; // seamless loop
    return b;
  }
  const WHITE = loopBuffer(2, a => { for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; });
  const BROWN = loopBuffer(3, a => {
    let y = 0, p = 0;
    for (let i = 0; i < a.length; i++) { y = y * .996 + (Math.random() * 2 - 1) * .06; a[i] = y; p = Math.max(p, Math.abs(y)); }
    for (let i = 0; i < a.length; i++) a[i] /= p || 1;
  });
  const tame = ac.createBiquadFilter(); // soften everything above 6 kHz
  tame.type = 'highshelf'; tame.frequency.value = 5500; tame.gain.value = -10;
  tame.connect(bus.sfx);
  const send = ac.createBiquadFilter();
  send.type = 'lowpass'; send.frequency.value = 4500;
  send.connect(bus.verb);

  // ---- voice groups ----
  let active = 0, live = 0, trim = 1;
  function group(vol = 1, pan = 0, wet = .3, delay = 0) {
    const o = ac.createGain(), w = ac.createGain();
    const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
    o.gain.value = vol * trim;
    // the reverb bypasses bus.sfx, so follow its volume here (muted sfx = silent tails)
    w.gain.value = wet * num(bus.sfx.gain.value, 0, 1, 1);
    if (p) { p.pan.value = num(pan, -1, 1, 0); o.connect(p); }
    const end = p || o;
    end.connect(tame); end.connect(w); w.connect(send);
    return { o, w, end, n: 0, t: ac.currentTime + .004 + delay };
  }
  function run(G, src, t, stop, off) {
    live++; if (!G.n++) active++;
    src.onended = () => {
      try { src.disconnect(); } catch (e) {}
      live--; if (!--G.n) { active--; try { G.o.disconnect(); G.end.disconnect(); G.w.disconnect(); } catch (e) {} }
    };
    if (off === undefined) src.start(t); else src.start(t, off);
    src.stop(stop);
  }
  function env(p, t, v, a, d) { // percussive: linear attack, exponential decay
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(v, t + a);
    p.exponentialRampToValueAtTime(Math.max(1e-5, v * .001), t + a + d);
    p.linearRampToValueAtTime(0, t + a + d + .01);
  }
  function osc(G, f, o) {
    const { type = 'sine', to = f, a = .003, d = .2, v = .1, at = 0, glide = d, lp = 0, lpTo = lp, fm = 0, ratio = 1.4, fmd = d * .5, vib = 0, vibHz = 5 } = o || {};
    const t = G.t + at, end = t + a + d + .03, s = ac.createOscillator(), g = ac.createGain();
    s.type = type;
    s.frequency.setValueAtTime(Math.max(10, f), t);
    if (to !== f) s.frequency.exponentialRampToValueAtTime(Math.max(10, to), t + Math.max(.005, glide));
    env(g.gain, t, v, a, d);
    let n = s;
    if (lp) {
      const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.Q.value = .8;
      q.frequency.setValueAtTime(lp, t);
      if (lpTo !== lp) q.frequency.exponentialRampToValueAtTime(lpTo, t + a + d);
      s.connect(q); n = q;
    }
    if (fm) {
      const m = ac.createOscillator(), mg = ac.createGain();
      m.frequency.value = f * ratio; env(mg.gain, t, f * fm, .002, fmd);
      m.connect(mg); mg.connect(s.frequency); run(G, m, t, end);
    }
    if (vib) {
      const m = ac.createOscillator(), mg = ac.createGain();
      m.frequency.value = vibHz; mg.gain.value = f * vib;
      m.connect(mg); mg.connect(s.frequency); run(G, m, t, end);
    }
    n.connect(g); g.connect(G.o); run(G, s, t, end);
  }
  function nz(G, o) {
    const { f = 1000, to = f, q = .8, type = 'bandpass', a = .001, d = .1, v = .2, at = 0, brown = 0, glide = a + d } = o;
    const t = G.t + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = brown ? BROWN : WHITE; s.loop = true; s.playbackRate.value = R(.92, 1.08);
    b.type = type; b.Q.value = q;
    b.frequency.setValueAtTime(f, t);
    if (to !== f) b.frequency.exponentialRampToValueAtTime(to, t + glide);
    env(g.gain, t, v, a, d);
    s.connect(b); b.connect(g); g.connect(G.o);
    run(G, s, t, t + a + d + .03, R(0, 1.8));
  }
  // modal strike: velocity raises level, upper partials and ring time
  function modal(G, f, ratios, d, v, vel = 1, at = 0) {
    ratios.forEach((r, i) => {
      const fr = f * r * R(.985, 1.015);
      if (fr > 7000) return;
      osc(G, fr, { a: .0008, d: Math.max(.012, d / (1 + i * .55) * (.7 + vel * .3)), v: v * Math.exp(-i * (.22 + (1 - vel) * .75)), at });
    });
  }
  const DIE = [1, 1.52, 2.27, 3.13, 4.4], WOOD = [1, 1.72, 2.61, 3.9], BELL = [.5, 1, 1.19, 1.5, 2, 2.74, 3.76], CLAY = [1, 1.63, 2.41];
  function strike(G, v, at = 0) {
    nz(G, { f: 1500 + 2600 * v, q: .7, d: .012, v: .1 + .4 * v, at });
    modal(G, vary(1150, .1), DIE, .05, .04 + .13 * v, v, at);
    modal(G, vary(178, .08), WOOD, .13, .05 + .17 * v, v, at);
    nz(G, { f: 420, type: 'lowpass', d: .07, v: .15 + .5 * v, at });
  }
  function sub(G, f, v, d = .5, at = 0) {
    osc(G, f * 2.6, { to: f, glide: .07, a: .003, d, v, at });
    osc(G, f * 4, { type: 'triangle', to: f * 1.5, glide: .05, d: .09, v: v * .35, at });
    nz(G, { f: 260, type: 'lowpass', d: .12, v: v * .9, at });
  }
  function vibe(G, m, v, d = .9, at = 0) { // smoky vibraphone
    const f = hz(m) * R(.998, 1.002);
    osc(G, f, { a: .003, d, v, at, fm: .9, ratio: 4, fmd: .07 });
    osc(G, f * 1.003, { a: .004, d: d * .8, v: v * .45, at });
  }
  function toll(G, m, v, d = 2.5, at = 0) { // church bell
    modal(G, hz(m), BELL, d, v * .45, 1, at);
    nz(G, { f: 1800, q: .8, d: .02, v: v * .5, at });
  }
  function brass(G, m, v, d = .8, at = 0, a = .05) {
    const f = hz(m);
    osc(G, f, { type: 'sawtooth', a, d, v: v * .6, at, lp: Math.min(3200, f * 7), lpTo: Math.max(120, f * 1.5) });
    osc(G, f * 1.006, { type: 'sawtooth', a: a * 1.3, d, v: v * .6, at, lp: Math.min(2600, f * 6), lpTo: Math.max(120, f * 1.5) });
  }
  function clink(G, v, at = 0) {
    const f = [1760, 2093, 2349, 2794][Math.random() * 4 | 0] * R(.985, 1.015);
    modal(G, f, [1, 1.51, 2.32], .3, v, .8, at);
    osc(G, f * .5, { fm: 2.2, ratio: 3.51, fmd: .05, d: .09, v: v * .6, at });
  }
  function glass(G, v, at = 0) {
    modal(G, R(1500, 3400), [1, 1.37, 1.94], R(.1, .35), v, .8, at);
    nz(G, { f: R(3000, 4800), q: 2, d: .04, v: v * 1.5, at });
  }

  // ---- the dealer's throat: detuned saws + breath through three moving formants ----
  const VOW = { a: [680, 1080, 2400], o: [430, 780, 2200], u: [310, 640, 2100], e: [480, 1650, 2400], r: [390, 1180, 1600], i: [300, 1950, 2600] };
  // syl: [{f,len,gap,v,vow,h}]
  function speak(G, syl, o) {
    const { v = 1, rough = .035, breath = .5, at = 0 } = o || {};
    let t = G.t + at;
    const total = syl.reduce((s, x) => s + x.len + x.gap, 0), end = t + total + .1, t0 = t;
    const buzz = ac.createGain(), air = ac.createGain(), amp = ac.createGain(), oscs = [];
    [1, 1.013, .5].forEach((k, i) => {
      const s = ac.createOscillator(), g = ac.createGain();
      s.type = i < 2 ? 'sawtooth' : 'square'; g.gain.value = i < 2 ? .5 : .35;
      s.frequency.setValueAtTime(syl[0].f * k, t); s.connect(g); g.connect(buzz);
      oscs.push([s, k]);
    });
    [[R(4.5, 6.5), .02], [R(23, 31), rough]].forEach(([r, dep]) => { // wobble + vocal fry
      const m = ac.createOscillator(), g = ac.createGain();
      m.frequency.value = r; g.gain.value = syl[0].f * dep; m.connect(g);
      oscs.forEach(x => g.connect(x[0].frequency)); run(G, m, t, end);
    });
    const ns = ac.createBufferSource(); ns.buffer = WHITE; ns.loop = true; ns.connect(air); run(G, ns, t, end, R(0, 1.8));
    const forms = [0, 1, 2].map(i => {
      const b = ac.createBiquadFilter(), g = ac.createGain();
      b.type = 'bandpass'; b.Q.value = [5, 8, 9][i]; g.gain.value = [1.5, 1.7, 1.1][i];
      b.frequency.setValueAtTime(VOW[syl[0].vow][i], t);
      buzz.connect(b); air.connect(b); b.connect(g); g.connect(amp); return b;
    });
    const chest = ac.createBiquadFilter(); chest.type = 'lowpass'; chest.frequency.value = 170;
    buzz.connect(chest); chest.connect(amp); amp.connect(G.o);
    amp.gain.setValueAtTime(0, t); air.gain.setValueAtTime(breath, t); buzz.gain.setValueAtTime(1, t);
    syl.forEach((x, n) => {
      const L = x.len, nx = syl[n + 1], pk = v * (x.v === undefined ? 1 : x.v);
      oscs.forEach(([s, k]) => {
        s.frequency.linearRampToValueAtTime(x.f * 1.08 * k, t + L * .3);
        s.frequency.linearRampToValueAtTime(x.f * .88 * k, t + L);
        if (nx) s.frequency.linearRampToValueAtTime(nx.f * k, t + L + x.gap);
      });
      if (x.h) { // breathy onset
        air.gain.linearRampToValueAtTime(breath * 2.5, t + L * .12);
        buzz.gain.linearRampToValueAtTime(.25, t + L * .12);
      }
      air.gain.linearRampToValueAtTime(breath * .35, t + L * .4);
      buzz.gain.linearRampToValueAtTime(1, t + L * .4);
      amp.gain.linearRampToValueAtTime(pk, t + L * .28);
      amp.gain.linearRampToValueAtTime(pk * .7, t + L * .65);
      amp.gain.linearRampToValueAtTime(nx ? pk * .04 : 0, t + L + x.gap * .5);
      forms.forEach((b, i) => {
        b.frequency.linearRampToValueAtTime(vary(VOW[x.vow][i], .05), t + L * .35);
        if (nx) b.frequency.linearRampToValueAtTime(VOW[nx.vow][i], t + L + x.gap);
      });
      t += L + x.gap;
    });
    oscs.forEach(x => run(G, x[0], t0, end));
  }
  const pick = a => a[Math.random() * a.length | 0];

  // ---- sounds ----
  const M = {
    // ---- the wheel ----
    spin() {
      const G = group(1, 0, .3);
      nz(G, { f: 300, to: 1900, q: .8, a: .12, d: .45, v: .26 }); modal(G, 160, WOOD, .14, .16, .7);
      for (let i = 0; i < 3; i++) modal(G, vary(760, .1), CLAY, .04, .07, .6, i * .04);
      osc(G, 70, { to: 130, glide: .4, a: .1, d: .5, v: .12 });
    },
    peg(speed) { // leather tongue on brass, brighter when fast, heavier when slow
      const s = num(speed, 0, 20, 5) / 20, G = group(.55 + .45 * (1 - s), R(-.08, .08), .10 + .2 * (1 - s));
      modal(G, vary(620 + 620 * s, .04), CLAY, .03 + .03 * (1 - s), .13 + .08 * (1 - s), .8);
      nz(G, { f: 1700 + 1400 * s, q: 1, d: .008, v: .22 });
      if (s < .25) { modal(G, vary(210, .03), WOOD, .08, .12, .5); modal(G, 1480, [1, 1.51], .16, .02, .6); }
    },
    anchor() {
      const G = group(1, 0, .35);
      for (let i = 0; i < 7; i++) { modal(G, vary(900, .2), [1, 1.47, 2.31, 3.4], .05, .07, .8, i * .026); nz(G, { f: R(1800, 3200), d: .012, v: .16, at: i * .026 }); }
      sub(G, 44, .42, .5, .16); modal(G, 118, [1, 1.38, 2.05, 2.9, 4.1], .9, .16, 1, .16); nz(G, { f: 500, type: 'lowpass', d: .16, v: .5, at: .16 });
    },
    land(v) {
      v = num(v, 0, 1, .4); const G = group(.8 + .2 * v, 0, .35);
      modal(G, vary(196, .02), WOOD, .14, .16 + .1 * v, .8); vibe(G, PENT[Math.min(12, 4 + Math.round(v * 8))], .10, .7); osc(G, 110, { to: 55, glide: .06, d: .2, v: .16 + .14 * v });
    },
    bank(v) {
      v = num(v, 0, 1, .4); const G = group(1, .1, .4), n = 3 + Math.round(v * 4);
      nz(G, { f: 1300, d: .035, v: .28 }); modal(G, 170, WOOD, .14, .2, .9, .05);
      for (let i = 0; i < n; i++) vibe(G, PENT[4 + i * 2 - (i > 3 ? 1 : 0)], .085, .7 + v * .5, .05 + i * .055);
      const a = group(1, -.35, .3, .1), b = group(1, .4, .3, .14); for (let i = 0; i < 4 + v * 7; i++) clink(i % 2 ? a : b, .05, i * .05 + R(0, .03));
      if (v > .6) { [50, 57, 65].forEach(m => brass(G, m, .06, .9, .25)); sub(G, 46, .24, .5, .25); }
    },
    bite() {
      const G = group(1, 0, .35);
      nz(G, { f: 420, to: 130, type: 'lowpass', a: .02, d: .3, v: .7 }); sub(G, 48, .45, .45);
      [0, .07, .16].forEach((t, i) => { nz(G, { f: 2300 - i * 500, q: .9, d: .05, v: .34, at: t }); modal(G, R(260, 420), DIE, .06, .12, .9, t); });
      [50, 51, 56].forEach(m => osc(G, hz(m), { type: 'sawtooth', to: hz(m - 7), glide: .5, d: .6, v: .07, lp: 1000, lpTo: 150 }));
    },
    kraken() {
      const G = group(1, 0, .6);
      sub(G, 32, .5, 1.6); nz(G, { brown: 1, type: 'lowpass', f: 600, to: 70, a: .05, d: 2, v: .6 });
      [31, 31.2, 38, 43.5].forEach(m => osc(G, hz(m), { type: 'sawtooth', to: hz(m - 5), glide: 1.5, a: .12, d: 1.6, v: .10, lp: 900, lpTo: 110, vib: .03, vibHz: R(3, 6) }));
      speak(group(1, 0, .7), [{ f: 41, len: .8, gap: .05, vow: 'o' }, { f: 34, len: 1.1, gap: .1, vow: 'u' }], { v: .5, rough: .14, breath: .9, at: .1 });
      for (let i = 0; i < 6; i++) clink(G, .035, .3 + i * .12);
    },
    stormStart() {
      const G = group(1, 0, .45);
      [38, 38.12, 45].forEach(m => osc(G, hz(m), { type: 'sawtooth', to: hz(m + 24), glide: 1, a: .8, d: .45, v: .08, lp: 300, lpTo: 2400 }));
      nz(G, { f: 220, to: 1800, q: .7, a: .95, d: .9, v: .3 }); nz(G, { brown: 1, type: 'lowpass', f: 300, to: 900, a: .8, d: 1.4, v: .4 });
      sub(G, 36, .46, 1.3, .95); toll(G, 50, .18, 2.6, .95); [50, 57, 62, 65].forEach(m => brass(G, m, .06, 1, .95));
    },
    stormEnd() {
      const G = group(1, 0, .5);
      osc(G, hz(57), { type: 'sawtooth', to: hz(33), glide: 1, d: 1.1, v: .11, lp: 1400, lpTo: 130 }); nz(G, { f: 2600, to: 260, q: .6, a: .02, d: 1.4, v: .18 });
      [74, 69, 65, 62].forEach((m, i) => vibe(G, m, .07, 1.2, .1 + i * .12)); sub(G, 40, .18, .6, .6);
    },
    strike(n) {
      n = Math.round(num(n, 0, 12, 0)); const G = group(1, R(-.2, .2), .35);
      vibe(G, PENT[Math.min(PENT.length - 1, 5 + n)], .13, .6); modal(G, 240, WOOD, .09, .2, 1); nz(G, { f: 2600, q: .8, d: .03, v: .3 }); osc(G, 130, { to: 55, d: .14, v: .24 }); clink(G, .04, .03);
    },
    page(i) { const G = group(1, R(-.2, .3), .15); nz(G, { f: 1500 + i * 200, to: 4200, q: .6, a: .09, d: .2, v: .17 }); nz(G, { f: 900, d: .05, v: .16, at: .33 }); modal(G, 150, WOOD, .05, .06, .3, .34); },
    legend() { const G = group(1, 0, .7); [50, 57, 62, 66, 69, 74, 78, 81, 86].forEach((m, i) => vibe(G, m, .085, 1.6, i * .07)); [38, 45, 50, 57].forEach(m => brass(G, m, .06, 2.2, .3, .5)); sub(G, 38, .4, 1.4, .25); toll(G, 50, .22, 4, .3); nz(G, { f: 700, to: 5200, q: .7, a: .9, d: 1.4, v: .13 }); },
    dud() { const G = group(1, 0, .15); osc(G, 92, { type: 'sawtooth', to: 70, d: .16, v: .16, lp: 420 }); modal(G, 130, WOOD, .07, .14, .3); },
    // ---- ship and Captain ----
    bell(n) {
      n = Math.round(num(n, 1, 7, 1)); const G = group(1, 0, .65), m = [38, 41, 43, 45, 46, 48, 50][n - 1] + 12;
      toll(G, m, .34, 4.5, .05); toll(G, m + 12, .12, 3, .06); sub(G, 36, .4, 1.4, .05); toll(G, m, .26, 4, .85);
      nz(G, { brown: 1, type: 'lowpass', f: 120, to: 520, a: 1.4, d: 1.6, v: .5, at: .2 });
      [38, 45, 50, 54, 57].forEach((k, i) => brass(G, k + (n > 4 ? 0 : 0), .055, 2, .9 + i * .05, .3));
      for (let i = 0; i < 9; i++) osc(G, R(500, 1300), { to: R(1400, 2600), glide: .07, d: .07, v: .03, at: .6 + i * R(.08, .16) });
    },
    duelStart() {
      const G = group(1, 0, .55);
      [38, 38.15, 44, 50.1].forEach(m => osc(G, hz(m), { type: 'sawtooth', to: hz(m + 1), a: 1, d: .4, v: .085, lp: 200, lpTo: 1700, vib: .01, vibHz: R(4, 7) }));
      sub(G, 38, .44, .9, 1.1); toll(G, 38, .22, 3, 1.1);
      speak(group(1, 0, .5), [{ f: 55, len: .6, gap: .06, vow: 'u', v: .6 }, { f: 66, len: .7, gap: .05, vow: 'a' }], { v: .32, rough: .09 });
    },
    mark(n) {
      n = Math.round(num(n, 1, 5, 1)); const G = group(1, 0, .5);
      toll(G, 57 + n * 3, .2, 2); [62, 65, 69, 74].slice(0, 1 + n).forEach((m, i) => vibe(G, m + 12, .09, .9, i * .05)); sub(G, 50, .3, .4); brass(G, 50, .07, .6); brass(G, 57, .06, .6);
    },
    noMark() {
      const G = group(1, 0, .35); [50, 51].forEach(m => osc(G, hz(m), { type: 'sawtooth', to: hz(m - 9), glide: .45, d: .5, v: .1, lp: 900, lpTo: 160 })); modal(G, 130, WOOD, .16, .16, .4);
    },
    bottle() {
      const G = group(1, -.45, .55); [74, 81, 86].forEach((m, i) => osc(G, hz(m), { a: .02, d: .8, v: .05, at: i * .11, fm: .8, ratio: 3.5 }));
      for (let i = 0; i < 5; i++) osc(G, R(420, 800), { to: R(900, 1500), glide: .06, d: .06, v: .07, at: i * .09 });
    },
    draw(i) {
      i = Math.round(num(i, 0, 12, 0)); const G = group(1, (i % 3 - 1) * .45, .3);
      nz(G, { f: 500, to: 1700, q: .9, a: .05, d: .09, v: .2 }); osc(G, R(300, 420), { to: R(700, 900), glide: .08, d: .08, v: .10, at: .05 }); modal(G, 170, WOOD, .06, .1, .4, .08); vibe(G, [62, 65, 69][i % 3], .06, .6, .09);
    },
    set(m) {
      const G = group(1, 0, .4); modal(G, 210, [1, 1.38, 2.05, 2.9], .4, .16, 1); nz(G, { f: 2400, d: .03, v: .3 }); sub(G, 60, .24, .25);
      (m ? [62, 69, 74, 77, 81] : [62, 69]).forEach((k, i) => vibe(G, k, .09, .9, .05 + i * .06)); if (m) toll(G, 62, .16, 2, .3);
    },
    groan() { // the hull settling
      const p = R(-.6, .6), G = group(1, p, .7), f = R(48, 70);
      osc(G, f, { type: 'sawtooth', to: f * R(1.2, 1.7), glide: 1.8, a: .7, d: 1.6, v: .10, lp: 340, lpTo: 180, vib: .05, vibHz: R(7, 13) }); modal(G, f * 3, [1, 1.41, 2.2], 1.4, .05, .6, .9);
    },
    finale(p) {
      p = Math.round(num(p, 1, 4, 1)); const G = group(1, 0, .6), L = group(1, -.6, .5), K = group(1, .6, .5);
      if (p === 1) { // the ship tears free
        for (let i = 0; i < 7; i++) toll(G, 38 + i * 2, .15, 2.4, i * .55);
        nz(G, { brown: 1, type: 'lowpass', f: 90, to: 700, a: 4.5, d: 1, v: .5 }); [38, 45, 50, 57].forEach((m, i) => osc(i % 2 ? L : K, hz(m), { type: 'sawtooth', to: hz(m + 12), glide: 5, a: 4.6, d: .8, v: .055, lp: 200, lpTo: 2200 }));
      } else if (p === 2) { // light
        [50, 57, 62, 66, 69, 74].forEach((m, i) => { osc(i % 2 ? L : K, hz(m), { a: 1.5 + i * .3, d: 5, v: .05, vib: .004, vibHz: 4 + i * .3 }); brass(G, m, .035, 4, .4 + i * .2, 1.4); });
        nz(G, { f: 900, to: 3600, q: .7, a: 2.5, d: 2.5, v: .09 });
      } else if (p === 3) { // teeth
        [38, 38.1, 44, 45, 51].forEach((m, i) => osc(i % 2 ? L : K, hz(m), { type: 'sawtooth', to: hz(m - 7), glide: 4, a: .8, d: 4, v: .085, lp: 1600, lpTo: 110, vib: .015, vibHz: 4 + i }));
        sub(G, 30, .55, 2.4); nz(G, { brown: 1, type: 'lowpass', f: 90, to: 420, a: 3, d: 1.5, v: .6 });
        speak(group(1, 0, .8), [{ f: 38, len: 1.6, gap: .1, vow: 'u' }, { f: 30, len: 2.2, gap: .1, vow: 'o' }], { v: .5, rough: .12, breath: .9, at: .6 });
      } else { sub(G, 28, .7, 2); nz(G, { f: 600, to: 90, type: 'lowpass', d: .8, v: .8 }); modal(G, 80, WOOD, .5, .4, 1); toll(G, 26, .3, 5, .6); }
    },

    coins(n) {
      n = Math.round(num(n, 0, 60, 3)); if (!n) return;
      const c = Math.min(9, Math.ceil(n < 6 ? n : 4 + Math.sqrt(n))), gs = [-.4, .05, .45].map(p => group(1, p, .3));
      let at = 0;
      for (let i = 0; i < c; i++) { clink(gs[i % 3], R(.035, .065) * (1 - i / c * .4), at); at += R(.025, .07); }
      if (n > 12) nz(gs[1], { f: 3000, to: 2000, q: 1.2, a: .05, d: .3, v: .06 });
    },
    combo(s) {
      s = Math.round(num(s, 1, 9, 1));
      const G = group(1, 0, .45), cnt = 2 + Math.min(4, s >> 1), gap = .075 - s * .003;
      for (let i = 0; i < cnt; i++) vibe(G, PENT[Math.min(PENT.length - 1, 3 + s + i * 2 - (i > 2 ? 1 : 0))], .1 + s * .004, .5 + s * .08, i * gap);
      if (s > 2) { sub(G, 46, .14 + s * .025, .4 + s * .05); brass(G, 38, .07 + s * .008, .5 + s * .08); }
      if (s > 4) { brass(G, 57, .07, .9, .05); brass(G, s > 6 ? 65 : 62, .07, .9, .08); nz(G, { f: 300, to: 2400, a: .35, d: .25, v: .1 }); }
      if (s > 6) toll(G, 50, .22 + (s - 7) * .04, 2.6, .02);
      if (s > 7) speak(group(1, 0, .6), [{ f: 73, len: 1.1, gap: .1, vow: 'o' }], { v: .3, breath: .4, at: .1 });
    },
    jackpot() {
      const G = group(1, 0, .45);
      [62, 65, 69, 74, 77, 81, 86].forEach((m, i) => vibe(G, m, .1, 1.1, i * .075));
      sub(G, 44, .32, .8); toll(G, 50, .2, 2.8, .52);
      [38, 50, 57, 65].forEach(m => brass(G, m, .08, 1.3, .52)); sub(G, 40, .28, .7, .52);
      [-.5, .5].forEach((p, k) => { const H = group(1, p, .35, .3 + k * .05); for (let i = 0; i < 9; i++) clink(H, .045, i * .11 + R(0, .06)); });
    },
    heartbeat(r) {
      r = num(r, 0, 1, .3);
      const G = group(.6 + .4 * r, 0, .1), g = .23 - r * .1;
      osc(G, 92, { to: 44, glide: .06, a: .006, d: .15, v: .3 }); nz(G, { f: 160, type: 'lowpass', d: .05, v: .5 });
      osc(G, 78, { to: 40, glide: .05, a: .006, d: .12, v: .2, at: g });
    },
    hit(p) {
      const G = group(1, 0, .45);
      nz(G, { f: 2800, q: .8, d: .05, v: .22 }); sub(G, 55, p ? .3 : .16, .3);
      (p ? [74, 77, 81, 86, 89] : [69, 74, 77]).forEach((m, i) => vibe(G, m, p ? .1 : .09, p ? 1.2 : .7, i * .045));
      if (p) { toll(G, 62, .2, 2); brass(G, 50, .08, .7); brass(G, 57, .07, .7); }
    },
    buy() {
      const G = group(1, .2, .3);
      nz(G, { f: 1300, d: .035, v: .3 }); modal(G, 210, WOOD, .08, .15, .7); // lever
      nz(G, { f: 2200, d: .02, v: .2, at: .07 });
      modal(G, hz(86), [1, 2.01, 2.76], .7, .075, 1, .09); modal(G, hz(81), [1, 2.01], .5, .05, 1, .09); // till bell
      const H = group(1, .4, .25, .14); for (let i = 0; i < 3; i++) clink(H, .04, i * .05);
    },
    scratch() { // a quill on old paper
      const G = group(1, .1, .15);
      for (let i = 0, t = 0; t < 1.25; i++) { const d = R(.05, .13); nz(G, { f: R(2600, 5200), to: R(1800, 4200), q: 2.2, a: .012, d, v: R(.07, .16), at: t }); t += d + R(.01, .05); }
    },
    denied() {
      const G = group(1, .1, .12);
      [0, .11].forEach((t, i) => { osc(G, 98 - i * 10, { type: 'sawtooth', d: .09, v: .15, at: t, lp: 480 }); modal(G, 140, WOOD, .05, .12, .3, t); });
    },
    sold() {
      const G = group(1, 0, .4);
      strike(G, .9); sub(G, 62, .26, .25); modal(G, 240, WOOD, .18, .2, .9);
      strike(G, .5, .16); vibe(G, 62, .07, .8, .18); vibe(G, 69, .07, .9, .18);
    },
    hover() { modal(group(1, R(-.1, .1), .05), vary(1174, .02), [1, 1.6], .022, .022, .5); },
    click() { const G = group(1, 0, .08); modal(G, vary(620), CLAY, .035, .1, .6); nz(G, { f: 1900, d: .01, v: .13 }); },
    cardFlip(i) {
      i = Math.round(num(i, 0, 12, 0));
      const G = group(1, (i % 3 - 1) * .45, .25);
      nz(G, { f: 900, to: 3000, q: .9, a: .04, d: .05, v: .2 }); nz(G, { f: 2400, q: .8, d: .025, v: .32, at: .075 });
      modal(G, 170, WOOD, .06, .1, .4, .08); vibe(G, [62, 65, 69][i % 3], .05, .6, .09);
    },
    achievement() {
      const G = group(1, 0, .5);
      [62, 69, 74, 77].forEach((m, i) => vibe(G, m, .09, 1.2, i * .1));
      [50, 57, 65].forEach(m => brass(G, m, .055, 1.1, .4)); toll(G, 74, .13, 1.8, .4);
    },
    knock() {
      const p = R(-.6, .6), G = group(1, p, .65);
      [0, .38, .84].forEach((t, i) => {
        const v = [.75, .85, 1][i];
        modal(G, vary(112, .03), WOOD, .17, .3 * v, .55, t); nz(G, { f: 600, type: 'lowpass', d: .04, v: .55 * v, at: t }); osc(G, 90, { to: 55, d: .14, v: .18 * v, at: t });
      });
    },
    laugh() {
      const n = 5 + (Math.random() * 3 | 0), f0 = R(82, 96), s = [];
      for (let i = 0; i < n; i++) s.push({ f: f0 * (1 - i * .055), len: .13 + i * .014, gap: .055 + i * .008, v: 1 - i * .07, vow: i % 3 ? 'a' : 'o', h: 1 });
      s.push({ f: f0 * .52, len: .5, gap: .1, v: .6, vow: 'r', h: 1 });
      speak(group(1, R(-.2, .2), .5), s, { v: .5, rough: .05, breath: .7 });
    },
    voice(mood, syl) {
      const c = { taunt: [80, .13, .5], pleased: [66, .17, .42], angry: [92, .1, .55] }[mood] || [80, .13, .5];
      const n = Math.round(num(syl, 1, 14, 4)), s = [];
      for (let i = 0; i < n; i++) {
        const last = i === n - 1, up = mood === 'taunt' && last ? 1.2 : 1 - .18 * i / n;
        s.push({ f: vary(c[0] * up, .09), len: vary(c[1] * (last ? 1.9 : 1), .25), gap: R(.015, .05), v: R(.7, 1), vow: pick(['a', 'o', 'u', 'e', 'r', 'i']), h: Math.random() < .35 });
      }
      speak(group(1, R(-.1, .1), .3), s, { v: c[2], rough: mood === 'angry' ? .11 : .04, breath: mood === 'pleased' ? .75 : .5 });
    },
    titleStart() {
      const G = group(1, 0, .6), L = group(1, -.5, .5), K = group(1, .5, .5);
      modal(G, 180, WOOD, .15, .22, .9); modal(G, 820, CLAY, .12, .08, .9, .05); // latch
      [L, K].forEach((H, k) => { // hinges
        for (let i = 0; i < 3; i++) osc(H, 95 + k * 17 + i * 22, { type: 'sawtooth', to: 150 + k * 20 + i * 35, glide: .45, a: .15, d: .35, v: .06, at: .2 + i * .38, lp: 1300, lpTo: 500, vib: .12, vibHz: 19 + i * 5 });
        nz(H, { brown: 1, type: 'lowpass', f: 180, to: 420, a: .9, d: .5, v: .28, at: .15 });
      });
      sub(G, 34, .48, 1.7, 1.45); toll(G, 38, .24, 3.6, 1.45);
      nz(G, { f: 200, to: 1300, q: .6, a: .5, d: 1.4, v: .2, at: 1.1 });
      [38, 50, 57, 62, 65].forEach((m, i) => brass(G, m, .05, 2, 1.5 + i * .03, .25));
    },
    tick() { const G = group(1, .15, .3); tock = !tock; modal(G, tock ? 1350 : 1050, CLAY, .035, .1, .7); nz(G, { f: 2800, d: .006, v: .15 }); modal(G, 320, WOOD, .04, .05, .4); }
  };
  let tock = false;

  // ---- gate: minimum spacing and voice cap; "big" moments get headroom ----
  const GAP = { peg: .018, spin: .1, anchor: .1, land: .08, coins: .12, combo: .1, jackpot: .5, stormStart: .8, stormEnd: .8, strike: .05, dud: .1, page: .03, legend: 1, bite: .4, kraken: .8, bank: .15, bell: .5, duelStart: 1, mark: .1, noMark: .2, heartbeat: .22, laugh: .9, voice: .35, hover: .045, click: .03, knock: .9, titleStart: 1.5, finale: .4, bottle: .6, achievement: .25, tick: .05, groan: 3 };
  const BIG = { jackpot: 1, legend: 1, stormStart: 1, titleStart: 1, finale: 1, duelStart: 1, bell: 1, kraken: 1, bite: 1, combo: 1, hit: 1, bank: 1, anchor: 1 };
  // loudness balance
  const TRIM = { peg: .8, combo: .6, hit: .8, sold: .36, knock: .65, laugh: .6, voice: .42, titleStart: .66, finale: .62, bell: .8, kraken: .75, stormStart: .8, bite: .85, bank: .8 };
  const last = {}, sfx = {};
  Object.keys(M).forEach(k => {
    sfx[k] = (a, b) => {
      const now = ac.currentTime, key = k === 'finale' ? k + a : k;
      if (ac.state === 'closed' || (ac.state !== 'running' && !BIG[k])) return; // do not pile up while suspended
      if (active > (BIG[k] ? 80 : 48) || live > (BIG[k] ? 340 : 200)) return;
      if (last[key] !== undefined && now - last[key] < (GAP[k] || .06)) return;
      last[key] = now;
      trim = TRIM[k] || 1;
      try { M[k](a, b); } catch (e) {}
    };
  });
  return sfx;
}

