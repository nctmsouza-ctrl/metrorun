/* Metrorunners · js/juego/trajes-progreso.js — un traje por vocación, y cada uno sube de nivel aparte. El traje puesto (prog.voc) da las habilidades y el arma baja (CONFIG.trajes.arma);
   del personaje son su nivel, su vida y las armas de medio y alto calibre, que salen de su primera vocación (prog.base; null: la que tiene, nunca se ha cambiado).
   prog.trajes = {vocación:{lvl, xp, traje, tonos, bala, tenia, sin}}: traje y tonos del que está puesto viven en prog; bala: las que quedaron en su arma al colgarlo · tenia: esa arma ya era suya, no del traje · sin: se colgó sin su arma, porque la dejó en el alijo o en otra parte.
   Se carga también en Node: el servidor lleva los mismos niveles. Script clásico: va antes de estado.js. */
"use strict";
const trajeHay=voc=>Object.hasOwn(CONFIG.trajes.arma,voc);
// progreso de un personaje nuevo (sin nombre ni vocación)
const progCero=()=>({lvl:1,xp:0,kills:0,traje:null,tonos:null,sal:salLimpia(),sexo:null,base:null,trajes:{},cha:null});
const sexoLimpio=v=>v==="f"||v==="m"?v:null; // null: el cuerpo con que se modeló cada traje, como en las partidas de antes
// nivel del traje puesto. Sin traje anotado (duelo, pruebas), el del personaje
const nivelTraje=(pg=prog)=>pg.trajes?.[pg.voc]?.lvl??pg.lvl;
function trajesLimpio(T){
  const o={};if(!T||typeof T!=="object")return o;
  const n=(v,a,b)=>Number.isFinite(v)?Math.max(a,Math.min(b,Math.floor(v))):a;
  for(const v of Object.keys(CONFIG.trajes.arma)){const q=Object.hasOwn(T,v)&&T[v];if(!q||typeof q!=="object")continue;
    o[v]={lvl:n(q.lvl,1,CONFIG.jugador.nivelMax),xp:n(q.xp,0,1e6),traje:[1,2,3,4].includes(q.traje)?q.traje:null,tonos:tonosLimpio(q.tonos),...(Number.isFinite(q.bala)?{bala:n(q.bala,0,999)}:{}),...(q.tenia===true?{tenia:true}:{}),...(q.sin===true?{sin:true}:{})};}
  return o;
}
// quien ya jugaba con una vocación: su traje parte con el nivel que tenía el personaje, para no perder nada
function trajesMigra(pg){
  pg.trajes=trajesLimpio(pg.trajes);pg.sexo=sexoLimpio(pg.sexo);pg.base=trajeHay(pg.base)?pg.base:null;
  if(trajeHay(pg.voc)&&!pg.trajes[pg.voc])pg.trajes[pg.voc]={lvl:Math.min(CONFIG.jugador.nivelMax,pg.lvl),xp:pg.xp,traje:null,tonos:null};
  return pg;
}
// deja puesto el traje de esa vocación. No toca armas ni cuerpo (vestidor.js); la usa también el servidor
function trajeCambia(pg,voc){
  if(!trajeHay(voc)||pg.voc===voc)return false;
  if(!pg.trajes)pg.trajes={};
  if(trajeHay(pg.voc)){trajesMigra(pg);Object.assign(pg.trajes[pg.voc],{traje:pg.traje??null,tonos:pg.tonos??null});}
  pg.base=pg.base||(trajeHay(pg.voc)?pg.voc:voc);pg.voc=voc;
  const q=pg.trajes[voc]||(pg.trajes[voc]={lvl:1,xp:0,traje:null,tonos:null});pg.traje=q.traje;pg.tonos=q.tonos;
  return true;
}
// la XP que gana el personaje también la gana el traje que lleva. Negativa: la que el servidor no contó (red.js)
function trajeSuma(pg,n){
  const q=pg.trajes?.[pg.voc],tope=CONFIG.jugador.nivelMax;if(!q)return;
  q.xp+=n;while(q.xp<0&&q.lvl>1)q.xp+=need(--q.lvl);q.xp=Math.max(0,q.xp);
  while(q.lvl<tope&&q.xp>=need(q.lvl)){q.xp-=need(q.lvl);q.lvl++;}
  if(q.lvl>=tope)q.xp=Math.min(q.xp,need(tope));
}
/* ---- nombres: el mismo oficio, dicho para mujer o para hombre. otro: lo lleva el otro cuerpo (trajeOtro) ---- */
const trajeNombre=(voc,n,otro=false)=>(otro&&CONFIG.trajes.nombresOtro[voc]||CONFIG.trajes.nombres[voc])?.[n]||"";
const vocNombre=(voc,otro=false)=>trajeNombre(voc,0,otro)||vocInfo(voc).nombre;
/* ---- armas ---- */
const armaTraje=voc=>CONFIG.trajes.arma[voc]||null;
// las suyas, las lleve o no: la del traje puesto y las grandes de su primera vocación
function armasMias(pg=prog){
  const bajas=new Set(Object.values(CONFIG.trajes.arma)),de=pg.base||pg.voc;
  return Object.keys(CONFIG.armas).filter(id=>id===armaTraje(pg.voc)||trajeHay(pg.voc)&&!bajas.has(id)&&(CONFIG.armas[id].voc||[]).includes(de));
}
// qué arma sale y cuál entra al pasar al traje id, sin que ninguna se duplique ni se pierda. hay(arma): la lleva encima · guardada(arma): hay una en el alijo.
// {sale, entra (la que queda en la mano; si no la lleva, el traje la trae), igual: los dos usan la misma y sigue puesta, de y a: qué anotar en cada traje}. La pistola 9 mm es del personaje: no va con ningún traje
function trajeArmas(pg,id,hay,guardada){
  const a=armaTraje(pg.voc),b=armaTraje(id),p=pg.trajes?.[pg.voc]||{},q=pg.trajes?.[id]||{};
  const suya=!!a&&a!=="pistol"&&!p.tenia,de={sin:!!p.sin},va={sin:false,tenia:false};
  if(b==="pistol"){if(suya)de.sin=!hay(a);return{sale:suya&&hay(a)?a:null,entra:hay(b)?b:null,igual:false,de,a:va};}
  if(a===b&&hay(b)){if(suya)de.sin=!!q.sin;else va.sin=!!q.sin;va.tenia=!suya;return{sale:null,entra:b,igual:true,de,a:va};}
  if(suya)de.sin=!hay(a);
  if(hay(b))va.tenia=!q.sin; // si es la que le faltaba al traje, vuelve a ser suya
  else va.sin=!!q.sin&&guardada(b); // si ya no está en ninguna parte, el traje trae otra
  return{sale:suya&&hay(a)?a:null,entra:va.sin?null:b,igual:false,de,a:va};
}
