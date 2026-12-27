import { rng, clamp, lerp, ss } from './util.js';
import { L, DROP, HW, stepH, lineH, TYPES } from './world.js';
export const LANE = 1.12, CS = 1.6, DS = 1.2, MEAT = 20;
const G = 15.5, VJ = 4.75;
export function newState(film) {
  const S = { film, rt: 0, ts: 1, gt: 0, d: 5.55, v: 7.2, lane: 0, x: 0, vx: 0, y: 0, vy: 0, air: 0, at: 0, duck: 0, duckT: 0, ph: .15, meat: MEAT, score: 0, combo: 1, comboT: 0, leap: null, flash: 0, hurt: 0, obs: [], wraps: [], balls: [], dust: [], birds: [], hist: [], pop: null, sfx: [], over: false, overT: 0, built: 0, R: rng(4242), lunge: null, nextLunge: 100, best: 0, shake: 0, swing: 0, swingV: 0, ropeT: {},
    dogs: [{ gap: .75, side: -.88, x: -.88, ph: .5, y: 0, vy: 0, bite: 0, base: .75 }, { gap: 1.15, side: .88, x: .88, ph: .1, y: 0, vy: 0, bite: 0, base: 1.15 }], cam: { th: 2.62, r: 2.15, h: .5, lx: 0 }, front: 1, id: 1 };
  for (let k = 0; k < 7; k++) build(S, k);
  for (let i = 0; i < 90; i++) step(S, 1 / 240, null, true); S.rt = 0; S.score = 0; S.sfx.length = 0; return S;
}
const ob = (S, type, d, lane, o = {}) => S.obs.push({ id: S.id++, type, d, x: lane * LANE, y: 0, r: 0, done: 0, hit: 0, ...o }), wr = (S, d, lane, y = 0) => S.wraps.push({ id: S.id++, d, x: lane * LANE, y, got: 0 });
const flock = (S, d, n) => { for (let i = 0; i < n; i++) S.birds.push({ d: d + (S.R() - .5) * 2.8, x: (S.R() - .5) * 3.8, y: 0, vd: 0, vx: 0, vy: 0, fly: 0, a: S.R() * 6.28, ph: S.R() * 6, t0: S.R() * .22, tint: S.R() }); };
function build(S, k) {
  S.built = k + 1; const D = k * L, land = D + 9.6, R = S.R;
  if (k === 1) { for (let i = 0; i < 3; i++) wr(S, 18.6 + i * 1.3, 0); ob(S, 'crate', 26.2, 0); ob(S, 'gas', 26.6, 1); ob(S, 'pots', 26.4, -1); wr(S, 26.2, 0, .62); return; }
  if (k === 2) { ob(S, 'rope', 34.2, 0); for (let i = 0; i < 3; i++) wr(S, 30.4 + i * 1.1, 0); ob(S, 'gas', 40.4, -1); ob(S, 'ramp', 42.35, 0); for (let i = 0; i < 6; i++) wr(S, 44.6 + i * 1.35, 0, 1.15 + Math.sin((i + 1) / 7 * 3.14) * .75); return; }
  if (k === 3) { flock(S, 56, 22); return; }
  if (k === 4) { for (let i = 0; i < 4; i++) wr(S, 62.2 + i * 1.2, -1); ob(S, 'crate', 70.1, -1); ob(S, 'bin', 70.3, 0); wr(S, 70.1, -1, .62); return; }
  if (k === 5) { ob(S, 'rope', 77.4, 0); wr(S, 74.6, 0); wr(S, 75.8, 0); return; }
  if (k < 1) return;
  const q = R(), l = Math.floor(R() * 3) - 1, l2 = l === 1 ? -1 : l + 1; // stairs part
  if (q < .34) ob(S, 'rope', D + 5.4, 0); else if (q < .62) { ob(S, 'tyre', D + 7, l, { vd: 2.6 }); wr(S, D + 4, l2); wr(S, D + 5.2, l2); wr(S, D + 6.4, l2); } else for (let i = 0; i < 4; i++) wr(S, D + 2.4 + i * 1.3, l);
  const u = R(); if (u < .2) { ob(S, 'ramp', land + 3.95, l); for (let i = 0; i < 6; i++) wr(S, land + 6.2 + i * 1.35, l, 1.15 + Math.sin((i + 1) / 7 * 3.14) * .75); ob(S, 'gas', land + 2, l2); } else { ob(S, R() < .6 ? 'crate' : 'pots', land + 2.4, l); wr(S, land + 2.4, l, .62); if (R() < .3 + k * .02) ob(S, R() < .5 ? 'gas' : 'bin', land + 2.6, l2); if (k > 12 && R() < .4) ob(S, 'gas', land + 2.6, l2 === 1 ? (l === 0 ? -1 : 0) : 1); }
  if (R() < .3) flock(S, land + 4, 12);
}
const say = (S, a, b = '') => { S.pop = { a, b, t: 0 }; };
export function act(S, a) {
  if (S.over) return; if (a === 'L' || a === 'R') { const n = clamp(S.lane + (a === 'L' ? -1 : 1), -1, 1); if (n !== S.lane) { S.lane = n; S.sfx.push('dash'); } }
  if (a === 'U' && !S.air && !S.leap) { S.air = 1; S.vy = VJ; S.duckT = 0; S.at = 0; S.sfx.push('jump'); puff(S, 5, S.d, S.x); }
  if (a === 'D') { if (S.air && !S.leap) S.vy = Math.min(S.vy, -6); S.duckT = .5; S.sfx.push('dash'); }
}
export function puff(S, n, d, x, y = 0, sp = 1) { const R = S.R; for (let i = 0; i < n; i++) S.dust.push({ d: d + (R() - .5) * .25, x: x + (R() - .5) * .3, y: lineH(d) + y + .03, vd: (R() - .1) * 1.6 * sp, vx: (R() - .5) * 1.3 * sp, vy: R() * .9 * sp, t: 0, life: .45 + R() * .5, s: .10 + R() * .16 }); }
export function burst(S, o, vd) { const R = S.R; for (let i = 0; i < 26; i++) S.balls.push({ k: 0, d: o.d + (R() - .5) * .3, x: o.x + (R() - .5) * .9, y: stepH(o.d) + .2 + R() * .3, vd: vd * (.45 + R() * .75), vx: (R() - .5) * 3.4, vy: 1.2 + R() * 3.2, r: R() * 6, c: R(), t: 0 }); }
function hurt(S, o) { if (S.hurt > 0) return; S.hurt = 1.1; S.shake = 1; S.combo = 1; S.sfx.push('hit'); say(S, 'وقعت لحمة!', 'انتبه عالطريق'); const near = Math.min(...S.dogs.map((g) => g.gap)) < .4 && !S.lunge; const n = 5; for (let i = 0; i < n && S.meat > 0; i++) { S.meat--; S.balls.push({ k: 1, d: S.d + .4, x: S.x + (S.R() - .5) * .5, y: lineH(S.d) + .6, vd: S.v * (.3 + S.R() * .3), vx: (S.R() - .5) * 3, vy: 2 + S.R() * 2, r: S.R() * 6, c: S.R(), t: 0 }); } for (const g of S.dogs) g.gap = Math.max(.2, g.gap - .5); if (S.meat <= 0 || near) { S.over = true; S.overT = 0; S.best = Math.max(S.best, Math.floor(S.score)); S.sfx.push('over'); } }
// a good player: reads the lanes ahead
function pilot(S) {
  const near = S.obs.filter((o) => o.d > S.d - .2 && o.d < S.d + 8.5), cost = [-1, 0, 1].map((l) => { let c = Math.abs(l - S.lane) * .35; for (const o of near) { if (o.type === 'rope') continue; if (Math.abs(o.x - l * LANE) < TYPES[o.type].hw + .2) c += o.type === 'ramp' ? -6 : TYPES[o.type].act === 'side' ? 12 : 1.2; } for (const w of S.wraps) if (!w.got && w.d > S.d && w.d < S.d + 7 && Math.abs(w.x - l * LANE) < .3) c -= .8; if (S.lunge && Math.sign(l) === S.lunge.s) c += 9; if (S.lunge && l === 0) c += 1; return c; });
  if (!S.air) { const b = cost.indexOf(Math.min(...cost)) - 1; if (cost[b + 1] < cost[S.lane + 1] - .4 && b !== S.lane) act(S, b < S.lane ? 'L' : 'R'); }
  for (const o of near) { const T = TYPES[o.type], g = o.d - S.d; if (T.act === 'jump' && Math.abs(o.x - S.lane * LANE) < T.hw + .2 && g < S.v * .33 && g > 0 && !S.air) act(S, 'U'); if (T.act === 'duck' && g < S.v * .24 && g > 0 && S.duckT <= 0 && !S.air) act(S, 'D'); }
}
export function step(S, rdt, input, auto) {
  S.rt += rdt; const R = S.R; const tsT = S.over ? .35 : S.leap ? (S.leap.t > .12 && S.leap.t < 1.05 ? .46 : .9) : 1; S.ts += (tsT - S.ts) * (1 - Math.exp(-rdt * 9)); const dt = rdt * S.ts; S.gt += dt;
  if (S.pop && (S.pop.t += rdt) > 1.25) S.pop = null; S.hurt = Math.max(0, S.hurt - dt); S.shake *= Math.exp(-rdt * 5); if (S.comboT > 0 && (S.comboT -= dt) <= 0) S.combo = 1;
  if (S.over) { S.overT += rdt; S.v *= Math.exp(-rdt * 1.4); } else { S.v = 7.2 + clamp((S.d - 90) / 700) * 4.2; if (auto) pilot(S); if (input) for (const a of input.splice(0)) act(S, a); S.score += S.v * dt * 10 * S.combo; }
  const v = S.v * (S.hurt > .75 ? .75 : 1) * (S.leap ? 1.04 : 1); S.d += v * dt; S.ph += dt * lerp(2.85, 3.3, clamp((S.v - 7) / 4)) * (S.over ? S.v / 7 : 1); const fp = S.ph - Math.floor(S.ph); if (!S.air && fp < S.pfp) { S.sfx.push('step'); puff(S, 2, S.d + .1, S.x); } S.pfp = fp;
  while (S.built * L < S.d + 110) build(S, S.built);
  // sideways
  const tx = S.lane * LANE, ax = (tx - S.x) * 95 - S.vx * 17; S.vx += ax * dt; S.x += S.vx * dt; S.swingV += (-S.swing * 130 - S.swingV * 9 - S.vx * 9 + Math.cos(S.ph * 6.283) * 14) * dt; S.swing += S.swingV * dt;
  // up and down
  if (S.air) { const g = S.leap ? S.leap.g : G; S.vy -= g * dt; S.y += S.vy * dt; S.at = clamp(.5 - S.vy / (2 * (S.leap ? S.leap.v : VJ))); if (S.leap) S.leap.t += dt; if (S.y <= 0 && S.vy < 0) { S.y = 0; S.air = 0; S.sfx.push('land'); puff(S, S.leap ? 26 : 7, S.d + .2, S.x, 0, S.leap ? 1.7 : 1); if (S.leap) { say(S, 'طارت البسّة!', `${Math.round(S.d - S.leap.d0)} متر بنطّة وحدة`); S.score += 500 * S.combo; bump(S); S.shake = .5; } S.leap = null; } }
  S.airW = (S.airW || 0) + ((S.air ? 1 : 0) - (S.airW || 0)) * (1 - Math.exp(-dt * (S.air ? 22 : 12))); if (S.duckT > 0) S.duckT -= dt; S.duck += ((S.duckT > 0 ? 1 : 0) - S.duck) * (1 - Math.exp(-dt * 17));
  // things on the way
  for (const o of S.obs) { const T = TYPES[o.type]; if (o.vd && o.d < S.d + 24) { o.d += o.vd * dt; o.r += o.vd * dt / .285; o.y = Math.abs(Math.sin(o.d * 3.9)) * .12; } if (o.hit) { o.ht += dt; continue; }
    const g = o.d - S.d; if (S.over || o.done) continue; if (T.act === 'ramp') { if (Math.abs(g) < .5 && !S.air && Math.abs(o.x - S.x) < T.hw) { o.done = 1; S.leap = { t: 0, g: 6.6, v: 5.15, d0: S.d }; S.air = 1; S.vy = 5.15; S.duckT = 0; S.at = 0; S.y = .25; S.sfx.push('leap'); puff(S, 10, S.d, S.x); } continue; }
    if (Math.abs(g) < T.d + .16 && Math.abs(o.x - S.x) < T.hw + .16) { const safe = T.act === 'duck' ? S.duck > .45 || S.y > 1.9 : S.y > T.h - .12; if (!safe) { o.done = 1; o.hit = T.act === 'duck' ? 0 : 1; o.ht = 0; hurt(S, o); if (o.type === 'crate') burst(S, o, S.v); } }
    if (g < -T.d - .2) { o.done = 1; if (T.act === 'jump' && Math.abs(o.x - S.x) < T.hw + .2) { say(S, S.combo > 1 ? 'كمان نطّة!' : 'نطّة!', `+${100 * S.combo}`); S.score += 100 * S.combo; bump(S); } else if (T.act === 'duck') { say(S, 'من تحت الغسيل!', `+${120 * S.combo}`); S.score += 120 * S.combo; bump(S); S.ropeT[o.id] = S.gt; } else if (T.act === 'side' && Math.abs(o.x - S.x) < T.hw + .85) S.score += 40 * S.combo; } }
  for (const w of S.wraps) { if (!w.got && !S.over && Math.abs(w.d - S.d - .3) < .5 && Math.abs(w.x - S.x) < .55 && Math.abs(w.y - S.y) < .75) { w.got = 1e-4; S.score += 50 * S.combo; S.sfx.push('eat'); } if (w.got) w.got += dt; }
  // dogs
  if (!S.over && S.d > S.nextLunge && !S.leap && !S.lunge) { S.lunge = { t: 0, s: R() < .5 ? -1 : 1 }; S.nextLunge = S.d + 75 + R() * 40; say(S, S.lunge.s > 0 ? 'الكلب ع يمينك!' : 'الكلب ع شمالك!', 'اهرب للجهة الثانية'); S.sfx.push('bark'); }
  if (S.first === undefined && S.d > 58.6) { S.first = 1; S.lunge = { t: 0, s: 1 }; S.nextLunge = 150; say(S, 'الكلب ع يمينك!', 'اهرب للجهة الثانية'); S.sfx.push('bark'); }
  if (S.lunge) { const l = S.lunge; l.t += dt; if (l.t > .75 && l.t < 1.15 && !S.over && !l.hit && Math.sign(S.lane) === l.s && S.y < .5) { l.hit = 1; hurt(S); } if (l.t > 1.35) { if (!l.hit) { say(S, 'فلتت منه!', `+${150 * S.combo}`); S.score += 150 * S.combo; bump(S); } S.lunge = null; } }
  S.hist.push([S.d, S.x]); if (S.hist.length > 700) S.hist.splice(0, 200);
  S.dogs.forEach((g, i) => { const far = S.leap ? 5.2 + i * .6 : S.over ? .25 + i * .5 : g.base + (S.film ? 0 : clamp(S.rt * .02, 0, .9)) + Math.sin(S.gt * 1.3 + i * 2) * .18; let rate = S.leap ? 1.7 : S.over ? 2 : g.gap > far ? 1.05 : .35; let want = far, sx = g.side; const lun = S.lunge && (S.lunge.s > 0) === (g.side > 0); if (lun) { const t = S.lunge.t; want = lerp(far, -.25, ss(.25, .8, t) * (1 - ss(1.05, 1.35, t))); rate = 5; } g.gap += clamp(want - g.gap, -3.4 * dt * rate, 3 * dt * rate); g.bite = lerp(g.bite, lun ? 1 : .2 + .2 * Math.sin(S.gt * 3 + i), 1 - Math.exp(-dt * 8));
    const d = S.d - g.gap - .75; let hx = S.x; for (let j = S.hist.length - 1; j >= 0; j--) if (S.hist[j][0] <= d) { hx = S.hist[j][1]; break; } const X = lun ? S.lunge.s * LANE * 1.02 : clamp(hx * .7 + sx, -1.85, 1.85); g.x += (X - g.x) * (1 - Math.exp(-dt * (lun ? 9 : 5))); g.d = d; g.ph += dt * 2.65;
    for (const o of S.obs) { if (Math.abs(o.d - d - .75) < .3 && !o.hit && o.type !== 'rope' && o.type !== 'ramp' && Math.abs(o.x - g.x) < TYPES[o.type].hw + .3 && !S.leap) { if (o.type === 'crate') { o.hit = 1; o.ht = 0; burst(S, o, 6.4); S.sfx.push('crash'); } else if (g.y === 0) g.vy = 4.6; } }
    if (g.vy || g.y > 0) { g.vy -= G * dt; g.y += g.vy * dt; if (g.y <= 0) { g.y = 0; g.vy = 0; } } });
  // round things bounce down the steps
  for (const b of S.balls) { b.t += dt; b.vy -= 9.8 * dt; b.d += b.vd * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vd * dt / .06; const f = stepH(b.d) + (b.k ? .02 : .045); if (b.y < f) { if (f - b.y > .12 && b.vd < 0) b.vd *= -.3; b.y = f; b.vy = Math.abs(b.vy) * (b.k ? .1 : .52); b.vd *= b.k ? .4 : .96; b.vx *= .9; } if (Math.abs(b.x) > HW - .05) { b.x = Math.sign(b.x) * (HW - .05); b.vx *= -.5; } }
  for (const p of S.dust) { p.t += dt; const k = Math.exp(-dt * 3); p.vd *= k; p.vx *= k; p.vy = p.vy * k + .1 * dt; p.d += p.vd * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  for (const b of S.birds) { if (!b.fly && S.d > b.d - 5.2 - b.t0 * 5) { b.fly = 1; b.vy = 2.2 + R() * 1.8; b.vd = 3.4 + R() * 3.6; b.vx = (R() - .5) * 4.5; if (!S.flap) S.sfx.push('birds'); } if (b.fly) { b.y += b.vy * dt; b.d += b.vd * dt; b.x = clamp(b.x + b.vx * dt, -2.2 - b.y * .8, 2.2 + b.y * .8); b.vy += (2.9 - b.vy) * dt * .8; b.ph += dt * 52; b.a = Math.atan2(b.vx, b.vd); } }
  if (S.dust.length > 160) S.dust.splice(0, S.dust.length - 160); S.balls = S.balls.filter((b) => b.t < 6 && b.d > S.d - 9); S.birds = S.birds.filter((b) => b.d > S.d - 12 && b.y < 26); S.obs = S.obs.filter((o) => o.d > S.d - 12); S.wraps = S.wraps.filter((o) => o.d > S.d - 6 && o.got < .3); S.dust = S.dust.filter((p) => p.t < p.life);
  // camera: opens in front of the cat, swings behind it, goes round again in the big jump
  const c = S.cam, fr = S.over ? 1 : S.rt < .8 ? 1 : S.leap && S.leap.t > .05 && S.leap.t < 1.12 ? 1 : 0; const k = 1 - Math.exp(-rdt * 1); S.fv = S.fv || 0; const acc = (fr - S.front) * 26 - S.fv * 10; S.fv += acc * rdt; S.front += S.fv * rdt; S.leapW = (S.leapW || 0) + ((S.leap ? 1 : 0) - (S.leapW || 0)) * (1 - Math.exp(-rdt * 4)); c.lx += (S.x - c.lx) * (1 - Math.exp(-dt * 6));
}
function bump(S) { S.combo = Math.min(5, S.combo + 1); S.comboT = 6; }
