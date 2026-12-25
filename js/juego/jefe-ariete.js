/* Metrorunners · js/juego/jefe-ariete.js — reglas del ARIETE, jefe de la torre médica: cuándo llega, cómo piensa, dónde le duele y sus ataques.
   Corre igual jugando solo y en el servidor (allá dentro de redEnMundo). Lo llama avanzadas.js al volver la corriente; los números están en CONFIG.jefeAriete.
   Blindado de frente; débil en la cara, detrás de las hojas de hueso ("visor"), y en los dos sacos de la espalda ("tanque"). Si su embestida topa con un muro queda aturdido.
   Todos los ataques se marcan en el suelo antes de pegar y son funciones de ZA: en red el servidor los anota y cada navegador los repite.
   Las fases, las cadenas y los dos ataques comunes (racimo y suelo) están en jefe-fases.js.
   Agarre, salto, combo y barrido están en jefe-ariete-ataques.js; cornada, grietas, rieles, puertas y las variantes, en jefe-ariete-suelo.js; el cuerpo y el sonido en jefe-ariete-vista.js; las poses en jefe-ariete-anim.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
let ZA_ROCA=null;
const ARI=CONFIG.jefeAriete;
const ARI_ACC=["anda","entra","apunta","planta","carga","martinete","piston","arranca","muro","aturdido","tambalea","furia","recupera",
  "agarre","sostiene","suelta","salto","vuela","combo","barrido","cornea","remata","rieles","puertas","hunde","azota"]; // por la red viaja el número
const arieteVivo=()=>enemies.find(e=>e.ari&&e.hp>0)||null;
const ariGiro=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const ariCerca=(x,z,r)=>players.filter(j=>j.st.hp>0&&!j.st.pm&&Math.hypot(j.st.x-x,j.st.z-z)<r);

/* ---- aparecer e irse ---- */
// cuerpo sin mallas: el servidor no dibuja. En el navegador lo viste arieteViste (jefe-ariete-vista.js)
function arieteModelo(){
  const g=new THREE.Group();g.rotation.order="YXZ";
  const zm={g,v:"ariete",ari:true,atk:0,J:{},legs:[],arms:[]};
  if(!SIN_DIBUJO)arieteViste(zm);
  return zm;
}
function arietePrepara(e){ // la llama spawnZombieAt, también en el navegador que lo recibe por la red
  Object.assign(e,{r:ARI.radio,h:ARI.alto,kbRes:1e-6,xpMul:ARI.xpMul});
  e.ari={acc:"entra",antes:"",t:0,n:1,fase:1,tq:[1,1],tqMax:1,pausa:1,ult:"",dir:0,rec:0,len:0,choca:false,cadena:0,olvido:0,lado:0,terco:0,gas:0,v:0,pega:0,saltoT:0,preso:null,guia:null,sueloT:6,vr:0,vars:{},corta:false,dados:new Map(),son:"hit"};
}
function arieteLlega(){
  const p=ARI.aparece,n=Math.max(1,ariCerca(p.x,p.z,ARI.zona).length);
  for(const c of CAMPS)if(Math.hypot(c.x-p.x,c.z-p.z)<ARI.despeja){ // nadie más pelea en su explanada mientras él esté
    for(const o of enemies.slice())if(o.camp===c)removeEnemy(o);
    c.active=false;c.slots=[];c.calla=true;
  }
  const e=arieteNace(p,n);e.g.rotation.y=0;
  arietePoner(e,"entra");
  return e;
}
// p: dónde, y alrededor de dónde pelea · n: contra cuántos. También en su cacería (caceria-jefes.js)
function arieteNace(p,n){
  const lvl=Math.max(ARI.nivelMin,...players.map(j=>j.prog.lvl)),e=spawnZombieAt("ariete",p.x,p.z,{lvl,forzar:true,bossName:ARI.nombre});
  e.hp=e.max=Math.round(ARI.vida*(1+ARI.vidaPorJugador*(n-1))*(1+CJ_.danoPorNivel*(lvl-1))); // sube igual que el daño del jugador: la pelea dura lo mismo a cualquier nivel
  e.ari.tqMax=e.max*ARI.tanqueVida;e.ari.tq=[e.ari.tqMax,e.ari.tqMax];
  e.home={x:p.x,z:p.z};e.prov=1e9;
  return e;
}
const arieteCalla=c=>c.calla&&(arieteVivo()?true:c.calla=false); // foco dormido mientras está el Ariete (updCamps)
function arietePoner(e,acc){const a=e.ari;a.antes=a.acc;a.acc=acc;a.t=a.v=0;a.n++;if(acc!=="sostiene")a.preso=null;if(!SIN_DIBUJO)arieteSuena(e);}

/* ---- dónde le duele ---- zona: 0 cuerpo · 1 visor · 2 y 3 tanques ---- */
// qué punto débil cruza el tiro (solo lo sabe quien dispara; el servidor revisa con arieteParte que esté del lado que corresponde)
const _ap=new THREE.Vector3(),ARI_PUNTOS=[[0,1.395,-0.19,"neck",0,0.135,-0.19],[-0.13,1.12,0.36,"chest",-0.13,0.11,0.36],[0.13,1.12,0.36,"chest",0.13,0.11,0.36]];
function arieteApunta(e,ox,oy,oz,dx,dy,dz){
  const K=e.zm.K,c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y),fr=-(dx*s+dz*c),H=Math.hypot(dx,dz)||1e-6; // fr: hacia dónde va el tiro respecto de su frente
  let mejor=0,md=1e9;
  ARI_PUNTOS.forEach(([x,y,z,h,hx,hy,hz],i)=>{
    if(i?fr<-0.25:fr>-0.2)return;
    if(K)K[h].localToWorld(_ap.set(hx,hy,hz));
    else{const q=e.sc;_ap.set(e.x+(x*c+z*s)*q,e.y+y*q,e.z+(z*c-x*s)*q);}
    const px=_ap.x-ox,pz=_ap.z-oz,t=(px*dx+pz*dz)/(H*H),lado=Math.hypot(px-dx*t,pz-dz*t),alto=Math.abs(oy+dy*t-_ap.y);
    if(t>0&&lado<(i?0.55:0.5)&&alto<(i?1.05:0.4)&&lado<md){md=lado;mejor=i+1;}
  });
  return mejor;
}
// en qué parte le llega un golpe de j: "frente", "visor", "tanque" (con i), "rota" (espalda sin tanques), "fuego" o "cuerpo"
function arieteParte(e,kb,zona,j){
  if((kb||0)<=0.02)return["fuego"];
  const a=e.ari,dx=j.st.x-e.x,dz=j.st.z-e.z,d=Math.hypot(dx,dz)||1e-6,ry=e.g.rotation.y,fr=-(dx*Math.sin(ry)+dz*Math.cos(ry))/d,muro=a.acc==="muro";
  if(zona>1&&fr<0.35)return a.tq[zona-2]>0?["tanque",zona-2]:["rota"];
  if(zona===1&&fr>0&&!muro)return["visor"];
  if(fr>Math.cos(muro?ARI.muro.cubre:ARI.frente))return["frente"];
  if(fr<-0.5){ // por la espalda y de cerca (tubo, hacha): alcanza el tanque de ese lado
    if(a.tq[0]<=0&&a.tq[1]<=0)return["rota"];
    if(d<e.r+3){const der=dx*Math.cos(ry)-dz*Math.sin(ry)>0?1:0;return["tanque",a.tq[der]>0?der:1-der];}
  }
  return["cuerpo"];
}
const ARI_SON={frente:"clang",visor:"tanque",tanque:"tanque",rota:"hit",fuego:"plaf",cuerpo:"hit"};
// daño que de verdad entra. Rompe tanques
function arieteGolpe(e,dmg,kb,zona,j){
  const a=e.ari,[parte,i]=arieteParte(e,kb,zona,j);if(a.huye)return 0;a.parte=parte;a.son=ARI_SON[parte];
  if(parte==="tanque"){
    a.tq[i]-=dmg;
    if(a.tq[i]<=0){a.tq[i]=0;arietePoner(e,"tambalea");if(a.tq[1-i]<=0)cazRompe(e);}
  }
  if(a.preso&&a.preso!==j&&(parte==="tanque"||parte==="rota"))arietePoner(e,"suelta"); // un compañero le pega atrás: suelta al que tiene agarrado
  return cazTope(e,dmg*(parte==="frente"&&a.acc==="muro"?0:ARI.dano[parte]));
}

/* ---- embestida: a fondo y, si no topa con nada, los últimos "frena" metros derrapando ---- */
const ariFreno=o=>o.frena?o.frena/(0.6*o.v):0;
const ariDura=o=>(o.len-(o.frena||0))/o.v+ariFreno(o);
function ariAvance(o,t){ // metros recorridos a los t segundos
  const t1=(o.len-(o.frena||0))/o.v,T=ariFreno(o);if(t<=t1)return Math.max(0,t*o.v);
  const u=Math.min(t-t1,T);return Math.min(o.len,t1*o.v+(T?o.v*u-0.4*o.v*u*u/T:0));
}

/* ---- ataques (ZA) ---- */
{
  const {add,mesh,marker,kill,hit,pd,sacudir,G,Y}=ZA._;
  // rectángulo en el suelo desde (x,z) hacia el ángulo a, que se va llenando: cuando se llena, pega
  const banda=(o,col)=>{
    const c=Math.cos(o.a),s=Math.sin(o.a),M=[mesh(G.box,col,0.16),mesh(G.box,col,0.3,true),mesh(G.box,col,0.6,true),mesh(G.box,col,0.6,true)];
    M[0].scale.set(o.len,0.02,o.w*2);M[2].scale.set(o.len,0.03,0.1);M[3].scale.set(o.len,0.03,0.1);
    const pon=(m,d,l)=>m.position.set(o.x+c*d-s*l,Y,o.z+s*d+c*l);
    for(const m of M)m.rotation.y=-o.a;
    pon(M[0],o.len/2,0);pon(M[2],o.len/2,o.w);pon(M[3],o.len/2,-o.w);
    return{M,llena(k){const l=Math.max(0.05,o.len*k);M[1].scale.set(l,0.025,o.w*2);pon(M[1],l/2,0);M[1].material.opacity=0.12+0.3*k;},apaga(k){for(const m of M)m.material.opacity*=k;}};
  };
  const cortado=e=>!enemies.includes(e)||e.ari.acc==="tambalea"; // le rompieron un tanque a medio golpe
  Object.assign(ZA._,{banda,cortado}); // para jefe-ariete-ataques.js
  const enBanda=(st,o)=>{const dx=st.x-o.x,dz=st.z-o.z,c=Math.cos(o.a),s=Math.sin(o.a),d=dx*c+dz*s;return d>-0.5&&d<o.len+0.3&&Math.abs(dz*c-dx*s)<o.w+0.2;};
  // embestida: solo la marca. El cuerpo lo mueve arietePiensa; en red, el navegador lo adelanta él mismo (arieteGuia), para que se vea donde de verdad pega
  ZA.franja=(e,o)=>{
    const B=banda(o,0xff5a2a),dura=ariDura(o),ry=-o.a-Math.PI/2;let ya=false;
    return add({step(dt){
      if(this.t<o.wind)B.llena(this.t/o.wind);
      else{B.apaga(Math.max(0,1-6*dt));if(enRed&&!ya){ya=true;e.ari.guia=this;}}
      return this.t<o.wind+dura+(enRed?0.6:0);
    },guia(){const t=this.t-o.wind,d=ariAvance(o,t);return{x:o.x+Math.cos(o.a)*d,z:o.z+Math.sin(o.a)*d,ry,fin:t>=dura};},
    end(){for(const m of B.M)kill(m);}});
  };
  // pistonazo: el tope sale disparado por la línea
  ZA.piston=(e,o)=>{
    const B=banda(o,0xff8a2a);let ya=false;
    return add({step(dt){
      if(!ya&&cortado(e))return false;
      if(this.t<o.wind){B.llena(this.t/o.wind);return true;}
      if(!ya){ya=true;B.llena(1);const c=Math.cos(o.a),s=Math.sin(o.a);
        for(let d=2;d<o.len;d+=1.2)puff(o.x+c*d,0.5,o.z+s*d,3,0x8d867a,2.6,1.6);
        for(const j of players)if(j.st.y<3.4&&enBanda(j.st,o)&&hit(o.dmg,j,o.x,o.z)){j.st.vx+=c*12;j.st.vz+=s*12;}}
      B.apaga(Math.max(0,1-9*dt));
      return this.t<o.wind+0.4;
    },end(){for(const m of B.M)kill(m);}});
  };
  // martinete: círculo donde va a caer el tope (la onda la lanza arietePiensa al caer)
  ZA.mazo=(e,o)=>{
    const M=marker(o.x,o.z,o.r,0xff5a2a);
    return add({step(){
      if(cortado(e))return false;
      const k=Math.min(1,this.t/o.wind);M[0].material.opacity=0.1+0.35*k;M[1].material.opacity=0.4+0.6*k;M[1].scale.setScalar(o.r*(1.35-0.35*k));
      if(k<1)return true;
      puff(o.x,0.3,o.z,34,0x8d867a,7,4);
      for(const j of players)if(pd(j,o.x,o.z)<o.r&&j.st.y<1.6)hit(o.dmg,j,o.x,o.z);
      return false;
    },end(){for(const m of M)kill(m);}});
  };
  // bloque de hormigón en arco hasta (tx,ty,tz): llega también a techos y azoteas
  ZA.trozo=(e,tx,ty,tz,o)=>{
    const M=marker(tx,tz,o.r,0xff7a3a),b=mesh(G.box,0x6a655d,1);let cayo=false;
    if(!SIN_DIBUJO){b.material.dispose();b.material=new THREE.MeshLambertMaterial({color:0x7a746a});b.geometry=ZA_ROCA||(ZA_ROCA=rocaGeo(1,1,1));b.castShadow=true;}
    for(const m of M)m.position.y=ty+Y;b.scale.set(1.5,1.1,1.25);
    return add({step(){
      const k=Math.min(1,this.t/o.t);
      b.position.set(o.x+(tx-o.x)*k,o.y+(ty+0.4-o.y)*k+o.arco*4*k*(1-k),o.z+(tz-o.z)*k);b.rotation.set(this.t*5,this.t*3,this.t);
      M[0].material.opacity=0.1+0.3*k;M[1].material.opacity=0.4+0.6*k;M[1].scale.setScalar(o.r*(1.4-0.4*k));
      if(k<1)return true;
      if(!cayo){cayo=true;puff(tx,ty+0.5,tz,26,0x8d867a,6,3.5);if(!SIN_DIBUJO)arieteOye("martillazo",tx,tz,0.6);
        for(const j of players)if(pd(j,tx,tz)<o.r&&Math.abs(j.st.y-ty)<2)hit(o.dmg,j,tx,tz,ty);}
      return false;
    },end(){for(const m of [...M,b])kill(m);}});
  };
  ZA.tiembla=sacudir;
}

/* ---- moverse ---- */
// muro o columna que lo frena parado en (x,z); lo que le llega a la rodilla lo pisa
function ariTopa(e,x,z){
  for(const b of qMob(x-e.r,x+e.r,z-e.r,z+e.r)){
    if(b.tag==="f"||b.y1<=(e.pisa??ARI.pisa)||b.y0>=e.h)continue;
    const dx=x-clamp(x,b.x0,b.x1),dz=z-clamp(z,b.z0,b.z1);
    if(dx*dx+dz*dz<e.r*e.r)return b;
  }
  return null;
}
function ariPaso(e,dx,dz){
  const x=clamp(e.x+dx,WX0+6,WX1-6),z=clamp(e.z+dz,WZ0+6,WZ1-6),x0=e.x,z0=e.z;
  if(!ariTopa(e,x,e.z))e.x=x;
  if(!ariTopa(e,e.x,z))e.z=z;
  return Math.hypot(e.x-x0,e.z-z0);
}
// cuánto avanza derecho antes de topar
function ariBarre(e,a,largo){
  const c=Math.cos(a),s=Math.sin(a);
  for(let d=0.4;d<largo;d+=0.4)if(ariTopa(e,e.x+c*d,e.z+s*d))return[Math.max(0.4,d-0.4),true];
  return[largo,false];
}
// gira hacia el ángulo (atan2(dz,dx)) a lo más "vel" radianes por segundo; devuelve lo que falta
function ariEncara(e,ang,vel,dt){
  const ry=-ang-Math.PI/2,f=ariGiro(e.g.rotation.y,ry);
  e.g.rotation.y+=clamp(f,-vel*dt,vel*dt);return Math.abs(f);
}
// camina hacia (x,z): busca camino alrededor de los edificios (pesadillas-ruta.js) y esquiva lo que tenga al frente
function ariCamina(e,x,z,vel,dt){
  if(Math.hypot(x-e.x,z-e.z)>0.6)[x,z]=pesRumbo(e,x,z,dt);
  const dp=Math.hypot(x-e.x,z-e.z),l1=Math.min(1.2,dp),l2=Math.min(2.6,dp); // no mira más allá del quiebre que sigue: la ruta pasa pegada a las esquinas
  const a=e.ari||e.sud||e.ten||e.aho||e.pes,ang=Math.atan2(z-e.z,x-e.x);let va=ang;
  const libre=q=>!ariTopa(e,e.x+Math.cos(q)*l1,e.z+Math.sin(q)*l1)&&!ariTopa(e,e.x+Math.cos(q)*l2,e.z+Math.sin(q)*l2);
  if(!libre(ang)){
    if(!a.lado)a.lado=simRnd()<0.5?1:-1;
    busca:for(const g of [0.6,1.2,1.8,2.4])for(const l of [a.lado,-a.lado])if(libre(ang+g*l)){va=ang+g*l;a.lado=l;break busca;}
  }else a.lado=0;
  const f=ariEncara(e,va,e.giro??ARI.giro,dt),k=Math.max(0,Math.cos(Math.min(f,Math.PI/2)));
  vel=a.v=Math.min(vel,a.v+(e.arranque??ARI.arranque)*dt); // pesa: agarra velocidad de a poco
  return ariPaso(e,Math.cos(va)*vel*k*dt,Math.sin(va)*vel*k*dt)/dt;
}

/* ---- pensar ---- */
// s que dura lo que está haciendo cuando solo espera: aturdido, tambaleando, rugiendo, o recuperándose del ataque anterior (a.antes)
const ariTras=a=>a.acc==="aturdido"?ARI.embestida.aturde:a.acc==="tambalea"?ARI.tambalea:a.acc==="furia"?ARI.ruge:a.acc==="suelta"?ARI.agarre.suelta:a.antes==="combo"?ARI.combo.abierto:(ARI.tras[a.antes]||ARI.recupera)/ariRitmo(a)*jefDescanso(a);
// hacia dónde pegar: no donde está, sino donde va a estar en s segundos si sigue igual (correr en círculo no basta: hay que cambiar de dirección)
const ariAdelanta=(e,st,s)=>Math.atan2(st.z+st.vz*s-e.z,st.x+st.vx*s-e.x);
const ariRitmo=a=>a.fase>2?ARI.furia:a.fase>1?ARI.media:1;
const ariVel=a=>ariRitmo(a)*(a.tq[0]<=0&&a.tq[1]<=0?ARI.sinTanques:1);
const ariDano=(e,n)=>Math.round(n*(1+CJ_.vidaPorNivel/CJ_.vidaBase*(e.lvl-1)));
const ariCielo=s=>rayHit(qBoxes(s.x-0.3,s.x+0.3,s.z-0.3,s.z+0.3),s.x,s.y+1.7,s.z,0,1,0,0,70)>=69; // sin techo encima
// radio de la nube de gas (0: no hay)
function arieteNube(e){const a=e.ari,n=(a.tq[0]>0)+(a.tq[1]>0);return a.fase<2||!n?0:a.fase>2&&n===2?ARI.nube.crece:ARI.nube.radio;}
// cuántas veces más filtro se gasta en ese punto (aire.js)
function arieteAire(x,y,z){for(const e of enemies)if(e.ari&&e.hp>0&&Math.abs(y-(e.air||0))<e.h&&Math.hypot(e.x-x,e.z-z)<arieteNube(e))return ARI.nube.aire;return 1;}

function ariElige(e,j,d,dt){
  const a=e.ari,st=j.st,alto=st.y>ARI.alcanzaAlto,ve=!tapado(e.x,3,e.z,st.x,st.y+1,st.z),L=[],mete=(k,n)=>{if(n>0&&(k!==a.ult||k==="embestida"&&a.fase>2))L.push([k,n]);};
  const lejos=players.filter(q=>q.st.hp>0&&Math.hypot(q.st.x-e.x,q.st.z-e.z)<ARI.escombro.alcance&&(ariCielo(q.st)||!tapado(e.x,4.5,e.z,q.st.x,q.st.y+1,q.st.z))).sort((p,q)=>(q.st.y*3+Math.hypot(q.st.x-e.x,q.st.z-e.z))-(p.st.y*3+Math.hypot(p.st.x-e.x,p.st.z-e.z)))[0];
  if(!alto&&ve){
    mete("embestida",d>6?3:d>4?1:0);mete("martinete",d<11?3:0);mete("piston",d<ARI.piston.largo?3:0);
    mete("muro",a.fase>1&&d<13?2.5:0);mete("rieles",d>3.5&&d<ARI.rieles.largo?2:0);mete("puertas",d>4&&d<20?a.fase>1?2.5:1.5:0);
    const pegados=ariCerca(e.x,e.z,ARI.barrido.radio).length;mete("barrido",pegados?1.5+pegados:0);mete("tercer",a.fase>1&&a.sueloT<=0&&d<JEF.suelo.radio+1?3:0);mete("temblor",a.fase>1&&d<JEF.racimo.alcance?1+0.5*jefCerca(e,JEF.racimo.alcance).length:0);mete("combo",d<ARI.combo.cerca?1:0);
  }
  if(a.fase>1&&a.saltoT<=0&&(alto||d>8)){const s=ariDonde(e,j);if(s){a.sitio=s;mete("salto",s.y>2?8:1.5);}}
  if(lejos&&(lejos!==j||alto||d>7))mete("arranca",alto||!ve?5:2);
  if(!L.length)return ve&&!alto||(a.terco+=dt)<ARI.terco?null:["martinete",j,true]; // nadie a tiro: golpea el suelo y la onda entra igual
  a.terco=0;
  let n=simRnd()*L.reduce((s,q)=>s+q[1],0);for(const [k,w] of L)if((n-=w)<=0)return[k,k==="arranca"?lejos:j];
  return[L[0][0],j];
}
const ariSigueCon=(e,q,d)=>{const r=ariElige(e,q,d,0);return r&&r[0];}; // para encadenar (jefe-fases.js)
function ariEmpieza(e,k,j,seco){
  const a=e.ari,st=j.st,R=ariRitmo(a),ang=ariAdelanta(e,st,k==="piston"?ARI.adelanta*ARI.piston.aviso:0);
  a.ult=k;e.obj=j;a.dir=ang;
  if(k==="embestida"){ariVaria(e,k,3);a.corta=false;a.cadena=a.fase>2?ARI.embestida.cadena:a.fase;arietePoner(e,"apunta");}
  else if(k==="martinete"){
    const M=ARI.martinete;a.gx=e.x+Math.cos(ang)*2.7;a.gz=e.z+Math.sin(ang)*2.7;
    if(seco)a.vr=a.vars[k]=0;else ariVaria(e,k,3);const wind=ariCarga(a)/R,C=ARI.grietas;arietePoner(e,"martinete");ZA.mazo(e,{x:a.gx,z:a.gz,r:M.radio,wind,dmg:ariDano(e,M.dano)});
    if(a.vr===1)ZA.grietas(e,{x:a.gx,z:a.gz,a:ang,n:C.n,desde:C.desde,paso:C.paso,cada:C.cada,r:C.radio,wind:wind+C.cada,dmg:ariDano(e,C.dano)});
  }else if(k==="piston"){
    const C=ARI.piston;arietePoner(e,"piston");ZA.piston(e,{x:e.x,z:e.z,a:ang,len:C.largo,w:C.ancho,wind:C.aviso/R,dmg:ariDano(e,C.dano)});
  }else if(ARI_HACE[k])ARI_HACE[k](e,j,ang,R);
  else arietePoner(e,k);
}
function ariLanza(e){
  const a=e.ari,C=ARI.escombro,st=objetivoSt(e),n=a.fase>2?3:1,ang=Math.atan2(st.z-e.z,st.x-e.x),alto=st.y>2,o={x:e.x,y:e.y+5,z:e.z,r:C.radio,t:C.vuelo+(alto?0.4:0),arco:alto?6:5,dmg:ariDano(e,C.dano)};
  for(let i=0;i<n;i++){ // el primero va adonde estará; en la fase 3, otros dos a los costados
    const l=i?(i===1?1:-1)*C.abre:0,v=i?0:C.adelanta;
    ZA.trozo(e,st.x+st.vx*v-Math.sin(ang)*l,alto?Math.max(0,st.y):groundYAt(st.x,st.z),st.z+st.vz*v+Math.cos(ang)*l,{...o,t:o.t+i*0.18});
  }
}
// la horda que llama al pasar a la fase 2: por los accesos oeste y este
function ariLlama(e){
  const C=AVZ_.torre,L=C.accesos.filter(q=>q.id!=="sur"),n=ARI.ola.base+ARI.ola.porJugador*ariCerca(e.x,e.z,ARI.zona).length;
  for(let i=0;i<n;i++)for(let k=0;k<6;k++){
    const s=L[i%L.length].sale,o=spawnZombieAt(C.olaTipos[Math.floor(simRnd()*C.olaTipos.length)],s.x+simRR(-5,5),s.z+simRR(-5,5),{lvl:Math.max(C.olaNivel,e.lvl-1),owner:e});
    if(!o)continue;
    o.home={x:e.x,z:e.z};o.leash=90;o.prov=o.alert=40;o.lastX=e.x;o.lastZ=e.z;break;
  }
}
// golpe de cuerpo: a quien esté delante, hasta "largo" m de su centro y "ancho" m a cada lado
function ariArrolla(e,atras,largo,ancho,dmg,fuerza,cada){
  const a=e.ari,c=-Math.sin(e.g.rotation.y),s=-Math.cos(e.g.rotation.y);
  for(const j of players){
    const st=j.st,dx=st.x-e.x,dz=st.z-e.z,d=dx*c+dz*s,l=dz*c-dx*s;
    if(st.hp<=0||st.y>3.6||d<-atras||d>largo||Math.abs(l)>ancho)continue;
    if(a.dados.get(j)>0||!ZA._.hit(dmg,j,e.x,e.z))continue;
    a.dados.set(j,cada);const empuje=fuerza*trajeFrena(j);st.vx=c*empuje-s*Math.sign(l||1)*empuje*0.5;st.vz=s*empuje+c*Math.sign(l||1)*empuje*0.5;if(st.hp>0)st.vy=Math.max(st.vy,4);
  }
}
function arietePiensa(e,dt){
  const a=e.ari,R=ariRitmo(a),cerca=players.filter(j=>j.st.hp>0&&!j.st.pm&&Math.min(Math.hypot(j.st.x-e.home.x,j.st.z-e.home.z),Math.hypot(j.st.x-e.x,j.st.z-e.z)*2)<ARI.zona),vivos=cerca.filter(j=>!j.st.inmovil); // a los caídos no los persigue
  a.t+=dt;e.flash-=dt;e.prov=10;e.stun=0;e.kx=e.kz=0;let mv=0;
  for(const [j,t] of a.dados)a.dados.set(j,t-dt);
  if(cerca.length)a.olvido=0;
  else if((a.olvido+=dt)>=ARI.olvido){removeEnemy(e);return;} // se aburre y se va: quien lo llamó (avanzadas.js) nota que ya no está
  if(a.huye&&a.acc!=="vuela"&&!(e.air>1)){ // en su cacería, escapa (caceria.js)
    mv=cazCorre(e,dt);if(!enemies.includes(e))return;
    if(a.acc==="hunde"){const k=a.t/CAZ_.jefes.ariete.corre.hunde;e.y=groundYAt(e.x,e.z)-(ARI.alto+0.6)*k*k;}else cuerpoJefe(e,dt);
    e.g.position.set(e.x,e.y,e.z);zAnimate(e,dt,mv);if(!SIN_DIBUJO)dibujarEnemigo(e);return;
  }
  // objetivo: el más cercano, sin saltar de uno a otro por poco
  let j=null,bd=1e9;for(const q of vivos){const d=Math.hypot(q.st.x-e.x,q.st.z-e.z)*(q===e.obj?0.75:1)+(q.st.y>ARI.alcanzaAlto?25:0);if(d<bd){bd=d;j=q;}}
  const libre=a.acc==="anda"||a.acc==="recupera";
  if(libre&&a.fase<3&&e.hp/e.max<=ARI.fases[a.fase-1]){
    a.fase++;arietePoner(e,"furia");ZA.onda(e.x,e.z,{max:ARI.onda.max,v:ARI.onda.v,dmg:ariDano(e,ARI.onda.dano),col:0xff6a3a,h:0.8,y:e.air||undefined});
    if(a.fase===2){if(!a.caza)ariLlama(e);}else jefSuelo(e,ariDano(e,JEF.suelo.dano),0x9ad8ff,"chispa");
  }
  const st=j&&j.st,d=j?Math.hypot(st.x-e.x,st.z-e.z):0,ang=j?Math.atan2(st.z-e.z,st.x-e.x):0,E=ARI.embestida;
  a.saltoT-=dt;a.sueloT-=dt;ariPegados(e,vivos,libre,dt);
  if(a.acc==="anda"&&e.air>1)ariBaja(e,j); // en una azotea no se queda: termina y se tira abajo
  else if(a.acc==="anda"){
    a.pausa-=dt*jefRitmo(e,a.fase);
    if(a.encima){const q=a.encima;a.encima=null;ariEmpieza(e,"combo",q);}
    else if(j){
      e.obj=j;
      const at=a.pausa<=0&&ariElige(e,j,d,dt);
      if(at)ariEmpieza(e,...at);
      else if(d>3.2)mv=ariCamina(e,st.x,st.z,ARI.vel*ariVel(a),dt);
      else{a.v=0;ariEncara(e,ang,ARI.giro,dt);}
    }
  }else if(a.acc==="entra"){if(a.t>=ARI.entra)arietePoner(e,"anda");}
  else if(a.acc==="apunta"){
    if(j){ariEncara(e,ariAdelanta(e,st,ARI.adelanta*(E.aviso/R+d/E.vel)),ARI.giro*2.4,dt);a.dir=-e.g.rotation.y-Math.PI/2;}
    if(a.t>=E.apunta*(a.corta?ARI.amago.apunta:1)/R){
      [a.len,a.choca]=ariBarre(e,a.dir,E.largo);a.rec=0;
      const tope=a.vr===2?ARI.amago.largo:a.vr===1&&j?Math.max(3,d-ARI.cornada.llega+ARI.cornada.pasa):1e9;if(tope<a.len){a.len=tope;a.choca=false;} // amago o cornada: se planta antes
      a.o={x:e.x,z:e.z,a:a.dir,len:a.len,w:E.ancho,wind:E.aviso/R,v:E.vel*ariVel(a),frena:a.choca?0:Math.min(E.frena,a.len*0.35)};ZA.franja(e,a.o);
      arietePoner(e,"planta");
    }
  }else if(a.acc==="planta"){if(a.t>=E.aviso/R){a.dados.clear();arietePoner(e,"carga");}}
  else if(a.acc==="carga"){
    const va=ariAvance(a.o,a.t),paso=va-a.rec;a.rec=va;mv=paso/dt;
    e.x+=Math.cos(a.dir)*paso;e.z+=Math.sin(a.dir)*paso;
    ariArrolla(e,paso+0.6,e.r+0.9,E.ancho+0.2,ariDano(e,E.dano),E.empuje,9);
    if(a.rec>=a.len-0.01){
      if(a.vr===2&&!a.choca&&j&&st.y<ARI.alcanzaAlto){a.vr=a.vars.embestida=simRnd()<0.5?0:1;a.corta=true;arietePoner(e,"apunta");} // era amago: ahora va en serio
      else if(a.vr===1&&!a.choca){a.cadena=0;ariCornea(e);}
      else if(a.cadena--,a.choca){puff(e.x+Math.cos(a.dir)*1.8,2.5,e.z+Math.sin(a.dir)*1.8,40,0x8d867a,6,3);arietePoner(e,"aturdido");}
      else {const sigue=a.cadena>0&&j&&st.y<ARI.alcanzaAlto;if(sigue){ariVaria(e,"embestida",2);a.corta=false;}arietePoner(e,sigue?"apunta":"recupera");}
    }
  }else if(a.acc==="martinete"){
    ariEncara(e,a.dir,5,dt);
    if(a.t>=ariCarga(a)/R){
      const O=ARI.onda,o={max:O.max,v:O.v,dmg:ariDano(e,O.dano),col:0xff7a3a,h:0.7},x=a.gx,z=a.gz;
      if(a.vr!==1)ZA.onda(x,z,o); // cargado: en vez de onda, la fila de grietas
      if(a.vr===0&&a.fase>1)ZA.later(O.segunda,()=>{if(enemies.includes(e))ZA.onda(x,z,o);});
      if(a.vr===2)ariRemata(e);else arietePoner(e,"recupera");
    }
  }else if(a.acc==="piston"){ariEncara(e,a.dir,6,dt);if(a.t>=ARI.piston.aviso/R+dt)arietePoner(e,"recupera");}
  else if(a.acc==="arranca"){
    const s=objetivoSt(e);ariEncara(e,Math.atan2(s.z-e.z,s.x-e.x),3,dt);
    if(a.t>=ARI.escombro.aviso/R){ariLanza(e);arietePoner(e,"recupera");}
  }else if(a.acc==="muro"){
    const M=ARI.muro;if(j&&d>1)ariEncara(e,ang,M.giro,dt);
    mv=ariPaso(e,-Math.sin(e.g.rotation.y)*M.vel*ariVel(a)*dt,-Math.cos(e.g.rotation.y)*M.vel*ariVel(a)*dt)/dt;
    ariArrolla(e,0,e.r+1.5,2.4,ariDano(e,M.dano),M.empuje,0.8);
    if(a.t>=M.dura&&!ariAgarra(e,vivos,R))arietePoner(e,"recupera");
  }else if(ARI_SIGUE[a.acc])mv=ARI_SIGUE[a.acc](e,dt,j,R)||0;
  else if(a.acc==="recupera"&&!(e.air>1)&&jefCadena(e,a,a.fase,j,ariSigueCon,ariEmpieza)){/* encadenó otro */}
  else if(a.t>=ariTras(a)){
    if(a.acc==="recupera")a.seg=0;
    a.pausa=simRR(...ARI.pausa);arietePoner(e,"anda");
  }
  // en red no hay filtro de aire todavía: ahí la nube quita vida, pero nunca la última
  const nube=redMundo?arieteNube(e):0;
  if(nube&&(a.gas+=dt)>=1){a.gas=0;for(const q of ariCerca(e.x,e.z,nube))if(Math.abs(q.st.y-(e.air||0))<e.h)q.st.hp=Math.max(1,q.st.hp-ARI.nube.danoRed);}
  if(!enemies.includes(e))return;
  cuerpoJefe(e,dt,a.acc==="vuela");e.g.position.set(e.x,e.y+(e.air||0),e.z);
  zAnimate(e,dt,mv);if(!SIN_DIBUJO)dibujarEnemigo(e);
}

/* ---- red: [id, n, acción, fase, tanque izquierdo, tanque derecho, variante] viaja solo cuando cambia (redVer) ---- */
function arieteVer(L,j){
  const V=j.ariV||(j.ariV=new Map()),o=[],ya=new Set();
  for(const e of L){
    if(!e.ari)continue;
    const a=e.ari,q=[e.id,a.n,ARI_ACC.indexOf(a.acc),a.fase,+(a.tq[0]>0),+(a.tq[1]>0),a.vr],k=q.join();
    ya.add(e.id);if(V.get(e.id)!==k){V.set(e.id,k);o.push(q);}
  }
  for(const id of V.keys())if(!ya.has(id))V.delete(id);
  return o.length?o:undefined;
}
function arieteRecibe(L){
  for(const [id,n,acc,fase,t0,t1,vr] of L){
    const e=ZR.porId.get(id),a=e&&e.ari;if(!a)continue;
    a.fase=fase;a.tq=[t0,t1];a.vr=vr;
    if(a.n!==n){a.antes=a.acc;a.acc=ARI_ACC[acc];a.t=0;a.n=n;arieteSuena(e);}
  }
}
