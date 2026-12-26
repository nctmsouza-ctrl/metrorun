/* Texturas del metro y su plaza hechas a partir de fotos de Wikimedia Commons (autores y licencias en img/tex/metro/CREDITOS.md).
   Cada una trae color; el relieve y la aspereza salen de la misma imagen (derivePBR). ?sinfotos=1 muestra el acabado anterior; también al abrir index.html
   sin servidor, porque ahí el navegador no deja usar fotos. */
"use strict";
(function(){
  if(typeof window==="undefined"||SIN_DIBUJO||!_isHttp||/[?&]sinfotos/.test(location.search))return;
  const IM={"granito":"img/tex/metro/granito.jpg","PZ_PAR":"img/tex/metro/pz_par.jpg","PZ_AGR":"img/tex/metro/pz_agr.jpg","hormigon":"img/tex/metro/hormigon.jpg","PZ_HOR":"img/tex/metro/pz_hor.jpg","lamas":"img/tex/metro/lamas.jpg","mosaico":"img/tex/metro/mosaico.jpg","moteado":"img/tex/metro/moteado.jpg","negro":"img/tex/metro/negro.jpg","metal":"img/tex/metro/metal.jpg","PZ_MET":"img/tex/metro/pz_met.jpg","PZ_BAL":"img/tex/metro/pz_bal.jpg"};
  // relieve y aspereza: f=fuerza, ns=escala del relieve, a/b=aspereza minima y maxima, ch=charcos
  const O={granito:{f:1.4,ns:.5,a:.32,b:.75},lamas:{f:2.2,ns:.8,a:.28,b:.55},moteado:{f:2,ns:.6,a:.25,b:.6},negro:{f:1.2,ns:.35,a:.12,b:.4},
    hormigon:{f:2,ns:.7,a:.6,b:.95},metal:{f:1,ns:.35,a:.35,b:.7},mosaico:{f:1.6,ns:.5,a:.18,b:.5},
    PZ_PAR:{f:1.8,ns:.6,a:.4,b:.9,ch:.3},PZ_AGR:{f:1.8,ns:.6,a:.4,b:.88,ch:.34},PZ_HOR:{f:2,ns:.7,a:.45,b:.94},PZ_BAL:{f:2.6,ns:.9,a:.34,b:.9,ch:.3},PZ_MET:{f:1,ns:.3,a:.35,b:.65}};
  const T={};
  function juego(k){ // {map, normalMap, roughnessMap}; se llenan cuando la imagen termina de abrir
    if(T[k])return T[k];
    const o=O[k],t=smoothT(new THREE.Texture());t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
    const j=T[k]={map:t,listo:false,al:[]},im=new Image();
    im.onload=()=>{t.image=im;t.needsUpdate=true;
      const p=derivePBR(im,{size:512,strength:o.f,roMin:o.a,roMax:o.b,invertRough:true,puddles:o.ch||0,seed:117});
      if(p){p.normalMap.wrapS=p.normalMap.wrapT=p.roughnessMap.wrapS=p.roughnessMap.wrapT=THREE.RepeatWrapping;j.normalMap=p.normalMap;j.roughnessMap=p.roughnessMap;}
      j.listo=true;j.al.splice(0).forEach(f=>f());TXSV.puestas++;};
    im.src=IM[k];return j;}
  function poner(m,k){const j=juego(k),f=()=>{m.map=j.map;if(j.normalMap){m.normalMap=j.normalMap;m.normalScale=new THREE.Vector2(O[k].ns,O[k].ns);m.roughnessMap=j.roughnessMap;m.roughness=1;}m.needsUpdate=true;};
    if(j.listo)f();else j.al.push(f);}
  window.TXSV={puestas:0,mat(m,k){if(k==="acero")k="metal";if(IM[k]&&!m.transparent)poner(m,k);return m;}};
  for(const k in IM)juego(k); // abrirlas al cargar, no al bajar al metro
  const orig=pzMateriales;
  pzMateriales=function(){orig.apply(this,arguments);for(const k in IM)if(/^PZ_/.test(k)&&MATB[k]&&!MATB[k].txsv){MATB[k].txsv=1;poner(MATB[k],k);}};
})();
