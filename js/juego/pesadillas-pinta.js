/* Metrorunners · js/juego/pesadillas-pinta.js — qué pinta tiene cada individuo: qué caras le tocan, de qué color es su ropa y su piel, y lo que se mueve solo
   (telas, correas, pelo). Un mismo modelo trae varias cabezas; cada criatura muestra las suyas y las demás quedan reducidas a un punto. El color va por hueso,
   en el hueco libre de la matriz que lee la tarjeta: no cuesta nada. Todo sale de un número que viaja por la red: los del grupo ven la misma.
   Se carga después de pesadillas-vista.js. Solo navegador. Script clásico. */
"use strict";
const pesAzar=(s,i)=>{const q=Math.sin(s*12.9898+i*78.233+4.1)*43758.5453;return q-Math.floor(q);};
// tonos que multiplican la textura: ropa gastada y piel de gente distinta
const PES_ROPA=[[1,1,1],[0.62,0.7,0.9],[1.15,0.78,0.66],[0.78,0.9,0.8],[1.12,1.02,0.78],[0.55,0.55,0.6],[0.9,0.76,0.86],[1.2,1.16,1.1]],
  PES_PIEL=[1,0.8,0.55,0.92,0.3,0.7],PES_PELO=[[1,1,1],[1.2,1.1,1],[0.8,0.8,0.85],[1.1,0.9,0.75]]; // PIEL: 1 la más clara, 0 la más morena
// una sola cabeza, al cuello 'cuello'; devuelve el tono de piel que le tocó
function pesCara(K,s,cuello,tinte){
  const n=K.V.nom.filter(b=>b.startsWith("x_c")).length,i=pesAzar(s,1)*n|0,p=PES_PIEL[pesAzar(s,2)*PES_PIEL.length|0];
  K.cab=i;pesCabeza(K,i,cuello);tinte(["x_c"+i,"x_m"+i],PES_PELO[pesAzar(s,3)*PES_PELO.length|0],p);return p;
}
const pesTono=(s,i)=>PES_ROPA[pesAzar(s,i)*PES_ROPA.length|0];
const PES_PERRO=[[1.05,0.96,0.88],[0.6,0.58,0.57],[1.6,1.25,0.88],[1.6,1.55,1.48],[1.3,0.92,0.66],[0.92,0.95,1.02]]; // pelajes: café, negro, canela, blanco sucio, rojizo, plomo
const PES_PINTA={
  dearriba(e,K,s,tinte){pesCara(K,s,"ca",tinte);const p=[1,0.92,0.84,0.76][pesAzar(s,2)*4|0];tinte(["x_c"+K.cab,"x_m"+K.cab],[1,1,1],p);tinte(K.V.nom.filter(b=>!b.startsWith("x_")),[0.8,0.78,0.74],p);},
  sirena(e,K,s,tinte){const p=[1,0.92,0.84][pesAzar(s,2)*3|0],r=[[1,1,1],[0.6,0.75,1.1],[0.8,1.05,0.75],[0.55,0.5,0.55],[1.5,1.35,1.1]][pesAzar(s,4)*5|0];pesCabeza(K,0,"em");tinte(K.V.nom.filter(b=>/^(sh|el|wr|an|cu|em|x)/.test(b)&&!b.startsWith("xt")),[1,1,1],p);tinte(["hips","sp","pe","thL","thR","knL","knR","xt1","xt2"],r,p);},
  manoteo(e,K,s,tinte){pesCara(K,s,"ca",tinte);const p=[1,0.92,0.84,0.76][pesAzar(s,2)*4|0];tinte(["x_c"+K.cab,"x_m"+K.cab],[1,1,1],p);tinte(K.V.nom.filter(b=>b!=="bul"&&!b.startsWith("xt")),[1,1,1],p);tinte(["xt0","xt1"],pesTono(s,4),p);tinte(["bul"],[[1,1,1],[1.1,0.85,0.75],[0.8,0.92,1.05],[0.85,0.95,0.8]][pesAzar(s,5)*4|0],p);},
  jauria(e,K,s,tinte){const c=PES_PERRO[pesAzar(s,4)*PES_PERRO.length|0];pesCara(K,s,"ca",tinte);const i=K.cab;tinte(K.V.nom.filter(b=>b!=="cad"),c,0.8);tinte(["x_m"+i,"x_n"+i],c,0.8);},
  balon(e,K,s,tinte){pesCara(K,s,"ca",tinte);const p=[1,0.92,0.84,0.76][pesAzar(s,2)*4|0];tinte(["x_c"+K.cab,"x_m"+K.cab],[1,1,1],p);tinte(["hips","thL","knL","anL","thR","knR","anR"],pesTono(s,4),p);tinte(["pe","xt0","xt1","xt2"],pesTono(s,5),p);tinte(["pan","cu","ca","shL","elL","wrL","xdL","xeL","xpL","shR","elR","wrR","xdR","xeR","xpR"],[1,1,1],p);},
  atrasado(e,K,s,tinte){ // tres caras a la vista; piel de pálida a grisácea, buzo y tamaño propios
    pesCara(K,s,"ca",tinte);const i=K.cab,p=[1,0.92,0.84,0.74][pesAzar(s,2)*4|0];tinte(K.V.nom,[1,1,1],p);tinte(["hips","thL","thR","xtL","xtLb","xtR","xtRb"],pesTono(s,4),p);},
  apretados(e,K,s,tinte){
    const n=K.V.nom.filter(b=>b.startsWith("x_c")).length,q=[...Array(n).keys()].sort((a,b)=>pesAzar(s,a)-pesAzar(s,b));
    K.cab={L:q[0],C:q[1],R:q[2]};
    ["L","C","R"].forEach((l,i)=>{
      pesCabeza(K,q[i],"ca"+l);const p=[1,0.92,0.84,0.76][pesAzar(s,20+i)*4|0]; // torsos desnudos: tres pieles pálidas, cada una de su tono
      tinte(["x_c"+q[i],"x_m"+q[i]],PES_PELO[pesAzar(s,50+i)*PES_PELO.length|0],p);
      tinte(["to"+l,"ab"+l,"pe"+l,"sh"+l,"el"+l,"cu"+l,"ca"+l,"xq"+l,...(l==="C"?["xgL","xgR","xt0","xt1","xt2","xt0b","xt1b","xt2b"]:["wr"+l,"xd"+l,"xe"+l,"xp"+l,l==="L"?"xt3":"xt4"])],[1,1,1],p);
    });
    const a=PES_ROPA[pesAzar(s,40)*6|0],b=PES_ROPA[pesAzar(s,41)*6|0];tinte(["th0","kn0","th1","kn1"],a);tinte(["th2","kn2","th3","kn3"],b);tinte(["xt5"],PES_ROPA[pesAzar(s,42)*PES_ROPA.length|0]);
  }
};
// número propio: los Apretados lo llevan junto a sus cabezas vivas, así al partirse cada mitad conserva su cara
const pesSemilla=e=>e.pes.k==="apretados"?e.pes.x[1]>>3:e.id||0;
function pesPinta(e){
  const K=e.zm.K,f=PES_PINTA[e.pes.k];if(!K||!f||!K.V.nom.some(b=>b.startsWith("x_c")))return;
  const T=K.tinte=new Float32Array(K.V.n*4).fill(1);for(const b of K.V.nom)if(b.startsWith("x_c"))K.h[b].scale.setScalar(0.001);
  const s=pesSemilla(e);f(e,K,s,(H,c,p=0.8)=>{for(const b of H){const i=K.V.idx[b];if(i!==undefined){T.set(c,i*4);T[i*4+3]=p;}}});
  pesTalle(e,K,s);
}
// cada individuo con su cuerpo: más alto o más bajo, más ancho o más flaco y la cabeza de su porte, para que dos del mismo tipo no se vean calcados
// [alto, ancho, cabeza]: cuánto puede variar cada uno, hacia arriba y hacia abajo
const PES_TALLE={atrasado:[0.09,0.12,0.07],manoteo:[0.1,0.14,0.08],dearriba:[0.08,0.14,0.08],sirena:[0.06,0.1,0.07],balon:[0.07,0.12,0.08],jauria:[0.13,0.12,0.06],apretados:[0.05,0.07,0]};
function pesTalle(e,K,s){
  const V=PES_TALLE[e.pes.k];if(!V)return;const v=i=>pesAzar(s,60+i)*2-1,h=1+V[0]*v(0),w=1+V[1]*v(1)*0.7+V[1]*0.3*v(3);
  K.raiz.scale.set(w,h,w*(1+0.04*v(4)));if(V[2]&&typeof K.cab==="number"){const c=K.h["x_c"+K.cab];if(c)c.scale.setScalar((1+V[2]*v(2))/Math.sqrt(w*h));}
}
// cuelga la cabeza i del cuello que le toca
function pesCabeza(K,i,cuello){const b=K.h["x_c"+i];K.h[cuello].add(b);b.position.set(0,0,0);b.userData.p.set(0,0,0);b.scale.setScalar(1);}

/* ---- lo que cuelga: cada tela es un péndulo con resorte; la arrastra la carrera, el giro y el vaivén del cuerpo ---- */
function pesTelas(e,m,K,dt){
  const L=K.telas||(K.telas=K.V.nom.filter(b=>b.startsWith("xt")).map(b=>({b,o:K.h[b],x:0,z:0,vx:0,vz:0,hijo:K.h[b].parent.userData.tela,f:Math.random()*6})));
  if(!L.length)return;for(const t of L)t.o.userData.tela=t;const g=e.g.rotation.y,c=Math.cos(g),s=Math.sin(g),ad=-(m.vx*s+m.vz*c),la=m.vx*c-m.vz*s,giro=clamp((g-(m.gAnt??g))/Math.max(dt,0.004),-6,6);m.gAnt=g;const T=performance.now()/1000,d=Math.min(dt,1/30);
  for(const t of L){
    const pa=t.hijo,q=pa?0.5:1;let inc=0,lad=0;if(!pa)for(let b=t.o.parent;b&&b!==K.raiz;b=b.parent){inc+=b.rotation.x;lad+=b.rotation.z;}
    const tx=clamp(-ad*0.1*q-inc*0.75+Math.sin(T*1.7+t.f)*0.03+Math.sin(m.fase*12.566+t.f)*0.09*Math.min(1,m.va),-0.75,0.75),tz=clamp(la*0.1*q-giro*0.09-lad*0.8+Math.sin(T*1.3+t.f*2)*0.03,-0.6,0.6);
    t.vx+=((tx-t.x)*70-t.vx*6)*d;t.vz+=((tz-t.z)*70-t.vz*6)*d;t.x+=t.vx*d;t.z+=t.vz*d;t.o.rotation.set(t.x+m.gp*0.15,0,t.z);
  }
}
