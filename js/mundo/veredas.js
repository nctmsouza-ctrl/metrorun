/* Metrorunners · js/mundo/veredas.js — dónde hay vereda y dónde calzada, para que el mobiliario no quede en la calle.
   - losaEn(x,z): altura de la vereda, bandejón o losa bajo un punto (0 = asfalto desnudo).
   - enVereda(x0,x1,z0,z1): la huella completa de un objeto pisa vereda (centro y cuatro esquinas).
   - veredasDeBorde(): los lotes especiales (centro comercial, urgencias, Torre, barrio cívico, campus…) se dibujaron
     retirados varios metros de las avenidas y esa franja quedaba como asfalto: los postes, kioscos y tambores que
     siguen la solera parecían estar en plena calle. Aquí se pavimenta esa franja hasta la solera.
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
// suelo vestido sin losa de colisión (pasto y explanada de la plaza, balasto del patio ferroviario): ahí sí se puede poner mobiliario
function sueloVestido(x,z){
  if(typeof PLZ!=="undefined"&&x>=PLZ.x0&&x<=PLZ.x1&&z>=PLZ.z0&&z<=PLZ.z1)return true;
  return x<=-620&&z>=150&&z<=290;
}
function losaBajo(x,z){
  sueloAlDia();
  const a=SUELO.G.get((Math.floor(x/SUELO.C)+4096)*8192+(Math.floor(z/SUELO.C)+4096));
  let m=null;
  if(a)for(const b of a)if(b.x0<=x&&b.x1>=x&&b.z0<=z&&b.z1>=z&&(!m||b.y1>m.y1))m=b;
  return m;
}
function losaEn(x,z){const b=losaBajo(x,z);return b?b.y1:(sueloVestido(x,z)?0.03:0);}
function enVereda(x0,x1,z0,z1){
  return losaEn((x0+x1)/2,(z0+z1)/2)>0&&losaEn(x0,z0)>0&&losaEn(x1,z0)>0&&losaEn(x0,z1)>0&&losaEn(x1,z1)>0;
}
// franjas de asfalto entre la solera de una avenida y la losa de un lote retirado → vereda
// explanadas que faltaban: el estadio es más grande que su losa (las graderías del sur llegaban al asfalto,
// tapaban la calle del norte de Bomberos y el final de Chacabuco, que ahora termina en la explanada)
const EXPLANADAS=[[360,431,-404,-392,6,0x221c1a],[431,445,-404,-362,6,0x221c1a],[445,WX1,-404,-323,6,0x221c1a]];
function veredasDeBorde(){
  const MAXG=14,puestas=[];
  for(const [x0,x1,z0,z1,q,col] of EXPLANADAS)lotSlab(x0,x1,z0,z1,q,col);
  const qDe=b=>{for(const m of MAPLOTS)if(Math.abs(m[0]-b.x0)+Math.abs(m[1]-b.x1)+Math.abs(m[2]-b.z0)+Math.abs(m[3]-b.z1)<0.05)return m[4];return districtAt((b.x0+b.x1)/2,(b.z0+b.z1)/2);};
  for(const r of MR){const hz=r.ax==="x";
    for(const side of [0,1]){const out=side?1:-1,curb=side?r.a1:r.a0;
      const P=(t,off)=>hz?[t,curb+out*off]:[curb+out*off,t];
      // primera losa hacia afuera de la solera en t (null: es una bocacalle, otra vía o el borde del mapa)
      const primera=t=>{
        for(let off=0.25;off<=MAXG+0.25;off+=0.5){
          const [x,z]=P(t,off);
          if(x<WX0||x>WX1||z<WZ0||z>WZ1||onMR(x,z,r)||onDG(x,z,0))return null;
          const b=losaBajo(x,z);
          if(b)return b;
          if(sueloVestido(x,z))return null;
        }
        return null;
      };
      const runs=[];let u=null;
      for(let t=r.s0+0.25;t<r.s1;t+=0.5){
        const b=primera(t);
        const g=b?(out>0?(hz?b.z0:b.x0)-curb:curb-(hz?b.z1:b.x1)):0;
        if(g<0.15||g>MAXG){u=null;continue;}
        if(!u||u.b!==b)runs.push(u={b,g,t0:t,t1:t}); // un tramo por losa, sin saltos
        u.t1=t;
      }
      for(const u of runs){
        const b=u.b,bt0=hz?b.x0:b.z0,bt1=hz?b.x1:b.z1;
        let t0=Math.max(r.s0,u.t0-bt0<0.8?bt0:u.t0-0.25),t1=Math.min(r.s1,bt1-u.t1<0.8?bt1:u.t1+0.25);
        if(t1-t0<3)continue;
        // en las esquinas, la franja de la avenida horizontal llega hasta la solera de la vía que cruza
        if(hz)for(const v of MR){
          if(v.ax!=="z")continue;
          const zc=curb+out*u.g/2;
          if(zc<v.s0||zc>v.s1)continue;
          if(v.a0>=t1&&v.a0-t1<=MAXG&&!losaBajo((t1+v.a0)/2,zc))t1=v.a0;
          if(v.a1<=t0&&t0-v.a1<=MAXG&&!losaBajo((t0+v.a1)/2,zc))t0=v.a1;
        }
        const c0=Math.min(curb,curb+out*u.g),c1=Math.max(curb,curb+out*u.g);
        const R=hz?[t0,t1,c0,c1]:[c0,c1,t0,t1];
        lotSlab(R[0],R[1],R[2],R[3],qDe(b));
        puestas.push(R);
      }
    }
  }
  return puestas;
}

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
/* ---- sitios reservados: lo que se coloca a mano (puestos de control, marcas y kioscos de calles.js) va después de la
   vegetación, así que los árboles y arbustos le dejan el lugar ---- */
function reservado(x,z,pad){
  for(const L of [typeof PUESTOS_CTRL!=="undefined"?PUESTOS_CTRL:[],typeof MARCAS_SOBREV!=="undefined"?MARCAS_SOBREV:[],
  typeof KIOSCOS_CURADOS!=="undefined"?KIOSCOS_CURADOS:[],typeof PJ_SIN_ARBOL!=="undefined"?PJ_SIN_ARBOL:[]]){
    const r=(L===PUESTOS_CTRL?5.2:L===MARCAS_SOBREV?2.6:typeof PJ_SIN_ARBOL!=="undefined"&&L===PJ_SIN_ARBOL?0.5:3.4)+(pad||0);
    for(const p of L)if(Math.abs(x-p[0])<r&&Math.abs(z-p[1])<r)return true;
  }
  return false;
}
// un árbol cabe si pisa vereda/pasto, no nace dentro de algo ni pegado a un muro (la copa lo atravesaría) y no tapa un sitio reservado
function arbolCabe(x,z,y0){
  if(losaEn(x,z)<=0||reservado(x,z,1.2))return false;
  return !ocupado(x-0.9,x+0.9,z-0.9,z+0.9,0.5,y0)&&!ocupado(x-2.3,x+2.3,z-2.3,z+2.3,2.6,y0);
}
// arbustos y maleza: no dentro de algo ni en un sitio reservado
function matorralCabe(x,z,y0){return !reservado(x,z,0.6)&&!ocupado(x-0.7,x+0.7,z-0.7,z+0.7,0.5,y0);}
// sitio libre más cercano sobre vereda para una señal de w×d metros (espiral desde x,z); null si no hay en rMax (16 m)
function sitioEnVereda(x,z,w,d,rMax){
  for(let r=0;r<=(rMax==null?16:rMax);r+=1.5){
    const n=r?Math.ceil(6.283*r/1.5):1;
    for(let i=0;i<n;i++){
      const a=i/n*6.283,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
      if(enVereda(px-w/2,px+w/2,pz-d/2,pz+d/2)&&!onMR(px,pz)&&!ocupado(px-w/2-0.3,px+w/2+0.3,pz-d/2-0.3,pz+d/2+0.3,0.3)&&!reservado(px,pz,1))return [px,pz];
    }
  }
  return null;
}
