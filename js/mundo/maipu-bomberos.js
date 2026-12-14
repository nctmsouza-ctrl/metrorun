/* Metrorunners · js/mundo/maipu-bomberos.js — el cuartel de bomberos de 5 de Abril (Maipú real), dos pisos que se recorren, y su patio a Carmen Luisa Correa.
   Fuentes (dic. 2026): satélite y Street View de mayo de 2025 por las dos calles: portón vidriado de tres hojas, frontón gris, torre celeste con la sirena, pórtico del patio y antena.
   Supuesto: toda la repartición de adentro (sala de máquinas, casino, material, dormitorio y guardia, como en otros cuarteles). Sin carros: salieron y no volvieron.
   Marco: a = al oriente, b = al sur, desde la esquina norponiente. Script clásico. */
"use strict";
const BOM={X:-322.2,Z:38.3,W:15.8,L:42,P:2.9};
LJ_SIN.push([-323,-295,34,129]);
const BOC={azul:C3(0x3f6f9c),cel:C3(0x9db4c2),gris:C3(0xa9a89f),rojo:C3(0xa8352a),ama:C3(0xb99a3c)};
// chaquetón colgado con su casco; rollo de manguera
function boTraje(x,z,y,R){orB("met",x-0.02,z+0.02,x+0.02,z+0.1,y+1.72,y+1.76,BC.metal);if(R()<0.35)return;const k=cmul(C3(0x8a7a3c),0.7+R()*0.5);orB("fab",x-0.22,z+0.1,x+0.22,z+0.3,y+0.75,y+1.65,k);for(const h of [0.9,1.2])orB("lac",x-0.225,z+0.095,x+0.225,z+0.305,y+h,y+h+0.05,C3(0xc8ccb8));if(R()<0.6){acylL("lac",x,y+1.84,z+0.2,0.15,0.13,10,BOC.rojo,true);acylL("lac",x,y+1.83,z+0.2,0.21,0.02,10,BOC.rojo,true);}}
function boRollo(x,z,y,k){for(let i=0;i<4;i++)acylL("fab",x,y+0.01,z,0.34-i*0.08,0.07+i*0.004,14,i%2?cmul(k,0.6):k,true);orCol(x-0.25,z-0.25,x+0.25,z+0.25,y,y+0.08);}
B_RUBROS.cuartel={rotulo:"CUARTEL",muro:0xb9b7ac,piso:["conc",0x7c7a74],arma(w,d,y,R){const p=y+BOM.P,K=C3(0xb4b2a6),V=C3(0x8fa2aa),sal=4.4,H=y+2.65,T=y+B_ALTO+0.1,pu=(t,q)=>[t,t+1.2,q,q+2.15];
  /* obra: muro del pasillo en los dos pisos, muro del fondo de la sala de máquinas y la losa */
  orMuro("pint","e",sal+0.15,0.1,d-0.1,y,H,[[12,14.2,y,y+2.3],pu(21,y),pu(29.6,y),pu(36,y)],V,0.15);orMuro("pint","e",sal+0.15,0.1,10,H,T,[],K,0.15);orMuro("pint","e",sal+0.15,20,d-0.1,p,T,[pu(24,p),pu(34,p)],K,0.15);
  orMuro("pint","n",18,sal+0.15,w-0.06,y,H,[pu(6.2,y),pu(11.4,y)],V,0.15);orMuro("pint","n",27,sal+0.15,w-0.06,y,H,[pu(9,y)],K,0.15);orMuro("pint","n",34,sal+0.15,w-0.06,y,H,[pu(12,y)],K,0.15);
  orMuro("pint","n",20,sal+0.15,w-0.06,p,T,[pu(8.6,p),[11,14,p+0.9,p+2]],K,0.15);orMuro("pint","n",31,sal+0.15,w-0.06,p,T,[pu(12.6,p)],K,0.15);
  orLosa("conc",0.06,10,sal+0.15,18,H,p,[],C3(0x9a978c));orLosa("conc",0.06,18,w-0.06,d-0.1,H,p,[[10.4,36.4,14,39.4]],C3(0x9a978c));orB("stuc",sal+0.15,17.9,w-0.06,18,H-0.25,p,C3(0xa8352a));
  /* escala al segundo piso y barandas; el tubo de bajada queda en un claro de la baranda */
  for(let i=0;i<16;i++)orBC("conc",0.3,5+i*0.3125,1.9,5.3125+i*0.3125,Math.max(y,y+i*BOM.P/16-0.15),y+(i+1)*BOM.P/16,C3(0x8c8a82));for(const q of [0.95,0.5])aseg("met",[1.95,y+0.18+q,5],[1.95,p+q,10],0.04,C3(0x3f5f78));for(let i=0;i<5;i++)aseg("met",[1.95,y+0.2+i*0.68,5.1+i*1.2],[1.95,y+1.16+i*0.68,5.1+i*1.2],0.035,C3(0x3f5f78));orBaranda(2,10.06,sal,10.06,p,C3(0x3f5f78));orBaranda(sal+0.1,10.1,sal+0.1,17.9,p,C3(0x3f5f78));orBaranda(sal+0.2,18.06,7.3,18.06,p,C3(0x3f5f78));orBaranda(8.8,18.06,w-0.1,18.06,p,C3(0x3f5f78));
  acylL("cromo",8.05,y,17.3,0.05,B_ALTO+0.1,10,BC.metal,false);orCol(8,17.25,8.1,17.35,y,T);acylL("goma",8.05,y+0.005,17.3,0.6,0.03,14,C3(0x2a2c2c),true);
  /* sala de máquinas: calles pintadas, manchas, colgadores, mangueras y tablero de turnos; los carros no están */
  for(const x of [6,9.4,12.8])for(const q of [-1,1])orPlano("pint",x+q*1.35-0.05,1.5,x+q*1.35+0.05,14.5,y+0.012,true,BOC.ama);for(const [x,z,r] of [[6.2,6,0.9],[9.3,10.4,1.2],[12.6,4.6,0.7],[12.9,11,1]])acylL("dark",x,y+0.008,z,r,0.006,14,C3(0x24221f),true);
  orEn(w-0.08,2.2,Math.PI/2,0,()=>{orB("wood",0,0,11,0.03,y+1.6,y+1.85,C3(0x6a4a34));for(let i=0;i<14;i++)boTraje(0.5+i*0.76,0,y,R);});for(let i=0;i<10;i++)if(R()<0.5)orB("goma",w-0.65,2.6+i*1.05,w-0.3,2.85+i*1.05,y,y+0.34,C3(0x24262a));
  for(const [x,z,c] of [[5.5,15.4,0xb8b09c],[6.3,16.2,0xa8352a],[11.6,15.6,0xb8b09c],[13.6,14.9,0x8a8a5a]])boRollo(x,z,y,C3(c));{let q=[10,y+0.05,2];for(let i=1;i<16;i++){const t=[10+Math.sin(i*0.9)*1.1,y+0.05,2+i*0.75];aseg("fab",q,t,0.075,C3(0xa89c84));q=t;}}
  orB("lac",10,17.93,13.6,17.99,y+1.1,y+2.2,BC.blanco);for(let i=0;i<5;i++)for(let j=0;j<8;j++)if(R()<0.6)orB("lac",10.15+j*0.43,17.915,10.45+j*0.43,17.93,y+1.2+i*0.19,y+1.32+i*0.19,C3([0xa8352a,0x3f6f9c,0x4a7a4a][Math.floor(R()*3)]));
  rbEscritorio(5,1,0,y,R,0x6c7276);rbSilla(5.7,0.6,0.4,y,0x3a3d40,true);
  /* pasillo de abajo: casilleros y banca */
  for(let i=0;i<9;i++){const z=19+i*0.62,o=R()<0.5;orBC("met",0.1,z,0.55,z+0.6,y,y+1.9,cmul(C3(0x9a3a30),0.85+R()*0.25));orCara("dark","e",0.553,z+0.06,z+0.54,y+0.1,y+1.8,BC.negro);if(o)orEn(0.56,z+0.04,0.3+R()*0.6,0,()=>orB("met",0,0,0.5,0.02,y+0.06,y+1.84,C3(0x9a3a30)));else orB("met",0.555,z+0.04,0.57,z+0.56,y+0.06,y+1.84,C3(0x9a3a30));}
  orBC("wood",3.4,24.4,3.8,27.6,y+0.4,y+0.46,BC.madera);for(const z of [24.6,27.3])orBC("met",3.45,z,3.75,z+0.06,y,y+0.4,BC.grisO);orEscombro(2.2,38.6,1.7,1.8,y,1.4,16,R);
  /* casino y cocina */
  rbMeson(sal+0.6,25.9,0,4,y,0x7a4432,R,false);rbRefri(13.9,26.2,Math.PI,y,0xd0cec4,R);for(let i=0;i<3;i++){const x=6.6+i*2.9,c=i===1;rbMesa(x,21.6,0.1*i,y,0x8a6a44,c);rbSilla(x+0.8,21.6,Math.PI/2,y,0x3f6f9c,R()<0.3);rbSilla(x-0.8,21.8,-Math.PI/2,y,0x3f6f9c,R()<0.5);}orB("lac",14.86,20,14.93,22.4,y+1.2,y+2,BC.blanco);
  /* material: repisas, escalas de mano y mangueras */
  for(const x of [5.2,8.6])rbRepisa(x,33.3,0,2.8,y,R,0.3,0x6c7276);rbRepisa(w-0.5,28,Math.PI/2,3.6,y,R,0.25,0x6c7276);for(let i=0;i<3;i++)boRollo(6+i*0.9,29.4+R(),y,C3([0xb8b09c,0xa8352a,0x8a8a5a][i]));for(const q of [0,0.4])aseg("met",[11.8+q,y+0.05,28],[11.8+q,y+2.5,27.2],0.05,BC.metal);for(let i=1;i<9;i++)aseg("met",[11.8,y+0.05+i*0.27,28-i*0.088],[12.2,y+0.05+i*0.27,28-i*0.088],0.03,BC.metal);
  /* taller, con la losa de arriba caída en un rincón */
  orB("wood",5,40,9,40.7,y+0.82,y+0.9,C3(0x7a5c3c));orCol(5,40,9,40.7,y,y+0.9);for(const x of [5.05,8.85])orB("met",x,40.05,x+0.1,40.65,y,y+0.82,BC.grisO);for(let i=0;i<6;i++)if(R()<0.6)rbCosa(5.3+i*0.55,y+0.9,40.3,R);orEscombro(12.2,38,1.9,1.7,y,1.3,20,R);
  /* dormitorio: camas en dos filas, veladores y ropa */
  for(let i=0;i<5;i++){const x=sal+0.8+i*2,c=i===2;if(i!==2)giCatre(x,20.5+(i===2?1:0),0,p,0x3f5f78,false);giCatre(x,28.5,0,p,0x7a3a34,c);if(R()<0.7)orBC("wood",x+0.95,30.4,x+1.35,30.8,p,p+0.5,cmul(BC.madera,0.8));}
  for(let i=0;i<12;i++)orEn(5+R()*9,23+R()*5,R()*3,0,()=>lq("fab",[0,p+0.02,0.5],[0.4,p+0.02,0.5],[0.4,p+0.03,0],[0,p+0.03,0],C3([0x8a7a3c,0x3f5f78,0x7a3a34,0xb0aa98][i%4])));
  /* guardia: radio, mapa de la comuna y hoyo en la losa */
  rbEscritorio(5.2,32,0,p,R,0x8a6a44);rbSilla(5.9,33.4,0.3,p,0x3a3d40,false);orB("met",5.4,32.1,6,32.5,p+0.74,p+1.05,C3(0x3a4044));acylL("met",5.5,p+1.05,32.2,0.012,0.7,6,BC.metal,false);orB("lac",sal+0.17,36,sal+0.2,39.4,p+0.9,p+2.1,C3(0xb8b49c));for(let i=0;i<9;i++){const a=36.2+R()*2.8,h=p+1+R()*0.9;orB("lac",sal+0.2,a,sal+0.206,a+0.2+R()*0.5,h,h+0.03,C3(i%3?0x7c8a6a:0xa8352a));}
  tsKardex(9.4,40.4,Math.PI,p,R);tsKardex(8.8,40.4,Math.PI,p,R);for(const [a0,b0,a1,b1] of [[10.2,36.2,10.2,39.6],[10.2,36.2,14.2,36.2]])aseg("pint",[a0,p+0.9,b0],[a1,p+0.8,b1],0.05,BOC.ama);
  /* pasillo de arriba: trofeos y bancas */
  rbRepisa(0.4,14,Math.PI/2*-1+Math.PI,2.6,p,R,0.2,0x6a4a34);orPapeles(0.6,12,4,38,p,24,R);orPapeles(5,20.6,14,30.6,p,14,R);for(const z of [13,26,37])orB("met",1.8,z,2.6,z+0.14,T-0.06,T-0.005,BC.blanco);}};
function bomberosConstruir(){const {X,Z,W,L,P}=BOM,A=BOC;
  bEdificio({id:400,x:X,z:Z,ang:0,W,L,Y:0.2,v:5.6,ye:8,techo:"plano",col:0xb0aea4,zocalo:0x4a6a84,frentes:[
    {s:"n",t0:4.75,t1:15.05,i0:0.4,i1:15.4,d:41,tipo:"abierta",baja:0,cortina:0xc8c8c4,rubro:"cuartel",caja:[12.6,8,"industrial"],luz:true},{s:"n",t0:1.35,t1:4.45,tipo:"abierta",baja:0,cortina:0x3f5f78}],fuera(E,R){const B=BC.blanco;
    // portón de hojas vidriadas: la del medio, abatida hacia adentro y con los vidrios rotos
    for(let i=0;i<=3;i++){const a=4.9+i*3.33;orBC("met",a-0.05,0.02,a+0.05,0.14,0.2,5.8,B);}for(const [i,s] of [[0,0],[2,0]])for(let c=0;c<3;c++){const a=4.95+i*3.33+c*1.1;for(let h=0;h<5;h++){const y0=0.25+h*1.1;orB("met",a,0.05,a+1.05,0.1,y0,y0+0.06,B);if(R()>0.35)orCara("glass","n",0.07,a+0.05,a+1.02,y0+0.06,y0+1.08,BC.vidrio);}orB("met",a,0.05,a+0.06,0.1,0.25,5.75,B);}
    orCol(4.9,0.02,8.2,0.14,0.2,5.8);orCol(11.6,0.02,14.9,0.14,0.2,5.8);orEn(8.3,0.2,1.25,0,()=>{for(let h=0;h<=5;h++)orB("met",0,0,3.2,0.05,0.25+h*1.08,0.31+h*1.08,B);for(const a of [0,1.06,2.12,3.14])orB("met",a,0,a+0.06,0.05,0.25,5.7,B);orCol(0,-0.02,3.2,0.07,0.2,5.7);});
    // frontón gris con letras lisas, cornisa y tres focos
    orBC("stuc",4.6,-0.5,15.8,-0.02,6,7.7,A.gris);orB("stuc",4.6,-0.7,15.8,0,7.7,8.1,A.cel);for(let i=0;i<14;i++)if(i!==5)orB("met",6.2+i*0.6,-0.53,6.2+i*0.6+(i%3?0.36:0.24),-0.505,6.7,7.05,C3(0x3a3f44));for(const a of [7,10,13]){aseg("met",[a,8.1,-0.5],[a,8.4,-1.3],0.04,BC.grisO);orB("met",a-0.15,-1.45,a+0.15,-1.2,8.3,8.42,BC.negro);}
    // torre celeste con la sirena y costados azules
    orBC("stuc",0,-0.9,1.2,-0.02,0.1,10.2,A.cel);orBC("stuc",4.55,-0.9,4.75,-0.02,0.1,10.2,A.cel);orBC("stuc",0,-0.9,4.75,0.3,10.2,10.6,A.cel);orBC("stuc",0,0.02,0.25,2.6,8.1,10.2,A.cel);for(const [a,b] of [[-0.01,1.21]])orB("pint",a,-0.92,b,-0.9,0.1,3.4,A.azul);orB("pint",-0.02,-0.9,0,2.5,0.1,3.4,A.azul);orB("pint",15.1,-0.02,15.8,-0.004,0.2,3.2,A.azul);
    acylL("met",2.7,8.1,0.4,0.05,0.9,8,BC.grisO,false);acylL("lac",2.7,9,0.4,0.42,0.12,14,A.rojo,true);acylL("lac",2.7,9.12,0.4,0.2,0.28,12,A.rojo,true);acylL("lac",2.7,9.4,0.4,0.42,0.08,14,A.rojo,true);
    // reja azul del pasillo, de par en par
    orEn(1.4,-0.1,-1.9,0,()=>suRejaB(0,0,1.4,0,0.15,1.9,A.azul,0.14));suRejaB(3.2,-0.06,4.4,-0.06,0.2,1.8,A.azul,0.14);
    for(let i=0;i<3;i++)orBC("met",3+i*4.2,22+i*3,5+i*4.2,23.6+i*3,7.4,8.5,cmul(BC.metal,0.8));for(const [t,y] of [[24,4.2],[29,4.2],[34,4.2],[37.6,4.2]])suFalsaB("w",0,[t,t+1.6,y,y+1.2],2,4000+t|0);}});
  const caja=(id,r,a,b,y,t)=>CONFIG.botin.cajas.push({id,rotulo:r,x:+(X+a).toFixed(2),y,z:+(Z+b).toFixed(2),tabla:t,da:{}}),p=0.2+P;
  caja("bom-casino","CASINO",12.8,24,0.2,"civilian");caja("bom-material","MATERIAL",9.8,30,0.2,"industrial");caja("bom-dormitorio","DORMITORIO",11.6,26,p,"civilian");caja("bom-guardia","GUARDIA",8.4,35.6,p,"civic");caja("bom-patio","BODEGA DEL PATIO",22,62,0.15,"industrial");
  estEn("@bom",X,Z,0,bomPatio);}
/* ---- patio del fondo: pórtico, muro, portón de tablas, antena y bodega de lata ---- */
function bomPatio(){const R=aRand(6401),A=BOC,Y=0.15,F=91.6,H=C3(0x9a978e);
  for(let i=0;i<4;i++)for(let j=0;j<7;j++)orPlano("conc",0.4+i*6.1,43+j*6.9,6.4+i*6.1,49.8+j*6.9,Y+0.015,true,cmul(H,0.8+R()*0.22));
  orBC("stuc",6,F-0.5,7,F+0.5,0.1,5.6,A.cel);orBC("stuc",15.6,F-0.5,16.6,F+0.5,0.1,5.6,A.cel);orBC("stuc",6,F-0.5,16.6,F+0.5,5.6,6.5,A.cel);orB("pint",8.4,F+0.5,14,F+0.51,5.8,6.3,A.azul);
  orEn(7,F-0.4,-1.2,0,()=>suRejaB(0,0,3.8,0,Y,2.2,A.azul,0.2));orEn(15.6,F-0.4,-2.2,0,()=>suRejaB(0,0,3.8,0,Y,2.2,A.azul,0.2));
  for(let i=0;i<3;i++)orBC("conc",16.7+i*1.5,F-0.12,18.2+i*1.5,F+0.1,0.1,2.15,cmul(H,0.75+R()*0.15));orBC("conc",0,F-0.12,5.9,F+0.1,0.1,2.15,cmul(H,0.8));for(let i=0;i<7;i++)orB("wood",21.3,F-0.06,25.4,F+0.02,0.2+i*0.28,0.46+i*0.28,cmul(C3(0x9a6a34),0.8+R()*0.3));orCol(21.3,F-0.1,25.4,F+0.06,0.1,2.2);for(const a of [21.22,25.4])orBC("met",a,F-0.1,a+0.08,F+0.08,0.1,2.4,BC.negro);
  for(const [p,q] of [[0.2,5.8],[16.8,21]])for(let i=0;i<24;i++){const f=t=>[lerp(p,q,t),2.3+Math.cos(t*60)*0.16,F+Math.sin(t*60)*0.14];aseg("met",f(i/24),f((i+1)/24),0.02,BC.metal);}
  // antena de celosía
  const P=(h,s)=>{const e=lerp(0.55,0.28,h/21);return [13.2+(s===0?-e:s===1?e:0),Y+h,76+(s===2?e:-e*0.6)];};for(let h=0;h<21;h+=1.5)for(let s=0;s<3;s++){aseg("met",P(h,s),P(h+1.5,s),0.06,C3(h%6<3?0x9a3a30:0xb8b6ae));aseg("met",P(h,s),P(h+1.5,(s+1)%3),0.03,BC.grisO);aseg("met",P(h,s),P(h,(s+1)%3),0.03,BC.grisO);}orCol(12.6,75.6,13.8,76.6,Y,21);orBC("conc",12.4,75.3,14,76.9,0.1,0.35,H);
  // bodega de lata abierta, tambores y mangueras tendidas a secar
  orBC("zinc",17.6,53,17.7,66,0.1,3.1,C3(0x8c9094));orBC("zinc",25.4,53,25.5,66,0.1,3.1,C3(0x8c9094));orBC("zinc",17.7,53,25.4,53.1,0.1,3.1,C3(0x8c9094));orBC("zinc",17.4,52.8,25.7,66.2,3.1,3.2,C3(0x7c7a74));for(let i=0;i<4;i++){acylL("met",18.6+i*0.7,Y,54,0.29,0.88,12,C3([0x9a3a30,0x3f5f78,0x6a6a5a,0x9a3a30][i]),true);orCol(18.35+i*0.7,53.75,18.85+i*0.7,54.25,Y,Y+0.88);}rbRepisa(24.9,56,Math.PI/2,4,Y,R,0.25,0x6c7276);
  for(const b of [56,62])orBC("met",2,b,2.12,b+0.12,0.1,4,BC.grisO);aseg("met",[2.06,4,56.06],[2.06,4,62.06],0.06,BC.grisO);for(let i=0;i<5;i++)orB("fab",2.02,56.8+i*1,2.1,56.92+i*1,0.5+R()*0.8,4.02,i%2?C3(0xb8b09c):A.rojo);
  for(const [a,b] of [[7,52],[9.2,57]]){orEn(a,b,0.2+b,0,()=>{orBC("plas",0,0,1.6,0.4,Y,Y+0.75,C3(0xb85a2c));});}orPapeles(1,44,24,90,Y+0.02,30,R);for(let i=0;i<16;i++){const a=i%2?0.6+R()*0.8:24+R()*1.2,b=46+R()*42;if(a>17&&b<67)continue;pzMata(BOM.X+a,Y,BOM.Z+b,0.8+R()*0.6,0.4+R()*0.6,R()<0.4?0x8a8252:0x64743e);}}
