/* Metrorunners · js/juego/enfermeria.js — reglas de la enfermería de PM-01, en el servidor. Su nivel es de la sala y va con el alijo (A.enf, desde 0);
   se mejora igual que el almacén. Nivel 1: cura algo de vida · 2: fabrica vendas y un botiquín con lo del alijo · 3: cura la infección y trae de vuelta
   a un compañero caído, con poca vida. Números en CONFIG.enfermeria. Lo que se ve está en infeccion-vista.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ENF_=CONFIG.enfermeria;
const enfermeriaNivel=A=>(A.enf||0)+1;
// con la médica en PM-01 la sala rinde un nivel más: cura entero desde el 1 y la infección desde el 2
const enfRemedios=A=>A.lleva==="remedios"?ENF_.remedios:null; // el voto de la carga (senalDon, senal.js)
const enfCura=A=>Math.min(1,ENF_.cura[Math.min(ENF_.cura.length,enfermeriaNivel(A)+(hayOficio(A,"medica")?1:0))-1]+(enfRemedios(A)?.cura||0));
const enfRevive=A=>enfRemedios(A)?.revive||ENF_.revive;
const enfFabrica=A=>{const R=enfRemedios(A),da=ENF_.fabrica.da;return R?{...da,venda:da.venda+R.venda}:da;};
const enfInfeccion=A=>ENF_.curaInfeccion-(hayOficio(A,"medica")?1:0);
const enfFiltro=A=>ENF_.filtro[A.enf||0]||1; // cuánto se gasta el filtro afuera: lo multiplica aireGasto (aire.js)
const enfermeriaCerca=s=>!!s.pm&&Math.hypot(s.x-ENF_.x,s.z-ENF_.z)<ENF_.r+1.5&&Math.abs(s.y-ENF_.y)<3;
function enfermeriaUsar(w,j,accion,js){
  const s=j.st,A=w.alijo,n=enfermeriaNivel(A),avisa=e=>w.mis.ev.push(["ciclo",e]);
  if(w.duelo||s.inmovil||!enfermeriaCerca(s))return;
  if(accion==="atiende"){
    const sana=Math.max(0,hpMax(j.prog)*enfCura(A)-s.hp),cura=!!j.inf&&n>=enfInfeccion(A),caido=n>=ENF_.revive.nivel&&js.find(k=>k!==j&&k.caida);
    s.hp+=sana;if(cura){j.inf=null;s.inf=0;}else if(j.inf&&enfRemedios(A))j.inf.fr=Math.max(j.inf.fr,ENF_.remedios.frena);
    if(caido&&!(w.enfEspera>0)){w.enfEspera=enfRevive(A).espera;enfermeriaTrae(caido,enfRevive(A).vida);avisa({t:"camilla",j:caido.id,q:j.id});}
    avisa({t:"atiende",j:j.id,n:Math.round(sana),cura,espera:caido&&caido.caida?Math.ceil(w.enfEspera):0});
  }else if(accion==="fabrica"&&n>=ENF_.fabrica.nivel){
    if(!alijoGasta(A,ENF_.fabrica.cuesta)){if(A.ultimo!==j)avisa({t:"nohay",j:j.id,por:"falta"});return;}
    alijoUltimo(A,j);
    // sacado: si lo guarda en el alijo no se le paga de nuevo. Lo que no le quepa vuelve al alijo (ciclo-red.js)
    for(const [id,q] of Object.entries(enfFabrica(A))){A.sacado+=alijoXP(id,q);avisa({t:"saca",j:j.id,id,n:q,cart:[]});}
  }
}
// el caído despierta en el refugio
function enfermeriaTrae(j,vida){
  const s=j.st;
  j.caida=null;s.inmovil=s.arrastra=false;s.hp=hpMax(j.prog)*vida;s.invuln=2;s.sta=100;s.exh=false;
  torreSuelta(s);pmPoner(s,PMR.pasos[0].a);
}
