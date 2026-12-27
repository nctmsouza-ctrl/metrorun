/* Metrorunners · js/juego/red-otros.js — los demás jugadores de la partida en red: cuerpo, letrero y movimiento suavizado.
   Se dibujan un poco en el pasado (CONFIG.red.retraso; más si la conexión se atrasa, hasta retrasoMax), entre dos estados ya recibidos del servidor: así se ven fluidos aunque
   los mensajes lleguen disparejos. Si faltan mensajes, siguen un momento con la última velocidad y después esperan.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const otros=new Map(); // id -> {id,s:estado que se dibuja,K:cuerpo,letrero,buf:[{t,a}],pos,reloj,tarde,atraso}
// El tiempo t de cada estado son los comandos (1/60 s) que ese jugador lleva aplicados, no la hora en que llegó: si su conexión se
// traba y el servidor aplica varios de golpe, igual se lo ve moverse al ritmo en que él se movió.
// reloj: su tiempo menos el de este PC · tarde: cuánto se atrasó su peor mensaje reciente (s) · atraso: con el que se dibuja ahora
const OTRO_MAX_ADIVINA=0.15;
const OV={};RED_VER.forEach((k,i)=>{OV[k]=i;});
const OTRO_SUAVES=["x","y","z","vx","vy","vz","sq","cutA","trA"],OTRO_CUENTAS=["skidT","plantT","dashT","flipT"];

function otroLetrero(j){
  const c=document.createElement("canvas"),g=c.getContext("2d");c.width=512;c.height=96;
  g.font="600 condensed 50px Bahnschrift,'Arial Narrow',sans-serif";g.textAlign="center";g.textBaseline="middle";
  g.lineWidth=9;g.strokeStyle="#05030c";g.fillStyle=vocInfo(j.vocacion).color;
  const t=jugadorNombre(j)+" · "+vocNombre(j.vocacion,trajeOtro(j.traje|0));
  g.strokeText(t,256,48);g.fillText(t,256,48);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));
  sp.scale.set(2.4,0.45,1);sp.position.y=2.15;
  return sp;
}
function redOtrosLista(lista){
  for(const j of lista){
    if(otros.has(j.id)){const o=otros.get(j.id),K=o.K;o.trofeo=j.trofeo|0;
      const otro=trajeOtro(j.traje|0);
      if(o.vocacion!==j.vocacion||o.otro!==otro){ // se cambió de traje: otro cuerpo y otro letrero
        const avisa=o.vocacion!==j.vocacion;o.vocacion=j.vocacion;o.otro=otro;vestirCuerpo(K,j.vocacion);K.player.remove(o.letrero);o.letrero.material.map.dispose();o.letrero.material.dispose();K.player.add(o.letrero=otroLetrero(j));
        if(avisa)toast(jugadorNombre(j).toUpperCase()+" · "+vocNombre(j.vocacion,otro).toUpperCase(),vocInfo(j.vocacion).color);}
      if(j.arma)armaCambia(K,j.arma);accEquipo(K,false);if((j.traje||1)!==K.trajeQ)trajePone(K,j.traje);}
    if(j.id===red.id||otros.has(j.id))continue;
    if(j.id===1&&red.sinDuena){red.sinDuena=false;toast("VOLVIÓ "+jugadorNombre(j).toUpperCase()+(PJ.en?" · LA PARTIDA SE GUARDA DE NUEVO":""),"#83ffd7",true);}
    const K=iniciarPose(crearCuerpo(j.vocacion)),letrero=otroLetrero(j),s=nuevoEstado();
    if(j.arma)vestirArma(K,j.arma);
    trajePone(K,j.traje);
    K.player.add(letrero);K.player.visible=false;
    scene.add(K.player);
    otros.set(j.id,{id:j.id,nombre:j.nombre,vocacion:j.vocacion,otro:trajeOtro(j.traje|0),s,K,letrero,buf:[],pos:{x:0,y:0,z:0},reloj:null,tarde:0,atraso:CONFIG.red.retraso,trofeo:j.trofeo|0});
    if(red.med.mensajes)toast("ENTRÓ "+misEl(j.id),"#83ffd7");
  }
  for(const [id,o] of otros)if(!lista.some(j=>j.id===id)){
    o.K.player.parent?.remove(o.K.player);
    o.letrero.material.map.dispose();o.letrero.material.dispose();
    otros.delete(id);if(id===1)red.sinDuena=true;
    toast("SE FUE "+(o.nombre?o.nombre.toUpperCase():"EL JUGADOR "+id)+(id===1&&PJ.en?" · LA PARTIDA ERA SUYA: SOLO SE GUARDA TU PERSONAJE":""),"#ffb347",true); // 1: quien la creó, y el mundo se guarda en su PC. En los duelos y las pruebas no se guarda nada
  }
}
function redOtrosEstado(m){
  const ahora=performance.now()/1000;
  for(const [id,...a] of m.o){
    const o=otros.get(id);
    if(!o)continue;
    const t=a[a.length-1]*FIX,d=t-ahora,B=o.buf;
    // el mensaje que menos tardó marca el reloj; baja de a poco por si su PC va más lento que este
    o.reloj=o.reloj===null||d>o.reloj||o.reloj-d>1?d:o.reloj+(d-o.reloj)*0.02;
    o.tarde=Math.max(o.reloj-d,o.tarde*0.997); // se olvida de a poco: baja a la mitad en unos 8 s
    if(B.length&&B[B.length-1].t>=t)B[B.length-1].a=a; // sin comandos nuevos: vale lo último que dijo el servidor
    else B.push({t,a});
    if(o.buf.length>60)o.buf.shift();
  }
}
// deja en o.s el estado del otro jugador en el instante t (reloj del servidor)
function otroMuestra(o,t){
  const B=o.buf,s=o.s;
  while(B.length>2&&B[1].t<=t)B.shift();
  const p=B[0],q=B[1]||p;
  redPoner(s,RED_VER,RED_VER_B,(t>=q.t?q:p).a);
  if(t<q.t&&q!==p){
    const u=clamp((t-p.t)/(q.t-p.t),0,1),a=p.a,b=q.a;
    if(Math.hypot(b[OV.x]-a[OV.x],b[OV.y]-a[OV.y],b[OV.z]-a[OV.z])<3){ // más que eso es un ascensor o una reaparición: no se desliza
      for(const k of OTRO_SUAVES)s[k]=lerp(a[OV[k]],b[OV[k]],u);
      for(const k of OTRO_CUENTAS)if(b[OV[k]]<=a[OV[k]])s[k]=lerp(a[OV[k]],b[OV[k]],u);
      let d=b[OV.face]-a[OV.face];
      while(d>Math.PI)d-=Math.PI*2;
      while(d<-Math.PI)d+=Math.PI*2;
      s.face=a[OV.face]+d*u;
    }
  }else if(t>q.t){
    const f=Math.min(t-q.t,OTRO_MAX_ADIVINA);
    s.x+=s.vx*f;s.z+=s.vz*f;
    if(!s.onGround)s.y+=s.vy*f;
  }
}
const _oinp={ix:0,iz:1};
function updOtros(dt){
  if(!enRed)return;
  for(const o of otros.values()){
    if(!o.buf.length)continue;
    // por internet el atraso sube solo para que el otro no avance a saltos, y vuelve a bajar cuando la conexión mejora
    o.atraso+=clamp(clamp(o.tarde+0.04,CONFIG.red.retraso,CONFIG.red.retrasoMax)-o.atraso,-0.05*dt,0.4*dt);
    const t=performance.now()/1000+o.reloj-o.atraso;
    otroMuestra(o,t);
    const s=o.s,p=o.pos,nuevo=!o.K.player.visible;
    // último alisado: absorbe el tirón si el servidor recibió tarde los comandos del otro
    const d=Math.hypot(s.x-p.x,s.y-p.y,s.z-p.z),k=nuevo||d>3?1:1-Math.exp(-30*dt);
    p.x+=(s.x-p.x)*k;p.y+=(s.y-p.y)*k;p.z+=(s.z-p.z)*k;
    o.K.player.visible=true;
    _oinp.iz=s.acc>-6?1:0; // no se sabe qué aprieta: si frena fuerte, se anima como quien soltó la tecla
    {const va=s.pm?escenas.metroScene:scene;if(o.K.player.parent!==va)va.add(o.K.player);} // el refugio es otra escena
    gestosOtro(o,t,dt);o.K.rea=reanimaA(o.id);o.K.ayuda=auxilioDe(o.id);animarCuerpo(s,o.K,dt,_oinp,p,false);
    const e=clamp(Math.hypot(p.x-camera.position.x,p.z-camera.position.z)/9,0.7,5); // el letrero se lee igual de cerca que de lejos
    o.letrero.scale.set(2.4*e,0.45*e,1);o.letrero.position.y=1.9+0.25*e;
  }
  dueloMira();
}
