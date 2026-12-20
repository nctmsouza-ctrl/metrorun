/* Metrorunners · js/juego/intro-jefes.js — la huida de «El filtro»: los cinco jefes juntos detrás de los jugadores, sus ataques por turnos y los que salen al paso.
   No usan su cabeza de siempre (están hechos para pelear cada uno en su lugar): aquí corren por la ruta a unos metros del último y atacan de a uno, siempre
   donde el jugador va a estar, con marca y tiempo para esquivar. Quien corre y esquiva, se salva; quien se para, los tiene encima.
     Ariete       tira un bloque adelante: al caer, una onda que se salta          Sudario    aparece adelante y grita alto: se pasa deslizándose
     Tendido      tres rayos seguidos donde uno pisa: hay que cambiar de rumbo     Ahogado    una fila de columnas de agua que cruza la calle, con un hueco
     Hora Punta   un manotazo enorme: frenar o abrirse
   Los ataques son funciones de ZA: en red los repite cada navegador. Corre igual jugando solo y en el servidor; números en CONFIG.intro. Script clásico: va después de intro.js. */
"use strict";
const introPone=(e,acc)=>(e.ari?arietePoner:e.sud?sudPoner:e.ten?tenPoner:e.aho?ahoPoner:pesPoner)(e,acc);
const introEstado=e=>e.ari||e.sud||e.ten||e.aho||e.pes;
const INT_JEFES=Object.keys(INT_.jefes),INT_ROT={ariete:()=>ARI.nombre,ahogado:()=>AHO.nombre,tendido:()=>TEN.nombre};
function introJefes(p){ // en un arco detrás de los jugadores, mirándolos
  const a0=introEn(0).a+Math.PI,C=INT_.despierta;
  for(const k of INT_JEFES){
    const J=INT_.jefes[k],a=a0+J.ang,r=INT_.caza.de,e=spawnZombieAt(k,C.x+Math.cos(a)*r,C.z+Math.sin(a)*r,{lvl:1,forzar:true,bossName:INT_ROT[k]?INT_ROT[k]():undefined});
    Object.assign(e,{intro:"jefe",ang:a,jk:k,u:-r,announced:true,hp:INT_HP,max:INT_HP,pisaT:0,sig:[]});
    if(e.ten)Object.assign(e.ten,{sup:0,tr:null});
    e.g.rotation.y=introYaw(a+Math.PI);introPone(e,"anda");p.malos.push(e);
  }
}
// alguien cayó y volvió a los u metros: los jefes le dan espacio, y lo que había ahí se va
function introRetrocede(p,u){
  const q=introEn(u);p.espera=Math.max(p.espera,INT_.ataques.respiro);
  for(const e of p.malos.slice())if(e.intro==="jefe"){e.u=Math.min(e.u,u-24);e.sig=[];e.pisaT=2;}
    else if(!e.intro&&Math.hypot(e.x-q.x,e.z-q.z)<14){if(enemies.includes(e))removeEnemy(e);p.malos.splice(p.malos.indexOf(e),1);}
}
function introJefe(e,p,dt){
  const J=INT_.jefes[e.jk],Z=INT_.caza,a=introEstado(e),C=INT_.despierta;a.t+=dt;e.flash-=dt;e.stun=0;e.kx=e.kz=0;let v=0,x=e.x,z=e.z,mira;
  while(e.sig.length&&a.t>=e.sig[0][0]){const [,acc,f]=e.sig.shift();introPone(e,acc);if(f)f();}
  const lejos=e.sal&&e.sal.t>0;
  if(p.fase===INT_F.cine){
    const r=lerp(Z.de,Z.a,clamp(p.t/INT_.cine,0,1))+(e.jk==="horapunta"?6:0);x=C.x+Math.cos(e.ang)*r;z=C.z+Math.sin(e.ang)*r;e.u=-r*Math.cos(J.ang);mira=e.ang+Math.PI;
  }else if(lejos){e.sal.t-=dt;x=e.sal.x;z=e.sal.z;const s=p.tras?p.tras.st:C;mira=Math.atan2(s.z-z,s.x-x);} // el Sudario, adelante
  else if(p.tras){
    const s=p.tras.st,corre=clamp(Math.hypot(s.vx,s.vz)/6,Z.quieto,1),falta=p.tras.intU-J.atras*corre-e.u,vel=clamp(falta*1.5,0,Z.max)*(a.acc==="anda"?1:0.55);
    e.u+=vel*dt;const q=introEn(Math.max(0,e.u),J.lado*corre);
    if(e.u<0){const b=introEn(0).a;q.x+=Math.cos(b)*e.u;q.z+=Math.sin(b)*e.u;}
    const k=Math.min(1,4*dt);x=lerp(e.x,q.x,k)+Math.cos(q.a)*vel*dt*(1-k);z=lerp(e.z,q.z,k)+Math.sin(q.a)*vel*dt*(1-k);
    if(Math.hypot(q.x-e.x,q.z-e.z)>40){x=q.x;z=q.z;}
    mira=Math.atan2(s.z-z,s.x-x);
    // si lo alcanzan, lo pisan
    if((e.pisaT-=dt)<=0)for(const j of players)if(!trenAbajo(j)&&Math.hypot(j.st.x-x,j.st.z-z)<Z.pisa+(e.r||1)*0.4&&j.st.y<groundYAt(x,z)+3){
      const d=Math.hypot(j.st.x-x,j.st.z-z)||1;hurt(Z.dano,j);j.st.vx+=(j.st.x-x)/d*9;j.st.vz+=(j.st.z-z)/d*9;e.pisaT=Z.cada;}
  }
  v=Math.hypot(x-e.x,z-e.z)/Math.max(dt,1e-3);a.v=Math.min(v,12);e.x=x;e.z=z;if(mira!==undefined)ariEncara(e,mira,4,dt);
  const y=groundYAt(x,z,(e.y||0)+(e.air||0)+1);
  if(e.ten){Object.assign(e.ten.B,{x,y,z});e.ten.sup=0;tenCuerpo(e);}
  else if(e.pes){e.y=y;e.air=0;e.g.position.set(x,y,z);}
  else{e.y=0;e.air=y>0.3?y:0;e.g.position.set(x,y,z);}
  zAnimate(e,dt,Math.min(v,12));if(!SIN_DIBUJO)dibujarEnemigo(e);
}

/* ---- ataques ---- e: el jefe · j: a quién · todos apuntan a donde va a estar */
const introVa_a=(s,t)=>({x:s.x+s.vx*t,z:s.z+s.vz*t}); // dónde va a estar en t segundos
const introCirculo=(x,z)=>({x:red2(x),y:red2(groundYAt(x,z,1)),z:red2(z)});
const introCae_=(e,donde,A,col,son)=>ZA.racimo(e,{donde,r:A.radio,wind:A.aviso,dmg:A.dano,junta:0,tope:1,col,son});
const INT_ATACA={
  ariete(e,j){
    const A=INT_.onda,q=introEn(j.intU+Math.hypot(j.st.vx,j.st.vz)*A.aviso+A.delante),c=introCirculo(q.x,q.z);
    introPone(e,"arranca");e.sig=[[1.2,"anda"]];introCae_(e,[c],A,0xff7a3a,"martillazo");
    ZA.later(A.aviso,()=>{if(enemies.includes(e))ZA.onda(c.x,c.z,{max:A.max,v:A.v,dmg:A.dano,col:0xff7a3a,h:0.7});});
  },
  sudario(e,j){
    const A=INT_.rayo,q=introEn(Math.min(INT_TOTAL-20,j.intU+Math.hypot(j.st.vx,j.st.vz)*A.aviso+A.delante*0.55),0.5);
    e.sal={x:q.x,z:q.z,t:A.aviso+A.dura+0.5};e.x=q.x;e.z=q.z;e.obj=j;e.g.rotation.y=introYaw(q.a+Math.PI);
    e.sud.alto=true;introPone(e,"inhala");e.sig=[[A.aviso,"grita"],[A.dura+0.3,"anda"]];
    ZA.rayo(e,{alto:true,wind:A.aviso,dur:A.dura,sweep:A.abre,len:A.largo,dmg:A.dano,col:0xd8e0b0});
  },
  tendido(e,j){
    const A=INT_.rayos;introPone(e,"pisa");e.sig=[[TEN.descarga.aviso,"descarga"],[0.9,"anda"]];
    for(let i=0;i<A.n;i++)ZA.later(i*A.cada+0.01,()=>{if(!enemies.includes(e)||!players.includes(j)||trenAbajo(j))return;const q=introVa_a(j.st,A.aviso);introCae_(e,[introCirculo(q.x,q.z)],A,0x9ad8ff,"chispa");});
  },
  ahogado(e,j){ // cruza la calle; el hueco nunca queda donde uno ya va
    const A=INT_.fila,q=introVa_a(j.st,A.aviso),b=introEn(introVa_m(q.x,q.z)).a,n=A.lados,hueco=(simRnd()<0.5?-1:1)*(1+(simRnd()*(n-1)|0)),L=[];
    for(let i=-n;i<=n;i++)if(i!==hueco)L.push(introCirculo(q.x-Math.sin(b)*i*A.paso,q.z+Math.cos(b)*i*A.paso));
    introPone(e,"geiser");e.sig=[[1.6,"anda"]];introCae_(e,L,A,0x3f8f86,"chapoteo");
  },
  horapunta(e,j){
    const A=INT_.manotazo,q=introVa_a(j.st,A.aviso);e.pes.x=[horPunto(simRnd()<0.5?0:1,C_HOR,0,0),e.pes.x[1]];
    introPone(e,"alza");e.sig=[[A.aviso-0.2,"manotazo"],[0.9,"anda"]];introCae_(e,[introCirculo(q.x,q.z)],A,0xff4a2a,"martillazo");
  }
};
const C_HOR=8; // m adelante de ella donde baja la mano (solo la pose)
// de a uno, en ronda: primero los que ya están en juego a esta altura, y cada vez más seguido
function introDirige(p,F,dt){
  if((p.espera-=dt)>0)return;
  const A=INT_.ataques,j=F[p.turno%F.length],k=j.intU/INT_TOTAL;p.espera=lerp(A.cada[0],A.cada[1],k);
  if(j.intU>INT_TOTAL-34)return; // ya llegó a la escotilla
  const L=p.malos.filter(e=>e.intro==="jefe"&&k>=INT_.jefes[e.jk].desde&&introEstado(e).acc==="anda"&&e.jk!==p.ult);
  if(!L.length){p.ult=null;return;}
  const e=L[(simRnd()*L.length)|0];p.ult=e.jk;p.turno++;INT_ATACA[e.jk](e,j);
}
// Pesadillas de siempre que esperan en cada bengala desde la segunda; las que quedan atrás se van
function introGrupos(p,F){
  const G=INT_.grupos,u=Math.max(...F.map(j=>j.intU)),tras=p.tras.intU;
  for(const e of p.malos.slice())if(!enemies.includes(e))p.malos.splice(p.malos.indexOf(e),1);
    else if(e.intro!=="jefe"&&tras>60&&introVa_m(e.x,e.z)<tras-G.atras){removeEnemy(e);p.malos.splice(p.malos.indexOf(e),1);}
  while(p.grupo<INT_BENG.length&&INT_BENG[p.grupo]<u+G.delante){
    const n=p.grupo++;if(n<1||INT_BENG[n]>INT_TOTAL-45)continue;
    const van=Math.min(G.n+G.porJugador*(F.length-1),G.tope-p.malos.filter(e=>!e.intro).length);
    for(let i=0;i<van;i++)for(let t=0;t<6;t++){
      const q=introEn(INT_BENG[n]+simRR(-8,12),simRR(-1.3,1.3)),e=spawnZombieAt(G.quienes[(n*3+i)%G.quienes.length],q.x,q.z,{lvl:1});
      if(!e)continue;e.prov=60;e.alert=5;e.leash=200;p.malos.push(e);break;
    }
  }
}
