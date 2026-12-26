// a three-engine wide-body airliner the size of the real one (54 m long, 47 m across), standing on the sand since 2019. No airline, no badge.
import*as T from'three';import{mergeGeometries as MG}from'./lib/BufferGeometryUtils.js';import{wet}from'./water.js';
const L=54.2,R=2.99,X0=L/2,sm=T.MathUtils.smoothstep,lerp=T.MathUtils.lerp;
// s: metres back from the nose. radius up/down/side and height of the centre line
const ring=s=>{const n=Math.min(1,s/8.2),nose=Math.pow(1-Math.pow(1-n,2.15),.60),k=sm(s,34,52.5),t=1-k*.86;const r=R*nose*t;return{r,up:r*(1-.10*(1-n)),dn:r*(1+.04*(1-n)),y:-.62*Math.pow(1-n,1.6)+1.75*k*1.05}};
export const SKIN=(s,a)=>{const g=ring(s),c=Math.cos(a),q=Math.sin(a);return new T.Vector3(X0-s,g.y+q*(q>0?g.up:g.dn),c*g.r)};
const LT=!!globalThis.LITE,NS=LT?170:300,NA=LT?72:128;
function hull(){const P=[],Uv=[],I=[];for(let i=0;i<=NS;i++){const u=i/NS,s=u<.2?.0004+Math.pow(u/.2,2.1)*8:8+(u-.2)/.8*(50.6-8);for(let j=0;j<=NA;j++){const v=SKIN(s,j/NA*Math.PI*2-Math.PI/2);P.push(v.x,v.y,v.z);Uv.push(s/L,j/NA)}}
 for(let i=0;i<NS;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Uv,2));g.setIndex(I);g.computeVertexNormals();return g}
// paint, panel lines, windows and doors; alpha 0 where there is a hole
function paint(){const W=8192,H=2048,SC=LT?.5:1,c=document.createElement('canvas');c.width=W*SC;c.height=H*SC;const x=c.getContext('2d');x.scale(SC,SC);const sx=s=>s/L*W,circ=2*Math.PI*R,ay=a=>H-((a+Math.PI/2)/(2*Math.PI))*H,mY=H/circ;let q=7;const rnd=()=>(q=(q*48271)%2147483647)/2147483647;
 x.fillStyle='#d9dad4';x.fillRect(0,0,W,H);
 // grey belly
 for(const[a,b]of[[-Math.PI/2,-.62],[Math.PI+.62,Math.PI*1.5]]){x.fillStyle='#8f959a';x.fillRect(sx(9.4),ay(b),W,ay(a)-ay(b))}
 for(let i=0;i<2600;i++){x.fillStyle=`rgba(${rnd()<.6?'70,62,48':'240,240,232'},${.02+rnd()*.05})`;const w=20+rnd()*260;x.fillRect(rnd()*W,rnd()*H,w,4+rnd()*30)}
 x.strokeStyle='rgba(40,44,46,.42)';x.lineWidth=2;for(let s=2.4;s<51;s+=2.05){x.beginPath();x.moveTo(sx(s),0);x.lineTo(sx(s),H);x.stroke()}for(let k=0;k<16;k++){const y=(k+.5)/16*H;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}
 x.fillStyle='rgba(40,40,40,.35)';for(let s=2.4;s<51;s+=2.05)for(let y=0;y<H;y+=13)x.fillRect(sx(s)-7,y,2,2);
 const h=document.createElement('canvas');h.width=W*SC;h.height=H*SC;const z=h.getContext('2d');z.scale(SC,SC);z.fillStyle='#fff';z.fillRect(0,0,W,H);const hole=(f)=>{f(x,'#0b0d0e');f(z,'#000')};
 for(const side of[0,1]){const A=a=>side?Math.PI-a:a;const at=(s,a,w,hh,rr,holeIt=1)=>{const cx=sx(s),cy=ay(A(a)),pw=w/L*W,ph=hh*mY;if(holeIt)hole((g,col)=>{g.fillStyle=col;g.beginPath();g.roundRect(cx-pw/2,cy-ph/2,pw,ph,rr/L*W);g.fill()});return[cx,cy,pw,ph]};
  // doors, 4 a side; the second one is open
  const D=[6.7,16.6,30.4,42.4];D.forEach((s,i)=>{const b=at(s,.02,1.07,1.93,.16,0);if(i==1){at(s,.02,1.07,1.93,.16)}x.strokeStyle='rgba(25,27,28,.85)';x.lineWidth=5;x.beginPath();x.roundRect(b[0]-b[2]/2,b[1]-b[3]/2,b[2],b[3],24);x.stroke()});
  for(let s=8.2;s<45.5;s+=.508){if(D.some(d=>Math.abs(d-s)<.86))continue;const b=at(s,.17,.262,.40,.10);x.strokeStyle='rgba(120,124,126,.9)';x.lineWidth=5;x.beginPath();x.roundRect(b[0]-b[2]/2-3,b[1]-b[3]/2-3,b[2]+6,b[3]+6,18);x.stroke();
   if(rnd()<.35){x.fillStyle=`rgba(96,60,28,${.12+rnd()*.25})`;x.fillRect(b[0]-b[2]/3,b[1]+b[3]/2,b[2]*.6,60+rnd()*240)}}
  }
 const mk=(c,srgb)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};return{map:mk(c,1),alphaMap:mk(h)}}
// a wing: root and tip chords, sweep, thickness
const foil=(u,t)=>{const x=u<.5?1-u*2:(u-.5)*2;return[x,(u<.5?1:-.72)*t*5*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4)]};
function wing(st,n=44){// stations: [x leading edge, y, z, chord, thickness, twist]
 const P=[],Uv=[],I=[];st.forEach((s,k)=>{for(let i=0;i<=n;i++){const[a,b]=foil(i/n,s[4]);P.push(s[0]-a*s[3],s[1]+b*s[3],s[2]);Uv.push(i/n,k)}});for(let k=0;k<st.length-1;k++)for(let i=0;i<n;i++){const a=k*(n+1)+i,b=a+n+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Uv,2));g.setIndex(I);g.computeVertexNormals();return g}
const lathe=(pts,seg=64)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[1],p[0])),seg);g.rotateZ(-Math.PI/2);return g};// x forward
export function plane(){const G=new T.Group,p=paint();
 const std=(c,{g=1,...o}={})=>wet(new T.MeshStandardMaterial({color:c,roughness:.62,metalness:.0,side:2,...o}),{grow:g});const add=(g,m,sh=1)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=!!sh;G.add(o);return o};
 const skin=wet(new T.MeshStandardMaterial({map:p.map,alphaMap:p.alphaMap,alphaTest:.5,roughness:.55,metalness:.05,side:2}),{grow:1.05,extra:`{float s=vMapUv.x*54.2,a=vMapUv.y*6.2832,k=smoothstep(11.,7.,s);
 // the nose up close: seams, rivets, the ring of the radar cone, rust running from the seams, small shells
 float ls=abs(fract(s/.92)-.5)*.92,la=abs(fract(a/.3927)-.5)*.3927*min(3.,s*.9+.3);float seam=max(1.-smoothstep(.006,.018,ls),1.-smoothstep(.006,.018,la)*1.);seam*=smoothstep(1.1,1.35,s);seam=max(seam,1.-smoothstep(.012,.030,abs(s-1.22)));
 float riv=(1.-smoothstep(.010,.016,length(vec2(ls-.05,(fract(a*3./.13)-.5)*.13))))*smoothstep(1.2,1.4,s);diffuseColor.rgb*=1.-k*(.62*seam+.35*riv);
 float run=smoothstep(.50,.74,n3(vec3(s*5.5,a*.9,3.))*.65+n3(vec3(s*15.,a*1.6,8.))*.35)*smoothstep(.2,.7,fb(vWp*.8+2.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.105,.045),k*run*.75);
 float al=smoothstep(.46,.60,fb(vWp*1.5+11.)*.7+fb(vWp*5.)*.3);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.10,.115,.05),vec3(.27,.24,.13),n3(vWp*14.)),k*al*.88);
 float sh=smoothstep(.62,.86,n3(vWp*23.))*smoothstep(.47,.66,fb(vWp*1.6+5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.42,.31),k*sh*.7);float bp=(al*(fb(vWp*11.)-.4)+sh*.6-seam*.25)*k;normal=normalize(normal+vec3(clamp(vec2(dFdx(bp),dFdy(bp))*-2.6,-.20,.20),0.));roughnessFactor=mix(roughnessFactor,.97,k*max(al,run));}`});const h=add(hull(),skin);h.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,alphaMap:p.alphaMap,alphaTest:.5});
 // the dark inside, a little smaller than the skin, open at the windows
 const paintM=std('#cfd1cc'),grey=std('#8d9296'),dark=std('#17191a',{g:.25}),metal=std('#7d8183',{metalness:.35,roughness:.5});
 const inner=new T.Mesh(new T.CylinderGeometry(R*.80,R*.80,25,40,1,true).rotateZ(Math.PI/2).translate(X0-20.5,-.1,0),wet(new T.MeshBasicMaterial({color:'#020304',side:2})));G.add(inner);
 // wings
 for(const s of[-1,1]){const S=[[X0-17.6,-1.55,2.2*s,12.2,.125],[X0-21.2,-1.1,7.6*s,8.4,.115],[X0-26.6,-.25,15.6*s,5.7,.10],[X0-31.6,.75,23.2*s,3.0,.09],[X0-32.3,.80,23.65*s,1.6,.05]];if(s<0)S.reverse();add(wing(S),grey);
  // flap tracks
  for(const z of[5.4,10.4,14.8,19]){const f=add(new T.SphereGeometry(1,18,12).scale(2.1,.30,.22),grey);f.position.set(X0-28.4-z*.21,-1.62+z*.085,z*s)}
  const T1=[[X0-45.6,2.0,.4*s,6.6,.10],[X0-49.6,2.55,9.9*s,2.7,.09],[X0-50.1,2.58,10.2*s,1.4,.05]];if(s<0)T1.reverse();add(wing(T1),paintM);
  // engine on its pylon
  const e=new T.Group;const cowl=lathe([[0,1.06],[.12,1.20],[.5,1.34],[1.5,1.42],[3.0,1.34],[4.1,1.16],[4.1,1.08],[2.4,1.16],[1.0,1.12],[.3,1.04],[0,1.06]].map(a=>[-a[0],a[1]]).reverse());const m=(g,mt)=>{const o=new T.Mesh(g,mt);o.castShadow=o.receiveShadow=true;e.add(o);return o};m(cowl,paintM);m(lathe([[-1.0,.01],[-1.02,1.13]]),dark);m(lathe([[-.35,.01],[-.55,.18],[-1.0,.34]]),metal);m(lathe([[-3.6,.86],[-4.9,.62],[-5.5,.40],[-5.4,.02]]),metal);
  const bl=[];for(let i=0;i<33;i++){const b=new T.BoxGeometry(.05,.80,.20);b.rotateY(.7);b.translate(-.92,.70,0);b.rotateX(i/33*Math.PI*2);bl.push(b)}m(MG(bl),metal);
  const py=m(new T.BoxGeometry(4.6,1.0,.32).translate(-3.4,1.55,0),grey);e.position.set(X0-17.4,-2.75,8.35*s);G.add(e)}
 // fin with the third engine at its root
 {const g=wing([[X0-40.6,3.0,0,9.6,.10],[X0-46.2,8.6,0,6.2,.09],[X0-50.0,12.6,0,3.8,.085],[X0-50.9,12.85,0,2.2,.05]].map(a=>[a[0],0,a[1],a[3],a[4]]));g.rotateX(-Math.PI/2);add(g,paintM);
  const d=lathe([[0,1.02],[.12,1.17],[.6,1.28],[2.4,1.28],[5.4,1.06],[8.4,.62],[8.4,.5],[3,1.1],[.4,1.0],[0,1.02]].map(a=>[-a[0],a[1]]).reverse());const o=add(d,paintM);o.position.set(X0-37.2,3.95,0);const k=add(lathe([[-1.5,.01],[-1.5,1.12]]),dark);k.position.copy(o.position);const f=add(new T.BoxGeometry(6.4,1.5,1.0),paintM);f.position.set(X0-40.8,2.75,0);
  const t=add(lathe([[0,1.1],[-2.2,.92],[-3.0,.70],[-2.9,.5],[0,.6]],40),metal);t.position.set(X0-50.2,ring(50.4).y,0)}
 // cockpit glass: six panes set into the skin
 {const H=Math.PI/2;const pane=(q,m,f=1.010)=>{const N=8,P=[],I=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const u=i/N,v=j/N,s=lerp(lerp(q[0][0],q[1][0],u),lerp(q[2][0],q[3][0],u),v),a=m(H-lerp(lerp(q[0][1],q[1][1],u),lerp(q[2][1],q[3][1],u),v)),w=SKIN(Math.max(.05,s),a),c=new T.Vector3(q.x,ring(s).y,0);w.sub(c).multiplyScalar(f).add(c);P.push(w.x,w.y,w.z)}for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
  const glass=wet(new T.MeshStandardMaterial({color:'#05080a',roughness:.12,metalness:.2,side:2})),_=0;for(const m of[a=>a,a=>Math.PI-a]){for(const q of[[[1.76,.045],[2.30,.045],[1.90,.54],[2.42,.43]],[[1.95,.61],[2.47,.485],[2.38,.86],[2.84,.70]],[[2.45,.915],[2.91,.75],[3.00,1.02],[3.30,.88]]]){add(pane(q,m),glass);const c=[0,1].map(j=>(q[0][j]+q[1][j]+q[2][j]+q[3][j])/4);add(pane(q.map(p=>p.map((v,j)=>Math.max(j?.004:0,c[j]+(v-c[j])*1.22))),m,1.005),metal)}}}
 // nose gear leg, half in the sand
 for(const[s,z]of[[7.2,0],[27.6,4.2],[27.6,-4.2]]){const l=add(new T.CylinderGeometry(.17,.17,3.2,14),metal);l.position.set(X0-s,-3.5,z);for(const q of[-.42,.42]){const w=add(new T.TorusGeometry(.42,.2,12,28),dark);w.position.set(X0-s,-4.7,z+q)}}
 return G}
