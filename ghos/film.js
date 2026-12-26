// one breath: half in the air, then down to the airliner, along its side, round to the pilots' windows
import*as T from'three';export const END=13.4;
const cub=(K,t)=>{let i=1;while(i<K.length-3&&K[i+1][0]<t)i++;const[a,b,c,d]=[K[i-1],K[i],K[i+1],K[i+2]],h=c[0]-b[0],u=Math.min(1,Math.max(0,(t-b[0])/h)),u2=u*u,u3=u2*u;return b[1].map((_,j)=>{const m1=(c[1][j]-a[1][j])/(c[0]-a[0])*h,m2=(d[1][j]-b[1][j])/(d[0]-b[0])*h;return(2*u3-3*u2+1)*b[1][j]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*c[1][j]+(u3-u2)*m2})};
export function film(B){const w=(x,y,z)=>B.PL(x,y,z).toArray();
 const P=[[-1,[23.5,.16,47]],[0,[23,.05,45.6]],[.75,[22.6,.02,44.4]],[1.3,[22,-1.1,42.6]],[2.1,[20.5,-4.8,38]],[3.0,w(38,3.4,5.5)],[4.2,w(29.5,1.6,7.2)],[5.6,w(19,.9,8.6)],[7,w(24,1.0,8.2)],[8.4,w(33,1.7,3.6)],[10,w(34.5,2.0,0)],[13.4,w(33.5,2.1,-.6)],[15,w(33.5,2.1,-.6)]];
 const L=[[-1,[6,-8.6,12]],[0,[6,-9.2,12]],[.75,[6,-9.8,12]],[1.3,[6,-11.4,12]],[2.1,w(18,.8,0)],[3.0,w(17,-.2,1)],[4.2,w(12,-.9,3)],[5.6,w(9,-.8,2)],[7,w(17,.2,0)],[8.4,w(22,.4,0)],[10,w(22,.9,0)],[13.4,w(22,.9,0)],[15,w(22,.9,0)]];
 return t=>({p:new T.Vector3(...cub(P,t)),l:new T.Vector3(...cub(L,t)),fov:80,dip:.95,roll:.05*Math.sin(t*.7),ray:1})}
