/* Metrorunners · js/mundo/ciudad-datos.js — tablas de barrios, estilos de fachadas y locales.
   Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
const DIS=[
  {n:"CENTRO · PAJARITOS",col:"#78b8c8",fog:0x0f141a,amb:0x586470,hs:0x6c7a88,hg:0x121418,tint:0x16222c},
  {n:"BARRIO CÍVICO",col:"#d4a254",fog:0x151310,amb:0x6c6458,hs:0x7e7466,hg:0x14120e,tint:0x2c2416},
  {n:"POBLACIÓN GRAL. ORDÓÑEZ",col:"#c87448",fog:0x16110f,amb:0x6c564e,hs:0x7c645a,hg:0x140e0c,tint:0x2e1c16},
  {n:"LA COLONIA · EL CARMEN",col:"#b47a86",fog:0x141114,amb:0x60545e,hs:0x726470,hg:0x120f12,tint:0x281c22},
  {n:"TEMPLO VOTIVO",col:"#8cb4c4",fog:0x0e1317,amb:0x52626c,hs:0x687a84,hg:0x0e1216,tint:0x14222a},
  {n:"PLAZA DE MAIPÚ",col:"#68b884",fog:0x0d1412,amb:0x50665a,hs:0x647c70,hg:0x0e1410,tint:0x14281e},
  {n:"ESTADIO",col:"#c86842",fog:0x16110e,amb:0x6a5448,hs:0x7c6256,hg:0x140e0a,tint:0x2c1a12},
  {n:"CAMPUS ORIENTE",col:"#9884b4",fog:0x111016,amb:0x585468,hs:0x6a647c,hg:0x100e14,tint:0x201a2c}
];
function districtAt(x,z){
  if(x>16&&x<431&&z>-230&&z<-20)return 5;
  if(Math.hypot(x+845,z-20)<150)return 4;
  if(x>306&&z<-398||x>438&&z<-318)return 6;
  if(x>16&&x<438&&z<-230)return 1;
  if(x>438&&z<0)return 7;
  if(x>380&&z>0&&typeof xD==="function"&&x>xD(z))return 7;
  if(Math.abs(x)<150&&Math.abs(z)<160)return 0;
  return z<0?2:3;
}
const SEGURAS=[]; // rectángulos que se vuelven seguros al levantar una avanzada (js/juego/avanzadas.js)
// el centro del mapa antiguo: el decorado de la calle todavía lo deja más ordenado. No dice nada del peligro
const centroViejo=(x,z)=>x>16&&x<431&&z>-230&&z<-20;
// donde nadie persigue: en el Maipú real, solo la plaza (CONFIG.mundo.plazaSegura). Con el centro antiguo entero, en todo el oriente ninguna criatura atacaba
function inSafe(x,z){const P=MAIPU_REAL_ON&&CONFIG.mundo.plazaSegura;return(P?x>P.x0&&x<P.x1&&z>P.z0&&z<P.z1:centroViejo(x,z))||SEGURAS.some(s=>x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1);}
// id -> [muro, líneas, colores encendidos, prob. encendido, tipo (0 rejilla,1 ranura,2 balcón)]
const WSTY={
  g0:["#323842","#1e222a",["#d8b474","#c8d2d8","#b8864a","#e2cfa0"],0.18,0],
  g1:["#4a3632","#2a1e1c",["#d8b474","#b87048","#c8d0d6"],0.16,0],
  g2:["#262e38","#141a22",["#b4c8d4","#d8c498","#9cb4be"],0.20,1],
  c0:["#4a2826","#281414",["#c88446","#d8b068","#a85842"],0.18,1],
  c1:["#30262a","#181216",["#d4a058","#b87842","#c8b896"],0.16,0],
  s0:["#8c5238","#542e1e",["#d8b474","#c8c4b8","#b8864a"],0.16,0],
  s1:["#3a6676","#203e4a",["#d8b878","#c8d0d4","#a88a58"],0.16,0],
  s2:["#987c42","#5e4a22",["#d8b878","#b8844a","#cfd4d6"],0.14,0],
  s3:["#586c44","#323e24",["#d8b474","#c49250","#c8cec6"],0.14,0],
  s4:["#764858","#462632",["#d8b878","#b8c2c8","#c48852"],0.15,0],
  k0:["#9e7880","#684c54",["#dfd8c8","#d4b06e","#b6c4cc"],0.17,2],
  k1:["#4a7c7c","#284e50",["#dfd8c8","#c8a468","#a6c0c4"],0.17,2],
  k2:["#a89464","#6e5e3a",["#dfd8c8","#c89652","#b6c2c8"],0.15,2],
  k3:["#9c6a58","#643e32",["#dfd8c8","#d4b06e","#b8c4c8"],0.15,2],
  p0:["#3a322c","#201a16",["#b86832","#c89048"],0.06,0],
  p1:["#302c2e","#181618",["#a85a30","#b87a42"],0.05,1],
  h0:["#323846","#1c202a",["#d8b878","#b8c8d0","#c89454","#e0d4bc"],0.18,0],
  h1:["#3c3442","#201c26",["#c89658","#b4c4cc","#d8b878"],0.18,2]
};
const SHOP=[
  {wall:0x222a34,floor:0x12161c,acc:0xc8a05a,acc2:0x8aa4b0},
  {wall:0x36201e,floor:0x1a1010,acc:0xb86246,acc2:0xd4a454},
  {wall:0x3c2e22,floor:0x1e1812,acc:0xc89448,acc2:0x66987e},
  {wall:0x283638,floor:0x141c1e,acc:0x8ca092,acc2:0xc8a86a},
  {wall:0x1a242c,floor:0x0e141a,acc:0x78a8b0,acc2:0xd0d8dc}
];
