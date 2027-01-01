/* Metrorunners · js/juego/ciclo-aire.js — la salida a la superficie: barra de aire, radio, baliza, desmayo y mochila perdida (Fase C.2 y C.4).
   Las cuentas están en aire.js; aquí se juntan con la mochila, el HUD, el sonido y la partida guardada.
   En red el aire corre aquí igual, pero caer, levantarse y reaparecer lo manda el servidor (red-ciclo.js, ciclo-red.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ciclo={
  on:false,fuera:null,         // fuera: true en la superficie, false en PM-01, null recién empezada la partida
  aire:nuevoAire(),bolsa:null,
  inf:null,                    // mi infección [avance, freno], como la manda el servidor (infeccion-vista.js)
  comp:new Set(),              // compresores gastados en esta salida
  alijo:{stock:{},cart:[],sacado:0,nivel:0},  // ver las reglas en red-ciclo.js
  salida:null,                 // {xp, peso, ref, t, k, p, stock}: con qué se salió, para el bono, los avisos y el cierre (salida.js) · gente: cómo estaba cada vecino
  aviso:0,nivel:0,calla:0,tGuardar:10
};
const nuevaSalida=()=>({xp:xpTotal(),peso:backpack.weight(),ref:aireTotal(ciclo.aire),t:0,k:prog.kills,p:(ciclo.alijo.pend||[]).length,stock:backpack.exportState().stock,gente:VECV.v&&gentePasa(VECV.v)});
// la llama startGame antes de que la mochila se cargue; el alijo y la bolsa perdida se conservan aunque se parta de nuevo
function cicloEmpezar(continuar){
  const d=GS.load()?.ciclo||{};
  if(d.alijo?.stock)d.alijo.stock=Object.fromEntries(cosasDeHoy(Object.entries(d.alijo.stock)));
  if(d.bolsa){d.bolsa.stock=cosasDeHoy(d.bolsa.stock);for(const [r,id] of Object.entries(d.bolsa.puesto||{}))d.bolsa.puesto[r]=cosaDeHoy(id);}
  const q=PJ.en,yo=q||(continuar?d:{}),sigue=continuar&&(!q||q.mia&&d.pj===q.id); // yo: lo que lleva el personaje · sigue: dejó esta misma partida, no viene de otra
  Object.assign(ciclo,{on:true,fuera:null,bolsa:!redAjena()&&d.bolsa||null,alijo:enRed?{stock:{},cart:[],sacado:0,nivel:0}:tallerGuardado(d.alijo||ciclo.alijo,d.alijo||ciclo.alijo),inf:yo.inf||null,aire:nuevoAire(),comp:new Set(),salida:null,aviso:0,nivel:0});
  tramoNuevo();VECV.v=enRed?null:vecGuardado(d.vec);
  delete ARMI.t;Object.assign(ARMI,armGuardado(yo.arm));
  if(yo.aire)ciclo.aire=Object.assign(nuevoAire(),sigue?yo.aire:{repuestos:yo.aire.repuestos}); // de otra partida llega con el filtro lleno
  if(sigue&&d.aire){ciclo.salida=d.salida||null;if(!enRed)ciclo.comp=new Set(d.comp);}
  st.peso=0;st.regen=1;st.inmovil=false;
  ponerBolsa();
}
function cicloGuardar(){
  if(!ciclo.on||cazPrueba()||rescPrueba())return;
  saveSession();
  if(redAjena())return;
  const {aire,bolsa,alijo,salida,inf}=ciclo;
  GS.save({...(GS.load()||{}),ciclo:{vec:vecParaGuardar(),aire,bolsa,alijo,salida,inf,arm:ARMI,comp:[...ciclo.comp],pj:PJ.en?.id}});
  ciclo.tGuardar=10;
}
// al cerrar o recargar la página se guarda todo en el momento: si no, se perdía lo hecho desde el último guardado (hasta 10 s)
addEventListener("pagehide",()=>{if(!started||!ciclo.on)return;cicloGuardar();alijoRecuerda();if(enRed){avanzadasGuardar();estanqueGuardar();}conductorGuardar();});
// deja en la mochila exactamente esas cantidades: stock es [[id, cantidad]...]
// (equippedWeapon: con X se cambia de arma sin avisarle a la mochila; así no salta otra a la mano)
function mochilaPoner(stock,piezas,ranuras){const d=backpack.exportState();backpack.importState({...d,piezas:piezas||d.piezas,ranuras:ranuras||d.ranuras,equippedWeapon:armaInfo().lanza?AR.antes:AR.id,stock:stock.filter(([,q])=>q>0)});}
function mochilaCantidad(id,n){mochilaPoner([...backpack.exportState().stock.filter(([k])=>k!==id),[id,n]]);}

/* ---- radio (la ventanita está en radio.js) ---- */
const RADIO_NIVEL=[null,["ESTÁS EN EL LÍMITE · VUELVE","Estás en el límite. Vuelve ya.","#ffb347"],
["YA NO ALCANZAS A VOLVER SIN REPUESTO","Ya no alcanzas a volver sin un repuesto.","#ff5060"]];
function radioAire(dt,total,costo,dist){
  const frac=total/ciclo.salida.ref,aviso=AIRE_.avisos.filter(f=>frac<=f).length,nivel=aireNivel(total,costo);
  let dijo=true;ciclo.calla-=dt;
  // en el Templo, durante «Señal», no lo manda a volver: arriba hay un cartucho
  if(nivel>ciclo.nivel&&ciclo.calla<=0&&!(nivel===1&&senCalla(st))){radio(...RADIO_NIVEL[nivel]);ciclo.calla=12;}
  else if(aviso>ciclo.aviso){
    const p=Math.round(AIRE_.avisos[aviso-1]*100);
    if(p===25)rubenComenta(rubenElige(RUBEN_DICE.aire));
    else radio("AIRE AL "+p+" %","Te queda "+p+" por ciento de aire.",p>25?"#7ae8ff":"#ffb347");
  }else dijo=false;
  rubenReta(dt,frac<=0.25||nivel>0,dist,dijo);
  ciclo.aviso=aviso;
  if(ciclo.calla<=0||nivel<ciclo.nivel)ciclo.nivel=nivel; // en silencio no se da por avisado
}

/* ---- salir y volver ---- */
// en PM-01 no hay nada que saquear: quien sale pelado (después de morir, sobre todo) recibe lo justo en la compuerta. Cuenta el alijo, así que guardar para que den más no sirve
function dotacion(){
  if(red.duelo)return[];
  const hay=id=>backpack.quantity(id)+(ciclo.alijo.stock[id]||0),da={},R=backpack.exportState().ranuras;
  for(const r of RANURAS){const m=ARMAS[R[r]]?.mun;if(m)da[m]=MUNI[m].suelta*CONFIG.base.dotacion-hay(m);}
  if(!Object.keys(ARMAS).some(id=>ARMAS[id].mun&&hay(id))){da.pistol=1;da.b9=MUNI.b9.suelta*CONFIG.base.dotacion-hay("b9");} // ni encima ni guardada: nadie sale sin un arma de fuego
  if(!hay("medkit")&&!hay("venda"))da.venda=1;
  for(const id in da)if(da[id]<=0)delete da[id];
  const L=darBotin(backpack,da);
  if(L.length){recogido(L);sfx("recoge");const t="No salgas pelado. En la compuerta te dejé lo justo, lo demás búscalo arriba.";radio(t,t,"#ffcf8a","RUBÉN");}
  return L;
}
function cicloSalir(){
  const a=ciclo.aire;
  a.aliento=false;a.medio=0;ciclo.comp.clear();
  dotacion(); // antes de anotar con qué se sale
  ciclo.salida=nuevaSalida();ciclo.aviso=ciclo.nivel=0;RUBAT.aire=null; // salida nueva: Rubén puede volver a retar
  cicloGuardar();
}
function cicloLlegar(){
  if(INT.corrio&&INT.lleg<0)return; // la primera vez, en la intro: lo reciben otros
  salidaCierra(ciclo.salida); // el bono, la racha y lo que se ve al volver
  cicloGuardar();
}
const kilos=k=>k.toFixed(1).replace(".",",")+" KG";

/* ---- caer, levantarse y morir ---- */
// vida 0: la llama respawn() (estado.js). true = queda caído en vez de reaparecer al tiro
function caerEnCombate(){
  const a=ciclo.aire;
  if(!ciclo.on||!ciclo.fuera||aireTirado(a)&&!a.desmayo)return false;
  a.caido=Math.min(a.desmayo||Infinity,CAIDA_.caidoCombate);
  a.desmayo=a.ahogo=a.cambio=a.levantar=0;
  radio("CAÍDO EN COMBATE","Caíste. Resiste.","#ff5060");
  return true;
}
const puedeLevantarse=()=>(enRed?redSolo():players.length===1)&&!ciclo.aire.aliento&&(ciclo.aire.repuestos.some(c=>c.seg>0)||backpack.quantity("medkit")>0);
function segundoAliento(){
  const a=ciclo.aire,sinAire=a.cartucho.seg<=0,botiquin=backpack.quantity("medkit");
  a.repuestos.sort((x,y)=>y.seg-x.seg);
  if(sinAire&&a.repuestos[0]?.seg>0)a.cartucho=a.repuestos.shift();
  else if(botiquin){mochilaCantidad("medkit",botiquin-1);if(sinAire)a.cartucho.seg=CAIDA_.aireCompartido;}
  else{const i=a.repuestos.findLastIndex(c=>c.seg>0);if(i>=0)a.repuestos.splice(i,1);} // el que menos tiene, sin contar los vacíos
  mochilaCantidad("cartucho",a.repuestos.length);
  st.hp=hpMax()*CAIDA_.vidaAlRevivir;st.invuln=2;
  radio("SEGUNDO ALIENTO · VUELVE A LA BASE","Estás de pie. Vuelve a la base.","#83ffd7");
}
function soltarBolsa(){
  // solo se conserva lo del bolsillo seguro. El tubo, la pistola y las armas de la vocación que lleve encima tampoco se sueltan, pero vuelven sin munición de reserva. Las que dejó en el alijo siguen allá
  const d=backpack.exportState(),puesto=[],suelto=[],mias=[...armasMias(),"tubo","pistol"].filter(id=>backpack.quantity(id)),R={...d.ranuras};
  const B=backpack.bolsillo(),guarda=new Map(B.cosas),cart=ciclo.aire.repuestos.splice(0,guarda.get("cartucho")||0);
  for(const [id,q] of d.stock){
    const p=Math.min(q,(mias.includes(id)?1:0)+(guarda.get(id)||0));
    if(p)puesto.push([id,p]);
    if(q>p)suelto.push([id,q-p]);
  }
  // las balas que tenían puestas las armas perdidas van a la bolsa; carga y puesto: para dejarlas igual al recogerla
  const queda=new Set(puesto.map(q=>q[0])),carga=d.cargadas.filter(([id,n])=>n>0&&!queda.has(id)&&suelto.some(q=>q[0]===id)),lleva={};
  for(const [id,n] of carga){const m=ARMAS[id].mun,q=suelto.find(q=>q[0]===m);if(q)q[1]+=n;else suelto.push([m,n]);}
  for(const r in R)if(R[r]&&!queda.has(R[r])){lleva[r]=R[r];R[r]=null;}
  if(d.equippedArmor)lleva.chaleco=d.equippedArmor;
  for(const id of mias)if(!R[ARMAS[id].ranura])R[ARMAS[id].ranura]=id; // en la ranura que quedó vacía, la suya
  ciclo.bolsa=suelto.length?{x:st.x,y:st.y,z:st.z,stock:suelto,cart:ciclo.aire.repuestos,carga,puesto:lleva,racha:prog.sal.r}:null; // una sola: la anterior se pierde
  rachaPierde();
  ciclo.aire.repuestos=cart;
  mochilaPoner(puesto,B.piezas,R);
  ponerBolsa();
}
function recogerBolsa(){
  const b=ciclo.bolsa;
  if(!b)return;
  const P=Object.entries(b.puesto||{}),mias=["tubo","pistol",...armasMias()],iba=id=>P.some(q=>q[1]===id)?0:1; // lo que iba puesto entra primero y vuelve a su ranura
  let queda=b.stock.filter(([id])=>backpack.items[id]).sort((p,q)=>iba(p[0])-iba(q[0])); // sin los objetos que ya no existen en esta versión
  const mete=()=>{
    const L=queda;queda=[];
    for(const [id,q] of L){
      const n=backpack.add(id,q);
      if(id==="cartucho")ciclo.aire.repuestos.push(...b.cart.splice(0,n));
      if(n<q)queda.push([id,q-n]);
      const r=n&&P.find(q=>q[1]===id)?.[0],hay=r&&(r==="chaleco"?backpack.chaleco:backpack.ranura(r));
      if(r&&(!hay||r!=="chaleco"&&mias.includes(hay)))backpack.ponerEnRanura(id,r); // si ya se puso otra, no se la quita
    }
  };
  mete();
  b.carga=(b.carga||[]).filter(([id,n])=>{if(!backpack.quantity(id))return true;backpack.cargar(id,n);return false;});
  if(queda.length)mete(); // al cargar las armas se hizo lugar para más balas
  const vio=perdidaCosas({stock:b.stock.map(([id,q])=>[id,q-(queda.find(p=>p[0]===id)?.[1]||0)]).filter(p=>p[1]>0)});
  if(b.racha)rachaVuelve(b);
  if(queda.length)b.stock=queda;else ciclo.bolsa=null;
  if(queda.length)toast("NO TE CABE TODO · EL RESTO SIGUE EN LA BOLSA","#ffb347",true);
  else{const m=BOLSA.userData.m;salToma("Recuperaste tu mochila",vio,prog.sal.r?"Tu racha de "+prog.sal.r+" sigue":"",0,true);sfx("mochila");if(m&&BOLSA.visible){m.updateWorldMatrix(true,false);sueloCopia(m,CUERPO,tocaCosa(CUERPO,m.matrixWorld.elements[12],m.matrixWorld.elements[13]+0.25,m.matrixWorld.elements[14]));}}
  ponerBolsa();
  cicloGuardar();
}
function reaparecer(){
  ciclo.aire=nuevoAire();
  ciclo.fuera=false; // así no cuenta como un regreso con botín
  st.hp=hpMax();st.en=enMax();
  if(AVZ.prueba){ciclo.fuera=true;(AVZ.prueba==="sudario"?sudarioProbar:JEFX[AVZ.prueba]?JEFX[AVZ.prueba].probar:arieteProbar)();return;} // probando al jefe: de vuelta frente a él
  escenas.go("metro-pm01",{zone:"base",instant:true});
  perdidaVuelve();
}

/* ---- lo que se ve en el mundo: baliza de PM-01 y bolsa perdida ---- */
function columnaLuz(color,radio,alto,op){
  const g=new THREE.CylinderGeometry(radio*0.6,radio,alto,14,6,true),p=g.attributes.position,c=new Float32Array(p.count*3),col=new THREE.Color(color);
  g.translate(0,alto/2,0);
  for(let i=0;i<p.count;i++){const k=Math.pow(1-p.getY(i)/alto,1.4);c[i*3]=col.r*k;c[i*3+1]=col.g*k;c[i*3+2]=col.b*k;}
  g.setAttribute("color",new THREE.BufferAttribute(c,3));
  return new THREE.Mesh(g,hazBlando(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:op*1.5,blending:THREE.AdditiveBlending,
    side:THREE.DoubleSide,depthWrite:false,fog:false}),2.4));
}
// el foco de PM-01: un reflector que barre el cielo despacio, para saber desde todo Maipú hacia dónde está la base. Haz de bordes blandos, siempre de cara a la cámara
const BALIZA_XZ=new THREE.Vector3(...CONFIG.volver.llegada.reflector.sitio),BALIZA=(()=>{
  const C=CONFIG.mundo.foco,W=64,H=128,c=mkCanvas(W,H),x=c.getContext("2d"),d=x.createImageData(W,H);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=1-(j+0.5)/H,u=((i+0.5)/W*2-1)/(0.08+0.92*v),k=Math.exp(-4.5*u*u)*Math.pow(1-v,1.3)*(1-0.55*v)*Math.max(0,1-Math.abs((i+0.5)/W*2-1)**8)*ss(0,C.nace,v),n=(j*W+i)*4;
    d.data[n]=d.data[n+1]=d.data[n+2]=255*k;d.data[n+3]=255;}
  x.putImageData(d,0,0);
  const g=new THREE.PlaneGeometry(C.ancho,C.alto);g.translate(0,C.alto/2,0);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),color:C.color,transparent:true,opacity:C.noche,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,fog:false}));
  m.rotation.order="YXZ";m.frustumCulled=false;return m;})();
scene.add(BALIZA);
// más allá del alcance de la cámara se dibuja más cerca y más chico, en la misma dirección: se ve igual desde todo Maipú
function updBaliza(){
  const C=CONFIG.mundo.foco,c=camera.position,dx=BALIZA_XZ.x-c.x,dz=BALIZA_XZ.z-c.z,d=Math.hypot(dx,dz),k=Math.min(1,CONFIG.mundo.distanciaMaxCamara*0.8/Math.max(d,1)),w=Math.max(1,d/C.engorda)*k;
  BALIZA.position.set(c.x+dx*k,c.y+(BALIZA_XZ.y-c.y)*k,c.z+dz*k);
  BALIZA.scale.set(w,k,w);
  BALIZA.rotation.set(0,Math.atan2(-dx,-dz),C.barre*Math.sin(performance.now()/1000*C.vel));
  BALIZA.material.opacity=lerp(C.noche,C.dia,CICLO.estado.dia)*(ciclo.on&&ciclo.bolsa?CONFIG.volver.perdida.foco:1); // con la mochila perdida, manda su luz roja
}
const BOLSA=new THREE.Group(),bolsaUso={x:0,y:0,z:0,r:2.4,txt:"RECOGER TU MOCHILA",propia:true,fn:recogerBolsa};
{
  const luz=glow(0xff2a1a,1.7,1.7,0.55);luz.position.set(0,0.5,-0.2);
  if(hasModel("prop_bolso")){const [forma,tela]=muebleGLB("prop_bolso"),m=new THREE.Mesh(forma,tela.clone());m.material.color.setHex(0x9c9080); // gastada y con tierra: recién horneada parece de juguete
    m.geometry.computeBoundingBox();const caja=m.geometry.boundingBox;m.castShadow=m.receiveShadow=true;m.rotation.y=1.1;m.position.y=-caja.min.y;BOLSA.userData.m=m;BOLSA.add(m);}
  const rayo=BOLSA.userData.rayo=columnaLuz(0xff5a48,0.12,CAIDA_.bolsaLuz,0.6);const piso=new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.6),new THREE.MeshBasicMaterial({map:glowTex,color:0xff3a22,transparent:true,opacity:0.6,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4}));
  piso.material.color.multiplyScalar(2);piso.rotation.x=-Math.PI/2;piso.position.y=0.03;BOLSA.add(luz,rayo,piso); // clara al medio: un rojo puro se pierde contra el cielo naranja
  BOLSA.visible=false;scene.add(BOLSA);
}
function ponerBolsa(){
  const b=ciclo.on&&ciclo.bolsa,i=USE.indexOf(bolsaUso);
  if(b){BOLSA.position.set(b.x,b.y,b.z);Object.assign(bolsaUso,{x:b.x,y:b.y,z:b.z,txt:"RECOGER TU MOCHILA"+(b.racha>1?" · RACHA DE "+b.racha:"")});if(i<0)USE.push(bolsaUso);}
  else if(i>=0)USE.splice(i,1);
}

/* ---- HUD ---- */
const aireEl=document.createElement("div"),caidoEl=document.createElement("div"),ahogoEl=document.createElement("div");
aireEl.id="aire";aireEl.hidden=true;
aireEl.innerHTML='<div class="via"><i></i>'+"<b></b>".repeat(5)+'<s></s><u></u></div><svg viewBox="0 0 60 60"><path d="M14 14L41 41H52"/><path d="M14 14L41 41H56"/></svg><div class="dato"><b>AIRE</b><em></em><span></span></div><small></small>';
caidoEl.id="caido";caidoEl.hidden=true;caidoEl.innerHTML="<h2></h2><b></b><p></p><small class=\"ya\"></small>";
ahogoEl.id="ahogo";
canvas.after(ahogoEl); // debajo del HUD: solo se nubla el mundo
stage.append(aireEl,caidoEl);
const aireEst=[...aireEl.querySelectorAll(".via b")];aireEst.forEach((b,i)=>b.style.left=(i+1)*20+"%");
const [aireTx,aireBar,aireMarca,aireNota,aireTren,aireCar]=["span","i","u","small","s","em"].map(q=>aireEl.querySelector(q));
const [caidoTit,caidoSeg,caidoTx,caidoYa]=["h2","b","p",".ya"].map(q=>caidoEl.querySelector(q));
function hudAire(total,costo,enBase){
  const a=ciclo.aire,ref=Math.max(ciclo.salida.ref,total),n=a.repuestos.filter(c=>c.seg>0).length,tirado=aireTirado(a),t=Math.ceil(total);
  aireEl.hidden=tirado;
  const nivel=enBase?0:aireNivel(total,costo); // el reloj y la barra cuentan lo mismo: todo el aire que llevas
  if(aireEl._nivel!==nivel){aireEl._nivel=nivel;aireEl.dataset.nivel=nivel;}
  wT(aireTx,enBase?"LIMPIO":Math.floor(t/60)+":"+String(t%60).padStart(2,"0"));wT(aireCar,n&&!enBase?"+"+n+(n>1?" CARTUCHOS":" CARTUCHO"):"");
  const va=enBase?1:total/ref,vu=costo/ref;
  wS(aireBar,"width",pct(va*100));wS(aireTren,"left",pct(va*100));wS(aireTren,"display",enBase?"none":"block");
  aireEst.forEach((b,i)=>{const f=(i+1)/5,q=!enBase&&(Math.abs(f-va)<0.075||Math.abs(f-vu)<0.08)?"no":f<=va?"hay":"";if(b._q!==q){b._q=q;b.className=q;}}); // la que queda bajo el tren o la marca no se dibuja
  wS(aireMarca,"left",pct(vu*100));
  wS(aireMarca,"display",enBase?"none":"block");
  wT(aireNota,a.cambio>0?"CAMBIANDO CARTUCHO · "+Math.ceil(a.cambio/AIRE_.tiempoCambio*100)+" %":
    a.ahogo>0?"¡SIN AIRE! "+Math.ceil(a.ahogo)+" s":"");
  wS(ahogoEl,"opacity",tirado?1:a.ahogo>0?(1-0.6*a.ahogo/AIRE_.ahogo.duracion).toFixed(2):0);
  wS(ahogoEl,"display",tirado||a.ahogo>0?"block":"none"); // oculto no cuesta nada
  caidoEl.hidden=!tirado;
  perdidaCae(a.muerto>0);if(!tirado)return;
  const ya=cicloSolo();caidoYa.hidden=!ya;if(ya){wT(caidoYa,"Mantén "+(gpId!=null?"A":teclaVe("Space"))+(a.muerto>0?" para volver ya":" para rendirte y volver a PM-01"));caidoYa.style.setProperty("--va",pct(CIC.vuelve/CAIDA_.volver*100));}
  wT(caidoTit,a.muerto>0?"MORISTE":a.desmayo>0?"DESMAYADO SIN AIRE":"CAÍDO EN COMBATE");
  wT(caidoSeg,Math.ceil(a.muerto||a.desmayo||a.caido));
  wT(caidoTx,a.muerto>0?red.duelo?"Ya viene la próxima ronda.":(ciclo.bolsa?"Con lo del bolsillo seguro, vuelves":"Vuelves")+" a PM-01 en":
    enRed&&CIC.perro||players[0].can?.que===3&&players[0].can.a===players[0]?"El perro te está levantando…":
    a.levantar>0&&!enRed?"Levantándote… "+Math.ceil(CAIDA_.segundoAliento-a.levantar)+" s":
    enRed&&red.jugadores.length>1?(a.levantar>0?"Te están levantando…":"Un compañero te levanta si se acerca y mantiene E. Puedes arrastrarte."):
    puedeLevantarse()?"Mantén "+teclaVe(CONFIG.aire.teclaCartucho)+" para levantarte: gasta un cartucho o un botiquín, una vez por salida.":"Nadie puede levantarte.");
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updCiclo(dt){
  if(escenas.current==="superficie"){
    updBaliza();updCompresores();
    const d=Math.hypot(BOLSA.position.x-st.x,BOLSA.position.z-st.z);BOLSA.visible=ciclo.on&&!!ciclo.bolsa&&d<CAIDA_.bolsaVisible;if(BOLSA.visible){const q=BOLSA.userData.rayo;q.scale.x=q.scale.z=1+d/14;q.material.color.setScalar(lerp(0.5,3.4,clamp(d/25,0,1)));} // de lejos, igual de gruesa y encendida; de cerca, deja ver la mochila
  }
  if(!started||red.caida||paused&&(enRed?red.pausa:!inventario.sigue)||!ciclo.on)return; // con compañeros la partida no se detiene
  updInfeccion(dt);
  const enBase=escenas.current!=="superficie";
  if(ciclo.fuera===null){ciclo.fuera=!enBase;if(!ciclo.salida)ciclo.salida=nuevaSalida();}
  else if(ciclo.fuera===enBase){ciclo.fuera=!enBase;if(enBase)cicloLlegar();else cicloSalir();}
  const R=ciclo.aire.repuestos,q=backpack.quantity("cartucho");
  while(R.length<q)R.push(nuevoCartucho()); // recién encontrado: viene lleno
  while(R.length>q)R.pop();
  if(enRed)cicloAvisa();else st.peso=(backpack.weight()+avanzadaKilos()+pzKilos())/backpack.maxWeight();
  cicloVolver(dt);
  const e=aireEntorno(st.x,st.y,st.z,enBase);
  if(!enRed||!aireTirado(ciclo.aire))for(const k of airePaso(ciclo.aire,st,e,!enRed&&PUERTA.entra?0:dt,{mantiene:!!keys[CONFIG.aire.teclaCartucho]&&!cicloCerca()&&!introActiva(INT.p),puedeLevantarse:puedeLevantarse(),vuelve:cicloVuelve()})){
    if(k==="ahogo")radio("SIN AIRE","¡Te quedaste sin aire!","#ff5060");
    else if(k==="tos"){emitNoise(st.x,st.z,AIRE_.ahogo.radioTos,"tos");_noiseBurst(0.16,620,"bandpass",1.1,0.09,260);st.shake=Math.max(st.shake,0.08);}
    else if(k==="desmayo"){if(enRed)CIC.pide=true;radio("DESMAYADO SIN AIRE","Desmayado sin aire. Te queda un minuto.","#ff5060");cicloGuardar();}
    else if(k==="cambio"){mochilaCantidad("cartucho",ciclo.aire.repuestos.length);sfx("filtro");toast("CARTUCHO CAMBIADO","#83ffd7");cicloGuardar();}
    else if(k==="aliento"){segundoAliento();cicloGuardar();}
    else if(k==="muerte"){soltarBolsa();radio("PERDIMOS TU SEÑAL","Perdimos tu señal.","#ff5060");cicloGuardar();}
    else if(k==="reaparece"){reaparecer();cicloGuardar();}
  }
  const a=ciclo.aire,tirado=aireTirado(a);
  if(!enRed){st.inmovil=tirado;st.arrastra=tirado&&!a.muerto&&!a.levantar;st.regen=a.ahogo>0?AIRE_.ahogo.estamina:1;}
  if(!enRed&&(a.caido>0||a.muerto>0))st.hp=0; // así los enemigos lo dejan
  const total=aireTotal(a),costo=!ciclo.fuera?0:INT.fase===INT_F.huida?INT_.aire.trote*(1-introAvance(st.x,st.z)):aireVolver(a,e.dist); // en la huida, lo que falta de ruta
  ciclo.salida.ref=Math.max(ciclo.salida.ref,total);
  if(ciclo.fuera&&!tirado&&!a.ahogo&&!introActiva(INT.p)&&!senCorre())radioAire(dt,total,costo,e.dist);
  hudAire(total,costo,!ciclo.fuera);
  if((ciclo.tGuardar-=dt)<=0){cicloGuardar();if(enRed){avanzadasGuardar();estanqueGuardar();ciclo.tGuardar=10;}conductorGuardar();}
}
