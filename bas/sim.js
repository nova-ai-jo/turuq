import {clamp,lerp} from './util.js';
export const LANE=[-3.87,0,3.87],VMAX=17,TIME=60,FARE=50,DOOR=1.13;
// everything that moves on the road; fixed steps, so the same presses always give the same trip
export function newGame(seed=1){const G={x:0,z:0,tz:0,v:9,az:0,ax:0,t:0,n:0,m:0,lost:0,row:0,time:TIME,over:false,brake:false,ev:[],stops:[],cars:[],nextStop:58,nextCar:1,hit:0,shake:0,horn:0,boost:0,skid:false,seed};
 for(let i=0;i<7;i++)G.cars.push({k:i,x:-999,z:0,tz:0,v:0,w:0,len:i==6?2.15:2.28,stop:0,brk:false,live:false});for(let i=0;i<6;i++)spawn(G,30+i*30);return G}
const r1=(G)=>{G.rs=(G.rs??G.seed*7919+13)+1;const s=Math.sin(G.rs*12.9898)*43758.5453;return s-Math.floor(s)};
function spawn(G,at){const c=G.cars.find((c,i)=>!c.live&&(i==G.pick||G.pick==null))||G.cars.find(c=>!c.live);if(!c)return;const x=at?at+r1(G)*8:G.x+150+r1(G)*35;let l=(r1(G)*3)|0;const near=G.cars.filter(o=>o.live&&Math.abs(o.x-x)<17);if(near.length>1)return;if(near.some(o=>Math.abs(o.tz-LANE[l])<1))l=(l+1)%3;
 Object.assign(c,{live:true,x,z:LANE[l],tz:LANE[l],w:c.k==6?4.6:4.8+r1(G)*4,stop:0,brk:false,did:false});c.v=c.w}
export function step(G,dt){if(G.over)return;G.t+=dt;G.time=Math.max(0,G.time-dt);G.hit=Math.max(0,G.hit-dt);G.horn=Math.max(0,G.horn-dt);G.shake*=Math.exp(-dt*5);
 const v0=G.v,want=G.brake?0:VMAX;G.v=G.brake?Math.max(0,G.v-15*dt):Math.min(want,G.v+(G.v<6?6.5:4.6)*dt);G.ax=(G.v-v0)/dt;G.skid=G.brake&&G.v>5;
 const vz=clamp((G.tz-G.z)*5,-7.5,7.5)*clamp(G.v/5,.0,1);const pv=G.vz||0;G.vz=lerp(pv,vz,1-Math.exp(-dt*12));G.az=(G.vz-pv)/dt;G.z=clamp(G.z+G.vz*dt,-4.5,4.72);G.x+=G.v*dt;
 // people at the kerb
 while(G.nextStop<G.x+190){const n=1+((r1(G)*3)|0)+(r1(G)<.25?1:0);G.stops.push({x:G.nextStop,p:Array.from({length:n},(_,i)=>({k:(r1(G)*97)|0,x:G.nextStop+(i-(n-1)/2)*.95,s:0,a:0})),done:false});G.nextStop+=44+r1(G)*26}
 G.stops=G.stops.filter(s=>s.x>G.x-26);
 for(const s of G.stops)for(const p of s.p){const dx=p.x-(G.x+DOOR);if(p.s==0&&G.v<6.2&&G.z>2.5&&Math.abs(dx)<3.4&&!s.p.some(o=>o.s==1&&o.a<.42)){p.s=1;p.a=0}
  if(p.s==1){p.a+=dt/.8;if(p.a>=1){p.s=2;G.n++;G.m+=FARE;G.ev.push('coin','+'+FARE);if(s.p.every(o=>o.s==2)){G.row++;const tip=Math.min(4,G.row-1)*25;if(tip){G.m+=tip;G.ev.push('tip'+tip)}G.ev.push('cup');s.done=true}}}
  if(p.s==0&&!s.miss&&dx<-9){s.miss=true;G.row=0;G.ev.push('miss')}}
 // traffic
 if(G.t>G.nextCar){spawn(G);G.nextCar=G.t+1.8+r1(G)*1.6}
 for(const c of G.cars){if(!c.live)continue;let w=c.w;
  if(c.k==0&&!c.did&&c.x-G.x<42&&c.x-G.x>16&&c.z>1){c.did=true;c.stop=2.1;c.tz=LANE[2]}
  if(c.stop>0){c.stop-=dt;w=0}
  for(const o of G.cars)if(o!==c&&o.live&&Math.abs(o.z-c.z)<1.9&&o.x>c.x&&o.x-c.x<10)w=Math.min(w,o.v*.9);
  if(G.x>c.x&&G.x-c.x<9&&Math.abs(G.z-c.z)<1.9)w=Math.min(w,G.v*.8);
  c.brk=w<c.v-.3;c.v+=clamp(w-c.v,-11*dt,4*dt);c.x+=c.v*dt;const d=c.tz-c.z;c.vz=clamp(d*2.6,-3.4,3.4);c.z+=c.vz*dt;
  if(c.x<G.x-34||c.x>G.x+170)c.live=false;
  // the bus against a car
  const gx=c.x-G.x,L=3.55+c.len,W=1.04+.86;if(Math.abs(gx)<L&&Math.abs(c.z-G.z)<W){const px=L-Math.abs(gx),pz=W-Math.abs(c.z-G.z);
   if(px<pz*2.2||px<.7){if(gx>0){if(G.hit<=0){G.hit=1.1;G.shake=1;G.ev.push('crash');G.row=0;const pay=Math.min(G.m,200);G.m-=pay;if(pay)G.ev.push('-'+pay);if(G.n>0){G.n--;G.lost++}}G.v=Math.min(G.v,c.v*.45);c.v=Math.max(c.v,9);c.x+=px;c.stop=0}else{c.x-=px;c.v=Math.min(c.v,G.v*.6)}}
   else{const s=Math.sign(c.z-G.z)||1;c.z+=s*pz*.6;G.z-=s*pz*.4;G.tz=clamp(G.tz-s*.05,-4.5,4.72);if(G.hit<=0){G.hit=.7;G.shake=.5;G.ev.push('bump')}}}}
 if(G.time<=0){G.over=true;G.ev.push('deliver')}}
export function honk(G){if(G.horn>0)return false;G.horn=.5;G.ev.push('horn');for(const c of G.cars){if(!c.live||c.x<G.x||c.x-G.x>30||Math.abs(c.z-G.z)>2.2)continue;c.stop=0;c.w+=1.5;const opt=LANE.filter(z=>Math.abs(z-c.tz)>1&&Math.abs(z-c.tz)<5&&!G.cars.some(o=>o!==c&&o.live&&Math.abs(o.z-z)<2&&Math.abs(o.x-c.x)<7));if(opt.length)c.tz=opt[opt.length-1]}return true}
// a driver that plays by itself (the film, and testing that the trip is winnable)
export function bot(G){const s=G.stops.find(s=>s.p.some(p=>p.s<2)&&s.x>G.x-1.8),d=s?s.x-(G.x+DOOR):99;
 if(G.t>=(G.bt||0)){G.bt=G.t+.4;const gap=(z)=>{let g=60;for(const c of G.cars)if(c.live&&Math.abs(c.z-z)<2.2){const x=c.x-G.x;if(x>-6.6&&x<6.6)return -9;if(x>0)g=Math.min(g,x-6-c.v*.8+4)}return g};
  let b=-1e9;for(const z of LANE){let g=gap(z);if(Math.abs(z-G.z)<1&&g<0)g=0;const mid=Math.abs(z-G.z)>4.5?Math.min(g,gap(0)):g;const c=(mid<0?-200:Math.min(mid,28))-Math.abs(z-G.z)*1.1-Math.abs(z-G.tz)*.8+(s&&z>1?(d<34?24:d<60?10:0):0);if(c>b){b=c;G.tz=z>1?3.95:z}}}
 const stop=s&&G.z>2.2&&d<G.v*G.v/30+.9&&d>-2.5,car=G.cars.some(c=>c.live&&Math.abs(c.z-G.z)<2&&c.x-G.x>0&&c.x-G.x<6.7+Math.max(0,(G.v-c.v)**2/24)&&c.v<G.v+.3);
 if(stop||car){G.brake=true;G.bh=G.t+.18}else if(G.t>(G.bh||0))G.brake=false}
