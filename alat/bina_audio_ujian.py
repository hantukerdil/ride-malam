"""Jana dua lagu ujian asal untuk radio/ (tiada rakaman luar). Guna: python3 alat/bina_audio_ujian.py ; perlukan ffmpeg."""
import numpy as np,subprocess,os
SR=22050;D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','radio')
f=lambda n:440*2**((n-69)/12)
def petik(n,d,v,c=.996):  # tali dipetik (Karplus-Strong)
    N=int(SR*d);p=int(SR/f(n));b=np.random.default_rng(n).uniform(-1,1,p);b=np.convolve(np.r_[b,b,b],np.ones(4)/4,'same')[p:2*p];o=np.zeros(N)
    for i in range(0,N,p):
        k=min(p,N-i);o[i:i+k]=b[:k];b=c*.5*(b+np.roll(b,1))
    return o*v
def tiup(n,d,v):  # seruling lembut dengan getaran
    t=np.arange(int(SR*d))/SR;ph=2*np.pi*np.cumsum(f(n)*(1+.006*np.sin(2*np.pi*5.2*t)*np.clip(t*3,0,1)))/SR;e=np.clip(t/.07,0,1)*np.clip((d-t)/.12,0,1);return v*e*(np.sin(ph)+.28*np.sin(2*ph)+.10*np.sin(3*ph))
def lagu(nama,tajuk,bpm,akord,melodi,irama):
    b=60/bpm;L=sum(x[1] for x in melodi);o=np.zeros(int(SR*(L*b+2.5)))
    def letak(s,t):
        i=int(t*b*SR);k=min(len(s),len(o)-i);o[i:i+k]+=s[:k]
    t=0
    for n,d in melodi:
        if n:letak(tiup(n,d*b*.96,.24),t)
        t+=d
    for i in range(int(L/irama)):
        a=akord[i%len(akord)];letak(petik(a[0]-12,b*irama*1.1,.5),i*irama)
        for j in range(1,irama):
            for q in a[1:]:letak(petik(q,b*1.5,.17),i*irama+j+.012*a.index(q));
    o=np.tanh(o*1.2);o/=abs(o).max()/.85;p=f'{D}/{nama}.mp3'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','48k','-metadata',f'title={tajuk}',p],input=(o*32000).astype('<i2').tobytes(),check=True);print(nama,round(len(o)/SR,1),'s',os.path.getsize(p))
Am,Dm,E7,G,C,F=(57,60,64),(62,65,69),(64,68,71),(55,59,62),(60,64,67),(53,57,60)
lagu('ujian-1','Ujian 1: Waltz Kabus',104,[Am,Am,Dm,Am,F,C,E7,Am],[(69,2),(71,1),(72,3),(74,2),(72,1),(69,3),(65,2),(69,1),(67,3),(68,2),(71,1),(69,3),(76,2),(74,1),(72,3),(77,1),(76,1),(74,1),(72,3),(69,2),(72,1),(67,3),(71,1.5),(68,1.5),(69,3)]*2,3)
lagu('ujian-2','Ujian 2: Lampu Kampung',88,[C,Am,F,G,C,Dm,G,C],[(67,1),(72,1),(74,1),(76,1),(76,1.5),(74,.5),(72,2),(69,1),(72,1),(74,1),(72,1),(74,3),(0,1),(76,1),(79,1),(76,1),(74,1),(74,1.5),(72,.5),(69,2),(71,1),(74,1),(72,1),(71,1),(72,3),(0,1)]*2,4)
