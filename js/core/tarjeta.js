/* Metrorunners · js/core/tarjeta.js — sube a la tarjeta de video, de a una por cuadro, las texturas de los modelos que van llegando.
   Three las sube al dibujar cada cosa por primera vez: una criatura trae tres de 2048, y abrir y subir cada una tomaba de 50 a 100 ms del cuadro en que aparecía.
   Aquí la imagen se abre en otro hilo (createImageBitmap) y el cuadro solo la copia. La imagen es la misma. Script clásico: va después de render.js. */
"use strict";
const TARJ={tx:[],pend:0,n:0,reloj:0}; // texturas por subir · pend: cuántas se están abriendo o subiendo
// promesa que se cumple cuando la textura ya está en la tarjeta
function tarjetaTextura(t){return SIN_DIBUJO?Promise.resolve(t):new Promise(ok=>{TARJ.tx.push([t,ok]);tarjetaReloj();});}
// textura t desde los bytes de una imagen (blob). Al terminar guarda la imagen cerrada, que ocupa poco: la abierta de 2048 pesa 16 MB
async function tarjetaFoto(t,blob){TARJ.pend++;try{
  const im=new Image();im.src=URL.createObjectURL(blob);await new Promise((ok,mal)=>{im.onload=ok;im.onerror=()=>mal(new Error("imagen ilegible"));});
  const b=await createImageBitmap(blob,{premultiplyAlpha:"none",colorSpaceConversion:"none"});
  t.image=b;t.needsUpdate=true;await tarjetaTextura(t);t.image=im;b.close();return t;
}finally{TARJ.pend--;}}
// con el juego detenido (pestaña escondida, pruebas) no hay cuadros: la cola sigue igual, con un reloj
function tarjetaReloj(){if(TARJ.reloj)return;const n=TARJ.n;TARJ.reloj=setTimeout(()=>{TARJ.reloj=0;if(TARJ.n===n)tarjetaPaso();if(TARJ.tx.length)tarjetaReloj();},200);}
function tarjetaPaso(){
  const t0=performance.now(),ms=started?3:12;TARJ.n++; // siempre entra al menos una; en el menú, más por cuadro
  while(TARJ.tx.length&&performance.now()-t0<ms){const [t,ok]=TARJ.tx.shift();try{renderer.initTexture(t);}catch(e){console.warn("textura: "+e.message);}ok(t);}
}
