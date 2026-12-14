/* Metrorunners · js/mundo/maipu-meds-interior.js — centro médico de Chacabuco por dentro. Lo sabido: medicina deportiva en el piso 2, instituto con entrada propia,
   clínica dental en el último, y en la calle ropa, telefonía, farmacia y estacionamiento. No hay planos ni fotos interiores publicadas: el reparto es supuesto
   y lo que no se sabe va derrumbado. Usa cpEscala/cpRecinto (maipu-citypoint-interior.js), los muebles de maipu-medicos-muebles.js y los de aquí. Importa el orden de carga. */
"use strict";
const meCielo=p=>p<4?ME_F[p+1]-ME_LOSA:ME_T-ME_LOSA;
function* medsDetalle(){const C=CPC,[a,b]=ME_ESC,H=[a+0.1,b+0.1,a+4.3,ME_ESC[3]-0.1],d=0.3,P=[ME_W+d,ME_S+d,ME_E-d,ME_N-d],U=[ME_UW+d,ME_US+d,ME_UE-d,ME_UN-d];pyFr();PY=0;
  for(let p=0;p<5;p++){const y=ME_F[p],t=meCielo(p),R=p<4?P:U;
    ACH="";if(p)for(const q of cpTrozos(p<4?P:[ME_UW,ME_US,ME_UE,ME_UN],[H]))pyBC("conc",...q,y-ME_LOSA,y,C.blanco,4|8);
    ACH="@m"+p;for(const q of cpTrozos(R,p?[H]:[]))pyPlano(p?"pyter":"pybal",...q,y+0.002,true,C3(p?0xd2d4d2:0xcdc8bd));for(const q of cpTrozos(R,p<4?[H]:[]))pyPlano("pint",...q,t-0.004,false,C3(0xd6d4cc));
    const k=C3(0xdcdad2);pyCara("pint","n",R[1]+0.005,R[0],R[2],y,p<4?t:y+0.85,k);pyCara("pint","e",R[0]+0.005,R[1],R[3],y,t,k);yield;pyFr();}
  ACH="";cpEscala(ME_ESC,ME_ASC,ME_F,0,ME_T-ME_LOSA);yield;pyFr();
  // recepción del instituto, espera junto a la escala y restos en los pasillos
  const L=(p,id,r,f,t,o)=>{ACH="@m"+p;mdLocal([id,...r,f,t,Object.assign({f:"nada"},o)],ME_F[p],meCielo(p)-0.004-ME_F[p]);pyFr();};
  ACH="@m0";mdTab("e",-73,161,176.5,ME_F[0],meCielo(0)-0.004);L(0,"hall",[-72.9,161.2,-58.5,174.8],"n","recepcion",{c:MEC.marino});L(0,"esp",[-58.3,156.1,-50.1,165.8],"n","espera",{sinPiso:1});yield;pyFr();
  for(let p=1;p<5;p++){const x=p<4?[ME_W+0.4,ME_E-0.4]:[ME_UW+0.4,ME_UE-0.4];L(p,"pn",[x[0],161.1,x[1],163.3],"w","restos",{n:30});if(p<4)L(p,"ps",[x[0],150.1,x[1],152.3],"w","restos",{n:30});yield;pyFr();}
  ACH="";for(const [e,n,y] of [[-45,149,3.4],[-43,160.5,3.4],[-40,170.5,3.4],[-65.5,168,3.4],[-80,165,3.4],[-58.6,156,7.2],[-51,169,7.2],[-45,157,7.2],[-75,162.2,7.2],[-58.6,156,10.8],[-45,162.2,10.8],[-75,162.2,10.8],[-58.6,156,14.2],[-45,162.2,14.2],[-75,162.2,14.2],[-58.6,156,17.6],[-49,167,17.6],[-49,155,17.6]])alit(0xffe0b8,pyX(e),y,pyZ(n),0.34);
  PY=0;}
// recintos sin frente propio, o con algún lado compartido: qué lados llevan tabique
const ME_LADOS={"0ropa":"nw","0tel":"nw","0farma":"w","0loc1":"ws","0loc2":"ws","0esta":""};
function meMarco(L,p){cpRecinto(L,ME_F[p],meCielo(p)-0.004,p<4?[ME_W+0.35,ME_S+0.35,ME_E-0.35,L[4]===175?174.9:ME_N-0.35]:[ME_UW+0.35,ME_US+0.35,ME_UE-0.35,ME_UN-0.35],ME_LADOS[p+L[0]],p>0);}
/* ---- rubros propios ---- */
// farmacia de hierbas: estanterías de madera con frascos, mesón con vitrina y cajonera de boticario al fondo
MD.farmacia=function(R){const W=ML.W,D=ML.D,c=MEC.verde;mdPiso(0xcfc8b4);
  for(const s of ["l","r"])mlTramo(s,1.1,0.38,(w,d)=>{pb("wood",0,0,0,w,2.3,0.04,MDC.madera);for(const x of [0,w-0.03])pb("wood",x,0,0.04,x+0.03,2.3,d,MDC.madera);for(let y=0.1;y<2.2;y+=0.36){pb("wood",0.03,y,0.04,w-0.03,y+0.022,d-0.02,MDC.madera);mlProductos(0.06,w-0.06,y+0.023,0.08,0.3,mlPick(R,["frasco","remedio"]),R,0.75);}pb("lac",0,2.3,0,w,2.65,d+0.02,c);pcol(0,0,w,d,2.3);},2.6,2);
  mlTramo("b",1.2,0.45,(w,d)=>{pb("wood",0,0,0,w,2.4,d-0.08,MDC.madera);for(let y=0.15;y<2.1;y+=0.27)for(let x=0.05;x<w-0.28;x+=0.285){const s=R()<0.25?0.1+R()*0.2:0.01;pb("wood",x,y,d-0.08,x+0.26,y+0.24,d-0.07+s,cmul(MDC.madera,0.85+R()*0.25));pb("cromo",x+0.11,y+0.1,d-0.07+s,x+0.15,y+0.13,d-0.05+s,MLM);}pcol(0,0,w,d,2.4);},0.2);
  mlSuelta(0.2,2.0,Math.max(2,W-2),0.55,0,(w,d)=>{pb("wood",0,0,0,w,0.5,d,MDC.madera);pb("glass",0.02,0.5,0.02,w-0.02,0.98,d-0.01,MLB);pb("wood",-0.02,0.98,-0.02,w+0.02,1.02,d+0.02,MDC.madera);mlProductos(0.1,w-0.1,0.51,0.1,0.4,"remedio",R,0.8);mlCaja(0.4,1.02,0.1);pcol(0,0,w,d,1.03);});
  for(let z=4.2;z+1.6<D-1.4;z+=2.6)mlSuelta(W/2-0.45,z,0.9,1.6,0,(w,d)=>{for(const y of [0.1,0.5,0.9])pb("wood",0,y,0,w,y+0.03,d,MDC.madera);for(const x of [0,w-0.04])for(const q of [0,d-0.04])pb("wood",x,0,q,x+0.04,1.2,q+0.04,MDC.madera);mlProductos(0.06,w-0.06,0.53,0.2,0.5,"frasco",R,0.7);pcol(0,0,w,d,1.2);});mdTirado(R,44,[0xe6e4dc,0x7a9a5a,0xb89a70,0xd8d2c0]);};
// estacionamiento del primer piso: pilares, calzos pintados, caseta de cobro y rampa tapada por el derrumbe
MD.parking=function(R){const W=ML.W,D=ML.D;PF=ML.pf;pb("conc",0,0.004,0,W,0.007,D,mlRGB(0x77756f),1|2|8|16|32);for(let z=5;z<D-9;z+=2.6)for(const x of [0.1,W-4.9])pb("lac",x,0.009,z,x+4.8,0.011,z+0.1,MEC.amar,1|2|8|16|32);
  for(let z=5.6;z<D-6;z+=7.8)for(const x of [0.25,W-0.75])mlSuelta(x,z,0.5,0.5,0,(w,d)=>{pb("conc",0,0,0,w,ML.h,d,CPC.horm);pb("lac",-0.005,0.2,-0.005,w+0.005,1.0,d+0.005,MEC.amar);pcol(0,0,w,d,ML.h);});
  mlSuelta(0.3,D-5.6,1.7,2.2,0,(w,d)=>{pb("lac",0,0,0,w,1.0,d,MLB);pb("glass",0.03,1.0,0.03,w-0.03,2.1,d-0.03,MDC.cel);for(const x of [0,w-0.06])for(const z of [0,d-0.06])pb("met",x,1.0,z,x+0.06,2.1,z+0.06,MLG);pb("lac",-0.1,2.1,-0.1,w+0.1,2.3,d+0.1,MEC.azul);pcol(0,0,w,d,2.3);});
  mlSuelta(3.2,D-8.4,0.35,0.35,0,()=>{pb("lac",0,0,0,0.35,1.05,0.35,MEC.rojo);aseg("lac",WPd(0.17,0.95,0.17),WPd(3.2,0.1,0.6),0.07,MLB);pcol(0,0,0.35,0.35,1.05);});
  mlSuelta(0.3,0.3,W-4,3.4,0,(w,d)=>mdMonton(w,d,R,1.9));mlSuelta(W*0.4,D*0.42,2.6,1.8,0,(w,d)=>mdMonton(w,d,R,1));
  for(let i=0;i<4;i++)mlSuelta(1+R()*(W-3),6+R()*(D-18),0.64,0.64,0,()=>{for(let k=0;k<1+i%3;k++)CY("goma",0.32,k*0.2,0.32,0.31,0.19,MLN,12);pcol(0.05,0.05,0.59,0.59,0.4);});mdTirado(R,50);};
// sala de clases: pizarra, mesa del profesor, sillas con paleta corridas y volcadas
function mePizarra(w){pb("met",0,0.95,0,w,2.15,0.03,MLG);pb("lac",0.04,0.99,0.03,w-0.04,2.11,0.035,MLB);pb("met",0.2,0.93,0.03,w-0.2,0.95,0.1,MLG);for(const [a,b,h] of [[0.4,1.5,1.8],[0.4,1.2,1.62],[0.4,1.7,1.44]])pb("lac",a,h,0.035,b,h+0.015,0.037,MDC.azul);}
MD.aula=function(R){const W=ML.W,D=ML.D;mdPiso(0xc0c4c2);mlMuro("b",(W-4)/2,4,0.12,(w)=>mePizarra(w));mlSuelta(W-3,1.2,1.5,0.7,0,(w,d)=>mdEscritorio(w,d,R));PF=ML.pf;pb("lac",W/2-0.18,ML.h-0.45,3,W/2+0.18,ML.h-0.3,3.35,MLB);pb("met",W/2-0.02,ML.h-0.3,3.15,W/2+0.02,ML.h,3.19,MLG);
  const c=mlRGB(0x2a3a7a);for(let z=2.9;z+0.8<D-1.3;z+=1.3)for(let x=0.9;x+0.7<W-0.8;x+=1.25){const q=R();if(q<0.3)continue;const X=x+(R()-0.5)*0.2,Z=z+(R()-0.5)*0.2;
    if(q<0.45)mlSuelta(X,Z,0.75,0.55,0,()=>{pb("plas",0.1,0.02,0.02,0.15,0.46,0.46,c);pb("plas",0.15,0.02,0.03,0.6,0.06,0.45,c);for(const u of [0.06,0.42])aseg("met",WPd(0.12,0.1,u),WPd(0.66,0.28,u),0.025,MLV);pcol(0.08,0,0.62,0.48,0.4);});
    else mlSuelta(X,Z,0.7,0.6,0,()=>{mlSilla(c,"plas");pb("met",0.42,0.44,0.2,0.45,0.7,0.23,MLV);pb("wood",0.2,0.7,0.0,0.5,0.72,0.34,MDC.madera);});}
  mdTirado(R,40,[0xe6e4dc,0xe6e4dc,0xd8d2c0,0x2a3a7a,0xb89a70]);};
MD.computacion=function(R){const W=ML.W,D=ML.D;mdPiso(0xaab0b4);mlMuro("b",(W-3)/2,3,0.12,(w)=>mePizarra(w));
  for(let z=2.2;z+1.4<D-1.3;z+=2.1)mlSuelta(0.8,z,W-2.2,0.7,0,(w,d)=>{pb("lac",0,0.71,0,w,0.75,d,MLB);for(let x=0;x<=w-0.04;x+=(w-0.05)/Math.max(1,Math.round(w/1.4)))pb("met",x,0,0.05,x+0.05,0.71,d-0.05,MLG);
    for(let x=0.25;x+0.6<w;x+=0.95){const q=R();if(q<0.4)mdPantalla(x,0.8,0.12,0.5);else if(q<0.55)pb("dark",x,0.75,0.15,x+0.5,0.79,0.43,MLV);if(R()<0.5)pb("dark",x+0.05,0.75,0.45,x+0.45,0.77,0.6,MLN);if(R()<0.35)pb("dark",x,0.02,0.15,x+0.18,0.42,0.55,MLN);}pcol(0,0,w,d,0.76);});
  for(let z=3;z+0.6<D-1.3;z+=2.1)for(let x=1.1;x+0.6<W-1.6;x+=1.9)if(R()<0.5)mlSuelta(x,z-0.05,0.6,0.58,0,()=>mdGiro(R));mdTirado(R,30);};
MD.biblioteca=function(R){const W=ML.W,D=ML.D;mdPiso(0xb9ab94);const c=mlRGB(0x8a6a4a);
  for(let x=0.4;x+0.6<W*0.6;x+=1.75)mlSuelta(x,0.4,D-3.2,0.6,1,(w,d)=>{for(const u of [0,w/2-0.02,w-0.04])pb("wood",u,0,0,u+0.04,2.0,d,c);pb("wood",0,0,d/2-0.015,w,2.0,d/2+0.015,c);for(const y of [0.1,0.48,0.86,1.24,1.62]){pb("wood",0,y,0,w,y+0.025,d,c);for(const z of [0.03,d/2+0.04])mlProductos(0.06,w-0.06,y+0.026,z,z+0.22,"libro",R,0.8);}pb("wood",0,2.0,0,w,2.04,d,c);pcol(0,0,w,d,2.04);});
  for(let z=1.3;z+1<D-1.4;z+=2.6)for(const x of [W*0.64,W*0.64+3.4])mlSuelta(x,z,2.2,1,0,(w,d)=>{pb("wood",0,0.72,0,w,0.76,d,MDC.madera);for(const u of [0.06,w-0.12])for(const q of [0.06,d-0.12])pb("wood",u,0,q,u+0.06,0.72,q+0.06,c);mlProductos(0.2,w-0.2,0.76,0.2,0.5,"libro",R,0.85);pcol(0,0,w,d,0.77);});mdTirado(R,60,[0xe6e4dc,0xe0dccc,0x8a3a30,0x2a4a7a,0xd8cfae]);};
/* ---- qué va en cada nivel (formato en maipu-citypoint-locales.js) ---- */
const meSur=(id,l)=>cpFila(id,142.6,150,"n",-36.1,l);
const ME_LOCALES=[
  [["ropa",-62,142.6,-36.1,156,"e","moda",{f:"nada",c:0xb8202c,pal:"hombre",b:"civilian",r:"TIENDA DE ROPA"}],["tel",-50,156,-36.1,165.2,"e","telefonia",{f:"nada",b:"lab",r:"TELEFONÍA"}],["farma",-44,165.2,-36.1,176.5,"e","farmacia",{f:"nada",b:"medical",r:"FARMACIA"}],
   ["loc1",-51.2,166,-44,176.5,"n","dano",{f:"nada",q:[[-49.5,173,-45.5,176.5]]}],["loc2",-58.4,166,-51.2,176.5,"n","dano",{f:"nada",q:[[-57,173,-53,176.5]],b:"civilian",r:"LOCAL DERRUMBADO"}],["banos0",-73,156,-66,161,"n","banos",{f:"puerta"}],
   ["esta",-87,142.6,-73,176.5,"n","parking",{f:"nada",q:[[-82.6,170,-75,176.5]]}],["bod",-73,142.6,-62,156,"w","bodega",{f:"abierto",va:[[148,151]],b:"industrial",r:"BODEGA"}]],
  [["kine",-60,163.4,-43.6,175,"s","kine",{f:"abierto",va:[[-58.5,-54],[-49,-46]],v:1,b:"medical",r:"KINESIOLOGÍA"}],["rx",-43.6,163.4,-36.1,176.5,"s","rayos",{f:"puerta",b:"medical",r:"RAYOS X"}],["fichas",-73,163.4,-60,175,"s","archivo",{f:"puerta",b:"civic",r:"FICHAS"}],
   ["d2n",-87,163.4,-73,176.5,"s","dano",{f:"abierto",va:[[-82,-78]]}],["rec",-57,152.4,-46.5,161,"n","recepcion",{f:"abierto",va:[[-56,-47]],c:MEC.azul}],["esp",-46.5,152.4,-36.1,161,"n","espera",{f:"abierto",va:[[-45.5,-39]]}],
   ["d2w",-87,152.4,-66,161,"n","dano",{f:"abierto",va:[[-84,-80],[-72,-69]],b:"medical",r:"BOX DERRUMBADO"}],["ba2",-66,152.4,-60.2,155.9,"s","banos",{f:"puerta"}],
   ...meSur("s2",[[4.6,"consulta",{e:"trauma",b:"medical",r:"TRAUMATOLOGÍA"}],[4.6,"consulta",{e:"trauma"}],[4.6,"consulta",{e:"cardio"}],[4.8,"eco",{b:"medical",r:"ECOGRAFÍA"}],[5.6,"enfermeria",{b:"medical",r:"PROCEDIMIENTOS"}],[26.7,"dano",{f:"abierto",va:[[-70,-66],[-84,-80]]}]])],
  [["a1",-73,163.4,-60,176.5,"s","aula",{f:"puerta"}],["a2",-60,163.4,-48,176.5,"s","aula",{f:"puerta",b:"civic",r:"SALA DE CLASES"}],["pc",-48,163.4,-36.1,176.5,"s","computacion",{f:"puerta",b:"lab",r:"SALA DE COMPUTACIÓN"}],["d3n",-87,163.4,-73,176.5,"s","dano",{f:"abierto",va:[[-82,-78]]}],
   ["bib",-57,152.4,-36.1,161,"n","biblioteca",{f:"abierto",va:[[-50,-46]],b:"civic",r:"BIBLIOTECA"}],["a3",-78,152.4,-66,161,"n","aula",{f:"puerta"}],["d3w",-87,152.4,-78,161,"n","dano",{f:"abierto",va:[[-84,-81]]}],["ba3",-66,152.4,-60.2,155.9,"s","banos",{f:"puerta"}],
   ...meSur("s3",[[12,"aula"],[12,"aula",{b:"civic",r:"SALA DE CLASES"}],[26.9,"dano",{f:"abierto",va:[[-72,-68],[-84,-80]]}]])],
  [["enf",-60,163.4,-48,176.5,"s","enfermeria",{f:"puerta",v:1,b:"medical",r:"TALLER DE ENFERMERÍA"}],["lab",-48,163.4,-36.1,176.5,"s","lab",{f:"puerta",b:"lab",r:"LABORATORIO"}],["a4",-73,163.4,-60,176.5,"s","aula",{f:"puerta"}],["d4n",-87,163.4,-73,176.5,"s","dano",{f:"abierto",va:[[-82,-78]]}],
   ["d4e",-57,152.4,-36.1,161,"n","dano",{f:"abierto",va:[[-54,-50],[-43,-39]],b:"civic",r:"OFICINA DERRUMBADA"}],["d4w",-87,152.4,-66,161,"n","dano",{f:"abierto",va:[[-80,-75]]}],["ba4",-66,152.4,-60.2,155.9,"s","banos",{f:"puerta"}],
   ...meSur("s4",[[12,"aula"],[11.9,"computacion",{b:"lab",r:"SALA DE COMPUTACIÓN"}],[27,"dano",{f:"abierto",va:[[-72,-68]]}]])],
  [["dent",-57,163.4,-41.3,172.3,"s","dental",{f:"abierto",va:[[-51,-48]],b:"medical",r:"CLÍNICA DENTAL"}],["esp5",-66,163.4,-57,172.3,"s","espera",{f:"abierto",va:[[-64,-59]]}],["rec5",-57,149.5,-47,161,"n","recepcion",{f:"abierto",va:[[-55.5,-49]],c:C3(0x3f9a3a)}],
   ["est5",-47,149.5,-41.3,161,"n","enfermeria",{f:"puerta",v:1,b:"medical",r:"ESTERILIZACIÓN"}],["ba5",-66,149.5,-60.2,155.9,"e","banos",{f:"puerta"}],["d5w",-79.1,149.5,-66,161,"n","dano",{f:"abierto",va:[[-74,-70]]}],["d5n",-79.1,163.4,-66,172.3,"s","dano",{f:"abierto",va:[[-76,-72]],b:"medical",r:"BOX DERRUMBADO"}]]
];
