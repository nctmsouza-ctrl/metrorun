/* Metrorunners · js/juego/luz-vista.js — a dónde va la luz al ganar la torre médica, en pantalla: el voto en el tablero de la torre, la torre a media luz, los focos de la avenida
   Pajaritos y la enfermería de PM-01 (con una linterna hasta que vuelve la corriente, y cómo se enciende). Las reglas están en avanzadas.js: en red las aplica el servidor.
   No crea luces de three nuevas: usa las cercanas del mapa (LS) y mueve la que la enfermería ya tenía. Solo navegador. Script clásico: va después de avanzadas-vista.js. */
"use strict";
torreLuz=()=>AVZ.on?AVZ.a.luz:"";
const pmLuz=()=>!AVZ.on||!!AVZ.a.enf; // la enfermería ya tiene corriente
const ENF_PRENDE=2.6,LUZV={osc:false,foco:null,prende:0,va:null,enf:null}; // osc: la torre está a media luz · foco: los de la avenida · prende: s que le quedan al parpadeo · enf: cómo es la luz de la enfermería con corriente

/* ---- el voto: E y Q en el tablero de la torre, y una cajita que dice qué da cada lado ---- */
const LUZ_DA={torre:["TORRE","Queda con luz y aire limpio. Adentro, el filtro se llena."],avenida:["AVENIDA","Pajaritos iluminada de noche y con menos Pesadillas. La torre queda a media luz."]};
AVZ.usos.push({x:AVZ.C.tablero.x,y:0.17,z:AVZ.C.tablero.z,r:2.4,propia:true,txt:"LUZ A LA TORRE   ·   Q · LUZ A LA AVENIDA",si:()=>avzVota(AVZ.a),fn:()=>luzVota("torre"),alt:()=>luzVota("avenida")});
function luzVota(id){
  if(enRed){misionPide("torre","voto",id);return;}
  const r=avanzadaUsar(AVZ.a,players[0],"voto",id);if(typeof r==="string")avzNo(r);else avzContar(r);
}
const votoEl=document.createElement("div");votoEl.id="votoLuz";votoEl.className="votoSala";votoEl.hidden=true;
votoEl.innerHTML='<h3>ALCANZA PARA UN SOLO LADO</h3>'+LUZ_LADOS.map(k=>'<p data-k="'+k+'"><b>'+LUZ_DA[k][0]+'</b><span>'+LUZ_DA[k][1]+'</span></p>').join("")+'<small></small>';
stage.append(votoEl);
const votoTit=Object.fromEntries(LUZ_LADOS.map(k=>[k,votoEl.querySelector(`[data-k=${k}] b`)])),votoNota=votoEl.querySelector("small");
function votoPanel(){
  const a=AVZ.a,C=AVZ.C,ver=AVZ.on&&avzVota(a)&&escenas.current==="superficie"&&st.y<4&&Math.hypot(st.x-C.tablero.x,st.z-C.tablero.z)<7;
  if(votoEl.hidden===ver){votoEl.hidden=!ver;if(ver&&rubenCampana())rubenDice("voto_luz");}
  if(!ver)return;
  const V=[...a.votos.values()],n=enRed?red.jugadores.length:1;
  for(const k of LUZ_LADOS){const q=V.filter(v=>v===k).length;wT(votoTit[k],LUZ_DA[k][0]+(n>1&&q?" · "+q:""));}
  wT(votoNota,n<2?"SE ELIGE UNA SOLA VEZ":V.length?"VOTARON "+V.length+" DE "+n+" · "+Math.ceil(a.votoT)+" S":"VOTA TODA LA SALA, UNA SOLA VEZ · SI EMPATAN, DECIDE "+misNombre(red.jugadores[0].id));
}
// lo que pasó con la luz (lo llama avzContar). Devuelve true si hay que guardar
function luzSuceso(e){
  if(e.t==="voto"){
    if(enRed&&e.j!==red.id){if(e.primero)toast(misNombre(e.j)+" VOTÓ POR DÓNDE VA LA LUZ · VOTA EN EL TABLERO DE LA TORRE","#ffe2a8",true);}
    else if(enRed)toast("VOTASTE · LUZ A LA "+LUZ_DA[e.id][0],"#9dffc9",true);
    return false;
  }
  if(e.t==="luz"){avzBajo("clang",AVZ.C.tablero,90);avzBajo("zumbido",AVZ.C.tablero,90,1.6);toast("LUZ A LA "+LUZ_DA[e.id][0]+(e.id==="torre"?" · ADENTRO EL AIRE ES LIMPIO":" · DE NOCHE VAN A VENIR MENOS"),"#83ffd7",true);rubenAsigna();}
  else LUZV.prende=ENF_PRENDE; // enfermeria: quien esté en la calle la ve encenderse cuando baje
  return true;
}

/* ---- focos en los pilares del mall, sobre la avenida: prenden de noche ---- */
function luzFocos(){
  const g=new THREE.Group(),fi=new THREE.MeshStandardMaterial({color:0x33373a,roughness:0.7,metalness:0.4}),luz=new THREE.MeshBasicMaterial({color:0x2a2620}),L=[],h=[];
  for(const z of LUZ_.avenida.faroles){
    const caja=(w,a,d,x,y,m,rz=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,a,d),m);o.position.set(x,y,z);o.rotation.z=rz;g.add(o);return o;};
    caja(0.12,0.5,0.3,-14.42,6.05,fi);caja(1.15,0.07,0.07,-13.85,6.3,fi,0.3);caja(0.5,0.14,0.42,-13.2,6.46,fi,-0.35);caja(0.42,0.03,0.34,-13.23,6.37,luz,-0.35);
    const o=glow(0xffd9a0,3,2.4,0.55);o.position.set(-13.1,6.3,z);g.add(o);h.push(o);
    const l={x:-9,y:6.2,z,col:0xffd9a0,k:0.95,off:true};LS.push(l);L.push(l);
  }
  scene.add(g);return{g,luz,L,h,on:null};
}
function luzAvenida(){
  const si=torreLuz()==="avenida";if(!si&&!LUZV.foco)return;
  const F=LUZV.foco||(LUZV.foco=luzFocos()),on=si&&pesNoche()>0.35;
  F.g.visible=si&&escenas.current==="superficie";
  if(F.on===on)return;F.on=on;
  F.luz.color.setHex(on?0xffe6bc:0x2a2620);for(const l of F.L)l.off=!on;for(const o of F.h)o.visible=on;
}

/* ---- la enfermería de PM-01 ---- */
function enfLinterna(l){ // parada en el piso, junto a la segunda camilla
  const g=new THREE.Group(),cil=(r,h,y,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14),m);o.position.y=y;g.add(o);};
  cil(0.03,0.2,0.1,new THREE.MeshStandardMaterial({color:0x2a2c2d,roughness:0.6,metalness:0.4}));cil(0.045,0.05,0.22,new THREE.MeshStandardMaterial({color:0x8a2b22,roughness:0.6}));cil(0.038,0.006,0.248,new THREE.MeshBasicMaterial({color:0xffe2b0}));
  g.position.set(54,l.position.y-3.2+0.013,-66.6);l.parent.add(g);return g;
}
function enfLuz(dt){
  const G=window.ZONAS_NIVEL?.enfermeria,l=G?.luz;if(!l||escenas.current==="superficie")return;
  const E=LUZV.enf||(LUZV.enf={p:l.position.clone(),d:l.distance,col:l.color.clone(),lin:enfLinterna(l)});
  let con=pmLuz();
  if(LUZV.prende>0){
    if(LUZV.prende===ENF_PRENDE)sfxEn("clang",E.p,40);
    LUZV.prende-=dt;const t=LUZV.prende;con=t<0.5||Math.sin(t*41)+Math.sin(t*17)>0.7;
    if(con!==LUZV.va&&t>0.5)sfxEn("chispa",E.p,40,0.5);
    if(t<=0){
      if(oficioEsta("medica"))oficioDice("medica",OFI_.medica.conLuz);
      if(rubenCampana())rubenDice("luz_vuelta");rubenAsigna();
    }
  }
  if(con!==LUZV.va){LUZV.va=con;E.lin.visible=!con;l.distance=con?E.d:9;
    if(con){l.position.copy(E.p);l.color.copy(E.col);}else{l.position.set(54,E.p.y-2.4,-66.6);l.color.setHex(0xffc27a);}}
  l.intensity=G.base*(con?1+0.3*Math.max(0,G.va||0):0.5);
}

/* ---- probarlo sin hacer la torre: ?mision=voto, jugando solo. Parte al lado del tablero con la torre recién ganada y no toca la partida guardada
   ?mision=cortina: adentro, frente a la esquina, con todo repuesto: faltan las tres cortinas, y al cerrarlas llega El Ariete ---- */
const luzPrueba=()=>new URLSearchParams(location.search).get("mision");
const luzPide=()=>["voto","cortina"].includes(luzPrueba());
function luzProbar(){
  if(enRed||!started)return;
  const a=AVZ.a,C=AVZ.C;avanzadaCalmar(a);
  if(luzPrueba()==="cortina"){for(const q of [...C.fusibles,...C.baterias])a.hechos[q.id]=true;const Q=CTN_Q.sur,p=ctnPunto(Q,Q.agarra[0],-3);respawnAt(p.x,0.17,p.z,Q.giro+Math.PI);return;}
  Object.assign(a,{fase:2,vencido:true,luz:"",enf:false});avanzadaSegura(a);
  for(const e of enemies.slice())if(e.ari)removeEnemy(e);
  AVZ.luz=9999;avzLuzHasta(9999);respawnAt(C.tablero.x,0.17,C.tablero.z,st.face);
}

/* ---- un cuadro (lo llama updAvanzadas) ---- */
function updLuz(dt){
  const osc=torreLuz()==="avenida";
  if(osc!==LUZV.osc){LUZV.osc=osc;if(AVZ.a.fase===2){AVZ.luz=9999;avzLuzHasta(osc?-1:9999);}}
  votoPanel();luzAvenida();enfLuz(dt);
}
