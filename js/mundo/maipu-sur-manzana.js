/* Metrorunners · js/mundo/maipu-sur-manzana.js — edificios enteros (nivel A) de la manzana comercial de 5 de Abril (silueta 89) y de calle Chacabuco (silueta 120):
   multitienda de tres pisos, edificio de la esquina con Manuel Rodríguez y edificio comercial de la terraza.
   Fuentes (dic. 2026): Street View de mayo de 2025 y satélite: anchos, vanos, colores, pisos y equipos del techo. Letreros en blanco.
   Supuesto: la repartición de adentro (según otras multitiendas y edificios de su tipo) y las fachadas de atrás. Script clásico. */
"use strict";
[89,120,121].forEach(i=>SUR_HECHOS.add(i));
// hogar: camas armadas sin ropa, sillones corridos y repisas de loza casi vacías
MD.hogar=function(R){const W=ML.W,D=ML.D;mdPiso(0xcdc6ba);for(const s of ["l","r"])mlTramo(s,1.6,0.45,(w,d)=>{pb("lac",0,0,0,w,2.2,0.04,CPM.blanco);for(const y of [0.1,0.6,1.1,1.6]){pb("lac",0.02,y,0.04,w-0.02,y+0.03,d,MDC.madera);mlProductos(0.06,w-0.06,y+0.031,0.1,0.38,mlPick(R,["caja","doblada","frasco"]),R,0.82);}pcol(0,0,w,d,2.2);},1.4,1.8);
  for(let z=2,i=0;z+2<D-2;z+=3,i++)for(let x=1.6;x+1.6<W-1.2;x+=2.7){if(R()<0.2)continue;if(i%2)mlSuelta(x,z,1.8,0.85,0,(w,d)=>{const c=mlRGB(mlPick(R,[0x6a7078,0x8a7a62,0x5a3a34]));RB("fab",0,0.1,0,w,0.45,d,0.05,c,{n:1});RB("fab",0,0.4,0,w,0.85,0.22,0.05,c,{n:1});for(const a of [0,w-0.18])RB("fab",a,0.3,0,a+0.18,0.62,d,0.04,c,{n:1});pcol(0,0,w,d,0.85);});
    else mlSuelta(x,z,1.5,1.95,0,(w,d)=>{pb("wood",0,0.05,0,w,0.3,d,MDC.madera);pb("wood",0,0.05,0,w,1.1,0.06,MDC.madera);if(R()<0.7)RB("fab",0.04,0.3,0.08,w-0.04,0.52,d-0.03,0.05,mlRGB(0xd8d4c8),{n:1});pcol(0,0,w,d,0.55);});}
  mlSuelta(W/2-1,D-1.6,2,0.6,0,(w,d)=>{pb("lac",0,0,0,w,1,d,CPM.grisO);pb("lac",-0.02,1,-0.02,w+0.02,1.04,d+0.02,CPM.blanco);mlCaja(0.4,1.04,0.1);pcol(0,0,w,d,1.04);});mdTirado(R,Math.round(W*D/8));};
// barbería: espejos con repisa, sillones y banca de espera
MD.barberia=function(R){const W=ML.W,D=ML.D;mdPiso(0x8d8a86);mlTramo("l",1.5,0.35,(w,d)=>{pb("espejo",0.15,0.95,0.01,w-0.15,2,0.02,MLB);pb("wood",0.05,0.8,0,w-0.05,0.85,d,MDC.madera);mlProductos(0.1,w-0.1,0.851,0.08,0.28,"frasco",R,0.7);pcol(0,0,w,d,0.85);},0.4,1);
  for(let z=1;z+0.8<D-1;z+=1.5)mlSuelta(0.9,z,0.65,0.65,0,(w,d)=>{CY("cromo",0.32,0,0.32,0.26,0.05,MLM,14);CY("cromo",0.32,0.05,0.32,0.05,0.4,MLM,8);RB("fab",0.05,0.42,0.05,0.6,0.55,0.6,0.04,mlRGB(0x7a2a28),{n:1});RB("fab",0.5,0.5,0.08,0.62,1.1,0.57,0.04,mlRGB(0x7a2a28),{n:1});pcol(0.05,0.05,w,0.6,1.05);});mlSuelta(W-0.7,D/2-0.8,1.7,0.5,1,()=>mlBancada(3));mdTirado(R,18);};
/* ---- multitienda ---- */
const SM_PAL={mujer:0x7a4a8a,hombre:0x2f4a6a,ninos:0xd08a2a};
const SM_T={id:8901,r:[-204,-98,-173,-19],F:[0.2,5.2,9.8],T:14.4,P:[0,1,2].map(()=>[[-204,-98,-173,-19]]),esc:[-203.5,-60,-197.7,-56.8],kind:"shop",
  lados:{"0perf":"","0hombre":"","0mujer":"","0calz":"n","1mujer":"","1ninos":"","1joven":"","1hogar":"n","2cafe":"","2sillas":"s"},
  LOC:[[["perf",-186,-36,-173.4,-19.4,"w","perfumeria",{f:"nada",b:"civilian",r:"PERFUMERÍA"}],["hombre",-203.6,-36,-190,-19.4,"e","moda",{f:"nada",c:SM_PAL.hombre,pal:"hombre",b:"civilian",r:"ROPA DE HOMBRE"}],["mujer",-186,-57,-173.4,-36.4,"w","moda",{f:"nada",c:SM_PAL.mujer,pal:"mujer"}],
      ["acces",-203.6,-56.5,-190,-36.4,"e","foto",{f:"abierto",va:[[-50,-42]],c:0x3a6a8a,b:"lab",r:"FOTOGRAFÍA"}],["electro",-186,-78,-173.4,-57.4,"w","electro",{f:"abierto",va:[[-76,-60]],b:"lab",r:"ELECTRÓNICA"}],["calz",-203.6,-79.4,-190,-60.4,"e","moda",{f:"nada",c:0x6a4a34,pal:"hombre",b:"civilian",r:"CALZADO"}],
      ["bod",-203.6,-97.6,-190,-79.8,"e","bodega",{f:"abierto",va:[[-90,-86]],b:"industrial",r:"RECEPCIÓN DE CARGA"}],["dano",-186,-97.6,-173.4,-78.4,"w","dano",{f:"abierto",va:[[-92,-88]]}]],
    [["mujer",-186,-42,-173.4,-19.4,"w","moda",{f:"nada",c:SM_PAL.mujer,pal:"mujer",b:"civilian",r:"ROPA DE MUJER"}],["joven",-203.6,-42,-190,-19.4,"e","moda",{f:"nada",c:0xb03a34,pal:"mujer"}],["ninos",-186,-66,-173.4,-42.4,"w","moda",{f:"nada",c:SM_PAL.ninos,pal:"ninos",b:"civilian",r:"ROPA INFANTIL"}],
      ["tel",-203.6,-56.5,-190,-42.4,"e","telefonia",{f:"abierto",va:[[-52,-46]],b:"lab",r:"TELEFONÍA"}],["hogar",-203.6,-82,-190,-60.4,"e","hogar",{f:"nada",b:"civilian",r:"DORMITORIO"}],["dano",-186,-97.6,-173.4,-66.4,"w","dano",{f:"abierto",va:[[-84,-78]]}],["bod",-203.6,-97.6,-190,-82.4,"e","bodega",{f:"abierto",va:[[-92,-88]],b:"industrial",r:"TRASTIENDA"}]],
    [["sillas",-203.6,-42,-190,-19.4,"e","hogar",{f:"nada",b:"civilian",r:"MUEBLES"}],["cafe",-186,-42,-173.4,-19.4,"w","comedor",{f:"nada",b:"commercial",r:"CAFETERÍA"}],["cred",-186,-60,-173.4,-42.4,"w","modulos",{f:"abierto",va:[[-54,-48]],c:SM_PAL.mujer,b:"civic",r:"ATENCIÓN AL CLIENTE"}],
      ["ofi",-203.6,-80,-190,-60.4,"e","oficinas",{f:"abierto",va:[[-72,-68]],b:"civic",r:"ADMINISTRACIÓN"}],["dano",-186,-97.6,-173.4,-60.4,"w","dano",{f:"abierto",va:[[-82,-76]]}],["bod",-203.6,-97.6,-190,-80.4,"e","bodega",{f:"puerta",b:"industrial",r:"BODEGA"}]]],
  luz:[[-188,-26,4],[-188,-48,4],[-188,-70,4],[-188,-30,9],[-188,-66,9],[-188,-30,13],[-188,-64,13]],
  dentro(){for(let p=0;p<3;p++){ACH="@m"+p;const y=SM_T.F[p],t=suCielo(SM_T,p);for(let n=-28;n>-97;n-=9.5)for(const e of [-189.95,-186.45])pyBC("stuc",e,n,e+0.4,n+0.4,y,t,SUC.blanco);}ACH="";},
  fuera(){const C=SUC,[w,s,e,n]=SM_T.r,y=0.2,T=16.2,G=C3(0xa9b0b0),Z=C3(0xb4b5ae),A=[-193.7,-182],v=[[-177.6,-174.2,0.7,3.4],[-201,-198.6,0.7,3.4]];
    pyMuro("stuc","n",n,w,e,0.15,T,[[...A,y,3.5],...v],G,0.35);cpAcceso("n",n,...A,y,3.5,-189.6,-186.2);v.forEach((q,i)=>suVentana("n",n,...q,8910+i,C.alum));suJuntas("n",n,-188.2,e,4.8,T,3.1,0.8,C3(0x8d9696));
    const F=pySal("n",n);F(w+0.1,e-0.1,3.75,4.35,0,1.3,"met",C.alum);F(-202.2,-188.4,5,T-0.5,0.02,0.32,"lac",C3(0xdcdcd8));F(w,w+0.9,0.15,T,0,0.4,"met",C3(0x4c5254));F(-188.4,e,T-0.5,T+0.2,0,0.3,"met",C.alum);cpLetra("n",n+0.33,-198.6,8.2,7,1.1,C3(0x6a3a78));cpDisco("n",n,-195.1,10.6,0.8,C3(0x6a3a78),0.36);
    for(const a of [-195.5,-181])F(a,a+0.6,0.15,3.75,0,0.5,"stuc",C.blanco,true);
    pyMuro("stuc","e",e,s,n,0.15,T,[],Z,0.35);suJuntas("e",e,s,n,4,T,5.6,2.9,C3(0x8a8c86));pyMuro("stuc","w",w,s,n,0.15,T,[],Z,0.35);suJuntas("w",w,s,n,4,T,5.6,2.9,C3(0x8a8c86));
    const pS=[[-200,-195.6,y,3.8],[-189.6,-186.4,y,3]];pyMuro("stuc","s",s,w,e,0.15,T,pS,Z,0.35);suCortina("s",s,...pS[0],C3(0x7c8488));
    // patio de carga con muro oscuro y dos portones a la calle de la parroquia
    const D=C3(0x4a525c),g=[[-197.2,-192.2,0.15,4.4],[-191.2,-186.4,0.15,4.4]];pyMuro("conc","s",-110,w,e,0.15,7,g,D,0.3);suCortina("s",-110,...g[0],C3(0x8e9294));suCortina("s",-110,g[1][0],g[1][1],2.6,4.4,C3(0x8e9294));pyMuro("conc","w",w,-109.7,s,0.15,7,[],D,0.3);pyMuro("conc","e",e,-109.7,s,0.15,7,[],D,0.3);
    for(let i=0;i<5;i++)pyBC("wood",-182+i*1.4,-107.5,-180.9+i*1.4,-106.4,0.15,0.3+(i%3)*0.3,C3(0x8a6a48));
    // techo de plancha con lucarna al medio, caseta y equipos en los dos bordes
    pyBC("zinc",w+0.35,s+0.35,e-0.35,n-0.35,14.5,14.8,C3(0xb5ad9c));pyBC("glass",-189,s+0.6,-188,n-1,14.8,15,C.blanco);pyBC("zinc",-195,-65.5,-183,-50.5,14.8,16,C3(0xa69e8e));for(const a of [-203,-175.4])for(const b of [-28,-38,-48,-61,-72])for(const d of [0,1.8,3.6])suClima(a,b+d,14.8,1.3);pyBC("met",-203,-95,-194,-90,14.8,15.8,C.zinc);}};
/* ---- esquina con Manuel Rodríguez ---- */
const SM_E={id:8902,r:[-250,-48.5,-230,-21],F:[0.2,4.2,7.7],T:11,P:[0,1,2].map(()=>[[-250,-48.5,-230,-21]]),esc:[-249.6,-48.2,-243.8,-45],kind:"shop",
  lados:{"0banco":"","0ropa":"w","1com":"","1coc":"w"},
  LOC:[[["banco",-249.6,-35.4,-237.2,-21.4,"n","modulos",{f:"nada",c:0x2c4a7a,b:"commercial",r:"SUCURSAL"}],["ropa",-237.2,-35.4,-230.4,-21.4,"n","moda",{f:"nada",c:0xb84a3a,pal:"mujer",b:"civilian",r:"TIENDA DE ROPA"}],["bod",-242.2,-48.1,-230.4,-38.8,"n","bodega",{f:"abierto",va:[[-240,-237]],b:"industrial",r:"BODEGA"}],["arch",-249.6,-44.9,-244,-38.8,"n","archivo",{f:"puerta"}]],
    [["com",-249.6,-38,-230.4,-21.4,"s","comedor",{f:"nada",b:"commercial",r:"RESTAURANTE"}],["coc",-242.2,-48.1,-230.4,-40,"n","cocineria",{f:"nada",c:0x2a2422,c2:0xc8352c,b:"commercial",r:"COCINA"}],["ban",-249.6,-44.9,-244,-40,"n","banos",{f:"puerta"}]],
    [["ofi",-249.6,-35.4,-240.2,-21.4,"s","oficinas",{f:"abierto",va:[[-246,-243.6]],b:"civic",r:"OFICINAS"}],["dano",-240.2,-35.4,-230.4,-21.4,"s","dano",{f:"abierto",va:[[-237,-234]]}],["arch",-242.2,-48.1,-230.4,-38.8,"n","archivo",{f:"puerta",b:"civic",r:"ARCHIVO"}]]],
  luz:[[-243,-37,3],[-234,-30,3],[-240,-30,7],[-244,-37,10]],
  fuera(){const C=SUC,[w,s,e,n]=SM_E.r,y=0.2,T=11.6,B=C.blanco,vN=[[-248.8,-243.4,y,3.2],[-236.6,-231,y,3.2],[-247.8,-243.6,4.9,7],[-247.8,-243.6,8.3,10.5]];
    pyMuro("stuc","n",n,w,e,0.15,T,vN,B,0.3);cpAcceso("n",n,...vN[0],-246.8,-245);cpAcceso("n",n,...vN[1],-234.6,-232.8);suVentana("n",n,...vN[2],8920,B);suVentana("n",n,...vN[3],8921,B);
    const F=pySal("n",n);F(w-1.4,e,3.35,3.7,0,1.6,"stuc",B);suLetrero("n",n,-248.6,-243.6,3.7,4.6,C3(0xe4e4de),C.azulO);for(const a of [w,-243.1])F(a,a+0.7,0.15,11.6,0,0.3,"stuc",B,true);for(const a of [w,-241])F(a,a+0.5,0.15,3.35,1.1,1.6,"stuc",B,true);
    pyBC("met",w,-21.6,-242.4,-21,T,T+2.5,C3(0x1f2023));cpLetra("n",n+0.02,-248.6,12.3,5,0.8,C3(0xd8d4c8));cpDisco("n",n,-246.2,13.2,0.45,C.rojo,0.06);
    suLetrero("n",n,-242,-230.2,6.2,10.4,C3(0x2c5a94));F(-242,-230.2,7.2,9.9,0.2,0.22,"lac",C3(0x9a9c9c));for(const [a,h,r] of [[-240,8.4,0.9],[-238.2,8.9,0.7],[-237,8.1,0.8]])cpDisco("n",n,a,h,r,C3(0x55585a),0.24);cpLetra("n",n+0.22,-235.4,7.8,4.4,0.8,C3(0xe4e2da));
    // costado vidriado, con marquesina y cortinas cerradas
    const vW=[];for(const [a,b] of [[4.6,7.1],[8,10.6]])for(let i=0;i<4;i++)vW.push([-47.4+i*6.1,-41.8+i*6.1,a,b]);const cW=[0,1,2,3].map(i=>[-47+i*6.1,-42.4+i*6.1,y,3]);pyMuro("stuc","w",w,s,n,0.15,T,[...vW,...cW],B,0.3);vW.forEach((v,i)=>suVentana("w",w,...v,8930+i,C3(0xc8ccca)));cW.forEach((v,i)=>suCortina("w",w,...v,C3(i%2?0xb4b6b2:0x8c9294)));const L=pySal("w",w);L(s,n,3.35,3.7,0,1.8,"stuc",B);for(let i=0;i<5;i++)L(-48.2+i*6.1,-47.8+i*6.1,0.15,3.35,1.3,1.7,"stuc",B,true);
    pyMuro("stuc","e",e,s,n,0.15,T,[],C3(0xb2aea2),0.3);pyMuro("stuc","s",s,w,e,0.15,T,[],C3(0xb2aea2),0.3);pyBC("zinc",w+0.3,s+0.3,e-0.3,n-0.3,11.05,11.3,C3(0xc2c6c8));pyBC("stuc",-245,-42,-235,-30.4,11.3,12.8,C3(0xb9bcbc));for(let i=0;i<8;i++)suClima(-234.4+(i%2)*1.9,-45+Math.floor(i/2)*3,11.3,1.3);}};
/* ---- edificio comercial de la terraza (calle Chacabuco) ---- */
const SM_C={id:8903,r:[-99,152,-87.5,173.5],F:[0.2,4],T:7.6,P:[[[-99,152,-87.5,170]],[[-99,152,-87.5,173.4]]],esc:[-98.6,152.4,-92.8,155.6],kind:"shop",
  lados:{"0far":"w","1rest":""},
  LOC:[[["far",-95.2,162,-87.9,169.7,"n","farmacia",{f:"nada",b:"medical",r:"FARMACIA"}],["bod",-95.2,158.2,-87.9,162,"s","bodega",{f:"abierto",va:[[-91,-88.8]],b:"medical",r:"BODEGA DE REMEDIOS"}]],
    [["barb",-95.2,158.2,-87.9,164.6,"n","barberia",{f:"abierto",va:[[-92,-89.5]],b:"civilian",r:"BARBERÍA"}],["rest",-98.7,164.8,-87.9,173,"s","comedor",{f:"nada",b:"commercial",r:"LOCAL DE COMIDA"}]]],
  luz:[[-92,166,3],[-92,168,6.6]],
  fuera(){const C=SUC,[w,s,e,n]=SM_C.r,y=0.2,T=8.6,B=C3(0xdedfdb);
    pyMuro("stuc","n",170,w,e,0.15,3.7,[[-98.6,-95.6,y,2.9],[-94.8,-88.2,y,2.9]],C3(0xc9c4b8),0.25);cpAcceso("n",170,-94.8,-88.2,y,2.9,-93.4,-91.8);
    pyMuro("stuc","w",w,s,n,0.15,T,[],B,0.3);pyMuro("stuc","e",e,s,n,0.15,T,[],B,0.3);pyMuro("stuc","s",s,w,e,0.15,T,[],cmul(B,0.85),0.3);pyBC("conc",w+0.3,170,e-0.3,n-0.1,3.65,4,C.horm);pyBC("conc",w+0.3,170,e-0.3,n,0.12,0.2,C.horm);
    // fascia blanca, pilares, letreros en la baranda de la terraza y panel de varillas secas
    pyBC("lac",w,n-0.4,e,n,7.2,T,C3(0xe2e3e0));for(const a of [-98.95,-94.6,-90.6,-87.85])pyBC("stuc",a,n-0.35,a+0.3,n-0.05,0.15,7.2,B);
    [[-98.6,-95.6,0x4f9a48],[-95.4,-94.7,0xd2d2cc],[-94.2,-90.7,0x2a4fae],[-90.2,-87.9,0x2a2824]].forEach(([a,b,c],i)=>{pyBC("met",a,n-0.16,b,n-0.04,3.75,5,C.grisO);pyCara("lac","n",n-0.034,a+0.05,b-0.05,3.8,4.95,C3(c));if(i>1)cpLetra("n",n-0.05,a+0.5,4.15,b-a-1,0.42,C3(0xe6e4dc));});
    const R=aRand(8903);for(let i=0;i<90;i++){const a=-90.1+R()*2.2,h=0.9+R()*5.4;aseg("wood",pyP3(a,h,n+0.02),pyP3(a+(R()-0.5)*0.5,h+0.5+R()*0.4,n+0.06),0.035,C3([0x5a5044,0x6a5e4c,0x463e34][i%3]));}suReja(-90.3,n-0.1,-87.9,n-0.1,0.8,1.1,B,0.16);
    // quiosco de juegos de azar y maceteros en el porche
    pyBC("lac",-98.4,171.2,-96.4,172.9,0.2,1.15,B);pyB("glass",-98.4,171.2,-96.4,172.9,1.15,2.1,C.vid);pyBC("lac",-98.6,171,-96.2,173.1,2.1,2.5,C3(0xc23a2c));for(const a of [-92.6,-89.6]){pyBC("conc",a,171.6,a+0.5,172.1,0.2,0.65,C.horm);for(let i=0;i<14;i++)aseg("wood",pyP3(a+0.25,0.6,171.85),pyP3(a+0.25+(R()-0.5)*1.2,1+R()*0.8,171.85+(R()-0.5)),0.03,C.planta);}
    pyBC("zinc",w+0.3,s+0.3,e-0.3,n-0.4,7.65,7.9,C3(0xb4ac9c));for(const b of [156,163])suClima(-91,b,7.9);}};
function suManzana(){suTorre(SM_T);suTorre(SM_E);suTorre(SM_C);}
suReserva([SM_T,SM_E,SM_C]);
