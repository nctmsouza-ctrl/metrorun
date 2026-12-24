/* Metrorunners · js/core/audio-muestras.js — los audios grabados de Matías (modelos/sonidos/, los prepara tools/sonidos.py; fuera del repositorio)
   y los libres CC0 que los completan (modelos/sonidos-libres/, tools/sonidos_libres.py; en el repositorio, con CREDITOS.md). Si los dos tienen el mismo, manda el de Matías.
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
  balaMetal:["balaMetal",0.3,0.05,0.1],
  // pelea: lo que le entra a una criatura, su voz, cómo cae y lo que recibo yo (tools/sonidos_combate.py)
  carneBala:["carneBala",0.3,0.05,0.1],carneFuerte:["carneFuerte",0.42,0.06,0.08],hueso:["hueso",0.42,0.08,0.08],cuerpoCae:["cuerpoCae",0.42,0.08,0.1],golpeRecibe:["golpeRecibe",0.6,0.08,0.05],
  arrastra:["arrastra",0.5,1.3,0.06],gorgoteo:["gorgoteo",0.65,0.25,0.08],chispa:["electrico",0.5,0.12,0.1]
};
const MUE_SIN={dash:"slide",botiquin:"recoge",mochila:"interact",filtro:"interact",compuerta:"tapa",carneBala:"hit",carneFuerte:"hit",hueso:"cruje",cuerpoCae:"land",golpeRecibe:"plaf",pisaGigante:"pisada"}; // sin la grabación, el sonido de siempre
const MUE_SOLO=new Set(["forzada","trepaMuro","embiste","muereGigante","arrastra"]);                                       // estos existen solo grabados
// fuera: "gritoCoro", el grito agudo grabado del coro del Sudario y de La Hora Punta (Matías, 2026-12-22: molesto); el coro suena con el hecho por código, más grave
const MUE={lista:null,libre:{},B:{},pide:{},ult:{},sig:{},n:0,amb:{},t:{gut:4,res:2,cor:0,fil:0},esf:0};

function mueCarga(){ // la llama initAudio: baja la lista y los efectos (unos 2 MB); los ambientes van aparte
  if(MUE.lista||!/^http/.test(location.protocol))return;
  MUE.lista={};
  const lee=d=>fetch(d+"lista.json").then(r=>r.ok?r.json():{}).catch(()=>({}));
  Promise.all([lee("modelos/sonidos/"),lee("modelos/sonidos-libres/")]).then(([L,X])=>{
    for(const k in X)if(!L[k]){L[k]=X[k];MUE.libre[k]=true;}
    MUE.lista=L;for(const k in L)if(!k.startsWith("amb_"))for(let i=0;i<L[k];i++)mueBaja(k,i);});
}
function mueBaja(k,i){
  const n=k+"_"+(i+1);
  return MUE.pide[n]||(MUE.pide[n]=fetch((MUE.libre[k]?"modelos/sonidos-libres/":"modelos/sonidos/")+n+".opus").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();}).then(b=>AC.decodeAudioData(b)).then(b=>{(MUE.B[k]||(MUE.B[k]=[])).push(b);})
    .catch(e=>console.warn("audio "+n+": "+e.message)));
}
// toca una variante al azar, nunca dos veces seguidas la misma. Devuelve si sonó
function mueToca(k,vol,tono=0,destino=audSale(),rate=1,largo=0,espera=0){ // rate: tono base · largo: se apaga a los s · espera: parte después
  const L=MUE.B[k];if(!L||!L.length||!AC)return false;
  if(vol<0.004||MUE.n>40)return true; // demasiado lejos, o ya suena de todo
  let i=Math.random()*L.length|0;if(L.length>1&&i===MUE.ult[k])i=(i+1)%L.length;MUE.ult[k]=i;
  const s=AC.createBufferSource(),g=AC.createGain();s.buffer=L[i];s.playbackRate.value=rate*(1+(Math.random()*2-1)*tono);g.gain.value=vol;const t=AC.currentTime+espera;
  if(largo){g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+largo*0.45);g.gain.exponentialRampToValueAtTime(vol*0.001,t+largo);}
  s.connect(g);g.connect(destino);MUE.n++;s.onended=()=>{MUE.n--;g.disconnect();};s.start(t);if(largo)s.stop(t+largo+0.02);return true;
}
const muestraHay=k=>!!(MUE_SFX[k]&&MUE.B[MUE_SFX[k][0]]); // ¿está grabado?
// el sonido de sfx(): true si ya quedó resuelto
function muestra(k,o){
  try{
    if(k==="step")return muePaso(o);
    if(k==="hurt"){mueQuejido(o);return false;} // la voz va encima del golpe hecho por código
    if(k==="clang"&&"boss" in o)k="balaMetal"; // bala en lo blindado
    if(k==="pisada"&&(o.v??1)>=0.55&&o.jefe)k="pisaGigante";
    if(k==="recoge"&&MUE.medico>AC.currentTime){k="botiquin";MUE.medico=0;}
    const M=MUE_SFX[k];if(!M)return MUE_SOLO.has(k);
    if(!MUE.B[M[0]])return MUE_SOLO.has(k);
    const t=AC.currentTime;if(t<(MUE.sig[k]||0))return true;MUE.sig[k]=t+M[2];
    const v=k==="land"?Math.min(1.2,Math.max(0.3,(o.imp||6)/11)):Math.min(o.aviso?2.2:1.3,o.v??1);
    return mueToca(M[0],M[1]*v,M[3]);
  }catch(e){return false;}
}
// el quejido de uno al recibir un golpe. No suena con lo que quita vida de a poco (infección), ni encima de otro
const MUE_VOZ_M=new Set(["vecina","atleta","medica","grafitera","cantante"]);
function mueQuejido(o){
  const t=AC.currentTime;if(!((o.dano||0)>=4)||t<(MUE.sig.quejido||0))return;MUE.sig.quejido=t+0.9;
  mueToca(MUE_VOZ_M.has(prog.voc)?"quejidoMujer":"quejidoHombre",0.24+0.12*Math.min(1,o.dano/30),0.05);
}
// pisadas propias: baldosa bajo techo y en el metro, tierra en la tormenta del Templo, concreto en la calle; adentro a veces cruje un vidrio
function muePaso(o){
  const piso=o.metal||o.indoor?(!o.metal&&Math.random()<0.07?"vidrio":"baldosa"):TORMENTA.k>0.35?"tierra":"concreto",k="paso_"+piso+"_"+((o.sprint||0)>0.25||(o.v||0)>0.8?"correr":"caminar");
  if(!MUE.B[k])return false;
  return mueToca(k,0.2*Math.max(0.35,Math.min(1,o.v||0.6))*(1+0.25*Math.min(1,o.sprint||0))*(o.suave??1),0.07);
}
// lo llama recogido() (avisos.js) antes de que suene «recoge»
function mueBotin(L){if(AC&&L.some(t=>/botiqu|venda|medic/i.test(t)))MUE.medico=AC.currentTime+0.3;}
/* disparos: [grabación, volumen, tono (más bajo: más grave), largo en s, retardo del bombeo, retardo de la vaina]. De menos a más fuerte: .22, 9 mm, .38, 5,56, calibre 12, .308.
   Las que no tienen grabación propia usan la más parecida, con otro tono */
const MUE_TIRO={
  carabina:["pistola",0.09,1.5,0.35,0,0.5],subfusil:["pistola",0.14,1.12,0.45,0,0.5],pistol:["pistola",0.155,1,0.9,0,0.5],revolver:["pistola",0.225,0.84,1],
  fusil:["fusil",0.37,1,0.8,0,0.5],bombeo:["escopeta",0.42,1,1.3,0.38,0.8],recortada:["escopeta",0.44,0.9,1.4],cerrojo:["rifle308",0.74,1,1.85,0,1]
};
const MUE_CARGA={pistol:1,subfusil:0.94,fusil:0.86,carabina:1.12}; // recargas de cargador: tono
const MUE_FIERRO={tubo:[1,0.42],barra:[0.86,0.5],baston:[1.25,0.32],almadena:[0.72,0.6],machete:[1.45,0.3],hacha:[0.8,0.5]}; // golpes: tono y volumen
const MUE_FILO={machete:0.42,hacha:0.6}; // en carne tienen grabación propia: volumen. En lo duro (puertas) suenan a fierro, como los demás
function muePasoArma(id,k){const t=MUE_CARGA[id];return !!t&&mueToca(["cargaSaca","cargaMete","cargaCierra"][k],0.2,0.03,audSale(),t);}
function muePegaBala(tipo,v,rebota){
  if(tipo==="carne")return false;
  if(rebota)mueToca("balaMetal",0.12*v,0.12);
  return mueToca("balaMuro",(tipo==="muro"?0.24:0.16)*v,0.12,audSale(),tipo==="muro"?1:0.86);
}
// el tiro, por la misma salida de las armas (eco del lugar y distancia); bengala prendida. true: ya sonó
function mueArma(id,accion,vol,sordo,destino){
  const T=accion==="tiro"&&!sordo&&destino&&MUE_TIRO[id];
  if(T){
    const tunel=T[0]==="pistola"&&armLugar()==="tunel"&&MUE.B.pistolaTunel; // el eco del túnel ya viene grabado
    if(!mueToca(tunel?"pistolaTunel":T[0],T[1]*vol,0.03,tunel?AUD_ARM.en:destino,T[2],T[3]))return false;
    if(T[4])mueToca("bombea",0.22*vol,0.03,destino,1,0,T[4]);
    else if(id==="cerrojo")_armCapas(SFX_ARMA.cerrojo.tiro.filter(c=>c[1]>=0.5),vol,1,destino); // el cerrojo que vuelve
    if(vol>=1&&T[5]&&AC.currentTime>(MUE.sig.vainas||0)){MUE.sig.vainas=AC.currentTime+0.35;mueToca("vainas",0.05,0.1,audSale(),1,0,T[5]);}
    return true;
  }
  const G=accion==="pega"&&MUE_FIERRO[id];
  if(G&&!MUE.duro&&MUE_FILO[id])return mueToca(id,MUE_FILO[id]*vol,0.06);
  if(G)return mueToca(MUE.duro?"fierroMetal":"fierroCarne",G[1]*vol,0.06,audSale(),G[0]);
  if(accion==="cierra"&&id==="bombeo")return mueToca("bombea",0.2*vol,0.03);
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
      a=MUE.amb[k]={g:AC.createGain()};a.g.gain.value=0;a.g.connect(AUD_FONDO);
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
