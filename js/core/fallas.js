/* Metrorunners · js/core/fallas.js — lo que se cae jugando: se anota y el juego sigue.
   cuida(nombre,f,...datos) corre una parte del cuadro; si se cae, las demás siguen: antes, una misión con un error dejaba la pantalla congelada para siempre.
   Cada falla distinta se avisa al servidor (POST /fallas, sim/registro.js), que la deja en fallas.log. Abierto como archivo no hay a quién avisar.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const FALLAS={veces:new Map(),tope:40};
function fallaAvisa(que,donde=""){
  que=String(que).slice(0,400);const n=(FALLAS.veces.get(que)||0)+1;
  if(n===1&&FALLAS.veces.size>=FALLAS.tope)return 0; // 0: ni se avisa ni se repite en la consola
  FALLAS.veces.set(que,n);if(n!==1&&n!==100||!/^http/.test(location.protocol))return n;
  const lee=f=>{try{return f();}catch(e){return "";}}; // puede fallar antes de que exista el juego
  const lugar=lee(()=>[started?"jugando":"menú",enRed?"en red":"solo",escenas.current,[st.x,st.y,st.z].map(Math.round).join(),location.search].join(" ")),tarjeta=lee(()=>{const g=renderer.getContext(),x=g.getExtension("WEBGL_debug_renderer_info");return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):"";});
  fetch("/fallas",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({que:(n>1?"("+n+" veces) ":"")+que,donde:String(donde).slice(0,900),lugar:lugar.slice(0,300),tarjeta:String(tarjeta).slice(0,200)}),keepalive:true}).catch(()=>{});
  return n;
}
const _fallaPila=e=>e&&e.stack?String(e.stack).split("\n").slice(0,6).map(s=>s.trim().replace(location.origin,"")).join(" < "):"";
// una malla con puntos inválidos: Three avisa sin decir cuál. Se anota de quién cuelga, cuántos puntos tiene malos y quién la pidió
function _fallaForma(g){
  if(!g)return "";
  try{
    const a=g.attributes.position,v=a?a.array||a.data.array:[],de=[];let n=0,i0=-1;for(let i=0;i<v.length;i++)if(v[i]!==v[i]){n++;if(i0<0)i0=i;}
    for(const R of [scene,escenas.metroScene])if(R)R.traverse(o=>{if(o.geometry===g&&de.length<2){const c=[];for(let q=o;q&&c.length<5;q=q.parent)c.push(q.name||q.type);de.push(c.join("/")+" "+(o.material&&(o.material.name||o.material.type)||""));}});
    return `forma ${g.name||g.type} · malos ${n} de ${v.length} desde ${i0} · ${Object.keys(g.attributes).join()} · en ${de.join(" y ")||"ninguna escena"} · `+String(new Error().stack).split("\n").slice(3,10).map(s=>s.trim().replace(location.origin,"")).join(" < ");
  }catch(e){return "forma sin leer: "+e.message;}
}
function cuida(nombre,f,...d){
  try{return f(...d);}
  catch(e){const n=fallaAvisa(nombre+": "+(e&&e.message||e),_fallaPila(e));if(n===1)FALLAS.dice(nombre+": "+(e&&e.stack||e));}
}
FALLAS.dice=console.error.bind(console); // el de siempre: lo que ya se avisó no se avisa dos veces
if(window.CV_SIN_DIBUJO!==true){ // en el servidor las anota sim/registro.js
  console.error=(...a)=>{FALLAS.dice(...a);fallaAvisa(a.map(x=>x&&x.message||String(x)).join(" "),_fallaPila(a.find(x=>x instanceof Error))||_fallaForma(a.find(x=>x&&x.isBufferGeometry)));};
  addEventListener("error",e=>{if(e.message)fallaAvisa(e.message,(e.filename||"").replace(location.origin,"")+":"+e.lineno+" < "+_fallaPila(e.error));else if(e.target&&e.target.src)fallaAvisa("no cargó "+String(e.target.src).replace(location.origin,"").slice(0,200));},true);
  addEventListener("unhandledrejection",e=>fallaAvisa("promesa: "+(e.reason&&e.reason.message||e.reason),_fallaPila(e.reason)));
}
