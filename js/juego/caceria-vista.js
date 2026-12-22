/* Metrorunners · js/juego/caceria-vista.js — la cacería del Ahogado en pantalla: las huellas (charco con pelo, tapa corrida, arrastre), el agua que deja al huir, su guarida,
   el círculo del mapa y el trofeo que cuelga del cinturón de quien enceró su traje. Reglas en caceria.js. En la calle no hay flechas ni letreros: de cerca se oye gotear.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CAZ={p:nuevaCaceria(),g:null,huellas:[],agua:null,k:"",kAgua:"",gota:0,mat:{}};
const cazPrueba=()=>!!conPide()?.startsWith("caceria"); // los atajos no guardan nada
function caceriaEmpezar(){ // la llama conductorEmpezar
  const q=conPide();CAZ.p=MISR.caceria=q&&conPruebaCaceria(q,enRed?null:ciclo.alijo)||nuevaCaceria();
}
function cazHace(que,dato){
  if(enRed){misionPide("caceria",que,dato);return;}
  const r=cazUsar(CAZ.p,players[0],que,dato);if(r)cazSuceso({...r,mio:true});
}
const cazDice=ev=>{RUBEN_RADIO.dichas.add(ev);rubenDice(ev,true);}; // escrito, sin holograma
function cazSuceso(e){
  const lejos=st.pm&&!["muere","vuelve"].includes(e.t);
  if(e.t==="huella"){if(e.mio)sfx("chapoteo",{v:0.5});if(!lejos)cazDice("cz_huella"+e.n);}
  else if(e.t==="huye"||e.t==="guarida"){if(!lejos)cazDice("cz_"+e.t);}
  else if(e.t==="bomba"){if(!lejos)sfx("clang",{v:0.6});}
  else if(e.t==="muere"){cazDice("cz_muere");cicloGuardar();}
  else if(e.t==="vuelve")cazDice("cz_vuelve");
}

/* ---- lo que queda en el suelo ---- */
// charco dibujado una vez. tipo 0: con pelo · 1: el hoyo de la tapa · 2: arrastre con manos · 3: gotas
function cazMancha(tipo){
  if(CAZ.mat[tipo])return CAZ.mat[tipo];
  const c=mkCanvas(512,512),k=c.getContext("2d"),R=aRand(911+tipo*37);
  const charco=(x,y,r,a)=>{k.fillStyle="rgba(20,27,20,"+a+")";k.beginPath();for(let i=0;i<=40;i++){const g=i/40*6.283,d=r*(0.82+0.12*Math.sin(g*3+tipo)+0.07*Math.sin(g*7+x));k[i?"lineTo":"moveTo"](x+Math.cos(g)*d,y+Math.sin(g)*d);}k.fill();};
  if(tipo===3){charco(256,256,120,0.8);for(let i=0;i<14;i++)charco(256+(R()-0.5)*420,256+(R()-0.5)*420,8+R()*26,0.75);}
  else{charco(256,256,tipo===1?205:225,0.55);charco(256,256,tipo===1?180:190,0.85);}
  k.lineCap="round";
  if(tipo===0||tipo===1)for(let i=0;i<(tipo?26:90);i++){ // pelo largo y mojado, en mechones
    const x=256+(R()-0.5)*230,y=256+(R()-0.5)*230,g=R()*6.283,l=60+R()*110;k.strokeStyle="rgba(6,6,7,"+(0.55+R()*0.4)+")";k.lineWidth=1.5+R()*2.5;
    k.beginPath();k.moveTo(x,y);k.bezierCurveTo(x+Math.cos(g)*l*0.4,y+Math.sin(g)*l*0.4,x+Math.cos(g+1.1)*l*0.8,y+Math.sin(g+1.1)*l*0.8,x+Math.cos(g+0.4)*l,y+Math.sin(g+0.4)*l);k.stroke();}
  if(tipo===2)for(let m=0;m<4;m++){ // manos larguísimas que se arrastraron
    const x=120+m*88,y=m%2?150:300;k.fillStyle=k.strokeStyle="rgba(178,188,170,0.5)";k.beginPath();k.ellipse(x,y,20,28,0,0,6.283);k.fill();k.lineWidth=8;
    for(let d=0;d<5;d++){const g=-2.5+d*0.46;k.beginPath();k.moveTo(x+Math.cos(g)*18,y+Math.sin(g)*24);k.lineTo(x+Math.cos(g)*52,y+Math.sin(g)*82);k.stroke();}
    k.lineWidth=26;k.strokeStyle="rgba(12,16,12,0.45)";k.beginPath();k.moveTo(x,y+30);k.lineTo(x+(R()-0.5)*20,y+150);k.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  return CAZ.mat[tipo]=new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:0.12,metalness:0.1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
}
function cazPiso(x,z,r,tipo,giro){
  const m=new THREE.Mesh(CAZ.plano||(CAZ.plano=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),cazMancha(tipo));
  m.position.set(x,groundYAt(x,z,0.6)+0.025,z);m.scale.setScalar(r);m.rotation.y=giro;m.receiveShadow=true;return m;
}
// tapa de alcantarilla; corrida: a cuántos metros quedó del hoyo
function cazTapa(x,z,corrida){
  const g=new THREE.Group(),y=groundYAt(x,z,0.6),fierro=CAZ.fierro||(CAZ.fierro=new THREE.MeshStandardMaterial({color:0x3a3632,roughness:0.55,metalness:0.6})),D=CAZ.disco||(CAZ.disco=new THREE.CylinderGeometry(0.62,0.62,0.06,24));
  const aro=new THREE.Mesh(CAZ.aro||(CAZ.aro=new THREE.TorusGeometry(0.66,0.05,6,24).rotateX(Math.PI/2)),fierro),t=new THREE.Mesh(D,fierro);t.castShadow=true;t.position.y=0.035;
  if(corrida){const h=new THREE.Mesh(CAZ.hoyo||(CAZ.hoyo=new THREE.CircleGeometry(0.62,24).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({color:0x020303}));h.position.y=0.035;g.add(h);t.position.set(corrida,0.09,0.25);t.rotation.set(0,0.4,0.07);}
  aro.position.y=0.04;g.add(aro,t);g.position.set(x,y,z);return g;
}
function cazHuella([x,z,tipo]){
  const g=new THREE.Group();g.add(cazPiso(x,z,tipo===2?2.6:2.2,tipo,x*3+z));
  if(tipo===1)g.add(cazTapa(x,z,0.8));else if(tipo===2)g.add(cazTapa(x+2.4,z+0.6,0.55));
  scene.add(g);return g;
}
// el agua desde donde se hundió hasta la guarida, y las tapas de allá
function cazAgua(p){
  const g=new THREE.Group(),G=CAZ_.guaridas[p.g],C=G.camino,s=p.sale||C[0],L=rastroCamino(s[0],s[1],C[0][0],C[0][1]).filter((_,i)=>i%9===0);
  [s,...L,...C,[G.x,G.z]].forEach(([x,z],i)=>g.add(cazPiso(x,z,i?1+0.35*Math.sin(i*2.3):2,3,i*1.7)));
  g.add(cazTapa(...s,0.7),cazPiso(G.x,G.z,3.4,0,1));G.tapas.forEach(([x,z],i)=>g.add(cazTapa(x,z,i?0:0.7)));
  scene.add(g);return g;
}
function caceriaInstalar(){ // una vez, al crear las escenas
  const u={x:0,y:0,z:0,r:CAZ_.cerca,height:2.4,propia:true,txt:"EXAMINAR",fn:()=>cazHace("mira",CAZ.p.n),si:()=>{
    const p=CAZ.p;if(p.fase!==CAZ_F.rastro||st.pm||!cazLibre())return false;const q=p.ch[p.n];u.x=q[0];u.z=q[1];u.y=groundYAt(q[0],q[1],0.6);return true;}};
  USE.push(u);
}

/* ---- el círculo del mapa ---- */
function cazMapa(c,X,Z,grande){
  const q=cazZona(CAZ.p);if(!q)return;
  const x=X(q[0]),z=Z(q[1]),r=Math.abs(X(q[0]+q[2])-x);
  c.save();c.fillStyle=MAPA.ocre;c.globalAlpha=0.14;c.beginPath();c.arc(x,z,r,0,6.283);c.fill();
  c.globalAlpha=0.9;c.strokeStyle=MAPA.ocre;c.lineWidth=grande?2.5:1.5;c.setLineDash(grande?[9,6]:[4,3]);c.stroke();c.restore();
}

/* ---- el trofeo ---- una tapa chica de alcantarilla con un mechón, atrás o al costado del cinturón ---- */
// por dónde puede ir: atrás y a los costados; queda donde la ropa sale menos, así no choca con bolsos ni fundas
const _cazSitio=new Map(),CAZ_LADOS=[0.5,0.85,1.2,-0.5,-0.85,-1.2,0.2,-0.2].map(g=>[Math.sin(g),Math.cos(g)]);
// {a, b: hacia dónde sale · d: a qué distancia del centro de la cadera termina la ropa}, medido en la malla de cada traje
function cazSitio(K){
  const k=K.clave+"/"+(K.traje||0);if(_cazSitio.has(k))return _cazSitio.get(k);
  const O=PR.ORI.hips,D=CAZ_LADOS.map(()=>0.12);
  for(const m of K.piel||[]){
    const G=m.geometry,P=G.attributes.position,I=G.attributes.skinIndex,W=G.attributes.skinWeight,H=G.userData.huesos;if(!m.isSkinnedMesh||!I||!H)continue;
    for(let i=0;i<P.count;i++){
      const y=P.getY(i)-O[1];if(y<-0.18||y>0.07)continue;
      let h=0,w=-1;for(let q=0;q<4;q++){const v=W.getComponent(i,q);if(v>w){w=v;h=I.getComponent(i,q);}}
      if(/^(sh|el|wr|d[LR]|esc)/.test(H[h]||""))continue; // los brazos no cuentan
      const x=P.getX(i)-O[0],z=P.getZ(i)-O[2];CAZ_LADOS.forEach(([a,b],q)=>{if(Math.abs(x*b-z*a)<0.055)D[q]=Math.max(D[q],x*a+z*b);});
    }
  }
  const q=D.indexOf(Math.min(...D)),r={a:CAZ_LADOS[q][0],b:CAZ_LADOS[q][1],d:D[q]};_cazSitio.set(k,r);return r;
}
function cazTrofeoHace(){
  const g=new THREE.Group(),fi=new THREE.MeshStandardMaterial({color:0x4a443d,roughness:0.5,metalness:0.65}),ne=new THREE.MeshStandardMaterial({color:0x0b0b0d,roughness:0.35}),M=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
  // cuelga desde el origen hacia abajo; la cara mira hacia +z
  M(new THREE.BoxGeometry(0.012,0.05,0.006),ne,0,-0.02,0);
  M(new THREE.CylinderGeometry(0.042,0.042,0.01,20).rotateX(Math.PI/2),fi,0,-0.08,0);M(new THREE.TorusGeometry(0.036,0.005,6,20),fi,0,-0.08,0.006);
  for(const [x,y] of [[0,0],[0.018,0],[-0.018,0],[0,0.018],[0,-0.018]])M(new THREE.CylinderGeometry(0.005,0.005,0.012,8).rotateX(Math.PI/2),ne,x,y-0.08,0.002);
  for(let i=-2;i<=2;i++){const o=M(new THREE.CylinderGeometry(0.0045,0.0015,0.1,5),ne,i*0.008,-0.165-0.008*(i&1),0);o.rotation.z=i*0.07;}
  return g;
}
function cazTrofeo(K,va){
  if(!K||!K.hips)return;let T=K.trofeo;
  if(!va||!K.traje){if(T)T.visible=false;return;}
  if(!T){T=K.trofeo=cazTrofeoHace();K.hips.add(T);}
  T.visible=true;const k=K.clave+"/"+K.traje;
  if(T.userData.k!==k){T.userData.k=k;const {a,b,d:q}=cazSitio(K),d=q+0.014;T.position.set(a*d,0.05,b*d);T.rotation.set(0,Math.atan2(a,b),0);}
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updCaceria(dt){
  if(!started)return;const p=CAZ.p,F=CAZ_F;
  if(!enRed&&!paused&&ciclo.on&&!introActiva(INT.p))for(const e of cazPaso(p,dt,players,ciclo.alijo))cazSuceso({...e,mio:true});
  cazTrofeo(CUERPO,!!ARMI.t&&!(enRed&&red.duelo));if(enRed)for(const o of otros.values())cazTrofeo(o.K,o.trofeo);
  const k=p.fase?p.ch.join("|"):"";
  if(k!==CAZ.k){for(const g of CAZ.huellas)scene.remove(g);CAZ.huellas=k?p.ch.map(cazHuella):[];CAZ.k=k;if(k)ahogadoTrae().catch(()=>{});}
  CAZ.huellas.forEach((g,i)=>g.visible=i<=p.n&&!st.pm); // de a una: la que sigue aparece al examinar la anterior
  const ka=p.fase>=F.huye?p.g+"/"+p.sale:"";
  if(ka!==CAZ.kAgua){if(CAZ.agua)scene.remove(CAZ.agua);CAZ.agua=ka?cazAgua(p):null;CAZ.kAgua=ka;}
  // gotea: así se encuentra también de noche
  const q=cazMeta(p);if(!q||st.pm||paused||(CAZ.gota-=dt)>0)return;CAZ.gota=2.2+Math.random()*1.6;
  const v=clamp(1-Math.hypot(st.x-q[0],st.z-q[1])/32,0,1);if(v>0.05)sfx("burbujas",{v:0.9*v});
}
