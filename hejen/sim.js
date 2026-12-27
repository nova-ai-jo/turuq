// السباق نفسه: نفس القوانين للّعب وللتصوير
export const FIN = 900, H = 1 / 60;
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x) => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
export const runOf = (v) => sm((v - 1.5) / 9), dutyOf = (r) => .23 + (1 - r) * .3, travelOf = (v) => cl(.42 + v * .052, .42, 1.2);
export class Race {
  constructor(film) { this.film = film; this.reset(); }
  reset() {
    const f = this.film; this.t = f ? -2 : -3.6; this.clock = f ? 49.6 : 0; this.ts = 1; this.done = 0; this.ev = []; this.steps = [];
    //        s      lat   pace
    const F = [[729, 3.7, 0], [734.6, 4.3, 14.35], [740.5, -1.2, 14.45], [745.5, 1.6, 14.55], [748.5, -4.6, 14.62], [726, -3.6, 14.5], [718, 5.0, 14.4], [719, -.6, 14.6]];
    const L = [[0, .9, 0], [0, 2.9, 14.4], [0, -1.1, 14.5], [0, 4.9, 14.2], [0, -3.1, 14.7], [0, 6.8, 14.0], [0, -5.0, 14.3], [0, -6.9, 14.55]];
    this.r = (f ? F : L).map(([s, lat, pace], i) => ({ i, s, lat, home: lat, pace, v: f ? 14.6 : 0, lv: 0, en: f ? .82 : 1, ph: (i * .37) % 1, fin: 0, spr: 0, sl: 0, whip: 0, tm: i * 1.7 }));
    for (const q of this.r) q.p = { ...q }; this.place = this.rank(); this.sprint = 0; this.cam = { lat: this.r[0].lat, v: this.r[0].v, k: 0, sp: 0, end: 0, lift: 0 }; this.cam.p = { ...this.cam };
  }
  rank() { const o = [...this.r].sort((a, b) => (a.fin || 1e9) - (b.fin || 1e9) || b.s - a.s); return o.indexOf(this.r[0]) + 1; }
  auto() { // a good player's hands
    const p = this.r[0], t = this.t; const key = [[-2, 3.7], [.1, 3.4], [1.0, 2.5], [2.4, .2], [4.9, .1], [6.8, -2.7], [9, -2.6], [12, -1.4]]; let g = key[0][1]; for (let i = 1; i < key.length; i++) if (t >= key[i - 1][0]) g = key[i - 1][1] + (key[i][1] - key[i - 1][1]) * sm((t - key[i - 1][0]) / (key[i][0] - key[i - 1][0]));
    return { x: cl((g - p.lat) * 1.6, -1, 1), go: t > .05, br: false };
  }
  step(inp) {
    const f = this.film; if (f) inp = this.auto(); let dt = H; const P = this.r[0];
    if (this.done) { const u = this.t - this.done; dt *= u < .55 ? .32 : .32 + .68 * sm((u - .55) / 1.1); }
    for (const q of this.r) { delete q.p; q.p = { ...q }; } delete this.cam.p; this.cam.p = { ...this.cam }; this.steps.length = 0;
    this.t += dt; const go = f || this.t >= 0; if (go && !P.fin) this.clock += dt; this.dt = dt;
    const s0 = [...this.r];
    for (const q of this.r) {
      let want, lw = 0; q.tm += dt;
      if (!go) want = 0;
      else if (q.i === 0) {
        let near = 9; for (const o of this.r) if (o !== q) { const d = o.s - q.s; if (d > 2.2 && d < 10 && Math.abs(o.lat - q.lat) < 1.15) near = Math.min(near, d); }
        q.sl += ((near < 9 ? 1 : 0) - q.sl) * dt * 3; const spr = inp.go && q.en > .01 && !q.fin; q.spr += ((spr ? 1 : 0) - q.spr) * dt * 5;
        want = q.fin ? 9.5 : inp.br ? 9 : spr ? 17.6 : 14.5 + q.sl * .5; if (inp.go && !spr && !q.fin) want = 13.4; if (Math.abs(q.lat) > 6.9) want -= 1.6;
        q.en = cl(q.en + dt * (spr ? -.088 : .045 + q.sl * .12), 0, 1); lw = inp.x * 3.4;
      } else {
        const gap = P.s - q.s; want = q.fin ? 9 : q.pace + (f ? 0 : cl(gap * .045, -1.4, 1.5) + Math.sin(this.t * .35 + q.i * 2.1) * .5 + (q.s > FIN - 190 ? .9 : 0)); q.spr = q.s > FIN - 190 ? 1 : 0;
        let tg = q.home + Math.sin(this.t * .22 + q.i * 1.9) * (f ? .25 : .9); for (const o of s0) if (o !== q) { const d = o.s - q.s; if (d > .2 && d < 7.5 && Math.abs(o.lat - q.lat) < 1.5 && o.v < q.v + .3) { tg = o.lat + (q.lat >= o.lat ? 1.9 : -1.9); if (Math.abs(tg) > 7) tg = o.lat - Math.sign(tg) * 1.9; if (d < 3.6) want = Math.min(want, o.v - .3); } }
        lw = cl((tg - q.lat) * 1.1, -1.6, 1.6);
      }
      const acc = want > q.v ? (q.v < 9 ? 5.2 : 2.6) : 3.2; q.v += cl(want - q.v, -acc * dt, acc * dt); q.lv += (lw * cl(q.v / 8, 0, 1) - q.lv) * dt * 5; q.lat += q.lv * dt; if (Math.abs(q.lat) > 7.7) { q.lat = 7.7 * Math.sign(q.lat); q.lv *= .5; }
      q.s += q.v * dt; const run = runOf(q.v), D = dutyOf(run), T = travelOf(q.v), before = q.ph; q.ph += q.v * dt * D / T / 1.04;
      [0, .11, .45, .57].forEach((o, k) => { if (Math.floor(q.ph - o) !== Math.floor(before - o)) this.steps.push([q, k, 0]); if (Math.floor(q.ph - o - D * .92) !== Math.floor(before - o - D * .92)) this.steps.push([q, k, 1]); });
      const wt = q.spr > .5 && !q.fin ? 1 : 0; q.whip += (wt * (Math.sin(q.tm * 13 + q.i) * .75 + .55) - .5 * (1 - wt) - q.whip) * Math.min(1, dt * 22);
      if (!q.fin && q.s >= FIN) { q.fin = this.clock || this.t; if (q === P) { this.done = this.t; this.place = this.rank(); this.ev.push(['fin', this.place]); } }
    }
    for (const a of this.r) for (const b of this.r) if (a.i < b.i) { const ds = a.s - b.s, dl = a.lat - b.lat; if (Math.abs(ds) < 2.9 && Math.abs(dl) < 1.12) { const e = (1.12 - Math.abs(dl)) * .5 * Math.min(1, dt * 9), sg = dl >= 0 ? 1 : -1; a.lat += sg * e; b.lat -= sg * e; if (Math.abs(ds) > 2) { const bk = ds > 0 ? b : a; bk.v = Math.max(0, bk.v - 5 * dt); } } }
    if (!this.done) { const n = this.rank(); if (n < this.place && go && this.t > .5 - (f ? 9 : 0)) { const beat = this.r.filter((o) => o.i && o.s < P.s).sort((a, b) => b.s - a.s)[0]; this.ev.push(['pass', beat ? beat.i : 0, n]); } this.place = n; }
    const c = this.cam; c.lat += (P.lat - c.lat) * dt * 3.2; c.v += (P.v - c.v) * dt * 2; c.sp += (P.spr - c.sp) * dt * 1.8; let lf = 0; for (const q of this.r) if (q.i && !this.done) { const ds = Math.abs(q.s + .4 - (P.s - 4.7)), dl = Math.abs(q.lat - (c.lat * .96 + 1.85)); lf = Math.max(lf, sm((3.6 - ds) / 1.6) * sm((1.45 - dl) / .4)); } if (this.done) for (const q of this.r) if (q.i) { const ds = q.s - P.s, dl = q.lat - P.lat; if (ds > -3.5 && ds < 6 && dl > .4 && dl < 5.5) lf = 1; } c.lift += (lf - c.lift) * dt * (lf > c.lift ? 7 : 2); if (this.done) c.k += H; c.end = sm((c.k - .35) / 1.75);
  }
}
