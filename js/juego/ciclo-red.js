/* Metrorunners · js/juego/ciclo-red.js — en la partida en red, lado del navegador: entrar y salir del refugio PM-01, caer y levantar a un compañero,
   los dardos que curan y el alijo de la sala. Las cuentas las lleva el servidor (js/core/red-ciclo.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CIC={vuelve:0,como:"",pide:false,caidos:[],mandado:"",carga:0,cerca:false}; // pide: me desmayé y el servidor todavía no contesta
// la tecla del filtro; al lado de un caído también sirven E y la cruceta arriba del mando, que son las de usar
const cicloTecla=()=>started&&!paused&&(!!keys[CONFIG.aire.teclaCartucho]||CIC.cerca&&(!!keys.KeyE||!!gpPrev[12]));
// jugando solo, muerto o tirado: con ESPACIO (o A en el mando) mantenido no se espera. vuelve: s que lleva; parte de cero al pasar de tirado a muerto
const cicloSolo=()=>(!enRed||redSolo())&&!red.duelo&&!introActiva(INT.p)&&aireTirado(ciclo.aire);
const cicloVuelve=()=>CIC.vuelve>=CAIDA_.volver;
function cicloVolver(dt){const a=ciclo.aire,k=a.muerto>0?"muerto":"tirado";if(!cicloSolo()||paused||CIC.como!==k||!keys.Space&&!gpPrev[0])CIC.vuelve=0;else CIC.vuelve=Math.min(CIC.vuelve+dt,CAIDA_.volver);CIC.como=k;}
// lo que el servidor necesita saber de mí; viaja con los comandos (redAdjuntar) solo cuando cambia
function cicloAvisa(){CIC.carga=Math.ceil((backpack.weight()+avanzadaKilos()+estanqueKilos()+pzKilos())/backpack.maxWeight()*100)/100;}
function cicloAdjuntar(m){
  const solo=redSolo(),v=[CIC.carga,ciclo.aire.ahogo>0?1:0,cicloTecla()&&(solo?puedeLevantarse():!st.inmovil)?1:0,CIC.pide?1:0,clamp(backpack.armor,0,12),cicloVuelve()?1:0],k=v.join();
  if(k!==CIC.mandado){CIC.mandado=k;m.v=v;}
}
// la escena que se dibuja sigue a donde dice la física que estoy
function redEscena(){
  const va=st.pm?"metro-pm01":"superficie";
  if(escenas.current===va)return;
  const s={...st},yaw=cam.yaw;
  escenas.go(va,{zone:"base",instant:true,...(conDentro(st)?{spawn:{x:st.x,y:st.y,z:st.z,yaw}}:{})}); // al túnel no se entra por la calle
  Object.assign(st,s);
  if(MJ.g)minijuegoCerrar();
  tpVista(st.x,st.y,st.z,yaw);
  PS.x=st.x;PS.y=st.y;PS.z=st.z;red.err.x=red.err.y=red.err.z=0;
}
function redCaidas(L){
  const a=ciclo.aire,yo=L.find(q=>q[0]===red.id);
  CIC.caidos=L;CIC.perro=!!yo&&yo[4]===-2;
  if(yo){CIC.pide=false;a.desmayo=a.caido=a.muerto=0;a[yo[1]]=Math.max(0.01,yo[2]);a.levantar=yo[4]?Math.max(0.01,yo[3]*CAIDA_.segundoAliento):0;}
  else if(!CIC.pide)a.desmayo=a.caido=a.muerto=a.levantar=0;
}
// el compañero caído que tengo al lado: aviso para levantarlo, en el mismo lugar que los demás avisos de uso
function cicloCerca(){
  let murio=null;CIC.cerca=false; // cerca: hay alguien a quien levantar
  if(!enRed||st.inmovil||!CIC.caidos.length)return null;
  for(const [id,k,t,lev,de] of CIC.caidos){
    const o=otros.get(id);
    if(!o||!!o.s.pm!==!!st.pm||Math.abs(o.pos.y-st.y)>2||caidoDist(o.s,st.x,st.z,o.pos)>CAIDA_.alcanza)continue;
    if(k==="muerto"){if(!red.duelo)murio="MURIÓ · VUELVE A PM-01 EN "+Math.ceil(t)+" s";continue;}
    CIC.cerca=true;
    return de===red.id?"LEVANTANDO · "+Math.round(lev*100)+" %":"MANTÉN E · LEVANTAR "+misAl(id);
  }
  return murio;
}
// a quién le puede llegar un dardo que cura, disparado por j
function curables(j){
  if(red.duelo)return [];
  const L=[...otros.values()].filter(o=>o.id!==j.id&&!o.s.pm).map(o=>({id:o.id,st:o.pos}));
  if(!j.local)L.push({id:red.id,st});
  return L;
}
// a quién está levantando el jugador id: dónde está tendido, para la pose (personajes-caido.js)
function reanimaA(id){
  const d=conLevanta(id);if(d)return d;
  const q=enRed&&CIC.caidos.find(q=>q[4]===id&&q[0]!==id);if(!q)return null;
  if(q[0]===red.id)return yaceEn(CUERPO,IP,st.face);
  const o=otros.get(q[0]);return o?yaceEn(o.K,o.pos,o.s.face):null;
}
// ¿alguien está levantando al jugador id? entonces se da vuelta y queda de espaldas (personajes-caido.js)
const auxilioDe=id=>enRed&&CIC.caidos.some(q=>q[0]===id&&q[4]&&q[4]!==id);
// el compañero de pie más cercano al que le puedo pasar munición
function pasaA(){
  if(!enRed||red.duelo||st.inmovil)return null;
  let a=null,m=CONFIG.pasar.alcance;
  for(const o of otros.values()){
    const d=Math.hypot(o.pos.x-st.x,o.pos.z-st.z);
    if(d<=m&&!!o.s.pm===!!st.pm&&Math.abs(o.pos.y-st.y)<2&&!CIC.caidos.some(q=>q[0]===o.id)){a=o;m=d;}
  }
  return a;
}
const pasaCuanta=id=>Math.min(backpack.quantity(id),MUNI[id].suelta*CONFIG.pasar.veces);
// con la tecla (Y) va la del arma que él tiene en la mano; desde la mochila, la que elijas. Sale de la mía al tiro; si el servidor no la acepta, vuelve
function munPasa(id){
  const o=pasaA();
  if(!o){toast("NO HAY UN COMPAÑERO AL LADO","#ffb347",true);return;}
  id=id||ARMAS[o.K.arma]?.mun;
  if(!id){toast(misEl(o.id)+" NO TIENE UN ARMA CON MUNICIÓN EN LA MANO","#ffb347",true);return;}
  const n=pasaCuanta(id);
  if(!n){toast("NO TIENES "+MUNI[id].nombre.toUpperCase(),"#ffb347",true);return;}
  backpack.soltar(id,n);misionPide("pasa",id,o.id+":"+n);
}
// true si era de esto
function pasaSuceso(e){
  if(e.t==="pasaNo"){
    if(e.j===red.id){backpack.add(e.id,e.n);toast(e.lleno?"NO LE CABE TODO · VUELVEN "+e.n:"NO SE PUDO PASAR","#ffb347",true);inventario.refrescar();cicloGuardar();}
    return true;
  }
  if(e.t!=="pasa")return false;
  const que=MUNI[e.id].nombre+" ×"+e.n;
  if(e.j===red.id){toast("LE PASASTE "+que.toUpperCase()+" "+misAl(e.q),"#83ffd7");sfx("interact");cicloGuardar();}
  else if(e.q===red.id){
    const n=backpack.add(e.id,e.n);
    if(n){recogido([MUNI[e.id].nombre+" ×"+n+" · "+misNombre(e.j)]);sfx("recoge");}
    if(n<e.n)misionPide("pasa","sobra",e.j+":"+e.id+":"+(e.n-n));
    inventario.refrescar();cicloGuardar();
  }
  return true;
}
function cicloSuceso(e){
  const mio=e.j===red.id,a=ciclo.aire;
  if(DUS_.includes(e.t)){dueloSuceso(e);return;}
  if(enfermeriaSuceso(e,mio)||tallerSuceso(e,mio)||pasaSuceso(e))return;
  if(e.t==="correa"){vecinosSuceso();return;}
  if(e.t==="vecino"){vecinosAviso(e);return;}
  if(e.t==="noche"){nocheVe(e);return;}
  if(e.t==="com"){comSuceso(e);return;}
  if(e.t==="sigue"){tableroSuceso(e);return;}
  if(e.t==="dato"){datoSuceso({...e,mio});return;} // a todos, lo haya tomado quien sea
  if(e.t==="cura"){
    const p=e.q===red.id?st:otros.get(e.q)?.pos;
    if(p)popup("+"+e.n,p.x,p.y+2,p.z,"#7fdca8");
    if(e.q===red.id)sfx("recoge");
  }else if(e.t==="cae"){
    if(!mio){if(!rubenCaido(e.j,e.k))toast(misNombre(e.j)+" CAYÓ · LEVÁNTALO","#ff8a6a",true);}
    else if(e.k==="caido")radio("CAÍDO EN COMBATE","Caíste. Resiste.","#ff5060");
  }else if(e.t==="arriba"){
    if(mio&&e.q===red.id)segundoAliento();
    else if(mio){a.cartucho.seg=Math.max(a.cartucho.seg,CAIDA_.aireCompartido);a.ahogo=0;toast("TE LEVANTÓ "+(e.q?misEl(e.q):comNombre(e.com,e.de)[0].toUpperCase()+" · "+comGente(e.com).nombre.toUpperCase()),"#83ffd7",true);}
    else if(e.q===red.id)toast(misNombre(e.j)+" ESTÁ DE PIEM","#83ffd7");
  }else if(!mio)return;
  else if(e.t==="muere"){soltarBolsa();radio("PERDIMOS TU SEÑAL","Perdimos tu señal.","#ff5060");}
  else if(e.t==="vuelve"){
    ciclo.aire=nuevoAire();st.en=enMax();
    if(red.duelo)return; // vuelve ahí mismo, no a PM-01
    ciclo.fuera=false;
    perdidaVuelve();
  }
  else if(e.t==="compresor")compresorListo(e.id);
  else if(e.t==="guarda")addXP(e.xp);
  else if(e.t==="saca"){
    const n=backpack.add(e.id,e.n);
    if(e.id==="cartucho")a.repuestos.push(...e.cart.slice(0,n).map(s=>nuevoCartucho("basico",s)));
    if(n<e.n){alijoPide("pon",e.id,e.n-n,e.cart.slice(n));toast("NO TE CABE MÁS","#ffb347",true);}
  }else if(e.t==="mejora")alijoMejorado(e.que,e.n);
  else if(e.t==="bultoDa"||e.t==="bultoNo")bultoLlega(e);
  else if(e.t==="sueloDa")sueloLlega(e.id,e.n);
  else if(e.t==="sobra"){
    const n=backpack.add(e.id,e.n);
    if(e.id==="cartucho")for(let i=0;i<n;i++)a.repuestos.push(nuevoCartucho("basico",e.seg));
    toast(e.lejos?"NO ALCANZASTE A GUARDARLO · SIGUE EN TU MOCHILA":"EL ALIJO ESTÁ LLENO · NO CUPO TODO","#ffb347",true);
  }
}
// el alijo es de la sala: se pide al servidor. Los cartuchos van de a uno, con el aire que les queda
function alijoPide(que,id,n,cart=[]){
  if(que==="pon"&&id==="cartucho")for(let i=0;i<n;i++)misionPide("alijo","pon","cartucho:1:"+Math.round(cart[i]??AIRE_.cartuchos.basico));
  else misionPide("alijo",que,id+":"+n);
}
function alijoRed(a){ciclo.alijo={...a,cart:a.cart.map(s=>nuevoCartucho("basico",s))};inventario.refrescar();}
