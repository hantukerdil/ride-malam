// Alat bentuk ringkas: kotak dan silinder berwarna yang digabung menjadi satu mesh.
import * as T from 'three';
const c0=new T.Color();
export class Bentuk{
 constructor(){this.p=[];this.n=[];this.c=[];this.M=new T.Matrix4()}
 geo(g,warna,x=0,y=0,z=0,rx=0,ry=0,rz=0){const q=g.index?g.toNonIndexed():g;q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));q.computeVertexNormals();for(const v of q.attributes.position.array)this.p.push(v);for(const v of q.attributes.normal.array)this.n.push(v);if(Array.isArray(warna))c0.setRGB(...warna);else c0.set(warna);for(let i=0;i<q.attributes.position.count;i++)this.c.push(c0.r,c0.g,c0.b);return this}
 kotak(w,h,d,warna,x,y,z,rx,ry,rz){return this.geo(new T.BoxGeometry(w,h,d),warna,x,y,z,rx,ry,rz)}
 /** kotak dengan muka atas diherotkan: ax/bx tarik belakang/depan, tz kecilkan lebar */
 tirus(w,h,d,ax,bx,tz,warna,x,y,z){const g=new T.BoxGeometry(w,h,d),a=g.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>0){a.setX(i,a.getX(i)+(a.getX(i)<0?ax:-bx));a.setZ(i,a.getZ(i)*tz)}return this.geo(g,warna,x,y,z)}
 silinder(r,h,warna,x,y,z,rx=0,rz=0,n=8){return this.geo(new T.CylinderGeometry(r,r,h,n),warna,x,y,z,rx,0,rz)}
 jadi(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));return g}}
