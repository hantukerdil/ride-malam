// Zarah ringkas: percikan air dan percikan api.
import * as T from 'three';
export class Zarah{
 constructor(S,n,warna,saiz,tex,tambah){this.n=n;this.k=0;this.hidup=0;this.p=new Float32Array(n*3).fill(-999);this.v=Array.from({length:n},()=>({x:0,y:0,z:0,l:0,t:0}));const g=this.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.p,3));this.o=new T.Points(g,new T.PointsMaterial({color:warna,size:saiz,transparent:true,opacity:tambah?1:.75,depthWrite:false,map:tex,blending:tambah?T.AdditiveBlending:T.NormalBlending}));this.o.frustumCulled=false;S.add(this.o)}
 pancar(c,vx,vy,vz,l,tanah=-1e9){const i=this.k++%this.n,v=this.v[i];this.p[i*3]=c.x;this.p[i*3+1]=c.y;this.p[i*3+2]=c.z;v.x=vx;v.y=vy;v.z=vz;v.l=l;v.t=tanah}
 maju(dt){let ada=false;for(let i=0;i<this.n;i++){const v=this.v[i];if(v.l<=0)continue;ada=true;v.l-=dt;v.y-=9.8*dt;const k=i*3;this.p[k]+=v.x*dt;this.p[k+1]+=v.y*dt;this.p[k+2]+=v.z*dt;if(this.p[k+1]<v.t&&v.y<0){this.p[k+1]=v.t;v.y*=-.4;v.x*=.6;v.z*=.6}if(v.l<=0)this.p[k+1]=-999}if(ada||this.dulu)this.g.attributes.position.needsUpdate=true;this.dulu=ada}}
