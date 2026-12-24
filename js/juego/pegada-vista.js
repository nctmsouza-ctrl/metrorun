/* Metrorunners · js/juego/pegada-vista.js — lo que se siente al pegarle a algo: carne al herir, hueso y último aliento al matar, el cuerpo que cae al suelo, y un tirón brevísimo
   en que la criatura (y el fierro en la mano) se quedan clavados cuando el golpe fue fuerte. Fallar suena solo a muro o a aire.
   Solo se ve y se oye: no cambia el daño, la cadencia ni la mente de la criatura. Números en CONFIG.pelea.pega. Solo navegador. Script clásico: va después de golpes-vista.js. */
"use strict";
const PEGA={ay:0};
const pegaOye=(o,alc)=>clamp(1.12-Math.hypot(o.x-st.x,o.z-st.z)/alc,0,1);
// la suya si está grabada (audio-eleven.js); si no, una común con el tono de cada criatura
function pegaVoz(e,k,vol){if(e.zm&&e.pes&&eleHay(k.slice(0,5)+"_"+e.pes.k)&&pesVoz(e,k.slice(0,5),vol*CONFIG.oido.voz.golpe[k.slice(0,5)]*pegaOye(e,60)))return;const t=e.pes&&CONFIG.pelea.pega.voz[e.pes.k];if(t&&AC&&!AUD_MUTED&&!efectosMudos)audDesde(e,()=>mueToca(k,vol*pegaOye(e,60),0.05,undefined,t));}
// le di a e: suena el golpe según lo que dolió. que: el sonido que pide su impacto ("hit" es carne; lo demás es blindaje, plástico o polillas)
function pegaSuena(e,que,dmg){
  if(SIN_DIBUJO)return;
  const Q=CONFIG.pelea.pega,w=dmg/(e.max||1),fuerte=w>=Q.fuerte||dmg>=Q.danoFuerte;
  if(que!=="hit"){sfx(que,{boss:e.isBoss,en:e});return;}
  sfx(fuerte?"carneFuerte":"carneBala",{v:Math.max(0.5,pegaOye(e,90)),en:e}); // aunque esté lejos: saber que di es parte de disparar
  if(e.hp-(enRed?dmg:0)<=0)return; // la muerte tiene su propio sonido
  const t=performance.now()/1000,m=e.zm;if(!m)return;
  if(t>(m.ayT||0)&&t>PEGA.ay&&(fuerte||Math.random()<Q.queja)){m.ayT=t+1.6;PEGA.ay=t+0.3;pegaVoz(e,"dolorMob",0.3);}
  if(fuerte&&!e.grande&&!e.isBoss&&t>(m.frenaT||0)){m.frenaT=t+0.35;m.frena=Q.frena;}
}
// murió y su cuerpo c empieza a caer
function pegaMuere(e,c){
  const Q=CONFIG.pelea.pega,v=pegaOye(e,70);if(v<=0)return;
  if(!e.grande&&Math.hypot(e.x-st.x,e.z-st.z)<40)c.frena=Q.frenaMata;
  sfx("hueso",{v,en:e});pegaVoz(e,"muereMob",0.42);
}
// el tronco toca el suelo por primera vez
function pegaCae(c){
  if(c.toco||c.t<0.15||c.P[1]>c.piso[0]+(c.V.gr[0]||0.07)+0.14)return;c.toco=1;
  const o={x:c.x,y:c.P[1],z:c.z},v=pegaOye(o,45);if(v>0)sfx("cuerpoCae",{v,en:o});
}
// el tiempo que ve su animación: durante el tirón casi se detiene. Lo atrasado de la acción se devuelve en red, donde la acción avanza con la animación
function pegaTiempo(e,dt){const m=e.zm;if(!(m.frena>0))return dt;m.frena-=dt;return dt*0.06;}
