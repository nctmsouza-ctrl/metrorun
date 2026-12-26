/* Metrorunners · js/juego/senal.js — reglas de «Señal», la última misión de la campaña: terminar la antena que Ariel dejó a medias en lo alto del Templo, y lo que hay que pasar para llegar.
     novia    en la explanada, La Prometida: era Millaray. Al que entra lo va a buscar. No se cura al perderlos de vista; solo un poco cada vez que alguien cae. Queda su anillo en el suelo
     sube     al mirador, siguiendo el cable de Ariel. El Portón duerme en el techo: despierta con alguien arriba
     porton   la pelea en el mirador (bestia-techo.js). El que cae vuelve al final del caracol
     conecta  ya sin nadie que moleste, hay que sostener la antena. p.agu>0: la señal YA salió y Rubén pide un poco más, porque espera oír a Kim. Nadie dice que se puede soltar. fin: suelta o agota
     corre    Rubén se despidió y apagó su radio. Ahí se oye a Kim (p.kim): él no la oyó. La vuelta a PM-01 es por calles vacías, con lo decidido antes a la vista (senCalle).
              Con SEN_.vuelta.corre en true es la carrera de antes: grupos al paso, La Jauría por detrás y El Ahogado en su agua
     carga    la sala vota qué se sube al tren · cuelga: la credencial en el gancho vacío
     cuenta   junto a Rubén, la sala vota si le cuentan lo de Kim. Queda en p.dice y se guarda · hecha: el tren queda listo, y no parte
   LOS JEFES DEL TEMPLO van en CONFIG.senal.jefes, en orden: explanada, nave y torre. Con "quien" puesto (el nombre de un jefe de spawnZombieAt) sale al acercarse, y El Portón
   no despierta hasta vencerlos. Vacío, se pasa de largo.
   Sin pantalla ni guardado (senal-vista.js, senal-final.js): corre igual en el servidor. Reusa la ruta de la intro (intro.js, intro-jefes.js) con su propio estado, p.hui. Script clásico: va después de filtro.js. */
"use strict";
const SEN_=CONFIG.senal,SEN_V=2,SEN_FIN=["suelta","agota"],SEN_F={novia:0,sube:1,porton:2,conecta:3,corre:4,carga:5,cuelga:6,cuenta:7,hecha:8},SEN_LADOS=["remedios","herramientas"],SEN_DICE=["cuenta","calla"];
const senHuida=()=>({fase:INT_F.huida,r:1,t:0,malos:[],tras:null,punto:new Map(),caidas:new Map(),grupo:0,turno:0,espera:SEN_.ataca.espera,zarpa:3,zult:null,aho:null});
const senCred=L=>(Array.isArray(L)?L:[]).filter(q=>Array.isArray(q)&&typeof q[0]==="string"&&q[0]&&typeof q[1]==="string"&&!!vocInfo(q[1])).slice(0,SEN_.credenciales).map(q=>[q[0].slice(0,20),q[1]]);
const senParteDe=v=>Number.isFinite(v)?clamp(v,0.05,1):1;
// agu: s que se lleva aguantando con la señal ya afuera · fr: cuántas veces ha pedido más · libre: s sin nadie en la antena
const senSuelto=()=>({agu:0,fr:0,libre:0});
// g: lo guardado. Lo de antes de que estuvieran La Prometida y El Portón (sin v) empieza de nuevo. Quien cerró el juego en la vuelta aparece ya en PM-01
function nuevaSenal(g){
  g=g&&typeof g==="object"?g:{};const F=SEN_F,va=g.v===SEN_V,kim=va&&g.kim===true;
  const lleva=SEN_LADOS.includes(g.lleva)?g.lleva:"",cred=senCred(g.cred),dice=SEN_DICE.includes(g.dice)?g.dice:"";let f=va&&Number.isInteger(g.fase)&&g.fase>=0&&g.fase<=F.hecha?g.fase:0;
  if(f===F.porton)f=F.sube;if(f===F.corre)f=kim?F.carga:F.conecta;if(f>F.carga&&!lleva)f=F.carga;if(f>F.cuelga&&!cred.length)f=F.cuelga;if(f===F.hecha&&!dice)f=F.cuenta;
  return{abierta:f>0,fase:f,vista:f>0||g.vista===true,nov:f?0:senParteDe(g.nov),por:f>F.porton?0:senParteDe(g.por),ani:f>0&&va&&g.ani===1?1:0,kim:f>F.conecta,carga:f>F.conecta?1:clamp(Number(g.carga)||0,0,SEN_.guarda),lleva:f>F.carga?lleva:"",cred:f>F.carga?cred:[],dice:f===F.hecha?dice:"",
    venc:(Array.isArray(g.venc)?g.venc:[]).filter(k=>SEN_.jefes.some(q=>q.id===k)),fin:f>F.conecta&&SEN_FIN.includes(g.fin)?g.fin:"",...senSuelto(),
    hay:false,eli:0,solo:0,puebla:false,despT:0,nadie:0,notado:false,prendio:false,callo:false,muerta:null,jefe:null,malos:[],manos:new Map(),va:new Set(),llego:0,votos:new Map(),votoT:0,hui:senHuida()};
}
const senDos=v=>Math.round(v*100)/100;
const senGuardado=p=>({v:SEN_V,fase:p.fase,vista:p.vista,nov:senDos(p.nov),por:senDos(p.por),ani:p.ani?1:0,kim:p.kim,carga:Math.min(p.carga,SEN_.guarda),lleva:p.lleva,cred:p.cred,dice:p.dice,venc:p.venc,fin:p.fin});
const senFoto=p=>({abierta:p.abierta,fase:p.fase,vista:p.vista,ani:p.ani,kim:p.kim,carga:Math.floor(p.carga*50)/50,lleva:p.lleva,cred:p.cred,dice:p.dice,venc:p.venc,hay:p.hay,eli:p.eli,fin:p.fin,agu:Math.ceil(p.agu*2)/2,man:[...p.manos.keys()],va:[...p.va],caidas:[...p.hui.caidas],votos:[...p.votos],votoT:Math.ceil(p.votoT)});
const senAbre=(p,f,c)=>{p.abierta=TUNEL.on&&(p.fase>0||f.fase===FIL_F.hecha&&c.fase===CON_FASE.hecha);};
// mientras se está en eso no aparecen los jefes de la noche
const senViva=()=>{const p=MISR.senal,F=SEN_F;return!!p&&!!p.abierta&&(p.fase===F.corre||p.fase<F.corre&&p.puebla);};
const senCorre=()=>MISR.senal?.fase===SEN_F.corre; // la ciudad tampoco: en la calle solo está lo de la vuelta

/* ---- lugares ---- */
const senZona=s=>{const Z=SEN_.zona;return!s.pm&&s.x>Z.x0&&s.x<Z.x1&&s.z>Z.z0&&s.z<Z.z1;};
const senVivo=j=>j.st.hp>0&&!j.st.inmovil;
const senArriba=s=>senZona(s)&&s.y>SEN_.antena.y-2.5&&s.x>-797;
const senJunto=(j,r=SEN_.antena.r)=>senVivo(j)&&Math.hypot(j.st.x-SEN_.antena.x,j.st.z-SEN_.antena.z)<=r&&Math.abs(j.st.y-SEN_.antena.y)<2;
const senCerca=(j,q,m=0)=>senVivo(j)&&enMetro(j)&&Math.hypot(j.st.x-q.x,j.st.z-q.z)<=q.r+m&&Math.abs(j.st.y-q.y)<2.6;
// lo que la sala subió al tren mejora la enfermería (enfermeria.js) o el taller (taller.js). Sale de la misión en cada paso, así vale también para quien ya había votado
const senalDon=(A,p)=>{A.lleva=p.lleva;};
const senListo=p=>SEN_.jefes.every(q=>!q.quien||p.venc.includes(q.id)); // sin jefes pendientes
const senRuben=()=>({x:CONFIG.ruben.x,y:CONFIG.ruben.y,z:CONFIG.ruben.z,r:SEN_.cuenta.r});
// lo que cambia en la calle con lo que la sala decidió en las otras misiones. Sin dato, valor neutro: "" o false
let senMis=()=>MISR; // en el navegador, las de esta partida (senal-vista.js)
function senCalle(){const m=senMis();return{luz:m.torre?.luz||"",topos:m.conductor?.trato||"",agua:m.estanque?.destino||"",elisa:m.filtro?.destino||""};}
const senEn=(u,lado)=>{const q=introEn(u,lado);return{x:q.x,z:q.z,y:groundYAt(q.x,q.z,0.5),a:q.a};};
const senNombre=j=>String(j.nombre||(typeof prog!=="undefined"&&prog.nombre)||"RUNNER").slice(0,20),senVoc=j=>j.vocacion||j.prog?.voc;
const senColgo=(p,j)=>p.cred.some(q=>q[0]===senNombre(j)&&q[1]===senVoc(j));

/* ---- lo que hace cada uno ---- */
// un voto de la sala: el primero echa a andar el reloj
function senVota(p,j,id){const primero=!p.votos.size;if(primero)p.votoT=SEN_.voto;p.votos.set(j.id,id);return{t:"voto",j,id,primero};}
function senUsar(p,j,que,dato){
  if(que==="suelta"){p.manos.delete(j.id);return null;}
  if(!senVivo(j))return null;const F=SEN_F;
  if(que==="anillo"){if(!Array.isArray(p.ani)||p.fase<F.sube||enMetro(j)||Math.hypot(j.st.x-p.ani[0],j.st.z-p.ani[2])>SEN_.novia.toma+MIS_.cerca)return null;p.ani=1;return{t:"anillo",j};}
  if(que==="liga"){if(p.abierta&&p.fase===F.conecta&&senListo(p)&&senJunto(j,SEN_.antena.r+MIS_.cerca))p.manos.set(j.id,1);return null;}
  if(que==="aire"){if(p.fase===F.corre&&p.va.has(j.id))senCae(j);return null;} // se quedó sin aire (lo lleva su PC)
  if(que==="topos"){ // la salida de Los Topos: se baja en una y se sale en la otra
    const T=SEN_.topos,a=senEn(T.entra,T.lado),b=senEn(T.sale,T.lado*0.6);
    if(p.fase!==F.corre||senCalle().topos!=="cambio"||enMetro(j)||Math.hypot(j.st.x-a.x,j.st.z-a.z)>T.r+MIS_.cerca)return null;
    ponerEn(j.st,b.x,b.y+0.05,b.z,introYaw(b.a));j.st.hp=Math.min(hpMax(j.prog),j.st.hp+T.cura);j.st.invuln=Math.max(j.st.invuln||0,1.5);p.hui.espera=Math.max(p.hui.espera,T.respiro);return{t:"topos",j};
  }
  if(que==="voto")return p.fase!==F.carga||!SEN_LADOS.includes(dato)||p.votos.get(j.id)===dato||!senCerca(j,SEN_.tren,MIS_.cerca)?null:senVota(p,j,dato);
  if(que==="dice")return p.fase!==F.cuenta||!SEN_DICE.includes(dato)||p.votos.get(j.id)===dato||!senCerca(j,senRuben(),MIS_.cerca)?null:senVota(p,j,dato);
  if(que!=="cuelga"||p.fase<F.cuelga||p.cred.length>=SEN_.credenciales||senColgo(p,j)||!senCerca(j,{...INT_.tablero,r:2},MIS_.cerca))return null;
  p.cred=[...p.cred,[senNombre(j),senVoc(j)]];const primera=p.fase===F.cuelga;if(primera)p.fase=F.cuenta;
  return{t:"cuelga",j,primera};
}
// cayó en la misión (la llama hurt): sigue desde el último lugar seguro. true si la misión se hizo cargo
function senCae(j){
  const p=MISR.senal,F=SEN_F;if(!p||!p.abierta||!j||j.npc||!j.st||enMetro(j)||p.fase>F.corre)return false;
  const s=j.st,h=p.hui;let q;
  if(p.fase===F.corre){
    if(!p.va.has(j.id))return false;
    const u=INT_TRAMO[h.punto.get(j.id)-1]||0;
    if(u){const e=introEn(u);q={x:e.x,z:e.z,y:groundYAt(e.x,e.z,0.5),giro:introYaw(e.a)};introRetrocede(h,u);}else{q=SEN_.portal;h.espera=Math.max(h.espera,SEN_.ataca.espera);}
  }else if(p.fase===F.novia){ // con ella encima: se vuelve a la puerta del Templo, y ella se rehace un poco
    const e=senBestia("zancuda");if(!e||!besPeleando(e)||Math.hypot(s.x-e.x,s.z-e.z)>BEC.suelta)return false;q=SEN_.portal;senRehace(e);
  }else{if(!senZona(s))return false;q=p.fase===F.sube&&s.y<40?SEN_.portal:SEN_.vuelve;if(p.fase===F.porton)senRehace(senBestia("porton"));p.manos.delete(j.id);}
  ponerEn(s,q.x,q.y+0.03,q.z,q.giro);s.hp=hpMax(j.prog);s.sta=100;s.exh=false;s.invuln=3;s.agT=0;s.besTira=s.besManos=null;
  h.caidas.set(j.id,(h.caidas.get(j.id)||0)+1);return true;
}

/* ---- las Pesadillas de la subida ---- */
function senLimpia(p){introLimpia(p.hui);for(const e of [p.jefe,...p.malos])if(e&&enemies.includes(e))removeEnemy(e);p.malos=[];p.jefe=null;p.puebla=false;p.manos.clear();Object.assign(p,{hay:false,eli:0,llego:0,despT:0},senSuelto());p.va.clear();p.hui=senHuida();}
function senNace(p,[k,x,y,z],lvl){const e=spawnZombieAt(k,x,z,{lvl,y,forzar:true});e.leash=60;p.malos.push(e);return e;}
// al partir la vuelta se duermen los focos que no tienen a nadie al lado
function senDuerme(js){for(const c of CAMPS)if(c.active&&!js.some(j=>!enMetro(j)&&j.st.y<8&&Math.hypot(j.st.x-c.x,j.st.z-c.z)<c.radius+14)){for(const s of c.slots)if(s&&s.g)removeEnemy(s);c.active=false;c.slots=[];}}

/* ---- La Prometida y El Portón ---- (bestias.js) fuera de esta misión rondan el Templo, siempre ---- */
const senBestia=k=>enemies.find(e=>e.bes&&e.bes.P&&e.jx===k&&e.hp>0)||null;
// cómo está cada una según la misión: "" ronda como siempre · "va" sale a buscar al que entra · "techo" El Portón, arriba · "no" ya cayó, y no vuelve
function senBesModo(k){
  const p=MISR.senal,F=SEN_F;if(!p||besPrueba())return"";if(p.muerta===k)return"no"; // recién cayó: que no nazca otra antes de que la misión lo anote
  if(k==="porton")return p.fase>F.porton?"no":"techo"; // duerme arriba desde el principio del juego
  if(!p.abierta)return"";
  return p.fase>F.novia?"no":p.puebla?"va":"";
}
// alrededor del Templo no anda nada más mientras ella espere abajo o él duerma arriba: los focos de la explanada no sueltan a nadie
const senCalla=c=>{const p=MISR.senal;return!!p&&p.abierta&&p.fase<SEN_F.corre&&Math.hypot(c.x+735,c.z-30)<SEN_.calla;};
const senBesVida=k=>{const p=MISR.senal;return!senBesModo(k)?1:k==="zancuda"?p.nov:p.por;}; // con cuánta vida aparece
// a dónde sale a buscarlos: al frente de la explanada
function senLlama(k){if(k!=="zancuda"||senBesModo(k)!=="va")return null;const [x,z]=SEN_.novia.frente;return{x,z,u:besCerca(x,z).u};}
function senRehace(e){if(!e)return;e.hp=Math.min(e.max,e.hp+e.max*SEN_.rehace);e.bes.P.vida=e.hp;}
// cayó una (besMuere). La Prometida deja su anillo al lado de quien la venció: así siempre se alcanza
function senBesMuere(e,j){
  const p=MISR.senal;if(!p||!senBesModo(e.jx))return;p.muerta=e.jx;if(e.jx!=="zancuda")return;
  const s=j&&j.st&&!j.st.pm&&Math.hypot(j.st.x-e.x,j.st.z-e.z)<BEC.suelta?j.st:SEN_.portal,a=Math.atan2(e.x-s.x,e.z-s.z);let x=s.x+Math.sin(a)*2.6,z=s.z+Math.cos(a)*2.6,y=groundYAt(x,z,s.y+1);
  if(Math.abs(y-s.y)>1.2||eOverlap({r:0.35,h:1,y:y+0.1},x,z)){x=s.x;z=s.z;y=groundYAt(x,z,s.y+1);}p.ani=[senDos(x),senDos(y),senDos(z)];
}
// La Jauría, por detrás. Si la anterior sigue viva, no viene otra
function senManada(h,j){
  if(h.malos.some(e=>e.jx==="jauria"&&enemies.includes(e))||h.malos.filter(e=>Math.hypot(e.x-j.st.x,e.z-j.st.z)<45).length>2)return false;
  const q=introEn(Math.max(2,j.intU-SEN_.manada.atras)),e=spawnZombieAt("jauria",q.x,q.z,{lvl:1});if(!e)return false;
  for(const o of pesManada(e)){o.prov=60;o.alert=5;o.leash=200;h.malos.push(o);}
  return true;
}

/* ---- un paso ---- devuelve lo que pasó */
function senPaso(p,dt,js){
  const F=SEN_F,ev=[];if(!p.abierta)return ev;
  if(!p.callo){p.callo=true;for(const c of CAMPS)if(c.active&&senCalla(c)){for(const s of c.slots)if(s&&s.g)removeEnemy(s);c.active=false;c.slots=[];}}
  if(p.fase<F.corre)senTemplo(p,dt,js,ev);
  else if(p.fase===F.corre)senVuelta(p,dt,js,ev);
  else if(p.fase===F.carga||p.fase===F.cuenta){
    for(const id of [...p.votos.keys()])if(!js.some(j=>j.id===id))p.votos.delete(id);
    const tren=p.fase===F.carga,g=p.votos.size?votoGana(p.votos,js,(p.votoT-=dt)<=0,tren?SEN_LADOS:SEN_DICE):"";
    if(g){p.votos.clear();p.votoT=0;if(tren){p.lleva=g;p.fase=F.cuelga;ev.push({t:"sube",id:g});}else{p.dice=g;p.fase=F.hecha;ev.push({t:"hecha",id:g});}}
  }
  return ev;
}
function senTemplo(p,dt,js,ev){
  const F=SEN_F,Z=js.filter(j=>!enMetro(j)&&senZona(j.st)),V=Z.filter(senVivo),A=V.filter(j=>senArriba(j.st)),N=senBestia("zancuda"),P=senBestia("porton");
  p.solo=Z.length?0:p.solo+dt;p.malos=conVivos(p.malos);
  if(N&&p.fase===F.novia){p.nov=N.hp/N.max;if(!p.notado&&besPeleando(N)&&p.nov<SEN_.novia.nota){p.notado=true;ev.push({t:"nota"});}}
  if(P&&P.bes.P.arriba&&p.fase<=F.porton)p.por=P.hp/P.max;
  if(p.muerta){const k=p.muerta;p.muerta=null;
    if(k==="zancuda"&&p.fase===F.novia){p.fase=F.sube;p.nov=0;p.puebla=false;ev.push({t:"novia"});}else if(k==="porton"&&p.fase===F.porton){p.fase=F.conecta;p.por=0;ev.push({t:"porton"});}}
  if(p.solo>SEN_.abandona&&!(N&&besPeleando(N))){if(p.puebla)senLimpia(p);p.carga=Math.min(p.carga,SEN_.guarda);if(p.fase===F.porton){p.fase=F.sube;}return;}
  if(!Z.length)return;
  if(!p.puebla){p.puebla=true;if(p.fase===F.sube)for(const q of SEN_.malos)senNace(p,q,conNivel(js));if(!p.vista){p.vista=true;ev.push({t:"llega"});}}
  if(p.fase===F.novia)return;
  // el que se bajó al techo de la nave no tiene por dónde volver
  for(const j of V){const s=j.st;if(s.x<-797.5&&s.y>14&&s.onGround){if((j.senT=(j.senT||0)+dt)>1.2){j.senT=0;senCae(j);}}else j.senT=0;}
  // los jefes, si los hay
  if(p.jefe&&!(enemies.includes(p.jefe)&&p.jefe.hp>0)){const q=SEN_.jefes.find(q=>q.id===p.jefeId);p.jefe=null;if(q&&!p.venc.includes(q.id)){p.venc=[...p.venc,q.id];ev.push({t:"vence",id:q.id});}}
  if(!p.jefe){const q=SEN_.jefes.find(q=>q.quien&&!p.venc.includes(q.id));if(q&&V.some(j=>Math.hypot(j.st.x-q.x,j.st.z-q.z)<q.r&&Math.abs(j.st.y-q.y)<5)){p.jefe=spawnZombieAt(q.quien,q.x,q.z,{lvl:conNivel(js),y:q.y,forzar:true});p.jefeId=q.id;ev.push({t:"jefe",id:q.id});}}
  if(p.fase===F.sube){ // duerme hasta que alguien lleva un rato arriba
    if(!P||!A.length||!senListo(p)){p.despT=0;return;}
    if((p.despT+=dt)>SEN_.despierta){p.fase=F.porton;p.nadie=0;for(const e of p.malos)if(e.y>40)removeEnemy(e);p.malos=conVivos(p.malos);ev.push({t:"despierta"});}
    return;
  }
  if(p.fase===F.porton){p.nadie=Z.some(j=>j.st.y>40)?0:p.nadie+dt;if(p.nadie>SEN_.duerme){p.fase=F.sube;p.despT=0;}return;} // si bajan, se vuelve a echar. Lo herido, herido queda
  for(const id of [...p.manos.keys()]){const j=V.find(j=>j.id===id);if(!j||!senJunto(j)||Math.hypot(j.st.vx,j.st.vz)>3)p.manos.delete(id);}
  const S=SEN_.antena,habia=p.hay;p.hay=p.manos.size>0;
  if(p.agu>0){senAguanta(p,dt,js,Z,ev);return;}
  if(p.hay){if(!habia&&!p.prendio){p.prendio=true;ev.push({t:"enciende"});}p.carga+=dt/S.seg;}
  if(p.carga>=1){Object.assign(p,senSuelto(),{carga:1,agu:0.01});ev.push({t:"salio"});}
}
// la señal ya salió. Termina cuando la sueltan o cuando se quema: nadie avisa que se puede
function senAguanta(p,dt,js,Z,ev){
  const G=SEN_.aguanta;p.agu+=dt;p.libre=p.hay?0:p.libre+dt;
  if(p.fr<G.frases.length&&p.agu>G.frases[p.fr]){if(p.hay)ev.push({t:"pide",n:p.fr});p.fr++;}
  const fin=p.agu>=G.dura?"agota":p.agu>G.antes&&p.libre>G.suelta?"suelta":"";if(fin)senParte(p,js,Z,fin,ev);
}
function senParte(p,js,Z,fin,ev){
  p.hay=p.kim=false;p.manos.clear();p.fase=SEN_F.corre;p.fin=fin;p.agu=0;p.va=new Set(Z.map(j=>j.id));p.llego=0;p.eli=0;p.hui=senHuida();
  for(const e of p.malos)removeEnemy(e);p.malos=[];senDuerme(js);ev.push({t:"senal",fin});
}

/* ---- la vuelta ---- */
function senVuelta(p,dt,js,ev){
  const h=p.hui,C=senCalle(),carrera=SEN_.vuelta.corre;h.t+=dt;p.malos=conVivos(p.malos);
  if(!p.kim&&h.t>SEN_.kim){p.kim=true;ev.push({t:"kim"});}
  for(const e of h.malos)if(e.intro)e.hp=e.max;
  for(const j of js)if(!enMetro(j)&&senZona(j.st))p.va.add(j.id);
  for(const id of [...p.va]){const j=js.find(j=>j.id===id);if(!j)p.va.delete(id);else if(enMetro(j)){p.va.delete(id);p.llego++;ev.push({t:"adentro",j});}}
  if(!p.va.size||carrera&&h.t>SEN_.tope){ // llegaron todos, o se fueron: el que alcanzó a oír a Kim sigue en PM-01
    const si=p.kim;senLimpia(p);if(si){p.fase=SEN_F.carga;ev.push({t:"llegan"});}else{p.fase=SEN_F.conecta;p.carga=SEN_.guarda;}return;
  }
  const R=js.filter(j=>p.va.has(j.id)&&senVivo(j)),G=[];
  for(const j of R){
    const s=j.st,u=introVa_m(s.x,s.z);j.intU=u;if(carrera)s.inT=Math.max(s.inT||0,1.5);if(u<2||senZona(s)&&s.x<-712)continue;G.push(j);
    let n=h.punto.get(j.id)||0;while(n<INT_TRAMO.length&&u>INT_TRAMO[n]-3){n++;s.hp=Math.min(hpMax(j.prog),s.hp+SEN_.cura);}h.punto.set(j.id,n);
  }
  h.tras=G.reduce((a,j)=>!a||j.intU<a.intU?j:a,null);if(!G.length)return; // nada pasa hasta que alguien sale a la ruta
  const va=Math.max(...G.map(j=>j.intU)),tras=h.tras.intU;
  if(C.elisa==="ir"){const E=SEN_.elisa;if(p.eli===0&&va>E.u-E.ve){p.eli=1;ev.push({t:"alguien"});}else if(p.eli===1&&va>E.u-E.marca){p.eli=2;ev.push({t:"marca"});}else if(p.eli===2&&tras>E.u+40)p.eli=3;}
  if(!carrera)return;
  senGrupos(p,h,va,tras,G.length,C);senAgua(p,h,va,tras,C,ev);
  const L=G.filter(j=>!cierreDentro(j.st.x,j.st.z));if(!L.length)return;
  introZarpa(h,L,dt);if((h.espera-=dt)>0)return;
  // de a uno: donde sale el agua ataca El Ahogado; en el resto, La Jauría
  const j=L[h.turno++%L.length],T=SEN_.ataca,k=j.intU/INT_TOTAL,e=h.aho;h.espera=lerp(T.cada[0],T.cada[1],k);
  if(e){if(introEstado(e).acc==="anda")INT_ATACA[e.jk](e,j);}
  else if(j.intU<INT_TOTAL-SEN_.manada.fin&&senManada(h,j)){h.espera=SEN_.manada.cada;ev.push({t:"manada"});}
}
// las que salen al paso: siempre con un tramo limpio entre grupo y grupo
function senGrupos(p,h,va,tras,n,C){
  const G=SEN_.grupos;
  for(const e of h.malos.slice())if(!enemies.includes(e))h.malos.splice(h.malos.indexOf(e),1);else if(!e.intro&&tras>60&&introVa_m(e.x,e.z)<tras-45){removeEnemy(e);h.malos.splice(h.malos.indexOf(e),1);}
  while(h.grupo<G.lista.length&&G.lista[h.grupo][0]<va+G.delante){
    const [u,cuantas,tramo]=G.lista[h.grupo++],E=tramo==="elisa"&&C.elisa==="ir",luz=tramo==="avenida"&&C.luz==="avenida";
    if(tramo==="agua"&&C.agua==="grieta")continue; // ahí ya está El Ahogado
    const van=luz?Math.min(1,G.conLuz):cuantas+Math.round((n-1)*G.porJugador);
    for(let i=0;i<van;i++)for(let t=0;t<8;t++){
      const l=E?simRR(-1,-0.45):simRR(-1,1),q=introEn(u+simRR(-9,9),l),e=spawnZombieAt(SEN_.quienes[(h.grupo+i)%SEN_.quienes.length],q.x,q.z,{lvl:1});if(!e)continue;
      if(!E){e.prov=60;e.alert=5;}e.leash=E?14:200;h.malos.push(e);break; // junto a la bengala de Elisa hay paso: están al otro lado y no los esperan
    }
  }
}
// si El Ahogado se quedó tapando la grieta, el agua corre por este tramo y con ella sale él. Al terminar el tramo se queda en su agua
function senAgua(p,h,va,tras,C,ev){
  const A=SEN_.agua;if(C.agua!=="grieta")return;
  if(!h.aho&&!h.salio&&va>A.de){
    h.salio=true;const q=introAl(A.de-14,5),e=h.aho=spawnZombieAt("ahogado",q.x,q.z,{lvl:1,forzar:true});
    Object.assign(e,{intro:"jefe",sen:true,ang:0,jk:"ahogado",u:A.de-14,lat:5,announced:true,hp:INT_HP,max:INT_HP,sig:[],pq:0});introPone(e,"sale");e.sig=[[1.1,"anda"]];h.malos.push(e);h.espera=Math.max(h.espera,2.5);ev.push({t:"agua"});
  }else if(h.aho&&tras>A.a){const e=h.aho;h.aho=null;h.malos.splice(h.malos.indexOf(e),1);if(enemies.includes(e))removeEnemy(e);h.espera=Math.max(h.espera,4);}
}

/* ---- para probarla sin jugar lo anterior ---- ?mision=senal… (CON_PRUEBA, conductor.js). El quinto dato es cómo parte esta misión */
{
  const con={fase:7,trato:"cambio"},seca={fase:3,destino:"cierra"},ir={fase:4,destino:"ir",dijo:"verdad"},A=SEN_.antena,F=SEN_F,G=(fase,o)=>({v:SEN_V,fase,kim:fase>F.conecta,vista:true,ani:fase>0?1:0,...o});
  const en=(q,d=0)=>()=>[q.x-d,q.y+0.05,q.z,q.giro??-Math.PI/2],R=CONFIG.ruben;
  Object.assign(CON_PRUEBA,{
    senal:[con,()=>[-716,groundYAt(-716,30,0.5)+0.05,30,Math.PI/2],seca,ir,{}],"senal-techo":[con,en(SEN_.vuelve),seca,ir,G(F.sube)],"senal-antena":[con,en(A,2),seca,ir,G(F.conecta)],
    // la vuelta con todo a favor, y con todo en contra
    "senal-vuelta":[con,en(SEN_.portal),seca,ir,G(F.conecta,{corre:true}),"avenida"],"senal-vuelta-dura":[{fase:7,trato:"quita"},en(SEN_.portal),{fase:3,destino:"grieta"},{fase:4,destino:"parar",dijo:"no"},G(F.conecta,{corre:true}),"torre"],
    "senal-voto":[con,en(SEN_.tren,1),seca,ir,G(F.carga)],"senal-credencial":[con,()=>[INT_.tablero.x+0.6,INT_.tablero.y+0.05,INT_.tablero.z+1.5,0],seca,ir,G(F.cuelga,{lleva:"remedios"})],
    "senal-cuenta":[con,()=>[R.x-1.7,R.y+0.05,R.z-0.6,-Math.PI/2],seca,ir,G(F.cuenta,{lleva:"remedios",cred:[["Ariel","grafitera"]]})]});
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}
// cómo parte esta misión en los atajos; null en los que no la tocan. Los de la vuelta parten con la señal ya enviada
function conPruebaSenal(que){const g=CON_PRUEBA[que]?.[4];if(!g)return null;const p=nuevaSenal(g);if(g.corre)Object.assign(p,{fase:SEN_F.corre,carga:1,fin:"suelta"});return p;}
const conPruebaLuz=que=>CON_PRUEBA[que]?.[5]||"";
