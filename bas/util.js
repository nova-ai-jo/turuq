import * as THREE from 'three';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
const q=new URLSearchParams(location.search);export const cfg={lite:q.has('lite')||(!q.has('hq')&&matchMedia('(pointer:coarse)').matches)};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*k*(k*(k*6-15)+10)};
export const s3=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const h1=(n)=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),H=(a,b)=>h1(a+b*57.31);return lerp(lerp(H(i,j),H(i+1,j),u),lerp(H(i,j+1),H(i+1,j+1),u),v)}
export const fbm=(x,y)=>noise(x,y)*.5+noise(x*2.1+5,y*2.1)*.27+noise(x*4.3,y*4.3+9)*.15+noise(x*9,y*9)*.08;
export function canvas(w,h,fn,opt={}){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=opt.linear?THREE.NoColorSpace:THREE.SRGBColorSpace;t.anisotropy=8;if(opt.wrap){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t}
export function speckle(g,w,h,n,r,cols,a=.1){for(let i=0;i<n;i++){g.globalAlpha=a*r();g.fillStyle=cols[(r()*cols.length)|0];const s=1+r()*3;g.fillRect(r()*w,r()*h,s,s)}g.globalAlpha=1}
export const std=(o)=>new THREE.MeshStandardMaterial(o);
export function paint(geo,color){const c=new THREE.Color(color),n=geo.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}geo.setAttribute('color',new THREE.BufferAttribute(a,3));return geo}
export function merge(list){return mergeGeometries(list.map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);if(!g.attributes.color)paint(g,'#fff');return g}))}
// collects many little pieces in one mesh
export class Batch{constructor(){this.l=[]}
 add(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,s){g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),s||V(1,1,1)));this.l.push(paint(g,color));return this}
 box(c,x,y,z,w,h,d,rx,ry,rz){return this.add(new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)}
 cyl(c,x,y,z,r1,r2,h,rx,ry,rz,n=14){return this.add(new THREE.CylinderGeometry(r1,r2,h,n),c,x,y,z,rx,ry,rz)}
 sph(c,x,y,z,a,b,d,rx,ry,rz){return this.add(new THREE.SphereGeometry(1,cfg.lite?10:14,cfg.lite?7:10),c,x,y,z,rx,ry,rz,V(a,b,d))}
 rod(c,a,b,r){const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r,r,d.length(),8);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));const m=a.clone().add(b).multiplyScalar(.5);return this.add(g,c,m.x,m.y,m.z)}
 mesh(o={}){const m=new THREE.Mesh(merge(this.l),o.mat||std({vertexColors:true,roughness:o.r??.75,metalness:o.m??0}));m.castShadow=o.cast??true;m.receiveShadow=true;return m}}
