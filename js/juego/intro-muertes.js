/* Metrorunners · js/juego/intro-muertes.js — cómo muere cada uno de los cuatro runners en «El filtro». Cada uno, de una forma propia y con el jefe que le toca (CONFIG.intro.caen):
     Manuel    el Ariete lo agarra y se lo lleva a la cara; él le vacía el arma ahí mismo, se queda sin fuerzas, y el Ariete lo lanza por encima de la cámara
     Marín     corre a ayudar a Manuel; el Tendido lo laza con un cable, lo sube y lo suelta cuando ya no hay nada que soltar
     Ariel     mira caer a Marín; El Ahogado sale por detrás, lo bota y se lo lleva a la rastra, arañando la arena
     Giuliano  baja el arma y mira a Elisa; El Sudario estira el brazo y se lo traga. En el suelo quedan su arma y su luz, y la luz se apaga
   Los jefes usan sus propios agarres (introJefe, INT_MATA). Aquí va el cuerpo del runner, la cámara de cada una y lo que se oye. u: s desde que lo agarra.
   Solo navegador. Script clásico: va después de intro-cuadrilla.js y antes de intro-cine.js. */
"use strict";
const INT_LUZ_FIN={ariete:2.55,tendido:1.55,ahogado:2,sudario:1.5}; // s desde el agarre en que se le apaga la luz del pecho
const INT_SUELTA=ARI.agarre.sostiene*0.97,INT_AFLOJA=INT_SUELTA*0.7,INT_VUELO=0.85,INT_IZA=TEN.latigazo.iza,INT_QUEMA=1.55,INT_CAIDO=1.05,INT_JALA=0.75; // Manuel sale lanzado, suelta el arma y cuánto vuela · Marín llega arriba, lo sueltan y cuánto cae · a Ariel empiezan a llevárselo
const _mu=new THREE.Vector3(),_mv=new THREE.Vector3(),_mq=new THREE.Vector3();
const introQuieto=()=>INT.fase===INT_F.cine;
// un resorte: lo que cuelga llega tarde a lo que lo mueve. w: qué tan firme · z: cuánto se amortigua
const introResorte=(o,k,obj,w,z,dt)=>{const s=o[k]||(o[k]=[obj,0]);s[1]+=(w*w*(obj-s[0])-2*z*w*s[1])*dt;s[0]+=s[1]*dt;return s[0];};
// el cuerpo colgando, volando o arrastrado: su postura de siempre, más el gesto, más cuánto se vuelca (hacia adelante, de lado). Tronco, piernas y cabeza llegan tarde: así pesa
function introVuelca(c,x,y,z,cara,dt,P,ax=0,az=0,vx=0,vz=0,arma=false){
  const F=c.peso||(c.peso={}),d=clamp(dt,1e-3,0.034),v0=F.v||[0,0,0],k=Math.min(1,18*d),v=F.p?[x-F.p[0],y-F.p[1],z-F.p[2]].map((q,i)=>lerp(v0[i],clamp(q/d,-30,30),k)):v0,A=v.map((q,i)=>(q-v0[i])/d);F.v=v;F.p=[x,y,z];
  const s=Math.sin(c.s.face),n=Math.cos(c.s.face),af=clamp((-A[0]*s-A[2]*n)/9,-2,2),al=clamp((A[0]*n-A[2]*s)/9,-1.6,1.6),ay=clamp(A[1]/9,-1.6,1.6),R=(q,o,w,m)=>introResorte(F,q,o,w,m,d),pf=R("pf",af*0.5,9,0.28),pl=R("pl",al*0.5,8,0.3),py=R("py",ay*0.5,10,0.3),lf=R("lf",af*0.8,7,0.22),aY=Math.abs(py);
  P={...P};for(const [q,m] of [["thLX",lf],["thRX",lf*0.8],["knL",aY*0.4],["knR",aY*0.3],["thLZ",-pl*0.5],["thRZ",-pl*0.5],["hdRX",0.35*pf-0.3*py],["hdRZ",pl*0.5],["chRX",0.3*pf],["shLX",-pf*0.7-py*0.9],["shRX",-pf*0.8-py*0.8],["shLZ",-aY*0.4],["shRZ",aY*0.4]])P[q]=(P[q]||0)+m;
  c.K.gesto={w:1,P};c.K.libre=!arma;c.s.aimT=arma?0.3:0;c.s.inmovil=false;c.s.sigilo=false;introCuaPon(c,x,y,z,cara,dt,vx,vz,0.01);c.K.player.rotation.x=ax;c.K.player.rotation.z=az;
}
// queda suelto en el piso. El primer cuadro sale volcado como venía, así el cuerpo cae desde donde estaba
function introSueltaCuerpo(c,x,z,y0,dt,v){
  const {K,s}=c,piso=groundYAt(x,z,y0+0.5);K.gesto=null;K.player.visible=true;if(Math.hypot(st.x-x,st.z-z)>70){K.player.visible=false;return;}
  const primero=!s.inmovil;s.inmovil=true;s.aimT=0;s.sigilo=false;s.vx=s.vz=s.vy=0;s.onGround=true;if(primero&&v)K.ragV=v;Object.assign(s,{x,y:piso,z});
  if(!primero)K.player.rotation.x=K.player.rotation.z=0;animarCuerpo(s,K,Math.min(dt,0.1),{ix:0,iz:0},s,false);if(primero){K.player.rotation.x=K.player.rotation.z=0;}
}
const introPatalea=(t,k=1)=>({thLX:0.55+0.75*k*Math.sin(t*15),thRX:0.45-0.8*k*Math.sin(t*13+0.6),knL:0.9+0.5*k*Math.sin(t*15+1),knR:0.8-0.5*k*Math.sin(t*13)});
const INT_MUERTE={
  ariete(c,i,u,t,dt,Q,e,y0){
    const F=cineS(INT.O,-0.7,3.8,0,_mv),fin=INT_SUELTA+INT_VUELO;
    if(u>=fin||!e){introArmaCae(c,i,u-INT_AFLOJA,y0);introSueltaCuerpo(c,F.x,F.z,y0,dt,[7.5,-3,1.6]);if(u-dt<fin&&introQuieto()){introTierra(F.x,y0,F.z,46,5.5);SANGRE.salpica(F.x,y0+0.4,F.z,0,1,0,1.4);}if(u<fin+0.45&&Math.random()<0.7)puff(F.x,y0+0.1,F.z,3,0xa8946c,1.8,1.4,2,0.8);return;}
    const ry=e.g.rotation.y,puno=v=>{const [f,y,l]=ariPuno(v);return _mu.set(e.x-Math.sin(ry)*f+Math.cos(ry)*l,Math.max(y+y0,y0),e.z-Math.cos(ry)*f-Math.sin(ry)*l);};
    if(u<INT_SUELTA){ // patalea, le apunta a la cara, le vacía el cargador y se le acaban las fuerzas
      const p=puno(u/ARI.agarre.sostiene),k=suave(u/0.08),frente=suave((u-0.36)/0.1)*(1-suave((u-0.8)/0.11)),rinde=suave((u-0.8)/0.12),g=(1-0.75*suave((u-0.75)/0.17))*(1-0.55*frente),suelto=u>INT_AFLOJA;
      p.set(lerp(Q.x,p.x,k),lerp(y0,p.y,k),lerp(Q.z,p.z,k));c.m0=p.clone();if(suelto)introArmaCae(c,i,u-INT_AFLOJA,y0);
      introVuelca(c,p.x,p.y,p.z,ry+Math.PI,dt,{thLX:0.5+0.65*g*Math.sin(t*21)-0.2*rinde,thRX:0.35-0.7*g*Math.sin(t*18.2+0.6)-0.1*rinde,knL:0.8+0.45*g*Math.sin(t*21+1)-0.45*rinde,knR:0.75-0.45*g*Math.sin(t*18.2)-0.2*rinde,thLZ:-0.12,thRZ:0.12,
        chRX:0.09*g*Math.sin(t*24)-0.12*rinde,spRY:0.13*g*Math.sin(t*16),hdRX:-0.15*frente+0.1*rinde,...(suelto?{shLX:0.35,shRX:0.3,shLZ:-0.25,shRZ:0.25,elL:0.5,elR:0.4}:{})},0.05*g*Math.sin(t*18),0.06*g*Math.sin(t*14),0,0,!suelto);
      for(const s of [0.5,0.545,0.59,0.635,0.68,0.725,0.77])if(u>=s&&u-dt<s)introTiroDe(c,e.x,y0+4.4,e.z);
      if((INT.fogon=(INT.fogon||0)-dt)>0)INT.arco={x:lerp(p.x,e.x,0.55),y:y0+4.4,z:lerp(p.z,e.z,0.55),k:1,col:0xffb468,s:0.3}; // cada tiro le alumbra la cara
      return;
    }
    introArmaCae(c,i,u-INT_AFLOJA,y0);const w=clamp((u-INT_SUELTA)/INT_VUELO,0,1),A=c.m0||(c.m0=puno(0.97).clone()),b=suave(w*4),T=t*1.2;
    introVuelca(c,lerp(A.x,F.x,w),lerp(A.y,y0+0.35,w)+4.6*w*(1-w),lerp(A.z,F.z,w),ry+Math.PI,dt,{shLX:lerp(0.4,2.3,b)+0.35*Math.sin(T*11),shRX:lerp(0.4,1.5,b)-0.45*Math.sin(T*9+1),shLZ:-0.55*b,shRZ:0.75*b,elL:0.35+0.25*Math.sin(T*12),elR:0.6-0.3*Math.sin(T*10),
      thLX:0.75*b+0.3*Math.sin(T*8),thRX:-0.35*b-0.25*Math.sin(T*9),thLZ:-0.25*b,thRZ:0.2*b,knL:1-0.3*w,knR:0.55+0.3*w,spRX:0.4*b,chRX:0.3*b,hdRX:0.45*b,spRY:0.3*b*Math.sin(T*5)},-0.3*b+1.9*w*w+0.35*w,0.9*w*w); // de espaldas, dando la vuelta
  },
  tendido(c,i,u,t,dt,Q,e,y0){
    introArmaCae(c,i,u,y0);    const cx=Q.x+(e?(e.x-Q.x)*0.12:0),cz=Q.z+(e?(e.z-Q.z)*0.12:0);
    if(!e||u>=INT_QUEMA+INT_CAIDO){introSueltaCuerpo(c,cx,cz,y0,dt,[0,-2,0]);if(u-dt<INT_QUEMA+INT_CAIDO&&introQuieto()){introTierra(cx,y0,cz,30,4);puff(cx,y0+0.1,cz,10,0xa8946c,2,1.6,2,0.9);}return;}
    const b=tenBoca(e),alto=Math.min(b.y,y0+3.3),k=suave(u/INT_IZA);
    if(u<INT_QUEMA){
      const q=suave((u-INT_IZA*0.75)/0.12),z=q*Math.sin(t*67); // q: la corriente lo atraviesa
      _mu.set(lerp(Q.x,lerp(Q.x,b.x,0.22),k)+0.05*z,lerp(y0,alto,k)+1.1*Math.sin(Math.PI*k),lerp(Q.z,lerp(Q.z,b.z,0.22),k)+0.05*Math.sin(t*59)*q);c.m0=_mu.clone();
      introVuelca(c,_mu.x,_mu.y,_mu.z,c.cara,dt,{...introPatalea(t,1-q),shLX:lerp(1.5,0.35+0.2*z,q),shRX:lerp(1.3,0.3-0.2*z,q),shLZ:-0.4-1.05*q,shRZ:0.4+1.05*q,elL:lerp(1.3,0.25+0.2*z,q),elR:lerp(1.2,0.3-0.2*z,q),spRX:0.3*k+0.12*z,chRX:0.3*q+0.1*z,hdRX:0.55*q+0.12*z,...(q>0.5?{thLX:0.15+0.12*z,thRX:0.1-0.12*z,knL:0.35,knR:0.5}:{})},0.35*k,0.06*z);
      e.ten.preso={pos:{x:_mu.x,y:_mu.y,z:_mu.z}};
      if(q>0.1){INT.arco={x:_mu.x,y:_mu.y+1.1,z:_mu.z,k:0.35+0.65*Math.max(0,Math.sin(t*83)*Math.sin(t*37))};if(Math.random()<0.8*INT.lento)puff(_mu.x+(Math.random()-0.5)*0.9,_mu.y+0.2+Math.random()*1.6,_mu.z+(Math.random()-0.5)*0.9,2,0x9ad8ff,2.6,1,3,0.2);}
      return;
    }
    const w=(u-INT_QUEMA)/INT_CAIDO,A=c.m0||(c.m0=new THREE.Vector3(cx,alto,cz)); // cae como un saco: sin fuerza en nada
    introVuelca(c,lerp(A.x,cx,w),lerp(A.y,y0+0.2,w*w),lerp(A.z,cz,w),c.cara,dt,{shLX:0.4+1.9*w,shRX:0.5+1.5*w,shLZ:-0.8+0.5*w,shRZ:0.7-0.3*w,elL:0.35,elR:0.5,thLX:0.45,thRX:0.15,knL:0.8,knR:0.45,hdRX:-0.4*w,spRX:-0.15},0.35-1.55*w*w,0.4*w,0,0);
    if(Math.random()<0.5*INT.lento)puff(c.s.x,c.s.y+0.9,c.s.z,1,0x6f6a62,0.3,0.6,-0.6,1.3); // humea
  },
  ahogado(c,i,u,t,dt,Q,e,y0){
    introArmaCae(c,i,u,y0);    if(!e||u>=2.7){c.K.player.visible=false;return;}
    const dx=Q.x-e.x,dz=Q.z-e.z,d=Math.hypot(dx,dz)||1,x=e.x+dx/d*2.3,z=e.z+dz/d*2.3,k=suave(u/0.3),cae=Math.pow(clamp(u/0.42,0,1),1.7),X=lerp(Q.x,x,k),Z=lerp(Q.z,z,k),va=suave((u-INT_JALA)/0.25),y=groundYAt(X,Z,y0+0.5);
    const a=Math.sin(t*9),b=Math.sin(t*9+2.4); // una mano y la otra, buscando de qué agarrarse
    introVuelca(c,X,y+0.16+0.1*Math.abs(a)*va,Z,Math.atan2(-dx,-dz),dt,{shLX:2.5+0.45*a,shRX:2.5+0.45*b,elL:0.45-0.4*a,elR:0.45-0.4*b,shLZ:-0.1,shRZ:0.1,hdRX:0.6,chRX:0.12+0.08*a,spRX:0.04,spRY:0.16*a,hipsRY:-0.1*a,thLX:0.1,thRX:0.12+0.25*Math.max(0,a)*(1-va),knL:0.1,knR:0.2},-1.44*cae,0.12*b*cae);
    e.aho.preso={pos:{x:X,y:y-0.55,z:Z}};
    if(u>0.35&&Math.random()<0.7){const h=1.6;puff(X+dx/d*h+(Math.random()-0.5)*0.7,y+0.05,Z+dz/d*h+(Math.random()-0.5)*0.7,2,0xa8946c,1.1,1,2,0.7);}
    if(u>=0.42&&u-dt<0.42)introTierra(X,y,Z,22,3.4,dx/d*1.5,dz/d*1.5);else if(va>0.5&&Math.random()<0.55*INT.lento)introTierra(X+dx/d*1.3,y,Z+dz/d*1.3,2,2.4,dx/d,dz/d,0.7); // va dejando el surco
    if(u<0.5&&Math.random()<0.6)puff(X,y+0.5,Z,3,0x5f9a92,3,3,9,0.6);
  },
  sudario(c,i,u,t,dt,Q,e,y0){
    introArmaCae(c,i,u,y0);if(!e||u>=1.05){c.K.player.visible=false;return;}
    const dx=Q.x-e.x,dz=Q.z-e.z,d=Math.hypot(dx,dz)||1,k=Math.pow(clamp((u-0.12)/0.85,0,1),1.8),X=lerp(Q.x,e.x+dx/d*0.7,k),Z=lerp(Q.z,e.z+dz/d*0.7,k),y=y0+1.0*Math.sin(Math.PI*Math.min(1,k*1.2))+0.12;
    introVuelca(c,X,y,Z,c.cara,dt,{shLX:1.55,shRX:1.5,elL:0.15,elR:0.25,shLZ:-0.3,shRZ:0.35,thLX:1.05,thRX:0.85,knL:0.35,knR:0.5,spRX:-0.5,chRX:-0.3,hdRX:-0.35},0.25*k,0); // se dobla por la cintura: lo tiran de la espalda
    if(u>=0.14&&u-dt<0.14)introTierra(Q.x,y0,Q.z,18,3.2,-dx/d*2,-dz/d*2); // los talones levantan la tierra
    e.sud.preso={pos:{x:X,y:y+0.2,z:Z}};
  }
};
// un tiro suyo, desde la boca del arma tal como quedó en la mano
function introTiroDe(c,x,y,z){const {K,s}=c;HUV.disparo({x:s.x,y:s.y,agacha:false,z:s.z,g:{visible:true,rotation:{y:s.face}},zm:{K}},x+(Math.random()-0.5)*0.6,y+(Math.random()-0.5)*0.6,z+(Math.random()-0.5)*0.6,c.arma,true);K.patada=1;INT.fogon=0.035;}
// el arma se le va de las manos y queda tirada donde cayó. La de Giuliano, con la luz que se le soltó del pecho: es lo único que queda de él. u: s desde que la suelta
const INT_GRAVEDAD=9;
function introArmaCae(c,i,u,y0){
  const G=INT.g,K=c.K,F=G.fierros||(G.fierros=[]);let o=F[i];
  if(!o){
    if(!K.armaG)return;o=F[i]=new THREE.Group();const m=K.armaG.clone(true);K.armaG.updateWorldMatrix(true,false);m.position.set(0,0,0);m.quaternion.identity();m.scale.copy(K.armaG.getWorldScale(_mq));o.add(m);
    K.armaG.getWorldPosition(o.position);K.armaG.getWorldQuaternion(o.quaternion);o.de=o.position.clone();o.qa=o.quaternion.clone();o.qb=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,c.s.face+0.9+i,Math.PI/2,"YXZ"));o.piso=groundYAt(o.de.x,o.de.z,y0+0.5);o.cae=Math.sqrt(2*Math.max(0.2,o.de.y-o.piso)/INT_GRAVEDAD);
    if(i===3){o.luz=new THREE.Group();o.luz.add(glow(0xffc27a,1.1,1.1,0.8),glow(0xfff2dc,0.2,0.2,1));scene.add(o.luz);}scene.add(o);
  }
  o.visible=introQuieto()||Math.hypot(st.x-o.de.x,st.z-o.de.z)<70;
  const w=clamp(u/o.cae,0,1),q=u-o.cae,r=q>0&&q<0.29?0.09*Math.sin(q/0.29*Math.PI):0,a=INT.O.f,b=INT.O.l;if(introQuieto()&&q>=0&&!o.son){o.son=1;sfx("clava",{v:0.6});puff(o.position.x,o.piso+0.1,o.position.z,4,0xa8946c,1,0.8,2,0.6);}
  o.position.set(o.de.x+0.25*w*a[0],lerp(o.de.y,o.piso+0.05,w*w)+r,o.de.z+0.25*w*a[1]);o.quaternion.slerpQuaternions(o.qa,o.qb,suave(w));if(!o.luz)return;
  const v=clamp((u-0.1)/0.5,0,1),k=introFaroDe(u,INT_LUZ_FIN.sudario);o.luz.visible=k>0&&introQuieto();o.luz.position.set(o.de.x+(0.55*a[0]-0.3*b[0])*v,lerp(o.de.y,o.piso+0.09,v*v)+(u>0.6&&u<0.85?0.12*Math.sin((u-0.6)/0.25*Math.PI):0),o.de.z+(0.55*a[1]-0.3*b[1])*v);o.luz.children[0].material.opacity=0.8*k;o.luz.children[1].material.opacity=k;
}
function introMuertesFuera(){const G=INT.g;if(G&&G.fierros){for(const o of G.fierros)if(o)scene.remove(o,...(o.luz?[o.luz]:[]));G.fierros=null;}INT.arco=null;introTierraFuera();}
/* ---- las tomas de las muertes ---- {i: a quién, de: s desde el agarre en que parte, abre y negro: como en INT_PLANO,
   cam(u,k,e): k, 0 a 1 en la toma; deja _ic y _im y devuelve [campo, giro, temblor]} */
const _mt=new THREE.Vector3(),_mw=new THREE.Vector3();
// un punto respecto de donde cae ese runner: a, m hacia su jefe · l, al costado · y, alto
function introLug(k,a,l,y,v){const Q=introCaeEn(k),c=Math.cos(Q.a),s=Math.sin(Q.a);return v.set(Q.x+c*a-s*l,groundYAt(Q.x,Q.z,0.5)+y,Q.z+s*a+c*l);}
// lo mismo respecto del Ariete: a, m delante de él
const introDelante=(e,a,l,y,v)=>{const r=e.g.rotation.y;return v.set(e.x-Math.sin(r)*a+Math.cos(r)*l,INT.O.y+y,e.z-Math.cos(r)*a-Math.sin(r)*l);};
const introAlto=(e,y)=>_mw.set(e.x,INT.O.y+y,e.z),introCabeza=(i,v)=>{INT.g["cua"+i].K.head.getWorldPosition(v).y+=0.1;return v;},introTronco=(i,v)=>introCuaDonde(i,v);
const introTiembla=(u,s,n,f=0.3)=>u>s?n*Math.max(0,1-(u-s)/f):0; // el golpe se le mete a la cámara
const INT_MUERTE_TOMAS=[
  // Manuel: a ras, a su espalda, y el Ariete encima · por sobre su hombro, la cara y los fogonazos · pegada a él · desde abajo, lo lanza · el cuerpo cae delante
  {i:0,de:-1.6,abre:4,cam(u){const k=suave((u+1.5)/1.7);cineS(INT.O,lerp(-3.1,-3.6,k),lerp(5.15,4.85,k),0.32,_ic);cineS(INT.O,-8,3.4,lerp(2.3,3.2,k),_im).lerp(introTronco(0,_mt),0.42);return[lerp(52,56,k),0.05,0.01+introTiembla(u,0,0.06)];}},
  {i:0,de:0.21,abre:5,cam(u,k,e){introDelante(e,5.35-0.55*k,1.55-0.15*k,4.75,_ic);introDelante(e,1.35,-0.05,4.15,_im);return[44-3*k,0.06,0.012+(u>0.48?0.02:0)];}},
  {i:0,de:0.66,abre:7,cam(u,k,e){const r=e.g.rotation.y,a=0.95-0.12*k;introCabeza(0,_im).y-=0.08;_ic.set(_im.x+Math.sin(r)*a+Math.cos(r)*0.5,_im.y+0.1,_im.z+Math.cos(r)*a-Math.sin(r)*0.5);return[36,-0.06,0.008];}},
  {i:0,de:0.86,abre:3,cam(u){const k=suave((u-0.8)/0.3),v=suave((u-INT_SUELTA-0.05)/0.4);cineS(INT.O,-2.2,4.3,0.3,_ic);cineS(INT.O,-7,3.6,2.9,_im).lerp(introTronco(0,_mt),lerp(0.35,1,v));return[lerp(62,68,k),0.08,0.012];}},
  {i:0,de:1.76,abre:5,cam(u){const q=u-INT_SUELTA-INT_VUELO;cineS(INT.O,lerp(1.75,1.5,suave(q/1.5)),lerp(4.55,4.4,suave(q/1.5)),0.2,_ic);introTronco(0,_im).y+=lerp(0.55,0.12,suave(q/0.6));return[lerp(50,40,suave(q/1.6)),-0.04,0.004+introTiembla(q,0,0.07)];}},
  // Marín: corre a ayudarlo con el Tendido detrás · el cable lo sube · la corriente, de cerca · cae y queda ahí
  {i:1,de:-1,abre:4,cam(u,k,e){const q=suave((u+1.1)/1.2);introLug("tendido",-3.6-0.4*q,-1.5,0.42,_ic);introTronco(1,_im).lerp(introAlto(e,4.2),0.33);return[44-4*q,0.05,0.016];}},
  {i:1,de:0,abre:3,cam(u,k,e){const q=suave((u-0.05)/0.8);introLug("tendido",-1.7,1.9,0.3,_ic);introTronco(1,_im).lerp(introAlto(e,6),0.18);return[58-6*q,-0.08,0.012+introTiembla(u,0,0.05)];}},
  {i:1,de:0.9,abre:6,cam(u){const q=(u-0.85)/0.75;introLug("tendido",2.1,2.3-0.3*q,3.7,_ic);introCabeza(1,_im).y-=0.35;return[40-5*q,0.07,0.022];}},
  {i:1,de:1.5,abre:4,cam(u,k,e){const q=suave((u-1.5)/1.8);introLug("tendido",-2.9+0.35*q,1.7,0.2,_ic);introTronco(1,_im).y+=0.15;_im.lerp(introAlto(e,3.5),0.12*q);return[54-9*q,-0.03,0.005+introTiembla(u,INT_QUEMA+INT_CAIDO,0.06)];}},
  // Ariel: mira a cámara y no lo ve venir · lo aplasta contra el suelo · se lo llevan
  {i:2,de:-1,abre:7,cam(u,k,e){introLug("ahogado",-2+0.15*k,0.75,1.35,_ic);introCabeza(2,_im).lerp(introAlto(e,2.6),0.22);return[40-3*k,-0.04,0.006];}},
  {i:2,de:0.05,abre:5,cam(u){const q=suave(u/0.8);introLug("ahogado",-2.5,0.15,0.16,_ic);introTronco(2,_im).lerp(introLug("ahogado",-1,0,0.18,_mw),0.55*q);return[50-5*q,0.06,0.01+introTiembla(u,0.05,0.05)+introTiembla(u,0.42,0.05)];}},
  {i:2,de:0.75,abre:5,cam(u){const q=suave((u-0.75)/2);introLug("ahogado",-2.7,-0.55,0.3,_ic);introTronco(2,_im).y+=0.1;return[46-13*q,0.03,0.007];}},
  // Giuliano: baja el arma y mira a Elisa · El Sudario lo recoge · quedan su arma y su luz
  {i:3,de:-1.1,abre:8,cam(u,k,e){introLug("sudario",-1.75+0.2*k,0.42,1.45,_ic);introCabeza(3,_im).lerp(introAlto(e,4),0.08);return[34-3*k,0.03,0.004];}},
  {i:3,de:-0.02,abre:4,cam(u,k,e){introLug("sudario",-2.6,0.7,0.7,_ic);introTronco(3,_im).lerp(introAlto(e,4.4),0.3);return[50-4*k,-0.06,0.01+introTiembla(u,0,0.06)];}},
  {i:3,de:1,abre:7,cam(u,k,e){const q=suave((u-0.9)/1.8),o=INT.g.fierros?.[3];introLug("sudario",-1.9+0.45*q,0.55,0.32-0.1*q,_ic);if(o)_im.copy(o.position);else introLug("sudario",0,0,0.1,_im);_im.y+=0.06;_im.lerp(introAlto(e,3),0.13);return[40-7*q,0.02,0.003];}}
];
/* ---- lo que se oye ---- */
const INT_MUERTE_SUENA={
  ariete:[[0,()=>{sfx("plaf",{v:0.8});sfx("ruge",{v:0.9});st.shake=Math.max(st.shake||0,0.45);}],[0.98,()=>sfx("ruge",{v:1})],[1.16,()=>{_noiseBurst(0.8,700,"bandpass",0.6,0.16,200);}],[INT_SUELTA+INT_VUELO,p=>{sfx("plaf",{v:1});tone(70,28,0.5,"sine",0.5);st.shake=Math.max(st.shake||0,0.6);puff(p.x,p.y+0.2,p.z,22,0xa8946c,4,2.4,3,1.2);introSangra(p,3);}],[2.5,()=>sfx("chispa",{v:0.25})]],
  tendido:[[-0.12,()=>sfx("chispa",{v:0.7})],[0,()=>{sfx("plaf",{v:0.6});st.shake=Math.max(st.shake||0,0.35);}],...[0.75,0.92,1.08,1.26,1.42].map(s=>[s,()=>{sfx("chispa",{v:1});tone(120,96,0.16,"sawtooth",0.1);flashK=Math.max(flashK,0.16);}]),[INT_QUEMA+INT_CAIDO,p=>{sfx("plaf",{v:1});tone(66,28,0.45,"sine",0.45);st.shake=Math.max(st.shake||0,0.4);puff(p.x,p.y+0.2,p.z,16,0xa8946c,3,1.8,3,1.1);}]],
  ahogado:[[0,()=>{sfx("chapoteo",{v:1});sfx("plaf",{v:0.7});st.shake=Math.max(st.shake||0,0.4);}],[0.42,p=>{sfx("plaf",{v:0.9});puff(p.x,p.y+0.2,p.z,10,0xa8946c,2.4,1.6,3,0.9);}],[INT_JALA,()=>{sfx("ruge",{v:0.8});_noiseBurst(1.5,520,"bandpass",0.5,0.16,180);}],[1.5,()=>sfx("chapoteo",{v:0.7})]],
  sudario:[[-0.75,()=>sfx("interact",{v:0.6})],[-0.6,()=>sfx("interact",{v:0.6})],[0,()=>{sfx("plaf",{v:0.7});_noiseBurst(0.7,900,"bandpass",0.6,0.2,160);st.shake=Math.max(st.shake||0,0.4);}],[1.0,()=>_noiseBurst(1.1,260,"lowpass",0.6,0.22,70)],[1.52,()=>sfx("chispa",{v:0.2})]]
};
function introSangra(p,n){for(let i=0;i<n;i++)SANGRE.salpica(p.x,p.y+0.5+i*0.2,p.z,Math.random()-0.5,0.4,Math.random()-0.5,1.2);}
/* ---- las manos que los agarran ---- la mano del jefe rodea el tronco del runner tal como quedó en este cuadro; si el brazo no llega, el cuerpo se acerca a la mano. Va después de mover a todos */
const INT_MANO={ariete:[-0.05,INT_SUELTA,{r:0.21,alto:0.55}],ahogado:[-0.12,2.7,{r:0.19,alto:0.62,s:1}],sudario:[-0.1,1.05,{r:0.2,alto:0.45,s:1}]};
function introAgarres(t,dt){
  for(let i=0;i<4;i++){
    const k=INT_JEFE_DE[i],M=INT_MANO[k],c=INT.g["cua"+i],e=M&&enemies.find(INT_ES[k]);if(!M||!c||!c.K.player.visible||!e?.zm?.manoJ)continue;
    const u=t-introCaeEn(k).t;if(u<M[0]||u>=M[1])continue;
    const w=suave((u-M[0])/(0.1-M[0]*0.5)),f=MANOJ.agarra(e,c.K,{...M[2],w});if(!f)continue;
    if(w===1&&f.lengthSq()>1e-4){c.K.player.position.add(f.clampLength(0,1.2));c.K.player.updateMatrixWorld(true);}
    MANOJ.dedos(e,M[2].s||-1,dt);
  }
}
// un cuadro del número i desde que lo agarran
function introMuerte(i,c,k,Q,e,u,t,dt,y0){
  if(introQuieto())for(const [s,f] of INT_MUERTE_SUENA[k])if(s>=0&&u>=s&&(c.oyo??-1)<s)f(c.s);c.oyo=u;
  if(c.cara===undefined)c.cara=c.s.face;INT_MUERTE[k](c,i,u,t,dt,Q,e,y0);
}
