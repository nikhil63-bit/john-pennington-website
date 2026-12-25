// Small synthesizer for the rhythm drum. No samples, nothing to download.
const Sound = (() => {
  let ctx, out, noiseBuf;
  function start() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const squash = ctx.createDynamicsCompressor();
      out = ctx.createGain(); out.gain.value = .8;
      out.connect(squash).connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  }
  function env(t, vol, len) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .004);
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    g.connect(out);
    return g;
  }
  function tone(t, freq, vol, len, bendFrom) {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(bendFrom || freq, t);
    if (bendFrom) o.frequency.exponentialRampToValueAtTime(freq, t + .09);
    o.connect(env(t, vol, len)); o.start(t); o.stop(t + len + .02);
  }
  function noise(t, type, freq, vol, len) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
    s.connect(f).connect(env(t, vol, len)); s.start(t); s.stop(t + len + .02);
  }
  const parts = (t, list) => list.forEach(([f, v, l]) => tone(t, f, v, l));
  const kit = {
    dum(t) { tone(t, 82, .9, .6, 150); tone(t, 164, .2, .25); noise(t, 'lowpass', 500, .35, .06); },
    tek(t) { noise(t, 'bandpass', 2600, .5, .07); parts(t, [[410, .3, .12], [655, .16, .09]]); },
    bell(t) { parts(t, [[784, .3, .35], [1177, .2, .28], [2110, .1, .15]]); },
    clave(t) { parts(t, [[2350, .5, .07], [3900, .1, .03]]); },
    na(t) { parts(t, [[370, .35, .3], [740, .25, .22], [1110, .12, .16]]); noise(t, 'highpass', 3000, .12, .03); },
    dha(t) { kit.na(t); tone(t, 92, .7, .45, 70); },
    kethuk(t) { parts(t, [[290, .35, .12], [610, .12, .07]]); },
    kenong(t) { parts(t, [[466, .32, 1.3], [935, .1, .7], [1290, .05, .4]]); },
    kempul(t) { parts(t, [[196, .4, 1.5], [297, .12, .9], [531, .05, .5]]); },
    gong(t) { parts(t, [[65, .7, 3.4], [66.2, .4, 3.2], [131, .2, 2], [176, .12, 1.4]]); }
  };
  return {
    start,
    now: () => ctx.currentTime,
    hit(name, t) { start(); kit[name](t || ctx.currentTime); }
  };
})();
