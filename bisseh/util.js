import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const R = rng(7), H = new Float32Array(65536).map(() => R());
const hs = (x, y, s) => H[(x * 73 + y * 7919 + s * 1973 + ((x * y) & 255) * 31) & 65535];
// tileable value noise, f = integer cells per tile
export const vn = (u, v, f, s = 0) => { const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const m = (k) => ((k % f) + f) % f, i0 = m(i), i1 = m(i + 1), j0 = m(j), j1 = m(j + 1); return lerp(lerp(hs(i0, j0, s), hs(i1, j0, s), a), lerp(hs(i0, j1, s), hs(i1, j1, s), a), b); };
export const fbm = (u, v, f, o, s = 0) => { let r = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { r += a * vn(u, v, f, s + i); t += a; a *= .5; f *= 2; } return r / t; };
export function tex(n, fn, str = 2) { // fn(u,v,o) fills o = [r,g,b,height,rough]
  const c = new Uint8Array(n * n * 4), nm = new Uint8Array(n * n * 4), rg = new Uint8Array(n * n * 4), h = new Float32Array(n * n), o = [0, 0, 0, 0, .8];
  for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k++) { o[4] = .85; fn((x + .5) / n, (y + .5) / n, o); c[k * 4] = clamp(o[0]) * 255; c[k * 4 + 1] = clamp(o[1]) * 255; c[k * 4 + 2] = clamp(o[2]) * 255; c[k * 4 + 3] = 255; h[k] = o[3]; rg[k * 4 + 1] = clamp(o[4]) * 255; rg[k * 4 + 3] = 255; }
  const q = (x, y) => h[((y + n) % n) * n + (x + n) % n];
  for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k++) { const dx = (q(x - 1, y) - q(x + 1, y)) * str * n / 256, dy = (q(x, y - 1) - q(x, y + 1)) * str * n / 256, l = 1 / Math.hypot(dx, dy, 1); nm[k * 4] = (dx * l * .5 + .5) * 255; nm[k * 4 + 1] = (dy * l * .5 + .5) * 255; nm[k * 4 + 2] = (l * .5 + .5) * 255; nm[k * 4 + 3] = 255; }
  const mk = (d, srgb) => { const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { map: mk(c, 1), normalMap: mk(nm), roughnessMap: mk(rg) };
}
const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
// collects geometry per material and merges it
export class Bag {
  constructor() { this.m = new Map(); }
  add(mat, g, x = 0, y = 0, z = 0, col = 0xffffff, rx = 0, ry = 0, rz = 0, s = 1) {
    if (g.index) g = g.toNonIndexed(); else g = g.clone();
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), typeof s === 'number' ? S.set(s, s, s) : S.set(...s)); g.applyMatrix4(M);
    const n = g.attributes.position.count; C.set(col); const c = new Float32Array(n * 3), old = g.attributes.color; for (let i = 0; i < n; i++) { c[i * 3] = C.r * (old ? old.getX(i) : 1); c[i * 3 + 1] = C.g * (old ? old.getY(i) : 1); c[i * 3 + 2] = C.b * (old ? old.getZ(i) : 1); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g); return this;
  }
  box(mat, w, h, d, x, y, z, col, rx, ry, rz, uvs = 1) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const X = p.getX(i) + x, Y = p.getY(i) + y, Z = p.getZ(i) + z; if (Math.abs(n.getX(i)) > .5) uv.setXY(i, Z * uvs, Y * uvs); else if (Math.abs(n.getY(i)) > .5) uv.setXY(i, X * uvs, Z * uvs); else uv.setXY(i, X * uvs, Y * uvs); }
    return this.add(mat, g, x, y, z, col, rx, ry, rz);
  }
  group(cast = true) { const G = new THREE.Group(); for (const [mat, l] of this.m) { const m = new THREE.Mesh(mergeGeometries(l), mat); m.castShadow = cast && !mat.userData.nocast; m.receiveShadow = true; G.add(m); } return G; }
}
