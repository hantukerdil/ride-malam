// Radio motor: memainkan MP3 dalam radio/ ikut radio/senarai.txt, dengan warna suara radio lama dan gangguan isyarat.
const FOLDER=new URL('../radio/',import.meta.url),klip=(x,a,b)=>Math.min(b,Math.max(a,x));
export class Radio{
 constructor(bunyi,ubah,{hidup=true,suara=3}={}){this.b=bunyi;this.ubah=ubah;this.hidup=hidup;this.suara=suara;this.aktif=false;this.fasa='main';this.t=0;this.diam=0;this.i=0;this.gagal=0;this.putusT=0;this.tekan=0;this.senarai=null;bunyi.penting=d=>{this.tekan=Math.max(this.tekan,d)};
  this.sedia=fetch(new URL('senarai.txt',FOLDER),{cache:'no-cache'}).then(r=>r.ok?r.text():'').catch(()=>'').then(t=>{this.senarai=t.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));this.ubah()})}
 get ada(){return!this.senarai||this.senarai.length>0&&this.gagal<this.senarai.length}
 bina(){const a=this.b.ac;if(!a||this.el)return;const el=this.el=new Audio();el.preload='none';el.onended=()=>{this.gagal=0;this.lagu(1)};el.onplaying=()=>{this.gagal=0};el.onerror=()=>{if(!el.getAttribute('src'))return;this.gagal++;this.ubah();if(this.ada)this.lagu(1)};
  const F=(j,f,q,g)=>{const n=a.createBiquadFilter();n.type=j;n.frequency.value=f;if(q)n.Q.value=q;if(g)n.gain.value=g;return n},G=v=>{const n=a.createGain();n.gain.value=v;return n},sambung=(...l)=>l.reduce((x,y)=>(x.connect(y),y));
  // pembesar suara kecil: jalur sempit, sengau, sedikit pecah dan goyang
  const s=a.createMediaElementSource(el),mono=G(1);mono.channelCount=1;mono.channelCountMode='explicit';const ws=a.createWaveShaper();ws.curve=Float32Array.from({length:257},(_,i)=>{const x=i/128-1;return Math.tanh(x*2.4)/Math.tanh(2.4)*(x<0?.94:1)});const gy=a.createDelay(.05),lf=a.createOscillator(),lg=G(.0011);gy.delayTime.value=.012;lf.frequency.value=.7;lf.connect(lg).connect(gy.delayTime);lf.start();
  this.putus=G(1);this.desir=G(.0);this.himpit=G(1);this.kuat=G(0);sambung(s,mono,F('highpass',330,.8),F('highpass',260),F('peaking',1450,1.1,7),ws,gy,F('lowpass',2900,.9),F('lowpass',3800),this.putus,this.himpit,this.kuat,this.b.out);
  const d=a.createBufferSource();d.buffer=this.b.derau;d.loop=true;sambung(d,F('bandpass',2100,.55),this.desir,this.himpit);d.start();this.pasang()}
 pasang(){const n=this.senarai?.[this.i];if(!n||!this.el)return;this.el.src=new URL(encodeURIComponent(n),FOLDER).href}
 lagu(k){if(!this.senarai?.length)return;this.i=(this.i+k)%this.senarai.length;this.pasang();if(this.boleh)this.el.play().catch(()=>{})}
 get boleh(){return this.aktif&&this.hidup&&this.fasa!=='senyap'&&this.ada}
 /** selaraskan pemain dengan keadaan; jeda mengekalkan kedudukan lagu */
 selaras(){if(!this.el)return;if(this.boleh){if(!this.el.getAttribute('src'))this.pasang();if(this.el.paused)this.el.play().catch(()=>{})}else if(!this.el.paused)this.el.pause()}
 async mula(){const g=this.giliran=(this.giliran||0)+1;await this.sedia;if(!this.b.ac||g!==this.giliran)return;this.bina();this.aktif=true;this.selaras()}
 jeda(){this.giliran=(this.giliran||0)+1;this.aktif=false;this.selaras()}
 semula(){this.fasa='main';this.t=this.diam=0;this.tekan=0}
 tukar(){this.hidup=!this.hidup;this.selaras();this.ubah()}
 laras(d){this.suara=klip(this.suara+d,0,5);if(d>0&&!this.hidup)this.hidup=true;this.selaras();this.ubah()}
 /** dekat 0..1: main -> ganggu (berdesir, putus-putus) -> senyap -> pulih -> main */
 kemas(dt,dekat){if(!this.el)return;const t=this.b.ac.currentTime,set=(p,v,k)=>{if(p.akhir!==v){p.akhir=v;p.gain.setTargetAtTime(v,t,k)}};this.t+=dt;this.tekan-=dt;
  if(this.fasa==='main'&&dekat>.1){this.fasa='ganggu';this.t=0;this.putusT=.5}
  else if(this.fasa==='ganggu'){if(dekat<.05){this.fasa='main';this.t=0}else if(this.t>6.5||this.t>2.2&&dekat>.62){this.fasa='senyap';this.t=this.diam=0;this.selaras()}}
  else if(this.fasa==='senyap'){this.diam=dekat<.06?this.diam+dt:0;if(this.diam>1.5){this.fasa='pulih';this.t=0;this.selaras()}}
  else if(this.fasa==='pulih'){if(dekat>.1){this.fasa='ganggu';this.t=0}else if(this.t>2){this.fasa='main';this.t=0}}
  let p=1,d=.014;const u=klip(this.t/5,0,1);
  if(this.fasa==='ganggu'){if((this.putusT-=dt)<=0){this.lepas=!this.lepas;this.putusT=this.lepas?.06+Math.random()*(.14+.5*u):.10+Math.random()*(.75-.55*u)}p=this.lepas?.0:1-.45*u;d=.05+.15*u+(this.lepas?.07:0)}else if(this.fasa==='senyap'){p=0;d=this.t<.35?.16:0}else if(this.fasa==='pulih'){p=klip((this.t-.35)/1.2,0,1);p=Math.round(p*10)/10;d=Math.round((.15*(1-this.t/2)+.014)*50)/50}
  set(this.putus,p,.012);set(this.desir,Math.round(d*100)/100,.03);set(this.himpit,this.tekan>0?.16:1,this.tekan>0?.05:.45);set(this.kuat,this.hidup&&this.aktif&&this.ada?[0,.07,.15,.27,.42,.62][this.suara]:0,.05)}}
