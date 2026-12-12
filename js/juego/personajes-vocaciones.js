/* Cyber-Vet · js/juego/personajes-vocaciones.js — el traje de cada vocación y el perro, con las piezas de personajes-redondos.js.
   Cada vocación se reconoce de espaldas por su forma y su objeto: Atleta arco y cuerda · Ingeniero casco con foco, cajón y antena ·
   Médica capa clara, cruz verde, camilla y oxígeno · Veterinario abrigo largo, sombrero y manga de mordida ·
   Grafitera abrigo manchado, gorro y tanque de pintura · Cantante parlante a la espalda y audífonos. Colores mate, sin neón.
   Coordenadas: metros, de pie en reposo, frente hacia -z, +x lado derecho. B.en("hueso") elige a qué hueso se pega lo que sigue.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
(()=>{
  const {N,H,cuerpo,pelo,pistola,VOC}=PR,PI=Math.PI,LX=PR.LX;
  const ATRAS=[PI*0.42,PI*1.16]; // arco de faldón: espalda y costados, abierto adelante para que las piernas no lo atraviesen
  // cinta reflectante en brazos (y) o tobillos
  function cintas(B,ys,col){for(const [n,s] of [["L",-1],["R",1]])for(const y of ys)
    B.en(y>0.956?"sh"+n:"el"+n).t(s*B.xa,y,0,0.054,0.008,col||N.reflect,"y");return B;}
  // media máscara con dos filtros
  function mascara(B,col,filtro,rf){
    B.en("head").s(...H(0,0.1,-0.045),0.07,0.055,0.06,col);
    for(const s of [-1,1])B.c(H(s*0.06,0.115,-0.06),H(s*0.085,0.15,-0.065),rf||0.026,rf||0.026,filtro);
    return B.t(...H(0,0,-0.02),0.121,0.006,N.black,"y",1.05);
  }
  function antiparras(B,col){
    for(const s of [-1,1])B.en("head").c(H(s*0.05,0.105,0.022),H(s*0.05,0.14,0.022),0.034,0.034,col).s(...H(s*0.05,0.14,0.022),0.027,0.027,0.008,N.glass);
    return B.t(...H(0,0,0.022),0.122,0.007,N.black,"y",1.05);
  }
  // rodilleras
  function rodilleras(B,col){for(const [n,s] of [["L",-1],["R",1]])B.en("kn"+n).s(s*LX,0.43,-0.045,0.05,0.058,0.034,col);return B;}

  VOC.atleta=B=>{
    const O="#d9682a",O2="#b9521d",D="#2a2e33";
    cuerpo(B,{skin:"#c98f6b",top:O,sleeve:"#c98f6b",fore:D,legs:D,boot:"#d8d4c8",sole:O2,glove:D},{sw:0.14,lr:0.062,ar:0.044});
    pelo(B,"#2b1d16");
    B.en("head").t(...H(0,0,0.06),0.12,0.013,O,"y",1.05);                         // cintillo
    B.en("hair").l(H(0,-0.12,0.07),H(0,-0.2,-0.04),0.034,0.016,"#2b1d16");        // cola de caballo
    mascara(B,"#3a3f45",N.metal2,0.02);
    B.en("chest").b(0,1.1,B.bz(1.1)+0.004,0.2,0.016,0.012,N.reflect,0.004).b(0,1.12,B.fz(1.12)-0.004,0.016,0.2,0.012,O2,0.004);
    B.cinto(0.88,0.014,D).cinto(1.0,0.009,O2);
    for(const [n,s] of [["L",-1],["R",1]]){                                         // franja de carrera en la pierna y cinta en el tobillo
      B.en("th"+n).b(s*(LX+0.058),0.6,0,0.012,0.3,0.03,O,0.005);
      B.en("kn"+n).t(s*LX,0.2,0,0.056,0.008,N.reflect,"y").b(s*(LX+0.05),0.3,0,0.012,0.2,0.028,O,0.005);
    }
    cintas(B,[0.78]);
    // arco compuesto cruzado en la espalda, con su cuerda, y carcaj
    const z=0.2,arco=[];for(let i=0;i<=8;i++){const a=-1.25+i*2.5/8;arco.push([-0.03+0.34*Math.sin(a)*0.72+0.12*Math.cos(a)*0.69,1.05+0.34*Math.sin(a)*0.69-0.12*Math.cos(a)*0.72+0.1,z]);}
    B.en("pack").ch(arco,0.013,D).l(arco[0],arco[8],0.004,0.004,N.rope).s(...arco[0],0.026,0.026,0.014,O).s(...arco[8],0.026,0.026,0.014,O)
      .l(arco[4],[arco[4][0]-0.02,arco[4][1]+0.02,z],0.019,0.019,O2)
      .b(0,1.08,0.13,0.2,0.24,0.07,"#3a3f45",0.03)
      .c([0.1,0.9,0.15],[0.16,1.24,0.17],0.036,0.04,N.leather).c([0.16,1.24,0.17],[0.172,1.31,0.174],0.006,0.006,N.wood)
      .c([0.145,1.24,0.17],[0.15,1.3,0.172],0.006,0.006,N.wood).s(0.172,1.315,0.174,0.012,0.016,0.012,O).s(0.15,1.305,0.172,0.012,0.016,0.012,N.white);
    // rollo de cuerda en la cadera
    B.en("kit").t(-0.2,0.76,0.01,0.062,0.02,N.rope,"x").t(-0.215,0.76,0.01,0.05,0.018,N.canvas,"x").s(-0.2,0.83,0.01,0.018,0.03,0.018,N.metal);
    pistola(B);
  };

  VOC.ingeniero=B=>{
    const M="#c99a2e",M2="#a67c1f",G="#4a4f55",G2="#383c41";
    cuerpo(B,{skin:"#b98562",top:M,legs:G,boot:"#2e2b28",sole:"#191817",glove:"#7b5a36"},{sw:0.172,lr:0.073,ar:0.054});
    // casco con visera, foco y antiparras
    B.en("head").hm(...H(0,-0.005,0.03),0.146,0.135,0.152,M).b(...H(0,0.13,0.045),0.2,0.018,0.1,M2,0.008)
      .b(...H(0,-0.005,0.165),0.03,0.035,0.25,M2,0.012).b(...H(0,0.15,0.1),0.062,0.05,0.04,G2,0.014).s(...H(0,0.172,0.1),0.022,0.022,0.008,N.light);
    antiparras(B,G2);
    B.en("head").s(...H(0,0.1,-0.06),0.062,0.045,0.05,"#6a5a48");                // pañuelo sobre la boca
    B.en("chest").b(0,1.17,B.bz(1.17)+0.002,0.28,0.022,0.012,N.reflect,0.004).b(0,1.06,B.bz(1.06)+0.002,0.26,0.022,0.012,N.reflect,0.004)
      .b(-0.08,1.1,B.fz(1.1)-0.006,0.085,0.07,0.02,M2,0.01).b(0.08,1.1,B.fz(1.1)-0.006,0.085,0.07,0.02,M2,0.01);
    B.cinto(0.87,0.02,N.leather2);
    B.en("hips").b(0.13,0.83,-0.07,0.07,0.09,0.05,N.leather,0.016).b(0.02,0.84,-0.125,0.05,0.035,0.02,N.metal,0.008).b(0.15,0.82,0.07,0.06,0.1,0.05,N.leather,0.016);
    rodilleras(B,G2);
    for(const [n,s] of [["L",-1],["R",1]])B.en("th"+n).b(s*(LX+0.06),0.6,0,0.04,0.1,0.085,G2,0.014);   // bolsillos de carga
    cintas(B,[1.05]);
    // cajón de herramientas a la espalda, rollo y antena
    B.en("pack").b(0,1.06,0.185,0.31,0.36,0.17,G,0.035).b(0,1.06,0.275,0.25,0.26,0.02,G2,0.008).b(0,1.2,0.19,0.33,0.03,0.18,M,0.012)
      .b(0,0.92,0.19,0.33,0.03,0.18,M,0.012).c([-0.15,1.275,0.185],[0.15,1.275,0.185],0.045,0.045,N.canvas2)
      .t(-0.08,1.275,0.185,0.046,0.007,N.leather2,"x").t(0.08,1.275,0.185,0.046,0.007,N.leather2,"x")
      .b(-0.17,1.03,0.19,0.03,0.2,0.07,N.metal2,0.01).s(0,1.06,0.288,0.03,0.03,0.008,N.reflect);
    B.en("ant").c([0.124,1.22,0.23],[0.124,1.3,0.23],0.014,0.012,G2).c([0.124,1.3,0.23],[0.124,1.72,0.23],0.005,0.003,N.metal)
      .s(0.124,1.725,0.23,0.012,0.012,0.012,N.white).t(0.124,1.5,0.23,0.014,0.004,M,"y");
    // llave grande y linterna en la cadera
    B.en("kit").l([-0.205,0.84,0],[-0.205,0.62,0.01],0.011,0.011,N.metal).t(-0.205,0.6,0.01,0.022,0.009,N.metal,"x").b(-0.2,0.8,-0.05,0.04,0.08,0.04,N.leather,0.012);
    pistola(B);
  };

  VOC.medica=B=>{
    const V1="#2f8f63",V2c="#226c4a",P="#d8d6c8",P2="#bdbbad";
    cuerpo(B,{skin:"#d7a583",top:V1,legs:"#3b5a4c",boot:"#e2e0d6",sole:"#8f8d84",glove:"#8fb7d6"},{sw:0.146,lr:0.064,ar:0.046});
    pelo(B,"#5a3420");
    // capucha y capa corta clara, con la cruz verde en la espalda y en el pecho
    B.en("head").hm(...H(0,-0.025,-0.002),0.142,0.15,0.146,P).t(...H(0,0.03,0),0.135,0.012,P2,"z",1.12)
      .s(...H(0,0.118,-0.04),0.075,0.058,0.05,"#e9ecea").c(H(0,0.15,-0.065),H(0,0.172,-0.07),0.018,0.016,P2);    // mascarilla con válvula
    B.en("hair").s(...H(0,-0.14,0.02),0.05,0.06,0.04,P);
    B.en("chest").c([0,1.02,0],[0,1.25,0],0.262,0.085,P,0.78).t(0,1.02,0,0.262,0.011,P2,"y",0.78).t(0,1.255,0,0.08,0.02,P2,"y",0.9)
      .b(0,1.115,0.172,0.036,0.13,0.014,V1,0.005,[0.45,0,0]).b(0,1.12,0.171,0.12,0.036,0.014,V1,0.005,[0.45,0,0])
      .b(0.075,1.12,-0.17,0.02,0.07,0.012,V1,0.004,[-0.45,0,0]).b(0.075,1.12,-0.17,0.07,0.02,0.012,V1,0.004,[-0.45,0,0]);
    B.cinto(0.88,0.016,P2);
    B.en("hips").b(0.12,0.82,-0.075,0.075,0.075,0.045,P,0.014).b(0.12,0.82,-0.1,0.012,0.04,0.006,V1,0.002).b(0.12,0.82,-0.1,0.04,0.012,0.006,V1,0.002);
    cintas(B,[0.8],V1);rodilleras(B,P2);
    // mochila blanda, camilla enrollada arriba, botella de oxígeno al costado con manguera a la mascarilla
    B.en("pack").b(0,0.99,0.2,0.24,0.26,0.12,V2c,0.045).b(0,0.98,0.262,0.15,0.13,0.02,P,0.008)
      .b(0,0.98,0.274,0.022,0.09,0.008,V1,0.003).b(0,0.98,0.274,0.09,0.022,0.008,V1,0.003)
      .c([-0.2,1.16,0.2],[0.2,1.16,0.2],0.052,0.052,N.canvas).t(-0.11,1.16,0.2,0.053,0.008,N.leather2,"x").t(0.11,1.16,0.2,0.053,0.008,N.leather2,"x")
      .c([-0.23,1.16,0.2],[0.23,1.16,0.2],0.012,0.012,N.metal)
      .c([0.165,0.86,0.2],[0.165,1.09,0.2],0.044,0.044,"#3f9e74").hm(0.165,1.09,0.2,0.044,0.04,0.044,"#3f9e74").c([0.165,1.12,0.2],[0.165,1.15,0.2],0.014,0.014,N.metal)
      .t(0.165,0.95,0.2,0.045,0.006,N.white,"y");
    B.en("chest").ch([[0.165,1.15,0.2],[0.18,1.26,0.12],[0.15,1.33,0.02]],0.008,"#cfd3d0");
    // botiquín en la cadera
    B.en("kit").b(-0.2,0.76,0,0.07,0.13,0.15,P,0.02).b(-0.238,0.76,0,0.008,0.07,0.024,V1,0.003).b(-0.238,0.76,0,0.008,0.024,0.07,V1,0.003)
      .t(-0.2,0.83,0,0.03,0.006,N.leather2,"x");
    pistola(B);
  };

  VOC.veterinario=B=>{
    const T="#2c8a96",T2="#216b75",C="#5b4a3a";
    cuerpo(B,{skin:"#c79a76",top:T,legs:"#4a4038",boot:"#3a2a20",sole:"#1c1512",glove:N.leather},{sw:0.156,lr:0.067,ar:0.05});
    pelo(B,"#3a2a1e");
    // sombrero de ala ancha y pañuelo
    B.en("head").c(H(0,-0.01,0.085),H(0,-0.01,0.1),0.215,0.2,C).c(H(0,-0.01,0.1),H(0,-0.01,0.19),0.118,0.1,C).hm(...H(0,-0.01,0.19),0.1,0.022,0.1,C)
      .t(...H(0,-0.01,0.108),0.118,0.01,T,"y").s(...H(0,0.095,-0.055),0.072,0.055,0.058,"#a3552f").s(...H(0,0.07,-0.115),0.04,0.04,0.03,"#a3552f");
    // abrigo largo: cuello alto, faldón atrás y a los costados, cinturón y emblema
    B.en("chest").t(0,1.255,0.01,0.075,0.026,T2,"y",0.95).b(0,1.12,B.bz(1.12)+0.003,0.11,0.11,0.012,T2,0.03).s(0,1.12,B.bz(1.12)+0.008,0.03,0.03,0.006,N.white)
      .b(0,1.2,B.bz(1.2)+0.003,0.27,0.02,0.012,N.reflect,0.004);
    B.en("coat").c([0,0.52,0.005],[0,0.87,0],0.235,0.168,T,0.74,ATRAS).c([0,0.52,0.005],[0,0.545,0.005],0.237,0.235,T2,0.74,ATRAS);
    B.cinto(0.89,0.02,N.leather2);
    B.en("hips").b(0,0.89,-0.115,0.05,0.045,0.016,N.metal,0.006).b(0.135,0.82,-0.06,0.06,0.09,0.05,N.leather,0.016);
    // manga de mordida en el antebrazo izquierdo
    B.en("elL").c([-B.xa,0.93,0],[-B.xa,0.74,0],0.074,0.066,N.leather).t(-B.xa,0.9,0,0.075,0.008,N.leather2,"y").t(-B.xa,0.83,0,0.072,0.008,N.leather2,"y")
      .t(-B.xa,0.76,0,0.068,0.008,N.leather2,"y");
    B.en("elR").t(B.xa,0.78,0,0.056,0.008,N.reflect,"y");
    // bolso cruzado de cuero a la espalda, con manta enrollada
    B.en("pack").b(0,1.02,0.16,0.25,0.2,0.1,N.leather,0.035).b(0,1.06,0.214,0.2,0.1,0.016,N.leather2,0.008).s(0,1.02,0.224,0.016,0.016,0.008,N.metal)
      .c([-0.15,1.15,0.16],[0.15,1.15,0.16],0.04,0.04,"#8a9a8f").t(-0.09,1.15,0.16,0.041,0.007,N.leather2,"x").t(0.09,1.15,0.16,0.041,0.007,N.leather2,"x");
    // correa del perro enrollada y silbato en la cadera
    B.en("kit").t(-0.215,0.77,0,0.058,0.014,"#a3552f","x").t(-0.23,0.77,0,0.044,0.012,"#a3552f","x").s(-0.21,0.7,0.01,0.016,0.024,0.016,N.metal)
      .b(-0.2,0.8,0.08,0.04,0.07,0.04,N.canvas2,0.012);
    pistola(B);
  };

  VOC.grafitera=B=>{
    const M="#c2358f",M2="#9a2670",D="#3a3d44",D2="#2b2e33",S=["#c2358f","#e2e0d6","#3aa6a0","#e0b23a"];
    cuerpo(B,{skin:"#a87656",top:D,legs:"#2f3237",boot:M,sole:"#e2e0d6",glove:"#22252a"},{sw:0.142,lr:0.062,ar:0.047});
    pelo(B,"#1e1a22");
    // gorro con pompón y respirador de dos discos rosados
    B.en("head").hm(...H(0,-0.01,0.035),0.134,0.135,0.14,M).t(...H(0,-0.01,0.04),0.133,0.017,M2,"y",1.04);
    B.en("hair").s(...H(0,-0.02,0.19),0.04,0.04,0.04,"#e2e0d6").l(H(-0.09,-0.09,-0.02),H(-0.1,-0.07,-0.13),0.03,0.018,"#1e1a22");
    mascara(B,"#2b2e33","#e58ac0",0.036);
    // abrigo oscuro largo en punta, con capucha caída y manchas de pintura
    B.en("chest").s(0,1.24,0.1,0.11,0.07,0.07,D2).b(0,1.1,B.bz(1.1)+0.002,0.14,0.15,0.01,M,0.02,[0,0,0.12]).b(0,1.1,B.bz(1.1)+0.006,0.07,0.07,0.008,"#e2e0d6",0.03,[0,0,0.9]);
    B.en("coat").c([0,0.47,0.01],[0,0.87,0],0.2,0.156,D,0.72,ATRAS).c([0,0.47,0.01],[0,0.49,0.01],0.202,0.2,D2,0.72,ATRAS);
    [[-0.09,0.72,0],[0.06,0.62,1],[0.11,0.78,2],[-0.03,0.56,3],[-0.12,0.58,1],[0.02,0.8,0]].forEach(([x,y,k])=>{
      const R=lerp(0.2,0.156,(y-0.47)/0.4),z=Math.sqrt(Math.max(0,R*R-x*x))*0.72;B.s(x,y,z,0.024+0.006*k,0.02+0.004*k,0.006,S[k]);});
    B.en("spine").s(-0.07,0.96,B.bz(0.96),0.026,0.02,0.006,S[2]).s(0.09,0.92,B.bz(0.92)-0.01,0.02,0.026,0.006,S[3]);
    for(const [n,s,k] of [["L",-1,1],["R",1,0]])B.en("sh"+n).s(s*(B.xa+0.05),1.06,0.01,0.007,0.026,0.022,S[k]).en("el"+n).s(s*(B.xa+0.046),0.85,-0.01,0.007,0.02,0.024,S[k+2]);
    B.cinto(0.89,0.015,D2);
    // tanque de pintura a la espalda con manguera, y latas en el cinturón
    B.en("pack").c([0,0.93,0.19],[0,1.2,0.19],0.082,0.082,N.metal).hm(0,1.2,0.19,0.082,0.06,0.082,N.metal).s(0,0.93,0.19,0.082,0.04,0.082,N.metal2)
      .t(0,1.1,0.19,0.084,0.012,M,"y").t(0,1,0.19,0.084,0.008,"#e2e0d6","y").c([0,1.25,0.19],[0,1.3,0.19],0.02,0.02,N.metal2).t(0,1.3,0.19,0.026,0.007,M2,"y")
      .ch([[0.03,1.28,0.19],[0.13,1.22,0.16],[0.17,1.02,0.1],[0.16,0.9,0.02]],0.01,D2)
      .b(-0.06,1.06,0.13,0.022,0.3,0.03,N.leather2,0.008).b(0.06,1.06,0.13,0.022,0.3,0.03,N.leather2,0.008);
    B.en("hips").c([0.15,0.78,0.02],[0.15,0.9,0.02],0.012,0.012,N.metal2).s(0.15,0.905,0.01,0.016,0.012,0.022,M);
    B.en("kit").c([-0.2,0.72,-0.04],[-0.2,0.83,-0.04],0.026,0.026,S[2]).c([-0.2,0.83,-0.04],[-0.2,0.85,-0.04],0.012,0.012,N.white)
      .c([-0.205,0.72,0.02],[-0.205,0.83,0.02],0.026,0.026,S[3]).c([-0.205,0.83,0.02],[-0.205,0.85,0.02],0.012,0.012,N.white)
      .c([-0.2,0.72,0.08],[-0.2,0.83,0.08],0.026,0.026,M).c([-0.2,0.83,0.08],[-0.2,0.85,0.08],0.012,0.012,N.white);
    pistola(B);
  };

  VOC.cantante=B=>{
    const F="#c2358f",F2="#8f2468",D="#2c2f35",D2="#1f2226",K="#d8d4c8";
    cuerpo(B,{skin:"#8f5f44",top:F,legs:D,boot:"#2a2c30",sole:K,glove:D2},{sw:0.16,lr:0.064,ar:0.058});
    // pelo alto recogido y audífonos grandes
    pelo(B,"#16131a");
    B.en("hair").s(...H(0,-0.05,0.17),0.07,0.065,0.07,"#16131a").s(...H(0,-0.09,0.24),0.05,0.045,0.05,F2);
    B.en("head").t(...H(0,-0.01,0.03),0.135,0.014,D2,"z",1.08);
    for(const s of [-1,1])B.c(H(s*0.118,-0.005,0),H(s*0.158,-0.005,0),0.058,0.052,D).s(...H(s*0.16,-0.005,0),0.01,0.04,0.04,F);
    B.s(...H(0,0.105,-0.05),0.07,0.052,0.055,D).b(...H(0,0.155,-0.055),0.06,0.03,0.012,N.metal,0.005);   // máscara con rejilla
    // chaqueta corta abultada: cuello, puños y cintura acanalados
    B.en("chest").t(0,1.25,0.005,0.078,0.024,F2,"y",0.95).b(0,1.12,B.fz(1.12)-0.003,0.014,0.24,0.01,N.metal,0.004).hm(0,1.2,0,B.r(1.2)+0.02,0.07,(B.r(1.2)+0.02)*B.zs,F);
    B.cinto(0.9,0.026,F2);
    for(const [n,s] of [["L",-1],["R",1]]){
      B.en("sh"+n).s(s*(B.xa+0.012),1.2,0,0.085,0.075,0.085,F);
      B.en("el"+n).t(s*B.xa,0.75,0,0.056,0.014,F2,"y");
      B.en("kn"+n).c([s*LX,0.12,0],[s*LX,0.36,0],0.062,0.066,"#2a2c30").t(s*LX,0.36,0,0.066,0.008,K,"y");   // botas altas
      B.en("th"+n).b(s*(LX+0.058),0.6,0,0.012,0.3,0.03,K,0.005);
    }
    // parlante a la espalda: caja ancha con dos conos y asa
    const z=0.2;
    B.en("pack").b(0,1.07,z,0.42,0.42,0.16,D,0.04).b(0,1.07,z+0.078,0.37,0.37,0.012,D2,0.02)
      .t(0,1.01,z+0.086,0.1,0.016,K,"z").s(0,1.01,z+0.08,0.088,0.088,0.014,"#3b3f46").s(0,1.01,z+0.092,0.034,0.034,0.018,F)
      .t(0,1.19,z+0.086,0.045,0.01,K,"z").s(0,1.19,z+0.082,0.038,0.038,0.01,"#3b3f46").s(0,1.19,z+0.09,0.014,0.014,0.01,F)
      .ch([[-0.1,1.28,z],[-0.1,1.32,z],[0.1,1.32,z],[0.1,1.28,z]],0.012,N.metal)
      .b(-0.214,1.07,z,0.012,0.3,0.1,F,0.005).b(0.214,1.07,z,0.012,0.3,0.1,F,0.005)
      .s(0.16,1.24,z+0.084,0.012,0.012,0.006,N.light);
    B.en("chest").ch([[0.12,1.2,0.12],[0.15,1.3,0.06],[0.13,1.42,0.03]],0.006,D2);     // cable a los audífonos
    // micrófono colgado en la cadera
    B.en("kit").c([-0.205,0.68,0],[-0.205,0.82,0],0.014,0.016,N.metal2).s(-0.205,0.845,0,0.03,0.034,0.03,N.metal).t(-0.205,0.82,0,0.018,0.005,F,"y");
    pistola(B);
  };

  // perro del veterinario: pastor con arnés del color del vet y luz blanca de trabajo
  VOC.perro=B=>{
    const P="#8a6a48",P2="#4a3a2c",P3="#d9c3a0",T="#2c8a96",u=V2;
    B.en("body").s(0,8.3*u,0,0.125,0.118,0.33,P).s(0,9.2*u,0.02,0.105,0.075,0.3,P2).s(0,8*u,-0.21,0.118,0.125,0.14,P).s(0,7.2*u,-0.24,0.07,0.07,0.06,P3)
      .l([0,8.6*u,-0.27],[0,9.6*u,-0.36],0.075,0.062,P)
      .t(0,8.2*u,-0.15,0.128,0.016,T,"z",1.02).t(0,8.3*u,0.02,0.126,0.014,T,"z",1.0).b(0,10.55*u,-0.065,0.05,0.016,0.2,T,0.006)
      .b(0.125,8.4*u,-0.065,0.012,0.09,0.13,"#216b75",0.005).b(-0.125,8.4*u,-0.065,0.012,0.09,0.13,"#216b75",0.005)
      .b(0.134,8.4*u,-0.065,0.006,0.03,0.07,N.reflect,0.002).b(-0.134,8.4*u,-0.065,0.006,0.03,0.07,N.reflect,0.002)
      .l([-0.05,10.9*u,-0.12],[0.05,10.9*u,-0.12],0.009,0.009,N.black);
    const hy=6.4*u+3.4*u,hz=-7.2*u-0.03;
    B.en("head").s(0,hy,hz,0.092,0.088,0.1,P).b(0,hy-0.022,hz-0.115,0.07,0.06,0.12,P3,0.026).s(0,hy-0.008,hz-0.178,0.02,0.016,0.014,N.eye)
      .s(0,hy+0.03,hz+0.01,0.08,0.06,0.08,P2).t(0,hy-0.07,hz+0.07,0.07,0.012,T,"y",1.05,[0.5,0,0]);
    for(const s of [-1,1])B.c([s*0.055,hy+0.06,hz+0.03],[s*0.062,hy+0.165,hz+0.035],0.034,0.006,P2).s(s*0.045,hy+0.022,hz-0.082,0.013,0.014,0.01,N.eye);
    B.en("tail").l([0,0,0.02],[0,0.01,0.17],0.03,0.026,P).l([0,0.01,0.17],[0,0.03,0.3],0.026,0.012,P2);
    [[-2,-3.3],[2,-3.3],[-2,3.3],[2,3.3]].forEach(([x,z],i)=>{const X=x*u,Z=z*u;
      B.en("up"+i).l([X,6.6*u,Z],[X,3*u,Z],z>0?0.05:0.042,0.032,P);
      B.en("lo"+i).l([X,3*u,Z],[X,0.035,Z],0.03,0.026,P3).s(X,0.026,Z-0.012,0.034,0.026,0.045,P3);});
  };
})();
