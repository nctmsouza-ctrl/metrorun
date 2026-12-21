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
const nombreDe=c=>Object.entries(c).map(([id,n])=>backpack.items[id].name+(n>1?" ×"+n:"")).join(" y ");
const yaLaTengo=c=>Object.keys(c).some(id=>ARMAS[id]&&!ARMAS[id].lanza&&backpack.quantity(id));
// primero lo gastado, después la mejora de la sala, las modificaciones y lo que se fabrica
function tallerLista(){
  const A=ciclo.alijo,mias=Object.keys(TAL_.dura).filter(id=>backpack.quantity(id)),L=[];
  for(const id of mias)if(armGasto(ARMI,id)>=0.05)L.push(hechura(reparaCuesta(ARMI,id,A),"repara",id,{id,nombre:"Reparar · "+ARMAS[id].nombre}));
  L.push(...alijoMejoras().filter(m=>m.que==="taller"));
  for(const id of mias)for(const m in TAL_.mods)if(modSirve(A,ARMI,id,m))L.push(hechura(TAL_.mods[m].cuesta,"mod",id+":"+m,{id,nombre:TAL_.mods[m].nombre+" · "+ARMAS[id].nombre}));
  TAL_.hace.forEach((r,i)=>{if(tallerHaceYa(A,r)&&!yaLaTengo({[r.id]:1}))L.push(hechura(r.cuesta,"hace",String(i),{id:r.id,qty:r.n>1?r.n:0}));});
  return L;
}
function oficioLista(o){
  const q=OFI_[o],L=q.cambia.map((c,i)=>yaLaTengo(c.da)?null:hechura(c.por,"cambia",o+":"+i,{id:Object.keys(c.da)[0],nombre:nombreDe(c.da)})).filter(Boolean);
  if(q.limpia){
    const {por,da}=q.limpia,A=ciclo.alijo,n=A.cart.filter(c=>cartSeg(c)<da).length,h=hechura({cartucho:1,...por},"limpia",o,{id:"cartucho",nombre:"Limpiar un cartucho gastado · vuelve con "+da/60+" min de aire"});
    L.unshift({...h,hay:id=>id==="cartucho"?n:A.stock[id]||0,puede:h.puede&&n>0,nota:n?"":"Guarda en el alijo uno con menos de "+da/60+" min"});
  }
  const e=encargoDe(ciclo.alijo,o);if(e)L.unshift(hechura(e.pide,"encargo",o,{id:Object.keys(e.pide)[0],nombre:"Encargo · "+e.txt+" · da "+nombreDe(e.da)+" y "+e.xp+" XP"}));
  L.unshift(...zonaLineas(o));
  return L;
}
const bandejaDe=(nombre,rotulo,mejoras)=>Object.assign(Object.create(alijoBandeja),{nombre,rotulo,mejoras});
function bandejaAbre(b){alijoBandeja.ajusta();alijoCuad.ordenar();openBackpack(false,b);}
function tallerAbrir(){bandejaAbre(bandejaDe("Taller · nivel "+tallerNivel(ciclo.alijo),"Reparar y fabricar",tallerLista));}
function oficioAbrir(o){if(zonaEntrega(o))return;const q=OFI_[o];if(q.saluda&&!OFIV.dicho.has(o)){OFIV.dicho.add(o);radio(q.saluda,q.saluda,"#d8cfae",q.nombre.toUpperCase());}bandejaAbre(bandejaDe(OFI_[o].nombre+", "+OFI_[o].oficio,"Trueque",()=>oficioLista(o)));}
// true si el suceso era de aquí (lo llama cicloSuceso)
function tallerSuceso(e,mio){
  if(e.t==="repara"){if(mio)sfx("clava");}
  else if(e.t==="encargo"){sfx("recoge");toast("ENCARGO CUMPLIDO · "+OFI_[e.o].nombre.toUpperCase()+" · +"+OFI_[e.o].encargos[e.n].xp+" XP","#83ffd7",true);}
  else if(e.t==="rescate")toast(OFI_[e.o].nombre.toUpperCase()+", "+OFI_[e.o].oficio.toUpperCase()+", YA ESTÁ EN PM-01","#83ffd7",true);
  else return false;
  return true;
}

/* ---- desgaste ---- */
function armRecibe(M){Object.assign(ARMI,M);inventario.refrescar();}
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
const OFIV={dicho:new Set()}; // dicho: quiénes ya me saludaron · oficio -> {K, s}: el cuerpo se arma la primera vez que alguien está en la base
const oficioEsta=o=>!!ciclo.alijo.gente?.includes(o);
function oficiosInstalar(){ // una vez, al crear las escenas
  if(!escenas.metroBase.real)return;
  for(const o in OFI_){const q=OFI_[o];escenas.get("metro-pm01").interactables.push({x:q.x,y:q.y+0.3,z:q.z,r:2,height:2.5,propia:true,txt:"HABLAR CON "+q.nombre.toUpperCase(),si:()=>oficioEsta(o),fn:()=>oficioAbrir(o)});}
}
function oficiosMueve(dt){
  for(const o in OFI_){
    const q=OFI_[o],v=OFIV[o],esta=oficioEsta(o);
    if(v)v.K.player.visible=esta;
    if(!esta)continue;
    if(q.propio)continue; // su cuerpo lo pone otro archivo
    if(!v){
      const K=iniciarPose(crearCuerpo(q.cuerpo)),s=nuevoEstado();
      Object.assign(s,{onGround:true,x:q.x,y:q.y,z:q.z,face:q.giro,pface:q.giro});K.animT=q.x+q.z;
      trajePone(K,q.traje);escenas.metroScene.add(K.player);OFIV[o]={K,s};
    }else animarCuerpo(v.s,v.K,Math.min(dt,0.1),{ix:0,iz:0},v.s,false);
  }
}
