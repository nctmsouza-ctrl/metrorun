/* Metrorunners · js/juego/piezas-vista.js — las piezas con nombre en pantalla: en su lugar, en las manos de quien la lleva, botadas en el camino y puestas en PM-01;
   los avisos, lo que dice quien la pidió por radio (escrito) y las marcas del mapa. Las reglas están en piezas.js: en red las aplica el servidor.
   Solo navegador. Script clásico: va después de zonas-vista.js. */
"use strict";
const PZV={bulto:null,manos:{},L:[],suelo:null,puestas:{}};
const pzKilos=()=>pzLleva(players[0])?.kg||0;
const pzId=D=>D&&(D===EV_RODETE?D.id:D===CN_.zapata.peso?ZAP_.id:Object.keys(PZA_.lista).find(id=>PZA_.lista[id]===D)||[...PEN_.lista,...Object.values(ENC_.lista).flat()].find(q=>q.peso===D)?.id); // el cajón de un pendiente se llama como su dueño, y el bidón, como su encargo
const pzFicha=id=>id===EV_RODETE.id?EV_RODETE:id===ZAP_.id?ZAP_:PZA_.lista[id]||(pendDe(id)||encPorId(id)).peso;
function piezaMalla(id,manos){
  if(!PZA_.lista[id])return pendDe(id)?pendMalla(pendDe(id).cosa):encMalla(id);
  const D=PZA_.lista[id],n="prop_"+D.prop,o=new THREE.Mesh(...(hasModel(n)?muebleGLB(n):[new THREE.BoxGeometry(0.6,0.4,0.4).translate(0,0.2,0),matPiel()]));
  o.castShadow=o.receiveShadow=true;if(D.prop==="autoclave")zcManometro(o,manos);return o;
}
// instalada: sola, sobre su mesita o colgada del techo
function pzPuesta(id,D){
  const g=new THREE.Group();
  const o=piezaMalla(id);g.add(o);zvPon(g,o,{prop:D.prop,lista:true});g.userData.prende=nvAnda(o,D.prop); // queda andando
  pzpMesa(g,D);
  return g;
}
// lo que va en las manos, con su frente hacia quien la lleva (así, al dejarla contra el muro, no hay que darla vuelta): la malla cuelga "baja" m más abajo para que no tape la cara
function pzMano(id){if(id===EV_RODETE.id)return EV.mano();if(id===ZAP_.id)return zapataMano();const D=pzFicha(id),m=new THREE.Group(),o=piezaMalla(id,true);const g=PZA_.lista[id]?1:-1;o.position.y=-D.baja;if(g>0)o.rotation.y=Math.PI;m.add(o);return{malla:m,asa:[D.asa[0],D.asa[1]-D.baja,g*(D.asa[2]||0)],radio:D.asa[3]};}
const pzMio=id=>id===EV_RODETE.id?EV.manos:id===ZAP_.id?zapataMia():PZV.manos[id]||(PZV.manos[id]={tp:pzMano(id),fp:pzMano(id)});
// lo que alguien lleva y se levanta con las manos: además de lo de pzLleva, el rodete de la Cámara 3 (estanque-vista.js)
const pzCarga=(j,id)=>pzLleva(j)||(EV.on&&EV.e.lleva.has(id)?EV_RODETE:null);
const pzFP=()=>{const D=pzCarga(players[0],0);return D===HER_.peso?herFP():D?pzMio(pzId(D)).fp:pzpFP()||derFP();};
// la que lleva un compañero (misiones-red.js)
function pzBulto(o){const D=pzCarga(o,o.id);pzpCambia(o,D);if(pzpDe(v=>v.o===o&&v.espera))return null;if(!D)return pzpBulto(o)||derTP(DEV.va.get(o.K));if(D===HER_.peso)return herBulto(o);const id=pzId(D),M=o.piezas||(o.piezas={});return M[id]||(M[id]=pzMano(id));}
// E sin nada cerca: la deja en el suelo (doUse)
function pzSoltar(){if(herSuelta())return true;if(!pzLleva(players[0]))return false;if(pendCarga(players[0]))pendHace("deja");else if(encCarga(players[0]))encHace("deja","mecanico");else if(zapLleva(players[0]))conHace("deja");else zonaHace("deja");return true;}
function pzToma(id){if(pzOcupado(players[0])){toast("TIENES LAS MANOS OCUPADAS","#ffb347",true);return;}zonaHace("toma",id);}
function piezasInstalar(){ // una vez, después de zonasInstalar
  const p=()=>ZONV.p,A=()=>ciclo.alijo,D0=escenas.get("metro-pm01").interactables,en=(que,id)=>!!pzLugar(p(),que,id);
  for(const id in PZA_.lista){
    const D=PZA_.lista[id],E={txt:"LEVANTAR "+D.la.toUpperCase()+" · "+D.kg+" KG",fn:()=>pzToma(id)},de=()=>pzPaso(p())?.pieza===id&&!!p().z;
    D.lugares.forEach((q,i)=>{
      const v=zonaPunto({...q,prop:D.prop,lista:true}),n=D.lugares.length>1?pzhNace():null,u={x:q.x,y:q.y+0.3,z:q.z,r:PZA_.r,height:2.2,propia:true,mision:true};
      PZV.L.push({id,i,v,n});
      USE.push({...u,...E,si:()=>de()&&!st.pm&&p().z.e===0&&p().z.l===i});
      if(n)USE.push({...u,txt:"LEER EL CARTÓN",si:()=>de()&&!st.pm&&en("mira",String(i)),fn:()=>zonaHace("mira",String(i))});
    });
    // botada: el punto de uso sigue a la pieza
    const s=()=>de()&&p().z.e===2?p().z:null,U=pm=>({get x(){return s()?.x??1e6;},get y(){return (s()?.y??0)+0.3;},get z(){return s()?.z??1e6;},r:PZA_.r,height:2.2,propia:true,mision:true,...E,si:()=>!!s()&&!!s().pm===pm});
    USE.push(U(false));D0.push(U(true));
    const B=pzDonde(id);D0.push({x:B.x,y:B.y,z:B.z,r:B.r,height:2.5,propia:true,mision:true,txt:"INSTALAR "+D.la.toUpperCase(),si:()=>pzLleva(players[0])===D,fn:()=>zonaHace("instala")});
    // puesta en su zona
    const o=PZV.puestas[id]=pzPuesta(id,D),[x,y,z,g]=D.puesta;o.position.set(x,y,z);o.rotation.y=g;o.visible=false;escenas.metroScene.add(o);
  }
  nivelesCosas();pzpInstalar();
  PZV.suelo=Object.fromEntries(Object.keys(PZA_.lista).map(id=>[id,[scene,escenas.metroScene].map(S=>{const o=piezaMalla(id);o.visible=false;S.add(o);return o;})]));
}
// lo que pasó con una pieza; true si era de aquí (la llama zonaSuceso)
function pzSuceso(e,M){
  if(!["levanta","suelta","mira","instala"].includes(e.t))return false;
  const D=PZA_.lista[e.id],s=M.pasos.find(q=>q.pieza===e.id);
  if(e.t==="levanta"){if(!pzpSuena(e))sfx("clang");if(e.mio)pzpDice("LLEVAS "+D.la.toUpperCase()+(D.aire?" · A SU LADO NO GASTAS FILTRO":"")+" · E PARA SOLTARLA","#83ffd7");if(e.primera)zonaDice(M,s.dice);}
  else if(e.t==="suelta"){if(!pzpSuena(e))sfx("clava");if(e.mio)pzpDice("DEJASTE "+D.la.toUpperCase()+" EN EL SUELO","#e8dcc0");else toast("QUEDÓ EN EL SUELO: "+D.nombre,"#ffb347",true);}
  else if(e.t==="mira"){sfx("radio");zonaDice(M,(s.nada+D.lugares[e.l].en+".").replace(/ a el /," al "));toast("ESTÁ EN: "+D.lugares[e.l].nombre,"#83ffd7",true);}
  else{sfx("recoge");if(s.puesta)enMetro(players[0])?radioContesta(s.puesta,"#d8cfae",OFI_[M.de].nombre.toUpperCase()):zonaDice(M,s.puesta);toast(e.fria?"LLEGÓ FRÍA · AL ALIJO: "+nombreDe(D.fria.da).toUpperCase():e.fria===false?"INSTALADO: "+D.nombre+" · LLEGÓ TIBIA":"INSTALADO: "+D.nombre,"#83ffd7",true);if(!enRed){inventario.refrescar();cicloGuardar();}}
  return true;
}
// los puntos que faltan en el mapa
function pzMarcas(){
  const D=pzDe(ZONV.p);if(!D)return[];
  const z=D.s;
  if(z.e===1||z.e===2&&z.pm)return[{...tabPm(),nombre:pzDonde(z.id).a+", EN PM-01"}];
  if(z.e===2)return[{x:z.x,z:z.z,nombre:D.nombre}];
  return z.v?[D.lugares[z.l]]:D.lugares.map(q=>({...q,nombre:q.nombre+" ?"}));
}
// un cuadro (la llama updZonasPM)
function updTraidas(dt){
  pzpCambia(null,pzCarga(players[0],0));updPone(dt);pzpAnota();pzpAvisa();
  const p=ZONV.p,z=pzPaso(p)?p.z:null,D=pzCarga(players[0],0),pz=ciclo.alijo.pz||{};
  PZV.bulto=pzpMio()?.espera?null:!D||st.inmovil?pzpMio()?.B||derTP(derMia()):D===HER_.peso?herBulto():pzMio(pzId(D)).tp;
  if(PZV.bulto&&CUERPO.bulto!==PZV.bulto||!PZV.bulto&&(CUERPO.bulto?.barra||CUERPO.bulto===HERV.manos.yo||CUERPO.bulto===EV.manos?.tp||CUERPO.bulto&&CUERPO.bulto===ZAPV.manos?.tp||Object.values(PZV.manos).some(q=>q.tp===CUERPO.bulto)))cargarBulto(CUERPO,null);
  for(const q of PZV.L){
    const mia=!!z&&z.id===q.id&&z.e===0;
    q.v.g.visible=mia&&z.l===q.i;if(q.n)pzhVe(q.n,q.id,q.i,z);
  }
  for(const id in PZV.suelo)PZV.suelo[id].forEach((o,k)=>{o.visible=!!z&&z.id===id&&z.e===2&&!!z.pm===!!k&&!pzpAire(id);if(o.visible){o.position.set(z.x,z.y,z.z);o.rotation.y=z.g||0;}});
  for(const id in PZV.puestas)PZV.puestas[id].visible=pzpLista(id);
  if(EV.p)EV.p.puesto.visible=EV.e.fase>0&&!pzpAire(EV_RODETE.id);
}
