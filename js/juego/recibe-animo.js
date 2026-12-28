/* Metrorunners · js/juego/recibe-animo.js — el ánimo de quien te recibe y de la entrada: con alguien grave o muerto, cabeza baja, manos juntas y cara de pena; si alguien murió, se apagan la luz tibia y el farol; si alguien se mejoró, la entrada queda más cálida.
   La cara es K.sonrie bajo cero (cabeza.js); las manos, las de quien acompaña en la vela (vecinos-poses.js). Quién y cuándo lo dice recibe-vista.js (RECV[o].pena, SAL.luto); números, CONFIG.volver.recibe.animo.
   Solo navegador. Script clásico: va después de recibe-mesa.js y antes de que recibeInstalar corra. */
"use strict";
// después de animarCuerpo. v: {K, s} de quien te recibe. v.an: cuánta pena se le ve (0 a 1) · v.am: cuánto tiene juntas las manos, solo parado
function recibeAnimo(v,dt){
  const {K,s}=v,o=Object.keys(RECV).find(q=>OFIV[q]===v),R=o&&RECV[o],A=RCB_.animo,va=(x,a,k)=>x+(a-x)*(1-Math.exp(-k*dt)),quieto=Math.hypot(s.vx,s.vz)<0.1;
  v.an=va(v.an||0,R?.pena?1:0,A.entra);v.am=va(v.am||0,R?.pena&&quieto&&!K.bulto&&R.saluda==null?1:0,A.entra*2);if(v.an<0.01)return;
  const w=v.an,cama=R?.guia&&R.mesa>0&&!K.vivo?.ve?1:0;v.ac=va(v.ac||0,cama,A.entra);
  K.spine.rotation.x-=A.espalda*0.4*w;K.chest.rotation.x-=A.espalda*0.6*w;K.neck.rotation.x-=(A.cabeza*0.4+A.mira*0.4*v.ac)*w;K.head.rotation.x-=(A.cabeza*0.6+A.mira*0.6*v.ac)*w;K.player.updateMatrixWorld(true);
  if(v.am>0.01)VPO_HACE.vela({K,al:K.alto||1,m:suave(v.am),t:K.animT,A:{x:s.x,z:s.z,giro:s.face}});
}
// la luz tibia de la entrada, a lo que quedó de ánimo. La fría de la compuerta no cambia
function updAnimo(dt=0){
  if(ciclo.fuera)SAL.luto=SAL.bien=false;updVecinoEspera(dt);
  const [mal,bien]=RCB_.animo.luz,a=SAL.luto?mal:SAL.bien?bien:1;const c=+RCM.k.toFixed(2);if(RCA.k===a&&RCA.mk===c)return;RCA.k=a;RCA.mk=c;RCA.farol?.userData.prende(!SAL.luto);for(const [m,q] of RCA.luces)if(m.userData.tibia)m.material.color.copy(q).multiplyScalar(a*(m.position.x===RCB_.comida.mesa?m.position.y<-6.5?Math.min(1,RCM.k):RCM.k:1));
}
/* ---- el vecino que sale a esperarte ---- uno distinto cada vez: quien se mejoró o, si no hay novedad, el que siga de los que están despiertos y sanos. Con alguien grave, quien más lo quiere, con las manos juntas.
   Solo se ve aquí: las reglas (vecinos.js) no se enteran, y al irse vuelve caminando a lo suyo. g: genteAhora() */
function recibeVecino(g,trae=[]){
  const v=VECV.v,E=RCB_.animo.espera;RCA.trajo=trae.some(([c])=>c==="conservas");RCA.vec=RCA.mesa=null;if(!v||!g||g.que==="luto")return;if(g.que!=="grave"&&trae.some(([c])=>c==="conservas"))recibeMesa(v);
  recibeSitios();
  const grave=g.que==="grave",puede=id=>!["cama","velar","manivela"].includes(v.g[id].en)&&vecEtapa(v.g[id])<2,L=vecVivos(v).filter(id=>id!==g.id&&puede(id));
  const id=grave?VEC_.gente[g.id].de.find(o=>L.includes(o))||L.find(o=>VEC_.gente[o].de.includes(g.id)):g.que==="mejor"&&vecEtapa(v.g[g.id])<3?g.id:L[prog.sal.n%(L.length||1)];if(!id)return;
  RCA.vec={id,en:"recibe",k:grave?1:0,t:RCA.mesa?E.come.sale:E.dura,dice:recibeVecinoFrase(id,g,trae),gesto:RCB_.animo.espera.gesto[recibeVecinoCaso(id,g,trae)]};const o=VECV.o[id];if(o)o.fase="nada"; // ya estaba ahí cuando se abrió la compuerta
}
const recibeSitios=()=>{const E=RCB_.animo.espera,q=(s,m,como)=>[...s,Math.atan2(s[0]-m[0],s[1]-m[1]),como];VPO_HACE.recibe=recibeSaludo;VEC_.sitios.recibe=VEC_.sitios.recibe||[q(E.sitio,E.mira,"recibe"),q(E.sitio,E.mira,"vela"),q(E.sale.sitio,E.sale.mira,"recibe")];};
/* ---- quien te despide ---- vas hacia la compuerta con algo marcado: el que llegue antes, de los que están libres, se para al lado, te dice algo y levanta la mano; con poca comida, la mano en la guata y sin sonrisa. Una vez por salida, y si te alejas vuelve a lo suyo */
function recibeDespide(){
  const v=VECV.v,E=RCB_.animo.espera,S=E.sale;if(!v||ciclo.fuera||RCA.despidio===prog.sal.n||SAL.t>0||SAL.luto||RADIO.va||CHA.d||introActiva(INT.p)||datoHay()<0||Object.values(RECV).some(R=>R.va>0))return;
  const x=RCB_.hoja.sitio[0]-st.x,z=RCB_.hoja.sitio[2]-st.z,d=Math.hypot(x,z);if(d>S.cerca||Math.abs(st.y-VEV_.piso)>1.5||-(x*Math.sin(cam.yaw)+z*Math.cos(cam.yaw))<0.6*d)return;
  const id=vecVivos(v).filter(q=>{const o=VECV.o[q];return o?.listo&&!o.cha&&!o.tos&&!o.salta&&!o.ocupa&&!["cama","velar","manivela"].includes(v.g[q].en)&&vecEtapa(v.g[q])<2;}).map(q=>{const o=VECV.o[q];return[q,Math.hypot(o.x-S.sitio[0],o.z-S.sitio[1])/VEV_.anda[VEC_.gente[q].edad]+(o.u>0?S.sienta:0)];}).sort((a,b)=>a[1]-b[1])[0]?.[0];if(!id)return; // el que llega antes
  recibeSitios();const pena=comidaDias(v,ciclo.alijo)<VOL_.gente.pocos;RCA.despidio=prog.sal.n;RCA.vec={id,en:"recibe",k:2,t:S.camina,sale:1,pena,dice:E.dice[id]?.[pena?"saleHambre":RCA.trajo?"saleTrajo":"sale"]||"",gesto:pena?"guata":""};if(RCA.trajo&&!pena)RCA.lata={id,w:0};
}
// si en esta vuelta trajiste comida, lleva una de tus latas en la izquierda, contra el cuerpo, desde que parte hasta que deja de verse. La llama vecinos-vista.js después de la pose
function recibeLata(o){
  const L=RCA.lata;if(L?.id!==o.id)return;const S=RCB_.animo.espera.sale,va=RCA.vec?.id===o.id&&RCA.vec.sale,x=o.x-st.x,z=o.z-st.z;
  if(!va&&(Math.hypot(x,z)>9||-(x*Math.sin(cam.yaw)+z*Math.cos(cam.yaw))<0||o.u>0))return recibeLataFuera();
  if(!RCA.bote){RCA.bote=lataMalla(RCB_.mesa.latas.color[0],true);juntarGrupo(RCA.bote,[],true);RCA.bote.name="lata_tuya";escenas.metroScene.add(RCA.bote);}
  L.w=o.u>0?0:Math.min(1,L.w+0.05);const w=suave(L.w),B=RCA.bote,al=o.al;B.visible=w>0;if(!w)return;
  const q={...o,A:{x:o.x,z:o.z,giro:o.face}},n=vpoD(q,_vpv[4],0.1,1,0.05),C=vpoP(q,_vpv[6],S.lata[0]*al,S.lata[1]*al,(S.lata[2]+0.006*Math.sin(o.t*1.6))*al);
  o.K.player.updateMatrixWorld(true);vpoMano(q,-1,_vpv[2].copy(C).addScaledVector(n,-0.042),vpoD(q,_vpv[3],0.93,0.3,0.12),n,"rollo",w);
  B.position.copy(vpoDedos(q,-1,_vpv[1])).addScaledVector(n,0.044);B.position.y-=0.055;B.rotation.set(0,o.face+0.6,0.04);
}
function recibeLataFuera(){RCA.lata=null;if(RCA.bote)RCA.bote.visible=false;}
// al llegar habla, y saluda desde ahí
function recibeDespideLlega(w,o){
  const E=RCB_.animo.espera;if(w.sale!==1||o?.en!=="recibe")return;if(w.dice&&Math.hypot(o.x-E.sale.sitio[0],o.z-E.sale.sitio[1])<E.sale.habla)recibeVecinoDice(); // los últimos pasos los da hablando
  if(o.fase==="hace"&&o.m>=0.6){w.sale=2;w.t=E.dura;}
}
// lo primero que calce: a quién quiere y está grave, que se mejoró, la comida que traes, lo que falta y trae el dato de Rubén, o que volviste
const recibeVecinoCaso=(id,g,trae=[])=>{const q=ciclo.alijo.dat?.q;return g.que==="grave"?"grave":g.que==="mejor"&&g.id===id?"mejor":trae.some(([c])=>c==="conservas")?"trajo":q==="conservas"||g.que==="poca"?"comida":q==="scrap"?"aire":"vuelve";};
function recibeVecinoFrase(id,g,trae){
  const D=RCB_.animo.espera.dice[id],k=recibeVecinoCaso(id,g,trae);if(!D)return"";
  return(D[k]||"").replace("%",g.id?VEC_.gente[g.id].nombre.split(" ")[0]:"");
}
// cuando el cierre pasa al dato, habla el vecino y no Rubén: él lo dice afuera (updDato). true si habló
function recibeVecinoDice(){
  const w=RCA.vec,o=w&&VECV.o[w.id];if(!w?.dice||!o?.listo||Math.hypot(st.x-o.x,st.z-o.z)>RCB_.animo.espera.oye)return false;
  radioContesta(w.dice,"#d8cfae",VEC_.gente[w.id].nombre.toUpperCase());w.habla=w.dura=chaDura(w.dice);w.dice="";return true;
}
// mientras habla el vecino, quien te recibe lo mira a él. V: K.vivo de Catalina o Nacho · s: su estado
function recibeMiraVecino(V,s){
  const w=RCA.vec,o=w?.habla>0&&VECV.o[w.id];if(!o)return false;const h=(o.K.head.getWorldPosition(_vecV)).y-(s.y+1.55);
  V.ve=false;V.tx=clamp(giroCorto(Math.atan2(s.x-o.x,s.z-o.z)-s.face),-1,1);V.ty=clamp(h/1.6,-0.5,0.2);V.tG=1;return true;
}
/* ---- a comer lo que trajiste ---- con conservas, los que estén despiertos y con más hambre van al comedor detrás del cajón, y quien te esperaba también. L: id -> {en, k: su silla}. Solo se ve aquí, como lo de arriba */
function recibeMesa(v){
  const E=RCB_.animo.espera.come,no=vecSillas(v),toma=new Set(vecVivos(v).filter(id=>v.g[id].en==="mesa").map(id=>v.g[id].k)),K=VEC_.sitios.mesa.map((q,k)=>k).filter(k=>!no.includes(k)&&!toma.has(k));
  RCA.mesa={K,L:{},pone:K.slice(0,E.van+1),t:E.dura,va:E.va,Q:vecVivos(v).filter(id=>!["cama","velar","manivela","mesa"].includes(v.g[id].en)&&vecEtapa(v.g[id])<3).sort((a,b)=>v.g[b].d[0]-v.g[a].d[0])};
}
const recibeSienta=id=>{const m=RCA.mesa;if(m&&m.K.length&&!m.L[id])m.L[id]={en:"mesa",k:m.K.shift()};};
function updMesaCome(dt){
  const m=RCA.mesa,v=VECV.v;if(!m)return;m.t-=dt;if(ciclo.fuera||m.t<0||!v){RCA.mesa=null;return;}
  if(m.va>0&&(m.va-=dt)<=0)m.Q.filter(id=>id!==RCA.vec?.id).slice(0,RCB_.animo.espera.come.van).forEach(recibeSienta);
  // ya comiendo, si te acercas, uno te habla: el que empezó primero
  const c=m.dijo||RADIO.va||charlaMuda()?null:Object.keys(m.L).find(id=>{const o=VECV.o[id];return o?.listo&&o.fase==="hace"&&o.m>=1&&Math.hypot(st.x-o.x,st.z-o.z)<RCB_.animo.espera.come.oye&&RCB_.animo.espera.dice[id]?.mesa;});
  if(c){m.dijo=c;radio("",RCB_.animo.espera.dice[c].mesa,"#d8cfae",VEC_.gente[c].nombre.toUpperCase());}
  for(const id in m.L)if(v.g[id].muere||vecVivos(v).some(o=>o!==id&&v.g[o].en==="mesa"&&v.g[o].k===m.L[id].k))delete m.L[id]; // las reglas sentaron a otro ahí: la silla es de él
}
// el vecino, al hablar de la comida, primero mira el cajón y después a ti
function recibeMiraCajon(o,M){
  const w=RCA.vec,B=RCJ.puesto;if(w?.id!==o.id||w.gesto!=="recibe"||!B?.malla.parent||!(w.habla>w.dura*0.45))return false;
  B.malla.getWorldPosition(M);return true;
}
function updVecinoEspera(dt){
  if(ciclo.fuera){RCA.trajo=false;if(RCA.lata)recibeLataFuera();}
  updMesaCome(dt);
  if(!RCA.vec)recibeDespide();const w=RCA.vec;if(!w)return;const o=VECV.o[w.id],E=RCB_.animo;if(w.sale)recibeDespideLlega(w,o);
  w.t-=dt;if(w.habla>0)w.habla-=dt;else if(w.dice&&!w.sale&&TRIUNFO.hidden&&SALIDA.hidden&&w.t<E.espera.dura-VOL_.cierre.dato)recibeVecinoDice(); // sin cierre en pantalla, habla igual
  if(ciclo.fuera||w.t<0||VECV.v?.g[w.id].muere){if(o)o.K.sonrie=0;if(!ciclo.fuera&&!VECV.v.g[w.id].muere)recibeSienta(w.id);RCA.vec=null;return;}
  if(o)o.K.sonrie=w.k===1||w.pena?-E.cara:E.espera.sonrie;
}
// de pie y contento: al verte levanta la mano y la mueve; después la baja
function recibeSaludo(o){
  recibeGesto(o);
  const w=RCA.vec,E=RCB_.animo.espera,t=w&&!(w.pena||w.sale===1)?E.dura-w.t-E.mano[0]:-1,k=_vpS(0,0.5,t)*(1-_vpS(E.mano[1]-0.6,E.mano[1],t))*o.m;if(k<=0)return;
  const al=o.al,b=Math.sin(t*E.mano[2]);vpoMano(o,1,vpoP(o,_vpv[6],0.18*al,(0.3+0.045*b)*al,(E.mano[3]-0.01*b*b)*al),vpoD(o,_vpv[5],0.05,0.28*b+0.08,1),vpoD(o,_vpv[4],0.8,-0.6,0.05),"abierta",k,1,[0.1,-1,0.6]);
}
// las manos mientras habla: a la guata con hambre (quien te despide la deja ahí), al pecho si se mejoró o le falta el aire, y las dos abiertas hacia ti si trajiste comida
function recibeGesto(o){
  const w=RCA.vec;if(!w?.gesto||!(w.habla>0||w.sale))return;const t=w.habla>0?w.dura-w.habla:o.t||0,k=(w.sale?1:_vpS(0.1,0.7,t)*(1-_vpS(w.dura-0.6,w.dura,t)))*o.m,al=o.al,b=0.01*Math.sin(t*3.2);if(k<=0)return;
  if(w.gesto==="recibe")for(const s of[-1,1])vpoMano(o,s,vpoP(o,_vpv[6],0.33*al,s*0.13*al,(1.02+b)*al),vpoD(o,_vpv[5],1,-s*0.15,0.12),vpoD(o,_vpv[4],-0.1,-s*0.35,1),"abierta",k,1,[0.3,-0.95,-0.1]);
  else vpoMano(o,1,vpoP(o,_vpv[6],0.15*al,-0.02*al,((w.gesto==="guata"?0.93:1.2)+b*0.5)*al),vpoD(o,_vpv[5],0.12,-1,0.1),vpoD(o,_vpv[4],-1,-0.1,0),"palma",k,0.8,[0.5,-0.85,0]);
}
// te están recibiendo y no miras la compuerta: su aviso espera, que es la gente la que habla (css/ciclo.css)
const recibeEsperan=()=>!ciclo.fuera&&!hojaMira()&&(RCA.vec?.t>0&&!RCA.vec.sale||Object.values(RECV).some(R=>R.va>0));
