/* Metrorunners · js/juego/inventario-vista.js — la pantalla de la mochila: lo que llevas puesto (estaciones de tu línea), cuadrícula, comparación y fabricación.
   Al saquear o en el alijo, al lado se abre una bandeja (saqueo-bandeja.js, ciclo-base.js) y las cosas pasan de un lado a otro.
   Se maneja con mouse (arrastrar), teclado (flechas) o mando. Las reglas están en js/backpack.js y js/juego/cuadricula.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const inventario=(()=>{
  const el=$("backpack"),campo=$("invCampo"),ficha=$("invFicha"),fabrica=$("invFabrica"),fueraEl=$("invFuera"),pesoEl=$("invPeso");
  const RAN=[["principal","Principal"],["secundaria","Secundaria"],["cuerpo","Cuerpo a cuerpo"],["chaleco","Chaleco"],["lanzable","Lanzable"],["lanzable2","Otro lanzable"]]; // las estaciones de la izquierda, de arriba a abajo
  const G=CONFIG.inventario,nodo=(tag,clase,texto)=>{const n=document.createElement(tag);if(clase)n.className=clase;if(texto!=null)n.textContent=texto;return n;};
  const num=v=>String(Math.round(v*10)/10).replace(".",","),armaDe=id=>CONFIG.armas[id];
  const cu=()=>backpack.rejilla(),enRanura=r=>r==="chaleco"?backpack.chaleco:backpack.ranura(r);
  const bandEl=$("invBandeja"),otro=$("invOtro"),otroCampo=$("invOtroCampo"),altoMax=Math.max(...G.mochilas.map(m=>m.alto));
  let band=null,buscaT=0,hp0=0; // band: la bandeja abierta al lado
  {const [a,b]=pesoEl.querySelectorAll("u");a.style.left=CONFIG.peso.libre*100+"%";a.dataset.t="Más lento";b.style.left=CONFIG.peso.sinDobleSalto*100+"%";b.dataset.t="Sin doble salto";}
  campo.style.setProperty("--an",G.ancho);campo.style.setProperty("--al",altoMax);otro.style.setProperty("--an",G.bandeja);

  let sel=null,mira=null;     // {id, p: pieza de la cuadrícula}, {id, r: ranura} o {id, b: pieza de la bandeja}: lo elegido y lo que está bajo el puntero
  let lleva=null;             // lo que se está moviendo: {id, p|r|b, giro, x, y, ban, mx, my}. ban: x,y son de la bandeja · mx,my: de dónde se agarró, en casillas
  const espera=new Map();     // lo que se sacó del otro lado hacia una ranura o casilla: id -> {n: cuántas había, r}. En red llega un instante después
  let cur=null;               // cursor de teclado y mando: {z:"campo",x,y} · {z:"ban",x,y} · {z:"ran",i} · {z:"fab",i}; null si se usa el mouse
  let nota="",dicho={t:"",hasta:0},altoOtro=altoMax,firma="",conMando=false,previo=null,repite=0,clic={t:0,id:null},aprieta=null;
  const sombra=nodo("div","sombra"),fantasma=nodo("div","fantasma");fantasma.hidden=true;el.append(fantasma);

  /* ---- dibujo ---- */
  function icono(id,r){
    const i=nodo("i","obj"),[w,h]=G.piezas[id];
    i.style.backgroundImage="url(img/objetos/"+id+".webp)";
    i.style.width=w*92/(r?h:w)+"%";i.style.height=h*92/(r?w:h)+"%";
    if(r)i.classList.add("gira");
    return i;
  }
  const cuenta=(id,n)=>armaDe(id)&&!armaDe(id).lanza?armaDe(id).mun?backpack.cargador(id)+" / "+armaMia(id).cap:"":n>1?"×"+n:"";
  const calibre=id=>CONFIG.municion[id]?.nombre.match(/[.\d][\d,]*( mm)?/)?.[0]||""; // las cajas de balas se parecen: se lee cuál es
  function caja(n,x,y,id,r){const [w,h]=cu().lados(id,r);n.style.cssText=`left:calc(var(--c)*${x});top:calc(var(--c)*${y});width:calc(var(--c)*${w});height:calc(var(--c)*${h})`;}
  function pieza(p){
    const n=nodo("div","pz "+backpack.items[p.id].kind);
    if(p.x>=0)caja(n,p.x,p.y,p.id,p.r);
    n.dataset.p=cu().piezas.indexOf(p);
    n.setAttribute("aria-label",backpack.items[p.id].name+(p.n>1?", "+p.n:""));
    n.append(icono(p.id,p.r),nodo("small","",calibre(p.id)),nodo("b","",cuenta(p.id,p.n)));
    n.classList.add("r"+rarezaDe(p.id));
    n.classList.toggle("sel",!!sel&&sel.p===p);n.classList.toggle("va",!!lleva&&lleva.p===p);
    return n;
  }
  function piezaOtra(p,i){
    const n=nodo("div",p.oculta?"pz tapada":"pz "+backpack.items[p.id].kind+" r"+rarezaDe(p.id));
    caja(n,p.x,p.y,p.id,p.r);
    if(p.oculta){n.append(nodo("b","","?"));return n;}
    n.dataset.b=i;n.setAttribute("aria-label",backpack.items[p.id].name+(p.n>1?", "+p.n:""));
    n.append(icono(p.id,p.r),nodo("small","",calibre(p.id)),nodo("b","",p.n>1?"×"+p.n:""));
    n.classList.toggle("sel",!!sel&&sel.b===p);n.classList.toggle("va",!!lleva&&lleva.b===p);
    if(!backpack.room(p.id))n.classList.add("nocabe");
    return n;
  }
  function dibujarBandeja(){
    bandEl.hidden=!band;el.classList.toggle("conBandeja",!!band);if(!band)return;
    band.ajusta();
    const L=band.cuad.piezas.filter(p=>p.x>=0),y=otro.scrollTop;
    {const [t,...mas]=band.titulo.split(" · "),h=bandEl.querySelector("h3"),v=bandEl.querySelector(".via i");h.textContent=t;if(mas.length)h.append(nodo("small","",mas.join(" · ")));v.style.width=Math.min(1,band.lleno||0)*100+"%";}
    otro.hidden=!!band.sinCampo;$("invDicho").textContent=band.texto||""; // sinCampo: gente con la que se cambia, no hay dónde dejar cosas
    altoOtro=Math.max(altoMax,...L.map(p=>p.y+band.cuad.lados(p.id,p.r)[1]+(band.alijo?1:0)));otroCampo.style.setProperty("--al",altoOtro);
    otroCampo.replaceChildren(...L.map(p=>piezaOtra(p,band.cuad.piezas.indexOf(p))));
    if(cur&&cur.z==="ban"&&!lleva){const m=nodo("div","sombra cur"),p=enOtra(cur.x,cur.y);if(p)caja(m,p.x,p.y,p.id,p.r);else m.style.cssText=`left:calc(var(--c)*${cur.x});top:calc(var(--c)*${cur.y});width:var(--c);height:var(--c)`;otroCampo.append(m);}
    otro.scrollTop=y;
    if(cur&&cur.z==="ban"){const c=otro.clientWidth/G.bandeja;if((cur.y+1)*c>otro.scrollTop+otro.clientHeight)otro.scrollTop=(cur.y+1)*c-otro.clientHeight;else if(cur.y*c<otro.scrollTop)otro.scrollTop=cur.y*c;}
  }
  const enOtra=(x,y)=>band.cuad.piezas.find(p=>{const [w,h]=band.cuad.lados(p.id,p.r);return p.x>=0&&x>=p.x&&x<p.x+w&&y>=p.y&&y<p.y+h;});
  function ranura([r,nombre],i){
    const id=enRanura(r),n=nodo("div","ran"+(id?"":" vacia"));
    n.dataset.r=r;n.append(nodo("i","est"),nodo("small","",nombre+(id&&AR.id===id?" · en la mano":"")));
    if(id)n.append(icono(id,0),nodo("b","",cuenta(id,backpack.quantity(id))));
    n.classList.toggle("sel",!!sel&&sel.r===r);n.classList.toggle("mano",!!id&&AR.id===id);n.classList.toggle("va",!!lleva&&lleva.r===r);
    n.classList.toggle("cur",!!cur&&cur.z==="ran"&&cur.i===i);
    n.classList.toggle("acepta",!!lleva&&lleva.r!==r&&sirve(lleva.id,r));
    return n;
  }
  const sirve=(id,r)=>r==="chaleco"?backpack.items[id].kind==="armor":armaDe(id)?.ranura===r.replace("2","");
  const huella=()=>backpack.weight()+AR.id+(band?band.titulo:"");
  function dibujar(){
    llego();
    const C=cu(),kg=backpack.weight(),max=backpack.maxWeight();
    if(sel&&!vive(sel))sel=null;
    mira=null;
    pesoEl.querySelector("i").style.width=Math.min(100,kg/max*100)+"%";pesoEl.querySelector("b").textContent=num(kg);pesoEl.querySelector("span").textContent="/ "+num(max)+" kg";
    pesoEl.className=kg/max>=CONFIG.peso.sinDobleSalto?"lleno":kg/max>CONFIG.peso.libre?"medio":"";
    $("invEquipo").replaceChildren(...RAN.map(ranura));
    // las filas que faltan se ven apagadas; el bolsillo, en la esquina de abajo
    const cierre=nodo("div","porAbrir"),bol=nodo("div","bolsillo");
    cierre.style.cssText=`top:calc(var(--c)*${C.alto});height:calc(var(--c)*${altoMax-C.alto})`;cierre.hidden=C.alto>=altoMax;campo.style.setProperty("--hay",C.alto);cierre.append(nodo("span","","Más filas con una mochila mejor, en el alijo de PM-01"));
    bol.style.cssText=`left:calc(var(--c)*${G.ancho-G.bolsillo[0]});top:calc(var(--c)*${C.alto-G.bolsillo[1]});width:calc(var(--c)*${G.bolsillo[0]});height:calc(var(--c)*${G.bolsillo[1]})`;
    campo.replaceChildren(cierre,bol,...C.piezas.filter(p=>p.x>=0).map(pieza),sombra);
    dibujarBandeja();
    const F=C.piezas.filter(p=>p.x<0);
    fueraEl.hidden=!F.length;fueraEl.replaceChildren(nodo("span","","Sin lugar:"),...F.map(pieza));
    const L=hechuras();
    fabrica.hidden=!L.length;fabrica.querySelector("h3").textContent=band?band.rotulo||"Mejoras":"Fabricación";
    fabrica.querySelector("ul").replaceChildren(...L.map((q,i)=>{
      const li=nodo("li"),b=nodo("button");b.type="button";b.disabled=!q.puede;b.dataset.f=i;
      if(cur&&cur.z==="fab"&&cur.i===i)b.className="cur";
      const pide=nodo("small");
      for(const [id,n] of Object.entries(q.cost)){const hay=(q.hay||backpack.quantity)(id),c=nodo("span",hay<n?"falta":"");c.title=backpack.items[id].name;c.setAttribute("aria-label",backpack.items[id].name+", "+hay+" de "+n);c.append(icono(id,0),hay+"/"+n);pide.append(c);}
      if(q.nota)pide.append(nodo("em","",q.nota));
      b.append(q.id?icono(q.id,0):nodo("i","est"),nodo("strong","",q.nombre||backpack.items[q.id].name+(q.qty?" ×"+q.qty:"")),pide);
      li.append(b);return li;}));
    firma=huella();
    marcar();fichar();
  }
  // lo que se puede hacer aquí: fabricar, o mejorar en el alijo
  const hechuras=()=>band?band.mejoras?band.mejoras():[]:backpack.recetas();
  const vive=q=>q.b?!!band&&band.cuad.piezas.includes(q.b):q.p?cu().piezas.includes(q.p):enRanura(q.r)===q.id;
  // dónde caería lo que se lleva, o la casilla del cursor
  function marcar(){
    const C=cu();sombra.className="sombra";sombra.replaceChildren();
    if(lleva&&lleva.x!=null){
      const q=cae();(lleva.ban?otroCampo:campo).append(sombra);
      caja(sombra,q.x,q.y,lleva.id,q.r);
      sombra.classList.add(q.va?"si":"no");
      if(cur)sombra.append(icono(lleva.id,lleva.giro));
    }else if(cur&&cur.z==="campo"&&!lleva){
      campo.append(sombra);
      const p=enCasilla(cur.x,cur.y);sombra.classList.add("cur");
      if(p)caja(sombra,p.x,p.y,p.id,p.r);else sombra.style.cssText=`left:calc(var(--c)*${cur.x});top:calc(var(--c)*${cur.y});width:var(--c);height:var(--c)`;
    }
  }
  // {x, y, r, va}: la casilla donde quedaría lo que se lleva. Si viene del otro lado y justo ahí no cabe, es la primera libre
  function cae(){
    const L=lleva,C=L.ban?band.cuad:cu(),q={x:L.x,y:L.y,r:L.giro},propia=L.ban?L.b:L.p;
    if(propia){const i=C.piezas.indexOf(propia);return{...q,va:i>=0&&!!C.prueba(i,L.x,L.y,L.giro)};}
    if(L.r&&!L.ban)return{...q,va:true};
    if(L.ban?backpack.fija(L.id)||band.alijo&&alijoPeso()+backpack.items[L.id].w>alijoMax():!backpack.room(L.id))return{...q,va:false};
    if(C.prueba(L.id,L.x,L.y,L.giro))return{...q,va:true};
    return{...q,...C.hueco(L.id),va:C.cabe(L.id,1)>0};
  }
  // ya llegó lo que se esperaba: a la ranura elegida; o si se soltó en una casilla y saltó solo a la ranura vacía, a su casilla
  function llego(){
    for(const [id,{n,r}] of espera){
      if(backpack.quantity(id)<=n)continue;
      espera.delete(id);
      if(r)backpack.ponerEnRanura(id,r);
      else{const k=RAN.find(q=>enRanura(q[0])===id);if(k&&backpack.quantity(id)===1)backpack.sacarDeRanura(k[0]);}
    }
  }
  // lo pedido no va a llegar: lo próximo que entre no debe caer donde se eligió para eso
  function olvida(){espera.clear();cu().olvida();band?.cuad.olvida();}
  const enCasilla=(x,y)=>cu().piezas.find(p=>{const [w,h]=cu().lados(p.id,p.r);return p.x>=0&&x>=p.x&&x<p.x+w&&y>=p.y&&y<p.y+h;});

  /* ---- ficha y comparación con lo que llevas puesto ---- */
  // [nombre, valor, unidad, 1 si más es mejor o -1 si menos es mejor]
  const DATOS=[["Daño",a=>a.dano*(a.perdigones||1),"",1],["Tiros por segundo",a=>1/a.cad,"",1],["Carga",a=>a.cap||0,"",1],["Alcance",a=>a.alcance,"m",1],["Ruido",a=>a.ruido,"m",-1],["Peso",a=>a.peso,"kg",-1]];
  const DATOS_CH=[["Protección",a=>a.rating,"",1],["Peso",a=>a.w,"kg",-1]];
  function comparar(id){
    const a=armaDe(id),it=backpack.items[id];
    if(!a&&it.kind!=="armor")return null;
    const otro=a?a.lanza?null:backpack.ranura(a.ranura):backpack.chaleco,de=q=>a?backpack.quantity(q)?armaMia(q):armaDe(q):backpack.items[q];
    const grupo=Object.keys(backpack.items).filter(q=>a?armaDe(q)?.ranura===a.ranura:backpack.items[q].kind==="armor").map(de),contra=otro&&otro!==id?otro:null;
    const t=nodo("div","datos");
    if(contra)t.append(nodo("p","","Comparado con "+backpack.items[contra].name));
    for(const [nombre,f,u,mejor] of a?DATOS:DATOS_CH){
      const max=Math.max(...grupo.map(f)),v=f(de(id));if(!max)continue;
      const fila=nodo("div","dato"),barra=nodo("i"),lleno=nodo("u"),dif=nodo("em");lleno.style.width=v/max*100+"%";barra.append(lleno);
      if(contra){
        const o=f(de(contra)),d=Math.round((v-o)*10)/10,m=nodo("s");m.style.left=o/max*100+"%";barra.append(m);
        dif.textContent=d?(d>0?"▲ ":"▼ ")+num(Math.abs(d)):"";if(d)dif.className=d*mejor>0?"mejor":"peor";
      }
      fila.append(nodo("span","",a&&a.ranura==="cuerpo"&&nombre==="Tiros por segundo"?"Golpes por segundo":nombre),barra,nodo("b","",num(v)+(u?" "+u:"")),dif);t.append(fila);
    }
    return t;
  }
  function fichar(){
    const q=lleva||mira||sel||cursorEn();
    ficha.replaceChildren();
    if(nota)ficha.append(nodo("p","nota",nota));
    if(!q)return;
    const it=backpack.items[q.id],a=armaDe(q.id),izq=nodo("div","que"),n=backpack.quantity(q.id),bot=nodo("div","bot");
    izq.append(nodo("h3","",it.name),nodo("p","",a?(a.mun?CONFIG.municion[a.mun].nombre+": "+backpack.quantity(a.mun)+" de reserva":a.lanza?"Lanzable":"Cuerpo a cuerpo"):it.text));
    if(q.b)izq.append(nodo("p","chico",(q.b.n>1?"Hay "+q.b.n+" · ":"")+num(q.b.n*it.w)+" kg"+(it.limit&&n?" · llevas "+n:"")));
    else if(it.limit)izq.append(nodo("p","chico","Llevas "+n+" · "+num(n*it.w)+" kg"));
    if(q.b&&!nota&&!backpack.room(q.id))izq.append(nodo("p","falta",porque(q.id)));
    if(it.kind==="valor")izq.append(nodo("p","chico","Al guardarlo: +"+Math.round(alijoXP(q.id,1))+" XP"));
    const estado=!q.b&&n&&armaEstado(q.id);if(estado)izq.append(nodo("p","chico",estado));
    const boton=(t,f,clase,tecla)=>{const b=nodo("button",clase);b.type="button";if(tecla)b.append(nodo("kbd","est",tecla));b.append(t);b.addEventListener("click",f);bot.append(b);};
    const usaT=band?"":conMando?"X":"E",dejaT=band?"":conMando?"Y":"Supr"; // con algo abierto al lado, E lo cierra
    if(!lleva&&q.b){
      boton("Tomar",()=>pasar(q));
      if(q.b.n>1)boton("Tomar 1",()=>pasar(q,1));
    }else if(!lleva){
      if(q.r){if(q.r!=="cuerpo")boton("Guardar",()=>usar(q),"",usaT);}
      else if(it.kind!=="material"&&it.kind!=="valor"&&q.id!=="cartucho")boton(it.kind==="supply"?"Usar":"Equipar",()=>usar(q),"",usaT);
      const amigo=!q.r&&CONFIG.municion[q.id]&&pasaA();if(amigo)boton("Pasar "+pasaCuanta(q.id)+(amigo.nombre?" a "+amigo.nombre:" al jugador "+amigo.id),()=>munPasa(q.id));
      if(!backpack.fija(q.id)&&(band||escenas.current==="superficie"))boton(band?band.verbo:"Dejar en el suelo",()=>dejar(q),"dejar",dejaT);
    }
    izq.append(bot);ficha.append(izq);
    const t=comparar(q.id);if(t)ficha.append(t);
  }
  const todo=()=>!!band&&!band.alijo&&!band.sinCampo; // de un mueble o un bulto se puede tomar todo de una vez
  function ayuda(){
    const rot=(b,k,t)=>{b.querySelector("kbd").textContent=k;b.querySelector("span").textContent=t;};
    rot($("invOrdenar"),conMando?"RB":todo()?"T":"O",todo()?"Tomar todo":"Ordenar");rot($("backpackClose"),conMando?"B":band?"E":"I","Cerrar");
    if(band?.sinCampo){$("invAyuda").textContent=conMando?"A cambia":"Clic en una línea para cambiar";return;}
    if(band){$("invAyuda").textContent=conMando?band.alijo?"A toma y pone · X pasa al otro lado · Y gira":"A y X pasan al otro lado":"Doble clic pasa al otro lado · arrastra para elegir dónde · R gira";return;}
    $("invAyuda").textContent=conMando?"A toma y pone · X equipa o usa · Y gira lo que llevas, o deja":
      "Arrastra para mover · R gira · doble clic equipa o usa";
  }

  /* ---- acciones ---- */
  const suena=()=>{if(typeof sfx==="function")sfx("interact");};
  function avisar(t){nota=t;dicho={t,hasta:performance.now()+G.avisoMs};dibujar();nota="";}
  // algo cambió solo (la red, un compañero): se vuelve a dibujar sin borrar el aviso que se está leyendo
  function cambio(){
    if(band)band.ajusta();
    if(band?.alijo)updReservas(true);
    if(aprieta&&!vive(aprieta.q)&&!lleva)aprieta=null;
    if(lleva&&!vive(lleva)){const b=lleva.b;aprieta=null;suelta();if(b){avisar("Ya no está: lo sacaron antes.");return;}}
    nota=performance.now()<dicho.hasta?dicho.t:"";dibujar();nota="";
  }
  // por qué no entra a la mochila
  const porque=id=>backpack.weight()+backpack.items[id].w>backpack.maxWeight()?"Pesa demasiado: deja algo primero.":ARMAS[id]&&!ARMAS[id].lanza&&backpack.quantity(id)?"Ya llevas una igual.":"No te cabe: haz lugar en la mochila.";
  // de un lado al otro: de la bandeja a la mochila, o al revés
  function pasar(q,n){
    let k=0,falta="";
    if(q.b){
      if(q.b.oculta)return;
      k=band.sacar(q.b,n||q.b.n);dicho.hasta=0;
      if(!k&&!(enRed&&(band.alijo||band.red)&&backpack.room(q.id))){olvida();avisar(porque(q.id));return;}
    }else{
      if(backpack.fija(q.id)){avisar("Es tuya: siempre la llevas.");return;}
      n=n||(q.p?q.p.n:backpack.quantity(q.id));if(q.p)cu().saca(q.p);
      k=band.meter(q.id,n);dicho.hasta=0;
      if(!k){olvida();avisar(band.alijo?"El alijo está lleno.":"Ahí no cabe.");return;}
      if(k<n)falta="No cupo todo: quedan "+(n-k)+" en la mochila.";
    }
    sel=null;suena();if(falta)avisar(falta);else dibujar();
  }
  function tomarTodo(){
    if(!band||band.alijo)return;
    let k=0;aprieta=null;suelta();
    // primero lo más raro, por si no cabe todo
    for(const p of band.cuad.piezas.filter(p=>!p.oculta).sort((a,b)=>rarezaDe(b.id)-rarezaDe(a.id)))k+=band.sacar(p,p.n);
    if(k)suena();dibujar();
  }
  function usar(q){
    if(band){pasar(q);return;}
    if(q.r){if(q.r==="cuerpo")return;if(backpack.sacarDeRanura(q.r)){sel=null;suena();dibujar();}else avisar("No hay lugar en la mochila para guardarlo.");return;}
    if(["material","valor"].includes(backpack.items[q.id].kind))return;
    if(backpack.use(q.id))suena();
  }
  // con la bandeja abierta va ahí; si no, a un bulto en el suelo
  function dejar(q){
    if(band){pasar(q);return;}
    if(backpack.fija(q.id)){avisar("Es tuya: siempre la llevas.");return;}
    if(escenas.current!=="superficie"){avisar("Aquí adentro, guárdalo en el alijo.");return;}
    if(bultoDejar(q.id,q.p?q.p.n:backpack.quantity(q.id))){sel=null;suena();dibujar();}
    else avisar("Ese bulto ya está lleno.");
  }
  // con el alijo abierto se ordenan los dos lados
  function ordenar(){aprieta=null;suelta();const a=backpack.ordenar(),b=!!band?.alijo&&band.cuad.ordenar();avisar(a||b?"":"Así ya es como mejor caben.");suena();}
  function tomar(q,giro){lleva={...q,giro,x:null,y:null,ban:false};sel=q;}
  function suelta(){lleva=null;fantasma.hidden=true;otro.classList.remove("acepta");}
  // la casilla del cursor es la de lo que se lleva, sin salirse de su lado
  function conCur(){
    const [w,h]=cu().lados(lleva.id,lleva.giro),ban=cur.z==="ban";
    if(!ban&&cur.z!=="campo"){lleva.x=lleva.y=null;return;}
    lleva.ban=ban;lleva.x=cur.x=Math.min(cur.x,(ban?G.bandeja:G.ancho)-w);lleva.y=cur.y=Math.min(cur.y,(ban?Math.min(altoOtro,band.cuad.alto):cu().alto)-h);
  }
  function girar(){
    if(!lleva||G.piezas[lleva.id][0]===G.piezas[lleva.id][1])return;
    lleva.giro=lleva.giro?0:1;
    const [w,h]=cu().lados(lleva.id,lleva.giro);lleva.mx=w/2;lleva.my=h/2;
    if(aprieta)arrastrar(aprieta.x,aprieta.y);
    else if(cur){conCur();marcar();}
  }
  // deja lo que se lleva en la ranura r, o en la cuadrícula si no hay
  function poner(r){
    const L=lleva,C=cu(),q=L.x!=null?cae():null;let ok=false;suelta();dicho.hasta=0;
    if(L.b&&q&&L.ban&&!r){ // dentro de la misma bandeja: solo cambia de lugar
      if(q.va&&band.cuad.mover(band.cuad.piezas.indexOf(L.b),q.x,q.y,q.r)){sel=vive(L)?{id:L.id,b:L.b}:null;suena();dibujar();}else avisar("Ahí no cabe.");
      return;
    }
    if(L.b){ // de la bandeja a la mochila: a la ranura o a la casilla elegida
      if(!q&&!r){dibujar();return;}
      if(r&&!sirve(L.id,r)){avisar("Ahí no va.");return;}
      espera.set(L.id,{n:backpack.quantity(L.id),r});
      if(!r&&q.va)C.pide(L.id,q.x,q.y,q.r);
      pasar(L);return;
    }
    if(q&&L.ban&&!r){if(q.va)band.cuad.pide(L.id,q.x,q.y,q.r);pasar(L);return;}
    if(r)ok=L.r===r||sirve(L.id,r)&&backpack.ponerEnRanura(L.id,r);
    else if(L.x==null)ok=true; // fuera de todo: vuelve a su lugar
    else if(L.p)ok=C.mover(C.piezas.indexOf(L.p),L.x,L.y,L.giro);
    else{
      // sobre otra del mismo tipo, se cambian; si no, se guarda donde se soltó
      const [w,h]=C.lados(L.id,L.giro),bajo=enCasilla(Math.floor(L.x+w/2),Math.floor(L.y+h/2));
      if(bajo&&sirve(bajo.id,L.r))ok=backpack.ponerEnRanura(bajo.id,L.r);
      else if(L.r==="cuerpo"){avisar("Siempre llevas algo para pelear de cerca: cámbialo por otro.");return;}
      else if((ok=backpack.sacarDeRanura(L.r))){const i=cu().piezas.findIndex(p=>p.id===L.id);if(i>=0)cu().mover(i,L.x,L.y,L.giro);}
    }
    if(ok)suena();
    const p=cu().piezas.find(p=>p===L.p)||cu().piezas.find(p=>p.id===L.id),k=RAN.find(q=>enRanura(q[0])===L.id);
    sel=k?{id:L.id,r:k[0]}:p?{id:L.id,p}:null;
    if(ok)dibujar();else avisar("Ahí no cabe.");
  }

  /* ---- mouse ---- */
  const bajoPuntero=e=>{
    const n=e.target.closest?.("[data-p],[data-r],[data-b]");if(!n||!el.contains(n))return null;
    if(n.dataset.b){const b=band?.cuad.piezas[n.dataset.b];return b?{id:b.id,b}:null;}
    if(n.dataset.r){const id=enRanura(n.dataset.r);return id?{id,r:n.dataset.r}:null;}
    const p=cu().piezas[n.dataset.p];return p?{id:p.id,p}:null;
  };
  function arrastrar(px,py){
    const b=campo.getBoundingClientRect(),c=b.width/G.ancho,[w,h]=cu().lados(lleva.id,lleva.giro),m=el.getBoundingClientRect(),o=otro.getBoundingClientRect();
    const en=q=>px>q.left-c/2&&px<q.right+c/2&&py>q.top-c/2&&py<q.bottom+c/2,ban=conCampo()&&en(o),q=ban?otroCampo.getBoundingClientRect():b;
    lleva.ban=ban;lleva.x=lleva.y=null;
    if(ban||en(b)){
      lleva.x=clamp(Math.round((px-q.left)/c-lleva.mx),0,(ban?G.bandeja:G.ancho)-w);
      lleva.y=clamp(Math.round((py-q.top)/c-lleva.my),0,Math.max(0,(ban?Math.min(altoOtro,band.cuad.alto):cu().alto)-h));
    }
    otro.classList.toggle("acepta",ban&&!lleva.b);
    fantasma.hidden=false;fantasma.replaceChildren(icono(lleva.id,lleva.giro));
    fantasma.style.cssText=`width:${w*c}px;height:${h*c}px;left:${px-m.left-lleva.mx*c}px;top:${py-m.top-lleva.my*c}px`;
    marcar();
  }
  el.addEventListener("pointerdown",e=>{
    if(cur||conMando){const b=e.target.closest("button");cur=null;conMando=false;ayuda();suelta();if(!b)dibujar();}
    if(e.target.closest("button"))return;
    const q=bajoPuntero(e);
    if(e.button===2){if(q&&!lleva)usar(q);return;}
    if(e.button||!q)return;
    e.preventDefault();campo.focus({preventScroll:true});
    aprieta={q,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};
  });
  el.addEventListener("contextmenu",e=>e.preventDefault());
  addEventListener("pointermove",e=>{
    if(el.hidden)return;
    if(aprieta){
      aprieta.x=e.clientX;aprieta.y=e.clientY;
      if(!lleva&&Math.hypot(e.clientX-aprieta.x0,e.clientY-aprieta.y0)>5){
        const q=aprieta.q,giro=q.p?q.p.r:q.b?q.b.r:0,[w,h]=cu().lados(q.id,giro),s=q.p||q.b,b=(q.b?otroCampo:campo).getBoundingClientRect(),c=b.width/(q.b?G.bandeja:G.ancho),enCampo=s&&s.x>=0;
        tomar(q,giro);
        // se agarra del punto que se tocó; desde una ranura, del centro
        lleva.mx=enCampo?clamp((aprieta.x0-b.left)/c-s.x,0,w):w/2;lleva.my=enCampo?clamp((aprieta.y0-b.top)/c-s.y,0,h):h/2;
        dibujar();
      }
      if(lleva)arrastrar(e.clientX,e.clientY);
      return;
    }
    if(lleva||cur)return;
    const q=bajoPuntero(e);
    if((q&&(q.p||q.r||q.b))!==(mira&&(mira.p||mira.r||mira.b))){mira=q;fichar();}
  });
  addEventListener("pointerup",e=>{
    if(el.hidden||!aprieta||e.button)return;
    const q=aprieta.q;aprieta=null;
    if(lleva){poner(e.target.closest?.("[data-r]")?.dataset.r||null);return;}
    const t=performance.now(),doble=t-clic.t<380&&clic.id===q.id;
    clic={t:doble?0:t,id:q.id};
    if(doble){usar(q);return;}
    sel=q;dibujar();
  });
  addEventListener("pointercancel",()=>{if(aprieta){aprieta=null;suelta();if(!el.hidden)dibujar();}});
  fabrica.addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(b)fabricar(+b.dataset.f);});
  function fabricar(i){const q=hechuras()[i];if(q&&q.puede){q.hacer();suena();}}

  /* ---- teclado y mando: un cursor que recorre ranuras, cuadrícula y fabricación ---- */
  function cursorEn(){
    if(!cur)return null;
    if(cur.z==="campo"){const p=enCasilla(cur.x,cur.y);return p?{id:p.id,p}:null;}
    if(cur.z==="ban"){const b=band&&enOtra(cur.x,cur.y);return b&&!b.oculta?{id:b.id,b}:null;}
    if(cur.z==="ran"){const r=RAN[cur.i][0],id=enRanura(r);return id?{id,r}:null;}
    return null;
  }
  const conCampo=()=>!!band&&!band.sinCampo;
  function mover(dx,dy){
    if(aprieta)return;
    sel=null;
    if(!cur){cur=band?.sinCampo&&!fabrica.hidden?{z:"fab",i:0}:{z:conCampo()?"ban":"campo",x:0,y:0};dibujar();return;}
    if(cur.z==="campo"){
      const [w,h]=lleva?cu().lados(lleva.id,lleva.giro):[1,1],p=lleva?null:enCasilla(cur.x,cur.y);
      let x=cur.x+dx,y=cur.y+dy;
      while(p&&(dx||dy)&&enCasilla(x,y)===p){x+=dx;y+=dy;} // salta la pieza entera
      if(x<0&&band?.sinCampo){}
      else if(x<0)cur=band?{z:"ban",x:G.bandeja-1,y:Math.max(0,y)}:{z:"ran",i:Math.min(RAN.length-1,y)};
      else if(y+h>cu().alto){if(!lleva&&!fabrica.hidden)cur={z:"fab",i:0};}
      else if(y>=0&&x+w<=G.ancho)cur={z:"campo",x,y};
    }else if(cur.z==="ban"){
      const [w]=lleva?cu().lados(lleva.id,lleva.giro):[1],p=lleva?null:enOtra(cur.x,cur.y);let x=cur.x+dx,y=cur.y+dy;
      while(p&&(dx||dy)&&x>=0&&x<G.bandeja&&enOtra(x,y)===p){x+=dx;y+=dy;}
      if(x<0)cur={z:"ran",i:Math.min(RAN.length-1,y)};
      else if(x+w>G.bandeja)cur={z:"campo",x:0,y:Math.min(y,cu().alto-1)};
      else if(y>=0&&y<band.cuad.alto)cur={z:"ban",x,y};
    }else if(cur.z==="ran"){
      if(dx>0)cur={z:conCampo()?"ban":"campo",x:0,y:Math.min(cur.i,cu().alto-1)};
      else cur.i=clamp(cur.i+dy,0,RAN.length-1);
    }else{
      if(dx<0||cur.i+dy<0)cur={z:"campo",x:0,y:cu().alto-1};else cur.i=clamp(cur.i+dy,0,hechuras().length-1);
    }
    if(lleva)conCur();
    dibujar();
    if(cur.z==="fab")fabrica.querySelector(".cur")?.scrollIntoView({block:"nearest"});
  }
  function aceptar(){
    if(aprieta)return;
    if(!cur){mover(0,0);return;}
    if(cur.z==="fab"){fabricar(cur.i);return;}
    if(lleva){poner(cur.z==="ran"?RAN[cur.i][0]:null);return;}
    const q=cursorEn();if(!q)return;
    if(q.b&&!band.alijo){pasar(q);return;}
    const s=q.p||q.b;tomar(q,s?s.r:0);
    if(s){lleva.ban=!!q.b;cur.x=lleva.x=s.x;cur.y=lleva.y=s.y;}
    dibujar();
  }
  const conCursor=f=>{const q=cursorEn()||sel;if(q&&!lleva)f(q);};
  // con la mochila abierta ninguna otra tecla del juego responde; I y Escape las atiende bucle.js
  const FLECHAS={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  addEventListener("keydown",e=>{
    if(el.hidden)return;
    if(e.code==="Escape"&&lleva){e.preventDefault();e.stopImmediatePropagation();aprieta=null;suelta();dibujar();return;}
    if(["KeyI","Escape","Tab","F5","F11","F12"].includes(e.code))return;
    e.stopImmediatePropagation();
    if((e.code==="Enter"||e.code==="Space")&&!cur&&e.target?.tagName==="BUTTON")return; // el navegador aprieta el botón
    e.preventDefault();
    if(conMando){conMando=false;ayuda();}
    if(band&&e.code==="KeyE"&&!e.repeat){closeBackpack();return;}
    if(band&&e.code==="KeyT"){if(!e.repeat)tomarTodo();return;}
    if(FLECHAS[e.code]){mover(...FLECHAS[e.code]);return;}
    if(e.repeat)return;
    if(e.code==="KeyR")girar();
    else if(e.code==="KeyO")ordenar();
    else if(e.code==="Enter"||e.code==="Space")aceptar();
    else if(e.code==="KeyE")conCursor(usar);
    else if(e.code==="Delete")conCursor(dejar);
  },true);
  function mando(dt){
    let gp=null;
    try{gp=gpId!==null&&[...navigator.getGamepads()].find(p=>p&&p.index===gpId);}catch(e){}
    if(!gp){previo=null;return;}
    const b=gp.buttons.map(x=>x.pressed),ax=gp.axes[0]||0,ay=gp.axes[1]||0;
    const dx=b[14]||ax<-0.55?-1:b[15]||ax>0.55?1:0,dy=dx?0:b[12]||ay<-0.55?-1:b[13]||ay>0.55?1:0;
    if(!previo){previo={b,dx,dy};repite=0.45;return;} // recién abierta: el botón que la abrió no cuenta
    const gira=previo.dx!==dx||previo.dy!==dy,ant=previo;previo={b,dx,dy};
    if(!conMando&&(gira&&(dx||dy)||b.some((v,i)=>v&&!ant.b[i]))){conMando=true;ayuda();}
    const toca=i=>b[i]&&!ant.b[i];
    if(dx||dy){if(gira){mover(dx,dy);repite=0.32;}else if((repite-=dt)<=0){mover(dx,dy);repite=0.1;}}
    if(toca(0))aceptar();
    else if(toca(2))conCursor(usar);
    else if(toca(3)){if(lleva)girar();else conCursor(dejar);}
    else if(toca(5)){if(band&&!band.alijo)tomarTodo();else ordenar();}
    else if(toca(1)){if(lleva){suelta();dibujar();}else closeBackpack();}
  }

  $("invOrdenar").addEventListener("click",()=>todo()?tomarTodo():ordenar());
  return{
    get abierto(){return!el.hidden;},
    // con algo abierto al lado el mundo sigue andando
    get sigue(){return!!band;},
    abrir(banco,otra=null){
      $("backpackTitle").textContent=backpack.banco(banco)?"Banco de trabajo":otra?.nombre||"Mochila";
      band=otra;buscaT=0;hp0=st.hp;otro.scrollTop=0;
      sel=mira=cur=previo=aprieta=null;suelta();nota="";dicho.hasta=0;olvida();conMando=false;
      el.hidden=false;ayuda();dibujar();campo.focus({preventScroll:true});
      invCuerpo.abrir();
    },
    olvida,
    cerrar(){suelta();aprieta=null;olvida();if(band){if(band.alijo)alijoRecuerda();band=null;bultosLimpiar();}backpack.banco(false);el.hidden=true;invCuerpo.cerrar();},
    refrescar(){if(!el.hidden)cambio();},
    // lo llama el bucle en cada cuadro: mando, confirmación que vence y lo que cambie solo (en red la partida sigue)
    cuadro(dt){
      if(el.hidden)return;
      if(band){
        if(st.hp<hp0-0.5||st.inmovil){closeBackpack();return;} // si te pegan, se cierra
        hp0=st.hp;
        const p=band.cuad.piezas.find(q=>q.oculta);
        if(p&&(buscaT+=dt)>=G.buscar[rarezaDe(p.id)]){buscaT=0;delete p.oculta;sfx(rarezaDe(p.id)>1?"recoge":"interact");if(!lleva)dibujar();}
      }
      if(huella()!==firma)cambio();
      if(dicho.hasta&&performance.now()>dicho.hasta){dicho.hasta=0;fichar();}
      // arrastrando cerca del borde de arriba o de abajo, la bandeja se corre
      if(lleva&&aprieta&&lleva.ban){
        const o=otro.getBoundingClientRect(),c=o.width/G.bandeja,v=aprieta.y<o.top+c/2?-1:aprieta.y>o.bottom-c/2?1:0,y=otro.scrollTop;
        if(v){otro.scrollTop+=v*c*G.corre*dt;if(otro.scrollTop!==y)arrastrar(aprieta.x,aprieta.y);}
      }
      mando(dt);
    }
  };
})();
