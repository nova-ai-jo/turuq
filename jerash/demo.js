// the scripted visit: point, press, sit, the wall lights up, look around, then the last row
export const make=A=>{const{seats,seatAt,seatPos,seatPose,rowsPose,PLAN,fly,px,wmid,LOW,UP,D,H,V,cl,mix,io,sm,wname,seatName,cam}=A;
const W1=[0,1],W2=[1,3],S1=seatAt(W1,5,9),S2=seatAt(W2,12,8);
const wp=w=>{const t=w[0]?UP:LOW,a=wmid(w),r=t.r+t.n*D*.5;return V(Math.cos(a)*r,t.y+t.n*H*.5,Math.sin(a)*r)},sp=id=>seatPos(id).p;
const HW=[[0,[1,6]],[.5,[1,4]],[.95,[0,3]],[1.4,[0,2]],[1.85,[0,1]]],HS=[4.25,4.5,4.75,5,5.25].map((t,i)=>[t,seatAt(W1,[10,8,9,7,5][i],[3,14,6,12,9][i])]),HW2=[[17.35,[0,2]],[17.8,[1,2]],[18.25,[1,3]]],HS2=[20.0,20.25,20.5].map((t,i)=>[t,seatAt(W2,[6,9,12][i],[4,11,8][i])]);
const C=[2.55,5.75,15.3,18.6,20.95],F=[1.75,2.0,1.75,1.6,2.1];
const at0=w=>{cam.position.copy(PLAN.p);cam.quaternion.copy(PLAN.q);cam.fov=PLAN.f;cam.updateProjectionMatrix();cam.updateMatrixWorld();const T=w[0]?UP:LOW,r=T.r+T.n*D*.5,a=wmid(w),row=Math.floor((r-T.r)/D);return px(V(Math.cos(a)*r,T.y+(row+1)*H,Math.sin(a)*r))};let C1=null,C2=null;
const last=(L,t)=>{let i=-1;while(i+1<L.length&&L[i+1][0]<=t)i++;return i};
return t=>{C1??=at0(W1);C2??=at0(W2);const s={head:1};let c=PLAN;const yaw=t<C[2]?mix(0,1.15,io((t-10.9)/1.3))-mix(0,2.1,io((t-12.4)/1.5))+mix(0,.95,io((t-14.1)/.9)):0,pit=t<C[2]?.13*Math.sin(cl((t-10.9)/3.9)*Math.PI):0;
 if(t<C[0])c=PLAN;else if(t<C[1])c=fly(PLAN,rowsPose(W1),(t-C[0])/F[0]);else if(t<C[2])c=t<C[1]+F[1]?fly(rowsPose(W1),seatPose(S1),(t-C[1])/F[1],1.2):seatPose(S1,yaw,pit);else if(t<C[3])c=fly(seatPose(S1),PLAN,(t-C[2])/F[2]);else if(t<C[4])c=fly(PLAN,rowsPose(W2),(t-C[3])/F[3]);else c=t<C[4]+F[4]?fly(rowsPose(W2),seatPose(S2),(t-C[4])/F[4],1.4):seatPose(S2,Math.sin((t-C[4]-F[4])*.5)*.07,.03);
 s.c=c;cam.position.copy(c.p);cam.quaternion.copy(c.q);cam.fov=c.f;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 // the hand moves over the stones themselves, so what lights up is always what lies under it
 const TW=w=>w[0]?UP:LOW,polar=(L,of,ease)=>{const i=Math.max(0,last(L,t)),a=of(L[i][1]),n=L[i+1];if(!n)return a;const b=of(n[1]),k=io((t-(n[0]-ease))/ease);return a.map((v,j)=>mix(v,b[j],k))};
 const surf=(r,th)=>{const T=r<UP.r-.5?LOW:UP,row=Math.max(0,Math.min(T.n-1,Math.floor((r-T.r)/D)));return{T,row,p:V(Math.cos(th)*r,T.y+(row+1)*H,Math.sin(th)*r)}};
 const wof=w=>[TW(w).r+TW(w).n*D*.5,wmid(w)],sof=id=>{const q=seats[id>>1];return[q.r+.3,q.th+(id%2?.25:-.25)*q.da]};
 let cur=null;const mid={x:960,y:640},btn={x:732,y:1098};
 const plan=(L,end)=>{const[r,th]=polar(L,wof,.3),f=surf(r,th),w=[f.T==UP?1:0,Math.min(f.T.w-1,Math.floor((th-.02)/(Math.PI-.04)*f.T.w))];s.w=w;s.wa=1-sm(end+.1,end+.6,t);cur=px(f.p);if(t<end+.12)s.tip={h:`${wname(w)}<small>${f.T.n} صف</small>`,...cur}};
 const rows=(L,w,end)=>{s.w=w;if(t<L[0][0]-.22){cur=mid;return}const[r,th]=polar(L,sof,.18),f=surf(r,th);cur=px(f.p);if(t<L[0][0]){const k=io((t-L[0][0]+.22)/.22);cur={x:mix(mid.x,cur.x,k),y:mix(mid.y,cur.y,k)};return}
  let best=-1,bd=9;seats.forEach((q,i)=>{if(q.tier==w[0]&&q.w==w[1]&&q.row==f.row){const e=Math.abs(q.th-th);if(e<bd){bd=e;best=i*2+(th>q.th?1:0)}}});s.hov=best;s.ha=1-sm(end+.15,end+.7,t);if(t<end+.1)s.tip={h:`${seatName(best)}<small>اكبس عشان تقعد</small>`,...cur}};
 if(t<C[0]+.05)plan(HW,C[0]);else if(t<C[1]+.75){rows(HS,W1,C[1]);if(t<C[0]+1.48){const h=C1,k=io((t-C[0]-.1)/1.35);cur={x:mix(h.x,mid.x,k),y:mix(h.y,mid.y,k)};s.wa=1-sm(C[0]+.1,C[0]+.7,t);s.w=W1;}if(t>C[1]+.1){cur=null}}
 else if(t<C[2]+.2){s.sel=S1;s.bar=sm(7.7,8.1,t)*(1-sm(C[2]+.05,C[2]+.2,t));s.dim=sm(7.7,8.3,t);s.show=cl((t-8.45)/2.6);if(t>14.4){const k=io((t-14.45)/.7);cur={x:mix(1050,btn.x,k),y:mix(820,btn.y,k)}}s.head=1-sm(7.8,8.3,t)*.0}
 else if(t<C[3]+.05){s.dim=1-sm(C[2]+.2,C[2]+1.4,t);s.show=1-sm(C[2],C[2]+.8,t);if(t>17.05)plan(HW2,C[3])}
 else if(t<C[4]+.75){rows(HS2,W2,C[4]);if(t<C[3]+1.18){const k=io((t-C[3]-.1)/1.05);cur={x:mix(C2.x,mid.x,k),y:mix(C2.y,mid.y,k)};s.w=W2;s.wa=1-sm(C[3]+.1,C[3]+.7,t)}if(t>C[4]+.1)cur=null}
 else{s.sel=S2;s.bar=sm(23.1,23.5,t);s.dim=sm(22.4,23,t);s.show=cl((t-22.7)/1.3)}
 if(cur){let k=0;for(const x of C)k=Math.max(k,Math.exp(-(((t-x)/.09)**2)));s.cur={...cur,k}}A.draw(s,t)}};
