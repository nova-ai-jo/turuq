// Fireworks that write a name. Every frame is a pure function of t, so the page, the recorded clip and the reel are the same film.
export const W = 1080, H = 1920, LEN = 10.5;
const TRAIL = 9, NAME_N = 2600, YEAR_N = 2200;
const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0), ((s ^ s >>> 13) >>> 0) / 4294967296);
const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619), 2166136261) >>> 0;
export const PALETTES = [[[1, .56, .12], [1, .82, .4]], [[1, .1, .16], [1, .5, .26]], [[.1, .42, 1], [.5, .82, 1]], [[.1, 1, .42], [.7, 1, .4]], [[.68, .2, 1], [1, .45, .85]]];

const VS = `#version 300 es
precision highp float;
in vec4 aA; // burst centre xy, start time, life
in vec4 aV; // velocity xyz, seed
in vec4 aT; // letter point xy, release time (0 = free spark), size
in vec3 aC;
uniform float t, px; out vec3 vC;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){
  float k=float(gl_InstanceID), letter=step(.001,aT.z), now=t-aA.z, dt=mix(.0045,mix(.02,.012,letter),smoothstep(.05,.7,now));
  float a=now-k*dt; vC=vec3(0.); gl_Position=vec4(9.); gl_PointSize=1.;
  if(a<0.||now>aA.w) return;
  float d=mix(1.55,2.3,letter); vec2 v=aV.xy;
  vec2 free=aA.xy+v*(1.-exp(-d*a))/d+vec2(0.,mix(62.,30.,letter)*a*a);
  vec2 p=free; float b;
  if(letter>.5){
    float s=aV.w, m=smoothstep(.42+.25*s,1.15+.35*s,a), r=max(0.,a-aT.z-.35*s);
    vec2 live=vec2(sin(t*3.+s*40.),cos(t*2.6+s*70.))*1.3;
    p=mix(free,aT.xy+live,m)+vec2((h(s*91.)-.5)*60.*r,150.*r*r);
    b=mix(1.,.62+.55*h(floor(t*22.)+s*913.),m)*exp(-r*2.1);
    b*=mix(1.,k<1.?1.:.0,m*(1.-step(.001,r)));   // resting letters are points, moving ones are streaks
  } else {
    float u=now/aA.w; b=pow(1.-u,1.35)*mix(1.,.35+1.1*h(floor(t*26.)+aV.w*517.),smoothstep(.45,.8,u));
  }
  b*=pow(1.-k/${TRAIL}.,1.7)*(1.+2.2*exp(-now*7.));
  vC=mix(aC,vec3(1.,.94,.82),exp(-now*4.5)*.75)*b*mix(1.,2.15,letter*smoothstep(.8,1.4,now));
  gl_PointSize=max(1.,aT.w*px*(1.-.45*k/${TRAIL}.));
  gl_Position=vec4(p.x/${W}.*2.-1.,1.-p.y/${H}.*2.,0.,1.);
}`;
const FS = `#version 300 es
precision highp float; in vec3 vC; out vec4 o;
void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; o=vec4(vC*exp(-r*2.4),1.); }`;
const QV = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const BLUR = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D s; uniform vec2 d;
void main(){ vec3 c=texture(s,uv).rgb*.1964; float w[4]=float[](.1747,.1209,.0656,.0403);
  for(int i=0;i<4;i++){ vec2 e=d*(float(i)*1.5+1.2); c+=(texture(s,uv+e).rgb+texture(s,uv-e).rgb)*w[i]; } o=vec4(c,1.); }`;
const COMP = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D base, lit, mask, sp, b1, b2, txt; uniform float t, tx; uniform vec4 F[12]; uniform vec3 FC[12];
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){
  vec2 iv=vec2(uv.x,1.-uv.y), P=iv*vec2(${W}.,${H}.); float sky=texture(mask,iv).r;
  vec3 c=lin(texture(base,iv).rgb), L=max(lin(texture(lit,iv).rgb)-c,0.), g=vec3(0.), sm=vec3(0.);
  vec2 wp=P*.0031+vec2(t*.05,t*.02); float cloud=fbm(wp+1.7*vec2(fbm(wp+3.1),fbm(wp+8.7)));
  for(int i=0;i<12;i++){ vec4 f=F[i]; if(f.z<=0.) continue; vec2 e=P-f.xy; g+=FC[i]*f.z;
    sm+=FC[i]*(f.z*.10+f.w)*exp(-dot(e,e)/(f.w>0.?190000.:120000.))*smoothstep(.3,1.05,cloud); }
  c*=mix(1.,.42,sky); c+=vec3(.055,.034,.018)*exp(-max(0.,1352.-P.y)/95.)*sky; // darker night, city glow on the horizon
  c+=L*g*.72*(1.-sky);
  c+=(sm+g*.004)*sky;
  c+=(texture(sp,uv).rgb*1.5+texture(b1,uv).rgb*.75+texture(b2,uv).rgb*.6)*mix(.12,1.,sky);
  vec4 x=texture(txt,iv); c=1.-exp(-c*1.25); c=pow(c,vec3(1./2.2)); c=mix(c,x.rgb,x.a*tx); c+=(h(P+t)-.5)*.012; o=vec4(c,1.);
}`;

export async function sky(canvas, { width = 720, dir = '.' } = {}) {
  canvas.width = width; canvas.height = width * 16 / 9;
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) throw new Error('webgl2');
  const half = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  const prog = (v, f, attr = []) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } attr.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); } return { p, u }; };
  const P = prog(VS, FS, ['aA', 'aV', 'aT', 'aC']), B = prog(QV, BLUR, ['p']), C = prog(QV, COMP, ['p']);
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  [[4, 0], [4, 16], [4, 32], [3, 48]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 60, o); });
  const tex = (w, h, data) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, data); else if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return x; };
  const target = k => { const w = Math.round(canvas.width / k), h = Math.round(canvas.height / k), x = tex(w, h), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f, w, h }; };
  const img = async n => { const i = new Image(); i.src = `${dir}/${n}`; await i.decode(); return tex(0, 0, i); };
  const [base, lit, mask] = await Promise.all(['base.jpg', 'lit.jpg', 'mask.png'].map(img));
  const T0 = target(1), A1 = target(4), A2 = target(4), B1 = target(12), B2 = target(12);
  await Promise.all([document.fonts.load('700 100px Readex', 'عمر'), document.fonts.load('700 100px Readex', '2027')]);
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), txt = tex(0, 0, Object.assign(document.createElement('canvas'), { width: 4, height: 4 }));
  let count = 0, shells = [], cues = [];

  // points inside the written word, evenly spread; edges first so the letters read from far away
  function letters(text, y, maxW, maxH, N, R) {
    let lines = [text]; const words = text.split(/\s+/);
    if (text.length > 9 && words.length > 1) { let best = 1e9; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < best) { best = m; lines = [a, b]; } } }
    cv.width = W; cv.height = 900; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
    let s = 400; const f = z => g.font = `700 ${z}px Readex`; f(s);
    s = Math.min(s * maxW / Math.max(...lines.map(l => g.measureText(l).width)), maxH / lines.length / 1.05); f(s);
    lines.forEach((l, i) => g.fillText(l, W / 2, 450 + s * .3 + (i - (lines.length - 1) / 2) * s * 1.12));
    const D = g.getImageData(0, 0, W, 900).data, on = (x, y) => x >= 0 && y >= 0 && x < W && y < 900 && D[(y * W + x) * 4 + 3] > 128;
    let area = 0; for (let i = 3; i < D.length; i += 16) if (D[i] > 128) area += 4;
    const step = Math.max(3.2, Math.sqrt(area / N) * .98), out = [];
    for (let yy = 0; yy < 900; yy += step) for (let xx = (yy / step & 1) * step / 2; xx < W; xx += step) { const a = xx + (R() - .5) * step * .55 | 0, b = yy + (R() - .5) * step * .55 | 0; if (on(a, b)) out.push([a, b + y - 450, !(on(a - 7, b) && on(a + 7, b) && on(a, b - 7) && on(a, b + 7))]); }
    return { pts: out, step };
  }

  function setName(name, { pal, year = '2027', seed } = {}) {
    name = (name || '').trim().replace(/\s+/g, ' ').slice(0, 22); const s0 = seed ?? hash(name), R = rng(s0 || 1), out = [], col = PALETTES[pal ?? s0 % PALETTES.length], gold = PALETTES[0];
    shells = []; cues = [];
    const add = (c, t0, life, v, sd, T, C) => out.push(c[0], c[1], t0, life, ...v, sd, ...T, ...C);
    const ball = sp => { const z = R() * 2 - 1, a = R() * 6.2832, r = Math.sqrt(1 - z * z), k = sp * (R() < .72 ? .8 + .2 * R() : .25 + .55 * R()); return [Math.cos(a) * r * k, Math.sin(a) * r * k, z * k]; };
    const mixc = (c, k) => c[0].map((q, i) => q + (c[1][i] - q) * k);
    const rocket = (x, y, t0, dur) => { const x0 = x + (R() - .5) * 260, y0 = 1420; for (let i = 0; i < 90; i++) { const u = i / 90, e = 1 - (1 - u) ** 1.7; add([x0 + (x - x0) * e + (R() - .5) * 5, y0 + (y - y0) * e], t0 - dur + u * dur, .22 + R() * .4, [(R() - .5) * 26, 20 + R() * 50, 0], R(), [0, 0, 0, 3.2], [1, .74, .42]); } cues.push(['rise', t0 - dur, x]); };
    const shell = (x, y, t0, n, sp, c, life = 2.1, size = 4.2, ring = 0) => { for (let i = 0; i < n; i++) { let v = ball(sp); if (ring) { const a = i / n * 6.2832; v = [Math.cos(a) * sp, Math.sin(a) * sp * .42 + Math.cos(a) * sp * .22, 0]; } add([x, y], t0, life * (.7 + .5 * R()), v, R(), [0, 0, 0, size], mixc(c, R() * .6)); } shells.push({ x, y, t0, c: mixc(c, .25), p: Math.min(1, n / 420), len: 0 }); cues.push(['boom', t0, x, n]); };
    const word = (text, x, y, t0, hold, N, maxW, maxH, c) => { const { pts, step } = letters(text, y, maxW, maxH, N, R); for (const [a, b, edge] of pts) { const v = ball(1500); add([x, y], t0, hold + 2.4, v, R(), [a, b, hold, Math.min(9.5, Math.max(4.6, step * (edge ? .98 : .82)))], mixc(c, edge ? .1 : .38).map(q => q * (edge ? 1.05 : .6))); } shells.push({ x, y, t0, c: mixc(c, .3), p: 1.15, len: hold }); cues.push(['boom', t0, x, 1200], ['fizz', t0 + .8, x, hold]); };
    // the film: rocket, name, small shells beside it, the year, a last volley
    rocket(540, 640, .75, .7); word(name, 540, 640, .75, 3.55, NAME_N, 850, 430, col);
    [[190, 960, 2.15, 1], [905, 930, 2.75, 2], [250, 330, 3.45, 3], [880, 330, 3.9, 4]].forEach(([x, y, t, i]) => shell(x, y, t, 170, 330, PALETTES[(s0 + i) % 5], 1.5, 3.4));
    rocket(540, 600, 5.35, .6); word(year, 540, 600, 5.35, 3.1, YEAR_N, 800, 380, gold);
    [[180, 900, 6.7, 1], [900, 880, 7.0, 2], [330, 260, 7.55, 3], [800, 270, 7.75, 4], [770, 1130, 8.2, 0], [160, 560, 8.55, 2], [920, 560, 8.7, 3], [540, 420, 8.95, 0]].forEach(([x, y, t, i], j) => shell(x, y, t, j > 3 ? 420 : 210, j > 3 ? 560 : 360, PALETTES[(s0 + i) % 5], j > 3 ? 1.9 : 1.5, 3.6, j === 1 || j === 5));
    const a = new Float32Array(out); count = a.length / 15; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
    const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const q = c2.getContext('2d'); q.direction = 'rtl'; q.textAlign = 'center'; q.fillStyle = '#fff'; q.shadowColor = 'rgba(0,0,0,.75)'; q.shadowBlur = 26;
    q.font = '700 78px Readex'; q.fillText('كل عام وإنت بخير', W / 2, 960); q.font = '400 34px Readex'; q.globalAlpha = .85; q.fillText('من نوفا AI، عمّان', W / 2, 1030);
    gl.bindTexture(gl.TEXTURE_2D, txt); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2);
    return { name, cues };
  }

  const bind = (u, x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(u, i); };
  const blur = (from, to, dx, dy) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); bind(B.u.s, from.x, 0); if (from.w > to.w) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } // average before shrinking, or small sparks leave stripes in the glow
    gl.uniform2f(B.u.d, dx / to.w, dy / to.h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function render(t, { text = 1 } = {}) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, T0.f); gl.viewport(0, 0, T0.w, T0.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P.p); gl.bindVertexArray(vao); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(P.u.t, t); gl.uniform1f(P.u.px, canvas.width / W); gl.drawArraysInstanced(gl.POINTS, 0, count, TRAIL); gl.disable(gl.BLEND);
    gl.useProgram(B.p); gl.bindVertexArray(quad); blur(T0, A1, 1, 0); blur(A1, A2, 0, 1); blur(A2, B1, 1.6, 0); blur(B1, B2, 0, 1.6);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(C.p);
    [['base', base], ['lit', lit], ['mask', mask], ['sp', T0.x], ['b1', A2.x], ['b2', B2.x], ['txt', txt]].forEach(([k, x], i) => bind(C.u[k], x, i));
    const F = new Float32Array(48), K = new Float32Array(36), live = shells.map(s => { const a = t - s.t0; if (a < 0) return null; const flash = 1.5 * Math.exp(-a * 5.5) + .55 * Math.exp(-a * 1.3), hold = s.len ? .42 * sm(.5, 1.2, a) * (1 - sm(s.len, s.len + 1.2, a)) : 0; return { s, z: s.p * (flash + hold), w: .05 * s.p * sm(.1, 1.2, a) * Math.exp(-a * .45) }; }).filter(x => x && x.z > .003).sort((a, b) => b.z - a.z).slice(0, 12);
    live.forEach(({ s, z, w }, i) => { F.set([s.x, s.y, z, w], i * 4); K.set(s.c, i * 3); });
    gl.uniform4fv(C.u['F[0]'], F); gl.uniform3fv(C.u['FC[0]'], K); gl.uniform1f(C.u.t, t); gl.uniform1f(C.u.tx, text * sm(6.3, 6.8, t) * (1 - sm(LEN - .35, LEN, t) * 0)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { setName, render, get count() { return count; } };
}
