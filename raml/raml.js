// A photo poured as coloured sand into a glass bottle. One full-screen shader, no libraries.
export const GW=230;                                   // grains across the bottle
const FS=`#version 300 es
precision highp float;precision highp int;out vec4 o;
uniform vec2 R;uniform vec3 C,A;uniform float F,T,H,fun,cork,roll;uniform int S,seed;uniform sampler2D E,W,P;uniform vec2 G;uniform vec3 pour;
const float TH=.03,RI=.59;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.7));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 env(vec3 d,float l){vec2 u=vec2(atan(d.x,-d.z)/6.28318+.40,acos(clamp(d.y,-1.,1.))/3.14159);vec3 e=textureLod(E,u,l).rgb;return min(exp2(e*6.794)-1.,vec3(14.))*vec3(.66,.61,.52);}
vec3 far(vec3 d){vec3 s=vec3(0);for(int i=0;i<10;i++){float a=float(i)*2.4,q=sqrt((float(i)+.5)/10.)*.055;s+=env(normalize(d+q*vec3(cos(a),sin(a),0)),3.6);}return s*.1;}
// soft boxes, only seen in the glass
vec3 refl(vec3 d,float l){vec3 e=env(d,l);float a=atan(d.x,d.z);
 e+=vec3(1.,.95,.88)*4.6*smoothstep(.17,.12,abs(a+1.0))*smoothstep(.6,.45,abs(d.y-.12))*(.55+.6*smoothstep(-.4,.6,d.y))*(1.-.75*smoothstep(.012,.0,abs(a+1.0)));
 e+=vec3(.8,.88,1.)*1.5*smoothstep(.07,.04,abs(a-1.25))*smoothstep(.6,.5,abs(d.y-.1));return e;}
float prof(float y){                                    // outer radius
 float b=.62;b-=.05*pow(clamp(1.-y/.07,0.,1.),2.2);
 float s=smoothstep(1.55,1.98,y);b=mix(b,.2,s);
 b+=.045*exp(-pow((y-2.2)/.035,4.));return b;}
float bot(vec3 p){float r=length(p.xz);float d=(r-prof(clamp(p.y,.0,2.24)))*.55;vec2 q=vec2(d,abs(p.y-1.12)-1.12);return min(max(q.x,q.y),0.)+length(max(q,0.));}
vec3 nb(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(bot(p+e.xyy)-bot(p-e.xyy),bot(p+e.yxy)-bot(p-e.yxy),bot(p+e.yyx)-bot(p-e.yyx)));}
float cone(vec3 p){p.y-=fun;float r=length(p.xz);float y=clamp((p.y-2.2)/.5,0.,1.);float w=p.y<2.2?.105:mix(.105,.47,y);
 float d=abs(r-w)*.72-.009;d=max(d,p.y-2.7);d=max(d,1.98-p.y);float lip=length(vec2(r-.47,p.y-2.7))-.016;return min(d,lip);}
float corkd(vec3 p){p.y-=cork;float r=length(p.xz);float w=mix(.155,.18,clamp((p.y-2.0)/.4,0.,1.));vec2 q=vec2(r-w,abs(p.y-2.2)-.17);return (min(max(q.x,q.y),0.)+length(max(q,0.))-.012)*.9;}
float top(vec2 q){float r=length(q);float m=H<1.5?1.:.3;return H+m*(.075*exp(-r*r*14.)-.02+.012*ns(q*7.+3.))-.018*r;}
// one grain: nearest jittered point, its colour comes from the photo
vec3 grain(vec2 g,out vec3 nn,out float ao){vec2 i=floor(g),f=fract(g);float d=9.,d2=9.;vec2 id=i,v=vec2(0);
 for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=vec2(x,y),q=c+.15+.7*h2(i+c)-f;float l=dot(q,q);if(l<d){d2=d;d=l;id=i+c;v=q;}else if(l<d2)d2=l;}
 float e=sqrt(d2)-sqrt(d);ao=smoothstep(-.05,.34,e);nn=vec3(-v*1.15,1.);float k=h1(id+3.1);
 vec2 t=(id+.5)/G;vec3 c=texelFetch(P,ivec2(clamp(id,vec2(0),G-1.)),0).rgb;c*=c;
 c*=.78+.44*k;if(k>.992)c=mix(c,vec3(1.),.5);if(k<.012)c*=.35;return c;}
const vec3 L=normalize(vec3(-.62,.62,.55));
vec3 lit(vec3 alb,vec3 n,float ao){float d=max(dot(n,L),0.);vec3 sky=env(normalize(n+vec3(0,.35,0)),6.5);return alb*(d*vec3(2.05,1.9,1.72)+sky*.95+.10)*ao;}
vec3 sandSide(vec3 p,vec3 rd){float a=atan(p.x,p.z);float x=.5+p.x/(2.*RI);if(p.z<0.)x=1.-x;
 vec2 g=vec2(x*G.x,(p.y-.05)/1.5*G.y+1.6*(ns(vec2(p.x*7.,p.y*3.))-.5)+1.1*(ns(vec2(p.x*23.,p.y*9.+4.))-.5));                   // seen from the front the photo is flat
 vec3 nn;float ao;vec3 c=grain(vec2(g.x,g.y),nn,ao);vec3 n=normalize(vec3(p.x,0,p.z)),t=vec3(n.z,0,-n.x);
 n=normalize(n+(t*nn.x+vec3(0,1,0)*nn.y)*.75);float ed=smoothstep(0.,.05,top(p.xz)-p.y);
 vec3 r=lit(c,n,mix(.35,1.,ao));float s=pow(max(dot(reflect(rd,n),L),0.),40.);return r+s*.30*step(.93,h1(floor(g)));}
vec3 sandTop(vec3 p,vec3 rd){vec2 g=(p.xz+RI)/(2.*RI)*G.x*1.05;vec3 nn;float ao;vec2 e=vec2(.01,0);vec3 q=vec3(top(p.xz-e)-top(p.xz+e),.02,top(p.xz-e.yx)-top(p.xz+e.yx));
 vec3 c0=grain(g,nn,ao);vec3 c=mix(pour,pour*(.7+.6*h1(floor(g)))+.0,.8);vec3 n=normalize(normalize(q)+vec3(nn.x,0,nn.y)*.6);float r=length(p.xz);
 return lit(c,n,mix(.4,1.,ao)*mix(1.,.45,smoothstep(.35,.59,r)));}
float shadow(vec3 p){float m=1e9,t=.02;for(int i=0;i<18;i++){vec3 q=p+L*t;float d=min(bot(q),cone(q));m=min(m,d/(.06+t*.16));t+=clamp(d,.04,.3);if(t>4.)break;}return smoothstep(-.3,.9,m);}
vec3 world(vec3 ro,vec3 rd){                             // table and far view, both out of focus
 if(rd.y<0.){float t=-ro.y/rd.y;vec3 p=ro+rd*t;if(p.z>-1.9&&t>0.){vec2 u=p.xz*.42+.5;float l=.4+abs(p.z-.55)*1.5;
  vec3 w=textureLod(W,u,l).rgb;w*=w;w=mix(vec3(dot(w,vec3(.5,.35,.15))),w,.5)*vec3(2.7,2.2,1.7)+.003;float s=shadow(p+vec3(0,.002,0));s=mix(s,1.,.0);float r=length(p.xz);float ao=smoothstep(.5,1.15,r)*.55+.45;
  float side=length((p.xz-dot(p.xz,-normalize(L.xz))*-normalize(L.xz)));float fw=dot(p.xz,-normalize(L.xz));float ca=smoothstep(.34,.0,side)*smoothstep(.5,.8,fw)*smoothstep(3.,1.2,fw);
  vec3 sky=env(vec3(0,1,0),7.);vec3 c=w*(vec3(2.05,1.9,1.72)*L.y*mix(.12,1.,s)+sky*.7*ao);c+=w*ca*vec3(1.6,1.3,.9)*(1.-s)*(H>.2?.35:1.);
  float f=.03+.5*pow(1.-max(-rd.y,0.),5.);vec3 rr=reflect(rd,vec3(0,1,0));c+=f*env(rr,5.)*.55*ao;return c;}}
 return far(rd);}
vec3 brass(vec3 p,vec3 rd){vec2 e=vec2(.002,0);vec3 n=normalize(vec3(cone(p+e.xyy)-cone(p-e.xyy),cone(p+e.yxy)-cone(p-e.yxy),cone(p+e.yyx)-cone(p-e.yyx)));
 float a=atan(p.x,p.z);n=normalize(n+.035*(vec3(ns(vec2(a*22.,p.y*26.)),ns(vec2(a*20.+9.,p.y*24.)),ns(vec2(a*21.+5.,p.y*25.)))-.5));vec3 r=reflect(rd,n);vec3 c=refl(r,3.6)*vec3(.95,.62,.26);c+=pow(max(dot(r,L),0.),60.)*vec3(3.,2.2,1.);return c*(.75+.25*ns(vec2(a*6.,p.y*9.)))+vec3(.02,.012,.004);}
vec3 corkc(vec3 p,vec3 rd){vec2 e=vec2(.002,0);vec3 n=normalize(vec3(corkd(p+e.xyy)-corkd(p-e.xyy),corkd(p+e.yxy)-corkd(p-e.yxy),corkd(p+e.yyx)-corkd(p-e.yyx)));p.y-=cork;
 vec2 u=n.y>.6?p.xz*60.:vec2(atan(p.x,p.z)*11.,p.y*60.);float k=ns(u)*.5+ns(u*2.7)*.3+ns(u*.45)*.4;vec3 a=mix(vec3(.30,.16,.075),vec3(.62,.42,.24),smoothstep(.3,.85,k));a*=mix(1.,.35,smoothstep(.72,.9,ns(u*.8+4.)));return lit(a,normalize(n+.25*(k-.6)),1.);}
// falling grains, a thin column around the axis
vec4 stream(vec3 ro,vec3 rd,float tm){if(pour.x<0.||fun>.02)return vec4(0);float b=dot(rd.xz,rd.xz);float t=-dot(ro.xz,rd.xz)/b;if(t<0.||t>tm)return vec4(0);vec3 p=ro+rd*t;float r=length(p.xz);if(p.y>2.02||p.y<top(vec2(0))-.01)return vec4(0);
 float f=sqrt(max(2.05-p.y,.0));float w=.017+.013*f;float x=dot(p.xz,normalize(vec2(rd.z,-rd.x)));vec2 g=vec2(x*250.,(f*2.6-T*5.2)*60.);float k=h1(floor(g)),k2=h1(floor(g*vec2(1.7,1.4))+9.);
 float al=0.;vec3 cc=pour;for(int l=0;l<3;l++){float s=150.+45.*float(l);vec2 q=vec2(x*s+float(l)*13.7,(f*2.6-T*(5.0+.5*float(l)))*s*.32);vec2 c=floor(q);vec2 z=fract(q)-.5-.3*(h2(c+float(l)*5.)-.5);float kk=h1(c+float(l)*3.3);float cx=abs((c.x+.5-float(l)*13.7)/s);
  float dn=smoothstep(w*1.45,w*.35,cx)*.93+.02*smoothstep(w*6.,w,cx);float b=step(1.-dn,kk)*smoothstep(.46,.34,length(z*vec2(1.,.8)));if(b>al){al=b;cc=pour*(.55+.85*h1(c+1.7))*(1.-.5*dot(z,z)*4.*.5+z.x*-.5);}}
 return vec4(lit(cc,normalize(vec3(-.3,.4,.8)),1.),al);}
vec3 shade(vec3 ro,vec3 rd){
 float t=0.,tb=1e9,tc=1e9,tk=1e9;vec3 p;
 {float bb=dot(ro-vec3(0,1.3,0),rd),cc=dot(ro-vec3(0,1.3,0),ro-vec3(0,1.3,0))-4.2;float q=bb*bb-cc;if(q<0.)return world(ro,rd);t=max(0.,-bb-sqrt(q));}
 float t0=t;for(int i=0;i<90;i++){p=ro+rd*t;float d=bot(p);if(d<.0006){tb=t;break;}t+=d;if(t>t0+5.)break;}
 t=t0;for(int i=0;i<90;i++){p=ro+rd*t;float d=min(cone(p),corkd(p));if(d<.0007){if(cone(p)<corkd(p))tc=t;else tk=t;break;}t+=d;if(t>t0+5.)break;}
 float tm=min(tc,tk);
 if(tb>1e8||tm<tb){if(tc<1e8){return brass(ro+rd*tc,rd);}if(tk<1e8)return corkc(ro+rd*tk,rd);return world(ro,rd);}
 p=ro+rd*tb;vec3 n=nb(p);n=normalize(n+.006*(vec3(ns(p.xy*7.),ns(p.yz*6.),ns(p.zx*7.))-.5));
 float cs=max(dot(-rd,n),0.);float fr=.04+.96*pow(1.-cs,5.);vec3 rf=refl(reflect(rd,n),2.2);
 vec3 col;vec3 tint=vec3(.86,.95,.92);
 vec3 g=refract(rd,n,1./1.5);float path=TH/max(dot(-g,n),.12);vec3 q=p+g*path;float ri=prof(q.y)-TH;
 vec3 ab=exp(-(1.-tint)*path*9.);
 vec4 st=vec4(0);
 if(q.y<.05){col=lit(vec3(.55,.6,.55)*.25,n,1.)*.5+world(q,g)*.35;}
 else if(q.y<top(normalize(q.xz)*RI)&&q.y<1.62){vec3 s=q;s.xz=normalize(q.xz)*min(ri,RI);col=sandSide(s,rd);col*=ab*mix(.62,1.,smoothstep(.0,.45,cs));}
 else{                                                   // empty glass: look through, maybe down on the sand
  vec3 d=normalize(mix(g,rd,.86));float tt=0.;bool hit=false;vec3 z=q;for(int i=0;i<90;i++){z=q+d*tt;float r=length(z.xz),wl=prof(clamp(z.y,0.,2.24))-TH-r;if(z.y<top(z.xz)&&r<RI+.02){hit=true;break;}if(wl<.0015&&i>2)break;tt+=i<3?.03:clamp(min(wl*.9,(z.y-top(z.xz))*.6),.011,.05);}
  
  float tin=min(tc,tk)-tb;
  if(hit)col=sandTop(z,rd);
  else{vec3 m=nb(vec3(z.x,clamp(z.y,.02,2.2),z.z));float c2=abs(dot(m,d));vec3 d2=normalize(d-m*.10*(1.-c2));col=world(z,d2)*mix(.45,1.,smoothstep(.0,.5,c2));col+=refl(reflect(d,-m),2.6)*(.04+.5*pow(1.-c2,4.));}
  // the funnel's tip or the cork seen through the neck
  float t3=0.;for(int i=0;i<30;i++){vec3 y=q+d*t3;float e=min(cone(y),corkd(y));if(e<.002){col=cone(y)<corkd(y)?brass(y,rd):corkc(y,rd);break;}t3+=e;if(t3>1.3)break;}
  st=stream(q,d,hit?tt:9.);col=mix(col,st.rgb,st.a);col*=ab*mix(.5,1.,smoothstep(.0,.42,cs));}
 return mix(col,rf,fr)+rf*.012;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 w=normalize(A-C),u=normalize(cross(w,vec3(sin(roll),cos(roll),0))),v=cross(u,w);vec3 c=vec3(0);
 for(int i=0;i<S;i++){vec2 j=fract(vec2(.7549,.5698)*float(i+seed*S)+.5)-.5;vec2 q=(gl_FragCoord.xy+j-.5*R)/R.y*2.;vec3 rd=normalize(w*F+u*q.x+v*q.y);c+=min(shade(C,rd),vec3(6.));}
 c/=float(S);c*=1.02;vec2 z=gl_FragCoord.xy/R-.5;c*=1.-.55*dot(z,z);c=aces(c*.82);c=pow(c,vec3(1./2.2));c+=(h1(gl_FragCoord.xy+float(seed))-.5)/160.;o=vec4(c,1);}`;
const load=u=>new Promise((k,e)=>{const i=new Image;i.onload=()=>k(i);i.onerror=e;i.src=u});
// The photo becomes a grid of grains in a few sand colours, mixed the way real sand is.
export function toSand(src,{colours=13,w=GW,asp=1.5/1.18,cx=.5,cy=.5}={}){const h=Math.round(w*asp),c=new OffscreenCanvas(w,h),x=c.getContext('2d',{willReadFrequently:true});const W=src.naturalWidth||src.width,H=src.naturalHeight||src.height,k=Math.max(w/W,h/H),dw=W*k,dh=H*k;x.imageSmoothingQuality='high';x.drawImage(src,-(dw-w)*cx,-(dh-h)*cy,dw,dh);
 const d=x.getImageData(0,0,w,h),n=w*h,p=new Float32Array(n*3);let lo=255,hi=0;const hs=new Uint32Array(256);for(let i=0;i<n;i++)hs[(d.data[i*4]*.3+d.data[i*4+1]*.59+d.data[i*4+2]*.11)|0]++;let a=0;for(let i=0;i<256;i++){a+=hs[i];if(a>n*.01&&lo==255)lo=i;if(a<n*.99)hi=i}
 const s=Math.min(1.8,225/Math.max(40,hi-lo));for(let i=0;i<n;i++)for(let j=0;j<3;j++){const l=d.data[i*4]*.3+d.data[i*4+1]*.59+d.data[i*4+2]*.11;p[i*3+j]=Math.max(0,Math.min(255,(l+(d.data[i*4+j]-l)*1.06-lo)*s+10))}
 let K=[];for(let i=0;i<colours;i++){const q=((i+.5)/colours*n*.618033*7.3|0)%n;K.push([p[q*3],p[q*3+1],p[q*3+2]])}
 const near=(r,g,b)=>{let m=1e9,z=0;for(let i=0;i<K.length;i++){const e=(K[i][0]-r)**2*.3+(K[i][1]-g)**2*.59+(K[i][2]-b)**2*.11;if(e<m){m=e;z=i}}return z};
 for(let t=0;t<9;t++){const q=K.map(()=>[0,0,0,0]);for(let i=t;i<n;i+=11){const z=q[near(p[i*3],p[i*3+1],p[i*3+2])];z[0]+=p[i*3];z[1]+=p[i*3+1];z[2]+=p[i*3+2];z[3]++}K=K.map((o,i)=>q[i][3]?q[i].slice(0,3).map(v=>v/q[i][3]):o)}
 const out=new Uint8Array(n*4),rows=[];for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X,r=p[i*3],g=p[i*3+1],b=p[i*3+2],z=near(r,g,b);const e=[r-K[z][0],g-K[z][1],b-K[z][2]].map(v=>v*.9);for(const[dx,dy,f]of[[1,0,7/16],[-1,1,3/16],[0,1,5/16],[1,1,1/16]]){const a=X+dx,B=y+dy;if(a<0||a>=w||B>=h)continue;for(let j=0;j<3;j++)p[(B*w+a)*3+j]+=e[j]*f}const q=((h-1-y)*w+X)*4;out[q]=K[z][0];out[q+1]=K[z][1];out[q+2]=K[z][2];out[q+3]=255}
 for(let y=0;y<h;y++){let r=0,g=0,b=0;for(let X=0;X<w;X++){const q=(y*w+X)*4;r+=out[q]**2;g+=out[q+1]**2;b+=out[q+2]**2}rows.push([r,g,b].map(v=>v/w/65025))}
 return{w,h,data:out,rows,palette:K}}
export async function bottle(cv,{base='',samples=1}={}){const g=cv.getContext('webgl2',{alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!g)throw new Error('webgl2');
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x},pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,`#version 300 es
void main(){gl_Position=vec4(vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3))[gl_VertexID],0,1);}`));const fs=sh(g.FRAGMENT_SHADER,FS);g.attachShader(pr,fs);g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw new Error(g.getShaderInfoLog(fs)||g.getProgramInfoLog(pr));g.useProgram(pr);g.bindVertexArray(g.createVertexArray());
 const U=n=>g.getUniformLocation(pr,n),tex=(n,img)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);if(img.data)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,img.w,img.h,0,g.RGBA,g.UNSIGNED_BYTE,img.data);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);if(img.data){g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST)}else{g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);if(n==1){g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.MIRRORED_REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.MIRRORED_REPEAT)}}};
 const[e,w]=await Promise.all([load(base+'m/env.png'),load(base+'m/wood.jpg')]);tex(0,e);tex(1,w);g.uniform1i(U('E'),0);g.uniform1i(U('W'),1);g.uniform1i(U('P'),2);let sand,sd=0;
 const loc=Object.fromEntries(['R','C','A','F','T','H','fun','cork','roll','S','seed','G','pour'].map(n=>[n,U(n)]));
 return{g,set sand(s){sand=s;tex(2,s)},get sand(){return sand},draw({cam=[0,1.5,6.2],at=[0,1.2,0],zoom=2.6,t=0,fill=1,fun=0,cork=9,roll=0,pouring=true,n=samples}){g.viewport(0,0,cv.width,cv.height);g.uniform2f(loc.R,cv.width,cv.height);g.uniform3fv(loc.C,cam);g.uniform3fv(loc.A,at);g.uniform1f(loc.F,zoom);g.uniform1f(loc.T,t);g.uniform1f(loc.H,.05+fill*1.5);g.uniform1f(loc.fun,fun);g.uniform1f(loc.cork,cork);g.uniform1f(loc.roll,roll);g.uniform1i(loc.S,n);g.uniform1i(loc.seed,sd++%16);g.uniform2f(loc.G,sand.w,sand.h);const r=sand.rows[Math.min(sand.h-1,Math.max(0,fill*sand.h|0))];g.uniform3fv(loc.pour,pouring?r:[Math.abs(r[0]),r[1],r[2]]);g.drawArrays(g.TRIANGLES,0,3)}}}
export{load};
