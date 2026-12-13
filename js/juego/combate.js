/* Metrorunners · js/juego/combate.js — habilidades, enemigos, campamentos, luces dinámicas y ambiente por barrio.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Combate ================= */
const enemies=[];
const HAB=CONFIG.habilidades;
const SK=[{n:"ARMA",k:"1",lvl:1,cost:0,cd:1}, // el arma que llevas en la mano (js/juego/armas.js)
{n:"PULSO",k:"2",lvl:HAB.pulso.nivel,cost:HAB.pulso.energia,cd:HAB.pulso.recarga},{n:"PERRO",
k:"3",lvl:HAB.perro.nivel,cost:HAB.perro.energia,cd:HAB.perro.recarga},{
  n:"VÍNCULO",k:"4",lvl:HAB.vinculo.nivel,prof:"vet",cost:HAB.vinculo.energia,cd:HAB.vinculo.recarga
}];
const skUnlocked=i=>prog.lvl>=SK[i].lvl&&(!SK[i].prof||prog.prof===SK[i].prof);
// proyectiles enemigos (los propios están en armas.js)
const ebolts=[],_eb=[];
const _eboltGeo=new THREE.BoxGeometry(0.2,0.2,0.2),_eboltMat=new THREE.MeshBasicMaterial({color:0xff3050});
for(let i=0;i<20;i++){
  const m=new THREE.Mesh(_eboltGeo,_eboltMat);
  m.visible=false;
  scene.add(m);
  const g=glow(0xff2040,1.6,1.6,0.9);
  m.add(g);
  ebolts.push({m,a:false,vx:0,vy:0,vz:0,life:0});
}
const nova=new THREE.Mesh(new THREE.RingGeometry(0.9,1,40),new THREE.MeshBasicMaterial({color:0x22e8ff,
transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false,fog:false}));
nova.rotation.x=-Math.PI/2;
nova.visible=false;
scene.add(nova);
let novaT=0;
const _d=new THREE.Vector3();
const NOISES=[];
function emitNoise(x,z,r,type){
  if(enRed){redRuido(r);return;} // lo oyen los enemigos del servidor
  NOISES.push({x,z,r,life:type==="shot"?1.8:1.1,type:type||"world"});
  if(NOISES.length>28)NOISES.shift();
}
function updateNoises(dt){
  for(let i=NOISES.length-1;i>=0;i--){NOISES[i].life-=dt;if(NOISES[i].life<=0)NOISES.splice(i,1);}
}
// ¿el enemigo e ve al jugador cuyo estado es st? (d = distancia horizontal)
// ¿hay un muro entre (x,y,z) y el jugador? A la altura del pecho: por encima de una barricada sí se alcanza. Una puerta abierta no tapa
function golpeTapado(x,y,z,st){
  const ty=st.y+(st.sigilo?0.9:1.4),dx=st.x-x,dy=ty-y,dz=st.z-z,L=Math.hypot(dx,dy,dz);
  if(L<0.05)return false;
  return rayHit(qBoxes(Math.min(x,st.x)-.1,Math.max(x,st.x)+.1,Math.min(z,st.z)-.1,Math.max(z,st.z)+.1),x,y,z,dx/L,dy/L,dz/L,0,L)<L-0.01;
}
const pechoDe=e=>e.y+Math.min(e.h*0.75,1.4);
function enemyCanSee(e,d,st=players[0].st){
  const max=e.vision||24;
  if(d>max||ZONAS.length&&zonaCiega(e,st,d))return false; // humo de por medio, o una bengala lo distrae
  const fx=-Math.sin(e.g.rotation.y),fz=-Math.cos(e.g.rotation.y);
  const dot=(st.x-e.x)*fx+(st.z-e.z)*fz;
  if(dot/d<Math.cos(e.fov||1.75))return false;
  const ox=e.x,oy=e.y+e.h*.68,oz=e.z,tx=st.x,ty=st.y+(st.sigilo?CONFIG.sigilo.altura:1),tz=st.z;
  const dx=tx-ox,dy=ty-oy,dz=tz-oz,L=Math.hypot(dx,dy,dz)||1;
  const q=qBoxes(Math.min(ox,tx)-.2,Math.max(ox,tx)+.2,Math.min(oz,tz)-.2,Math.max(oz,tz)+.2);
  return rayHit(q,ox,oy,oz,dx/L,dy/L,dz/L,.25,Math.max(.3,L-.25))>=L-.3; // con más holgura veían a quien estaba pegado al otro lado de un muro
}
// lo mismo, pero el muro de por medio se vuelve a revisar solo si alguno se movió o pasaron 8 pasos: con cientos de zombis es lo más caro
function veA(e,d,st){
  const V=e.vistas||(e.vistas=new Map());let v=V.get(st);
  if(v&&v.n-->0&&Math.abs(v.x-st.x)+Math.abs(v.z-st.z)+Math.abs(v.ex-e.x)+Math.abs(v.ez-e.z)<0.6&&v.ry===e.g.rotation.y)return v.ve;
  if(!v)V.set(st,v={});
  v.n=8;v.x=st.x;v.z=st.z;v.ex=e.x;v.ez=e.z;v.ry=e.g.rotation.y;
  return v.ve=enemyCanSee(e,d,st);
}
/* ---- objetivo: a qué jugador persigue cada enemigo (e.obj) ----
   Prefiere a los que ve; entre esos, el más cercano, y no suelta al actual salvo que otro esté claramente más cerca.
   Los que están en zona segura o caídos solo cuentan si no queda nadie más. Con un jugador siempre es ese. */
const jugadorFuera=j=>!!j.st.pm||inSafe(j.st.x,j.st.z)||j.st.hp<=0;
const OBJ={j:null,d:0,fuera:false,seen:false};
function elegirObjetivo(e){
  let best=null,bestK=Infinity;
  for(const j of players){
    const d=Math.max(0.001,Math.hypot(j.st.x-e.x,j.st.z-e.z)),fuera=jugadorFuera(j),seen=!fuera&&d<=(e.vision||24)&&veA(e,d,j.st);
    const k=d*(j===e.obj?(CC_.cambioObjetivo||0.7):1)+(fuera?2e6:seen?0:1e6);
    if(k<bestK){bestK=k;best=j;OBJ.d=d;OBJ.fuera=fuera;OBJ.seen=seen;}
  }
  e.obj=OBJ.j=best;
  return OBJ;
}
// estado del jugador que persigue e (si se fue de la partida, el primero de la lista)
const objetivoSt=e=>e&&e.objSt||(e&&e.obj&&players.includes(e.obj)?e.obj:players[0]).st;
function pointInBox(x,y,z,pad){
  for(const b of qBoxes(x-pad-0.01,x+pad+0.01,z-pad-0.01,z+pad+0.01)){
    if(x>b.x0-pad&&x<b.x1+pad&&y>b.y0-pad&&y<b.y1+pad&&z>b.z0-pad&&z<b.z1+pad)return b;
  }
  return null;
}
// rayo cámara→mira contra las cajas de la zona: una sola consulta a la grilla y prueba exacta por planos (antes: 95 pointInBox)
function rayHit(L,px,py,pz,dx,dy,dz,t0,t1){let best=t1;
  for(const b of L){let a=t0,c=best;
    if(Math.abs(dx)<1e-9){if(px<=b.x0||px>=b.x1)continue;
    }else{
      let p=(b.x0-px)/dx,q=(b.x1-px)/dx;
      if(p>q){const w=p;
      p=q;
      q=w;
      }if(p>a)a=p;
      if(q<c)c=q;
      if(a>c)continue;
    }
    if(Math.abs(dy)<1e-9){if(py<=b.y0||py>=b.y1)continue;
    }else{
      let p=(b.y0-py)/dy,q=(b.y1-py)/dy;
      if(p>q){const w=p;
      p=q;
      q=w;
      }if(p>a)a=p;
      if(q<c)c=q;
      if(a>c)continue;
    }
    if(Math.abs(dz)<1e-9){if(pz<=b.z0||pz>=b.z1)continue;
    }else{
      let p=(b.z0-pz)/dz,q=(b.z1-pz)/dz;
      if(p>q){const w=p;
      p=q;
      q=w;
      }if(p>a)a=p;
      if(q<c)c=q;
      if(a>c)continue;
    }
    if(a<best)best=a;}
  return best;}
function castPulse(){
  novaT=0.32;
  nova.visible=true;
  nova.position.set(st.x,st.y+0.15,st.z);
  puff(st.x,st.y+0.3,st.z,18,0x22e8ff,7,2);
  sfx("pulse");emitNoise(st.x,st.z,48,"pulse");
  st.shake=Math.max(st.shake,0.15);
  for(const e of enemies.slice()){
    if(Math.hypot(e.x-st.x,e.z-st.z)<HAB.pulso.radio&&Math.abs(e.y-st.y)<4){
      hitEnemy(e,HAB.pulso.dano*dmgMul(),e.x-st.x,e.z-st.z,10,0.7);
    }
  }
  return true;}
let charge=null;
function castDog(){let best=null,bd=HAB.perro.alcance;
for(const e of enemies){
  const d=Math.hypot(e.x-st.x,e.z-st.z);
  if(d<bd){bd=d;
  best=e;
  }
}
  if(!best){toast("SIN OBJETIVO","#ff8a1f");return false;}charge={e:best,ph:0,t:0};emitNoise(st.x,st.z,24,"dog");sfx("dog");return true;}
function castLink(){
  camera.getWorldDirection(_d);let dx=_d.x,dz=_d.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  if(enRed){if(red.usar||st.viT>0||st.pm)return false;red.usar=VINCULO;dx=-Math.sin(cam.yaw);dz=-Math.cos(cam.yaw);} // el salto lo da redPaso
  else{
  st.vx=dx*26;
  st.vz=dz*26;
  st.vy=7.5;
  st.onGround=false;
  st.sliding=false;
  st.dashT=0.1;
  st.airJumps=1;
  st.dashes=1;
  st.face=Math.atan2(-dx,-dz);
  }
  dog.position.set(st.x-dx,st.y,st.z-dz);
  puff(st.x,st.y+0.2,st.z,14,0xffe14a,4,2);
  tone(300,1100,0.25,"sawtooth",0.05);
  st.shake=Math.max(st.shake,0.12);
  return true;
  }
function trySkill(i){if(!skUnlocked(i)||st.cd[i]>0)return;const S=SK[i];if(st.en<S.cost){if(i>0)toast("SIN ENERGÍA","#ff8a1f");return;}
  const ok=[disparar,castPulse,castDog,castLink][i]();if(ok){st.en-=S.cost;if(i)st.cd[i]=S.cd;}}
function hurt(n,j=players[0]){const st=j.st;if(enRed)return; // la vida la lleva el servidor (redVida)
if(st.invuln>0||st.hp<=0)return;
const dmg=Math.max(1,n-armaduraDe(j));
st.hp-=dmg;
st.invuln=0.55;
st.shake=Math.max(st.shake,0.25);
if(j.local)flashK=1;
sfx("hurt");
popup("-"+Math.round(dmg),st.x,st.y+2,st.z,"#ff5060");
  if(st.hp<=0){
    if(typeof ZA!=="undefined"&&players.every(q=>q.st.hp<=0))ZA.clear();
    if(redCae(j))return;
    if(j.local)toast("FUERA DE COMBATE","#ff5060",true);
    respawn(j);
    st.hp=hpMax(j.prog);
    st.en=enMax(j.prog);
    st.invuln=1.5;
  }
  }
// suma XP a un progreso; true si subió de nivel
function sumarXP(pg,n){pg.xp+=n;let up=false;while(pg.xp>=need(pg.lvl)){pg.xp-=need(pg.lvl);pg.lvl++;up=true;}return up;}
function addXP(n){
  const antes=trajeDeNivel(prog.lvl);
  if(sumarXP(prog,n)){st.hp=hpMax();
  st.en=enMax();
  toast("NIVEL "+prog.lvl,"#9dffc9",true);
  tone(400,1200,0.4,"triangle",0.06);
  puff(st.x,st.y+0.5,st.z,24,0xffd23f,5,5);
    if(prog.lvl===2)setTimeout(()=>toast("NUEVA HABILIDAD: PULSO (2)"),2300);
    if(prog.lvl===3)setTimeout(()=>toast("NUEVA HABILIDAD: PERRO (3)"),2300);
    if(prog.lvl===SK[3].lvl&&prog.prof==="vet")setTimeout(()=>toast("NUEVA HABILIDAD: VÍNCULO (4)"),2300);
    if(trajeDeNivel(prog.lvl)>antes){prog.traje=null;trajePone(CUERPO,trajeMio());setTimeout(()=>toast("TRAJE NUEVO: "+trajeNombre(prog.voc,trajeMio()).toUpperCase()),2300);}}
  saveProg();}
/* ---- enemigos: zombis Vóxel HD y abominaciones en campamentos MMORPG ---- */
const CC_=CONFIG.campamentos||{};
const DG_=CC_.director||{};
const THREAT={danger:0,active:0,target:0,nearby:0,pressure:0,pulse:0,lastZone:null};
function threatDanger(x,z){
  try{return clamp(Math.round(MAIPU_MAP.dangerAt(x,z)),0,5);}catch(e){return 1;}
}
function campAlert(c,x,z,t){
  if(!c)return;
  c.alertT=Math.max(c.alertT||0,t||DG_.alertaGrupo||4.5);
  c.lastX=x;c.lastZ=z;
}
function patrolEnemy(e,sp){
  const c=e.camp;
  if(!c||!c.patrol||!c.patrol.length){wander(e,sp);return;}
  if(c.patrolWait>0){_wm[0]=_wm[1]=0;return;}
  // cada uno va a su lugar alrededor del punto, en espiral, para que la horda no se amontone
  const p=c.patrol[c.patrolIndex%c.patrol.length],n=Math.max(0,e.slot),R=n?0.8*Math.sqrt(n):0,
    dx=p.x+Math.cos(n*2.4)*R-e.x,dz=p.z+Math.sin(n*2.4)*R-e.z,d=Math.hypot(dx,dz);
  if(d<1.1){
    if(e.slot===0){c.patrolIndex=(c.patrolIndex+1)%c.patrol.length;c.patrolWait=DG_.esperaPatrulla||2.2;}
    _wm[0]=_wm[1]=0;return;
  }
  _wm[0]=dx/d*sp;_wm[1]=dz/d*sp;
}
function updateCampGroups(dt){
  for(const c of CAMPS){
    if(!c.active)continue;
    c.patrolWait=Math.max(0,(c.patrolWait||0)-dt);
    c.alertT=Math.max(0,(c.alertT||0)-dt);
  }
}
function campTarget(c,d){
  const danger=threatDanger(c.x,c.z),table=DG_.densidadPorPeligro||[];
  let mult=table[danger]==null?1:table[danger];
  mult*=DG_.multiplicadorCampamento||1;
  if(c.temple)mult*=1.12;
  if(d<42)mult*=1.08;
  const base=c.baseCount||c.count||6;
  return (c.mult||CC_.multiplicador||1)*Math.max(base,Math.min(base+(DG_.maxExtraCampamento||8),Math.round(base*mult)));
}
function directorBudget(){
  const max=DG_.maxActivos||CC_.maxActivos||44;
  THREAT.active=enemies.length;
  THREAT.target=0;THREAT.nearby=0;
  for(const c of CAMPS){
    if(c.active){THREAT.target+=c.targetCount||c.count;THREAT.nearby++;}
  }
  let playerDanger=0;
  for(const j of players)playerDanger=Math.max(playerDanger,threatDanger(j.st.x,j.st.z));
  THREAT.danger=playerDanger;
  THREAT.pressure=clamp((THREAT.target/max)+(playerDanger*0.045),0,1.5);
  return max;
}
function spawnEnemy(v,x,z,lvl){return spawnZombieAt(v||"walker",x,z,{lvl:lvl||1});}
function groundYAt(x,z){
  let y=0;
  for(const b of qBoxes(x-0.3,x+0.3,z-0.3,z+0.3)){
    if(b.tag==="f"&&b.y1<=1.8&&b.y1>y)y=b.y1;
  }
  return y;
}
function eOverlap(e,x,z){
  for(const b of qBoxes(x-e.r-0.12,x+e.r+0.12,z-e.r-0.12,z+e.r+0.12)){
    if(b.tag==="f")continue;
    if(x+e.r>b.x0&&x-e.r<b.x1&&z+e.r>b.z0&&z-e.r<b.z1&&e.y+e.h>b.y0+0.25&&e.y<b.y1)return b;
  }
  return null;
}
function moveEnemy(e,dt){
  let nx=e.x+e.vx*dt;
  let b=eOverlap(e,nx,e.z),pu=b&&b.pu;if(!b)e.x=nx;
  let nz=e.z+e.vz*dt;
  b=eOverlap(e,e.x,nz);if(!b)e.z=nz;
  if((pu=pu||b&&b.pu)&&e.prov>0&&!enRed)puertaEmpujar(pu,dt);
  e.x=clamp(e.x,WX0+4,WX1-4);
  e.z=clamp(e.z,WZ0+4,WZ1-4);
  if(!e.air)e.y=groundYAt(e.x,e.z);
}
// j: jugador que golpeó (la manada va hacia él). La XP sigue siendo del jugador local hasta que el servidor la reparta.
function hitEnemy(e,dmg,kx,kz,kb,stun,j=players[0],zona=0){ // zona: punto débil del jefe (Ariete o Sudario)
  if(!e||e.hp<=0)return;
  const st=j.st;
  if(e.pint>0)dmg*=CMB.pinturaDano; // marcado con pintura
  if(enRed){redGolpe(e,dmg,kx,kz,kb,stun,zona);return;} // lo aplica el servidor; aquí solo se ve
  if(e.ari)dmg=arieteGolpe(e,dmg,kb,zona,j);
  if(e.sud&&!(dmg=sudarioGolpe(e,dmg,kb,zona,j)))return; // hundido en su niebla no le llega nada
  e.hp-=dmg;e.flash=0.11;
  e.prov=Math.max(e.prov,10);
  // aggro de manada dentro del mismo campamento
  if(e.camp){
    for(const o of enemies){
      if(o.camp===e.camp&&Math.hypot(o.x-e.x,o.z-e.z)<32){
        o.prov=Math.max(o.prov,8);o.alert=Math.max(o.alert||0,3.2);
        o.lastX=st.x;o.lastZ=st.z;campAlert(o.camp,st.x,st.z,3.2);
      }
    }
  }
  const l=Math.hypot(kx,kz)||1,res=e.kbRes||1;
  e.kx=kx/l*(kb||4)*res;
  e.kz=kz/l*(kb||4)*res;
  e.stun=Math.max(e.stun,(stun||0.14)*res);
  popup(String(Math.round(dmg)),e.x,e.y+e.h+0.6,e.z,e.isBoss?"#ffaa3a":"#ffe14a");
  sfx(e.ari?SIN_DIBUJO?e.ari.son:arieteImpacto(e,e.ari.parte,j):e.sud&&!SIN_DIBUJO?sudarioImpacto(e,e.sud.parte,zona):"hit",{boss:e.isBoss});
  if(e.hp<=0)killEnemy(e,j);
}
function bloaterBurst(e,col,rad,dmg){
  puff(e.x,e.y+0.9,e.z,28,col,6.5,4.5);
  sfx("boom");
  if(typeof ZA!=="undefined")ZA.charco(e.x,e.z,rad,col,6.5);
  for(const j of players){const st=j.st;if(Math.hypot(st.x-e.x,st.z-e.z)<rad&&st.y<1.6&&st.dashT<=0&&!golpeTapado(e.x,pechoDe(e),e.z,st))hurt(dmg,j);}
}
const xpEnemigo=(e,pg)=>Math.max(2,Math.round((CC_.xpBaseZombi||18)*(1+0.26*(e.lvl-1))*(e.isBoss?(CC_.xpMultJefe||4.5):1)*(e.xpMul||1)*clamp(1+0.12*(e.lvl-pg.lvl),0.3,1.7)));
function killEnemy(e,j=players[0]){
  const i=enemies.indexOf(e);
  if(i<0)return;
  removeEnemy(e);
  if(e.zm)zCorpse(e);
  puertaLlave(e);
  if(e.variant==="bloater")bloaterBurst(e,0x8aff3a,3.4,10+e.lvl*1.1);
  else if(e.abom&&e.abom.revienta)bloaterBurst(e,0x5dff4a,5.4,16+e.lvl*1.3);
  if(e.camp&&e.slot>=0&&e.camp.slots[e.slot]===e){
    const danger=threatDanger(e.x,e.z),scale=(DG_.respawnPorPeligro||[])[danger]||1;
    const rt=e.isBoss?(CC_.respawnJefe||95):(CC_.respawnNormal||34);
    e.camp.slots[e.slot]={t:rt*scale+simRnd()*12};
  }
  if(CONFIG.pantalla.marcasGolpe)puff(e.x,e.y+0.5*e.sc,e.z,e.isBoss?34:14,e.isBoss?0xff4a3a:0x8a2428,e.isBoss?7:4.5,e.isBoss?5:3.5);
  if(redMundo){redPremio(e,j);return;} // en el servidor
  premioEnemigo(e,xpEnemigo(e,prog),true);
}
// lo que recibe el jugador de este PC. mia: lo mató él (la munición es para quien lo mata; la XP, para todos los que estaban cerca)
function premioEnemigo(e,xp,mia){
  if(mia){prog.kills++;sueltaMunicion(e);}
  sueltaBotin(e); // materiales: compartidos, a todos los que reciben la XP
  popup("+"+xp+" XP",e.x,e.y+e.h+0.8,e.z,"#22e8ff");
  addXP(xp);
  if(e.isBoss){
    toast("DERROTADO: "+e.name,"#ffd25a");
    tone(220,520,0.35,"triangle",0.06);
  }
  if(charge&&charge.e===e)charge.ph=1;
}
// paseo dentro del campamento; deja la velocidad en _wm
const _wm=[0,0];
function wander(e,sp){
  _wm[0]=_wm[1]=0;
  if(e.wt<=0){
    e.wt=simRR(2.2,5.4);
    const rad=e.isBoss?Math.min(5,e.camp?e.camp.radius*0.35:4):(e.camp?e.camp.radius:8);
    const a=simRR(0,6.283),r=simRR(0,rad);
    e.tx=e.home.x+Math.cos(a)*r;
    e.tz=e.home.z+Math.sin(a)*r;
  }
  const tx=e.tx-e.x,tz=e.tz-e.z,td=Math.hypot(tx,tz);
  if(td>0.85){_wm[0]=tx/td*sp;_wm[1]=tz/td*sp;}
}
function bossSummon(e,variant,n){
  let aliveSum=0;
  for(const o of enemies)if(o.owner===e)aliveSum++;
  const maxSum=4;
  for(let i=0;i<n&&aliveSum<maxSum&&enemies.length<directorBudget()+6;i++){
    const a=simRR(0,6.283),r=simRR(2.5,5.5),sx=e.x+Math.cos(a)*r,sz=e.z+Math.sin(a)*r;
    const m=spawnZombieAt(variant,sx,sz,{lvl:Math.max(1,e.lvl-2),camp:e.camp,slot:-1,owner:e});
    if(m){m.prov=12;aliveSum++;}
  }
}
function triggerBossAttack(e,d){
  if(typeof ZA==="undefined"||ZA.busy(e))return false;
  const st=objetivoSt(e),dmg=Math.round((CC_.danoBaseZombi||5)+(CC_.danoEscalaNivel||0.95)*e.lvl);
  let pool=[];
  if(e.bossKey==="boss")pool=["salto","ondas","lluvia","abanico"];
  else if(e.bossKey==="mini")pool=["golpe","ondas"];
  else if(e.abom){
    pool=e.abom.ataques.slice();
    if(e.abom.golpe)pool.push("golpe");
  }
  if(!pool.length)return false;
  const pick=pool[(e.atkIdx++)%pool.length];
  zAttack(e);
  if(pick==="acido")ZA.lob(e,st.x+st.vx*0.35,st.z+st.vz*0.35,{col:0x7eff3a,dmg:dmg*1.1,r:2.0,charco:6.5});
  else if(pick==="lluviaAcido")ZA.lluvia(e,{n:5,col:0x68ff3a,dmg:dmg,r:1.8,charco:5});
  else if(pick==="abanicoAcido")ZA.fan(e,{n:5,spread:0.8,col:0x7eff3a,dmg:dmg});
  else if(pick==="abanico")ZA.fan(e,{n:5,spread:0.75,col:0xff4a3a,dmg:dmg*1.1});
  else if(pick==="salto"){if(d>4.5)ZA.salto(e,{dmg:dmg*1.5,r:3.4,col:0xff5a3a});else ZA.onda(e.x,e.z,{max:11,v:9.5,dmg:dmg,col:0xff5a3a});}
  else if(pick==="telarana")ZA.lob(e,st.x+st.vx*0.25,st.z+st.vz*0.25,{col:0xd8dce4,dmg:dmg*0.6,r:1.9,web:true});
  else if(pick==="ondas"){
    ZA.onda(e.x,e.z,{max:13,v:9.5,dmg:dmg,col:0xff5238});
    ZA.later(0.85,()=>{if(enemies.includes(e))ZA.onda(e.x,e.z,{max:14,v:10.5,dmg:dmg,col:0xff7a3a});});
  }else if(pick==="golpe"){
    const col=(e.abom&&e.abom.golpeCol)||0xff3a2a,maxR=11*((e.abom&&e.abom.golpeR)||1);
    for(const j of players)j.st.shake=Math.max(j.st.shake||0,0.4);
    puff(e.x,e.y+0.4,e.z,26,col,6,3);
    sfx("boom");
    ZA.onda(e.x,e.z,{max:maxR,v:9.5,dmg:dmg*1.2,col});
  }else if(pick==="succion"){if(d<17)ZA.succion(e,{t:2.1,dmg:dmg*1.5,r:4.2});else ZA.fan(e,{n:4,col:0xff3a5a,dmg});}
  else if(pick==="rayoBajo")ZA.rayo(e,{alto:false,col:0x30e8ff,dmg:dmg*1.15});
  else if(pick==="rayoAlto")ZA.rayo(e,{alto:true,col:0x30e8ff,dmg:dmg*1.15});
  else if(pick==="orbes")ZA.orbes(e,{n:3,col:0xc66eff,dmg:dmg});
  else if(pick==="grito"){
    ZA.onda(e.x,e.z,{max:14,v:10,dmg:dmg,col:0xc66eff});
    for(const o of enemies)if(Math.hypot(o.x-e.x,o.z-e.z)<34)o.prov=Math.max(o.prov,10);
  }else if(pick==="llamar"){bossSummon(e,"walker",2);ZA.onda(e.x,e.z,{max:9,v:8,dmg:dmg*0.7,col:0xc66eff});}
  else if(pick==="larvas")ZA.lluvia(e,{n:6,col:0xd8ff3a,dmg:dmg,r:1.7,charco:4});
  else if(pick==="crias")bossSummon(e,"reptante",2);
  else if(pick==="puas")ZA.puas(e,{col:0xff6a3a,dmg:dmg*1.2});
  else if(pick==="lluvia")ZA.lluvia(e,{n:6,col:0xff5a3a,dmg:dmg*1.15,r:2.0});
  return true;
}
function separateEnemies(dt){
  const n=enemies.length;
  for(let i=0;i<n;i++){
    const a=enemies[i];
    if(a.air)continue;
    for(let j=i+1;j<n;j++){
      const b=enemies[j];
      if(b.air)continue;
      const dx=b.x-a.x,dz=b.z-a.z,minD=(a.r+b.r)*0.95;
      const d2=dx*dx+dz*dz;
      if(d2>=minD*minD||d2<1e-6)continue;
      const d=Math.sqrt(d2),ov=(minD-d)*Math.min(1,dt*7);
      const ux=dx/d,uz=dz/d,wa=a.ari||a.sud?0:a.isBoss?0.15:0.5,wb=b.ari||b.sud?0:b.isBoss?0.15:0.5;
      if(!eOverlap(a,a.x-ux*ov*wa,a.z-uz*ov*wa)){a.x-=ux*ov*wa;a.z-=uz*ov*wa;}
      if(!eOverlap(b,b.x+ux*ov*wb,b.z+uz*ov*wb)){b.x+=ux*ov*wb;b.z+=uz*ov*wb;}
    }
  }
}
function updEnemy(e,dt){
  const O=elegirObjetivo(e),j=O.j,st=j.st,seen=O.seen,safe=O.fuera,d=O.d,dx=st.x-e.x,dz=st.z-e.z;
  e.cool-=dt;e.spCd-=dt;e.flash-=dt;e.ph+=dt;e.prov-=dt;e.wt-=dt;
  const hx0=e.home.x-e.x,hz0=e.home.z-e.z,hd=Math.max(0.001,Math.hypot(hx0,hz0));
  if(e.owner&&!enemies.includes(e.owner)&&d>48){removeEnemy(e);return;}
  if(hd>e.leash)e.ret=true;
  else if(e.ret&&hd<6){e.ret=false;e.hp=Math.min(e.max,e.hp+e.max*0.35);}
  if(seen){
    e.lastX=st.x;e.lastZ=st.z;e.alert=Math.max(e.alert,2.8);e.prov=Math.max(e.prov,2.8);campAlert(e.camp,st.x,st.z);
  }else{
    for(const n of NOISES){
      const nd=Math.hypot(n.x-e.x,n.z-e.z);
      if(nd<=n.r){e.lastX=n.x;e.lastZ=n.z;e.alert=Math.max(e.alert,n.type==="shot"?3.8:2.4);e.prov=Math.max(e.prov,2.4);campAlert(e.camp,n.x,n.z,n.type==="shot"?3.8:2.4);break;}
    }
  }
  let tx=seen?st.x:e.lastX,tz=seen?st.z:e.lastZ;
  const rawDx=tx-e.x,rawDz=tz-e.z,rawD=Math.max(.001,Math.hypot(rawDx,rawDz));
  if(!seen&&e.camp&&e.camp.alertT>0){
    const side=(e.slot%3)-1,spread=DG_.distanciaFlanqueo||3.2;
    tx+=-rawDz/rawD*side*spread;tz+=rawDx/rawD*side*spread;
  }
  [tx,tz]=tacticalTarget(e,tx,tz,seen);
  const tdx=tx-e.x,tdz=tz-e.z,td=Math.max(.001,Math.hypot(tdx,tdz));
  const known=!e.ret&&!safe&&(e.prov>0||e.alert>0);
  const agg=known;
  e.state=seen?"chase":known?"investigate":e.ret?"return":"wander";
  if(agg&&e.isBoss&&!e.announced&&d<38){
    e.announced=true;
    toast(e.name+(e.abom&&e.abom.aviso?" · "+e.abom.aviso:""),"#ff6a4a");
  }
  const locked=typeof ZA!=="undefined"&&ZA.busy(e);
  let mx=0,mz=0;
  if(e.stun>0){e.stun-=dt;}
  else if(!locked){
    if(agg){
      const meleeR=e.r+0.88;
      if(e.variant==="spitter"){
        const rad=td>(DG_.spitterMax||14)?1:td<(DG_.spitterMin||8.5)?-0.7:0;
        mx=tdx/td*rad*e.speed;mz=tdz/td*rad*e.speed;
        if(seen&&d<22&&e.spCd<=0&&typeof ZA!=="undefined"){
          e.spCd=simRR(3.4,4.8);
          zAttack(e);
          ZA.lob(e,st.x+st.vx*0.3,st.z+st.vz*0.3,{col:0x88ff3a,dmg:5+e.lvl*0.9,r:1.5,charco:5});
        }
      }else{
        if(e.role==="commander"){
          const min=DG_.screamerMin||13,max=DG_.screamerMax||20,rad=td>max?1:td<min?-1:0;
          mx=tdx/td*rad*e.speed;mz=tdz/td*rad*e.speed;
        }else if(td>meleeR*0.85){mx=tdx/td*e.speed;mz=tdz/td*e.speed;}
        if(e.variant==="screamer"&&seen&&d<14&&e.spCd<=0&&typeof ZA!=="undefined"){
          e.spCd=simRR(5.4,7.0);
          zAttack(e);
          ZA.onda(e.x,e.z,{max:11,v:9.5,dmg:4+e.lvl*0.8,col:0xc66eff});
          for(const o of enemies)if(Math.hypot(o.x-e.x,o.z-e.z)<26){o.prov=Math.max(o.prov,9);o.alert=Math.max(o.alert||0,4);o.lastX=st.x;o.lastZ=st.z;}campAlert(e.camp,st.x,st.z,4);
        }
        if(e.isBoss&&seen&&d<24&&e.spCd<=0){
          if(triggerBossAttack(e,d))e.spCd=(CC_.ataqueJefeCd||4.4)*(e.bossKey==="boss"?0.82:1)+simRR(0,1.4);
        }
      }
      if(seen&&d<meleeR&&Math.abs(st.y-e.y)<e.h+0.8&&e.cool<=0&&golpeTapado(e.x,pechoDe(e),e.z,st))e.cool=0.2; // hay un muro: no alcanza
      else if(seen&&d<meleeR&&Math.abs(st.y-e.y)<e.h+0.8&&e.cool<=0){
        const mdmg=(CC_.danoBaseZombi||5)+(CC_.danoEscalaNivel||0.95)*e.lvl*(e.isBoss?1.45:1);
        zAttack(e);
        hurt(mdmg,j);
        e.cool=e.isBoss?1.15:1.05;
        if(e.variant==="bloater")hitEnemy(e,e.hp+1,-dx,-dz,0,0,j);
      }
    }else if(e.ret){
      mx=hx0/hd*e.speed*1.15;mz=hz0/hd*e.speed*1.15;
    }else{
      patrolEnemy(e,e.speed*0.42);mx=_wm[0];mz=_wm[1];
    }
  }
  e.vx=mx+e.kx;e.vz=mz+e.kz;
  e.kx*=Math.max(0,1-7*dt);e.kz*=Math.max(0,1-7*dt);
  if(!locked){
    moveEnemy(e,dt);
    e.g.position.set(e.x,e.y+(e.air||0),e.z);
    const mv=Math.hypot(mx,mz);
    const fx=agg?Math.atan2(-tdx,-tdz):mv<0.2?e.g.rotation.y:Math.atan2(-mx,-mz);
    e.g.rotation.y=fx;
    if(e.zm)zAnimate(e,dt,mv);
  }else if(e.zm){
    zAnimate(e,dt,0);
  }
  if(!SIN_DIBUJO)dibujarEnemigo(e);
}
// tamaño, letrero y barra de vida
function dibujarEnemigo(e){
  e.g.scale.setScalar((e.flash>0&&CONFIG.pantalla.marcasGolpe?1.12:1)*e.sc);
  const topY=e.y+(e.air||0)+e.h+0.45;
  e.lb.visible=CONFIG.pantalla.nombresEnemigos&&Math.hypot(players[0].st.x-e.x,players[0].st.z-e.z)<(e.isBoss?54:CONFIG.mundo.letreroNivel); // letrero: solo dibujo local
  if(e.lb.visible)e.lb.position.set(e.x,topY+0.55,e.z);
  if(CONFIG.pantalla.barrasEnemigos&&e.hp<e.max&&!e.isBoss){
    e.hb.visible=e.hf.visible=true;
    e.hb.position.set(e.x,topY,e.z);
    e.hf.position.set(e.x,topY,e.z);
    e.hb.scale.set(1.15,0.14,1);
    e.hf.scale.set(1.05*Math.max(0.02,e.hp/e.max),0.1,1);
  }else{
    e.hb.visible=e.hf.visible=false;
  }
}
/* ---- luces dinámicas: las 6 fuentes más cercanas ---- */
const LP=[];for(let i=0;i<6;i++){const l=new THREE.PointLight(0xffffff,0,36,1.2);scene.add(l);LP.push({l,src:null,k:0});}
let lpT=0;
function updLights(dt){lpT-=dt;
  if(lpT<=0){lpT=0.25;
  const best=[];
  for(const s of LS){if(s.off)continue;const dx=s.x-camera.position.x,dz=s.z-camera.position.z,dy=s.y-camera.position.y,
  d2=dx*dx+dz*dz+dy*dy*(s.in?5:0.3);
  if(d2>2600)continue;
      if(best.length<6||d2<best[best.length-1].d2){best.push({s,d2});best.sort((a,b)=>a.d2-b.d2);if(best.length>6)best.pop();}}
    const want=best.map(b=>b.s);for(const p of LP)p.keep=p.src&&want.includes(p.src);
    const free=want.filter(s=>!LP.some(p=>p.src===s));let fi=0;
    for(const p of LP){
      if(!p.keep){
        p.pend=null;
        if(p.k<=0.04&&fi<free.length){
          p.src=free[fi++];
          p.l.position.set(p.src.x,p.src.y,p.src.z);
          p.l.color.setHex(p.src.col);
          p.l.distance=p.src.in?8.5:36;
          p.l.decay=p.src.in?2.0:1.2;
          p.keep=true;
        }
      }
    }
    }
  const ci=typeof luzInt==="number"?luzInt:0;
  for(const p of LP){
    const tgt=p.keep?1:0;
    p.k+=(tgt-p.k)*Math.min(1,5*dt);
    const baseMul=p.src&&p.src.in?0.52:(1.5*lerp(1,0.52,ci));
    p.l.intensity=baseMul*p.k*(p.src?p.src.k:1)*(p.src&&p.src.fire?0.7+0.45*Math.sin(tAmb*13+p.src.x)*Math.sin(tAmb*7.3+p.src.z):1);
  }
  }
/* ---- ambiente por barrio ---- */
const _z2=new THREE.Color();
function ss(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);}
const zF=new THREE.Color(0x07160f),zA=new THREE.Color(0x4a8a6a),zH=new THREE.Color(0x5aaa80),
zG=new THREE.Color(0x0a160e);
let zInit=false;
function updZone(dt){const dz=districtAt(st.x,st.z),D=DIS[dz],k=zInit?Math.min(1,1.4*dt):1;zInit=true;
  const ci=typeof luzInt==="number"?luzInt:0;
  zF.lerp(_z2.setHex(D.fog),k);zA.lerp(_z2.setHex(D.amb),k);zH.lerp(_z2.setHex(D.hs),k);zG.lerp(_z2.setHex(D.hg),k);
  scene.fog.color.copy(zF);scene.background.copy(zF);ambL.color.copy(zA);hemiL.color.copy(zH);hemiL.groundColor.copy(zG);
  ambL.intensity=lerp(0.95,0.28,ci);hemiL.intensity=lerp(0.5,0.14,ci);sunL.intensity=lerp(0.72,0.1,ci);
  if(dz!==st.zone)st.zone=dz;
  if(typeof MAIPU_MAP!=="undefined"){
    const lm=MAIPU_MAP.landmarkAt(st.x,st.z),lid=lm?lm.id:null;
    if(lid!==st.landmark)st.landmark=lid;
  }}
/* ---- campamentos MMORPG de zombis y abominaciones ---- */
const lvCache={};
const lvMat={};
function lvSprite(text,col,wide){
  const k=text+col+(wide?"W":"");
  if(!lvCache[k]){
    const W=wide?256:128,c=mkCanvas(W,32),x=c.getContext("2d");
    x.font="bold "+(wide?17:21)+"px monospace";
    x.textAlign="center";
    x.textBaseline="middle";
    x.lineWidth=4;
    x.strokeStyle="#0b0e12";
    x.strokeText(text,W/2,17);
    x.fillStyle=col;
    x.fillText(text,W/2,17);
    lvCache[k]=new THREE.CanvasTexture(c);
  }
  const s=new THREE.Sprite(lvMat[k]||(lvMat[k]=new THREE.SpriteMaterial({map:lvCache[k],fog:false,
  depthTest:false,transparent:true})));
  s.scale.set(wide?4.2:1.7,wide?0.55:0.425,1);
  s.renderOrder=11;
  return s;
}
function lvColor(lv){const d=lv-prog.lvl;return d<=-3?"#9aa4b0":d<=1?"#a6d9a0":d<=3?"#e8d27a":"#f07a66";}
const HBMAT=new THREE.SpriteMaterial({color:0x000000,fog:false,depthTest:false}),HFMAT=new THREE.SpriteMaterial({color:0xff3050,
fog:false,depthTest:false});
function tacticRole(v){
  if(v==="runner")return"flanker";
  if(v==="heavy"||v==="antimotin"||v==="bombero")return"blocker";
  if(v==="spitter")return"zoner";
  if(v==="screamer")return"commander";
  if(v==="bloater"||v==="boca"||v==="madre")return"denial";
  return"line";
}
function tacticalTarget(e,tx,tz,seen){
  const st=objetivoSt(e);
  const dx=tx-e.x,dz=tz-e.z,d=Math.max(.001,Math.hypot(dx,dz));
  if(e.role==="flanker"){
    const side=e.slot%2?1:-1,spread=DG_.distanciaFlanqueo||3.2;
    tx+=-dz/d*side*spread;tz+=dx/d*side*spread;
  }else if(e.role==="blocker"){
    const lead=DG_.anticipacionBloqueo||.8;
    tx=st.x+st.vx*lead;tz=st.z+st.vz*lead;
  }else if(e.role==="commander"&&seen&&d<=(DG_.screamerMin||13)){
    tx=e.x-dx/d*7;tz=e.z-dz/d*7;
  }
  return[tx,tz];
}
let enemyId=0;
function spawnZombieAt(variant,x,z,opts){
  const o=opts||{},isMini=(variant==="mini"),modelV=isMini?"heavy":variant;
  const info=zInfo(modelV),abom=info.abom,isBoss=!!(abom||variant==="boss"||variant==="ariete"||variant==="sudario"||isMini);
  const lvl=o.lvl||1,sc=o.scale||(isMini?2.1:info.sc);
  const r=Math.max(0.36,0.34*sc),h=info.h*sc,y=groundYAt(x,z);
  if(!o.forzar&&eOverlap({r,h,y},x,z))return null;
  const zm=zModel(modelV);
  zm.g.scale.setScalar(sc);
  zm.g.position.set(x,y,z);
  const hb=new THREE.Sprite(HBMAT),hf=new THREE.Sprite(HFMAT);
  hb.visible=hf.visible=false;scene.add(hb);scene.add(hf);hb.renderOrder=hf.renderOrder=10;
  const name=o.bossName||(abom?abom.nombre.toUpperCase():(variant==="boss"?"LA AMALGAMA":(isMini?"EL CAPATAZ":variant.toUpperCase())));
  const lb=isBoss?lvSprite("★ "+name+" · Nv "+lvl,"#ff9a4a",true):lvSprite("Nv "+lvl,lvColor(lvl),false);
  lb.visible=false;scene.add(lb);
  const lvMul=1+(CC_.vidaEscalaNivel||0.22)*(lvl-1);
  let hp=(CC_.vidaBaseZombi||32)*info.hp*lvMul;
  if(variant==="boss")hp=(CC_.vidaBaseZombi||32)*(CC_.vidaAmalgamaMult||8.5)*lvMul;
  else if(abom)hp=(CC_.vidaBaseZombi||32)*(CC_.vidaJefeMult||5.4)*info.hp*lvMul;
  else if(isMini)hp=(CC_.vidaBaseZombi||32)*3.8*lvMul;
  const c=o.camp||null;
  const e={
    id:o.id||++enemyId,type:"zombie",variant,bossKey:isBoss?variant:null,name,isBoss,abom,
    camp:c,slot:o.slot!==undefined?o.slot:-1,owner:o.owner||null,
    lvl,sc,home:{x:c?c.x:x,z:c?c.z:z},
    aggro:isBoss?(CC_.aggroJefe||30):(CC_.aggroBase||22)+(c&&c.temple?6:0),
    leash:(c?c.radius:12)+(CC_.leashExtra||32)+(c&&c.temple?12:0),
    wt:simRR(0,3),tx:x,tz:z,ret:false,prov:0,announced:false,
    zm,g:zm.g,hb,hf,lb,x,y,z,air:0,r,h,hp,max:hp,
    speed:info.speed*(isBoss?1:simRR(0.92,1.08)),
    kbRes:isBoss?0.18:(info.gait==="heavy"?0.45:1),
    cool:simRR(0.4,1.2),spCd:simRR(1.5,3.2),atkIdx:0,
    kx:0,kz:0,stun:0,flash:0,ph:simRnd()*6,vx:0,vz:0,
    vision:isBoss?(DG_.visionBoss||42):(variant==="screamer"?(DG_.visionScreamer||34):(DG_.visionNormal||24)),fov:isBoss?(DG_.fovBoss||2.4):(DG_.fovNormal||1.75),
    alert:0,lastX:x,lastZ:z,state:"idle",role:tacticRole(variant)
  };
  if(zm.ari)arietePrepara(e);
  if(zm.sud)sudarioPrepara(e);
  enemies.push(e);return e;
}
function spawnMob(c,slot){
  const isBossSlot=(slot===0&&!!c.boss);
  if(!isBossSlot&&enemies.length>=directorBudget())return;
  const variant=isBossSlot?c.boss:c.pool[(slot+((simRnd()*c.pool.length)|0))%c.pool.length];
  for(let k=0;k<18;k++){
    const a=simRR(0,6.283),r=isBossSlot?simRR(0,Math.min(4.5,c.radius*0.35)+k*0.6):simRR(1.5,c.radius*(c.targetCount>20?1.5:1)+k*0.4);
    const x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;
    if(inSafe(x,z))continue;
    const e=spawnZombieAt(variant,x,z,{
      lvl:isBossSlot?c.lvl+1:c.lvl,
      camp:c,slot,
      bossName:isBossSlot?c.bossName:null,
      scale:isBossSlot?c.bossScale:null
    });
    if(e){c.slots[slot]=e;return;}
  }
}
function removeEnemy(e){const i=enemies.indexOf(e);if(i>=0)enemies.splice(i,1);if(e.hb)scene.remove(e.hb,e.hf,e.lb);if(e.ari&&!e.zm.cae&&!SIN_DIBUJO)arieteBorra(e);if(e.sud&&!SIN_DIBUJO&&e.hp>0)sudarioBorra(e);}
// cuántos le tocan a cada foco despierto: el tope global se gasta primero en el más cercano a algún jugador
function repartirHorda(rOn){
  let libre=DG_.maxActivos||CC_.maxActivos||44;
  const L=CAMPS.map(c=>({c,d:distJugadores(c.x,c.z)})).filter(q=>q.c.active||q.d<rOn).sort((a,b)=>a.d-b.d);
  for(const {c,d} of L){
    c.targetCount=Math.max(1,Math.min(libre,campTarget(c,d)));libre=Math.max(0,libre-c.targetCount);
    // sobran en un foco que quedó lejos: se sacan los que nadie está viendo
    while(c.slots.length>c.targetCount){
      const s=c.slots[c.slots.length-1];
      if(s&&s.g){if(s.prov>0||distJugadores(s.x,s.z)<60)break;removeEnemy(s);}
      c.slots.pop();
    }
  }
}
function updCamps(dt){
  if(PROBADOR.on)return;
  const rOn=DG_.radioActivar||CC_.radioActivar||118,rOff=DG_.radioDormir||CC_.radioDormir||175;
  updateCampGroups(dt);
  THREAT.pulse-=dt;
  const refresh=THREAT.pulse<=0;
  if(refresh)THREAT.pulse=DG_.intervaloDirector||0.8;
  if(refresh||CAMPS.some(c=>!c.active&&distJugadores(c.x,c.z)<rOn))repartirHorda(rOn);
  for(const c of CAMPS){
    const d=distJugadores(c.x,c.z);if(arieteCalla(c))continue;
    if(!c.active&&d<rOn){
      c.active=true;c.slots=new Array(c.targetCount).fill(null);
      for(let i=0;i<c.targetCount;i++){c.slots[i]=null;spawnMob(c,i);}
    }else if(c.active&&d>rOff){
      for(const s of c.slots)if(s&&s.g)removeEnemy(s);
      c.active=false;c.slots=[];c.targetCount=c.baseCount||c.count;
    }else if(c.active){
      while(c.slots.length<c.targetCount)c.slots.push(null);
      const target=c.targetCount||c.count;
      for(let i=0;i<target;i++){
        const s=c.slots[i];
        if(!s){if(d>24||i===0)spawnMob(c,i);}
        else if(s.t!==undefined&&(s.t-=dt)<=0&&d>24)spawnMob(c,i);
      }
    }
  }
  directorBudget();
}
// un paso de todos los enemigos y sus ataques. Los que están lejos y tranquilos piensan 1 de cada 3 pasos
function pensarEnemigos(dt){
  _eb.length=0;for(let i=0;i<enemies.length;i++)_eb.push(enemies[i]);
  for(let i=0;i<_eb.length;i++){
    const e=_eb[i];
    e.espera=(e.espera||0)+dt;
    if(dt<0.04&&!e.isBoss&&e.state==="wander"&&e.obj&&e.prov<=0&&Math.hypot(e.obj.st.x-e.x,e.obj.st.z-e.z)>50&&(e.turno=(e.turno||0)+1)%3)continue;
    const t=e.espera;e.espera=0;
    (e.ari?arietePiensa:e.sud?sudarioPiensa:updEnemy)(e,t);
  }
  _eb.length=0;
  separateEnemies(dt);
  ZA.update(dt);
}
let flashK=0;const flashEl=$("flash");
function updCombat(dt){updCorpses(dt);
  // enfriamientos y energía
  for(const j of players){const s=j.st;
    for(let i=0;i<4;i++)s.cd[i]=Math.max(0,s.cd[i]-dt);
    s.en=Math.min(enMax(j.prog),s.en+(10+j.prog.lvl*0.6)*dt);s.invuln-=dt;if(!enRed)s.aimT-=dt; // en red, aimT lo descuenta redPaso

  }
  if(flashK>0){flashK=Math.max(0,flashK-dt*2.2);flashEl.style.opacity=flashK;}
  // aparición, zombis, abominaciones y ataques telegráficos solo en escenas con combate activo
  // (en red los lleva el servidor: js/core/red-enemigos.js)
  const combatOn=!enRed&&(typeof escenas==="undefined"||!escenas?.active?true:!!escenas.active.combat);
  if(combatOn){
    updateNoises(dt);
    updCamps(dt);
    sudarioNoche(dt);
    pensarEnemigos(dt);
  }else if(enRed)updZombisRed(dt);
  updArmas(dt);
  // proyectiles enemigos (legados si algún poder los usa)
  for(const b of ebolts){if(!b.a)continue;
  b.life-=dt;
  const px=b.m.position.x+b.vx*dt,py=b.m.position.y+b.vy*dt,pz=b.m.position.z+b.vz*dt;
  let dead=b.life<=0;
    if(!dead&&pointInBox(px,py,pz,0))dead=true;
    if(!dead)for(const j of players){
      const ex=j.st.x-px,ey=j.st.y+0.9-py,ez=j.st.z-pz;
      if(ex*ex+ey*ey+ez*ez<0.8*0.8){hurt(b.dmg||8,j);dead=true;break;}
    }
    b.m.position.set(px,py,pz);if(dead){b.a=false;b.m.visible=false;}}
  // pulso
  if(novaT>0){
    novaT-=dt;
    const k=1-novaT/0.32;
    nova.scale.setScalar(Math.max(0.1,k*6.8));
    nova.material.opacity=1-k;
    nova.position.set(st.x,st.y+0.15,st.z);
    if(novaT<=0)nova.visible=false;
  }
}

