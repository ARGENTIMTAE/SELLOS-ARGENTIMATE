# Ambiente sintetizado de la escena 1 (mañana de verano en Rosario). 48 kHz estéreo.
import numpy as np, sys
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
sr=48000; D=float(sys.argv[2]) if len(sys.argv)>2 else 9.0; N=int(sr*D); t=np.arange(N)/sr
rng=np.random.default_rng(1)
def bp(x,lo,hi,o=4): return sosfilt(butter(o,[lo,hi],'bandpass',fs=sr,output='sos'),x)
def lp(x,f,o=4): return sosfilt(butter(o,f,'lowpass',fs=sr,output='sos'),x)
def hp(x,f,o=4): return sosfilt(butter(o,f,'highpass',fs=sr,output='sos'),x)
def env(a,b,fade=0.3):
    e=np.clip((t-a)/fade,0,1)*np.clip((b-t)/fade,0,1); return e
L=np.zeros(N); R=np.zeros(N)
# chicharras: banda 4–7 kHz con pulsos rápidos y oleadas lentas (dos grupos, izq/der)
for side,ph,f in ((0,0.0,43),(1,1.7,51)):
    x=bp(rng.normal(0,1,N),4200,6800)
    puls=(0.55+0.45*np.sign(np.sin(2*np.pi*f*t)))*0.6+0.4
    wave=0.5+0.5*np.sin(2*np.pi*0.18*t+ph)
    y=x*puls*wave*0.010
    if side==0: L+=y; R+=y*0.4
    else: R+=y; L+=y*0.4
# más presencia de chicharras en el plano 1.3 (ventana)
boost=env(5.8,D+1,0.6)*0.8+1
L*=boost; R*=boost
# pájaros: gorriones (barridos breves)
for tc,fq,pan in [(0.9,4200,0.3),(1.15,4600,0.3),(2.4,3900,0.8),(5.1,4400,0.2),(6.6,4100,0.7),(6.8,4700,0.7),(7.9,4300,0.4)]:
    for k in range(rng.integers(2,4)):
        a=tc+k*0.09; d=0.06
        m=(t>=a)&(t<a+d); tt=t[m]-a
        ch=np.sin(2*np.pi*(fq*tt+ 9000*tt**2*(1 if k%2 else -1)))*np.sin(np.pi*tt/d)**2*0.018
        L[m]+=ch*(1-pan); R[m]+=ch*pan
# pava: soplido que crece (0.6–3.4 s) y silbido muy suave al final del plano
hiss=hp(rng.normal(0,1,N),2500)*0.012*np.clip((t-0.6)/2.4,0,1)*env(0.6,3.4,0.35)
whist=np.sin(2*np.pi*(1750+30*np.sin(2*np.pi*5*t))*t)*0.010*np.clip((t-2.3)/0.8,0,1)*env(2.3,3.35,0.25)
L+=hiss*0.9+whist*0.8; R+=hiss+whist
# agua sobre la yerba (3.1–4.2 s): ruido filtrado con burbujeo
pour=bp(rng.normal(0,1,N),700,2600)*(0.6+0.4*np.abs(np.sin(2*np.pi*13*t+np.sin(2*np.pi*3*t))))
pour*=0.030*env(3.15,4.25,0.15)
L+=pour; R+=pour*0.9
# tono de habitación cálido
room=lp(rng.normal(0,1,N),400)*0.004; L+=room; R+=room
st=np.stack([L,R],1); st/=max(1e-9,np.abs(st).max())/0.5
wavfile.write(sys.argv[1],sr,(st*32767).astype(np.int16)); print('ok')
