/* Metrorunners · js/juego/hernan.js — Hernán, el herido que Catalina no puede bajar sola de City Point. Reglas; lo que se ve, en hernan-vista.js; la escena y el voto, en rescates.js.
     antes de decidir   al hablarle a Catalina, ella cuenta y le endereza la pierna: él grita y eso trae la oleada (herAntes). Desde que se decide, corre su aire
     carga              uno lo lleva en brazos: sin arma, sin correr y sin trepar (pzLleva). Lo deja en el suelo con E, si cae o si se va. Catalina va con él: camina detrás de
                        quien lo lleva y, si está en el suelo, se arrodilla a su lado. Adentro de PM-01 el aire es limpio y el reloj se detiene; se acuesta en la segunda camilla
     tarde              se le acabó el aire en el camino: queda ahí, con ella al lado, hasta que le pidan seguir
   q.h = {e: HER_E, j: quién lo lleva, x, y, z, pm: ¿ya está en PM-01?, aire: s que le quedan, n: avisos dados, antes: s desde que le hablaron}. Con Catalina en casa y "carga" guardado, está en la camilla.
   Corre igual jugando solo y en el servidor. Script clásico: va después de rescates.js. */
"use strict";
const HER_=RSC_.quienes.medica.hernan,HER_E={queda:0,brazos:1,suelo:2,cama:3,muerto:4};
const herNuevo=()=>({e:0,j:null,x:HER_.x,y:RSC_.quienes.medica.y,z:HER_.z,pm:false,aire:HER_.aire,n:0,antes:0});
const herDe=p=>p&&p.on?p.q.medica.h:null;
// ¿todavía hay que llevarlo? Mientras tanto Catalina no se separa de él
const herVa=q=>!!q.h&&q.trato==="carga"&&q.h.e<HER_E.cama;
// lo que lleva j en brazos, con la misma forma que una pieza (pzLleva), o null
const herLleva=j=>{const h=herDe(MISR.resc);return h&&h.e===HER_E.brazos&&h.j===misId(j)?HER_.peso:null;};
// dónde hay que estar para tomarlo, dejarlo o acostarlo
function herLugar(p,que){
  const q=p.on&&p.q.medica,h=q&&q.h;if(!h||!herVa(q)||q.f!==RESC_FASE.sigue&&q.f!==RESC_FASE.casa)return null;
  if(que==="toma")return h.e===HER_E.brazos?null:{x:h.x,y:h.y,z:h.z,r:HER_.r,pm:h.pm};
  if(h.e!==HER_E.brazos)return null;
  return que==="deja"?{x:h.x,y:h.y,z:h.z,r:8,pm:h.pm}:que==="acuesta"&&h.pm?{...HER_.cama,pm:true}:null;
}
// al dejarlo queda tendido delante de quien lo llevaba, si ahí hay piso y no hay pared; si no, a sus pies
function herTiende(h,s){
  const fx=-Math.sin(s.face),fz=-Math.cos(s.face),x=h.x+fx*0.75,z=h.z+fz*0.75;
  if(rayHit(qBoxes(Math.min(h.x,h.x+fx*1.4),Math.max(h.x,h.x+fx*1.4),Math.min(h.z,h.z+fz*1.4),Math.max(h.z,h.z+fz*1.4)),h.x,h.y+0.5,h.z,fx,0,fz,0,1.4)<1.35)return;
  const d=rayHit(qBoxes(x-0.1,x+0.1,z-0.1,z+0.1),x,h.y+0.4,z,0,-1,0,0,1),y=d<1?h.y+0.4-d:groundYAt(x,z);if(Math.abs(y-h.y)<0.25)Object.assign(h,{x,y,z});
}
function herBaja(h,j,cae){if(!cae&&!h.pm)herTiende(h,j.st);Object.assign(h,{e:HER_E.suelo,j:null});return{t:"baja",o:"medica",j,cae};}
// j ya está al lado (lo revisa quien llama). Devuelve lo que pasó, o null
function herUsar(p,j,que){
  const q=p.q.medica,h=q.h,yo=misId(j);if(herLugar(p,que).pm!==enMetro(j))return null;
  if(que==="toma"){
    if(misionCarga(j)||pzOcupado(j))return null;
    const primera=h.e===HER_E.queda;Object.assign(h,{e:HER_E.brazos,j:yo});
    if(q.f===RESC_FASE.sigue)rescGuia(q,j);
    return{t:"alza",o:"medica",j,primera};
  }
  if(h.j!==yo)return null;
  if(que==="deja")return herBaja(h,j);
  Object.assign(h,{e:HER_E.cama,j:null});return{t:"acuesta",o:"medica",j};
}
// desde que le hablan hasta el grito. true mientras falte
function herAntes(q,o,dt,ev){
  const h=q.h,C=RSC_.quienes[o];if(!h||h.antes>=HER_.grita)return false;
  const a=h.antes;h.antes+=dt;
  if(a<HER_.cuenta&&h.antes>=HER_.cuenta)ev.push({t:"cuenta",o});
  if(h.antes>=HER_.grita){ev.push({t:"grita",o});emitNoise(q.x,q.z,HER_.ruido,"world");rescLanza(q,C);}
  return true;
}
// un paso: su aire y quien lo lleva
function herPaso(p,dt,js,ev){
  const q=p.q.medica,h=q.h,o="medica";
  if(p.r.medica.trato==="carga"&&q.f===RESC_FASE.casa&&h.e===HER_E.queda)h.e=HER_E.cama; // partida guardada: ya estaba en la camilla
  if(h.e===HER_E.brazos){
    const j=js.find(k=>misId(k)===h.j),s=j&&j.st;
    if(!j||j.ausente||s.hp<=0||s.inmovil||h.pm&&!enMetro(j))ev.push(herBaja(h,j,true)); // cayó, se fue, se le cortó la conexión o iba a sacarlo de nuevo a la calle
    else if(s.onGround&&s.trepa==null)Object.assign(h,{x:s.x,y:s.y,z:s.z,pm:enMetro(j)}); // el último suelo firme: ahí queda si lo deja
  }
  if(h.pm||!(q.f===RESC_FASE.adios&&!q.trato||q.f===RESC_FASE.sigue&&herVa(q)))return;
  if(h.espera){if(!js.some(j=>rescVale(j)&&Math.hypot(j.st.x-h.x,j.st.z-h.z)<RSC_.quienes.medica.adios.r&&Math.abs(j.st.y-h.y)<3))return;h.espera=false;} // partida continuada: su aire no corre hasta que lleguen a buscarlo
  h.aire=Math.max(0,h.aire-dt);
  if(q.f!==RESC_FASE.sigue)return; // sin decidir y sin aire, lo resuelve rescDecide
  if(h.n<HER_.avisa.length&&h.aire<=HER_.aire*HER_.avisa[h.n])ev.push({t:"aguja",o,n:h.n++});
  if(h.aire<=0){
    const j=js.find(k=>misId(k)===h.j);Object.assign(h,{e:HER_E.muerto,j:null});q.trato=p.r.medica.trato="tarde";q.de=null;ev.push({t:"muere",o,j});
  }
}
// Catalina mientras hay que llevarlo: al lado de él si está en el suelo; detrás de quien lo lleva si va en brazos. La llama rescSigue. true si ya hizo lo suyo
function herEscolta(q,dt,js){
  const h=q.h;if(h.e===HER_E.brazos)return false;
  if(h.e===HER_E.suelo){
    const u=q.rastro.at(-1)||[q.x,q.y,q.z];if(rescLejos(u,[h.x,h.y,h.z])>0.3)q.rastro.push([h.x,h.y,h.z]);
    rescAnda(q,Math.min(Math.max(0,rescFalta(q)-0.95),RSC_.vel[1]*0.6*dt));
    if(Math.hypot(h.x-q.x,h.z-q.z)<1.2)q.g=Math.atan2(q.x-h.x,q.z-h.z);
  }
  return true;
}
const herFoto=h=>[h.e,h.j===null?-1:h.j,red2(h.x),red2(h.y),red2(h.z),h.pm?1:0,Math.ceil(h.aire),h.antes>=HER_.grita?1:0];
const herLee=(h,f)=>Object.assign(h,{e:f[0],j:f[1]<0?null:misMio(f[1]),x:f[2],y:f[3],z:f[4],pm:!!f[5],aire:f[6],antes:f[7]?HER_.grita:Math.min(h.antes,HER_.grita-0.01)});
