/* Metrorunners · js/juego/jefe-ahogado-agua.js — los ataques de agua del Ahogado y los remates que cambian. Números en CONFIG.jefeAhogado (jefe-ahogado.js).
   marea    se para con los brazos abiertos y manda una ola derecha hacia el jugador: se salta, o se sale por el lado. Con furia vienen dos
   geiser   apoya las manos, agacha la cabeza y el agua revienta bajo los pies del jugador, una columna tras otra: hay que seguir moviéndose
   palma    remate del zarpazo: se para y golpea el suelo con las dos manos; sale una onda que se salta
   reves    remate del zarpazo: devuelve el golpe con la otra mano
   bucea    remate de la embestida: en vez de correr se hunde ahí mismo, te sigue por abajo y sale donde estés
   chorro   remate de la succión: en vez de escupir en abanico, barre con un chorro bajo que se salta
   Corre igual jugando solo y en el servidor: cada ataque es una función de ZA, que en red repite cada navegador (ZA_RED, red-enemigos.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
{
  const {add,mesh,marker,kill,hit,pd,Y,banda}=ZA._,AGUA=0x5f8a80,ESPUMA=0xc8d6cc;
  const COLUMNA=new THREE.CylinderGeometry(0.75,1,1,14,1,true).translate(0,0.5,0);
  const CRESTA=new THREE.CylinderGeometry(1,1,1,12,1,true,0,Math.PI).rotateX(Math.PI/2); // media caña acostada en z
  const suena=(k,x,z,v)=>{if(!SIN_DIBUJO)arieteOye(k,x,z,v);};
  ZA.geiser=(e,o)=>{
    const M=marker(o.x,o.z,o.r,AGUA),C=[mesh(COLUMNA,AGUA,0),mesh(COLUMNA,ESPUMA,0)];for(const m of C)m.position.set(o.x,0,o.z);let ya=false;
    return add({step(){
      const u=this.t-o.wind;
      if(u<0){if(!enemies.includes(e))return false;const k=this.t/o.wind;M[0].material.opacity=0.08+0.35*k*k;M[1].scale.setScalar(o.r*(1.4-0.4*k));if(!SIN_DIBUJO&&Math.random()<0.4)puff(o.x+simRR(-1,1)*0.3,0.15,o.z,1,ESPUMA,1.2,1.4);return true;}
      if(!ya){ya=true;puff(o.x,0.6,o.z,26,ESPUMA,4,11);suena("chapoteo",o.x,o.z,1.2);
        for(const j of players)if(pd(j,o.x,o.z)<o.r+0.2&&j.st.y<3&&hit(o.dmg,j,o.x,o.z)&&j.st.hp>0)j.st.vy=Math.max(j.st.vy,o.sube);}
      const al=o.alto*Math.min(1,u/0.12)*Math.max(0.05,1-Math.max(0,u-0.35)/0.45),f=Math.max(0,1-u/0.8);
      C[0].scale.set(o.r*0.8,al,o.r*0.8);C[1].scale.set(o.r*0.45,al*1.15,o.r*0.45);C[0].material.opacity=0.6*f;C[1].material.opacity=0.55*f;for(const m of M)m.material.opacity=0.4*f;
      return u<0.8;
    },end(){for(const m of [...M,...C])kill(m);}});
  };
  ZA.marea=(e,o)=>{
    const B=banda(o,AGUA),c=Math.cos(o.a),s=Math.sin(o.a),O=[mesh(CRESTA,AGUA,0),mesh(CRESTA,ESPUMA,0)],ya=new Set();for(const m of O)m.rotation.y=-o.a;let antes=0;
    return add({step(dt){
      const u=this.t-o.wind;if(u<0){if(!enemies.includes(e))return false;B.llena(this.t/o.wind);return true;}
      if(!antes)suena("chapoteo",o.x,o.z,2);B.apaga(Math.max(0,1-5*dt));
      const d=Math.min(o.len,u*o.v),f=clamp((o.len-d)/3,0,1),al=o.h*Math.min(1,u*5)*(0.35+0.65*f),x=o.x+c*d,z=o.z+s*d;
      O[0].position.set(x,Y,z);O[0].scale.set(1.3,al,o.w*2);O[1].position.set(x+c*0.35,Y+al*0.25,z+s*0.35);O[1].scale.set(0.8,al*0.9,o.w*2);O[0].material.opacity=0.75*f;O[1].material.opacity=0.5*f;
      if(!SIN_DIBUJO&&f>0)for(let i=0;i<3;i++){const l=simRR(-1,1)*o.w;puff(x-s*l,al,z+c*l,1,ESPUMA,1.5,2.5);}
      for(const j of players){const dx=j.st.x-o.x,dz=j.st.z-o.z,q=dx*c+dz*s;if(ya.has(j)||f<=0||q<antes-0.5||q>d+0.7||Math.abs(dz*c-dx*s)>o.w+0.2||j.st.y>0.9||!hit(o.dmg,j,o.x,o.z))continue;ya.add(j);j.st.vx+=c*9;j.st.vz+=s*9;if(j.st.hp>0)j.st.vy=Math.max(j.st.vy,4);}
      antes=Math.max(d,1e-3);return d<o.len;
    },end(){B.M.forEach(kill);O.forEach(kill);}});
  };
}

/* ---- cómo siguen ---- */
const ahoHacia=(e,st)=>Math.atan2(st.z-e.z,st.x-e.x);
function ahoZarpa(e,acc,st,C){
  const a=e.aho;a.dir=ariAdelanta(e,st,C.aviso*0.5);ZA.zarpa(e,{x:e.x,z:e.z,a:a.dir,r:C.alcance,abre:C.abre,wind:C.aviso,dmg:ariDano(e,C.dano),push:C.empuje});ahoPoner(e,acc);
}
function ahoMarea(e,a){const C=AHO.marea;ZA.marea(e,{x:e.x+Math.cos(a)*1.5,z:e.z+Math.sin(a)*1.5,a,len:C.largo,w:C.ancho,wind:C.aviso,v:C.vel,h:C.alto,dmg:ariDano(e,C.dano)});}
const AHO_EMPIEZA={
  alza(e,j){const a=e.aho;a.dir=ahoHacia(e,j.st);a.dos=0;a.inunda=false;ahoMarea(e,a.dir);ahoPoner(e,"alza");},
  geiser(e,j){const a=e.aho;a.dir=ahoHacia(e,j.st);a.dos=0;a.brota=false;ahoPoner(e,"geiser");},
  brota(e,j){AHO_EMPIEZA.geiser(e,j);e.aho.brota=true;}, // misma pose: columnas bajo cada jugador a la vez
  inunda(e,j){const a=e.aho;a.dir=ahoHacia(e,j.st);a.inunda=true;a.sueloT=JEF.suelo.espera;ahoPoner(e,"alza");jefSuelo(e,ariDano(e,JEF.suelo.dano),0x5f8a80,"chapoteo");}
};
const AHO_SIGUE={
  alza(e,dt,j){
    const a=e.aho,C=AHO.marea;ariEncara(e,a.dir,4,dt);if(a.inunda){if(a.t>=JEF.suelo.aviso+0.2)ahoPoner(e,"recupera");return;}
    if(a.furia&&!a.dos&&a.t>=C.aviso*0.9){a.dos=1;if(j)a.dir=ahoHacia(e,j.st);ahoMarea(e,a.dir);}
    if(a.t>=C.aviso*(a.furia?1.9:1)+0.35)ahoPoner(e,"recupera");
  },
  geiser(e,dt,j){
    const a=e.aho,C=AHO.geiser,n=C.n+(a.furia?C.masFuria:0);ariEncara(e,a.dir,2,dt);
    if(a.brota){if(a.dos<a.fase&&a.t>=C.junta+a.dos*JEF.racimo.cada){a.dos++;jefRacimo(e,ariDano(e,JEF.racimo.dano),0x5f8a80,"chapoteo");}if(a.t>=C.junta+a.fase*JEF.racimo.cada)ahoPoner(e,"recupera");return;}
    if(a.dos<n&&a.t>=C.junta+a.dos*C.cada){a.dos++;if(j){const st=j.st,k=a.dos%2?0:C.adelanta;ZA.geiser(e,{x:st.x+st.vx*k,z:st.z+st.vz*k,r:C.radio,alto:C.alto,sube:C.sube,wind:C.aviso,dmg:ariDano(e,C.dano)});}}
    if(a.t>=C.junta+n*C.cada+C.aviso*0.6)ahoPoner(e,"recupera");
  },
  reves(e,dt){ariEncara(e,e.aho.dir,6,dt);if(e.aho.t>=AHO.reves.aviso+0.4)ahoPoner(e,"recupera");},
  palma(e,dt){
    const a=e.aho,C=AHO.palma;ariEncara(e,a.dir,3,dt);
    if(!a.dos&&a.t>=C.aviso){a.dos=1;const x=e.x+Math.cos(a.dir)*C.llega,z=e.z+Math.sin(a.dir)*C.llega;ZA.onda(x,z,{max:C.max,v:C.vel,dmg:ariDano(e,C.dano),col:0x6f9a8e,h:C.alto});if(!SIN_DIBUJO)ahoSalpica(e,x,z);}
    if(a.t>=C.aviso+0.5)ahoPoner(e,"recupera");
  },
  bucea(e,dt,j){
    const a=e.aho,C=AHO.bucea;let mv=0;
    if(a.t>AHO.hunde*0.6&&j&&Math.hypot(j.st.x-e.x,j.st.z-e.z)>0.8)mv=ariCamina(e,j.st.x,j.st.z,C.vel,dt);
    if(a.t>=C.dura)ahoAsoma(e,-1,C.aviso);
    return mv;
  },
  chorro(e,dt){const C=AHO.chorro;if(e.aho.t>=C.aviso+C.dura+0.15)ahoPoner(e,"recupera");}
};
// tras el zarpazo: nada, el revés con la otra mano, o las dos palmas al suelo
function ahoRemata(e,j){
  const a=e.aho;if(!j||a.vr===0||Math.hypot(j.st.x-e.x,j.st.z-e.z)>AHO.palma.max){ahoPoner(e,"recupera");return;}
  if(a.vr===1)ahoZarpa(e,"reves",j.st,AHO.reves);else{a.dir=ahoHacia(e,j.st);a.dos=0;ahoPoner(e,"palma");}
}
function ahoEscupe(e,j){
  const a=e.aho,C=AHO.vomito;a.dir=j?ahoHacia(e,j.st):a.dir;
  if(ariVariante(a,"abre",2)&&j){const D=AHO.chorro;e.obj=j;ZA.rayo(e,{col:0x7fa898,mudo:true,len:D.largo,wind:D.aviso,dur:D.dura,sweep:D.barre,dmg:ariDano(e,D.dano)});ahoPoner(e,"chorro");return;}
  ZA.vomito(e,{x:e.x,z:e.z,a:a.dir,largo:C.largo,abre:C.abre,wind:C.aviso,charco:C.charco*(a.furia?1.5:1),r:C.radio*(a.furia?1.3:1),dmg:ariDano(e,C.dano)});ahoPoner(e,"vomita");
}
