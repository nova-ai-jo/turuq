import * as THREE from 'three';
import {noise,V,Batch,canvas,std,rng,clamp,lerp,s3,merge,paint,speckle} from './util.js';
const FONT='"Segoe UI","Tahoma","Arial"';
export function wheel(r,w,rim='#b9bcc0'){const b=new Batch(),X=Math.PI/2;
 const pr=[[r*.6,-w/2],[r*.93,-w/2],[r,-w*.36],[r,w*.36],[r*.93,w/2],[r*.6,w/2]].map(p=>new THREE.Vector2(...p));b.add(new THREE.LatheGeometry(pr,36),'#141414',0,0,0,X);
 const rm=[[.001,w*.3],[r*.2,w*.32],[r*.24,w*.2],[r*.42,w*.12],[r*.5,w*.3],[r*.62,w*.46],[r*.62,-w*.46],[.001,-w*.3]].reverse().map(p=>new THREE.Vector2(...p));b.add(new THREE.LatheGeometry(rm,30),rim,0,0,0,X);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;b.cyl('#1c1c1c',Math.cos(a)*r*.42,Math.sin(a)*r*.42,w*.13,r*.055,r*.055,.02,X);b.cyl('#777',Math.cos(a+.4)*r*.2,Math.sin(a+.4)*r*.2,w*.31,r*.03,r*.03,.03,X)}
 return b.mesh({r:.6,m:.1})}
// ---------- Coaster ----------
const L=7,W=2.08,Y0=.36,Y1=2.64,HH=Y1-Y0;
const PX=360;
// the paint of the bus being built, and how sharp its painted sides are
const OURS={a:'#1d4f9c',b:'#c5202a',top:'سيري وعين الله ترعاكِ',back:'عين الحسود فيها عود',front:'يا رضا الله ورضا الوالدين',base:'#e4dfd0',q:1},THEIRS={a:'#1c7048',b:'#d98a1c',top:'توكّلنا على الله',back:'بدري عليك',front:'الصبر مفتاح الفرج',base:'#e6e3d4',q:.45};let P0=OURS;
const art=(w,h,fn)=>canvas(w*P0.q|0,h*P0.q|0,(g)=>{g.scale(P0.q,P0.q);fn(g,w,h)});
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
const WIN=[[-3.2,.95],[-2.18,.95],[-1.16,.9],[-.2,.84]]; // x start, width : right side behind the door
export const DOOR=[.74,1.52];
function shell(inset=0){const sz=[L,HH,W],g=new THREE.BoxGeometry(2,2,2,56,34,26),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,R=.23;
 const remap=(s,h)=>{const a=Math.abs(s),k=.42,f=1-R/h;const q=a<1-k?a/(1-k)*f:f+(1-f)*(a-(1-k))/k;return Math.sign(s)*q*h};
 for(let i=0;i<p.count;i++){const face=['x','x','y','y','z','z'][n.getX(i)>.5?0:n.getX(i)<-.5?1:n.getY(i)>.5?2:n.getY(i)<-.5?3:n.getZ(i)>.5?4:5];const q=V(remap(p.getX(i),L/2),remap(p.getY(i),HH/2),remap(p.getZ(i),W/2));
  const c=V(clamp(q.x,-L/2+R,L/2-R),clamp(q.y,-HH/2+R,HH/2-R),clamp(q.z,-W/2+R,W/2-R)),d=q.clone().sub(c).normalize();q.copy(c).addScaledVector(d,R-inset);
  const y=q.y+(Y0+Y1)/2;const fr=s3(1.9,3.5,q.x),up=Math.max(0,y-1.3);let nx=d.x,ny=d.y,nz=d.z;q.x-=fr*up*up*.2+fr*up*.05;if(d.x>.3)ny+=d.x*.3*Math.min(1,up);q.x-=s3(-2.6,-3.5,q.x)*-up*.06;
  q.x+=fr*.05*(1-(q.z/(W/2))**2);q.z*=1-.05*up; if(Math.abs(nz)>.3)ny+=.05;
  p.setXYZ(i,q.x,y,q.z);const m=V(nx,ny,nz).normalize();const F=n.getX(i)>.5?0:n.getX(i)<-.5?1:n.getZ(i)>.5?4:n.getZ(i)<-.5?5:2;const v=(y-Y0)/HH;
  if(F==0)uv.setXY(i,.5-q.z/W,v);else if(F==1)uv.setXY(i,.5+q.z/W,v);else if(F==4)uv.setXY(i,(q.x+L/2)/L,v);else if(F==5)uv.setXY(i,1-(q.x+L/2)/L,v);else uv.setXY(i,(q.x+L/2)/L,.5+q.z/W);n.setXYZ(i,m.x,m.y,m.z)}
 return g}
const yv=(y)=>(Y1-y)*PX;
function dirt(g,w,h,r,amt=1){let k=g.createLinearGradient(0,h*.55,0,h);k.addColorStop(0,'rgba(120,98,70,0)');k.addColorStop(1,`rgba(96,78,56,${.62*amt})`);g.fillStyle=k;g.fillRect(0,0,w,h);speckle(g,w,h,5000,r,['#5a4632','#7a6248','#fff'],.16);for(let i=0;i<60;i++){g.globalAlpha=.05+.08*r();g.fillStyle='#5b4a38';const x=r()*w;g.fillRect(x,h*r()*.7,1+r()*3,60+r()*200)}g.globalAlpha=1}
function win(g,x,y,w,h){g.fillStyle='#17181a';rr(g,x-9,y-9,w+18,h+18,26);g.fill();g.strokeStyle='#8b8d8f';g.lineWidth=2;g.stroke();g.save();g.globalCompositeOperation='destination-out';g.fillStyle='#000';rr(g,x,y,w,h,18);g.fill();g.restore()}
function side(right){return art(L*PX,HH*PX|0,(g,w,h)=>{const r=rng(right?5:6),X=x=>right?(x+L/2)*PX:(L/2-x)*PX,rect=(x0,x1)=>right?[X(x0),(x1-x0)*PX]:[X(x1),(x1-x0)*PX];
 g.fillStyle=P0.base;g.fillRect(0,0,w,h);
 // livery: blue belt + red swoosh
 g.fillStyle=P0.a;g.fillRect(0,yv(1.2),w,.17*PX);g.fillStyle=P0.b;g.fillRect(0,yv(1.0),w,.055*PX);
 g.save();if(!right){g.translate(w,0);g.scale(-1,1)}g.fillStyle=P0.a;g.beginPath();g.moveTo(0,yv(1.1));g.bezierCurveTo(w*.12,yv(1.1),w*.16,yv(.75),w*.2,yv(.36));g.lineTo(0,yv(.36));g.fill();g.fillStyle=P0.b;g.beginPath();g.moveTo(w*.13,yv(1.03));g.bezierCurveTo(w*.19,yv(.95),w*.21,yv(.7),w*.235,yv(.36));g.lineTo(w*.212,yv(.36));g.bezierCurveTo(w*.19,yv(.7),w*.17,yv(.95),w*.1,yv(1.03));g.fill();g.restore();
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.font=`bold 50px ${FONT}`;g.fillText('عمّان  -  الزرقاء',X(-1.0),yv(1.112));g.fillText('الزرقاء  -  عمّان',X(right?2.75:1.6),yv(1.112));
 g.fillStyle=P0.a;g.font=`bold 66px ${FONT}`;g.fillText('السلام عليكم',X(right?-.35:.2),yv(.76));
 // panel lines
 g.strokeStyle='rgba(40,40,40,.45)';g.lineWidth=2.5;for(const x of[-3.0,-2.1,-1.1,-.15,1.62,2.9]){g.beginPath();g.moveTo(X(x),yv(1.24));g.lineTo(X(x),h);g.stroke()}g.beginPath();g.moveTo(0,yv(2.36));g.lineTo(w,yv(2.36));g.moveTo(0,yv(.5));g.lineTo(w,yv(.5));g.stroke();
 g.fillStyle='#d8842a';for(const x of[-2.9,-.4,2.95]){const[a]=rect(x,x+.1);g.fillRect(a,yv(.98),32,13)}
 dirt(g,w,h,r);
 // scratches and a primer patch: every coaster has one
 g.fillStyle='rgba(120,122,125,.75)';g.beginPath();g.ellipse(X(-2.75),yv(.62),50,30,.3,0,7);g.fill();g.strokeStyle='rgba(90,60,40,.6)';for(let i=0;i<16;i++){g.lineWidth=1+r();const x=X(-1.5+r()*2),y=yv(.5+r()*.25);g.beginPath();g.moveTo(x,y);g.lineTo(x+60+r()*160,y-8+r()*16);g.stroke()}
 const wins=right?[...WIN]:[...WIN,[.72,.9],[1.7,.2]];for(const[x,ww]of wins){const[a,b]=rect(x,x+ww);win(g,a,yv(2.2),b,.86*PX);if(ww>.5){g.fillStyle='#1a1b1d';g.fillRect(a+b/2-6,yv(2.2),12,.86*PX)}}
 {const[a,b]=rect(right?1.72:2.0,2.72);win(g,a,yv(2.18),b,.9*PX)}
 if(right){const[a,b]=rect(...DOOR);g.fillStyle='#26282b';rr(g,a-12,yv(2.32),b+24,HH*PX,16);g.fill();g.save();g.globalCompositeOperation='destination-out';rr(g,a,yv(2.28),b,(2.28-.4)*PX,10);g.fill();g.restore()}
 for(const x of[2.35,-1.7]){g.strokeStyle='#33302b';g.lineWidth=12;g.beginPath();g.arc(X(x),yv(.42),.485*PX,0,7);g.stroke();g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(X(x),yv(.42),.475*PX,0,7);g.fill();g.restore()}
})}
const front=()=>art(W*500,HH*500|0,(g,w,h)=>{const r=rng(9),Y=y=>(Y1-y)*500;g.fillStyle=P0.base;g.fillRect(0,0,w,h);g.fillStyle=P0.a;g.fillRect(0,Y(1.2),w,.17*500);g.fillStyle=P0.b;g.fillRect(0,Y(1.0),w,.05*500);
 g.textAlign='center';g.textBaseline='middle';g.direction='rtl';
 g.fillStyle=P0.a;g.fillRect(w*.12,Y(2.545),w*.76,.2*500);g.fillStyle='#ffe14a';g.font=`bold 74px ${FONT}`;g.fillText(P0.front,w/2,Y(2.45),w*.7);
 // grille
 g.fillStyle='#17181a';rr(g,w*.28,Y(.93),w*.44,.2*500,12);g.fill();g.fillStyle='#8f9296';for(let i=0;i<5;i++)g.fillRect(w*.29,Y(.905)+i*19,w*.42,6);g.fillStyle='#d9dbdd';g.font=`bold 44px ${FONT}`;g.direction='ltr';g.fillText('',w*.5,Y(1.12));
 for(const s of[0,1]){const x=s?w*.755:w*.055,ww=w*.19;g.fillStyle='#222';rr(g,x-8,Y(.95),ww+16,.25*500,20);g.fill();const k=g.createRadialGradient(x+ww/2,Y(.82),5,x+ww/2,Y(.82),ww*.6);k.addColorStop(0,'#fffdf0');k.addColorStop(.35,'#dfe5ea');k.addColorStop(.7,'#8d979f');k.addColorStop(1,'#dfe3e6');g.fillStyle=k;rr(g,x,Y(.935),ww,.22*500,16);g.fill();g.strokeStyle='rgba(255,255,255,.35)';for(let i=0;i<9;i++){g.beginPath();g.moveTo(x+i*ww/9,Y(.935));g.lineTo(x+i*ww/9,Y(.72));g.stroke()}g.fillStyle='#e0872b';rr(g,s?x+ww-34:x,Y(.935),34,.22*500,10);g.fill()}
 dirt(g,w,h,r,.8);
 g.fillStyle='#141517';rr(g,w*.055,Y(2.3),w*.89,1.02*500,50);g.fill();g.globalCompositeOperation='destination-out';rr(g,w*.075,Y(2.275),w*.85,.97*500,40);g.fill();g.globalCompositeOperation='source-over'});
const rear=()=>art(W*500,HH*500|0,(g,w,h)=>{const r=rng(12),Y=y=>(Y1-y)*500;g.fillStyle=P0.base;g.fillRect(0,0,w,h);g.fillStyle=P0.a;g.fillRect(0,Y(1.32),w,.42*500);g.fillStyle=P0.b;g.fillRect(0,Y(.89),w,.05*500);
 g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillStyle='#ffe14a';g.font=`bold 118px ${FONT}`;g.fillText(P0.back,w/2,Y(1.12),w*.8);
 g.fillStyle=P0.b;g.font=`bold 84px ${FONT}`;g.fillText(P0.top,w/2,Y(2.42));
 for(const s of[0,1]){const x=s?w*.88:w*.04;g.fillStyle='#a3151b';rr(g,x,Y(.82),w*.08,.2*500,8);g.fill();g.fillStyle='#e08a2c';g.fillRect(x+5,Y(.6),w*.08-10,34);g.fillStyle='#e8e8e8';g.fillRect(x+5,Y(.53),w*.08-10,26)}
 g.fillStyle='#f6f6f0';g.fillRect(w*.38,Y(.76),w*.24,.13*500);g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(w*.38,Y(.76),w*.24,.13*500);g.fillStyle='#111';g.direction='ltr';g.font=`bold 50px ${FONT}`;g.fillText('00-00000',w*.5,Y(.692));
 g.direction='rtl';g.fillStyle='#ffd31f';rr(g,w*.15,Y(.8),w*.2,.2*500,8);g.fill();g.fillStyle='#111';g.font=`bold 34px ${FONT}`;g.fillText('كيف سواقتي؟',w*.25,Y(.75));g.fillText('ما دخلك!',w*.25,Y(.66));
 g.strokeStyle='rgba(40,40,40,.5)';g.lineWidth=3;g.strokeRect(w*.13,Y(2.32),w*.74,1.85*500);dirt(g,w,h,r,1.35);
 for(let i=0;i<34;i++){const x=w*(.16+.68*r()),y=Y(1.4+r()*.03),l=60+r()*230,k=g.createLinearGradient(0,y,0,y+l);k.addColorStop(0,'rgba(74,58,42,.42)');k.addColorStop(1,'rgba(74,58,42,0)');g.fillStyle=k;g.fillRect(x,y,2+r()*7,l)}
 g.strokeStyle='rgba(98,92,84,.55)';for(let i=0;i<22;i++){g.lineWidth=.8+r()*1.4;const x=w*(.05+.8*r()),y=Y(.62+r()*.75);g.beginPath();g.moveTo(x,y);g.lineTo(x+20+r()*130,y+(r()-.5)*26);g.stroke()}
 for(const[x,y]of[[.13,.9],[.87,.88],[.13,1.6],[.87,2.1]])for(let i=0;i<26;i++){g.globalAlpha=.25+.4*r();g.fillStyle=r()<.5?'#8a4a22':'#5e3218';g.beginPath();g.ellipse(w*x+(r()-.5)*22,Y(y)+(r()-.5)*70,2+r()*5,2+r()*9,0,0,7);g.fill()}g.globalAlpha=1;
 win(g,w*.17,Y(2.22),w*.66,.78*500)});
const glassTex=(kind)=>canvas(700,228,(g,w,h)=>{const k=w/L,Y=y=>(Y1-y)/HH*h;g.clearRect(0,0,w,h);g.fillStyle='#fff';const R=(x0,x1,a,b)=>{const p=kind=='r'?(x0+L/2)*k:(L/2-x1)*k;g.fillRect(p,Y(a),(x1-x0)*k,Y(b)-Y(a))};
 if(kind=='f'){g.fillRect(0,Y(2.32),w,Y(1.26)-Y(2.32))}else if(kind=='b'){g.fillRect(w*.15,Y(2.25),w*.7,Y(1.4)-Y(2.25))}else{const ws=kind=='r'?WIN:[...WIN,[.72,.9],[1.7,.2]];ws.forEach(([x,a],i)=>{R(x,x+a*((i==1||i==3)?.5:1),2.2,1.33)});if(kind=='r')R(1.72,2.72,2.2,1.26);else R(2.35,2.72,2.2,1.26)}});
export function person(i,tone){const r=rng(i*77+3),b=new Batch(),sk=['#b98560','#a87450','#c79a74','#9b6a48'][r()*4|0],sh=['#7b2f35','#2f4a6d','#c9c2b0','#3f5b44','#26272c','#8a6d3b','#d8d8da','#4d4560'][i%8],hj=i%4==1;
 b.sph(sh,0,.3,0,.12,.3,.2).sph(sh,0,.46,.2,.075,.09,.075).sph(sh,0,.46,-.2,.075,.09,.075).sph(sh,.1,.24,.22,.12,.06,.055,0,0,-.5).sph(sh,.1,.24,-.22,.12,.06,.055,0,0,-.5).cyl(sk,0,.6,0,.05,.055,.12).sph(sk,.012,.74,0,.098,.118,.082).sph(sk,.112,.73,0,.018,.02,.012);
 for(const s of[-1,1])b.sph('#f4f0ea',.092,.757,s*.032,.012,.012,.015).sph('#140c08',.102,.757,s*.032,.006,.007,.007).sph('#1a120d',.095,.785,s*.034,.01,.005,.02);
 b.sph('#3a1010',.1,.685,0,.012,.008+.014*(i%3==0),.022);
 if(hj)b.sph(['#d9d2c5','#5b6d8c','#1d1d22'][i%3],-.018,.755,0,.115,.133,.101).sph(['#d9d2c5','#5b6d8c','#1d1d22'][i%3],-.02,.6,0,.12,.11,.13);else{b.sph(i%5==3?'#8d8a86':'#17110d',-.02,.79,0,.1,.096,.088);if(i%2==0)b.sph('#17110d',.1,.705,0,.014,.009,.032)}
 return b.mesh({r:.75})}
export function makeBus(other=false){P0=other?THEIRS:OURS;const root=new THREE.Group(),body=new THREE.Group();root.add(body);
 const tin=canvas(256,256,(g)=>{const im=g.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const e=clamp(Math.min(x,255-x,y,255-y)/30),v=128+(noise(x*.028,y*.03)-.5)*150*e+(noise(x*.11+5,y*.1)-.5)*26*e;im.data.set([v,v,v,255],(y*256+x)*4)}g.putImageData(im,0,0)},{linear:true});
 const pm=(map,o={})=>std({map,bumpMap:tin,bumpScale:other?0:2.2,roughness:.27,metalness:.16,alphaTest:.5,side:2,envMapIntensity:1,...o});
 const roof=canvas(700,208,(g,w,h)=>{g.fillStyle='#e9e6dc';g.fillRect(0,0,w,h);speckle(g,w,h,4000,rng(3),['#8a7355','#5d4c38'],.25);g.strokeStyle='rgba(0,0,0,.18)';for(let i=1;i<9;i++){g.beginPath();g.moveTo(i*w/9,0);g.lineTo(i*w/9,h);g.stroke()}});
 // the floor plate is open where the wheels are
 const under=pm(roof);under.onBeforeCompile=q=>{q.vertexShader='varying vec3 vP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');q.fragmentShader='varying vec3 vP;\n'+q.fragmentShader.replace('#include <map_fragment>','if(abs(vP.z)>.55&&min(abs(vP.x-2.35),abs(vP.x+1.7))<.48)discard;\n#include <map_fragment>')};under.customProgramCacheKey=()=>'under';
 const skin=[pm(front()),pm(rear()),pm(roof),under,pm(side(true)),pm(side(false))],m=new THREE.Mesh(shell(),skin);m.castShadow=m.receiveShadow=true;body.add(m);
 const gm=(k)=>std({map:glassTex(k),color:'#5a6a6c',transparent:true,opacity:k=='f'?.2:k=='b'?.3:.34,envMapIntensity:k=='b'?1.7:1,roughness:.04,metalness:.5,depthWrite:false,alphaTest:.01}),none=new THREE.MeshBasicMaterial({visible:false});
 const gl=new THREE.Mesh(shell(.012),[gm('f'),gm('b'),none,none,gm('r'),gm('l')]);gl.renderOrder=5;body.add(gl);
 const b=new Batch(),c=new Batch();
 // floor, wells, seats
 b.box('#4a4844',0,.74,0,6.7,.06,1.92).box('#35332f',1.13,.44,.72,.8,.05,.55).box('#2b2a28',1.13,.6,.45,.8,.3,.04).box('#8d8a80',1.13,.47,.985,.78,.03,.05);
 for(const x of[2.35,-1.7])for(const s of[-1,1])b.box('#121212',x,.66,s*.6,1.06,.56,.26);
 b.box('#1a1a1a',0,.42,0,6.6,.12,1.3);
 const pas=[];let id=0;const pad=(w,h,d,r)=>{const s=new THREE.Shape(),a=w/2-.018,c=h/2-.018;s.moveTo(-a+r,-c);s.lineTo(a-r,-c);s.quadraticCurveTo(a,-c,a,-c+r);s.lineTo(a,c-r);s.quadraticCurveTo(a,c,a-r,c);s.lineTo(-a+r,c);s.quadraticCurveTo(-a,c,-a,c-r);s.lineTo(-a,-c+r);s.quadraticCurveTo(-a,-c,-a+r,-c);return new THREE.ExtrudeGeometry(s,{depth:d-.036,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2,curveSegments:4}).translate(0,0,-(d-.036)/2)},H=Math.PI/2;const seat=(x,z)=>{b.add(pad(.42,.44,.12,.06),'#4a2430',x,1.0,z,-H,0,H).add(pad(.42,.66,.1,.1),'#5a2a38',x-.2,1.32,z,0,H,.12);b.add(pad(.35,.24,.108,.08),'#b9a98a',x-.224,1.52,z,0,H,.12);for(const s of[-.09,0,.09])b.box('#7c2b36',x-.281,1.52,z+s,.006,.2,.022,0,0,.12);b.rod('#2a2b2d',V(x-.1,.76,z-.15),V(x-.1,.96,z-.15),.014).rod('#2a2b2d',V(x-.1,.76,z+.15),V(x-.1,.96,z+.15),.014)};
 for(let i=0;i<6;i++){const x=-2.95+i*.72;for(const z of[-.72,-.27,.72]){if(z>0&&x>.3)continue;seat(x,z);if(h(i,z)>.12){const p=person(id++);p.position.set(x-.02,1.02,z);body.add(p);pas.push({p,k:.7+.6*h(i+3,z)})}}}
 function h(a,z){const s=Math.sin(a*12.9+z*78.2)*43758.5;return s-Math.floor(s)}
 for(let i=0;i<4;i++){const p=person(id++);p.scale.setScalar(1);p.position.set(-1.9+i*.72,1.28,.24+.06*(i%2));body.add(p);pas.push({p,k:1.4})} // standing in the aisle
 const drv=person(24);drv.position.set(2.15,1.05,-.5);body.add(drv);pas.push({p:drv,k:.4});seat(2.12,-.5);
 b.box('#2b2c2f',2.92,1.13,0,.55,.34,1.8);b.add(new THREE.TorusGeometry(.24,.02,8,30),'#101010',2.62,1.42,-.5,0,Math.PI/2,0);
 // tissue box, fringe and beads
 b.box('#d8b13a',2.98,1.35,.3,.14,.1,.24).box('#fff',2.98,1.42,.3,.05,.06,.1);
 for(let i=0;i<46;i++){const z=-.86+i*1.72/45;b.box(i%2?'#b8121d':'#e6b52c',3.14,2.2-.02*Math.cos(i*.27),z,.012,.13+.02*Math.sin(i),.03)}
 b.rod('#222',V(1.55,.8,.88),V(1.55,2.3,.86),.017);c.rod('#d9c27a',V(.7,.75,.9),V(.7,2.28,.88),.017);c.rod('#d0d2d4',V(1.6,1.2,1.03),V(1.6,2.0,1.0),.016);
 c.rod('#d0d2d4',V(-3,2.4,.3),V(1.6,2.4,.3),.014);
 // folded door
 b.box('#d9d6cc',.79,1.38,.76,.045,1.72,.42).box('#1f2123',.8,1.68,.76,.055,.9,.32).box('#d9d6cc',.85,1.38,.78,.045,1.72,.38);
 // bumpers, mirrors, wipers, mud flaps, exhaust, roof hatch and rack
 const bump=(x,s)=>{const sh=new THREE.Shape(),a=.98;sh.moveTo(-.12,-a);sh.lineTo(.0,-a);sh.quadraticCurveTo(.1,-a+.02,.115,-a+.24);sh.quadraticCurveTo(.16,0,.115,a-.24);sh.quadraticCurveTo(.1,a-.02,0,a);sh.lineTo(-.12,a);const bg=(h,k)=>new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:k,bevelSize:.012,bevelThickness:.012,curveSegments:10}).rotateX(Math.PI/2);b.add(bg(.2,true),'#d3cfc4',x-s*.05,.57,0,0,s>0?0:Math.PI,0);b.add(bg(.07,false),'#1b1c1e',x-s*.035,.5,0,0,s>0?0:Math.PI,0)};bump(3.52,1);bump(-3.5,-1);
 b.box('#f1cf4a',3.585,.47,.68,.03,.085,.17).box('#f1cf4a',3.585,.47,-.68,.03,.085,.17);{const t=canvas(256,64,(g)=>{g.fillStyle='#f6f6f0';g.fillRect(0,0,256,64);g.strokeStyle='#111';g.lineWidth=5;g.strokeRect(3,3,250,58);g.fillStyle='#111';g.textAlign='center';g.font='bold 48px Arial';g.fillText('00-00000',128,50)});const q=new THREE.Mesh(new THREE.PlaneGeometry(.5,.125),std({map:t}));q.position.set(3.645,.47,0);q.rotation.y=Math.PI/2;body.add(q)}
 for(const s of[-1,1]){c.rod('#aeb2b5',V(3.1,2.08,s*.84),V(3.5,2.06,s*1.2),.017);c.rod('#aeb2b5',V(3.2,1.5,s*.86),V(3.5,1.66,s*1.2),.015);c.rod('#aeb2b5',V(3.5,1.64,s*1.2),V(3.5,2.07,s*1.2),.017);b.add(pad(.2,.36,.09,.06),'#2c2f33',3.53,1.86,s*1.24,0,H,0);c.add(pad(.165,.32,.05,.05),'#c3ced5',3.49,1.86,s*1.24,0,H,0);b.rod('#0c0c0c',V(3.56,1.33,s*.12),V(3.36,1.83,s*.52),.011)}
 for(const s of[-1,1])b.box('#101010',-2.28,.34,s*.86,.02,.34,.3);
 b.cyl('#3a3734',-3.6,.33,.6,.035,.035,.24,0,0,Math.PI/2);b.box('#cfccc2',-.4,2.68,0,.7,.08,.6).box('#cfccc2',1.6,2.67,0,.5,.06,.5);
 for(const z of[-.7,.7])c.rod('#b8babd',V(-3,2.75,z),V(-1.2,2.75,z),.014);for(let i=0;i<5;i++)c.rod('#b8babd',V(-3+i*.45,2.75,-.7),V(-3+i*.45,2.75,.7),.012);

 // the back is what the player looks at all game: real lamps, rubber round the glass, beads, curtains, hinges, plate frame
 {const bx=y=>-3.5+.06*Math.max(0,y-1.3),P=[],R=.09,a=.70,y0=1.42,y1=2.235;for(const[cz,cy,s]of[[a-R,y1-R,0],[-a+R,y1-R,1],[-a+R,y0+R,2],[a-R,y0+R,3]])for(let i=0;i<=4;i++){const t=(s+i/4)*Math.PI/2,y=cy+Math.sin(t)*R;P.push(V(bx(y)-.004,y,cz+Math.cos(t)*R))}
  const path=new THREE.CurvePath();P.forEach((p,i)=>path.add(new THREE.LineCurve3(p,P[(i+1)%P.length])));b.add(new THREE.TubeGeometry(path,80,.02,6,true),'#111214');
  for(const s of[-1,1]){c.box('#c9cdd0',-3.505,.725,s*.865,.075,.235,.2);b.box('#1a1b1d',-3.515,.725,s*.865,.075,.215,.18);
   b.sph('#b3121a',-3.535,.775,s*.865,.04,.052,.08).sph('#e58a1f',-3.535,.69,s*.865,.036,.032,.08).sph('#eef0ee',-3.535,.637,s*.865,.032,.022,.08);
   b.box('#c5141c',-3.576,.465,s*.68,.03,.055,.13).box('#f1f1ec',-3.578,.465,s*.55,.03,.055,.13).box('#c5141c',-3.58,.465,s*.42,.03,.055,.13);
   c.box('#aeb2b5',-3.46,2.3,s*.45,.05,.05,.13);
   for(let i=0;i<3;i++)b.box(i%2?'#7c1626':'#96202f',-3.405+(i%2)*.012,1.83,s*(.66-i*.034),.02,.74,.034)}
  for(let i=0;i<44;i++){const z=-.65+i*1.3/43;b.box(i%2?'#b8121d':'#e6b52c',-3.415,2.175-.01*Math.cos(i*.29),z,.012,.07+.014*Math.sin(i),.028)}
  b.rod('#0d0d0d',V(-3.525,1.4,.02),V(-3.512,1.47,.36),.011).rod('#0d0d0d',V(-3.522,1.435,.14),V(-3.51,1.5,.6),.009);b.sph('#161616',-3.52,1.4,.02,.03,.032,.032);
  c.box('#c9cdd0',-3.515,.865,0,.05,.034,.26);for(const s of[-1,1]){c.box('#b9bdc0',-3.51,.695+s*.072,0,.03,.014,.53);c.box('#b9bdc0',-3.51,.695,s*.259,.03,.15,.014)}
  // roof: pressed ribs, rain gutters and a rack that can really hold bags
  for(const z of[-.72,-.48,-.24,0,.24,.48,.72])b.box('#d9d5c9',-.1,2.642,z,6.0,.02,.045);
  for(const s of[-1,1])b.rod('#8f8d86',V(-3.25,2.43,s*.975),V(2.9,2.43,s*.975),.014);
  for(const s of[-1,1]){c.rod('#b8babd',V(-3.02,2.93,s*.76),V(-1.18,2.93,s*.76),.015);for(const x of[-3.02,-2.4,-1.8,-1.18])c.rod('#b8babd',V(x,2.64,s*.76),V(x,2.93,s*.76),.013)}
  for(const x of[-3.02,-1.18])c.rod('#b8babd',V(x,2.93,-.76),V(x,2.93,.76),.015);
  const e=canvas(128,128,(g)=>{for(const[r,k]of[[60,'#1446b8'],[40,'#fff'],[26,'#5fb4e8'],[13,'#0b0d12']]){g.fillStyle=k;g.beginPath();g.arc(64,64,r,0,7);g.fill()}});const q=new THREE.Mesh(new THREE.CircleGeometry(.075,20),std({map:e,roughness:.5}));q.position.set(-3.512,1.55,.52);q.rotation.y=-Math.PI/2;q.renderOrder=6;body.add(q)}

 // red beads + blue eye hanging in the windscreen
 body.add(b.mesh(),c.mesh({r:.25,m:.8}));
 const hang=new THREE.Group();hang.position.set(3.05,2.1,.5);{const q=new Batch();q.rod('#a11',V(0,0,0),V(0,-.2,0),.004).sph('#1446b8',0,-.25,0,.02,.055,.055).sph('#fff',.012,-.25,0,.015,.034,.034).sph('#111',.022,-.25,0,.01,.017,.017);hang.add(q.mesh({r:.2}))}body.add(hang);
 const sign=canvas(512,140,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#c5202a';g.fillRect(0,0,w,12);g.fillRect(0,h-12,w,12);g.direction='rtl';g.textAlign='center';g.textBaseline='middle';g.font=`bold 84px ${FONT}`;g.fillText('عمّان - الزرقاء',w/2,h/2)});const sg=new THREE.Mesh(new THREE.PlaneGeometry(.86,.235),std({map:sign,roughness:.7}));sg.position.set(3.3,1.47,.45);sg.rotation.set(0,Math.PI/2,0);sg.rotation.order='YXZ';sg.rotation.x=-.3;body.add(sg);
 const wh=[];for(const x of[2.35,-1.7])for(const s of[-1,1]){const w=wheel(.4,.24,'#9da1a5');w.position.set(x,.4,s*.87);if(s<0)w.rotation.y=Math.PI;const q=new THREE.Group();q.add(w);root.add(q);wh.push({w,s,f:x>0})}
 // new words on the back or new colours: only the painted pictures are made again
 const repaint=(o,all)=>{P0={...OURS,...o};const put=(i,f)=>{skin[i].map.dispose();skin[i].map=f()};put(1,rear);if(all){put(0,front);put(4,()=>side(true));put(5,()=>side(false))}P0=OURS};
 return{root,body,wh,pas,hang,repaint}}
// ---------- cars ----------
const kn=(k,x)=>{let i=0;while(i<k.length-2&&x>k[i+1][0])i++;const[a,b]=[k[i],k[i+1]];return lerp(a[1],b[1],s3(0,1,(x-a[0])/(b[0]-a[0]))*.5+.5*clamp((x-a[0])/(b[0]-a[0])))};
export function makeCar(o){const root=new THREE.Group(),body=new THREE.Group();root.add(body);const Lc=4.5,w=.87,h=Lc/2;
 const top=[[-h,.84],[-2.1,.97],[-1.55,1.03],[-.85,1.4],[-.25,1.47],[.35,1.42],[1.2,1.0],[1.95,.86],[h,.68]],belt=[[-h,.78],[-1.6,.93],[0,.91],[1.2,.88],[1.95,.78],[h,.6]];
 const P=(x,s,sg)=>{const T=kn(top,x),B=Math.min(kn(belt,x),T-.03),e=1-.2*Math.abs(x/h)**7,W0=w*e,yb=.24+.08*Math.abs(x/h)**6,ti=Math.max(0,T-B-.1);
  const pts=[[W0*.9,yb],[W0*.985,yb+.12],[W0,.58],[W0*.975,B],[W0*.93-ti*.42,lerp(B,T,.82)],[W0*.8-ti*.44,T-.012],[W0*.4,T+.012],[0,T+.018]];const u=s*7,i=Math.min(6,u|0),k=u-i,g=(j)=>pts[clamp(j,0,7)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),cr=(q)=>.5*(2*b[q]+(c[q]-a[q])*k+(2*a[q]-5*b[q]+4*c[q]-d[q])*k*k+(3*b[q]-a[q]-3*c[q]+d[q])*k*k*k);return V(x,cr(1),cr(0)*sg)};
 const grid=(s0,s1,sg,uvf)=>{const nx=80,ns=18,p=[],n=[],uv=[],ix=[];for(let j=0;j<=ns;j++)for(let i=0;i<=nx;i++){const x=lerp(-h,h,i/nx),s=lerp(s0,s1,j/ns),q=P(x,s,sg),a=P(Math.min(h,x+.03),s,sg).sub(P(Math.max(-h,x-.03),s,sg)),b=P(x,Math.min(1,s+.01),sg).sub(P(x,Math.max(0,s-.01),sg)),m=a.cross(b).multiplyScalar(-sg*-1).normalize();if(m.z*sg<-.2||m.y<-.6)m.negate();p.push(q.x,q.y,q.z);n.push(m.x,m.y,m.z);uv.push(...uvf(q))}for(let j=0;j<ns;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;sg>0?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return g};
 const sU=(q)=>[(q.x+h)/Lc,1-(1.6-q.y)/1.6*.5],tU=(q)=>[(q.x+h)/Lc,.5-(q.z/1.8+.5)*.28],cap=(e)=>{const p=[],uv=[],ix=[],n=[],N=24;const f=(q)=>{p.push(q.x,q.y,q.z);n.push(e,.15,0);uv.push((e>0?0:.5)+(.5-e*q.z/1.8)*.5,.22-(1-q.y)*.27)};f(V(e*(h+.05),.52,0));for(let i=0;i<=N*2;i++){const s=i<=N?i/N:2-i/N;f(P(e*h,s,i<=N?1:-1))}for(let i=1;i<=N*2;i++)e>0?ix.push(0,i+1,i):ix.push(0,i,i+1);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return g};
 const tex=canvas(1536,1024,(g,W,H)=>{const X=x=>(x+h)/Lc*W,Y=y=>(1.6-y)/1.6*H*.5,S=W/Lc,r=rng(4);g.fillStyle=o.color;g.fillRect(0,0,W,H);
  const poly=(a)=>{g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath()};
  g.lineJoin='round';poly([[-1.35,.98],[-.8,1.335],[-.2,1.395],[.32,1.35],[1.0,.97]]);g.fillStyle='#101417';g.strokeStyle='#1c1c1c';g.lineWidth=10;g.fill();g.stroke();g.fillStyle='#232a2e';poly([[-.1,1.0],[-.1,1.36],[.3,1.32],[.85,1.0]]);g.fill();g.fillStyle=o.color;g.fillRect(X(-.2),Y(1.4),.07*S,Y(.95)-Y(1.4));
  g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=3;for(const x of[-1.02,-.16,1.02]){g.beginPath();g.moveTo(X(x),Y(.95));g.lineTo(X(x+.03),Y(.34));g.stroke()}g.fillStyle='rgba(0,0,0,.6)';g.fillRect(X(-.42),Y(.84),.16*S,9);g.fillRect(X(.62),Y(.84),.16*S,9);
  if(o.taxi){g.fillStyle='#1c7a45';g.beginPath();g.arc(X(.4),Y(.66),52,0,7);g.fill();g.fillStyle='#fff';g.font='bold 30px Arial';g.textAlign='center';g.fillText('TAXI',X(.4),Y(.66)+10)}
  let k=g.createLinearGradient(0,Y(.6),0,Y(.2));k.addColorStop(0,'rgba(110,90,65,0)');k.addColorStop(1,'rgba(70,58,44,.75)');g.fillStyle=k;g.fillRect(0,Y(.6),W,H*.5-Y(.6));
  for(const x of[1.38,-1.38]){g.fillStyle='#0b0b0b';g.beginPath();g.arc(X(x),Y(.33),.385*S,0,7);g.fill()}
  // front corner lamps
  g.fillStyle='#e9eef2';poly([[1.82,.74],[2.25,.66],[2.25,.55],[1.95,.6]]);g.fill();g.fillStyle='#a01218';poly([[-2.25,.8],[-1.95,.86],[-2.0,.68],[-2.25,.64]]);g.fill();
  const TY=H*.5,TH=H*.28,zz=z=>TY+(z/1.8+.5)*TH;g.fillStyle='#12171a';const q=(a)=>{g.beginPath();a.forEach(([x,z],i)=>i?g.lineTo(X(x),zz(z)):g.moveTo(X(x),zz(z)));g.closePath();g.fill()};q([[.42,-.52],[1.16,-.7],[1.16,.7],[.42,.52]]);q([[-.9,-.5],[-1.5,-.66],[-1.5,.66],[-.9,.5]]);g.strokeStyle='rgba(0,0,0,.4)';g.beginPath();g.moveTo(X(1.22),zz(-.74));g.lineTo(X(1.22),zz(.74));g.stroke();
  const F=(e)=>{const x0=e?0:W/2,ww=W/2,U=z=>x0+(z/1.8+.5)*ww,YY=y=>H*(1-(.22-(1-y)*.27));if(e){g.fillStyle='#15171a';g.fillRect(U(-.42),YY(.66),.84/1.8*ww,YY(.55)-YY(.66));g.fillRect(U(-.6),YY(.42),1.2/1.8*ww,YY(.3)-YY(.42));g.fillStyle='#f4f6f2';for(const s of[-1,1])g.fillRect(U(s*.63)-80,YY(.68),160,YY(.55)-YY(.68))}else{g.fillStyle='#a01218';for(const s of[-1,1])g.fillRect(U(s*.62)-70,YY(.8),140,YY(.64)-YY(.8))}g.fillStyle='#fff';g.fillRect(U(-.24),YY(.51),.48/1.8*ww,YY(.42)-YY(.51));g.fillStyle='#111';g.font='bold 26px Arial';g.textAlign='center';g.fillText('00-00000',U(0),YY(.44))};F(1);F(0);speckle(g,W,H,5000,r,['#6b573f'],.2)});
 const m=std({map:tex,roughness:.27,metalness:.1,side:2}),gs=[];for(const s of[1,-1]){gs.push(grid(0,.66,s,sU),grid(.66,1,s,tU))}gs.push(cap(1),cap(-1));const me=new THREE.Mesh(merge(gs),m);me.castShadow=me.receiveShadow=true;body.add(me);
 const b=new Batch();b.box('#0c0c0c',0,.3,0,4.0,.16,1.5);for(const s of[-1,1])b.sph(o.color,.92,.98,s*.95,.07,.07,.1);if(o.taxi){b.box('#f5f3e8',-.1,1.55,0,.16,.13,.42).box('#1c7a45',-.1,1.49,0,.2,.03,.46)}body.add(b.mesh({r:.4}));
 if(o.taxi){const t=canvas(256,80,(g)=>{g.fillStyle='#fdf6d8';g.fillRect(0,0,256,80);g.fillStyle='#111';g.font='bold 54px Tahoma';g.textAlign='center';g.fillText('تكسي',128,58)});const s=new THREE.Mesh(new THREE.PlaneGeometry(.4,.12),std({map:t}));s.position.set(-.018,1.555,0);s.rotation.y=Math.PI/2;body.add(s)}
 const wh=[];for(const x of[1.38,-1.38])for(const s of[-1,1]){const q=wheel(.33,.2);q.position.set(x,.33,s*.76);if(s<0)q.rotation.y=Math.PI;root.add(q);wh.push({w:q,s})}
 return{root,body,wh,r:.33}}
export function makeGas(){const root=new THREE.Group(),body=new THREE.Group();root.add(body);const b=new Batch(),c=new Batch(),r=rng(8),col='#dfe3e4';
 const cab=new THREE.BoxGeometry(1.35,1.35,1.66,10,10,10),p=cab.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const R=.14,k=V(clamp(x,-.675+R,.675-R),clamp(y,-.675+R,.675-R),clamp(z,-.83+R,.83-R)),d=V(x,y,z).sub(k);if(d.length()>0)d.normalize().multiplyScalar(R);x=k.x+d.x;y=k.y+d.y;z=k.z+d.z;if(y>0&&x>0)x-=y*.38;z*=y>0?1-.1*y:1;p.setXYZ(i,x,y,z)}cab.computeVertexNormals();c.add(cab,col,1.5,1.22,0);
 b.add(new THREE.BoxGeometry(.03,.55,1.36),'#12181c',2.03,1.52,0,0,0,.36);for(const s of[-1,1]){b.box('#12181c',1.52,1.5,s*.8,.78,.46,.03,s*-.09);b.box('#eef2f4',2.17,.98,s*.6,.04,.17,.3);b.box('#d8812a',2.17,.82,s*.6,.04,.08,.3);b.box('#111',2.05,1.5,s*1.0,.05,.26,.14)}
 b.box('#17191b',2.17,.95,0,.04,.14,.7).box('#c9ccce',2.2,.62,0,.12,.2,1.6).box('#1b1b1b',0,.6,0,4.1,.16,.9).box('#8a3b2c',-.72,.78,0,2.8,.08,1.76);
 for(const s of[-1,1]){for(let i=0;i<3;i++)b.box('#b6452f',-.72,1.0+i*.2,s*.87,2.8,.045,.035);for(let i=0;i<6;i++)b.box('#b6452f',-2.1+i*.55,1.08,s*.87,.05,.62,.04)}for(let i=0;i<3;i++)b.box('#b6452f',-2.12,1.0+i*.2,0,.04,.045,1.76);
 for(let i=0;i<8;i++)for(let j=0;j<5;j++){const x=-1.93+i*.345,z=-.66+j*.33,k=r()<.8?'#8fa3ae':'#5f86a6',y=.82;for(const l of(i+j)%7==0?[0]:[0,.52]){c.cyl(k,x,y+l+.21,z,.15,.15,.36);c.sph(k,x,y+l+.39,z,.15,.07,.15);c.cyl('#c7a13c',x,y+l+.47,z,.03,.03,.06);c.add(new THREE.TorusGeometry(.085,.011,6,14),k,x,y+l+.49,z,Math.PI/2)}}
 body.add(b.mesh({r:.55}),c.mesh({r:.42,m:.15}));const wh=[];for(const x of[1.5,-1.3])for(const s of[-1,1]){const q=wheel(.34,.2);q.position.set(x,.34,s*.74);if(s<0)q.rotation.y=Math.PI;root.add(q);wh.push({w:q,s})}return{root,body,wh,r:.34}}
