// Tepi jalan: rumah kampung, gerai tutup, papan tanda, pagar jalan. Semua bentuk asal.
import * as T from 'three';import{Bentuk}from'./bentuk.js';import{PANJANG,GERAI}from'./tetapan.js';
/** s: jarak, w: sisi (+ kanan), p: panjang sepanjang jalan, l: lebar */
export const RUMAH=[
 {s:58,w:12.5,p:7.5,l:6,j:'rumah',dinding:0x6d7f74,bumbung:0x5b6468,nyala:1},
 {s:172,w:6.9,p:4.6,l:2.6,j:'gerai',dinding:0x5d4a36,bumbung:0x6a6f72},
 {s:192,w:13.5,p:8.5,l:6.5,j:'rumah',dinding:0x7a6a50,bumbung:0x6b3c30,nyala:0},
 {s:352,w:-11.5,p:7.5,l:5.5,j:'rumah',dinding:0x55697a,bumbung:0x5d6669,nyala:1},
 {s:388,w:12,p:8,l:6,j:'rumah',dinding:0x80745c,bumbung:0x59615f,nyala:2},
 {s:618,w:13,p:8,l:6,j:'rumah',dinding:0x6b5a46,bumbung:0x6e4034,nyala:1},
 {s:648,w:6.9,p:5.2,l:2.6,j:'gerai',dinding:0x4c5b52,bumbung:0x74654c},
 {s:668,w:6.7,p:3.8,l:2.4,j:'gerai',dinding:0x5d4a36,bumbung:0x6a6f72},
 {s:738,w:-11.5,p:7,l:5.5,j:'rumah',dinding:0x706a5c,bumbung:0x565e62,nyala:0},
 {s:908,w:-12,p:8,l:5.5,j:'rumah',dinding:0x5f7468,bumbung:0x6b3c30,nyala:1},
 {s:1120,w:12.5,p:7.5,l:5.5,j:'rumah',dinding:0x80745c,bumbung:0x565e62,nyala:1},
 {s:1168,w:-11.5,p:7.1,l:5.5,j:'rumah',dinding:0x5f7468,bumbung:0x6e4034,nyala:0},
 {s:1290,w:13,p:7.1,l:6.5,j:'rumah',dinding:0x6d7f74,bumbung:0x6e4034,nyala:2},
 {s:1322,w:6.9,p:4.3,l:2.6,j:'gerai',dinding:0x6d7f74,bumbung:0x59615f},
 {s:1342,w:6.8,p:4.5,l:2.6,j:'gerai',dinding:0x7a6a50,bumbung:0x5b6468},
 {s:1405,w:-12,p:7.8,l:5.5,j:'rumah',dinding:0x6d7f74,bumbung:0x6e4034,nyala:1},
 {s:1478,w:12.5,p:7.2,l:5.5,j:'rumah',dinding:0x706a5c,bumbung:0x565e62,nyala:0},
 {s:1655,w:-11.5,p:7.9,l:5.5,j:'rumah',dinding:0x6d7f74,bumbung:0x6e4034,nyala:1},
 {s:1905,w:13,p:7.9,l:5.5,j:'rumah',dinding:0x7a6a50,bumbung:0x5b6468,nyala:1},
 {s:1990,w:6.9,p:4.7,l:2.6,j:'gerai',dinding:0x7a6a50,bumbung:0x5d6669},
 {s:2065,w:-12,p:7.6,l:5.5,j:'rumah',dinding:0x6b5a46,bumbung:0x5b6468,nyala:0},
 {s:2110,w:12.5,p:7.9,l:6.5,j:'rumah',dinding:0x5f7468,bumbung:0x565e62,nyala:2},
 {s:2168,w:13,p:7.3,l:6.5,j:'rumah',dinding:0x6b5a46,bumbung:0x565e62,nyala:0},
 {s:2345,w:-11.5,p:7.3,l:5.5,j:'rumah',dinding:0x6d7f74,bumbung:0x6e4034,nyala:1},
 {s:2520,w:13,p:8.1,l:6.5,j:'rumah',dinding:0x6d7f74,bumbung:0x6e4034,nyala:0},
 {s:2562,w:6.9,p:4.2,l:2.6,j:'gerai',dinding:0x706a5c,bumbung:0x6e4034},
 {s:2690,w:-12,p:7.6,l:5.5,j:'rumah',dinding:0x55697a,bumbung:0x59615f,nyala:1},
 {s:2890,w:-11.5,p:7.9,l:5.5,j:'rumah',dinding:0x80745c,bumbung:0x5d6669,nyala:0},
 {s:GERAI,w:7.7,p:8,l:3.4,j:'terang',dinding:0x8a6f4a,bumbung:0x8d4a36}];
const PAGAR=[[84,150],[214,336],[412,598],[688,772],[826,984]];
// selepas 1 km: pagar di luar selekoh kiri, dikira daripada lengkung jalan
const pagarAuto=L=>{for(const c of selekoh(L))if(c.t<0&&c.a>1000){const a=c.a-24,b=Math.min(PANJANG-20,c.b+22),z=PAGAR[PAGAR.length-1];if(a<z[1]+12)z[1]=Math.max(z[1],b);else PAGAR.push([Math.round(a/2)*2,b])}};
// jubin papan tanda: 0 kiri, 1 kanan, 2 Kundasang, 3 kurangkan laju, 4 chevron kiri, 5 chevron kanan, 6 kampung, 7 tutup
const PAPAN=[[1096,-4.8,6,1.25],[1380,-4.9,2,1.5],[1880,-4.8,6,1.25],[2440,-4.9,2,1.5],[2660,-4.8,6,1.25],[30,-4.9,2,1.5],[44,-4.8,6,1.25],[340,-4.8,6,1.25],[690,-4.9,2,1.5]];
/** muka pagar kanan pada s: jarak dari garis tengah yang tidak boleh dilepasi. Melebar 6 m sebelum dan selepas pagar supaya motor ditolak masuk dengan lembut */
export const MUKA=4.63;
export function mukaPagar(s){let d=99;for(const[a,b]of PAGAR)d=Math.min(d,Math.max(a-s,s-b,0));return d>6?Infinity:MUKA+d/6*1.2}
/** cari selekoh dari lengkung jalan. k<0 membelok ke kiri pemain, k>0 ke kanan. Papan dan chevron mengikut tanda ini. */
export function selekoh(L){const o=[];let c=null;for(let s=2;s<PANJANG+12;s++){const k=L._(L.kl,s);if(Math.abs(k)>1/150){if(c&&Math.sign(k)===c.t){c.b=s;c.k=Math.max(c.k,Math.abs(k))}else{c={a:s,b:s,t:Math.sign(k),k:Math.abs(k)};o.push(c)}}else if(c&&s-c.b>10)c=null}return o.filter(c=>c.b-c.a>14)}
function papanSelekoh(L){const o=[];for(const c of selekoh(L)){const a=c.a-42;if(a>8){o.push([a,-4.8,c.t<0?0:1,1.15]);if(c.k>1/85)o.push([a-15,-4.8,3,1.2])}const n=Math.min(6,Math.floor((c.b-c.a)/13)+1);for(let i=0;i<n;i++)o.push([c.a+6+i*13,c.t<0?5:-4.75,c.t<0?4:5,.95])}return o}
const kayu=0x4a3c2e,gelap=0x15181a;
function rumah(o,tinggiTiang){const b=new Bentuk(),n=new Bentuk(),P=o.p,Lb=o.l,H=2.5,y0=0,zD=-Lb/2;
 for(const x of[-P/2+.25,0,P/2-.25])for(const z of[-Lb/2+.25,0,Lb/2-.25])b.kotak(.2,tinggiTiang,.2,kayu,x,y0-tinggiTiang/2,z);
 b.kotak(P,.16,Lb,0x3b3026,0,0,0);b.kotak(P-.2,H,Lb-1.7,o.dinding,0,H/2,.75);
 for(let x=-P/2+.5;x<P/2-.2;x+=.55)b.kotak(.035,H,.03,gelap,x,H/2,zD+1.58);
 // beranda
 for(let x=-P/2+.12;x<=P/2;x+=(P-.24)/4)b.kotak(.11,H,.11,0x8a8578,x,H/2,zD+.1);b.kotak(P,.07,.08,0x8a8578,-.0,.85,zD+.1);for(let x=-P/2+.3;x<P/2-1.6;x+=.28)b.kotak(.04,.8,.04,0x8a8578,x,.45,zD+.1);
 b.kotak(.95,2,.06,0x33261b,P/2-1.5,1.05,zD+1.57);
 [-P/2+1.5,-P/2+3.5].forEach((x,i)=>{const hidup=o.nyala>i;b.kotak(1.25,1.15,.05,0x9a9484,x,1.5,zD+1.57);(hidup?n:b).kotak(1.05,.95,.05,hidup?[1.5,.78,.26]:gelap,x,1.5,zD+1.55);for(const u of[-.26,0,.26])b.kotak(.05,.95,.05,0x9a9484,x+u,1.5,zD+1.53)});
 // bumbung zink berabung sepanjang jalan
 const e=.55,lari=Lb/2+e,naik=1.55,a=Math.atan(naik/lari),pj=Math.hypot(lari,naik);for(const k of[-1,1]){b.kotak(P+1.1,.06,pj,o.bumbung,0,H+naik/2+.02,k*lari/2,k*a,0,0);for(let x=-P/2-.4;x<P/2+.5;x+=.45)b.kotak(.05,.05,pj,o.bumbung,x,H+naik/2+.07,k*lari/2,k*a,0,0)}
 for(const x of[-P/2+.12,P/2-.12]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x,H,-Lb/2,x,H,Lb/2,x,H+naik*.9,0,x,H,Lb/2,x,H,-Lb/2,x,H+naik*.9,0],3));b.geo(g,o.dinding)}
 // tangga ke arah jalan
 const t=Math.min(8,Math.ceil(Math.max(.4,tinggiTiang-.4)/.24));for(let i=0;i<t;i++)b.kotak(1,.06,.28,kayu,P/2-1.5,-.12-i*.24,zD-.15-i*.27);
 if(o.nyala){n.geo(new T.SphereGeometry(.07,8,6),[2.4,1.7,.9],P/2-2.5,2.15,zD+.7)}return[b,n]}
function gerai(o){const b=new Bentuk(),P=o.p,Lb=o.l;for(const x of[-P/2+.1,P/2-.1]){b.kotak(.1,2.7,.1,kayu,x,1.1,-Lb/2+.1);b.kotak(.1,2.35,.1,kayu,x,.95,Lb/2-.1)}
 b.kotak(P,.06,Lb+.9,o.bumbung,0,2.32,-.2,.13,0,0);for(let x=-P/2+.1;x<P/2;x+=.4)b.kotak(.05,.05,Lb+.9,o.bumbung,x,2.37,-.2,.13,0,0);
 b.kotak(P-.1,.9,.08,o.dinding,0,.3,-Lb/2+.15);b.kotak(P,.07,.7,0x7a6a52,0,.78,-Lb/2+.3);b.kotak(P-.1,2.1,.06,o.dinding,0,.85,Lb/2-.1);
 // kanvas biru diikat menutup bahagian depan
 for(let x=-P/2+.25;x<P/2-.2;x+=.32)b.kotak(.33,1.32,.05,Math.round(x*3)%2?0x2c4f78:0x254467,x,1.48,-Lb/2+.18+Math.sin(x*4)*.025);b.kotak(P,.05,.05,0xb5a98c,0,1.0,-Lb/2+.1);
 // kerusi bertindan dan kotak sayur
 for(let i=0;i<4;i++)b.kotak(.42,.05,.42,0x8c2f2a,P/2+.5,.25+i*.1,-.2);for(const q of[-.18,.18])for(const z of[-.38,-.02])b.kotak(.04,.5,.04,0x8c2f2a,P/2+.5+q,0,z);
 for(let i=0;i<3;i++)b.kotak(.6,.32,.42,0x7d6a45,-P/2-.55,-.02+i*.34,.1+(i%2)*.06,0,i*.12,0);return[b,null]}
/** gerai di garisan tamat: lampu kalimantang, mentol berwarna, buah dan sayur */
function geraiTerang(o){const b=new Bentuk(),n=new Bentuk(),P=o.p,Lb=o.l,f=-Lb/2;b.kotak(P+1,.16,Lb+1.6,0x6b6257,0,-.1,-.3);for(const x of[-P/2+.1,0,P/2-.1]){b.kotak(.12,2.9,.12,kayu,x,1.4,f+.1);b.kotak(.12,2.5,.12,kayu,x,1.2,-f-.1)}
 b.kotak(P+.6,.07,Lb+1.4,o.bumbung,0,2.78,-.3,.12,0,0);b.kotak(P,2.4,.07,o.dinding,0,1.2,-f-.1);for(const x of[-P/2+.04,P/2-.04])b.kotak(.06,1.3,Lb-.3,o.dinding,x,.65,0);
 b.kotak(P-.3,.85,.8,0x7a5a36,0,.42,f+.55);b.kotak(P-.2,.06,.95,0xb08a56,0,.88,f+.5);
 const W=[0xd8452a,0xe8b020,0x4f9a34,0xe07820,0x7cb342,0xc0302c];for(let i=0;i<12;i++){const x=-P/2+.5+i*.63;b.kotak(.54,.12,.6,0x9a7444,x,.97,f+.48);for(let j=0;j<9;j++)b.geo(new T.IcosahedronGeometry(.075,0),W[i%6],x-.17+(j%3)*.17,1.07+(j%2)*.03,f+.3+(j/3|0)*.18)}
 for(let r=0;r<3;r++){b.kotak(P-.6,.05,.32,0xa07c4c,0,1.15+r*.45,-f-.32);for(let i=0;i<20;i++)b.silinder(.055,.22,[0xc9462f,0x3f7fb5,0xe3c04a,0x5f9e56][(i+r)%4],-P/2+.55+i*.36,1.29+r*.45,-f-.32,0,0,6)}
 for(const x of[-2.6,-1,1.3,2.9])for(let j=0;j<7;j++)b.kotak(.05,.2,.06,0xe6c52e,x+(j%3)*.07-.07,2.25-(j/3|0)*.14,f+.15,0,0,(j%3-1)*.25);
 for(const x of[-2.2,0,2.2])n.kotak(1.25,.05,.07,[3.2,3.3,3.1],x,2.52,.1);b.kotak(3.8,.8,.05,0x3a2413,0,3.5,f-.5);
 const C=[[2.6,.5,.2],[.4,2.2,.6],[2.6,1.8,.4],[.4,.9,2.8]];for(let i=0;i<22;i++)n.geo(new T.IcosahedronGeometry(.045,0),C[i%4],-P/2-.1+i*(P+.2)/21,2.62-.12*Math.abs(Math.sin(i*.52)),f-.62);
 for(const x of[-1.6,1.6]){b.kotak(.9,.05,.9,0x3f6fa0,x,.62,f-1.5);b.kotak(.08,.6,.08,0x555a5c,x,.3,f-1.5);for(const q of[-.75,.75]){b.kotak(.34,.05,.34,0x9c2f2a,x+q,.4,f-1.5);b.kotak(.05,.4,.05,0x9c2f2a,x+q,.2,f-1.5)}}return[b,n]}
function atlas(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');const di=(i,f)=>{x.save();x.translate(i%4*256,(i/4|0)*256);x.beginPath();x.rect(0,0,256,256);x.clip();f();x.restore()};x.textAlign='center';x.textBaseline='middle';
 const berlian=k=>{x.translate(128,128);x.save();x.rotate(Math.PI/4);x.fillStyle='#e8b408';x.fillRect(-84,-84,168,168);x.strokeStyle='#15120a';x.lineWidth=7;x.strokeRect(-75,-75,150,150);x.restore();x.scale(k,1);x.strokeStyle='#15120a';x.lineWidth=17;x.lineJoin='round';x.beginPath();x.moveTo(-26,58);x.lineTo(-26,6);x.quadraticCurveTo(-26,-26,8,-26);x.lineTo(22,-26);x.stroke();x.fillStyle='#15120a';x.beginPath();x.moveTo(18,-56);x.lineTo(56,-26);x.lineTo(18,4);x.fill()};
 const segi=(w,h,bg,tepi,f)=>{x.translate(128,128);x.fillStyle=bg;x.beginPath();x.roundRect(-w/2,-h/2,w,h,12);x.fill();x.strokeStyle=tepi;x.lineWidth=6;x.beginPath();x.roundRect(-w/2+7,-h/2+7,w-14,h-14,8);x.stroke();f()};const teks=(t,y,z,w)=>{x.fillStyle=w;x.font=`700 ${z}px sans-serif`;x.fillText(t,0,y)};
 const chev=k=>segi(170,220,'#e8b408','#e8b408',()=>{x.scale(k,1);x.fillStyle='#15120a';x.beginPath();x.moveTo(-58,-92);x.lineTo(-4,-92);x.lineTo(62,0);x.lineTo(-4,92);x.lineTo(-58,92);x.lineTo(8,0);x.fill()});
 di(0,()=>berlian(-1));di(1,()=>berlian(1));di(2,()=>segi(250,130,'#0b5a34','#eef3ea',()=>{teks('Kundasang',-22,40,'#f2f5ee');x.strokeStyle='#f2f5ee';x.lineWidth=9;x.beginPath();x.moveTo(0,48);x.lineTo(0,16);x.moveTo(-15,30);x.lineTo(0,14);x.lineTo(15,30);x.stroke()}));
 di(3,()=>segi(210,170,'#e9ebe6','#b3201c',()=>{teks('KURANGKAN',-26,30,'#15181c');teks('LAJU',28,52,'#15181c')}));di(4,()=>chev(-1));di(5,()=>chev(1));di(6,()=>segi(250,110,'#17406e','#eef3ea',()=>teks('Kg. Embun',2,42,'#f2f5ee')));di(7,()=>segi(220,110,'#d9d2bd','#d9d2bd',()=>teks('TUTUP',3,62,'#8c1f1a')));
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function binaTepi(S,L,U,ht){pagarAuto(L);const ketul=[],mat=new T.MeshLambertMaterial({vertexColors:true}),nyala=new T.MeshBasicMaterial({vertexColors:true}),nyalaJauh=new T.MeshBasicMaterial({vertexColors:true,fog:false}),D=new T.Object3D(),papan=[];for(const p of[...papanSelekoh(L),...PAPAN])if(p[0]>5&&!papan.some(q=>Math.sign(q[1])===Math.sign(p[1])&&Math.abs(q[0]-p[0])<7))papan.push([...p,0]);
 for(const o of RUMAH){const sd=Math.sign(o.w),tepi=[-1,1].flatMap(a=>[-1,1].map(b=>ht(o.s+a*o.p/2,o.w+b*o.l/2))),lo=Math.min(...tepi),hi=Math.max(...tepi);const ru=o.j==='rumah',y=ru?Math.max(hi+.55,.35):ht(o.s,o.w)+.12;const[b,n]=ru?rumah(o,y-lo+.5):o.j==='terang'?geraiTerang(o):gerai(o);
  const g=new T.Group();L.tanah(o.s,o.w,y,g.position);g.rotation.y=-L.arah(o.s)+(sd<0?Math.PI:0);const m=new T.Mesh(b.jadi(),mat);g.add(m);if(n&&n.p.length)g.add(new T.Mesh(n.jadi(),o.j==='terang'?nyalaJauh:nyala));S.add(g);ketul.push({o:g,a:o.s-5,b:o.s+6,d:o.j==='terang'?260:170});if(o.j==='terang'){const c=document.createElement('canvas');c.width=512;c.height=88;const x=c.getContext('2d');x.fillStyle='#ffd257';x.fillRect(0,0,512,88);x.fillStyle='#7a1710';x.font='800 58px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('GERAI SUBUH',256,47);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const q=new T.Mesh(new T.PlaneGeometry(3.6,.62),new T.MeshBasicMaterial({map:t,fog:false,color:0xb8b0a0}));q.position.set(0,3.5,-o.l/2-.6);q.rotation.y=Math.PI;g.add(q)}else if(!ru)papan.push([o.s-o.p/2-.02,o.w-.55,7,.62,-.75])}
 // pagar jalan gelombang W
 {const mp=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.42,metalness:.15}),pf=[[.72,.0],[.66,-.055],[.57,-.055],[.52,0],[.47,-.055],[.38,-.055],[.32,0]],a=new T.Vector3();for(const[s0,s1]of PAGAR.flatMap(([a,b])=>{const o=[];for(let s=a;s<b;s+=90)o.push([s,Math.min(b,s+90),a,b]);return o}).map(x=>x)){const u0=PAGAR.find(([a,b])=>s0>=a&&s0<b),b=new Bentuk(),p=[],c=[],ix=[];let pertama=true;for(let s=s0;s<=s1;s+=2){const hujung=Math.min(1,Math.min(s-u0[0],u0[1]-s)/5),w=4.72,d0=p.length/3;for(const[y,z]of pf){L.titik(s,w+z,y*hujung-.28*(1-hujung)-.08,a);p.push(a.x,a.y,a.z);c.push(.36,.38,.40)}if(!pertama)for(let j=0;j<6;j++){const u=d0-7+j,v=d0+j;ix.push(u,v,u+1,u+1,v,v+1)}pertama=false;if(((s-s0)/2)%2==0&&hujung===1){L.titik(s,w+.08,.2,a);b.kotak(.1,1.1,.12,0x5c6164,a.x,a.y,a.z,0,-L.arah(s),0)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();for(const o of[new T.Mesh(g,mp),...(b.p.length?[new T.Mesh(b.jadi(),mat)]:[])]){o.frustumCulled=false;S.add(o);ketul.push({o,a:s0,b:s1,d:330})}}}
 // papan tanda memantul bila kena lampu
 {const g=new T.PlaneGeometry(1,1),n=papan.length,tile=new Float32Array(n*2),im=new T.InstancedMesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uLampu:U.uLampu,uArah:U.uArah,uTinggi:U.uTinggi,uKuat:U.uKuat,t:{value:atlas()}},vertexShader:`attribute vec2 tile;uniform vec3 uLampu,uArah;uniform float uTinggi,uKuat;varying float k;varying vec2 v;void main(){v=(uv+tile)*vec2(.25,.5);vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);vec3 d=p.xyz-uLampu;float r=length(d);k=(.03+1.05*uKuat*smoothstep(.74,.97,dot(d/r,uArah)))*exp(-r*(.024-.010*uTinggi));gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`uniform sampler2D t;varying float k;varying vec2 v;void main(){vec4 c=texture2D(t,v);if(c.a<.5)discard;gl_FragColor=vec4((gl_FrontFacing?c.rgb:vec3(.1))*k*.85,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}),n),tg=new T.InstancedMesh(new T.CylinderGeometry(.035,.035,1,6),new T.MeshLambertMaterial({color:0x7c8286}),n);
  papan.forEach(([s,w,j,z,dy],i)=>{const gr=ht(s,w),y=dy?1.05:Math.max(gr,-.3)+(j===4||j===5?1.15:2.0);L.titik(s,w,y,D.position);D.rotation.set(0,-L.arah(s)-Math.PI/2+(w<0?.06:-.06),0);D.scale.setScalar(z);D.updateMatrix();im.setMatrixAt(i,D.matrix);tile.set([j%4,j<4?1:0],i*2);const ti=y+z*.3-gr+.4;L.titik(s+.05,w,gr-.4+ti/2,D.position);D.scale.set(dy?.01:1,ti,dy?.01:1);D.updateMatrix();tg.setMatrixAt(i,D.matrix)});g.setAttribute('tile',new T.InstancedBufferAttribute(tile,2));im.frustumCulled=tg.frustumCulled=false;S.add(im,tg)}
 return ketul}
