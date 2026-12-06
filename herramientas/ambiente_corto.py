# Ambiente sintetizado del corto completo (59,2 s). Tiempos según el montaje final.
import numpy as np, sys
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
sr=48000; D=59.4; N=int(sr*D); t=np.arange(N)/sr; rng=np.random.default_rng(2)
def bp(x,lo,hi,o=4): return sosfilt(butter(o,[lo,hi],'bandpass',fs=sr,output='sos'),x)
def lp(x,f,o=4): return sosfilt(butter(o,f,'lowpass',fs=sr,output='sos'),x)
def hp(x,f,o=4): return sosfilt(butter(o,f,'highpass',fs=sr,output='sos'),x)
def win(a,b,f=0.3): return np.clip((t-a)/f,0,1)*np.clip((b-t)/f,0,1)
L=np.zeros(N); R=np.zeros(N)
def add(y,pan=0.5): 
    global L,R; L+=y*(1-pan)*2*0.5+y*0.5*(1-abs(pan-0.5)); R+=y*pan*2*0.5+y*0.5*(1-abs(pan-0.5))
noise=lambda: rng.normal(0,1,N)
# E1 (0–8.6): base del archivo de la escena 1
sr1,e1=wavfile.read(sys.argv[2]); e1=e1.astype(float)/32768; n1=min(len(e1),int(8.6*sr))
f1=np.clip((8.6-np.arange(n1)/sr)/0.5,0,1)
L[:n1]+=e1[:n1,0]*f1*0.9; R[:n1]+=e1[:n1,1]*f1*0.9
# chicharras de verano (E2 y E6)
def cicadas(a,b,amp):
    for ph,f,pan in ((0,43,0.2),(1.7,51,0.8)):
        x=bp(noise(),4200,6800); puls=(0.55+0.45*np.sign(np.sin(2*np.pi*f*t)))*0.6+0.4
        add(x*puls*(0.5+0.5*np.sin(2*np.pi*0.18*t+ph))*amp*win(a,b,0.6),pan)
cicadas(8.2,17.4,0.006); cicadas(44.0,53.6,0.009)
# murmullo de gente (E2, montaje, E6 suave)
def murmur(a,b,amp,lo=250,hi=1600):
    env=lp(np.abs(noise()),4)*3; y=bp(noise(),lo,hi)*np.clip(env,0,2)
    add(y*amp*win(a,b,0.5),0.45); add(bp(noise(),lo,hi)*np.clip(lp(np.abs(noise()),3)*3,0,2)*amp*0.8*win(a,b,0.5),0.6)
murmur(8.2,17.3,0.010); murmur(42.4,44.4,0.007); murmur(47.0,53.4,0.004,200,1200)
# chapoteos (patio)
for tc in np.arange(8.6,11.4,0.37)+rng.random(8)*0.15:
    d=0.18; m=(t>=tc)&(t<tc+d); tt=t[m]-tc
    y=np.zeros(N); y[m]=rng.normal(0,1,m.sum())*np.exp(-tt*22); add(bp(y,800,4500)*0.05,0.75)
# tintineo de cubiertos y copas
def clink(tc,amp,f0=2600,pan=0.5):
    m=(t>=tc)&(t<tc+0.9); tt=t[m]-tc; y=np.zeros(N)
    y[m]=sum(np.sin(2*np.pi*f0*k*tt)*np.exp(-tt*(6+3*k))/k for k in (1,1.47,2.09,2.76)); add(y*amp,pan)
for tc in [12.1,13.4,14.9,15.6,16.5]: clink(tc,0.010,2400+rng.random()*900,rng.random())
clink(38.55,0.030,3100,0.5); clink(38.58,0.022,3500,0.45)   # brindis
# Madrid: viento de invierno amortiguado (E3)
w=lp(noise(),380)*(0.6+0.4*np.sin(2*np.pi*0.12*t)); add(w*0.035*win(17.2,26.4,0.8),0.5)
# tono de videollamada (E3) y voces lejanas por el teléfono (E3, montaje)
for k,tc in enumerate(np.arange(20.5,22.9,0.75)):
    for j,f in enumerate((659.3,784.0)):
        m=(t>=tc+j*0.17)&(t<tc+j*0.17+0.15); tt=t[m]-(tc+j*0.17); y=np.zeros(N); y[m]=np.sin(2*np.pi*f*tt)*np.sin(np.pi*tt/0.15); add(y*0.012,0.65)
def phone_voices(a,b,amp):
    env=np.clip(lp(np.abs(noise()),5)*3.5,0,2); add(bp(noise(),600,2800)*env*amp*win(a,b,0.2),0.65)
phone_voices(23.4,26.2,0.012); phone_voices(39.2,40.9,0.008)
# papel kraft, tijera y lápiz (E4) + cinta en el montaje
def rustle(a,b,amp):
    spikes=(rng.random(N)<0.004)*rng.random(N)*3; y=hp(noise()*0.3+spikes,2500)*lp(np.abs(noise()),8)*4
    add(y*amp*win(a,b,0.15),0.4)
rustle(26.3,29.0,0.020); rustle(29.6,30.6,0.010); rustle(40.9,42.4,0.014)
for tc in (28.5,28.85):
    m=(t>=tc)&(t<tc+0.06); y=np.zeros(N); y[m]=rng.normal(0,1,m.sum())*np.exp(-(t[m]-tc)*60); add(hp(y,3000)*0.08,0.7)
pen=bp(noise(),3000,6500)*(0.5+0.5*np.abs(np.sin(2*np.pi*9*t)))*win(32.7,34.0,0.1); add(pen*0.012,0.6)
# la pava silba (montaje)
hiss=hp(noise(),2500)*0.010*win(34.2,35.9,0.2)
wh=np.sin(2*np.pi*(1850+40*np.sin(2*np.pi*5*t))*t)*0.014*win(34.4,35.85,0.25)
add(hiss+wh,0.5)
pour=bp(noise(),700,2600)*(0.6+0.4*np.abs(np.sin(2*np.pi*13*t+np.sin(2*np.pi*3*t))))*0.020*win(35.9,37.4,0.15); add(pour,0.5)
# golpe en la puerta y bisagra (E6)
for tc in (43.72,43.95,44.16):
    m=(t>=tc)&(t<tc+0.25); tt=t[m]-tc; y=np.zeros(N)
    y[m]=(np.sin(2*np.pi*110*tt)+0.5*np.sin(2*np.pi*190*tt))*np.exp(-tt*28)+rng.normal(0,1,m.sum())*np.exp(-tt*80)*0.3
    add(lp(y,1500)*0.09,0.5)
cr=(np.sin(2*np.pi*(420+180*np.sin(2*np.pi*1.3*t))*t)*0.4+bp(noise(),300,1200))*win(44.35,45.2,0.15); add(cr*0.006,0.4)
# pájaros afuera (E6)
for tc,fq in [(45.0,4300),(45.2,4700),(46.6,4100),(48.9,4500),(49.1,4200),(51.3,4600)]:
    for k2 in range(3):
        a=tc+k2*0.09; m=(t>=a)&(t<a+0.06); tt=t[m]-a; y=np.zeros(N)
        y[m]=np.sin(2*np.pi*(fq*tt+9000*tt**2*(1 if k2%2 else -1)))*np.sin(np.pi*tt/0.06)**2; add(y*0.010,0.3)
# tono de habitación
add(lp(noise(),400)*0.003,0.5)
# nivelación por escena (ganancias lineales con rampas suaves)
segs=[(0,8.2,0.30),(8.2,17.2,2.6),(17.2,26.2,2.6),(26.2,34.2,1.0),(34.2,43.6,1.2),(43.6,53.2,3.2),(53.2,D,2.0)]
g=np.zeros(N)
for a0,b0,gg in segs: g+=gg*np.clip((t-a0)/0.3+0.5,0,1)*np.clip((b0-t)/0.3+0.5,0,1)
st=np.stack([L*g,R*g],1); st*=np.clip((D-0.2-t)/1.5,0,1)[:,None]
st/=max(1e-9,np.abs(st).max())/0.5
wavfile.write(sys.argv[1],sr,(st*32767).astype(np.int16)); print('ok')
