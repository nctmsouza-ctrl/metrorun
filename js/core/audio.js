/* Metrorunners · js/core/audio.js — motor de audio procedural (ambiente dinámico + efectos + volumen).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Sonido ================= */
let AC=null,AUD_FONDO=null,AUD_MASTER=null,AUD_SALE=null,AUD_NOISE=null,AUD_AMB=null;
let AUD_VOL=0.75,AUD_MUTED=false,AUD_T=0,AUD_EV_T=9;
try{
  const sv=localStorage.getItem("cv_vol");
  if(sv!==null){const v=parseFloat(sv);if(Number.isFinite(v))AUD_VOL=Math.max(0,Math.min(1,v));}
  AUD_MUTED=localStorage.getItem("cv_mute")==="1";
}catch(e){}
if(DIVIDIDA==="mando")AUD_MUTED=true; // en pantalla dividida suena la mitad del teclado; las dos juntas sonarían doble

function _applyAudioGain(){
  if(!AC||!AUD_MASTER)return;
  const target=AUD_MUTED?0:AUD_VOL;
  try{AUD_MASTER.gain.setTargetAtTime(target,AC.currentTime,0.03);}
  catch(e){AUD_MASTER.gain.value=target;}
}
function getAudioVol(){return AUD_VOL;}
function isAudioMuted(){return AUD_MUTED;}
function setAudioVol(v){
  AUD_VOL=Math.max(0,Math.min(1,Number(v)||0));
  if(AUD_VOL>0.01&&AUD_MUTED)AUD_MUTED=false;
  try{localStorage.setItem("cv_vol",AUD_VOL.toFixed(2));localStorage.setItem("cv_mute",AUD_MUTED?"1":"0");}catch(e){}
  _applyAudioGain();
}
function toggleMute(){
  AUD_MUTED=!AUD_MUTED;
  try{localStorage.setItem("cv_mute",AUD_MUTED?"1":"0");}catch(e){}
  _applyAudioGain();
  return AUD_MUTED;
}

/* música de fondo en loop: el primer modelos/radio/musica.* que exista (fuera del repositorio, como las voces de Rubén). Sin archivo, el juego sigue sin música */
const MUS_ARCHIVOS=["mp3","m4a","ogg","webm","wav"].map(e=>"modelos/radio/musica."+e);
let MUS_VOL=0.35,MUS_G=null,MUS_EL=null;
try{const v=parseFloat(localStorage.getItem("cv_musica"));if(Number.isFinite(v))MUS_VOL=Math.max(0,Math.min(1,v));}catch(e){}
function getMusicaVol(){return MUS_VOL;}
function setMusicaVol(v){
  MUS_VOL=Math.max(0,Math.min(1,Number(v)||0));
  try{localStorage.setItem("cv_musica",MUS_VOL.toFixed(2));}catch(e){}
  _applyMusica();
}
function _applyMusica(){if(MUS_G)MUS_G.gain.setTargetAtTime(MUS_VOL*musicaFondo()*(paused?0.4:1),AC.currentTime,0.25);} // en pausa baja, no se corta
function _startMusica(){
  if(MUS_EL||DIVIDIDA==="mando")return;
  let i=0;
  MUS_EL=new Audio();MUS_EL.loop=true;
  MUS_G=AC.createGain();MUS_G.gain.value=0;
  AC.createMediaElementSource(MUS_EL).connect(MUS_G);MUS_G.connect(AUD_MASTER);
  const pon=()=>{MUS_EL.src=MUS_ARCHIVOS[i];MUS_EL.play().catch(()=>{});};
  MUS_EL.addEventListener("error",()=>{if(++i<MUS_ARCHIVOS.length)pon();});
  pon();
}

function _mkNoiseBuffer(ctx){
  const len=Math.floor(ctx.sampleRate*2),buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
  let b0=0,b1=0,b2=0;
  for(let i=0;i<len;i++){
    const w=Math.random()*2-1;
    b0=0.997*b0+w*0.029;
    b1=0.985*b1+w*0.032;
    b2=0.950*b2+w*0.048;
    d[i]=Math.max(-1,Math.min(1,(b0+b1+b2+w*0.18)*1.35));
  }
  return buf;
}

function _startAmbient(ctx){
  if(AUD_AMB||!AUD_NOISE||!AUD_MASTER)return;
  try{
    // 1. Lluvia urbana (superficie; se apaga bajo tierra y se atenúa en interiores)
    const rainSrc=ctx.createBufferSource();rainSrc.buffer=AUD_NOISE;rainSrc.loop=true;
    const rainHp=ctx.createBiquadFilter();rainHp.type="highpass";rainHp.frequency.value=320;
    const rainLp=ctx.createBiquadFilter();rainLp.type="lowpass";rainLp.frequency.value=2200;
    const rainG=ctx.createGain();rainG.gain.value=0.0001;
    rainSrc.connect(rainHp);rainHp.connect(rainLp);rainLp.connect(rainG);rainG.connect(AUD_FONDO);
    rainSrc.start();

    // 2. Viento callejero nocturno (banda baja modulada)
    const windSrc=ctx.createBufferSource();windSrc.buffer=AUD_NOISE;windSrc.loop=true;
    const windBp=ctx.createBiquadFilter();windBp.type="bandpass";windBp.frequency.value=260;windBp.Q.value=2.4;
    const windG=ctx.createGain();windG.gain.value=0.0001;
    windSrc.connect(windBp);windBp.connect(windG);windG.connect(AUD_FONDO);
    windSrc.start();

    // viento en los oídos al correr: sube de volumen y de tono con la velocidad (updAudio)
    const runSrc=ctx.createBufferSource();runSrc.buffer=AUD_NOISE;runSrc.loop=true;
    const runBp=ctx.createBiquadFilter();runBp.type="bandpass";runBp.frequency.value=400;runBp.Q.value=0.8;
    const runG=ctx.createGain();runG.gain.value=0.0001;
    runSrc.connect(runBp);runBp.connect(runG);runG.connect(AUD_MASTER);
    runSrc.start(0,0.7);

    // 3. Zumbido subterráneo del generador y túnel del Refugio PM-01
    const genO1=ctx.createOscillator();genO1.type="sawtooth";genO1.frequency.value=55;
    const genO2=ctx.createOscillator();genO2.type="triangle";genO2.frequency.value=110;
    const genLp=ctx.createBiquadFilter();genLp.type="lowpass";genLp.frequency.value=180;
    const genG=ctx.createGain();genG.gain.value=0.0001;
    genO1.connect(genLp);genO2.connect(genLp);genLp.connect(genG);genG.connect(AUD_FONDO);
    genO1.start();genO2.start();

    const tunSrc=ctx.createBufferSource();tunSrc.buffer=AUD_NOISE;tunSrc.loop=true;
    const tunBp=ctx.createBiquadFilter();tunBp.type="bandpass";tunBp.frequency.value=125;tunBp.Q.value=1.8;
    const tunG=ctx.createGain();tunG.gain.value=0.0001;
    tunSrc.connect(tunBp);tunBp.connect(tunG);tunG.connect(AUD_FONDO);
    tunSrc.start();

    AUD_AMB={rainLp,rainG,windBp,windG,runBp,runG,genG,tunG};
  }catch(e){}
}

function initAudio(){
  try{
    if(!AC){
      const Ctx=window.AudioContext||window.webkitAudioContext;
      if(!Ctx)return;
      AC=new Ctx();
      AUD_MASTER=AC.createGain();
      AUD_MASTER.gain.value=AUD_MUTED?0:AUD_VOL;
      if(typeof AC.createDynamicsCompressor==="function"){
        const comp=AC.createDynamicsCompressor();
        comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=6;
        AUD_MASTER.connect(AUD_SALE=comp);comp.connect(audSordo());
      }else{
        AUD_MASTER.connect(AC.destination);
      }
      AUD_FONDO=AC.createGain();AUD_FONDO.connect(AUD_MASTER);
      if(typeof AC.createBuffer==="function")AUD_NOISE=_mkNoiseBuffer(AC);
      _startAmbient(AC);mueCarga();setTimeout(()=>{try{_armSalida();}catch(e){}},400); // los ecos, listos antes del primer golpe
    }
    if(AC.state==="suspended"&&typeof AC.resume==="function")AC.resume();
  }catch(e){}
}

function tone(f1,f2,dur,type,vol){
  if(!AC||AUD_MUTED)return;
  try{
    const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;
    o.type=type||"square";
    o.frequency.setValueAtTime(Math.max(20,f1),t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);
    g.gain.setValueAtTime(Math.max(0.0001,vol||0.04),t);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);
    g.connect(audSale());
    o.start(t);
    o.stop(t+dur);
  }catch(e){}
}

function _noiseBurst(dur,fFreq,fType,q,vol,fEnd){
  if(!AC||!AUD_NOISE||AUD_MUTED)return;
  try{
    const src=AC.createBufferSource(),flt=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;
    src.buffer=AUD_NOISE;
    flt.type=fType||"bandpass";
    flt.frequency.setValueAtTime(fFreq||900,t);
    if(fEnd)flt.frequency.exponentialRampToValueAtTime(Math.max(40,fEnd),t+dur);
    if(q!=null)flt.Q.value=q;
    g.gain.setValueAtTime(Math.max(0.0001,vol||0.04),t);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    src.connect(flt);flt.connect(g);g.connect(audSale());
    src.start(t,Math.random()*1.2,dur+0.02);
  }catch(e){}
}

const AUD_FALTA=new Set();
// trueno de lejos: crece, rueda y se va, sin golpe al empezar
function _trueno(v){
  if(!AUD_NOISE)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime,E=[[0.5,0.55],[0.9,0.35],[1.5,1],[2.1,0.5],[2.7,0.7],[3.6,0.25],[5.6,0]];
  s.buffer=AUD_NOISE;s.loop=true;f.type="lowpass";f.frequency.setValueAtTime(210,t);f.frequency.linearRampToValueAtTime(85,t+5.6);g.gain.setValueAtTime(0,t);
  for(const [q,k] of E)g.gain.linearRampToValueAtTime(0.09*v*k*(0.8+Math.random()*0.4),t+q);
  s.connect(f);f.connect(g);g.connect(audSale());s.start(t,Math.random()*1.5);s.stop(t+5.7);s.onended=()=>g.disconnect();
}
function sfx(kind,opts){
  if(!AC||AUD_MUTED||efectosMudos)return;
  const o=opts||{},j=0.9+Math.random()*0.2;
  if(o.en){const q=o.en;audDesde(q,()=>sfx(kind,{...o,en:null}));return;} // en: de dónde viene (audio-lugar.js)
  if(muestra(kind,o))return; // hay audio grabado (audio-muestras.js)
  kind=MUE_SIN[kind]||kind;
  switch(kind){
    case"tiza":_noiseBurst(0.04,1300*j,"bandpass",1.2,0.05,600);_noiseBurst(o.dura||0.5,3300*j,"bandpass",1.5,0.032,2200);break; // toca el muro y raspa hacia abajo
    case"step":{
      const z=clamp((o.sprint||0)*CONFIG.carrera.pisada,0,2),v=Math.max(0.25,Math.min(1,o.v||0.6))*(1+0.35*z)*(o.suave??1);
      if(z>0.05)tone(64*j*(1-0.12*z),30,0.085,"sine",0.04*z); // en sprint, un golpe más grave debajo
      if(o.metal){
        tone(115*j,54,0.055,"triangle",0.032*v);
        _noiseBurst(0.045,1650*j,"bandpass",2.6,0.018*v,720);
      }else if(o.indoor){
        tone(92*j,46,0.055,"triangle",0.03*v);
        _noiseBurst(0.04,980*j,"bandpass",1.6,0.015*v,480);
      }else{
        // pisada sobre asfalto mojado: golpe sordo + salpicadura corta
        tone(88*j,42,0.06,"sine",0.032*v);
        _noiseBurst(0.065,2400*j,"bandpass",1.1,0.024*v,950);
      }
      break;
    }
    case"radio": // se abre el canal: clic y un soplo corto de estática
      _noiseBurst(0.02,3200,"highpass",0.7,0.03);
      _noiseBurst(0.22,1900*j,"bandpass",1.4,0.014,1300);
      break;
    case"land":{
      const k=Math.min(1.2,Math.max(0.3,(o.imp||6)/11));
      tone(125*j,36,0.14,"sine",0.075*k);
      _noiseBurst(0.11,o.indoor?750:1550,"lowpass",0.9,0.05*k,240);
      break;
    }
    case"jump":
      tone(160*j,310*j,0.09,"triangle",0.032);
      _noiseBurst(0.085,780,"bandpass",1.3,0.024,1400);
      break;
    case"doubleJump":
      tone(240*j,540*j,0.11,"triangle",0.038);
      _noiseBurst(0.11,1200,"bandpass",1.8,0.028,2400);
      break;
    case"wallJump":
      tone(210*j,460*j,0.1,"triangle",0.04);
      _noiseBurst(0.08,1100,"bandpass",1.5,0.032,450);
      break;
    case"slide":
      _noiseBurst(0.24,1400*j,"bandpass",1.1,0.042,420);
      tone(140,68,0.16,"triangle",0.026);
      break;
    case"skid":
      _noiseBurst(0.19,1750*j,"bandpass",1.6,0.036,520);
      break;
    case"cut":
      _noiseBurst(0.09,1500*j,"bandpass",1.8,0.028,580);
      break;
    case"shoot":
      _noiseBurst(0.048,2600*j,"highpass",0.8,0.045,820);
      tone(620*j,175,0.075,"triangle",0.042);
      break;
    case"recoge":
      tone(660*j,880*j,0.05,"triangle",0.03);
      _noiseBurst(0.04,2600,"bandpass",2,0.03,1800);
      break;
    case"clava":{const v=o.v??1;
      _noiseBurst(0.05,1500*j,"bandpass",1.6,0.05*v,500);
      tone(180*j,80,0.05,"triangle",0.03*v);
      break;}
    case"plaf":
      _noiseBurst(0.07,900*j,"lowpass",0.9,0.05*(o.v??1),260);
      break;
    case"pulse":
      tone(175,38,0.34,"sawtooth",0.055);
      _noiseBurst(0.26,950,"bandpass",2.2,0.045,180);
      break;
    case"dog":
      tone(370*j,245*j,0.085,"sawtooth",0.04);
      audLuego(()=>tone(430*j,270*j,0.09,"sawtooth",0.036),75);
      break;
    case"hit":
      tone((o.boss?140:210)*j,75,0.065,"triangle",0.038);
      _noiseBurst(0.045,1200,"bandpass",1.4,0.024,420);
      break;
    // el Ariete (v: lo que se oye según la distancia)
    case"clang":{const v=o.v??1;tone(1180*j,760,0.16,"square",0.02*v);tone(2330*j,1900,0.22,"triangle",0.028*v);_noiseBurst(0.05,4200,"highpass",1,0.05*v);break;}
    case"tanque":{const v=o.v??1;tone(310*j,150,0.2,"triangle",0.07*v);tone(640*j,520,0.12,"sine",0.04*v);_noiseBurst(0.16,3000,"bandpass",0.9,0.05*v,1200);break;}
    case"silbato":{const v=o.v??1;tone(620,1750,0.95,"sine",0.05*v);tone(930,2600,0.95,"triangle",0.022*v);_noiseBurst(1.05,2400,"bandpass",1.2,0.05*v,5200);break;}
    case"pistonazo":{const v=o.v??1;tone(150*j,32,0.22,"square",0.07*v);_noiseBurst(0.28,3600,"highpass",0.7,0.07*v,900);break;}
    case"martillazo":{const v=o.v??1;tone(72,24,0.7,"sine",0.2*v);tone(210*j,60,0.3,"sawtooth",0.06*v);_noiseBurst(0.5,520,"lowpass",0.8,0.16*v,70);break;}
    case"pisada":{const v=o.v??1;tone(58*j,26,0.2,"sine",0.16*v);tone(420*j,180,0.06,"square",0.012*v);_noiseBurst(0.12,420,"lowpass",0.9,0.07*v,120);break;}
    case"escombro":{const v=o.v??1;_noiseBurst(0.7,260,"lowpass",0.9,0.14*v,700);tone(52,90,0.6,"sawtooth",0.04*v);break;}
    case"gas":_noiseBurst(1.5,5200,"highpass",0.6,0.07*(o.v??1),1800);break;
    case"ruge":{const v=o.v??1;tone(98,46,1.3,"sawtooth",0.1*v);tone(147*j,61,1.1,"square",0.035*v);_noiseBurst(1.2,900,"bandpass",0.8,0.08*v,220);break;}
    // el Sudario: muchas máscaras que respiran a la vez, plástico que cruje y el grito en coro
    case"mascaras":{const v=o.v??1;for(let i=0;i<3;i++)audLuego(()=>_noiseBurst(0.9+i*0.2,(o.sale?700:1500)+i*260,"bandpass",2.2,0.03*v,(o.sale?420:2300)+i*200),i*130);tone(64*j,58,1,"sine",0.02*v);break;}
    case"plastico":{const v=o.v??1;for(let i=0;i<5;i++)audLuego(()=>_noiseBurst(0.04+Math.random()*0.05,3800+Math.random()*2600,"highpass",1,0.035*v),i*45+Math.random()*60);break;}
    case"inhalan":{const v=o.v??1;_noiseBurst(1.5,500,"bandpass",1.6,0.12*v,3400);_noiseBurst(1.45,900,"bandpass",3,0.08*v,4600);tone(90,310,1.5,"sine",0.05*v);tone(134,466,1.5,"triangle",0.03*v);break;}
    case"coro":{const v=o.v??1;for(const f of [196,233,277,311,415])tone(f*j,f*0.82,1.6,"sawtooth",0.024*v);tone(98,70,1.6,"square",0.03*v);_noiseBurst(1.6,1900,"bandpass",0.9,0.08*v,700);break;}
    // el Tendido: zumbido de transformador, arcos eléctricos y postes que crujen
    case"zumbido":{const v=o.v??1,d=o.d||1.2;tone(100,100,d,"sawtooth",0.022*v);tone(50,50,d,"square",0.018*v);tone(150*j,150*j,d,"sine",0.012*v);break;}
    case"chispa":{const v=o.v??1;for(let i=0;i<4;i++)audLuego(()=>_noiseBurst(0.03+Math.random()*0.06,6000,"highpass",0.5,0.07*v,2500),i*40+Math.random()*50);tone(1800*j,300,0.12,"square",0.03*v);break;}
    case"trepachispa":{const v=o.v??1,d=o.d||1.3;tone(90,620,d,"sawtooth",0.02*v);tone(95*j,1240,d,"square",0.008*v);for(let i=0;i<9;i++)audLuego(()=>_noiseBurst(0.04,3000+i*500,"highpass",0.6,(0.02+0.006*i)*v,2500),i*d*105);break;} // la chispa sube por los cuernos
    case"arrullo":{const v=o.v??1;[330,294,247].forEach((f,i)=>audLuego(()=>{tone(f,f*0.99,0.9,"sine",0.028*v);tone(f*1.006,f,0.9,"sine",0.018*v);},i*620));break;} // tararea dormido
    case"madera":{const v=o.v??1;tone(130*j,60,0.18,"triangle",0.08*v);_noiseBurst(0.1,900,"bandpass",1.4,0.05*v,300);break;}
    // el Ahogado: agua negra, burbujas y la tapa de fierro
    case"burbujas":{const v=o.v??1;for(let i=0;i<7;i++)audLuego(()=>tone(180+Math.random()*260,400+Math.random()*400,0.06,"sine",0.03*v),i*70+Math.random()*60);_noiseBurst(0.6,500,"lowpass",0.7,0.05*v,200);break;}
    case"charco":{const v=o.v??1;_noiseBurst(0.08,2300*j,"bandpass",0.8,0.05*v,700);_noiseBurst(0.2,5200*j,"bandpass",0.7,0.017*v,2100);tone(190*j,65,0.07,"sine",0.026*v);break;} // pisada en un charco: plaf corto y gotas que caen
    case"chapoteo":{const v=o.v??1;_noiseBurst(0.35,1200,"bandpass",0.6,0.1*v,300);tone(90*j,40,0.25,"sine",0.06*v);break;}
    case"tapa":{const v=o.v??1;tone(410*j,395*j,0.5,"triangle",0.05*v);tone(1130*j,1100*j,0.35,"sine",0.025*v);_noiseBurst(0.08,3000,"bandpass",1,0.06*v,900);break;}
    case"gorgoteo":{const v=o.v??1;tone(70,45,1.1,"sawtooth",0.07*v);for(let i=0;i<6;i++)audLuego(()=>tone(110+Math.random()*90,60,0.1,"square",0.03*v),i*120);_noiseBurst(1,420,"lowpass",1.2,0.08*v,160);break;}
    // Pesadillas (js/juego/pesadillas-vista.js): sus avisos
    case"frenazo":{const v=o.v??1;tone(1650*j,980,0.95,"sawtooth",0.022*v);tone(2480*j,1500,0.9,"triangle",0.02*v);_noiseBurst(0.95,3100,"bandpass",6,0.07*v,1700);tone(70,48,0.9,"sine",0.06*v);break;}
    case"valvula":{const v=o.v??1;_noiseBurst(1.45,2200,"bandpass",5,0.06*v,6200);tone(1500*j,3100,1.4,"sine",0.016*v);break;}
    case"grito":{const v=o.v??1;for(const f of [420,560,633])tone(f*j,f*1.9,0.55,"sawtooth",0.034*v);audLuego(()=>{for(const f of [800,1064,1203])tone(f*j,f*0.55,1.1,"sawtooth",0.03*v);},480);_noiseBurst(1.6,1500,"bandpass",1.4,0.09*v,2900);break;}
    case"yeso":{const v=o.v??1;for(let i=0;i<8;i++)audLuego(()=>_noiseBurst(0.05+Math.random()*0.08,1500+Math.random()*1800,"bandpass",1.5,0.045*v,700),i*110+Math.random()*80);tone(95*j,70,0.5,"sawtooth",0.02*v);break;}
    case"cadena":{const v=o.v??1;for(let i=0;i<9;i++)audLuego(()=>{tone(2100+Math.random()*900,1700,0.05,"triangle",0.016*v);_noiseBurst(0.03,5200,"highpass",1,0.03*v);},i*62+Math.random()*24);break;}
    case"cruje":{const v=o.v??1;for(let i=0;i<5;i++)audLuego(()=>tone(240+Math.random()*320,120,0.035,"square",0.03*v),i*55+Math.random()*30);_noiseBurst(0.25,700,"bandpass",2,0.05*v,260);break;}
    case"grunido":{const v=o.v??1;tone(92*j,58,0.55,"sawtooth",0.06*v);tone(61*j,44,0.6,"square",0.03*v);_noiseBurst(0.5,480,"bandpass",2.2,0.08*v,230);break;}
    case"aleteo":{const v=o.v??1;for(let i=0;i<14;i++)audLuego(()=>_noiseBurst(0.025,2400+Math.random()*2600,"bandpass",1.2,0.03*v),i*38+Math.random()*22);break;}
    case"monedas":{const v=o.v??1;for(let i=0;i<7;i++)audLuego(()=>{const f=3200+Math.random()*2600;tone(f,f*0.97,0.09,"triangle",0.022*v);},i*85+Math.random()*55);break;}
    // El Atrasado: su reloj y la mordida
    case"tictac":{const v=o.v??1;_noiseBurst(0.014,o.tac?3300:4700,"bandpass",5,0.11*v);tone(o.tac?1500:2150,o.tac?1100:1700,0.022,"square",0.022*v);tone(o.tac?410:560,300,0.035,"triangle",0.03*v);break;}
    case"mordisco":{const v=o.v??1;tone(170*j,62,0.1,"triangle",0.09*v);for(let i=0;i<4;i++)audLuego(()=>{tone(900+Math.random()*700,520,0.02,"square",0.026*v);_noiseBurst(0.02,2600,"bandpass",2,0.06*v,1200);},i*11);break;}
    case"hurt":
      tone(118,40,0.22,"sawtooth",0.065);
      _noiseBurst(0.14,420,"lowpass",1.0,0.05,120);
      break;
    case"boom":{const v=o.v??1;
      tone(92,28,0.38,"sawtooth",0.07*v);
      _noiseBurst(0.32,680,"lowpass",0.7,0.065*v,110);
      break;}
    case"interact":
      tone(520,760,0.065,"triangle",0.026*(o.v??1));
      break;
    case"drip":
      tone(920*j,1360*j,0.07,"sine",0.018*(o.v??1));
      break;
    case"trueno":_trueno(o.v??1);break;
    case"rayo": // el que cae al lado: estalla y después rueda
      _noiseBurst(0.35,2600,"lowpass",0.5,0.16*(o.v??1),180);tone(64,30,1.2,"sine",0.045*(o.v??1));_trueno(o.v??1);
      break;
    default:{const f=PES_SFX[kind];if(f)f(o.v??1);else if(!AUD_FALTA.has(kind)){AUD_FALTA.add(kind);console.warn("sonido sin hacer: "+kind);}} // los de las criaturas grandes también sirven aquí. Uno sin hacer se calla y avisa: antes sonaba un pitido
  }
}

function updAudio(dt){
  if(!AC||!AUD_AMB)return;
  updEco(dt);audLugares();updMusica(dt);
  if(started)try{_startMusica();_applyMusica();}catch(e){}
  AUD_T+=dt;
  const active=(typeof started!=="undefined"&&started)&&!(typeof paused!=="undefined"&&paused);
  const underground=typeof escenas!=="undefined"&&escenas?.current==="metro-pm01";
  const indoor=typeof inInt!=="undefined"&&!!inInt;
  const zone=underground&&escenas?.metroBase?escenas.metroBase.zone:"surface";
  const t=AC.currentTime;
  const fade=(active?1:0.25)*(updMuestras(dt)?0.0001:1); // con ambientes grabados, los de código callan
  const rainVol=underground||!CONFIG.mundo.lluvia?0.0001:(indoor?0.022:0.068)*fade;
  const rainCut=indoor?520:2350;
  const windVol=underground?0.0001:(indoor?0.006:(0.024+0.014*Math.sin(AUD_T*0.27)))*fade;
  const genVol=underground?(zone==="base"?0.036:0.014)*fade:0.0001;
  const tunVol=underground?(zone==="base"?0.018:0.038)*fade:0.0001;
  try{
    AUD_AMB.rainG.gain.setTargetAtTime(rainVol,t,0.22);
    AUD_AMB.rainLp.frequency.setTargetAtTime(rainCut,t,0.18);
    AUD_AMB.windG.gain.setTargetAtTime(windVol,t,0.3);
    AUD_AMB.windBp.frequency.setTargetAtTime(240+110*Math.sin(AUD_T*0.19),t,0.35);
    const vel=active&&typeof st!=="undefined"&&!st.inmovil?Math.hypot(st.vx,st.vz,st.onGround?0:st.vy*0.6):0,u=clamp((vel-4.5)/7,0,1.4);
    AUD_AMB.runG.gain.setTargetAtTime(Math.max(0.0001,CONFIG.carrera.viento*Math.pow(u,1.6)*(0.85+0.15*Math.sin(AUD_T*2.3))),t,0.16);
    AUD_AMB.runBp.frequency.setTargetAtTime(380+620*u+60*Math.sin(AUD_T*1.7),t,0.2);
    AUD_AMB.genG.gain.setTargetAtTime(genVol,t,0.25);
    AUD_AMB.tunG.gain.setTargetAtTime(tunVol,t,0.25);
  }catch(e){}
  if(active&&!AUD_MUTED){
    AUD_EV_T-=dt;
    if(AUD_EV_T<=0){
      if(underground){
        if(zone!=="base"){const a=Math.random()*6.283,r=4+Math.random()*9;sfxEn("drip",{x:st.x+Math.cos(a)*r,z:st.z+Math.sin(a)*r},40,1.4);}
        AUD_EV_T=6+Math.random()*9;
      }else{
        if(rain.visible&&!indoor&&Math.random()<0.65)cieloRayo(); // primero se ve en las nubes y después se oye, de ese lado
        AUD_EV_T=18+Math.random()*22;
      }
    }
  }
}
