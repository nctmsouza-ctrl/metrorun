/* Metrorunners · js/core/audio.js — motor de audio procedural (ambiente dinámico + efectos + volumen).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Sonido ================= */
let AC=null,AUD_MASTER=null,AUD_NOISE=null,AUD_AMB=null;
let AUD_VOL=0.75,AUD_MUTED=false,AUD_T=0,AUD_EV_T=9;
try{
  const sv=localStorage.getItem("cv_vol");
  if(sv!==null){const v=parseFloat(sv);if(Number.isFinite(v))AUD_VOL=Math.max(0,Math.min(1,v));}
  AUD_MUTED=localStorage.getItem("cv_mute")==="1";
}catch(e){}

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
    rainSrc.connect(rainHp);rainHp.connect(rainLp);rainLp.connect(rainG);rainG.connect(AUD_MASTER);
    rainSrc.start();

    // 2. Viento callejero nocturno (banda baja modulada)
    const windSrc=ctx.createBufferSource();windSrc.buffer=AUD_NOISE;windSrc.loop=true;
    const windBp=ctx.createBiquadFilter();windBp.type="bandpass";windBp.frequency.value=260;windBp.Q.value=2.4;
    const windG=ctx.createGain();windG.gain.value=0.0001;
    windSrc.connect(windBp);windBp.connect(windG);windG.connect(AUD_MASTER);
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
    genO1.connect(genLp);genO2.connect(genLp);genLp.connect(genG);genG.connect(AUD_MASTER);
    genO1.start();genO2.start();

    const tunSrc=ctx.createBufferSource();tunSrc.buffer=AUD_NOISE;tunSrc.loop=true;
    const tunBp=ctx.createBiquadFilter();tunBp.type="bandpass";tunBp.frequency.value=125;tunBp.Q.value=1.8;
    const tunG=ctx.createGain();tunG.gain.value=0.0001;
    tunSrc.connect(tunBp);tunBp.connect(tunG);tunG.connect(AUD_MASTER);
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
        AUD_MASTER.connect(comp);comp.connect(AC.destination);
      }else{
        AUD_MASTER.connect(AC.destination);
      }
      if(typeof AC.createBuffer==="function")AUD_NOISE=_mkNoiseBuffer(AC);
      _startAmbient(AC);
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
    g.connect(AUD_MASTER||AC.destination);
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
    src.connect(flt);flt.connect(g);g.connect(AUD_MASTER||AC.destination);
    src.start(t,Math.random()*1.2,dur+0.02);
  }catch(e){}
}

function sfx(kind,opts){
  if(!AC||AUD_MUTED||efectosMudos)return;
  const o=opts||{},j=0.9+Math.random()*0.2;
  switch(kind){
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
    case"clava":
      _noiseBurst(0.05,1500*j,"bandpass",1.6,0.05,500);
      tone(180*j,80,0.05,"triangle",0.03);
      break;
    case"plaf":
      _noiseBurst(0.07,900*j,"lowpass",0.9,0.05,260);
      break;
    case"pulse":
      tone(175,38,0.34,"sawtooth",0.055);
      _noiseBurst(0.26,950,"bandpass",2.2,0.045,180);
      break;
    case"dog":
      tone(370*j,245*j,0.085,"sawtooth",0.04);
      setTimeout(()=>tone(430*j,270*j,0.09,"sawtooth",0.036),75);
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
    case"mascaras":{const v=o.v??1;for(let i=0;i<3;i++)setTimeout(()=>_noiseBurst(0.9+i*0.2,(o.sale?700:1500)+i*260,"bandpass",2.2,0.03*v,(o.sale?420:2300)+i*200),i*130);tone(64*j,58,1,"sine",0.02*v);break;}
    case"plastico":{const v=o.v??1;for(let i=0;i<5;i++)setTimeout(()=>_noiseBurst(0.04+Math.random()*0.05,3800+Math.random()*2600,"highpass",1,0.035*v),i*45+Math.random()*60);break;}
    case"inhalan":{const v=o.v??1;_noiseBurst(1.5,500,"bandpass",1.6,0.12*v,3400);_noiseBurst(1.45,900,"bandpass",3,0.08*v,4600);tone(90,310,1.5,"sine",0.05*v);tone(134,466,1.5,"triangle",0.03*v);break;}
    case"coro":{const v=o.v??1;for(const f of [196,233,277,311,415])tone(f*j,f*0.82,1.6,"sawtooth",0.024*v);tone(98,70,1.6,"square",0.03*v);_noiseBurst(1.6,1900,"bandpass",0.9,0.08*v,700);break;}
    // el Tendido: zumbido de transformador, arcos eléctricos y postes que crujen
    case"zumbido":{const v=o.v??1,d=o.d||1.2;tone(100,100,d,"sawtooth",0.022*v);tone(50,50,d,"square",0.018*v);tone(150*j,150*j,d,"sine",0.012*v);break;}
    case"chispa":{const v=o.v??1;for(let i=0;i<4;i++)setTimeout(()=>_noiseBurst(0.03+Math.random()*0.06,6000,"highpass",0.5,0.07*v,2500),i*40+Math.random()*50);tone(1800*j,300,0.12,"square",0.03*v);break;}
    case"trepachispa":{const v=o.v??1,d=o.d||1.3;tone(90,620,d,"sawtooth",0.02*v);tone(95*j,1240,d,"square",0.008*v);for(let i=0;i<9;i++)setTimeout(()=>_noiseBurst(0.04,3000+i*500,"highpass",0.6,(0.02+0.006*i)*v,2500),i*d*105);break;} // la chispa sube por los cuernos
    case"arrullo":{const v=o.v??1;[330,294,247].forEach((f,i)=>setTimeout(()=>{tone(f,f*0.99,0.9,"sine",0.028*v);tone(f*1.006,f,0.9,"sine",0.018*v);},i*620));break;} // tararea dormido
    case"madera":{const v=o.v??1;tone(130*j,60,0.18,"triangle",0.08*v);_noiseBurst(0.1,900,"bandpass",1.4,0.05*v,300);break;}
    // el Ahogado: agua negra, burbujas y la tapa de fierro
    case"burbujas":{const v=o.v??1;for(let i=0;i<7;i++)setTimeout(()=>tone(180+Math.random()*260,400+Math.random()*400,0.06,"sine",0.03*v),i*70+Math.random()*60);_noiseBurst(0.6,500,"lowpass",0.7,0.05*v,200);break;}
    case"chapoteo":{const v=o.v??1;_noiseBurst(0.35,1200,"bandpass",0.6,0.1*v,300);tone(90*j,40,0.25,"sine",0.06*v);break;}
    case"tapa":{const v=o.v??1;tone(410*j,395*j,0.5,"triangle",0.05*v);tone(1130*j,1100*j,0.35,"sine",0.025*v);_noiseBurst(0.08,3000,"bandpass",1,0.06*v,900);break;}
    case"gorgoteo":{const v=o.v??1;tone(70,45,1.1,"sawtooth",0.07*v);for(let i=0;i<6;i++)setTimeout(()=>tone(110+Math.random()*90,60,0.1,"square",0.03*v),i*120);_noiseBurst(1,420,"lowpass",1.2,0.08*v,160);break;}
    // Pesadillas (js/juego/pesadillas-vista.js): sus avisos
    case"frenazo":{const v=o.v??1;tone(1650*j,980,0.95,"sawtooth",0.022*v);tone(2480*j,1500,0.9,"triangle",0.02*v);_noiseBurst(0.95,3100,"bandpass",6,0.07*v,1700);tone(70,48,0.9,"sine",0.06*v);break;}
    case"valvula":{const v=o.v??1;_noiseBurst(1.45,2200,"bandpass",5,0.06*v,6200);tone(1500*j,3100,1.4,"sine",0.016*v);break;}
    case"grito":{const v=o.v??1;for(const f of [420,560,633])tone(f*j,f*1.9,0.55,"sawtooth",0.034*v);setTimeout(()=>{for(const f of [800,1064,1203])tone(f*j,f*0.55,1.1,"sawtooth",0.03*v);},480);_noiseBurst(1.6,1500,"bandpass",1.4,0.09*v,2900);break;}
    case"yeso":{const v=o.v??1;for(let i=0;i<8;i++)setTimeout(()=>_noiseBurst(0.05+Math.random()*0.08,1500+Math.random()*1800,"bandpass",1.5,0.045*v,700),i*110+Math.random()*80);tone(95*j,70,0.5,"sawtooth",0.02*v);break;}
    case"cruje":{const v=o.v??1;for(let i=0;i<5;i++)setTimeout(()=>tone(240+Math.random()*320,120,0.035,"square",0.03*v),i*55+Math.random()*30);_noiseBurst(0.25,700,"bandpass",2,0.05*v,260);break;}
    case"grunido":{const v=o.v??1;tone(92*j,58,0.55,"sawtooth",0.06*v);tone(61*j,44,0.6,"square",0.03*v);_noiseBurst(0.5,480,"bandpass",2.2,0.08*v,230);break;}
    case"aleteo":{const v=o.v??1;for(let i=0;i<14;i++)setTimeout(()=>_noiseBurst(0.025,2400+Math.random()*2600,"bandpass",1.2,0.03*v),i*38+Math.random()*22);break;}
    case"monedas":{const v=o.v??1;for(let i=0;i<7;i++)setTimeout(()=>{const f=3200+Math.random()*2600;tone(f,f*0.97,0.09,"triangle",0.022*v);},i*85+Math.random()*55);break;}
    case"hurt":
      tone(118,40,0.22,"sawtooth",0.065);
      _noiseBurst(0.14,420,"lowpass",1.0,0.05,120);
      break;
    case"boom":
      tone(92,28,0.38,"sawtooth",0.07);
      _noiseBurst(0.32,680,"lowpass",0.7,0.065,110);
      break;
    case"interact":
      tone(520,760,0.065,"triangle",0.026);
      break;
    case"drip":
      tone(920*j,1360*j,0.07,"sine",0.018);
      break;
    case"thunder":
      _noiseBurst(1.6,155,"lowpass",0.6,0.06,55);
      tone(64,30,1.2,"sine",0.045);
      break;
    default:
      tone(340,220,0.08,"triangle",0.03);
  }
}

/* ---- armas: cada una con su disparo, su recarga y su mecanismo, armados por capas ----
   capa de ruido: ["r", retardo, duración, frecuencia, filtro, Q, volumen, frecuencia final]
   capa de tono:  ["t", retardo, frecuencia inicial, final, duración, onda, volumen] */
const SFX_ARMA={
  tubo:{saca:[["t",0,900,620,0.12,"triangle",0.03]],tiro:[["r",0.03,0.17,700,"bandpass",1.2,0.09,1900]],
    pega:[["t",0,780,690,0.3,"triangle",0.07],["t",0,1340,1270,0.2,"sine",0.04],["t",0,120,45,0.1,"sine",0.16],["r",0,0.06,1400,"bandpass",1,0.12,400]]},
  pistol:{tiro:[["r",0,0.035,3200,"highpass",0.7,0.2,1400],["r",0,0.13,1500,"lowpass",0.8,0.3,220],["t",0,210,58,0.09,"triangle",0.2],["r",0.07,0.2,620,"lowpass",0.6,0.07,160]],
    recarga:[["r",0.08,0.04,2400,"bandpass",4,0.08,1600],["t",0.08,420,260,0.04,"square",0.02],["r",0.62,0.05,1700,"bandpass",3,0.11,900],["r",0.9,0.05,3000,"bandpass",4,0.1,1800]]},
  subfusil:{tiro:[["r",0,0.025,3600,"highpass",0.7,0.13,1800],["r",0,0.075,1800,"lowpass",0.9,0.21,320],["t",0,250,80,0.055,"triangle",0.13]],
    recarga:[["r",0.1,0.05,2000,"bandpass",4,0.09,1300],["r",0.8,0.06,1500,"bandpass",3,0.12,800],["r",1.25,0.04,2800,"bandpass",4,0.1,1900],["r",1.38,0.05,2200,"bandpass",4,0.11,1400]]},
  arco:{tensa:[["t",0,95,190,0.5,"triangle",0.02],["r",0,0.5,480,"bandpass",7,0.05,900]],tiro:[["t",0,210,92,0.16,"triangle",0.14],["r",0,0.05,1100,"bandpass",2,0.11,500],["r",0.03,0.22,2600,"bandpass",2.5,0.05,1100]],
    recarga:[["r",0.05,0.09,2300,"bandpass",3,0.04,1500],["r",0.38,0.03,1900,"bandpass",5,0.06,1400]]},
  bombeo:{tiro:[["r",0,0.05,2600,"highpass",0.6,0.22,900],["r",0,0.3,1100,"lowpass",0.7,0.42,120],["t",0,130,34,0.22,"sine",0.34],["r",0.14,0.4,420,"lowpass",0.6,0.1,100],
      ["r",0.38,0.07,1700,"bandpass",3,0.14,900],["r",0.54,0.07,2300,"bandpass",3,0.15,1300]],
    recarga:[["r",0.22,0.05,1500,"bandpass",4,0.1,900],["t",0.27,330,210,0.04,"square",0.018]],cierra:[["r",0.02,0.07,1700,"bandpass",3,0.14,900],["r",0.17,0.07,2300,"bandpass",3,0.15,1300]]},
  clavadora:{tiro:[["r",0,0.03,2900,"bandpass",1.4,0.17,1500],["t",0,330,120,0.045,"square",0.05],["r",0.03,0.11,5200,"highpass",0.8,0.06,3600]],
    recarga:[["r",0.1,0.28,5400,"highpass",0.8,0.05,3000],["r",0.8,0.06,1300,"bandpass",3,0.12,800],["r",1.5,0.05,2100,"bandpass",4,0.1,1300]]},
  fusil:{tiro:[["r",0,0.035,4200,"highpass",0.6,0.22,1800],["r",0,0.14,1700,"lowpass",0.8,0.34,200],["t",0,180,46,0.1,"triangle",0.24],["r",0.08,0.26,560,"lowpass",0.6,0.08,140]],
    recarga:[["r",0.12,0.05,1800,"bandpass",4,0.1,1100],["r",1.0,0.07,1300,"bandpass",3,0.14,700],["r",1.6,0.05,2400,"bandpass",4,0.12,1500],["r",1.76,0.06,1900,"bandpass",4,0.14,1100]]},
  dardosCorta:{tiro:[["r",0,0.07,3800,"bandpass",1,0.11,1500],["t",0,480,170,0.05,"sine",0.05]],recarga:[["r",0.2,0.04,2100,"bandpass",5,0.07,1500],["r",0.75,0.05,1500,"bandpass",4,0.09,900]]},
  cerrojo:{tiro:[["r",0,0.05,3800,"highpass",0.6,0.26,1300],["r",0,0.34,1300,"lowpass",0.7,0.46,110],["t",0,150,30,0.24,"sine",0.38],["r",0.2,0.75,380,"lowpass",0.6,0.12,80],
      ["r",0.52,0.05,2500,"bandpass",5,0.12,1900],["r",0.66,0.06,1500,"bandpass",4,0.11,900],["r",0.84,0.06,2000,"bandpass",4,0.12,1200]],
    recarga:[["r",0.2,0.05,1800,"bandpass",5,0.09,1300],["t",0.3,520,380,0.03,"square",0.015]],cierra:[["r",0.05,0.06,1500,"bandpass",4,0.11,900],["r",0.2,0.06,2100,"bandpass",4,0.13,1300]]},
  dardosLarga:{tiro:[["r",0,0.12,2900,"bandpass",0.9,0.15,900],["t",0,320,90,0.08,"sine",0.1]],recarga:[["r",0.2,0.05,1700,"bandpass",5,0.08,1200],["r",0.6,0.2,4600,"highpass",0.8,0.035,3200],["r",1.15,0.06,1300,"bandpass",4,0.11,800]]},
  recortada:{tiro:[["r",0,0.05,2200,"highpass",0.6,0.22,800],["r",0,0.36,900,"lowpass",0.7,0.46,95],["t",0,115,28,0.26,"sine",0.38],["r",0.16,0.45,340,"lowpass",0.6,0.11,85]],
    recarga:[["r",0.08,0.06,1500,"bandpass",3,0.13,800],["t",0.28,1500,1150,0.07,"sine",0.025],["t",0.34,1650,1250,0.07,"sine",0.022],["r",0.75,0.05,1100,"bandpass",4,0.09,700],["r",0.92,0.05,1150,"bandpass",4,0.09,700],["r",1.42,0.07,1800,"bandpass",3,0.16,900]]},
  marcadora:{tiro:[["r",0,0.045,1500,"bandpass",1.3,0.15,600],["t",0,260,110,0.04,"sine",0.1]],recarga:[["r",0.2,1.1,2600,"bandpass",2.5,0.05,3400],["r",1.6,0.2,5000,"highpass",0.8,0.04,3000],["r",2.1,0.05,1500,"bandpass",4,0.09,900]]}
};
// filo, golpe seco, golpe pesado; revólver, .22, ballesta, bengalas y lanzables (cae: toca el suelo · arde: se repite mientras dura · estalla: fuegos)
Object.assign(SFX_ARMA,{
  machete:{saca:[["r",0,0.16,3400,"bandpass",5,0.05,5200],["t",0.02,2300,2900,0.14,"sine",0.016]],tiro:[["r",0.01,0.12,1500,"bandpass",1.4,0.09,3600]],
    pega:[["r",0,0.05,3000,"bandpass",1.2,0.13,900],["r",0.01,0.1,700,"lowpass",0.9,0.17,180],["t",0,170,60,0.07,"sine",0.12]]},
  baston:{saca:[["r",0,0.05,2600,"bandpass",4,0.07,1800],["r",0.06,0.05,3100,"bandpass",5,0.09,2200],["t",0.06,1500,1100,0.06,"triangle",0.025]],tiro:[["r",0.02,0.12,1100,"bandpass",1.3,0.08,2600]],
    pega:[["t",0,240,95,0.08,"triangle",0.14],["r",0,0.045,1700,"bandpass",1.2,0.13,600],["t",0,960,880,0.1,"sine",0.02]]},
  hacha:{saca:[["r",0,0.1,900,"bandpass",2,0.07,1500],["t",0.03,620,540,0.12,"triangle",0.02]],tiro:[["r",0.1,0.26,480,"bandpass",1.2,0.12,1500]],
    pega:[["r",0,0.06,2200,"bandpass",1,0.17,500],["r",0.01,0.2,520,"lowpass",0.8,0.28,110],["t",0,130,40,0.16,"sine",0.26],["t",0,1150,1080,0.16,"sine",0.025]]},
  barra:{saca:[["t",0,540,470,0.22,"triangle",0.035],["r",0,0.07,1100,"bandpass",2,0.06,1600]],tiro:[["r",0.08,0.24,420,"bandpass",1.2,0.11,1300]],
    pega:[["t",0,520,470,0.42,"triangle",0.08],["t",0,1290,1220,0.3,"sine",0.04],["t",0,110,38,0.14,"sine",0.24],["r",0,0.08,1100,"bandpass",0.9,0.17,280]]},
  almadena:{saca:[["r",0,0.16,600,"bandpass",2,0.08,900],["t",0.05,300,230,0.14,"triangle",0.03]],tiro:[["r",0.16,0.36,300,"bandpass",1.1,0.15,900]],
    pega:[["t",0,95,26,0.34,"sine",0.42],["r",0,0.3,380,"lowpass",0.8,0.4,70],["r",0.01,0.08,1500,"bandpass",0.9,0.16,400],["r",0.1,0.4,1800,"bandpass",0.7,0.045,600]]},
  revolver:{tiro:[["r",0,0.045,3000,"highpass",0.7,0.23,1200],["r",0,0.19,1250,"lowpass",0.8,0.36,170],["t",0,175,44,0.13,"triangle",0.26],["r",0.09,0.3,520,"lowpass",0.6,0.08,130],["t",0.2,1400,1150,0.03,"square",0.012]],
    recarga:[["r",0.12,0.035,2300,"bandpass",5,0.08,1600],["t",0.14,760,600,0.04,"triangle",0.025],["r",0.4,0.03,2800,"bandpass",6,0.06,2000]],
    cierra:[["r",0.02,0.1,2600,"bandpass",6,0.05,3400],["r",0.16,0.05,1500,"bandpass",3,0.15,800],["t",0.16,360,220,0.05,"square",0.02]]},
  pistBengala:{tiro:[["r",0,0.06,1100,"lowpass",0.8,0.3,240],["t",0,190,60,0.1,"triangle",0.18],["r",0.03,0.7,3800,"bandpass",0.9,0.12,1600]],
    recarga:[["r",0.15,0.06,1500,"bandpass",4,0.11,900],["r",0.7,0.05,1100,"bandpass",4,0.09,700],["r",1.15,0.06,1600,"bandpass",3,0.14,900]],cae:[["r",0,0.5,4200,"highpass",0.7,0.14,2600],["t",0,140,60,0.08,"sine",0.1]]},
  carabina:{tiro:[["r",0,0.025,4200,"highpass",0.8,0.07,2600],["r",0,0.055,2100,"bandpass",0.9,0.1,700],["t",0,330,130,0.04,"triangle",0.05],["r",0.045,0.025,3000,"bandpass",5,0.035,2100]],
    recarga:[["r",0.1,0.04,2200,"bandpass",5,0.08,1500],["r",0.85,0.05,1700,"bandpass",4,0.1,1000],["r",1.2,0.045,2900,"bandpass",5,0.09,1900]]},
  ballesta:{tiro:[["t",0,150,58,0.12,"triangle",0.2],["r",0,0.05,1500,"bandpass",1.6,0.16,500],["r",0.02,0.2,2800,"bandpass",2.5,0.05,1200],["t",0.03,330,300,0.16,"sine",0.025]],
    recarga:[["r",0.2,0.9,420,"bandpass",6,0.06,900],["t",0.2,80,150,0.9,"triangle",0.025],["r",1.15,0.04,1900,"bandpass",5,0.13,1200],["r",1.9,0.07,2300,"bandpass",3,0.05,1500],["r",2.3,0.03,1600,"bandpass",5,0.07,1100]]},
  molotov:{saca:[["t",0,2100,1900,0.09,"sine",0.02],["r",0.08,0.22,3000,"bandpass",1,0.05,1500]],tiro:[["r",0.04,0.2,800,"bandpass",1.1,0.1,2000]],
    cae:[["r",0,0.07,5200,"highpass",0.8,0.2,3800],["t",0,3100,2300,0.09,"triangle",0.035],["t",0.03,4100,3300,0.12,"sine",0.025],["r",0.05,0.7,700,"lowpass",0.7,0.42,180]],arde:[["r",0,0.32,620,"lowpass",0.7,0.09,300],["r",0.06,0.02,3200,"bandpass",3,0.05,2000]]},
  bengalaMano:{saca:[["r",0,0.05,2400,"bandpass",4,0.07,1500],["r",0.06,0.4,4200,"highpass",0.8,0.06,3000]],tiro:[["r",0.03,0.18,900,"bandpass",1.1,0.08,2300]],
    cae:[["t",0,420,240,0.05,"triangle",0.05],["r",0.02,0.4,4600,"highpass",0.7,0.1,3000]],arde:[["r",0,0.62,4300,"highpass",0.7,0.045,3600]]},
  fuegos:{saca:[["r",0,0.12,1800,"bandpass",2,0.05,1200]],tiro:[["r",0.03,0.18,850,"bandpass",1.1,0.08,2100]],cae:[["t",0,300,180,0.06,"triangle",0.06],["r",0.05,1.2,5000,"highpass",0.8,0.05,3800]],
    estalla:[["t",0,500,1500,0.14,"sine",0.035],["r",0.14,0.5,1500,"lowpass",0.7,0.42,110],["t",0.14,120,34,0.3,"sine",0.32],["r",0.3,0.6,4800,"highpass",0.8,0.06,2600]]},
  humo:{saca:[["r",0,0.04,2600,"bandpass",5,0.08,1800],["t",0.02,1700,1300,0.05,"sine",0.02]],tiro:[["r",0.03,0.18,850,"bandpass",1.1,0.08,2100],["t",0.02,1500,1900,0.06,"sine",0.02]],
    cae:[["t",0,620,480,0.09,"triangle",0.07],["t",0.16,560,430,0.08,"triangle",0.045],["r",0.3,0.9,3400,"bandpass",0.8,0.13,2200]],arde:[["r",0,0.6,3000,"bandpass",0.8,0.06,2300]]}
});
const SFX_COMUN={seco:[["r",0,0.025,2800,"bandpass",6,0.09,2200],["t",0,900,500,0.02,"square",0.015]],saca:[["r",0,0.08,1300,"bandpass",2,0.06,2100],["r",0.12,0.04,2000,"bandpass",5,0.06,1400]]};
// accion: tiro · recarga · cierra · seco (sin balas) · saca · tensa · pega. fuerza: 0 a 1 (arco a medio tensar)
function sfxArma(id,accion,fuerza,vol=1){ // vol: 0 a 1, lo que se oye de lejos
  if(!AC||AUD_MUTED||efectosMudos)return;
  const capas=SFX_ARMA[id]?.[accion]||SFX_COMUN[accion];
  if(!capas)return;
  const j=0.96+Math.random()*0.08,v=vol*(accion==="tiro"?0.4+0.6*Math.min(1,fuerza??1):1),t0=AC.currentTime;
  try{
    for(const c of capas){
      const t=t0+c[1],g=AC.createGain();g.connect(AUD_MASTER||AC.destination);
      if(c[0]==="t"){
        const o=AC.createOscillator();o.type=c[5];
        o.frequency.setValueAtTime(c[2]*j,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,c[3]*j),t+c[4]);
        g.gain.setValueAtTime(c[6]*v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+c[4]);
        o.connect(g);o.start(t);o.stop(t+c[4]+0.01);
      }else if(AUD_NOISE){
        const s=AC.createBufferSource(),f=AC.createBiquadFilter();
        s.buffer=AUD_NOISE;f.type=c[4];f.Q.value=c[5];
        f.frequency.setValueAtTime(c[3]*j,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,c[7]),t+c[2]);
        g.gain.setValueAtTime(c[6]*v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+c[2]);
        s.connect(f);f.connect(g);s.start(t,Math.random()*1.2,c[2]+0.02);
      }
    }
  }catch(e){}
}

function updAudio(dt){
  if(!AC||!AUD_AMB)return;
  AUD_T+=dt;
  const active=(typeof started!=="undefined"&&started)&&!(typeof paused!=="undefined"&&paused);
  const underground=typeof escenas!=="undefined"&&escenas?.current==="metro-pm01";
  const indoor=typeof inInt!=="undefined"&&!!inInt;
  const zone=underground&&escenas?.metroBase?escenas.metroBase.zone:"surface";
  const t=AC.currentTime;
  const fade=active?1:0.25;
  const rainVol=underground?0.0001:(indoor?0.022:0.068)*fade;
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
        if(zone!=="base")sfx("drip");
        AUD_EV_T=6+Math.random()*9;
      }else{
        if(!indoor&&Math.random()<0.65)sfx("thunder");
        AUD_EV_T=18+Math.random()*22;
      }
    }
  }
}
