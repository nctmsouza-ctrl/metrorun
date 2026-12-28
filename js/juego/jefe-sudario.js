/* Metrorunners · js/juego/jefe-sudario.js — reglas del SUDARIO, abominación que ronda la Plaza de Maipú solo de noche.
   Hay uno por mundo: aparece al oscurecer lejos de los jugadores y al amanecer se hunde en su niebla. Corre igual jugando solo y en el servidor
   (allá dentro de redEnMundo). Números en CONFIG.jefeSudario, aquí abajo; cuerpo y sonido en jefe-sudario-vista.js; poses en jefe-sudario-anim.js.
   niebla   a su alrededor el filtro se gasta ×3 y la linterna casi no alumbra. Cada máscara que le arrancan a balazos la achica
   mano     recoge el brazo 1 s, agarra a 12 m y arrastra bajo el sudario. Lo suelta un compañero pegándole a los bracitos del pecho, o el atleta saltando
   coro     las máscaras inhalan (el pecho se abre: ahí el daño es ×3) y gritan en abanico: alto, se pasa deslizándose; bajo, saltando
   dedos    los dos brazos barren todo a su alrededor: se salta
   lágrimas desde la fase 2, el coro llora sobre cada jugador (racimo): separarse. En la primera, solo al que está más lejos de lo que alcanza el grito. En la fase 3 el coro a veces grita dos veces, una alta y una baja
   Al volver a salir, desde la fase 2, su niebla quema el suelo (jefe-fases.js).
   Todo se anuncia antes. Las marcas son funciones de ZA: en red cada navegador las repite.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ---- El Sudario, abominación que ronda la Plaza de noche (js/juego/jefe-sudario.js). Segundos, metros y radianes; los daños son a nivel 1 ---- */
CONFIG.jefeSudario={ nombre: "EL SUDARIO", noche: 0.75, plaza: { x0: 34, x1: 414, z0: -214, z1: -36 }, margen: 40, lejos: 70, // noche: de 0 (día) a 1; lejos: a cuánto de los jugadores aparece
    vida: 7400, vidaPorJugador: 0.75, nivelMin: 4, xpMul: 3, radio: 1.5, blanco: 2.5, alto: 9.8, pisa: 2.2, vel: 2.7, giro: 0.9, arranque: 2.2, // blanco: radio al que le llegan los tiros
    dano: { plastico: 0.5, pecho: 1, fauces: 3.5, cuerpo: 0.85, bracitos: 1, mascara: 1, fuego: 1 }, mascaraVida: 0.016, sueltaVida: 0.012, // partes de su vida: lo que aguanta una máscara y lo que hay que pegarle a los bracitos
    niebla: { base: 3.5, porMascara: 0.65, aire: 3, aireTraga: 14, densidad: 0.05, linterna: 0.08 },
    salta: { cada: 15, lejos: 24, disuelve: 1.5, oculto: 1.9, surge: 1.5, cerca: 9, separa: 14 }, nace: 3.4, seva: 2.8, pausa: [0.6, 1.4], recupera: 1, tras: { mano: 1.3, grita: 1.2, gira: 1.1, traga: 1.2 }, duele: 1.1, terco: 3,
    mano: { llega: 12, minimo: 3.5, ancho: 1.5, aviso: 0.86, dano: 10, arrastra: 0.9, traga: 3.6, danoTraga: 5, lanza: 13, sube: 6 },
    coro: { alcance: 26, aviso: 1.28, dura: 1.6, abre: 2.4, dano: 26 }, dedos: { radio: 9, aviso: 0.82, dura: 1, salta: 0.9, dano: 22, empuje: 10 },
    pruebaEn: { x: 150, y: 0.05, z: -70 }, pruebaSale: { x: 168, z: -84 } }; // ?jefe=sudario
const SUD=CONFIG.jefeSudario,SUD_MASC=10;
const SUD_ACC=["anda","nace","disuelve","oculto","surge","recoge","arrastra","traga","inhala","grita","barre","gira","recupera","duele","seva","lee"]; // lee: rendido, en «El filtro prestado» (filtro-plaza.js) · por la red viaja el número
const SUD_SOLO={}; // lo que en red guarda cada sala (w.sud): {ya: ya salió esta noche, t}
const sudarioVivo=()=>enemies.find(e=>e.sud&&e.hp>0)||null;
const sudHundido=a=>a.acc==="oculto"||a.acc==="disuelve"&&a.t>SUD.salta.disuelve*0.6;
const sudMascaras=a=>{let n=0;for(let i=0;i<SUD_MASC;i++)if(a.masc&1<<i)n++;return n;};
const sudRadio=a=>a.acc==="oculto"?SUD.niebla.base:SUD.niebla.base+SUD.niebla.porMascara*sudMascaras(a);
// cuántas veces más filtro se gasta en ese punto (aire.js)
function sudarioAire(x,y,z){
  for(const e of enemies){
    if(!e.sud||!(e.hp>0)||y>SUD.alto)continue;
    const d=Math.hypot(e.x-x,e.z-z),a=e.sud;
    if(a.acc==="traga"&&d<2&&a.preso)return SUD.niebla.aireTraga;
    if(d<sudRadio(a))return fpzLuz(x,z)?1:SUD.niebla.aire; // junto a una bengala de Elisa se puede respirar
  }
  return 1;
}

/* ---- la noche: cuándo sale y cuándo se va ---- */
// hora de la partida: [hora, fija]. w: mundo de la sala
const sudarioHora=w=>w.prueba==="sudario"||w.prueba==="tendido"?[0,1]:w.hora!=null?[w.hora,1]:[CICLO.horaEn((performance.now()-w.t0)/1000),0];
function sudarioNoche(dt){
  if(PROBADOR.on)return;
  const S=redMundo?redMundo.sud:SUD_SOLO,h=redMundo?sudarioHora(redMundo)[0]:CICLO.ahora(),prueba=redMundo?redMundo.prueba==="sudario":AVZ_PRUEBA_SUD(),e=sudarioVivo();
  if(!prueba&&cazTiene("sudario"))return; // lo están cazando, o cazan a otro (caceria.js)
  if(e&&e.sud.filtro)return; // en «El filtro prestado» lo lleva la misión. Antes de vencerlo ahí, se lo ve solo de lejos
  const espera=!prueba&&fpzEspera();if(espera&&e&&e.sud.acc!=="seva"&&(fpzDe().noche||distJugadores(e.x,e.z)<FPZ_LEJOS[1])){S.ya=true;sudPoner(e,"seva");return;}
  if(espera&&fpzDe().noche)return;
  if(CICLO.en(h).noche<SUD.noche){S.ya=false;if(e&&e.sud.acc!=="seva")sudPoner(e,"seva");return;}
  if(!prueba&&torreEnVela())S.ya=true;
  if(e){S.t=0;if(!prueba&&torreEnVela()&&e.sud.acc!=="seva")sudPoner(e,"seva");return;}
  if(prueba&&(S.t=(S.t||0)+dt)>(S.ya?15:2))S.ya=false;else if(prueba)return; // practicando: vuelve a los 15 s
  if(S.ya||!prueba&&jefesEsperan()||!players.some(j=>!j.st.pm))return;
  if(sudarioLlega(prueba,espera?FPZ_LEJOS[0]:SUD.lejos))S.ya=true;
}
const AVZ_PRUEBA_SUD=()=>typeof AVZ!=="undefined"&&AVZ.prueba==="sudario";
const sudZona=e=>e.sud&&e.sud.lugar?e.sud.lugar.zona:e.sud&&e.sud.filtro?FPZ.arena:SUD.plaza; // en su cacería termina en una guarida (caceria-jefes.js)
function sudCabe(e,x,z){const p=sudZona(e);return x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1&&!ariTopa(e,x,z)&&groundYAt(x,z)>-0.6;} // ni abajo en el canal: ahí queda atrapado
// un lugar libre de la plaza; "bueno" lo filtra. null si no encontró
function sudLugar(e,bueno){
  const p=sudZona(e);
  for(let k=0;k<60;k++){const x=simRR(p.x0,p.x1),z=simRR(p.z0,p.z1);if(sudCabe(e,x,z)&&bueno(x,z))return{x,z};}
  return null;
}
const _sudCuerpo={r:SUD.radio,h:SUD.alto,pisa:SUD.pisa};
function sudarioLlega(prueba,lejos=SUD.lejos){
  const q=prueba?SUD.pruebaSale:sudLugar(_sudCuerpo,(x,z)=>distJugadores(x,z)>lejos);return q&&sudarioNace(q);
}
function sudarioNace(q){
  const lvl=Math.max(SUD.nivelMin,...players.map(j=>j.prog.lvl)),n=jefGente(),e=spawnZombieAt("sudario",q.x,q.z,{lvl,forzar:true,bossName:SUD.nombre});
  e.hp=e.max=Math.round(SUD.vida*(1+SUD.vidaPorJugador*(n-1))*(1+CJ_.danoPorNivel*(lvl-1)));
  e.sud.mv.fill(e.max*SUD.mascaraVida);e.prov=1e9;sudPoner(e,"nace");
  return e;
}
function sudarioModelo(){const g=new THREE.Group();g.rotation.order="YXZ";const zm={g,v:"sudario",sud:true,atk:0,J:{},legs:[],arms:[]};if(!SIN_DIBUJO)sudarioViste(zm);return zm;}
function sudarioPrepara(e){ // la llama spawnZombieAt, también en el navegador que lo recibe por la red
  Object.assign(e,{r:SUD.radio,blanco:SUD.blanco,h:SUD.alto,pisa:SUD.pisa,giro:SUD.giro,arranque:SUD.arranque,kbRes:1e-6,xpMul:SUD.xpMul,announced:true});
  e.sud={acc:"nace",antes:"",t:0,n:1,masc:(1<<SUD_MASC)-1,mv:new Array(SUD_MASC).fill(1),pausa:1.5,salta:SUD.salta.cada*0.6,ult:"",v:0,lado:0,terco:0,preso:null,presoId:0,brazo:0,duele:0,alto:false,parte:"plastico",meta:null,fase:1,llora:false,dos:0,rep:0,eco:1};
}
function sudPoner(e,acc){const a=e.sud;a.antes=a.acc;a.acc=acc;a.t=a.v=0;a.n++;if(acc!=="arrastra"&&acc!=="traga")a.preso=null;a.presoId=a.preso?a.preso.id??1:0;if(!SIN_DIBUJO)sudarioSuena(e);}

/* ---- dónde le duele ---- zona: 0 plástico · 1 pecho · 2 cuerpo · 3 bracitos · 10 a 19 máscaras ---- */
const sudBoca=a=>a.acc==="inhala"&&a.t>0.25||a.acc==="grita"||a.acc==="recupera"&&a.antes==="grita"&&a.t<0.35; // 0,35: lo que demora en cerrarse, y en llegar el aviso por la red
// centro de cada máscara en el modelo (1 = 5 m), el mismo racimo de tools/blender/jefes/sudario.py
const SUD_CARA=[[0,0.25],[0.6,0.15],[-0.6,0.15],[1.2,0.05],[-1.2,0.05],[0.35,-0.25],[-0.35,-0.25],[0,0.62],[0.9,-0.35],[-0.9,-0.35]].map(([g,p])=>[Math.sin(g)*Math.cos(p)*0.13,1.86+Math.sin(p)*0.13,-0.34-Math.cos(g)*Math.cos(p)*0.13]);
const SUD_PUNTOS=[[1,"chest",0,1.36,-0.2,0.13,0.21],[3,"chest",0.2,1.22,-0.24,0.075,0.14],[3,"chest",-0.2,1.22,-0.24,0.075,0.14],...SUD_CARA.map((p,i)=>[10+i,"head",...p,0.085,0.085])]; // [zona, hueso, x, y, z, ancho, alto]
const _sp=new THREE.Vector3();
function sudFrente(e,j){const dx=j.st.x-e.x,dz=j.st.z-e.z,d=Math.hypot(dx,dz)||1e-6;return-(dx*Math.sin(e.g.rotation.y)+dz*Math.cos(e.g.rotation.y))/d;}
function sudarioApunta(e,ox,oy,oz,dx,dy,dz){
  const a=e.sud,H=e.zm.K&&e.zm.K.h,c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y),q=e.sc,fr=-(dx*s+dz*c)/(Math.hypot(dx,dz)||1e-6);
  let zona=0,md=1;
  for(const [n,h,x,y,z,an,al] of SUD_PUNTOS){
    if(n>9?!(a.masc&1<<n-10):fr>-0.35)continue;
    if(H){const o=SUD_ORI[h];H[h].localToWorld(_sp.set(x-o[0],y-o[1],z-o[2]));}else _sp.set(e.x+(x*c+z*s)*q,e.y+(e.air||0)+y*q,e.z+(z*c-x*s)*q);
    const px=_sp.x-ox,py=_sp.y-oy,pz=_sp.z-oz,t=px*dx+py*dy+pz*dz;if(t<=0)continue;
    const ay=py-dy*t,ah=Math.hypot(px-dx*t,pz-dz*t),k=Math.hypot(ah/(an*q),ay/(al*q));
    if(k<md){md=k;zona=n;}
  }
  return zona||(fr<-0.8?2:0); // de frente el sudario está abierto: se le da al cuerpo
}
// qué parte recibe el golpe de j. El servidor no le cree a quien dice darle al pecho desde atrás
function sudarioParte(e,kb,zona,j){
  if((kb||0)<=0.02)return"fuego";
  const a=e.sud,fr=sudFrente(e,j);
  if(zona>9&&zona<20&&a.masc&1<<zona-10)return"mascara";
  if(zona===1&&fr>0)return sudBoca(a)?"fauces":"pecho";
  if(zona===3&&fr>0)return"bracitos";
  return zona===2&&fr>0.3?"cuerpo":"plastico";
}
function sudarioGolpe(e,dmg,kb,zona,j){
  const a=e.sud,p=a.parte=sudarioParte(e,kb,zona,j);if(a.fin)return cfinGolpe(e);a.tiro=1;
  if(sudHundido(a)||a.huye||!a.filtro&&!a.lugar&&!cazTiene("sudario")&&fpzEspera())return 0;
  if(p==="mascara"&&(a.mv[zona-10]-=dmg)<=0){a.masc&=~(1<<zona-10);a.duele++;if(!SIN_DIBUJO)sudarioPierde(e,zona-10);if(!a.masc)cazRompe(e);}
  if(p==="bracitos"&&a.preso&&a.preso!==j&&(a.brazo+=dmg)>=e.max*SUD.sueltaVida)sudSuelta(e,"duele");
  const da=dmg*jefEntra(e,"sudario",p,SUD.dano[p]);if(!a.filtro)jefVence(e,a,da);
  return a.filtro?fpzGolpe(e,da):cazTope(e,da);
}

/* ---- marcas (ZA) ---- */
{
  const {add,hit,pd}=ZA._;
  // mano larga: las uñas van abriendo surcos hasta donde alcanza
  ZA.garfio=(e,o)=>{const S=avpBanda({...o,piel:"rasgo"});return add({step(){if(!enemies.includes(e))return false;S.paso(this.t/o.wind);if(this.t<o.wind)return true;S.pega();return false;},end(){S.fin();}});};
  // dedos: dos filas de gravilla opuestas, una bajo cada mano, que dan la vuelta entera y hay que saltar
  ZA.dedos=(e,o)=>{
    const S=avpCirculo({x:o.x,z:o.z,r:o.r,piel:"rasgo"}),M=[0,1].map(()=>avpFila({alto:o.salta*0.8,piel:"rasgo"})),ya=new Set();let antes=0;
    const barra=(a,f)=>M.forEach((m,i)=>m.paso(o.x,o.z,a+i*Math.PI,o.r,f));
    return add({step(){
      if(!enemies.includes(e)||e.sud.acc==="duele")return false; // en su final, un nombre se lo corta
      const u=(this.t-o.wind)/o.dura;
      if(u<0){const k=this.t/o.wind;S.paso(k);barra(o.a0,k*0.6);return true;}
      const va=ariSuave(u)*6.2832;S.paso(1);barra(o.a0+va,1); // cada barra barre media circunferencia antes de llegar donde empezó la otra
      if(u<=1.05)for(const j of players){
        const st=j.st;if(ya.has(j)||pd(j,o.x,o.z)>o.r||st.y>o.salta||st.agT>0)continue;
        const q=((Math.atan2(st.z-o.z,st.x-o.x)-o.a0)%Math.PI+Math.PI)%Math.PI,pasa=[q,q+Math.PI].some(v=>v>=antes-0.1&&v<=va+0.1);
        if(!pasa||!hit(o.dmg,j,o.x,o.z))continue;
        ya.add(j);const a=Math.atan2(st.z-o.z,st.x-o.x);st.vx+=Math.cos(a+0.7)*o.push;st.vz+=Math.sin(a+0.7)*o.push;if(st.hp>0)st.vy=Math.max(st.vy,4);
      }
      antes=va;return u<1.05;
    },end(){for(const m of [S,...M])m.fin();}});
  };
}

/* ---- pensar ---- */
const sudTras=a=>a.acc==="duele"?SUD.duele:SUD.tras[a.antes]??SUD.recupera;
const sudSirve=j=>j.st.hp>0&&!j.st.inmovil&&!j.st.pm;
// el que está más lejos de sus compañeros (solo: él mismo). Entre dos, ninguno está más solo que el otro: si se separaron, el que le queda más lejos; si no, sigue con el que tenía
function sudAislado(e,L){
  if(L.length===2){const [p,q]=L,D=j=>Math.hypot(j.st.x-e.x,j.st.z-e.z);return pesD(p.st,q.st)>SUD.salta.separa?D(p)>D(q)?p:q:L.includes(e.obj)?e.obj:p;}
  let m=null,md=-1;for(const j of L){let d=1e3;for(const q of players)if(q!==j&&sudSirve(q))d=Math.min(d,Math.hypot(q.st.x-j.st.x,q.st.z-j.st.z));if(d>md){md=d;m=j;}}return m;}
function sudElige(e,j,d){
  const a=e.sud,st=j.st,L=[],ve=!tapado(e.x,3,e.z,st.x,st.y+1,st.z),grito=k=>k==="coro"||k==="llora",mete=(k,n)=>{if(n>0)L.push([k,k===a.ult?n*0.15:grito(k)&&grito(a.ult)?n*0.3:n]);}; // el coro y las lágrimas parten con la misma seña: contaban como distintos y en la última fase gritaba hasta seis veces seguidas
  mete("dedos",st.y<2&&d<SUD.dedos.radio?(d<5?5:2):0);
  mete("mano",ve&&st.y<2.4&&d>SUD.mano.minimo&&d<SUD.mano.llega-0.5?3:0);
  mete("coro",d<SUD.coro.alcance-3?(ve?2.5:0.5):0);
  mete("llora",d<JEF.racimo.alcance-(a.fase>1?6:1)&&(a.fase>1||d>SUD.coro.alcance-3)?1.2+0.5*jefCerca(e,JEF.racimo.alcance).length:0); // en la primera fase, solo al que se queda donde el coro no llega
  if(!L.length)return null;
  let n=simRnd()*L.reduce((s,q)=>s+q[1],0);for(const [k,w] of L)if((n-=w)<=0)return k;
  return L[0][0];
}
function sudEmpieza(e,k,j){
  const a=e.sud,st=j.st,ang=ariAdelanta(e,st,k==="mano"?SUD.mano.aviso*0.7:0);
  a.ult=k;e.obj=j;a.dir=ang;a.pausa=simRR(...SUD.pausa);
  if(k==="mano"){const C=SUD.mano;a.desde={x:e.x+Math.cos(ang)*1.2,z:e.z+Math.sin(ang)*1.2};ZA.garfio(e,{x:e.x,z:e.z,a:ang,len:C.llega,w:C.ancho,wind:C.aviso});sudPoner(e,"recoge");}
  else if(k==="coro"){a.rep=a.eco=a.eco?0:1;sudCoro(e,simRnd()<0.5);}
  else if(k==="llora"){a.llora=true;a.dos=0;sudPoner(e,"inhala");}
  else{const C=SUD.dedos;ZA.dedos(e,{x:e.x,z:e.z,a0:ang+Math.PI/2,r:C.radio,wind:C.aviso,dura:C.dura,salta:C.salta,push:C.empuje,dmg:ariDano(e,C.dano)});sudPoner(e,"barre");}
}
function sudCoro(e,alto){const a=e.sud,C=SUD.coro;a.alto=alto;a.llora=false;ZA.rayo(e,{alto,wind:C.aviso,dur:C.dura,sweep:C.abre,len:C.alcance,dmg:ariDano(e,C.dano),col:alto?0xd6cfb4:0xa9b2ac,mudo:true});sudPoner(e,"inhala");}
function sudAgarra(e){
  const a=e.sud,C=SUD.mano,c=Math.cos(a.dir),s=Math.sin(a.dir);
  return players.filter(p=>{const st=p.st,dx=st.x-e.x,dz=st.z-e.z,d=dx*c+dz*s;
    return sudSirve(p)&&!habLibre(p)&&!(st.trF>0)&&st.dashT<=0&&st.invuln<=0&&st.y<2.6&&d>0&&d<C.llega&&Math.abs(dz*c-dx*s)<C.ancho+0.2&&!golpeTapado(e.x,1.4,e.z,st)&&!fpzLuz(st.x,st.z);
  }).sort((p,q)=>Math.hypot(p.st.x-e.x,p.st.z-e.z)-Math.hypot(q.st.x-e.x,q.st.z-e.z))[0]||null;
}
// tiene a alguien: lo lleva de donde lo agarró hasta debajo del sudario
function sudLleva(e,u){
  const a=e.sud,st=a.preso.st,k=ariSuave(u),c=Math.cos(a.dir),s=Math.sin(a.dir);
  st.x=lerp(a.ax,e.x+c*0.7,k);st.z=lerp(a.az,e.z+s*0.7,k);st.y=lerp(a.ay,e.y,k)+Math.sin(Math.PI*k)*0.5;st.vx=st.vy=st.vz=0;st.agT=0.12;st.onGround=false;st.face=Math.atan2(c,s);
}
function sudSuelta(e,acc){
  const a=e.sud,q=a.preso,C=SUD.mano;
  if(q&&players.includes(q)&&q.st.hp>0&&!q.st.inmovil){
    const st=q.st;let m=a.dir,bd=-1;for(const g of [0,0.6,-0.6,1.2,-1.2]){const b=a.dir+g,d=rayoMuro(e.x,1.2,e.z,Math.cos(b),0,Math.sin(b),12)-Math.abs(g);if(d>bd){bd=d;m=b;}}
    Object.assign(st,{agT:0,x:e.x+Math.cos(m)*2,z:e.z+Math.sin(m)*2,y:e.y+0.2,vx:Math.cos(m)*C.lanza,vz:Math.sin(m)*C.lanza,vy:C.sube,rising:false,zafa:false});st.invuln=Math.max(st.invuln,0.6);
  }
  a.salta=Math.max(a.salta,4);sudPoner(e,acc);
}
// dónde vuelve a salir: cerca del más aislado, con espacio para verlo venir
function sudReaparece(e,L){
  const j=sudAislado(e,L);
  if(j)for(let k=0;k<30;k++){const b=simRnd()*6.283,r=SUD.salta.cerca+simRnd()*3,x=j.st.x+Math.cos(b)*r,z=j.st.z+Math.sin(b)*r;if(sudCabe(e,x,z)&&!tapado(x,2,z,j.st.x,j.st.y+1,j.st.z))return{x,z,j};}
  return sudLugar(e,()=>true)||{x:e.x,z:e.z};
}
function sudarioPiensa(e,dt){
  const a=e.sud,p=sudZona(e),m=a.lugar?12:enemies.some(q=>q.aho&&q.hp>0&&!ahoQuieto(q)&&Math.hypot(q.x-e.x,q.z-e.z)<150)?0:SUD.margen;a.t+=dt;a.tiro=Math.max(0,(a.tiro||0)-dt);if(jefCae(e,a,dt)&&!a.filtro)sudPoner(e,"duele");/* a fierrazos se le abre el manto y se dobla */e.flash-=dt;e.prov=10;e.stun=0;e.kx=e.kz=0;
  const L=players.filter(j=>sudSirve(j)&&j.st.x>p.x0-m&&j.st.x<p.x1+m&&j.st.z>p.z0-m&&j.st.z<p.z1+m); // fuera de la plaza no persigue a nadie; con El Ahogado cerca, ni un metro afuera: no se pisan
  jefTurno(e,dt);let j=null,bd=1e9;for(const q of L){const d=jefPeso(e,q,Math.hypot(q.st.x-e.x,q.st.z-e.z));if(d<bd){bd=d;j=q;}}
  const st=j&&j.st,d=j?Math.hypot(st.x-e.x,st.z-e.z):0;let mv=0;a.salta-=dt;
  if(a.huye&&cazCorre(e,dt)){if(enemies.includes(e)){cuerpoJefe(e,dt);e.g.position.set(e.x,e.y,e.z);zAnimate(e,dt,0);if(!SIN_DIBUJO)dibujarEnemigo(e);}return;} // en su cacería, escapa (caceria.js)
  if(a.filtro&&fpzLleva(e,dt)){cuerpoJefe(e,dt);e.g.position.set(e.x,e.y,e.z);zAnimate(e,dt,0);if(!SIN_DIBUJO)dibujarEnemigo(e);return;}
  switch(a.acc){
    case"nace":if(a.t>=SUD.nace)sudPoner(e,"anda");break;
    case"anda":{
      const f=jefFase(e);if(f>a.fase){a.fase=f;a.duele=0;sudPoner(e,"disuelve");break;} // cambia de fase: se hunde y vuelve quemando el suelo
      if(a.duele>=3||a.duele&&!a.masc){a.duele=0;sudPoner(e,"duele");break;}
      const cerca=j&&d<60;
      if(cerca){
        e.obj=j;a.pausa-=dt*jefRitmo(e,a.fase);const k=a.pausa<=0&&sudElige(e,j,d);
        if(k){sudEmpieza(e,k,j);break;}
        if(a.salta<=0&&(d>(a.lugar?SUD.salta.cerca:SUD.salta.lejos)||a.terco>SUD.terco||L.length>1&&sudAislado(e,L)!==j)){sudPoner(e,"disuelve");break;}
      }else if(a.tiro>0&&a.salta<=0){a.tiro=0;sudPoner(e,"disuelve");break;} // le disparan de donde no llega: se hunde y aparece en otro lado
      else if(!a.meta||Math.hypot(a.meta.x-e.x,a.meta.z-e.z)<4)a.meta=sudLugar(e,(x,z)=>Math.hypot(x-e.x,z-e.z)<90);
      const x=cerca?st.x:a.meta?a.meta.x:e.x,z=cerca?st.z:a.meta?a.meta.z:e.z;
      if(Math.hypot(x-e.x,z-e.z)>4.5){mv=ariCamina(e,x,z,SUD.vel,dt);a.terco=mv<SUD.vel*0.15&&a.t>1.5?a.terco+dt:Math.max(0,a.terco-dt);if(a.terco>SUD.terco&&!cerca){a.meta=null;a.terco=0;}}
      else{a.v=0;ariEncara(e,Math.atan2(z-e.z,x-e.x),SUD.giro,dt);}
      break;
    }
    case"disuelve":if(a.t>=SUD.salta.disuelve){const q=sudReaparece(e,L);e.x=q.x;e.z=q.z;e.y=groundYAt(q.x,q.z);e.vy=0;/* el terreno sube y baja: no sale enterrado */if(q.j)e.g.rotation.y=-Math.atan2(q.j.st.z-q.z,q.j.st.x-q.x)-Math.PI/2;sudPoner(e,"oculto");}break;
    case"oculto":if(a.t>=SUD.salta.oculto){sudPoner(e,"surge");if(a.fase>1)jefSuelo(e,ariDano(e,JEF.suelo.dano),"gas",SUD.salta.surge);}break;
    case"surge":if(j)ariEncara(e,Math.atan2(st.z-e.z,st.x-e.x),SUD.giro,dt);if(a.t>=SUD.salta.surge){a.salta=SUD.salta.cada/jefRitmo(e,a.fase);a.terco=0;a.pausa=0.5;sudPoner(e,"anda");}break;
    case"recoge":{
      ariEncara(e,a.dir,3,dt);if(a.t<SUD.mano.aviso)break;
      const q=sudAgarra(e);if(!q){sudPoner(e,"recupera");a.antes="mano";break;}
      a.preso=q;a.brazo=0;a.ax=q.st.x;a.ay=q.st.y;a.az=q.st.z;a.pica=0;q.st.zafa=false;sudPoner(e,"arrastra");hurt(ariDano(e,SUD.mano.dano),q);
      if(q.st.hp>0&&!q.st.inmovil)sudLleva(e,0);
      break;
    }
    case"arrastra":case"traga":{
      const q=a.preso,s=q&&q.st,C=SUD.mano;
      if(!s||!players.includes(q)||!sudSirve(q)||habLibre(q)){if(s)s.agT=0;sudPoner(e,"recupera");break;}
      if(s.zafa){s.zafa=false;if((q.vocacion||q.prog.voc)==="atleta"){sudSuelta(e,"duele");break;}} // la atleta se zafa con su impulso
      if(a.acc==="arrastra"){sudLleva(e,a.t/C.arrastra);if(a.t>=C.arrastra)sudPoner(e,"traga");break;}
      sudLleva(e,1);
      if((a.pica+=dt)>=1){a.pica=0;muerde(ariDano(e,C.danoTraga),q,"jefe");if(!sudSirve(q))break;}
      if(a.t>=C.traga)sudSuelta(e,"recupera");
      break;
    }
    case"inhala":ariEncara(e,a.dir,2,dt);if(a.t>=SUD.coro.aviso)sudPoner(e,"grita");break;
    case"grita":{
      if(a.llora&&a.dos<a.fase&&a.t>=a.dos*JEF.racimo.cada*0.8){a.dos++;jefRacimo(e,ariDano(e,JEF.racimo.dano),"chapoteo");}
      if(a.t<SUD.coro.dura)break;
      if(!a.llora&&a.fase>2&&!a.rep&&j){a.rep=1;a.dir=Math.atan2(st.z-e.z,st.x-e.x);sudCoro(e,!a.alto);break;} // el segundo grito va a la otra altura. Un coro sí y uno no (eco): siempre doble se volvía cantinela
      sudPoner(e,"recupera");break;
    }
    case"barre":if(a.t>=SUD.dedos.aviso)sudPoner(e,"gira");break;
    case"gira":if(a.t>=SUD.dedos.dura)sudPoner(e,"recupera");break;
    case"seva":if(a.t>=SUD.seva){removeEnemy(e);return;}break;
    default:if(a.acc==="recupera"&&jefCadena(e,a,a.fase,j,sudElige,sudEmpieza))break;if(a.t>=sudTras(a)*(a.acc==="recupera"?jefDescanso(a):1)){if(a.acc==="recupera")a.seg=0;sudPoner(e,"anda");} // recupera, duele
  }
  cuerpoJefe(e,dt);e.g.position.set(e.x,e.y,e.z);
  zAnimate(e,dt,mv);if(!SIN_DIBUJO)dibujarEnemigo(e);
}

/* ---- red: [id, n, acción, de qué viene, máscaras, a quién tiene] viaja solo cuando cambia (redVer) ---- */
function sudarioVer(L,j){
  const V=j.sudV||(j.sudV=new Map()),o=[],ya=new Set();
  for(const e of L){
    if(!e.sud)continue;
    const a=e.sud,q=[e.id,a.n,SUD_ACC.indexOf(a.acc),a.antes,a.masc,a.presoId],k=q.join();
    ya.add(e.id);if(V.get(e.id)!==k){V.set(e.id,k);o.push(q);}
  }
  for(const id of V.keys())if(!ya.has(id))V.delete(id);
  return o.length?o:undefined;
}
function sudarioRecibe(L){
  for(const [id,n,acc,antes,masc,preso] of L){
    const e=ZR.porId.get(id),a=e&&e.sud;if(!a)continue;
    if(!a.llego){a.llego=true;a.masc=masc;} // llegó así: en su guarida ya no las trae
    for(let i=0;i<SUD_MASC;i++)if(a.masc&1<<i&&!(masc&1<<i)){a.masc&=~(1<<i);sudarioPierde(e,i);}
    if(a.n!==n){Object.assign(a,{antes,acc:SUD_ACC[acc],t:0,n});sudarioSuena(e);}
    a.antes=antes;a.presoId=preso;a.preso=preso?otros.get(preso)||players[0]:null;
  }
}
