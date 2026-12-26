/* Metrorunners · js/juego/senal.js — reglas de «Señal», la última misión de la campaña: terminar la antena que Ariel dejó a medias en lo alto del Templo.
     sube     al mirador del Templo, siguiendo el cable de Ariel. Pelea baja con Pesadillas
     conecta  hay que sostener la conexión: despierta la plaza, y La Prometida y El Portón dejan su ronda y vienen a mirar. En grupo, uno sostiene y los demás cubren; solo, una cosa y después la otra
     aguanta  (dentro de conecta, p.agu>0) la señal YA salió y Rubén pide un poco más, porque espera oír a Kim. Nadie dice que se puede soltar. fin: suelta (la soltaron), cae (cayó sosteniéndola) o agota (se quemó en sus manos)
     corre    la ruta de la intro hasta PM-01: al principio las dos tiran pedazos de calle, después viene La Jauría por detrás. El que cae vuelve a la última flecha de Ariel. Lo decidido antes cambia la calle (senCalle)
     carga    la sala vota qué se sube al tren · cuelga: la credencial en el gancho vacío · hecha: el tren queda listo, y no parte
   LOS JEFES DEL TEMPLO van en CONFIG.senal.jefes, en orden: explanada, nave y torre. Con "quien" puesto (el nombre de un jefe de spawnZombieAt) sale al acercarse, y la antena
   no conecta hasta vencerlos. Vacío, se pasa de largo.
   Sin pantalla ni guardado (senal-vista.js): corre igual en el servidor. Reusa la huida de la intro (intro.js, intro-jefes.js) con su propio estado, p.hui. Script clásico: va después de filtro.js. */
"use strict";
const SEN_=CONFIG.senal,SEN_FIN=["suelta","cae","agota"],SEN_F={sube:0,conecta:1,corre:2,carga:3,cuelga:4,hecha:5},SEN_LADOS=["remedios","herramientas"];
const senHuida=()=>({fase:INT_F.huida,r:1,t:0,malos:[],tras:null,punto:new Map(),caidas:new Map(),grupo:0,turno:0,espera:SEN_.ataca.espera,zarpa:3,zult:null,aho:null});
const senCred=L=>(Array.isArray(L)?L:[]).filter(q=>Array.isArray(q)&&typeof q[0]==="string"&&q[0]&&typeof q[1]==="string"&&!!vocInfo(q[1])).slice(0,SEN_.credenciales).map(q=>[q[0].slice(0,20),q[1]]);
// agu: s que se lleva aguantando con la señal ya afuera · fr: cuántas veces ha pedido más · libre: s sin nadie en la antena · tanda: s para que suban otras · cayo: el que la tenía se cayó
const senSuelto=()=>({agu:0,fr:0,libre:0,tanda:0,cayo:false});
// g: lo guardado. Quien cerró el juego arriba o en la carrera vuelve a subir, con la conexión adelantada
function nuevaSenal(g){
  g=g&&typeof g==="object"?g:{};
  const lleva=SEN_LADOS.includes(g.lleva)?g.lleva:"",cred=senCred(g.cred);let fase=[3,4,5].includes(g.fase)?g.fase:0;
  if(fase>3&&!lleva)fase=3;if(fase===5&&!cred.length)fase=4;
  return{abierta:fase>0,fase,vista:fase>0||g.vista===true,carga:fase>0?1:clamp(Number(g.carga)||0,0,SEN_.guarda),lleva:fase>3?lleva:"",cred:fase>3?cred:[],venc:(Array.isArray(g.venc)?g.venc:[]).filter(k=>SEN_.jefes.some(q=>q.id===k)),
    fin:fase>2&&SEN_FIN.includes(g.fin)?g.fin:"",...senSuelto(),hay:false,traba:false,ola:false,nOla:0,eli:0,solo:0,puebla:false,jefe:null,malos:[],manos:new Map(),va:new Set(),llego:0,votos:new Map(),votoT:0,hui:senHuida()};
}
const senGuardado=p=>({fase:p.fase<3?0:p.fase,vista:p.vista,carga:p.fase===2?SEN_.guarda:Math.min(p.carga,SEN_.guarda),lleva:p.lleva,cred:p.cred,venc:p.venc,fin:p.fin});
const senFoto=p=>({abierta:p.abierta,fase:p.fase,vista:p.vista,carga:Math.floor(p.carga*50)/50,lleva:p.lleva,cred:p.cred,venc:p.venc,hay:p.hay,traba:p.traba,ola:p.ola,eli:p.eli,fin:p.fin,agu:Math.ceil(p.agu*2)/2,man:[...p.manos.keys()],va:[...p.va],caidas:[...p.hui.caidas],votos:[...p.votos],votoT:Math.ceil(p.votoT)});
const senAbre=(p,f,c)=>{p.abierta=TUNEL.on&&(p.fase>0||f.fase===FIL_F.hecha&&c.fase===CON_FASE.hecha);};
const senViva=()=>{const p=MISR.senal;return!!p&&(p.fase===SEN_F.conecta||p.fase===SEN_F.corre);}; // los jefes de la noche no aparecen
const senCorre=()=>MISR.senal?.fase===SEN_F.corre;                                             // la ciudad también: en la calle solo está lo de la carrera

/* ---- lugares ---- */
const senZona=s=>{const Z=SEN_.zona;return!s.pm&&s.x>Z.x0&&s.x<Z.x1&&s.z>Z.z0&&s.z<Z.z1;};
const senVivo=j=>j.st.hp>0&&!j.st.inmovil;
const senArriba=s=>senZona(s)&&s.y>SEN_.antena.y-2.5&&Math.hypot(s.x-SEN_.antena.x,s.z-SEN_.antena.z)<16;
const senJunto=(j,r=SEN_.antena.r)=>senVivo(j)&&Math.hypot(j.st.x-SEN_.antena.x,j.st.z-SEN_.antena.z)<=r&&Math.abs(j.st.y-SEN_.antena.y)<2;
const senCerca=(j,q,m=0)=>senVivo(j)&&enMetro(j)&&Math.hypot(j.st.x-q.x,j.st.z-q.z)<=q.r+m&&Math.abs(j.st.y-q.y)<2.6;
// lo que la sala subió al tren mejora la enfermería (enfermeria.js) o el taller (taller.js). Sale de la misión en cada paso, así vale también para quien ya había votado
const senalDon=(A,p)=>{A.lleva=p.lleva;};
const senListo=p=>SEN_.jefes.every(q=>!q.quien||p.venc.includes(q.id)); // sin jefes pendientes
// lo que cambia en la calle con lo que la sala decidió en las otras misiones. Sin dato, valor neutro: "" o false
let senMis=()=>MISR; // en el navegador, las de esta partida (senal-vista.js)
function senCalle(){const m=senMis();return{luz:m.torre?.luz||"",topos:m.conductor?.trato||"",agua:m.estanque?.destino||"",elisa:m.filtro?.destino||""};}
const senEn=(u,lado)=>{const q=introEn(u,lado);return{x:q.x,z:q.z,y:groundYAt(q.x,q.z,0.5),a:q.a};};
const senNombre=j=>String(j.nombre||(typeof prog!=="undefined"&&prog.nombre)||"RUNNER").slice(0,20),senVoc=j=>j.vocacion||j.prog?.voc;
const senColgo=(p,j)=>p.cred.some(q=>q[0]===senNombre(j)&&q[1]===senVoc(j));

/* ---- lo que hace cada uno ---- */
function senUsar(p,j,que,dato){
  if(que==="suelta"){p.manos.delete(j.id);return null;}
  if(!senVivo(j))return null;
  if(que==="liga"){if(p.abierta&&p.fase<=SEN_F.conecta&&senListo(p)&&senJunto(j,SEN_.antena.r+MIS_.cerca))p.manos.set(j.id,1);return null;}
  if(que==="aire"){if(p.fase===SEN_F.corre&&p.va.has(j.id))senCae(j);return null;} // se quedó sin aire (lo lleva su PC)
  if(que==="topos"){ // la salida de Los Topos: se baja en una y se sale en la otra
    const T=SEN_.topos,a=senEn(T.entra,T.lado),b=senEn(T.sale,T.lado*0.6);
    if(p.fase!==SEN_F.corre||senCalle().topos!=="cambio"||enMetro(j)||Math.hypot(j.st.x-a.x,j.st.z-a.z)>T.r+MIS_.cerca)return null;
    ponerEn(j.st,b.x,b.y+0.05,b.z,introYaw(b.a));j.st.hp=Math.min(hpMax(j.prog),j.st.hp+T.cura);j.st.invuln=Math.max(j.st.invuln||0,1.5);p.hui.espera=Math.max(p.hui.espera,T.respiro);return{t:"topos",j};
  }
  if(que==="voto"){
    if(p.fase!==SEN_F.carga||!SEN_LADOS.includes(dato)||p.votos.get(j.id)===dato||!senCerca(j,SEN_.tren,MIS_.cerca))return null;
    const primero=!p.votos.size;if(primero)p.votoT=SEN_.voto;
    p.votos.set(j.id,dato);return{t:"voto",j,id:dato,primero};
  }
  if(que!=="cuelga"||p.fase<SEN_F.cuelga||p.cred.length>=SEN_.credenciales||senColgo(p,j)||!senCerca(j,{...INT_.tablero,r:2},MIS_.cerca))return null;
  p.cred=[...p.cred,[senNombre(j),senVoc(j)]];
  const cierra=p.fase===SEN_F.cuelga;if(cierra)p.fase=SEN_F.hecha;
  return{t:cierra?"hecha":"cuelga",j};
}
// cayó arriba o en la carrera (la llama hurt): sigue desde el último lugar seguro. true si la misión se hizo cargo
function senCae(j){
  const p=MISR.senal;if(!p||!j||j.npc||!j.st||enMetro(j)||!senViva())return false;
  const s=j.st,h=p.hui;let q,yaw;
  if(p.fase===SEN_F.conecta){if(!senArriba(s))return false;q=SEN_.vuelve;yaw=q.giro;if(!p.agu)p.carga=Math.max(0,p.carga-SEN_.pierde);else if(p.manos.has(j.id))p.cayo=true;p.manos.delete(j.id);}
  else{
    if(!p.va.has(j.id))return false;
    const u=INT_TRAMO[h.punto.get(j.id)-1]||0;
    if(u){const e=introEn(u);q={x:e.x,z:e.z,y:groundYAt(e.x,e.z,0.5)};yaw=introYaw(e.a);introRetrocede(h,u);}else{q=SEN_.portal;yaw=q.giro;h.espera=Math.max(h.espera,SEN_.ataca.espera);}
  }
  ponerEn(s,q.x,q.y+0.03,q.z,yaw);s.hp=hpMax(j.prog);s.sta=100;s.exh=false;s.invuln=3;s.agT=0;
  h.caidas.set(j.id,(h.caidas.get(j.id)||0)+1);return true;
}

/* ---- las Pesadillas ---- */
function senLimpia(p){introLimpia(p.hui);for(const e of [p.jefe,...p.malos])if(e&&enemies.includes(e))removeEnemy(e);p.malos=[];p.jefe=null;p.puebla=false;p.manos.clear();Object.assign(p,{hay:false,traba:false,ola:false,nOla:0,eli:0,llego:0},senSuelto());p.va.clear();p.hui=senHuida();}
function senNace(p,[k,x,y,z],lvl,caza){const e=spawnZombieAt(k,x,z,{lvl,y,forzar:true});e.leash=60;e.senT=0;if(caza){e.prov=e.alert=20;e.lastX=SEN_.antena.x;e.lastZ=SEN_.antena.z;}p.malos.push(e);return e;}
// suben por los dos torreones
function senOla(p,n,js){const L=SEN_.suben;for(let i=0;i<n;i++){const q=L[i%L.length],k=SEN_.arriba[(p.nOla*2+i)%SEN_.arriba.length];senNace(p,[k,q[0]+simRR(-0.5,0.5),q[1],q[2]+simRR(-0.5,0.5)],conNivel(js),true);}}
// la plaza despierta. Desde el mirador se ven llegar
function senDespierta(p){
  const h=p.hui;
  for(const [k,x,z] of SEN_.plaza){const m=spawnZombieAt(k,x,z,{lvl:1});if(m){m.leash=26;h.malos.push(m);}}
}
// al partir la carrera se duermen los focos que no tienen a nadie al lado
function senDuerme(js){for(const c of CAMPS)if(c.active&&!js.some(j=>!enMetro(j)&&j.st.y<8&&Math.hypot(j.st.x-c.x,j.st.z-c.z)<c.radius+14)){for(const s of c.slots)if(s&&s.g)removeEnemy(s);c.active=false;c.slots=[];}}

/* ---- La Prometida y El Portón ---- rondan siempre (bestias.js). Desde que se prende la antena dejan la ronda y se paran a los dos lados de la explanada, a mirar arriba ---- */
const senBestia=k=>enemies.find(e=>e.bes&&e.bes.P&&e.jx===k&&e.hp>0)||null;
// a dónde la llama la antena: {x, z, u} o null. Cada una va al lado que le queda más cerca
function senLlama(k){
  const p=MISR.senal;if(!p||!senViva())return null;
  if(!p.van){
    const L=SEN_.bestias.lados.map(([x,z])=>({x,z,u:besCerca(x,z).u})),a=senBestia("zancuda"),b=senBestia("porton");if(!a&&!b)return null;
    const de=(e,q)=>e?Math.abs(besGiro(q.u-besCerca(e.x,e.z).u)):0,i=de(a,L[0])+de(b,L[1])<=de(a,L[1])+de(b,L[0])?0:1;p.van={zancuda:L[i],porton:L[1-i]};
  }
  return p.van[k];
}
function senGrita(){for(const [k,g] of [["zancuda","grita"],["porton","abre"]])senBestia(k)?.bes.b.gesto(g);}
// tira pedazos de calle a donde va a estar j; por los lados queda paso
function senPiedra(e,j,k){
  const A=SEN_.piedra,s=j.st,v=Math.hypot(s.vx,s.vz),u=j.intU,q=v<2?{x:s.x,z:s.z}:introEn(clamp(u+(introRumbo(s)<0?-1:1)*v*A.aviso,0,INT_TOTAL-20)),a=introEn(u).a,m=simRnd()<0.5?-1:1;
  const L=[[0,0],[A.lado*m,3],[-A.lado*0.2*m,-A.lado]].map(([l,d])=>introCirculo(q.x-Math.sin(a)*l+Math.cos(a)*d,q.z+Math.cos(a)*l+Math.sin(a)*d));
  e.bes.b.gesto(k==="zancuda"?"grita":"aplasta");introCae_(e,L,A,"martillazo");introLanza(e,L,A,"roca",0.25,16);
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
  if(p.fase===F.sube||p.fase===F.conecta)senTemplo(p,dt,js,ev);
  else if(p.fase===F.corre)senCarrera(p,dt,js,ev);
  else if(p.fase===F.carga){
    for(const id of [...p.votos.keys()])if(!js.some(j=>j.id===id))p.votos.delete(id);
    const g=p.votos.size?votoGana(p.votos,js,(p.votoT-=dt)<=0,SEN_LADOS):"";
    if(g){p.lleva=g;p.fase=F.cuelga;p.votos.clear();p.votoT=0;ev.push({t:"sube",id:g});}
  }
  return ev;
}
function senTemplo(p,dt,js,ev){
  const F=SEN_F,Z=js.filter(j=>!enMetro(j)&&senZona(j.st)),V=Z.filter(senVivo),A=V.filter(j=>senArriba(j.st));
  p.solo=Z.length?0:p.solo+dt;p.malos=conVivos(p.malos);
  if(p.solo>SEN_.abandona){if(p.puebla||p.fase===F.conecta)senLimpia(p);p.carga=Math.min(p.carga,SEN_.guarda);p.fase=F.sube;return;}
  if(!Z.length)return;
  if(!p.puebla){p.puebla=true;for(const q of SEN_.malos)senNace(p,q,conNivel(js));if(!p.vista){p.vista=true;ev.push({t:"llega"});}}
  if(p.salta){p.salta=false;senDespierta(p);p.carga=1;senParte(p,js,Z,A,"suelta",ev);return;} // los atajos de la carrera
  // los jefes, si los hay
  if(p.jefe&&!(enemies.includes(p.jefe)&&p.jefe.hp>0)){const q=SEN_.jefes.find(q=>q.id===p.jefeId);p.jefe=null;if(q&&!p.venc.includes(q.id)){p.venc=[...p.venc,q.id];ev.push({t:"vence",id:q.id});}}
  if(!p.jefe){const q=SEN_.jefes.find(q=>q.quien&&!p.venc.includes(q.id));if(q&&V.some(j=>Math.hypot(j.st.x-q.x,j.st.z-q.z)<q.r&&Math.abs(j.st.y-q.y)<5)){p.jefe=spawnZombieAt(q.quien,q.x,q.z,{lvl:conNivel(js),y:q.y,forzar:true});p.jefeId=q.id;ev.push({t:"jefe",id:q.id});}}
  for(const id of [...p.manos.keys()]){const j=V.find(j=>j.id===id);if(!j||!senJunto(j)||Math.hypot(j.st.vx,j.st.vz)>3)p.manos.delete(id);}
  p.hay=p.manos.size>0;
  if(p.fase===F.sube){if(p.hay){p.fase=F.conecta;p.nOla=0;p.carga=Math.min(p.carga,SEN_.guarda);p.van=null;p.fin="";while(SEN_.olas[p.nOla]&&SEN_.olas[p.nOla][0]<p.carga-0.1)p.nOla++;senDespierta(p);ev.push({t:"enciende"});}return;}
  const S=SEN_.antena,solo=js.length<2;
  // las que no encuentran por dónde llegar se van
  for(const e of p.malos)if(e.y>40&&Math.hypot(e.x-S.x,e.z-S.z)<13)e.senT=0;else if(e.prov>0&&(e.senT+=dt)>SEN_.pierden)removeEnemy(e);
  const encima=p.malos.filter(e=>e.y>40);p.ola=encima.length>0;
  if(p.agu>0){senAguanta(p,dt,js,Z,A,ev);return;}
  p.traba=p.hay&&(solo?p.ola:encima.some(e=>Math.hypot(e.x-S.x,e.z-S.z)<S.traba&&Math.abs(e.y-S.y)<2.5));
  if(p.hay){if(!p.traba)p.carga+=dt/S.seg;}else if(!solo&&!p.ola)p.carga=Math.max(0,p.carga-dt/S.seg*S.baja);
  const o=SEN_.olas[p.nOla];
  if(o&&!p.ola&&A.length&&p.carga>o[0]){senOla(p,Math.round(o[1]+(js.length-1)*SEN_.porJugador),js);p.nOla++;ev.push({t:"suben"});}
  if(p.carga>=1){Object.assign(p,senSuelto(),{carga:1,agu:0.01,tanda:SEN_.aguanta.tanda*0.6});senGrita();ev.push({t:"salio"});}
}
// la señal ya salió. Termina cuando la sueltan, cuando cae el que la tenía o cuando se quema: nadie avisa que se puede
function senAguanta(p,dt,js,Z,A,ev){
  const G=SEN_.aguanta;p.agu+=dt;p.traba=false;if(p.hay){p.libre=0;p.cayo=false;}else p.libre+=dt;
  if(p.fr<G.frases.length&&p.agu>G.frases[p.fr]){if(p.hay)ev.push({t:"pide",n:p.fr});p.fr++;}
  if((p.tanda-=dt)<=0&&A.length&&p.malos.filter(e=>e.y>40).length<G.tope){p.tanda=G.tanda;senOla(p,Math.round(G.suben+(js.length-1)*SEN_.porJugador),js);p.nOla++;ev.push({t:"suben",mas:true});}
  const fin=p.agu>=G.dura?"agota":p.agu>G.antes&&p.libre>G.suelta?p.cayo?"cae":"suelta":"";
  if(fin)senParte(p,js,Z,A,fin,ev);
}
function senParte(p,js,Z,A,fin,ev){
  p.hay=p.traba=p.ola=false;p.manos.clear();p.fase=SEN_F.corre;p.fin=fin;p.agu=0;p.va=new Set(Z.map(j=>j.id));p.llego=0;p.eli=0;p.hui.t=0;
  for(const e of p.malos)if(e.y<40||!A.some(j=>Math.hypot(j.st.x-e.x,j.st.z-e.z)<18))removeEnemy(e);p.malos=conVivos(p.malos);senDuerme(js);ev.push({t:"senal",fin});
}

/* ---- la carrera ---- */
function senCarrera(p,dt,js,ev){
  const h=p.hui,C=senCalle();h.t+=dt;p.malos=conVivos(p.malos);
  for(const e of h.malos)if(e.intro)e.hp=e.max;
  for(const j of js)if(!enMetro(j)&&senZona(j.st))p.va.add(j.id);
  for(const id of [...p.va]){const j=js.find(j=>j.id===id);if(!j)p.va.delete(id);else if(enMetro(j)){p.va.delete(id);p.llego++;ev.push({t:"adentro",j});}}
  if(!p.va.size||h.t>SEN_.tope){
    const si=p.llego>0;senLimpia(p);if(si){p.fase=SEN_F.carga;ev.push({t:"llegan"});}else{p.fase=SEN_F.sube;p.carga=SEN_.guarda;}return;
  }
  const R=js.filter(j=>p.va.has(j.id)&&senVivo(j)),G=[];
  for(const j of R){
    const s=j.st,u=introVa_m(s.x,s.z);j.intU=u;s.inT=Math.max(s.inT||0,1.5);if(u<2||senZona(s)&&s.x<-712)continue;G.push(j);
    let n=h.punto.get(j.id)||0;while(n<INT_TRAMO.length&&u>INT_TRAMO[n]-3){n++;s.hp=Math.min(hpMax(j.prog),s.hp+SEN_.cura);}h.punto.set(j.id,n);
  }
  h.tras=G.reduce((a,j)=>!a||j.intU<a.intU?j:a,null);if(!G.length)return; // nada ataca hasta que alguien sale a la ruta
  const va=Math.max(...G.map(j=>j.intU)),tras=h.tras.intU;
  senGrupos(p,h,va,tras,G.length,C);
  if(C.elisa==="ir"){const E=SEN_.elisa;if(p.eli===0&&va>E.u-E.ve){p.eli=1;ev.push({t:"alguien"});}else if(p.eli===1&&va>E.u-E.marca){p.eli=2;ev.push({t:"marca"});}else if(p.eli===2&&tras>E.u+40)p.eli=3;}
  senAgua(p,h,va,tras,C,ev);
  const L=G.filter(j=>!cierreDentro(j.st.x,j.st.z));if(!L.length)return;
  introZarpa(h,L,dt);if((h.espera-=dt)>0)return;
  // de a uno: donde sale el agua ataca El Ahogado; cerca del Templo, La Prometida y El Portón por turnos; más allá, La Jauría
  const j=L[h.turno++%L.length],T=SEN_.ataca,k=j.intU/INT_TOTAL,e=h.aho;h.espera=lerp(T.cada[0],T.cada[1],k);
  if(e){if(introEstado(e).acc==="anda")INT_ATACA[e.jk](e,j);}
  else if(j.intU<SEN_.piedra.hasta){const o=["zancuda","porton"],n=o[h.turno%2],b=senBestia(n)||senBestia(o[(h.turno+1)%2]);if(b)senPiedra(b,j,b.jx);}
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
  const seca={fase:3,destino:"cierra"},ir={fase:4,destino:"ir",dijo:"verdad"},A=SEN_.antena,arriba=()=>[A.x-2,A.y+0.05,A.z,-Math.PI/2],anden=()=>[SEN_.tren.x-1,SEN_.tren.y+0.05,SEN_.tren.z,-Math.PI/2];
  const sale=()=>{const q=SEN_.portal;return[q.x,q.y+0.05,q.z,q.giro];};
  Object.assign(CON_PRUEBA,{
    senal:[{fase:7,trato:"cambio"},()=>[-716,groundYAt(-716,30,0.5)+0.05,30,Math.PI/2],seca,ir,{}],"senal-antena":[{fase:7,trato:"cambio"},arriba,seca,ir,{vista:true}],
    // la carrera con todo a favor, y con todo en contra
    "senal-carrera":[{fase:7,trato:"cambio"},sale,seca,ir,{corre:true},"avenida"],"senal-carrera-dura":[{fase:7,trato:"quita"},sale,{fase:3,destino:"grieta"},{fase:4,destino:"parar",dijo:"no"},{corre:true},"torre"],
    "senal-voto":[{fase:7,trato:"cambio"},anden,seca,ir,{fase:3}],"senal-credencial":[{fase:7,trato:"cambio"},()=>[INT_.tablero.x+0.6,INT_.tablero.y+0.05,INT_.tablero.z+1.5,0],seca,ir,{fase:4,lleva:"remedios"}]});
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}
// cómo parte esta misión en los atajos; null en los que no la tocan. En los de la carrera arranca corriendo
function conPruebaSenal(que){const g=CON_PRUEBA[que]?.[4];if(!g)return null;const p=nuevaSenal(g);if(g.corre){p.vista=true;p.fase=SEN_F.conecta;p.carga=0.999;p.nOla=9;p.salta=true;}return p;}
const conPruebaLuz=que=>CON_PRUEBA[que]?.[5]||"";
