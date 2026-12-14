/* Metrorunners · js/mundo/maipu-barrios-sitios.js — lugares propios de los barrios del poniente (Maipú real): el sitio eriazo entre El Carmen y La Colonia con su cierro de tableros pintados,
   el condominio de dos tiras de Gral. Ordóñez, el edificio blanco de Chacabuco con sus portones y el estacionamiento de enfrente con muros rayados.
   Fuentes (dic. 2026): vista de calle de 2025, satélite y mapa abierto. Estimado: los interiores, los pisos del condominio y los senderos del sitio. Script clásico. */
"use strict";
LJ_SIN.push([-541,-532,-290,-260],[-531,-523,-290,-235],[-461,-459,-156,-138]);
function sitiosConstruir(){
  lbBlock(597,-536.4,-273.2,25.6,8.6,90,"s",[1]);lbBlock(598,-526.4,-259.6,50,7.6,90,"n",[0,4]);
  // edificio blanco de tres pisos, revestido en planchas
  bEdificio({id:596,x:-467,z:-151,ang:0,W:14.8,L:23.3,Y:0.2,v:3,ye:10.4,techo:"plano",col:0xd4d3cc,zocalo:0x8a8880,frentes:[{s:"n",t0:6,t1:9,i0:0.5,i1:14.3,d:13,tipo:"abierta",baja:0.1,cortina:0x5c6460,rubro:"bodegam",caja:[7,9.4,"industrial"],luz:true},{s:"n",t0:1,t1:4.6,tipo:"cerrada",cortina:0x7a7c7a},{s:"n",t0:10.4,t1:13.8,tipo:"cerrada",cortina:0x7a7c7a}],
    fuera(E,R){for(let p=0;p<2;p++)for(let i=0;i<9;i++)for(const k of [0,1]){const a=0.5+i*1.54,y=3.6+p*3.3+k*1.45;orB("lac",...lcQ(E,"n",a,a+1.48,0.004,0.06),y,y+1.39,R()<0.07?C3(0x2a2c30):cmul(C3(0xd8d8d2),0.84+R()*0.16));}
      for(const l of ["e","w","s"]){const q=scLado(E,l),N=l==="s"?14.8:23.3;for(const y of [4.4,7.6])suHilera(l,q,1,N-1,l==="s"?4:6,y,y+1.3,5960+y*10+N);}}});
  estEn("@sit",0,0,0,()=>{lbEriazo();lbChacabuco();});}
// tramo de cierro entre dos puntos: f(largo) dibuja en el marco del tramo
const lbTramo=(a,b,f)=>orEn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]),0,()=>f(Math.hypot(b[0]-a[0],b[1]-a[1])));
const LB_SUR=[[-530.5,273.6],[-502,270],[-470,265.6],[-437,261],[-394,254],[-384,252.6]],LB_ERI=[...LB_SUR,[-384,172],[-412,172],[-412,179],[-527.6,179]];
/* ---- sitio eriazo: pasto seco, huellas de paso, árboles salpicados y el cierro roto ---- */
function lbEriazo(){const R=aRand(5971),Y=0.15,M=C3(0xa09a8c),K=[0x4a7a4a,0x7a4a6a,0x3a4a6a,0x8a6a3a,0x5a5a64];
  pzMalla("G",LB_ERI,Y+0.03,0x8c7c52,3,0x918157);for(const [P,w] of [[[[-528,240],[-500,232],[-470,236],[-440,226],[-410,236],[-388,250]],1.8],[[[-440,226],[-436,200],[-420,184]],1.4],[[[-505,268],[-490,250],[-470,236]],1.5]])rzSenda(P,w,0x9c8c68,R,()=>Y);
  // La Colonia: tableros de madera con pinturas; faltan paños para entrar
  for(let i=0;i+1<LB_SUR.length;i++)lbTramo(LB_SUR[i],LB_SUR[i+1],L=>{const n=Math.round(L/2.44),u=L/n;for(let k=0;k<n;k++){const a=k*u;orBC("wood",a,0.07,a+0.09,0.16,0.1,2.7,C3(0x5a4632));if(i*7+k===9||i*7+k===10||R()<0.04)continue;orBC("wood",a+0.02,0,a+u-0.02,0.05,0.1,2.45,cmul(C3(0xa88450),0.82+R()*0.3));
      if(R()<0.62){const q=C3(K[Math.floor(R()*5)]);orB("pint",a+0.02,0.052,a+u-0.02,0.056,0.5+R()*0.3,1.6+R()*0.7,q);if(R()<0.6)giRayadoN(a+0.2,a+u-0.2,0.064,0.5,1.9,R);}}});
  // El Carmen: zócalo bajo y reja; al norte y al oriente, muros de los vecinos
  lbTramo([-527.6,180],[-530.5,273.4],L=>{const n=Math.floor(L/3);for(let i=0;i<n;i++){if(i===5||i>10&&i<15)continue;orBC("conc",i*L/n,0,(i+1)*L/n-0.01,0.18,0.1,0.5,cmul(M,0.9+R()*0.2));if(i%9!==4)suRejaB(i*L/n+0.05,0.09,(i+1)*L/n-0.1,0.09,0.5,1.5,C3(0x2a2e2c),0.3);}});
  for(const [a,b] of [[[-520.4,179],[-412,179]],[[-411.8,172],[-384.2,172]],[[-384,172.2],[-384,252.4]]])lbTramo(a,b,L=>{const n=Math.round(L/3);for(let i=0;i<n;i++)if(R()>0.05)orBC(R()<0.3?"brick":"conc",i*L/n,0,(i+1)*L/n-0.01,0.14,0.1,2.1+(i%3)*0.04,cmul(M,0.84+R()*0.22));});
  const lv=PZ_LEVE;PZ_LEVE=true;let s=5972;for(const [x,z,h,t] of [[-522,196,9,0],[-523,222,8,2],[-524,250,9,1],[-498,204,7,1],[-484,256,6,2],[-462,212,7,0],[-446,246,6,2],[-428,206,7,1],[-404,190,8,0],[-400,232,6,2],[-506,240,6,0]])pzArbol(x,z,h,t,Y+0.004,s++);PZ_LEVE=lv;
  for(let i=0;i<90;i++){const x=-522+R()*134,z=184+R()*(70-(x+522)*0.1);pzMata(x,Y,z,0.7+R()*0.8,0.35+R()*0.7,R()<0.8?0xa89658:0x7a7a48);}
  orEscombro(-456,232,3.4,2.8,Y,1.2,22,R);orEscombro(-500,214,2.6,2.4,Y,0.8,16,R);orEscombro(-398,206,3,2.4,Y,1,18,R);orPapeles(-520,190,-390,250,Y+0.04,50,R);
  // carpa de lona con lo que dejó alguien
  orEn(-452,240,0.4,0,()=>{const T=C3(0x4a5c6a);lq("fab",[0,0.16,0],[3,0.16,0],[3,1.7,1.2],[0,1.7,1.2],T);lq("fab",[0,1.7,1.2],[3,1.7,1.2],[3,1.7,1.16],[0,1.7,1.16],T);lq("fab",[3,0.16,2.4],[0,0.16,2.4],[0,1.7,1.2],[3,1.7,1.2],cmul(T,0.8));for(const u of [0.04,2.96])aseg("wood",[u,Y,1.2],[u,1.72,1.2],0.05,BC.madera);orB("fab",0.4,0.8,2.4,1.5,Y+0.01,0.28,C3(0x6a5a4a));orB("caj",3.5,1,4.1,1.5,0.15,0.6,C3(0x9a7a4e));});
  CONFIG.botin.cajas.push({id:"eriazo-carpa",rotulo:"BOLSO",x:-449,y:0.15,z:242.9,tabla:"civilian",da:{}});}
/* ---- Chacabuco: portones del edificio blanco y estacionamiento con muros rayados ---- */
function lbChacabuco(){const R=aRand(5981),Y=0.15,W=C3(0xc8c6be),N=C3(0x26282c);
  orEn(-467.4,-156.6,0,0,()=>{for(const a of [0,5.6,9.8,15.4])orBC("stuc",a,0,a+0.6,0.4,0.1,2.8,W);for(const [a,b] of [[0.62,5.58],[10.42,15.38]]){orBC("zinc",a,0.16,b,0.22,0.1,2.3,N);orEn(0,0,0,0,()=>giRayadoN(a+0.3,b-0.3,0.15,0.5,1.9,R));}orEn(6.3,0.3,1.35,0,()=>orB("zinc",0,0,3,0.05,0.2,2.3,N));});
  for(const [a,b] of [[-482,-476.4],[-471.2,-466.2]])orEn(a,-169.2,0,0,()=>{const L=b-a;orBC("stuc",0,0,L,0.16,0.1,2.2,cmul(W,0.9));giRayadoN(0.3,L-0.3,-0.006,0.4,1.9,R);giRayadoN(0.3,L-0.3,0.17,0.4,1.9,R);});
  for(const [x,a,b] of [[-482,-226,-169.3],[-466.36,-226,-169.3]])for(let z=a;z<b-1;z+=3)orBC("conc",x,z,x+0.14,Math.min(b,z+2.98),0.1,2,cmul(W,0.72+R()*0.14));
  for(let i=0;i<18;i++)for(const [a,b] of [[-481.6,-477.2],[-470.9,-466.5]])orB("pint",a,-222+i*2.8,b,-221.9+i*2.8,Y+0.02,Y+0.028,C3(0xb0aca0));
  for(const [x,z] of [[-474,-200],[-474,-182]]){aseg("met",[x,Y,z],[x,6,z],0.07,N);orCol(x-0.1,z-0.1,x+0.1,z+0.1,Y,6);orB("met",x-0.7,z-0.1,x+0.7,z+0.1,5.95,6.05,N);}orEscombro(-479,-216,1.8,1.8,Y,0.8,14,R);orPapeles(-480,-224,-468,-172,Y+0.04,30,R);
  orEn(-475.6,-174.4,0,0,()=>{const K=C3(0x8a8f88);orBC("zinc",0,0,0.08,2,0.15,2.5,K);orBC("zinc",0,0,1.8,0.08,0.15,2.5,K);orBC("zinc",1.72,0.08,1.8,2,0.15,2.5,K);orB("zinc",-0.15,-0.15,1.95,2.15,2.5,2.58,K);orB("wood",0.1,0.1,1.7,0.6,0.15,0.95,BC.madera);});}
