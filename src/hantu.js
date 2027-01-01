// Balan-balan: bentuk dari assets/hantu.bin (dibina oleh alat/bina_hantu.py), animasi dalam shader.
import * as T from 'three';import{TEX,perinci}from'./bahan.js';
const SWAY=`uniform float uT,uBeat;uniform vec3 uSway;uniform float uWind;
vec3 goyang(vec3 p,float ph,float jig,float hrt){float d=clamp((-p.y-60.)/700.,0.,1.3),w=d*d;
 p.x+=w*(70.*sin(uT*1.5-d*2.6)+uSway.x)+jig*d*4.*sin(uT*4.3+ph*5.+p.y*.02);
 p.z+=w*(55.*sin(uT*1.15-d*2.1+1.)+uSway.z)+jig*d*3.5*sin(uT*3.7+ph*7.+p.x*.03);
 p.y+=d*(5.*sin(uT*2.1+ph)+uSway.y*d);
 vec3 h=vec3(13.,-300.,65.);p=mix(p,h+(p-h)*(1.+.13*uBeat),hrt);return p;}`;
export const denyut=t=>{const u=(t*1.15)%1,g=(c,w)=>Math.exp(-(((u-c)/w)**2));return Math.min(1,g(.12,.055)+.65*g(.36,.07))};
export async function muatHantu(){
 const base=new URL('../assets/',import.meta.url),L=new T.TextureLoader(),tx=async(n,srgb=true)=>{const t=await L.loadAsync(new URL(n,base).href);t.flipY=false;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 const [meta,bin,muka,organ,rambut]=await Promise.all([fetch(new URL('hantu.json',base)).then(r=>r.json()),fetch(new URL('hantu.bin',base)).then(r=>r.arrayBuffer()),tx('muka.webp'),tx('organ.webp'),tx('rambut.webp')]);
 const A={f:Float32Array,h:Int16Array,H:Uint16Array,I:Uint32Array},get=k=>{const[o,n,d]=meta[k];return new A[d](bin,o,n)};
 const pos=k=>{const s=get(k),f=new Float32Array(s.length);for(let i=0;i<f.length;i++)f[i]=s[i]/32;return new T.BufferAttribute(f,3)};
 const U={uT:{value:0},uBeat:{value:0},uSway:{value:new T.Vector3()},uWind:{value:1}},group=new T.Group(),model=new T.Group();group.add(model);model.scale.setScalar(.0017);
 // kepala
 const hg=new T.BufferGeometry();hg.setAttribute('position',pos('hp'));hg.setAttribute('uv',new T.BufferAttribute(get('hu'),2,true));hg.setIndex(new T.BufferAttribute(get('hi'),1));hg.computeVertexNormals();
 {const n=hg.attributes.normal,[ms,nc]=meta.baris,v=new T.Vector3();for(let j=0;j<nc;j++){const a=ms*nc+j,b=a+nc;v.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}
 hg.morphTargetsRelative=true;hg.morphAttributes.position=[pos('hm')];
 const head=new T.Mesh(hg,new T.MeshStandardMaterial({map:muka,emissiveMap:muka,emissive:0xffffff,emissiveIntensity:.05,roughness:.47,side:T.DoubleSide}));head.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(!gl_FrontFacing&&vMapUv.y<.978)outgoingLight=vec3(.012,.001,.001);if(vMapUv.y>.978&&!(vMapUv.x>.25&&vMapUv.x<.5))outgoingLight=diffuseColor.rgb*(vMapUv.x>.5&&vMapUv.x<.625?.35:.12)+outgoingLight*vec3(.10,.03,.03);\n#include <opaque_fragment>')};perinci(head.material,TEX.kulit,.008,5,1.1);model.add(head);
 // organ
 const og=new T.BufferGeometry();og.setAttribute('position',pos('op'));og.setAttribute('normal',new T.BufferAttribute(get('on'),3,true));og.setAttribute('uv',new T.BufferAttribute(get('ou'),2,true));og.setAttribute('aO',new T.BufferAttribute(Float32Array.from(get('oa'),v=>v/1000),3));og.setIndex(new T.BufferAttribute(get('oi'),1));
 const om=new T.MeshStandardMaterial({map:organ,roughness:.24});
 om.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aO;varying vec3 vR;varying float vH;\n'+SWAY).replace('#include <begin_vertex>','vec3 transformed=goyang(position,aO.x,aO.y,aO.z);vR=position;vH=aO.z;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;varying float vH;uniform float uBeat;').replace('#include <emissivemap_fragment>',`
  {float nv=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);float d=length((vR-vec3(13.,-300.,40.))*vec3(1.,.55,1.));
  float core=exp(-d*d/16000.),lum=dot(diffuseColor.rgb,vec3(.5,.3,.2));float p=.45+.9*uBeat;
  float g=(.10+.75*core)*p*(.35+.65*pow(nv,1.4))*(.35+2.2*lum)+vH*(.25+.75*uBeat)*(.2+1.6*lum);
  totalEmissiveRadiance+=vec3(1.,.07,.025)*g*.95+vec3(1.,.30,.07)*g*g*.12;}`)};
 perinci(om,TEX.kulit,.006,8,.7);
 const organs=new T.Mesh(og,om);organs.frustumCulled=false;model.add(organs);
 // rambut
 const rg=new T.BufferGeometry();rg.setAttribute('position',pos('rp'));rg.setAttribute('normal',new T.BufferAttribute(get('rn'),3,true));rg.setAttribute('uv',new T.BufferAttribute(get('ru'),2,true));rg.setAttribute('aW',new T.BufferAttribute(Float32Array.from(get('ra'),v=>v/1000),2));rg.setIndex(new T.BufferAttribute(get('ri'),1));
 const rm=new T.MeshStandardMaterial({map:rambut,alphaTest:.4,roughness:.55,side:T.DoubleSide});
 rm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aW;varying float vU;\n'+SWAY).replace('#include <begin_vertex>',`vec3 transformed=position;vU=position.y;{float w=aW.x,k=w*w;vec3 o=normalize(vec3(position.x,0.,position.z)+.001);
  float a=sin(uT*2.2+aW.y+position.x*.012-w*3.4),b=sin(uT*3.9+aW.y*1.7-w*5.);
  transformed+=uWind*(vec3(38.*a+13.*b,9.*b,26.*sin(uT*1.8+aW.y*1.3-w*3.))*k+o*k*(16.+14.*a))+uSway*vec3(1.1,.6,1.1)*k;
  transformed.x+=k*26.*sin(uT*1.5-1.);}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vU;uniform float uBeat;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.05,.02)*diffuseColor.rgb*(.25+.8*uBeat)*smoothstep(-60.,-260.,vU);')};
 const hair=new T.Mesh(rg,rm);hair.frustumCulled=false;model.add(hair);
 const light=new T.PointLight(0xff2410,1,9,1.6);light.position.set(.02,-.5,.42);group.add(light);
 return{group,head,hair,organs,light,U,tris:(hg.index.count+og.index.count+rg.index.count)/3,
  /** buka: 0 tutup, 1 ternganga penuh */
  kemas(t,buka=0){const b=denyut(t);U.uT.value=t;U.uBeat.value=b;head.morphTargetInfluences[0]=buka*(1+.035*Math.sin(t*21)*buka);light.intensity=.3+.8*b;return b}}}
