// Sand pouring, made on the spot: soft hiss that rises as the bottle fills, a clink, and a cork.
export function sound(){const C=new(window.AudioContext||webkitAudioContext),out=C.createMediaStreamDestination(),m=C.createGain();m.gain.value=.8;m.connect(C.destination);m.connect(out);let live=[];const sr=C.sampleRate;
 const mk=(len,f)=>{const b=C.createBuffer(1,sr*len|0,sr),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=f(i/sr,i);return b};
 const hiss=mk(3,()=>(Math.random()*2-1)*(.35+.65*(Math.random()>.985?2.2:.5))*.5);
 const clink=mk(1.4,t=>[2310,3870,5420,7130].reduce((a,f,i)=>a+Math.sin(6.283*f*t)*Math.exp(-t*(5+i*4))/(i+1.5),0)*.35);
 const cork=mk(.3,t=>(Math.sin(6.283*(230-260*t)*t)*Math.exp(-t*26)+(Math.random()*2-1)*.25*Math.exp(-t*60))*.8);
 const D=146.83,ks=(f,len=2.4)=>{const N=Math.round(sr/f),r=Array.from({length:N},()=>Math.random()*2-1);let p=0;for(let k=0;k<3;k++)for(let i=1;i<N;i++)r[i]=(r[i]+r[i-1])/2;return mk(len,()=>{const v=r[p],q=(p+1)%N;r[p]=(r[p]*.5+r[q]*.5)*.9965;p=q;return v*1.6})},sc=[0,2,3,5,7,8,10,12].map(n=>ks(D*2**(n/12)));
 const go=(b,t,v,to)=>{const s=C.createBufferSource(),g=C.createGain();s.buffer=b;g.gain.value=v;s.connect(g).connect(to||m);s.start(t);live.push(s);return[s,g]};
 return{C,stream:out.stream,stop(){live.forEach(s=>{try{s.stop()}catch{}});live=[]},play(P,END,t0){const f=C.createBiquadFilter(),s=C.createBufferSource(),g=C.createGain();f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(2300,t0);f.frequency.linearRampToValueAtTime(5200,t0+P);s.buffer=hiss;s.loop=true;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.22,t0+.25);g.gain.setValueAtTime(.22,t0+P-.25);g.gain.linearRampToValueAtTime(0,t0+P+.1);s.connect(f).connect(g).connect(m);s.start(t0);s.stop(t0+P+.3);live.push(s);
  go(clink,t0+P+.12,.10);go(cork,t0+P+1.12,.5);[[0,0],[.9,4],[1.8,3],[2.4,2],[3.3,4],[4.2,5],[4.8,4],[5.7,3],[6.6,2],[7.2,1],[8.1,2],[8.9,4],[9.8,0]].forEach(([a,n])=>go(sc[n],t0+a,.20))}}}
