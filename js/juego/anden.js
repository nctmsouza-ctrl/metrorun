/* Metrorunners · js/juego/anden.js — la pelea por el andén en «Último turno» (reglas). El derrumbe junto a PM-01 tapaba el tren y también a Los Topos: al sacarlo, entran a tomarse la estación.
     p.an 0 nada · 1 se abrió un hueco: esperan al otro lado, sin disparar · 2 la pelea · 3 los que quedan se van · 4 listo. Se guarda solo si está listo; si todos dejan el túnel, vuelve a empezar.
     El carro (p.ca) viene por la vía poniente tapándolos. Con el cambio de vía (mantener E, p.cam) antes de que pase, se va a la otra vía y se vuelca. Si llega al andén, se bajan más.
     A los últimos se les puede dejar ir: después, en el campamento, la zapata sale a mitad de precio (topoCobra). Si alguien les dispara (p.sana), pelean hasta el final y cuesta lo de siempre.
   Corre igual jugando solo y en el servidor. Lo que se ve, en anden-vista.js; números, en CONFIG.conductor.pelea. Script clásico: va después de tunel-l5.js y antes de conductor.js. */
"use strict";
const AND={nada:0,hueco:1,pelea:2,van:3,listo:4},PEA=CN_.pelea,PEA_CA=PEA.carro;
const andNuevo=(g,libre)=>({an:libre&&(g.an===undefined||g.an)?AND.listo:AND.nada,ant:0,ca:null,cam:0,sana:false,deja:!!g?.deja,aviso:0}); // una partida de antes que ya lo tenía despejado no pelea
const andGuardado=p=>({an:p.an===AND.listo?1:0,deja:p.deja});
const andFoto=p=>({an:p.an,ca:p.ca&&p.ca.map(red2),cam:red2(p.cam),deja:p.deja});
// ¿dejan tranquilos a los jugadores? null: no es asunto de esta pelea
const andPaz=p=>p.an===AND.listo||p.an===AND.nada?null:p.an===AND.hueco||p.an===AND.van&&!p.sana;
// j le pegó a uno. true: era de esta pelea
function andGolpe(p){
  if(p.an===AND.listo)return false;
  if(p.an===AND.hueco){p.an=AND.pelea;p.ant=0;}else if(p.an===AND.van&&!p.sana){p.sana=true;p.aviso=1;}
  return true;
}
// el cambio de vía: se puede mientras el carro no haya pasado
const andCambio=p=>p.an===AND.pelea&&p.cam<1&&(!p.ca||p.ca[2]===0&&p.ca[0]>PEA.cambio.pasa)?{x:conX(PEA.cambio.lado),y:0,z:conZ(PEA.cambio.d),r:PEA.cambio.r}:null;
// el choque del carro, uno para todas las salas: antes de simular una se pone como ella lo tiene
function andCajas(p){
  const b=TUNEL.carro;if(!b)return;const c=p.ca;if(!c){b.y0=-60;b.y1=-59;return;}
  const v=c[2]===2,A=(v?PEA_CA.alto+0.2:PEA_CA.ancho)/2,L=PEA_CA.largo/2,x=conX(c[1]),z=conZ(c[0]);
  Object.assign(b,{x0:x-A,x1:x+A,z0:z-L,z1:z+L,y0:0,y1:v?PEA_CA.ancho*0.8:PEA_CA.alto});
}
// a quien le toca el carro encima lo echa hacia el andén
function andEmpuja(p,V){
  const b=TUNEL.carro;for(const j of V){const s=j.st;if(s.x+R<=b.x0||s.x-R>=b.x1||s.z+R<=b.z0||s.z-R>=b.z1+0.1||s.y>=b.y1-0.1)continue;
    const izq=s.x<(b.x0+b.x1)/2;ponerEn(s,izq?b.x0-R-0.1:b.x1+R+0.1,s.y,s.z,s.face);hurt(PEA_CA.dano,j);}
}
function andSale(p,js){conTopos(p,TUNEL.anden.slice(0,Math.min(TUNEL.anden.length,PEA.gente+js.length-1)),js);}
const andGrupo=()=>humComunidad(humW(),TUNEL.ci).gr[0];
// se bajan del carro cuando llega
function andBajan(p,js){
  const W=humW(),c=humComunidad(W,TUNEL.ci),n=PEA_CA.trae+(js.length>2?1:0),d=p.ca[0];
  for(let i=0;i<n;i++){const s={g:0,i:c.sl.length,puesto:{x:conX(p.ca[1]+(i%2?1.8:0.2+i*0.2)),z:conZ(d+PEA_CA.largo/2+1+i),f:Math.PI/2},e:null,t:Infinity};c.sl.push(s);humAparece(c,s,W.t);if(s.e)p.topos.push(s.e);}
  c.gr[0].n+=n;c.gr[0].vivos=p.topos.slice();
}
function andPaso(p,dt,js,V,ev){
  if(p.an===AND.listo)return;
  if(p.an&&p.solo>CN_.abandona){conLimpia(p);Object.assign(p,{an:AND.nada,ca:null,cam:0,sana:false});return;}
  if(p.aviso){p.aviso=0;ev.push({t:"sana"});}
  if(p.an===AND.nada){if(p.derr[0]>=PEA.hueco&&V.length){p.an=AND.hueco;p.ant=0;p.sana=false;conLimpia(p);andSale(p,js);ev.push({t:"hueco"});}return;}
  p.ant+=dt;
  if(p.an===AND.hueco){if(p.derr[0]>=1){if(p.libre===undefined)p.libre=p.ant;if(p.ant-p.libre>=PEA.antes){p.an=AND.pelea;p.ant=0;}}if(p.an!==AND.pelea)return;}
  p.libre=undefined;
  if(!p.ca&&p.an===AND.pelea){p.ca=[PEA_CA.d,PEA_CA.lado,0];ev.push({t:"asalto"});}
  const g=andGrupo(),T=humW().t;
  if(p.an===AND.pelea){
    // saben a qué vienen: no se devuelven a su puesto aunque los pierdan de vista
    if(V.length&&(g.est!=="combate"||!g.obj||!humVivo(g.obj))){const e=p.topos[0],j=e&&V.reduce((m,q)=>Math.hypot(q.st.x-e.x,q.st.z-e.z)<Math.hypot(m.st.x-e.x,m.st.z-e.z)?q:m);if(j&&!jugadorOculto(j))Object.assign(g,{est:"combate",obj:j,ult:{x:j.st.x,y:j.st.y,z:j.st.z},ultT:T});}
    andCambia(p,dt,js,ev);andCarro(p,dt,js,V,ev);
    if(p.ant>3&&p.topos.length<=PEA.quedan){
      if(!p.topos.length){andTermina(p,ev);return;}
      p.an=AND.van;p.ant=0;Object.assign(g,{est:"calma",obj:null,perdidos:0});
      p.topos.forEach((e,i)=>{const h=e.hu;Object.assign(h,{visto:null,mo:null,cub:null,ruta:null});h.s.puesto={x:conX(i%2?3.6:1.4),z:conZ(PEA.sale+4+i*2),f:Math.PI/2};});
      ev.push({t:"rinden"});
    }
  }else if(p.an===AND.van){
    if(!p.sana){
      Object.assign(g,{est:"calma",obj:null});
      for(const e of p.topos.slice())if(p.ant>4&&conD(e)>PEA.sale||p.ant>PEA.seVan&&distJugadores(e.x,e.z)>25){removeEnemy(e);p.topos.splice(p.topos.indexOf(e),1);p.deja=true;}
    }
    if(!p.topos.length)andTermina(p,ev);
  }
}
function andTermina(p,ev){if(p.sana)p.deja=false;p.an=AND.listo;for(const [k,v] of p.manos)if(v==="cambio")p.manos.delete(k);ev.push({t:"anden",deja:p.deja});}
function andCambia(p,dt,js,ev){
  if(!andCambio(p))return;const n=conManos(p,js,"cambio").length;if(!n)return;
  p.cam=Math.min(1,p.cam+dt/PEA.cambio.seg*(1+0.6*(n-1)));if(p.cam>=1){for(const [k,v] of p.manos)if(v==="cambio")p.manos.delete(k);ev.push({t:"cambia"});}
}
function andCarro(p,dt,js,V,ev){
  const c=p.ca,K=PEA.cambio;if(c[2]>1)return;
  const antes=c[0];c[0]-=(c[2]===1?PEA_CA.vel*2.2:PEA_CA.vel)*dt; // en la bajada del cambio se embala
  if(c[2]===0&&p.cam>=1&&antes>K.pasa&&c[0]<=K.pasa)c[2]=1;
  if(c[2]===1){
    c[1]=lerp(PEA_CA.lado,-PEA_CA.lado,suave(clamp((K.pasa-c[0])/(K.pasa-K.cae),0,1)));
    if(c[0]<=K.cae){c[2]=2;ev.push({t:"vuelca"});for(const e of p.topos)if(Math.hypot(e.x-conX(c[1]),e.z-conZ(c[0]))<PEA_CA.revienta){e.stun=2;hitEnemy(e,e.max*0.5,0,0,1,0.5,V[0]||js[0]);}}
  }else if(c[0]<=PEA_CA.llega){c[2]=3;andBajan(p,js);ev.push({t:"llegaCarro"});}
  andCajas(p);andEmpuja(p,V);
}
