/* Metrorunners · js/mundo/maipu-locales.js — muebles propios de cada rubro para los locales de la Plaza de Maipú real.
   Cada rubro se arma con piezas hechas para él (nada de los muebles genéricos de los edificios del juego), según cómo
   son esos locales en Chile: farmacias de cadena, joyerías de mall, ópticas, tiendas de ropa y calzado, telefonía,
   cafeterías, comida rápida, multitienda, casa de cambio, centro dental, caja de compensación, baños y bodegas.
   Uso: mlLocal({e0,n0,e1,n1,y,h,front,rubro,seed}) dentro del generador del detalle (marco del mundo: setFr identidad).
   Ejes reales: e = este, n = norte; en el juego x = e+25, z = 12-n. Script clásico: el orden de carga de index.html importa. */
"use strict";
let ML=null; // local en curso: ancho W (a lo largo del fondo), fondo D (del muro del fondo hacia la vitrina), alto h
const mlRGB=C3;
// marco del local: x a lo largo del muro del fondo, z desde el fondo hacia el frente (la vitrina queda en z=D)
function mlMarco(L){
  const gx0=L.e0+25,gx1=L.e1+25,gz0=12-L.n1,gz1=12-L.n0;let pf,W,D;
  if(L.front==="s"){pf={ou:gx0,ov:gz0,k:0};W=gx1-gx0;D=gz1-gz0;}
  else if(L.front==="n"){pf={ou:gx1,ov:gz1,k:2};W=gx1-gx0;D=gz1-gz0;}
  else if(L.front==="e"){pf={ou:gx0,ov:gz1,k:3};W=gz1-gz0;D=gx1-gx0;}
  else{pf={ou:gx1,ov:gz0,k:1};W=gz1-gz0;D=gx1-gx0;}
  // de coordenadas reales al sistema del local (para reservar zonas: mecánicas, pozos)
  const inv=(e,n)=>{const gx=e+25,gz=12-n;return L.front==="s"?[gx-pf.ou,gz-pf.ov]:L.front==="n"?[pf.ou-gx,pf.ov-gz]:L.front==="e"?[pf.ov-gz,gx-pf.ou]:[gz-pf.ov,pf.ou-gx];};
  return {pf,W,D,inv};
}
// pone el sistema de la pieza en (x,z) del local, girado r cuartos de vuelta (0: mira al frente del local)
function mlAt(x,z,r){PF=ML.pf;const p=pmap(x,z);PF={ou:p[0],ov:p[1],k:(ML.pf.k+(r||0))%4};}
// ocupación del piso del local (para no encimar muebles)
function mlLibre(x0,z0,x1,z1){if(x0<-0.01||z0<-0.01||x1>ML.W+0.01||z1>ML.D+0.01)return false;
  for(const o of ML.occ)if(x1>o[0]+0.01&&x0<o[2]-0.01&&z1>o[1]+0.01&&z0<o[3]-0.01)return false;return true;}
function mlToma(x0,z0,x1,z1){ML.occ.push([x0,z0,x1,z1]);}
// contra el muro del fondo ("b"), izquierdo ("l", x=0) o derecho ("r", x=W): a0 = desde dónde, w = largo, d = fondo
function mlMuro(s,a0,w,d,fn){
  if(s==="b"){if(!mlLibre(a0,0,a0+w,d))return false;mlToma(a0,0,a0+w,d);mlAt(a0,0,0);}
  else if(s==="l"){if(!mlLibre(0,a0,d,a0+w))return false;mlToma(0,a0,d,a0+w);mlAt(0,a0+w,3);}
  else{if(!mlLibre(ML.W-d,a0,ML.W,a0+w))return false;mlToma(ML.W-d,a0,ML.W,a0+w);mlAt(ML.W,a0,1);}
  fn(w,d);return true;}
// tramo a lo largo de un muro, en módulos de largo m (deja libre "ini" al comienzo y "fin" al final)
function mlTramo(s,m,d,fn,ini,fin){const L=s==="b"?ML.W:ML.D-(fin==null?1.4:fin);let n=0;
  for(let a=ini||0;a+m<=L+1e-3;a+=m)if(mlMuro(s,a,m,d,w=>fn(w,d,n)))n++;return n;}
// pieza suelta al centro (r = giro)
function mlSuelta(x,z,w,d,r,fn){const rot=r||0,ww=rot%2?d:w,dd=rot%2?w:d;if(!mlLibre(x,z,x+ww,z+dd))return false;mlToma(x,z,x+ww,z+dd);
  const o=rot===0?[x,z]:rot===1?[x+ww,z]:rot===2?[x+ww,z+dd]:[x,z+dd];mlAt(o[0],o[1],rot);fn(w,d);return true;}
const mlPick=(R,a)=>a[Math.floor(R()*a.length)%a.length];
const mlVar=(c,R,f)=>{const k=1+(R()-0.5)*(f||0.18);return [Math.min(1,c[0]*k),Math.min(1,c[1]*k),Math.min(1,c[2]*k)];};
/* ---- piezas comunes de comercio (hechas aquí) ---- */
const MLB=mlRGB(0xf2f1ee),MLN=mlRGB(0x1d1e20),MLG=mlRGB(0x8d9094),MLM=mlRGB(0xb9bcbf),MLV=mlRGB(0x2a2c30);
// caja registradora de mesón: pantalla, teclado, lector de tarjetas
function mlCaja(x,y,z){pb("dark",x,y,z,x+0.36,y+0.06,z+0.3,MLN);pb("dark",x+0.15,y+0.06,z+0.05,x+0.21,y+0.3,z+0.09,MLN);
  pb("dark",x+0.02,y+0.26,z+0.02,x+0.34,y+0.5,z+0.06,MLV);pb("porc",x+0.04,y+0.28,z+0.06,x+0.32,y+0.48,z+0.062,mlRGB(0x101418));
  pb("plas",x+0.42,y,z+0.05,x+0.5,y+0.04,z+0.2,MLN);pb("plas",x+0.43,y+0.04,z+0.08,x+0.49,y+0.07,z+0.18,MLV);}
// mesón de atención (cubierta clara, frente del color de la tienda)
function mlMeson(w,d,h,frente,cub){pb("lac",0,0.06,0.04,w,h-0.04,d,frente);pb("dark",0.02,0,0.1,w-0.02,0.06,d-0.05,MLN);
  pb("marmol",-0.02,h-0.04,-0.02,w+0.02,h,d+0.03,cub||MLB);pcol(0,0,w,d,h);}
// góndola baja de autoservicio (farmacia, perfumería): repisas blancas con productos
function mlGondolaBaja(w,h,R,tipo){const D=0.56;pb("lac",0,0.08,0.22,w,h,0.34,MLB);pb("dark",0,0,0.04,w,0.08,D-0.04,MLV);
  for(const x of [0,w-0.03])pb("lac",x,0,0,x+0.03,h,D,MLB);
  for(let y=0.1;y<h-0.2;y+=0.36){pb("lac",0.03,y,0,w-0.03,y+0.02,D,MLB);for(let l=0;l<2;l++){const o=PF;if(l){const p=pmap(w,D);PF={ou:p[0],ov:p[1],k:(o.k+2)%4};}mlProductos(0.05,w-0.05,y+0.02,0.36,0.54,tipo,R,0.3);PF=o;} // las dos caras con su etiqueta hacia afuera
    pb("plas",0.03,y-0.02,D-0.004,w-0.03,y+0.03,D+0.004,mlRGB(0xe8e2c8));}
  pcol(0,0,w,D,h);}
// productos sobre una repisa: cajitas de remedio, frascos, perfumes, zapatos, libros, juguetes, electro
// cara plana que mira a +z local (etiqueta, lomo, frente de caja): 2 triángulos en vez de una caja
function mlCara(k,x0,y0,x1,y1,z,col){const a=pmap(x0,z),b=pmap(x1,z);lq(k,[a[0],PY+y0,a[1]],[b[0],PY+y0,b[1]],[b[0],PY+y1,b[1]],[a[0],PY+y1,a[1]],col);}
// productos de repisa: una caja sin base por producto y la etiqueta como cara (los presupuestos de triángulos mandan: hay miles)
function mlProductos(x0,x1,y,z0,z1,tipo,R,huecos){let x=x0;const dz=z1-z0,hh=1-(1-(huecos||0.15))*0.6; // la ciudad lleva meses saqueada: faltan cerca de la mitad
  while(x<x1-0.06){if(R()<hh){x+=0.12+R()*0.25;continue;} // repisas saqueadas
    if(tipo==="remedio"){ // tramo de cajas apretadas: un bloque y la cara de cada caja con su color
      const zf=z0+Math.min(dz,0.24),n=3+Math.floor(R()*4),h=0.09+R()*0.06;let xx=x;
      for(let i=0;i<n&&xx<x1-0.06;i++){const w=0.05+R()*0.05;mlCara("plas",xx+0.004,y,xx+w-0.004,y+h-0.01,zf+0.002,mlRGB(mlPick(R,[0xd84a3a,0x2a6ab8,0x3a9a5a,0xe8a020,0x7a4ab0,0x2aa0b0,0xf0f0ec,0xf0f0ec])));xx+=w;}
      pb("plas",x,y,z0,xx,y+h,zf,MLB,8);x=xx+0.02;}
    else if(tipo==="frasco"){ // tramo de frascos: bloque bajo y cada frasco como cara con su altura y tapa
      const zf=z0+Math.min(dz,0.12),n=3+Math.floor(R()*4);let xx=x,hm=1;
      for(let i=0;i<n&&xx<x1-0.05;i++){const w=0.045+R()*0.035,h=0.08+R()*0.1;hm=Math.min(hm,h);mlCara("plas",xx+0.004,y,xx+w-0.004,y+h,zf+0.002,mlRGB(mlPick(R,[0xf0f0ec,0xe8d8b8,0x3a6a9a,0xd8c8e8,0x9ac8a8])));
        mlCara("plas",xx+w*0.25,y+h,xx+w*0.75,y+h+0.02,zf+0.002,MLG);xx+=w;}
      pb("plas",x,y,z0,xx,y+hm*0.9,zf,MLB,8);x=xx+0.02;}
    else if(tipo==="perfume"){const w=0.05+R()*0.04,h=0.09+R()*0.08,zf=z0+dz*0.3+w*0.7;pb("glass",x,y,z0+dz*0.3,x+w,y+h,zf,mlRGB(mlPick(R,[0xe8b0c0,0xf0d080,0x9ad0e8,0xc8a0e0,0xe8e0d0])),8);
      pb("cromo",x+w*0.3,y+h,z0+dz*0.3+w*0.2,x+w*0.7,y+h+0.025,z0+dz*0.3+w*0.5,MLM,8);x+=w+0.04;}
    else if(tipo==="zapato"){if(x+0.21>x1)break;const c=mlRGB(mlPick(R,[0x1a1a1c,0x6a4428,0xe8e6e0,0x2a3a6a,0xa82a2a,0x8a8a8a]));
      pb("cuero",x,y,z0+0.02,x+0.21,y+0.08,z0+0.28,c,8);pb("cuero",x+0.01,y+0.08,z0+0.03,x+0.2,y+0.12,z0+0.12,c,8|16);mlCara("goma",x,y,x+0.21,y+0.015,z0+0.281,MLB);mlCara("dark",x+0.103,y+0.015,x+0.107,y+0.08,z0+0.281,MLN);x+=0.3;}
    else if(tipo==="cartera"){const c=mlRGB(mlPick(R,[0x1a1a1c,0x8a5a34,0xd8c8b0,0x7a2230,0x5a6a5a])),w=Math.min(0.22+R()*0.08,x1-x);pb("cuero",x,y,z0+0.06,x+w,y+0.16,z0+0.17,c,8);mlCara("cuero",x+w*0.3,y+0.16,x+w*0.34,y+0.24,z0+0.12,c);mlCara("cuero",x+w*0.66,y+0.16,x+w*0.7,y+0.24,z0+0.12,c);mlCara("cuero",x+w*0.3,y+0.225,x+w*0.7,y+0.24,z0+0.12,c);x+=w+0.1;}
    else if(tipo==="juguete2"){const w=Math.min(0.07+R()*0.08,x1-x);pb("plas",x,y,z0+0.04,x+w,y+0.07+R()*0.07,z1,mlRGB(mlPick(R,[0xe83a3a,0x3a8ae8,0xf0c020,0x4ab84a,0xe86ab0,0x6a3a2a])),8);x+=w+0.01;} // golosinas
    else if(tipo==="libro"){ // tramo de libros: bloque oscuro y los lomos como caras de altura y color propios
      const zf=z0+Math.min(dz,0.22),n=6+Math.floor(R()*8);let xx=x,hm=0;
      for(let i=0;i<n&&xx<x1-0.04;i++){const w=0.025+R()*0.035,h=0.18+R()*0.1;hm=Math.max(hm,h);const c=mlPick(R,LIBRO_C),v=(h*997|0)%8,a=pmap(xx+0.001,zf+0.002),b=pmap(xx+w-0.001,zf+0.002);lq("lomo",[a[0],PY+y,a[1]],[b[0],PY+y,b[1]],[b[0],PY+y+h,b[1]],[a[0],PY+y+h,a[1]],c,null,[v/8+0.004,0,(v+1)/8-0.004,1]);xx+=w;}
      pb("plas",x,y,z0,xx,y+hm*0.85,zf,mlRGB(0xd8d2c4),8);x=xx+0.03;}
    else if(tipo==="juguete"){const w=Math.min(0.18+R()*0.22,x1-x),h=0.15+R()*0.25,c=mlRGB(mlPick(R,[0xe83a3a,0x3a8ae8,0xf0c020,0x4ab84a,0xe86ab0,0xf08a20])),zf=z0+Math.min(dz,0.3);
      pb("plas",x,y,z0,x+w,y+h,zf,c,8);mlCara("glass",x+w*0.15,y+h*0.3,x+w*0.85,y+h*0.85,zf+0.003,MLB);x+=w+0.03;}
    else if(tipo==="electro"){const w=Math.min(0.22+R()*0.2,x1-x),h=0.15+R()*0.2,zf=z0+Math.min(dz,0.35);pb("plas",x,y,z0,x+w,y+h,zf,mlRGB(mlPick(R,[0xe8e8e4,0x2a2a2c,0xc8ccd0])),8);
      mlCara("plas",x+0.02,y+h*0.3,x+w-0.02,y+h*0.7,zf+0.003,mlRGB(mlPick(R,[0x2a6ab8,0xd83a2a,0x1a1a1c])));x+=w+0.04;}
    else if(tipo==="doblada"){if(x+0.3>x1)break;const w=0.3,c=mlRGB(mlPick(R,ML.pal)),n=3+Math.floor(R()*4),zf=z0+Math.min(dz,0.32);pb("fab",x,y,z0+0.02,x+w,y+n*0.035,zf,mlVar(c,R,0.1),8);
      for(let i=1;i<n;i+=2)mlCara("fab",x,y+i*0.035,x+w,y+i*0.035+0.035,zf+0.002,mlVar(c,R,0.15));x+=w+0.05;}
    else{const w=Math.min(0.1+R()*0.12,x1-x),h=0.1+R()*0.15;pb("plas",x,y,z0,x+w,y+h,z0+Math.min(dz,0.2),mlRGB(mlPick(R,[0xe8e4dc,0xc8b898,0x8a6a4a,0x3a5a7a])),8);x+=w+0.02;}}}
// una prenda con cuerpo y mangas en su colgador, bajo la barra (rubros-reales.js); en el servidor no hace falta
const mlPrenda=(x,y,z,l,c)=>{if(!SIN_DIBUJO)rrPrenda(x,y,l,c,p=>WPd(p[0],p[1],z+p[2]));};
// cortina de probador que cuelga de su barra, con pliegues y el ruedo disparejo
const mlCortina=(x0,x1,y0,y1,z,c,q)=>{const W=x1-x0,k=Math.max(3,Math.round(W/0.09));gasMalla("lino",k*4,5,W*1.6,y1-y0,(u,v)=>WPd(x0+W*u,y1-(y1-y0)*v+0.03*v*v*Math.sin(u*9+q),z+(0.022+0.014*v)*Math.sin(u*k*6.283+q)+0.02*v*Math.sin(u*4+q*2)),(u,v)=>cmul(c,(0.72+0.24*Math.sin(u*k*6.283+q))*(1-0.3*Math.pow(v,4))));};
// ropa colgada en una barra
function mlColgadas(x0,x1,y,z,R,largo){let x=x0;const L=largo||0.9;
  while(x<x1-0.05){if(R()<0.3){x+=0.15;continue;}const c=mlVar(mlRGB(mlPick(R,ML.pal)),R,0.12),y0=y-0.06-L*(0.8+R()*0.3);
    mlPrenda(x,y-0.09,z,Math.max(0.42,y-0.09-y0),c);x+=0.06+R()*0.03;}}
// muro de exhibición con barra y prendas (slatwall)
function mlMuroRopa(w,d,R){pb("lac",0,0,0,w,2.6,0.04,mlVar(ML.muro,R,0.05));for(let x=0.1;x<w;x+=1.2)pb("cromo",x,1.0,0.04,x+0.03,2.2,0.08,MLM);
  for(const y of [1.95,1.15]){pb("cromo",0.05,y,0.32,w-0.05,y+0.025,0.345,MLM);mlColgadas(0.08,w-0.08,y,0.32,R,y>1.5?0.7:0.85);}pcol(0,0,w,d,2.6);}
// percha redonda (rack circular)
function mlRackRedondo(R){const r=0.55;CY("cromo",0.6,0,0.6,0.25,0.03,MLM,12);CY("cromo",0.6,0.03,0.6,0.02,1.3,MLM,6);
  const pts=[];for(let i=0;i<=16;i++){const a=i/16*6.283;pts.push([0.6+Math.cos(a)*r,1.32,0.6+Math.sin(a)*r]);}TB("cromo",pts,0.012,MLM,{seg:5});
  for(let i=0;i<14;i++){if(R()<0.15)continue;const a=i/14*6.283,c=mlRGB(mlPick(R,ML.pal)),x=0.6+Math.cos(a)*r,z=0.6+Math.sin(a)*r;
    const l=0.8-R()*0.15,g=Math.cos(a),e=Math.sin(a),k=mlVar(c,R,0.1);if(!SIN_DIBUJO)rrPrenda(0,1.23,l,k,p=>WPd(x-e*p[0]-g*p[2],p[1],z+g*p[0]-e*p[2]));}
  pcol(0,0,1.2,1.2,1.32);}
// mesa de ropa doblada
function mlMesaDoblada(w,d,R){pb("wood",0,0.72,0,w,0.76,d,mlRGB(0xd8c8a8));for(const x of [0.04,w-0.08])for(const z of [0.04,d-0.08])pb("met",x,0,z,x+0.04,0.72,z+0.04,MLV);
  for(let z=0.05;z<d-0.3;z+=0.38)mlProductos(0.05,w-0.05,0.76,z,z+0.34,"doblada",R,0.2);pcol(0,0,w,d,0.8);}
// maniquí estilizado (sin cara), con la prenda del color de la tienda
function mlManiqui(R,mujer){const c=mlRGB(mlPick(R,ML.pal)),P=mlRGB(0xe4e0da),b=mlRGB(mlPick(R,[0x1a2a4a,0x2a2a2a,0x8a7a6a])),q=0.25;CY("cromo",q,0,q,0.18,0.02,MLM,12);
  if(mujer){for(const x of [-0.06,0.06])CY("porc",q+x,0.02,q,0.04,0.62,P,8);LT("fab",q,0.55,q,[[0.19,0],[0.15,0.22],[0.11,0.42]],b,{seg:12});} // falda
  else for(const x of [-0.075,0.075])CY("fab",q+x,0.04,q,0.07,0.9,b,8);
  LT("fab",q,0.88,q,mujer?[[0.14,0],[0.1,0.18],[0.14,0.38],[0.12,0.52],[0.045,0.57]]:[[0.14,0],[0.13,0.18],[0.165,0.4],[0.14,0.54],[0.05,0.59]],c,{seg:12});
  for(const x of [-1,1]){const h=mujer?0.14:0.165;TB("fab",[[q+x*h*0.85,1.38,q],[q+x*(h+0.05),1.2,q],[q+x*(h+0.06),1.1,q]],0.042,c,{seg:6});TB("porc",[[q+x*(h+0.06),1.1,q],[q+x*(h+0.05),0.86,q+0.03]],0.028,P,{seg:6});}
  LT("porc",q,1.43,q,[[0.045,0],[0.04,0.1],[0.07,0.15],[0.088,0.24],[0.075,0.33],[0.03,0.38],[0.001,0.385]],P,{seg:12});pcol(0.05,0.05,0.45,0.45,1.8);}
// probador con cortina
function mlProbador(w,d,R){const c=mlRGB(mlPick(R,[0x5a4a3a,0x2a2a30,0x7a2a2a,0x3a4a5a]));for(const x of [0,w-0.06])pb("lac",x,0,0,x+0.06,2.3,d,MLB);pb("lac",0,0,0,w,2.3,0.06,MLB);
  pb("cromo",0,2.25,d-0.06,w,2.27,d-0.04,MLM);SH("fab",12,2,(u,v)=>[0.06+u*(w*0.75),0.12+v*2.1,d-0.05+Math.sin(u*31)*0.04],c,{});pb("espejo",0.1,0.4,0.065,w-0.1,2.0,0.07,mlRGB(0xc8d0d4));
  pb("wood",0.1,0.45,0.06,w-0.1,0.5,0.4,mlRGB(0xb08a5a));pcol(0,0,w,0.1,2.3);pcol(0,0,0.06,d,2.3);pcol(w-0.06,0,w,d,2.3);}
// letrero de caja de luz apagado (sin marca)
function mlLuminoso(w,h,y,col){pb("dark",0,y,0,w,y+h,0.12,MLN);pb("plas",0.04,y+0.04,0.12,w-0.04,y+h-0.04,0.125,mlVar(col,()=>0.5));}
// silla de espera de vigas (bancada metálica perforada)
function mlBancada(n){for(let i=0;i<n;i++){const x=i*0.56;pb("met",x+0.04,0.42,0.06,x+0.52,0.46,0.48,MLG);pb("met",x+0.04,0.46,0.02,x+0.52,0.86,0.06,MLG);}
  pb("dark",0,0.36,0.2,n*0.56,0.4,0.28,MLN);for(const x of [0.2,n*0.56-0.26])pb("dark",x,0,0.15,x+0.06,0.38,0.35,MLN);pcol(0,0,n*0.56,0.5,0.86);}
// vitrina de mesón con vidrio e iluminación (joyería, óptica, celulares)
function mlVitrina(w,d,R,tipo,alta){const h=alta?1.8:0.98,b=alta?0.3:0.62;pb("lac",0,0.06,0,w,b,d,ML.mueble);pb("dark",0.02,0,0.04,w-0.02,0.06,d-0.04,MLN);
  pb("lac",0,b,0,w,b+0.02,d,MLN);pb("glass",0.01,b+0.02,0.01,w-0.01,h,d-0.01,MLB);pb("cromo",0,h,0,w,h+0.015,d,MLM);
  for(const x of [0,w-0.012])pb("cromo",x,b,0,x+0.012,h,0.012,MLM),pb("cromo",x,b,d-0.012,x+0.012,h,d,MLM);
  const niv=alta?[b+0.02,b+0.5,b+0.95]:[b+0.02];for(const y of niv){pb("fab",0.05,y,0.05,w-0.05,y+0.015,d-0.05,mlRGB(0x101012));mlJoyas(0.08,w-0.08,y+0.015,0.08,d-0.08,tipo,R);}
  pcol(0,0,w,d,h);}
function mlJoyas(x0,x1,y,z0,z1,tipo,R){for(let x=x0;x<x1-0.08;x+=0.12+R()*0.08){if(R()<0.35)continue;const z=z0+R()*(z1-z0-0.06);
    if(tipo==="joya"){const c=mlRGB(R()<0.6?0xd8b048:0xd8dce0);pb("cromo",x,y,z,x+0.05,y+0.01,z+0.05,c);if(R()<0.4)pb("fab",x-0.01,y,z-0.01,x+0.07,y+0.06,z+0.01,mlRGB(0x1a1a20));}
    else if(tipo==="lentes"){pb("plas",x,y+0.01,z,x+0.13,y+0.045,z+0.008,mlRGB(mlPick(R,[0x1a1a1a,0x6a3a2a,0x2a3a6a,0xb08a5a])));pb("glass",x+0.01,y+0.015,z+0.008,x+0.12,y+0.04,z+0.01,MLB);}
    else if(tipo==="reloj"){CY("cromo",x+0.03,y,z+0.03,0.025,0.012,mlRGB(R()<0.5?0xd8b048:0xc8ccd0),10);pb("cuero",x+0.018,y,z-0.03,x+0.042,y+0.006,z+0.09,MLN);}
    else{pb("dark",x,y,z,x+0.07,y+0.012,z+0.14,MLN);pb("porc",x+0.004,y+0.012,z+0.006,x+0.066,y+0.013,z+0.134,mlRGB(0x10141a));}}}
// sillas sueltas: de visita (cuero), de bar, plásticas de patio de comidas
function mlSilla(col,tipo){if(tipo==="bar"){CY("cromo",0.2,0,0.2,0.18,0.02,MLM,10);CY("cromo",0.2,0.02,0.2,0.025,0.68,MLM,6);CY("cuero",0.2,0.7,0.2,0.18,0.06,col,12);pcol(0.04,0.04,0.36,0.36,0.76);return;}
  for(const x of [0.03,0.37])for(const z of [0.03,0.37])pb("met",x,0,z,x+0.025,0.44,z+0.025,MLV);
  pb(tipo==="cuero"?"cuero":"plas",0.02,0.44,0.02,0.42,0.49,0.42,col);pb(tipo==="cuero"?"cuero":"plas",0.02,0.49,0.37,0.42,0.86,0.42,col);pcol(0.02,0.02,0.42,0.42,0.5);}
function mlMesaRedonda(r,h,col){CY("dark",r,0,r,0.22,0.02,MLN,12);CY("dark",r,0.02,r,0.03,h-0.04,MLN,6);CY("lac",r,h-0.03,r,r,0.03,col,16);pcol(0.15,0.15,r*2-0.15,r*2-0.15,h);}
/* ---- rubros ---- */
const ML_PAL={
  mujer:[0xd8b8b0,0xe8e0d0,0x2a2a2e,0x8a2a3a,0x6a7a9a,0xc8a070,0xf0f0ec,0x5a6a4a],hombre:[0x1a2238,0x3a3a3c,0x8a8a88,0x5a4a3a,0xe8e8e4,0x2a4a6a,0x6a6a5a],
  ninos:[0xf0a8c0,0x9ad0f0,0xf8e070,0xa8e0a0,0xf0f0f0,0xf08a70,0xb8a0e0],bebe:[0xf8d8e0,0xd8ecf8,0xfaf4dc,0xe0f0dc,0xffffff],
  lenceria:[0x1a1a1a,0xe8d8d0,0xc8a0a8,0x8a2a3a,0xf0f0ec,0x6a5a7a],deporte:[0x1a1a1c,0xe8e8e8,0x2a5ab8,0xd83a2a,0x3a3a40,0x8ac83a]
};
/* ---- piezas de los interiores de cadena: copian el estándar de otras sucursales (sin marcas) ---- */
// piso propio del local, de muro a muro
function mlPiso(k,col){PF=ML.pf;pb(k,0.03,0.008,0.03,ML.W-0.03,0.012,ML.D-0.03,col,1|2|8|16|32);}
// corre el sistema de la pieza en curso y lo repone al terminar
function mlCorre(dx,dz,f){const o=PF,p=pmap(dx,dz);PF={ou:p[0],ov:p[1],k:o.k};f();PF=o;}
// disco plano que mira a +z (insignia en blanco)
function mlDisco(x,y,r,z,col){const P=a=>{const q=pmap(x+Math.cos(a)*r,z);return [q[0],PY+y+Math.sin(a)*r,q[1]];},c=pmap(x,z),C=[c[0],PY+y,c[1]],t=Math.PI/6;for(let i=0;i<12;i+=2)lq("lac",C,P(i*t),P((i+1)*t),P((i+2)*t),col);}
// mesón largo: busca dónde cabe cerca de z y se acorta si hay una puerta o una escalera en el camino
function mlMostrador(x,z,w,d,f){for(const k of [1,0.8,0.6,0.4])for(const q of [0,-0.3,0.3,-0.6,0.6,1.0,1.5])for(const u of k<1?[0,w*(1-k)]:[0])if(z+q>1&&mlSuelta(x+u,z+q,w*k,d,0,f))return z+q;return z;}
// estantería de muro: fondo fr, repisas blancas con cinta de precios, cabezal de color ce y luz debajo
function mlRepisas(w,d,h,R,tipos,fr,ce,paso){pb("lac",0,0,0,w,h,0.05,fr||MLB);pb("lac",0,0,0.05,w,0.12,d,MLB);
  for(let y=0.14;y<h-0.2;y+=paso||0.36){pb("lac",0.02,y,0.05,w-0.02,y+0.02,d-0.02,MLB);mlCara("plas",0.02,y-0.02,w-0.02,y+0.025,d-0.015,mlRGB(0xe8e2c8));mlProductos(0.04,w-0.04,y+0.02,d-0.32,d-0.05,mlPick(R,tipos),R,0.1);}
  if(ce){pb("lac",0,h,0,w,h+0.45,d+0.05,ce);pb("lamp",0.04,h-0.015,d-0.12,w-0.04,h-0.003,d-0.02,mlRGB(0xfff4e0));}pcol(0,0,w,d,h);}
// frente de listones de madera
function mlListones(x0,x1,y0,y1,z,col){for(let x=x0;x<x1-0.03;x+=0.09)pb("wood",x,y0,z,Math.min(x1,x+0.055),y1,z+0.025,col,1|2|32);}
function mlMesaCuad(w,d,col){pb("wood",0,0.72,0,w,0.76,d,col);CY("dark",w/2,0,d/2,0.2,0.02,MLN,10);CY("dark",w/2,0.02,d/2,0.03,0.7,MLN,6);pcol(0.1,0.1,w-0.1,d-0.1,0.76);}
// mesa con dos sillas enfrentadas a lo largo de x
function mlMesaDos(x,z,w,d,col,sillas,R){if(!mlSuelta(x,z,w,d,0,(a,b)=>mlMesaCuad(a,b,col)))return;mlSuelta(x-0.5,z+d/2-0.21,0.42,0.42,1,()=>mlSilla(mlRGB(mlPick(R,sillas)),"plas"));mlSuelta(x+w+0.08,z+d/2-0.21,0.42,0.42,3,()=>mlSilla(mlRGB(mlPick(R,sillas)),"plas"));}
// ropa: piso de madera clara, muros con doble barra y cabezal de color, barras dobles y mesas en filas, probadores al fondo
function mlRopa(R,estilo){ML.pal=ML_PAL[estilo]||ML_PAL.mujer;const W=ML.W,D=ML.D,c=mlRGB({mujer:0x8a2238,hombre:0x22303e,ninos:0xf0b030,bebe:0xe8c8d8}[estilo]||0x8a2238);ML.muro=mlRGB(0xf0ece4);mlPiso("wood",mlRGB(0xd6bd96));
  if(W>3.2)mlMuro("b",W-2.0,1.9,1.4,()=>{mlProbador(0.95,1.3,R);mlCorre(0.95,0,()=>mlProbador(0.95,1.3,R));});
  mlMuro("b",0.5,1.8,1.5,(w)=>{pb("lac",0,0,0,w,3.3,0.05,c);mlCorre(0,0.85,()=>{mlMeson(w,0.6,1.0,MLB);mlCaja(0.3,1.0,0.1);});});
  mlTramo("l",1.2,0.45,(w,d)=>mlMuroSeccion(w,d,R,c),0.3);mlTramo("r",1.2,0.45,(w,d)=>mlMuroSeccion(w,d,R,c),1.45);
  let f=0;for(let z=1.8;z<D-2.2;z+=2.0,f++){let i=f;for(let x=0.85;x+1.5<W-0.5;x+=2.3,i++){if(i%3===1)mlSuelta(x,z,1.5,0.9,0,(w,d)=>mlMesaDoblada(w,d,R));else if(i%3===2&&estilo!=="hombre")mlSuelta(x,z,1.2,1.2,0,()=>mlRackRedondo(R));else mlSuelta(x,z,1.5,1.1,0,(w,d)=>mlBarraDoble(w,d,R));}}
  mlSuelta(0.7,D-1.55,0.5,0.5,0,()=>mlManiqui(R,estilo!=="hombre"));if(W>4)mlSuelta(W-1.6,D-1.55,0.5,0.5,0,()=>mlManiqui(R,estilo==="mujer"));}
// lencería: muros blancos llenos de prendas chicas en cuatro alturas, cornisa de color con luz y fila de maniquíes a la entrada
function mlLenceria(R,col){ML.pal=ML_PAL.lenceria;const W=ML.W,D=ML.D,c=mlRGB(col||0xb04a78);mlPiso("pybal",mlRGB(0xe4e0d8));
  const muro=(w,d)=>{pb("lac",0,0,0,w,2.5,0.04,MLB);pb("lac",0,0,0.04,w,0.4,d,MLB);mlProductos(0.05,w-0.05,0.4,0.08,d-0.05,"doblada",R,0.1);for(const y of [2.35,1.9,1.45,1.0]){pb("cromo",0.04,y,0.28,w-0.04,y+0.02,0.3,MLM,1|2);for(let x=0.07;x<w-0.16;x+=0.125)if(R()<0.66){const k=mlVar(mlRGB(mlPick(R,ML.pal)),R,0.2),h=0.16+R()*0.14;mlCara("fab",x,y-0.05-h,x+0.1,y-0.05,0.3,k);mlCara("cromo",x+0.045,y-0.05,x+0.055,y+0.01,0.301,MLM);}}
    pb("lac",0,2.5,0,w,3.05,0.5,c);pb("lamp",0.04,2.485,0.1,w-0.04,2.498,0.44,mlRGB(0xfff4e0));pcol(0,0,w,d,2.5);};
  if(W>3.6)mlMuro("b",W-1.2,1.0,1.3,()=>mlProbador(0.95,1.2,R));
  mlMuro("b",0.5,1.8,1.5,(w)=>{pb("lac",0,0,0,w,3.05,0.05,c);mlCorre(0,0.85,()=>{mlMeson(w,0.6,1.0,MLB);pb("lac",0.1,0.35,0.6,w-0.1,0.6,0.605,c);mlCaja(0.3,1.0,0.1);});});
  mlTramo("l",1.2,0.45,muro,0.3);mlTramo("r",1.2,0.45,muro,0.3);let i=0;
  for(let z=2.0;z<D-3.0;z+=1.8,i++)for(let x=0.95;x+1.2<W-0.6;x+=1.9){if((i+(x>1.5?1:0))%2)mlSuelta(x,z,1.2,1.2,0,()=>mlRackRedondo(R));else mlSuelta(x,z,1.2,0.9,0,(w,d)=>mlMesaDoblada(w,d,R));}
  for(let x=0.7;x<W-1.7;x+=0.75)mlSuelta(x,D-1.55,0.5,0.5,0,()=>mlManiqui(R,true));}
// farmacias de cadena, tres tipos según el color: verde (autoservicio, piso oscuro y mesón con repisas al frente), azul (todo blanco, mesón
// largo con insignias y peines altos detrás) y popular (mesón azul cerca de la puerta con sellos rojos y cabezales amarillos)
function mlFarmacia(R,cadena){const W=ML.W,D=ML.D,c=mlRGB(cadena||0x2fa35a),tipo=cadena===0x2b62c4?"azul":cadena===0x2a9aa8?"popular":"verde",lz=mlRGB(0xfff4e0);ML.mueble=MLB;
  const turno=(zm)=>mlSuelta(W-0.9,zm+1.1,0.4,0.4,0,()=>{CY("met",0.2,0,0.2,0.04,1.0,MLG,8);pb("lac",0.08,1.0,0.12,0.32,1.35,0.28,c);pb("dark",0.12,1.12,0.28,0.28,1.18,0.282,MLN);pcol(0.1,0.1,0.3,0.3,1.35);});
  if(tipo==="popular"){const az=mlRGB(0x2448a0),am=mlRGB(0xf0c020),ro=mlRGB(0xd02a2a);mlPiso("pybal",mlRGB(0xe6e6e2));
    mlTramo("b",1.2,0.4,(w,d)=>mlRepisas(w,d,2.1,R,["remedio"],az,am,0.3),0.2);
    const zm=mlMostrador(0.3,Math.max(2.0,Math.min(5.0,D-5.0)),W-1.7,0.7,(w,d)=>{mlMeson(w,d,1.05,az);pb("lac",0,0.06,d,w,0.16,d+0.006,am);
      for(let x=0.8;x<w-0.4;x+=1.7){mlDisco(x,0.56,0.3,d+0.008,ro);mlDisco(x,0.56,0.2,d+0.012,MLB);mlDisco(x,0.56,0.13,d+0.016,ro);}for(let x=0.4;x<w-0.6;x+=2.4)mlCaja(x,1.05,0.15);});
    for(let z=1.3;z+0.56<zm-0.7;z+=1.4)for(let x=0.6;x<W-2.2;x+=2.3)mlSuelta(x,z,1.8,0.56,0,(w)=>mlGondolaBaja(w,2.0,R,"remedio")); // bodega a la vista detrás del mesón
    mlTramo("l",1.2,0.4,(w,d)=>mlRepisas(w,d,2.1,R,["frasco","remedio"],az,am,0.34),zm+1.1);
    mlTramo("r",1.2,0.06,(w)=>{pb("lac",0.1,0.9,0,w-0.1,2.3,0.03,az);pb("lac",0.18,1.5,0.03,w-0.18,2.2,0.035,MLB);pb("lac",0.18,1.0,0.03,w-0.18,1.4,0.035,am);},zm+1.6);
    turno(zm);mlSuelta(W/2-1.1,D-2.6,2.24,0.5,2,()=>mlBancada(4));return;}
  if(tipo==="azul"){const cl=mlRGB(0xe9eef2);mlPiso("pybal",mlRGB(0xd2d6d8));
    mlTramo("b",1.2,0.4,(w,d)=>mlRepisas(w,d,2.4,R,["remedio"],MLB,cl,0.3),0.2);
    const zm=mlMostrador(0.3,Math.min(3.5,D*0.36),Math.min(W-1.7,11),0.75,(w,d)=>{const b=w-1.1;pb("lac",0,0.1,0.04,b,1.0,d,MLB);pb("dark",0.03,0,0.1,b-0.03,0.1,d-0.08,MLN);RB("lac",-0.03,0.98,-0.02,b+0.02,1.06,d+0.05,0.03,MLB,{n:2});
      for(let x=0.1;x<b-0.5;x+=0.95){pb("dark",x-0.012,0.12,d,x,0.97,d+0.003,MLG,1|2|4|8|32);}for(let x=0.57;x<b-0.3;x+=1.9){mlDisco(x,0.6,0.2,d+0.006,c);mlDisco(x,0.6,0.13,d+0.01,MLB);mlDisco(x,0.6,0.1,d+0.014,c);mlCaja(x-0.18,1.06,0.15);}
      pb("lac",b+0.05,0.72,0.05,w,0.77,d-0.05,MLB);for(const x of [b+0.05,w-0.05])pb("lac",x,0,0.1,x+0.05,0.72,d-0.1,MLB);pcol(0,0,w,d,1.06);}); // tramo bajo accesible en la punta
    for(let x=0.7;x<Math.min(W-1.6,11);x+=1.7)mlSuelta(x,1.1,1.5,0.56,1,(w)=>mlGondolaBaja(Math.min(w,zm-1.9),2.2,R,"remedio"));
    mlPisoTramo(0.4,zm+1.0,Math.min(W-1.4,11.4),zm+1.55,c);
    const vit=(w,d)=>{pb("lac",0,0,0,w,2.45,0.05,MLB);pb("lac",0,0,0.05,w,0.35,d,MLB);pb("lac",0,2.2,0.05,w,2.45,d,MLB);for(const x of [0,w-0.04])pb("lac",x,0.35,0.05,x+0.04,2.2,d,MLB);for(let y=0.36;y<2;y+=0.37){pb("glass",0.04,y,0.05,w-0.04,y+0.012,d-0.05,MLB);mlProductos(0.06,w-0.06,y+0.012,0.12,d-0.1,R()<0.7?"frasco":"perfume",R,0.1);}
      pb("lamp",0.06,2.185,0.1,w-0.06,2.198,d-0.06,lz);pb("glass",0.04,0.36,d-0.02,w-0.04,2.2,d-0.01,MLB);for(const x of [w/2-0.06,w/2+0.04])pb("cromo",x,1.0,d-0.01,x+0.02,1.5,d+0.02,MLM);pcol(0,0,w,d,2.45);};
    mlTramo("l",1.2,0.42,vit,zm+1.7);mlTramo("r",1.2,0.42,vit,zm+1.7);turno(zm);
    for(let x=1.5;x+0.56<W-1.3;x+=2.0)for(let z=zm+2.1;z+1.8<D-1.3;z+=2.6)mlSuelta(x,z,1.8,0.56,1,(w)=>mlGondolaBaja(w,1.35,R,R()<0.5?"remedio":"frasco"));
    mlSuelta(W-2.6,zm+1.75,1.12,0.5,0,()=>mlBancada(2));return;}
  const gr=mlRGB(0x3a3e40),cen=c;mlPiso("pybal",mlRGB(0x7c8082));
  mlTramo("b",1.2,0.42,(w,d)=>{mlRepisas(w,d,2.3,R,["remedio"],MLB,cen,0.3);pb("lac",0,2.75,0,w,Math.min(ML.h-0.05,3.6),0.06,cen);},0.2);
  const zm=mlMostrador(0.3,Math.min(2.2,D*0.34),Math.min(W-1.8,10),0.85,(w,d)=>{pb("lac",0,0.06,0,w,0.98,d-0.3,MLB);pb("dark",0.02,0,0.04,w-0.02,0.06,d-0.04,MLN);pb("marmol",-0.02,0.98,-0.02,w+0.02,1.02,d-0.26,mlRGB(0xd8dad8));
    for(const y of [0.1,0.38,0.66]){pb("lac",0,y,d-0.3,w,y+0.02,d,MLB);mlCara("plas",0,y-0.01,w,y+0.04,d+0.003,cen);mlProductos(0.03,w-0.03,y+0.02,d-0.28,d-0.04,R()<0.5?"remedio":"juguete2",R,0.1);}
    for(let x=0;x<=w;x+=w/Math.max(1,Math.round(w/1.6)))pb("lac",Math.min(x,w-0.03),0.06,d-0.3,Math.min(x+0.03,w),1.0,d,MLB); // repisas de impulso al frente del mesón
    for(let x=0.5;x<w-0.6;x+=1.9){mlCaja(x,1.02,0.08);pb("glass",x-0.3,1.02,d-0.3,x+0.8,1.6,d-0.29,MLB);}pcol(0,0,w,d,1.02);});
  turno(zm);const lar=Math.max(1.2,Math.min(2.6,D-zm-3.4));
  for(let x=1.3;x+0.56<W-1.2;x+=1.95)for(let z=zm+1.9;z+lar<D-1.0;z+=lar+1.1)mlSuelta(x,z,lar,0.56,1,(w)=>{mlGondolaBaja(w,1.4,R,R()<0.5?"remedio":"frasco");for(const q of [-0.012,w])pb("lac",q,0.02,0,q+0.012,1.44,0.56,gr);});
  const lat=(w,d)=>mlRepisas(w,d,2.1,R,["frasco","perfume","remedio"],MLB,cen,0.36);mlTramo("l",1.2,0.42,lat,zm+1.2);mlTramo("r",1.2,0.42,lat,zm+1.6);
  // máquina de presión arterial
  mlSuelta(W-1.3,D-1.75,0.7,0.6,3,()=>{pb("plas",0,0,0,0.7,0.5,0.6,MLB);pb("cuero",0.05,0.5,0.05,0.65,0.58,0.55,mlRGB(0x2a3a5a));pb("plas",0.05,0.58,0,0.65,1.25,0.12,MLB);pb("plas",0.15,0.75,0.12,0.55,0.95,0.4,c);pcol(0,0,0.7,0.6,1.25);});}
// franja de color pintada en el piso
function mlPisoTramo(x0,z0,x1,z1,col){PF=ML.pf;pb("lac",x0,0.012,z0,x1,0.016,z1,col,1|2|8|16|32);}
function mlJoyeria(R,relojes){ML.mueble=mlRGB(0x2a2422);const W=ML.W,D=ML.D;
  mlTramo("b",1.3,0.5,(w)=>mlVitrina(w,0.5,R,relojes?"reloj":"joya",true),0.2);
  mlTramo("l",1.3,0.5,(w)=>mlVitrina(w,0.5,R,"joya",true),0.6);mlTramo("r",1.3,0.5,(w)=>mlVitrina(w,0.5,R,relojes?"reloj":"joya",true),0.6);
  const zc=Math.max(1.6,D*0.45);mlSuelta(0.8,zc,Math.max(1.2,W-1.6),0.6,0,(w,d)=>{mlVitrina(w,d,R,R()<0.5?"joya":"reloj");});
  mlSuelta(0.8,zc+1.0,0.4,0.4,0,()=>mlSilla(mlRGB(0x8a2a2a),"bar"));if(W>3)mlSuelta(2.0,zc+1.0,0.4,0.4,0,()=>mlSilla(mlRGB(0x8a2a2a),"bar"));
  mlMuro("b",W-1.0,0.8,0.7,()=>{pb("met",0,0,0,0.8,1.2,0.7,mlRGB(0x3a3c3a));CY("cromo",0.55,0.65,0.71,0.07,0.03,MLM,12);pcol(0,0,0.8,0.7,1.2);});}
function mlOptica(R){ML.mueble=MLB;const W=ML.W,D=ML.D;
  const muro=(w)=>{pb("lac",0,0,0,w,2.4,0.3,mlRGB(0xf4f2ee));for(let y=0.9;y<2.2;y+=0.22){pb("glass",0.04,y,0.04,w-0.04,y+0.008,0.28,MLB);mlJoyas(0.06,w-0.06,y+0.008,0.08,0.24,"lentes",R);}
    pb("lac",0,0,0.3,w,0.85,0.45,mlRGB(0xe8e4dc));pcol(0,0,w,0.45,2.4);};
  mlTramo("l",1.4,0.45,muro,0.3);mlTramo("r",1.4,0.45,muro,0.3);
  // gabinete de examen: sillón, foróptero y cartilla iluminada
  if(W>3)mlMuro("b",0.2,2.4,2.0,()=>{pb("lac",0,0,1.95,2.4,2.4,2.0,MLB);pb("lac",2.35,0,0,2.4,2.4,1.4,MLB);pb("lac",0.2,0.9,0.02,0.9,1.6,0.06,mlRGB(0xf8f8f4));
    for(let i=0;i<6;i++)pb("dark",0.3+i*0.02,1.5-i*0.1,0.06,0.8-i*0.02,1.52-i*0.1,0.062,MLN);
    pb("cuero",1.2,0,1.2,1.8,0.45,1.7,MLV);pb("cuero",1.2,0.45,1.2,1.8,0.55,1.75,mlRGB(0x2a3a5a));pb("cuero",1.2,0.55,1.65,1.8,1.25,1.75,mlRGB(0x2a3a5a));
    CY("cromo",1.0,0,1.0,0.03,1.3,MLM,8);pb("met",0.9,1.25,1.0,1.75,1.29,1.06,MLM);pb("dark",1.25,1.08,1.0,1.65,1.32,1.12,MLN);pcol(1.2,1.2,1.8,1.75,1.25);});
  mlSuelta(Math.max(0.6,W/2-0.7),D*0.55,1.4,0.75,0,(w,d)=>{pb("wood",0,0.72,0,w,0.76,d,mlRGB(0xe8e2d6));for(const x of [0.05,w-0.09])pb("met",x,0,0.3,x+0.04,0.72,0.34,MLV);
    pb("espejo",w/2-0.15,0.76,0.05,w/2+0.15,1.15,0.07,mlRGB(0xc8d0d4));mlJoyas(0.1,w-0.1,0.76,0.15,0.6,"lentes",R);pcol(0,0,w,d,0.76);});
  mlSuelta(Math.max(0.6,W/2-0.7)+0.2,D*0.55+0.9,0.42,0.42,0,()=>mlSilla(MLV,"cuero"));mlSuelta(Math.max(0.6,W/2-0.7)+0.8,D*0.55+0.9,0.42,0.42,0,()=>mlSilla(MLV,"cuero"));}
// zapatería: piso de madera clara, muros blancos iluminados con cajoneras abajo, paneles de color, tarimas blancas escalonadas y pufs
function mlCalzado(R,col){const W=ML.W,D=ML.D,c=mlRGB(col||0x3a6a5a),ma=mlRGB(0xc8a678);ML.pal=ML_PAL.mujer;mlPiso("wood",mlRGB(0xd8bf98));
  const muro=(w,d,n)=>{if((n||0)%4===2){pb("lac",0,0,0,w,2.9,0.3,c);pb("lac",0.15,0.9,0.3,w-0.15,2.4,0.32,MLB);pb("lac",0.2,0.95,0.32,w-0.2,2.35,0.325,mlVar(c,R,0.3));pcol(0,0,w,0.32,2.9);return;}
    pb("lac",0,0,0,w,2.45,0.05,MLB);pb("lac",0,0.06,0.05,w,0.55,d,MLB);pb("dark",0.02,0,0.05,w-0.02,0.06,d-0.05,MLN);pb("dark",w/2-0.004,0.08,d,w/2+0.004,0.53,d+0.002,MLG);
    for(let y=0.56;y<2.3;y+=0.3){if(y>0.6)pb("lac",0.03,y,0.05,w-0.03,y+0.02,0.33,MLB);pb("lamp",0.04,y+0.272,0.06,w-0.04,y+0.28,0.1,mlRGB(0xfff4e0),1|2|4|32);mlProductos(0.05,w-0.05,y+0.02,0.05,0.33,y>1.95?"cartera":"zapato",R,0.12);}
    pb("wood",0,2.45,0,w,2.9,0.36,ma);pcol(0,0,w,d,2.45);};
  if(D>5)mlMuro("b",0.5,2.0,1.6,(w)=>{pb("lac",0,0,0,w,2.9,0.06,c);mlCorre(0,0.95,()=>{mlMeson(w,0.6,1.0,MLB,ma);pb("lac",0.1,0.2,0.6,w-0.1,0.5,0.606,c);mlCaja(0.4,1.0,0.1);});});
  mlTramo("b",1.2,0.4,muro,D>5?2.7:0.5);mlTramo("l",1.2,0.4,muro,0.45);mlTramo("r",1.2,0.4,muro,0.45);
  const isla=(w,d)=>{pb("lac",0,0.06,0,w,0.42,d,MLB);pb("dark",0.04,0,0.04,w-0.04,0.06,d-0.04,MLN);pb("wood",0.02,0.1,d,w-0.02,0.38,d+0.004,ma);mlProductos(0.06,w*0.45,0.42,d/2-0.15,d/2+0.15,"zapato",R,0.05);
    pb("lac",w*0.5,0.42,0.06,w-0.06,0.8,d-0.06,MLB);mlProductos(w*0.5+0.04,w-0.08,0.8,d/2-0.15,d/2+0.15,"zapato",R,0.05);pcol(0,0,w,d,0.8);};
  let f=0;for(let z=D>5?2.2:1.0;z<D-1.9;z+=1.7,f++)for(let x=1.0;x+1.5<W-0.9;x+=2.6){if(!mlSuelta(x,z,1.5,0.8,0,isla))continue;
    mlSuelta(x+1.65,z+0.2,0.42,0.42,0,()=>{RB("cuero",0,0.02,0,0.42,0.44,0.42,0.04,f%2?c:mlRGB(0xe8e0d4),{n:2});pcol(0,0,0.42,0.42,0.44);});}
  mlSuelta(W/2-0.3,D-1.6,0.6,0.35,0,()=>{pb("espejo",0,0.03,0.1,0.6,0.6,0.13,mlRGB(0xc8d0d4));pcol(0,0,0.6,0.2,0.6);});}
// deportes: piso gris, muro claro ranurado con marcos negros y repisas iluminadas, rieles de focos negros, mesas negras y bancas de listones
function mlDeportes(R){const W=ML.W,D=ML.D,ma=mlRGB(0xb89468),pa=mlRGB(0xe0dcd2);ML.pal=ML_PAL.deporte;ML.muro=pa;mlPiso("pybal",mlRGB(0x8c9092));
  const muro=(w,d,n)=>{pb("lac",0,0,0,w,2.9,0.05,pa);for(let y=0.2;y<2.85;y+=0.2)mlCara("dark",0,y,w,y+0.012,0.052,mlRGB(0x8a867e));for(const x of [0,w-0.03])pb("dark",x,0,0.05,x+0.03,3.0,0.09,MLN);pb("dark",0,2.97,0.05,w,3.0,0.4,MLN);
    if(n%4===3){for(const y of [2.2,1.15]){pb("dark",0.04,y,0.3,w-0.04,y+0.025,0.325,MLN);mlColgadas(0.08,w-0.08,y,0.3,R,0.72);}for(let x=0.15;x<w-0.15;x+=0.26)if(R()<0.6)SPH("fab",x,2.6,0.14,0.09,mlRGB(mlPick(R,ML.pal)),1);}
    else for(let y=0.35;y<2.7;y+=0.32){pb("lac",0.03,y,0.05,w-0.03,y+0.025,0.35,MLB);mlCara("lamp",0.03,y+0.004,w-0.03,y+0.02,0.352,mlRGB(0xf4f8ff));mlProductos(0.05,w-0.05,y+0.025,0.06,0.34,"zapato",R,0.1);}pcol(0,0,w,0.38,2.9);};
  mlMuro("b",0.5,2.2,1.7,(w)=>{pb("dark",0,0,0,w,3.0,0.06,MLN);pb("dark",0.2,1.5,0.06,w-0.2,2.5,0.1,mlRGB(0x101418));mlCorre(0,1.0,()=>{mlMeson(w,0.65,1.0,MLN,ma);mlListones(0.02,w-0.02,0.08,0.94,0.65,ma);mlCaja(0.5,1.0,0.1);});});
  mlTramo("b",1.2,0.4,muro,2.9);mlTramo("l",1.2,0.4,muro,0.45);mlTramo("r",1.2,0.4,muro,0.45);
  const mesa=(w,d)=>{for(const [x0,z0,x1,z1,h] of [[0,0,w*0.62,d,0.7],[w*0.4,0.12,w,d-0.12,0.45]]){pb("dark",x0,h-0.03,z0,x1,h,z1,MLN);for(const x of [x0,x1-0.03])for(const z of [z0,z1-0.03])pb("dark",x,0,z,x+0.03,h,z+0.03,MLN);}
    mlProductos(0.06,w*0.38,0.7,d/2-0.15,d/2+0.15,"zapato",R,0.05);mlProductos(w*0.66,w-0.04,0.45,d/2-0.15,d/2+0.15,"zapato",R,0.05);pcol(0,0,w,d,0.7);};
  const banca=(w,d)=>{for(let z=0;z<d-0.03;z+=0.08)pb("wood",0,0.4,z,w,0.44,z+0.055,ma);for(const x of [0.1,w-0.14])pb("dark",x,0,0.03,x+0.04,0.4,d-0.03,MLN);pcol(0,0,w,d,0.44);};
  let f=0;for(let z=2.2;z<D-2.0;z+=1.7,f++){let i=f;for(let x=1.1;x+1.5<W-0.9;x+=2.5,i++){const t=i%4;if(t===0)mlSuelta(x,z,1.5,0.9,0,mesa);else if(t===1)mlSuelta(x,z+0.2,1.5,0.45,0,banca);else if(t===2)mlSuelta(x,z,1.5,1.1,0,(w,d)=>mlBarraDoble(w,d,R));else mlTarima(x,z,1,R,false);}}
  PF=ML.pf;for(let x=1.2;x<W-0.6;x+=2.4){pb("dark",x-0.02,ML.h-0.4,0.6,x+0.02,ML.h-0.36,D-0.8,MLN);for(let z=1.2;z<D-1;z+=1.8){pb("dark",x-0.05,ML.h-0.56,z,x+0.05,ML.h-0.4,z+0.1,MLN);pb("lamp",x-0.04,ML.h-0.565,z+0.01,x+0.04,ML.h-0.56,z+0.09,mlRGB(0xfff4e0),1|2|4|16|32);}}
  mlSuelta(W-1.5,D-3.0,0.9,0.9,0,()=>{pb("met",0,0,0,0.9,0.7,0.9,MLV);for(let i=0;i<9;i++)SPH("goma",0.18+(i%3)*0.27,0.8,0.18+Math.floor(i/3)*0.27,0.11,mlRGB(mlPick(R,[0xf0f0f0,0xe8a020,0x1a1a1a,0xd83a2a])),1);pcol(0,0,0.9,0.9,0.9);});}
function mlSucursal(R,c){const W=ML.W,D=ML.D,w0=Math.min(W-2.4,11); // mesón blanco con listones, frentes negros por módulo, mamparas, pantallas en el muro y bancadas de espera
  mlMuro("b",(W-w0)/2,w0,3.0,(w)=>{pb("pint",0,0,0,w,3.2,0.05,MLB);const n=Math.floor(w/2.2),p=w/n;
    for(let i=0;i<n;i++){const x=p*i;if(i%2===0){pb("dark",x+0.4,1.9,0.05,x+p-0.3,2.75,0.12,MLN);pb("porc",x+0.44,1.94,0.12,x+p-0.34,2.71,0.123,mlRGB(0x1a2a38));}else{pb("lac",x+0.5,1.7,0.05,x+p-0.5,2.6,0.06,c);pb("lac",x+0.62,1.8,0.06,x+p-0.62,2.1,0.063,MLB);}}
    const z=2.0;pb("lac",0,0.08,z,w,1.02,z+0.7,MLB);pb("dark",0,0,z+0.04,w,0.08,z+0.64,MLN);for(const y of [0.32,0.56,0.8])pb("dark",0,y,z+0.7,w,y+0.012,z+0.703,MLG);pb("lac",-0.03,1.02,z-0.03,w+0.03,1.06,z+0.74,MLB);
    for(let i=0;i<n;i++){const x=p*i+p/2;pb("lac",x-0.42,0.42,z+0.703,x+0.42,1.02,z+0.72,MLN);pb("lac",x-0.08,0.66,z+0.72,x+0.08,0.8,z+0.724,c);mlCaja(x-0.2,1.06,z+0.15);pb("dark",x-0.75,1.06,z+0.5,x-0.52,1.3,z+0.53,MLN);
      pb("glass",x+0.55,1.06,z+0.1,x+0.57,1.6,z+0.7,MLB);PF={...PF};const q=PF,o=pmap(x-0.2,1.25);PF={ou:o[0],ov:o[1],k:(q.k+2)%4};mlSilla(MLV,"cuero");PF=q;}
    pcol(0,z,w,z+0.7,1.06);});
  for(let x=(W-w0)/2;x<(W+w0)/2-2.3;x+=2.9)for(const z of [5.2,6.6])if(z<D-1.6)mlSuelta(x,z,2.24,0.5,2,()=>mlBancada(4));
  for(const s of ["l","r"])mlTramo(s,1.6,0.5,(w)=>{pb("lac",0,0.06,0,w,0.9,0.5,MLB);pb("lac",0,0.9,0,w,2.4,0.05,c);for(let x=0.15;x<w-0.15;x+=0.32){pb("dark",x,0.9,0.15,x+0.09,1.08,0.17,MLN);}pb("lac",0.2,1.35,0.05,w-0.2,2.1,0.06,MLB);pcol(0,0,w,0.5,0.9);},0.6);}
function mlTelefonia(R,col){const W=ML.W,D=ML.D,c=mlRGB(col||0xd83a2a);ML.mueble=MLB;if(W>12)return mlSucursal(R,c);
  // muro de marca: panel de color y ganchos con accesorios
  mlTramo("b",1.5,0.3,(w)=>{pb("lac",0,0,0,w,2.6,0.08,c);pb("lac",0,0.9,0.08,w,2.2,0.1,MLB);for(let y=1.0;y<2.1;y+=0.22)for(let x=0.1;x<w-0.1;x+=0.18){if(R()<0.3)continue;pb("cromo",x+0.03,y+0.13,0.1,x+0.035,y+0.135,0.2,MLM);pb("plas",x,y,0.16,x+0.08,y+0.14,0.18,mlRGB(mlPick(R,[0x1a1a1a,0xe8e8e8,0x2a6ab8,0xe86ab0,0x8ac83a])));}pcol(0,0,w,0.3,2.6);},0.2);
  // mesas de exhibición con teléfonos de muestra
  for(let z=1.4;z<D-1.6;z+=1.7)mlSuelta(W/2-0.8,z,1.6,0.8,0,(w,d)=>{pb("lac",0,0.06,0.1,w,0.9,d-0.1,MLB);pb("lac",-0.03,0.9,-0.03,w+0.03,0.94,d+0.03,MLB);
    for(let x=0.15;x<w-0.15;x+=0.3)for(const z0 of [0.15,d-0.33]){pb("dark",x,0.94,z0,x+0.1,0.99,z0+0.18,MLN);pb("dark",x+0.02,0.99,z0+0.04,x+0.08,1.12,z0+0.06,MLN);}pcol(0,0,w,d,0.94);});
  // escritorio de atención con dos sillas y turnero
  mlMuro("l",D*0.25,1.4,1.4,(w)=>{pb("lac",0,0.72,0.1,w,0.76,0.8,MLB);pb("lac",0,0,0.1,0.05,0.72,0.8,MLB);pb("lac",w-0.05,0,0.1,w,0.72,0.8,MLB);mlCaja(0.5,0.76,0.2);pcol(0,0.1,w,0.8,0.76);
    PF={...PF};const p=pmap(0.3,0.95);PF={ou:p[0],ov:p[1],k:PF.k};mlSilla(MLV,"cuero");});
  mlSuelta(W-0.7,D-1.2,0.35,0.35,0,()=>{CY("met",0.17,0,0.17,0.035,1.1,MLG,8);pb("lac",0.04,1.1,0.08,0.3,1.45,0.26,c);pcol(0.05,0.05,0.3,0.3,1.45);});}
function mlVitrinaFundas(w,d,R){pb("lac",0,0,0,w,0.12,d,MLB);pb("lac",0,0.12,0,w,2.2,0.03,MLB);for(const x of [0,w-0.04])for(const z of [0,d-0.04])pb("met",x,0.12,z,x+0.04,2.2,z+0.04,MLM);pb("lac",0,2.2,0,w,2.32,d,MLB);pb("glass",0.04,0.12,d-0.015,w-0.04,2.2,d-0.005,MLB);
  for(let y=0.2;y<2.1;y+=0.32){pb("glass",0.04,y,0.03,w-0.04,y+0.01,d-0.04,MLB);for(let x=0.07;x<w-0.12;x+=0.12)if(R()<0.6)pb("plas",x,y+0.01,d*0.45,x+0.085,y+0.18,d*0.45+0.02,mlRGB(mlPick(R,[0x1a1a1e,0xe85a9a,0x3a8ae8,0xf0f0ec,0xd83a3a,0x4ab8a0,0x8a5ac8,0xf0c040])),8);}pcol(0,0,w,d,2.3);}
function mlElectronica(R){const W=ML.W,D=ML.D;ML.mueble=mlRGB(0x3a3c40);
  mlSuelta(0.25,D-1.65,Math.min(1.5,W*0.3),0.55,0,(w,d)=>mlVitrinaFundas(w,d,R));if(W>4)mlSuelta(W-2.7,D-1.65,1.5,0.55,0,(w,d)=>mlVitrinaFundas(w,d,R));
  mlTramo("r",1.2,0.25,(w)=>{pb("lac",0,0.5,0,w,2.4,0.03,MLB);for(let y=0.65;y<2.3;y+=0.24)for(let x=0.06;x<w-0.1;x+=0.15)if(R()<0.6)pb("plas",x,y,0.08,x+0.1,y+0.17,0.1,mlRGB(mlPick(R,[0x1a1a1a,0xe8e8e8,0x2a6ab8,0xe86ab0,0x8ac83a,0xd84a3a])),8);pcol(0,0,w,0.25,2.4);},0.4,2.2);
  mlTramo("b",1.0,0.45,(w)=>{for(const x of [0,w-0.04])pb("met",x,0,0,x+0.04,2.2,0.45,MLV);for(let y=0.2;y<2.1;y+=0.45){pb("met",0,y,0,w,y+0.025,0.45,MLG);mlProductos(0.04,w-0.04,y+0.025,0.03,0.43,"electro",R,0.2);}pcol(0,0,w,0.45,2.2);},0.2);
  mlMuro("l",0.4,1.8,0.7,(w,d)=>{pb("wood",0,0.86,0,w,0.9,d,mlRGB(0x8a6a4a));for(const x of [0.05,w-0.1])pb("met",x,0,0.05,x+0.05,0.86,d-0.05,MLV);
    pb("dark",0.3,0.9,0.15,0.7,1.15,0.45,MLN);pb("met",1.0,0.9,0.3,1.3,0.94,0.5,mlRGB(0xc8a020));CY("met",1.5,0.9,0.4,0.05,0.12,mlRGB(0x2a6ab8),8);pb("dark",0,1.4,0,w,1.42,0.25,MLV);pcol(0,0,w,d,0.9);});
  mlSuelta(0.4,D*0.55,Math.min(3,W-0.8),0.6,0,(w,d)=>mlVitrina(w,d,R,"tel"));}
function mlBelleza(R,col){const W=ML.W,D=ML.D,c=mlRGB(col||0xd8a0b0);ML.mueble=MLB;
  const muro=(w)=>{pb("lac",0,0,0,w,2.4,0.38,MLB);pb("lac",0,2.2,0.0,w,2.4,0.4,c);for(let y=0.5;y<2.1;y+=0.32){pb("glass",0.03,y,0.04,w-0.03,y+0.01,0.36,MLB);mlProductos(0.05,w-0.05,y+0.01,0.06,0.34,R()<0.5?"perfume":"frasco",R,0.25);}
    pb("lamp",0.03,2.16,0.3,w-0.03,2.18,0.34,mlRGB(0xfff4e0));pcol(0,0,w,0.4,2.4);};
  mlTramo("l",1.2,0.4,muro,0.3);mlTramo("r",1.2,0.4,muro,0.3);mlTramo("b",1.2,0.4,muro,1.2);
  mlSuelta(W/2-0.6,D*0.5,1.2,1.2,0,(w,d)=>{pb("lac",0,0.06,0,w,0.95,d,MLB);pb("lac",0,0.95,0,w,0.98,d,c);mlProductos(0.1,w-0.1,0.98,0.1,0.5,"perfume",R,0.2);mlProductos(0.1,w-0.1,0.98,0.6,1.0,"frasco",R,0.2);
    pb("espejo",w/2-0.2,0.98,d/2-0.02,w/2+0.2,1.45,d/2+0.02,mlRGB(0xc8d0d4));pcol(0,0,w,d,0.98);});
  mlMuro("b",0.2,1.0,0.6,(w,d)=>{mlMeson(w,d,1.0,c);mlCaja(0.3,1.0,0.1);});}
function mlPeluqueria(R){const W=ML.W,D=ML.D;
  // puestos: espejo grande, repisa y sillón hidráulico
  mlTramo("l",1.2,1.6,(w,d)=>{pb("espejo",0.1,0.9,0.01,w-0.1,2.0,0.03,mlRGB(0xc8d0d4));pb("lac",0.1,0.85,0,w-0.1,0.9,0.3,MLN);mlProductos(0.15,w-0.15,0.9,0.05,0.25,"frasco",R,0.3);
    CY("cromo",w/2,0,0.95,0.26,0.05,MLM,14);CY("cromo",w/2,0.05,0.95,0.05,0.38,MLM,8);RB("cuero",w/2-0.28,0.43,0.7,w/2+0.28,0.58,1.2,0.05,MLN,{n:2});RB("cuero",w/2-0.28,0.58,1.12,w/2+0.28,1.15,1.24,0.05,MLN,{n:2});
    pb("cromo",w/2-0.32,0.62,0.75,w/2-0.28,0.66,1.15,MLM);pb("cromo",w/2+0.28,0.62,0.75,w/2+0.32,0.66,1.15,MLM);pcol(w/2-0.32,0.65,w/2+0.32,1.24,1.15);pcol(0.1,0,w-0.1,0.3,0.9);},0.4,1.2);
  // lavapelos al fondo
  mlTramo("b",1.0,1.3,(w)=>{pb("porc",0.15,0.6,0,w-0.15,0.95,0.45,mlRGB(0x1a1a1c));pb("porc",0.25,0.95,0.05,w-0.25,1.0,0.4,MLN);RB("cuero",0.15,0.4,0.45,w-0.15,0.55,1.25,0.05,MLN,{n:2});pb("dark",0.2,0,0.6,w-0.2,0.4,1.1,MLV);pcol(0.15,0,w-0.15,1.25,1.0);},0.2);
  mlMuro("r",D-2.2,1.8,0.6,(w,d)=>{RB("cuero",0,0.4,0,w,0.55,d,0.05,mlRGB(0x6a4a3a),{n:2});RB("cuero",0,0.55,0,w,0.95,0.15,0.05,mlRGB(0x6a4a3a),{n:2});for(const x of [0.1,w-0.15])pb("met",x,0,0.1,x+0.05,0.4,d-0.1,MLV);pcol(0,0,w,d,0.95);});
  mlMuro("r",0.3,1.2,0.5,(w,d)=>{mlMeson(w,d,1.05,MLN);mlCaja(0.3,1.05,0.1);});}
function mlLibreria(R){const W=ML.W,D=ML.D;
  const est=(w)=>{pb("wood",0,0,0,w,2.4,0.04,mlRGB(0x6a4a30));for(const x of [0,w-0.04])pb("wood",x,0,0,x+0.04,2.4,0.32,mlRGB(0x6a4a30));for(let y=0.08;y<2.3;y+=0.36){pb("wood",0,y,0,w,y+0.025,0.32,mlRGB(0x7a5a3a));mlProductos(0.05,w-0.05,y+0.025,0.04,0.3,"libro",R,0.12);}pcol(0,0,w,0.32,2.4);};
  mlTramo("l",1.0,0.32,est,0.3);mlTramo("r",1.0,0.32,est,0.3);mlTramo("b",1.0,0.32,est,0.2);
  for(let z=1.4;z<D-1.8;z+=1.6)mlSuelta(W/2-0.8,z,1.6,0.9,0,(w,d)=>{pb("wood",0,0.78,0,w,0.82,d,mlRGB(0x8a6a4a));pb("wood",0.05,0,0.05,w-0.05,0.78,d-0.05,mlRGB(0x5a3e28));
    for(let x=0.08;x<w-0.3;x+=0.3)for(let i=0;i<2+R()*4;i++)pb("plas",x,0.82+i*0.03,0.1+R()*0.3,x+0.22,0.85+i*0.03,0.4+R()*0.3,mlRGB(mlPick(R,[0x8a2a2a,0x2a4a7a,0xe8e4dc,0x3a6a3a,0xd8a030])));pcol(0,0,w,d,0.82);});
  mlSuelta(0.4,D-1.3,1.3,0.6,0,(w,d)=>{mlMeson(w,d,1.0,mlRGB(0x5a3e28));mlCaja(0.4,1.0,0.1);});}
// pastelería de cadena: faja verde lima sobre el mesón, panes en repisas inclinadas, vitrinas curvas de tortas y mesas claras
function mlPasteleria(R,col){const W=ML.W,c=mlRGB(col),cf=mlRGB(0x3a2a20),cr=mlRGB(0xe8dcc4),ma=mlRGB(0xa87a4a);mlPiso("pybal",mlRGB(0xdccfb8));
  for(const ancho of [9,7.5,6,4.5])if(ancho<W-0.8&&mlMuro("b",0.4,ancho,1.75,(w)=>{pb("lac",0,0,0,w,2.35,0.04,cr);pb("lac",0,2.35,0,w,3.35,0.1,c);pb("lamp",0.05,2.335,0.04,w-0.05,2.348,0.1,mlRGB(0xfff0d0));
      for(let y=0.9;y<2.2;y+=0.42){pb("wood",0,y,0.04,w*0.62,y+0.03,0.42,ma);pb("wood",0,y+0.03,0.4,w*0.62,y+0.09,0.42,ma);for(let x=0.1;x<w*0.62-0.3;x+=0.17)if(R()<0.5)RB("fab",x,y+0.03,0.1,x+0.14,y+0.11,0.1+(R()<0.4?0.28:0.18),0.035,mlVar(mlRGB(0xc88a4a),R,0.3),{n:1});}
      pb("lac",0,0,0.04,w*0.62,0.88,0.42,cf);pb("lac",w*0.66,0,0.04,w,0.92,0.55,cf);pb("met",w*0.7,0.92,0.1,w*0.7+0.8,1.4,0.5,MLM);pb("dark",w*0.7+0.05,1.1,0.5,w*0.7+0.75,1.3,0.52,MLN);CY("cromo",w*0.7+1.0,0.92,0.3,0.08,0.38,MLN,10);
      for(let x=w*0.66;x+0.75<w;x+=0.85)pb("dark",x,1.6,0.04,x+0.75,2.15,0.08,mlRGB(0x1c1814));
      mlCorre(0,1.05,()=>{const v=w-1.5;pb("lac",0,0.06,0,w,0.5,0.7,cf);pb("marmol",0,0.5,0,v,0.53,0.7,MLB);pb("lac",v,0.5,0,w,1.0,0.7,cf);pb("marmol",v-0.02,1.0,-0.02,w+0.02,1.04,0.72,cr);mlCaja(v+0.6,1.04,0.1);pb("dark",0.02,0,0.06,w-0.02,0.06,0.62,MLN);
        pb("glass",0,0.53,0.69,v,1.2,0.7,MLB);pb("glass",0,1.3,0.02,v,1.31,0.5,MLB);pb("glass",0,0.9,0.1,v,0.91,0.62,MLB);for(let x=0;x<=v+0.01;x+=v/Math.max(1,Math.round(v/1.3)))pb("cromo",Math.min(x,v-0.02),0.53,0.02,Math.min(x+0.02,v),1.3,0.69,MLM,4|8);
        pb("lamp",0.03,1.28,0.1,v-0.03,1.295,0.14,mlRGB(0xfff0d0));
        for(const [y,z] of [[0.54,0.4],[0.91,0.34]])for(let x=0.2;x<v-0.15;x+=0.34){if(R()<0.45)continue;const t=mlRGB(mlPick(R,[0xf4ece0,0x5a3222,0xe8a0a8,0xf0d488,0xb8402a]));CY("lac",x,y,z,0.13,0.01,MLB,12);CY("plas",x,y+0.01,z,0.11,0.08,t,12);if(R()<0.6)SPH("plas",x,y+0.1,z,0.02,mlRGB(0xb82a2a),1);}
        pcol(0,0,w,0.7,1.1);});pcol(0,0,w,0.45,2.2);}))break;
  PF=ML.pf;pb("wood",0.03,0.02,0,W-0.03,1.1,0.02,ma,1|2);pb("lac",0.03,2.35,0,W-0.03,2.75,0.03,c); // zócalo de madera y faja de color a todo el largo
  for(let z=2.15;z+0.65<ML.D-0.95;z+=1.4)for(let x=0.9;x<W-1.2;x+=2.05)mlMesaDos(x,z,0.65,0.65,cr,[0xd8c8a8,0xd8c8a8,0xb8a888],R);for(let x=10.4;x<W-1.2;x+=2.05)mlMesaDos(x,0.35,0.65,0.65,cr,[0xd8c8a8,0xb8a888],R);}
// donas y café: mesón de listones claros con cubierta blanca, vitrina alta de bandejas inclinadas, alero magenta con luz, muro gris y banca naranja
function mlDonas(R){const W=ML.W,D=ML.D,na=mlRGB(0xe8662a),mg=mlRGB(0xc82a68),gr=mlRGB(0x6e7276),ma=mlRGB(0xd0ab7c);mlPiso("pybal",mlRGB(0xb8b4ae));
  mlMuro("b",0.2,Math.min(W-0.4,5.5),1.85,(w)=>{pb("lac",0,0,0,w,3.2,0.04,gr);pb("lac",0,0,0.04,w,0.9,0.55,MLV);pb("marmol",0,0.9,0.04,w,0.94,0.57,MLB);pb("met",0.3,0.94,0.1,1.0,1.4,0.5,MLM);pb("dark",0.35,1.1,0.5,0.95,1.3,0.52,MLN);for(const x of [1.15,1.4])CY("cromo",x,0.94,0.3,0.08,0.38,MLN,10);
    for(const y of [1.6,1.95])pb("dark",w*0.4,y,0.04,w,y+0.02,0.3,MLN);for(const y of [1.62,1.97])for(let x=w*0.4+0.1;x<w-0.1;x+=0.16)if(R()<0.7)CY("plas",x,y,0.17,0.05,0.16,mlRGB(mlPick(R,[0xe8662a,0xc82a68,0xf0ece4,0x3a2a20])),8);
    for(let x=0.1;x+0.8<w;x+=0.9)pb("dark",x,2.35,0.04,x+0.8,2.85,0.1,mlRGB(0x14161a));
    pb("lac",-0.05,2.95,0.5,w+0.05,3.15,1.95,mg);for(let x=0.3;x+0.6<w;x+=0.95)pb("lamp",x,2.94,1.1,x+0.6,2.95,1.35,mlRGB(0xfff4e0));
    mlCorre(0,1.15,()=>{const v=w*0.52;pb("lac",0,0.06,0,w,0.98,0.66,ma);mlListones(v,w,0.08,0.96,0.66,ma);pb("dark",0.02,0,0.06,w-0.02,0.06,0.6,MLN);pb("marmol",v,0.98,-0.02,w+0.02,1.03,0.7,MLB);mlCaja(w-1.0,1.03,0.1);
      pb("dark",0,0.28,0.66,v,0.32,0.72,MLN);pb("glass",0,0.32,0.7,v,1.45,0.71,MLB);pb("dark",0,1.45,0,v,1.49,0.72,MLN);for(const x of [0,v-0.025])pb("dark",x,0.98,0,x+0.025,1.45,0.7,MLN);
      for(let k=0;k<3;k++){const y=1.0+k*0.15,z=0.5-k*0.17;pb("met",0.04,y,z-0.09,v-0.04,y+0.012,z+0.09,MLM);for(let x=0.14;x<v-0.1;x+=0.16)if(R()<0.6)LT("plas",x,y+0.012,z,[[0.02,0],[0.06,0.01],[0.07,0.03],[0.06,0.05],[0.02,0.05]],mlRGB(mlPick(R,[0xe8a0b0,0x6a3a2a,0xf0d080,0xf0f0ec,0xe8862a])),{seg:8});}
      pcol(0,0,w,0.7,1.2);});pcol(0,0,w,0.57,1.5);});
  mlTramo("l",1.6,0.6,(w)=>{pb("lac",0,0.06,0,w,0.4,0.55,ma);pb("cuero",0,0.4,0,w,0.48,0.58,na);pb("cuero",0,0.55,0,w,1.05,0.1,na);pb("lac",0,1.05,0,w,2.6,0.03,gr);pcol(0,0,w,0.58,0.5);},2.9);
  mlTramo("r",1.6,0.05,(w)=>{pb("lac",0,1.1,0,w,2.6,0.03,gr);mlListones(0,w,0.1,1.1,0,ma);},2.9);
  for(let z=3.2;z+0.65<D-1.1;z+=1.6){if(!mlSuelta(0.7,z,0.65,0.65,0,(w,d)=>mlMesaCuad(w,d,ma)))continue;mlSuelta(1.45,z+0.1,0.42,0.42,3,()=>mlSilla(MLV,"plas"));}
  if(W>4.4)for(let z=3.6;z+0.65<D-1.1;z+=1.6)mlMesaDos(W-1.3,z,0.65,0.65,ma,[0x2a2c30],R);}
function mlCafeteria(R){const W=ML.W,D=ML.D,c=mlRGB(0x3a2a20);
  // barra: vitrina de pasteles, cafetera y molinos, repisa de tazas y pizarra de menú apagada
  mlMuro("b",0.2,Math.min(W-0.4,3.6),1.6,(w)=>{pb("lac",0,0,0,w,0.9,0.6,mlRGB(0x2a2422));pb("wood",0,0.9,0,w,0.94,0.6,mlRGB(0x8a6a4a));pb("met",0.3,0.94,0.1,1.0,1.4,0.5,MLM);pb("dark",0.35,1.1,0.5,0.95,1.3,0.52,MLN);
    for(const x of [1.15,1.4])CY("cromo",x,0.94,0.3,0.08,0.38,MLN,10);for(let y=1.6;y<2.3;y+=0.32){pb("wood",0,y,0,w,y+0.03,0.3,mlRGB(0x6a4a30));for(let x=0.1;x<w-0.1;x+=0.15)CY("porc",x,y+0.03,0.15,0.045,0.07,MLB,8);}
    mlLuminoso(Math.min(w,2.4),0.6,2.4,c);
    PF={...PF};const p=pmap(0,1.0);PF={ou:p[0],ov:p[1],k:PF.k};pb("lac",0,0.06,0,w,1.0,0.6,c);pb("glass",0.05,1.0,0.02,w*0.6,1.45,0.58,MLB);
    for(let x=0.15;x<w*0.6-0.15;x+=0.22){pb("plas",x,1.02,0.15,x+0.16,1.1,0.4,mlRGB(mlPick(R,[0xe8d0a0,0x6a3a2a,0xf0e8d8,0xd87a5a])));}
    pb("marmol",-0.02,1.0,-0.02,w+0.02,1.03,0.62,MLB);mlCaja(w-0.6,1.03,0.1);pcol(0,0,w,0.6,1.03);});
  for(let z=2.2;z<D-0.9;z+=1.6)for(let x=0.3;x<W-0.9;x+=1.7){if(!mlSuelta(x,z,0.7,0.7,0,()=>mlMesaRedonda(0.35,0.75,MLB)))continue;
    mlSuelta(x-0.45,z+0.15,0.42,0.42,1,()=>mlSilla(mlRGB(0x3a3a3a),"plas"));if(x+1.15<W)mlSuelta(x+0.75,z+0.15,0.42,0.42,3,()=>mlSilla(mlRGB(0x3a3a3a),"plas"));}}
// hamburguesería de cadena: cocina de acero, mesón oscuro con listones, menús apagados, tótems blancos en postes, cielo de listones, mesas de madera clara y banca corrida
function mlComidaRapida(R){const W=ML.W,D=ML.D,ma=mlRGB(0xcfa878),cf=mlRGB(0x3a2c24),be=mlRGB(0xb09468);mlPiso("pybal",mlRGB(0x8f8a82));
  for(const ancho of [9,7.5,6,4.5])if(ancho<=W-0.4&&mlMuro("b",0.2,ancho,3.0,(w)=>{pb("lac",0,0,0,w,3.6,0.04,cf);
    for(let x=0;x<w-0.6;x+=0.7){const t=Math.floor(x/0.7)%3;pb("met",x,0,0.05,x+0.65,0.9,0.85,MLM);
      if(t===0){pb("dark",x+0.08,0.9,0.15,x+0.57,0.92,0.75,MLN);pb("cromo",x+0.12,0.92,0.2,x+0.3,1.05,0.5,MLM);pb("cromo",x+0.35,0.92,0.2,x+0.53,1.05,0.5,MLM);}
      else if(t===1)pb("dark",x+0.03,0.9,0.1,x+0.62,0.94,0.8,MLV);else{pb("met",x+0.03,0.9,0.4,x+0.62,1.35,0.8,MLM);pb("lamp",x+0.06,1.3,0.45,x+0.59,1.32,0.75,mlRGB(0xff9a50));}}
    pb("met",0,2.0,0.04,w,2.3,0.9,MLM);pcol(0,0,w,0.9,0.9);
    pb("lac",0,2.45,1.5,w,3.3,1.6,cf);for(let x=0.15;x+1.2<w;x+=1.3)pb("dark",x,2.52,1.6,x+1.2,3.22,1.64,mlRGB(0x14161a));
    mlCorre(0,2.25,()=>{pb("lac",0,0.06,0,w,1.02,0.65,MLN);mlListones(0,w,0.1,0.98,0.65,ma);pb("marmol",-0.02,1.02,-0.02,w+0.02,1.07,0.72,mlRGB(0x26262a));for(let x=0.5;x<w-0.5;x+=2.2)mlCaja(x,1.07,0.15);
      for(let x=1.5;x<w-0.5;x+=2.2){pb("plas",x,1.07,0.25,x+0.42,1.085,0.55,mlRGB(0x5a3a2a));}pcol(0,0,w,0.7,1.07);});}))break;
  // tótems de autoatención de dos caras, en postes
  for(let x=1.2;x<W-1.5;x+=2.1)mlSuelta(x,4.3,0.6,0.4,0,()=>{pb("cromo",0.14,0,0.18,0.18,2.5,0.22,MLM);pb("cromo",0.42,0,0.18,0.46,2.5,0.22,MLM);RB("lac",0.02,0.85,0.1,0.58,1.95,0.3,0.03,MLB,{n:1});for(const z of [0.096,0.301])pb("porc",0.08,1.15,z,0.52,1.88,z+0.003,mlRGB(0x101418));
    for(const z of [0.02,0.3])pb("plas",0.2,0.92,z,0.4,1.06,z+0.08,MLN);pcol(0.05,0.08,0.55,0.32,1.95);});
  mlTramo("l",1.5,0.65,(w)=>{pb("lac",0,0.06,0,w,0.4,0.6,ma);pb("cuero",0,0.4,0,w,0.5,0.62,be);pb("cuero",0,0.55,0,w,1.15,0.14,be);mlListones(0,w,1.15,2.6,0,ma);pcol(0,0,w,0.62,0.6);},4.6,1.1);
  const si=[0x232427,0x232427,0xe0a820,0x8a9440,0xd8d6d0];for(let z=5.2;z+0.7<D-1.0;z+=1.45){if(mlSuelta(0.75,z,0.7,0.7,0,(w,d)=>mlMesaCuad(w,d,ma)))mlSuelta(1.55,z+0.14,0.42,0.42,3,()=>mlSilla(mlRGB(mlPick(R,si)),"plas"));for(let x=2.9;x+1.2<W-0.6;x+=2.6)mlMesaDos(x,z,1.1,0.7,ma,si,R);}
  PF=ML.pf;for(let x=0.4;x<W-0.4;x+=0.42)pb("wood",x,ML.h-0.5,4.4,x+0.07,ML.h-0.32,D-0.4,ma);
  mlMuro("r",D-2.9,0.6,0.6,()=>{pb("lac",0,0,0,0.6,1.1,0.6,cf);pb("dark",0.1,0.85,0.6,0.5,0.95,0.605,MLN);pb("lac",0,1.1,0,0.6,1.14,0.6,MLN);pcol(0,0,0.6,0.6,1.14);});}
function mlJugueteria(R){const W=ML.W,D=ML.D;
  const est=(w)=>{pb("lac",0,0,0,w,2.3,0.45,mlRGB(0xf4f0e8));for(let y=0.15;y<2.2;y+=0.48){pb("lac",0,y,0,w,y+0.025,0.45,mlRGB(0xe83a3a));mlProductos(0.04,w-0.04,y+0.025,0.04,0.42,"juguete",R,0.2);}pcol(0,0,w,0.45,2.3);};
  mlTramo("l",1.2,0.45,est,0.3);mlTramo("r",1.2,0.45,est,0.3);mlTramo("b",1.2,0.45,est,0.2);
  if(D>3)mlSuelta(W/2-0.6,D*0.45,1.2,0.8,0,(w,d)=>{pb("met",0,0,0,w,0.6,d,mlRGB(0x2a6ab8));for(let i=0;i<14;i++)SPH("fab",0.12+R()*(w-0.24),0.65+R()*0.15,0.12+R()*(d-0.24),0.08+R()*0.05,mlRGB(mlPick(R,[0xe8c8a0,0x8a5a3a,0xf0f0f0,0xe8a0c0,0xa0d0f0])),1);pcol(0,0,w,d,0.7);});
  mlSuelta(0.4,D-1.2,1.2,0.6,0,(w,d)=>{mlMeson(w,d,1.0,mlRGB(0xf0c020));mlCaja(0.3,1.0,0.1);});}
function mlCambio(R){const W=ML.W,D=ML.D;
  // mesón blindado con dos ventanillas, bandeja y parlante; pizarra de cotizaciones apagada
  mlMuro("b",0,W,1.2,(w)=>{pb("lac",0,0,0.7,w,1.1,1.2,mlRGB(0x1a3a5a));pb("marmol",0,1.1,0.65,w,1.14,1.22,MLB);for(let x=0;x<=w;x+=w/2)pb("met",Math.min(x,w-0.06),1.14,0.68,Math.min(x,w-0.06)+0.06,2.6,0.74,MLG);
    pb("glass",0,1.14,0.7,w,2.6,0.72,MLB);for(let x=w/4;x<w;x+=w/2){CY("cromo",x,1.45,0.72,0.07,0.01,MLM,10);pb("met",x-0.2,1.1,0.72,x+0.2,1.14,0.95,MLM);}
    pb("dark",0.3,1.5,0.02,w-0.3,2.4,0.08,MLN);for(let y=1.6;y<2.35;y+=0.12)pb("lamp",0.4,y,0.08,w-0.4,y+0.05,0.082,mlRGB(0x2a3a20));pcol(0,0.65,w,1.2,2.6);});
  mlSuelta(0.3,D-1.0,1.7,0.5,0,()=>mlBancada(3));}
function mlSalud(R){const W=ML.W,D=ML.D;
  mlSuelta(0.3,D-1.6,Math.min(2.2,W-0.6),0.7,0,(w,d)=>{mlMeson(w,d,1.05,MLB);mlCaja(0.4,1.05,0.15);});
  if(W>2.6)mlSuelta(W-1.95,D-0.7,1.7,0.5,2,()=>mlBancada(3));
  // boxes de toma de muestras: sillón con apoyabrazos, mesita y biombo
  const nb=Math.max(1,Math.floor((W-0.3)/2.0));for(let i=0;i<nb;i++)mlMuro("b",0.2+i*2.0,1.9,1.9,(w)=>{pb("lac",w-0.05,0,0,w,2.2,1.9,MLB);
    pb("cuero",0.5,0.45,0.4,1.1,0.55,1.0,mlRGB(0x2a6a8a));pb("cuero",0.5,0.55,0.4,1.1,1.2,0.5,mlRGB(0x2a6a8a));pb("cuero",1.1,0.75,0.5,1.5,0.82,0.75,mlRGB(0x2a6a8a));pb("met",0.55,0,0.5,1.05,0.45,0.95,MLM);
    pb("met",0.1,0.8,0.1,0.45,0.84,0.5,MLM);CY("plas",0.2,0.84,0.25,0.04,0.1,mlRGB(0xd83a3a),8);pcol(0.5,0.4,1.5,1.0,1.2);});}
function mlDental(R){const W=ML.W,D=ML.D,cel=mlRGB(0x7ac8c0);
  const nb=Math.max(1,Math.floor((W-0.2)/2.8));for(let i=0;i<nb;i++)mlMuro("b",0.1+i*2.8,2.7,2.8,(w)=>{pb("lac",w-0.08,0,0,w,2.5,2.8,MLB);
    // sillón dental: base, asiento reclinado, apoyacabeza, lámpara articulada y escupidera
    pb("lac",0.9,0,0.9,1.4,0.35,1.9,MLB);RB("cuero",0.8,0.35,1.0,1.5,0.5,2.4,0.06,cel,{n:2,rx:0.12});RB("cuero",0.8,0.5,0.5,1.5,0.9,1.05,0.06,cel,{n:2,rx:-0.5});RB("cuero",0.95,0.95,0.32,1.35,1.05,0.55,0.04,cel,{n:1});
    CY("lac",1.8,0,1.2,0.08,0.9,MLB,10);CY("porc",1.8,0.9,1.2,0.14,0.1,MLB,14);TB("cromo",[[1.6,0,0.3],[1.6,1.9,0.3],[1.2,2.0,0.8],[1.1,1.8,1.1]],0.025,MLM,{seg:6});pb("lac",0.95,1.65,1.0,1.3,1.8,1.25,MLB);
    pb("lac",0.3,0.6,1.8,0.7,0.65,2.2,MLB);CY("cromo",0.5,0,2.0,0.03,0.6,MLM,6);pb("lac",0.15,0,0.08,1.4,0.9,0.6,MLB);pb("porc",0.2,0.9,0.1,1.35,0.93,0.58,mlRGB(0xe8e8e4));CY("cromo",0.5,0.93,0.3,0.12,0.04,MLM,10);
    pcol(0.8,0.3,1.5,2.4,0.9);pcol(0.15,0.08,1.4,0.6,0.93);});
  mlSuelta(0.3,D-1.2,Math.min(2.4,W-0.6),0.7,0,(w,d)=>{mlMeson(w,d,1.05,cel);mlCaja(0.4,1.05,0.15);});if(W>4)mlSuelta(W-2.1,D-0.7,1.7,0.5,2,()=>mlBancada(3));}
function mlCajaCompensacion(R){const W=ML.W,D=ML.D,ve=mlRGB(0x2a8a4a);
  // totem de turnos, bancadas de espera, módulos de ejecutivos y ventanillas
  mlSuelta(W-0.9,D-1.0,0.5,0.4,0,()=>{pb("lac",0,0,0,0.5,1.5,0.4,ve);pb("porc",0.08,0.9,0.4,0.42,1.3,0.402,mlRGB(0x101418));pb("dark",0.15,0.7,0.4,0.35,0.74,0.41,MLN);pcol(0,0,0.5,0.4,1.5);});
  for(let z=D-2.2;z>D*0.45;z-=1.1)for(let x=0.5;x<W-2.6;x+=2.4)mlSuelta(x,z,2.24,0.5,0,()=>mlBancada(4));
  const nm=Math.max(1,Math.floor((W-0.4)/2.2));for(let i=0;i<nm;i++)mlMuro("b",0.2+i*2.2,2.0,2.0,(w)=>{pb("lac",w-0.05,0,0,w,1.3,1.6,MLB);pb("glass",w-0.04,1.3,0,w-0.01,1.8,1.6,MLB);
    pb("lac",0.2,0.72,0.3,1.8,0.76,1.0,mlRGB(0xe8e4dc));pb("lac",0.2,0,0.3,0.25,0.72,1.0,MLV);pb("lac",1.75,0,0.3,1.8,0.72,1.0,MLV);pb("dark",0.8,0.76,0.4,1.25,1.08,0.45,MLN);pb("dark",0.9,0.76,0.45,1.15,0.78,0.6,MLN);
    pcol(0.2,0.3,1.8,1.0,0.76);PF={...PF};const p0=pmap(0.75,0.0);PF={ou:p0[0],ov:p0[1],k:PF.k};mlSilla(MLV,"cuero");PF={...PF};const p1=pmap(0.25,1.3);PF={ou:p1[0],ov:p1[1],k:(PF.k+2)%4};mlSilla(MLV,"cuero");});}
// baños públicos: hall común con lavamanos corridos, mujeres y hombres por separado con entrada en codo, baño accesible, aseo y salida de servicio al fondo
function mlBanos(R){const W=ML.W,D=ML.D,H=ML.h,ce=mlRGB(0xe9ece9),fr=mlRGB(0x9fb4b4),po=mlRGB(0x8c8f90),fe=mlRGB(0x4a5a64),zh=D-4.0,xa=3.2,xb=5.4,xc=11.9,t=0.06;
  const caja=(k,x0,y0,z0,x1,y1,z1,c,co)=>{PF=ML.pf;pb(k,x0,y0,z0,x1,y1,z1,c);if(co)pcol(x0,z0,x1,z1,y1);};
  // muro de cerámica clara con franja; puertas = [desde, hasta] con dintel a 2,1 m
  const muro=(eje,c,a0,a1,ps,h)=>{const P=(b0,b1,y0,y1,co)=>{if(b1-b0<0.01)return;const g=(q,y,w,cc)=>eje==="x"?caja("pybal",b0,y,c-q,b1,w,c+q,cc,false):caja("pybal",c-q,y,b0,c+q,w,b1,cc,false);g(t,y0,y1,ce);if(y0<1.3)g(t+0.004,1.3,1.5,fr);
      if(co){PF=ML.pf;if(eje==="x")pcol(b0,c-t,b1,c+t,y1);else pcol(c-t,b0,c+t,b1,y1);}};let a=a0;for(const [d0,d1] of ps||[]){P(a,d0,0,h||H,true);P(d0,d1,2.1,h||H,false);a=d1;}P(a,a1,0,h||H,true);};
  caja("pybal",0,0.008,0,W,0.014,D,po,false);
  // frente al pasillo con acceso ancho; hall; división de mujeres, hombres, accesible, aseo y pasillo de servicio
  const f0=W/2-1.8,f1=W/2+1.8;muro("x",D-0.1,0,W,[[f0,f1]]);
  muro("x",zh,0,W,[[1.9,2.9],[3.8,4.8],[10.4,11.5],[12.4,13.5]]);muro("z",xa,0,zh);muro("z",xb,0,zh);muro("z",xc,0,zh);muro("x",zh-3.2,0,xa);
  for(const [x0,x1] of [[0,0.02],[W-0.02,W]])caja("pybal",x0,0,0,x1,H,D,ce,false);for(const [x0,x1] of [[0,3.2],[5.4,W]])caja("pybal",x0,0,0,x1,H,0.02,ce,false);
  // pictogramas en placa, sin texto
  const pic=(x,y,tipo)=>{const z=zh+t+0.01,q=(x0,y0,x1,y1)=>caja("lac",x+x0,y+y0,z+0.02,x+x1,y+y1,z+0.026,MLB,false);caja("lac",x-0.17,y-0.24,z,x+0.17,y+0.24,z+0.02,mlRGB(tipo==="a"?0x2a5aa8:0x2a2c30),false);
    q(-0.035,0.12,0.035,0.19);if(tipo==="m"){q(-0.045,0.02,0.045,0.11);q(-0.075,-0.05,0.075,0.02);q(-0.105,-0.11,0.105,-0.05);q(-0.04,-0.2,-0.008,-0.11);q(0.008,-0.2,0.04,-0.11);}
    else if(tipo==="h"){q(-0.075,-0.03,0.075,0.11);q(-0.05,-0.2,-0.008,-0.03);q(0.008,-0.2,0.05,-0.03);}else{q(-0.035,-0.04,0.015,0.11);q(0.015,-0.04,0.09,0);q(0.06,-0.15,0.09,-0.04);q(-0.09,-0.19,0.05,-0.16);q(-0.1,-0.16,-0.07,-0.04);}};
  pic(1.6,1.65,"a");pic(10.1,1.65,"m");pic(13.8,1.65,"h");
  for(const [x,tp] of [[10.95,0xb0708a],[12.95,0x4a6a8a]])caja("lac",x-0.55,2.12,zh+t,x+0.55,2.3,zh+t+0.02,mlRGB(tp),false); // dintel de color por baño
  // hall: mesón largo oscuro con lavamanos y espejo corrido (entre la puerta de servicio y la de mujeres) y otro corto al oriente
  const lava=(x,w)=>{mlAt(x,zh+t,0);pb("marmol",0,0.8,0,w,0.86,0.58,mlRGB(0x2c2c2f));pb("marmol",0,0.66,0.54,w,0.8,0.58,mlRGB(0x2c2c2f));pb("marmol",0,0.86,0,w,1.0,0.02,mlRGB(0x2c2c2f));for(const u of [0.02,w-0.08])pb("met",u,0,0.05,u+0.06,0.8,0.5,MLG);
    const n=Math.floor(w/0.85);for(let i=0;i<n;i++){const u=w*(i+0.5)/n;pb("porc",u-0.24,0.855,0.12,u+0.24,0.9,0.48,MLB);pb("dark",u-0.19,0.9,0.16,u+0.19,0.903,0.44,mlRGB(0xb8bcbc),1|2|8|16|32);CY("cromo",u,0.86,0.07,0.016,0.2,MLM,6);pb("cromo",u-0.012,1.04,0.07,u+0.012,1.06,0.22,MLM);}
    for(let i=0;i<n-1;i+=2)pb("plas",w*(i+1)/n-0.05,1.08,0.02,w*(i+1)/n+0.05,1.3,0.1,MLG);pb("espejo",0,1.1,0.004,w,2.0,0.012,mlRGB(0xc8d0d4));pb("lamp",0.05,2.03,0.01,w-0.05,2.06,0.06,mlRGB(0xfff4e0));pcol(0,0,w,0.58,0.9);};
  lava(5.2,4.4);lava(14.4,W-14.7);
  for(const [x,r] of [[0.02,3],[W-0.02,1]])for(const z of [zh+1.0,zh+1.9]){mlAt(x,r===3?z+0.3:z,r);pb("lac",0,1.15,0,0.3,1.5,0.18,MLB);pb("dark",0.06,1.14,0.05,0.24,1.15,0.15,MLN);} // secadores
  caja("plas",f0-0.6,0,D-0.6,f0-0.2,0.75,D-0.2,MLV,true);
  // inodoro (mira a +z) y cubículo fenólico con puerta: cerrada, entreabierta (hacia adentro) o arrancada
  const wc=()=>{RB("porc",-0.18,0,0.12,0.18,0.4,0.62,0.06,MLB,{n:1});pb("porc",-0.2,0.4,0.16,0.2,0.43,0.66,MLB);pb("porc",-0.2,0.4,0,0.2,0.78,0.17,MLB);pb("cromo",-0.03,0.78,0.06,0.03,0.795,0.12,MLM);pcol(-0.2,0,0.2,0.66,0.78);};
  const cub=(x,z,r,ult)=>{const w=0.98,d=1.55;mlAt(x,z,r);const o=PF,L=(x0,y0,z0,x1,y1,z1,co)=>{pb("lac",x0,y0,z0,x1,y1,z1,fe);if(co)pcol(x0,z0,x1,z1,y1);};
    L(0,0.15,0,0.03,2.0,d,true);if(ult)L(w,0.15,0,w+0.03,2.0,d,true);L(0.03,0.15,d-0.03,0.16,2.0,d,true);L(w-0.13,0.15,d-0.03,w,2.0,d,true);pb("cromo",0,2.0,d-0.04,w,2.04,d,MLM);for(const u of [0.03,w-0.06])pb("cromo",u,0,d-0.03,u+0.03,0.15,d,MLM);
    const e=R();if(e<0.3)L(0.17,0.15,d-0.03,w-0.14,2.0,d,true);else if(e<0.9)L(w-0.17,0.15,d-0.74,w-0.14,2.0,d-0.04,true);pb("plas",0.03,0.7,0.5,0.15,0.85,0.75,MLB);
    const q=pmap(w/2,0.02);PF={ou:q[0],ov:q[1],k:o.k};wc();PF=o;};
  // mujeres: 6 cubículos al fondo y 4 al costado, mudador abatible, banca y espejo de cuerpo entero; biombo frente a la puerta
  for(let i=0;i<6;i++)cub(xb+t+0.02+i*0.98,0.02,0,i===5);for(let i=0;i<4;i++)cub(xb+t,2.9+(i+1)*0.98,3,i===0);
  muro("x",zh-1.5,9.7,xc,null,2.3);
  {const x=xc-t;caja("lac",x-0.1,0.85,4.2,x,1.35,5.1,MLB,true);caja("plas",x-0.55,0.82,4.2,x-0.1,0.87,5.1,MLB,true);caja("espejo",x-0.012,0.4,5.9,x-0.004,1.9,6.6,mlRGB(0xc8d0d4),false);}
  // hombres: 6 cubículos al fondo, 6 urinarios con separadores y biombo
  const nh=Math.floor((W-xc-0.2)/0.98);for(let i=0;i<nh;i++)cub(xc+t+0.02+i*0.98,0.02,0,i===nh-1);muro("x",zh-1.5,xc,14.2,null,2.3);
  for(let i=0;i<6;i++){mlAt(W-0.02,2.9+i*0.82,1);pb("porc",0.22,0.5,0,0.6,1.15,0.1,MLB);pb("porc",0.22,0.5,0.1,0.6,0.62,0.34,MLB);for(const u of [0.22,0.56])pb("porc",u,0.62,0.1,u+0.04,1.05,0.26,MLB);CY("cromo",0.41,1.15,0.05,0.014,0.18,MLM,6);pcol(0.22,0,0.6,0.34,1.15);pb("lac",0.8,0.5,0,0.83,1.4,0.45,fe);pcol(0.8,0,0.83,0.45,1.4);}
  // accesible: inodoro con barras, lavamanos bajo y espejo; detrás, aseo con repisa y baldes
  mlAt(0.9,zh-3.12,0);wc();caja("cromo",0.35,0.72,zh-3.1,0.39,0.76,zh-2.3,MLM,false);caja("cromo",1.4,0.72,zh-3.1,1.44,0.76,zh-2.3,MLM,false);caja("porc",0.02,0.72,zh-1.5,0.5,0.82,zh-0.9,MLB,true);caja("espejo",0.022,0.95,zh-1.55,0.03,1.8,zh-0.85,mlRGB(0xc8d0d4),false);
  caja("lac",2.86,0.02,zh-0.95,2.9,2.08,zh-0.07,mlRGB(0xd8d4ca),true); // hoja abierta
  caja("lac",4.76,0.02,zh-1.05,4.8,2.08,zh-0.07,mlRGB(0x8a9096),true);caja("plas",3.9,2.2,zh+t,4.7,2.45,zh+t+0.03,mlRGB(0x2a8a4a),false);
  // agua en el piso y cerámicas caídas
  for(let i=0;i<9;i++){const x=xb+0.5+R()*(W-xb-1.2),z=2.2+R()*(zh-2.6);caja("pybal",x,0.014,z,x+0.2,0.03,z+0.2,ce,false);}}
function mlBodega(R){const W=ML.W,D=ML.D,na=mlRGB(0xe86a1a),az=mlRGB(0x2a4a8a);
  // racks metálicos con cajas de cartón y un pallet suelto
  const rack=(w)=>{for(const x of [0,w-0.06])pb("met",x,0,0,x+0.06,2.8,0.9,az);for(const y of [0.12,1.0,1.9]){pb("met",0,y,0,w,y+0.08,0.9,na);pb("wood",0.05,y+0.08,0.05,w-0.05,y+0.12,0.85,mlRGB(0xb08a5a));
      for(let x=0.1;x<w-0.4;x+=0.5){if(R()<0.3)continue;const h=0.3+R()*0.4;pb("caj",x,y+0.12,0.1,x+0.45,y+0.12+h,0.8,mlRGB(0xc8a070));}}pcol(0,0,w,0.9,2.8);};
  mlTramo("l",2.4,0.9,rack,0.3);mlTramo("r",2.4,0.9,rack,0.3);mlTramo("b",2.4,0.9,rack,0.2);
  mlSuelta(W/2-0.6,D/2-0.5,1.2,1.0,0,(w,d)=>{pb("wood",0,0,0,w,0.14,d,mlRGB(0xb08a5a));for(let i=0;i<4;i++)pb("caj",0.05+(i%2)*0.55,0.14,0.05+Math.floor(i/2)*0.45,0.55+(i%2)*0.55,0.6,0.5+Math.floor(i/2)*0.45,mlRGB(0xc8a070));pcol(0,0,w,d,0.6);});}
// multitienda: piso 1 ropa, perfumería y calzado; piso 2 electro, línea blanca, muebles y colchones
// muro de perfumería: repisas de vidrio con franja de luz arriba
function mlMuroPerfume(w,R,c){pb("lac",0,0,0,w,2.6,0.06,MLB);pb("lac",0,0.06,0.06,w,0.6,0.42,MLB);pb("lac",0,2.35,0,w,2.75,0.42,c);pb("lamp",0.04,2.32,0.1,w-0.04,2.345,0.36,mlRGB(0xfff4e0));
  for(let y=0.62;y<2.2;y+=0.38){pb("glass",0.03,y,0.06,w-0.03,y+0.012,0.36,MLB);mlProductos(0.05,w-0.05,y+0.012,0.1,0.34,R()<0.6?"perfume":"frasco",R,0.25);}pcol(0,0,w,0.42,2.75);}
// isla de cosmética: anillo de mesones blancos con cubierta de vidrio, zócalo iluminado y torre central con espejo
function mlIslaCosmetica(w,d,R,c){const g=0.55;for(const [x0,z0,x1,z1] of [[0,0,w,g],[0,d-g,w,d],[0,g,g,d-g]]){pb("lac",x0,0.1,z0,x1,0.86,z1,MLB);pb("dark",x0+0.05,0,z0+0.05,x1-0.05,0.1,z1-0.05,MLN);pb("glass",x0,0.86,z0,x1,1.02,z1,MLB);pcol(x0,z0,x1,z1,1.02);}
  for(const z of [-0.004,d]){pb("lac",0.1,0.3,z,w-0.1,0.66,z+0.004,c);pb("lamp",0.02,0.8,z,w-0.02,0.84,z+0.004,mlRGB(0xfff4e0));}
  mlProductos(0.1,w-0.1,0.87,0.1,0.45,"perfume",R,0.3);mlProductos(0.1,w-0.1,1.025,d-0.45,d-0.15,"frasco",R,0.3);
  const m=w/2;pb("lac",m-0.35,0,d/2-0.2,m+0.35,2.2,d/2+0.2,MLB);pb("lac",m-0.37,1.85,d/2-0.22,m+0.37,2.22,d/2+0.22,c);for(const z of [d/2-0.206,d/2+0.2])pb("espejo",m-0.25,1.1,z,m+0.25,1.7,z+0.006,mlRGB(0xc8d0d4));pcol(m-0.35,d/2-0.2,m+0.35,d/2+0.2,2.2);}
// barra doble de ropa: dos filas de prendas espalda con espalda
function mlBarraDoble(w,d,R){for(const x of [0.02,w-0.05]){pb("cromo",x,0,0.1,x+0.03,0.03,d-0.1,MLM);pb("cromo",x,0.03,d/2-0.015,x+0.03,1.4,d/2+0.015,MLM);pb("cromo",x,1.37,0.26,x+0.03,1.4,d-0.26,MLM);}
  for(const z of [0.27,d-0.27]){pb("cromo",0.02,1.37,z-0.012,w-0.02,1.395,z+0.012,MLM,4|8);mlColgadas(0.08,w-0.08,1.4,z,R,0.8);}pcol(0,0.05,w,d-0.05,1.4);}
// tarima con maniquíes junto al pasillo
function mlTarima(x,z,n,R,mujer){mlSuelta(x,z,0.5+n*0.8,1.1,0,(w,d)=>{pb("lac",0,0.04,0,w,0.28,d,MLB);pb("dark",0.04,0,0.04,w-0.04,0.04,d-0.04,MLN);pcol(0,0,w,d,0.28);const o=PF;PY+=0.28;for(let i=0;i<n;i++){const p=(PF=o,pmap(0.35+i*0.8,0.2+(i%2)*0.25));PF={ou:p[0],ov:p[1],k:o.k};mlManiqui(R,mujer);}PF=o;PY-=0.28;});}
// muro perimetral alto: prendas en dos alturas y cabezal del color de la sección
function mlMuroSeccion(w,d,R,c){mlMuroRopa(w,d,R);pb("lac",0,2.6,0,w,3.3,0.3,c);pb("lamp",0.04,2.585,0.08,w-0.04,2.598,0.26,mlRGB(0xfff4e0));}
function mlMuroZapatos(w,d,R,c){pb("lac",0,0,0,w,2.6,0.06,mlRGB(0xe8e2d8));for(let y=0.3;y<2.4;y+=0.34){pb("lac",0.03,y,0.06,w-0.03,y+0.02,0.36,MLB);mlProductos(0.05,w-0.05,y+0.02,0.06,0.34,"zapato",R,0.35);}pb("lac",0,2.6,0,w,3.3,0.3,c);pcol(0,0,w,0.36,2.6);}
// letrero de sección colgante chico: placa blanca con un dibujo, sin texto (dibujos en cuartos de placa)
const ML_DIB={mujer:[[-0.06,0.05,0.06,0.2],[-0.1,-0.05,0.1,0.05],[-0.16,-0.2,0.16,-0.05]],hombre:[[-0.18,0.08,0.18,0.18],[-0.11,-0.2,0.11,0.08]],ninos:[[-0.14,0.02,0.14,0.1],[-0.08,-0.1,0.08,0.02],[-0.08,-0.2,-0.01,-0.1],[0.01,-0.2,0.08,-0.1]],
  calzado:[[-0.2,-0.12,0.2,-0.04],[-0.2,-0.04,-0.04,0.14]],deporte:[[-0.2,-0.04,0.2,0.04],[-0.2,-0.14,-0.12,0.14],[0.12,-0.14,0.2,0.14]],caja:[[-0.2,-0.12,0.2,0.12]]};
function mlCartel(x,z,r,tipo,c){mlAt(x,z,r);for(const u of [-0.3,0.28])pb("met",u,3.35,-0.01,u+0.02,ML.h,0.01,MLG);pb("lac",-0.4,2.85,-0.02,0.4,3.35,0.02,MLB);pb("lac",-0.4,2.78,-0.022,0.4,2.86,0.022,c);
  for(const [a,b,d,e] of ML_DIB[tipo])for(const z0 of [0.02,-0.026])pb("lac",a,3.12+b,z0,d,3.12+e,z0+0.006,c,4|8);}
// llena un rectángulo con muebles en filas rectas: barras dobles, mesas y una percha redonda por fila
function* mlSeccion(x0,z0,x1,z1,pal,R){let f=0;for(let z=z0;z+1.1<=z1+0.01;z+=2.15,f++){let i=f;for(let x=x0;x+1.5<=x1+0.01;x+=2.5,i++){ML.pal=pal;
  if(i%4===1)mlSuelta(x,z,1.5,1.0,0,(w,d)=>mlMesaDoblada(w,d,R));else if(i%4===3)mlSuelta(x+0.1,z,1.2,1.2,0,()=>mlRackRedondo(R));else mlSuelta(x,z,1.5,1.1,0,(w,d)=>mlBarraDoble(w,d,R));yield;}}}
// pasillo principal: otro tono de cerámica con filete oscuro a los lados
function mlPasillo(x0,z0,x1,z1){PF=ML.pf;pb("pybal",x0,0.008,z0,x1,0.012,z1,mlRGB(0x9a958c),1|2|8|16|32);const t=0.09;for(const [a,b,c,d] of x1-x0>z1-z0?[[x0,z0,x1,z0+t],[x0,z1-t,x1,z1]]:[[x0,z0,x0+t,z1],[x1-t,z0,x1,z1]])pb("marmol",a,0.012,b,c,0.015,d,mlRGB(0x4a4846),1|2|8|16|32);mlToma(x0,z0,x1,z1);}
// entrada por 5 de Abril: pasillo al centro desde el portón, islas de cosmética a los lados, muros de perfumería y vitrinas a la calle
function mlMultiEntrada(R){const W=ML.W,D=ML.D,c=mlRGB(0xc88a9a),n=mlRGB(0x2a2422);mlPasillo(5.2,0,8.4,D);
  mlTramo("l",1.2,0.42,(w)=>mlMuroPerfume(w,R,c),0.3,2.2);mlTramo("r",1.2,0.42,(w)=>mlMuroPerfume(w,R,n),0.3,2.2);
  for(const [x,co] of [[1.5,c],[9.5,n]])for(const z of [1.0,5.2])mlSuelta(x,z,2.8,2.2,0,(w,d)=>mlIslaCosmetica(w,d,R,co));
  // vitrinas a la calle: tarima, línea blanca en una y maniquíes en la otra, con fondo a media altura
  for(const [x0,x1] of [[0.4,4.5],[8.8,13.5]]){PF=ML.pf;pb("lac",x0,0.02,D-1.15,x1,0.4,D-0.1,MLB);pb("lac",x0,0.4,D-1.2,x1,2.3,D-1.15,mlRGB(x0<5?0x2a5aa8:0xe4ddd0));pcol(x0,D-1.2,x1,D-0.1,2.3);}
  PY+=0.4;for(const x of [0.7,1.5,3.5])  {mlAt(x,D-1.05,0);mlLavadora(R);}ML.pal=ML_PAL.mujer;for(let i=0;i<5;i++){mlAt(9.1+i*0.85,D-0.95+(i%2)*0.2,0);mlManiqui(R,i%3!==2);}PY-=0.4;}
// salón del primer piso: pasillo en L desde 5 de Abril hasta la puerta del pasillo del mall, cajas al centro y una sección por sector
// por pedazos (yield): entera detenía el juego al pasar corriendo frente al mall
function* mlMultiPiso1(R){const W=ML.W,D=ML.D,cM=mlRGB(0xa83a5a),cH=mlRGB(0x2a3f5e),cN=mlRGB(0xe0a030),cZ=mlRGB(0x6a4a34),cD=mlRGB(0x3a8a5a),za=13.0,zb=16.0;
  mlPasillo(2.9,zb,6.1,D);mlPasillo(0.6,za,W,zb);mlToma(W-2.4,9.6,W,19.4);
  const muro=(pal,c)=>(w,d)=>{ML.pal=pal;mlMuroSeccion(w,d,R,c);};
  // fondo: niños al poniente, calzado al centro, deporte al oriente con los probadores
  for(let x=0.5;x+2.4<14.6;x+=2.4){mlMuro("b",x,2.4,0.45,muro(ML_PAL.ninos,cN));yield;}for(let x=14.9;x+2.4<28;x+=2.4){mlMuro("b",x,2.4,0.4,(w,d)=>mlMuroZapatos(w,d,R,cZ));yield;}
  for(let x=28.1;x+1.2<34.4;x+=1.2){mlMuro("b",x,1.2,1.4,(w,d)=>mlProbador(w,d,R));yield;}for(let x=34.6;x+2.4<W-0.3;x+=2.4){mlMuro("b",x,2.4,0.45,muro(ML_PAL.deporte,cD));yield;}
  for(let z=0.6;z+2.4<za-0.2;z+=2.4){mlMuro("l",z,2.4,0.45,muro(ML_PAL.ninos,cN));yield;}for(let z=zb+0.3;z+2.4<D-0.3;z+=2.4){mlMuro("l",z,2.4,0.45,muro(ML_PAL.mujer,cM));yield;}
  for(let z=0.6;z+2.4<9.6;z+=2.4){mlMuro("r",z,2.4,0.45,muro(ML_PAL.deporte,cD));yield;}for(let z=19.6;z+2.4<D;z+=2.4){mlMuro("r",z,2.4,0.45,muro(ML_PAL.hombre,cH));yield;}
  // muro sur (espalda de los locales de la calle): mujer hasta la mitad, después hombre
  for(let x=12.2;x+2.4<W-0.7;x+=2.4){mlToma(x,D-0.5,x+2.4,D);mlAt(x+2.4,D,2);muro(x<27?ML_PAL.mujer:ML_PAL.hombre,x<27?cM:cH)(2.4,0.45);yield;}
  // cajas en isla al centro, con mesón largo y filas a ambos lados
  mlSuelta(22.8,18.4,5.6,2.4,0,(w,d)=>{const az=mlRGB(0x2a4a8a);for(const z of [0,d-0.6]){pb("lac",0,0.06,z,w,1.0,z+0.6,MLB);pb("marmol",-0.03,1.0,z-0.03,w+0.03,1.04,z+0.63,MLB);pcol(0,z,w,z+0.6,1.04);}for(const z of [-0.006,d])pb("lac",0.1,0.3,z,w-0.1,0.8,z+0.006,az);
    pb("lac",w/2-1.2,0,d/2-0.15,w/2+1.2,1.5,d/2+0.15,az);pcol(w/2-1.2,d/2-0.15,w/2+1.2,d/2+0.15,1.5);for(const x of [0.5,2.0,3.5,4.8]){mlCaja(x,1.04,0.12);mlCaja(x,1.04,d-0.45);}});
  // maniquíes en tarimas al borde del pasillo, junto a las dos entradas
  mlTarima(6.6,zb+0.3,3,R,true);mlTarima(6.6,D-1.7,3,R,true);mlTarima(35.5,zb+0.3,3,R,false);mlTarima(37.5,za-1.4,3,R,false);mlTarima(8,za-1.4,2,R,true);
  yield* mlSeccion(1.5,1.6,13.6,za-0.9,ML_PAL.ninos,R);yield* mlSeccion(30,2.6,W-2.6,za-0.9,ML_PAL.deporte,R);yield* mlSeccion(6.9,zb+0.6,21.8,D-1.4,ML_PAL.mujer,R);yield* mlSeccion(29.8,zb+0.6,W-1.6,D-1.4,ML_PAL.hombre,R);yield* mlSeccion(22.6,22.2,28.6,D-1.4,ML_PAL.lenceria,R);
  // calzado: muebles bajos de dos caras y bancas para probarse
  for(const z of [2.6,6.4,10.2])for(const x of [15.4,19.4,23.4]){mlSuelta(x,z,2.8,0.8,0,(w,d)=>{for(const y of [0.15,0.5,0.85]){pb("lac",0,y,0,w,y+0.03,d,MLB);mlProductos(0.05,w-0.05,y+0.03,d-0.34,d-0.04,"zapato",R,0.45);}for(const x of [0,w-0.04])pb("lac",x,0,0,x+0.04,0.88,d,MLB);pcol(0,0,w,d,0.95);});
    mlSuelta(x+0.4,z+1.7,1.8,0.45,0,(w,d)=>{RB("cuero",0,0.32,0,w,0.45,d,0.03,mlRGB(0x8a6a4a),{n:1});for(const u of [0.1,w-0.16])pb("met",u,0,0.1,u+0.06,0.32,d-0.1,MLN);pcol(0,0,w,d,0.45);});yield;}
  for(const [x,z,r,t,k] of [[7.5,za-0.3,0,"ninos",cN],[21,za-0.3,0,"calzado",cZ],[36,za-0.3,0,"deporte",cD],[14,zb+0.3,0,"mujer",cM],[37,zb+0.3,0,"hombre",cH],[25.6,18,0,"caja",mlRGB(0x2a4a8a)]])mlCartel(x,z,r,t,k);}
function* mlMultitienda(R,piso){const W=ML.W,D=ML.D;
  if(piso===1){if(D<15)mlMultiEntrada(R);else yield* mlMultiPiso1(R);}
  else{
    // 2.º piso, por secciones con pasillo entre ellas (x desde el hall hacia el poniente, z desde 5 de Abril hacia el pasillo del mall):
    // livings y dormitorios detrás de la mampara; línea blanca, televisores y comedores al fondo; cajas junto a la mecánica
    mlTramo("b",1.6,0.5,(w)=>{pb("lac",0,0,0,w,0.7,0.5,MLN);for(const [y,s] of [[0.9,0.62],[1.7,0.55]]){pb("dark",0.06,y,0.1,w-0.06,y+s,0.16,MLN);pb("porc",0.09,y+0.03,0.16,w-0.09,y+s-0.03,0.162,mlRGB(0x0c1014));}pcol(0,0,w,0.5,0.7);},1.2);
    mlTramo("l",0.8,0.75,mlRefri(R),1.2,D-11.2);
    const piso=(x0,z0,x1,z1,k,col)=>{PF=ML.pf;pb(k,x0,0.004,z0,x1,0.012,z1,mlRGB(col),1|2|8|16|32);},zl=D-6.6,zp=D-10;
    // livings: 3 ambientes con panel, sofá mirando al pasillo, poltrona, mesa, alfombra y lámpara
    piso(0.4,zl,16.4,D-1.2,"parq",0xd8c8b0);
    for(let i=0;i<3;i++)mlAmbiente(0.6+i*5.3,zl+0.1,R,i);
    // dormitorios: camas en fila con la cabecera al panel y velador entre ellas
    piso(22,zl,W-1.2,D-1.2,"parq",0xc8b498);
    for(let x=22.3,i=0;x+2.6<W-1.2;x+=2.75,i++)mlSuelta(x,zl+0.1,2.6,2.5,0,(w,d)=>mlCama(w,d,R,i));
    // línea blanca en islas de dos caras y comedores de muestra
    for(const z of [2.6,5.4,8.2])for(const r of [0,2])mlSuelta(2.6,z+(r?0:0.7),12.6,0.7,r,(w)=>{for(let x=0;x<w-0.6;x+=0.7)if(R()<0.75){const o=PF,q=pmap(x,0);PF={ou:q[0],ov:q[1],k:o.k};mlLavadora(R);PF=o;}pcol(0,0,w,0.7,0.9);});
    for(const z of [2.2,6.0])for(let x=22.5;x+2.2<W-2;x+=4.1)mlSuelta(x,z,2.2,2.2,0,(w,d)=>mlComedor(w,d,R));
    // cajas al poniente de la mecánica
    mlSuelta(31.5,zp+0.4,4.2,0.7,0,(w,d)=>{mlMeson(w,d,1.0,mlRGB(0x2a4a8a));for(const x of [0.4,1.8,3.2])mlCaja(x,1.0,0.15);});}}
const mlRefri=R=>(w)=>{const c=mlRGB(mlPick(R,[0xe8e8e4,0xc8ccd0,0x2a2a2c]));RB("lac",0.04,0,0.04,w-0.04,1.85,0.72,0.02,c,{n:1});pb("cromo",w-0.14,0.9,0.72,w-0.1,1.6,0.75,MLM);pb("lac",0.04,1.25,0.72,w-0.04,1.26,0.73,mlVar(c,R,0.2));pcol(0,0,w,0.75,1.85);};
function mlLavadora(R){pb("lac",0.03,0,0.02,0.67,0.88,0.66,mlRGB(R()<0.7?0xf0efec:0x8a8e92),8);pb("dark",0.05,0.74,0.66,0.65,0.86,0.665,MLV);CY("cromo",0.55,0.78,0.665,0.02,0.02,MLM,6);
  const p=[];for(let i=0;i<=12;i++){const a=i/12*6.283;p.push([0.35+Math.cos(a)*0.19,0.4+Math.sin(a)*0.19,0.67]);}const o=PF;TB("cromo",p,0.018,MLM,{seg:4});PF=o;pb("porc",0.23,0.28,0.66,0.47,0.52,0.664,mlRGB(0x15181c));}
function mlSofa(w,d,col){RB("fab",0,0.14,0,w,0.42,d,0.05,col,{n:1});RB("fab",0,0.42,0,w,0.84,0.24,0.07,col,{n:2});const n=Math.max(1,Math.round((w-0.36)/0.72)),p=(w-0.36)/n;for(let i=0;i<n;i++)RB("fab",0.18+p*i+0.01,0.42,0.22,0.18+p*(i+1)-0.01,0.54,d-0.02,0.04,cmul(col,1.12),{n:1});
  for(const x of [0,w-0.18])RB("fab",x,0.3,0,x+0.18,0.62,d,0.05,col,{n:1});for(const x of [0.06,w-0.12])for(const z of [0.06,d-0.12])pb("wood",x,0,z,x+0.06,0.14,z+0.06,mlRGB(0x4a3424));pcol(0,0,w,d,0.6);}
function mlAmbiente(x,z,R,i){const t=mlRGB([0x6a7078,0x9a8468,0x3f4f5e][i%3]),pa=mlRGB([0x2f4a5a,0xe4ddd0,0x7a5a48][i%3]);
  mlSuelta(x,z,4.9,0.12,0,(w)=>{pb("lac",0,0,0,w,2.1,0.1,pa);for(const u of [w/2-0.75,w/2+0.1]){pb("wood",u,1.2,0.1,u+0.65,1.8,0.12,mlRGB(0x2a2420));pb("lino",u+0.05,1.25,0.12,u+0.6,1.75,0.125,mlRGB(mlPick(R,[0xd8c8a8,0x8aa0a8,0xc88a5a])));}pcol(0,0,w,0.1,2.1);});
  PF=ML.pf;pb("fab",x+0.6,0.012,z+0.7,x+4.3,0.03,z+3.6,mlRGB([0xd8d0c0,0x5a6470,0xb8a890][i%3]),8);
  mlSuelta(x+1.35,z+0.3,2.2,0.92,0,(w,d)=>mlSofa(w,d,t));mlSuelta(x+0.3,z+1.6,0.95,0.9,3,(w,d)=>mlSofa(w,d,cmul(t,0.8)));
  mlSuelta(x+1.85,z+1.75,1.2,0.6,0,(w,d)=>{pb("wood",0,0.36,0,w,0.4,d,mlRGB(0x8a6444));for(const u of [0.04,w-0.08])for(const v of [0.04,d-0.08])pb("met",u,0,v,u+0.04,0.36,v+0.04,MLN);pcol(0,0,w,d,0.4);});
  mlSuelta(x+3.8,z+0.35,0.45,0.45,0,()=>{CY("met",0.22,0,0.22,0.14,0.02,MLN,10);CY("met",0.22,0.02,0.22,0.014,1.35,MLN,6);LT("lino",0.22,1.32,0.22,[[0.2,0],[0.13,0.28]],mlRGB(0xe8dcc0),{seg:12});pcol(0.1,0.1,0.34,0.34,1.6);});}
function mlCama(w,d,R,i){const c=mlRGB([0x5a6a7a,0xb8a890,0x7a3a3a,0x4a5a4a][i%4]),x0=0.15,x1=1.85;pb("lac",0,0,0,w+0.15,2.1,0.1,mlRGB(i%2?0xe4ddd0:0xc8d0d4));RB("fab",x0-0.05,0.2,0.1,x1+0.05,1.15,0.22,0.04,cmul(c,0.8),{n:1});pb("fab",x0,0.08,0.2,x1,0.34,2.35,mlRGB(0x3a342e));
  RB("lino",x0+0.01,0.34,0.22,x1-0.01,0.6,2.34,0.06,MLB,{n:2});RB("fab",x0-0.02,0.42,1.0,x1+0.02,0.64,2.38,0.05,c,{n:1});for(const u of [x0+0.1,x0+0.9])RB("lino",u,0.6,0.28,u+0.68,0.74,0.7,0.06,MLB,{n:1});
  pb("wood",2.05,0.1,0.12,2.5,0.5,0.52,mlRGB(0x6a4a34));pb("cromo",2.24,0.36,0.52,2.31,0.38,0.535,MLM);LT("lino",2.27,0.72,0.32,[[0.12,0],[0.08,0.18]],mlRGB(0xe8dcc0),{seg:10});CY("porc",2.27,0.5,0.32,0.05,0.22,MLB,8);pcol(x0,0,x1,2.36,0.64);pcol(2.05,0.1,2.5,0.52,0.5);}
function mlComedor(w,d,R){const m=mlRGB(mlPick(R,[0x8a6444,0x4a3424,0xc8a880]));pb("wood",0.3,0.71,0.65,w-0.3,0.75,d-0.65,m);for(const x of [0.36,w-0.42])for(const z of [0.71,d-0.77])pb("wood",x,0,z,x+0.06,0.71,z+0.06,m);pcol(0.3,0.65,w-0.3,d-0.65,0.75);
  const o=PF,s=(x,z,k)=>{PF=o;const q=pmap(x,z);PF={ou:q[0],ov:q[1],k:(o.k+k)%4};mlSilla(mlRGB(0xd8d0c4),"cuero");PF=o;};for(const x of [0.45,1.25]){s(x+0.44,d-0.1,2);s(x,0.1,0);}
  }
// módulos de pasillo (islas): café, miel, coleccionables, accesorios, juegos para niños
function mlModulo(tipo,R){const ve=mlRGB(0x2a2a2c);
  if(tipo==="ninos"){pb("goma",0,0,0,3.0,0.06,2.0,mlRGB(0x3a8ae8));for(let i=0;i<6;i++)pb("goma",(i%3)*1.0,0.06,Math.floor(i/3)*1.0,(i%3)*1.0+1.0,0.08,Math.floor(i/3)*1.0+1.0,mlRGB(i%2?0xf0c020:0xe83a3a));
    pb("plas",0.3,0.08,0.3,1.0,1.0,1.0,mlRGB(0xe83a3a));SH("plas",2,8,(u,v)=>[1.0+v*1.4,1.0-v*0.92,0.4+u*0.5],mlRGB(0xf0c020),{});pb("plas",0,0,0,3.0,0.5,0.04,mlRGB(0xf0f0f0));pcol(0.3,0.3,1.0,1.0,1.0);return;}
  const c=tipo==="cafe"?mlRGB(0x2a2422):tipo==="miel"?mlRGB(0xd8a020):tipo==="juguetes"?mlRGB(0x2a3a8a):mlRGB(0x3a3a3c);
  pb("lac",0,0.06,0,2.0,1.0,1.4,c);pb("dark",0.04,0,0.04,1.96,0.06,1.36,MLN);pb("marmol",-0.03,1.0,-0.03,2.03,1.04,1.43,MLB);for(const [x,z] of [[0,0],[1.94,0],[0,1.34],[1.94,1.34]])pb("met",x,1.04,z,x+0.06,2.4,z+0.06,ve);
  pb("lac",-0.05,2.4,-0.05,2.05,2.6,1.45,c);
  if(tipo==="cafe"){pb("met",0.3,1.04,0.4,0.9,1.45,0.9,MLM);for(let x=1.1;x<1.8;x+=0.15)CY("porc",x,1.04,0.7,0.04,0.09,MLB,8);}
  else if(tipo==="miel"){for(let x=0.15;x<1.85;x+=0.14)for(const z of [0.2,0.5,0.8])CY("glass",x,1.04,z,0.045,0.11,mlRGB(0xe0a020),8),CY("plas",x,1.15,z,0.047,0.02,mlRGB(0xe8d8a0),8);}
  else if(tipo==="juguetes"){pb("glass",0.1,1.04,0.1,1.9,1.9,1.3,MLB);for(const y of [1.3,1.6])mlProductos(0.15,1.85,y,0.2,1.2,"juguete",R,0.3),pb("glass",0.1,y-0.01,0.1,1.9,y,1.3,MLB);}
  else mlProductos(0.1,1.9,1.04,0.1,1.3,"electro",R,0.3);
  pcol(0,0,2.0,1.4,1.04);}
// local vacío / desmantelado (los "espacios" sin arrendar)
function mlVacio(R){const W=ML.W,D=ML.D;for(let i=0;i<4;i++){const x=R()*(W-1),z=R()*(D-1);mlSuelta(x,z,0.6+R()*0.5,0.5+R()*0.4,0,(w,d)=>{pb("caj",0,0,0,w,0.3+R()*0.4,d,mlRGB(0xb89a70));pcol(0,0,w,d,0.4);});}
  mlSuelta(W*0.6,D*0.3,1.0,0.6,0,(w,d)=>{pb("met",0,0,0,w,0.04,d,MLG);for(const x of [0.05,w-0.1])pb("met",x,0.04,0.05,x+0.05,1.0,0.1,MLG);pcol(0,0,w,d,0.1);});}
// entrada: arma el local completo del rubro pedido
function* mlLocal(L){const m=mlMarco(L);ML={pf:m.pf,W:m.W,D:m.D,h:L.h||4.2,occ:[[0,m.D-1.0,m.W,m.D],[m.W-1.0,m.D-2.0,m.W,m.D-1.0]],pal:ML_PAL.mujer,muro:MLB,mueble:MLB};PY=L.y;
  for(const q of L.bloq||[]){const a=m.inv(q[0],q[1]),b=m.inv(q[2],q[3]);ML.occ.push([Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]);}
  const R=aRand(L.seed||1),r=L.rubro;
  if(r==="farmacia")mlFarmacia(R,L.color);else if(r==="joyeria")mlJoyeria(R,false);else if(r==="relojeria")mlJoyeria(R,true);
  else if(r==="optica")mlOptica(R);else if(r==="ropa_mujer")mlRopa(R,"mujer");else if(r==="ropa_hombre")mlRopa(R,"hombre");
  else if(r==="ropa_ninos")mlRopa(R,"ninos");else if(r==="bebe")mlRopa(R,"bebe");else if(r==="lenceria")mlLenceria(R,L.color);
  else if(r==="calzado")mlCalzado(R,L.color);else if(r==="deportes")mlDeportes(R);else if(r==="telefonia")mlTelefonia(R,L.color);
  else if(r==="electronica")mlElectronica(R);else if(r==="belleza")mlBelleza(R,L.color);else if(r==="peluqueria")mlPeluqueria(R);
  else if(r==="libreria")mlLibreria(R);else if(r==="cafeteria"){if(L.color)mlPasteleria(R,L.color);else mlCafeteria(R);}else if(r==="donas")mlDonas(R);
  else if(r==="comida_rapida")mlComidaRapida(R);else if(r==="jugueteria")mlJugueteria(R);else if(r==="cambio")mlCambio(R);
  else if(r==="salud")mlSalud(R);else if(r==="dental")mlDental(R);else if(r==="caja_comp")mlCajaCompensacion(R);
  else if(r==="banos")mlBanos(R);else if(r==="bodega")mlBodega(R);else if(r==="multi1")yield* mlMultitienda(R,1);else if(r==="multi2")yield* mlMultitienda(R,2);
  else mlVacio(R);
  PF=m.pf;if(r==="multi1"){for(let z=1.4;z<m.D-0.6;z+=2.8)for(let x=0.8;x+1.5<m.W;x+=2.6)pb("lamp",x,ML.h-0.03,z-0.07,x+1.5,ML.h-0.02,z+0.07,mlRGB(0xa8a49a),1|2|4|16|32);} // tubos en filas
  else for(let x=1.2;x<m.W-0.4;x+=2.4)for(let z=1.2;z<m.D-0.4;z+=2.4)pb("lamp",x-0.09,ML.h-0.03,z-0.09,x+0.09,ML.h-0.02,z+0.09,mlRGB(0x9a968c),1|2|4|16|32);
  ML=null;}
// tabla de botín de la caja de cada rubro (botin.js); null = sin caja
const ML_BOTIN={farmacia:"medical",optica:"medical",salud:"medical",dental:"medical",joyeria:"civic",relojeria:"civic",cambio:"civic",caja_comp:"civic",
  telefonia:"lab",electronica:"lab",multi2:"lab",cafeteria:"commercial",donas:"commercial",comida_rapida:"commercial",multi1:"commercial",
  ropa_mujer:"civilian",ropa_hombre:"civilian",ropa_ninos:"civilian",bebe:"civilian",lenceria:"civilian",calzado:"civilian",deportes:"civilian",
  jugueteria:"civilian",libreria:"civilian",belleza:"civilian",peluqueria:null,banos:null,bodega:"industrial",vacio:null};
