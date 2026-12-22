/* Metrorunners · js/juego/inventario-cuerpo.js — tu personaje en la mochila: el mismo cuerpo del juego, con su traje y el arma de la mano.
   Usa su propio lienzo y solo dibuja con la mochila abierta. Se gira arrastrando. Si no se puede crear, la mochila funciona igual, sin él.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const invCuerpo={
  r:null,esc:null,cam:null,K:null,s:null,vivo:false,falla:false,antes:0,
  armar(){
    const T=THREE,c=$("invCuerpo");
    this.r=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true});
    this.esc=new T.Scene();
    this.cam=new T.PerspectiveCamera(26,0.6,0.1,20);this.cam.position.set(0,1.15,-4.9);this.cam.lookAt(0,0.93,0);
    this.esc.add(new T.HemisphereLight(0xb8c0b4,0x3a342c,0.75));
    const luz=(col,f,x,y,z)=>{const l=new T.DirectionalLight(col,f);l.position.set(x,y,z);this.esc.add(l);};
    luz(0xfff0dc,1.1,-2.5,3.5,-4);luz(0xa9c0c8,0.7,3,2.5,3); // foco cálido de frente y contraluz frío
    this.s=nuevoEstado();Object.assign(this.s,{onGround:true,x:0,y:0,z:0,face:-0.35,pface:-0.35});
    let x0=null;
    c.addEventListener("pointerdown",e=>{x0=e.clientX;c.setPointerCapture(e.pointerId);});
    c.addEventListener("pointermove",e=>{if(x0===null)return;this.s.face+=(e.clientX-x0)*0.012;x0=e.clientX;});
    for(const ev of ["pointerup","pointercancel"])c.addEventListener(ev,()=>{x0=null;});
  },
  // sin nada: el del jugador, con lo que lleva. Con voc, traje y arma: el que se está mirando (vocacion-ruben.js)
  abrir(voc=CUERPO.voc,traje=trajeMio(),arma=""){
    if(this.falla||this.vivo&&this.K?.voc===voc)return;
    this.arma=arma;
    try{
      if(!this.r)this.armar();
      if(this.K&&this.K.voc!==voc){this.esc.remove(this.K.player);this.K=null;}
      if(!this.K){this.K=iniciarPose(crearCuerpo(voc));this.esc.add(this.K.player);}
      if(this.K.trajeQ!==traje)trajePone(this.K,traje);
      const propio=!arma&&!esSobreviviente(voc);$("invTono").hidden=!propio;
      if(propio)(this.tono||(this.tono=tonoTira($("invTono"),t=>{tonoElige(trajeNivel(trajeMio()),t);trajePone(this.K,trajeMio());})))(voc,trajeNivel(traje));
    }catch(e){console.warn("personaje de la mochila no disponible: "+e.message);this.falla=true;$("invCuerpo").hidden=true;return;}
    this.antes=performance.now();if(this.vivo)return;this.vivo=true;
    requestAnimationFrame(()=>this.cuadro());
  },
  cerrar(){this.vivo=false;},
  cuadro(){
    if(!this.vivo)return;
    requestAnimationFrame(()=>this.cuadro());
    const t=performance.now(),dt=Math.min(0.1,(t-this.antes)/1000),c=$("invCuerpo"),w=c.clientWidth,h=c.clientHeight;this.antes=t;
    if(!w||!h)return;
    const p=Math.min(1.5,devicePixelRatio||1);
    if(c.width!==Math.floor(w*p)||c.height!==Math.floor(h*p)){this.r.setPixelRatio(p);this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();}
    vestirArma(this.K,this.arma||AR.id);
    animarCuerpo(this.s,this.K,dt,{ix:0,iz:0},this.s,false);
    ROPA.en(true);this.r.render(this.esc,this.cam);ROPA.en(false);
  }
};
