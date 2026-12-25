// the real sky over Wadi Rum at one moment, drawn over a real photo of its mountains
import{PLACE,jd as JD,altaz,prec,moon,sun,planets}from'./astro.js';
const R=Math.PI/180,{sin,cos,sqrt,max,min,atan2,asin,hypot}=Math,cl=(x,a=0,b=1)=>min(b,max(a,x)),dir=(alt,az)=>[cos(alt*R)*sin(az*R),cos(alt*R)*cos(az*R),sin(alt*R)],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(...a)||1;return a.map(x=>x/l)};
const eqv=(ra,de)=>[cos(de*R)*cos(ra*R),cos(de*R)*sin(ra*R),sin(de*R)];
const img=u=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=u});
const PC={'الزهرة':[1,.97,.88,-4.2],'المشتري':[1,.93,.8,-2.4],'المريخ':[1,.62,.4,.2],'زحل':[1,.88,.66,.6],'عطارد':[1,.9,.8,.3]};
const VQ=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0,1);}`;
// background: air + Milky Way + mountains. All directions are x east, y north, z up
const FB=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 S,C;uniform float K,HZ,W,mw,ml,tw,ty,only;uniform vec3 cz;uniform mat3 V,G;uniform vec3 sd,md;uniform sampler2D M,L,A;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 px=(vec2((v.x*.5+.5)*S.x,(.5-v.y*.5)*S.y)-cz.yz)/cz.x,q=vec2(px.x-C.x,C.y-px.y)/K;float r=dot(q,q);vec3 e=vec3(4.*q,4.-r)/(4.+r);vec3 d=V*e;float up=max(d.z,0.);
 vec3 g=G*d;vec2 u=vec2(.5-atan(g.y,g.x)/6.2831853,.5-asin(clamp(g.z,-1.,1.))/3.1415927);vec3 m=textureLod(M,u,0.).rgb;m=pow(max(m-.032,0.),vec3(1.12))*vec3(1.02,1.,1.08);
 float air=exp(-up*5.);float ext=smoothstep(0.,.42,up);
 vec3 c=mix(vec3(.010,.017,.040),vec3(.034,.046,.075),air)+vec3(.030,.022,.012)*exp(-up*13.);
 c+=m*mw*(.18+.82*ext)*.80;
 float a=max(dot(d,md),0.);c+=ml*(vec3(.020,.034,.066)*(.6+.8*air)+vec3(.16,.19,.24)*pow(a,60.)+vec3(.07,.09,.13)*pow(a,9.));
 float t=max(dot(normalize(vec3(d.xy,.02)),normalize(vec3(sd.xy,.02))),0.);c+=tw*(vec3(.45,.20,.09)*exp(-up*7.)*pow(t,3.)+vec3(.03,.06,.13)*(.4+air));
 // mountains: photo keeps its shape, light becomes night light
 float iw=S.y*.96,ih=iw*.58;vec2 l=vec2((px.x-S.x*.5)/iw+.468,(px.y-HZ)/ih+.4626);if(l.y>0.){float al=texture(A,clamp(l,vec2(.001),vec2(.999))).r;if(l.x<0.||l.x>1.)al=l.y>.46?1.:0.;vec3 b=pow(texture(L,clamp(l,vec2(.001),vec2(.999))).rgb,vec3(1.5));float y=dot(b,vec3(.3,.55,.15));vec3 n=mix(vec3(y),b,.62);
  float sand=smoothstep(.42,.55,l.y);vec3 nl=vec3(.125,.134,.172)*(1.+.25*mw)+ml*vec3(.30,.345,.44)+tw*vec3(.4,.26,.2);n*=nl*mix(1.05,.60,sand);n*=1.-.55*smoothstep(.62,1.08,l.y);n+=vec3(.010,.015,.027)*(1.-sand);if(only>.5){n=pow(1.-exp(-n*1.9),vec3(.80))+(h(px+ty)-.5)/90.;o=vec4(max(n,0.)*al,al);return;}}
 if(only>.5){o=vec4(0);return;}
 c=1.-exp(-c*1.9);c+=(h(px+ty)-.5)/90.;o=vec4(pow(max(c,0.),vec3(.80)),1);}`;
const VS=`#version 300 es
in vec3 s;in vec4 c;uniform mat3 T,V;uniform vec2 S,C;uniform float K,Z,lim,tt,dim;uniform vec3 cz;out vec4 k;out float big;
void main(){vec3 d=T*s;vec3 e=d*V;float up=d.z;float f=2.*K/(1.+e.z);vec2 p=vec2(C.x+e.x*f,C.y-e.y*f)*cz.x+cz.yz;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);
 float mg=c.w+.28/max(up+.06,.06)-.28;float fl=pow(10.,-.4*(mg-lim));float w=.82+.18*sin(tt*(5.+3.*fract(s.x*91.))+s.y*700.)*exp(-up*1.2);
 float a=clamp(pow(fl,.62)*w,0.,1.)*dim;float sz=1.75+1.9*pow(max(fl,0.),.27);big=sz;gl_PointSize=(sz+2.)*Z*(1.+step(.99,a)*.9);if(up<0.||e.z<-.6)gl_Position=vec4(9.,9.,9.,1.);k=vec4(c.rgb,a);}`;
const FS=`#version 300 es
precision highp float;in vec4 k;in float big;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);float core=exp(-r*9.),hal=exp(-r*2.6)*.20*smoothstep(3.,7.,big);vec3 c=mix(k.rgb,vec3(1),core*.55);o=vec4(c*(core*1.25+hal)*k.a*smoothstep(1.,.6,r),0);}`;
const FM=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 S,mp;uniform float mr,on,ex;uniform vec3 su,nn;uniform sampler2D T;
void main(){vec2 px=vec2((v.x*.5+.5)*S.x,(.5-v.y*.5)*S.y),q=vec2(px.x-mp.x,mp.y-px.y)/mr;float r=dot(q,q);if(r>1.06){o=vec4(0);return;}float z=sqrt(max(0.,1.-r));vec3 n=vec3(q,z);
 vec2 N=nn.xy;vec2 E=vec2(N.y,-N.x);float y=dot(q,N),x=dot(q,E);vec2 uv=vec2(.5+atan(x,z)/6.2831853,.5-asin(clamp(y,-1.,1.))/3.1415927);vec3 t=pow(textureLod(T,uv,0.).rgb,vec3(1.35))*ex;
 float l=smoothstep(-.02,.20,dot(n,su));float a=smoothstep(1.04,.97,r)*on;o=vec4(t*vec3(1.,.97,.90)*l*1.15*a,a*smoothstep(0.,.35,l));}`;
export async function sky(cv,{w=1080,h=1920,base='./',trail=44}={}){
 const[D,L,A,M,Tm]=await Promise.all([fetch(base+'img/sky.json').then(r=>r.json()),...['rum.jpg','rum-mask.jpg','mw.jpg','moon.jpg'].map(f=>img(base+'img/'+f))]);
 await Promise.all(['600 40px Readex','700 40px Readex','400 40px Readex'].map(f=>document.fonts.load(f,'سما 1')));
 const gc=document.createElement('canvas'),g=gc.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:true});if(!g)throw Error('webgl2');const x=cv.getContext('2d');
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},pr=(a,b)=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,a));g.attachShader(p,sh(g.FRAGMENT_SHADER,b));g.linkProgram(p);const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const n=g.getActiveUniform(p,i).name;u[n]=g.getUniformLocation(p,n)}return{p,u}};
 const B=pr(VQ,FB),P=pr(VS,FS),O=pr(VQ,FM);
 const tex=(i,n,wr)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,wr?g.REPEAT:g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)};tex(M,0,1);tex(L,1);tex(A,2);tex(Tm,3,1);
 const qv=g.createVertexArray();g.bindVertexArray(qv);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);for(const q of[B,O]){const l=g.getAttribLocation(q.p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0)}
 const mk=(n,dyn)=>{const v=g.createVertexArray(),b=g.createBuffer();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,b);const s=g.getAttribLocation(P.p,'s'),c=g.getAttribLocation(P.p,'c');g.enableVertexAttribArray(s);g.enableVertexAttribArray(c);g.vertexAttribPointer(s,3,g.FLOAT,false,28,0);g.vertexAttribPointer(c,4,g.FLOAT,false,28,12);return{v,b}};
 const tint=b=>{const t=cl((b+.3)/1.9);return t<.33?[.72+.28*t/.33,.82+.16*t/.33,1]:[1,.98-.30*(t-.33)/.67,1-.52*(t-.33)/.67]};
 const sb=mk(),pb=mk();g.bindBuffer(g.ARRAY_BUFFER,sb.b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(D.s.flatMap(([a,d,m,b])=>[...eqv(a/100,d/100),...tint(b/100),m/100])),g.STATIC_DRAW);
 const I=new Float32Array([1,0,0,0,1,0,0,0,1]);
 // stars at J2000 -> ground directions, columns
 const turn=j=>{const c=[[0,0],[90,0],[0,90]].map(([r,d])=>{const[a,b]=prec(r,d,j),[al,az]=altaz(a,b,j);return dir(al,az)});return new Float32Array(c.flat())};
 const GAL=[[-.0548755604,-.8734370902,-.4838350155],[.4941094279,-.4448296300,.7469822445],[-.8676661490,-.1980763734,.4559837762]];
 let W,H,K,HZ,cx,cy,VC,scale;const size=(a,b)=>{W=a;H=b;gc.width=cv.width=a;gc.height=cv.height=b;scale=min(a/1080,b/1500);HZ=b*.846;cx=a/2;K=b*.60;g.viewport(0,0,a,b)};size(w,h);
 const mc=document.createElement('canvas');mc.width=200;mc.height=116;const mx=mc.getContext('2d',{willReadFrequently:true});mx.drawImage(A,0,0,200,116);const md=mx.getImageData(0,0,200,116).data,RG=Array.from({length:200},(_,i)=>{for(let y=0;y<116;y++)if(md[(y*200+i)*4]>128)return y/116;return .46});
 const rock=X=>{const iw=H*.96,l=(X-W/2)/iw+.468;return HZ+(RG[cl(Math.round(l*200),0,199)]-.4626)*iw*.58};
 const TILT=41;let az0=180;const look=az=>{az0=az;const f=dir(TILT,az),r=dir(0,az+90),u=cross(r,f);VC=[r,u,f];cy=HZ-2*K*Math.tan(TILT*R/2)};look(180);
 const proj=d=>{const e=VC.map(v=>dot(v,d));if(e[2]<-.5)return null;const f=2*K/(1+e[2]);return[cx+e[0]*f,cy-e[1]*f,e]};
 let S=null;
 const at=ms=>{const j=JD(ms),m=moon(j),s=sun(j),[sa,sz]=altaz(s.ra,s.de,j),pl=planets(j).map(p=>({...p,d:dir(p.alt,p.az),c:PC[p.n]}));
  return{j,T:turn(j),m:{...m,d:dir(m.alt,m.az)},s:{alt:sa,az:sz,d:dir(sa,sz)},pl}};
 const set=ms=>{S=at(ms);S.ms=ms;
  // face the Moon if it is up, else the brightest planet that is up, else the south
  const up=S.pl.filter(p=>p.alt>10&&p.alt<78).sort((a,b)=>a.c[3]-b.c[3])[0];const tgt=S.m.alt>7&&S.m.alt<76?S.m:up;let c=0,al=0;if(tgt){const w=S.pl.filter(p=>p.alt>7&&p.alt<60&&p.n!=='عطارد').map(p=>[((p.az-tgt.az+540)%360)-180,p.alt]).filter(([a])=>Math.abs(a)<22);const xs=[0,...w.map(q=>q[0])];c=(min(...xs)+max(...xs))/2;al=min(tgt.alt,...w.map(q=>q[1]))}S.face=tgt?tgt.az+c-(al<30?(c?9:16):0):180;look(S.face);return S};
 const label=(t,X,Y,px,al,col='#fff',wt=600)=>{x.font=`${wt} ${px*scale}px Readex`;x.globalAlpha=al;x.lineWidth=5*scale;x.strokeStyle='#05080fb0';x.lineJoin='round';x.strokeText(t,X,Y);x.fillStyle=col;x.fillText(t,X,Y);x.globalAlpha=1};
 // back: days before the moment still to turn; o: lines, names, tag 0..1
 const render=(t=0,{back=0,vel=0,lines=1,names=1,moonZ=1,moonAt=null,dark=1,keepTop=.12,keepBottom=1,cam=[1,0,0]}={})=>{if(!S)return;const now=back?at(S.ms+back*864e5):S,m=now.m,up=cl((m.alt+1)/6),ml=up*m.lit**1.5*(back?.5:1),tw=cl((now===S?S.s.alt+18:0)/12),mw=(1-.86*cl(ml*1.4))*(1-tw*.8);
  g.disable(g.BLEND);g.useProgram(B.p);let u=B.u;const V=new Float32Array(VC.flat()),U=(q,n,...a)=>g['uniform'+a.length+'f'](q.u[n],...a);
  // ground direction -> J2000 -> galactic
  const inv=[0,1,2].map(i=>[now.T[i*3],now.T[i*3+1],now.T[i*3+2]]),G=[];for(let c=0;c<3;c++)for(let r=0;r<3;r++)G[c*3+r]=GAL[r][0]*inv[0][c]+GAL[r][1]*inv[1][c]+GAL[r][2]*inv[2][c];
  U(B,'S',W,H);U(B,'C',cx,cy);U(B,'only',0);U(B,'cz',...cam);U(B,'K',K);U(B,'HZ',HZ);U(B,'mw',mw*dark);U(B,'ml',ml);U(B,'tw',tw);U(B,'ty',(t*30|0)%97);g.uniformMatrix3fv(u.V,false,V);g.uniformMatrix3fv(u.G,false,new Float32Array(G));U(B,'sd',...S.s.d);U(B,'md',...m.d);g.uniform1i(u.M,0);g.uniform1i(u.L,1);g.uniform1i(u.A,2);g.bindVertexArray(qv);g.drawArrays(g.TRIANGLES,0,3);
  // stars, with trails while the sky is turning
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.useProgram(P.p);u=P.u;U(P,'S',W,H);U(P,'cz',...cam);U(P,'C',cx,cy);U(P,'K',K);U(P,'Z',scale*1.7*sqrt(cam[0]));U(P,'tt',t);U(P,'lim',5.1-2.0*cl(ml*1.1)-2.2*tw);g.uniformMatrix3fv(u.V,false,V);
  const n=vel?cl(Math.ceil(Math.abs(vel)*23*trail),1,trail):1;g.bindVertexArray(sb.v);for(let i=0;i<n;i++){g.uniformMatrix3fv(u.T,false,i?turn(JD(S.ms+(back+vel*i/n)*864e5)):now.T);U(P,'dim',n>1?max(3.3/trail,2.2/n):1);g.drawArrays(g.POINTS,0,D.s.length)}
  g.bindVertexArray(pb.v);g.bindBuffer(g.ARRAY_BUFFER,pb.b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(now.pl.flatMap(p=>[...p.d,...p.c.slice(0,3),p.c[3]-.6])),g.DYNAMIC_DRAW);g.uniformMatrix3fv(u.T,false,I);U(P,'dim',1);g.drawArrays(g.POINTS,0,now.pl.length);
  // the Moon, drawn larger than life, its lit side and its marks where they really were
  const mp=proj(m.d),r0=30*scale*moonZ;let mq=null;if(m.alt>-3&&mp||moonAt){const e=VC.map(v=>dot(v,m.d)),z=unit(e.map(a=>-a)),X=unit(cross([0,1,0],z)),Y=cross(z,X),loc=d=>{const q=VC.map(v=>dot(v,d));return[dot(q,X)*1,dot(q,Y),dot(q,z)]};
    const np=dir(PLACE.lat,0),s=loc(now.s.d),nn=loc(np),nl=hypot(nn[0],nn[1])||1;mq=moonAt||[mp[0]*cam[0]+cam[1],mp[1]*cam[0]+cam[2]];g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.useProgram(O.p);U(O,'S',W,H);U(O,'mp',mq[0],mq[1]);U(O,'mr',r0*cam[0]);U(O,'ex',1.9-.85*cl((cam[0]-1)/5));U(O,'on',1);U(O,'su',-s[0],s[1],s[2]);U(O,'nn',-nn[0]/nl,nn[1]/nl,0);g.uniform1i(O.u.T,3);g.bindVertexArray(qv);g.drawArrays(g.TRIANGLES,0,3)}
  x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(gc,0,0);
  g.disable(g.BLEND);g.useProgram(B.p);U(B,'only',1);g.bindVertexArray(qv);g.drawArrays(g.TRIANGLES,0,3);
  // names of what is up: lines of the big constellations, planets
  x.textAlign='center';x.direction='rtl';const T=now.T,go=(a,d)=>{const e=eqv(a,d);return[0,1,2].map(i=>T[i]*e[0]+T[3+i]*e[1]+T[6+i]*e[2])},ridge=(Y,X=W/2)=>Y<rock(X)-26*scale;const used=[];
  if(mq&&m.alt>0)used.push([mq[0],mq[1],r0*2]);
  const free=(X,Y,w,h)=>X-w/2>24*scale&&X+w/2<W-24*scale&&Y>H*keepTop&&Y+h/2<H*keepBottom&&ridge(Y,X-w/2)&&ridge(Y,X)&&ridge(Y,X+w/2)&&!used.some(([a,b,c,d=c])=>Math.abs(a-X)<w/2+c&&Math.abs(b-Y)<h/2+d);
  const keep=[];if(lines)for(const c of D.l){const n=D.n[c.id];if(n.r>2)continue;let any=0,X=0,Y=0,k=0;x.beginPath();for(const s of c.l){let last=null;for(const[a,d]of s){const v=go(a,d),q=v[2]>.03&&proj(v);if(q&&last){const L=hypot(q[0]-last[0],q[1]-last[1]),o=min(9*scale,L/3)/L;x.moveTo(last[0]+(q[0]-last[0])*o,last[1]+(q[1]-last[1])*o);x.lineTo(q[0]-(q[0]-last[0])*o,q[1]-(q[1]-last[1])*o)}last=q||null;if(q){k++;X+=q[0];Y+=q[1];if(q[0]>0&&q[0]<W&&q[1]>0&&ridge(q[1],q[0]))any++}}}
   if(any<k*.75||any<3)continue;keep.push([n,X/k,Y/k]);x.strokeStyle='#9fc0ff';x.lineWidth=1.7*scale;x.globalAlpha=lines*.42;x.stroke();x.globalAlpha=1}
  x.drawImage(gc,0,0);
  if(names){const G=[];for(const p of now.pl){const q=p.alt>4&&proj(p.d);if(!q||!ridge(q[1],q[0]))continue;const o=G.find(o=>Math.hypot(o.X-q[0],o.Y-q[1])<80*scale);if(o){o.n.push(p.n);o.Y=max(o.Y,q[1]);o.y=min(o.y,q[1])}else G.push({n:[p.n],X:q[0],Y:q[1],y:q[1]})}
   for(const o of G){const one=o.n.length<2?o.n[0]:o.n.slice(0,-1).join(' و')+' و'+o.n.at(-1);x.font=`700 ${32*scale}px Readex`;const wide=o.n.length>2?[[one],[o.n.slice(0,-1).join(' و'),'و'+o.n.at(-1)]]:[[one]];
    // beside the moon or the edge a long label breaks into two lines
    put:for(const T2 of wide){const n=T2.length-1,w=max(...T2.map(t=>x.measureText(t).width))+6*scale,X=cl(o.X,w/2+118*scale,W-w/2-118*scale);for(const Y of[o.Y+(50+n*20)*scale,o.y-(34+n*20)*scale])if(free(X,Y,w,(36+n*40)*scale)){T2.forEach((t,j)=>label(t,X,Y+(j-n/2)*40*scale,32,names,'#ffe2ae',700));used.push([X,Y,w/2,(24+n*20)*scale]);break put}}}}
  for(const[n,X0,Y]of keep){x.font=`500 ${29*scale}px Readex`;const w=x.measureText(n.n).width+16*scale,X=cl(X0,w/2+118*scale,W-w/2-118*scale);if(Math.abs(X-X0)>110*scale)continue;if(names)for(const o of[0,52,-52,96,-96])if(free(X,Y+o*scale,w,38*scale)){label(n.n,X,Y+o*scale,29,names*.8,'#cfe0ff',500);used.push([X,Y+o*scale,w/2,22*scale]);break}}
  return{moon:mq,state:now}};
 return{size,set,render,look,proj,get state(){return S},get scale(){return scale},cv,x}}
export const phase=a=>{a=((a%1)+1)%1;return a<.02||a>.98?'محاق، يعني مش باين':a<.23?'هلال أول الشهر':a<.27?'نص قمر':a<.47?'قمر شبه مكتمل':a<.53?'بدر':a<.73?'قمر بعد البدر':a<.77?'نص قمر':'هلال آخر الشهر'};
