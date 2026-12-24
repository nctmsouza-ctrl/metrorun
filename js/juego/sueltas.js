/* Metrorunners · js/juego/sueltas.js — Pesadillas sueltas por la calle: entre un foco y otro no había nadie y se cruzaba medio Maipú sin un susto.
   Van apareciendo a medida que alguien camina (no por esperar: parado no salen, así no se cosechan), lejos y fuera de la vista, de preferencia hacia donde va.
   Vagan solas y se olvidan al quedar lejos. Números: CONFIG.sueltas. Corre igual jugando solo y en el servidor, al final de updCamps (combate.js). Script clásico: va después de noche.js. */
"use strict";
const SUE_=CONFIG.sueltas,sueDe=(L)=>L[0]+(L[1]-L[0])*NOC.k; // [de día, de noche]
// ¿se vería aparecer ahí? De noche, más allá de SUE_.noVe metros no se distingue
const sueSeVe=(x,y,z)=>players.some(j=>{const s=j.st,d=Math.hypot(x-s.x,z-s.z);return !s.pm&&d<sueDe(SUE_.noVe)&&!tapado(s.x,s.y+1.6,s.z,x,y+1.2,z);});
// el mejor de unos pocos lugares: el que queda más hacia donde camina
function sueSitio(st){
  const v=Math.hypot(st.vx,st.vz)||1;let b=null,m=-9;
  for(let i=0;i<SUE_.intentos;i++){
    const p=nocheSitio(st.x,st.z,SUE_.r[0],SUE_.r[1],SUE_.r[0]*0.9);if(!p||sueSeVe(p.x,p.y,p.z))continue;
    const k=((p.x-st.x)*st.vx+(p.z-st.z)*st.vz)/(v*SUE_.r[1]);if(k>m){m=k;b=p;}
  }
  return b;
}
function updSueltas(dt){
  if(!MAIPU_REAL_ON)return;
  const W=nocW();if((W.sue=(W.sue??SUE_.cada)-dt)>0)return;W.sue=SUE_.cada;
  for(const e of enemies.filter(e=>e.suelta&&e.prov<=0)){
    if(distJugadores(e.x,e.z)>SUE_.olvida){removeEnemy(e);continue;}
    if(simRnd()<SUE_.vaga){const q=nocheSitio(e.home.x,e.home.z,6,14);if(q)e.home={x:q.x,z:q.z};} // no se quedan dando vueltas en el mismo metro
  }
  for(const j of nocheAfuera()){
    const s=j.st,a=j.sue||(j.sue={x:s.x,z:s.z});
    if(Math.hypot(s.x-a.x,s.z-a.z)<sueDe(SUE_.paso))continue;
    if(enemies.reduce((n,e)=>n+(e.hp>0&&Math.hypot(e.x-s.x,e.z-s.z)<SUE_.mira),0)>=Math.round(sueDe(SUE_.cuantas)))continue;
    if(enemies.reduce((n,e)=>n+!!e.suelta,0)>=players.length*sueDe(SUE_.cuantas))continue; // van aparte del tope: cerca del mall los focos se lo gastan entero y la calle quedaba vacía
    const p=sueSitio(s);if(!p)continue;
    const c=nocheFocoCerca(p.x,p.z),e=spawnZombieAt(SUE_.tipos[Math.floor(simRnd()*SUE_.tipos.length)],p.x,p.z,{lvl:Math.max(1,Math.min(c?c.lvl:1,j.prog.lvl+1))});
    if(e){e.suelta=true;e.home={x:p.x,z:p.z};e.leash=SUE_.correa;a.x=s.x;a.z=s.z;}
  }
}
