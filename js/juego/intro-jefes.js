/* Metrorunners · js/juego/intro-jefes.js — la huida de «El filtro»: los cinco jefes juntos detrás de los jugadores, sus ataques por turnos y los que salen al paso.
   No usan su cabeza de siempre (están hechos para pelear cada uno en su lugar): aquí corren por la ruta a unos metros del último y atacan de a uno, siempre
   donde el jugador va a estar, con marca y tiempo para esquivar. Quien corre y esquiva, se salva; a quien se para, o ya llegó al portón, lo rodean sin encimarse (J.r, J.para) y le pegan de cerca.
     Ariete       tira un bloque: al caer, una onda que se salta          Sudario    aparece adelante y grita alto: se pasa deslizándose
     Tendido      tres rayos seguidos donde uno pisa: hay que cambiar de rumbo     Ahogado    una fila de columnas de agua que cruza la calle, con un hueco
     Hora Punta   arranca puertas de tren y las tira: frenar o abrirse
   El Tendido y el Sudario van por las azoteas de 5 de Abril (J.techo): corren pisando los techos y saltan de uno a otro o a la calle (introCarril) y los demás, repartidos por la calle. Lo que vuela se dibuja en intro-lanza.js.
   Los ataques son funciones de ZA: en red los repite cada navegador. Corre igual jugando solo y en el servidor; números en CONFIG.intro. Script clásico: va después de intro.js. */
"use strict";
const introPone=(e,acc)=>(e.ari?arietePoner:e.sud?sudPoner:e.ten?tenPoner:e.aho?ahoPoner:pesPoner)(e,acc);
const introEstado=e=>e.ari||e.sud||e.ten||e.aho||e.pes;
const INT_JEFES=Object.keys(INT_.jefes),INT_ROT={ariete:()=>ARI.nombre,ahogado:()=>AHO.nombre,tendido:()=>TEN.nombre};
function introJefes(p){ // en un arco detrás de los jugadores, mirándolos
  const a0=introEn(0).a+Math.PI,C=INT_.despierta;
  for(const k of INT_JEFES){
    const J=INT_.jefes[k],a=a0+J.ang,r=INT_.caza.de+J.lejos,e=spawnZombieAt(k,C.x+Math.cos(a)*r,C.z+Math.sin(a)*r,{lvl:1,forzar:true,bossName:INT_ROT[k]?INT_ROT[k]():undefined});
    Object.assign(e,{intro:"jefe",ang:a,jk:k,u:-r,announced:true,hp:INT_HP,max:INT_HP,sig:[],pq:0});
    if(e.ten)Object.assign(e.ten,{sup:0,tr:null});
    e.g.rotation.y=introYaw(a+Math.PI);introPone(e,"anda");p.malos.push(e);
  }
}
// alguien cayó y volvió a los u metros: los jefes le dan espacio, y lo que había ahí se va
function introRetrocede(p,u){
  const q=introEn(u);p.espera=Math.max(p.espera,INT_.ataques.respiro);
  for(const e of p.malos.slice())if(e.intro==="jefe"){e.u=Math.min(e.u,u-24);e.sig=[];p.zarpa=2;}
    else if(!e.intro&&Math.hypot(e.x-q.x,e.z-q.z)<14){if(enemies.includes(e))removeEnemy(e);p.malos.splice(p.malos.indexOf(e),1);}
}
/* ---- azoteas ---- */
// qué tan alto está el techo en ese punto (0: calle, patio o un edificio demasiado alto)
function introTope(x,z){let y=0;for(const b of qBoxes(x-0.3,x+0.3,z-0.3,z+0.3))if(b.y1>y&&b.x1-b.x0>2&&b.z1-b.z0>2&&b.y0<b.y1-0.1&&b.y1<60&&b.x1>x-0.3&&b.x0<x+0.3&&b.z1>z-0.3&&b.z0<z+0.3)y=b.y1;return y;}
function introTecho(x,z){const y=introTope(x,z);return y>INT_.azotea.alto||y<2.2?0:y;}
// por dónde va un jefe: tramos seguidos de techo parejo ({u0,u1,h: alto en cada metro}) y, donde falta techo, tramos de calle (h: null). Entre uno y otro, un salto
const INT_CARRIL={};
// el punto a u metros y m al costado, con las esquinas de la ruta redondeadas (lejos del eje, una esquina seca es un tirón)
function introAl(u,m){const q=introEn(Math.max(0,u)),p=introEn(Math.max(0,u-12)),r=introEn(Math.max(0,u)+12),a=Math.atan2(r.z-p.z,r.x-p.x);return{x:q.x-Math.sin(a)*m,z:q.z+Math.cos(a)*m,a,w:q.w};}
function introCarril(k){
  if(INT_CARRIL[k])return INT_CARRIL[k];
  const T=INT_.jefes[k].techo,A=INT_.azotea,L=[];let t=null;
  const alto=u=>{let y=0;for(const d of [-1.5,0,1.5])for(const m of [-1.5,0,1.5]){const q=introAl(u+d,T.m+m);y=Math.max(y,introTope(q.x,q.z));}return y>=4&&y<=A.alto?y:0;};
  for(let u=T.de;u<=T.a;u++){
    const y=alto(u);
    if(t&&y&&Math.abs(y-t.h[t.h.length-1])<=1.2)t.h.push(y);
    else t=y?(L.push({u0:u,h:[y]}),L[L.length-1]):null;
  }
  const P=L.filter(q=>q.h.length>=A.largo).map(q=>({u0:q.u0+1,u1:q.u0+q.h.length-2,h:q.h.slice(1),m:T.m})),R=[];let u=-1e4;
  const calle=(a,b)=>R.push({u0:a,u1:b,h:null});
  for(const q of P){if(q.u0-u>A.junta)calle(R.length?u+9:u,q.u0-9);R.push(q);u=q.u1;}
  calle(u+9,1e4);return INT_CARRIL[k]=R;
}
const introOrilla=e=>Math.sign(e.lat)*Math.min(5,introEn(Math.max(0,e.u)).w*0.8); // al bajar de un techo cae en la orilla de la calle de ese lado
// un salto de donde está a (x,y,z): arco con la gravedad de todos, sin atravesar el borde
function introArco(e,x,y,z){
  const y0=e.yo,d=Math.hypot(x-e.x,z-e.z),dy=Math.abs(y-y0),T=Math.max(0.55,Math.sqrt(d)/INT_.azotea.vuela,Math.sqrt(2*dy/CUE.gravedad));
  e.vu={x0:e.x,y0,z0:e.z,x,y,z,t:0,T,A:Math.max(CUE.gravedad*T*T/8,1+dy*0.35)};
}
// dónde va este paso si está saltando
function introVuela(e,dt){const q=e.vu,k=Math.min(1,(q.t+=dt)/q.T);e.yo=lerp(q.y0,q.y,k)+4*q.A*k*(1-k);const r=[lerp(q.x0,q.x,k),lerp(q.z0,q.z,k)];if(k>=1)e.vu=null;return r;}
// las que esperan arriba: corren por la azotea y se tiran a la calle cuando uno va a pasar
function introAzotea(e,p,dt){
  const A=INT_.azotea,a=e.pes;a.t+=dt;e.hp=e.max;let v=0;
  if(!e.cae){
    const j=players.reduce((m,q)=>enMetro(q)||!(q.intU<e.u)?m:!m||q.intU>m.intU?q:m,null),u=e.u+5*dt,q=introEn(u),x=q.x-Math.sin(q.a)*e.lat,z=q.z+Math.cos(q.a)*e.lat,h=introTecho(x,z);
    if(j&&e.u-j.intU<A.cerca||!h||h>e.air+2.5){ // le toca, se acabó el techo o el de al lado es mucho más alto
      const s=j?j.st:null,T=Math.max(A.salta,Math.hypot((s||q).x-e.x,(s||q).z-e.z)/A.rapido),f=s?introVa_a(s,T):introEn(e.u),r=simRR(-3,3);
      e.cae={t:0,T,x:e.x,y:e.air,z:e.z,fx:f.x-Math.sin(q.a)*r,fz:f.z+Math.cos(q.a)*r};pesPoner(e,a.k==="manoteo"?"brinca":"anda");
    }else{e.u=u;e.x=x;e.z=z;if(h>e.air){e.vy=0;e.air=Math.min(h,e.air+9*dt);}else if(h<e.air){e.vy=(e.vy||0)-CUE.gravedad*dt;e.air=Math.max(h,e.air+e.vy*dt);if(e.air===h)e.vy=0;}e.enSuelo=e.air===h;v=5;ariEncara(e,q.a,6,dt);}
  }
  if(e.cae){
    const c=e.cae,k=Math.min(1,(c.t+=dt)/c.T);e.x=lerp(c.x,c.fx,k);e.z=lerp(c.z,c.fz,k);e.air=c.y*(1-k*k)+3*4*k*(1-k)*0.5;ariEncara(e,Math.atan2(c.fz-c.z,c.fx-c.x),9,dt);
    if(k>=1){e.cae=null;e.intro=undefined;e.air=0;e.vy=0;e.enSuelo=true;e.home={x:e.x,z:e.z};pesListo(e);}
  }
  e.y=groundYAt(e.x,e.z,1);e.g.position.set(e.x,e.y+e.air,e.z);zAnimate(e,dt,v);if(!SIN_DIBUJO)dibujarEnemigo(e);
}
// a cuántos m/s avanza por la ruta; negativo: va de vuelta hacia el Templo
const introRumbo=s=>{const a=introEn(introVa_m(s.x,s.z)).a;return s.vx*Math.cos(a)+s.vz*Math.sin(a);};
/* ---- que no se encimen ---- */
const introOtros=(e,p)=>p.malos.filter(o=>o!==e&&o.intro==="jefe");
// su lugar alrededor de quien se detuvo: del lado de donde vienen, sin paredes ni otro jefe en ese espacio
const INT_GIRA=[0,0.35,-0.35,0.7,-0.7,1.05,-1.05,1.4,-1.4,1.8,-1.8,2.3,-2.3];
function introPuesto(e,p,s){
  const J=INT_.jefes[e.jk],a0=introEn(p.tras.intU).a+Math.PI,O=introOtros(e,p).filter(o=>o.pu),sitio=(g,d)=>({x:s.x+Math.cos(a0+J.ang*1.3+g)*d,z:s.z+Math.sin(a0+J.ang*1.3+g)*d,g,d});
  const cabe=q=>O.every(o=>Math.hypot(o.pu.x-q.x,o.pu.z-q.z)>J.r+INT_.jefes[o.jk].r+0.4),libre=q=>{const r=J.r*0.6;return!qMob(q.x-r,q.x+r,q.z-r,q.z+r).some(b=>b.tag!=="f"&&b.y1>2&&b.y0<6);};
  if(e.pu){const q=sitio(e.pu.g,e.pu.d);if(cabe(q)&&libre(q))return q;} // si el que tenía sirve, no se mueve de ahí
  let plan=null;
  for(const m of [0,4,8,13])for(const g of INT_GIRA){const q=sitio(g,J.para+m);if(!cabe(q))continue;if(libre(q))return q;plan=plan||q;}
  return plan||sitio(0,J.para+16);
}
// si igual se tocan, se apartan: el más chico cede más
function introAparta(e,p,x,z,y,dt){
  const x0=x,z0=z,r=INT_.jefes[e.jk].r;
  for(const o of introOtros(e,p)){
    const R=INT_.jefes[o.jk].r,m=r+R,dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz);if(d>=m||Math.abs(y-(o.air||0))>6)continue;
    const k=(m-d)*R/m,c=d>0.01?dx/d:Math.cos(e.ang),s=d>0.01?dz/d:Math.sin(e.ang);x+=c*k;z+=s*k;
  }
  const l=Math.hypot(x-x0,z-z0),t=24*dt;return l>t?[x0+(x-x0)/l*t,z0+(z-z0)/l*t]:[x,z]; // de a poco: sin tirones
}
const INT_GRITA={ahogado:[29.4,"abre"],ariete:[28.2,"furia"],sudario:[8.6,"grita"],tendido:[28.8,"corona"],horapunta:[52.4,"despierta"]}; // en la escena, cada uno se hace notar
// cómo mata cada uno al suyo, con sus propios agarres: de: s que se toma antes de agarrarlo, con qué · sig: lo que sigue · m: a cuántos m se para · queda: s que se queda ahí · jala: m que retrocede con él a la rastra
const INT_MATA={ariete:{de:0.7,con:"agarre",m:3.15,queda:4.3,sig:[[0.7,"sostiene"],[0.8,"azota"],[2.8,"recupera"],[0.9,"anda"]]},tendido:{de:0.86,con:"latigo",m:9.5,queda:4.3,sig:[[0.86,"iza"],[1.5,"muerde"],[1.4,"recupera"],[0.8,"anda"]]},
  ahogado:{de:0.67,con:"agarra",m:3.4,queda:4.1,jala:11,sig:[[0.67,"arrastra"],[3.9,"anda"]]},sudario:{de:0.86,con:"recoge",m:8.5,queda:3.2,sig:[[0.86,"arrastra"],[1.5,"traga"],[1.7,"anda"]]},
  horapunta:{de:0.7,con:"alza",queda:1.1,sig:[[0.7,"manotazo"],[0.9,"anda"]]}};
function introJefe(e,p,dt){
  const J=INT_.jefes[e.jk],Z=INT_.caza,a=introEstado(e),C=INT_.despierta;a.t+=dt;e.flash-=dt;e.stun=0;e.kx=e.kz=0;let v=0,x=e.x,z=e.z,mira;
  while(e.sig.length&&a.t>=e.sig[0][0]){const [,acc,f]=e.sig.shift();introPone(e,acc);if(f)f();}
  const lejos=e.sal&&e.sal.t>0;
  if(p.fase===INT_F.cine||p.fase===INT_F.espera){
    const h=introHora(p.t);
    const r=lerp(Z.de,Z.a,clamp(h/INT_.cine,0,1))+J.lejos;x=C.x+Math.cos(e.ang)*r;z=C.z+Math.sin(e.ang)*r;
    { // llega hasta su runner, lo mata y vuelve al arco
      const Q=introCaeEn(e.jk),d=h-Q.t,M=INT_MATA[e.jk],k=d<0?suave((d+1.6)/1.4):1-suave((d-M.queda)/1.7),m=(M.m||J.r*0.75+1.4)+(M.jala?M.jala*(0.42*suave((d-0.75)/1)+0.58*suave((d-2.45)/1.5)):0);if(k>0){x=lerp(x,Q.x+Math.cos(Q.a)*m,k);z=lerp(z,Q.z+Math.sin(Q.a)*m,k);}
      if(d>=-M.de&&!e.mata){e.mata=true;introPone(e,M.con);e.sig=M.sig.map(q=>q.slice());}
    }
    {const [g,q]=INT_GRITA[e.jk];if(h>=g&&!e.grito){e.grito=true;introPone(e,q);e.sig=[[1.8,"anda"]];}}e.u=-r*Math.cos(J.ang);{const q=introCaeEn(e.jk);mira=Math.atan2(q.z-z,q.x-x);if(h>q.t+INT_MATA[e.jk].queda+0.4)mira=e.ang+Math.PI;}
  }else if(lejos){e.sal.t-=dt;x=e.sal.x;z=e.sal.z;e.u=introVa_m(x,z);e.lat=0;const s=p.tras?p.tras.st:C;mira=Math.atan2(s.z-z,s.x-x);} // el Sudario, adelante
  else if(p.tras){
    const s=p.tras.st,R=J.techo&&introCarril(e.jk),P=R&&(R.find(q=>e.u<=q.u1)||R[R.length-1]),T=P&&P.h?J.techo:null,falta=p.tras.intU-(T||J).atras-e.u,vel=clamp(falta*2.5,0,Z.max)*(a.acc==="anda"?1:0.55);
    const contra=introRumbo(s)<-2||falta<-9; // corre en contra, o ya los dejó atrás
    e.pq=Math.hypot(s.vx,s.vz)<2||contra?e.pq+dt:Math.max(0,Math.min(e.pq,0.8)-dt);
    if(e.vu){[x,z]=introVuela(e,dt);e.pu=null;}
    else if(e.pq>0.5||p.tras.intU>INT_TOTAL-Z.fin){ // lo rodean
      if(!e.pu||(e.puT-=dt)<=0){e.puT=0.5;e.pu=introPuesto(e,p,s);}
      if(e.yo-groundYAt(e.x,e.z,1)>1.5){const o=introOrilla(e),b=[0,-7,7,-14,14].map(d=>introAl(e.u+d,o)).find((q,i)=>i===4||introOtros(e,p).every(k=>Math.hypot((k.vu||k).x-q.x,(k.vu||k).z-q.z)>J.r+INT_.jefes[k.jk].r+1));introArco(e,b.x,groundYAt(b.x,b.z,1),b.z);} // estaba arriba: baja de un salto
      const dx=e.pu.x-e.x,dz=e.pu.z-e.z,d=Math.hypot(dx,dz),w=Math.min(d,(d>14||contra&&d>3?Z.max:Z.rodea)*dt*(a.acc==="anda"?1:0.4));if(d>0.05){x+=dx/d*w;z+=dz/d*w;}
      const u=introVa_m(x,z),b=introEn(u);e.u=u;e.lat=(z-b.z)*Math.cos(b.a)-(x-b.x)*Math.sin(b.a);
    }else{
    e.pu=null;e.u+=vel*dt;const q=introEn(Math.max(0,e.u)),lado=T?T.m:J.m*clamp(q.w/6,0,1);
    e.lat=(e.lat||0)+clamp(lado-(e.lat||0),-11*dt,11*dt);{const b=introAl(e.u,e.lat);q.x=b.x;q.z=b.z;}
    if(e.u<0){const b=introEn(0).a;q.x+=Math.cos(b)*e.u;q.z+=Math.sin(b)*e.u;}
    const k=Math.min(1,4*dt);x=lerp(e.x,q.x,k)+Math.cos(q.a)*vel*dt*(1-k);z=lerp(e.z,q.z,k)+Math.sin(q.a)*vel*dt*(1-k);
    if(Math.hypot(q.x-e.x,q.z-e.z)>40){x=q.x;z=q.z;}
    if(R){ // de tramo en tramo: donde se acaba este, o si hay que subir o bajar, salta al que sigue
      const i=R.indexOf(P),W=e.u<P.u0||e.u>=P.u1-0.2&&R[i+1]&&!(e.u<P.u0)?(e.u<P.u0?P:R[i+1]):null,y=P.h?P.h[clamp(Math.round(e.u-P.u0),0,P.h.length-1)]:groundYAt(x,z,1);
      const va=(q,u)=>{const m=q.h?q.m:e.yo>3?introOrilla(e):J.m*clamp(introEn(Math.max(0,u)).w/6,0,1),b=introAl(u,m),X=b.x,O=b.z;introArco(e,X,q.h?q.h[clamp(Math.round(u-q.u0),0,q.h.length-1)]:groundYAt(X,O,1),O);e.u=u;e.lat=m;};
      if(W&&e.u>-50)va(W,Math.max(e.u,W.u0+0.5));
      else if(Math.abs(y-(e.yo??y))>1.5||P.h&&Math.abs(e.lat-P.m)>2.5)va(P,Math.min(P.u1-0.5,e.u+vel*0.6));
      else e.yo=y;
      if(e.vu){x=e.x;z=e.z;}
    }
    }
    mira=Math.atan2(s.z-z,s.x-x);
    const vx=x-e.x,vz=z-e.z,cor=clamp((Math.hypot(vx,vz)/Math.max(dt,1e-3)-3)/3,0,1); // corriendo va de frente hacia donde corre y busca al jugador con la cabeza; mirándolo siempre, iba de lado como cangrejo
    if(cor){const h=Math.atan2(vz,vx),g=Math.atan2(Math.sin(mira-h),Math.cos(mira-h)),m=lerp(Math.PI,a.acc==="anda"?0.2:0.9,cor);mira=h+clamp(g,-m,m);}
  }
  if(!lejos&&!e.vu&&!(e.yo>3))[x,z]=introAparta(e,p,x,z,e.air||0,dt);
  if(p.fase===INT_F.huida&&!lejos&&!e.vu&&!(e.yo>3)){ // la boca de una escalera del metro es un hoyo: al cortar la esquina se caían dentro y salían de un brinco atravesando el vidrio. Ahora le dan la vuelta por el borde
    const y0=groundYAt(e.x,e.z,1),cae=(X,Z)=>groundYAt(X,Z,1)<y0-1.5;
    if(cae(x,z)){if(!cae(e.x,z))x=e.x;else if(!cae(x,e.z))z=e.z;else{x=e.x;z=e.z;}}
  }
  v=Math.hypot(x-e.x,z-e.z)/Math.max(dt,1e-3);a.v=Math.min(v,12);e.x=x;e.z=z;if(cierreEcha(e)){x=e.x;z=e.z;} if(mira!==undefined)ariEncara(e,mira,4,dt);
  if(lejos||p.fase!==INT_F.huida)e.vu=null;
  let y=groundYAt(x,z,1);if(J.techo&&p.fase===INT_F.huida&&!lejos&&(e.vu||e.yo-y>1))y=e.yo;
  else{if(p.fase===INT_F.huida&&!lejos&&Math.abs(y-(e.yo??y))>0.9)y=e.yo+clamp(y-e.yo,-16*dt,16*dt);e.yo=y;} // un desnivel (la boca de la escalera) se baja cayendo, no de golpe
  e.enSuelo=!e.vu&&Math.abs(y-groundYAt(x,z,1))<0.3||!!J.techo&&!e.vu;
  if(e.ten){Object.assign(e.ten.B,{x,y,z});Object.assign(e.ten,{sup:e.vu?3:y>3?1:0,k:-1,tr:null});tenCuerpo(e);e.air=y;e.g.position.y=y;}
  else if(e.pes){e.y=y;e.air=0;e.g.position.set(x,y,z);}
  else{e.y=0;e.air=y;e.g.position.set(x,y,z);} // bajo cero también: el Templo está hundido
  zAnimate(e,dt,Math.min(v,12));if(!SIN_DIBUJO)dibujarEnemigo(e);
}

/* ---- ataques ---- e: el jefe · j: a quién · todos apuntan a donde va a estar */
const introVa_a=(s,t)=>({x:s.x+s.vx*t,z:s.z+s.vz*t}); // dónde va a estar en t segundos
const introCirculo=(x,z)=>({x:red2(x),y:red2(groundYAt(x,z,1)),z:red2(z)});
// tipo, suelta: qué vuela hasta ahí y a los cuántos segundos sale de su mano
const introLanza=(e,L,A,tipo,suelta,arco)=>ZA.lanza(e,{L,t:A.aviso,tipo,suelta,arco});
const introCae_=(e,donde,A,son)=>ZA.racimo(e,{donde,r:A.radio,wind:A.aviso,dmg:A.dano,junta:0,tope:1,son});
const INT_ATACA={
  ariete(e,j){
    const A=INT_.onda,v=Math.hypot(j.st.vx,j.st.vz),q=v<2?j.st:introRumbo(j.st)<0?introVa_a(j.st,A.aviso):introEn(j.intU+v*A.aviso+A.delante),c=introCirculo(q.x,q.z);
    introPone(e,"arranca");e.sig=[[ARI.escombro.aviso,"anda"]];introCae_(e,[c],A,"martillazo");introLanza(e,[c],A,"roca",ARI.escombro.aviso*0.97,3);
    ZA.later(A.aviso,()=>{if(enemies.includes(e))ZA.onda(c.x,c.z,{max:A.max,v:A.v,dmg:A.dano,h:0.7});});
  },
  sudario(e,j){
    const A=INT_.rayo,r=introRumbo(j.st)<-2?-1:1,q=introEn(clamp(j.intU+r*(Math.hypot(j.st.vx,j.st.vz)*A.aviso+A.delante*0.55),0,INT_TOTAL-20),0.5);
    e.obj=j;if(j.intU<INT_TOTAL-INT_.caza.fin){e.sal={x:q.x,z:q.z,t:A.aviso+A.dura+0.5};e.x=q.x;e.z=q.z;e.g.rotation.y=introYaw(q.a+(r>0?Math.PI:0));} // cerca del portón grita desde donde está
    e.sud.alto=true;introPone(e,"inhala");e.sig=[[A.aviso,"grita"],[A.dura+0.3,"anda"]];
    ZA.rayo(e,{alto:true,wind:A.aviso,dur:A.dura,sweep:A.abre,len:A.largo,dmg:A.dano,col:0xc9c3ae});
  },
  tendido(e,j){
    const A=INT_.rayos;introPone(e,"pisa");e.sig=[[TEN.descarga.aviso,"descarga"],[0.9,"anda"]];
    for(let i=0;i<A.n;i++)ZA.later(i*A.cada+0.01,()=>{if(!enemies.includes(e)||!players.includes(j)||enMetro(j))return;const q=introVa_a(j.st,A.aviso);const L=[introCirculo(q.x,q.z)];introCae_(e,L,A,"chispa");introLanza(e,L,A,"chispa",0.3,2);});
  },
  ahogado(e,j){ // cruza la calle; el hueco nunca queda donde uno ya va
    const A=INT_.fila,q=introVa_a(j.st,A.aviso),b=introEn(introVa_m(q.x,q.z)).a,n=A.lados,hueco=(simRnd()<0.5?-1:1)*(1+(simRnd()*(n-1)|0)),L=[];
    for(let i=-n;i<=n;i++)if(i!==hueco)L.push(introCirculo(q.x-Math.sin(b)*i*A.paso,q.z+Math.cos(b)*i*A.paso));
    introPone(e,"geiser");e.sig=[[1.6,"anda"]];introCae_(e,L,A,"chapoteo");introLanza(e,L,A,"agua",0.55,4);
  },
  horapunta(e,j){
    const A=INT_.manotazo,q=introVa_a(j.st,A.aviso);e.pes.x=[horPunto(simRnd()<0.5?0:1,C_HOR,0,0),e.pes.x[1]];
    const g=simRnd()*6.283,c=introCirculo(q.x,q.z);
    introPone(e,"alza");e.sig=[[0.75,"manotazo"],[0.9,"anda"]];introCae_(e,[c],A,"martillazo");
    introLanza(e,[0,1,2].map(i=>introCirculo(c.x+Math.cos(g+i*2.09)*A.radio*0.5,c.z+Math.sin(g+i*2.09)*A.radio*0.5)),A,"puerta",0.75,2.5);
  }
};
const C_HOR=8; // m adelante de ella donde baja la mano (solo la pose)
// el que tiene a alguien al alcance le pega ahí mismo, con marca: quedarse parado sale caro
const INT_ZARPA={ariete:"martinete",ahogado:"palma",tendido:"pisa",sudario:"barre",horapunta:"alza"};
function introZarpa(p,F,dt){
  if((p.zarpa-=dt)>0)return;const A=INT_.zarpa;
  for(const j of F)for(const e of p.malos){
    if(e.intro!=="jefe"||introEstado(e).acc!=="anda"||e.jk===p.zult||(e.air||0)>3||Math.hypot(e.x-j.st.x,e.z-j.st.z)>INT_.jefes[e.jk].r+A.llega)continue;
    const q=introVa_a(j.st,0.3);p.zarpa=A.cada;p.zult=e.jk;introPone(e,INT_ZARPA[e.jk]);e.sig=e.jk==="horapunta"?[[0.6,"manotazo"],[0.8,"anda"]]:[[A.aviso+0.35,"anda"]];introCae_(e,[introCirculo(q.x,q.z)],A,"martillazo");return;
  }
  p.zult=null;
}
// de a uno, en ronda: primero los que ya están en juego a esta altura, y cada vez más seguido
function introDirige(p,F,dt){
  F=F.filter(j=>!cierreDentro(j.st.x,j.st.z));if(!F.length)return; // detrás del portón ya no los alcanzan
  introZarpa(p,F,dt);if((p.espera-=dt)>0)return;
  const A=INT_.ataques,j=F[p.turno%F.length],k=j.intU/INT_TOTAL;p.espera=lerp(A.cada[0],A.cada[1],k);
  let L=p.malos.filter(e=>e.intro==="jefe"&&k>=INT_.jefes[e.jk].desde&&introEstado(e).acc==="anda");
  if(L.length>1)L=L.filter(e=>e.jk!==p.ult);if(!L.length)return;
  const e=L[(simRnd()*L.length)|0];p.ult=e.jk;p.turno++;INT_ATACA[e.jk](e,j);
}
// Pesadillas de siempre que esperan en cada tramo desde el segundo; las que quedan atrás se van
function introGrupos(p,F){
  const G=INT_.grupos,u=Math.max(...F.map(j=>j.intU)),tras=p.tras.intU;
  for(const e of p.malos.slice())if(!enemies.includes(e))p.malos.splice(p.malos.indexOf(e),1);
    else if(e.intro!=="jefe"&&tras>(e.intro==="cerco"?INT_.comen.quedan:60)&&introVa_m(e.x,e.z)<tras-G.atras){removeEnemy(e);p.malos.splice(p.malos.indexOf(e),1);}
  while(p.grupo<INT_TRAMO.length&&INT_TRAMO[p.grupo]<u+G.delante){
    const n=p.grupo++;if(n<1||INT_TRAMO[n]>INT_TOTAL-45)continue;
    const van=Math.min(G.n+G.porJugador*(F.length-1),G.tope-p.malos.filter(e=>!e.intro||e.intro==="techo").length);
    for(let i=0;i<van;i++)for(let t=0;t<8;t++){
      const q=introEn(INT_TRAMO[n]+simRR(-14,17),simRR(-1.8,1.8));if(t<7&&p.malos.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<G.separa))continue;
      const e=spawnZombieAt(G.quienes[(n*3+i)%G.quienes.length],q.x,q.z,{lvl:1});
      if(!e)continue;e.prov=60;e.alert=5;e.leash=200;p.malos.push(e);break;
    }
    for(const s of [-1,1]){ // y una por azotea, si hay techo a ese lado
      const u=INT_TRAMO[n]+simRR(6,16),q=introEn(u),m=[20,24,28].map(d=>d*s).find(d=>introTecho(q.x-Math.sin(q.a)*d,q.z+Math.cos(q.a)*d)>2.5);if(!m)continue;
      const x=q.x-Math.sin(q.a)*m,z=q.z+Math.cos(q.a)*m,e=spawnZombieAt(G.techo[(n+(s>0?1:0))%G.techo.length],x,z,{lvl:1,forzar:true});if(!e)continue;
      Object.assign(e,{intro:"techo",u,lat:m,air:introTecho(x,z),prov:60,alert:5,leash:200});p.malos.push(e);
    }
  }
}
