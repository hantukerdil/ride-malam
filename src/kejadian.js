// Kemunculan balan-balan: cahaya merah jauh pada 400 m, melintas depan motor pada 800 m.
import * as T from 'three';import{denyut}from'./hantu.js';
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},LAMA=2.5;
export class Kejadian{
 constructor(S,L,tex){this.S=S;this.L=L;const sp=(c,z,ro)=>{const m=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,blending:T.AdditiveBlending,depthWrite:false,opacity:0,fog:false}));m.scale.setScalar(z);m.renderOrder=ro;m.visible=false;S.add(m);return m};this.besar=sp(0xff1408,17,6);this.teras=sp(0xff5a30,3.2,6);this.aura=sp(0xff1206,5,4);this.sway=new T.Vector3();this.semula()}
 /** lampu motor sangat kuat: gelapkan pantulan dalam game, kekalkan dalam pemapar */
 cerah(k){for(const o of[this.h.head,this.h.hair,this.h.organs])o.material.color.setScalar(k)}
 pasang(h){this.h=h;this.S.add(h.group);h.group.visible=false}
 semula(){this.t4=-1;this.t8=-1;this.besar.visible=this.teras.visible=this.aura.visible=false;if(this.h?.group.parent===this.S)this.h.group.visible=false}
 /** pulang true sekali sahaja ketika balan-balan mula melintas */
 kemas(dt,m,masa,lampu){const L=this.L;let mula=false;
  if(this.t4<0&&m.s>=400)this.t4=0;
  if(this.t4>=0&&this.t4<9){this.t4+=dt;const t=this.t4,o=ss(0,1.4,t)*(1-ss(6.5,9,t))*(.55+.45*denyut(masa)),s=Math.min(L.max-3,Math.max(515,m.s+62));L.titik(s,-7+t*1.1,13+1.6*Math.sin(t*.9)+t*.35,this.besar.position);this.teras.position.copy(this.besar.position);this.besar.material.opacity=.62*o;this.teras.material.opacity=Math.min(1,1.3*o);this.besar.visible=this.teras.visible=true}else this.besar.visible=this.teras.visible=false;
  const h=this.h;if(!h)return false;if(this.t8<0&&m.s>=778){this.t8=0;mula=true}
  if(this.t8>=0&&this.t8<LAMA){this.t8+=dt;const u=Math.min(1,this.t8/LAMA),g=h.group,s=m.s+21-12.5*u,w=11-21*u+2.2*Math.sin(u*Math.PI*2)*.5,y=2.95+1.2*(1-Math.sin(u*Math.PI))+.12*Math.sin(masa*6),a=L.arah(s);g.visible=true;g.scale.setScalar(2.5);L.titik(s,w,y,g.position);const buka=ss(.18,.36,u)*(1-ss(.72,.95,u));g.rotation.set(-.14*buka,Math.atan2(-Math.cos(a),-Math.sin(a))+(1-Math.sin(u*Math.PI))*.9*(u<.5?1:-.6),.16*Math.cos(u*Math.PI));
   const b=h.kemas(masa,buka);this.sway.set(-175,40,-60);h.U.uSway.value.copy(this.sway);h.U.uWind.value=1.9;lampu.color.setHex(0xff2410);lampu.intensity=7+10*b;lampu.distance=17;lampu.position.copy(g.position);lampu.position.x-=Math.cos(a)*1.5;lampu.position.z-=Math.sin(a)*1.5;lampu.position.y-=.2;this.aura.position.copy(g.position);this.aura.position.y-=1.2;this.aura.material.opacity=.10+.12*b;this.aura.visible=true}
  else if(this.t8>=LAMA&&this.aura.visible){h.group.visible=false;this.aura.visible=false}
  return mula}
 get melintas(){return this.t8>=0&&this.t8<LAMA}}
