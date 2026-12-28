/* Metrorunners · js/juego/cuerpo-cuerpo.js — pelear con lo que se tiene en la mano: golpes que se encadenan, golpe cargado y a quién alcanzan.
     serie     cada arma encadena sus propios golpes (CONFIG.armas.*.serie, con los tipos de CONFIG.pelea.golpes); si se deja de pegar un momento, parte de nuevo
     cargado   clic derecho sostenido levanta el arma y al soltar cae: pega más mientras más se sostuvo, y a tope bota
     paso      si la criatura que se mira quedó un poco más allá de donde llega el arma, el golpe entra con un paso hacia ella (CONFIG.pelea.paso)
     puntería  el golpe duele más donde se está mirando: punto débil de la criatura, o cabeza de una persona
   En red el daño lo calcula quien pega y el servidor lo limita (red-tiros.js). Las poses, en camara.js (primera persona) y personajes-anim.js.
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const PEG=CONFIG.pelea.golpes,PEGC=CONFIG.pelea.carga;
const golpeCad=a=>a.cad*(esAfin(a)&&a.cadAfin||1);
// parte un golpe. carga: 0 (normal) a 1 (a tope)
function golpear(a,carga=0){
  if(AR.cd>0)return false;
  const S=a.serie||["derecha"],q=carga?PEG.remate:PEG[S[AR.serie%S.length]];
  AR.tipo=q;AR.fuerte=carga;AR.dio=false;AR.serie=carga?0:AR.serie+1;AR.sinG=0;
  AR.cd=AR.golpeT=AR.golpeD=golpeCad(a)*q.cad;AR.golpe=carga?PEGC.cae:a.golpe*q.cad;AR.golpeP=AR.golpe/AR.golpeD;AR.atras=0;AR.derriba=AR.sprint<0.45;
  camera.getWorldDirection(_d);
  if(Math.hypot(_d.x,_d.z)>0.05)encarar(Math.atan2(-_d.x,-_d.z),0);
  sfxArma(AR.id,"tiro");retroGolpe(a);AR.pasoE=golpeBusca(a);
  return true;
}
// a quién se le entra con un paso: la criatura más al centro de la vista que esté apenas fuera de alcance. Al Ariete no: su pelea está aprobada como es
function golpeBusca(a){
  const C=CONFIG.pelea.paso,fx=-Math.sin(cam.yaw),fz=-Math.cos(cam.yaw);let m=C.abre,b=null;if(!st.onGround||st.pm)return null;
  for(const e of enemies){if(e.hp<=0||e.ari||e.ver||Math.abs(e.y+(e.air||0)-st.y)>C.alto)continue;const dx=e.x-st.x,dz=e.z-st.z,d=Math.hypot(dx,dz)||0.01,c=(dx*fx+dz*fz)/d;if(d-e.r>a.alcance+C.lejos||c<m)continue;m=c;b=e;}
  return b;
}
// mientras el arma viene cayendo, camina hacia ella hasta tenerla a tiro. Va por las teclas, así en red el servidor lo da igual; el que se está moviendo para otro lado manda
function golpePaso(inp){
  const e=AR.pasoE;if(!e)return;if(AR.golpe<=0||e.hp<=0||!st.onGround||st.inmovil){AR.pasoE=null;return;}
  if(inp.iz<-0.1||Math.abs(inp.ix)>0.1||inp.sigilo)return;
  const dx=e.x-st.x,dz=e.z-st.z,d=Math.hypot(dx,dz)||0.01,falta=d-e.r-armaInfo().alcance*CONFIG.pelea.paso.hasta;if(falta<=0)return;
  if(Math.abs(cuerpoSuelo(st.x+dx/d*0.8,st.z+dz/d*0.8,st.y,0.3,0.5)-st.y)>0.6)return; // no se tira de una azotea por pegar
  const s=Math.sin(cam.yaw),c=Math.cos(cam.yaw);inp.ix=(dx*c-dz*s)/d;inp.iz=(-dx*s-dz*c)/d;inp.camina=false;
}
// clic derecho: true mientras el arma está en alto (el clic izquierdo espera)
function golpeCarga(ap){
  if(!ap){
    if(AR.carga<=0)return false;
    const k=AR.carga;if(k<PEGC.minimo)return true; // un toque: termina de levantarla y cae solo
    AR.carga=0;golpear(armaInfo(),k);return true;
  }
  if(AR.carga<=0&&AR.cd<=0&&AR.golpe<=0&&zonaCombate()&&st.hp>0)AR.carga=0.001;
  return AR.carga>0;
}
function updGolpe(dt,a){
  if(AR.carga>0){
    if(a.ranura!=="cuerpo"||st.hp<=0||st.inmovil||!started){AR.carga=0;return;}
    const antes=AR.carga;AR.carga=Math.min(1,AR.carga+dt/(PEGC.tarda*Math.sqrt(golpeCad(a)/0.55)));
    if(antes<1&&AR.carga>=1)sfxArma(AR.id,"saca",1,0.5); // ya está a tope
    encarar(cam.yaw,0);
  }
  if(AR.golpeT<=0&&(AR.sinG+=dt)>CONFIG.pelea.olvida)AR.serie=0;
}
// el golpe llega: va hacia donde mira el cuerpo, y al que está bajo la mira le da donde se le apunta
function golpeCae(){
  const a=armaInfo(),q=AR.tipo||PEG.derecha,k=AR.fuerte,c=camera.position;camera.getWorldDirection(_d);
  const lejos=Math.hypot(c.x-st.x,c.z-st.z),h=rayoEnemigos(c.x,c.y,c.z,_d.x,_d.y,_d.z,lejos+a.alcance+(q.largo||0)+1,0.12);
  dispararArma(players[0],AR.id,[-Math.sin(st.face),0,-Math.cos(st.face)],{mul:danoArma(),derriba:AR.derriba||k>=1,golpe:q,carga:k,mira:h.e&&{e:h.e,zona:h.zona||0,cabeza:h.cabeza}});
}
// golpe de cualquier arma cuerpo a cuerpo. area: en vez de lo que hay al frente, todo lo que está alrededor de donde cae
// op.golpe: tipo de golpe (CONFIG.pelea.golpes) · op.carga: 0 a 1 · op.mira: a quién y dónde se le apuntaba
function tubazo(j,id,a,dir,op){
  const st=j.st,H=Math.hypot(dir[0],dir[2])||1,fx=dir[0]/H,fz=dir[2]/H,oy=st.y+1.1,q=op.golpe||PEG.derecha,k=op.carga||0,llega=a.alcance+(q.largo||0),M=op.mira;let n=0;
  const dano=a.dano*(op.mul||1)*(k?lerp(PEGC.dano[0],PEGC.dano[1],k):q.dano),empuje=a.empuje*(op.derriba?1.5:k?1.3:q.empuje),aturde=op.derriba?CMB.derribo:Math.min(CMB.derribo,a.aturde*(k?1.6:q.aturde)),pesa=k?1+k:q.pesa||1;
  for(const e of enemies.slice()){
    const E=e.ver?JEFX[e.jx].mano(e,st):e,dx=E.x-st.x,dz=E.z-st.z,d=Math.hypot(dx,dz)||0.001; // a una bestia del Templo se le pega en la mano
    if(d>llega+E.r||(dx*fx+dz*fz)/d<q.abre&&d>E.r+0.4)continue;
    if(st.y>e.y+(e.air||0)+e.h||st.y+1.7<e.y+(e.air||0))continue;
    if(E===e&&tapado(st.x,oy,st.z,e.x,Math.min(oy,e.y+e.h*0.7),e.z))continue;
    const ve=M&&M.e===e,zona=ve?M.zona:E===e?0:JEFX[e.jx].zonaMano,cab=ve&&M.cabeza,dm=dano*(cab?CMB.cabeza:1);
    n++;const lado=(op.golpe&&q.lado||0)*(k?0:1)*d*0.9,gx=dx-dz/d*lado,gz=dz+dx/d*lado; // hacia dónde se va lo golpeado: el fierro cruza de un lado al otro
    if(!SIN_DIBUJO){GOLPE.arma=id;const s=Math.max(0,d-E.r-0.5),y=Math.min(oy+0.22,e.y+(e.air||0)+e.h*0.7),f=CONFIG.golpes.filo.includes(id),T=j.local&&!ZR.ajeno&&op.golpe&&n===1?FIERRO.toca(id):null,p=T&&GOLPE.da(e,T.o.x,T.o.y,T.o.z,T.d.x,T.d.y,T.d.z,dm,cab||zona>0,f,gx,gz)||GOLPE.da(e,st.x+dx/d*s,y,st.z+dz/d*s,dx,0,dz,dm,cab||zona>0,f,gx,gz)||e.isBoss&&(T?GOLPE.da(e,T.o.x,T.o.y,T.o.z,T.d.x,T.d.y,T.d.z,dm,cab||zona>0,f,gx,gz,3):GOLPE.da(e,st.x+dx/d*s,y,st.z+dz/d*s,dx,0,dz,dm,cab||zona>0,f,gx,gz,3))||{x:st.x+dx/d*Math.min(d,1.3),y:oy,z:st.z+dz/d*Math.min(d,1.3)};SANGRE.tiro(e,p.x,p.y,p.z,gx,0,gz,cab||zona>0,zona,clamp(0.7+dm/70,0.8,1.7));if(j.local&&!ZR.ajeno&&!e.ari&&e.jx!=="polillas")FIERRO.pega(id,CONFIG.golpes.filo.includes(id)?1.3:0.8);}
    ZR.punto=[E.x,Math.min(oy,e.y+(e.air||0)+e.h*0.7),E.z];if(!SIN_DIBUJO)GOLPE.lado=[gx,gz];jefFi.si=true;hitEnemy(e,dm,dx,dz,empuje,aturde,j,zona);jefFi.si=false;ZR.punto=null;if(!SIN_DIBUJO)GOLPE.lado=null;
    if(op.derriba&&!e.isBoss)popup("DERRIBO",e.x,e.y+e.h+1.1,e.z,"#ffd9a0");
  }
  if(!n&&j.local&&dueloToca(st,a,fx,fz).length)n=1; // duelo: el fierro se frena en el rival; el daño lo pone el servidor
  const pu=!n&&puertaGolpe(st,id,a,fx,fz); // sin nadie al frente, el golpe va a la puerta
  if(n||pu){MUE.duro=!n;sfxArma(id,"pega",1,Math.min(1.5,0.7+0.3*pesa));if(j.local&&!SIN_DIBUJO){AR.dio=true;retroPega(a);if(pesa>1.3)retroPega(a,true);AR.clava=CONFIG.pelea.pega.clava*pesa*(CONFIG.golpes.filo.includes(id)?1:0.6);}}
  emitNoise(st.x,st.z,a.ruido,"golpe");
  return n;
}
// avance del golpe o del lanzamiento, 0 a 1, con el momento en que pega siempre en 0,3; con el arma en alto (lanzable listo o golpe cargado), el brazo se queda arriba
function avanceGolpe(){
  const a=armaInfo();
  if(AR.golpeT>0){
    if(a.lanza)return clamp(1-(AR.golpeT+AR.atras)/a.cad,0.001,1);
    const u=clamp(1-(AR.golpeT+AR.atras)/AR.golpeD,0.001,1),p=AR.golpeP;
    return u<p?0.3*(AR.fuerte?0.9+0.1*u/p:u/p):0.3+0.7*(u-p)/(1-p);
  }
  return AR.prep?0.27:AR.carga>0?0.27*suave(Math.min(1,AR.carga*3)):0;
}
/* ---- el arma en primera persona ---- de reposo a "alza", de ahí a "pega" y de vuelta. Un muelle corto une un golpe con el que sigue */
const PEGV=[0,0,0,0,0,0],PEGI={n:0,v:[0,0,0,0,0,0]}; // PEGI: dónde estaba el arma al empezar a caer
function golpeFP(g,dt){
  const u=avanceGolpe();if(armaInfo().lanza){const s=u>0?Math.sin(Math.min(1,u*1.7)*Math.PI):0;g.rotation.set(0.95-1.5*s,0.25+0.9*s,0.1);g.position.x-=0.2*s;g.position.z-=0.12*s;return;} // lanzables
  const q=AR.carga>0?PEG.remate:AR.tipo||PEG.derecha,F=q.fp,parte=AR.fuerte?0.27:0.2,lleno=AR.carga>=1?0.012:0;
  if(AR.carga>0||u<=parte||u>=0.62){const alza=u>0&&u<0.62,k=1-Math.exp(-(alza?22:9)*dt);for(let i=0;i<6;i++)PEGV[i]+=((alza?F.alza[i]:0)-PEGV[i])*k;PEGI.n=0;}
  else{ // el fierro está sobre el cuerpo (q.da del recorrido) justo en 0,3, cuando el golpe cuenta. De ahí: el filo entra y sale por el otro lado, el tubo rebota, y si no había nadie sigue de largo
    if(!PEGI.n){PEGI.n=1;for(let i=0;i<6;i++)PEGI.v[i]=PEGV[i];}
    const C=q.da,v=u-0.3;let s;
    if(v<0)s=C*Math.pow((u-parte)/(0.3-parte),1.7);
    else if(!AR.dio)s=lerp(C,1.06,1-Math.pow(1-Math.min(1,v/0.08),2))+0.3*suave(clamp((v-0.05)/0.27,0,1)); // el peso lo sigue arrastrando: no se queda clavado en el aire
    else{const hunde=C+0.1*Math.min(1,v/0.03);s=CONFIG.golpes.filo.includes(AR.id)?lerp(hunde,1,suave(clamp((v-0.06)/0.2,0,1))):lerp(hunde,C-0.38,suave(clamp((v-CONFIG.golpes.apoya)/0.2,0,1)));} // el tubo queda apoyado en lo que golpeó y recién ahí rebota; si salía al cuadro siguiente no se alcanzaba a ver el golpe
    const mete=AR.dio&&v>=0?0.07*(1-suave(clamp((v-0.06)/0.14,0,1))):0; // y entra hacia adelante
    for(let i=0;i<6;i++)PEGV[i]=lerp(PEGI.v[i],F.pega[i],s)-(i===5?mete:0);
  }
  g.rotation.set(0.95+PEGV[0]+(Math.random()-0.5)*lleno,0.25+PEGV[1]+(Math.random()-0.5)*lleno,0.1+PEGV[2]);g.position.x+=PEGV[3];g.position.y+=PEGV[4];g.position.z+=PEGV[5];
}
/* ---- el cuerpo en tercera persona ---- levanta, pega en 0,3 y vuelve. El giro del pecho y la cabeza se suma al del paso */
// lanzar por sobre el hombro: el codo arriba y atrás, la izquierda apunta al blanco; pasa la cadera, después el pecho y al final el brazo, que suelta en alto y sigue de largo
const LANZA_=CONFIG.acciones.lanza;
function lanzaEn(L,u,o){ // valores de una tabla [momento, ...] en u
  let i=1;while(i<L.length-1&&u>L[i][0])i++;const a=L[i-1],b=L[i],k=suave(clamp((u-a[0])/(b[0]-a[0]),0,1));for(let j=1;j<a.length;j++)o[j-1]=lerp(a[j],b[j],k);return o;
}
const _lzB=[],_lzC=[];
// apuntando el brazo no espera quieto: sigue cargando atrás y el peso se mece sobre la pierna de atrás. K.lzT: s apuntando
function lanzaCarga(K,dt){const q=K.golpeK||0;K.lzT=q>0.2&&q<0.3?(K.lzT||0)+dt:q>0?K.lzT||0:0;}
function lanzaU(K){const q=K.golpeK,C=LANZA_.carga,t=K.lzT||0,u=lerp(0.27,C[0],suave(t/C[1]));return t<=0||q>=0.59?q:q<0.27?Math.max(q,u-0.27+q):u+(q-0.27)/0.32*(0.59-u);} // al soltar parte desde donde quedó, sin esperar ni saltar
const lanzaMece=K=>K.golpeK<0.45&&K.lzT>0?Math.sin(K.lzT*LANZA_.carga[2])*suave(K.lzT/LANZA_.carga[1])*(1-suave((K.golpeK-0.27)/0.15)):0; // el vaivén: atrás carga, adelante tantea
function lanzaTP(TJ,K){
  const [sx,ex,sz,lx,le,lz,gy,cx,hd]=lanzaEn(LANZA_.brazos,lanzaU(K),_lzB),w=1-suave(clamp((K.golpeK-LANZA_.vuelve)/(1-LANZA_.vuelve),0,1));
  TJ.shRX=lerp(TJ.shRX,sx,w);TJ.elR=lerp(TJ.elR,ex,w);TJ.shRZ=lerp(TJ.shRZ,sz,w);TJ.shLX=lerp(TJ.shLX,lx,w);TJ.elL=lerp(TJ.elL,le,w);TJ.shLZ=lerp(TJ.shLZ,lz,w);
  TJ.chRY+=gy*w;TJ.hdRY-=gy*0.8*w;TJ.chRX+=cx*w;TJ.hdRX+=(hd-cx*0.6)*w;
  const m=lanzaMece(K),M=LANZA_.mece[3];if(m){TJ.spRX-=M*0.6*m;TJ.chRX-=M*0.4*m;TJ.chRZ+=M*0.6*m;TJ.hdRX+=M*0.9*m;TJ.shLX-=M*1.3*m;TJ.shRX-=M*0.8*m;TJ.elR+=M*1.2*m;}
}
function lanzaCadera(K){const c=lanzaEn(LANZA_.cadera,lanzaU(K),_lzC),m=lanzaMece(K),M=LANZA_.mece;c[0]+=M[0]*m;c[1]+=M[1]*m;c[2]+=M[2]*Math.abs(m);return c;}
function golpeTP(TJ,K){
  if(ARMAS3D.INFO[K.arma]?.lanzable){lanzaTP(TJ,K);return;}
  const u=K.golpeK,Q=(K.golpeQ||PEG.derecha).tp,mano=!!K.golpeQ,up=Math.min(1,u/(mano?0.15:0.24)),ba=mano?K.golpeArriba?0:clamp((u-0.19)/0.13,0,1):clamp((u-0.27)/0.22,0,1),pk=peleaPesa(K),rl=mano&&Q.pega[2]>0.5&&!dosManosDe(K),d0=0.55-(rl?PLA_.remata.antes:0)+PLA_.arrastra.brazoTarda*pk,va=1-suave(clamp((u-d0)/(1-d0),0,1)),m=(i,b)=>lerp(b,lerp(lerp(b,Q.alza[i],up),Q.pega[i],ba),va); // va: al final el brazo vuelve a la guardia, no se queda abajo
  TJ.shRX=m(0,0.55);TJ.elR=m(1,1.15);TJ.shRZ=m(2,0);if(K.fir)TJ.shRX+=0.65*(1-K.fir.q)*ba*va; // corriendo el tronco va echado adelante: el golpe cruza más arriba, no entre las piernas
  {const c=peleaCae(u,pk)*va,A=PLA_.arrastra,l=(K.golpeQ||PEG.derecha).lado*pk;TJ.shRX-=A.brazo[l?0:1]*c;TJ.chRY-=A.cruza*l*c;TJ.hdRY+=A.cruza*0.6*l*c;TJ.chRX-=A.tronco*0.6*c;TJ.spRX-=A.tronco*0.4*c;TJ.hdRX+=A.tronco*0.7*c;const q=K.golpeQ?.muneca||DOS_.armas[K.arma]?.muneca||[0,0];K.munT=lerp(q[0]*up,q[1],ba)*va;TJ.wrR=(TJ.wrR||0)+A.muneca[l?0:1]*pk*ba*va*(1-q[1]);} // el arma pesada sigue cayendo y se lleva el tronco
  const dos=dosManosDe(K);if(dos){const [a,p]=dos.tp,e=i=>lerp(a[i]*up,p[i],ba)*va,t=Math.max(0,u-0.32)*8,re=ba>=1?(dos.rebota??DOS_.rebota)*Math.sin(Math.min(Math.PI,t*2.2))*Math.exp(-t*0.6)*va:0;TJ.shRZ-=e(0);TJ.shRX+=e(1)+re;TJ.elR+=e(2);TJ.chRX+=re*0.3;TJ.spRX+=re*0.15;TJ.hdRX-=re*0.2;} // al chocar, el arma pesada rebota y los hombros la frenan
  // la izquierda va al frente mientras carga y al pegar tira hacia atrás, en puño: equilibra y suma giro
  const iz=up*(1-ba)*va,re=ba*va,L=PLA_.libre;TJ.shLX=lerp(lerp(TJ.shLX,0.95,iz),L[0],re);TJ.elL=lerp(lerp(TJ.elL,1.25,iz),L[1],re);TJ.shLZ=lerp(lerp(TJ.shLZ,0.12,iz),L[2],re);if(re>0.2&&!dos)MANOS.pide(K,-1,"corre"); // y la mano libre, en puño
  {const G=PLA_.remata,l=Q.pega[2]>0.5?1:Q.pega[2]<-0.5?-1:0,c=(l&&!dos?suave(clamp((u-0.3)/G.dura,0,1))*va*(l>0?1:G.cruzado):0);if(c){TJ.shRZ+=G.brazo[0]*l*c;TJ.shRX+=G.brazo[1]*c;TJ.elR+=G.brazo[2]*c;TJ.chRY-=G.tronco[0]*l*c;TJ.hdRY+=G.tronco[0]*0.7*l*c;TJ.chRZ-=G.tronco[1]*l*c;TJ.hdRZ+=G.tronco[1]*l*c;TJ.hdRX+=G.tronco[2]*0.8*c;TJ.chRX-=G.tronco[2]*c;TJ.shLX+=G.libre[0]*c;TJ.elL+=G.libre[1]*c;TJ.shLZ+=G.libre[2]*c;}} // de lado, el fierro no se clava en el aire: se lleva el brazo y el tronco, y la otra mano equilibra
  const giro=lerp(Q.alza[3]*up,Q.pega[3],ba)*va;TJ.chRY+=giro;TJ.hdRY-=giro*0.75;TJ.chRX+=lerp(Q.alza[4]*up,Q.pega[4],ba)*va;
}
