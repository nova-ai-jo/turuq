// one night as a short film on the canvas: today's sky turns back to the date, then its names and facts appear
import{phase}from'./sky.js';import{jordan}from'./astro.js';
export const MON=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'],LEN=9,ROLL=4.2;
const cl=x=>Math.min(1,Math.max(0,x)),E=(a,b,t)=>1-(1-cl((t-a)/(b-a)))**3,IO=(a,b,t)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)};
const list=a=>a.length<2?a[0]||'':a.slice(0,-1).join('، ')+' و'+a.at(-1);
export function night(S,{y,m,d,h=21}){const next=h<12?1:0,q=new Date(Date.UTC(y,m-1,d+next)),ms=jordan(q.getUTCFullYear(),q.getUTCMonth()+1,q.getUTCDate(),h),st=S.set(ms),now=Date.now(),mo=st.m,pl=st.pl.filter(p=>p.alt>5&&p.n!=='عطارد').map(p=>p.n);
 const facts=[mo.lit<.02?'القمر كان محاق، ليلة عتمة':`${phase(mo.age)}، مضوي ${Math.round(mo.lit*100)}%`,...(mo.lit>=.02&&mo.alt<1?['وما كان طالع بهالساعة']:[]),pl.length?`وبالسما: ${list(pl)}`:'وما كان في كواكب باينة',`مرّ عليها ${Math.max(0,Math.floor((now-ms)/864e5)).toLocaleString('en-US')} ليلة`];
 const from=new Date(now),y0=from.getFullYear(),title=`${d} ${MON[m-1]} ${y}`;
 const txt=(t,Y,px,o,{wt=600,col='#fff'}={})=>{if(o<=0)return;const x=S.x,k=S.scale;x.direction='rtl';x.textAlign='center';let f=px;x.font=`${wt} ${f*k}px Readex`;const w=x.measureText(t).width,mx=S.cv.width*.86;if(w>mx){f*=mx/w;x.font=`${wt} ${f*k}px Readex`}x.globalAlpha=o;x.shadowColor='#02040ad0';x.shadowBlur=22*k;x.fillStyle=col;x.fillText(t,S.cv.width/2,Y*S.cv.height/1920);x.fillText(t,S.cv.width/2,Y*S.cv.height/1920);x.shadowBlur=0;x.globalAlpha=1};
 // turn: 1.25 days of sky, eased; 1 at the start, 0 when we arrive
 const back=t=>1.25*(1-IO(.25,ROLL,t));
 return{ms,st,facts,title,txt,back,film(t,{head=1,lines=1,facts:ff=1,roll=1}={}){const b=roll?back(t):0,v=roll?back(t-1/50)-b:0,k=1-b/1.25,l=E(ROLL+.1,ROLL+1.3,t)*lines;
   S.render(t,{back:b,vel:v>2e-4?v:0,lines:l,names:l,keepTop:head?.26:.12,keepBottom:ff?(1532-(facts.length-1)*66-62)/1920:1});
   if(head){const a=E(ROLL-.5,ROLL+.2,t);if(k<1&&roll)txt(String(Math.round(y0+(y-y0)*k)),392,170*(1),1-IO(ROLL-.45,ROLL-.1,t),{wt:700});txt('السما فوق وادي رم، ليلة',296,46,a,{wt:500,col:'#dfe7f7'});txt(title,392,86,a,{wt:700,col:'#ffe2ae'})}
   if(ff)facts.forEach((f,i)=>txt(f,1532-(facts.length-1-i)*66,46,E(ROLL+1+i*.45,ROLL+1.6+i*.45,t),{wt:600}))}}}
