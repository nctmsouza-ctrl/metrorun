/* Metrorunners · js/juego/habilidades.js — las habilidades de cada vocación: táctica (gasta el recurso propio), comodidad (deja algo que sirve
   a todos) y definitiva (se carga peleando; el gancho no). No todas las vocaciones tienen las cuatro. La cuarta, "extra", está a prueba y no todas la tienen. Números en CONFIG.habilidades; lo que se ve y se oye, en habilidades-vista.js.
   Lo que queda en el mundo es una "zona" (lanzables.js): la crea y la aplica quien manda, este PC sin servidor o el servidor en una partida.
   En red el navegador pide ["hab", ranura, "x:y:z:…"] y recibe las zonas como las demás. La carga de hombro, el quiebre, la tirolesa y el gancho (gancho.js) mueven al jugador:
   van en redPaso, igual en los dos lados. Se carga también en Node. Script clásico: el orden de carga de index.html importa. */
"use strict";
const HAB=CONFIG.habilidades,HRAN=[null,"tactica","comodidad","definitiva"],EMBESTIDA=89003,CUERDA=89004,QUIEBRE=89005; // EMBESTIDA, CUERDA y QUIEBRE: comandos "usar" de la red. Bajo TREPA_SUBE: desde ahí hay dos por cada escala del mapa (torre-mover.js)
const habRan=i=>i===4?"extra":HRAN[i]; // de número de ranura a nombre: 4 es la que está a prueba
const HORDEN=["tactica","comodidad","extra","definitiva"]; // como se van ganando
// ¿ya se ganó? Lo decide el nivel del traje puesto. Sin traje anotado (duelo, partidas de prueba) se tienen todas
const habTiene=(k,pg=prog)=>{const q=pg.trajes?.[pg.voc];return !q||q.lvl>=HAB.nivel[k];};
// lo mismo, para mostrar el traje de otra vocación: el que nunca se puso está en nivel 1
const habVeo=(v,k)=>v===prog.voc?habTiene(k):(prog.trajes[v]?.lvl||1)>=HAB.nivel[k];
// las de una vocación que se ganan al pasar del nivel a al b
const habGanadas=(v,a,b)=>HORDEN.filter(k=>HAB[v]?.[k]&&HAB.nivel[k]>a&&HAB.nivel[k]<=b);
const habProxima=(v,n)=>habGanadas(v,n,1e3)[0]; // la que sigue para un traje en nivel n
const HABZ={}; // tipo de zona -> sus números
for(const v in HAB)for(const k of HRAN)if(k&&HAB[v][k]?.zona){HAB[v][k].hab=true;HABZ[HAB[v][k].zona]=HAB[v][k];}

/* ================= Reglas (servidor, o este PC sin servidor) ================= */
const habZonas=()=>MISR.zonas||ZONAS; // redPaso corre fuera de redEnMundo: en el servidor, las de la sala
const habVoc=j=>j.vocacion||j.prog.voc||"veterinario";
const habDano=(j,n)=>n*(1+CJ_.danoPorNivel*(j.prog.lvl-1));
const habEn=(tipo,x,y,z,r,hasta=Infinity)=>ZONAS.some(q=>q.tipo===tipo&&q.t>=0&&q.t<hasta&&Math.hypot(q.x-x,q.z-z)<(r||q.c.radio)&&Math.abs(q.y-y)<4);
const habRefugio=s=>habEn("mural",s.x,s.y,s.z,HABZ.mural.refugio,HABZ.mural.cobija); // al lado de un mural recién pintado no te persiguen
const habLimpio=(x,y,z)=>habEn("purificador",x,y,z)||habEn("cancion",x,y,z); // no se gasta filtro
// agrega una zona; si ese jugador ya tenía el máximo de ese tipo, se va la más vieja. Igual en el servidor y en el navegador
function zonaPone(z){
  if(z.c.max){
    const L=ZONAS.filter(q=>q.tipo===z.tipo&&q.jid===z.jid);
    while(L.length>=z.c.max)zonaBorra(ZONAS.indexOf(L.shift()));
  }
  ZONAS.push(z);
}
const habCerca=(x,y,z,r)=>enemies.filter(e=>e.hp>0&&!comEnPaz(e)&&Math.hypot(e.x-x,e.z-z)<r+e.r&&Math.abs(e.y+(e.air||0)-y)<4).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));
// un paso de una zona de habilidad
function habZona(z,dt){
  const c=z.c,vive=players.includes(z.j),j=vive?z.j:players[0];
  if(c.sigue&&vive){z.x=j.st.x;z.y=j.st.y;z.z=j.st.z;}
  if(z.t<0)return;
  const pega=(L,dano,stun)=>{for(const e of L)hitEnemy(e,Math.max(1,habDano(j,dano||0)),e.x-z.x,e.z-z.z,0.5,stun,j);};
  if(!z.ya){
    z.ya=true;
    if(z.tipo==="mural")pega(habCerca(z.x,z.y,z.z,c.radio),0,c.aturde);
    else if(z.tipo==="pintura")pega(habCerca(z.x,z.y,z.z,c.radio),c.dano,0.4);
  }
  if((z.tic-=dt)>0)return;
  z.tic=c.cada||0.3;
  if(c.atrae&&(!c.activo||z.t<c.activo)&&(z.ruido=(z.ruido||0)-z.tic)<=0){z.ruido=1;NOISES.push({x:z.x,z:z.z,r:c.atrae,life:1.1,type:"world"});if(NOISES.length>28)NOISES.shift();}
  if(c.cura){for(const q of players)if(q.st.hp>0&&!q.st.inmovil&&Math.hypot(q.st.x-z.x,q.st.z-z.z)<c.radio&&Math.abs(q.st.y-z.y)<3)q.st.hp=Math.min(hpMax(q.prog),q.st.hp+c.cura*z.tic);}
  else if(z.tipo==="pintura")for(const e of habCerca(z.x,z.y,z.z,c.radio)){e.frena=0.6;if(!e.isBoss)e.ciega=c.ciega;}
  else if(z.tipo==="jauria")pega(habCerca(z.x,z.y,z.z,c.radio).filter(e=>!tapado(z.x,z.y+1.2,z.z,e.x,pechoDe(e),e.z)).slice(0,c.perros),c.dano,c.aturde); // los perros no cruzan muros
  else if(z.tipo==="torreta"){
    const e=habCerca(z.x,z.y,z.z,c.radio).find(q=>!tapado(z.x,z.y+0.9,z.z,q.x,pechoDe(q),q.z));
    if(e)pega([e],c.dano,0.1);
  }
}
// j y los compañeros de pie a menos de r metros, en su mismo piso. En el duelo, solo j
const habEquipo=(j,r)=>players.filter(q=>(q===j||!redMundo?.duelo)&&q.st.hp>0&&!q.st.inmovil&&!!q.st.pm===!!j.st.pm&&Math.hypot(q.st.x-j.st.x,q.st.z-j.st.z)<r&&Math.abs(q.st.y-j.st.y)<4);
// la habilidad de la ranura k de j, en p=[x,y,z,...segundo punto]. Lo que pasó queda en ev
function habHace(j,k,p,ev){
  const v=habVoc(j),H=HAB[v]?.[k],[x,y,z,...p2]=p;
  if(k==="extra"){habExtra(j,v,H,x,z,p2);return;}
  if(k!=="comodidad")j.st.camT=0; // atacar corta el camuflaje
  if(v==="atleta"&&k==="definitiva"){j.st.noT=H.dura;j.st.noM=hpMax(j.prog);return;}
  if(v==="grafitera"&&k==="comodidad"){j.st.baT=H.dura;return;}
  if(v==="ingeniero"&&k==="comodidad"){for(const q of habEquipo(j,H.radio))q.st.puT=H.dura;return;}
  if(H.zona){zonaPone(zonaNueva(H.zona,x,y,z,j,{p2:p2.length?p2:null}));return;}
  if(v==="veterinario"){perroMuerde(j,p2[0]);return;}
  if(v!=="medica")return; // las que mueven al jugador van en redPaso
  const cerca=players.filter(q=>(q===j||!redMundo?.duelo)&&!!q.st.pm===!!j.st.pm&&Math.hypot(q.st.x-j.st.x,q.st.z-j.st.z)<H.radio);
  const alza=[];
  for(const q of cerca){
    const max=hpMax(q.prog),caido=q.local?ciclo.aire.caido>0||ciclo.aire.desmayo>0:!!q.caida&&q.caida.k!=="muerto";
    if(caido){q.caida=null;q.st.inmovil=q.st.arrastra=false;q.st.hp=max*H.vida;q.st.invuln=2;alza.push(q.id);}
    else if(q.st.hp>0&&!q.st.inmovil)q.st.hp=Math.min(max,q.st.hp+max*H.vida);
  }
  ev.push({t:"alza",j:j.id,q:alza});
}
// las que están a prueba. El quiebre va en redPaso
function habExtra(j,v,H,x,z,p2){
  if(v==="medica"){j.st.adT=H.dura;return;}
  if(v==="cantante"){for(const q of habEquipo(j,H.radio))q.st.maT=H.dura;return;}
  if(v==="veterinario"){perroOrden(j,p2[0],p2[1]);return;}
  if(v==="grafitera"){j.st.camT=H.dura;return;}
  if(v!=="ingeniero")return;
  let q=j,m=1.6; // a quien esté en ese punto; si no hay nadie, a sí mismo
  for(const o of players){const d=Math.hypot(o.st.x-x,o.st.z-z);if(o!==j&&d<m&&o.st.hp>0&&!o.st.inmovil&&!!o.st.pm===!!j.st.pm){m=d;q=o;}}
  q.st.plT=H.dura;q.st.plN=H.golpes;
}
// urgencia y marcha: C es lo que hace el peso (efectoPeso), y sale con la velocidad que corresponde
function habVel(s,C){const m=s.adT>0?HAB.medica.extra.vel:s.maT>0?HAB.cantante.extra.vel:1;return m===1?C:{...C,vel:C.vel*m};}
const habLibre=j=>!!j.st&&j.st.adT>0; // con urgencia nadie la agarra
// la médica con urgencia que está tocando a j, que está caído
const habUrgencia=(j,js)=>js.find(k=>k!==j&&k.st.adT>0&&k.st.hp>0&&!k.st.inmovil&&!!k.st.pm===!!j.st.pm&&Math.abs(k.st.y-j.st.y)<2&&caidoDist(j.st,k.st.x,k.st.z)<HAB.medica.extra.toca);
// true si la placa anuló el golpe de n de daño
function placaAguanta(s,n){
  if(!(s.plN>0)||n<HAB.ingeniero.extra.minimo)return false;
  if(!--s.plN)s.plT=0;
  s.invuln=0.55;s.shake=Math.max(s.shake,0.2);
  return true;
}
// una bala de pintura le dio a e: queda marcada y se atrasa su próximo ataque (el que ya empezó, lo termina). x, y, z: dónde, para la salpicadura
function balaPinta(e,x,y,z){
  const H=HAB.grafitera.comodidad;e.pint=Math.max(e.pint||0,H.marca);e.pintCol=0xc2358f;
  if(e.pes&&!e.isBoss)e.pes.pausa=Math.max(e.pes.pausa||0,H.pausa);
  if(!SIN_DIBUJO&&x!==undefined){puff(x,y,z,9,0xc2358f,3.2,2,6,0.6);puff(x,y,z,4,0x3aa6a0,2.8,2,6,0.6);}
}
// lo que corre solo con el tiempo, en cada paso y en los dos lados
function habTiempos(s,dt){
  if(s.viT>0)s.viT=Math.max(0,s.viT-dt);
  if(s.quT>0){ // al terminar el quiebre frena de golpe: es un paso, no una carrera
    const H=HAB.atleta.extra,v=Math.hypot(s.vx,s.vz),k=H.recarga*0.95-H.dura-s.quT;
    if(s.dashT<=0&&k>-0.02&&k<0.1&&v>H.sale){s.vx*=H.sale/v;s.vz*=H.sale/v;}
    s.quT=Math.max(0,s.quT-dt);
  }
  if(s.camT>0)s.camT=s.inmovil||s.hp<=0?0:Math.max(0,s.camT-dt);
  if(s.adT>0)s.adT=s.inmovil||s.hp<=0?0:Math.max(0,s.adT-dt);
  if(s.maT>0)s.maT=s.inmovil||s.hp<=0?0:Math.max(0,s.maT-dt);
  if(s.puT>0)s.puT=s.inmovil||s.hp<=0?0:Math.max(0,s.puT-dt);
  if(s.baT>0)s.baT=s.inmovil||s.hp<=0?0:Math.max(0,s.baT-dt);
  if(s.gaR>0)s.gaR=Math.max(0,s.gaR-dt);
  if(s.noT>0){ // al terminar se repone; la vida la pone quien manda
    if(s.inmovil||s.hp<=0)s.noT=0;
    else if((s.noT-=dt)<=0){s.noT=0;if(!enRed&&s.noM>0)s.hp=Math.max(s.hp,Math.min(s.noM,s.hp+s.noM*HAB.atleta.definitiva.vuelve));}
  }
  if(s.plT>0&&(s.plT=Math.max(0,s.plT-dt))<=0)s.plN=0;
}
// al cambiarse de vocación no queda nada de la anterior. En el servidor y en el PC
function habLimpia(j){
  const s=j.st;
  s.viT=s.quT=s.camT=s.plT=s.plN=s.adT=s.maT=s.puT=s.inT=s.noT=s.noM=s.baT=s.gaR=s.gaF=s.en=0;s.cd.fill(0);j.habT=null;
  if(j.can)perroSuelta(j.can);
  if(j.local){HB.ult=0;HB.guia=null;HB.espera=0;}
}
// en el servidor: revisa lo que pidió el navegador. El recurso y la carga los lleva cada PC, como la munición
function habServidor(w,j,k,dato,js){
  const H=HAB[habVoc(j)]?.[k],s=j.st,p=String(dato).split(":").map(Number);
  if(k==="guia"){if(j.can&&p.length===3&&p.every(Number.isFinite)&&Math.hypot(p[0]-s.x,p[2]-s.z)<20)perroGuiaA(j.can,p[0],p[1],p[2]);return;}
  if(!H||k!=="extra"&&!HRAN.includes(k)||!habTiene(k,j.prog)||s.pm||p.length<3||p.length>6||!p.every(Number.isFinite))return;
  const sola=(k==="definitiva"&&habVoc(j)==="medica"||k==="extra"&&habVoc(j)==="veterinario")&&j.caida&&j.caida.k!=="muerto"; // la Médica puede levantarse a sí misma, y al veterinario lo levanta su perro
  if((s.inmovil||s.hp<=0)&&!sola||(j.habT||(j.habT={}))[k]>0)return;
  if(Math.hypot(p[0]-s.x,p[2]-s.z)>(H.alcance||2)+4||Math.abs(p[1]-s.y)>60)return;
  if(H.zona==="cuerda"&&(p.length!==6||Math.hypot(p[3]-p[0],p[5]-p[2])>H.alcance+6||Math.hypot(p[3]-p[0],p[5]-p[2])<1))return;
  j.habT[k]=0.35;
  const ev=[];habHace(j,k,p,ev);
  for(const e of ev)w.mis.ev.push(["hab",e]);
}

/* ---- las que mueven al jugador ---- */
// carga de hombro: un empujón derecho. s.viT: segundos hasta el próximo
function cargaSalta(s,yaw){
  const H=HAB.atleta.tactica;
  if(s.viT>0||s.inmovil||s.pm||torreOcupado(s))return false;
  Object.assign(s,{vx:-Math.sin(yaw)*H.vel,vz:-Math.cos(yaw)*H.vel,vy:0,sliding:false,sigilo:false,camina:false,flipT:0,dashT:H.dura,face:yaw,viT:0.35+H.dura});
  return true;
}
// quiebre: esquive corto hacia donde se camina (ix, iz: lo apretado); quieto, hacia atrás. Mientras dura (dashT) los golpes no alcanzan. s.quT: segundos hasta el próximo
function quiebreSalta(s,yaw,ix,iz){
  const H=HAB.atleta.extra;
  if(s.quT>0||s.dashT>0||s.agT>0||s.inmovil||s.pm||torreOcupado(s))return false;
  if(Math.hypot(ix,iz)<0.3){ix=0;iz=-1;}
  const l=Math.hypot(ix,iz),a=ix/l,b=iz/l,c=Math.cos(yaw),n=Math.sin(yaw);
  Object.assign(s,{vx:(c*a-n*b)*H.vel,vz:(-n*a-c*b)*H.vel,vy:0,sliding:false,sigilo:false,camina:false,flipT:0,dashT:H.dura,face:yaw,quT:H.recarga*0.95});
  return true;
}
// tirolesa. s.tiZ: número de la cuerda · s.tiU: avance 0 a 1 · s.tiD: 1 de la primera punta a la segunda
function cuerdaEmpezar(s){
  if(s.inmovil||s.pm||torreOcupado(s))return false;
  let mejor=null,bd=2.8;
  for(const z of habZonas())if(z.tipo==="cuerda")[[z.x,z.y,z.z],z.p2].forEach(([x,y,q],i)=>{
    const d=Math.hypot(x-s.x,q-s.z);
    if(d<bd&&Math.abs(y-s.y)<2.5){bd=d;mejor=[z,i];}
  });
  if(!mejor)return false;
  Object.assign(s,{tiZ:mejor[0].id,tiU:mejor[1],tiD:mejor[1]?-1:1,sliding:false,sigilo:false,camina:false,dashT:0,flipT:0});
  return true;
}
function cuerdaPaso(s,dt,inp){
  const z=habZonas().find(q=>q.id===s.tiZ),vel=HAB.atleta.comodidad.vel;
  if(!z||s.hp<=0||s.inmovil){s.tiZ=0;return false;}
  const [bx,by,bz]=z.p2,dx=bx-z.x,dz=bz-z.z,L=Math.hypot(dx,by-z.y,dz)||1,ux=dx/L*s.tiD,uz=dz/L*s.tiD;
  s.vx=s.vy=s.vz=0;s.onGround=s.sprinting=s.wallTouch=false;
  if(inp.jumpPressed){s.tiZ=0;s.vx=ux*vel*0.7;s.vz=uz*vel*0.7;s.vy=4;return true;} // se suelta
  s.tiU=clamp(s.tiU+s.tiD*vel*dt/L,0,1);
  const u=s.tiU;
  s.x=z.x+dx*u;s.z=z.z+dz*u;s.face=Math.atan2(-ux,-uz);
  s.y=lerp(z.y,by,u)+0.02+0.7*Math.min(1,Math.min(u,1-u)*L/1.5); // recoge las piernas: pasa sobre el borde del techo
  if(s.tiD>0?u>=1:u<=0){s.tiZ=0;sfx("land");}
  return true;
}

/* ================= El jugador de este PC ================= */
const HB={ult:0,embiste:null,guia:null,no:0,prueba:/[?&]habilidades\b/.test(location.search)};
const habMia=i=>HAB[prog.voc]?.[habRan(i)]; // sin vocación todavía, no hay
const habTexto=v=>!HAB[v]?"Sin habilidades todavía: elige tu vocación con Rubén, en PM-01.":"Habilidades: "+HORDEN.filter(k=>HAB[v][k]).map(k=>teclaVe(HAB.teclas[k])+" "+HAB[v][k].nombre.toLowerCase()+(habVeo(v,k)?"":" (nivel "+HAB.nivel[k]+" del traje)")).join(", ")+".";
const habSuya=i=>HB.prueba||habTiene(habRan(i));
// cuánto lleva la ranura i para estar lista, de 0 a 1
const habSinCarga=i=>i===3&&!!habMia(3)?.sinCarga; // en la ranura de la definitiva, pero solo espera
const habAvance=i=>{const H=habMia(i);if(!H||!habSuya(i))return 0;const r=1-st.cd[i]/(i===4&&HB.espera||H.recarga);return clamp(Math.min(r,i===1?st.en/H.costo:i===3&&!habSinCarga(3)?HB.ult/100:1),0,1);};
const habGana=n=>{if(n)st.en=Math.min(enMax(),st.en+n);};
function habGolpe(dano){HB.ult=Math.min(100,HB.ult+dano*HAB.carga.porDano);habGana(HAB[prog.voc]?.recurso.golpe);}
function habMuerte(){HB.ult=Math.min(100,HB.ult+HAB.carga.porMuerte);habGana(HAB[prog.voc]?.recurso.muerte);}
function habRegen(j){const R=HAB[habVoc(j)]?.recurso;return !R?0:R.regen+(j.st.sprinting&&R.sprint||0);}
const habRecarga=()=>(habEn("cancion",st.x,st.y,st.z)?HABZ.cancion.recargaArma:1)*(st.puT>0&&armaInfo().modo==="solo"?HAB.ingeniero.comodidad.solo:1);
const habLista=i=>!!habMia(i)&&habSuya(i)&&st.cd[i]<=0&&(HB.prueba||(i===1?st.en>=habMia(1).costo:i===3&&!habSinCarga(3)?HB.ult>=100:true));
function habNo(t){if(HB.no<=0){HB.no=0.4;tone(150,105,0.08,"triangle",0.035);if(t)toast(t,"#ffb347",true);}return false;}
// i: 1 táctica · 2 comodidad · 3 definitiva
function trySkill(i){
  if(st.hp<=0||st.inmovil)return false;
  if(habMia(i)&&!habSuya(i))return habNo(habMia(i).nombre.toUpperCase()+" · SE GANA CON EL TRAJE EN NIVEL "+HAB.nivel[habRan(i)]);
  if(st.pm||!zonaCombate()||CUERPO.bulto)return false;
  if(!habLista(i))return habNo(HAB[prog.voc]?"":"SIN VOCACIÓN TODAVÍA · HABLA CON RUBÉN EN PM-01");
  const H=habMia(i);
  const r=HACE[prog.voc][i-1](H);if(!r)return false; // un número: esta vez recarga en esos segundos
  habGasta(i,H,r);encarar(cam.yaw,0.35);habGesto(prog.voc,i);
  return true;
}
function habGasta(i,H,r=true){
  const seg=r===true?H.recarga:r;if(i===4)HB.espera=seg;
  st.cd[i]=HB.prueba?Math.min(0.5,seg):seg;
  if(!HB.prueba){if(i===1)st.en-=H.costo;else if(i===3&&!H.sinCarga)HB.ult=0;}
  HB.uso=i;HB.destello=1;
}
function habEntrada(inp){if(inp.s2)trySkill(1);if(inp.s3)trySkill(2);if(inp.s4)trySkill(3);if(inp.s5){HB.ix=inp.ix;HB.iz=inp.iz;trySkill(4);}}
// en el suelo, la Médica con su definitiva cargada se levanta sola, y al veterinario lo levanta su perro
function habCaida(i=3){
  if(prog.voc!==(i===4?"veterinario":"medica")||!st.inmovil||ciclo.aire.muerto>0||!habLista(i))return;
  habPide(habRan(i),st.x,st.y,st.z,i===4?[1,enRed?red.id:players[0].id]:[]);habGasta(i,habMia(i));
}
// la pide al servidor, o la hace aquí si no hay
function habPide(k,x,y,z,p2=[]){
  const p=[x,y,z,...p2].map(red2);
  if(enRed)misionPide("hab",k,p.join(":"));
  else{const ev=[];habHace(players[0],k,p,ev);ev.forEach(habSuceso);}
  return true;
}
/* ---- dónde va a quedar ---- */
// en el piso, a d metros hacia donde mira, sin atravesar muros
function habDelante(d){
  const ux=-Math.sin(cam.yaw),uz=-Math.cos(cam.yaw),l=Math.max(0,Math.min(d,rayoMuro(st.x,st.y+0.5,st.z,ux,0,uz,d+0.4)-0.4)),x=st.x+ux*l,z=st.z+uz*l;
  return [x,pisoBajo(x,st.y+0.4,z),z];
}
// lo que está bajo la mira, hasta d metros. Deja también la dirección
function habMira(d){
  const oy=st.y+alturaTiro(st),m=apuntar(st.x,oy,st.z,d,0),[a,b,c]=m.d,s=b<-0.02?(oy-st.y)/-b:1e9,l=Math.min(m.dist>d?s:m.dist,d); // mirándose los pies, la mira no da con nada: vale el piso
  return {d:[a,b,c],x:st.x+a*l,y:oy+b*l,z:st.z+c*l,oy,toca:l<d};
}
// donde cae lo que se lanza
function habCae(d){const m=habMira(d),x=m.x-m.d[0]*0.35,z=m.z-m.d[2]*0.35;return [x,pisoBajo(x,m.y+0.1,z),z,st.x,m.oy,st.z];}
// el muro bajo la mira: [x,y,z, normal x, normal z, giro]. Sin muro, el piso de adelante (normal 0,0)
function habPared(d){
  const m=habMira(d);
  if(m.toca&&Math.abs(m.d[1])<0.8)for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(nx*m.d[0]+nz*m.d[2]>=0)continue;
    if(pointInBox(m.x-nx*0.2,m.y,m.z-nz*0.2,0)&&!pointInBox(m.x+nx*0.15,m.y,m.z+nz*0.15,0)){const y=pisoBajo(m.x+nx*0.5,st.y+0.4,m.z+nz*0.5);return [m.x+nx*0.06,y,m.z+nz*0.06,nx,nz,0];}
  }
  const [x,y,z]=habDelante(3);return [x,y,z,0,0,cam.yaw];
}
// la otra punta de la tirolesa: el techo del muro al que apunta, su pie o, si no hay nada, el piso más lejos hacia allá. Siempre con la línea despejada
function habAmarra(H){
  const m=habMira(H.alcance),h=Math.hypot(m.d[0],m.d[2])||1,ux=m.d[0]/h,uz=m.d[2]/h,l=Math.hypot(m.x-st.x,m.z-st.z),L=[];
  if(m.toca)L.push([l+0.8,m.y+9,m.y-1],[l-0.4,m.y+0.1,m.y-2.6]); // [distancia, buscar el piso desde esta altura, el más bajo que sirve]
  for(const k of [1,0.75,0.5,0.3])L.push([H.alcance*k-1,st.y+2.5,st.y-12]);
  for(const [d,desde,min] of L){
    const x=st.x+ux*d,z=st.z+uz*d,y=pisoBajo(x,desde,z);
    if(d>=5&&y>=min&&!pointInBox(x,y+1,z,0.1)&&!tapado(st.x,st.y+H.alto,st.z,x,y+H.alto,z))return [x,y,z];
  }
  return null;
}

// el compañero que está en la mira, a menos de d metros y con holgura g (radianes); null si no hay
function habCompa(d,g){
  if(!enRed)return null;
  const [a,b,c]=habMira(d).d,oy=st.y+alturaTiro(st);let mejor=null;
  for(const q of curables(players[0])){
    const x=q.st.x-st.x,y=q.st.y+0.9-oy,z=q.st.z-st.z,l=Math.hypot(x,y,z)||1,k=Math.acos(clamp((x*a+y*b+z*c)/l,-1,1));
    if(l<d&&k<g&&!tapado(st.x,oy,st.z,q.st.x,q.st.y+0.9,q.st.z)){g=k;mejor=q.st;}
  }
  return mejor;
}

// la criatura en la mira; si no hay, la más cercana. comun: sin jefes ni gente
function habEnemigo(H,comun){
  const oy=st.y+alturaTiro(st);let e=null,ba=1e9;
  camera.getWorldDirection(_d);
  for(const q of enemies){
    const x=q.x-st.x,y=pechoDe(q)-oy,z=q.z-st.z,l=Math.hypot(x,y,z)||1,g=Math.acos(clamp((x*_d.x+y*_d.y+z*_d.z)/l,-1,1));
    const k=g<H.punteria?g:l<Math.min(14,H.alcance/2)?10+l:1e9;
    if(q.hp>0&&l<H.alcance&&k<ba&&!comEnPaz(q)&&!(comun&&(q.isBoss||!q.pes))){ba=k;e=q;}
  }
  return e;
}
// el compañero caído más cercano, a menos de d m
function habTirado(d){
  let mejor=0;
  if(enRed)for(const [id,k] of CIC.caidos){
    const o=otros.get(id);if(!o||k==="muerto"||!!o.s.pm!==!!st.pm)continue;
    const l=Math.hypot(o.pos.x-st.x,o.pos.z-st.z);if(l<d){d=l;mejor=id;}
  }
  return mejor;
}

/* ---- qué hace cada una al apretarla. false: no se pudo y no gasta ---- */
const habPuesta=(k,f)=>H=>{const [x,y,z,...q]=f(H);return habPide(k,x,y,z,q);};
const habAqui=()=>[st.x,st.y,st.z];
const HACE={
  atleta:[H=>{
    if(enRed){if(red.usar||st.viT>0||torreOcupado(st))return false;red.usar=EMBESTIDA;}
    else if(!cargaSalta(st,cam.yaw))return false;
    HB.embiste={t:H.dura+0.12,ya:new Set()};sfx("dash");tone(190,60,0.25,"sawtooth",0.05);st.shake=Math.max(st.shake,0.1);
    return true;
  },H=>{
    const b=st.onGround&&habAmarra(H);
    return b?habPide("comodidad",st.x,pisoBajo(st.x,st.y+0.2,st.z),st.z,b):habNo("APUNTA A UN TECHO O AL PISO, SIN NADA EN MEDIO");
  },habPuesta("definitiva",habAqui),()=>{
    if(enRed){if(red.usar||st.quT>0||st.dashT>0||st.agT>0||torreOcupado(st))return false;red.usar=QUIEBRE;}
    else if(!quiebreSalta(st,cam.yaw,HB.ix||0,HB.iz||0))return false;
    sfx("dash");puff(st.x,st.y+0.08,st.z,8,0xa39b8c,2.6,0.9);
    return true;
  }],
  ingeniero:[habPuesta("tactica",H=>habDelante(H.alcance)),habPuesta("comodidad",habAqui),ganchoUsa,H=>{
    const q=habCompa(H.alcance,H.punteria)||st;return habPide("extra",q.x,q.y,q.z); // al compañero en la mira; si no hay, a mí
  }],
  medica:[()=>{
    const a=ARMAS[DARDO],m=habMira(a.alcance),[dx,dy,dz]=m.d;
    let d=m.d,hay=!!rayoEnemigos(st.x,m.oy,st.z,dx,dy,dz,Math.hypot(m.x-st.x,m.y-m.oy,m.z-st.z)+0.6,0.2).e,mejor=0.18;
    if(enRed)for(const q of curables(players[0])){ // a un compañero se le acierta con holgura
      const x=q.st.x-st.x,y=q.st.y+0.9-m.oy,z=q.st.z-st.z,l=Math.hypot(x,y,z)||1,g=Math.acos(clamp((x*dx+y*dy+z*dz)/l,-1,1));
      if(l<a.alcance&&g<mejor){mejor=g;d=[x/l,y/l,z/l];hay=true;}
    }
    if(hay){dispararArma(players[0],DARDO,d,{mul:danoArma(),dist:a.alcance});sfxArma(DARDO,"tiro",1);return true;}
    if(st.hp>=hpMax()-1)return habNo();
    if(enRed)ZR.cura=a.cura;else st.hp=Math.min(hpMax(),st.hp+a.cura);
    tone(420,760,0.22,"sine",0.05);puff(st.x,st.y+1.1,st.z,8,0x7fdca8,1,1.4,-1,0.7);
    return true;
  },habPuesta("comodidad",H=>habDelante(H.alcance)),habPuesta("definitiva",habAqui),habPuesta("extra",habAqui)],
  veterinario:[H=>{
    const e=habEnemigo(H);if(!e)return habNo();
    e.pint=H.marca;e.pintCol=0x3fa5b1;HB.guia=null;emitNoise(st.x,st.z,24,"dog");
    return habPide("tactica",st.x,st.y,st.z,[e.id||0]);
  },null,habPuesta("definitiva",habAqui),H=>{
    const q=habTirado(H.alcance);HB.guia=null;
    if(q)return habPide("extra",st.x,st.y,st.z,[1,q]);
    const e=habEnemigo(H,true);if(!e)return habNo("APUNTA A UNA CRIATURA. A LOS JEFES NO LOS DISTRAE");
    return habPide("extra",st.x,st.y,st.z,[2,e.id||0])&&H.espera;
  }],
  grafitera:[habPuesta("tactica",H=>habCae(H.alcance)),habPuesta("comodidad",habAqui),habPuesta("definitiva",H=>habPared(H.alcance)),()=>st.camT>0?false:habPide("extra",st.x,st.y,st.z)],
  cantante:[H=>{
    const ux=-Math.sin(cam.yaw),uz=-Math.cos(cam.yaw);
    novaT=0.32;nova.visible=true;tone(95,34,0.5,"sine",0.22);sfx("pulse");emitNoise(st.x,st.z,H.ruido,"pulse");st.shake=Math.max(st.shake,0.2);
    for(const e of habCerca(st.x,st.y,st.z,H.radio)){
      const x=e.x-st.x,z=e.z-st.z,l=Math.hypot(x,z)||1;
      if((x*ux+z*uz)/l<Math.cos(H.abre)&&l>1.6||tapado(st.x,st.y+1,st.z,e.x,pechoDe(e),e.z))continue;
      hitEnemy(e,H.dano*dmgMul(),x,z,H.empuje*(1.15-0.5*l/H.radio),H.aturde);
    }
    return true;
  },habPuesta("comodidad",H=>habCae(H.alcance)),habPuesta("definitiva",habAqui),habPuesta("extra",habAqui)]
};
// carga de hombro: bota a los que se lleva por delante
function habEmbiste(dt){
  const q=HB.embiste,H=HAB.atleta.tactica;
  if(!q)return;
  if((q.t-=dt)<=0||st.hp<=0){HB.embiste=null;return;}
  const x=st.x-Math.sin(st.face)*0.6,z=st.z-Math.cos(st.face)*0.6;
  for(const e of habCerca(x,st.y,z,H.ancho))if(!q.ya.has(e)){
    q.ya.add(e);
    if(tapado(st.x,st.y+1,st.z,e.x,pechoDe(e),e.z))continue;
    hitEnemy(e,H.dano*dmgMul(),e.x-st.x,e.z-st.z,H.empuje,H.aturde);
    sfx("clava");st.shake=Math.max(st.shake,0.15);
  }
}
// lo que pasó con una definitiva que no deja nada en el mundo
function habSuceso(e){
  const yo=enRed?red.id:0,a=ciclo.aire,H=HAB.medica.definitiva,s=e.j===yo?st:otros.get(e.j)?.pos;
  if(s&&!SIN_DIBUJO)habOnda(s,0x4fae80,H.radio);
  if(!e.q.includes(yo))return;
  a.desmayo=a.caido=a.levantar=a.ahogo=0;a.cartucho.seg=Math.max(a.cartucho.seg,H.aire);
}
