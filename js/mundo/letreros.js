/* Metrorunners · js/mundo/letreros.js — qué dice cada letrero y los avisos rotos. Nunca una marca: solo el rubro, y siempre el del local que tiene debajo.
   letLista: mira lo que ya dice ese mismo local, para no poner LIBRERIA arriba y REPUESTOS abajo. avisoPone: tela o papel impreso que el viento rajó, con los fierros atrás.
   Solo dibujo. Las letras se arman en letrasPone (maipu-citypoint.js). Script clásico: va antes de maipu-citypoint.js. */
"use strict";
const LET_RUBRO={
  soda:["CAFE","PAN","SCHOP","PIZZAS","COMPLETOS","EMPANADAS","COLACIONES"],casino:["CAFE","MENU","COLACIONES"],tramites:["PAGOS","COPIAS","SEGUROS","NOTARIA","TRAMITES","CONTADORES"],atencion:["PAGOS","CONSULTA","ATENCION"],
  ropa:["ROPA","LANAS","TELAS","CALZADO","ZAPATOS","UNIFORMES"],almacen:["PAN","GAS","FRUTAS","ALMACEN","ABARROTES","PROVISIONES"],ferreteria:["GAS","PINTURA","REPUESTOS","FERRETERIA","HERRAMIENTAS"],peluqueria:["PELO","CORTES","BARBERIA","PELUQUERIA"],
  libreria:["UTILES","LIBROS","COPIAS","LIBRERIA"],banco:["CAJA","PAGOS","AHORRO","CREDITOS","PRESTAMOS"],farmacia:["SALUD","REMEDIOS","FARMACIA"],dental:["DENTAL","DENTISTA"],panaderia:["PAN","TORTAS","PANADERIA","PASTELERIA"],
  perfumeria:["AROMAS","PERFUMES","PERFUMERIA"],funeraria:["FLORES","FUNERARIA"],carnes:["POLLO","CARNES","CARNICERIA"],bazar:["BAZAR","REGALOS","JUGUETES"],dulces:["DULCES","TORTAS","CONFITES"],dulces2:["DULCES","TORTAS","CONFITES"],
  hogar:["HOGAR","MUEBLES","COLCHONES"],hogar2:["HOGAR","MUEBLES","COLCHONES"],apuestas:["JUEGOS","APUESTAS"],bombas:["RIEGO","BOMBAS","REPUESTOS"],bodegam:["BODEGA","MATERIALES"]};
// las que van juntas cuando no se sabe el rubro del local
const LET_FAMILIA=[["PAN","TORTAS","PANADERIA","PASTELERIA"],["CAFE","PAN","COLACIONES"],["LIBROS","LIBRERIA"],["ROPA","LANAS","TELAS"],["CALZADO","ZAPATOS"],["HOGAR","MUEBLES"],["GAS","REPUESTOS","FERRETERIA"],["FRUTAS","ABARROTES"],["BAZAR","JUGUETES"],["PELUQUERIA"],["LAVANDERIA"]];
const LET_PUESTAS=[];
// lista de palabras para el letrero que va en (x,z): la del rubro si se conoce; si no, la familia de lo que ya dice ese local; y nunca lo mismo que el vecino, si hay otra
function letLista(x,z,L,rubro){
  const ya=LET_PUESTAS.find(q=>Math.abs(q.x-x)+Math.abs(q.z-z)<0.02&&q.L===L);if(ya)return [ya.p]; // se volvió a armar al acercarse: dice lo mismo
  const mio=LET_PUESTAS.find(q=>Math.hypot(q.x-x,q.z-z)<2.4),R=rubro&&LET_RUBRO[rubro];let o=R||L;
  if(!R&&mio){const F=LET_FAMILIA.find(f=>f.includes(mio.p));if(F)o=F;}
  if(!mio){const V=new Set(LET_PUESTAS.filter(q=>Math.hypot(q.x-x,q.z-z)<26).map(q=>q.p)),n=o.filter(p=>!V.has(p));if(n.length)o=n;}
  return o;}
const letAnota=(x,z,p,L)=>{if(!LET_PUESTAS.some(q=>q.x===x&&q.z===z&&q.L===L))LET_PUESTAS.push({x,z,p,L});};
/* aviso de w × h: P(x, alto, cuánto sale) como en letrasPone. o: papel, franja y tinta (colores), L (palabras), sano (0 a 1: cuánto queda entero), chico: afiche de vitrina con letra menuda */
function avisoPone(sem,w,h,P,o){
  if(SIN_DIBUJO)return;const R=aRand(sem),q=(a,b,c,d,z,col)=>lq("lac",P(a,b,z),P(c,b,z),P(c,d,z),P(a,d,z),col),fe=C3(0x57534c),m=o.chico?0.03:0.1,N=Math.max(8,Math.round(w/0.28)),sano=o.sano==null?0.6:o.sano;
  // marco y fierros que lo sostenían
  for(const [a,b,c,d] of [[0,0,w,m],[0,h-m,w,h],[0,m,m,h-m],[w-m,m,w,h-m]])q(a,b,c,d,0.05,fe);
  if(o.chico)q(m,m,w-m,h-m,0.006,C3(0x6e5c44));
  else{for(let k=1;k<4;k++)q(m,h*k/4-0.025,w-m,h*k/4+0.025,0.012,cmul(fe,0.8));for(let k=1,n=Math.round(w/1.3);k<n;k++)q(w*k/n-0.025,m,w*k/n+0.025,h-m,0.016,cmul(fe,0.7));}
  // borde de abajo: rajado, más de un lado, con una punta que cuelga
  const l=R()<0.5?1:-1,f=R()*6.3,B=[];for(let i=0;i<=N;i++){const t=i/N,u=l>0?t:1-t;B.push(clamp((1-sano)*(Math.pow(u,1.7)*1.05+0.1*Math.sin(t*7+f))+(R()-0.5)*(1-sano)*0.16,0,0.86));}
  const W=w-2*m,H=h-2*m,X=t=>m+W*t,Y=v=>m+H*v,T=[[0,0.2,o.franja],[0.2,0.56,o.papel],[0.56,1,cmul(o.papel,0.97)]],sale=v=>0.03+0.02*Math.sin(v*5+f);
  for(let i=0;i<N;i++)for(const [a,b,c] of T){const y0=Math.max(a,B[i]),y1=Math.max(a,B[i+1]);if(y0>=b&&y1>=b)continue;const s=cmul(c,0.86+0.14*Math.abs(Math.sin(i*1.9+f)));
    lq("lac",P(X(i/N),Y(Math.min(b,y0)),sale(i/N)),P(X((i+1)/N),Y(Math.min(b,y1)),sale((i+1)/N)),P(X((i+1)/N),Y(b),sale((i+1)/N)),P(X(i/N),Y(b),sale(i/N)),s);}
  // jirones doblados hacia afuera, por el reverso claro
  for(let i=1;i<N-1;i++)if(B[i]>0.12&&R()<0.4){const y=B[i],L2=(0.06+R()*0.16)*Math.min(1,H),x0=X((i-0.35)/N),x1=X((i+0.55)/N),d=0.05+R()*0.09;for(const k of [1,-1]){const a=k>0?x0:x1,b=k>0?x1:x0;lq("lac",P(a,Y(y)+0.02,0.045),P(b,Y(y)+0.02,0.045),P((a*2+b)/3,Y(y)-L2,d),P((a+b*2)/3,Y(y)-L2*0.8,d),cmul(o.papel,k>0?0.8:0.6));}}
  if(o.L){const hh=Math.min(H*(o.chico?0.16:0.27),W*0.24),ww=W*0.8;letrasPone(sem+3,ww,hh,o.tinta,null,o.L,(x,v,z)=>P(m+W*0.1+x,Y(o.chico?0.78:0.64)+v,0.056+z*0.03));}
  // letra menuda: renglones y precios
  if(o.chico)for(let k=0;k<7;k++){const v=0.68-k*0.075;if(v<0.24)break;const a=0.1+R()*0.02,b=a+0.3+R()*0.22,ok=(u)=>B[clamp(Math.round(u*N),0,N)]<v-0.03;const g=cmul(o.tinta,0.9);if(ok(a)&&ok(b))q(X(a),Y(v),X(b),Y(v+0.022),0.058,g);if(ok(0.72)&&ok(0.88))q(X(0.74),Y(v),X(0.8+R()*0.08),Y(v+0.026),0.058,g);}
}
