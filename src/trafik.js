// Kereta dan lori dari depan. Bentuk asal, tanpa jenama atau plat.
import * as T from 'three';import{Bentuk}from'./bentuk.js';import{PANJANG}from'./tetapan.js';
const hitam=0x101214,kaca=0x0b1016;
const roda=(b,x,z,r,l)=>{b.silinder(r,l,hitam,x,r,z,Math.PI/2,0,14);b.silinder(r*.55,l+.02,0x6d7276,x,r,z,Math.PI/2,0,10)};
function kereta(warna){const b=new Bentuk(),n=new Bentuk();b.tirus(4.05,.52,1.66,.05,.12,.95,warna,0,.62,0);b.tirus(4.1,.22,1.68,0,0,1,0x1b1e21,0,.32,0);b.tirus(2.55,.56,1.5,.38,.72,.80,kaca,-.28,1.14,0);b.tirus(1.5,.07,1.22,.05,.08,.94,warna,-.46,1.45,0);
 for(const z of[-.66,.66]){b.kotak(.09,.05,.05,warna,.78,1.1,z*1.12);b.kotak(.16,.13,.2,warna,.72,.98,z*1.42);for(const x of[-1.25,1.28])roda(b,x,z*1.12,.3,.2);n.kotak(.05,.14,.34,[3.2,3,2.5],2.0,.68,z*.92)}
 b.kotak(.05,.16,.62,hitam,2.02,.62,0);b.kotak(.06,.16,1.1,hitam,2.05,.36,0);return{b,n,pj:4.1,lb:1.7,w0:2,kotak:[[-2.05,2.07,.84]],lampu:[2.1,.68,.61]}}
function lori(){const b=new Bentuk(),n=new Bentuk(),w=0x3f6b7d;b.tirus(1.55,1.75,2.0,.02,.22,.94,w,2.15,1.55,0);b.kotak(.05,.72,1.66,kaca,2.84,1.86,0,0,0,.125);b.kotak(.06,.28,1.9,0xb9bcba,2.96,.72,0);b.kotak(.05,.34,1.3,hitam,2.95,1.12,0);b.kotak(6,.24,.9,hitam,-.2,.72,0);
 b.kotak(4.3,.14,2.15,0x5d4a36,-.95,1.0,0);for(const z of[-1.04,1.04])for(let i=0;i<4;i++)b.kotak(4.3,.16,.05,0x77603f,-.95,1.2+i*.26,z);for(let i=0;i<4;i++)b.kotak(.05,.16,2.1,0x77603f,1.2,1.2+i*.26,0);
 // kanvas menutup muatan sayur
 b.tirus(4.1,1.25,2.0,.15,.15,.62,0x3d5138,-.95,2.3,0);
 for(const z of[-.84,.84]){roda(b,2.0,z,.44,.26);roda(b,-1.9,z,.44,.42);b.kotak(.06,.34,.2,hitam,2.9,1.85,z*1.42);n.kotak(.05,.2,.3,[3.2,2.9,2.2],2.99,.98,z*.92)}for(const z of[-.6,0,.6])n.kotak(.05,.05,.12,[1.6,.7,.15],2.72,2.46,z);return{b,n,pj:6.2,lb:2.15,w0:2.05,kotak:[[-3.2,1.25,1.09],[1.25,2.99,1.02]],lampu:[3.05,.98,.77]}}
/** jadual: kenderaan muncul 190 m di hadapan bila penunggang melepasi m */
const JADUAL=[[45,0,15],[150,2,11]];
/** dua yang pertama tetap, selebihnya rawak setiap pusingan */
export function acakTrafik(r){JADUAL.length=2;let s=330+90*r(),l=2;while(s<PANJANG-260){let i=r()*3|0;if(i===l)i=(i+1)%3;l=i;JADUAL.push([s,i,i===2?10+2*r():13+3*r()]);s+=170+190*r()}}
export class Trafik{
 constructor(S,L,U,tex){this.L=L;this.U=U;const mat=new T.MeshLambertMaterial({vertexColors:true}),nm=new T.MeshBasicMaterial({vertexColors:true,fog:false});
  const sp=(c,o)=>{const m=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,blending:T.AdditiveBlending,depthWrite:false,opacity:o,fog:false}));m.renderOrder=7;S.add(m);return m};
  this.k=[kereta(0x8d9298),kereta(0x5a1f1d),lori()].map(d=>{const g=new T.Group();g.add(new T.Mesh(d.b.jadi(),mat),new T.Mesh(d.n.jadi(),nm));g.rotation.order='YZX';S.add(g);g.visible=false;return{...d,g,aktif:false,s:0,w:1.85,v:0,kena:false,sl:[-1,1].map(()=>sp(0xfff0d4,.9)),sb:sp(0xffe2b8,.5)}});this.semula()}
 semula(){this.j=0;this.silau=0;this.dekat=null;for(const k of this.k){k.aktif=false;this.sorok(k)}}
 /** selepas jatuh: kosongkan jalan, jadualkan semula dari titik semak */
 dari(s){this.semula();while(this.j<JADUAL.length&&JADUAL[this.j][0]<s)this.j++}
 sorok(k){k.g.visible=false;k.sb.visible=false;k.sl.forEach(x=>x.visible=false)}
 maju(dt,m){while(this.j<JADUAL.length&&m.s>=JADUAL[this.j][0]){const[,i,v]=JADUAL[this.j++],k=this.k[i];if(!k.aktif)Object.assign(k,{aktif:true,s:m.s+190,v,w:k.w0,kena:false})}
  let langgar=null;for(const k of this.k)if(k.aktif){k.s-=k.v*dt;if(k.s<m.s-16||k.s<this.L.min+12)k.aktif=false;if(!k.kena&&Math.abs(k.s-m.s)<7&&this.sentuh(k,m)){k.kena=true;langgar=k}}return langgar}
 /** badan motor (kapsul sepanjang 1.8 m, ikut arah dan condong) lawan kotak badan kenderaan, dalam koordinat dunia. Cermin sisi tidak dikira */
 sentuh(k,m){const L=this.L,a=this.a1??=new T.Vector3(),b=this.b1??=new T.Vector3(),h=L.arah(k.s)+Math.PI,c=Math.cos(h),s=Math.sin(h),hm=L.arah(m.s)+m.psi;L.titik(k.s,k.w,0,a);L.titik(m.s,m.w+.5*Math.sin(m.cd),0,b);
  for(let i=-2;i<=2;i++){const x=b.x+Math.cos(hm)*i*.38-a.x,z=b.z+Math.sin(hm)*i*.38-a.z,u=x*c+z*s,v=Math.abs(-x*s+z*c);for(const[p,q,l]of k.kotak)if(Math.hypot(Math.max(p-u,u-q,0),Math.max(v-l,0))<.27)return true}return false}
 lukis(C,m){const L=this.L,a=this.a??=new T.Vector3(),b=this.b??=new T.Vector3();let sil=0;this.dekat=null;let jd=1e9;this.k.forEach((k,i)=>{const u=this.U.ker.value[i];if(!k.aktif||k.s>L.max-3){this.sorok(k);u.set(0,-999,0,0);return}
   const h=L.arah(k.s);k.g.visible=true;L.titik(k.s,k.w,-.03,k.g.position);k.g.rotation.set(0,-(h+Math.PI),-Math.atan(L.cerun(k.s)));k.g.updateMatrixWorld();
   const jauh=Math.max(0,Math.min(1,(188-(k.s-m.s))/45)),[lx,ly,lz]=k.lampu;let hadap=0;k.sl.forEach((x,j)=>{a.set(lx,ly,(j?1:-1)*lz);k.g.localToWorld(a);b.copy(C.position).sub(a);const d=b.length();b.divideScalar(d);hadap=Math.max(0,-(b.x*Math.cos(h)+b.z*Math.sin(h)));const f=hadap**5;x.position.copy(a).addScaledVector(b,Math.min(1.2,d*.12));x.scale.setScalar(.55+d*.020);x.material.opacity=Math.min(1,f*1.1)*jauh;x.visible=hadap>.05;if(j){const g=f*jauh*Math.min(1,16/d);k.sb.position.copy(x.position);k.sb.scale.setScalar(3.4+d*.13);k.sb.material.opacity=.16*f*jauh+.72*g;k.sb.visible=f>.02;sil=Math.max(sil,g)}});
   u.set(k.w,k.s-lx,jauh,0);const d=k.s-m.s;if(d>-4&&d<jd){jd=d;this.dekat=k}});this.silau=sil}}
