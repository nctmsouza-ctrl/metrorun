/* Metrorunners · js/core/sombras.js — la sombra de la ciudad quieta se guarda y se reusa; en cada cuadro solo se dibuja la de lo que se mueve.
   Se rehace cuando el sol avanza un paso (1°) o la zona con sombra se corre (6 m). La imagen es la misma que dibujando todo siempre.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const SOMBRAS={activa:true,fijas:[],nb:-1,na:-1,clave:"",mapa:null};
// fijas: los lotes de la ciudad, que nunca se mueven; los de la torre de Pajaritos (@tv) no, porque se apagan por piso
function sombrasFijas(){
  if(SOMBRAS.nb===BATM.length&&SOMBRAS.na===ALODM.length)return;
  for(const m of SOMBRAS.fijas)m.castShadow=true;
  SOMBRAS.nb=BATM.length;SOMBRAS.na=ALODM.length;SOMBRAS.clave="";
  SOMBRAS.fijas=[...BATM,...ALODM].filter(m=>m.castShadow&&!/^@tv/.test(m.userData.ch||""));
}
if(!SIN_DIBUJO){
  const dibuja=renderer.shadowMap.render,pon=si=>{for(const m of SOMBRAS.fijas)m.castShadow=si;};
  renderer.shadowMap.render=function(luces,esc,cam){
    if(esc!==scene||!this.enabled||!luces.length)return dibuja.call(this,luces,esc,cam);
    sombrasFijas();
    if(!SOMBRAS.activa||luces.length!==1||luces[0]!==sunL){pon(true);dibuja.call(this,luces,esc,cam);return;}
    const s=sunL.shadow,p=sunL.position,q=sunTarget.position,lado=s.mapSize.x,clave=[p.x,p.y,p.z,q.x,q.z,lado].join();
    if(SOMBRAS.mapa&&SOMBRAS.mapa.width!==lado){SOMBRAS.mapa.depthTexture?.dispose();SOMBRAS.mapa.dispose();SOMBRAS.mapa=null;}
    if(clave!==SOMBRAS.clave||!SOMBRAS.mapa){
      const mueve=[],real=s.map;pon(false);
      esc.traverse(o=>{if(o.castShadow&&!o.isLight){mueve.push(o);o.castShadow=false;}});
      pon(true);s.map=SOMBRAS.mapa; // Three dibuja en s.map (y lo crea si falta): aquí recibe solo lo quieto
      try{dibuja.call(this,luces,esc,cam);SOMBRAS.mapa=s.map;SOMBRAS.clave=clave;}
      finally{s.map=real;for(const o of mueve)o.castShadow=true;}
    }
    pon(false);
    // en vez de partir de un mapa vacío, parte de una copia del guardado
    const limpia=renderer.clear;
    renderer.clear=()=>{const gl=renderer.getContext(),de=k=>renderer.properties.get(k).__webglFramebuffer;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,de(SOMBRAS.mapa));
      gl.blitFramebuffer(0,0,lado,lado,0,0,lado,lado,gl.DEPTH_BUFFER_BIT,gl.NEAREST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,de(s.map));};
    try{dibuja.call(this,luces,esc,cam);}finally{renderer.clear=limpia;}
  };
}
