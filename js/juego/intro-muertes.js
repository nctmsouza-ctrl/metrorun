/* Metrorunners · js/juego/intro-muertes.js — cómo muere cada uno de los cuatro runners en «El filtro». Cada uno, de una forma propia y con el jefe que le toca (CONFIG.intro.caen):
     Manuel    el Ariete lo agarra y se lo lleva a la cara; él le vacía el arma ahí mismo, y el Ariete lo lanza por encima de la cámara
     Marín     corre a ayudar a Manuel; el Tendido lo laza con un cable, lo sube y lo suelta cuando ya no hay nada que soltar
     Ariel     mira caer a Marín; El Ahogado sale por detrás, lo bota y se lo lleva a la rastra, arañando la arena
     Giuliano  baja el arma y mira a Elisa; El Sudario estira el brazo y se lo traga. En el suelo quedan su arma y su luz, y la luz se apaga
   Los jefes usan sus propios agarres (introJefe, INT_MATA). Aquí va el cuerpo del runner, la cámara de cada una y lo que se oye. u: s desde que lo agarra.
   Solo navegador. Script clásico: va después de intro-cuadrilla.js y antes de intro-cine.js. */
"use strict";
const INT_LUZ_FIN={ariete:2.55,tendido:1.55,ahogado:2,sudario:1.5}; // s desde el agarre en que se le apaga la luz del pecho
const INT_SUELTA=ARI.agarre.sostiene*0.97,INT_VUELO=0.85,INT_IZA=TEN.latigazo.iza,INT_QUEMA=1.55,INT_CAIDO=1.05,INT_JALA=0.75; // Manuel sale lanzado y cuánto vuela · Marín llega arriba, lo sueltan y cuánto cae · a Ariel empiezan a llevárselo
const _mu=new THREE.Vector3(),_mv=new THREE.Vector3(),_mq=new THREE.Vector3();
const introQuieto=()=>INT.fase===INT_F.cine;
// el cuerpo colgando, volando o arrastrado: su postura de siempre, más el gesto, más cuánto se vuelca (hacia adelante, de lado)
function introVuelca(c,x,y,z,cara,dt,P,ax=0,az=0,vx=0,vz=0,arma=false){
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
    const F=cineS(INT.O,-1.7,3.3,0,_mv),fin=INT_SUELTA+INT_VUELO;
    if(u>=fin||!e){introArmaCae(c,i,u-INT_SUELTA,y0);introSueltaCuerpo(c,F.x,F.z,y0,dt,[5.5,-2,1]);if(u<fin+0.45&&Math.random()<0.7)puff(F.x,y0+0.1,F.z,3,0xa8946c,1.8,1.4,2,0.8);return;}
    const ry=e.g.rotation.y,puno=v=>{const [f,y,l]=ariPuno(v);return _mu.set(e.x-Math.sin(ry)*f+Math.cos(ry)*l,Math.max(y+y0,y0),e.z-Math.cos(ry)*f-Math.sin(ry)*l);};
    if(u<INT_SUELTA){
      const p=puno(u/ARI.agarre.sostiene),k=suave(u/0.12),frente=suave((u-0.3)/0.15)*(1-suave((u-0.8)/0.1)); // frente: le apunta a la cara
      p.set(lerp(Q.x,p.x,k),lerp(y0,p.y,k),lerp(Q.z,p.z,k));c.m0=p.clone();
      introVuelca(c,p.x,p.y,p.z,ry+Math.PI,dt,{...introPatalea(t,1-0.4*frente),chRX:0.1*Math.sin(t*17),spRY:0.12*Math.sin(t*11)},0.12*Math.sin(t*9),0.1*Math.sin(t*12),0,0,true);
      for(const s of [0.38,0.45,0.52,0.59,0.66,0.73])if(u>=s&&u-dt<s)introTiroDe(c,e.x,y0+4.4,e.z);
      if((INT.fogon=(INT.fogon||0)-dt)>0)INT.arco={x:lerp(p.x,e.x,0.55),y:y0+4.4,z:lerp(p.z,e.z,0.55),k:1,col:0xffb468,s:0.3}; // cada tiro le alumbra la cara
      return;
    }
    introArmaCae(c,i,u-INT_SUELTA,y0);const w=clamp((u-INT_SUELTA)/INT_VUELO,0,1),A=c.m0||(c.m0=puno(0.97).clone()),y=lerp(A.y,y0+0.25,w)+4.4*w*(1-w);
    introVuelca(c,lerp(A.x,F.x,w),y,lerp(A.z,F.z,w),ry+Math.PI,dt,{...INT_FLAIL(t*0.8,1),spRX:0.35,chRX:0.25,hdRX:0.3},1.35*suave(w*1.2),0.5*w,(F.x-A.x)/INT_VUELO,(F.z-A.z)/INT_VUELO); // de espaldas, girando
  },
  tendido(c,i,u,t,dt,Q,e,y0){
    introArmaCae(c,i,u,y0);    const cx=Q.x+(e?(e.x-Q.x)*0.12:0),cz=Q.z+(e?(e.z-Q.z)*0.12:0);
    if(!e||u>=INT_QUEMA+INT_CAIDO){introSueltaCuerpo(c,cx,cz,y0,dt,[0,-2,0]);return;}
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
    if(u<0.5&&Math.random()<0.6)puff(X,y+0.5,Z,3,0x5f9a92,3,3,9,0.6);
  },
  sudario(c,i,u,t,dt,Q,e,y0){
    introArmaCae(c,i,u,y0);if(!e||u>=1.05){c.K.player.visible=false;return;}
    const dx=Q.x-e.x,dz=Q.z-e.z,d=Math.hypot(dx,dz)||1,k=Math.pow(clamp((u-0.12)/0.85,0,1),1.8),X=lerp(Q.x,e.x+dx/d*0.7,k),Z=lerp(Q.z,e.z+dz/d*0.7,k),y=y0+1.0*Math.sin(Math.PI*Math.min(1,k*1.2))+0.12;
    introVuelca(c,X,y,Z,c.cara,dt,{shLX:1.55,shRX:1.5,elL:0.15,elR:0.25,shLZ:-0.3,shRZ:0.35,thLX:1.05,thRX:0.85,knL:0.35,knR:0.5,spRX:-0.5,chRX:-0.3,hdRX:-0.35},0.25*k,0); // se dobla por la cintura: lo tiran de la espalda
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
function introMuertesFuera(){const G=INT.g;if(G&&G.fierros){for(const o of G.fierros)if(o)scene.remove(o,...(o.luz?[o.luz]:[]));G.fierros=null;}INT.arco=null;}
/* ---- la cámara de cada una ---- u: s desde el agarre · deja _ic y _im y devuelve [campo, giro, temblor] */
const INT_MUERTE_CAM=[
  (i,u,e)=>{ // a ras, a la espalda de Manuel: sube con él, lo ve pasar por encima y se queda con el cuerpo
    if(e&&u>0.26&&u<INT_SUELTA-0.22){ // por sobre el hombro de Manuel: la cara del Ariete y los fogonazos entre los dos
      const ry=e.g.rotation.y,fx=-Math.sin(ry),fz=-Math.cos(ry),q=(u-0.26)/(INT_SUELTA-0.48);introCuaDonde(i,_iv);_ic.set(e.x+fx*(4.9-0.5*q)-fz*1.3,INT.O.y+4.95-0.1*q,e.z+fz*(4.9-0.5*q)+fx*1.3);_im.set(e.x+fx*1.2+fz*0.2,INT.O.y+4.3,e.z+fz*1.2-fx*0.2);
      return[50-6*q,0.07,0.014+(Math.abs(u-0.6)<0.2?0.025:0)];
    }
    const k=suave((u+1.6)/2.4),v=suave((u-INT_SUELTA)/0.5),h=suave((u-INT_SUELTA-INT_VUELO+0.1)/0.5);cineS(INT.O,lerp(-3.7,-3.2,k)-0.4*h,lerp(4.9,4.75,k)+0.2*h,lerp(0.42,0.5,h),_ic);
    cineS(INT.O,-8,3.5,2.6,_im);introCuaDonde(i,_iv);_im.lerp(_iv,u<0?0.3:lerp(0.62*suave(u/0.3),1,v));return[lerp(60,46,h),0.05*(1-h)-0.04*h,(u>0&&u<0.4?0.05:0.012)+0.07*Math.max(0,1-Math.abs(u-INT_SUELTA-INT_VUELO)/0.25)];
  },
  (i,u,e)=>{ // de frente a Marín, que viene corriendo; ya en el aire, de lado: él, el cable y el Tendido
    if(e&&u>0.38&&u<INT_QUEMA+INT_CAIDO-0.25){
      const Q=introCaeEn("tendido"),dx=e.x-Q.x,dz=e.z-Q.z,d=Math.hypot(dx,dz)||1,a=dx/d,b=dz/d,q=(u-0.38)/2;introCuaDonde(i,_iv);_ic.set(Q.x+a*(1.2+0.8*q)-b*(6.6-q),INT.O.y+0.9+0.5*q,Q.z+b*(1.2+0.8*q)+a*(6.6-q));_im.set(_iv.x+a*1.7,_iv.y+0.25,_iv.z+b*1.7);return[50-4*q,-0.06,0.02];
    }
    const k=suave((u+1.2)/1.6),v=suave((u-INT_QUEMA)/0.9);cineS(INT.O,-1.9-0.5*v,-4.3-0.3*k,0.5-0.15*v,_ic);introCuaDonde(i,_iv);cineS(INT.O,-6.5,-8.2,2.6,_im);_im.lerp(_iv,lerp(0.72,0.93,suave(u/0.4)));return[lerp(46,52,suave(u/0.6))-8*v,-0.05,u>0&&u<INT_QUEMA?0.022:0.01];
  },
  (i,u)=>{ // pegada a la arena, frente a Ariel: queda cara a cara con él y se lo llevan
    const k=suave((u+1)/1.4),g=suave((u+0.1)/0.5);cineS(INT.O,-4.35-0.25*k-0.5*g,-1.75+1.45*g,lerp(0.75,1.0,g),_ic);introCuaDonde(i,_iv);cineS(INT.O,-9,-4,1.9,_im);_im.lerp(_iv,lerp(0.6,0.93,suave(u/0.4)));return[lerp(46,38,suave((u-0.3)/1.6)),0.04,u>0&&u<0.5?0.05:0.01];
  },
  (i,u)=>{ // Giuliano mirando a cámara; se lo llevan y la cámara baja sola a lo que quedó
    const v=suave((u-0.35)/0.7);cineS(INT.O,-2.35-0.35*v,5.35+0.15*v,lerp(1.05,0.42,v),_ic);introCuaDonde(i,_iv);cineS(INT.O,-4.35,6.15,0.62,_im);if(u<0.5)_im.lerp(_iv.setY(INT.O.y+1.38),1-suave((u-0.05)/0.45));cineS(INT.O,-3.85,5.95,0.1,_iv);_im.lerp(_iv,v);return[lerp(40,34,suave((u+0.9)/2.6)),-0.02,u>0&&u<0.3?0.05:0.004];
  }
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
const INT_MANO={ariete:[-0.1,INT_SUELTA,{r:0.21,alto:0.55}],ahogado:[-0.12,2.7,{r:0.19,alto:0.62,s:1}],sudario:[-0.1,1.05,{r:0.2,alto:0.45,s:1}]};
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
