/* Metrorunners · js/juego/dialogos.js — conversaciones con respuestas, alianzas y guerras con los líderes (reglas). Lo que se dice y los números: js/config-dialogos.js.
   La conversación vive en j.dlg = {e: con quién, n: nodo, op: respuestas a la vista, t, hp}. El mundo no se detiene: se corta al alejarse, si te pegan o si apuntas.
   Lo que queda va con la fama (comunidades.js), en el alijo: A.com.lid = {<comunidad>: {pedido, sabe, explico, ali, cerr, debe, roto, muerto, cura}} y
     A.com.tij: la tijera, 0 en el Estadio · 1 la tiene el equipo · 2 entregada (o vendida) · A.com.robo: la sacaron sin permiso.
   La alianza, la ruptura y la guerra se votan (humW().voto): más de la mitad decide al tiro; en empate queda todo como estaba.
   Corre igual jugando solo y en el servidor (dentro de redEnMundo). Lo que se ve está en dialogos-vista.js. Script clásico: el orden de carga importa. */
"use strict";
const DLG=CONFIG.dialogo,LID_={pedido:1,sabe:1,explico:1,ali:1,cerr:1,debe:1,muerto:1,roto:2};
const comId=ci=>COMUNIDADES[ci].cfg.id,comDeId=id=>COMUNIDADES.findIndex(c=>c.cfg.id===id);

/* ---- lo que queda guardado ---- */
function dlgGuardado(r,g){
  const n=(v,a)=>Number.isInteger(v)?clamp(v,0,a):0;
  r.lid={};r.tij=n(g?.tij,2);r.robo=n(g?.robo,1);
  for(const id in FAMA.gente){const q=g?.lid?.[id],L=r.lid[id]={};for(const k in LID_)if(n(q?.[k],LID_[k]))L[k]=n(q[k],LID_[k]);if(typeof q?.cura==="string"&&Object.hasOwn(CONFIG.gente[id],q.cura))L.cura=q.cura;}
  return r;
}
const comLid=ci=>{const M=comMemoria();return(M.lid||dlgGuardado(M,M).lid)[comId(ci)]||{};};
const comAliado=ci=>!!comLid(ci).ali;
const comLider=ci=>comGente(ci)?Object.keys(CONFIG.gente[comId(ci)])[0]:null; // el primero de la lista
const comEsLider=h=>!h.heri&&h.cuerpo===comLider(h.ci);
// en el refugio de un aliado el aire es limpio (aire.js)
const comAire=(x,z)=>{for(let ci=0;ci<COMUNIDADES.length;ci++){const C=COMUNIDADES[ci].cfg;if(comGente(ci)&&comAliado(ci)&&Math.hypot(x-C.x,z-C.z)<C.r)return true;}return false;};

/* ---- condiciones y efectos ---- c: {j, ci, L, n: nivel} */
const DLG_SI={
  curo:c=>!!c.L.cura,sabe:c=>c.L.sabe,explico:c=>c.L.explico,pedido:c=>c.L.pedido,aliado:c=>c.L.ali,cerrado:c=>c.L.cerr,debe:c=>c.L.debe,dos:c=>c.L.roto>1,
  tengo:()=>comMemoria().tij===1,entregada:()=>comMemoria().tij===2,falta:()=>comMemoria().robo,amigo:c=>c.n>1,noche:()=>NOC.k>=0.5,medica:c=>(c.j.vocacion||c.j.prog?.voc)==="medica",
  pideOsvaldo:()=>comLid(comDeId("bomberos")).pedido,sabeOsvaldo:()=>comLid(comDeId("bomberos")).sabe
};
const dlgVale=(si,c)=>!si||si.split("&").every(k=>k[0]==="!"?!DLG_SI[k.slice(1)](c):!!DLG_SI[k](c));
const dlgCon=(j,ci)=>({j,ci,L:comLid(ci),n:comNivel(ci)});
const DLG_HAZ={
  charla:c=>comSuma(c.ci,"charla",FAMA.gana.charla),
  seco:c=>{const h=comMemoria()[comId(c.ci)][1];if(h.charla>=FAMA.topeDia.charla)return;h.charla=FAMA.topeDia.charla;comSuma(c.ci,"seco",-DLG.seco);}, // hoy ya no se arregla con palabras
  pedido:c=>{if(!c.L.pedido){c.L.pedido=1;comAvisa({q:"lid",k:"pedido",ci:c.ci});}},
  sabe:c=>{c.L.sabe=1;},explico:c=>{c.L.explico=1;},
  entrega:c=>{comMemoria().tij=2;comSuma(c.ci,"tijera",FAMA.gana.tijera);},
  cobra:c=>{comMemoria().tij=2;c.L.cerr=1;comAvisa({q:"da",j:c.j.id,ci:c.ci,L:DLG.tijera.paga});},
  arregla:c=>{comMemoria().tij=1;comSuma(c.ci,"arreglo",FAMA.gana.arreglo);comAvisa({q:"lid",k:"tijera",ci:c.ci});},
  compra:c=>{comMemoria().tij=1;comAvisa({q:"lid",k:"tijera",ci:c.ci});},
  perdona:c=>{delete c.L.debe;const f=comFama(c.ci);if(f<FAMA.conocidos)comSuma(c.ci,"perdon",FAMA.conocidos-f);},
  trueque:()=>{} // lo abre el navegador
};
function dlgAlianza(ci){
  const L=comLid(ci);L.ali=1;const f=comFama(ci);if(f<DLG.sella)comSuma(ci,"alianza",DLG.sella-f);
  comAvisa({q:"lid",k:"alianza",ci});
}
// se acabó: quedan de enemigos, y las otras comunidades se enteran
function comRompe(ci){
  const L=comLid(ci),era=L.ali,c=humW().c[ci];delete L.ali;L.debe=1;L.roto=Math.min(2,(L.roto||0)+1);
  const f=comFama(ci);if(f>DLG.quiebra)comSuma(ci,"rompe",DLG.quiebra-f);
  for(let k=0;k<COMUNIDADES.length;k++)if(k!==ci&&comGente(k))comSuma(k,"rumor",-DLG.seEnteran);
  if(c){comEnoja(c);c.culpa=true;}
  comAvisa({q:"lid",k:era?"ruptura":"guerra",ci});
}
// mataron a un líder: esa comunidad no vuelve a aliarse. La llama comMuere
function comCaeLider(ci){const L=comLid(ci);if(L.muerto)return;if(L.ali)comRompe(ci);L.muerto=1;comAvisa({q:"lid",k:"muerto",ci});}
const DLG_VOTA={alianza:dlgAlianza,ruptura:comRompe,guerra:comRompe};

/* ---- la conversación ---- */
// por dónde parte con esa persona; null si conversa como cualquiera
function dlgInicio(j,h){
  const G=comGente(h.ci)&&comEsLider(h)&&!comLid(h.ci).muerto&&DLG.gente[h.cuerpo];if(!G)return null;
  const c=dlgCon(j,h.ci),q=G.entra.find(([si,n])=>c.n>=n&&dlgVale(si,c));return q?q[2]:null;
}
const dlgOp=(de,n,i)=>{const G=Object.hasOwn(DLG.gente,de)&&DLG.gente[de].nodos;return G&&Object.hasOwn(G,n)&&G[n].op?.[i]||null;};
function dlgFin(j,k){const d=j.dlg;if(!d)return;j.dlg=null;comAvisa({q:"dlgfin",j:j.id,k,e:d.e.id});}
// pasa al nodo n. r: [nodo, respuesta] que lo trajo, para decir primero lo que contesta
function dlgPone(j,n,r=0){
  const d=j.dlg,h=d.e.hu,c=dlgCon(j,h.ci),N=n&&DLG.gente[h.cuerpo].nodos[n];
  const v=N&&Array.isArray(N.dice)?N.dice.findIndex(q=>dlgVale(q[0],c)):0,op=N&&N.op?N.op.map((q,i)=>dlgVale(q.si,c)?i:-1).filter(i=>i>=0).slice(0,3):[];
  Object.assign(d,{n,op,t:0});
  comAvisa({q:"dlg",j:j.id,e:d.e.id,ci:h.ci,de:h.cuerpo,n:n||"",v,r,op,x:red2(d.e.x),z:red2(d.e.z)});
  if(!op.length)j.dlg=null; // dijo lo último
}
// j elige la respuesta i del nodo n: dato = "quién:nodo:i". Lo que entrega ya salió de su mochila; si no vale, vuelve
function dlgElige(j,dato){
  const [de,n,s]=String(dato).split(":"),i=+s,o=dlgOp(de,n,i),d=j.dlg;if(!o)return;
  if(!d||d.e.hu.cuerpo!==de||d.n!==n||!d.op.includes(i)||humW().voto&&o.voto){if(o.pide)comAvisa({q:"no",j:j.id,L:o.pide});return;}
  const c=dlgCon(j,d.e.hu.ci);for(const k of o.haz||[])DLG_HAZ[k](c);
  if(o.haz?.includes("trueque")){dlgFin(j,"trueque");return;}
  if(!o.voto){dlgPone(j,o.va||null,[n,i]);return;}
  humW().voto={k:o.voto,ci:c.ci,j,o:[n,i],votos:new Map([[j.id,1]]),t:DLG.voto};
  if(players.length>1){Object.assign(d,{n:"",op:[],t:0});comAvisa({q:"dlg",j:j.id,e:d.e.id,ci:c.ci,de,n:"",v:0,r:[n,i],op:[],espera:1,x:red2(d.e.x),z:red2(d.e.z)});}
  dlgCuenta(true);
}
function dlgCuenta(avisa){
  const W=humW(),V=W.voto;if(!V)return;
  for(const id of [...V.votos.keys()])if(!players.some(j=>j.id===id))V.votos.delete(id);
  const T=[...V.votos.values()],si=T.filter(v=>v).length,no=T.length-si,m=players.length/2;
  if(!(si>m||no>=m||T.length>=players.length||V.t<=0)){if(avisa)comAvisa({q:"voto",k:V.k,ci:V.ci,j:V.j.id,si,no,n:players.length,seg:Math.ceil(V.t)});return;}
  W.voto=null;const gana=si>no,o=dlgOp(comLider(V.ci),...V.o),d=V.j.dlg,sigue=players.includes(V.j)&&d&&d.e.hu.ci===V.ci;
  if(players.length>1)comAvisa({q:"voto",k:V.k,ci:V.ci,j:V.j.id,si,no,n:players.length,fin:gana?1:-1});
  if(gana)DLG_VOTA[V.k](V.ci);
  if(sigue)dlgPone(V.j,gana?o.va:o.no,players.length>1?0:V.o);
}
// lo que pide un jugador ["com", acción, dato]. true si era de aquí (comUsar)
function dlgUsar(j,accion,dato){
  const s=j.st,W=humW();
  if(accion==="abre"){
    const e=enemies.find(o=>o.id===dato&&o.hu&&o.hp>0),n=e&&comPuede(s)&&comPaz(e.hu.ci)&&Math.hypot(e.x-s.x,e.z-s.z)<FAMA.habla+2&&Math.abs(e.y-s.y)<2.5?dlgInicio(j,e.hu):null;
    if(!n||j.dlg)return true;
    if(players.some(q=>q.dlg&&q.dlg.e===e)){comAvisa({q:"dlgfin",j:j.id,k:"ocupado",e:e.id});return true;}
    j.dlg={e,n:"",op:[],t:0,edad:0,hp:s.hp};dlgPone(j,n);return true;
  }
  if(accion==="di"){dlgElige(j,dato);return true;}
  if(accion==="vota"){if(W.voto&&(dato===0||dato===1)&&W.voto.votos.get(j.id)!==dato){W.voto.votos.set(j.id,dato);dlgCuenta(true);}return true;}
  if(accion!=="tijera")return false;
  const T=DLG.tijera,M=comMemoria(),ci=comDeId(T.de);
  if(M.tij||!comLid(comDeId("bomberos")).pedido||!comPuede(s)||Math.hypot(T.x-s.x,T.z-s.z)>3.2||Math.abs(T.y-s.y)>2)return true;
  M.tij=1;comAvisa({q:"lid",k:"tijera",ci});
  const c=W.c[ci],L=c&&c.act?comActivos(c):[],e=comCerca(L,s,NOC.k<0.5?200:T.ve);
  if(e&&(NOC.k<0.5||enemyCanSee(e,Math.hypot(e.x-s.x,e.z-s.z),s))){comDice(e,"roba");if(comAliado(ci))comRompe(ci);else{comEnoja(c);c.culpa=true;comSuma(ci,"robo",-T.robo);}humContacto(e,e.hu,j,W.t);}
  else M.robo=1;
  return true;
}
// un paso: lo que corta una conversación, el plazo del voto y los que salen a levantarte. La llama humanosNoche
function dlgPaso(W,dt){
  for(const j of players){
    const d=j.dlg,s=j.st;if(!d)continue;d.t+=dt;d.edad+=dt;
    if(!enemies.includes(d.e)||d.e.hp<=0||!comPuede(s)||j.caida||Math.hypot(d.e.x-s.x,d.e.z-s.z)>FAMA.habla+DLG.corta||d.t>DLG.calla)dlgFin(j,"lejos");
    else if(!comPaz(d.e.hu.ci)||s.hp<d.hp-1||d.e.hu.g?.est==="combate")dlgFin(j,"golpe");
    else if(d.edad>1&&s.aimT>0){comDice(d.e,"bajala",j);if(!d.e.hu.c.bajo){d.e.hu.c.bajo=1;DLG_HAZ.seco(dlgCon(j,d.e.hu.ci));}dlgFin(j,"apunta");}
    else d.hp=Math.max(d.hp,s.hp);
  }
  if(W.voto){W.voto.t-=dt;if(!players.includes(W.voto.j))W.voto.j=players[0]||W.voto.j;if(players.length)dlgCuenta(false);}
  socPaso(W,dt);
}

/* ---- la ayuda de Bomberos ---- caíste en la calle y nadie te levanta: van dos, una vez por salida (j.soc). W.soc: [{c, j, L, T}] */
function socPaso(W,dt){
  const S=DLG.socorro,ci=comDeId("bomberos");if(ci<0||!MAIPU_REAL_ON&&!comAliado(ci))return;
  for(const j of players){
    const s=j.st,c=j.caida;if(s.pm)j.soc=false;
    if(!c||c.k==="muerto"){j.socT=0;continue;}
    if(j.soc||c.de||s.pm||!comAliado(ci)||comIra(ci)||redMundo?.duelo)continue;
    if((j.socT=(j.socT||0)+dt)<S.espera)continue;
    j.socT=S.espera-2; // si no hay por dónde, prueba de nuevo en 2 s
    if(players.some(q=>q!==j&&comPuede(q.st)&&Math.hypot(q.st.x-s.x,q.st.z-s.z)<12)||socSale(W,ci,j))continue;
  }
  if(!W.soc?.length)return;
  W.soc=W.soc.filter(q=>{
    q.c.sl=q.c.sl.filter(s=>enemies.includes(s.e)&&s.e.hp>0);humGrupos(q.c,W.t);
    if(!players.includes(q.j)||q.j.st.pm)q.vete=true;
    if(!q.j.caida){q.T+=dt;if(q.T>S.queda)q.vete=true;}
    if(q.vete)q.c.sl=q.c.sl.filter(({e})=>{if(e.hu.g.est==="combate"||distJugadores(e.x,e.z)<70&&!calOculto(e.x,e.y,e.z))return true;removeEnemy(e);return false;});
    return q.c.sl.length>0;
  });
}
function socSale(W,ci,j){
  const S=DLG.socorro,s=j.st;if(Math.abs(s.y-groundYAt(s.x,s.z))>1||s.y>1.6||s.y<-1.5)return false; // en altura o bajo tierra no llegan
  const g={tipo:"guardia",est:"calma",obj:null,ult:null,ultT:-99,vozT:0,n:2,ruta:null},c={ci,act:true,gr:[g],sl:[]},q={c,j,T:0,vete:false};
  let tr=0;
  for(let k=0;k<60&&tr<5&&!c.sl.length;k++){
    const a=simRR(0,6.283),r=simRR(...S.sale),x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r,y=groundYAt(x,z);
    if(Math.abs(y-s.y)>1||inSafe(x,z)||MAIPU_MAP.interiorAt(x,y+0.5,z)||r<30&&!calOculto(x,y,z)||eOverlap({r:0.5,h:1.8,y},x,z))continue;
    for(let i=0;i<S.cuerpos.length;i++){
      const px=x+(i?1.1:0),e=spawnZombieAt("humano",px,z,{lvl:S.lvl,bossName:humCodigo(ci,S.armas[i],S.cuerpos[i],g)});if(!e)continue;
      const sl={g:0,i,puesto:null,e,t:Infinity};Object.assign(e.hu,{c,s:sl,g,rol:"fuego",soc:q,sale:[px,z]});e.pisa=0.35;
      if(!c.sl.length){tr++;const R=pesTraza(e,s.x,s.z);if(!R||!R.llega){removeEnemy(e);break;}}
      c.sl.push(sl);
    }
  }
  if(!c.sl.length)return false;
  g.vivos=c.sl.map(q=>q.e);j.soc=true;(W.soc||(W.soc=[])).push(q);comDice(c.sl[0].e,"socorro",j);return true;
}
// camina hacia (x,z) por la calle: la grilla de humanos.js solo llega a 200 m de su refugio. true si ya llegó
function socIr(e,h,x,z,vel,T){
  const R=h.rs||(h.rs={T:-9,L:null,x,z});
  if(!R.L||T>R.T||Math.hypot(R.x-x,R.z-z)>1){Object.assign(R,{T:T+2,x,z});R.L=pesRecta(e,e.x,e.z,x,z)?[[x,z]]:pesTraza(e,x,z)?.L||[[x,z]];}
  while(R.L.length&&Math.hypot(R.L[0][0]-e.x,R.L[0][1]-e.z)<0.35)R.L.shift();
  if(!R.L.length){R.L=null;return true;}
  const dx=R.L[0][0]-e.x,dz=R.L[0][1]-e.z,d=Math.hypot(dx,dz)||1,v=R.L.length>1?vel:Math.min(vel,d*3);h.vx=dx/d*v;h.vz=dz/d*v;return false;
}
// lo que hace uno de ellos fuera de combate. La llama comActua; devuelve si va caminando
function socActua(e,h,dt,T){
  const q=h.soc,j=q.j,s=j.st;
  if(q.vete)return!socIr(e,h,...h.sale,HU.vel.cauto,T);
  if(j.caida&&j.caida.k!=="muerto"){
    const [x,z]=comLado(e,h,j,h.s.i?0.6:-0.6,T);
    if(caidoDist(s,e.x,e.z)>1.1)return!socIr(e,h,x,z,HU.vel.corre,T);
    if(!(j.caida.com>0)||j.caida.comE===e){j.caida.com=0.3;j.caida.comE=e;h.agacha=true;}
    humMirarA(e,s.x,s.z,dt);return false;
  }
  if(Math.hypot(s.x-e.x,s.z-e.z)>5)return!socIr(e,h,s.x,s.z,HU.vel.cauto,T);
  humMirarA(e,e.x+(e.x-s.x),e.z+(e.z-s.z),dt);return false; // de espaldas a ti, cubriendo
}

/* ---- para probarlo: ?mision=osvaldo… ---- al lado de cada uno, de día y con la confianza que hace falta */
const _dlgEn=(ci,k=0)=>()=>{const p=COMUNIDADES[ci]?.puestos[k];if(!p)return[0,0.2,0,0];for(const g of [0,0.5,-0.5,1,-1,1.5,-1.5,2,-2]){const x=p.x-Math.cos(p.f+g)*2.2,z=p.z-Math.sin(p.f+g)*2.2,y=groundYAt(x,z);if(comLibre(x,z,y))return[x,y+0.05,z,humAfuera(p.f+g)];}return[p.x,0.2,p.z,0];};
const _dlgCon=(f,lid,mas)=>A=>{const M=A.com=comGuardado(A.com);for(const id in FAMA.gente)M[id][0]=f;Object.assign(M.lid.bomberos,lid);Object.assign(M,mas);A.stock.bencina=(A.stock.bencina||0)+2;};
const DLG_PRUEBA={ // qué: [dónde, cómo deja el alijo]
  "osvaldo":[_dlgEn(0),_dlgCon(40,{cura:"soledad"})],
  "osvaldo-tijera":[_dlgEn(0),_dlgCon(45,{cura:"soledad",pedido:1},{tij:1})],
  "osvaldo-ximena":[_dlgEn(2),_dlgCon(40,{pedido:1,sabe:1})],
  "osvaldo-aliado":[_dlgEn(0),_dlgCon(80,{pedido:1,ali:1},{tij:2})],
  "osvaldo-deuda":[_dlgEn(0),_dlgCon(0,{debe:1,roto:1})],...PZ_PRUEBA};
for(const q in DLG_PRUEBA)CON_PRUEBA[q]=[null,DLG_PRUEBA[q][0]];
CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
const conPruebaHora=que=>DLG_PRUEBA[que]?12:null;
