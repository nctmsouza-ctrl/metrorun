/* Metrorunners · js/juego/charcos.js — agua que salpica al pisar un charco: gotas, onda sobre el reflejo y sonido, para jugadores, gente armada, perro, Pesadillas, jefes y balas.
   Dónde hay charcos: js/mundo/agua.js. Solo dibujo y sonido: usa Math.random, nunca simRnd. Script clásico: va después de particulas.js. */
"use strict";
const CHARCO={B:new WeakMap(),perro:{x:0,z:0,d:0},sig:0,n:0,COL:[0x9fabae,0x87949a,0xb6bfc0]}; // B: cómo venía cada cuerpo · n: salpicaduras hechas (pruebas)
// gotas que saltan de (x,y,z) empujadas por (vx,vz). k: 0,3 paso lento, 1 carrera, 2 caída o jefe
function charcoSalta(x,y,z,vx,vz,k,abre=0.09){
  if(SIN_DIBUJO||efectosMudos)return;const N=Math.round((6+15*k)*CONFIG.ambiente.charcos.gotas),R=Math.random;
  for(let i=0;i<N;i++){const p=parts[pIdx++%PARTN],a=R()*6.283,c=Math.cos(a),s=Math.sin(a),f=(0.5+1.5*R())*(0.45+0.75*Math.min(k,2)),up=(0.7+1.7*R())*(0.55+0.6*Math.min(k,2));
    p.on=true;p.tipo=SALPICA;p.col=CHARCO.COL[i%3];p.x=x+c*abre;p.y=y+0.02;p.z=z+s*abre;p.vx=c*f+vx*0.3;p.vz=s*f+vz*0.3;p.vy=up;p.g=11;p.giro=p.vg=0;
    p.life=p.max=2*up/11;p.tam=(0.004+0.009*R()*R())*(1+0.35*Math.min(k,2));} // muere al volver al agua
  // lo pesado además levanta una corona: hilos gruesos y disparejos que se abren en anillo y caen
  if(k>1.3){const M=Math.round(26*Math.min(k,2)*CONFIG.ambiente.charcos.gotas),b=Math.max(abre,0.25);for(let i=0;i<M;i++){const p=parts[pIdx++%PARTN],a=(i+R()*1.6)/M*6.283,c=Math.cos(a),s=Math.sin(a),f=(1.5+0.5*R())*Math.min(k,2)*0.75,up=(1.5+2.6*R()*R()+0.6*Math.sin(a*3))*Math.min(k,2)*0.75;
    p.on=true;p.tipo=SALPICA;p.col=CHARCO.COL[i%3];p.x=x+c*b;p.y=y+0.02;p.z=z+s*b;p.vx=c*f;p.vz=s*f;p.vy=up;p.g=11;p.giro=p.vg=0;p.life=p.max=2*up/11;p.tam=0.018+0.04*R()*R();}}
  pDirty=true;if(k>0.5)puff(x,y+0.05,z,Math.round(1+k),0xa9b3b6,0.5+0.5*k,0.8+0.7*k,8,0.16,POLVO); // rocío
}
// algo toca el suelo en (x,y,z): si ahí hay un charco, salpica. r: radio de lo que pisa. Devuelve si había agua
function charcoPie(x,y,z,vx,vz,k,r=0.08){
  if(SIN_DIBUJO||efectosMudos||!started)return false;const K=CONFIG.ambiente.charcos,d=Math.hypot(x-camera.position.x,z-camera.position.z);if(d>K.ve||escenas?.active&&!escenas.active.weather)return false;
  const c=aguaEn(x,z,y,r);if(!c)return false;CHARCO.n++;
  charcoSalta(x,c.y+0.015,z,vx,vz,k,Math.max(0.07,r));aguaOnda(x,z,Math.min(1.5,0.35+k*0.6));
  const v=clamp(1.15-d/28,0,1)*Math.min(1.3,0.3+0.7*k)*K.sonido;if(v>0.03&&tAmb>=CHARCO.sig){CHARCO.sig=tAmb+0.03;sfx("charco",{v});}
  return true;
}
// una pisada de un cuerpo con piernas (animarCuerpo, camara.js): el pie que apoya, a un lado del cuerpo y un poco adelante
function charcoPisa(s,hv,paso){
  const l=paso&1?0.12:-0.12,c=Math.cos(s.face),n=Math.sin(s.face),q=0.12/Math.max(hv,0.1);
  return charcoPie(s.x+c*l+s.vx*q,s.y,s.z-n*l+s.vz*q,s.vx,s.vz,clamp(hv/7,0.22,1.25)*(s.sigilo?0.5:1));
}
// caídas y deslizadas de los jugadores, y las patas del perro
function charcoCuerpo(s,dt){
  let b=CHARCO.B.get(s);if(!b)CHARCO.B.set(s,b={aire:false,vy:0,t:0});
  if(s.onGround){
    if(b.aire&&b.vy<-3)charcoPie(s.x,s.y,s.z,s.vx,s.vz,clamp(-b.vy/6,0.7,2),0.25);
    if(s.sliding&&(b.t-=dt)<=0){b.t=0.06;charcoPie(s.x,s.y,s.z,s.vx*1.4,s.vz*1.4,0.8,0.3);}
    b.aire=false;b.vy=0;
  }else{b.aire=true;b.vy=Math.min(b.vy,s.vy||0);}
}
function updCharcos(dt){
  if(SIN_DIBUJO)return;aguaPaso(dt,CONFIG.mundo.lluvia&&(!escenas?.active||!!escenas.active.weather)&&!(typeof TORMENTA!=="undefined"&&TORMENTA.k>0.6));if(!started)return;
  charcoCuerpo(st,dt);if(enRed)for(const o of otros.values())if(o.K.player.visible)charcoCuerpo(o.s,dt);
  if(dog.visible&&dg.grounded){const p=dog.position,q=CHARCO.perro,l=Math.hypot(p.x-q.x,p.z-q.z);q.x=p.x;q.z=p.z;q.d=l>3?0:q.d+l;if(q.d>0.5){q.d=0;charcoPie(p.x+(Math.random()-0.5)*0.2,p.y,p.z+(Math.random()-0.5)*0.2,0,0,0.35);}}
}
