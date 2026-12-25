import sys; from horno import *
n,S,rel=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); A=alta(n); z=np.load(f'baja_{n}.npz'); m=z['m']
import os; LUZ=float(os.environ.get('LUZ',2.75)); FAN=n=='pg_a'
def mez(a,b,t): return a+(np.asarray(b)-a)*np.clip(t,0,1)[:,None]
def piel(P,c,ao,N,cr,hu,ca,k1,k2):
    """color por materia. hu hueso, ca carne viva; k1 filo fino, k2 forma grande; cr relieve"""
    lum=c.mean(1); su=np.clip(-k1*.9,0,1); fi=np.clip(k1*.8-.12,0,1); b=rui(P*.10+50); m=rui(P*.33+60)+.5*rui(P*.8+61); cho=rui(P*([.12,.75,.75] if FAN else [.75,.75,.07])+30)+.5*rui(P*[2.1,2.1,.2]+31)   # cho: chorreos que bajan
    hon=np.clip(1-ao,0,1)
    # --- piel muerta: gris hueso en los lomos, morada y ocre por zonas, venas, mugre en los pliegues
    p=c*(.80+.34*cr)[:,None]*(.55+.45*ao)[:,None]; g=p.mean(1,keepdims=True); p=(g+(p-g)*.70)*np.array((1.0,.985,.95))*LUZ
    v=np.clip(lum*7-.3,0,1); ve=grieta(P*[1,1,.8],.26,17,11)*np.clip(rui(P*.12+50)*2+.5,0,1)*v; vf=grieta(P,.8,27,8)*np.clip(rui(P*.17+3)*2.4+.1,0,1)*v
    p=p*(1-ve[:,None]*np.array((.55,.50,.26)))*(1-vf[:,None]*np.array((.10,.42,.36)))
    p=p*mez(np.ones_like(p),(.74,.60,.80),b*2.2)*mez(np.ones_like(p),(1.06,.90,.66),-b*2.2)*mez(np.ones_like(p),(.70,.62,.52),m*1.3-.25)
    p=mez(p,p*(1.42,1.36,1.24)+.012,fi*.75); p=mez(p,p*(.44,.23,.19),su*.8+np.clip(-cr*.5,0,.4)); p=mez(p,p*(.42,.34,.27),(cho*1.6-.55)*.75)
    po=(0 if FAN else 1)*np.clip(N[:,2]*1.5-.55,0,1)*np.clip(.55+m*.9,0,1); p=mez(p,(.30,.245,.18),po*.38*(ao>.3))   # polvo de la calle sobre lo que mira al cielo
    ba=np.clip(1-P[:,2]/6.0+m*.35,0,1)*(P[:,2]<9)*(0 if FAN else 1); p=mez(p,(.105,.080,.058),ba*.55)                 # barro en las manos
    ru=.70-.10*cr+.12*np.clip(m,0,1)+.16*po-.14*ve-.10*fi
    # --- hueso y asta: marfil sucio, óxido en las grietas, puntas gastadas
    t=np.clip(lum/.20,0,1.3); gr=fisura(P); ve2=rui(P*[2.6,2.6,.5]+5)
    h=np.array((.47,.385,.255))*(.42+.62*t+.10*ve2)[:,None]; h=mez(h,h*(.80,.62,.42),.5+b*1.2+m*.5-.35); h=mez(h,(.060,.036,.020),gr*.85+su*.9+hon**2*.55); h=mez(h,(.115,.060,.030),(cho*1.5-.25)*.72); h=mez(h,(.62,.55,.42),fi*.62); h=h*(1+.16*cr)[:,None]
    rh=.62+.16*gr-.20*fi+.10*np.clip(m,0,1)
    # --- carne viva: rojo hondo, fibra pálida, grasa y coágulo, mojada
    fb=rui(P*[.5,2.4,2.4]+13)+.5*rui(P*[1.1,5.5,5.5]+14); x=np.array((.30,.032,.020))*(.55+.9*np.clip(lum*4,0,1.2))[:,None]; x=mez(x,(.46,.17,.105),fb*.9-.05); x=mez(x,(.50,.36,.18),(rui(P*.55+80)*2.4-.95)*.7); x=mez(x,(.045,.006,.007),su*.9+(-m*1.2-.35)*.8+hon*.55); x=mez(x,x*(1.5,1.15,1.05),fi*.5); x=mez(x,x*(.45,.3,.4),grieta(P,.5,90,9)*.7)
    rc=.30+.14*np.clip(fb,-1,1)+.10*np.clip(m,0,1)
    q=p*(1-ca)[:,None]+x*ca[:,None]; q=q*(1-hu)[:,None]+h*hu[:,None]; r=(ru*(1-ca)+rc*ca)*(1-hu)+rh*hu
    # sangre seca donde la piel se rompe contra el hueso o la carne
    bo=np.clip(4*hu*(1-hu)+4*ca*(1-ca)*(1-hu),0,1); q=mez(q,(.085,.013,.010),bo*np.clip(.65+m,0,1)*.85); r=r-.22*bo
    return q,np.clip(r,.16,.95),hu+(1-hu)*ca*.5
c,nr,o=hornea(A,z['v'][m],z['i'],z['uv'],z['N'][m],S,rel,1,piel,tajo=2); np.savez(f'mapa_{n}.npz',c=c,n=nr,o=o)
