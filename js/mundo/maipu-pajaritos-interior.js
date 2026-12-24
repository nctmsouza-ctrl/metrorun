/* Metrorunners · js/mundo/maipu-pajaritos-interior.js — el mall grande de Pajaritos (silueta 116) por dentro: pisos, atrio, mecánicas,
   escalas, ascensor, núcleo del centro médico, estacionamiento, andén de carga, tabiques y frentes de los locales.
   De las fotos: cerámica blanca con franjas gris oscuro, barandas de vidrio con pasamanos de madera, ascensor de estructura azul,
   lámparas cilíndricas, maceteros café; patio de comidas con cielo negro, rombos blancos, columnas naranjas y muro de triángulos.
   La planta exacta no es pública: la ubicación de los locales sin número, los baños y las escalas es supuesta.
   Script clásico: el orden de carga de index.html importa (usa las constantes de maipu-pajaritos.js solo al construir). */
"use strict";
// locales por nivel: [id, e0,n0,e1,n1, frente, rubro, color, variante]
const PJ_LOCALES=[[
  ["101",-99.6,-58,-82,-31,"e","super",0x2a6ab0],["102",-99.6,-66.7,-82,-58,"e","bodega",0x8a8a86],["103",-104.3,-37.2,-99.9,-31,"n","banos",0xe8ecee],
  ["104",-104.3,-26,-89.4,PJ_FONDO,"s","farmacia",0x2a5aa8],["105",-89.4,-26,-74.6,PJ_FONDO,"s","farmacia",0x2f9a5a],["106",-74.6,-26,-67,PJ_FONDO,"s","conveniencia",0xc8452a],
  ["107",-67,-26,-58.2,PJ_FONDO,"s","cafe",0x3a5a3a],["108",-58.2,-26,-50.6,-19.4,"s","hamburguesas",0xb8401e],["109",-56,-45.7,-40.1,-39.5,"e","zapatillas",0x24406a],
  ["110",-56,-39.5,-40.1,-31.3,"e","optica",0x2a7ab0],["111",-66,-39.5,-56,-31.3,"w","cafe",0x8a5a3a],["112",-66,-45.7,-56,-39.5,"w","cafe",0xd87a9a,"donas"],
  ["113",-66,-53.2,-52.3,-45.7,"w","lentes_sol",0xe0a080],["114",-66,-66.7,-56.3,-53.2,"w","vacio",0x8a8a86]
],[
  ["201",-99.6,-66.7,-84,-57,"e","bazar",0xd84a5a],["202",-99.6,-57,-84,-49,"e","ropa_interior",0xc8a0b0],["203",-99.6,-49,-84,-41,"e","moda",0x2a2a2e],
  ["204",-99.6,-41,-84,-31,"e","belleza",0x7a3a8a],["205",-104.3,-37.2,-99.9,-31,"n","banos",0xe8ecee],["206",-104.3,-26,-93,-17.6,"s","calzado_ninos",0x3aa0c8],
  ["207",-93,-26,-82,-17.6,"s","fundas",0xe0b020],["208",-82,-26,-72,-17.6,"s","maquillaje",0xd85a90],["209",-72,-26,-64,-17.6,"s","joyas",0x2a2422],
  ["210",-64,-26,-58.2,-17.6,"s","calcetines",0x3a3a6a],["211",-58.2,-26,-50.6,-19.4,"s","manicure",0xb08ac0],["212",-64,-66.7,-40.1,-53.1,"w","medico",0x2a7ab8],
  ["213",-64,-53.1,-52.2,-45.7,"w","ropa_interior",0x3a3a40],["214",-64,-45.7,-40.1,-38.5,"w","hogar",0xb0885a],["215",-64,-38.5,-40.1,-31.3,"n","moda",0x8a3a4a]
],[
  ["301",-99.6,-66.7,-93.5,-61,"n","comida",0xc8302a,"pollo"],["302",-99.6,-57.5,-93.6,-52.6,"e","comida",0xa82a24,"plancha"],["303",-99.6,-52.6,-93.6,-47.8,"e","comida",0xe0a020,"completos"],
  ["304",-99.6,-47.8,-93.6,-42.9,"e","comida",0x3a7a3a,"plancha"],["305",-99.6,-42.9,-93.6,-38,"e","comida",0xb8382a,"pizza"],["306",-93.5,-66.7,-87.5,-61,"n","comida",0xd86a2a,"pollo"],
  ["307",-87.5,-66.7,-81.4,-61,"n","comida",0x8a5a2a,"waffles"],["308",-81.4,-66.7,-75.2,-61,"n","comida",0x3a8ac8,"helados"],["309",-71.2,-66.7,-66.8,-60,"n","banos",0xe8ecee],
  ["310",-104.3,-37.2,-90.3,-17.6,"e","juegos",0x6a3aa8],["311",-91.4,-58.5,-81.6,-43,"n","mesas",0x6a4a34],["312",-89.5,-41.5,-81.6,-24.8,"n","mesas",0x6a4a34],
  ["313",-80.8,-41.2,-67.4,-24.8,"n","mesas",0x6a4a34],["314",-89,-22.7,-67.2,-19.4,"n","terraza",0xc89a4a]
]];
const PJ_SIN_FRENTE={mesas:1,terraza:1,juegos:1},PJ_ABIERTO={super:1,cafe:1,hamburguesas:1,comida:1,medico:1};
const PJ_YT=[5.05,10.15,15.4]; // cielo de cada nivel
const pjBlanco=()=>C3(0xe9e6df),pjGris=()=>C3(0x66676a);
function* pajaritosDetalle(){const C=PJC,[F1,F2,F3]=PJ_F;pyFr();PY=0;
  // ===== pisos =====
  for(const [e0,n0,e1,n1] of PJ_PLANTA)pyCol(e0,n0,e1,n1,0,F1);pyCol(PJ_W,PJ_S,PJ_E,PJ_M,0,F1);pjPisoOchavo(0,F1);
  pyPlano("pyter",-99.6,-66.7,-40.1,-31.2,F1+0.003,true,pjBlanco());pyPlano("pyter",-104.3,-37.2,-99.6,-17.6,F1+0.003,true,pjBlanco());pyPlano("pyter",-99.6,-31.2,-57.9,-17.6,F1+0.003,true,pjBlanco());
  pyPlano("pyter",-57.9,-31.2,-50.5,-19.4,F1+0.003,true,pjBlanco());pjPoligono(PJ_OCHAVO,F1+0.003,"pyter",pjBlanco());
  pjLosa(1,[PJ_VACIO,PJ_ESCALA,PJ_ESCMED],"pyter",pjBlanco());
  for(const r of rectMinus(-99.6,-66.8,-66.7,-23.3,[PJ_VACIO,PJ_ESCALA].map(h=>({a0:h[0],a1:h[2],y0:h[1],y1:h[3]}))))pyPlano("pybal",r[0],r[2],r[1],r[3],F3+0.004,true,C3(0xcfcac0));
  pyPlano("pybal",-104.3,-37.2,-99.6,-17.6,F3+0.004,true,C3(0x5a5660));pyPlano("pybal",-99.6,-23.3,-90.3,-17.6,F3+0.004,true,C3(0x5a5660));pyPlano("wood",-90,-23.3,-66.5,-17.6,F3+0.006,true,C3(0x8a7a66));
  yield;pyFr();
  // franjas gris oscuro: a lo largo de los pasillos y en diagonal hacia la entrada principal
  for(const y of [F1,F2]){const eo=y===F1?-66:-64,ew=y===F1?-82:-84;for(const n of [-30.6,-26.6])pyPlano("pygra",-104.2,n-0.18,-50.5,n+0.18,y+0.007,true,pjGris());
    for(const e of [ew+0.7,eo-0.7])pyPlano("pygra",e-0.18,-66.6,e+0.18,-30.8,y+0.007,true,pjGris());for(const n of [-57,-39,-35])pyPlano("pygra",ew+0.9,n-0.18,eo-0.9,n+0.18,y+0.007,true,pjGris());
    for(let i=0;i<4;i++){const a=pjLin([-50.4+i*2.4,-30.6],[-46.4+i*2.4>-41.5?-41.5:-46.4+i*2.4,-21]),p=(t,d)=>a.p(t,y+0.008,d);lq("pygra",p(0,-0.18),p(a.L,-0.18),p(a.L,0.18),p(0,0.18),pjGris());}}
  yield;pyFr();
  // ===== atrio: barandas, mecánicas, escala, ascensor =====
  const [v0,w0,v1,w1]=PJ_VACIO;
  for(const y of [F2,F3]){pjBaranda(v0,w0,v0,w1,y);pjBaranda(v1,w0,v1,w1,y);}
  pjBaranda(v0,w0,v1,w0,F2);pjBaranda(-76.4,w1,-73.6,w1,F2);pjBaranda(v0,w1,v1,w1,F3);pjBaranda(v0,w0,-73.6,w0,F3);
  for(const e of [-79.7,-78.1]){pjTramo(e,w0+0.2,e+1.5,w1,"n",F1,F2,20,true);}for(const e of [-73.5,-71.9])pjTramo(e,w0,e+1.5,w1,"s",F2,F3,20,true);
  yield;pyFr();
  const [s0,t0,s1,t1]=PJ_ESCALA;pjTramo(s0,t0,s0+1.35,t1,"n",F1,F2,25);pjTramo(s1-1.35,t0,s1,t1,"s",F2,F3,25);
  for(const [a,b,c,d,y] of [[s0,t0,s0,t1,F2],[s1,t0,s1,t1,F2],[s0,t0,s1,t0,F2],[s0,t0,s0,t1,F3],[s1,t0,s1,t1,F3],[s0,t1,s1,t1,F3]])pjBaranda(a,b,c,d,y);
  pjAscensor();yield;pyFr();
  pjTerminaciones();yield;pyFr();pjExhibidores();yield;pyFr();
  pjNucleo();yield;pyFr();
  pjEstacionamiento();pjEstacCaido();yield;pyFr();pjPasillosSucios();yield;pyFr();pjTrancados();yield;pyFr();
  // ===== tabiques y frentes =====
  const YA=new Set();for(let p=0;p<3;p++){for(const L of PJ_LOCALES[p])pjTabiques(L,p,YA);yield;pyFr();}
  // remates que no pertenecen a un local: costado oriente del pasillo norte hacia el hall y muro de la torre en el patio de comidas
  pyMuro("pint","w",-66.8,-66.7,-23,F3,PJ_T-0.3,[],C3(0xb8b4aa),0.28);
  // vidrio real de las vitrinas a la calle (los marcos son de la fachada)
  for(const [a,b] of [[-103.5,-97.7],[-96.3,-90.2],[-88.8,-82.7],[-81.3,-75.2],[-73.8,-67.7],[-66.3,-58.9]])pjVidrioCalle(true,a,b,-17.45,F1,3.9);
  for(const [a,b] of [[-45.3,-43.7],[-41.9,-40.1],[-38.9,-36.4],[-34.6,-31.9]])pjVidrioCalle(false,a,b,-39.95,F1,3.9);
  pyBC("glass",-39.95,-43.7,-39.92,-41.9,2.8,3.9,C.vidrio);pyBC("glass",-39.95,-36.4,-39.92,-34.6,2.8,3.9,C.vidrio);pyBC("glass",-39.95,-38.6,-39.92,-32.2,6.3,9.9,C.vidrio);
  for(const [P,Q] of [[PJ_D,PJ_EE],[PJ_FF,PJ_G],[PJ_H,PJ_I]])pjChoque(P,Q,0.7,pjLin(P,Q).L-0.7,5.9,10.2,0.25);
  yield;pyFr();
  pjColumnas();pjDecoracion();yield;pyFr();
  // hall del primer nivel: cielo de placas con las que faltan y luces de emergencia en los pilares, de a pozos
  for(const q of [[-81.8,-66.6,-74.5,-53.1],[-71.5,-66.6,-66.2,-53.1],[-81.8,-42.9,-66.2,-31],[-99,-31,-58.3,-26.1]])pasilloPY(...q,F1,PJ_YT[0]-F1-0.005,{tipo:"placas",cielo:true,luz:0});
  for(const [e,n,a,b] of [[-81.2,-54,1,0],[-68.8,-42,-1,0],[-81.2,-34,0,1],[-68.8,-54,0,-1],[-46,-28.5,0,1]]){const g=n===-28.5?0.41:0.33;pilarLuz(pyX(e+a*g),pyZ(n+b*g),a,-b,F1+2.55);}
  pjPatioComidas();yield;pyFr();
  // luces de emergencia tenues: la ciudad está sin corriente
  for(const [e,y,n] of [[-46,4.2,-24],[-60,4.2,-28.5],[-75,4.4,-34],[-92,4.4,-28.5],[-75,4.4,-57],[-91,4.4,-45],[-50,4,-57],[-75,4,-73],[-46,3.6,-49],[-46,9,-24],[-75,9,-34],[-75,9,-58],[-92,9,-28.5],[-54,9,-60],[-86,14.4,-50],[-74,14.4,-32],[-97,14.4,-27],[-86,14.4,-32]])alit(0xffd6a0,pyX(e),y,pyZ(n),0.35);
  PY=0;}
/* ---- baranda: zócalo de granito, vidrio casi sin montantes y pasamanos grueso de madera sobre perfil de acero ---- */
function pjBaranda(e0,n0,e1,n1,y){const hz=Math.abs(n1-n0)<1e-3,L=hz?e1-e0:n1-n0,B=(k,a0,a1,w,h0,h1,col)=>hz?pyB(k,e0+a0,n0-w,e0+a1,n0+w,y+h0,y+h1,col):pyB(k,e0-w,n0+a0,e0+w,n0+a1,y+h0,y+h1,col),n=Math.max(1,Math.round(L/1.8));
  B("pygra",0,L,0.13,-0.02,0.14,pjGranito());B("glass",0,L,0.012,0.14,1.0,PJC.vidrio);B("cromo",0,L,0.03,0.97,1.0,PJC.zinc);B("wood",0,L,0.055,1.0,1.08,PJC.madera);for(let i=0;i<=n;i++){const a=Math.min(L-0.025,L*i/n);B("cromo",a,a+0.025,0.022,0.14,0.98,PJC.zinc);}
  if(hz)pyCol(e0,n0-0.05,e1,n0+0.05,y,y+1.08);else pyCol(e0-0.05,n0,e0+0.05,n1,y,y+1.08);}
/* ---- tramo inclinado: escala fija de terrazo o mecánica detenida; sube hacia dir, de y0 a y1 en N peldaños ---- */
function pjTramo(e0,n0,e1,n1,dir,y0,y1,N,mec){const C=PJC,ns=dir==="n"||dir==="s",h=y1-y0,inv=dir==="s"||dir==="w",m=mec?0.16:0.04,P=(t,y,q)=>{const u=inv?1-t:t;return ns?pyP3(q,y,n0+(n1-n0)*u):pyP3(e0+(e1-e0)*u,y,q);};
  for(let i=0;i<N;i++){const y=y0+h*(i+1)/N,a=inv?1-(i+1)/N:i/N,b=a+1/N;
    if(ns)pyBC(mec?"met":"conc",e0+m,n0+(n1-n0)*a,e1-m,n0+(n1-n0)*b,y-0.28,y,mec?C3(0x55585b):C3(0xc8c3b8),8);else pyBC(mec?"met":"conc",e0+(e1-e0)*a,n0+m,e0+(e1-e0)*b,n1-m,y-0.28,y,mec?C3(0x55585b):C3(0xc8c3b8),8);
    if(mec)lq("lac",P((i+0.02)/N,y+0.004,(ns?e0:n0)+m),P((i+0.02)/N,y+0.004,(ns?e1:n1)-m),P((i+0.12)/N,y+0.004,(ns?e1:n1)-m),P((i+0.12)/N,y+0.004,(ns?e0:n0)+m),C.amarillo);}
  const q0=ns?e0:n0,q1=ns?e1:n1;
  for(const q of [q0+0.07,q1-0.07]){
    if(mec){lq("zinc",P(0,y0-0.1,q),P(1,y1-0.8,q),P(1,y1+0.22,q),P(0,y0+0.3,q),C.zinc);lq("glass",P(0,y0+0.3,q),P(1,y1+0.22,q),P(1,y1+0.95,q),P(0,y0+0.95,q),C.vidrio);aseg("goma",P(-0.04,y0+0.95,q),P(1.04,y1+0.95,q),0.09,C.negro);}
    else{lq("conc",P(0,y0,q),P(1,y1-0.3,q),P(1,y1+0.05,q),P(0,y0+0.25,q),C.hormO);aseg("met",P(0,y0+1,q),P(1,y1+1,q),0.05,C.oscuro);for(const t of [0.03,0.35,0.67,0.97])aseg("met",P(t,y0+h*t,q),P(t,y0+h*t+1,q),0.035,C.oscuro);}}
  lq(mec?"zinc":"conc",P(0,y0-0.05,q0+0.05),P(0,y0-0.05,q1-0.05),P(1,y1-(mec?0.8:0.4),q1-0.05),P(1,y1-(mec?0.8:0.4),q0+0.05),mec?C.zinc:C.hormO);}
/* ---- ascensor panorámico: torre de perfiles azul acero y vidrio, cabina detenida en el segundo nivel ---- */
function pjAscensor(){const C=PJC,e0=-76.1,e1=-73.9,n0=-55.6,n1=-53.2,T=PJ_YT[2],az=C3(0x3a6288);pyCol(e0,n0,e1,n1,PJ_F[0],T);
  for(const e of [e0,e1-0.14])for(const n of [n0,n1-0.14])pyB("met",e,n,e+0.14,n+0.14,PJ_F[0],T,az);
  for(const y of [PJ_F[0],2.8,PJ_F[1]-0.35,8.1,PJ_F[2]-0.35,13.2,T-0.15]){pyB("met",e0,n0,e1,n0+0.1,y,y+0.14,az);pyB("met",e0,n1-0.1,e1,n1,y,y+0.14,az);pyB("met",e0,n0,e0+0.1,n1,y,y+0.14,az);pyB("met",e1-0.1,n0,e1,n1,y,y+0.14,az);}
  for(const [s,c,a,b] of [["n",n1-0.05,e0,e1],["e",e1-0.05,n0,n1],["w",e0+0.05,n0,n1]])pyCara("glass",s,c,a,b,PJ_F[0],T,C.vidrio);
  pyB("met",e0+0.2,n0+0.25,e1-0.2,n1-0.2,PJ_F[1]-0.1,PJ_F[1],C.oscuro);pyB("met",e0+0.2,n0+0.25,e1-0.2,n1-0.2,PJ_F[1]+2.3,PJ_F[1]+2.5,C.zinc);
  for(const y of PJ_F){for(const [a,b] of [[-75.75,-75.02],[-74.98,-74.25]])pyB("cromo",a,n0-0.04,b,n0,y,y+2.15,C3(0xb0b4b8));pyB("met",e0+0.14,n0-0.03,e1-0.14,n0+0.02,y+2.15,y+2.8,C.zinc);pyB("dark",-74.15,n0-0.05,-74.03,n0-0.02,y+1,y+1.25,C.negro);}}
/* ---- núcleo de hormigón: entrada del centro médico por Pajaritos y su escala propia al segundo nivel ---- */
function pjNucleo(){const C=PJC,[e0,n0,e1,n1]=PJ_NUCLEO,[a0,b0,a1,b1]=PJ_ESCMED,F2=PJ_F[1],y1=PJ_F[2]-0.35,bl=C3(0xdfe3e2);
  for(const [s,c,a,b,v] of [["n",n1,e0,e1-0.3,[]],["w",e0,n0,n1,[]],["s",n0,e0,e1-0.3,[[-51.65,-50.6,F2,F2+2.3]]]])pyMuro("pint",s,c,a,b,0.15,y1,v,bl,0.3);
  for(const r of [[e0,n0,e1,PT.hueco[1]-0.12],[-46.3,PT.hueco[1]-0.12,e1,n1]]){pyPlano("pint",...r,9.95,false,C.blanco);pyCol(...r,9.95,10.1);} // la escala de la torre sigue hacia arriba
  pjTramo(a0,b0,a1,b1,"w",PJ_F[0],F2,25);pjBaranda(a0+0.6,b1,a1,b1,F2); /* parte 0,6 m más allá: el paso a la escala de la torre tenía 0,9 m y uno se enganchaba */ pjBaranda(a1,b0,a1,b1,F2);
  // portería: mesón curvo simplificado, directorio en blanco, sillas y macetero
  pyBC("lac",-47.5,-47.6,-44.5,-46.9,0.15,1.2,C3(0x2a7ab8));pyB("marmol",-47.6,-47.7,-44.4,-46.8,1.2,1.25,C.blanco);pyB("lac",-51.69,-49.6,-51.62,-47.2,1.4,2.8,C.blanco);pjMacetero(-48.6,-47,0.15,1161);
  for(let i=0;i<3;i++){pyB("plas",-50.9+i*0.6,-46.9,-50.4+i*0.6,-46.4,0.57,0.62,C3(0x2a7ab8));pyB("plas",-50.9+i*0.6,-46.42,-50.4+i*0.6,-46.35,0.62,1.0,C3(0x2a7ab8));}pyBC("met",-50.9,-46.75,-49.2,-46.55,0.15,0.57,C.zinc);}
/* ---- franja sur: pista de entrada, estacionamiento techado, andén de carga y sala técnica (sin vehículos) ---- */
function pjEstacionamiento(){const C=PJC,F=PJ_F[0],as=C3(0x5a5b5c),li=C3(0xd0cdc4),am=C.amarillo,Y=F+0.012;
  pyPlano("conc",PJ_W+0.3,PJ_S+0.3,PJ_E-0.3,PJ_M,F+0.005,true,as);pyPlano("conc",-56.2,-66.9,-49.1,-53.6,F+0.008,true,as);pyPlano("conc",-49.1,-60.7,PJ_E,-53.6,F+0.008,true,as);
  pyMuro("conc","s",PJ_M,PJ_W,PJ_E,F,PJ_F[1]-0.35,[[-56.1,-49.3,F,4.2],[-70.6,-67.4,F,3],[-96,-93.4,F,3]],C.horm,0.3);
  pyMuro("conc","e",-49,PJ_S+0.3,PJ_M,F,PJ_F[1]-0.35,[[-72,-70.6,F,2.4]],C.horm,0.2);
  // sala técnica: tableros, estanques y bombas detrás de la cortina cerrada
  pyMuro("conc","n",-60.7,-49.2,PJ_E-0.3,F,PJ_F[1]-0.35,[[-48.4,-47.4,F,2.3]],C.horm,0.2);pyMuro("conc","w",-49.2,PJ_M,-60.7,F,PJ_F[1]-0.35,[],C.horm,0.2);
  for(let i=0;i<4;i++){pyBC("met",-47+i*1.1,-66.6,-46+i*1.1,-66.1,F,2.2,C.zinc);pyB("dark",-46.9+i*1.1,-66.09,-46.1+i*1.1,-66.07,1.3,1.9,C.negro);}
  for(const e of [-46.5,-44.2]){acylL("met",pyX(e),F,pyZ(-62.4),0.85,2.3,16,C3(0x4a6a7a),true);pyCol(e-0.8,-63.2,e+0.8,-61.6,F,2.45);}aseg("met",pyP3(-46.5,2.6,-62.4),pyP3(-41,2.6,-62.4),0.12,C.azul);
  // calzos de 2,5 m al sur de la pista, topes de goma, flechas y pilares con su franja
  for(let e=-97.5;e<=-52;e+=2.5){pyPlano("pint",e-0.05,-79.3,e+0.05,-74.6,Y,true,li);if(e<-53)pyBC("goma",e+0.4,-78.9,e+2.1,-78.7,F,F+0.12,C.negro);}
  for(const e of [-90,-80,-70,-60]){lq("pint",pyP3(e-1,Y,-71),pyP3(e,Y,-71.5),pyP3(e,Y,-70.5),pyP3(e,Y,-70.5),li);pyPlano("pint",e,-71.12,e+1.4,-70.88,Y,true,li);}
  for(let e=-95;e<=-55;e+=10){pyBC("conc",e-0.25,-74.4,e+0.25,-73.9,F,PJ_F[1]-0.35,C.horm);for(let i=0;i<4;i++)pyB("lac",e-0.26,-74.41,e+0.26,-73.89,F+i*0.3,F+i*0.3+0.3,i%2?C.negro:am);}
  for(let i=0;i<7;i++)pyPlano("pint",-70.4+i*0.45,-70,-70.15+i*0.45,-67.2,Y,true,li); // paso de peatones a la puerta del mall
  for(const n of [-60.2,-53.9])pyB("lac",-56,n-0.08,-40.2,n+0.08,F,F+0.14,am);
  // barrera levantada y caseta de cobro
  pyBC("met",-43.2,-57.4,-42.4,-56.2,F,F+1.1,C.blanco);pyB("glass",-43.15,-57.35,-42.45,-56.25,F+1.1,F+2.1,C.vidrio);pyB("met",-43.3,-57.5,-42.3,-56.1,F+2.1,F+2.2,C.zinc);aseg("lac",pyP3(-42.8,1.2,-55.9),pyP3(-42.8,4,-54.6),0.1,C.naranjo);
  // andén de carga: plataforma con topes, pallets y jaulas
  pyBC("conc",-48.9,-79.4,-44.5,-72.6,F,F+0.9,C.horm);for(let i=0;i<3;i++)pyBC("conc",-48.9,-72.6+i*0.35,-44.5,-72.25+i*0.35,F,F+0.9-(i+1)*0.22,C.hormO);for(const n of [-78.5,-76,-73.5])pyB("goma",-44.5,n-0.2,-44.35,n+0.2,F+0.4,F+0.88,C.negro);
  const R=aRand(1162);for(const [e,n] of [[-48.2,-78.8],[-46.6,-78.6],[-48.2,-76.6]]){pyBC("wood",e,n,e+1.2,n+1,F+0.9,F+1.04,C3(0xb0905a));let y=F+1.04;for(let i=0;i<2+R()*2;i++){const h=0.35+R()*0.2;pyBC("caj",e+0.08+R()*0.1,n+0.08,e+1.05,n+0.9,y,y+h,C3(0xb89a70));y+=h;}}}
/* ---- tabiques de 15 cm entre locales y frente hacia el pasillo ---- */
function pjTabiques(L,p,YA){const [id,e0,n0,e1,n1,fr,ru,col]=L;if(PJ_SIN_FRENTE[ru])return;const y=PJ_F[p],yt=PJ_YT[p];if(p<2)pyPlano("pybal",e0,n0,e1,n1,y+0.009,true,C3(0xd8d4cc));const t=0.075,bl=pjMuroBlanco(),
    ext={s:n0<-66.6,n:n1>-17.7||ru==="medico",e:e1>-40.2,w:e0<-99.5};
  for(const s of "snew"){const hz=s==="s"||s==="n",c=s==="s"?n0:s==="n"?n1:s==="e"?e1:e0,a0=hz?e0:n0,a1=hz?e1:n1;
    if(s===fr){if(!ext[s])pjFrente(s,c,a0,a1,y,yt,ru,col,id);continue;}if(ext[s])continue;
    const k=(hz?"h":"v")+c+":"+a0+":"+a1+":"+p;if(YA.has(k))continue;YA.add(k);
    // la bodega del súper se comunica con la sala de ventas
    const v=ru==="super"&&s==="s"||ru==="bodega"&&s==="n"?[[-92,-89.6,y,y+2.6]]:[];
    if(hz)pyMuro("pint","n",c+t,a0,a1,y,yt,v,bl,0.15);else pyMuro("pint","e",c+t,a0,a1,y,yt,v,bl,0.15);}}
function pjFrente(s,c,a0,a1,y,yt,ru,color,id){const C=PJC,R=aRand(+id*31+7),o=s==="s"||s==="w"?-1:1,col=C3(color),B=(k,b0,b1,h0,h1,p0,p1,cc,ch)=>{const q0=c+o*p0,q1=c+o*p1,lo=Math.min(q0,q1),hi=Math.max(q0,q1),f=ch?pyBC:pyB;
    if(s==="s"||s==="n")f(k,b0,lo,b1,hi,h0,h1,cc);else f(k,lo,b0,hi,b1,h0,h1,cc);},W=a1-a0,m=(a0+a1)/2,yv=y+2.9,ys=y+3.75;
  B("pint",a0,a1,ys,yt,-0.08,0.08,C.blanco,true);B("lac",a0,a1,yv,ys,-0.1,0.12,C.oscuro,true);
  if(ru==="banos"||ru==="bodega"){const d=ru==="banos"?[a0+0.5,a0+1.7,a1-1.7,a1-0.5]:[m-1.3,m+1.3];let a=a0;for(let i=0;i<d.length;i+=2){B("cer",a,d[i],y,yv,-0.08,0.08,pjBlanco(),true);B("met",d[i]-0.06,d[i],y,yv,-0.1,0.1,C.zinc);B("met",d[i+1],d[i+1]+0.06,y,yv,-0.1,0.1,C.zinc);B("cer",d[i],d[i+1],y+2.2,yv,-0.08,0.08,pjBlanco(),true);a=d[i+1];}
    B("cer",a,a1,y,yv,-0.08,0.08,pjBlanco(),true);return;}
  // letrero: caja de marco metálico con el color de la tienda y un dibujo simple en vez de nombre
  const al=C3(0xa8acb0),gr=pjGranito(),w=W-0.8,x0=m-w/2,x1=m+w/2,yc=(yv+ys)/2,cl=col[0]+col[1]+col[2]>1.5?C3(0x2a2c30):C3(0xf2f0ea);
  B("met",x0,x1,yv+0.08,ys-0.08,0.12,0.22,al);B("lac",x0+0.05,x1-0.05,yv+0.13,ys-0.13,0.22,0.226,col);B("lac",a0,a1,ys,ys+0.09,0.08,0.24,C.blanco);B("pygra",a0,a1,y,y+0.013,0.12,0.5,gr);
  if(ru==="farmacia"||ru==="medico"){B("lac",m-0.24,m+0.24,yc-0.08,yc+0.08,0.227,0.232,cl);B("lac",m-0.08,m+0.08,yc-0.24,yc+0.24,0.227,0.232,cl);}
  else{const n=3+Math.floor(R()*4);let x=m-n*0.13;for(let i=0;i<n;i++){const h=0.1+R()*0.12;B("lac",x,x+0.17,yc-h,yc+h*(R()<0.5?1:0.3),0.227,0.232,cl);x+=0.26;}}
  // pilastras: zócalo de granito y negro arriba
  for(const a of [a0,a1-0.3]){B("pygra",a,a+0.3,y,y+1.1,-0.1,0.18,gr,true);B("lac",a,a+0.3,y+1.1,yv,-0.1,0.14,C.oscuro,true);}
  const cortina=(b0,b1,h)=>{B("pycor",b0,b1,h,yv,-0.02,0.02,C.cortina,h<y+1);B("met",b0,b1,h-0.07,h,-0.05,0.05,al);};
  if(PJ_ABIERTO[ru]){ // boca abierta: rollo de cortina arriba, alguna con un paño cerrado
    B("pycor",a0+0.3,a1-0.3,yv-0.3,yv,-0.12,0.1,C.cortina);for(const a of [a0+0.3,a1-0.35])B("met",a,a+0.05,y,yv,-0.06,0.12,al);if(ru==="cafe"||ru==="hamburguesas")cortina(a0+0.3,a0+0.3+W*0.28,y+0.07);return;}
  // vitrina de piso a dintel con tarima de exhibición y puerta abierta al centro; algún paño quebrado, con sus trozos en el piso
  const pu=1.9,i0=a0+0.3,i1=a1-0.3,tramos=[[i0,m-pu/2],[m+pu/2,i1]],cor=R()<0.3;
  for(const [b0,b1] of tramos){const n=Math.max(1,Math.round((b1-b0)/1.3)),q=(b1-b0)/n;B("met",b0,b1,y,y+0.12,-0.05,0.07,al);B("met",b0,b1,yv-0.07,yv,-0.05,0.07,al);
    for(let i=0;i<=n;i++)B("met",Math.min(b1-0.04,b0+i*q),Math.min(b1,b0+i*q+0.04),y,yv,-0.05,0.07,al);
    for(let i=0;i<n;i++){const roto=R()<0.55;B("glass",b0+i*q,b0+(i+1)*q,y+0.12,roto?y+0.7+R()*0.5:yv-0.07,-0.012,0.012,C.vidrio);
      if(roto)for(let k=0;k<7;k++){const u=b0+(i+R())*q,d=0.2+R()*0.9,g=0.04+R()*0.08;B("porc",u,u+g,y+0.014,y+0.022,d,d+g*0.7,C3(0x9db4ac));}}
    B("lac",b0+0.05,b1-0.05,y,y+0.3,-0.55,-0.06,C.blanco);for(let x=b0+0.15;x<b1-0.4;x+=0.5+R()*0.4)if(R()<0.22){const h=0.12+R()*0.5;B("lac",x,x+0.32,y+0.3,y+0.3+h,-0.45,-0.16,R()<0.35?col:C3(0xdcd8d0));}
    if(b1-b0>1.2&&R()<0.6){const x=b0+0.15+R()*(b1-b0-1);B("lac",x,x+0.6,y+1.3,y+2.15,-0.03,-0.02,col);B("lac",x+0.06,x+0.54,y+1.4,y+1.7,-0.019,-0.015,C3(0xf0eee8));}
    if(s==="s"||s==="n")pyCol(b0,c-0.06,b1,c+0.06,y,yv);else pyCol(c-0.06,b0,c+0.06,b1,y,yv);}
  for(const a of [m-pu/2,m+pu/2-0.04]){B("glass",a,a+0.04,y+0.05,y+2.4,-0.9,-0.04,C.vidrio);B("cromo",a-0.02,a+0.06,y+0.9,y+1.3,-0.84,-0.8,C3(0xc0c4c8));}B("met",m-pu/2,m+pu/2,y+2.42,y+2.5,-0.05,0.07,al);B("glass",m-pu/2,m+pu/2,y+2.5,yv-0.07,-0.012,0.012,C.vidrio);
  if(cor)B("pycor",i0,i1,y+2.3,yv,0.08,0.12,C.cortina);}
/* ---- pilares, focos, lámparas, maceteros, basureros y bancas de los pasillos ---- */
function pjColumnas(){const C=PJC;
  for(const p of [0,1])for(const [e,n] of [[-81.2,-54],[-81.2,-42],[-68.8,-54],[-68.8,-42],[-68.8,-34],[-81.2,-34]]){pyBC("pint",e-0.32,n-0.32,e+0.32,n+0.32,PJ_F[p],PJ_YT[p],C.blanco);pyB("met",e-0.34,n-0.34,e+0.34,n+0.34,PJ_F[p],PJ_F[p]+0.2,C.oscuro);}
  for(const [e,n] of [[-81.1,-57],[-81.1,-42],[-68.6,-57],[-68.6,-42],[-90.2,-42],[-81.1,-27]]){acylL("lac",pyX(e),PJ_F[2],pyZ(n),0.36,PJ_T-0.3-PJ_F[2],16,C.naranjo,false);pyCol(e-0.3,n-0.3,e+0.3,n+0.3,PJ_F[2],PJ_T-0.3);acylL("met",pyX(e),PJ_F[2],pyZ(n),0.39,0.18,16,C.oscuro,false);}
  for(const p of [0,1]){for(const e of [-46,-46])for(const n of [-28.5])pyBC("pint",e-0.4,n-0.4,e+0.4,n+0.4,PJ_F[p],PJ_YT[p]+(p?0:0),C.blanco);}}
function pjMacetero(e,n,y,sd){const R=aRand(sd);pyBC("lac",e-0.35,n-0.35,e+0.35,n+0.35,y,y+0.6,C3(0x5a4030));pyPlano("dark",e-0.31,n-0.31,e+0.31,n+0.31,y+0.605,true,C3(0x2a2018));
  for(let i=0;i<4;i++)pyVerde(e+(R()-0.5)*0.25,n+(R()-0.5)*0.25,y+0.55,0.9+R()*0.4,0.8+R()*0.7,R,false);}
function pjBasurero(e,n,y){acylL("cromo",pyX(e),y,pyZ(n),0.2,0.8,14,C3(0xa8acb0),false);acylL("dark",pyX(e),y+0.8,pyZ(n),0.21,0.05,14,PJC.negro,true);pyCol(e-0.18,n-0.18,e+0.18,n+0.18,y,y+0.85);}
function pjBanca(e,n,y,l,ns){const a=ns?0.45:l,b=ns?l:0.45;pyB("wood",e,n,e+a,n+b,y+0.4,y+0.46,PJC.madera);pyCol(e,n,e+a,n+b,y,y+0.46);for(const t of [0.15,0.8]){if(ns)pyB("met",e+0.05,n+l*t,e+0.4,n+l*t+0.08,y,y+0.4,PJC.oscuro);else pyB("met",e+l*t,n+0.05,e+l*t+0.08,n+0.4,y,y+0.4,PJC.oscuro);}}
function pjDecoracion(){const C=PJC,[F1,F2]=PJ_F,lz=C3(0xc8c5bc);let sd=1170;
  // líneas de luz y focos apagados en el cielo de los pasillos; cilindros colgantes
  for(const p of [0,1]){const y=PJ_YT[p]-0.02;for(let e=-98;e<-51;e+=4.5)pyB("lamp",e,-28.6,e+3,-28.5,y-0.03,y,lz);for(const e of [-83,-67.4])for(let n=-64;n<-33;n+=4.5)pyB("lamp",e+0.3,n,e+0.42,n+3,y-0.03,y,lz);
    for(const [e,n] of [[-48,-26],[-44,-24],[-47,-20.5],[-60,-28.5],[-72,-28.5],[-86,-28.5]]){acylL("lac",pyX(e),y-1.15,pyZ(n),0.34,0.8,16,p?C.zinc:C.blanco,false);acylL("lamp",pyX(e),y-1.14,pyZ(n),0.31,0.01,16,lz,true);aseg("met",pyP3(e,y-0.35,n),pyP3(e,y,n),0.02,C.oscuro);}}
  for(const [e,n,y] of [[-75.6,-50,12.2],[-74.6,-47.5,10.8],[-75.8,-45.4,9.2],[-74.4,-51.2,8.2]]){acylL("lac",pyX(e),y,pyZ(n),0.4,1.0,18,C.blanco,false);aseg("met",pyP3(e,y+1,n),pyP3(e,PJ_T-0.2,n),0.02,C.oscuro);}
  for(const [e,n,y] of [[-49.6,-30.4,F1],[-41.8,-25.6,F1],[-66.6,-32,F1],[-66.6,-52.6,F1],[-70.4,-37.5,F1],[-79.6,-37.5,F1],[-49.8,-30.5,F2],[-41.9,-26,F2],[-82.8,-32,F2],[-65.2,-57,F2],[-70.2,-37.5,F2],[-79.6,-37.5,F2],[-103.6,-27,F1],[-103.6,-27,F2]])pjMacetero(e,n,y,sd++);
  for(const [e,n,y] of [[-80.4,-39,F1],[-70,-56.6,F1],[-51.2,-30.4,F1],[-80.4,-56.6,F2],[-70,-39,F2],[-92.6,-42.2,PJ_F[2]],[-81,-60,PJ_F[2]],[-67.6,-43,PJ_F[2]]])pjBasurero(e,n,y);
  for(const [e,n,y,l,ns] of [[-77,-37.7,F1,4,0],[-77,-37.7,F2,4,0],[-76.5,-34.5,F1,3,0],[-70.6,-62,F1,2.4,1],[-79,-57.8,F2,3.2,0]])pjBanca(e,n,y,l,ns);
  // pabellón de la esquina: abajo queda despejado como hall; arriba, estar con sillones frente a los ventanales en arco
  const si=C3(0x8a4a2a);for(const [e,n] of [[-48.6,-18.4],[-46,-18.4],[-42.8,-22.6],[-42.8,-24.8]]){pyBC("cuero",e-0.45,n-0.45,e+0.45,n+0.45,F2,F2+0.42,si);if(n>-20)pyB("cuero",e-0.45,n-0.45,e+0.45,n-0.28,F2+0.42,F2+0.85,si);else pyB("cuero",e-0.45,n-0.45,e-0.28,n+0.45,F2+0.42,F2+0.85,si);}
  pyBC("wood",-47.8,-20.6,-46.4,-20,F2,F2+0.4,C.madera);pyBC("wood",-45.4,-24.4,-44.6,-23,F2,F2+0.4,C.madera);
  // directorio de pie en el hall, en blanco
  pyBC("met",-49.6,-25.6,-49.3,-24.4,F1,F1+2.1,C.oscuro);pyCara("plas","e",-49.29,-25.5,-24.5,F1+0.6,F1+2,C.blanco);}
/* ---- patio de comidas: rombos blancos bajo el cielo negro y muro de triángulos de colores ---- */
function pjPatioComidas(){const C=PJC,y=PJ_F[2],R=aRand(1163),T=PJ_T-0.3,pal=[0xd8682a,0xe0a830,0x3a8a9a,0xc83a3a,0xe8e4da,0x6a9a4a,0x3a3a44];
  const c=-66.82;for(let i=0;i<22;i++)for(let j=0;j<4;j++){const a=-57+i*1.1,h=y+j*1.1,r=R()<0.5,col=()=>C3(pal[Math.floor(R()*pal.length)]),p=(n,q)=>pyP3(c,q,n);if(r){lq("lac",p(a+1.1,h),p(a,h),p(a,h+1.1),p(a,h+1.1),col());lq("lac",p(a+1.1,h),p(a,h+1.1),p(a+1.1,h+1.1),p(a+1.1,h+1.1),col());}
    else{lq("lac",p(a+1.1,h),p(a,h),p(a+1.1,h+1.1),p(a+1.1,h+1.1),col());lq("lac",p(a,h),p(a,h+1.1),p(a+1.1,h+1.1),p(a+1.1,h+1.1),col());}}
  for(const [e,n] of [[-90,-57],[-86,-54],[-90,-50],[-86,-46.5],[-88,-39],[-84.5,-36],[-88,-31],[-84.5,-27],[-78,-37],[-74,-34],[-70.5,-37.5],[-78,-29],[-72,-28]]){const r=1.5,h=T-0.55-R()*0.5,q=(a,b,d)=>pyP3(e+a*r,h+d,n+b*r*0.6);
    lq("lac",q(0,-1,0),q(-1,0,0),q(0,1,0),q(1,0,0),C.blanco);lq("lac",q(1,0,0.06),q(0,1,0.06),q(-1,0,0.06),q(0,-1,0.06),C.blanco);for(const a of [-0.6,0.6])aseg("met",q(a,0,0.05),pyP3(e+a*r,T,n),0.015,C.zinc);}
  for(let n=-58;n<-26;n+=5)for(const e of [-91.5,-82.5])pyB("lamp",e,n,e+0.08,n+2.4,T-0.35,T-0.3,C3(0x9a968c));
  // jardinera baja que separa las mesas del paso a los mesones
  for(const [a,b] of [[-57,-53],[-51.5,-47]]){pyBC("wood",-92.0,a,-91.65,b,y,y+0.75,C.madera);for(let n=a+0.2;n<b;n+=0.35){const h=0.25+R()*0.25;for(const s of [-1,1])lq("plas",pyP3(-91.82,y+0.75,n-0.16),pyP3(-91.82,y+0.75,n+0.16),pyP3(-91.82+s*0.2,y+0.75+h,n+0.2),pyP3(-91.82+s*0.2,y+0.75+h,n-0.2),C3(R()<0.5?0x4a6a34:0x7a6a38));}}}
