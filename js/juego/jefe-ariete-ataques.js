/* Metrorunners · js/juego/jefe-ariete-ataques.js — ataques del Ariete para quien se le queda cerca o se le sube a un techo. Números en CONFIG.jefeAriete.
   agarre   tras el muro de escudos, a quien quede delante: lo levanta con el puño izquierdo y lo lanza. Un compañero que le pega atrás lo suelta
   salto    desde la fase 2: cae donde está el jugador más alto (azotea incluida) o el que se aleja; onda y escombros. De una azotea baja enseguida
   combo    a quien se le pega al costado: puño, puño y empujón de escudo. Después queda 1,5 s con la espalda abierta
   barrido  media vuelta con el tope a la altura de la cintura: se salta o se pasa deslizándose
   Corre igual jugando solo y en el servidor. Las marcas son funciones de ZA (en red cada navegador las repite); el daño del agarre y el vuelo los lleva arietePiensa.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ariSuave=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};

/* ---- marcas y golpes (ZA) ---- */
{
  const {add,mesh,marker,kill,hit,pd,G,Y,banda,cortado}=ZA._;
  G.medio=new THREE.CircleGeometry(1,40,-Math.PI/2,Math.PI);G.medio.rotateX(-Math.PI/2); // medio círculo hacia +x
  // agarre: solo la marca
  ZA.garra=(e,o)=>{
    const B=banda(o,0xffb03a);
    return add({step(){if(cortado(e))return false;B.llena(Math.min(1,this.t/o.wind));return this.t<o.wind;},end(){for(const m of B.M)kill(m);}});
  };
  // un golpe del combo: círculo donde cae, y empuja hacia "a"
  ZA.puno=(e,o)=>{
    const M=marker(o.x,o.z,o.r,0xff6a2a);
    return add({step(){
      if(cortado(e))return false;
      const k=Math.min(1,this.t/o.wind);M[0].material.opacity=0.1+0.35*k;M[1].material.opacity=0.4+0.6*k;M[1].scale.setScalar(o.r*(1.3-0.3*k));
      if(k<1)return true;
      puff(o.x,0.6,o.z,14,0x8d867a,5,2);
      for(const j of players)if(pd(j,o.x,o.z)<o.r&&j.st.y<2.4&&hit(o.dmg,j,o.x,o.z)){j.st.vx+=Math.cos(o.a)*o.push;j.st.vz+=Math.sin(o.a)*o.push;}
      return false;
    },end(){for(const m of M)kill(m);}});
  };
  // barrido: media luna en el suelo y una barra a la altura que hay que saltar; parte en a0 y gira "giro"
  ZA.barre=(e,o)=>{
    const dir=o.a0+o.giro/2,M=[mesh(G.medio,0xff6a2a,0.12),mesh(G.box,0xff8a3a,0.5,true)],ya=new Set();let antes=0,avisa=false;
    M[0].position.set(o.x,Y,o.z);M[0].scale.setScalar(o.r);M[0].rotation.y=-dir;M[1].scale.set(o.r,0.07,0.07);
    const barra=a=>{M[1].position.set(o.x+Math.cos(a)*o.r/2,o.salta,o.z+Math.sin(a)*o.r/2);M[1].rotation.y=-a;};barra(o.a0);
    return add({step(){
      if(cortado(e))return false;
      const u=(this.t-o.wind)/o.dura;
      if(u<0){const k=this.t/o.wind;M[0].material.opacity=0.08+0.3*k;M[1].material.opacity=0.2+0.6*k;return true;}
      if(enRed&&!avisa){avisa=true;e.ari.guia=this;}
      const va=ariSuave(u)*Math.PI,s=Math.sign(o.giro);barra(o.a0+s*va);
      if(u<=1.1)for(const j of players){
        const st=j.st,d=pd(j,o.x,o.z);if(ya.has(j)||d>o.r||st.y>o.salta||st.sliding)continue;
        const q=((Math.atan2(st.z-o.z,st.x-o.x)-o.a0)*s%6.2832+6.2832)%6.2832;
        if(q<antes-0.12||q>va+0.12||!hit(o.dmg,j,e.x,e.z))continue;
        ya.add(j);const a=o.a0+s*va+s*0.9;st.vx+=Math.cos(a)*o.push;st.vz+=Math.sin(a)*o.push;
      }
      antes=va;M[0].material.opacity*=0.9;if(u>1)M[1].visible=false;
      return u<1.1||enRed&&u<2;
    },guia(){const u=(this.t-o.wind)/o.dura;return{x:o.x,z:o.z,ry:-(o.a0+o.giro*ariSuave(u))-Math.PI/2,fin:u>=1};},
    end(){for(const m of M)kill(m);}});
  };
  // salto de demolición: marca donde cae desde que se agacha, y golpe al caer (la onda y los escombros los lanza arietePiensa)
  ZA.demole=(e,o)=>{
    const M=marker(o.x,o.z,o.r,0xff3a2a);for(const m of M)m.position.y=o.y+Y;let avisa=false,cayo=false;e.ari.vd=o.dura; // lo que dura el vuelo, para la pose
    return add({step(){
      if(!enemies.includes(e)||!avisa&&cortado(e))return false;
      const k=Math.min(1,this.t/(o.wind+o.dura));
      if(this.t>=o.wind&&enRed&&!avisa)e.ari.guia=this;
      avisa=avisa||this.t>=o.wind;
      M[0].material.opacity=0.1+0.35*k;M[1].material.opacity=0.5+0.4*Math.sin(this.t*(8+14*k));M[1].scale.setScalar(o.r*(1.5-0.5*k));
      if(k<1)return true;
      if(!cayo){cayo=true;for(const m of M)m.visible=false;puff(o.x,o.y+0.4,o.z,60,0x8d867a,9,4);
        for(const j of players)if(pd(j,o.x,o.z)<o.r&&Math.abs(j.st.y-o.y)<1.6)hit(o.dmg,j,o.x,o.z,o.y);}
      return enRed&&this.t<o.wind+o.dura+0.6;
    },guia(){const p=ariVuelo(o,(this.t-o.wind)/o.dura);p.ry=o.ry;p.fin=this.t>=o.wind+o.dura;return p;},end(){for(const m of M)kill(m);}});
  };
}

/* ---- salto: dónde puede caer y por dónde vuela ---- */
// altura del piso que hay bajo un punto
const ariPisoBajo=(x,y,z)=>Math.max(0,y+0.5-rayHit(qBoxes(x-0.3,x+0.3,z-0.3,z+0.3),x,y+0.5,z,0,-1,0,0,80));
// ¿cabe parado ahí, con piso firme y sin techo?
function ariCabe(x,y,z){
  if(x<WX0+6||x>WX1-6||z<WZ0+6||z>WZ1-6)return false;
  const r=ARI.radio+0.2;let piso=y<0.4;
  for(const b of qBoxes(x-r,x+r,z-r,z+r)){
    if(Math.hypot(x-clamp(x,b.x0,b.x1),z-clamp(z,b.z0,b.z1))>=r)continue;
    if(b.y1<=y+ARI.pisa){if(Math.abs(b.y1-y)<0.35&&x>b.x0+1&&x<b.x1-1&&z>b.z0+1&&z<b.z1-1)piso=true;continue;}
    if(b.y1>y+ARI.pisa)return false;
  }
  return piso;
}
function ariLugar(x,y,z,lejos=5){ // el más cercano a (x,z) donde cabe
  if(ariCabe(x,y,z))return{x,y,z};
  for(let r=1.5;r<=lejos;r+=1.5)for(let i=0;i<10;i++){const a=i*0.628+r,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(ariCabe(X,y,Z))return{x:X,y,z:Z};}
  return null;
}
// a quién le salta: al más alto que esté al aire libre; si todos están abajo, al que persigue
function ariDonde(e,j){
  if(!ariCielo({x:e.x,y:(e.air||0)+ARI.alto,z:e.z}))return null;
  const L=players.filter(q=>q.st.hp>0&&!q.st.inmovil&&Math.hypot(q.st.x-e.home.x,q.st.z-e.home.z)<ARI.zona).sort((p,q)=>q.st.y-p.st.y);
  for(const q of L){
    const st=q.st,alto=st.y>ARI.alcanzaAlto;if(!alto&&q!==j||!ariCielo(st))continue;
    const s=ariLugar(st.x+st.vx*0.4,alto?ariPisoBajo(st.x,st.y,st.z):0,st.z+st.vz*0.4);if(s)return s;
  }
  return null;
}
// de una azotea vuelve a la calle, cerca de quien esté abajo
function ariBaja(e,j){
  const q=players.filter(p=>p.st.hp>0&&p.st.y<ARI.alcanzaAlto&&ariCielo(p.st)).sort((a,b)=>Math.hypot(a.st.x-e.x,a.st.z-e.z)-Math.hypot(b.st.x-e.x,b.st.z-e.z))[0];
  e.ari.sitio=q&&ariLugar(q.st.x,0,q.st.z,8)||ariLugar(e.home.x,0,e.home.z,12)||{x:e.home.x,y:0,z:e.home.z};
  ariEmpieza(e,"salto",j||players[0]);
}
// posición en el vuelo, u de 0 a 1. A una azotea sube casi derecho y entra por arriba; al bajar, sale primero y cae después
function ariVuelo(o,u){
  u=clamp(u,0,1);const H=o.alto,a=Math.sqrt(H-o.y0),b=Math.sqrt(H-o.y),m=a/(a+b),s=o.y>o.y0+2?ariSuave((u-0.5)/0.47):o.y0>o.y+2?ariSuave(u/0.45):u;
  return{x:lerp(o.x0,o.x,s),z:lerp(o.z0,o.z,s),air:u<m?H-(H-o.y0)*(1-u/m)**2:H-(H-o.y)*((u-m)/(1-m))**2};
}

/* ---- empezar cada uno (ariEmpieza) ---- */
const ARI_HACE={
  salto(e,j,ang,R){
    const C=ARI.salto,a=e.ari,s=a.sitio,y0=e.y+(e.air||0),H=Math.max(y0,s.y)+C.alto,o={x0:e.x,y0,z0:e.z,x:s.x,y:s.y,z:s.z,alto:H,wind:C.aviso/R,dura:(Math.sqrt(H-y0)+Math.sqrt(H-s.y))*Math.sqrt(2/C.gravedad),r:C.radio,dmg:ariDano(e,C.dano),ry:0};
    a.dir=Math.atan2(s.z-e.z,s.x-e.x);o.ry=-a.dir-Math.PI/2;a.o=o;a.saltoT=C.cada;arietePoner(e,"salto");ZA.demole(e,o);
  },
  barrido(e,j,ang,R){
    const C=ARI.barrido,a=e.ari;a.o={x:e.x,z:e.z,a0:ang+Math.PI/2,giro:-Math.PI,r:C.radio,wind:C.aviso/R,dura:C.dura,salta:C.salta,push:C.empuje,dmg:ariDano(e,C.dano)};
    arietePoner(e,"barrido");ZA.barre(e,a.o);
  },
  combo(e,j){e.ari.sub=-1;ariVaria(e,"combo",2);arietePoner(e,"combo");}
};

/* ---- seguir cada uno (arietePiensa) ---- devuelven los m/s a los que se mueve */
const ARI_SIGUE={
  salto(e,dt){const a=e.ari;ariEncara(e,a.dir,4,dt);if(a.t>=a.o.wind)arietePoner(e,"vuela");},
  vuela(e){
    const a=e.ari,C=ARI.salto,o=a.o,p=ariVuelo(o,a.t/o.dura);e.x=p.x;e.z=p.z;e.air=p.air;
    if(a.t<o.dura)return;
    e.air=o.y>0.4?o.y:0;
    ZA.onda(o.x,o.z,{max:C.onda.max,v:C.onda.v,dmg:ariDano(e,C.onda.dano),col:0xff5a2a,h:1,y:e.air||undefined});
    const g=simRnd()*6.28;
    for(let i=0;i<C.trozos;i++){ // escombros alrededor, solo donde hay piso
      const b=g+i*6.283/C.trozos,r=4.6+simRnd()*2.4,x=o.x+Math.cos(b)*r,z=o.z+Math.sin(b)*r;
      if(Math.abs(ariPisoBajo(x,o.y+0.6,z)-o.y)<0.5)ZA.trozo(e,x,o.y,z,{x:o.x,y:o.y+1,z:o.z,r:1.7,t:0.75+simRnd()*0.3,arco:3.4,dmg:ariDano(e,C.danoTrozo)});
    }
    arietePoner(e,"recupera");
  },
  barrido(e,dt){
    const a=e.ari,o=a.o;
    if(a.t<o.wind)ariEncara(e,o.a0,2.6/o.wind,dt);
    else{e.g.rotation.y=-(o.a0+o.giro*ariSuave((a.t-o.wind)/o.dura))-Math.PI/2;if(a.t>=o.wind+o.dura)arietePoner(e,"recupera");}
  },
  combo(e,dt,j,R){
    const a=e.ari,C=ARI.combo,av=ariCombo(a);let t=0,i=0;while(i<3&&a.t>=t+av[i]/R)t+=av[i++]/R;
    if(i>2){arietePoner(e,"recupera");return;}
    if(i!==a.sub){ // apunta al comienzo de cada golpe y ya no corrige
      a.sub=i;const st=objetivoSt(e),d=C.llega[i];a.dir=Math.atan2(st.z-e.z,st.x-e.x);
      ZA.puno(e,{x:e.x+Math.cos(a.dir)*d,z:e.z+Math.sin(a.dir)*d,r:C.radios[i],wind:av[i]/R,dmg:ariDano(e,C.danos[i]),a:a.dir,push:i>1?C.empuje:3});
    }
    ariEncara(e,a.dir,6.5,dt);
  },
  agarre(e,dt,j,R){
    const a=e.ari,C=ARI.agarre;ariEncara(e,a.dir,5,dt);if(a.t<C.aviso/R)return;
    const c=Math.cos(a.dir),s=Math.sin(a.dir),q=players.filter(p=>{const st=p.st,dx=st.x-e.x,dz=st.z-e.z,d=dx*c+dz*s;
      return st.hp>0&&!st.inmovil&&!st.pm&&!(st.trF>0)&&st.dashT<=0&&st.invuln<=0&&st.y<2.4&&d>0&&d<C.llega&&Math.abs(dz*c-dx*s)<C.ancho+0.2&&!golpeTapado(e.x,1.4,e.z,st);}).sort((p,r)=>Math.hypot(p.st.x-e.x,p.st.z-e.z)-Math.hypot(r.st.x-e.x,r.st.z-e.z))[0];
    if(!q){arietePoner(e,"recupera");return;}
    arietePoner(e,"sostiene");a.preso=q;a.y0=q.st.y;ariSostiene(e,0);
  },
  sostiene(e,dt){
    const a=e.ari,C=ARI.agarre,q=a.preso,st=q&&q.st;
    if(!st||!players.includes(q)||st.hp<=0||st.inmovil||st.pm){arietePoner(e,"recupera");return;}
    if(a.t>C.sostiene*0.5){if(a.tira===undefined)a.tira=ariTiraHacia(e);ariEncara(e,a.tira,3.5,dt);}
    if(a.t<C.sostiene){ariSostiene(e,a.t);return;}
    const h=a.tira;a.tira=undefined;ariSostiene(e,a.t);st.agT=0;arietePoner(e,"recupera");hurt(ariDano(e,C.dano),q);
    if(st.hp>0&&!st.inmovil){st.vx=Math.cos(h)*C.lanza;st.vz=Math.sin(h)*C.lanza;st.vy=C.sube;st.rising=false;}
  }
};
// dónde está el puño que lo tiene (pies del jugador): lo levanta, lo acerca a la cara, lleva el brazo atrás y lo lanza. La pose "sostiene" sigue este mismo recorrido
const ARI_PUNO=[[0,3.15,0,0],[0.12,3.2,0.95,-0.2],[0.2,2.95,2.1,-0.45],[0.3,2.7,2.7,-0.6],[0.46,2,2.85,-0.4],[0.68,2,2.85,-0.4],[0.78,-1.35,3.65,-1.35],[0.86,-1.55,3.6,-1.3],[0.92,0.15,3.65,-1.5],[0.97,3.05,1.3,0.3],[1,3.05,1.3,0.3]]; // [parte del tiempo, m adelante, alto de los pies, m a la derecha]
function ariPuno(u){
  let i=1;while(i<ARI_PUNO.length-1&&u>ARI_PUNO[i][0])i++;
  const p=ARI_PUNO[i-1],q=ARI_PUNO[i],k=clamp((u-p[0])/(q[0]-p[0]),0,1);return[1,2,3].map(n=>lerp(p[n],q[n],k));
}
function ariSostiene(e,t){
  const st=e.ari.preso.st,ry=e.g.rotation.y,[f,y,l]=ariPuno(clamp(t/ARI.agarre.sostiene,0,1)),Yp=Math.max(y+e.y,e.ari.y0||0);
  for(const k of [f,f*0.75,f*0.5]){ // si hay un muro, más cerca del cuerpo
    const x=e.x-Math.sin(ry)*k+Math.cos(ry)*l,z=e.z-Math.cos(ry)*k-Math.sin(ry)*l;
    if(k>f*0.5&&pointInBox(x,Yp+0.9,z,0.4))continue;
    st.x=x;st.y=Yp;st.z=z;break;
  }
  st.vx=st.vy=st.vz=0;st.agT=0.12;st.onGround=false;st.face=ry+Math.PI;
}
// hacia donde hay más espacio libre, de preferencia adelante
function ariTiraHacia(e){
  const a0=-e.g.rotation.y-Math.PI/2;let m=a0,bd=-1;
  for(const g of [0,0.5,-0.5,1,-1,1.6,-1.6]){
    const a=a0+g,c=Math.cos(a),s=Math.sin(a),d=rayoMuro(e.x,3,e.z,c,0,s,22)-Math.abs(g);if(d>bd){bd=d;m=a;}
  }
  return m;
}

/* ---- cuándo ---- */
// al terminar el muro de escudos: si alguien le quedó delante, lo agarra
function ariAgarra(e,vivos,R){
  const C=ARI.agarre,a=e.ari,ry=e.g.rotation.y,q=vivos.filter(j=>{const dx=j.st.x-e.x,dz=j.st.z-e.z,d=Math.hypot(dx,dz);return d<C.llega&&j.st.y<2.4&&-(dx*Math.sin(ry)+dz*Math.cos(ry))>d*0.6;})[0];
  if(!q)return false;
  a.dir=ariAdelanta(e,q.st,0.2);a.tira=undefined;e.obj=q;arietePoner(e,"agarre");ZA.garra(e,{x:e.x,z:e.z,a:a.dir,len:C.llega,w:C.ancho,wind:C.aviso/R});return true;
}
// lleva la cuenta de quién se le queda pegado al costado o atrás
function ariPegados(e,vivos,libre,dt){
  const a=e.ari,C=ARI.combo,ry=e.g.rotation.y,q=vivos.find(j=>{const dx=j.st.x-e.x,dz=j.st.z-e.z,d=Math.hypot(dx,dz);return d<C.cerca&&Math.abs(j.st.y-(e.air||0))<2.4&&-(dx*Math.sin(ry)+dz*Math.cos(ry))<d*0.75;});
  a.pega=clamp(a.pega+(q?dt:-dt),0,C.pegado+0.2);
  if(q&&a.pega>C.pegado&&a.acc==="anda"&&a.ult!=="combo"&&!(e.air>1)){a.pega=0;a.encima=q;}
}
