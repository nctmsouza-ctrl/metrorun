# zancuda.json y porton.json (los escriben ZF.py y PF.py) -> js/juego/bestias-huesos.js. Uso: python3 huesos.py <ruta del .js>
import json,re,sys
f=sys.argv[1]; s=open(f,encoding='utf8').read()
n=lambda v:[(lambda x:int(x) if x==int(x) else x)(round(a,3)+0.0) for a in v]
for k in('zancuda','porton'):
    d=json.load(open(k+'.json')); q=[json.dumps([a,b,n(c)],separators=(',',':')) for a,b,c in d['H']]; H='H:['+',\n'.join(','.join(q[i:i+30]) for i in range(0,len(q),30))+']' # líneas cortas: lo pide npm run check
    i=s.index('\n'+k+':{'); a=s.index('H:[',i); b=s.index(']]]',a); s=s[:a]+H+s[b+3:]
    L='luz:{'+','.join(f'{q}:{{p:{json.dumps(n(o["p"]),separators=(",",":"))},r:{o["r"]},hueso:{json.dumps(o["hueso"])}}}' for q,o in d['luz'].items())+'}'; a=s.index('luz:{',i); b=s.index('}}',a); s=s[:a]+L+s[b+2:]
open(f,'w',encoding='utf8').write(s)
