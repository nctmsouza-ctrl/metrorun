/* Metrorunners · js/juego/encargos-vista.js — los encargos de Catalina y Nacho en pantalla: lo que hay en cada lugar, el panel con lo que falta, los avisos, los sonidos,
   las marcas del mapa y lo que sale en la lista de quien los pide. Las reglas están en encargos.js: en red las aplica el servidor (red-misiones.js).
   Solo navegador. Script clásico: va después de pendientes-modos-vista.js y encargos-cosas.js. */
"use strict";
const ENCV={p:nuevosEncargos(),g:{},t:0,nuevo:0,v:[],el:document.createElement("div")}; // g: id -> lo suyo en el mapa (encMonta) · t: s para el próximo sonido · nuevo: s que el panel queda a la vista tras un aviso · v: cómo estaba cada tablero
ENCV.el.id="encModo";ENCV.el.className="votoSala";ENCV.el.hidden=true;ENCV.el.innerHTML="<h3></h3><div><i></i></div><p><b></b><span></span></p><small></small>";stage.append(ENCV.el);
const [ecTit,ecBarra,ecQue,ecVa,ecNota]=["h3","i","b","span","small"].map(q=>ENCV.el.querySelector(q));
function encHace(que,o,id){
  const dato=id===undefined?o:o+":"+id;if(enRed){misionPide("enca",que,dato);return;}
  const r=encUsar(ENCV.p,ciclo.alijo,players[0],que,dato);if(r)encSuceso({...r,mio:true});
}
// lo que llega del servidor
function encRed(m){for(const o in m){const p=m[o];if(p.k&&p.k.j!==undefined)p.k.j=misMio(p.k.j);Object.assign(ENCV.p[o],p);}}
const encVivo=(o,q)=>ciclo.on&&!red.duelo&&ENCV.p[o].n===ENC_.lista[o].indexOf(q)&&encDe(ciclo.alijo,o)===q&&!!ENCV.p[o].k;
// al hablarle a quien lo pidió: true si era para entregárselo
function encEntregaA(o){const q=encDe(ciclo.alijo,o),p=ENCV.p[o];if(!q||!p?.k||p.n!==(ciclo.alijo.enc[o]||0)||!encListo(p,q,players[0]))return false;encHace("entrega",o);return true;}
// lo que sale en la lista de quien lo pide
function encLineas(o){
  const A=ciclo.alijo,q=encDe(A,o);if(!q)return[];const va=A.sigue==="e:"+o;
  return[{cost:{},puede:!va,nombre:"Encargo · "+q.txt,nota:va?"En curso: "+q.deja.lugar+". Mira el mapa":"Da "+nombreDe(q.da)+" y "+q.xp+" XP",hacer(){closeBackpack();encHace("acepta",o);}}];
}
function encInstalar(){ // una vez, al crear las escenas: solo dónde se usa cada cosa; lo que se ve se arma al acercarse
  const D0=escenas.get("metro-pm01").interactables;
  for(const o in ENC_.lista)for(const q of ENC_.lista[o]){
    const puede=(que,id)=>encVivo(o,q)&&!!encLugar(ENCV.p[o],q,que,id,players[0]);
    const usa=(que,s,txt,id,r=2)=>USE.push({x:s.x,y:s.y+0.3,z:s.z,r,height:2.2,propia:true,mision:true,get txt(){return typeof txt==="string"?txt:ENCV.p[o].k?.v?txt(ENCV.p[o].k):"";},si:()=>!st.pm&&puede(que,id),fn:()=>encHace(que,o,id)});
    if(q.modo==="rastro"){usa("mira",q.deja,q.deja.nombre);usa("toma",q.iba,q.iba.nombre);}
    if(q.modo==="letras")for(const s of q.muebles)usa("abre",s,"ABRIR EL CAJÓN "+s.letras,s.id,1.4);
    if(q.modo==="corriente")for(const s of q.tableros)usa("saca",s,k=>k.v[+s.id]===1?"TIENE CORRIENTE · ESPERA":k.v[+s.id]===2?"CHISPEA · NO LO TOQUES":"SACAR EL CIRCUITO · AHORA",s.id);
    if(q.modo==="clavadas")q.armas.forEach((a,i)=>{const k=()=>encVivo(o,q)&&ENCV.p[o].k.a[i]?.s===1?ENCV.p[o].k.a[i]:null;USE.push({get x(){return k()?.x??1e6;},get y(){return(k()?.y??0)+0.2;},get z(){return k()?.z??1e6;},r:2.2,height:2.2,propia:true,mision:true,txt:"RECOGER · "+ARMAS[a].nombre.toUpperCase(),si:()=>!st.pm&&!!k(),fn:()=>encHace("toma",o,String(i))});});
    if(q.modo==="derrama"){
      const toma=()=>{if(pzOcupado(players[0])||pzLleva(players[0])){toast("TIENES LAS MANOS OCUPADAS","#ffb347",true);return;}encHace("levanta",o);},txt="LEVANTAR "+q.peso.la.toUpperCase()+" · "+q.peso.kg+" KG";
      USE.push({x:q.deja.x,y:q.deja.y+0.3,z:q.deja.z,r:2,height:2.2,propia:true,mision:true,txt,si:()=>!st.pm&&encVivo(o,q)&&ENCV.p[o].k.e===0,fn:toma});usa("llena",q.deja,"RELLENAR EL BIDÓN");
      const k=pm=>encVivo(o,q)&&ENCV.p[o].k.e===2&&!!ENCV.p[o].k.pm===pm?ENCV.p[o].k:null,U=pm=>({get x(){return k(pm)?.x??1e6;},get y(){return(k(pm)?.y??0)+0.3;},get z(){return k(pm)?.z??1e6;},r:2,height:2.2,propia:true,mision:true,txt,si:()=>!!k(pm),fn:toma});
      USE.push(U(false));D0.push(U(true));
    }
  }
}
/* ---- lo que se ve ---- */
function encMalla(id){const g=new THREE.Group(),q=encPorId(id);if(q.modo==="derrama"){g.liq=ecBidon(g);(ENCV.liq||(ENCV.liq=[])).push(g.liq);}return g;} // también la que va en las manos: el nivel se mueve en todas
function encMonta(q){
  const o=ENCV.g[q.id]={todo:[],halo:Array.from({length:q.modo==="rastro"?3:4},pendHalo)},pon=(f,s)=>{const g=new THREE.Group();g.r=f(g);o.todo.push(pendPon(g,s));return g;};
  if(q.modo==="rastro"){
    pon(ecVacia,q.deja);
    o.cajas=q.cajas.map(([x,z],i)=>pon(g=>ecReguero(g,i),{x,y:groundYAt(x,z,0.6)+0.004,z,giro:i*2.1}));
    const m=pendMueble(q.iba.prop);ecSombra(m,0.72,0.44);o.caja=new THREE.Group();ecCaja(o.caja);const O_Y=pendEncima(m);o.caja.position.set(-0.06,O_Y,-0.03);m.add(o.caja);o.todo.push(pendPon(m,q.iba));
    pon(g=>{pcCuna(g);ecSombra(g,1.08,0.6);euCuna(g);},q.cuna);euMamadera(m,0.3,O_Y,0.15);
  }
  if(q.modo==="letras")o.muebles=q.muebles.map(s=>pon(g=>ecArchivador(g,s.letras,q.nombres&&q.nombres[+s.id]),s));
  if(q.modo==="corriente")o.tableros=q.tableros.map(s=>{const g=pon(ecTablero,s),h=pendHalo();h.material=h.material.clone();h.material.color.set(0x66b8ff);h.position.set(s.x+Math.sin(s.giro)*0.2,s.y+1.35,s.z+Math.cos(s.giro)*0.2);g.arco=h;return g;});
  if(q.modo==="derrama"){const enPiso=()=>{const g=encMalla(q.id);ecSombra(g,0.32,0.2);return g;};o.casa=pendPon(enPiso(),q.deja);pon(euTaller,q.deja);o.suelo=[scene,escenas.metroScene].map(S=>{const g=enPiso();S.add(g);g.visible=false;return g;});}
  if(q.modo==="clavadas")o.armas=q.armas.map((id,i)=>{const suelo=new THREE.Group(),en=new THREE.Group();for(const g of [suelo,en])g.add(ARMAS3D.malla(id));suelo.children[0].rotation.set(0,0.6,Math.PI/2);en.children[0].position.set(0.02-i*0.02,0.4,-0.1-i*0.02);en.children[0].rotation.set(-1.95+i*0.22,0,0.12-i*0.12,"ZXY");ecSangre(en.children[0]);suelo.visible=en.visible=en.matrixAutoUpdate=false;scene.add(suelo,en);return{suelo,en,de:null};});
  return o;
}
// el arma clavada en la espalda de la que la lleva, con la culata hacia arriba: sigue a su hueso. Las criaturas se dibujan en lote, fuera de la escena: por eso no cuelga de ellas
function encClava(a,e){
  const h=e&&e.zm?.K?.h,b=h&&(h.pe||h.sp||h.hips);a.de=b?e:null;a.en.visible=!!b;if(!b)return;
  e.g.updateWorldMatrix(true,false);b.updateWorldMatrix(true,false);a.en.matrix.copy(b.matrixWorld);a.en.matrixWorldNeedsUpdate=true;
}
const encBicho=(o,p,i)=>enRed?enemies.find(e=>e.id===p.k.a[i]?.e&&e.hp>0):p.k._E?.[i];
function encDibuja(o,q,vivo,dt){
  const s0=q.iba||q.deja.z!==undefined&&q.deja||q.tableros?.[2]||q.muebles?.[1],lejos=Math.min(Math.hypot(st.x-s0.x,st.z-s0.z),q.deja.x===undefined?1e9:Math.hypot(st.x-q.deja.x,st.z-q.deja.z))>85;
  let O=ENCV.g[q.id];const p=ENCV.p[o],k=vivo?p.k:null,cumplido=!vivo&&(ciclo.alijo.enc?.[o]||0)>ENC_.lista[o].indexOf(q);
  if(!O){if(lejos&&!(k&&k.e===2)||!vivo&&!cumplido||st.pm&&!(k&&k.e===2))return;O=encMonta(q);}
  const ve=!lejos&&!st.pm&&!red.duelo&&(vivo||cumplido);
  for(const g of O.todo)g.visible=ve;for(const h of O.halo)h.visible=false;
  const falta=vivo&&!p.f,halo=(i,x,y,z)=>{const h=O.halo[i];if(h&&ve){h.visible=true;h.position.set(x,y,z);}};
  if(O.caja){O.caja.visible=falta;if(falta){const s=k.v?q.iba:q.deja;halo(0,s.x,s.y+(k.v?0.95:0.3),s.z);
    // las dos que siguen, desde donde está uno: el camino se lee sin mirar el mapa
    if(k.v){let c=0;q.cajas.forEach((b,i)=>{if(Math.hypot(b[0]-st.x,b[1]-st.z)<Math.hypot(q.cajas[c][0]-st.x,q.cajas[c][1]-st.z))c=i;});for(const i of [1,2]){const g=O.cajas[c+i];if(g)halo(i,g.position.x,g.position.y+0.12,g.position.z);}}}}
  if(O.muebles)O.muebles.forEach((g,i)=>{const z=vivo&&(k.c===i)?0.31:0;g.r.position.z+=(z-g.r.position.z)*Math.min(1,dt*7);if(falta)halo(i,q.muebles[i].x,q.muebles[i].y+1.42,q.muebles[i].z);});
  if(O.tableros)O.tableros.forEach((g,i)=>{
    const ya=!vivo||p.f===1||!!k.h[i],v=ya?0:k.v[i],b=v===1?0.75+Math.random()*0.25:v===2&&Math.random()<0.35?0.8:0;
    g.r.circ.visible=!ya;const R=g.r,on=v===1?1:v===2?0.3+Math.random()*0.35:0;R.bar.emissiveIntensity=b*0.3;R.fondo.emissiveIntensity=b*0.3;R.luz.material.emissiveIntensity=v===1||b?1.25:0;R.lista.material.emissiveIntensity=!ya&&!v?1:0;
    R.aguja.rotation.z+=(1.07-on*1.75-R.aguja.rotation.z)*Math.min(1,dt*9);for(const a of R.arcos)a.visible=b>0&&Math.random()<(v===1?0.42:0.6);g.arco.visible=ve&&b>0;g.arco.scale.setScalar(0.7+Math.random()*(v===2?0.9:0.45));g.arco.material.opacity=0.5*b;
    if(falta&&!ya&&!v)halo(i,q.tableros[i].x,q.tableros[i].y+1.2,q.tableros[i].z);
  });
  if(O.casa){O.casa.visible=ve&&vivo&&k.e===0;if(O.casa.visible)halo(0,q.deja.x,q.deja.y+0.5,q.deja.z);O.suelo.forEach((g,i)=>{g.visible=!!k&&k.e===2&&!!k.pm===!!i&&!pzpAire(q.id);if(g.visible){g.position.set(k.x,k.y,k.z);g.rotation.y=k.g||0;}});if(k)for(const l of ENCV.liq)l.scale.y=Math.max(0.02,k.l);}
  if(O.armas)O.armas.forEach((a,i)=>{const w=k?.a[i];a.suelo.visible=!!w&&w.s===1&&!st.pm;if(a.suelo.visible){a.suelo.position.set(w.x,w.y+0.05,w.z);halo(i,w.x,w.y+0.3,w.z);}const e=falta&&w&&!w.s?encBicho(o,p,i):null;encClava(a,e||null);if(e&&a.de===e)halo(i,e.x-Math.sin(e.g.rotation.y)*0.25,e.y+1.75,e.z-Math.cos(e.g.rotation.y)*0.25);});
}
/* ---- lo que se lee ---- [parte de la barra, qué se mide, cómo va, qué hacer, ¿a la vista?] */
const encCerca=(s,r)=>!st.pm&&pmCerca(s,r);
const ENC_DICE={
  rastro:(k,q)=>[k.v?clamp(1-Math.hypot(st.x-q.iba.x,st.z-q.iba.z)/48,0.05,1):0,"Las cajas",k.v?"Se las llevaron":"Revisa la caja",k.v&&Math.hypot(st.x-q.iba.x,st.z-q.iba.z)<7?"Está en la mesita, al lado de la cuna":"Sigue las que se le cayeron",k.v&&q.cajas.some(([x,z])=>Math.hypot(st.x-x,st.z-z)<22)],
  letras:(k,q)=>[k.h/3,"Falta",ENC_M.letras.cual(k,q),k.t?"Se trabó y chirrió. Espera":"Abre el cajón de esa letra · "+zmCero(k.h,3),encCerca(q.muebles[1],16)],
  derrama:(k,q)=>[k.l,"Bidón",Math.round(k.l*20)+" de 20 litros",k.e===2?"Quedó en el suelo":k.j!==0?"Lo lleva "+misNombre(k.j)+". Cúbrelo":pendVa(players[0])>EMO_.derrama.desde?"¡Se está derramando! Más lento":st.pm?"Llévaselo a Nacho, al taller":tabRuta(st,{...tabPm(),lugar:"el refugio"},"Toca Z para caminar: así no se derrama","Baja por la boca del metro, sin correr"),k.e===1||k.e===2&&!!k.pm===!!st.pm&&pmCerca(k,30)],
  corriente:(k,q)=>[Object.keys(k.h).length/q.tableros.length,"Circuitos",zmCero(Object.keys(k.h).length,q.tableros.length),"Mete la mano cuando se apague",encCerca(q.tableros[2],17)],
  clavadas:(k,q)=>[k.a.filter(a=>a.s===2).length/k.a.length,"Armas",zmCero(k.a.filter(a=>a.s===2).length,k.a.length),k.a.some(a=>a.s===1)?"Recoge la que cayó":"Busca a las que llevan un arma clavada",encCerca(q.deja,EMO_.clavadas.zona+12)]
};
const ENC_AVISO={ // sonido, qué dice y tono
  acepta:(e,q)=>["interact",q.txt.toUpperCase()+" · "+q.deja.lugar.toUpperCase()],
  seFue:()=>["interact","QUEDÓ VACÍO · SIGUE LAS CAJAS DEL SUELO"],
  ficha:e=>["recoge","FICHA DE "+e.de+" · "+e.h+" DE 3"],traba:()=>[null,"ESE NO ERA · SE TRABÓ EL CAJÓN","#ffb347"],
  levanta:e=>["clang",e.mio?"LLEVAS EL BIDÓN · CAMINA PARA NO DERRAMARLO":""],deja:e=>["clava",e.mio?"DEJASTE EL BIDÓN EN EL SUELO":"EL BIDÓN QUEDÓ EN EL SUELO","#ffb347"],
  llena:()=>["interact","BIDÓN LLENO"],mitad:()=>[null,"QUEDA MENOS DE LA MITAD","#ffb347"],vacio:()=>["clava","SE VACIÓ · QUEDA MÁS EN EL TALLER DEL SUR","#ff5060"],
  circuito:e=>["recoge","CIRCUITO "+e.h+" DE "+e.de],patada:e=>[null,e.mio?"TE DIO LA CORRIENTE · ESPERA A QUE SE APAGUE":"","#ff5060"],
  suelta:()=>["clang","SOLTÓ EL ARMA · RECÓGELA"],arma:e=>["recoge","ARMA "+e.h+" DE "+e.de],
  todo:(e,q)=>["recoge","YA ESTÁ TODO · LLÉVASELO A "+OFI_[e.o].nombre.toUpperCase()]
};
const encDiceO=(o,t)=>{const N=OFI_[o].nombre.toUpperCase();enMetro(players[0])?radioContesta(t,"#d8cfae",N):radio(t,t,"#d8cfae",N);};
const encChispa=s=>audDesde({x:s.x,y:s.y+1.3,z:s.z},()=>{_noiseBurst(0.12,3200,"bandpass",1.4,0.16,900);tone(100,100,0.16,"sawtooth",0.05);});
function encSuceso(e){
  const q=ENC_.lista[e.o]?.[e.n];if(!q)return;
  if(e.t==="cumple"){
    sfx("recoge");encDiceO(e.o,q.fin);toast("ENCARGO CUMPLIDO · "+OFI_[e.o].nombre.toUpperCase()+" · +"+q.xp+" XP"+(e.mas?" · LLEGÓ LLENO":""),"#83ffd7",true);
    const da={...q.da};if(e.mas)for(const k in q.extra)da[k]=(da[k]||0)+q.extra[k];recogido(Object.entries(da).map(([id,n])=>backpack.items[id].name+(n>1?" ×"+n:"")+" · al alijo"));addXP(q.xp);
    if(!enRed){inventario.refrescar();cicloGuardar();}return;
  }
  if(e.t==="poca"){encDiceO(e.o,q.poca);toast("NO ALCANZA · RELLÉNALO EN EL TALLER DEL SUR","#ffb347",true);return;}
  if(e.t==="acepta"){encDiceO(e.o,q.pide);if(!enRed)cicloGuardar();}
  if(e.t==="todo"||e.t==="levanta"&&e.primera)encDiceO(e.o,q.halla);
  if(e.t==="traba")audDesde({...q.muebles[e.c],y:1.2},()=>{tone(420,690,0.5,"sawtooth",0.07);tone(655,1010,0.42,"sawtooth",0.04);_noiseBurst(0.4,1900,"bandpass",3,0.12,2600);});
  if(e.t==="patada"){encChispa(q.tableros[e.i]);puff(q.tableros[e.i].x,1.5,q.tableros[e.i].z,14,0x9fd4ff,1.4,0.5);}
  ENCV.nuevo=12;const a=ENC_AVISO[e.t]?.(e,q);if(!a)return;
  if(a[0]&&!pzpSuena(e))sfx(a[0]);if(a[1])(e.mio&&(e.t==="levanta"||e.t==="deja")?pzpDice:toast)(a[1],a[2]||"#83ffd7",true);
}
// en el mapa grande, siempre; en el chico, solo el que se sigue o el que está cerca
function encMapa(c,X,Z,grande){
  if(!ciclo.on||red.duelo||introActiva(INT.p))return;
  for(const o in ENC_.lista){
    const q=encDe(ciclo.alijo,o),p=ENCV.p[o];if(!q||!p.k||p.n!==(ciclo.alijo.enc[o]||0))continue;
    const sigue=mapaToca("e:"+o);
    encMetas(p,q,o).forEach((s,i)=>{
      if(s.x===undefined||!grande&&!sigue&&Math.hypot(s.x-st.x,s.z-st.z)>(s.r||60))return; // la zona de otro encargo, solo si uno está adentro
      const x=X(s.x),z=Z(s.z);
      if(s.r){const R=Math.abs(X(s.x+s.r)-x);c.save();c.beginPath();c.arc(x,z,R,0,6.3);c.fillStyle=sigue?"rgba(214,168,60,.16)":"rgba(236,230,214,.1)";c.fill();c.strokeStyle=sigue?MAPA.ocre:MAPA.papel;c.lineWidth=grande?2.5:1.5;c.stroke();c.restore();}
      else(sigue?mapaMeta:mapaOtra)(c,x,z,grande?1.7:1);
      if(grande&&!i){const t=OFI_[o].nombre.toUpperCase()+" · "+s.nombre;c.fillStyle=MAPA.papel;c.strokeText(t,x,z-13);c.fillText(t,x,z-13);}
    });
  }
}
// un cuadro (lo llama el bucle)
function updEnc(dt){
  if(!started||!ciclo.on)return;
  const E=ENCV.p,A=ciclo.alijo;if(!enRed&&!paused)for(const e of encPaso(E,A,dt,players))encSuceso({...e,mio:e.j===players[0]});
  let d=null,cual=null;
  for(const o in ENC_.lista)for(const q of ENC_.lista[o]){
    const vivo=encVivo(o,q);encDibuja(o,q,vivo,dt);
    if(vivo&&!E[o].f&&!d){const w=ENC_DICE[q.modo](E[o].k,q);if(w[4]){d=w;cual=q;}}
  }
  if(!paused&&ENCV.nuevo>0)ENCV.nuevo-=dt;
  const va=!!d&&!red.duelo&&ZMV.el.hidden&&PMV.el.hidden;if(ENCV.el.hidden===va)ENCV.el.hidden=!va;
  if(va){wT(ecTit,cual.txt);wS(ecBarra,"width",pct(clamp(d[0],0,1)*100));wT(ecQue,d[1]);wT(ecVa,d[2]);wT(ecNota,d[3]);}
  if(paused||st.pm)return;
  // sonidos que salen de algo que está ahí: el zumbido y las chispas de cada tablero, y la bencina que cae
  const q=encDe(A,"mecanico"),k=q&&encVivo("mecanico",q)&&!E.mecanico.f?E.mecanico.k:null;if(!k)return;
  if(q.modo==="corriente"&&encCerca(q.tableros[2],20)){
    k.v.forEach((v,i)=>{if(v!==ENCV.v[i]&&!k.h[i]&&(v===1||v===2))encChispa(q.tableros[i]);ENCV.v[i]=v;});
    if((ENCV.t-=dt)<0){ENCV.t=0.5;k.v.forEach((v,i)=>{if(v===1&&!k.h[i])audDesde({x:q.tableros[i].x,y:1.5,z:q.tableros[i].z},()=>tone(100,100,0.55,"sawtooth",0.018));});}
  }
  if(q.modo==="derrama"&&k.e===1&&k.j===0&&pendVa(players[0])>EMO_.derrama.desde&&(ENCV.t-=dt)<0){ENCV.t=0.32;_noiseBurst(0.16,700,"bandpass",1.2,0.13,320);puff(st.x+Math.sin(st.face||0)*0.35,st.y+0.7,st.z+Math.cos(st.face||0)*0.35,3,0xb5753c,0.5,0.4);}
}
