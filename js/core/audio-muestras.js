/* Metrorunners · js/core/audio-muestras.js — los audios grabados de Matías (modelos/sonidos/, los prepara tools/sonidos.py; fuera del repositorio).
   sfx() pregunta aquí primero: si hay grabación de ese sonido, suena y listo; si no, sigue el sonido hecho por código de audio.js. Sin la carpeta, el juego suena como siempre.
   Los ambientes se piden la primera vez que hacen falta. Script clásico: va después de audio-armas.js. */
"use strict";
/* sonido del juego → [archivo, volumen, segundos mínimos entre dos iguales, variación de tono]. El volumen se multiplica por el de quien llama (o.v, la distancia) */
const MUE_SFX={
  land:["caida",0.3,0.1,0.08],doubleJump:["dobleSalto",0.3,0.05,0.08],slide:["desliza",0.3,0.2,0.06],dash:["dash",0.4,0.1,0.06],
  recoge:["metalito",0.26,0.06,0.1],botiquin:["botiquin",0.3,0.1,0.04],mochila:["mochila",0.24,0.6,0.03],filtro:["filtroNuevo",0.4,0.5,0.02],radio:["radio",0.2,0.8,0.02],
  compuerta:["compuerta",0.5,1.2,0.03],forzada:["forzada",0.6,0.2,0.05],
  // criaturas
  grunido:["gutural",0.5,0.35,0.16],pisada:["pisaMob",0.42,0.07,0.14],trepaMuro:["trepaMuro",0.5,1,0.08],
  // jefes
  pisaGigante:["pisaGigante",0.7,0.1,0.08],ruge:["rugido",0.75,0.6,0.06],embiste:["embiste",0.7,1.5,0.03],muereGigante:["muereGigante",0.85,1,0.03],
  coro:["gritoCoro",0.7,0.8,0.03],arrastra:["arrastra",0.5,1.3,0.06],gorgoteo:["gorgoteo",0.65,0.25,0.08],chispa:["electrico",0.5,0.12,0.1]
};
const MUE_SIN={dash:"slide",botiquin:"recoge",mochila:"interact",filtro:"interact",compuerta:"tapa",pisaGigante:"pisada"}; // sin la grabación, el sonido de siempre
const MUE_SOLO=new Set(["forzada","trepaMuro","embiste","muereGigante","arrastra"]);                                       // estos existen solo grabados
const MUE={lista:null,B:{},pide:{},ult:{},sig:{},n:0,amb:{},t:{gut:4,res:2,cor:0,fil:0},esf:0};

function mueCarga(){ // la llama initAudio: baja la lista y los efectos (unos 2 MB); los ambientes van aparte
  if(MUE.lista||!/^http/.test(location.protocol))return;
  MUE.lista={};
  fetch("modelos/sonidos/lista.json").then(r=>r.ok?r.json():{}).then(L=>{MUE.lista=L;for(const k in L)if(!k.startsWith("amb_"))for(let i=0;i<L[k];i++)mueBaja(k,i);}).catch(()=>{});
}
function mueBaja(k,i){
  const n=k+"_"+(i+1);
  return MUE.pide[n]||(MUE.pide[n]=fetch("modelos/sonidos/"+n+".opus").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();}).then(b=>AC.decodeAudioData(b)).then(b=>{(MUE.B[k]||(MUE.B[k]=[])).push(b);})
    .catch(e=>console.warn("audio "+n+": "+e.message)));
}
// toca una variante al azar, nunca dos veces seguidas la misma. Devuelve si sonó
function mueToca(k,vol,tono=0,destino=AUD_MASTER){
  const L=MUE.B[k];if(!L||!L.length||!AC)return false;
  if(vol<0.004||MUE.n>40)return true; // demasiado lejos, o ya suena de todo
  let i=Math.random()*L.length|0;if(L.length>1&&i===MUE.ult[k])i=(i+1)%L.length;MUE.ult[k]=i;
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=L[i];s.playbackRate.value=1+(Math.random()*2-1)*tono;g.gain.value=vol;
  s.connect(g);g.connect(destino);MUE.n++;s.onended=()=>{MUE.n--;g.disconnect();};s.start();return true;
}
// el sonido de sfx(): true si ya quedó resuelto
function muestra(k,o){
  try{
    if(k==="step")return muePaso(o);
    if(k==="pisada"&&(o.v??1)>=0.55&&o.jefe)k="pisaGigante";
    if(k==="recoge"&&MUE.medico>AC.currentTime){k="botiquin";MUE.medico=0;}
    const M=MUE_SFX[k];if(!M)return MUE_SOLO.has(k);
    if(!MUE.B[M[0]])return MUE_SOLO.has(k);
    const t=AC.currentTime;if(t<(MUE.sig[k]||0))return true;MUE.sig[k]=t+M[2];
    const v=k==="land"?Math.min(1.2,Math.max(0.3,(o.imp||6)/11)):Math.min(1.3,o.v??1);
    return mueToca(M[0],M[1]*v,M[3]);
  }catch(e){return false;}
}
// pisadas propias: baldosa bajo techo y en el metro, tierra en la tormenta del Templo, concreto en la calle; adentro a veces cruje un vidrio
function muePaso(o){
  const piso=o.metal||o.indoor?(!o.metal&&Math.random()<0.07?"vidrio":"baldosa"):TORMENTA.k>0.35?"tierra":"concreto",k="paso_"+piso+"_"+((o.sprint||0)>0.25||(o.v||0)>0.8?"correr":"caminar");
  if(!MUE.B[k])return false;
  return mueToca(k,0.2*Math.max(0.35,Math.min(1,o.v||0.6))*(1+0.25*Math.min(1,o.sprint||0))*(o.suave??1),0.07);
}
// lo llama recogido() (avisos.js) antes de que suene «recoge»
function mueBotin(L){if(AC&&L.some(t=>/botiqu|venda|medic/i.test(t)))MUE.medico=AC.currentTime+0.3;}
// el tiro de 9 mm, por la misma salida de las armas (eco del lugar y distancia); bengala prendida. true: ya sonó
function mueArma(id,accion,vol,sordo,destino){
  if(id==="pistol"&&accion==="tiro"&&!sordo&&destino)return mueToca("pistola",0.5*vol,0.05,destino);
  if((id==="bengalaMano"||id==="pistBengala")&&accion==="cae")return mueToca("bengalaPrende",0.4*vol,0.04);
  if(id==="bengalaMano"&&accion==="arde")return mueToca("bengalaArde",0.32*vol,0.04);
  return false;
}

/* ---- ambientes ---- cada uno, un loop que sube y baja según dónde se está */
function mueLugar(){
  const V={dia:0,noche:0,niebla:0,tunel:0,interior:0,tormenta:0,refugio:0};if(!started)return V;
  if(escenas.current==="metro-pm01"){if(escenas.metroBase?.zone==="base")V.refugio=0.55;else V.tunel=0.55;return V;}
  if(enTunel(st.x,st.z)){V.tunel=0.6;return V;}
  const n=clamp(pesNoche(),0,1),t=clamp(TORMENTA.k,0,1),q=(inInt?0.22:0.5)*(1-0.7*t);
  V.dia=q*(1-n);V.noche=q*n;V.tormenta=t*(inInt?0.3:0.6);if(inInt)V.interior=0.42;
  V.niebla=(inInt?0.1:0.3)*clamp((MAIPU_MAP.filterDrainAt(st.x,st.z)-1.1)/0.3,0,1);
  return V;
}
function mueAmbiente(){
  const L=MUE.lista,V=mueLugar(),baja=paused?0.35:1;let hay=false;
  for(const k in V){
    let a=MUE.amb[k];
    if(!a){if(V[k]<=0.01||!L||!L["amb_"+k])continue;
      a=MUE.amb[k]={g:AC.createGain()};a.g.gain.value=0;a.g.connect(AUD_MASTER);
      mueBaja("amb_"+k,0).then(()=>{const b=MUE.B["amb_"+k];if(!b)return;const s=AC.createBufferSource();s.buffer=b[0];s.loop=true;s.connect(a.g);s.start(0,Math.random()*b[0].duration);a.on=true;});}
    if(a.on){a.g.gain.setTargetAtTime(V[k]*baja,AC.currentTime,0.8);hay=true;}
  }
  return hay; // con ambiente grabado, updAudio calla la lluvia, el viento y el zumbido hechos por código
}
/* ---- el cuerpo de uno y las criaturas cerca ---- respiración en la máscara, filtro que se acaba, corazón con poca vida, y gruñidos de lo que ronda */
function mueCuerpo(dt){
  const T=MUE.t,vive=st.hp>0&&!st.inmovil,fuera=escenas.current==="superficie"&&ciclo.on;
  MUE.esf=clamp(MUE.esf+(st.sprinting&&Math.hypot(st.vx,st.vz)>5?dt/7:-dt/6),0,1);
  if(vive&&fuera&&(T.res-=dt)<0){
    const seco=ciclo.nivel===2,cansado=MUE.esf>0.55;
    mueToca(seco?"filtroAgotado":cansado?"agitado":"respira",seco?0.34:cansado?0.22:0.08,0.04);T.res=seco?3.2+Math.random():cansado?1.7:4.2+Math.random()*1.5;
  }
  if(vive&&st.hp<hpMax()*0.28&&(T.cor-=dt)<0){mueToca("corazon",0.34,0.01);T.cor=2.45;}
  if((T.gut-=dt)<0){
    T.gut=5+Math.random()*6;if(!fuera)return;
    const L=enemies.filter(e=>e.pes&&e.hp>0&&Math.hypot(e.x-st.x,e.z-st.z)<28);if(!L.length)return;
    pesOye(L[Math.random()*L.length|0],"grunido",0.55);
  }
}
function updMuestras(dt){
  if(!MUE.lista)return false;
  try{const hay=mueAmbiente();if(started&&!paused&&!AUD_MUTED&&!efectosMudos)mueCuerpo(dt);return hay;}catch(e){if(!MUE.fallo){MUE.fallo=e;console.warn("audio: "+e.message);}return false;}
}
