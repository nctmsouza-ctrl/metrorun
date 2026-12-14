/* Metrorunners · js/juego/posta-vista.js — la cadena de frío en pantalla. No hay reloj ni barra: el frío se lee en las luces de la
   conservadora que llevas a la espalda y en el pitido, que se apura. En red la lleva uno y los demás lo cubren: la entrega
   premia a todos los que estén cerca (js/core/red-misiones.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const POSTA={p:nuevaPosta(),on:false,g:null,usos:[],pip:0,luces:[]};
function postaCaja(){
  const mat=(c,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:0.75,metalness:0.1,emissive:e});
  const g=new THREE.Group(),pieza=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
  pieza(0.44,0.34,0.24,mat(0xb8c4c4),0,0,0);pieza(0.46,0.07,0.26,mat(0x2e6a52),0,0.2,0);pieza(0.3,0.035,0.01,mat(0xc9cdb4,0x50523c),0,-0.1,0.124);
  const luces=[0,1,2,3,4].map(i=>pieza(0.05,0.05,0.012,mat(0x101416),-0.14+i*0.07,0.04,0.124));
  return{g,luces};
}
function postaIniciar(){
  if(POSTA.g)return;
  const enCamara=postaCaja(),encima=postaCaja();
  enCamara.g.position.set(POS_.camara.x,POS_.camara.y+0.18,POS_.camara.z);encima.luces.forEach(l=>l.material.emissive.setHex(0));
  enCamara.luces.forEach(l=>l.material.emissive.setHex(0x30c8e0));
  const hielos=POS_.hieleras.map(h=>{const c=postaCaja();c.g.position.set(h.x,h.y+0.18,h.z);c.g.scale.set(1.25,0.9,1.3);c.luces.forEach(l=>l.material.emissive.setHex(0x70d8ff));scene.add(c.g);return{h,g:c.g};});
  scene.add(enCamara.g,encima.g);encima.g.visible=false;
  POSTA.g={enCamara:enCamara.g,encima:encima.g,luces:encima.luces,hielos};
  const uso=(o,fn,si,txt)=>{const u={r:2,height:1.2,propia:true,txt,fn,si,...o};POSTA.usos.push(u);USE.push(u);};
  const p=()=>POSTA.p;
  uso(POS_.camara,()=>{if(enRed)misionPide("posta","camara");else if(postaTomar(p(),players[0])){sfx("recoge");postaAvisaToma();}},()=>p().fase===0,"SACAR LA CARGA DE VACUNAS");
  uso({...POS_.entrega,r:2.4},()=>{if(enRed)misionPide("posta","entrega");else postaPremio();},()=>p().fase===1&&postaMia(),"ENTREGAR LA CARGA");
  for(const h of POS_.hieleras)uso({...h,r:1.8},()=>{if(enRed)misionPide("posta","hielo",h.id);else if(postaHielo(p(),h.id))postaSuenaHielo();},()=>p().fase===1&&postaMia()&&!p().usadas[h.id],"METER HIELO");
}
const postaMia=()=>!enRed||POSTA.p.de===red.id;
const postaAvisaToma=()=>radio("CADENA DE FRÍO · LLEVA LA CARGA A LA POSTA","Las vacunas salieron del frío. Llévalas a la posta por arriba: en el suelo se calientan.","#9fe6ff");
function postaSuenaHielo(){sfx("recoge");tone(900,1500,0.25,"sine",0.05);}
function postaPremio(){
  const b=enMano();if(!b)return;
  const r=postaEntregar(POSTA.p);if(r)postaPaga(b,r,POS_.xp);
}
function postaPaga(b,r,xp){
  const L=darBotin(b,POS_.da);
  if(r.entera)L.push(...darBotin(b,tirarBotin(POS_.tabla,POS_.extra,simRnd)));
  radio(r.entera?"LLEGARON FRÍAS · BUEN TRABAJO":"LLEGARON JUSTO A TIEMPO",r.entera?"Llegaron frías. Buen trabajo.":"Llegaron justo. Sirven igual.","#9dffc9");
  if(L.length)toast(L.join(" · ").toUpperCase(),"#9dffc9",true);
  addXP(xp);sfx("recoge");
}
function postaContar(ev){
  const p=POSTA.p;
  for(const e of ev){
    if(e==="pisa"){if(!enRed)emitNoise(st.x,st.z,POS_.ruido,"world");tone(180,120,0.18,"triangle",0.05);}
    else if(e==="golpe")tone(300,90,0.2,"square",0.06);
    else if(e==="perdida"){p.fase=0;toast("LA CARGA SE PERDIÓ · HAY OTRA EN LA CÁMARA DE FRÍO","#ff8a5a",true);sfx("plaf");}
  }
}
// un cuadro (lo llama el bucle)
function updPosta(dt){
  if(!started)return;
  postaIniciar();
  const on=true;
  if(on!==POSTA.on||!on){POSTA.on=on;for(const u of POSTA.usos){const i=USE.indexOf(u);if(i>=0)USE.splice(i,1);}if(on)USE.push(...POSTA.usos);}
  const G=POSTA.g,p=POSTA.p;
  if(!on){G.enCamara.visible=G.encima.visible=false;for(const h of G.hielos)h.g.visible=false;return;}
  if(!enRed&&!paused&&escenas.current==="superficie")postaContar(postaPaso(p,players[0],dt));
  G.enCamara.visible=p.fase===0;
  for(const h of G.hielos)h.g.visible=!(p.fase===1&&p.usadas[h.h.id])&&Math.hypot(h.h.x-st.x,h.h.z-st.z)<20;
  const mia=postaMia(),o=mia?null:otros.get(p.de),s=o?o.s:st,q=o?o.pos:IP;
  G.encima.visible=p.fase===1&&(mia?!players[0].fp:!!o);
  if(p.fase!==1)return;
  const k=p.frio/POS_.frio,n=Math.ceil(k*5),col=k>0.5?0x30c8e0:k>0.25?0xe0a020:0xe03828;
  G.luces.forEach((l,i)=>l.material.emissive.setHex(i<n?col:0));
  G.encima.position.set(q.x+Math.sin(s.face)*0.27,q.y+(s.sliding?0.6:1.08),q.z+Math.cos(s.face)*0.27);
  G.encima.rotation.y=s.face;
  if(mia&&!paused&&(POSTA.pip-=dt)<=0){POSTA.pip=0.22+1.6*k*k;tone(k>0.25?1180:760,k>0.25?1180:620,0.07,"sine",0.035);}
}
