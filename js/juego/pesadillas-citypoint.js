/* Metrorunners · js/juego/pesadillas-citypoint.js — el escuadrón de City Point: cuatro Pesadillas hechas para pasillos de 2,4 m y puertas de una hoja (cuerpo y sonido, en pesadillas-citypoint-vista.js).
     pliegue, tabique, ovillo   su cuerpo y sus reglas van aparte (pesadillas-pliegue.js, pesadillas-tabique.js, pesadillas-ovillo.js)
     recado    caras que se deslizan por el piso. Solas no matan: a quien tocan lo delatan, y las demás van para allá
   Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-grandes.js (usa su caja girada). */
"use strict";
// caja: [medio ancho, medio largo, abajo, arriba, cuánto va adelante del centro] (m)
Object.assign(PES_T,{
  recado:{vida:0.32,vel:6,anda:1.6,giro:9,r:0.24,h:0.24,blanco:0.3,xp:0.35,kb:1.2,debil:1,ver:20,pausa:[0.8,2],manada:[3,4],
    susurra:1,roza:0.5,rozaVel:8.5,dano:0.3,lento:1.3,delata:34,huye:1.5}
});
Object.assign(PES.tope,{ovillo:1,pliegue:2,tabique:1,recado:1});Object.assign(PES.prueba,{ovillo:1,pliegue:2,tabique:1,recado:1});
PES.corta.push("susurra");
PES_ACC.push("enrolla","rueda","abre","cierra","expuesto","dolida","raspa","corre","empellon","embiste","arrasa","tumba","tumbado","levanta","susurra","roza");
for(const k of ["expuesto","dolida","tumbado","levanta"])PES_CALMA.add(k);

const CP_FRENTE=e=>-e.g.rotation.y-Math.PI/2; // hacia dónde mira
// alto y ancho que reciben los tiros según cómo está; lo calculan el servidor y cada pantalla, cada uno por su cuenta
function cpMide(e){
  const a=e.pes,C=PES_T[a.k];
  if(a.k==="ovillo")oviMide(e,C);
  else if(a.k==="pliegue")pliMide(e,C);
  else if(a.k==="tabique")tabMide(e,C);
}

/* ================= Los Recados ================= */
PES_PLAN.recado=[["susurra",0,3.6,3,pesLibreA]];
PES_ES.recado={
  nace(e,a,C){ // la primera trae a las demás; x[0]: qué cara
    a.lug=simRnd()*6.283;if(e.owner)return;a.x=[simRnd()*4|0,0];const n=C.manada[0]+(simRnd()*(C.manada[1]-C.manada[0]+1)|0);
    for(let i=1;i<n;i++)for(let k=0;k<5;k++){const g=i/n*6.283+simRR(-0.4,0.4),o=spawnZombieAt("recado",e.x+Math.cos(g)*simRR(0.6,1.4),e.z+Math.sin(g)*simRR(0.6,1.4),{lvl:e.lvl,owner:e,y:e.y});
      if(o){o.leash=e.leash;o.pes.x=[(a.x[0]+i)%4,0];o.slotM=i;break;}}
  },
  ataca:pesEscoge,
  busca(e,a,j,d,C,dt){a.reloj=(a.reloj||a.lug)+dt;const g=pesHacia(e,j.st),w=Math.sin(a.reloj*3.1)*Math.min(1.6,d*0.35);
    if(a.pausa>0.2&&d<4)return[j.st.x+Math.cos(a.lug+a.reloj*0.5)*4.2,j.st.z+Math.sin(a.lug+a.reloj*0.5)*4.2,0.8];return[j.st.x-Math.sin(g)*w,j.st.z+Math.cos(g)*w,1];}
};
PES_HACE.recado={
  susurra(e,a,dt,C){if(e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,8);if(a.t>=pesDura(a,C,"susurra"))pesPoner(e,"roza");return 0;},
  roza(e,a,dt,C){
    const k=pesMueve(e,Math.cos(a.dir)*C.rozaVel,Math.sin(a.dir)*C.rozaVel,dt);ariEncara(e,a.dir,9,dt);
    if(!a.ya)for(const j of pesBlancos(e.x,e.z,0.62))if(Math.abs(j.st.y-e.y)<0.45&&pesPega(e,j,C.dano)){ // saltando a tiempo no te toca
      a.ya=1;if(!j.npc)j.st.marT=Math.max(j.st.marT||0,C.lento);pesLlama(j.st.x,j.st.z,C.delata);
      for(const o of enemies)if(o.pes&&o.jx==="ovillo"&&o.pes.acc==="anda"&&pesD(o,j.st)<C.delata)o.pes.pausa=Math.min(o.pes.pausa,0.2); // el Ovillo parte rodando
      break;}
    if(a.t>=C.roza||k<0.2&&a.t>0.1){a.dir+=Math.PI+simRR(-0.7,0.7);pesPoner(e,"huye");}return C.rozaVel*k;
  },
  huye(e,a,dt,C){const v=pesCamina(e,e.x+Math.cos(a.dir)*3,e.z+Math.sin(a.dir)*3,C.vel,dt);if(a.t>=C.huye)pesListo(e);return v;}
};

/* ---- al motor ---- */
pesEnchufa("recado");
