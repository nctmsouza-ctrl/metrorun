# proyecciones ortogonales con cuadrícula de 0,1 m para ubicar huesos
import numpy as np,sys
from PIL import Image,ImageDraw
def orto(partes,vistas,esc,sale,marcas=()):
    Vs=[];Ns=[]
    for p in partes:
        z=np.load(f'/root/w/alta_{p}.npz');Vs.append(z['P']/20);Ns.append(z['N'])
    V=np.vstack(Vs);N=np.vstack(Ns);ims=[]
    for a,b,c,sg in vistas: # eje horizontal, vertical, profundidad, signo hacia la cámara
        lo=V.min(0)-.1;hi=V.max(0)+.1;W=int((hi[a]-lo[a])*esc);H=int((hi[b]-lo[b])*esc)
        x=((V[:,a]-lo[a])*esc).astype(int);y=((hi[b]-V[:,b])*esc).astype(int);d=V[:,c]*sg
        o=np.argsort(d);I=np.zeros((H,W,3),'u1');L=np.clip(.35+.65*(N[:,c]*sg)*.7+.3*N[:,b],0.05,1)
        for dx in(0,1):
            for dy in(0,1):I[np.clip(y[o]+dy,0,H-1),np.clip(x[o]+dx,0,W-1)]=(L[o,None]*[235,220,205]).astype('u1')
        im=Image.fromarray(I);D=ImageDraw.Draw(im)
        for g in np.arange(np.ceil(lo[a]*10)/10,hi[a],.1):
            X=(g-lo[a])*esc;D.line([(X,0),(X,H)],fill=(0,120,200) if abs(g*2-round(g*2))<.01 else (40,60,80));D.text((X+1,H-12),f'{g:.1f}',fill=(255,255,0))
        for g in np.arange(np.ceil(lo[b]*10)/10,hi[b],.1):
            Y=(hi[b]-g)*esc;D.line([(0,Y),(W,Y)],fill=(0,120,200) if abs(g*2-round(g*2))<.01 else (40,60,80));D.text((1,Y),f'{g:.1f}',fill=(255,255,0))
        for n,p in marcas:
            X=(p[a]-lo[a])*esc;Y=(hi[b]-p[b])*esc;D.ellipse([X-4,Y-4,X+4,Y+4],fill=(255,0,0));D.text((X+5,Y-5),n,fill=(0,255,0))
        ims.append(im)
    S=Image.new('RGB',(sum(i.width for i in ims)+8*len(ims),max(i.height for i in ims)));x=0
    for i in ims:S.paste(i,(x,0));x+=i.width+8
    S.save(sale,quality=88)
F=(0,2,1,1);LD=(1,2,0,1);AR=(0,1,2,1)
if __name__=='__main__':
    orto(['ow_c','ow_h'],[F,LD,AR],430,'/tmp/r_ow.jpg');orto(['pl_c','pl_h'],[F,LD],480,'/tmp/r_pl.jpg');orto(['ta_c','ta_h'],[F,LD],400,'/tmp/r_ta.jpg');orto(['re0_c'],[F,LD,AR],1100,'/tmp/r_re.jpg')
