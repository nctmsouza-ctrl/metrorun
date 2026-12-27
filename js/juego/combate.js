/* Metrorunners · js/juego/combate.js — habilidades, enemigos, campamentos, luces dinámicas y ambiente por barrio.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Combate ================= */
const enemies=[],_eb=[];
const nova=new THREE.Mesh(new THREE.RingGeometry(0.9,1,40),new THREE.MeshBasicMaterial({color:0xa77bd0,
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
const pechoDe=e=>e.y+(e.pes?e.air||0:0)+Math.min(e.h*0.75,1.4);
function enemyCanSee(e,d,st=players[0].st){
  const max=e.vision||24;
  if(d>max||e.ciega>0||ZONAS.length&&zonaCiega(e,st,d))return false; // una bengala o un ruido lo distrae
  const fx=-Math.sin(e.g.rotation.y),fz=-Math.cos(e.g.rotation.y);
  const dot=(st.x-e.x)*fx+(st.z-e.z)*fz;
  if(dot/d<Math.cos(e.fov||1.75))return false;
  const ox=e.x,oy=e.y+(e.pes?e.air||0:0)+e.h*.68,oz=e.z,tx=st.x,ty=st.y+(st.sigilo?CONFIG.sigilo.altura:1),tz=st.z;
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
const jugadorFuera=j=>!!j.st.pm||inSafe(j.st.x,j.st.z)&&!cfhAhi()||habRefugio(j.st)||j.st.hp<=0;
const jugadorOculto=j=>jugadorFuera(j)||j.st.camT>0; // además, camuflado (habilidades.js): las criaturas y la gente lo pierden; para el resto del juego sigue ahí
const OBJ={j:null,d:0,fuera:false,seen:false};
function elegirObjetivo(e){
  if(e.perT>0){const j=e.perro;OBJ.d=Math.max(0.001,Math.hypot(j.st.x-e.x,j.st.z-e.z));OBJ.fuera=false;OBJ.seen=true;e.obj=OBJ.j=j;return OBJ;} // se quedó con el perro (perro.js)
  const peso=(j,d)=>e.jx==="horapunta"&&players.length>1?jefPeso(e,j,d):d*(j===e.obj?(CC_.cambioObjetivo||0.7):1); // la jefa mira también quién le hace más daño (jefe-fases.js)
  let best=null,bestK=Infinity;
  for(const j of players){
    const d=Math.max(0.001,Math.hypot(j.st.x-e.x,j.st.z-e.z)),fuera=jugadorOculto(j),seen=!fuera&&d<=(e.vision||24)*(e.pes&&trajeCon(j,"velo")?TAL_.trajes.velo.ve:1)&&(veA(e,d,j.st)||jefSabe(e,j));
    const k=peso(j,d)+(fuera?2e6:seen?0:1e6);
    if(k<bestK){bestK=k;best=j;OBJ.d=d;OBJ.fuera=fuera;OBJ.seen=seen;}
  }
  for(const j of aliados()){ // a quien los jugadores escoltan (conductor.js)
    const d=Math.max(0.001,Math.hypot(j.st.x-e.x,j.st.z-e.z));if(d>(e.vision||24))continue;
    const seen=veA(e,d,j.st),k=peso(j,d)+(seen?0:1e6);
    if(k<bestK){bestK=k;best=j;OBJ.d=d;OBJ.fuera=false;OBJ.seen=seen;}
  }
  // la gente de las comunidades también es presa (humanos.js): solo si la ve y está cerca
  if(!e.hu&&typeof JEFX!=="undefined"&&JEFX.humano)for(const h of enemies){
    if(!h.hu||h.hp<=0||Math.abs(h.x-e.x)>34||Math.abs(h.z-e.z)>34)continue;
    const j=h.px,d=Math.max(0.001,Math.hypot(h.x-e.x,h.z-e.z));if(d>(e.vision||24)*1.1)continue;
    const seen=d<3||veA(e,d,j.st);if(!seen&&j!==e.obj)continue;
    const k=peso(j,d)*1.05+(seen?0:1e6);
    if(k<bestK){bestK=k;best=j;OBJ.d=d;OBJ.fuera=false;OBJ.seen=seen;}
  }
  e.obj=OBJ.j=best;
  return OBJ;
}
// estado del jugador que persigue e (si se fue de la partida, el primero de la lista)
const objetivoSt=e=>e&&e.objSt||(e&&e.obj&&(e.obj.esPerro||players.includes(e.obj))?e.obj:players[0]).st;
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
function hurt(n,j=players[0]){if(j&&j.esPerro)return;if(j&&j.aliado){if(!enRed)aliadoDuele(j,n);return;}if(j&&j.npc){if(!enRed&&j.humano&&j.humano.hp>0)hitEnemy(j.humano,n,0,0,1.5,0.15,HUM_ZOMBI);return;} // un infectado le pega a uno de una comunidad
const st=j.st;if(enRed)return; // la vida la lleva el servidor (redVida)
if(st.invuln>0||st.hp<=0||introActiva(MISR.intro)&&MISR.intro.fase!==INT_F.huida)return; // en la cinemática nadie pierde vida
if(placaAguanta(st,n))return;
if(habEn("cancion",st.x,st.y,st.z))n*=HABZ.cancion.aguanta;
const dmg=Math.max(1,n-armaduraDe(j));
st.hp-=dmg;
if(st.noT>0&&st.hp<1)st.hp=1; // no me botan
st.invuln=0.55;
if(j.local)danoSiente(dmg);else{st.shake=Math.max(st.shake,0.25);danoNota(j,dmg);}
sfx("hurt",{dano:dmg});
popup("-"+Math.round(dmg),st.x,st.y+2,st.z,"#ff5060");
  if(st.hp<=0){
    if(introCae(j)||senCae(j))return; // en la huida se vuelve al último tramo
    if(typeof ZA!=="undefined"&&players.every(q=>q.st.hp<=0))ZA.clear();
    if(redCae(j))return;
    if(j.local)toast("FUERA DE COMBATE","#ff5060",true);
    respawn(j);
    st.hp=hpMax(j.prog);
    st.en=enMax(j.prog);
    st.invuln=1.5;
  }
  }
// suma XP a un progreso, y al traje que lleva puesto; true si subió de nivel el personaje
function sumarXP(pg,n){trajeSuma(pg,n);pg.xp+=n;let up=false;while(pg.xp>=need(pg.lvl)){pg.xp-=need(pg.lvl);pg.lvl++;up=true;}return up;}
function xpTotal(p=prog){let n=p.xp;for(let l=1;l<p.lvl;l++)n+=need(l);return n;} // toda la que lleva juntada
function addXP(n){
  const tn=nivelTraje(),antes=trajeDeNivel(tn);
  if(sumarXP(prog,n)){st.hp=hpMax();
  st.en=enMax();
  toast("NIVEL "+prog.lvl,"#9dffc9",true);
  tone(400,1200,0.4,"triangle",0.06);
  if(!SIN_DIBUJO&&!FP)puff(st.x,st.y+0.1,st.z,14,0xa39b8c,2.6,1.6); // en primera persona no: salía de los pies y cruzaba la cara
  }
  const va=nivelTraje(),mio=prog.trajes[prog.voc];
  const gana=mio?habGanadas(prog.voc,tn,va):[];
  if(gana.length)setTimeout(()=>{toast("HABILIDAD NUEVA: "+gana.map(k=>HAB[prog.voc]?.[k]?.nombre.toUpperCase()+" ("+teclaVe(HAB.teclas[k])+")").join(" Y "),"#9dffc9",true);tone(520,1040,0.3,"triangle",0.05);},1600);
  else if(mio&&va>tn&&trajeDeNivel(va)===antes&&va!==prog.lvl)setTimeout(()=>toast("TRAJE DE "+vocNombre(prog.voc,trajeOtro(trajeMio())).toUpperCase()+" · NIVEL "+va,"#9dffc9"),1600);
  if(trajeDeNivel(va)>antes&&!esSobreviviente(prog.voc)){prog.traje=null;trajePone(CUERPO,trajeMio());setTimeout(()=>toast("TRAJE NUEVO: "+trajeNombre(prog.voc,trajeNivel(trajeMio()),trajeOtro(trajeMio())).toUpperCase()),2300);}
  saveProg();}
/* ---- enemigos: Pesadillas en campamentos (pesadillas.js), gente de las comunidades (humanos.js) y jefes ---- */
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
  e.tx=e.x+dx;e.tz=e.z+dz;_wm[0]=dx/d*sp;_wm[1]=dz/d*sp;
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
  return Math.round((c.mult||CC_.multiplicador||1)*nocheFoco(c)*Math.max(base,Math.min(base+(DG_.maxExtraCampamento||8),base*mult)));
}
function directorBudget(){
  const max=nocheTope();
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
function spawnEnemy(v,x,z,lvl){return spawnZombieAt(v||"apretados",x,z,{lvl:lvl||1});}
function groundYAt(x,z,y0=0.5){ // y0: a qué altura va quien pregunta (solo importa en la explanada hundida)
  if(y0>9&&MAIPU_REAL_ON){const p=ptSuelo(x,z,y0);if(p!==null)return escSuelo(x,z,y0)??p;} // los pisos de la torre médica
  if(y0>4&&CITYPOINT){const p=cpSuelo(x,z,y0);if(p!==null)return p;} // los de City Point
  if(enHondo(x,z))return pisoHondo(x,z,y0+0.6);
  let y=0;
  for(const b of qBoxes(x-0.3,x+0.3,z-0.3,z+0.3)){
    if(b.tag==="f"&&b.y1<=1.8&&b.y1>y)y=b.y1;
  }
  return y;
}
function eOverlap(e,x,z){
  for(const b of qMob(x-e.r-0.12,x+e.r+0.12,z-e.r-0.12,z+e.r+0.12)){
    if(b.tag==="f")continue;
    if(x+e.r>b.x0&&x-e.r<b.x1&&z+e.r>b.z0&&z-e.r<b.z1&&e.y+e.h>b.y0+0.25&&e.y+(e.paso??0.3)<b.y1)return b; // sube escalones según su tamaño (cuerpos.js)
  }
  return null;
}
function moveEnemy(e,dt){
  if(e.sale){ // la están sacando de un muro (pesLibra)
    const q=e.sale,dx=q[0]-e.x,dz=q[1]-e.z,d=Math.hypot(dx,dz),k=Math.min(1,9*dt/(d||1));e.x+=dx*k;e.z+=dz*k;if(k>=1||(q[2]-=dt)<=0)e.sale=null;return;
  }
  cuerpoClase(e);if(e.vuelo&&e.enSuelo===false)[e.vx,e.vz]=e.vuelo;
  let nx=e.x+e.vx*dt;
  let b=eOverlap(e,nx,e.z),pu=b&&b.pu;if(!b)e.x=nx;
  let nz=e.z+e.vz*dt;
  b=eOverlap(e,e.x,nz);if(!b)e.z=nz;
  if(e.puerta=!!(pu=pu||b&&b.pu)&&e.prov>0&&!enRed)puertaEmpujar(pu,dt);
  if((!ARENA.ya||!arenaDentro(e.x,e.z,20))&&!enTunel(e.x,e.z)){e.x=clamp(e.x,WX0+4,WX1-4);e.z=clamp(e.z,WZ0+4,WZ1-4);}
  if(CIERRE.on&&cierreEcha(e))return;
  if(!e.air)cuerpoCae(e,dt);
}
// j: jugador que golpeó (la manada va hacia él). La XP sigue siendo del jugador local hasta que el servidor la reparta.
function hitEnemy(e,dmg,kx,kz,kb,stun,j=players[0],zona=0){ // zona: punto débil del jefe (Ariete o Sudario)
  if(!e||e.hp<=0)return;
  const st=j.st;
  if(e.pint>0)dmg*=CMB.pinturaDano; // marcado con pintura
  if(j===players[0]&&!SIN_DIBUJO)habGolpe(dmg);
  if(!SIN_DIBUJO&&kb>0&&Math.hypot(kx,kz)>1e-3){e.tiroK=kb;e.tiroT=performance.now();[e.tiroX,e.tiroZ]=GOLPE.lado||[kx,kz];} // con cuánto y hacia dónde se lo lleva el golpe si es el último (pesCae)
  if(enRed){redGolpe(e,dmg,kx,kz,kb,stun,zona);return;} // lo aplica el servidor; aquí solo se ve
  if(e.ari)dmg=arieteGolpe(e,dmg,kb,zona,j);
  if(e.sud&&!(dmg=sudarioGolpe(e,dmg,kb,zona,j)))return; // hundido en su niebla no le llega nada
  if(e.jx&&!(dmg=JEFX[e.jx].golpe(e,dmg,kb,zona,j)))return;
  e.hp-=dmg;e.flash=0.11;if(e.isBoss)jefOdia(e,dmg,j);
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
  const l=Math.hypot(kx,kz)||1,res=e.kbRes??1;
  e.kx=kx/l*(kb||4)*res;
  e.kz=kz/l*(kb||4)*res;
  e.stun=Math.max(e.stun,(stun||0.14)*(e.pes&&stun>1&&!e.grande?1:res)); // el dardo duerme entero también a las Pesadillas grandes
  if(e.pes&&!e.grande&&e.jx!=="polillas"){ // mucho daño de una vez: tropieza y se detiene un momento (el ataque que ya empezó, lo termina)
    const T=CONFIG.golpes.tropieza;e.tamA=(e.tamA||0)+dmg/e.max;if(e.tamA>=T.vida&&!(e.tamS>0)){e.tamA=0;e.tamS=T.cada;e.stun=Math.max(e.stun,T.para);}
  }
  popup(String(Math.round(dmg)),e.x,e.y+e.h+0.6,e.z,e.isBoss?"#ffaa3a":"#ffe14a");
  if(!SIN_DIBUJO)pegaSuena(e,e.ari?arieteImpacto(e,e.ari.parte,j):e.sud?sudarioImpacto(e,e.sud.parte,zona):e.jx?JEFX[e.jx].impacto(e,zona):"hit",dmg);
  if(e.hp<=0)killEnemy(e,j);
}
const xpEnemigo=(e,pg)=>Math.max(2,Math.round((CC_.xpBaseZombi||18)*(1+0.26*(e.lvl-1))*(e.isBoss?(CC_.xpMultJefe||4.5):1)*(e.xpMul||1)*clamp(1+0.12*(e.lvl-pg.lvl),0.3,1.7)));
function killEnemy(e,j=players[0]){
  const i=enemies.indexOf(e);
  if(i<0)return;
  removeEnemy(e);
  if(e.zm)zCorpse(e);
  puertaLlave(e);
  if(e.jx&&JEFX[e.jx].muere)JEFX[e.jx].muere(e,j);else if(e.ari||e.sud)cazMuere(e);
  comMuere(e,j);
  if(e.camp&&e.slot>=0&&e.camp.slots[e.slot]===e){
    const danger=threatDanger(e.x,e.z),scale=(DG_.respawnPorPeligro||[])[danger]||1;
    const rt=e.isBoss?(CC_.respawnJefe||95):(CC_.respawnNormal||34);
    vaciaFoco(e.camp);
    e.camp.slots[e.slot]={t:rt*scale*(1+VAC.demora*e.camp.vacia)+simRnd()*12};
  }
  if(CONFIG.pantalla.marcasGolpe)puff(e.x,e.y+0.5*e.sc,e.z,e.isBoss?34:14,e.isBoss?0xff4a3a:0x8a2428,e.isBoss?7:4.5,e.isBoss?5:3.5);
  if(j&&j.npc){if(redMundo)redMundo.muertes.push([e.id,0,{}]);return;} // lo mató un infectado o alguien de una comunidad: nadie gana nada
  if(redMundo){redPremio(e,j);return;} // en el servidor
  premioEnemigo(e,xpEnemigo(e,prog),true);
}
// un jefe que se va herido en vez de caer (cazTope, caceria.js): paga igual, a los que estaban cerca
function seVaEnemigo(e){
  const j=players.reduce((m,q)=>!m||Math.hypot(q.st.x-e.x,q.st.z-e.z)<Math.hypot(m.st.x-e.x,m.st.z-e.z)?q:m,null);removeEnemy(e);if(!j)return;comMuere(e,j);
  if(redMundo)redPremio(e,j,1);else premioEnemigo(e,xpEnemigo(e,prog),true,1);
}
// lo que recibe el jugador de este PC. mia: lo mató él (la munición es para quien lo mata; la XP, para todos los que estaban cerca)
function premioEnemigo(e,xp,mia,fue){
  if(e.jx&&JEFX[e.jx].sinPremio)return; // Elisa: por eso no se gana nada
  if(mia){prog.kills++;sueltaMunicion(e);habMuerte();}
  sueltaBotin(e); // materiales: compartidos, a todos los que reciben la XP
  popup("+"+xp+" XP",e.x,e.y+e.h+0.8,e.z,"#22e8ff");
  addXP(xp);
  if(e.isBoss){
    toast(fue?"SE FUE, HERIDO: "+e.name.toUpperCase():"DERROTADO: "+e.name,"#ffd25a",!!fue);
    tone(220,520,0.35,"triangle",0.06);
  }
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
function separateEnemies(dt){
  const n=enemies.length;
  for(let i=0;i<n;i++){
    const a=enemies[i];
    if(a.air||a.esc)continue;
    for(let j=i+1;j<n;j++){
      const b=enemies[j];
      if(b.air||b.esc)continue;
      const dx=b.x-a.x,dz=b.z-a.z,minD=(a.r+b.r)*0.95;
      const d2=dx*dx+dz*dz;
      if(d2>=minD*minD||d2<1e-6||a.y>b.y+b.h||b.y>a.y+a.h)continue; // una arriba y otra abajo no se tocan
      const d=Math.sqrt(d2),ov=(minD-d)*Math.min(1,dt*14);
      const ux=dx/d,uz=dz/d,pa=cuerpoClase(a).pesa,pb=cuerpoClase(b).pesa,wa=pa>=1?0:pb/(pa+pb),wb=pb>=1?0:pa/(pa+pb); // la más pesada cede menos
      if(!eOverlap(a,a.x-ux*ov*wa,a.z-uz*ov*wa)){a.x-=ux*ov*wa;a.z-=uz*ov*wa;}
      if(!eOverlap(b,b.x+ux*ov*wb,b.z+uz*ov*wb)){b.x+=ux*ov*wb;b.z+=uz*ov*wb;}
    }
  }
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
  if(d2>2600||s.in&&Math.abs(dy)>6)continue; // las de otro piso no llegan y le quitaban el puesto a un farol de la calle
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
  if(typeof FXT!=="undefined")FXT.alumbra();
  if(typeof introLuz==="function")introLuz(LP[LP.length-1].l); // la bengala o el dron de la intro se llevan la última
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
  ambL.intensity=lerp(0.95,0.28,ci);hemiL.intensity=lerp(0.5,0.14,ci);
  if(dz!==st.zone)st.zone=dz;
  if(typeof MAIPU_MAP!=="undefined"){
    const lm=MAIPU_MAP.landmarkAt(st.x,st.z),lid=lm?lm.id:null;
    if(lid!==st.landmark)st.landmark=lid;
  }}
/* ---- campamentos ---- */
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
let enemyId=0;
function spawnZombieAt(variant,x,z,opts){
  const o=opts||{},info=zInfo(variant),isBoss=variant==="ariete"||variant==="sudario"||!!JEFX[variant]&&!JEFX[variant].comun;
  const lvl=o.lvl||1,sc=o.scale||info.sc;
  const r=Math.max(0.36,0.34*sc),h=info.h*sc,y=groundYAt(x,z,o.y);
  if(!o.forzar&&eOverlap({r,h,y},x,z))return null;
  const zm=zModel(variant);
  zm.g.scale.setScalar(sc);
  zm.g.position.set(x,y,z);
  const hb=new THREE.Sprite(HBMAT),hf=new THREE.Sprite(HFMAT);
  hb.visible=hf.visible=false;scene.add(hb);scene.add(hf);hb.renderOrder=hf.renderOrder=10;
  const name=o.bossName||variant.toUpperCase();
  const lb=isBoss?lvSprite("★ "+name+" · Nv "+lvl,"#ff9a4a",true):lvSprite("Nv "+lvl,lvColor(lvl),false);
  lb.visible=false;scene.add(lb);
  const lvMul=1+(CC_.vidaEscalaNivel||0.22)*(lvl-1);
  const hp=(CC_.vidaBaseZombi||32)*lvMul;
  const c=o.camp||null;
  const e={
    id:o.id||++enemyId,type:"zombie",variant,bossKey:isBoss?variant:null,name,isBoss,
    camp:c,slot:o.slot!==undefined?o.slot:-1,owner:o.owner||null,
    lvl,sc,home:{x:c?c.x:x,z:c?c.z:z},
    aggro:isBoss?(CC_.aggroJefe||30):(CC_.aggroBase||22)+(c&&c.temple?6:0),
    leash:(c?c.radius:12)+(CC_.leashExtra||32)+(c&&c.temple?12:0),
    wt:simRR(0,3),tx:x,tz:z,ret:false,prov:0,announced:false,
    zm,g:zm.g,hb,hf,lb,x,y,z,air:0,r,h,hp,max:hp,
    speed:info.speed*(isBoss?1:simRR(0.92,1.08)),
    kbRes:isBoss?0.18:1,
    cool:simRR(0.4,1.2),
    kx:0,kz:0,stun:0,flash:0,ph:simRnd()*6,vx:0,vz:0,
    vision:isBoss?(DG_.visionBoss||42):(DG_.visionNormal||24),fov:isBoss?(DG_.fovBoss||2.4):(DG_.fovNormal||1.75),
    alert:0,lastX:x,lastZ:z,state:"idle"
  };
  if(zm.ari)arietePrepara(e);
  if(zm.sud)sudarioPrepara(e);
  if(zm.jx)JEFX[zm.jx].prepara(e);
  enemies.push(e);return e;
}
function spawnMob(c,slot){
  if(enemies.reduce((n,o)=>n+!o.hu,0)>=directorBudget())return; // la gente de las comunidades no cuenta
  const variant=pesElige(c,slot);
  for(let k=0;k<18;k++){
    const a=simRR(0,6.283),r=simRR(1.5,c.radius*(c.targetCount>20?1.5:1)+k*0.4);
    const x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;
    if(inSafe(x,z))continue;
    const e=spawnZombieAt(variant,x,z,{
      lvl:c.lvl,camp:c,slot});
    if(e){c.slots[slot]=e;return;}
  }
}
function removeEnemy(e){const i=enemies.indexOf(e);if(i>=0)enemies.splice(i,1);if(e.hb)scene.remove(e.hb,e.hf,e.lb);if(e.ari&&!e.zm.cae&&!SIN_DIBUJO)arieteBorra(e);if(e.sud&&!SIN_DIBUJO&&e.hp>0)sudarioBorra(e);if(e.jx&&!SIN_DIBUJO&&e.hp>0)JEFX[e.jx].borra(e);}
// cuántos le tocan a cada foco despierto: el tope global se gasta primero en el más cercano a algún jugador
function repartirHorda(rOn){
  let libre=nocheTope();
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
  nocheMide();reponeFocos(dt);
  const rOn=DG_.radioActivar||CC_.radioActivar||118,rOff=DG_.radioDormir||CC_.radioDormir||175;
  updateCampGroups(dt);
  THREAT.pulse-=dt;
  const refresh=THREAT.pulse<=0;
  if(refresh)THREAT.pulse=DG_.intervaloDirector||0.8;
  if(refresh||CAMPS.some(c=>!c.active&&distJugadores(c.x,c.z)<rOn))repartirHorda(rOn);
  for(const c of CAMPS){
    const d=distJugadores(c.x,c.z);if(arieteCalla(c)||besCalla(c))continue;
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
        else if(s.t!==undefined&&(s.t-=dt*nocheMul(NOC.ritmo))<=0&&d>24)spawnMob(c,i);
      }
    }
  }
  directorBudget();updSueltas(dt);
}
// un paso de todos los enemigos y sus ataques. Los que están lejos y tranquilos piensan 1 de cada 3 pasos
function pensarEnemigos(dt){
  tacPaso(dt);pesRutaPaso(dt);_eb.length=0;for(let i=0;i<enemies.length;i++)_eb.push(enemies[i]);
  for(let i=0;i<_eb.length;i++){
    const e=_eb[i];
    e.espera=(e.espera||0)+dt;
    if(dt<0.04&&!e.isBoss&&e.state==="wander"&&e.obj&&e.prov<=0&&Math.hypot(e.obj.st.x-e.x,e.obj.st.z-e.z)>50&&(e.turno=(e.turno||0)+1)%3)continue;
    const t=e.espera;e.espera=0;
    (e.intro?introPiensa:e.ari?arietePiensa:e.sud?sudarioPiensa:e.jx?JEFX[e.jx].piensa:()=>{})(e,t);
  }
  _eb.length=0;
  separateEnemies(dt);
  ZA.update(dt);
}
let flashK=0;const flashEl=$("flash");
function updCombat(dt){updCorpses(dt);
  // enfriamientos y energía
  for(const j of players){const s=j.st;
    for(let i=0;i<s.cd.length;i++)s.cd[i]=Math.max(0,s.cd[i]-dt);
    s.en=Math.min(enMax(j.prog),s.en+habRegen(j)*dt);s.invuln-=dt;if(!enRed)s.aimT-=dt; // en red, aimT lo descuenta redPaso

  }
  if(flashK>0){flashK=Math.max(0,flashK-dt*2.2);flashEl.style.opacity=flashK;if(!flashK){flashEl.style.setProperty("--de",0);flashEl.dataset.a="";}}
  if(!SIN_DIBUJO)danoAnda(dt);
  // aparición, enemigos y ataques solo en escenas con combate activo
  // (en red los lleva el servidor: js/core/red-enemigos.js)
  const combatOn=!enRed&&(typeof escenas==="undefined"||!escenas?.active?true:!!escenas.active.combat);
  if(combatOn){
    updateNoises(dt);
    if(!introActiva(MISR.intro)){if(!senCorre())updCamps(dt);if(!senViva()){sudarioNoche(dt);jefxNoche(dt);}else besNoche(dt);}
    pensarEnemigos(dt);
  }else if(enRed)updZombisRed(dt);
  if(!enRed)perrosPaso(dt);
  updArmas(dt);
  // golpe de bajo
  if(novaT>0){
    novaT-=dt;
    const k=1-novaT/0.32;
    nova.scale.setScalar(Math.max(0.1,k*HAB.cantante.tactica.radio));
    nova.material.opacity=1-k;
    nova.position.set(st.x,st.y+0.15,st.z);
    if(novaT<=0)nova.visible=false;
  }
}

