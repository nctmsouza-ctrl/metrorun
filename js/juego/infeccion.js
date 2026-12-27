/* Metrorunners · js/juego/infeccion.js — reglas de la infección por mordida. La lleva el servidor en j.inf = {t: s de avance, fr: s que le quedan al antídoto}.
   Etapa 1: se distorsiona la vista · 2: además se gasta más aire (aire.js) · 3: además se pierde vida. El antídoto detiene el avance un rato; solo la
   enfermería la cura (enfermeria.js). Números en CONFIG.infeccion. Lo que se ve está en infeccion-vista.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const INF_=CONFIG.infeccion;
const infeccionEtapa=v=>v?1+INF_.etapas.filter(s=>v.t>=s).length:0;
// un golpe de "como" (CONFIG.infeccion.prob) le llegó a j. Solo decide el servidor
function infecta(j,como){
  if(!redMundo||redMundo.duelo||introActiva(redMundo.mis.intro)||j.npc||j.inf||j.caida||!(simRnd()<INF_.prob[como]))return false;
  j.inf={t:0,fr:0,pulso:0};return true;
}
// hurt() de una abominación: si el golpe entró, puede infectar
function muerde(n,j,como){
  const hp=j.npc?0:j.st.hp;hurt(n,j);
  if(!j.npc&&j.st.hp<hp)infecta(j,como);
}
// un paso de dt segundos. En PM-01 no avanza ni hace daño. La vida se va de a golpes chicos, no en cada paso
function infeccionPaso(j,dt){
  const v=j.inf,s=j.st;s.inf=infeccionEtapa(v);
  if(!v||s.pm||j.caida)return;
  if(v.fr>0)v.fr=Math.max(0,v.fr-dt);else v.t+=dt;
  if(s.inf<3||(v.pulso+=dt)<INF_.cada)return;
  v.pulso=0;s.hp-=INF_.quita;if(s.noT>0&&s.hp<1)s.hp=1; // no me botan
  if(s.hp<=0){s.hp=0;redCae(j);}
}
// usó un antídoto (de su mochila, que lleva su PC)
function infeccionFrena(j){if(j.inf&&!j.caida&&!j.st.inmovil)j.inf.fr=INF_.frena;}
// la que venía en la partida guardada: [avance, freno]
const infeccionGuardada=g=>Array.isArray(g)&&g.length===2&&g.every(Number.isFinite)&&g[0]>=0?{t:Math.min(g[0],1e5),fr:clamp(g[1],0,INF_.frena),pulso:0}:null;
// lo que se le manda a su dueño, junto a su vida
const infeccionVer=j=>j.inf?[infeccionEtapa(j.inf),Math.round(j.inf.t),Math.ceil(j.inf.fr)]:[];
