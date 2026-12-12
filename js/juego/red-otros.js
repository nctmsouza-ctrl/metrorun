/* Cyber-Vet · js/juego/red-otros.js — los demás jugadores de la partida en red: cuerpo, letrero y movimiento suavizado.
   Se dibujan CONFIG.red.retraso segundos en el pasado, entre dos estados ya recibidos del servidor: así se ven fluidos aunque
   los mensajes lleguen disparejos. Si faltan mensajes, siguen un momento con la última velocidad y después esperan.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const otros=new Map(); // id -> {id,s:estado que se dibuja,K:cuerpo,letrero,buf:[{t,a}],pos}
const OTRO_MAX_ADIVINA=0.15,COLOR_VOC={atleta:"#b8ff3a",ingeniero:"#ffb347",medica:"#38ff80",veterinario:"#22e8ff",artista:"#ff5ae0"};
let otrosReloj=null; // diferencia entre el reloj del servidor (pasos/60) y el de este PC
const OV={};RED_VER.forEach((k,i)=>{OV[k]=i;});
const OTRO_SUAVES=["x","y","z","vx","vy","vz","sq","cutA"],OTRO_CUENTAS=["skidT","plantT","dashT","flipT"];

function otroLetrero(j){
  const c=document.createElement("canvas"),g=c.getContext("2d");c.width=512;c.height=96;
  g.font="700 44px ui-monospace,Menlo,Consolas,monospace";g.textAlign="center";g.textBaseline="middle";
  g.lineWidth=9;g.strokeStyle="#05030c";g.fillStyle=COLOR_VOC[j.vocacion]||"#ece8ff";
  const t="Jugador "+j.id+" · "+(VOCACIONES.find(v=>v.id===j.vocacion)?.nombre||"");
  g.strokeText(t,256,48);g.fillText(t,256,48);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));
  sp.scale.set(2.4,0.45,1);sp.position.y=2.15;
  return sp;
}
function redOtrosLista(lista){
  for(const j of lista){
    if(j.id===red.id||otros.has(j.id))continue;
    const K=iniciarPose(crearCuerpo()),letrero=otroLetrero(j),s=nuevoEstado();
    K.player.add(letrero);K.player.visible=false;
    scene.add(K.player);
    otros.set(j.id,{id:j.id,s,K,letrero,buf:[],pos:{x:0,y:0,z:0}});
    if(red.med.mensajes)toast("ENTRÓ EL JUGADOR "+j.id,"#83ffd7");
  }
  for(const [id,o] of otros)if(!lista.some(j=>j.id===id)){
    scene.remove(o.K.player);
    o.K.player.traverse(m=>{if(m.isMesh)m.geometry.dispose();});
    o.letrero.material.map.dispose();o.letrero.material.dispose();
    otros.delete(id);
    toast("SE FUE EL JUGADOR "+id,"#ffb347");
  }
}
function redOtrosEstado(m){
  const t=m.k*FIX,d=t-performance.now()/1000;
  // el mensaje que menos tardó marca el reloj; baja de a poco por si los relojes se separan
  otrosReloj=otrosReloj===null||d>otrosReloj||otrosReloj-d>1?d:otrosReloj+(d-otrosReloj)*0.005;
  for(const [id,...a] of m.o){
    const o=otros.get(id);
    if(!o)continue;
    o.buf.push({t,a});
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
  if(!enRed||otrosReloj===null)return;
  const t=performance.now()/1000+otrosReloj-CONFIG.red.retraso;
  for(const o of otros.values()){
    if(!o.buf.length||o.buf[0].t>t+1)continue;
    otroMuestra(o,t);
    const s=o.s,p=o.pos,nuevo=!o.K.player.visible;
    // último alisado: absorbe el tirón si el servidor recibió tarde los comandos del otro
    const d=Math.hypot(s.x-p.x,s.y-p.y,s.z-p.z),k=nuevo||d>3?1:1-Math.exp(-30*dt);
    p.x+=(s.x-p.x)*k;p.y+=(s.y-p.y)*k;p.z+=(s.z-p.z)*k;
    o.K.player.visible=true;
    _oinp.iz=s.acc>-6?1:0; // no se sabe qué aprieta: si frena fuerte, se anima como quien soltó la tecla
    animarCuerpo(s,o.K,dt,_oinp,p,false);
    const e=clamp(Math.hypot(p.x-camera.position.x,p.z-camera.position.z)/9,0.7,5); // el letrero se lee igual de cerca que de lejos
    o.letrero.scale.set(2.4*e,0.45*e,1);o.letrero.position.y=1.9+0.25*e;
  }
}
