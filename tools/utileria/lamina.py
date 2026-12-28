# Junta las fotos de los modelos de arma.mjs en tres láminas de 4 columnas (color, relieve y aspereza/metal/sombra). Uso: python3 tools/utileria/lamina.py <carpeta>
import json,sys,glob,os
from PIL import Image,ImageEnhance
aqui=os.path.dirname(os.path.abspath(__file__));L=json.load(open(aqui+"/lista.json"));sale=aqui+"/../../img/tex/utileria";os.makedirs(sale,exist_ok=True)
# marcas y calcomanías que traen los modelos: se tapan con el tono de su orilla (cajas en fotos de 800 px)
TAPA={"Television_01":[(296,552,375,573),(401,584,417,662),(665,37,690,94)],"CashRegister_01":[(610,341,624,414),(707,249,735,301),(136,384,232,428),(155,267,183,295)],"vintage_microwave":[(34,188,110,205)],"wall_clock":[(196,476,240,516)],"electric_stove":[(529,770,539,793)]}
def tapa(I,m):
    for b in TAPA.get(m,[]):
        x0,y0,x1,y1=[round(v*I.width/800) for v in b];o=[I.getpixel((x,y)) for x in range(x0,x1,3) for y in (y0,y1)]+[I.getpixel((x,y)) for y in range(y0,y1,3) for x in (x0,x1)]
        I.paste(tuple(sorted(c[e] for c in o)[len(o)//2] for e in range(3)),(x0,y0,x1,y1))
    return I
# el sillón viene dorado y tallado: apagado, queda como fierro esmaltado viejo
def apaga(I,m):
    return ImageEnhance.Brightness(ImageEnhance.Color(I).enhance(0.18)).enhance(0.82) if m=="BarberShopChair_01" else I
for k,n,q in (("diff","color",86),("nor_gl","relieve",88),("arm","arm",84)):
    A=Image.new("RGB",(2048,512*((len(L)+3)//4)),(128,128,255) if k=="nor_gl" else (128,128,128))
    for i,(m,_,_,_,*q2) in enumerate(L):
        F=[f for f in glob.glob(f"{sys.argv[1]}/{m}/textures/*{q2[1] if len(q2)>1 else ""}_{k}_1k.jpg") if "glass" not in f]
        I=tapa(Image.open(F[0]).convert("RGB"),m);A.paste((apaga(I,m) if k=="diff" else I).resize((512,512),Image.LANCZOS),(i%4*512,i//4*512))
    if k=="arm":A=A.resize((A.width//2,A.height//2),Image.LANCZOS) # aspereza y metal no necesitan más, y la tarjeta lo agradece
    A.save(f"{sale}/{n}.webp",quality=q,method=6);print(n,os.path.getsize(f"{sale}/{n}.webp")//1024,"KB")
