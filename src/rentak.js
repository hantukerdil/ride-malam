// Rentak frame: kesan kadar segar skrin, had FPS yang selari dengan vsync, dan dt yang bersih.
const BIASA=[50,60,72,75,90,96,120,144,165,240];
export class Rentak{
 constructor(had=60){this.had=had;this.hz=60;this.pasti=false;this.mentah=[];this.akhir=null;this.rafAkhir=null;this.next=0;this.baki=0;this.semula()}
 semula(){this.bil=0;this.maks=0;this.tW=null}
 /** selari: had membahagi kadar skrin dengan tepat */
 get selari(){const n=this.hz/this.had;return n<=1.03||Math.abs(n-Math.round(n))<.08}
 /** panggil setiap rAF; pulang dt (saat) bila perlu lukis, atau 0 */
 tik(now){
  if(this.rafAkhir!=null){const d=now-this.rafAkhir;if(d>2&&d<60){this.mentah.push(d);if(this.mentah.length>=48){const a=this.mentah.sort((x,y)=>x-y),m=1000/a[Math.floor(a.length*.25)],b=BIASA.reduce((p,c)=>Math.abs(c-m)<Math.abs(p-m)?c:p);this.hz=Math.abs(b-m)/m<.07?b:m;this.pasti=true;this.mentah=[]}}}
  this.rafAkhir=now;
  if(this.akhir==null||now-this.akhir>250){this.akhir=now;this.next=now+1000/this.had;this.baki=0;return 1/60}
  const T=1000/this.hz,d=now-this.akhir,N=this.hz/this.had;
  if(N>1.03){if(this.selari){if(d<(Math.round(N)-.5)*T)return 0}else{if(now<this.next-T*.5)return 0;this.next+=1000/this.had;if(this.next<now)this.next=now+1000/this.had*.5}}
  this.akhir=now;if(this.tW==null)this.tW=now;else{this.bil++;this.maks=Math.max(this.maks,d)}
  // kemas ke gandaan vsync; baki dipulangkan perlahan supaya jam tidak hanyut
  const k=Math.max(1,Math.round(d/T))*T,s=Math.abs(d-k)<T*.3?k:d;this.baki+=d-s;const b=this.baki*.08;this.baki-=b;return Math.min(.1,(s+b)/1000)}
 /** statistik setiap ~1 saat: {fps, lambat(ms)} */
 kira(now){if(this.tW==null||now-this.tW<1000)return null;const r={fps:this.bil*1000/(now-this.tW),lambat:this.maks};this.bil=0;this.maks=0;this.tW=now;return r}}
