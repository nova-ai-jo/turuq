// the end of the trip: the Zarqa bus station, set on one quiet piece of the street, where everybody gets off
import * as THREE from 'three';
import {V,Batch,canvas,std,clamp,lerp,s3} from './util.js';
import {NIGHT} from './night.js';
import {realPerson} from './models.js';
export const SPOT=247; // the metre of the street piece where the bus stands: no tree there, and the fruit and the coffee stand are already behind it
const PI=Math.PI,F='R,"Segoe UI",Tahoma';
const board=(w,h,txt,bg,fg,sub)=>{const t=canvas(w*128|0,h*128|0,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=H*.03;g.strokeRect(H*.06,H*.06,W-H*.12,H-H*.12);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.font=`700 ${H*(sub?.46:.56)|0}px ${F}`;g.fillText(txt,W/2,H*(sub?.40:.54),W*.92);if(sub){g.direction='ltr';g.font=`600 ${H*.20|0}px Arial`;g.fillText(sub,W/2,H*.79)}});
 const m=std({map:t,roughness:.5,emissive:'#fff',emissiveMap:t,emissiveIntensity:0});return new THREE.Mesh(new THREE.PlaneGeometry(w,h),m)};
export function makeStation(cfg){const G=new THREE.Group(),b=new Batch(),mt=new Batch(),lit=[];
 const sign=(m,x,y,z,ry)=>{m.position.set(x,y,z);m.rotation.y=ry;lit.push(m.material);G.add(m);return m};
 // the gate over the road, behind the bus
 const X=-8.4;for(const z of[-6.3,6.35]){b.box('#d9ccb0',X,3.1,z,.9,6.2,.62).box('#efe6d0',X,.35,z,1.1,.7,.82).box('#efe6d0',X,6.15,z,1.1,.22,.86);for(let i=0;i<6;i++)b.box('#b9a984',X,.95+i*.86,z,.93,.03,.65)}
 b.box('#1f6a42',X,7.15,.02,.5,1.9,13.6).box('#efe6d0',X,6.2,.02,.7,.14,13.9).box('#efe6d0',X,8.14,.02,.7,.14,13.9);
 sign(board(8.2,1.56,'مجمع سفريات الزرقاء','#1a5f3a','#fff','ZARQA BUS STATION'),X+.27,7.15,2.0,PI/2);
 // the platform: a long roof on posts, a board for every line, benches
 const x0=-6.5,x1=9.5,L=x1-x0,cx=(x0+x1)/2;for(let i=0;i<4;i++){const x=x0+.8+i*(L-1.6)/3;mt.cyl('#9aa0a4',x,1.85,9.35,.075,.075,3.4).rod('#9aa0a4',V(x,3.35,9.35),V(x,3.62,6.75),.05).rod('#9aa0a4',V(x,2.6,9.35),V(x,3.5,8.0),.035)}
 b.box('#1f6a42',cx,3.66,8.15,L,.10,3.1,.085).box('#f1ead8',cx,3.53,6.62,L+.04,.26,.06);for(let i=0;i<Math.round(L/.62);i++)if(i%2)b.box('#b8121d',x0+.31+i*.62,3.53,6.585,.62,.26,.02);
 [['عمّان','#17469e'],['الرصيفة','#b3541e'],['الهاشمية','#7a1a26'],['الضليل','#3b4148']].forEach(([t,c],i)=>{const x=x0+1.9+i*2.9;sign(board(1.5,.42,t,c,'#fff'),x,2.98,7.35,PI/2);mt.rod('#9aa0a4',V(x-.02,3.2,6.75),V(x-.02,3.5,6.75),.012).rod('#9aa0a4',V(x-.02,3.2,7.95),V(x-.02,3.5,7.95),.012);b.box(c,x-.03,2.98,7.35,.04,.46,1.54)});
 for(const x of[-3.4,2.0,6.6]){for(let i=0;i<4;i++)b.box('#8a5a30',x,.62,9.0+i*.105,1.9,.035,.085);for(const s of[-.8,.8])mt.box('#55595c',x+s,.38,9.16,.05,.46,.4)}
 // tubes of light under the roof, and strings of bulbs from the gate to the platform
 const tube=new THREE.MeshBasicMaterial({color:'#fff',toneMapped:false}),q=new Batch();for(let i=0;i<4;i++)q.box('#fff',x0+2.3+i*3.8,3.50,8.05,1.5,.05,.07);G.add(q.mesh({mat:tube,cast:false}));
 const COL=[[3.2,.55,.35],[3.2,2.3,.6],[.6,2.6,1.0],[.8,1.5,3.4]],dots=[];const string=(a,c,n,sag)=>{let p=a;for(let i=1;i<=n;i++){const u=i/n,e=a.clone().lerp(c,u);e.y-=sag*4*u*(1-u);b.rod('#1c1c1c',p,e,.008);p=e;if(i<n)dots.push([e.clone().add(V(0,-.05,0)),i%4])}};
 string(V(X+.3,6.1,-5.6),V(1.5,3.62,6.62),cfg.lite?16:22,.7);string(V(X+.3,6.1,1.4),V(5.4,3.62,6.62),cfg.lite?16:22,.9);string(V(X+.3,6.1,-5.6),V(9.5,5.6,-6.2),cfg.lite?14:20,.8);b.cyl('#6b6f73',9.5,2.9,-6.2,.06,.08,5.6);
 const bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.055,7,5),new THREE.MeshBasicMaterial({toneMapped:false}),dots.length),M=new THREE.Matrix4(),C=new THREE.Color();dots.forEach(([p,k],i)=>{bulbs.setMatrixAt(i,M.makeTranslation(p.x,p.y,p.z));bulbs.setColorAt(i,C.setRGB(...COL[k].map(v=>v*.55)))});bulbs.frustumCulled=false;G.add(bulbs);
 G.add(b.mesh({r:.8}),mt.mesh({r:.4,m:.6}));
 const pool=new THREE.Mesh(new THREE.PlaneGeometry(L+3,6.2).rotateX(-PI/2),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-4,fog:false,color:new THREE.Color(.30,.27,.20),map:canvas(128,64,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=Math.min(1,Math.min(x,w-1-x)/26)*Math.min(1,Math.min(y,h-1-y)/18);im.data.set([255,255,255,255*a*a*(3-2*a)],(y*w+x)*4)}g.putImageData(im,0,0)})}));pool.position.set(cx,.164,8.4);G.add(pool);
 // the soldier's mother waits for him; she is only here when he rode with us
 let mom=null,son=null,home0=false;const people=()=>{if(mom)return;mom=realPerson('hajja');son=realPerson('jundi');mom.visible=son.visible=false;G.add(mom,son)};
 G.visible=false;
 // both joints of an arm, so a hand really lands on a place in the street
 const Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),wp=(o)=>o.getWorldPosition(V()),aim=(b,c,to)=>{const a=wp(b),d=wp(c).sub(a).normalize(),e=to.clone().sub(a).normalize();b.parent.getWorldQuaternion(Q1);Q2.setFromUnitVectors(d,e);b.quaternion.premultiply(Q1.clone().invert().multiply(Q2).multiply(Q1));b.updateMatrixWorld(true)};
 const bone=(p,n)=>{p.bk??={};if(!p.bk[n])p.traverse(o=>{if(o.name.replace('mixamorig','').replace(':','')==n)p.bk[n]??=o});return p.bk[n]};
 const reach=(p,side,T,k,out)=>{if(k<=.001)return;const A=bone(p,side+'Arm'),E=bone(p,side+'ForeArm'),H=bone(p,side+'Hand');p.updateMatrixWorld(true);const S=wp(A),h0=wp(H);T=h0.clone().lerp(T,k);const a=S.distanceTo(wp(E)),b=wp(E).distanceTo(h0),D=T.clone().sub(S),d=Math.min(D.length(),(a+b)*.995),n=D.normalize(),pole=out?out.normalize():V(0,-1,0),q=pole.addScaledVector(n,-pole.dot(n)).normalize(),ca=clamp((a*a+d*d-b*b)/(2*a*d),-1,1),el=S.clone().addScaledVector(n,a*ca).addScaledVector(q,a*Math.sqrt(1-ca*ca));aim(A,E,el);aim(E,H,S.clone().addScaledVector(n,d))};
 // t: seconds since the bus drove in; home: the soldier was on this trip
 const was=new Map(); // the bones we bent by hand in the last picture: they go back before the clip plays on, or the bend would add up
 const tick=(G0,t,home)=>{const n=NIGHT.value;tube.color.setScalar(lerp(1.1,3.4,n));pool.visible=n>0;for(const m of lit)m.emissiveIntensity=.85*n;
  if(!mom)return;home0=home;mom.visible=son.visible=home;for(const[b,q]of was)b.quaternion.copy(q);was.clear();if(!home)return;const DX=1.13,go=t-3.5,u=clamp(go/2.6),hug=s3(2.35,3.1,go);
  // he steps down and walks to her, she comes two steps to meet him
  const a=-.6,F=V(Math.sin(a),0,Math.cos(a)),R=V(Math.cos(a),0,-Math.sin(a)),br=hug*Math.sin(t*1.5),sx=lerp(DX,4.9,s3(.16,1,u)),sz=lerp(4.6,6.2,s3(0,.62,u));son.visible=go>0;son.position.set(sx,lerp(.62,.155,s3(.05,.26,u)),sz);son.rotation.y=lerp(lerp(0,1.0,s3(.2,.5,u)),a,s3(.72,1,u))+.018*br;son.at(u<1&&go>0?130/30+(go*1.15)%1:50/30);
  // her place: chest to chest with him, a little to the side, so her head is on his shoulder
  const E=V(4.9,.155,6.2).addScaledVector(F,.33+.006*br).addScaledVector(R,.10),k=s3(.7,2.6,go);mom.position.set(lerp(5.3,E.x,k),.155,lerp(8.5,E.z,k));mom.rotation.y=lerp(PI+.32,a+PI,s3(.7,1,k))+.018*br;mom.at(go>.7&&go<2.6?130/30+(go*.95)%1:50/30);mom.feel(t,{smile:s3(0,1,go),talk:go>1.2&&go<3.0?.7:0});son.feel(t,{smile:s3(.5,1.5,go)});if(hug>0){// arms round each other: his over her shoulders, hers under his arms
   G.updateMatrixWorld(true);for(const p of[son,mom])for(const k of['Head','LeftArm','LeftForeArm','RightArm','RightForeArm'])was.set(bone(p,k),bone(p,k).quaternion.clone());const n=wp(bone(son,'Neck')),m=wp(bone(mom,'Neck')),turn=(p,ax,v)=>{const h=bone(p,'Head');h.parent.getWorldQuaternion(Q1);Q2.setFromAxisAngle(ax,v*hug);h.quaternion.premultiply(Q1.clone().invert().multiply(Q2).multiply(Q1))};turn(mom,F,.30);turn(son,F,.16);turn(son,R,.22);
   for(const[p,o,N,back,y]of[[son,mom,m,.15,-.20],[mom,son,n,-.17,-.34]])for(const sd of['Left','Right']){const g=Math.sign(wp(bone(p,sd+'Arm')).sub(p.getWorldPosition(V())).dot(R));reach(p,sd,V(N.x,N.y+y-(g>0?.07:0),N.z).addScaledVector(F,back).addScaledVector(R,g*.09),hug,R.clone().multiplyScalar(g).add(V(0,-.55,0)))}}};
 const mouth=()=>home0?mom.getWorldPosition(V()).add(V(0,1.75,0)):null;
 return{G,people,mouth,reach,who:()=>[mom,son],tick,dots:dots.map(([p,k])=>[p,COL[k]])}}
