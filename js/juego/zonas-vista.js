/* Metrorunners · js/juego/zonas-vista.js — las misiones de las zonas en pantalla: lo que hay en cada punto, lo que dicen por radio (escrito), las marcas del mapa
   y cómo cambia cada zona de PM-01 al subir de nivel (las piezas las arma metro-niveles.js). Las reglas están en zonas.js: en red las aplica el servidor.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ZONV={p:nuevaZona(),g:{},pita:0}; // g: "zona:índice:punto" -> {g, luz}
const zonaDice=(M,frase,urge)=>radio(frase,frase,urge?"#ff5060":"#d8cfae",OFI_[M.de].nombre.toUpperCase());
function zonaHace(que,id){
  if(enRed){misionPide("zona",que,id);return;}
  const r=zonaUsar(ZONV.p,ciclo.alijo,players[0],que,id);if(r)zonaSuceso({...r,mio:true});
}
function zonasInstalar(){ // una vez, al crear las escenas
  if(!escenas.metroBase.real)return;
  const p=()=>ZONV.p,pon=(k,q,m,paso,que,id,txt)=>{
    const g=new THREE.Group(),geo=hasModel("prop_"+q.prop)?glbGeometry("prop_"+q.prop):null;
    if(geo){const o=new THREE.Mesh(geo,matPiel(geo,false,1.5));o.castShadow=o.receiveShadow=true;g.add(o);}
    const luz=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.09,0.09),conMat(0x201408,0xffb040));luz.position.set(0,1.45,0);g.add(luz);
    g.position.set(q.x,q.y,q.z);g.rotation.y=q.giro||0;g.visible=false;scene.add(g);ZONV.g[k]={g,luz,m,paso,id};
    USE.push({x:q.x,y:q.y+0.3,z:q.z,r:2,height:2.2,propia:true,txt,si:()=>p().m===m&&p().paso===paso&&!st.pm&&!!zonaLugar(p(),ciclo.alijo,que,id),fn:()=>zonaHace(que,id)});
  };
  for(const z in ZON_.misiones)ZON_.misiones[z].forEach((M,i)=>M.pasos.forEach((s,n)=>{
    const m=z+":"+i;
    if(s.t==="junta")for(const q of s.que)pon(m+":"+q.id,q,m,n,"toma",q.id,"TOMAR · "+q.nombre);
    else pon(m+":"+n,s,m,n,"prende",undefined,s.nombre);
  }));
}
function zonaSuceso(e){
  const M=zonaMis(e.m),s=M.pasos;
  if(e.t==="acepta"){sfx("radio");zonaDice(M,M.pide);toast("MISIÓN · "+M.nombre.toUpperCase(),"#83ffd7",true);}
  else if(e.t==="toma"){
    const P=s.find(q=>q.t==="junta"&&q.que.some(k=>k.id===e.id));sfx("recoge");
    toast(P.que.find(k=>k.id===e.id).nombre+" · "+e.n+" DE "+e.de,"#83ffd7",true);if(e.todo)zonaDice(M,P.dice);
  }else if(e.t==="prende"){sfx("clang");zonaDice(M,s.find(q=>q.t==="aguanta").dice,true);}
  else if(e.t==="apaga")toast("SE APAGÓ · PRÉNDELO DE NUEVO","#ffb347",true);
  else if(e.t==="listo"){sfx("recoge");zonaDice(M,s.find(q=>q.t==="aguanta").listo);}
  else if(e.t==="cumple"){
    sfx("recoge");zonaDice(M,M.fin);toast("MISIÓN CUMPLIDA · +"+ZON_.xp+" XP · YA SE PUEDE MEJORAR LA ZONA","#83ffd7",true);addXP(ZON_.xp);
    if(!enRed){inventario.refrescar();cicloGuardar();}
  }
}
// al hablarle a alguien: true si era para entregarle la misión
function zonaEntrega(o){const M=zonaVuelve(ZONV.p);if(!M||M.de!==o)return false;zonaHace("entrega");return true;}
// la línea de su misión en la lista de esa persona; null si no pide nada
function zonaLinea(o){
  const m=zonaPide(ciclo.alijo,o),M=m&&zonaMis(m);if(!M||!enRed&&m.startsWith("enfermeria"))return null; // la enfermería solo funciona en red
  const va=ZONV.p.m===m;
  return{cost:{},puede:!va,nombre:"Misión · "+M.nombre,nota:va?"En curso: mira el mapa":"Abre el nivel que sigue de su zona",hacer(){closeBackpack();zonaHace("acepta",o);}};
}
// los puntos que faltan
function zonaFaltan(){
  const s=zonaPasoDe(ZONV.p);if(!s)return[];
  return s.t==="junta"?s.que.filter(q=>!ZONV.p.h[q.id]):[s];
}
function zonaMapa(c,X,Z,grande){
  if(red.duelo)return;
  for(const q of zonaFaltan()){
    const x=X(q.x),z=Z(q.z),r=grande?6:3.5;c.fillStyle="#000";c.fillRect(x-r-1.5,z-r-1.5,2*r+3,2*r+3);c.fillStyle=MAPA.ocre;c.fillRect(x-r,z-r,2*r,2*r);
    if(grande){c.fillStyle=MAPA.papel;c.strokeText(q.nombre,x,z-12);c.fillText(q.nombre,x,z-12);}
  }
}
// un cuadro (lo llama el bucle)
function updZonasPM(dt){
  if(!started)return;const p=ZONV.p,t=performance.now()/1000;
  if(!enRed&&!paused)for(const e of zonaPaso(p,dt,players))zonaSuceso({...e,mio:true});
  for(const k in ZONV.g){
    const o=ZONV.g[k],ve=o.m===p.m&&o.paso===p.paso&&!(o.id&&p.h[o.id]);o.g.visible=ve;
    if(ve)o.luz.visible=p.on?t%0.4<0.2:t%1.2<0.7;
  }
  const s=zonaPasoDe(p);
  if(s&&p.on&&!st.pm&&(ZONV.pita-=dt)<0){ZONV.pita=1.6;const v=clamp(1-Math.hypot(st.x-s.x,st.z-s.z)/45,0,1);if(v>0.05)tone(70,58,1.2,"sawtooth",0.035*v);}
  const G=window.ZONAS_NIVEL;if(!G)return;
  for(const z in G){
    const n=SALAS[z]?zonaNivel(ciclo.alijo,z):0;if(G[z].va===n)continue;G[z].va=n;
    G[z].g.forEach((g,i)=>g.visible=n>i);if(G[z].luz)G[z].luz.intensity=G[z].base*(1+0.3*n);
  }
}
