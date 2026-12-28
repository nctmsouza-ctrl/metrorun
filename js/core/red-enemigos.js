/* Metrorunners · js/core/red-enemigos.js — los enemigos en la partida en red (etapa 2).
   Manda el servidor (sim/partidas.js): hace aparecer, piensa y mata a los enemigos con las mismas reglas de combate.js. Cada sala guarda
   los suyos en un "mundo" y los pone en las listas globales mientras los simula (redEnMundo). A cada jugador le llegan solo los cercanos
   y solo lo que cambió. El navegador los dibuja un poco atrasados (updZombisRed); cuando un tiro da en uno, avisa (redGolpe) y el
   servidor revisa distancia, daño máximo y cantidad antes de aplicarlo: vale lo que el que dispara vio en su pantalla.
   Es el último archivo que carga Node (sim/cargar-mundo.js): lo del navegador va dentro de funciones que allá nadie llama.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CR_=CONFIG.red;
const ZF={ataca:1,enojado:2,quieto:4,agacha:8,apunta:16}; // banderas de cada enemigo

/* ================= Servidor ================= */
let redMundo=null; // mundo de la sala que se está simulando; null en el navegador y fuera de redEnMundo
const ZA_RED=["onda","rayo","franja","piston","mazo","trozo","garra","puno","barre","demole","garfio","dedos","cable","desplome","arcos","tapa","zarpa","embiste","succiona","vomito","disparo","voz","estalla","robo","cornada","grietas","rieles","puertas","geiser","marea","vivo","estaca","postes","racimo","suelo","lanza","arroja","canto"];
// cada ataque que lanza el servidor queda anotado para que los navegadores lo repitan: [nombre, azar, a quién apunta, argumentos]
function redServidor(){
  misionesServidor();
  for(const k of ZA_RED){
    const f=ZA[k];
    ZA[k]=(...a)=>{
      if(redMundo){
        const e=a[0]&&a[0].zm?a[0]:null,j=e&&e.obj,s=j&&j.st;
        redMundo.ataques.push([k,simSeed,s?[j.id,red2(s.x),red2(s.y),red2(s.z),red2(s.vx),red2(s.vz)]:null,a.map(v=>v&&v.zm?{e:v.id}:v)]);
      }
      return f(...a);
    };
  }
}
const red2=v=>Math.round((v||0)*100)/100;
function redMundoNuevo(g){
  return {sud:{},t0:performance.now(),mis:misionesNuevas(g),alijo:alijoNuevo(g&&g.alijo),vec:vecGuardado(g&&g.vec),puertas:puertasNuevas(),enemigos:[],ruidos:[],za:[],zonas:[],ataques:[],muertes:[],duele:[],duelo:false,balas:[],
    camps:CAMPS.map(c=>({...c,active:false,slots:[],alertT:0,patrolIndex:0,patrolWait:0,targetCount:c.baseCount}))};
}
// ejecuta fn con los enemigos, focos, ruidos, ataques y jugadores de esa sala puestos en las listas globales
function redEnMundo(w,js,fn){
  const L=[[enemies,w.enemigos],[CAMPS,w.camps],[NOISES,w.ruidos],[ZA.lista,w.za],[ZONAS,w.zonas],[players,js.slice()]],antes=L.map(([g,s])=>g.splice(0,g.length,...s));
  redMundo=w;
  try{return fn();}
  finally{
    redMundo=null;
    L.forEach(([g,s],i)=>{s.length=0;for(const v of g)s.push(v);g.length=0;for(const v of antes[i])g.push(v);});
  }
}
// daño máximo creíble de un solo impacto: el arma más fuerte con todos sus perdigones en la cabeza, o una habilidad
let _danoTope=0;
function redDanoTope(pg){
  if(!_danoTope)for(const a of Object.values(CONFIG.armas))_danoTope=Math.max(_danoTope,a.dano*(a.perdigones||1)*CONFIG.combate.cabeza*CONFIG.combate.pinturaDano);
  return _danoTope*(1+CJ_.danoPorNivel*(pg.lvl-1))*1.6; // 1,6: margen para la mejora del taller
}
// lo que mandó un jugador: g=[[id,daño,kx,kz,empuje,aturde,punto débil del jefe o 0,x,y,z,arma o ""]...]. red-tiros.js ve cuáles valen, y quedan en j.golpes hasta el próximo paso de enemigos
function redGolpesValidos(g){
  return Array.isArray(g)&&g.length<=64&&g.every(q=>Array.isArray(q)&&q.length===11&&q.slice(0,10).every(Number.isFinite)&&(q[10]===""||typeof q[10]==="string"&&Object.hasOwn(ARMAS,q[10]))&&q[1]>0&&q[4]>=0&&q[4]<=30&&q[5]>=0&&q[5]<=12);
}
// dónde cayó un lanzable: q=[[arma,x,y,z,1 si le dio a un enemigo]...]. El fuego y la atracción los lleva el servidor
function redZonasValidas(q){
  return Array.isArray(q)&&q.length<=4&&q.every(v=>Array.isArray(v)&&v.length===5&&typeof v[0]==="string"&&Object.hasOwn(ARMAS,v[0])&&!!ARMAS[v[0]].zona&&v.slice(1).every(Number.isFinite));
}
// las que este jugador todavía no conoce: [número, tipo, x, y, z, tiempo, duración, quién la puso, segundo punto?]
function redZonasVer(w,j){
  const L=[];
  for(const z of w.zonas)if(!j.zonasVistas.has(z.id)){j.zonasVistas.add(z.id);L.push([z.id,z.tipo,red2(z.x),red2(z.y),red2(z.z),red2(z.t),red2(z.dura),z.j?z.j.id:0,...(z.p2?[z.p2.map(red2)]:[])]);}
  return L;
}
// un paso de dt segundos de los enemigos de una sala
function redPasoEnemigos(w,js,dt){
  redEnMundo(w,js,()=>{
    danoRecuerda();
    const porId=new Map(enemies.map(e=>[e.id,e]));
    for(const j of js){
      j.st.invuln-=dt;
      j.cupo=Math.min(CR_.golpesPorSegundo,(j.cupo??CR_.golpesPorSegundo)+CR_.golpesPorSegundo*dt);
      if(j.ruido){emitNoise(j.st.x,j.st.z,j.ruido,"shot");j.ruido=0;}
      const tope=redDanoTope(j.prog)*armTope(j,dt);
      for(const [id,d,kx,kz,kb,stun,zona,bala,fierro] of j.golpes.splice(0)){
        if(j.st.inmovil||j.st.pm)continue;
        const e=porId.get(id);
        if(j.cupo<1)break;
        if(!e||e.hp<=0||Math.hypot(e.x-j.st.x,e.z-j.st.z)>CR_.alcanceGolpe)continue;
        j.cupo--;
        if(bala&&j.st.baT>0)balaPinta(e);
        jefFi.si=!!fierro;hitEnemy(e,Math.min(d,tope),kx,kz,kb,stun,j,zona);jefFi.si=false;
      }
    }
    for(const j of js){
      j.cupoZ=Math.min(3,(j.cupoZ??3)+dt*1.5); // nadie lanza más rápido que esto
      for(const [id,x,y,z] of j.zonas.splice(0)){
        const a=ARMAS[id];
        if(j.cupoZ<1||Math.hypot(x-j.st.x,z-j.st.z)>a.alcance*1.4+8||Math.abs(y-j.st.y)>60)continue;
        j.cupoZ--;zonaDeArma(a,x,y,z,j);
      }
    }
    if(w.prueba==="ariete"&&!arieteVivo()&&(w.espera=(w.espera??3)-dt)<=0){w.espera=15;arieteLlega();} // partida creada con ?jefe=ariete: vuelve a los 15 s
    updateNoises(dt);
    updZonas(dt);
    if(!introActiva(w.mis.intro)&&!senCorre())updCamps(dt);
    if(!w.duelo&&!introActiva(w.mis.intro)){if(!senViva()){sudarioNoche(dt);jefxNoche(dt);}else besNoche(dt);}
    pensarEnemigos(dt);
  });
}
// murió e, lo mató j: XP para todos los que estaban cerca
function redPremio(e,j,fue){
  if(e.jx&&JEFX[e.jx].sinPremio){redMundo.muertes.push([e.id,0,{}]);return;}
  const xp={};
  for(const q of players){
    if(q!==j&&Math.hypot(q.st.x-e.x,q.st.z-e.z)>CR_.xpCompartida)continue;
    const n=xpEnemigo(e,q.prog);
    if(sumarXP(q.prog,n))q.st.hp=hpMax(q.prog);
    xp[q.id]=n;
  }
  redMundo.muertes.push([e.id,j.id,xp,fue]);
}
// lo que cambió alrededor del jugador j desde el último envío: n nuevos · m posiciones · q los que ya no ve
function redVer(w,j){
  const V=j.vistos,n=[],m=[],q=[],R=CR_.verEnemigos,ya=new Set(),L=[];
  for(const e of w.enemigos){
    const d=Math.hypot(e.x-j.st.x,e.z-j.st.z);
    const r=e.ver||(e.isBoss&&e.grande?CR_.verColoso:R);if(d<(V.has(e.id)?r+12:r))L.push([e.ver?0:V.has(e.id)?d-6:d,e]); // e.ver: las bestias del Templo se ven desde lejos y siempre tienen cupo
  }
  if(L.length>CR_.maxEnemigos){L.sort((a,b)=>a[0]-b[0]);L.length=CR_.maxEnemigos;}
  for(const [,e] of L){
    ya.add(e.id);
    if(!V.has(e.id))n.push([e.id,e.bossKey||e.variant,e.lvl,Math.ceil(e.max),red2(e.sc),e.name]);
    const f=(e.zm.atk>0.15?ZF.ataca:0)|(e.prov>0?ZF.enojado:0)|(e.stun>0?ZF.quieto:0)|(e.agacha?ZF.agacha:0)|(e.apunta?ZF.apunta:0)|(e.y>9?MT.piso(e.y)<<8:0); // desde el bit 8: el piso de la torre en que anda
    const a=[e.id,Math.round(e.x*50),Math.round(e.z*50),Math.round(e.g.rotation.y*50),Math.ceil(e.hp),f,Math.round((e.air||0)*20),Math.round(e.y*50)],k=a.join();
    if(V.get(e.id)!==k){V.set(e.id,k);m.push(...a);}
  }
  for(const id of V.keys())if(!ya.has(id)){V.delete(id);q.push(id);}
  return {n,m,q,j:arieteVer(L.map(v=>v[1]),j),s:sudarioVer(L.map(v=>v[1]),j),x:jefxVer(L.map(v=>v[1]),j)}; // j y s: qué hacen el Ariete y el Sudario, si cambió
}

/* ================= Navegador ================= */
const ZR={porId:new Map(),reloj:null,tarde:0,atraso:0.15,previo:0,golpes:[],ruido:0,tiros:[],zonas:[],usos:[],ajeno:false,punto:null,con:"",mun:null, /* punto y con: dónde pegó y con qué arma el golpe que se está contando · mun: lo que el servidor cree que me queda */mira:0,hp:0,cura:0,caidas:0};
const ZR_PASO=8; // números por enemigo en "m"
// acierto de este PC sobre el enemigo e: el número y el sonido salen al tiro; la vida la baja el servidor
function redGolpe(e,dmg,kx,kz,kb,stun,zona){
  if(ZR.ajeno||!e.id||e.sud&&e.sud.acc==="oculto"||e.jx&&JEFX[e.jx].oculto(e))return;
  const l=Math.hypot(kx,kz)||1;
  ZR.golpes.push([e.id,red2(dmg),red2(kx/l),red2(kz/l),red2(kb||0),red2(stun||0),zona||0,...(ZR.punto||[e.x,e.y+(e.air||0)+Math.min(1.2,e.h*0.55),e.z]).map(red2),ZR.punto?ZR.con:""]);
  e.flash=0.11;
  popup(String(Math.round(dmg)),e.x,e.y+e.h+0.6,e.z,e.isBoss?"#ffaa3a":"#ffe14a");
  pegaSuena(e,e.ari?arieteImpacto(e,arieteParte(e,kb,zona,players[0])[0],players[0]):e.sud?sudarioImpacto(e,sudarioParte(e,kb,zona,players[0]),zona):e.jx?JEFX[e.jx].impacto(e,zona):"hit",dmg);
}
function redRuido(r){if(!ZR.ajeno)ZR.ruido=Math.max(ZR.ruido,r);}
// tiro de este PC: viaja para que los demás lo vean y lo escuchen
function redTiro(id,dir,op){
  if(ZR.ajeno)return;
  municionTiro(id);
  if(red.duelo){const r=v=>Math.round(v*1e4)/1e4;ZR.tiros.push([id,...dir.map(r),red2(op.fuerza??1),Math.round(op.dist||0),r(op.abanico||0)]);return;} // aquí el servidor repite el tiro: va más fino
  ZR.tiros.push([id,red2(dir[0]),red2(dir[1]),red2(dir[2]),red2(op.fuerza??1),Math.round(op.dist||0)]);
}
// agrega al mensaje de comandos lo que pasó con las armas desde el último envío
function redAdjuntar(m){
  if(ZR.golpes.length)m.g=ZR.golpes.splice(0,64);
  const mu=ZR.tiros.length>12?null:municionAdjunta();if(mu)m.n=mu;
  if(ZR.zonas.length)m.q=ZR.zonas.splice(0,4);
  if(ZR.usos.length){m.u=ZR.usos.splice(0,24);redAnota(m);}
  cicloAdjuntar(m);if(!LINT.on)m.l=0; // sin linterna las polillas no me ven
  if(ZR.ruido){m.r=ZR.ruido;ZR.ruido=0;}
  if(ZR.tiros.length)m.s=ZR.tiros.splice(0,12);
  if(ZR.cura&&performance.now()-(ZR.curo||-1e9)>CONFIG.red.curaMs+200){m.b=ZR.cura;ZR.cura=0;ZR.curo=performance.now();}
  if(AR.id!==ZR.arma)m.a=ZR.arma=AR.id;
  gestosAdjunta(m); // golpes, recargas y curas, para que los demás los vean (js/juego/red-gestos.js)
  if(trajeMio()!==ZR.traje)m.w=ZR.traje=trajeMio(); // el traje que llevo: los demás me ven con él
  return m;
}
function redVida(hp,caidas){
  if(hp<ZR.hp-0.01){
    const d=Math.round(ZR.hp-hp);
    st.invuln=0.55;danoSiente(ZR.hp-hp);sfx("hurt",{dano:d});
    if(d>0)popup("-"+d,st.x,st.y+2,st.z,"#ff5060");
  }
  ZR.hp=st.hp=hp;
  ZR.caidas=caidas;
}
// parte del estado del servidor que habla de enemigos: z posiciones · x ataques · d muertes · s tiros de otros · h mi vida · le golpes que alguien recibió
function redEnemigosEstado(m){
  danoRecibe(m.le||[]);
  if(m.h){redVida(m.h[0],m.h[1]);infeccionRecibe(m.h);}
  const ahora=performance.now()/1000,t=m.k*FIX;
  if(m.z){
    const d=t-ahora;
    ZR.reloj=ZR.reloj===null||d>ZR.reloj||ZR.reloj-d>1?d:ZR.reloj+(d-ZR.reloj)*0.02;
    ZR.tarde=Math.max(ZR.reloj-d,ZR.tarde*0.99);
    for(const [id,v,lvl,max,sc,nombre] of m.z.n){
      const viejo=ZR.porId.get(id);if(viejo)removeEnemy(viejo);
      const e=spawnZombieAt(v,0,0,{id,lvl,scale:sc,bossName:nombre,forzar:true});
      e.max=max;e.buf=[];e.g.visible=false;ZR.porId.set(id,e);
    }
    const M=m.z.m;
    for(let i=0;i<M.length;i+=ZR_PASO){
      const e=ZR.porId.get(M[i]);if(!e)continue;
      const B=e.buf,u=B[B.length-1],a={t,x:M[i+1]/50,z:M[i+2]/50,r:M[i+3]/50,air:M[i+6]/20,y:M[i+7]/50};
      if(u&&t-u.t>0.15)B.push({...u,t:ZR.previo}); // estuvo quieto: no mandó nada mientras tanto
      B.push(a);if(B.length>14)B.shift();
      if(SOL_.formas[e.jx||e.variant]){const u=e.solHist&&e.solHist[e.solHist.length-1];if(u&&t-u[0]>0.15)solAnota(e,ZR.previo,...u.slice(1));solAnota(e,t,a.x,a.z,a.r,a.y+a.air);}
      e.hp=M[i+4];const f=M[i+5];
      if(f&ZF.ataca&&!e.atacaba)zAttack(e);
      e.piso=f>>8;e.atacaba=!!(f&ZF.ataca);e.prov=f&ZF.enojado?1:0;e.stun=f&ZF.quieto?0.2:0;e.agacha=!!(f&ZF.agacha);e.apunta=!!(f&ZF.apunta);if(e.hu)e.h=e.agacha?1.2:1.8;
    }
    if(m.z.j)arieteRecibe(m.z.j);
    if(m.z.s)sudarioRecibe(m.z.s);
    if(m.z.x)jefxRecibe(m.z.x);
    for(const id of m.z.q)redQuitar(id);
    ZR.previo=t;
  }
  for(const [id,quien,xp,fue] of m.d||[]){
    const e=ZR.porId.get(id);
    if(e){
      ZR.porId.delete(id);if(!fue)e.hp=0;
      if(e.g.visible&&!fue)zCorpse(e);
      if(e.jx==="manoteo")pesDevuelve(e);
      removeEnemy(e);
      if(CONFIG.pantalla.marcasGolpe&&!fue)puff(e.x,e.y+0.5*e.sc,e.z,e.isBoss?34:14,e.isBoss?0xff4a3a:0x8a2428,e.isBoss?7:4.5,e.isBoss?5:3.5);
      if(xp)premioEnemigo(e,xp,quien===red.id,fue);
      if(e.isBoss&&!fue)toast("DERROTADO: "+e.name,"#ffd25a");
    }else if(xp)addXP(xp);
    // el nivel lo lleva también el servidor: la vida que manda ya viene completa si subió
  }
  for(const [id,tipo,x,y,z,t,dura,jid,p2] of m.f||[])if(CONFIG.efectos[tipo]||HABZ[tipo])zonaPone(zonaNueva(tipo,x,y,z,null,{id,t,dura,jid,p2}));
  gestosRecibe(m.k2);
  for(const a of m.x||[])redAtaque(a);
  for(const [quien,id,x,y,z,fuerza,dist] of m.s||[]){
    const o=otros.get(quien);
    if(!o||!o.K.player.visible)continue;
    const lejos=Math.hypot(o.pos.x-camera.position.x,o.pos.z-camera.position.z),a=Object.hasOwn(ARMAS,id)&&ARMAS[id];
    if(a&&lejos<a.ruido*2+12)audDesde(o.pos,()=>sfxArma(id,"tiro",fuerza,0.8*Math.pow(1-lejos/(a.ruido*2+12),1.5))); // de lejos llega más bajo y apagado
    if(lejos>70)continue;
    o.K.alza=Math.asin(clamp(y,-1,1)); // los demás también ven que apunta hacia arriba
    cargaTiro(o.K,id);
    ZR.ajeno=true; // se ve y se oye, pero no daña: de eso ya avisó el PC de quien disparó
    try{dispararArma({local:false,id:quien,st:{...o.s,x:o.pos.x,y:o.pos.y,z:o.pos.z,hp:1},prog:{lvl:1,voc:o.vocacion}},id,[x,y,z],{fuerza,dist});}
    finally{ZR.ajeno=false;}
  }
}
function redQuitar(id){const e=ZR.porId.get(id);if(e){ZR.porId.delete(id);removeEnemy(e);}}
// repite un ataque del servidor, adelantado lo que demora ir y volver: así la onda llega a mis pies cuando el servidor la revisa
function redAtaque([k,azar,obj,args]){
  if(!ZA_RED.includes(k))return;
  let e=null,falta=false;
  const a=args.map(v=>{if(!v||v.e===undefined)return v;e=ZR.porId.get(v.e);if(!e)falta=true;return e;});
  if(falta)return; // lanzado por uno que no veo
  if(e&&obj){
    e.objSt={x:obj[1],y:obj[2],z:obj[3],vx:obj[4],vz:obj[5]};
  }
  const s=simSeed;simSemilla(azar);
  const q=ZA[k](...a);
  simSemilla(s);
  if(q)q.t=Math.min(0.3,red.med.ida/1000);
}
const redMomento=()=>ZR.reloj===null?0:performance.now()/1000+ZR.reloj-ZR.atraso; // qué momento del servidor se está viendo
// cada cuadro: pone a los enemigos donde estaban hace un momento, entre dos posiciones ya recibidas
function updZombisRed(dt){
  if(ZR.reloj===null)return;
  ZR.atraso+=clamp(clamp(ZR.tarde+1/CR_.enviosEnemigos+0.05,0.15,0.5)-ZR.atraso,-0.05*dt,0.4*dt);
  const t=redMomento();
  for(const e of enemies){
    const B=e.buf;if(!B||!B.length)continue;
    while(B.length>2&&B[1].t<=t)B.shift();
    const p=B[0],q=B[1]||p,u=q===p?1:clamp((t-p.t)/(q.t-p.t||1),0,1),x=lerp(p.x,q.x,u),z=lerp(p.z,q.z,u);
    const nuevo=!e.g.visible,mv=nuevo||dt<=0?0:Math.hypot(x-e.x,z-e.z)/dt;
    e.vmed=(e.vmed||0)+(mv-(e.vmed||0))*Math.min(1,10*dt);
    e.x=x;e.z=z;e.air=lerp(p.air,q.air,u);e.y=lerp(p.y,q.y,u);
    let r=q.r-p.r;while(r>Math.PI)r-=6.2832;while(r<-Math.PI)r+=6.2832;
    e.g.rotation.y=p.r+r*u;
    e.flash-=dt;e.g.visible=true;
    e.g.position.set(x,e.y+e.air,z);
    zAnimate(e,dt*(typeof INT!=="undefined"&&INT.lento||1),e.vmed);
    dibujarEnemigo(e);
    if(e.isBoss&&!e.announced&&e.prov>0&&Math.hypot(st.x-x,st.z-z)<38){e.announced=true;toast(e.name,"#ff6a4a");}
  }
  ZA.update(dt);
}
