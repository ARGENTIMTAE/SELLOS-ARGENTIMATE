# Placa final 1080x1920, 6 s, 24 fps. Logo original sin modificar (escala 1:1).
import subprocess, numpy as np, math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R=os.path.dirname(os.path.abspath(__file__))+'/..'
W,H,FPS,DUR=1080,1920,24,6.0
out=sys.argv[1] if len(sys.argv)>1 else R+'/produccion/placa-final/placa_final.mp4'
rng=np.random.default_rng(7)
# papel crema con grano
base=np.ones((H,W,3))*np.array([246,239,227])
n1=Image.fromarray((rng.random((H//4,W//4))*255).astype('uint8')).resize((W,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
n2=rng.normal(0,1,(H,W))
paper=base+ (np.asarray(n1)[...,None]/255-0.5)*14 + n2[...,None]*3.2
yy,xx=np.mgrid[0:H,0:W]; vig=1-0.10*(((xx-W/2)/(W/2))**2+((yy-H*0.45)/(H/1.6))**2)
paper=np.clip(paper*vig[...,None],0,255)
glow=np.array([255,236,196])
logo=Image.open(R+'/recursos/logo/logo_vertical.png').convert('RGBA')
F=lambda w,s: ImageFont.truetype(f'{R}/herramientas/fuentes/kanit-{w}.ttf',s)
lines=[('Esta Navidad,',F(300,58),(0,48,122),2.0),('que nunca te falte',F(300,58),(0,48,122),2.45),('un motivo para compartir.',F(400,62),(0,48,122),2.9),('Feliz Navidad',F(200,48),(138,106,46),4.0)]
ys=[1130,1205,1285,1430]
parts=[(rng.random()*W,rng.random()*H,rng.random()*2+1,rng.random()*6.28,rng.random()*0.4+0.1) for _ in range(70)]
def ease(t): t=min(max(t,0),1); return t*t*(3-2*t)
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-preset','slow',out],stdin=subprocess.PIPE)
for i in range(int(DUR*FPS)):
    t=i/FPS
    g=1-ease(t/1.2)
    frame=paper*(1-g)+ (paper*0.3+glow*0.7)*g
    im=Image.fromarray(frame.astype('uint8')).convert('RGBA')
    # partículas doradas suaves
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    for (x,y,r,ph,a) in parts:
        yy_=(y-t*18)%H; xx_=x+math.sin(t*0.6+ph)*10
        al=int(255*a*(0.5+0.5*math.sin(t*1.3+ph)))
        d.ellipse([xx_-r,yy_-r,xx_+r,yy_+r],fill=(214,170,90,al))
    im.alpha_composite(lay.filter(ImageFilter.GaussianBlur(1.2)))
    # logo: fundido + leve desplazamiento (sin escalar el píxel del logo)
    la=ease((t-0.8)/1.2)
    if la>0:
        L=logo.copy(); a=L.getchannel('A').point(lambda v:int(v*la)); L.putalpha(a)
        im.alpha_composite(L,((W-L.width)//2,int(470+ (1-la)*24)))
    d=ImageDraw.Draw(im)
    for (txt,f,col,t0),y in zip(lines,ys):
        a=ease((t-t0)/0.8)
        if a<=0: continue
        tl=Image.new('RGBA',(W,140),(0,0,0,0)); dd=ImageDraw.Draw(tl)
        w=dd.textlength(txt,font=f); dd.text(((W-w)/2,20),txt,font=f,fill=col+(int(255*a),))
        im.alpha_composite(tl,(0,int(y-20+(1-a)*14)))
    # fundido a negro suave al final no: queda en crema
    p.stdin.write(im.convert('RGB').tobytes())
p.stdin.close(); p.wait(); print('ok',out)
