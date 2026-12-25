/* Metrorunners · js/juego/intro-dron.js — el dron de Rubén, que guía la huida de «El filtro»: por él Rubén ve al jugador y le muestra el camino con un foco.
     guía     va unos metros adelante por la ruta, alumbra por dónde se sigue y cada tanto se da vuelta a mirar
     espera   quien se para o se desvía lo ve volver: se le pone delante, lo mira y le apunta el camino con la luz
     portón   queda sobre la reja y después baja con uno hasta la compuerta
   Llega al final de la cinemática, con el «Yo te traigo» de Rubén. Vuela con peso (acelera, se inclina, frena), esquiva muros y no se pierde detrás de una esquina.
   Es solo dibujo y sonido: cada jugador ve el suyo, y ni el servidor ni los enemigos saben que existe. Modelo: tools/blender/dron.py. Números en CONFIG.intro.dron.
   dronVe() es lo que Rubén avisa porque lo ve por la cámara. Solo navegador. Script clásico: va después de intro-luz.js. */
"use strict";
const DRON={on:false,g:null,pide:null,p:new THREE.Vector3(),v:new THREE.Vector3(),a:new THREE.Vector3(),en:new THREE.Vector3(),mira:new THREE.Vector3(),pisa:new THREE.Vector3(),arriba:new THREE.Vector3(0,1,0),yaw:0,cy:0,cp:0,t:0,busca:0,modo:"guia",luz:0,dichas:{},son:null};
const DR_MOTOR=[[0.33,-0.29],[-0.33,-0.29],[0.33,0.31],[-0.33,0.31]],DR_OJO=[0,-0.07,-0.215],DR_FOCO=[0.025,-0.03,-0.045]; // los mismos lugares del modelo
const _da=new THREE.Vector3(),_db=new THREE.Vector3(),_dc=new THREE.Vector3(),_dq=new THREE.Quaternion(),_dm=new THREE.Matrix4();

/* ---- el cuerpo ---- */
function dronHaz(largo,ancho){ // cono de luz que nace en el foco, hacia -z, y se apaga con la distancia
  const g=new THREE.CylinderGeometry(ancho,0.05,largo,20,8,true),p=g.attributes.position,c=new Float32Array(p.count*3);g.translate(0,largo/2,0);g.rotateX(-Math.PI/2);
  for(let i=0;i<p.count;i++){const k=Math.pow(1+p.getZ(i)/largo,1.7);c.set([k,0.9*k,0.7*k],i*3);}
  g.setAttribute("color",new THREE.BufferAttribute(c,3));const m=new THREE.Mesh(g,hazBlando(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.3,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,fog:false}),2.2));
  m.frustumCulled=false;return m;
}
let DR_ASPA=null;
function dronAspa(){ // una hélice girando: el disco barrido, con dos manchas más densas
  if(!DR_ASPA){
    const c=mkCanvas(128,128),x=c.getContext("2d"),d=x.createImageData(128,128);
    for(let j=0;j<128;j++)for(let i=0;i<128;i++){const u=(i-63.5)/62,v=(j-63.5)/62,r=Math.hypot(u,v),n=(j*128+i)*4,s=Math.pow(Math.abs(Math.cos(Math.atan2(v,u))),7);d.data[n]=d.data[n+1]=d.data[n+2]=38;d.data[n+3]=r>1||r<0.08?0:255*(0.16+0.4*s*(1-0.5*r))*clamp((1-r)*14,0,1);}
    x.putImageData(d,0,0);DR_ASPA={g:new THREE.CircleGeometry(0.193,24).rotateX(-Math.PI/2),m:new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:0.5})};
  }
  return new THREE.Mesh(DR_ASPA.g,DR_ASPA.m);
}
// el modelo se pide una vez; f recibe el cuerpo y la cabeza ya con sus texturas
function dronModelo(){return DRON.pide||(DRON.pide=Promise.all(["prop_dron","prop_dronojo"].map(n=>_trajeArchivo(n).then(()=>{const g=glbGeometry(n),m=matPiel(g,false,1.4);return g.userData.lista.then(()=>[g,m]);}))).catch(e=>{DRON.pide=null;console.warn("dron: "+e.message);return null;}));}
const dronMalla=([g,m])=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return conLOD(o);};
function dronArma(){
  if(DRON.g)return DRON.g;
  const g=DRON.g=new THREE.Group(),c=DRON.cabeza=new THREE.Group(),L=DRON.luces={};g.visible=false;g.scale.setScalar(INT_.dron.talla);c.rotation.order="YXZ";c.position.set(...DR_OJO);g.add(c);scene.add(g);
  DRON.aspas=DR_MOTOR.map(([x,z],i)=>{const o=dronAspa();o.position.set(x,0.088,z);o.rotation.y=i;g.add(o);return o;});
  L.haz=dronHaz(INT_.dron.haz[0],INT_.dron.haz[1]);L.haz.position.set(...DR_FOCO);c.add(L.haz);
  L.foco=glow(0xffe6b8,0.5,0.5,1);L.foco.position.set(DR_FOCO[0],DR_FOCO[1],-0.06);c.add(L.foco);
  L.cola=[-1,1].map(s=>{const o=glow(0xff3a20,0.3,0.3,1);o.position.set(s*0.33,0.02,0.35);g.add(o);return o;}); // las de atrás, rojas: es lo que más se le ve
  dronModelo().then(M=>{if(M){g.add(dronMalla(M[0]));c.add(dronMalla(M[1]));}});
  return g;
}

/* ---- por dónde vuela ---- */
const dronTapa=(x,y,z,r=0.75)=>qBoxes(x-r,x+r,z-r,z+r).some(b=>b.y1>y-0.5&&b.y0<y+0.5&&b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r);
// a qué altura cabe sobre ese punto: la suya o, si hay algo, un poco más arriba. -1: no cabe
function dronAlto(x,z,suelo,alto){for(const d of [0,0.8,1.6,2.8,4.2,6])if(!dronTapa(x,suelo+alto+d,z))return suelo+alto+d;return -1;}
// el mejor punto adelante: el más lejano que se vea desde el jugador, sin nada de por medio
function dronPunto(u,lejos,s,sale){
  const C=INT_.dron;
  for(const k of [1,0.75,0.55,0.35]){
    const q=introAl(Math.min(INT_TOTAL,u+lejos*k),0),y=dronAlto(q.x,q.z,groundYAt(q.x,q.z,s.y+1.5),C.alto);
    if(y>=0&&!tapado(s.x,s.y+1.6,s.z,q.x,y,q.z))return sale.set(q.x,y,q.z);
  }
  return sale.set(s.x,s.y+C.alto+0.6,s.z); // encerrado: arriba suyo
}
function dronDecide(u,s){
  const C=INT_.dron,D=DRON,G=INT.guia||{mal:0,quieto:0},v=Math.hypot(s.vx,s.vz),baja=cierreDentro(s.x,s.z);
  D.modo=baja?"baja":u>INT_TOTAL-C.porton?"porton":G.quieto>C.espera||G.mal>C.espera?"espera":"guia";
  if(D.modo==="baja"){const b=CIERRE.boca;D.en.set(b.x+0.9,b.y+C.alto-0.5,b.z+1.6);D.pisa.set(b.x,b.y+0.2,b.z);}
  else if(D.modo==="porton"){const p=CIERRE.porton;D.en.set(p.x,p.y+C.alto+1.4,p.z);D.pisa.set(p.x,p.y,p.z-2.5);if(dronTapa(D.en.x,D.en.y,D.en.z))D.en.y+=1.6;}
  else if(D.modo==="espera"){ // delante de donde mira, cargado hacia el lado por donde se sigue
    const y0=cam.yaw;let d=introYaw(introEn(Math.min(INT_TOTAL,u+INT_.guia.mira)).a)-y0;d-=Math.round(d/6.2832)*6.2832;const a=y0+clamp(d,-0.55,0.55);let r=C.cerca,x,z,y;
    for(;r>1;r-=1.1){x=s.x-Math.sin(a)*r;z=s.z-Math.cos(a)*r;y=dronAlto(x,z,s.y,C.alto-0.7);if(y>=0&&y<s.y+C.alto+1.5&&!tapado(s.x,s.y+1.6,s.z,x,y,z))break;}
    if(r>1)D.en.set(x,y,z);else D.en.set(s.x,s.y+C.alto+0.6,s.z);
    const q=introAl(u+C.luz,0);D.pisa.set(q.x,groundYAt(q.x,q.z,s.y+1.5),q.z);
  }else{
    const l=C.delante[0]+C.delante[1]*v;dronPunto(u,l,s,D.en);
    const q=introAl(Math.min(INT_TOTAL,u+l+C.luz),0);D.pisa.set(q.x,groundYAt(q.x,q.z,s.y+1.5),q.z);
  }
}
// a quién mira la cámara: al jugador o a donde apunta el foco
function dronMira(){
  const D=DRON,C=INT_.dron,r=D.modo==="espera"?[1.5,1.1]:D.modo==="guia"?C.reojo:null;D.ve=!!r&&D.t%(r[0]+r[1])>(D.modo==="espera"?r[1]:r[0]);
  if(D.modo==="baja")D.ve=false;
}
function dronVuela(dt,u,s){
  const D=DRON,C=INT_.dron,g=dronArma();if(!D.on)return;dt=Math.min(dt,0.05);D.t+=dt;
  if((D.busca-=dt)<=0){D.busca=0.12;dronDecide(u,s);}
  dronMira();
  // resorte con tope de empuje: parte, se pasa apenas y frena como algo que pesa. Flota un poco aunque esté quieto
  _da.copy(D.en);_da.x+=0.12*Math.sin(D.t*0.9);_da.y+=0.1*Math.sin(D.t*1.7);_da.z+=0.12*Math.sin(D.t*1.13+2);
  if(D.modo==="guia"){_da.x+=s.vx*0.35;_da.z+=s.vz*0.35;}
  _da.sub(D.p).multiplyScalar(C.resorte).addScaledVector(D.v,-2*Math.sqrt(C.resorte)*0.85);_da.clampLength(0,C.empuje);D.a.lerp(_da,1-Math.exp(-14*dt));
  D.v.addScaledVector(D.a,dt).clampLength(0,C.vel);_db.copy(D.p).addScaledVector(D.v,dt);
  if(dronTapa(_db.x,_db.y,_db.z,0.5)&&!dronTapa(D.p.x,D.p.y,D.p.z,0.5)){D.v.x*=0.4;D.v.z*=0.4;D.v.y=Math.max(D.v.y,3.5);_db.copy(D.p);_db.y+=D.v.y*dt;} // un muro: sube y lo pasa por arriba
  D.p.copy(_db);D.p.y=Math.max(D.p.y,groundYAt(D.p.x,D.p.z,D.p.y)+0.7);
  // se inclina hacia donde empuja, más lo que pide ir contra el aire
  _da.set(D.a.x+D.v.x*0.38,9.8+D.a.y*0.3,D.a.z+D.v.z*0.38).normalize();D.arriba.lerp(_da,1-Math.exp(-9*dt)).normalize();
  const o=D.modo==="guia"&&D.v.x*D.v.x+D.v.z*D.v.z>4?_db.copy(D.v):_db.set(s.x-D.p.x,0,s.z-D.p.z);if(D.modo!=="guia"&&D.modo!=="espera")_db.subVectors(D.pisa,D.p);
  let w=Math.atan2(-o.x,-o.z)-D.yaw;w-=Math.round(w/6.2832)*6.2832;D.yaw+=clamp(w*3.2,-3.4,3.4)*dt;
  _db.set(-Math.sin(D.yaw),0,-Math.cos(D.yaw));_dc.crossVectors(_db,D.arriba).normalize();_db.crossVectors(D.arriba,_dc);_dm.makeBasis(_dc,D.arriba,_db.negate());g.quaternion.setFromRotationMatrix(_dm);g.position.copy(D.p);
  // la cabeza: se mantiene apuntada aunque el cuerpo se incline
  if(D.ve)_da.set(s.x,s.y+1.35,s.z);else _da.copy(D.pisa);D.mira.lerp(_da,1-Math.exp(-7*dt));
  _da.copy(D.mira).sub(D.p).applyQuaternion(_dq.copy(g.quaternion).invert());_da.x-=DR_OJO[0];_da.y-=DR_OJO[1];_da.z-=DR_OJO[2];
  let c=Math.atan2(-_da.x,-_da.z)-D.cy;c-=Math.round(c/6.2832)*6.2832;D.cy+=clamp(c*9,-7,7)*dt;D.cp+=(clamp(Math.atan2(_da.y,Math.hypot(_da.x,_da.z)),-1.45,0.5)-D.cp)*Math.min(1,9*dt);D.cabeza.rotation.set(D.cp,D.cy,0);
  dronLuces(dt);dronSuena(dt);
}
/* ---- luz ---- */
function dronLuces(dt){
  const D=DRON,L=D.luces,C=INT_.dron;D.luz+=((D.ve?0.3:1)-D.luz)*Math.min(1,8*dt);const k=D.luz*(Math.sin(D.t*47)>0.985?0.55:1); // al mirarlo baja el foco: no encandila
  D.g.updateMatrixWorld(true);L.foco.getWorldPosition(_da);D.cabeza.getWorldDirection(_db).negate();_dc.subVectors(camera.position,_da).normalize();
  const f=Math.pow(Math.max(0,_db.dot(_dc)),6);L.foco.scale.setScalar((0.32+1.5*f)*(0.5+0.5*k));L.haz.material.opacity=0.34*k*(1-0.7*f);
  const b=D.t%1.1;L.cola.forEach((o,i)=>o.scale.setScalar(b<0.09||b>0.18&&b<0.27?0.8:0.3));
  // dónde cae la luz: hasta el suelo o lo que haya antes
  const m=Math.min(C.haz[0]*1.3,rayoMuro(_da.x,_da.y,_da.z,_db.x,_db.y,_db.z,C.haz[0]*1.3));const n=Math.max(0.3,m-1.6);D.cae={x:_da.x+_db.x*n,y:Math.max(_da.y+_db.y*n,groundYAt(_da.x+_db.x*n,_da.z+_db.z*n,_da.y)+1.1),z:_da.z+_db.z*n,k:k*clamp(m/7,0.35,1)}; // pegada a un muro lo quemaba
  for(let i=0;i<4;i++)D.aspas[i].rotation.y+=(i%3?1:-1)*dt*31;
}
// la llama introLuz (intro-luz.js) con la última luz de combate.js
function dronLuz(l){const q=DRON.cae,C=INT_.dron;if(!q)return;l.position.set(q.x,q.y,q.z);l.color.setHex(0xffdfae);l.distance=C.charco[1];l.decay=1.2;l.intensity=C.charco[0]*q.k;}
/* ---- sonido ---- cuatro motores que nunca van iguales; suben de tono cuando empuja */
function dronSuena(dt){
  const D=DRON;if(!AC||!AUD_FONDO||AUD_MUTED||!AC.createStereoPanner)return;
  if(!D.son){
    const S=D.son={g:AC.createGain(),lp:AC.createBiquadFilter(),pan:AC.createStereoPanner(),o:[]};S.g.gain.value=0;S.lp.type="lowpass";S.lp.Q.value=0.5;S.lp.connect(S.g);S.g.connect(S.pan);S.pan.connect(AUD_FONDO);
    for(const [k,v] of [[1,0.5],[1.013,0.5],[0.984,0.4],[2.02,0.22],[3.05,0.1]]){const o=AC.createOscillator(),q=AC.createGain();o.type="sawtooth";q.gain.value=v;o.connect(q);q.connect(S.lp);o.start();S.o.push([o,k]);}
    if(AUD_NOISE){const r=S.r=AC.createBufferSource(),q=AC.createGain(),h=AC.createBiquadFilter();r.buffer=AUD_NOISE;r.loop=true;h.type="bandpass";h.frequency.value=900;h.Q.value=0.6;q.gain.value=0.5;r.connect(h);h.connect(q);q.connect(S.lp);r.start();}
  }
  const S=D.son,t=AC.currentTime,dx=D.p.x-camera.position.x,dz=D.p.z-camera.position.z,d=Math.hypot(dx,dz,D.p.y-camera.position.y),f=INT_.dron.tono*(1+0.022*D.a.length()/3+0.012*D.v.length()+0.01*Math.sin(D.t*7.1)+0.008*Math.sin(D.t*17.3));
  for(const [o,k] of S.o)o.frequency.setTargetAtTime(f*k,t,0.06);
  S.g.gain.setTargetAtTime(INT_.dron.vol/(1+Math.pow(d/7,1.6)),t,0.08);S.lp.frequency.setTargetAtTime(clamp(4200*Math.exp(-d/22),500,4200),t,0.1);S.pan.pan.setTargetAtTime(d>0.5?clamp((dx*Math.cos(cam.yaw)-dz*Math.sin(cam.yaw))/d,-1,1)*0.7:0,t,0.06);
}
function dronCalla(){const S=DRON.son;if(!S)return;DRON.son=null;S.g.gain.cancelScheduledValues(AC.currentTime);S.g.gain.setTargetAtTime(0,AC.currentTime,0.08);setTimeout(()=>{for(const [o] of S.o)o.stop();if(S.r)S.r.stop();S.pan.disconnect();},600);}

/* ---- entra y sale ---- */
// baja del cielo por la ruta, a lejos metros de quien despierta
function dronEntra(s,lejos,alto){
  const D=DRON,u=introVa_m(s.x,s.z),q=introAl(u+lejos,3);dronArma();Object.assign(D,{on:true,t:0,busca:0,modo:"guia",ve:false,luz:1,cae:null,cy:0,cp:-0.5});D.dichas={};
  D.p.set(q.x,groundYAt(q.x,q.z,s.y+1.5)+alto,q.z);D.v.set((s.x-q.x)*0.25,-2,(s.z-q.z)*0.25);D.a.set(0,0,0);D.arriba.set(0,1,0);D.yaw=Math.atan2(q.x-s.x,q.z-s.z);D.mira.set(s.x,s.y+1,s.z);D.g.visible=true;
}
function dronFuera(){DRON.on=false;DRON.cae=null;if(DRON.g)DRON.g.visible=false;dronCalla();}
/* ---- lo que Rubén ve por la cámara ---- una vez cada cosa por huida */
const INT_VE={atras:"Lo tení pegado atrás. ¡No mirí, corre!",adelante:"Veo varios adelante. ¡Pásalos por el lado!",caida:"Te perdí un segundo. Ya, arriba: ¡sigue la luz!"};
function dronVe(u,s,cayo){
  const D=DRON,di=k=>{if(D.dichas[k])return"";D.dichas[k]=1;return INT_VE[k];};if(!D.on)return"";
  if(cayo)return di("caida");
  if(u>60&&enemies.some(e=>e.isBoss&&(e.air||0)<3&&Math.hypot(e.x-s.x,e.z-s.z)<INT_.dron.pegado))return di("atras");
  let n=0;for(const e of enemies)if(!e.isBoss&&!e.intro){const v=introVa_m(e.x,e.z)-u;if(v>10&&v<34)n++;}
  return n>=3?di("adelante"):"";
}
