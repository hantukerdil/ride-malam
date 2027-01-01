// Balan-balan dalam permainan. Pengarah: tenang 500 m, tanda, kemunculan, senyap 10-20 s, kemudian dari arah lain. Semuanya rawak setiap pusingan.
// INTAI: mengintai dari celah pokok. SERANG: terbang sampai 2-3 m depan motor, kemudian melintas tepi kepala. KEJAR: 400-600 m, makin besar dalam cermin, akhirnya di sebelah penunggang.
import * as T from 'three';import{denyut}from'./hantu.js';import{PANJANG}from'./tetapan.js';
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},klip=(x,a,b)=>Math.min(b,Math.max(a,x)),camp=(a,b,t)=>a+(b-a)*t;
const TENANG=500,HUJUNG=PANJANG-130,ARAH=['depan','kiri','kanan','atas','belakang'],ATAS=new T.Vector3(0,1,0);
/** mula dan titik tengah laluan terbang, relatif kepada penunggang: [depan, kanan, tinggi]. k: sisi dia melintas */
const LALUAN={depan:k=>[[46,-k*5,7],[20,k*5,3.4]],kiri:()=>[[21,-14,5.5],[12,-7,1.9]],kanan:()=>[[21,14,4.5],[12,7,1.9]],atas:k=>[[7.5,k*1.2,13],[5,k*.4,5]],belakang:k=>[[-9,k*2.6,2.7],[3.6,k*3.3,2.3]]};
export class Kejadian{
 /** io: {takut,hilangImbang,petua(hanya kali pertama),tawa(sisi,jauh),jerit(v,sisi),anjing(sisi),cengkerik(0..1,tempoh),tangkap,amaran,ht(s,w)} */
 constructor(S,L,tex,io){this.S=S;this.L=L;this.io=io;const sp=(c,z,ro)=>{const m=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,blending:T.AdditiveBlending,depthWrite:false,opacity:0,fog:false}));m.scale.setScalar(z);m.renderOrder=ro;m.visible=false;S.add(m);return m};this.bara=sp(0xff1408,3,4);this.aura=sp(0xff1206,4.4,4);this.aura.layers.enable(2);this.sway=new T.Vector3();this.p=new T.Vector3();this.a=new T.Vector3();this.b=new T.Vector3();this.q1=new T.Quaternion();this.q2=new T.Quaternion();this.e=new T.Euler();this.M=new T.Matrix4();this.mod=null;this.kelip=1;this.dekat=0;this.r=Math.random}
 /** kepala k; organ o dan rambut lebih malap kerana pancaran lampu motor mengenai mereka terus */
 cerah(k,o=k){this.h.head.material.color.setScalar(k);this.h.hair.material.color.setScalar((k+o)/2);this.h.organs.material.color.setScalar(o)}
 pasang(h){this.h=h;this.S.add(h.group);h.group.visible=false;h.group.traverse(o=>o.layers.enable(2))}
 antara(a,b){return a+(b-a)*this.r()}
 /** pusingan baharu: semua masa, jenis dan arah dipilih semula */
 semula(r=Math.random){this.r=r;this.mulaPada=TENANG+this.antara(8,130);this.kejarMula=this.antara(1500,1950);this.kejarPanjang=this.antara(400,600);this.kejarSiap=false;this.ingat=false;this.fasa='tenang';this.tunggu=0;this.bil=0;this.arahLalu='';this.jenisLalu='';this.diam=false;this.rekod=[];this.berhenti();this.io.cengkerik(1,1)}
 berhenti(){this.mod=null;this.t=0;this.jarak=99;this.dekat=0;this.kelip=1;this.bara.visible=this.aura.visible=false;if(this.h&&this.h.group.parent===this.S){this.h.group.visible=false;this.cerah(.16)}this.io.amaran(false)}
 berhentiSerang(){const k=this.mod==='kejar';this.berhenti();this.ingat=k}
 /** selepas jatuh: bertenang sebentar, kejaran disambung untuk baki jaraknya */
 dari(s){const k=this.ingat;this.berhenti();this.ingat=false;this.diam=false;this.io.cengkerik(1,1);if(this.fasa==='tenang')return;if(k){this.kejarSiap=false;this.kejarMula=s;this.kejarPanjang=Math.max(220,this.sampai-s);this.rehat(5,7)}else this.rehat(9,14)}
 rehat(a=10,b=20){this.berhenti();this.fasa='senyap';this.T=this.tunggu=this.antara(a,b);this.kembali=this.tunggu-this.antara(2.5,4);this.diam=true;this.rancang()}
 /** tanda sebelum muncul: cengkerik senyap pasti ada, yang lain ikut nasib */
 rancang(){const d=this.antara(3.6,6.2);this.pilih();const l=[[d,'senyap']];if(this.r()<.75)l.push([d*this.antara(.35,.8),'kelip']);if(this.r()<.65)l.push([d*this.antara(.5,.95),'anjing']);if(this.r()<.8)l.push([this.antara(1.1,1.8),'bisik']);this.tanda=l.sort((a,b)=>b[0]-a[0])}
 pilih(){const calon=ARAH.filter(a=>a!==this.arahLalu&&!(this.bil===0&&a==='belakang'));this.arahBaru=this.pertama&&!this.bil?'depan':calon[this.r()*calon.length|0];this.k=this.arahBaru==='kiri'?-1:this.arahBaru==='kanan'?1:this.r()<.5?-1:1;const x=this.r();this.jenis=this.jenisLalu!=='intai'&&x<(this.bil?.24:.45)?'intai':'serang'}
 pengarah(dt,m){if(m.s>HUJUNG){if(this.diam||this.fasa!=='habis'){this.diam=false;this.fasa='habis';this.io.cengkerik(1,1.5)}this.dekat=0;this.kelip=1;return}
  if(this.fasa==='tenang'){if(m.s<this.mulaPada)return;this.fasa='senyap';this.rancang();this.T=this.tunggu=this.tanda[0][0]+.01;this.kembali=-1}
  const dulu=this.tunggu;this.tunggu-=dt;const w=this.tunggu,io=this.io;if(this.diam&&dulu>this.kembali&&w<=this.kembali&&w>this.tanda[0]?.[0]){this.diam=false;io.cengkerik(1,1.2)}
  const sebelah=this.arahBaru==='belakang'?this.k*.5:this.k;
  while(this.tanda.length&&w<=this.tanda[0][0]){const[,j]=this.tanda.shift();if(j==='senyap'){this.diam=true;io.cengkerik(0,.025);this.awas=true;this.wAwas=w}else if(j==='kelip')this.tKelip=1.5;else if(j==='anjing')io.anjing(-sebelah*.7);else io.tawa(sebelah,.05)}
  if(this.tKelip>0){this.tKelip-=dt;const t=this.tKelip;this.kelip=t>0&&((t>1.12&&t<1.24)||(t>.62&&t<.84)||(t>.16&&t<.24))?.12:1}else this.kelip=1;
  this.dekat=this.awas?.12+.33*(1-klip(w/(this.wAwas||1),0,1)):Math.max(0,this.dekat-.12*dt);
  if(w<=0){this.awas=false;this.kelip=1;this.tKelip=0;if(!this.kejarSiap&&m.s>=this.kejarMula){this.mulaKejar(m);return}this.bil++;this.arahLalu=this.arahBaru;this.jenisLalu=this.jenis;this.rekod.push([Math.round(m.s),this.jenis,this.arahBaru]);this.jenis==='intai'?this.mulaIntai(m):this.mulaSerang(m)}}
 mulaIntai(m){this.mod='intai';this.t=0;this.s0=Math.min(this.L.max-8,m.s+this.antara(44,56));this.w0=this.k*this.antara(9.5,12.5);this.y0=Math.max(1.6,this.io.ht(this.s0,this.w0)+this.antara(2.4,3.6));this.lari=0;this.io.tawa(this.k*.9,1);this.io.takut(6)}
 mulaSerang(m,arah){this.beku=0;if(arah){this.arahBaru=arah;this.k=arah==='kiri'?-1:arah==='kanan'?1:this.k||1}this.mod='serang';this.t=0;this.arah=this.arahBaru;this.Ta=this.antara(...({depan:[2.5,3.1],atas:[1.5,1.9],belakang:[2.3,2.8]}[this.arah]||[2,2.6]));this.Th=this.antara(1.15,1.6);this.kena=0;this.undur=false;this.sudah=false;[this.A,this.B]=LALUAN[this.arah](this.k);this.jerit=false;this.io.petua('Lampu tinggi untuk halau dia!',this.Ta+this.Th)}
 mulaKejar(m){this.mod='kejar';this.t=-.01;this.kejarSiap=true;this.s1=m.s;this.sampai=Math.min(m.s+this.kejarPanjang,PANJANG-60);this.lebih=3;this.jarak=34;this.tepi=0;this.toleh=false;this.beku=0;this.desak=0;this.kena=0;this.undur=false;this.tw=this.antara(2,4);this.rekod.push([Math.round(m.s),'kejar',Math.round(this.sampai-m.s)])}
 mulaTangkap(){this.mod='tangkap';this.t=0;this.io.jerit(1);this.io.tangkap()}
 /** letak di (s+d, w+x, y). pandang 0: ikut arah jalan, 1: tepat ke kamera */
 letak(s,w,y,z,sasar,pandang,roll=0,pitch=0){const g=this.h.group,a=this.L.arah(s);this.L.titik(s,w,y,g.position);this.M.lookAt(sasar,g.position,ATAS);this.q1.setFromRotationMatrix(this.M);if(pandang<1){this.q2.setFromEuler(this.e.set(0,Math.atan2(Math.cos(a),Math.sin(a)),0));this.q2.slerp(this.q1,pandang);this.q1.copy(this.q2)}g.quaternion.copy(this.q1).multiply(this.q2.setFromEuler(this.e.set(pitch,0,roll)));g.scale.setScalar(z);g.visible=true;return a}
 /** lampu kongsi: merah dari organ bila jauh, tempias lampu motor pada muka bila dekat */
 cahaya(lampu,ke,b,muka,kuat=1){const g=this.h.group,v=this.b.copy(ke).sub(g.position).normalize();lampu.color.setRGB(1,camp(.03,.66,muka),camp(.008,.40,muka));lampu.distance=17;lampu.intensity=kuat*camp(7+10*b,11.5,muka);lampu.position.copy(g.position).addScaledVector(v,camp(1.5,1.75,muka));lampu.position.y-=camp(.3,.55,muka);this.aura.position.copy(g.position);this.aura.position.y-=1.1;this.aura.material.opacity=(.06+.08*b)*(1-.5*muka);this.aura.visible=true}
 ayun(x,y,z){this.sway.set(x,y,z);this.h.U.uSway.value.copy(this.sway)}
 kemas(dt,m,masa,lampu,terang,C){const L=this.L,h=this.h,io=this.io;if(!h)return;if(!this.mod){this.pengarah(dt,m);if(!this.mod)return}
  this.t+=dt;const t=this.t,mata=C.position;h.U.uWind.value=1.9;
  if(this.mod==='intai'){const d=this.s0-m.s;if(!this.lari&&(d<17||t>5.5))this.lari=t;const u=this.lari?(t-this.lari)/.9:0,ay=Math.sin(t*1.3)*.9,a=this.letak(this.s0+u*6,this.w0+ay+this.k*u*u*12,this.y0+.25*Math.sin(t*1.9)+u*u*9,2.3,mata,1,.25*Math.sin(t*1.3)*this.k),b=h.kemas(masa,.15);this.cerah(.30);this.ayun(-50*Math.cos(t*1.3),20-150*u,-60);
   this.cahaya(lampu,mata,b,.25,ss(0,.8,t));this.aura.visible=false;this.bara.position.copy(h.group.position);this.bara.position.y-=.9;this.bara.material.opacity=ss(0,1.2,t)*(1-ss(0,1,u))*(.14+.16*b);this.bara.visible=true;this.dekat=.25;if(u>=1)this.rehat()}
  else if(this.mod==='serang'){const Ta=this.Ta,Th=this.Th,k=this.k,hx=k*.95;let d,x,y,pd=1,buka;const[A,B]=[this.A,this.B],H=[2.5,hx,2.12];
   if(t<Ta){const u=ss(0,1,t/Ta)*.55+.45*(t/Ta)**1.5,i=1-u,q=j=>i*i*A[j]+2*i*u*B[j]+u*u*H[j];d=q(0);x=q(1);y=q(2);pd=this.arah==='belakang'?ss(.45,.92,t/Ta):1;buka=.1+.35*ss(.5,1,t/Ta)}
   else if(t<Ta+Th){const v=t-Ta;d=2.5+.18*Math.sin(v*5);x=hx+.13*Math.sin(v*3.7);y=2.12+.09*Math.sin(v*6.1);buka=.45+.55*ss(0,.3,v)}
   else{const v=(t-Ta-Th)/.42;d=camp(2.5,-4.6,v**1.5);x=camp(hx,k*.62,ss(0,.55,v));y=camp(2.12,1.98,v);buka=1;if(!this.sudah&&d<.3){this.sudah=true;io.amaran(false);io.takut(34);io.hilangImbang(k)}if(v>=1){this.rehat();return}}
   if(!this.jerit&&t>Ta-.15){this.jerit=true;io.jerit(.6,k*.6)}
   const muka=1-ss(5,17,Math.abs(d)),a=this.letak(Math.min(L.max-2,Math.max(L.min+2,m.s+d)),m.w+x,y,2.35,mata,pd,.16*Math.sin(t*2.3)*(1-.5*muka),-.06),b=h.kemas(masa,buka);this.px=x;this.py=y;this.pd=d;this.cerah(camp(.16,.62,muka),d>.7?camp(.16,.035,muka):camp(.3,.035,ss(-1,.7,d)));this.ayun(-50*Math.cos(t*2.1),50,-130);this.cahaya(lampu,mata,b,muka);this.dekat=1-.75*klip((Math.abs(d)-2)/40,0,1);
   const dalam=t>Ta-.22&&t<Ta+Th;io.amaran(dalam);if(dalam&&terang){this.kena+=dt;if(this.kena>.2){this.mod='halau';this.t=0;io.amaran(false);io.jerit(.8,k*.7);io.takut(-10)}}}
  else if(this.mod==='halau'){const tp=this.undur,u=t/(tp?1.5:1.15),k=this.k,sentak=tp?Math.min(1,t/.16):0;
   // dari sebelah: tersentak, menutup jarak ke tepi jalan, kemudian undur ke dalam gelap sambil menjerit
   if(tp)this.letak(Math.min(L.max-2,m.s+this.pd+.5*sentak+u*2.5-u*u*2),m.w+this.px+k*(.45*sentak+u*u*13),this.py+.15*sentak+u*u*6,1.95,mata,1,-k*(.35*sentak+1.1*u*u)+.06*Math.sin(t*60)*(1-u),.35*sentak+.3*u);
   else this.letak(Math.min(L.max-2,m.s+this.pd+u*9+u*u*12),m.w+this.px+k*u*u*15,this.py+u*u*9,2.35,mata,1,-k*1.5*u,.6*u);
   const b=h.kemas(masa-(this.beku||0),1-.5*u);this.cerah(camp(tp?1.1:.6,.2,u),.04);this.ayun(-190*k,-120,90);this.cahaya(lampu,mata,b,1-u,1+(tp?2:1.2)*(1-u));this.dekat=.8*(1-u);if(u>=1)this.rehat()}
  else if(this.mod==='kejar'){const p=klip((m.s-this.s1)/(this.sampai-this.s1),0,1);
   // pemain yang leka (bawah kira-kira 48 km/j) hilang jarak; yang laju mendapatnya semula
   if(!this.tepi){if(t>3.5)this.lebih=klip(this.lebih+(m.v-13.4)*(m.v<13.4?.8:.35)*dt,-60,5);const asas=camp(34,4.6,ss(0,.8,p));this.jarak=Math.max(.9,asas+Math.min(0,this.lebih)+.25*Math.max(0,this.lebih));
    const j=this.jarak,s=m.s-j-.9,a=this.letak(Math.max(L.min+3,s),m.w*.8+(.35+.05*j)*Math.sin(t*1.7),1.72+.16*Math.sin(t*2.3)+j*.03,2.35,L.titik(m.s-.5,m.w,1.5,this.a),1,.14*Math.cos(t*1.7),-.05),mk=1-ss(5,15,j),b=h.kemas(masa,.12+.75*(1-ss(4,16,j)));this.cerah(camp(.35,.6,mk));this.ayun(-40*Math.cos(t*1.7),40,-150);this.cahaya(lampu,this.a,b,.75*mk,ss(1.5,5,t));this.dekat=1-.9*klip((j-3)/32,0,1);io.takut(dt*1.5*(1-klip(j/32,0,1)));
    if(t>this.tw){this.tw=t+this.antara(4.5,7.5);io.tawa((this.r()<.5?-1:1)*.8,klip((j-5)/24,0,1))}
    if(j<=1.1){this.mulaTangkap();return}
    if(p>=.84&&j<7.5){this.tepi=t;this.k=m.w<-2.5?1:io.trafikDekat()?-1:this.r()<.5?-1:1;io.tawa(this.k,0)}else if(p>=1)this.rehat()}
   else{// di sebelah penunggang: terbang seiring, menoleh, diam memandang kamera, kemudian mulut koyak. Dia tidak pergi sendiri: lampu tinggi menghalau, kalau tidak meter penuh dalam 6-8 saat
    const v=t-this.tepi,k=this.k,pandang=v>2.2&&v<3.45;if(pandang)this.beku+=dt*.93;const u=t-this.beku,masuk=ss(0,1.5,v),tl=ss(1.45,2.2,v),koyak=ss(3.45,3.62,v),d=camp(-this.jarak-.9,.55,masuk)-.55*koyak,x=camp(.3*k,1.28*k,ss(0,.8,v))-.10*k*koyak,y=1.72+.07*Math.sin(u*2.6)+.10*koyak,gegar=koyak*(1-.6*ss(3.6,4.6,v));
    this.letak(Math.min(L.max-2,m.s+d),m.w+x+.02*gegar*Math.sin(masa*71),y+.02*gegar*Math.sin(masa*83),1.9+.25*koyak,mata,tl*.985,.1*Math.sin(u*1.9)*(1-tl)+k*(.20*tl-.12*koyak)+.05*gegar*Math.sin(masa*64),-.04-.10*koyak);const b=h.kemas(masa-this.beku,.03+1.17*koyak+.05*koyak*Math.sin(masa*9));this.cerah(camp(.62,.8,koyak));this.ayun(-30*Math.cos(u*1.7),30+60*koyak,-120-60*gegar);this.cahaya(lampu,mata,b,.35+.65*tl);this.px=x;this.py=y;this.pd=d;this.dekat=1;
    if(!this.toleh&&koyak>0){this.toleh=true;io.jerit(.9,k*.8)}
    if(v>1){if(!this.desak){this.desak=100/(8-2*io.meter()/100)*(1-io.meter()/100);io.petua('Lampu tinggi untuk halau dia!',6);io.amaran(true)}
     if(terang)this.kena+=dt;if(this.kena>.2){this.mod='halau';this.t=0;this.undur=true;io.amaran(false);io.jerit(1,k*.8);io.takut(-10);return}
     io.takut(this.desak*dt);if(this.mod!=='kejar')return;if(v>1.2&&m.v<6)this.mulaTangkap()}}}}
 /** mulut ternganga menutup skrin. Dipanggil selepas kamera diletak. pulang true bila selesai */
 tangkap(dt,C,masa,lampu){const h=this.h,g=h.group;this.t+=dt;this.dekat=1;const t=this.t,d=.33+2.07*(1-ss(0,.5,t))-.05*ss(.6,1.6,t);this.cerah(.55);this.v??=new T.Vector3();this.v.set(.02*Math.sin(masa*47)*ss(.3,.6,t),.118*ss(.1,.5,t)+.012*Math.sin(masa*61),-d).applyQuaternion(C.quaternion);g.position.copy(C.position).add(this.v);g.quaternion.copy(C.quaternion);g.scale.setScalar(1);g.visible=true;const b=h.kemas(masa,ss(.05,.5,t));this.ayun(0,60,-120);lampu.color.setHex(0xff6a50);lampu.distance=6;lampu.intensity=.5+.35*b;lampu.position.copy(C.position);this.aura.visible=false;return t>1.7}
 get sibuk(){return this.mod!==null}
 get cermin(){return this.mod==='kejar'&&(!this.tepi||this.t-this.tepi<1.2)}}
