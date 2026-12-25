// A name between bands of cross-stitch motifs, the way the chest panel of a thobe is built: c = colour number (0 empty), o = order of stitching.
export const W=101,H=181;
export async function design(name,{font='Readex',max=70,mh=26,last=false}={}){await document.fonts.load(`700 80px ${font}`,name);
 const c=new Uint8Array(W*H),o=new Uint16Array(W*H),X0=(W-1)/2,Y0=(H-1)/2,put=(x,y,v)=>{if(x>=0&&y>=0&&x<W&&y<H&&!c[y*W+x])c[y*W+x]=v};
 // the name: drawn big, then one stitch wherever ink covers enough of the square
 const S=8,cv=document.createElement('canvas'),x=cv.getContext('2d',{willReadFrequently:true}),h=40;cv.width=W*S;cv.height=h*S;x.direction='rtl';x.textAlign='center';let fs=40*S;const F=()=>{x.font=`700 ${fs}px ${font}`;return x.measureText(name)};let m=F();fs*=Math.min(max*S/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),mh*S/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));m=F();
 x.fillText(name,W*S/2-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,h*S/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);const im=x.getImageData(0,0,W*S,h*S).data;let half=0;
 for(let j=0;j<h;j++)for(let i=0;i<W;i++){let s=0;for(let a=0;a<S;a++)for(let b=0;b<S;b++)s+=im[((j*S+a)*W*S+i*S+b)*4+3];if(s/(S*S*255)>.47){put(i,Y0+(h>>1)-1-j,1);half=Math.max(half,Math.abs(i-X0))}}
 // motifs, all symmetric; (x,y) from the motif's middle
 const star=(cx,cy,R,c1,c2)=>{for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const a=Math.max(Math.abs(x),Math.abs(y)),b=Math.min(Math.abs(x),Math.abs(y)),w=R>>1;if(a+b===0||(a===1&&b===1))put(cx+x,cy+y,c2);else if(b>0&&a>b&&a-b<=w&&b<=w)put(cx+x,cy+y,c1)}};
 const dia=(cx,cy,r,c1,c2,c3=c2)=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.abs(x)+Math.abs(y);if(d===r)put(cx+x,cy+y,c1);else if(d===0)put(cx,cy,c3);else if(d<r-1&&(r<4||d%2===r%2))put(cx+x,cy+y,c2)}};
 const tree=(cx,y,s,c1,c2)=>[0,0,2,1,2,1,2,1,2,1,1,0,0].forEach((n,i)=>{for(let k=-n;k<=n;k++)put(cx+k,y+s*i,i<2||(k===0&&i<10&&i%2)?c2:c1)});
 for(const s of[1,-1]){const Y=d=>Y0+s*d,line=(d,v)=>{for(let i=0;i<W;i++)put(i,Y(d),v)},zig=(d,a,b,t)=>{for(let i=0;i<W;i++){const z=Math.abs((((i-X0)%6)+6)%6-3);put(i,Y(d+z),z===3?a:z===0?t:b)}};
  line(18,1);zig(20,3,2,4);line(25,1);
  for(let k=-3;k<=3;k++){star(X0+k*18,Y(34),7,k%2?2:1,3)}for(let k=-3;k<3;k++){const cx=X0+k*18+9;dia(cx,Y(34),2,3,4);dia(cx,Y(29),1,1,1,4);dia(cx,Y(39),1,1,1,4)}
  line(43,1);for(let i=0;i<W;i++)if((i-X0)%2===0)put(i,Y(45),3);line(47,1);
  for(let k=-6;k<=6;k++)tree(X0+k*8,Y(49),s,k%2?2:1,3);for(let k=-7;k<7;k++){dia(X0+k*8+4,Y(59),1,3,3,4);dia(X0+k*8+4,Y(51),1,1,1,3)}
  line(63,1);zig(65,4,3,2);line(70,1);
  for(let k=-4;k<=4;k++)dia(X0+k*14,Y(78),6,1,2,3);for(let k=-4;k<4;k++){dia(X0+k*14+7,Y(73),1,4,4,3);dia(X0+k*14+7,Y(83),1,4,4,3)}line(86,1)}
 // a short name leaves room beside it
 const room=42-half;if(room>=15)for(const t of[1,-1]){const cx=X0+t*(half+Math.round(room/2)+1);star(cx,Y0,5,2,3);dia(cx,Y0+10,2,3,4);dia(cx,Y0-10,2,3,4)}
 // order: the name from right to left, column by column; then the borders growing out from the middle
 const list=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=c[j*W+i];if(v)list.push([i,j,v,Math.abs(j-Y0)<17&&Math.abs(i-X0)<=half])}
 const key=([i,j,,n])=>n?(last?1e8:0)-i*1000+(i%2?j:-j):1e6+Math.abs(j-Y0)*70+Math.abs(i-X0)*60;list.sort((a,b)=>key(a)-key(b));list.forEach(([i,j],k)=>o[j*W+i]=k);
 return{w:W,h:H,c,o,list,total:list.length,name:list.filter(l=>l[3]).length}}
