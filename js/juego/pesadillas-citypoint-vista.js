/* Metrorunners · js/juego/pesadillas-citypoint-vista.js — los ruidos del escuadrón de City Point.
   El cuerpo de cada una va aparte: pesadillas-pliegue-vista.js, pesadillas-tabique-vista.js, pesadillas-ovillo-vista.js, pesadillas-cortina-vista.js y pesadillas-abrazo-vista.js.
   Modelos: tools/blender/pesadillas/citypoint (LEEME.md). Solo navegador. Script clásico: va después de pesadillas-grandes-vista.js. */
"use strict";
{
/* ---- ruidos propios ---- madera, papel y hueso; nada agudo ni gritado */
const luego=(ms,f)=>audLuego(()=>{if(!paused)f();},ms);
Object.assign(PES_SFX,{
  doblez:v=>{_noiseBurst(0.07,1500,"bandpass",2,0.13*v,600);tone(120+Math.random()*50,70,0.06,"square",0.03*v);luego(45,()=>_noiseBurst(0.05,2300,"bandpass",3,0.06*v,1200));},
  estirada:v=>{for(let i=0;i<8;i++)luego(i*85,()=>{_noiseBurst(0.06,900+i*130,"bandpass",2,0.11*v,500);tone(95+i*7,70,0.05,"square",0.022*v);});_noiseBurst(0.9,420,"bandpass",1.4,0.05*v,900);},
  hoja:v=>{_noiseBurst(0.32,700,"lowpass",0.8,0.3*v,160);tone(82,38,0.3,"sine",0.16*v);},
  rodar:v=>{_noiseBurst(0.42,190,"lowpass",1,0.26*v,120);tone(56+Math.random()*10,44,0.36,"triangle",0.09*v);_noiseBurst(0.08,1100,"bandpass",2,0.05*v,500);},
  topon:v=>{_noiseBurst(0.22,520,"lowpass",1,0.34*v,120);tone(92,34,0.26,"sine",0.2*v);for(let i=0;i<4;i++)luego(60+i*45,()=>_noiseBurst(0.05,1400,"bandpass",2,0.05*v,700));},
  cierra:v=>{for(let i=0;i<9;i++)luego(i*62,()=>{_noiseBurst(0.05,1000+i*70,"bandpass",3,0.09*v,500);tone(150-i*7,80,0.045,"square",0.024*v);});},
  arrastre:v=>{_noiseBurst(0.38,320,"bandpass",1.2,0.17*v,210);tone(66+Math.random()*12,50,0.3,"sawtooth",0.035*v);},
  cruje2:v=>{for(let i=0;i<5;i++)luego(i*190+Math.random()*60,()=>{tone(74+Math.random()*26,52,0.2,"sawtooth",0.045*v);_noiseBurst(0.12,620,"bandpass",3,0.07*v,340);});},
  derrumbe:v=>{_noiseBurst(0.7,300,"lowpass",0.8,0.5*v,70);tone(60,26,0.6,"sine",0.3*v);for(let i=0;i<7;i++)luego(90+i*60,()=>_noiseBurst(0.06,800+Math.random()*900,"bandpass",2,0.06*v,400));},
  susurro:v=>{for(let i=0;i<5;i++)luego(i*165+Math.random()*50,()=>_noiseBurst(0.1+Math.random()*0.08,900+Math.random()*700,"bandpass",4,0.12*v,600+Math.random()*900));},
  roce:v=>{_noiseBurst(0.3,700,"bandpass",1.2,0.1*v,300);}
});
}
