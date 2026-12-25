// all sound is made here, no audio files: rising whistle, boom, crackle
export function sound() {
  const C = new (window.AudioContext || window.webkitAudioContext)(), out = C.createDynamicsCompressor(), rec = C.createMediaStreamDestination(), vol = C.createGain(); vol.gain.value = .8; out.connect(vol); vol.connect(C.destination); vol.connect(rec);
  const nb = C.createBuffer(1, C.sampleRate * 3, C.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ir = C.createBuffer(2, C.sampleRate * 2.2, C.sampleRate); for (const k of [0, 1]) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.exp(-i / C.sampleRate * 2.6); } const verb = C.createConvolver(); verb.buffer = ir; const wet = C.createGain(); wet.gain.value = .22; verb.connect(wet); wet.connect(out);
  let on = [];
  const node = (x) => { const p = C.createStereoPanner ? C.createStereoPanner() : C.createGain(); if (p.pan) p.pan.value = (x / 1080 - .5) * 1.1; p.connect(out); p.connect(verb); return p; };
  const noise = (t, len, type, f0, f1, q, g0, a, to) => { const s = C.createBufferSource(); s.buffer = nb; s.loop = true; const f = C.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); const g = C.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(g0, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f); f.connect(g); g.connect(to); s.start(t, Math.random() * 2); s.stop(t + len + .05); on.push(s); };
  const crack = (t, x, n, span, g0) => { for (let i = 0; i < n; i++) noise(t + Math.random() ** 1.2 * span, .02 + Math.random() * .03, 'bandpass', 2600 + Math.random() * 4200, 1800, 1.4, g0 * (.3 + Math.random()), .002, node(x + (Math.random() - .5) * 700)); };
  return { C, stream: rec.stream, stop() { on.forEach(s => { try { s.stop(); } catch {} }); on = []; }, play(cues, t0) { for (const [k, at, x, v] of cues) { const t = t0 + Math.max(0, at), to = node(x);
    if (k === 'rise') noise(t, .72, 'bandpass', 900, 3400, 9, .16, .12, to);
    if (k === 'boom') { const big = Math.min(1, v / 700); const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(34, t + .5); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35 + .5 * big, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .5 + .5 * big); o.connect(g); g.connect(to); o.start(t); o.stop(t + 1.1); on.push(o); noise(t, .35 + .5 * big, 'lowpass', 2400, 120, .6, .25 + .4 * big, .004, to); crack(t + .45, x, 14 + 26 * big | 0, 1, .09); }
    if (k === 'fizz') crack(t, x, 60, v, .035); } } };
}
