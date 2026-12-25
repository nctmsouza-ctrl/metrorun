/* Metrorunners · js/juego/pesadillas-citypoint-vista.js — cómo se ven, se mueven y suenan las cuatro de City Point (reglas en pesadillas-citypoint.js).
   Aquí, Los Recados, con el mismo dibujo en lote y la misma animación que las demás (pesadillas-vista.js y pesadillas-poses.js), y los ruidos de todo el escuadrón.
   El Pliegue, El Tabique y El Ovillo van aparte, en pesadillas-pliegue-vista.js, pesadillas-tabique-vista.js y pesadillas-ovillo-vista.js.
   Modelos: tools/blender/pesadillas/citypoint (LEEME.md). Solo navegador. Script clásico: va después de pesadillas-grandes-vista.js. */
"use strict";
{
const piel={comun:true,doble:false,grano:9,hondo:0.0014,mojado:0.35,herida:0};
Object.assign(PESP,{
  recado:{mancha:0.32,largoM:1.5,raiz:"raiz",pecho:"raiz",zanc:0.6,apoya:0.6,sube:0.05,peso:0,L:[],radio:0.45,debil:[],grosor:{raiz:0.03,b:0.05,c:0.06,f:0.03,l:0.03,r:0.03,t:0.03,u:0.02},piel:{...piel,pecho:[0,0.1,0,0.1,0]}}
});
const G=Math.PI/180,_ps=ariSuave,mez=(a,b,q)=>a+(b-a)*q;
// hacia dónde queda quien está cerca: [giro, alto], con tope
function mira(e,m,ojo,tope){
  const s=pesMiraA(e,e.prov>0?26:7);let y=0,x=0;if(s){const dx=s.x-e.x,dz=s.z-e.z;y=clamp(giroCorto(Math.atan2(-dx,-dz)-e.g.rotation.y),-tope,tope);x=clamp(Math.atan2(s.y+1.5-e.y-ojo,Math.max(1,Math.hypot(dx,dz))),-0.5,0.7);}
  const w=m.mir||(m.mir=[0,0]);w[0]+=(y-w[0])*0.12;w[1]+=(x-w[1])*0.12;return w;
}

Object.assign(PES_POSE,{
  recado(e,a,m,g,t,u,k,f){
    const i=a.x[0]&3,C=PES_T.recado,s=Math.sin(f),w=mira(e,m,0.15,0.6);let al=0.08+0.05*Math.sin(t*1.3+i),v=1;
    m.o[1]=0.012*Math.max(0,s)*k;
    switch(a.acc){
      case"susurra":{const q=_ps(u/0.35);al=0.5*q;v=2.6;m.o[1]=0.02*q;m.o[2]=0.05*q;m.rap=14;break;}
      case"roza":al=0.3;v=3;m.rap=30;break;
      case"huye":al=-0.04;v=2;m.rap=18;break;
    }
    // la falda ondea de adelante hacia atrás; la cara se despega del piso para mirar
    g("b"+i,0.03*s*k,s*0.09*k,0.04*Math.cos(f)*k);g("c"+i,-al-0.12*k+w[1]*0.15,w[0]*0.7,0.12*Math.sin(t*0.9+i)*(1-k)+s*0.08*k);
    g("f"+i,0.14*Math.sin(t*2.4*v)*0.6+0.12*Math.sin(f+1.2)*k);g("l"+i,0,0.1*s*k,-0.1-0.12*Math.sin(t*2.1*v+1)-0.1*Math.sin(f)*k);g("r"+i,0,0.1*s*k,0.1+0.12*Math.sin(t*2.1*v+2)+0.1*Math.sin(f)*k);
    g("t"+i,0.03*Math.sin(f-1)*k,-Math.sin(f-1)*0.3*k-0.08*Math.sin(t*0.8),0);g("u"+i,0,-Math.sin(f-2)*0.42*k-0.1*Math.sin(t*0.8-1));
  }
});
const oculta=(o,s)=>o.scale.setScalar(Math.max(0.001,s));
Object.assign(PES_FORMA,{
  recado(a,m,h){for(let i=0;i<4;i++)oculta(h["b"+i],i===(a.x[0]&3)?1:0.001);}
});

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
Object.assign(PES_SON,{
  recado:{susurra:[["susurro",1.6]],roza:[["roce",1.2]],huye:[["susurro",0.6]]}
});

/* ---- al motor ---- */
Object.assign(JEFX.recado,{anima(e,dt){if(enRed)cpMide(e);pesAnima(e,dt);},impacto(e,z){e.zm.gp=Math.min(1.2,(e.zm.gp||0)+(z?0.45:0.15));e.zm.gl=Math.random()*2-1;return"hit";},apunta:()=>0,cae:e=>pesCae(e,0.5),caidos(){},probar:pesProbar});
}
