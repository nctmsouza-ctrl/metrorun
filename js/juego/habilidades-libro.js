/* Metrorunners · js/juego/habilidades-libro.js — el libro (K, o desde Ajustes): qué hace cada habilidad, las de las otras vocaciones, y todas las teclas
   del juego, que se cambian haciendo clic en la suya y apretando la nueva (teclas.js). Estilo en css/habilidades.css.
   Solo en el navegador. Script clásico: el orden de carga de index.html importa. */
"use strict";
const HTIPO={tactica:["Táctica","Gasta tu recurso"],comodidad:["Comodidad","Solo hay que esperar"],definitiva:["Definitiva","Se carga peleando"],extra:["Nueva, a prueba","Solo hay que esperar"]};
// qué hace cada una, sin números. recurso: cómo se llena el de esa vocación
const HLIBRO={
  atleta:{recurso:"Se llena solo, y mucho más rápido corriendo a fondo.",tactica:"Te lanzas de hombro hacia donde miras. Derribas y dejas aturdidos a los que se crucen.",
    comodidad:"Tiendes un cable desde tus pies hasta el piso o el techo al que apuntas. Cualquiera se desliza por él, de ida o de vuelta.",definitiva:"Por unos segundos ningún golpe te bota: aguantas con lo último de vida. Al terminar, recuperas una parte.",extra:"Un esquive corto hacia donde caminas; quieto, hacia atrás. Mientras dura, los golpes no te alcanzan."},
  ingeniero:{recurso:"Se junta sola de a poco, y bastante más con cada enemigo que vences.",tactica:"Pones una torreta que dispara clavos al enemigo más cercano que vea, hasta que se agota.",
    comodidad:"Dejas a punto tu arma y las de los que estén cerca: por unos segundos nadie tiene que recargar (la ballesta recarga más rápido). Las balas salen igual de la mochila.",definitiva:"Disparas un gancho al muro o al techo que miras y te lleva volando. Salta para soltarte en el aire. No hay que cargarlo peleando.",extra:"Le pones una placa al compañero que miras; si no hay nadie, a ti. Anula los tres golpes que siguen."},
  medica:{recurso:"Se prepara sola de a poco.",tactica:"Disparas un dardo que cura al compañero y duerme al enemigo. Si no hay nadie en la mira, te lo pones tú.",
    comodidad:"Instalas un purificador: dentro del círculo, nadie gasta filtro ni se ahoga, y las heridas se curan de a poco.",definitiva:"Levantas de golpe a todos los caídos cercanos y curas al resto. También te levanta a ti.",extra:"Por unos segundos corres más rápido, sin cansarte y sin que nada te agarre. Al caído que tocas lo levantas al tiro."},
  veterinario:{recurso:"Crece sola de a poco. Tu perro te cuida la espalda y, en una cacería, te guía al rastro sin que se lo pidas.",tactica:"Marcas al enemigo en la mira y tu perro corre a morderlo y le corta el ataque. Marcado, todos le hacen más daño.",
    definitiva:"Llegan perros callejeros que pelean a tu lado y te siguen por un rato.",extra:"Si hay un compañero caído, tu perro corre y lo levanta; a ti también. Si no, se lleva por un rato a la criatura que miras. A los jefes no."},
  grafitera:{recurso:"Se llena sola, y más con cada golpe que das.",tactica:"Lanzas una bomba de pintura. Los que alcanza quedan ciegos, lentos y marcados.",
    comodidad:"Por unos segundos tus balas llevan pintura: la criatura a la que le das se queda sin atacar un momento. A los jefes solo los marca.",definitiva:"Pintas un mural que aturde a los de cerca y distrae al resto. Por 25 segundos es un refugio: a su lado no te persiguen. A los jefes no los detiene.",extra:"Te cubres de pintura y las criaturas te pierden por unos segundos. Se corta si atacas, y a los jefes no los engaña."},
  cantante:{recurso:"Sube solo, y más con cada golpe que das.",tactica:"Un golpe de bajo que empuja lejos a todos los que tienes delante.",
    comodidad:"Lanzas un parlante que suena fuerte: la horda va hacia él y se olvida de ustedes.",definitiva:"Tocas tu canción, y el equipo que esté cerca recarga mucho más rápido, recibe la mitad del daño y no gasta filtro.",extra:"Tocas una marcha: tú y los que estén cerca corren más rápido y sin cansarse por unos segundos."}
};
const habIcono=(v,k)=>"img/habilidades/"+v+"-"+k+".svg";
const LIBRO=(()=>{
  const el=document.createElement("div");el.id="libro";el.className="hoja";el.hidden=true;
  el.innerHTML='<section><header><nav><button type="button" data-hoja="ver">Habilidades</button><button type="button" data-hoja="teclas">Teclas</button></nav><button type="button" data-cerrar><kbd class="est" data-k="Esc" data-m="B"></kbd>Cerrar</button></header><main></main><footer aria-live="polite"><p></p><span></span></footer></section>';
  stage.append(el);
  const cuerpo=el.querySelector("main"),aviso=el.querySelector("footer p"),botones=el.querySelector("footer span");
  let hoja="ver",voc=null,elige=null,volver=false; // volver: se abrió desde Ajustes, también en la pantalla de inicio, y al cerrar se vuelve ahí · elige: la acción que espera su tecla nueva
  const nodo=(t,c,txt)=>{const n=document.createElement(t);if(c)n.className=c;if(txt!=null)n.textContent=txt;return n;};
  const boton=(txt,f,c)=>{const b=nodo("button",c,txt);b.type="button";b.addEventListener("click",f);return b;};
  const di=(t,...b)=>{aviso.textContent=t;botones.replaceChildren(...b);};
  const quien=l=>"“"+TECLAS.find(q=>q[0]===l)[1]+"”";
  const tecla=l=>{
    const b=boton(elige===l?"aprieta…":teclaVe(l),()=>pide(l),"tecla est"+(elige===l?" espera":""));
    b.dataset.accion=l;b.setAttribute("aria-label","Cambiar la tecla de "+quien(l)+", ahora "+teclaVe(l));return b;
  };
  const deja=()=>{elige=tEspera=null;};
  function pide(l){
    elige=l;tEspera=(c,nombre)=>recibe(c,nombre);
    di("Aprieta la tecla nueva para "+quien(l)+". Esc cancela.");dibuja();
  }
  function recibe(c,nombre){
    const l=elige;
    if(c==="Escape"){deja();di("Sin cambios.");dibuja();return;}
    if(T_NO.test(c)){di("Esa tecla la usa el navegador. Prueba con otra; Esc cancela.");return;}
    deja();
    const otra=teclaDuena(c),pone=()=>{teclaPone(l,c,nombre);sfx("interact");di(otra&&otra!==l?"Listo: "+quien(l)+" quedó en "+nombre+" y "+quien(otra)+" en "+teclaVe(otra)+".":"Listo: "+quien(l)+" quedó en "+nombre+".");dibuja();};
    if(!otra||otra===l)return pone();
    const si=boton("Intercambiar",pone);
    di(nombre+" ya es de "+quien(otra)+".",si,boton("Dejar como estaba",()=>{di("Sin cambios.");dibuja();}));dibuja();si.focus();
  }
  const color=v=>"#"+HCOL[v].toString(16).padStart(6,"0"),nivel=v=>v===prog.voc?nivelTraje():prog.trajes?.[v]?.lvl||1;
  // la línea de esa vocación: cada habilidad es una estación en el nivel del traje en que se gana, y el trazo llega hasta donde va el traje
  function verHabilidades(){
    const mia=voc===prog.voc,fila=nodo("div","vocs"),N=nivel(voc);
    for(const v in HLIBRO){const b=boton(vocInfo(v).nombre,()=>{voc=v;deja();di(v===prog.voc?"Haz clic en una tecla para cambiarla.":"");dibuja();},v===voc?"cur":"");b.style.setProperty("--mi",color(v));b.setAttribute("aria-pressed",v===voc);if(v===prog.voc)b.append(nodo("small",null,"Tu traje"));fila.append(b);}
    const T=nodo("div","traje"),R=nodo("p","recurso");T.append(nodo("h2",null,vocInfo(voc).nombre),nodo("p",null,"Traje nivel "+N));R.append(nodo("b",null,HAB[voc].recurso.nombre),HLIBRO[voc].recurso);
    const L=nodo("div","fichas"+(mia?"":" ajenas")),K=HORDEN.filter(k=>HAB[voc][k]);cuerpo.style.setProperty("--mi",color(voc));
    K.forEach((k,i)=>{
      const f=nodo("article"),im=nodo("img"),t=nodo("div","que"),e=nodo("div","parada"),n=HAB.nivel[k],sig=K[i+1]&&HAB.nivel[K[i+1]],suya=habVeo(voc,k);
      im.src=habIcono(voc,k);im.alt="";if(!suya)f.className="porganar";
      if(sig){const v=nodo("div","via"),u=nodo("i");u.style.width=clamp((N-n)/(sig-n),0,1)*100+"%";v.append(u);e.append(v);}
      e.append(im);if(mia)e.append(tecla(HAB.teclas[k]));
      t.append(nodo("small",null,suya?"Nivel "+n:"Se gana en el nivel "+n),nodo("h3",null,HAB[voc][k].nombre),nodo("p",null,HLIBRO[voc][k]),nodo("p","como",HTIPO[HAB[voc][k].sinCarga?"comodidad":k][0]+" · "+(k==="tactica"?"gasta "+HAB[voc].recurso.nombre.toLowerCase():HTIPO[HAB[voc][k].sinCarga?"comodidad":k][1].toLowerCase())));
      f.append(e,t);L.append(f);
    });
    cuerpo.replaceChildren(fila,T,R,L);
  }
  function verTeclas(){
    const G=nodo("div","grupos");
    for(const g in TECLAS_GRUPOS){const L=nodo("div","lista");for(const [l,que] of TECLAS_GRUPOS[g]){const p=nodo("div");p.append(tecla(l),nodo("span",null,que));L.append(p);}const q=nodo("section");q.append(nodo("h3",null,g),L);G.append(q);}
    const pie=nodo("div","pie");pie.append(boton("Restablecer teclas",()=>{deja();teclasRestaura();di("Todas las teclas volvieron a ser las de fábrica.");dibuja();}),nodo("p",null,"En el mando, las habilidades van en LB, cruceta izquierda e Y."));
    cuerpo.replaceChildren(G,pie);
  }
  function dibuja(){
    const foco=document.activeElement?.dataset?.accion;
    for(const b of el.querySelectorAll("[data-hoja]")){const c=b.dataset.hoja===hoja;b.classList.toggle("cur",c);b.setAttribute("aria-pressed",c);}
    (hoja==="ver"?verHabilidades:verTeclas)();
    if(foco)el.querySelector('[data-accion="'+foco+'"]')?.focus();
  }
  function abrir(h,deAjustes=false){
    if(!deAjustes&&(!started||paused||st.inmovil||MJ.g))return;
    volver=deAjustes;if(h)hoja=h;panel.classList.remove("on");
    paused=true;mouseL=false;
    for(const k in keys)keys[k]=false;for(const k in pressedK)delete pressedK[k];
    if(locked())document.exitPointerLock();
    voc=HAB[prog.voc]?prog.voc:"atleta";di("Haz clic en una tecla para cambiarla.");dibuja();el.hidden=false;el.querySelector("nav .cur").focus();
  }
  function cerrar(){if(el.hidden)return;deja();el.hidden=true;paused=false;if(volver)togglePanel();else lockPtr();}
  for(const b of el.querySelectorAll("[data-hoja]"))b.addEventListener("click",()=>{hoja=b.dataset.hoja;deja();di("Haz clic en una tecla para cambiarla.");dibuja();});
  el.querySelector("[data-cerrar]").addEventListener("click",cerrar);
  // con el libro abierto, ninguna otra tecla del juego responde
  addEventListener("keydown",e=>{
    if(el.hidden)return;
    e.stopImmediatePropagation();
    if((e.code==="KeyK"||e.code==="Escape")&&!e.repeat){e.preventDefault();cerrar();}
    const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code];if(d){e.preventDefault();MENU_NAV.mueve(...d);}
  },true);
  addEventListener("keydown",e=>{if(e.code==="KeyK"&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&$("invita").hidden)abrir();});
  $("verLibro").addEventListener("click",()=>abrir("teclas",true));
  return {abrir,cerrar,get abierto(){return!el.hidden;}};
})();
teclasRotula();
