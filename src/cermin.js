// Cermin sisi: pandangan belakang dilukis pada resolusi rendah, hanya semasa dikejar.
import * as T from 'three';
const B=[[-.085,.012],[-.06,.046],[.055,.05],[.088,.022],[.05,-.036],[-.035,-.04]];
export class Cermin{
 constructor(S,stereng){this.y0=.32;this.sk=1;this.rt=new T.WebGLRenderTarget(256,144,{type:T.HalfFloatType});this.C=new T.PerspectiveCamera(34,1.78,.3,3000);this.C.layers.set(2);this.f=0;this.k=0;this.hidup=false;
  const bentuk=(sk,s)=>{const sh=new T.Shape(B.map(([z,y])=>new T.Vector2(z*sk*s,y*sk))),g=new T.ShapeGeometry(sh),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,1-(.5+p.getX(i)/sk/.2),.5+p.getY(i)/sk/.115);return g};
  const m=new T.MeshBasicMaterial({map:this.rt.texture,fog:false,side:T.DoubleSide});
  // pada motor: kecil, di hadapan kaca cermin sedia ada
  this.kecil=[-1,1].map(s=>{const q=new T.Mesh(bentuk(.96,s),m);q.rotation.y=-Math.PI/2;q.position.set(.205-.5,1.315-.8,s*.455);q.visible=false;stereng.add(q);return q});
  // besar di skrin, supaya jelas pada tablet
  const mb=new T.MeshBasicMaterial({map:this.rt.texture,fog:false,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false}),bg=new T.MeshBasicMaterial({color:0x020304,fog:false,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false});mb.color.setScalar(1.5);mb.blending=T.NoBlending;
  this.besar=new T.Group();this.besar.matrixAutoUpdate=false;this.sisi=[-1,1].map(s=>{const g=new T.Group(),a=new T.Mesh(bentuk(4.25,s),bg),b=new T.Mesh(bentuk(3.9,s),mb);a.renderOrder=30;b.renderOrder=31;a.frustumCulled=b.frustumCulled=false;g.add(a,b);this.besar.add(g);return g});this.besar.visible=false;S.add(this.besar)}
 /** j: jarak balan-balan. Cermin meluncur masuk perlahan, tanpa amaran */
 letak(dt,hidup,L,m,C,j=30){this.hidup=hidup||this.k>.01;this.k=Math.min(1,Math.max(0,this.k+(hidup?dt/3.2:-dt/.8)));const on=this.k>.01,kl=this.k*this.k*(3-2*this.k);this.besar.visible=on;this.kecil.forEach(q=>q.visible=on);if(!on)return;
  const hh=Math.tan(C.fov*Math.PI/360),hw=hh*C.aspect,z=hh*.95*this.sk;this.besar.matrix.copy(C.matrixWorld);this.besar.matrixWorldNeedsUpdate=true;this.sisi.forEach((g,i)=>{const s=i?1:-1;g.scale.setScalar(z);g.position.set(s*(hw-.46*z+(1-kl)*z*1.25),hh*this.y0,-1)});
  const a=this.a??=new T.Vector3();L.titik(Math.max(L.min+6,m.s-.9),m.w,1.55,this.C.position);L.titik(Math.max(L.min+1,m.s-14),m.w*.75,1.75,a);this.C.lookAt(a);const f=24+10*Math.min(1,j/26);if(Math.abs(f-this.C.fov)>.05){this.C.fov=f;this.C.updateProjectionMatrix()}this.C.updateMatrixWorld()}
 /** letak cermin di bawah peta. bawah: tepi bawah peta (px), H: tinggi skrin (px) */
 susun(bawah,H){this.sk=H<310?.62:H<340?.7:H<440?.85:1;this.y0=Math.min(.32,1-2*(bawah+6)/H-.202*this.sk)}
 /** separuh kadar frame sudah memadai */
 lukis(R,S,paksa){if(!paksa&&(!this.hidup||this.f++%2))return;const v=[this.besar.visible,...this.kecil.map(q=>q.visible)];this.besar.visible=false;this.kecil.forEach(q=>q.visible=false);R.setRenderTarget(this.rt);R.render(S,this.C);R.setRenderTarget(null);this.besar.visible=v[0];this.kecil.forEach((q,i)=>q.visible=v[i+1])}}
