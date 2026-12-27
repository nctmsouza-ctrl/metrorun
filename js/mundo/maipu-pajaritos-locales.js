/* Metrorunners · js/mundo/maipu-pajaritos-locales.js — muebles por rubro y botín del mall grande de Pajaritos (silueta 116).
   Cada rubro va con piezas hechas para él, según el directorio del centro comercial y sus fotos: supermercado con góndolas, cajas y frío,
   farmacias, óptica, zapatillas, centro médico, maquillaje, mesones de comida del tercer nivel, juegos, mesas. Sin marcas.
   De maipu-locales.js solo usa el marco del local (mlMarco, mlAt, mlMuro, mlTramo, mlSuelta); ningún mueble se comparte con el mall chico.
   Sistema del local: x a lo largo del fondo (0..W), z desde el fondo (0) hacia el frente (D), y desde el piso.
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const PJ_BOTIN={super:"commercial",conveniencia:"commercial",cafe:"commercial",hamburguesas:"commercial",comida:"commercial",farmacia:"medical",optica:"medical",medico:"medical",
  bodega:"industrial",fundas:"lab",juegos:"lab",joyas:"civic",zapatillas:"civilian",lentes_sol:"civilian",bazar:"civilian",ropa_interior:"civilian",moda:"civilian",belleza:"civilian",
  calzado_ninos:"civilian",maquillaje:"civilian",calcetines:"civilian",hogar:"civilian"};
const PJ_ROT={super:"SUPERMERCADO",conveniencia:"TIENDA DE CONVENIENCIA",cafe:"CAFETERÍA",hamburguesas:"HAMBURGUESERÍA",comida:"PATIO DE COMIDAS",farmacia:"FARMACIA",optica:"ÓPTICA",medico:"CENTRO MÉDICO",
  bodega:"BODEGA DEL SÚPER",fundas:"ACCESORIOS DE CELULAR",juegos:"JUEGOS",joyas:"JOYERÍA",zapatillas:"ZAPATILLAS",lentes_sol:"LENTES DE SOL",bazar:"BAZAR",ropa_interior:"ROPA INTERIOR",moda:"MODA",
  belleza:"INSUMOS DE BELLEZA",calzado_ninos:"CALZADO INFANTIL",maquillaje:"MAQUILLAJE",calcetines:"CALCETERÍA",hogar:"TEXTIL HOGAR"};
const pjC=(R,a)=>C3(a[Math.floor(R()*a.length)%a.length]),PJB=C3(0xeeece6),PJN=C3(0x1e1f22),PJM=C3(0xa9adb1),PJO=C3(0x3a3d42);
const PJ_ENV={ // colores de envase por pasillo
  abarrote:[0xc83a2a,0xe0b030,0x2a5aa0,0x3a8a4a,0xe8e2d0,0x8a5a30],bebida:[0xa82020,0x2a7a3a,0x1a1a1e,0xd8902a,0x3a6ab0,0xd8d8d4],limpieza:[0x2a6ab8,0xe8e8e4,0x3aa0a0,0xe08ab0,0xd8d040,0x6a4aa0],
  remedio:[0xf0f0ec,0xe4ecf0,0x3a7ab8,0xd84a3a,0x4aa06a,0xe8e2d0],snack:[0xe0a020,0xc8302a,0x2a8a4a,0x7a3a8a,0x2a5ab0,0xe86a2a],belleza:[0x1e1e22,0xe8dcd4,0xc88aa0,0x8a5a3a,0xb8a0c8,0xd8b878],
  juguete:[0xe83a3a,0x3a8ae8,0xf0c020,0x4ab84a,0xe86ab0,0xf08a20],neutro:[0xd8d0c0,0x8a7a68,0x5a6a7a,0xb0a898,0x3a3a40,0xc8bca8]};
/* ---- piezas ---- */
// cara plana hacia el frente de la pieza (2 triángulos)
function pjCara(k,x0,y0,x1,y1,z,col){const a=pmap(x0,z),b=pmap(x1,z);lq(k,[a[0],PY+y0,a[1]],[b[0],PY+y0,b[1]],[b[0],PY+y1,b[1]],[a[0],PY+y1,a[1]],col);}
// mercadería en una repisa: bloque por tramo y un frente por envase; faltan tramos (saqueo)
function pjMercaderia(x0,x1,y,z0,z1,alto,env,R,falta){const P=PJ_ENV[env]||PJ_ENV.neutro;let x=x0;falta=1-(1-falta)*PJ_QUEDA;
  while(x<x1-0.25){const w=Math.min(x1-x,0.45+R()*0.6);if(R()<falta){x+=w;continue;}
    const c=pjC(R,P),n=Math.max(2,Math.round(w/(0.11+R()*0.09))),h=alto*(0.55+R()*0.4),q=w/n,zf=z1-R()*(z1-z0)*0.35;pb("plas",x,y,z0,x+w-0.02,y+h,zf,cmul(c,0.75),8);
    const v=(env==="remedio"||env==="belleza"?0:8)+(Math.abs(Math.sin(x*91+y*37+zf*53))*8|0);for(let i=0;i<n;i++){const a=pmap(x+i*q+0.003,zf+0.003),b=pmap(x+(i+1)*q-0.006,zf+0.003);envCara([a[0],PY+y,a[1]],[b[0],PY+y,b[1]],[b[0],PY+y+h,b[1]],[a[0],PY+y+h,a[1]],v,0.8+0.2*((i*7+v)%4)/3);}x+=w;}}
// estante de una cara: respaldo, base, bandejas con su riel de precios
function pjEstante(w,h,d,R,env,falta,col){const c=col||PJB,n=Math.max(2,Math.round((h-0.15)/0.38)),p=(h-0.15)/n;pb("lac",0,0,0,w,h,0.03,c);pb("met",0,0,0.03,w,0.14,d,PJO);
  for(const x of [0,w-0.03])pb("lac",x,0.14,0.03,x+0.03,h,d*0.9,c);
  for(let i=0;i<n;i++){const y=0.14+i*p,dz=i?d*0.88:d;if(i)pb("met",0.03,y-0.02,0.03,w-0.03,y,dz,c);pjCara("plas",0.03,y-0.035,w-0.03,y+0.012,dz+0.004,C3(0xe6dfb8));pjMercaderia(0.05,w-0.05,y+0.005,0.05,dz-0.03,p-0.05,env,R,falta==null?0.45:falta);}
  pcol(0,0,w,d,h);}
// góndola de dos caras a lo largo de z, con cabecera hacia el frente
function pjGondola(x,z,largo,h,R,e1,e2){if(R()<0.22&&pjGondolaCaida(x,z,largo,h,R,e1))return;mlSuelta(x,z,largo,0.46,1,(w,d)=>pjEstante(w,h,d,R,e1));mlSuelta(x+0.46,z,largo,0.46,3,(w,d)=>pjEstante(w,h,d,R,e2||e1));mlSuelta(x,z+largo,0.92,0.4,0,(w,d)=>pjEstante(w,h*0.8,d,R,e2||e1,0.3));}
// mesón con frente de placa, zócalo hundido y cubierta
function pjMeson(w,d,h,frente,cub,k){pb("dark",0.03,0,0.06,w-0.03,0.1,d-0.08,PJN);pb(k||"lac",0,0.1,0,w,h-0.05,d,frente);pb("marmol",-0.02,h-0.05,-0.02,w+0.02,h,d+0.04,cub||PJB);pcol(0,0,w,d,h);}
// punto de venta: pantalla, gaveta y lector
function pjPOS(x,y,z){pb("dark",x,y,z,x+0.4,y+0.1,z+0.38,PJN);pb("met",x+0.17,y+0.1,z+0.15,x+0.23,y+0.28,z+0.2,PJM);pb("dark",x+0.03,y+0.26,z+0.14,x+0.37,y+0.5,z+0.18,PJN);
  pjCara("porc",x+0.05,y+0.28,x+0.35,y+0.48,z+0.183,C3(0x10161c));pb("plas",x+0.46,y,z+0.1,x+0.54,y+0.12,z+0.2,PJO);
  pb("met",x+0.03,y+0.02,z+0.38,x+0.37,y+0.035,z+0.6,PJO);pb("met",x+0.03,y+0.035,z+0.585,x+0.37,y+0.09,z+0.6,PJO);} // gaveta abierta y vacía
// refrigerador mural con puertas de vidrio (frío apagado)
function pjFrio(w,h,d,R,env){pb("lac",0,0,0,w,0.2,d,PJO);pb("lac",0,h-0.28,0,w,h,d,PJO);pb("lac",0,0.2,0,w,h-0.28,0.05,PJB);const n=Math.max(1,Math.round(w/0.8)),q=w/n;
  for(let i=0;i<=n;i++)pb("met",Math.max(0,i*q-0.03),0.2,i%n?d-0.06:0.05,Math.min(w,i*q+0.03),h-0.28,d,PJM);
  for(let j=0;j<4;j++){const y=0.22+j*(h-0.55)/4;pb("met",0.03,y-0.015,0.05,w-0.03,y,d-0.1,PJM);pjMercaderia(0.06,w-0.06,y,0.08,d-0.16,(h-0.55)/4-0.06,env,R,0.55);}
  for(let i=0;i<n;i++)if(R()<0.45)pjCara("glass",i*q+0.03,0.2,i*q+q-0.03,h-0.28,d-0.02,PJB);for(let i=0;i<n;i++)pb("met",i*q+q-0.1,0.8,d,i*q+q-0.07,1.4,d+0.03,PJM);pcol(0,0,w,d,h);}
// isla de congelados con tapas corredizas
function pjIsla(w,d,R){pb("lac",0,0.08,0,w,0.82,d,PJB);pb("dark",0.03,0,0.03,w-0.03,0.08,d-0.03,PJN);pb("goma",-0.02,0.82,-0.02,w+0.02,0.88,0.05,PJO);pb("goma",-0.02,0.82,d-0.05,w+0.02,0.88,d+0.02,PJO);pb("dark",0.05,0.821,0.05,w-0.05,0.825,d-0.05,PJN);
  for(let x=0.1;x<w-0.4;x+=0.5)if(R()<0.1)pb("plas",x,0.82,0.12,x+0.4,0.86,d-0.12,pjC(R,PJ_ENV.snack),8);pb("glass",0,0.88,0.02,w*0.5,0.9,d-0.02,PJB);pcol(0,0,w,d,0.9);}
function pjCajas(w,d,R){let y=0;const n=1+Math.floor(R()*3);for(let i=0;i<n;i++){const h=0.25+R()*0.3,s=R()*0.12;pb("caj",s,y,s*0.6,w-0.1+s*0.5,y+h,d-0.08,cmul(C3(0xb89a70),0.85+R()*0.3));pjCara("lac",w*0.4,y+0.002,w*0.5,y+h-0.002,d-0.078,C3(0xcdb890));y+=h;}pcol(0,0,w,d,y);}
// silla de las fotos: estructura de tubo negro y asiento claro
function pjSilla(col,caida){if(caida){pb("met",0.02,0,0.02,0.44,0.05,0.5,PJN);pb("plas",0.02,0.05,0.05,0.07,0.45,0.45,col);pcol(0.02,0.02,0.44,0.5,0.45);return;}
  for(const x of [0.03,0.38])for(const z of [0.03,0.38])pb("met",x,0,z,x+0.025,z<0.1?0.86:0.45,z+0.025,PJN);pb("wood",0.02,0.44,0.02,0.42,0.47,0.42,col);pb("wood",0.03,0.62,0.02,0.41,0.84,0.05,col);pcol(0.03,0.03,0.41,0.41,0.5);}
function pjMesa(w,d,col){pb("wood",0,0.72,0,w,0.76,d,col);pb("met",w/2-0.04,0.03,d/2-0.04,w/2+0.04,0.72,d/2+0.04,PJN);pb("met",w/2-0.25,0,d/2-0.25,w/2+0.25,0.03,d/2+0.25,PJN);pcol(0.04,0.04,w-0.04,d-0.04,0.76);}
// mesa con sus cuatro sillas a los lados (ocupa 1,95 × 1,0)
function pjJuego(x,z,R,col,as){if(!mlLibre(x,z,x+1.95,z+1))return;mlToma(x,z,x+1.95,z+1);mlAt(x+0.5,z+0.05,0);pjMesa(0.95,0.9,col);if(R()<0.3)pb("plas",0.2,0.76,0.2,0.62,0.78,0.5,C3(0x7a4a2a));
  for(const [dx,dz,r] of [[0,0.47,3],[0,0.95,3],[1.95,0.05,1],[1.95,0.53,1]]){if(R()<0.22)continue;mlAt(x+dx,z+dz,r);pjSilla(as,R()<0.12);}}
// panel mural con piezas chicas colgadas (fundas, calcetines)
function pjPanel(w,h,R,env,pz,fondo){pb("lac",0,0.35,0,w,h,0.05,fondo);pb("lac",0,0,0,w,0.35,0.42,cmul(fondo,0.8));const [sx,sy]=pz;
  for(let y=0.5;y+sy<h-0.1;y+=sy+0.1){pjCara("met",0.06,y+sy+0.02,w-0.06,y+sy+0.035,0.056,PJM);for(let x=0.1;x+sx<w-0.06;x+=sx+0.06)if(R()>0.82)pb("plas",x,y,0.07,x+sx,y+sy,0.1,pjC(R,PJ_ENV[env]),8);}pcol(0,0,w,0.42,h);}
// barra con prendas: cada prenda, un plano de dos caras
function pjPerchero(w,d,R,pal,doble){const z=d/2;for(const x of [0.03,w-0.06]){pb("met",x,0,0.05,x+0.03,1.6,0.08,PJN);pb("met",x,0,0.05,x+0.03,0.03,d,PJN);pb("met",x,1.57,0.05,x+0.03,1.6,z,PJN);}pb("met",0.03,1.57,z-0.015,w-0.03,1.6,z+0.015,PJN);
  for(let x=0.12;x<w-0.12;x+=0.07+R()*0.05){if(R()<0.72){x+=0.12;continue;}const c=cmul(pjC(R,pal),0.85+R()*0.3),y0=doble?0.95:0.5+R()*0.25,a=pmap(x,z-0.22),b=pmap(x,z+0.22),q=(p,y)=>[p[0],PY+y,p[1]];lq("fab",q(a,y0),q(b,y0),q(b,1.5),q(a,1.5),c);lq("fab",q(b,y0),q(a,y0),q(a,1.5),q(b,1.5),c);}pcol(0,0.05,w,d-0.05,1.6);}
// mesa de exhibición escalonada con pilas de ropa o toallas
function pjMesaPilas(w,d,R,pal){pb("wood",0,0,0,w,0.5,d,C3(0x9a7a54));pb("wood",0.25,0.5,0.15,w-0.25,0.82,d-0.15,C3(0xb08e64));for(let x=0.32;x<w-0.5;x+=0.36)if(R()>0.74){const h=0.08+R()*0.22;pb("fab",x,0.82,d/2-0.2,x+0.3,0.82+h,d/2+0.2,pjC(R,pal),8);}pcol(0,0,w,d,0.85);}
function pjVitrinaBaja(w,d,R,tipo,base){pb("lac",0,0,0,w,0.55,d,base);pb("fab",0.03,0.55,0.03,w-0.03,0.57,d-0.03,C3(0x18181c));if(R()<0.3)pb("glass",0.01,0.57,0.01,w-0.01,1,d-0.01,PJB);else for(let x=0.02;x<w-0.12;x+=0.12)pb("glass",x,0.57,d-0.02,x+0.11,0.6+R()*0.16,d-0.01,PJB);pb("met",0,1,0,w,1.02,d,PJM);
  for(let x=0.1;x<w-0.15;x+=0.16)for(let z=0.1;z<d-0.12;z+=0.16)if(R()<0.06){if(tipo==="joyas")pb("cromo",x,0.57,z,x+0.05,0.6,z+0.05,C3(R()<0.6?0xd0a840:0xd8dce0));else if(tipo==="lentes")pb("plas",x,0.58,z,x+0.13,0.62,z+0.02,pjC(R,PJ_ENV.belleza));else pb("dark",x,0.57,z,x+0.07,0.585,z+0.13,PJN);}pcol(0,0,w,d,1.02);}
// zapatos en repisas de muro (esc = talla)
function pjMuroZapatos(w,h,R,pal,k,fondo){pb("wood",0,0,0,w,h,0.05,fondo);pb("lac",0,0,0.05,w,0.32,0.38,PJO);for(let y=0.55;y<h-0.2;y+=0.4){pb("wood",0.04,y-0.025,0.05,w-0.04,y,0.34,PJB);
    for(let x=0.1;x<w-0.25;x+=0.3)if(R()>0.84){const c=pjC(R,pal);pb("goma",x,y,0.08,x+0.1*k,y+0.03,0.08+0.27*k,PJB,8);pb("cuero",x+0.005,y+0.03,0.09,x+0.095*k,y+0.07*k+0.03,0.08+0.25*k,c,8);pb("cuero",x+0.005,y+0.07*k+0.03,0.09,x+0.095*k,y+0.12*k+0.02,0.09+0.12*k,c,8);}}pcol(0,0,w,0.38,h);}
// aparato de cocina de acero: plancha, freidora, horno, refrigerador o mesa de trabajo
function pjAcero(w,d,tipo){const a=C3(0xb4b8bb);if(tipo==="refri"){pb("met",0,0.1,0,w,2,d,a);pb("dark",0,0,0.05,w,0.1,d-0.05,PJN);pb("dark",w/2-0.01,0.15,d,w/2+0.01,1.95,d+0.01,PJN);for(const x of [w/2-0.08,w/2+0.05])pb("cromo",x,0.9,d,x+0.03,1.4,d+0.04,PJM);pcol(0,0,w,d,2);return;}
  pb("met",0,0.1,0,w,0.88,d,a);pb("met",0,0.88,0,w,1.2,0.04,a);for(const x of [0.05,w-0.1])pb("met",x,0,0.1,x+0.05,0.1,d-0.1,PJN);
  if(tipo==="plancha"){pb("dark",0.05,0.88,0.08,w-0.05,0.91,d-0.1,C3(0x2a2622));for(let x=0.15;x<w-0.1;x+=0.25)pb("dark",x,0.7,d,x+0.05,0.75,d+0.03,PJN);}
  else if(tipo==="freidora"){for(let x=0.06;x<w-0.3;x+=0.36){pb("dark",x,0.88,0.1,x+0.3,0.885,d-0.12,C3(0x3a2a12));pb("reja",x+0.04,0.9,0.14,x+0.26,1.02,d-0.3,PJM);pb("met",x+0.13,1,d-0.3,x+0.16,1.03,d+0.06,PJN);}}
  else if(tipo==="horno"){pb("met",0,0.9,0,w,1.6,d,a);for(const y of [0.98,1.3]){pb("dark",0.08,y,d,w-0.08,y+0.24,d+0.015,PJN);pb("cromo",0.1,y+0.25,d,w-0.1,y+0.27,d+0.05,PJM);}pcol(0,0,w,d,1.6);return;}
  pcol(0,0,w,d,0.92);}
function pjCampana(w,d){pb("met",0,2.1,0,w,2.35,d,C3(0xa4a8ab));pb("met",w*0.3,2.35,0.1,w*0.7,ML.h,d*0.6,C3(0x8a8e90));}
function pjSillon(col){pb("cuero",0.05,0.12,0.05,0.7,0.48,0.7,col);pb("cuero",0.05,0.48,0.05,0.7,1.1,0.18,col);for(const x of [0,0.64])pb("cuero",x,0.48,0.1,x+0.1,0.65,0.65,PJN);CY("cromo",0.38,0,0.38,0.24,0.04,PJM,12);pcol(0.05,0.05,0.7,0.7,1);}
function pjCarro(){pb("reja",0.05,0.35,0.05,0.5,0.95,0.85,PJM);for(const x of [0.05,0.46])pb("met",x,0.12,0.05,x+0.04,0.95,0.09,PJM);pb("met",0.05,0.2,0.05,0.5,0.24,0.8,PJM);pb("plas",0.03,0.95,0,0.52,1,0.05,C3(0x2a6ab0));for(const x of [0.06,0.44])for(const z of [0.08,0.74])pb("goma",x,0,z,x+0.04,0.12,z+0.1,PJN);pcol(0.03,0,0.52,0.85,1);}
const pjCajero=c=>(w,d)=>{pjMeson(w,d,1,c);pjPOS(0.5,1,0.1);};
/* ---- supermercado: frío al fondo, verduras al norte, panadería al sur junto a la puerta de la bodega ---- */
function pjSuper(R,c){const W=ML.W,D=ML.D;mlToma(0,6.8,1.4,10.8);mlToma(W/2-2.2,D-1.6,W/2+2.2,D);
  for(let x=0.1;x+3.2<W;x+=3.25)mlMuro("b",x,3.2,0.85,(w,d)=>pjFrio(w,2.2,d,R,x<14?"bebida":"abarrote"));
  for(let i=0;i<3;i++)mlMuro("r",1.4+i*2.5,2.4,1.1,(w,d)=>{pb("wood",0,0,0,w,0.55,d,C3(0x8a6238));for(let j=0;j<4;j++){const x=0.06+j*0.58;pb("plas",x,0.55,0.08,x+0.53,0.72,d-0.08,C3(0x3a6a3a));
      if(R()<0.15)for(let q=0;q<7;q++)SPH("plas",x+0.1+(q%3)*0.15,0.74,0.2+Math.floor(q/3)*0.25,0.06,pjC(R,[0x6a4a20,0x7a3a1a,0x5a5a24,0x8a6a2a]),1);}
    pb("met",0.05,1.6,0.1,w-0.05,1.95,0.14,C3(0x3a7a3a));for(const x of [0.1,w-0.14])pb("met",x,0.55,0.08,x+0.04,1.95,0.12,PJN);pcol(0,0,w,d,0.75);});
  mlMuro("l",1.2,4.6,0.9,(w,d)=>{pjMeson(w,d*0.75,1,C3(0x8a6238),PJB,"wood");pb("glass",0.05,1,0.1,w-0.05,1.4,0.6,PJB);for(let x=0.15;x<w-0.5;x+=0.5)if(R()<0.12)pb("wood",x,1,0.15,x+0.4,1.12,0.5,C3(0xb88a50),8);});
  // ocho góndolas largas
  const z0=2.3,l=D-z0-7.2,env=["bebida","abarrote","abarrote","snack","limpieza","limpieza","belleza","neutro"];
  for(let i=0;i<8;i++)pjGondola(2.6+i*2.75,z0,l,1.85,R,env[i],env[(i+1)%8]);
  for(const x of [5,10.5,16])mlSuelta(x,D-6.1,2.6,0.95,0,(w,d)=>pjIsla(w,d,R));
  // línea de cajas: cinta, caja, embolsado y número apagado en su poste
  for(let i=0;i<6;i++)mlSuelta(3.2+i*2.9,D-4.3,0.75,2.7,0,(w,d)=>{pb("lac",0,0,0,w,0.82,d,PJB);pb("lac",-0.01,0.2,0.01,w+0.01,0.45,d-0.01,c);pb("goma",0.08,0.82,0.1,w-0.1,0.84,1.3,PJN);pb("met",0.05,0.82,1.75,w-0.05,0.84,d-0.05,PJM);pjPOS(0.12,0.83,1.32);
    pb("met",0.02,0.82,0.02,0.07,2.3,0.07,PJM);pb("plas",-0.12,2,0,0.2,2.3,0.1,PJB);pcol(0,0,w,d,1);for(const y of [0.9,1.1,1.3])pb("met",w-0.04,y,0.1,w,y+0.02,0.9,PJM);});
  for(let i=0;i<5;i++)mlSuelta(W-3.6+(i%2)*0.65,D-5.2+Math.floor(i/2),0.55,0.9,0,pjCarro);mlSuelta(0.4,D-3.2,0.55,0.9,0,pjCarro);
  for(let i=0;i<8;i+=2){mlAt(2.6+i*2.75,D/2,0);pb("plas",-0.3,3.1,0,1.3,3.5,0.03,c);pb("met",0.48,3.5,0,0.5,ML.h,0.02,PJN);}}
function pjBodega(R){const W=ML.W,D=ML.D,na=C3(0xd86a20),az=C3(0x2a4a7a);mlToma(W-1.4,6.8,W,10.8);mlToma(0,2.9,1.4,6.9); // puerta a la sala de ventas y portón al estacionamiento
  for(const z of [0.2,3.3,11.6])for(let x=1.6;x+2.6<W-0.9;x+=2.75)mlSuelta(x,z,2.6,1,0,(w,d)=>{for(const a of [0,w-0.08])for(const b of [0,d-0.08])pb("met",a,0,b,a+0.08,3.6,b+0.08,az);
    for(const y of [0.15,1.35,2.55]){for(const b of [0,d-0.06])pb("met",0,y-0.1,b,w,y,b+0.06,na);pb("wood",0.06,y,0.04,w-0.06,y+0.03,d-0.04,C3(0xa88a5c));
      for(const a of [0.12,1.32])if(R()<0.24){const h=0.5+R()*0.45;pb(R()<0.7?"caj":"plas",a,y+0.03,0.08,a+1.1,y+0.03+h,d-0.08,cmul(C3(0xb89a70),0.8+R()*0.4),8);}}pcol(0,0,w,d,3.6);});
  for(let i=0;i<7;i++)mlSuelta(1.8+R()*(W-4.5),5+R()*(D-8),1.1,0.9,0,(w,d)=>pjCajas(w,d,R));
  mlSuelta(W-2.6,D-4.5,0.7,1.5,0,(w,d)=>{for(const x of [0.08,0.46])pb("met",x,0.06,0.3,x+0.16,0.12,d,na);pb("met",0.08,0.06,0.1,0.62,0.4,0.3,na);pb("met",0.33,0.4,0.15,0.37,1.2,0.2,PJN);pb("met",0.2,1.2,0.14,0.5,1.25,0.2,PJN);pcol(0.08,0.1,0.62,d,0.4);});}
// baños: dos recintos, cabinas al fondo y lavamanos al costado
function pjBanos(R){const W=ML.W,D=ML.D,m=W/2,pl=C3(0x6a7a84);PF=ML.pf;pb("cer",m-0.06,0,0,m+0.06,ML.h,D-0.1,PJB);pcol(m-0.06,0,m+0.06,D-0.1,ML.h);mlToma(m-0.08,0,m+0.08,D);
  for(const [a,b,s] of [[0,m-0.1,"l"],[m+0.1,W,"r"]]){const n=Math.max(1,Math.floor((b-a)/1.05)),q=(b-a)/n;
    for(let i=0;i<n;i++){mlAt(a+i*q,0,0);pb("lac",q-0.03,0.15,0,q,2,1.4,pl);pcol(q-0.03,0,q,1.4,2);pb("porc",q/2-0.18,0,0.2,q/2+0.18,0.4,0.72,PJB);pb("porc",q/2-0.2,0.4,0.02,q/2+0.2,0.78,0.2,PJB);pcol(q/2-0.18,0.02,q/2+0.18,0.72,0.42);if(R()<0.6)pb("lac",0.02,0.15,1.38,0.06,2,1.95,pl);}
    const l=Math.min(2,D-3.4);if(l>0.8)mlMuro(s,1.9,l,0.5,(w,d)=>{pb("marmol",0,0.78,0,w,0.84,d,C3(0x4a4a4e));pb("porc",0.2,0.84,0.1,w-0.2,0.86,d-0.08,PJB);for(let x=0.35;x<w;x+=0.8)pb("cromo",x,0.84,0.05,x+0.03,1.02,0.2,PJM);pjCara("espejo",0.05,1.15,w-0.05,2,0.02,C3(0xc4ccd0));pcol(0,0,w,d,0.86);});}}
/* ---- comercio de la calle y del segundo nivel ---- */
function pjFarmacia(R,c){const W=ML.W,D=ML.D;mlToma(W/2-1.2,D-2.4,W/2+1.2,D);
  for(let x=0.1;x+2.4<W;x+=2.45)mlMuro("b",x,2.4,0.45,(w,d)=>{pjEstante(w,2.3,d,R,"remedio",0.5);pb("lac",0,2.3,0,w,2.75,0.1,c);});
  for(let x=0.6;x+2.2<W-1.8;x+=2.2)mlSuelta(x,1.7,2.2,0.6,0,(w,d)=>{pjMeson(w,d,1.05,PJB);pb("lac",0,0.35,d,w,0.5,d+0.01,c);pjPOS(0.3,1.05,0.1);pb("glass",1.1,1.05,d-0.05,2.1,1.75,d-0.03,PJB);});
  for(let x=1.6;x+1<W-1.4;x+=2.6)pjGondola(x,3.6,Math.max(1.2,D-7.2),1.45,R,"belleza","remedio");
  mlSuelta(W-1.7,D-3.3,0.5,0.5,0,(w,d)=>{pb("met",0,0,0,w,0.12,d,PJM);pb("met",0.2,0.12,0.05,0.3,1.5,0.15,PJM);pb("plas",0.05,1.4,0.05,0.45,1.7,0.12,PJB);pcol(0,0,w,d,1.5);});}
function pjConveniencia(R,c){const W=ML.W,D=ML.D;for(let x=0.1;x+2.4<W;x+=2.45)mlMuro("b",x,2.4,0.75,(w,d)=>pjFrio(w,2.1,d,R,"bebida"));
  mlMuro("l",D-5.2,2.8,0.7,(w,d)=>{pjMeson(w,d,1,c);pjPOS(0.4,1,0.15);pb("met",1.5,1,0.1,2.1,1.45,0.55,PJM);for(let j=0;j<3;j++)pb("plas",2.2+j*0.15,1,0.3,2.3+j*0.15,1.14,0.4,PJB);});
  for(let x=2.2;x+1<W-0.9;x+=2.2)pjGondola(x,1.9,Math.max(1.2,D-5.4),1.4,R,"snack","abarrote");mlTramo("r",1.8,0.42,(w,d)=>pjEstante(w,1.9,d,R,"snack"),1,2.4);}
function pjCafe(R,c,donas){const W=ML.W,D=ML.D,ma=C3(donas?0xe8d8d0:0x5a4030),w0=Math.min(W-1.4,6.2);
  mlMuro("b",0.3,w0,0.5,(w,d)=>{pb("lac",0,0,0,w,0.95,d,ma);pb("marmol",0,0.95,0,w,1,d,PJB);for(const y of [1.5,1.95]){pb("wood",0.1,y,0,w-0.1,y+0.04,0.3,C3(0x9a7448));for(let x=0.2;x<w-0.3;x+=0.16)if(R()<0.15)CY("porc",x,y+0.04,0.15,0.045,0.1,R()<0.5?PJB:c,8);}
    pb("cromo",0.6,1,0.05,1.5,1.45,0.45,PJM);for(const x of [0.75,1.1])pb("dark",x,1.08,0.45,x+0.2,1.14,0.55,PJN);pb("glass",1.9,1,0.1,2.05,1.5,0.3,C3(0x3a2414));pb("met",2.6,1,0.05,3.1,1.4,0.45,PJO);
    for(let i=0;i<3;i++){const q=w/3,x=0.25+i*q;pb("lac",x,2.25,0.02,x+q-0.5,2.95,0.06,PJN);pjCara("plas",x+0.06,2.3,x+q-0.56,2.9,0.063,C3(0x2c2d30));}pcol(0,0,w,d,1);});
  mlSuelta(0.3,1.7,w0-0.9,0.75,0,(w,d)=>{pjMeson(w,d,1.05,donas?c:C3(0x8a6238),C3(0x8a6238),donas?"lac":"wood");pjPOS(w-0.9,1.05,0.15);pb("glass",0.15,1.05,0.1,w-1.2,1.45,d-0.05,PJB);pb("met",0.15,1.45,0.1,w-1.2,1.47,d-0.05,PJM);
    for(let x=0.25;x<w-1.4;x+=0.17)if(R()<0.08){if(donas)CY("plas",x+0.07,1.06,0.4,0.06,0.04,pjC(R,[0x6a3a20,0xd89ab0,0xc89a5a,0x3a2014]),8);else pb("wood",x,1.06,0.3,x+0.12,1.13,0.5,C3(0xa87840),8);}});
  for(let z=3.2;z+1<D-1.1;z+=1.5)for(let x=0.3;x+2<W;x+=2.4)pjJuego(x,z,R,C3(0x6a4a30),donas?C3(0xd88aa4):C3(0xc8a878));}
function pjHamburguesas(R,c){const W=ML.W;mlMuro("b",0.2,1.6,0.75,(w,d)=>{pjAcero(w,d,"plancha");pjCampana(w,d);});mlMuro("b",1.85,1.2,0.75,(w,d)=>pjAcero(w,d,"freidora"));mlMuro("b",3.1,1.2,0.75,(w,d)=>pjAcero(w,d,"refri"));
  mlSuelta(0.1,1.75,Math.min(W-1.3,5.6),0.65,0,(w,d)=>{pjMeson(w,d,1.05,c);for(const x of [0.4,2.2,4])if(x+0.6<w)pjPOS(x,1.05,0.12);});PF=ML.pf;
  for(let i=0;i<4;i++){pb("lac",0.4+i*1.4,2.35,1.6,1.65+i*1.4,2.85,1.66,PJN);pjCara("plas",0.45+i*1.4,2.4,1.6+i*1.4,2.8,1.665,C3(0x2c2a26));}for(const x of [0.3,2.8,5.2])pjJuego(x,3.6,R,C3(0x8a5a34),C3(0xb8401e));}
function pjZapatillas(R,c){const W=ML.W,D=ML.D,pal=[0xe8e6e0,0x1c1c20,0x2a4a8a,0xc83a3a,0x7a7e84,0xd88ab0,0x3aa08a],fo=C3(0xd8d4ca);mlToma(W/2-1.1,D-3,W/2+1.1,D);
  mlTramo("l",2.4,0.4,w=>pjMuroZapatos(w,2.5,R,pal,1,fo),0.7,1.4);mlTramo("r",2.4,0.4,w=>pjMuroZapatos(w,2.5,R,pal,1,fo),0.7,2.2);mlMuro("b",0.7,2.6,0.6,pjCajero(c));
  for(let z=2;z+2.1<D-2.6;z+=3){mlSuelta(W/2-1,z,2,0.6,0,(w,d)=>{pb("cuero",0,0.12,0,w,0.45,d,c);pb("met",0.1,0,0.1,w-0.1,0.12,d-0.1,PJN);pcol(0,0,w,d,0.45);});
    mlSuelta(W/2-0.6,z+1.5,1.2,0.6,0,(w,d)=>{pb("lac",0,0,0,w,0.6,d,PJB);for(const x of [0.1,0.5,0.9])if(R()<0.7){pb("goma",x,0.6,0.15,x+0.1,0.63,0.42,PJB,8);pb("cuero",x,0.63,0.16,x+0.1,0.72,0.38,pjC(R,pal),8);}pcol(0,0,w,d,0.6);});}}
function pjOptica(R,c,sol){const W=ML.W,D=ML.D,es=C3(0xc4ccd0);mlToma(W/2-1.1,D-2.6,W/2+1.1,D);
  const pan=w=>{pb("lac",0,0,0,w,0.8,0.35,PJB);pb("wood",0,0.8,0,w,2.4,0.05,sol?C3(0xd8b89a):PJB);for(let y=0.95;y<2.3;y+=0.2){pjCara("met",0.06,y-0.02,w-0.06,y-0.005,0.07,PJM);
      for(let x=0.12;x<w-0.18;x+=0.21)if(R()>0.86){const k=pjC(R,PJ_ENV.belleza);pb("plas",x,y,0.07,x+0.06,y+0.045,0.085,k,8);pb("plas",x+0.075,y,0.07,x+0.135,y+0.045,0.085,k,8);pjCara("plas",x+0.06,y+0.028,x+0.075,y+0.036,0.084,k);}}pcol(0,0,w,0.35,2.4);};
  mlTramo("l",1.8,0.4,pan,0.6,1.3);mlTramo("r",1.8,0.4,pan,0.6,2.2);mlMuro("b",0.6,Math.min(W-1.2,3.4),0.55,(w,d)=>pjVitrinaBaja(w,d,R,"lentes",c));
  for(let z=2.8;z+0.8<D-2.4;z+=3.2)mlSuelta(W/2-0.8,z,1.6,0.75,0,(w,d)=>{if(sol)pjVitrinaBaja(w,d,R,"lentes",PJB);else{pjMesa(w,d,PJB);pb("dark",0.5,0.76,0.2,1,1.1,0.25,PJN);pb("espejo",1.15,0.78,0.3,1.4,1.05,0.32,es);}});
  if(!sol)mlSuelta(W-3,0.6,2,2,0,(w,d)=>{pb("lac",0,0,0,w,2.5,0.06,PJB);pb("lac",0,0,0.06,0.06,2.5,d,PJB);pcol(0,0,w,0.06,2.5);pcol(0,0,0.06,d,2.5);pb("plas",0.7,1.3,0.065,1.3,2,0.08,C3(0xf0f0ec));pb("cuero",0.8,0.45,1.2,1.3,0.55,1.7,PJN);pb("met",1,0,1.4,1.08,0.45,1.48,PJM);pcol(0.8,1.2,1.3,1.7,0.6);});}
function pjBazar(R,c){const W=ML.W,D=ML.D;mlToma(W/2-1,D-2.4,W/2+1,D);for(let x=0.1;x+2.4<W;x+=2.45)mlMuro("b",x,2.4,0.45,(w,d)=>pjEstante(w,2.2,d,R,"juguete"));mlMuro("r",D-4.4,2.2,0.65,pjCajero(c));
  mlTramo("l",2,0.45,(w,d)=>pjEstante(w,2.1,d,R,"neutro"),0.6,1.3);mlTramo("r",2,0.45,(w,d)=>pjEstante(w,2.1,d,R,"juguete"),0.6,4.6);
  for(let x=1.7;x+1<W-1.2;x+=2.3)pjGondola(x,1.6,Math.max(1.5,D-6.6),1.4,R,"juguete","neutro");for(let i=0;i<4;i++)mlSuelta(0.8+R()*(W-2.5),D-4+R()*1.2,0.6,0.5,0,(w,d)=>pjCajas(w,d,R));}
const PJ_ROPA={moda:[0x1e1e22,0xd8d0c4,0x7a2a34,0x3a4a3a,0xb08a6a,0x5a6a8a],ropa_interior:[0xe8d8d4,0x1e1e22,0xc88a94,0xd8c8b0,0x6a2a3a,0x8a9ab0]};
function pjProbadores(n,R,c){for(let i=0;i<n;i++)mlMuro("b",0.2+i*1.15,1.1,1.3,(w,d)=>{for(const x of [0,w-0.05]){pb("lac",x,0,0,x+0.05,2.2,d,PJB);pcol(x,0,x+0.05,d,2.2);}pjCara("espejo",0.12,0.35,w-0.12,1.95,0.01,C3(0xc4ccd0));pb("met",0,2.15,d-0.04,w,2.18,d-0.01,PJM);
    const p=R()<0.5?0.95:0.4;for(let k=0;k<5;k++)pb("fab",0.06+k*p/5,0.15,d-0.05+(k%2)*0.03,0.06+(k+1)*p/5,2.15,d-0.03+(k%2)*0.03,c);});}
function pjModa(R,c,tipo){const W=ML.W,D=ML.D,pal=PJ_ROPA[tipo],ri=tipo!=="moda";mlToma(W/2-1.1,D-2.8,W/2+1.1,D);pjProbadores(Math.min(4,Math.floor((W-3.2)/1.15)),R,c);mlMuro("b",W-2.7,2.4,0.65,pjCajero(c));
  const pared=(w,d)=>{pb("lac",0,0,0,w,2.5,0.04,ri?C3(0xe6d8d6):C3(0xd6d1c8));if(!ri)pjPerchero(w,d,R,pal);else{for(let y=0.4;y<2.2;y+=0.42)for(let x=0.1;x<w-0.2;x+=0.28)if(R()>0.84)pb("fab",x,y,0.06,x+0.2,y+0.26,0.12,pjC(R,pal),8);pcol(0,0,w,d,2.5);}};
  mlTramo("l",2.2,0.6,pared,1.8,1.3);mlTramo("r",2.2,0.6,pared,1.8,2.2);
  for(let z=2.6;z+1.3<D-2.6;z+=2.4)for(let x=1.8;x+1.8<W-1;x+=2.9)mlSuelta(x,z,1.7,0.9,0,(w,d)=>{if(R()<0.5)pjPerchero(w,d,R,pal,true);else pjMesaPilas(w,d,R,pal);});
  for(const x of [0.6,W-1.9])mlSuelta(x,D-1.9,0.5,0.5,0,()=>{CY("met",0.25,0,0.25,0.18,0.03,PJM,12);pb("met",0.24,0.03,0.24,0.26,0.8,0.26,PJM);RB("fab",0.1,0.78,0.14,0.4,1.45,0.36,0.07,pjC(R,pal),{n:2});SPH("plas",0.25,1.62,0.25,0.09,PJB,2);pcol(0.08,0.08,0.42,0.42,1.7);});}
function pjBelleza(R,c,maq){const W=ML.W,D=ML.D,mu=(w,d)=>{pjEstante(w,2.2,d,R,"belleza",0.4,maq?C3(0xe8d0d8):PJO);pb("lac",0,2.2,0,w,2.6,0.12,c);};mlToma(W/2-1,D-2.4,W/2+1,D);for(let x=0.1;x+2<W-0.1;x+=2.05)mlMuro("b",x,2,0.42,mu);
  mlMuro("r",D-4.3,2.1,0.65,pjCajero(c));mlTramo("l",1.9,0.42,mu,0.6,1.3);mlTramo("r",1.9,0.42,mu,0.6,4.4);
  for(let z=1.8;z+1<D-3;z+=2.5)for(let x=1.6;x+1.8<W-1.2;x+=3)mlSuelta(x,z,1.8,0.8,0,(w,d)=>{if(maq){pjMeson(w,d,0.9,PJB,c);for(const a of [0.15,1]){pb("lac",a,0.9,d/2-0.03,a+0.6,1.55,d/2+0.03,PJN);pjCara("espejo",a+0.06,0.96,a+0.54,1.5,d/2+0.035,C3(0xc4ccd0));}
      for(let a=0.1;a<w-0.1;a+=0.09)if(R()<0.12)pb("plas",a,0.9,d-0.2,a+0.05,0.93+R()*0.08,d-0.12,pjC(R,PJ_ENV.belleza),8);}
    else{pb("lac",0,0,0,w,1.3,d-0.14,PJO);for(const y of [0.2,0.55,0.9])pjMercaderia(0.05,w-0.05,y,d-0.16,d-0.02,0.28,"belleza",R,0.4);pcol(0,0,w,d,1.3);}});}
function pjCalzadoNinos(R,c){const W=ML.W,D=ML.D,pal=[0xe83a3a,0x3a8ae8,0xf0c020,0xe86ab0,0xf0f0ec,0x4ab84a],mu=w=>pjMuroZapatos(w,2.1,R,pal,0.75,c);mlToma(W/2-1,D-2.2,W/2+1,D);mlTramo("l",2,0.4,mu,0.5,1.2);mlTramo("r",2,0.4,mu,0.7,2.1);
  mlMuro("b",W-2.8,2.2,0.65,pjCajero(c));for(let x=0.6;x+2<W-2.9;x+=2.05)mlMuro("b",x,2,0.4,mu);
  for(const x of [2,W-4.2])mlSuelta(x,2.8,2,0.7,0,(w,d)=>{for(let i=0;i<4;i++)pb("cuero",i*0.5,0,0.05,i*0.5+0.48,0.34,d-0.05,pjC(R,pal));pcol(0,0.05,w,d-0.05,0.34);});
  mlSuelta(W/2-0.5,1.5,1,1,0,()=>{for(let i=0;i<6;i++)pb("plas",0.1+(i%3)*0.28,Math.floor(i/3)*0.25,0.3,0.35+(i%3)*0.28,Math.floor(i/3)*0.25+0.25,0.55,pjC(R,pal));pcol(0.1,0.3,0.95,0.55,0.5);});}
function pjAccesorios(R,c,tipo){const W=ML.W,D=ML.D,f=tipo==="fundas",pz=f?[0.1,0.18]:[0.11,0.26],env=f?"juguete":"neutro",pan=w=>pjPanel(w,2.4,R,env,pz,f?PJB:C3(0x6a5440));mlToma(W/2-1,D-2.2,W/2+1,D);mlTramo("l",1.8,0.45,pan,0.7,1.3);mlTramo("r",1.8,0.45,pan,0.7,2.1);
  mlMuro("b",0.6,Math.min(W-1.2,3),0.6,(w,d)=>{pjVitrinaBaja(w,d,R,f?"tel":"lentes",c);pjPOS(w-0.7,1.02,0.1);});for(let x=4;x+1.8<W;x+=1.9)mlMuro("b",x,1.8,0.45,pan);
  for(let x=1.3;x+1.2<W-1;x+=2.6)mlSuelta(x,2.6,1.2,0.9,0,w=>{pb("lac",0,0.2,0.4,w,1.5,0.5,PJB);pb("lac",0,0,0.1,w,0.2,0.8,c);for(let y=0.3;y<1.2;y+=0.3)for(let a=0.08;a<w-0.12;a+=0.16)if(R()>0.84)pb("plas",a,y,0.5,a+pz[0],y+0.2,0.55,pjC(R,PJ_ENV[env]),8);pcol(0,0.1,w,0.8,1.5);});}
function pjJoyas(R,c){const W=ML.W,D=ML.D,ba=C3(0x4a3a30);mlToma(W/2-1,D-2.2,W/2+1,D);for(const s of ["l","r"])mlTramo(s,1.7,0.5,(w,d)=>{pb("wood",0,1.02,0,w,2.4,0.06,c);pjVitrinaBaja(w,d,R,"joyas",ba);
    for(const y of [1.35,1.8]){pb("glass",0.05,y,0.06,w-0.05,y+0.015,0.3,PJB);for(let x=0.15;x<w-0.2;x+=0.24)if(R()<0.12)pb("fab",x,y+0.015,0.1,x+0.1,y+0.18,0.16,C3(0x1a1a20));}},0.7,s==="l"?1.2:2.1);
  mlMuro("b",0.8,W-1.6,0.6,(w,d)=>{pjVitrinaBaja(w,d,R,"joyas",ba);pjPOS(w/2-0.2,1.02,0.1);});mlSuelta(W/2-0.75,2.6,1.5,0.8,0,(w,d)=>pjVitrinaBaja(w,d,R,"joyas",ba));}
function pjManicure(R,c){const W=ML.W,D=ML.D;mlToma(W/2-0.9,D-2,W/2+0.9,D);for(let i=0;i<3;i++)mlSuelta(0.2,0.5+i*1.3,0.6,1.1,0,(w,d)=>{pjMesa(w,d,PJB);pb("plas",0.1,0.76,0.4,0.35,0.98,0.65,PJB);for(let k=0;k<4;k++)pb("plas",0.45,0.76,0.15+k*0.07,0.48,0.83,0.18+k*0.07,pjC(R,PJ_ENV.juguete));});
  for(let i=0;i<2;i++)mlSuelta(W-0.9,0.4+i*1.5,0.8,1.2,0,()=>{pjSillon(c);pb("porc",0.1,0,0.75,0.65,0.3,1.15,PJB);});
  mlMuro("b",1.6,Math.max(1.2,W-3.2),0.3,w=>{pb("lac",0,0,0,w,0.9,0.3,c);for(const y of [1.2,1.5,1.8]){pb("glass",0,y,0,w,y+0.02,0.15,PJB);for(let x=0.05;x<w-0.05;x+=0.07)if(R()<0.16)pb("plas",x,y+0.02,0.05,x+0.03,y+0.1,0.08,pjC(R,PJ_ENV.juguete),8);}pcol(0,0,w,0.3,0.9);});}
// textil hogar: repisas de toallas y sábanas, camas de muestra
function pjHogar(R,c){const W=ML.W,D=ML.D,pal=[0xe8e2d8,0x8a9ab0,0xb8a088,0x6a7a68,0xc89a8a,0x4a5060];mlToma(W/2-1,D-2.6,W/2+1,D);const mu=(w,d)=>{pb("wood",0,0,0,w,2.4,0.04,C3(0xc8b090));
    for(let y=0.1;y<2.2;y+=0.45){pb("wood",0,y-0.03,0.04,w,y,d,C3(0xb09470));for(let x=0.08;x<w-0.4;x+=0.46)if(R()>0.82)pb("fab",x,y,0.08,x+0.4,y+0.12+R()*0.25,d-0.05,pjC(R,pal),8);}pcol(0,0,w,d,2.4);};
  for(let x=0.1;x+2.2<W;x+=2.25)mlMuro("b",x,2.2,0.5,mu);mlSuelta(0.1,D-4.2,2,0.65,0,pjCajero(c));mlTramo("l",2.2,0.5,mu,0.7,4.4);mlTramo("r",2.2,0.5,mu,0.7,2.2);
  for(let z=1.6;z+2.1<D-5;z+=3.4)mlSuelta(1.5,z,1.4,2.1,0,(w,d)=>{pb("wood",0,0,0,w,0.95,0.08,C3(0x7a5a3a));RB("fab",0.02,0.15,0.08,w-0.02,0.55,d,0.08,PJB,{n:2});RB("fab",0,0.3,0.7,w,0.62,d+0.02,0.07,pjC(R,pal),{n:2});for(const x of [0.06,0.74])RB("fab",x,0.55,0.15,x+0.6,0.7,0.5,0.06,PJB,{n:2});pcol(0,0,w,d,0.62);});
  for(let z=1.8;z+1<D-4;z+=2.6)mlSuelta(W-2.6,z,1.6,1,0,(w,d)=>pjMesaPilas(w,d,R,pal));}
/* ---- centro médico: recepción, espera y consultas con sus tabiques ---- */
function pjMedico(R,c){const W=ML.W,D=ML.D,bl=C3(0xe4e8e8),az=C3(0x2a5a78),m=6.6,q=3.9,n=Math.floor((D-5.5)/q);mlToma(0,9.2,2.6,13); // llegada de la escala desde la calle
  mlSuelta(1,D-5.2,4.6,0.8,0,(w,d)=>{pjMeson(w,d,1.1,PJB);pb("lac",0,0.3,d,w,0.55,d+0.01,c);for(const x of [0.4,1.9,3.4]){pjPOS(x,1.1,0.1);pb("glass",x-0.3,1.1,d-0.05,x+0.9,1.8,d-0.03,PJB);}});PF=ML.pf;pb("lac",0.6,2.6,D-6.6,6,3.2,D-6.5,c);
  for(let i=0;i<n;i++){const z0=0.1+i*q,z1=z0+q;PF=ML.pf;pb("lac",m,0,z0,m+0.1,2.8,z1-1.15,bl);pcol(m,z0,m+0.1,z1-1.15,2.8);pb("lac",m,2.15,z1-1.15,m+0.1,2.8,z1,bl);pb("lac",m,0,z1-0.1,W,2.8,z1,bl);pcol(m,z1-0.1,W,z1,2.8);pb("lac",m-0.02,1.6,z1-1.45,m,1.8,z1-1.2,c);
    if(R()<0.7){pb("wood",m+0.1,0,z1-1.2,m+1.05,2.1,z1-1.15,C3(0xc8d0d0));pcol(m+0.1,z1-1.2,m+1.05,z1-1.15,2.1);} // hoja abierta hacia adentro
    mlToma(m-0.1,z0,m+1.2,z1);mlToma(m,z1-0.1,W,z1);
    mlMuro("r",z0+0.15,2,0.75,(w,d)=>{pb("met",0.05,0.1,0.08,w-0.05,0.6,d-0.08,PJM);pb("cuero",0,0.6,0.02,w,0.72,d-0.02,az);pb("cuero",w-0.5,0.72,0.05,w,0.84,d-0.05,az);pb("fab",0.1,0.72,0.1,w-0.5,0.725,d-0.1,PJB);pcol(0,0,w,d,0.74);});
    mlSuelta(m+1.7,z0+0.2,1.5,0.7,0,(w,d)=>{pjMesa(w,d,C3(0xc8b898));pb("dark",0.5,0.76,0.15,1,1.12,0.2,PJN);pb("plas",1.1,0.76,0.2,1.35,0.8,0.5,PJB);});mlSuelta(m+2.2,z0+1.1,0.5,0.5,0,()=>pjSilla(C3(0x2a7ab8)));
    mlMuro("r",z0+2.5,0.9,0.45,(w,d)=>{pb("lac",0,0,0,w,1.9,d-0.12,PJB);pjMercaderia(0.06,w-0.06,1,d-0.12,d-0.02,0.25,"remedio",R,0.3);pb("glass",0,0.95,d-0.01,w,1.9,d,PJB);pcol(0,0,w,d,1.9);});
    if(i%2)mlSuelta(m+3.9,z0+2.6,0.5,0.5,0,()=>{CY("met",0.25,0,0.25,0.22,0.05,PJM,10);pb("met",0.24,0.05,0.24,0.26,1.8,0.26,PJM);pb("plas",0.14,1.5,0.24,0.22,1.75,0.27,PJB);pcol(0.15,0.15,0.35,0.35,1.8);});}
  for(let z=0.6;z+0.6<D-8;z+=2)mlSuelta(2.9,z,2.4,0.55,0,(w,d)=>{for(let i=0;i<4;i++){const x=i*0.6;pb("plas",x+0.03,0.42,0.05,x+0.55,0.46,0.5,c);pb("plas",x+0.03,0.46,0.02,x+0.55,0.88,0.06,c);}pb("met",0,0.36,0.2,w,0.41,0.28,PJN);for(const x of [0.2,w-0.28])pb("met",x,0,0.1,x+0.08,0.36,0.4,PJN);pcol(0,0,w,d,0.5);});}
/* ---- tercer nivel: cocina al fondo, mesón de madera o del color del local y cartelera apagada ---- */
function pjComida(R,c,v){const W=ML.W,D=ML.D,l=W-1.15,mad=v==="completos"||v==="pizza"||v==="waffles";
  mlMuro("b",0.15,1.7,0.8,(w,d)=>{pjAcero(w,d,v==="pizza"||v==="waffles"?"horno":v==="helados"?"refri":"plancha");if(v!=="helados")pjCampana(w,d);});mlMuro("b",1.9,1.3,0.8,(w,d)=>pjAcero(w,d,v==="pollo"||v==="plancha"?"freidora":"mesa"));mlMuro("b",3.3,1.3,0.8,(w,d)=>pjAcero(w,d,"refri"));
  mlMuro("l",1.2,1.6,0.6,(w,d)=>{pjAcero(w,d,"mesa");for(let x=0.1;x<w-0.2;x+=0.28)if(R()<0.6)pb("met",x,0.9,0.15,x+0.2,1+R()*0.15,0.45,PJM);});
  mlSuelta(0.05,D-1.85,l,0.75,0,(w,d)=>{pjMeson(w,d,1.08,mad?C3(0x9a6c40):c,PJB,mad?"wood":"lac");for(const x of [0.3,w*0.45])pjPOS(x,1.08,0.1);const a=w-1.6;pb("glass",a,1.08,0.1,w-0.15,1.5,d-0.05,PJB);pb("met",a,1.5,0.1,w-0.15,1.53,d-0.05,PJM);
    if(v==="helados")for(let i=0;i<4;i++)CY("plas",a+0.2+i*0.33,1.08,0.35,0.13,0.08,pjC(R,[0xd89ab0,0xe8dcb8,0x5a3420,0x9ac8a0,0xe8c060]),10);else for(let i=0;i<3;i++)if(R()<0.6)pb("plas",0.95+i*0.04,1.08+i*0.02,0.25,1.37+i*0.04,1.1+i*0.02,0.6,C3(0x7a3a24));});
  PF=ML.pf;for(let i=0;i<3;i++){const q=l/3;pb("lac",0.1+i*q,2.15,D-1.75,i*q+q,2.8,D-1.68,PJN);pjCara("plas",0.15+i*q,2.2,i*q+q-0.05,2.75,D-1.675,cmul(c,0.45));pjCara("plas",0.2+i*q,2.25,i*q+q*0.45,2.7,D-1.673,C3(0x8a8474));}}
function pjMesas(R,c){const W=ML.W,D=ML.D;for(let z=0.3;z+1<D;z+=1.75)for(let x=0.2;x+2.1<W;x+=2.55)if(R()>0.1)pjJuego(x+R()*0.15,z,R,c,R()<0.15?C3(0xd8682a):C3(0xd8c4a0));}
function pjTerraza(R){const W=ML.W,D=ML.D;for(let x=0.6;x+2.2<W;x+=3.6)pjJuego(x,D-1.3,R,C3(0x5a5e62),C3(0x8a8e92));}
function pjJuegos(R){const W=ML.W,D=ML.D,pal=[0x6a3aa8,0xc83a5a,0x2a7ac8,0xe0a020,0x2a9a6a];
  const arc=(w,d)=>{const k=pjC(R,pal);pb("lac",0,0,0,w,0.95,d,k);pb("lac",0,0.95,0,w,1.75,d*0.55,k);pb("lac",0,1.75,0,w,2,d*0.75,PJN);pjCara("porc",0.07,1.08,w-0.07,1.65,d*0.55+0.004,C3(0x0e1216));pb("dark",0.05,0.95,d*0.6,w-0.05,1,d,PJN);
    for(const x of [0.2,0.45])pb("plas",x,1,d*0.75,x+0.04,1.07,d*0.75+0.04,C3(0xd83a2a));pjCara("plas",0.05,1.8,w-0.05,1.96,d*0.75+0.004,C3(0x8a8678));pcol(0,0,w,d,2);};
  for(let x=0.6;x+0.75<W-0.4;x+=1.15)mlMuro("b",x,0.75,0.95,arc);for(let z=1.8;z+0.75<D-2;z+=1.2)mlMuro("r",z,0.75,0.95,arc);
  for(const [x,z] of [[3,3.6],[7,3.6]])mlSuelta(x,z,1.3,2.4,0,(w,d)=>{pb("lac",0,0.55,0,w,0.82,d,pjC(R,pal));pb("porc",0.08,0.82,0.08,w-0.08,0.83,d-0.08,PJB);for(const a of [0.1,w-0.2])for(const b of [0.15,d-0.25])pb("met",a,0,b,a+0.1,0.55,b+0.1,PJN);pb("met",w/2-0.04,0.82,0,w/2+0.04,1.7,0.08,PJM);pcol(0,0,w,d,0.85);});
  // piscina de pelotas
  mlSuelta(11,2.2,4.6,4.6,0,(w,d)=>{for(const [a,b,e,f] of [[0,0,w,0.25],[0,d-0.25,w,d],[0,0.25,0.25,d-0.25],[w-0.25,0.25,w,d-0.25]]){pb("cuero",a,0,b,e,0.55,f,C3(0x2a7ac8));pcol(a,b,e,f,0.55);}for(const a of [0,w-0.08])for(const b of [0,d-0.08])pb("met",a,0.55,b,a+0.08,2.3,b+0.08,C3(0xe0a020));
    for(let i=0;i<90;i++)SPH("plas",0.35+R()*(w-0.7),0.05+R()*0.22,0.35+R()*(d-0.7),0.06,pjC(R,pal),1);});
  for(const x of [3.4,5.6,7.8])mlSuelta(x,8.4,0.9,1.4,0,(w,d)=>{pb("met",0.1,0,0.2,w-0.1,0.35,d-0.2,PJN);RB("plas",0.1,0.35,0.1,w-0.1,0.75,d-0.1,0.12,pjC(R,pal),{n:2});pb("cuero",0.2,0.75,0.3,w-0.2,1.1,0.42,PJN);pb("plas",0.25,0.75,d-0.45,w-0.25,1.05,d-0.35,PJB);pcol(0.1,0.1,w-0.1,d-0.1,0.8);});
  mlSuelta(W-4.4,D-3.4,2.6,0.7,0,pjCajero(C3(0x6a3aa8)));}
// local sin arrendar: estante vacío, cajas y una escalera de tijera
function pjVacioL(R){const W=ML.W,D=ML.D;mlMuro("l",1,2.2,0.5,(w,d)=>pjEstante(w,1.8,d,R,"neutro",0.9));for(let i=0;i<9;i++)mlSuelta(R()*(W-1.2),R()*(D-3),0.6+R()*0.5,0.5+R()*0.4,0,(w,d)=>pjCajas(w,d,R));
  mlSuelta(W/2,D/2,0.5,0.9,0,()=>{for(const x of [0,0.45]){pb("met",x,0,0,x+0.05,2,0.05,PJM);pb("met",x,0,0.8,x+0.05,1.9,0.85,PJM);}for(let y=0.3;y<2;y+=0.3)pb("met",0,y,0,0.5,y+0.03,0.1,PJM);pcol(0,0,0.5,0.9,2);});}
/* ---- arma un local: marco, reserva del paso de entrada y del rincón de la caja de botín, muebles, lo botado y focos del cielo ---- */
const PJ_ARMA={super:pjSuper,bodega:pjBodega,banos:pjBanos,farmacia:pjFarmacia,conveniencia:pjConveniencia,cafe:(R,c,v)=>pjCafe(R,c,v==="donas"),hamburguesas:pjHamburguesas,zapatillas:pjZapatillas,optica:(R,c)=>pjOptica(R,c,false),
  lentes_sol:(R,c)=>pjOptica(R,c,true),bazar:pjBazar,moda:(R,c)=>pjModa(R,c,"moda"),ropa_interior:(R,c)=>pjModa(R,c,"ropa_interior"),belleza:(R,c)=>pjBelleza(R,c,false),maquillaje:(R,c)=>pjBelleza(R,c,true),calzado_ninos:pjCalzadoNinos,
  fundas:(R,c)=>pjAccesorios(R,c,"fundas"),calcetines:(R,c)=>pjAccesorios(R,c,"calcetines"),joyas:pjJoyas,manicure:pjManicure,hogar:pjHogar,medico:pjMedico,comida:pjComida,mesas:pjMesas,terraza:pjTerraza,juegos:pjJuegos,vacio:pjVacioL};
function pjLocal(L,piso){const [id,e0,n0,e1,n1,front,r,color,v]=L,i=0.085,m=mlMarco({e0:e0+i,n0:n0+i,e1:e1-i,n1:n1-i,front}),libre=r==="mesas"||r==="terraza";PY=PJ_F[piso];
  ML={pf:m.pf,W:m.W,D:m.D,h:(r==="juegos"?PJ_NO-0.6:PJ_YT[piso])-PY,occ:libre?[]:[[0,m.D-1,m.W,m.D],...pjNicho(id,m.W)]};
  PJ_ARMA[r](aRand(116000+(+id)*37),C3(color),v);if(r!=="banos")pjRegados(aRand(118000+(+id)*41),r,libre?0.5:r==="medico"?0.4:0.8);PF=m.pf;
  if(!libre&&r!=="juegos"){const y=PY+ML.h-0.015;for(let x=1.4;x<m.W-0.5;x+=3)for(let z=1.4;z<m.D-0.5;z+=3){const p=pmap(x,z);lq("lamp",[p[0]-0.3,y,p[1]-0.3],[p[0]+0.3,y,p[1]-0.3],[p[0]+0.3,y,p[1]+0.3],[p[0]-0.3,y,p[1]+0.3],C3(0x8e8b82));}}
  ML=null;}
