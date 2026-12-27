/* Metrorunners · js/mundo/maipu-sur-salud.js — centro de salud de Esquina Blanca (silueta 35, "complejo comercial Los Pajaritos"), nivel A: se recorre entero.
   Fuentes (dic. 2026): Street View (frente blanco de un piso, franja turquesa, acceso entre dos pilares turquesa y cuerpo vidriado más alto atrás) y satélite
   (techos en cuadrícula adelante, nave angosta al medio y nave ancha con equipos de aire al poniente).
   Supuesto: toda la repartición interior, según centros médicos de su tipo. El ala surponiente va derrumbada porque no hay datos de qué era. Script clásico. */
"use strict";
SUR_HECHOS.add(35);
const SS_A=[99.5,-158,122,-120],SS_B=[88.5,-155.5,99.5,-120],SS_C=[68,-154,88.5,-123];
const SS_E={id:35,r:[68,-158,122,-120],F:[0.2,4.1],T:7.9,P:[[SS_A,SS_B,SS_C],[SS_B,SS_C]],esc:[88.9,-139.5,94.7,-136.3],kind:"hosp",piso:null,
  lados:{"0hall":"","0hall2":"","0esp":"","0kine":"s","1esp":"","1ofi":"s"},
  LOC:[[["hall",114,-146.5,121.6,-143.6,"n","espera",{f:"nada"}],["hall2",114,-139.4,121.6,-136.5,"s","espera",{f:"nada"}],
      ["c1",99.6,-139.7,103.7,-135.3,"s","consulta",{e:"general",f:"puerta"}],["c2",103.7,-139.7,107.8,-135.3,"s","consulta",{e:"cardio",f:"puerta",b:"medical",r:"CARDIOLOGÍA"}],["c3",107.8,-139.7,111.9,-135.3,"s","eco",{f:"puerta"}],
      ["c4",99.6,-133,103.7,-128.2,"s","consulta",{e:"pediatria",f:"puerta",b:"medical",r:"PEDIATRÍA"}],["c5",103.7,-133,107.8,-128.2,"s","consulta",{e:"gine",f:"puerta"}],["c6",107.8,-133,111.9,-128.2,"s","consulta",{e:"oftalmo",f:"puerta",b:"medical",r:"OFTALMOLOGÍA"}],
      ["bod",99.6,-126,111.9,-120.4,"s","bodega",{f:"abierto",va:[[105,106.6]],b:"medical",r:"INSUMOS"}],["n1",114.1,-136.4,121.6,-131,"w","recepcion",{f:"abierto",va:[[-135.4,-132]],c:SUC.turq,b:"medical",r:"ADMISIÓN"}],["n2",114.1,-131,121.6,-125.7,"w","muestras",{f:"puerta",b:"lab",r:"TOMA DE MUESTRAS"}],["n3",114.1,-125.7,121.6,-120.4,"w","dental",{f:"puerta"}],
      ["d1",99.6,-147.8,103.7,-143.3,"n","consulta",{e:"general",f:"puerta",b:"medical",r:"CONSULTA"}],["d2",103.7,-147.8,107.8,-143.3,"n","consulta",{e:"gine",f:"puerta"}],["d3",107.8,-147.8,111.9,-143.3,"n","enfermeria",{f:"puerta",b:"medical",r:"ENFERMERÍA"}],
      ["d4",99.6,-157.6,105.6,-150.1,"n","rayos",{f:"puerta",b:"medical",r:"RAYOS"}],["d5",105.6,-157.6,111.9,-150.1,"n","kine",{f:"puerta"}],["s1",114.1,-151.8,121.6,-146.7,"w","farmacia",{f:"abierto",va:[[-150.8,-148]],b:"medical",r:"FARMACIA"}],["s2",114.1,-157.6,121.6,-151.8,"w","archivo",{f:"puerta",b:"civic",r:"FICHAS"}],
      ["esp",88.9,-155.1,99.3,-144,"n","espera",{f:"nada"}],["ban",88.9,-134.2,94.2,-128.6,"e","banos",{f:"puerta"}],["kine",88.9,-128.5,99.3,-120.4,"s","kine",{f:"abierto",va:[[95.4,98]],b:"medical",r:"KINESIOLOGÍA"}],
      ["w1",68.3,-129.4,77,-123.3,"e","lab",{f:"puerta",b:"lab",r:"LABORATORIO"}],["w2",68.3,-135.5,77,-129.4,"e","rayos",{f:"puerta"}],["w3",68.3,-141.4,77,-135.5,"e","eco",{f:"puerta",b:"medical",r:"ECOGRAFÍA"}],["w4",68.3,-153.7,77,-141.4,"e","dano",{f:"abierto",va:[[-150,-147.6]]}],
      ["x1",79.5,-128.8,88.4,-123.3,"w","lab",{f:"puerta"}],["x2",79.5,-134.3,88.4,-128.8,"w","comedor",{f:"puerta",b:"commercial",r:"CASINO"}],["x3",79.5,-139.7,88.4,-134.3,"w","enfermeria",{f:"puerta",b:"medical",r:"PROCEDIMIENTOS"}],["x4",79.5,-153.7,88.4,-143.3,"w","dano",{f:"abierto",va:[[-147.5,-145]]}]],
    [["esp",88.9,-155.1,99.3,-144,"n","espera",{f:"nada"}],["ban",88.9,-134.2,94.2,-128.6,"e","banos",{f:"puerta"}],["ofi",88.9,-128.5,99.3,-120.4,"s","oficinas",{f:"abierto",va:[[95.4,98]],b:"civic",r:"ADMINISTRACIÓN"}],
      ["w1",68.3,-129.4,77,-123.3,"e","computacion",{f:"puerta",b:"civic",r:"INFORMÁTICA"}],["w2",68.3,-135.5,77,-129.4,"e","aula",{f:"puerta"}],["w3",68.3,-141.4,77,-135.5,"e","archivo",{f:"puerta",b:"civic",r:"ARCHIVO"}],["w4",68.3,-153.7,77,-141.4,"e","dano",{f:"abierto",va:[[-150,-147.6]]}],
      ["x1",79.5,-128.8,88.4,-123.3,"w","consulta",{e:"general",f:"puerta"}],["x2",79.5,-134.3,88.4,-128.8,"w","consulta",{e:"cardio",f:"puerta",b:"medical",r:"CONSULTA"}],["x3",79.5,-139.7,88.4,-134.3,"w","enfermeria",{f:"puerta",b:"medical",r:"ESTERILIZACIÓN"}],["x4",79.5,-153.7,88.4,-143.3,"w","dano",{f:"abierto",va:[[-147.5,-145]]}]]],
  luz:[[118,-141.5,3],[106,-141.5,3],[113,-130,3],[113,-152,3],[95,-147,3],[78.2,-132,3],[84,-141.5,3],[96,-141.5,7],[78.2,-132,7]],
  fuera(){const C=SUC,y=0.2,B=C3(0xd9d8d2),Q=C3(0x2f9fb0),[w,s,e,n]=SS_A,TA=4.9,TB=8.8;
    // frente: ventanas con cortina a los lados y acceso al centro
    const A=[-145.6,-137.4],vE=[[-156.6,-153],[-151.6,-147.4],[-135.4,-131.6],[-130,-126.4],[-125,-121.4]].map(v=>[...v,1,2.9]);pyMuro("stuc","e",e,s,n,y,TA,[[...A,y,3.1],...vE],B,0.3);vE.forEach((v,i)=>i%2?suCortina("e",e,...v,C3(0xa4a8a8)):suVentana("e",e,...v,350+i));
    cpAcceso("e",e,...A,y,3.1,-143.2,-139.8);const F=pySal("e",e);F(s,A[0]-1.7,3.2,4,0,0.12,"lac",Q);F(A[1]+1.7,n,3.2,4,0,0.12,"lac",Q);for(const [a,b] of [[A[0]-1.9,A[0]],[A[1],A[1]+1.9]])F(a,b,0.15,4.6,0,0.7,"stuc",Q,true);F(A[0]-1.9,A[1]+1.9,3.3,4.9,0,0.55,"stuc",B);cpLetraSalud("e",e+0.53,-144.4,3.75,5.4,0.75,Q);F(A[0],A[1],3.1,3.3,0,1.5,"met",C.alum);
    pyBC("conc",e,-145.6,e+1.6,-137.4,0,0.18,C.horm);suReja(e+2.4,-157.6,e+2.4,-147.6,0.15,1.1,C.alum,0.5);suReja(e+2.4,-135.4,e+2.4,-120.4,0.15,1.1,C.alum,0.5);
    // cuerpo vidriado sobre el techo de adelante
    const vB=[[-152,-131,5.4,7.8]];pyMuro("stuc","e",SS_B[2],SS_B[1],SS_B[3],TA-0.6,TB,vB,B,0.3);suVentana("e",SS_B[2],...vB[0],380,C.alum);pyMuro("stuc","e",SS_B[2],SS_B[1],SS_B[3],4.1,TA-0.6,[],B,0.3);
    // costados y fondos
    const N=[[101,104,1,2.9],[107,110,1,2.9],[115,118,1,2.9]],NB=[[90,92.6,1,2.9],[95,98,1,2.9],[90,92.6,5.2,7],[95,98,5.2,7]],NC=[[70,73,1.2,2.8],[80.5,83.5,1.2,2.8],[70,73,5.2,7],[80.5,83.5,5.2,7]];
    pyMuro("stuc","n",n,w,e,y,TA,N,B,0.3);pyMuro("stuc","n",SS_B[3],SS_B[0],SS_B[2],y,TB,NB,B,0.3);pyMuro("zinc","n",SS_C[3],SS_C[0],SS_C[2],y,TB,NC,C3(0xa8aca4),0.3);N.forEach((v,i)=>suVentana("n",n,...v,390+i));NB.forEach((v,i)=>suVentana("n",SS_B[3],...v,400+i));NC.forEach((v,i)=>suVentana("n",SS_C[3],...v,410+i));
    pyMuro("stuc","s",s,w,e,y,TA,[],cmul(B,0.85),0.3);pyMuro("stuc","s",SS_B[1],SS_B[0],SS_B[2],y,TB,[],cmul(B,0.85),0.3);pyMuro("zinc","s",SS_C[1],SS_C[0],SS_C[2],y,TB,[],C3(0x989c94),0.3);pyMuro("zinc","w",SS_C[0],SS_C[1],SS_C[3],y,TB,[],C3(0x989c94),0.3);
    for(const [a,b] of [[SS_C[3],SS_B[3]],[SS_B[1],SS_C[1]]])pyMuro("stuc","w",SS_B[0],a,b,y,TB,[],B,0.3);pyMuro("stuc","w",SS_A[0],SS_A[1],SS_B[1],y,TA,[],B,0.3);
    // techos: cuadrícula blanca con lucarnas, nave gris y nave verdosa con los equipos
    pyBC("zinc",w,s+0.3,e-0.3,n-0.3,4.3,4.55,C3(0xbfc3c2));for(const a of [106.8,114.6])pyBC("stuc",a,s+0.3,a+0.25,n-0.3,4.55,4.95,B);for(const b of [-151,-145,-137,-129])pyBC("stuc",w,b,e-0.3,b+0.25,4.55,4.95,B);for(const b of [-155,-133])pyBC("glass",109,b,111.6,b+3,4.55,4.8,C.vid);
    pyBC("zinc",SS_B[0]+0.1,SS_B[1]+0.3,SS_B[2]-0.3,SS_B[3]-0.3,7.95,8.2,C3(0x9a9a90));pyBC("zinc",SS_C[0]+0.3,SS_C[1]+0.3,SS_C[2],SS_C[3]-0.3,7.95,8.2,C3(0x8f9684));
    for(let i=0;i<9;i++)suClima(78+(i%3)*2.6,-151+Math.floor(i/3)*8.4,8.2,1.5);pyBC("met",77,-149,77.6,-127,8.4,9,C.zinc);pyBC("met",72,-143.5,76,-139,8.2,10,C3(0xa29a86));}};
function suSalud(){suTorre(SS_E);}
suReserva([SS_E]);
