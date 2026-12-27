/* Metrorunners · js/juego/taller-vista.js — el taller y las tiendas por trueque, lado del navegador: las listas que se abren al lado de la mochila
   (la misma bandeja del alijo, ciclo-base.js), los sobrevivientes de pie en PM-01 y el aviso de un arma gastada. Las reglas están en taller.js:
   en red las aplica el servidor; sin servidor, aquí mismo. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
function tallerPide(accion,dato){
  if(enRed){misionPide("taller",accion,dato);return;}
  const j=players[0],A=ciclo.alijo;j.arm=ARMI;
  tallerUsar(A,j,accion,dato,[j],e=>{
    if(e.t!=="saca"){tallerSuceso(e,true);return;}
    const n=backpack.add(e.id,e.n),cart=e.cart.map(s=>nuevoCartucho("basico",s));ciclo.aire.repuestos.push(...cart.splice(0,n));
    if(n<e.n){A.stock[e.id]=(A.stock[e.id]||0)+e.n-n;A.cart.push(...cart);toast("NO TE CABE MÁS · QUEDÓ EN EL ALIJO","#ffb347",true);}
  });
  if(j.xpAlijo){addXP(Math.round(j.xpAlijo));j.xpAlijo=0;}
  inventario.refrescar();cicloGuardar();
}
// una línea de la lista: qué cuesta (del alijo) y qué hace
const hechura=(cost,accion,dato,o)=>({cost,hay:id=>ciclo.alijo.stock[id]||0,puede:Object.entries(cost).every(([id,q])=>(ciclo.alijo.stock[id]||0)>=q),hacer:()=>tallerPide(accion,dato),...o});
const nombreDe=c=>Object.entries(c).map(([id,n],i)=>{const t=backpack.items[id].name;return(i?t[0].toLowerCase()+t.slice(1):t)+(n>1?" ×"+n:"");}).join(", ").replace(/, ([^,]*)$/," y $1");
const yaLaTengo=c=>Object.keys(c).some(id=>ARMAS[id]&&!ARMAS[id].lanza&&backpack.quantity(id));
// primero lo gastado, después la mejora de la sala, las modificaciones y lo que se fabrica
function tallerLista(){
  const A=ciclo.alijo,mias=Object.keys(TAL_.dura).filter(id=>backpack.quantity(id)),L=[];
  for(const id of mias)if(armGasto(ARMI,id)>=0.05){
    for(const {con,queda} of reparaCon(ARMI,id,A))L.push(hechura({[con]:1},"repara",id+":"+con,{id,nombre:"Reparar · "+ARMAS[id].nombre,nota:"Desarmando "+(con===id?"la que está en el alijo":"un arma rota")+". Queda al "+Math.round((1-queda)*100)+" %"}));
    if(reparaApuro(ARMI,id,A))L.push(hechura({},"repara",id,{id,nombre:"Arreglo a la rápida · "+ARMAS[id].nombre,nota:"No hay otra que desarmar. Queda a medias"}));
  }
  const pz=pzFaltan(A,"taller");if(pz.length)L.push({cost:{},puede:false,nombre:"Taller de nivel "+(tallerNivel(A)+1),nota:"Falta traer "+pz.map(q=>q.la).join(" y ")+(ZONV.p.m.startsWith("taller:")?": mira el mapa":". Habla con Nacho"),hacer(){}});
  for(const id of mias)for(const m in TAL_.mods)if(modSirve(A,ARMI,id,m))L.push(hechura(TAL_.mods[m].cuesta,"mod",id+":"+m,{id,nombre:TAL_.mods[m].nombre+" · "+ARMAS[id].nombre}));
  for(const q in TAL_.trajes)if(telaSirve(A,ARMI,q)){const D=TAL_.trajes[q];L.push(hechura(D.cuesta,"traje",q,{id:Object.keys(D.cuesta)[0],nombre:D.nombre+" · tu traje: "+D.dice}));}
  TAL_.hace.forEach((r,i)=>{if(tallerHaceYa(A,r)&&!yaLaTengo({[r.id]:1}))L.push(hechura(r.cuesta,"hace",String(i),{id:r.id,qty:r.n>1?r.n:0}));});
  return L;
}
function oficioLista(o){
  const q=OFI_[o],L=q.cambia.map((c,i)=>yaLaTengo(c.da)?null:hechura(c.por,"cambia",o+":"+i,{id:Object.keys(c.da)[0],nombre:nombreDe(c.da)})).filter(Boolean);
  if(q.limpia){
    const A=ciclo.alijo,{por}=q.limpia,da=limpiaDa(A,q),n=A.cart.filter(c=>cartSeg(c)<da).length,h=hechura({cartucho:1,...por},"limpia",o,{id:"cartucho",nombre:"Limpiar un cartucho gastado · vuelve con "+da/60+" min de aire"});
    L.unshift({...h,hay:id=>id==="cartucho"?n:A.stock[id]||0,puede:h.puede&&n>0,nota:n?"":"Guarda en el alijo uno con menos de "+da/60+" min"});
  }
  const e=encargoDe(ciclo.alijo,o);if(e)L.unshift(hechura(e.pide,"encargo",o,{id:Object.keys(e.pide)[0],nombre:"Encargo · "+e.txt+" · da "+nombreDe(e.da)+" y "+e.xp+" XP"}));
  L.unshift(...zonaLineas(o));
  return L;
}
const bandejaDe=(nombre,rotulo,mejoras)=>Object.assign(Object.create(alijoBandeja),{nombre,rotulo,mejoras});
function bandejaAbre(b){alijoBandeja.ajusta();alijoCuad.ordenar();openBackpack(false,b);}
function tallerAbrir(){bandejaAbre(bandejaDe("Taller · nivel "+tallerNivel(ciclo.alijo),"Reparar y fabricar",tallerLista));}
function oficioAbrir(o){if(zonaEntrega(o))return;const q=OFI_[o];OFIV.habla=o;if(q.saluda&&!OFIV.dicho.has(o)){OFIV.dicho.add(o);oficioDice(o,q.sinLuz&&!pmLuz()?q.sinLuz[0]:q.saluda,true);}else oficioCharla(o);bandejaAbre(bandejaDe(OFI_[o].nombre+", "+OFI_[o].oficio,"Trueque",()=>oficioLista(o)));}
// true si el suceso era de aquí (lo llama cicloSuceso)
function tallerSuceso(e,mio){
  if(e.t==="repara"){if(mio)sfx("clava");}
  else if(e.t==="encargo"){sfx("recoge");toast("ENCARGO CUMPLIDO · "+OFI_[e.o].nombre.toUpperCase()+" · +"+OFI_[e.o].encargos[e.n].xp+" XP","#83ffd7",true);}
  else if(e.t==="rescate")toast(OFI_[e.o].nombre.toUpperCase()+", "+OFI_[e.o].oficio.toUpperCase()+", YA ESTÁ EN PM-01","#83ffd7",true);
  else return false;
  return true;
}

/* ---- desgaste ---- */
function armRecibe(M){if(!M.t)delete ARMI.t;Object.assign(ARMI,M);inventario.refrescar();}
// un tiro o golpe mío: se cuenta al instante y el servidor lo confirma
function armaGasta(id){
  if(enRed&&red.duelo||!TAL_.dura[id])return;
  const antes=armGasto(ARMI,id);armUsa(ARMI,id);const k=armGasto(ARMI,id);
  if(k>=1&&antes<1)toast("SE ROMPIÓ: "+ARMAS[id].nombre.toUpperCase(),"#ffb347",true);
  else if(k>=TAL_.avisa&&antes<TAL_.avisa)toast(ARMAS[id].nombre.toUpperCase()+" MUY GASTADA · PASA POR EL TALLER","#ffb347",true);
}
// para la ficha de la mochila
function armaEstado(id){
  if(!TAL_.dura[id])return "";
  const k=armGasto(ARMI,id),m=(ARMI.m[id]||[]).map(q=>TAL_.mods[q].nombre);
  return [k>=1?"Rota":"Estado "+Math.ceil((1-k)*100)+" %",...m].join(" · ");
}

/* ---- los sobrevivientes ---- */
// dicho: quiénes ya me saludaron · oficio -> {K, s}: el cuerpo se arma la primera vez que alguien está en la base
// ia: su "HABLAR CON" (sigue al cuerpo) · pos: dónde va cada uno ahora · calla/pasa: hasta cuándo no vuelve a hablar · habla: con quién tengo la mochila abierta · n: qué dicho toca
const OFIV={dicho:new Set(),ia:{},pos:{},calla:{},pasa:{},n:{},habla:null};
const ORON_=CONFIG.oficiosRonda;
const oficioEsta=o=>!!ciclo.alijo.gente?.includes(o);
function oficiosInstalar(){ // una vez, al crear las escenas
  for(const o in OFI_){const q=OFI_[o],ia={x:q.x,y:q.y+0.3,z:q.z,r:2,height:2.5,propia:true,txt:"HABLAR CON "+q.nombre.toUpperCase(),si:()=>oficioEsta(o)&&!(o==="mecanico"&&linNachoFuera()),fn:()=>oficioAbrir(o)};OFIV.ia[o]=ia;escenas.get("metro-pm01").interactables.push(ia);}
}
// dónde anda ahora por su zona: sale de la hora (t, en s), así todas las pantallas lo ven en el mismo lado sin mandar nada por la red.
// Los tramos pares vuelve a su puesto (ronda[0]) y los impares va a otro punto; camina los primeros segundos y después se queda
function oficioRonda(q,t,sem=0){
  const R=q.ronda;if(!R||R.length<2)return{x:q.x,z:q.z,face:q.giro,vel:0};
  const T=ORON_.para+ORON_.anda,u=t+sem*7.3,k=Math.floor(u/T),f=u-k*T;
  const punto=n=>n%2===0?R[0]:R[1+(((n*2654435761)>>>0)+sem*13)%(R.length-1)];
  const a=punto(k-1),b=punto(k),d=Math.hypot(b[0]-a[0],b[1]-a[1]),p=d>0.01?Math.min(1,f*ORON_.vel/d):1;
  if(p>=1)return{x:b[0],z:b[1],face:b[2],vel:0};
  return{x:a[0]+(b[0]-a[0])*p,z:a[1]+(b[1]-a[1])*p,face:Math.atan2(a[0]-b[0],a[1]-b[1]),vel:ORON_.vel};
}
// la ronda, más dos cosas que ve solo cada uno: si le estoy hablando se queda donde está, y si estoy cerca se da vuelta a mirarme
function oficioDonde(o,t){
  const q=OFI_[o],v=OFIV.pos[o],r=oficioRonda(q,t,Object.keys(OFI_).indexOf(o));
  const cerca=Math.abs(st.y-q.y)<2&&v&&Math.hypot(st.x-v.x,st.z-v.z)<ORON_.mira;
  if(v&&OFIV.habla===o&&inventario.abierto)return Object.assign(v,{vel:0,face:Math.atan2(v.x-st.x,v.z-st.z)});
  if(RECV.o===o)return OFIV.pos[o]=recibePaso(o,t,r); // fue a esperarte a la compuerta (recibe-vista.js)
  if(cerca&&r.vel===0)r.face=Math.atan2(r.x-st.x,r.z-st.z);
  return OFIV.pos[o]=r;
}
// sus frases, en la ventanita de abajo: en la base habla en persona, sin el ruido de la radio (radio.js)
// yo: le acabo de hablar, así que contesta altiro
function oficioDice(o,txt,yo){const q=OFI_[o];OFIV.calla[o]=performance.now()/1000+ORON_.calla;const N=q.nombre.toUpperCase();if(yo)radioContesta(txt,"#d8cfae",N);else radio(txt,txt,"#d8cfae",N);}
const oficioEnPersona=quien=>Object.keys(OFI_).some(o=>OFI_[o].nombre.toUpperCase()===quien&&oficioEsta(o));
// al hablarle: primero lo que ve en ti (herido, infectado, sin filtro, el arma gastada) y si no, uno de sus dichos, sin repetir hasta dar la vuelta
function oficioCharla(o){
  const q=OFI_[o];if(performance.now()/1000<(OFIV.calla[o]||0))return;
  const A=ciclo.aire,ojo=q.infectado&&st.inf>0?q.infectado:q.herido&&st.hp<hpMax()*0.5?q.herido:q.sinAire&&A&&A.cartucho.seg<filtroLleno()*0.3?q.sinAire
    :q.gastada&&Object.keys(TAL_.dura).some(id=>backpack.quantity(id)&&armGasto(ARMI,id)>=TAL_.avisa)?q.gastada:null;
  if(ojo)return oficioDice(o,ojo,true);
  const el=o==="medica"&&RSC_.quienes.medica.adios[RESCV.p.r.medica?.trato]?.elisa;if(el&&!OFIV.dicho.has("elisa")){OFIV.dicho.add("elisa");return oficioDice(o,el,true);} // lo que se decidió con Hernán no se le olvida
  if(q.agua&&ciclo.alijo.agua&&!OFIV.dicho.has(o+":agua")){OFIV.dicho.add(o+":agua");return oficioDice(o,q.agua,true);}
  const L=q.sinLuz&&!pmLuz()?q.sinLuz:q.dichos;if(!L?.length)return;
  const n=OFIV.n[o]=((OFIV.n[o]??Math.floor(Math.random()*L.length))+1)%L.length;oficioDice(o,L[n],true);
}
// con partida guardada, desde el menú: su cara tarda en armarse, y así ya están vestidos al llegar a la base
function oficiosPrecarga(){for(const o in OFI_)if(oficioEsta(o)&&!OFI_[o].propio)trajeCarga(OFI_[o].cuerpo,trajeNivel(OFI_[o].traje)).catch(()=>{});}
function oficiosMueve(dt){
  const t=Date.now()/1000,ahora=performance.now()/1000;
  if(!inventario.abierto)OFIV.habla=null;
  for(const o in OFI_){
    const q=OFI_[o],v=OFIV[o],esta=oficioEsta(o)&&!(o==="mecanico"&&linNachoFuera()); // en «La línea», Nacho está en la calle
    if(v)v.K.player.visible=esta;
    if(!esta)continue;
    const p=oficioDonde(o,t),ia=OFIV.ia[o];if(ia){ia.x=p.x;ia.z=p.z;}
    // al pasar cerca, de vez en cuando dice algo corto
    if(q.pasa&&RECV.o!==o&&Math.abs(st.y-q.y)<2&&Math.hypot(st.x-p.x,st.z-p.z)<ORON_.pasaR&&ahora>(OFIV.pasa[o]||0)&&ahora>(OFIV.calla[o]||0)&&OFIV.dicho.has(o)){
      OFIV.pasa[o]=ahora+ORON_.pasaCada;if(Math.random()<0.4)oficioDice(o,q.pasa[Math.floor(Math.random()*q.pasa.length)]);}
    if(q.propio)continue; // su cuerpo lo pone otro archivo (con OFIV.pos)
    if(!v){
      const K=iniciarPose(crearCuerpo(q.cuerpo)),s=nuevoEstado();
      Object.assign(s,{onGround:true,x:p.x,y:q.y,z:p.z,face:p.face,pface:p.face});K.animT=q.x+q.z;
      trajePone(K,q.traje);escenas.metroScene.add(K.player);OFIV[o]={K,s};
    }else oficioPon(OFIV[o],p,q.y,dt);
  }
}
// pone el cuerpo donde dice la ronda: gira de a poco y camina si va de un punto a otro
function oficioPon(v,p,y,dt){
  const {K,s}=v;let d=p.face-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.face+=d*Math.min(1,6*dt);s.pface=s.face;
  s.x=p.x;s.y=y;s.z=p.z;s.vx=-Math.sin(p.face)*p.vel;s.vz=-Math.cos(p.face)*p.vel;s.camina=p.vel>0;
  animarCuerpo(s,K,Math.min(dt,0.1),{ix:0,iz:0},s,false);
}
