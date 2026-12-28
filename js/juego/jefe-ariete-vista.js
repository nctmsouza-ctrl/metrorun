/* Metrorunners · js/juego/jefe-ariete-vista.js — el Ariete en pantalla: cuerpo, lo que se mueve aparte (hojas de la frente, sacos, tope, melena, faldón), chispas, nube de gas, sonido, caída
   y el modo de prueba (?jefe=ariete). Las reglas están en jefe-ariete.js; aquí solo se dibuja lo que dice e.ari (acción, tiempo, fase y sacos, que en las reglas se llaman tanques). Las poses: jefe-ariete-anim.js.
   Usa el esqueleto de los personajes (crearCuerpo) con dos mallas encima: el cuerpo, t_ariete_carne (tools/blender/jefes/ariete-carne/LEEME.md), y lo duro, t_ariete (tools/blender/jefes/ariete.py). Los huesos extra vienen en el archivo (extras.cuelgan).
   Hay dos: ese es el de la historia; con un tercio de vida se le cae la piel (ariMuda) y queda huesudo, oscuro y con melena (t_ariete_hueso, una sola malla); así anda en su cacería. Pelean igual y comparten huesos y poses.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ARI_PIEL={rubor:"0.03,-0.07,-0.02",grano:5.5,hondo:0.0022,mojado:0.3,luz:0.6,herida:0.45,sangre:0x1c0a0a,pecho:[0,1.16,-0.02,0.26,0.012]}; // acabado (jefes-piel.js)
const ARI_PIEL_H={grano:7,hondo:0.0022,mojado:0.4,sangre:0x420608,pecho:[0,1.16,-0.02,0.26,0.012]}; // la del huesudo
const ARI_CLAVE=trajeClave("ingeniero","ariete"),ARI_CLAVE_H=trajeClave("ingeniero","ariete_hueso"),ARI_CAIDOS=[],ARI_PEDIDO={};
const ariHueso=()=>{const p=cazDe();return cazViva(p)&&p.quien==="ariete"||/[?&]hueso\b/.test(location.search);}; // al que se caza es el huesudo (?jefe=ariete&hueso, para verlo)
let ariCarne=null; // el cuerpo (t_ariete_carne); lo duro (t_ariete) va como un traje, y los dos usan los mismos huesos
// se pide antes de que llegue, para que entre entero
const arieteTrae=(h=ariHueso())=>ARI_PEDIDO[+h]||(ARI_PEDIDO[+h]=(async()=>{
  const N=h?["t_ariete_hueso"]:["t_ariete","t_ariete_carne"];await Promise.all(N.map(_trajeArchivo));
  const L=N.map(n=>trajeOnda(glbGeometry(n)));for(const g of L){jefePiel(matPiel(g),h?ARI_PIEL_H:ARI_PIEL);duermeCuida(g,"ariete");}await Promise.all(L.map(g=>g.userData.lista));
  ariCalienta();await Promise.all(L.map(g=>prepara(prepMalla(g,matPiel(g)))));TRAJE.piezas[h?ARI_CLAVE_H:ARI_CLAVE]=L[0];if(!h)ariCarne=L[1];
})().catch(e=>{ARI_PEDIDO[+h]=null;console.warn("Ariete: "+e.message);}));
// deja compilado lo que aparece recién a media pelea (la oleada y la onda del cambio de fase, el gas, el bloque del suelo): sin esto el juego se pega al rugir.
// Queda escondido en la escena para que Three no bote los programas cuando se apaga el último efecto que los usa
let ariListo=null;
function ariCalienta(){
  if(ariListo||SIN_DIBUJO)return;
  const g=ariListo=new THREE.Group(),c=new THREE.BoxGeometry(0.1,0.1,0.1),pone=o=>{o.visible=false;g.add(o);};
  if(!introActiva(INT.p)&&started)for(const t of CONFIG.avanzadas?.torre?.olaTipos||[])pesTrae(t); // en la intro no pelean: después las trae pesPrecarga
  for(const b of [THREE.NormalBlending,THREE.AdditiveBlending])pone(new THREE.Mesh(c,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:b})));
  pone(new THREE.Sprite(ariGasMat()));pone(new THREE.Mesh(c,new THREE.MeshLambertMaterial({color:0x7a746a})));
  scene.add(g);prepara(g);
}
const ariGasMat=()=>new THREE.SpriteMaterial({map:TX_HUMO,color:0x7d9a2e,transparent:true,opacity:0.2,depthWrite:false,fog:true});
// la carne, colgada de los huesos que ya armó lo duro
function ariCuerpo(K){
  const d=K.piel[0].isLOD?K.piel[0].levels[0].object:K.piel[0],S=d.skeleton,ix=d.geometry.userData.huesos,u=ariCarne.userData.huesos.map(h=>ix.indexOf(h));
  const m=new THREE.SkinnedMesh(ariCarne,matPiel(ariCarne));m.bind(new THREE.Skeleton(u.map(i=>S.bones[i]),u.map(i=>S.boneInverses[i].clone())),new THREE.Matrix4());
  m.frustumCulled=false;m.castShadow=m.receiveShadow=true;K.player.add(conLOD(m));K.piel.push(m);
}
function arieteViste(zm,hueso){
  const h=zm.hueso=hueso??ariHueso(),tr=h?"ariete_hueso":"ariete";
  const K=zm.K=crearCuerpo("ingeniero");K.player.visible=false;zm.g.add(K.player);scene.add(zm.g);
  Object.assign(zm,{pose:null,tqv:[1,1],nube:null,cae:false});
  arieteTrae(h).then(()=>{
    const g=TRAJE.piezas[h?ARI_CLAVE_H:ARI_CLAVE];if(!g)return; // sin el archivo, pelea invisible no: queda el ingeniero gigante
    for(const p of K.piel)p.parent.remove(p);K.piel=[];MANOS.saca(K);trajeHuesos(K,g.userData.extras.cuerpo);MANOJ.quita(g,"ariete",{[-1]:new THREE.Vector3(...trajeOri(g.userData.extras.cuerpo)("wrL"))});trajePiezas(K,"ingeniero",tr);if(!h)ariCuerpo(K);MANOJ.viste(zm,"ariete",h?{nom:tr,piel:{grano:9,hondo:0.0016,mojado:0.35,sangre:0x420608}}:undefined);
    K.trozo=new THREE.Mesh(rocaGeo(0.44,0.34,0.38),new THREE.MeshLambertMaterial({color:0x7a746a}));K.trozo.castShadow=true;K.trozo.position.set(0,-0.22,-0.04);K.trozo.visible=false;K.armL.wr.add(K.trozo); // el bloque que arranca del suelo
    const G={};for(const c of K.cuelga.L)c.q.h.forEach((h,i)=>G[h]=c.G[i]);zm.G=G;zm.piel=jefePiel(matPiel(h?g:ariCarne));
  }).finally(()=>{K.gunM.visible=false;K.player.visible=true;});
}

// con un tercio de vida se le cae la piel y queda el huesudo: el mismo cuerpo, más duro (ARI.duro). El archivo se pide desde la segunda fase, para que el cambio entre de una vez
function ariMuda(e){
  const a=e.ari,m=e.zm;if(m.hueso||e.intro||a.fase<2)return;if(!m.pidio){m.pidio=true;arieteTrae(true);}
  if(a.fase<3||!m.K||m.muda||!TRAJE.piezas[ARI_CLAVE_H]||a.acc==="furia"&&a.t<0.35)return;
  m.muda=true;const v=m.K,x=e.x,z=e.z,y=e.g.position.y;
  arieteViste(m,true);for(const k of ["CJ","TJ"])Object.assign(m.K[k],v[k]);m.K.hipY=v.hipY;m.K.animT=v.animT;v.player.parent?.remove(v.player);
  arieteOye("cruje2",x,z,1.6);arieteOye("ruge",x,z,1.2);arieteOye("gas",x,z,1.2);ariRetumba(e,0.5,45);for(let i=0;i<9;i++)puff(x+simRR(-1.2,1.2),y+0.6+i*0.4,z+simRR(-1.2,1.2),10,i%3?0xb9a695:0x5a1512,4.5,2.6,8,1);ariPiel(x,y,z);
}
// los pedazos que se le caen: vuelan, aterrizan y se quedan un rato
function ariPiel(x,y,z){
  const mt=ARI_JIRON||(ARI_JIRON=new THREE.MeshStandardMaterial({color:0x6f4a3f,roughness:0.55,side:THREE.DoubleSide})),L=[],s0=groundYAt(x,z,y+0.5);
  for(let i=0;i<16;i++){const g=new THREE.PlaneGeometry(0.7+Math.random()*0.7,0.2+Math.random()*0.35,6,3),P=g.attributes.position;for(let k=0;k<P.count;k++)P.setXYZ(k,P.getX(k)*(0.7+Math.random()*0.5),P.getY(k)*(0.6+Math.random()*0.6),P.getX(k)**2*(i%2?1.1:-0.9)+(Math.random()-0.5)*0.12);g.computeVertexNormals();
    const o=new THREE.Mesh(g,mt),b=Math.random()*6.283,v=2+Math.random()*4;o.position.set(x+Math.cos(b)*0.8,y+1+Math.random()*2.6,z+Math.sin(b)*0.8);o.rotation.set(Math.random()*6,b,Math.random()*6);o.castShadow=true;scene.add(o);L.push({o,vx:Math.cos(b)*v,vy:2+Math.random()*3,vz:Math.sin(b)*v,w:(Math.random()-0.5)*7,ya:0});}
  let t=0;ZA._.add({step(dt){t+=dt;for(const q of L){if(q.ya){q.o.rotation.x+=(-Math.PI/2-q.o.rotation.x)*Math.min(1,dt*9);continue;}q.vy-=11*dt;q.o.position.x+=q.vx*dt;q.o.position.y+=q.vy*dt;q.o.position.z+=q.vz*dt;q.o.rotation.x+=q.w*dt;q.o.rotation.z+=q.w*0.7*dt;if(q.o.position.y<s0+0.06){q.o.position.y=s0+0.05;q.o.rotation.x=(q.o.rotation.x+Math.PI)%(Math.PI*2)-Math.PI;q.o.rotation.z=0;q.ya=1;}}
    if(t>26)for(const q of L)q.o.scale.multiplyScalar(1-Math.min(1,dt*1.5));return t<30;},end(){for(const q of L){q.o.parent?.remove(q.o);q.o.geometry.dispose();}}});
}
let ARI_JIRON=null;

/* ---- sonido ---- */
function arieteOye(k,x,z,vol=1){const v=vol*clamp(1.2-Math.hypot(st.x-x,st.z-z)/90,0,1);if(v>0.03)sfx(k,{v,jefe:1,en:{x,y:1.5,z}});}
function ariRetumba(e,k,alc){const d=Math.hypot(st.x-e.x,st.z-e.z);if(d<alc)st.shake=Math.max(st.shake||0,k*(1-d/alc));}
// empezó otra acción: lo que se oye y el polvo (lo mismo solo y en red)
function arieteSuena(e){
  const a=e.ari,x=e.x,z=e.z,oye=(k,v)=>arieteOye(k,x,z,v),c=-Math.sin(e.g.rotation.y),s=-Math.cos(e.g.rotation.y);
  if(a.acc==="entra"){oye("martillazo");oye("ruge");ariRetumba(e,0.8,80);puff(x,1.5,z,60,0x8d867a,9,5);const q=AVZ_.torre.accesos[0];puff(q.x,1.6,q.z+2,50,0x8d867a,8,4);if(AVZ.luz>=0)AVZ.luz=0;} // revienta el acceso sur y las luces de la Torre pestañean
  else if(a.acc==="hunde"){oye("martillazo",1.4);oye("escombro",1.4);ariRetumba(e,0.6,40);puff(x,0.5,z,60,0x8d867a,7,4);} // en su cacería: rompe el pavimento y se va
  else if(a.acc==="apunta")oye("silbato");
  else if(a.acc==="carga"){oye("embiste",1.2);oye("pisada",1.4);oye("pistonazo",0.7);puff(x,0.4,z,18,0x8d867a,4,2);}
  else if(a.acc==="martinete")oye("silbato",0.6);
  else if(a.acc==="piston")oye("silbato",0.8);
  else if(a.acc==="arranca"){oye("escombro");puff(x+c*2,0.4,z+s*2,16,0x8d867a,3,3);}
  else if(a.acc==="muro"){oye("clang",1.3);oye("pisada");}
  else if(a.acc==="aturdido"){oye("clang",1.6);oye("martillazo");ariRetumba(e,0.7,40);}
  else if(a.acc==="agarre"){oye("silbato",0.9);oye("clang",0.5);}
  else if(a.acc==="sostiene"){oye("clang",1.2);oye("ruge",0.8);}
  else if(a.acc==="suelta"){oye("clang",1.5);oye("ruge",1);ariRetumba(e,0.3,30);}
  else if(a.acc==="salto"){oye("silbato",1);oye("escombro",0.6);}
  else if(a.acc==="vuela"){oye("pistonazo",1.4);oye("gas",0.8);ariRetumba(e,0.5,35);puff(x,(e.air||0)+0.3,z,45,0x8d867a,7,3);}
  else if(a.acc==="combo"||a.acc==="barrido")oye("silbato",0.8);
  else if(a.acc==="cornea"){oye("frenazo",0.6);oye("pisada",1.2);ariRetumba(e,0.3,20);}
  else if(a.acc==="remata")oye("escombro",0.6);
  else if(a.acc==="rieles"){oye("ruge",0.6);oye("cruje",1);}
  else if(a.acc==="puertas"){oye("silbato",1.1);oye("frenazo",0.7);}
  else if(a.acc==="tambalea"){oye("boom");oye("gas",1.4);ariRetumba(e,0.4,40);}
  else if(a.acc==="furia"){oye("ruge",1.2);ariRetumba(e,0.5,60);}
  else if(a.acc==="recupera"){
    if(a.antes==="martinete"||a.antes==="remata"){oye("martillazo",1.2);ariRetumba(e,0.7,45);}
    else if(a.antes==="piston"){oye("pistonazo",1.2);ariRetumba(e,0.35,25);}
    else if(a.antes==="arranca"||a.antes==="sostiene")oye("pistonazo",0.6);
    else if(a.antes==="vuela"){oye("martillazo",1.6);oye("escombro");ariRetumba(e,1,90);ariEmpuje(e.zm,"peso",1.6);puff(x,(e.air||0)+0.5,z,70,0x8d867a,10,5);}
    else if(a.antes==="combo"){oye("clang",1.2);ariRetumba(e,0.35,22);}
    else if(a.antes==="cornea"){oye("ruge",0.6);ariRetumba(e,0.45,25);}
    else if(a.antes==="rieles"){oye("martillazo",1.2);ariRetumba(e,0.6,40);}
    else if(a.antes==="puertas"){oye("clang",1.3);ariRetumba(e,0.4,30);}
    if(a.antes==="martinete"||a.antes==="rieles"||a.antes==="remata")ariEmpuje(e.zm,"peso",1.1);else if(a.antes==="piston")ariEmpuje(e.zm,"pec",2.2);
  }
}

/* ---- tiros que le llegan ---- chispas donde está blindado y un respingo chico; devuelve qué suena. La llaman hitEnemy y, en red, redGolpe ---- */
const _aiD=new THREE.Vector3();
function arieteImpacto(e,parte,j){
  const m=e.zm,dx=j.st.x-e.x,dz=j.st.z-e.z,d=Math.hypot(dx,dz)||1,y0=e.y+(e.air||0);let y=y0+2.6;
  if(j===players[0]){camera.getWorldDirection(_aiD);const h=Math.hypot(_aiD.x,_aiD.z)||1;y=clamp(camera.position.y+_aiD.y/h*(Math.hypot(camera.position.x-e.x,camera.position.z-e.z)-1.2),y0+0.6,y0+5);}
  const x=e.x+dx/d*1.35,z=e.z+dz/d*1.35;
  if(parte==="frente"){puff(x,y,z,7,0xffc46a,4.5,2.5,14,0.22);puff(x,y,z,2,0xfff0c8,6,1.5,14,0.12);}
  else if(parte==="tanque"){puff(x,y,z,5,0xb9c98a,2.5,2.5,-2,0.5);puff(x,y,z,3,0xffc46a,4,2,14,0.2);}
  else if(parte==="visor")puff(x,y,z,6,0xffa040,3.5,2,14,0.25);
  else if(parte!=="fuego"&&d>6)puff(x,y,z,3,0x6b4630,2.5,1.5); // de cerca esa nube café tapaba la herida
  if(m.res&&parte!=="fuego"){const f=-(dx*Math.sin(e.g.rotation.y)+dz*Math.cos(e.g.rotation.y))/d,k=parte==="frente"?0.12:parte==="cuerpo"?0.2:0.45;ariEmpuje(m,"pec",f*k);ariEmpuje(m,"cab",f*k*(parte==="visor"?4:1));}
  return ARI_SON[parte];
}

/* ---- lo que pasa a mitad de una acción ---- [s desde que empezó, qué] ---- */
const ariPolvo=(e,ad,la,n,k)=>{const c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y);puff(e.x-s*ad+c*la,(e.air||0)+0.2,e.z-c*ad-s*la,n,0x8d867a,k,k*0.5);};
const ariRaspa=e=>{arieteOye("escombro",e.x,e.z,0.5);ariRetumba(e,0.15,18);ariPolvo(e,-1.4,0.8,12,3.5);};
const ariHinca=(e,k=1)=>{arieteOye("martillazo",e.x,e.z,0.7*k);ariRetumba(e,0.45*k,35);ariPolvo(e,0,0.6,22,4);ariEmpuje(e.zm,"peso",0.8*k);};
const ARI_MOMENTO={
  planta:[[0.36*0.6,ariRaspa],[0.68*0.6,ariRaspa]],aturdido:[[0.85,ariHinca]],tambalea:[[0.95,ariHinca]],
  arranca:[[0.28*0.8,e=>{arieteOye("martillazo",e.x,e.z,0.5);ariRetumba(e,0.3,25);ariPolvo(e,2.4,-1,16,3);}],[0.45*0.8,e=>ariPolvo(e,2.4,-1,22,4)]],
  combo:[[0.55,e=>arieteOye("pistonazo",e.x,e.z,0.6)],[1.05,e=>arieteOye("pistonazo",e.x,e.z,0.7)]],
  remata:[[0,e=>ariHinca(e,1.2)]],rieles:[[1.05,e=>ariHinca(e,1.2)]],
  barrido:[[0.85,e=>{arieteOye("pistonazo",e.x,e.z,1.3);ariRetumba(e,0.3,25);}]],
  muere:[[0.9,e=>ariHinca(e,1.4)],[2.7,e=>{arieteOye("martillazo",e.x,e.z,1.6);ariRetumba(e,0.95,80);for(const d of [1,3,5])ariPolvo(e,d,0,28,8);}]]
};

// en red el navegador adelanta él mismo la embestida, el barrido y el vuelo (la posición del servidor llega atrasada); suelta cuando la otra lo alcanza
function arieteGuia(e){
  const a=e.ari,A=a.guia;if(!enRed||!A)return;
  if(a.acc==="tambalea"||!ZA.lista.includes(A)){a.guia=null;return;}
  const p=A.guia(),aire=p.air||0;
  if(p.fin&&Math.hypot(e.x-p.x,e.z-p.z)<1&&Math.abs(ariGiro(e.g.rotation.y,p.ry))<0.25&&Math.abs((e.air||0)-aire)<0.4){a.guia=null;return;}
  e.x=p.x;e.z=p.z;e.air=aire;e.g.rotation.y=p.ry;e.g.position.set(p.x,e.y+aire,p.z);
}
// cuánto abre la frente según lo que hace (0 cerrada, 1 del todo)
const ARI_ABRE={entra:1,furia:1,apunta:0.45,planta:0,carga:0,muro:0,aturdido:1,tambalea:0.9,suelta:0.8,sostiene:1,azota:1,cornea:0.1,recupera:0.6,combo:0.3,rieles:0.7,arranca:0.5,muere:0.75};
const ariAbre=(a,m)=>a.acc==="puertas"?(a.t<ARI.puertas.aviso/ariRitmo(a)+ARI.puertas.cierra*0.6?1:0):ARI_ABRE[a.acc]??(m.hueso?0.14:0.03);
// cada cuadro (la llama zAnimate)
function arieteAnima(e,dt){
  const a=e.ari,m=e.zm;if(!m.K)return;ariMuda(e);const K=m.K;
  if(enRed)a.t+=dt;arieteGuia(e);
  if(m.mn!==a.n){m.mn=a.n;m.mt=-1;}
  for(const [s,f] of ARI_MOMENTO[a.acc]||[]){const h=s/(a.acc==="aturdido"||a.acc==="tambalea"||a.acc==="muere"?1:ariRitmo(a));if(m.mt<h&&a.t>=h&&m.res)f(e);}
  m.mt=a.t;
  const P=ariMueve(e,dt),t=performance.now()/1000,G=m.G,ry=e.g.rotation.y,cr=Math.cos(ry),sr=Math.sin(ry),y0=e.g.position.y,mv=Math.abs(m.va);
  if(m.piel)m.piel.mueve(e,m.resp||0);
  if(G){
    for(const l of ["L","R"])for(let i=0;i<3;i++)G["lona"+l+i]?.rotation.set(Math.sin(t*2.1+i*0.8+(l==="L"?1:0))*0.07-clamp(m.va*0.02,-0.3,0.35)+m.res.inc.x*0.8,0,m.res.gir.x*0.3); // faldón: al ser 3,7 veces más grande, el péndulo de los trajes no sirve
    // pistón: vibra siempre un poco (más al cargarlo) y sale con el golpe
    const carga=a.acc==="piston"||a.acc==="martinete"||a.acc==="remata"||a.acc==="barrido"?1:0,pt=P[ARI_I.pt]*0.2+(0.0018+0.005*carga)*Math.sin(t*(58+20*carga));
    G.tope.position.y=m.topeY??=G.tope.position.y;G.tope.position.y-=pt;G.vast.scale.y=1+Math.max(-0.2,pt/0.16);
    // hojas de la frente: cerradas al cargar, de par en par cuando ruge, avisa un golpe grande o queda vendido. Detrás duerme la cara
    const ab=ariAbre(a,m);m.abre=(m.abre||0)+(ab-(m.abre||0))*(1-Math.exp(-(ab<(m.abre||0)?22:9)*dt));const h=m.abre*1.75+(m.resp||0)*0.03;
    G.ptaL.rotation.y=h;G.ptaR.rotation.y=-h;G.x_c0.rotation.set(0.1*m.abre,Math.sin(t*0.6)*0.07*m.abre,Math.sin(t*0.43)*0.09*m.abre);
    G.mel0.rotation.set(clamp(m.mel,-0.5,0.6)+Math.sin(t*1.7)*0.04,0,m.res.gir.x*0.25);G.mel1.rotation.set(clamp(m.mel,-0.4,0.5)*0.8+Math.sin(t*1.7-0.7)*0.06,0,m.res.gir.x*0.2);
  }
  MANOJ.mueve(e,dt);
  if(K.trozo)K.trozo.visible=a.acc==="arranca"&&a.t*ariRitmo(a)>ARI.escombro.aviso*0.4;
  if(a.acc==="muro"&&Math.random()<dt*14)puff(e.x-sr*2.2,0.2,e.z-cr*2.2,2,0xffb45a,2.5,1.5);
  if(a.acc==="carga"&&m.vmax&&m.va<m.vmax*0.86&&Math.random()<dt*60)for(const f of m.pies)puff(f.x,0.12,f.z,2,Math.random()<0.4?0xffb45a:0x8d867a,3,1.6); // derrapa
  if(a.acc==="barrido"&&a.t>ARI.barrido.aviso/ariRitmo(a)&&Math.random()<dt*60){const f=2+Math.random()*3;puff(e.x-sr*f,0.2,e.z-cr*f,3,0x8d867a,3,1.2);}
  // sacos: respiran; al romperse desaparecen con una nube, y el hueco sigue soplando un rato. Al rugir ventean
  const ventea=a.acc==="furia"&&a.t>0.45&&a.t<1.35||a.acc==="entra"&&a.t>1.4&&a.t<2.3;
  for(const i of [0,1]){
    const vive=a.tq[i]>0?1:0,lx=(i?0.13:-0.13)*e.sc,lz=0.4*e.sc,x=e.x+lx*cr+lz*sr,z=e.z+lz*cr-lx*sr,y=y0+1.15*e.sc;
    if(!vive&&m.tqv[i]){puff(x,y,z,45,0x9ab83a,7,4,2,0.9);m.sopla=2.5;}
    m.tqv[i]=vive;const h=G&&G[i?"tqR":"tqL"],b=(m.resp||0)*0.018+(ventea?Math.sin(t*61+i)*0.02:0);if(h){if(vive)h.scale.set(1+b,1-b*0.4,1+b);else h.scale.setScalar(0.001);}
    if(!vive&&m.sopla>0&&Math.random()<dt*40)puff(x,y,z,2,0xb9c98a,3,5,-2,0.6);
    if(ventea&&Math.random()<dt*45)puff(x,y+0.5,z,3,0xd6d4cc,1.6,8,-1,0.9);
  }
  m.sopla=(m.sopla||0)-dt;
  // qué tan mal está se ve en el cuerpo: vapor y chispas, más con menos vida
  const mal=1-e.hp/e.max;
  if(e.hp>0&&mal>0.35&&Math.random()<dt*mal*9)puff(e.x+sr*0.7,y0+4.4,e.z+cr*0.7,1,mal>0.75?0x3a3632:0xb8b4ac,0.6,2.2,-2,0.9);
  if(e.hp>0&&mal>0.7&&Math.random()<dt*5)puff(e.x+cr*0.9,y0+3.6,e.z-sr*0.9,3,0xffc46a,2.5,1.5);
  ariNube(e,dt,t);
}
// nube de gas de la fase 2: bocanadas que giran alrededor, hasta donde de verdad daña
function ariNube(e,dt,t){
  const m=e.zm,R=e.hp>0?arieteNube(e):0;m.rn=(m.rn||0)+(R-(m.rn||0))*Math.min(1,dt*1.2);
  if(m.rn<0.3){if(m.nube)m.nube.visible=false;return;}
  if(!m.nube){m.nube=new THREE.Group();m.gasM=ariGasMat();
    for(let i=0;i<16;i++)m.nube.add(new THREE.Sprite(m.gasM));scene.add(m.nube);}
  m.nube.visible=true;m.nube.position.set(e.x,e.air||0,e.z);
  m.nube.children.forEach((s,i)=>{const b=i*2.4+t*(i%2?0.35:-0.28),r=m.rn*(i%4===0?0.35:0.82);s.position.set(Math.cos(b)*r,0.9+(i%3)*0.75+Math.sin(t+i)*0.25,Math.sin(b)*r);s.scale.setScalar(m.rn*(0.62+0.12*Math.sin(t*0.8+i)));});
}
function arieteBorra(e){const m=e.zm;scene.remove(e.g);if(m.nube){scene.remove(m.nube);m.gasM.dispose();m.nube=null;}} // se fue o se hundió

/* ---- caer ---- cae de rodillas, mira, se va de bruces y al rato se hunde ---- */
function arieteCae(e){
  if(e.zm.cae)return;e.zm.cae=true;e.g.visible=true;if(e.zm.nube)arieteBorra(e);scene.add(e.g);
  const a=e.ari;a.antes=a.acc;a.acc="muere";a.t=0;a.n=-9;a.guia=null;e.hp=0;
  arieteOye("muereGigante",e.x,e.z,1.3);arieteOye("ruge",e.x,e.z,0.7);arieteOye("gas",e.x,e.z,1.2);ARI_CAIDOS.push({e,t:0,y:e.y+(e.air||0),vy:0,piso:ariPisoBajo(e.x,e.air||0,e.z)});
}
function arieteCaidos(dt){
  for(const c of ARI_CAIDOS.slice()){
    const e=c.e,a=e.ari;c.t+=dt;if(c.t>15){ARI_CAIDOS.splice(ARI_CAIDOS.indexOf(c),1);arieteBorra(e);continue;}
    if(c.y>c.piso){c.vy-=45*dt;c.y=Math.max(c.piso,c.y+c.vy*dt);if(c.y===c.piso)ariHinca(e,1.5);} // lo mataron en el aire
    e.y=0;e.air=c.y;e.g.position.y=c.y-(c.t>11?(c.t-11)*0.6:0);
    if(c.t>4)continue; // ya está quieto en el suelo
    a.t=c.t-(enRed?dt:0);arieteAnima(e,dt);
  }
}

/* ---- probarlo sin hacer la misión: ?jefe=ariete (o el botón de ?pruebas). Aparece frente a la Torre; lo que pase ahí no se guarda ---- */
const jefePide=()=>{const j=new URLSearchParams(location.search).get("jefe");return j==="ariete"||j==="sudario"||JEFX[j]?j:null;},ariPide=()=>jefePide()==="ariete";
function arieteProbar(){
  if(enRed||!started)return;
  const a=AVZ.a;avanzadaCalmar(a);Object.assign(a,{fase:2,vencido:false,premio:false});avanzadaSegura(a);AVZ.prueba=true;
  for(const e of enemies.slice())if(e.ari)removeEnemy(e);
  st.hp=hpMax();st.en=enMax();st.invuln=2;
  const p=ARI.aparece,{x,y,z}=ARI.pruebaEn,b=enMano();respawnAt(x,y,z,Math.atan2(-(p.x-x),-(p.z-z)));
  if(b){darBotin(b,ARI.prueba);for(const id in CONFIG.municion)if(Object.values(ARMAS).some(w=>w.mun===id&&b.quantity(Object.keys(ARMAS).find(k=>ARMAS[k]===w))>0))darBotin(b,{[id]:CONFIG.municion[id].limite});}
  const L=[];avzLlama(a,L);avzContar(L);
}
