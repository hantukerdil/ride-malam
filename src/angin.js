// Angin: garisan kabus halus yang melintasi kamera dan bunyi angin yang dijana kod.
import * as T from 'three';
const N=54,ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export class Angin{
 constructor(S){this.d=[];const g=new T.BufferGeometry();this.p=new Float32Array(N*6);for(let i=0;i<N;i++)this.d.push(this.baru({},-2-Math.random()*16));g.setAttribute('position',new T.BufferAttribute(this.p,3));const c=new Float32Array(N*6);for(let i=0;i<N;i++)c.set([1,1,1,0,0,0],i*6);g.setAttribute('color',new T.BufferAttribute(c,3));
  this.o=new T.LineSegments(g,new T.LineBasicMaterial({color:0x8fa9cc,vertexColors:true,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));this.o.frustumCulled=false;this.o.matrixAutoUpdate=false;this.o.renderOrder=8;S.add(this.o)}
 baru(d,z){const a=Math.random()*6.283,r=1.5+Math.random()*3.4;d.x=Math.cos(a)*r*1.5;d.y=-.2-Math.abs(Math.sin(a))*r*.55+Math.random()*.7;d.z=z;d.k=.7+Math.random()*.7;return d}
 lukis(C,v,dt){const k=ss(52,80,v*3.6);this.o.material.opacity=.22*k;if(this.g){const t=this.ac.currentTime;this.g.gain.setTargetAtTime(.02*ss(8,50,v*3.6)+.17*ss(45,82,v*3.6),t,.12);this.f.frequency.setTargetAtTime(260+v*34,t,.15)}
  if(k<.01)return;this.o.matrix.copy(C.matrixWorld);this.o.matrixWorldNeedsUpdate=true;for(let i=0;i<N;i++){const d=this.d[i];d.z+=v*1.5*d.k*dt;if(d.z>-.4)this.baru(d,-14-Math.random()*5);const l=.35+v*.045*d.k;this.p.set([d.x,d.y,d.z,d.x,d.y,d.z-l],i*6)}this.o.geometry.attributes.position.needsUpdate=true}
 mulaBunyi(){try{if(!this.ac){const a=this.ac=new AudioContext(),n=a.sampleRate*3,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.96+(Math.random()*2-1)*.2;x[i]=l}const e=4000;for(let i=0;i<e;i++){const t=i/e;x[i]=x[i]*t+x[n-e+i]*(1-t)}const s=a.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-e)/a.sampleRate;this.f=a.createBiquadFilter();this.f.type='bandpass';this.f.Q.value=.5;this.f.frequency.value=300;this.g=a.createGain();this.g.gain.value=0;s.connect(this.f).connect(this.g).connect(a.destination);s.start()}this.ac.resume()}catch{}}
 senyap(){this.ac?.suspend()}}
