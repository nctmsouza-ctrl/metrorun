/* Metrorunners · js/mundo/suelos-fotos.js — calzada, soleras, pastelones de vereda, pasto y tierra con fotos (Poly Haven, CC0; ver img/tex/suelos/CREDITOS.md).
   Cambia color y relieve; la humedad (rugosidad) y el desgaste por posición siguen siendo los de veredas-acabado.js, que llama a suelosFotos().
   Las arma tools/texturas/suelos.py. ?sinfotos=1 muestra el acabado anterior. Script clásico. */
"use strict";
const SUELO_M={calzada:7/3,pastelon:2,pasto:2,tierra:2}; // metros que cubre cada foto
function suelosFotos(){if(EDF_NO)return;
  const pone=(n,veces,f)=>edfImagen("../suelos/"+n,c=>edfImagen("../suelos/"+n+"-relieve",r=>{const [a,b]=[c,r].map((im,i)=>{const t=new THREE.Texture(im);if(!i)smoothT(t);else{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;}t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.copy(veces);t.needsUpdate=true;return t;});f(a,b);}));
  const V=(v)=>new THREE.Vector2(v,v),m=floor.material;
  // la imagen es gris medio y el color del material la oscurece. Sin nada de aspereza la foto se veía negra: el brillo mojado del acabado anterior venía de su relieve grueso.
  // 0.55 va multiplicado por la foto de aspereza (PBR_ASPH.roughnessMap, nivel.js): brilla a manchas. Pareja en 0.34, contra la luna o el atardecer era un solo manchón blanco de plástico
  pone("calzada",m.map.repeat.clone().multiplyScalar(7/SUELO_M.calzada),(c,r)=>{m.map=c;m.normalMap=r;m.normalScale.set(1.25,1.25);m.roughness=0.55;m.color.setRGB(0.185,0.2,0.215);m.defines.VR_M=SUELO_M.calzada.toFixed(5);m.needsUpdate=true;});
  pone("calzada",V(PZ_ESC.PZ_ASF/SUELO_M.calzada),(c,r)=>{const p=MATB.PZ_ASF;p.map=c;p.normalMap=r;p.normalScale.copy(m.normalScale);p.defines.VR_M=SUELO_M.calzada.toFixed(5);p.needsUpdate=true;});
  pone("pastelon",V(1),(c,r)=>{const p=MATB.VR_BAL;p.map=c;p.normalMap=r;p.normalScale.set(1,1);});
  // bandejones, franjas y patios: la escala entra también a VR_M, que es con lo que el desgaste sabe en qué metro está
  for(const [k,n,ns] of [["VR_PAS","pasto",1.3],["VR_TIE","tierra",1.2]])pone(n,V(PZ_ESC[k]/SUELO_M[n]),(c,r)=>{const p=MATB[k];p.map=c;p.normalMap=r;p.normalScale.set(ns,ns);p.defines.VR_M=SUELO_M[n].toFixed(5);p.needsUpdate=true;});
  // el pasto suelto de plazas y patios comparte una sola textura, más clara
  edfImagen("../suelos/pasto",im=>{const c=mkCanvas(im.width,im.height),x=c.getContext("2d");x.filter="brightness(1.35)";x.drawImage(im,0,0);TX_GRND.image=c;TX_GRND.repeat.set(2,2);TX_GRND.needsUpdate=true;});
  edfImagen("../suelos/pasto-relieve",im=>{PBR_GRND.image=im;PBR_GRND.repeat.set(2,2);PBR_GRND.needsUpdate=true;});
  edificioGrano(MATB.VR_SOL.map,"hormigon",1,0.7);
}
