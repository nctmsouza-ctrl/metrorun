/* Metrorunners · js/juego/conductor.js — reglas de «Último turno», la misión del conductor del tren. Se abre al ganar la torre médica:
     tunel     entrar por el andén de PM-01 y caminar hasta el tren varado
     sitio     Los Topos tienen cercada la cabina; con la mitad abajo, el ruido trae Pesadillas
     cabina    limpio: abrirla con E
     escolta   don Washington camina a PM-01 si hay alguien cerca. Si cae, se le levanta manteniendo E; si muere, se repite desde la cabina
     refugio   pide dos cosas, en cualquier orden: despejar tres derrumbes (cada uno llama una ola) y traer la zapata del campamento de Los Topos
     prueba    con todo listo, él prueba el tren, y queda viviendo en el refugio
   Aquí no hay pantalla ni sonido: corre igual jugando solo y en el servidor (red-misiones.js). Lo que se ve, en conductor-vista.js; números, en CONFIG.conductor;
   el túnel, en tunel-l5.js. Al final p.fase queda en "hecha" y se guarda: es lo que mirará el viaje rápido. Script clásico: el orden de carga importa. */
"use strict";
const CON_FASE={cerrada:0,tunel:1,sitio:2,cabina:3,escolta:4,refugio:5,prueba:6,hecha:7};
// el conductor, con la forma de un jugador ajeno (npc) para que los enemigos lo puedan perseguir y golpear
const conDon=()=>({id:-7,npc:true,aliado:true,humano:{hp:CN_.don.vida},st:Object.assign(nuevoEstado(),{x:conX(CN_.don.ruta[0][0]),y:0,z:conZ(CN_.don.ruta[0][1]),onGround:true}),i:0,cae:0,lev:0,inv:0,anda:false});
// g: lo guardado. Solo se guardan las etapas firmes: abierta, conductor en el refugio y hecha
function nuevoConductor(g){
  const p={fase:0,abierta:false,derr:[0,0,0],olas:[0,0,0],olasE:[0,0],lleva:null,pieza:null,puesta:false,campo:false,refuerzo:false,solo:0,t:0,don:conDon(),manos:new Map(),topos:[],malos:[]};
  if(!g||typeof g!=="object")return p;
  const f=CON_FASE;p.abierta=!!g.abierta;
  if(g.fase===f.refugio||g.fase===f.hecha){
    p.abierta=true;p.fase=g.fase;const todo=g.fase===f.hecha;
    p.derr=p.derr.map((_,i)=>todo||Array.isArray(g.derr)&&g.derr[i]===1?1:0);p.olas=p.derr.slice();p.puesta=todo||!!g.puesta;
  }
  return p;
}
const conGuardado=p=>({abierta:p.abierta,fase:p.fase===CON_FASE.hecha?7:p.fase>=CON_FASE.refugio?5:0,derr:p.derr.map(v=>v>=1?1:0),puesta:p.puesta});
// se abre con la torre médica ganada: corriente dada y Ariete vencido
const conAbre=(p,torre)=>{if(torre.fase===2&&torre.vencido)p.abierta=true;};
// en el metro: en red lo dice st.pm; jugando solo, la escena
const enMetro=j=>!!j.st.pm||!redMundo&&!enRed&&typeof escenas!=="undefined"&&escenas.current==="metro-pm01";
const conAbierta=()=>!!MISR.conductor&&MISR.conductor.abierta;
const conListo=p=>p.puesta&&p.derr.every(v=>v>=1);
const conPieza=p=>p.pieza||{x:conX(CN_.zapata.lado),z:conZ(CN_.zapata.d)};
// los que no son jugadores y hay que cuidar: los enemigos los miran igual que a uno (combate.js, pesadillas.js, humanos.js)
const SIN_ALIADOS=[],_conAl=[null];
function aliados(){
  const p=redMundo?redMundo.mis.conductor:MISR.conductor;
  if(!p||enRed||p.fase!==CON_FASE.escolta||p.don.humano.hp<=0)return SIN_ALIADOS;
  _conAl[0]=p.don;return _conAl;
}
function aliadoDuele(o,n){if(o.inv>0||o.humano.hp<=0)return;o.inv=CN_.don.pausa;o.humano.hp=Math.max(0,o.humano.hp-n);}
// las cajas de los derrumbes son las mismas para todas las salas: antes de simular una se ponen como ella las tiene
function conCajas(p){TUNEL.cajas.forEach((b,i)=>{const y=p.derr[i]>=1?-60:0;b.y0=y;b.y1=y+CN_.derrumbe.alto;});}

// lo que ve cada jugador
const conFoto=p=>({fase:p.fase,abierta:p.abierta,derr:p.derr.map(v=>Math.floor(v*50)/50),lleva:p.lleva,pieza:p.pieza,puesta:p.puesta,quedan:p.topos.length,
  don:p.fase===CON_FASE.escolta?[red2(p.don.st.x),red2(p.don.st.z),red2(p.don.st.face),p.don.anda?1:0,p.don.cae>0?Math.ceil(p.don.cae):0,red2(p.don.lev/CN_.don.levanta)]:null});

/* ---- usar ---- */
// qué lugar corresponde a cada acción; null si ahora no se puede. pm: es en el andén de PM-01
function conLugar(p,j,que,id){
  const F=CON_FASE,C=CN_.cabina,n=p.don;
  if(que==="cabina")return p.fase===F.cabina?{x:conX(C.lado),y:0,z:conZ(C.d),r:C.r}:null;
  if(que==="toma"&&id==="don")return p.fase===F.escolta&&n.cae>0?{x:n.st.x,y:0,z:n.st.z,r:2.2}:null;
  if(que==="toma"){const i=["d0","d1","d2"].indexOf(id);return p.fase===F.refugio&&i>=0&&p.derr[i]<1?{x:conX(CN_.derrumbe.lado[1]),y:0,z:conZ(CN_.derrumbes[i]),r:CN_.derrumbe.r}:null;}
  if(que==="zapata")return p.fase===F.refugio&&!p.puesta&&p.lleva===null?{...conPieza(p),y:0,r:CN_.zapata.r}:null;
  if(que==="entrega")return p.fase===F.refugio&&p.lleva===j.id?{...CN_.don.casa,pm:true}:null;
  if(que==="prueba")return p.fase===F.refugio&&conListo(p)?{...CN_.don.casa,pm:true}:null;
  return null;
}
// en el metro o en el túnel: en red lo dice st.pm; jugando solo, la escena (enMetro)
const conCerca=(j,q,m=0)=>enMetro(j)===!!q.pm&&Math.hypot(q.x-j.st.x,q.z-j.st.z)<=q.r+m&&Math.abs(q.y-j.st.y)<2.6;
function conUsar(p,j,que,id){
  if(que==="suelta"){p.manos.delete(j.id);return null;}
  const q=conLugar(p,j,que,id);if(!q||!conCerca(j,q,MIS_.cerca))return null;
  if(que==="toma"){p.manos.set(j.id,id);return null;} // lo que se hace manteniendo la tecla avanza en conPaso
  if(que==="cabina"){conEscolta(p);return{t:"abre",j};}
  if(que==="zapata"){p.lleva=j.id;return{t:"toma",j};}
  if(que==="entrega"){p.lleva=null;p.pieza=null;p.puesta=true;return{t:"entrega",j,listo:conListo(p)};}
  p.fase=CON_FASE.prueba;p.t=0;conLimpia(p);return{t:"prueba",j};
}
function conEscolta(p){p.fase=CON_FASE.escolta;p.don=conDon();p.olasE=[0,0];p.solo=0;}
// quiénes están de verdad manteniendo la tecla en eso
function conManos(p,js,id){
  const L=[];
  for(const [k,v] of p.manos){
    if(v!==id)continue;
    const j=js.find(q=>q.id===k),q=j&&j.st.hp>0&&!j.st.inmovil&&conLugar(p,j,"toma",id);
    if(q&&conCerca(j,q,MIS_.cerca))L.push(j);else p.manos.delete(k);
  }
  return L;
}

/* ---- enemigos de la misión ---- */
const conVivos=L=>L.filter(e=>e.hp>0&&enemies.includes(e));
function conLimpia(p){for(const e of [...p.topos,...p.malos])if(enemies.includes(e))removeEnemy(e);p.topos=[];p.malos=[];p.refuerzo=false;}
const conNivel=js=>Math.max(1,...js.map(j=>j.prog.lvl));
// Los Topos en esos puestos. Un grupo: se avisan, se cubren y flanquean como cualquier comunidad, pero no vuelven a salir
function conTopos(p,puestos,js){
  const K=COMUNIDADES[TUNEL.ci],W=humW(),c=humComunidad(W,TUNEL.ci),n=navDe(TUNEL.ci),N=CN_.topos.nivel;
  if(!n.listo)navConstruir(n,1e9);
  K.cfg.lvl=clamp(conNivel(js),N[0],N[1]);
  c.gr=[{tipo:"guardia",est:"calma",obj:null,ult:null,ultT:-99,vozT:0,n:puestos.length,ruta:null}];
  c.sl=puestos.map((q,i)=>({g:0,i,puesto:q,e:null,t:Infinity}));
  for(const s of c.sl)humAparece(c,s,W.t);
  p.topos=c.sl.map(s=>s.e).filter(Boolean);c.gr[0].vivos=p.topos.slice();
}
// n Pesadillas que llegan por los dos lados hacia (lado 0, d), sin nacer encima de nadie
function conOla(p,d,n,js){
  n=Math.round(n*(1+CN_.porJugador*(js.length-1)/2));const lvl=conNivel(js);
  for(let i=0;i<n;i++)for(let k=0;k<14;k++){
    const q=clamp(d+(i%2?1:-1)*simRR(19,30),4,CN_.largo-4),x=conX(simRR(-4.8,4.8)),z=conZ(q);
    if(distJugadores(x,z)<13)continue;
    const e=spawnZombieAt(CN_.quienes[i%CN_.quienes.length],x,z,{lvl});if(!e)continue;
    e.home={x:conX(2.5),z:conZ(d)};e.leash=400;e.prov=e.alert=14;e.lastX=conX(2.5);e.lastZ=conZ(d);p.malos.push(e);break;
  }
}

/* ---- un paso ---- devuelve lo que pasó */
function conPaso(p,dt,js){
  const F=CON_FASE,ev=[];
  if(p.fase===F.cerrada&&!p.abierta||p.fase===F.hecha)return ev;
  const D=js.filter(j=>conDentro(j.st)),V=D.filter(j=>j.st.hp>0&&!j.st.inmovil),lejos=V.reduce((m,j)=>Math.max(m,conD(j.st)),0);
  p.solo=D.length?0:p.solo+dt;p.malos=conVivos(p.malos);p.topos=conVivos(p.topos);
  if(p.fase===F.cerrada){if(D.length){p.fase=F.tunel;ev.push({t:"entra"});}}
  else if(p.fase===F.tunel){if(lejos>CN_.tren.d-CN_.ve){conLimpia(p);conTopos(p,TUNEL.sitio,js);p.fase=F.sitio;p.t=0;ev.push({t:"sitio"});}}
  else if(p.fase===F.sitio){
    if(p.solo>CN_.abandona){conLimpia(p);p.fase=F.tunel;}
    else{
      if(!p.refuerzo&&p.topos.length<=TUNEL.sitio.length/2){p.refuerzo=true;conOla(p,CN_.tren.d-8,CN_.olaSitio,js);ev.push({t:"ola"});}
      if(p.topos.length)p.t=0;else if(!p.malos.length||(p.t+=dt)>CN_.espera){p.fase=F.cabina;ev.push({t:"limpio"});}
    }
  }
  else if(p.fase===F.escolta)conDonPaso(p,dt,js,V,ev);
  else if(p.fase===F.refugio)conTareas(p,dt,js,V,lejos,ev);
  else if(p.fase===F.prueba&&(p.t+=dt)>=CN_.prueba){p.fase=F.hecha;ev.push({t:"lista"});}
  return ev;
}
function conDonPaso(p,dt,js,V,ev){
  const n=p.don,s=n.st,C=CN_.don;n.inv-=dt;n.anda=false;s.vx=s.vz=0;
  const muere=()=>{conLimpia(p);p.manos.clear();p.don=conDon();p.fase=CON_FASE.cabina;ev.push({t:"muere"});};
  if(p.solo>CN_.abandona){muere();return;}
  if(n.cae>0){
    const a=conManos(p,js,"don").length;n.lev=a?n.lev+dt*a:Math.max(0,n.lev-dt);
    if(n.lev>=C.levanta){n.cae=n.lev=0;n.inv=2.5;n.humano.hp=C.vida*C.revive;p.manos.clear();ev.push({t:"dePie"});}
    else if(!a&&(n.cae-=dt)<=0)muere();
    return;
  }
  if(n.humano.hp<=0){n.cae=C.aguanta;n.lev=0;ev.push({t:"cae"});return;}
  C.olas.forEach(([d,k],i)=>{if(!p.olasE[i]&&conD(s)<d){p.olasE[i]=1;conOla(p,d,k,js);ev.push({t:"ola"});}});
  if(!V.some(j=>Math.hypot(j.st.x-s.x,j.st.z-s.z)<C.sigue))return; // espera a que alguien se acerque
  const q=C.ruta[n.i],dx=conX(q[0])-s.x,dz=conZ(q[1])-s.z,d=Math.hypot(dx,dz),v=C.vel*dt;
  n.anda=true;
  if(d<=v){s.x+=dx;s.z+=dz;if(++n.i>=C.ruta.length){conLimpia(p);p.manos.clear();p.fase=CON_FASE.refugio;ev.push({t:"llega"});}return;}
  s.vx=dx/d*C.vel;s.vz=dz/d*C.vel;s.x+=s.vx*dt;s.z+=s.vz*dt;s.face=Math.atan2(-dx,-dz);
}
function conTareas(p,dt,js,V,lejos,ev){
  const D=CN_.derrumbe;
  CN_.derrumbes.forEach((d,i)=>{
    if(p.derr[i]>=1)return;
    const L=conManos(p,js,"d"+i);if(!L.length)return;
    const cerca=V.filter(j=>Math.hypot(j.st.x-conX(D.lado[1]),j.st.z-conZ(d))<D.cerca).length;
    p.derr[i]=Math.min(1,p.derr[i]+dt/D.seg*(1+D.ayuda*Math.max(0,cerca-1))*(js.length===1?D.cuadrilla:1));
    if(!p.olas[i]&&p.derr[i]>0.12){p.olas[i]=1;conOla(p,d,D.olas[p.derr.filter(v=>v>=1).length]||D.olas[0],js);ev.push({t:"ola"});}
    if(p.derr[i]>=1){for(const [k,v] of p.manos)if(v==="d"+i)p.manos.delete(k);ev.push({t:"libre",n:p.derr.filter(v=>v>=1).length,listo:conListo(p)});}
  });
  if(p.puesta)return;
  if(p.lleva!==null){ // si el que la lleva cae o se va, queda donde estaba; fuera del túnel, vuelve al campamento
    const j=js.find(q=>q.id===p.lleva);
    if(!j||j.st.hp<=0||j.st.inmovil){p.lleva=null;p.pieza=j&&conDentro(j.st)?{x:red2(j.st.x),z:red2(j.st.z)}:null;ev.push({t:"suelta"});}
  }else if(p.campo&&p.solo>CN_.abandona&&!p.pieza){conLimpia(p);p.campo=false;}
  else if(!p.campo&&!p.pieza&&lejos>CN_.campo.ve){p.campo=true;conTopos(p,TUNEL.campo,js);ev.push({t:"campo"});}
}
// para probarla sin jugar lo anterior: ?mision=conductor parte en la boca del túnel; ?mision=conductor-refugio, con el conductor ya a salvo
const CON_PRUEBAS=["conductor","conductor-refugio"];
const conPrueba=que=>nuevoConductor(que===CON_PRUEBAS[1]?{fase:5}:{abierta:true});
const CON_ENTRA=[conX(2.4),0.05,conZ(3.5),0];
