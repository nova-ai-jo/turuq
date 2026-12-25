// The stitching itself: how many legs are sewn at time t, where the needle is, and where the camera looks.
import{W,H}from'./design.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,S=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k)},add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),mx3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
export const COL={thread:['#9e0f1c','#b9481a','#b5741f','#2a5f45'],black:'#17151a',linen:'#e4d9c4'};
export function film(d,{sew=5.4,grow=2.3,r0=1.25,from=0}={}){const legs=d.name*2,END=sew+grow;
 // legs sewn: a slow hand first, then faster and faster, and exactly the whole name at t = sew
 let lo=.01,hi=6;for(let i=0;i<50;i++){const g=(lo+hi)/2;from+r0/g*(Math.exp(g*sew)-1)<legs?lo=g:hi=g}const g=lo,q=t=>t<=0?from:t<sew?from+r0/g*(Math.exp(g*t)-1):legs+(d.total*2-legs)*(1-(1-cl((t-sew)/grow))**1.7),rate=t=>r0*Math.exp(g*Math.min(t,sew));
 const at=l=>{const s=d.list[cl(Math.floor(l/2),0,d.name-1)];return[s[0]+.5,s[1]+.5]};
 const look=t=>{let x=0,y=0,w=0;for(let i=-12;i<=12;i++){const k=Math.exp(-i*i/60),p=at(q(cl(t+i*.045,0,sew-.01)));x+=p[0]*k;y+=p[1]*k;w+=k}return[x/w,y/w]};
 const LN=5.2,UP=nrm([.26,-.34,1]),DN=nrm([.42,.30,.95]);
 // one leg: up through the first hole, over, and down through the second
 const needle=t=>{const l=q(t),leg=Math.floor(l),u=l-leg,s=d.list[Math.floor(leg/2)],k=leg%2,o=[s[0],s[1],0],A=add(o,k?[.93,.07,0]:[.07,.07,0]),B=add(o,k?[.07,.93,0]:[.93,.93,0]);let tip,dir,f=0;
  if(u<.36){const h=(1-(1-u/.36)**2)*(LN+1.6);dir=UP.map(v=>-v);tip=add(A,UP,h)}
  else if(u<.68){const k2=S(.36,.68,u),a=Math.PI*k2,side=nrm([.8,.5,0]);const m0=add(A,UP,1.6+LN/2),m1=add(B,DN,1.1+LN/2),mid=mx3(m0,m1,k2);mid[2]+=Math.sin(a)*.8;const e0=UP.map(v=>-v);dir=nrm(e0.map((v,i)=>v*Math.cos(a/2)**2+DN[i]*Math.sin(a/2)**2+side[i]*Math.sin(a)*.9));tip=add(mid,dir,-LN/2);f=.25*k2}
  else{const k2=(u-.68)/.32;tip=add(B,DN,mix(1.1,-LN-.3,k2**1.3));dir=DN;f=mix(.25,1,k2**1.6)}
  const eye=add(tip,dir,LN),st=mx3(A,B,f);st[2]=.22;let th=null;if(eye[2]>-.2){const sag=u<.36?.9:mix(1.5,.2,S(.36,1,u)),c=mx3(st,eye,.5);c[2]=Math.max(.25,c[2]*.45);c[0]+=sag;c[1]-=sag*.5;const e=add(tip,dir,LN*.93);th=Array.from({length:9},(_,i)=>{const v=i/8;return st.map((_,j)=>(1-v)**2*st[j]+2*v*(1-v)*c[j]+v*v*e[j])})}
  return{P:(leg+f)/2,tip,eye,th,tc:s[2]}};
 const state=t=>{const p=look(t),D=Math.exp(t<sew?mix(Math.log(13.5),Math.log(120),S(.9,sew+.5,t)*1.0):mix(mix(Math.log(13.5),Math.log(120),S(.9,sew+.5,t)),Math.log(262),S(sew,END+.3,t))),c=S(sew*.68,sew+.35,t),bx=mix(p[0],(p[0]+d.list[0][0])/2,.8*S(sew*.25,sew*.6,t)),a=[mix(bx,W/2,c),mix(p[1]+.4,H/2,c),0];
  const tilt=mix(.62,.0,S(sew*.5,END+.2,t)),yaw=mix(.30,0,S(sew*.4,END,t));a[0]+=D*.01;const eye=[a[0]+D*yaw*.7,a[1]-D*tilt,D*Math.sqrt(1-tilt*tilt*.6)];const out={eye,at:a,foc:1.75};
  const r=rate(t);if(t<sew&&r<30&&q(t)<d.name*2-1){const n=needle(t);Object.assign(out,{P:n.P,needle:[n.tip,n.eye],thread:n.th,tc:n.tc,on:1-S(18,30,r)})}else out.P=q(t)/2;if(t>=END)out.P=d.total+1;return out};
 return{END,q,state,rate,opt:(t,n)=>({n,ap:mix(.30,0,S(1.2,sew,t))*1,vig:.42})}}
