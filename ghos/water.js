// what sea water does to light: red goes first, the distance turns blue, the waves draw moving nets on everything
import*as T from'three';
export const TILE=17,SUN=new T.Vector3(.30,.93,.21).normalize();
export const U={uC:{value:null},uT:{value:0},uS:{value:SUN},uCam:{value:0}};
export const COMMON=`
uniform sampler2D uC;uniform float uT;uniform vec3 uS;
const vec3 KD=vec3(.070,.028,.016),KP=vec3(.095,.0185,.0125);
float net(vec3 p){vec2 q=p.xz-uS.xz/uS.y*p.y;return texture2D(uC,q/${TILE.toFixed(1)},clamp(-p.y*.20,0.,4.2)).r;}
vec3 sunAt(vec3 p){float d=max(0.,-p.y);float n=net(p);return exp(-KD*d)*mix(1.,min(n,1.5)*.62+.66,smoothstep(0.,2.,d));}
vec3 ambAt(vec3 p){return exp(-KD*.8*max(0.,-p.y));}
vec3 scat(vec3 v,float cy){float up=v.y*.5+.5;vec3 c=mix(vec3(.0035,.040,.085),vec3(.005,.082,.200),smoothstep(.12,.62,up));c=mix(c,vec3(.04,.36,.56),smoothstep(.62,1.,up));c+=vec3(.10,.30,.32)*pow(max(dot(v,uS),0.),7.);return c*exp(-vec3(.045,.016,.011)*max(0.,-cy));}
vec3 water(vec3 col,vec3 p,vec3 cam){vec3 v=p-cam;float d=length(v);v/=max(d,1e-4);return col*exp(-KP*d)+scat(v,cam.y)*(1.-exp(-KP.bbb*1.25*d*vec3(1.15,1.05,1.)));}
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*9.1)*.08;}
`;
// any built-in material, under water. grow: how much algae and silt sits on it
export const wet=(m,{grow=0,extra='',vert=''}={})=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='varying vec3 vWp;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vert).replace('#include <fog_vertex>','vWp=(inverse(viewMatrix)*mvPosition).xyz;');
  let f=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;'+COMMON);
  f=f.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );directLight.color*=sunAt(vWp);'))
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=ambAt(vWp);reflectedLight.indirectSpecular*=ambAt(vWp);')
   .replace('#include <fog_fragment>','gl_FragColor.rgb=water(gl_FragColor.rgb,vWp,cameraPosition);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(grow?`{vec3 wn=inverseTransformDirection(normal,viewMatrix);float a=fb(vWp*.55),b=fb(vWp*2.6+9.),up=smoothstep(-.1,.9,wn.y);float g=smoothstep(.55-.30*up,.80-.28*up,a*.62+b*.38+.10)*${grow.toFixed(2)};float st=smoothstep(.55,.8,fb(vec3(vWp.x*1.3,vWp.y*.16,vWp.z*1.3)))*(1.-up)*.55*${grow.toFixed(2)};diffuseColor.rgb*=.80+.34*fb(vWp*1.7+4.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.13,.07),st);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.16,.08),vec3(.34,.27,.17),b),g);roughnessFactor=mix(roughnessFactor,.95,max(g,st));float bp=(fb(vWp*7.)-.5)*g;normal=normalize(normal+vec3(clamp(vec2(dFdx(bp),dFdy(bp))*-3.,-.16,.16),0.));}`:'')+extra);
  s.fragmentShader=f};m.customProgramCacheKey=()=>'wet'+grow+extra+vert;return m};
// the net of light: moving cell edges, drawn once a frame into a tiling picture
const full=(frag,u)=>new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:frag,depthTest:false,depthWrite:false});
const quad=new T.Mesh(new T.PlaneGeometry(2,2)),ocam=new T.Camera,qs=new T.Scene;quad.frustumCulled=false;qs.add(quad);
export const pass=(r,m,to)=>{quad.material=m;r.setRenderTarget(to);r.render(qs,ocam)};
const cauM=full(`varying vec2 vUv;uniform float uT;
vec2 h2(vec2 p,float n){p=mod(p,n);return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float cell(vec2 x,float n,float t){vec2 i=floor(x),f=fract(x);float a=9.,b=9.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++){vec2 g=vec2(j,k),o=h2(i+g,n);o=.5+.46*sin(t+6.2831*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
void main(){vec2 w=vUv+.012*vec2(sin(vUv.y*18.85+uT*.9)+.6*sin(vUv.y*43.98-uT),cos(vUv.x*18.85-uT*.8)+.6*cos(vUv.x*31.41+uT*1.2));
float a=exp(-9.*cell(w*9.,9.,uT*1.25)),b=exp(-7.*cell(w*15.+3.3,15.,uT*1.6+2.)),c=exp(-3.5*cell(w*5.+1.7,5.,uT*.8));float v=a*a*1.9+b*a*1.5+c*.35+.16;gl_FragColor=vec4(vec3(v),1.);}`,U);
let cauT;export const net=(r,t)=>{U.uT.value=t;if(!cauT){cauT=new T.WebGLRenderTarget(...(globalThis.LITE?[512,512]:[1024,1024]),{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:8,depthBuffer:false});U.uC.value=cauT.texture}const c=U.uC.value;U.uC.value=null;pass(r,cauM,cauT);U.uC.value=c};
// shafts of sun: walk along the sight line and ask at each step how bright the net is up there
export const shafts=full(`varying vec2 vUv;uniform sampler2D tC,tD;uniform mat4 iP,iV;uniform vec3 cp;uniform float seed,amt;${COMMON}
void main(){vec3 c=texture2D(tC,vUv).rgb;float z=texture2D(tD,vUv).r;vec4 q=iP*vec4(vUv*2.-1.,z*2.-1.,1.);q/=q.w;vec3 w=(iV*vec4(q.xyz,1.)).xyz,v=w-cp;float d=min(length(v),46.);v=normalize(v);
float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+seed*5.588,vec2(.06711056,.00583715))));vec3 s=vec3(0.);const int N=${globalThis.LITE?11:30};for(int i=0;i<N;i++){float u=(float(i)+j)/float(N);u*=u;float l=u*d;vec3 p=cp+v*l;if(p.y>-.05)continue;float n=net(p*vec3(1.,1.,1.));n=max(0.,n-.55);float dl=2.*sqrt(u)*d/float(N);s+=n*n*exp(-KD*.7*-p.y)*exp(-KP*l)*dl;}
float ph=.35+1.7*pow(max(dot(v,uS),0.),3.);c+=s*vec3(.20,.62,.72)*.030*ph*amt;gl_FragColor=vec4(c,1.);}`,{...U,tC:{value:null},tD:{value:null},iP:{value:null},iV:{value:null},cp:{value:null},seed:{value:0},amt:{value:1}});
// the glass of the camera housing: air above the line, sea below it, a bright lip where they meet
export const lens=full(`varying vec2 vUv;uniform sampler2D tA,tW;uniform float asp,line,slope,on,uT,exA,exW;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec2 u=vUv;float y=line+slope*(u.x-.5)+.0065*sin(u.x*16.*asp+uT*3.1)+.0035*sin(u.x*23.-uT*4.3)+.002*sin(u.x*51.+uT*6.);float d=u.y-y;
vec2 wu=(u-.5)*mix(1.,.93,on)+.5;vec3 W=vec3(0.);float ca=.0011*length(u-.5);W.r=texture2D(tW,wu+vec2(ca,0.)).r;W.g=texture2D(tW,wu).g;W.b=texture2D(tW,wu-vec2(ca,0.)).b;W=aces(W*exW);
float lip=exp(-pow(d/.011,2.));vec2 au=u+vec2(0.,on*lip*.05);vec3 A=aces(texture2D(tA,au).rgb*exA);
float m=on*smoothstep(-.0012,.0012,d);vec3 c=mix(W,A,m);c=mix(c,mix(vec3(.02,.09,.12),vec3(.75,.93,.97),smoothstep(-.006,.004,d)),on*lip*.62);
c*=1.-on*.32*exp(-pow((d+.016)/.012,2.));float vg=1.-.42*pow(length((u-.5)*vec2(1.,1.25)),2.6);c*=vg;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06);gl_FragColor=vec4(enc(c),1.);}`,{asp:{value:.5625},uT:U.uT,tA:{value:null},tW:{value:null},line:{value:.6},slope:{value:0},on:{value:1},exA:{value:.8},exW:{value:1}});
