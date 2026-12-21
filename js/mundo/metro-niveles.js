/* Metrorunners · js/mundo/metro-niveles.js — cómo cambia cada zona de PM-01 al subir a nivel 2 y 3: un grupo de piezas por nivel, escondido hasta que se paga
   la mejora (zonas-vista.js lo muestra). No agrega choques ni luces nuevas: los choques son los mismos en todas las salas del servidor, y una luz de más
   obligaría a recompilar el refugio. Por eso todo va colgado, contra un muro o encima de lo que ya choca.
   K: las herramientas de metro-real.js. L: las luces de cada zona. Solo dibujo. Script clásico: va antes de metro-zonas.js. */
"use strict";
window.metroNiveles=function(K,L){
  if(typeof SIN_DIBUJO!=="undefined"&&SIN_DIBUJO)return;
  const {THREE,group,box,caja2,pieza,bar,F}=K,Q=Math.PI/2,R=window.ZONAS_NIVEL={};
  const nivel=f=>{const n=group.children.length,g=new THREE.Group();f();for(const m of group.children.slice(n)){m.userData.une=false;g.add(m);}g.visible=false;group.add(g);return g;};
  const zona=(z,...f)=>{R[z]={g:f.map(nivel),luz:L[z],base:L[z]?L[z].intensity:0,va:-1};};
  const tubo=(x,y,z,l,giro=0)=>{box(x,y,z,l,.05,.12,"acero",0xb9bfc3,{metal:.5,rotY:giro});box(x,y-.03,z,l-.08,.03,.07,"liso",0xeef4ec,{em:.8,rotY:giro});};
  /* enfermería · 2: lámpara de pabellón, esterilizador y piso lavado · 3: refrigerador, oxígeno por cañería y segunda cruz */
  const x=CONFIG.enfermeria.x,z=CONFIG.enfermeria.z-1.1;
  zona("enfermeria",()=>{
    caja2(50.1,F+.02,-66.6,54.7,F+.026,-61.9,"liso",0xd3d9d2,{rough:.45});
    bar([x,F+3.6,z],[x,F+2.35,z],.03,"acero",0xaab1b5,{metal:.6});bar([x,F+2.4,z],[x+.5,F+2.2,z+.1],.025,"acero",0xaab1b5,{metal:.6});
    {const g=new THREE.CylinderGeometry(.34,.4,.12,20);g.translate(x+.5,F+2.1,z+.1);group.add(new THREE.Mesh(g,K.material("acero",0xd8dcd8,{metal:.4,rough:.35})));}
    for(const [a,b] of[[0,0],[.18,0],[-.18,0],[0,.18],[0,-.18]])box(x+.5+a,F+2.03,z+.1+b,.1,.02,.1,"liso",0xfff6e2,{em:1});
    pieza("compresor",x-.55,F+.78,z-.86,0,null,.45);box(x+.55,F+.76,z-.86,.55,.36,.3,"acero",0xc9cfcc,{metal:.5,rough:.35});box(x+.55,F+.86,z-.7,.3,.16,.02,"liso",0x1c2a26);
    for(let i=0;i<3;i++)tubo(51+i*1.9,F+2.9,-67.4,1.3);
  },()=>{
    box(56.62,F+2.15,-65.9,.5,.5,1.2,"acero",0xdfe4e2,{metal:.3,rough:.4});box(56.35,F+2.32,-65.6,.02,.14,.3,"liso",0x9fe8c4,{em:.7});
    for(const y of[1.5,1.58])bar([50,F+y,-69.2],[56.7,F+y,-69.2],.016,"acero",y<1.55?0x4f8f6a:0xd9dcd6,{metal:.3});
    for(const a of[51.6,53.2,54.8]){box(a,F+1.42,-69.16,.16,.26,.07,"liso",0xe4e8e4);box(a,F+1.32,-69.12,.05,.09,.05,"liso",0x4f8f6a);}
    for(const [w,h,y] of[[.7,.22,2.29],[.22,.7,2.05]])box(53.2,F+y,-69.18,w,h,.03,"liso",0x3f9f73,{rough:.7});
    pieza("suero",54.55,F,-68.7,-.4);pieza("suero",x-1.35,F,z-.5,.9);
    for(let i=0;i<8;i++)box(50.6+i*.16,F+1.85,-69.17,.1,.16+.05*(i%3),.08,"liso",[0xd8d2c0,0x8a4a38,0x6f8f7a][i%3],{rough:.7});
    box(51.2,F+1.82,-69.16,1.5,.025,.16,"acero",0xb9bfc3,{metal:.5});
  });
};
