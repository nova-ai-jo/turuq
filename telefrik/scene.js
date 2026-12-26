import*as T from'three';import{HDRLoader}from'./lib/HDRLoader.js';import{EffectComposer}from'./lib/postprocessing/EffectComposer.js';import{RenderPass}from'./lib/postprocessing/RenderPass.js';import{GTAOPass}from'./lib/postprocessing/GTAOPass.js';import{OutputPass}from'./lib/postprocessing/OutputPass.js';
import{world,H,Z0,NIGHT,topAt}from'./world.js';import{loadModels}from'./models.js';import{cabin,line,rope,HANG,M,S}from'./cable.js';import{temple,lamps,street}from'./place.js';
export async function build(cv,W=1080,Hh=1920,{note,name}={}){const LITE=!!globalThis.LITE,r=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,Hh,false);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.80;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
 const sc=new T.Scene,cam=new T.PerspectiveCamera(50,W/Hh,.08,2500),hdr=await new HDRLoader().loadAsync(LITE?'a/sky-s.hdr':'a/sky.hdr');hdr.mapping=T.EquirectangularReflectionMapping;await loadModels(note);
 // find the sun in the sky picture and put it behind the first hill
 const d=hdr.image.data,w=hdr.image.width,h=hdr.image.height,half=d instanceof Uint16Array;let best=0,bi=0;for(let i=0;i<w*h*.55;i++){const v=half?T.DataUtils.fromHalfFloat(d[i*4])+T.DataUtils.fromHalfFloat(d[i*4+1]):d[i*4]+d[i*4+1];if(v>best){best=v;bi=i}}const az=((bi%w)+.5)/w,el=.5-((bi/w|0)+.5)/h,WANT=Math.atan2(.93,.36);
 const dir=new T.Vector3;{const p=(az-.5)*2*Math.PI;dir.set(Math.cos(el*Math.PI)*Math.cos(p),Math.sin(el*Math.PI),Math.cos(el*Math.PI)*Math.sin(p))}const rot=Math.atan2(dir.z,dir.x)-WANT;dir.applyAxisAngle(new T.Vector3(0,1,0),rot);if(dir.y<.34){dir.y=.34;dir.normalize()}
 sc.environment=hdr;sc.environmentRotation.y=rot;sc.fog=new T.FogExp2('#c9b39b',.0016);
 // the sky: the real picture by day, then a red line over the hills, then stars
 const sky=new T.Mesh(new T.SphereGeometry(1900,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{m:{value:hdr},n:{value:0},r:{value:rot}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform sampler2D m;uniform float n,r;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec3 v=normalize(d);float c=cos(r),s=sin(r);vec3 q=vec3(c*v.x-s*v.z,v.y,s*v.x+c*v.z);vec2 uv=vec2(atan(q.z,q.x)*.1591549+.5,asin(clamp(q.y,-1.,1.))*.3183099+.5);vec3 day=texture2D(m,uv).rgb*.62;float y=max(v.y,0.);
vec3 dusk=mix(vec3(1.5,.52,.17),vec3(.16,.20,.42),smoothstep(0.,.42,y));vec3 ngt=mix(vec3(.050,.050,.095),vec3(.006,.009,.026),smoothstep(0.,.5,y));
vec3 g=floor(v*230.);float k=h(g),st=step(.9965,k)*smoothstep(.55,.1,length(fract(v*230.)-.5))*smoothstep(.02,.25,y)*(.4+1.6*fract(k*911.));
float a=smoothstep(0.,.55,n),b=smoothstep(.45,1.,n);vec3 o=mix(mix(day,day*.25+dusk*.75,a),ngt+vec3(.30,.085,.03)*exp(-y*9.)*(1.-n*.6),b)+st*b*vec3(.8,.9,1.);gl_FragColor=vec4(o,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sky.frustumCulled=false;sky.renderOrder=-1;sc.add(sky);
 const sun=new T.DirectionalLight('#ffc588',5.2);sun.castShadow=true;sun.shadow.mapSize.set(LITE?1536:4096,LITE?1536:4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;const sh=sun.shadow.camera;sh.near=1;sh.far=520;sc.add(sun,sun.target);
 await world(sc);temple(sc);const st=street(sc),lp=lamps(sc),leaf=[sky,st.lo,lp.o];sc.traverse(o=>{if(o.isMesh&&o.material.alphaTest>0)leaf.push(o)});line(sc);
 // cabins: one every GAP metres, down one rope and back on the other
 const GAP=30,X0=S[0][0]-6,X1=S.at(-1)[0]+6,LEN=X0-X1,n=Math.floor(LEN/GAP),cols=['#a01015','#f0ede6','#0f6e5c','#e6a817','#1f4e8c'],C=[];for(const s of[1,-1])for(let i=0;i<n;i++){const hero=s>0&&i==0,k=cabin(cols[hero?0:1+(i*3+(s>0?0:1))%4],hero?['bint','umm','abu','shab']:LITE?[]:i%2?['rab','amil']:['shab','bint','umm'],hero?name??'تلفريك عمّان':0);sc.add(k.o);leaf.push(k.glass);C.push({k,s,i,hero})}
 const inner=new T.PointLight('#ffcf94',0,9,1.6);sc.add(inner);const step=LEN/n;
 let comp;if(!LITE){comp=new EffectComposer(r,new T.WebGLRenderTarget(W,Hh,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(sc,cam));const ao=new GTAOPass(sc,cam,W,Hh);ao.updateGtaoMaterial({radius:.9,distanceExponent:1.4,thickness:1.2,scale:1.2,samples:8,screenSpaceRadius:false});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:8});ao._overrideVisibility=()=>{for(const o of leaf)o.visible=false};ao._restoreVisibility=()=>{for(const o of leaf)o.visible=true};comp.addPass(ao);comp.addPass(new OutputPass)}
 const wrap=u=>((u%LEN)+LEN)%LEN,heroAt=(u,o=new T.Vector3)=>{const x=X0-wrap(u);return o.set(x,rope(x)-HANG,Z0+2.7)},A=new T.Vector3,f0=new T.Color('#c9b39b'),f1=new T.Color('#c06a48'),f2=new T.Color('#0d1120'),s0=new T.Color('#ffc588'),s1=new T.Color('#ff7a3c'),s2=new T.Color('#8fa6d8');
 // u: metres the hero has gone, night 0..1
 const draw=(t,c)=>{const N=c.night??0,a=T.MathUtils.smoothstep(N,0,.55),b=T.MathUtils.smoothstep(N,.4,1);st.move(t);
  for(const q of C){const g=q.k.o;if(q.s>0){heroAt(c.u+q.i*step,g.position)}else{const x=X1+wrap(c.u+q.i*step+(c.meet??0));g.position.set(x,rope(x)-HANG,Z0-2.7)}g.rotation.x=Math.sin(t*1.1+q.i*2)*.018;g.rotation.y=q.s>0?0:Math.PI;const e=g.position.x;g.visible=e<X0-1&&e>X1+1}
  heroAt(c.u,A);inner.position.copy(A).y+=.75;inner.intensity=b*7;
  sky.material.uniforms.n.value=N;sc.environmentIntensity=.8*(1-a*.55)*(1-b*.84);sc.fog.color.copy(f0).lerp(f1,a).lerp(f2,b);sun.color.copy(s0).lerp(s1,a).lerp(s2,b);sun.intensity=5.2*(1-a*.62)*(1-b)+.7*b;
  const on=T.MathUtils.smoothstep(N,.38,.85);for(const m of NIGHT)m.emissiveIntensity=on*1.5;st.m.emissiveIntensity=on*.95;st.lm.opacity=T.MathUtils.smoothstep(N,.3,.6)*.95;lp.m.opacity=on*.95;M.lamp.emissiveIntensity=on*3.2;M.inn.emissiveIntensity=on*.10;
  cam.fov=c.fov??50;cam.position.copy(c.p);cam.up.set(0,1,c.roll??0);cam.lookAt(c.l);cam.updateProjectionMatrix();cam.updateMatrixWorld();sky.position.copy(c.p);const f=c.focus??c.l,R=c.sh??30;sun.target.position.copy(f);sun.position.copy(f).addScaledVector(dir,260);sun.target.updateMatrixWorld();if(sh.right!==R){sh.left=sh.bottom=-R;sh.right=sh.top=R;sh.updateProjectionMatrix()}if(LITE)r.render(sc,cam);else comp.render()};
 return{r,sc,cam,draw,size:(w,h)=>{r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()},heroAt,H,topAt,LEN,T,hero:C[0].k}}
