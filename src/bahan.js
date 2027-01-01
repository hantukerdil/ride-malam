// Bahan PBR: perincian CC0 (ambientCG) ditambah pada bahan tanpa UV melalui unjuran tiga paksi dalam ruang objek.
import * as T from 'three';
const muat=n=>{const t=new T.TextureLoader().load(new URL('../assets/pbr/'+n+'.webp',import.meta.url).href,undefined,undefined,()=>console.warn('Tekstur gagal dimuat',n));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
export const TEX={jalanN:muat('jalan_n'),jalanC:muat('jalan_c'),cat:muat('cat'),kain:muat('kain'),kulit:muat('kulit')};TEX.jalanN.anisotropy=TEX.jalanC.anisotropy=8;
// Udara malam: warna kabus makin cerah ikut jarak, jadi bukit dan pokok jauh pudar ke warna ufuk dan tidak menjadi tampalan hitam.
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 #ifdef FOG_EXP2
  float fogFactor=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);float udara=smoothstep(30.,430.,vFogDepth);udara*=2.-udara;
 #else
  float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);float udara=0.;
 #endif
 #ifdef TONE_MAPPING
  vec3 warnaUdara=fogColor*(1.+1.55*udara);
 #else
  vec3 warnaUdara=fogColor*(1.+5.6*udara);
 #endif
 gl_FragColor.rgb=mix(gl_FragColor.rgb,warnaUdara,fogFactor);
#endif`;
/** perinci(bahan, tekstur, ulangan seunit, kuat timbul, kuat kekasaran) */
export function perinci(m,tex,skala,timbul,kasar){const u={tD:{value:tex},kD:{value:new T.Vector3(skala,timbul,kasar)}},dulu=m.onBeforeCompile;
 m.onBeforeCompile=(s,r)=>{dulu?.call(m,s,r);Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTp,vTn;').replace('#include <begin_vertex>','vTp=position;vTn=normal;\n#include <begin_vertex>');if(!s.vertexShader.includes('vTp=position'))s.vertexShader=s.vertexShader.replace('#include <project_vertex>','vTp=position;vTn=normal;\n#include <project_vertex>');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTp,vTn;uniform sampler2D tD;uniform vec3 kD;uniform mat3 normalMatrix;vec3 gHalus;')
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
{vec3 w=vTn*vTn;w*=w;w/=w.x+w.y+w.z+1e-5;vec3 p=vTp*kD.x,a=texture2D(tD,p.zy).rgb-.5,b=texture2D(tD,p.xz).rgb-.5,c=texture2D(tD,p.xy).rgb-.5;gHalus=vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.xy,0.)*w.z;roughnessFactor=clamp(roughnessFactor+(a.b*w.x+b.b*w.y+c.b*w.z)*kD.z,.06,1.);}`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+normalMatrix*gHalus*kD.y/max(1e-6,length(normalMatrix[0])));')};
 m.customProgramCacheKey=()=>'pbr'+(dulu?dulu.toString():'');return m}
