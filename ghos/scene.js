import*as T from'three';import{sea,air,PL,H}from'./world.js';import{U,net,pass,shafts,lens}from'./water.js';
export async function build(cv,W=1080,Hh=1920){const LITE=!!globalThis.LITE,r=new T.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,Hh,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.NoToneMapping;
 const cam=new T.PerspectiveCamera(80,W/Hh,.06,14000),wc=new T.PerspectiveCamera(80,W/Hh,.05,600);
 const S=await sea(),A=air(),RT=(d)=>new T.WebGLRenderTarget(W,Hh,{type:T.HalfFloatType,samples:LITE?0:4,...(d?{depthTexture:new T.DepthTexture(W,Hh)}:{})});const ra=RT(),rw=RT(1),r2=new T.WebGLRenderTarget(W,Hh,{type:T.HalfFloatType});const V=new T.Vector3,F=new T.Vector3;const bp=new T.Vector3(11.5,0,16);
 const draw=(t,c)=>{const bob=.05*Math.sin(t*1.7);for(const b of[S.bt,A.bt]){b.position.set(bp.x,bob,bp.z);b.rotation.set(.03*Math.sin(t*1.3),2.5,.025*Math.sin(t*1.9+1))}
  cam.fov=c.fov??80;cam.position.copy(c.p);cam.up.set(c.roll??0,1,0);cam.lookAt(c.l);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  // where the sea crosses the glass in front of the lens
  cam.getWorldDirection(F);F.y=0;F.normalize();V.copy(c.p).addScaledVector(F,.42);V.y=0;V.project(cam);const line=V.y*.5+.5,mix=line<1.04&&line>-.3;
  net(r,t);S.set(t,c.p,c.dip??.9);
  wc.fov=cam.fov;wc.position.copy(c.p);wc.position.y=Math.min(c.p.y,-.10);wc.quaternion.copy(cam.quaternion);wc.updateProjectionMatrix();wc.updateMatrixWorld();
  if(mix){r.setRenderTarget(ra);const y=cam.position.y;cam.position.y=Math.max(y,.10);cam.updateMatrixWorld();r.render(A.S,cam);cam.position.y=y;cam.updateMatrixWorld()}
  r.setRenderTarget(rw);r.render(S.S,wc);const u=shafts.uniforms;u.tC.value=rw.texture;u.tD.value=rw.depthTexture;u.iP.value=wc.projectionMatrixInverse;u.iV.value=wc.matrixWorld;u.cp.value=wc.position;u.seed.value=(t*997)%13;u.amt.value=c.ray??1;pass(r,shafts,r2);
  const l=lens.uniforms;l.tA.value=ra.texture;l.tW.value=r2.texture;l.line.value=line;l.slope.value=.05*Math.sin(t*1.9+.4);l.on.value=mix?1:0;l.exW.value=c.ex??2.15;l.exA.value=c.exA??.86;pass(r,lens,null)};
 const size=(w,h)=>{r.setSize(w,h,false);ra.setSize(w,h);rw.setSize(w,h);r2.setSize(w,h);lens.uniforms.asp.value=w/h;cam.aspect=wc.aspect=w/h};if(LITE){net(r,0);r.setRenderTarget(ra);const j=[r.compileAsync(A.S,cam)];r.setRenderTarget(rw);j.push(r.compileAsync(S.S,wc));r.setRenderTarget(null);await Promise.all(j);r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true}
 return{size,r,cam,draw,S,A,PL,H,T}}
