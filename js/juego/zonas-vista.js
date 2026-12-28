/* Metrorunners · js/juego/zonas-vista.js — las misiones de las zonas en pantalla: lo que hay en cada punto, lo que dicen por radio (escrito), las marcas del mapa
   y cómo cambia cada zona de PM-01 al subir de nivel (las piezas las arma metro-niveles.js). Las reglas están en zonas.js: en red las aplica el servidor.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ZONV={p:nuevaZona(),g:{},pita:0,d:nuevoDescanso(),da:{ // qué se gana con el nivel que sigue, para la lista de quien lo pide
  enfermeria:n=>["cura toda la vida y fabrica botiquines","cura la infección y levanta a un caído"][n]+"; el filtro dura más",taller:n=>["fabrica munición","pone miras, cargadores y silenciadores"][n],
  anden:n=>"el tren trae más y vuelve en "+ZON_.anden.espera[n+1]/60+" min",habitaciones:n=>"tras descansar, el filtro se gasta "+Math.round((1-ZON_.habitaciones.aire[n+1])*100)+" % menos por "+ZON_.habitaciones.dura[n+1]/60+" min"}}; // d: mi descanso · g: "zona:índice:punto" -> {g, luz}
const zonaDice=(M,frase,urge)=>radio(frase,frase,urge?"#ff5060":"#d8cfae",OFI_[M.de].nombre.toUpperCase());
function zonaHace(que,id){
  if(enRed){misionPide("zona",que,id);return;}
  const r=zonaUsar(ZONV.p,ciclo.alijo,players[0],que,id);if(r)zonaSuceso({...r,mio:true});
}
// lo que hay en un punto de una misión, con un resplandor ámbar; oculto hasta que toque. El farol que lo señala, en farol-mision-vista.js
function zonaPunto(q){
  let alto=1.45;const g=new THREE.Group(),caja=q.prop==="cajaevidencias",[geo,mat]=!caja&&hasModel("prop_"+q.prop)?muebleGLB("prop_"+q.prop):[];
  if(caja)g.userData.viva={c:zvCaja(g),va:zvCajaVa};
  if(geo){const o=new THREE.Mesh(geo,mat);o.castShadow=o.receiveShadow=true;o.scale.setScalar(q.esc||1);o.position.y=q.sobre||0;g.add(o);if(q.prop==="autoclave")g.userData.aguja=zcManometro(o);zvPon(g,o,q);geo.computeBoundingBox();alto=Math.max(alto,geo.boundingBox.max.y*(q.esc||1)+(q.sobre||0)+0.12);}
  const luz=new THREE.Group();luz.position.set(0,alto,0);g.add(luz);
  // el mismo resplandor de los muebles de saqueo, pero ámbar: se nota desde la puerta, también de noche
  const halo=new THREE.Sprite(ZONV.halo||(ZONV.halo=new THREE.SpriteMaterial({map:glowTex,color:0xffb040,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.3,fog:false})));halo.scale.setScalar(1.1);luz.add(halo);
  g.position.set(q.x,q.y,q.z);g.rotation.y=q.giro||0;g.visible=false;scene.add(g);return{g,luz};
}
function zonasInstalar(){ // una vez, al crear las escenas
  const p=()=>ZONV.p,pon=(k,q,m,paso,que,id,txt)=>{
    ZONV.g[k]={...zonaPunto(q),m,paso,id,fin:que==="prende"};
    USE.push({x:q.x,y:q.y+0.3,z:q.z,r:2,height:2.2,propia:true,mision:true,txt,si:()=>p().m===m&&p().paso===paso&&!st.pm&&!!zonaLugar(p(),ciclo.alijo,que,id),fn:()=>zonaHace(que,id)});
    // lo que se prende al final está ahí desde el principio: el que llega antes ve qué le falta (Nacho nombra el generador del teatro al dar la misión)
    if(que==="prende")USE.push({x:q.x,y:q.y+0.3,z:q.z,r:2,height:2.2,propia:true,mision:true,aviso:true,get txt(){return "TODAVÍA NO: FALTA "+zonaFaltan().map(k=>k.nombre).join(", ");},si:()=>p().m===m&&p().paso<paso&&!st.pm,fn(){}});
  };
  for(const z in ZON_.misiones)ZON_.misiones[z].forEach((M,i)=>M.pasos.forEach((s,n)=>{
    const m=z+":"+i;
    if(s.t==="junta")for(const q of s.que)pon(m+":"+q.id,q,m,n,"toma",q.id,"TOMAR · "+q.nombre);
    else if(s.t==="aguanta"){pon(m+":"+n,s,m,n,"prende",undefined,s.nombre);ZONV.g[m+":"+n].queda=!!s.queda;}
  }));
  const D=escenas.get("metro-pm01").interactables,H=ZON_.habitaciones,A=()=>ciclo.alijo;
  for(const [x,z] of H.camas)D.push({x,y:H.y+0.3,z,r:H.r,height:2.5,propia:true,si:()=>ciclo.on&&!red.duelo,fn:zonaDuerme,
    get txt(){return "DESCANSAR · EL FILTRO DURA MÁS POR "+zonaDe(A(),"habitaciones","dura")/60+" MIN";}});
}
function zonaDuerme(){
  descansa(ZONV.d,ciclo.alijo);sfx("interact");
  toast("DESCANSASTE · EL FILTRO SE GASTA "+Math.round((1-ZONV.d.k)*100)+" % MÁS LENTO","#83ffd7",true);
}
const zonaLlega=da=>Object.keys(da).length?nombreDe(da).toUpperCase():"EL ALIJO ESTÁ LLENO";
function zonaSuceso(e){
  if(e.t==="manda"||e.t==="tren"){
    sfx(e.t==="manda"?"clang":"recoge");
    if(e.t==="manda"){const t="Vuelvo en "+Math.round(zonaDe(ciclo.alijo,"anden","espera")/60)+" minutos. No me esperen parados.";radio(t,t,"#d8cfae",OFI_.maquinista.nombre.toUpperCase());}
    else toast("VOLVIÓ EL TREN · "+zonaLlega(e.da),"#83ffd7",true);
    if(!enRed){inventario.refrescar();cicloGuardar();}
    return;
  }
  if(e.pieza||e.t==="instala")pzPone(e.pieza||e.id,e);
  const M=zonaMis(e.m),s=M.pasos;if(pzSuceso(e,M)||zmSuceso(e))return;
  if(e.t==="acepta"){sfx("radio");enMetro(players[0])?radioContesta(M.pide,"#d8cfae",OFI_[M.de].nombre.toUpperCase()):zonaDice(M,M.pide);toast("MISIÓN · "+M.nombre.toUpperCase(),"#83ffd7",true);}
  else if(e.t==="toma"){
    const P=s.find(q=>q.t==="junta"&&q.que.some(k=>k.id===e.id));sfx("recoge");
    toast(P.que.find(k=>k.id===e.id).nombre+" · "+e.n+" DE "+e.de,"#83ffd7",true);if(e.todo)zonaDice(M,P.dice);
  }else if(e.t==="prende"){{const a=s.find(q=>q.t==="aguanta");sfxEn("clang",a,45);zonaDice(M,a.dice,true);}}
  else if(e.t==="apaga")toast("SE APAGÓ · PRÉNDELO DE NUEVO","#ffb347",true);
  else if(e.t==="listo"){sfx("recoge");zonaDice(M,s.find(q=>q.t==="aguanta").listo);}
  else if(e.t==="cumple"){
    sfx("recoge");enMetro(players[0])?radioContesta(M.fin,"#d8cfae",OFI_[M.de].nombre.toUpperCase()):zonaDice(M,M.fin);toast("MISIÓN CUMPLIDA · +"+ZON_.xp+" XP · "+(M.sube?(/^habitaciones/.test(e.m)?"SUBIERON ":"SUBIÓ ")+TAB_ZONA[e.m.split(":")[0]].toUpperCase()+" A NIVEL "+(+e.m.split(":")[1]+2):"YA SE PUEDE MEJORAR LA ZONA"),"#83ffd7",true);addXP(ZON_.xp);
    if(!enRed){inventario.refrescar();cicloGuardar();}
  }
}
// al hablarle a alguien: true si era para entregarle la misión
function zonaEntrega(o){const M=zonaVuelve(ZONV.p);if(!M||M.de!==o)return false;zonaHace("entrega");return true;}
// la línea de una misión en la lista de quien la pide
function zonaLinea(m){
  const M=zonaMis(m),[z,n]=m.split(":"),va=ZONV.p.m===m;
  return{cost:{},puede:!va,nombre:"Misión · "+M.nombre,nota:va?"En curso: mira el mapa":"Sube "+TAB_ZONA[z]+" a nivel "+(+n+2)+": "+ZONV.da[z](+n),hacer(){closeBackpack();zonaHace("acepta",m);}};
}
// lo que se agrega arriba en la lista de esa persona: sus misiones y lo que se le puede pedir
function zonaLineas(o){
  const A=ciclo.alijo,L=zonasPide(A,o).map(zonaLinea);
  if(o==="maquinista"){
    const c=ZON_.anden.pide,va=A.viaje>0;
    L.push({cost:va?{}:c,hay:id=>A.stock[id]||0,puede:!va&&Object.entries(c).every(([id,q])=>(A.stock[id]||0)>=q),nombre:va?"El tren anda afuera":"Mandar el tren",
      nota:va?"Vuelve en "+Math.ceil(A.viaje/60)+" min":"Trae "+nombreDe(zonaDe(A,"anden","trae")),hacer(){zonaHace("manda");}});
  }
  return L;
}
// los puntos que faltan
function zonaFaltan(){
  const s=zonaPasoDe(ZONV.p);if(!s)return[];
  return s.modo==="fusible"&&ZONV.p.q?.f?[s,s.tablero]:s.t==="trae"?pzMarcas():s.t==="junta"?s.que.filter(q=>!ZONV.p.h[q.id]):[s];
}
function zonaMapa(c,X,Z,grande){
  if(red.duelo)return;const toca=mapaToca("z:"+(ZONV.p.m||"").split(":")[0]);
  for(const q of zonaFaltan()){
    const x=X(q.x),z=Z(q.z);(toca?mapaMeta:mapaOtra)(c,x,z,grande?1.7:1);
    if(grande){c.fillStyle=toca?MAPA.ocre:MAPA.papel;const t=(toca?"AHORA · ":"")+q.nombre;c.strokeText(t,x,z-14);c.fillText(t,x,z-14);c.fillStyle=MAPA.papel;}
  }
}
// un cuadro (lo llama el bucle)
function updZonasPM(dt){
  if(!started)return;const p=ZONV.p,t=performance.now()/1000;
  if(!enRed&&!paused){zonaDon(ciclo.alijo,CON.p.fase);if(EV.on)estanqueDon(ciclo.alijo,EV.e);lineaDon(ciclo.alijo,LIN.p);senalDon(ciclo.alijo,SEN.p);for(const e of [...zonaPaso(p,dt,players,ciclo.alijo),...zonasReloj(p,ciclo.alijo,dt)])zonaSuceso({...e,mio:true});}
  st.descanso=descansoPaso(ZONV.d,!paused||enRed?dt:0,ciclo.on&&!st.pm);st.filtro=enfFiltro(ciclo.alijo)/(armTraje(ARMI,"tela")?TAL_.tela.filtro:1);
  for(const k in ZONV.g){
    const o=ZONV.g[k],ve=o.m===p.m&&(o.paso===p.paso||o.fin&&(p.paso<o.paso||o.queda&&p.paso===o.paso+1))&&!(o.id&&p.h[o.id]);o.g.visible=ve;
    if(ve)o.luz.visible=o.paso===p.paso&&(!p.on||t%0.4<0.2);
  }
  updTraidas(dt);updModos(dt,t);updFarolMision(dt);
  const s=zonaPasoDe(p);
  if(s&&p.on&&!st.pm&&(ZONV.pita-=dt)<0){ZONV.pita=1.6;audEn(s,45,v=>tone(70,58,1.2,"sawtooth",0.035*v));}
  const G=window.ZONAS_NIVEL;if(!G)return;
  for(const z in G){
    const n=SALAS[z]?zonaNivel(ciclo.alijo,z):0;if(G[z].va===n)continue;G[z].va=n;
    G[z].g.forEach((g,i)=>g.visible=n>i);if(G[z].luz)G[z].luz.intensity=G[z].base*(1+0.3*n);
  }
}
