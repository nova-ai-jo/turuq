import * as THREE from 'three';
import {cfg,V,Batch,canvas,std,rng,clamp,lerp,s3,noise,h1} from './util.js';
import {loadModels,realCar,realPerson,seated,CROWD} from './models.js';
import {makeBus,makeGas} from './vehicles.js';
import {TX,loadTex,makeWorld,sky,SUN,farHill,gantry,P} from './world.js';
import {DOOR} from './sim.js';
const PI=Math.PI,L3=(a,b,k)=>a.clone().lerp(b,k);
export async function build(cv,{hq=false,note}={}){
 await Promise.all([loadTex(),loadModels(note)]);const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
 const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.2,1500);S.fog=new THREE.FogExp2('#cbc5ba',.0019);
 {const pm=new THREE.PMREMGenerator(R);TX.env.mapping=THREE.EquirectangularReflectionMapping;S.environment=pm.fromEquirectangular(TX.env).texture;S.environmentIntensity=1.15}
 const dome=sky();dome.frustumCulled=false;dome.renderOrder=-10;S.add(dome);
 const tile=makeWorld(),tiles=[tile,tile.clone(),tile.clone()];S.add(...tiles);const far=farHill();S.add(far);
 const signs=[gantry('الرصيفة','Ar-Russeifa','#0d4a94'),gantry('الزرقاء','Az-Zarqa'),gantry('أهلًا بكم في الزرقاء','Welcome to Zarqa')];S.add(...signs);
 const sun=new THREE.DirectionalLight('#ffe9cc',4.4);sun.castShadow=true;const sz=hq?4096:cfg.lite?1024:2048;sun.shadow.mapSize.set(sz,sz);{const c=sun.shadow.camera,q=cfg.lite?20:26;c.left=c.bottom=-q;c.right=c.top=q;c.near=1;c.far=120;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03}S.add(sun,sun.target,new THREE.HemisphereLight('#dfe4ea','#b5a58a',.95));
 // soft dark patch under every vehicle and person
 const bt=canvas(128,128,(g)=>{const im=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const a=Math.max(0,Math.abs(x-63.5)/64-.35)/.65,b=Math.max(0,Math.abs(y-63.5)/64-.35)/.65,d=1-Math.min(1,Math.hypot(a,b));im.data.set([0,0,0,255*d*d*(3-2*d)],(y*128+x)*4)}g.putImageData(im,0,0)},{linear:true});
 const blob=(w,d,o=.72)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:bt,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.y=.02;m.renderOrder=1;return m};
 const bus=makeBus();S.add(bus.root);bus.root.add(blob(8.1,3));
 const lamp=(x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:new THREE.Color(5,.35,.2),toneMapped:false}));const g=new THREE.Group();for(const s of[-1,1]){const q=m.clone();q.position.set(x,y,s*z);q.rotation.y=-PI/2;g.add(q)}return{g,s:(a,b)=>{g.children.forEach(q=>q.scale.set(a,b,1));return g}}};
 const busBrake=lamp(-3.66,.72,.87).s(.15,.17);bus.body.add(busBrake);
 bus.pas.forEach((q,i)=>{const drv=i==bus.pas.length-1,st=q.k==1.4,m=st?realPerson(CROWD[(i*5+2)%6]):seated(drv?'amil':CROWD[(i*5+(i>>2))%6]);if(st)m.at(50/30);q.p.geometry=new THREE.BufferGeometry();m.position.y=st?-.50:-.42;m.rotation.y=PI/2;if(st)m.scale.setScalar(.9);q.p.add(m)});
 const YEL='#f2ae0c',cars=[realCar('e212',{color:YEL,taxi:true}),realCar('sportage',{color:'#e9ebea'}),realCar('lexus'),realCar('tucson',{color:'#7d1518'}),realCar('sclass',{color:'#0c0d10'}),realCar('e212',{color:'#aeb2b5'}),makeGas()];cars.forEach((c,i)=>{c.root.add(blob(i==6?5:5.1,2.5));if(i<6){const q=c.lampAt;c.b=lamp(q[0]-.03,q[1],q[2]).s(.26,.1);c.body.add(c.b)}S.add(c.root)});
 const onc=[realCar('tucson',{color:'#dcdcd8'}),realCar('e212',{color:YEL,taxi:true}),realCar('sportage',{color:'#33363a'})];for(const c of onc)S.add(c.root);
 const park=[realCar('lexus'),realCar('sclass',{color:'#5b6167'}),realCar('tucson',{color:'#27507e'}),realCar('sportage',{color:'#b8b2a4'})].map((c,i)=>{c.root.rotation.y=PI;S.add(c.root);return c});
 // cars left at the kerb on the other side and people walking on the pavement: a street is never empty
 const kon=realPerson('kon'),konP=new THREE.Group();konP.position.set(1.5,1.9,1.05);kon.position.set(-1.5,-1.9,-1.05);konP.add(kon);bus.body.add(konP);
 {const b=new Batch();['#8e6aa8','#4f8a62','#b8804a','#5a7fb0','#4f8a62'].forEach((c,i)=>b.box(c,i*.004-.008,.12+i*.002,.012+i*.003,.07,.15,.0016,0,.1*i-.2,(i-2)*.16));const c=b.mesh({r:.85});kon.traverse(o=>{if(/RightHand$/.test(o.name)&&!kon.cash){kon.cash=c;o.add(c)}});kon.updateMatrixWorld(true);if(kon.cash){const s=new THREE.Vector3();c.parent.getWorldScale(s);c.scale.setScalar(1/s.x);c.position.y=.04/s.x}}
 const crowd=CROWD.map(k=>{const h=realPerson(k),b=blob(.8,.8,.5);S.add(h,b);return{h,b,use:null}});
 const walk=[0,1,2].map(i=>{const h=realPerson(CROWD[(i*2+1)%6]),b=blob(.8,.8,.5);S.add(h,b);return{h,b,i}});
 // the zone on the road where the bus should stop
 const zt=canvas(512,256,(g,w,h)=>{g.strokeStyle='#ffd23c';g.lineWidth=16;g.setLineDash([44,22]);g.strokeRect(12,12,w-24,h-24);g.globalAlpha=.16;g.fillStyle='#ffd23c';g.fillRect(12,12,w-24,h-24)});
 const zones=[0,1,2,3].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(7.6,3.1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:zt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,color:new THREE.Color(1.5,1.5,1.5)}));m.position.set(0,.014,3.98);S.add(m);return m});
 // bags pile up on the roof as the bus fills
 const bags=[];{const q=rng(4),C=['#7b4a2c','#2f6f4a','#8c2f39','#2f4a7d','#c9a25a','#5c5148'];for(let i=0;i<9;i++){const b=new Batch(),w=.45+.3*q(),h=.24+.14*q();b.box(C[i%6],0,h/2,0,w,h,.4+.15*q(),0,q()*.5-.25).box('#1c1a18',0,h/2,0,w*.12,h*1.02,.5,0,q()*.3);const m=b.mesh();m.position.set(-1.05+(i%5)*.52,2.7+(i>4?.3:0),(i%2?-.42:.38)+q()*.1);bus.body.add(m);bags.push(m)}}
 const pt=canvas(128,128,(g)=>{const im=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const d=Math.hypot(x-64,y-64)/64,n=noise(x*.06,y*.06)*.6+noise(x*.14+9,y*.14)*.4,a=clamp((1-d)*1.7-.75+n*.95)*clamp((1-d)*3);im.data.set([255,255,255,a*255],(y*128+x)*4)}g.putImageData(im,0,0)},{linear:true});
 const puffs=Array.from({length:cfg.lite?22:44},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pt,transparent:true,depthWrite:false}));s.renderOrder=8;s.visible=false;S.add(s);return{s,a:9}});let pi=0,pacc=0,rx=1;const rnd=()=>h1(rx++);
 const puff=(p,v,size,grow,life,col,o)=>{const q=puffs[pi++%puffs.length];Object.assign(q,{a:0,v,size,grow,life,o,r:rnd()*6});q.s.position.copy(p);q.s.material.color.set(col)};
 const drv=bus.pas[bus.pas.length-1],seats=bus.pas.slice(0,-1).map((p,i)=>[h1(i*3.7),p]).sort((a,b)=>(a[1].k==1.4)-(b[1].k==1.4)||a[0]-b[0]).map(e=>e[1]);
 const spr={x:0,z:0,vx:0,vz:0};
 const place=(c,x,z,v,vz,dt,t,ax=0,az=0)=>{c.root.position.set(x,0,z);c.root.rotation.y=-Math.atan2(vz,Math.max(Math.abs(v),4))*1.1;const f=clamp(Math.abs(v)/10);c.body.rotation.z=ax*.0062+f*.003*Math.sin(t*11+z);c.body.rotation.x=-az*.0062+f*.006*Math.sin(t*9.1+z);c.body.position.y=f*.009*Math.sin(t*19+z)+f*.004*Math.sin(t*31);c.roll=(c.roll||0)-v*dt/(c.r||.4);for(const w of c.wh)w.w.rotation.z=c.roll*(w.s<0?-1:1);c.root.updateMatrixWorld(true)};
 const M4=new THREE.Matrix4();
 let W=1,H=1,A,b1,b2,ao;const rt=(w,h,d,s=0)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:d,samples:s});
 const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',sm=(f,un)=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;'+f,uniforms:un,depthTest:false,depthWrite:false});
 const brM=sm('uniform sampler2D a;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=min(texture2D(a,u+(vec2(i,j)-1.5)*p).rgb,vec3(8.));c/=16.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.,2.4,l),1.);}',{a:{value:null},p:{value:new THREE.Vector2()}}),blM=sm('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)/14.);c+=texture2D(a,u+d*float(i)).rgb*w;s+=w;}gl_FragColor=vec4(c/s,1.);}',{a:{value:null},d:{value:new THREE.Vector2()}}),
 fiM=sm(`uniform sampler2D a,b,o;uniform vec2 op;uniform float e,sp,red,oa;uniform vec2 c0;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 T(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=u-.5,d=u-c0;float k=sp*smoothstep(.3,.9,length(d*vec2(1.,1.3)));vec3 c=vec3(0.);float n=h(gl_FragCoord.xy);for(int i=0;i<6;i++)c+=min(texture2D(a,u-d*k*(float(i)+n)/6.).rgb,vec3(14.));c/=6.;if(oa>0.){float s=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)s+=texture2D(o,u+(vec2(i,j)-1.5)*op).r;c*=mix(1.,s/16.,oa);}c+=texture2D(b,u).rgb*.3;c*=e*(1.-dot(q,q)*.45);c=T(c);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.02);c=mix(c,c*c*(3.-2.*c),.2);c+=mix(vec3(-.004,.002,.012),vec3(.012,.004,-.012),l);c=mix(c,vec3(.75,.08,.05),red*smoothstep(.25,.75,length(q)));c+=(n-.5)*.018;gl_FragColor=vec4(c,1.);}`,{a:{value:null},b:{value:null},e:{value:1.18},sp:{value:0},red:{value:0},o:{value:null},oa:{value:cfg.lite?0:.85},op:{value:new THREE.Vector2()},c0:{value:new THREE.Vector2(.5,.55)}});
 const aoM=sm(`uniform sampler2D d;uniform vec2 px;uniform vec4 k;float Z(vec2 p){float z=texture2D(d,p).r*2.-1.;return 2.*k.x*k.y/(k.y+k.x-z*(k.y-k.x));}float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float z=Z(u);if(z>120.){gl_FragColor=vec4(1.);return;}float dx=min(abs(Z(u+vec2(px.x,0.))-z),abs(Z(u-vec2(px.x,0.))-z)),dy=min(abs(Z(u+vec2(0.,px.y))-z),abs(Z(u-vec2(0.,px.y))-z));float sx=Z(u+vec2(px.x,0.))-z,sy=Z(u+vec2(0.,px.y))-z;sx=abs(sx)>dx*1.5?-(Z(u-vec2(px.x,0.))-z):sx;sy=abs(sy)>dy*1.5?-(Z(u-vec2(0.,px.y))-z):sy;
float r=min(.55*k.z/z,.09),o=0.,a=h(gl_FragCoord.xy)*6.283;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.;a+=2.3999;vec2 s=vec2(cos(a),sin(a))*r*f*vec2(k.w,1.);float pl=z+sx*s.x/px.x+sy*s.y/px.y,q=min(pl,z+1.5)-Z(u+s);o+=smoothstep(.02+z*.002,.16+z*.004,q)*(1.-smoothstep(.5,1.4,q));}
gl_FragColor=vec4(1.-o/14.*1.25*(1.-smoothstep(60.,120.,z)));}`,{d:{value:null},px:{value:new THREE.Vector2()},k:{value:new THREE.Vector4()}});
 const pass=(m,t)=>{qm.material=m;R.setRenderTarget(t);R.render(qs,qc)};
 const size=(w,h,dpr)=>{W=Math.round(w*dpr);H=Math.round(h*dpr);R.setPixelRatio(1);R.setSize(W,H,false);for(const x of[A,b1,b2])x&&x.dispose();A=rt(W,H,true,4);if(!cfg.lite){if(ao)ao.dispose();A.depthTexture=new THREE.DepthTexture(W,H);ao=rt(W>>1,H>>1,false)}const s=5;b1=rt(W/s|0,H/s|0,false);b2=rt(W/s|0,H/s|0,false);cam.aspect=W/H};
 const cs={p:null,l:null};
 // one picture of the state; dt only drives wheels, smoke and springs
 function draw(G,dt,view='play',vt=0){const t=G.t,x=G.x,z=G.z;
  const k0=Math.floor((x-55)/P);tiles.forEach((m,i)=>m.position.x=(k0+i)*P);far.position.x=x+300;signs[0].position.x=170;signs[1].position.x=390;signs[2].position.x=x+Math.max(0,G.time)*13+60;signs[2].visible=G.time<14&&signs[2].position.x>420;
  spr.vx+=((G.ax-spr.x)*60-spr.vx*7)*dt;spr.x+=spr.vx*dt;spr.vz+=((G.az-spr.z)*60-spr.vz*7)*dt;spr.z+=spr.vz*dt;const ax=clamp(spr.x,-15,9),az=clamp(spr.z,-26,26);
  place(bus,x,z,G.v,G.vz||0,dt,t,ax*1.25,az*.8);busBrake.visible=G.brake;
  bus.pas.forEach(q=>q.p.rotation.set(-az*.013*q.k,0,ax*.028*q.k));bus.hang.rotation.set(-az*.04,0,-ax*.05);seats.forEach((q,i)=>q.p.visible=i<G.n+2);bags.forEach((b,i)=>b.visible=G.n>=(i+1)*2);
  G.cars.forEach((c,i)=>{const m=cars[i];m.root.visible=c.live;if(!c.live)return;place(m,c.x,c.z,c.v,c.vz||0,dt,t);if(m.b)m.b.visible=c.brk||c.v<1});
  onc.forEach((c,i)=>{const L=230,o=((i*83-t*13-x*1.0)%L+L)%L;place(c,x-40+o,i%2?-14.8:-10.6,13,0,dt,t);c.root.rotation.y=PI;c.wh.forEach(w=>w.w.rotation.z*=1)});
  // the people
  const wp=(a,b,c)=>bus.body.localToWorld(V(a,b,c)),want=[];for(const s of G.stops)for(const p of s.p)if(p.s<2&&p.x>x-24&&p.x<x+125)want.push(p);want.sort((a,b)=>a.x-b.x);const mine=want.slice(0,crowd.length);
  for(const c of crowd)if(c.use&&!mine.includes(c.use))c.use=null;for(const p of mine)if(!crowd.some(c=>c.use==p)){const f=crowd.map((c,i)=>[(i*31+p.k)%97,c]).filter(e=>!e[1].use).sort((a,b)=>a[0]-b[0])[0];if(f)f[1].use=p}
  for(const c of crowd){const p=c.use;c.h.visible=c.b.visible=!!p;if(!p)continue;const near=clamp(1-(p.x-x)/60),to=V(x-p.x+4,0,z-6.7),yaw=clamp(Math.atan2(to.x,to.z),-PI*.98,PI*.98),y0=lerp(yaw,-1.9,.35);c.b.position.set(p.x,.17,6.65);c.h.rotation.set(0,y0,0);c.h.position.set(p.x,.155,6.65);const ph=p.k*.137;
   if(p.s==1){const a=s3(0,1,p.a),g=wp(DOOR,.62,.62),q=L3(V(p.x,.155,6.65),g,a);q.y=lerp(.155,g.y-.05,s3(.35,.9,p.a));c.h.position.copy(q);c.h.rotation.y=lerp(y0,PI,s3(0,.3,p.a))*(y0<0?1:1);if(y0<0)c.h.rotation.y=lerp(y0,-PI,s3(0,.3,p.a));c.h.at((80+30*clamp(p.a))/30);c.b.visible=a<.4;c.h.visible=p.a<.985}else c.h.at(p.x>x-2&&p.x<x+70?((t*.9+ph)%1):40/30+(t*.8+ph)%1)}
  if(view=='front')for(const c of crowd)if(c.h.visible&&Math.abs(c.h.position.x-x-6.5)<5.5)c.h.visible=c.b.visible=false;
  park.forEach((c,i)=>{const L=132,o=((i*37-x)%L+L)%L;c.root.position.set(x-18+o,0,-17.35)});
  walk.forEach(c=>{const L=120,s=c.i%2?1:-1,o=(((c.i*43+t*1.25*s-x)%L)+L)%L,X=x-22+o;c.h.position.set(X,.155,8.3+c.i*.7);c.h.rotation.y=s*PI/2;c.h.at(130/30+(t*.95+c.i*.3)%1);c.b.position.set(X,.17,8.3+c.i*.7)});
  zones.forEach((m,i)=>{const s=G.stops.filter(s=>!s.done&&s.x>x-6)[i];m.visible=!!s&&s.x<x+120&&view!='shot';if(s){m.position.x=s.x-DOOR+1.2;m.material.opacity=.55+.4*Math.sin(t*6)}});
  // the conductor on the step
  {const near=G.stops.some(s=>!s.done&&s.x-x<30&&s.x-x>-4)?1:0;cs.g=lerp(cs.g??0,near,1-Math.exp(-dt*7));const g=cs.g;
   cs.kt=((cs.kt??0)+dt*(.8+.7*g))%2.2;kon.at(view=='play'||1?cs.kt:0);{const on=G.v<7&&G.stops.some(s=>s.p.some(p=>p.s==1)||(G.brake&&!s.done&&Math.abs(G.ax-s.x)<5))?1:0;cs.dn=(cs.dn??0)+clamp(on-(cs.dn??0),-dt*3.4,dt*3.4);const e=s3(0,1,cs.dn);konP.position.set(1.5-.52*e,1.9-.06*e+.05*Math.sin(PI*e),1.05+.2*e)}konP.rotation.set(clamp(-az*.012,-.12,.12)+.03*Math.sin(t*2.3),0,clamp(ax*.02,-.2,.14));}
  // smoke
  pacc+=dt;if(pacc>.055){pacc%=.055;const gas=!G.brake&&G.v<13;puff(V(x-3.75,.4,z+.6),V(-1.2+G.v*.12,.8,.3),.35,gas?1.9:1.1,1.5,'#3d3833',gas?.8:.16);if(G.skid)for(const s of[-.87,.87])puff(V(x-1.9,.2,z+s),V(G.v*.4,.6,(rnd()-.5)),.35,1.8,1.2,'#e6dccb',.4)}
  for(const q of puffs){q.a+=dt;const k=q.a/q.life;q.s.visible=k<1&&view!='front';if(k<1){q.s.position.addScaledVector(q.v,dt);const z=q.size+q.a*q.grow;q.s.scale.set(z,z,1);q.s.material.opacity=q.o*(1-k)**1.4*clamp(q.a*9);q.s.material.rotation=q.r+q.a*.6}}
  // camera
  const tall=clamp((1.15-W/H)/.6),n=(f,s)=>noise(t*f+s,s*3.3)-.5;let p,l,fv;const sk=G.shake;
  if(view=='play'){p=V(x-lerp(11,10.9,tall)-G.v*.03,lerp(4.4,4.7,tall),lerp(z*.7,z*.55,tall)+lerp(-.4,.6,tall));l=V(x+lerp(9,9,tall),lerp(1.5,1.55,tall),lerp(z*.75,z*.6,tall)+lerp(.5,1.1,tall));fv=lerp(46,60,tall)+G.v*.25;const e=dt?1-Math.exp(-dt*9):1;cs.dz=lerp(cs.dz??p.z,p.z,e);cs.lz=lerp(cs.lz??l.z,l.z,e);p.z=cs.dz;l.z=cs.lz}
  else if(view=='front'){p=V(x+lerp(10.6,8.6,s3(0,2.6,vt)),1.55,z*.6+lerp(4.4,5.2,s3(0,2.6,vt)));l=V(x+.9,2.15,z+.35);fv=lerp(56,54,s3(0,2.6,vt))}
  else{p=V(x+4.6-vt*.5,1.75,10.4);l=V(x+.7,1.35,4.9);fv=58}
  p.x+=.3*sk*n(23,5);p.y+=.5*sk*n(29,1)+.03*n(3,1);l.y+=.4*sk*n(27,2)+.06*n(2.6,2);l.z+=.09*n(2.2,3);
  cam.position.copy(p);cam.fov=fv;cam.updateProjectionMatrix();cam.lookAt(l);
  const cx=x+(view=='play'?8:0),st=hq?1:.5;sun.target.position.set(Math.round(cx/st)*st,0,2);sun.position.copy(sun.target.position).addScaledVector(SUN,60);
  fiM.uniforms.sp.value=clamp((G.v-6)/11)*(view=='play'?.05:.02);fiM.uniforms.red.value=clamp(G.hit-.5)*.7;fiM.uniforms.c0.value.set(.5,view=="play"?.52:.5);
  R.setRenderTarget(A);R.render(S,cam);brM.uniforms.a.value=A.texture;brM.uniforms.p.value.set(1/W,1/H);pass(brM,b1);blM.uniforms.a.value=b1.texture;blM.uniforms.d.value.set(1.4/b1.width,0);pass(blM,b2);blM.uniforms.a.value=b2.texture;blM.uniforms.d.value.set(0,1.4/b1.height);pass(blM,b1);if(ao){const q=aoM.uniforms;q.d.value=A.depthTexture;q.px.value.set(1/W,1/H);q.k.value.set(cam.near,cam.far,.5/Math.tan(cam.fov*PI/360),H/W);pass(aoM,ao);fiM.uniforms.o.value=ao.texture;fiM.uniforms.op.value.set(2/W,2/H)}fiM.uniforms.a.value=A.texture;fiM.uniforms.b.value=b1.texture;pass(fiM,null)}
 const head=()=>{const v=bus.body.localToWorld(V(1.3,2.35,1.75)).project(cam);return[(v.x*.5+.5),(.5-v.y*.5)]};
 const warm=async()=>{R.debug.checkShaderErrors=false;R.setRenderTarget(A);await R.compileAsync(S,cam);R.setRenderTarget(null)};
 return{draw,warm,size,head,R,cs,info:()=>R.info.render,reset:()=>{cs.dz=cs.lz=undefined;for(const c of crowd)c.use=null;for(const q of puffs)q.a=9}}}
