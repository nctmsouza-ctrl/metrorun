/* Metrorunners · js/mundo/maipu-sur-clinica.js — clínica de urgencia de 5 de Abril (silueta 49), nivel A: cuatro pisos que se recorren.
   Fuentes (dic. 2026): Street View de mayo de 2025 (frente completo: acceso vidriado, óptica de portal rojo, ventana corrida, gran letrero y cenefa alta),
   satélite (dos lucarnas cuadradas al frente; atrás, cuerpo más bajo con equipos) y OpenStreetMap (cuatro pisos).
   Supuesto: alto de cada piso y toda la repartición interior (no hay fotos de adentro). El cuarto piso va derrumbado. Script clásico. */
"use strict";
const SC_LOTE=[62.2,-37,74.2,-16.2],SC_ALTO=[62.2,-28.3,74.2,-16.2];
const SC_E={id:49,r:SC_LOTE,F:[0.2,3.65,6.95,10.25],T:13.3,P:[[SC_LOTE],[SC_LOTE],[[62.2,-28.2,74.2,-16.2]],[[62.2,-28.2,74.2,-16.2]]],esc:[62.5,-27.9,68.3,-24.7],asc:-22.9,kind:"hosp",
  lados:{"0opt":"e","0rec":"","3dw":"e"},
  LOC:[[["opt",62.5,-22.8,68.2,-16.5,"n","optica",{f:"nada",b:"civilian",r:"ÓPTICA"}],["rec",68.3,-23,73.9,-16.5,"n","recepcion",{f:"nada",c:SUC.rojo,b:"medical",r:"URGENCIA"}],["tri",70,-27.6,73.9,-23.1,"w","enfermeria",{f:"puerta",b:"medical",r:"PROCEDIMIENTOS"}],["ray",70,-32.2,73.9,-27.6,"w","rayos",{f:"puerta"}],["mue",70,-36.7,73.9,-32.2,"w","muestras",{f:"puerta",b:"medical",r:"TOMA DE MUESTRAS"}],
     ["ban",62.5,-31.2,68.3,-28.1,"e","banos",{f:"puerta"}],["dano",62.5,-36.7,68.3,-31.2,"e","dano",{f:"abierto",va:[[-35,-33]]}]],
    [["esp",62.5,-22.8,68.3,-16.5,"e","espera",{f:"abierto",va:[[-21,-17.5]]}],["c1",70,-20.6,73.9,-16.5,"w","consulta",{e:"cardio",f:"puerta",b:"medical",r:"CARDIOLOGÍA"}],["c2",70,-24.7,73.9,-20.6,"w","eco",{f:"puerta"}],["c3",70,-28.7,73.9,-24.7,"w","consulta",{e:"gine",f:"puerta"}],["c4",70,-32.7,73.9,-28.7,"w","consulta",{e:"pediatria",f:"puerta",b:"medical",r:"PEDIATRÍA"}],["c5",70,-36.7,73.9,-32.7,"w","consulta",{e:"general",f:"puerta"}],
     ["ban",62.5,-31.2,68.3,-28.1,"e","banos",{f:"puerta"}],["dent",62.5,-36.7,68.3,-31.2,"e","dental",{f:"puerta",b:"medical",r:"BOX DENTAL"}]],
    [["lab",62.5,-22.8,68.3,-16.5,"e","lab",{f:"puerta",b:"lab",r:"LABORATORIO"}],["c1",70,-22.2,73.9,-16.5,"w","consulta",{e:"oftalmo",f:"puerta"}],["c2",70,-28,73.9,-22.2,"w","kine",{f:"puerta",b:"medical",r:"KINESIOLOGÍA"}]],
    [["dw",62.5,-22.8,68.3,-16.5,"e","dano",{f:"abierto",va:[[-21,-18]]}],["arch",70,-22.2,73.9,-16.5,"w","archivo",{f:"puerta",b:"civic",r:"FICHAS"}],["de",70,-28,73.9,-22.2,"w","dano",{f:"abierto",va:[[-26.5,-24]]}]]],
  luz:[[71,-20,3],[69.1,-30,3],[65,-19,3],[69.1,-22,6.3],[69.1,-32,6.3],[69.1,-22,9.6],[69.1,-22,12.9]],
  fuera(){const C=SUC,[w,s,e,n]=SC_LOTE,m=SC_ALTO[1],y=0.2,H=C.horm,T=14.2,TB=7.6,F=pySal("n",n);
    const vN=[[69.8,73.5,y,2.95],[63.1,67.9,y,2.95],[63.2,72.8,4.7,5.75]];pyMuro("conc","n",n,w,e,y,T,vN,H,0.3);suVentana("n",n,...vN[2],4901);suJuntas("n",n,w,e,9.9,12.5,2.4,1.3);
    cpAcceso("n",n,69.8,73.5,y,2.95,70.6,72.4);cpAcceso("n",n,63.1,67.9,y,2.95,64.4,66.4);
    // portal rojo de la óptica, con la cortina a medio subir
    F(62.6,63.1,y,3.1,0,0.22,"lac",C.rojo,true);F(67.9,68.4,y,3.1,0,0.22,"lac",C.rojo,true);F(62.6,68.4,2.95,3.15,0,0.22,"lac",C.rojo,true);F(63.1,67.9,2.35,2.95,0.03,0.08,"pycor",C.rojo,true);
    suLetrero("n",n,62.5,68.5,3.2,4.25,C3(0xe2e0da),C.rojo);suLetrero("n",n,68.5,73.9,3.2,4.65,C.rojo,C3(0xe6e4de));F(68.6,73.8,3.25,3.62,0.19,0.2,"lac",C3(0xe2e2de));
    suLetrero("n",n,62.5,73.2,6,9.7,C3(0xe6e7e6),C.azul,{g:0.22});F(62.6,73.1,6.05,6.4,0.245,0.25,"lac",C.azul);suLetrero("n",n,62.3,67.6,12.6,14.1,C3(0xe6e7e6),C.azul);suLetrero("n",n,67.6,74.1,12.6,14.1,C.rojo,C3(0xe6e4de));
    {const k=(a,h,c)=>{F(a-0.28,a+0.28,h-0.09,h+0.09,0.25,0.26,"lac",c);F(a-0.09,a+0.09,h-0.28,h+0.28,0.25,0.26,"lac",c);};k(71.6,8.6,C.verde);k(73.3,3.95,C.verde);}
    F(73.75,74.15,y,4.6,0,0.12,"conc",H);
    // costados ciegos y cuerpo de atrás
    pyMuro("conc","e",e,s,n,y,TB,[],H,0.3);pyMuro("conc","e",e,m,n,TB,T,[],H,0.3);pyMuro("conc","w",w,s,n,y,TB,[],H,0.3);pyMuro("conc","w",w,m,n,TB,T,[],H,0.3);for(const [q,c] of [["e",e],["w",w]]){suJuntas(q,c,s,n,y,TB,2.4,1.5);suJuntas(q,c,m,n,TB,T,2.4,1.5);}
    const vS=[[63.6,66.6,4.6,6],[70.4,73.2,4.6,6]],vA=[[63.6,66.6,8,9.4],[70.4,73.2,8,9.4],[70.4,73.2,11.3,12.5]];pyMuro("conc","s",s,w,e,y,TB,vS,H,0.3);pyMuro("conc","s",m,w,e,TB,T,vA,H,0.3);vS.forEach((v,i)=>suVentana("s",s,...v,4910+i));vA.forEach((v,i)=>suVentana("s",m,...v,4920+i));
    pyBC("memb",w+0.3,s+0.3,e-0.3,m,6.7,6.95,C3(0x8a867c));for(const [a,b] of [[65,-31],[66.6,-31],[69,-31.2],[71.5,-32],[65.4,-33.4]])suClima(a,b,6.95,1.3);pyBC("met",65,-34.6,71,-34,7.1,7.6,C.zinc);pyBC("met",64.6,-32.4,65,-30,7.1,7.6,C.zinc);
    pyBC("memb",w+0.3,m+0.3,e-0.3,n-0.3,12.95,13.3,C3(0x9b9385));for(const [a,b,c] of [[65,-22,5.2],[65.6,-27.4,3.8]]){pyBC("conc",a,b,a+c,b+4,13.3,13.55,C.hormO);for(let i=0;i<2;i++)for(let j=0;j<2;j++)pyB("glass",a+0.2+i*c/2,b+0.2+j*2,a+c/2-0.1+i*c/2,b+1.9+j*2,13.55,13.6,C.vid);for(const t of [0,0.5,1])aseg("met",pyP3(a+c*t,13.65,b),pyP3(a+c*t,13.65,b+4),0.08,C.alum);}}};
function suClinica(){suTorre(SC_E);}
suReserva([SC_E]);
