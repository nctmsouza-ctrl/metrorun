/* Metrorunners · js/juego/salida.js — cada salida deja algo: al volver a PM-01 se ve qué se ganó, la racha y qué falta poco para lograr; afuera, lo que se recoge
   avisa si sirve para eso y el mapa grande marca dónde buscarlo. Reglas de la racha en pendientes.js; números en CONFIG.volver.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const SAL={t:0,metas:[],pide:0,lugares:[],lugT:0};
const SALIDA=(()=>{const el=document.createElement("section");el.id="salida";el.hidden=true;el.setAttribute("aria-live","polite");stage.append(el);return el;})();
function salidaNueva(){SAL.t=0;SALIDA.hidden=true;SAL.metas=[];SAL.pide=0;}

/* ---- lo que falta poco ---- */
const salLlevo=id=>(ciclo.alijo.stock[id]||0)+backpack.quantity(id);
// cuánto cuesta conseguir una unidad: lo que sale a montones pesa poco
const salCuesta=id=>1/(CONFIG.inventario.piezas[id]?.[2]||1);
// las mejoras que ya se podrían pagar y los encargos, de lo más cercano a lo más lejano: {nombre, pide, falta:{id: n}, k}
function metasLista(){
  const A=ciclo.alijo,L=alijoMejoras().filter(m=>!m.nota).map(m=>({nombre:m.nombre.split(" · ")[0],pide:m.cost}));
  for(const o of A.gente||[]){const q=encargoDe(A,o);if(q)L.push({nombre:"Encargo de "+OFI_[o].nombre,pide:q.pide});}
  for(const m of L){m.falta=Object.fromEntries(Object.entries(m.pide).map(([id,n])=>[id,n-salLlevo(id)]).filter(q=>q[1]>0));m.k=Object.entries(m.falta).reduce((t,[id,n])=>t+n*salCuesta(id),0);}
  return L.sort((a,b)=>a.k-b.k);
}
const metaRevisa=()=>SAL.metas=metasLista();
// lo que se agrega a la línea de algo recogido (recogido, avisos.js); "" si no sirve para nada cercano
function metaDice(nom){
  if(!ciclo.on||red.duelo||!ciclo.fuera)return"";
  const id=Object.keys(backpack.items).find(k=>backpack.items[k].name===nom),antes=SAL.metas.filter(m=>m.falta[id]).map(m=>m.nombre);if(!id||!antes.length)return"";
  const L=metaRevisa(),ya=L.find(m=>antes.includes(m.nombre)&&!Object.keys(m.falta).length);
  if(ya)return"ya alcanza: "+ya.nombre;
  const m=L.find(m=>antes.includes(m.nombre)&&!m.falta[id])||L.find(m=>m.falta[id]);
  return!m?"":m.falta[id]?(m.falta[id]>1?"faltan ":"falta ")+m.falta[id]+" para "+m.nombre:"completo para "+m.nombre;
}
// la clase de lugar donde más sale algo; "" si no sale de los muebles
function metaClase(id){
  if(VOL_.otros[id])return VOL_.otros[id];
  let c="",m=0;for(const k in BOT.lugares){const v=BOT.lugares[k].valor[id]||0;if(v>m){m=v;c=k;}}return c;
}
const metaDonde=id=>id==="pieza"?"de noche, en las zonas peligrosas":VOL_.donde[metaClase(id)]?"en "+VOL_.donde[metaClase(id)]:Object.values(CAZ_.jefes).some(D=>[D.suelta.comun[0],D.suelta.rara[0]].includes(id))?"cazando jefes":"";
// lo que más cuesta de lo que le falta a la meta más cercana
const metaBusca=()=>{const m=SAL.metas.find(m=>m.k>0);return m?Object.keys(m.falta).sort((a,b)=>m.falta[b]*salCuesta(b)-m.falta[a]*salCuesta(a))[0]:"";};
// en el mapa grande: los muebles sin revisar más cercanos donde suele salir
function metaMapa(c,X,Z){
  if(!ciclo.on||red.duelo||introActiva(INT.p)||!hayOficio(ciclo.alijo,"medica"))return; // antes de Catalina, una sola cosa a la vez
  const now=performance.now();
  if(now>SAL.lugT){
    SAL.lugT=now+1500;metaRevisa();const id=metaBusca(),k=id&&metaClase(id),o=st.pm?RESC_PM:st;
    SAL.busca=id;SAL.lugares=k?CAJAS.filter(q=>q.lugar===k&&!abreEn(q)&&(q.y||0)<2.5).map(q=>[q,Math.hypot(q.x-o.x,q.z-o.z)]).sort((a,b)=>a[1]-b[1]).reduce((L,[q])=>L.length<VOL_.cierre.marcas&&L.every(p=>Math.hypot(p.x-q.x,p.z-q.z)>25)?[...L,q]:L,[]):[];
  }
  if(!SAL.busca)return;const t="¿"+backpack.items[SAL.busca].name.toUpperCase()+"?";
  for(const q of SAL.lugares){const x=X(q.x),z=Z(q.z);c.save();c.lineWidth=5;c.strokeStyle="#000";c.strokeRect(x-5,z-5,10,10);c.lineWidth=2.5;c.strokeStyle=MAPA.papel;c.strokeRect(x-5,z-5,10,10);c.restore();c.strokeText(t,x,z+20);c.fillText(t,x,z+20);}
}

/* ---- la racha ---- */
function rachaPone(r,mas=0){const S=prog.sal;prog.sal={r,m:Math.max(S.m,r),n:S.n+mas,g:S.g||0};saveProg();}
const rachaPierde=()=>rachaPone(0); // al morir: queda en la mochila perdida (soltarBolsa)
function rachaVuelve(b){rachaPone(Math.max(prog.sal.r,Math.min(b.racha,rachaTope(ciclo.alijo))));b.racha=0;}

// lo que espera en la compuerta con r salidas seguidas
const rachaDa=r=>VOL_.racha.compuerta[Math.min(r,VOL_.racha.compuerta.length)-1]||null;
// al salir (cicloSalir): una vez por cada salida que contó. Si no cabe nada, espera a la próxima
function salidaCompuerta(){
  const S=prog.sal,da=rachaDa(S.r);if(red.duelo||!da||S.g===S.n)return;
  const L=darBotin(backpack,da);if(!L.length)return;
  prog.sal={...S,g:S.n};saveProg();recogido(L);sfx("recoge");toast("RACHA DE "+S.r+" · RUBÉN TE DEJÓ "+nombreDe(da).toUpperCase()+" EN LA COMPUERTA","#83ffd7",true);
}

/* ---- el cierre ---- s: con qué se salió (nuevaSalida) */
function salidaCierra(s){
  const B=CONFIG.base.bonoRegreso,A=ciclo.alijo,xp=Math.max(0,xpTotal()-s.xp),kg=Math.max(0,backpack.weight()-s.peso),r=prog.sal.r,aire=aireTotal(ciclo.aire)/s.ref>=B.aireMinimo;
  const bono=Math.round(xp*((aire?B.xp:0)+VOL_.racha.paga*r)),cuenta=rachaCuenta(s.t||0,xp,kg);
  if(cuenta)rachaPone(Math.min(rachaTope(A),r+1),1);
  if(bono){if(enRed)misionPide("ciclo","bono",bono);else addXP(bono);} // en red lo suma el servidor y contesta "guarda": si lo sumara solo este navegador, el nivel de acá y el de allá se separan y al subir la vida se llena de mentira
  metaRevisa();
  if(!cuenta){toast("DE VUELTA EN PM-01","#83ffd7");return;}
  salidaMuestra({seg:s.t,xp,bono,kg,r:prog.sal.r,sube:prog.sal.r>r,bajas:prog.kills-(s.k??prog.kills),pend:(A.pend||[]).length-(s.p??0),trae:salTrae(s.stock)});
}
// lo mejor de lo que se trae y no se llevaba al salir
function salTrae(antes){
  if(!antes)return[];const M=new Map(antes),V=CONFIG.inventario.valor,R=CONFIG.inventario.rareza;
  return backpack.exportState().stock.map(([id,q])=>[id,q-(M.get(id)||0)]).filter(([id,q])=>q>0&&!CONFIG.municion[id]).sort((a,b)=>(V[b[0]]?.vale||(R[b[0]]||0)*20)-(V[a[0]]?.vale||(R[a[0]]||0)*20)).slice(0,3);
}
const salTraje=()=>{const k=habProxima(prog.voc,nivelTraje());if(k&&prog.trajes[prog.voc])return HAB[prog.voc][k].nombre+" con el traje en nivel "+HAB.nivel[k];const n=CONFIG.trajes.niveles.find(n=>n>nivelTraje());return n?"Ropa nueva con el traje en nivel "+n:"";};
function salidaMuestra(d){
  const n=(t,txt,c)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(c)e.className=c;return e;},fila=(a,b)=>{const p=n("p");p.append(n("b",a),n("span",b));return p;};
  const min=Math.max(1,Math.round(d.seg/60)),bar=n("div"),i=n("i"),falta=need(prog.lvl)-prog.xp;i.style.width=clamp(prog.xp/need(prog.lvl)*100,0,100)+"%";bar.append(i);
  const L=[n("h3","De vuelta · "+min+" min"),fila("Ganaste",(d.xp+d.bono)+" XP"+(d.bono?" (+"+d.bono+" por volver)":"")),bar,n("small","Nivel "+prog.lvl+" · faltan "+falta+" XP"+(salTraje()?" · "+salTraje():""))];
  if(d.trae.length)L.push(fila("Traes",d.trae.map(([id,q])=>backpack.items[id].name+(q>1?" ×"+q:"")).join(", ")));
  const tope=rachaTope(ciclo.alijo),dt=datoCual(ciclo.alijo),M=SAL.metas,ya=M.find(m=>!m.k),m=M.find(m=>m.k>0),q=pendCual(ciclo.alijo);
  L.push(fila("Racha",d.r+" de "+tope+" · +"+Math.round(VOL_.racha.paga*d.r*100)+" % XP y mejor botín"));
  // lo que hace querer salir de nuevo: una línea por cosa, que el panel no llegue hasta el arma
  L.push(fila("Te espera",nombreDe(rachaDa(d.r))+" en la compuerta"+(d.r<tope?". Con una más, "+nombreDe(rachaDa(d.r+1)).toLowerCase():"")));
  if(dt>=0)L.push(fila("El dato",CAJAS[dt].rotulo.toLowerCase()+", a "+Math.round(Math.hypot(CAJAS[dt].x-RESC_PM.x,CAJAS[dt].z-RESC_PM.z)/10)*10+" m: "+nombreDe(datoDa(ciclo.alijo,d.r)).toLowerCase()));
  if(ya)L.push(fila("Ya alcanza",ya.nombre+(ya.nombre.startsWith("Encargo")?": déjalo en el alijo":": se paga en el alijo")));
  else if(m){const id=Object.keys(m.falta).sort((a,b)=>m.falta[b]*salCuesta(b)-m.falta[a]*salCuesta(a));L.push(fila("Falta poco",m.nombre+": "+id.slice(0,2).map(k=>m.falta[k]+" de "+backpack.items[k].name.toLowerCase()).join(" y ")+(id.length>2?" y algo más":"")+(metaDonde(id[0])?", "+metaDonde(id[0]):"")));}
  if(q)L.push(fila("Pendiente",q.nombre+" dejó algo en "+q.deja.lugar));
  SALIDA.replaceChildren(...L);SALIDA.hidden=false;SAL.t=VOL_.cierre.dura;
}
// un cuadro (lo llama el bucle)
function updSalida(dt){
  if(!started||!ciclo.on)return;
  if(ciclo.fuera&&ciclo.salida&&!paused&&!introActiva(INT.p)){ciclo.salida.t=(ciclo.salida.t||0)+dt;if((SAL.pide-=dt)<0){SAL.pide=4;metaRevisa();}}
  if(SAL.t>0&&!paused&&((SAL.t-=dt)<=0||ciclo.fuera)){SAL.t=0;SALIDA.hidden=true;}
}
