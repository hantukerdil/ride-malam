// Dunia 1 km: jalan dari data OSM, tanah, pokok, tiang pemantul, langit, Gunung Kinabalu.
import * as T from 'three';import{RUMAH,binaTepi}from'./tepi.js';
export const PANJANG=1000,MULA=244,EKOR=50,LEBAR=3.5;
export const LUBANG=[{s:92,w:-1.45,a:1.05,b:.62},{s:163,w:-2.15,a:1.25,b:.66},{s:236,w:-1.0,a:1.15,b:.72},{s:318,w:-2.1,a:1.2,b:.7},{s:452,w:-1.25,a:1.1,b:.7},{s:540,w:-1.95,a:1.3,b:.72},{s:628,w:-1.35,a:1.1,b:.66},{s:712,w:-2.2,a:1.25,b:.7},{s:868,w:-1.5,a:1.3,b:.75},{s:944,w:-1.1,a:1.1,b:.7}];
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export class Laluan{
 constructor(data){const a=data.slice(MULA-EKOR/10,MULA+PANJANG/10+12),o=data[MULA];const c=new T.CatmullRomCurve3(a.map(([e,n,h])=>new T.Vector3(e-o[0],h-o[2],-(n-o[1]))),false,'centripetal');c.arcLengthDivisions=6000;
  const L=c.getLength();this.n=Math.floor(L);this.min=-EKOR;this.max=this.n-EKOR-1;this.p=[];for(let i=0;i<this.n;i++)this.p.push(c.getPointAt(i/L));
  for(let k=0;k<3;k++){const q=this.p.map((v,i)=>{const r=new T.Vector3();let w=0;for(let j=-7;j<=7;j++){const u=this.p[Math.min(this.n-1,Math.max(0,i+j))],g=1;r.addScaledVector(u,g);w+=g}return r.divideScalar(w)});this.p=q}
  this.h=this.p.map((v,i)=>{const a=this.p[Math.max(0,i-1)],b=this.p[Math.min(this.n-1,i+1)];return Math.atan2(b.z-a.z,b.x-a.x)});for(let i=1;i<this.n;i++)while(Math.abs(this.h[i]-this.h[i-1])>Math.PI)this.h[i]+=Math.sign(this.h[i-1]-this.h[i])*Math.PI*2;
  this.g=this.p.map((v,i)=>{const a=this.p[Math.max(0,i-2)],b=this.p[Math.min(this.n-1,i+2)];return(b.y-a.y)/Math.max(.1,Math.hypot(b.x-a.x,b.z-a.z))});
  this.k=this.h.map((v,i)=>{const a=Math.max(0,i-4),b=Math.min(this.n-1,i+4);return(this.h[b]-this.h[a])/(b-a)});
  const purata=(a,n)=>{const c=[0];for(const v of a)c.push(c[c.length-1]+v);return a.map((v,i)=>{const x=Math.max(0,i-n),y=Math.min(a.length,i+n+1);return(c[y]-c[x])/(y-x)})};this.hl=purata(purata(this.h,90),40);this.kl=purata(this.k,10)}
 /** titik tanah: bahagian dalam selekoh tajam dihadkan supaya tanah tidak berlipat */
 tanah(s,w,y,o){const k=this._(this.kl,s);return this.titik(s,k*w>.72?.72/k:w,y,o)}
 // Catmull-Rom: halaju dan arah bersambung, tiada sentakan di setiap titik 1 m
 _b(s){const x=Math.min(this.n-2.001,Math.max(1,s+EKOR)),i=Math.floor(x),f=x-i,f2=f*f,f3=f2*f,b=this.B??=[0,0,0,0];b[0]=-.5*f3+f2-.5*f;b[1]=1.5*f3-2.5*f2+1;b[2]=-1.5*f3+2*f2+.5*f;b[3]=.5*f3-.5*f2;return i}
 _(arr,s){const i=this._b(s),b=this.B;return arr[i-1]*b[0]+arr[i]*b[1]+arr[i+1]*b[2]+arr[i+2]*b[3]}
 arah(s){return this._(this.h,s)}cerun(s){return this._(this.g,s)}lengkung(s){return this._(this.k,s)}
 titik(s,w,y=0,o=new T.Vector3()){const h=this.arah(s),i=this._b(s),b=this.B,p=this.p,A=p[i-1],E=p[i],F=p[i+1],G=p[i+2];o.set(A.x*b[0]+E.x*b[1]+F.x*b[2]+G.x*b[3],A.y*b[0]+E.y*b[1]+F.y*b[2]+G.y*b[3],A.z*b[0]+E.z*b[1]+F.z*b[2]+G.z*b[3]);o.x-=Math.sin(h)*w;o.z+=Math.cos(h)*w;o.y+=y;return o}}
function hingar(n=256){const d=new Uint8Array(n*n*4),r=rng(9),g=Array.from({length:4096},r),h=(i,j,f)=>g[(((i%f+f)%f)*61+((j%f+f)%f)*179)&4095],v=(x,y,f)=>{x*=f;y*=f;const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,s=t=>t*t*(3-2*t);return(h(i,j,f)*(1-s(a))+h(i+1,j,f)*s(a))*(1-s(b))+(h(i,j+1,f)*(1-s(a))+h(i+1,j+1,f)*s(a))*s(b)};
 for(let i=0;i<n*n;i++){const x=i%n/n,y=(i/n|0)/n;d.set([255*(v(x,y,4)*.6+v(x,y,9)*.4),255*(v(x,y,16)*.55+v(x,y,37)*.45),255*(v(x,y,64)*.5+r()*.5),255],i*4)}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
function daun(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=rng(21);
 for(let b=0;b<17;b++){const a=r()*6.28,l=90+r()*150,ex=256+Math.cos(a)*l,ey=256+Math.sin(a)*l*.9;x.strokeStyle='#3a3022';x.lineWidth=3;x.beginPath();x.moveTo(256,256);x.quadraticCurveTo(256+Math.cos(a)*l*.5,256+Math.sin(a)*l*.5-20,ex,ey);x.stroke();
  for(let i=0;i<13;i++){const t=.25+.75*r(),px=256+(ex-256)*t,py=256+(ey-256)*t,q=a+(r()-.5)*2.6,s=26+r()*30,k=.55+r()*.5;x.save();x.translate(px,py);x.rotate(q);x.fillStyle=`rgb(${70*k|0},${108*k|0},${52*k|0})`;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(s*.45,-s*.3,s,0);x.quadraticCurveTo(s*.45,s*.3,0,0);x.fill();x.restore()}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const gabung=l=>{const p=[],n=[],u=[];for(const g0 of l){const g=g0.index?g0.toNonIndexed():g0;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);u.push(...g.attributes.uv.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g};
export function cahayaSprite(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=12;i++)g.addColorStop(i/12,`rgba(255,255,255,${(1-i/12)**2.6})`);x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
// rabung digayakan: lebar, puncak bergerigi, jauh lebih tinggi daripada bukit sekeliling (darjah)
const KINABALU=[[-47,.9],[-40,2.1],[-34,4.3],[-29,6.4],[-26,7],[-23.5,9.3],[-21,12.3],[-19.6,13],[-17.6,12.6],[-15,13.1],[-13,15.1],[-11.8,17],[-10.8,16.6],[-10,15.2],[-7.6,14.7],[-5.6,15.3],[-3.4,15.9],[-2,18],[-1.1,18.5],[-.2,17.7],[1,15.9],[3.1,15.5],[4.3,16.1],[5.4,15],[6,16.5],[6.45,15.3],[6.9,16],[7.6,14.1],[9.4,13.6],[10.5,11.3],[11.5,10.9],[13,12.8],[14.8,13.3],[16.8,12],[19,9.3],[22.5,7.7],[27,4.9],[34,2.7],[43,1]];
export function binaDunia(S,L,data,U){
 const r=rng(5),nz=hingar(),P=(s,w,y)=>L.titik(s,w,y),col=new T.Color(),D=new T.Object3D();U.nz={value:nz};
 // ---- jalan ----
 {const p=[],uv=[],ix=[],W=[-3.72,-1.8,0,1.8,3.72],nS=L.n-1;for(let i=0;i<=nS;i++){const s=i-EKOR;W.forEach(w=>{const q=P(s,w,-.016*Math.abs(w));p.push(q.x,q.y,q.z);uv.push(w,s)});if(i)for(let j=0;j<4;j++){const a=(i-1)*5+j;ix.push(a,a+5,a+1,a+1,a+5,a+6)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(50)<0){g.setIndex(ix.reverse());g.computeVertexNormals()}
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1});m.defines={USE_UV:''};U.lub={value:[0,1,2,3].map(()=>new T.Vector4(0,-999,1,1))};U.ker={value:[0,1,2].map(()=>new T.Vector4(0,-999,0,0))};
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D nz;uniform vec4 lub[4],ker[3];uniform float uT,uTinggi;uniform vec2 uMot;uniform vec3 uArah;float gBasah,gAir,gBibir,gSinar;`)
  .replace('#include <map_fragment>',`vec2 R=vUv;vec3 n1=texture2D(nz,R*vec2(.09,.045)).rgb,n2=texture2D(nz,R*.31+.37).rgb,n3=texture2D(nz,R*1.7).rgb;
   gBasah=smoothstep(.38,.64,n1.r*.86+n2.g*.14);float ag=.55+.9*n3.b*n3.b;vec3 a=vec3(.040,.042,.046)*(.65+.7*n1.g)*ag;a*=1.-.10*smoothstep(.55,.0,abs(abs(abs(R.x)-1.75)-.75));
   float e=max(fwidth(R.x),.004),pudar=.55+.6*n2.g;float g=smoothstep(.06+e,.06,abs(abs(R.x)-3.2));g=max(g,smoothstep(.07+e,.07,abs(R.x))*step(fract(R.y/7.),.42));a=mix(a,vec3(.46,.46,.42),g*pudar*smoothstep(.16,.42,n3.g+n2.g*.3));
   a=mix(a,a*.5,gBasah*.7);gAir=0.;gBibir=0.;
   for(int i=0;i<4;i++){vec2 q=(R-lub[i].xy)/lub[i].zw;float l=length(q);if(l<2.3){float d=l+(n2.g-.5)*.42+(n3.g-.5)*.16;gAir=max(gAir,smoothstep(.80,.73,d));float b=smoothstep(.90,1.0,d)*smoothstep(1.6,1.08,d);gBibir=max(gBibir,b);
    a=mix(a,vec3(.27,.235,.185)*(.35+1.2*n3.b),b*.95);float dd=smoothstep(.76,.82,d)*smoothstep(1.04,.97,d);a=mix(a,mix(vec3(.003),vec3(.30,.24,.17)*(.5+n3.b),smoothstep(.05,.65,q.y/max(l,.01))),dd);a=mix(a,vec3(.007,.006,.005),gAir);
    float cat=smoothstep(1.72,1.78,l)*smoothstep(1.96,1.90,l)*smoothstep(.30,.46,n3.g*.6+n2.r*.4);a=mix(a,vec3(.60,.60,.56),cat*.9);}}
   diffuseColor.rgb=a;gBasah=max(gBasah*(1.-gBibir),gAir);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.82,.24,gBasah);roughnessFactor=mix(roughnessFactor,.07,gAir);')
  .replace('#include <normal_fragment_maps>',`{float h=(n3.g*.5+n3.b*.5)*.012*(1.-gBasah)+gBibir*.05+(1.-gAir)*gBibir*n3.g*.03;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=dFdx(h),hy=dFdy(h);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 gr=sign(dt)*(hx*R1+hy*R2);normal=normalize(abs(dt)*normal-gr);}`)
  .replace('#include <emissivemap_fragment>',`{vec3 v=normalize(vViewPosition),N=normalize(vNormal);float c=clamp(dot(v,N),0.,1.),rip=texture2D(nz,R*vec2(.9,.7)+uT*vec2(.03,.05)).g-.5;float F=mix(.03+.5*pow(1.-c,5.),.12+.88*pow(1.-c,2.6),gAir);
   vec2 d=R-uMot;float depan=d.y,lb=.55+depan*.16;gSinar=smoothstep(1.,7.,depan)*exp(-depan*(.050-.022*uTinggi))*exp(-pow(d.x/lb,2.)*.55);
   vec3 lan=vec3(.055,.085,.135)*(1.+rip*.8);totalEmissiveRadiance+=lan*F*gBasah;
   totalEmissiveRadiance+=vec3(1.,.82,.56)*gSinar*gBasah*F*(.55+1.3*max(0.,rip+.15))*(1.-gAir*.45);
   for(int i=0;i<3;i++){vec2 e=R-ker[i].xy;float z=-e.y;if(ker[i].z>0.&&z>0.){float j=exp(-z*.045)*ker[i].z;totalEmissiveRadiance+=vec3(1.,.90,.74)*j*(smoothstep(0.,5.,z)*exp(-pow(e.x/(1.1+z*.14),2.))*(.022+.05*gBasah)+exp(-pow(abs(abs(e.x)-.62)/(.16+z*.012),2.))*(.018+gBasah*F*(.42+.9*rip)));}}
   totalEmissiveRadiance+=vec3(1.,.01,.008)*exp(-dot(d-vec2(0.,-1.5),d-vec2(0.,-1.5))*1.5)*(.006+.075*gBasah);}`)};
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.layers.enable(2);S.add(o)}
 // ---- tanah: tebing kiri naik, kanan jatuh ke lembah ----
 const ht=(s,w)=>{const d=Math.abs(w)-3.72,n=Math.sin(s*.11+w*.13)*.5+Math.sin(s*.047-w*.21+2)*.5+Math.sin(s*.31+w*.5)*.18;if(d<=0)return-.08;return w<0?-.10-.25*ss(0,.5,d)*(1-ss(.6,1.5,d))+Math.max(0,d-1)**.93*.36+n*.55*ss(1,6,d):-.10+.1*ss(.2,1,d)-Math.max(0,d-1.6)**1.05*.27+n*.6*ss(2,8,d)};
 {const W=[-46,-36,-27,-20,-15,-11,-8.5,-6.8,-5.6,-4.8,-4.2,-3.7,3.7,4.2,5,6.2,8,11,15,21,29,38,48],p=[],ix=[],c=[],nS=Math.floor((L.n-1)/2.5),m=W.length;for(let i=0;i<=nS;i++){const s=i*2.5-EKOR;W.forEach((w,j)=>{const q=L.tanah(s,w,ht(s,w));p.push(q.x,q.y,q.z);const k=.7+.6*r(),d=Math.abs(w)-3.7;d<1?c.push(.042*k,.036*k,.026*k):c.push(.017*k,.027*k,.013*k);if(i&&j<m-1&&j!=11){const a=(i-1)*m+j;ix.push(a,a+m,a+1,a+1,a+m,a+m+1)}})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(m*9+5)<0){g.setIndex(ix.reverse());g.computeVertexNormals()}const o=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));o.frustumCulled=false;o.layers.enable(2);S.add(o)}
 // ---- pokok: 3 jenis, instanced ----
 const tex=daun(),crown=new T.MeshLambertMaterial({map:tex,alphaTest:.45,side:T.DoubleSide}),bark=new T.MeshLambertMaterial({color:0x4a3a2c});
 const jenis=[0,1,2].map(v=>{const q=rng(40+v),H=1,tr=[],cr=[],bx=(q()-.5)*.16,bz=(q()-.5)*.16;{const g=new T.CylinderGeometry(.006,.019,H,7,5);const a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i)+.5;a.setXYZ(i,a.getX(i)+bx*y*y,y,a.getZ(i)+bz*y*y)}g.computeVertexNormals();tr.push(g)}
  for(let i=0;i<30;i++){const t=.60+.42*q(),a=q()*6.28,e=(.03+.19*Math.sqrt(q()))*(1.35-.75*ss(.75,1.02,t)),z=.17+.13*q(),g=new T.PlaneGeometry(z,z);g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(bx*t*t+Math.cos(a)*e,t,bz*t*t+Math.sin(a)*e),new T.Quaternion().setFromEuler(new T.Euler((q()-.5)*1.5,q()*6.28,(q()-.5)*1.2)),new T.Vector3(1,1,1)));cr.push(g)}
  return[gabung(tr),gabung(cr)]});
 const ketul=[],kosong=(s,w,l=0)=>RUMAH.some(h=>Math.abs(s-h.s)<h.p/2+3+l&&Math.sign(w)===Math.sign(h.w)&&Math.abs(w)<Math.abs(h.w)+5+l),lipat=(s,w)=>L._(L.kl,s)*w>.68;
 const tp=[[],[],[]];for(let s=-44;s<L.max-4;s+=2.1){for(const sd of[-1,1]){if(r()<(sd<0?.46:.40))continue;const far=r()**.7,w=sd*(sd<0?8.2+far*26:9+far*32),q=s+r()*2;if(Math.abs(w)<9&&r()<.55)continue;if(kosong(q,w,1)||lipat(q,w))continue;const h=(sd<0?4.6+r()*4.2:6.5+r()*5+far*4);tp[r()*3|0].push([q,w,h])}}
 const KT=70;tp.forEach((semua,v)=>{for(let z=-50;z<L.max;z+=KT){const l=semua.filter(([s])=>s>=z&&s<z+KT);if(!l.length)continue;jenis[v].forEach((g,k)=>{const im=new T.InstancedMesh(g,k?crown:bark,l.length);l.forEach(([s,w,h],i)=>{L.tanah(s,w,ht(s,w)-.2,D.position);D.rotation.set(0,(s*7.3+w)%6.28,0);D.scale.set(h*1.05,h,h*1.05);D.updateMatrix();im.setMatrixAt(i,D.matrix);if(k)im.setColorAt(i,col.setHSL(.25+((s*13)%1+1)%1*.07,.3,.62+.3*Math.abs(Math.sin(s*3))))});im.frustumCulled=false;S.add(im);ketul.push({o:im,a:z,b:z+KT,d:230})})}});
 // ---- semak / paku-pakis ----
 {const b=[],q=rng(8);for(let i=0;i<8;i++){const g=new T.PlaneGeometry(.2,1,1,3),a=g.attributes.position;for(let j=0;j<a.count;j++){const t=a.getY(j)+.5;a.setXYZ(j,a.getX(j)*[.5,1.25,.95,.12][Math.round(t*3)],t*(.95-.38*t),t*t*.62)}g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(0,0,0),new T.Quaternion().setFromEuler(new T.Euler((q()-.5)*.6,i*.785+q()*.5,0)),new T.Vector3(1,.7+q()*.6,1)));g.computeVertexNormals();b.push(g)}
  const gs=gabung(b),ms=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}),n=170;for(let z=-50;z<L.max;z+=50){const im=new T.InstancedMesh(gs,ms,n);for(let i=0;i<n;i++){let s=0,w=0,c=0;do{s=z+r()*50;w=(r()<.55?-1:1)*(4.9+r()**1.7*9)}while(kosong(s,w)&&c++<6);L.tanah(Math.min(L.max-2,s),w,ht(s,w)-(c>6?3:.05),D.position);D.rotation.set(0,r()*6.28,0);D.scale.setScalar(.45+r()*.85);D.updateMatrix();im.setMatrixAt(i,D.matrix);im.setColorAt(i,col.setHSL(.24+r()*.08,.38,.045+r()*.06))}im.frustumCulled=false;S.add(im);ketul.push({o:im,a:z,b:z+50,d:115})}}
 // ---- batu di bibir lubang ----
 {const q=rng(12),im=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0x8a7a66,flatShading:true}),LUBANG.length*16);let i=0;for(const h of LUBANG)for(let j=0;j<16;j++){const a=q()*6.28,e=1.08+q()*.55,z=.025+.05*q()*q();D.position.copy(P(h.s+Math.sin(a)*h.a*e,h.w+Math.cos(a)*h.b*e,-.02+z*.4));D.rotation.set(q()*6,q()*6,0);D.scale.set(z*1.4,z,z);D.updateMatrix();im.setMatrixAt(i++,D.matrix)}im.frustumCulled=false;S.add(im)}
 // ---- tiang pemantul ----
 {const l=[];for(let s=-40;s<L.max-3;s+=8){l.push([s,-4.15]);if(Math.round(s/8)%2==0)l.push([s,4.25])}const im=new T.InstancedMesh(new T.CylinderGeometry(.05,.05,.85,8).translate(0,.42,0),new T.MeshStandardMaterial({color:0xc4c4bd,roughness:.5}),l.length),rg=new T.BoxGeometry(.02,.13,.078),rf=new T.InstancedMesh(rg,new T.ShaderMaterial({uniforms:U,vertexShader:`uniform vec3 uLampu,uArah;uniform float uTinggi;varying float k;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);vec3 d=p.xyz-uLampu;float r=length(d);k=(.05+1.9*smoothstep(.72,.97,dot(d/r,uArah)))*exp(-r*(.021-.008*uTinggi));gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying float k;void main(){gl_FragColor=vec4(vec3(1.,.20,.05)*k*1.7,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}),l.length);
  l.forEach(([s,w],i)=>{D.position.copy(P(s,w,-.1));D.rotation.set(0,-L.arah(s),0);D.scale.setScalar(1);D.updateMatrix();im.setMatrixAt(i,D.matrix);D.position.copy(P(s,w,.56));const h=L.arah(s);D.position.x-=Math.cos(h)*.05;D.position.z-=Math.sin(h)*.05;D.updateMatrix();rf.setMatrixAt(i,D.matrix)});im.frustumCulled=rf.frustumCulled=false;S.add(im,rf)}
 // ---- papan tamat ----
 {const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#0c3d2a';x.fillRect(0,0,256,128);x.strokeStyle='#e8eee8';x.lineWidth=8;x.strokeRect(8,8,240,112);x.fillStyle='#f2f5ee';x.font='bold 66px sans-serif';x.textAlign='center';x.fillText('1 km',128,88);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1.7,.85),new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.25,roughness:.5}));m.position.copy(P(PANJANG,-4.9,2.1));m.rotation.y=-L.arah(PANJANG)-Math.PI/2;S.add(m);const k=new T.Mesh(new T.CylinderGeometry(.04,.04,2.6,8),bark);k.position.copy(P(PANJANG+.08,-4.9,1));S.add(k)}
 // ---- langit, bintang, gunung: ikut kamera ----
 const langit=new T.Group();S.add(langit);const az=L.arah(150)+.03,A=[Math.cos(az),Math.sin(az)];
 const sky=new T.Mesh(new T.SphereGeometry(1500,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{a:{value:new T.Vector2(...A)}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec2 a;void main(){vec3 n=normalize(d);float h=max(0.,n.y),f=max(0.,dot(normalize(n.xz),a));vec3 c=mix(vec3(.018,.030,.052),vec3(.003,.006,.014),smoothstep(0.,.5,h));c+=vec3(.060,.088,.135)*exp(-pow((h-.16)/.26,2.))*pow(f,3.);c+=vec3(.03,.045,.07)*exp(-h*8.);if(n.y<0.)c=vec3(.012,.019,.03);float q=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);gl_FragColor=vec4(c+(q-.5)*.0025,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sky.renderOrder=-20;langit.add(sky);
 {const p=[];for(let i=0;i<420;i++){const a=r()*6.28,e=.12+r()*1.2;p.push(900*Math.cos(e)*Math.cos(a),900*Math.sin(e),900*Math.cos(e)*Math.sin(a))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const o=new T.Points(g,new T.PointsMaterial({color:0x4a5870,size:1.6,sizeAttenuation:false,fog:false,depthTest:false,depthWrite:false}));o.renderOrder=-19;langit.add(o)}
 const rabung=(pts,R,ro,atas,bawah,gran)=>{const p=[],h=[],ix=[];pts.forEach(([a,e],i)=>{const t=az+a*Math.PI/180,y=R*Math.tan(e*(ro===-18?1.12:1)*Math.PI/180);p.push(R*Math.cos(t),y,R*Math.sin(t),R*Math.cos(t),-R*.12,R*Math.sin(t));h.push(1,a,0,a);if(i)ix.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(h,2));g.setIndex(ix);
  const o=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,depthTest:false,depthWrite:false,uniforms:{nz:U.nz,A:{value:new T.Color(...atas)},B:{value:new T.Color(...bawah)},R:{value:R},G:{value:gran}},vertexShader:'varying vec2 v;varying vec3 p;void main(){v=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;varying vec3 p;uniform vec3 A,B;uniform float R,G;uniform sampler2D nz;void main(){float e=p.y/R;vec3 c=mix(B,A,smoothstep(-.01,.13,e));float n=texture2D(nz,vec2(v.y*.021+e*.35,e*.8)).g*.55+texture2D(nz,vec2(v.y*.05-e*.6,e*1.9)).g*.45;c+=G*vec3(.006,.009,.014)*smoothstep(.44,.74,n)*smoothstep(.11,.24,e);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));o.renderOrder=ro;o.frustumCulled=false;langit.add(o)};
 {const q=rng(77),k=[];let d=[...KINABALU];const halus=(l,a)=>{const o=[l[0]];for(let i=1;i<l.length;i++){const[x0,y0]=l[i-1],[x1,y1]=l[i],m=(y0+y1)/2;o.push([(x0+x1)/2+(q()-.5)*.25*(x1-x0),m+(q()-.5)*a*Math.min(1,(x1-x0)*.5)*(.25+m/17)],l[i])}return o};d=halus(halus(halus(d,1.5),.5),.22);rabung(d,1000,-18,[.0034,.0052,.0092],[.0085,.0135,.0225],1.5)}
 rabung(data.rabung_darjah.map(([a,e],i)=>[a*1.35,Math.max(.25,Math.min(2.7,1.1+e*.16+.5*Math.sin(a*.33)+.18*Math.sin(a*1.7)))]),900,-17,[.0025,.0040,.0065],[.0055,.0085,.014],0);
 const tepi=binaTepi(S,L,U,ht);ketul.push(...tepi);const H0=L._(L.hl,150);let lama=-1e9;
 langit.traverse(o=>o.layers.enable(2));
 return{langit,ht,kabusTex:cahayaSprite(),
  /** sembunyikan yang jauh, pilih 4 lubang terdekat, pusing gunung perlahan supaya sentiasa di hadapan */
  kemas(s){langit.rotation.y=-(L._(L.hl,s)-H0)*.85;if(Math.abs(s-lama)<2)return;lama=s;for(const k of ketul)k.o.visible=k.b>s-9&&k.a<s+k.d;let i=LUBANG.findIndex(h=>h.s>s-8);if(i<0)i=LUBANG.length;for(let j=0;j<4;j++){const h=LUBANG[i+j];h?U.lub.value[j].set(h.w,h.s,h.b,h.a):U.lub.value[j].set(0,-999,1,1)}}}}
