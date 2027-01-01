// Balan-balan dalam permainan: KACAU (jauh, mengilai), SERANG (dari depan, dihalau lampu tinggi), KEJAR (dari belakang, nampak dalam cermin).
import * as T from 'three';import{denyut}from'./hantu.js';
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},klip=(x,a,b)=>Math.min(b,Math.max(a,x));
export const KACAU=[150,556],SERANG=[288,652],KEJAR=790,HABIS=958,TINGKAP=28;
export class Kejadian{
 /** io: {takut(n),hilangImbang(),petua(teks,saat),tawa(v),jerit(v),tangkap(),amaran(hidup)} */
 constructor(S,L,tex,io){this.S=S;this.L=L;this.io=io;const sp=(c,z,ro)=>{const m=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,blending:T.AdditiveBlending,depthWrite:false,opacity:0,fog:false}));m.scale.setScalar(z);m.renderOrder=ro;m.visible=false;S.add(m);return m};this.besar=sp(0xff1408,17,6);this.teras=sp(0xff5a30,3.2,6);this.aura=sp(0xff1206,5,4);this.aura.layers.enable(2);this.sway=new T.Vector3();this.mod=null}
 /** lampu motor sangat kuat: gelapkan pantulan dalam game, kekalkan dalam pemapar */
 cerah(k){for(const o of[this.h.head,this.h.hair,this.h.organs])o.material.color.setScalar(k)}
 pasang(h){this.h=h;this.S.add(h.group);h.group.visible=false;h.group.traverse(o=>o.layers.enable(2))}
 semula(){this.ingat=false;this.ik=0;this.is=0;this.tk=-1;this.kejarSiap=false;this.berhenti()}
 berhenti(){this.mod=null;this.t=0;this.jarak=99;this.tk=-1;this.besar.visible=this.teras.visible=this.aura.visible=false;if(this.h&&this.h.group.parent===this.S){this.h.group.visible=false;this.cerah(.16)}this.io.amaran(false)}
 /** jatuh atau kalah: serangan dibatalkan, tetapi kejaran diingati untuk dari() */
 berhentiSerang(){const k=this.mod==='kejar';this.berhenti();this.ingat=k}
 /** selepas jatuh: kejaran bermula semula dengan jarak baharu */
 dari(s){const k=this.ingat;this.berhenti();this.ingat=false;if(k&&s>=KEJAR-60){this.mulaKejar(46);this.t=-2.5}}
 mulaKejar(j){this.mod='kejar';this.t=0;this.jarak=j;this.io.jerit(.45);this.io.petua('Dia di belakang! Pecut!',3)}
 mulaTangkap(){this.mod='tangkap';this.t=0;this.io.jerit(1);this.io.tangkap()}
 letak(s,w,y,z,hadapDepan,pusing,roll,pitch){const g=this.h.group,a=this.L.arah(s);this.L.titik(s,w,y,g.position);const k=hadapDepan?1:-1;g.rotation.set(pitch,Math.atan2(k*Math.cos(a),k*Math.sin(a))+pusing,roll);g.scale.setScalar(z);g.visible=true;return a}
 cahaya(lampu,a,b,kuat,arah){const g=this.h.group;lampu.color.setHex(0xff2410);lampu.intensity=kuat*(7+10*b);lampu.distance=17;lampu.position.copy(g.position);lampu.position.x+=Math.cos(a)*1.5*arah;lampu.position.z+=Math.sin(a)*1.5*arah;lampu.position.y-=.2;this.aura.position.copy(g.position);this.aura.position.y-=1.2;this.aura.scale.setScalar(5);this.aura.material.opacity=.10+.12*b;this.aura.visible=true}
 kemas(dt,m,masa,lampu,terang){const L=this.L,h=this.h,io=this.io;
  // KACAU
  if(this.ik<KACAU.length&&m.s>=KACAU[this.ik]){if(!this.mod){this.tk=0;this.sisi=this.ik%2?1:-1;io.tawa(.5);io.takut(9);io.petua('Ada yang mengilai dari atas pokok...',2.6)}this.ik++}
  if(this.tk>=0&&this.tk<8){this.tk+=dt;const t=this.tk,o=ss(0,1,t)*(1-ss(5.5,8,t))*(.55+.45*denyut(masa)),s=Math.min(L.max-3,m.s+62-t*2);L.titik(s,this.sisi*(8+t*1.1),13+1.6*Math.sin(t*.9)+t*.35,this.besar.position);this.teras.position.copy(this.besar.position);this.besar.material.opacity=.62*o;this.teras.material.opacity=Math.min(1,1.3*o);this.besar.visible=this.teras.visible=true}else this.besar.visible=this.teras.visible=false;
  if(!h)return;
  if(!this.mod){if(this.is<SERANG.length&&m.s>=SERANG[this.is]){this.mod='serang';this.t=0;this.T=this.is?3.5:4.4;this.is++;this.kena=0;io.jerit(.35);io.petua('Lampu tinggi untuk halau dia!',this.T)}else if(!this.kejarSiap&&m.s>=KEJAR&&m.s<HABIS){this.kejarSiap=true;this.mulaKejar(32)}}
  if(!this.mod)return;const dulu=this.t;this.t+=dt;const t=this.t;h.U.uWind.value=1.9;
  if(this.mod==='serang'){const u=t/this.T,d=82-84*u,a=this.letak(Math.min(L.max-2,m.s+d),m.w+(1-u)*7*Math.sin(t*2.1+1),1.55+5.2*(1-u)**1.4+.12*Math.sin(masa*7),2.5,false,.25*Math.sin(t*2.1),.18*Math.cos(t*2.1),-.12),b=h.kemas(masa,ss(45,16,d));this.sway.set(-60*Math.cos(t*2.1),60,-170);h.U.uSway.value.copy(this.sway);this.cahaya(lampu,a,b,1,-1);
   const dalam=d<TINGKAP&&d>1.5;io.amaran(dalam);if(dalam&&terang){this.kena+=dt;if(this.kena>.2){this.mod='halau';this.t=0;this.d0=d;this.w0=m.w;io.amaran(false);io.jerit(.8);io.takut(-10);io.petua('Dia lari!',1.6);return}}
   if(d<=1){this.berhenti();io.takut(34);io.hilangImbang()}}
  else if(this.mod==='halau'){const u=t/1.5,a=this.letak(Math.min(L.max-2,m.s+this.d0+u*26),this.w0+u*u*24,2+u*u*19,2.5,false,-1.2*u,-.9*u,.5*u),b=h.kemas(masa,1);this.sway.set(-190,-120,90);h.U.uSway.value.copy(this.sway);this.cahaya(lampu,a,b,1+2*(1-u),-1);if(u>=1)this.berhenti()}
  else if(this.mod==='kejar'){const laju=t<0?0:Math.min(16.2,6+t*3.2);if(t>=0)this.jarak+=(m.v-laju)*dt;this.jarak=Math.min(this.jarak,70);const j=this.jarak,a=this.letak(Math.max(L.min+3,m.s-j-1),m.w*.8+1.1*Math.sin(t*1.7)*Math.min(1,j/12),1.7+.35*Math.sin(t*2.3)+j*.02,2.5,true,.2*Math.sin(t*1.7),.12*Math.cos(t*1.7),-.1),b=h.kemas(masa,1-ss(9,26,j));this.sway.set(-40*Math.cos(t*1.7),40,-150);h.U.uSway.value.copy(this.sway);this.cahaya(lampu,a,b,1,1);io.takut(dt*7*(1-klip(j/38,0,1)));
   if(t>=0&&Math.floor(t/4)!==Math.floor(Math.max(0,dulu)/4))io.tawa(.25+.4*(1-klip(j/40,0,1)));if(t>1&&j>62||m.s>=HABIS){this.berhenti();io.takut(-12);io.petua('Kau terlepas!',2);return}if(j<=1.2)this.mulaTangkap()}}
 /** mulut ternganga menutup skrin. Dipanggil selepas kamera diletak. pulang true bila selesai */
 tangkap(dt,C,masa,lampu){const h=this.h,g=h.group;this.t+=dt;const t=this.t,d=.33+2.07*(1-ss(0,.5,t))-.05*ss(.6,1.6,t);this.cerah(.55);this.v??=new T.Vector3();this.v.set(.02*Math.sin(masa*47)*ss(.3,.6,t),.118*ss(.1,.5,t)+.012*Math.sin(masa*61),-d).applyQuaternion(C.quaternion);g.position.copy(C.position).add(this.v);g.quaternion.copy(C.quaternion);g.scale.setScalar(1);g.visible=true;const b=h.kemas(masa,ss(.05,.5,t));this.sway.set(0,60,-120);h.U.uSway.value.copy(this.sway);lampu.color.setHex(0xff6a50);lampu.distance=6;lampu.intensity=.5+.35*b;lampu.position.copy(C.position);this.aura.visible=false;return t>1.7}
 get sibuk(){return this.mod!==null}}
