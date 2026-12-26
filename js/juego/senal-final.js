/* Metrorunners · js/juego/senal-final.js — la última escena de «Señal», en PM-01: arriba se oyó a Kim, Rubén tenía la radio apagada, y la sala decide si se lo cuenta.
     cuenta   se queda callado, pide que se lo repitan, y vuelve a él la esperanza que ya mató a su gente. Se queda pegado a la radio, llamándola, y así queda para siempre
     calla    guarda las cosas de Kim en su casillero, mientras el que lo sabe lo mira. Así queda: cerrado, y él descansando
   La elección se guarda (dice, senal.js). Aquí solo se ve y se oye; nada de esto cambia premios.
   Solo navegador. Script clásico: va después de senal-vista.js. Sus posturas entran por RUBEN.pose (ruben-vista.js) y la puerta del casillero por kimAbierto (kim-vista.js). */
"use strict";
const SEN_CUENTA={cuenta:["CONTÁRSELO","Fue ella. Él tiene derecho a saberlo."],calla:["NO DECIR NADA","Por buscarla ya mandó a morir a los suyos. Puede volver a hacerlo."]};
// [quién, qué dice, s de silencio después]. "TÚ": lo que se le cuenta
const SEN_DIALOGO={
  cuenta:[["R","¿Pasó algo allá arriba? Yo tenía esto apagado.",0],["TÚ","Se reporta Kim Balacera... ¿Hay alguien ahí?...",3.4],["R","Repítemelo. Palabra por palabra.",0.4],["TÚ","Se reporta Kim Balacera... ¿Hay alguien ahí?... Hablo desde la estación...",2],
    ["R","¿Cuál? ¿Qué estación?... Ya. Se cortó.",0.6],["R","Balacera. Dijo Balacera. Esa es mi cabra.",1],["R","Y yo la andaba buscando para darle un descanso.",1.4],["R","Hay que mandar a alguien. A los mejores que... No. No. Primero la llamo.",1.6],
    ["R","Kim. Kim, soy yo. Te habla PM-01. Contesta, hija.",3],["R","Aguanta un poco más.",2]],
  calla:[["R","¿Pasó algo allá arriba? Yo tenía esto apagado.",3.6],["R","Ya... Nada. Mejor así. De allá arriba nunca llegó nada bueno.",0.6],["R","Hoy me senté un rato y me quedé dormido. Hace cuatro meses que no me pasaba.",0.8],["R","Voy a guardar lo de ella. No lo voy a botar. Lo guardo no más, para que descanse.",2.6],
    ["R","Mañana partimos por las habitaciones, que se llueven. Hay harto que hacer aquí.",1.6],["R","Ya, Kim. Buenas noches.",3]]};
const SEN_LLAMA=["Kim, te habla PM-01. Contesta.","Estoy escuchando, hija. Tómate tu tiempo.","Kim. Soy yo. No apago esto.","Aguanta un poco más."];
// a qué segundo va cada frase, y al final cuándo termina
const SEN_DT=Object.fromEntries(SEN_DICE.map(k=>{let t=1;const R=CONFIG.radio;return[k,SEN_DIALOGO[k].map(q=>{const a=t;t+=q[1].length/R.letras+clamp(q[1].length/R.lectura,R.minimo,R.maximo)+0.4+q[2];return a;}).concat(t)];}));
const SFI={t:-1,k:"",r:0,c:0,g:0,llama:20,toma:0}; // t: s de la escena, -1 no hay · r: cuánto está sobre la radio · c: cuánto está frente al casillero · g: cuánto cerró la puerta
const SEN_VA={cuenta:SEN_DT.cuenta[7]+2.2,calla:SEN_DT.calla[3]+0.6},SEN_CIERRA=SEN_DT.calla[5]-0.6; // cuándo se vuelve hacia la radio o hacia el casillero · cuándo cierra la puerta
const senHecha=k=>SEN.p.fase===SEN_F.hecha&&SEN.p.dice===k;
const senCerro=()=>senHecha("calla")&&(SFI.t<0||SFI.t>SEN_CIERRA); // el casillero de Kim quedó cerrado
function senFinEmpezar(){Object.assign(SFI,{t:-1,k:"",r:senHecha("cuenta")?1:0,c:0,llama:20,toma:0});}
function senFinal(k){RADIO.cola=[];Object.assign(SFI,{t:0,k,toma:0});}
const senCercaRuben=()=>enMetro(players[0])&&Math.hypot(st.x-CONFIG.ruben.x,st.z-CONFIG.ruben.z)<7;
// un cuadro (lo llama updSenal)
function senFinPaso(p,metro){
  senCuentaPanel(p,metro);const dt=SEN.dt,k=SFI.k;
  if(p.fase!==SEN_F.hecha){SFI.t=-1;return;}
  if(SFI.t>=0){
    const a=SFI.t,b=SFI.t+=dt,T=SEN_DT[k],L=SEN_DIALOGO[k];if(!dt)return;
    L.forEach((q,i)=>{if(a<T[i]&&b>=T[i])radio("",q[1],q[0]==="R"?"#ffcf8a":"#e8eef0",q[0]==="R"?"RUBÉN":"LE CUENTAS");});
    if(!SFI.toma&&b>0.6&&senCercaRuben()){SFI.toma=1;const R=RUBEN.raiz.position,y=R.y;reseToma("final",SEN_VA[k]-1.2,[[R.x-2.1,y+1.56,R.z+0.75],[R.x-1.35,y+1.5,R.z+0.5],[R.x,y+1.4,R.z]]);}
    if(SFI.toma<2&&b>SEN_VA[k]-0.2&&senCercaRuben()){SFI.toma=2;senUltima(k,T.at(-1)-SEN_VA[k]+3.5);}
    if(k==="calla"&&a<SEN_CIERRA&&b>=SEN_CIERRA&&metro){setTimeout(()=>sfx("cruje",{v:0.5}),200);setTimeout(()=>sfx("tapa",{v:0.6}),1700);}
    if(b>T.at(-1)+3.5){SFI.t=-1;donDice("El tren está listo y prendido. Cuando sepan a dónde, me avisan.");}
  }else if(p.dice==="cuenta"&&metro&&!paused&&senCercaRuben()&&!RADIO.va&&(SFI.llama-=dt)<=0){SFI.llama=70+Math.random()*50;radio("",SEN_LLAMA[Math.random()*SEN_LLAMA.length|0],"#ffcf8a","RUBÉN");}
}
// la última toma: él inclinado sobre la radio, y la cámara que se va; o por encima del hombro del que lo mira guardar
function senUltima(k,dura){
  const R=CONFIG.ruben,K=CONFIG.kim,y=K.y;
  if(k==="cuenta"){reseToma("final",dura,[[R.x-0.9,y+1.5,R.z+0.95],[R.x-2.6,y+1.75,R.z+2.3],[R.x+0.7,y+1.1,R.z-0.8]]);return;}
  let dx=K.x-0.6-st.x,dz=K.z-st.z;const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;const e=(a,l,h)=>[st.x-dx*a-dz*l,st.y+h,st.z-dz*a+dx*l];st.face=Math.atan2(-dx,-dz);
  reseToma("final",dura,[e(1.25,0.55,1.72),e(1.75,0.62,1.76),[K.x-0.5,y+1.3,K.z]]);
}

/* ---- el voto ---- */
const senCuentaEl=document.createElement("div");senCuentaEl.id="votoCuenta";senCuentaEl.className="votoSala";senCuentaEl.hidden=true;
senCuentaEl.innerHTML="<h3>¿LE CUENTAS A RUBÉN LO QUE SE OYÓ?</h3>"+SEN_DICE.map(k=>"<p><b></b><span>"+SEN_CUENTA[k][1]+"</span></p>").join("")+"<small></small>";stage.append(senCuentaEl);
const senCuentaTit=[...senCuentaEl.querySelectorAll("b")],senCuentaNota=senCuentaEl.querySelector("small");
function senCuentaPanel(p,metro){
  const ver=p.fase===SEN_F.cuenta&&metro&&Math.hypot(st.x-CONFIG.ruben.x,st.z-CONFIG.ruben.z)<5;if(senCuentaEl.hidden===ver)senCuentaEl.hidden=!ver;if(!ver)return;
  const V=[...p.votos.values()],n=enRed?red.jugadores.length:1;SEN_DICE.forEach((k,i)=>{const q=V.filter(v=>v===k).length;wT(senCuentaTit[i],SEN_CUENTA[k][0]+(n>1&&q?" · "+q:""));});
  wT(senCuentaNota,n<2?"SE DECIDE UNA SOLA VEZ":V.length?"VOTARON "+V.length+" DE "+n+" · "+Math.ceil(p.votoT)+" S":"VOTA TODA LA SALA · SI EMPATAN, DECIDE "+misNombre(red.jugadores[0].id));
}
function senFinInstalar(A){const R=CONFIG.ruben;A.push({x:R.x,y:R.y+0.3,z:R.z,r:SEN_.cuenta.r,height:2.2,propia:true,mision:true,txt:"CONTÁRSELO   ·   Q · NO DECIR NADA",si:()=>SEN.p.fase===SEN_F.cuenta,fn:()=>senHace("dice","cuenta"),alt:()=>senHace("dice","calla")});}

/* ---- el cuerpo de Rubén ---- la llama RUBEN.pose, después de rubenVerdad. Devuelve cuánto está dando pasos */
const _sfE=new THREE.Euler(0,0,0,"YXZ"),_sfQ=new THREE.Quaternion();
const senMano=(P,Q,p,e,k)=>{for(let i=0;i<3;i++)P[i]=lerp(P[i],p[i],k);Q.slerp(_sfQ.setFromEuler(_sfE.set(...e)),k);};
function rubenFinal(dt,R0,L0,qR,qL,cab,pe){
  const r=RUBEN.raiz,s=SFI.t,D=r.userData.casa||(r.userData.casa=[r.position.x,r.position.z,r.rotation.y]),va=(v,si,T)=>clamp(v+(si?dt:-dt)/T,0,1);
  SFI.r=va(SFI.r,senHecha("cuenta")&&(s<0||s>SEN_VA.cuenta),2.2);SFI.c=va(SFI.c,senHecha("calla")&&s>SEN_VA.calla,2.4);SFI.g=va(SFI.g,s>SEN_CIERRA,1.5);
  if(SFI.r<=0&&SFI.c<=0){if(SFI.mueve){r.position.x=D[0];r.position.z=D[1];r.rotation.y=D[2];SFI.mueve=false;}return 0;}
  SFI.mueve=true;const t=RUBEN.t;
  if(SFI.r>0){ // sobre la radio: una mano en el equipo, la otra en la mesa, y la cabeza encima del parlante
    const w=suave(SFI.r),k=clamp((w-0.4)/0.6,0,1),q=0.012*Math.sin(t*0.7);
    r.position.x=lerp(D[0],56.98,w);r.position.z=lerp(D[1],-53.84,w);r.rotation.y=lerp(D[2],0,w);
    senMano(L0,qL,[-0.2,0.93+q*0.3,-0.5],[1.45,0.15,0.1],k);senMano(R0,qR,[0.2,0.96,-0.44],[1.35,-0.1,-0.1],k);
    cab[0]=lerp(cab[0],-0.42+q,w);cab[1]=lerp(cab[1],0.14+0.05*Math.sin(t*0.23),w);cab[2]=lerp(cab[2],0.1,w);pe[0]=lerp(pe[0],-0.4+q,w);pe[1]=lerp(pe[1],0,w);return Math.sin(Math.PI*SFI.r);
  }
  // frente al casillero: guarda con la derecha, acompaña la puerta con la izquierda y la deja apoyada ahí
  const K=CONFIG.kim,w=suave(SFI.c),k=clamp((w-0.55)/0.45,0,1),g=suave(SFI.g),m=clamp(s-SEN_VA.calla-2.4,0,99),mete=(1-g)*suave(clamp(Math.sin(m*0.9)*1.6,0,1));
  r.position.x=lerp(D[0],K.x-0.8,w);r.position.z=lerp(D[1],K.z-0.12,w);r.rotation.y=lerp(D[2],1.5*Math.PI,w);
  senMano(L0,qL,[lerp(-0.4,-0.06,g),lerp(1.2,1.33,g),lerp(-0.42,-0.5,g)],[2.55,0,0.12],k);senMano(R0,qR,[lerp(0.24,0.1,mete),lerp(0.9,1.26,mete),lerp(-0.12,-0.5,mete)],[lerp(0.4,1.6,mete),0.1,0.05],k);
  cab[0]=lerp(cab[0],-0.2-0.22*g,w);cab[1]=lerp(cab[1],0.06*Math.sin(t*0.4),w);cab[2]=lerp(cab[2],0.05,w);pe[0]=lerp(pe[0],-0.1-0.08*g,w);pe[1]=lerp(pe[1],0.08,w);
  return Math.sin(Math.PI*SFI.c);
}
