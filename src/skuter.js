// Skuter adventure dan penunggang: rekaan asal, tanpa jenama. +x depan, +y atas, +z kanan. Unit meter.
import * as T from 'three';import{TEX,perinci}from'./bahan.js';
const V=(x,y,z=0)=>new T.Vector3(x,y,z),PI=Math.PI;
class Binaan{ // kumpul geometri ikut bahan -> sedikit draw call
 constructor(){this.m=new Map()}
 add(mat,geo,mx){let g=geo.index?geo.toNonIndexed():geo;if(mx)g.applyMatrix4(mx);if(!g.attributes.normal)g.computeVertexNormals();if(!this.m.has(mat))this.m.set(mat,[]);this.m.get(mat).push(g);return g}
 siap(par){for(const[mat,l]of this.m){const n=l.reduce((a,g)=>a+g.attributes.position.count,0),p=new Float32Array(n*3),q=new Float32Array(n*3);let o=0;for(const g of l){p.set(g.attributes.position.array,o);q.set(g.attributes.normal.array,o);o+=g.attributes.position.count*3}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(q,3));par.add(new T.Mesh(G,mat))}return par}}
const tri=(l)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.flat(),3));g.computeVertexNormals();return g};
// keratan [x,[[y,z]...]] separuh kanan dari atas-tengah ke bawah-tengah; muka rata bersegi
function hull(sec,cap=3){const R=sec.map(([x,p])=>{const r=p.map(([y,z])=>[x,y,z]),l=p.slice(1,-1).reverse().map(([y,z])=>[x,y,-z]);return[...r,...l]}),t=[],n=R[0].length;
 for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const a=R[i][j],b=R[i][(j+1)%n],c=R[i+1][j],d=R[i+1][(j+1)%n];t.push(a,b,c,b,d,c)}
 {const mid=(a,b)=>{const q=[0,0,0];for(const r of[a,b])for(const v of r)for(let k=0;k<3;k++)q[k]+=v[k]/(2*n);return q};for(let i=0;i<t.length;i+=3){const s=Math.floor(i/(6*n)),c=mid(R[s],R[s+1]),[a,b,d]=[t[i],t[i+1],t[i+2]],N=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(V(d[0]-a[0],d[1]-a[1],d[2]-a[2]));if(N.y*((a[1]+b[1]+d[1])/3-c[1])+N.z*((a[2]+b[2]+d[2])/3-c[2])<0)[t[i+1],t[i+2]]=[d,b]}}
 const c=(r,dir)=>{for(let j=1;j<n-1;j++){const[a,b,d]=[r[0],r[j],r[j+1]],nx=(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]);nx*dir>=0?t.push(a,b,d):t.push(a,d,b)}};const inc=sec[0][0]<sec.at(-1)[0];if(cap&1)c(R[0],inc?-1:1);if(cap&2)c(R.at(-1),inc?1:-1);return tri(t)}
// panel rata 3D dua belah (z dicermin), dua muka
const panel=(pts,both=true)=>{const t=[];const f=p=>{for(let i=1;i<p.length-1;i++){t.push(p[0],p[i],p[i+1]);t.push(p[0],p[i+1],p[i])}};f(pts);if(both)f(pts.map(([x,y,z])=>[x,y,-z]));return tri(t)};
function grid(r,c,fn){const p=[],ix=[];for(let i=0;i<=r;i++)for(let j=0;j<=c;j++)p.push(...fn(i/r,j/c));const w=c+1;for(let i=0;i<r;i++)for(let j=0;j<c;j++){const a=i*w+j;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
 const n=g.attributes.normal;for(let i=0;i<=r;i++){const a=i*w,b=a+c,d=V(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2]);if(d.lengthSq()<1e-9){const v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}return g}
function loft(sec,n=2.6,r=18,c=18){const A=new T.CatmullRomCurve3(sec.map(s=>V(s[0],s[1]))),B=new T.CatmullRomCurve3(sec.map(s=>V(s[2],s[3])));return grid(r,c,(u,v)=>{const e=Math.sqrt(Math.max(0,1-Math.abs(u*2-1)**12))+.001,p=A.getPoint(u),q=B.getPoint(u),a=-v*PI*2,C=Math.cos(a),S=Math.sin(a),k=2/n;return[p.x,p.y+Math.sign(S)*Math.abs(S)**k*Math.abs(q.y)*e,Math.sign(C)*Math.abs(C)**k*Math.abs(q.x)*e]})}
function tube(pts,rad,r=16,c=10){const k=new T.CatmullRomCurve3(pts.map(p=>V(...p))),f=k.computeFrenetFrames(r),R=Array.isArray(rad)?rad:[rad,rad];return grid(r,c,(u,v)=>{const i=Math.round(u*r),p=k.getPointAt(u),q=u*(R.length-1),a=Math.min(R.length-2,Math.floor(q)),s=q-a,w=R[a]+(R[a+1]-R[a])*s*s*(3-2*s),t=-v*PI*2;p.addScaledVector(f.normals[i],Math.cos(t)*w).addScaledVector(f.binormals[i],Math.sin(t)*w);return[p.x,p.y,p.z]})}
function rod(a,b,r,r2=r,n=10){const A=V(...a),B=V(...b),g=new T.CylinderGeometry(r2,r,A.distanceTo(B),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize()));const m=A.add(B).multiplyScalar(.5);g.translate(m.x,m.y,m.z);return g}
const box=(x,y,z,p,r=[0,0,0])=>{const g=new T.BoxGeometry(x,y,z);g.applyMatrix4(new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),V(1,1,1)));return g};
const M=(color,roughness,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o});
// bahan sebenar: cat berkilat dengan calar halus, plastik bertekstur, getah, kulit, kain
const Cat=(c,r,m=.05)=>perinci(M(c,r,m),TEX.cat,2.4,2.2,1.1),Plastik=(c,r)=>perinci(M(c,r),TEX.kulit,5,5,.4),Kulit=(c,r)=>perinci(M(c,r),TEX.kulit,3.6,6,.6),Kain=(c,r)=>perinci(M(c,r),TEX.kain,3.4,3.4,.5);
export function skuter(){
 const g=new T.Group(),putih=Cat(0xd4d8dc,.24,.08),hitam=Cat(0x0b0c0f,.2,.1),matt=Plastik(0x191b1f,.6),getah=Plastik(0x0d0d0e,.82),perak=Cat(0xc2c7cc,.32,.75),kusyen=Kulit(0x131416,.62),rimM=M(0x101114,.4,.6),oren=M(0xff5a12,.45,0,{emissive:0xff4a08,emissiveIntensity:.12}),
 merah=M(0x3a0000,.35,0,{emissive:0xff0000,emissiveIntensity:1.25}),rumah=M(0x120203,.15,.2),kaca=M(0x9fb6c8,.08,0,{transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false}),cermin=M(0x8fa4b8,.06,1,{emissive:0x24344a,emissiveIntensity:.5}),skrin=M(0x04080c,.2,0,{emissive:0x2f8fb8,emissiveIntensity:.55}),lampu=M(0xffffff,.2,0,{emissive:0xffe8c0,emissiveIntensity:5}),ambar=M(0x6a3000,.35,0,{emissive:0xff7a00,emissiveIntensity:.25});
 const b=new Binaan(),A=(m,...q)=>q.forEach(x=>b.add(m,x));
 // ekor putih bersegi
 A(putih,hull([[.13,[[.64,0],[.64,.06],[.60,.105],[.54,.11],[.50,0]]],[-.10,[[.70,0],[.70,.10],[.655,.17],[.55,.165],[.50,0]]],[-.34,[[.77,0],[.775,.125],[.73,.205],[.62,.185],[.56,0]]],[-.58,[[.865,0],[.872,.115],[.82,.2],[.70,.16],[.66,0]]],[-.77,[[.91,0],[.915,.095],[.872,.168],[.79,.135],[.77,0]]],[-.845,[[.925,0],[.925,.075],[.895,.13],[.83,.10],[.82,0]]]]));
 A(hitam,panel([[-.845,.915,0],[-.848,.915,.075],[-.846,.89,.128],[-.846,.832,.10],[-.846,.822,0]]));
 A(oren,panel([[-.50,.775,.2035],[-.545,.79,.2045],[-.555,.755,.196],[-.51,.735,.198]]));A(hitam,panel([[-.57,.795,.204],[-.70,.845,.191],[-.72,.805,.166],[-.585,.745,.187]]),panel([[.02,.645,.151],[-.30,.735,.207],[-.31,.715,.208],[.02,.628,.153]]));
 // spoiler + pemegang
 A(hitam,hull([[-.60,[[.915,0],[.915,.10],[.905,.13],[.895,.10],[.895,0]]],[-.80,[[.958,0],[.958,.11],[.948,.14],[.935,.11],[.935,0]]],[-.90,[[.968,0],[.968,.075],[.96,.10],[.95,.075],[.95,0]]]]));
 // lampu belakang rekaan sendiri: sayap berlapis + jalur tengah
 const L=(pts)=>panel(pts);A(rumah,L([[-.862,.905,.018],[-.862,.918,.07],[-.80,.905,.172],[-.795,.872,.178],[-.85,.815,.095],[-.864,.825,.02]]));
 A(merah,L([[-.868,.903,.03],[-.866,.909,.075],[-.806,.897,.170],[-.802,.884,.174],[-.866,.890,.072],[-.868,.889,.03]]),L([[-.867,.873,.078],[-.812,.869,.166],[-.818,.853,.150],[-.866,.853,.078]]),L([[-.867,.840,.078],[-.833,.838,.131],[-.846,.825,.107],[-.866,.824,.078]]),box(.008,.009,.06,[-.867,.896,0]));
 // bawah ekor, sepatbor, pemantul (tiada nombor plat)
 A(matt,hull([[-.28,[[.62,0],[.62,.13],[.56,.15],[.46,.12],[.44,0]]],[-.56,[[.72,0],[.72,.15],[.66,.15],[.56,.11],[.54,0]]],[-.84,[[.825,0],[.825,.09],[.79,.085],[.745,.05],[.74,0]]]]),hull([[-.78,[[.79,0],[.79,.05],[.77,.06],[.74,.045],[.735,0]]],[-.93,[[.735,0],[.735,.045],[.715,.055],[.695,.04],[.69,0]]],[-1.0,[[.64,0],[.64,.06],[.625,.07],[.60,.06],[.595,0]]],[-1.03,[[.56,0],[.56,.045],[.55,.05],[.54,.045],[.535,0]]]]));
 A(M(0x3a0303,1,0,{emissive:0xff0804,emissiveIntensity:.22}),box(.01,.016,.05,[-.995,.665,0],[0,0,-.55]));
 for(const s of[-1,1]){A(matt,rod([-.93,.72,s*.04],[-.94,.735,s*.13],.009));A(ambar,box(.03,.024,.07,[-.945,.738,s*.165],[0,s*.12,s*.08]))}
 // tempat duduk bertingkat
 A(kusyen,loft([[.13,.645,.045,.02],[.06,.70,.085,.05],[-.06,.735,.13,.055],[-.2,.755,.15,.052],[-.31,.775,.14,.05],[-.37,.80,.12,.04]],3),loft([[-.31,.83,.10,.035],[-.37,.865,.13,.055],[-.5,.895,.135,.045],[-.66,.925,.115,.035],[-.78,.945,.08,.018]],3));
 // badan tengah hitam, lantai, perut
 A(hitam,hull([[-.34,[[.60,0],[.60,.15],[.53,.185],[.44,.17],[.40,0]]],[-.08,[[.60,0],[.60,.14],[.48,.19],[.38,.17],[.33,0]]],[.16,[[.56,0],[.56,.10],[.46,.16],[.36,.17],[.30,0]]],[.38,[[.66,0],[.66,.14],[.52,.20],[.40,.185],[.32,0]]],[.50,[[.70,0],[.70,.13],[.58,.17],[.46,.14],[.42,0]]]]));
 A(matt,hull([[-.16,[[.375,0],[.375,.24],[.355,.25],[.335,.235],[.335,0]]],[.28,[[.365,0],[.365,.255],[.345,.265],[.325,.25],[.325,0]]],[.40,[[.44,0],[.44,.22],[.42,.235],[.39,.22],[.37,0]]]]));
 A(putih,hull([[-.06,[[.335,0],[.335,.17],[.30,.20],[.24,.13],[.22,0]]],[.24,[[.33,0],[.33,.20],[.29,.225],[.225,.14],[.20,0]]],[.43,[[.42,0],[.42,.19],[.37,.205],[.28,.13],[.26,0]]]]));
 // fairing depan
 A(putih,hull([[.17,[[.91,0],[.91,.06],[.84,.155],[.66,.175],[.60,0]]],[.32,[[1.0,0],[.99,.08],[.90,.215],[.67,.21],[.58,0]]],[.48,[[.99,0],[.97,.085],[.865,.205],[.69,.175],[.63,0]]],[.63,[[.89,0],[.88,.07],[.805,.155],[.73,.115],[.70,0]]],[.74,[[.80,0],[.80,.03],[.78,.07],[.755,.05],[.75,0]]]]));
 A(matt,hull([[.10,[[.84,0],[.84,.05],[.78,.10],[.62,.11],[.58,0]]],[.20,[[.94,0],[.94,.07],[.86,.13],[.62,.15],[.56,0]]]]),hull([[.28,[[1.06,0],[1.06,.05],[1.02,.09],[.98,.07],[.97,0]]],[.52,[[1.04,0],[1.04,.07],[1.0,.10],[.95,.08],[.94,0]]]]));
 A(hitam,panel([[.52,.865,.199],[.65,.805,.148],[.735,.785,.072],[.72,.768,.066],[.62,.752,.13],[.50,.80,.197]]));A(lampu,panel([[.645,.800,.153],[.738,.787,.076],[.732,.777,.074],[.64,.785,.152]]),panel([[.655,.776,.136],[.715,.771,.082],[.70,.761,.08],[.645,.762,.13]]));A(oren,panel([[.36,.70,.2105],[.42,.715,.201],[.45,.685,.19],[.39,.668,.198]]));
 // kaca depan
 A(kaca,grid(10,12,(u,v)=>{const a=(v-.5)*2,w=.155-.02*u+.02*Math.sin(u*PI);return[.50+.17*(1-u)-.05*a*a,.93+.40*u-.03*a*a*u,a*w]}));A(matt,tube([[.45,1.327,-.10],[.497,1.332,0],[.45,1.327,.10]],.0035,8,6));for(const s of[-1,1])A(matt,rod([.44,1.0,s*.07],[.56,1.12,s*.07],.008));
 // bar pelindung
 for(const s of[-1,1])A(perak,tube([[.70,.70,0],[.68,.705,s*.14],[.55,.70,s*.265],[.46,.58,s*.275],[.44,.45,s*.27],[.34,.335,s*.275],[.10,.325,s*.27],[-.02,.345,s*.2]],.0125,34,8));
 // enjin/CVT kiri, kotak udara, kaki tengah
 const kiri=(m,x0,x1,sec)=>{const q=hull([[x0,sec],[(x0+x1)/2,sec.map(([y,z])=>[y+.01,z*1.12])],[x1,sec]]);q.translate(0,0,-.165);A(m,q)};
 kiri(matt,-.80,-.18,[[.40,0],[.40,.035],[.345,.06],[.24,.055],[.20,0]]);kiri(matt,-.66,-.24,[[.525,0],[.525,.03],[.48,.055],[.425,.045],[.41,0]]);A(matt,hull([[-.36,[[.42,0],[.42,.09],[.33,.12],[.25,.09],[.22,0]]],[-.05,[[.42,0],[.42,.09],[.33,.12],[.25,.09],[.22,0]]]]));
 A(perak,rod([-.40,.30,-.235],[-.40,.30,-.225],.045,.045,18));A(matt,tube([[-.22,.23,-.2],[-.30,.16,-.25],[-.36,.20,-.285]],.011,8,6));
 // suspensi belakang
 for(const s of[-1,1]){A(perak,rod([-.655,.52,s*.135],[-.64,.66,s*.13],.029,.029,14));A(hitam,rod([-.64,.655,s*.13],[-.635,.70,s*.13],.034,.03,12),rod([-.70,.29,s*.14],[-.66,.50,s*.135],.012));A(oren,rod([-.697,.315,s*.14],[-.694,.33,s*.14],.03,.03,12));
  const h=[];for(let i=0;i<=72;i++){const t=i/72,a=t*PI*12;h.push([-.694+.038*t+Math.cos(a)*.026,.33+.185*t,s*.1385+Math.sin(a)*.026])}A(hitam,tube(h,.0055,110,5))}
 // ekzos kanan
 {const q=new Binaan(),m=new T.Matrix4().compose(V(-.44,.355,.235),new T.Quaternion().setFromEuler(new T.Euler(.10,.06,-.50)),V(1,1,1)),x=(mt,ge)=>b.add(mt,ge,m),s=(h,w,d=0)=>[[h+d,0],[h+d,w*.55],[h*.35+d,w],[-h*.5+d,w],[-h+d,w*.5],[-h+d,0]];
  x(perak,hull([[-.43,s(.088,.052)],[-.40,s(.096,.058)],[-.05,s(.078,.05)]],2));x(matt,hull([[-.05,s(.082,.053)],[.04,s(.055,.04)],[.12,s(.03,.025)]]));
  const ring=(x0,x1,h,w)=>{const a=s(h,w),B=s(h*.62,w*.58),t=[],f=p=>[...p.map(([y,z])=>[y,z]),...p.slice(1,-1).reverse().map(([y,z])=>[y,-z])],P=f(a),Q=f(B),n=P.length;for(let i=0;i<n;i++){const j=(i+1)%n,e=(r,k,x)=>[x,r[k][0],r[k][1]];t.push(e(P,i,x0),e(P,j,x0),e(Q,i,x1),e(P,j,x0),e(Q,j,x1),e(Q,i,x1))}for(let i=0,m=t.length;i<m;i+=3)t.push(t[i],t[i+2],t[i+1]);return tri(t)};
  x(perak,ring(-.43,-.452,.088,.052));x(hitam,ring(-.452,-.40,.0546,.030));const hole=hull([[-.405,s(.036,.02)],[-.40,s(.036,.02)]]);x(M(0x020202,1),hole);
  for(let i=0;i<3;i++)x(hitam,box(.012,.07,.003,[-.33+i*.035,.02,.0575],[0,0,.5]))}
 A(perak,tube([[-.02,.27,.10],[-.15,.20,.17],[-.34,.28,.215]],.019,14,10));b.siap(g);
 // roda
 const rodaM=(R,w,disc)=>{const k=new Binaan(),ri=R-.075;k.add(getah,grid(44,16,(u,v)=>{const a=u*PI*2,t=v*PI*2,rr=R-.045+Math.sin(t)*.045,z=Math.cos(t)*w*(.9+.1*Math.abs(Math.cos(t)));return[Math.cos(a)*rr,Math.sin(a)*rr,z]}));
  const n=32;for(let i=0;i<n;i++){const a=i/n*PI*2,d=PI/n;for(const s of[-1,1]){const q=new T.Matrix4().makeRotationZ(a+(s>0?d:0)).multiply(new T.Matrix4().makeTranslation(R-.002,0,s*w*.27)).multiply(new T.Matrix4().makeRotationX(s*.42));k.add(getah,new T.BoxGeometry(.010,.040,w*.50),q);const e=new T.Matrix4().makeRotationZ(a+(s>0?0:d)).multiply(new T.Matrix4().makeTranslation(R-.014,0,s*w*.74)).multiply(new T.Matrix4().makeRotationY(-s*.7));k.add(getah,new T.BoxGeometry(.011,.034,w*.36),e)}}
  for(const s of[-1,1])k.add(rimM,new T.TorusGeometry(ri,.011,8,44).translate(0,0,s*w*.62));k.add(rimM,new T.CylinderGeometry(ri-.006,ri-.006,w*1.2,44,1,true).rotateX(PI/2));rimM.side=T.DoubleSide;k.add(rimM,new T.CylinderGeometry(.042,.042,.13,18).rotateX(PI/2));
  for(let i=0;i<32;i++){const a=i/32*PI*2,s=i%2?1:-1,e=a+(i%4<2?.6:-.6);k.add(perak,rod([Math.cos(e)*.04,Math.sin(e)*.04,s*.05],[Math.cos(a)*ri,Math.sin(a)*ri,s*.012],.0022,.0022,4))}
  for(const s of disc)k.add(perak,new T.RingGeometry(.075,.125,36).translate(0,0,s*.066)),k.add(perak,new T.RingGeometry(.075,.125,36).rotateY(PI).translate(0,0,s*.066));return k.siap(new T.Group())};
 const rb=rodaM(.28,.078,[1]);rb.position.set(-.72,.28,0);g.add(rb);
 // bahagian stereng: fork, roda depan, hendal, cermin
 const st=new T.Group();st.position.set(.50,.80,0);g.add(st);const c=new Binaan(),B=(m,...q)=>q.forEach(x=>c.add(m,x)),o=(x,y,z)=>[x-.50,y-.80,z];
 const rd=rodaM(.28,.062,[1,-1]);rd.position.set(...o(.74,.28,0));st.add(rd);
 for(const s of[-1,1]){B(perak,rod(o(.735,.30,s*.095),o(.64,.55,s*.095),.019));B(matt,rod(o(.64,.55,s*.095),o(.54,.80,s*.09),.025),rod(o(.745,.28,s*.06),o(.735,.33,s*.10),.024),box(.05,.085,.03,o(.665,.33,s*.088),[0,0,.3]))}
 B(putih,hull([[.52,[[.52,0],[.52,.075],[.48,.10],[.40,.095],[.44,0]]],[.64,[[.60,0],[.595,.07],[.54,.095],[.42,.095],[.55,0]]],[.80,[[.60,0],[.595,.055],[.56,.075],[.50,.07],[.565,0]]],[.94,[[.52,0],[.515,.03],[.50,.04],[.48,.035],[.495,0]]]]).translate(-.5,-.8,0));
 B(matt,tube([o(.34,1.07,-.06),o(.30,1.085,-.14),o(.20,1.09,-.25),o(.15,1.085,-.42)],.0125,16,8),tube([o(.34,1.07,.06),o(.30,1.085,.14),o(.20,1.09,.25),o(.15,1.085,.42)],.0125,16,8),rod(o(.34,1.07,-.07),o(.34,1.07,.07),.0125),rod(o(.42,.95,0),o(.34,1.07,0),.03));
 B(hitam,box(.022,.098,.185,o(.395,1.135,0),[0,0,.42]));B(skrin,box(.004,.078,.160,o(.3835,1.131,0),[0,0,.42]));
 for(const s of[-1,1]){B(getah,rod(o(.185,1.088,s*.29),o(.15,1.085,s*.425),.0185,.0185,12));B(matt,box(.05,.05,.05,o(.215,1.095,s*.245)),rod(o(.235,1.085,s*.25),o(.205,1.075,s*.40),.005),panel([o(.29,1.13,s*.21),o(.26,1.145,s*.33),o(.20,1.115,s*.455),o(.20,1.06,s*.455),o(.25,1.045,s*.33),o(.28,1.06,s*.22)],false),panel([o(.20,1.115,s*.455),o(.15,1.10,s*.45),o(.15,1.07,s*.45),o(.20,1.06,s*.455)],false));
  B(matt,rod(o(.225,1.11,s*.235),o(.22,1.285,s*.39),.0075));
  const sh=[[-.085,.012],[-.06,.046],[.055,.05],[.088,.022],[.05,-.036],[-.035,-.04]],P=(k,x)=>sh.map(([z,y])=>o(x,1.315+y*k,s*(.455+z*k)));B(hitam,panel(P(1.12,.215),false));{const a=P(1.12,.215),q=P(.55,.245),t=[];for(let i=0;i<6;i++){const j=(i+1)%6;t.push(a[i],a[j],q[i],a[j],q[j],q[i],a[i],q[i],a[j],a[j],q[i],q[j])}for(let i=1;i<5;i++)t.push(q[0],q[i],q[i+1],q[0],q[i+1],q[i]);B(hitam,tri(t))}B(cermin,panel(P(1,.2125),false))}
 c.siap(st);return{group:g,stereng:st,roda:[rb,rd],merah,lampu,cermin}}
export function penunggang(){const g=new T.Group(),b=new Binaan(),A=(m,...q)=>q.forEach(x=>b.add(m,x));
 const jaket=Kain(0x262a31,.72),seluar=Kain(0x171b24,.84),sarung=Kulit(0x0e0e10,.6),kasut=Kulit(0x17130f,.55),topi=Cat(0xdadde0,.18,.05),jalur=M(0xd8e2e8,.35,0,{emissive:0x9db0bd,emissiveIntensity:.22}),visor=M(0x080b12,.08,.5),hit=M(0x101216,.3,.1),beg=Kain(0x2b2d31,.8),oren=M(0xff5a12,.5,0,{emissive:0xff4a08,emissiveIntensity:.15});
 const P=new T.CatmullRomCurve3([V(-.20,.82),V(-.20,.94),V(-.155,1.07),V(-.075,1.20),V(.0,1.315),V(.045,1.385),V(.07,1.43)]),D=new T.CatmullRomCurve3([V(.155,.125),V(.16,.12),V(.152,.108),V(.18,.115),V(.196,.10),V(.115,.075),V(.06,.058)]);
 const ring=(u,v,k=0)=>{const p=P.getPoint(u),t=P.getTangent(u),d=D.getPoint(u),a=-v*PI*2,C=Math.cos(a),S=Math.sin(a),f=1+.014*Math.sin(u*38+Math.sin(a*2)*2.2),q=Math.sign(S)*Math.abs(S)**.85*(d.y*f+k);return[p.x+q*t.y,p.y-q*t.x,Math.sign(C)*Math.abs(C)**.85*(d.x*f+k)]};
 A(jaket,grid(30,26,(u,v)=>ring(u,v)));A(jalur,grid(3,26,(u,v)=>ring(.335+u*.04,v,.004)));
 for(const s of[-1,1]){A(seluar,tube([[-.17,.865,s*.085],[.02,.86,s*.155],[.19,.80,s*.19],[.225,.73,s*.195]],[.105,.095,.072,.062],14,12),tube([[.19,.805,s*.19],[.225,.735,s*.195],[.215,.58,s*.19],[.165,.43,s*.19]],[.062,.066,.062,.046],14,12));
  A(kasut,loft([[.09,.40,.036,.042],[.17,.405,.043,.055],[.25,.39,.045,.038],[.33,.378,.03,.02]],2.5,10,12).translate(0,0,s*.19));
  // siku bengkok, keluar sedikit
  A(jaket,tube([[.0,1.32,s*.14],[-.005,1.285,s*.215],[-.05,1.17,s*.295],[-.055,1.10,s*.335]],[.07,.073,.058,.052],14,12),tube([[-.065,1.125,s*.325],[-.045,1.085,s*.342],[.04,1.075,s*.357],[.115,1.085,s*.362]],[.046,.053,.046,.035],12,12));
  A(jalur,tube([[-.032,1.215,s*.27],[-.042,1.19,s*.283]],[.0645,.063],2,12));A(sarung,loft([[.085,1.088,.030,.030],[.14,1.095,.042,.034],[.185,1.085,.042,.03],[.215,1.07,.036,.02]],2.5,8,10).translate(0,0,s*.365));
  A(oren,tube([[-.02,1.36,s*.10],[.06,1.28,s*.125],[.03,1.15,s*.12]],[.012,.014,.012],8,6))}
 // beg sandang
 const bg=(m,sec,x,y)=>{const q=loft(sec,3.4,12,20);q.rotateZ(-.52);q.translate(x,y,0);A(m,q)};bg(beg,[[-.06,0,.1,.12],[-.01,0,.135,.175],[.05,0,.13,.17],[.085,0,.095,.12]],-.245,1.20);bg(beg,[[-.04,0,.08,.05],[0,0,.1,.075],[.03,0,.09,.06]],-.335,1.145);A(jalur,box(.006,.016,.14,[-.383,1.165,0],[0,0,-.52]));A(oren,box(.006,.03,.018,[-.345,1.285,0],[0,0,-.52]));
 b.siap(g);
 const H=new T.Group();H.position.set(.115,1.525,0);H.rotation.z=.04;g.add(H);const h=new Binaan(),F=(a,t)=>1-((Math.abs(a)/1.12)**3.2+(Math.abs(t-1.5)/.4)**3.2);
 const part=(R,mat,test)=>{const r=56,c=80,q=grid(r,c,(u,v)=>{const t=.001+2.28*u,a=(v-.5)*PI*2;return[Math.sin(t)*Math.cos(a)*R*1.13,Math.cos(t)*R*1.05,Math.sin(t)*Math.sin(a)*R*.97]}),ix=q.index.array,o=[];for(let i=0;i<ix.length;i+=3){let ok=true;for(let k=0;k<3;k++){const n=ix[i+k];if(!test((n%(c+1)/c-.5)*PI*2,.001+2.28*Math.floor(n/(c+1))/r))ok=false}if(ok)o.push(ix[i],ix[i+2],ix[i+1])}q.setIndex(o);q.computeVertexNormals();h.add(mat,q)};
 part(.138,topi,(a,t)=>F(a,t)<=.1);part(.1352,visor,(a,t)=>F(a,t)>-.4);part(.1395,hit,(a,t)=>{const d=PI-Math.abs(a);return d>.16&&d<.52*Math.sin(t)**.5&&t>.35&&t<1.9});part(.1398,jalur,(a,t)=>Math.abs(a)>2.35&&t>1.96&&t<2.1);h.add(sarung,tube([[-.10,-.17,0],[-.06,-.10,0],[-.01,-.04,0]],[.062,.058,.06],6,14));h.siap(H);
 return{group:g,kepala:H}}
