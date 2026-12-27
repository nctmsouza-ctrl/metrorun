/* Metrorunners · js/juego/racha-vista.js — lo que Rubén deja a la vista: el baúl al pie de la escalera de PM-01 con el regalo de la racha y los palotes a tiza en el muro,
   y el farol con su cartón que marca el mueble del dato (dato-vista.js). Las reglas de la racha, en salida.js; el lugar, en CONFIG.volver.racha.sitio.
   Cada jugador ve el suyo: la racha es de cada personaje. Solo navegador. Script clásico: va antes de dato-vista.js. */
"use strict";
const RAV={/* tapa, manta, luz: las piezas del baúl · brillo, lava, muros, raya, n, pasos, llena: la raya nueva del muro y la vuelta que las encierra · toma, cae: cuándo se tomó el regalo y cuánto va cerrado · cartel, texC, claveC: lo que habrá si vuelves */letra:"'Segoe Print','Bradley Hand','Comic Sans MS',cursive",g:null,cosas:[],clave:"",cv:null,tex:null};

/* ---- el farol ---- */
// a pilas, de camping: base, vidrio con la luz adentro, tapa y asa. Alumbra de mentira: un resplandor y una mancha tibia en el suelo, sin sumar luces a la escena
function rubenFarol(){
  const g=new THREE.Group(),m=(c,r,k)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:k}),plomo=m(0x2f3a38,0.55,0.5),cromo=m(0x8b8f8a,0.35,0.8);
  const pon=(geo,mat,y,o={})=>{const q=new THREE.Mesh(geo,mat);q.position.set(o.x||0,y,0);q.castShadow=!o.sin;g.add(q);return q;};
  pon(new THREE.CylinderGeometry(0.066,0.074,0.055,20),plomo,0.0275);pon(new THREE.CylinderGeometry(0.069,0.069,0.008,20),cromo,0.058);
  const vela=pon(new THREE.CylinderGeometry(0.03,0.034,0.105,14),new THREE.MeshBasicMaterial({color:new THREE.Color(0xffd08a).multiplyScalar(2.2)}),0.115,{sin:true});
  pon(new THREE.CylinderGeometry(0.056,0.06,0.115,20,1,true),new THREE.MeshStandardMaterial({color:0xffe2b0,roughness:0.12,transparent:true,opacity:0.28,depthWrite:false,side:THREE.DoubleSide}),0.12,{sin:true});
  for(let i=0;i<4;i++){const a=i*Math.PI/2+0.4,q=pon(new THREE.CylinderGeometry(0.0035,0.0035,0.118,6),cromo,0.12);q.position.x=Math.cos(a)*0.063;q.position.z=Math.sin(a)*0.063;}
  pon(new THREE.CylinderGeometry(0.042,0.068,0.03,20),plomo,0.193);pon(new THREE.CylinderGeometry(0.016,0.022,0.016,12),plomo,0.216);
  const asa=pon(new THREE.TorusGeometry(0.062,0.0035,6,20,Math.PI),cromo,0.19);asa.rotation.set(0.5,0,0);
  const halo=glow(0xffb45c,1.15,1.15,0.6);halo.position.y=0.12;g.add(halo);
  const mancha=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({map:glowTex,color:0xff9a3c,transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4}));
  mancha.rotation.x=-Math.PI/2;mancha.position.y=0.012;g.add(mancha);
  g.scale.setScalar(1.25);
  g.userData.mancha=mancha;g.userData.prende=si=>{halo.visible=mancha.visible=si;vela.material.color.setHex(si?0xffd08a:0x4a4640).multiplyScalar(si?2.2:1);};
  return g;
}
// un cartón doblado que se para solo, escrito a plumón: el mismo punto del mapa y para quién es
function rubenCarton(){
  const cv=document.createElement("canvas"),c=cv.getContext("2d");cv.width=256;cv.height=176;
  c.fillStyle="#a98a5e";c.fillRect(0,0,256,176);for(let i=0;i<70;i++){c.fillStyle=i%2?"rgba(70,48,22,.07)":"rgba(255,236,200,.06)";c.fillRect(0,(i*37)%176,256,1+i%3);}
  c.strokeStyle="#1d1812";c.lineWidth=9;c.lineCap="round";c.beginPath();c.arc(47,58,22,0.2,6.1);c.stroke();c.fillStyle="#1d1812";c.beginPath();c.arc(47,58,7,0,6.3);c.fill();
  c.font="700 74px "+RAV.letra;c.fillText("ACÁ",84,84,160);c.font="600 40px "+RAV.letra;c.fillText("— Rubén",60,146,180);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const g=new THREE.Group(),liso=new THREE.MeshStandardMaterial({color:0x92754c,roughness:0.95}),geo=new THREE.BoxGeometry(0.2,0.138,0.0035).translate(0,-0.069,0);
  for(const s of [1,-1]){const o=new THREE.Mesh(geo,s>0?[liso,liso,liso,liso,new THREE.MeshStandardMaterial({map:tex,roughness:0.95}),liso]:liso);o.position.y=0.132;o.rotation.x=-0.3*s;o.castShadow=o.receiveShadow=true;g.add(o);}
  return g;
}

/* ---- lo que sigue ---- */
// lo que habrá en el baúl: al volver con vida o, con la racha ya en su tope, cuántos pendientes faltan para que suba
function rachaSigue(){
  const A=ciclo.alijo,R=VOL_.racha,r=prog.sal.r+1,sube=r>rachaTope(A)&&rachaTope(A)<R.topeMax,n=R.tramo-(A.pend?.length||0)%R.tramo;
  return{da:rachaDa(r,prog.sal.n+1)||{},dice:sube?n>1?"Cierra "+n+" pendientes":"Cierra un pendiente":"Si vuelves",van:sube?R.tramo-n:-1};
}
// un cartón pegado al muro, a la izquierda de los palotes. Queda a la vista también con el baúl cerrado
function rachaCartel(g,T){
  const {x,y,ancho}=T.cartel,cv=RAV.cvC=document.createElement("canvas"),canto=new THREE.MeshStandardMaterial({color:0x92754c,roughness:0.95});cv.width=1024;cv.height=640;
  RAV.texC=new THREE.CanvasTexture(cv);RAV.texC.colorSpace=THREE.SRGBColorSpace;RAV.texC.anisotropy=8;
  const m=RAV.cartel=new THREE.Mesh(new THREE.BoxGeometry(ancho,ancho*0.625,0.006),Array.from({length:6},(_,i)=>i===4?new THREE.MeshStandardMaterial({map:RAV.texC,roughness:0.95,emissive:0xffc27a,emissiveMap:RAV.texC,emissiveIntensity:0.6}):canto));
  m.position.set(x,y,0.012-T.muro);m.rotation.z=0.035;m.castShadow=m.receiveShadow=true;m.visible=false;g.add(m);
}
function updCartel(){
  const q=rachaSigue(),r=prog.sal.r,tope=rachaTope(ciclo.alijo),k=[q.dice,r,tope,q.van,prog.sal.n,!!rachaHay()].join();if(k===RAV.claveC)return;RAV.claveC=k;
  const ids=[...new Set([...VOL_.racha.compuerta,...VOL_.racha.siempre].flatMap(Object.keys))];
  Promise.all(ids.map(id=>new Promise(l=>{if(!_isHttp)return l([id]);const o=new Image();o.onload=()=>l([id,o]);o.onerror=()=>l([id]);o.src="img/objetos/"+id+".webp";}))).then(L=>{if(RAV.claveC===k)rachaEscribe(q,r,tope,Object.fromEntries(L));});
}
// arriba, lo que sigue; abajo, la escalera entera: lo ya ganado con un visto (el último aparece al tomar el regalo, como su raya), lo que sigue encerrado en rojo y el último, más grande
function rachaEscribe({da,dice,van},r,tope,F){
  const c=RAV.cvC.getContext("2d"),W=1024,H=640,tinta="#1d1812",rojo="#a3261a",azar=azarDe(53),R=VOL_.racha;c.globalAlpha=1;c.fillStyle="#b3a68c";c.fillRect(0,0,W,H);
  for(let i=0;i<210;i++){c.fillStyle=i%2?"rgba(60,48,30,.035)":"rgba(255,244,220,.035)";c.fillRect(0,azar()*H,W,1+azar()*4);}
  c.fillStyle="rgba(222,212,180,.85)";for(const s of [-1,1]){c.save();c.translate(W/2+s*(W/2-40),30);c.rotate(s*0.7);c.fillRect(-82,-22,164,44);c.restore();} // cinta en las dos puntas de arriba
  const fotos=(L,x,y,w,h)=>L.map(id=>F[id]).filter(Boolean).forEach((o,i,A)=>{const p=w/A.length,k=Math.min((A.length>2?p*1.55:p-4)/o.width,(A.length>2?h*0.66:h)/o.height),X=x+w/2+(i-(A.length-1)/2)*p*(A.length>2?0.72:0.96),sube=A.length>2?(i%2?0.24:-0.12)*h:0;c.save();c.shadowColor="rgba(30,18,8,.55)";c.shadowBlur=9;c.shadowOffsetY=6;c.drawImage(o,X-o.width*k/2,y+(h-o.height*k)/2+sube,o.width*k,o.height*k);c.restore();});
  const t=nombreDe(da),j=t.length>15?t.indexOf(" ",t.length*0.4):-1,T=j<0?[t]:[t.slice(0,j),t.slice(j+1)];c.fillStyle=tinta;c.textAlign="left";c.font="700 72px "+RAV.letra;c.fillText(dice+":",74,108,590);
  c.font="700 "+(T[1]?72:116)+"px "+RAV.letra;T.forEach((q,i)=>c.fillText(q,46,(T[1]?186:236)+i*74,600));fotos(Object.keys(da),656,44,340,262);
  c.strokeStyle=tinta;c.lineCap=c.lineJoin="round";for(let i=0;van>=0&&i<R.tramo;i++){const x=54+i*62;c.lineWidth=6;c.strokeRect(x,288,38,38);if(i<van)rachaVisto(c,x+4,288,38);} // una casilla por pendiente
  c.lineWidth=5;c.beginPath();c.moveTo(40,352);c.quadraticCurveTo(W/2,342,W-40,356);c.stroke();
  if(r>=R.topeMax){["la próxima","después","y después"].forEach((s,i)=>{ // en el máximo ya no hay escalera: los tres que se turnan
    const w=W/3,x=i*w;fotos(Object.keys(rachaDa(r,prog.sal.n+1+i)),x+34,382,w-68,150);c.fillStyle=c.strokeStyle=i?tinta:rojo;c.textAlign="center";c.font="700 52px "+RAV.letra;c.fillText(s,x+w/2,616,w-50);
    if(!i){c.lineWidth=10;c.beginPath();c.ellipse(x+w/2,462,w/2-14,104,0.03,0.3,6.75);c.stroke();}
  });RAV.texC.needsUpdate=true;RAV.cartel.visible=true;return;}
  // lo ganado, chico; de lo que sigue, una sola cosa; el último, entero y al doble
  const D=Array.from({length:R.topeMax},(_,i)=>rachaDa(i+1,prog.sal.n+i+1-r)),n=D.length,va=r<tope?r:Math.min(tope,n-1),peso=D.map((_,i)=>i===n-1?2.4:i===va?1.3:i<r?0.7:1),u=(W-32)/peso.reduce((a,b)=>a+b);let x=16;
  D.forEach((q,i)=>{
    const w=u*peso[i],ya=i<(rachaHay()?r-1:r)&&i!==va,sigue=i===va,gran=i===n-1;if(!ya){c.filter="brightness(1.4)";fotos(gran?Object.keys(q):Object.keys(q).slice(0,1),x+3,gran?372:392,w-6,gran?180:150);c.filter="none";}
    c.fillStyle=c.strokeStyle=sigue?rojo:tinta;c.textAlign="center";c.font="700 "+(gran||sigue?74:56)+"px "+RAV.letra;c.fillText(i+1,x+w/2,612);
    if(sigue){c.lineWidth=10;c.beginPath();c.ellipse(x+w/2,496,w/2-3,128,0.04,0.3,6.75);c.stroke();}else if(ya){c.lineWidth=10;rachaVisto(c,x+w/2-24,446,48);}
    x+=w;
  });
  RAV.texC.needsUpdate=true;RAV.cartel.visible=true;
}
const rachaVisto=(c,x,y,l)=>{c.save();c.lineWidth=Math.max(9,l/6);c.beginPath();c.moveTo(x,y+l*0.55);c.lineTo(x+l*0.35,y+l*0.9);c.lineTo(x+l,y);c.stroke();c.restore();};

/* ---- el regalo ---- */
// mirando el baúl con el regalo adentro, o recién tomado, el arma baja para no taparlo (camara.js)
function rachaBajaArma(){const T=VOL_.racha.sitio;return!st.pm&&AR.cd<=0&&Math.hypot(T.x-st.x,T.z-st.z)<T.lejos&&(!!rachaHay()||performance.now()-(RAV.toma||-1e9)<2500)&&rachaVe(T,T.cono);}
const rachaHay=()=>ciclo.on&&!red.duelo&&prog.sal.g!==prog.sal.n?rachaDa(prog.sal.r):null;
// lo toma entero o nada: lo que no cabe se queda ahí. No cuenta como traído de afuera
function rachaToma(){
  const S=prog.sal,da=rachaHay();if(!da)return false;
  if(Object.entries(da).some(([id,n])=>backpack.room(id)<n)){toast("NO TE CABE · SUELTA ALGO DE LA MOCHILA","#ffb347",true);return false;}
  const p=backpack.weight(),L=darBotin(backpack,da),s=ciclo.salida;
  if(s){s.peso+=backpack.weight()-p;const M=new Map(s.stock||[]);for(const id in da)M.set(id,(M.get(id)||0)+da[id]);s.stock=[...M];}
  prog.sal={...S,g:S.n};saveProg();
  for(const o of RAV.cosas)sueloSale({id:o.userData.id,m:o.matrixWorld});
  mueBotin(L);sfx("recoge");salToma(S.r>=VOL_.racha.topeMax?"¡Racha completa!":S.r>1?"Por "+S.r+" salidas seguidas":"Por volver con vida",Object.entries(da),nombreDe(da),S.r);RAV.toma=performance.now();inventario.refrescar();return true;
}
// la altura de una malla en (x, z), mirándola desde arriba
function rachaAlto(geo,x,z){const r=new THREE.Raycaster(new THREE.Vector3(x,5,z),new THREE.Vector3(0,-1,0)),q=r.intersectObject(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})))[0];return q?q.point.y:0;}
// el baúl en tres: la caja, la tapa (gira en la bisagra de atrás) y la manta. Los zunchos rodean todo: van cortados a la altura de la tapa
const BAUL={y:0.38,z:-0.26,abre:-1.66};
function baulParte(geo){
  const G=geo.index?geo.toNonIndexed():geo,P=G.attributes.position,C=[[],[],[]],y=BAUL.y;
  for(let i=0;i<P.count;i+=3){
    const lim=(q,a,b)=>[0,1,2].every(k=>P["get"+q](i+k)>=a&&P["get"+q](i+k)<=b);
    const manta=lim("Y",y+0.0515,1)&&lim("Z",-0.236,0.196),zuncho=(lim("X",0.174,0.226)||lim("X",-0.226,-0.174))&&!(lim("Z",0.2575,1)&&lim("Y",0,0.33));
    if(manta)C[2].push([i]);else if(zuncho){C[0].push([i,-1,y]);C[1].push([i,y-0.02,1]);} // en la tapa, algo salidos del forro: a ras parpadeaban
    else C[lim("Y",y-0.016,1)||lim("X",-0.05,0.05)&&lim("Z",0.25,1)&&lim("Y",0.3,1)?1:0].push([i]);
  }
  return C.map((L,n)=>{
    const g=new THREE.BufferGeometry();
    for(const k in G.attributes){const a=G.attributes[k],w=a.itemSize,b=new a.array.constructor(L.length*3*w);L.forEach(([i],j)=>b.set(a.array.subarray(i*w,(i+3)*w),j*3*w));g.setAttribute(k,new THREE.BufferAttribute(b,w,a.normalized));}
    const p=g.attributes.position;L.forEach(([,a,b],j)=>{if(a!==undefined)for(let k=0;k<3;k++)p.setY(j*3+k,clamp(p.getY(j*3+k),a,b));});
    if(n===1)g.translate(0,-y,-BAUL.z);return g;
  });
}
function rachaInstalar(){ // una vez, al crear las escenas
  if(!hasModel("prop_baul"))return; // la escena chica de las pruebas no trae modelos
  const T=VOL_.racha.sitio,g=RAV.g=new THREE.Group(),[geo,mat]=muebleGLB("prop_baul"),[caja,tapa,manta]=baulParte(geo).map(q=>{const o=new THREE.Mesh(q,mat);o.castShadow=o.receiveShadow=true;g.add(o);return o;});
  caja.name="caja";manta.material=mat.clone();Object.assign(manta.material,{map:null,color:new THREE.Color(0x8a9a68),emissive:new THREE.Color(0x6c7048)}); // de lana verde, no rosada
  caja.material=mat.clone();Object.assign(caja.material,{emissive:new THREE.Color(0xffb878),emissiveMap:mat.map,emissiveIntensity:0.42}); // el farol del muro le da por delante: sin esto la caja se pierde en lo oscuro y el regalo parece flotar
  tapa.position.set(0,BAUL.y,BAUL.z);Object.assign(RAV,{tapa,manta});
  const fondo=new THREE.Mesh(new THREE.PlaneGeometry(0.72,0.47),new THREE.MeshStandardMaterial({color:0x17100a,roughness:1}));fondo.rotation.x=-Math.PI/2;fondo.position.y=BAUL.y+0.002;g.add(fondo);
  // el calor que sale de adentro, en la tapa y en el muro
  const luz=RAV.luz=new THREE.Group(),brasa=glow(0xffb45c,1.25,0.95,0.55),muro=new THREE.Mesh(new THREE.PlaneGeometry(2.7,2.3),new THREE.MeshBasicMaterial({map:glowTex,color:0xff9a3c,transparent:true,opacity:0.42,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4}));
  muro.material.color.multiplyScalar(2.8);brasa.position.set(0.02,0.5,-0.2);muro.position.set(0,0.9,-T.muro);
  const cama=new THREE.Mesh(new THREE.PlaneGeometry(0.72,0.5),muro.material.clone());cama.material.opacity=0.36;cama.rotation.x=-Math.PI/2;cama.position.y=BAUL.y+0.012;luz.add(brasa,muro,cama); // y sobre la manta, alrededor del regalo
  const forro=RAV.forro=new THREE.Mesh(new THREE.PlaneGeometry(0.95,0.75),muro.material.clone());forro.material.opacity=0.26;forro.rotation.x=Math.PI/2;forro.position.set(0,-0.02,0.24);tapa.add(forro); // y en el forro de la tapa
 g.add(luz);
  // colgado de un clavo sobre el cartón: sigue prendido con el baúl cerrado y se ve desde la escalera
  const [fx,fy]=T.cartel.farol,f=rubenFarol(),clavo=new THREE.Mesh(new THREE.CylinderGeometry(0.005,0.005,0.13,8),new THREE.MeshStandardMaterial({color:0x5b5a55,roughness:0.5,metalness:0.8}));
  f.position.set(fx,fy,0.105-T.muro);f.userData.mancha.position.y=0.012-fy/f.scale.y;clavo.rotation.x=Math.PI/2;clavo.position.set(fx,fy+0.312,0.06-T.muro);g.add(f,clavo);
  const lava=new THREE.Mesh(new THREE.PlaneGeometry(2.5,2.3),muro.material.clone());lava.material.opacity=0.42;Object.assign(lava.material,{polygonOffsetFactor:0,polygonOffsetUnits:-2});lava.position.set(fx,fy-0.1,0.004-T.muro);g.add(RAV.lava=lava);
  const cv=RAV.cv=document.createElement("canvas");cv.width=1024;cv.height=640;RAV.tex=new THREE.CanvasTexture(cv);RAV.tex.anisotropy=8;RAV.tex.colorSpace=THREE.SRGBColorSpace;
  const p=new THREE.Mesh(new THREE.PlaneGeometry(2,1.25),new THREE.MeshStandardMaterial({map:RAV.tex,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}));p.position.set(0,1.42,-T.muro);p.receiveShadow=true;g.add(p);
  const b=RAV.brillo=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.7),muro.material.clone());b.position.set(-0.05,1.12,-T.muro);b.visible=false;g.add(b); // pegada al muro, por detrás de los palotes
  rachaCartel(g,T);
  g.position.set(T.x,T.y,T.z);g.rotation.y=T.giro;scene.add(g);
  USE.push({x:T.x,y:T.y+0.4,z:T.z,r:T.lejos,height:2.2,propia:true,mision:true,get txt(){const r=prog.sal.r;return"TOMAR · "+nombreDe(rachaHay()||{}).toUpperCase()+(r>1?" · POR "+r+" SEGUIDAS":" · POR VOLVER");},si:()=>!st.pm&&!!rachaHay()&&rachaMira(T),fn:rachaToma});
}
// a mano, o mirándolo desde la compuerta: si no se mira, manda la compuerta, para poder volver a entrar
const rachaMira=T=>Math.hypot(T.x-st.x,T.z-st.z)<T.r||rachaVe(T,T.cono);
function rachaVe(T,cono){const x=T.x-st.x,z=T.z-st.z;return-(x*Math.sin(cam.yaw)+z*Math.cos(cam.yaw))>Math.hypot(x,z)*cono;}
// un trazo de tiza: varias pasadas finas y corridas, con el grano del muro comiéndole pedazos
function rachaTiza(c,a,b,azar){
  for(let k=0;k<11;k++){const j=()=>(azar()-0.5)*19;c.strokeStyle="rgba(228,225,212,"+(0.26+azar()*0.26)+")";c.lineWidth=9+azar()*13;c.beginPath();c.moveTo(a[0]+j(),a[1]+j());c.quadraticCurveTo((a[0]+b[0])/2+j()*1.4,(a[1]+b[1])/2+j(),b[0]+j(),b[1]+j());c.stroke();}
}
// el muro con n palotes y, si da, la vuelta que los encierra. Parten siempre del mismo lado: así, al sumar uno, los de antes no se mueven
const MURO={x:360,paso:70,grupo:350,vuelta:[555,404,276,192]}; // px del lienzo · vuelta: centro y radios
function rachaMuro(n,vuelta){
  const cv=mkCanvas(1024,640),c=cv.getContext("2d"),azar=azarDe(4021),W=1024,H=640,M=MURO;c.lineCap="round";c.textAlign="center";
  c.save();c.translate(W/2,150);c.rotate(-0.03);c.font="700 108px "+RAV.letra;for(let k=0;k<4;k++){c.fillStyle="rgba(228,224,210,.38)";c.fillText("los que vuelven",(azar()-0.5)*7,(azar()-0.5)*7,W-90);}c.restore();
  for(let i=0;i<n;i++){const x=M.x+(i/5|0)*M.grupo,k=i%5,y=270+(azar()-0.5)*16;if(k<4)rachaTiza(c,[x+k*M.paso,y],[x+k*M.paso-10+azar()*18,y+250+azar()*18],azar);else rachaTiza(c,[x-50,y+210],[x+264,y+50],azar);}
  if(!n){c.fillStyle="rgba(226,222,206,.07)";for(let i=0;i<26;i++)c.fillRect(300+azar()*300,280+azar()*190,90+azar()*120,14);} // borrados con la mano
  if(vuelta){const [x,y,a,b]=M.vuelta;for(let k=0;k<9;k++){const j=()=>(azar()-0.5)*15;c.strokeStyle="rgba(228,225,212,"+(0.24+azar()*0.24)+")";c.lineWidth=6+azar()*9;c.beginPath();c.ellipse(x+j(),y+j(),a+j(),b+j(),-0.03,-1.75,4.6+azar()*0.25);c.stroke();}}
  const roe=azarDe(977);c.globalCompositeOperation="destination-out";for(let i=0;i<11000;i++){c.fillStyle="rgba(0,0,0,"+(0.3+roe()*0.6)+")";c.fillRect(roe()*W,roe()*H,1+roe()*4,1+roe()*3);}
  return cv;
}
// la raya que ganaste se dibuja sola cuando tomas el regalo; hasta entonces, el muro tiene las anteriores. Con más racha, más luz.
// Con la última, la tiza las encierra a todas, el farol da un golpe de luz y suena. Ya encerradas, quedan así mientras la racha siga entera
function rachaRaya(){
  const R=VOL_.racha,n=prog.sal.r,hay=!!rachaHay(),llena=n>=R.topeMax,[espera,dura,luce]=R.raya,t=(performance.now()-(RAV.toma||-1e9))/1000-espera;if(!llena)RAV.llena=false;
  const k=RAV.llena?1:hay?0:clamp(t/dura,0,1),v=RAV.llena?1:llena&&!hay?clamp((t-dura)/R.vuelta,0,1):0,clave=n+":"+k+":"+v,fin=dura+(llena?R.vuelta:0),s=hay||t<fin?0:clamp(1-(t-fin)/luce,0,1);
  const L=RAV.brillo,sube=hay||t<0?0:clamp(t/dura,0,1);L.visible=sube>0&&(t<fin||s>0);L.material.opacity=(t<fin?sube:s*s)*(0.22+n*0.04);L.scale.setScalar(0.7+n*0.1);
  RAV.lava.material.opacity=0.42+(llena?s*s*0.3:0);
  if(v>=1&&t>fin+luce)RAV.llena=true;if(clave===RAV.raya)return;const p=RAV.pasos||[0,0];if(k>0&&!p[0]&&k<1)sfx("tiza",{en:RAV.g.position,dura});if(v>0&&!p[1]&&v<1)sfx("tiza",{en:RAV.g.position,dura:R.vuelta});
  if(v>=1&&p[1]>0&&p[1]<1)[392,494,588,784].forEach((f,i)=>audLuego(()=>tone(f,f,0.5+i*0.15,"triangle",0.045),i*130)); // las mismas notas de subir de nivel
  RAV.raya=clave;RAV.pasos=[k,v];
  if(RAV.n!==n){RAV.n=n;RAV.muros=[rachaMuro(Math.max(0,n-1)),rachaMuro(n),llena?rachaMuro(n,true):null];}
  const c=RAV.cv.getContext("2d"),[antes,ya,toda]=RAV.muros,i=n-1,M=MURO,suave=q=>q*q*(3-2*q),encima=(cv,corta)=>{c.save();c.beginPath();corta();c.clip();c.clearRect(0,0,1024,640);c.drawImage(cv,0,0);c.restore();};
  c.clearRect(0,0,1024,640);c.drawImage(v>=1?toda:k>=1||!n?ya:antes,0,0);
  if(n&&k>0&&k<1){const x=M.x+(i/5|0)*M.grupo,e=suave(k);encima(ya,()=>i%5<4?c.rect(x+i%5*M.paso-42,0,84,245+e*320):c.rect(x-75,0,e*370,640));}
  if(v>0&&v<1)encima(toda,()=>{const [x,y]=M.vuelta;c.moveTo(x,y);c.arc(x,y,900,-1.8,-1.8+suave(v)*Math.PI*2);});
  RAV.tex.needsUpdate=true;
}
// tomado el regalo, la tapa espera a la mano, cae sola, rebota una vez y se apaga lo de adentro
function rachaTapa(){
  const R=VOL_.racha,hay=!!rachaHay(),k=hay?0:clamp(((performance.now()-(RAV.toma||-1e9))/1000-R.cierra)/R.tapa,0,1);if(k===RAV.cae)return;
  const f=0.72,g=k<f?(k/f)**2.4:1-0.07*Math.sin((k-f)/(1-f)*Math.PI),cerro=RAV.cae<f&&k>=f;RAV.cae=k;
  RAV.tapa.rotation.x=BAUL.abre*(1-g);RAV.manta.visible=g<0.8;RAV.luz.visible=RAV.forro.visible=g<1&&k<f;RAV.luz.scale.setScalar(Math.max(0.01,1-g));if(cerro)sfx("tapa",{en:RAV.g.position});
}
// un cuadro (lo llama updPend, por updDato)
function updRacha(){
  const g=RAV.g;if(!g)return;hintEl.classList.toggle("bajo",g.visible&&!st.pm&&!!rachaHay()&&Math.hypot(g.position.x-st.x,g.position.z-st.z)<VOL_.racha.sitio.lejos); // el aviso, más abajo: tapaba el regalo
  g.visible=ciclo.on&&!red.duelo&&Math.hypot(g.position.x-st.x,g.position.z-st.z)<60;if(!g.visible)return;updCartel();rachaTapa();rachaRaya();
  const da=rachaHay(),k=prog.sal.r+":"+JSON.stringify(da);if(k===RAV.clave)return;
  const ids=Object.entries(da||{}).flatMap(([id,n])=>Array(Math.min(n,2)).fill(id));sueloArchivo();
  if(!ids.every(id=>sueloForma(sueloModelo(id))&&sueloMalla(sueloModelo(id))))return; // los modelos se abren de a uno por cuadro
  RAV.clave=k;for(const o of RAV.cosas)g.remove(o);RAV.cosas=[];
  // en una fila o, si no caben, en dos: lo primero atrás. Siempre centrado y sin salirse del baúl
  const junta=0.04,talla=k=>ids.map(id=>SUV.geo[sueloModelo(id)].boundingBox.getSize(new THREE.Vector3()).multiplyScalar(k)),largo=L=>L.reduce((t,s)=>t+s.x+junta,-junta),una=talla(1.35),dos=largo(una)>0.6,k0=dos?1.2:1.35,S=dos?talla(k0):una,corte=dos?ids.length>>1:0;
  for(const [a,b,z0] of dos?[[0,corte,-0.11],[corte,ids.length,0.06]]:[[0,ids.length,0.02]]){
    const w=largo(S.slice(a,b)),k=Math.min(1,0.62/w);let x=0.02-w*k/2;
    for(let i=a;i<b;i++){
      const id=ids[i],mat=sueloMalla(sueloModelo(id)).material.clone(),o=new THREE.Mesh(SUV.geo[sueloModelo(id)],mat),z=z0+(dos?0:(i%2)*0.06);x+=S[i].x*k/2;
      o.position.set(x,rachaAlto(RAV.manta.geometry,x,z)-0.05,z);o.rotation.y=(i%2?-0.25:0.18);o.scale.setScalar(k0*k);x+=(S[i].x/2+junta)*k;o.castShadow=o.receiveShadow=true;o.userData.id=id;
      mat.color.multiplyScalar(0.72);mat.emissive?.setHex(0xffb060);mat.emissiveMap=mat.map;mat.emissiveIntensity=0.1;g.add(o);RAV.cosas.push(o);
      const p=new THREE.Mesh(new THREE.PlaneGeometry(S[i].x*k*2.1,S[i].z*k*2.1),new THREE.MeshBasicMaterial({map:glowTex,color:0x000000,transparent:true,opacity:0.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}));p.renderOrder=2;p.rotation.x=-Math.PI/2;p.position.y=0.016/(k0*k);o.add(p); // su sombra en la manta
    }
  }
  RAV.manta.position.y=-0.05;RAV.cae=null;
  g.updateMatrixWorld(true);
}
