// Cross-stitch on linen, drawn from maths in one shader. One world unit = one stitch. Light, thread, needle and hoop are all here.
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2D;out vec4 o;
uniform vec2 res,jit,lens;uniform vec3 eye,cR,cU,cF;uniform float foc,fd,P,hoop,wt;uniform sampler2D grid;uniform vec2 gs;uniform vec3 pal[6],lin;
uniform vec3 nA,nB;uniform float nOn;uniform vec3 th[9];uniform vec3 thC;uniform float thOn;
const vec3 L=normalize(vec3(-.55,.62,.62));
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.2;}
// plain weave, four threads to a stitch
float weave(vec2 p){vec2 u=p*5.;u+=.34*vec2(ns(vec2(u.x*.31,u.y*.9)),ns(vec2(u.x*.9+40.,u.y*.31)));vec2 i=floor(u),f=fract(u)-.5;float v=mod(i.x+i.y,2.);
 vec2 g=v>.5?f:f.yx,w=v>.5?u:u.yx;float tw=.74+.42*h1(v>.5?vec2(i.x,3.):vec2(i.y,9.));float r=clamp(1.-pow(abs(g.x)*2./tw,2.),0.,1.);
 return sqrt(r)*(.42+.58*cos(g.y*2.9))*(.80+.34*ns(vec2(w.x*9.+w.y*2.2,w.y*1.3)));}
struct St{float z;vec3 n,c;vec3 t;float ao;};
vec4 cell(ivec2 c){if(c.x<0||c.y<0||c.x>=int(gs.x)||c.y>=int(gs.y))return vec4(0);return texelFetch(grid,c,0);}
float wood(vec2 p){float a=atan(p.y,p.x);return fbm(vec2(a*9.,length(p)*2.2))*.6+.4*ns(vec2(a*60.,length(p)*9.));}
float cap(vec3 ro,vec3 rd,vec3 a,vec3 b,float r){vec3 ba=b-a,oa=ro-a;float bb=dot(ba,ba),bd=dot(ba,rd),bo=dot(ba,oa),ro2=dot(rd,oa),oo=dot(oa,oa),A=bb-bd*bd,B=bb*ro2-bo*bd,C=bb*oo-bo*bo-r*r*bb,h=B*B-A*C;
 if(h>=0.){float t=(-B-sqrt(h))/A,y=bo+t*bd;if(y>0.&&y<bb)return t;vec3 oc=y<=0.?oa:ro-b;B=dot(rd,oc);C=dot(oc,oc)-r*r;h=B*B-C;if(h>0.)return -B-sqrt(h);}return -1.;}
float nr(float u){return .012+.088*smoothstep(0.,.55,u)*(1.+.25*smoothstep(.8,.9,u)-.45*smoothstep(.95,1.,u));}
vec2 needle(vec3 ro,vec3 rd,vec3 a,vec3 ax,float ln){vec3 w=ro-a;float b=dot(rd,ax),c=dot(w,ax);vec3 A=rd-ax*b,B=w-ax*c;float aa=dot(A,A),bb=dot(A,B),t=-bb/aa;for(int i=0;i<4;i++){float u=clamp((c+t*b)/ln,0.,1.),r=nr(u),h=bb*bb-aa*(dot(B,B)-r*r);if(h<0.)return vec2(-1);t=(-bb-sqrt(h))/aa;}float u=(c+t*b)/ln;return u<0.||u>1.?vec2(-1):vec2(t,u);}
float sd(vec2 p,vec2 a,vec2 b){vec2 e=b-a;return length(p-a-e*clamp(dot(p-a,e)/max(dot(e,e),1e-5),0.,1.));}
vec3 env(vec3 d){float s=smoothstep(-.1,.9,d.z);vec3 c=mix(vec3(.10,.085,.075),vec3(.62,.60,.58),s);c+=vec3(3.,2.7,2.3)*smoothstep(.86,.97,dot(d,normalize(vec3(-.5,.6,.65))));c+=vec3(.5,.6,.8)*smoothstep(.6,.95,dot(d,normalize(vec3(.8,-.1,.5))));return c;}
void main(){
 vec2 q=(gl_FragCoord.xy+jit-.5*res)/res.y;vec3 rd=normalize(cF*foc+cR*q.x+cU*q.y);vec3 ro=eye;
 {vec3 fp=ro+rd*(fd/dot(rd,cF));ro+=cR*lens.x+cU*lens.y;rd=normalize(fp-ro);}
 float t=-ro.z/rd.z;vec2 p=ro.xy+rd.xy*t;float px=t/(foc*res.y);vec3 V=-rd;
 vec2 pc=p-.5*gs;float R=length(pc);
 // stitches (parallax: look at the plane a little above the cloth)
 St s;s.z=-1.;s.ao=1.;float sh=1.,ct=1.;vec2 Ls=L.xy/L.z;
 vec2 ps=p+rd.xy/(-rd.z)*-.16;ivec2 b=ivec2(floor(ps));
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=b+ivec2(x,y);vec4 g=cell(c);if(g.r<.5/255.)continue;float od=floor(g.g*255.+.5)*256.+floor(g.b*255.+.5),pr=clamp(P-od,0.,1.);if(pr<=0.)continue;
  vec3 col=pal[int(g.r*255.+.5)];vec2 o0=vec2(c);float hv=h1(o0+.5);
  float z2=0.;vec2 e2a=o0+vec2(.93,.07),e2b=mix(e2a,o0+vec2(.07,.93),clamp(pr*2.-1.,0.,1.));
  for(int k=0;k<2;k++){float f=clamp(pr*2.-float(k),0.,1.);if(f<=0.)continue;
   vec2 A=k==0?o0+vec2(.07,.07):o0+vec2(.93,.07),B=k==0?o0+vec2(.93,.93):o0+vec2(.07,.93);A+=(hv-.5)*.05;B-=(h1(o0+float(k)+2.)-.5)*.06;vec2 E=B-A;float len=length(E);vec2 T=E/len,N=vec2(-T.y,T.x);
   vec2 w=ps-A;float al=dot(w,T)/len,ac=dot(w,N);
   float r=.255*(.80+.28*pow(max(0.,sin(3.14159*clamp(al,0.,1.))),.6))*(.94+.12*hv);
   float a2=clamp(al,0.,f);float d=length(vec2(ac,(al-a2)*len));
   float ds=sd(p+Ls*.17,A,mix(A,B,f));sh=min(sh,smoothstep(-.10,.16,ds-r));ct=min(ct,smoothstep(0.,.17,sd(p,A,mix(A,B,f))-r*.86));
   if(d<r){float u=ac/r,m=u<0.?u*2.+1.:u*2.-1.;float arch=.17*pow(max(0.,sin(3.14159*clamp(al,0.02,.98))),.5);float z=arch+r*.55*sqrt(max(0.,1.-u*u))+(k==1?.15:0.)*smoothstep(0.,.25,.5-abs(al-.5));
    if(z>s.z){s.z=z;float fine=smoothstep(.12,.02,px);float ph=al*len*9.+m*2.2+hv*6.;float fb=ns(vec2(m*7.+al*len*5.+hv*30.,al*len*2.6+u*2.)),fb2=ns(vec2(m*17.+al*len*9.+hv*50.,al*len*5.));float slope=.75*cos(3.14159*clamp(al,0.,1.));
     float cr=mix(u*.95,u*.55+m*.62,fine);vec3 n=vec3(N*cr-T*(slope*.45),sqrt(max(.06,1.-u*u*.8)));n.xy+=(N*.8+T*.35)*((fb-.5)*1.1+(fb2-.5)*.8)*fine;
     s.n=normalize(n);s.t=normalize(vec3(T+N*.28*fine,-slope*.3));
     float gv=mix(1.,smoothstep(0.,.42,1.-abs(m))*.35+.65,fine)*mix(1.,.82+.18*sin(ph)*.5+.09,fine);
     s.c=col*(.90+.2*h1(o0+7.))*gv*(1.+((fb-.5)*.55+(fb2-.5)*.5)*fine);
     s.ao=mix(.62,1.,smoothstep(-.02,.32,z))*(k==0&&pr>.5?mix(.55,1.,smoothstep(r*.7,r*1.7,sd(ps,e2a,e2b))):1.);}}
  }}
 // cloth
 float wf=smoothstep(.13,.04,px);float e=.03;float w0=weave(p),wx=weave(p+vec2(e,0)),wy=weave(p+vec2(0,e));
 vec3 n=vec3(-(wx-w0),-(wy-w0),e*8.);n=normalize(mix(vec3(0,0,1),normalize(n),wf*.85));
 float fold=0.;if(hoop>0.){float out1=smoothstep(hoop,hoop+3.,R);vec2 k=p*.035;float a=atan(pc.y,pc.x);vec2 g=vec2(fbm(k+vec2(.05,0))-fbm(k),fbm(k+vec2(0,.05))-fbm(k));float rip=sin(a*13.+fbm(p*.05)*7.);n.xy-=out1*(g*7.+vec2(-sin(a),cos(a))*rip*.22*smoothstep(26.,0.,R-hoop));fold=out1;}
 else n.xy-=vec2(fbm(p*.05+.05)-fbm(p*.05),fbm(p*.05+vec2(0,.05))-fbm(p*.05))*.8;
 n=normalize(n);
 vec3 c=lin*(.86+.24*fbm(p*.9))*(.93+.14*ns(vec2(p.x*4.,floor(p.y*4.)*3.))) *mix(.90,.50+.55*w0,wf);
 vec3 T=vec3(1,0,0);float ao=1.,sp=.03;float shade=mix(1.,sh,.72)*mix(.62,1.,ct);bool st=s.z>0.;
 if(st){c=s.c;n=s.n;T=s.t;ao=s.ao;sp=.15;shade=1.;}
 // needle and working thread shadows
 if(nOn>0.){vec2 a=nA.xy-Ls*max(nA.z,0.),bq=nB.xy-Ls*max(nB.z,0.);float d=sd(p,a,bq);float hgt=.5*(max(nA.z,0.)+max(nB.z,0.));shade*=1.-nOn*.6*smoothstep(.10+hgt*.22,.02,d);}
 if(thOn>0.)for(int i=0;i<8;i++){vec2 a=th[i].xy-Ls*max(th[i].z,0.),bq=th[i+1].xy-Ls*max(th[i+1].z,0.);float hg=.5*(max(th[i].z,0.)+max(th[i+1].z,0.));if(hg<6.)shade*=1.-thOn*.10*smoothstep(.12+hg*.16,.02,sd(p,a,bq));}
 float hs=1.;if(hoop>0.){float d=abs(length(pc+Ls*1.5)-hoop-1.1);hs=1.-.62*smoothstep(2.4,.7,d);hs*=1.-.45*smoothstep(3.4,1.,abs(R-hoop-1.1));}
 vec3 H=normalize(L+V);float df=max(0.,dot(n,L)),wr=max(0.,(dot(n,L)+.45)/1.45);
 vec3 cl0=lin;vec3 key=vec3(1.30,1.17,1.0)*1.75,sky=vec3(.50,.56,.66)*.62;
 vec3 col=c*(key*mix(df,wr,st?.55:.35)*shade*hs+sky*(.5+.5*n.z)*ao*mix(1.,shade,.45)*mix(1.,hs,.6)+vec3(.16,.10,.07)*ao);
 float th1=dot(T,H),kk=pow(sqrt(max(0.,1.-th1*th1)),st?26.:8.);col+=(st?mix(c,vec3(1),.35):vec3(.7))*key*kk*sp*df*shade*hs*(st?ao*ao:1.);
 // wooden hoop: outer ring and inner ring with a gap
 if(hoop>0.){float x=(R-hoop-1.1)/1.55;if(abs(x)<1.){float g=x<-.12?(x+.56)/.44:(x-.44)/.56;vec2 rr=pc/R;float hh=sqrt(max(0.,1.-pow(abs(g),4.)));vec3 nn=normalize(vec3(rr*sign(g)*pow(abs(g),3.)*1.4,.35+hh));float wd=wood(pc);nn.xy+=(wd-.5)*.10;nn=normalize(nn);
   vec3 wc=mix(vec3(.42,.24,.11),vec3(.74,.50,.27),wd)*(.8+.3*hh);float dd=max(0.,dot(nn,L));float edge=smoothstep(1.,.86,abs(g));vec3 R0=reflect(-V,nn);
   vec3 w=wc*(key*dd+sky)*mix(.25,1.,edge)+env(R0)*(.03+.12*pow(1.-max(0.,dot(nn,V)),4.))*edge;float aa=smoothstep(1.,1.-px*1.2,abs(x));col=mix(col,w,aa);}}
 float best=t;
 if(thOn>0.)for(int i=0;i<8;i++){float d=cap(ro,rd,th[i],th[i+1],.10);if(d>0.&&d<best){vec3 q3=ro+rd*d;if(q3.z<0.)continue;best=d;vec3 ax=normalize(th[i+1]-th[i]);vec3 w=q3-th[i];vec3 nn=normalize(w-ax*dot(w,ax));float tw=sin(dot(w,ax)*26.+atan(nn.y,nn.z)*2.);nn=normalize(nn+ax*tw*.3);float D=max(0.,(dot(nn,L)+.3)/1.3);float a1=dot(ax,H);
   col=thC*(.86+.14*tw)*(key*D+sky*(.5+.5*nn.z))+mix(thC,vec3(1),.4)*key*pow(sqrt(max(0.,1.-a1*a1)),26.)*.3*D;}}
 if(nOn>0.){vec3 ax=normalize(nB-nA);float ln=length(nB-nA);vec2 h=needle(ro,rd,nA,ax,ln);if(h.x>0.&&h.x<best){vec3 q3=ro+rd*h.x;if(q3.z>0.){vec3 w=q3-nA;float al=dot(w,ax),ey=al/ln;vec3 nn=normalize(w-ax*al);vec3 sd=normalize(cross(ax,vec3(.3,-.8,.5)));
   if(!(ey>.86&&ey<.965&&abs(dot(nn,sd))<.40)){best=h.x;vec3 rf=reflect(rd,nn);vec3 m=env(rf);if(rf.z<0.)m=mix(cl0*.8,m,.25);float rim=abs(dot(nn,normalize(cross(ax,V))));m=max(m,vec3(.85,.81,.76)*smoothstep(.34,.05,abs(rim-.42))+.09);col=mix(col,m*vec3(.90,.89,.87),nOn);}}}}
 o=vec4(col,1.)*wt;}`;
const PS=`#version 300 es
precision highp float;uniform sampler2D t;uniform vec2 res;uniform float vig;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texelFetch(t,ivec2(gl_FragCoord.xy),0).rgb;vec2 q=gl_FragCoord.xy/res-.5;c*=1.-vig*smoothstep(.25,.85,length(q*vec2(.9,1.)));c*=.78;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));o=vec4(c+(h(gl_FragCoord.xy)-.5)/200.,1.);}`;
const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function cloth(cv){const g=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});if(!g)throw Error('no webgl2');g.getExtension('EXT_color_buffer_float');g.getExtension('EXT_color_buffer_half_float');
 const mk=(f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);const u={};return{p,u:n=>u[n]??=g.getUniformLocation(p,n)}};
 const A=mk(FS),B=mk(PS),vb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const gt=g.createTexture(),at=g.createTexture(),fb=g.createFramebuffer();let W=0,H=0,gw=1,gh=1,pal=[],cl;
 const size=(w,h)=>{if(w===W&&h===H)return;cv.width=W=w;cv.height=H=h;g.bindTexture(g.TEXTURE_2D,at);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,at,0)};
 return{cv,size,set(d,colors,clothHex){gw=d.w;gh=d.h;const px=new Uint8Array(gw*gh*4);for(let i=0;i<gw*gh;i++){px[i*4]=d.c[i];px[i*4+1]=d.o[i]>>8;px[i*4+2]=d.o[i]&255;px[i*4+3]=255}g.bindTexture(g.TEXTURE_2D,gt);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,gw,gh,0,g.RGBA,g.UNSIGNED_BYTE,px);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);pal=[[0,0,0],...colors.map(lin)];while(pal.length<6)pal.push([1,1,1]);cl=lin(clothHex)},
 // state(k) for k in 0..1 gives the picture inside the open shutter: {eye,at,foc,P,needle,thread}
 draw(state,{n=1,ap=0,hoop=0,vig=.45,up=[0,1,0]}={}){g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.useProgram(A.p);const f=(n,...v)=>g['uniform'+v.length+'f'](A.u(n),...v);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,gt);g.uniform1i(A.u('grid'),0);
  f('res',W,H);f('gs',gw,gh);f('hoop',hoop);f('wt',1/n);g.uniform3fv(A.u('pal'),pal.flat());f('lin',...cl);
  for(let i=0;i<n;i++){const k=(i+.5)/n,s=state(k),F=nrm(sub(s.at,s.eye)),R=nrm(crs(F,up)),U=crs(R,F),r2=(i*.7548777+.5)%1,r3=(i*.5698403+.5)%1,an=i*2.399963,rr=Math.sqrt((i+.5)/n)*ap*(n>1);
   f('jit',n>1?r2-.5:0,n>1?r3-.5:0);f('lens',Math.cos(an)*rr,Math.sin(an)*rr);f('eye',...s.eye);f('cR',...R);f('cU',...U);f('cF',...F);f('foc',s.foc);f('fd',s.fd??Math.hypot(...sub(s.at,s.eye)));f('P',s.P);
   f('nOn',s.needle?(s.on??1):0);if(s.needle){f('nA',...s.needle[0]);f('nB',...s.needle[1])}f('thOn',s.thread&&(s.on??1)>.5?1:0);if(s.thread){g.uniform3fv(A.u('th'),s.thread.flat());f('thC',...pal[s.tc||1])}
   g.drawArrays(g.TRIANGLES,0,3)}
  g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(B.p);g.bindTexture(g.TEXTURE_2D,at);g.uniform1i(B.u('t'),0);g.uniform2f(B.u('res'),W,H);g.uniform1f(B.u('vig'),vig);g.drawArrays(g.TRIANGLES,0,3)}}}
