/* Metrorunners · js/mundo/letreros.js — qué dice cada letrero y los avisos rotos. Nunca una marca: solo el rubro, y siempre el del local que tiene debajo.
   letLista: mira lo que ya dice ese mismo local, para no poner LIBRERIA arriba y REPUESTOS abajo. avisoPone: tela o papel impreso que el viento rajó, con los fierros atrás.
   Solo dibujo. letrasPone: letras de imprenta (contornos de letras-formas.js), con relieve o pintadas. Script clásico: va antes de maipu-citypoint.js. */
"use strict";
const LET_RUBRO={
  soda:["CAFE","PAN","SCHOP","PIZZAS","COMPLETOS","EMPANADAS","COLACIONES"],casino:["CAFE","MENU","COLACIONES"],tramites:["PAGOS","COPIAS","SEGUROS","NOTARIA","TRAMITES","CONTADORES"],atencion:["PAGOS","CONSULTA","ATENCION"],
  ropa:["ROPA","LANAS","TELAS","CALZADO","ZAPATOS","UNIFORMES"],almacen:["PAN","GAS","FRUTAS","ALMACEN","ABARROTES","PROVISIONES"],ferreteria:["GAS","PINTURA","REPUESTOS","FERRETERIA","HERRAMIENTAS"],peluqueria:["PELO","CORTES","BARBERIA","PELUQUERIA"],
  libreria:["UTILES","LIBROS","COPIAS","LIBRERIA"],banco:["CAJA","PAGOS","AHORRO","CREDITOS","PRESTAMOS"],farmacia:["SALUD","REMEDIOS","FARMACIA"],dental:["DENTAL","DENTISTA"],panaderia:["PAN","TORTAS","PANADERIA","PASTELERIA"],
  perfumeria:["AROMAS","PERFUMES","PERFUMERIA"],funeraria:["FLORES","FUNERARIA"],carnes:["POLLO","CARNES","CARNICERIA"],bazar:["BAZAR","REGALOS","JUGUETES"],dulces:["DULCES","TORTAS","CONFITES"],dulces2:["DULCES","TORTAS","CONFITES"],
  hogar:["HOGAR","MUEBLES","COLCHONES"],hogar2:["HOGAR","MUEBLES","COLCHONES"],apuestas:["JUEGOS","APUESTAS"],bombas:["RIEGO","BOMBAS","REPUESTOS"],bodegam:["BODEGA","MATERIALES"],
  // los que salen de lo que hay de verdad en ese punto (letreros-datos.js); sin K, W, X ni Ñ, que no están en letras-formas.js
  taller:["TALLER","FRENOS","MECANICO","MOTORES","NEUMATICOS"],tallerinst:["TALLER","MECANICO","SOLDADURA"],bazar2:["BAZAR","REGALOS","JUGUETES"],casinoinst:["CASINO"],hallcampus:["CAMPUS","CLASES"],computacion:["COPIAS","COMPUTACION"],repuestos:["REPUESTOS","ACEITES","BATERIAS"],lavadero:["LAVADO","AUTOLAVADO"],motos:["MOTOS","REPUESTOS"],autos:["AUTOS","AUTOMOTORA"],bencina:["BENCINA","LUBRICANTES"],
  optica:["OPTICA","LENTES"],medico:["SALUD","MEDICOS","CONSULTA"],laboratorio:["ANALISIS","LABORATORIO"],veterinaria:["MASCOTAS","VETERINARIA"],
  pizza:["PIZZA","PIZZAS","PIZZERIA"],sushi:["SUSHI"],pollo:["POLLO","POLLOS"],mariscos:["PESCADO","MARISCOS","MARISQUERIA"],chifa:["ARROZ","CHIFA"],bar:["BAR","SCHOP","CERVEZA"],helados:["HELADOS","HELADERIA"],cafe:["CAFE","CAFETERIA"],completos:["SCHOP","COMPLETOS","SANGUCHES"],restaurante:["MENU","PARRILLA","ALMUERZOS","COLACIONES","RESTAURANTE"],botilleria:["VINOS","LICORES","BOTILLERIA"],
  belleza:["SPA","BELLEZA","ESTETICA","DEPILACION"],tatuajes:["TATUAJES"],gimnasio:["PESAS","GIMNASIO"],calzado:["BOTAS","CALZADO","ZAPATOS","ZAPATERIA"],zapatero:["TACOS","ZAPATERO"],telas:["LANAS","TELAS","HILOS","MERCERIA"],uniformes:["UNIFORMES"],joyas:["JOYAS","RELOJES","JOYERIA"],deporte:["DEPORTES"],bicicletas:["BICIS","CICLISMO","BICICLETAS"],
  jugueteria:["JUEGOS","JUGUETES","JUGUETERIA"],copias:["COPIAS","IMPRENTA","IMPRESIONES"],flores:["FLORES","REGALOS","FLORERIA"],jardin:["PLANTAS","JARDIN","VIVERO"],celulares:["CELULARES","TELEFONOS"],electronica:["RADIOS","ELECTRONICA","COMPUTADORES"],marcos:["MARCOS","CUADROS"],llaves:["LLAVES","CERRAJERIA"],vidrios:["VIDRIOS","VENTANAS"],
  fiestas:["FIESTAS","DISFRACES","CUMPLES"],propiedades:["CASAS","ARRIENDOS","PROPIEDADES"],conductores:["MANEJO","ESCUELA","CONDUCTORES"],encomiendas:["ENVIOS","DESPACHOS","ENCOMIENDAS"],viajes:["VIAJES","PASAJES","TURISMO"],hotel:["HOTEL","PIEZAS"],cigarros:["TABACO","CIGARROS"]};
// las que van juntas cuando no se sabe el rubro del local
const LET_FAMILIA=[["PAN","TORTAS","PANADERIA","PASTELERIA"],["CAFE","PAN","COLACIONES"],["LIBROS","LIBRERIA"],["ROPA","LANAS","TELAS"],["CALZADO","ZAPATOS"],["HOGAR","MUEBLES"],["GAS","REPUESTOS","FERRETERIA"],["FRUTAS","ABARROTES"],["BAZAR","JUGUETES"],["PELUQUERIA"],["LAVANDERIA"]];
// los locales donde se hace una misión dicen lo mismo que la orden: [x, z del letrero, palabra]
const LET_FIJAS=[[58.3,26.2,"ATENCION"],[147.5,153.7,"URGENCIAS"],[-11.8,-76.6,"FARMACIA"],[-24.8,-111.1,"ROPA"],[-24.8,-118.6,"FOTOS"],[-12.2,-125,"ROPA"],[95.8,28,"SALUD"],[96.2,28,"SALUD"]];
const LET_PUESTAS=[];let LET_EST=null,LET_ULT=0,LET_SANA=false; // estilo de letra que ya usa ese local, el último que se usó, y si a esta palabra no se le cae ninguna letra
/* qué rubro hay de verdad donde va el letrero, para los locales que no lo traen: el local real más cercano (a menos de 14 m, cada uno sirve para un solo local);
   si no hay ninguno, uno de los rubros que hay a la vuelta (70 m, y si no 140): así una cuadra de mecánicos no dice EMPANADAS. LET_COMO: de dónde salió, para revisarlo. */
const LET_CERCA=[],LET_USADO=new Map();let LET_COMO="",LET_RUB=null;
if(typeof LET_REAL!=="undefined")for(const r in LET_REAL)for(let i=0,L=LET_REAL[r];i<L.length;i+=2)LET_CERCA.push([L[i],L[i+1],r]);
function letReal(x,z){
  const D=LET_CERCA.map(q=>[Math.hypot(q[0]-x,q[1]-z),q]).filter(q=>q[0]<140).sort((a,b)=>a[0]-b[0]),c=D.find(q=>{const u=LET_USADO.get(q[1]);return q[0]<14&&(!u||Math.hypot(u[0]-x,u[1]-z)<4);});
  if(c){if(!LET_USADO.has(c[1]))LET_USADO.set(c[1],[x,z]);LET_COMO="real";return c[1][2];}
  const V=new Set(LET_PUESTAS.filter(q=>q.r&&Math.hypot(q.x-x,q.z-z)<26).map(q=>q.r)),Z=D.filter(q=>q[0]<70),T=Z.length?Z:D,N=T.filter(q=>!V.has(q[1][2])),L=N.length?N:T;if(!L.length)return null;
  LET_COMO="zona";return L[aRand(Math.round(Math.abs(x*31+z*57))+11)()*Math.min(L.length,12)|0][1][2];}
// lista de palabras para el letrero que va en (x,z): la del rubro si se conoce; si no, la del rubro real de ese lugar; y nunca lo mismo que el vecino, si hay otra
function letLista(x,z,L,rubro,como){
  const fija=LET_FIJAS.find(q=>Math.hypot(q[0]-x,q[1]-z)<0.3);LET_SANA=!!fija;
  const ya=LET_PUESTAS.find(q=>Math.abs(q.x-x)+Math.abs(q.z-z)<0.02&&q.L===L);LET_EST=ya?ya.e:null;if(ya)return [ya.p]; // se volvió a armar al acercarse: dice lo mismo
  if(!LET_RUBRO[rubro])rubro=null;LET_COMO=rubro?"local":"";LET_RUB=rubro||null;
  const mio=LET_PUESTAS.find(q=>Math.hypot(q.x-x,q.z-z)<2.4);if(mio)LET_EST=mio.e;if(fija){LET_COMO="fija";return [fija[2]];}
  if(!rubro&&L!==CP_SALUD){if(mio&&mio.r){rubro=mio.r;LET_COMO=mio.c;}else if(!mio)rubro=letReal(x,z);LET_RUB=rubro||null;}
  if(como)LET_COMO=como;const R=rubro&&LET_RUBRO[rubro];let o=R||L;
  if(!R&&mio){const F=LET_FAMILIA.find(f=>f.includes(mio.p));if(F)o=F;}
  if(!mio){const V=new Set(LET_PUESTAS.filter(q=>Math.hypot(q.x-x,q.z-z)<26).map(q=>q.p)),n=o.filter(p=>!V.has(p));if(n.length)o=n;}
  return o;}
const letAnota=(x,z,p,L)=>{if(!LET_PUESTAS.some(q=>q.x===x&&q.z===z&&q.L===L))LET_PUESTAS.push({x,z,p,L,e:LET_ULT,r:LET_RUB,c:LET_COMO});};
/* aviso de w × h: P(x, alto, cuánto sale) como en letrasPone. o: papel, franja y tinta (colores), L (palabras), sano (0 a 1: cuánto queda entero), chico: afiche de vitrina con letra menuda */
function avisoPone(sem,w,h,P,o){
  if(SIN_DIBUJO)return;const R=aRand(sem),q=(a,b,c,d,z,col)=>lq("lac",P(a,b,z),P(c,b,z),P(c,d,z),P(a,d,z),col),fe=C3(0x57534c),m=o.chico?0.03:0.1,N=Math.max(24,Math.round(w/0.09)),K=N/Math.max(8,Math.round(w/0.28)),sano=o.sano==null?0.6:o.sano;
  // marco y fierros que lo sostenían
  for(const [a,b,c,d] of [[0,0,w,m],[0,h-m,w,h],[0,m,m,h-m],[w-m,m,w,h-m]])q(a,b,c,d,0.05,fe);
  if(o.chico)q(m,m,w-m,h-m,0.006,C3(0x6e5c44));
  else{for(let k=1;k<4;k++)q(m,h*k/4-0.025,w-m,h*k/4+0.025,0.012,cmul(fe,0.8));for(let k=1,n=Math.round(w/1.3);k<n;k++)q(w*k/n-0.025,m,w*k/n+0.025,h-m,0.016,cmul(fe,0.7));}
  // borde de abajo: rajado, más de un lado, con una punta que cuelga
  // cada uno se rajó a su manera: en diagonal desde una punta, en tiras, con un mordisco al medio o gastado parejo por abajo
  const l=R()<0.5?1:-1,f=R()*6.3,B=[],F=R()*4|0,c0=0.25+R()*0.5,g=1-sano,tira=[...Array(9)].map(()=>R()**2);
  for(let i=0;i<=N;i++){const t=i/N,u=l>0?t:1-t,k=F===0?Math.pow(u,1.7)*1.05:F===1?tira[Math.min(8,t*9|0)]*1.25:F===2?1.15*Math.exp(-(((t-c0)/0.2)**2)):0.42+0.2*Math.sin(t*5+f);
    B.push(clamp(g*(k+0.1*Math.sin(t*7+f))+(R()-0.5)*g*0.07+(i%3?0:(R()-0.5)*g*0.12),0,0.86));}
  const W=w-2*m,H=h-2*m,X=t=>m+W*t,Y=v=>m+H*v,T=[[0,0.2,o.franja],[0.2,0.56,o.papel],[0.56,1,cmul(o.papel,0.97)]],sale=v=>0.03+0.02*Math.sin(v*5+f);
  for(let i=0;i<N;i++)for(const [a,b,c] of T){const y0=Math.max(a,B[i]),y1=Math.max(a,B[i+1]);if(y0>=b&&y1>=b)continue;const s=cmul(c,0.72+0.16*Math.abs(Math.sin(i/K*1.9+f))+0.12*Math.sin(i/K*0.63+f*2));
    lq("lac",P(X(i/N),Y(Math.min(b,y0)),sale(i/N)),P(X((i+1)/N),Y(Math.min(b,y1)),sale((i+1)/N)),P(X((i+1)/N),Y(b),sale((i+1)/N)),P(X(i/N),Y(b),sale(i/N)),s);}
  // lo que tapaba: restos de avisos más viejos, pegados al fondo, y el canto blanco del papel rasgado
  const V=[0x8f8a74,0x5f7f86,0xa0644a,0x6d7a58,0xb5a67e,0x7a4a58];let v0=0;for(let i=0;i<N;){const n=Math.round((1+R()*2.4)*K),e=Math.min(N,i+n),to=Math.min(...B.slice(i,e+1))+0.05,d=R()*0.5*to,col=cmul(C3(V[(sem+(v0+=1+(R()*2|0)))%6]),0.55+R()*0.3);if(to>0.12&&R()<0.72)q(X(i/N),Y(d),X(e/N),Y(to),0.022,col);i=e;}
  for(let i=0;i<N;i++){const a=B[i],b=B[i+1];if(a<0.04&&b<0.04)continue;const g=0.012+0.02*Math.abs(Math.sin(i/K*2.7+f)),z=sale(i/N)+0.003;lq("lac",P(X(i/N),Y(a)-0.004,z),P(X((i+1)/N),Y(b)-0.004,z),P(X((i+1)/N),Y(b)+g,z),P(X(i/N),Y(a)+g,z),C3(0xc9c4b6));}
  // jirones doblados hacia afuera, por el reverso claro
  for(let i=1;i<N-1;i++)if(B[i]>0.12&&R()<0.4/K){const y=B[i],L2=(0.06+R()*0.16)*Math.min(1,H),x0=X((i-0.35*K)/N),x1=X((i+0.55*K)/N),d=0.05+R()*0.09;for(const k of [1,-1]){const a=k>0?x0:x1,b=k>0?x1:x0;lq("lac",P(a,Y(y)+0.02,0.045),P(b,Y(y)+0.02,0.045),P((a*2+b)/3,Y(y)-L2,d),P((a+b*2)/3,Y(y)-L2*0.8,d),cmul(o.papel,k>0?0.8:0.6));}}
  if(o.L){const hh=Math.min(H*(o.chico?0.16:0.27),W*0.24),ww=W*0.8;letrasPone(sem+3,ww,hh,o.tinta,null,o.L,(x,v,z)=>P(m+W*0.1+x,Y(o.chico?0.78:0.64)+v,0.056+z*0.03));}
  // letra menuda: renglones y precios
  if(o.chico)for(let k=0;k<7;k++){const v=0.68-k*0.075;if(v<0.24)break;const a=0.1+R()*0.02,b=a+0.3+R()*0.22,ok=(u)=>B[clamp(Math.round(u*N),0,N)]<v-0.03;const g=cmul(o.tinta,0.9);if(ok(a)&&ok(b))q(X(a),Y(v),X(b),Y(v+0.022),0.058,g);if(ok(0.72)&&ok(0.88))q(X(0.74),Y(v),X(0.8+R()*0.08),Y(v+0.026),0.058,g);}
}
// cada local mandó a hacer el suyo: [letra, cuánto sobresale (0: pintada), separación, inclinación, ancho]
const LET_ESTILO=[["anton",0.12,0.05,0,1.12],["archivo-black",0.1,0.03,0,0.94],["lobster",0.07,0,0,1],["bebas-neue",0.09,0.1,0,1.1],["alfa-slab-one",0.12,0.03,0,0.92],["permanent-marker",0,0.02,0,1],["righteous",0.1,0.05,0,1],["fjalla-one",0,0.05,0.16,1.05]],LET_FORMA={};
// letra lista para dibujar (dos triángulos se juntan solo si la esquina a es convexa: de ahí saca la normal el cuadro): {a: ancho, K: contornos, Q: cuadros [a,b,c,d] sobre P (los triángulos van de a dos)}, con la mayúscula de alto 1
function letForma(f,c){
  const k=f+c;if(LET_FORMA[k])return LET_FORMA[k];const T=LETF[f].find(q=>q[0]===c);if(!T)return null;const num=i=>(parseInt(T.substr(i,2),36)-200)/400,o={a:num(1),K:[],P:[],Q:[]},G=[];
  for(const m of T.slice(3).matchAll(/([+-])([0-9a-z]+)/g)){const L=[];for(let i=0;i<m[2].length;i+=4)L.push(new THREE.Vector2((parseInt(m[2].substr(i,2),36)-200)/400,(parseInt(m[2].substr(i+2,2),36)-200)/400));o.K.push(L);if(m[1]==="+")G.push([L,[]]);else G[G.length-1][1].push(L);}
  for(const [L,H] of G){const n=o.P.length;o.P.push(...L,...H.flat());const t=THREE.ShapeUtils.triangulateShape(L,H).map(q=>q.map(i=>i+n)),us=new Set();
    for(let i=0;i<t.length;i++){if(us.has(i))continue;let r=null;for(let j=i+1;j<t.length&&!r;j++)if(!us.has(j))for(let e=0;e<3&&!r;e++){const a=t[i][e],c=t[i][(e+2)%3],b=t[i][(e+1)%3];for(let g=0;g<3;g++)if(t[j][g]===a&&t[j][(g+1)%3]===c){const d=t[j][(g+2)%3],[A,U,V]=[a,b,d].map(i=>o.P[i]);if((U.x-A.x)*(V.y-A.y)-(U.y-A.y)*(V.x-A.x)>1e-4){r=[a,b,c,d];us.add(j);}break;}}
      o.Q.push(r||[t[i][0],t[i][1],t[i][2],t[i][2]]);}}
  return LET_FORMA[k]=o;}
// sem: semilla · P(x, alto, cuánto sale) → punto para lq, con x de izquierda a derecha como se lee. Con los años, alguna letra se cayó y otra cuelga
function letrasPone(sem,w,h,col,col2,L,P){
  const az=aRand(sem),cabe=Math.max(3,Math.round(w/(h*0.88))),mejor=Math.max(...L.map(q=>q.length<=cabe?q.length:0)),T=!mejor?[L.reduce((a,b)=>b.length<a.length?b:a)]:L.filter(q=>q.length<=mejor&&q.length>=mejor-(mejor>7?2:mejor>4?1:0)),pal=T[az()*T.length|0],n=pal.length,
    [f,alto,sep,inc,anc]=LET_ESTILO[LET_ULT=LET_EST==null?(sem%LET_ESTILO.length+LET_ESTILO.length)%LET_ESTILO.length:LET_EST],tx=f==="lobster"?pal[0]+pal.slice(1).toLowerCase():pal,F=[...tx].map(c=>letForma(f,c)),S=F.reduce((a,q)=>a+q.a*anc+sep,-sep);
  const sana=LET_SANA;LET_EST=null;LET_SANA=false;
  // si no cabe, se angosta un poco y después se achica
  const fx=Math.max(0.8,Math.min(1,w/(S*h))),H=Math.min(f==="lobster"?h*1.25:h,w/(S*fx)),sx=H*fx*anc,y0=(h-H)/2;let x=(w-S*H*fx)/2;
  for(let i=0;i<n;i++){const q=F[i],suerte=az(),A=q.a*sx,X=x,cc=col2&&i>=n*0.38?col2:col;x+=A+sep*H*fx;if(n>3&&suerte<0.075&&!sana)continue;
    const suelta=suerte>0.9&&alto&&!sana,gi=suelta?(az()-0.5)*0.26:0,co=Math.cos(gi),si=Math.sin(gi),cx=A/2,cae=suelta?H*0.13:0, // la que se soltó cuelga un poco más abajo, girada sobre su clavo de arriba, sin meterse en la vecina
     z=alto?alto*Math.min(1,0.5+H*0.6):0.034,M=(p,d)=>{const u=p.x*sx,v=p.y*H;return P(X+cx+(u-cx)*co-(v-H)*si+(v-H/2)*inc,y0+H-cae+(u-cx)*si+(v-H)*co,d);},B=cmul(cc,0.6);
    for(const [a,b,c,d] of q.Q)lq("lac",M(q.P[a],z),M(q.P[b],z),M(q.P[c],z),M(q.P[d],z),cc);
    if(alto)for(const K of q.K)for(let e=0;e<K.length;e++){const a=K[e],b=K[(e+1)%K.length];lq("lac",M(a,0.02),M(b,0.02),M(b,z),M(a,z),B);}}
  return pal;
}
