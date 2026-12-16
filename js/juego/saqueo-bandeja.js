/* Metrorunners · js/juego/saqueo-bandeja.js — lo que se abre al lado de la mochila: un mueble, un armario de armas o un bulto dejado en el suelo.
   Una bandeja es {titulo, verbo, cuad, ajusta(), sacar(pieza,n), meter(id,n)}; la dibuja inventario-vista.js. El alijo es otra (ciclo-base.js).
   Cada jugador tiene las suyas: no viajan por la red. Solo navegador. Script clásico: el orden de carga de index.html importa. */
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

/* ---- bultos: lo que dejas en la calle queda ahí, hasta cerrar el juego ---- */
const BULTOS=[],BULTO_MAX=8;
function bultoCerca(){
  let b=BULTOS.find(q=>Math.hypot(q.x-st.x,q.z-st.z)<2.5&&Math.abs(q.y-st.y)<1.5);
  if(b)return b;
  if(BULTOS.length>=BULTO_MAX)bultoQuitar(BULTOS[0]);
  b={x:st.x,y:st.y,z:st.z,band:crearBandeja("Bulto",{},{filas:10})};
  b.g=BOLSA.children[0].clone();b.g.position.set(b.x,b.y+0.2,b.z);scene.add(b.g);
  b.uso={x:b.x,y:b.y,z:b.z,r:2,txt:"BULTO",propia:true,fn:()=>openBackpack(false,b.band)};
  USE.push(b.uso);BULTOS.push(b);
  return b;
}
function bultoQuitar(b){
  scene.remove(b.g);USE.splice(USE.indexOf(b.uso),1);BULTOS.splice(BULTOS.indexOf(b),1);
}
// deja n de algo en el suelo. Devuelve cuántas
function bultoDejar(id,n){
  if(escenas.current!=="superficie"||backpack.fija(id))return 0;
  const b=bultoCerca(),k=b.band.meter(id,n);
  if(b.band.vacia)bultoQuitar(b);
  return k;
}
const bultosLimpiar=()=>{for(const b of BULTOS.filter(q=>q.band.vacia))bultoQuitar(b);};
