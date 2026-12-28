/* Metrorunners · js/juego/personajes-guardados.js — los personajes de esta persona, aparte de la partida: con el mismo se entra a la propia o a la de un amigo,
   y lo que gana o recoge se le guarda en las dos. Van con el personaje: nombre, vocación, nivel, trajes con su nivel y sus colores, mochila, desgaste y mejoras de armas, repuestos de aire e infección.
   Se quedan con la partida (GS, estado.js) el refugio, el alijo, las misiones y la mochila perdida. El navegador guarda por dirección: para llevarlo a otra, el archivo.
   cv_prog (estado.js) es siempre el progreso del personaje actual. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const PJ={key:"cv_pjs",en:null,listo:false,  // en: con cuál se está jugando ({} = uno nuevo, sin guardar aún; null = duelo o prueba, no se guarda nada). listo: su mochila ya se cargó
  max:CONFIG.jugador.maxPersonajes};
// lo guardado, o lo que trae un archivo, con forma conocida; null si no es un personaje. El resto lo revisan importState, armGuardado y el servidor
function pjLimpio(q){
  if(!q||typeof q!=="object"||!vocInfo(q.voc)||!(q.lvl>=1))return null;
  const num=(v,m)=>Number.isFinite(v)?clamp(Math.floor(v),0,m):0,pares=L=>Array.isArray(L)?L.filter(p=>Array.isArray(p)&&typeof p[0]==="string"&&Number.isFinite(p[1])).map(([k,n])=>[k,num(n,999)]):[];
  const b=q.bag,a=q.aire,cart=c=>c&&Number.isFinite(c.seg)&&c.seg>=0;
  return trajesMigra({id:typeof q.id==="string"&&/^[a-z0-9]{6,24}$/.test(q.id)?q.id:pjId(),nombre:nombreLimpio(q.nombre),voc:vocInfo(q.voc).id,lvl:clamp(q.lvl|0,1,CJ_.nivelMax),xp:num(q.xp,1e6),kills:num(q.kills,1e9),
    traje:[1,2,3,4].includes(q.traje)?q.traje:null,tonos:tonosLimpio(q.tonos),sal:salLimpia(q.sal),vez:num(q.vez,Date.now()),mia:q.mia===true,
    bag:b&&Array.isArray(b.stock)?{...b,stock:pares(b.stock),cargadas:pares(b.cargadas),ranuras:b.ranuras&&typeof b.ranuras==="object"?b.ranuras:null,piezas:Array.isArray(b.piezas)?b.piezas:[]}:null,
    aire:a&&cart(a.cartucho)&&Array.isArray(a.repuestos)?{...a,repuestos:a.repuestos.filter(cart)}:null,inf:infeccionGuardada(q.inf)?q.inf:null,arm:q.arm&&typeof q.arm==="object"?q.arm:null,sexo:q.sexo,base:q.base,trajes:q.trajes,cha:chaLimpia(q.cha)});
}
const pjId=()=>Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);
function pjLee(){try{const d=JSON.parse(localStorage.getItem(PJ.key)||"null");if(d&&Array.isArray(d.lista))return{actual:d.actual,lista:d.lista.map(pjLimpio).filter(Boolean)};}catch(e){}return{actual:null,lista:[]};}
function pjEscribe(d){try{localStorage.setItem(PJ.key,JSON.stringify({v:1,...d}));return true;}catch(e){return false;}}
const pjActual=()=>{const d=pjLee();return d.lista.find(q=>q.id===d.actual)||null;};
const pjProg=q=>({lvl:q.lvl,xp:q.xp,kills:q.kills,voc:q.voc,nombre:q.nombre,traje:q.traje,tonos:q.tonos,sal:salLimpia(q.sal),sexo:q.sexo,base:q.base,trajes:trajesLimpio(q.trajes),cha:chaLimpia(q.cha)});
const pjOficio=q=>vocNombre(q.voc,figuraOtro(q.voc,q.sexo)),pjNombre=q=>q.nombre||pjOficio(q);
// pone al personaje q en su lugar de la lista (o al final) y lo deja como el actual
function pjPone(q){const d=pjLee(),i=d.lista.findIndex(p=>p.id===q.id);if(i<0)d.lista.push(q);else d.lista[i]=q;d.actual=q.id;return pjEscribe(d);}
// el que se usará al continuar; null: ninguno. Solo desde el menú
function pjUsa(q){const d=pjLee();d.actual=q?q.id:null;pjEscribe(d);progAparte=q?pjProg(q):{...progCero(),voc:"vecina",nombre:"",sexo:"f"};saveProg();}
function pjTraje(q,n){const d=pjLee(),p=d.lista.find(p=>p.id===q.id);q.traje=n;if(p){p.traje=n;pjEscribe(d);}}
function pjTono(q,L){const d=pjLee(),p=d.lista.find(p=>p.id===q.id);q.tonos=L;if(p){p.tonos=L;pjEscribe(d);}}
function pjBorra(id){const d=pjLee(),era=d.actual===id;d.lista=d.lista.filter(q=>q.id!==id);pjEscribe(d);if(era)pjUsa([...d.lista].sort((a,b)=>b.vez-a.vez)[0]||null);}
// ya se está dentro de una partida: desde aquí, lo que gane es suyo
function pjEntra(){
  PJ.listo=false;if(!PJ.en)return;
  progAparte=null;trajesMigra(prog);
  if(!PJ.en.id)PJ.en=pjLimpio({...prog,id:pjId(),vez:Date.now()});
  pjPone(PJ.en);saveProg();
}
// lo llaman saveProg (estado.js) y saveSession (bucle.js), sea propia o ajena la partida
function pjGuarda(){
  if(!PJ.en||!PJ.listo||PROBADOR.on||AVZ.prueba||introNoGuarda()||cazPrueba()||rescPrueba())return;
  const {aire,inf}=ciclo;
  Object.assign(PJ.en,pjProg(prog),{bag:backpack.exportState(),aire,inf,arm:ARMI,mia:!redAjena(),vez:Date.now()});
  pjPone(PJ.en);
}
/* ---- archivo, para llevarlo a otro PC o a otra dirección ---- */
function pjBaja(q){
  const a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify({metrorunners:"personaje",v:1,personaje:q})],{type:"application/json"}));
  a.href=u;a.download="metrorunners-"+(pjNombre(q).normalize("NFD").replace(/[^\w]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()||"personaje")+".json";
  a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);
}
// devuelve el personaje que quedó guardado, o un texto con el motivo. Si ya está aquí, gana el más avanzado en el tiempo; uno más viejo entra como copia
function pjSube(texto){
  let q=null;try{const d=JSON.parse(texto);if(d?.metrorunners==="personaje")q=pjLimpio(d.personaje);}catch(e){}
  if(!q)return "Ese archivo no es un personaje de Metrorunners.";
  const L=pjLee().lista,ya=L.find(p=>p.id===q.id);
  if(ya&&q.vez<ya.vez)q.id=pjId();
  if(!L.some(p=>p.id===q.id)&&L.length>=PJ.max)return "Ya tienes "+PJ.max+" personajes: borra uno para cargar otro.";
  return pjPone(q)?(pjUsa(q),q):"El navegador no dejó guardar el personaje.";
}
// quien ya jugaba antes de que existiera la lista: su partida guardada pasa a ser su primer personaje
try{
  if(!localStorage.getItem(PJ.key)){
    const g=GS.load(),c=g?.ciclo||{};
    if(g||prog.lvl>1||prog.xp>0){const q=pjLimpio({...prog,bag:g?.bag,aire:c.aire,inf:c.inf,arm:c.arm,mia:true,vez:Date.now()});if(q){pjPone(q);if(g?.ciclo)GS.save({...g,ciclo:{...c,pj:q.id}});}}
  }
}catch(e){}
