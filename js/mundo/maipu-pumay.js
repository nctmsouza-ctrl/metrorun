/* Metrorunners · js/mundo/maipu-pumay.js — el mall chico de 5 de Abril (silueta 117 de la Plaza de Maipú real), hecho a mano.
   Fuentes (dic. 2026): satélite (techos: galería a dos aguas, pasillo norte con lucarna, dientes de sierra), Street View de
   5 de Abril y de Pajaritos (fachadas), el plano de locales de los dos pisos que publica el propio centro comercial
   y sus fotos del interior (atrio con mecánicas, baranda de vidrio, terrazo blanco con cenefas de granito).
   Ejes reales: e = este, n = norte (m). Juego: x = e+25, z = 12-n. Nada de marcas: letreros apagados o en blanco.
   Planta baja: galería poniente (entrada por 5 de Abril), pasillo norte con 3 pares de mecánicas, multitienda al centro,
   farmacias y belleza con frente a la calle, hall sur-oriente con mecánicas, ala de Pajaritos con su pasillo.
   Segundo piso: multitienda, isla de locales, pasarelas alrededor del vacío, centro dental y caja de compensación.
   Script clásico: el orden de carga de index.html importa (usa maipu-locales.js y la arquitectura del juego). */
"use strict";
const PY_W=-132,PY_E=-37,PY_S=34,PY_N=99.5,PY_F1=0.15,PY_F2=5.15,PY_LOSA=4.85,PY_TECHO=10.15,PY_PAR=10.9,PY_ALA=9.6;
const PYC={
  beige:C3(0xd9cdb6),beigeO:C3(0xc4b69c),granito:C3(0xc9bfae),oscuro:C3(0x26282b),alum:C3(0x55595d),zinc:C3(0x8e9296),
  naranjo:C3(0xb8743a),blanco:C3(0xeceae6),vidrio:C3(0xa8c0cc),azul:C3(0x2b62c4),verde:C3(0x2fa35a),amarillo:C3(0xd8b45a),
  rojo:C3(0xc4283a),cafe:C3(0x6a5a4c),hormigon:C3(0xb5b0a6),terrazo:C3(0xe9e7e2),cenefa:C3(0x7d7c79),cielo:C3(0xf2f1ed),techo:C3(0x5d5f60)
};
/* ---- utilidades en coordenadas reales ---- */
const pyX=e=>e+25,pyZ=n=>12-n,pyP3=(e,y,n)=>[e+25,y,12-n];
function pyFr(){setFr(0,0,0,0,"s",0);} // el marco local queda igual al mundo
function pyB(k,e0,n0,e1,n1,h0,h1,col,skip){if(e1-e0<1e-3||n1-n0<1e-3||h1-h0<1e-3)return;alb(k,pyX(e0),h0,pyZ(n1),pyX(e1),h1,pyZ(n0),col,skip);}
function pyCol(e0,n0,e1,n1,h0,h1){if(e1-e0<1e-3||n1-n0<1e-3)return null;return acolW(pyX(e0),h0,pyZ(n1),pyX(e1),h1,pyZ(n0));}
function pyBC(k,e0,n0,e1,n1,h0,h1,col,skip){pyB(k,e0,n0,e1,n1,h0,h1,col,skip);pyCol(e0,n0,e1,n1,h0,h1);}
// cara vertical vista desde afuera: s = lado hacia donde mira ("s","n","e","w"); c = n o e del plano; a0..a1 = tramo
function pyCara(k,s,c,a0,a1,y0,y1,col){
  if(s==="s")lq(k,pyP3(a0,y0,c),pyP3(a1,y0,c),pyP3(a1,y1,c),pyP3(a0,y1,c),col);
  else if(s==="n")lq(k,pyP3(a1,y0,c),pyP3(a0,y0,c),pyP3(a0,y1,c),pyP3(a1,y1,c),col);
  else if(s==="e")lq(k,pyP3(c,y0,a0),pyP3(c,y0,a1),pyP3(c,y1,a1),pyP3(c,y1,a0),col);
  else lq(k,pyP3(c,y0,a1),pyP3(c,y0,a0),pyP3(c,y1,a0),pyP3(c,y1,a1),col);}
// losa horizontal (cara de arriba o de abajo)
function pyPlano(k,e0,n0,e1,n1,y,arriba,col){if(arriba)lq(k,pyP3(e0,y,n0),pyP3(e1,y,n0),pyP3(e1,y,n1),pyP3(e0,y,n1),col);else lq(k,pyP3(e0,y,n1),pyP3(e1,y,n1),pyP3(e1,y,n0),pyP3(e0,y,n0),col);}
// vidrio de lejos con interior simulado (se oculta cuando carga el detalle)
function pyVidrioFalso(s,c,a0,a1,y0,y1,dep,sd){const rw=a1-a0,ch=y1-y0+0.5,V=(a,y)=>[a-a0,y-y0+0.2,rw,ch,dep,sd,0,(a-a0)/rw,(y-y0)/(y1-y0)];
  const d=0.02,cc=s==="s"?c+d:s==="n"?c-d:s==="e"?c-d:c+d;
  if(s==="s")lq("gfake",pyP3(a0,y0,cc),pyP3(a1,y0,cc),pyP3(a1,y1,cc),pyP3(a0,y1,cc),AWHT,[V(a0,y0),V(a1,y0),V(a1,y1),V(a0,y1)]);
  else if(s==="n")lq("gfake",pyP3(a1,y0,cc),pyP3(a0,y0,cc),pyP3(a0,y1,cc),pyP3(a1,y1,cc),AWHT,[V(a0,y0),V(a1,y0),V(a1,y1),V(a0,y1)]);
  else if(s==="e")lq("gfake",pyP3(cc,y0,a0),pyP3(cc,y0,a1),pyP3(cc,y1,a1),pyP3(cc,y1,a0),AWHT,[V(a0,y0),V(a1,y0),V(a1,y1),V(a0,y1)]);
  else lq("gfake",pyP3(cc,y0,a1),pyP3(cc,y0,a0),pyP3(cc,y1,a0),pyP3(cc,y1,a1),AWHT,[V(a0,y0),V(a1,y0),V(a1,y1),V(a0,y1)]);}
// muro con vanos: tramos llenos + colisión (vanos = [[a0,a1,y0,y1],...]); s = lado exterior
function pyMuro(k,s,c,a0,a1,y0,y1,vanos,col,grosor){const g=grosor||0.3,H=(vanos||[]).map(v=>({a0:v[0],a1:v[1],y0:v[2],y1:v[3]}));
  for(const r of rectMinus(a0,a1,y0,y1,H)){
    if(s==="s"||s==="n"){const n0=s==="s"?c:c-g,n1=s==="s"?c+g:c;pyBC(k,r[0],n0,r[1],n1,r[2],r[3],col);}
    else{const e0=s==="w"?c:c-g,e1=s==="w"?c+g:c;pyBC(k,e0,r[0],e1,r[1],r[2],r[3],col);}}}
// carpintería de vitrina: marco de aluminio, montantes, travesaño y zócalo oscuro
function pyVitrina(s,c,a0,a1,y0,y1,puerta){const al=PYC.alum,o=s==="s"?-1:s==="n"?1:s==="e"?1:-1,mk=(b0,b1,h0,h1)=>{
    if(s==="s"||s==="n")pyB("met",b0,Math.min(c,c+o*0.08),b1,Math.max(c,c+o*0.08),h0,h1,al);else pyB("met",Math.min(c,c+o*0.08),b0,Math.max(c,c+o*0.08),b1,h0,h1,al);};
  mk(a0,a1,y1-0.08,y1);mk(a0,a1,y0,y0+0.3);mk(a0,a0+0.08,y0,y1);mk(a1-0.08,a1,y0,y1);mk(a0,a1,y0+2.6,y0+2.68);
  const n=Math.max(1,Math.round((a1-a0)/1.6));for(let i=1;i<n;i++){const a=a0+(a1-a0)*i/n;if(puerta&&a>puerta[0]-0.05&&a<puerta[1]+0.05)continue;mk(a-0.04,a+0.04,y0,y1);}
  if(puerta){mk(puerta[0]-0.06,puerta[0],y0,y0+2.6);mk(puerta[1],puerta[1]+0.06,y0,y0+2.6);}}
/* ---- datos: locales por piso [id, e0,n0,e1,n1, frente, rubro, color] ---- */
const PY_L1=[
  // galería poniente, lado oeste (miran al pasillo de la galería)
  ["45",-132,34,-125.6,46.9,"e","farmacia",0x2fa35a],["42j",-132,46.9,-125.6,52.1,"e","joyeria"],["42d",-132,52.1,-125.6,56.3,"e","cafeteria"],
  ["42p",-132,56.3,-125.6,60,"e","belleza",0xd8a0b0],["42",-132,60,-125.6,64,"e","cambio"],["41",-132,64,-125.6,69.9,"e","joyeria"],["38",-132,69.9,-125.6,80.7,"e","ropa_mujer"],
  // galería, lado este
  ["46",-118.4,34,-114.8,43,"w","calzado"],["47",-118.4,50.3,-112.5,58,"w","salud"],["48",-118.4,58,-112.5,62.5,"w","ropa_mujer"],
  ["49",-118.4,62.5,-112.5,66.4,"w","peluqueria"],["50",-118.4,66.4,-112.5,72,"w","optica"],["37",-118.4,72,-112.5,80.7,"n","relojeria"],
  // pasillo norte, fila norte
  ["18",-132,86,-113.3,99.5,"s","banos"],["20",-113.3,86,-106.5,99.5,"s","libreria"],["22p",-106.5,86,-101.6,99.5,"s","calzado"],
  ["22w",-101.6,86,-96.8,99.5,"s","telefonia",0x6a2a9a],["22",-96.8,86,-92,99.5,"s","lenceria"],["23",-92,86,-75.3,99.5,"s","telefonia",0xc4283a],
  ["24",-75.3,86,-70.3,99.5,"s","peluqueria"],["24b",-70.3,86,-65.3,99.5,"s","deportes"],["25",-65.3,86,-60.3,99.5,"s","belleza",0xc890a8],
  ["26",-60.3,86,-55.3,99.5,"s","telefonia",0x2a8ad8],["27",-55.3,86,-50.1,99.5,"s","joyeria"],["29",-50.1,86,-37,99.5,"s","farmacia",0x2b62c4],
  // pasillo norte, fila sur
  ["35h",-112.5,74.1,-108.9,80.7,"n","jugueteria"],["35",-102.1,74.1,-93.7,80.7,"n","ropa_ninos"],["34",-93.7,74.1,-85.3,80.7,"n","belleza",0xe8a0c0],
  ["33",-85.3,74.1,-77,80.7,"n","telefonia",0xd83a2a],["32",-77,74.1,-67.4,80.7,"n","electronica"],["31",-61.7,71.8,-54.6,80.7,"n","electronica"],
  ["30",-54.6,71.8,-37,80.7,"n","farmacia",0x2fa35a],
  // frente a 5 de Abril
  ["53",-100.8,34,-86.5,45.7,"s","farmacia",0x2b62c4],["55",-86.5,34,-82.1,45.7,"s","belleza",0x8a8a8a],["56",-82.1,34,-70.2,45.7,"s","farmacia",0x2a9aa8],
  // ala de Pajaritos
  ["57",-59.4,34,-51,52,"w","deportes"],["58",-51,42.4,-37,52,"s","comida_rapida"],["60",-54.6,62.6,-37,66.8,"s","cafeteria"],["61",-49.4,66.8,-37,71.8,"e","donas"],
  // multitienda (tres rectángulos)
  ["73a",-112.5,45.7,-67.4,74.1,"s","multi1"],["73b",-114.8,34,-100.8,45.7,"s","multi1"]
];
const PY_L2=[
  ["H2",-118.4,34,-70.2,60,"n","multi2"],
  // isla: fila sur (mira al pasillo sur) y fila norte (mira a la pasarela del vacío)
  ["6",-102.1,64,-96.75,70.75,"s","ropa_mujer"],["7",-96.75,64,-91.4,70.75,"s","calzado"],["8",-91.4,64,-86.05,70.75,"s","belleza",0xd8a0b0],
  ["9",-86.05,64,-80.7,70.75,"s","ropa_hombre"],["10",-80.7,64,-75.35,70.75,"s","jugueteria"],["11",-75.35,64,-70.2,70.75,"s","telefonia",0x2a8a4a],
  ["14",-102.1,70.75,-96.75,77.5,"n","optica"],["15",-96.75,70.75,-91.4,77.5,"n","joyeria"],["16",-91.4,70.75,-86.05,77.5,"n","bebe"],
  ["17",-86.05,70.75,-80.7,77.5,"n","libreria"],["18b",-80.7,70.75,-75.35,77.5,"n","electronica"],["19",-75.35,70.75,-70.2,77.5,"n","peluqueria"],
  ["36",-112.5,64,-108.9,69,"e","belleza",0xb0a0d0],["39",-112.5,69,-108.9,74.1,"e","relojeria"],
  // fila norte del segundo piso
  ["22b",-118.4,88,-112.6,99.5,"s","ropa_mujer"],["24c",-112.6,88,-106.9,99.5,"s","lenceria"],["25b",-106.9,88,-101.2,99.5,"s","calzado"],
  ["26b",-101.2,88,-95.5,99.5,"s","ropa_hombre"],["27b",-95.5,88,-89.8,99.5,"s","optica"],["28",-89.8,88,-84.1,99.5,"s","belleza",0xe8b0a0],
  ["29b",-84.1,88,-78.4,99.5,"s","telefonia",0xe86a1a],["30b",-78.4,88,-72.7,99.5,"s","jugueteria"],["31b",-72.7,88,-67.4,99.5,"s","bebe"],["32b",-67.4,88,-61.7,99.5,"s","ropa_ninos"],
  ["B2",-132,80.7,-118.4,99.5,"e","bodega"],
  // ala de Pajaritos
  ["33",-61.7,85,-37,99.5,"s","caja_comp"],["35b",-61.7,64,-37,80.7,"w","dental"],["E1",-59.4,42.4,-37,52,"n","vacio"],["C",-59.4,34,-51,42.4,"n","bodega"]
];
// pisos del segundo nivel (lo que no está aquí es vacío: galería, hall sur-oriente, atrio, pozos de mecánicas y escalas)
const PY_PISO2=[
  [-118.4,34,-70.2,50],[-118.4,52.6,-70.2,60],[-118.4,50,-100,52.6],[-91,50,-70.2,52.6],[-112.5,60,-61.7,64],[-112.5,64,-105.4,77.5],[-105.4,64,-102.1,74.1],[-102.1,64,-70.2,77.5],
  [-70.2,44.7,-61.7,60],[-70.2,64,-61.7,77.5],[-61.7,44.7,-59.4,52],[-118.4,77.5,-61.7,81.5],
  [-118.4,81.5,-110,85],[-100.5,81.5,-98,85],[-82,81.5,-79.9,85],[-70.5,81.5,-61.7,85],[-118.4,85,-61.7,88],[-118.4,88,-61.7,99.5],
  [-132,80.7,-118.4,99.5],[-61.7,85,-37,99.5],[-61.7,80.7,-48,85],[-48,80.7,-37,81.5],[-39,81.5,-37,85],[-61.7,64,-37,80.7],
  [-61.7,52,-47.5,64],[-47.5,52,-37,57.8],[-47.5,60.6,-37,64],[-59.4,42.4,-37,52],[-59.4,34,-51,42.4]
];
// mecánicas: [e0,n0,e1,n1, eje ("e"/"w"/"n" = hacia dónde sube), nivel de salida, nivel de llegada]
const PY_MEC=[
  [-110,81.7,-100.5,82.95,"e"],[-110,83.55,-100.5,84.8,"e"],          // atrio poniente (par)
  [-79.9,81.7,-70.5,82.95,"w"],[-79.9,83.55,-70.5,84.8,"w"],          // atrio oriente (par)
  [-48,81.7,-39,82.95,"w"],[-48,83.55,-39,84.8,"w"],                  // ala de Pajaritos, norte
  [-47.5,57.9,-38.5,59.15,"w"],[-47.5,59.35,-38.5,60.5,"w"],          // ala de Pajaritos, pasillo
  [-70.1,36,-68.5,44.7,"n"],[-61,36,-59.5,44.7,"n"],                   // hall sur-oriente, a cada lado
  [-100,50,-91,51.25,"e"],[-100,51.35,-91,52.6,"e"]                    // interior de la multitienda
];
// escalas fijas: [e0,n0,e1,n1, sube hacia]
const PY_ESC=[[-105.4,74.1,-102.1,80.7,"s"]];
/* ---- registro (lo llama maipuReal en ?prueba=real) ---- */
let PUMAY=null;
const PY_MODULOS=[[-95,62,"cafe",PY_F2],[-80,62,"juguetes",PY_F2],[-74,86.5,"miel",PY_F2],[-65.5,70,"cafe",PY_F2],[-65.5,56,"cafe",PY_F2],[-122,55,"accesorios",PY_F1],[-122,66,"cafe",PY_F1],[-88,83.3,"accesorios",PY_F1],[-56,58,"ninos",PY_F2]];
function mrPumay(){
  const cx=pyX((PY_W+PY_E)/2),cz=pyZ((PY_S+PY_N)/2),W=PY_E-PY_W,D=PY_N-PY_S;
  const b={cx,cz,W,D,face:"s",kind:"shop",op:[],lv:[],seed:117,gen:pumayDetalle,noDet:false},u=duOf(cx,cz,W/2,D/2,true);u.blds.push(b);PUMAY={b,u};
  AS=ASTAT;ACH="@pumay";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;pyFr();
  pumayFachadas();pumayTechos();
  ACELL=u.id;pumayLejos();ACELL=-1;
  AS=null;ACH="";
  mmAdd(cx,cz,W,D);
  // muebles: una unidad de detalle por sector de ~24×22 m (ambos pisos), así solo se arma lo cercano sin multiplicar las llamadas de dibujo
  const SEC={},unidad=(e0,n0,e1,n1,fn)=>{const k=Math.floor(((e0+e1)/2-PY_W)/24)+":"+Math.floor(((n0+n1)/2-PY_S)/22),S=SEC[k]||(SEC[k]={e0,n0,e1,n1,f:[]});
    S.e0=Math.min(S.e0,e0);S.n0=Math.min(S.n0,n0);S.e1=Math.max(S.e1,e1);S.n1=Math.max(S.n1,n1);S.f.push(fn);};
  for(const [piso,lista] of [[PY_F1,PY_L1],[PY_F2,PY_L2]])for(const [id,e0,n0,e1,n1,front,rubro,color] of lista){
    const h=piso>1?(e0>=-61.7&&n0<85?PY_ALA-0.3:PY_TECHO-0.3)-piso:PY_LOSA-piso,bloq=PY_MEC.filter(m=>m[0]<e1&&m[2]>e0&&m[1]<n1&&m[3]>n0).map(m=>[m[0]-0.6,m[1]-0.6,m[2]+0.6,m[3]+0.6]);
    unidad(e0,n0,e1,n1,()=>mlLocal({e0:e0+0.08,n0:n0+0.08,e1:e1-0.08,n1:n1-0.08,y:piso,h,front,rubro,color,bloq,seed:Math.round(117000+e0*13+n0*7+piso)}));}
  for(const [e,n,t,y] of PY_MODULOS)unidad(e-1,n-0.7,e+1,n+0.7,()=>{PY=y;PF={ou:pyX(e-1.0),ov:pyZ(n+0.7),k:0};mlModulo(t,aRand(Math.round(e*31+n)));});
  for(const k in SEC){const S=SEC[k],ub=duOf(pyX((S.e0+S.e1)/2),pyZ((S.n0+S.n1)/2),(S.e1-S.e0)/2,(S.n1-S.n0)/2,true);
    ub.blds.push({cx:pyX((S.e0+S.e1)/2),cz:pyZ((S.n0+S.n1)/2),W:S.e1-S.e0,D:S.n1-S.n0,face:"s",kind:"shop",op:[],lv:[],seed:117,noDet:false,
      gen:function*(){for(const fn of S.f){pyFr();fn();pyFr();PY=0;yield;}}});}
  const rec={x0:pyX(PY_W),x1:pyX(PY_E),z0:pyZ(PY_N),z1:pyZ(PY_S),y0:-1,y1:PY_PAR,kind:"shop"};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);
  // una caja de botín por local, en el rincón que los muebles le dejan libre
  for(const [piso,lista] of [[PY_F1,PY_L1],[PY_F2,PY_L2]])for(const [id,e0,n0,e1,n1,front,rubro] of lista){
    const tabla=ML_BOTIN[rubro];if(!tabla)continue;const p=mlPuntoCaja({e0,n0,e1,n1,front});
    CONFIG.botin.cajas.push({id:"py-"+id+"-"+(piso>1?2:1),rotulo:pyRotulo(rubro),x:+p[0].toFixed(2),y:piso,z:+p[1].toFixed(2),tabla,da:{}});}
}
const PY_ROT={farmacia:"FARMACIA",joyeria:"JOYERÍA",relojeria:"RELOJERÍA",optica:"ÓPTICA",ropa_mujer:"ROPA DE MUJER",ropa_hombre:"ROPA DE HOMBRE",ropa_ninos:"ROPA INFANTIL",
  bebe:"TIENDA DE BEBÉ",lenceria:"LENCERÍA",calzado:"ZAPATERÍA",deportes:"DEPORTES",telefonia:"TELEFONÍA",electronica:"SERVICIO TÉCNICO",belleza:"PERFUMERÍA",
  peluqueria:"PELUQUERÍA",libreria:"LIBRERÍA",cafeteria:"CAFETERÍA",donas:"DONAS Y CAFÉ",comida_rapida:"COMIDA RÁPIDA",jugueteria:"JUGUETERÍA",cambio:"CASA DE CAMBIO",
  salud:"TOMA DE MUESTRAS",dental:"CENTRO DENTAL",caja_comp:"CAJA DE COMPENSACIÓN",bodega:"BODEGA",multi1:"MULTITIENDA",multi2:"MULTITIENDA · ELECTRO"};
const pyRotulo=r=>PY_ROT[r]||"LOCAL";
// punto de la caja de botín de un local (mismo cálculo que la reserva de mlLocal)
function mlPuntoCaja(L){const m=mlMarco(L),o=PF;PF=m.pf;const p=pmap(m.W-0.5,m.D-1.5);PF=o;return p;}
/* ---- fachadas ---- */
function pumayFachadas(){const C=PYC,S=PY_S;
  // ===== 5 de Abril (sur) =====
  // muro con vanos: vitrinas de planta baja y entradas
  const vanosS=[[-131.4,-125.9,0.15,3.6],[-125.6,-118.4,0.15,4.6],[-118.1,-115.1,0.15,3.6],[-114.5,-101.1,0.15,3.6],[-100.5,-86.8,0.15,3.6],[-86.2,-82.4,0.15,3.6],[-81.8,-70.5,0.15,3.6],[-70.2,-59.4,0.15,9.0],[-82.1,-70.2,8.6,PY_PAR+0.1]];
  pyMuro("conc","s",S,PY_W,-59.4,PY_F1-0.15,PY_PAR,vanosS,C.beige,0.3);pyMuro("conc","s",S,-59.4,-51,PY_F1-0.15,PY_ALA+0.2,[[-59.1,-51.3,0.15,3.6],[-59.1,-51.3,5.2,8.6]],C.blanco,0.3);
  // carpintería de las vitrinas de planta baja (puerta al centro)
  for(const [a0,a1] of [[-131.4,-125.9],[-118.1,-115.1],[-114.5,-101.1],[-100.5,-86.8],[-86.2,-82.4],[-81.8,-70.5],[-59.1,-51.3]]){const m=(a0+a1)/2,pw=Math.min(1.8,(a1-a0)*0.4);pyVitrina("s",S,a0,a1,0.15,3.6,[m-pw/2,m+pw/2]);}
  // machones de granito entre vitrinas
  for(const e of [-131.7,-125.9,-118.4,-115.1,-114.8,-101.1,-100.8,-86.5,-82.1,-70.5])pyBC("marmol",e-0.3,S-0.18,e+0.3,S,0.15,3.6,C.granito);
  // bandeja oscura sobre vitrinas y alero
  pyB("lac",-118.4,S-0.08,-70.2,S,3.6,4.5,C.oscuro);pyBC("conc",-118.4,S-1.0,-70.2,S,4.5,4.8,C.oscuro);pyB("conc",-118.3,S-0.98,-70.3,S-0.02,4.44,4.5,C.techo);
  // bloque de la galería: muro beige liso, tres carteleras desteñidas, alero sobre la entrada
  pyB("stuc",PY_W,S-0.04,-114.8,S,3.6,PY_PAR,C.beige);
  for(const [e0,e1,col] of [[-131.6,-127.4,0x9a7a5a],[-127.1,-122.9,0x6a7a8a],[-122.6,-118.4,0x8a6a6a]]){pyBC("met",e0,S-0.35,e1,S-0.05,5.0,7.7,C.oscuro);pyB("lac",e0+0.12,S-0.37,e1-0.12,S-0.35,5.12,7.58,C3(col));}
  pyBC("conc",-126.0,S-1.4,-118.0,S,4.6,4.9,C.oscuro);
  // cajones inclinados de color sobre la multitienda, la farmacia, belleza y la farmacia del extremo
  const caj=[[-114.8,-110.13,C.azul],[-110.13,-105.47,C.azul],[-105.47,-100.8,C.azul],[-100.8,-96.05,C.verde],[-96.05,-91.3,C.verde],[-91.3,-86.7,C.amarillo],[-86.7,-82.1,C.amarillo],[-82.1,-76.15,C.rojo],[-76.15,-70.2,C.rojo]];
  for(const [e0,e1,col] of caj)pyCajon(e0,e1,col);
  // banda alta: chapa gris sobre la multitienda; estuco beige con paño de chapa y marco naranjo sobre farmacia y belleza
  pyB("zinc",-114.8,S-0.06,-100.8,S,8.0,PY_PAR,C.zinc);
  pyB("stuc",-100.8,S-0.04,-82.1,S,8.0,PY_PAR,C.beige);pyB("zinc",-100.3,S-0.1,-82.6,S-0.04,8.45,10.4,C.zinc);
  for(const [e0,e1,y0,y1] of [[-100.45,-82.45,10.4,10.55],[-100.45,-82.45,8.3,8.45],[-100.45,-100.3,8.3,10.55],[-82.6,-82.45,8.3,10.55]])pyB("lac",e0,S-0.14,e1,S-0.04,y0,y1,C.naranjo);
  // tramo de la farmacia del extremo: remate más bajo (8,6 m) y el muro principal retirado 3 m
  pyB("stuc",-82.1,S-0.04,-70.2,S,8.0,8.6,C.blanco);pyBC("conc",-82.1,S,-70.2,S+3,8.6,8.9,C.blanco);
  pyMuro("stuc","s",S+3,-82.1,-70.2,8.6,PY_PAR,[],C.beige,0.3);
  // hall sur-oriente: pilares blancos de piso a remate y muro cortina con dos puertas
  for(const e of [-70.2,-64.8,-59.4])pyBC("conc",e-0.35,S-0.4,e+0.35,S+0.2,0.15,PY_PAR,C.blanco);
  pyB("conc",-70.2,S-0.2,-59.4,S,9.0,PY_PAR,C.blanco);
  for(const [a0,a1] of [[-69.85,-65.15],[-64.45,-59.75]]){pyVitrina("s",S,a0,a1,0.15,9.0,null);for(let y=2.9;y<8.8;y+=2.0)pyB("met",a0,S-0.08,a1,S,y,y+0.07,C.alum);}
  // ala de Pajaritos (cara sur y bahía de la esquina): estilo de muro cortina
  pyAla("s",S,-59.4,-51,[]);
  pyMuro("conc","e",-51,S,42.4,PY_F1-0.15,PY_ALA+0.2,[[34.3,42.1,0.15,3.6],[34.3,42.1,5.2,8.6]],C.blanco,0.3);pyAla("e",-51,S,42.4,[]);
  pyMuro("conc","s",42.4,-51,PY_E,PY_F1-0.15,PY_ALA+0.2,[[-50.7,-37.4,0.15,3.6],[-50.7,-37.4,5.2,8.6]],C.blanco,0.3);pyAla("s",42.4,-51,PY_E,[]);
  // pilón rojo de la esquina (sin logo) y terraza con el árbol
  pyBC("lac",-38.4,42.4,-37,43.8,0,12.5,C.rojo);pyB("lac",-38.3,42.35,-37.1,42.4,9.2,12.0,C.blanco);
  for(const [e,n] of [[-48,38.5],[-44.5,38.5],[-41,38.5],[-48,36],[-44.5,36]])pumayMesaTerraza(e,n);
  // ===== Pajaritos (oriente) =====
  const vanosE=[[42.7,51.7,0.15,3.6],[52,62.6,0.15,3.8],[62.9,66.5,0.15,3.6],[67.1,71.5,0.15,3.6],[72.1,80.4,0.15,3.6],[80.7,86,0.15,3.8],[86.3,99.2,0.15,3.6],
    [42.7,85,5.2,8.6],[86,99.2,6.0,8.2]];
  pyMuro("conc","e",PY_E,42.4,85,PY_F1-0.15,PY_ALA+0.2,vanosE.filter(v=>v[0]<85),C.blanco,0.3);
  pyMuro("stuc","e",PY_E,85,PY_N,PY_F1-0.15,12.5,vanosE.filter(v=>v[0]>=85),C.cafe,0.3);
  pyAla("e",PY_E,42.4,85,[52,62.6,80.7]);
  for(const n of [42.4,52,62.6,66.8,71.8,80.7,86,99.5])pyBC("conc",PY_E-0.05,n-0.25,PY_E+0.18,n+0.25,0.15,3.6,C.blanco);
  pyB("lac",PY_E,86,PY_E+0.08,99.5,3.6,4.6,C.oscuro);
  for(let n=86.3;n<99;n+=3.2)pyVitrina("e",PY_E,n,Math.min(99.2,n+3.0),6.0,8.2,null);
  pyB("lac",PY_E,90,PY_E+0.1,94,8.7,9.6,C3(0x2f9a5a)); // paño verde del centro dental, en blanco
  // caja de publicidad oscura sobre el techo del bloque de Pajaritos
  pyBC("met",-40.5,87,-37.2,98,12.5,15.6,C.oscuro);for(const n of [88.5,96.5])pyBC("met",-39.5,n-0.15,-38,n+0.15,12.5,12.6,C.alum);
  // ===== norte y poniente: muros de medianera =====
  pyMuro("conc","n",PY_N,PY_W,-61.7,PY_F1-0.15,PY_PAR,[[-128,-126.4,0.15,2.4],[-70,-68,0.15,2.4]],C.hormigon,0.3);
  pyMuro("conc","n",PY_N,-61.7,PY_E,PY_F1-0.15,12.5,[],C.hormigon,0.3);
  pyMuro("conc","w",PY_W,PY_S,PY_N,PY_F1-0.15,PY_PAR,[],C.hormigon,0.3);
  for(const e of [-120,-95,-80])pyB("met",e,PY_N,e+0.15,PY_N+0.15,0.15,PY_PAR,C.alum); // bajadas de agua
}
// cajón inclinado de color con marco oscuro y el arco blanco de la fachada
function pyCajon(e0,e1,col){const S=PY_S,y0=5.0,y1=8.0,b=0.35,t=1.15,k="lac";
  lq(k,pyP3(e0,y0,S-b),pyP3(e1,y0,S-b),pyP3(e1,y1,S-t),pyP3(e0,y1,S-t),col);
  lq(k,pyP3(e0,y1,S-t),pyP3(e1,y1,S-t),pyP3(e1,y1,S),pyP3(e0,y1,S),cmul(col,0.85));
  lq(k,pyP3(e0,y0,S),pyP3(e1,y0,S),pyP3(e1,y0,S-b),pyP3(e0,y0,S-b),PYC.oscuro);
  for(const [e,s] of [[e0,"w"],[e1,"e"]]){const P=[pyP3(e,y0,S),pyP3(e,y0,S-b),pyP3(e,y1,S-t),pyP3(e,y1,S)];if(s==="e")lq(k,P[0],P[3],P[2],P[1],cmul(col,0.8));else lq(k,P[1],P[2],P[3],P[0],cmul(col,0.8));}
  for(const e of [e0+0.02,e1-0.14])lq("met",pyP3(e,y0,S-b-0.03),pyP3(e+0.12,y0,S-b-0.03),pyP3(e+0.12,y1+0.25,S-t-0.06),pyP3(e,y1+0.25,S-t-0.06),PYC.oscuro);
  // arco blanco: media luna baja a lo ancho del cajón
  const W=e1-e0,N=10;for(let i=0;i<N;i++){const u0=i/N,u1=(i+1)/N,f=u=>0.25+0.5*Math.sin(u*Math.PI)*0.6,yy=u=>y0+(y1-y0)*f(u),dd=u=>S-b-(t-b)*f(u)-0.02;
    const a=e0+W*(0.12+0.76*u0),c=e0+W*(0.12+0.76*u1);lq("lac",pyP3(a,yy(u0)-0.06,dd(u0)),pyP3(c,yy(u1)-0.06,dd(u1)),pyP3(c,yy(u1)+0.06,dd(u1)-0.02),pyP3(a,yy(u0)+0.06,dd(u0)-0.02),PYC.blanco);}
  pyCol(e0,S-t,e1,S,y0,y1);}
// estilo del ala de Pajaritos sobre una cara: bandeja oscura, losa blanca, muro cortina con aletas, cornisa y antepecho oscuro
function pyAla(s,c,a0,a1,entradas){const C=PYC,o=s==="s"?-1:s==="w"?-1:1,F=(b0,b1,h0,h1,p0,p1,k,col)=>{const q0=c+o*p0,q1=c+o*p1;
    if(s==="s"||s==="n")pyB(k,b0,Math.min(q0,q1),b1,Math.max(q0,q1),h0,h1,col);else pyB(k,Math.min(q0,q1),b0,Math.max(q0,q1),b1,h0,h1,col);};
  F(a0,a1,3.6,4.6,0,0.08,"lac",C.oscuro);F(a0,a1,4.6,5.2,0,0.25,"conc",C.blanco);F(a0,a1,8.6,8.8,0,0.3,"conc",C.blanco);F(a0,a1,8.8,PY_ALA+0.2,0,0.1,"met",C.oscuro);
  // vidrio azulado reflectante y montantes cada 1,25 m con travesaño al tercio
  F(a0,a1,5.2,8.6,0.02,0.04,"glass",C.vidrio);for(let a=a0;a<=a1+1e-3;a+=1.25)F(Math.min(a,a1-0.06),Math.min(a,a1-0.06)+0.06,5.2,8.6,0,0.1,"met",C.alum);F(a0,a1,6.35,6.42,0,0.1,"met",C.alum);
  for(let a=a0+2.5;a<a1-1;a+=5.0)F(a-0.08,a+0.08,4.9,9.2,0,0.6,"conc",C.blanco);}
function pumayMesaTerraza(e,n){const C=PYC;pyB("met",e-0.05,n-0.05,e+0.05,n+0.05,0.15,0.88,C.oscuro);pyB("lac",e-0.45,n-0.45,e+0.45,n+0.45,0.88,0.92,C.blanco);
  for(const [de,dn] of [[-0.75,0],[0.75,0]]){pyB("plas",e+de-0.22,n+dn-0.22,e+de+0.22,n+dn+0.22,0.58,0.62,C.rojo);pyB("plas",e+de-0.22,n+dn+(de<0?-0.22:0.18),e+de+0.22,n+dn+(de<0?-0.18:0.22),0.62,1.0,C.rojo);}pyCol(e-0.45,n-0.45,e+0.45,n+0.45,0.15,0.92);}
/* ---- techos: galería a dos aguas, lucarna del pasillo norte, dientes de sierra sobre la multitienda, sala de máquinas ---- */
function pumayTechos(){const C=PYC,T=PY_TECHO;
  // losa del techo principal (menos la galería y la lucarna del atrio) con su cara inferior blanca
  const losas=[[-118.4,PY_S,-61.7,77.5],[-118.4,88,-61.7,PY_N],[-132,80.7,-118.4,PY_N]];
  for(const [e0,n0,e1,n1] of losas){pyBC("memb",e0,n0,e1,n1,T-0.3,T,C.techo,8);pyPlano("stuc",e0,n0,e1,n1,T-0.3,false,C.cielo);}
  // antepechos del techo principal
  for(const [e0,n0,e1,n1] of [[PY_W,PY_N-0.3,-61.7,PY_N],[-118.4,PY_S,-61.7,PY_S+0.3],[-61.7,PY_S,-61.4,PY_N]])pyBC("conc",e0,n0,e1,n1,T,PY_PAR,C.hormigon);
  // muro del bloque principal que asoma sobre el ala de Pajaritos (chapa café)
  pyB("zinc",-61.7,42.4,-61.62,85,PY_ALA,PY_PAR,C.cafe);
  // ala de Pajaritos: techo más bajo con antepecho oscuro
  pyBC("memb",-61.7,PY_S,PY_E,85,PY_ALA-0.3,PY_ALA,C.techo,8);pyPlano("stuc",-61.7,PY_S,PY_E,85,PY_ALA-0.3,false,C.cielo);
  for(const [e0,n0,e1,n1] of [[-61.7,PY_S,-51,PY_S+0.25],[-51.25,PY_S,-51,42.4],[-51,42.4,PY_E,42.65],[PY_E-0.25,42.4,PY_E,85]])pyBC("met",e0,n0,e1,n1,PY_ALA,PY_ALA+0.2,C.oscuro);
  // bloque norte de Pajaritos (caja de compensación): más alto, techo a 12,5 m
  pyBC("memb",-61.7,85,PY_E,PY_N,12.2,12.5,C.techo,8);pyPlano("stuc",-61.7,85,PY_E,PY_N,PY_TECHO-0.3,false,C.cielo);
  pyMuro("stuc","s",85,-61.7,PY_E,PY_ALA,12.5,[],C.cafe,0.3);pyMuro("stuc","w",-61.7,85,PY_N,PY_TECHO,12.5,[],C.cafe,0.3);
  // galería poniente: dos aguas (cumbrera sobre el borde oeste del pasillo) con lucarna corrida sobre el pasillo
  const g0=PY_W,g1=-118.4,gr=-125.6,ye=8.0,yr=10.4,gs=PY_S,gn=80.7;
  lq("zinc",pyP3(g0,ye,gs),pyP3(g0,ye,gn),pyP3(gr,yr,gn),pyP3(gr,yr,gs),C.zinc);
  lq("glass",pyP3(gr,yr,gs),pyP3(gr,yr,gn),pyP3(g1,ye,gn),pyP3(g1,ye,gs),C.vidrio);
  for(let n=gs;n<=gn;n+=2.4)lq("met",pyP3(gr,yr+0.02,n),pyP3(gr,yr+0.02,n+0.1),pyP3(g1,ye+0.02,n+0.1),pyP3(g1,ye+0.02,n),C.oscuro);
  for(let n=gs+1.2;n<gn;n+=4.8)aseg("met",pyP3(g1,ye,n),pyP3(gr,yr,n),0.12,C.oscuro); // cerchas a la vista
  // tímpanos de la galería
  for(const [n,s] of [[gs,"s"],[gn,"n"]]){const P=[pyP3(g0,ye,n),pyP3(g1,ye,n),pyP3(gr,yr,n)];if(s==="s")lq("stuc",P[0],P[1],P[2],P[2],C.beige);else lq("stuc",P[1],P[0],P[2],P[2],C.beige);}
  pyMuro("stuc","n",gn+0.3,g0,g1,PY_F1,ye,[[-125.6,-118.4,0.15,ye]],C.beige,0.3);
  pyBC("conc",g1,gs,g1+0.3,gn,4.85,PY_TECHO,C.beige);
  // colisión del techo de la galería: escalones de 0,4 m (se puede caminar encima)
  for(let i=0;i<6;i++){const a=gr-(gr-g0)*(i+1)/6,b=gr-(gr-g0)*i/6,y=yr-(yr-ye)*(i+0.5)/6;pyCol(a,gs,b,gn,y-0.25,y);}
  for(let i=0;i<6;i++){const a=gr+(g1-gr)*i/6,b=gr+(g1-gr)*(i+1)/6,y=yr-(yr-ye)*(i+0.5)/6;pyCol(a,gs,b,gn,y-0.25,y);}
  // lucarna del pasillo norte: dos aguas vidriadas sobre el atrio
  const l0=-118.4,l1=-61.7,ls=77.5,ln=88,lr=82.75,yl=12.2;
  lq("glass",pyP3(l0,T,ls),pyP3(l1,T,ls),pyP3(l1,yl,lr),pyP3(l0,yl,lr),C.vidrio);lq("glass",pyP3(l1,T,ln),pyP3(l0,T,ln),pyP3(l0,yl,lr),pyP3(l1,yl,lr),C.vidrio);
  for(let e=l0;e<=l1;e+=2.7){aseg("met",pyP3(e,T,ls),pyP3(e,yl,lr),0.1,C.blanco);aseg("met",pyP3(e,T,ln),pyP3(e,yl,lr),0.1,C.blanco);}
  aseg("met",pyP3(l0,yl,lr),pyP3(l1,yl,lr),0.16,C.blanco);
  for(const [e,s] of [[l0,"w"],[l1,"e"]]){const P=[pyP3(e,T,ls),pyP3(e,T,ln),pyP3(e,yl,lr)];if(s==="w")lq("stuc",P[1],P[0],P[2],P[2],C.blanco);else lq("stuc",P[0],P[1],P[2],P[2],C.blanco);}
  for(let i=0;i<5;i++){const t0=i/5,t1=(i+1)/5,y=T+(yl-T)*(i+0.5)/5;pyCol(l0,ls+(lr-ls)*t0,l1,ls+(lr-ls)*t1,y-0.3,y);pyCol(l0,ln-(ln-lr)*t1,l1,ln-(ln-lr)*t0,y-0.3,y);}
  // dientes de sierra sobre la multitienda: vidrio mirando al sur (en Chile la luz pareja viene del sur), chapa al norte
  for(let n=37;n+4.6<=72;n+=4.6){const yt=T+1.3;lq("zinc",pyP3(-112,T,n+4.6),pyP3(-72,T,n+4.6),pyP3(-72,yt,n),pyP3(-112,yt,n),C.zinc);
    lq("glass",pyP3(-112,yt,n),pyP3(-72,yt,n),pyP3(-72,T,n),pyP3(-112,T,n),C.vidrio);for(const e of [-112,-72]){const P=[pyP3(e,T,n),pyP3(e,T,n+4.6),pyP3(e,yt,n)];lq("zinc",P[0],P[1],P[2],P[2],C.zinc);}
    pyCol(-112,n,-72,n+2.3,T,T+1.3);pyCol(-112,n+2.3,-72,n+4.6,T,T+0.65);}
  // sala de máquinas blanca y equipos de clima
  pyBC("conc",-63,66,-56.5,75,PY_ALA,14.0,C.blanco);pyB("met",-62.5,74.95,-60.5,75.05,PY_ALA+0.1,PY_ALA+2.2,C.alum);
  for(const [e,n] of [[-115,40],[-115,46],[-115,52],[-115,58],[-108,86],[-102,92],[-66,40],[-66,48],[-128,90],[-124,95]])pumayClima(e,n,e<-61.7?T:PY_ALA);
}
function pumayClima(e,n,y){const C=PYC;pyBC("met",e,n,e+1.8,n+1.1,y,y+1.1,C.zinc);pyB("dark",e+0.2,n+1.1,e+1.6,n+1.12,y+0.2,y+0.95,C.oscuro);acylL("met",pyX(e+0.9),y+1.1,pyZ(n+0.55),0.4,0.03,10,C.oscuro,true);}
/* ---- de lejos: vidrios con interior simulado y fondos oscuros tras las entradas (se ocultan al cargar el detalle) ---- */
function pumayLejos(){const S=PY_S,E=PY_E;let sd=1;
  for(const [a0,a1] of [[-131.4,-125.9],[-118.1,-115.1],[-114.5,-101.1],[-100.5,-86.8],[-86.2,-82.4],[-81.8,-70.5],[-59.1,-51.3]])pyVidrioFalso("s",S+0.1,a0,a1,0.45,3.5,5,sd++);
  pyVidrioFalso("s",S+0.1,-59.1,-51.3,5.3,8.5,6,sd++);pyVidrioFalso("s",42.5,-50.7,-37.4,0.45,3.5,6,sd++);pyVidrioFalso("e",-51.1,34.3,42.1,0.45,3.5,6,sd++);
  for(const [a0,a1] of [[42.7,51.7],[62.9,66.5],[67.1,71.5],[72.1,80.4],[86.3,99.2]])pyVidrioFalso("e",E-0.1,a0,a1,0.45,3.5,5,sd++);
  pyVidrioFalso("e",E-0.1,42.7,85,5.3,8.5,7,sd++);pyVidrioFalso("e",E-0.1,86.3,99.2,6.1,8.1,7,sd++);
  // fondos oscuros de las entradas abiertas (galería, hall sur-oriente, pasillos de Pajaritos)
  const F=C3(0x0d0e10);pyB("dark",-125.6,S+8,-118.4,S+8.1,0.15,4.6,F);pyB("dark",-70.2,S+6,-59.4,S+6.1,0.15,9,F);
  pyB("dark",E-8,52,E-7.9,62.6,0.15,3.8,F);pyB("dark",E-8,80.7,E-7.9,86,0.15,3.8,F);
}
/* ---- detalle (interior): se arma al acercarse, por partes ---- */
function* pumayDetalle(b){
  pyFr();PY=0;
  // pisos: terrazo en pasillos (con cenefas de granito), cerámica en locales; colisión de losa
  pyCol(PY_W,PY_S,PY_E,PY_N,0,PY_F1);
  pyPlano("marmol",PY_W+0.3,PY_S+0.3,PY_E-0.3,PY_N-0.3,PY_F1+0.002,true,PYC.terrazo);
  for(const [id,e0,n0,e1,n1] of PY_L1)pyPlano("shopfl",e0+0.05,n0+0.05,e1-0.05,n1-0.05,PY_F1+0.006,true,C3(0xd8d4cc));
  for(const [e0,n0,e1,n1] of [[-125.3,34.3,-118.7,80.4],[-131.7,81,-37.3,85.7],[-67.1,46,-62,80.4],[-61.7,52.3,-37.3,62.3]])pumayCenefa(e0,n0,e1,n1,PY_F1+0.004);
  yield;pyFr();
  // losa del segundo piso: canto blanco hacia los vacíos, cara inferior de cielo
  for(const [e0,n0,e1,n1] of PY_PISO2){pyBC("conc",e0,n0,e1,n1,PY_LOSA,PY_F2,PYC.blanco,4|8);pyPlano("stuc",e0,n0,e1,n1,PY_LOSA,false,PYC.cielo);
    const enL2=PY_L2.some(l=>e0>=l[1]-0.01&&e1<=l[3]+0.01&&n0>=l[2]-0.01&&n1<=l[4]+0.01);pyPlano(enL2?"shopfl":"marmol",e0,n0,e1,n1,PY_F2+0.003,true,enL2?C3(0xd8d4cc):PYC.terrazo);}
  yield;pyFr();
  // barandas de vidrio en los bordes de los vacíos del segundo piso
  for(const [e0,n0,e1,n1] of [[-110,81.5,-100.5,81.5],[-98,81.5,-82,81.5],[-79.9,81.5,-70.5,81.5],[-110,85,-100.5,85],[-98,85,-82,85],[-79.9,85,-70.5,85],
    [-48,81.5,-39,81.5],[-48,85,-39,85],[-47.5,57.8,-38.5,57.8],[-47.5,60.6,-38.5,60.6],[-70.2,44.7,-59.4,44.7],[-100,50,-91,50],[-100,52.6,-91,52.6],[-105.4,77.5,-102.1,77.5]])pumayBaranda(e0,n0,e1,n1);
  for(const [e,n0,n1] of [[-98,81.5,85],[-82,81.5,85]])pumayBaranda(e,n0,e,n1);
  yield;pyFr();
  // muros interiores de los locales (tabiques de 15 cm) y frentes: vitrina, cortina metálica o local abierto
  for(const [piso,lista] of [[PY_F1,PY_L1],[PY_F2,PY_L2]]){for(const L of lista){pumayTabiques(L,piso);}yield;pyFr();}
  pumayMultiMuros();
  // mecánicas y escalas
  for(const m of PY_MEC)pumayMecanica(m);yield;pyFr();
  for(const s of PY_ESC)pumayEscala(s);
  // ascensores: puertas de acero cerradas en ambos pisos
  for(const y of [PY_F1,PY_F2]){pyBC("met",-108.9,74.1,-105.4,77.4,y,y+(y>1?4.1:4.6),PYC.zinc);pyB("cromo",-108.2,77.4,-106.1,77.45,y,y+2.2,C3(0xb8bcbf));}
  pyBC("met",-55,64.4,-52.9,66,PY_F1,PY_LOSA,PYC.zinc);
  yield;pyFr();
  // decoración del atrio: muro negro con jardineras colgantes, lámparas de mimbre, plantas en maceteros y bancas
  pumayAtrio();yield;pyFr();
  // luces de emergencia tenues (la ciudad está sin corriente)
  for(const [e,n,y] of [[-122,45,4],[-122,70,4],[-100,83,9],[-85,83,9],[-70,83,9],[-50,57,3.6],[-65,40,8],[-64,70,4],[-95,55,4],[-85,66,9],[-55,90,4]])alit(0xffd6a0,pyX(e),y,pyZ(n),0.35);
  PY=0;
}
// muros propios de la multitienda (los demás los ponen los locales vecinos) y cielos de la galería
function pumayMultiMuros(){const col=C3(0xe6e3dd),t=0.075,neg=PYC.oscuro;
  // piso 1: costado al pasillo norte-sur con la entrada oriente, remate hacia el hall y bajo la escala
  pyMuro("stuc","e",-67.4+t,45.7,74.1,PY_F1,PY_LOSA,[[55,64,PY_F1,3.6]],col,0.15);pyB("lac",-67.3,55,-67.2,64,3.2,PY_LOSA,neg);
  pyBC("stuc",-70.2,45.7-t,-67.4,45.7+t,PY_F1,PY_LOSA,col);pyBC("stuc",-105.4,74.1-t,-102.1,74.1+t,PY_F1,PY_LOSA,col);
  // piso 2: costado oriente sobre el hall y el pasillo, con entrada amplia
  pyMuro("stuc","e",-70.2+t,34,60,PY_F2,PY_TECHO-0.3,[[46,58,PY_F2,PY_F2+3.4]],col,0.15);pyB("lac",-70.1,46,-70.0,58,PY_F2+3.0,PY_F2+4.0,neg);
  // cielos de los locales de la galería que no tienen segundo piso encima
  for(const [e0,n0,e1,n1] of [[-132,34,-125.6,80.7],[-118.4,60,-112.5,80.7]]){pyBC("conc",e0,n0,e1,n1,PY_LOSA,PY_F2,PYC.blanco,8);pyPlano("stuc",e0,n0,e1,n1,PY_LOSA,false,PYC.cielo);}}
function pumayCenefa(e0,n0,e1,n1,y){const c=PYC.cenefa,w=0.3;pyPlano("marmol",e0,n0,e1,n0+w,y,true,c);pyPlano("marmol",e0,n1-w,e1,n1,y,true,c);pyPlano("marmol",e0,n0,e0+w,n1,y,true,c);pyPlano("marmol",e1-w,n0,e1,n1,y,true,c);}
// baranda de vidrio: canto blanco, paños de vidrio, pasamanos de acero
function pumayBaranda(e0,n0,e1,n1){const y=PY_F2,h=1.05,g=0.03;if(Math.abs(n1-n0)<1e-3){pyB("glass",e0,n0-g,e1,n0+g,y,y+h,PYC.vidrio);pyB("cromo",e0,n0-0.04,e1,n0+0.04,y+h,y+h+0.05,C3(0xc0c4c8));pyB("conc",e0,n0-0.06,e1,n0+0.06,PY_LOSA-0.2,PY_LOSA,PYC.blanco);
    for(let e=e0;e<=e1;e+=1.5)pyB("cromo",e,n0-0.03,e+0.04,n0+0.03,y,y+h,C3(0xc0c4c8));pyCol(e0,n0-0.05,e1,n0+0.05,y,y+h+0.05);}
  else{pyB("glass",e0-g,n0,e0+g,n1,y,y+h,PYC.vidrio);pyB("cromo",e0-0.04,n0,e0+0.04,n1,y+h,y+h+0.05,C3(0xc0c4c8));pyCol(e0-0.05,n0,e0+0.05,n1,y,y+h+0.05);}}
// tabiques y frente de un local; los frentes a la calle ya están en la fachada (allí solo se pone el vidrio real)
function pumayTabiques(L,piso){const [id,e0,n0,e1,n1,front,rubro]=L;if(rubro.startsWith("multi"))return;const alto=piso>1?(e0>=-61.7&&n0<85?PY_ALA-0.3:PY_TECHO-0.3)-piso:PY_LOSA-piso,y1=piso+alto,t=0.075,col=C3(0xe6e3dd);
  const calle={s:n0<=PY_S+0.01,n:n1>=PY_N-0.01,e:e1>=PY_E-0.01,w:e0<=PY_W+0.01};
  const lados={s:[e0,e1,n0],n:[e0,e1,n1],e:[n0,n1,e1],w:[n0,n1,e0]};
  for(const s of "snew"){if(calle[s])continue;const [a0,a1,c]=lados[s];
    if(s===front){pumayFrente(s,c,a0,a1,piso,y1,rubro,id);continue;}
    if(s==="s"||s==="n")pyBC("stuc",a0,c-t,a1,c+t,piso,y1,col);else pyBC("stuc",c-t,a0,c+t,a1,piso,y1,col);}
  // vidrio real en las vitrinas a la calle
  if(piso>1)return;
  if(calle.s)pyB("glass",e0+0.3,PY_S+0.09,e1-0.3,PY_S+0.11,0.45,3.5,PYC.vidrio);
  if(calle.e)pyB("glass",PY_E-0.11,n0+0.3,PY_E-0.09,n1-0.3,0.45,3.5,PYC.vidrio);}
// frente hacia el pasillo: machones de granito, bandeja negra y vitrina con puerta, cortina a medio cerrar o cortina cerrada
function pumayFrente(s,c,a0,a1,piso,y1,rubro,id){const R=aRand(id.length*977+Math.round(a0*7)),H=Math.min(y1-piso,4.2),yv=piso+3.2,neg=PYC.oscuro,gr=PYC.granito,o=s==="s"||s==="w"?-1:1;
  const B=(b0,b1,h0,h1,p0,p1,k,col,co)=>{const q0=c+o*p0,q1=c+o*p1;if(s==="s"||s==="n"){pyB(k,b0,Math.min(q0,q1),b1,Math.max(q0,q1),h0,h1,col);if(co)pyCol(b0,Math.min(q0,q1),b1,Math.max(q0,q1),h0,h1);}
    else{pyB(k,Math.min(q0,q1),b0,Math.max(q0,q1),b1,h0,h1,col);if(co)pyCol(Math.min(q0,q1),b0,Math.max(q0,q1),b1,h0,h1);}};
  B(a0,a0+0.45,piso,y1,-0.08,0.12,"marmol",gr,true);B(a1-0.45,a1,piso,y1,-0.08,0.12,"marmol",gr,true);B(a0,a1,yv,y1,0,0.1,"lac",neg,true);
  const L=a1-a0-0.9,b0=a0+0.45,b1=a1-0.45,est=rubro.startsWith("multi")||rubro==="vacio"||rubro==="banos"?0:R();
  if(est<0.6){const pw=Math.min(1.8,L*0.45),pc=b0+L*(0.3+R()*0.4),p0=Math.max(b0,pc-pw/2),p1=Math.min(b1,pc+pw/2);
    if(est>0){B(b0,p0,piso,yv,0.02,0.04,"glass",PYC.vidrio,true);B(p1,b1,piso,yv,0.02,0.04,"glass",PYC.vidrio,true);B(b0,b1,piso,piso+0.25,0,0.08,"met",neg,false);
      for(const a of [p0,p1])B(a-0.04,a+0.04,piso,yv,0,0.08,"met",PYC.alum,false);B(b0,b1,piso+2.6,piso+2.66,0,0.08,"met",PYC.alum,false);}}
  else if(est<0.85){const yc=piso+1.3+R()*1.2;B(b0,b1,yc,yv,0.02,0.1,"zinc",PYC.zinc,true);B(b0,b1,yc-0.05,yc,0,0.12,"met",PYC.alum,false);}
  else{B(b0,b1,piso,yv,0.02,0.1,"zinc",PYC.zinc,true);if(R()<0.6)for(let i=0;i<4;i++){const a=b0+R()*(L-1.2),h=piso+0.3+R()*1.5;B(a,a+0.6+R()*0.8,h,h+0.4+R()*0.8,-0.005,0.0,"lac",C3(mlPick(R,[0xd83a6a,0x3a8ae8,0xf0c020,0x4ab84a,0x8a4ae8])),false);}}}
// mecánica: peldaños de 0,25 m (colisión escalonada), faldón negro, baranda de vidrio y pasamanos
function pumayMecanica(m){const [e0,n0,e1,n1,dir]=m,h=PY_F2-PY_F1,N=20,C=PYC;
  const larg=dir==="n"?n1-n0:e1-e0,paso=larg/N;
  for(let i=0;i<N;i++){const y=PY_F1+h*(i+1)/N;
    if(dir==="e"){const a=e0+paso*i;pyBC("met",a,n0+0.12,a+paso,n1-0.12,y-0.25,y,C3(0x6a6c6e),8);}
    else if(dir==="w"){const a=e1-paso*(i+1);pyBC("met",a,n0+0.12,a+paso,n1-0.12,y-0.25,y,C3(0x6a6c6e),8);}
    else{const a=n0+paso*i;pyBC("met",e0+0.12,a,e1-0.12,a+paso,y-0.25,y,C3(0x6a6c6e),8);}}
  // costados: faldón negro inclinado, vidrio y pasamanos
  const lado=(q)=>{const P=dir==="n"?(t,y)=>pyP3(q,y,n0+(n1-n0)*t):dir==="e"?(t,y)=>pyP3(e0+(e1-e0)*t,y,q):(t,y)=>pyP3(e1-(e1-e0)*t,y,q);
    lq("lac",P(0,PY_F1),P(1,PY_F2),P(1,PY_F2+0.35),P(0,PY_F1+0.35),C.oscuro);lq("glass",P(0,PY_F1+0.35),P(1,PY_F2+0.35),P(1,PY_F2+1.0),P(0,PY_F1+1.0),C.vidrio);
    aseg("met",P(-0.03,PY_F1+1.0),P(1.03,PY_F2+1.0),0.07,C3(0x111111));};
  if(dir==="n"){lado(e0+0.06);lado(e1-0.06);}else{lado(n0+0.06);lado(n1-0.06);}
  // vientre inclinado bajo la mecánica
  if(dir==="n")lq("lac",pyP3(e0,PY_F1,n0),pyP3(e1,PY_F1,n0),pyP3(e1,PY_F2-0.3,n1),pyP3(e0,PY_F2-0.3,n1),C.blanco);}
// escala fija de hormigón con pasamanos
function pumayEscala(s){const [e0,n0,e1,n1,dir]=s,h=PY_F2-PY_F1,N=25,C=PYC;
  for(let i=0;i<N;i++){const y=PY_F1+h*(i+1)/N;if(dir==="s"){const a=n1-(n1-n0)*(i+1)/N;pyBC("conc",e0+0.1,a,e1-0.1,a+(n1-n0)/N,y-0.2,y,C.terrazo,8);}
    else{const a=n0+(n1-n0)*i/N;pyBC("conc",e0+0.1,a,e1-0.1,a+(n1-n0)/N,y-0.2,y,C.terrazo,8);}}
  for(const e of [e0+0.05,e1-0.05])aseg("met",dir==="s"?pyP3(e,PY_F1+0.9,n1):pyP3(e,PY_F1+0.9,n0),dir==="s"?pyP3(e,PY_F2+0.9,n0):pyP3(e,PY_F2+0.9,n1),0.05,C3(0x222222));}
// atrio: muro negro con jardineras de madera, lámparas de mimbre colgando de una reja negra, plantas y bancas
function pumayAtrio(){const C=PYC,neg=C3(0x1a1b1d),mad=C3(0x9a7448),mim=C3(0xc08a4a),ve=C3(0x4a7a3a),R=aRand(4117);
  pyB("lac",-100.3,85.9,-98.2,86,PY_F1,PY_TECHO-0.3,neg);
  for(let y=1.6;y<9;y+=1.25)for(const e of [-100.2,-99.2]){pyB("wood",e,85.5,e+0.9,85.9,y,y+0.28,mad);for(let i=0;i<3;i++){const x=e+0.1+i*0.28;pyB("plas",x,85.45,x+0.12,85.5,y-0.4-R()*0.5,y+0.3,ve);}}
  for(const [e0,e1] of [[-98,-82]]){for(let e=e0;e<=e1;e+=2)aseg("met",pyP3(e,PY_TECHO+0.5,81.6),pyP3(e,PY_TECHO+0.5,84.9),0.06,neg);aseg("met",pyP3(e0,PY_TECHO+0.5,81.6),pyP3(e1,PY_TECHO+0.5,81.6),0.06,neg);aseg("met",pyP3(e0,PY_TECHO+0.5,84.9),pyP3(e1,PY_TECHO+0.5,84.9),0.06,neg);
    for(let i=0;i<14;i++){const e=e0+0.8+R()*(e1-e0-1.6),n=81.9+R()*2.8,y=6.4+R()*2.4;aseg("met",pyP3(e,y+0.4,n),pyP3(e,PY_TECHO+0.5,n),0.012,neg);
      acylL("wood",pyX(e),y,pyZ(n),0.32,0.42,10,mim,true);acylL("wood",pyX(e),y-0.06,pyZ(n),0.22,0.06,10,mim,false);}}
  // plantas en maceteros y bancas de madera en el pasillo norte y la galería
  for(const [e,n,y] of [[-114,83.3,PY_F1],[-66,83.3,PY_F1],[-122,40,PY_F1],[-122,76,PY_F1],[-106,86.5,PY_F2],[-84,86.5,PY_F2],[-108,78.2,PY_F2]]){
    pyBC("conc",e-0.35,n-0.35,e+0.35,n+0.35,y,y+0.55,C3(0x4a4c4e));for(let i=0;i<6;i++){const a=i/6*6.283;aseg("plas",pyP3(e,y+0.5,n),pyP3(e+Math.cos(a)*0.55,y+1.2+R()*0.4,n+Math.sin(a)*0.55),0.18,ve);}}
  for(const [e,n] of [[-122.4,48],[-122.4,61],[-84,83.3],[-58,83.3]]){pyBC("wood",e-0.9,n-0.25,e+0.9,n+0.25,PY_F1+0.4,PY_F1+0.47,mad);for(const d of [-0.7,0.6])pyB("conc",e+d,n-0.22,e+d+0.1,n+0.22,PY_F1,PY_F1+0.4,C3(0x3a3c3e));}
  // basureros con techo y señal colgante (sin texto)
  for(const [e,n] of [[-118,82.4],[-62.5,58],[-125,44]]){pyBC("met",e,n,e+0.5,n+0.5,PY_F1,PY_F1+1.0,C3(0x5a5c5e));pyB("met",e-0.03,n-0.03,e+0.53,n+0.53,PY_F1+1.0,PY_F1+1.05,C3(0x2a2c2e));}}
