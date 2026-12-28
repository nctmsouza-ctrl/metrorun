/* Metrorunners · js/juego/pendientes-vista.js — «Lo pendiente» en pantalla: lo que se recoge y se deja, lo que se lee, la marca del mapa y la pizarra de PM-01
   con los que ya descansan y los palotes de la racha. Las reglas están en pendientes.js: en red las aplica el servidor (red-misiones.js).
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const PENV={p:nuevoPend(),g:{},b:{},cv:null,tex:null,pinto:"",dicho:"",mano:null}; // g: id -> lo suyo en el mapa (pendMonta) · b: el espejo que era · dicho: el último que nombró Rubén · mano: lo que se hace manteniendo E
const pendYo=j=>j===players[0]||j===0||j===red.id;
function pendHace(que,id){
  if(enRed){misionPide("pend",que,id);return;}
  const r=pendUsar(PENV.p,ciclo.alijo,players[0],que,id);if(r)pendSuceso({...r,mio:true});
}
const pendVa_=q=>ciclo.on&&!red.duelo&&!st.pm&&pendCual(ciclo.alijo)===q;
function pendInstalar(){ // una vez, al crear las escenas: solo dónde se usa cada cosa; lo que se ve se arma al acercarse
  for(const q of PEN_.lista){
    const usa=(que,s,txt,id,si)=>{const u={x:s.x,y:s.y+0.3,z:s.z,r:2,height:2.2,propia:true,mision:true,txt,si:()=>pendVa_(q)&&(!si||si())&&!!pendLugar(PENV.p,ciclo.alijo,que,id,players[0]),fn:()=>{pendHace(que,id);if(que==="mano")PENV.mano=u;}};USE.push(u);return u;};
    usa("toma",q.deja,"TOMAR · "+q.deja.nombre);usa("cierra",q.iba,q.iba.nombre);
    if(q.modo==="ronda")q.puntos.forEach((s,i)=>usa("marca",s,"MARCAR EL PUNTO "+(i+1),undefined,()=>PENV.p.k?.n!==undefined&&PEN_M.ronda.cual(PENV.p.k,q)===i));
    if(q.modo==="ronda")q.puntos.forEach((s,i)=>USE.push({x:s.x,y:s.y+0.3,z:s.z,r:2,height:2.2,propia:true,mision:true,aviso:true,get txt(){return"ESTE NO TOCA · FALTA EL PUNTO "+(PENV.p.k?.n>=0?PEN_M.ronda.cual(PENV.p.k,q)+1:1);},si:()=>pendVa_(q)&&PENV.p.f===1&&PENV.p.id===q.id&&PENV.p.k?.n<=q.puntos.length&&PEN_M.ronda.cual(PENV.p.k,q)!==i,fn(){}}));
    if(q.modo==="junta")for(const s of q.puntos)usa("fajo",s,"RECOGER EL FAJO",s.id);
    if(q.modo==="cual")q.espejos.forEach((s,i)=>usa("cuelga",s,"COLGAR LA FOTO EN ESTE ESPEJO",String(i)));
    if(q.modo==="arma")usa("mano",q.iba,"MANTENER · "+q.iba.nombre);
    if(q.modo==="escucha")usa("pone",q.iba,q.iba.nombre);
    if(q.modo==="carga"){const k=()=>PENV.p.id===q.id&&PENV.p.k?.e===2?PENV.p.k:null;USE.push({get x(){return k()?.x??1e6;},get y(){return(k()?.y??0)+0.3;},get z(){return k()?.z??1e6;},r:2,height:2.2,propia:true,mision:true,txt:"LEVANTAR "+q.peso.la.toUpperCase(),si:()=>pendVa_(q)&&!!k(),fn:()=>pendHace("levanta")});}
  }
  pendPizarra();
}
/* ---- lo que se ve ---- */
const pendMalla=c=>{const g=new THREE.Group();PEND_COSA[c](g);return g;};
// un mueble de los del juego, o los hechos aquí
function pendMueble(prop){
  const g=new THREE.Group();
  if(prop==="mesita")pcMesita(g);else if(prop==="escritorio")plEscritorio(g);else if(PO_MUEBLE[prop])PO_MUEBLE[prop](g);else if(prop==="cuna")g.palos=pcCuna(g);
  else if(prop&&hasModel("prop_"+prop)){const o=new THREE.Mesh(...muebleGLB("prop_"+prop));o.castShadow=o.receiveShadow=true;g.add(o);}
  return g;
}
const _penRayo=new THREE.Raycaster();
// a qué alto queda algo apoyado en el mueble: el más alto de cinco puntos, para que no se hunda
function pendEncima(g,X=0,Z=0){
  let y=0;g.updateMatrixWorld(true);
  for(const [x,z] of [[0,0],[0.09,0.06],[-0.09,0.06],[0.09,-0.06],[-0.09,-0.06]]){_penRayo.set(new THREE.Vector3(X+x,4,Z+z),new THREE.Vector3(0,-1,0));const h=_penRayo.intersectObject(g,true)[0];if(h)y=Math.max(y,h.point.y);}
  return y;
}
// un resplandor suave donde está lo que toca hacer; reemplaza al cubito
const pendHalo=()=>{const s=new THREE.Sprite(PENV.halo||(PENV.halo=new THREE.SpriteMaterial({map:glowTex,color:0xffb040,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.3,fog:false})));s.scale.setScalar(1.1);s.visible=false;scene.add(s);return s;};
const pendPon=(g,s)=>{g.position.set(s.x,s.y,s.z);g.rotation.y=s.giro||0;scene.add(g);return g;};
function pendMonta(q){
  const o=PENV.g[q.id]={todo:[],halo:Array.from({length:4},pendHalo),k:null},en=(s,cosa)=>{
    const g=pendMueble(s.prop),c=cosa&&pendMalla(cosa);if(c){const e=s.en;if(e){c.position.set(e[0],e[1]??pendEncima(g,e[0],e[2]),e[2]);c.rotation.x=e[3];if(e[4])c.scale.setScalar(e[4]);}else c.position.y=pendEncima(g);g.add(c);}
    if(s.al){const m=pendMueble(s.al.prop);m.position.x=s.al.x;g.add(m);}
    pendPon(g,s);o.todo.push(g);return{g,c,alto:c?c.position.y+0.12:1};};
  o.deja=en(q.deja,q.cosa);PEND_DEJA[q.id]?.(o.deja.g,o.deja.c);o.iba=en(q.iba,q.modo==="arma"||q.modo==="cual"?null:q.cosa);o.luz=pendLugarDe(q,o.iba.g); // lo de alrededor, después de medir dónde queda la cosa
  if(q.modo==="ronda")o.luces=q.puntos.map((s,i)=>{const g=new THREE.Group(),l=pcRonda(g,i+1);o.todo.push(pendPon(g,s));return l;});
  if(q.modo==="junta")o.fajos=q.puntos.map((s,i)=>{const g=new THREE.Group();pcFajo(g);o.todo.push(pendPon(g,{...s,giro:i*1.7}));return g;});
  if(q.modo==="carga")o.suelo=pendPon(pendMalla(q.cosa),{x:0,y:0,z:0});
  return o;
}
// los espejos dependen de cuál era el suyo: se arman de nuevo si cambia
function pendEspejos(q,o,suyo,foto){
  const k=suyo+"|"+foto;if(o.k===k)return;o.k=k;for(const g of o.esp||[]){scene.remove(g);o.todo.splice(o.todo.indexOf(g),1);}
  o.esp=q.espejos.map((s,i)=>{const g=new THREE.Group();pcEspejo(g,i===suyo,i);if(foto&&i===suyo)pcFotoEspejo(g);o.todo.push(pendPon(g,s));return g;});
}
const PEN_VE=75; // m a los que se arma y se dibuja lo de cada uno
function pendDibuja(q,p,cual,hecho){
  const lejos=Math.min(...[q.deja,q.iba,...(q.puntos||[])].map(s=>Math.hypot(st.x-s.x,st.z-s.z)))>PEN_VE,o=PENV.g[q.id];
  if(st.pm||lejos||red.duelo||!cual&&!hecho){if(o){if(o.luz)o.luz.off=true;for(const g of o.todo)g.visible=false;for(const h of o.halo)h.visible=false;if(o.suelo)o.suelo.visible=cual&&p.f===1&&p.k?.e===2&&!st.pm;}return;}
  const O=o||pendMonta(q),f=cual?p.f:0,k=f&&p.k||{};
  for(const g of O.todo)g.visible=true;if(O.luz)O.luz.off=false;
  O.deja.c.visible=cual&&!f;if(O.iba.c)O.iba.c.visible=hecho||q.modo==="escucha"&&!!k.on;
  if(O.luces)O.luces.forEach((l,i)=>l.material.emissiveIntensity=hecho||f&&k.n>i&&!(k.n===q.puntos.length&&i===q.vuelve)?2.2:0);
  if(O.fajos)O.fajos.forEach((g,i)=>g.visible=!!f&&!k.h?.[q.puntos[i].id]);
  if(O.suelo){O.suelo.visible=k.e===2&&!pzpAire(q.id);if(k.e===2){O.suelo.position.set(k.x,k.y,k.z);O.suelo.rotation.y=k.g||0;}}
  if(q.modo==="cual"){if(f)PENV.b[q.id]=k.b;pendEspejos(q,O,f?k.b:hecho?PENV.b[q.id]??0:-1,hecho);}
  if(O.iba.g.palos)O.iba.g.palos.forEach((m,i,L)=>m.visible=hecho||i<(k.v||0)*L.length);
  // el resplandor, en lo que toca ahora
  const M=!cual||f&&q.modo==="oido"?[]:q.modo==="cual"&&f?q.espejos.filter((s,i)=>!k.no?.includes(i)):pendMetas(p,q);
  O.halo.forEach((h,i)=>{const s=M[i];h.visible=!!s;if(s)h.position.set(s.x,s.y+(s===q.deja?O.deja.alto:s===q.iba?O.iba.alto:q.modo==="ronda"?1.35:q.modo==="cual"?1.55:0.25),s.z);});
}
const pendLee=(q,t)=>radio(t,t,"#d8cfae",q.nombre.toUpperCase());
function pendSuceso(e){
  const q=pendDe(e.id||PENV.p.id);if(!q)return;
  if(e.t==="toma"){sfx("recoge");toast(q.deja.nombre+" · "+q.iba.lugar.toUpperCase(),"#83ffd7",true);pendLee(q,q.halla);PMV.nuevo=30;return;}
  if(e.t!=="cierra"){pmSuceso(e,q);return;}
  for(const [x,y,z] of e.polvo)puff(x,y+0.8,z,22,0xb8ad96,1.6,1.4);
  sfx("clava");tone(196,98,1.8,"sine",0.05);
  pendLee(q,e.tarde?q.tarde:q.fin);toast(q.nombre.toUpperCase()+" DESCANSA · +"+PEN_.xp+" XP"+(e.aTiempo?" · LLEGARON A TIEMPO":""),"#83ffd7",true);
  const da={...q.da};if(e.aTiempo)for(const id in q.extra)da[id]=(da[id]||0)+q.extra[id];
  recogido(Object.entries(da).map(([id,n])=>backpack.items[id].name+(n>1?" ×"+n:"")+" · al alijo"));addXP(PEN_.xp);
  if(e.hito){const t="Van "+e.n+". Dejé algo en el alijo: "+nombreDe(e.hito)+". Y si siguen volviendo enteros, la racha ahora aguanta "+rachaTope({pend:Array(e.n)})+".";radio(t,t,"#ffcf8a","RUBÉN");}
  if(!enRed){inventario.refrescar();cicloGuardar();}
}
// un rombo por cada cosa que falta; en el mapa grande, con el nombre. Lo que se busca de oído, un círculo
function pendMapa(c,X,Z,grande){
  const q=ciclo.on&&!red.duelo&&pendCual(ciclo.alijo);if(!q||introActiva(INT.p))return;
  const L=pendMetas(PENV.p,q);
  L.forEach((s,i)=>{
    const x=X(s.x),z=Z(s.z),va=PENV.p.f&&PENV.p.id===q.id,toca=mapaToca("pend");
    if(s.r){const R=Math.abs(X(s.x+s.r)-x);c.save();c.beginPath();c.arc(x,z,R,0,6.3);c.fillStyle=toca?"rgba(214,168,60,.2)":"rgba(236,230,214,.1)";c.fill();c.strokeStyle=toca?MAPA.ocre:MAPA.papel;c.lineWidth=grande?3:1.5;c.stroke();c.restore();}
    else(toca?mapaMeta:mapaOtra)(c,x,z,grande?1.7:1);
    if(grande&&!i){const t=va?q.nombre.toUpperCase()+" · "+s.nombre:"LO PENDIENTE DE "+q.nombre.toUpperCase();c.fillStyle=MAPA.papel;c.strokeText(t,x,z-14);c.fillText(t,x,z-14);}
  });
}
// un cuadro (lo llama el bucle)
function updPend(dt){
  if(!started||!ciclo.on)return;
  const p=PENV.p,A=ciclo.alijo;if(!enRed&&!paused)for(const e of pendPaso(p,A,dt,players))pendSuceso({...e,mio:true});
  updDato();
  const q=pendCual(A);
  for(const d of PEN_.lista)if(d===q||A.pend?.includes(d.id))pendDibuja(d,p,d===q,d!==q);else if(PENV.g[d.id])pendDibuja(d,p,false,false);
  updPendModo(dt,p,q);
  // Rubén lo nombra una vez, ya en la calle y sin nada encima
  if(q&&PENV.dicho!==q.id&&!p.f&&ciclo.fuera&&!paused&&!red.duelo&&!RADIO.va&&!introActiva(INT.p)&&(ciclo.salida?.t||0)>PEN_.avisa&&calTranquila(players[0])){PENV.dicho=q.id;radio(q.pide,q.pide,"#ffcf8a","RUBÉN");}
}
/* ---- la pizarra, en el mando de PM-01 ---- */
function pendPizarra(){
  const T=VOL_.pizarra,cv=PENV.cv=document.createElement("canvas"),tex=PENV.tex=new THREE.CanvasTexture(cv),g=new THREE.Group();cv.width=1024;cv.height=600;tex.anisotropy=8;tex.colorSpace=THREE.SRGBColorSpace;
  const m=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85}),caja=(w,h,d,x,y,z,M)=>{const o=new THREE.Mesh(cajaBisel(w,h,d),M);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);},fi=m(0x4b4a45);
  for(const x of [-0.85,0.85]){caja(0.05,1.95,0.05,x,0.975,0,fi);caja(0.05,0.04,0.55,x,0.02,0,fi);}
  caja(1.76,1.06,0.035,0,1.36,0,m(0x2a251e));
  const f=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1),new THREE.MeshStandardMaterial({map:tex,roughness:0.95,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.32}));f.position.set(0,1.36,0.021);g.add(f);
  juntarGrupo(g,[],true);g.position.set(T.x,T.y,T.z);g.rotation.y=T.giro;escenas.metroScene.add(g);
}
// con tiza: los nombres que ya descansan, el que falta y un palote por cada salida seguida (lo llama updTablero, cada medio segundo)
function pendPinta(){
  const A=ciclo.alijo,L=A.pend||[],q=pendCual(A),S=prog.sal,k=L.join()+"|"+q?.id+"|"+S.r+"|"+S.m+"|"+S.n;if(!PENV.cv||k===PENV.pinto)return;PENV.pinto=k;
  const C=PENV.cv.getContext("2d"),tiza=(t,x,y,n,c,w)=>{C.font="600 "+n+"px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive";C.fillStyle=c;C.fillText(t,x,y,w);};
  C.fillStyle="#22302a";C.fillRect(0,0,1024,600);C.fillStyle="rgba(225,230,215,.035)";for(let i=0;i<40;i++)C.fillRect((i*197)%1000,(i*83)%590,170,16);
  C.strokeStyle="#4a3a28";C.lineWidth=20;C.strokeRect(10,10,1004,580);C.textAlign="left";
  tiza("Ya descansan",50,78,40,"#e9e6d6",420);
  PEN_.lista.forEach((d,i)=>{const x=50+(i>5?290:0),y=140+(i%6)*62,si=L.includes(d.id);
    if(si)tiza(d.nombre,x,y,33,"#e4e1d0",275);else{C.strokeStyle="rgba(220,217,200,.28)";C.lineWidth=2;C.beginPath();C.moveTo(x,y+2);C.lineTo(x+230,y+2);C.stroke();}});
  if(q)tiza("Falta: "+q.nombre,50,548,36,"#d6a83c",560);
  C.strokeStyle="rgba(220,217,200,.3)";C.lineWidth=3;C.beginPath();C.moveTo(640,50);C.lineTo(640,550);C.stroke();
  tiza("Seguidas",680,78,40,"#e9e6d6",300);C.strokeStyle="#e9e6d6";C.lineWidth=9;C.lineCap="round";
  for(let i=0;i<S.r;i++){const x=700+(i%5)*44,y=125+(i/5|0)*130;C.beginPath();if(i%5===4){C.moveTo(684,y+82);C.lineTo(858,y+18);}else{C.moveTo(x,y);C.lineTo(x-4+(i*7)%9,y+100);}C.stroke();}
  if(!S.r)tiza("ninguna",690,170,34,"rgba(220,217,200,.55)",280);
  tiza("La mejor: "+S.m,680,470,36,"#dcd9c8",300);tiza("Salidas: "+S.n,680,530,36,"#dcd9c8",300);
  PENV.tex.needsUpdate=true;
}
