/* Metrorunners · js/core/red-ciclo.js — en la partida en red, lado del servidor: el refugio PM-01, caer y ser levantado, curar a un compañero y el alijo de la sala.
   El aire lo lleva el PC de cada uno (ciclo-aire.js), que avisa cuánto pesa su mochila, si se está ahogando y si se desmayó; desde ahí manda el servidor:
   cuenta los segundos, ve quién lo levanta y lo hace reaparecer en PM-01. El lado del navegador está en js/juego/ciclo-red.js.
   Los viajes al refugio son parte de redPaso: van igual en los dos lados. Script clásico: el orden de carga de index.html importa. */
"use strict";
const PM_USO=90010; // comandos "usar" de la red: PM_USO + número del paso
const PMR={cajas:null,pasos:[]};  // choques del refugio y sus pasos (compuerta y boca del túnel)
// m: el gestor de escenas. Los choques y los lugares salen de la misma construcción en los dos lados
function pmInstalar(m){
  const B=m.metroBase,L=B.llegadas;
  PMR.cajas=m.get("metro-pm01").colliders;
  // la estación (metro-real.js): los niveles se recorren a pie, solo quedan la compuerta, por fuera y por dentro, y la boca del túnel
  PMR.pasos=[{de:CIERRE.boca,a:L.base},{de:B.puntos().find(p=>p.id==="salir"),a:L.calle},
    // el túnel poniente (tunel-l5.js): del andén a la boca y de vuelta. pm: hay que estar en el metro · si: solo con la misión abierta
    {de:CN_.anden,a:CON_ENTRA,pm:true,si:conAbierta},{de:{x:conX(3.4),y:0,z:conZ(1.5),r:2.6},a:[CN_.anden.x,CN_.anden.y+0.05,CN_.anden.z+2,Math.PI],pm:false},
    {de:CN_.boca,a:CON_ENTRA,pm:true,si:conAbierta}]; // el mismo viaje, a pie por la vía (conBoca, conductor-vista.js)
}
function pmPoner(s,a){ponerEn(s,...a);s.onGround=false;s.pm=a!==CIERRE.sale&&a[1]<-1;} // al salir se aparece al pie de la escalera, bajo la calle pero afuera
// a dónde lleva el paso i desde donde está; null si no puede
function pmDestino(s,i){
  const q=PMR.pasos[i];
  if(!q||s.inmovil||torreOcupado(s)||!!s.pm!==(q.pm??i>0)||q.si&&!q.si()||Math.hypot(s.x-q.de.x,s.z-q.de.z)>q.de.r+1||Math.abs(s.y-q.de.y)>3)return null;
  return q.a;
}
/* ================= Servidor ================= */
const CIR={margen:0.6,kilos:null}; // m de más que perdona el servidor: lo que se ve va atrasado respecto de donde está cada uno
// distancia de (x,z) al cuerpo tendido de s: los pies están en s y la cabeza 1,7 m hacia donde mira
function caidoDist(s,x,z,p=s){
  const fx=-Math.sin(s.face),fz=-Math.cos(s.face),k=clamp((x-p.x)*fx+(z-p.z)*fz,0,1.7);
  return Math.hypot(x-p.x-fx*k,z-p.z-fz*k);
}
/* reglas del alijo, las mismas con y sin red. A: {stock, cart, sacado, nivel}; sacado: XP de lo retirado, que no se vuelve a pagar al guardarlo de nuevo */
const alijoTope=A=>CONFIG.base.alijo[A.nivel||0];
const alijoKilos=A=>Object.entries(A.stock).reduce((t,[k,q])=>t+Math.max(0,cicloKilos(k))*q,0);
const alijoXP=(id,n)=>n*(Math.max(0,cicloKilos(id))*CONFIG.base.xpPorKilo+(CONFIG.inventario.valor[id]?.vale||0));
function alijoPaga(A,xp){const p=Math.max(0,xp-A.sacado);A.sacado=Math.max(0,A.sacado-xp);return p;}
// lo que cuesta la mejora que sigue ("almacen" o "mochila", desde el nivel n); null si ya es la última o si sube con piezas
const SALAS={almacen:["nivel",CONFIG.base.alijoCuesta],enfermeria:["enf",ENF_.cuesta],taller:["taller",TAL_.cuesta],...Object.fromEntries(["habitaciones","anden"].map(z=>[z,[z,CONFIG.zonas[z].cuesta]]))}; // sala: dónde va su nivel en el alijo y qué pide cada uno
const mejoraCuesta=(que,n)=>(SALAS[que]?SALAS[que][1][n+1]:CONFIG.inventario.mochilas[n+1]?.cuesta)||null;
// paga c = {id: cantidad} con lo que hay en el alijo; false si falta algo
function alijoGasta(A,c){
  if(!c||Object.entries(c).some(([id,q])=>(A.stock[id]||0)<q))return false;
  for(const id in c)if((A.stock[id]-=c[id])<=0)delete A.stock[id];
  return true;
}
function alijoMejora(A,que,n){
  if(!alijoGasta(A,mejoraCuesta(que,n)))return false; // las zonas no se pagan: suben con sus piezas (zonas.js)
  if(SALAS[que])A[SALAS[que][0]]=n+1;
  return true;
}
// quién gastó lo último del alijo: si es el mismo que ahora no alcanza, fue un doble clic y no se le dice nada. Oculto: no viaja ni se guarda
const alijoUltimo=(A,j)=>Object.defineProperty(A,"ultimo",{value:j,configurable:true});
// g: el guardado en el navegador de quien crea la partida
function alijoNuevo(g){
  const A={stock:{},cart:[],sacado:0,nivel:0,enf:ENF_.nivel-1};
  if(!g||typeof g!=="object"||!g.stock)return tallerGuardado(A);
  if(Number.isInteger(g.nivel))A.nivel=clamp(g.nivel,0,CONFIG.base.alijo.length-1);
  if(Number.isInteger(g.enf))A.enf=clamp(g.enf,A.enf,ENF_.cuesta.length-1);
  let kg=0;
  for(const [id,q] of cosasDeHoy(Object.entries(g.stock))){
    const k=cicloKilos(id),n=Number.isInteger(q)&&k>=0?Math.min(q,k?Math.floor((alijoTope(A)-kg+1e-6)/k):500):0;
    if(n>0){A.stock[id]=n;kg+=n*k;}
  }
  for(let i=0;i<(A.stock.cartucho||0);i++)A.cart.push(clamp(Number.isFinite(g.cart?.[i])?g.cart[i]:AIRE_.cartuchos.basico,0,AIRE_.cartuchos.militar));
  A.sacado=Number.isFinite(g.sacado)?clamp(g.sacado,0,1e4):0;
  return tallerGuardado(A,g);
}
function cicloKilos(id){
  if(!CIR.kilos)CIR.kilos=createMetroBackpack(nuevoEstado(),hpMax,enMax,()=>{},{panel:{},title:{},items:{},workshop:{},recipes:{}}).items;
  return Object.hasOwn(CIR.kilos,id)?CIR.kilos[id].w||0:-1;
}
// lo que avisa cada PC: [carga 0 a 1, se ahoga, tecla de levantar apretada, se desmayó, protección del chaleco]
const cicloValido=v=>Array.isArray(v)&&v.length===6&&v.every(Number.isFinite)&&v[0]>=0&&v[0]<=3&&v[4]>=0&&v[4]<=12;
// vida 0 en el servidor: queda caído y los demás pueden levantarlo (la llama hurt)
// de: quién lo mató, en un duelo
function redCae(j,k="caido",de=null){
  if(!redMundo)return false;
  if(redMundo.duelo){ // en el duelo no hay caídos: muere al tiro
    if(j.caida)return true;
    j.caida={k:"muerto",t:DU.reaparecer,lev:0};j.st.inmovil=true;j.st.arrastra=false;
    redMundo.mis.ev.push(["ciclo",{t:"duelo",j:j.id,q:de?de.id:0}]);
    return true;
  }
  const t=k==="caido"?CAIDA_.caidoCombate:CAIDA_.desmayo;
  if(j.caida&&(j.caida.k!=="desmayo"||k==="desmayo"))return true;
  const antes=j.caida?j.caida.t:Infinity;
  j.caida={k,t:Math.min(t,antes),lev:0};
  j.st.inmovil=j.st.arrastra=true;
  redMundo.mis.ev.push(["ciclo",{t:"cae",j:j.id,k}]);
  return true;
}
/* pasar munición: ["pasa", munición, "a quién:cuánta"]. La mochila vive en el PC de cada uno, así que quien da ya la descontó de la suya; aquí se ve que
   los dos estén de pie y a menos de CONFIG.pasar.alcance, y si no, se le devuelve. ["pasa", "sobra", "de quién:munición:cuánta"]: lo que no le cupo a quien recibió;
   j.pasado recuerda cuánto le dieron, para que nadie devuelva más que eso */
const pasaCerca=(s,q)=>!s.inmovil&&!q.inmovil&&s.hp>0&&q.hp>0&&!!s.pm===!!q.pm&&Math.abs(s.y-q.y)<2&&Math.hypot(s.x-q.x,s.z-q.z)<=CONFIG.pasar.alcance+CIR.margen;
function municionPasa(w,j,id,dato,js){
  const ev=w.mis.ev,P=String(dato).split(":"),vale=(k,n)=>Object.hasOwn(CONFIG.municion,k)&&Number.isInteger(n)&&n>0&&n<=CONFIG.municion[k].limite;
  if(id==="sobra"){
    const [de,k]=P,n=+P[2],c=de+":"+k,q=js.find(o=>o.id===+de);
    if(!vale(k,n)||!((j.pasado?.get(c)||0)>=n))return;
    j.pasado.set(c,j.pasado.get(c)-n);if(q)ev.push(["ciclo",{t:"pasaNo",j:q.id,id:k,n,lleno:1}]);
    return;
  }
  const n=+P[1],q=js.find(o=>o.id===+P[0]);
  if(!vale(id,n))return;
  if(w.duelo||!q||q===j||!pasaCerca(j.st,q.st)){ev.push(["ciclo",{t:"pasaNo",j:j.id,id,n}]);return;}
  const M=q.pasado||(q.pasado=new Map()),c=j.id+":"+id;M.set(c,(M.get(c)||0)+n);
  ev.push(["ciclo",{t:"pasa",j:j.id,q:q.id,id,n}]);
}
// lo que el alijo no aceptó vuelve a la mochila de j. Su pantalla ya lo mostraba guardado: se le manda el alijo de nuevo, aunque no haya cambiado
function alijoDevuelve(j,ev,id,n,seg,lejos){
  ev.push(["ciclo",{t:"sobra",j:j.id,id,n,seg:+seg||0,...(lejos?{lejos}:{})}]);
  if(j.misVistas)delete j.misVistas.alijo;
}
// [cosa, acción, dato] que no son de una misión. true si era de aquí
function cicloUsar(w,j,[que,accion,dato],js){
  const ev=w.mis.ev,s=j.st;
  if(que==="cura"){
    const q=js.find(k=>k.id===dato),a=ARMAS[DARDO];
    if(q&&q!==j&&!w.duelo&&!s.inmovil&&j.vocacion==="medica"&&!(j.esperaCura>0)&&q.st.hp>0&&!q.st.inmovil&&Math.hypot(q.st.x-s.x,q.st.z-s.z)<a.alcance*1.3){
      const n=Math.min(a.cura,hpMax(q.prog)-q.st.hp);
      j.esperaCura=a.cad;q.st.hp+=n;ev.push(["ciclo",{t:"cura",j:j.id,q:q.id,n:Math.round(n)}]);
    }
    return true;
  }
  if(que==="ciclo"){ // el bono de volver al refugio (salidaCierra). No más que lo que da la mejor racha sobre lo ganado en esta salida, y una vez
    if(accion==="bono"&&!w.duelo&&dato>0){j.xpAlijo=(j.xpAlijo||0)+Math.min(dato,Math.ceil(Math.max(0,xpTotal(j.prog)-(j.xpSale??Infinity))*(CONFIG.base.bonoRegreso.xp+VOL_.racha.paga*VOL_.racha.topeMax)));j.xpSale=Infinity;}
    return true;
  }
  if(que==="pasa"){municionPasa(w,j,accion,dato,js);return true;}
  if(que==="hab"){habServidor(w,j,accion,dato,js);return true;}
  if(que==="aire"){ // el compresor de la calle: una vez por jugador y por salida
    if(accion==="compresor"&&!w.duelo&&!s.pm&&!s.inmovil&&compresorToma(j.comp||(j.comp=new Set()),dato,s))ev.push(["ciclo",{t:"compresor",j:j.id,id:dato}]);
    return true;
  }
  if(que==="enfermeria"){if(accion==="antidoto")infeccionFrena(j);else enfermeriaUsar(w,j,accion,js);return true;}
  if(que==="taller"){if(!w.duelo)tallerUsar(w.alijo,j,accion,dato,js,e=>ev.push(["ciclo",e]));return true;}
  if(que==="vecinos"){if(accion==="correa"&&!w.duelo&&s.pm&&!s.inmovil&&vecArregla(w.vec,w.alijo))ev.push(["ciclo",{t:"correa",j:j.id}]);return true;}
  if(que==="tablero"){const r=w.duelo?null:tableroUsar(w.alijo,w.mis,j,dato);if(r)ev.push(["ciclo",{...r,j:j.id}]);return true;}
  if(que==="com"){if(w.duelo)return true;comUsar(j,accion,dato);return true;}
  if(que==="calle"){if(!w.duelo)calUsar(j,accion,dato);return true;}
  if(que==="botin"){sueloUsar(w,j,accion,dato);return true;}
  if(que==="bulto"){bultoUsar(w,j,accion,dato);return true;}
  if(que!=="alijo")return false;
  const [id,cuantos,seg]=String(dato).split(":"),A=w.alijo,kg=cicloKilos(id);
  let n=Math.floor(+cuantos);
  if(accion==="mejora"){ // dato: "almacen", "enfermeria", "taller" o "mochila", y el nivel que veía al pedirla. Si ya subió (la pidieron los dos, o doble clic), no se cobra la que sigue
    const sala=Object.hasOwn(SALAS,id),nv=sala?A[SALAS[id][0]]:Math.max(n,j.moch||0);
    if(!s.pm||s.inmovil||!sala&&id!=="mochila"||!Number.isInteger(n)||n<0)return true;
    if(n!==nv){if(sala&&n<nv&&A.ultimo!==j)ev.push(["ciclo",{t:"nohay",j:j.id,por:"ya"}]);return true;}
    if(!alijoMejora(A,id,nv)){if(mejoraCuesta(id,nv)&&A.ultimo!==j)ev.push(["ciclo",{t:"nohay",j:j.id,por:"falta"}]);return true;}
    alijoUltimo(A,j);if(!sala)j.moch=nv+1;
    ev.push(["ciclo",{t:"mejora",j:j.id,que:id,n:nv+1}]);
    return true;
  }
  if(kg<0||!(n>0&&n<=500))return true;
  if(!s.pm||s.inmovil){if(accion==="pon")alijoDevuelve(j,ev,id,n,seg,1);return true;} // ya no está ahí: lo que sacó de su mochila vuelve a ella
  if(accion==="pon"){
    const cabe=kg?Math.min(n,Math.floor((alijoTope(A)-alijoKilos(A)+1e-6)/kg)):n;
    if(cabe<n)alijoDevuelve(j,ev,id,n-Math.max(0,cabe),seg);
    if(cabe<=0)return true;
    if(w.sacaron)delete w.sacaron[id];
    A.stock[id]=(A.stock[id]||0)+cabe;armGuarda(A,j.arm,id);
    if(id==="cartucho")for(let i=0;i<cabe;i++)A.cart.push(clamp(+seg||0,0,AIRE_.cartuchos.militar));
    j.xpAlijo=(j.xpAlijo||0)+alijoPaga(A,alijoXP(id,cabe)); // se paga junto al terminar el paso
  }else if(accion==="saca"){
    n=Math.min(n,A.stock[id]||0);const sacaron=w.sacaron||(w.sacaron={}); // quién se llevó lo último de cada cosa
    if(!n){const q=sacaron[id];if(q&&q!==j.id)ev.push(["ciclo",{t:"nohay",j:j.id,por:"saco",q}]);return true;}
    if(n<A.stock[id])A.stock[id]-=n;else{delete A.stock[id];sacaron[id]=j.id;}
    A.sacado+=alijoXP(id,n);armSaca(A,j.arm,id);
    ev.push(["ciclo",{t:"saca",j:j.id,id,n,cart:id==="cartucho"?A.cart.splice(0,n):[]}]);
  }
  return true;
}
// un paso de dt segundos. Va antes que las misiones: deja en j.usos solo lo de ellas
function redPasoCiclo(w,js,dt){
  redEnMundo(w,js,()=>{
    perrosPaso(dt);
    const ev=w.mis.ev;w.enfEspera=Math.max(0,(w.enfEspera||0)-dt);
    for(const j of js){
      const s=j.st,[peso,ahogo,,desmayo,chaleco]=j.ciclo;
      j.armadura=chaleco||0;if(!j.arm)j.arm=armNueva();
      s.peso=Math.min(1,peso);s.regen=ahogo?AIRE_.ahogo.estamina:1;
      if(!s.pm&&j.xpPm!==false)j.xpSale=xpTotal(j.prog);j.xpPm=!!s.pm; // con cuánta XP salió, para el bono de volver
      if(s.pm&&j.comp)j.comp.clear(); // volvió al refugio: la próxima salida los tiene todos
      infeccionPaso(j,dt);
      j.esperaCura=Math.max(0,(j.esperaCura||0)-dt);
      if(j.habT)for(const k in j.habT)j.habT[k]-=dt;
      j.usos=j.usos.filter(u=>!cicloUsar(w,j,u,js));
      if(j.xpAlijo>=1){const xp=Math.round(j.xpAlijo);j.xpAlijo=0;if(sumarXP(j.prog,xp))s.hp=hpMax(j.prog);ev.push(["ciclo",{t:"guarda",j:j.id,xp}]);}
      if(desmayo&&!j.caida&&!j.avisoDesmayo)redCae(j,"desmayo");
      j.avisoDesmayo=!!desmayo; // un aviso vale una vez: hay que dejar de mandarlo para volver a caer
    }
    for(const j of js){
      const c=j.caida,s=j.st;
      if(!c)continue;
      if(c.k!=="desmayo")s.hp=0; // así los enemigos lo dejan
      c.t=Math.max(0,c.t-dt);
      if(j.ciclo[5]&&!w.duelo&&js.every(k=>k===j||k.ausente)){c.t=0;c.lev=0;} // sin nadie a quien esperar, se vuelve cuando uno quiere
      if(c.k!=="muerto"){
        // lo levanta el compañero que mantenga la tecla al lado; solo en la sala, se levanta él mismo
        const q=js.every(k=>k===j||k.ausente)?(j.ciclo[2]?j:null):js.find(k=>k!==j&&!k.st.inmovil&&k.st.hp>0&&k.ciclo[2]&&!!k.st.pm===!!s.pm&&Math.abs(k.st.y-s.y)<2&&caidoDist(s,k.st.x,k.st.z)<CAIDA_.alcanza+CIR.margen);
        const pe=!q&&perroLevanta(j),ur=habUrgencia(j,js),com=comLevanta(c,dt),alza=q||ur||pe||com>0; // com: lo está levantando gente de una comunidad (comunidades.js)
        c.de=q?q.id:pe?-2:com?-1:0; // -2: el perro
        c.falta=pe?HAB.veterinario.extra.levanta:!q&&com?com:q===j?CAIDA_.segundoAliento:q&&q.vocacion==="medica"?CAIDA_.revivirMedico:CAIDA_.revivir;
        c.lev=alza?c.lev+dt:Math.max(0,c.lev-dt); // si lo interrumpen no se pierde todo de golpe
        s.arrastra=!alza; // mientras lo levantan se queda quieto
        if(ur||alza&&c.lev>=c.falta){
          j.caida=null;s.inmovil=s.arrastra=false;s.hp=hpMax(j.prog)*CAIDA_.vidaAlRevivir;s.invuln=2;
          ev.push(["ciclo",{t:"arriba",j:j.id,q:(ur||q||pe)?.id||0,...(ur||q||pe?{}:{com:c.comE.hu.ci,de:c.comE.hu.cuerpo})}]);if(!q&&!ur&&!pe)comDice(c.comE,"levanta",j);
          continue;
        }
      }
      if(c.t>0)continue;
      if(c.k==="muerto"){
        if(w.duelo&&w.ronda&&w.ronda.f!=="espera")continue; // lo levanta la ronda siguiente
        j.caida=null;j.caidas++;s.inmovil=false;s.hp=hpMax(j.prog);s.invuln=2;s.sta=100;s.exh=false;
        torreSuelta(s);if(j.inf)j.inf.t=j.inf.fr=0; // sigue infectado, pero desde la primera etapa
        if(w.duelo)dueloVuelve(j);
        else if(w.prueba){const p=jefxPrueba(w)||(w.prueba==="sudario"?SUD:ARI).pruebaEn;ponerEn(s,p.x,p.y,p.z,null);}else pmPoner(s,PMR.pasos[0].a); // practicando con el Ariete: de vuelta frente a él
        ev.push(["ciclo",{t:"vuelve",j:j.id}]);
      }else{s.arrastra=false;j.caida={k:"muerto",t:CAIDA_.reaparecer,lev:0};ev.push(["ciclo",{t:"muere",j:j.id}]);}
    }
  });
}
// los que están en el suelo: [id, cómo, segundos, cuánto lo han levantado (0 a 1), quién]
const caidasVer=js=>js.filter(j=>j.caida).map(j=>[j.id,j.caida.k,red2(j.caida.t),red2(Math.min(1,j.caida.lev/(j.caida.falta||1))),j.caida.de||0]);
