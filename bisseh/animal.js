import * as THREE from 'three';
import { clamp, lerp, ss, rng, vn } from './util.js';
// ---------- a four-legged animal: smooth skin from an implicit surface, bones, fur shells, gallop by foot targets
const CAT = {
  J: { pelvis: [0, .25, .15], spine: [0, .262, .03], chest: [0, .255, -.1], neck: [0, .275, -.185], head: [0, .325, -.245], jaw: [0, .322, -.285],
    fU: [.042, .222, -.14], fL: [.048, .14, -.112], fP: [.048, .038, -.135], fT: [.048, .012, -.165], hU: [.045, .228, .145], hL: [.058, .14, .098], hM: [.054, .083, .19], hT: [.054, .016, .168],
    t: [[0, .262, .2], [0, .275, .265], [0, .285, .33], [0, .292, .395], [0, .298, .455], [0, .302, .51], [0, .305, .56]] },
  k: .022, h: .0085, F: 7.2, fur: 1
};
const DOG = {
  J: { pelvis: [0, .5, .27], spine: [0, .51, .06], chest: [0, .5, -.19], neck: [0, .56, -.34], head: [0, .72, -.46], jaw: [0, .7, -.52],
    fU: [.075, .45, -.27], fL: [.085, .29, -.2], fP: [.085, .085, -.235], fT: [.085, .02, -.29], hU: [.075, .45, .25], hL: [.1, .28, .17], hM: [.09, .17, .34], hT: [.09, .025, .3],
    t: [[0, .53, .34], [0, .6, .42], [0, .69, .47], [0, .78, .46], [0, .84, .4], [0, .86, .33], [0, .84, .28]] },
  k: .04, h: .0165, F: 4.4, fur: 1
};
const V = (a) => new THREE.Vector3(...a), mir = (a, s) => [a[0] * s, a[1], a[2]];
function prims(type, J) { // [bone, a, b, ra, rb, xscale, furLen]
  const L = [], cat = type === 'cat', add = (b, p, q, r, s, x = 1, f = .01) => L.push({ b, a: V(p), c: V(q), r, s, x, f });
  if (cat) {
    add('pelvis', [0, .245, .165], [0, .25, .09], .056, .058, .95, .013); add('spine', [0, .246, .09], [0, .245, -.02], .057, .06, .98, .014); add('chest', [0, .243, -.02], [0, .24, -.13], .062, .066, .92, .014);
    add('neck', [0, .262, -.15], [0, .315, -.24], .05, .038, 1, .016);
    add('head', [0, .347, -.268], [0, .347, -.282], .045, .045, 1.13, .006); for (const s of [1, -1]) { add('head', [.022 * s, .333, -.286], [.02 * s, .331, -.3], .026, .02, 1, .006); add('head', [.0095 * s, .3305, -.327], [.0085 * s, .331, -.333], .0135, .012, 1, .0025); }
    add('head', [0, .35, -.305], [0, .3395, -.334], .02, .0095, 1, .002); add('head', [0, .3385, -.3435], [0, .3375, -.3445], .0052, .005, 1.4, 0); add('jaw', [0, .315, -.297], [0, .312, -.32], .014, .011, 1.2, .003);
  } else {
    add('pelvis', [0, .5, .3], [0, .505, .16], .095, .09, .9, .012); add('spine', [0, .5, .16], [0, .49, -.04], .088, .105, .85, .012); add('chest', [0, .48, -.04], [0, .455, -.25], .125, .13, .78, .013);
    add('neck', [0, .52, -.29], [0, .69, -.44], .1, .072, .85, .018);
    add('head', [0, .735, -.475], [0, .735, -.5], .072, .07, 1.02, .007); add('head', [0, .725, -.54], [0, .7, -.665], .05, .033, .92, .004); add('head', [0, .712, -.69], [0, .708, -.694], .018, .017, 1.15, 0); for (const s of [1, -1]) add('head', [.035 * s, .71, -.5], [.03 * s, .705, -.55], .042, .03, 1, .006);
    add('jaw', [0, .672, -.53], [0, .655, -.645], .032, .019, 1.05, .003);
  }
  const g = cat ? 1 : 1.9;
  for (const [s, n] of [[1, 'R'], [-1, 'L']]) { const q = (k) => mir(J[k], s);
    add('fU' + n, q('fU'), q('fL'), .036 * g, .021 * g, .85, .009); add('fL' + n, q('fL'), q('fP'), .02 * g, .0135 * g, 1, .005); add('fP' + n, q('fP'), q('fT'), .0145 * g, .0155 * g, 1.15, .004);
    add('hU' + n, q('hU'), q('hL'), .047 * g, .028 * g, .75, .011); add('hL' + n, q('hL'), q('hM'), .026 * g, .0135 * g, .9, .006); add('hM' + n, q('hM'), q('hT'), .0135 * g, .0145 * g, 1, .004); const t = q('hT'); add('hP' + n, t, [t[0], t[1] - .002, t[2] - .03 * g], .0145 * g, .0145 * g, 1.15, .004); }
  for (let i = 0; i < 6; i++) add('t' + i, J.t[i], J.t[i + 1], (cat ? .0125 : .026) - i * (cat ? .0006 : .0022), (cat ? .0119 : .0238) - i * (cat ? .0006 : .0022), 1, cat ? .019 : .034);
  return L;
}
const _p = new THREE.Vector3();
const dist = (L, p, k, out) => { let d = 1; for (let i = 0; i < L.length; i++) { const q = L[i], bx = q.c.x - q.a.x, by = q.c.y - q.a.y, bz = q.c.z - q.a.z, px = p.x - q.a.x, py = p.y - q.a.y, pz = p.z - q.a.z, t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); const e = Math.hypot((px - bx * t) / q.x, py - by * t, pz - bz * t) - lerp(q.r, q.s, t); if (out) out[i] = e; const kk = q.b === 'jaw' ? .004 : Math.min(k, q.r * 1.1), h = Math.max(kk - Math.abs(d - e), 0) / kk; d = Math.min(d, e) - h * h * kk * .25; } return d; };
function skin(L, k, h) { // naive surface nets
  const lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = lo.clone().negate(); for (const q of L) for (const [v, r] of [[q.a, q.r], [q.c, q.s]]) { lo.min(_p.copy(v).addScalar(-r * 1.2 - h * 2)); hi.max(_p.copy(v).addScalar(r * 1.2 + h * 2)); }
  const n = [0, 1, 2].map((i) => Math.ceil((hi.getComponent(i) - lo.getComponent(i)) / h) + 1), id = (x, y, z) => x + n[0] * (y + n[1] * z), D = new Float32Array(n[0] * n[1] * n[2]), I = new Int32Array(D.length).fill(-1), pos = [], idx = [], p = new THREE.Vector3();
  for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) D[id(x, y, z)] = dist(L, p.set(lo.x + x * h, lo.y + y * h, lo.z + z * h), k);
  for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) { let c = 0, sx = 0, sy = 0, sz = 0; const v = []; for (let i = 0; i < 8; i++) v.push(D[id(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2))]);
    for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) { const a = v[i], e = v[i | b]; if (a < 0 !== e < 0) { const t = a / (a - e); c++; sx += (i & 1) + (b === 1 ? t : 0); sy += (i >> 1 & 1) + (b === 2 ? t : 0); sz += (i >> 2) + (b === 4 ? t : 0); } }
    if (c) { I[id(x, y, z)] = pos.length / 3; pos.push(lo.x + (x + sx / c) * h, lo.y + (y + sy / c) * h, lo.z + (z + sz / c) * h); } }
  for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) { const a = D[id(x, y, z)] < 0; const f = (b, q, r, s, t) => { if (a === b) return; if (a) idx.push(q, r, s, q, s, t); else idx.push(q, s, r, q, t, s); };
    f(D[id(x + 1, y, z)] < 0, I[id(x, y - 1, z - 1)], I[id(x, y, z - 1)], I[id(x, y, z)], I[id(x, y - 1, z)]); f(D[id(x, y + 1, z)] < 0, I[id(x - 1, y, z - 1)], I[id(x - 1, y, z)], I[id(x, y, z)], I[id(x, y, z - 1)]); f(D[id(x, y, z + 1)] < 0, I[id(x - 1, y - 1, z)], I[id(x, y - 1, z)], I[id(x, y, z)], I[id(x - 1, y, z)]); }
  const nor = [], e = h * .4, gr = new THREE.Vector3(); // pull points onto the real surface
  for (let i = 0; i < pos.length; i += 3) for (let it = 0; it < 3; it++) { p.set(pos[i], pos[i + 1], pos[i + 2]); const d = dist(L, p, k), g = (a) => { p.setComponent(a, pos[i + a] + e); const u = dist(L, p, k); p.setComponent(a, pos[i + a] - e); const w = dist(L, p, k); p.setComponent(a, pos[i + a]); return u - w; }; gr.set(g(0), g(1), g(2)).normalize(); if (it < 2) for (let a = 0; a < 3; a++) pos[i + a] -= gr.getComponent(a) * d * .8; else nor.push(gr.x, gr.y, gr.z); }
  return { pos, nor, idx };
}
let N3; const noise3 = () => { if (N3) return N3; const r = rng(5), d = new Uint8Array(64 ** 3).map(() => r() * 255); N3 = new THREE.Data3DTexture(d, 64, 64, 64); N3.format = THREE.RedFormat; N3.wrapS = N3.wrapT = N3.wrapR = THREE.RepeatWrapping; N3.minFilter = N3.magFilter = THREE.LinearFilter; N3.unpackAlignment = 1; N3.needsUpdate = true; return N3; };
const furMat = (F, stripe, isFur) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .8 });
  m.onBeforeCompile = (s) => { s.uniforms.tN = { value: noise3() }; s.uniforms.uF = { value: F }; s.uniforms.uSt = { value: new THREE.Color(stripe) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float shell;attribute float furL;attribute vec2 pat;varying vec3 vR;varying float vS;varying vec2 vP;varying float vF;')
      .replace('#include <begin_vertex>', isFur ? 'vec3 transformed=position+normal*shell*furL+vec3(0.,-.25,.55)*shell*shell*furL;vR=position;vS=shell;vP=pat;vF=furL;' : 'vec3 transformed=position;vR=position;vS=0.;vP=pat;vF=furL;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler3D tN;uniform float uF;uniform vec3 uSt;varying vec3 vR;varying float vS;varying vec2 vP;varying float vF;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      float n1=texture(tN,vR*uF).r,n2=texture(tN,vR*uF*.23+.31).r,n3=texture(tN,vR*uF*.06+.7).r;
      ${isFur ? 'if(n1*.72+n2*.33<vS*.93||(vF<.0004&&vS>.01))discard;' : ''}
      float st=sin(vP.x+(n3-.5)*5.+(n2-.5)*1.6);diffuseColor.rgb=mix(diffuseColor.rgb,uSt,vP.y*smoothstep(.1,.75,st));
      diffuseColor.rgb*=(.8+.4*n2)*(.86+.28*n1);${isFur ? 'diffuseColor.rgb*=mix(.5,1.12,vS);' : 'if(vF>.0004)diffuseColor.rgb*=.5;'}`); };
  m.customProgramCacheKey = () => 'fur' + isFur; return m; };
export class Animal {
  constructor(type, look, shells) {
    const T = type === 'cat' ? CAT : DOG, J = T.J, cat = type === 'cat'; this.cat = cat; this.J = J; this.g = new THREE.Group();
    const B = this.b = {}, bones = [], W = {}; const bone = (n, par, w) => { const b = new THREE.Bone(); W[n] = V(w); b.position.copy(W[n]); if (par) { b.position.sub(W[par]); B[par].add(b); } B[n] = b; b.userData.i = bones.length; bones.push(b); };
    bone('pelvis', null, J.pelvis); bone('spine', 'pelvis', J.spine); bone('chest', 'spine', J.chest); bone('neck', 'chest', J.neck); bone('head', 'neck', J.head); bone('jaw', 'head', J.jaw);
    for (const [s, n] of [[1, 'R'], [-1, 'L']]) { bone('fU' + n, 'chest', mir(J.fU, s)); bone('fL' + n, 'fU' + n, mir(J.fL, s)); bone('fP' + n, 'fL' + n, mir(J.fP, s)); bone('hU' + n, 'pelvis', mir(J.hU, s)); bone('hL' + n, 'hU' + n, mir(J.hL, s)); bone('hM' + n, 'hL' + n, mir(J.hM, s)); bone('hP' + n, 'hM' + n, mir(J.hT, s)); }
    for (let i = 0; i < 6; i++) bone('t' + i, i ? 't' + (i - 1) : 'pelvis', J.t[i]);
    const L = prims(type, J), sk = skin(L, T.k, T.h), n0 = sk.pos.length / 3, si = [], sw = [], col = [], fl = [], pat = [], d = [], p = new THREE.Vector3(), c = new THREE.Color();
    for (let i = 0; i < n0; i++) { p.fromArray(sk.pos, i * 3); dist(L, p, T.k, d); const m = Math.min(...d), w = {}; let f = 0, tw = 0; L.forEach((q, j) => { const e = Math.exp(-(d[j] - m) / (T.k * .42)); w[q.b] = Math.max(w[q.b] || 0, e); f += q.f * e; tw += e; });
      const s = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4); while (s.length < 4) s.push(['pelvis', 0]); const t = s.reduce((a, b) => a + b[1], 0); for (const [k, v] of s) { si.push(B[k].userData.i); sw.push(v / t); }
      let F = f / tw; const bn = s[0][0], o = { stripe: 0, s: 0 }; look.color(p, bn, c, o, sk.nor.slice(i * 3, i * 3 + 3)); if (o.bare) F = 0; fl.push(F * (look.len || 1)); col.push(c.r, c.g, c.b); pat.push(o.s, o.stripe); }
    // ears
    const ear = (s) => { const nu = 10, nv = 12, b0 = sk.pos.length / 3, E = look.ear; for (let side = 0; side < 2; side++) { const b = sk.pos.length / 3; for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { const U = u / nu * 2 - 1, q = v / nv, hw = E.w * Math.pow(1 - q, .62) * (1 + .3 * q) + .0006, cup = (1 - U * U) * E.d * (1 - q * .7);
          p.set(U * hw, q * E.h, cup + (side ? -.0012 : .0012) * E.th); if (E.fold && q > .5) { const r = (q - .5) * E.fold; const y = E.h * .5 + Math.sin(r) * E.h * .5 / E.fold * 1; p.z -= (1 - Math.cos(r)) * E.h * .55; p.y = y; }
          p.applyEuler(new THREE.Euler(E.rx, -s * E.ry, -s * E.rz)).add(p.clone().set(E.p[0] * s, E.p[1], E.p[2])); sk.pos.push(p.x, p.y, p.z); const nn = new THREE.Vector3(U * .7, .1, side ? -1 : 1).normalize().applyEuler(new THREE.Euler(E.rx, -s * E.ry, -s * E.rz)); sk.nor.push(nn.x, nn.y, nn.z);
          c.set(side ? look.earIn : look.earOut); if (side) c.lerp(new THREE.Color(look.earOut), Math.max(Math.abs(U) ** 4, q ** 3)); col.push(c.r, c.g, c.b); pat.push(0, 0); fl.push(side ? (Math.abs(U) > .55 ? .006 : .0012) : .004); si.push(B.head.userData.i, 0, 0, 0); sw.push(1, 0, 0, 0); }
        for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const a = b + v * (nu + 1) + u, e = a + nu + 1; if (side) sk.idx.push(a, e, a + 1, a + 1, e, e + 1); else sk.idx.push(a, a + 1, e, a + 1, e + 1, e); } } }; ear(1); ear(-1);
    const attrs = (g) => { const f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', sk.pos, 3); f('normal', sk.nor, 3); f('color', col, 3); f('furL', fl, 1); f('pat', pat, 2); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); f('skinWeight', sw, 4); g.setIndex(sk.idx); return g; };
    const base = attrs(new THREE.BufferGeometry()), fur = attrs(new THREE.InstancedBufferGeometry()), sh = []; for (let i = 1; i <= shells; i++) sh.push(i / shells); fur.setAttribute('shell', new THREE.InstancedBufferAttribute(new Float32Array(sh), 1)); fur.instanceCount = shells;
    this.g.add(B.pelvis); this.g.updateMatrixWorld(true); const S = new THREE.Skeleton(bones);
    const m1 = new THREE.SkinnedMesh(base, furMat(T.F, look.stripe, false)), m2 = new THREE.SkinnedMesh(fur, furMat(T.F, look.stripe, true)); m1.material.side = THREE.DoubleSide; for (const m of [m1, m2]) { m.frustumCulled = false; m.receiveShadow = true; this.g.add(m); m.bind(S, new THREE.Matrix4()); } m1.castShadow = true; this.verts = n0;
    // eyes
    const ec = document.createElement('canvas'); ec.width = ec.height = 128; const x = ec.getContext('2d'); x.fillStyle = '#1a0f08'; x.fillRect(0, 0, 128, 128); const gr = x.createRadialGradient(64, 64, 8, 64, 64, 54); look.iris.forEach((q, i) => gr.addColorStop(i / (look.iris.length - 1), q)); x.fillStyle = gr; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.fill(); x.globalAlpha = .25; for (let i = 0; i < 90; i++) { x.strokeStyle = i & 1 ? '#fff6b0' : '#304010'; const a = i * .0698; x.beginPath(); x.moveTo(64 + Math.cos(a) * 14, 64 + Math.sin(a) * 14); x.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); x.stroke(); } x.globalAlpha = 1; x.fillStyle = '#050302'; x.beginPath(); x.ellipse(64, 64, cat ? 15 : 25, cat ? 36 : 25, 0, 0, 7); x.fill();
    const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace; const em = new THREE.MeshPhysicalMaterial({ map: et, roughness: .25, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.6 });
    for (const s of [1, -1]) { const g = new THREE.SphereGeometry(look.eye.r, 24, 18), q = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, .5 - q.getX(i) / look.eye.r * .55, .5 + q.getY(i) / look.eye.r * .55); const m = new THREE.Mesh(g, em); m.position.set(look.eye.p[0] * s, look.eye.p[1], look.eye.p[2]).sub(W.head); m.rotation.set(.0, -s * look.eye.a, 0); B.head.add(m); }
    if (cat) { const wm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4 }), wr = rng(3); for (const s of [1, -1]) for (let i = 0; i < 8; i++) { const c = new THREE.QuadraticBezierCurve3(V([.014 * s, .331 + (i % 4) * .0022, -.331]), V([.045 * s, .336 + (i % 4) * .006 - .006, -.34 + wr() * .02]), V([(.085 + wr() * .015) * s, .318 + (i % 4) * .012, -.305 + wr() * .03])), m = new THREE.Mesh(new THREE.TubeGeometry(c, 10, .00045, 4), wm); m.position.sub(W.head); B.head.add(m); } }
    else { const tm = new THREE.MeshPhysicalMaterial({ color: 0xd9606a, roughness: .35, clearcoat: .6 }), tg = new THREE.SphereGeometry(1, 20, 12); const m = this.tongue = new THREE.Mesh(tg, tm); m.scale.set(.021, .006, .06); m.position.set(0, .685, -.63).sub(W.jaw); m.rotation.x = .3; B.jaw.add(m); const wm = new THREE.MeshStandardMaterial({ color: 0xf6efdc, roughness: .3 }); for (const s of [1, -1]) for (let i = 0; i < 7; i++) { const big = i === 1; const c = new THREE.Mesh(new THREE.ConeGeometry(big ? .0065 : .0045, big ? .024 : .011, 7), wm); c.rotation.x = Math.PI; c.position.set(s * (.013 + i * .0022), .682 - (big ? .006 : 0), -.678 + i * .017).sub(W.head); B.head.add(c); const e = c.clone(); e.rotation.x = 0; e.position.set(s * (.011 + i * .002), .674, -.655 + i * .016).sub(W.jaw); B.jaw.add(e); } }
    this.W = W; const a2 = (a, b) => Math.atan2(b[2] - a[2], b[1] - a[1]), l2 = (a, b) => Math.hypot(b[2] - a[2], b[1] - a[1]);
    this.A = { fU: a2(J.fU, J.fL), fL: a2(J.fL, J.fP), hU: a2(J.hU, J.hL), hL: a2(J.hL, J.hM) }; this.l = { fU: l2(J.fU, J.fL), fL: l2(J.fL, J.fP), hU: l2(J.hU, J.hL), hL: l2(J.hL, J.hM) }; this.leg = J.fU[1];
  }
  // ph gallop phase, air 0..1 weight, at 0..1 progress in the air, duck 0..1
  pose({ ph, air = 0, at = 0, duck = 0, turn = 0, time = 0, bite = 0, look = 0, big = 0 }) {
    const { b, J, A, l, leg, cat } = this, f0 = Math.cos((ph + .05) * 6.2832), f = lerp(f0, lerp(-.75, .55, ss(.45, 1, at)) - .15 * big, air) * (1 - duck * .6), PI2 = 6.2832;
    const rock = Math.sin((ph + .12) * PI2) * .1 * (1 - air) * (1 - duck), bob = (Math.cos((ph * 2 + .2) * PI2) * .02 + .012) * (1 - air) * leg / .22 * (1 - duck);
    const pr = .42 * f + rock, sr = -.42 * f, cr = pr + sr * 2; b.pelvis.position.set(0, J.pelvis[1] + bob - duck * leg * .47 - f * .012, J.pelvis[2] - f * leg * .16); b.pelvis.rotation.set(pr, turn * .15, 0); b.spine.rotation.set(sr, turn * .25, 0); b.chest.rotation.set(sr, turn * .25, 0);
    const want = cat ? .1 - big * .3 - duck * .1 + Math.sin((ph + .3) * PI2) * .05 * (1 - air) : -.05 + Math.sin((ph + .3) * PI2) * .09; const nk = -cr * .65 - duck * .35 + (cat ? .05 : -.42); b.neck.rotation.set(nk, turn * .2 + look * .5, 0); b.head.rotation.set(want - cr - nk + (cat ? 0 : .12), turn * .2 + look * .5, 0); b.jaw.rotation.x = cat ? -.1 : -.2 - .3 * bite - .06 * Math.sin(time * 26);
    const rot = (y, z, a) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)], pp = b.pelvis.position, o1 = rot(J.spine[1] - J.pelvis[1], J.spine[2] - J.pelvis[2], pr), o2 = rot(J.chest[1] - J.spine[1], J.chest[2] - J.spine[2], pr + sr), cy = pp.y + o1[0] + o2[0], cz = pp.z + o1[1] + o2[1], R = leg * .92, duty = .3;
    const foot = (p) => { p -= Math.floor(p); if (p < duty) return [0, lerp(-R, R, p / duty), 0]; const u = (p - duty) / (1 - duty); return [Math.sin(Math.PI * Math.pow(u, .8)) * leg * .52, lerp(R, -R, ss(0, .92, u)), Math.sin(Math.PI * Math.min(1, u * 1.15))]; };
    const solve = (hy, hz, ty, tz, a, c, s) => { let dy = ty - hy, dz = tz - hz, D = clamp(Math.hypot(dy, dz), Math.abs(a - c) + .002, a + c - .0015), F = Math.atan2(dz, dy); if (F < 0) F += PI2; const u = F + s * Math.acos(clamp((a * a + D * D - c * c) / (2 * a * D), -1, 1)), ky = hy + Math.cos(u) * a, kz = hz + Math.sin(u) * a, ey = hy + Math.cos(F) * D, ez = hz + Math.sin(F) * D; let w = Math.atan2(ez - kz, ey - ky); return [u, w]; };
    const wr = (x) => x - PI2 * Math.round(x / PI2);
    for (const [n, i] of [['R', 0], ['L', 1]]) {
      let F = foot(ph - .42 - i * .09), H = foot(ph - i * .08); const dq = duck; F = F.map((v, k) => lerp(v, [0, -leg * .95 - i * leg * .12, 0][k], dq * .85)); H = H.map((v, k) => lerp(v, [0, leg * (.55 + i * .15), .2][k], dq * .85));
      const s1 = ss(.35, .95, at), af = [lerp(leg * .75, leg * .22, s1), lerp(-leg * .95, -leg * .8, s1) - i * leg * .12, lerp(.9, .1, s1)], ah = [lerp(leg * .5, leg * .55, s1), lerp(leg * 1.25, -leg * .1, s1) + i * leg * .1, lerp(1.1, .6, s1)];
      F = F.map((v, k) => lerp(v, af[k], air)); H = H.map((v, k) => lerp(v, ah[k], air));
      { const [y, z] = rot(J.fU[1] - J.chest[1], J.fU[2] - J.chest[2], cr), w = F[2] * 1.5, e = rot(J.fP[1] - J.fT[1], J.fP[2] - J.fT[2], w), S = solve(cy + y, cz + z, F[0] + J.fT[1] + e[0], F[1] + J.fU[2] + e[1], l.fU, l.fL, -1), u = wr(S[0] - A.fU), v = wr(S[1] - A.fL); b['fU' + n].rotation.x = u - cr; b['fL' + n].rotation.x = wr(v - u); b['fP' + n].rotation.x = wr(w - v); }
      { const [y, z] = rot(J.hU[1] - J.pelvis[1], J.hU[2] - J.pelvis[2], pr), w = -.35 + (H[1] / R) * .55 + H[2] * .7, e = rot(J.hM[1] - J.hT[1], J.hM[2] - J.hT[2], w), S = solve(pp.y + y, pp.z + z, H[0] + J.hT[1] + e[0], H[1] + J.hU[2] + e[1], l.hU, l.hL, 1), u = wr(S[0] - A.hU), v = wr(S[1] - A.hL); b['hU' + n].rotation.x = u - pr; b['hL' + n].rotation.x = wr(v - u); b['hM' + n].rotation.x = wr(w - v); b['hP' + n].rotation.x = H[2] * .6 - w; }
    }
    for (let i = 0; i < 6; i++) { const q = b['t' + i], s = Math.sin(time * 8 - i * .75); if (cat) q.rotation.set((i === 0 ? -.35 - pr * .8 : i < 3 ? -.1 : .13) + s * .1 + air * (i ? .06 : -.1), -turn * .25 + Math.sin(time * 5.2 - i * .7) * .13, 0); else q.rotation.set(i ? s * .05 : -pr * .7, Math.sin(time * 11 - i * .5) * .12, 0); }
  }
}

const mixc = (c, a, b, t) => c.set(a).lerp(new THREE.Color(b), clamp(t));
export const LOOKS = {
  cat: { stripe: 0xa04c10, iris: ['#b9c24a', '#c8c23c', '#8fa02e', '#3a4a14'], eye: { r: .0118, p: [.0215, .3515, -.3145], a: .3 }, earIn: 0xd99a86, earOut: 0xd98a3e, ear: { p: [.027, .377, -.268], h: .05, w: .0205, d: .013, th: 1, rx: .06, ry: .35, rz: .3 },
    color(p, b, c, o, n) { const w = Math.max(ss(.225, .195, p.y) * (Math.abs(p.z) < .19 ? 1 : 0) * ss(.3, -.4, n[1]), 0); mixc(c, 0xe39a4c, 0xf8ecda, w); o.stripe = .85 * (1 - w); o.s = p.z * 150 + Math.abs(p.x) * 30;
      if (/^[fh][LMP]/.test(b)) { o.s = p.y * 230; o.stripe = .55; const k = ss(.062, .045, p.y); c.lerp(new THREE.Color(0xf7ecdc), k); o.stripe *= 1 - k; } if (b[0] === 't') { o.s = p.z * 110; o.stripe = .8; const k = ss(.5, .53, p.z); c.lerp(new THREE.Color(0xf7ecdc), k); o.stripe *= 1 - k; }
      if (b === 'neck') { const k = ss(.285, .26, p.y) * ss(.1, -.5, n[1] + n[2] * .3); c.lerp(new THREE.Color(0xf7ecdc), k); o.stripe *= 1 - k; }
      if (b === 'head' || b === 'jaw') { o.s = p.x * 420 + 1.6; o.stripe = .7 * ss(.36, .375, p.y); if (Math.abs(p.x) > .032) { o.s = p.y * 260; o.stripe = .5; } const k = Math.max(ss(.343, .335, p.y) * ss(-.295, -.312, p.z), ss(.0075, .003, Math.abs(p.x)) * ss(-.31, -.325, p.z) * .8, b === 'jaw' ? 1 : 0); c.lerp(new THREE.Color(0xfaf1e4), k); o.stripe *= 1 - k;
        const e = Math.hypot(Math.abs(p.x) - .0215, (p.y - .3515) * 1.15); if (p.z < -.3) { c.lerp(new THREE.Color(0xf6e3c8), ss(.02, .015, e) * .7); if (e < .0135) { c.set(0x2a1509); o.stripe = 0; o.bare = 1; } } if (p.z < -.3435 && p.y > .3345 && Math.abs(p.x) < .0085) { c.set(0xd4776f); o.bare = 1; o.stripe = 0; } } } },
  dog: { stripe: 0x5a3414, iris: ['#7a4a1c', '#5a3312', '#2a1606'], eye: { r: .0175, p: [.043, .755, -.553], a: .5 }, earIn: 0xb98a72, earOut: 0xa8672f, ear: { p: [.05, .785, -.468], h: .115, w: .04, d: .022, th: 3, rx: .12, ry: .3, rz: .28 },
    color(p, b, c, o, n) { const w = ss(.44, .37, p.y) * ss(.3, -.4, n[1]); mixc(c, 0xc08a4c, 0xefe0c8, w); c.lerp(new THREE.Color(0x8a5a2c), ss(.5, .58, p.y) * .55 * (Math.abs(p.z) < .33 ? 1 : 0)); if (/^[fh][MP]/.test(b)) c.lerp(new THREE.Color(0xf0e4d0), ss(.15, .08, p.y)); if (b[0] === 't') c.lerp(new THREE.Color(0xf0e4d0), ss(.8, .86, p.y)); face(p, b, c, o, 0xf0e2cc); } },
  dog2: { stripe: 0x100c0a, iris: ['#6a3a14', '#4a260c', '#1a0c04'], eye: { r: .0175, p: [.043, .755, -.553], a: .5 }, earIn: 0x7a5648, earOut: 0x191412, ear: { p: [.052, .782, -.465], h: .12, w: .045, d: .022, th: 3, rx: .3, ry: .3, rz: .5, fold: 1.7 },
    color(p, b, c, o, n) { const w = ss(.42, .36, p.y) * ss(.3, -.4, n[1]); mixc(c, 0x1d1815, 0xe9dcc8, w); if (/^[fh][LMP]/.test(b)) c.lerp(new THREE.Color(0xa9672c), ss(.3, .2, p.y)); if (/^[fh][P]/.test(b)) c.set(0xe9dcc8); if (b === 'neck') c.lerp(new THREE.Color(0xe9dcc8), ss(-.1, -.7, n[2]) * ss(.66, .6, p.y)); face(p, b, c, o, 0xa8662c); } }
};
function face(p, b, c, o, m) { if (b !== 'head' && b !== 'jaw') return; c.lerp(new THREE.Color(m), Math.max(ss(.722, .7, p.y) * ss(-.5, -.56, p.z), b === 'jaw' ? .9 : 0, ss(.012, .004, Math.abs(p.x)) * ss(-.5, -.54, p.z) * .8)); const e = Math.hypot(Math.abs(p.x) - .043, p.y - .755); if (p.z < -.5 && e < .023) { c.set(0x140b07); o.bare = 1; } if (p.z < -.688) { c.set(0x120d0c); o.bare = 1; } if (b === 'jaw' && p.y > .676) { c.set(0x9a3e42); o.bare = 1; } }
