/* Metrorunners · js/juego/conductor-boca-vista.js — lo que se ve y se oye al abrir y al cerrar «Último turno»: el timbre de cierre de puertas, La Hora Punta sujetando la boca
   del metro y soltándola, el aire que vuelve, el silencio, los golpes en los rieles, el libro de turno de don Washington y Rubén frente al casillero de Kim.
   Reglas en conductor-boca.js. Atajos: ?mision=turno-aire, turno-porton, turno-verdad. Solo navegador. Script clásico: va después de kim-vista.js. */
"use strict";
const BTV={g:null,hor:false,t:0,sil:-1,golpe:1.5,murT:3,murN:0,verT:-1,verN:0,w:0,hoja:null,hojaT:0,libro:null,abrio:false,aireT:0};
const BTV_DICE=["¿Ya abrieron?","No cierren. Falta gente.","Aguanta un poco más. Aguanta un poco más.","¿Ya abrieron? Falta gente..."];

/* ---- sonidos ---- */
const btvEn=(q,v)=>v*clamp(1.15-Math.hypot(st.x-q.x,st.z-q.z)/70,0,1);
function btvTimbre(v,n=7){for(let i=0;i<n;i++)setTimeout(()=>{tone(988,988,0.16,"square",0.035*v);tone(1976,1976,0.13,"sine",0.02*v);},i*270);} // el pito de siempre, antes de que se cierren
function btvGolpes(v){if(v>0.03)[0,230,1000,1230].forEach(ms=>setTimeout(()=>{tone(880,610,0.12,"triangle",0.07*v);tone(1420,1180,0.3,"sine",0.018*v);},ms));} // dos y dos, por el riel

/* ---- lo que pasó ---- true: era de aquí (conSuceso) */
function btvSuceso(e){
  const T=BTU.timbre,nom=()=>enRed?misNombre(typeof e.j==="object"?e.j.id:e.j):"";
  switch(e.t){
    case"jefa":rubenDice("bt_jefa",true);toast("EL TIMBRE DE LA ENTRADA LE ABRE EL PECHO · AHÍ SE LE DA A LAS LUCES","#ffd394",true);return true;
    case"timbre":btvTimbre(btvEn(T,1.2));BTV.toca=1;if(!e.mio&&enRed)toast(nom()+" TOCÓ EL TIMBRE · DENLE A LAS LUCES","#ffd394",true);return true;
    case"cede":rubenDice("bt_cede",true);conductorGuardar();return true;
    case"sujeta":rubenDice("bt_sujeta",true);toast("ESTÁ SUJETANDO LA ENTRADA","#e8dcc0",true);return true;
    case"cierre":btvTimbre(btvEn(T,1.2),11);BTV.toca=1;BTV.sil=0;RADIO.cola=RADIO.cola.filter(m=>m.urge);conductorGuardar();return true;
    case"golpes":BTV.golpe=6;BTV.sil=-1;btvGolpes(1.2);setTimeout(()=>{rubenDice("bt_golpes",true);toast("ALGUIEN GOLPEA LOS RIELES · BAJA A PM-01","#e8dcc0");},3600);conductorGuardar();return true;
    case"cuenta":BTV_CUENTA[e.n].forEach(q=>q[0]==="R"?rubenDice(q[1],true):donDice(q));return true;
    case"verdad":BTV.verT=0;BTV.verN=0;RADIO.cola=[];return true;
    case"confeso":conductorGuardar();toast("EL TREN ESTÁ LISTO PARA PROBARLO","#e8dcc0");return true;
  }
  return false;
}
// lo que va contando mientras camina. No se le puede hacer callar
const BTV_CUENTA=[
  ["¿Los mandó el Balacera? Mire usted. Todavía manda gente.","Este tren todavía anda, ¿sabe? Nadie me lo ha venido a pedir. Me piden bencina."],
  ["Por aquí pasaron todos los de él. Yo los anoto. Estoy de turno: el que pasa, se anota.",["R","bt_calle"]],
  ["El del agua, por una bomba. El de los cables, por una antena. La de la lista, por remedios. Todos para el mismo lado, y allá no había nada."],
  ["Yo le dije por la radio. Balacera, allá no hay nada. Y me dijo: ya sé."]
];
const BTV_LIBRO=[["Kim","no dijo",""],["el de la puerta","gente viva","nada"],["el del agua","una bomba","nada"],["el de los cables","una antena","nada"],["la de la lista","remedios","nada"],["la del portón","pilas","nada"],["Elisa y cuatro más","un rescate",""]];

/* ---- lo que hay que usar ---- */
function bocaInstalar(){ // una vez, al crear las escenas
  if(!TUNEL.on)return;
  const T=BTU.timbre,B=CON_B,g=new THREE.Group(),am=conMat(0x8a6516),neg=conMat(0x17191a),ac=conMat(0x8d9396),y=groundYAt(T.x,T.z,1);
  const pon=(geo,m,x,y,z,rx=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  pon(new THREE.CylinderGeometry(0.06,0.075,1.25,12),ac,0,0.62,0);pon(cajaBisel(0.42,0.62,0.24),am,0,1.42,0);pon(new THREE.BoxGeometry(0.34,0.012,0.012),neg,0,1.16,0.125);
  for(let i=0;i<5;i++)pon(new THREE.BoxGeometry(0.2,0.014,0.012),neg,0,1.56+i*0.028,0.122);
  pon(new THREE.CylinderGeometry(0.075,0.085,0.03,18),neg,0,1.36,0.125,Math.PI/2);const bot=pon(new THREE.CylinderGeometry(0.052,0.056,0.05,18),conMat(0xa8261c,0x2a0500),0,1.36,0.145,Math.PI/2);
  const c=mkCanvas(256,64),k=c.getContext("2d");k.fillStyle="#15181a";k.fillRect(0,0,256,64);k.fillStyle="#e8dcb8";k.font="700 25px sans-serif";k.textAlign="center";k.fillText("CIERRE DE",128,27);k.fillText("PUERTAS",128,54);
  const l=new THREE.Mesh(new THREE.PlaneGeometry(0.32,0.08),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:0.8}));l.position.set(0,1.235,0.1225);g.add(l);
  const luz=glow(0xffb347,0.7,0.7,0.9);luz.position.set(0,1.84,0);pon(new THREE.CylinderGeometry(0.045,0.05,0.09,12),conMat(0xd89020,0x6a3a00),0,1.77,0);g.add(luz);
  g.position.set(T.x,y,T.z);g.rotation.y=0.22;const haz=columnaLuz(0xffb347,0.2,9,0.4);haz.position.y=1.8;g.add(haz);scene.add(g);BTV.g={g,luz,bot,haz}; // de cara a la plaza
  const u={x:T.x,y:y+0.3,z:T.z,r:T.r,height:2.4,propia:true,mision:true,txt:"",si:()=>{const p=CON.p;if(!p.abierta||p.bo!==B.pelea&&p.bo!==B.porton)return false;const no=btvEspera();u.aviso=no;u.txt=no?p.bo===B.pelea?"EL TIMBRE SE ESTÁ CARGANDO":"TODAVÍA NO SE DETIENE":"TOCAR EL CIERRE DE PUERTAS";return true;},fn:()=>{if(!btvEspera())conHace("timbre");}};USE.push(u);
  // Rubén, antes de prender el tren
  const A=escenas.get("metro-pm01").interactables,R=CONFIG.ruben;
  A.push({x:R.x,y:R.y+0.3,z:R.z,r:R.r,height:2.2,propia:true,mision:true,txt:"ESCUCHAR A RUBÉN",si:()=>CON.p.fase===CON_FASE.refugio&&conListo(CON.p)&&!CON.p.ver&&!CON.p.verT,fn:()=>conHace("verdad")});
  // el libro de turno, abierto sobre un cajón del andén
  const C=CN_.don.casa,L=BTV.libro=new THREE.Group(),m=(geo,mt,x,y,z,rz=0)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;L.add(o);},pa=conMat(0xcfc6a8);pa.metalness=0;
  m(cajaBisel(0.62,0.6,0.44),conMat(0x5a4632),0,0.3,0);m(new THREE.BoxGeometry(0.46,0.012,0.32),conMat(0x3a1f1c),0,0.606,0);m(new THREE.BoxGeometry(0.21,0.022,0.3),pa,-0.108,0.622,0,0.05);m(new THREE.BoxGeometry(0.21,0.022,0.3),pa,0.108,0.622,0,-0.05);
  L.position.set(C.x+1.2,C.y,C.z-3.2);L.rotation.y=-Math.PI/2+0.15;L.visible=false;escenas.metroScene.add(L);
  A.push({x:L.position.x,y:C.y+0.3,z:L.position.z,r:1.3,height:2.2,propia:true,mision:true,txt:"LEER EL LIBRO DE TURNO",si:()=>L.visible,fn:()=>{sfx("interact");btvHoja(BTV.hojaT<=0);}});
}
const btvJefa=()=>enemies.find(e=>e.jx==="horapunta"&&e.hp>0)||null;
const btvEspera=()=>{const p=CON.p,e=btvJefa();return p.bo===CON_B.pelea?(enRed?!!p.tim:p.timT>0)||!e||e.pes.acc==="sale":!e||e.pes.acc!=="sujeta"||e.pes.t<BTU.sujeta.espera;};

/* ---- el libro ---- una página a un lado de la pantalla; se va sola o al alejarse */
function btvHoja(si){
  if(!si){if(BTV.hoja)BTV.hoja.hidden=true;BTV.hojaT=0;return;}
  if(!BTV.hoja){
    const c=BTV.hoja=mkCanvas(680,760),k=c.getContext("2d"),R=aRand(3307);c.id="libroTurno";
    c.style.cssText="position:absolute;right:4%;top:19%;height:62%;z-index:20;transform:rotate(-1.2deg);filter:drop-shadow(0 .4em 1.2em #000a);pointer-events:none";
    k.fillStyle="#cdc5a4";k.fillRect(0,0,680,760);k.strokeStyle="#5c6f5a77";k.lineWidth=1.5;for(let y=150;y<750;y+=40){k.beginPath();k.moveTo(0,y);k.lineTo(680,y);k.stroke();}
    k.strokeStyle="#8a3a3288";for(const x of [300,520]){k.beginPath();k.moveTo(x,96);k.lineTo(x,760);k.stroke();}
    k.fillStyle="#3a3f36";k.font="700 26px Georgia,serif";k.fillText("LIBRO DE NOVEDADES · LÍNEA 5",40,52);k.font="600 19px Georgia,serif";k.fillText("PASÓ",40,128);k.fillText("DIJO QUE IBA POR",316,128);k.fillText("TRAJO",540,128);
    const t=(s,x,y,n,an)=>{k.save();k.translate(x+R()*3,y+R()*3);k.rotate((R()-0.5)*0.02);k.fillStyle="#1c2333";let m=n;do k.font="600 "+m+"px 'Segoe Print','Bradley Hand','Ink Free','Comic Sans MS',cursive";while(k.measureText(s).width>an&&--m>13);k.fillText(s,0,0);k.restore();};
    BTV_LIBRO.forEach(([a,b,n],i)=>{const y=186+i*80;t(a,40,y,30,250);t(b,316,y,29,196);if(n)t(n,540,y,30,120);});
    k.strokeStyle="#1c2333";k.lineWidth=2.5;for(const y of [180,660]){k.beginPath();k.moveTo(540,y);k.lineTo(618,y-3);k.stroke();}
    for(let i=0;i<9;i++){k.fillStyle="rgba(66,58,30,"+(0.05+R()*0.1)+")";k.beginPath();k.arc(R()*680,R()*760,20+R()*90,0,6.283);k.fill();}
    stage.append(c);
  }
  BTV.hoja.hidden=false;BTV.hojaT=18;
}

/* ---- La Hora Punta ---- vuelve a la boca, la sujeta con las dos manos y, cuando oye el cierre, se le apagan las luces y se va */
{const f=PES_POSE.horapunta;PES_POSE.horapunta=(e,a,m,g,t,u,k,fz)=>{
  f(e,a,m,g,t,u,k,fz);if(a.acc!=="sujeta"&&a.acc!=="suelta"&&a.acc!=="vuelve")return;
  const tr=["tr0","tr1","tr2","tr3"],dobla=(v,w=v)=>{for(const b of tr)g(b,v);g("cr1",w);g("cr2",w);},puerta=v=>{g("puL",0,v);g("puR",0,-v);};
  if(a.acc==="vuelve"){dobla(-0.05-0.02*Math.sin(t*2.2),-0.08);puerta(0.9);m.man[0]=[0.8,-3.8,2.2+0.5*Math.sin(fz),-3.6];m.man[1]=[0.8,3.8,2.2-0.5*Math.sin(fz),-3.6];m.rap=6;return;}
  const s=a.acc==="sujeta"?_ps(u/2.2):1,z=a.acc==="suelta"?u:0,cae=_ps((z-2.6)/2.6),va=_ps((z-5)/(BTU.suelta-5.4)),r=Math.sin(t*1.7)*(1-cae),es=(Math.sin(t*23)*0.03+Math.sin(t*7.3)*0.04)*s*(1-cae);
  // el peso encima: la espalda empuja, los brazos tiemblan y cada tanto cede un poco
  dobla((-0.13+0.015*r)*s-0.05*cae,-0.12*s-0.18*cae);g("cr2",-0.16*s-0.3*cae,0,0.1*Math.sin(t*0.6));g("tr2",0,0,es);m.o[2]-=1.5*s;m.o[1]-=(1.1+0.14*r)*s+1.7*cae+15*va;
  puerta(1.7*s*(1-_ps((z-0.7)/1.7))); // oye el cierre: se le cierran las puertas del pecho
  const x=lerp(3.1,4.4,cae),y=lerp(4.75+es*1.5,1.2,cae)+15*va*0.75,q=lerp(-6.1,-3.6,cae);m.man[0]=[1,-x,y,q];m.man[1]=[1,x,y,q];m.rap=a.acc==="sujeta"?5:3.5;
};
// las tres luces se apagan de a una, en el orden de las estaciones
const fo=PES_FORMA.horapunta;PES_FORMA.horapunta=(a,m,h,c,e)=>{
  fo(a,m,h,c,e);if(!m.bri)return;const su=a.acc==="suelta";
  if(a.acc==="sujeta"||su)for(let i=0;i<3;i++){const v=!!(a.x[1]&1<<i)&&(!su||a.t<2.6+i*0.9),o=h["lu"+i];o.scale.setScalar(v?1:0.001);m.bri[i].material.color.setHex(0xffe6b8);if(v){m.bri[i].material.opacity=0.75+0.2*Math.sin(performance.now()/300+i);m.bri[i].scale.setScalar(2.1);}else if(a.x[1]&1<<i&&!m["ap"+i]){m["ap"+i]=1;tone(520-i*90,300-i*50,0.5,"sine",0.05*btvEn(e,1));}}
};}
PES_SON.horapunta.vuelve=[["fierros",1.4],["multitud",1.6]];PES_SON.horapunta.sujeta=[["fierros",1.8]];PES_SON.horapunta.suelta=[["puertas",1.8]];

/* ---- Rubén lo cuenta ---- de espaldas a todos, con la mano en el casillero. A mitad de camino lo abre */
const BTV_VERDAD=["Apaguen eso un rato.","Don Washington lo anota todo, así que ya lo saben. No había remedios. No había antena. No había nada.",
  "Kim es mi hija. Quería ser runner, y yo le dije que no. Todos los días le dije que no.","Un día salió igual. Y no volvió.",
  "Entonces empecé a mandar gente, siempre para el mismo lado, y a cada uno le inventé una misión. Si les decía la verdad, me iban a decir que ya era tarde.",
  "Eran los míos. Me creían. Yo les pedía que aguantaran un poco más, y aguantaban.","Ustedes los conocieron. Una puerta, una grieta, un cable, una lista, un portón. Ahí se quedaron, haciéndome caso.",
  "Me lo pedía por escrito, para que yo no me hiciera el leso. Guardé todos los papeles. El último no lo alcancé a contestar.","A ustedes no les inventé nada: el agua era agua. Pero siempre los mandé para allá, y eso no se los dije.","Eso era. Vayan a prender ese tren."];
const BTV_VT=(()=>{let t=1.2;const R=CONFIG.radio;return BTV_VERDAD.map(s=>{const a=t;t+=s.length/R.letras+clamp(s.length/R.lectura,R.minimo,R.maximo)+0.5;return a;}).concat(t);})(); // a qué segundo va cada frase
const BTV_KIM=[BTV_VT[2]-1.6,BTV_VT[7]-1.2,BTV_VT[8]+0.8]; // se vuelve hacia el casillero · lo abre · se vuelve hacia ellos
const btvAbierto=()=>CON.p.ver===1||BTV.verT>BTV_KIM[1];
const _btE=new THREE.Euler(0,0,0,"YXZ"),_btQ=new THREE.Quaternion();
// la llama RUBEN.pose, después de rubenHabla
function rubenVerdad(dt,R0,L0,qR,qL,cab,pe){
  const r=RUBEN.raiz,K=CONFIG.kim,D=r.userData.casa||(r.userData.casa=[r.position.x,r.position.z,r.rotation.y]),va=BTV.verT>BTV_KIM[0]&&BTV.verT<BTV_KIM[2];
  BTV.w=clamp(BTV.w+(va?dt:-dt)/2.4,0,1);if(BTV.w<=0){if(BTV.mueve){r.position.set(D[0],r.position.y,D[1]);r.rotation.y=D[2];BTV.mueve=false;}return 0;}
  BTV.mueve=true;const w=suave(BTV.w),paso=Math.sin(Math.PI*BTV.w),t=RUBEN.t,ab=suave(clamp((BTV.verT-BTV_KIM[1])/1.6,0,1)),s=BTV.verT;
  r.position.x=lerp(D[0],K.x-0.8,w);r.position.z=lerp(D[1],K.z-0.12,w);r.rotation.y=lerp(D[2],D[2]>0?D[2]+(1.5*Math.PI-D[2]):-Math.PI/2,w);
  // la izquierda en la puerta, a la altura de la cinta con su nombre; al abrirla la acompaña. La derecha cuelga
  const X=lerp(-0.06,-0.4,ab),Y=lerp(1.33,1.2,ab)+0.006*Math.sin(s*1.3),Z=lerp(-0.5,-0.42,ab),k=clamp((w-0.55)/0.45,0,1);
  L0[0]=lerp(L0[0],X,k);L0[1]=lerp(L0[1],Y,k);L0[2]=lerp(L0[2],Z,k);qL.slerp(_btQ.setFromEuler(_btE.set(2.55,0,0.12)),k);
  R0[0]=lerp(R0[0],0.27,w);R0[1]=lerp(R0[1],0.86,w);R0[2]=lerp(R0[2],-0.06,w);qR.slerp(_btQ.setFromEuler(_btE.set(0.15,0.2,0.1)),w);
  cab[0]=lerp(cab[0],-0.3-0.12*Math.sin(clamp((s-BTV_VT[5])/6,0,1)*Math.PI),w);cab[1]=lerp(cab[1],0.1*Math.sin(s*0.4),w);cab[2]=lerp(cab[2],0.05,w);pe[0]=lerp(pe[0],-0.12,w);pe[1]=lerp(pe[1],0.08,w);
  return paso; // cuánto está dando pasos
}

/* ---- un cuadro ---- lo llama updConductor */
function updBoca(dt){
  const G=BTV.g,p=CON.p,B=CON_B,metro=enMetro(players[0]),R=RADIO;if(!G)return;if(!paused)BTV.t+=dt;
  if(p.hor!==BTV.hor){BTV.hor=p.hor;if(p.hor)CICLO.sincroniza(BTU.hora,1);else CICLO.suelta(BTU.hora);} // en red, el servidor hace lo mismo con el suyo (misHora)
  if(p.abierta&&!BTV.abrio&&FIL.p.fase===FIL_F.hecha&&RUBEN_RADIO.inicio<=0){BTV.abrio=true;rubenAsigna();}
  // el timbre
  G.g.visible=!metro;if(!metro){const l=(p.bo===B.pelea||p.bo===B.porton)&&!btvEspera();G.haz.visible=l;G.luz.material.opacity=l?0.65+0.35*Math.sin(BTV.t*6):0.12;BTV.toca=Math.max(0,(BTV.toca||0)-dt*0.6);G.bot.position.z=0.145-0.02*Math.min(1,BTV.toca*2);}
  const e=btvJefa();
  if(e&&!paused){const d=Math.hypot(e.x-st.x,e.z-st.z);
    if(e.pes.acc==="sujeta"&&d<34&&(BTV.murT-=dt)<0){BTV.murT=5.2;pesOye(e,"multitud",1.4);radio("",BTV_DICE[BTV.murN++%BTV_DICE.length],"#c9b48a","LA GENTE");}
    if(e.pes.acc==="sujeta")st.shake=Math.max(st.shake||0,0.05*clamp(1.2-d/30,0,1));}
  // se fue: el aire vuelve a entrar por la boca y todo lo suelto se va con él. Después no se oye nada
  if(BTV.sil>=0&&!paused){
    BTV.sil+=dt;const Q=BTU.lugar,s=BTV.sil-5.2,v=btvEn(Q,1);
    if(s>0&&s<4.2&&!metro){if((BTV.aireT-=dt)<0){BTV.aireT=1.7;_noiseBurst(2,300,"bandpass",0.9,0.13*v*(1-s/6),900);}
      for(let i=0;i<4;i++){const a=Math.random()*Math.PI,r=5+Math.random()*16,x=Q.x+Math.cos(a)*r,z=Q.z+6+Math.sin(a)*r;horaViento(x,groundYAt(x,z,1)+0.2+Math.random()*1.6,z,{x:Q.x,y:-7.4,z:Q.z-5});}}
    if(BTV.sil>BTU.suelta+BTU.silencio+6)BTV.sil=-1;
  }
  // los golpes, hasta que alguien baja: se oyen en la boca y, más fuerte, en el andén, hacia el túnel poniente
  if(!paused&&p.abierta&&p.bo===B.pasa&&p.fase===CON_FASE.cerrada&&(BTV.golpe-=dt)<0){BTV.golpe=7;btvGolpes(metro?clamp(1.2-Math.hypot(st.x-CN_.anden.x,st.z-CN_.anden.z)/110,0.15,1.1):btvEn(BTU.lugar,0.5));}
  // el libro
  if(BTV.libro)BTV.libro.visible=metro&&p.fase>=CON_FASE.refugio;
  if(BTV.hojaT>0&&((BTV.hojaT-=dt)<=0||!metro||Math.hypot(st.x-BTV.libro.position.x,st.z-BTV.libro.position.z)>3.4))btvHoja(false);
  // Rubén
  if(p.fase===CON_FASE.refugio&&conListo(p)&&!p.ver&&!p.verT&&BTV.verT<0)rubenDice("bt_vengan");
  if(BTV.verT>=0&&!paused){
    const a=BTV.verT,b=BTV.verT+=dt;if(a<0.4&&b>=0.4)sfx("radio",{v:0.7});
    BTV_VT.forEach((t,i)=>{if(i<BTV_VERDAD.length&&a<t&&b>=t)radio("",BTV_VERDAD[i],"#ffcf8a","RUBÉN");});
    if(a<BTV_KIM[1]&&b>=BTV_KIM[1]&&metro){sfx("tapa",{v:0.6});setTimeout(()=>sfx("cruje",{v:0.7}),500);}
    if(b>BTV_VT.at(-1)+3)BTV.verT=-1;
  }
  kimPuerta(dt);
}
// el silencio después de ella: tampoco entra la radio
const bocaMuda=()=>started&&!paused&&BTV.sil>2&&BTV.sil<BTU.suelta+BTU.silencio;
function bocaEmpezar(){Object.assign(BTV,{hor:false,sil:-1,golpe:1.5,verT:-1,verN:0,w:0,abrio:false});if(BTV.hoja)BTV.hoja.hidden=true;BTV.hojaT=0;}
