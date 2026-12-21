/* Metrorunners · js/mundo/metro-niveles.js — cómo cambia cada zona de PM-01 al subir a nivel 2 y 3: un grupo de piezas por nivel, escondido hasta que se paga
   la mejora (zonas-vista.js lo muestra). No agrega choques ni luces nuevas: los choques son los mismos en todas las salas del servidor, y una luz de más
   obligaría a recompilar el refugio. Por eso todo va colgado, contra un muro o encima de lo que ya choca.
   K: las herramientas de metro-real.js. L: las luces de cada zona. Solo dibujo. Script clásico: va antes de metro-zonas.js. */
"use strict";
window.metroNiveles=function(K,L){
  if(typeof SIN_DIBUJO!=="undefined"&&SIN_DIBUJO)return;
  const {THREE,group,box,caja2,pieza,bar,F}=K,Q=Math.PI/2,R=window.ZONAS_NIVEL={};
  const nivel=f=>{const n=group.children.length,g=new THREE.Group();f();for(const m of group.children.slice(n)){g.add(m);}METRO_ACABADO.unir(THREE,g,new Set());g.visible=false;group.add(g);return g;};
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
  const ampolla=(x,y,z,c=0xffe0a8)=>box(x,y,z,.07,.09,.07,"liso",c,{em:1});
  // guirnalda de ampolletas entre dos puntos, con su comba
  const guirnalda=(a,b,n,baja=.35)=>{let p=a;for(let i=1;i<=n;i++){const t=i/n,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*Math.PI)*baja,a[2]+(b[2]-a[2])*t];bar(p,q,.008,"liso",0x1b1d1e);if(i<n)ampolla(q[0],q[1]-.1,q[2]);p=q;}};
  // mata: hojas inclinadas alrededor de un centro
  const mata=(x,y,z,s,c)=>{for(let i=0;i<6;i++){const g=new THREE.BoxGeometry(.05*s,.24*s,.015);g.translate(0,.12*s,0);g.rotateX(.35+.12*(i%3));g.rotateY(i*1.05+x*7);g.translate(x,y,z);const m=new THREE.Mesh(g,K.material("liso",c,{rough:.9}));m.userData.une=true;group.add(m);}};
  /* taller · 2: prensa de munición, tablero de herramientas y tubos · 3: torno fino, lupa y armas en el muro */
  zona("taller",()=>{
    box(56.52,F+.95,-44.6,.04,.95,2.5,"liso",0x5b4a36,{rough:.95});
    for(let i=0;i<9;i++)box(56.48,F+1.2+.28*(i%2),-45.65+i*.26,.03,.12+.05*(i%3),.05+.03*(i%2),"acero",[0x9aa1a6,0x8a4a38,0x7c848a][i%3],{metal:.5});
    box(56,F+.9,-45.5,.32,.08,.32,"acero",0x3b4241,{metal:.5});for(const u of[-.11,.11])box(56,F+.98,-45.5+u,.05,.55,.05,"acero",0x6d757a,{metal:.6});box(56,F+1.5,-45.5,.2,.09,.34,"acero",0x8a4a38,{metal:.4});bar([56,F+1.56,-45.4],[55.6,F+1.82,-45.3],.018,"acero",0xaab1b5,{metal:.6});
    for(const q of[-46.6,-43.4])tubo(54,F+2.9,q,1.6,Q);
  },()=>{
    box(56.05,F+.9,-44.1,.3,.12,.85,"acero",0x4f6b5c,{metal:.4,rough:.5});box(56.05,F+1.02,-44.42,.24,.24,.2,"acero",0x4f6b5c,{metal:.4,rough:.5});box(56.05,F+1.02,-43.82,.14,.16,.14,"acero",0xaab1b5,{metal:.6});bar([56.05,F+1.13,-44.3],[56.05,F+1.13,-43.9],.025,"acero",0xd0d5d8,{metal:.8,rough:.2});
    bar([56.4,F+.9,-44.75],[56.2,F+1.45,-44.75],.015,"acero",0x2b3032);bar([56.2,F+1.45,-44.75],[55.9,F+1.3,-44.75],.015,"acero",0x2b3032);ampolla(55.88,F+1.2,-44.75,0xf2f6ff);
    box(55.2,F+2.42,-49.3,2.2,.3,.45,"liso",0x4a5239,{rough:.9});box(54.6,F+2.72,-49.3,.8,.22,.4,"liso",0x5b4a36,{rough:.9});
    caja2(50.7,F+.02,-46.4,55.4,F+.026,-43,"goma",0x2a3b34,{rough:.9});
  });
  /* habitaciones · 2: frazadas, alfombras y ampolletas · 3: cuadros, radio sobre la mesa y otra guirnalda */
  zona("habitaciones",()=>{
    const C=[0x7a3f35,0x3f5a63,0x7d6a3c,0x4c5b40];
    for(let i=0;i<4;i++){const a=46.9+i*2.6;box(a+.62,F+.5,-100.75,.94,.07,1.1,"liso",C[i],{rough:1});box(a+.62,F+1.42,-100.75,.94,.07,1.1,"liso",C[(i+2)%4],{rough:1});box(a+1.75,F+.013,-100.6,.85,.012,1.3,"liso",C[(i+1)%4],{rough:1});}
    guirnalda([46.9,F+2.35,-99.6],[57.3,F+2.35,-99.6],14,.25);
  },()=>{
    for(let i=0;i<4;i++){const a=46.9+i*2.6;for(let k=0;k<3;k++)box(a+.045,F+1.35+.1*(k%2),-101.6+k*.55,.012,.3,.24,"liso",[0xc9bfa2,0x8a5a3a,0x5f7d6a][(i+k)%3],{rough:.9});}
    guirnalda([46.9,F+3,-94],[57.3,F+3,-98],14,.5);guirnalda([46.9,F+3,-98],[57.3,F+3,-94],14,.5);
    box(51.5,F+.82,-95.6,.34,.2,.14,"liso",0x5b3a28,{rough:.6});box(51.5,F+.88,-95.52,.2,.08,.01,"liso",0xffd9a0,{em:.6});
    for(const [a,b] of[[52.2,-95.9],[52.5,-95.5]])box(a,F+.82,b,.08,.09,.08,"liso",0xc9cdc4,{rough:.5});
  });
  /* huerto · 2: riego por goteo y matas crecidas · 3: lámparas de cultivo blancas y hierbas colgadas. En nivel 1, matas chicas y secas */
  const fila=(s,c,d=0)=>{for(const a of[50.6,55.2])for(let i=0;i<8;i++)for(const u of[-.2,.2])mata(a-1.55+i*.44+d,F+.98,-34.4+u,s,c[(i+(u>0))%c.length]);};
  fila(.55,[0x7a7040,0x8a7a4a,0x6f7440]);
  zona("huerto",()=>{
    fila(1.05,[0x567a36,0x6b8a3e,0x4c6b34],.2);for(const a of[50.6,55.2])bar([a-1.8,F+1.32,-34.4],[a+1.8,F+1.32,-34.4],.014,"liso",0x23282c);
    bar([48.8,F+1.32,-34.4],[48.8,F+.6,-36.4],.014,"liso",0x23282c);for(let i=0;i<7;i++)mata(49.2+i*.46,F+.05,-33.2,.7,0x5f7d3a);
  },()=>{
    for(const a of[50.6,55.2]){tubo(a,F+2.15,-34.4,3);for(const u of[-1.3,1.3])bar([a+u,F+2.18,-34.4],[a+u,F+5,-34.4],.008,"liso",0x1b1d1e);}
    bar([49,F+2.5,-37.6],[57,F+2.5,-37.6],.012,"liso",0x8a7446);for(let i=0;i<11;i++){const g=new THREE.ConeGeometry(.09,.36,6);g.translate(49.6+i*.68,F+2.3,-37.6);const m=new THREE.Mesh(g,K.material("liso",[0x6f7f45,0x8a7a4a,0x5b6b3c][i%3],{rough:1}));m.userData.une=true;group.add(m);}
    for(let i=0;i<7;i++)mata(53.8+i*.46,F+.05,-33.2,.8,0x4c6b34);
  });
  /* andén de don Washington, contra el muro y sobre su banca · 2: tablero de la línea y ampolletas · 3: radio larga y su antena */
  const P=CONFIG.oficios.maquinista.y;
  zona("anden",()=>{
    box(1.83,P+1.35,-101.8,.04,.7,2.3,"liso",0xd8d2c0,{rough:.9});box(1.86,P+1.68,-101.8,.012,.05,2.1,"liso",0x2f8f63);for(let i=0;i<7;i++)box(1.87,P+1.65,-102.75+i*.32,.014,.11,.11,"liso",i===3?0xb5452f:0xf2f0e6);
    guirnalda([1.95,P+2.6,-104.5],[1.95,P+2.6,-96],12,.3);
    box(2.1,P+.5,-100.6,.35,.3,.5,"liso",0x5b4a36,{rough:.9});
  },()=>{
    box(2.1,P+.5,-102.9,.36,.32,.62,"acero",0x4a5a50,{metal:.4,rough:.6});box(2.29,P+.62,-102.8,.012,.1,.26,"liso",0xffd9a0,{em:.7});for(const u of[-.2,-.1])box(2.29,P+.6,-102.95+u,.02,.06,.06,"liso",0x1b1d1e);
    bar([1.9,P+.8,-103.1],[1.9,P+3.4,-103.1],.012,"acero",0xaab1b5,{metal:.6});for(const h of[2.2,2.7,3.2])bar([1.9,P+h,-103.5],[1.9,P+h,-102.7],.008,"acero",0xaab1b5,{metal:.6});
  });
};
