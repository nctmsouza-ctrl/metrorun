/* Metrorunners · js/core/puerta.js — lo que la tarjeta todavía no sabe dibujar espera afuera en vez de detener el juego. Antes, el primer cuadro en que aparecía una pared, una mano o un bulto
   nuevo quedaba pegado hasta que la tarjeta armara su programa (hasta 2,4 s en la carrera al metro). Ahora esa pieza se arma aparte y entra cuando está lista; lo demás se sigue dibujando.
   Lo que conviene tener listo de antes va igual por prepara() (preparar.js): esto atrapa lo que nadie previó. Script clásico: va después de preparar.js. */
"use strict";
// ya: por material, las combinaciones que ya se pueden dibujar · va: las que se están armando · geo: número de cada juego de atributos
const PUERTA={ya:new WeakMap(),va:new WeakMap(),geo:new WeakMap(),nom:new Map(),cola:[],n:0,pidio:0,sin:new WeakMap(),visto:[new WeakSet(),new WeakSet()],tope:0,gasto:0,falta:0,entra:null};
const puertaVacia=()=>!PUERTA.cola.length&&!PUERTA.n;
// el programa depende del material, de qué atributos trae la malla, de cómo se repite o se mueve y de la escena: la calle y el metro tienen otra cantidad de luces. som: el material de sombra es uno solo para casi todo, y Three le cambia lo demás en cada malla
function puertaFirma(g,m,o,som,S){
  let a=PUERTA.geo.get(g);
  if(a===undefined){const k=Object.keys(g.attributes).sort().join()+(g.attributes.color?.itemSize||0)+Object.keys(g.morphAttributes||{}).join();a=PUERTA.nom.get(k);if(a===undefined)PUERTA.nom.set(k,a=PUERTA.nom.size);PUERTA.geo.set(g,a);}
  let f=(o.isInstancedMesh?1:0)+(o.isSkinnedMesh?2:0)+(o.receiveShadow?4:0)+(o.instanceColor?8:0)+(o.isBatchedMesh?16:0);
  f+=(m.map?256:0)+(m.alphaTest>0?512:0)+(m.alphaMap?1024:0)+(som?m.side*64:m.normalMap?64:0)+(!som&&S===escenas?.metroScene?2048:0); // hay fotos que llegan cuando la malla ya se veía
  return a*4096+f;
}
// lo que compila() ya dejó listo no espera
function puertaAbre(o,S){if(S===scene||S===escenas?.metroScene)o.traverse(q=>{if(q.geometry&&q.material)for(const m of [].concat(q.material))puertaPone(PUERTA.ya,m,puertaFirma(q.geometry,m,q,false,S));});}
const puertaPone=(W,m,k)=>{const s=W.get(m);if(s)s.add(k);else W.set(m,new Set([k]));};
// true: esta malla todavía no se dibuja
function puertaCierra(S,g,m,o){
  const som=S===null;
  if(som?!m.isMeshDepthMaterial:S!==scene&&S!==escenas?.metroScene||renderer.getRenderTarget()!==rtS)return false; // mapas, retratos y fotos se dibujan una sola vez: esos no esperan
  if(g.userData.arma)return true; // cuerpoArma
  const k=puertaFirma(g,m,o,som,S);if(PUERTA.ya.get(m)?.has(k))return false;
  if(PREP.mundo!==2&&!started||PRUEBA){puertaPone(PUERTA.ya,m,k);return false;}
  if(!PUERTA.va.get(m)?.has(k)){puertaPone(PUERTA.va,m,k);let q=o;while(q&&q!==player)q=q.parent; // el jugador, primero: se veía su sombra sola
    const i=q?PUERTA.cola.findIndex(x=>!x.yo):-1,x={S:som?escenas?.renderScene||scene:S,som,m,k,yo:!!q,o:Object.create(o,{material:{value:som&&m!==o.customDepthMaterial?m.clone():m}})};PUERTA.cola.splice(i<0?PUERTA.cola.length:i,0,x);}
  const u=!som&&o.parent?.geometry?.userData;if(u?.espera)(u.falta||(u.falta=[])).push([m,k]); // la cara o el pelo de alguien: mientras, el cuerpo entero se ve con la de antes (trajeCara)
  return true;
}
const puertaFalta=u=>{if(u.falta){u.falta=u.falta.filter(([m,k])=>PUERTA.va.get(m)?.has(k));if(!u.falta.length)u.falta=null;}return !!u.falta;};
// la sombra se dibuja sin niebla ni reflejo del cielo
const puertaSin=S=>{let q=PUERTA.sin.get(S);if(!q)PUERTA.sin.set(S,q=Object.create(S,{fog:{value:null},environment:{value:null}}));return q;};
// una vez por cuadro (prepPaso): manda a armar lo que llegó. Pedirlo también cuesta, así que va de a pocos
function puertaPaso(ms){
  const t0=performance.now();
  while(PUERTA.cola.length&&(PUERTA.cola[0].yo||progFila()<progTope()||t0-PUERTA.pidio>CONFIG.mundo.programas.topeMs)){PUERTA.pidio=t0; // el resto, cuando la tarjeta termine los que tiene; si no avisa, sigue igual
    const {S,som}=PUERTA.cola[0],L=[];while(L.length<6&&PUERTA.cola[0]?.S===S&&PUERTA.cola[0].som===som)L.push(PUERTA.cola.shift());
    const grupo={traverse:f=>L.forEach(q=>f(q.o)),traverseVisible(){}},fin=()=>{PUERTA.n--;for(const q of L){puertaPone(PUERTA.ya,q.m,q.k);PUERTA.va.get(q.m)?.delete(q.k);}if(som)SOMBRAS.clave=LEJOS.clave="";}; // la sombra guardada se hizo sin ellas
    PUERTA.n++;Promise.race([conJugador(S,()=>compila(grupo,som?puertaSin(S):S)),espera_(15000)]).then(fin,e=>{console.warn("puerta: "+e.message);fin();});
    if(performance.now()-t0>ms)break;
  }
}
// La primera vez que se dibuja algo suben a la tarjeta su malla y sus imágenes: toda la calle de una vez eran 1,5 s. Mientras la tapa el menú o el negro de la espera, cada cuadro estrena
// piezas hasta gastar unos ms (tope) y el resto queda para el siguiente. falta: las que quedaron afuera en el último dibujo
function puertaDeAPocos(f,ms=CONFIG.mundo.estrenoMs){
  PUERTA.tope=ms;PUERTA.gasto=PUERTA.falta=0;
  try{f();}finally{PUERTA.tope=0;if(PUERTA.falta)SOMBRAS.clave=LEJOS.clave="";} // la sombra guardada se hizo sin ellas
}
// Si se entra antes de que el menú termine de preparar la calle (un PC lento, alguien que se une apurado), lo que se ve se arma detrás de un fundido negro. true: todavía tapado
function puertaEntrada(){
  let E=PUERTA.entra;if(E===false)return false;
  const tapa=v=>{$("sceneFade").classList.toggle("entra",v);}; // negro con el aviso (css/game.css); Ajustes y la conexión perdida quedan por encima
  if(introEspera()){if(E){PUERTA.entra=null;tapa(false);}return false;} // la espera de la intro ya es negra. Al amigo que se une ahí la cinemática le puede partir antes de tener la calle: vuelve a tapar
  if(!E&&PREP.mundo===2){PUERTA.entra=false;return false;}
  if(!enRed)st.invuln=Math.max(st.invuln||0,1); // nadie pega a quien todavía no ve. En red lo cuida el servidor (RED_BOT.tapado)
  if(!E){E=PUERTA.entra={de:performance.now(),ok:0};tapa(true);return true;}
  if(!PREP.post&&PREP.mundo!==2)E.de=performance.now(); // sin el postproceso no se dibuja nada: el tope corre desde que está
  // entera: nada de lo que mira la cámara espera en la puerta y el jugador ya está vestido. Sin eso se veía un rato la plaza sin árboles y sin él
  const entera=puertaVacia()&&!PUERTA.falta&&CUERPO.traje===CUERPO.trajeQ,va=performance.now()-E.de,[tope,mas]=CONFIG.mundo.entradaMs;
  E.ok=PREP.post&&entera?E.ok+1:0;
  if(E.ok<4&&va<(entera?tope:tope+mas))return true;
  PUERTA.entra=false;tapa(false);return false;
}
// humo, vapor y resplandores apagados del todo: no cambian ningún punto y se dibujaban igual (en PM-01, las 50 nubes del cigarro de Rubén en cada cuadro)
const puertaNada=m=>m.transparent&&m.opacity===0&&!m.depthWrite&&(m.isSpriteMaterial||m.isMeshBasicMaterial)&&(m.blending===THREE.NormalBlending||m.blending===THREE.AdditiveBlending);
if(!SIN_DIBUJO){const dibuja=renderer.renderBufferDirect;renderer.renderBufferDirect=function(c,S,g,m,o,gr){
  if(m.map)duermeVe(m);if(puertaCierra(S,g,m,o)||puertaNada(m))return;
  const V=PUERTA.visto[S===null?1:0];if(!PUERTA.tope||V.has(o)){dibuja.call(this,c,S,g,m,o,gr);return;}
  if(PUERTA.gasto>PUERTA.tope){PUERTA.falta++;return;}
  const t=performance.now();dibuja.call(this,c,S,g,m,o,gr);V.add(o);PUERTA.gasto+=performance.now()-t;};}
