/* Metrorunners · js/juego/filtro-plaza-vista.js — lo que se ve y se oye antes de encontrar a Elisa: las bengalas del portón, las de la plaza que El Sudario va apagando,
   el papel que se queda leyendo cuando se rinde y la lista de la Pame. También la postura de quien se le acerca a ella (la usa filtro-vista.js).
   Reglas en filtro-plaza.js. Atajos: ?mision=elisa-porton, elisa-plaza, elisa-lista. Solo navegador. Script clásico: va antes de filtro-vista.js. */
"use strict";
const FPV={beng:[],papel:null,hoja:null,hojaT:0,murT:2,murN:0,poses:new Map(),noche:false,t:0,polvo:0};
// los pacientes de la Pame, dónde los encontró y quién estuvo con ellos al final. La última es ella, y nadie la acompañó
const FPV_LISTA=[["Sra. Norma","la plaza","yo"],["Don Luis","Monumento","su hija"],["Un cabro. No supe","el Mercado","yo"],["Hna. Berta","Pajaritos","yo"],["El Nano","el Templo","yo"],["Pame","el Templo",""]];

/* ---- lo que pasó ---- true: era de aquí (filSuceso) */
function fpvSuceso(e){
  const L=FIL.g&&FIL.g.calle,nom=()=>enRed?misNombre(typeof e.j==="object"?e.j.id:e.j):"",en=(q,k,v=1)=>{const n=v*clamp(1.2-Math.hypot(st.x-q[0],st.z-q[1])/60,0,1);if(n>0.03)sfx(k,{v:n,en:{x:q[0],y:st.y,z:q[1]}});};
  switch(e.t){
    case"porton":rubenDice("el_porton",true);toast("APAGA LAS TRES BENGALAS DEL PORTÓN","#ffb347",true);return true;
    case"pisa":{const q=FPZ.porton.beng[e.n];en(q,"pisada",1);en(q,"gas",0.7);puff(q[0],0.35,q[1],16,0xff6a3a,2,1.6,12,0.3,CHISPA);puff(q[0],0.3,q[1],8,0x6a625c,1.4,0.9);
      if(e.ya){rubenDice("el_sigan",true);toast("SIGUE LAS OTRAS · VAN HACIA LA PLAZA","#e8dcc0");}conductorGuardar();return true;}
    case"sudario":rubenDice("el_dueno",true);toast("JUNTO A UNA BENGALA NO LLEGA LA NIEBLA, Y A ÉL SE LE VE EL CUERPO","#ffb48a",true);return true;
    case"apaga":{const q=FPZ_BENG[e.n];en(q,"mascaras",1.2);en(q,"gas",0.8);if(L)puff(q[0],groundYAt(q[0],q[1],0.6)+0.4,q[1],14,0x8d948a,2,1.4);if(Math.hypot(st.x-q[0],st.z-q[1])<30)toast("APAGÓ UNA BENGALA","#ffb347",true);return true;}
    case"prende":{const q=FPZ_BENG[e.n];en(q,"chispa",0.9);en(q,"gas",0.6);puff(q[0],groundYAt(q[0],q[1],0.6)+0.35,q[1],22,0xff7a4a,3,2.6,12,0.35,CHISPA);return true;}
    case"rinde":rubenDice("el_quieto",true);conductorGuardar();return true;
    case"lee":toast("TIENE UN PAPEL","#e8dcc0");return true;
    case"lista":{
      const mio=e.mio||enRed&&misMio(typeof e.j==="object"?e.j.id:e.j)===0;sfx("recoge");if(!mio)toast(nom()+" LE RECIBIÓ LA LISTA","#e8dcc0",true);
      if(Math.hypot(st.x-FPZ.lee.x,st.z-FPZ.lee.z)<30)fpvHoja(true);rubenDice("el_lista",true);toast("SIGUE LAS BENGALAS · EL MERCADO","#e8dcc0");conductorGuardar();return true;}
    case"brusco":if(FIL.e&&Math.hypot(FIL.e.x-st.x,FIL.e.z-st.z)<9){filRespira(1.5);toast("MÁS DESPACIO · ESPERA A QUE TE OIGA","#ffe2a8");}return true;
  }
  return false;
}

/* ---- lo que hay que usar ---- */
function fpvInstalar(uso){ // la llama filtroInstalar
  const S=FIL_P,pon=(x,z,r,si,txt,fn)=>USE.push({x,y:groundYAt(x,z,0.6)+0.3,z,r,height:2.4,propia:true,mision:true,txt,si:()=>FIL.p.abierta&&si(),fn});
  FPZ.porton.beng.forEach((q,i)=>pon(...q,FPZ.porton.pisa,()=>FIL.p.pl===S.porton&&!(FIL.p.pis&1<<i),"PISAR LA BENGALA",()=>filHace("pisa",i)));
  FPZ_BENG.forEach((q,i)=>pon(...q,FPZ.beng.prende,()=>FIL.p.pl===S.pelea&&!!(FIL.p.apag&1<<i),"PRENDER OTRA BENGALA",()=>filHace("prende",i)));
  pon(FPZ.lee.x,FPZ.lee.z,FPZ.lee.r,()=>FIL.p.pl===S.lista&&!!(enRed?FIL.p.listo:FIL.p.leT>=FPZ.lee.espera)&&!!fpvSud(),"RECIBIRLE EL PAPEL",()=>filHace("lista"));
}
const fpvSud=()=>enemies.find(e=>e.sud&&e.hp>0&&e.sud.acc==="lee")||null;

/* ---- la lista ---- una hoja de cuaderno, a un lado de la pantalla. Se va sola, o al alejarse */
function fpvHoja(si){
  if(!si){if(FPV.hoja)FPV.hoja.hidden=true;FPV.hojaT=0;return;}
  if(!FPV.hoja){
    const c=FPV.hoja=mkCanvas(620,760),k=c.getContext("2d"),R=aRand(2291);c.id="listaPame";
    c.style.cssText="position:absolute;right:5%;top:21%;height:60%;z-index:20;transform:rotate(1.6deg);filter:drop-shadow(0 .4em 1.2em #000a);pointer-events:none";
    k.fillStyle="#d3ccb4";k.fillRect(0,0,620,760);k.strokeStyle="#8fa3ad66";k.lineWidth=1.5;for(let y=128;y<740;y+=46){k.beginPath();k.moveTo(0,y);k.lineTo(620,y);k.stroke();}
    k.strokeStyle="#b5534a88";k.beginPath();k.moveTo(66,0);k.lineTo(66,760);k.stroke();
    const t=(s,x,y,n,col="#1f2a3c",an=500)=>{k.save();k.translate(x+R()*3,y+R()*4);k.rotate((R()-0.5)*0.025);k.fillStyle=col;k.font="600 "+n+"px 'Segoe Print','Bradley Hand','Ink Free','Comic Sans MS',cursive";let m=n;while(k.measureText(s).width>an&&m>14)k.font=k.font.replace(m+"px",--m+"px");k.fillText(s,0,0);k.restore();};
    t("Que nadie se vaya solo",84,72,42);t("quién",84,120,21,"#5b6470");t("dónde",300,120,21,"#5b6470",180);t("con quién",490,120,21,"#5b6470",110);
    FPV_LISTA.forEach(([a,b,n],i)=>{const y=172+i*92;t(a,84,y,32,undefined,196);t(b,300,y,29,undefined,200);if(n)t(n,490,y,29,"#1f2a3c",112);});
    k.strokeStyle="#1f2a3c";k.lineWidth=3;k.beginPath();k.moveTo(512,640);k.lineTo(584,637);k.stroke();
    for(let i=0;i<9;i++){k.fillStyle="rgba(78,66,44,"+(0.06+R()*0.12)+")";k.beginPath();k.arc(R()*620,R()*760,20+R()*80,0,6.283);k.fill();}
    stage.append(c);
  }
  FPV.hoja.hidden=false;FPV.hojaT=16;
}

/* ---- El Sudario leyendo ---- el papel va entre sus manos; las máscaras lo repiten en voz baja */
const _fA=new THREE.Vector3(),_fB=new THREE.Vector3(),FPV_DICE=["La señora Norma, conmigo. Don Luis, con su hija.","El cabro del Mercado... ¿cómo te llamabas?","El Nano, conmigo. El Nano, conmigo.","¿Quién falta? Dime tu nombre."];
function fpvLee(dt){
  const e=fpvSud(),K=e&&e.zm.K;if(!K){if(FPV.papel)FPV.papel.visible=false;return;}
  if(!FPV.papel){const c=mkCanvas(128,160),k=c.getContext("2d");k.fillStyle="#cfc8b0";k.fillRect(0,0,128,160);k.fillStyle="#2a3346";for(let i=0;i<9;i++)k.fillRect(14,18+i*15,40+((i*37)%50),3);
    FPV.papel=new THREE.Mesh(new THREE.PlaneGeometry(0.62,0.78),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide,roughness:0.95,emissive:0x26282a,emissiveIntensity:0.6}));scene.add(FPV.papel);}
  const P=FPV.papel;P.visible=e.sud.t>1.2;K.h.wrL.getWorldPosition(_fA);K.h.wrR.getWorldPosition(_fB);P.position.lerpVectors(_fA,_fB,0.5);P.position.y+=0.35;P.rotation.set(-0.55+0.05*Math.sin(FPV.t*1.3),e.g.rotation.y,0.04*Math.sin(FPV.t*2.1),"YXZ");
  const d=Math.hypot(st.x-e.x,st.z-e.z);if(!paused&&d<26&&(FPV.murT-=dt)<0){FPV.murT=5.5;sfx("mascaras",{v:0.8,sale:FPV.murN%2,en:e});radio("",FPV_DICE[FPV.murN++%FPV_DICE.length],"#a9b2ac","LAS MÁSCARAS");}
}

/* ---- quien se le acerca a Elisa ---- baja el arma, abre la mano libre y se toca el filtro para que ella lo oiga ---- */
function fpvPoses(dt){
  const p=FIL.p,e=FIL.e,Q=new Map(),mete=(K,s,y)=>{if(K&&s&&!s.inmovil&&Math.hypot(s.x-e.x,s.z-e.z)<FIL_.calma.r&&Math.hypot(s.vx||0,s.vz||0)<FIL_.calma.quieto)Q.set(K,s);};
  if(e&&(p.fase===FIL_F.abajo&&p.hay&&!p.traba||p.fase===FIL_F.decide)){mete(CUERPO,st);for(const o of otros.values())mete(o.K,{...o.s,x:o.pos.x,z:o.pos.z});}
  for(const K of Q.keys()){
    let m=FPV.poses.get(K);if(!m||K.gesto!==m){if(K.gesto)continue;FPV.poses.set(K,m=K.gesto={para:true,w:0,P:{}});}
    const c=p.fase===FIL_F.decide?1:p.calma,s=Math.sin(FPV.t*1.15),r=0.025*s;m.w=Math.min(1,m.w+dt*1.6);K.libre=true;
    m.P={spRX:-0.06-0.08*c+r,chRX:-0.04+r*1.4,hdRX:-0.06-0.1*c,hdRZ:-0.08*c,shLX:0.95+0.1*c+r,elL:1.95,shLZ:0.34,shRX:0.28+0.3*c,elR:0.5-0.2*c,shRZ:0.26-0.06*c};
  }
  for(const [K,m] of FPV.poses)if(!Q.has(K)){if(K.gesto!==m){FPV.poses.delete(K);continue;}m.w-=dt*2.5;if(m.w<=0){K.gesto=null;K.libre=false;FPV.poses.delete(K);}}
}

/* ---- un cuadro ---- lo llama updFiltro */
function updFiltroPlaza(dt){
  const p=FIL.p,S=FIL_P;if(!paused)FPV.t+=dt;
  if(p.noche!==FPV.noche){FPV.noche=p.noche;if(p.noche)CICLO.sincroniza(FPZ.hora,1);else CICLO.suelta(FPZ.hora);} // en red, el servidor hace lo mismo con el suyo (misHora)
  if(FPV.hojaT>0&&((FPV.hojaT-=dt)<=0||enMetro(players[0])||Math.hypot(st.x-FPZ.lee.x,st.z-FPZ.lee.z)>34))fpvHoja(false);
  if(!p.abierta||enMetro(players[0])){for(const b of FPV.beng)b.visible=false;if(FPV.papel)FPV.papel.visible=false;return;}
  if(!FPV.beng.length)FPZ.porton.beng.forEach(([x,z])=>FPV.beng.push(filBengala(x,z,groundYAt(x,z,0.6)+0.01,1,[x+3,z-10])));
  FPV.beng.forEach((b,i)=>{const on=p.pl===S.porton&&!(p.pis&1<<i);b.visible=p.fase<FIL_F.vuelve;b.children.forEach((c,k)=>{if(k)c.visible=on;});if(on){const u=b.userData,q=u.k*(0.9+0.14*Math.sin(FPV.t*17+u.f)*Math.sin(FPV.t*11.3+u.f));u.l.scale.set(q,q,1);}});
  fpvLee(dt);
}
// las de la plaza: cuáles están apagadas, y durante la pelea arden más
const FPV_I=FPZ_BENG.map(q=>FIL_RASTRO.indexOf(q));
function fpvPinta(b,i){
  const p=FIL.p,n=FPV_I.indexOf(i);if(n<0)return;const u=b.userData,off=p.pl===FIL_P.pelea&&!!(p.apag&1<<n);u.l.visible=!off;
  if(p.pl===FIL_P.pelea&&!off)u.l.scale.multiplyScalar(2.1);
  if(!u.halo){u.halo=glow(0xff6a3a,FPZ.beng.r*2,FPZ.beng.r*2,0.16);u.halo.position.y=1;u.col=columnaLuz(0xff6a3a,0.14,7,0.35);b.add(u.halo,u.col);}u.halo.visible=u.col.visible=p.pl===FIL_P.pelea&&!off;
}
// la luz prestada del mapa: la bengala encendida más cercana, en la calle
function fpvLuz(){
  const p=FIL.p;if(p.pl>FIL_P.lista)return null;const L=p.pl===FIL_P.porton?FPZ.porton.beng.filter((q,i)=>!(p.pis&1<<i)):p.pl===FIL_P.pelea?FPZ_BENG.filter((q,i)=>!(p.apag&1<<i)):FPZ_BENG;
  let m=34,r=null;for(const q of L){const d=Math.hypot(q[0]-st.x,q[1]-st.z);if(d<m){m=d;r=q;}}
  return r&&{x:r[0],y:groundYAt(r[0],r[1],0.6)+0.5,z:r[1],k:0.7};
}
