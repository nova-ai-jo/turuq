import {clamp,lerp} from './util.js';
export const LANE=[-3.87,0,3.87],VMAX=17,FAST=21,TIME=60,FARE=50,DOOR=1.13,CAP=12;
// what each trip asks for and how hard it is; after the last one only the target grows
const LV=[{goal:500,bump:150,rival:26,gap:2.3,fast:4.8},{goal:700,bump:120,rival:18,gap:1.9,fast:5.6},{goal:850,bump:100,rival:14,gap:1.65,fast:6.2},{goal:1000,bump:86,rival:11,gap:1.45,fast:6.8}];
export const level=(n)=>({...LV[Math.min(n,LV.length)-1],goal:LV[Math.min(n,LV.length)-1].goal+Math.max(0,n-LV.length)*100});
// everything that moves on the road; fixed steps, so the same presses always give the same trip
export function newGame(seed=1,lv=1,o={}){const G={x:0,z:0,tz:0,v:9,az:0,ax:0,t:0,n:0,m:0,lost:0,row:0,time:TIME,over:false,brake:false,gas:false,ev:[],stops:[],cars:[],nextStop:58,nextCar:1,hit:0,shake:0,horn:0,boost:0,skid:false,seed,
  lv,L:level(lv),y:0,vy:0,bumps:[],nextBump:112,bags:0,bc:0,sway:0,fallen:[],off:[],drop:null,nextDrop:15,nextRival:level(lv).rival,mo:null,ml:null,nextMo:7,goalAt:0,party:0,ph:0,heart:0,took:0,mercy:0,rival:null,near:0,beat:0,served:0,dropped:0,won:false,bless:0,saved:0,taw:0,hold:false,seen:[]};
 if(o.ml)G.ml=[...o.ml];if(o.goal===false)G.said=2;
 for(let i=0;i<8;i++)G.cars.push({k:i,x:-999,z:0,tz:0,v:0,w:0,len:i==7?3.55:i==6?2.15:2.28,stop:0,brk:false,live:false});for(let i=0;i<6;i++)spawn(G,30+i*30);return G}
const r1=(G)=>{G.rs=(G.rs??G.seed*7919+13)+1;const s=Math.sin(G.rs*12.9898)*43758.5453;return s-Math.floor(s)};
const pay=(G,a)=>{G.m+=a;if(!G.won&&G.m>=G.L.goal){G.won=true;G.ev.push('goal')}};
const lose=(G,a)=>{a=Math.min(G.m,a);G.m-=a;if(a)G.ev.push('-'+a)};
function spawn(G,at){const c=G.cars.find(c=>!c.live&&c.k<7);if(!c)return;const x=at?at+r1(G)*8:G.x+150+r1(G)*35;let l=(r1(G)*3)|0;const near=G.cars.filter(o=>o.live&&Math.abs(o.x-x)<17);if(near.length>1)return;if(near.some(o=>Math.abs(o.tz-LANE[l])<1))l=(l+1)%3;
 Object.assign(c,{live:true,x,z:LANE[l],tz:LANE[l],w:c.k==6?4.6:G.L.fast+r1(G)*4,stop:0,brk:false,did:false,np:false});c.v=c.w}
// a bag slips off the roof rack
function drop(G,why){if(!G.bags)return;G.bags--;G.dropped++;G.sway=0;G.fallen.push({i:G.bags,x:G.x-1.4,y:2.9+G.y,z:G.z+.3,vx:G.v*.55,vy:3.2,vz:(why||1)*2.2,r:0,t:0});G.ev.push('bag');lose(G,50)}
// two men want to pay for each other: above zero the first one's money is near the driver, below zero the other one's
// what each new moment remembers: q how hard the brake is pressed, go how near she is; a who is cold, b who is hot
const MO={hajja:{q:.1,v:0,go:0,ok:0},shabbak:{open:0,a:.3,b:.3}};
export const NEED=2.7,LONG=7,zone=(t)=>[.52+.2*Math.sin(t*1.25+.4),.17]; // the green part of the brake moves slowly
export const TALES=['pay','hajja','jundi','shabbak','tawjihi','goal','najah'];
// how long the scene stays after the answer
const REST={pay:()=>1.7,jundi:(m)=>m.free?3:1.2,hajja:(m)=>m.side?3.2:1.6,tawjihi:(m)=>m.free?2.8:1.8,shabbak:()=>2};
export const payLead=(T)=>{const s=Math.sin(2*T+.13*T*T-.6),k=clamp((T-.35)/.6);return s*Math.abs(s)**.6*k},REACH=.72;
const starts=(G,k)=>{G.hold=false;G.seen.push(k);G.mo={k,t:0,end:0,lock:0,no:0,...MO[k]};G.ev.push('in','mo-'+k)};
// the big button (or the first of the two): take the money
export function take(G){const m=G.mo;if(!m||m.end||m.t<.6||m.t<m.lock)return false;
 if(m.k=='pay'){const l=payLead(m.t);if(Math.abs(l)>=REACH){m.end=m.t;m.side=Math.sign(l);G.took++;pay(G,100);G.ev.push('took','+100');return true}m.lock=m.t+.45;m.no++;G.ev.push('no');return false}
 if(m.k=='shabbak'){m.open=1-m.open;m.lock=m.t+.12;G.ev.push('slide');return true}
 if(m.k=='jundi'||m.k=='tawjihi'){m.end=m.t;m.free=0;pay(G,50);G.ev.push('fare','+50');return true}return false}
export function give(G){const m=G.mo;if(!m||m.k!='jundi'&&m.k!='tawjihi'||m.end||m.t<.6)return false;m.end=m.t;m.free=1;G.heart++;if(m.k=='tawjihi'){G.taw=1;pay(G,40);G.ev.push('+40')}G.ev.push('heart');return true}
// the hajja walks to the door while the bus brakes softly; the window war is won by keeping both of them quiet
function play(G,m,dt){if(m.k=='hajja'){const[c,w]=zone(m.t);m.v+=((G.hold?1:0)-m.v)*Math.min(1,dt*9);m.q=clamp(m.q+(m.v*1.75-.8)*dt);m.ok=Math.abs(m.q-c)<w?1:0;if(m.t>.8)m.go=clamp(m.go+(m.ok?dt:-dt*.35),0,NEED);if(m.go>=NEED){m.end=m.t;m.side=1;G.bless++;pay(G,50);G.ev.push('dua','+50')}else if(m.t>12){m.end=m.t;m.side=0;G.ev.push('aseh')}}
 if(m.k=='shabbak'&&m.t>.8){const u=.46+.045*m.t,d=.8;m.a=Math.max(0,m.a+(m.open?u:-d)*dt);m.b=Math.max(0,m.b+(m.open?-d:u)*dt);if(m.a>=1||m.b>=1){m.end=m.t;m.side=m.a>=1?-1:1;if(G.n>0){G.n--;G.lost++}G.ev.push('zaal')}else if(m.t>LONG+.8){m.end=m.t;m.side=0;pay(G,75);G.ev.push('rida','+75')}}}
function moment(G,dt){const m=G.mo;if(m){m.t+=dt;const e=m.end;if(m.k=='pay'&&!e&&m.t>8.5){m.end=m.t;m.side=0;G.ev.push('nopay')}if((m.k=='jundi'||m.k=='tawjihi')&&!e&&m.t>9)take(G);if(!e)play(G,m,dt);if(e&&m.t>e+REST[m.k](m)||m.k=='goal'&&m.t>3||m.k=='najah'&&m.t>3.8){G.mo=null;G.nextMo=G.t+6;G.ev.push('out');if(m.k=='najah'){pay(G,200);G.ev.push('+200')}if(m.k=='goal'){G.party=7;G.ph=0;G.ev.push('party')}}}
 G.party=Math.max(0,G.party-(G.mo?0:dt));
 if(!G.goalAt)G.goalAt=20+r1(G)*9;if(!G.said&&G.t>G.goalAt-2.6&&!G.mo){G.said=1;G.goalAt=G.t+2.6;G.ev.push('radio')}
 if(G.said==1&&G.t>G.goalAt&&!G.mo&&!(G.gent&&G.t<G.gent+4.5)&&G.y<.02&&G.time>3){G.said=2;starts(G,'goal')}}
export const WAIT=3.7; // the bus stands, and the clock with it, until she sits down
// a held brake lands the bus at the people: it brakes a little softer or harder than usual and pulls to the kerb
const next=(G)=>{let d=1e9;const see=(x)=>{const q=x-(G.x+DOOR);if(q>-1&&q<d)d=q};for(const s of G.stops)if(!s.done&&G.n<CAP&&s.p.some(p=>p.s==0))see(s.x);if(G.drop&&G.drop.n)see(G.drop.x);return d};
const help=(G)=>{const d=next(G);if(G.z<.9||d>30||G.v<2||G.cars.some(c=>c.live&&c.x>G.x&&c.x-G.x<16+c.len&&Math.abs(c.z-G.z)<2.1&&c.v<G.v))return 15;if(G.z>1.4&&G.tz<3.6)G.tz=3.7;return clamp(G.v*G.v/(2*Math.max(.6,d+.4)),5,24)};
export function step(G,dt){if(G.over)return;G.t+=dt;moment(G,dt);const wait=G.mo||G.gent&&G.t<G.gent+WAIT;if(!wait)G.time=Math.max(0,G.time-dt);G.hit=Math.max(0,G.hit-dt);G.horn=Math.max(0,G.horn-dt);G.shake*=Math.exp(-dt*5);
 const v0=G.v;G.v=wait&&G.mo&&G.mo.k=='goal'?Math.min(G.v,7):G.brake||wait?Math.max(0,G.v-(wait?15:help(G))*dt):G.gas?Math.min(FAST,G.v+(G.v<6?8.5:6.4)*dt):G.v>VMAX?Math.max(VMAX,G.v-5*dt):Math.min(VMAX,G.v+(G.v<6?6.5:4.6)*dt);G.ax=(G.v-v0)/dt;G.skid=G.brake&&G.v>5&&G.y<.05;
 const vz=clamp((G.tz-G.z)*5,-7.5,7.5)*clamp(G.v/5,.0,1);const pv=G.vz||0;G.vz=lerp(pv,vz,1-Math.exp(-dt*12));G.az=(G.vz-pv)/dt;G.z=clamp(G.z+G.vz*dt,-4.5,4.72);G.x+=G.v*dt;
 // the load on the roof: two quick swerves in a row and something falls
 G.sway=Math.max(0,G.sway-dt*1.1)+Math.abs(G.az)*dt*.055;if(G.bags>2&&G.sway>1.75)drop(G,-Math.sign(G.vz||1));
 for(const b of G.fallen){b.t+=dt;b.vy-=9.8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.r+=dt*6*(b.y>.2?1:Math.abs(b.vx)*.12);if(b.y<.16){b.y=.16;b.vy=Math.abs(b.vy)>1.2?-b.vy*.35:0;b.vx*=.86;b.vz*=.86}}G.fallen=G.fallen.filter(b=>b.x>G.x-24);
 // speed bumps: slow down or fly
 while(G.nextBump<G.x+190){G.bumps.push({x:G.nextBump,h:0});G.nextBump+=G.L.bump*(.8+r1(G)*.5)}
 for(const b of G.bumps){const d=G.x+2.35-b.x;if(!b.h&&d>0){b.h=1;const hard=clamp((G.v-6.5)/10);G.vy=1.1+hard*3.6;if(hard>.32){G.ev.push('hop');G.shake=Math.max(G.shake,.55*hard);if(hard>.55)drop(G,r1(G)<.5?1:-1);G.row=0}else G.ev.push('soft')}
  for(const c of G.cars)if(c.live&&Math.abs(c.x-b.x)<2.3)c.hop=1}
 G.bumps=G.bumps.filter(b=>b.x>G.x-26);if(G.vy||G.y>0){G.y+=G.vy*dt;G.vy-=17*dt;if(G.y<=0){if(G.vy<-2.6)G.ev.push('land');G.y=0;G.vy=G.vy<-2?-G.vy*.22:0}}
 // people at the kerb
 while(G.nextStop<G.x+190){const n=1+((r1(G)*3)|0)+(r1(G)<.25?1:0);G.stops.push({x:G.nextStop,p:Array.from({length:n},(_,i)=>({k:(r1(G)*97)|0,get w(){return this.k%4==0},x:G.nextStop+(i-(n-1)/2)*.95,s:0,a:0})),done:false});G.nextStop+=44+r1(G)*26}
 G.stops=G.stops.filter(s=>s.x>G.x-26);
 const slow=G.v<6.2&&G.z>2.5;
 for(const s of G.stops)for(const p of s.p){const dx=p.x-(G.x+DOOR);
  if(p.s==0&&slow&&Math.abs(dx)<4.2){if(G.n+G.stops.reduce((a,s)=>a+s.p.filter(p=>p.s==1).length,0)>=CAP){if(!s.full){s.full=true;G.ev.push('full')}}else if(!s.p.some(o=>o.s==1&&o.a<.42)){p.s=1;p.a=0;if(!s.on){s.on=true;const R=G.rival;if(R&&R.live&&R.go==s.x){G.beat++;R.go=null;G.ev.push('beat');pay(G,50)}}}}
  if(p.s==1){p.a+=dt/.8;if(p.a>=1){p.s=2;G.n++;pay(G,FARE);G.ev.push('coin','+'+FARE);if(++G.bc%2==0)G.bags=Math.min(9,G.bags+1);if(p.w&&G.n>=6)s.girl=true;if(s.p.every(o=>o.s!=0&&o.s!=1)){G.row++;const tip=Math.min(4,G.row-1)*25;if(tip){pay(G,tip);G.ev.push('tip'+tip)}G.ev.push('cup');s.done=true;if(s.girl&&!G.gent&&!G.mo){G.gent=G.t;G.ev.push('gent')}else if(!G.mo&&G.t>G.nextMo&&G.n>=4&&G.time>4&&!(G.said==1)){G.ml??=(r1(G)<.5||G.lv==1)?['pay','jundi']:['jundi','pay'];const k=G.ml.shift();if(k)starts(G,k)}}}}
  if(p.s==4)p.a+=dt/.7;
  if(p.s==0&&!s.miss&&dx<-9){s.miss=true;G.row=0;if(!s.full)G.ev.push('miss')}}
 // the seats are taken and a girl got on: the conductor makes a young man stand up for her, once in a trip
 if(G.gent&&!G.gave&&G.t>G.gent+3.05){G.gave=true;pay(G,50);G.ev.push('gave','+50')}
 // someone inside wants to get off: a green place ahead
 if(!G.drop&&G.n>=4&&G.t>G.nextDrop){const at=G.stops.filter(s=>s.x>G.x+48).map(s=>s.x);let x=G.x+66;for(let i=0;i<12&&at.some(a=>Math.abs(a-x)<14);i++)x+=5;G.drop={x,n:Math.min(3,1+((r1(G)*3)|0)),c:0,said:0};G.ev.push('want')}
 if(G.drop){const d=G.drop,dx=d.x-(G.x+DOOR);d.c=Math.max(0,d.c-dt);if(slow&&Math.abs(dx)<4.2&&d.n&&G.n>0&&!d.c){d.n--;G.served++;d.c=.45;G.n--;G.off.push({k:(r1(G)*97)|0,x:G.x+DOOR,s:3,a:0});pay(G,25);G.ev.push('off','+25')}
  if(!d.n||dx<-9){if(d.n){G.ev.push('late');G.row=0}G.drop=null;G.nextDrop=G.t+(G.n>=CAP-2?3:8)+r1(G)*5}}
 for(const p of G.off)p.a+=dt;G.off=G.off.filter(p=>p.a<9&&p.x>G.x-24);
 // traffic
 if(G.t>G.nextCar){spawn(G);G.nextCar=G.t+G.L.gap+r1(G)*1.5}
 // the other bus: comes from behind and goes for the same people
 {const R=G.cars[7];if(!R.live&&G.t>G.nextRival&&G.time>9&&!G.cars.some(c=>c.live&&Math.abs(c.x-G.x+24)<8)){Object.assign(R,{live:true,x:G.x-24,z:LANE[G.z<-1.5?1:0],v:15,w:18,stop:0,brk:false,go:null,done:0,shy:0});R.tz=R.z;G.rival=R;G.ev.push('rival')}
  if(R.live){if(R.go==null&&!R.done){const s=G.stops.find(s=>s.x>Math.max(R.x+34,G.x+26)&&!s.on&&!s.done);if(s)R.go=s.x}
   const s=R.go!=null&&G.stops.find(s=>s.x==R.go);if(R.go!=null&&(!s||s.on&&!R.at))R.go=null;
   if(R.go!=null){const d=R.go-DOOR-R.x;R.w=d>30?18.5:Math.max(0,Math.min(17,Math.sqrt(Math.max(0,d)*17)));R.tz=d<44&&!G.cars.some(c=>c!==R&&c.live&&Math.abs(c.z-LANE[2])<2&&Math.abs(c.x-R.x)<8)&&!(Math.abs(G.x-R.x)<8.6&&G.z>1)?LANE[2]:R.tz;
    if(d<1.2&&R.z>2.4){R.w=0;R.at=true;const p=s.p.find(p=>p.s==0);if(p&&!s.p.some(p=>p.s==4&&p.a<.5)){p.s=4;p.a=0;if(!s.on){s.on=true;G.ev.push('steal');G.row=0}}if(!p&&s.p.every(p=>p.s!=4||p.a>1)){s.done=true;R.go=null;R.at=false;R.done=1;R.w=16}}else if(d<-3){R.go=null;R.done=1}}
   else{R.w=17.5;R.at=false;if(R.z>2)R.tz=0;if(R.x>G.x+120||R.x<G.x-32){R.live=false;R.done=0;G.nextRival=G.t+G.L.rival*(.8+r1(G)*.5)}}}}
 for(const c of G.cars){if(!c.live)continue;let w=c.w;
  if(c.k==0&&!c.did&&c.x-G.x<42&&c.x-G.x>16&&c.z>1){c.did=true;c.stop=2.1;c.tz=LANE[2]}
  if(c.stop>0){c.stop-=dt;w=0}
  for(const o of G.cars)if(o!==c&&o.live&&Math.abs(o.z-c.z)<1.9&&o.x>c.x&&o.x-c.x<(c.k==7?17:10)){w=Math.min(w,o.v*.9);if(c.k==7&&!c.at){const f=LANE.find(z=>Math.abs(z-c.z)>1&&Math.abs(z-c.z)<5&&!G.cars.some(q=>q!==c&&q.live&&Math.abs(q.z-z)<2&&q.x-c.x>-9&&q.x-c.x<16)&&!(Math.abs(G.z-z)<2.2&&Math.abs(G.x-c.x)<10));if(f!=null&&Math.abs(c.tz-c.z)<.3)c.tz=f}}
  if(G.x>c.x&&G.x-c.x<(c.k==7?13:9)&&Math.abs(G.z-c.z)<1.9){w=Math.min(w,G.v*.8);if(c.k==7&&Math.abs(c.tz-c.z)<.3)c.tz=G.z>-1?LANE[0]:LANE[1]}
  c.brk=w<c.v-.3;c.v+=clamp(w-c.v,-11*dt,(c.k==7?6:4)*dt);c.x+=c.v*dt;const d=c.tz-c.z;c.vz=clamp(d*2.6,-3.4,3.4)*(c.k==7?clamp(c.v/4):1);c.z+=c.vz*dt;c.hy=Math.max(0,(c.hy||0)-dt*2.4);if(c.hop){c.hop=0;c.hy=1}
  if(c.k<7&&(c.x<G.x-34||c.x>G.x+170))c.live=false;
  // the bus against a car
  const gx=c.x-G.x,L=3.55+c.len,W=1.04+(c.k==7?1.04:.86);
  if(!c.np&&gx<-1&&gx>-3&&G.v-c.v>4&&c.k<7){c.np=true;const g=Math.abs(c.z-G.z)-W;if(g<.95&&g>0&&G.hit<=0){G.near++;pay(G,10);G.ev.push('near','+10')}}
  if(Math.abs(gx)<L&&Math.abs(c.z-G.z)<W){const px=L-Math.abs(gx),pz=W-Math.abs(c.z-G.z);
   if(px<pz*2.2||px<.7){if(gx>0){if(G.hit<=0){G.hit=1.1;G.shake=1;if(G.bless){G.bless--;G.saved++;G.shake=.5;G.ev.push('saved')}else{G.ev.push('crash');G.row=0;lose(G,200);if(G.n>0){G.n--;G.lost++}if(G.bags)drop(G,1)}}G.v=Math.min(G.v,c.v*.45);c.v=Math.max(c.v,9);c.x+=px;c.stop=0}else{c.x-=px;c.v=Math.min(c.v,G.v*.6)}}
   else{const s=Math.sign(c.z-G.z)||1;c.z+=s*pz*.6;G.z-=s*pz*.4;G.tz=clamp(G.tz-s*.05,-4.5,4.72);if(G.hit<=0){G.hit=.7;G.shake=.5;G.ev.push('bump')}}}}
 if(G.time<=0){G.over=true;G.ev.push('deliver')}}
export function honk(G){if(G.mo&&G.mo.k!='goal'||G.horn>0)return false;if(G.party>0&&G.ph<8){G.ph++;pay(G,10);G.vy=Math.max(G.vy,.95);G.ev.push('cheer','+10')}G.horn=.5;G.ev.push('horn');{const R=G.cars[7];if(R.live&&!R.at&&!R.shy&&R.go!=null&&Math.abs(R.x-G.x)<18){R.shy=1;R.go=null;R.done=1;G.ev.push('shoo')}}for(const c of G.cars){if(!c.live||c.k==7||c.x<G.x||c.x-G.x>30||Math.abs(c.z-G.z)>2.2)continue;c.stop=0;c.w+=1.5;const opt=LANE.filter(z=>Math.abs(z-c.tz)>1&&Math.abs(z-c.tz)<5&&!G.cars.some(o=>o!==c&&o.live&&Math.abs(o.z-z)<2&&Math.abs(o.x-c.x)<7));if(opt.length)c.tz=opt[opt.length-1]}return true}
// a driver that plays by itself (the film, and testing that the trip is winnable)
export function bot(G){if(G.mo){const m=G.mo;if(m.k=='pay'&&m.t>(G.bp??2.6)&&Math.abs(payLead(m.t))>.93)take(G);if(m.k=='jundi'&&m.t>2.2)(G.stingy?take:give)(G);if(m.k=='tawjihi'&&m.t>2.2)give(G);if(m.k=='hajja'){const[c]=zone(m.t+.12);G.hold=m.q+(m.v*1.75-.8)*.12<c}if(m.k=='shabbak'&&!m.end&&(m.open?m.a:m.b)>.62)take(G);return}if(G.party>0&&((G.t*1.6|0)!=G.bk)){G.bk=G.t*1.6|0;honk(G)}const full=G.n>=CAP,X=[];if(!full){const s=G.stops.find(s=>s.p.some(p=>p.s<2)&&s.x>G.x-1.8);if(s)X.push(s.x)}if(G.drop&&G.drop.x>G.x-1.8)X.push(G.drop.x);const tx=Math.min(...X,1e9),s=tx<1e9,d=s?tx-(G.x+DOOR):99;
 if(G.t>=(G.bt||0)){G.bt=G.t+.4;const gap=(z)=>{let g=60;for(const c of G.cars)if(c.live&&Math.abs(c.z-z)<2.2){const x=c.x-G.x;if(x>-7.6&&x<7.6)return -9;if(x>0)g=Math.min(g,x-6-c.v*.8+4)}return g};
  let b=-1e9;for(const z of LANE){let g=gap(z);if(Math.abs(z-G.z)<1&&g<0)g=0;const mid=Math.abs(z-G.z)>4.5?Math.min(g,gap(0)):g;const c=(mid<0?-200:Math.min(mid,28))-Math.abs(z-G.z)*1.1-Math.abs(z-G.tz)*.8+(s&&z>1?(d<34?24:d<60?10:0):0);if(c>b){b=c;G.tz=z>1?3.95:z}}}
 const bp=G.bumps.find(b=>!b.h),bd=bp?bp.x-G.x-2.35:99,hump=bd<(G.v*G.v-64)/30+1&&G.v>8.4;
 const stop=s&&G.z>2.2&&d<G.v*G.v/30+.9&&d>-2.5,car=G.cars.some(c=>c.live&&Math.abs(c.z-G.z)<2&&c.x-G.x>0&&c.x-G.x<4.4+c.len+Math.max(0,(G.v-c.v)**2/24)&&c.v<G.v+.3);
 if(stop||car){G.brake=true;G.bh=G.t+.18}else if(hump)G.brake=true;else if(G.t>(G.bh||0))G.brake=false}
