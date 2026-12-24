/* Metrorunners · js/core/musica.js — la música sube con el peligro. Tres capas del mismo largo que suenan juntas (tools/sonidos_lugar.py): acecho (algo anda cerca), pulso (te vieron:
   las ruedas del metro sobre el riel) y choque (pelea). El peligro va de 0 a 1 según cuántas criaturas te cazan, qué tan cerca, los golpes recibidos y la vida. Sube rápido y baja lento.
   La canción de fondo de Matías (audio.js) se agacha mientras tanto y vuelve sola. Todo obedece al volumen de música de Ajustes. Números en CONFIG.musica.
   Script clásico: va después de audio-muestras.js. */
"use strict";
const PEL={k:0,meta:0,t:0,golpe:0,hp:0,queda:0,capas:null,pide:false};
function peligroMide(){ // 0 a 1, ahora mismo
  if(!started||introCine()||st.hp<=0||escenas.current!=="superficie")return 0;
  const C=CONFIG.musica;let libre=1,ronda=0;
  for(const e of enemies){if(e.hp<=0||e.hu&&!(e.prov>0))continue;const d=Math.hypot(e.x-st.x,e.z-st.z,(e.y-st.y)*2);
    if(e.prov>0){const c=clamp((C.caza-d)/(C.caza-C.encima),0,1);if(c>0)libre*=1-(e.isBoss||e.grande?C.jefe:C.uno)*(0.35+0.65*c);}
    else if(d<C.ronda&&e.pes)ronda=Math.max(ronda,C.acecho*clamp((C.ronda-d)/C.ronda*2,0,1));}
  const p=1-libre;return clamp(Math.max(ronda,p)+PEL.golpe+(p>0.1&&st.hp<hpMax()*0.35?C.pocaVida:0),0,1);
}
const peligroCapa=(p,[a,b])=>suave((p-a)/(b-a));
function musicaPrende(){
  if(PEL.capas||!["acecho","pulso","choque"].every(k=>MUE.B["mus_"+k]))return;
  const t=AC.currentTime+0.05;PEL.capas={};PEL.sale=AC.createGain();PEL.sale.gain.value=0;PEL.sale.connect(AUD_MASTER);
  for(const k of ["acecho","pulso","choque"]){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=MUE.B["mus_"+k][0];s.loop=true;g.gain.value=0;s.connect(g);g.connect(PEL.sale);s.start(t);PEL.capas[k]=g;}
}
function updMusica(dt){ // la llama updAudio
  const C=CONFIG.musica;
  if(PEL.hp&&st.hp<PEL.hp-1)PEL.golpe=Math.min(C.golpeMax,PEL.golpe+C.golpe*Math.min(1,(PEL.hp-st.hp)/15));PEL.hp=st.hp;PEL.golpe=Math.max(0,PEL.golpe-dt*C.golpe/4);
  if(paused)dt=0;else if((PEL.t-=dt)<=0){PEL.t=0.2;const m=peligroMide();if(m>=PEL.meta){PEL.meta=m;PEL.queda=C.aguanta;}else if((PEL.queda-=0.2)<=0)PEL.meta=m;}
  PEL.k+=(PEL.meta-PEL.k)*(1-Math.exp(-dt/(PEL.meta>PEL.k?C.sube:C.baja)));if(PEL.meta===0&&PEL.k<0.004)PEL.k=0;
  if(PEL.k>0&&!PEL.capas)musicaPrende();if(!PEL.capas)return;
  const t=AC.currentTime,habla=typeof vozSuena==="function"&&vozSuena()?0.5:1,avisa=t<AUD_BAJA_T&&AUD_BAJA_K<=CONFIG.oido.avisoBaja?C.aviso:1;
  PEL.sale.gain.setTargetAtTime(MUS_VOL*C.vol*(paused?0.35:1)*habla*avisa,t,avisa<1?0.03:0.15);
  for(const k in PEL.capas)PEL.capas[k].gain.setTargetAtTime(peligroCapa(PEL.k,C.capas[k])*C.capaVol[k],t,0.12);
}
// cuánto queda de la canción de fondo
const musicaFondo=()=>1-CONFIG.musica.agacha*suave(PEL.k/0.4);
function musicaReinicia(){Object.assign(PEL,{k:0,meta:0,t:0,golpe:0,hp:0,queda:0,capas:null});}
