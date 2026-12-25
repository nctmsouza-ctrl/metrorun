# pinta y arma el escuadrón de City Point: CPf.py <ow|pl|ta|re0..re3> [c|h|a]
from fin import *; import pickle
B=dict(satura=.8,frio=(.62,.60,.66),calido=(1.0,.80,.62),surco=(.34,.22,.19),npolvo=.55,polvo=(.13,.115,.105),nchorro=.95,chorro=(.26,.20,.17),barro=(.028,.025,.024),vena=(.40,.42,.28))
Q=dict(
 pz=(dict(B,tinte=(1.0,.985,.96),satura=.6,luz=1.55,npolvo=.32,nchorro=.55,zbarro=1.5,nbarro=.35,hueso=(.46,.39,.28),oxido=(.06,.035,.02),nvena=1.5,f=1.2),120000,4096,.022,45000,2048),
 od=(dict(B,tinte=(.98,.95,.93),luz=1.5,mojado=.15,zbarro=5,nbarro=.7,hueso=(.40,.33,.23),oxido=(.05,.03,.02)),200000,4096,.024,0,0),
 ow=(dict(B,tinte=(.98,.95,.93),luz=1.5,mojado=.15,zbarro=5,nbarro=.7,hueso=(.40,.33,.23),oxido=(.05,.03,.02)),280000,4096,.024,80000,2048),
 pl=(dict(B,tinte=(1.0,.985,.96),satura=.6,luz=1.55,npolvo=.25,nchorro=.55,zbarro=4,nbarro=.45,hueso=(.46,.39,.28),oxido=(.06,.035,.02),nvena=1.5,f=1.2),240000,4096,.022,70000,2048),
 ta=(dict(B,tinte=(1.0,.985,.95),satura=.62,luz=1.62,npolvo=.75,polvo=(.27,.25,.22),nchorro=1.1,chorro=(.38,.33,.28),zbarro=7,nbarro=.75,hueso=(.40,.34,.25),oxido=(.05,.03,.02),carne=(.165,.034,.026),nvena=.5),300000,4096,.026,80000,2048),
 re=(dict(B,tinte=(1.0,.97,.94),satura=.68,luz=1.28,npolvo=.32,nchorro=.75,mojado=.22,f=3.2,zbarro=.5,nbarro=.35),90000,2048,.008,0,0))
n=sys.argv[1]; pal,t1,s1,r1,t2,s2=Q[n[:2]]; w=sys.argv[2] if len(sys.argv)>2 else 'cha'
if 'c' in w: hornea_todo(n+'_c',t1,s1,r1,pal)
if 'h' in w and t2: hornea_todo(n+'_h',t2,s2,.010,dict(pal) if n=='ta' else dict(pal,f=1.5) if n[0]=='p' else dict(pal,f=2.2,npolvo=.2,nchorro=.6))
if 'a' in w: arma(n,[n+'_c']+([n+'_h'] if t2 else []),pickle.load(open(n+'_x.pkl','rb')))
