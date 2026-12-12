/* Cyber-Vet · js/juego/menu.js — pantalla de inicio: Jugar solo / Crear partida / Unirse y elección de vocación con vista previa en 3D.
   La vocación elegida es una sola para todos los modos: queda en prog.voc (js/juego/estado.js) y viste el cuerpo del jugador.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ---- vista previa: el personaje de la vocación, girando. Usa su propio lienzo, que se apaga al empezar a jugar ---- */
const vistaPrevia={
  r:null,K:null,s:null,giro:0,arrastre:null,antes:0,viva:false,
  abrir(){
    if(this.viva)return;
    this.viva=true;this.antes=performance.now();
    try{this.r=this.r||new THREE.WebGLRenderer({canvas:$("vista"),alpha:true,antialias:true});}
    catch(e){this.viva=false;$("vista").hidden=true;return;} // sin un segundo contexto 3D se puede elegir igual, solo que sin vista
    if(!this.esc){
      const e=this.esc=new THREE.Scene(),luz=(col,i,x,y,z)=>{const l=new THREE.DirectionalLight(col,i);l.position.set(x,y,z);e.add(l);};
      e.add(new THREE.HemisphereLight(0xdfe6ea,0x4a443c,0.75));
      luz(0xfff1dc,0.85,-2,3,-3);luz(0xa9c4dd,0.5,3,2.5,2.5);
      this.cam=new THREE.PerspectiveCamera(30,1,0.1,20);
      this.cam.position.set(0,1.25,-4.5);this.cam.lookAt(0,0.86,0);
      const piso=new THREE.Mesh(new THREE.CylinderGeometry(0.62,0.68,0.06,40),new THREE.MeshLambertMaterial({color:0x4a4c4e}));
      piso.position.y=-0.03;e.add(piso);
      this.K=iniciarPose(crearCuerpo(prog.voc));e.add(this.K.player);
      this.s=nuevoEstado();Object.assign(this.s,{onGround:true,x:0,y:0,z:0,face:0.5,pface:0.5});
    }
    requestAnimationFrame(t=>this.cuadro(t));
  },
  cerrar(){this.viva=false;},
  apagar(){this.viva=false;if(this.r){this.r.dispose();this.r.forceContextLoss();this.r=null;}},
  cuadro(){
    if(!this.viva)return;
    requestAnimationFrame(t=>this.cuadro(t));
    const t=performance.now(),dt=Math.min(0.1,(t-this.antes)/1000),c=$("vista"),w=c.clientWidth,h=c.clientHeight;this.antes=t;
    if(!w||!h)return;
    const p=Math.min(2,devicePixelRatio||1);
    if(c.width!==Math.round(w*p)||c.height!==Math.round(h*p)){this.r.setPixelRatio(p);this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();}
    if(this.arrastre===null&&!matchMedia("(prefers-reduced-motion:reduce)").matches)this.s.face+=dt*0.55;
    this.s.pface=this.s.face;
    animarCuerpo(this.s,this.K,dt,{ix:0,iz:0},this.s,false);
    this.r.render(this.esc,this.cam);
  }
};
{
  const lista=$("eligeLista"),form=$("elige"),menu=$("menuInicio"),ip=$("redIp"),cod=$("redCod"),vista=$("vista");
  const TITULO={solo:"JUGAR SOLO",crear:"CREAR PARTIDA",unirse:"UNIRSE A UN AMIGO"};
  const BOTON={solo:"EMPEZAR",crear:"CREAR Y ENTRAR",unirse:"ENTRAR"};
  let modo="solo",previo={};
  try{previo=JSON.parse(localStorage.getItem("cv_red")||"null")||{};}catch(e){}

  // opciones: una por vocación; la Artista además elige rama
  const opcion=(v,grupo,padre)=>{
    const l=document.createElement("label"),r=document.createElement("input"),i=document.createElement("img"),s=document.createElement("span");
    r.type="radio";r.name=grupo;r.value=v.id;i.src=v.icono;i.alt="";s.textContent=v.nombre;
    l.className=v.id;l.append(r,i,s);padre.append(l);
    return r;
  };
  for(const v of VOCACIONES)opcion(v,"vocacion",lista);
  function mostrar(id){ // id: vocación o rama
    const v=vocInfo(id),base=v.padre||v;
    elegirVocacion(v.id);
    lista.querySelector(`input[value="${base.id}"]`).checked=true;
    form.style.setProperty("--voc",v.color);
    $("eligeNombre").textContent=base.nombre;
    $("eligeDesc").textContent=v.desc;
    $("eligeHab").textContent="Armas propias: "+armasDe(v.id).map(a=>ARMAS[a].nombre[0].toLowerCase()+ARMAS[a].nombre.slice(1)).join(" y ")+". "+(base.id==="veterinario"?"Habilidad propia: Vínculo (tecla 4), desde el nivel 8.":"Sus habilidades propias llegan más adelante.");
    const R=$("eligeRamas");
    R.replaceChildren();R.hidden=!base.ramas;
    if(base.ramas)for(const r of base.ramas)opcion(r,"rama",R).checked=r.id===v.id;
    if(vistaPrevia.K)vestirCuerpo(vistaPrevia.K,v.id);
  }
  form.addEventListener("change",e=>{
    if(e.target.name==="rama")mostrar(e.target.value);
    else if(e.target.name==="vocacion")mostrar(e.target.value==="artista"?previo.rama||"grafitera":e.target.value);
    else return;
    if(vocInfo(prog.voc).padre){previo.rama=prog.voc;recordar();}
    // al rearmar las ramas el foco se pierde: se devuelve a la elegida
    if(e.target.name==="rama")$("eligeRamas").querySelector("input:checked")?.focus();
  });
  const recordar=()=>{try{localStorage.setItem("cv_red",JSON.stringify(previo));}catch(e){}};

  // quien abrió el juego desde la dirección del anfitrión ya la tiene puesta
  const local=location.protocol==="file:"||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  ip.value=local?previo.ip||"":location.origin;
  function abrir(m){
    modo=m;
    $("eligeTitulo").textContent=TITULO[m];$("eligeEntrar").textContent=BOTON[m];
    $("redDatos").hidden=m!=="unirse";
    menu.hidden=true;form.hidden=false;redMensaje("");
    mostrar(prog.voc);vistaPrevia.abrir();
    if(m==="unirse"&&!ip.value)ip.focus();else lista.querySelector("input:checked").focus();
  }
  $("irSolo").addEventListener("click",()=>abrir("solo"));
  $("redCrear").addEventListener("click",()=>abrir("crear"));
  $("redUnirse").addEventListener("click",()=>abrir("unirse"));
  $("continueBtn").addEventListener("click",()=>startGame(true));
  $("eligeVolver").addEventListener("click",()=>{
    if(red.ws){red.ws.onclose=null;red.ws.close();red.ws=null;}
    form.hidden=true;menu.hidden=false;vistaPrevia.cerrar();
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(modo==="solo"){startGame(false);return;}
    // si pegó el enlace de invitación completo, el código viene adentro
    const enlace=ip.value.match(/[?&]unirse=(\w{4})/i);
    if(modo==="unirse"&&enlace)cod.value=enlace[1].toUpperCase();
    const dir=redDireccion(modo==="unirse"?ip.value:location.protocol==="file:"?"127.0.0.1":location.origin);
    if(!dir){redMensaje("Escribe la dirección que te pasó tu amigo, por ejemplo 25.10.20.30");ip.focus();return;}
    if(modo==="unirse"){previo.ip=ip.value.trim();recordar();}
    redConectar(modo,dir,modo==="unirse"?cod.value.trim():"",prog.voc);
  });

  // arrastrar para girar al personaje
  vista.addEventListener("pointerdown",e=>{vistaPrevia.arrastre=e.clientX;vista.setPointerCapture(e.pointerId);});
  vista.addEventListener("pointermove",e=>{if(vistaPrevia.arrastre!==null&&vistaPrevia.s){vistaPrevia.s.face+=(e.clientX-vistaPrevia.arrastre)*0.012;vistaPrevia.arrastre=e.clientX;}});
  for(const ev of ["pointerup","pointercancel"])vista.addEventListener(ev,()=>{vistaPrevia.arrastre=null;});

  /* ---- invitar: direcciones del anfitrión, con botón para copiar ---- */
  async function copiar(texto){
    try{await navigator.clipboard.writeText(texto);return true;}catch(e){}
    const t=document.createElement("textarea"); // en http:// con IP el navegador no da acceso directo al portapapeles
    t.value=texto;$("invita").append(t);t.select();
    let ok=false;try{ok=document.execCommand("copy");}catch(e){}
    t.remove();return ok;
  }
  window.listarInvita=()=>{
    const L=$("invitaLista");
    L.replaceChildren();
    for(const {ip:d,url:base,tipo,nota} of red.ips){
      const li=document.createElement("li"),div=document.createElement("div"),b=document.createElement("b"),s=document.createElement("small"),a=document.createElement("code"),c=document.createElement("button");
      const url=(base||"http://"+d+":"+red.puerto)+"/?unirse="+red.codigo;
      b.textContent=tipo;s.textContent=nota;a.textContent=url;c.type="button";c.textContent="Copiar";
      c.addEventListener("click",async()=>{c.textContent=await copiar(url)?"Copiado":"Cópialo a mano";setTimeout(()=>{c.textContent="Copiar";},1800);});
      div.append(b,s,a);li.append(div,c);L.append(li);
    }
    if(!red.ips.length)L.textContent="Este PC no está conectado a ninguna red.";
  };
  window.abrirInvita=()=>{
    listarInvita();
    $("invitaCodigo").textContent=red.codigo;
    for(const k in keys)keys[k]=false;
    paused=true;$("invita").hidden=false;
    if(document.pointerLockElement)document.exitPointerLock();
    $("invitaCerrar").focus();
  };
  const cerrarInvita=()=>{$("invita").hidden=true;paused=false;lockPtr();};
  $("invitaCerrar").addEventListener("click",cerrarInvita);
  addEventListener("keydown",e=>{if(e.code==="Escape"&&!$("invita").hidden){e.stopImmediatePropagation();cerrarInvita();}},true);
  $("invitar").addEventListener("click",()=>{panel.classList.remove("on");abrirInvita();});
  document.addEventListener("pointerlockchange",()=>{if(!$("invita").hidden&&document.pointerLockElement)document.exitPointerLock();});
  $("redRecargar").addEventListener("click",()=>{location.href=location.pathname;});

  // enlace de invitación: /?unirse=CÓDIGO abre directo la pantalla de unirse, ya llena
  const invitado=new URLSearchParams(location.search).get("unirse");
  if(invitado!==null&&!local){cod.value=invitado.slice(0,4).toUpperCase();abrir("unirse");}
}
