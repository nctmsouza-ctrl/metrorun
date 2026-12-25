# el abanico del Pliegue: medidas compartidas por la escultura (GA.py) y el armado (rig/hace_g.py). Plano local: u hacia afuera, v hacia la cabeza, w hacia el vientre
import numpy as np, math
ANG=[15,41,67,93,119]; LAR=[54,53,49,45,40]; PIV=[(2.6,11),(3.4,6.5),(3.8,1.5),(3.8,-3.5),(3.2,-8.5)]; MED=.52; BORDE=.93; NB=5
DIR=np.array([(math.sin(math.radians(a)),math.cos(math.radians(a))) for a in ANG]); PIV=np.array(PIV,'f8'); LAR=np.array(LAR,'f8')
curva=lambda r:3.6*(np.asarray(r)/50)**2-1.5*np.sin(np.clip(np.asarray(r)/50,0,1)*math.pi)   # cuánto se ahueca hacia adelante
T_=np.array((0,.908,.418)); W_=np.array((0,.418,-.908)); O_=np.array((0,-4.,55.3))-W_*4.4   # marco en el cuerpo (frente +y)
def mundo(L,s=1): L=np.asarray(L,'f8'); return O_+np.outer(L[...,0].ravel()*s,(1,0,0))+np.outer(L[...,1].ravel(),T_)+np.outer(L[...,2].ravel(),W_)
def eje(i,n=30): r=np.linspace(0,LAR[i],n); return np.c_[PIV[i]+DIR[i]*r[:,None],curva(r)]
def campo(u,v):
    """para cada punto del plano: entre qué varillas cae, t (0..1 de una a otra), s (0..1 del largo)"""
    q=np.stack([u,v],-1); cr=[]; al=[]
    for i in range(NB): d=q-PIV[i]; cr.append(d[...,0]*DIR[i][1]-d[...,1]*DIR[i][0]); al.append((d*DIR[i]).sum(-1))   # cr>0: pasado hacia afuera
    k=np.zeros(u.shape,int)-1
    for i in range(NB-1): k=np.where((cr[i]>=0)&(cr[i+1]<0),i,k)
    fuera=k<0; k0=np.where(cr[0]<0,0,NB-2); kk=np.where(fuera,k0,k); cr=np.array(cr); al=np.array(al); ta=lambda A,j:np.take_along_axis(A,j[None],0)[0]
    a=np.abs(ta(cr,kk)); b=np.abs(ta(cr,kk+1)); t=np.where(fuera,np.where(cr[0]<0,0.,1.),a/(a+b+1e-9)); L0=LAR[kk]; L1=LAR[kk+1]; s=(ta(al,kk)*(1-t)+ta(al,kk+1)*t)/(L0*(1-t)+L1*t); return kk,t,s,fuera
