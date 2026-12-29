// the bus from inside, seen from beside the driver: lining, flags, light, and the people who act in the moments
import * as THREE from 'three';
import {V,Batch,canvas,std,rng,clamp,lerp,s3,cfg,noise} from './util.js';
import {realPerson,posed,soften,CROWD} from './models.js';
const PI=Math.PI,F='R,"Segoe UI",Tahoma';
export const flagTex=()=>canvas(512,256,(g,w,h)=>{['#111','#fff','#0b7a3b'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*h/3,w,h/3+1)});g.fillStyle='#c8102e';g.beginPath();g.moveTo(0,0);g.lineTo(w/2,h/2);g.lineTo(0,h);g.fill();g.fillStyle='#fff';g.beginPath();for(let i=0;i<14;i++){const a=-PI/2+i*PI/7,r=i%2?8.5:19;g[i?'lineTo':'moveTo'](w/6+Math.cos(a)*r,h/2+Math.sin(a)*r)}g.fill()});
// a cloth that waves; the pole side stays still
export function flag(w,h,tex){const g=new THREE.PlaneGeometry(w,h,cfg.lite?10:18,4).translate(w/2,0,0),b=g.attributes.position.array.slice(),m=new THREE.Mesh(g,std({map:tex,side:2,roughness:.8}));m.castShadow=true;m.wave=(t,k=1)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=b[i*3],u=x/w;p.setZ(i,k*u*(.16*w*Math.sin(u*7-t*11)+.05*w*Math.sin(u*13-t*17+b[i*3+1]*4)));p.setY(i,b[i*3+1]-k*.05*w*u*u)}p.needsUpdate=true;g.computeVertexNormals()};return m}
import {NIGHT} from './night.js';
import {payLead,NEED} from './sim.js';
export function makeInside(bus){const B=new THREE.Group();bus.body.add(B);const dress=new THREE.Group();B.add(dress);
 // ceiling: padded cream vinyl with buttons, as in the old coasters
 const pad=canvas(512,512,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=(x+y)/128,v=(x-y)/128,a=Math.abs(u-Math.round(u)),b=Math.abs(v-Math.round(v)),d=Math.min(a,b),k=.74+.26*Math.pow(clamp(d*3.4),.5)+(noise(x*.02,y*.02)-.5)*.07,q=Math.hypot(a,b)<.05?.5:1;im.data.set([240*k*q,222*k*q,190*k*q,255],(y*w+x)*4)}g.putImageData(im,0,0)},{wrap:true});pad.repeat.set(3.2,.9);
 const roof=new THREE.Mesh(new THREE.PlaneGeometry(6.3,1.74).rotateX(PI/2),std({map:pad,roughness:.55}));roof.position.set(-.2,2.545,0);dress.add(roof);
 const b=new Batch(),c=new Batch();
 // back wall round the window, in the same wine colour as the seats, with a painted board
 const wp=canvas(1024,220,(g,w,h)=>{g.fillStyle='#7a1a26';g.fillRect(0,0,w,h);g.strokeStyle='#e6b52c';g.lineWidth=8;g.strokeRect(14,14,w-28,h-28);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.strokeRect(28,28,w-56,h-56);g.fillStyle='#ffe9b0';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.font=`700 92px ${F}`;g.fillText('نوّرتوا الباص يا طيبين',w/2,h/2+4)});
 const board=new THREE.Mesh(new THREE.PlaneGeometry(1.36,.29).rotateY(PI/2),std({map:wp,roughness:.5}));board.position.set(-3.325,2.385,0);dress.add(board);
 b.box('#dccdae',-3.36,2.4,0,.04,.34,1.84).box('#6b1f2c',-3.4,1.1,0,.05,.64,1.8).box('#e6b52c',-3.37,1.405,0,.03,.02,1.8);for(const s of[-1,1])b.box('#dccdae',-3.385,1.83,s*.84,.05,.84,.24);
 for(let i=0;i<9;i++)b.sph('#4d121c',-3.375,1.1,-.8+i*.2,.012,.02,.02);
 // fringe over both rows of windows and a luggage rail
 for(const s of[-1,1]){for(let i=0;i<118;i++){const x=-3.25+i*.05;if(s>0&&x>1.5)break;b.box(i%2?'#b8121d':'#e6b52c',x,2.235-.012*Math.cos(i*.42),s*.905,.036,.085+.018*Math.sin(i*.9),.01)}c.rod('#d6d8da',V(-3.2,2.36,s*.72),V(1.4,2.36,s*.72),.013).rod('#d6d8da',V(-3.2,2.36,s*.62),V(1.4,2.36,s*.62),.01);for(let i=0;i<7;i++)c.rod('#d6d8da',V(-3.1+i*.72,2.5,s*.86),V(-3.1+i*.72,2.35,s*.62),.009)}
 // straps to hold on to
 for(const[x,z]of[[-2.6,.3],[-1.7,.62],[-1.7,-.62],[-2.7,-.62]]){b.box('#1b1b1d',x,2.31,z,.03,.16,.006);b.add(new THREE.TorusGeometry(.05,.011,6,16).rotateY(PI/2),'#e9e2cf',x,2.19,z)}
 const lace=std({roughness:.95,transparent:true,alphaTest:.4,map:canvas(256,178,(g,w,h)=>{g.fillStyle='#e6dcc6';g.beginPath();g.roundRect(4,2,w-8,h-26,30);g.fill();for(let i=0;i<11;i++){g.beginPath();g.arc(18+i*22,h-28,12,0,7);g.fill()}g.fillStyle='#b8121d';g.fillRect(6,h-52,w-12,7);g.fillStyle='#1f7a44';g.fillRect(6,h-40,w-12,4);g.globalAlpha=.1;g.fillStyle='#000';for(let y=0;y<h;y+=5)g.fillRect(0,y,w,1)})});
 // white head cloths on the seats facing us, with a coloured hem
 for(let i=0;i<6;i++){const x=-2.95+i*.72;for(const z of[-.72,-.27,.72]){if(z>0&&x>.3)continue;{const m=new THREE.Mesh(new THREE.PlaneGeometry(.31,.215).rotateY(PI/2),lace);m.position.set(x-.166,1.535,z);m.rotation.z=.12;dress.add(m)}}}
 dress.add(b.mesh({r:.8}),c.mesh({r:.25,m:.85}));
 // coloured lamps along the ceiling, they breathe
 const LC=['#ff3b30','#ffd23c','#35d06a','#4aa3ff'],bulbs=[];LC.forEach((col,k)=>{const q=new Batch();for(let i=k;i<56;i+=4)for(const s of[-1,1])q.sph('#fff',-3.15+i*.084,2.455-.018*Math.abs(Math.sin(i*.39)),s*.79,.016,.02,.016);const m=q.mesh({mat:new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(2.2),toneMapped:false}),cast:false});m.userData.c=new THREE.Color(col);bulbs.push(m);dress.add(m)});
 // little flags on a string from wall to wall
 const ft=flagTex(),fm=std({map:ft,side:2,roughness:.8}),bun=[];for(const x of[-.95])for(let i=0;i<7;i++){const z=-.72+i*.24,m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.11).rotateZ(-PI/2).rotateY(-PI/2).translate(0,-.1,0),fm);m.position.set(x,2.5-.055*Math.cos((z/.8)*PI/2),z);bun.push(m);dress.add(m)}
 // floor: worn ribbed rubber with a metal strip
 const ft2=canvas(1024,256,(g,w,h)=>{g.fillStyle='#3a3d40';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8){g.fillStyle='rgba(0,0,0,.34)';g.fillRect(0,y,w,3);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(0,y+3,w,1)}const r=rng(7);for(let i=0;i<900;i++){g.globalAlpha=.03+.1*r();g.fillStyle=r()<.6?'#b89d74':'#15120e';g.beginPath();g.ellipse(r()*w,r()*h,4+r()*40,2+r()*12,0,0,7);g.fill()}g.globalAlpha=1});
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(5.6,.62).rotateX(-PI/2),std({map:ft2,roughness:.7}));fl.position.set(-.55,.776,.235);fl.receiveShadow=true;dress.add(fl);
 // light that falls in through the windows
 const bt=canvas(64,256,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=Math.min(1,Math.min(x,w-1-x)/18),v=y/h;im.data.set([255,226,170,255*e*(1-v)**1.4*Math.min(1,v*8)],(y*w+x)*4)}g.putImageData(im,0,0)}),beams=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.5,1.9).translate(0,-.95,0),new THREE.MeshBasicMaterial({map:bt,transparent:true,opacity:.16,depthWrite:false,side:2,blending:THREE.AdditiveBlending}));m.position.set(-2.7+i*.82,2.15,-.93);m.rotation.set(-.98,0,.0);m.renderOrder=6;beams.push(m);dress.add(m)}
 dress.visible=false;
 // ---- people ----
 const Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),wpos=(o)=>o.getWorldPosition(V());
 const aim=(b,c,to)=>{const a=wpos(b),d=wpos(c).sub(a).normalize(),e=to.clone().sub(a).normalize();b.parent.getWorldQuaternion(Q1);Q2.setFromUnitVectors(d,e);b.quaternion.premultiply(Q1.clone().invert().multiply(Q2).multiply(Q1));b.updateMatrixWorld(true)};
 function actor(k,{clip,scale=.9}={}){const p=soften(realPerson(k,clip));p.b={};p.traverse(o=>{if(/^mixamorig/.test(o.name))p.b[o.name.replace('mixamorig','').replace(':','')]=o});// the clip only writes a joint again when its value changes, so put the clean pose back before every new time
  const J0=Object.values(p.b),Q0=J0.map(o=>o.quaternion.clone()),at=p.at;p.at=(t)=>{J0.forEach((o,i)=>o.quaternion.copy(Q0[i]));at(t);J0.forEach((o,i)=>Q0[i].copy(o.quaternion))};p.at(50/30);p.scale.setScalar(scale);p.traverse(m=>{if(m.isMesh)m.castShadow=!cfg.lite});p.visible=false;B.add(p);
  // both joints of an arm so the hand really gets to the place; places are in the bus
  p.reach=(side,to,k=1,pole=V(0,-1,-.15))=>{if(k<=.001)return;const A=p.b[side+'Arm'],E=p.b[side+'ForeArm'],H=p.b[side+'Hand'];p.updateMatrixWorld(true);const T=B.localToWorld(to.clone()),S=wpos(A),h0=wpos(H);T.lerpVectors(h0,T,k);const a=S.distanceTo(wpos(E)),b=wpos(E).distanceTo(h0),D=T.clone().sub(S),d=Math.min(D.length(),(a+b)*.995),n=D.clone().normalize(),q=pole.clone().addScaledVector(n,-pole.dot(n)).normalize(),ca=clamp((a*a+d*d-b*b)/(2*a*d),-1,1),el=S.clone().addScaledVector(n,a*ca).addScaledVector(q,a*Math.sqrt(1-ca*ca));aim(A,E,el);aim(E,H,S.clone().addScaledVector(n,d))};
  p.look=(yaw,pitch=0)=>{const h=p.b.Head;h.parent.getWorldQuaternion(Q1);Q2.setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));h.quaternion.premultiply(Q1.clone().invert().multiply(Q2).multiply(Q1));h.updateMatrixWorld(true)};
  p.lean=(x,z)=>{const h=p.b.Spine;h.rotation.x+=x;h.rotation.z+=z;h.updateMatrixWorld(true)};
  p.hand=(side)=>B.worldToLocal(wpos(p.b[side+'Hand']));return p}
 const note=(col='#4f8a62',n=2)=>{const g=new THREE.Group();for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.15,.07,6,1),std({map:bill(col),side:2,roughness:.8}));const p=m.geometry.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,.012*Math.sin(p.getX(j)*22+i));m.geometry.computeVertexNormals();m.rotation.z=.25*i;m.position.z=i*.004;g.add(m)}return g};
 const bills={};function bill(c){return bills[c]??=canvas(256,120,(g,w,h)=>{g.fillStyle='#efe9d6';g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(8,8,w-16,h-16);g.globalAlpha=.35;g.strokeStyle='#fff';for(let i=0;i<9;i++){g.beginPath();g.arc(w*.5,h*.5,10+i*9,0,7);g.stroke()}g.globalAlpha=1;g.fillStyle='#fff';g.font='700 54px R';g.textAlign='center';g.textBaseline='middle';g.fillText('1',w*.5,h*.54);g.font='700 22px R';g.fillText('1',30,30);g.fillText('1',w-30,h-26)})}
 let ready=false,A,J,Z,cast,cashA,cashB,cashJ;const seat=[];
 // everything heavy is made once, before the trip starts
 const make=()=>{if(ready)return;ready=true;
  A=actor('abu');Z=actor('rab');cashA=note('#4f8a62');cashB=note('#8a5a9a');B.add(cashA,cashB);
  const fine={};bus.pas.forEach((q,i)=>{const last=i==bus.pas.length-1;if(q.k==1.4||last)return;const old=q.p.children[0];if(!old)return;const k=CROWD[(i+(i>>3))%8],n=soften(posed(k,121/30,1));n.position.copy(old.position);n.rotation.copy(old.rotation);n.visible=false;q.p.add(n);seat.push({q,old,fine:n,k,h:((i*37)%17)/17,x:q.p.position.x,z:q.p.position.z})})};
 const stand=bus.pas.filter(q=>q.k==1.4);
 let on=false,shown=0;const show=(v)=>{if(v==on)return;on=v;dress.visible=v;for(const s of seat){s.old.visible=!v;s.fine.visible=v}for(const q of stand)q.p.children.forEach(c=>c.visible=!v);clean()};
 const put=(m,p,side,rot)=>{m.visible=true;m.position.copy(p.hand(side)).add(V(.05,.035,0));m.rotation.set(...rot)};
 // two men, one fare: lead > 0 is the man in the suit pushing his money at us, < 0 the other one
 function pay(t,lead,win){A.visible=Z.visible=true;spk=[A,Z,null];for(const[c,k]of[[cashA,lead],[cashB,-lead]])c.scale.setScalar(1+.45*s3(.55,.9,k));const a=clamp(lead),z=clamp(-lead),jig=.012*Math.sin(t*9);
  A.at(50/30+.15*Math.sin(t*1.7));A.position.set(-.92+.10*a,.775,-.015);A.rotation.y=PI/2-.42;A.lean(.10+.16*a,.05*Math.sin(t*3));A.look(-.55+.45*a,.05);
  Z.at(50/30+.15*Math.sin(t*1.9+1));Z.position.set(-.98+.10*z,.775,.47);Z.rotation.y=PI/2+.42;Z.lean(.10+.16*z,-.05*Math.sin(t*3.2));Z.look(.6-.45*z,.05);
  // money hand goes for the driver; the other man's free hand catches it by the wrist and pushes it down
  const mA=V(lerp(-.62,-.02,a),lerp(1.62,1.84,a)+jig-.10*z,lerp(.12,.13,a)),mZ=V(lerp(-.66,-.05,z),lerp(1.60,1.82,z)-jig-.10*a,lerp(.36,.33,z));
  A.reach('Right',mA,1,V(0,-1,-.7));Z.reach('Left',mZ,1,V(0,-1,.7));
  A.feel(t,{talk:win?0:s3(.15,.4,a),down:.7*(1-a*.4)*(win?0:1),smile:win>0?.9:win<0?0:.3*a,side:-.22+.2*a});Z.feel(t,{talk:win?0:s3(.15,.4,z),down:.7*(1-z*.4)*(win?0:1),smile:win<0?.9:win>0?0:.3*z,side:.22-.2*z});A.reach('Left',mZ.clone().add(V(-.10,.06,-.05)),z,V(0,-1,.2));Z.reach('Right',mA.clone().add(V(-.10,.06,.05)),a,V(0,-1,-.2));
  put(cashA,A,'Right',[0,PI/2,.2+.3*a]);put(cashB,Z,'Left',[0,PI/2,-.2-.3*z])}
 // a maroon beret, a kit bag on the shoulder; his uniform is in the model
 const headBox=(p)=>{const b=new THREE.Box3(),v=V(),L=[];p.updateMatrixWorld(true);p.traverse(m=>{if(!m.isSkinnedMesh||!/face|hair/.test(m.material.name))return;m.skeleton.update();const a=m.geometry.attributes.position;for(let i=0;i<a.count;i+=2){v.fromBufferAttribute(a,i);m.applyBoneTransform(i,v);L.push(p.worldToLocal(v.applyMatrix4(m.matrixWorld)).clone())}});const y=Math.max(...L.map(q=>q.y));for(const q of L)if(q.y>y-.13)b.expandByPoint(q);return b};
 const beret=(p)=>{const h=headBox(p),c=h.getCenter(V()),b=new Batch();b.add(new THREE.CylinderGeometry(.092,.094,.026,26).scale(.93,1,1.1),'#2a1013',0,0,0).add(new THREE.SphereGeometry(.118,26,12,0,PI*2,0,PI*.56).scale(1.02,.5,1.08),'#6d1622',-.022,.012,-.006,0,0,.2).sph('#c9a03a',.045,.034,.088,.013,.017,.006);const m=b.mesh({r:.95});m.position.set(c.x,h.max.y-.052,c.z+.008);p.add(m);m.updateMatrixWorld(true);p.b.Head.attach(m)};
 const kit=()=>{const b=new Batch();b.add(new THREE.CapsuleGeometry(.125,.42,6,16),'#6f6a45',0,0,0,0,0,0);for(const y of[-.12,.12])b.add(new THREE.TorusGeometry(.128,.01,6,20).rotateX(PI/2),'#3b3a28',0,y,0);b.rod('#3b3a28',V(.0,.27,.09),V(.0,-.27,.12),.012);return b.mesh({r:.95})};
 let cloth,bag;const confetti=[];
 const make2=()=>{make();if(J)return;J=actor('jundi');beret(J);bag=kit();J.add(bag);bag.position.set(-.30,1.12,-.10);bag.rotation.set(.1,0,.16);{J.position.set(0,0,0);J.rotation.set(0,0,0);J.updateMatrixWorld(true);const W=(o)=>J.worldToLocal(wpos(o)),n=W(J.b.Neck),l=W(J.b.LeftArm),r=W(J.b.RightArm),s=new Batch(),pts=[V(l.x*.62,n.y+.035,n.z-.02),V(l.x*.5,n.y-.05,n.z+.115),V(.01,n.y-.24,n.z+.175),V(r.x*.75,n.y-.44,n.z+.13)];for(let i=0;i<3;i++)s.rod('#4b4a30',pts[i],pts[i+1],.014);s.add(new THREE.SphereGeometry(1,16,10),'#7d7a55',0,n.y-.085,n.z+.030,0,0,0,V(.055,.075,.05));const m=s.mesh({r:.95});J.add(m);m.updateMatrixWorld(true);J.b.Spine2.attach(m)}
  cashJ=note('#4f8a62',1);B.add(cashJ);
  cast=['rab','umm','muwazaf','sheikh','abu','bint','shab'].map((k,i)=>actor(k));cast.S=[[.65,-.27],[.65,-.72],[-.07,-.27],[-.07,.72],[-.79,.72],[-.79,-.72],[-1.51,.72]];
  make3();const tx=flagTex();for(let i=0;i<4;i++){const f=flag(.62,.31,tx),g=new THREE.Group();const s=new Batch();s.cyl('#c9a46a',0,0,0,.008,.008,.62);g.add(s.mesh({r:.7}));f.position.set(0,.14,0);g.add(f);g.f=f;g.visible=false;B.add(g);confetti.push(g)}
  const n=cfg.lite?120:260,pg=new THREE.InstancedMesh(new THREE.PlaneGeometry(.026,.016),new THREE.MeshStandardMaterial({side:2,roughness:.6}),n),col=['#c8102e','#fff','#0b7a3b','#111','#ffd23c'];for(let i=0;i<n;i++)pg.setColorAt(i,new THREE.Color(col[i%5]));pg.frustumCulled=false;pg.visible=false;B.add(pg);cloth=pg};

 // ---- the hajja, the student and the window ----
 // cross stitch: rows of small diamonds, as on the old dresses
 const stitch=(g,x,y,w,h,u=4)=>{const K=['#b81f2d','#d8432f','#e2a33a','#2c7a50'],nx=w/u|0,ny=h/u|0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=Math.abs((i%10)-4.5)+Math.abs((j%10)-4.5),k=a<1.6?2:a<2.6?-1:a<3.6?0:a<4.6?1:a<5.6?-1:a>7.4?3:-1;if(k<0)continue;g.fillStyle=K[k];g.fillRect(x+i*u,y+j*u,u-.7,u-.7)}};
 const thobe=(p)=>{
  const n=48,rows=14,pr=[];const g=new THREE.CylinderGeometry(1,1,1,n,rows,true),a=g.attributes.position;for(let i=0;i<a.count;i++){const v=.5-a.getY(i),th=Math.atan2(a.getX(i),a.getZ(i)),f=1+.055*v*Math.sin(th*9+.6)+.03*v*Math.sin(th*17),R=(.162+.125*v**.8)*f;a.setXYZ(i,Math.sin(th)*R*1.02,.99-.90*v,Math.cos(th)*R*(.86+.2*v))}g.computeVertexNormals();
  const m=new THREE.Mesh(g,std({side:2,roughness:.92,map:canvas(1024,512,(g,w,h)=>{g.fillStyle='#17141b';g.fillRect(0,0,w,h);g.globalAlpha=.09;g.fillStyle='#fff';for(let y=0;y<h;y+=3)g.fillRect(0,y,w,1);g.globalAlpha=1;stitch(g,0,h-92,w,70,5);for(const c of[0,w])stitch(g,c-55,0,110,h-92,5);for(const c of[w*.25,w*.75])stitch(g,c-22,70,45,h-162,4.5);g.fillStyle='#e2a33a';g.fillRect(0,h-18,w,5);g.fillRect(0,h-98,w,4)})}));m.castShadow=!cfg.lite;p.add(m);p.skirt=m;
  // thin gold glasses make her somebody's grandmother
  p.position.set(0,0,0);p.rotation.set(0,0,0);p.updateMatrixWorld(true);const l=p.worldToLocal(wpos(p.b.LeftEye)),r=p.worldToLocal(wpos(p.b.RightEye)),c=l.clone().add(r).multiplyScalar(.5),dx=Math.abs(l.x-r.x)/2,b=new Batch(),z=c.z+.034;for(const s of[-1,1])b.add(new THREE.TorusGeometry(.0225,.0016,6,26).scale(1.12,.92,1),'#b98a2e',c.x+s*dx,c.y-.003,z).rod('#b98a2e',V(c.x+s*(dx+.025),c.y,z),V(c.x+s*(dx+.043),c.y+.004,z-.085),.0014);b.rod('#b98a2e',V(c.x-dx+.024,c.y,z),V(c.x+dx-.024,c.y,z),.0014);const gl=b.mesh({r:.3,m:.8,cast:false});p.add(gl);gl.updateMatrixWorld(true);p.b.Head.attach(gl)};
 let H,T,O,C,kaak,book,tray,sash,wind,fan;let spk=[];
 const ring=()=>{const b=new Batch();b.add(new THREE.TorusGeometry(.085,.024,10,26).scale(1,1.25,1),'#b9742f',0,0,0);const q=rng(5);for(let i=0;i<70;i++){const a=q()*6.28,e=q()*3.1-1.55,R=.085+.024*Math.sin(e);b.sph('#f3e2b4',Math.cos(a)*R,Math.sin(a)*R*1.25,.024*Math.cos(e),.0045,.003,.003)}return b.mesh({r:.75})};
 const make3=()=>{H=actor('hajja',{scale:.85});thobe(H);T=actor('amil');O=actor('abu');C=actor('shab');
  // a school bag on his back, his two straps, and the book he will not close
  {T.position.set(0,0,0);T.rotation.set(0,0,0);T.updateMatrixWorld(true);const W=(o)=>T.worldToLocal(wpos(o)),n=W(T.b.Neck),l=W(T.b.LeftArm),q=W(T.b.RightArm),b=new Batch();b.add(new THREE.CapsuleGeometry(.12,.2,6,16).scale(1.15,1,.62),'#1f3f7a',n.x,n.y-.27,n.z-.20).box('#16305e',n.x,n.y-.33,n.z-.29,.2,.15,.03);for(const o of[l,q]){const x=n.x+(o.x-n.x)*.72;b.rod('#16305e',V(x,n.y-.02,n.z-.09),V(x,n.y-.045,n.z+.07),.014).rod('#16305e',V(x,n.y-.045,n.z+.07),V(x,n.y-.17,n.z+.115),.014)}const m=b.mesh({r:.9});T.add(m);m.updateMatrixWorld(true);T.b.Spine2.attach(m)}
  {const cov=std({roughness:.6,map:canvas(256,340,(g,w,h)=>{g.fillStyle='#0b6b57';g.fillRect(0,0,w,h);g.fillStyle='#ffd23c';g.fillRect(0,h*.62,w,10);g.fillStyle='#fff';g.textAlign='center';g.direction='rtl';g.font=`700 54px ${F}`;g.fillText('رياضيات',w/2,h*.32);g.font=`600 32px ${F}`;g.fillText('التوجيهي',w/2,h*.48)})}),pg=std({color:'#f4efe0',roughness:.9});book=new THREE.Mesh(new THREE.BoxGeometry(.17,.23,.03),[pg,pg,pg,pg,cov,cov]);B.add(book)}
  kaak=ring();B.add(kaak);
  // a round tray of kunafa with green pistachio
  {const b=new Batch(),q=rng(3);b.cyl('#c9ccce',0,0,0,.235,.215,.03,0,0,0,40).cyl('#e07a1f',0,.017,0,.21,.21,.018,0,0,0,40);for(let i=0;i<90;i++){const a=q()*6.28,R=.19*Math.sqrt(q());b.sph('#7fa33a',Math.cos(a)*R,.028,Math.sin(a)*R,.007,.004,.006)}for(let i=1;i<5;i++)b.box('#a85311',0,.027,-.21+i*.084,.36*Math.sqrt(1-((-.21+i*.084)/.225)**2),.002,.004).box('#a85311',-.21+i*.084,.027,0,.004,.002,.36*Math.sqrt(1-((-.21+i*.084)/.225)**2));tray=b.mesh({r:.45});B.add(tray)}
  // the pane that slides, a handle on it, and what the wind brings in
  {const b=new Batch(),w=.62,h=.80;b.box('#c9cdd0',0,h/2,0,w,.035,.03).box('#c9cdd0',0,-h/2,0,w,.035,.03).box('#c9cdd0',-w/2,0,0,.035,h,.03).box('#c9cdd0',w/2,0,0,.035,h,.03).box('#1b1c1e',w/2-.02,0,.03,.03,.16,.03);sash=new THREE.Group();sash.add(b.mesh({r:.35,m:.5}));const gl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),std({color:'#bcd3d8',transparent:true,opacity:.42,roughness:.05,metalness:.3,side:2,depthWrite:false}));gl.renderOrder=4;sash.add(gl);B.add(sash)}
  {const n=cfg.lite?26:46;wind=new THREE.InstancedMesh(new THREE.PlaneGeometry(.05,.035),std({side:2,roughness:.8}),n);const col=['#f4efe0','#d9b56a','#fff','#9aa35a'];for(let i=0;i<n;i++)wind.setColorAt(i,new THREE.Color(col[i%4]));wind.frustumCulled=false;B.add(wind)}
  fan=new THREE.Mesh(new THREE.PlaneGeometry(.17,.22),std({side:2,roughness:.85,map:canvas(200,260,(g,w,h)=>{g.fillStyle='#ece8dc';g.fillRect(0,0,w,h);g.fillStyle='#333';g.fillRect(14,14,w-28,26);g.globalAlpha=.5;for(let y=56;y<h-12;y+=11){g.fillRect(14,y,78,4);g.fillRect(108,y,78,4)}})}));B.add(fan);clean()};
 const crowdSit=(t,skip=2,look=0)=>cast.forEach((p,i)=>{if(i<skip){p.visible=false;return}sitAt(p,i,t);p.look((i%2?-.25:.2)+look,0)});
 const crowdClap=(t,clap,skip=2)=>cast.forEach((p,i)=>{if(i<skip){p.visible=false;return}clapAt(p,i,t,clap)});
 // she comes down the aisle one small step at a time; the bus throws her about when the brake is wrong
 function hajja(t,m,G){make2();const k=clamp(m.go/NEED),end=m.end?m.t-m.end:0,bad=m.end?0:1-(m.okS??=1);m.okS=lerp(m.okS??1,m.ok||m.t<.8?1:0,.12);const win=m.end&&m.side,pr=win?s3(.05,.55,end):0;m.st=(m.st||0)+(m.end?0:(m.ok?.016:0));
  H.visible=true;const wk=!m.end&&m.ok&&m.t>.8;H.at(wk?130/30+(m.st*.62)%1:50/30);const X=lerp(-2.15,-.62,k),sh=bad*.09*Math.sin(t*8.5);H.position.set(X,.775,.18+sh*.6);H.rotation.set(sh*.9,PI/2,-.10*bad*Math.sin(t*6.1));H.lean(.17+.10*bad-.10*pr,0);H.feel(t,{talk:win?s3(.2,.5,end)*(1-s3(1.9,2.3,end)):.55*s3(1,1.4,m.t)*(Math.sin(t*1.1)>.1?1:0),smile:win?.9:.15,up:.9*bad,open:.35*bad,high:.12*pr});H.skirt.rotation.set(.04*Math.sin(m.st*7.8),0,.03*Math.sin(m.st*7.8+1));H.look(.0,.06-.20*pr);
  // one hand on the seat backs, the other holds the sesame ring; then both hands go up
  const hd=B.worldToLocal(wpos(H.b.Head)).y;if(pr<1)H.reach('Left',V(Math.round((X+.2)/.72)*.72-.06,1.62,-.10),1-pr,V(0,-1,-.5));if(pr>0){H.reach('Left',V(X+.36,hd-.10+.012*Math.sin(t*3),.05),pr,V(0,-1,-.5));H.reach('Right',V(X+.36,hd-.10+.012*Math.sin(t*3),.33),pr,V(0,-1,.5))}else H.reach('Right',V(X+.24,1.42+.1*bad*Math.sin(t*9),.42),1,V(0,-1,.5));
  const give=win?s3(1.35,2.0,end):0;kaak.visible=true;kaak.position.copy(H.hand('Right')).add(V(.03,-.07-.03*pr,0));kaak.rotation.set(.1,PI/2+.3*Math.sin(t*2),0);if(give){kaak.position.lerp(V(.72,1.62,.12),give);kaak.scale.setScalar(.82+.6*give)}else kaak.scale.setScalar(.82);
  crowdSit(t);spk=[null,null,H]}
 // he reads until the last second; free: the whole bus is behind him
 function tawjihi(t,m){make2();const e=m.end?m.t-m.end:0,f=m.end?s3(0,.4,e):0,cl=m.free?s3(.25,.7,e):0,ask=s3(.3,.9,m.t)*(1-f);T.visible=true;T.at(50/30+.1*Math.sin(t*1.4));T.position.set(-.86,.775,.18);T.rotation.y=PI/2;T.lean(.05+.05*ask,0);const rd=m.end?0:s3(.2,.8,Math.sin(t*1.5));T.look(.12*rd,.02+.34*rd*(1-cl)-.10*cl);
  T.feel(t,{talk:m.end?s3(.2,.5,e)*(1-s3(1.4,1.8,e)):s3(.5,.8,m.t)*(1-s3(2.1,2.5,m.t)),smile:cl?1:0,up:cl?.4:.7*(1-rd),high:-.22*rd*(1-cl)});T.reach('Right',V(-.38,1.60+.010*Math.sin(t*4),.34),ask,V(0,-1,.6));const up=cl*(.5+.5*Math.abs(Math.sin(t*6)));T.reach('Left',V(lerp(-.52,-.66,cl),lerp(1.50,2.18,up),lerp(.04,-.06,cl)),1,V(0,-1,-.7));if(cl)T.reach('Right',V(-.62,1.62,.14),cl,V(0,-1,.8));
  book.visible=true;book.position.copy(T.hand('Left')).add(V(.05,.06,-.03));book.rotation.set(0,PI/2-.12,.12*Math.sin(t*5)*cl);cashJ.visible=ask>.4;if(cashJ.visible)put(cashJ,T,'Right',[0,PI/2,.25]);
  cl>.01?crowdClap(t,cl):crowdSit(t);spk=[null,null,T]}
 // one is cold, one is hot, and there is only one window
 function shabbak(t,m){make2();m.sl=lerp(m.sl??0,m.open,.2);const o=m.sl,q=m.end?m.t-m.end:0,calm=m.end&&!m.side?s3(0,.5,q):0;
  O.visible=C.visible=true;const cold=m.end?(m.side<0?1:0):clamp(.25+m.a),hot=m.end?(m.side>0?1:0):clamp(.25+m.b),sv=.010*cold*Math.sin(t*41);
  C.at(50/30+.1*Math.sin(t*1.8));C.position.set(-.95,.775,-.20);C.rotation.y=PI/2-.30;C.lean(.03+.05*hot,.03*Math.sin(t*2));C.look(-.45+.3*calm,-.05*hot);
  O.at(50/30+.1*Math.sin(t*1.6+1));O.position.set(-.98,.775+sv*.4,.33+sv);O.rotation.y=PI/2+.34;O.lean(.06+.09*cold,sv*3);O.look(.45-.3*calm,.10*cold);
  // he hugs himself; the other one fans his face with a newspaper
  const f0=O.position;O.reach('Right',V(f0.x+.17,1.86+sv,f0.z-.17),1-calm,V(0,-1,.7));O.reach('Left',V(f0.x+.13,1.80+sv,f0.z+.18),1-calm,V(0,-1,-.7));
  const c0=C.position,w=Math.sin(t*(6+7*hot));C.reach('Right',V(c0.x+.30,1.80+.02*w,c0.z+.17+.07*w*(1-calm)),1,V(0,-1,.7));if(m.end&&m.side>0||hot>.75)C.reach('Left',V(c0.x+.06,2.02,c0.z-.42),m.end?1:s3(.75,.95,hot),V(-.3,-1,.2));fan.visible=true;fan.position.copy(C.hand('Right')).add(V(.02,.11,0));fan.rotation.set(0,PI/2+.7*w*(1-calm),.15*w);
  C.feel(t,{talk:m.open||calm?0:s3(.3,.6,hot),down:.9*hot*(1-calm),smile:calm?.9:m.open?.5:0,open:m.end&&m.side>0?.5:0,side:-.18*(1-calm)});O.feel(t,{talk:m.open&&!calm?s3(.3,.6,cold):0,down:.9*cold*(1-calm),smile:calm?.9:m.open?0:.5,open:m.end&&m.side<0?.5:0,side:.18*(1-calm)});sash.visible=true;sash.position.set(lerp(-.62,-1.38,o),1.78,-.885);
  wind.visible=o>.05;if(wind.visible){const M=new THREE.Matrix4(),e=new THREE.Euler(),Q=new THREE.Quaternion();for(let i=0;i<wind.count;i++){const a=(i*.618)%1,b=(i*.367)%1,c=(i*.754)%1,u=(t*(.7+.5*c)+a)%1,sc=o*(1-u)*Math.min(1,u*6);Q.setFromEuler(e.set(t*7+i,t*5*b+i,i));M.compose(V(-.62+1.1*u*(b-.35)+.05*Math.sin(t*6+i),1.45+.6*b+.10*Math.sin(t*4+i*2),-.86+1.55*u),Q,V(sc,sc,sc));wind.setMatrixAt(i,M)}wind.instanceMatrix.needsUpdate=true}
  crowdSit(t);spk=[C,O,null]}
 // he passed: he is back with a tray for everybody
 function najah(t,k){make2();const up=s3(.1,.6,k);T.visible=true;T.at(50/30);const j=Math.abs(Math.sin(t*6));T.position.set(-.82,.775+.05*j*up,.18);T.rotation.y=PI/2+.12*Math.sin(t*3);T.lean(-.03,.04*Math.sin(t*4));T.look(.12*Math.sin(t*3),-.06);T.feel(t,{talk:.8,smile:1,up:.7});const y=lerp(1.40,1.52,up)+.04*j;T.reach('Right',V(-.44,y,.38),1,V(0,-1,.6));T.reach('Left',V(-.44,y,-.02),1,V(0,-1,-.6));tray.visible=true;tray.position.set(-.36,y+.055,.18);tray.rotation.set(0,.4,-.42);
  crowdClap(t,up);paper(t,k,7);spk=[null,null,T]}
 const sitAt=(p,i,t)=>{const[x,z]=cast.S[i];p.visible=true;p.scale.setScalar(.9);p.at(121/30);p.position.set(x-.02,.53,z);p.rotation.y=PI/2+.05*Math.sin(t+i);{const h=B.worldToLocal(wpos(p.b.Hips));for(const[s,q]of[['Left',-1],['Right',1]])p.reach(s,V(h.x+.27,h.y+.115,h.z+q*.10),1,V(-.3,-1,q*.8))}p.feel(t,{side:.2*Math.sin(t*.37+i*2)})};
 const clapAt=(p,i,t,clap)=>{const[x,z]=cast.S[i],Z=Math.abs(z)>.5?Math.sign(z)*.58:-.42;p.visible=true;p.at(50/30);p.scale.setScalar(.9);p.position.set(x-.04,lerp(.60,.78,clap)-.35*(1-clap),Z);p.rotation.y=PI/2+(z>0?.45:-.45);p.lean(.06+.02*Math.sin(t*7+i),0);const h=.5+.5*Math.sin(t*15+i*1.3),y=B.worldToLocal(wpos(p.b.Head)).y-.20+.04*Math.sin(t*3+i),q=.012+.09*h,o=p.position;p.reach('Left',V(o.x+.26,y,Z-q),1,V(0,-1,-.4));p.reach('Right',V(o.x+.26,y,Z+q),1,V(0,-1,.4));p.look((z>0?.35:-.35),0);p.feel(t,{smile:clap,up:.4*clap,open:.35*clap*(.5+.5*Math.sin(t*5+i*2))})};
 // ask: he holds the fare out; free=1: hand on the heart and everybody claps
 function jundi(t,{ask=1,heart=0,clap=0}={}){make2();spk=[null,null,J];J.visible=true;J.at(50/30+.1*Math.sin(t*1.4));J.position.set(-.86,.775,.24);J.rotation.y=PI/2;J.lean(.05+.05*ask+.10*heart,0);J.look(0,.02+.16*heart);
  if(ask>.01)J.reach('Right',V(-.36,1.66+.012*Math.sin(t*4),.10),ask,V(0,-1,-.6));if(heart>.01)J.reach('Right',V(-.66,1.90,.13),heart,V(0,-1,-.9));J.feel(t,{talk:heart>.5?1-s3(.9,1,clap)*.6:ask*(Math.sin(t*1.1)>-.2?1:0),smile:.25+.7*heart,up:.35*ask*(1-heart)});J.reach('Left',V(-.72,1.92,.50),1,V(0,-1,.8));
  cashJ.visible=ask>.4;if(cashJ.visible)put(cashJ,J,'Right',[0,PI/2,.25]);
  cast.forEach((p,i)=>{if(i<2){p.visible=false;return}if(clap>.01){clapAt(p,i,t,clap);return}sitAt(p,i,t); p.look(i%2?-.25:.2,0)})}
 const paper=(t,k,to)=>{cloth.visible=k>.05&&k<to;if(cloth.visible){const M=new THREE.Matrix4(),e=new THREE.Euler(),q=new THREE.Quaternion(),o=V(1,1,1);for(let i=0;i<cloth.count;i++){const a=(i*.618)%1,b=(i*.367)%1,c=(i*.754)%1,s=((k*(.32+.2*c)+a*(k>1.2?1:0))%1.25);q.setFromEuler(e.set(t*4*(b-.4)+i,t*3+i,i));M.compose(V(-2.4+3.1*b+.04*Math.sin(t*3+i),2.5-s*1.6,-.86+1.72*c+.03*Math.sin(t*5+i)),q,o);cloth.setMatrixAt(i,M)}cloth.instanceMatrix.needsUpdate=true}};
 // the national team scores: the whole bus is on its feet
 function goal(t,k){make2();const up=s3(0,.35,k);cast.forEach((p,i)=>{if(i==1||i==0){p.visible=false;return}const[x,z]=cast.S[i];if(up<.05){sitAt(p,i,t);p.look(i%2?-.15:.1,.05);return}p.visible=true;p.at(50/30);const j=Math.abs(Math.sin(t*7.5+i*.9)),Z=Math.abs(z)>.5?Math.sign(z)*.56:z+.06;p.position.set(x+.16,lerp(.60,.785,up)+.075*j*up,Z);p.rotation.y=PI/2+.25*Math.sin(t*3+i*2);const w=.10*Math.sin(t*9+i);const y=lerp(1.4,2.27,up)+.05*j;p.reach('Left',V(x+.20+w*.4,y,Z-.20+w*.5),up,V(-.2,-1,-.6));p.reach('Right',V(x+.20-w*.4,y+.02,Z+.20+w*.5),up,V(-.2,-1,.6));p.scale.setScalar(.84);p.look(.2*Math.sin(t*4+i),-.14);p.feel(t,{open:.55+.45*Math.sin(t*6+i*1.7),smile:.7,up:1})});
  confetti.forEach((g,i)=>{const p=cast[[2,3,5,4][i]];g.visible=up>.5;if(!g.visible)return;const h=p.hand(i%2?'Left':'Right');g.position.copy(h).add(V(.02,.10,0));g.rotation.set(.25*Math.sin(t*6+i),PI/2+(i%2?PI:0),0);g.f.wave(t+i*.7)});
  paper(t,k,6)}
 const clean=()=>{for(const p of[A,Z,J,H,T,O,C,...(cast||[])])if(p)p.visible=false;for(const m of[cashA,cashB,cashJ,cloth,kaak,book,tray,sash,wind,fan,...confetti])if(m)m.visible=false};
 // life in the bus while we look at it
 const tick=(t,dt,o={})=>{bulbs.forEach((m,i)=>m.material.color.copy(m.userData.c).multiplyScalar(1.1+NIGHT.value*.9+1.5*Math.max(0,Math.sin(t*3.2-i*PI/2))**2));bun.forEach((m,i)=>{m.rotation.z=.16*Math.sin(t*5+i);m.rotation.x=.08*Math.sin(t*3.7+i*2)});beams.forEach((m,i)=>m.material.opacity=(1-NIGHT.value)*(o.beam??.15)*(.65+.35*noise(t*1.6+i*3,i)));for(const s of seat){const f=s.fine;f.feel(t,{side:.25*Math.sin(t*.31+s.h*9)});f.rotation.y=PI/2+.10*Math.sin(t*.8+s.h*20)+(o.turn||0)*(s.z>0?.3:-.18);f.position.y=-.42+.006*Math.sin(t*11+s.h*9);const near=o.clear&&s.x>o.clear[0]&&s.x<o.clear[1]&&Math.abs(s.z)<(o.clear[2]??2);f.visible=on&&!near&&s.q.p.visible}};
 // what the camera in the bus sees for each moment
 const VIEW={pay:{p:[1.35,1.86,.2],l:[-1,1.71,.2],f:52},jundi:{p:[1.42,1.84,.12],l:[-1,1.74,.06],f:54},goal:{p:[1.95,2.02,.2],l:[-1.6,1.62,.14],f:64},hajja:{p:[1.42,1.86,.14],l:[-1,1.62,.12],f:56},tawjihi:{p:[1.42,1.84,.12],l:[-1,1.70,.10],f:54},shabbak:{p:[1.35,1.88,.52],l:[-1,1.72,-.13],f:58},najah:{p:[1.5,1.95,.14],l:[-1,1.66,.14],f:58}};
 // screen places over the two speakers
 const mouths=(cam)=>spk.map(p=>{if(!p||!p.visible)return null;const v=wpos(p.b.Head).add(V(0,.33,0)).project(cam);return[v.x*.5+.5,.5-v.y*.5]});
 function play(G,dt,tall){const m=G.mo,t=G.t;clean();make2();const c=VIEW[m.k],sm=(a,b,x)=>s3(a,b,x),q=m.end?m.t-m.end:-1;
  tick(t,dt,{clear:m.k=='pay'||m.k=='shabbak'?[-1.35,1.3,2]:[-1.75,1.3,2],beam:.15});
  const drift=.05*Math.sin(t*.9),into=1-sm(0,.9,m.t),o={p:[c.p[0]+.35*into,c.p[1]+.02*Math.sin(t*1.7),c.p[2]+drift],l:[c.l[0],c.l[1],c.l[2]+drift*.4],f:c.f*(tall>.5?1:.86)+7*into};
  if(m.k=='pay'){let l=payLead(m.end||m.t);if(m.end&&m.side)l=m.side*Math.max(.9,Math.abs(l))*(1-sm(.5,1.2,q));if(m.end&&!m.side)l*=1-sm(0,.5,q);pay(t,l,m.end?m.side||0:0);if(m.end&&m.side){const n=m.side>0?cashA:cashB,k=sm(0,.42,q);n.position.lerp(V(1.02,1.62,.2),k);n.rotation.x+=k*2.4;n.visible=q<.44}}
  else if(m.k=='jundi'){const a=sm(.25,.8,m.t),f=m.end?sm(0,.4,q):0;jundi(t,{ask:a*(1-f),heart:m.free?f:0,clap:m.free?sm(.25,.7,q):0});if(m.free){const k=sm(0,.8,q);o.p[0]+=(tall>.5?.3:.1)*k;o.f+=(tall>.5?5:0)*k;o.l[1]-=.1*k;o.l[2]-=.02*k}}
  else if(m.k=='hajja'){hajja(t,m,G);const k=m.end&&m.side?sm(0,.7,q):0;o.f-=4*k;o.p[2]+=.02*Math.sin(t*9)*(1-(m.okS??1))}
  else if(m.k=='tawjihi'){tawjihi(t,m);if(m.free){const k=sm(0,.8,q);o.p[0]+=(tall>.5?.3:.1)*k;o.f+=(tall>.5?5:0)*k}}
  else if(m.k=='shabbak'){shabbak(t,m);o.p[2]-=.34*(1-tall);o.l[2]+=.12*(1-tall)}
  else if(m.k=='najah')najah(t,m.t);
  else{goal(t,m.t);if(tall<.5){o.p[0]=1.32+.3*into;o.f=60}o.p[1]+=.05*Math.abs(Math.sin(t*7.5))*sm(.1,.5,m.t);o.l[2]+=.03*Math.sin(t*9)}
  G.in=o}
 return{play,mouths,B,dress,seat,make:make2,show,clean,actor,note,pay,jundi,goal,flag,ft,bulbs,beams,bun,get on(){return on},
  tick}}
