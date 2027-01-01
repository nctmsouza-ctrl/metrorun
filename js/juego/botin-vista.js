/* Metrorunners · js/juego/botin-vista.js — el botín que se ve, en pantalla: el mueble vacío, cada cosa apoyada en su repisa, la que se está mirando marcada, y tomarla con la mano.
   Reglas y red: botin-suelo.js. Modelos: modelos/botin/botin.js (tools/blender/botin.py, npm run botin), que se pide al acercarse al primer punto; las armas y lanzables usan los suyos (a_<id>).
   Solo navegador. Script clásico: el orden de carga de index.html importa. */
"use strict";
const SUV={
  red:sueloNuevo(),     // copia de lo que manda el servidor
  pide:null,cola:[],geo:{},malla:{}, // carga: el archivo, los modelos por abrir y lo ya abierto
  pos:{},clave:"",ve:[],// pos: dónde quedó cada cosa, por punto · ve: las cosas que se están dibujando
  espera:new Map(),     // en red, lo que ya pedí y todavía no me contestan: se esconde al tiro
  mira:null,mant:null,vuelan:[],t:0
};
const sueloS=()=>enRed?SUV.red:SUE_SOLO;
function sueloRed([nuevo,...L]){
  if(nuevo)SUV.red.P={};
  for(const [i,g,q] of L){if(q)SUV.red.P[i]={g,L:q};else delete SUV.red.P[i];for(const k of SUV.espera.keys())if(k.startsWith(i+":"))SUV.espera.delete(k);}
  SUV.red.n++;
}
const SUE_LUGARES={}; // mueble -> cuántos puntos lo pueden llevar
for(const c of CAJAS)SUE_LUGARES[c.lugar]=(SUE_LUGARES[c.lugar]||0)+1;

/* ---- modelos ---- */
const sueloModelo=id=>ARMAS[id]?"a_"+id:"o_"+id;
function sueloArchivo(){
  if(SUV.pide)return;SUV.pide=true;
  const s=document.createElement("script");s.src="modelos/botin/botin.js";
  s.onload=()=>{s.remove();SUV.clave="";};s.onerror=()=>{s.remove();console.warn("no se pudo cargar el botín: se ve como cajas de cartón");SUV.falla=true;SUV.clave="";};
  document.head.appendChild(s);
}
// la malla de un modelo: null mientras no está. Se abre uno por cuadro, para que llegar a una tienda no dé un tirón
function sueloForma(n){
  if(SUV.geo[n])return SUV.geo[n];
  if(hasModel(n)||SUV.falla){if(!SUV.cola.includes(n))SUV.cola.push(n);}
  return null;
}
function sueloAbre(){
  const n=SUV.cola.shift();if(!n)return;
  const g=SUV.geo[n]=hasModel(n)?glbGeometry(n):new THREE.BoxGeometry(0.2,0.14,0.16).translate(0,0.07,0);
  if(n.startsWith("a_"))sueloAcuesta(g);
  g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3()),[chico,k]=SUE.escala;
  if(!n.startsWith("o_m_")&&Math.max(s.x,s.y,s.z)<chico){g.scale(k,k,k);g.computeBoundingBox();}
  g.computeBoundingSphere();SUV.clave="";
}
// las armas y lanzables vienen parados o en el aire: quedan de lado y apoyados
function sueloAcuesta(g){
  g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3());
  if(s.x<s.y)g.rotateZ(Math.PI/2);
  g.computeBoundingBox();const c=g.boundingBox.getCenter(new THREE.Vector3());g.translate(-c.x,-g.boundingBox.min.y,-c.z);
}
function sueloMalla(n){
  let m=SUV.malla[n];if(m)return m;
  const g=sueloForma(n);if(!g)return null;
  const mat=g.userData.img||g.attributes.color?matPiel(g,false,0):new THREE.MeshStandardMaterial({color:0x9a7a52,roughness:0.9});
  // el metal del todo pulido se ve negro adentro, sin cielo que reflejar
  if(!n.startsWith("o_m_"))(g.userData.lista||Promise.resolve()).then(()=>{if(!mat.map)return;mat.metalness=0.55;mat.emissiveMap=mat.map;mat.emissive.setScalar(SUE.tenue);mat.needsUpdate=true;});
  m=SUV.malla[n]=new THREE.InstancedMesh(g,mat,n.startsWith("o_m_")?SUE_LUGARES[n.slice(4)]||CAJAS.length:160);
  m.castShadow=m.receiveShadow=true;m.count=0;m.name="botin_"+n;scene.add(conLOD(m));
  if(typeof prepara==="function"){const o=new THREE.Mesh(g,mat);o.castShadow=o.receiveShadow=true;prepara(o).catch(()=>{});} // lo que vuela a la mano es una malla suelta: su programa se arma aquí y no en el cuadro de E
  return m;
}

/* ---- dónde va cada cosa ---- */
// reparte la lista completa (también lo ya tomado: así nada se corre al sacar algo) entre las repisas; lo que no cabe queda en el suelo, delante. null: falta abrir algún modelo
function sueloReparte(i,p){
  const c=CAJAS[i],R=SUE.muebles[c.m.mueble].rep,G=p.L.map(q=>sueloForma(sueloModelo(q[0])));
  if(G.some(g=>!g))return null;
  const azar=azarDe(i*97+p.g),caja=G.map(g=>g.boundingBox.getSize(new THREE.Vector3())),filas=R.map(()=>[]),usado=R.map(()=>0),suelo=[];
  // las más grandes primero, cada una en la repisa más vacía donde quepa; las de la vista van antes
  // lo del dato de Rubén va junto, en la repisa que más se ve; lo demás, en las otras (dato-vista.js)
  const nd=datoCuantas(i,p);
  for(const k of p.L.map((q,k)=>k).sort((a,b)=>(b<nd)-(a<nd)||caja[b].x*caja[b].z-caja[a].x*caja[a].z||a-b)){
    const s=caja[k];let m=-1,mv=1e9;
    R.forEach(([,x0,x1,z0,z1,alto],r)=>{const v=(usado[r]+s.x+0.05)/(x1-x0);if(s.y<alto&&s.z<z1-z0+0.04&&v<0.97){const w=k<nd?r:v+r*0.12+(nd&&!r?9:0);if(w<mv){mv=w;m=r;}}});
    if(m<0)suelo.push(k);else{filas[m].push(k);usado[m]+=s.x+0.05;}
  }
  const L=[];
  const pone=(k,x,y,z,g)=>{L[k]={x,y,z,g,alto:caja[k].y};};
  filas.forEach((F,r)=>{
    const [y,x0,x1,z0,z1]=R[r];if(!F.length)return;
    for(let j=F.length-1;j>0;j--){const h=azar()*(j+1)|0;[F[j],F[h]]=[F[h],F[j]];}
    const sobra=x1-x0-usado[r],P=F.map(()=>0.25+azar()),T=P.reduce((a,b)=>a+b,0)+0.4;let x=x0+sobra*0.2/T;
    F.forEach((k,j)=>{const s=caja[k],hz=Math.max(0,(z1-z0-s.z)/2);x+=sobra*P[j]/T*0.9;
      pone(k,x+s.x/2+0.025,y,(z0+z1)/2+hz*(azar()*1.1-0.2),(azar()-0.5)*(s.x>0.3?0.1:0.5));x+=s.x+0.05;});
  });
  // al mundo
  const O=c.m,a=O.giro,co=Math.cos(a),se=Math.sin(a),X=(x,z)=>O.x+x*co+z*se,Z=(x,z)=>O.z-x*se+z*co;
  const libre=(x,z)=>{const u=X(x,z),v=Z(x,z);return !qBoxes(u-0.1,u+0.1,v-0.1,v+0.1).some(q=>q.x0<u+0.1&&q.x1>u-0.1&&q.z0<v+0.1&&q.z1>v-0.1&&q.y1>O.y+0.03&&q.y0<O.y+0.5);};
  const [,ax,bx,,z1]=R[R.length-1];const ini=nd?0.5-SUE.muebles[c.m.mueble].mide[0]:ax,fin=bx+(nd?0.9:0.3);let x=ini,fz=z1+0.24; // con el dato, a la derecha del farol y del cartón (datoMarca)
  for(const k of suelo){const s=caja[k];for(let j=0;j<8;j++){if(x>ini&&x+s.x>fin){x=ini+0.1;fz+=0.24;}if(libre(x+s.x/2,fz+s.z/2))break;x+=0.25;}pone(k,x+s.x/2,0.005,fz+s.z/2+azar()*0.06,(azar()-0.5)*0.7);x+=s.x+0.1;}
  return L.map(q=>{const x=X(q.x,q.z),z=Z(q.x,q.z);return{m:new THREE.Matrix4().makeRotationY(a+q.g).setPosition(x,O.y+q.y,z),x,y:O.y+q.y+q.alto/2,z};});
}
const sueloQueda=(i,p,k)=>p.L[k][2]>0&&!((SUV.espera.get(i+":"+p.g+":"+k)||0)>performance.now());

/* ---- un cuadro ---- */
const SUE_VE=45,SUE_PISO=7; // m a los que se dibuja el mueble, de lejos y de alto
// c.m: su mueble y dónde quedó (lugarMueble), una vez que el edificio que lo contiene tiene sus muros
function sueloUbica(c){
  if(c.du===undefined)c.du=DUS.find(u=>c.x>u.x0&&c.x<u.x1&&c.z>u.z0&&c.z<u.z1)||null;
  if(c.du&&c.du.st!==2)return false;
  c.m=lugarMueble(c);return true;
}
function updSuelo(dt){
  if(SIN_DIBUJO||!started)return;
  if(!enRed&&!paused)sueloPaso(SUE_SOLO,dt,players);
  sueloAbre();sueloVuela(dt);sueloSeguido(dt);
  if((SUV.t-=dt)>0&&SUV.clave)return;SUV.t=0.12;
  const S=sueloS(),arriba=escenas.current==="superficie",cerca=[];let clave=(enRed?"r":"s")+S.n+(arriba?"":"b")+[...SUV.espera].filter(q=>q[1]>performance.now()).length;
  if(arriba)for(let i=0;i<CAJAS.length;i++){
    const c=CAJAS[i],d=Math.hypot(c.x-st.x,c.z-st.z),h=Math.abs((c.y||0)-st.y);
    if(d<70)sueloArchivo();
    if(d>SUE_VE||h>SUE_PISO||!c.m&&!sueloUbica(c))continue;
    const cosas=d<SUE.ve&&h<SUE.vePiso&&S.P[i];cerca.push([i,cosas]);clave+=","+i+(cosas?"v":"");
  }
  if(clave===SUV.clave)return;
  const antes=enRed?SUV.ve:null;SUV.clave=clave;SUV.ve=[];const por={},pon=(n,m)=>{(por[n]||(por[n]=[])).push(m);};
  for(const [i,p] of cerca){
    const c=CAJAS[i];pon("o_m_"+c.m.mueble,new THREE.Matrix4().makeRotationY(c.m.giro).setPosition(c.m.x,c.m.y,c.m.z));
    if(!p)continue;
    let q=SUV.pos[i];if(!q||q.g!==p.g){const L=sueloReparte(i,p);if(!L){SUV.clave="";continue;}q=SUV.pos[i]={g:p.g,L};}
    p.L.forEach((o,k)=>{if(!sueloQueda(i,p,k))return;pon(sueloModelo(o[0]),q.L[k].m);SUV.ve.push({i,g:p.g,k,id:o[0],n:o[2],...q.L[k]});});
  }
  if(antes)for(const q of antes)if(S.P[q.i]?.g===q.g&&!SUV.ve.some(o=>o.i===q.i&&o.k===q.k)&&!SUV.espera.has(q.i+":"+q.g+":"+q.k)){const o=_tocaQuien(q.x,q.z,SUE.mano+0.4);if(o)sueloSale(q,o.K);} // se la llevó un compañero: que se vea su mano
  for(let i=0;i<CAJAS.length;i++){const p=S.P[i];CAJAS[i].abre=p&&sueloVacio(p)?performance.now()+6e5:0;} // para el mapa y las habilidades: ¿queda algo ahí?
  for(const n in por)if(!sueloMalla(n))SUV.clave="";
  for(const n in SUV.malla){
    const m=SUV.malla[n],L=(por[n]||[]).slice(0,m.instanceMatrix.count);
    L.forEach((q,k)=>m.setMatrixAt(k,q));m.count=L.length;m.visible=L.length>0;m.instanceMatrix.needsUpdate=true;if(L.length)m.computeBoundingSphere();
  }
}

/* ---- mirar y tomar ---- */
const _sueD=new THREE.Vector3();
const sueloUso={x:0,y:0,z:0,r:9,height:9,txt:"",propia:true,mudo:true,fn:()=>{const q=SUV.mira;if(q&&sueloPide(q))SUV.mant={i:q.i,t:SUE.seguido*1.7};}};
// lo que está más cerca del centro de la mira y a mano; si no se mira nada, lo que está a los pies. otro: lo que ya estaba a mano (puertas, misiones), que manda salvo que se mire una cosa de frente
function sueloCerca(otro){
  camera.getWorldDirection(_sueD);const O=camera.position,ojo=st.y+1.45,L=[];
  for(const q of SUV.ve){
    const d=Math.hypot(q.x-st.x,q.z-st.z);if(d>SUE.mano||q.y-st.y>2.3||q.y-st.y<-0.6)continue;
    const x=q.x-O.x,y=q.y-O.y,z=q.z-O.z,a=x*_sueD.x+y*_sueD.y+z*_sueD.z;
    const e=a>0?Math.hypot(x-_sueD.x*a,y-_sueD.y*a,z-_sueD.z*a):9;
    if(e<SUE.desvio)L.push([e,q,e]);else if(d<SUE.pies)L.push([1+d,q,e]);
  }
  L.sort((a,b)=>a[0]-b[0]);
  const b=L.slice(0,4).find(([,q])=>!tapado(st.x,ojo,st.z,q.x,q.y+0.06,q.z)); // al otro lado de un muro, no
  SUV.mira=b&&(!otro||b[2]<0.16&&!otro.mision)?b[1]:null;
  if(!SUV.mira)return otro;
  const q=SUV.mira,u=sueloUso,cabe=backpack.room(q.id);u.x=q.x;u.y=q.y;u.z=q.z;
  u.txt=(cabe?"TOMAR · ":"NO TE CABE · ")+backpack.items[q.id].name.toUpperCase()+(q.n>1?" ×"+q.n:"");
  return u;
}
// pide una cosa. Devuelve si se pudo
function sueloPide(q){
  const n=Math.min(q.n,backpack.room(q.id));
  if(!n){toast("NO TE CABE · SUELTA ALGO DE LA MOCHILA","#ffb347",true);return false;}
  const dato=[q.i,q.g,q.k,n].join(":");
  if(enRed){if(red.duelo)return false;misionPide("botin","toma",dato);if(n===q.n)SUV.espera.set(q.i+":"+q.g+":"+q.k,performance.now()+900);}
  else{const e=sueloToma(SUE_SOLO,players[0],dato);if(!e)return false;sueloLlega(e.id,e.n);}
  sueloSale(q);SUV.t=0;return true;
}
// llegó a la mochila; lo que ya no cupo (se llenó mientras el servidor contestaba) queda en el suelo
function sueloLlega(id,n){
  const k=backpack.add(id,n),nom=backpack.items[id].name;
  if(k){recogido([nom+(k>1?" ×"+k:"")]);sfx("recoge");}
  if(k<n&&bultoRed())for(let r=n-k;r>0;r-=id==="cartucho"?1:r)misionPide("bulto","pon",id+":"+(id==="cartucho"?1:r)+":"+AIRE_.cartuchos.basico+":0");
  inventario.refrescar();
}
// con la tecla apretada se sigue tomando de ese mismo mueble, primero lo que se mira y después lo más cercano
function sueloSeguido(dt){
  const M=SUV.mant;if(!M)return;
  if(paused||st.inmovil||!(keys.KeyE||gpPrev[12])){SUV.mant=null;return;}
  if((M.t-=dt)>0)return;
  const S=sueloS(),L=SUV.ve.filter(q=>q.i===M.i&&S.P[q.i]?.g===q.g&&sueloQueda(q.i,S.P[q.i],q.k)&&backpack.room(q.id)&&Math.hypot(q.x-st.x,q.z-st.z)<SUE.mano+0.4);
  const q=L.find(q=>SUV.mira&&q.k===SUV.mira.k&&q.i===SUV.mira.i)||L.sort((a,b)=>Math.hypot(a.x-st.x,a.z-st.z)-Math.hypot(b.x-st.x,b.z-st.z))[0];
  if(!q||!sueloPide({...q,n:S.P[q.i].L[q.k][2]})){SUV.mant=null;return;}
  M.t=SUE.seguido;
}

/* ---- la marca y el viaje a la mano ---- */
// un borde claro alrededor de lo que se mira: la misma malla, inflada y vista por dentro
const SUE_BORDE=new THREE.MeshBasicMaterial({color:0xe9dcb8,side:THREE.BackSide,fog:false});
SUE_BORDE.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvec3 nB=normalize(normal+0.9*normalize(position-vec3(0.,0.03,0.)+1e-5));transformed+=nB*clamp(-(modelViewMatrix*vec4(position,1.)).z*0.0036,0.003,0.012);")
  .replace("#include <project_vertex>","#include <project_vertex>\nvec4 pB=projectionMatrix*vec4(mvPosition.xyz*(1.+0.02/length(mvPosition.xyz)),1.);gl_Position.z=pB.z/pB.w*gl_Position.w;");}; // un poco más atrás: tapa solo el contorno y no las rendijas
let sueBorde=null;
function sueloMarca(){
  const q=useCur===sueloUso&&!paused?SUV.mira:null,g=q&&SUV.geo[sueloModelo(q.id)];
  if(!g){if(sueBorde)sueBorde.visible=false;return;}
  if(!sueBorde){sueBorde=new THREE.Mesh(g,SUE_BORDE);sueBorde.matrixAutoUpdate=false;sueBorde.name="botin_borde";scene.add(sueBorde);}
  sueBorde.geometry=g;sueBorde.matrix.copy(q.m);sueBorde.matrixWorldNeedsUpdate=true;sueBorde.visible=true;
}
function sueloSale(q,K=CUERPO){
  const g=SUV.geo[sueloModelo(q.id)],m=SUV.malla[sueloModelo(q.id)];if(!g||!m)return;
  let v=SUV.vuelan.find(v=>v.t<=0&&!v.una);
  if(!v){if(SUV.vuelan.length>=8)return;v={o:new THREE.Mesh(g,m.material),t:0,de:new THREE.Vector3()};v.o.name="botin_vuela";scene.add(v.o);SUV.vuelan.push(v);}
  v.o.geometry=g;v.o.material=m.material;v.o.quaternion.setFromRotationMatrix(q.m);v.de.setFromMatrixPosition(q.m);v.t=SUE.vuela;v.T=tocaCosa(K,v.de.x,v.de.y+0.04,v.de.z,tocaForma(g,q.m));v.K=K;v.r=0;v.o.visible=true;v.o.position.copy(v.de);v.o.scale.setScalar(1);
}
const _sueM=new THREE.Vector3(),_sueA=new THREE.Vector3(),_sueQ=new THREE.Quaternion();
// la cosa espera a la mano, se va con ella y desaparece en el cinto. Si la mano se cortó, llega volando como antes
// una cosa suelta de una misión, que desaparece al tomarla: una copia se queda hasta que la mano la agarra. T: el gesto (tocaCosa)
function sueloCopia(o,K,T){
  const v={o:new THREE.Mesh(o.geometry,o.material),t:SUE.vuela,de:new THREE.Vector3(),K,r:0,T,una:true};o.matrixWorld.decompose(v.o.position,v.o.quaternion,v.e=new THREE.Vector3());
  v.o.scale.copy(v.e);v.de.copy(v.o.position);v.o.castShadow=true;scene.add(v.o);SUV.vuelan.push(v);
}
function sueloEnMano(v,dt){
  const T=v.T;if(!T.toco){if(T.suelta||v.K.toca!==T)v.T=null;return true;}
  tocaPalma(v.K,_sueM);v.K.armL.wr.getWorldQuaternion(_sueQ);_sueM.add(_sueA.set(0,-TOC_.palma,0).applyQuaternion(_sueQ)).y-=0.04;v.r+=dt;const k=clamp(v.r/0.07,0,1),otra=v.K.toca!==T,s=otra?1-clamp((v.r-T.queda)/0.12,0,1):1-0.75*clamp((T.u-0.6)/0.4,0,1);
  v.o.position.lerp(_sueM,k);v.o.scale.setScalar(Math.max(0.01,s*lerp(1,0.8,k)));if(v.e)v.o.scale.multiply(v.e);if(T.u>=1||otra&&s<=0||T.suelta){v.t=0;v.T=null;v.o.visible=false;}
  return true;
}
function sueloVuela(dt){
  sueloMarca();for(let i=SUV.vuelan.length;i--;){const v=SUV.vuelan[i];if(v.una&&v.t<=0){v.o.removeFromParent();SUV.vuelan.splice(i,1);}}
  for(const v of SUV.vuelan){
    if(v.t<=0)continue;
    if(v.T&&sueloEnMano(v,dt))continue;
    if((v.t-=dt)<=0){v.o.visible=false;continue;}
    const k=1-v.t/SUE.vuela,s=k*k*(3-2*k);
    if(v.K!==CUERPO)_sueM.copy(v.K.player.position).setY(v.K.player.position.y+1.1);else if(FP)_sueM.set(0.16,-0.34,-0.42).applyMatrix4(camera.matrixWorld);else _sueM.set(st.x,st.y+1.1,st.z);
    v.o.position.lerpVectors(v.de,_sueM,s);v.o.position.y+=Math.sin(k*Math.PI)*0.1;v.o.scale.setScalar(1-0.55*s);if(v.e)v.o.scale.multiply(v.e);v.o.rotation.y+=dt*3;
  }
}
