// One bottle from the first grain to the cork.
const cl=x=>Math.min(1,Math.max(0,x)),IO=(a,b,t)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
export const POUR=8.6,END=11.2;
export const fillAt=t=>{const x=cl(t/POUR);return .97*(.62*x+.38*x*x*(3-2*x))+.0};
export function state(t){const f=fillAt(t),a=mix(.46,-.07,IO(0,END,t)),close=IO(.2,1.6,t)*(1-IO(4.6,8.2,t)),d=mix(mix(5.6,4.75,IO(5,END,t)),3.25,close),h=.05+f*1.5,ay=mix(1.22,h+.10,close);
 const up=IO(POUR+.05,POUR+.75,t),ck=IO(POUR+.55,POUR+1.15,t);
 return{t,fill:f,cam:[Math.sin(a)*d,ay+mix(.42,.5,close),Math.cos(a)*d],at:[0,ay,0],zoom:mix(2.62,2.9,close),fun:up*up*2.2+(t>POUR+.9?9:0),cork:t<POUR+.5?9:(1-ck)**2*1.7,pouring:t<POUR}}
