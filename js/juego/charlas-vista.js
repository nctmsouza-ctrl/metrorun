/* Metrorunners · js/juego/charlas-vista.js — hablar con la gente de PM-01: con E se detiene, te mira y te cuenta algo; a veces contestas con 1 o 2 (cruceta ←, ↑ en el mando). Con E se pasa a lo siguiente y si te alejas, se corta.
   Sonia es sorda: escribe en su libreta y te la muestra. Y cuando pasas cerca de dos que están juntos, conversan entre ellos en la ventanita de siempre (radio.js).
   Qué se dice lo decide charlas.js. La ventana es la misma de los líderes (dialogos-vista.js). Solo navegador. Script clásico: va después de charlas.js. */
"use strict";
// CHA.d = {id, o: su cuerpo, L: frases, i, op: respuestas, tema, k: clave de lo suelto, t: s que lleva la frase, fin: ya contestó} · CHA.e = {e: la conversación entre ellos, i} · CHA.te: s para la próxima
const CHA_COL="#d8cfae",charlaMuda=()=>!!CHA.d;
const chaPuede=o=>!!o&&o.listo&&!VECV.v.g[o.id].muere&&o.K.player.visible&&o.a<=0&&!o.salta&&!o.tos;
const chaCerca=o=>Math.hypot(st.x-o.x,st.z-o.z);
const chaOp=()=>{const d=CHA.d;return d&&!d.fin&&d.op.length&&d.i===d.L.length-1&&d.t>0.35?d.op:null;}; // las respuestas que se pueden elegir ahora
function charlaAbre(id){
  const o=VECV.o[id],q=chaPuede(o)&&chaToca(id);if(!q||CHA.d)return;
  chaEntreCorta();const a=RADIO.va;
  CHA.d={id,o,L:q.frases,i:0,op:q.op,tema:q.tema,k:q.k,t:0,fin:false};o.cha=true;o.tm=0;
  if(a){if(!a.urge&&a.voz)RADIO.cola.unshift(a);radioAbrir(null);} // lo de Rubén que se corta, se oye después
  if(id!=="sonia")chaDice();else chaPagina("");
}
// pone en pantalla la frase que toca, y le mueve la boca
function chaDice(){
  const d=CHA.d,t=chaTexto(d.L[d.i]),N=VEC_.gente[d.id].nombre.toUpperCase();d.t=0;d.texto=t;
  charlaEl.hidden=false;charlaQuien.textContent=d.id==="sonia"?N+" · EN SU LIBRETA":N;charlaTx.textContent=t;charlaOp.textContent="";
  if(d.id!=="sonia")vozParte({texto:t,quien:N});
  if(d.k&&!d.i)chaAnota(d.k);
  if(d.op.length&&!d.fin&&d.i===d.L.length-1)d.op.forEach(([r],k)=>{const li=document.createElement("li"),b=document.createElement("kbd"),s=document.createElement("span");b.textContent=(DLGV.mando?DLG_FLECHA:DLG_TECLA)[k];s.textContent=chaTexto(r);li.append(document.createElement("i"),b,s);charlaOp.append(li);});
}
const chaDura=t=>Math.max(CHA_.piso,t.length/CHA_.letras)+0.9;
function chaSigue(){
  const d=CHA.d;if(!d||!d.texto||d.t<0.35)return;
  if(d.i<d.L.length-1){d.i++;if(d.id==="sonia"){d.texto="";d.t=0;d.o.pag=0;}else chaDice();}
  else if(d.fin||!d.op.length)charlaCorta();
}
function chaContesta(k){
  const d=CHA.d,q=chaOp()?.[k];if(!q)return;
  sfx("interact");if(d.guion){if(!chaMia().m.includes(q[2]))chaMia().m.push(q[2]);saveProg();}else chaTemaDicho(d.id,d.tema[0],q[2]);d.fin=true;d.tema=null;d.L=[...d.L.slice(0,d.i+1),q[1]];d.i++;
  if(d.id==="sonia"){d.texto="";d.t=0;d.o.pag=0;charlaEl.hidden=true;}else chaDice();
}
function charlaCorta(){
  const d=CHA.d;if(!d)return;
  if(d.tema&&(d.i===d.L.length-1))chaTemaDicho(d.id,d.tema[0]); // lo oyó entero y se fue sin contestar
  else if(d.k)saveProg();
  CHA.d=null;d.o.cha=false;charlaEl.hidden=true;charlaOp.textContent="";if(VOZ.va&&VOZ.va.texto===d.texto)vozParte(null);
  VEF.calla=Math.max(VEF.calla,8);CHA.te=Math.max(CHA.te||0,10);if(!RADIO.va)radioAbrir(RADIO.cola.shift()||null);
}
addEventListener("keydown",e=>{
  const k=DLG_TECLA.indexOf(e.key);if(k<0||!chaOp()||!dlgPuedo()||e.target?.type==="text"||e.target?.tagName==="TEXTAREA")return;
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)chaContesta(k);
},true);

/* ---- entre ellos ---- */
function chaEntreCorta(){const E=CHA.e;if(!E)return;if(E.o)E.o.con=null;CHA.e=null;CHA.te=lerp(...CHA_.entreT,Math.random());}
function updEntre(dt){
  const E=CHA.e;
  if(E){
    const L=E.e[2],o=VECV.o[L[Math.max(0,E.i-1)][0]];
    if(!chaPuede(o)&&!o?.tos||chaCerca(o)>CHA_.corta){if(RADIO.va?.entre)radioAbrir(RADIO.cola.shift()||null);chaEntreCorta();return;}
    if(RADIO.va)return void(RADIO.va.quien===E.quien||chaEntreCorta()); // entró otra cosa: se callan
    if((E.pausa-=dt)>0)return;
    if(E.i>=L.length){chaEntreCorta();return;}
    const [id,t]=L[E.i++],N=VEC_.gente[id].nombre.toUpperCase();E.quien=N;E.pausa=0.35;radio("",t,CHA_COL,N);if(RADIO.va)RADIO.va.entre=true;
    for(const [q] of L){const c=VECV.o[q];if(c&&q!==id){c.con=id;c.tm=1e3;c.mira=c.ojos;}} // los demás miran al que habla
    const h=VECV.o[id],a=L.find(q=>q[0]!==id);if(h&&a){h.con=a[0];h.tm=1e3;h.mira=h.ojos;}
    return;
  }
  if((CHA.te=(CHA.te??8)-dt)>0||RADIO.va||paused||CHA.d||Math.abs(st.y-VEV_.piso)>1.5||introLlegando())return;CHA.te=1.2;
  const G=Object.values(VECV.o).filter(o=>chaPuede(o)&&chaCerca(o)<CHA_.oido);if(G.length<2)return;
  const e=chaEntre(G);if(!e)return;
  chaAnota(chaClaveEntre(e));CHA.oido[chaClaveEntre(e)]=chaAhora();CHA.e={e,i:0,pausa:0};VEF.calla=Math.max(VEF.calla,20);
}

/* ---- la libreta de Sonia ---- o.lib: cuánto la tiene en las manos (0 a 1) · o.pag: s que lleva escribiendo · o.gir: cuánto la dio vuelta hacia ti */
const LIB={};
function chaLibreta(){
  if(LIB.g)return LIB.g;const g=LIB.g=new THREE.Group(),[w,h,f]=CHA_.libreta.mide,cv=LIB.cv=document.createElement("canvas");cv.width=300;cv.height=430;LIB.tx=new THREE.CanvasTexture(cv);LIB.tx.colorSpace=THREE.SRGBColorSpace;LIB.tx.anisotropy=8;
  const tapa=_vobM(0x39424a,{roughness:0.8}),papel=_vobM(0xd9d2be,{roughness:0.95}),alambre=_vobM(0x9aa0a2,{metalness:0.7,roughness:0.4});
  _vobPon(g,new THREE.BoxGeometry(w,h,0.0025),tapa,0,0,-f/2);_vobPon(g,new THREE.BoxGeometry(w*0.97,h*0.975,f*0.75),papel,0,-0.001,-0.0005);
  const p=_vobPon(g,new THREE.PlaneGeometry(w*0.97,h*0.975),new THREE.MeshStandardMaterial({map:LIB.tx,roughness:0.95}),0,-0.001,f*0.375+0.0004);p.castShadow=false;
  for(let i=0;i<13;i++)_vobPon(g,new THREE.TorusGeometry(0.0052,0.0007,6,14),alambre,(i/12-0.5)*w*0.9,h/2-0.002,0,0,Math.PI/2,0);
  const l=LIB.l=new THREE.Group();_vobPon(l,new THREE.CylinderGeometry(0.0036,0.0036,0.13,6),_vobM(0xb0702c,{roughness:0.6}),0,0.078,0);_vobPon(l,new THREE.CylinderGeometry(0.0036,0.0006,0.013,6),_vobM(0xd2b48a),0,0.0065,0);
  g.name="libreta";escenas.metroScene.add(g,l);g.visible=l.visible=false;return g;
}
// lo que va escrito, con su letra
function chaPagina(t){
  chaLibreta();const c=LIB.cv.getContext("2d"),W=300,H=430;c.fillStyle="#ded7c3";c.fillRect(0,0,W,H);c.strokeStyle="rgba(70,95,130,.28)";c.lineWidth=1.5;for(let y=52;y<H-10;y+=31){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
  c.strokeStyle="rgba(160,60,50,.35)";c.beginPath();c.moveTo(34,0);c.lineTo(34,H);c.stroke();
  let px=25,R;do{c.font="600 "+px+"px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive";R=tabRenglones(c,t,W-58);px-=2;}while(R.length>12&&px>13);
  c.fillStyle="#1f2a3c";R.forEach((r,i)=>c.fillText(r,42+(i%3)*2,45+i*31,W-50));LIB.tx.needsUpdate=true;
}
const _lv=Array.from({length:8},()=>new THREE.Vector3()),_lq=[new THREE.Quaternion(),new THREE.Quaternion()],_lm=new THREE.Matrix4();
// después de su postura (vecDibuja): la saca, escribe apoyada en la mano izquierda, y te la da vuelta para que leas
function chaSonia(o,dt){
  const C=CHA_.libreta,d=CHA.d&&CHA.d.id===o.id?CHA.d:null,libre=o.m<=0;
  o.lib=clamp((o.lib||0)+(d&&libre?dt/C.saca:!d&&!(o.gir>0)?-dt/C.saca:0),0,1);
  const lee=d&&d.texto;o.gir=clamp((o.gir||0)+(lee?dt:-dt)/0.55,0,1);
  if(d&&!lee&&o.lib>=1&&o.gir<=0){o.pag=(o.pag||0)+dt;if(!o.escrita){o.escrita=true;chaPagina(chaTexto(d.L[d.i]));}if(o.pag>C.escribe){o.escrita=false;o.pag=0;chaDice();}}
  if(!d){o.pag=0;o.escrita=false;}
  const g=chaLibreta(),l=LIB.l;g.visible=o.lib>0.25;l.visible=g.visible&&o.gir<0.5;if(o.lib<=0)return;
  const K=o.K,al=o.al,w=suave(o.lib),s=suave(o.gir),a=o.face,F=_lv[0].set(-Math.sin(a),0,-Math.cos(a)),D=_lv[1].set(Math.cos(a),0,-Math.sin(a)),H=K.hips.getWorldPosition(_lv[2]);
  const en=(v,f,r,y)=>v.copy(H).addScaledVector(F,f*al).addScaledVector(D,r*al).setY(H.y+y*al),dir=(v,f,r,y)=>v.set(0,y,0).addScaledVector(F,f).addScaledVector(D,r).normalize();
  // escribiendo mira hacia ella; mostrándola, hacia ti
  const P=en(_lv[3],lerp(0.28,0.42,s),lerp(-0.03,0.03,s),lerp(0.31,0.49,s)),z=dir(_lv[4],-0.5,0,0.86),y=dir(_lv[5],0.86,0,0.5);
  _lm.makeBasis(_lv[6].crossVectors(y,z),y,z);_lq[0].setFromRotationMatrix(_lm);
  z.set(st.x-P.x,0,st.z-P.z).normalize();if(z.dot(F)<0.2)z.copy(F);z.y=0.18;z.normalize();y.set(0,1,0).addScaledVector(z,-z.y).normalize();_lm.makeBasis(_lv[6].crossVectors(y,z),y,z);_lq[1].setFromRotationMatrix(_lm);
  g.position.copy(P);g.quaternion.copy(_lq[0]).slerp(_lq[1],s);g.scale.setScalar(lerp(0.6,1,clamp((w-0.25)/0.3,0,1)));g.updateMatrixWorld(true);
  const izq=g.localToWorld(_lv[7].set(lerp(-0.03,0.0,s),lerp(-0.045,-0.05,s),-0.014));
  vpoMano(o,-1,izq,dir(_vpv[3],lerp(0.75,0.25,s),lerp(0.55,0.35,s),lerp(0.15,0.88,s)),dir(_vpv[4],lerp(0.1,0.95,s),lerp(0.2,0.1,s),lerp(0.95,-0.1,s)),"rollo",w,0.45);
  const e=o.escrita&&s<=0?1:0;o.esc=clamp((o.esc||0)+(e?dt:-dt)/0.3,0,1);const u=(o.pag||0)*2.1,X=((u%1)-0.5)*0.07,Y=0.05-Math.floor(u)*0.011,T=g.localToWorld(_lv[6].set(X,Y+0.0025*Math.sin((o.pag||0)*31),0.006));
  const m=w*suave(o.esc);if(m>0){const gd=dir(_lv[5],-0.25,0.5,0.83);l.position.copy(T);l.quaternion.setFromUnitVectors(VPO_Y,gd);vpoMano(o,1,_lv[4].copy(T).addScaledVector(gd,0.042),dir(_vpv[3],0.72,-0.5,-0.48),dir(_vpv[4],-0.35,-0.75,-0.5),"pinza",m);}
  l.visible=l.visible&&m>0.4;
}

/* ---- un cuadro (updVecinos) ---- */
function updCharlas(dt){
  const S=prog.sal;if(CHA.n===null)CHA.n=S.n;else if(CHA.n!==S.n){CHA.n=S.n;CHA.llego=chaAhora();}
  updEntre(dt);const d=CHA.d;if(!d)return;
  if(!dlgPuedo()&&!paused||!chaPuede(d.o)&&!d.o.tos||chaCerca(d.o)>CHA_.lejos||Math.abs(st.y-VEV_.piso)>1.5){charlaCorta();return;}
  if(!d.texto)return; // Sonia está escribiendo
  d.t+=dt;if(d.t>chaDura(d.texto)&&!(chaOp()&&!d.fin))chaSigue();
}
function charlasInstalar(){
  const L=escenas.get("metro-pm01").interactables;
  for(const id in CHA_.gente){
    const N=VEC_.gente[id].nombre.split(" ")[0].toUpperCase(),o=()=>VECV.o[id];
    L.push({get x(){return o()?.x??1e9;},get z(){return o()?.z??1e9;},y:VEV_.piso+0.3,r:CHA_.r,height:2.4,propia:true,mudo:true,get txt(){return CHA.d?"SEGUIR":"HABLAR CON "+N;},
      si:()=>!red.duelo&&(CHA.d?CHA.d.id===id&&!!CHA.d.texto&&!chaOp():chaPuede(o())&&!introLlegando()),fn:()=>CHA.d?chaSigue():charlaAbre(id)});
  }
}
