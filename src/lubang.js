// Lubang jalan: kedudukan rawak setiap pusingan, tiga saiz, dan sentiasa ada laluan kosong di lorong kiri.
import{PANJANG}from'./tetapan.js';
/** s,w: kedudukan; a,b: separuh panjang dan lebar; z: kuat (.4 kecil, .7 sederhana, 1 besar); air: 0/1; n: benih bentuk */
export const LUBANG=[],TITIK=[0],RUANG=1.3;
const KIRI=-3.4,TENGAH=-.05;
export function acakLubang(r,L){LUBANG.length=0;let s=78+22*r(),akhir=-1;const tambah=(s,w,a,b,z,air)=>LUBANG.push({s,w,a,b,z,air,n:r()*9});
 while(s<PANJANG-45){const tajam=Math.abs(L.lengkung(s))>1/85;let x=r();if(akhir===0&&x<.34)x+=.34;const kiri=r()<.5,di=b=>kiri?KIRI+b+.02+.1*r():TENGAH-b-.02-.1*r();
  if(x<.34&&!tajam){const b=.68+.2*r();tambah(s,di(b),1.1+.6*r(),b,1,1);akhir=0}
  else if(x<.64){const b=.42+.16*r();tambah(s,di(b)+(kiri?1:-1)*.25*r(),.6+.35*r(),b,.7,r()<.3?1:0);akhir=1}
  else{const n=2+(r()*3|0);for(let i=0;i<n;i++){const b=.2+.17*r(),j=.2+.95*r();tambah(s+i*2.3+r(),(kiri?KIRI+b:TENGAH-b)+(kiri?1:-1)*j*.8,b*(1.1+.6*r()),b,.4,0)}akhir=2}
  if(r()<.3){const b=.3+.3*r();tambah(s+r()*8,1+1.5*r(),b*1.5,b,b>.45?.7:.4,0)}
  s+=44+62*r()}
 LUBANG.sort((p,q)=>p.s-q.s);
 // titik semak setiap kira-kira 60 m, tidak pernah betul-betul sebelum lubang
 TITIK.length=1;for(let t=60;t<PANJANG-30;t+=60)for(let u=t;u<t+40;u+=4)if(!LUBANG.some(h=>h.w<0&&h.s>u-4&&h.s<u+22)){TITIK.push(u);break}}
/** lebar laluan kosong terbesar di lorong kiri pada jarak s (untuk ujian) */
export function ruangElak(s){let t=[[KIRI-.05,TENGAH+.05]];for(const h of LUBANG)if(h.w<0&&Math.abs(h.s-s)<h.a+1)t=t.flatMap(([a,b])=>[[a,Math.min(b,h.w-h.b-.1)],[Math.max(a,h.w+h.b+.1),b]].filter(([x,y])=>y>x));return Math.max(0,...t.map(([a,b])=>b-a))}
