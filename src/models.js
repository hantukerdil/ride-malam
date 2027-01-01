// Ride Malam — model prosedur asal. +x depan, +y atas, +z kanan (motor). Hantu menghadap +z.
import * as T from 'three';
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const V=(x,y,z=0)=>new T.Vector3(x,y,z);
function grid(rows,cols,fn,wrap){const p=[],uv=[],ix=[];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){p.push(...fn(i/rows,j/cols));uv.push(j/cols,i/rows)}
 const w=cols+1;for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*w+j;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 if(wrap){const n=g.attributes.normal;for(let i=0;i<=rows;i++){const a=i*w,b=a+cols,v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}return g}
// keratan: [x, y, separuhLebar, separuhTinggi]
export function loft(sec,n=2.6,rows=40,cols=36){const c=new T.CatmullRomCurve3(sec.map(s=>V(s[0],s[1]))),d=new T.CatmullRomCurve3(sec.map(s=>V(s[2],s[3])));
 return grid(rows,cols,(u,v)=>{const end=Math.min(1,Math.sqrt(Math.max(0,1-Math.pow(Math.abs(u*2-1),16)))+.001),p=c.getPoint(u),r=d.getPoint(u),a=-v*Math.PI*2,C=Math.cos(a),S=Math.sin(a),e=2/n;
  return[p.x,p.y+Math.sign(S)*Math.abs(S)**e*Math.abs(r.y)*end,Math.sign(C)*Math.abs(C)**e*Math.abs(r.x)*end]},true)}
export function tube(pts,rad,rows=32,cols=14,sq=1){const c=new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V(...p))),f=c.computeFrenetFrames(rows),R=Array.isArray(rad)?rad:[rad,rad];
 return grid(rows,cols,(u,v)=>{const p=c.getPointAt(u),i=Math.round(u*rows),k=u*(R.length-1),a=Math.min(R.length-2,Math.floor(k)),q=k-a,s=q*q*(3-2*q),r=R[a]+(R[a+1]-R[a])*s,t=v*Math.PI*2;
  p.addScaledVector(f.normals[i],Math.cos(t)*r).addScaledVector(f.binormals[i],Math.sin(t)*r*sq);return[p.x,p.y,p.z]},true)}
const M=(c,r=.5,m=0,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,side:T.DoubleSide,...o});
export function kapcai(){const g=new T.Group(),paint=M(0x0b6f78,.28,.25,{clearcoat:1,clearcoatRoughness:.12}),cream=M(0xe9d9b0,.35,0,{clearcoat:1}),blk=M(0x0c0d10,.55),rub=M(0x08080a,.85),seatM=M(0x111114,.7),steel=M(0xaab0b8,.28,.95),eng=M(0x565b63,.45,.8),
 lampM=new T.MeshStandardMaterial({color:0xfff2d0,emissive:0xffe2a8,emissiveIntensity:6}),tailM=new T.MeshStandardMaterial({color:0x550000,emissive:0xff0a06,emissiveIntensity:1.5}),amb=new T.MeshStandardMaterial({color:0xa85200,emissive:0xff7a00,emissiveIntensity:.5});
 const add=(geo,mat,p,rot,par=g)=>{const m=new T.Mesh(geo,mat);if(p)m.position.set(...p);if(rot)m.rotation.set(...rot);m.castShadow=m.receiveShadow=true;par.add(m);return m};
 const rod=(a,b,r,mat,par=g)=>{const A=V(...a),B=V(...b),m=add(new T.CylinderGeometry(r,r,A.distanceTo(B),16),mat,null,null,par);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return m};
 const wheels=[];const wheel=(x,disc)=>{const w=new T.Group();w.position.set(x,.285,0);g.add(w);wheels.push(w);
  add(new T.TorusGeometry(.248,.037,18,72),rub,0,0,w);for(let i=0;i<60;i++)for(const s of[-1,1]){const b=add(new T.BoxGeometry(.016,.0035,.026),rub,0,0,w);const a=(i+(s>0?.5:0))/60*6.2832;b.position.set(Math.cos(a)*.2825,Math.sin(a)*.2825,s*.014);b.rotation.set(0,s*.5,a+1.57)}
  add(new T.TorusGeometry(.212,.012,10,64),steel,[0,0,.018],0,w);add(new T.TorusGeometry(.212,.012,10,64),steel,[0,0,-.018],0,w);add(new T.CylinderGeometry(.045,.045,.1,24),eng,0,[1.57,0,0],w);
  for(let i=0;i<32;i++){const a=i/32*6.283,s=i%2?1:-1,b=a+(i%4<2?.55:-.55);rod([Math.cos(b)*.042,Math.sin(b)*.042,s*.04],[Math.cos(a)*.21,Math.sin(a)*.21,s*.01],.0022,steel,w)}
  if(disc){add(new T.RingGeometry(.065,.11,48),steel,[0,0,.056],0,w)}};
 wheel(.62,1);wheel(-.62,0);
 // fork, fender
 for(const s of[-1,1]){rod([.62,.285,s*.075],[.53,.56,s*.075],.021,blk);rod([.53,.56,s*.075],[.42,.89,s*.07],.015,steel);rod([-.62,.285,s*.085],[-.06,.36,s*.07],.02,blk);
  rod([-.56,.31,s*.115],[-.42,.66,s*.11],.012,steel);const pts=[];for(let i=0;i<=110;i++){const t=i/110,a=t*6.283*8;pts.push(V(-.56+.13*t+Math.cos(a)*.022,.345+.29*t,s*.115+Math.sin(a)*.022))}add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),330,.005,6),cream)}
 add(new T.BoxGeometry(.05,.07,.03),eng,[.53,.33,.07]);
 const fender=(x,a0,a1,r,w,mat)=>add(grid(40,16,(u,v)=>{const a=a0+(a1-a0)*u,t=(v-.5)*2.5,tp=Math.sin(Math.min(1,Math.min(u,1-u)*7+.25)*1.57),R=r+Math.cos(t)*w*.7;return[x+Math.cos(a)*R,.285+Math.sin(a)*R,Math.sin(t)*w*tp]}),mat);
 fender(.62,.35,2.95,.275,.062,paint);fender(-.62,.9,3.3,.285,.06,blk);
 // leg shield khas kapcai
 const sh=(k,mat,u0=-1,u1=1,v0=0,v1=1)=>add(grid(40,40,(vv,uu)=>{const v=v0+(v1-v0)*vv,u=u0+(u1-u0)*uu,W=.105+.11*Math.sin(Math.min(1,v*1.25)*1.9)-.035*v*v;const x=.47-.06*v-.19*v*v-.13*Math.abs(u)**2.2*(.5+v*.7)+k;return[x,.9-.58*v-.05*(1-v)*u*u,u*W*(1+k)]}),mat);
 sh(0,paint);sh(-.012,blk);for(const s of[-1,1])sh(.004,cream,s*.62,s*.78,.16,.93);
 // lampu isyarat dalam leg shield
 for(const s of[-1,1]){const m=add(new T.SphereGeometry(.03,20,14),amb,[.437,.79,s*.118]);m.scale.set(.5,.65,1.25)}
 // kepala lampu + panel
 add(loft([[.25,1.0,.055,.035],[.32,1.0,.13,.055],[.41,.985,.125,.075],[.485,.965,.085,.062],[.5,.962,.07,.052]],2.5),paint);
 const lens=add(new T.SphereGeometry(.068,32,20),lampM,[.478,.963,0]);lens.scale.set(.5,.68,1.05);const ring=add(new T.TorusGeometry(.07,.006,10,40),steel,[.49,.963,0],[0,1.57,0]);ring.scale.set(1.05,.7,1);
 const dash=add(new T.CircleGeometry(.042,32),new T.MeshStandardMaterial({color:0x0a1a16,emissive:0x66ffd0,emissiveIntensity:.7}),[.262,1.038,0],[-1.1,0,0]);dash.rotation.set(0,-1.57,0);dash.rotateX(-.75);
 add(tube([[.3,1.0,-.1],[.31,1.02,-.2],[.27,1.03,-.36]],.011),steel);add(tube([[.3,1.0,.1],[.31,1.02,.2],[.27,1.03,.36]],.011),steel);
 const mirrors=[];for(const s of[-1,1]){rod([.285,1.026,s*.25],[.268,1.03,s*.37],.018,rub);rod([.33,1.02,s*.235],[.315,1.02,s*.39],.0055,steel);add(tube([[.3,1.03,s*.22],[.315,1.13,s*.25],[.3,1.215,s*.31]],.0055),steel);
  const c=add(new T.SphereGeometry(.06,28,18),blk,[.305,1.235,s*.325]);c.scale.set(.32,.72,1.1);const m=add(new T.CircleGeometry(.055,32),M(0x9db4c8,.05,1),[.283,1.235,s*.325],[0,-1.57,0]);m.scale.set(1.08,.7,1);mirrors.push(m)}
 // badan
 add(tube([[.38,.74],[.24,.63],[.08,.545],[-.1,.57],[-.2,.64]],[.06,.066,.062,.075,.08],36,20,1.05),blk);
 add(loft([[.07,.60,.045,.07],[-.04,.625,.088,.105],[-.25,.655,.118,.105],[-.48,.71,.112,.08],[-.7,.775,.08,.05],[-.86,.815,.045,.024]],2.7),paint);
 for(const s of[-1,1])add(tube([[-.02,.585,s*.088],[-.25,.645,s*.1185],[-.5,.715,s*.108],[-.78,.8,s*.06]],[.004,.016,.012,.002],36,10,.4),cream);
 add(loft([[.06,.72,.05,.02],[-.03,.745,.095,.04],[-.2,.755,.125,.045],[-.38,.775,.13,.048],[-.44,.805,.13,.052],[-.64,.84,.115,.045],[-.78,.865,.07,.022]],2.9),seatM);
 add(loft([[-.8,.80,.06,.03],[-.86,.80,.058,.032],[-.89,.80,.045,.022]],3.2,12),tailM);
 for(const s of[-1,1]){add(new T.SphereGeometry(.018,16,12),amb,[-.84,.745,s*.1]);rod([-.82,.77,0],[-.84,.745,s*.095],.007,blk);add(tube([[-.5,.77,s*.125],[-.72,.87,s*.13],[-.88,.915,s*.07],[-.895,.92,0]],.01),steel)}
 const pc=typeof document!='undefined'&&document.createElement('canvas');if(pc){pc.width=256;pc.height=160;const x=pc.getContext('2d');x.fillStyle='#050505';x.fillRect(0,0,256,160);x.fillStyle='#f4f4f0';x.font='bold 58px sans-serif';x.textAlign='center';x.fillText('MALAM',128,68);x.fillText('3',128,132);const t=new T.CanvasTexture(pc);t.colorSpace=T.SRGBColorSpace;add(new T.PlaneGeometry(.17,.106),new T.MeshStandardMaterial({map:t,roughness:.5,side:T.FrontSide}),[-.935,.635,0],[0,-1.57,0]).rotateX(-.25)}
 rod([-.86,.78,0],[-.925,.6,0],.012,blk);
 // enjin silinder mendatar
 add(new T.CylinderGeometry(.105,.105,.17,36),eng,[-.03,.335,0],[1.57,0,0]);add(new T.CylinderGeometry(.085,.085,.215,36),steel,[-.03,.335,0],[1.57,0,0]);add(new T.BoxGeometry(.2,.13,.15),eng,[-.13,.35,0]);
 for(let i=0;i<7;i++)add(new T.BoxGeometry(.009,.125,.15),eng,[.085+i*.018,.365,0]);add(new T.BoxGeometry(.05,.1,.11),eng,[.225,.37,0]);
 add(tube([[.2,.31,.02],[.19,.2,.06],[.02,.17,.12],[-.25,.215,.14]],.016),steel);add(tube([[-.24,.212,.145],[-.34,.24,.15],[-.7,.335,.15],[-.8,.36,.15]],[.016,.042,.046,.036],30,24),blk);add(tube([[-.4,.256,.153],[-.62,.314,.153]],[.05,.051],12,24),steel);
 add(loft([[-.1,.36,.008,.05],[-.35,.335,.01,.05],[-.68,.3,.01,.055]],3,20),blk,[0,0,-.1]);
 for(const s of[-1,1])rod([.05,.25,0],[.05,.25,s*.24],.016,rub);rod([-.1,.25,-.06],[-.2,.1,-.19],.01,steel);
 return{group:g,wheels,mirrors,lampM,tailM}}
export function rider(){const g=new T.Group(),jac=M(0x23262e,.8,0,{sheen:.6,sheenRoughness:.5,sheenColor:new T.Color(0x8090b0)}),jean=M(0x1b2740,.9),glove=M(0x0d0d0f,.7),shoe=M(0x15110e,.6),hel=M(0xe9d9b0,.25,0,{clearcoat:1}),strip=new T.MeshStandardMaterial({color:0xdfe8ee,emissive:0x93a7b5,emissiveIntensity:.28,roughness:.3}),vis=M(0x0a0f18,.06,.5,{clearcoat:1}),teal=M(0x0b6f78,.3,.2,{clearcoat:1}),bag=M(0x5a3b1e,.85),skin=M(0x8a5a3c,.6);
 const add=(geo,m,p,r)=>{const o=new T.Mesh(geo,m);if(p)o.position.set(...p);if(r)o.rotation.set(...r);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const torso=new T.Group();
 // torso: loft sepanjang y melalui grid
 const S=[[-.27,.84,.15,.115],[-.25,.95,.155,.115],[-.2,1.08,.15,.105],[-.13,1.22,.18,.115],[-.07,1.34,.2,.105],[-.03,1.42,.12,.08],[-.005,1.47,.06,.06]];
 const c=new T.CatmullRomCurve3(S.map(s=>V(s[0],s[1]))),d=new T.CatmullRomCurve3(S.map(s=>V(s[2],s[3])));
 const ring=(u,v,k=0)=>{const p=c.getPoint(u),r=d.getPoint(u),a=-v*6.2832,e=.85,C=Math.cos(a),Q=Math.sin(a),f=1+.012*Math.sin(u*40+Math.sin(a*2)*2);return[p.x+Math.sign(Q)*Math.abs(Q)**e*(r.y*f+k),p.y-Q*.03,Math.sign(C)*Math.abs(C)**e*(r.x*f+k)]};
 add(grid(60,40,(u,v)=>ring(u,v),true),jac);add(grid(4,40,(u,v)=>ring(.36+u*.045,v,.004),true),strip);
 for(const s of[-1,1]){add(tube([[-.24,.9,s*.08],[0,.89,s*.15],[.17,.845,s*.17],[.2,.76,s*.17]],[.095,.09,.07,.06],30,18),jean);add(tube([[.17,.85,s*.17],[.2,.77,s*.17],[.13,.58,s*.165],[.035,.38,s*.165]],[.06,.064,.06,.045],30,18),jean);
  add(loft([[-.07,.325,.035,.04],[.0,.335,.042,.055],[.08,.315,.044,.038],[.17,.3,.03,.022]],2.4,20,20),shoe,[0,-.01,s*.17]);
  add(tube([[-.06,1.35,s*.15],[-.045,1.3,s*.225],[.0,1.16,s*.29],[.04,1.1,s*.3]],[.07,.072,.055,.05],30,18),jac);add(tube([[.0,1.14,s*.295],[.05,1.09,s*.3],[.16,1.065,s*.305],[.25,1.045,s*.305]],[.05,.05,.043,.034],30,18),jac);
  add(tube([[.09,1.082,s*.302],[.115,1.076,s*.303]],[.05,.05],4,18),strip);
  const h=add(new T.SphereGeometry(.045,20,16),glove,[.275,1.045,s*.305]);h.scale.set(1.05,.85,1.15);for(let i=0;i<4;i++)add(tube([[.275,1.065,s*(.275+i*.02)],[.315,1.05,s*(.275+i*.02)],[.305,1.01,s*(.275+i*.02)]],.0105,8,8),glove)}
 // helmet
 const H=new T.Group();H.position.set(.05,1.575,0);H.rotation.z=-.06;add(tube([[-.03,1.4,0],[.02,1.5,0],[.05,1.56,0]],[.075,.062,.065],10,24),glove);g.add(H);const ha=(geo,m,p)=>{const o=new T.Mesh(geo,m);if(p)o.position.set(...p);o.castShadow=true;H.add(o);return o};
 const shell=(r,m,a0,a1,t0,t1)=>{const o=ha(grid(40,60,(u,v)=>{const t=t0+(t1-t0)*u,a=a0+(a1-a0)*v;return[Math.sin(t)*Math.cos(a)*r*1.12,Math.cos(t)*r*1.04,Math.sin(t)*Math.sin(a)*r*.96]}),m);return o};
 const face=(a,t)=>{const x=Math.abs(a)/1.12,y=(t-1.5)/.4;return 1-(x**3.2+Math.abs(y)**3.2)};
 const part=(R,mat,test)=>{const g0=grid(150,220,(u,v)=>{const t=.001+2.28*u,a=(v-.5)*6.2832,k=face(a,t),lip=mat===hel?.006*Math.exp(-((k)**2)/.02):0,rr=R+lip;return[Math.sin(t)*Math.cos(a)*rr*1.12,Math.cos(t)*rr*1.05,Math.sin(t)*Math.sin(a)*rr*.97]},true);const ix=g0.index.array,out=[];for(let i=0;i<ix.length;i+=3){let ok=true;for(let q=0;q<3;q++){const n=ix[i+q],v=(n%221)/220,u=Math.floor(n/221)/150;if(!test((v-.5)*6.2832,.001+2.28*u))ok=false}if(ok)out.push(ix[i],ix[i+1],ix[i+2])}g0.setIndex(out);return ha(g0,mat)};
 part(.136,hel,(a,t)=>face(a,t)<=.04);part(.1335,vis,(a,t)=>face(a,t)>-.35);part(.1375,teal,(a,t)=>Math.abs(Math.abs(a)-3.1416)<.34*Math.sin(t)**.3||Math.abs(a)<.2&&t<.95);part(.138,strip,(a,t)=>Math.abs(a)>2.3&&t>1.8&&t<1.9);
 // beg sandang
 const b=add(loft([[-.06,0,.1,.13],[-.01,0,.135,.185],[.05,0,.13,.18],[.085,0,.095,.13]],3.4,24,32),bag,[-.315,1.17,0],[0,0,-.38]);add(loft([[-.04,0,.08,.06],[0,0,.1,.08],[.03,0,.09,.07]],3.4,16,24),bag,[-.395,1.09,0],[0,0,-.38]);add(new T.BoxGeometry(.008,.018,.15),strip,[-.452,1.065,0],[0,0,-.38]);
 return{group:g,head:H}}
export function balanBalan({strands=2600,seed=7}={}){const g=new T.Group(),r=rng(seed),gs=(x,y,cx,cy,sx,sy)=>Math.exp(-((x-cx)**2)/(2*sx*sx)-((y-cy)**2)/(2*sy*sy));
 const geo=new T.SphereGeometry(1,260,220),p=geo.attributes.position,col=[];const sk=new T.Color(0xb7b29c),dk=new T.Color(0x1a0a0c),rd=new T.Color(0x5c0c0c),tmp=new T.Color();
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=T.MathUtils.smoothstep(z,-.1,.35),ax=Math.abs(x);let D=0;
  const sock=gs(ax,y,.31,.12,.135,.1),mouth=gs(x,y,0,-.47,.16,.17);
  D+=-.19*sock+.1*gs(ax,y,.27,.3,.17,.055)+.17*gs(x,y,0,.02,.055,.17)+.15*gs(x,y,0,-.12,.07,.06)+.05*gs(ax,y,.1,-.15,.045,.04)+.085*gs(ax,y,.47,-.1,.13,.08)-.1*gs(ax,y,.42,-.4,.12,.16)+.09*gs(x,y,0,-.8,.17,.08)-.42*Math.min(1,mouth*1.5)**2.2+.05*gs(x,y,0,-.24,.17,.035)+.045*gs(x,y,0,-.69,.14,.035);
  D*=f;
  let X=x*.74*(1-.3*Math.max(0,-y)**1.6),Y=y*(1+.16*T.MathUtils.smoothstep(-y,0,.5)),Zz=z*.86+.05*f*T.MathUtils.smoothstep(-y,.1,.6);p.setXYZ(i,X+x*D*.25,Y,Zz+D);
  tmp.copy(sk).lerp(dk,Math.min(1,1.15*gs(ax,y,.31,.13,.17,.14))*f).lerp(dk,Math.min(1,Math.max(0,mouth*2.4-.75))*f).lerp(rd,.55*Math.min(1,Math.max(0,gs(x,y,0,-.47,.23,.24)*1.3-.45))*f).lerp(rd,.85*T.MathUtils.smoothstep(-y,.84,1));
  const scalp=Math.max(T.MathUtils.smoothstep(y+.12*Math.abs(x),.6,.72),T.MathUtils.smoothstep(ax,.84,.97),1-T.MathUtils.smoothstep(z,-.1,.2));tmp.lerp(new T.Color(0x060508),y>-.75?scalp:0);const vein=Math.abs(Math.sin(x*9+Math.sin(y*11)*1.3+y*5));if(vein<.05)tmp.lerp(rd,.3*f*(ax>.3?1:.3));col.push(tmp.r,tmp.g,tmp.b)}
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();const head=new T.Group();g.add(head);
 head.add(new T.Mesh(geo,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.48,clearcoat:.35,clearcoatRoughness:.5})));
 const eyeM=new T.MeshStandardMaterial({color:0xc9b48a,emissive:0xff8040,emissiveIntensity:.14,roughness:.1}),pu=new T.MeshBasicMaterial({color:0x140000}),ir=new T.MeshStandardMaterial({color:0xff2000,emissive:0xff1400,emissiveIntensity:6});
 for(const s of[-1,1]){const e=new T.Group();e.position.set(s*.232,.09,.655);e.rotation.y=s*.1;head.add(e);const b=new T.Mesh(new T.SphereGeometry(.085,32,24),eyeM);e.add(b);const i=new T.Mesh(new T.SphereGeometry(.034,20,16),ir);i.position.z=.064;e.add(i);const q=new T.Mesh(new T.SphereGeometry(.018,16,12),pu);q.position.z=.099;e.add(q)}
 const tooth=new T.MeshStandardMaterial({color:0xd9cfa6,roughness:.3});for(let i=0;i<9;i++)for(const up of[1,-1]){const u=(i-4)/4,fang=up>0&&Math.abs(i-4)==2,L=fang?.2:.075+.02*r(),m=new T.Mesh(new T.ConeGeometry(fang?.032:.028,L,10),tooth);const ex=Math.sqrt(Math.max(0,1-u*u*.8));m.position.set(u*.155,-.5+up*(.05+.16*ex)-up*L*.3,.735-.07*u*u+(up<0?.0:.03));m.rotation.x=up>0?Math.PI:0;head.add(m)}
 // rambut panjang
 const hm=new T.MeshPhysicalMaterial({color:0x07060a,roughness:.38,sheen:.4,sheenColor:new T.Color(0x553040),side:T.DoubleSide}),P=[],N=[],I=[];let o=0;const wind=(y,s)=>V(Math.sin(y*1.7+s)*.16,0,Math.cos(y*1.3+s*1.7)*.12);
 for(let k=0;k<strands;k++){let th,ph,d;do{th=Math.acos(1-r()*1.3);ph=r()*6.2832;d=V(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph))}while(d.z>.25&&d.y<.66||d.z>.72);
  const side=d.x>=0?1:-1,lock=Math.floor(ph*5)+Math.floor(th*4)*31,len=2.6+1.9*((Math.sin(lock*12.9)*43758.5)%1+1)%1+r()*.5,pts=[];let q=V(d.x*.75,d.y*1.01,d.z*.87),v=V(d.x*.7+side*.45*(d.z>-.1?1:.2),d.y*.45+.1,d.z*.5-.25).normalize();
  const sg=20,h=len/sg;for(let j=0;j<=sg;j++){pts.push(q.clone());v.y-=.4*(1-.35*j/sg);v.x+=Math.sin(j*.62+lock)*.17+.15*(j/sg)+side*.03+(r()-.5)*.16;v.z+=Math.cos(j*.55+lock*2)*.12-.03+(r()-.5)*.14;v.normalize();q.addScaledVector(v,h);
   const e=V(q.x/.8,q.y/1.08,q.z/.92),l=e.length();if(l<1&&q.y>-1){e.multiplyScalar(1/l);q.set(e.x*.8,e.y*1.08,e.z*.92)}if(k%11&&q.z>.2&&Math.abs(q.x)<.5&&q.y<.72&&q.y>-1.2){q.x+=(side*.52-q.x)*.45}}
  const c=new T.CatmullRomCurve3(pts),w0=.008+r()*.008;const A=V(r()-.5,0,r()-.5).normalize(),n=26;for(let j=0;j<=n;j++){const u=j/n,c0=c.getPoint(u),t=c.getTangent(u),B=V().crossVectors(t,A).normalize(),C=V().crossVectors(t,B),w=w0*(1-u**3*.92);for(let m=0;m<3;m++){const a=m*2.0944,nn=B.clone().multiplyScalar(Math.cos(a)).addScaledVector(C,Math.sin(a));P.push(c0.x+nn.x*w,c0.y+nn.y*w,c0.z+nn.z*w);N.push(nn.x,nn.y,nn.z)}if(j<n)for(let m=0;m<3;m++){const a=o+j*3+m,b=o+j*3+(m+1)%3;I.push(a,a+3,b,b,a+3,b+3)}}o+=(n+1)*3}
 const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(P,3));hg.setAttribute('normal',new T.Float32BufferAttribute(N,3));hg.setIndex(I);head.add(new T.Mesh(hg,hm));
 // organ bercahaya
 const org=(c,e,k)=>{const m=new T.MeshPhysicalMaterial({color:c,emissive:e,emissiveIntensity:k,roughness:.22,clearcoat:1,clearcoatRoughness:.15});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <emissivemap_fragment>',`float nv=abs(dot(normalize(vNormal),normalize(vViewPosition)));float vn=abs(sin(vO.x*13.+sin(vO.y*9.)*2.+vO.z*7.));totalEmissiveRadiance*=(.12+1.15*pow(nv,2.2))*(.45+.55*smoothstep(.0,.35,vn));`)};return m};
 const flesh=org(0x5e0f12,0xff1206,.75),hot=org(0x8a1408,0xff2a06,2.6),gut=org(0x7a2420,0xff1a08,.75),lung=org(0x64121a,0xff1008,.7),O=new T.Group();g.add(O);const a=(geo,m)=>{const x=new T.Mesh(geo,m);O.add(x);return x};
 a(tube([[0,-.95,.08],[0,-1.2,.06],[.02,-1.5,.03]],[.3,.19,.1],24,24),flesh);for(let i=0;i<13;i++){const t=a(new T.TorusGeometry(.1-.001*i,.026,10,28),gut);t.position.set(.01*Math.sin(i),-1.16-i*.058,.07-i*.003);t.rotation.x=1.57}
 const blob=(s,f,m)=>{const q=new T.SphereGeometry(1,64,48),w=q.attributes.position;for(let i=0;i<w.count;i++){const v=f(V().fromBufferAttribute(w,i));w.setXYZ(i,v.x*s[0],v.y*s[1],v.z*s[2])}q.computeVertexNormals();return a(q,m)};
 for(const s of[-1,1]){const l=blob([.3,.58,.24],v=>{const k=1-.38*Math.max(0,v.y),n=1+.035*Math.sin(v.x*9+v.y*6)*Math.sin(v.y*11+v.z*8)-.13*Math.exp(-((v.y+.15*s+v.x*.35)**2)/.006);return V(v.x*k*n,v.y,v.z*k*n)},lung);l.position.set(s*.37,-2.17,-.02);l.rotation.z=s*.13;a(tube([[0,-1.85,.05],[s*.14,-1.93,.04],[s*.27,-2.05,.02]],[.07,.055,.03],12,12),gut)}
 const heart=blob([.2,.27,.18],v=>V(v.x*(1+.25*v.y)+.12*v.y,v.y+.16*Math.abs(v.x)*(v.y>0?1:0),v.z),hot);heart.position.set(.03,-2.27,.24);a(tube([[.03,-2.06,.24],[-.02,-1.9,.24],[-.1,-1.94,.18],[-.13,-2.2,.1]],[.05,.055,.05,.03]),hot);
 const liver=blob([.42,.2,.22],v=>V(v.x,v.y*(1-.5*v.x)+.12*v.x,v.z),flesh);liver.position.set(-.12,-2.86,.06);const st=blob([.2,.27,.18],v=>V(v.x+.3*v.y*v.y,v.y,v.z),gut);st.position.set(.26,-2.98,.1);
 const ip=[];const rows=7;for(let w=0;w<rows;w++)for(let i=0;i<7;i++){const s=w%2?-1:1,t=-1+i/3,W=.36-.022*w;ip.push(V(s*t*W,-3.2-w*.19-.1*(i/6)+.035*Math.sin(i*2.1+w),.1+.17*Math.cos(t*1.5)*(w%3==1?.5:1)+.05*Math.sin(w*2.3)))}
 ip.push(V(.12,-4.72,.1),V(-.06,-4.98,.05),V(.08,-5.35,0),V(.02,-5.7,-.05));a(tube(ip,[.098,.096,.094,.096,.092,.09,.09,.085,.05,.006],900,14),gut);
 const vm=org(0x50080c,0xff1206,.9);for(let i=0;i<26;i++){const t=r()*6.28,R=.12+r()*.36,y=-1.1-r()*2.2,L=.9+r()*1.9,s=r()*6;a(tube([[Math.cos(t)*R*.4,y,Math.sin(t)*R*.4],[Math.cos(t)*R,y-L*.35,Math.sin(t)*R],[Math.cos(t)*R+Math.sin(s)*.16,y-L*.7,Math.sin(t)*R],[Math.cos(t)*R+Math.sin(s+1)*.2,y-L,Math.sin(t)*R]],[.022,.016,.012,.004],26,7),vm)}
 return{group:g,head,organs:O,heart,hot}}
