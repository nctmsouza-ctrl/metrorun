/* Metrorunners · js/juego/senal-vista.js — «Señal» en pantalla: el anillo de Millaray, el cable de Ariel desde la explanada hasta el mirador del Templo, su antena a medio conectar, la señal que se oye cortada,
   Kim por la radio, lo que cambia en la calle de la vuelta según lo decidido antes, la carga del tren y las credenciales en el gancho vacío. Reglas en senal.js; la última escena, en senal-final.js; atajos en CON_PRUEBA.
   Kim no alcanza a decir dónde está: la estación final no está decidida. El tren queda listo y no parte.
   Quien sostiene la antena tira de un tensor de cable. Cuando lo suelta, la antena sigue de pie y prendida: no lo necesitaba.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const SEN={p:nuevaSenal(),g:null,mano:null,manda:0,fase:-1,abrio:false,caidas:0,cart:false,lleno:false,pide:0,pita:0,eli:null,luz:false,poses:new Map(),t:0,viento:0,Q:new Map(),anT:0};
senMis=()=>({torre:AVZ.a,conductor:CON.p,estanque:EV.e,filtro:FIL.p});
// por dónde sube el cable: [x, y, z], de la explanada al mirador por los dos caracoles
const SEN_CABLE=[
  [-715,-0.7,30],[-746.2,-1,30],[-751,1.1,30],[-759,1.1,30],[-763.8,2.8,30],[-777.2,2.8,30],[-779.6,2.8,31.4],[-780.6,2.8,31.4],[-782.6,2.8,33.2],[-782.6,2.8,40.4],[-782,2.8,41.4],[-780.4,2.8,41.4],[-779.4,3.5,40.4],[-778.6,3.9,40.4],[-778.2,4.2,40.6],[-777.8,4.4,41],[-777.8,4.6,41.4],[-777.8,5.1,42],[-778.4,5.3,42.6],[-779.4,6,42.6],[-780,6.4,42],[-780,6.9,41],[-779.6,7.3,40.6],[-779.4,7.3,40.4],
  [-778.4,8,40.4],[-777.8,8.2,41],[-777.8,8.9,42],[-778.6,9.3,42.6],[-779.4,9.8,42.6],[-779.8,10.2,42.2],[-780,10.2,42],[-780,10.9,41],[-779.8,10.9,40.8],[-779.4,11.3,40.4],[-778.8,11.5,40.4],[-778.4,11.8,40.4],[-777.8,12.2,41],[-777.8,12.2,41.2],[-777.8,12.7,41.8],[-777.8,12.7,42.2],[-778.2,13.1,42.6],[-778.4,13.1,42.8],[-779.4,13.8,42.6],[-779.6,13.8,42.4],[-779.8,14.1,42.2],[-780,13.8,42],[-780.4,13.8,41.6],[-781.8,13.8,41.6],
  [-782.2,13.8,41.2],[-782.2,13.8,36.8],[-781.6,13.8,35.8],[-781.6,13.8,23.8],[-782.2,13.8,22.6],[-782.2,13.8,18.8],[-782,13.8,18.6],[-780.4,13.8,18.6],[-779.4,14.5,19.6],[-778.4,15.1,19.6],[-777.8,15.4,19],[-777.8,16.1,18],[-778.4,16.3,17.4],[-779.4,17,17.4],[-780,17.4,18],[-780,17.9,19],[-779.4,18.3,19.6],[-778.4,19,19.6],[-777.8,19.2,19],[-777.8,19.9,18],[-778.4,20.3,17.4],[-779.4,20.8,17.4],[-779.8,21.2,17.8],[-780,21.2,18],
  [-780,21.9,19],[-779.4,22.1,19.6],[-778.4,22.8,19.6],[-777.8,23.2,19],[-777.8,23.7,18],[-778.2,24.1,17.6],[-778.4,24.1,17.4],[-779.4,24.8,17.4],[-780,25,18],[-780,25.7,19],[-779.4,26.1,19.6],[-778.4,26.6,19.6],[-778.2,26.6,19.4],[-778,27,19.2],[-777.8,27,19],[-777.8,27.7,18],[-778.4,27.9,17.4],[-779.4,28.6,17.4],[-780,28.9,18],[-780,29.5,19],[-779.6,29.8,19.4],[-779.4,29.8,19.6],[-778.4,30.6,19.6],[-777.8,30.7,19],
  [-777.8,31.5,18],[-778.4,31.8,17.4],[-779.4,32.4,17.4],[-779.8,32.7,17.8],[-780,32.7,18],[-780,33.4,19],[-779.4,33.6,19.6],[-778.4,34.3,19.6],[-777.8,34.7,19],[-777.8,35.2,18],[-778.2,35.6,17.6],[-778.4,35.6,17.4],[-779.4,36.3,17.4],[-780,36.5,18],[-780,37.2,19],[-779.4,37.6,19.6],[-778.4,38.1,19.6],[-778,38.5,19.2],[-777.8,38.5,19],[-777.8,39.2,18],[-778,39.2,17.8],[-778.4,39.6,17.4],[-779,39.8,17.4],[-779.4,40.1,17.4],
  [-780,40.5,18],[-780,40.8,18.6],[-780,40.8,19],[-779.6,41.4,19.4],[-779.4,41.4,19.6],[-778.4,42.1,19.6],[-778.2,42.1,19.4],[-777.8,42.5,19],[-777.8,42.6,18.4],[-777.8,43,18],[-778.4,43.4,17.4],[-779.4,43.9,17.4],[-779.8,44.3,17.8],[-780,44.3,18],[-780,45,19],[-779.8,45,19.2],[-779.4,45.3,19.6],[-778.8,45.5,19.6],[-778.4,45.9,19.6],[-777.8,46.2,19],[-777.8,46.8,18],[-778.2,47.1,17.6],[-778.4,47.1,17.4],[-779.4,47.9,17.4],
  [-779.6,47.9,17.6],[-780,48.2,18],[-780,48.4,18.6],[-780,48.8,19],[-779.4,49.1,19.6],[-778.4,49.7,19.6],[-778,50,19.2],[-777.8,50,19],[-777.8,50.4,18.2],[-777.8,50.7,18],[-778,50.7,17.8],[-778.4,51.1,17.4],[-779,51.3,17.4],[-779.6,51.8,17.6],[-780,52,18.2],[-780,52.6,19],[-779.6,52.9,19.4],[-779.4,52.9,19.6],[-778.4,53.6,19.6],[-778.2,53.6,19.4],[-777.8,54,19],[-777.8,54.2,18.4],[-777.8,54.5,18],[-778.4,54.9,17.4],
  [-779.4,55.4,17.4],[-779.8,55.8,17.8],[-780,55.8,18],[-780,56.5,19],[-779.8,56.5,19.2],[-779.4,56.9,19.6],[-778.8,57.1,19.6],[-778.4,57.4,19.6],[-777.8,57.8,19],[-777.8,58.3,18],[-778.2,58.7,17.6],[-778.4,58.7,17.4],[-779.4,59.4,17.4],[-780.4,59.4,18.4],[-781.8,59.4,18.4],[-783.8,59.4,20.2],[-783.8,59.6,23],[-783.8,59.4,23.2],[-783.8,59.4,29.6],[-783.6,59.4,29.8]];

function senalEmpezar(){ // la llama conductorEmpezar, después de lo de Elisa
  if(!enRed)senLimpia(SEN.p);const q=conPide();
  SEN.p=MISR.senal=q?conPruebaSenal(q)||nuevaSenal():nuevaSenal(!redAjena()&&!jefePide()?GS.load()?.senal:null);
  if(q&&SEN_PRUEBAS.includes(q)&&!enRed)Object.assign(AVZ.a,{fase:2,vencido:true,luz:conPruebaLuz(q)});
  Object.assign(SEN,{mano:null,fase:-1,abrio:false,caidas:0,cart:false,lleno:false,anT:99});senFinEmpezar();
}
const SEN_PRUEBAS=CON_PRUEBAS.filter(q=>q.startsWith("senal"));
function senHace(que,dato){
  if(enRed){misionPide("senal",que,dato);return;}
  const r=senUsar(SEN.p,players[0],que,dato);if(r)senSuceso({...r,mio:true});
}
function senRed(r){const p=SEN.p,{votos,va,caidas,man,...q}=r;Object.assign(p,q);if(q.fase>SEN_F.novia&&SEN.fase===SEN_F.novia)SEN.anT=Math.min(SEN.anT,0);p.manos=new Map(man.map(id=>[misMio(id),1]));p.votos=new Map(votos.map(([id,k])=>[misMio(id),k]));p.va=new Set(va.map(misMio));p.hui.caidas=new Map(caidas.map(([id,n])=>[misMio(id),n]));}
const senMia=()=>SEN.p.va.has(players[0].id);

/* ---- lo que pasó ---- */
const SEN_ROTA="...ahí?... repi... ¿quién es...?";
function senSuceso(e){
  const p=SEN.p,D=(k,ya)=>rubenDice("se_"+k,ya);
  switch(e.t){
    case"llega":D("cable");conductorGuardar();break;
    case"enciende":sfx("chispa",{v:0.8});D("enciende",true);break;
    case"nota":D("nota",true);break;
    case"novia":SEN.anT=0;setTimeout(()=>{if(SEN.p.fase===SEN_F.sube)D("novia",true);},9000);conductorGuardar();break;
    case"anillo":sfx("recoge");if(e.mio)toast("ES EL ANILLO QUE LE DISTE A MILLARAY","#ffe2a8",true);D("anillo",true);if(TRM_.on)setTimeout(()=>{if(SEN.p.fase===SEN_F.sube)D("vuelvan");},14000);conductorGuardar();break;
    case"despierta":D("despierta",true);break;
    case"porton":setTimeout(()=>D("porton",true),4000);conductorGuardar();break;
    case"kim":senKim();conductorGuardar();break;
    case"salio":senSuena();break;
    case"pide":if(e.n===1)senEco();else D("mas"+e.n,true);break;
    case"senal":senTermina(e.fin);conductorGuardar();break;
    case"manada":D("manada");break;
    case"alguien":if(SEN_.vuelta.corre)D("alguien",true);break;
    case"marca":if(SEN_.vuelta.corre)D("marca",true);break;
    case"agua":sfx("chapoteo",{v:0.9});D("agua",true);break;
    case"topos":if(e.mio){flashK=1;sfx("clang");}break;
    case"adentro":if(!e.mio&&enRed)toast(misNombre(e.j)+" LLEGÓ","#9dffc9",true);break;
    case"llegan":D("llegan",true);conductorGuardar();break;
    case"voto":if(enRed&&!e.mio){if(e.primero)toast(misNombre(e.j)+" YA VOTÓ · VOTA "+(SEN_VOTO[e.id]?"JUNTO AL TREN":"JUNTO A RUBÉN"),"#ffe2a8",true);}else if(enRed)toast("VOTASTE · "+(SEN_VOTO[e.id]?SEN_VOTO[e.id][0]:SEN_CUENTA[e.id][0]),"#9dffc9",true);break;
    case"sube":{sfx("clang");const Q=e.id==="remedios"?["mecanico","Si se les para a medio camino, golpeen la bomba dos veces. Es lo que haría yo."]:["medica","Entonces que nadie se enferme. Les anoto las dosis en un papel."];
      if(oficioEsta(Q[0]))oficioDice(Q[0],Q[1]);D("cuelga",true);conductorGuardar();break;}
    case"cuelga":sfx("recoge");if(e.primera)D(p.fin==="agota"?"colgo_agota":"colgo",true);if(!e.mio&&enRed)toast(misNombre(e.j)+" COLGÓ SU CREDENCIAL","#e8dcc0",true);conductorGuardar();break;
    case"hecha":addXP(enRed?e.xp||0:SEN_.xp);senFinal(e.id);conductorGuardar();break;
  }
  if(INT.g?.tabPinta)introNotas();
}
// la señal: una voz que entra y se corta. No dice dónde está
function senSuena(){
  if(enMetro(players[0]))return;
  [0,420,700,1500,1900,2600].forEach((ms,i)=>setTimeout(()=>{_noiseBurst(0.25+0.1*(i%3),1500+i*240,"bandpass",2.2,0.09,900);tone(320+60*(i%4),250+40*i,0.16,"sawtooth",0.012);},ms));
  introRadio(SEN_ROTA,"#cfe8d8","SEÑAL");setTimeout(()=>{if(SEN.p.agu>0)rubenDice("se_salio",true);},4300);
}
// lo que contesta es la orden vieja de Rubén, que todavía anda dando vueltas
function senEco(){
  if(enMetro(players[0]))return;[0,600,1300,2300].forEach((ms,i)=>setTimeout(()=>_noiseBurst(0.35,1300+i*160,"bandpass",2.4,0.08,800),ms));
  radio("","...un poco más... aguanta un poco más... un poco más...","#c9b48a","SEÑAL");
}
// él ya apagó la suya: esto lo oye solo el que está arriba. Aquí se dice su nombre por primera vez desde afuera, y se corta antes del lugar
const SEN_KIM=[[1.9,"Se reporta Kim Balacera..."],[6.1,"¿Hay alguien ahí?..."],[9.9,"Hablo desde la estación..."]],SEN_KIM_T=12.4;
function senKim(){
  if(enMetro(players[0]))return;const R=v=>_noiseBurst(0.3+0.2*v,1300+500*v,"bandpass",2.2,0.05+0.05*v,800),en=(s,f)=>setTimeout(f,s*1000);
  RADIO.cola.length=0;RADIO.va=null;[0,0.26,0.9,1.5].forEach((s,i)=>en(s,()=>{R(1-i*0.2);tone(420-40*i,300,0.12,"sawtooth",0.01);}));
  for(const [s,x] of SEN_KIM)en(s,()=>radio("",x,"#cfe8d8","SEÑAL"));for(let s=2.8;s<SEN_KIM_T;s+=1.4)en(s,()=>R(0.2));
  en(SEN_KIM_T,()=>{if(RADIO.va?.quien==="SEÑAL")radioAbrir(null);sfx("chispa",{v:0.6});[0,0.09,0.24].forEach((s,i)=>en(s,()=>R(1.2-i*0.4)));}); // y ahí se corta
  en(SEN_KIM_T+4,()=>{if(senCorre())toast("RUBÉN TENÍA LA RADIO APAGADA · ÉL NO LA OYÓ","#cfe8d8",true);});
}
// se acaba el pito y queda el viento; recién después habla Rubén
function senTermina(fin){
  // lo que alcanzó a pedir y no se ha oído, ya no se oye: en cuanto la sueltan se queda callado
  RADIO.cola=RADIO.cola.filter(q=>q.quien!=="RUBÉN"&&q.quien!=="SEÑAL");if(RADIO.va&&(RADIO.va.quien==="RUBÉN"||RADIO.va.quien==="SEÑAL"))radioAbrir(null);
  if(enMetro(players[0]))return;
  if(fin==="agota"){const A=SEN_.antena;sfxEn("chispa",A,90,1.4);audEn(A,90,v=>_noiseBurst(0.7,700,"lowpass",0.9,0.16*v,90));puff(A.x-0.55,A.y+0.4,A.z-0.35,26,0xffc070,4,4,9,0.5,CHISPA);puff(A.x-0.55,A.y+0.5,A.z-0.35,14,0x3a3632,0.8,1.6,-0.4,2.4);}
  else sfxEn("cruje",SEN_.antena,60,0.7);
  setTimeout(()=>{if(senCorre())rubenDice("se_"+(fin||"suelta"),true);},2200);
}

/* ---- quien la sostiene ---- echado hacia atrás, tirando del tensor con las dos manos. Con la señal ya afuera se le van los brazos y las piernas ---- */
function senPostura(k,t){
  const s=Math.sin,tr=(0.008+0.05*k)*s(t*29)+(0.006+0.03*k)*s(t*18.3),b=0.025*s(t*(2+1.6*k)),tira=0.05*s(t*0.9);
  return{spRX:0.16+tira-0.2*k+b,chRX:0.1-0.14*k+b,hdRX:0.12-0.5*k*k,hdRY:0.12*s(t*0.5)*(1-k),shLX:1.32-0.2*k+tr,shRX:1.18-0.2*k-tr,elL:0.5+0.35*k+tr,elR:0.72+0.35*k-tr,shLZ:0.2,shRZ:-0.2,thLX:0.42+0.1*k,knL:0.3+0.3*k+tr,thRX:-0.2,knR:0.22+0.3*k-tr};
}
function senPoses(p){
  const Q=new Map(),k=clamp(p.agu/SEN_.aguanta.dura,0,1),dt=SEN.dt;
  if(p.fase===SEN_F.conecta&&p.hay)for(const id of p.manos.keys()){const yo=id===0||id===players[0].id,o=yo?null:otros.get(id),K=yo?CUERPO:o&&o.K;if(K)Q.set(K,yo?st:o.s);}
  for(const [K,s] of Q){let m=SEN.poses.get(K);if(!m||K.gesto!==m)SEN.poses.set(K,m=K.gesto={para:true,w:0,P:{}});m.s=s;m.w=Math.min(1,m.w+dt*3.5);m.P=senPostura(k,SEN.t);K.libre=true;}
  for(const [K,m] of SEN.poses)if(!Q.has(K)){if(K.gesto!==m){SEN.poses.delete(K);continue;}m.w-=dt*(p.fase===SEN_F.corre?1.1:4);if(m.w<=0){K.gesto=null;K.libre=false;SEN.poses.delete(K);}} // al soltarla de verdad, baja los brazos despacio
  // de cara a la antena (senDespues): solo se gira el dibujo, la vista y las teclas siguen donde estaban
  SEN.Q=Q;
}
// después de animar los cuerpos (bucle.js)
function senDespues(){
  const G=SEN.g;if(!G||!G.templo||!G.templo.visible)return;
  for(const [K,m] of SEN.poses){if(K===CUERPO&&FP||!m.s)continue;const P=K.player,A=SEN_.antena;let d=Math.atan2(P.position.x-A.x,P.position.z-A.z)-P.rotation.y;d-=Math.round(d/6.2832)*6.2832;P.rotation.y+=d*suave(m.w);}
  senTensores(SEN.p,SEN.Q);
}
// los tensores: de la punta del mástil a las manos; sin nadie, cae al suelo
const _seA=new THREE.Vector3(),_seB=new THREE.Vector3(),_seP=Array.from({length:12},()=>new THREE.Vector3());
function senTensores(p,Q){
  const G=SEN.g,A=SEN_.antena,L=[...Q];if(!G.tensor){G.tensor=[0,1,2].map(()=>{const h=tenHilo(12,0x23272a,false,6);h.fin=new THREE.Vector3(A.x+1.3,A.y+0.03,A.z+0.5);G.templo.add(h);return h;});}
  G.mastil.updateWorldMatrix(true,false);_seA.set(0,1.6,0).applyMatrix4(G.mastil.matrixWorld);
  G.tensor.forEach((h,i)=>{
    h.visible=!!L[i]||i===0;if(!h.visible)return;let fl=0;
    if(L[i]){const [K]=L[i];if(K===CUERPO&&FP){const y=cam.yaw;_seB.set(st.x-Math.sin(y)*0.4+Math.cos(y)*0.1,st.y+0.85,st.z-Math.cos(y)*0.4-Math.sin(y)*0.1);}
      else{_seB.set(0,0,0);for(const a of [K.armL,K.armR]){a.wr.updateWorldMatrix(true,false);_seB.add(_seP[0].setFromMatrixPosition(a.wr.matrixWorld));}_seB.multiplyScalar(0.5);}h.fin.lerp(_seB,1-Math.exp(-18*SEN.dt));}
    else{h.fin.lerp(_seB.set(A.x+1.3,A.y+0.03,A.z+0.5),1-Math.exp(-3*SEN.dt));fl=1;}
    for(let k=0;k<12;k++){const u=k/11,q=_seP[k].lerpVectors(_seA,h.fin,u);if(fl){q.x-=0.75*Math.sin(u*3.1416);q.y=Math.max(A.y+0.03,q.y-1.1*Math.sin(u*3.1416));}}
    h.pon(_seP,0.012);
  });
}

/* ---- el voto ---- */
const SEN_VOTO={remedios:["LOS REMEDIOS","El vagón queda de enfermería: PM-01 cura más, frena la infección y trae a los caídos con el doble de vida."],herramientas:["LAS HERRAMIENTAS","El vagón queda de taller: en PM-01 un arma rota rinde una vez y media al reparar otra."]};
const senVoto=document.createElement("div");senVoto.id="votoTren";senVoto.className="votoSala";senVoto.hidden=true;
senVoto.innerHTML="<h3>¿QUÉ SE SUBE AL TREN?</h3>"+SEN_LADOS.map(k=>"<p><b></b><span>"+SEN_VOTO[k][1]+"</span></p>").join("")+"<small></small>";stage.append(senVoto);
const senVotoTit=[...senVoto.querySelectorAll("b")],senVotoNota=senVoto.querySelector("small");
function senVotoPanel(metro){
  const p=SEN.p,ver=p.fase===SEN_F.carga&&metro&&Math.hypot(st.x-SEN_.tren.x,st.z-SEN_.tren.z)<7&&Math.abs(st.y-SEN_.tren.y)<3;
  if(senVoto.hidden===ver)senVoto.hidden=!ver;if(!ver)return;
  const V=[...p.votos.values()],n=enRed?red.jugadores.length:1;
  SEN_LADOS.forEach((k,i)=>{const q=V.filter(v=>v===k).length;wT(senVotoTit[i],SEN_VOTO[k][0]+(n>1&&q?" · "+q:""));});
  wT(senVotoNota,n<2?"SE DECIDE UNA SOLA VEZ":V.length?"VOTARON "+V.length+" DE "+n+" · "+Math.ceil(p.votoT)+" S":"VOTA TODA LA SALA · SI EMPATAN, DECIDE "+misNombre(red.jugadores[0].id));
}

/* ---- lo que se usa ---- */
function senalInstalar(){ // una vez, al crear las escenas
  if(!TUNEL.on)return;
  SEN.g={};const A=escenas.get("metro-pm01").interactables,p=()=>SEN.p,F=SEN_F,yo=()=>players[0],Q=SEN_.antena,m={x:Q.x,y:Q.y+0.3,z:Q.z,r:Q.r,height:2.4,propia:true,txt:"",
    si:()=>{const s=p();if(!s.abierta||s.fase!==F.conecta||!senListo(s))return false;m.txt=s.agu>0?"MANTENER · SOSTENER LA ANTENA":"MANTENER · SOSTENER LA CONEXIÓN · "+Math.round(s.carga*100)+" %";return true;},fn:()=>{SEN.mano=m;SEN.manda=0;}};
  USE.push(m);
  const an={x:0,y:-99,z:0,r:SEN_.novia.toma,height:2.2,propia:true,txt:"RECOGER EL ANILLO",si:()=>{const a=p().ani;if(!Array.isArray(a)||p().fase<F.sube||SEN.anT<SEN_.novia.ceniza)return false;an.x=a[0];an.y=a[1]+0.3;an.z=a[2];return true;},fn:()=>senHace("anillo")};USE.push(an);
  USE.push({x:SEN_MOCHILA[0],y:Q.y+0.3,z:SEN_MOCHILA[1],r:1.9,height:2.2,propia:true,txt:"SACAR EL CARTUCHO DE LA MOCHILA DE ARIEL",si:()=>p().abierta&&p().fase<=F.corre&&!SEN.cart&&ciclo.on&&ciclo.aire.cartucho.seg<filtroLleno()-30,
    fn:()=>{SEN.cart=true;ciclo.aire.cartucho.seg=Math.max(ciclo.aire.cartucho.seg,filtroLleno());ciclo.aire.ahogo=0;sfx("filtro");toast("FILTRO LLENO","#83ffd7",true);}});
  const T=SEN_.topos,b=senEn(T.entra,T.lado);USE.push({x:b.x,y:b.y+0.3,z:b.z,r:T.r,height:2.4,propia:true,txt:"BAJAR POR LA SALIDA DE LOS TOPOS",si:()=>p().fase===F.corre&&senCalle().topos==="cambio",fn:()=>senHace("topos")});
  A.push({...SEN_.tren,y:SEN_.tren.y+0.3,height:2.4,propia:true,txt:"SUBIR LOS REMEDIOS   ·   Q · LAS HERRAMIENTAS",si:()=>p().fase===F.carga,fn:()=>senHace("voto","remedios"),alt:()=>senHace("voto","herramientas")});
  senFinInstalar(A);
  // gana sobre «ver las credenciales»: el punto va con uno
  const c={x:0,y:0,z:0,r:2,height:2.5,propia:true,txt:"COLGAR TU CREDENCIAL",fn:()=>senHace("cuelga"),si:()=>{const s=p(),t=INT_.tablero;if(s.fase<F.cuelga||s.cred.length>=SEN_.credenciales||esSobreviviente(prog.voc)||Math.hypot(st.x-t.x,st.z-t.z)>2||s.cred.some(q=>q[0]===senMiNombre()&&q[1]===prog.voc))return false;c.x=st.x;c.y=st.y;c.z=st.z;return true;}};A.push(c);
}
const senMiNombre=()=>String((enRed?red.jugadores.find(j=>j.id===red.id)?.nombre:prog.nombre)||"RUNNER").slice(0,20);

/* ---- lo que dejó Ariel ---- */
const SEN_MOCHILA=[-786.6,27.4],senCaja=(g,w,h,d,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(cajaBisel(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=true;g.add(o);return o;},senTubo=(g,r,h,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;g.add(o);return o;};
function senArma(){ // la primera vez que alguien anda cerca
  const G=SEN.g,g=G.templo=new THREE.Group(),A=SEN_.antena,nar=conMat(0xc8641e),fi=conMat(0x6b7072),neg=conMat(0x1c1e20),tela=conMat(0x4a4f3a);
  // el cable, tramo a tramo por el suelo y las escaleras
  const L=SEN_CABLE,mm=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018,0.018,1,6),nar,L.length-1),a=new THREE.Vector3(),b=new THREE.Vector3(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),M=new THREE.Matrix4(),s=new THREE.Vector3();
  for(let i=1;i<L.length;i++){a.set(...L[i-1]);b.set(...L[i]);s.copy(a).add(b).multiplyScalar(0.5);b.sub(a);const l=b.length()||0.01;mm.setMatrixAt(i-1,M.compose(s,q.setFromUnitVectors(Y,b.divideScalar(l)),new THREE.Vector3(1,l+0.02,1)));}
  mm.computeBoundingSphere();g.add(mm);
  // carretes y herramientas donde fue parando: la entrada, el coro y el torreón
  const carrete=(x,y,z,n)=>{const c=new THREE.Group();for(const d of [-0.16,0.16])senTubo(c,0.26,0.03,conMat(0x8a6f48),d,0.26,0,0,Math.PI/2);senTubo(c,0.08+0.12*n,0.29,nar,0,0.26,0,0,Math.PI/2);c.position.set(x,y,z);c.rotation.y=x;g.add(c);};
  carrete(-778.2,2.75,32.6,0.9);carrete(-781,13.75,38.6,0.5);carrete(-783,59.38,24.6,0.15);
  const caja=(x,y,z,r)=>{const c=new THREE.Group();senCaja(c,0.46,0.2,0.24,conMat(0x8a2b22),0,0.1,0);senCaja(c,0.3,0.03,0.05,fi,0,0.24,0);for(const [dx,dz,rr] of [[0.4,0.1,0.4],[0.5,-0.08,1.2],[-0.38,0.16,2.1]])senCaja(c,0.24,0.02,0.035,fi,dx,0.012,dz,rr);c.position.set(x,y,z);c.rotation.y=r;g.add(c);};
  caja(-781.2,13.76,33.4,0.7);caja(-782.4,59.38,29.4,2.2);
  // su mochila, el cartucho que no alcanzó a usar y el saco
  const mo=new THREE.Group();senCaja(mo,0.36,0.46,0.2,tela,0,0.23,0);senCaja(mo,0.28,0.2,0.08,tela,0,0.18,0.13);senTubo(mo,0.07,0.34,conMat(0x2b3a2c),0,0.53,0,0,Math.PI/2);G.cart=senTubo(mo,0.055,0.09,conMat(0xc9a24a),0.3,0.055,0.1,Math.PI/2);mo.position.set(SEN_MOCHILA[0],59.36,SEN_MOCHILA[1]);mo.rotation.y=0.9;g.add(mo);
  // la antena: un trípode con su mástil, echada hasta que alguien la levanta; y la caja de radio con el cable suelto
  const base=new THREE.Group();for(let i=0;i<3;i++){const p=senTubo(base,0.018,0.95,fi,Math.cos(i*2.09)*0.22,0.42,Math.sin(i*2.09)*0.22);p.rotation.set(Math.sin(i*2.09)*0.5,0,-Math.cos(i*2.09)*0.5);p.rotation.z*=-1;p.rotation.x*=-1;}base.position.set(A.x,A.y,A.z);g.add(base);
  const mas=G.mastil=new THREE.Group();senTubo(mas,0.022,1.7,fi,0,0.85,0);const y=new THREE.Group();senTubo(y,0.014,1.5,fi,0,0,0,0,Math.PI/2);[0.62,0.56,0.5,0.45,0.41,0.38].forEach((w,i)=>senTubo(y,0.008,w,fi,-0.7+i*0.28,0.02,0,Math.PI/2));y.position.y=1.66;mas.add(y);mas.position.set(A.x,A.y+0.75,A.z);g.add(mas);
  const ra=new THREE.Group();senCaja(ra,0.44,0.3,0.3,neg,0,0.15,0);senCaja(ra,0.4,0.02,0.26,fi,0,0.31,0);G.led=new THREE.MeshBasicMaterial({color:0x3a1008});for(let i=0;i<3;i++)senCaja(ra,0.03,0.03,0.01,G.led,-0.12+i*0.07,0.22,0.153);ra.position.set(A.x-0.55,A.y,A.z-0.35);ra.rotation.y=-0.5;g.add(ra);
  const suelta=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-783.6,59.42,29.8),new THREE.Vector3(-783.95,59.4,30.3),new THREE.Vector3(-783.5,59.4,30.6),new THREE.Vector3(A.x-0.5,59.55,A.z-0.5)]),20,0.018,6),nar);g.add(suelta);
  G.halo=glow(0x6bffb0,1.2,1.2,0.8);G.halo.position.set(A.x,A.y+2.45,A.z);G.halo.visible=false;g.add(G.halo);scene.add(g);
}

// el anillo de Millaray, donde quedó cuando ella se hizo ceniza
function senAnillo(p,metro,t){
  const G=SEN.g,a=Array.isArray(p.ani)?p.ani:null;SEN.anT+=SEN.dt;let g=G.anillo;const ver=!!a&&!metro&&SEN.anT>SEN_.novia.ceniza;
  if(!g){if(!ver)return;g=G.anillo=new THREE.Group();const o=new THREE.Mesh(new THREE.TorusGeometry(0.034,0.0065,10,30),new THREE.MeshStandardMaterial({color:0xffc65a,roughness:0.2,metalness:0.55,emissive:0x8a5200,emissiveIntensity:0.9})),d=new THREE.Mesh(new THREE.OctahedronGeometry(0.013,1),new THREE.MeshStandardMaterial({color:0xf4fbff,roughness:0.05,emissive:0xbfd6e6,emissiveIntensity:0.7}));
    d.position.y=0.044;o.add(d);o.rotation.x=-1.25;o.position.y=0.028;o.castShadow=true;const h=G.anHalo=glow(0xffd08a,0.5,0.5,0.6);h.position.y=0.08;g.add(o,h,columnaLuz(0xffd08a,0.05,5,0.22));scene.add(g);}
  g.visible=ver;if(!ver)return;g.position.set(a[0],a[1],a[2]);G.anHalo.material.opacity=0.45+0.25*Math.sin(t*1.6);
}

/* ---- la calle de la vuelta ---- */
// flechas que pintó Ariel de vuelta a PM-01: por la última que se pasó se vuelve al caer
function senFlechas(){
  const c=mkCanvas(256,256),k=c.getContext("2d"),R=aRand(616);k.strokeStyle="#ffb45a";k.lineCap=k.lineJoin="round";k.shadowColor="#ff9a3a";k.shadowBlur=14;
  for(const [w,o] of [[34,1],[18,0.5]]){k.lineWidth=w;k.globalAlpha=o;k.beginPath();k.moveTo(34,132);k.quadraticCurveTo(110,116,204,128);k.moveTo(150,66);k.lineTo(216,128);k.lineTo(146,192);k.stroke();}
  k.shadowBlur=0;for(let i=0;i<46;i++){k.globalAlpha=0.2+R()*0.5;k.fillStyle="#ffb45a";k.beginPath();k.arc(20+R()*220,30+R()*200,1+R()*3,0,6.3);k.fill();}k.globalAlpha=0.8;for(const [x,l] of [[80,50],[140,34],[190,62]])k.fillRect(x,136,4,l);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),geo=new THREE.PlaneGeometry(2.4,2.4).rotateX(-Math.PI/2);
  for(const u of INT_TRAMO){const q=senEn(u),o=new THREE.Mesh(geo,m);o.position.set(q.x,q.y+0.03,q.z);o.rotation.y=-q.a;g.add(o);}
  g.visible=false;scene.add(g);return g;
}
function senCalleArma(){
  const G=SEN.g,g=n=>{const o=new THREE.Group();o.visible=false;scene.add(o);G[n]=o;return o;},fi=conMat(0x4b4f50),luz=c=>new THREE.MeshBasicMaterial({color:c});G.calle=true;G.flechas=senFlechas();
  // luz en Pajaritos: focos provisorios a los dos lados del último tramo
  const a=g("focos"),L=SEN_.luz;G.focosL=[];
  for(let u=L.de,i=0;u<L.a;u+=L.cada,i++){const q=senEn(u,i%2?1:-1);senTubo(a,0.05,4.6,fi,q.x,q.y+2.3,q.z);senCaja(a,0.5,0.16,0.34,fi,q.x,q.y+4.6,q.z,-q.a);senCaja(a,0.42,0.03,0.28,luz(0xffe6bc),q.x,q.y+4.5,q.z,-q.a);const h=glow(0xffd9a0,3,2.4,0.55);h.position.set(q.x,q.y+4.45,q.z);a.add(h);const l={x:q.x,y:q.y+4.2,z:q.z,col:0xffd9a0,k:0.95,off:true};LS.push(l);G.focosL.push(l);}
  // luz en la torre: el compresor de la vereda vuelve a andar
  const c=g("comp"),q=senEn(SEN_.aire.u,SEN_.aire.lado),m=new THREE.Mesh(...(hasModel("prop_compresor")?muebleGLB("prop_compresor"):[new THREE.BoxGeometry(1,0.8,0.65).translate(0,0.4,0),conMat(0x8a6a2c)]));m.castShadow=true;const h=glow(0x5dffa0,1.1,1.1,0.9);h.position.set(0.3,0.95,0.2);c.add(m,h,columnaLuz(0x5dffa0,0.2,8,0.35));c.position.set(q.x,q.y,q.z);c.rotation.y=-q.a;
  // Los Topos: una salida de ventilación con la tapa abierta y luz adentro; o cerrada con cadena y a oscuras
  const T=SEN_.topos,boca=(n,u,l,ab)=>{const o=g(n),e=senEn(u,l);senCaja(o,1.7,0.35,1.7,conMat(0x6c6963),0,0.17,0);senCaja(o,1.3,0.02,1.3,ab?luz(0x5a3a14):conMat(0x101213),0,0.355,0);const t=senCaja(o,1.36,0.06,1.36,fi,0,0.4,0);
    if(ab){t.position.set(0,0.95,-0.72);t.rotation.x=Math.PI/2-0.15;const h=glow(0xffb050,2.2,1.6,0.7);h.position.y=0.6;o.add(h);}else for(const r of [0.78,-0.78])senCaja(o,1.75,0.05,0.07,conMat(0x7d8284),0,0.45,0,r);o.position.set(e.x,e.y,e.z);o.rotation.y=-e.a+Math.PI/2;};
  boca("topoA",T.entra,T.lado,true);boca("topoB",T.sale,T.lado*0.6+0.3,true);boca("topoX",T.entra,T.lado,false);
  // el agua que se mandó a La Colonia, corriendo por la calle
  const w=g("agua"),P=[],mo=new THREE.Object3D();for(let u=SEN_.agua.de-8;u<SEN_.agua.a;u+=5)P.push(senEn(u+2.5));const im=G.aguaM=new THREE.InstancedMesh(new THREE.PlaneGeometry(5.3,12.5).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x1d3a38,roughness:0.06,metalness:0.2,transparent:true,opacity:0.72,depthWrite:false}),P.length);
  P.forEach((e,i)=>{mo.position.set(e.x,e.y+0.045,e.z);mo.rotation.y=-e.a;mo.updateMatrix();im.setMatrixAt(i,mo.matrix);});im.computeBoundingSphere();w.add(im);
  // si detuvieron a Elisa: sus bengalas gastadas, sin luz
  const E=SEN_.elisa;G.gastadas=[-30,-14,2,17,33].map((d,i)=>{const e=senEn(E.u+d,(i%2?0.3:-0.35)),n=senEn(E.u+d+10),b=filBengala(e.x,e.z,e.y+0.01,0,[n.x,n.z]);b.userData.l.visible=false;b.visible=false;return b;});
}
function senCalleVe(p,t){
  const G=SEN.g,C=senCalle(),corre=p.fase===SEN_F.corre,ve=(k,v)=>{if(G[k].visible!==v)G[k].visible=v;};
  ve("flechas",corre);ve("comp",C.luz==="torre");ve("agua",C.agua==="grieta");ve("topoA",C.topos==="cambio");ve("topoB",C.topos==="cambio");ve("topoX",C.topos==="quita");ve("focos",C.luz==="avenida");
  for(const b of G.gastadas)b.visible=C.elisa==="parar";
  if(G.focosOn!==(C.luz==="avenida")){G.focosOn=C.luz==="avenida";for(const l of G.focosL)l.off=!G.focosOn;}
  if(G.agua.visible)G.aguaM.material.opacity=0.7+0.05*Math.sin(t*1.7);
}
// Elisa: parada en medio de la calle, y después se corre a prender una al lado libre. Es el mismo cuerpo de «El filtro prestado», solo dibujo
function senElisa(p,dt){
  const E=SEN_.elisa,ver=p.fase===SEN_F.corre&&p.eli>0&&senCalle().elisa==="ir";let e=SEN.eli;
  if(!ver||p.eli===3&&e&&Math.hypot(e.x-st.x,e.z-st.z)>45){if(e){filBorra(e);SEN.eli=null;if(SEN.luz)INT_LUZ.on=SEN.luz=false;}SEN.ido=ver;return;}
  if(!e){if(SEN.ido)return;const q=senEn(E.u);e=SEN.eli={x:q.x,y:q.y,z:q.z,g:{visible:true,rotation:{y:introYaw(q.a+Math.PI)}},zm:{},acc:"mira",t:0};}
  if(p.eli<2)SEN.ido=false;
  const q=senEn(E.u+5,E.lado),dx=q.x-e.x,dz=q.z-e.z,d=Math.hypot(dx,dz);
  if(p.eli>=2&&d>0.3){const v=Math.min(d,3.6*dt);e.x+=dx/d*v;e.z+=dz/d*v;e.y=groundYAt(e.x,e.z,0.5);e.acc="ronda";e.g.rotation.y=introYaw(Math.atan2(dz,dx));}
  else if(p.eli>=2){e.acc="prende";if(!e.marca){e.marca=true;const n=senEn(E.u+20,E.lado),b=SEN.g.marca;if(b)scene.remove(b);SEN.g.marca=filBengala(q.x+0.4,q.z,q.y+0.01,1,[n.x,n.z]);sfx("chispa",{v:0.5});}}
  else e.g.rotation.y=introYaw(Math.atan2(st.z-e.z,st.x-e.x));
  filAnima(e,dt);const B=e.zm.beng;if(B&&Math.hypot(e.x-st.x,e.z-st.z)<40){SEN.luz=true;Object.assign(INT_LUZ,{on:true,x:B.position.x,y:B.position.y+0.35,z:B.position.z,k:0.8});}
}
// en la vuelta: el aire que se acaba devuelve a la última flecha, como caer
function senCorro(p,dt){
  const a=ciclo.aire,n=p.hui.caidas.get(players[0].id)||0,Q=SEN_.aire;
  if(n>SEN.caidas){const abajo=p.fase===SEN_F.corre,F=SEN_F;SEN.caidas=n;a.ahogo=0;if(a.cartucho.seg<SEN_AIRE)a.cartucho.seg=SEN_AIRE;const u=introVa_m(st.x,st.z);cam.yaw=abajo?introYaw(introEn(u).a):st.y>40?SEN_.vuelve.giro:SEN_.portal.giro;flashK=1;toast(abajo?u>5?"OTRA VEZ DESDE LA ÚLTIMA FLECHA":"OTRA VEZ DESDE LA PUERTA DEL TEMPLO":p.fase===F.novia?"OTRA VEZ DESDE LA PUERTA · ELLA SE REHIZO UN POCO":p.fase===F.porton?"OTRA VEZ DESDE EL CARACOL · SE REHIZO UN POCO":"OTRA VEZ, SIGUE EL CABLE NARANJO","#ffb347",true);}
  if(p.fase!==SEN_F.corre||!senMia())return;
  if(a.ahogo>0&&a.ahogo<4&&(SEN.pide-=dt)<=0){SEN.pide=1.2;a.ahogo=Math.max(a.ahogo,2.5);if(enRed)misionPide("senal","aire");else senCae(players[0]);}
  if(!SEN.lleno&&senCalle().luz==="torre"){const q=senEn(Q.u,Q.lado);if(Math.hypot(st.x-q.x,st.z-q.z)<Q.r){SEN.lleno=true;a.cartucho.seg=Math.max(a.cartucho.seg,filtroLleno());a.ahogo=0;sfx("filtro");toast("FILTRO LLENO","#83ffd7",true);}}
}
const SEN_AIRE=90; // s con que se vuelve a intentar

/* ---- la carga del tren ---- las dos esperan en el andén; la elegida va amarrada arriba del primer coche */
function senCargas(){
  const G=SEN.g,S=escenas.metroScene,T=SEN_.tren,bl=conMat(0xd8d6cc),ve=conMat(0x2f6a4c),ro=conMat(0x9c2f22),fi=conMat(0x6b7072),am=conMat(0xb98a2a),ne=conMat(0x24272a),ma=conMat(0x7a5d3a);
  const A=new THREE.Group(),B=new THREE.Group();
  for(const [x,y,z,w,h] of [[-0.42,0.2,-0.5,0.6,0.4],[-0.42,0.58,-0.48,0.52,0.34],[0.28,0.22,-0.55,0.55,0.44]]){senCaja(A,w,h,0.42,bl,x,y,z);senCaja(A,0.2,0.06,0.012,ro,x,y,z+0.215);senCaja(A,0.06,0.2,0.012,ro,x,y,z+0.216);}
  for(const x of [-0.5,-0.24]){senTubo(A,0.1,0.95,ve,x,0.1,0.35,Math.PI/2);}senCaja(A,0.55,0.05,1.7,bl,0.35,0.2,0.65);for(const x of [0.06,0.64])senTubo(A,0.018,1.95,fi,x,0.2,0.65,Math.PI/2);
  senCaja(B,0.95,0.5,0.5,ro,-0.2,0.25,-0.5);for(const y of [0.14,0.28,0.42])senCaja(B,0.85,0.02,0.012,fi,-0.2,y,-0.245);senCaja(B,0.5,0.45,0.42,am,0.25,0.225,0.35);senCaja(B,0.3,0.06,0.3,ne,0.25,0.48,0.35);senCaja(B,0.22,0.16,0.36,fi,-0.2,0.58,-0.5);
  for(const x of [-0.5,-0.28])senTubo(B,0.1,1,x<-0.4?ve:am,x,0.1,0.6,Math.PI/2);senCaja(B,0.4,0.2,1.5,ma,0.62,0.1,0.2);
  A.traverse(o=>o.castShadow=true);G.cargas={remedios:A,herramientas:B};G.amarra=new THREE.Group();for(const z of [-0.5,0.45])senCaja(G.amarra,2.1,0.04,0.06,ne,0,0.72,z);S.add(A,B);
}
function senCargaVe(p,metro){
  const G=SEN.g;if(!metro||p.fase<SEN_F.carga){if(G.cargas)for(const k in G.cargas)G.cargas[k].visible=false;return;}
  if(!G.cargas)senCargas();const T=SEN_.tren,tr=CON.g.tren;
  SEN_LADOS.forEach((k,i)=>{const g=G.cargas[k];g.visible=p.lleva!==k||tr.visible;
    if(p.lleva===k){g.position.set(tr.position.x,tr.position.y+3.42,tr.position.z-1.5);g.rotation.y=0;}else{g.position.set(T.x-0.2,T.y,T.z+(i?1.9:-1.9));g.rotation.y=i?0.12:-0.1;}});
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updSenal(dt){
  const G=SEN.g;if(!started||!G)return;
  const p=SEN.p,F=SEN_F,metro=enMetro(players[0]),t=performance.now()/1000;SEN.dt=paused?0:dt;SEN.t+=SEN.dt;
  if(!enRed&&!paused){senAbre(p,FIL.p,CON.p);for(const e of senPaso(p,dt,players))senSuceso({...e,mio:!e.j||e.j===players[0]});}
  if(p.abierta&&!SEN.abrio&&RUBEN_RADIO.inicio<=0){SEN.abrio=true;rubenAsigna();}
  if(SEN.fase!==p.fase){SEN.fase=p.fase;if(p.fase===F.corre){SEN.lleno=false;SEN.pide=0;SEN.caidas=p.hui.caidas.get(players[0].id)||0;}if(p.fase===F.sube)SEN.caidas=p.hui.caidas.get(players[0].id)||0;}
  const M=SEN.mano;
  if(M&&(paused||useCur!==M||!(keys.KeyE||gpPrev[12]))){SEN.mano=null;senHace("suelta");}
  else if(M&&(SEN.manda-=dt)<=0){SEN.manda=0.4;senHace("liga");}
  senVotoPanel(metro);senCargaVe(p,metro);senPoses(p);senAnillo(p,metro,t);senFinPaso(p,metro);
  if(!p.abierta&&!G.templo)return;
  const cerca=!metro&&senZona(st);
  if(cerca&&!G.templo)senArma();
  if(G.templo){
    G.templo.visible=!metro&&p.abierta&&st.x<-640;
    if(G.templo.visible){ // echada; se endereza con la conexión, y queda prendida
      const quem=p.fin==="agota"&&p.fase>=F.corre,on=!quem&&(p.fase>=F.corre||p.agu>0),k=on||quem?1:p.fase===F.conecta?clamp(0.35+p.carga,0,1):p.carga*0.6;G.mastil.rotation.z+=((1-k)*0.95-G.mastil.rotation.z)*Math.min(1,3*dt);const vi=p.agu>0?0.02+0.03*p.agu/SEN_.aguanta.dura:p.hay?0.012:0.004;G.mastil.rotation.x=vi*Math.sin(t*2.7)+vi*0.4*Math.sin(t*11);G.mastil.rotation.y=on?0:0.02*Math.sin(t*9)*(p.hay?1:0);
      const b=on||p.hay&&t%0.5<0.3;G.led.color.setHex(on?0x5dffa0:b?0xffb347:0x3a1008);G.halo.visible=on||p.hay;G.halo.material.opacity=on?0.6+0.3*Math.sin(t*3):0.35+0.5*p.carga;G.cart.visible=!SEN.cart;
      if(cerca&&st.y>50&&!paused&&(SEN.viento-=dt)<=0){SEN.viento=2.2+Math.random()*1.6;_noiseBurst(2.6,260+Math.random()*160,"bandpass",0.8,0.05,140);}
      if(p.hay&&!paused&&p.agu>0&&(st.shake||0)<0.05)st.shake=0.02+0.05*p.agu/SEN_.aguanta.dura;
      if(p.hay&&!paused&&(SEN.pita-=dt)<=0){SEN.pita=lerp(1.1,0.3,p.carga);audEn(SEN_.antena,40,v=>{tone(560+500*p.carga,560+520*p.carga,0.07,"sine",0.035*v);if(Math.random()<0.4)_noiseBurst(0.2,1900,"bandpass",2,0.035*v,1200);});}
    }
  }
  if(metro){if(G.calle)senCalleVe({...p,fase:-1},t);senElisa(p,dt);return;}
  if(p.abierta&&!G.calle)senCalleArma();
  if(G.calle)senCalleVe(p,t);
  if(!paused)senElisa(p,dt);
  if(senViva())senCorro(p,dt);
}
