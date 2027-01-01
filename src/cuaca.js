// Hujan renyai dan serangga: semua gerakan dikira dalam shader bucu, tiada kerja CPU setiap zarah.
import * as T from 'three';
const KON=`uniform vec3 uLampu,uArah;uniform float uT,uTinggi,uKuat;float kon(vec3 p){vec3 q=p-uLampu;float r=length(q);return uKuat*smoothstep(mix(.90,.86,uTinggi),.992,dot(q/max(r,.01),uArah))/(1.+r*r*.012)*smoothstep(.2,1.2,r);}`;
const HUJUNG=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
export class Cuaca{
 constructor(S,U){const r=Math.random,u=this.u={...U,pusat:{value:new T.Vector3()},laju:{value:new T.Vector3()},px:{value:600}};
  {const N=760,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('aR',new T.InstancedBufferAttribute(Float32Array.from({length:N*4},r),4));g.instanceCount=N;
   this.hujan=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:`attribute vec4 aR;uniform vec3 pusat,laju;varying float k;varying float x;${KON}
void main(){vec3 B=vec3(17.,8.,17.),v=vec3(.9,-5.2-1.6*aR.w,.5),p=pusat+mod(aR.xyz*B+v*uT-pusat,B)-B*.5;vec3 e=p-(v-laju)*.019;// jejak relatif kepada kamera
vec4 a=viewMatrix*vec4(p,1.),b=viewMatrix*vec4(e,1.);vec2 d=b.xy/max(.1,-b.z)-a.xy/max(.1,-a.z);d=normalize(d+1e-5);vec4 c=mix(a,b,position.y);c.xy+=vec2(-d.y,d.x)*position.x*(.0016+.00075*-c.z);gl_Position=projectionMatrix*c;
x=position.x;k=(kon(p)*1.15+.016)*smoothstep(.7,2.2,-a.z)*(1.-smoothstep(11.,16.,-a.z))*(.5+aR.w);}`,fragmentShader:`varying float k,x;void main(){gl_FragColor=vec4(vec3(.95,.93,.88)*k*max(0.,1.-x*x),1.);${HUJUNG}}`}))}
  {const N=44,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:N*3},r),3));g.setAttribute('f',new T.Float32BufferAttribute(Array.from({length:N},r),1));
   this.serangga=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute float f;uniform vec3 pusat;uniform float px;varying float k;${KON}
void main(){vec3 B=vec3(12.,2.6,12.),o=uLampu+uArah*6.;vec3 p=position*B+.55*vec3(sin(uT*(2.1+f*2.)+f*40.),.7*sin(uT*(3.1+f)+f*17.),cos(uT*(1.7+f*2.4)+f*29.));p=o+mod(p-o,B)-B*.5;vec4 a=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*a;gl_PointSize=clamp(px*(.022+.022*f)/max(.4,-a.z),1.5,11.);
k=kon(p)*(.55+.45*sin(uT*(45.+30.*f)))*2.2*smoothstep(.8,2.,-a.z);}`,fragmentShader:`varying float k;void main(){vec2 q=gl_PointCoord-.5;q.x=abs(q.x);float s=smoothstep(.20,.04,length(q-vec2(.17,.02)))+.8*smoothstep(.10,.03,length(q*vec2(1.5,.7)));gl_FragColor=vec4(vec3(1.,.90,.68)*k*s,1.);${HUJUNG}}`}))}
  for(const o of[this.hujan,this.serangga]){o.frustumCulled=false;o.renderOrder=7;S.add(o)}}
 set hidup(x){this.hujan.visible=this.serangga.visible=x}
 kemas(C,arah,v,tinggi){const u=this.u;u.px.value=tinggi;u.laju.value.copy(arah).multiplyScalar(v);u.pusat.value.copy(C.position).addScaledVector(arah,7.5)}}
