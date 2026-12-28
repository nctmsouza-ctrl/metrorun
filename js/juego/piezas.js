/* Metrorunners · js/juego/piezas.js — reglas de las piezas con nombre: el paso "trae" de las misiones de las zonas (datos en js/config-piezas.js).
   La pieza está en uno de sus lugares (A.pzl, sorteado una vez por partida). Si se llega a uno equivocado, el papel que hay ahí dice cuál es: se visitan dos como mucho.
   Uno la lleva con las dos manos: sin arma, más lento y sin correr. La suelta con E, si cae o si se va, y queda donde estaba parado. En su zona de PM-01 (donde) se
   instala (A.pz) y con la última la zona sube de nivel (M.sube, zonaCumplida en zonas.js). Lo instalado se guarda con el alijo; lo que va a medio camino, no.
   p.z = {id, l: lugar, v: ¿ya se sabe cuál es?, no: lugares descartados, e: 0 en su lugar · 1 en las manos · 2 en el suelo, j: quién la lleva, x, y, z, pm: dónde quedó}
   Corre igual jugando solo y en el servidor. Lo que se ve, en piezas-vista.js. Script clásico: va después de zonas.js. */
"use strict";
const PZA_=CONFIG.piezas;
// en qué zona se instala cada una, y dónde
const PZ_ZONA={};for(const z in ZON_.misiones)for(const M of ZON_.misiones[z])for(const s of M.pasos)if(s.pieza)PZ_ZONA[s.pieza]=z;
const pzDonde=id=>{const D=PZA_.donde[PZ_ZONA[id]],[x,,z]=PZA_.lista[id].puesta;return{...D,x,z,r:PZA_.pone.r};}; // al lado de su lugar, no en cualquier parte de la sala
const pzPaso=p=>{const s=zonaPasoDe(p);return s&&s.t==="trae"?s:null;};
// la pieza del paso en curso, con su estado; null si el paso no es de traer
const pzDe=p=>pzPaso(p)&&p.z?{...PZA_.lista[p.z.id],s:p.z}:null;
// lo que lleva j con las dos manos: una pieza, a Hernán (hernan.js) o null (la física y las demás misiones lo preguntan)
const pzLleva=j=>{const z=MISR.zona?.z;return z&&z.e===1&&z.j===misId(j)?PZA_.lista[z.id]:herLleva(j)||pendCarga(j)||encCarga(j)||zapLleva(j);};
const pzOcupado=j=>!!MISR.torre?.cargas.has(misId(j))||!!MISR.estanque?.lleva.has(misId(j))||!!herLleva(j)||!!pendCarga(j)||!!encCarga(j)||!!zapLleva(j); // con la batería, el rodete, Hernán, el cajón de un pendiente o el bidón de un encargo en las manos
function pzNace(p,A){
  const id=pzPaso(p).pieza,D=PZA_.lista[id],L=A.pzl||(A.pzl={});
  if(!D.lugares[L[id]])L[id]=Math.floor(simRnd()*D.lugares.length);
  p.z={id,l:L[id],v:D.lugares.length<2,no:[],e:0,j:null,x:0,y:0,z:0,pm:false,fr:PZA_.lista[id].fria?.seg||0}; // fr: s de frío que le quedan
}
// dónde hay que estar para tomarla, revisar un lugar o instalarla
function pzLugar(p,que,id){
  const D=pzDe(p),z=D&&D.s;if(!D)return null;
  if(que==="toma"&&id===z.id)return z.e===0?{...D.lugares[z.l],r:PZA_.r}:z.e===2?{x:z.x,y:z.y,z:z.z,pm:z.pm,r:PZA_.r}:null;
  if(que==="mira"){const i=+id,q=D.lugares[i];return q&&z.e===0&&!z.v&&i!==z.l&&!z.no.includes(i)?{...q,r:PZA_.r}:null;}
  if(que==="instala")return z.e===1?{...pzDonde(z.id),pm:true}:null;
  return null;
}
// dónde la deja j con las manos: delante de sus pies, si hay piso parejo y nada estorba; {} si no: queda donde está parado. giro: el de la pieza, de frente a él
function pzDelante(j,giro=0){
  const s=j.st,g=s.face+giro,pm=enMetro(j);if(!s.onGround||s.trepa!=null)return{g};
  const antes=cajasRefugio;if(s.pm)cajasRefugio=PMR.cajas;
  try{for(const d of PZA_.alza.delante){
    const x=s.x-Math.sin(s.face)*d,z=s.z-Math.cos(s.face)*d;let y=pm?-99:groundYAt(x,z,s.y+0.3);
    for(const b of qBoxes(x-0.05,x+0.05,z-0.05,z+0.05))if(b.y1<=s.y+0.2&&b.y1>y)y=b.y1;
    if(Math.abs(y-s.y)<0.16&&!pointInBox(x,y+0.4,z,0.22)&&!pointInBox((x+s.x)/2,y+0.6,(z+s.z)/2,0.05)&&!enPozo(x,z,1))return{x,y,z,g};
  }}finally{cajasRefugio=antes;}
  return{g};
}
function pzCae(p){const z=p.z;z.e=2;z.j=null;return{t:"suelta",m:p.m,id:z.id};}
// j pide algo de una pieza; ya se revisó que esté al lado. Devuelve lo que pasó, o null
function pzUsar(p,A,j,que,id){
  const z=p.z,m=p.m,yo=misId(j);
  if(que==="deja"){if(!z||z.e!==1||z.j!==yo)return null;const r=pzCae(p);Object.assign(z,pzDelante(j));return{...r,j};}
  if(que==="mira"){z.no.push(+id);z.v=true;return{t:"mira",j,m,id:z.id,l:z.l};}
  if(que==="toma"){
    if(pzOcupado(j))return null;
    const q=PZA_.lista[z.id].lugares[z.l],primera=z.e===0;
    if(primera&&q.ola){zonaOla(p,q,q.ola);p.oye={x:j.st.x,z:j.st.z,t:ZON_.oyen};}
    Object.assign(z,{e:1,j:yo,v:true,x:j.st.x,y:j.st.y,z:j.st.z,g:j.st.face,pm:enMetro(j)});p.pza=0;
    return{t:"levanta",j,m,id:z.id,primera};
  }
  if(que!=="instala"||z.j!==yo)return null;
  const de=z.id,F=PZA_.lista[de].fria,fria=F?z.fr>0:undefined;(A.pz||(A.pz={}))[de]=1;zonaSigue(p);
  if(fria)for(const k in F.da){A.stock[k]=(A.stock[k]||0)+F.da[k];A.sacado+=alijoXP(k,F.da[k]);} // va directo al alijo
  return zonaVuelve(p)?{...zonaCumplida(p,A,j),pieza:de}:{t:"instala",j,m,id:de,fria};
}
// un paso de la que se está buscando o cargando. Devuelve: suelta
function pzAnda(p,dt,js,A){
  let s;while((s=pzPaso(p))&&A.pz?.[s.pieza])zonaSigue(p); // ya instalada en otro intento
  if(!s)return[];
  if(p.z?.id!==s.pieza)pzNace(p,A);
  const z=p.z;if(z.e&&z.fr>0)z.fr=Math.max(0,z.fr-dt);
  if(z.e!==1)return[];
  const j=js.find(k=>misId(k)===z.j);
  if(!j||j.ausente||j.st.hp<=0||j.st.inmovil)return[{...pzCae(p),j}];
  const t=j.st;
  if(t.onGround&&t.trepa==null&&!enPozo(t.x,t.z,2))Object.assign(z,{x:t.x,y:t.y,z:t.z,g:t.face,pm:enMetro(j)}); // el último suelo firme: ahí queda si la suelta
  const D=PZA_.lista[z.id];if(!z.pm&&(D.ruido||Math.hypot(t.vx,t.vz)>1.5)&&(p.pza=(p.pza||0)+dt)>=PZA_.cadaRuido){p.pza=0;emitNoise(t.x,t.z,D.ruido||PZA_.ruido,"world");}
  return[];
}
// lo que viaja: mientras va en las manos, dónde está ya se sabe por quien la lleva
const pzFoto=z=>z&&(z.e===1?{...z,fr:Math.ceil(z.fr),x:0,y:0,z:0}:{...z,fr:Math.ceil(z.fr),x:red2(z.x),y:red2(z.y),z:red2(z.z),g:red2(z.g||0)});
// lo que va con el alijo, sin nada que no valga. Un nivel que ya se tenía trae sus piezas puestas; una misión cumplida cuando la mejora se pagaba aparte vale por el nivel
function pzGuardado(A,g){
  const {pz,pzl}=g||{};A.pz={};A.pzl={};
  for(const z in ZON_.misiones){
    const L=ZON_.misiones[z],k=SALAS[z][0];if(!L.some(M=>M.sube))continue;
    A[k]=Math.max(A[k]||0,A.abre[z]||0);
    L.forEach((M,i)=>M.pasos.forEach(s=>{if(s.t==="trae"&&(A[k]>i||pz?.[s.pieza]===1))A.pz[s.pieza]=1;}));
  }
  for(const id in PZA_.lista)if(PZA_.lista[id].lugares[pzl?.[id]])A.pzl[id]=pzl[id];
}
// las que le faltan a la zona para el nivel que sigue; [] si no se sube con piezas
function pzFaltan(A,z){const M=zonaFalta(A,z,zonaNivel(A,z));return M&&M.sube?M.pasos.filter(s=>s.t==="trae"&&!A.pz?.[s.pieza]).map(s=>PZA_.lista[s.pieza]):[];}
// el renglón del tablero
function pzAhora(p){
  const D=pzDe(p);if(!D)return"Miren el mapa.";
  const z=D.s,L=D.lugares;
  if(z.e===1)return"Lleven "+D.la+" a "+pzDonde(z.id).en+", en PM-01: su lugar está marcado con cinta. Uno carga y los demás lo cubren.";
  if(z.e===2)return z.pm?"Ya está en el refugio. Falta instalar "+D.la+" en "+pzDonde(z.id).en+", donde está la cinta con su nombre.":"Quedó botada en el camino: "+D.la+" está en el mapa.";
  return z.v?"Traigan "+D.la+": está en "+L[z.l].en+tabRumbo({...L[z.l],lugar:L[z.l].en})+".":"Busquen "+D.la+". Está en uno de estos lugares: "+L.map(pzCorto).map((t,i,T)=>{const [a,b,...r]=t.split(" ");return r.length&&T.slice(0,i).some(q=>q.startsWith(a+" "+b+" de"))?a+" "+r.join(" "):t;}).join(", ").replace(/, ([^,]*)$/," o $1")+".";
}
const pzCorto=q=>q.en.split(/,|:/)[0]; // «la bóveda del banco», sin la explicación
// ya cerca de uno de los lugares: cómo es la entrada y, adentro, qué se busca. Los que ya se revisaron no cuentan
function pzAca(p,j){
  const D=pzDe(p),z=D&&D.s;if(!D||z.e)return"";
  const L=D.lugares.filter((q,i)=>z.v?i===z.l:!z.no.includes(i)).sort((a,b)=>Math.hypot(a.x-j.x,a.z-j.z)-Math.hypot(b.x-j.x,b.z-j.z));
  for(const q of L){const t=tabLlega(j,{...q,lugar:pzCorto(q)});if(t)return t;}
  return L[0]&&tabJunto(j,L[0],TAB_.llego)?(L[0].ahi||"Es por aquí. Busquen "+D.la)+(z.v?".":", o el papel que dice dónde quedó."):"";
}
// para probarlas sin jugar lo anterior: ?mision=taller parte al lado de quien las pide; con el nombre largo, lo mismo con el nivel 2 ya puesto (los usa dialogos.js). No guardan
const _pzPrueba=(z,n)=>[()=>{const o=OFI_[ZON_.misiones[z][n].de];return[o.x-2*Math.sin(o.giro),o.y+0.05,o.z-2*Math.cos(o.giro),o.giro+Math.PI];},A=>{
  const G=A.gente||(A.gente=[]);for(const o of Object.keys(OFI_))if(!G.includes(o))G.push(o);
  (A.abre||(A.abre={}))[z]=n;pzGuardado(A,{});A.stock.rota=(A.stock.rota||0)+2;}];
const PZ_PRUEBA=Object.fromEntries([["taller","taller",0],["taller-torno","taller",1],["enfermeria","enfermeria",0],["enfermeria-frio","enfermeria",1],["tren","anden",0],["tren-radio","anden",1],["habitaciones","habitaciones",0],["habitaciones-aire","habitaciones",1]].map(([q,z,n])=>[q,_pzPrueba(z,n)]));
