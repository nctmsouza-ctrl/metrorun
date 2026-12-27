/* Metrorunners · js/juego/linea-vista.js — «La línea» en pantalla: Nacho junto al interruptor, los puntos de uso, lo que se oye, la postura de quien corta o une,
   los cables que se le van a las manos a cada uno y la luz de Maipú. Las piezas están en linea-piezas.js y las reglas en linea.js; en red las corre el servidor (js/core/red-misiones.js).
   Atajos: ?mision=linea, linea-techo, linea-pelea, linea-aguanta, linea-radio, linea-luz. Solo navegador. Script clásico: va después de linea-piezas.js. */
"use strict";
const LIN={p:nuevaLinea(),g:null,mano:null,manda:0,abrio:false,noche:false,luzT:-1,nac:null,cara:0,chispa:0,tono:0,poses:new Map(),t:0,corte:0};
const linNacho=t=>oficioDice("mecanico",t),linYo=()=>players[0].id;
const linNachoFuera=()=>LIN.p.noche; // mientras se juega, no está en su puesto de PM-01

function lineaEmpezar(){ // la llama conductorEmpezar
  linLimpia(LIN.p);const q=conPide();
  LIN.p=MISR.linea=q?conPruebaLinea(q,enRed?null:ciclo.alijo)||nuevaLinea():nuevaLinea(!redAjena()&&!jefePide()?GS.load()?.linea:null);
  Object.assign(LIN,{mano:null,abrio:false,luzT:-1});
}
function linHace(que,dato){
  if(enRed){misionPide("linea",que,dato);return;}
  const r=linUsar(LIN.p,players[0],que,dato);if(r)linSuceso({...r,mio:true});
}
function linRed(r){const p=LIN.p;Object.assign(p,r);if(p.mano!==null)p.mano=misMio(p.mano);p.at=new Map((r.at||[]).map(([id,k])=>[misMio(id),k]));p.une=new Map(r.une.map(id=>[misMio(id),0]));}

/* ---- lo que pasó ---- */
const linOye=(k,q,v=1,o)=>{const n=v*clamp(1.2-Math.hypot(st.x-q.x,st.z-q.z,(st.y-q.y)*0.5)/70,0,1);if(n>0.03)sfx(k,{v:n,en:q,...o});};
const linMio=j=>j!==undefined&&(typeof j==="object"?j===players[0]:misMio(j)===0);
function linSuceso(e){
  const p=LIN.p,I=LIN_.interruptor,mio=e.mio||linMio(e.j),nom=()=>enRed?misNombre(typeof e.j==="object"?e.j.id:e.j):"";
  switch(e.t){
    case"parte":linNacho("Ya. Yo corto aquí y tú unes arriba. El foco rojo es que está viva: si está rojo, no la toques. Son tres cortes.");rubenDice("li_parte");toast("LA ESCALA ESTÁ EN LA FACHADA DE ENFRENTE","#e8dcc0");conductorGuardar();break;
    case"seva":toast("SE LEVANTÓ · SE FUE POR LOS TECHOS","#e8dcc0",true);break;
    case"toma":if(!mio)toast(nom()+" TIENE EL INTERRUPTOR","#83ffd7",true);break;
    case"cortada":linOye("clang",I,1.2);linOye("tapa",I,0.8);LIN.corte=1;if(!e.mano&&!LIN.dijo?.corta){LIN.dijo={...LIN.dijo,corta:1};linNacho("Cortada. Dale.");}break;
    case"viva":linOye("chispa",I,1.4);linOye("zumbido",I,1,{d:1.2});LIN.corte=1;break;
    case"miedo":linNacho("¡Oye, se me vienen! ¡Se me vienen!");break;
    case"asusta":linNacho(e.jefe?"¡Viene para acá! ¡No puedo!":"¡Perdón! ¡La solté, está viva!");toast("LA LÍNEA VOLVIÓ · ESTÁ VIVA","#ff7a5a",true);break;
    case"firme":linNacho("No la suelto. Dale tranquilo, que no la suelto.");break;
    case"pica":{const j=mio?st:otros.get(typeof e.j==="object"?e.j.id:e.j)?.pos;if(j){puff(j.x,j.y+1.2,j.z,26,0xcfeaff,6,4,12,0.3,CHISPA);linOye("chispa",j,2.2);}if(mio){st.shake=Math.max(st.shake,0.6);toast("ESTABA VIVA · ALGUIEN TIENE QUE CORTARLA","#ff7a5a",true);}break;}
    case"quema":if(mio){st.shake=Math.max(st.shake,0.45);toast("VOLVIÓ LA CORRIENTE · SUELTA, O TE QUEMAS","#ff7a5a",true);}linOye("chispa",LIN_.hueco,1.8);break;
    case"llegan":linOye("escombro",LIN_.empalmes[Math.min(1,e.n)],0.6);break;
    case"unido":linOye("martillazo",LIN_.empalmes[e.n],0.7);linNacho(e.n?"Dos. Queda el último, y... ¿qué es eso?":"Uno. El otro está más al fondo, en el techo alto.");conductorGuardar();break;
    case"viene":rubenDice("li_mira",true);toast("CON LA LÍNEA CORTADA PIERDE LOS RAYOS","#83ffd7");break;
    case"duda":linOye("zumbido",LIN_.suyo,0.6,{d:0.5});break; // se queda mirando el interruptor: nadie lo explica
    case"rendido":rubenDice("li_calla",true);setTimeout(()=>radio("","Uno... dos... tres...","#c9b48a","EL TENDIDO"),5200);linOye("madera",LIN_.suyo,1.4);conductorGuardar();break;
    case"entra":if(!mio)toast(nom()+(e.n>1?" EMPALMA EL ÚLTIMO TRAMO":" ESTÁ AMARRANDO UNA PUNTA"),"#83ffd7",true);linOye("cruje",LIN_.puntas[e.n],0.8);break;
    case"amarra":linOye("martillazo",LIN_.puntas[e.n],0.8);linOye("cruje",LIN_.suyo,0.7);toast(e.quedan?"UNA PUNTA AMARRADA · FALTA LA OTRA":"LAS DOS AMARRADAS · EMPÁLMALAS AL MEDIO","#83ffd7",true);break;
    case"frase":rubenDice("li_aguanta"+(e.n+1),true);break;
    case"releva":linOye("martillazo",LIN_.hueco,0.8);linOye("madera",LIN_.cae,1.6);linOye("pisada",LIN_.cae,1.4);toast("EL CABLE SE SOSTIENE SOLO · ÉL SE SOLTÓ, Y DEJÓ SU RADIO","#e8dcc0",true);conductorGuardar();break;
    case"radio":
      sfx("radio");
      if(e.antes){radio("","Aguanta un poco más... Aguanta un poco más...","#c9b48a","UNA VOZ EN LA RADIO");break;}
      radio("","¿Me escuchái, Flaco? Ya sé que se quieren devolver. Busquen adentro del Templo, una vuelta más. Aguanta un poco más... Aguanta un poco más...","#c9b48a","UNA VOZ EN LA RADIO");
      linNacho("Esa voz es la de Rubén. ¿A quién le está hablando?");rubenDice("li_radio",true);conductorGuardar();break;
    case"destino":linNacho(e.id==="linea"?"¿Otra vez?... Ya. Dale tú, que a mí no me da la mano.":"Espera... Ya está en el suelo. Ahora sí.");linOye("tapa",I,1);conductorGuardar();break;
    case"luz":LIN.luzT=0;linOye("clang",I,2);linOye("chispa",I,1.5);linOye("zumbido",I,1.4,{d:LIN_.luz});linCancion();conductorGuardar();break;
    case"hecha":
      LIN.luzT=-1;linOye("tapa",I,1.2);audEn(I,70,v=>_noiseBurst(1.6,300,"lowpass",0.7,0.12*v,60));
      addXP(enRed?e.xp||0:LIN_.xp);rubenDice("li_fin",true);
      toast(e.id==="linea"?"LA BOMBA ANDA · EN EL TALLER, UN ARMA ROTA RINDE MÁS":"LA BOMBA ANDA · SU COBRE QUEDÓ EN EL ALIJO","#9dffc9");conductorGuardar();break;
  }
}
// en alguna parte de Maipú un tocadiscos quedó con el disco puesto: parte arrastrado, alcanza a tomar vuelo y se corta con la luz
function linCancion(){
  const N=[0,4,7,12,11,7,4,7,9,5,2,5,7,4,0,-5,0,4,7,12,14,12,11,9],T=LIN_.luz-1.4;
  N.forEach((n,i)=>{const t=1.2+i*0.42*(i<4?1.35-i*0.09:1);if(t<T)audLuego(()=>{if(LIN.luzT<0)return;const f=330*Math.pow(2,n/12)*(i<3?0.94+i*0.02:1);tone(f,f*0.995,0.5,"triangle",0.028);if(i%3===0)tone(f/4,f/4,0.6,"sine",0.03);},t*1000);});
}

/* ---- lo que hay que usar ---- */
function lineaInstalar(){ // una vez, al crear las escenas
  if(!LIN_ON)return;
  const I=LIN_.interruptor,E=LIN_.escala,F=LIN_F,uso=(q,r,si,txt,fn,o)=>{const u={x:q.x,y:q.y+0.3,z:q.z,r,height:2.2,propia:true,mision:true,txt:"",si:()=>{if(!LIN.p.abierta||!si())return false;u.txt=txt();return true;},fn:()=>fn(u),...o};USE.push(u);return u;};
  const toma=(que,dato)=>u=>{LIN.mano={u,que,dato};LIN.manda=0;},pc=v=>" · "+Math.round(v*100)+" %";
  uso(I,I.r+1.6,()=>LIN.p.fase===F.espera,()=>"HABLAR CON NACHO",()=>linHace("nacho"));
  uso(I,I.r,()=>LIN.p.fase>=F.une&&LIN.p.fase<=F.cuelga&&(LIN.p.mano===null||LIN.p.mano===linYo()),()=>LIN.p.mano===linYo()?"LA TIENES CORTADA · NO LA SUELTES":(pzLleva(players[0])?"TIENES LAS MANOS OCUPADAS":"MANTENER · CORTAR LA LÍNEA"),toma("corta"));
  uso(I,I.r,()=>LIN.p.fase===F.decide,()=>LIN.p.oida?"DAR LA CORRIENTE CON ÉL EN LA LÍNEA   ·   Q · BAJARLO PRIMERO":"FALTA OÍR SU RADIO · ESTÁ ARRIBA, A SU LADO",()=>{if(LIN.p.oida)linHace("lado","linea");},{alt:()=>{if(LIN.p.oida)linHace("lado","baja");}});
  LIN_.empalmes.forEach((q,i)=>uso(q,q.r,()=>LIN.p.fase===F.une&&LIN.p.n===i,()=>LIN.p.cortada?(pzLleva(players[0])?"TIENES LAS MANOS OCUPADAS":"MANTENER · UNIR LOS CABLES"+pc(LIN.p.un[i])):"ESTÁ VIVA · ESPERA A QUE LA CORTEN",toma("une",i)));
  LIN_.puntas.forEach((q,k)=>uso(q,q.r,()=>LIN.p.fase===F.cuelga&&linPuede(LIN.p,k)&&![...LIN.p.at].some(([id,n])=>n===k&&id!==linYo())&&linTen()?.ten.acc==="sostiene",()=>pzLleva(players[0])?"TIENES LAS MANOS OCUPADAS":LIN.p.cortada?"MANTENER · "+(k<2?"SACARLE LA PUNTA Y AMARRARLA AL POSTE":"EMPALMAR LAS DOS PUNTAS")+pc(LIN.p.pu[k]):"ESTÁ VIVA · ESPERA A QUE LA CORTEN",toma("hueco",k)));
  uso(LIN_.radio,LIN_.radio.r,()=>LIN.p.fase===F.decide,()=>LIN.p.oida?"ESCUCHARLA OTRA VEZ":"ESCUCHAR SU RADIO",()=>linHace("radio"));
  USE.push({x:E.x+0.9,y:0.3,z:E.z,r:1.5,height:2.2,txt:"SUBIR AL TECHO",propia:true,fn:()=>avzTrepa(1,LIN_ESCALA)},{x:E.xTecho,y:E.techo+0.3,z:E.zTecho,r:1.4,height:2.2,txt:"BAJAR A LA CALLE",propia:true,fn:()=>avzTrepa(-1,LIN_ESCALA)});
}
const linTen=()=>LIN.p.fase>=LIN_F.pelea&&LIN.p.noche||LIN.p.fase===LIN_F.hecha?enemies.find(e=>e.ten&&e.hp>0)||null:null;

/* ---- posturas ---- quien corta empuja la manilla abajo con las dos manos; quien amarra tira la punta hacia el poste con todo el cuerpo; quien une tuerce el cobre a la altura del pecho ---- */
function linPostura(que,t){
  const s=Math.sin;
  if(que==="corta"){const m=0.02*s(t*9);return{spRX:-0.2,chRX:-0.16,hdRX:0.12+0.1*s(t*0.6),hdRY:0.35*s(t*0.43),shLX:0.92+m,shRX:0.96-m,elL:0.42,elR:0.38,shLZ:0.12,shRZ:-0.12,thRX:0.32,knR:0.35,thLX:-0.12,knL:0.18};}
  if(que==="une"){const g=s(t*5.2),h=s(t*5.2+1.3);return{spRX:-0.2,chRX:-0.2,hdRX:-0.24,hdRY:0.06*s(t*0.7),shLX:0.82+0.05*g,shRX:0.86-0.06*h,elL:0.92+0.12*g,elR:0.95-0.14*h,shLZ:0.2,shRZ:-0.2+0.05*g};}
  // amarra: echado hacia atrás, tira a pulso y cobra cable de a brazadas
  const g=s(t*3.1),b=Math.max(0,g),tr=0.012*s(t*29);
  return{spRX:0.1+0.16*b,chRX:0.08+0.1*b,spRY:0.1*g,hdRX:-0.12,shLX:1.12-0.42*b+tr,shRX:0.8+0.4*b-tr,elL:0.4+0.85*b,elR:1.15-0.75*b,shLZ:0.16,shRZ:-0.16,thLX:0.42,knL:0.5+0.1*b,thRX:-0.3,knR:0.28+0.12*b};
}
function linPoses(dt){
  const p=LIN.p,Q=new Map(),mete=(id,que)=>{const o=id===0||id===linYo()?{K:CUERPO,s:st}:otros.get(id)&&{K:otros.get(id).K,s:otros.get(id).s};if(o&&o.K)Q.set(o.K,{que,s:o.s});};
  if(p.mano!==null)mete(p.mano,"corta");for(const id of p.une.keys())mete(id,"une");for(const [id,k] of p.at)mete(id,k<2?"amarra":"une");
  for(const [K,q] of Q){let m=LIN.poses.get(K);if(!m||K.gesto!==m)LIN.poses.set(K,m=K.gesto={para:true,w:0,P:{}});m.que=q.que;m.w=Math.min(1,m.w+dt*3.5);m.P=linPostura(q.que,LIN.t);K.libre=true;m.sale=false;}
  for(const [K,m] of LIN.poses)if(!Q.has(K)){if(K.gesto!==m){LIN.poses.delete(K);continue;}m.w-=dt*4;if(m.w<=0){K.gesto=null;K.libre=false;LIN.poses.delete(K);}}
}
// la mano de un cuerpo, en el mundo; en primera persona, a los lados de la vista
const _lA=new THREE.Vector3(),_lB=new THREE.Vector3(),_lC=new THREE.Vector3(),_lP=Array.from({length:26},()=>new THREE.Vector3()),_lH={a:null,b:null};
function linManoEn(K,l,o){
  if(K===CUERPO&&FP){const y=cam.yaw,s=l==="L"?-1:1;return o.set(st.x-Math.sin(y)*0.55+Math.cos(y)*s*0.62,st.y+1.32,st.z-Math.cos(y)*0.55-Math.sin(y)*s*0.62);}
  const w=(l==="L"?K.armL:K.armR).wr;w.updateWorldMatrix(true,false);return o.setFromMatrixPosition(w.matrixWorld);
}

/* ---- Nacho ---- de pie junto al interruptor. Cuando corta empuja la manilla; con miedo se encoge y mira para todos lados; si la suelta, se agacha al costado ---- */
function linNachoPinta(dt){
  const p=LIN.p,I=LIN_.interruptor,N=LIN_.nacho,F=LIN_F,ver=p.abierta&&p.fase<F.hecha&&Math.hypot(st.x-I.x,st.z-I.z)<150&&oficioEsta("mecanico");let v=LIN.nac;
  if(!ver){if(v)v.K.player.visible=false;return;}
  if(!v){const q=OFI_.mecanico,K=iniciarPose(crearCuerpo(q.cuerpo)),s=nuevoEstado();Object.assign(s,{onGround:true,x:N.x,y:I.y,z:N.z,face:N.giro,pface:N.giro});K.gunM.scale.setScalar(1e-4);trajePone(K,q.traje);scene.add(K.player);v=LIN.nac={K,s,w:0,mira:0};}
  const {K,s}=v,corta=p.nacho&&p.fase>F.espera&&p.fase<F.decide,huye=p.fase>F.espera&&p.fase<F.decide&&!p.nacho&&p.mano===null,mira=p.fase===F.luz&&LIN.luzT>=0;
  const D=corta?[I.x+0.02,I.z,Math.PI/2]:huye?[I.x+0.5,I.z+2.3,Math.PI*0.9]:mira?[N.x+1.6,N.z,Math.PI/2]:[N.x,N.z,p.fase===F.espera||p.fase===F.decide?Math.atan2(N.x-st.x,N.z-st.z):Math.PI/2];
  const d=Math.hypot(D[0]-s.x,D[1]-s.z),vel=d>0.12?Math.min(huye||corta?3.2:1.6,d/Math.max(dt,0.01)):0,x=vel?s.x+(D[0]-s.x)/d*Math.min(d,vel*dt):D[0],z=vel?s.z+(D[1]-s.z)/d*Math.min(d,vel*dt):D[1];
  if(d>12)s.x=D[0],s.z=D[1];
  const w=corta&&d<0.4?1:0,mi=p.miedo;v.w+=(w-v.w)*Math.min(1,7*dt);s.sigilo=huye&&!vel;
  const t=LIN.t,P=linPostura("corta",t),G=K.gesto||(K.gesto={para:true,w:0,P});
  if(huye&&!vel){Object.assign(P,{spRX:-0.3,chRX:-0.25,hdRX:0.2,hdRY:0.7*Math.sin(t*2.3),shLX:1.7,shRX:1.7,elL:1.5,elR:1.5,shLZ:0.25,shRZ:-0.25});G.w=Math.min(1,G.w+3*dt);}
  else if(mira){Object.assign(P,{spRX:0.05,chRX:0.12,hdRX:0.3,hdRY:0.5*Math.sin(t*0.5),shLX:0.05,shRX:0.05,elL:0.15,elR:0.15,shLZ:-0.1,shRZ:0.1,thRX:0,knR:0.05,thLX:0,knL:0.05});G.w=Math.min(1,G.w+2*dt);}
  else{P.hdRY=lerp(P.hdRY,0.9*Math.sin(t*(3+2*mi)),mi);P.spRX-=0.25*mi;P.chRX+=0.02*Math.sin(t*23)*mi;P.shLZ+=0.12*mi;P.shRZ-=0.12*mi;P.knL+=0.3*mi;P.knR+=0.3*mi;if(p.firme){P.spRX-=0.2;P.hdRX=-0.25;P.hdRY=0;P.elL=P.elR=0.12;}G.w=v.w;}
  G.P=P;K.libre=true;conPon(v,scene,x,I.y,z,vel?Math.atan2(s.x-x,s.z-z):D[2],dt,vel);
}

/* ---- las puntas, los focos y las chispas ---- */
function linCurva(h,a,b,largo){ // un cable de ese largo entre a y b: si sobra, cuelga y descansa en el techo
  const n=26,d=a.distanceTo(b),pz=Math.sqrt(Math.max(0,largo*largo-d*d))*0.5,y0=LIN_.hueco.y+0.03;
  for(let i=0;i<n;i++){const u=i/(n-1),q=_lP[i].lerpVectors(a,b,u);q.y=Math.max(y0,q.y-pz*4*u*(1-u));if(i&&i<n-1&&pz>0.3)q.x+=Math.sin(u*9)*0.06*pz;}
  h.pon(_lP,0.026);
}
const _lQ=Array.from({length:8},()=>new THREE.Vector3());
function linPiezasPinta(dt){
  const p=LIN.p,F=LIN_F,hecha=p.fase===F.hecha,viva=p.abierta&&p.fase>F.espera&&!p.cortada||p.fase===F.espera&&p.abierta,luz=LIN.luzT>=0,H=LIN_.hueco;
  // la palanca y los focos
  const cor=p.cortada&&p.fase<F.luz;LIN.pal=(LIN.pal??0)+((cor?1.25:0)-(LIN.pal??0))*Math.min(1,14*dt);LINP.pal.rotation.z=-LIN.pal;
  const par=0.75+0.25*Math.sin(LIN.t*7);for(const f of LINP.foco){const on=viva&&!hecha;f.b.material.color.setHex(on?0xff3a22:luz||hecha?0x3a2a10:0x2a0a08);f.h.visible=on;if(on)f.h.scale.setScalar(1.1*f.k*par);}
  // los empalmes: sueltos cuelgan; mientras se unen se acercan; unidos, quedan en un nudo
  LINP.caja.forEach((c,i)=>{const ya=p.n>i,u=ya?1:p.un[i]||0,z=c.a.z;c.nudo.visible=ya;
    for(const [h,o,s] of [[c.L,c.a,-1],[c.R,c.b,1]]){for(let k=0;k<8;k++){const v=k/7;_lQ[k].set(lerp(o.x+s*v*0.05,lerp(o.x,c.q.x,v),u),lerp(o.y-v*v*0.42,o.y-0.02*Math.sin(v*3.1),u),z+Math.sin(v*3)*0.05*(1-u));}h.pon(_lQ,0.02);}});
  // las del tramo roto: en el suelo, en sus crucetas o en las manos de alguien
  const e=linTen(),K=e&&e.zm.K,quien=k=>{for(const [id,n] of p.at)if(n===k)return id===linYo()?CUERPO:otros.get(id)?.K||null;return null;},medio=quien(2),suyo=K&&e.ten.acc==="sostiene";
  const a=_lA.copy(linPunta(H,-1)),b=_lB.copy(linPunta(H,1)); // a al oriente, b al poniente
  // s: -1 la del oriente, 1 la del poniente. Suelta la sostiene él; amarrada pasa por su poste y le sobra una cola; empalmadas, las dos colas llegan al nudo del medio
  const va=(h,de,s)=>{
    const o=_lC,k=s<0?0:1,ya=p.fase>=F.decide,at=ya||p.pu[k]>=1,j=!at&&quien(k);
    if(ya)o.set(H.x-s*0.05,H.y+1.22,de.z);
    else if(at&&medio)linManoEn(medio,linLado(medio,s),o);
    else if(at)o.set(de.x+s*0.4,H.y+0.34,de.z);
    else if(j)linManoEn(j,linLado(j,s),o);
    else if(suyo){const k=s<0===linDer(e)?"t1":"t3",L=TEN_LOZA[1],q=TEN_ORI[k];K.h[k].localToWorld(o.set((k==="t1"?1:-1)*L[0]-q[0],L[1]-q[1],L[2]-q[2]));}
    else o.set(H.x-s*1.1,H.y+0.05,H.z+1.5);
    const ant=_lH[s<0?"a":"b"]||(_lH[s<0?"a":"b"]=o.clone());ant.lerp(o,1-Math.exp(-(j||medio||suyo&&!at?16:5)*dt));const d=de.distanceTo(ant);linCurva(h,de,ant,at?d*1.012:Math.max(suyo&&!j?7:2,d*1.01));};
  va(LINP.hilo.a,a,-1);va(LINP.hilo.b,b,1);
  LINP.nudo.visible=p.fase>=F.decide||p.pu[2]>0.75;LINP.nudo.position.set(H.x,H.y+1.22,a.z);if(medio){linManoEn(medio,"L",_lC);LINP.nudo.position.lerpVectors(_lC,linManoEn(medio,"R",_lD),0.5);}
  LINP.atado.forEach((o,k)=>o.visible=p.fase>=F.decide||p.pu[k]>=1);
  LINP.radio.visible=p.fase>=F.decide;LINP.led.visible=p.oida||LIN.t%1.4<0.5;
  // con la línea viva, las puntas chispean
  if(viva&&!paused&&(LIN.chispa-=dt)<0){LIN.chispa=0.25+Math.random()*0.9;const L=p.fase===F.une||p.fase===F.espera?[LIN_.empalmes[Math.min(1,p.n)],1.05]:[H,0.3],q=L[0];if(Math.hypot(st.x-q.x,st.z-q.z)<45){const o=q===H?_lH.a:linPunta(q,-1);puff(o.x,o.y-(q===H?0:0.4),o.z,6,0xcfeaff,3,2.4,12,0.22,CHISPA);linOye("chispa",o,0.5);}}
}
const linLado=(K,s)=>{const w=linManoEn(K,"L",_lD).x;return w>linManoEn(K,"R",_lD).x===s<0?"L":"R";},_lD=new THREE.Vector3(); // la mano que queda de ese lado
const linDer=e=>{const K=e.zm.K;return K.h.t1.getWorldPosition(_lD).x>K.h.t3.getWorldPosition(_lD).x;};
// cuánto brilla El Tendido por la misión: null, lo de siempre (jefe-tendido-vista.js)
const linTenLuz=a=>a.fin||CFV.vk>=0&&CAZ.p.quien==="tendido"?a.acc==="sostiene"?0.6+0.7*(CFV.o?.cu||0):a.acc==="tendido"?0:null:a.acc==="tendido"?0:a.acc==="sostiene"?LIN.luzT>=0?3.2:LIN.p.cortada?0.12:1.1:a.acc==="duda"?0.08:LIN.p.fase===LIN_F.pelea&&LIN.p.cortada?0.14:null;

/* ---- un cuadro (lo llama el bucle) ---- */
function updLinea(dt){
  if(!started||!LIN_ON)return;
  const p=LIN.p,F=LIN_F,metro=enMetro(players[0]);
  if(!enRed&&!paused){
    linAbre(p,EV.e,ciclo.alijo);for(const e of linPaso(p,dt,players)){if(e.t==="hecha")linPaga(ciclo.alijo,e.id);linSuceso(e);}lineaDon(ciclo.alijo,p);
  }
  if(p.noche!==LIN.noche){LIN.noche=p.noche;if(p.noche)CICLO.sincroniza(LIN_.hora,1);else CICLO.suelta(LIN_.hora);} // en red, el servidor hace lo mismo con el suyo (linHora)
  if(!paused){LIN.t+=dt;if(LIN.luzT>=0&&(LIN.luzT+=dt)>LIN_.luz+1)LIN.luzT=-1;}
  if(p.abierta&&!LIN.abrio&&RUBEN_RADIO.inicio<=0){LIN.abrio=true;rubenAsigna();}
  const M=LIN.mano; // mantener la tecla: al soltarla, o al alejarse, se avisa
  if(M&&(paused||useCur!==M.u||!(keys.KeyE||gpPrev[12]))){LIN.mano=null;linHace("suelta");}
  else if(M&&(LIN.manda-=dt)<=0){LIN.manda=0.4;linHace(M.que,M.dato);}
  linPoses(dt);linMaipu(LIN.luzT);
  if(metro){if(!LINP.horario&&p.fase===F.hecha)linHorario();if(LINP.horario)LINP.horario.visible=p.fase===F.hecha;return;}
  const cerca=Math.hypot(st.x+30,st.z+76)<170;if(!LINP.g){if(!cerca)return;linArma();}
  LINP.g.visible=cerca;linNachoPinta(dt);if(!cerca)return;
  linPiezasPinta(dt);
  if(p.at.get(linYo())<2&&!st.inmovil)st.shake=Math.max(st.shake,0.025); // el cable tira
  if(p.abierta&&!p.cortada&&p.fase>F.espera&&p.fase<F.luz&&(LIN.tono-=dt)<0){LIN.tono=1;const q=st.y>6?LIN_.empalmes[Math.min(1,p.n)]:LIN_.interruptor;linOye("zumbido",q,0.35,{d:1.1});}
}
