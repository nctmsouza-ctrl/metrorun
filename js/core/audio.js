/* Cyber-Vet · js/core/audio.js — motor de audio procedural (ambiente dinámico + efectos + volumen).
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

    AUD_AMB={rainLp,rainG,windBp,windG,genG,tunG};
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
      const v=Math.max(0.25,Math.min(1,o.v||0.6));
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
