/* Metrorunners · js/juego/salida.js — cada salida deja algo: al volver a PM-01 se ve qué se ganó, la racha y qué falta poco para lograr; afuera, lo que se recoge
   avisa si sirve para eso y el mapa grande marca dónde buscarlo. Reglas de la racha en pendientes.js; números en CONFIG.volver.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const SAL={t:0,sube:0,metas:[],pide:0,lugares:[],lugT:0};
const SALIDA=(()=>{const el=document.createElement("section");el.id="salida";el.hidden=true;el.setAttribute("aria-live","polite");stage.append(el);return el;})();
const TRIUNFO=(()=>{const el=document.createElement("section");el.id="triunfo";el.hidden=true;stage.append(el);return el;})();
function salidaNueva(){SAL.t=0;SALIDA.hidden=TRIUNFO.hidden=true;SAL.metas=[];SAL.pide=0;}

/* ---- lo que falta poco ---- */
const salLlevo=id=>(ciclo.alijo.stock[id]||0)+backpack.quantity(id);
// cuánto cuesta conseguir una unidad: lo que sale a montones pesa poco
const salCuesta=id=>1/(CONFIG.inventario.piezas[id]?.[2]||1);
// las mejoras que ya se podrían pagar, de lo más cercano a lo más lejano: {nombre, pide, falta:{id: n}, k}
function metasLista(){
  const A=ciclo.alijo,L=alijoMejoras().filter(m=>!m.nota).map(m=>({nombre:m.nombre.split(" · ")[0],pide:m.cost}));
  for(const m of L){m.falta=Object.fromEntries(Object.entries(m.pide).map(([id,n])=>[id,n-salLlevo(id)]).filter(q=>q[1]>0));m.k=Object.entries(m.falta).reduce((t,[id,n])=>t+n*salCuesta(id),0);}
  return L.sort((a,b)=>a.k-b.k);
}
const metaRevisa=()=>SAL.metas=metasLista();
// lo que se agrega a la línea de algo recogido (recogido, avisos.js); "" si no sirve para nada cercano
function metaDice(nom){
  if(!ciclo.on||red.duelo||!ciclo.fuera)return"";
  const id=Object.keys(backpack.items).find(k=>backpack.items[k].name===nom),antes=SAL.metas.filter(m=>m.falta[id]).map(m=>m.nombre);if(!id||!antes.length)return"";
  const L=metaRevisa(),ya=L.find(m=>antes.includes(m.nombre)&&!Object.keys(m.falta).length);
  if(ya)return"ya alcanza: "+ya.nombre;
  const m=L.find(m=>antes.includes(m.nombre)&&!m.falta[id])||L.find(m=>m.falta[id]);
  return!m?"":m.falta[id]?(m.falta[id]>1?"faltan ":"falta ")+m.falta[id]+" para "+m.nombre:"completo para "+m.nombre;
}
// la clase de lugar donde más sale algo; "" si no sale de los muebles
function metaClase(id){
  if(VOL_.otros[id])return VOL_.otros[id];
  let c="",m=0;for(const k in BOT.lugares){const v=BOT.lugares[k].valor[id]||0;if(v>m){m=v;c=k;}}return c;
}
const metaDonde=id=>id==="pieza"?"de noche, en las zonas peligrosas":VOL_.donde[metaClase(id)]?"en "+VOL_.donde[metaClase(id)]:Object.values(CAZ_.jefes).some(D=>[D.suelta.comun[0],D.suelta.rara[0]].includes(id))?"cazando jefes":"";
// lo que más cuesta de lo que le falta a la meta más cercana
const metaBusca=()=>{const m=SAL.metas.find(m=>m.k>0);return m?Object.keys(m.falta).sort((a,b)=>m.falta[b]*salCuesta(b)-m.falta[a]*salCuesta(a))[0]:"";};
// en el mapa grande: los muebles sin revisar más cercanos donde suele salir
function metaMapa(c,X,Z){
  if(!ciclo.on||red.duelo||introActiva(INT.p)||!hayOficio(ciclo.alijo,"medica"))return; // antes de Catalina, una sola cosa a la vez
  const now=performance.now();
  if(now>SAL.lugT){
    SAL.lugT=now+1500;metaRevisa();const id=metaBusca(),k=id&&metaClase(id),o=st.pm?RESC_PM:st,D=CAJAS[datoCual(ciclo.alijo)];
    SAL.busca=id;SAL.lugares=k?CAJAS.filter(q=>q.lugar===k&&!abreEn(q)&&(q.y||0)<2.5&&!(D&&Math.hypot(q.x-D.x,q.z-D.z)<30)).map(q=>[q,Math.hypot(q.x-o.x,q.z-o.z)]).sort((a,b)=>a[1]-b[1]).reduce((L,[q])=>L.length<VOL_.cierre.marcas&&L.every(p=>Math.hypot(p.x-q.x,p.z-q.z)>25)?[...L,q]:L,[]):[];
  }
  if(!SAL.busca)return;const t="¿"+backpack.items[SAL.busca].name.toUpperCase()+"?";
  SAL.lugares.forEach((q,i)=>{const x=X(q.x),z=Z(q.z);c.save();c.lineWidth=5;c.strokeStyle="#000";c.strokeRect(x-5,z-5,10,10);c.lineWidth=2.5;c.strokeStyle=MAPA.papel;c.strokeRect(x-5,z-5,10,10);c.restore();if(!i){c.strokeText(t,x,z+20);c.fillText(t,x,z+20);}}); // el nombre, solo en el más cercano
}

/* ---- la racha ---- */
function rachaPone(r,mas=0){const S=prog.sal;prog.sal={r,m:Math.max(S.m,r),n:S.n+mas,g:S.g||0};saveProg();}
const rachaPierde=()=>rachaPone(0); // al morir: queda en la mochila perdida (soltarBolsa)
function rachaVuelve(b){rachaPone(Math.max(prog.sal.r,Math.min(b.racha,rachaTope(ciclo.alijo))));b.racha=0;}

// lo que espera en la compuerta con r salidas seguidas; se toma ahí mismo, una vez por cada salida que contó (racha-vista.js)
// n: las salidas que lleva el personaje; con la racha en el máximo, dicen cuál toca
const rachaDa=(r,n=prog.sal.n)=>{const R=VOL_.racha;return r<R.topeMax?R.compuerta[r-1]||null:R.siempre[n%R.siempre.length];};

/* ---- los que esperan ---- lo que cambió en PM-01 mientras no estabas. Sale de las reglas de vecinos.js: aquí solo se dice, una cosa, la más grave */
const gentePasa=v=>Object.fromEntries(Object.keys(v.g).map(id=>[id,vecEtapa(v.g[id])]));
// horas del juego que le quedan a quien está grave si no llega lo que le falta (la misma cuenta de vecPaso); 0 si no se puede decir
function genteHoras(v,id){
  const p=v.g[id],i=p.d.indexOf(vecDano(p)),f=i===0?1:i===2?clamp((0.6-v.aire)/0.6,0,1):0;if(f<=0.05)return 0;
  const h=24*Math.max((1-p.d[i])/(f*[VEC_.mal.hambre,VEC_.mal.sed,VEC_.mal.aire][i]*VEC_.gente[id].fragil[i]),v.ult+VEC_.entre-v.dia);return h<=VOL_.gente.horas?Math.max(1,Math.round(h)):0;
}
// v: los vecinos (VECV.v) · antes: gentePasa al salir · trae: conservas que vienen en la mochila · guarda: las que ya están en el alijo. Devuelve {id: de quién es la cara, t, n, mal, que: lo que dirá quien te recibe, come: [días de comida que hay, días que traes], si la noticia es de comida}
function genteDice(v,antes,trae=0,med=false,guarda=0){
  if(!v)return null;const V=vecVivos(v),hay=v.comida+guarda*VEC_.caja,come2=[hay/Math.max(1,V.length),trae*VEC_.caja/Math.max(1,V.length)],N=id=>VEC_.gente[id].nombre.split(" ")[0],G=VOL_.gente,peor=L=>L.sort((a,b)=>vecDano(v.g[b])-vecDano(v.g[a]))[0],dias=q=>{const d=Math.floor(q/Math.max(1,V.length));return d<1?"menos de un día":d===1?"un día":d+" días";};
  const m=antes&&vecMuertos(v).filter(id=>antes[id]<4).pop();if(m)return{id:m,t:"Murió "+N(m),n:G.muere,mal:2,que:"luto"};
  const come=trae?(trae>1?"Tus "+trae+" conservas son ":"Tu caja de conservas es ")+dias(trae*VEC_.caja)+" más de comida. Déjala en el alijo".replace("Déjala",trae>1?"Déjalas":"Déjala"):"";
  const por=id=>{const c=vecCausa(v.g[id]);if(c==="hambre"&&come)return come;if({hambre:hay<V.length,sed:v.agua<1,aire:v.aire<0.6}[c])return G[c];return c==="aire"&&VEC_.gente[id].enfermo&&!v.g[id].sano&&!med?G.pulmones:med?G.cuidan:G.sana;}; // solo se culpa a lo que falta ahora
  const g=peor(V.filter(id=>vecEtapa(v.g[id])>=3));const hs=g&&[G.hambre,G.aire].includes(por(g))&&genteHoras(v,g);if(g)return{id:g,t:N(g)+" está grave",n:hs?(por(g)===G.hambre?"Sin comida":"Con este aire")+(hs>1?" le quedan unas "+hs+" horas":" le queda una hora"):por(g),mal:2,que:"grave"};
  const e=antes&&peor(V.filter(id=>vecEtapa(v.g[id])>antes[id]));if(e)return{id:e,t:N(e)+" empeoró mientras no estabas",n:por(e),mal:1};
  if(hay<V.length*G.pocos)return{come:come2,id:v.g.norma.muere?V[0]:"norma",t:hay<1?"No queda comida":"Comida para "+dias(hay),n:come||G.hambre,mal:1,que:trae?"":"poca"};
  const s=antes&&V.find(id=>vecEtapa(v.g[id])<antes[id]);if(s)return{id:s,t:N(s)+" está mejor",n:come||G.mejor,mal:0,que:"mejor"};
  if(trae)return{come:come2,id:v.g.norma.muere?V[0]:"norma",t:"Trajiste "+dias(trae*VEC_.caja)+" de comida",n:trae>1?"Déjalas en el alijo":"Déjala en el alijo",mal:0,que:""};
  const x=peor(V.filter(id=>vecEtapa(v.g[id])>=1));if(x)return{id:x,t:N(x)+(vecEtapa(v.g[x])>1?" sigue mal":" anda decaído".replace("decaído",G.ella.includes(x)?"decaída":"decaído")),n:por(x),mal:1};
  return{come:come2,id:V.includes("norma")?"norma":V[0],t:"Están todos bien",n:"Hay comida para "+dias(hay),mal:0};
}
const genteLuto=()=>!!VECV.v&&!!ciclo.salida?.gente&&vecMuertos(VECV.v).some(id=>ciclo.salida.gente[id]<4);
const genteAhora=()=>introActiva(INT.p)?null:genteDice(VECV.v,ciclo.salida?.gente,backpack.quantity("conservas"),oficioEsta("medica"),ciclo.alijo.stock.conservas||0);
// la semana de comida: una marca por día, lo que hay y, en otro color, lo que traes. come: genteDice
function genteSemana([hay,trae]){
  const S=VOL_.gente.semana,a=Math.floor(hay),b=Math.floor(hay+trae),p=salEl("p","","semana");for(let i=0;i<S;i++)p.append(salEl("s","",i<a?"si":i<b?"trae":""));
  p.append(salEl("span",b>=S?"Hay comida para la semana":S-b===1?"Falta 1 para la semana":"Faltan "+(S-b)+" para la semana"));return p;
}
function genteFila(){
  const q=genteAhora();if(!q||!q.id)return[];
  const g=salEl("section","","gente"),c=salEl("i"),t=salEl("div");g.dataset.mal=q.mal;if(q.que)g.dataset.que=q.que;c.style.backgroundImage="url(img/retratos/vec-"+q.id+".webp)";t.append(salEl("strong",q.t),salEl("small",q.n));if(q.come)t.append(genteSemana(q.come));g.append(c,t);return[g];
}

/* ---- el cierre ---- s: con qué se salió (nuevaSalida) */
function salidaCierra(s){
  const B=CONFIG.base.bonoRegreso,A=ciclo.alijo,xp=Math.max(0,xpTotal()-s.xp),kg=Math.max(0,backpack.weight()-s.peso),r=prog.sal.r,aire=aireTotal(ciclo.aire)/s.ref>=B.aireMinimo;
  const bono=Math.round(xp*((aire?B.xp:0)+VOL_.racha.paga*r)),cuenta=rachaCuenta(s.t||0,xp,kg);
  if(cuenta)rachaPone(Math.min(rachaTope(A),r+1),1);
  if(bono){if(enRed)misionPide("ciclo","bono",bono);else addXP(bono);} // en red lo suma el servidor y contesta "guarda": si lo sumara solo este navegador, el nivel de acá y el de allá se separan y al subir la vida se llena de mentira
  metaRevisa();
  if(!cuenta){toast("DE VUELTA EN PM-01","#83ffd7");salidaCorta();return;}
  const d={lvl:salNivel(s.xp),seg:s.t,xp,bono,kg,r:prog.sal.r,sube:prog.sal.r>r,bajas:prog.kills-(s.k??prog.kills),pend:(A.pend||[]).length-(s.p??0),trae:salTrae(s.stock)};salidaMuestra(d);recibeLlega(d);
}
// una salida demasiado corta no tiene cierre; pero si alguien murió o está grave salen a buscarte igual, una vez por noticia
function salidaCorta(){
  const g=genteAhora();if(!["luto","grave"].includes(g?.que)||SAL.aviso===g.que+g.id)return;
  SAL.luto=genteLuto();recibeLlega({lvl:prog.lvl,r:prog.sal.r,trae:[]});
}
const salVale=id=>CONFIG.inventario.valor[id]?.vale||(CONFIG.inventario.rareza[id]||0)*20,salOrden=(a,b)=>salVale(b[0])-salVale(a[0]); // [id, cuántos], lo mejor primero
// lo mejor de lo que se trae y no se llevaba al salir; primero la comida, que es de todos
function salTrae(antes){
  if(!antes)return[];const M=new Map(antes);
  return backpack.exportState().stock.map(([id,q])=>[id,q-(M.get(id)||0)]).filter(([id,q])=>q>0&&!CONFIG.municion[id]).sort((a,b)=>(b[0]==="conservas")-(a[0]==="conservas")||salOrden(a,b)).slice(0,3);
}
// para qué sirve lo traído: la meta más cercana que lo pide y cuánto se lleva de eso; si ninguna, lo que Nacho le hace al arma
// la primera modificación que pide eso y que le sirve a un arma que llevas
function salMod(id){
  for(const a of Object.keys(TAL_.dura))if(backpack.quantity(a))for(const k in TAL_.mods)if(TAL_.mods[k].cuesta[id]&&modSirve(ciclo.alijo,ARMI,a,k))return{nombre:TAL_.mods[k].nombre.split(":")[0]+" para tu "+ARMAS[a].nombre.split(/ de | \d| cal| \./)[0].toLowerCase(),pide:TAL_.mods[k].cuesta};
}
const salDonde=t=>/ para tu /.test(t)?": taller":": alijo";
function salSirve(id){
  const m=SAL.metas.find(m=>m.pide[id])||hayOficio(ciclo.alijo,"mecanico")&&salMod(id);
  const para=m&&m.nombre.replace(/^(\S+) de \d.*/,(t,a)=>(a==="Alijo"?"un ":"una ")+a.toLowerCase()+" más grande"),y=m&&salLlevo(id)>=m.pide[id];
  return[backpack.items[id].name,!m?"Con esto tienes "+salLlevo(id):Object.keys(m.pide).every(k=>salLlevo(k)>=m.pide[k])?"Ya alcanza"+salDonde(m.nombre):(y?"Completo":salLlevo(id)+" de "+m.pide[id])+" para "+para.replace(/^Encargo/,"el encargo")];
}
// lo próximo del traje; la ropa, solo si queda cerca: una meta a veinte niveles desanima
const salTraje=()=>{const k=habProxima(prog.voc,nivelTraje());if(k&&prog.trajes[prog.voc])return HAB[prog.voc][k].nombre+" con el traje en nivel "+HAB.nivel[k];const n=CONFIG.trajes.niveles.find(n=>n>nivelTraje());return n&&n-nivelTraje()<=VOL_.cierre.cerca?"Ropa nueva con el traje en nivel "+n:"";};
// el nivel que daba esa XP juntada, para saber si en la salida se subió
const salNivel=xp=>{let l=1;while(xp>=need(l))xp-=need(l++);return l;};
/* piezas del panel, también para la mochila perdida (perdida-vista.js) */
const salEl=(t,txt,c)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(c)e.className=c;return e;};
// pie(id): dos líneas debajo del dibujo, [qué, cuánto]
const salCosas=(L,c,pie)=>{const p=salEl("p","",c);for(const [id,q] of L){const o=salEl("em"),k=salEl("i");k.style.backgroundImage="url(img/objetos/"+id+".webp)";k.title=backpack.items[id].name;o.append(k);if(q>1)o.append(salEl("u","×"+q));if(pie){const [a,b]=pie(id),f=salEl("figure"),t=salEl("figcaption",a);t.append(salEl("small",b,/^Ya/.test(b)?"si":""));if(/^Ya/.test(b))o.className="si";f.append(o,t);p.append(f);}else p.append(o);}return p;};
// en dos tiempos: primero lo ganado, grande y al centro (TRIUNFO); después, a la derecha, por qué salir de nuevo (SALIDA)
function salidaMuestra(d){
  const n=salEl,cosas=salCosas;
  const min=Math.max(1,Math.round(d.seg/60)),falta=need(prog.lvl)-prog.xp,subio=prog.lvl>d.lvl,gana="+"+(d.xp+d.bono)+" XP";
  // la línea va de un nivel al otro, como el recorrido del letrero del lugar, y se llena con lo de esta salida
  const via=n("div","","via"),i=n("i"),pc=x=>clamp(x*100,0,100)+"%",va=pc(prog.xp/need(prog.lvl));i.style.width=va;via.append(i,n("b",prog.lvl),n("b",prog.lvl+1));
  // si se subió, primero se completa el nivel de antes y parte de nuevo
  i.animate(subio?[{width:"55%",easing:"ease-in"},{width:"100%",offset:0.42},{width:"0%",offset:0.421,easing:"cubic-bezier(.2,.7,.2,1)"},{width:va}]:[{width:pc((prog.xp-d.xp-d.bono)/need(prog.lvl))},{width:va}],{duration:subio?1700:1300,delay:400,easing:subio?"linear":"cubic-bezier(.2,.7,.2,1)",fill:"backwards"});
  if(subio&&/^NIVEL/.test(toastEl.textContent))toastT=Math.min(toastT,0.1); // ya lo dice el cierre, en grande
  const prox=n("small","","prox"),cerca=falta/need(prog.lvl)<=VOL_.cierre.casi;prox.append(n(cerca?"mark":"span",(cerca?"Te faltan solo ":"A ")+falta+" XP para el nivel "+(prog.lvl+1)),n("span","+"+CJ_.vidaPorNivel+" de vida y golpeas más fuerte","da"));
  const tr=tramoCierre(tabMis()); // la primera mitad de una misión larga: qué quedó hecho y qué queda para la otra salida (tramos.js)
  TRIUNFO.replaceChildren(n("small","De vuelta en PM-01 · "+min+" min"+(subio?" · "+gana:"")),n("h2",subio?"Nivel "+prog.lvl:gana,subio?"nivel":""),via,...(tr?[n("strong",tr[0],"tramo"),n("small",tr[1])]:[]),...(subio?[n("strong","+"+CJ_.vidaPorNivel*(prog.lvl-d.lvl)+" de vida")]:[]),prox); // un solo premio en grande; el que sigue, más chico
  SAL.sube=subio?0:d.xp+d.bono;
  if(salTraje())TRIUNFO.append(n("small",salTraje()));
  if(d.trae.length)TRIUNFO.append(cosas(d.trae,"",salSirve));
  if(subio&&!genteLuto())[392,494,588,784].forEach((f,k)=>audLuego(()=>tone(f,f,0.5+k*0.15,"triangle",0.045),k*130));
  // un solo gancho grande, con su imagen: el dato de Rubén
  const L=[],dt=datoCual(ciclo.alijo),tope=rachaTope(ciclo.alijo),M=SAL.metas,ya=M.find(m=>!m.k),m=M.find(m=>m.k>0);
  if(dt>=0){
    const g=n("article"),da=datoDa(ciclo.alijo,d.r);
    const D=datoDe(ciclo.alijo),[p,...L2]=Object.entries(da),f=n("div","","foto");f.style.backgroundImage="url(img/datos/"+D.id+".webp)";f.append(n("small","El dato de Rubén"),n("h4",datoPremio()),cosas([p]));if(datoPara()){g.className="ayuda";f.append(n("b",datoPara().para));if(L2.length){const q=n("div","","tuyo");q.append(n("small","Y para ti"),n("strong",nombreDe({[L2[0][0]]:1})),cosas([L2.shift()]));f.append(q);}} // el lugar y, encima, el premio
    g.append(f,...(datoPara()?[]:[cosas(L2)]),n("span",CAJAS[dt].rotulo[0]+CAJAS[dt].rotulo.slice(1).toLowerCase()+", a "+datoMetros(CAJAS[dt])+" m"),n("small",D.cuida?"Lo cuidan "+D.cuida+" Pesadillas":"Nadie sabe qué lo cuida",D.cuida?"ojo":""));L.push(g);
  }
  // y, para cerrar lo ganado, adónde ir ahora: la foto del lugar, el premio y a cuántos metros
  if(dt>=0){const D=datoDe(ciclo.alijo),f=n("footer"),t=n("div");f.style.backgroundImage="linear-gradient(90deg,rgb(12 13 12/.86) 30%,rgb(12 13 12/.25)),url(img/datos/"+D.id+".webp)";t.append(n("small","Ahora, a buscar"),n("h4",datoPremio()),n("span",CAJAS[dt].rotulo[0]+CAJAS[dt].rotulo.slice(1).toLowerCase()+", a "+datoMetros(CAJAS[dt])+" m"));f.append(t,cosas([Object.entries(datoDa(ciclo.alijo,d.r))[0]]));TRIUNFO.append(f);}
  // la racha, a palotes como en el muro del baúl: cuántas van y qué dan
  const pal=n("p","","palotes"),q=n("span",d.r>1?d.r+" salidas seguidas":"Volviste entero");
  for(let i=0;i<tope;i++)pal.append(n("s","",i<d.r?"si":""));{const g=n("small","Al salir, en el baúl: ");g.append(n("strong",nombreDe(rachaDa(d.r)||{})));q.append(g);};pal.append(q,cosas(Object.entries(rachaDa(d.r)||{}),"baul"));
  if(ya)L.push(n("p","Ya alcanza: "+ya.nombre));
  else if(m&&!d.trae.some(([id])=>M.some(m=>m.pide[id]))){const id=Object.keys(m.falta).sort((a,b)=>m.falta[b]*salCuesta(b)-m.falta[a]*salCuesta(a));L.push(n("p","Falta poco para "+m.nombre+": "+id.slice(0,2).map(k=>m.falta[k]+" de "+backpack.items[k].name.toLowerCase()).join(" y ")+(id.length>2?" y algo más":""),"poco"));}
  L.push(pal);
  const luto=SAL.luto=genteLuto();SALIDA.replaceChildren(...genteFila(),...(luto&&!datoPara()?[]:L));SALIDA.hidden=!luto;TRIUNFO.hidden=luto;SAL.t=VOL_.cierre.dura-(luto?VOL_.cierre.dato:0); // si murió alguien mientras no estabas, no se festeja: primero, eso
}
// lo que se acaba de tomar del baúl o de la mochila perdida: sus fotos y para qué sirvió. Arriba al centro, sin tapar la mira
function salToma(titulo,L,pie,r=0,lado=false){ // r: la racha, si viene del baúl · lado: aviso chico a un costado que se va solo en 3 s (la mochila recuperada)
  const e=salEl("section","","queda");e.id="trae";e.classList.toggle("solo",r>0);e.classList.toggle("llena",r>=VOL_.racha.topeMax);e.style.animationDuration=VOL_.trae+"s";e.append(salEl("small",titulo),salCosas(L),...(pie?[salEl("strong",pie)]:[]),...(r?[salEl("small","Si mueres, tu racha queda en la mochila: tendrás que ir a buscarla","riesgo")]:[]));
  $("trae")?.remove();e.addEventListener("animationend",q=>{if(q.target===e)e.remove();});if(lado){e.classList.add("lado");e.style.animationDuration="3s";setTimeout(()=>e.remove(),3000);}stage.append(e); // el reloj lo cierra aunque la animación no corra
}
// un cuadro (lo llama el bucle)
// la XP ganada sube desde cero hasta su número
function salidaCuenta(){
  if(TRIUNFO.hidden||!SAL.sube)return;const k=clamp((VOL_.cierre.dura-SAL.t-0.3)/VOL_.cierre.cuenta,0,1);
  wT(TRIUNFO.querySelector("h2"),"+"+Math.round(SAL.sube*(1-Math.pow(1-k,3)))+" XP");if(k===1)SAL.sube=0;
}
function updSalida(dt){
  if(!started||!ciclo.on)return;updReservas(false,dt);updHoja();updAnimo(dt);updPorton();updTorreLejos();updAnimita();updGuirnalda();updLetrero();updPatio();updLlegada();updAcopio();updCamino();updCaja();updMesa();updComida(dt);
  if(ciclo.fuera&&ciclo.salida&&!paused&&!introActiva(INT.p)){ciclo.salida.t=(ciclo.salida.t||0)+dt;if((SAL.pide-=dt)<0){SAL.pide=4;metaRevisa();}}
  if(!TRIUNFO.hidden&&SAL.t<VOL_.cierre.dura-VOL_.cierre.dato){TRIUNFO.hidden=true;SALIDA.hidden=false;datoDice();} // Rubén habla del dato justo cuando aparece
  salidaCuenta();hintEl.classList.toggle("buscar",/Salir a buscar/.test(hintEl._p||""));hintEl.classList.toggle("espera",recibeEsperan()); // salir de nuevo es lo que más importa: su aviso pesa como el panel
  // una cosa a la vez: de espaldas a la compuerta manda el panel; de frente, el cartón que ya dice lo mismo
  stage.classList.toggle("antePuerta",!SALIDA.hidden&&hojaMira());
  if(SAL.t>0&&!paused&&((SAL.t-=dt)<=0||ciclo.fuera)){SAL.t=0;SALIDA.hidden=TRIUNFO.hidden=true;}
}
