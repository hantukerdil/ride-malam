// Mini map bergaya skrin GPS: dilukis daripada data jalan OpenStreetMap yang sama dengan jalan 3D. Tidak pernah menunjukkan balan-balan.
import{RUMAH}from'./tepi.js';
const DEPAN=400,klip=(x,a,b)=>Math.min(b,Math.max(a,x));
export class Peta{
 /** jalan: [[timur,utara,..]] setiap 10 m; asal: indeks permulaan game; tempat: [{s,nama}] ikut jarak */
 constructor(el,jalan,asal,L,tempat,PANJANG){this.el=el;this.c=el.querySelector('canvas');this.x=this.c.getContext('2d');this.nama=el.querySelector('b');this.baki=el.querySelector('span');this.L=L;this.tempat=tempat;const o=jalan[asal];this.p=jalan.map(q=>[q[0]-o[0],-(q[1]-o[1])]);this.asal=asal;this.PANJANG=PANJANG;
  this.bina=RUMAH.map(h=>{const q=L.titik(h.s,h.w*1.5);return[h.s,q.x,q.z]});this.h=null;this.tt=0;this.kosong=0;this.jeda=0;this.r=Math.random;this.palsu=null;this.teksLama=''}
 saiz(){const w=this.c.clientWidth;if(!w)return;const n=Math.round(w*Math.min(2,devicePixelRatio||1));if(this.c.width!==n)this.c.width=this.c.height=n;this.n=n}
 /** pusingan baharu. Simpang palsu: kira-kira satu dalam tiga pusingan, sekali sahaja */
 semula(r){this.r=r;this.h=null;this.kosong=0;this.jeda=4;this.palsu=null;const a=r(),s=900+r()*1700,k=r()<.5?-1:1,b=.6+r()*.7;if(a<.34)this.buatPalsu(s,k,b)}
 buatPalsu(s,k,b=.9){const q=[],L=this.L,a=L.arah(s)+k*b,o=L.titik(s,0);let x=o.x,z=o.z,h=a;for(let i=0;i<26;i++){q.push([x,z]);x+=Math.cos(h)*14;z+=Math.sin(h)*14;h+=k*.035*Math.sin(i*.55)}this.palsu={s,q,tampak:false}}
 /** g: gangguan 0..1 (dia dekat) */
 kemas(dt,m,g){this.tt+=dt;this.jeda-=dt;const r=Math.random;
  if(this.kosong>0){this.kosong-=dt;if(this.kosong<=0)this.jeda=5+4*r()}else if(g>.1&&this.jeda<=0&&r()<dt*(.06+.26*g))this.kosong=2+r();
  this.lg=(this.lg||0)+dt;if(this.lg<1/30-.002)return;const d=this.lg;this.lg=0;if(!this.n)this.saiz();if(!this.n)return;
  const h=this.L.arah(m.s)+m.psi;this.h=this.h==null?h:this.h+(h-this.h)*(1-Math.exp(-9*d));
  const t=this.tempat.find(q=>q.s>m.s+4)||this.tempat.at(-1),b=Math.max(0,t.s-m.s),mati=this.kosong>0,rosak=g>.1&&!mati&&r()<.05+.22*g;
  const teks=mati?'|':t.nama+'|'+(b>=1000?(b/1000).toFixed(1)+' km':Math.round(b/10)*10+' m');if(teks!==this.teksLama&&!rosak){this.teksLama=teks;[this.nama.textContent,this.baki.textContent]=mati?['Mencari GPS','']:teks.split('|')}
  this.lukis(m,mati,rosak,g)}
 lukis(m,mati,rosak,g){const x=this.x,n=this.n,R=n/2,r=Math.random;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle=mati?'#04090b':'#0c1d22';x.fillRect(0,0,n,n);
  if(mati){x.fillStyle='#16343a';for(let i=0;i<14;i++)x.fillRect(r()*n,r()*n,r()*n*.16,n/110);return}
  const cy=n*.6,k=(cy-n*.035)/DEPAN,c=Math.cos(this.h),s=Math.sin(this.h),w=this._w??={x:0,y:0,z:0};const o=this.L.titik(m.s,0,0,this.v??=this.L.titik(m.s,0));const X=(a,b)=>R+(-(a-o.x)*s+(b-o.z)*c)*k,Y=(a,b)=>cy-((a-o.x)*c+(b-o.z)*s)*k;
  x.lineCap=x.lineJoin='round';
  // gelang jarak 100 m
  x.strokeStyle='#1b3a41';x.lineWidth=n/170;for(const q of[100,200,300,400]){x.beginPath();x.arc(R,cy,q*k,0,7);x.stroke()}
  x.fillStyle='#4d6a70';const bz=n*.030;for(const[q,a,b]of this.bina)if(q>m.s-170&&q<m.s+430)x.fillRect(X(a,b)-bz/2,Y(a,b)-bz/2,bz,bz);
  const garis=(l,a,b)=>{x.beginPath();for(let i=a;i<b;i++){const q=l[i];i===a?x.moveTo(X(q[0],q[1]),Y(q[0],q[1])):x.lineTo(X(q[0],q[1]),Y(q[0],q[1]))}},jalan=(l,a,b)=>{garis(l,a,b);x.strokeStyle='#071013';x.lineWidth=n*.078;x.stroke();x.strokeStyle='#62c6e8';x.lineWidth=n*.048;x.stroke()};
  const f=this.palsu;if(f){const d=f.s-m.s;f.tampak=d<390&&d>55&&!(d<85&&r()<.5);if(f.tampak)jalan(f.q,0,f.q.length)}
  const i=this.asal+Math.floor(m.s/10);jalan(this.p,Math.max(0,i-18),Math.min(this.p.length,i+46));
  for(const t of this.tempat){const d=t.s-m.s;if(d<-60||d>430)continue;const q=this.L.titik(Math.min(this.L.max-2,t.s),0,0,this.v2??=this.L.titik(0,0)),a=X(q.x,q.z),b=Y(q.x,q.z);x.fillStyle='#071013';x.beginPath();x.arc(a,b,n*.052,0,7);x.fill();x.fillStyle='#ffd27a';x.beginPath();x.arc(a,b,n*.034,0,7);x.fill()}
  // motor, sentiasa menghala ke atas
  x.fillStyle='#fff';x.strokeStyle='#071013';x.lineWidth=n*.022;x.beginPath();x.moveTo(R,cy-n*.078);x.lineTo(R+n*.056,cy+n*.058);x.lineTo(R,cy+n*.026);x.lineTo(R-n*.056,cy+n*.058);x.closePath();x.stroke();x.fill();
  // utara berpusing di tepi skrin: utara = -z
  {const a=Math.atan2(-c,s),q=R*.84;x.fillStyle='#071013cc';x.beginPath();x.arc(R+Math.cos(a)*q,R+Math.sin(a)*q,n*.062,0,7);x.fill();x.fillStyle='#e9eef4';x.font=`800 ${Math.round(n*.092)}px system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('U',R+Math.cos(a)*q,R+Math.sin(a)*q)}
  if(g>.1){// herot: jalur teranjak, hantu imej, kelipan
   if(rosak||r()<g*.5){const b=2+(r()*5*g|0);for(let i=0;i<b;i++){const y=r()*n|0,h=Math.min(n-y,2+r()*n*.13|0);x.drawImage(this.c,0,y,n,h,(r()-.5)*n*.34*g,y,n,h)}x.globalCompositeOperation='lighter';x.globalAlpha=.35*g;x.drawImage(this.c,(r()-.5)*n*.10,0);x.globalCompositeOperation='source-over';x.globalAlpha=1}
   if(rosak){x.fillStyle=`rgba(4,9,11,${.35+.5*r()})`;x.fillRect(0,0,n,n)}}}}
