// things the player buys for his own bus: words on the back, colours, lights, a flag, a sofa on the roof
import * as THREE from 'three';
import {V,Batch,canvas,std,cfg} from './util.js';
import {flag,flagTex} from './inside.js';
// price in piasters; b: the words on the back, c: colours, l: lights, h: the horn, r: the roof
export const ITEMS=[['b','العبارة',[['b0','عين الحسود فيها عود',0],['b1','مستعجل؟ كان طلعت مبارح',500],['b2','هدّي، ورانا ولاد',500],['b3','محبوب أمي',500],['b4','القناعة كنز لا يفنى',500],['b5','لا تزمّر، شايفك',750],['b6','أردني وأفتخر',750]]],
 ['c','اللون',[['c0','أزرق وأحمر',0,'#1d4f9c','#c5202a'],['c1','عنّابي وذهبي',1000,'#6d1628','#d9a12c'],['c2','فيروزي وبرتقالي',1000,'#0c7480','#ec7a1c'],['c3','أسود وذهبي',1500,'#17191e','#d0a136'],['c4','بنفسجي وفضّي',1500,'#4a2a78','#b9bfc6']]],
 ['l','اللمبات',[['l0','بدون',0],['l1','حبل لمبات',1000],['l2','نيون تحت الباص',1500],['l3','الثنتين سوا',2500]]],
 ['h','الزمّور',[['h0','عادي',0],['h1','زمّور الفرح',750],['h2','زمّور شاحنة',750],['h3','زمّور بلحن',1000]]],
 ['r','السطح',[['r0','بدون',0],['r1','علم الأردن',750],['r2','كنباية عالسطح',1250],['r3','العلم والكنباية',2000]]]];
export const item=(id)=>ITEMS.flatMap(e=>e[2]).find(e=>e[0]==id);
export function makeExtras(bus){const B=new THREE.Group();bus.body.add(B);const L=new THREE.Group(),N=new THREE.Group(),F=new THREE.Group(),K=new THREE.Group();B.add(L,F,K);bus.root.add(N);
 // small bulbs hang along the gutters and round the back
 const col=['#ff3b30','#ffd23c','#35d06a','#4aa3ff'],bulbs=[],P=[];for(const s of[-1,1])for(let i=0;i<34;i++)P.push(V(-3.2+i*.18,2.40-.03*Math.abs(Math.sin(i*.78)),s*1.015));for(let i=0;i<13;i++)P.push(V(-3.475,2.53-.035*Math.abs(Math.sin(i*.78)),-.84+i*.14));for(const s of[-1,1])for(let i=0;i<9;i++)P.push(V(-3.53,2.36-i*.165,s*.93));
 col.forEach((c,k)=>{const q=new Batch();for(let i=k;i<P.length;i+=4)q.sph('#fff',P[i].x,P[i].y,P[i].z,.026,.032,.026);const m=q.mesh({mat:new THREE.MeshBasicMaterial({toneMapped:false}),cast:false});m.userData.c=new THREE.Color(c);bulbs.push(m);L.add(m)});
 // a blue glow on the road and two tubes under the skirts
 const gt=canvas(128,64,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=Math.max(0,Math.abs(x-w/2+.5)/(w/2)-.55)/.45,b=Math.max(0,Math.abs(y-h/2+.5)/(h/2)-.42)/.58,d=Math.max(0,1-Math.hypot(a,b));im.data.set([255,255,255,255*d*d],(y*w+x)*4)}g.putImageData(im,0,0)},{linear:true});
 const glow=new THREE.Mesh(new THREE.PlaneGeometry(9.6,4.3).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:gt,color:new THREE.Color(.10,.55,1.9),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,toneMapped:false}));glow.position.y=.03;glow.renderOrder=2;N.add(glow);
 {const q=new Batch();for(const s of[-1,1])q.rod('#fff',V(-1.15,.37,s*.96),V(1.8,.37,s*.96),.018);q.rod('#fff',V(-3.5,.40,-.8),V(-3.5,.40,.8),.018);N.add(q.mesh({mat:new THREE.MeshBasicMaterial({color:new THREE.Color(.3,1.2,3.2),toneMapped:false}),cast:false}))}
 // the flag on its pole behind the driver's side
 const fl=flag(1.5,.75,flagTex());{const q=new Batch();q.cyl('#d9dbdd',0,.75,0,.018,.018,1.5).sph('#d9a12c',0,1.52,0,.035,.035,.035);F.add(q.mesh({r:.4,m:.5}));fl.position.y=1.1;fl.rotation.y=Math.PI;F.add(fl);F.position.set(-.75,2.64,-.72)}
 // somebody is moving house: a sofa, two cushions and a rope
 {const q=new Batch(),R=(c,x,y,z,w,h,d,r=.05)=>{const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);q.add(new THREE.ExtrudeGeometry(s,{depth:d-.04,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:4}).translate(0,0,-(d-.04)/2),c,x,y,z)};
  R('#7b2136',0,.22,0,.72,.24,1.72);R('#7b2136',.29,.50,0,.20,.62,1.72,.08);for(const s of[-1,1])R('#6a1a2d',0,.36,s*.84,.74,.40,.17,.07);for(const s of[-1,1])R('#98304a',-.06,.38,s*.38,.56,.13,.72);
  for(const s of[-1,1])R('#d9a12c',.12,.58,s*.52,.12,.32,.34,.05);for(const x of[-.28,.28])for(const s of[-1,1])q.cyl('#3a2414',x,.05,s*.72,.03,.022,.10);
  for(const z of[-.32,.36]){q.rod('#d8c79a',V(-.44,0,z),V(-.38,.36,z),.012).rod('#d8c79a',V(-.38,.36,z),V(.14,.47,z),.012).rod('#d8c79a',V(.14,.47,z),V(.24,.84,z),.012).rod('#d8c79a',V(.24,.84,z),V(.43,.80,z),.012).rod('#d8c79a',V(.43,.80,z),V(.46,0,z),.012)}
  const m=q.mesh({r:.85});K.add(m);K.position.set(.45,2.66,0)}
 let on='';const wear=(o)=>{L.visible=o.l=='l1'||o.l=='l3';N.visible=o.l=='l2'||o.l=='l3';F.visible=o.r=='r1'||o.r=='r3';K.visible=o.r=='r2'||o.r=='r3';const c=item(o.c)||item('c0'),k=o.b+c[0];if(k!=on){bus.repaint({a:c[3],b:c[4],back:(item(o.b)||item('b0'))[1]},!on||on.slice(-2)!=c[0]);on=k}};
 wear.now='';L.visible=N.visible=F.visible=K.visible=false;on='b0c0';
 return{wear,tick(t,v){if(L.visible)bulbs.forEach((m,i)=>m.material.color.copy(m.userData.c).multiplyScalar(.9+2.1*Math.max(0,Math.sin(t*4-i*Math.PI/2))**2));if(N.visible)glow.material.opacity=.75+.12*Math.sin(t*3);if(F.visible)fl.wave(t*(.7+v*.035),.7+Math.min(.6,v*.04))}}}
