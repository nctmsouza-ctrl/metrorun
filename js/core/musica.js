/* Metrorunners · js/core/musica.js — la música sube con el peligro, en tres niveles: acecho (algo anda cerca), pulso (te vieron) y choque (pelea). Cada nivel tiene tres temas de minuto y medio
   (audio-eleven.js) que se turnan: al entrar a un nivel suena uno que no se ha oído hace rato, y al acabarse se funde con el siguiente. Sin ellos, las tres capas libres de tools/sonidos_lugar.py.
   El peligro va de 0 a 1 según cuántas criaturas te cazan, qué tan cerca, los golpes recibidos y la vida. Sube rápido y baja lento.
   La canción de fondo de Matías (audio.js) se agacha mientras tanto y vuelve sola. Todo obedece al volumen de música de Ajustes. Números en CONFIG.musica.
   Script clásico: va después de audio-muestras.js. */
"use strict";
const PEL={k:0,meta:0,t:0,golpe:0,hp:0,queda:0,sale:null,nivel:0,va:null,listo:{},pide:{}},MUS_NIVEL=["","acecho","pulso","choque"];
function peligroMide(){ // 0 a 1, ahora mismo
  if(!started||introCine()||st.hp<=0||escenas.current!=="superficie"||typeof AGV!=="undefined"&&AGV.k>0.5)return 0; // «Agua» tiene ratos sin música
  const C=CONFIG.musica;let libre=1,ronda=0;
  for(const e of enemies){if(e.hp<=0||e.hu&&!(e.prov>0))continue;const d=Math.hypot(e.x-st.x,e.z-st.z,(e.y-st.y)*2);
    if(e.prov>0){const c=clamp((C.caza-d)/(C.caza-C.encima),0,1);if(c>0)libre*=1-(e.isBoss||e.grande?C.jefe:C.uno)*(0.35+0.65*c);}
    else if(d<C.ronda&&e.pes)ronda=Math.max(ronda,C.acecho*clamp((C.ronda-d)/C.ronda*2,0,1));}
  const p=1-libre;return clamp(Math.max(ronda,p)+PEL.golpe+(p>0.1&&st.hp<hpMax()*0.35?C.pocaVida:0),0,1);
}
/* ---- temas ---- por nivel hay uno abierto esperando; al usarlo se pide el que sigue. Abiertos pesan unos 30 MB: nunca más de tres esperando y dos sonando */
function musicaPide(n){
  const k="mus_"+MUS_NIVEL[n];if(PEL.listo[n]||PEL.pide[n]||!MUE.lista)return;
  if(!eleHay(k)){if(MUE.B[k])PEL.listo[n]=MUE.B[k][0];return;}
  PEL.pide[n]=true;fetch("modelos/sonidos-eleven/"+k+"_"+(mueTurno(k,ELE.I[k])+1)+".opus").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();}).then(b=>AC.decodeAudioData(b)).then(b=>{PEL.listo[n]=b;PEL.pide[n]=false;})
    .catch(e=>{console.warn("música "+k+": "+e.message);setTimeout(()=>{PEL.pide[n]=false;},20000);});
}
// en qué nivel va: para subir pide más peligro que para quedarse, y así no salta de un tema a otro
function musicaNivel(p){const E=CONFIG.musica.entra,S=CONFIG.musica.queda;let n=PEL.nivel;while(n<3&&p>=E[n])n++;while(n>0&&p<S[n-1])n--;return n;}
function musicaApaga(v,s){const t=AC.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,s/3);try{v.s.stop(t+s*2);}catch(_){}}
function musicaParte(n,entra){
  const b=PEL.listo[n];if(!b)return false;
  if(!PEL.sale){PEL.sale=AC.createGain();PEL.sale.gain.value=0;PEL.sale.connect(AUD_MASTER);}
  if(PEL.va)musicaApaga(PEL.va,entra);PEL.listo[n]=null;
  const s=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime;s.buffer=b;g.gain.value=0;g.gain.setTargetAtTime(CONFIG.musica.nivelVol[n-1],t,entra/3);s.connect(g);g.connect(PEL.sale);s.onended=()=>g.disconnect();s.start(t);
  PEL.va={s,g,n,fin:t+b.duration};musicaPide(n);return true;
}
function updMusica(dt){ // la llama updAudio
  const C=CONFIG.musica;
  if(PEL.hp&&st.hp<PEL.hp-1)PEL.golpe=Math.min(C.golpeMax,PEL.golpe+C.golpe*Math.min(1,(PEL.hp-st.hp)/15));PEL.hp=st.hp;PEL.golpe=Math.max(0,PEL.golpe-dt*C.golpe/4);
  if(paused)dt=0;else if((PEL.t-=dt)<=0){PEL.t=0.2;const m=peligroMide();if(m>=PEL.meta){PEL.meta=m;PEL.queda=C.aguanta;}else if((PEL.queda-=0.2)<=0)PEL.meta=m;if(started)for(let n=1;n<4;n++)musicaPide(n);}
  PEL.k+=(PEL.meta-PEL.k)*(1-Math.exp(-dt/(PEL.meta>PEL.k?C.sube:C.baja)));if(PEL.meta===0&&PEL.k<0.004)PEL.k=0;
  const t=AC.currentTime,n=PEL.nivel=musicaNivel(PEL.k),v=PEL.va;
  if(!n){if(v){musicaApaga(v,C.funde[0]);PEL.va=null;}}
  else if(!v||v.n!==n)musicaParte(n,C.funde[v&&v.n>n?0:1]);
  else if(t>v.fin-C.funde[2]&&!musicaParte(n,C.funde[2])&&t>v.fin)PEL.va=null;
  if(!PEL.sale)return;
  const habla=typeof vozSuena==="function"&&vozSuena()?0.5:1,avisa=t<AUD_BAJA_T&&AUD_BAJA_K<=CONFIG.oido.avisoBaja?C.aviso:1;
  PEL.sale.gain.setTargetAtTime(MUS_VOL*C.vol*(0.7+0.3*PEL.k)*(paused?0.35:1)*habla*avisa,t,avisa<1?0.03:0.15);
}
// cuánto queda de la canción de fondo
const musicaFondo=()=>(1-CONFIG.musica.agacha*suave(PEL.k/0.4))*(typeof AGV==="undefined"?1:1-AGV.k);
function musicaReinicia(){Object.assign(PEL,{k:0,meta:0,t:0,golpe:0,hp:0,queda:0,sale:null,nivel:0,va:null});} // los temas ya abiertos se guardan
