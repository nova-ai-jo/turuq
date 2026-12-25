import {TIME} from './sim.js';
const $=(i)=>document.getElementById(i);
// what is really shouted on this line
const SAY=['زرقا زرقا زرقا!','في وسع ورا يا شباب!','ارجعوا لورا الله يرضى عليكم','الأجرة يا شباب!','مين ما دفع؟','امشي معلّم امشي!','اللي نازل يجهّز حاله','شد حالك يا معلّم'],
 AT=['وقّف وقّف! في ركّاب','على اليمين يا معلّم!','زرقا يا حج؟ اطلع!','يمينك معلّم، برّك!'],UPS=['اطلع يا حج، على مهلك','تفضّلي يا خالة','يلا يلا، دبّر حالك ورا','ضيّق شوي يا أخوي'],
 FULL=['امشي يا معلّم، توكّل على الله!','على راسي والله','تمام، سكّر الباب وامشي!'],MISS=['راحوا عليك يا زلمة!','ولك فوّتهم!','ليش ما وقّفت يا معلّم؟'],HIT=['يا زلمة وين عيونك؟!','ولك شوي شوي!','الله ستر!'],
 RIDER=['نزّلني عالدوّار يا معلّم','وطّي المسجّل شوي','الباقي يا كنترول!','يا معلّم افتح الشبّاك','قدّيش ضايل للزرقا؟'];
export const jd=(m)=>(m/100).toFixed(2);
export const rank=(m)=>m<400?'لسا جديد عالخط':m<900?'ماشي حالك يا معلّم':m<1400?'سوّاق خط أبّا عن جد':'ملك خط الزرقا';
// the counters and bubbles; everything comes from the state and the clock, so the film can drive it too
export function hud(now=()=>performance.now()/1000){let n=-1,m=-1,shown=0,sayT=-9,until=-9,ridT=0,idx={},fl=[];const pick=(L,k)=>L[(idx[k]=(idx[k]??-1)+1)%L.length];
 const pop=(t,c='')=>{const p=$('pop');p.textContent=t;p.className=c;void p.offsetWidth;p.classList.add('on')},say=(t,len=1.7,who='')=>{const s=$('say');s.textContent=t;s.className=who;sayT=now();until=sayT+len};
 const fly=(t,c)=>{const e=document.createElement('div');e.className='fly '+c;e.textContent=t;const a=$('hud').getBoundingClientRect(),b=$('cash').getBoundingClientRect();e.style.setProperty('--x0',head0[0]*a.width+'px');e.style.setProperty('--y0',head0[1]*a.height+'px');e.style.setProperty('--x1',b.left-a.left+b.width/2+'px');e.style.setProperty('--y1',b.top-a.top+b.height/2+'px');$('hud').append(e);fl.push([now(),e])};let head0=[.5,.5];
 return{pop,say,tick(G,head,W,H){const t=now();head0=head;if(G.n!=n){n=G.n;$('n').textContent=n}
  if(G.m!=m){if(m>=0&&G.m>m){$('cash').classList.remove('up');void $('cash').offsetWidth;$('cash').classList.add('up')}if(m<0)shown=G.m;m=G.m}shown+=(m-shown)*.22;if(Math.abs(m-shown)<1)shown=m;$('m').textContent=jd(Math.round(shown/5)*5);
  fl=fl.filter(([a,e])=>{if(t-a>.8||t<a){e.remove();return false}return true});
  $('dot').style.right=`calc(${(1-G.time/TIME)*100}% - ${(1-G.time/TIME)*24}*var(--u))`;$('sec').textContent=Math.ceil(G.time);$('sec').classList.toggle('hot',G.time<10);
  let quiet=true;for(const e of G.ev){if(e[0]=='+')fly('+'+jd(+e.slice(1)),'in');else if(e.startsWith('tip'))pop('إكراميّة +'+jd(+e.slice(3)),'tip');else if(e[0]=='-')fly('−'+jd(+e.slice(1)),'out');
   if(e=='cup'){say(pick(FULL,'f'),1.6);quiet=false}else if(e=='coin'){if(t>until-.6){say(pick(UPS,'u'),1.2);quiet=false}}else if(e=='crash'){pop('تصليح!','bad');say(pick(HIT,'h'),1.7);quiet=false}else if(e=='miss'){say(pick(MISS,'m'),1.8);quiet=false}}
  if(quiet&&t>until+.5){const near=G.stops.some(s=>!s.done&&s.x-G.x<40&&s.x-G.x>3);if(near)say(pick(AT,'a'),1.7);else if(G.n>1&&t-ridT>7){ridT=t;say(pick(RIDER,'r'),1.9,'rid')}else say(pick(SAY,'s'),1.7)}
  const s=$('say'),on=t<until&&t>=sayT-1e-6;s.classList.toggle('on',on);const w=s.offsetWidth,rid=s.classList.contains('rid'),x=Math.min(W-w-W*.066,Math.max(8,(rid?head[0]-.3:head[0])*W+4)),y=Math.max(70,head[1]*H-s.offsetHeight-(rid?26:6));s.style.transform=`translate(${x}px,${y}px)`},reset(){n=m=-1;sayT=until=-9;ridT=now();fl.forEach(f=>f[1].remove());fl=[]}}}
