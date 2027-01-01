"""Bina model balan-balan (bentuk + tekstur) daripada 4 gambar rujukan.
Guna: python3 alat/bina_hantu.py <depan> <sisi-kanan> <sisi-kiri> <belakang>   -> assets/
Unit model: 1 = 1 piksel rujukan. x kanan, y atas, z ke hadapan muka; asal di paras telinga."""
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
F,RS,LS,BK=[np.asarray(Image.open(p).convert('RGB')).astype(float) for p in sys.argv[1:5]]
CX,CZ,Y0=511.,520.,200.          # pusat x depan, asal z pada sisi kanan, paras y=0
rs=np.random.default_rng(4)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def fill(im,grow=3):             # buang latar kelabu, isi dengan warna objek terdekat
  bg=(np.abs(im-im[6:20,6:20].mean((0,1))).max(2)<13)|((im.min(2)>170)&(np.ptp(im,2)<9))
  lab,n=nd.label(nd.binary_dilation(bg,iterations=1));sz=nd.sum(np.ones_like(lab),lab,range(n+1));big=sz>160;big[0]=False
  m=nd.binary_dilation(big[lab],iterations=grow);ix=nd.distance_transform_edt(m,return_distances=False,return_indices=True)
  return im[ix[0],ix[1]]
F2,R2,L2,B2=[fill(a) for a in(F,RS,LS,BK)]
def samp(im,x,y):return np.stack([nd.map_coordinates(im[...,k],[y,x],order=1,mode='nearest') for k in range(3)],-1)

# ---------- KEPALA ----------
P=lambda pts:(lambda a:lambda y:np.interp(y,a[:,0],a[:,1]))(np.array(pts,float))
prof=P([(40,0),(46,48),(56,82),(70,102),(85,110),(100,115),(115,120),(130,123),(142,124),(150,123.5),(160,121),(168,119),(175,121),(182,125),(190,130),(197,135),(203,138),(209,137),(214,132),(217,125),(222,123),(230,126),(236,124),(240,119),(245,116),(250,119),(257,115),(262,111),(270,112),(277,111),(283,106),(286,92),(290,66),(296,54),(304,50)])
base=P([(40,0),(46,48),(56,82),(70,102),(85,110),(100,115),(115,120),(130,123),(142,123),(150,120),(160,116),(168,113),(182,111),(200,112),(222,113),(245,112),(262,109),(270,108.5),(277,107),(283,102),(286,92),(290,66),(296,54),(304,50)])
half=P([(40,0),(46,30),(56,48),(70,61),(90,69),(120,73),(150,73),(180,71),(200,68),(220,64),(240,59),(250,54),(260,47),(270,38),(278,28),(284,18),(288,8),(304,5)])
back=P([(40,0),(46,48),(56,72),(75,92),(110,102),(150,98),(190,80),(220,60),(250,50),(304,45)])
YM=245.5;ROW=np.r_[np.linspace(40.5,80,14),np.linspace(85,140,14)[:-1],np.linspace(140,225,40)[:-1],np.linspace(225,YM,16),np.linspace(YM,262,14),np.linspace(262,304,26)[1:]]
ms=int(np.argmin(np.abs(ROW-YM)));assert ROW[ms]==ROW[ms+1]==YM
t=np.linspace(-1,1,173);TH=np.pi*(.42*t+.58*t**3)      # rapat di hadapan
def surf(y,th):
  s,c=np.sin(th),np.cos(th);n=2.35
  def rad(W,Z,n):return (np.abs(s/np.maximum(W,.5))**n+np.abs(c/np.maximum(Z,.5))**n)**(-1/n)
  Zf=np.where(c>0,base(y),back(y));r=rad(half(y),Zf,np.where(c>0,n,2.))
  neck=rad(np.full_like(y,46.),np.where(c>0,50.,45.),2.)*ss(228,268,y);k=5.
  r=np.where(y>228,k*np.logaddexp(r/k,neck/k),r);r=np.where(y>228,r-(1-ss(228,240,y))*0,r)
  x,z=r*s,r*c;f=ss(.1,.45,c)
  g=lambda cx,cy,sx,sy:np.exp(-((np.abs(x)-cx)/sx)**2/2-((y-cy)/sy)**2/2)
  w=np.interp(y,[160,180,195,205,211,217,222],[6,6.5,8,11,12.5,11,9]);N=prof(y)-base(y)
  z=z+f*(N*np.exp(-np.abs(x/w)**2.6)*(y<=218)*(y>140)+N*np.exp(-np.abs(x/np.interp(y,[218,232,245,258,272,284],[10,24,25,20,22,22]))**2.6)*(y>218)+5*g(15,207,4.5,5)-11*g(33,163,12,8)+5.5*g(34,166,7.5,5.5)+3.5*g(33,147,15,5)+4*g(47,188,12,10)-4*g(44,228,10,14)-3*g(28,243,5,6)+1.5*g(8,232,8,4))
  return np.stack([x,y,z],-1)
YY,TT=np.meshgrid(ROW,TH,indexing='ij');G=surf(YY,TT);_w=ss(292,304,YY);G[...,1]+=_w*(5*np.sin(TT*9)+4*np.sin(TT*23+1)+3*np.sin(TT*41))
MW=30.
def jaw(p,low):                  # sesaran bila mulut ternganga penuh
  x,y,z=p[...,0],p[...,1],p[...,2];ax=np.abs(x)
  edge=np.sqrt(np.clip(1-(ax/MW)**2,0,1))**.75*(z>0);J=ss(-5,25,z)
  lo=edge+(J-edge)*ss(0,34,y-YM)
  up=.10*J*ss(200,YM,y)*ss(8,34,ax);lo=np.maximum(lo,up)
  w=np.where(low,lo,up)*(1-ss(285,302,y)*.9)
  a=.60*w;hy,hz=205.,6.;dy,dz=y-hy,z-hz;c,s=np.cos(a),np.sin(a)
  return np.stack([-x*.10*w*ss(0,20,ax),hy+dy*c+dz*s+6*w-y,hz+dz*c-dy*s-z],-1)
low=np.arange(len(ROW))[:,None]>ms;low=np.broadcast_to(low,YY.shape);D=jaw(G,low)
nr,nc=YY.shape
def normals(Q):
  a=np.gradient(Q,axis=0);b=np.gradient(Q,axis=1);a[ms]=Q[ms]-Q[ms-1];a[ms+1]=Q[ms+2]-Q[ms+1]
  n=np.cross(a,b);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9;return n*np.where((n*(Q-[0,160,10])).sum(-1,keepdims=True).mean()<0,-1,1)
NG=normals(G)
TX,TY=1024,1024                  # bakar tekstur silinder; 24 baris terakhir = palet gigi/mulut
rr=np.linspace(0,nr-1,TY-24);cc=np.linspace(0,nc-1,TX);RR,CC=np.meshgrid(rr,cc,indexing='ij')
q=[nd.map_coordinates(G[...,k],[RR,CC],order=1) for k in range(3)];nn=[nd.map_coordinates(NG[...,k],[RR,CC],order=1) for k in range(3)]
front=samp(F2,CX+q[0],q[1]);right=samp(R2,CZ+q[2],q[1]);left=samp(L2,1029-CZ-q[2],q[1])
side=np.where((q[0]<0)[...,None],right,left);wf=ss(.30,.62,nn[2])
# samakan warna sisi dengan depan
m=(wf>.3)&(wf<.7)&(q[1]>150)&(q[1]<255);g=front[m].mean(0)/side[m].mean(0);side=np.clip(side*(1+(g-1)*.7),0,255)
tex=front*wf[...,None]+side*(1-wf[...,None]);hk=np.array([20,18,18.]);b=ss(20,-15,q[2])*(q[1]<262);tex=tex*(1-b[...,None])+hk*b[...,None]
tt=ss(96,72,q[1]);tex=tex*(1-tt[...,None])+hk*tt[...,None]
nk=ss(286,300,q[1]);tex=tex*(1-.45*nk[...,None])+np.array([95,10,10])*.45*nk[...,None]
pal=np.zeros((24,TX,3));cols=[(52,8,9),(18,3,4),(212,198,160),(130,104,72),(128,30,34),(70,12,14),(160,20,18),(60,4,4)]
for i,c in enumerate(cols):pal[:,i*128:(i+1)*128]=c
Image.fromarray(np.r_[tex,pal].clip(0,255).astype('uint8')).save('assets/muka.webp',quality=90)
pos,mor,uv,idx=[],[],[],[];nv=0
def put(p,d,u,i):
  global nv;pos.append(p.reshape(-1,3));mor.append(d.reshape(-1,3));uv.append(u.reshape(-1,2));idx.append(np.asarray(i).reshape(-1)+nv);nv+=p.reshape(-1,3).shape[0]
def quads(r,c,skip=None,flip=False):
  a=np.arange(r*c).reshape(r,c);q=np.stack([a[:-1,:-1],a[1:,:-1],a[:-1,1:],a[:-1,1:],a[1:,:-1],a[1:,1:]],-1)
  if flip:q=q[...,::-1]
  if skip is not None:q=q[~skip]
  return q.reshape(-1)
slot=(np.abs(G[ms,:,0])<MW)&(G[ms,:,2]>60);sk=np.zeros((nr-1,nc-1),bool);sk[ms]=slot[:-1]&slot[1:]|True  # baris degenerat
u=np.stack([CC*0]*2,-1) if 0 else np.stack(np.broadcast_arrays(np.arange(nc)[None]/(nc-1),np.arange(nr)[:,None]/(nr-1)*(TY-25)/TY),-1).copy()
# ms dan ms+1 sama kedudukan: di luar mulut bentuk bergerak sama (lo==up)
D[ms+1][~slot]=D[ms][~slot]=(D[ms+1][~slot]);put(G,D,u,quads(nr,nc,sk))
pu=lambda k,n:np.tile([(k*128+64)/TX,(TY-10)/TY],(n,1))
js=np.where(slot)[0];js=np.r_[js[0]-1,js,js[-1]+1];E=G[ms,js];du=D[ms,js];dl=D[ms+1,js]
inw=lambda e,dy,dz,k:np.stack([e[:,0]*k,e[:,1]+dy,e[:,2]-dz],-1)
rows=[E,inw(E,-3,8,.97),inw(E,-10,30,.85),inw(E,-4,68,.6),inw(E,4,68,.6),inw(E,5,30,.85),inw(E,3,8,.97),E]
ds=[du,du,du*0,du*0]+[jaw(r,True) for r in rows[4:7]]+[dl];n=len(js)
cu=np.concatenate([pu(k,n) for k in(6,0,0,1,1,0,0,6)]);put(np.array(rows),np.array(ds),cu,quads(8,n))
def solid(c,r,rot,k,lowj,tip=False):  # elips / kon
  a=np.linspace(0,2*np.pi,9);v=np.linspace(0,1,7);V,A=np.meshgrid(v,a,indexing='ij')
  R=(1-V)**.75 if tip else np.sin(np.pi*V);p=np.stack([R*np.cos(A)*r[0],(V if tip else 1-np.cos(np.pi*V)-1)*r[1],R*np.sin(A)*r[2]],-1)
  co,s=np.cos(rot),np.sin(rot);p=np.stack([p[...,0],p[...,1]*co-p[...,2]*s,p[...,1]*s+p[...,2]*co],-1)+c
  put(p,jaw(p,True) if lowj else p*0,pu(k,63),quads(7,9,flip=(r[1]<0)))
for lowj in(False,True):
  for i in range(13):
    x=(i-6)*3.9;e=E[np.argmin(np.abs(E[:,0]-x))];fang=abs(i-6) in(3,);L=(13 if not lowj else 9) if fang else 5.5+rs.random()*3
    solid(np.array([x,YM+(-3 if not lowj else 3.5),e[2]-7-abs(x)*.05]),(2.1,L if not lowj else -L,1.9),rs.normal()*.08,2 if rs.random()<.7 else 3,lowj,True)
solid(np.array([0,YM+7,82]),(13,3.5,26),.08,4,True)
cp=np.stack([G[-1],G[-1]*[.3,1,.3]+[0,-6,0]]);put(cp,cp*0,pu(5,2*nc),quads(2,nc))
H=[np.concatenate(a) for a in(pos,mor,uv)];HI=np.concatenate(idx)

# ---------- ORGAN ----------
X0,X1,YA,YB=320,706,285,1000;PW=X1-X0
boost=lambda a:np.clip((a/255)**.92*255*1.04,0,255)
Image.fromarray(boost(np.concatenate([a[YA:YB,X0:X1] for a in(F2,R2,L2,B2)],1)).astype('uint8')).save('assets/organ.webp',quality=86)
parts=[]
def part(p,allow='frlb',phase=0.,jig=1.,flip=False,heart=0.,wrap=True):
  r,c=p.shape[:2];a=np.gradient(p,axis=0);b=np.gradient(p,axis=1)
  if wrap:b[:,0]=b[:,-1]=(p[:,1]-p[:,-2])/2
  n=np.cross(a,b);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
  ctr=p.mean(1,keepdims=True)
  if ((p-ctr)*n).sum()<0:n=-n;fl=True
  else:fl=False
  for e,o in((0,1),(-1,-2)):
    bad=np.linalg.norm(p[e]-p[e].mean(0),axis=-1)<.6;n[e][bad]=(p[e]-p[o]).mean(0)/(np.linalg.norm((p[e]-p[o]).mean(0))+1e-9)
  q=quads(r,c).reshape(-1,3)
  P3,N3=p.reshape(-1,3),n.reshape(-1,3);fn=np.cross(P3[q[:,1]]-P3[q[:,0]],P3[q[:,2]]-P3[q[:,0]]);bad=(fn*N3[q].mean(1)).sum(1)<0;q[bad]=q[bad][:,::-1]
  m=N3[q].mean(1);pan=np.where(m[:,2]>=.75*np.abs(m[:,0]),0,np.where(m[:,2]<-.75*np.abs(m[:,0]),3,np.where(m[:,0]<0,1,2)))
  if 'r' not in allow:pan=np.where((pan==1)|(pan==2),np.where(m[:,2]>=-.2,0,3),pan)
  if 'b' not in allow:pan[:]=0
  for k in range(4):
    t=q[pan==k]
    if len(t)==0:continue
    un,inv=np.unique(t,return_inverse=True);v=P3[un]
    px=[CX+v[:,0],CZ+v[:,2],1029-CZ-v[:,2],1022-CX-v[:,0]+1][k];U=np.stack([(np.clip(px-X0,2,PW-3)+k*PW)/(4*PW),np.clip(v[:,1]-YA,2,YB-YA-3)/(YB-YA)],-1)
    parts.append((v,N3[un],U,np.tile([phase,jig,heart],(len(un),1)),inv.reshape(-1)))
def cr(pts,n):
  from scipy.interpolate import CubicSpline
  a=np.array(pts,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(a,axis=0),axis=1)**.6)];f=CubicSpline(d,a);e=f(np.linspace(0,d[-1],n*8));l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(e,axis=0),axis=1))]
  return np.stack([np.interp(np.linspace(0,l[-1],n),l,e[:,k]) for k in range(3)],-1)
def tube(pts,r,n,m=10,**k):      # bingkai selari
  c=cr(pts,n);T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);N=np.zeros_like(c);v=np.cross(T[0],[0.3,.2,1]);N[0]=v/np.linalg.norm(v)
  for i in range(1,n):v=N[i-1]-T[i]*(N[i-1]@T[i]);N[i]=v/np.linalg.norm(v)
  Bn=np.cross(T,N);a=np.linspace(0,2*np.pi,m+1);s=np.linspace(0,1,n);R=(r(s) if callable(r) else np.interp(s,np.linspace(0,1,len(r)),r));cap=np.sqrt(np.clip(1-(1-np.clip(np.minimum(s,1-s)*n/3,0,1))**2,.0004,1));R=R*cap
  part(c[:,None]+R[:,None,None]*(N[:,None]*np.cos(a)[None,:,None]+Bn[:,None]*np.sin(a)[None,:,None]),**k)
f2=lambda x,y,z:(x-CX,y,z)       # titik dalam piksel gambar depan
def loft(ys,xl,xr,z0,z1,n=40,m=36,e=2.6,bump=0,**k):
  y=np.linspace(ys[0],ys[-1],n);I=lambda v:np.interp(y,ys,v);I=(lambda v,I=I:nd.gaussian_filter1d(I(v),1.2,mode='nearest'));a=np.linspace(0,2*np.pi,m+1);L,R,A,B=I(xl),I(xr),I(z0),I(z1)
  s=np.linspace(0,1,n);cap=(1-np.abs(2*s-1)**7)**.5*.998+.002;c,d=np.cos(a),np.sin(a);C=np.sign(c)*np.abs(c)**(2/e);S=np.sign(d)*np.abs(d)**(2/e)
  w=1+bump*np.sin(y*.19)[:,None]*np.sin(a*5+y[:,None]*.11)
  part(np.stack([((L+R)/2)[:,None]-CX+((R-L)/2*cap)[:,None]*C*w,np.repeat(y[:,None],m+1,1),((A+B)/2)[:,None]+((B-A)/2*cap)[:,None]*S*w],-1),**k)
# paru-paru
loft([362,375,400,440,490,540,565,583],[440,422,410,398,388,383,383,392],[470,482,486,486,484,486,480,420],[-30,-48,-60,-66,-68,-66,-60,-40],[25,45,62,80,92,98,97,60],bump=.012,phase=.3,jig=.7)
loft([362,375,400,440,490,540,565,583],[560,542,538,540,552,560,575,610],[585,602,612,624,634,638,638,630],[-30,-48,-60,-66,-68,-66,-60,-40],[25,45,62,80,92,98,97,60],bump=.012,phase=.9,jig=.7)
# jantung, arka aorta, vena
loft([456,466,485,505,525,543],[498,488,486,490,502,524],[545,556,562,562,558,546],[40,30,28,32,42,58],[82,94,102,104,98,80],e=2.1,allow='fb',heart=1.,phase=.1)
tube([f2(518,470,70),f2(506,432,62),f2(518,414,56),f2(534,428,46),f2(536,480,28)],[9,9.5,10,9,8],30,12,allow='fb',heart=.7);tube([f2(497,402,40),f2(497,440,48),f2(498,475,58)],[8,9,9],14,10,allow='fb',heart=.6)
# trakea bergelang, arteri leher, esofagus
tube([f2(510,294,18),f2(510,345,20),f2(510,402,22)],lambda s:13+1.7*np.sin(s*2*np.pi*13),90,16,allow='fb',jig=.3)
for a,b in((488,500),(534,522)):tube([f2(a-3*np.sign(511-a),296,22),f2(a,340,25),f2(b,404,34)],[6,5,6],20,9,allow='fb',jig=.3)
tube([(0,300,-52),(0,420,-60),(0,560,-62),(0,715,-56)],[6,7,8,7],30,8,allow='b',phase=.5,jig=.4);tube([f2(512,300,-8),f2(512,450,-10),f2(516,590,-5)],[14,10,9],24,8,allow='fb',jig=.3)
# hati, perut, limpa, hempedu
loft([549,556,575,600,630,650,660],[440,412,397,393,393,396,402],[545,566,570,548,490,440,420],[-5,-22,-30,-32,-30,-24,-5],[55,82,93,92,82,66,45],e=2.9,m=40,allow='frlb',phase=1.4)
tube([f2(594,578,30),f2(596,602,50),f2(570,630,62),f2(530,646,66),f2(486,650,62),f2(462,662,48),f2(470,676,36)],[20,27,27,23,18,13,8],46,18,phase=2.,allow='fb')
loft([582,592,612,632,640],[606,604,603,606,612],[618,625,627,624,618],[-24,-32,-34,-30,-20],[4,10,12,8,0],e=2.1,phase=2.2);loft([630,635,642,647],[440,436,436,442],[456,461,460,452],[56,52,52,56],[70,76,74,68],e=2,allow='fb',n=14,m=14,phase=1.4)
# usus besar berbuku
haus=lambda r0,n,tp=None:(lambda s:(r0*(1+.16*np.abs(np.sin(s*np.pi*n))**.6-.10)*(1 if tp is None else np.interp(s,*tp))))
tube([f2(424,812,18),f2(412,780,8),f2(407,735,2),f2(408,695,6),f2(424,672,24),f2(462,692,58),f2(512,706,70),f2(560,694,62),f2(596,664,36),f2(610,690,6),f2(612,740,0),f2(614,785,8),f2(594,826,28),f2(556,846,44),f2(520,838,48),f2(506,862,44),f2(511,896,38),f2(511,926,34)],haus(19.5,40,([0,.04,.86,.93,.97,1],[1.25,1.1,1,.85,1.,.5])),330,14,phase=2.8,jig=1.3)
tube([f2(430,826,24),f2(440,842,26),f2(445,862,22)],[5,4,2],12,7,allow='fb',phase=2.9)
# usus kecil berlingkar
ip=[]
for w,y in enumerate(np.linspace(716,826,7)):
  for i in range(7):
    a=(-1+i/3)*(1 if w%2 else -1);ip.append(f2(511+a*(70-3*abs(w-3)),y+7*np.sin(i*2.2+w*1.7)+i*1.9,50+16*np.cos(a*1.5)+9*np.sin(i*1.9+w*2.3)))
tube(ip,lambda s:11.5+.7*np.sin(s*210),420,10,allow='fb',phase=3.3,jig=1.6)
ip=[f2(511+a*52*(1 if w%2 else -1),y,12-10*np.cos(a)) for w,y in enumerate(np.linspace(735,812,4)) for a in(-1,-.4,.4,1)]
tube(ip,[12,12],130,9,allow='fb',phase=3.5,jig=1.5)
# salur darah tergantung
for p,r in[([(476,800,20),(470,842,20),(462,884,16),(478,920,14),(506,945,10),(520,992,4)],[5,5,5,4,3,.5]),([(463,880,16),(455,905,18)],[3,.6]),([(478,922,14),(474,948,18),(480,972,20)],[3,2.5,.5]),([(556,820,10),(556,872,8),(546,892,6),(534,918,4)],[5,4,3,.5]),([(550,886,6),(552,925,0),(548,955,-4)],[3,2,.5]),([(511,922,34),(506,945,26),(500,975,20)],[4,3,.6])]:tube([f2(*q) for q in p],r,max(10,len(p)*6),7,allow='f',phase=4.,jig=2.)
# tulang belakang
for i,y in enumerate(np.linspace(305,722,22)):
  w=8+5*i/21;a=np.linspace(0,2*np.pi,13);o=nd.gaussian_filter1d(np.array([0.,w*.9,w,w*.82,w*.82,w,w*.9,0.]),.01);ys=np.array([-8.2,-8,-6,-2,2,6,8,8.2]);zc=-56-7*np.sin(i/21*np.pi)
  part(np.stack([o[:,None]*np.cos(a),np.repeat(y+ys[:,None],13,1),zc+o[:,None]*np.sin(a)*.85],-1),allow='frlb' if 0 else 'b',phase=.5,jig=.4)
  tube([(0,y,zc-6),(0,y+2,zc-20),(0,y+8,zc-27)],[5,4,2],7,6,allow='b',phase=.5,jig=.4)
  for s in(-1,1):tube([(s*5,y,zc-6),(s*(w+6),y-2,zc-9),(s*(w+13),y-1,zc-12)],[4,3.5,2],6,6,allow='b',phase=.5,jig=.4)
O=[np.concatenate([p[k] for p in parts]) for k in range(4)];off=np.cumsum([0]+[len(p[0]) for p in parts]);OI=np.concatenate([p[4]+o for p,o in zip(parts,off)])

# ---------- RAMBUT (kad) ----------
W,Hh=1024,1024;S=2;im=Image.new('L',(W,Hh*1),0);al=Image.new('L',(W,Hh),0);d1,d2=ImageDraw.Draw(im),ImageDraw.Draw(al)
for s in range(4):
  cnt=[300,95,60,34][s]
  for i in range(cnt):
    x0=s*256+14+rs.random()*228;L=.99-(.42 if s else .3)*rs.random()**1.6;ph=rs.random()*6.3;am=(2+9*rs.random());fr=1+2*rs.random();dr=rs.normal()*14;col=int(20+rs.random()**3*95)
    pts=[(np.clip(x0+am*np.sin(v*6.3*fr+ph)*v+dr*v,s*256+5,s*256+250),v*Hh) for v in np.linspace(0,L,40)]
    for j in range(39):
      w=max(1,round((5.5 if s==0 else 4.2)*(1-(j/39)**2.2)));d1.line(pts[j:j+2],fill=col,width=w);d2.line(pts[j:j+2],fill=255,width=w)
g=np.asarray(im).astype(float);a=np.asarray(al).astype(float);ix=nd.distance_transform_edt(a<20,return_distances=False,return_indices=True);g=g[ix[0],ix[1]]
Image.fromarray(np.stack([g*.98,g*.95,g*.96,nd.gaussian_filter(a,.6)],-1).clip(0,255).astype('uint8')).save('assets/rambut.webp',quality=82)
hp,hn,hu,hw,hi=[],[],[],[],[];hv=0;SEG=15
def strand(phi,part_t,layer,yend,width,strip,hang=0.):
  """phi: 0 = tepi muka, pi = belakang; tanda = kiri/kanan"""
  global hv
  s=np.sign(phi) or 1;f=abs(phi)/np.pi;of=[3,8,14,20][layer]
  rx,rzf,rzb,ry=75+of,113+of,104+of,98+of;c0=np.array([0,140.,0])
  zp=108-165*min(1,part_t);pz=zp/(rzf if zp>0 else rzb);pd=np.array([s*.03,-np.sqrt(max(0,1-pz*pz)),pz]);ang=1.0+2.05*f**.95+(.10*rs.normal() if layer else 0)
  sd=np.array([s*np.sin(ang),.18+.1*f,np.cos(ang)]);sd/=np.linalg.norm(sd);pd/=np.linalg.norm(pd)
  pts=[];w1,w2=rs.random(2)*6.3;k1=1.3+rs.random()*1.1;amp=5+rs.random()*(6+4*layer)
  for i in range(SEG+1):
    u=i/SEG
    if u<.34:
      a=u/.34;om=np.arccos(np.clip(pd@sd,-1,1));v=(np.sin((1-a)*om)*pd+np.sin(a*om)*sd)/np.sin(om);p=c0+v*[rx,ry,rzf if v[2]>0 else rzb]
    else:
      a=(u-.34)/.66;q=c0+sd*[rx,ry,rzf if sd[2]>0 else rzb];y=q[1]+(yend-q[1])*a;sp=1+.42*a**.8*(.6+.5*f);x=q[0]*sp;z=q[2]*(1-.35*a*(q[2]>0))-18*a*(1+f)
      wv=amp*ss(0,.4,a);p=np.array([x+wv*np.sin(a*6.3*k1+w1),y,z+wv*np.cos(a*5.5*k1+w2)])
    pts.append(p)
  pts=np.array(pts);T=np.gradient(pts,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);out=(pts-[0,0,0])*[1,0,1];out[:,1]=np.where(np.arange(SEG+1)<6,pts[:,1]-150,0);out/=np.linalg.norm(out,axis=1,keepdims=True)+1e-6
  B=np.cross(T,out);B/=np.linalg.norm(B,axis=1,keepdims=True)+1e-6;tw=rs.normal()*.3*np.linspace(0,1,SEG+1)[:,None];B=B*np.cos(tw)+out*np.sin(tw);N=np.cross(B,T);N*=np.sign((N*out).sum(1,keepdims=True))
  v=np.linspace(0,1,SEG+1);wd=width*(1-.35*v)*np.interp(v,[0,.15,1],[.6,1,1]);ph=rs.random()*6.3
  hp.append(np.stack([pts-B*wd[:,None]/2,pts+B*wd[:,None]/2],1).reshape(-1,3));hn.append(np.repeat(N,2,0));hu.append(np.stack([np.tile([(strip*256+6)/W,(strip*256+250)/W],SEG+1),np.repeat(v,2)],-1))
  hw.append(np.stack([np.repeat(ss(.25,1,v),2),np.full(2*SEG+2,ph)],-1));b=np.arange(SEG)[:,None]*2+hv;hi.append((b+np.array([0,2,1,1,2,3])).reshape(-1));hv+=2*SEG+2
for s in(-1,1):
  for i in range(30):strand(s*np.pi*(.0+1.0*i/29),i/29*1.05,0,415+70*rs.random()+45*i/29,44 if i>2 else 26,0 if i>2 else 1)
  for i in range(34):f=rs.random();strand(s*np.pi*f,min(1,f*.9+rs.random()*.25),1,430+110*rs.random(),38,1+rs.integers(2))
  for i in range(26):f=rs.random();strand(s*np.pi*f,min(1,f+rs.random()*.2),2,400+150*rs.random(),36,2+rs.integers(2))
  for i in range(10):f=rs.random();strand(s*np.pi*f,f,3,360+200*rs.random(),34,3)
R=[np.concatenate(a) for a in(hp,hn,hu,hw)];RI=np.concatenate(hi)

# ---------- SIMPAN ----------
blob=b'';meta={}
def add(name,a,dt):
  global blob
  a=np.asarray(a);blob+=b'\0'*(-len(blob)%4);meta[name]=[len(blob),a.size,dt];blob+=a.astype({'f':'<f4','h':'<i2','H':'<u2','I':'<u4'}[dt]).tobytes()
fl=lambda p:(p-[0,Y0,0])*[1,-1,1]*32   # y ke atas, kuantum 1/32
vec=lambda p:p*[1,-1,1]*32767
U=lambda a:a*65535
add('hp',fl(H[0]),'h');add('hm',H[1]*[1,-1,1]*32,'h');add('hu',U(H[2]),'H');add('hi',HI,'I')
add('op',fl(O[0]),'h');add('on',vec(O[1]),'h');add('ou',U(O[2]),'H');add('oa',O[3]*1000,'h');add('oi',OI.reshape(-1,3)[:,::-1],'I')
add('rp',fl(R[0]),'h');add('rn',vec(R[1]),'h');add('ru',U(R[2]),'H');add('ra',R[3]*1000,'h');add('ri',RI,'I')
open('assets/hantu.bin','wb').write(blob);meta['baris']=[ms,nc];json.dump(meta,open('assets/hantu.json','w'))
print('segi tiga: kepala',len(HI)//3,'organ',len(OI)//3,'rambut',len(RI)//3,'bait',len(blob))
