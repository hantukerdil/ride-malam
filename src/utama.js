// Ride Malam, Peringkat 3.0: 3 km dengan cara main penuh. Fizik, kamera, lampu, kawalan, paparan.
import * as T from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{RenderPass}from'three/addons/postprocessing/RenderPass.js';import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
import{Laluan,binaDunia,cahayaSprite,rng}from'./dunia.js';import{PANJANG,MULA,GERAI}from'./tetapan.js';import{LUBANG,TITIK,acakLubang}from'./lubang.js';import{skuter,penunggang}from'./skuter.js';import{Rentak}from'./rentak.js';import{Trafik,acakTrafik}from'./trafik.js';import{Kejadian}from'./kejadian.js';import{Angin}from'./angin.js';import{Bunyi}from'./bunyi.js';import{Zarah}from'./zarah.js';import{Cuaca}from'./cuaca.js';import{buatKabur,tajam,kekalAlfa}from'./kabur.js';import{Cermin}from'./cermin.js';import{mukaPagar,MUKA}from'./tepi.js';import{muatGunung}from'./gunung.js';import{Peta}from'./peta.js';import{Radio}from'./radio.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),UJI=q.has('uji'),klip=(x,a,b)=>Math.min(b,Math.max(a,x)),hal=(r,dt)=>1-Math.exp(-r*dt);
const simpan=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},baca=k=>{try{return localStorage.getItem(k)}catch{return null}};
/** ?tanpa=2,3,6 menutup kesan itu, untuk membandingkan FPS di tablet */
const tanpa=new Set((q.get('tanpa')||'').split(',')),kesan=n=>!tanpa.has(String(n))&&(n===2||tahap==='tinggi');
let bantuan=q.get('bantuan')||baca('bantuan')||'sedikit';
let tahap=q.get('grafik')||baca('grafik')||'tinggi',mod='menu',skala=1;
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:UJI});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.35;R.info.autoReset=false;$('kanvas').append(R.domElement);
const fc=0x080d15,S=new T.Scene();S.fog=new T.FogExp2(fc,.0185);const C=new T.PerspectiveCamera(56,2,.08,3000);
const U={uT:{value:0},uTinggi:{value:0},uKuat:{value:1},uMot:{value:new T.Vector2()},uLampu:{value:new T.Vector3()},uArah:{value:new T.Vector3(1,0,0)}};
// persekitaran pantulan malam untuk skuter sahaja
function persekitaran(){const s=new T.Scene();s.background=new T.Color(.012,.018,.03);const p=(c,i,x,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...x);m.lookAt(0,0,0);s.add(m)};p(0x7fa4e0,1.5,[-4,5,0],7,2);p(0x6f92d0,1.0,[-3,2,-5],2,4);p(0x6f92d0,1.0,[-3,2,5],2,4);p(0xffd9a0,.3,[6,.5,0],4,2);const g=new T.PMREMGenerator(R),t=g.fromScene(s,.04).texture;g.dispose();return t}
const ambil=async f=>(await fetch(new URL('../data/'+f,import.meta.url))).json(),data=await ambil('jalan-5km.json'),tempat=q.get('tempat');
// pratonton dari tempat lain di jalan sebenar: ?tempat=tengah atau ?tempat=dekat
if(tempat==='tengah'||tempat==='dekat'){const t=(await ambil('tempat.json'))[tempat];data.puncak=t.puncak;data.jalan=[...Array(MULA-5).fill(t.jalan[0]),...t.jalan]}
const L=new Laluan(data.jalan),W=binaDunia(S,L,data,U),gunung=await muatGunung(W.langit,U,data.jalan[MULA],data.puncak).catch(e=>{console.warn('Gunung gagal dimuat',e);return null});
const env=persekitaran(),motor=new T.Group(),badan=new T.Group(),K=skuter(),O=penunggang();K.group.add(O.group);badan.add(K.group);motor.add(badan);S.add(motor);motor.rotation.order='YZX';
motor.traverse(o=>{if(o.material&&'envMap'in o.material){o.material.envMap=env;o.material.envMapIntensity=o.material.metalness>.05&&o.material.roughness<.4?1.15:.6}});
const bulan=new T.DirectionalLight(0x6a88bd,.42);bulan.position.set(-5,8,3);S.add(bulan,new T.HemisphereLight(0x50688f,0x0a0c0a,.35));
const spot=new T.SpotLight(0xffe3b4,900,110,.42,.85,1.5);S.add(spot,spot.target);const isi=new T.PointLight(0xa9c2ee,19,8,1.7);S.add(isi);
const gt=cahayaSprite(),sp=(c,s,o)=>{const m=new T.Sprite(new T.SpriteMaterial({map:gt,color:c,blending:T.AdditiveBlending,depthWrite:false,opacity:o,fog:false}));m.scale.setScalar(s);m.renderOrder=6;return m};
const gE=[-1,1].map(s=>{const m=sp(0xff0806,.34,.3);m.position.set(-.93,.865,s*.12);badan.add(m);return m});const gD=sp(0xffdca0,1.1,.28);gD.position.set(.95,.78,0);badan.add(gD);
// kabus rendah
const kabus=[];{const r=rng(31);for(let i=0;i<16;i++){const m=new T.Sprite(new T.SpriteMaterial({map:W.kabusTex,color:0x5a6c86,transparent:true,depthWrite:false,opacity:.06+r()*.05,fog:false}));m.userData={d:16+i*5.5,w:(r()-.5)*34,y:.6+r()*1.8,f:r()*6.28};const z=13+r()*15;m.scale.set(z,z*.24,1);m.renderOrder=4;kabus.push(m);S.add(m)}}
// kon lampu dalam kabus: dikira pada resolusi rendah, kemudian ditampal
const rtB=new T.WebGLRenderTarget(192,108,{type:T.HalfFloatType,depthBuffer:false}),Sb=new T.Scene(),Cb=new T.Camera(),UB={...U,iv:{value:new T.Matrix4()},cam:{value:new T.Vector3()},tanah:{value:new T.Vector4()},nz:U.nz,terus:{value:1}};
Sb.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:UB,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform mat4 iv;uniform vec3 cam,uLampu,uArah;uniform vec4 tanah;uniform float uT,uTinggi,uKuat,terus;uniform sampler2D nz;

void main(){vec4 f=iv*vec4(v,1.,1.);vec3 d=normalize(f.xyz/f.w-cam);float st=max(0.,dot(uLampu-cam,uArah)-.2)/max(.2,dot(d,uArah)),s=0.,c0=mix(.945,.915,uTinggi);
// enam helai kabus sahaja: setiap satu hanyut dengan kadar sendiri, jadi gumpalan kelihatan berguling perlahan
for(int i=0;i<6;i++){float a=float(i),t=1.6+a*1.7+a*a*mix(1.0,1.55,uTinggi);vec3 p=cam+d*(st+t);if(dot(p,tanah.xyz)+tanah.w<0.)break;vec3 q=p-uLampu;float r=length(q),c=dot(q/max(r,.01),uArah);
 vec2 h=vec2(uT*(.016+.004*a),-uT*.007);float n=texture2D(nz,p.xz*.055+vec2(p.y*.09,a*.37)+h).r*.55+texture2D(nz,vec2(p.x+p.z,p.y*1.7)*.045+a*.21-h*1.4).g*.45;n=smoothstep(.28,.78,n);
 s+=smoothstep(c0,.998,c)*(.10+1.15*n)/(1.+r*r*.03)*exp(-r*.022)*(1.7+a*2.1);}
gl_FragColor=vec4(vec3(1.,.86,.62)*s*uKuat*terus*(.092+.04*uTinggi),1.);}`})));
const tampal=new T.Mesh(new T.PlaneGeometry(90,60),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:rtB.texture},r:{value:new T.Vector2()}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D t;uniform vec2 r;void main(){vec2 u=gl_FragCoord.xy/r,e=vec2(1.3/192.,1.3/108.);vec3 c=texture2D(t,u).rgb*.28;for(int i=0;i<8;i++){float a=float(i)*.785;c+=texture2D(t,u+e*vec2(cos(a),sin(a))*(mod(float(i),2.)+1.)).rgb*.09;}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));tampal.renderOrder=5;tampal.frustumCulled=false;S.add(tampal);
// trafik, kejadian, angin. Satu lampu titik dikongsi supaya bilangan lampu (dan shader) tidak berubah semasa menunggang
const trafik=new Trafik(S,L,U,gt),kejadian=new Kejadian(S,L,gt,{takut:n=>takut(n),meter:()=>P.takut,petua:(t,d)=>{if(pertama)petua(t,d)},tawa:(p,j)=>bunyi.tawa(p,j),jerit:(v,p)=>bunyi.jerit(v,p),anjing:p=>bunyi.anjing(p),cengkerik:(v,t)=>bunyi.cengkerik(v,t),ht:(s,w)=>W.ht(s,w),trafikDekat:()=>!!trafik.dekat&&trafik.dekat.s-m.s<110,amaran:x=>{if(x!==P.amaran){P.amaran=x;if(!pertama&&x)return;$('lampu').classList.toggle('kini',x);$('lTeks').textContent=x?'SEKARANG!':'Lampu tinggi'}},hilangImbang:k=>{m.oleng=1.9;m.gb=1.4;bunyi.jerit(.8,k);getar([120,40,120]);kilat('#c00a04')},tangkap:()=>{m.tangkap=true;document.body.classList.add('tangkap');lepas();petua('',0);getar([300,60,300])}}),angin=new Angin(S),lampuKongsi=new T.PointLight(0xffe2b8,0,24,1.5);S.add(lampuKongsi);let silau=0;
const cuaca=new Cuaca(S,U),air=new Zarah(S,190,0xc9d8ea,.06,gt,false),kabut=new Zarah(S,48,0x8fa6c4,1.25,gt,true,.13),api=new Zarah(S,170,0xffa040,.075,gt,true),bunyi=new Bunyi(),cermin=new Cermin(S,K.stereng);api.o.material.color.setRGB(3,1.35,.35);
S.traverse(o=>{if(o.isLight)o.layers.enable(2)});
/** air lubang: tirai titisan ke dua sisi dan kabut halus yang tertinggal */
const semprot=(n,v)=>{if(!kesan(3))return;const c=L.titik(m.s+.7,m.w,.05),h=L.arah(m.s);n=n*2.6|0;for(let i=0;i<n/2;i++){const sd=(Math.random()<.5?-1:1)*(1.2+Math.random()*3.4),u=v*(.55+.5*Math.random());kabut.pancar(c,Math.cos(h)*u-Math.sin(h)*sd,1+Math.random()*(1+v*.10),Math.sin(h)*u+Math.cos(h)*sd,.35+.45*Math.random())}for(let i=0;i<n;i++){const a=(Math.random()<.5?-1:1)*(.25+.75*Math.random()),u=v*(.55+.5*Math.random()),sd=a*4.2;air.pancar(c,Math.cos(h)*u-Math.sin(h)*sd,1+Math.random()*(1+v*.13),Math.sin(h)*u+Math.cos(h)*sd,.7)}};
const percikApi=(n,s,w,v,kuat=1,y=.12)=>{const c=L.titik(s,w,y),h=L.arah(s);for(let i=0;i<n;i++){const u=v*(.2+.7*Math.random())+(Math.random()-.5)*3*kuat,sd=(Math.random()-.5)*6*kuat;api.pancar(c,Math.cos(h)*u-Math.sin(h)*sd,(.6+3.6*Math.random())*kuat,Math.sin(h)*u+Math.cos(h)*sd,.35+.6*Math.random(),c.y-y)}};
// ---------- peta dan radio ----------
const peta=new Peta($('peta'),data.jalan,MULA,L,[{s:1096,nama:'Kg. Embun'},{s:PANJANG,nama:'Gerai Subuh'}],PANJANG);
const radio=new Radio(bunyi,()=>paparRadio(),{hidup:baca('radio')!=='0',suara:+(baca('suara')??3)});
function paparRadio(){const r=radio;if(!r)return;$('rTukar').classList.toggle('on',r.hidup&&r.ada);$('rTukar').setAttribute('aria-pressed',r.hidup);$('rTeks').textContent=r.ada?r.hidup?'Radio':'Tutup':'Tiada lagu';[...$('rTahap').children].forEach((e,i)=>e.classList.toggle('on',r.hidup&&i<r.suara));simpan('radio',r.hidup?'1':'0');simpan('suara',r.suara)}
for(const[i,f]of[['rTukar',()=>radio.tukar()],['rKurang',()=>radio.laras(-1)],['rTambah',()=>radio.laras(1)]]){$(i).addEventListener('pointerdown',e=>{e.preventDefault();f()});$(i).addEventListener('click',e=>{if(!e.detail)f()})} // pointerdown: jari kedua tetap berfungsi semasa minyak ditahan
function susunSkrin(){const r=$('peta').getBoundingClientRect();if(r.height){peta.saiz();cermin.susun(r.bottom,innerHeight)}}
// ---------- keadaan motor ----------
const m={},inp={kiri:0,kanan:0,minyak:0,brek:0},V3=()=>new T.Vector3();let masa=0,lampuTinggi=false,hantu=null,tamat=false;
const NYAWA=3;
const P={nyawa:NYAWA,jatuh:0,masa:0,takut:0,bateri:100,titik:0,kebal:0,tamat:null,degup:0};let pertama=baca('petua')!=='1';
function letakSemula(s){Object.assign(m,{s,w:-1.65,psi:0,yaw:0,v:0,st:0,cd:0,vcd:0,sy:0,vy:0,pt:0,vp:0,gb:0,goc:0,fasa:0,kena:{},put:m.put||0,a:0,kr:0,oleng:0,lamaGeser:0,rebah:0,putar:0,jatuh:null,tangkap:false,lebar:0});cam.siap=false;pasangPenunggang();trafik.dari(s);P.kebal=2.5;gelap(false);document.body.classList.remove('tangkap')}
/** setiap pusingan: lubang, trafik dan kejadian dirawak semula */
let benih=+q.get('benih')||0;
function mula(){const r=rng(benih||Math.random()*1e9|0);acakLubang(r,L);acakTrafik(r);W.kemas(0,true);kejadian.pertama=pertama;Object.assign(P,{nyawa:NYAWA,jatuh:0,masa:0,takut:0,bateri:100,titik:0,tamat:null,degup:0});tamat=false;kejadian.semula(r);peta.semula(Math.random);radio.semula();letakSemula(0);P.kebal=0;if(lampuTinggi)tukarLampu(false);$('tamat').hidden=true;petua('',0)}
const cam={w:0,j:4,tw:0,psi:0,lj:0,siap:false,r:0};
// ---------- fizik tunggangan: arah motor bebas daripada jalan, pemain mesti membelok ----------
const GENGGAM=6.4; // m/s^2 ke sisi pada jalan basah
/** laju maksimum mengikut cerun: 100 rata, 70 naik, 115 turun (km/j) */
const lajuMaks=g=>g>=0?27.8-8.4*Math.min(1,g/.08):27.8+4.15*Math.min(1,-g/.05);
function langkah(dt){if(m.jatuh){langkahJatuh(dt);zarah(dt);return}
 const jl=mod==='main',bebas=jl&&!tamat&&!m.tangkap,v0=m.v;let gas=bebas?inp.minyak:0,brk=bebas?inp.brek:m.tangkap?1:0;const arah=bebas?inp.kanan-inp.kiri:0;
 if(tamat){const vt=Math.sqrt(2*m.reda*Math.max(0,m.henti-m.s));if(m.v>vt)brk=Math.max(1,m.reda/6);else if(m.v<5&&m.henti-m.s>1)gas=.5;if(m.henti-m.s<.6)brk=1}
 m.st+=(arah-m.st)*hal(arah?6.5:10,dt);const g=L.cerun(m.s),k=L.lengkung(m.s),sin=9.81*Math.sin(Math.atan(g)),vm=lajuMaks(g);
 let a=gas?(m.v<vm?5*gas*(1-(m.v/vm)**1.7):-(m.v-vm)*.4):-(m.v>.5?.75:0)-.0011*m.v*m.v-(m.v>.3?sin:0);a-=brk*7.8*(m.v>.02?1:0);
 const luar=Math.abs(m.w)-3.55;if(luar>0&&m.v>3){a-=3.2;m.gb=Math.max(m.gb,klip(m.v/22,0,1)*.4)}m.v=klip(m.v+a*dt,0,33);if(!gas&&m.v<.12)m.v=0;
 // stereng: kadar pusing dihadkan oleh cengkaman tayar, jadi terlalu laju bermakna melebar keluar
 const gerak=ss(0,3,m.v),had=Math.min(.85,GENGGAM*(1-.22*brk)/Math.max(m.v,3)),bantu=bantuan==='sedikit';let y=m.st*had*gerak*(m.oleng>0?.6:1);
 if(tamat)y=k*m.v+klip((-1.65-m.w)*.25-m.psi*1.8,-.4,.4)*gerak;else{if(bantu)y+=.30*k*m.v;y-=m.psi*(bantu?.85:.3)*(1-Math.abs(m.st))*gerak;y=klip(y,-had,had)}
 if(m.oleng>0){m.oleng-=dt;y+=.30*Math.sin(m.oleng*7.5)*Math.min(1,m.oleng)*gerak;m.goc=Math.max(m.goc,.55*Math.min(1,m.oleng))}
 m.yaw+=(y-m.yaw)*hal(8,dt);const ds=m.v*Math.cos(m.psi)/Math.max(.3,1-k*m.w);m.psi=klip(m.psi+(m.yaw-k*ds)*dt,-1.1,1.1);m.w+=m.v*Math.sin(m.psi)*dt;m.s=Math.min(m.s+ds*dt,L.max-26);
 if(bebas&&pertama&&Math.abs(k)*m.v*m.v>GENGGAM*1.05&&!P.pBrek){P.pBrek=1;petua('Terlalu laju untuk selekoh, brek!',2.4)}
 // condong: spring tertib kedua supaya berat dan lembut
 const cs=klip(Math.atan(m.v*m.yaw/9.81)*.95+m.st*.06*gerak,-.75,.75);m.vcd+=((cs-m.cd)*58-m.vcd*12.5)*dt;m.cd+=m.vcd*dt;
 // suspensi
 const ac=(m.v-v0)/dt;m.a+=(ac-m.a)*hal(9,dt);m.vp+=((m.a*.0085-m.pt)*120-m.vp*12)*dt;m.pt+=m.vp*dt;m.vy+=(-m.sy*190-m.vy*13)*dt;m.sy=klip(m.sy+m.vy*dt,-.14,.10);
 if(bebas)tepiJalan(dt);if(m.jatuh)return;
 for(let i=0;i<LUBANG.length;i++){const h=LUBANG[i];if(Math.abs(h.s-m.s)>4)continue;for(const[n,o]of[['d',.72],['b',-.72]]){const id=i+n,dl=Math.hypot((m.s+o-h.s)/h.a,(m.w-h.w)/(h.b+.1));if(dl<1&&!m.kena[id]){m.kena[id]=1;const f=klip((m.v-1)/19,0,1)*h.z;bunyi.lubang(f);if(h.air)semprot(10+f*26|0,m.v);
  if(bebas&&n==='d'&&h.z>.6&&(m.v>(h.z===1?18:23)&&Math.abs(m.w-h.w)<(h.b+.1)*.75||h.z===1&&m.v>15&&Math.abs(m.cd)>.32)){jatuhkan('lubang',Math.sign(m.cd)||1);return}
  m.vy-=.6+3.2*f;m.vp+=(n==='d'?-1:1)*(.5+2.5*f);if(f>.12){m.goc=Math.max(m.goc,.25+f);m.gb=Math.max(m.gb,.45+1.15*f);m.v*=1-.12*f;if(f>.55)m.oleng=Math.max(m.oleng,.5*f);getar(40+80*f)}}}}
 if(jl&&!m.tangkap){const kl=trafik.maju(dt,m);if(kl&&!tamat){if(P.kebal<=0){jatuhkan('kenderaan',-1);return}kl.kena=false}}
 if(bebas){P.masa+=dt;P.kebal-=dt;for(const t of TITIK)if(t<=m.s&&t>P.titik)P.titik=t;if(m.s>=PANJANG)menang()}
 m.goc*=Math.exp(-2.1*dt);m.gb*=Math.exp(-3.6*dt);m.fasa+=dt*24;m.put-=m.v*dt/.28;zarah(dt)}
const zarah=dt=>{air.maju(dt);kabut.maju(dt);api.maju(dt)},getar=p=>{try{navigator.vibrate?.(p)}catch{}};
/** titik paling luar motor: [depan, sisi, tinggi]. Dengan arah dan condong ia memberi jangkauan sebenar ke kanan */
const BUCU=[[.98,.07,.35],[.35,.50,1.02],[.30,.60,1.36],[0,.38,.35],[-.70,.38,.60],[-.95,.12,.45],[-.95,.10,.95]];
const jangkau=(a,c,rebah)=>{const s=Math.sin(a),k=Math.cos(a),sc=Math.sin(c),cc=Math.cos(c);let x=0;for(const[d,z,y]of BUCU){if(y>1.3&&!rebah)continue;for(const u of rebah?[z,-z]:[z])x=Math.max(x,d*s+(u*cc+y*sc)*k)}return x};
/** tebing kiri, pagar pepejal atau gaung kanan */
function tepiJalan(dt){const kiri=m.w<0,muka=kiri?Infinity:mukaPagar(m.s);
 if(muka<9){const lebih=m.w+jangkau(m.psi,m.cd)-muka;if(lebih>0){const pagar=muka===MUKA,hentak=m.v*Math.sin(Math.max(0,m.psi));
  if(pagar&&m.v>11&&(hentak>2.3||m.v>19&&hentak>1.2||m.v>20&&m.lamaGeser>1.1)){percikApi(30,m.s+.6,4.5,m.v*.8,1);jatuhkan('pagar',-1);return}
  m.w-=lebih;if(pagar)m.v=Math.max(Math.min(m.v,1.5),m.v-hentak*.35);if(m.psi>-.03)m.psi+=(-.03-m.psi)*hal(14,dt);if(!pagar)return;
  if(m.v>1.5){m.lamaGeser=(m.lamaGeser||0)+dt;m.v=Math.max(1.5,m.v-(3+.16*m.v)*dt);m.gb=Math.max(m.gb,.25+m.v*.014);m.goc=Math.max(m.goc,.18);if(Math.random()<dt*(30+4*m.v))percikApi(3,m.s-.5+Math.random(),4.5,m.v*.9,.75,.58);if((m.geser=(m.geser||0)-dt)<=0){m.geser=.2;bunyi.geser();getar(35)}}return}}
 m.lamaGeser=Math.max(0,(m.lamaGeser||0)-dt);if(Math.abs(m.w)<4.4)return;
 if(m.v<6){m.w=kiri?-4.4:4.4;m.psi=kiri?Math.max(0,m.psi):Math.min(0,m.psi);return}
 jatuhkan('terbabas',kiri?-1:1)}
// ---------- jatuh: motor rebah dan menggelongsor, penunggang tergolek ----------
const guling=new T.Group(),qa=new T.Quaternion(),qb=new T.Quaternion();S.add(guling);
function pasangPenunggang(){if(O.group.parent!==K.group){K.group.add(O.group);O.group.position.set(0,0,0);O.group.quaternion.identity()}}
function jatuhkan(punca,sisi){if(m.jatuh||tamat||m.tangkap)return;const luar=m.w<0?-1:1;if(m.w>1.5&&mukaPagar(m.s)<9)sisi=-1;/* rebah ke arah jalan, bukan ke dalam pagar */const v=m.v,dep=punca==='kenderaan',pg=punca==='pagar'||punca==='terbabas';
 motor.updateMatrixWorld();guling.position.copy(badan.localToWorld(t1.set(-.08,1.08,0)));motor.getWorldQuaternion(guling.quaternion);guling.updateMatrixWorld();guling.attach(O.group);
 m.jatuh={t:0,punca,sisi,vb:dep?-1.5:v*.62,wb:dep?-1.2:pg?-luar*.9:sisi*.6,vp:dep?4.5:v*.72,wp:dep?-2:pg?-luar*1.4:sisi*1.2,vy:dep?4.4:2.6,y:1.08,s:m.s-.08,w:m.w,pusing:0,lp:dep?9:5+v*.25,api:0,hitam:false};
 m.v=0;P.jatuh++;P.nyawa--;m.gb=dep?2.1:1.5;bunyi.hentam();getar([180,50,120]);kilat('#ffe9c8');percikApi(dep?80:38,m.s+(dep?1:0),m.w,dep?2:v*.7,1);kejadian.berhentiSerang();petua('',0)}
function langkahJatuh(dt){const j=m.jatuh;j.t+=dt;const gs=(v,a)=>Math.sign(v)*Math.max(0,Math.abs(v)-a*dt);
 // motor
 m.s=Math.min(L.max-26,Math.max(L.min+8,m.s+j.vb*dt));m.w=klip(m.w+j.wb*dt,-4.2,4.2);j.vb=gs(j.vb,6);j.wb=gs(j.wb,1.3);m.rebah+=(j.sisi*1.34-m.cd-m.rebah)*hal(7,dt);m.putar+=j.sisi*(Math.abs(j.vb)*.13)*dt;{const u=mukaPagar(m.s);if(m.w>0&&u<9)m.w=Math.min(m.w,u-jangkau(m.psi+m.putar,m.cd+m.rebah,true)-.1)}m.put-=j.vb*dt/.28;m.sy+=(0-m.sy)*hal(6,dt);m.pt+=(0-m.pt)*hal(6,dt);m.st*=1-hal(3,dt);
 j.api+=Math.abs(j.vb)*dt*9;while(j.api>1){j.api--;percikApi(1,m.s,m.w+j.sisi*.5,j.vb,.45)}
 // penunggang
 j.s+=j.vp*dt;j.w=klip(j.w+j.wp*dt,-6.5,6.5);if(j.w>0){const u=mukaPagar(j.s)-.62;if(j.w>u){j.w=u;j.wp=-Math.abs(j.wp)*.4}}j.y+=j.vy*dt;j.vy-=9.81*dt;const lantai=.27+(Math.abs(j.w)>3.7?W.ht(j.s,j.w):0);if(j.y<lantai){j.y=lantai;if(j.vy<-1){j.vy*=-.32;m.gb=Math.max(m.gb,.5)}else j.vy=0;j.vp=gs(j.vp,7);j.wp=gs(j.wp,3);j.lp+=((Math.abs(j.vp)*1.7)-j.lp)*hal(3,dt)}j.pusing+=j.lp*dt;
 m.goc*=Math.exp(-2.1*dt);m.gb*=Math.exp(-3*dt);m.fasa+=dt*24;
 if(j.t>1.25&&!j.hitam){j.hitam=true;gelap(true)}
 if(j.t>2.2&&!j.siap){j.siap=true;if(P.nyawa<=0)kalah('nyawa');else{letakSemula(P.titik);kejadian.dari(P.titik);kiraJari();petua('Nyawa tinggal '+P.nyawa,1.8)}}}
function letakPenunggang(){const j=m.jatuh,h=L.arah(j.s);L.titik(j.s,j.w,j.y,guling.position);qa.setFromEuler(eu.set(0,-h,-j.pusing,'YZX'));const baring=ss(3.2,.6,Math.abs(j.vp))*(j.y<.45?1:0);j.b=Math.max(j.b||0,baring);qb.setFromEuler(eu.set(j.sisi*.5,-h+j.sisi*.5,-1.5,'YZX'));guling.quaternion.copy(qa).slerp(qb,j.b)}
const eu=new T.Euler();
// ---------- peraturan: ketakutan, bateri, menang, kalah ----------
function takut(n){if(tamat||m.jatuh)return;P.takut=klip(P.takut+n,0,100);if(P.takut>=100&&!m.tangkap)kalah('takut')}
function menang(){tamat=true;m.henti=GERAI-8;m.reda=Math.max(6,m.v*m.v/2/(m.henti-m.s)*1.03);P.tamat='menang';kejadian.berhenti();bunyi.menang();petua('Selamat!',2);tandaPetua();panel('Sampai ke gerai!','Kau selamat sampai. Kopi panas menunggu.',3600)}
function kalah(k){tamat=true;m.henti=m.s+m.v*m.v/12;m.reda=6.5;P.tamat=k;tandaPetua();kejadian.berhentiSerang();gelap(true);const[a,b]={nyawa:['Nyawa habis','Brek awal sebelum selekoh, dan elak lubang bila laju.'],takut:['Ketakutan menguasai kau','Halau dia dengan lampu tinggi bila mukanya sudah dekat.'],tangkap:['Balan-balan dapat kau','Pecut bila dia di belakang. Jangan brek terlalu lama.']}[k];panel(a,b,k==='nyawa'?250:900)}
let giliran=0;
function panel(tajuk,nota,lewat){const g=++giliran;setTimeout(()=>{if(g!==giliran||!tamat)return;$('tTajuk').textContent=tajuk;$('tNota').textContent=nota;$('tMasa').textContent=Math.floor(P.masa/60)+':'+String(Math.floor(P.masa%60)).padStart(2,'0');$('tJatuh').textContent=P.jatuh;$('tJarak').textContent=Math.min(PANJANG,Math.floor(m.s))+' m';$('tamat').hidden=false;lepas()},UJI?0:lewat)}
function tandaPetua(){pertama=false;simpan('petua','1')}
let petuaT=0;function petua(t,d){petuaT=d;$('petua').textContent=t;$('petua').classList.toggle('on',d>0)}
const gelap=x=>$('gelap').classList.toggle('on',x);function kilat(w){const e=$('kilat');e.style.background=w;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
const ss=(a,b,x)=>{const t=klip((x-a)/(b-a),0,1);return t*t*(3-2*t)},t1=V3(),t2=V3(),t3=V3(),up=V3();
function letak(dt){const h=L.arah(m.s),g=Math.atan(L.cerun(m.s)),gy=m.goc*Math.sin(m.fasa)*.075,halus=Math.sin(masa*31)*.0012*Math.min(1,m.v/8);
 L.titik(m.s,m.w,-.016*Math.abs(m.w),motor.position);motor.rotation.set(m.cd+gy+m.rebah,-(h+m.psi+m.putar+m.goc*Math.sin(m.fasa*.9+1)*.02),g);motor.position.y+=.16*Math.abs(Math.sin(m.rebah));badan.position.y=m.sy+halus+m.gb*.016*Math.sin(m.fasa*2.6);badan.rotation.z=m.pt;
 K.stereng.rotation.y=-(m.st*.11*(1-.6*klip(m.v/20,0,1))+klip(m.yaw*.12,-.2,.2)+(m.jatuh?m.jatuh.sisi*.45*ss(0,.4,m.jatuh.t):0)+m.goc*Math.sin(m.fasa+.6)*.09);K.roda[0].rotation.z=K.roda[1].rotation.z=m.put;
 if(m.jatuh)letakPenunggang();else{O.group.position.set(-m.pt*.25,-m.sy*.45,m.cd*.045);O.group.rotation.set(m.cd*.10,0,-m.pt*.5-.03*ss(5,24,m.v))}O.kepala.rotation.x=-m.cd*.45;O.kepala.rotation.y=-L.lengkung(m.s+12)*7-m.st*.12;
 K.merah.emissiveIntensity=inp.brek||tamat?3.2:1.25;gE.forEach(e=>{e.material.opacity=inp.brek||tamat?.8:.26});
 motor.updateMatrixWorld();
 // lampu
 const lp=badan.localToWorld(t1.set(.66,.80,0));U.uLampu.value.copy(lp);spot.position.copy(lp);const jh=lampuTinggi?34:19;L.titik(m.s+jh,m.w+klip(m.psi,-.3,.3)*jh*.85+m.st*.6,lampuTinggi?1.5:.25,t2);t2.y+=m.pt*16+m.sy*3;spot.target.position.copy(t2);spot.target.updateMatrixWorld();U.uArah.value.copy(t2).sub(lp).normalize();
 U.uTinggi.value+=((lampuTinggi?1:0)-U.uTinggi.value)*hal(14,dt);spot.intensity=T.MathUtils.lerp(820,2100,U.uTinggi.value);spot.angle=T.MathUtils.lerp(.43,.47,U.uTinggi.value);U.uMot.value.set(m.w,m.s);
 // kamera: ketinggalan lembut, pandang ke dalam selekoh
 // Jarak ke motor ditetapkan dalam ruang jalan (s), jadi ia tidak berubah dengan masa frame.
 if(!cam.siap){Object.assign(cam,{w:m.w*.9,tw:m.w*.72,lj:klip(m.v/26,0,1),tarik:0,siap:true})}
 cam.lj+=(klip(m.v/26,0,1)-cam.lj)*hal(3,dt);cam.tarik+=((m.jatuh?2.6:klip(m.a*.045,-.28,.22))-cam.tarik)*hal(4,dt);cam.jt=(cam.jt||0)+((m.jatuh?1:0)-(cam.jt||0))*hal(4,dt);cam.w+=(m.w*.9-m.st*.22-cam.w)*hal(7,dt);cam.tw+=(m.w*.72+klip(m.psi,-.35,.35)*6-cam.tw)*hal(6,dt);
 const lj=cam.lj;L.titik(m.s-3.65-.55*lj-cam.tarik,cam.w,1.90+.08*lj+.55*cam.jt,cam.p??=V3());L.titik(m.s+(10+5*lj)*(1-.55*cam.jt),cam.tw,(1.02+.55*lj)*(1-.7*cam.jt),cam.t??=V3());
 cam.r+=(m.cd*.24-cam.r)*hal(5,dt);C.position.copy(cam.p);const n=m.gb*.11;if(n>.001){C.position.y+=n*Math.sin(masa*61)*.9;C.position.x+=n*Math.sin(masa*47+1)*.5;C.position.z+=n*Math.sin(masa*53+2)*.5}
 // rasa laju atas 60 km/j: getaran halus tanpa kala yang ketara
 cam.laju=.75*ss(58,76,m.v*3.6)+.35*ss(78,112,m.v*3.6);const gl=cam.laju,g1=Math.sin(masa*43)+.7*Math.sin(masa*61.7+1)+.5*Math.sin(masa*27.3+2),g2=Math.sin(masa*39.1+3)+.7*Math.sin(masa*57.3+.5)+.5*Math.sin(masa*23.9);
 C.up.set(0,1,0);C.lookAt(cam.t);C.position.y+=gl*.0055*g1;C.rotateX(gl*.0011*g2);C.rotateY(gl*.0008*g1);C.rotateZ(-cam.r+m.gb*.02*Math.sin(masa*57)+gl*.0016*g2);C.fov=klip(54+9*lj+4*gl,40,72);C.updateProjectionMatrix();C.updateMatrixWorld();
 W.kemas(m.s);angin.lukis(C,m.v,dt);if(cuaca.hujan.visible)cuaca.kemas(C,t3.set(Math.cos(h),0,Math.sin(h)),m.v,R.domElement.height);
 isi.position.copy(C.position).lerp(motor.position,.25);isi.position.y+=.7;isi.intensity=m.tangkap?.12:19;bulan.intensity=m.tangkap?.06:.42;W.langit.position.copy(C.position);gunung?.kemas(C.position,masa);
 for(const k of kabus){const u=k.userData;let d=((u.d-m.s)%92+92)%92+9;L.titik(Math.min(L.max-2,m.s+d),u.w,u.y+.25*Math.sin(masa*.3+u.f),k.position);k.position.y+=Math.sin(masa*.2+u.f)*.2;k.material.opacity=.085*ss(9,22,d)*(1-ss(70,100,d))*(u.w>-20?1:.6);k.visible=m.s+d<L.max-2}}
function suasana(dt){trafik.lukis(C,m);const k=trafik.dekat;
 if(mod==='main'){if(m.tangkap){if(kejadian.tangkap(dt,C,masa,lampuKongsi)&&!tamat)kalah('tangkap')}else if(!tamat&&!m.jatuh){kejadian.kemas(dt,m,masa,lampuKongsi,lampuTinggi,C);if(!kejadian.sibuk&&P.takut>0)P.takut=Math.max(0,P.takut-1.5*dt)}
  // bateri lampu tinggi
  if(lampuTinggi&&!tamat){P.bateri-=38*dt;if(P.bateri<=0){P.bateri=0;tukarLampu(false)}}else P.bateri=Math.min(100,P.bateri+13*dt);
  if(petuaT>0&&(petuaT-=dt)<=0)petua('',0);
  // degupan: makin laju dan kuat bila dia makin dekat
  const hp=tamat&&!m.tangkap||m.jatuh?0:Math.max(kejadian.dekat,(P.takut-40)/90);P.degup-=dt;if(hp>.08&&P.degup<=0){P.degup=1.15-.79*Math.min(1,hp);bunyi.degup(.16+.5*hp)}P.degup=Math.min(P.degup,1.15-.79*Math.max(0,Math.min(1,hp)))}
 if(mod==='main'){const dk=m.jatuh||tamat?0:kejadian.dekat;peta.kemas(dt,m,dk);if(P.amaran)radio.tekan=Math.max(radio.tekan,.5);radio.kemas(dt,dk)}
 U.uKuat.value=kejadian.kelip;spot.intensity=900*kejadian.kelip;gD.material.opacity=.28*kejadian.kelip;
 cermin.letak(dt,mod==='main'&&kejadian.cermin&&!m.jatuh&&!tamat,L,m,C,kejadian.jarak);
 if(!kejadian.sibuk){lampuKongsi.color.setHex(0xffe2b8);lampuKongsi.distance=24;if(k){const d=k.s-m.s;L.titik(k.s-k.pj/2-2.2,k.w,1.1,lampuKongsi.position);lampuKongsi.intensity=9*klip((70-d)/40,0,1)*klip((d+4)/5,0,1)}else if(m.s>PANJANG-130){L.titik(GERAI-2,5.2,2.3,lampuKongsi.position);lampuKongsi.distance=30;lampuKongsi.intensity=34}else lampuKongsi.intensity=0}
 silau+=(trafik.silau-silau)*hal(trafik.silau>silau?9:2.2,dt);R.toneMappingExposure=1.35*(1-.34*silau)}
// ---------- render ----------
let paksaKabur=false,komp,bloom,adegan=S,kamera=C;
function saiz(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,tahap==='tinggi'?1.5:1)*skala;R.setPixelRatio(dpr);R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix();
 if(komp){komp.renderTarget1.dispose();komp.renderTarget2.dispose();bloom.dispose();komp.kabur.dispose();komp.op.dispose();komp=null}
 if(tahap==='tinggi'){const rt=new T.WebGLRenderTarget(w*dpr,h*dpr,{type:T.HalfFloatType,samples:4});komp=new EffectComposer(R,rt);komp.setPixelRatio(1);komp.setSize(w*dpr,h*dpr);komp.rp=new RenderPass(adegan,kamera);komp.addPass(komp.rp);komp.kabur=buatKabur();komp.kabur.enabled=false;komp.addPass(komp.kabur);bloom=new UnrealBloomPass(new T.Vector2(w*dpr/2,h*dpr/2),.30,.55,.8);const asal=bloom.setSize.bind(bloom);bloom.setSize=(a,b)=>asal(a/2,b/2);bloom.setSize(w*dpr,h*dpr);komp.addPass(bloom);const op=new OutputPass();op.material.fragmentShader=op.material.fragmentShader.replace(/\}\s*$/,'gl_FragColor.a=1.;}');komp.addPass(op);komp.op=op}
 cuaca.hidup=kesan(3);tampal.visible=kesan(2);UB.terus.value=komp?1:.5;R.getDrawingBufferSize(tampal.material.uniforms.r.value);kabus.forEach((k,i)=>{k.parent||S.add(k);if(tahap!=='tinggi'&&i%2)S.remove(k)});W.langit.parent||S.add(W.langit)}
function ubahSkala(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,tahap==='tinggi'?1.5:1)*skala;R.setPixelRatio(dpr);R.setSize(w,h);C.aspect=w/h;if(komp)komp.setSize(w*dpr,h*dpr);R.getDrawingBufferSize(tampal.material.uniforms.r.value)}
function lukis(){R.info.reset();if(adegan===S){cermin.lukis(R,S);UB.iv.value.copy(C.projectionMatrix).multiply(C.matrixWorldInverse.copy(C.matrixWorld).invert()).invert();UB.cam.value.copy(C.position);up.set(0,1,0).applyQuaternion(t3.q??=new T.Quaternion());up.set(-Math.sin(Math.atan(L.cerun(m.s)))*Math.cos(L.arah(m.s)),Math.cos(Math.atan(L.cerun(m.s))),-Math.sin(Math.atan(L.cerun(m.s)))*Math.sin(L.arah(m.s)));UB.tanah.value.set(up.x,up.y,up.z,-up.dot(motor.position)-.02);
  const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;R.setRenderTarget(rtB);R.render(Sb,Cb);R.setRenderTarget(null);R.toneMapping=tm;tampal.position.copy(U.uLampu.value);tampal.quaternion.copy(C.quaternion)}
 if(komp){const kb=komp.kabur,k=adegan===S&&kesan(6)?ss(80,104,m.v*3.6)*(m.jatuh?0:1):0;kb.enabled=k>.01||paksaKabur;if(kb.enabled){const u=kb.material.uniforms;u.kuat.value=k;u.nisbah.value=C.aspect;L.titik(Math.min(L.max-2,m.s+70),0,1.5,t3).project(C);u.pusat.value.set(klip(t3.x*.5+.5,.2,.8),klip(t3.y*.5+.5,.3,.75))}komp.rp.scene=adegan;komp.rp.camera=kamera;komp.render()}else R.render(adegan,kamera)}
// ---------- paparan balan-balan ----------
let P2=null;const pusing={x:.25,y:0,z:1,seret:null,buka:0,sb:0,lari:0};
async function sediaHantu(){const{muatHantu}=await import('./hantu.js');hantu=await muatHantu();hantu.group.remove(hantu.light);tajam(hantu.group);kejadian.pasang(hantu);hantu.organs.material.envMap=env;hantu.organs.material.envMapIntensity=.9;kejadian.cerah(.16);
 const s=new T.Scene();s.fog=new T.FogExp2(0x05060a,.05);s.background=new T.Color(0x03050a);const a=new T.DirectionalLight(0xc4d4ff,1.15);a.position.set(-2.5,2,4);const b=new T.DirectionalLight(0x5f86d8,1.7);b.position.set(3,2.5,-3);s.add(a,b,new T.HemisphereLight(0x8094b8,0x300808,.35));const g=sp(0xff1206,4,.16);g.position.set(0,-.6,-1);g.renderOrder=-1;s.add(g);P2={s,c:new T.PerspectiveCamera(30,2,.05,60),g}}
/** lukis semua benda sekali di belakang skrin supaya shader dan tekstur sudah siap sebelum menunggang */
function panaskan(){if(!hantu)return;const g=hantu.group,v=[];if(g.parent!==S)return;S.traverse(o=>{if(!o.visible){v.push(o);o.visible=true}});const a=adegan,k=kamera;adegan=S;kamera=C;L.titik(m.s+8,0,2,g.position);paksaKabur=true;hantu.head.frustumCulled=false;cermin.lukis(R,S,true);lukis();paksaKabur=false;hantu.head.frustumCulled=true;for(const o of v)o.visible=false;adegan=a;kamera=k}
function bukaHantu(){if(!hantu)return;P2.s.add(hantu.group);hantu.group.add(hantu.light);kejadian.cerah(1);hantu.light.position.set(.02,-.5,.42);hantu.group.visible=true;hantu.group.scale.setScalar(1);mod='hantu';adegan=P2.s;kamera=P2.c;papar()}
function pulangHantu(){if(hantu&&hantu.group.parent!==S){hantu.group.remove(hantu.light);kejadian.cerah(.16);S.add(hantu.group);hantu.group.visible=false}}
const kadar=V3();let yLama=0;
function kemasHantu(dt){const h=hantu;pusing.sb+=(pusing.buka-pusing.sb)*hal(pusing.buka?7:4,dt);if(!pusing.seret)pusing.y+=dt*.0;const b=h.kemas(masa,pusing.sb),l=pusing.sb;
 h.group.position.set(Math.sin(masa*.7)*.05,Math.sin(masa*1.1)*.04,l*.9);h.group.rotation.set(-l*.10,pusing.x+Math.sin(masa*.5)*.06,Math.sin(masa*.9)*.03);
 const kp=pusing.x-yLama;yLama=pusing.x;kadar.x+=(klip(-kp/Math.max(dt,.001)*40,-120,120)-kadar.x)*hal(4,dt);kadar.z+=(-l*150*(1-.3*Math.sin(masa*5))-kadar.z)*hal(5,dt);kadar.y=l*130;h.U.uSway.value.copy(kadar);h.U.uWind.value=1+1.1*l;
 P2.g.material.opacity=.08+.13*b;const c=P2.c;c.aspect=innerWidth/innerHeight;const dekat=pusing.z;c.position.set(0,T.MathUtils.lerp(-.55,.02,dekat),T.MathUtils.lerp(4,1.55,dekat)+l*.75);c.lookAt(0,T.MathUtils.lerp(-.55,-.02,dekat),0);c.updateProjectionMatrix()}
// ---------- gelung ----------
const rentak=new Rentak(+(q.get('had')||baca('had')||60));let lambat=0,sejuk=3;
function bingkai(now){requestAnimationFrame(bingkai);if(document.hidden)return;const dt=rentak.tik(now);if(!dt)return;jalan(dt);
 const r=rentak.kira(now);if(r){$('fps').textContent=Math.round(r.fps)+' FPS, paling lambat '+Math.round(r.lambat)+' ms';nota();
  // resolusi suai: hanya bila sasaran gagal berterusan
  if(mod==='main'&&--sejuk<0){const sasar=Math.min(rentak.had,rentak.hz);if(r.fps<sasar*.88){if(++lambat>=3&&skala>.6){skala=Math.max(.6,skala-.13);lambat=0;sejuk=3;ubahSkala()}}else lambat=0}}}
function nota(){$('nHz').textContent=rentak.pasti?'Skrin '+Math.round(rentak.hz)+' Hz.'+(rentak.selari?'':' Had '+rentak.had+' tidak membahagi tepat; '+(rentak.hz>=119?60:90)+' FPS lebih sekata di skrin ini.'):''}
function tukarHad(){rentak.had=rentak.had===60?90:60;rentak.semula();rentak.akhir=null;simpan('had',rentak.had);nota();papar()}
let hudT=0,hudL=-1,hudJ=-1,hudT1=-1,hudB=-1,hudN=-1;
function jalan(dt){masa+=dt;U.uT.value=masa;if(mod==='hantu'){R.toneMappingExposure=1.35;kemasHantu(dt);lukis();return}
 if(mod!=='jeda'){const n=Math.max(1,Math.ceil(dt*120-.01)),h=dt/n;for(let i=0;i<n;i++)langkah(h);letak(dt);suasana(dt)}lukis();hudT-=dt;if(hudT<=0){hudT=.1;const l=Math.round(m.v*3.6),j=Math.min(PANJANG,Math.max(0,Math.floor(m.s)));if(l!==hudL)$('laju').textContent=hudL=l;const tk=Math.round(P.takut),bt=Math.round(P.bateri/4)*4;if(tk!==hudT1){hudT1=tk;$('takut').style.transform=`scaleX(${tk/100})`;$('meter').classList.toggle('tinggi',tk>=65)}if(bt!==hudB){hudB=bt;$('bateri').style.transform=`scaleX(${bt/100})`;$('lampu').classList.toggle('lemah',bt<22)}if(P.nyawa!==hudN){hudN=P.nyawa;[...$('nyawa').children].forEach((e,i)=>e.classList.toggle('mati',i>=hudN))}
 if(j!==hudJ){hudJ=j;$('jarak').textContent=j+' / '+PANJANG+' m';$('bar').style.transform=`scaleX(${j/PANJANG})`}}}
function papar(){document.body.dataset.mod=mod;susunSkrin();$('mGrafik').textContent=$('jGrafik').textContent='Grafik: '+(tahap==='tinggi'?'Tinggi':'Rendah');$('mHad').textContent=$('jHad').textContent='Had '+rentak.had+' FPS';{const x=baca('fps')==='1';$('fps').hidden=!x;$('mFps').textContent=$('jFps').textContent='Kaunter FPS: '+(x?'Hidup':'Tutup')}$('mBantu').textContent=$('jBantu').textContent='Bantuan selekoh: '+(bantuan==='sedikit'?'Sedikit':'Tiada')}
function tukarFps(){const x=baca('fps')!=='1';simpan('fps',x?'1':'0');papar()}
function tukarBantu(){bantuan=bantuan==='sedikit'?'tiada':'sedikit';simpan('bantuan',bantuan);papar()}
function tukarGrafik(){tahap=tahap==='tinggi'?'rendah':'tinggi';skala=1;simpan('grafik',tahap);saiz();panaskan();papar()}
function lepas(){for(const k in inp)inp[k]=0;document.querySelectorAll('.b').forEach(e=>e.classList.remove('on'))}
async function mainkan(){pulangHantu();mula();lepas();mod='main';if(!UJI){bunyi.mula();bunyi.cengkerik(1,1.5);angin.mulaBunyi(bunyi);radio.mula()}giliran++;if(pertama)petua('Tekan kiri atau kanan ikut selekoh. Brek sebelum masuk.',4.5);adegan=S;kamera=C;papar();if(!UJI)try{await document.documentElement.requestFullscreen?.({navigationUI:'hide'});await screen.orientation?.lock?.('landscape')}catch{}}
const menu=()=>{radio.jeda();giliran++;pulangHantu();lepas();mula();mod='menu';adegan=S;kamera=C;pusing.buka=0;papar()};
// sentuhan: jari boleh digelongsor antara butang kiri dan kanan
const jari=new Map(),kiraJari=()=>{for(const k in inp)inp[k]=0;for(const k of jari.values())if(k)inp[k]=1;document.querySelectorAll('.b[data-k]').forEach(e=>e.classList.toggle('on',!!inp[e.dataset.k]))};
let kotak=[];const ukur=()=>{kotak=[...document.querySelectorAll('.b[data-k]')].map(e=>[e.dataset.k,e.getBoundingClientRect()])},cari=e=>kotak.find(([,r])=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)?.[0];
$('kawal').addEventListener('pointerdown',e=>{ukur();const k=cari(e);if(!k)return;e.preventDefault();jari.set(e.pointerId,k);kiraJari()});addEventListener('pointermove',e=>{if(jari.has(e.pointerId)){const k=cari(e);if(k&&k!==jari.get(e.pointerId)){jari.set(e.pointerId,k);kiraJari()}}});for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(jari.delete(e.pointerId))kiraJari()});
addEventListener('contextmenu',e=>e.preventDefault());
function tukarLampu(x=!lampuTinggi){if(x&&P.bateri<14){bunyi.klik(false);return}if(x===lampuTinggi)return;lampuTinggi=x;bunyi.klik(x);$('lampu').classList.toggle('on',lampuTinggi);$('lampu').setAttribute('aria-pressed',lampuTinggi)}$('lampu').addEventListener('pointerdown',e=>{e.preventDefault();tukarLampu()});
const kk={ArrowLeft:'kiri',a:'kiri',ArrowRight:'kanan',d:'kanan',ArrowUp:'minyak',w:'minyak',ArrowDown:'brek',s:'brek',' ':'brek'};addEventListener('keydown',e=>{const k=kk[e.key];if(k&&mod==='main'){inp[k]=1;e.preventDefault()}if(e.key==='l'&&!e.repeat)tukarLampu()});addEventListener('keyup',e=>{const k=kk[e.key];if(k)inp[k]=0});
$('mMula').onclick=$('tUlang').onclick=mainkan;$('mHantu').onclick=bukaHantu;$('mGrafik').onclick=$('jGrafik').onclick=tukarGrafik;$('mHad').onclick=$('jHad').onclick=tukarHad;$('mFps').onclick=$('jFps').onclick=tukarFps;$('mBantu').onclick=$('jBantu').onclick=tukarBantu;$('tMenu').onclick=$('jMenu').onclick=$('hKeluar').onclick=menu;
$('jeda').onclick=()=>{radio.jeda();bunyi.senyap();lepas();mod='jeda';papar()};$('jSambung').onclick=()=>{bunyi.mula();radio.mula();mod='main';papar()};$('jUlang').onclick=mainkan;
$('hSerang').onclick=()=>{pusing.buka=pusing.buka?0:1;$('hSerang').textContent=pusing.buka?'Tutup mulut':'Serang'};$('hZum').onclick=()=>{pusing.z=pusing.z?0:1;$('hZum').textContent=pusing.z?'Seluruh badan':'Dekat muka'};
R.domElement.addEventListener('pointerdown',e=>{pusing.seret=e.clientX});addEventListener('pointermove',e=>{if(pusing.seret!=null&&mod==='hantu'){pusing.x+=(e.clientX-pusing.seret)*.008;pusing.seret=e.clientX}});addEventListener('pointerup',()=>pusing.seret=null);
addEventListener('resize',()=>{ubahSkala();susunSkrin()});document.addEventListener('visibilitychange',()=>{if(document.hidden){radio.jeda();bunyi.senyap();jari.clear();lepas();if(mod==='main'){mod='jeda';papar()}}});
mula();saiz();papar();await sediaHantu().catch(e=>console.warn('Balan-balan gagal dimuat',e));tajam(motor);tajam(O.group);kekalAlfa(S);jalan(.016);panaskan();jalan(.016);$('muat').hidden=true;
if(UJI)window.RM={peta,radio,Radio,LUBANG,TITIK,pertama:x=>{pertama=x;kejadian.pertama=x},benih:x=>{benih=x},gunung,P,tukarLampu,bantu:x=>{bantuan=x},bunyi,Bunyi,cermin,lajuMaks,trafik,kejadian,hantu,W,U,R,S,suasana,masa:()=>masa,m,C,motorPos:()=>motor.position,inp,langkah,letak,jalan,lukis,mainkan,bukaHantu,pusing,info:R.info,L,setLampu:v=>{if(lampuTinggi!==v)tukarLampu()},tutupTamat:()=>{$('tamat').hidden=true}};else requestAnimationFrame(bingkai);
document.documentElement.dataset.sedia='1';
