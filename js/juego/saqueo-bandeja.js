/* Metrorunners · js/juego/saqueo-bandeja.js — lo que se abre al lado de la mochila: un mueble, un armario de armas o un bulto dejado en el suelo.
   Una bandeja es {titulo, verbo, cuad, ajusta(), sacar(pieza,n), meter(id,n)}; la dibuja inventario-vista.js. El alijo es otra (ciclo-base.js).
   Los muebles son de cada jugador; en red, los bultos son de la sala y los lleva el servidor (js/core/red-bultos.js). Solo navegador. Script clásico: el orden de carga de index.html importa. */
"use strict";
const rarezaDe=id=>CONFIG.inventario.rareza[id]??(ARMAS[id]&&!ARMAS[id].lanza?2:0);
// cosas: {id: cantidad}. busca: parte tapado y se descubre de a una
function crearBandeja(titulo,cosas,{filas=6,busca=false,verbo="Dejar aquí"}={}){
  const Q=new Map(Object.entries(cosas).filter(([id,n])=>n>0&&CONFIG.inventario.piezas[id])),nuevas=new Set(Q.keys()),cart=[];
  const B={
    titulo,verbo,Q,cuad:crearCuadricula(CONFIG.inventario.bandeja,filas,id=>CONFIG.inventario.piezas[id]),
    get vacia(){return!Q.size;},
    ajusta(){this.cuad.ajustar(Q);},
    sacar(p,n){
      const id=p.id,a=ARMAS[id],k=nuevas.has(id)&&a&&!a.lanza?+backpack.darArma(id):backpack.add(id,n); // un arma recién encontrada viene cargada
      if(!k)return 0;
      if(id==="cartucho")ciclo.aire.repuestos.push(...cart.splice(0,k)); // sin anotar, updCiclo lo pone lleno
      if(Q.get(id)>k)Q.set(id,Q.get(id)-k);else Q.delete(id);
      p.n-=k;if(p.n<=0)this.cuad.quitar(p); // sale de ese montón y no de otro
      return k;
    },
    meter(id,n){
      if(backpack.fija(id))return 0;
      n=Math.min(n,backpack.quantity(id));n=Math.min(n,this.cuad.cabe(id,n));
      if(!n||!backpack.soltar(id,n))return 0;
      if(id==="cartucho")cart.push(...ciclo.aire.repuestos.splice(0,n));
      nuevas.delete(id);Q.set(id,(Q.get(id)||0)+n);this.ajusta();
      return n;
    }
  };
  B.ajusta();B.cuad.ordenar();
  if(busca)for(const p of B.cuad.piezas)p.oculta=true;
  return B;
}
// c: mueble {rotulo, abre}. contenido() se tira la primera vez; después guarda lo que dejaste hasta que se repone
function abrirMueble(c,contenido,reponer){
  const s=abreEn(c);
  if(s&&(!c.band||c.band.vacia)){toast("YA LO REVISASTE · VUELVE EN "+(s>90?Math.ceil(s/60)+" MIN":s+" S"),"#ffad95",true);return;}
  if(!s){c.band=crearBandeja(c.rotulo||"Mueble",contenido(),{busca:true});c.abre=performance.now()+reponer*1000;}
  openBackpack(false,c.band);
}

/* ---- bultos: lo que dejas en la calle queda ahí, hasta cerrar el juego (en red, mientras dure la partida) ---- */
const BULTOS=[],BULTO_MAX=8;
let bultoAbierto=null; // el último que se abrió
const bultoRed=()=>enRed&&!red.duelo;
// n: su número en el servidor; 0 si es solo de este PC
function bultoNuevo(x,y,z,n=0,band=null){
  const b={n,x,y,z,band:band||crearBandeja("Bulto",{},{filas:BUL.filas})};
  if(n&&!band)bultoPide(b);
  b.g=BOLSA.children[0].clone();b.g.position.set(x,y+0.2,z);scene.add(b.g);
  b.uso={x,y,z,r:2,txt:"BULTO",propia:true,fn:()=>{bultoAbierto=b;openBackpack(false,b.band);}};
  USE.push(b.uso);BULTOS.push(b);
  return b;
}
// la bandeja de uno del servidor: se pide y la respuesta llega aparte (bultoLlega). Si se corta la red, sigue como uno de este PC
function bultoPide(b){
  const B=b.band,saca=B.sacar,mete=B.meter;B.n=b.n;B.red=true;
  B.sacar=function(p,n){
    if(!bultoRed())return saca.call(B,p,n);
    n=Math.min(n,backpack.room(p.id));if(n>0)misionPide("bulto","saca",B.n+":"+p.id+":"+n);
    return 0;
  };
  B.meter=(id,n)=>bultoRed()?bultoManda(id,n,B.n):mete.call(B,id,n);
}
// deja n de algo en el del servidor número num, o en el que haya al lado
function bultoManda(id,n,num=0){
  n=Math.min(n,backpack.quantity(id));
  if(!n||backpack.fija(id)||!backpack.soltar(id,n))return 0;
  if(id==="cartucho"){const C=ciclo.aire.repuestos.splice(0,n);for(let i=0;i<n;i++)misionPide("bulto","pon","cartucho:1:"+Math.round(C[i]?.seg??AIRE_.cartuchos.basico)+":"+num);}
  else misionPide("bulto","pon",id+":"+n+":0:"+num);
  return n;
}
// L: los que hay en la sala, [número, x, y, z, {cosa: cantidad}]
function bultosRed(L){
  for(const b of BULTOS.filter(b=>b.n&&!L.some(q=>q[0]===b.n))){b.band.Q.clear();bultoQuitar(b);}
  for(const [n,x,y,z,Q] of L){
    let b=BULTOS.find(b=>b.n===n);
    if(!b){ // si vacié el que tengo abierto y vuelvo a dejar algo, sigue en la misma bandeja
      const a=bultoAbierto,sigue=a&&a.n&&!BULTOS.includes(a)&&inventario.abierto&&Math.hypot(a.x-x,a.z-z)<BUL.cerca*2;
      b=bultoNuevo(x,y,z,n,sigue?a.band:null);if(sigue){b.band.n=n;bultoAbierto=b;}
    }
    b.band.Q.clear();for(const id in Q)b.band.Q.set(id,Q[id]);
  }
  inventario.refrescar();
}
// lo que saqué, o lo que no cupo y vuelve
function bultoLlega(e){
  const k=backpack.add(e.id,e.n),r=e.n-k;
  if(e.id==="cartucho")ciclo.aire.repuestos.push(...(e.cart||Array(k).fill(e.seg)).slice(0,k).map(s=>nuevoCartucho("basico",s)));
  if(e.t==="bultoNo")toast("ESE BULTO YA ESTÁ LLENO","#ffb347",true);
  else if(r>0){
    if(e.id==="cartucho")for(const s of e.cart.slice(k))misionPide("bulto","pon","cartucho:1:"+Math.round(s)+":0");
    else misionPide("bulto","pon",e.id+":"+r+":0:0");
    toast("NO TE CABE MÁS","#ffb347",true);
  }
  inventario.refrescar();
}
function bultoCerca(){
  const b=BULTOS.find(q=>!q.n&&Math.hypot(q.x-st.x,q.z-st.z)<BUL.cerca&&Math.abs(q.y-st.y)<1.5);
  if(b)return b;
  if(BULTOS.length>=BULTO_MAX)bultoQuitar(BULTOS[0]);
  return bultoNuevo(st.x,st.y,st.z);
}
function bultoQuitar(b){
  scene.remove(b.g);USE.splice(USE.indexOf(b.uso),1);BULTOS.splice(BULTOS.indexOf(b),1);
}
// deja n de algo en el suelo. Devuelve cuántas
function bultoDejar(id,n){
  if(escenas.current!=="superficie"||backpack.fija(id))return 0;
  if(bultoRed())return bultoManda(id,n);
  const b=bultoCerca(),k=b.band.meter(id,n);
  if(b.band.vacia)bultoQuitar(b);
  return k;
}
const bultosLimpiar=()=>{for(const b of BULTOS.filter(q=>q.band.vacia&&!(q.n&&enRed)))bultoQuitar(b);}; // los del servidor los quita él
