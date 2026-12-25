# El Ovillo: la cadena del espinazo (toda en el plano yz), cómo se cierra en rueda y dónde va cada placa. Lo usan OE.py (placas) y rig/hace_o.py; el juego repite la misma cuenta con ANG
import numpy as np, math
NO=['cola4','cola3','cola2','cola1','cola0','cadera','lomo','pecho','cuello0','cuello1','cuello2','ca']   # de la punta del faldón a la coronilla
# articulaciones (y,z): PT[i] es el comienzo del hueso i mirado hacia la cabeza; el último es la coronilla
PT=np.array([(-27.5,1.8),(-20.5,4.4),(-19.2,12.6),(-19.2,21.0),(-18.0,29.4),(-14.0,37.0),(-7.5,43.5),(-2.5,51.0),(12.5,58.6),(16.4,59.6),(19.6,59.2),(22.6,57.6),(29.6,65.2)],'f8')
SEG=PT[1:]-PT[:-1]; LAR=np.linalg.norm(SEG,axis=1); BE=np.degrees(np.unwrap(np.arctan2(SEG[:,1],SEG[:,0])))   # dirección en reposo
TOT=348.
lo,hi_=8.,40.
for _ in range(60):
    r=(lo+hi_)/2; s=np.degrees(2*np.arcsin(np.minimum(1,LAR/2/r))).sum()
    if s>TOT: lo=r
    else: hi_=r
RHO=r; DA=np.degrees(2*np.arcsin(LAR/2/RHO)); AL=np.r_[0,np.cumsum(DA)]                                  # ángulo de cada nudo en la rueda
A0=0.; nud=lambda a:np.array((-math.cos(math.radians(a)),math.sin(math.radians(a))))*RHO                 # de la punta de la cola (adelante abajo) por atrás y arriba hasta la cabeza
i5=NO.index('cadera'); AL=AL-AL[i5]+20.                                                                   # la cadera queda atrás
PB=np.array([nud(a) for a in AL]); SB=PB[1:]-PB[:-1]; GA=np.degrees(np.unwrap(np.arctan2(SB[:,1],SB[:,0]))); GA+=360*round((BE[i5]-GA[i5])/360)
GIR=GA-BE                                                                                                 # cuánto gira cada hueso en el mundo (alrededor de x) para cerrar la rueda
def Rx(g): g=math.radians(g); c,s=math.cos(g),math.sin(g); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def cerrada(i): R=Rx(GIR[i]); return R,np.r_[0,PB[i]]-R@np.r_[0,PT[i]]                                   # reposo -> rueda, del hueso i
REL={NO[i]:round(float(GIR[i]-GIR[i-1] if i>i5 else GIR[i]-GIR[i+1] if i<i5 else 0),2) for i in range(len(NO))}   # giro de cada uno respecto de su padre
# placas: (nombre, hueso, centro, ejes [ancho, hacia el borde libre, afuera], ancho, largo, curvas)
PL=[]; NF=11; RO=RHO+7.6; dA=360/NF; une=lambda v:np.array(v,'f8')/np.linalg.norm(v)
def slot(nom,ang,x,ro,nx,cae,W,L,Rxx,Ry,alza=7.,base=None):
    g=math.radians(ang); ra=np.array((0,-math.cos(g),math.sin(g))); ta=-np.array((0,math.sin(g),math.cos(g)))   # ta: hacia la cola
    n=une(ra*math.sqrt(max(0,1-nx*nx))+np.array((nx,0,0))); ab=np.cross(n,ta); ab*=np.sign(ab@(-ra) if abs(nx)>.2 else 1) or 1; y=une(ta*math.cos(cae)+ab*math.sin(cae)); y=une(y-n*(y@n))
    q=math.radians(alza); y,n=y*math.cos(q)+n*math.sin(q),n*math.cos(q)-y*math.sin(q); c=np.array((x,0,0))+ra*ro
    if x<0: pass
    j=int(np.clip(np.searchsorted(AL,ang if base is None else base)-1,0,len(NO)-1)); R,t=cerrada(j); xx=np.cross(y,n); M=np.stack([xx,y,n],1)
    PL.append(dict(n=nom,h=NO[j],i=j,c=R.T@(c-t),M=R.T@M,cb=c,Mb=M,W=W,L=L,Rx=Rxx,Ry=Ry))
for f in range(NF):
    an=AL[0]+8+(f+.5)*(TOT-6)/NF; t=f/(NF-1); punta=np.interp(f,[0,1,2],[.62,.86,1]); cab=np.interp(f,[NF-2,NF-1],[1,.80]); k=punta*cab
    slot(f'e{f}c',an,0,RO,0,0,17.5*k*(.92 if f==NF-1 else 1),19.5*(.86 if f in(0,NF-1) else 1),15,26)
    for s,l in((1,'R'),(-1,'L')):
        if f==NF-1: slot(f'e{f}{l}a',an-5,s*9.6,RO-4.2,s*.66,.62,9.6,14.5,12,24,3.,base=an); continue   # la de la cabeza es un gorro: la cara queda libre
        slot(f'e{f}{l}a',an-4,s*12.4*k**.5,RO-3.0,s*.60,.55,13.5*k,18.5*(.8 if f==0 else 1),15,30,base=an)
        if f not in(7,8): slot(f'e{f}{l}b',an-8,s*16.4*k**.4,RO-10.2,s*.965,.95,12.*k,17*(.75 if f==0 else 1),26,60,5.,an)
        if f in(2,4,6,9): slot(f'e{f}{l}d',an-9,s*17.3*k**.4,RO-17.0,s*.99,1.25,8.6*k,12.5,30,60,4.,an)
if __name__=='__main__':
    print('radio',round(RHO,2),'afuera',round(RO,2),'placas',len(PL)); print({k:v for k,v in zip(NO,LAR.round(1))}); print('reposo',BE.round(0)); print('giro',REL)
    V=[];F=[];o=0; import sys
    for cer in(0,1):
        for p in PL:
            g=np.linspace(-1,1,9); a,b=np.meshgrid(g,g,indexing='ij'); an=np.interp(b,[-1,-.6,.1,.6,1],[.55,.8,1,.86,.25]); x=a*an*p['W']/2; y=b*p['L']/2; z=-x*x/2/p['Rx']-y*y/2/p['Ry']; q=np.stack([x,y,z],-1).reshape(-1,3); c,M=(p['cb'],p['Mb']) if cer else (p['c'],p['M']); q=q@M.T+c+np.array((0,0 if not cer else 62,0 if not cer else 26)); V.append(q)
            for i in range(8):
                for j in range(8): e=o+i*9+j; F+=[(e,e+9,e+1),(e+1,e+9,e+10)]
            o+=81
    P=np.concatenate(V).astype('f4'); np.c_[P[:,0],P[:,2],-P[:,1]].astype('f4').tofile('/tmp/v_ov.p'); np.array(F,'u4').tofile('/tmp/v_ov.f'); import json,subprocess
    ang=[(-90,12,150,0,30,-15),(-140,25,160,0,30,-15),(0,15,130,0,30,-15),(180,20,130,0,30,-15)]; json.dump(dict(ang=ang,w=760,h=560),open('/tmp/v_ov.json','w')); subprocess.run(['node','/root/w/vista.cjs','ov'],capture_output=True)
    from PIL import Image; I=[Image.open(f'/tmp/v_ov_{i}.jpg') for i in range(4)]; w,h=I[0].size; S=Image.new('RGB',(w*2,h*2)); [S.paste(m,(i%2*w,i//2*h)) for i,m in enumerate(I)]; S.save('/tmp/v_ov.jpg',quality=88)
