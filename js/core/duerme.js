/* Metrorunners · js/core/duerme.js — las imágenes de las criaturas que llevan rato sin verse dejan la tarjeta: todas juntas ocupaban más de 2 GB aunque no hubiera ninguna cerca, y la memoria de video quedaba casi llena.
   Se queda una copia chica en su lugar, así que ninguna aparece sin piel. Apenas nace o se dibuja una, vuelven las de tamaño completo, abiertas en otro hilo y de a una por cuadro (texturaSube).
   duermeCuida(g): las imágenes de la malla g (matPiel) se cuidan solas desde ahí. duermeVe(m): alguien las va a necesitar. Script clásico: va después de preparar.js. */
"use strict";
const DUE={L:[],t:0,sig:0};
function duermeCuida(g){
  const l=g.userData.lista;if(SIN_DIBUJO||!l||typeof createImageBitmap==="undefined")return;
  l.then(()=>{const T=[...new Set(g.userData.tex||[])].filter(t=>t.image?.width>=CONFIG.mundo.duerme.desde);if(!T.length||T[0].cvDuerme)return;
    const d={T,visto:performance.now(),est:"grande"};for(const t of T)t.cvDuerme=d;DUE.L.push(d);});
}
const duermeVe=m=>{const d=m.map?.cvDuerme;if(d)d.visto=DUE.t;};
// cambia todas las imágenes de d por las de otro lado (0: completas)
async function duermeCambia(d,lado,est){
  const antes=d.est;d.est="va";
  try{
    const abre=async t=>{const i=t.image,k=lado/Math.max(i.width,i.height);return lado?fotoCopia(i.src,Math.max(1,Math.round(i.width*k)),Math.max(1,Math.round(i.height*k))):
      createImageBitmap(await(await fetch(i.src)).blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none"});};
    let B;if(lado){B=[];for(const t of d.T)B.push(await abre(t));}else B=await Promise.all(d.T.map(abre)); // dormir no apura; volver, sí
    if(B.includes(null))throw new Error("no se pudo achicar");
    if(lado&&DUE.t-d.visto<1000){for(const b of B)b.close();d.est=antes;return;} // apareció una mientras tanto
    await Promise.all(d.T.map((t,i)=>{t.cvPone=B[i];return texturaSube(t);}));d.est=est;
  }catch(e){console.warn("duerme: "+e.message);d.est=antes;d.visto=DUE.t+6e4;} // más rato antes de volver a probar
}
// en cada cuadro (prepPaso). En el menú y la intro no duerme nadie: ahí ya está todo listo para la cinemática
function duermePaso(){
  const t=DUE.t=performance.now(),C=CONFIG.mundo.duerme,quieto=!started||introActiva(INT.p);
  for(const d of DUE.L){if(quieto)d.visto=t;
    if(d.est==="chica"){if(t-d.visto<1000)duermeCambia(d,0,"grande");}
    else if(d.est==="grande"&&t>DUE.sig&&t-d.visto>C.seg*1000&&d.T.every(t=>t.image.src)&&!DUE.L.some(q=>q.est==="va")){ // sin src: todavía no sube por primera vez
      DUE.sig=t+C.pausa*1000;duermeCambia(d,C.lado,"chica");break;}} // de a una: doce seguidas bajaban los fps por un rato
}
