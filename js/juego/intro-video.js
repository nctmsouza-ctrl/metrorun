/* Metrorunners · js/juego/intro-video.js — las dos partes de «El filtro» que van en video, dibujadas en Blender con los mismos cuerpos y lugares del juego:
     la bengala que cae y los cinco corriendo, y las muertes de Manuel, Marín, Ariel y Giuliano.
   El resto de la cinemática sigue en vivo, con el personaje de cada uno. El video tapa la escena, que sigue corriendo por debajo con el mismo reloj en todos los PC; si no alcanza a cargar
   o el navegador no lo puede mostrar, se ve la escena en vivo. CONFIG.intro.video.on=false: todo en vivo, como antes. Cómo se rehace: docs/refugio-y-campana.md.
   Solo navegador. Script clásico: va después de intro-cine.js. */
"use strict";
const IV_={el:null,mal:false,pide:0,ve:-1};
// lo que se dice encima del video: [s del video, texto]
const INT_CINE_VIDEO=[[0.2,"RUBÉN: «La bengala cayó al lado suyo. ¿La ven?»"],[2.4,"RUBÉN: «Hay cinco cosas enormes entre medio.»"],[4.3,"ELISA: «Entonces corremos.»"],
  [6,()=>"¡"+introNom(0)+", al costado!"],[7.9,""],[10.3,()=>"¡"+introNom(0)+"!"],[11.7,""],[12.4,()=>"¡"+introNom(1)+", no! ¡Vuelve!"],[14.2,""],[17.1,()=>"¡"+introNom(2)+", atrás tuyo!"],[18.8,""],[21,()=>introNom(3)+"..."],[22.3,""]];
// en qué parte del video va la escena: {p, s}, o null si a esa hora va en vivo
function introVideoVa(){
  const V=INT_.video;if(!V.on||INT.fase!==INT_F.cine)return null;
  for(const p of V.partes)if(INT.t>=p.de&&INT.t<p.a)return{p,s:p.desde+INT.T-introT(p.de)};
  return null;
}
// se baja entero antes de partir: así no se traba a la mitad
function introVideoCarga(){
  if(IV_.el||IV_.mal||!INT_.video.on)return;
  const v=IV_.el=document.createElement("video");v.className="pelicula";v.playsInline=true;v.preload="auto";v.disablePictureInPicture=true;v.onerror=()=>{IV_.mal=true;v.style.opacity=0;};introEl.prepend(v);IV_.pide=performance.now();
  if(location.protocol==="file:")v.src=INT_.video.archivo;
  else fetch(INT_.video.archivo).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{v.src=URL.createObjectURL(b);}).catch(()=>{IV_.mal=true;});
}
const introVideoListo=()=>!INT_.video.on||IV_.mal||IV_.el&&IV_.el.readyState>=4||performance.now()-IV_.pide>INT_.video.espera*1000; // no se espera para siempre
// un cuadro, después de introMira. va: está corriendo la cinemática
function introVideo(va){
  const v=IV_.el;if(!v)return;const q=va?introVideoVa():null,quieto=paused&&!enRed||!!red.pausa;
  if(!q){
    if(IV_.ve>=0||!v.paused){IV_.ve=-1;v.pause();v.style.opacity=0;}
    const s=va?INT_.video.partes.find(p=>p.de>INT.t):INT_.video.partes[0];if(s&&!IV_.mal&&v.readyState>0&&!v.seeking&&Math.abs(v.currentTime-s.desde)>0.05)v.currentTime=s.desde+0.02; // queda esperando en el primer cuadro de la parte que sigue
    return;
  }
  if(IV_.mal||IV_.ve<0&&(v.readyState<3||v.seeking&&v.readyState<4)){v.style.opacity=0;return;}
  const d=q.s-v.currentTime;v.volume=clamp(AUD_MUTED?0:AUD_VOL,0,1);
  if(Math.abs(d)>0.35){if(!v.seeking)v.currentTime=q.s;}else v.playbackRate=clamp(1+d*0.6,0.9,1.1); // el mismo reloj que la escena
  const fin=v.ended||v.currentTime>q.p.desde+q.p.dura-0.04; // se queda en el último cuadro: ni muestra la parte que sigue ni vuelve a empezar
  if(quieto||fin)v.pause();else if(v.paused&&!IV_.parte){IV_.parte=true;v.play().catch(e=>{if(e&&e.name==="NotAllowedError"){v.muted=true;}else if(e&&e.name==="NotSupportedError")IV_.mal=true;}).finally(()=>{IV_.parte=false;});}
  IV_.ve=q.s;v.style.opacity=1;introOjos(q.p.negro?clamp((q.s-q.p.desde)/q.p.negro,0,1):1);intMascara.style.opacity=0;
  introSordo(1);if(INT.sordo)INT.sordo.frequency.value=10; // los ruidos de la escena de abajo no se oyen: el video trae los suyos
  let f="";for(const [s,x] of INT_CINE_VIDEO)if(q.s>=s&&s>=q.p.desde)f=typeof x==="function"?x():x;if(intDice.textContent!==f)intDice.textContent=f;intDice.classList.toggle("radio",f.startsWith("RUBÉN"));
}
// con el video encima no hace falta dibujar la escena; vuelve un poco antes de que termine, para que el corte no se trabe
const introVideoTapa=()=>{if(IV_.ve<0||IV_.mal)return false;const q=introVideoVa();return!!q&&q.p.desde+q.p.dura-q.s>0.7&&q.s-q.p.desde>0.1;};
