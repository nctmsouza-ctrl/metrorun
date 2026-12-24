/* Metrorunners · js/core/tarjeta.js — manda a la tarjeta de video, de a poco y antes de que se vean, las texturas y los programas de lo que va llegando.
   Three los sube recién la primera vez que dibuja cada cosa: si llegan varios juntos (una criatura trae tres texturas de 2048), ese cuadro se traba.
   Cada textura entra en un cuadro distinto y los programas se arman en paralelo; nada cambia en la imagen. Script clásico: va después de render.js. */
"use strict";
const TARJ={tx:[],co:[],ms:3,n:0,reloj:0}; // texturas por subir, cosas por compilar y ms por cuadro para esas dos colas
// promesa que se cumple cuando la textura ya está en la tarjeta
function tarjetaTextura(t){return SIN_DIBUJO?Promise.resolve(t):new Promise(ok=>{TARJ.tx.push([t,ok]);tarjetaReloj();});}
// con el juego detenido (pestaña escondida, pruebas) no hay cuadros: la cola sigue igual, con un reloj
function tarjetaReloj(){if(TARJ.reloj)return;const n=TARJ.n;TARJ.reloj=setTimeout(()=>{TARJ.reloj=0;if(TARJ.n===n)tarjetaPaso();if(TARJ.tx.length)tarjetaReloj();},200);}
// deja en la cola un objeto por cada material de la escena S (lo que ya se dibujó no cuesta: Three lo reconoce)
function tarjetaCalienta(S){if(SIN_DIBUJO)return;const v=new Set();
  S.traverse(o=>{if(!o.material||!(o.isMesh||o.isPoints||o.isSprite||o.isLine))return;const k=[].concat(o.material).map(m=>m.uuid).join()+o.receiveShadow+!!o.isInstancedMesh+!!o.isSkinnedMesh;if(!v.has(k)){v.add(k);TARJ.co.push([S,o]);}});}
function tarjetaPaso(){
  const t0=performance.now();TARJ.n++;
  while(TARJ.tx.length&&performance.now()-t0<TARJ.ms){const [t,ok]=TARJ.tx.shift();try{renderer.initTexture(t);}catch(e){console.warn("textura: "+e.message);}ok(t);}
  while(TARJ.co.length&&performance.now()-t0<TARJ.ms){const [S,o]=TARJ.co.shift();let r=o;while(r.parent)r=r.parent;if(r===S)compilarEn(S,o);}
}
