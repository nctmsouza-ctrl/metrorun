/* Metrorunners · js/juego/saqueo-lugares.js — qué es cada punto de saqueo según su lugar: de su rótulo y su tabla sale una clase (salud, víveres, taller…)
   con su mueble (CONFIG.botin.suelo.muebles), su tabla de botín y sus botiquines, balas y filtros. Números: CONFIG.botin.lugares.
   También decide contra qué muro va el mueble. Sin dibujo: lo usa saqueo.js. Script clásico: el orden de carga de index.html importa. */
"use strict";
// el rótulo manda sobre la tabla; se prueba en orden
const LUGAR_ROTULO=[
  ["valores",/JOYER|RELOJER|CAMBIO|BÓVEDA|FUERTE|^CAJAS?$|COBRO|COLECTA|ALCANC|SUCURSAL|APUESTAS|BOLETER|PAGOS|SAGRARIO|CAJA DE COMP|CAJA DEL ESC/],
  ["salud",/ÓPTICA|FARMAC|REMEDIO|BOTIQU|M[ÉE]DIC|ENFERMER|PROCEDIM|KINESIO|MUESTRAS|ECOGRAF|CONSULTA|PEDIATR|^BOX|ESTERILIZ|DENTAL|RAYOS|OFTALMO|TRAUMATO|CARDIOLO|URGENCIA|AUXILIOS|SIMULACIÓN|ADMISIÓN/],
  ["viveres",/LOCATARIOS|COCIN|ALMAC[ÉE]N|DESPENSA|SUPERMERC|MINIMERC|CONVENIENCIA|CAFE|CAFÉ|COMIDA|CASINO|CHOCOLAT|DULCER|CARNICER|DONAS|COMPLETOS|POLLO|PIZZER|RESTAURANTE|QUIOSCO|V[ÍI]VERES|FRÍO|BAR DEL|BIDÓN|PANADER/],
  ["taller",/^TALLER$|^BODEGA$|GALPÓN|CONTENEDOR|FERRETER|HERRAMIENT|CARPINTER|PAÑOL|GARAJE|MÁQUINAS|BOMBAS|TRAMOYA|MAESTRO|OBRA$|FERROVIARIO|LEÑERA/],
  ["electro",/TELEFON|ELECTR|COMPUTACI|INFORMÁTICA|SERVICIO TÉCNICO|FOTOGR|TRANSMISIÓN|CABLES|ESCÁNER|SALA DE JUEGOS/],
  ["escuela",/CLASES|UNIVERSIDAD|LIBRER|BIBLIOTECA|LECTURA|LIBROS|(SALA|JARDÍN) INFANTIL|CASILLERO|CAMARÍN|CAMPUS/],
  ["ropa",/LENTES|ROPA|ZAPAT|CALZADO|MODA|LENCER|DEPORT|TEXTIL|MULTITIENDA|BOLSO|MOCHILA|TURISTA|PERFUMER|PELUQUER|BARBER|BEB[ÉE]|LAVANDER|GRADER|TODO A MIL|JUGUETER|TIENDA|RECUERDOS/],
  ["oficina",/OFICINA|ARCHIVO|ATENCIÓN|FICHAS|ADMINISTR|MUNICIPALIDAD|HALL|MESÓN|ESTRADO|SEDE/]
];
const LUGAR_TABLA={medical:"salud",food:"viveres",commercial:"viveres",clothes:"ropa",civilian:"casa",civic:"oficina",valuables:"valores",lab:"electro",industrial:"taller",workshop:"taller",military:"militar",school:"escuela"};
// militar y las casas mandan por su tabla: en una casa, el baño da remedios, la cocina comida y el dormitorio la cómoda
function lugarDe(c){
  const r=(c.rotulo||"").toUpperCase();
  if(c.tabla!=="military"&&r!=="CASA")for(const [k,re] of LUGAR_ROTULO)if(re.test(r))return k;
  return LUGAR_TABLA[c.tabla]||"casa";
}
// ¿el mueble m puesto en x,z con ese giro atraviesa algo alto (muro, mesón, otro mueble)? desde: m sobre el piso desde los que algo estorba
function lugarChoca(x,y,z,g,m,desde=0.45){
  const c=Math.cos(g),s=Math.sin(g);
  const B=[0.08-m[2],0,0.15];for(let b=0.22;b<=(m[3]||0)+0.03;b+=0.07)B.push(b);
  for(let a=-m[0]+0.06;a<m[1];a+=0.2)for(const b of B){
    const px=x+a*c+b*s,pz=z-a*s+b*c;
    if(qBoxes(px-0.01,px+0.01,pz-0.01,pz+0.01).some(q=>q.x0<px&&q.x1>px&&q.z0<pz&&q.z1>pz&&q.y1>y+desde&&q.y0<y+0.9))return true;
  }
  return false;
}
/* Dónde va el mueble: de espaldas al muro más cercano y pegado a él si está a menos de "corre" m, con sitio a los lados y sin atravesar nada.
   Si ahí no cabe, prueba con los otros muros y luego desde puntos vecinos (siempre a mano de la E).
   Prefiere donde tampoco haya nada bajo (tarimas, escombros). m: [medio ancho izquierdo, medio ancho derecho, espalda, y hasta dónde sale adelante si tiene un cajón o una puerta abierta] en m.
   Devuelve {x,z,giro,muro,choca}; muro=false si no hay ninguno cerca, choca=true si no cabe en ninguna parte */
function lugarContraMuro(x,y,z,m,corre=1.3){
  const N=32,A=i=>i*2*Math.PI/N,max=3.2,rayo=(px,pz,a,h)=>rayoMuro(px,y+h,pz,Math.sin(a),0,Math.cos(a),max);
  const prueba=(x,z,D,i)=>{
    let a=A(i);
    // el muro pasa por donde pegan los rayos vecinos: de ahí sale su giro exacto
    const i1=(i+N-3)%N,i2=(i+3)%N;
    if(D[i1]<max-0.01&&D[i2]<max-0.01){
      const tx=Math.sin(A(i2))*D[i2]-Math.sin(A(i1))*D[i1],tz=Math.cos(A(i2))*D[i2]-Math.cos(A(i1))*D[i1];
      let n=Math.atan2(-tz,tx);if(Math.cos(n-a)<0)n+=Math.PI;
      if(Math.cos(n-a)>0.95)a=n;
    }
    const av=Math.min(D[i],rayo(x,z,a,1.1))-m[2]-0.03;
    let px=x,pz=z;if(av<corre){px+=Math.sin(a)*av;pz+=Math.cos(a)*av;}
    // a los lados: la derecha del mueble (su +x) es la izquierda de quien mira hacia el muro
    const bx=px-Math.sin(a)*0.12,bz=pz-Math.cos(a)*0.12,lado=(g,w)=>Math.min(rayo(bx,bz,g,0.55),rayo(bx,bz,g,1.1))-w-0.03;
    const de=lado(a-Math.PI/2,m[1]),iz=lado(a+Math.PI/2,m[0]);
    const s=de<0&&iz>0?-Math.min(-de,iz):iz<0&&de>0?Math.min(-iz,de):0;
    px+=Math.sin(a-Math.PI/2)*s;pz+=Math.cos(a-Math.PI/2)*s;
    return{x:px,z:pz,giro:a+Math.PI,muro:true};
  };
  let primero=null,bajo=null;
  for(const r of [0,0.7,1.2])for(let k=0;k<(r?8:1);k++){
    const ox=x+Math.sin(k*Math.PI/4)*r,oz=z+Math.cos(k*Math.PI/4)*r;
    if(r&&rayoMuro(x,y+1.1,z,(ox-x)/r,0,(oz-z)/r,r)<r-0.05&&rayoMuro(x,y+1.1,z,(ox-x)/r,0,(oz-z)/r,r)>0.02)continue; // del otro lado de un muro
    const D=[];for(let i=0;i<N;i++)D[i]=rayo(ox,oz,A(i),1.1);
    const L=D.map((d,i)=>i).filter(i=>D[i]>0.02&&D[i]<max-0.01).sort((p,q)=>D[p]-D[q]),ya=[];
    for(const i of L){
      if(ya.some(j=>Math.cos(A(i)-A(j))>0.6))continue;
      ya.push(i);
      const p=prueba(ox,oz,D,i);
      if(Math.hypot(p.x-x,p.z-z)>1.7)continue;
      primero=primero||p;
      if(!lugarChoca(p.x,y,p.z,p.giro,m,0.1))return p;
      if(!bajo&&!lugarChoca(p.x,y,p.z,p.giro,m))bajo=p;
    }
    if(!r&&!L.length&&!lugarChoca(x,y,z,0,m))return{x,z,giro:0,muro:false};
  }
  return bajo||(primero?{...primero,choca:true}:{x,z,giro:0,muro:false});
}
// el piso de verdad bajo x,z: el de los puntos viene escrito a mano y a veces queda unos centímetros corrido
function lugarPiso(x,y,z){
  let p=groundYAt(x,z,y+0.35);if(Math.abs(p-y)>0.35)p=-1e9;
  for(const q of qBoxes(x-0.01,x+0.01,z-0.01,z+0.01))if(q.x0<x&&q.x1>x&&q.z0<z&&q.z1>z&&q.y1>p&&Math.abs(q.y1-y)<0.35)p=q.y1;
  return p>-1e8?p:y;
}
// qué mueble le toca al punto c y dónde: el de su clase contra un muro o, si no hay muro o no cabe, la lona del piso en el sitio libre más cercano
function lugarMueble(c){
  const y=c.y||0,F=CONFIG.botin.suelo.muebles,p=lugarContraMuro(c.x,y,c.z,F[c.lugar].mide);let q={...p,mueble:c.lugar};
  if(!p.muro||p.choca){
    q={x:c.x,z:c.z,giro:azarDe(Math.round(c.x*7+c.z*13))()*2*Math.PI,mueble:"suelto"};
    busca:for(const r of [0,0.4,0.8,1.2])for(let k=0;k<(r?8:1);k++)for(const g of [q.giro,q.giro+Math.PI/2]){
      const x=c.x+Math.sin(k*Math.PI/4)*r,z=c.z+Math.cos(k*Math.PI/4)*r;
      if(r&&tapado(c.x,y+0.8,c.z,x,y+0.8,z)||lugarChoca(x,y,z,g,F.suelto.mide,0.1))continue;
      q={...q,x,z,giro:g};break busca;
    }
  }
  return{...q,y:lugarPiso(q.x,y,q.z)};
}
