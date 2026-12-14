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
  naranjo:C3(0xb8743a),blanco:C3(0xeceae6),vidrio:C3(0xa8c0cc),azul:C3(0x2b62c4),verde:C3(0x2fa35a),amarillo:C3(0xd8b45a),
  rojo:C3(0xc4283a),cafe:C3(0x6a5a4c),hormigon:C3(0xb5b0a6),terrazo:C3(0xe9e7e2),cenefa:C3(0x7d7c79),cielo:C3(0xf2f1ed),techo:C3(0x5d5f60)
};
/* ---- texturas propias, según las fotos: terrazo blanco de grano fino, granito gris moteado, baldosa crema de 40 cm, chapa y cortina de tablillas ---- */
(function(){const R=aRand(1177),C=(al,i,v,r,g,b)=>{al[i*4]=r*v;al[i*4+1]=g*v;al[i*4+2]=b*v;};
  ATS.pyter=1.2;ATX.pyter=mkTS(256,0.6,(S,al,hh,ro)=>{const n=tnoise(S,64,2,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),j=x<1||y<1,v=j?0.82:(n[i]>0.7?0.86:0.95)+(w-0.5)*0.07;C(al,i,v,240,239,234);hh[i]=j?0.3:0.5;ro[i]=0.2+w*0.06;}});
  ATS.pygra=0.8;ATX.pygra=mkTS(256,0.6,(S,al,hh,ro)=>{const n=tnoise(S,48,2,R),m=tnoise(S,96,1,R);for(let i=0;i<S*S;i++){const w=R(),v=n[i]>0.6?0.45:m[i]>0.62?1.1:0.82;C(al,i,v+(w-0.5)*0.16,214,210,204);hh[i]=0.5;ro[i]=0.28+w*0.08;}});
  ATS.pybal=1.6;ATX.pybal=mkTS(256,2,(S,al,hh,ro)=>{const n=tnoise(S,10,3,R),T=[];for(let k=0;k<16;k++)T.push(R());for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,j=(x&63)<1||(y&63)<1,w=R(),v=j?0.66:0.92+T[(y>>6)*4+(x>>6)]*0.05+(n[i]-0.5)*0.05+(w-0.5)*0.02;C(al,i,v,238,232,220);hh[i]=j?0.2:0.6;ro[i]=j?0.8:0.26;}});
  // tablillas horizontales: "pytab" (revestimiento gris de la fachada, 20 cm) y "pycor" (cortina metálica enrollable, 8 cm)
  const tab=n=>(S,al,hh,ro)=>{const P=S/n,m=tnoise(S,6,3,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,q=(y%P)/P,v=(q<0.1?0.5:0.86+0.12*Math.sin(q*Math.PI))+(m[i]-0.5)*0.12;C(al,i,v,232,232,232);hh[i]=q<0.1?0:0.4+0.6*Math.sin(q*Math.PI);ro[i]=0.5;}};
  ATS.pytab=1.6;ATX.pytab=mkTS(256,3,tab(8));ATS.pycor=0.64;ATX.pycor=mkTS(256,4,tab(8));
  Object.assign(ANS,{pyter:0.1,pygra:0.1,pybal:0.3,pytab:0.6,pycor:0.8});
})();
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
// escalas fijas: [e0,n0,e1,n1, sube hacia]
const PY_ESC=[[-105.4,74.1,-102.1,80.7,"s"]];
/* ---- registro (lo llama maipuReal en ?prueba=real) ---- */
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
  const SEC={},unidad=(e0,n0,e1,n1,fn)=>{const k=Math.floor(((e0+e1)/2-PY_W)/24)+":"+Math.floor(((n0+n1)/2-PY_S)/22),S=SEC[k]||(SEC[k]={e0,n0,e1,n1,f:[]});
    S.e0=Math.min(S.e0,e0);S.n0=Math.min(S.n0,n0);S.e1=Math.max(S.e1,e1);S.n1=Math.max(S.n1,n1);S.f.push(fn);};
  for(const [piso,lista] of [[PY_F1,PY_L1],[PY_F2,PY_L2]])for(const [id,e0,n0,e1,n1,front,rubro,color] of lista){
    const h=piso>1?(e0>=-61.7&&n0<85?PY_ALA-0.3:PY_TECHO-0.3)-piso:PY_LOSA-piso,bloq=PY_MEC.filter(m=>m[0]<e1&&m[2]>e0&&m[1]<n1&&m[3]>n0).map(m=>[m[0]-0.6,m[1]-0.6,m[2]+0.6,m[3]+0.6]);
    unidad(e0,n0,e1,n1,()=>mlLocal({...pyDentro(e0,n0,e1,n1),y:piso,h,front,rubro,color,bloq,seed:Math.round(117000+e0*13+n0*7+piso)}));}
  for(const [e,n,t,y] of PY_MODULOS)unidad(e-1,n-0.7,e+1,n+0.7,()=>{PY=y;PF={ou:pyX(e-1.0),ov:pyZ(n+0.7),k:0};mlModulo(t,aRand(Math.round(e*31+n)));});
  for(const k in SEC){const S=SEC[k],ub=duOf(pyX((S.e0+S.e1)/2),pyZ((S.n0+S.n1)/2),(S.e1-S.e0)/2,(S.n1-S.n0)/2,true);
    ub.blds.push({cx:pyX((S.e0+S.e1)/2),cz:pyZ((S.n0+S.n1)/2),W:S.e1-S.e0,D:S.n1-S.n0,face:"s",kind:"shop",op:[],lv:[],seed:117,noDet:false,
      gen:function*(){for(const fn of S.f){pyFr();fn();pyFr();PY=0;yield;}}});}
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
  const vanosS=[[-131.4,-125.9,0.15,3.6],[-125.6,-118.4,0.15,4.6],[-118.1,-115.1,0.15,3.6],[-114.5,-110.1,0.55,3.9],[-109.5,-106.5,0.15,2.6],[-106.1,-101.1,0.55,3.9],[-100.5,-86.8,0.15,3.6],[-86.2,-82.4,0.15,3.6],[-81.8,-70.5,0.15,3.6],[-70.2,-59.4,0.15,9.0],[-82.1,-70.2,8.6,PY_PAR+0.1]];
  pyMuro("conc","s",S,PY_W,-59.4,PY_F1-0.15,PY_PAR,vanosS,C.beige,0.3);pyMuro("conc","s",S,-59.4,-51,PY_F1-0.15,PY_ALA+0.2,[[-59.1,-51.3,0.15,3.6],[-59.1,-51.3,5.2,8.6]],C.blanco,0.3);
  // carpintería de las vitrinas de planta baja (puerta al centro)
  for(const [a0,a1] of [[-131.4,-125.9],[-118.1,-115.1],[-100.5,-86.8],[-86.2,-82.4],[-81.8,-70.5],[-59.1,-51.3]]){const m=(a0+a1)/2,pw=Math.min(1.8,(a1-a0)*0.4);pyVitrina("s",S,a0,a1,0.15,3.6,[m-pw/2,m+pw/2]);}
  pumayMultiFachada();
  // machones de granito entre vitrinas
  for(const e of [-131.7,-125.9,-118.4,-86.5,-82.1,-70.5])pyBC("marmol",e-0.3,S-0.18,e+0.3,S,0.15,3.6,C.granito);
  // bandeja oscura sobre vitrinas y alero
  pyB("lac",-100.8,S-0.08,-70.2,S,3.6,4.5,C.oscuro);pyBC("conc",-118.4,S-1.0,-70.2,S,4.5,4.8,C.oscuro);pyB("conc",-118.3,S-0.98,-70.3,S-0.02,4.44,4.5,C.techo);
  // bloque de la galería: muro beige alto y, abajo, marco oscuro corrido con tres afiches grandes; debajo, los paños de los locales
  pyB("stuc",PY_W,S-0.04,-115.1,S,7.8,PY_FRO,C.beige);pyMuro("conc","s",S,PY_W,-82.1,PY_PAR,PY_FRO,[],C.beige,0.3);pyBC("conc",PY_W,S+0.3,PY_W+0.3,S+4,PY_PAR,PY_FRO,C.beige);
  pyBC("met",-131.8,S-0.22,-115.3,S,4.65,7.8,C.oscuro);pyB("lac",-131.8,S-0.1,-125.6,S,3.6,4.65,C.oscuro);pyB("lac",-118.4,S-0.1,-115.3,S,3.6,4.65,C.oscuro);pyB("lac",-125.6,S-0.1,-118.4,S,3.5,4.65,C3(0x2a2b2e));
  for(const [e0,e1,col,c2] of [[-131.6,-126.5,0x8a8f94,0xb89a4a],[-126.3,-120.9,0xb8b0a4,0xa85a3a],[-120.7,-115.5,0x7a8086,0x50565c]]){pyB("lac",e0,S-0.25,e1,S-0.22,4.85,7.6,C3(col));pyB("lac",e0+0.5,S-0.26,e0+2.1,S-0.25,5.0,7.1,C3(c2));pyB("lac",e0+2.6,S-0.26,e1-0.4,S-0.25,6.5,7.0,C3(0xd8d4ca));pyB("lac",e0+2.6,S-0.26,e1-1.1,S-0.25,5.9,6.2,C3(0xd8d4ca));}
  pyB("lac",-131.5,S-0.16,-126.1,S-0.1,3.75,4.5,C3(0x3f8a52));pyB("lac",-118.2,S-0.16,-115.4,S-0.1,3.7,4.6,C3(0xa83a34));pyB("lac",-118.05,S-0.17,-115.55,S-0.16,3.85,4.45,C3(0xe4e0d8));
  // cajones inclinados de color sobre la multitienda, la farmacia, belleza y la farmacia del extremo
  const caj=[[-100.8,-96.05,C.verde],[-96.05,-91.3,C.verde],[-91.3,-86.7,C.amarillo],[-86.7,-82.1,C.amarillo],[-82.1,-76.15,C.rojo],[-76.15,-70.2,C.rojo]];
  for(const [e0,e1,col] of caj)pyCajon(e0,e1,col);
  // banda alta: revestimiento gris de tablillas horizontales, de la multitienda a belleza, con marco naranjo salido; arriba, estuco beige
  pyB("stuc",-115.1,S-0.04,-82.1,S,7.8,PY_FRO,C.beige);pyB("pytab",-114.8,S-0.1,-82.6,S-0.04,7.95,10.5,C3(0x6a6c70));
  for(const [e0,e1,y0,y1] of [[-115.1,-82.3,10.5,10.8],[-82.6,-82.3,7.95,10.5],[-115.1,-114.8,7.95,10.5]])pyB("lac",e0,S-0.35,e1,S-0.04,y0,y1,C.naranjo);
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
  // cajón azul: fondo azul al ras del muro y, delante, tres paños inclinados con los trazos blancos curvos
  const y0=5.05,y1=7.75,b=0.45,t=1.25,x0=-114.1,x1=-101.4,P=(e,v,d)=>pyP3(e,y0+(y1-y0)*v,S-b-(t-b)*v-(d||0)),T=[x0,-111.1,-104.6,x1];
  pyB("lac",-114.9,S-0.06,-100.7,S,4.95,7.85,cmul(az,0.8));
  for(let i=0;i<3;i++)lq("lac",P(T[i],0),P(T[i+1],0),P(T[i+1],1),P(T[i],1),i===1?az:cmul(az,1.08));
  lq("met",P(x0,1),P(x1,1),pyP3(x1,y1,S),pyP3(x0,y1,S),ne);lq("met",pyP3(x0,y0,S),pyP3(x1,y0,S),P(x1,0),P(x0,0),ne);
  {const A=pyP3(x0,y0,S),B=P(x0,0),D=P(x0,1),E=pyP3(x0,y1,S);lq("lac",A,B,D,E,cmul(az,0.7));const A2=pyP3(x1,y0,S),B2=P(x1,0),D2=P(x1,1),E2=pyP3(x1,y1,S);lq("lac",B2,A2,E2,D2,cmul(az,0.7));}
  for(const e of T)aseg("met",P(e,-0.04,0.05),P(e,1.1,0.05),0.09,ne);for(const v of [0,1])aseg("met",P(x0,v,0.04),P(x1,v,0.04),0.08,ne);
  const trazo=(pts)=>{for(let i=0;i<pts.length-1;i++){const [a,c]=pts[i],[d,f]=pts[i+1],dx=d-a,dy=(f-c)*(y1-y0),l=Math.hypot(dx,dy)||1,h=0.09,u=-dy/l*h,w=dx/l*h/(y1-y0);lq("lac",P(a-u,c-w,0.02),P(d-u,f-w,0.02),P(d+u,f+w,0.02),P(a+u,c+w,0.02),bl);}};
  const arco=(ce,cv,r,g0,g1)=>{const q=[];for(let i=0;i<=14;i++){const g=g0+(g1-g0)*i/14;q.push([ce+Math.cos(g)*r,cv+Math.sin(g)*r/(y1-y0)]);}return q;};
  trazo([[-113.95,0.98],[-113.95,0.62],...arco(-112.6,0.62,1.35,Math.PI,Math.PI*2).slice(1),[-111.25,0.98]]);trazo(arco(-104.5,-0.12,2.25,Math.PI*0.5,0.12));
  pyCol(x0,S-t,x1,S,y0,y1);}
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
  pyBC("memb",-61.7,PY_S,PY_E,85,PY_ALA-0.3,PY_ALA,C.techo,8);pyPlano("pint",-61.7,PY_S,PY_E,85,PY_ALA-0.3,false,C.cielo);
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
  pyBC("conc",-61.5,66,-56.5,75,PY_ALA,14.0,C.blanco);pyB("met",-61,74.95,-60.5,75.05,PY_ALA+0.1,PY_ALA+2.2,C.alum);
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
  for(const [a0,a1] of [[-131.4,-125.9],[-118.1,-115.1],[-114.5,-110.1],[-108.8,-107.2],[-106.1,-101.1],[-100.5,-86.8],[-86.2,-82.4],[-81.8,-70.5],[-59.1,-51.3]])pyVidrioFalso("s",S+0.1,a0,a1,0.45,3.5,5,sd++);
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
  pyPlano("pybal",PY_W+0.3,PY_S+0.3,PY_E-0.3,PY_N-0.3,PY_F1+0.002,true,PYC.terrazo);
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
  pyBC("met",-55,64.4,-52.9,66,PY_F1,PY_LOSA,PYC.zinc);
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
// tabiques y frente de un local; los frentes a la calle ya están en la fachada (allí solo se pone el vidrio real)
function pumayTabiques(L,piso){const [id,e0,n0,e1,n1,front,rubro]=L;if(rubro.startsWith("multi"))return;const alto=piso>1?(e0>=-61.7&&n0<85?PY_ALA-0.3:PY_TECHO-0.3)-piso:PY_LOSA-piso,y1=piso+alto,t=0.075,col=C3(0xe6e3dd);
  const calle={s:n0<=PY_S+0.01,n:n1>=PY_N-0.01,e:e1>=PY_E-0.01,w:e0<=PY_W+0.01};
  const lados={s:[e0,e1,n0],n:[e0,e1,n1],e:[n0,n1,e1],w:[n0,n1,e0]};
  for(const s of "snew"){if(calle[s])continue;const [a0,a1,c]=lados[s];
    if(s===front){pumayFrente(s,c,a0,a1,piso,y1,rubro,id,L[7]);continue;}
    if(s==="s"||s==="n")pyBC("pint",a0,c-t,a1,c+t,piso,y1,col);else pyBC("pint",c-t,a0,c+t,a1,piso,y1,col);}
  // vidrio real en las vitrinas a la calle
  if(piso>1)return;
  if(calle.s)pyB("glass",e0+0.3,PY_S+0.09,e1-0.3,PY_S+0.11,0.45,3.5,PYC.vidrio);
  if(calle.e)pyB("glass",PY_E-0.11,n0+0.3,PY_E-0.09,n1-0.3,0.45,3.5,PYC.vidrio);}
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
    const cl=col[0]+col[1]+col[2]>1.5?C3(0x2a2c30):C3(0xf2f0ea),m=(w0+w1)/2,yc=(yv+ys)/2; // dibujo simple en vez de nombre
    if(rubro==="farmacia"||rubro==="salud"||rubro==="dental"){B(m-0.22,m+0.22,yc-0.07,yc+0.07,0.207,0.212,"lac",cl,false);B(m-0.07,m+0.07,yc-0.22,yc+0.22,0.207,0.212,"lac",cl,false);}
    else{const n=3+Math.floor(R()*4);let x=m-n*0.13;for(let i=0;i<n;i++){const h=0.1+R()*0.12;B(x,x+0.17,yc-h,yc+h*(R()<0.5?1:0.3),0.207,0.212,"lac",cl,false);x+=0.26;}}}
  const est=rubro==="vacio"||rubro==="banos"?0:R(),pw=Math.min(1.8,L*0.5),pc=b0+L*(L>6?0.5:0.3+R()*0.4),p0=Math.max(b0,pc-pw/2),p1=Math.min(b1,pc+pw/2);
  const cortina=yc=>{B(b0,b1,yc,yv,0.06,0.1,"pycor",C3(0x9a9da0),true);B(b0,b1,yc-0.07,yc,0.04,0.13,"met",al,false);for(const x of [b0,b1-0.05])B(x,x+0.05,piso,yv,0.02,0.14,"met",al,false);};
  if(est===0)return;
  if(est>=0.84){cortina(piso+0.07);return;}
  for(const [x0,x1] of [[b0,p0],[p1,b1]]){if(x1-x0<0.15)continue;
    B(x0,x1,piso,yv,0.02,0.035,"glass",C.vidrio,true);B(x0,x1,piso,piso+0.12,0,0.07,"met",al,false);B(x0,x1,yv-0.06,yv,0,0.07,"met",al,false);
    const n=Math.max(1,Math.round((x1-x0)/1.3));for(let i=0;i<=n;i++){const x=Math.min(x1-0.04,x0+(x1-x0)*i/n);B(x,x+0.04,piso,yv,0,0.07,"met",al,false);}
    // tarima de exhibición detrás del vidrio, con bloques de altura distinta, y afiches pegados por dentro
    B(x0+0.05,x1-0.05,piso,piso+0.3,-0.55,-0.04,"lac",C.blanco,false);const col=C3(color||PY_LETRA[rubro]||0x8a8a8a);
    for(let x=x0+0.15;x<x1-0.4;x+=0.5+R()*0.4)if(R()<0.75){const h=0.12+R()*0.5;B(x,x+0.32,piso+0.3,piso+0.3+h,-0.42,-0.14,"lac",R()<0.35?col:C3(0xdcd8d0),false);}
    if(x1-x0>1.2&&R()<0.55){const x=x0+0.15+R()*(x1-x0-1.0);B(x,x+0.6,piso+1.2,piso+2.05,0.0,0.012,"lac",col,false);B(x+0.06,x+0.54,piso+1.3,piso+1.6,0.036,0.038,"lac",C3(0xf0eee8),false);}}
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
