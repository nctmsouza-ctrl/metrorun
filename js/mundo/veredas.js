/* Metrorunners · js/mundo/veredas.js — dónde hay vereda y dónde calzada, para que el mobiliario no quede en la calle.
   - losaEn(x,z): altura de la vereda, bandejón o losa bajo un punto (0 = asfalto desnudo).
   - ocupado(...): ¿hay algo alto ahí?
   La revisa tests/colocacion.js. Script clásico: comparte el ámbito global; el orden de carga de index.html importa. */
"use strict";
const SUELO={G:new Map(),n:0,C:16};
// índice de losas ("f" bajas, sin contar el suelo general); se pone al día solo, con las cajas agregadas desde la última consulta
function sueloAlDia(){
  const C=SUELO.C,G=SUELO.G;
  for(;SUELO.n<boxes.length;SUELO.n++){
    const b=boxes[SUELO.n];
    if(b.tag!=="f"||b.y0<-0.5||b.y1>1.2)continue;
    for(let i=Math.floor(b.x0/C);i<=Math.floor(b.x1/C);i++)for(let j=Math.floor(b.z0/C);j<=Math.floor(b.z1/C);j++){
      const k=(i+4096)*8192+(j+4096);
      let a=G.get(k);
      if(!a)G.set(k,a=[]);
      a.push(b);
    }
  }
}
// donde no hay losa, estas dos zonas cuentan como suelo a 3 cm: así se armó el mapa y cambiarlo movería árboles y adornos
const sueloVestido=(x,z)=>centroCivico(x,z)||x<=-620&&z>=150&&z<=290;
function losaBajo(x,z){
  sueloAlDia();
  const a=SUELO.G.get((Math.floor(x/SUELO.C)+4096)*8192+(Math.floor(z/SUELO.C)+4096));
  let m=null;
  if(a)for(const b of a)if(b.x0<=x&&b.x1>=x&&b.z0<=z&&b.z1>=z&&(!m||b.y1>m.y1))m=b;
  return m;
}
function losaEn(x,z){const b=losaBajo(x,z);return b?b.y1:(sueloVestido(x,z)?0.03:0);}

/* ---- ocupación: cajas con altura (muros, postes, sacos, carpas…) para no poner una cosa dentro de otra ---- */
const OCUP={G:new Map(),n:0,C:8};
function ocupAlDia(){
  const C=OCUP.C,G=OCUP.G;
  for(;OCUP.n<boxes.length;OCUP.n++){
    const b=boxes[OCUP.n];
    if(b.tag==="f"||b.y1-b.y0<0.5||b.y0>3)continue;
    const i0=Math.floor(b.x0/C),i1=Math.floor(b.x1/C),j0=Math.floor(b.z0/C),j1=Math.floor(b.z1/C);
    if((i1-i0+1)*(j1-j0+1)>4000)continue; // los muros invisibles del borde del mapa no cuentan
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
      const k=(i+4096)*8192+(j+4096);
      let a=G.get(k);
      if(!a)G.set(k,a=[]);
      a.push(b);
    }
  }
}
// ¿hay alguna caja de al menos altoMin metros de alto tocando el rectángulo?
function ocupado(x0,x1,z0,z1,altoMin,yBase){
  ocupAlDia();
  const C=OCUP.C,h=altoMin||0,y=(yBase||0)+0.3;
  for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++){
    const a=OCUP.G.get((i+4096)*8192+(j+4096));
    if(a)for(const b of a)if(b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1&&b.y1-b.y0>=h&&b.y1>y&&b.y0<y+3)return true;
  }
  return false;
}
// ¿hay un sitio donde no va árbol? (maipu-pajaritos.js)
function reservado(x,z,pad){
  for(const p of PJ_SIN_ARBOL)if(Math.abs(x-p[0])<0.5+(pad||0)&&Math.abs(z-p[1])<0.5+(pad||0))return true;
  return false;
}
// un árbol cabe si pisa vereda/pasto, no nace dentro de algo ni pegado a un muro (la copa lo atravesaría) y no tapa un sitio reservado
function arbolCabe(x,z,y0){
  if(losaEn(x,z)<=0||reservado(x,z,1.2))return false;
  return !ocupado(x-0.9,x+0.9,z-0.9,z+0.9,0.5,y0)&&!ocupado(x-2.3,x+2.3,z-2.3,z+2.3,2.6,y0);
}
