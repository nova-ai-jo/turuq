// The cable car: rope, towers, cabins. A cabin's own space: it travels toward -x, y up, middle of the cabin is 0.
import*as T from'three';import{mergeGeometries as MG}from'./lib/BufferGeometryUtils.js';import{H,Z0,TOWERS,flatY}from'./world.js';import{seated}from'./models.js';
const LT=!!globalThis.LITE;export const S=[[172,flatY+14.5],...TOWERS,[-250,92]],SAG=[1.2,9.5,2.6,1.6],HANG=3.25;
// height of the rope above x
export const rope=x=>{let i=0;while(i<S.length-2&&x<S[i+1][0])i++;const[a,b]=[S[i],S[i+1]],u=Math.min(1,Math.max(0,(a[0]-x)/(a[0]-b[0])));return a[1]+(b[1]-a[1])*u-SAG[i]*4*u*(1-u)};
const box=(w,h,d,x,y,z,rz=0)=>new T.BoxGeometry(w,h,d).rotateZ(rz).translate(x,y,z),cyl=(r0,r1,h,x,y,z,ax='y',n=16)=>{const g=new T.CylinderGeometry(r0,r1,h,n);if(ax=='z')g.rotateX(Math.PI/2);if(ax=='x')g.rotateZ(Math.PI/2);return g.translate(x,y,z)};
const mesh=(l,m,sh=true)=>{const o=new T.Mesh(l.length>1?MG(l):l[0],m);o.castShadow=sh;o.receiveShadow=true;return o};
// rounded cabin skin: a piece of it between two heights and two angles
const prof=[[-1.12,.74],[-1.04,.88],[-.86,.965],[-.3,1],[.3,.99],[.9,.94],[1.06,.86],[1.14,.70]],sc=y=>{for(let i=0;i<prof.length-1;i++)if(y<=prof[i+1][0]){const u=(y-prof[i][0])/(prof[i+1][0]-prof[i][0]);return prof[i][1]+(prof[i+1][1]-prof[i][1])*u}return .7};
const LX=1.34,LZ=1.08,SILL=-.56,pt=(a,y,o)=>{const c=Math.cos(a),s=Math.sin(a),n=5,k=Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(s),n),-1/n),q=sc(y);return[(LX*q+o)*c*k,y,(LZ*q+o)*s*k]};
const skin=(y0,y1,a0,a1,o,ny=10,na=48)=>{const V=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=na;i++)V.push(...pt(a0+(a1-a0)*i/na,y0+(y1-y0)*j/ny,o));for(let j=0;j<ny;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+1,c=a+na+1,d=c+1;I.push(a,c,b,b,c,d)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(V.length/3*2),2));g.setIndex(I);g.computeVertexNormals();return g};
const lid=(y,o,n=64)=>{const s=new T.Shape;for(let i=0;i<n;i++){const p=pt(i/n*6.28318,y,o);s[i?'lineTo':'moveTo'](p[0],-p[2])}return new T.ShapeGeometry(s).rotateX(-Math.PI/2).translate(0,y,0)};
const P2=Math.PI*2,sign=(txt,col)=>{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=col;g.font='700 92px Readex';g.textAlign='center';g.direction='rtl';g.fillText(txt,256,92);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const M={};const mats=()=>M.ok?M:Object.assign(M,{ok:1,steel:new T.MeshStandardMaterial({color:'#a9adb0',metalness:.85,roughness:.38}),dark:new T.MeshStandardMaterial({color:'#17191b',roughness:.55}),trim:new T.MeshStandardMaterial({color:'#c9ccce',metalness:.7,roughness:.3}),inn:new T.MeshStandardMaterial({emissive:'#ffb870',emissiveIntensity:0,color:'#7f8385',roughness:.8}),wood:new T.MeshStandardMaterial({color:'#8a5a34',roughness:.6}),lamp:new T.MeshStandardMaterial({color:'#fff',emissive:'#ffd9a0',emissiveIntensity:0}),glass:new T.MeshPhysicalMaterial({color:'#5f7478',transparent:true,opacity:.09,roughness:.03,metalness:.1,envMapIntensity:2.2,depthWrite:false,side:2}),tower:new T.MeshStandardMaterial({color:'#8e9698',metalness:.55,roughness:.5})});
const G={};
export function cabin(color,riders=[],txt){const m=mats(),o=new T.Group,inside=new T.Group;o.add(inside);
 if(!G.ok){G.ok=1;G.low=MG([skin(-1.12,SILL,0,P2,0,12,96),skin(.88,1.14,0,P2,0,8,96),lid(1.14,0)]);
  // corner posts, doors
  const post=[];for(const q of[0,1,2,3]){const a=Math.PI/4+q*Math.PI/2;post.push(skin(SILL-.02,.90,a-.09,a+.09,.004,10,10))}G.post=MG(post);
  const tr=[skin(SILL-.03,SILL+.02,0,P2,.014,1,96),skin(.86,.90,0,P2,.014,1,96)];for(const s of[1,-1]){tr.push(skin(-1.0,1.0,s*Math.PI/2-.022,s*Math.PI/2+.022,.012,16,2));for(const d of[-.50,.50])tr.push(skin(-1.0,1.0,s*Math.PI/2+d-.018,s*Math.PI/2+d+.018,.012,16,2))}G.trim=MG(tr);
  const flip=g=>{const i=g.index.array;for(let k=0;k<i.length;k+=3){const q=i[k];i[k]=i[k+1];i[k+1]=q}const n=g.attributes.normal;for(let k=0;k<n.array.length;k++)n.array[k]*=-1;return g};G.inn=MG([flip(skin(-1.06,SILL-.01,0,P2,-.05,8,64)),flip(skin(.89,1.08,0,P2,-.05,4,64)),flip(lid(1.07,-.06)),...[0,1,2,3].map(q=>flip(skin(SILL-.01,.89,Math.PI/4+q*Math.PI/2-.095,Math.PI/4+q*Math.PI/2+.095,-.02,10,10))),lid(-1.0,-.05)]);
  G.glass=skin(SILL-.02,.9,0,P2,-.012,8,96);
  G.wood=MG([1,-1].flatMap(s=>[box(1.9,.05,.42,0,-.56,s*.74),box(1.9,.36,.04,0,-.30,s*.955)]));
  G.leg=MG([1,-1].flatMap(s=>[-.8,.8].map(x=>box(.04,.44,.34,x,-.80,s*.74))));
  G.arm=MG([box(.95,.09,.16,0,1.2,0),box(.12,.34,.12,.0,1.36,0),box(.11,1.75,.13,.0,2.2,.0),box(.9,.13,.13,0,3.08,0),cyl(.1,.1,.2,-.36,3.17,0,'z'),cyl(.1,.1,.2,.36,3.17,0,'z'),box(.3,.2,.2,0,3.22,0)]);
  G.lamp=box(1.5,.02,.16,0,1.045,0)}
 const paint=new T.MeshPhysicalMaterial({color,roughness:.32,metalness:.1,clearcoat:LT?0:1,clearcoatRoughness:.06,side:2});
 const glass=mesh([G.glass],m.glass,false);glass.renderOrder=3;glass.receiveShadow=false;o.add(mesh([G.low],paint),mesh([G.post],paint),mesh([G.trim],m.trim),(q=>(q.receiveShadow=false,q))(mesh([G.inn],m.inn)),mesh([G.wood],m.wood),mesh([G.leg],m.dark),mesh([G.arm],m.steel),mesh([G.lamp],m.lamp,false),glass);
 const st=new T.MeshStandardMaterial({map:txt?sign(txt,'#fff'):M.sign??=sign('تلفريك عمّان','#fff'),transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-4});for(const s of[1,-1]){const p=new T.Mesh(new T.PlaneGeometry(.98,.245),st);p.position.set(0,-.735,s*(LZ*.978+.014));p.rotation.set(s*.06,s>0?0:Math.PI,0);o.add(p)}
 riders.forEach((k,i)=>{const s=i%2?-1:1,p=seated(k);p.position.set((i>>1)*.86-.43,-1.0,s*.74);p.rotation.y=s>0?Math.PI:0;inside.add(p)});return{o,glass,name(t){st.map.dispose();st.map=sign(t,'#fff');st.needsUpdate=true}}}
export function line(scene){const m=mats(),N=LT?160:420,hang=[];
 for(const s of[1,-1]){const pts=[];for(let i=0;i<=N;i++){const x=S[0][0]+(S.at(-1)[0]-S[0][0])*i/N;pts.push(new T.Vector3(x,rope(x),Z0+s*2.7))}const r=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),N*2,.032,6),m.dark);r.castShadow=true;scene.add(r);hang.push(r)}
 for(const[x,y]of TOWERS){const g=H(x,Z0)-1,h=y-.35-g,l=[cyl(.42,.85,h,x,g+h/2,Z0,'y',24),box(.5,.5,7.4,x,y+.15,Z0),box(.16,.16,7.4,x-1.6,y+1.15,Z0),box(.16,.16,7.4,x+1.6,y+1.15,Z0)];for(const s of[1,-1]){l.push(box(4.6,.16,.10,x,y-.30,Z0+s*2.95),box(3.6,.06,.7,x,y+1.0,Z0+s*3.4));for(let i=0;i<8;i++)l.push(cyl(.21,.21,.12,x-2.1+i*.6,y-.24,Z0+s*2.7,'z',14));for(const q of[-1.6,1.6])l.push(box(.12,1.1,.12,x+q,y+.6,Z0+s*3.4))}for(let i=0;i<h/.45;i++)l.push(box(.5,.035,.035,x+.9-.1*i*.45/h,g+i*.45,Z0));l.push(cyl(1.5,1.7,1.6,x,g+.9,Z0));scene.add(mesh(l.map(q=>q.index?q:q),m.tower))}
 // the two stations
 const con=new T.MeshStandardMaterial({color:'#b9b1a2',roughness:.9});for(const[x,s]of[[S[0][0]+4,1],[S.at(-1)[0]-4,-1]]){const y=rope(x),g=Math.min(H(x,Z0),y-7),f=y-HANG-1.25;scene.add(mesh([box(15,f-g,12,x+s*5,(f+g)/2,Z0),box(15,.5,12.6,x+s*5,y+3.4,Z0),box(.6,y+3-f,.6,x+s*12,(y+3+f)/2,Z0-5.4),box(.6,y+3-f,.6,x+s*12,(y+3+f)/2,Z0+5.4),box(.6,y+3-f,.6,x+s*4,(y+3+f)/2,Z0-5.4),box(.6,y+3-f,.6,x+s*4,(y+3+f)/2,Z0+5.4)],con),mesh([cyl(2.7,2.7,.35,x+s*4,y+.1,Z0,'y',40),cyl(.5,.5,3,x+s*4,y+1.6,Z0)],m.steel))}
 return hang}
export{M};
