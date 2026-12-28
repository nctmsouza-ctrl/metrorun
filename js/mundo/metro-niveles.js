/* Metrorunners · js/mundo/metro-niveles.js — cómo cambia cada zona de PM-01 al subir a nivel 2 y 3: un grupo por nivel, escondido hasta que sube (zonas-vista.js lo muestra). No agrega choques ni luces nuevas: los choques son los mismos en todas las salas del servidor, y una luz de más
   obligaría a recompilar el refugio. Por eso todo va colgado, contra un muro o encima de lo que ya choca.
   K: las herramientas de metro-real.js. L: las luces de cada zona. Solo dibujo. Script clásico: va antes de metro-zonas.js. */
"use strict";
window.metroNiveles=function(K,L){
  if(typeof SIN_DIBUJO!=="undefined"&&SIN_DIBUJO)return;
  const {THREE,group,box,caja2,pieza,bar,guirnalda,F}=K,Q=Math.PI/2,R=window.ZONAS_NIVEL={};
  const nivel=f=>{const n=group.children.length,g=new THREE.Group();f();for(const m of group.children.slice(n)){g.add(m);}METRO_ACABADO.unir(THREE,g,new Set());g.visible=false;group.add(g);return g;};
  const zona=(z,...f)=>{R[z]={g:f.map(nivel),luz:L[z],base:L[z]?L[z].intensity:0,va:-1};};
  const tubo=(x,y,z,l,giro=0)=>{box(x,y,z,l,.05,.12,"acero",0xb9bfc3,{metal:.5,rotY:giro});box(x,y-.03,z,l-.08,.03,.07,"liso",0xeef4ec,{em:.8,rotY:giro});};
  /* Lo que se trae cargando (js/config-piezas.js) lo pone piezas-vista.js apenas se instala; aquí va lo demás.
     enfermería · 2: piso lavado y tubos · 3: oxígeno por cañería y segunda cruz */
  const x=CONFIG.enfermeria.x,z=CONFIG.enfermeria.z-1.1;
  zona("enfermeria",()=>{
    caja2(50.1,F+.02,-66.6,54.7,F+.026,-61.9,"liso",0xd3d9d2,{rough:.45});
    for(let i=0;i<3;i++)tubo(51+i*1.9,F+2.9,-67.4,1.3);
  },()=>{
    for(const y of[1.5,1.58])bar([50,F+y,-69.2],[56.7,F+y,-69.2],.016,"acero",y<1.55?0x4f8f6a:0xd9dcd6,{metal:.3});
    for(const a of[51.6,53.2,54.8]){box(a,F+1.42,-69.16,.16,.26,.07,"liso",0xe4e8e4);box(a,F+1.32,-69.12,.05,.09,.05,"liso",0x4f8f6a);}
    for(const [w,h,y] of[[.7,.22,2.29],[.22,.7,2.05]])box(53.2,F+y,-69.18,w,h,.03,"liso",0x3f9f73,{rough:.7});
    pieza("suero",54.55,F,-68.7,-.4);pieza("suero",x-1.35,F,z-.5,.9);
    for(let i=0;i<8;i++)box(50.6+i*.16,F+1.85,-69.17,.1,.16+.05*(i%3),.08,"liso",[0xd8d2c0,0x8a4a38,0x6f8f7a][i%3],{rough:.7});
    box(51.2,F+1.82,-69.16,1.5,.025,.16,"acero",0xb9bfc3,{metal:.5});
  });
  /* taller · 2: tubos · 3: cajas en el estante, y la lámpara del banco prendida (niveles-cosas.js). La prensa, el generador, el torno y las miras los pone piezas-vista.js */
  zona("taller",()=>{
    for(const q of[-46.6,-43.4])tubo(54,F+2.9,q,1.6,Q);
  },()=>{
    box(55.2,F+2.42,-49.3,2.2,.3,.45,"liso",0x4a5239,{rough:.9});box(54.6,F+2.72,-49.3,.8,.22,.4,"liso",0x5b4a36,{rough:.9});
    caja2(50.7,F+.02,-46.4,55.4,F+.026,-43,"goma",0x2a3b34,{rough:.9});
  });
  /* habitaciones · 2: frazadas, alfombras y ampolletas · 3: cuadros y otra guirnalda; la radio y las tazas, en niveles-cosas.js */
  zona("habitaciones",()=>{
    const C=[0x7a3f35,0x3f5a63,0x7d6a3c,0x4c5b40];
    for(let i=0;i<4;i++){const a=46.9+i*2.6;box(a+.62,F+1.42,-100.75,.94,.07,1.1,"liso",C[(i+2)%4],{rough:1});box(a+1.75,F+.013,-100.6,.85,.012,1.3,"liso",C[(i+1)%4],{rough:1});}
    guirnalda([46.9,F+2.35,-99.6],[57.3,F+2.35,-99.6],14,.25);
  },()=>{
    for(let i=0;i<4;i++){const a=46.9+i*2.6;for(let k=0;k<3;k++)box(a+.045,F+1.35+.1*(k%2),-101.6+k*.55,.012,.3,.24,"liso",[0xc9bfa2,0x8a5a3a,0x5f7d6a][(i+k)%3],{rough:.9});}
    guirnalda([46.9,F+3,-94],[57.3,F+3,-98],14,.5);guirnalda([46.9,F+3,-98],[57.3,F+3,-94],14,.5);
  });
  /* andén de don Washington, contra el muro y sobre su banca · 2: ampolletas; el tablero de la línea y el cajón, en niveles-cosas.js · 3: la antena de la radio */
  const P=CONFIG.oficios.maquinista.y;
  zona("anden",()=>{
    guirnalda([1.95,P+2.6,-104.5],[1.95,P+2.6,-96],12,.3);
  },()=>{
    bar([1.9,P+.8,-103.1],[1.9,P+3.4,-103.1],.012,"acero",0xaab1b5,{metal:.6});for(const h of[2.2,2.7,3.2])bar([1.9,P+h,-103.5],[1.9,P+h,-102.7],.008,"acero",0xaab1b5,{metal:.6});
  });
};
