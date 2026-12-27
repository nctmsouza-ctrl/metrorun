/* Metrorunners · js/core/sombras.js — la sombra de la ciudad quieta se guarda y se reusa; en cada cuadro solo se dibuja la de lo que se mueve.
   Se rehace cuando el sol avanza un paso (1°) o la zona con sombra se corre (6 m). La imagen es la misma que dibujando todo siempre.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CAPA_SOMBRA=5;
const SOMBRAS={activa:true,fijas:[],nb:-1,na:-1,clave:"",mapa:null};
// fijas: los lotes de la ciudad, que nunca se mueven; los de la torre de Pajaritos (@tv) no, porque se apagan por piso
function sombrasFijas(){
  if(SOMBRAS.nb===BATM.length&&SOMBRAS.na===ALODM.length)return;
  for(const m of SOMBRAS.fijas)m.castShadow=true;
  SOMBRAS.nb=BATM.length;SOMBRAS.na=ALODM.length;SOMBRAS.clave="";
  for(const m of SOMBRAS.fijas)m.cvFija=false;SOMBRAS.fijas=[...BATM,...ALODM].filter(m=>m.castShadow&&!/^@tv/.test(m.userData.ch||""));for(const m of SOMBRAS.fijas)m.cvFija=true; // el dibujo de cada cuadro no las recorre
}
// la de lejos: cubre CONFIG.mundo.sombraLejos.lado m a cada lado; se rehace al andar o cuando avanza el sol, nunca en el mismo cuadro que la fina
const LEJOS={clave:"",mapa:null};
function sombraLejosCalidad(q){const s=sunF.shadow;sunF.castShadow=!!q.sombras;LEJOS.clave="";if(s.mapSize.x!==q.sombraLejos){s.mapSize.set(q.sombraLejos,q.sombraLejos);s.map?.depthTexture?.dispose();s.map?.dispose();s.map=null;}}
function sombraLejosToca(){const c=CONFIG.mundo.sombraLejos.cada,x=Math.round(sunTarget.position.x/c)*c,z=Math.round(sunTarget.position.z/c)*c;
  return [x,z,LUZ_DIR.x.toFixed(2),LUZ_DIR.y.toFixed(2),LUZ_DIR.z.toFixed(2),SOMBRAS.nb,SOMBRAS.na].join();}
// criaturas y gente que no alcanzan a tocar el cuadro de la sombra: sus cuerpos no se recortan solos (sus huesos los mueven) y cada uno se dibujaba entero, a 300 m, para no dejar ninguna sombra.
// Se esconden solo mientras se dibuja la sombra. Devuelve los que escondió
function sombraNoLlega(e){
  const m=sunL.position,t=sunTarget.position;let fx=t.x-m.x,fy=t.y-m.y,fz=t.z-m.z;const l=Math.hypot(fx,fy,fz)||1,r=4+3*(e.h||2);if(r>20)return false; // los jefes grandes, siempre
  fx/=l;fy/=l;fz/=l;const x=e.x-t.x,y=e.y+(e.air||0)-t.y,z=e.z-t.z,k=x*fx+y*fy+z*fz; // lo que se aparta de la línea del sol: el cuadro mide "right" a cada lado y su esquina queda a 1,42 veces eso
  return Math.hypot(x-k*fx,y-k*fy,z-k*fz)>sunL.shadow.camera.right*1.4143+r;
}
function sombraFuera(){
  const L=[];
  for(const e of enemies){if(!e.g)continue;
    if(sombraNoLlega(e))for(const g of [e.g,e.zm?.K?.player])if(g&&g.visible){g.visible=false;L.push(g);}} // el cuerpo de la gente va aparte (humanos-vista.js)
  return L;
}
if(!SIN_DIBUJO){
  const dibuja=renderer.shadowMap.render,pon=si=>{for(const m of SOMBRAS.fijas)m.castShadow=si;};
  renderer.shadowMap.render=function(luces,esc,cam){const yo=this,a=arguments;return esc===scene?eslCon("entera",()=>sombra.apply(yo,a)):sombra.apply(yo,a);};
  function sombra(luces,esc,cam){
    if(esc!==scene||!this.enabled||!luces.length)return dibuja.call(this,luces,esc,cam);
    luces=luces.filter(l=>l!==sunF);sombrasFijas();let rehizo=false;
    const lejos=()=>{const k=sombraLejosToca();if(!sunF.castShadow||k===LEJOS.clave||rehizo&&sunF.shadow.map)return;LEJOS.clave=k;const [x,z]=k.split(",").map(Number),mueve=[],L=CONFIG.mundo.sombraLejos.lado,F=new Set(SOMBRAS.fijas);
      sunF.target.position.set(x,0,z);sunF.target.updateMatrixWorld();sunF.position.copy(LUZ_DIR).normalize().multiplyScalar(700).add(sunF.target.position);sunF.updateMatrixWorld();
      esc.traverse(o=>{if(o.castShadow&&!o.isLight&&!F.has(o)&&!/^templo/.test(o.name)){mueve.push(o);o.castShadow=false;}});pon(true);
      try{dibuja.call(this,[sunF],esc,cam);}finally{for(const o of mueve)o.castShadow=true;pon(false);}};
    if(!SOMBRAS.activa||luces.length!==1||luces[0]!==sunL){lejos();pon(true);dibuja.call(this,luces,esc,cam);return;}
    const s=sunL.shadow,p=sunL.position,q=sunTarget.position,lado=s.mapSize.x,clave=[p.x,p.y,p.z,q.x,q.z,lado].join();
    if(SOMBRAS.mapa&&SOMBRAS.mapa.width!==lado){SOMBRAS.mapa.depthTexture?.dispose();SOMBRAS.mapa.dispose();SOMBRAS.mapa=null;}
    if(clave!==SOMBRAS.clave||!SOMBRAS.mapa){
      const mueve=[],real=s.map;pon(false);
      esc.traverse(o=>{if(o.castShadow&&!o.isLight){mueve.push(o);o.castShadow=false;}});
      pon(true);s.map=SOMBRAS.mapa; // Three dibuja en s.map (y lo crea si falta): aquí recibe solo lo quieto
      try{dibuja.call(this,luces,esc,cam);SOMBRAS.mapa=s.map;SOMBRAS.clave=clave;rehizo=true;}
      finally{s.map=real;for(const o of mueve)o.castShadow=true;}
    }
    lejos();pon(false);
    // en vez de partir de un mapa vacío, parte de una copia del guardado
    const limpia=renderer.clear;
    renderer.clear=()=>{const gl=renderer.getContext(),de=k=>renderer.properties.get(k).__webglFramebuffer;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,de(SOMBRAS.mapa));
      gl.blitFramebuffer(0,0,lado,lado,0,0,lado,lado,gl.DEPTH_BUFFER_BIT,gl.NEAREST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,de(s.map));};
    let fuera=[];
    try{fuera=sombraFuera();eslCon("sombra",()=>dibuja.call(this,luces,esc,cam));}finally{renderer.clear=limpia;for(const g of fuera)g.visible=true;}
  };
  // lo que está en CAPA_SOMBRA (tu cuerpo entero en primera persona) hace sombra aunque la cámara no lo dibuje
  const todas=renderer.shadowMap.render;
  renderer.shadowMap.render=function(luces,esc,cam){const m=cam.layers.mask;cam.layers.enable(CAPA_SOMBRA);try{return todas.call(this,luces,esc,cam);}finally{cam.layers.mask=m;}};
}
