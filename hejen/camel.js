// الهجن: جسم واحد من معادلات مسافة، عظام، وعَدْو محسوب
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y, z = 0) => [x, y, z];
// bones
export const B = { body: 0, chest: 1, rump: 2, n1: 3, n2: 4, n3: 5, head: 6, t1: 7, t2: 8, fuL: 9, flL: 10, ffL: 11, fuR: 12, flR: 13, ffR: 14, huL: 15, hmL: 16, hlL: 17, hfL: 18, huR: 19, hmR: 20, hlR: 21, hfR: 22 };
const NB = 23;
const PIV = []; const pv = (n, x, y) => { PIV[B[n]] = [x, y]; };
pv('body', -.05, 1.55); pv('chest', .3, 1.55); pv('rump', -.45, 1.6); pv('n1', .72, 1.55); pv('n2', 1.05, 1.38); pv('n3', 1.42, 1.42); pv('head', 1.9, 1.95); pv('t1', -.95, 1.55); pv('t2', -1.05, 1.2);
for (const s of 'LR') { pv('fu' + s, .47, 1.42); pv('fl' + s, .5, .68); pv('ff' + s, .5, .17); pv('hu' + s, -.62, 1.58); pv('hm' + s, -.46, 1.16); pv('hl' + s, -.77, .72); pv('hf' + s, -.70, .17); }
// prims: a,b,ra,rb,kz,k,bone,side
const P = []; const c = (a, b, ra, rb, kz, k, bone, side = 0) => P.push({ a, b, ra, rb, kz, k, bone, side });
c(V(.45, 1.52), V(-.25, 1.57), .36, .32, .70, .1, 'body');
c(V(.64, 1.54), V(.52, 1.42), .27, .29, .66, .12, 'chest');
c(V(.56, 1.2), V(.52, 1.17), .11, .09, .8, .1, 'chest');
c(V(-.25, 1.63), V(-.60, 1.65), .27, .23, .74, .12, 'body');
c(V(-.60, 1.64), V(-.86, 1.52), .23, .14, .8, .1, 'rump');
c(V(.48, 1.78), V(.2, 1.84), .13, .12, .6, .14, 'body');
c(V(0, 1.86), V(-.08, 2.02), .25, .10, .55, .12, 'body');
// legs (|z|)
c(V(.52, 1.74, .15), V(.46, 1.36, .215), .12, .125, .5, .045, 'fu', 1);
c(V(.40, 1.62, .19), V(.40, 1.30, .205), .07, .07, .5, .04, 'fu', 1);
c(V(.62, 1.42, .185), V(.42, 1.24, .20), .105, .092, .7, .04, 'fu', 1);
c(V(.43, 1.27, .19), V(.5, .74, .175), .092, .052, .9, .05, 'fu', 1);
c(V(.5, .72, .175), V(.505, .64, .175), .061, .057, 1, .03, 'fl', 1);
c(V(.5, .66, .175), V(.5, .2, .175), .044, .035, .92, .04, 'fl', 1);
c(V(.495, .18, .175), V(.5, .16, .175), .047, .045, 1, .03, 'ff', 1);
c(V(.5, .16, .175), V(.55, .07, .175), .042, .045, 1.1, .03, 'ff', 1);
c(V(.50, .042, .175), V(.62, .038, .175), .042, .038, 1.9, .03, 'ff', 1);
c(V(-.60, 1.60, .15), V(-.47, 1.19, .185), .19, .105, .55, .045, 'hu', 1);
c(V(-.80, 1.54, .13), V(-.66, 1.10, .175), .125, .06, .65, .04, 'hu', 1);
c(V(-.46, 1.70, .19), V(-.50, 1.66, .19), .05, .05, .8, .06, 'rump', 1);
c(V(-.48, 1.2, .18), V(-.755, .76, .17), .098, .046, .8, .05, 'hm', 1);
c(V(-.64, 1.08, .17), V(-.80, .78, .17), .045, .03, .8, .05, 'hm', 1);
c(V(-.775, .76, .17), V(-.765, .66, .17), .055, .05, .95, .03, 'hl', 1);
c(V(-.77, .7, .17), V(-.70, .2, .17), .043, .035, .92, .04, 'hl', 1);
c(V(-.70, .18, .17), V(-.70, .16, .17), .047, .045, 1, .03, 'hf', 1);
c(V(-.70, .16, .17), V(-.65, .07, .17), .042, .045, 1.1, .03, 'hf', 1);
c(V(-.70, .042, .17), V(-.585, .038, .17), .042, .038, 1.9, .03, 'hf', 1);
// neck
c(V(.70, 1.56), V(1.05, 1.38), .225, .145, .66, .14, 'n1');
c(V(1.05, 1.38), V(1.42, 1.43), .143, .112, .72, .08, 'n2');
c(V(1.42, 1.43), V(1.74, 1.68), .110, .09, .75, .07, 'n3');
c(V(1.74, 1.68), V(1.95, 2.0), .088, .08, .8, .06, 'n3');
// head
c(V(1.97, 2.055), V(2.07, 2.065), .098, .092, .82, .05, 'head');
c(V(2.07, 2.045), V(2.33, 1.955), .080, .052, .78, .05, 'head');
c(V(2.33, 1.95), V(2.395, 1.915), .058, .050, .98, .03, 'head');
c(V(2.02, 1.975), V(2.30, 1.885), .052, .030, .8, .035, 'head');
c(V(2.02, 2.0, .045), V(2.06, 1.965, .04), .045, .035, .7, .03, 'head', 1);
c(V(2.13, 2.035, .05), V(2.24, 1.99, .038), .022, .012, .8, .03, 'head', 1);
c(V(2.30, 1.885), V(2.36, 1.865), .032, .030, .95, .02, 'head');
c(V(2.055, 2.105, .058), V(2.12, 2.095, .062), .030, .024, 1, .025, 'head', 1);
c(V(1.945, 2.12, .062), V(1.90, 2.215, .10), .030, .012, 1, .02, 'head', 1);
// tail
c(V(-.93, 1.58), V(-1.05, 1.22), .036, .021, 1, .05, 't1');
c(V(-1.05, 1.22), V(-1.07, .98), .028, .045, .8, .03, 't2');
for (const p of P) { p.bx = p.b[0] - p.a[0]; p.by = p.b[1] - p.a[1]; p.bz = (p.b[2] - p.a[2]) / p.kz; p.ll = p.bx * p.bx + p.by * p.by + p.bz * p.bz || 1e-9; p.mn = Math.min(1, p.kz); }
const pd = (p, x, y, z) => { const px = x - p.a[0], py = y - p.a[1], pz = (z - p.a[2]) / p.kz; let h = (px * p.bx + py * p.by + pz * p.bz) / p.ll; h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - p.bx * h, dy = py - p.by * h, dz = pz - p.bz * h; return (Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.ra + (p.rb - p.ra) * h)) * p.mn; };
export function sdf(x, y, z) {
  const az = Math.abs(z); let d = 9;
  for (let i = 0; i < P.length; i++) { const p = P[i], e = pd(p, x, y, p.side ? az : z), k = p.k; const h = k - Math.abs(d - e); d = Math.min(d, e) - (h > 0 ? h * h / (4 * k) : 0); }
  // eye sockets, nostrils and mouth line
  const s1 = Math.hypot(x - 2.105, y - 2.065, az - .088) - .026; d = Math.max(d, -s1);
  const s2 = Math.hypot((x - 2.405) * .8, (y - 1.948) * 1.5, az - .036) - .014; d = Math.max(d, -s2);
  return d;
}
export function buildCamelGeometry(cell = .02) {
  const x0 = -1.18, y0 = -.03, nx = Math.ceil(3.66 / cell), ny = Math.ceil(2.32 / cell), hz = Math.ceil(.42 / cell), nz = hz * 2 + 1;
  const F = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = 0; k <= hz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const v = sdf(x0 + i * cell, y0 + j * cell, k * cell); F[id(i, j, hz + k)] = v; F[id(i, j, hz - k)] = v;
    if (v > cell * 6) { const sk = Math.min(nx - 1 - i, Math.floor(v / cell / 2)); for (let q = 1; q <= sk; q++) { F[id(i + q, j, hz + k)] = v; F[id(i + q, j, hz - k)] = v; } i += sk; }
  }
  const vi = new Int32Array(nx * ny * nz).fill(-1), pos = [], ind = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0, sx = 0, sy = 0, sz = 0, n = 0; const f = [];
    for (let q = 0; q < 8; q++) { const v = F[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; f.push(v); if (v < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) if (!(a & bit)) { const b = a | bit; if ((f[a] < 0) !== (f[b] < 0)) { const t = f[a] / (f[a] - f[b]); sx += (a & 1) + (bit === 1 ? t : 0); sy += (a >> 1 & 1) + (bit === 2 ? t : 0); sz += (a >> 2) + (bit === 4 ? t : 0); n++; } }
    vi[id(i, j, k)] = pos.length / 3; pos.push(x0 + (i + sx / n) * cell, y0 + (j + sy / n) * cell, (k - hz + sz / n) * cell);
  }
  const quad = (a, b, c2, d, flip) => { if (a < 0 || b < 0 || c2 < 0 || d < 0) return; flip ? ind.push(a, c2, b, a, d, c2) : ind.push(a, b, c2, a, c2, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = F[id(i, j, k)] < 0;
    if (v !== F[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !v);
    if (v !== F[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], !v);
    if (v !== F[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !v);
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), ao = new Float32Array(N), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), e = .008;
  for (let v = 0; v < N; v++) {
    let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    let gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    const d0 = sdf(x, y, z); pos[v * 3] = x -= gx * d0; pos[v * 3 + 1] = y -= gy * d0; pos[v * 3 + 2] = z -= gz * d0;
    nor.set([gx, gy, gz], v * 3);
    let o = 0; for (const [h, w] of [[.05, .3], [.12, .35], [.25, .35]]) o += w * Math.max(0, Math.min(1, sdf(x + gx * h, y + gy * h, z + gz * h) / h)); ao[v] = o;
    const w = new Float32Array(NB), az = Math.abs(z);
    for (const p of P) { const b = p.side && B[p.bone] === undefined ? B[p.bone + (z >= 0 ? 'R' : 'L')] : B[p.bone]; const d = Math.max(0, pd(p, x, y, p.side ? az : z)) + .018, q = 1 / (d * d * d); if (q > w[b]) w[b] = q; }
    // keep the rib cage from being dragged too hard by the legs
    const idx = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4); let s = 0; for (const b of idx) s += w[b]; idx.forEach((b, q) => { si[v * 4 + q] = b; sw[v * 4 + q] = w[b] / s; });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('ao', new THREE.BufferAttribute(ao, 1)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(ind);
  return g;
}
function gearGeometry(g) { // coarse cut of the same skin, a little further out
  const p = g.attributes.position, n = g.attributes.normal, I = g.index.array, map = new Map(), out = [], A = { pos: [], nor: [], ao: [], si: [], sw: [] };
  const inR = (v) => { const x = p.getX(v), y = p.getY(v), z = Math.abs(p.getZ(v)); return (x > -.62 && x < .34 && y > 1.12 && !(y < 1.3 && z > .28)) || (x > 1.1 && x < 1.32) || (x > 1.86 && y > 1.8 && !(x < 1.96 && y > 2.14)); };
  for (let t = 0; t < I.length; t += 3) { if (!(inR(I[t]) && inR(I[t + 1]) && inR(I[t + 2]))) continue; for (let q = 0; q < 3; q++) { const v = I[t + q]; let m = map.get(v); if (m === undefined) { m = map.size; map.set(v, m); const x = p.getX(v), o = x > 1.8 ? .007 : x > 1 ? .012 : .02; A.pos.push(x + n.getX(v) * o, p.getY(v) + n.getY(v) * o, p.getZ(v) + n.getZ(v) * o); A.nor.push(n.getX(v), n.getY(v), n.getZ(v)); A.ao.push(g.attributes.ao.getX(v)); for (let k = 0; k < 4; k++) { A.si.push(g.attributes.skinIndex.array[v * 4 + k]); A.sw.push(g.attributes.skinWeight.array[v * 4 + k]); } } out.push(m); } }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(A.pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(A.nor, 3)); o.setAttribute('ao', new THREE.Float32BufferAttribute(A.ao, 1)); o.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(A.si, 4)); o.setAttribute('skinWeight', new THREE.Float32BufferAttribute(A.sw, 4)); o.setIndex(out); return o;
}
const vsHead = 'attribute float ao; varying float vAo; varying vec3 vRest; varying vec3 vRN;\n', vsMain = '#include <begin_vertex>\n vAo=ao; vRest=position; vRN=normal;';
let hairTex; function hair() { if (hairTex) return hairTex; const n = 256, d = new Uint8Array(n * n * 4); let a = 9; for (let i = 0; i < n * n; i++) { a = Math.imul(a ^ a >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; const v = (a >>> 8) & 255; d[i * 4] = v; d[i * 4 + 1] = (a >>> 16) & 255; d[i * 4 + 3] = 255; } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return hairTex = t; }
function coatMaterial(col, dark, noise, shell = 0) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .92 }); m.customProgramCacheKey = () => 'coat' + (shell > 0);
  m.onBeforeCompile = (s) => {
    s.uniforms.uC = { value: new THREE.Color(col) }; s.uniforms.uD = { value: new THREE.Color(dark) }; s.uniforms.tN = { value: noise };
    s.uniforms.uS = { value: shell }; s.uniforms.tH = { value: hair() }; const def = shell > 0 ? '#define SHELL\n' : '';
    s.vertexShader = def + 'uniform float uS;\n' + vsHead + s.vertexShader.replace('#include <begin_vertex>', vsMain + `
      #ifdef SHELL
       { vec3 p=position; float az=abs(p.z); float L=.010; L=max(L,.040*smoothstep(1.80,2.08,p.y)*(1.-smoothstep(.1,.45,p.x))); L=max(L,.017*smoothstep(-.02,.16,(p.x-.6)*.35-(p.y-1.36)*.9)*smoothstep(.62,.9,p.x)*(1.-smoothstep(1.4,1.75,p.x))); L=max(L,.020*smoothstep(1.2,1.0,p.y)*step(p.x,-.97)); L=max(L,.020*smoothstep(1.75,1.85,p.y)*step(p.x,.6)); L*=1.-.72*smoothstep(1.85,1.98,p.x); L*=1.-.6*smoothstep(1.05,.75,p.y)*step(-.95,p.x);
         transformed+=(normal*vec3(1.)+vec3(-.45,-.40,0.)*uS)*L*uS; }
      #endif`);
    s.fragmentShader = def + 'uniform float uS; uniform sampler2D tH; varying float vAo; varying vec3 vRest; varying vec3 vRN; uniform vec3 uC,uD; uniform sampler2D tN; float gFur,gRib;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      vec3 r=vRest; float az=abs(r.z);
      #ifdef SHELL
       if(r.x>-.52&&r.x<.24&&r.y>1.47+.05*r.x) discard; vec3 bn=abs(vRN); vec2 hu=bn.z>max(bn.x,bn.y)?r.xy:(bn.y>bn.x?r.xz:r.zy); hu=mat2(.8,.6,-.6,.8)*hu; float hh=texture2D(tH,hu*1.15).r*.8+texture2D(tH,hu*.37).g*.2; if(hh<uS*.86+.06) discard;
      #endif
      vec2 u1=vec2(r.x*1.0+r.z*.7, r.y*.55), u2=vec2(r.x*5.5+r.y*1.2+r.z*2., r.y*1.5-r.x*.8+r.z*4.);
      vec4 n1=texture2D(tN,u1*.7), n2=texture2D(tN,u2), n3=texture2D(tN,u2*vec2(3.6,.9));
      gFur=(n2.r-.5)*.7+(n3.g-.5)*.5;
      vec3 col=uC*(1.+(n1.g-.5)*.50+gFur*.60)*mix(.84,1.06,smoothstep(1.75,1.35,r.y+(n1.r-.5)*.3)+step(1.2,r.x)*.6); { float g=dot(uC,vec3(.33)); col=mix(col,vec3(g)*vec3(1.16,1.,.86)*1.12,smoothstep(.4,.75,n1.b)*.35); } float rib=sin((r.x*1.0+(r.y-1.5)*.35)*52.)*smoothstep(.36,.1,abs(r.x+.12))*smoothstep(.22,.05,abs(r.y-1.42)); gRib=rib; col*=1.+rib*.05;
      float dk=0.;
      dk=max(dk,smoothstep(1.80,2.12,r.y)*(1.-smoothstep(.2,.5,r.x))*.7);                     // hump wool
      dk=max(dk,smoothstep(-.06,.22,(r.x-.55)*.35-(r.y-1.34)*.9)*smoothstep(.62,.9,r.x)*(1.-smoothstep(1.2,1.75,r.x))*.60); // throat wool
      dk=max(dk,smoothstep(1.32,1.14,r.y)*step(.44,r.x)*step(az,.12)*.9);         // chest pad
      dk=max(dk,smoothstep(1.24,.98,r.y)*step(r.x,-.98)*.95);                     // tail tuft
      dk=max(dk,smoothstep(.075,.03,length(vec2(r.x-.545,r.y-.69)))*.55);         // knees
      dk=max(dk,smoothstep(.09,.02,r.y)*.75);
      dk*=.75+n2.b*.6;
      col=mix(col,uD*(.8+gFur*.7),clamp(dk,0.,.95));
      col=mix(col,vec3(.42,.20,.11),smoothstep(.75,.0,r.y)*(.18+n1.r*.30)); float light=smoothstep(1.35,1.15,r.y)*smoothstep(-.5,-.2,r.x)*step(r.x,.4)*step(az,.2);
      col=mix(col,uC*1.28,max(light*.6, smoothstep(.95,.35,r.y)*.22));
      // face
      float eye=length(vec3(r.x-2.10,r.y-2.065,(az-.08)*.8)); col=mix(col,vec3(.028,.018,.012),smoothstep(.05,.03,eye)*.95);
      col=mix(col,uC*1.25,smoothstep(2.24,2.36,r.x)*.5);
      float nos=length(vec2((r.x-2.405)*.75,(r.y-1.948)*1.6)); col=mix(col,vec3(.03,.02,.016),smoothstep(.024,.012,nos)*step(.015,az));
      float ml=abs(r.y-(1.896-(r.x-2.3)*.32)); col=mix(col,vec3(.05,.03,.025),smoothstep(.007,.002,ml)*smoothstep(2.17,2.22,r.x));
      col=mix(col,uD*.7,smoothstep(.006,.0,abs(r.z)-.001)*step(2.38,r.x)*step(1.9,r.y));
      float toe=smoothstep(.008,.002,abs(az-.172))*smoothstep(.07,.05,r.y)*step(.03,abs(r.x-.05)); col*=1.-toe*.8;
      float a=vAo; col*=mix(vec3(.34,.25,.22),vec3(1.),smoothstep(.12,.92,a));
      #ifdef SHELL
       col*=.80+uS*.42;
      #else
       col*=.93;
      #endif
      diffuseColor.rgb=col;`)
      .replace('#include <opaque_fragment>', `{ float f=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.); outgoingLight+=diffuseColor.rgb*f*.45*(.4+reflectedLight.directDiffuse); }\n#include <opaque_fragment>`);
  };
  return m;
}
const gearFrag = `
  vec3 r=vRest; float az=abs(r.z); float keep=0.; vec3 col=uA; float th=texture2D(tN,vec2(r.x*9.,r.y*9.+r.z*9.)).g;
  float bot=1.47+.05*r.x+.012*sin(r.x*3.); float v=(r.y-bot);
  if(r.x>-.52&&r.x<.24&&v>-.06){ float fr=step(.35,fract(r.x*46.)); keep=v>0.?1.:fr;
    float ed=min(min(r.x+.52,.24-r.x),v); col=uA; if(ed<.02) col=uB; else if(ed<.032) col=uA*.35; else if(ed<.075){ vec2 q=vec2((ed==v?r.x:r.y)*22.,(ed-.032)/.043); float zz=abs(fract(q.x)-.5)*2.; col=zz>q.y?uB:vec3(.85,.80,.68);} else if(ed<.085) col=uA*.35;
    if(v<0.) col=uB*(.65+.5*fract(sin(floor(r.x*46.)*17.)*43.));
    vec2 c=vec2((r.x+.14)*sign(r.z),r.y-1.665)/vec2(.24,.16)+.5; if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.){ float t=texture2D(tNum,vec2((c.x+uNum)/9.,c.y)).r; vec2 e=min(c,1.-c)*vec2(.24,.16); float pl=smoothstep(.0,.004,min(e.x,e.y)); col=mix(col,mix(vec3(.88,.85,.78),vec3(.03),t),pl);} }
  if(r.y>1.12&&r.y<bot+.03&&((r.x>.10&&r.x<.165)||(r.x>-.50&&r.x<-.455))){ keep=1.; col=mix(vec3(.80,.74,.6),uB,step(.5,fract((r.y+r.z)*14.))*.8); }
  float cb=r.x+ (r.y-1.38)*.12-1.215; if(abs(cb)<.036){ keep=1.; float q=fract(atan(r.z,r.y-1.39)*5.); col=abs(cb)>.024?uB:(q<.5?uA:vec3(.86,.8,.66)); }
  if(r.x>1.86){ vec2 d=r.xy-vec2(2.07,2.045), ax=normalize(vec2(.26,-.09)); float a=dot(d,ax), b=d.x*ax.y*-1.+d.y*ax.x;
    if(abs(a-.205)<.011||abs(a+.085-b*.25)<.012||(abs(b+.028+a*.02)<.009&&a>-.09&&a<.205)){ keep=1.; col=fract((a+b+r.z)*32.)<.5?uA:uB; } }
  if(keep<.5) discard;
  col*=.62+th*.42+.10*sin(r.x*420.)*sin(r.y*420.); col*=1.+.10*sin(r.x*34.+sin(r.y*9.)*1.5)*smoothstep(1.75,1.5,r.y); col*=mix(.45,1.,smoothstep(.1,.9,vAo)); diffuseColor.rgb=col;`;
let numTex; function numbers() { if (numTex) return numTex; const cv = document.createElement('canvas'); cv.width = 1152; cv.height = 96; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1152, 96); x.fillStyle = '#fff'; x.font = '900 88px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 9; i++) x.fillText(i + 1, 64 + i * 128, 52); numTex = new THREE.CanvasTexture(cv); numTex.anisotropy = 4; return numTex; }
function gearMaterial(a, b, num, noise) {
  const m = new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) }, uNum: { value: num - 1 }, tNum: { value: numbers() }, tN: { value: noise } }); s.vertexShader = vsHead + s.vertexShader.replace('#include <begin_vertex>', vsMain); s.fragmentShader = 'varying float vAo; varying vec3 vRest; varying vec3 vRN; uniform vec3 uA,uB; uniform float uNum; uniform sampler2D tNum,tN;\n' + s.fragmentShader.replace('#include <color_fragment>', gearFrag); };
  return m;
}
const at = (g, x, y, z, rz = 0, rx = 0) => { g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g.index ? g.toNonIndexed() : g; };
let shared; 
export function prepare(cell) {
  const g = buildCamelGeometry(cell), gear = gearGeometry(g), gLo = buildCamelGeometry(cell * 1.9), gearLo = gearGeometry(gLo);
  // small robot rider (box, dome, frame), sits behind the hump
  const cloth = mergeGeometries([at(new RoundedBoxGeometry(.19, .27, .25, 3, .05), -.30, 2.16, 0, .12), at(new RoundedBoxGeometry(.26, .07, .30, 2, .03), -.29, 2.0, 0)]);
  const dome = mergeGeometries([at(new THREE.SphereGeometry(.082, 20, 12, 0, 7, 0, 1.75), -.28, 2.345, 0), at(new THREE.CylinderGeometry(.088, .088, .014, 20), -.28, 2.335, 0)]);
  const metal = mergeGeometries([at(new THREE.CylinderGeometry(.04, .04, .06, 10), -.29, 2.30, 0), at(new THREE.CylinderGeometry(.004, .003, .42, 5), -.37, 2.5, -.07, .12), at(new THREE.SphereGeometry(.011, 8, 6), -.395, 2.71, -.07), at(new THREE.CylinderGeometry(.035, .035, .07, 12), -.28, 2.19, .15, 0, 1.57), at(new THREE.CylinderGeometry(.011, .011, .3, 6), -.2, 2.0, .16, .5, .25), at(new THREE.CylinderGeometry(.011, .011, .3, 6), -.2, 2.0, -.16, .5, -.25), at(new THREE.CylinderGeometry(.011, .011, .3, 6), -.4, 2.0, .15, -.4, .25), at(new THREE.CylinderGeometry(.011, .011, .3, 6), -.4, 2.0, -.15, -.4, -.25), at(new THREE.BoxGeometry(.05, .10, .13), -.19, 2.17, 0, .12), at(new THREE.BoxGeometry(.04, .17, .19), -.395, 2.17, 0, .12), at(new THREE.CylinderGeometry(.05, .05, .29, 12), -.29, 2.23, 0, 0, 1.57), at(new THREE.BoxGeometry(.03, .04, .11), -.20, 2.345, 0)]);
  const whip = mergeGeometries([at(new THREE.CylinderGeometry(.007, .012, .34, 6), 0, .17, .02), at(new THREE.CylinderGeometry(.003, .007, .42, 5), .05, .53, .02, -.22)]);
  const eye = mergeGeometries([at(new THREE.SphereGeometry(.027, 14, 10), 2.10, 2.063, .066), at(new THREE.SphereGeometry(.027, 14, 10), 2.10, 2.063, -.066)]);
  const led = mergeGeometries([at(new THREE.BoxGeometry(.012, .016, .085), -.183, 2.348, 0), at(new THREE.BoxGeometry(.012, .02, .05), -.163, 2.2, 0, .12), at(new THREE.BoxGeometry(.012, .035, .11), -.412, 2.21, 0, .12), at(new THREE.SphereGeometry(.015, 8, 6), -.395, 2.71, -.07)]);
  for (const q of [cloth, dome, metal, led]) { q.translate(.29, -1.965, 0); q.scale(.76, .76, .80); q.translate(-.29, 1.955, 0); }
  shared = { g, gear, gLo, gearLo, cloth, dome, metal, whip, eye, led, mLed: new THREE.MeshStandardMaterial({ color: 0x062018, emissive: 0x30ffb0, emissiveIntensity: 2.2 }), mMetal: new THREE.MeshStandardMaterial({ color: 0x55585c, metalness: .7, roughness: .35 }), mEye: new THREE.MeshStandardMaterial({ color: 0x0a0503, roughness: .08 }), mWhip: new THREE.MeshStandardMaterial({ color: 0x1b1714, roughness: .6 }) };
}
const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const LEGS = [['h', 'L', 0], ['h', 'R', .11], ['f', 'L', .45], ['f', 'R', .57]]; export const legPhases = LEGS; const DUTY = .23;
export class Camel {
  constructor({ coat, dark, a, b, num, noise, scale = 1, shells = 2 }) {
    this.group = new THREE.Group(); this.scale = scale; const inv = PIV.map(([x, y]) => new THREE.Matrix4().makeTranslation(-x, -y, 0));
    this.bones = PIV.map(() => { const o = new THREE.Bone(); o.matrixAutoUpdate = false; this.group.add(o); return o; });
    const sk = new THREE.Skeleton(this.bones, inv), mk = (g, m) => { const s = new THREE.SkinnedMesh(g, m); s.bind(sk, new THREE.Matrix4()); s.frustumCulled = false; s.castShadow = s.receiveShadow = true; this.group.add(s); return s; };
    this.coat = mk(shared.g, coatMaterial(coat, dark, noise)); this.shells = []; for (let i = 1; i <= shells; i++) { const f = mk(shared.g, coatMaterial(coat, dark, noise, i / shells)); f.castShadow = false; this.shells.push(f); } this.gear = mk(shared.gear, gearMaterial(a, b, num, noise)); this.gear.castShadow = false;
    const rig = (bone, g, m) => { const s = new THREE.Mesh(g, m); s.position.set(-PIV[bone][0], -PIV[bone][1], 0); s.castShadow = true; s.receiveShadow = true; this.bones[bone].add(s); return s; };
    rig(0, shared.cloth, new THREE.MeshStandardMaterial({ color: a, roughness: .8 })); rig(0, shared.dome, new THREE.MeshStandardMaterial({ color: b, roughness: .28 })); rig(0, shared.metal, shared.mMetal); rig(0, shared.led, shared.mLed).castShadow = false; rig(6, shared.eye, shared.mEye);
    this.whip = rig(0, shared.whip, shared.mWhip); this.whip.position.set(-.28 - PIV[0][0], 2.125 - PIV[0][1], .14); this.feet = LEGS.map(() => [0, 0, 0]);
    this.group.scale.setScalar(scale);
  }
  live(on, me) { const lo = on && !me; this.coat.geometry = lo ? shared.gLo : shared.g; this.gear.geometry = lo ? shared.gearLo : shared.gear; this.shells.forEach((f, i) => { f.geometry = shared[on ? 'gLo' : 'g']; f.visible = !on || (me && i % 2 === 0); }); }
  set(i, x, y, th) { const c = Math.cos(th), s = Math.sin(th); this.bones[i].matrix.set(c, -s, 0, x, s, c, 0, y, 0, 0, 1, 0, 0, 0, 0, 1); this.bones[i].matrixWorldNeedsUpdate = true; }
  // ph: stride phase 0..1, run: 0 walk .. 1 full run, T: metres a foot travels on the ground, tm: time
  pose(ph, run, T, tm, whipA = 0, seed = 0) {
    const w = Math.PI * 2, C = (o) => Math.cos(w * (ph - o));
    const by = .05 * run * C(.92) - .055 * run, pit = .062 * run * C(.98) - .012;
    const bx = PIV[0][0], byy = PIV[0][1]; const xf = (px, py, ox, oy, ang, nx, ny) => { const c = Math.cos(ang), s = Math.sin(ang), dx = px - ox, dy = py - oy; return [nx + c * dx - s * dy, ny + s * dx + c * dy]; };
    this.set(0, bx, byy + by, pit); const Bd = (x, y) => xf(x, y, bx, byy, pit, bx, byy + by);
    const flex = .05 * run * C(.2), pc = Bd(...PIV[1]), pr = Bd(...PIV[2]); const ac = pit + flex, ar = pit - flex * 1.3;
    this.set(1, pc[0], pc[1], ac); this.set(2, pr[0], pr[1], ar);
    // neck: reaches forward as the front legs land
    const re = run * C(.55); let p = xf(...PIV[3], ...PIV[1], ac, ...pc), a = ac * .4 - .05 * re - .03; const nk = [[3, 4, 0], [4, 5, .05], [5, 6, .02], [6, null, .02]];
    const add = [0, .045 * re - .06 * run, .075 * re - .10 * run, -.03 * re + .13 * run + .02 * Math.sin(tm * 1.7 + seed)];
    nk.forEach(([b, n], i) => { a += add[i]; this.set(b, p[0], p[1], a); if (n) p = xf(...PIV[n], ...PIV[b], a, ...p); });
    p = xf(...PIV[7], ...PIV[2], ar, ...pr); let ta = -.35 - .36 * run + .16 * Math.sin(w * ph + 1); this.set(7, ...p, ta); p = xf(...PIV[8], ...PIV[7], ta, ...p); this.set(8, ...p, ta - .3 + .25 * Math.sin(w * ph - .3));
    LEGS.forEach(([kind, sd, off], li) => {
      const f = kind === 'f', q = (((ph - off) % 1) + 1) % 1; let x, y, ft, lift = 0; const D = DUTY + (1 - run) * .3;
      if (q < D) { const u = q / D; x = T / 2 - T * u; y = .10 * smooth((u - .68) / .32) * run; ft = -.65 * smooth((u - .62) / .38); }
      else { const u = (q - D) / (1 - D), m = -T * (1 - D) / D * .42, h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = 1 - h00, h11 = u ** 3 - u * u; x = -T / 2 * h00 + m * h10 + T / 2 * h01 + m * h11; const uu = Math.pow(u, f ? .85 : .75); lift = Math.pow(Math.sin(Math.PI * uu), 1.25); y = (f ? .52 : .42) * (.35 + .65 * run) * lift + .10 * run * (1 - smooth(u / .3)); ft = -.65 * (1 - smooth(u / .25)) - (f ? 1.5 : 1.0) * lift * run + .28 * smooth((u - .6) / .3) * (1 - smooth((u - .92) / .08)); }
      const L = (n) => B[(f ? 'f' : 'h') + n + sd], rest = f ? [.5, .17] : [-.70, .17];
      const Tx = rest[0] + x + (f ? .06 : -.02), Ty = rest[1] + y;
      if (f) {
        let H = xf(...PIV[L('u')], ...PIV[1], ac, ...pc); H[0] += x * .24; const K = PIV[L('l')], l1 = Math.hypot(K[0] - PIV[L('u')][0], K[1] - PIV[L('u')][1]), l2 = Math.hypot(rest[0] - K[0], rest[1] - K[1]);
        this.ik(H, Tx, Ty, l1, l2, 1, L('u'), L('l'), L('f'), PIV[L('u')], K, rest, ft);
      } else {
        let H = xf(...PIV[L('u')], ...PIV[2], ar, ...pr); H[0] += x * .08; const S = PIV[L('m')], K = PIV[L('l')], th = ar + .72 * x + .30 * lift * run + .05; this.set(L('u'), ...H, th); const s = xf(...S, ...PIV[L('u')], th, ...H);
        this.ik(s, Tx, Ty, Math.hypot(K[0] - S[0], K[1] - S[1]), Math.hypot(rest[0] - K[0], rest[1] - K[1]), -1, L('m'), L('l'), L('f'), S, K, rest, ft);
      }
      this.feet[li] = [Tx, q, f ? .175 : .17];
    });
    this.whip.rotation.z = whipA;
  }
  ik(A, tx, ty, l1, l2, sgn, b1, b2, b3, r1, r2, r3, ft) {
    let dx = tx - A[0], dy = ty - A[1], d = Math.min(Math.hypot(dx, dy), (l1 + l2) * .9985); d = Math.max(d, Math.abs(l1 - l2) + .12); const a = Math.atan2(dy, dx), k = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const a1 = a + sgn * k, kx = A[0] + Math.cos(a1) * l1, ky = A[1] + Math.sin(a1) * l1, ex = A[0] + Math.cos(a) * d, ey = A[1] + Math.sin(a) * d, a2 = Math.atan2(ey - ky, ex - kx);
    const wr = (q) => Math.atan2(Math.sin(q), Math.cos(q));
    const d1 = wr(a1 - Math.atan2(r2[1] - r1[1], r2[0] - r1[0])), d2 = wr(a2 - Math.atan2(r3[1] - r2[1], r3[0] - r2[0])); this.set(b1, A[0], A[1], d1); this.set(b2, kx, ky, d2); this.set(b3, ex, ey, ft + (ft < -.5 ? d2 * .5 : 0));
  }
}
