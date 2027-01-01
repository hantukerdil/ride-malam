// Ride Malam, Peringkat 2.5: 1 km. Fizik, kamera, lampu, kawalan, paparan.
import * as T from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{RenderPass}from'three/addons/postprocessing/RenderPass.js';import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
import{Laluan,binaDunia,PANJANG,LUBANG,cahayaSprite,rng}from'./dunia.js';import{skuter,penunggang}from'./skuter.js';import{Rentak}from'./rentak.js';import{Trafik}from'./trafik.js';import{Kejadian}from'./kejadian.js';import{Angin}from'./angin.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),UJI=q.has('uji'),klip=(x,a,b)=>Math.min(b,Math.max(a,x)),hal=(r,dt)=>1-Math.exp(-r*dt);
const simpan=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},baca=k=>{try{return localStorage.getItem(k)}catch{return null}};
let tahap=q.get('grafik')||baca('grafik')||'tinggi',mod='menu',skala=1;
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:UJI});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.35;R.info.autoReset=false;$('kanvas').append(R.domElement);
const fc=0x080d15,S=new T.Scene();S.fog=new T.FogExp2(fc,.0185);const C=new T.PerspectiveCamera(56,2,.08,3000);
const U={uT:{value:0},uTinggi:{value:0},uMot:{value:new T.Vector2()},uLampu:{value:new T.Vector3()},uArah:{value:new T.Vector3(1,0,0)}};
// persekitaran pantulan malam untuk skuter sahaja
function persekitaran(){const s=new T.Scene();s.background=new T.Color(.012,.018,.03);const p=(c,i,x,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...x);m.lookAt(0,0,0);s.add(m)};p(0x7fa4e0,1.5,[-4,5,0],7,2);p(0x6f92d0,1.0,[-3,2,-5],2,4);p(0x6f92d0,1.0,[-3,2,5],2,4);p(0xffd9a0,.3,[6,.5,0],4,2);const g=new T.PMREMGenerator(R),t=g.fromScene(s,.04).texture;g.dispose();return t}
const data=await(await fetch(new URL('../data/jalan-5km.json',import.meta.url))).json(),L=new Laluan(data.jalan),W=binaDunia(S,L,data,U);
const env=persekitaran(),motor=new T.Group(),badan=new T.Group(),K=skuter(),O=penunggang();K.group.add(O.group);badan.add(K.group);motor.add(badan);S.add(motor);motor.rotation.order='YZX';
motor.traverse(o=>{if(o.material&&'envMap'in o.material){o.material.envMap=env;o.material.envMapIntensity=.55}});
const bulan=new T.DirectionalLight(0x6a88bd,.42);bulan.position.set(-5,8,3);S.add(bulan,new T.HemisphereLight(0x50688f,0x0a0c0a,.35));
const spot=new T.SpotLight(0xffe3b4,900,110,.42,.85,1.5);S.add(spot,spot.target);const isi=new T.PointLight(0xa9c2ee,19,8,1.7);S.add(isi);
const gt=cahayaSprite(),sp=(c,s,o)=>{const m=new T.Sprite(new T.SpriteMaterial({map:gt,color:c,blending:T.AdditiveBlending,depthWrite:false,opacity:o,fog:false}));m.scale.setScalar(s);m.renderOrder=6;return m};
const gE=[-1,1].map(s=>{const m=sp(0xff0806,.34,.3);m.position.set(-.93,.865,s*.12);badan.add(m);return m});const gD=sp(0xffdca0,1.1,.28);gD.position.set(.95,.78,0);badan.add(gD);
// kabus rendah
const kabus=[];{const r=rng(31);for(let i=0;i<16;i++){const m=new T.Sprite(new T.SpriteMaterial({map:W.kabusTex,color:0x5a6c86,transparent:true,depthWrite:false,opacity:.06+r()*.05,fog:false}));m.userData={d:16+i*5.5,w:(r()-.5)*34,y:.6+r()*1.8,f:r()*6.28};const z=13+r()*15;m.scale.set(z,z*.24,1);m.renderOrder=4;kabus.push(m);S.add(m)}}
// kon lampu dalam kabus: dikira pada resolusi rendah, kemudian ditampal
const rtB=new T.WebGLRenderTarget(256,144,{type:T.HalfFloatType,depthBuffer:false}),Sb=new T.Scene(),Cb=new T.Camera(),UB={...U,iv:{value:new T.Matrix4()},cam:{value:new T.Vector3()},tanah:{value:new T.Vector4()},nz:U.nz};
Sb.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:UB,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform mat4 iv;uniform vec3 cam,uLampu,uArah;uniform vec4 tanah;uniform float uT,uTinggi;uniform sampler2D nz;
float ns(vec3 p){vec3 q=p*.11;return texture2D(nz,q.xz+vec2(uT*.012,q.y*.6)).r*.62+texture2D(nz,q.xy*2.3+vec2(q.z*1.7,uT*.02)).g*.38;}
void main(){vec4 f=iv*vec4(v,1.,1.);vec3 d=normalize(f.xyz/f.w-cam);float st=max(0.,dot(uLampu-cam,uArah)-.2)/max(.2,dot(d,uArah)),s=0.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float c0=mix(.945,.915,uTinggi);
for(int i=0;i<24;i++){float a=(float(i)+j*.8)/24.,t=pow(a,1.7)*mix(44.,62.,uTinggi),dt=1.7*pow(a+.01,.7)*2.2;vec3 p=cam+d*(st+t);if(dot(p,tanah.xyz)+tanah.w<0.)break;vec3 q=p-uLampu;float r=length(q),c=dot(q/max(r,.01),uArah);float n=ns(p);s+=smoothstep(c0,.998,c)*(.12+1.9*n*n)/(1.+r*r*.03)*exp(-r*.022)*dt;}
gl_FragColor=vec4(vec3(1.,.86,.62)*s*(.060+.03*uTinggi),1.);}`})));
const tampal=new T.Mesh(new T.PlaneGeometry(90,60),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:rtB.texture},r:{value:new T.Vector2()}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D t;uniform vec2 r;void main(){vec2 u=gl_FragCoord.xy/r,e=vec2(1.3/256.,1.3/144.);vec3 c=texture2D(t,u).rgb*.28;for(int i=0;i<8;i++){float a=float(i)*.785;c+=texture2D(t,u+e*vec2(cos(a),sin(a))*(mod(float(i),2.)+1.)).rgb*.09;}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));tampal.renderOrder=5;tampal.frustumCulled=false;S.add(tampal);
// trafik, kejadian, angin. Satu lampu titik dikongsi supaya bilangan lampu (dan shader) tidak berubah semasa menunggang
const trafik=new Trafik(S,L,U,gt),kejadian=new Kejadian(S,L,gt),angin=new Angin(S),lampuKongsi=new T.PointLight(0xffe2b8,0,24,1.5);S.add(lampuKongsi);let silau=0;
// percikan air
const NP=90,pp=new Float32Array(NP*3).fill(-999),pv=[],pg=new T.BufferGeometry();for(let i=0;i<NP;i++)pv.push({v:new T.Vector3(),l:0});pg.setAttribute('position',new T.BufferAttribute(pp,3));const percik=new T.Points(pg,new T.PointsMaterial({color:0xa9bfd8,size:.055,transparent:true,opacity:.75,depthWrite:false,map:gt}));percik.frustumCulled=false;S.add(percik);let pk=0;
function semprot(n,v){const c=L.titik(m.s+.7,m.w,.05),h=L.arah(m.s);for(let i=0;i<n;i++){const k=pk++%NP,a=(Math.random()-.5)*2;pp.set([c.x,c.y,c.z],k*3);const u=v*(.35+.5*Math.random()),sd=a*2.6;pv[k].v.set(Math.cos(h)*u-Math.sin(h)*sd,1+Math.random()*(1+v*.13),Math.sin(h)*u+Math.cos(h)*sd);pv[k].l=.7}}
// ---------- keadaan motor ----------
const m={},inp={kiri:0,kanan:0,minyak:0,brek:0},V3=()=>new T.Vector3();let masa=0,lampuTinggi=false,hantu=null,tamat=false;
function mula(){Object.assign(m,{s:0,w:-1.65,psi:0,v:0,st:0,cd:0,vcd:0,sy:0,vy:0,pt:0,vp:0,gb:0,goc:0,fasa:0,kena:{},put:0,a:0,kr:0});tamat=false;cam.siap=false;trafik.semula();kejadian.semula();$('tamat').hidden=true}
const cam={w:0,j:4,tw:0,psi:0,lj:0,siap:false,r:0};
function langkah(dt){const jl=mod==='main',v0=m.v;let gas=jl&&!tamat?inp.minyak:0,brk=jl&&!tamat?inp.brek:tamat?.7:0;
 const arah=jl&&!tamat?inp.kanan-inp.kiri:0;m.st+=(arah-m.st)*hal(arah?7.5:10,dt);
 const g=L.cerun(m.s),k=L.lengkung(m.s);let a=gas*4.6*(1-m.v/25.5)-9.81*Math.sin(Math.atan(g))*(m.v>.3||gas?1:0)-.0011*m.v*m.v-(m.v>.1?.16:0)-brk*7.8*(m.v>.02?1:0)-(gas?0:m.v>.5?.75:0);
 const tepi=Math.max(0,Math.abs(m.w)-3.35);if(tepi>0&&m.v>3)a-=2.6;m.v=klip(m.v+a*dt,0,30);if(!gas&&m.v<.12)m.v=0;
 const gerak=ss(0,4,m.v),sasar=m.st*T.MathUtils.lerp(.30,.105,klip(m.v/22,0,1))*gerak+(tamat?klip((-1.65-m.w)*.08,-.1,.1):0),p0=m.psi;m.psi+=(sasar-m.psi)*hal(4.6,dt);const yaw=(m.psi-p0)/dt;
 m.w+=(m.v*Math.sin(m.psi)-k*m.v*m.v*.10)*dt;m.s+=m.v*Math.cos(m.psi)*dt/(1-k*m.w);if(m.w<-3.85){m.w=-3.85;m.psi=Math.max(0,m.psi)}if(m.w>3.9){m.w=3.9;m.psi=Math.min(0,m.psi)}m.s=Math.min(m.s,L.max-26);
 // condong: spring tertib kedua supaya berat dan lembut
 const cs=klip(Math.atan((m.v*m.v*k+m.v*yaw*.55)/9.81)*.92+m.st*.13*gerak,-.72,.72);m.vcd+=((cs-m.cd)*58-m.vcd*12.5)*dt;m.cd+=m.vcd*dt;
 // suspensi
 const ac=(m.v-v0)/dt;m.a+=(ac-m.a)*hal(9,dt);m.vp+=((m.a*.0085-m.pt)*120-m.vp*12)*dt;m.pt+=m.vp*dt;m.vy+=(-m.sy*190-m.vy*13)*dt;m.sy=klip(m.sy+m.vy*dt,-.14,.10);
 if(tepi>0)m.gb=Math.max(m.gb,klip(m.v/22,0,1)*.35);
 LUBANG.forEach((h,i)=>{for(const[n,o]of[['d',.72],['b',-.72]]){const id=i+n,dl=Math.hypot((m.s+o-h.s)/h.a,(m.w-h.w)/(h.b+.1))<1;if(dl&&!m.kena[id]){m.kena[id]=1;const f=klip((m.v-1)/19,0,1);m.vy-=.6+3.2*f;m.vp+=(n==='d'?-1:1)*(.5+2.5*f);if(f>.12){m.goc=Math.max(m.goc,.25+f);m.gb=Math.max(m.gb,.45+1.15*f);m.v*=1-.12*f;try{navigator.vibrate?.(40+80*f)}catch{}}semprot(10+f*26|0,m.v)}}});
 const kl=jl?trafik.maju(dt,m):null;if(kl){m.v*=.25;m.goc=1.3;m.gb=1.9;m.psi=-.28;m.vp-=2;try{navigator.vibrate?.(220)}catch{}}
 m.goc*=Math.exp(-2.1*dt);m.gb*=Math.exp(-3.6*dt);m.fasa+=dt*24;m.put-=m.v*dt/.28;
 if(jl&&!tamat&&m.s>=PANJANG){tamat=true;setTimeout(()=>{if(tamat)$('tamat').hidden=false},1500)}
 for(let i=0;i<NP;i++)if(pv[i].l>0){const p=pv[i];p.l-=dt;p.v.y-=9.8*dt;pp[i*3]+=p.v.x*dt;pp[i*3+1]+=p.v.y*dt;pp[i*3+2]+=p.v.z*dt;if(p.l<=0)pp[i*3+1]=-999}pg.attributes.position.needsUpdate=true}
const ss=(a,b,x)=>{const t=klip((x-a)/(b-a),0,1);return t*t*(3-2*t)},t1=V3(),t2=V3(),t3=V3(),up=V3();
function letak(dt){const h=L.arah(m.s),g=Math.atan(L.cerun(m.s)),gy=m.goc*Math.sin(m.fasa)*.075,halus=Math.sin(masa*31)*.0012*Math.min(1,m.v/8);
 L.titik(m.s,m.w,-.016*Math.abs(m.w),motor.position);motor.rotation.set(m.cd+gy,-(h+m.psi+m.goc*Math.sin(m.fasa*.9+1)*.02),g);badan.position.y=m.sy+halus+m.gb*.016*Math.sin(m.fasa*2.6);badan.rotation.z=m.pt;
 K.stereng.rotation.y=-(m.st*.11*(1-.6*klip(m.v/20,0,1))+L.lengkung(m.s)*.9+m.goc*Math.sin(m.fasa+.6)*.09);K.roda[0].rotation.z=K.roda[1].rotation.z=m.put;
 O.group.position.set(-m.pt*.25,-m.sy*.45,m.cd*.045);O.group.rotation.set(m.cd*.10,0,-m.pt*.5-.03*ss(5,20,m.v));O.kepala.rotation.x=-m.cd*.45;O.kepala.rotation.y=-L.lengkung(m.s+12)*7-m.st*.12;
 K.merah.emissiveIntensity=inp.brek||tamat?3.2:1.25;gE.forEach(e=>{e.material.opacity=inp.brek||tamat?.8:.26});
 motor.updateMatrixWorld();
 // lampu
 const lp=badan.localToWorld(t1.set(.66,.80,0));U.uLampu.value.copy(lp);spot.position.copy(lp);const jh=lampuTinggi?34:19;L.titik(m.s+jh,m.w+m.psi*jh*.85+m.st*.6,lampuTinggi?1.5:.25,t2);t2.y+=m.pt*16+m.sy*3;spot.target.position.copy(t2);spot.target.updateMatrixWorld();U.uArah.value.copy(t2).sub(lp).normalize();
 U.uTinggi.value+=((lampuTinggi?1:0)-U.uTinggi.value)*hal(14,dt);spot.intensity=T.MathUtils.lerp(820,2100,U.uTinggi.value);spot.angle=T.MathUtils.lerp(.43,.47,U.uTinggi.value);U.uMot.value.set(m.w,m.s);
 // kamera: ketinggalan lembut, pandang ke dalam selekoh
 // Jarak ke motor ditetapkan dalam ruang jalan (s), jadi ia tidak berubah dengan masa frame.
 if(!cam.siap){Object.assign(cam,{w:m.w*.9,tw:m.w*.72,lj:klip(m.v/22,0,1),tarik:0,siap:true})}
 cam.lj+=(klip(m.v/22,0,1)-cam.lj)*hal(3,dt);cam.tarik+=(klip(m.a*.045,-.28,.22)-cam.tarik)*hal(4,dt);cam.w+=(m.w*.9-m.st*.22-cam.w)*hal(7,dt);cam.tw+=(m.w*.72+m.psi*5-cam.tw)*hal(6,dt);
 const lj=cam.lj;L.titik(m.s-3.65-.55*lj-cam.tarik,cam.w,1.90+.08*lj,cam.p??=V3());L.titik(m.s+10+5*lj,cam.tw,1.02+.55*lj,cam.t??=V3());
 cam.r+=(m.cd*.24-cam.r)*hal(5,dt);C.position.copy(cam.p);const n=m.gb*.11;if(n>.001){C.position.y+=n*Math.sin(masa*61)*.9;C.position.x+=n*Math.sin(masa*47+1)*.5;C.position.z+=n*Math.sin(masa*53+2)*.5}
 // rasa laju atas 60 km/j: getaran halus tanpa kala yang ketara
 cam.laju=ss(58,76,m.v*3.6);const gl=cam.laju,g1=Math.sin(masa*43)+.7*Math.sin(masa*61.7+1)+.5*Math.sin(masa*27.3+2),g2=Math.sin(masa*39.1+3)+.7*Math.sin(masa*57.3+.5)+.5*Math.sin(masa*23.9);
 C.up.set(0,1,0);C.lookAt(cam.t);C.position.y+=gl*.0055*g1;C.rotateX(gl*.0011*g2);C.rotateY(gl*.0008*g1);C.rotateZ(-cam.r+m.gb*.02*Math.sin(masa*57)+gl*.0016*g2);C.fov=klip(54+9*lj+4*gl,40,72);C.updateProjectionMatrix();C.updateMatrixWorld();
 W.kemas(m.s);angin.lukis(C,m.v,dt);
 isi.position.copy(C.position).lerp(motor.position,.25);isi.position.y+=.7;W.langit.position.copy(C.position);
 for(const k of kabus){const u=k.userData;let d=((u.d-m.s)%92+92)%92+9;L.titik(Math.min(L.max-2,m.s+d),u.w,u.y+.25*Math.sin(masa*.3+u.f),k.position);k.position.y+=Math.sin(masa*.2+u.f)*.2;k.material.opacity=.085*ss(9,22,d)*(1-ss(70,100,d))*(u.w>-20?1:.6);k.visible=m.s+d<L.max-2}}
function suasana(dt){trafik.lukis(C,m);const k=trafik.dekat;if(mod==='main'&&kejadian.kemas(dt,m,masa,lampuKongsi)){m.gb=Math.max(m.gb,.5);try{navigator.vibrate?.([60,40,90])}catch{}}
 if(!kejadian.melintas){lampuKongsi.color.setHex(0xffe2b8);lampuKongsi.distance=24;if(k){const d=k.s-m.s;L.titik(k.s-k.pj/2-2.2,k.w,1.1,lampuKongsi.position);lampuKongsi.intensity=9*klip((70-d)/40,0,1)*klip((d+4)/5,0,1)}else lampuKongsi.intensity=0}
 silau+=(trafik.silau-silau)*hal(trafik.silau>silau?9:2.2,dt);R.toneMappingExposure=1.35*(1-.34*silau)}
// ---------- render ----------
let komp,bloom,adegan=S,kamera=C;
function saiz(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,tahap==='tinggi'?1.5:1)*skala;R.setPixelRatio(dpr);R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix();
 if(komp){komp.renderTarget1.dispose();komp.renderTarget2.dispose();bloom.dispose();komp=null}
 if(tahap==='tinggi'){const rt=new T.WebGLRenderTarget(w*dpr,h*dpr,{type:T.HalfFloatType,samples:4});komp=new EffectComposer(R,rt);komp.setPixelRatio(1);komp.setSize(w*dpr,h*dpr);komp.rp=new RenderPass(adegan,kamera);komp.addPass(komp.rp);bloom=new UnrealBloomPass(new T.Vector2(w*dpr/2,h*dpr/2),.30,.55,.8);const asal=bloom.setSize.bind(bloom);bloom.setSize=(a,b)=>asal(a/2,b/2);bloom.setSize(w*dpr,h*dpr);komp.addPass(bloom);komp.addPass(new OutputPass())}
 R.getDrawingBufferSize(tampal.material.uniforms.r.value);kabus.forEach((k,i)=>{k.parent||S.add(k);if(tahap!=='tinggi'&&i%2)S.remove(k)});W.langit.parent||S.add(W.langit)}
function ubahSkala(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,tahap==='tinggi'?1.5:1)*skala;R.setPixelRatio(dpr);R.setSize(w,h);C.aspect=w/h;if(komp)komp.setSize(w*dpr,h*dpr);R.getDrawingBufferSize(tampal.material.uniforms.r.value)}
function lukis(){R.info.reset();if(adegan===S){UB.iv.value.copy(C.projectionMatrix).multiply(C.matrixWorldInverse.copy(C.matrixWorld).invert()).invert();UB.cam.value.copy(C.position);up.set(0,1,0).applyQuaternion(t3.q??=new T.Quaternion());up.set(-Math.sin(Math.atan(L.cerun(m.s)))*Math.cos(L.arah(m.s)),Math.cos(Math.atan(L.cerun(m.s))),-Math.sin(Math.atan(L.cerun(m.s)))*Math.sin(L.arah(m.s)));UB.tanah.value.set(up.x,up.y,up.z,-up.dot(motor.position)-.02);
  const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;R.setRenderTarget(rtB);R.render(Sb,Cb);R.setRenderTarget(null);R.toneMapping=tm;tampal.position.copy(U.uLampu.value);tampal.quaternion.copy(C.quaternion)}
 if(komp){komp.rp.scene=adegan;komp.rp.camera=kamera;komp.render()}else R.render(adegan,kamera)}
// ---------- paparan balan-balan ----------
let P2=null;const pusing={x:.25,y:0,z:1,seret:null,buka:0,sb:0,lari:0};
async function sediaHantu(){const{muatHantu}=await import('./hantu.js');hantu=await muatHantu();hantu.group.remove(hantu.light);kejadian.pasang(hantu);kejadian.cerah(.16);
 const s=new T.Scene();s.fog=new T.FogExp2(0x05060a,.05);s.background=new T.Color(0x03050a);const a=new T.DirectionalLight(0xc4d4ff,1.15);a.position.set(-2.5,2,4);const b=new T.DirectionalLight(0x5f86d8,1.7);b.position.set(3,2.5,-3);s.add(a,b,new T.HemisphereLight(0x8094b8,0x300808,.35));const g=sp(0xff1206,4,.16);g.position.set(0,-.6,-1);g.renderOrder=-1;s.add(g);P2={s,c:new T.PerspectiveCamera(30,2,.05,60),g}}
/** lukis semua benda sekali di belakang skrin supaya shader dan tekstur sudah siap sebelum menunggang */
function panaskan(){if(!hantu)return;const g=hantu.group,v=[];if(g.parent!==S)return;S.traverse(o=>{if(!o.visible){v.push(o);o.visible=true}});const a=adegan,k=kamera;adegan=S;kamera=C;L.titik(m.s+8,0,2,g.position);lukis();for(const o of v)o.visible=false;adegan=a;kamera=k}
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
let hudT=0,hudL=-1,hudJ=-1;
function jalan(dt){masa+=dt;U.uT.value=masa;if(mod==='hantu'){R.toneMappingExposure=1.35;kemasHantu(dt);lukis();return}
 if(mod!=='jeda'){const n=Math.max(1,Math.ceil(dt*120-.01)),h=dt/n;for(let i=0;i<n;i++)langkah(h);letak(dt);suasana(dt)}lukis();hudT-=dt;if(hudT<=0){hudT=.1;const l=Math.round(m.v*3.6),j=Math.min(PANJANG,Math.max(0,Math.floor(m.s)));if(l!==hudL)$('laju').textContent=hudL=l;if(j!==hudJ){hudJ=j;$('jarak').textContent=j+' / '+PANJANG+' m';$('bar').style.transform=`scaleX(${j/PANJANG})`}}}
function papar(){document.body.dataset.mod=mod;$('mGrafik').textContent=$('jGrafik').textContent='Grafik: '+(tahap==='tinggi'?'Tinggi':'Rendah');$('mHad').textContent=$('jHad').textContent='Had '+rentak.had+' FPS'}
function tukarGrafik(){tahap=tahap==='tinggi'?'rendah':'tinggi';skala=1;simpan('grafik',tahap);saiz();panaskan();papar()}
function lepas(){for(const k in inp)inp[k]=0;document.querySelectorAll('.b').forEach(e=>e.classList.remove('on'))}
async function mainkan(){pulangHantu();mula();lepas();mod='main';if(!UJI)angin.mulaBunyi();adegan=S;kamera=C;papar();if(!UJI)try{await document.documentElement.requestFullscreen?.({navigationUI:'hide'});await screen.orientation?.lock?.('landscape')}catch{}}
const menu=()=>{pulangHantu();lepas();mula();mod='menu';adegan=S;kamera=C;pusing.buka=0;papar()};
// sentuhan: jari boleh digelongsor antara butang kiri dan kanan
const jari=new Map(),kiraJari=()=>{for(const k in inp)inp[k]=0;for(const k of jari.values())if(k)inp[k]=1;document.querySelectorAll('.b[data-k]').forEach(e=>e.classList.toggle('on',!!inp[e.dataset.k]))};
let kotak=[];const ukur=()=>{kotak=[...document.querySelectorAll('.b[data-k]')].map(e=>[e.dataset.k,e.getBoundingClientRect()])},cari=e=>kotak.find(([,r])=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)?.[0];
$('kawal').addEventListener('pointerdown',e=>{ukur();const k=cari(e);if(!k)return;e.preventDefault();jari.set(e.pointerId,k);kiraJari()});addEventListener('pointermove',e=>{if(jari.has(e.pointerId)){const k=cari(e);if(k&&k!==jari.get(e.pointerId)){jari.set(e.pointerId,k);kiraJari()}}});for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(jari.delete(e.pointerId))kiraJari()});
addEventListener('contextmenu',e=>e.preventDefault());
const tukarLampu=()=>{lampuTinggi=!lampuTinggi;$('lampu').classList.toggle('on',lampuTinggi);$('lampu').setAttribute('aria-pressed',lampuTinggi)};$('lampu').addEventListener('pointerdown',e=>{e.preventDefault();tukarLampu()});
const kk={ArrowLeft:'kiri',a:'kiri',ArrowRight:'kanan',d:'kanan',ArrowUp:'minyak',w:'minyak',ArrowDown:'brek',s:'brek',' ':'brek'};addEventListener('keydown',e=>{const k=kk[e.key];if(k&&mod==='main'){inp[k]=1;e.preventDefault()}if(e.key==='l'&&!e.repeat)tukarLampu()});addEventListener('keyup',e=>{const k=kk[e.key];if(k)inp[k]=0});
$('mMula').onclick=$('tUlang').onclick=mainkan;$('mHantu').onclick=bukaHantu;$('mGrafik').onclick=$('jGrafik').onclick=tukarGrafik;$('mHad').onclick=$('jHad').onclick=tukarHad;$('tMenu').onclick=$('jMenu').onclick=$('hKeluar').onclick=menu;
$('jeda').onclick=()=>{angin.senyap();lepas();mod='jeda';papar()};$('jSambung').onclick=()=>{angin.mulaBunyi();mod='main';papar()};$('jUlang').onclick=mainkan;
$('hSerang').onclick=()=>{pusing.buka=pusing.buka?0:1;$('hSerang').textContent=pusing.buka?'Tutup mulut':'Serang'};$('hZum').onclick=()=>{pusing.z=pusing.z?0:1;$('hZum').textContent=pusing.z?'Seluruh badan':'Dekat muka'};
R.domElement.addEventListener('pointerdown',e=>{pusing.seret=e.clientX});addEventListener('pointermove',e=>{if(pusing.seret!=null&&mod==='hantu'){pusing.x+=(e.clientX-pusing.seret)*.008;pusing.seret=e.clientX}});addEventListener('pointerup',()=>pusing.seret=null);
addEventListener('resize',ubahSkala);document.addEventListener('visibilitychange',()=>{if(document.hidden){angin.senyap();jari.clear();lepas();if(mod==='main'){mod='jeda';papar()}}});
mula();saiz();papar();await sediaHantu().catch(e=>console.warn('Balan-balan gagal dimuat',e));jalan(.016);panaskan();jalan(.016);$('muat').hidden=true;
if(UJI)window.RM={trafik,kejadian,hantu,W,U,R,S,suasana,masa:()=>masa,m,C,motorPos:()=>motor.position,inp,langkah,letak,jalan,lukis,mainkan,bukaHantu,pusing,info:R.info,L,setLampu:v=>{if(lampuTinggi!==v)tukarLampu()},tutupTamat:()=>{$('tamat').hidden=true}};else requestAnimationFrame(bingkai);
document.documentElement.dataset.sedia='1';
