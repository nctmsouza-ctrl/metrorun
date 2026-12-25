/* Metrorunners · js/juego/pesadillas-recado.js — reglas de Los Recados. Se quedaron con un recado sin entregar y se lo siguen pasando: tres contorsionistas de un metro que andan sobre las manos, con el cuerpo cerrado
   en anillo y las piernas por encima de la espalda haciendo bocina. El recado es una luz que se lanzan de boca en boca, con el jugador al medio.
   Solo le duele de verdad a la que lleva la luz (x[0]&4), sobre todo en la garganta. Las otras apenas lo sienten, salvo cuando quedan clavadas. Ningún aviso va pintado en el piso (pesadillas-recado-vista.js):
     pase     la que tiene la luz la hace crecer en la garganta mientras otra la espera (aguarda) con la bocina abierta: la línea entre las dos es por donde va a pasar. Se sale de la línea, se salta,
              o se le dispara a la garganta antes de que la suelte (atora). La que la recibe (espera) la devuelve más rápido; al final de la cadena la última queda jadeando (jadea), abierta
     latiga   de cerca: las piernas se desenrollan por encima y caen adelante. Angosto: se esquiva hacia el lado, y las piernas quedan clavadas (clavada) un momento
     flecta   se encoge y voltea por el lado del jugador para quedar detrás, y que el próximo pase lo cruce
     eco      cuando queda una sola ya no tiene a quién pasársela: la luz rebota en los muros hasta apagarse, y la recupera
   A quien le llega la luz lo delatan: van para allá las demás del piso, y El Ovillo parte rodando.
   Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-ovillo.js. */
"use strict";
PES_T.recado={vida:1.45,vel:4.7,anda:1.15,giro:7,r:0.34,h:1.12,blanco:0.5,xp:1.5,kb:0.35,debil:2.3,ver:26,pausa:[0.4,1.1],manada:3,
  sin:0.35,abierta:1.15,                // cuánto le entra a la que no lleva la luz · y a la que quedó abierta
  pase:1.25,otra:0.72,recoge:0.36,luzVel:[8.4,10,11.6,13],luzR:0.42,luzY:0.62,dano:1.5,bota:5, // s de aviso del primero y de los que siguen · s que demora en tragarla · m/s según qué pase es · m de ancho y de alto a que vuela
  cadena:[2,4],descansa:[1.5,3],lanza:0.5,jadea:2.1,delata:34,quiebra:0.1,atora:2.7, // pases por cadena · s entre cadenas · parte de su vida que hay que quitarle por la garganta para cortarla
  latiga:1.02,llega:1.85,golpea:1.7,clavada:1.15,
  flecta:0.62,voltea:0.66,pasa:2.7,patada:0.55, // pasa: m más allá del jugador donde cae
  eco:1.3,ecoVel:9.5,ecoLargo:19,ecoMuros:4,
  sola:5.2,entrega:2.6,espera2:1.6};
PES_PLAN.recado=[["latiga",0,1.75,3]]; // lo demás lo decide el grupo
PES.corta.push("pase","latiga","flecta","eco");
PES_ACC.push("pase","aguarda","espera","jadea","atora","latiga","clavada","flecta","voltea","eco","entrega"); // al final: en red viajan por su número
for(const k of["aguarda","espera","lanza","jadea","atora","clavada","voltea","entrega"])PES_CALMA.add(k);
const REC_ABIERTA=new Set(["jadea","atora","clavada"]),REC_LUZ=a=>!!(a.x[0]&4);
// x[1] de la que la espera: de dónde viene la luz, a qué velocidad y a qué distancia, en un solo número
const recCodigo=(dx,dz,k)=>Math.round((Math.atan2(dz,dx)+6.28318)%6.28318*100)*10000+k*1000+Math.round(Math.min(99,Math.hypot(dx,dz))*10);
const recViaje=a=>{const n=a.x[1],d=n%1000/10,g=(n/10000|0)/100;return{d,c:Math.cos(g),s:Math.sin(g),T:Math.max(0.05,d/PES_T.recado.luzVel[(n/1000|0)%10&3])};};
// dónde va la luz: u de 0 (sale) a 1 (llega a la boca de e)
const recLuzEn=(e,v,u)=>[e.x+v.c*v.d*(1-u),e.z+v.s*v.d*(1-u)];
// por dónde rebota: hasta ecoMuros muros, siempre igual en todas las pantallas
function recEco(e,g){
  const C=PES_T.recado,L=[];let x=e.x,z=e.z,c=Math.cos(g),s=Math.sin(g),q=C.ecoLargo;const y=e.y+C.luzY;
  for(let i=0;i<=C.ecoMuros&&q>0.3;i++){const d=Math.max(0,Math.min(q,rayoMuro(x,y,z,c,0,s,q)-0.12));L.push([x,z,c,s,d]);q-=Math.max(0.3,d);x+=c*d;z+=s*d;
    const tx=pointInBox(x+c*0.2,y,z,0.02),tz=pointInBox(x,y,z+s*0.2,0.02);if(tx===tz){c=-c;s=-s;}else if(tx)c=-c;else s=-s;}
  return L;
}
const recEcoEn=(L,m)=>{for(const[x,z,c,s,d]of L){if(m<=d)return[x+c*m,z+s*m];m-=d;}return null;};
function recAlto(a){if(a.acc!=="voltea")return 0;const u=Math.min(1,a.t/PES_T.recado.voltea);return 4*u*(1-u)*0.42;}
function recMide(e,C){const a=e.pes;e.air=recAlto(a);e.h=a.acc==="clavada"||a.acc==="entrega"?0.95:C.h;}

/* ---- el grupo ---- lo comparten las tres: quién lleva la luz, cuánto falta para el próximo pase */
const recVivas=M=>M.L.filter(o=>o.hp>0&&enemies.includes(o));
function recDa(M,e){M.luz=e;for(const o of M.L){const p=o.pes,c=p.x[0]&3|(o===e?4:0);if(p.x[0]!==c)p.x=[c,p.x[1]];}}
const recLibre=o=>(o.pes.acc==="anda"||o.pes.acc==="recupera")&&!(o.stun>0);
const recVe=(e,o)=>!tapado(e.x,e.y+0.62,e.z,o.x,o.y+0.62,o.z);
// a quién se la pasa: mejor si la línea cruza a su presa
function recPara(e,j){
  let b=null,bn=1e9;for(const o of recVivas(e.pes.M)){if(o===e||!recLibre(o)||Math.abs(o.y-e.y)>0.9)continue;const d=pesD(o,e);if(d<2.2||d>16||!recVe(e,o))continue;
    const c=(o.x-e.x)/d,s=(o.z-e.z)/d,dx=j.st.x-e.x,dz=j.st.z-e.z,l=dx*c+dz*s,n=(l<0.4||l>d+1.5?4:0)+Math.abs(dz*c-dx*s)+d*0.05;if(n<bn){bn=n;b=o;}}
  return b&&[b,bn];
}
function recPide(e,o,T){const a=e.pes;a.M.va=o;a.gar=0;a.dura=T;pesPoner(e,"pase");o.pes.de=e;pesPoner(o,"aguarda");}
// le quita la luz a la que cayó: sale volando a la más cercana que quede
function recHereda(e){
  const M=e.pes.M,V=recVivas(M);M.t=1.4;M.va=null;if(!V.length)return;const o=V.reduce((b,q)=>pesD(q,e)<pesD(b,e)?q:b),d=pesD(o,e);recDa(M,null);
  if(d>16||Math.abs(o.y-e.y)>1){recDa(M,o);return;}o.pes.mansa=1;o.pes.x=[o.pes.x[0]&3,recCodigo(e.x-o.x,e.z-o.z,0)];pesPoner(o,"espera");M.luz=o;
}
/* a quien no lleva prendida su propia luz y se queda quieto, sin apuntar a nadie, el recado se le entrega */
const recOye=(M,j)=>!j.npc&&!pesLuz(j)&&(M.q.get(j)||0)>PES_T.recado.espera2;
function recEntrega(M,j){M.fin=1;recDa(M,null);for(const o of recVivas(M)){o.pes.fin=j;pesPoner(o,"entrega");}}
// la luz pasó de (x0,z0) a (x1,z1): a quién le llega
function recToca(e,x0,z0,x1,z1,ya){
  const C=PES_T.recado,M=e.pes.M,dx=x1-x0,dz=z1-z0,l=dx*dx+dz*dz||1e-6;
  for(const j of pesBlancos((x0+x1)/2,(z0+z1)/2,Math.sqrt(l)/2+C.luzR+0.1)){
    if(ya.has(j)||j.st.y-e.y>C.luzY-0.12||j.st.y-e.y<-1.5)continue;const u=clamp(((j.st.x-x0)*dx+(j.st.z-z0)*dz)/l,0,1);if(Math.hypot(j.st.x-x0-dx*u,j.st.z-z0-dz*u)>C.luzR)continue;
    if(recOye(M,j)){recEntrega(M,j);return true;}
    if(!pesPega(e,j,C.dano,C.bota,2.5))continue;ya.add(j);pesLlama(j.st.x,j.st.z,C.delata);
    for(const o of enemies)if(o.pes&&o.jx==="ovillo"&&o.pes.acc==="anda"&&pesD(o,j.st)<C.delata)o.pes.pausa=Math.min(o.pes.pausa,0.2);
  }
  return false;
}

// por dónde voltea: al costado del jugador que tenga más aire, y cae detrás
function recVuelta(e,j){
  const C=PES_T.recado,st=j.st,g=pesHacia(e,st),c=Math.cos(g),s=Math.sin(g),aire=l=>rayoMuro(st.x,st.y+0.7,st.z,-s*l,0,c*l,1.6),i=aire(-1),d=aire(1),l=i>d?-1:1,m=Math.min(0.95,Math.max(i,d)-0.42);
  if(m<0.62||Math.abs(st.y-e.y)>0.5)return null;const x=st.x+c*C.pasa,z=st.z+s*C.pasa;
  if(eOverlap(e,x,z)||tapado(st.x,st.y+0.7,st.z,x,st.y+0.7,z)||cuerpoSuelo(x,z,e.y,cuerpoPie(e),cuerpoClase(e).paso)<e.y-0.5||!pesRecta(e,e.x,e.z,st.x-s*l*m,st.z+c*l*m))return null;
  return{x0:e.x,z0:e.z,x1:st.x-s*l*m*2,z1:st.z+c*l*m*2,x2:x,z2:z,l}; // x1,z1: punto que tira de la curva
}
PES_ES.recado={
  nace(e,a,C){ // la primera trae a las otras dos; x[0]: qué cara, y 4 más si lleva la luz
    a.lug=simRnd()*6.283;a.reloj=a.lug;if(e.owner)return;const M=a.M={L:[e],luz:null,t:simRR(0.8,1.6),n:0,q:new Map(),va:null},c0=simRnd()*3|0;a.x=[c0,0];
    for(let i=1;i<C.manada;i++)for(let k=0;k<8;k++){const g=i*2.1+a.lug+simRR(-0.5,0.5)*k,r=simRR(1,1.9),o=spawnZombieAt("recado",e.x+Math.cos(g)*r,e.z+Math.sin(g)*r,{lvl:e.lvl,owner:e,y:e.y});
      if(o){o.leash=e.leash;o.pes.x=[(c0+i)%3,0];o.pes.M=M;M.L.push(o);o.slotM=i;break;}}
    recDa(M,e);
  },
  paso(e,C,a,dt){
    recMide(e,C);const M=a.M;if(!M||M.fin)return;const V=recVivas(M);if(V[0]!==e)return; // una sola lleva la cuenta del grupo
    M.t-=dt;for(const j of players){const st=j.st,q=Math.hypot(st.vx||0,st.vz||0)<0.35&&!st.sprinting;M.q.set(j,q?(M.q.get(j)||0)+dt:0);}
    if(!V.includes(M.luz)&&!V.some(o=>o.pes.acc==="espera"))recDa(M,e);
  },
  ataca(e,a,j,d,C){
    const M=a.M;if(!M)return false;const V=recVivas(M),L=REC_LUZ(a);
    if(L&&M.t<=0){
      if(V.length===1){if(d>1.5&&d<14&&pesLibreA(e,j)){M.t=99;a.gar=0;a.dura=null;const g=pesHacia(e,j.st),sesgo=[0,0,0.5,-0.5][simRnd()*4|0];a.x=[a.x[0],Math.round((g+sesgo+12.56637)%6.28318*100)];e.obj=j;a.dir=a.x[1]/100;pesPoner(e,"eco");return true;}}
      else{const p=recPara(e,j);if(p&&(p[1]<1.3||M.t<-1.6)){M.n=0;M.max=C.cadena[0]+(simRnd()*(C.cadena[1]-C.cadena[0]+1)|0);e.obj=j;recPide(e,p[0],C.pase*simRR(1,1.2));return true;}}
    }
    if(d<C.llega-0.1&&!V.some(o=>o!==e&&(o.pes.acc==="latiga"||o.pes.acc==="clavada")))return pesEscoge(e,a,j,d,C);
    if(!L&&V.length>1&&d>1.7&&d<4.6&&M.luz&&!V.some(o=>o.pes.acc==="flecta"||o.pes.acc==="voltea")){ // está del mismo lado que la luz: cruza
      const l=M.luz,g=Math.atan2(l.z-j.st.z,l.x-j.st.x),h=Math.atan2(e.z-j.st.z,e.x-j.st.x);if(Math.abs(ariGiro(g,h))<1.25&&recVuelta(e,j)&&!(a.vol>a.reloj)){a.vol=a.reloj+3.5;return pesEmpieza(e,"flecta",j);}}
    return false;
  },
  busca(e,a,j,d,C,dt){
    a.reloj+=dt;const M=a.M;if(!M)return null;const st=j.st,V=recVivas(M),g=Math.atan2(e.z-st.z,e.x-st.x),m=g+Math.PI,en=(q,r)=>[st.x+Math.cos(q)*r,st.z+Math.sin(q)*r],va=(q,r)=>{const p=en(q,r);return pesCabe(e,st,p)?p:null;};
    if(REC_LUZ(a)||V.length===1){ // la que lleva la luz guarda distancia y la que queda sola también
      const R=C.sola;if(d<R-1.2){for(const o of[0,0.5,-0.5,1,-1]){const p=va(g+o,Math.min(R+1,d+2));if(p&&pesRecta(e,e.x,e.z,p[0],p[1]))return[p[0],p[1],0.85,m];}return null;}
      if(d>R+2.5)return null;const p=va(g+a.lado*0.35,d);if(!p){a.lado*=-1;return[e.x,e.z,0,m];}return[p[0],p[1],0.42,m];
    }
    const l=M.luz&&enemies.includes(M.luz)?M.luz:e,gl=Math.atan2(l.z-st.z,l.x-st.x)+Math.PI,otras=V.filter(o=>o!==M.luz),i=otras.indexOf(e),cerca=i===(Math.floor(M.reloj2=(M.reloj2||0)+dt*0.12)&1); // una se arrima a pegar y la otra se pone al frente de la luz; se turnan
    if(cerca&&a.pausa<=0.2)return null;const r=cerca?2.6:3.8+0.7*Math.sin(a.reloj*0.7);
    for(const o of[0.15*a.lado,0.6*a.lado,-0.6*a.lado,1.2*a.lado,-1.2*a.lado]){const p=va(gl+o,r);if(p){const q=Math.hypot(p[0]-e.x,p[1]-e.z);return q<0.5?[p[0],p[1],0.25,m]:[p[0],p[1],q>2?1:0.6,q>2?undefined:m];}}
    return null;
  },
  golpe(e,a,dmg,z,j,C){
    const L=REC_LUZ(a);if(a.acc==="entrega")return 0;
    dmg*=REC_ABIERTA.has(a.acc)?C.abierta*(z===1?C.debil:1):L?(z===1?C.debil:1):C.sin;
    if(z===1&&L&&(a.acc==="pase"||a.acc==="eco")&&a.t<pesDura(a,C,a.acc)&&(a.gar=(a.gar||0)+dmg)>e.max*C.quiebra){a.gar=0;if(a.M)a.M.t=C.atora+0.6;pesPoner(e,"atora");}
    return dmg;
  },
  muere(e,a){const M=a.M;if(!M||M.fin)return;if(REC_LUZ(a)||M.luz===e)recHereda(e);},zona:true
};
PES_HACE.recado={
  pase(e,a,dt,C){
    const M=a.M,o=M&&M.va,T=pesDura(a,C,"pase");if(!o||o.hp<=0||!enemies.includes(o)||o.pes.acc!=="aguarda"){if(M)M.t=0.5;pesListo(e);return 0;}
    pesQuieta(e,dt,pesHacia(e,o),7);
    if(a.t>=T){recDa(M,null);M.luz=o;M.va=null;o.pes.mansa=0;o.pes.x=[o.pes.x[0]&3,recCodigo(e.x-o.x,e.z-o.z,Math.min(3,M.n))];pesPoner(o,"espera");pesPoner(e,"lanza");}
    return 0;
  },
  aguarda(e,a,dt){const o=a.de;if(!o||o.hp<=0||o.pes.acc!=="pase"||a.M.va!==e){pesListo(e);return 0;}return pesQuieta(e,dt,pesHacia(e,o),7);},
  lanza(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.lanza)pesListo(e);return 0;},
  // la luz viene volando hacia su boca
  espera(e,a,dt,C){
    const v=recViaje(a),M=a.M,u0=Math.min(1,Math.max(0,a.t-dt)/v.T),u1=Math.min(1,a.t/v.T);pesQuieta(e,dt,Math.atan2(v.s,v.c),7);
    if(a.t<=dt*1.5)a.ya=new Set();if(!a.mansa&&u0<1){const p=recLuzEn(e,v,u0),q=recLuzEn(e,v,u1);if(recToca(e,p[0],p[1],q[0],q[1],a.ya||(a.ya=new Set())))return 0;}
    if(u1>=1&&!REC_LUZ(a))recDa(M,e);
    if(a.t>=v.T+C.recoge){
      const j=e.obj||players[0],p=!a.mansa&&++M.n<M.max&&j&&pesSirve(j)?recPara(e,j):null;a.mansa=0;
      if(p){recPide(e,p[0],C.otra);}else{M.t=C.jadea+simRR(...C.descansa);if(M.n>=1)pesPoner(e,"jadea");else pesListo(e);}
    }
    return 0;
  },
  jadea(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.jadea)pesListo(e);return 0;},
  atora(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.atora)pesListo(e);return 0;},
  latiga(e,a,dt,C){
    const T=pesDura(a,C,"latiga"),g=CP_FRENTE(e);if(e.obj&&a.t<T*0.76)a.dir=pesHacia(e,e.obj.st);if(a.dir!=null)ariEncara(e,a.dir,a.t<T*0.76?5:0.4,dt);pesMueve(e,0,0,dt);
    if(a.t>=T){for(const j of pesAlFrente(e,g,C.llega,0.44))pesPega(e,j,C.golpea,5,1);a.dura=null;pesPoner(e,"clavada");}
    return 0;
  },
  clavada(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.clavada)pesListo(e);return 0;},
  flecta(e,a,dt,C){
    if(e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,8);
    if(a.t>=C.flecta){const q=e.obj&&pesSirve(e.obj)&&pesD(e.obj.st,e)<5.4?recVuelta(e,e.obj):null;if(!q){pesListo(e);return 0;}a.cu=q;a.x=[a.x[0],q.l>0?1:0];pesPoner(e,"voltea");a.ya=new Set();}
    return 0;
  },
  voltea(e,a,dt,C){
    const q=a.cu;if(!q){pesListo(e);return 0;}const u=Math.min(1,a.t/C.voltea),w=1-u,x=w*w*q.x0+2*u*w*q.x1+u*u*q.x2,z=w*w*q.z0+2*u*w*q.z1+u*u*q.z2,V=Math.min(13,Math.hypot(x-e.x,z-e.z)/Math.max(dt,1e-3)),g=Math.atan2(z-e.z,x-e.x);
    pesMueve(e,Math.cos(g)*V,Math.sin(g)*V,dt);for(const j of pesBlancos(e.x,e.z,0.5))if(a.ya&&!a.ya.has(j)&&Math.abs(j.st.y-e.y)<0.8&&pesPega(e,j,C.patada,4))a.ya.add(j);
    if(a.t>=C.voltea){a.cu=null;if(e.obj){a.dir=pesHacia(e,e.obj.st);}pesListo(e);if(a.M)a.M.t=Math.min(a.M.t,0.35);}
    return V;
  },
  eco(e,a,dt,C){
    const T=C.eco,M=a.M,g=a.x[1]/100;pesQuieta(e,dt,g,7);if(a.t<T)return 0;if(!a.eco||a.ecoN!==a.n){a.eco=recEco(e,g);a.ecoN=a.n;a.ya=new Map();a.lar=a.eco.reduce((s,q)=>s+q[4],0);}
    const m0=Math.max(0,a.t-T-dt)*C.ecoVel,m1=(a.t-T)*C.ecoVel,p=recEcoEn(a.eco,m0),q=recEcoEn(a.eco,Math.min(m1,a.lar-0.01));
    for(const[j,t]of a.ya)if(a.t-t>0.7)a.ya.delete(j);
    if(p&&q&&Math.hypot(q[0]-p[0],q[1]-p[1])<1.5){const n=new Set(a.ya.keys()),h=n.size;if(recToca(e,p[0],p[1],q[0],q[1],n))return 0;if(n.size>h)for(const j of n)if(!a.ya.has(j))a.ya.set(j,a.t);}
    if(m1>=a.lar){M.t=C.jadea+simRR(0.5,1.4);pesPoner(e,"jadea");}
    return 0;
  },
  entrega(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.entrega){const j=a.fin||players[0];e.hp=0;killEnemy(e,j);}return 0;}
};
pesEnchufa("recado");
