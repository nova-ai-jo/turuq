import {clamp,lerp} from './util.js';
export const LANE=[-3.87,0,3.87],VMAX=17,TIME=60,FARE=50,DOOR=1.13,CAP=12;
// what each trip asks for and how hard it is; after the last one only the target grows
const LV=[{goal:500,bump:150,rival:26,gap:2.3,fast:4.8},{goal:700,bump:120,rival:18,gap:1.9,fast:5.6},{goal:850,bump:100,rival:14,gap:1.65,fast:6.2},{goal:1000,bump:86,rival:11,gap:1.45,fast:6.8}];
export const level=(n)=>({...LV[Math.min(n,LV.length)-1],goal:LV[Math.min(n,LV.length)-1].goal+Math.max(0,n-LV.length)*100});
// everything that moves on the road; fixed steps, so the same presses always give the same trip
export function newGame(seed=1,lv=1){const G={x:0,z:0,tz:0,v:9,az:0,ax:0,t:0,n:0,m:0,lost:0,row:0,time:TIME,over:false,brake:false,ev:[],stops:[],cars:[],nextStop:58,nextCar:1,hit:0,shake:0,horn:0,boost:0,skid:false,seed,
  lv,L:level(lv),y:0,vy:0,bumps:[],nextBump:112,bags:0,bc:0,sway:0,fallen:[],off:[],drop:null,nextDrop:15,nextRival:level(lv).rival,rival:null,near:0,beat:0,served:0,dropped:0,won:false};
 for(let i=0;i<8;i++)G.cars.push({k:i,x:-999,z:0,tz:0,v:0,w:0,len:i==7?3.55:i==6?2.15:2.28,stop:0,brk:false,live:false});for(let i=0;i<6;i++)spawn(G,30+i*30);return G}
const r1=(G)=>{G.rs=(G.rs??G.seed*7919+13)+1;const s=Math.sin(G.rs*12.9898)*43758.5453;return s-Math.floor(s)};
const pay=(G,a)=>{G.m+=a;if(!G.won&&G.m>=G.L.goal){G.won=true;G.ev.push('goal')}};
const lose=(G,a)=>{a=Math.min(G.m,a);G.m-=a;if(a)G.ev.push('-'+a)};
function spawn(G,at){const c=G.cars.find(c=>!c.live&&c.k<7);if(!c)return;const x=at?at+r1(G)*8:G.x+150+r1(G)*35;let l=(r1(G)*3)|0;const near=G.cars.filter(o=>o.live&&Math.abs(o.x-x)<17);if(near.length>1)return;if(near.some(o=>Math.abs(o.tz-LANE[l])<1))l=(l+1)%3;
 Object.assign(c,{live:true,x,z:LANE[l],tz:LANE[l],w:c.k==6?4.6:G.L.fast+r1(G)*4,stop:0,brk:false,did:false,np:false});c.v=c.w}
// a bag slips off the roof rack
function drop(G,why){if(!G.bags)return;G.bags--;G.dropped++;G.sway=0;G.fallen.push({i:G.bags,x:G.x-1.4,y:2.9+G.y,z:G.z+.3,vx:G.v*.55,vy:3.2,vz:(why||1)*2.2,r:0,t:0});G.ev.push('bag');lose(G,50)}
export const WAIT=3.7; // the bus stands, and the clock with it, until she sits down
export function step(G,dt){if(G.over)return;G.t+=dt;const wait=G.gent&&G.t<G.gent+WAIT;if(!wait)G.time=Math.max(0,G.time-dt);G.hit=Math.max(0,G.hit-dt);G.horn=Math.max(0,G.horn-dt);G.shake*=Math.exp(-dt*5);
 const v0=G.v;G.v=G.brake||wait?Math.max(0,G.v-15*dt):Math.min(VMAX,G.v+(G.v<6?6.5:4.6)*dt);G.ax=(G.v-v0)/dt;G.skid=G.brake&&G.v>5&&G.y<.05;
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
  if(p.s==0&&slow&&Math.abs(dx)<3.4){if(G.n+G.stops.reduce((a,s)=>a+s.p.filter(p=>p.s==1).length,0)>=CAP){if(!s.full){s.full=true;G.ev.push('full')}}else if(!s.p.some(o=>o.s==1&&o.a<.42)){p.s=1;p.a=0;if(!s.on){s.on=true;const R=G.rival;if(R&&R.live&&R.go==s.x){G.beat++;R.go=null;G.ev.push('beat');pay(G,50)}}}}
  if(p.s==1){p.a+=dt/.8;if(p.a>=1){p.s=2;G.n++;pay(G,FARE);G.ev.push('coin','+'+FARE);if(++G.bc%2==0)G.bags=Math.min(9,G.bags+1);if(p.w&&G.n>=6)s.girl=true;if(s.p.every(o=>o.s!=0&&o.s!=1)){G.row++;const tip=Math.min(4,G.row-1)*25;if(tip){pay(G,tip);G.ev.push('tip'+tip)}G.ev.push('cup');s.done=true;if(s.girl&&!G.gent){G.gent=G.t;G.ev.push('gent')}}}}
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
 {const R=G.cars[7];if(!R.live&&G.t>G.nextRival&&G.time>9&&!G.cars.some(c=>c.live&&Math.abs(c.x-G.x+24)<8)){Object.assign(R,{live:true,x:G.x-24,z:LANE[G.z<-1.5?1:0],v:15,w:18,stop:0,brk:false,go:null,done:0});R.tz=R.z;G.rival=R;G.ev.push('rival')}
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
   if(px<pz*2.2||px<.7){if(gx>0){if(G.hit<=0){G.hit=1.1;G.shake=1;G.ev.push('crash');G.row=0;lose(G,200);if(G.n>0){G.n--;G.lost++}if(G.bags)drop(G,1)}G.v=Math.min(G.v,c.v*.45);c.v=Math.max(c.v,9);c.x+=px;c.stop=0}else{c.x-=px;c.v=Math.min(c.v,G.v*.6)}}
   else{const s=Math.sign(c.z-G.z)||1;c.z+=s*pz*.6;G.z-=s*pz*.4;G.tz=clamp(G.tz-s*.05,-4.5,4.72);if(G.hit<=0){G.hit=.7;G.shake=.5;G.ev.push('bump')}}}}
 if(G.time<=0){G.over=true;G.ev.push('deliver')}}
export function honk(G){if(G.horn>0)return false;G.horn=.5;G.ev.push('horn');for(const c of G.cars){if(!c.live||c.k==7||c.x<G.x||c.x-G.x>30||Math.abs(c.z-G.z)>2.2)continue;c.stop=0;c.w+=1.5;const opt=LANE.filter(z=>Math.abs(z-c.tz)>1&&Math.abs(z-c.tz)<5&&!G.cars.some(o=>o!==c&&o.live&&Math.abs(o.z-z)<2&&Math.abs(o.x-c.x)<7));if(opt.length)c.tz=opt[opt.length-1]}return true}
// a driver that plays by itself (the film, and testing that the trip is winnable)
export function bot(G){const full=G.n>=CAP,X=[];if(!full){const s=G.stops.find(s=>s.p.some(p=>p.s<2)&&s.x>G.x-1.8);if(s)X.push(s.x)}if(G.drop&&G.drop.x>G.x-1.8)X.push(G.drop.x);const tx=Math.min(...X,1e9),s=tx<1e9,d=s?tx-(G.x+DOOR):99;
 if(G.t>=(G.bt||0)){G.bt=G.t+.4;const gap=(z)=>{let g=60;for(const c of G.cars)if(c.live&&Math.abs(c.z-z)<2.2){const x=c.x-G.x;if(x>-7.6&&x<7.6)return -9;if(x>0)g=Math.min(g,x-6-c.v*.8+4)}return g};
  let b=-1e9;for(const z of LANE){let g=gap(z);if(Math.abs(z-G.z)<1&&g<0)g=0;const mid=Math.abs(z-G.z)>4.5?Math.min(g,gap(0)):g;const c=(mid<0?-200:Math.min(mid,28))-Math.abs(z-G.z)*1.1-Math.abs(z-G.tz)*.8+(s&&z>1?(d<34?24:d<60?10:0):0);if(c>b){b=c;G.tz=z>1?3.95:z}}}
 const bp=G.bumps.find(b=>!b.h),bd=bp?bp.x-G.x-2.35:99,hump=bd<(G.v*G.v-64)/30+1&&G.v>8.4;
 const stop=s&&G.z>2.2&&d<G.v*G.v/30+.9&&d>-2.5,car=G.cars.some(c=>c.live&&Math.abs(c.z-G.z)<2&&c.x-G.x>0&&c.x-G.x<4.4+c.len+Math.max(0,(G.v-c.v)**2/24)&&c.v<G.v+.3);
 if(stop||car){G.brake=true;G.bh=G.t+.18}else if(hump)G.brake=true;else if(G.t>(G.bh||0))G.brake=false}
