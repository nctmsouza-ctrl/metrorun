/* Metrorunners · js/core/preparar.js — deja listo lo que va a aparecer sin detener el cuadro. Lo que trababa el juego al empezar y en la huida era hacer todo esto de golpe:
     abrir la malla       en otro hilo (glbAdelanta): modelos-lector.js lee después lo ya abierto
     abrir las imágenes   en otro hilo (fotoAbre), y a la tarjeta de a una por cuadro (texturaSube)
     armar los programas  en paralelo y solo los de lo que llega (prepara), no los de toda la ciudad
   Lo que se prepara no se dibuja hasta que esté: quien llama espera la promesa. Script clásico: va después de render.js. */
"use strict";
const PREP={tx:[],n:0,reloj:0,W:null,pide:{},id:0,mundo:0,post:false,turno:[],enTurno:false}; // tx: texturas por subir · W: los hilos · mundo: 0 sin empezar, 1 preparando, 2 listo · post: ya están los programas del postproceso
let paused=false,started=false; // en pausa · ya se entró a jugar. Van aquí, y no con el menú: hay mallas que terminan de cargar antes que el resto de los archivos, y preguntan por esto
const espera_=ms=>new Promise(f=>setTimeout(f,ms));

/* ---- trabajo pesado por pedazos ---- */
// Se cumple cuando le toca seguir a quien la espera. Hay un solo turno para todos: con setTimeout de 0, los pasos de tres personas a la vez caían en el mismo cuadro y sumaban más de 1 s.
// En cada cuadro caben los pedazos que quepan en CONFIG.mundo.turnoMs; en negro o con la pestaña escondida, más
const turno_=()=>new Promise(f=>{PREP.turno.push(f);if(PREP.turno.length===1&&!PREP.enTurno)turnoSigue();});
async function turnoSigue(){
  PREP.enTurno=true;const T=CONFIG.mundo.turnoMs;
  while(PREP.turno.length){
    await new Promise(f=>{let r=0;const c=setTimeout(()=>{cancelAnimationFrame(r);f();},document.hidden||SIN_DIBUJO?0:100);r=requestAnimationFrame(()=>{clearTimeout(c);f();});});
    const t=performance.now(),ms=document.hidden||SIN_DIBUJO?200:!started||introEspera()||PUERTA.entra?T[1]:T[0];
    do{PREP.turno.shift()();await null;}while(PREP.turno.length&&performance.now()-t<ms); // el que recibió el turno corre aquí, antes de seguir
  }
  PREP.enTurno=false;
}

/* ---- mallas ---- */
const GLB_LISTO={}; // por nombre: el modelo ya abierto, hasta que glbGeometry lo tome
function prepHilos(){
  if(PREP.W)return PREP.W;PREP.W=[];
  if(SIN_DIBUJO||typeof Worker==="undefined")return PREP.W;
  try{ // el mismo lector del juego, copiado al hilo: un solo código para los dos
    const cvm="{"+Object.entries(CVM).map(([k,v])=>typeof v==="function"?v.toString():k+":"+JSON.stringify(v)).join(",")+"}";
    const u=URL.createObjectURL(new Blob([`"use strict";const CVM=${cvm},cvmCtx=${cvmCtx};${cvmLector}\n${cvmTriangulos}\n${cvmAbre}\n${cvmBytes}
const chica=${fotoChicaHilo},copia=${fotoCopiaHilo};
onmessage=e=>{const [id,t,lado,alto]=e.data;if(alto){copia(t,lado,alto).then(b=>postMessage([id,b],[b]),()=>postMessage([id,null]));return;}if(lado){chica(t,lado).then(b=>postMessage([id,b]),()=>postMessage([id,null]));return;}try{const M=cvmAbre(cvmBytes(t)),L=[M.pos,M.nor,M.uv,M.col,M.si,M.sw,M.ix,...M.lods.map(l=>l.ix),...M.img.map(i=>i.bytes)].filter(Boolean).map(a=>a.buffer);postMessage([id,M],[...new Set(L)]);}catch(q){postMessage([id,null]);}};`],{type:"text/javascript"}));
    for(let i=0;i<2;i++){const w=new Worker(u);w.onmessage=e=>{const f=PREP.pide[e.data[0]];delete PREP.pide[e.data[0]];if(f)f(e.data[1]);};
      w.onerror=()=>{for(const k in PREP.pide){PREP.pide[k](null);delete PREP.pide[k];}PREP.W=[];};PREP.W.push(w);}
  }catch(e){PREP.W=[];}
  return PREP.W;
}
// en el hilo: los colores de una imagen achicada a lado × lado. Leerlos de vuelta espera a la tarjeta; en el juego eran 0,4 s detenidos al entrar
const fotoChicaHilo=async(url,lado)=>{const b=await createImageBitmap(await(await fetch(url)).blob(),{resizeWidth:lado,resizeHeight:lado,resizeQuality:"high"}),x=new OffscreenCanvas(lado,lado).getContext("2d",{willReadFrequently:true});x.drawImage(b,0,0);b.close();return new Uint8Array(x.getImageData(0,0,lado,lado).data);};
// en el hilo: la misma imagen en otro tamaño, lista para la tarjeta (duerme.js). Achicarla en el hilo del juego se notaba en los cuadros
const fotoCopiaHilo=async(url,ancho,alto)=>createImageBitmap(await(await fetch(url)).blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none",resizeWidth:ancho,resizeHeight:alto,resizeQuality:"high"});
function fotoCopia(url,ancho,alto){const W=prepHilos();if(!W.length)return Promise.resolve(null);return new Promise(f=>{const id=++PREP.id;PREP.pide[id]=f;W[id%W.length].postMessage([id,url,ancho,alto]);});}
// null: no se pudo
function fotoChica(url,lado){const W=prepHilos();if(!W.length||typeof OffscreenCanvas==="undefined")return Promise.resolve(null);return new Promise(f=>{const id=++PREP.id;PREP.pide[id]=f;W[id%W.length].postMessage([id,new URL(url,location.href).href,lado]);});}
// abre el modelo n fuera del juego. Si no se puede, no pasa nada: glbGeometry lo abre como siempre
function glbAdelanta(n){
  const W=prepHilos();if(!W.length||GLB_LISTO[n]||!hasModel(n)||/^c_/.test(n))return Promise.resolve(); // c_: es una imagen, no una malla
  return new Promise(f=>{const id=++PREP.id;PREP.pide[id]=f;W[id%W.length].postMessage([id,window.MODELOS_GLB[n]]);}).then(M=>{if(M&&!MUEBLES[n])GLB_LISTO[n]=M;}); // el mueble que se necesitó antes ya se abrió acá
}

/* ---- imágenes ---- */
// textura t desde los bytes de una imagen. La promesa se cumple cuando ya está abierta; al subirla queda guardada la imagen cerrada, que ocupa poco (abierta, una de 2048 son 16 MB)
async function fotoAbre(t,bytes,mime){
  const blob=new Blob([bytes],{type:mime}),im=new Image();im.src=URL.createObjectURL(blob);
  if(typeof createImageBitmap==="undefined"){await im.decode();t.image=im;t.needsUpdate=true;return;}
  const [b]=await Promise.all([createImageBitmap(blob,{premultiplyAlpha:"none",colorSpaceConversion:"none"}),new Promise((ok,mal)=>{im.onload=ok;im.onerror=()=>mal(new Error("imagen ilegible"));})]);
  t.image=b;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;t.image=im;b.close();};texturaSube(t);
}
// ya: pasa delante de las que esperan. Al entrar hay quinientas del mundo en la fila, a una por cuadro, y el cuerpo del jugador llegaba último
function texturaSube(t,ya=false){return SIN_DIBUJO?Promise.resolve():new Promise(ok=>{const q=[t,ok,ya],i=ya?PREP.tx.findIndex(x=>!x[2]):-1;if(i<0)PREP.tx.push(q);else PREP.tx.splice(i,0,q);prepReloj();});}
// con la pestaña escondida no hay cuadros: la cola sigue con un reloj
function prepReloj(){if(PREP.reloj)return;const n=PREP.n;PREP.reloj=setTimeout(()=>{PREP.reloj=0;if(PREP.n===n)prepPaso();if(PREP.tx.length)prepReloj();},200);}
// t.cvPone: otra imagen, quizás de otro tamaño, para una textura que ya está en la tarjeta (duerme.js). Se cambia aquí y no antes: entremedio se sigue dibujando la que había
function texturaPone(t){const b=t.cvPone,im=t.image;t.cvPone=null;t.dispose();t.image=b;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;t.source.data=im;b.close();};} // con t.image Three botaría la recién subida, porque cambia el tamaño
// una vez por cuadro (bucle.js). Siempre entra al menos una; mientras nada se mueve en pantalla, más
const introEspera=()=>started&&INT.p.fase===INT_F.espera; // en negro, antes de la cinemática
function prepPaso(){
  const t0=performance.now(),ms=!started||introEspera()?12:2;PREP.n++;
  while(PREP.tx.length){const [t,ok]=PREP.tx.shift();try{if(t.cvPone)texturaPone(t);renderer.initTexture(t);}catch(e){console.warn("textura: "+e.message);}ok();if(performance.now()-t0>ms)break;}
  duermePaso();puertaPaso(ms);programasQuedan();
}

/* ---- programas ---- */
// Three bota un programa cuando se va el último material que lo usa, y el siguiente ataque igual lo armaba otra vez a media pelea. Los de los materiales de fábrica son pocos: quedan.
// Los ShaderMaterial no entran (cada uno trae número propio y se acumularían): de esos se guarda uno escondido (avpCalienta, ariCalienta)
function programasQuedan(){const L=renderer.info.programs;if(!L||L.length===PREP.pr)return;PREP.pr=L.length;for(const p of L)if(!p.queda&&p.type!=="ShaderMaterial"){p.queda=true;p.usedTimes++;}}
// el programa depende de cuántas luces hay: el jugador, sus luces y el perro van adentro mientras se cuenta
function conJugador(S,f){
  const L=[player,pluces,dog].filter(o=>o.parent!==S),antes=L.map(o=>o.parent),rt=renderer.getRenderTarget();
  for(const o of L)S.add(o);renderer.setRenderTarget(rtS);
  try{return f();}finally{renderer.setRenderTarget(rt);L.forEach((o,i)=>antes[i]?antes[i].add(o):S.remove(o));}
}
const PREP_MAPAS=["map","normalMap","roughnessMap","metalnessMap","emissiveMap","alphaMap"];
// arma los programas de o y se cumple cuando están todos. compileAsync de Three espera solo el último de cada material, y uno que sirve para mallas sueltas y repetidas tiene dos: el otro trababa el primer cuadro
// aparte: los pesados (caras nuevas) se esperan solos; así nadie más queda esperándolos
function compila(o,S=null,aparte=false){
  const de=aparte&&new Set(renderer.info.programs);renderer.compile(o,camera,S);if(aparte)for(const p of renderer.info.programs)if(!de.has(p))p.aparte=true;
  let L=renderer.info.programs.filter(p=>!p.visto&&(aparte||!p.aparte));
  return new Promise(ok=>{const f=()=>{const t=performance.now();
    L=L.filter(p=>{if(!p.program)return false;if(performance.now()-t>6||!p.isReady())return true;p.getUniforms();p.getAttributes();p.visto=true;return false;}); // preguntar por sus datos también detiene: aquí, de a pocos
    if(L.length)setTimeout(f,10);else{puertaAbre(o,S||o);ok();}};f();});
}
// cuántos programas está armando la tarjeta. Con sesenta pedidos en tres segundos no atendía nada más, y la primera imagen que se le mandaba detenía la página hasta 3,7 s (entrada a la calle, 2026-12-28)
// Los aparte (caras nuevas, hasta 40 s la primera vez) llevan su propia cuenta: con una sola, tres caras dejaban invisible todo lo que esperaba en la puerta
const progFila=(aparte=false)=>renderer.info.programs.filter(p=>p.program&&!p.visto&&!!p.aparte===aparte&&!p.isReady()).length;
// en el negro de antes de la cinemática los tirones no se ven, y con pocos a la vez partía sin suelo
const progTope=()=>{const Q=CONFIG.mundo.programas;return introEspera()?Q.negro:PUERTA.entra?Q.entrada:started?Q.enFila:Q.menu;};
// lo que espera en la puerta ya se está mirando: pasa delante. topeMs: si la tarjeta no avisa, sigue igual
async function progCupo(aparte){const t=performance.now();while((progFila(aparte)>=progTope()||PUERTA.cola.length)&&performance.now()-t<CONFIG.mundo.programas.topeMs)await espera_(12);}
// los de o (una malla o una escena entera) para dibujarlo en S, unos pocos por cuadro y sin dejar más de enFila esperando, contando los de todos (progTope). en(f): corre f con las luces y la cámara con que se va a dibujar
async function compilaTramos(o,en,S=o,aparte=false,tope=Infinity){ // tope: ms que espera a que estén, desde que ya los pidió todos
  const L=[],v=new Map(),nada={traverse(){},traverseVisible(){}},luces=o===S?nada.traverseVisible:f=>o.traverseVisible(f);
  en(()=>o.traverse(q=>{if(!q.geometry)return;for(const m of [].concat(q.material||[])){const k=puertaFirma(q.geometry,m,q,false,S),s=v.get(m)||v.set(m,new Set()).get(m);if(s.has(k))continue;s.add(k);L.push(Object.create(q,{material:{value:m}}));}})); // con en: el jugador va adentro. Sin él llegaba invisible a PM-01
  while(L.length){
    await progCupo(aparte);const t=performance.now(),de=aparte&&new Set(renderer.info.programs);
    do{const q=L.splice(0,3);en(()=>renderer.compile({traverse:f=>q.forEach(f),traverseVisible:luces},camera,S));}while(L.length&&performance.now()-t<CONFIG.mundo.estrenoMs&&progFila(aparte)<progTope());
    if(aparte)for(const p of renderer.info.programs)if(!de.has(p))p.aparte=true;
    if(L.length)await espera_(12);
  }
  const fin=en(()=>compila(nada,S,aparte)).then(()=>true);if(!await(tope<1e9?Promise.race([fin,espera_(tope)]):fin))return; // no alcanzaron: los que falten los cuida la puerta
  if(S===scene||S===escenas?.metroScene)for(const [m,s] of v)for(const k of s)puertaPone(PUERTA.ya,m,k); // solo lo pedido aquí: lo que llegó a la escena mientras tanto tiene su propia espera
}
// los programas de o para dibujarlo en S
const programas=(o,S=scene,tope=15000,aparte=false)=>SIN_DIBUJO?Promise.resolve():compilaTramos(o,f=>conJugador(S,f),S,aparte,tope);
// malla suelta con esa geometría, solo para prepararla: el programa de una malla con huesos es otro
function prepMalla(g,m){const o=new THREE.SkinnedMesh(g,m);o.receiveShadow=true;o.bind(new THREE.Skeleton((g.userData.huesos||[0]).map(()=>new THREE.Bone())),new THREE.Matrix4());return o;}
// deja en la tarjeta las imágenes y los programas de o (grupo o malla, con o sin escena) para dibujarlo en S. Se cumple cuando ya no trabaría nada
async function prepara(o,S=scene,ya=false,tope=undefined,aparte=false){
  if(SIN_DIBUJO)return;
  const T=new Set();o.traverse(m=>{for(const q of [].concat(m.material||[]))for(const k of PREP_MAPAS)if(q[k]?.image)T.add(q[k]);});
  await Promise.all([...T].map(t=>texturaSube(t,ya)));
  await programas(o,S,tope,aparte);
}
// los del postproceso: sin esto los armaba el primer cuadro del menú
function postProgramas(){
  const P=[],rt=renderer.getRenderTarget(),antes=qMesh.material,arma=(R,L)=>{renderer.setRenderTarget(R);for(const m of L){qMesh.material=m;P.push(compila(qScene));}};
  arma(rtA1,[matAO,matAire,matAOBlur,matBright,matBlur,matFinal,matDOF,matBarre]);arma(null,[matFXAA]);qMesh.material=antes;renderer.setRenderTarget(rt);
  return P;
}
// al abrir el juego: los programas de toda la calle, en paralelo y con el menú respondiendo. Antes se armaban uno tras otro en el primer cuadro. true: ya se puede dibujar
function mundoListo(){
  if(SIN_DIBUJO||PREP.mundo)return PREP.mundo!==1;
  if(vistaPrevia.viva&&!$("vista").classList.contains("lista"))return false; // primero el andén del menú: detrás de cien programas en fila, esperaba quince segundos
  if(!AVPS?.cal){const g=new THREE.Group();avpCalienta(g);scene.add(g);}
  if(PRUEBA){PREP.mundo=2;return true;} // la escena de prueba es chica
  PREP.mundo=1;
  const P=conJugador(scene,postProgramas),T=new Set();scene.traverse(o=>{for(const m of [].concat(o.material||[]))for(const k of PREP_MAPAS)if(m[k]?.image)T.add(m[k]);});
  Promise.all(P).then(()=>{PREP.post=true;});
  Promise.race([Promise.all([...P,...[...T].map(t=>texturaSube(t))]).then(()=>compilaTramos(scene,f=>conJugador(scene,f))),espera_(30000)]).catch(e=>console.warn("mundo: "+e.message)).then(()=>{PREP.mundo=2;if($("continueBtn").hidden)introPrecarga();else oficiosPrecarga();}); // sin partida guardada, lo que viene es la intro; con ella, la base
  return false;
}
