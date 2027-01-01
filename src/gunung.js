// Gunung Kinabalu dan bukit sekeliling daripada data ketinggian sebenar, di kedudukan sebenar.
// Dilukis pada skala 1:18 mengelilingi kamera; kedalamannya dimampatkan ke hujung jauh dan dilukis selepas objek legap, supaya yang terlindung tidak dikira dan dunia dekat sentiasa di hadapan.
import * as T from 'three';
const K=1/18,X0=-41000,Y0=-36000,C=31,JEJARI=7.4e6;
const LANGIT=`vec3 langitUfuk(vec3 d){float h=max(0.,d.y),f=max(0.,dot(normalize(d.xz),arah));return mix(vec3(.018,.030,.052),vec3(.003,.006,.014),smoothstep(0.,.5,h))+vec3(.060,.088,.135)*exp(-pow((h-.16)/.26,2.))*pow(f,3.)+vec3(.03,.045,.07)*exp(-h*8.);}`;
/** asal: titik data [timur,utara,tinggi] di koordinat (0,0,0) game; puncak: [timur,utara] Low's Peak */
export async function muatGunung(langit,U,asal,puncak){
 const b=await(await fetch(new URL('../assets/gunung.bin',import.meta.url))).arrayBuffer(),[n,t]=new Uint32Array(b,0,2);let o=8;const ambil=(A,k)=>{const r=new A(b.slice(o,o+k*A.BYTES_PER_ELEMENT));o+=k*A.BYTES_PER_ELEMENT;return r},gx=ambil(Uint16Array,n),gy=ambil(Uint16Array,n),h=ambil(Uint16Array,n),ix=ambil(Uint16Array,t*3),nn=ambil(Int8Array,n*2);
 const p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=X0+gx[i]*C;p[i*3+1]=h[i];p[i*3+2]=-(Y0+gy[i]*C)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('nn',new T.BufferAttribute(nn,2,true));g.setIndex(new T.BufferAttribute(ix,1));
 const teg={value:1.2},arah=new T.Vector2(1,0),mata=new T.Vector3(),awan={value:0},uni={nz:U.nz,uT:U.uT,mata:{value:mata},arah:{value:arah},awan,teg};
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:uni,vertexShader:`attribute vec2 nn;uniform vec3 mata;uniform float teg;varying vec3 P,N;varying float J;void main(){P=position;N=vec3(nn.x,sqrt(max(0.,1.-dot(nn,nn))),-nn.y);vec3 d=position-mata;J=length(d.xz);d.y=(d.y-J*J/${(JEJARI*2).toFixed(1)})*teg;/* tanah berhampiran ditenggelamkan: kawasan itu milik dunia game */d.y-=900.*(1.-smoothstep(900.,2800.,J));gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+d*${K.toFixed(6)},1.);gl_Position.z=gl_Position.w*(.9998+.00017*min(1.,J/62000.));}`,
  fragmentShader:`varying vec3 P,N;varying float J;uniform vec3 mata;uniform vec2 arah;uniform sampler2D nz;uniform float uT,awan;
${LANGIT}
void main(){vec3 v=normalize(P-mata),n=normalize(N);float batu=smoothstep(2850.,3350.,P.y+(texture2D(nz,P.xz*.00035).g-.5)*700.);
 // jalur batu menuruni cerun: hingar diregang ikut ketinggian, diunjur dari dua sisi
 float muka=smoothstep(-.25,.25,abs(n.z)-abs(n.x)),halus=mix(texture2D(nz,vec2(P.z*.00055,P.y*.00012)).g,texture2D(nz,vec2(P.x*.00055,P.y*.00012)).g,muka),kasar=texture2D(nz,P.xz*.0011+P.y*.0004).b,jalur=smoothstep(.52,.74,halus*.75+texture2D(nz,vec2((P.x+P.z)*.0013,P.y*.0003)).g*.25);
 vec3 hutan=vec3(.0030,.0052,.0054)*(.7+.6*kasar),granit=vec3(.0125,.0146,.0178)*(.5+.8*kasar)+vec3(.034,.039,.047)*jalur;
 // bulan rendah di barat laut: cahaya nipis hanya pada muka dan tepi yang menghadapnya
 vec3 bulan=normalize(vec3(-.62,.42,-.66));float l=max(0.,dot(n,bulan)),tepi=pow(1.-abs(dot(n,v)),3.);
 vec3 c=mix(hutan*(.6+1.5*l),granit*(.35+2.0*l),batu);c+=vec3(.20,.26,.36)*tepi*smoothstep(.02,.5,l)*smoothstep(3000.,3800.,P.y)*1.3;
 // udara dan kabus di kaki gunung
 vec3 u=langitUfuk(vec3(v.x,max(v.y,.02),v.z));float jauh=1.-exp(-J/21000.);c=mix(c,u,jauh*mix(.80,.44,batu));
 float k=texture2D(nz,P.xz*.000045+vec2(uT*.0009,0.)).r*.6+texture2D(nz,P.xz*.00013-vec2(uT*.0014,0.)).g*.4;float kabus=(1.-smoothstep(900.,2250.,P.y+(k-.5)*1700.))*smoothstep(3500.,12000.,J);c=mix(c,u*1.12+vec3(.004,.006,.009),kabus*.86);
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));m.frustumCulled=false;m.renderOrder=18;langit.add(m);
 // awan puncak: dua helaian di hadapan puncak, kebanyakan masa nipis atau tiada
 const ag=new T.PlaneGeometry(1,1),lapis=[[0,3620,15500,2500,.0],[1500,3050,21000,1500,.37]].map(([e,y,w,t,f],i)=>{const q=new T.Mesh(ag,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...uni,f:{value:f},kuat:{value:i?.5:1}},vertexShader:`varying vec2 v;varying vec3 d;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);d=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=gl_Position.w*.9998;}`,
  fragmentShader:`varying vec2 v;varying vec3 d;uniform sampler2D nz;uniform vec2 arah;uniform float uT,awan,f,kuat;
${LANGIT}
void main(){vec2 q=v*vec2(1.5,.30)+vec2(f+uT*.0035,f*2.);float n=texture2D(nz,q).r*.55+texture2D(nz,q*2.3+vec2(uT*.002,.3)).g*.30+texture2D(nz,q*5.1).g*.15;vec2 e=abs(v-.5)*2.;float t=(1.-smoothstep(.45,1.,e.x))*(1.-smoothstep(.25,1.,e.y+(n-.5)*.7));float a=smoothstep(.62-.36*awan,.80-.34*awan,n+.16*t)*sqrt(t)*min(1.,awan*1.6)*kuat;if(a<.004)discard;vec3 c=langitUfuk(normalize(d))*1.15+vec3(.020,.026,.036)*(.2+1.1*v.y+1.3*(n-.3));gl_FragColor=vec4(c,a*.94);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));q.userData={e,y,w,t};q.frustumCulled=false;q.renderOrder=-17;langit.add(q);return q});
 const a=new T.Vector3();
 return{mesh:m,lapis,tris:t,awan,
  /** pos: kamera dalam koordinat game */
  kemas(pos,masa){mata.set(asal[0]+pos.x-puncak[0],asal[2]+pos.y,-(asal[1]-pos.z-puncak[1]));const j=Math.hypot(mata.x,mata.z);arah.set(-mata.x/j,-mata.z/j);
   // ketinggian dibesarkan sedikit dari jauh (1.35x), hampir sebenar bila dekat (1.1x)
   const x=Math.min(1,Math.max(0,(j-9000)/13000));teg.value=1.1+.25*x*x*(3-2*x);
   // kitaran kira-kira 75 saat: bermula cerah, awan menutup puncak sekitar sepertiga masa
   awan.value=this.paksa??(x=>x*x*(3-2*x))(Math.min(1,Math.max(0,(Math.sin(masa*.084-1.1)-.05)/.6)));
   for(const q of lapis){const{e,y,w,t}=q.userData;q.visible=awan.value>.01;if(!q.visible)continue;const dekat=3600+e;a.set(arah.x*(j-dekat),(y-mata.y-j*j/(JEJARI*2))*teg.value,arah.y*(j-dekat));q.position.copy(a).multiplyScalar(K);q.scale.set(w*K,t*K*teg.value,1);q.rotation.y=Math.atan2(-arah.x,-arah.y)}}}}
