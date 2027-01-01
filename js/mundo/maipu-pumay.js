/* Metrorunners · js/mundo/maipu-pumay.js — el mall chico de 5 de Abril (silueta 117 de la Plaza de Maipú real), hecho a mano.
   Fuentes (dic. 2026): satélite (techos: galería a dos aguas, pasillo norte con lucarna, dientes de sierra), Street View de
   5 de Abril y de Pajaritos (fachadas), el plano de locales de los dos pisos que publica el propio centro comercial
   y sus fotos del interior (muro negro con jardineras, claraboyas, lámparas de mimbre, baranda de vidrio con zócalo de granito).
   Ejes reales: e = este, n = norte (m). Juego: x = e+25, z = 12-n. Nada de marcas: letreros apagados o en blanco.
   Planta baja: galería poniente (entrada por 5 de Abril), pasillo norte con 3 pares de mecánicas, multitienda al centro,
   farmacias y belleza con frente a la calle, hall sur-oriente con mecánicas, ala de Pajaritos con su pasillo.
   Segundo piso: multitienda, isla de locales, pasarelas alrededor del vacío, centro dental y caja de compensación.
   Script clásico: el orden de carga de index.html importa (usa maipu-locales.js y la arquitectura del juego). */
"use strict";
const PY_W=-132,PY_E=-37,PY_S=34,PY_N=99.5,PY_F1=0.15,PY_F2=5.15,PY_LOSA=4.85,PY_TECHO=10.15,PY_PAR=10.9,PY_FRO=13.1,PY_ALA=9.6;
const PYC={
  beige:C3(0xd9cdb6),beigeO:C3(0xc4b69c),granito:C3(0xc9bfae),oscuro:C3(0x26282b),alum:C3(0x55595d),zinc:C3(0x8e9296),
  crema:C3(0xd8cfbc),naranjo:C3(0xb8743a),blanco:C3(0xeceae6),vidrio:C3(0xa8c0cc),azul:C3(0x2b62c4),verde:C3(0x2fa35a),amarillo:C3(0xd8b45a),
  rojo:C3(0xc4283a),cafe:C3(0x6a5a4c),hormigon:C3(0xb5b0a6),terrazo:C3(0xe9e7e2),cenefa:C3(0x7d7c79),cielo:C3(0xf2f1ed),techo:C3(0x5d5f60)
};
/* ---- texturas propias, según las fotos: terrazo blanco de grano fino, granito gris moteado, baldosa crema de 40 cm, chapa y cortina de tablillas ---- */
(function(){const R=aRand(1177),C=(al,i,v,r,g,b)=>{al[i*4]=r*v;al[i*4+1]=g*v;al[i*4+2]=b*v;};
  ATS.pyter=1.2;ATX.pyter=mkTS(256,0.6,(S,al,hh,ro)=>{const n=tnoise(S,64,2,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),j=x<1||y<1,v=j?0.82:(n[i]>0.7?0.86:0.95)+(w-0.5)*0.07;C(al,i,v,240,239,234);hh[i]=j?0.3:0.5;ro[i]=0.2+w*0.06;}});
  ATS.pygra=0.8;ATX.pygra=mkTS(256,0.6,(S,al,hh,ro)=>{const n=tnoise(S,48,2,R),m=tnoise(S,96,1,R),f=tnoise(S,128,1,aRand(1178));for(let i=0;i<S*S;i++){const w=R(),v=f[i]>0.66?0.5:m[i]>0.64?1.04:0.76+0.12*n[i];C(al,i,v+(w-0.5)*0.2,214,210,204);hh[i]=0.5;ro[i]=0.28+w*0.08;}});
  ATS.pybal=1.6;ATX.pybal=mkTS(256,2,(S,al,hh,ro)=>{const n=tnoise(S,10,3,R),T=[];for(let k=0;k<16;k++)T.push(R());for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,j=(x&63)<1||(y&63)<1,w=R(),v=j?0.66:0.92+T[(y>>6)*4+(x>>6)]*0.05+(n[i]-0.5)*0.05+(w-0.5)*0.02;C(al,i,v,238,232,220);hh[i]=j?0.2:0.6;ro[i]=j?0.8:0.26;}});
  // tablillas horizontales: "pytab" (revestimiento gris de la fachada, 20 cm) y "pycor" (cortina metálica enrollable, 8 cm)
  const tab=n=>(S,al,hh,ro)=>{const P=S/n,m=tnoise(S,6,3,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,q=(y%P)/P,v=(q<0.1?0.5:0.86+0.12*Math.sin(q*Math.PI))+(m[i]-0.5)*0.12;C(al,i,v,232,232,232);hh[i]=q<0.1?0:0.4+0.6*Math.sin(q*Math.PI);ro[i]=0.5;}};
  ATS.pytab=1.6;ATX.pytab=mkTS(256,3,tab(8));ATS.pycor=0.64;ATX.pycor=mkTS(256,4,tab(8));
  Object.assign(ANS,{pyter:0.1,pygra:0.1,pybal:0.3,pytab:0.6,pycor:0.8});
})();
/* ---- utilidades en coordenadas reales ---- */
const pyX=e=>e+25,pyZ=n=>12-n,pyP3=(e,y,n)=>[e+25,y,12-n];
function pyFr(){setFr(0,0,0,0,"s",0);PF={ou:0,ov:0,k:0};PY=0;} // el marco local queda igual al mundo, también el de muebles (si no, hereda el del último local dibujado)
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
/* ---- datos: locales por piso [id, e0,n0,e1,n1, frente, rubro, color] ---- */
const PY_L1=[
  // galería poniente, lado oeste (miran al pasillo de la galería)
  ["45",-132,34,-125.6,46.9,"e","farmacia",0x2fa35a],["42j",-132,46.9,-125.6,52.1,"e","joyeria"],["42d",-132,52.1,-125.6,56.3,"e","cafeteria"],
  ["42p",-132,56.3,-125.6,60,"e","belleza",0xd8a0b0],["42",-132,60,-125.6,64,"e","cambio"],["41",-132,64,-125.6,69.9,"e","joyeria"],["38",-132,69.9,-125.6,80.7,"e","ropa_mujer"],
  // galería, lado este
  ["46",-118.4,34,-114.8,43,"w","calzado",0xc83028],["47",-118.4,50.3,-112.5,58,"w","salud"],["48",-118.4,58,-112.5,62.5,"w","ropa_mujer"],
  ["49",-118.4,62.5,-112.5,66.4,"w","peluqueria"],["50",-118.4,66.4,-112.5,72,"w","optica"],["37",-118.4,72,-112.5,80.7,"n","relojeria"],
  // pasillo norte, fila norte
  ["18",-132,86,-113.3,99.5,"s","banos"],["20",-113.3,86,-106.5,99.5,"s","libreria"],["22p",-106.5,86,-101.6,99.5,"s","calzado"],
  ["22w",-101.6,86,-96.8,99.5,"s","telefonia",0x6a2a9a],["22",-96.8,86,-92,99.5,"s","lenceria",0x2a6ad0],["23",-92,86,-75.3,99.5,"s","telefonia",0xc4283a],
  ["24",-75.3,86,-70.3,99.5,"s","peluqueria"],["24b",-70.3,86,-65.3,99.5,"s","deportes"],["25",-65.3,86,-60.3,99.5,"s","belleza",0xc890a8],
  ["26",-60.3,86,-55.3,99.5,"s","telefonia",0x2a8ad8],["27",-55.3,86,-50.1,99.5,"s","joyeria"],["29",-50.1,86,-37,99.5,"s","farmacia",0x2b62c4],
  // pasillo norte, fila sur
  ["35h",-112.5,74.1,-108.9,80.7,"n","jugueteria"],["35",-102.1,74.1,-93.7,80.7,"n","ropa_ninos"],["34",-93.7,74.1,-85.3,80.7,"n","belleza",0xe8a0c0],
  ["33",-85.3,74.1,-77,80.7,"n","telefonia",0xd83a2a],["32",-77,74.1,-67.4,80.7,"n","electronica"],["31",-61.7,71.8,-54.6,80.7,"n","electronica"],
  ["30",-54.6,71.8,-37,80.7,"n","farmacia",0x2fa35a],
  // frente a 5 de Abril
  ["53",-100.8,34,-86.5,45.7,"s","farmacia",0x2b62c4],["55",-86.5,34,-82.1,45.7,"s","belleza",0x8a8a8a],["56",-82.1,34,-70.2,45.7,"s","farmacia",0x2a9aa8],
  // ala de Pajaritos
  ["57",-59.4,34,-51,52,"w","deportes"],["58",-51,42.4,-37,52,"s","comida_rapida"],["60",-54.6,62.6,-37,66.8,"s","cafeteria",0x9ab83a],["61",-49.4,66.8,-37,71.8,"e","donas"],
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
  [-70.2,44.7,-61.7,60],[-70.2,64,-61.7,69],[-70.2,69,-67.6,76.3],[-64.2,69,-61.7,76.3],[-70.2,76.3,-61.7,77.5],[-61.7,44.7,-59.4,52],[-118.4,77.5,-61.7,81.5],
  [-118.4,81.5,-110,85],[-100.5,81.5,-98,85],[-70.5,81.5,-61.7,85],[-118.4,85,-61.7,88],[-118.4,88,-61.7,99.5],
  [-132,80.7,-118.4,99.5],[-61.7,85,-37,99.5],[-61.7,80.7,-48,85],[-48,80.7,-37,81.5],[-39,81.5,-37,85],[-61.7,64,-37,80.7],
  [-61.7,52,-37,64],[-59.4,42.4,-37,52],[-59.4,34,-51,42.4]
];
// mecánicas: [e0,n0,e1,n1, eje ("e"/"w"/"n" = hacia dónde sube), nivel de salida, nivel de llegada]
const PY_MEC=[ // el plano del centro comercial muestra una sola por tramo, al centro del pasillo
  [-110,82.4,-100.5,83.8,"e"],[-79.9,82.4,-70.5,83.8,"e"],            // pasillo norte: poniente y oriente
  [-48,82.4,-39,83.8,"w"],                                            // ala de Pajaritos, norte
  [-70.1,36,-68.5,44.7,"n"],[-61,36,-59.5,44.7,"n"],                   // hall sur-oriente, a cada lado
  [-100,50,-91,51.25,"e"],[-100,51.35,-91,52.6,"e"]                    // interior de la multitienda
];
// puertas a la calle: espacio sin muebles detrás de cada una [e0,n0,e1,n1]
const PY_ASC=[-55.1,64.3,-52.8,66.8]; // ascensor del ala, dentro del local 60: ahí no van muebles
const PY_PTA=[[-97.1,34,-94.8,38],[-90,34,-88,38],[-77.6,34,-75,38],[-41,75.2,-37,77.4],[-41,87.7,-37,89.7],[-41,92.4,-37,94.4],[-41,96.8,-37,98.6],
  [-129.9,34,-127.5,38],[-117.6,34,-115.4,37],[-57.6,34,-55.4,38],[-46,42.4,-43.6,45],[-41,48.2,-37,50.6],[-40,63.6,-37,65.9],[-41,68.1,-37,70.5]];
// escalas fijas: [e0,n0,e1,n1, sube hacia]
const PY_ESC=[[-105.4,74.1,-102.1,80.7,"s"]];
/* ---- registro (lo llama maipuReal) ---- */
const pyDentro=(e0,n0,e1,n1)=>({e0:e0+(e0<=PY_W+0.01?0.31:0.08),n0:n0+(n0<=PY_S+0.01?0.31:0.08),e1:e1-(e1>=PY_E-0.01?0.31:0.08),n1:n1-(n1>=PY_N-0.01?0.31:0.08)});
let PUMAY=null;
const PY_MODULOS=[[-68.2,79.2,"miel",PY_F2],[-65.8,86.9,"juguetes",PY_F2],[-64.6,79.6,"ninos",PY_F2],[-77,62,"accesorios",PY_F2],[-65,59.7,"cafe",PY_F2],[-65,50.8,"cafe",PY_F2],
  [-122,78,"accesorios",PY_F1],[-120,38,"miel",PY_F1],[-122,47,"accesorios",PY_F1],[-122,59.5,"cafe",PY_F1],[-88.5,83.1,"accesorios",PY_F1],[-117.5,83.1,"accesorios",PY_F1],[-55.6,83.1,"juguetes",PY_F1]];
function mrPumay(){
  const cx=pyX((PY_W+PY_E)/2),cz=pyZ((PY_S+PY_N)/2),W=PY_E-PY_W,D=PY_N-PY_S;
  const b={cx,cz,W,D,face:"s",kind:"shop",op:[],lv:[],seed:117,gen:pumayDetalle,noDet:false},u=duOf(cx,cz,W/2,D/2,true);u.blds.push(b);PUMAY={b,u};
  AS=ASTAT;ACH="@pumay";ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;pyFr();
  pumayFachadas();pumayTechos();
  ACELL=u.id;pumayLejos();ACELL=-1;
  AS=null;ACH="";
  mmAdd(cx,cz,W,D);
  // muebles: una unidad de detalle por sector de ~24×22 m (ambos pisos), así solo se arma lo cercano sin multiplicar las llamadas de dibujo
  const SEC={},unidad=(e0,n0,e1,n1,fn,y)=>{const k=Math.floor(((e0+e1)/2-PY_W)/24)+":"+Math.floor(((n0+n1)/2-PY_S)/22),S=SEC[k]||(SEC[k]={e0,n0,e1,n1,f:[]});
    S.e0=Math.min(S.e0,e0);S.n0=Math.min(S.n0,n0);S.e1=Math.max(S.e1,e1);S.n1=Math.max(S.n1,n1);S.f.push(fn);fn.p=y>=PY_F2-0.1?1:0;};
  for(const [piso,lista] of [[PY_F1,PY_L1],[PY_F2,PY_L2]])for(const [id,e0,n0,e1,n1,front,rubro,color] of lista){
    const h=piso>1?(e0>=-61.7&&n0<85?PY_ALA-0.3:PY_TECHO-0.3)-piso:PY_LOSA-piso,bloq=PY_MEC.filter(m=>m[0]<e1&&m[2]>e0&&m[1]<n1&&m[3]>n0).map(m=>[m[0]-0.6,m[1]-0.6,m[2]+0.6,m[3]+0.6]).concat(piso>1?[]:[PY_ASC,...PY_PTA].filter(m=>m[0]<e1&&m[2]>e0&&m[1]<n1&&m[3]>n0));
    unidad(e0,n0,e1,n1,()=>mlLocal({...pyDentro(e0,n0,e1,n1),y:piso,h,front,rubro,color,bloq,seed:Math.round(117000+e0*13+n0*7+piso)}),piso);}
  for(const [e,n,t,y] of PY_MODULOS)unidad(e-1,n-0.7,e+1,n+0.7,()=>{PY=y;PF={ou:pyX(e-1.0),ov:pyZ(n+0.7),k:0};mlModulo(t,aRand(Math.round(e*31+n)));},y);
  for(const k in SEC){const S=SEC[k],ub=duOf(pyX((S.e0+S.e1)/2),pyZ((S.n0+S.n1)/2),(S.e1-S.e0)/2,(S.n1-S.n0)/2,true);
    ub.blds.push({cx:pyX((S.e0+S.e1)/2),cz:pyZ((S.n0+S.n1)/2),W:S.e1-S.e0,D:S.n1-S.n0,face:"s",kind:"shop",op:[],lv:[],seed:117,noDet:false,
      gen:function*(){for(const fn of S.f){pyFr();ACH="@y"+fn.p;const r=fn();if(r?.next)while(!r.next().done){const q=[PF,PY,ML,ACH];yield;[PF,PY,ML,ACH]=q;}ACH="";pyFr();PY=0;yield;}}});ub.alto2=PY_F2;}
  const rec={x0:pyX(PY_W),x1:pyX(PY_E),z0:pyZ(PY_N),z1:pyZ(PY_S),y0:-1,y1:PY_PAR,kind:"shop"};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);
  // una caja de botín por local, en el rincón que los muebles le dejan libre
  for(const [piso,lista] of [[PY_F1,PY_L1],[PY_F2,PY_L2]])for(const [id,e0,n0,e1,n1,front,rubro] of lista){
    const tabla=ML_BOTIN[rubro];if(!tabla)continue;const p=mlPuntoCaja({...pyDentro(e0,n0,e1,n1),front});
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
  const vanosS=[[-131.4,-125.9,0.15,3.6],[-125.6,-118.4,0.15,4.6],[-118.1,-115.1,0.15,3.6],[-114.5,-110.1,0.55,3.9],[-109.5,-106.5,0.15,2.6],[-106.1,-101.1,0.55,3.9],[-100.5,-86.8,0.15,3.6],[-86.2,-82.4,0.15,3.6],[-81.8,-70.5,0.15,3.6],[-67,-62.6,0.15,3.3],[-82.1,-70.2,8.6,PY_PAR+0.1]];
  pyMuro("conc","s",S,PY_W,-59.4,PY_F1-0.15,PY_PAR,vanosS,C.beige,0.3);pyMuro("stuc","s",S,-59.4,-51,PY_F1-0.15,11,[[-59.1,-54,0.15,3.6]],PYC.crema,0.3);
  pumayMultiFachada();
  // machones de granito entre vitrinas
  pumayFrentesSur();
  for(const e of [-131.7,-125.9,-118.4])pyBC("marmol",e-0.3,S-0.18,e+0.3,S,0.15,3.6,C.granito);
  // bandeja oscura sobre vitrinas y alero
  pyB("lac",-100.5,S-0.08,-70.2,S,3.6,4.5,C.oscuro);pyBC("conc",-118.4,S-1.0,-70.2,S,4.5,4.8,C.oscuro);pyB("conc",-118.3,S-0.98,-70.3,S-0.02,4.44,4.5,C.techo);
  // bloque de la galería: muro beige alto y, abajo, marco oscuro corrido con tres afiches grandes; debajo, los paños de los locales
  pyB("stuc",PY_W,S-0.04,-115.1,S,7.8,PY_FRO,C.beige);pyMuro("conc","s",S,PY_W,-82.1,PY_PAR,PY_FRO,[],C.beige,0.3);pyBC("conc",PY_W,S+0.3,PY_W+0.3,S+4,PY_PAR,PY_FRO,C.beige);
  pyBC("met",-131.8,S-0.22,-115.3,S,4.65,7.8,C.oscuro);pyB("lac",-131.8,S-0.1,-125.6,S,3.6,4.65,C.oscuro);pyB("lac",-118.4,S-0.1,-115.3,S,3.6,4.65,C.oscuro);pyB("lac",-125.6,S-0.1,-118.4,S,3.5,4.65,C3(0x2a2b2e));
  for(const [e0,e1,col,c2] of [[-131.6,-126.5,0x8a8f94,0xb89a4a],[-126.3,-120.9,0xb8b0a4,0xa85a3a],[-120.7,-115.5,0x7a8086,0x50565c]]){pyB("lac",e0,S-0.25,e1,S-0.22,4.85,7.6,C3(col));pyB("lac",e0+0.5,S-0.26,e0+2.1,S-0.25,5.0,7.1,C3(c2));pyB("lac",e0+2.6,S-0.26,e1-0.4,S-0.25,6.5,7.0,C3(0xd8d4ca));pyB("lac",e0+2.6,S-0.26,e1-1.1,S-0.25,5.9,6.2,C3(0xd8d4ca));}
  pyB("lac",-131.5,S-0.16,-126.1,S-0.1,3.75,4.5,C3(0x3f8a52));pyB("lac",-118.2,S-0.16,-115.4,S-0.1,3.7,4.6,C3(0xa83a34));pyB("lac",-118.05,S-0.17,-115.55,S-0.16,3.85,4.45,C3(0xe4e0d8));
  // banda alta: revestimiento gris de tablillas horizontales, de la multitienda a belleza, con marco naranjo salido; arriba, estuco beige
  pyB("stuc",-115.1,S-0.04,-82.1,S,7.8,PY_FRO,C.beige);pyB("pytab",-114.8,S-0.1,-82.6,S-0.04,7.95,10.5,C3(0x6a6c70));
  for(const [e0,e1,y0,y1] of [[-115.1,-82.3,10.5,10.8],[-82.6,-82.3,7.95,10.5],[-115.1,-114.8,7.95,10.5]])pyB("lac",e0,S-0.35,e1,S-0.04,y0,y1,C.naranjo);
  // tramo de la farmacia del extremo: remate más bajo (8,6 m) y el muro principal retirado 3 m
  pyB("stuc",-82.1,S-0.04,-70.2,S,8.0,8.6,C.blanco);pyBC("conc",-82.1,S,-70.2,S+3,8.6,8.9,C.blanco);
  pyMuro("stuc","s",S+3,-82.1,-70.2,8.6,PY_PAR,[],C.beige,0.3);
  pumayTorre();pumayPajaritos();
  // ===== norte y poniente: muros de medianera =====
  pyMuro("conc","n",PY_N,PY_W,-61.7,PY_F1-0.15,PY_PAR,[[-128,-126.4,0.15,2.4],[-70,-68,0.15,2.4]],C.hormigon,0.3);
  pyMuro("conc","n",PY_N,-61.7,PY_E,PY_F1-0.15,12.5,[],C.hormigon,0.3);
  pyMuro("conc","w",PY_W,PY_S,PY_N,PY_F1-0.15,PY_PAR,[],C.hormigon,0.3);
  for(const e of [-120,-95,-80])pyB("met",e,PY_N,e+0.15,PY_N+0.15,0.15,PY_PAR,C.alum); // bajadas de agua
}
// multitienda a 5 de Abril, medida en Street View (mayo de 2025) y en una foto del acceso: pilares crema a 5,0 / 3,6 / 5,2 m, portón negro plegado,
// vitrinas altas con malla en el tramo de arriba, marquesina de acero con escuadras y un solo cajón azul de tres paños
function pumayMultiFachada(){const C=PYC,S=PY_S,ne=C3(0x17181a),al=C3(0x9a9ea2),cr=C3(0xd8cfbc),az=C3(0x1f66c8),bl=C3(0xe8e8e4);
  for(const [e0,e1] of [[-115.1,-114.5],[-110.1,-109.5],[-106.5,-106.1],[-101.1,-100.5]]){pyBC("stuc",e0,S-0.22,e1,S,0.15,4.5,cr);pyB("conc",e0-0.02,S-0.24,e1+0.02,S,0.15,0.5,cmul(cr,0.8));}
  // vitrinas: zócalo crema, vidrio, montantes cada 1,25 m, travesaño y malla arriba
  for(const [e0,e1,ma] of [[-114.5,-110.1,false],[-106.1,-101.1,true]]){pyBC("stuc",e0,S-0.08,e1,S,0.15,0.55,cr);pyBC("glass",e0,S+0.03,e1,S+0.045,0.55,3.9,C.vidrio);
    const n=Math.round((e1-e0)/1.25);for(let i=0;i<=n;i++){const e=Math.min(e1-0.06,e0+(e1-e0)*i/n);pyB("met",e,S,e+0.06,S+0.1,0.55,3.9,al);}
    for(const y of [0.55,2.72,3.84])pyB("met",e0,S,e1,S+0.1,y,y+0.06,al);pyB("lac",e0,S-0.06,e1,S,3.9,4.5,ne);
    if(ma){for(let y=2.85;y<3.8;y+=0.12)pyB("met",e0,S-0.03,e1,S-0.015,y,y+0.015,ne);for(let e=e0+0.12;e<e1;e+=0.16)pyB("met",e,S-0.03,e+0.015,S-0.015,2.8,3.84,ne);}
    else for(const [a,b,col] of [[0.1,1.3,0x2a6ac0],[1.5,2.9,0xd8b83a],[3.05,4.3,0xc84a7a]])pyB("lac",e0+a,S+0.06,e0+b,S+0.07,2.8,3.75,C3(col));
    for(const [a,b,y0,y1,col] of ma?[[0.2,1.1,0.7,1.9,0xd8b83a],[3.7,4.8,0.7,1.5,0x2a4f9a]]:[[2.7,3.9,1.2,1.5,0xc84a7a],[2.7,3.9,1.6,1.9,0xc84a7a]])pyB("lac",e0+a,S+0.06,e0+b,S+0.07,y0,y1,C3(col));}
  // acceso: portón negro de tablero plegado a cada lado, puerta de vidrio abierta y letrero claro sin marca (una bolsa azul)
  for(const [e0,e1] of [[-109.75,-108.85],[-107.15,-106.25]]){pyBC("lac",e0,S-0.42,e1,S-0.22,0.17,2.7,ne);for(const y of [0.3,1.1,1.9])pyB("dark",e0+0.1,S-0.43,e1-0.1,S-0.42,y,y+0.68,C3(0x232427));}
  for(const [e0,e1] of [[-109.5,-108.85],[-107.15,-106.5]])pyBC("lac",e0,S-0.22,e1,S+0.1,0.15,2.6,ne);
  for(const e of [-108.85,-107.21])pyB("met",e,S,e+0.06,S+0.1,0.15,2.6,al);pyB("met",-108.85,S,-107.15,S+0.1,2.2,2.27,al);pyB("glass",-108.8,S+0.05,-107.2,S+0.06,2.27,2.6,C.vidrio);
  for(const e of [-108.8,-107.23])pyB("glass",e,S+0.1,e+0.03,S+0.95,0.17,2.18,C.vidrio);pyB("met",-109.5,S-0.5,-106.5,S+0.1,0.15,0.17,C3(0x55585c));
  pyBC("marmol",-109.5,S-0.16,-106.5,S,2.7,3.95,C3(0xcac6bc));pyB("lac",-109.5,S-0.14,-106.5,S,3.95,4.5,ne);
  {const m=-108,f=S-0.2;pyB("lac",m-0.34,f,m+0.34,f+0.04,2.9,3.45,az);for(const x of [-0.2,0.15])pyB("lac",m+x,f,m+x+0.05,f+0.04,3.45,3.66,az);pyB("lac",m-0.2,f,m+0.2,f+0.04,3.66,3.71,az);}
  // marquesina: losa de acero oscuro, cielo claro con focos redondos y escuadras
  pyBC("met",-115.1,S-1.7,-100.5,S,4.62,4.85,ne);pyB("stuc",-115,S-1.6,-100.6,S-0.02,4.56,4.62,cr);pyB("met",-115.1,S-1.75,-100.5,S-1.65,4.5,4.95,ne);
  for(const e of [-113.6,-111.2,-109.1,-106.9,-104.4,-102.2])acylL("lac",pyX(e),4.44,pyZ(S-0.75),0.09,0.13,10,bl,true);
  for(const e of [-114.8,-110.5,-106.3,-100.9]){aseg("met",pyP3(e,3.9,S-0.22),pyP3(e,4.6,S-1.45),0.07,ne);aseg("met",pyP3(e,4.95,S-1.7),pyP3(e,5.1,S-0.4),0.05,ne);}
  pyCajon(-114.9,-100.7,[-114.1,-111.1,-104.6,-101.4],az,[[[-113.95,0.98],[-113.95,0.62],...pyArco(-112.6,0.62,1.35,Math.PI,Math.PI*2).slice(1),[-111.25,0.98]],pyArco(-104.5,-0.12,2.25,Math.PI*0.5,0.12)]);}
// cajón de color: fondo al ras del muro y, delante, paños inclinados con marco oscuro y trazos blancos curvos (puntos [e, alto 0..1])
const pyArco=(ce,cv,r,g0,g1)=>{const q=[];for(let i=0;i<=14;i++){const g=g0+(g1-g0)*i/14;q.push([ce+Math.cos(g)*r,cv+Math.sin(g)*r/2.7]);}return q;};
function pyCajon(f0,f1,T,col,trazos){const S=PY_S,ne=C3(0x17181a),bl=C3(0xe8e8e4),y0=5.05,y1=7.75,b=0.45,t=1.25,x0=T[0],x1=T[T.length-1],P=(e,v,d)=>pyP3(e,y0+(y1-y0)*v,S-b-(t-b)*v-(d||0));
  pyB("lac",f0,S-0.06,f1,S,4.95,7.85,cmul(col,0.8));
  for(let i=0;i<T.length-1;i++)lq("lac",P(T[i],0),P(T[i+1],0),P(T[i+1],1),P(T[i],1),i%2?col:cmul(col,1.08));
  lq("met",P(x0,1),P(x1,1),pyP3(x1,y1,S),pyP3(x0,y1,S),ne);lq("met",pyP3(x0,y0,S),pyP3(x1,y0,S),P(x1,0),P(x0,0),ne);
  lq("lac",pyP3(x0,y0,S),P(x0,0),P(x0,1),pyP3(x0,y1,S),cmul(col,0.7));lq("lac",P(x1,0),pyP3(x1,y0,S),pyP3(x1,y1,S),P(x1,1),cmul(col,0.7));
  for(const e of T)aseg("met",P(e,-0.04,0.05),P(e,1.1,0.05),0.09,ne);for(const v of [0,1])aseg("met",P(x0,v,0.04),P(x1,v,0.04),0.08,ne);
  for(const pts of trazos)for(let i=0;i<pts.length-1;i++){const [a,c]=pts[i],[d,f]=pts[i+1],dx=d-a,dy=(f-c)*(y1-y0),l=Math.hypot(dx,dy)||1,h=0.09,u=-dy/l*h,w=dx/l*h/(y1-y0);lq("lac",P(a-u,c-w,0.02),P(d-u,f-w,0.02),P(d+u,f+w,0.02),P(a+u,c+w,0.02),bl);}
  pyCol(x0,S-t,x1,S,y0,y1);}
// caja sobre una cara del edificio: b = a lo largo, p = cuánto sale hacia la calle
function pySal(s,c){const o=s==="s"||s==="w"?-1:1;return (b0,b1,h0,h1,p0,p1,k,col,co)=>{const q0=Math.min(c+o*p0,c+o*p1),q1=Math.max(c+o*p0,c+o*p1),f=co?pyBC:pyB;if(s==="s"||s==="n")f(k,b0,q0,b1,q1,h0,h1,col);else f(k,q0,b0,q1,b1,h0,h1,col);};}
// afiche en la cara s de un frente, a "sale" del plano (negativo: por dentro del vidrio)
function pyAfic(s,c,a,y,w,h,sale,cual){const rev=s==="n"||s==="w",o=s==="n"||s==="e"?1:-1;aficPone(Math.round(a*53+c*17+y*7),w,h,(x,v,d)=>{const q=rev?a+w-x:a+x,z=c+o*(sale-d);return s==="e"||s==="w"?pyP3(z,y+v,q):pyP3(q,y+v,z);},cual);}
// frente de local a la calle: zócalo, vidrio con choque, montantes, travesaño, afiches, puerta abierta, letrero en blanco y cortina
// o = {p:[puerta], y: alto del vano, let:[y0,y1], col, marca, marco, cort: hasta dónde baja la cortina, afi:[colores]}
function pyVidriera(s,c,a0,a1,o){const F=pySal(s,c),C=PYC,al=o.marco||C3(0x9a9ea2),yt=o.y||3.6,yl=o.let?o.let[0]:yt,[d0,d1]=o.p,yd=Math.min(2.35,yl-0.1);
  for(const [x0,x1] of [[a0,d0],[d1,a1]]){if(x1-x0<0.15)continue;F(x0,x1,0.15,0.5,-0.2,0.03,"pygra",C3(0x8a8680),true);const n=Math.max(1,Math.round((x1-x0)/1.3)),rotos=vcPanos(s,c,x0,x1,0.5,yl,n,-0.053,0.155,C.vidrio);
    for(let i=0;i<=n;i++){const x=Math.min(x1-0.06,x0+(x1-x0)*i/n);F(x,x+0.06,0.5,yl,-0.1,0,"met",al);}
    for(const y of [0.5,yd,yl-0.06])F(x0,x1,y,y+0.06,-0.1,0,"met",al);
    let x=x0+0.2,i=0;for(const col of o.afi||[]){const w=0.7+(i%3)*0.22;if(x+w>x1-0.1)break;if(!rotos.some(q=>x<q[1]&&x+w>q[0]))pyAfic(s,c,x,0.65+(i%2)*0.35,w,w*1.33,-0.075);x+=w+0.35+(i%2)*0.5;i++;}}
  for(const x of [d0,d1-0.07])F(x,x+0.07,0.15,yl,-0.1,0.02,"met",al);F(d0,d1,yd,yd+0.07,-0.1,0.02,"met",al);F(d0,d1,yd+0.07,yl,-0.06,-0.045,"glass",C.vidrio);F(d0+0.08,d0+0.11,0.17,yd,-0.95,-0.1,"glass",C.vidrio);
  if(o.cort){F(a0,a1,o.cort,yl,0.03,0.07,"pycor",C3(0xa8abad),true);F(a0,a1,o.cort-0.08,o.cort,0.02,0.1,"met",al);}
  {const v=s==="s"||s==="w"?-1:1,w=(t,k)=>{const q=s==="e"||s==="w"?pyP3(c+v*k,0,t):pyP3(t,0,c+v*k);return[q[0],q[2]];};pieLocal(w(a0,0),w(a1,0),w((a0+a1)/2,1));}
  if(o.let){const [y0,y1]=o.let,cl=C3(o.col||0xe8e6e0);F(a0,a1,y0,y1,0,0.22,"met",C3(0x2a2b2e),true);F(a0+0.06,a1-0.06,y0+0.06,y1-0.06,0.22,0.235,"lac",cl);
    if(o.marca){const h=y1-y0,w=Math.min((a1-a0)*0.72,h*5.5);cpLetra(s,c+(s==="n"||s==="e"?0.2:-0.2),(a0+a1-w)/2,y0+h*0.22,w,h*0.56,C3(o.marca),null,CP_RUBROS,o.rub);}}}
// revestimiento café de tableros verticales con diferencias de tono, como el real
function pyCafe(s,c,a0,a1,y0,y1,sd){const R=aRand(sd),F=pySal(s,c),n=Math.round((a1-a0)/1.22),m=(y0+y1)/2+(R()-0.5);F(a0,a1,y0,y1,0,0.1,"stuc",C3(0x2c1f18));
  const o=s==="s"||s==="w"?-1:1;for(let i=0;i<n;i++){const x0=a0+(a1-a0)*i/n+0.012,x1=a0+(a1-a0)*(i+1)/n-0.012;for(const [u,v] of [[y0+0.02,m-0.012],[m+0.012,y1-0.02]])pyCara("stuc",s,c+o*0.112,x0,x1,u,v,cmul(C3(0x4a3428),0.8+R()*0.45));}
  F(a0,a1,y1,y1+0.08,-0.3,0.14,"met",C3(0x1c1a19));}
// 5 de Abril, de la multitienda al oriente (Street View, mayo 2025): pilares crema, un cajón por tramo y letreros claros bajo la losa oscura
function pumayFrentesSur(){const C=PYC,S=PY_S,cr=PYC.crema,ve=C3(0x2f9a52),am=C3(0xd0ac4e),ro=C3(0xa82c3a),bl=C3(0xe8e6e0);
  for(const [e0,e1] of [[-100.5,-100.1],[-91.7,-91.1],[-82.5,-81.8],[-70.6,-70.2]])pyBC("stuc",e0,S-0.26,e1,S,0.15,e0<-82?8:8.6,cr);pyBC("lac",-86.75,S-0.1,-86.25,S,0.15,4.5,C.oscuro);
  pyVidriera("s",S,-131.4,-125.9,{p:[-129.6,-127.8],let:[2.75,3.55],col:0x3f8a52,marca:0xe8e6e0,afi:[0xb04a3a,0xe0d8c8,0x3f8a52]});
  pyVidriera("s",S,-118.1,-115.1,{p:[-117.2,-115.9],marco:C3(0xa83a34),afi:[0xe0d8c8]});
  pyVidriera("s",S,-100.1,-91.7,{p:[-96.9,-95],let:[2.85,3.7],col:0xe4e6ea,marca:0x2a5fc0,mx:0.2,afi:[0xd8e0ea,0x2a5fc0,0xc8503a,0x6a4a9a]});
  pyVidriera("s",S,-91.1,-86.75,{p:[-89.8,-88.2],let:[2.85,3.7],col:0xe4e6ea,marca:0x2a5fc0,mx:0.4,cort:2.3,afi:[0x2a5fc0,0xe0d8c8]});
  pyVidriera("s",S,-86.25,-82.5,{p:[-84.9,-83.4],let:[2.85,4.4],col:0x1b1b1d,marca:0xd8d4ca,mx:0.4,cort:2.2,marco:C3(0x232427),afi:[0xe8d8c0]});
  pyVidriera("s",S,-81.8,-70.6,{p:[-77.4,-75.2],let:[2.85,3.95],col:0xe8e8ec,marca:0x2a3f8a,mx:0.06,afi:[0x2a3f8a,0xd8b83a,0xe8e6e0,0xc8503a,0x2a3f8a]});
  for(const [e,w] of [[-81.4,0.9],[-71.9,0.9]])pyBC("marmol",e,S-0.06,e+w,S+0.02,0.15,2.85,C3(0x3a3a3d));
  pyCajon(-100.1,-91.7,[-99.6,-98.2,-93.6,-92.2],ve,[pyArco(-95.9,1.0,1.75,Math.PI,Math.PI*2)]);
  pyCajon(-91.1,-82.5,[-90.6,-89.4,-84.2,-83],am,[pyArco(-86.8,0.02,1.9,0.15,Math.PI-0.15)]);
  pyCajon(-81.8,-70.6,[-81.3,-78,-73.6,-71.1],ro,[[[-77.8,0.96],[-77.6,0.6],...pyArco(-75.6,1.05,2.2,Math.PI*1.2,Math.PI*1.85)]]);
  pyB("stuc",-82,S-0.05,-70.2,S,8.0,8.75,bl);}
// hall de 5 de Abril: muros crema con celosías negras, portal bajo con cortina, torre central blanca y armazón de acero con la caja del letrero vacía
function pumayTorre(){const C=PYC,S=PY_S,cr=PYC.crema,ne=C3(0x17181a),bl=C3(0xdcdcd6),F=pySal("s",S);
  F(-70.2,-59.4,3.3,8.6,0,0.3,"stuc",cr,true);for(const [a,b] of [[-70.2,-67],[-62.6,-59.4]])F(a,b,0.15,3.3,0,0.3,"stuc",cr,true);F(-70.2,-59.4,0.15,0.5,0.3,0.33,"conc",cmul(cr,0.75));
  F(-70.2,-59.4,8.6,PY_PAR,0,0.05,"lac",ne);
  for(const e of [-69.1,-61.6]){F(e,e+1.1,2.2,7.8,0.3,0.32,"dark",ne);for(let y=2.3;y<7.75;y+=0.22)F(e+0.04,e+1.06,y,y+0.05,0.32,0.36,"met",C3(0x2c2d30));}
  // portal: marco negro, cortina recogida y letrero en blanco
  for(const e of [-67,-62.75])F(e,e+0.15,0.15,3.3,-0.1,0.4,"met",ne,true);F(-67,-62.6,2.95,3.3,-0.1,0.4,"met",ne);F(-66.85,-62.75,2.6,2.95,0.05,0.12,"pycor",C3(0x8a8d90));
  // fuste blanco nervado
  F(-66.6,-63,3.5,11.6,0.3,1.2,"lac",bl,true);for(let e=-66.55;e<-63;e+=0.3)F(e,e+0.05,3.5,11.6,1.2,1.25,"met",C3(0xb8b8b2));for(const y of [5.5,7.5,9.5])F(-66.6,-63,y,y+0.04,1.2,1.26,"met",C3(0x8a8a86));
  // armazón: dos niveles de perfiles con diagonales, delante y detrás
  const p=(e,y,d)=>pyP3(e,y,S-d),X=[-70,-66.8,-62.8,-59.6],Y=[8.7,11.6,14.6],D=[1.5,-1.6],L=(a,b,g)=>aseg("met",a,b,g||0.12,ne);
  for(const e of X)for(const d of D)L(p(e,8.6,d),p(e,14.7,d),0.16);for(const y of Y){for(const d of D)L(p(X[0],y,d),p(X[3],y,d),0.14);for(const e of X)L(p(e,y,D[0]),p(e,y,D[1]));}
  for(const [a,b] of [[0,1],[2,3]])for(const d of D)for(let j=0;j<2;j++){L(p(X[a],Y[j],d),p(X[b],Y[j+1],d),0.07);L(p(X[b],Y[j],d),p(X[a],Y[j+1],d),0.07);L(p(X[a],(Y[j]+Y[j+1])/2,d),p(X[b],(Y[j]+Y[j+1])/2,d),0.06);}
  F(-60.4,-59.55,11.6,14.6,-1.6,1.55,"lac",ne);F(-70.05,-69.2,11.6,14.6,-1.6,1.55,"lac",ne);
  F(-66.8,-62.8,11.9,14.8,0.4,1.9,"lac",bl);F(-66.85,-62.75,11.85,14.85,0.5,1.8,"met",C3(0x6a6a66));for(let i=0;i<11;i++)F(-66.4+(i%4)*0.95,-66.1+(i%4)*0.95,12.3+Math.floor(i/4)*0.85,12.6+Math.floor(i/4)*0.85,1.9,2.0,"lac",C3(0xc4c4bc));
  // local al oriente de la torre: frente oscuro, letrero negro en blanco, tableros café arriba y paño crema
  pyVidriera("s",S,-59.1,-54,{p:[-57.4,-55.6],let:[3.3,4.5],col:0x1b1b1d,marca:0xd8d4ca,mx:0.25,marco:C3(0x232427),afi:[0xd87a3a,0x3a6ab0,0xe0d8c8]});
  pyCafe("s",S,-59.4,-53.8,5.6,11,5101);pyB("lac",-57.4,S-0.16,-56.5,S-0.12,7.7,8.6,bl);pyB("lac",-56.2,S-0.16,-54.4,S-0.12,7.9,8.2,bl);F(-59.4,-53.8,4.6,5.6,0,0.12,"lac",ne);}
// Pajaritos y la esquina (Street View, mayo 2025): locales bajo una faja oscura, ventanal con portales blancos, tableros café corridos,
// volumen café salido sobre el acceso norte y, encima, la estructura vacía del letrero
function pumayPajaritos(){const C=PYC,S=PY_S,E=PY_E,cr=PYC.crema,ne=C3(0x17181a),bl=C3(0xe4e3de),Y1=12.2,F=pySal("e",E),al=C3(0x8a8e92);
  // bahía de la terraza
  pyMuro("stuc","e",-51,S,42.4,PY_F1-0.15,11,[[35.5,41.5,0.15,3.6]],cr,0.3);pyVidriera("e",-51,35.5,41.5,{p:[37.6,39.4],let:[2.85,3.55],col:0x1b1b1d,marco:C3(0x232427)});
  pyMuro("conc","s",42.4,-51,E,PY_F1-0.15,Y1,[[-50.7,-39,0.15,3.6],[-50.5,-39.5,5.2,7.2]],bl,0.3);pyVidriera("s",42.4,-50.7,-39,{rub:"soda",p:[-46,-43.6],let:[2.85,3.6],col:0x1b1b1d,marca:0xd8d4ca,mx:0.3,afi:[0xc83a2a,0xd8a83a,0xc83a2a]});
  // ventanal del segundo piso: el piso del juego está 1,5 m más arriba que el real, así que el muro cortina baja por delante de la losa con vidrio opaco
  // (antepecho) hasta la faja de los letreros; los montantes y los portales blancos corren de una pieza y se ve del alto real
  const ventanal=(s,c,a0,a1,por)=>{const G=pySal(s,c),op=C3(0x5c6a72);G(a0,a1,5.2,7.2,-0.06,-0.045,"glass",C.vidrio,true);G(a0,a1,4.05,5.2,0,0.03,"lac",op);
    const n=Math.round((a1-a0)/1.3);for(let i=0;i<=n;i++){const x=Math.min(a1-0.06,a0+(a1-a0)*i/n);G(x,x+0.06,4.05,7.2,-0.1,0.08,"met",al);}
    for(const y of [4.05,4.65,5.17,5.7,7.14])G(a0,a1,y,y+0.05,-0.1,0.09,"met",al);
    for(const [b0,b1] of por){for(const x of [b0,b1-0.14])G(x,x+0.14,3.85,7.4,0,0.7,"conc",bl);G(b0,b1,7.2,7.42,0,0.7,"conc",bl,true);}
    G(a0,a1,7.2,7.5,0,0.14,"lac",C3(0x33363a));G(a0,a1,3.85,4.05,0,0.32,"conc",bl,true);G(a0,a1,3.6,3.85,0,0.12,"lac",ne);};
  ventanal("s",42.4,-50.5,-39.5,[[-50.3,-45.4],[-44.8,-39.9]]);pyCafe("s",42.4,-51,E,7.5,Y1,5201);
  // cara a Pajaritos
  const vE=[[46.6,51.7,0.15,3.6],[52,62.6,0.15,3.8],[62.9,66.5,0.15,3.6],[67.1,71.5,0.15,3.6],[72.1,80.4,0.15,3.6],[46.8,77.6,5.2,7.2]],vN=[[80.7,86,0.15,3.8],[86.3,90.9,0.15,3.6],[91.3,95.5,0.15,3.6],[96.1,99.2,0.15,3.6],[96.3,99,5.3,7.3]];
  pyMuro("conc","e",E,42.4,80.7,PY_F1-0.15,Y1,vE,bl,0.3);pyMuro("stuc","e",E,80.7,PY_N,PY_F1-0.15,12.5,vN,cr,0.3);
  ventanal("e",E,46.8,77.6,[[47,51.4],[52.2,56.6],[58,62.4],[63,67.2],[68.6,72.8],[73.2,77.4]]);
  for(const n of [52,62.6,66.8,71.8,80.55])pyBC("conc",E-0.05,n-0.25,E+0.2,n+0.25,0.15,3.7,bl);
  pyVidriera("e",E,46.6,51.7,{p:[48.2,50.6],marco:ne});F(46.6,51.7,3.0,3.8,0.04,0.4,"lac",ne,true);F(46.7,51.6,3.0,3.1,0.4,0.43,"lac",C3(0xa8322c));F(47.6,50.4,3.3,3.6,0.4,0.42,"lac",bl);
  pyVidriera("e",E,62.9,66.5,{p:[64,65.5],marco:ne,afi:[0x6a4a9a]});pyVidriera("e",E,67.1,71.5,{p:[68.6,70.1],marco:ne,cort:2.5,afi:[0xd8b83a,0xe0d8c8]});pyVidriera("e",E,72.1,80.4,{p:[75.4,77.2],afi:[0x6a4ab0,0x6a4ab0,0x4a9a5a,0x6a4ab0]});
  for(const [a,b,c1,c2] of [[52.6,62,0x24262a,0xd8d4ca],[63,66.3,0x2a2430,0xc88ab0],[67.3,71.4,0x5a3a24,0xe0d8c8],[72.3,77.4,0x24262a,0xd8d4ca]]){F(a,b,3.12,3.8,0.04,0.24,"lac",C3(c1),true);F(a+(b-a)*0.3,a+(b-a)*0.7,3.34,3.58,0.24,0.255,"lac",C3(c2));}
  // esquina negra nervada y paño rojo
  acylL("met",pyX(-38.35),0,pyZ(43.75),1.62,7.5,18,ne,true);for(let i=0;i<22;i++){const g=-Math.PI*0.75+i/21*Math.PI*1.1,x=-38.35+Math.cos(g)*1.65,n=43.75+Math.sin(g)*1.65;aseg("met",pyP3(x,0.1,n),pyP3(x,7.45,n),0.07,C3(0x26282b));}pyCol(-39.5,42.15,-36.75,45.3,0,7.5);
  F(44.4,46.5,0.1,7.3,0,0.45,"lac",C3(0xa82a28),true);
  // tableros café, pantallas apagadas, letrero viejo en blanco y paño blanco del centro dental
  pyCafe("e",E,42.4,82.4,7.5,Y1,5301);
  for(const [a,b,y0,y1] of [[44.8,49.8,8.2,11.2],[71.2,77,8.9,12.0]]){F(a,b,y0,y1,0.12,0.5,"met",ne,true);F(a+0.15,b-0.15,y0+0.5,y1-0.12,0.5,0.51,"dark",C3(0x0b0d10));for(let x=a+1;x<b-0.3;x+=1)F(x,x+0.012,y0+0.5,y1-0.12,0.51,0.514,"met",C3(0x1e2126));}
  F(60.9,64.1,8.5,11.9,0.12,0.6,"lac",C3(0xc8c8c0),true);F(60.9,64.1,8.0,8.42,0.12,0.5,"lac",C3(0xc8c8c0));for(let i=0;i<13;i++)F(61.2+(i%4)*0.7,61.5+(i%4)*0.7,8.9+Math.floor(i/4)*0.75,9.2+Math.floor(i/4)*0.75,0.6,0.68,"lac",C3(0xb0b0a8));
  F(77.8,82.4,3.65,7.5,0,0.2,"lac",bl,true);F(78.9,81.3,5.1,7.15,0.2,0.4,"lac",C3(0x2a6ac0),true);F(78.9,81.3,4.4,5.05,0.2,0.4,"lac",C3(0x4a9a3a),true);
  // volumen café salido 1,2 m sobre el acceso norte
  pyBC("stuc",E,82.4,E+1.1,95.8,4.7,12.8,C3(0x2c1f18));pyCafe("e",E+1.1,82.4,95.8,4.7,12.8,5401);{const R=aRand(77);for(const [sd,c] of [["s",82.4],["n",95.8]])pyCara("stuc",sd,c+(sd==="s"?-0.01:0.01),E,E+1.1,4.7,12.8,cmul(C3(0x4a3428),0.9+R()*0.2));}
  for(const [dx,dy,col] of [[-0.55,0.5,0x5a8a4a],[0.55,0.5,0xb08a3a],[-0.55,-0.6,0x3a5a9a],[0.55,-0.6,0xa04a3a]])pyB("lac",E+1.24,91+dx-0.45,E+1.3,91+dx+0.45,9+dy-0.45,9+dy+0.45,C3(col)); // cuatro placas desteñidas, sin nombre
  for(const n of [86.15,91.1,95.8])pyBC("conc",E-0.05,n-0.2,E+0.2,n+0.2,0.15,4.7,bl);F(80.7,95.8,3.8,4.7,0,0.1,"lac",ne);
  pyVidriera("e",E,86.3,90.9,{p:[87.9,89.5],let:[2.85,3.6],col:0x3f8a52,marca:0xe8e6e0,afi:[0xe0d8c8]});pyVidriera("e",E,91.3,95.5,{p:[92.6,94.2],let:[2.85,3.6],col:0x24262a,afi:[0x2a5fc0]});
  // remate norte: local blanco con ventana arriba y paño negro
  pyVidriera("e",E,96.1,99.2,{p:[97,98.4],let:[2.85,3.6],col:0xe4e3de,marca:0x2a5fc0,mx:0.4});F(96.3,99,5.3,7.3,-0.06,-0.045,"glass",C.vidrio,true);for(const n of [96.3,97.6,98.94])F(n,n+0.06,5.3,7.3,-0.1,0.02,"met",al);for(const y of [5.3,7.24])F(96.3,99,y,y+0.06,-0.1,0.02,"met",al);
  F(95.8,99.5,3.7,4.6,0,0.12,"lac",C3(0x2a5aa8));F(95.8,99.5,8,12.5,0,0.12,"lac",ne);
  // estructura del letrero del techo, sin letras, y fuste crema con antena detrás
  const L=(a,b,g)=>aseg("met",a,b,g||0.09,C3(0x2f4f8a)),q=(n,y,d)=>pyP3(E+0.4-(d||0),y,n);for(const y of [13.4,14.5,15.6])L(q(86,y),q(94.6,y));for(let n=86;n<94.7;n+=1.43){L(q(n,12.8),q(n,15.7));L(q(n,15,0),q(n,12.8,1.5),0.07);}
  pyBC("stuc",-61.5,71.4,-59.1,73.8,PY_PAR-1,26,cr);pyB("met",-61.6,71.3,-59,73.9,26,26.15,al);aseg("met",pyP3(-60.3,26,72.6),pyP3(-60.3,32,72.6),0.07,al);for(const [x,n] of [[-59.07,72.2],[-59.07,73]])for(const [dy,col] of [[0,0x3a5a9a],[0.9,0x5a8a4a]])pyB("lac",x,n-0.32,x+0.05,n+0.32,23+dy-0.32,23+dy+0.32,C3(col));
  for(const [e,n] of [[-48,38.5],[-44.5,38.5],[-41,38.5],[-48,36],[-44.5,36]])pumayMesaTerraza(e,n);
}
// mesa de fierro apernada: pata con base en cruz, viga que lleva los dos asientos en voladizo y respaldo curvo hacia afuera. A alguna le falta un asiento
function pumayMesaTerraza(e,n){
  const C=PYC,z=0.15,h=Math.abs(Math.sin(e*7.3+n*3.1)),fe=C.oscuro,cl=C.blanco,ro=cmul(C.rojo,0.72+h*0.2),bo=cmul(ro,0.6);
  pyB("met",e-0.05,n-0.05,e+0.05,n+0.05,z,0.86,fe);pyB("met",e-0.3,n-0.045,e+0.3,n+0.045,z,z+0.03,fe);pyB("met",e-0.045,n-0.3,e+0.045,n+0.3,z,z+0.032,fe);
  pyB("met",e-0.8,n-0.035,e+0.8,n+0.035,0.47,0.54,fe);pyB("met",e-0.34,n-0.03,e+0.34,n+0.03,0.82,0.862,fe);
  pyB("lac",e-0.45,n-0.45,e+0.45,n+0.45,0.868,0.905,cmul(cl,0.9));for(const k of [-1,1]){pyB("met",e-0.46,n+k*0.455-0.007,e+0.46,n+k*0.455+0.007,0.862,0.91,fe);pyB("met",e+k*0.455-0.007,n-0.46,e+k*0.455+0.007,n+0.46,0.862,0.91,fe);}
  for(const k of [-1,1]){const c=e+k*0.72;pyB("met",c-0.09,n-0.09,c+0.09,n+0.09,0.54,0.555,fe);if(h>0.8&&k>0)continue;
    // perfil de la concha: del borde de adelante al alto del respaldo [hacia afuera, alto]; dos caras y canto
    const P=[[-0.21,0.572],[-0.17,0.598],[0.06,0.572],[0.15,0.59],[0.2,0.66],[0.235,0.8],[0.27,0.98]],W=[0.18,0.21,0.21,0.21,0.21,0.205,0.17],p=(i,s,d)=>pyP3(c+k*(P[i][0]+(i>3?d:0)),P[i][1]-(i<=3?d:0),n+s*k*W[i]);
    for(let i=0;i+1<P.length;i++){lq("plas",p(i,1,0),p(i,-1,0),p(i+1,-1,0),p(i+1,1,0),ro);lq("plas",p(i,-1,0.022),p(i,1,0.022),p(i+1,1,0.022),p(i+1,-1,0.022),bo);for(const s of [-1,1]){const q=[p(i,s,0),p(i,s,0.022),p(i+1,s,0.022),p(i+1,s,0)];lq("plas",...(s>0?q:q.reverse()),ro);}}
    const u=P.length-1;lq("plas",p(u,1,0),p(u,-1,0),p(u,-1,0.022),p(u,1,0.022),ro);lq("plas",p(0,-1,0),p(0,1,0),p(0,1,0.022),p(0,-1,0.022),ro);}
  pyCol(e-0.45,n-0.45,e+0.45,n+0.45,0.15,0.92);}
/* ---- techos: galería a dos aguas, lucarna del pasillo norte, dientes de sierra sobre la multitienda, sala de máquinas ---- */
const PY_CL=[-70.2,36,-61.7,77.5]; // claraboya del hall sur-oriente y del pasillo norte-sur: [e0,n0,e1,n1]
function pumayTechos(){const C=PYC,T=PY_TECHO;pumayClaraboya();
  // losa del techo principal (menos la galería y la lucarna del atrio) con su cara inferior blanca
  const losas=[[-118.4,PY_S,PY_CL[0],77.5],[PY_CL[0],PY_S,PY_CL[2],PY_CL[1]],[-118.4,88,-61.7,PY_N],[-132,80.7,-118.4,PY_N]];
  for(const [e0,n0,e1,n1] of losas){pyBC("memb",e0,n0,e1,n1,T-0.3,T,C.techo,8);pyPlano("pint",e0,n0,e1,n1,T-0.3,false,C.cielo);}
  // antepechos del techo principal
  for(const [e0,n0,e1,n1] of [[PY_W,PY_N-0.3,-61.7,PY_N],[-118.4,PY_S,-61.7,PY_S+0.3],[-61.7,PY_S,-61.4,PY_N]])pyBC("conc",e0,n0,e1,n1,T,PY_PAR,C.hormigon);
  // muro del bloque principal que asoma sobre el ala de Pajaritos (chapa café)
  pyB("zinc",-61.7,42.4,-61.62,85,PY_ALA,PY_PAR,C.cafe);
  // ala de Pajaritos: techo más bajo con antepecho oscuro
  for(const [e0,n0] of [[-61.7,PY_S],[-51,42.4]]){const e1=e0<-60?-51:PY_E;pyBC("memb",e0,n0,e1,85,PY_ALA-0.3,PY_ALA,C.techo,8);pyPlano("pint",e0,n0,e1,85,PY_ALA-0.3,false,C.cielo);} // la terraza de la esquina queda a cielo abierto
  for(const [e0,n0,e1,n1] of [[-61.7,PY_S,-51,PY_S+0.25],[-51.25,PY_S,-51,42.4],[-51,42.4,PY_E,42.65],[PY_E-0.25,42.4,PY_E,85]])pyBC("met",e0,n0,e1,n1,PY_ALA,PY_ALA+0.2,C.oscuro);
  // bloque norte de Pajaritos (caja de compensación): más alto, techo a 12,5 m
  pyBC("memb",-61.7,85,PY_E,PY_N,12.2,12.5,C.techo,8);pyPlano("pint",-61.7,85,PY_E,PY_N,PY_TECHO-0.3,false,C.cielo);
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
  // faldones blancos con retícula de costillas y, al centro, la franja de vidrio de 1,8 m
  const ym=t=>T+(yl-T)*t,fr=0.83,n1=ls+(lr-ls)*fr,n2=ln-(ln-lr)*fr;
  lq("pint",pyP3(l0,T,ls),pyP3(l1,T,ls),pyP3(l1,ym(fr),n1),pyP3(l0,ym(fr),n1),C.cielo);lq("pint",pyP3(l1,T,ln),pyP3(l0,T,ln),pyP3(l0,ym(fr),n2),pyP3(l1,ym(fr),n2),C.cielo);
  lq("glass",pyP3(l0,ym(fr),n1),pyP3(l1,ym(fr),n1),pyP3(l1,yl,lr),pyP3(l0,yl,lr),C.vidrio);lq("glass",pyP3(l1,ym(fr),n2),pyP3(l0,ym(fr),n2),pyP3(l0,yl,lr),pyP3(l1,yl,lr),C.vidrio);
  for(let e=l0+1.35;e<l1;e+=1.35){aseg("lac",pyP3(e,T-0.06,ls),pyP3(e,yl-0.06,lr),0.07,C.blanco);aseg("lac",pyP3(e,T-0.06,ln),pyP3(e,yl-0.06,lr),0.07,C.blanco);}
  for(const t of [0.2,0.4,0.6,fr]){const g=t===fr?0.14:0.07;aseg("lac",pyP3(l0,ym(t)-0.06,ls+(lr-ls)*t),pyP3(l1,ym(t)-0.06,ls+(lr-ls)*t),g,C.blanco);aseg("lac",pyP3(l0,ym(t)-0.06,ln-(ln-lr)*t),pyP3(l1,ym(t)-0.06,ln-(ln-lr)*t),g,C.blanco);}
  aseg("met",pyP3(l0,yl,lr),pyP3(l1,yl,lr),0.1,C.blanco);
  for(const [e,s] of [[l0,"w"],[l1,"e"]]){const P=[pyP3(e,T,ls),pyP3(e,T,ln),pyP3(e,yl,lr)];if(s==="w")lq("stuc",P[1],P[0],P[2],P[2],C.blanco);else lq("stuc",P[0],P[1],P[2],P[2],C.blanco);}
  for(let i=0;i<5;i++){const t0=i/5,t1=(i+1)/5,y=T+(yl-T)*(i+0.5)/5;pyCol(l0,ls+(lr-ls)*t0,l1,ls+(lr-ls)*t1,y-0.3,y);pyCol(l0,ln-(ln-lr)*t1,l1,ln-(ln-lr)*t0,y-0.3,y);}
  // dientes de sierra sobre la multitienda: vidrio mirando al sur (en Chile la luz pareja viene del sur), chapa al norte
  for(let n=37;n+4.6<=72;n+=4.6){const yt=T+1.3;lq("zinc",pyP3(-112,T,n+4.6),pyP3(-72,T,n+4.6),pyP3(-72,yt,n),pyP3(-112,yt,n),C.zinc);
    lq("glass",pyP3(-112,yt,n),pyP3(-72,yt,n),pyP3(-72,T,n),pyP3(-112,T,n),C.vidrio);for(const e of [-112,-72]){const P=[pyP3(e,T,n),pyP3(e,T,n+4.6),pyP3(e,yt,n)];lq("zinc",P[0],P[1],P[2],P[2],C.zinc);}
    pyCol(-112,n,-72,n+2.3,T,T+1.3);pyCol(-112,n+2.3,-72,n+4.6,T,T+0.65);}
  // sala de máquinas blanca y equipos de clima
  for(const [e,n] of [[-115,40],[-115,46],[-115,52],[-115,58],[-108,86],[-102,92],[-57,56],[-57,60],[-128,90],[-124,95]])pumayClima(e,n,e<-61.7?T:PY_ALA);
}
// claraboya: ventanas inclinadas en fila por el lado poniente, cielo plano y faldón oriente, todo blanco con costillas a la vista
function pumayClaraboya(){const [e0,n0,e1,n1]=PY_CL,C=PYC,T=PY_TECHO,yt=12,ea=e0+2,eb=e1-1.6,P=2.3,N=Math.round((n1-n0)/P),p=(n1-n0)/N,f=(t)=>[e0+(ea-e0)*t,T+(yt-T)*t],g=0.32;
  const faja=(t0,t1,a0,a1,k,col)=>{const a=f(t0),b=f(t1);lq(k,pyP3(a[0],a[1],a1),pyP3(a[0],a[1],a0),pyP3(b[0],b[1],a0),pyP3(b[0],b[1],a1),col);};
  faja(0,0.2,n0,n1,"pint",C.cielo);faja(0.85,1,n0,n1,"pint",C.cielo);
  for(let i=0;i<N;i++){const a=n0+p*i;faja(0.2,0.85,a,a+g,"pint",C.cielo);faja(0.2,0.85,a+p-g,a+p,"pint",C.cielo);faja(0.2,0.85,a+g,a+p-g,"glass",C.vidrio);
    // costilla blanca que sigue la sección
    const q=[f(0),[ea,yt],[eb,yt],[e1,T]];for(let k=0;k<3;k++)aseg("lac",pyP3(q[k][0],q[k][1]-0.12,a),pyP3(q[k+1][0],q[k+1][1]-0.12,a),0.2,C.blanco);}
  pyBC("memb",ea,n0,eb,n1,yt,yt+0.15,C.techo,8);pyPlano("pint",ea,n0,eb,n1,yt,false,C.cielo);
  lq("pint",pyP3(eb,yt,n1),pyP3(eb,yt,n0),pyP3(e1,T,n0),pyP3(e1,T,n1),C.cielo);
  for(const n of [n0,n1])lq("pint",pyP3(e0,T,n),pyP3(e1,T,n),pyP3(eb,yt,n),pyP3(ea,yt,n),C.cielo);
  for(let i=0;i<3;i++){const y=T+(yt-T)*(i+0.5)/3;pyCol(e0+(ea-e0)*i/3,n0,e0+(ea-e0)*(i+1)/3,n1,y-0.2,y);pyCol(e1-(e1-eb)*(i+1)/3,n0,e1-(e1-eb)*i/3,n1,y-0.2,y);}}
function pumayClima(e,n,y){const C=PYC;pyBC("met",e,n,e+1.8,n+1.1,y,y+1.1,C.zinc);pyB("dark",e+0.2,n+1.1,e+1.6,n+1.12,y+0.2,y+0.95,C.oscuro);acylL("met",pyX(e+0.9),y+1.1,pyZ(n+0.55),0.4,0.03,10,C.oscuro,true);}
/* ---- de lejos: vidrios con interior simulado y fondos oscuros tras las entradas (se ocultan al cargar el detalle) ---- */
function pumayLejos(){const S=PY_S,E=PY_E;let sd=1;
  for(const [a0,a1] of [[-131.4,-125.9],[-118.1,-115.1],[-114.5,-110.1],[-108.8,-107.2],[-106.1,-101.1],[-100.1,-91.7],[-91.1,-86.75],[-86.25,-82.5],[-81.8,-70.6],[-59.1,-54]])pyVidrioFalso("s",S+0.1,a0,a1,0.45,3.5,5,sd++);
  pyVidrioFalso("s",42.5,-50.7,-39,0.45,3.5,6,sd++);pyVidrioFalso("s",42.5,-50.5,-39.5,5.3,7.1,6,sd++);pyVidrioFalso("e",-51.1,35.5,41.5,0.45,3.5,6,sd++);
  for(const [a0,a1] of [[46.6,51.7],[62.9,66.5],[67.1,71.5],[72.1,80.4],[86.3,90.9],[91.3,95.5],[96.1,99.2]])pyVidrioFalso("e",E-0.1,a0,a1,0.45,3.5,5,sd++);
  pyVidrioFalso("e",E-0.1,46.8,77.6,5.3,7.1,7,sd++);pyVidrioFalso("e",E-0.1,96.3,99,5.4,7.2,7,sd++);
  // fondos oscuros de las entradas abiertas (galería, hall sur-oriente, pasillos de Pajaritos)
  const F=C3(0x0d0e10);pyB("dark",-125.6,S+8,-118.4,S+8.1,0.15,4.6,F);pyB("dark",-67.3,S+6,-62.3,S+6.1,0.15,3.6,F);
  pyB("dark",E-8,52,E-7.9,62.6,0.15,3.8,F);pyB("dark",E-8,80.7,E-7.9,86,0.15,3.8,F);
}
/* ---- detalle (interior): se arma al acercarse, por partes ---- */
function* pumayDetalle(b){
  pyFr();PY=0;
  // pisos: terrazo en pasillos (con cenefas de granito), cerámica en locales; colisión de losa
  pyCol(PY_W,PY_S,PY_E,PY_N,0,PY_F1);
  pyPlano("pybal",PY_W+0.3,PY_S+0.3,PY_E-0.3,PY_N-0.3,PY_F1+0.002,true,PYC.terrazo);
  pyPlano("pybal",-51,PY_S+0.3,PY_E-0.3,42.4,PY_F1+0.008,true,C3(0x77716a)); // la terraza a cielo abierto: el mismo piso, con la lluvia y el barro de años
  for(const [e0,n0,e1,n1] of [[-51,PY_S+0.2,PY_E-0.2,PY_S+0.36],[PY_E-0.36,PY_S+0.36,PY_E-0.2,42.4]])pyB("conc",e0,n0,e1,n1,PY_F1-0.05,PY_F1+0.016,C3(0x4b4841)); // solerilla que remata la terraza contra la vereda
  for(const [id,e0,n0,e1,n1] of PY_L1)pyPlano("pybal",e0+0.05,n0+0.05,e1-0.05,n1-0.05,PY_F1+0.006,true,C3(0xd8d4cc));
  for(const [e0,n0,e1,n1] of [[-125.3,34.3,-118.7,80.4],[-131.7,81,-37.3,85.7],[-67.1,46,-62,80.4],[-61.7,52.3,-37.3,62.3]])pumayCenefa(e0,n0,e1,n1,PY_F1+0.004);
  yield;pyFr();
  // losa del segundo piso: canto blanco hacia los vacíos, cara inferior de cielo
  for(const [e0,n0,e1,n1] of PY_PISO2){pyBC("conc",e0,n0,e1,n1,PY_LOSA,PY_F2,PYC.blanco,4|8);pyPlano("pint",e0,n0,e1,n1,PY_LOSA,false,PYC.cielo);
    const enL2=PY_L2.some(l=>e0>=l[1]-0.01&&e1<=l[3]+0.01&&n0>=l[2]-0.01&&n1<=l[4]+0.01);pyPlano(enL2?"pybal":"pyter",e0,n0,e1,n1,PY_F2+0.003,true,enL2?C3(0xd8d4cc):PYC.terrazo);}
  yield;pyFr();
  // barandas de vidrio en los bordes de los vacíos del segundo piso
  // ojo: ninguna cruza la llegada de una mecánica; a cada lado de la llegada sí va un paño corto
  for(const [e0,n0,e1,n1] of [[-110,81.5,-100.5,81.5],[-98,81.5,-70.5,81.5],[-110,85,-100.5,85],[-98,85,-70.5,85],[-48,81.5,-39,81.5],[-48,85,-39,85],
    [-68.4,44.7,-61.1,44.7],[-100,50,-91,50],[-100,52.6,-91,52.6],[-105.4,77.5,-102.1,77.5],[-67.6,69,-64.2,69],[-67.6,76.3,-64.2,76.3]])pumayBaranda(e0,n0,e1,n1);
  for(const [e,n0,n1] of [[-110,81.5,85],[-98,81.5,85],[-39,81.5,85],[-67.6,69,76.3],[-64.2,69,76.3],[-100,50,52.6],
    [-100.5,81.5,82.3],[-100.5,83.9,85],[-70.5,81.5,82.3],[-70.5,83.9,85],[-48,81.5,82.3],[-48,83.9,85]])pumayBaranda(e,n0,e,n1);
  yield;pyFr();
  // muros interiores de los locales (tabiques de 15 cm) y frentes: vitrina, cortina metálica o local abierto
  for(const [piso,lista] of [[PY_F1,PY_L1],[PY_F2,PY_L2]]){for(const L of lista){pumayTabiques(L,piso);}yield;pyFr();}
  pumayMultiMuros();
  // cara interior de los muros exteriores: pintura blanca
  const bl=C3(0xe6e3dd);pyCara("pint","s",PY_N-0.305,PY_W+0.3,PY_E-0.3,PY_F1,PY_TECHO-0.3,bl);pyCara("pint","e",PY_W+0.305,PY_S+0.3,80.7,PY_F1,PY_LOSA,bl);pyCara("pint","e",PY_W+0.305,80.7,PY_N-0.3,PY_F1,PY_TECHO-0.3,bl);pyCara("pint","n",PY_S+0.305,-118.4,-70.2,PY_F2,PY_TECHO-0.3,bl);
  // mecánicas y escalas
  for(const m of PY_MEC)pumayMecanica(m);yield;pyFr();
  for(const s of PY_ESC)pumayEscala(s);
  // ascensores: puertas de acero cerradas en ambos pisos
  for(const y of [PY_F1,PY_F2]){pyBC("met",-108.9,74.1,-105.4,77.4,y,y+(y>1?4.1:4.6),PYC.zinc);pyB("cromo",-108.2,77.4,-106.1,77.45,y,y+2.2,C3(0xb8bcbf));}
  pyBC("met",-55,64.4,-52.9,66.72,PY_F1,PY_LOSA,PYC.zinc);
  yield;pyFr();
  // decoración del atrio: muro negro con jardineras colgantes, lámparas de mimbre, plantas en maceteros y bancas
  pumayAtrio();yield;pyFr();
  // luces de emergencia tenues (la ciudad está sin corriente)
  for(const [e,n,y] of [[-122,45,4],[-122,70,4],[-100,83,9],[-85,83,9],[-70,83,9],[-50,57,3.6],[-65,40,8],[-64,70,4],[-95,55,4],[-85,66,9],[-55,90,4]])alit(0xffd6a0,pyX(e),y,pyZ(n),0.35);
  PY=0;
}
// muros propios de la multitienda (los demás los ponen los locales vecinos) y cielos de la galería
// mampara: vidrio con perfiles negros cada 1,5 m, franja esmerilada a la altura de la vista y acceso abierto con dintel azul y antenas
function pumayMampara(s,c,a0,a1,ac){const y=PY_F2,yt=PY_TECHO-0.3,ne=C3(0x17181a),az=C3(0x2b62c4),
  B=(k,b0,b1,h0,h1,g,col,co)=>{const f=co?pyBC:pyB;if(s==="n")f(k,b0,c-g,b1,c+g,h0,h1,col);else f(k,c-g,b0,c+g,b1,h0,h1,col);};
  for(const [b0,b1] of [[a0,ac[0]],[ac[1],a1]]){B("glass",b0,b1,y+0.12,yt-0.08,0.015,PYC.vidrio,true);B("met",b0,b1,y,y+0.12,0.05,ne,true);B("met",b0,b1,y+2.9,y+2.97,0.04,ne);B("lac",b0,b1,y+1.2,y+1.32,0.018,C3(0xdfe6ea));
    const n=Math.max(1,Math.round((b1-b0)/1.5));for(let i=0;i<=n;i++){const a=Math.min(b1-0.06,b0+(b1-b0)*i/n);B("met",a,a+0.06,y,yt,0.05,ne);}}
  B("met",a0,a1,yt-0.1,yt,0.06,ne);B("lac",ac[0]-0.1,ac[1]+0.1,y+2.9,y+3.75,0.14,az,true);B("lac",ac[0]+0.15,ac[1]-0.15,y+3.05,y+3.6,0.15,C3(0x3a74d8));B("glass",ac[0],ac[1],y+3.75,yt-0.1,0.015,PYC.vidrio,true);
  for(const a of [ac[0]+0.12,(ac[0]+ac[1])/2,ac[1]-0.17])B("plas",a,a+0.05,y,y+1.55,0.3,C3(0xd8dadc),true);}
function pumayMultiMuros(){const col=C3(0xe6e3dd),t=0.075,neg=PYC.oscuro;
  // piso 1: costado al pasillo norte-sur con la entrada oriente, remate hacia el hall y bajo la escala
  pyMuro("pint","e",-67.4+t,45.7,74.1,PY_F1,PY_LOSA,[[55,64,PY_F1,3.6]],col,0.15);pyB("lac",-67.3,55,-67.2,64,3.2,PY_LOSA,neg);
  pyBC("pint",-70.2,45.7-t,-67.4,45.7+t,PY_F1,PY_LOSA,col);pyBC("pint",-105.4,74.1-t,-102.1,74.1+t,PY_F1,PY_LOSA,col);
  // piso 2: costado oriente sobre el hall y el pasillo, con entrada amplia
  pyMuro("pint","e",-70.2+t,34,60,PY_F2,PY_TECHO-0.3,[[46,58,PY_F2,PY_TECHO-0.3]],col,0.15);
  // límite de la tienda en el 2.º piso, donde lo marca el plano: mamparas de vidrio de piso a cielo hacia el pasillo y hacia el hall
  pyBC("pint",-118.4,59.9,-112.5,60.05,PY_F2,PY_TECHO-0.3,col);pumayMampara("n",60,-112.5,-70.2,[-92,-87]);pumayMampara("e",-70.2,46,58,[50,54]);
  // cielos de los locales de la galería que no tienen segundo piso encima
  for(const [e0,n0,e1,n1] of [[-132,34,-125.6,80.7],[-118.4,60,-112.5,80.7]]){pyBC("conc",e0,n0,e1,n1,PY_LOSA,PY_F2,PYC.blanco,8);pyPlano("pint",e0,n0,e1,n1,PY_LOSA,false,PYC.cielo);}}
function pumayCenefa(e0,n0,e1,n1,y){const c=C3(0xb8b5b0),w=0.45;pyPlano("pygra",e0,n0,e1,n0+w,y,true,c);pyPlano("pygra",e0,n1-w,e1,n1,y,true,c);pyPlano("pygra",e0,n0,e0+w,n1,y,true,c);pyPlano("pygra",e1-w,n0,e1,n1,y,true,c);}
// baranda de las fotos: zócalo de granito, paños de vidrio casi sin montantes y pasamanos grueso de acero
function pumayBaranda(e0,n0,e1,n1){const y=PY_F2,h=1.05,ac=C3(0xb4b2ac),g=C3(0xb8b5b0),hz=Math.abs(n1-n0)<1e-3,L=hz?e1-e0:n1-n0;
  const B=(a0,a1,w,y0,y1,k,col)=>hz?pyB(k,e0+a0,n0-w,e0+a1,n0+w,y0,y1,col):pyB(k,e0-w,n0+a0,e0+w,n0+a1,y0,y1,col);
  B(0,L,0.13,y-0.02,y+0.14,"pygra",g);B(0,L,0.012,y+0.14,y+h,"glass",PYC.vidrio);B(0,L,0.045,y+h-0.02,y+h+0.06,"cromo",ac);
  const n=Math.max(1,Math.round(L/1.8));for(let i=0;i<=n;i++){const a=Math.min(L-0.02,L*i/n);B(a,a+0.02,0.02,y+0.14,y+h,"cromo",ac);}
  if(hz)pyCol(e0,n0-0.05,e1,n0+0.05,y,y+h+0.05);else pyCol(e0-0.05,n0,e0+0.05,n1,y,y+h+0.05);}
// ventanales de la fachada que un tabique tapaba por detrás (se veían como paños crema, ciegos): [lado, línea, desde, hasta, abajo, arriba]
const PY_LUZ=[["s",42.4,-50.5,-39.5,5.2,7.2]];
// tabiques y frente de un local; los frentes a la calle ya están en la fachada (allí solo se pone el vidrio real)
function pumayTabiques(L,piso){const [id,e0,n0,e1,n1,front,rubro]=L;if(rubro.startsWith("multi"))return;const alto=piso>1?(e0>=-61.7&&n0<85?PY_ALA-0.3:PY_TECHO-0.3)-piso:PY_LOSA-piso,y1=piso+alto,t=0.075,col=C3(0xe6e3dd);
  const calle={s:n0<=PY_S+0.01,n:n1>=PY_N-0.01,e:e1>=PY_E-0.01,w:e0<=PY_W+0.01};
  const lados={s:[e0,e1,n0],n:[e0,e1,n1],e:[n0,n1,e1],w:[n0,n1,e0]};
  for(const s of "snew"){if(calle[s])continue;const [a0,a1,c]=lados[s];
    if(s===front){pumayFrente(s,c,a0,a1,piso,y1,rubro,id,L[7]);continue;}
    const P=(b0,b1,h0,h1)=>s==="s"||s==="n"?pyBC("pint",b0,c-t,b1,c+t,h0,h1,col):pyBC("pint",c-t,b0,c+t,b1,h0,h1,col),h=PY_LUZ.find(q=>q[0]===s&&Math.abs(q[1]-c)<0.01&&piso<q[4]&&q[5]<y1);
    if(h){P(a0,h[2],piso,y1);P(h[3],a1,piso,y1);P(h[2],h[3],piso,h[4]);P(h[2],h[3],h[5],y1);}else P(a0,a1,piso,y1);}
}
// frente hacia el pasillo, como en las fotos: pilastras con zócalo de granito y negro arriba, dintel negro, letrero de caja de luz
// del color de la tienda (en blanco), vitrina de piso a dintel con perfil de aluminio, tarima con productos, puerta de vidrio y cortina de tablillas
const PY_LETRA={farmacia:0x2fa35a,joyeria:0x1a1a1e,relojeria:0x2a2430,optica:0x2a7ab0,ropa_mujer:0xf0ede6,ropa_hombre:0x22303e,ropa_ninos:0xf0b030,bebe:0xe8c8d8,lenceria:0x2a6ad0,calzado:0xc83028,
  deportes:0x202226,telefonia:0x6a2a9a,electronica:0x2a5aa0,belleza:0xd0206a,peluqueria:0xe8e4dc,libreria:0x2f7a48,cafeteria:0x3a2a20,donas:0xe86a2a,comida_rapida:0xb8282a,jugueteria:0xe8a020,cambio:0xe8d020,salud:0x2a9aa8,dental:0x3ab0a8,caja_comp:0x2a6ab8};
function pumayFrente(s,c,a0,a1,piso,y1,rubro,id,color){const R=aRand(id.length*977+Math.round(a0*7)),C=PYC,neg=C.oscuro,o=s==="s"||s==="w"?-1:1,yv=piso+2.75,ys=Math.min(y1,piso+3.65),al=C3(0xa8acb0);
  const B=(b0,b1,h0,h1,p0,p1,k,col,co)=>{if(b1-b0<0.02||h1-h0<0.005)return;const q0=c+o*p0,q1=c+o*p1;if(s==="s"||s==="n"){pyB(k,b0,Math.min(q0,q1),b1,Math.max(q0,q1),h0,h1,col);if(co)pyCol(b0,Math.min(q0,q1),b1,Math.max(q0,q1),h0,h1);}
    else{pyB(k,Math.min(q0,q1),b0,Math.max(q0,q1),b1,h0,h1,col);if(co)pyCol(Math.min(q0,q1),b0,Math.max(q0,q1),b1,h0,h1);}};
  const sinLetra=rubro==="banos"||rubro==="bodega"||rubro==="vacio",b0=a0+0.35,b1=a1-0.35,L=b1-b0;
  for(const [x0,x1] of [[a0,b0],[b1,a1]]){B(x0,x1,piso,piso+1.1,-0.08,0.16,"pygra",C3(0xb8b5b0),true);B(x0,x1,piso+1.1,y1,-0.08,0.13,"lac",neg,true);}
  B(b0,b1,yv,y1,-0.08,0.05,"lac",neg,true);B(a0,a1,ys,ys+0.09,0.05,0.2,"lac",C.blanco,false);
  if(!sinLetra){const col=C3(color||PY_LETRA[rubro]||0xe8e4dc),w0=b0+0.06,w1=b1-0.06;B(w0,w1,yv+0.08,ys-0.08,0.05,0.2,"met",al,false);B(w0+0.05,w1-0.05,yv+0.13,ys-0.13,0.2,0.206,"lac",col,false);
    const cl=mallTinta(col),m=(w0+w1)/2,yc=(yv+ys)/2; // el rubro en palabras: frentes-mall.js
    if(rubro==="farmacia"||rubro==="salud"||rubro==="dental"){const k=w1-w0>2.6?w0+0.45:m;B(k-0.22,k+0.22,yc-0.07,yc+0.07,0.207,0.212,"lac",cl,false);B(k-0.07,k+0.07,yc-0.22,yc+0.22,0.207,0.212,"lac",cl,false);if(k<m)mallLetra(s,c,0.206,w0+0.75,w1-0.1,yc,rubro,cl);}
    else{const n=3+Math.floor(R()*4);for(let i=0;i<n*2;i++)R();mallLetra(s,c,0.206,w0+0.1,w1-0.1,yc,rubro,cl);}}
  const est=rubro==="vacio"||rubro==="banos"?0:R(),pw=Math.min(1.8,L*0.5),pc=b0+L*(L>6?0.5:0.3+R()*0.4),p0=Math.max(b0,pc-pw/2),p1=Math.min(b1,pc+pw/2);
  const cortina=yc=>{B(b0,b1,yc,yv,0.06,0.1,"pycor",C3(0x9a9da0),true);B(b0,b1,yc-0.07,yc,0.04,0.13,"met",al,false);for(const x of [b0,b1-0.05])B(x,x+0.05,piso,yv,0.02,0.14,"met",al,false);};
  if(est===0)return;
  if(est>=0.84){cortina(piso+0.07);return;}
  for(const [x0,x1] of [[b0,p0],[p1,b1]]){if(x1-x0<0.15)continue;
    B(x0,x1,piso,yv,0.02,0.035,"glass",C.vidrio,true);B(x0,x1,piso,piso+0.12,0,0.07,"met",al,false);B(x0,x1,yv-0.06,yv,0,0.07,"met",al,false);
    const n=Math.max(1,Math.round((x1-x0)/1.3));for(let i=0;i<=n;i++){const x=Math.min(x1-0.04,x0+(x1-x0)*i/n);B(x,x+0.04,piso,yv,0,0.07,"met",al,false);}
    // tarima de exhibición detrás del vidrio, con bloques de altura distinta, y afiches pegados por dentro
    B(x0+0.05,x1-0.05,piso,piso+0.3,-0.55,-0.04,"lac",C.blanco,false);const col=C3(color||PY_LETRA[rubro]||0x8a8a8a);
    for(let x=x0+0.15;x<x1-0.4;x+=0.5+R()*0.4)if(R()<0.75){R();R();mallCosa(s,c,x+0.16,piso+0.3,rubro,col);}
    if(x1-x0>1.2&&R()<0.55){const x=x0+0.15+R()*(x1-x0-1.0);pyAfic(s,c,x,piso+1.2,0.66,0.88,0.012);}}
  // puerta: marco, travesaño y una hoja de vidrio abierta hacia adentro
  for(const x of [p0,p1-0.05])B(x,x+0.05,piso,yv,-0.01,0.08,"met",al,false);B(p0,p1,piso+2.2,piso+2.26,0,0.07,"met",al,false);B(p0,p1,piso+2.26,yv,0.02,0.035,"glass",C.vidrio,false);
  B(p0+0.05,p0+0.08,piso+0.02,piso+2.18,-0.9,-0.02,"glass",C.vidrio,false);B(p0+0.04,p0+0.09,piso+0.9,piso+1.25,-0.84,-0.8,"cromo",C3(0xc0c4c8),false);
  if(est>=0.66)cortina(piso+1.45+R()*0.9);}
// mecánica: peldaños de 0,25 m (colisión escalonada), faldón negro, baranda de vidrio y pasamanos
function pumayMecanica(m){const [e0,n0,e1,n1,dir]=m,h=PY_F2-PY_F1,N=20,C=PYC;
  const larg=dir==="n"?n1-n0:e1-e0,paso=larg/N;
  for(let i=0;i<N;i++){const y=PY_F1+h*(i+1)/N;
    if(dir==="e"){const a=e0+paso*i;pyBC("met",a,n0+0.12,a+paso,n1-0.12,y-0.25,y,C3(0x6a6c6e),8);}
    else if(dir==="w"){const a=e1-paso*(i+1);pyBC("met",a,n0+0.12,a+paso,n1-0.12,y-0.25,y,C3(0x6a6c6e),8);}
    else{const a=n0+paso*i;pyBC("met",e0+0.12,a,e1-0.12,a+paso,y-0.25,y,C3(0x6a6c6e),8);}}
  // costados: faldón negro inclinado, vidrio y pasamanos
  const lado=(q)=>{const P=dir==="n"?(t,y)=>pyP3(q,y,n0+(n1-n0)*t):dir==="e"?(t,y)=>pyP3(e0+(e1-e0)*t,y,q):(t,y)=>pyP3(e1-(e1-e0)*t,y,q);
    lq("lac",P(0,PY_F1-0.1),P(1,PY_F2-0.75),P(1,PY_F2+0.3),P(0,PY_F1+0.3),C.oscuro);lq("met",P(0,PY_F1+0.3),P(1,PY_F2+0.3),P(1,PY_F2+0.36),P(0,PY_F1+0.36),C3(0xb8bcbf));lq("glass",P(0,PY_F1+0.35),P(1,PY_F2+0.35),P(1,PY_F2+1.0),P(0,PY_F1+1.0),C.vidrio);
    aseg("met",P(-0.03,PY_F1+1.0),P(1.03,PY_F2+1.0),0.07,C3(0x111111));};
  if(dir==="n"){lado(e0+0.06);lado(e1-0.06);}else{lado(n0+0.06);lado(n1-0.06);}
  // vientre inclinado bajo la mecánica
  if(dir==="n")lq("lac",pyP3(e0,PY_F1-0.1,n0),pyP3(e1,PY_F1-0.1,n0),pyP3(e1,PY_F2-0.75,n1),pyP3(e0,PY_F2-0.75,n1),C.oscuro);
  else{const a=dir==="e"?[e0,e1]:[e1,e0];lq("lac",pyP3(a[0],PY_F1-0.1,n0),pyP3(a[1],PY_F2-0.75,n0),pyP3(a[1],PY_F2-0.75,n1),pyP3(a[0],PY_F1-0.1,n1),C.oscuro);}}
// escala fija de hormigón con pasamanos
function pumayEscala(s){const [e0,n0,e1,n1,dir]=s,h=PY_F2-PY_F1,N=25,C=PYC;
  for(let i=0;i<N;i++){const y=PY_F1+h*(i+1)/N;if(dir==="s"){const a=n1-(n1-n0)*(i+1)/N;pyBC("conc",e0+0.1,a,e1-0.1,a+(n1-n0)/N,y-0.2,y,C.terrazo,8);}
    else{const a=n0+(n1-n0)*i/N;pyBC("conc",e0+0.1,a,e1-0.1,a+(n1-n0)/N,y-0.2,y,C.terrazo,8);}}
  for(const e of [e0+0.05,e1-0.05])aseg("met",dir==="s"?pyP3(e,PY_F1+0.9,n1):pyP3(e,PY_F1+0.9,n0),dir==="s"?pyP3(e,PY_F2+0.9,n0):pyP3(e,PY_F2+0.9,n1),0.05,C3(0x222222));}
// muro negro con jardineras de madera junto a la mecánica del hall, rejas negras con lámparas de mimbre y enredaderas, plantas y bancas
const pyVerde=(e,n,y,w,h,R,cuelga)=>{for(let i=0;i<2;i++){const a=R()*1.2+i*1.57,dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2,k=Math.floor(R()*4),u=(k&1)*0.5,v=(k>>1)*0.5,f=0.8+R()*0.4;
  lq("hoja",pyP3(e-dx,y,n-dz),pyP3(e+dx,y,n+dz),pyP3(e+dx,y+h,n+dz),pyP3(e-dx,y+h,n-dz),[f,f,f],null,cuelga?[u,v+0.5,u+0.5,v]:[u,v,u+0.5,v+0.5]);}};
function pyLampara(e,n,y,yt,R){const c=C3(mlPick(R,[0xb4702e,0xc88a44,0x7a4a26])),s=0.8+R()*0.45; // campana de mimbre de ~70 cm con la ampolleta tenue adentro
  aseg("met",pyP3(e,y+0.6*s,n),pyP3(e,yt,n),0.015,C3(0x141416));
  LT("wood",pyX(e),PY+y,pyZ(n),[[0.3*s,0],[0.38*s,0.12*s],[0.36*s,0.32*s],[0.22*s,0.52*s],[0.07*s,0.6*s]],c,{seg:12});LT("lamp",pyX(e),PY+y+0.2*s,pyZ(n),[[0.02,0],[0.07,0.06],[0.05,0.13],[0.02,0.16]],C3(0xffb050),{seg:6});
  for(const t of [0.12,0.32])LT("wood",pyX(e),PY+y+t*s,pyZ(n),[[0.385*s,-0.015],[0.395*s,0],[0.385*s,0.015]],cmul(c,0.6),{seg:12});}
// reja negra colgada con malla, n lámparas y enredaderas
function pyReja(e0,n0,e1,n1,y,R,nl){const neg=C3(0x141416),g=0.05;for(let i=0;i<=4;i++){const n=n0+(n1-n0)*i/4;aseg("met",pyP3(e0,y,n),pyP3(e1,y,n),g,neg);}for(let i=0;i<=3;i++){const e=e0+(e1-e0)*i/3;aseg("met",pyP3(e,y,n0),pyP3(e,y,n1),g,neg);}
  for(const e of [e0,e1])for(const n of [n0,n1])aseg("met",pyP3(e,y,n),pyP3(e,11.9,n),0.03,neg);
  pyPlano("reja",e0,n0,e1,n1,y+0.03,false,C3(0x3a3c3e));
  for(let i=0;i<nl;i++)pyLampara(e0+0.5+R()*(e1-e0-1),n0+(n1-n0)*(i+0.5)/nl,y-1.1-R()*1.3,y,R);
  for(let i=0;i<nl+3;i++){const e=e0+R()*(e1-e0),n=n0+R()*(n1-n0),h=0.5+R()*0.45;for(let k=0;k<2;k++)pyVerde(e,n,y-h*(k+1)*0.85,0.34,h,R,true);}}
// macetero redondo estriado gris oscuro con hojas grandes
function pyMacetero(e,n,y,R){LT("plas",pyX(e),PY+y,pyZ(n),[[0,0],[0.24,0],[0.33,0.5],[0.3,0.5],[0.29,0.44],[0,0.44]],C3(0x34363a),{seg:14});pyCol(e-0.3,n-0.3,e+0.3,n+0.3,y,y+0.5);
  for(let i=0;i<3;i++)pyVerde(e+(R()-0.5)*0.2,n+(R()-0.5)*0.2,y+0.4,0.95+R()*0.35,0.8+R()*0.6,R,false);}
function pumayCostado(e,n0,n1){const al=C3(0xa8acb0),neg=C3(0x1c1d20),N=Math.round((n1-n0)/3.3),p=(n1-n0)/N,y=PY_F2;
  pyB("lac",e,n0,e+0.1,n1,y+3.2,PY_TECHO-0.3,neg);
  for(let i=0;i<=N;i++){const n=Math.max(n0,Math.min(n1-0.5,n0+p*i-0.25));pyB("pygra",e,n,e+0.2,n+0.5,y,y+1.1,C3(0xb8b5b0));pyB("lac",e,n,e+0.17,n+0.5,y+1.1,y+3.2,neg);}
  for(let i=0;i<N;i++){const a=n0+p*i+0.25,b=n0+p*(i+1)-0.25;pyB("porc",e,a,e+0.03,b,y+0.1,y+2.5,C3(0x3a4248));pyB("lac",e,a,e+0.08,b,y+2.5,y+3.2,C3([0xd8a83a,0x7a4a3a,0xe8e0d0,0x3a6a8a][i%4]));
    for(const n of [a,(a+b)/2-0.03,b-0.06])pyB("met",e,n,e+0.08,n+0.06,y,y+2.5,al);for(const h of [0,2.44])pyB("met",e,a,e+0.08,b,y+h,y+h+0.08,al);}}
function pumayAtrio(){const C=PYC,neg=C3(0x17181a),mad=C3(0x9a7448),R=aRand(4117),ew=PY_CL[0];
  // muro negro de doble altura (cara oriente del muro poniente del hall)
  pyCara("stuc","e",ew+0.1,34.3,44.7,PY_F1,PY_TECHO-0.3,neg);pyCara("stuc","e",ew+0.1,44.7,46,PY_F2,PY_TECHO-0.3,neg);
  const yMec=n=>PY_F1+(PY_F2-PY_F1)*Math.max(0,Math.min(1,(n-36)/8.7));
  for(let k=0;k<4;k++){const a=35+k*2.45,w=2.0;for(const x of [a-0.05,a+w])pyB("met",ew+0.1,x,ew+0.14,x+0.04,yMec(a+w)+2.3,9.2,neg);
    for(let y=yMec(a+w)+2.5+(k&1)*0.35;y<8.9;y+=1.3){pyB("wood",ew+0.12,a,ew+0.42,a+w,y,y+0.26,mad);pyB("lamp",ew+0.2,a+0.08,ew+0.24,a+w-0.08,y-0.025,y-0.01,C3(0x8a6a3a));
      for(let n=a+0.15;n<a+w;n+=0.28)pyVerde(ew+0.27,n,y+0.2,0.42,0.36+R()*0.14,R,false);for(let i=0;i<3;i++)pyVerde(ew+0.43,a+0.2+R()*(w-0.4),y-0.3-R()*0.2,0.26,0.5,R,true);}}
  pumayCostado(ew+0.08,64,77.4);
  // rejas con lámparas: hall y pasillo norte-sur
  for(const [n0,n1,nl] of [[37.5,44,7],[49,54,4],[57,62,4],[69,76,7]])pyReja(-68,n0,-63.6,n1,9.9,R,nl);
  // café del primer piso de la galería: pérgola de madera con lámparas, frente de tablas y mesitas
  for(const n of [53,58])for(const e of [-123.2,-120.8])pyB("wood",e,n,e+0.1,n+0.1,PY_F1,2.75,mad);for(const e of [-123.2,-120.8])pyB("wood",e,53,e+0.1,58.1,2.75,2.87,mad);
  for(let n=53;n<58.1;n+=0.5)pyB("wood",-123.4,n,-120.5,n+0.05,2.87,2.95,mad);for(const n of [54,55.5,57])pyLampara(-122,n,1.95,2.8,R);
  pyBC("wlat",-123.2,52.9,-120.7,53.02,PY_F1,PY_F1+1.0,mad);for(let e=-123;e<-120.8;e+=0.45)pyVerde(e,52.95,PY_F1+0.98,0.36,0.28,R,false);
  const mesa=(e,n,y)=>{CY("lac",pyX(e),PY+y+0.72,pyZ(n),0.34,0.03,neg,14);CY("met",pyX(e),PY+y,pyZ(n),0.03,0.72,neg,6);CY("met",pyX(e),PY+y,pyZ(n),0.22,0.02,neg,10);pyCol(e-0.25,n-0.25,e+0.25,n+0.25,y,y+0.75);
    for(const d of [-0.62,0.62]){pyB("wood",e+d-0.19,n-0.19,e+d+0.19,n+0.19,y+0.44,y+0.47,mad);for(const a of [-0.17,0.14])for(const b of [-0.17,0.14])pyB("met",e+d+a,n+b,e+d+a+0.03,n+b+0.03,y,y+0.44,neg);const q=d<0?e+d-0.19:e+d+0.16;pyB("met",q,n-0.18,q+0.03,n+0.18,y+0.62,y+0.86,neg);}};
  for(const n of [54.2,55.5,56.9])mesa(-122,n,PY_F1);for(const [e,n] of [[-66.6,57.4],[-64.4,56],[-66.6,54.4],[-64.4,52.9]])mesa(e,n,PY_F2);
  for(const [e,n,y] of [[-119.4,50,PY_F1],[-124.7,66,PY_F1],[-119.4,76,PY_F1],[-95,83.1,PY_F1],[-67,79.6,PY_F1],[-69.6,68,PY_F2],[-62.3,68.2,PY_F2],[-69.6,62.2,PY_F2],[-112,80.6,PY_F2],[-97.2,80.6,PY_F2],[-84,86.4,PY_F2],[-62.4,47,PY_F2]])pyMacetero(e,n,y,R);
  for(const [e,n,y] of [[-122.4,68,PY_F1],[-93,83.1,PY_F1],[-63,84.5,PY_F2],[-66,64.8,PY_F2],[-90,80.4,PY_F2]]){pyBC("wood",e-0.9,n-0.22,e+0.9,n+0.22,y+0.4,y+0.46,mad);for(const d of [-0.75,0.67])pyB("met",e+d,n-0.2,e+d+0.08,n+0.2,y,y+0.4,neg);}
  // gabinetes rojos de la red contra incendios
  for(const [n,y] of [[66.2,PY_F2],[63.2,PY_F2]])pyB("lac",-61.95,n,-61.78,n+0.65,y+1.2,y+1.95,C3(0xc0241e));
  for(const [e,n] of [[-118,85.2],[-62.2,62.8],[-125,44]])pyBC("met",e,n,e+0.4,n+0.4,PY_F1,PY_F1+0.95,C3(0x5a5c5e));}
