/* Metrorunners · js/juego/inventario-vista.js — la pantalla de la mochila: ranuras de equipo, cuadrícula, comparación y fabricación.
   Se maneja con mouse (arrastrar), teclado (flechas) o mando. Las reglas están en js/backpack.js y js/juego/cuadricula.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const inventario=(()=>{
  const el=$("backpack"),campo=$("invCampo"),ficha=$("invFicha"),fabrica=$("invFabrica"),fueraEl=$("invFuera"),pesoEl=$("invPeso");
  const RAN=[["principal","Principal"],["secundaria","Secundaria"],["cuerpo","Cuerpo a cuerpo"],["chaleco","Chaleco"],["lanzable","Lanzable 1"],["lanzable2","Lanzable 2"]];
  const G=CONFIG.inventario,nodo=(tag,clase,texto)=>{const n=document.createElement(tag);if(clase)n.className=clase;if(texto!=null)n.textContent=texto;return n;};
  const num=v=>String(Math.round(v*10)/10).replace(".",","),armaDe=id=>CONFIG.armas[id];
  const cu=()=>backpack.rejilla(),enRanura=r=>r==="chaleco"?backpack.chaleco:backpack.ranura(r);
  campo.style.setProperty("--an",G.ancho);campo.style.setProperty("--al",G.alto);

  let sel=null,mira=null;     // {id, p: pieza de la cuadrícula} o {id, r: ranura}: lo elegido y lo que está bajo el puntero
  let lleva=null;             // lo que se está moviendo: {id, p|r, giro, x, y, mx, my}. mx,my: de dónde se agarró, en casillas
  let cur=null;               // cursor de teclado y mando: {z:"campo",x,y} · {z:"ran",i} · {z:"fab",i}; null si se usa el mouse
  let seguro=0,nota="",firma="",conMando=false,previo=null,repite=0,clic={t:0,id:null},aprieta=null;
  const sombra=nodo("div","sombra"),fantasma=nodo("div","fantasma");fantasma.hidden=true;el.append(fantasma);

  /* ---- dibujo ---- */
  function icono(id,r){
    const i=nodo("i","obj"),[w,h]=G.piezas[id];
    i.style.backgroundImage="url(img/objetos/"+id+".png)";
    i.style.width=w*92/(r?h:w)+"%";i.style.height=h*92/(r?w:h)+"%";
    if(r)i.classList.add("gira");
    return i;
  }
  const cuenta=(id,n)=>armaDe(id)&&!armaDe(id).lanza?armaDe(id).mun?backpack.cargador(id)+"/"+armaDe(id).cap:"":n>1||G.piezas[id][2]>1?"×"+n:"";
  function caja(n,x,y,id,r){const [w,h]=cu().lados(id,r);n.style.cssText=`left:calc(var(--c)*${x});top:calc(var(--c)*${y});width:calc(var(--c)*${w});height:calc(var(--c)*${h})`;}
  function pieza(p){
    const n=nodo("div","pz "+backpack.items[p.id].kind);
    if(p.x>=0)caja(n,p.x,p.y,p.id,p.r);
    n.dataset.p=cu().piezas.indexOf(p);
    n.setAttribute("aria-label",backpack.items[p.id].name+(p.n>1?", "+p.n:""));
    n.append(icono(p.id,p.r),nodo("b","",cuenta(p.id,p.n)));
    n.classList.toggle("sel",!!sel&&sel.p===p);n.classList.toggle("va",!!lleva&&lleva.p===p);
    return n;
  }
  function ranura([r,nombre],i){
    const id=enRanura(r),n=nodo("div","ran"+(id?"":" vacia"));
    n.dataset.r=r;n.append(nodo("small","",nombre));
    if(id)n.append(icono(id,0),nodo("b","",cuenta(id,backpack.quantity(id))));
    n.classList.toggle("sel",!!sel&&sel.r===r);n.classList.toggle("mano",!!id&&AR.id===id);n.classList.toggle("va",!!lleva&&lleva.r===r);
    n.classList.toggle("cur",!!cur&&cur.z==="ran"&&cur.i===i);
    n.classList.toggle("acepta",!!lleva&&lleva.r!==r&&sirve(lleva.id,r));
    return n;
  }
  const sirve=(id,r)=>r==="chaleco"?backpack.items[id].kind==="armor":armaDe(id)?.ranura===r.replace("2","");
  const huella=()=>backpack.weight()+AR.id;
  function dibujar(){
    const C=cu(),kg=backpack.weight(),max=backpack.maxWeight();
    if(sel&&(sel.p?!C.piezas.includes(sel.p):enRanura(sel.r)!==sel.id))sel=null;
    mira=null;
    pesoEl.firstChild.style.width=Math.min(100,kg/max*100)+"%";pesoEl.lastChild.textContent=num(kg)+" / "+num(max)+" kg";
    pesoEl.className=kg/max>=CONFIG.peso.sinDobleSalto?"lleno":kg/max>CONFIG.peso.libre?"medio":"";
    const R=RAN.map(ranura);
    $("invIzq").replaceChildren(...R.slice(0,3));$("invDer").replaceChildren(...R.slice(3));
    campo.replaceChildren(...C.piezas.filter(p=>p.x>=0).map(pieza),sombra);
    const F=C.piezas.filter(p=>p.x<0);
    fueraEl.hidden=!F.length;fueraEl.replaceChildren(nodo("span","","Sin lugar:"),...F.map(pieza));
    const L=backpack.recetas();
    fabrica.hidden=!L.length;
    fabrica.querySelector("ul").replaceChildren(...L.map((q,i)=>{
      const li=nodo("li"),b=nodo("button");b.type="button";b.disabled=!q.puede;b.dataset.f=i;
      if(cur&&cur.z==="fab"&&cur.i===i)b.className="cur";
      b.append(icono(q.id,0),nodo("strong","",backpack.items[q.id].name+(q.qty?" ×"+q.qty:"")),nodo("small","",Object.entries(q.cost).map(([id,n])=>backpack.items[id].name+" "+backpack.quantity(id)+"/"+n).join(" · ")));
      li.append(b);return li;}));
    firma=huella();
    marcar();fichar();
  }
  // dónde caería lo que se lleva, o la casilla del cursor
  function marcar(){
    const C=cu();sombra.className="sombra";sombra.replaceChildren();
    if(lleva&&lleva.x!=null){
      const i=C.piezas.indexOf(lleva.p);
      caja(sombra,lleva.x,lleva.y,lleva.id,lleva.giro);
      sombra.classList.add(i<0||C.prueba(i,lleva.x,lleva.y,lleva.giro)?"si":"no");
      if(cur)sombra.append(icono(lleva.id,lleva.giro));
    }else if(cur&&cur.z==="campo"&&!lleva){
      const p=enCasilla(cur.x,cur.y);sombra.classList.add("cur");
      if(p)caja(sombra,p.x,p.y,p.id,p.r);else sombra.style.cssText=`left:calc(var(--c)*${cur.x});top:calc(var(--c)*${cur.y});width:var(--c);height:var(--c)`;
    }
  }
  const enCasilla=(x,y)=>cu().piezas.find(p=>{const [w,h]=cu().lados(p.id,p.r);return p.x>=0&&x>=p.x&&x<p.x+w&&y>=p.y&&y<p.y+h;});

  /* ---- ficha y comparación con lo que llevas puesto ---- */
  // [nombre, valor, unidad, 1 si más es mejor o -1 si menos es mejor]
  const DATOS=[["Daño",a=>a.dano*(a.perdigones||1),"",1],["Tiros por segundo",a=>1/a.cad,"",1],["Carga",a=>a.cap||0,"",1],["Alcance",a=>a.alcance,"m",1],["Ruido",a=>a.ruido,"m",-1],["Peso",a=>a.peso,"kg",-1]];
  const DATOS_CH=[["Protección",a=>a.rating,"",1],["Peso",a=>a.w,"kg",-1]];
  function comparar(id){
    const a=armaDe(id),it=backpack.items[id];
    if(!a&&it.kind!=="armor")return null;
    const otro=a?a.lanza?null:backpack.ranura(a.ranura):backpack.chaleco,de=q=>a?armaDe(q):backpack.items[q];
    const grupo=Object.keys(backpack.items).filter(q=>a?armaDe(q)?.ranura===a.ranura:backpack.items[q].kind==="armor").map(de),contra=otro&&otro!==id?otro:null;
    const t=nodo("div","datos");
    if(contra)t.append(nodo("p","","Comparado con "+backpack.items[contra].name));
    for(const [nombre,f,u,mejor] of a?DATOS:DATOS_CH){
      const max=Math.max(...grupo.map(f)),v=f(de(id));if(!max)continue;
      const fila=nodo("div","dato"),barra=nodo("i"),lleno=nodo("u"),dif=nodo("em");lleno.style.width=v/max*100+"%";barra.append(lleno);
      if(contra){
        const o=f(de(contra)),d=Math.round((v-o)*10)/10,m=nodo("s");m.style.left=o/max*100+"%";barra.append(m);
        dif.textContent=d?(d>0?"▲ ":"▼ ")+num(Math.abs(d)):"=";if(d)dif.className=d*mejor>0?"mejor":"peor";
      }
      fila.append(nodo("span","",a&&a.ranura==="cuerpo"&&nombre==="Tiros por segundo"?"Golpes por segundo":nombre),barra,nodo("b","",num(v)+(u?" "+u:"")),dif);t.append(fila);
    }
    return t;
  }
  function fichar(){
    const q=lleva||mira||sel||cursorEn();
    ficha.replaceChildren();
    if(nota)ficha.append(nodo("p","nota",nota));
    if(!q){if(!nota)ficha.append(nodo("p","vacio","Elige algo para ver qué es y compararlo con lo que llevas."));return;}
    const it=backpack.items[q.id],a=armaDe(q.id),izq=nodo("div","que"),n=backpack.quantity(q.id),bot=nodo("div","bot");
    izq.append(nodo("h3","",it.name),nodo("p","",a?(a.mun?CONFIG.municion[a.mun].nombre+": "+backpack.quantity(a.mun)+" de reserva":a.lanza?"Lanzable":"Cuerpo a cuerpo"):it.text));
    if(it.limit)izq.append(nodo("p","chico","Llevas "+n+" · "+num(n*it.w)+" kg"));
    const boton=(t,f,clase)=>{const b=nodo("button",clase,t);b.type="button";b.addEventListener("click",f);bot.append(b);};
    if(!lleva){
      if(q.r){if(q.r!=="cuerpo")boton("Guardar",()=>usar(q));}
      else if(it.kind!=="material"&&q.id!=="cartucho")boton(it.kind==="supply"?"Usar":"Equipar",()=>usar(q));
      if(!backpack.fija(q.id))boton(seguro>0?"¿Seguro? Se pierde":"Dejar",()=>dejar(q),"dejar");
    }
    izq.append(bot);ficha.append(izq);
    const t=comparar(q.id);if(t)ficha.append(t);
  }
  function ayuda(){
    $("invAyuda").textContent=conMando?"A toma y pone · X equipa o usa · Y gira lo que llevas, o deja · RB ordena · B cierra":
      "Arrastra para mover · R gira · doble clic equipa o usa · O ordena · también con flechas y Enter";
  }

  /* ---- acciones ---- */
  const suena=()=>{if(typeof sfx==="function")sfx("interact");};
  function avisar(t){nota=t;dibujar();nota="";}
  function usar(q){
    if(q.r){if(q.r==="cuerpo")return;if(backpack.sacarDeRanura(q.r)){sel=null;suena();dibujar();}else avisar("No hay lugar en la mochila para guardarlo.");return;}
    if(backpack.items[q.id].kind==="material")return;
    if(backpack.use(q.id))suena();
  }
  // por ahora lo que se deja se pierde: por eso pide confirmar
  function dejar(q){
    if(backpack.fija(q.id)){avisar("Es de tu vocación: siempre la llevas.");return;}
    if(seguro<=0||!sel||sel.id!==q.id){sel=q;dibujar();seguro=2.5;fichar();return;}
    seguro=0;sel=null;
    if(backpack.soltar(q.id,q.p?q.p.n:undefined))suena();
    dibujar();
  }
  function ordenar(){suelta();avisar(backpack.ordenar()?"":"Así ya es como mejor caben.");suena();}
  function tomar(q,giro){lleva={...q,giro,x:null,y:null};sel=q;seguro=0;}
  function suelta(){lleva=null;fantasma.hidden=true;}
  function girar(){
    if(!lleva||G.piezas[lleva.id][0]===G.piezas[lleva.id][1])return;
    lleva.giro=lleva.giro?0:1;
    const [w,h]=cu().lados(lleva.id,lleva.giro);lleva.mx=w/2;lleva.my=h/2;
    if(aprieta)arrastrar(aprieta.x,aprieta.y);
    else if(cur&&cur.z==="campo"){lleva.x=cur.x=Math.min(cur.x,G.ancho-w);lleva.y=cur.y=Math.min(cur.y,G.alto-h);marcar();}
  }
  // deja lo que se lleva en la ranura r, o en la cuadrícula si no hay
  function poner(r){
    const L=lleva,C=cu();let ok=false;suelta();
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
    const n=e.target.closest?.("[data-p],[data-r]");if(!n||!el.contains(n))return null;
    if(n.dataset.r){const id=enRanura(n.dataset.r);return id?{id,r:n.dataset.r}:null;}
    const p=cu().piezas[n.dataset.p];return p?{id:p.id,p}:null;
  };
  function arrastrar(px,py){
    const b=campo.getBoundingClientRect(),c=b.width/G.ancho,[w,h]=cu().lados(lleva.id,lleva.giro),m=el.getBoundingClientRect();
    const dentro=px>b.left-c/2&&px<b.right+c/2&&py>b.top-c/2&&py<b.bottom+c/2;
    lleva.x=dentro?clamp(Math.round((px-b.left)/c-lleva.mx),0,G.ancho-w):null;lleva.y=dentro?clamp(Math.round((py-b.top)/c-lleva.my),0,G.alto-h):null;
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
        const q=aprieta.q,giro=q.p?q.p.r:0,[w,h]=cu().lados(q.id,giro),b=campo.getBoundingClientRect(),c=b.width/G.ancho,enCampo=q.p&&q.p.x>=0;
        tomar(q,giro);
        // se agarra del punto que se tocó; desde una ranura, del centro
        lleva.mx=enCampo?clamp((aprieta.x0-b.left)/c-q.p.x,0,w):w/2;lleva.my=enCampo?clamp((aprieta.y0-b.top)/c-q.p.y,0,h):h/2;
        dibujar();
      }
      if(lleva)arrastrar(e.clientX,e.clientY);
      return;
    }
    if(lleva||cur)return;
    const q=bajoPuntero(e);
    if((q&&(q.p||q.r))!==(mira&&(mira.p||mira.r))){mira=q;if(seguro<=0)fichar();}
  });
  addEventListener("pointerup",e=>{
    if(el.hidden||!aprieta||e.button)return;
    const q=aprieta.q;aprieta=null;
    if(lleva){poner(e.target.closest?.("[data-r]")?.dataset.r||null);return;}
    const t=performance.now(),doble=t-clic.t<380&&clic.id===q.id;
    clic={t:doble?0:t,id:q.id};
    if(doble){usar(q);return;}
    sel=q;seguro=0;dibujar();
  });
  addEventListener("pointercancel",()=>{if(aprieta){aprieta=null;suelta();if(!el.hidden)dibujar();}});
  fabrica.addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(b)fabricar(+b.dataset.f);});
  function fabricar(i){const q=backpack.recetas()[i];if(q&&q.puede){q.hacer();suena();}}

  /* ---- teclado y mando: un cursor que recorre ranuras, cuadrícula y fabricación ---- */
  function cursorEn(){
    if(!cur)return null;
    if(cur.z==="campo"){const p=enCasilla(cur.x,cur.y);return p?{id:p.id,p}:null;}
    if(cur.z==="ran"){const r=RAN[cur.i][0],id=enRanura(r);return id?{id,r}:null;}
    return null;
  }
  function mover(dx,dy){
    if(aprieta)return;
    seguro=0;sel=null;
    if(!cur){cur={z:"campo",x:0,y:0};dibujar();return;}
    if(cur.z==="campo"){
      const [w,h]=lleva?cu().lados(lleva.id,lleva.giro):[1,1],p=lleva?null:enCasilla(cur.x,cur.y);
      let x=cur.x+dx,y=cur.y+dy;
      while(p&&(dx||dy)&&enCasilla(x,y)===p){x+=dx;y+=dy;} // salta la pieza entera
      if(x<0)cur={z:"ran",i:3+Math.min(2,y>>1)};
      else if(y+h>G.alto){if(!lleva&&!fabrica.hidden)cur={z:"fab",i:0};}
      else if(y>=0&&x+w<=G.ancho)cur={z:"campo",x,y};
    }else if(cur.z==="ran"){
      const col=cur.i/3|0,fil=cur.i%3;
      if(col&&dx>0)cur={z:"campo",x:0,y:fil*2};
      else cur.i=clamp(col+dx,0,1)*3+clamp(fil+dy,0,2);
    }else{
      if(dx<0||cur.i+dy<0)cur={z:"campo",x:0,y:G.alto-1};else cur.i=clamp(cur.i+dy,0,backpack.recetas().length-1);
    }
    if(lleva){
      const [w,h]=cu().lados(lleva.id,lleva.giro);
      if(cur.z==="campo"){lleva.x=cur.x=Math.min(cur.x,G.ancho-w);lleva.y=cur.y=Math.min(cur.y,G.alto-h);}else lleva.x=lleva.y=null;
    }
    dibujar();
    if(cur.z==="fab")fabrica.querySelector(".cur")?.scrollIntoView({block:"nearest"});
  }
  function aceptar(){
    if(aprieta)return;
    if(!cur){mover(0,0);return;}
    if(cur.z==="fab"){fabricar(cur.i);return;}
    if(lleva){poner(cur.z==="ran"?RAN[cur.i][0]:null);return;}
    const q=cursorEn();if(!q)return;
    tomar(q,q.p?q.p.r:0);
    if(q.p){cur.x=lleva.x=q.p.x;cur.y=lleva.y=q.p.y;}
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
    else if(toca(5))ordenar();
    else if(toca(1)){if(lleva){suelta();dibujar();}else closeBackpack();}
  }

  $("invOrdenar").addEventListener("click",ordenar);
  return{
    get abierto(){return!el.hidden;},
    abrir(banco){
      $("backpackTitle").textContent=backpack.banco(banco)?"Banco de trabajo":"Mochila";
      sel=mira=cur=previo=aprieta=null;suelta();seguro=0;nota="";conMando=false;
      el.hidden=false;ayuda();dibujar();campo.focus({preventScroll:true});
      invCuerpo.abrir();
    },
    cerrar(){suelta();aprieta=null;backpack.banco(false);el.hidden=true;invCuerpo.cerrar();},
    refrescar(){if(!el.hidden&&!lleva)dibujar();},
    // lo llama el bucle en cada cuadro: mando, confirmación que vence y lo que cambie solo (en red la partida sigue)
    cuadro(dt){
      if(el.hidden)return;
      if(seguro>0&&(seguro-=dt)<=0)fichar();
      if(huella()!==firma){if(lleva&&(lleva.p?!cu().piezas.includes(lleva.p):enRanura(lleva.r)!==lleva.id)){aprieta=null;suelta();}dibujar();}
      mando(dt);
    }
  };
})();
