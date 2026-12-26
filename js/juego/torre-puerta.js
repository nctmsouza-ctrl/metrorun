/* Metrorunners · js/juego/torre-puerta.js — el final de la torre médica: la puerta que afirmaba El Ariete. Con él muerto nadie la sostiene, y la horda que oyó la pelea entra por ahí.
     cae      la cortina metálica de la esquina quedó arriba y torcida: hay que colgarse de la cadena para bajarla
     aguanta  la golpean por tandas, con aviso. Sin nadie apoyado, cada golpe la abre un poco; si cede del todo, se meten por debajo. Entre tanda y tanda se corre a buscar lo que de verdad
              la traba: la tranca del local de al lado, que va cruzada en los ganchos, y la máquina de bebidas que alguien dejó a medio empujar
     radio    con las dos cosas puestas la puerta se sostiene sola. En el suelo queda la radio de él, rota, en el canal de PM-01
   La torre recién está ganada al oírla (avzGanada, avanzadas.js). a.pta es el estado; corre igual jugando solo y en el servidor. Números en CONFIG.avanzadas.puerta.
   Lo que se ve, en torre-puerta-vista.js. Script clásico: va después de avanzadas.js. */
"use strict";
const PTA_=CONFIG.avanzadas.puerta,PTA_F={no:0,cae:1,aguanta:2,radio:3,hecha:4,vieja:5}; // vieja: partidas que ganaron la torre antes de que esto existiera
const PTA_L=pjLin(PJ_EE,PJ_FF),ptaP=(t,d,y=0.17)=>{const p=PTA_L.p(t,y,d);return{x:p[0],y,z:p[2]};}; // t: a lo largo de la puerta · d: hacia afuera (negativo, adentro)
const PTA_MEDIO=2.75; // el medio del vano
const PTA_Q={
  baja:{...ptaP(3.3,-0.75),r:1},                    // la cadena de la cortina
  afirma:{...ptaP(PTA_MEDIO,-0.5),r:1.05},         // apoyado en la cortina
  pone:{...ptaP(PTA_MEDIO,-0.8),r:1.25},            // los ganchos
  radio:{...ptaP(1.95,-1.95),r:1.4},
  tranca:{...PTA_.tranca,r:1.5}};
const PTA_GIRO=(()=>{const a=ptaP(0,0),b=ptaP(0,-1);return Math.atan2(a.x-b.x,a.z-b.z);})(); // de espaldas a la calle
const ptaNueva=(g,ganada)=>({f:!ganada?0:[1,2].includes(g)?1:[3,4].includes(g)?g:5,baja:0,cede:0,pone:0,tranca:g===3||g===4,maq:g===3||g===4?1:0,at:new Map(),gol:0,n:0,quedan:0,dado:0,ola:0,solo:0,frase:0});
const ptaVa=a=>a.pta?.f>=PTA_F.cae&&a.pta.f<=PTA_F.radio;
const ptaMaq=p=>ptaP(PTA_MEDIO,-lerp(PTA_.maquina.desde,PTA_.maquina.hasta,p.maq)); // el centro de la máquina
const ptaEmpuja=p=>{const d=lerp(PTA_.maquina.desde,PTA_.maquina.hasta,p.maq);return{...ptaP(PTA_MEDIO,-d-0.98),r:0.85};};
const ptaTranca=a=>a.pta.tranca||[...a.cargas.values()].includes("tranca")?null:a.sueltas.tranca?{...a.sueltas.tranca,r:1.5}:PTA_Q.tranca;
// lo que se puede hacer ahora, y dónde
function ptaLugar(a,que){
  const p=a.pta,F=PTA_F;
  if(p.f===F.cae)return que==="baja"?PTA_Q.baja:null;
  if(p.f===F.radio)return que==="radio"?PTA_Q.radio:null;
  if(p.f!==F.aguanta)return null;
  if(que==="afirma")return PTA_Q.afirma;
  if(que==="tranca")return ptaTranca(a);
  if(que==="pone")return p.tranca?null:PTA_Q.pone;
  if(que==="empuja")return p.maq<1?ptaEmpuja(p):null;
  return null;
}
const ptaEn=(j,q,m=0)=>avzVivo(j)&&!j.st.pm&&Math.abs(j.st.y-q.y)<1.4&&Math.hypot(j.st.x-q.x,j.st.z-q.z)<q.r+m;
// empieza: cae la horda sobre la única entrada que nadie afirma. Las otras dos quedan con su barricada
function ptaParte(a,ev){
  const C=AVZ_[a.id];if(a.pta.f)return;
  a.pta=ptaNueva(1,true);a.pta.f=PTA_F.cae;ptaTrancados(a);avanzadaSegura(a);ev.push({t:"puerta"});
}
function ptaTrancados(a){for(const c of a.accesos)if(c.q.id!=="sur"){c.vida=AVZ_[a.id].accesoVida;avzCaja(a,c);}}
// ¿hay alguien justo debajo de la cortina?
const ptaVano=js=>{const c=ptaP(PTA_MEDIO,0),x=Math.sin(PTA_GIRO),z=Math.cos(PTA_GIRO),en=(q,r)=>{const a=q.x-c.x,b=q.z-c.z;return Math.abs(a*x+b*z)<0.25+r&&Math.abs(a*z-b*x)<0.9+r;};return js.some(j=>j.st.y<3&&en(j.st,R))||enemies.some(e=>e.hp>0&&e.y<3&&en(e,e.r));};
function ptaUsar(a,j,que){ // lista de lo que pasó, o el motivo por el que no se puede
  const p=a.pta,q=ptaLugar(a,que);if(!q||!ptaEn(j,q,0.5))return[];
  const lleva=a.cargas.get(j.id);
  if(que==="radio"){p.f=PTA_F.hecha;avzDispersa(a);for(const c of a.accesos){c.vida=0;avzCaja(a,c);}avanzadaSegura(a);return[{t:"pta_radio",j},{t:"vencido"}];}
  if(que==="tranca"){if(lleva||pzLleva(j))return"manos";a.cargas.set(j.id,"tranca");delete a.sueltas.tranca;p.at.delete(j.id);return[{t:"pta_toma",j}];}
  if(que==="pone"?lleva!=="tranca":lleva||pzLleva(j))return que==="pone"?[]:"manos";
  if(que==="baja"&&ptaVano(players))return"vano";
  if(p.at.get(j.id)===que)return[];
  p.at.set(j.id,que);return[{t:"pta_"+que,j}];
}
/* ---- choques ---- la cortina son cinco cajas a lo largo del vano y la máquina, cuatro. Son las mismas para todas las salas: antes de simular una se ponen como ella las tiene */
const PTA_CAJAS={cor:null,maq:null,k:-1};
function ptaCajas(a){
  const p=a.pta,hay=p.f>=PTA_F.aguanta&&p.f<PTA_F.vieja,K=PTA_CAJAS,alto=3,ver=p.f>0&&p.f<PTA_F.vieja;
  if(!K.cor){
    if(!ver)return;
    K.cor=Array.from({length:5},(_,i)=>{const q=ptaP(2.03+i*0.36,0.12);return addBox(q.x,-60,q.z,0.34,1,0.34,"b");});
    K.maq=Array.from({length:4},()=>addBox(0,-60,0,0.42,1,0.42,"b"));
  }
  for(const b of K.cor){b.y0=hay?0:-60;b.y1=hay?alto:-59;}
  const k=ver?p.maq:-1;if(K.k===k)return;K.k=k;
  const c=ptaMaq(p),h=0.21;
  K.maq.forEach((b,i)=>{const w=i&1?0.24:-0.24,f=i&2?0.2:-0.2,u=PTA_L.u,x=c.x+u[0]*w-Math.sin(PTA_GIRO)*f,z=c.z-u[1]*w*1-Math.cos(PTA_GIRO)*f;
    if(gridOn)gridDel(b);Object.assign(b,{x0:x-h,x1:x+h,z0:z-h,z1:z+h,y0:ver?0:-60,y1:ver?1.85:-59});if(gridOn)gridAdd(b);});
}
/* ---- la horda de afuera ---- */
const ptaAfuera=a=>avzOleada(a).filter(e=>Math.hypot(e.x-PTA_Q.afirma.x,e.z-PTA_Q.afirma.z)<5&&e.y<2);
function ptaOla(a,js){
  const C=AVZ_[a.id],c=a.accesos[0],s=c.q.sale,n=Math.min(PTA_.horda+js.length-1,C.olaVivos)-avzOleada(a).length;
  for(let i=0;i<n;i++)for(let k=0;k<6;k++){
    const e=spawnZombieAt(C.olaTipos[i%C.olaTipos.length],s.x+simRR(-3,3),s.z+simRR(-3,3),{lvl:C.olaNivel});if(!e)continue;
    Object.assign(e,{ola:a.id,acceso:c,home:{x:c.q.x,z:c.q.z},leash:70});break;
  }
}
// cedió del todo: los que están pegados se meten por debajo
function ptaRevienta(a,js,ev){
  const p=a.pta,L=ptaAfuera(a).slice(0,PTA_.entran+(js.length>2?1:0));
  L.forEach((e,i)=>{const q=ptaP(PTA_MEDIO+(i-(L.length-1)/2)*0.7,-1.3);e.x=q.x;e.z=q.z;e.ola=null;e.guia=false;e.prov=e.alert=12;e.leash=60;});
  p.cede=PTA_.queda;p.quedan=0;p.gol=PTA_.cada+PTA_.respira;ptaSueltan(a,ev);ev.push({t:"pta_entran",n:L.length});
}
function ptaSueltan(a,ev,solo){for(const [id,k] of [...a.pta.at])if(!solo||k===solo)a.pta.at.delete(id);}
function ptaGolpe(a,js,ev){
  const p=a.pta,firme=[...p.at.values()].includes("afirma"),pone=[...p.at].find(([,k])=>k==="pone");
  if(firme)p.cede=Math.max(0,p.cede-PTA_.devuelve);
  else p.cede+=PTA_.cede*(p.tranca?PTA_.conTranca:1);
  p.n++;ev.push({t:"pta_golpe",firme,cede:p.cede});
  if(pone&&!firme){const j=js.find(k=>k.id===pone[0]);p.at.delete(pone[0]);p.pone=0;if(j){avanzadaSuelta(a,j);ev.push({t:"pta_cae",j});}} // el golpe se la bota de las manos
  if(p.cede>=1)ptaRevienta(a,js,ev);
}
function ptaPaso(a,dt,js,ev){
  const p=a.pta,F=PTA_F,Q=PTA_;if(!ptaVa(a))return;
  if(a.accesos[1].vida<=0)ptaTrancados(a); // partida guardada a medias
  for(const id of [...a.cargas.keys()]){const j=js.find(k=>k.id===id);if(!j)a.cargas.delete(id);else if(!avzVivo(j))avanzadaSuelta(a,j);}
  for(const [id,que] of [...p.at]){const j=js.find(k=>k.id===id),q=ptaLugar(a,que);if(!j||!q||!ptaEn(j,q,0.45)||que!=="empuja"&&Math.hypot(j.st.vx,j.st.vz)>1.6)p.at.delete(id);
    else if(que!=="empuja"){const k=Math.min(1,7*dt);j.st.x+=(q.x-j.st.x)*k;j.st.z+=(q.z-j.st.z)*k;}} // se acomoda justo en su lugar
  const vivos=js.filter(j=>avzVivo(j)&&!j.st.pm),hacen=que=>[...p.at.values()].filter(k=>k===que).length;
  if(p.f===F.cae){
    const n=hacen("baja");p.baja=clamp(p.baja+(n?dt/Q.baja*(1+0.4*(n-1)):-dt/9),0,1);
    if(p.baja>=1){p.f=F.aguanta;p.at.clear();p.gol=Q.primero;p.n=0;ptaCajas(a);ptaOla(a,js);ev.push({t:"pta_cerrada"});}
    return;
  }
  ptaCajas(a);
  if(p.f!==F.aguanta)return;
  // se fueron todos: la horda la levanta y hay que empezar otra vez
  if(vivos.some(j=>Math.hypot(j.st.x-PTA_Q.afirma.x,j.st.z-PTA_Q.afirma.z)<Q.lejos))p.solo=0;
  else if((p.solo+=dt)>Q.olvido){for(const e of avzOleada(a))removeEnemy(e);a.cargas.clear();a.sueltas={};const f=p.frase;a.pta=ptaNueva(1,true);a.pta.frase=f;ptaCajas(a);ev.push({t:"pta_abierta"});return;}
  if((a.acum+=dt)>0.25){a.acum=0;avzGuiar(a);}
  if((p.ola-=dt)<=0){p.ola=Q.olaCada;ptaOla(a,js);}
  // la tranca: hay que calzarla en los dos ganchos antes del próximo golpe, o con alguien afirmando
  if(hacen("pone")&&(p.pone+=dt/Q.pone)>=1){const id=[...p.at].find(([,k])=>k==="pone")[0];a.cargas.delete(id);p.at.delete(id);p.tranca=true;p.pone=0;ev.push({t:"pta_tranca",j:js.find(j=>j.id===id)});}
  else if(!hacen("pone"))p.pone=0;
  // la máquina: avanza mientras la empujan y no haya nadie adelante. El último tramo, con la tranca puesta
  const e=hacen("empuja");p.traba="";
  if(e){
    const c=ptaMaq(p),dx=Math.sin(PTA_GIRO),dz=Math.cos(PTA_GIRO),tope=p.tranca?1:Q.maquina.espera; // (dx, dz): hacia la puerta
    if(vivos.some(j=>{const x=j.st.x-c.x,z=j.st.z-c.z,f=x*dx+z*dz;return f>0.2&&f<1.25&&Math.abs(x*dz-z*dx)<0.8;}))p.traba="alguien";
    else if(p.maq>=tope)p.traba="tranca";
    else p.maq=Math.min(tope,p.maq+dt/Q.maquina.seg*(1+0.5*(e-1)));
    if(p.maq>=1&&p.tranca){p.at.clear();p.cede=0;p.f=F.radio;p.dado=0;for(const j of vivos)if(a.cargas.has(j.id))avanzadaSuelta(a,j);ev.push({t:"pta_queda"});avzDispersa(a);ptaCajas(a);return;}
  }
  // las tandas: 1 o 2 golpes seguidos, siempre con aviso antes del primero. Sin nadie pegado a la cortina, no hay quien golpee
  if(!p.quedan&&p.gol<=Q.aviso&&!ptaAfuera(a).length)p.gol=Q.aviso+0.5;
  const antes=p.gol;p.gol-=dt;
  if(!p.quedan&&antes>Q.aviso&&p.gol<=Q.aviso){p.quedan=Q.tandas[p.dado++%Q.tandas.length];ev.push({t:"pta_aviso",n:p.quedan});}
  if(p.gol<=0){
    if(!p.quedan)p.quedan=1;p.quedan--;p.gol=p.quedan?Q.seguido:Math.max(Q.cadaMin,Q.cada-0.4*(js.length-1));ptaGolpe(a,js,ev);
    if(p.frase<Q.frases.length&&p.n>=Q.frases[p.frase]&&p.f===F.aguanta)ev.push({t:"pta_frase",n:p.frase++});
  }
}
const ptaFoto=p=>({f:p.f,baja:Math.floor(p.baja*50)/50,cede:Math.round(p.cede*100)/100,pone:Math.floor(p.pone*50)/50,tranca:p.tranca,maq:Math.floor(p.maq*200)/200,traba:p.traba||"",at:[...p.at]});
