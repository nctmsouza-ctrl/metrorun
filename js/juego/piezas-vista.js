/* Metrorunners · js/juego/piezas-vista.js — las piezas con nombre en pantalla: en su lugar, en las manos de quien la lleva, botadas en el camino y puestas en PM-01;
   los avisos, lo que dice quien la pidió por radio (escrito) y las marcas del mapa. Las reglas están en piezas.js: en red las aplica el servidor.
   Solo navegador. Script clásico: va después de zonas-vista.js. */
"use strict";
const PZV={bulto:null,manos:{},L:[],suelo:null,puestas:{}};
const pzKilos=()=>pzLleva(players[0])?.kg||0;
const pzId=D=>D&&(Object.keys(PZA_.lista).find(id=>PZA_.lista[id]===D)||[...PEN_.lista,...Object.values(ENC_.lista).flat()].find(q=>q.peso===D)?.id); // el cajón de un pendiente se llama como su dueño, y el bidón, como su encargo
const pzFicha=id=>PZA_.lista[id]||(pendDe(id)||encPorId(id)).peso;
function piezaMalla(id,manos){
  if(!PZA_.lista[id])return pendDe(id)?pendMalla(pendDe(id).cosa):encMalla(id);
  const D=PZA_.lista[id],n="prop_"+D.prop,o=new THREE.Mesh(...(hasModel(n)?muebleGLB(n):[new THREE.BoxGeometry(0.6,0.4,0.4).translate(0,0.2,0),matPiel()]));
  o.castShadow=o.receiveShadow=true;if(D.prop==="autoclave")zcManometro(o,manos);return o;
}
// instalada: sola, sobre su mesita o colgada del techo
function pzPuesta(id,D){
  const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0x8f979b,metalness:0.55,roughness:0.5}),fierro=(w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);};
  const o=piezaMalla(id);g.add(o);zvPon(g,o,{prop:D.prop,lista:true});nvAnda(o,D.prop); // queda andando
  if(D.mesa){fierro(0.72,0.03,0.52,0,-0.015,0);fierro(0.66,0.02,0.46,0,-D.mesa+0.2,0);for(const x of[-0.33,0.33])for(const z of[-0.23,0.23])fierro(0.03,D.mesa,0.03,x,-D.mesa/2,z);}
  if(D.cuelga)fierro(0.04,D.cuelga,0.04,-0.17,0.49+D.cuelga/2,0);
  return g;
}
// lo que va en las manos: la malla cuelga "baja" m más abajo para que no tape la cara
function pzMano(id){const D=pzFicha(id),m=new THREE.Group(),o=piezaMalla(id,true);o.position.y=-D.baja;m.add(o);return{malla:m,asa:[D.asa[0],D.asa[1]-D.baja,-(D.asa[2]||0)],radio:D.asa[3]};}
const pzMio=id=>PZV.manos[id]||(PZV.manos[id]={tp:pzMano(id),fp:pzMano(id)});
const pzFP=()=>{const D=pzLleva(players[0]);return D===HER_.peso?herFP():D?pzMio(pzId(D)).fp:null;};
// la que lleva un compañero (misiones-red.js)
function pzBulto(o){const D=pzLleva(o);if(!D)return null;if(D===HER_.peso)return herBulto(o);const id=pzId(D),M=o.piezas||(o.piezas={});return M[id]||(M[id]=pzMano(id));}
// E sin nada cerca: la deja en el suelo (doUse)
function pzSoltar(){if(herSuelta())return true;if(!pzLleva(players[0]))return false;if(pendCarga(players[0]))pendHace("deja");else if(encCarga(players[0]))encHace("deja","mecanico");else zonaHace("deja");return true;}
function pzToma(id){if(pzOcupado(players[0])){toast("TIENES LAS MANOS OCUPADAS","#ffb347",true);return;}zonaHace("toma",id);}
function piezasInstalar(){ // una vez, después de zonasInstalar
  const p=()=>ZONV.p,A=()=>ciclo.alijo,D0=escenas.get("metro-pm01").interactables,en=(que,id)=>!!pzLugar(p(),que,id);
  for(const id in PZA_.lista){
    const D=PZA_.lista[id],E={txt:"LEVANTAR "+D.la.toUpperCase()+" · "+D.kg+" KG",fn:()=>pzToma(id)},de=()=>pzPaso(p())?.pieza===id&&!!p().z;
    D.lugares.forEach((q,i)=>{
      const v=zonaPunto({...q,prop:D.prop,lista:true}),n=D.lugares.length>1?zonaPunto({...q,prop:PZA_.vacio}):null,u={x:q.x,y:q.y+0.3,z:q.z,r:PZA_.r,height:2.2,propia:true,mision:true};
      PZV.L.push({id,i,v,n});
      USE.push({...u,...E,si:()=>de()&&!st.pm&&p().z.e===0&&p().z.l===i});
      if(n)USE.push({...u,txt:"LEER EL PAPEL",si:()=>de()&&!st.pm&&en("mira",String(i)),fn:()=>zonaHace("mira",String(i))});
    });
    // botada: el punto de uso sigue a la pieza
    const s=()=>de()&&p().z.e===2?p().z:null,U=pm=>({get x(){return s()?.x??1e6;},get y(){return (s()?.y??0)+0.3;},get z(){return s()?.z??1e6;},r:PZA_.r,height:2.2,propia:true,mision:true,...E,si:()=>!!s()&&!!s().pm===pm});
    USE.push(U(false));D0.push(U(true));
    const B=pzDonde(id);D0.push({x:B.x,y:B.y,z:B.z,r:B.r,height:2.5,propia:true,mision:true,txt:"INSTALAR "+D.la.toUpperCase(),si:()=>pzLleva(players[0])===D,fn:()=>zonaHace("instala")});
    // puesta en su zona
    const o=PZV.puestas[id]=pzPuesta(id,D),[x,y,z,g]=D.puesta;o.position.set(x,y,z);o.rotation.y=g;o.visible=false;escenas.metroScene.add(o);
  }
  nivelesCosas();
  PZV.suelo=Object.fromEntries(Object.keys(PZA_.lista).map(id=>[id,[scene,escenas.metroScene].map(S=>{const o=piezaMalla(id);o.visible=false;S.add(o);return o;})]));
}
// lo que pasó con una pieza; true si era de aquí (la llama zonaSuceso)
function pzSuceso(e,M){
  if(!["levanta","suelta","mira","instala"].includes(e.t))return false;
  const D=PZA_.lista[e.id],s=M.pasos.find(q=>q.pieza===e.id);
  if(e.t==="levanta"){sfx("clang");if(e.mio)toast("LLEVAS "+D.la.toUpperCase()+(D.aire?" · A SU LADO NO GASTAS FILTRO":"")+" · E PARA SOLTARLA","#83ffd7",true);if(e.primera)zonaDice(M,s.dice);}
  else if(e.t==="suelta"){sfx("clava");toast((e.mio?"DEJASTE ":"QUEDÓ EN EL SUELO: ")+(e.mio?D.la.toUpperCase()+" EN EL SUELO":D.nombre),e.mio?"#e8dcc0":"#ffb347",true);}
  else if(e.t==="mira"){sfx("radio");zonaDice(M,s.nada+D.lugares[e.l].en+".");toast("ESTÁ EN: "+D.lugares[e.l].nombre,"#83ffd7",true);}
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
function updTraidas(){
  const p=ZONV.p,z=pzPaso(p)?p.z:null,D=pzLleva(players[0]),pz=ciclo.alijo.pz||{};
  PZV.bulto=!D||st.inmovil?null:D===HER_.peso?herBulto():pzMio(pzId(D)).tp;
  if(PZV.bulto&&CUERPO.bulto!==PZV.bulto||!PZV.bulto&&(CUERPO.bulto===HERV.manos.yo||Object.values(PZV.manos).some(q=>q.tp===CUERPO.bulto)))cargarBulto(CUERPO,null);
  for(const q of PZV.L){
    const mia=!!z&&z.id===q.id&&z.e===0;
    q.v.g.visible=mia&&z.l===q.i;if(q.n){q.n.g.visible=mia&&z.l!==q.i&&!z.v;}
  }
  for(const id in PZV.suelo)PZV.suelo[id].forEach((o,k)=>{o.visible=!!z&&z.id===id&&z.e===2&&!!z.pm===!!k;if(o.visible)o.position.set(z.x,z.y,z.z);});
  for(const id in PZV.puestas)PZV.puestas[id].visible=!!pz[id];
}
