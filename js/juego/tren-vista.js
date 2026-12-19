/* Metrorunners · js/juego/tren-vista.js — «Deje bajar antes de subir» en pantalla: los tableros del andén, la multitud que pasa por las vías, el apagón,
   los parlantes de la avenida y Rubén por radio, que va diciendo qué hacer y canta los ataques de La Hora Punta (reglas en tren.js).
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const TREN={p:nuevoTren(),g:null,luces:null,apaga:0,ola:null,dicho:{},callo:0,acc:"",aviso:0,fase:-1};
const ruben=(frase,urge)=>radio(frase,frase,urge?"#ff5060":"#ffcf8a","RUBÉN");
// lo que canta en la pelea: [frase, cuántas veces la dice]
const TREN_CANTA={
  sale:["Ahí viene. Mírale las puertas del pecho: adentro tiene tres luces. Esas hay que romper.",1],
  trueno:["¡Viene la ola! ¡Súbanse a algo o detrás de un muro!",3],
  pasillo:["¡Se van a abrir al medio! ¡Párense en la luz, frente a ella!",4],
  trueno2:["¡Viene otra! ¡No se bajen!",3],
  alza:["¡La mano! ¡Sálganse de ahí abajo!",2],
  barre:["¡Vuelve a ras de suelo! ¡Salten!",3],
  palmas:["¡Las dos manos! ¡Salten el anillo!",3],
  resaca:["Quedó rendida, con las puertas abiertas. ¡A las luces!",3],
  vomita:["Se están bajando. No dejen que los rodeen.",1],
  sacude:["¡Afírmense, que se sacude!",1],
  despierta:["Despertó. Ahora no descansa: de aquí en adelante, todo viene de a dos.",1]
};

/* ---- lo que hay en cada lugar ---- */
function trenMat(c,e=0){return new THREE.MeshStandardMaterial({color:c,roughness:0.7,metalness:0.35,emissive:e,emissiveIntensity:1});}
function trenTablero(){ // gabinete eléctrico con palanca y una luz que pasa de roja a ámbar
  const g=new THREE.Group(),p=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
  p(0.12,1,0.12,trenMat(0x2c2f31),0,0.5,0);p(0.62,0.8,0.24,trenMat(0x5d6a5c),0,1.3,0);p(0.54,0.72,0.02,trenMat(0x3b443c),0,1.3,0.125);p(0.1,0.1,0.05,trenMat(0x14181a),0.12,1.2,0.15);
  const pal=new THREE.Group();pal.position.set(0.12,1.2,0.17);g.add(pal);const v=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.3,0.05),trenMat(0xb0402a));v.position.y=-0.14;pal.add(v);
  const luz=p(0.12,0.12,0.05,trenMat(0x201408,0xd83a20),-0.14,1.52,0.14),foco=new THREE.PointLight(0xff5a30,3,9,1.6);foco.position.set(0,1.9,0.5);g.add(foco);
  return{g,pal,luz,foco,si:0};
}
function trenParlante(){ // poste con dos bocinas de andén
  const g=new THREE.Group(),m=trenMat(0x4a4f50),c=trenMat(0x8a8672),e=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.08,3.2,10),m);e.position.y=1.6;g.add(e);
  for(const s of [-1,1]){const o=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.09,0.55,16,1,true),c);o.material.side=THREE.DoubleSide;o.rotation.z=-s*Math.PI/2;o.position.set(s*0.36,3.05,0);g.add(o);}
  const b=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.46,0.22),m);b.position.set(0,1.2,0.12);g.add(b);
  const luz=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.09,0.04),trenMat(0x201408,0xd83a20));luz.position.set(0,1.32,0.24);g.add(luz);return{g,luz};
}
function trenInstalar(){ // una vez, al crear las escenas
  const M=escenas.metroScene,A=escenas.get("metro-pm01").interactables,F=TREN_FASE,p=()=>TREN.p,G=TREN.g={tab:{},par:{},boca:{}};
  const uso=(L,q,que,txt)=>L.push({x:q.x,y:q.y+0.3,z:q.z,r:q.r,height:2.2,propia:true,txt,si:()=>!!trenLugar(p(),que,q.id),fn:()=>trenHace(que,q.id)});
  uso(A,TR_.ruben,"pide","HABLAR CON RUBÉN");
  for(const q of TR_.tableros){const t=G.tab[q.id]=trenTablero();t.g.position.set(q.x,q.y,q.z);t.g.rotation.y=q.id==="norte"?Math.PI/2:q.id==="sur"?-Math.PI/2:0;M.add(t.g);uso(A,q,"tablero","PRENDER EL TABLERO");}
  for(const q of TR_.parlantes){const t=G.par[q.id]=trenParlante();t.g.position.set(q.x,groundYAt(q.x,q.z),q.z);scene.add(t.g);uso(USE,q,"parlante","PRENDER EL PARLANTE");}
  for(const q of TR_.bocas){const t=G.boca[q.id]=trenTablero();t.g.position.set(q.x,groundYAt(q.x,q.z),q.z);t.g.rotation.y=Math.PI/2;scene.add(t.g);uso(USE,q,"boca",q.id==="entera"?"DESPERTARLA ENTERA · MEJOR BOTÍN":"CORTARLE UNA LUZ · LLEGA HERIDA");}
}
function trenHace(que,id){
  if(enRed){misionPide("tren",que,id);return;}
  const r=trenUsar(TREN.p,players[0],que,id);if(r)trenSuceso({...r,mio:true});
}
// llegó del servidor: "n" y la fase mandan; el reloj de las pasadas corre solo y se ajusta con cada suceso
function trenRed(r){const p=TREN.p;if(r.fase!==p.fase&&r.fase===TREN_FASE.barrida)p.pasa=TR_.barrida;if(r.fase===TREN_FASE.tableros&&p.fase!==r.fase&&p.pasa<=0)p.pasa=TR_.primera;Object.assign(p,r);}

/* ---- lo que pasó ---- */
function trenSuceso(e){
  const p=TREN.p,abajo=trenAbajo(players[0]);
  switch(e.t){
    case"pide":TREN.dicho={};if(enRed)p.pasa=TR_.primera;sfx("radio");
      ruben("¿Los sienten? Son los que nunca alcanzaron a bajarse. Andan todos juntos, por la línea.");
      ruben("Bajen al andén y prendan tres tableros: uno en cada punta y otro abajo, en las vías. Cuando tiemble, fuera del foso.");break;
    case"tablero":sfx("recoge");if(abajo)tone(60,90,1.2,"sawtooth",0.05);
      ruben(e.n===1?"Uno. Cada vez que prenden algo, se apura.":e.n===2?"Dos. Falta uno. Ojo con las vías.":"Se cortó la luz. Viene entera, por los andenes también. ¡A las escaleras, arriba!",e.n===3);break;
    case"aviso":if(enRed)p.pasa=TR_.aviso;if(abajo){sfx("tren",{v:0.9});sfx("viento",{v:0.8});if((TREN.aviso++)<3&&p.fase===TREN_FASE.tableros)ruben("Tiembla. ¡Salgan de las vías!",true);}break;
    case"pasa":if(enRed)p.pasa=0;if(abajo){sfx("tren",{v:e.toda?2.6:1.7});sfx("rompe",{v:e.toda?2.4:1.5});sfx("clamor",{v:e.toda?1.8:1});}break;
    case"sale":ruben("Pasó. Va a salir por la boca de Pajaritos.");ruben("Suban a la avenida y prendan los tres parlantes. Que crea que llega el tren.");break;
    case"parlante":sfx("recoge");[523,659,784].forEach((h,i)=>setTimeout(()=>tone(h,h,0.5,"sine",0.06),i*260));
      ruben(e.n<3?["","Suena. Los de la calle también lo escuchan: cúbranse.","Otro más y sale."][e.n]:"Está debajo de ustedes. En la boca hay dos palancas: la despiertan entera, o le cortan una luz y sale herida. Ustedes eligen.");break;
    case"boca":sfx("clang");ruben(e.como==="entera"?"Entera, entonces. Que Dios los pille arriba de algo.":"Le cortaron una. Va a salir con menos, y enojada.",true);break;
    case"vuelve":ruben("Se volvió a hundir. Las palancas siguen ahí, cuando quieran.");break;
    case"vence":if(enRed?e.xp:true)trenPaga(e.como,e.xp||TR_.xp);break;
    case"lista":ruben("Se siente movimiento en la línea otra vez. Cuando quieran, conversamos.");break;
  }
}
function trenPaga(como,xp){
  const b=enMano(),Q=como==="entera"?TR_.entera:TR_.normal;if(!b)return;
  const id=Q.armas&&darUna(b,Q.armas),L=[...darBotin(b,TR_.da),...darBotin(b,tirarBotin(Q.tabla,Q.tiradas,simRnd))];if(id&&id!=="lleno")L.unshift(ARMAS[id].nombre);
  ruben("Se están bajando. Uno por uno... Al fin alguien los dejó bajar.");ruben("Lo que traían es de ustedes. Vuelvan enteros.");
  recogido(L);addXP(xp);sfx("recoge");
}

/* ---- la multitud en el túnel ---- la misma gente de la ola (pesadillas-gente.js), que mientras tanto se dibuja en la escena del metro */
const _trM=new THREE.Matrix4(),_trQ=new THREE.Quaternion(),_trE=new THREE.Euler(0,0,0,"YXZ"),_trV=new THREE.Vector3(),_trS=new THREE.Vector3();
function trenGente(p){
  if(!TREN.ola){
    TREN.ola=Array.from({length:260},()=>new THREE.Matrix4());
    TREN.ojos=[0,1,2].map(i=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:horaHalo(),color:0xffd394,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.setScalar(i===2?3.4:2.8);escenas.metroScene.add(s);return s;});
    TREN.faro=new THREE.PointLight(0xffc98a,0,46,1.2);escenas.metroScene.add(TREN.faro);
  }
  const va=p.pasa<=0&&(p.fase===TREN_FASE.tableros||p.fase===TREN_FASE.barrida)&&-p.pasa<trenDura()+0.4,toda=p.fase===TREN_FASE.barrida;
  for(const s of TREN.ojos)s.visible=va;TREN.faro.intensity=va?(toda?60:26):0;if(!va)return[];
  const z=trenZ(p),q=p.n%2?1:-1,n=toda?260:120,t=performance.now()/1000,L=[];
  TREN.ojos.forEach((s,i)=>s.position.set(10.3+[-0.8,0.8,0][i],TR_.anden+(i===2?3.1:1.7)+Math.sin(t*13+i)*0.12,z-q*1.2));TREN.faro.position.set(10.3,TR_.anden+2.2,z-q*3);
  for(let i=0;i<n;i++){
    const u=_hoA(i),v=_hoA(i+70),w=_hoA(i+140),afuera=toda&&i%3!==0,x=afuera?lerp(TR_.lados[0]+0.4,TR_.lados[1]-0.4,u):lerp(TR_.foso[0]+0.5,TR_.foso[1]-0.5,u),enFoso=x>TR_.foso[0]&&x<TR_.foso[1];
    const alto=(enFoso?-1.1:0)+0.5+(enFoso?2.6:1.5)*v*(0.7+0.3*Math.sin(t*8+i)),atras=w*(toda?15:9)+Math.abs(x-10.3)*0.35;
    _trE.set(t*(4+u*4)*-q+u*6,(q>0?0:Math.PI)+(v-0.5)*1.2,(w-0.5)*1.5);L.push(TREN.ola[i].compose(_trV.set(x,TR_.anden+alto,z+q*atras),_trQ.setFromEuler(_trE),_trS.setScalar(1.15)));
  }
  st.shake=Math.max(st.shake||0,0.6*clamp(1.1-Math.abs(st.z-z)/40,0,1));return L;
}
// luces de la estación: k = 1 normal, 0 apagada. Se guardan las de siempre la primera vez
function trenLuz(k){
  if(!TREN.luces){
    const L=[],m=new Set(),mias=new Set(Object.values(TREN.g.tab).map(t=>t.foco));
    escenas.metroScene.traverse(o=>{if(o.isLight&&o!==TREN.faro&&!mias.has(o)&&(o.isHemisphereLight||o.isAmbientLight||o.position.y<-12))L.push([o,"intensity",o.intensity,o.isPointLight?1:0.8]);
      if(o.isMesh)for(const q of [].concat(o.material))if(q.emissive&&q.emissive.getHex()&&!m.has(q)){m.add(q);L.push([q,"emissiveIntensity",q.emissiveIntensity,1]);}});
    for(const t of Object.values(TREN.g.tab))t.g.traverse(o=>{if(o.isMesh){const i=L.findIndex(q=>q[0]===o.material);if(i>=0)L.splice(i,1);}});TREN.luces=L;
  }
  for(const [o,c,v,q] of TREN.luces)o[c]=v*(1-(1-k)*q);
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updTren(dt){
  if(!started||!TREN.g)return;const p=TREN.p,F=TREN_FASE,t=performance.now()/1000,metro=trenAbajo(players[0]),abajo=metro&&st.y<-11;
  if(!enRed&&!paused)for(const e of trenPaso(p,dt,players))trenSuceso(e);
  else if(enRed&&(p.fase===F.tableros||p.fase===F.barrida))p.pasa=Math.max(p.pasa-dt,-trenDura()-1); // el servidor avisa cuándo empieza cada una
  for(const q of TR_.tableros){const o=TREN.g.tab[q.id],si=!!p.tab[q.id],ac=p.fase===F.tableros;o.si+=((si?1:0)-o.si)*Math.min(1,dt*8);o.pal.rotation.x=-2.6*o.si;o.luz.material.emissive.setHex(si?0xffb040:0xd83a20);o.foco.color.setHex(si?0xffb050:0xff4a28);o.foco.intensity=si&&p.fase!==F.barrida?5:ac&&!si?2.2+1.4*Math.sin(t*4):0;}
  for(const q of TR_.parlantes){const o=TREN.g.par[q.id],si=!!p.par[q.id];o.luz.material.emissive.setHex(si?0xffb040:p.fase===F.parlantes&&t%1<0.5?0xff4020:0x200804);if(si&&p.fase<=F.boca&&p.fase>=F.parlantes&&(o.n=(o.n||0)-dt)<0){o.n=4.5;const v=clamp(1-Math.hypot(st.x-q.x,st.z-q.z)/60,0,1);if(v>0.05&&!metro)[392,330].forEach((h,i)=>setTimeout(()=>tone(h,h,0.6,"sine",0.04*v),i*420));}}
  for(const q of TR_.bocas){const o=TREN.g.boca[q.id],ac=p.fase===F.boca;o.foco.intensity=ac?3+Math.sin(t*4):0;o.luz.material.emissive.setHex(ac?q.id==="entera"?0xff3818:0xffb040:0x180804);o.pal.rotation.x=p.fase>=F.jefa&&p.como===q.id?-2.6:0;}
  // apagón: titila cuando viene una pasada y se corta entero antes de la barrida
  if(metro){
    const corto=p.fase===F.barrida?(p.pasa>TR_.barrida-0.9?(Math.sin(t*50)>0?0.7:0.1):0):p.fase===F.tableros&&p.pasa<TR_.aviso&&p.pasa>-trenDura()?0.45+0.4*Math.sin(t*31)*Math.sin(t*7.3):1;
    if(corto!==TREN.apaga||corto!==1){TREN.apaga=corto;trenLuz(corto);}
    if(abajo&&p.pasa>0&&p.pasa<TR_.aviso&&(p.fase===F.tableros||p.fase===F.barrida))st.shake=Math.max(st.shake||0,0.16*(1-p.pasa/TR_.aviso)+0.04);
  }
  // la gente se dibuja en la escena donde estoy
  if(p.fase===F.tableros||p.fase===F.barrida)genteTrae();
  if(GENTE.V){const va=metro?escenas.metroScene:scene;if(GENTE.V.mallas[0].parent!==va)for(const m of GENTE.V.mallas)va.add(m);if(metro)GENTE.ola=trenGente(p);}
  trenCanta();
}
// Rubén canta lo que viene, sin repetirse de más
function trenCanta(){
  if(TREN.p.fase!==TREN_FASE.jefa)return;const e=enemies.find(o=>o.jx==="horapunta"&&o.hp>0);if(!e)return;const a=e.pes,k=a.acc+a.n;if(k===TREN.acc)return;TREN.acc=k;
  const q=a.acc==="trueno"&&horVar(a)===2?"pasillo":a.acc,C=TREN_CANTA[q];if(!C||(TREN.dicho[q]||0)>=C[1])return;TREN.dicho[q]=(TREN.dicho[q]||0)+1;
  const canto=m=>m&&Object.values(TREN_CANTA).some(c=>c[0]===m.texto); // el de ahora corta al anterior: tarde ya no sirve
  RADIO.cola=RADIO.cola.filter(m=>!canto(m));if(canto(RADIO.va))RADIO.va=null;ruben(C[0],true);
}
