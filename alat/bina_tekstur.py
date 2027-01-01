# Bungkus peta CC0 ambientCG kepada tekstur kecil: RG = normal, B = kekasaran; jalan_c: tiga kecerahan turapan.
import sys,glob,os
import numpy as np
from PIL import Image
S,D=sys.argv[1:3]
def b(a,m,mode='RGB'):
    f=[x for x in glob.glob(f'{S}/{a}_1K*_{m}.*') if x[-3:] in('jpg','png')][0];return Image.open(f).convert(mode)
def arr(im,n=512):return np.asarray(im.resize((n,n),Image.LANCZOS),float)
def rata(x,mn,sd):return np.clip((x-x.mean())/max(x.std(),1e-6)*sd+mn,0,255)
def nr(a,nama,n=512,q=86,sd=34):
    N=arr(b(a,'NormalGL'),n);R=rata(arr(b(a,'Roughness','L'),n),128,sd);o=np.dstack([N[...,0],N[...,1],R]).astype('uint8');Image.fromarray(o).save(f'{D}/{nama}.webp',quality=q,method=6);print(nama,N[...,:2].std(),os.path.getsize(f'{D}/{nama}.webp'))
nr('Asphalt023S','jalan_n',512,88);nr('Plastic013B','cat',512);nr('Fabric061','kain',256);nr('Leather029','kulit',512)
c=np.dstack([rata(arr(b(a,'Color','L')),128,s) for a,s in(('Asphalt023S',42),('Asphalt028C',42),('Asphalt025C',34))]).astype('uint8');Image.fromarray(c).save(f'{D}/jalan_c.webp',quality=82,method=6);print(os.path.getsize(f'{D}/jalan_c.webp'))
