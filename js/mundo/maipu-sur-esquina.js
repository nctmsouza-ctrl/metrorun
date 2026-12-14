/* Metrorunners · js/mundo/maipu-sur-esquina.js — esquina suroriente de 5 de Abril × Pajaritos (silueta 10), nivel A: se recorre entera.
   Son tres edificios: minimercado de hormigón con la esquina cortada, clínica dental blanca (con el local verde al lado) y oficina comercial vidriada a Pajaritos.
   Fuentes (dic. 2026): Street View de 5 de Abril y de Pajaritos (mayo de 2025) y satélite. De ahí: pisos, vanos, colores, rampa, paso de autos bajo el segundo piso.
   Supuesto: repartición interior (no hay fotos de adentro) y fachadas de atrás. Utilidades: maipu-sur-base.js. Script clásico. */
"use strict";
/* ---- minimercado ---- */
const SE_MINI={id:101,r:[-3,-27,13.6,-14.6],F:[0.75,4.2],T:7.8,esc:[5.6,-26.7,11.4,-23.5],kind:"shop",
  lados:{"0mini":"","0frio":"","0bod":"nw","1dano":"e","1ofi":"s"},
  LOC:[[["mini",-2.7,-26.7,5.5,-14.9,"n","mini",{f:"nada",q:[[-2.7,-19.4,2.2,-14.9]],b:"commercial",r:"MINIMERCADO"}],["frio",5.6,-18.9,13.3,-14.9,"n","mini",{f:"nada",frio:1,q:[[11.2,-18.9,13.3,-16.4]]}],["bod",5.6,-23.4,13.3,-19,"n","bodega",{f:"abierto",va:[[11.5,13]],q:[[11.3,-23.4,13.3,-19]],b:"industrial",r:"BODEGA"}]],
    [["ofi",5.6,-23.4,13.3,-14.9,"s","oficinas",{f:"abierto",va:[[11.6,13.1]],b:"civic",r:"OFICINA"}],["dano",-2.7,-26.7,5.5,-14.9,"e","dano",{f:"abierto",va:[[-21.4,-19.4]],q:[[-2.7,-19.4,2.2,-14.9]]}]]],
  luz:[[2,-21,3.6],[9,-17,3.6],[9,-18,7]],fuera(){const C=SUC,[w,s,e,n]=SE_MINI.r,y=0.75,T=8.5,A=[w+4,n],B=[w,n-4];
    // muros: zócalo, franja roja y blanca a media altura, hormigón gris con juntas
    pyMuro("conc","w",w,s,n-4,0.15,T,[[-26,-24.6,1.9,2.9],[-23.6,-22.2,1.9,2.9]],C.gris,0.3);for(const v of [[-26,-24.6],[-23.6,-22.2]])suVentana("w",w,...v,1.9,2.9,1011+v[0]);
    const V=[];for(let i=0;i<3;i++)V.push([w+7+i*3.2,w+9.4+i*3.2,y,3.35]);pyMuro("conc","n",n,w+4,e,0.15,T,V,C.gris,0.3);
    V.forEach((v,i)=>{if(i===1){cpVentanal("n",n,v[0],v[1],v[2],v[3],1.2,[2.7]);suFalso("n",n,...v,1020);}else if(i)suCortina("n",n,...v,C3(0x6c7074));else{suFalso("n",n,...v,1021);const F=pySal("n",n);for(let h=y;h<3.3;h+=0.32)F(v[0],v[1],h,h+0.2,-0.1,-0.06,"wood",C3(0x8a6844));pyCol(v[0],n-0.2,v[1],n-0.02,y,3.35);}});
    pyMuro("conc","e",e,s,n,0.15,T,[],C.gris,0.3);pyMuro("conc","s",s,w,e,0.15,T,[],C.hormO,0.3);
    suJuntas("n",n,w+4,e,4.7,T,2.4,1.25);suJuntas("w",w,s,n-4,4.7,T,2.3,1.25);
    // esquina cortada: entrada vidriada abajo, muro ciego arriba
    suDiagonal("conc",A,B,3.35,T,C.gris);const P=(t,y0)=>pyP3(A[0]+(B[0]-A[0])*t,y0,A[1]+(B[1]-A[1])*t),q=(k,t0,t1,y0,y1,c)=>lq(k,P(t0,y0),P(t1,y0),P(t1,y1),P(t0,y1),c);
    for(const t of [0.04,0.3,0.66,0.96])aseg("met",P(t,y),P(t,3.35),0.1,C.negro);for(const h of [y+0.05,2.95])aseg("met",P(0,h),P(h>1?1:0.3,h),0.07,C.negro);aseg("met",P(0.66,y+0.05),P(1,y+0.05),0.07,C.negro);
    for(const [a,b] of [[0.04,0.3],[0.66,0.96]]){q("glass",a,b,y,2.95,C.vid);const N=4;for(let i=0;i<N;i++){const t=a+(b-a)*(i+0.5)/N,p=P(t,0);acolW(p[0]-0.14,y,p[2]-0.14,p[0]+0.14,2.95,p[2]+0.14);}}q("glass",0.04,0.96,2.95,3.35,C.vid);
    // cenefa: roja en la esquina, blanca a 5 de Abril
    for(const [d,c] of [[0.16,C.grisO],[0.17,C.rojo]]){const a=[A[0]+0.07,A[1]+d],b=[B[0]-d,B[1]-0.07];lq("lac",pyP3(a[0],3.45+d-0.16,a[1]),pyP3(b[0],3.45+d-0.16,b[1]),pyP3(b[0],4.45-d+0.16,b[1]),pyP3(a[0],4.45-d+0.16,a[1]),c);}
    {const a=[-0.2,n-1.2],b=[-1.8,n-2.8],o=0.2;lq("lac",pyP3(a[0]-o,3.65,a[1]+o),pyP3(b[0]-o,3.65,b[1]+o),pyP3(b[0]-o,4.25,b[1]+o),pyP3(a[0]-o,4.25,a[1]+o),C3(0xd8a83a));}
    suLetrero("n",n,w+4,w+7.6,3.45,4.45,C.rojo,C3(0xd8a83a));suLetrero("n",n,w+7.6,e,3.45,4.45,C.blanco);suLetrero("w",w,s+4,n-4,3.45,4.45,C.rojo,C3(0xd8a83a));
    // pilares blancos del portal a 5 de Abril, con su alero
    for(let i=0;i<4;i++)pyBC("stuc",w+6.4+i*3.2,n+0.55,w+6.75+i*3.2,n+0.9,0.15,3.45,C.blanco);pyBC("conc",w+6.2,n,e,n+0.95,3.35,3.48,C.horm);
    // gradas de la esquina
    cpLosa(w-0.7,n-5,w+5,n+0.7,0.15,0.35);cpLosa(w-0.35,n-4.7,w+4.7,n+0.35,0.35,0.55);for(const [d,h] of [[0.7,0.35],[0.35,0.55]]){pyB("conc",w-d,n-4.3-d,w+4.3+d,n+d,0.1,h,C.horm);}pyB("conc",w,n-4.3,w+4.3,n,0.1,y,C.horm);
    suReja(w-1.1,s+1,w-1.1,n-5.4,0.15,1.3,C.alum);
    // techo con antepecho, equipos y antenas
    for(const r of suChaflan([w+0.3,s+0.3,e-0.3,n-0.3],4))pyBC("memb",...r,T-0.95,T-0.7,C3(0x6f6a62));suClima(3,-19.5,T-0.7,1.4);suClima(5,-19.5,T-0.7,1.4);suClima(7.2,-21,T-0.7,1);pyBC("met",0,-24.6,5,-24,T-0.5,T-0.1,C.zinc);aseg("met",pyP3(12,T-0.7,-16),pyP3(12,T+3.4,-16),0.06,C.alum);aseg("met",pyP3(9.4,T-0.7,-25),pyP3(9.4,T+2.6,-25),0.06,C.alum);}};
SE_MINI.P=[suChaflan(SE_MINI.r,4),suChaflan([-2.9,-26.9,13.5,-14.7],4)];
/* ---- clínica dental y local verde ---- */
const SE_DENT={id:102,r:[14,-27.8,36,-14.4],F:[0.5,3.9],T:7.4,P:[[[14,-27.8,36,-14.4]],[[14,-27.8,36,-14.4]]],esc:[20,-27.5,25.8,-24.3],kind:"hosp",
  lados:{"0rec":"","0esp":"e","0arch":"nw","0verde":"w","0ban":"nw","1verde":"w"},
  LOC:[[["rec",22,-20,30.4,-14.7,"n","recepcion",{f:"nada",c:SUC.turq,b:"medical",r:"RECEPCIÓN"}],["esp",14.3,-20,22,-14.7,"n","espera",{f:"nada",sinPiso:1}],["box",14.3,-27.5,20,-21.8,"n","dental",{f:"puerta",b:"medical",r:"BOX DENTAL"}],["ban",20,-24.2,25.8,-21.8,"n","banos",{f:"puerta"}],["arch",27.6,-27.5,30.5,-21.8,"w","archivo",{f:"puerta"}],
     ["verde",30.6,-27.5,35.7,-14.7,"n","modulos",{f:"nada",c:0x3d9350,b:"civic",r:"ATENCIÓN"}]],
    [["d1",14.3,-20,19.6,-14.7,"s","dental",{f:"puerta",b:"medical",r:"BOX DENTAL"}],["d2",19.6,-20,25,-14.7,"s","dental",{f:"puerta"}],["rx",25,-20,30.5,-14.7,"s","rayos",{f:"puerta",b:"medical",r:"RAYOS"}],["est",14.3,-27.5,20,-21.8,"n","enfermeria",{f:"puerta",v:1,b:"medical",r:"ESTERILIZACIÓN"}],["ban",20,-24.2,25.8,-21.8,"n","banos",{f:"puerta"}],
     ["verde",30.6,-27.5,35.7,-14.7,"w","dano",{f:"abierto",va:[[-21.7,-20.2]]}]]],
  luz:[[26,-17.5,3],[18,-21,3],[33,-20,3],[22,-21,6.6]],fuera(){const C=SUC,[w,s,e,n]=SE_DENT.r,y=0.5,B=C.blanco,T=8.1;
    const alto=[[15.5,18.1],[18.7,19.9],[20.3,21.6],[23.2,25.2],[25.6,28.2]].map(v=>[...v,6.1,7]),bajo=[[16.9,19],[19.4,21.6],[23,27.8]].map(v=>[...v,1.7,2.9]);
    pyMuro("stuc","n",n,w,30.6,0.15,T,[...alto,...bajo,[14.9,16.4,y,2.75],[28.5,30.1,y,2.75]],B,0.3);alto.forEach((v,i)=>suVentana("n",n,...v,1030+i));bajo.forEach((v,i)=>suVentana("n",n,...v,1040+i));
    {const F=pySal("n",n);for(const [a,b] of [[14.9,16.4],[28.5,30.1]]){for(const q of [a,b-0.06])F(q,q+0.06,y,2.75,-0.26,0.02,"met",C.turq);F(a,b,2.69,2.75,-0.26,0.02,"met",C.turq);F(a+0.08,a+0.12,y+0.02,2.66,-1.1,-0.3,"glass",C.turq);}
      for(const [a,b] of [[22,22.4],[30.4,30.7]])F(a,b,0.15,T,0,0.22,"stuc",B);F(w,30.7,7.55,7.8,0,0.95,"stuc",C3(0xc9c8c0),true);F(w,30.7,7.35,7.55,0,0.05,"lac",C.turq);F(w,30.7,3.05,3.2,0.02,0.6,"met",C.zinc);}
    suLetrero("n",n,14.8,21.8,3.75,5.75,C3(0xe9e8e4),C.azul);suLetrero("n",n,22.9,30,3.75,5.75,C3(0xe9e8e4),C.rojo);for(const a of [16.1,24])cpDisco("n",n,a,4.75,0.5,C.azul,0.2);
    for(const [a,b,c] of [[17,18.9,C3(0x9ccbd2)],[19.5,21.5,C3(0xd8b9ac)],[23.1,25.4,C3(0x9ccbd2)]])pyB("lac",a,n+0.06,b,n+0.09,1.2,1.68,c);
    // jardinera celeste y rampa con baranda
    pyBC("stuc",17,n+0.7,21.8,n+0.85,0.15,0.6,C.azul);pyBC("stuc",17,n,17.15,n+0.7,0.15,0.6,C.azul);pyBC("stuc",21.65,n,21.8,n+0.7,0.15,0.6,C.azul);pyBC("conc",17.15,n,21.65,n+0.7,0.15,0.5,C3(0x4a3c2e));for(let i=0;i<9;i++){const R=aRand(700+i),a=17.5+i*0.46;for(let k=0;k<5;k++)aseg("wood",pyP3(a,0.5,n+0.35),pyP3(a+(R()-0.5)*0.5,0.8+R()*0.35,n+0.35+(R()-0.5)*0.4),0.02,C3(0x6f6436));}
    pyBC("conc",22,n,30.4,n+1.5,0.15,0.36,C.horm);pyBC("stuc",22,n+1.5,30.4,n+1.65,0.15,1,C.azul);pyBC("stuc",21.85,n,22,n+1.65,0.15,1,C.azul);for(const h of [1.2,1.4])aseg("cromo",pyP3(22,h,n+1.57),pyP3(30.4,h,n+1.57),0.045,C.alum);for(let a=22.1;a<30.5;a+=1.6)aseg("cromo",pyP3(a,1,n+1.57),pyP3(a,1.4,n+1.57),0.04,C.alum);
    pyBC("conc",14.6,n,16.8,n+0.5,0.15,0.36,C.horm);
    // local verde: vidriera abajo, panel verde y letrero blanco
    pyMuro("stuc","n",n,30.6,e,0.15,T,[[31,35.6,y,3.2],[31.4,35.2,5.3,6.3]],C.verde,0.3);cpAcceso("n",n,31,35.6,y,3.2,32.4,33.9);suVentana("n",n,31.4,35.2,5.3,6.3,1051);pyBC("conc",31,n,35.6,n+0.5,0.15,0.36,C.horm);suLetrero("n",n,30.9,35.7,3.35,5.1,C.verde,B);suLetrero("n",n,30.9,35.7,6.5,T,C3(0xe4e4de),C.verde);
    pyMuro("stuc","e",e,s,n,0.15,T,[],C3(0xcfcdc4),0.3);pyMuro("stuc","w",w,s,n,0.15,T,[],B,0.3);const vS=[[15,18,5,6.4],[27.8,30,5,6.4],[15,18,1.7,2.9]];pyMuro("stuc","s",s,w,e,0.15,T,vS,C3(0xc4c1b6),0.3);vS.forEach((v,i)=>suVentana("s",s,...v,1060+i));
    // techos: plancha blanca al frente y tramo celeste atrás
    pyBC("zinc",w+0.3,-20.5,e-0.3,n-0.3,T-0.8,T-0.55,C3(0xc2c6c6));pyBC("zinc",w+0.3,s+0.3,e-0.3,-20.5,T-0.95,T-0.7,C3(0x9fb2bd));suClima(22,-24,T-0.7);suClima(24,-24,T-0.7);suClima(31,-18,T-0.55);suClima(33,-16.6,T-0.55);pyBC("met",20.4,-26,21.4,-22.6,T-0.7,T-0.2,C.oxido);}};
/* ---- oficina comercial vidriada, con paso de autos ---- */
const SE_OFI={id:103,r:[-3,-47.8,18,-27.2],F:[0.2,4],T:7.5,P:[[[-3,-44.6,6.2,-27.2],[6.2,-45,18,-35]],[[-3,-47.8,6.2,-27.2],[6.2,-44.9,18,-35.1]]],esc:[8,-44.7,13.8,-41.5],kind:"ofi",
  lados:{"0hall":"","0aten":"w","1hall":"e","1dano":"w"},
  LOC:[[["hall",-2.7,-44.3,6.1,-27.5,"w","modulos",{f:"nada",c:0x24407e,b:"civic",r:"ATENCIÓN DE PÚBLICO",q:[[-2.7,-40,6.1,-36.8]]}],["aten",6.2,-41.4,17.7,-35.3,"w","oficinas",{f:"abierto",va:[[-40,-37]],q:[[13.8,-41.4,17.7,-38.5]],b:"lab",r:"OFICINA TÉCNICA"}]],
    [["hall",-2.7,-47.5,6.1,-27.5,"e","oficinas",{f:"abierto",va:[[-40,-37]],b:"civic",r:"OFICINAS"}],["dano",6.2,-41.4,17.7,-35.3,"w","dano",{f:"abierto",va:[[-40,-37]],q:[[13.8,-41.4,17.7,-38.2],[6.2,-41.4,9.5,-36]]}]]],
  luz:[[1.5,-32,3.2],[1.5,-40,3.2],[12,-38,3.2],[1.5,-36,6.8]],fuera(){const C=SUC,[w,s,e,n]=SE_OFI.r,y=0.2,B=C3(0xd4d5d2),T=8.4,M=C3(0x2c3134);
    // muro cortina a Pajaritos: perfiles oscuros, paños verdosos; alero blanco corrido
    pyMuro("stuc","w",w,s,n,y,T,[[-44.3,-27.6,y,7.1],[s+0.3,-44.6,0,3.6],[s+0.3,-44.4,4.1,7.1]],B,0.3);
    cpAcceso("w",w,-44.3,-27.6,y,3.65,-39.4,-37.2);{const F=pySal("w",w);F(-44.6,-27.6,3.65,4.15,-0.2,-0.04,"met",M,true);}suVentana("w",w,-44.3,-27.6,4.15,7.1,1071,M);suVentana("w",w,s+0.3,-44.6,4.15,7.1,1072,M);pyBC("stuc",w,s+0.3,w+0.3,-44.6,3.6,4.1,B);
    {const F=pySal("w",w);F(s,n,7.05,T,0,0.45,"stuc",B,true);const L=[-32.2,-31.2,-30.2,-29.2];L.forEach((a,i)=>cpDisco("w",w,a,7.75,0.3,[C.azul,C.verde,C.amar,C.rojo][i],0.47));}
    pyMuro("stuc","n",n,w,6.2,y,T,[],B,0.3);pyMuro("stuc","e",6.2,-35,n,y,T,[[-33.5,-29,5,6.6]],B,0.3);suVentana("e",6.2,-33.5,-29,5,6.6,1073);pyMuro("stuc","e",6.2,s,-45,3.65,T,[],B,0.3);pyMuro("stuc","s",s,w,6.2,3.65,T,[],B,0.3);
    // paso de autos: muro sur del terreno, cielo bajo, portón arrumbado
    pyMuro("stuc","n",-44.6,w,6.2,y,3.65,[],B,0.3);pyBC("stuc",w,s,w+0.3,s+0.3,0.15,3.65,B);pyBC("stuc",5.9,s,6.2,s+0.3,0.15,3.65,B);pyB("stuc",w+0.3,s,5.9,s+0.3,0.15,2.2,C.gris);pyCol(w+0.3,s,5.9,s+0.1,0.15,3.65);pyPlano("stuc",w,s,6.2,-44.6,3.62,false,C3(0xb8b6ae));
    // cuerpo de atrás
    const vN=[[8,11,1.1,2.6],[12.4,16.6,1.1,2.6],[8,11,5,6.5],[12.4,16.6,5,6.5]];pyMuro("stuc","n",-35,6.2,e,y,T,vN,B,0.3);vN.forEach((v,i)=>suVentana("n",-35,...v,1080+i));pyMuro("stuc","e",e,-45,-35,y,T,[[-39,-36.4,5,6.5]],B,0.3);suVentana("e",e,-39,-36.4,5,6.5,1086);pyMuro("stuc","s",-45,6.2,e,y,T,[],C3(0xb9b7ae),0.3);
    for(const r of [[w+0.3,s+0.3,6.2,n-0.3],[6.2,-44.7,e-0.3,-35.3]])pyBC("memb",...r,T-1.2,T-0.9,C3(0x8c897f));for(const [a,b] of [[8,-38],[9.6,-38],[12,-41],[14.5,-38.5],[11,-43.5],[1,-33],[1,-43]])suClima(a,b,T-0.9,1.25);
    // reja de tubos a la vereda, con los portones abiertos
    for(const [a,b] of [[-33.6,-27.4],[-44.2,-40.4]])suReja(w-3.3,a,w-3.3,b,0.15,2.1,C.alum,0.2);suReja(w-3.3,-40.4,w-1.2,-41.6,0.15,2.1,C.alum,0.2);suReja(w-3.3,-44.6,w-0.9,-44.9,0.15,2.1,C.alum,0.2);}};
function suEsquina(){for(const E of [SE_MINI,SE_DENT,SE_OFI])suTorre(E);}
suReserva([SE_MINI,SE_DENT,SE_OFI]);
