// Motion blur ringan: hanya piksel di tepi skrin, menjauhi titik hujung jalan. Alfa 0 menanda motor dan balan-balan supaya kekal tajam.
import * as T from 'three';import{ShaderPass}from'three/addons/postprocessing/ShaderPass.js';
export const buatKabur=()=>new ShaderPass(new T.ShaderMaterial({uniforms:{tDiffuse:{value:null},pusat:{value:new T.Vector2(.5,.5)},kuat:{value:0},nisbah:{value:1.6}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D tDiffuse;uniform vec2 pusat;uniform float kuat,nisbah;
void main(){vec4 a=texture2D(tDiffuse,v);vec2 d=v-pusat;float r=length(d*vec2(nisbah,1.)),k=smoothstep(.36,1.05,r)*kuat*step(.5,a.a);
if(k<.02){gl_FragColor=a;return;}
float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5;vec3 s=a.rgb;float n=1.;
for(int i=0;i<6;i++){vec4 c=texture2D(tDiffuse,v-d*k*.075*((float(i)+.5+j)/6.));float w=step(.6,c.a);s+=c.rgb*w;n+=w;}
gl_FragColor=vec4(s/n,a.a);}`}),'tDiffuse');
/** objek yang kekal tajam menulis alfa 0 (hanya semasa dilukis ke sasaran HDR) */
export function tajam(akar){akar.traverse(o=>{const m=o.material;if(!m||m.transparent||m.userData.tajam)return;m.userData.tajam=true;const f=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n#ifndef TONE_MAPPING\ngl_FragColor.a=0.;\n#endif')};m.customProgramCacheKey=()=>k+'|tajam'})}
/** bahan lut sinar tidak mengubah alfa, supaya penanda di bawahnya kekal */
export function kekalAlfa(akar){akar.traverse(o=>{const m=o.material;if(!m||!m.transparent||m.blending===T.NoBlending||m.blending===T.CustomBlending)return;const t=m.blending===T.AdditiveBlending;m.blending=T.CustomBlending;m.blendEquation=T.AddEquation;m.blendSrc=T.SrcAlphaFactor;m.blendDst=t?T.OneFactor:T.OneMinusSrcAlphaFactor;m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=T.OneFactor;m.blendEquationAlpha=T.AddEquation})}
