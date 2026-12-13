def rng_h(a,b): return (Hh>=a)&(Hh<=b)
G={}
if name=='atleta': G['main']=rng_h(8,40)&(S>.45)&(Z<1.38)&(Z>.25)
if name=='ingeniero': G['main']=rng_h(24,70)&(S>.2)&(Z<1.42)&(Z>.72)
if name=='medica': G['main']=rng_h(90,175)&(S>.25)&(Z<1.4);G['alt']=(S<.2)&(V>.45)&(Z>.9)&(Z<1.4)
if name=='veterinario': G['main']=rng_h(160,205)&(S>.25)&(Z<1.42)
if name=='grafitera': G['main']=(Z>0.45)&(Z<1.4)&(Y>-0.2)&~(rng_h(15,45)&(S>.3)&(V>.2))&~((V>.5)&(S<.15)&(np.abs(X)<.03))
if name=='cantante': G['main']=rng_h(285,345)&(S>.3)&(Z<1.42)&(Z>.8);G['alt']=(S<.2)&(V>.5)&(Z>.95)&(Z<1.4)
C3={'atleta':('#8f4519',None),'ingeniero':('#85702c',None),'medica':('#2a5a42','#b3b0a2'),'veterinario':('#1f5760',None),'grafitera':('#4b4f44',None),'cantante':('#8a2d70','#a19e95')}
C4={'atleta':('#24262a',None),'ingeniero':('#2a2b2e',None),'medica':('#dfe3dc','#f0f1ec'),'veterinario':('#14323a',None),'grafitera':('#d6d1c3',None),'cantante':('#1d1e22','#ebe8e2')}
cm,ca_=(C3 if TIER==3 else C4)[name]
SKIP={(3,'grafitera'),(4,'cantante')}
if (TIER,name) not in SKIP: setc(G['main'],cm,{(4,'grafitera'):.2,(4,'ingeniero'):.25,(4,'medica'):.45}.get((TIER,name),1.0))
if 'alt' in G and ca_ and (TIER,name) in {(3,'cantante')}: setc(G['alt'],ca_)
if TIER==4: setc(legs&(S<.35)&(V<.75)&~G['main'],'#25272b')
