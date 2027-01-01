"""Bina assets/gunung.bin daripada data ketinggian sebenar (SRTM 1", AWS Terrain Tiles skadi).
Guna: python3 alat/bina_gunung.py N06E116.hgt.gz N05E116.hgt.gz [route.npz]
Asal (0,0) ialah Low's Peak. x ke timur, y ke utara, meter. route.npz (jalan OSM) hanya perlu untuk data/tempat.json."""
import sys,gzip,json,numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter as gf,maximum_filter,median_filter
L=lambda p:np.frombuffer(gzip.open(p).read(),'>i2').reshape(3601,3601).astype(float)
D=np.vstack([L(sys.argv[1]),L(sys.argv[2])[1:]]);LA0,LO0=6.0753,116.5586;KX=111320*np.cos(np.radians(LA0));KY=110574
N=2048;C=31.0;X0,Y0=-41000.,-36000.
# duri dan lubang palsu dalam data satelit, di bawah kawasan puncak
m=median_filter(D,11);D=np.where((np.abs(D-m)>70)&(m<3300),m,D)
gx=X0+np.arange(N+1)*C;gy=Y0+np.arange(N+1)*C;XX,YY=np.meshgrid(gx,gy)
H=map_coordinates(D,[(7-(LA0+YY/KY))*3600,(LO0+XX/KX-116)*3600],order=1,mode='nearest')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- tajamkan puncak: data satelit 30 m melicinkan batu. Sebahagian dibiar lebar dan rata, sebahagian bergerigi ----
rs=np.random.default_rng(4095);n=lambda s:(lambda q:q/q.std())(gf(rs.normal(size=H.shape),s))
B=gf(H,5);a=ss(3050,3750,B);z=n(26);gerigi=ss(-.15,.75,z+.55*ss(300,2600,XX)-.35*ss(-300,-1500,XX))  # timur lebih bergerigi, barat dataran
rabung=sum(w*(1-2*np.abs(np.clip(n(s)*.42,-1,1)))for s,w in((1.3,.30),(2.6,.42),(5,.5)))
tinggi=ss(-10,60,H-B)
K=H+np.clip((H-B)*a*(.35+.6*gerigi),-45,80)+a*gerigi*rabung*46*(.35+.65*tinggi)
# puncak tempatan: pulihkan ketinggian dengan cerun tak simetri (bukan jarum)
M=np.argwhere((H==maximum_filter(H,9))&(H>3690));M=M[np.argsort(-H[M[:,0],M[:,1]])]
for q,(i,j)in enumerate(M):
  g=gerigi[i,j];top=4095 if q==0 else H[i,j]+10+g*rs.uniform(25,95)*ss(3650,3900,H[i,j]);s=rs.uniform(.75,1.0)+g*rs.uniform(.1,.55);t=rs.uniform(0,6.28);e=14;y,x=np.mgrid[-e:e+1,-e:e+1]*C
  d=np.hypot(x,y)*(1+.38*np.cos(np.arctan2(y,x)-t));sl=np.s_[i-e:i+e+1,j-e:j+e+1];K[sl]=np.maximum(K[sl],np.minimum(top-s*d,H[sl]+20+g*55))
K=np.minimum(K,4095);H=np.maximum(K,0);print('puncak',H.max(),'bilangan puncak',len(M))
# ---- segi tiga suai (RTIN): ralat dibenarkan kecil di puncak, besar di tempat lain ----
dist=np.hypot(XX-500,YY);tol=np.where(H>3650,11,np.where(H>2700,42,np.where(dist<11000,95,170)));tol=np.where((XX>13000)|(YY>9000),420,tol)
E=np.zeros_like(H);s=1
while s<N:
  I=np.arange(0,N+1,2*s);J=np.arange(s,N,2*s)
  e=np.zeros((len(I),len(J)));e[:]=np.abs(H[np.ix_(I,J)]-(H[np.ix_(I,J-s)]+H[np.ix_(I,J+s)])/2)/tol[np.ix_(I,J)]
  f=np.abs(H[np.ix_(J,I)]-(H[np.ix_(J-s,I)]+H[np.ix_(J+s,I)])/2)/tol[np.ix_(J,I)]
  if s>1:
    h=s//2
    for di in(-h,h):
      for dj in(-h,h):
        for A,(R,Q)in((e,(I,J)),(f,(J,I))):
          r=R+di;c=Q+dj;ok=np.ix_((r>=0)&(r<=N),(c>=0)&(c<=N));A[ok]=np.maximum(A[ok],E[np.ix_(r[(r>=0)&(r<=N)],c[(c>=0)&(c<=N)])])
  E[np.ix_(I,J)]=e;E[np.ix_(J,I)]=f
  ii,jj=np.meshgrid(J,J,indexing='ij');gen=(((ii-s)//(2*s)+(jj-s)//(2*s))%2==0)
  d1=(H[ii-s,jj-s]+H[ii+s,jj+s])/2;d2=(H[ii-s,jj+s]+H[ii+s,jj-s])/2
  c=np.abs(H[ii,jj]-np.where(gen,d1,d2))/tol[ii,jj]
  for di,dj in((-s,0),(s,0),(0,-s),(0,s)):c=np.maximum(c,E[ii+di,jj+dj])
  E[ii,jj]=c;s*=2
V={};T=[];v=lambda p:V.setdefault(p,len(V));st=[((0,0),(N,N),(0,N)),((N,N),(0,0),(N,0))]
while st:
  A,B_,Cc=st.pop();m=((A[0]+B_[0])//2,(A[1]+B_[1])//2)
  if abs(A[0]-Cc[0])+abs(A[1]-Cc[1])>1 and(E[m]>1 or abs(A[0]-B_[0])+abs(A[1]-B_[1])>512):st+=[(Cc,A,m),(B_,Cc,m)]
  else:T.append((v(A),v(B_),v(Cc)))
P=np.array(list(V));T=np.array(T)
# buang yang di luar pandangan jauh
px,py=gx[P[:,1]],gy[P[:,0]];ce=np.c_[px[T].mean(1),py[T].mean(1)];T=T[(ce[:,0]<16000)&(ce[:,1]<17000)&(ce[:,1]>-27000)]
u,T=np.unique(T,return_inverse=True);T=T.reshape(-1,3);P=P[u];h=H[P[:,0],P[:,1]]
# susun supaya mampat bila gzip, pastikan normal ke atas
G=gf(H,.8);ny,nx=np.gradient(G,C);l=np.sqrt(nx**2+ny**2+1);nn=np.c_[-nx[P[:,0],P[:,1]],-ny[P[:,0],P[:,1]]]/l[P[:,0],P[:,1]][:,None]
x,y=P[:,1].astype(float),P[:,0].astype(float);cr=(x[T[:,1]]-x[T[:,0]])*(y[T[:,2]]-y[T[:,0]])-(y[T[:,1]]-y[T[:,0]])*(x[T[:,2]]-x[T[:,0]]);T[cr<0]=T[cr<0][:,::-1]
assert len(P)<65536
with open('assets/gunung.bin','wb')as f:
  f.write(np.array([len(P),len(T)],'<u4').tobytes());f.write(P[:,1].astype('<u2').tobytes());f.write(P[:,0].astype('<u2').tobytes());f.write(np.round(h).astype('<u2').tobytes());f.write(T.astype('<u2').tobytes());f.write(np.round(nn*127).astype('i1').tobytes())
b=open('assets/gunung.bin','rb').read();print('bucu',len(P),'segi tiga',len(T),'atas 2700 m',int((h[T].mean(1)>2700).sum()),'KB',len(b)//1024,'gzip',len(gzip.compress(b))//1024)
# ---- tiga tempat pratonton di jalan sebenar ----
if len(sys.argv)>3:
  r=np.load(sys.argv[3]);R=np.c_[(r['LL'][:,0]-LO0)*KX,(r['LL'][:,1]-LA0)*KY];Z=r['Z'];o=R[1250];J=json.load(open('data/jalan-5km.json'));J.pop('rabung_darjah',None);J['puncak']=[round(-o[0],1),round(-o[1],1)];J['kredit']='© OpenStreetMap contributors (ODbL 1.0), melalui Overture Maps Foundation 2026-12-16; ketinggian: SRTM melalui AWS Terrain Tiles';json.dump(J,open('data/jalan-5km.json','w'),separators=(',',':'),ensure_ascii=False)
  hd=np.unwrap(np.arctan2(*(np.roll(R,-12,0)-np.roll(R,12,0)).T[::-1]));br=np.arctan2(-R[:,1],-R[:,0]);rel=np.degrees((br-hd+np.pi)%(2*np.pi)-np.pi)
  out={}
  for nama,(a,b)in zip(('tengah','dekat'),((2450,3050),(5000,5670))):
    best=min(range(a,b),key=lambda i:np.abs(rel[i:i+8]-4).mean());print(nama,'km',best/100,'sudut',rel[best-30:best+80:8].round(),'jarak',np.hypot(*R[best])/1000,LA0+R[best,1]/KY,LO0+R[best,0]/KX);best-=30
    o=R[best];out[nama]={'km':best/100,'puncak':[round(-o[0],1),round(-o[1],1)],'jalan':[[round(float(q),1)for q in(R[i,0]-o[0],R[i,1]-o[1],Z[i])]for i in range(best-5,best+323)]}
  json.dump(out,open('data/tempat.json','w'),separators=(',',':'))
