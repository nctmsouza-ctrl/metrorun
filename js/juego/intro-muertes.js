/* Metrorunners · js/juego/intro-muertes.js — cómo muere cada uno de los cuatro runners en «El filtro». Cada uno, de una forma propia y con el jefe que le toca (CONFIG.intro.caen):
     Manuel    el Ariete lo agarra y se lo lleva a la cara; él le vacía el arma ahí mismo; el Ariete lo azota dos veces contra el suelo, cierra el puño y lo lanza por encima de la cámara
     Marín     corre a ayudar a Manuel; el Tendido lo bota con un cable, lo arrastra, lo cuelga y le mete corriente hasta que cae echando humo
     Ariel     mira caer a Marín; El Ahogado sale por detrás, lo aplasta, se lo lleva arañando la arena, lo levanta y lo revienta contra el suelo; queda el rastro
     Giuliano  baja el arma y mira a Elisa; El Sudario lo alza frente a su cara, lo quiebra y se lo traga. En el suelo quedan su arma y su luz, y la luz se apaga
   Los jefes usan sus propios agarres (introJefe, INT_MATA). Aquí va el cuerpo del runner, la cámara de cada una y lo que se oye. u: s desde que lo agarra.
   Solo navegador. Script clásico: va después de intro-cuadrilla.js y antes de intro-cine.js. */
"use strict";
const INT_LUZ_FIN={ariete:4.5,tendido:2.7,ahogado:2.9,sudario:2.6}; // s desde el agarre en que se le apaga la luz del pecho
const INT_SUELTA=3.22,INT_AFLOJA=0.84,INT_VUELO=0.85,INT_AZOTES=[1.25,1.95],INT_APRIETA=2.7, // Manuel: cuándo lo lanza, suelta el arma, cuánto vuela, los golpes contra el suelo y cuando el puño se cierra
  INT_CUELGA=0.95,INT_IZA=1.45,INT_QUEMA=2.9,INT_CAIDO=0.8, // Marín: lo empiezan a subir, llega arriba, lo sueltan, cuánto cae
  INT_JALA=0.75,INT_ALZA=1.7,INT_REVIENTA=2.2, // Ariel: se lo llevan, lo levantan y lo revientan
  INT_QUIEBRA=1,INT_TRAGA=1.55,INT_NADA=2.1; // Giuliano: lo aprieta, se lo echa adentro y ya no está
// por dónde pasa Manuel en la mano del Ariete desde que se le acaban los tiros: [u, m adelante del jefe, alto de los pies, m a su derecha, cuánto queda de espaldas]. La pose del jefe es "azota"
const INT_AZOTE=[[0.8,2,2.85,-0.4,0],[1.07,-0.6,3.75,-1.1,-0.25],[1.25,2.1,0.12,0.15,1.45],[1.42,2.1,0.12,0.15,1.45],[1.74,1.9,2.4,-0.3,0.35],[1.81,-0.4,3.7,-1,-0.3],[1.95,2.2,0.12,0,1.45],[2.16,2.2,0.12,0,1.45],[2.6,1.9,2.85,-0.35,0.1],[3,1.9,2.9,-0.35,0.05],[3.1,-1.2,3.65,-1.3,0],[3.22,2.4,2.9,0.1,-0.2]];
function introAzote(u){let i=1;while(i<INT_AZOTE.length-1&&u>INT_AZOTE[i][0])i++;const p=INT_AZOTE[i-1],q=INT_AZOTE[i],r=clamp((u-p[0])/(q[0]-p[0]),0,1),k=q[4]>1&&p[4]<1?r**1.8:suave(r);return[1,2,3,4].map(n=>lerp(p[n],q[n],k));}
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
    if(u>=fin||!e){introArmaCae(c,i,u-INT_AFLOJA,y0);introSueltaCuerpo(c,F.x,F.z,y0,dt,[7.5,-3,1.6]);if(u-dt<fin&&introQuieto())introTierra(F.x,y0,F.z,46,5.5);if(u<fin+0.3&&Math.random()<0.5*INT.lento)puff(F.x,y0+0.1,F.z,2,0xa8946c,1.8,1,2,0.6);return;}
    const ry=e.g.rotation.y,en=(f,y,l)=>_mu.set(e.x-Math.sin(ry)*f+Math.cos(ry)*l,Math.max(y+y0,y0),e.z-Math.cos(ry)*f-Math.sin(ry)*l);
    if(u<INT_SUELTA){ // le vacía el cargador en la cara; el Ariete lo azota dos veces, lo mira y cierra el puño
      const suelto=u>INT_AFLOJA,k=suave(u/0.08),frente=suave((u-0.36)/0.1)*(1-suave((u-0.76)/0.08));let ax=0;
      if(u<0.8){const [f,y,l]=ariPuno(u/ARI.agarre.sostiene);en(f,y,l);}else{const [f,y,l,a]=introAzote(u);en(f,y,l);ax=a;}
      const p=_mu;p.set(lerp(Q.x,p.x,k),lerp(y0,p.y,k),lerp(Q.z,p.z,k));c.m0=p.clone();if(suelto)introArmaCae(c,i,u-INT_AFLOJA,y0);
      const vivo=u<INT_AZOTES[0]?1:u<INT_AZOTES[1]?0.45:0.1,g=vivo*(1-0.55*frente),busca=suave((u-2.35)/0.25)*(1-suave((u-INT_APRIETA)/0.08)),duro=suave((u-INT_APRIETA+0.03)/0.07)*(1-suave((u-3)/0.08)),z=duro*Math.sin(t*70); // busca: le alcanza a poner la mano en la cara · duro: el puño se cierra y el cuerpo se arquea entero
      introVuelca(c,p.x,p.y,p.z,ry+Math.PI,dt,{thLX:0.35+0.65*g*Math.sin(t*21)-0.35*duro,thRX:0.25-0.7*g*Math.sin(t*18.2+0.6)-0.3*duro,knL:0.55+0.45*g*Math.sin(t*21+1)-0.4*duro,knR:0.5-0.45*g*Math.sin(t*18.2)-0.35*duro,thLZ:-0.12,thRZ:0.12,
        chRX:0.09*g*Math.sin(t*24)+0.45*duro+0.05*z,spRY:0.13*g*Math.sin(t*16),hdRX:-0.15*frente+0.7*duro-0.4*(1-vivo)*(1-busca)*(1-duro),hdRZ:0.12*z,...(suelto?{shLX:0.35+0.9*vivo*Math.sin(t*13)**2+1.15*busca-0.2*duro,shRX:0.3+0.7*vivo*Math.sin(t*11+1)**2,shLZ:-0.25-0.9*duro,shRZ:0.25+0.9*duro,elL:0.5-0.3*busca+0.1*z,elR:0.4-0.1*z}:{})},ax+0.05*g*Math.sin(t*18),0.06*g*Math.sin(t*14)+0.04*z,0,0,!suelto);
      for(const s of [0.46,0.5,0.54,0.585,0.63,0.675,0.72,0.765])if(u>=s&&u-dt<s)introTiroDe(c,e.x,y0+4.4,e.z);
      if((INT.fogon=(INT.fogon||0)-dt)>0)INT.arco={x:lerp(p.x,e.x,0.55),y:y0+4.4,z:lerp(p.z,e.z,0.55),k:1,col:0xffb468,s:0.3}; // cada tiro le alumbra la cara
      if(introQuieto())INT_AZOTES.forEach((s,n)=>{if(u>=s&&u-dt<s){const [f,,l]=introAzote(s),P=en(f+0.95,0,l);introTierra(P.x,y0,P.z,n?54:40,n?6.4:5.4);puff(P.x,y0+0.15,P.z,14,0xa8946c,4.6,1.7,3,0.7);introGrieta(P.x,P.z,n?2.6:1.9);introHiere(i,n?1.9:1.3,0,1,0);}});
      if(u>1.3&&Math.random()<0.45*INT.lento)introGotea(i,0.16); // desde el primer golpe, sangra
      return;
    }
    introArmaCae(c,i,u-INT_AFLOJA,y0);const w=clamp((u-INT_SUELTA)/INT_VUELO,0,1),A=c.m0||(c.m0=en(2.4,2.9,0).clone()),b=suave(w*4),T=t*1.2;
    introVuelca(c,lerp(A.x,F.x,w),lerp(A.y,y0+0.35,w)+4.2*w*(1-w),lerp(A.z,F.z,w),ry+Math.PI,dt,{shLX:lerp(0.4,2.5,b)+0.2*Math.sin(T*11),shRX:lerp(0.4,1.7,b)-0.25*Math.sin(T*9+1),shLZ:-0.55*b,shRZ:0.75*b,elL:0.3,elR:0.45,
      thLX:0.75*b+0.2*Math.sin(T*8),thRX:-0.35*b-0.2*Math.sin(T*9),thLZ:-0.25*b,thRZ:0.2*b,knL:1-0.3*w,knR:0.55+0.3*w,spRX:0.4*b,chRX:0.3*b,hdRX:0.45*b,spRY:0.3*b*Math.sin(T*5)},-0.3*b+1.9*w*w+0.35*w,0.9*w*w); // ya sin fuerza, dando la vuelta
    if(Math.random()<0.8*INT.lento)introHiere(i,0.35,0,0.3,0); // deja una estela
  },
  tendido(c,i,u,t,dt,Q,e,y0){
    introArmaCae(c,i,u,y0);if(!e){introSueltaCuerpo(c,Q.x,Q.z,y0,dt,[0,-2,0]);return;}
    const dx=e.x-Q.x,dz=e.z-Q.z,d=Math.hypot(dx,dz)||1,px=Q.x+dx/d*3.1,pz=Q.z+dz/d*3.1,fin=INT_QUEMA+INT_CAIDO; // hasta dónde lo arrastra el cable
    if(u>=fin){
      introSueltaCuerpo(c,px,pz,y0,dt,[0,-3,0]);if(!introQuieto())return;if(u-dt<fin){introTierra(px,y0,pz,34,4.4);puff(px,y0+0.1,pz,14,0xa8946c,2.4,1.8,2,1);introGrieta(px,pz,1.5);}
      if(u<fin+1.6&&Math.random()<0.5)puff(px+(Math.random()-0.5)*0.7,y0+0.25,pz+(Math.random()-0.5)*0.7,1,0x55504a,0.35,0.9,-0.8,1.6);for(const s of [0.25,0.6,1.05])if(u>=fin+s&&u<fin+s+0.09)INT.arco={x:px,y:y0+0.5,z:pz,k:0.5}; // le queda corriente adentro
      return;
    }
    const b=tenBoca(e),alto=Math.min(b.y,y0+3.7);
    if(u<INT_CUELGA){ // el cable lo bota de cara y se lo lleva por el suelo; él se agarra de lo que puede
      const cae=Math.pow(clamp(u/0.3,0,1),1.6),k=suave((u-0.12)/(INT_CUELGA-0.12)),X=lerp(Q.x,px,k),Z=lerp(Q.z,pz,k),a=Math.sin(t*16),b2=Math.sin(t*16+2.3);
      introVuelca(c,X,y0+0.14+0.09*Math.abs(a),Z,Math.atan2(dx,dz),dt,{shLX:2.4+0.6*a,shRX:2.4+0.6*b2,elL:0.5-0.45*a,elR:0.5-0.45*b2,shLZ:-0.2,shRZ:0.2,hdRX:0.65,chRX:0.2+0.1*a,spRY:0.25*a,hipsRY:-0.15*a,thLX:0.15+0.4*Math.max(0,b2),thRX:0.15+0.4*Math.max(0,a),knL:0.3+0.5*Math.max(0,b2),knR:0.3+0.5*Math.max(0,a)},-1.44*cae,0.18*b2*cae);c.m0=new THREE.Vector3(X,y0+0.2,Z);
      if(introQuieto()){if(u>=0.3&&u-dt<0.3){introTierra(X,y0,Z,26,3.8);introHiere(i,0.8,0,0.6,0);}else if(u>0.3&&Math.random()<0.8*INT.lento){introTierra(X,y0,Z,3,2.8,dx/d,dz/d,0.7);puff(X,y0+0.1,Z,2,0xa8946c,1.3,1.1,2,0.8);introGotea(i,0.2);}}
    }else if(u<INT_QUEMA){
      const k=suave((u-INT_CUELGA)/(INT_IZA-INT_CUELGA)),q=suave((u-INT_IZA)/0.08),pul=0.45+0.55*Math.max(0,Math.sin((u-INT_IZA)*13)),z=q*pul*Math.sin(t*67),X=lerp(px,lerp(px,b.x,0.2),k),Z=lerp(pz,lerp(pz,b.z,0.2),k); // pul: la corriente viene por descargas
      _mu.set(X+0.07*z,lerp(y0+0.2,alto,k)+0.05*z,Z+0.07*Math.sin(t*59)*q);c.m0=_mu.clone();
      introVuelca(c,_mu.x,_mu.y,_mu.z,Math.atan2(dx,dz),dt,{...introPatalea(t,1-q),shLX:lerp(1.9,0.1+0.35*z,q),shRX:lerp(1.7,-0.25-0.35*z,q),shLZ:-0.4-0.75*q,shRZ:0.4+0.35*q,elL:lerp(1.3,1.1+0.35*z,q),elR:lerp(1.2,0.55-0.35*z,q),spRX:0.3*q+0.16*z,chRX:0.45*q+0.14*z,hdRX:0.75*q+0.2*z,hdRZ:0.2*z,...(q>0.5?{thLX:-0.1+0.25*z,thRX:0.05-0.25*z,knL:0.3+0.2*z,knR:0.45-0.2*z}:{})},lerp(-1.44,0.1,k),0.1*z); // arqueado hacia atrás, entero tieso
      if(q>0.1&&introQuieto()){const T=introTronco(i,_mt);INT.arco={x:T.x,y:T.y,z:T.z,k:0.3+0.7*pul*Math.abs(Math.sin(t*83))};if(Math.random()<0.95*INT.lento)puff(T.x+(Math.random()-0.5)*0.9,T.y+(Math.random()-0.5)*1.3,T.z+(Math.random()-0.5)*0.9,3,0x9ad8ff,3.4,1.2,3,0.2);if(u>1.9&&Math.random()<0.6*INT.lento)puff(T.x,T.y+0.2,T.z,2,0x3c3833,0.5,1.4,-1.1,1.5);if(u>2.1&&Math.random()<0.4*INT.lento)puff(T.x+(Math.random()-0.5)*0.4,T.y,T.z+(Math.random()-0.5)*0.4,1,0xff7a28,0.8,1.6,-1,0.35);} // echa humo y brasas
    }else{
      const w=(u-INT_QUEMA)/INT_CAIDO,A=c.m0||(c.m0=new THREE.Vector3(px,alto,pz)); // cae como un saco: sin fuerza en nada
      introVuelca(c,lerp(A.x,px,w),lerp(A.y,y0+0.2,w*w),lerp(A.z,pz,w),Math.atan2(dx,dz),dt,{shLX:0.4+1.9*w,shRX:0.5+1.5*w,shLZ:-0.8+0.5*w,shRZ:0.7-0.3*w,elL:0.35,elR:0.5,thLX:0.45,thRX:0.15,knL:0.8,knR:0.45,hdRX:-0.4*w,spRX:-0.15},0.1-1.5*w*w,0.4*w,0,0);
      if(Math.random()<0.8*INT.lento)puff(c.s.x,c.s.y+0.9,c.s.z,2,0x4a4540,0.4,0.8,-0.6,1.5);return;
    }
    const T=introTronco(i,_mt);e.ten.preso={pos:{x:T.x,y:T.y-1.1,z:T.z}}; // el cable le da la vuelta al cuerpo, esté como esté
  },
  ahogado(c,i,u,t,dt,Q,e,y0){
    introArmaCae(c,i,u,y0);if(!e||u>=4.1){c.K.player.visible=false;return;}
    const dx=Q.x-e.x,dz=Q.z-e.z,d=Math.hypot(dx,dz)||1,x=e.x+dx/d*2.3,z=e.z+dz/d*2.3,k=suave(u/0.3),cae=Math.pow(clamp(u/0.42,0,1),1.7),X=lerp(Q.x,x,k),Z=lerp(Q.z,z,k),va=suave((u-INT_JALA)/0.25)*(1-suave((u-INT_ALZA)/0.2))+suave((u-2.5)/0.3),y=groundYAt(X,Z,y0+0.5);
    const muerto=u>=INT_REVIENTA,sube=suave((u-INT_ALZA)/0.36)*(1-Math.pow(clamp((u-INT_REVIENTA+0.14)/0.14,0,1),2)),a=muerto?0:Math.sin(t*(u<INT_ALZA?13:19)),b=muerto?0:Math.sin(t*(u<INT_ALZA?13:19)+2.4); // una mano y la otra, buscando de qué agarrarse · sube: lo levanta sobre su cabeza y lo revienta
    introVuelca(c,X+dx/d*0.9*sube,y+0.16+0.1*Math.abs(a)*va+2.9*sube,Z+dz/d*0.9*sube,Math.atan2(-dx,-dz),dt,muerto?{shLX:2.75,shRX:2.5,elL:0.12,elR:0.2,shLZ:-0.35,shRZ:0.25,hdRX:-0.1,hdRZ:0.3,thLX:0.05,thRX:0.1,knL:0.1,knR:0.15}:
      {shLX:lerp(2.5+0.55*a,1.2+0.9*a,sube),shRX:lerp(2.5+0.55*b,1.2+0.9*b,sube),elL:0.45-0.4*a,elR:0.45-0.4*b,shLZ:-0.1-0.6*sube,shRZ:0.1+0.6*sube,hdRX:0.6,chRX:0.12+0.12*a,spRX:0.04,spRY:0.22*a,hipsRY:-0.14*a,thLX:0.1+0.6*sube*Math.max(0,b),thRX:0.12+0.35*Math.max(0,a),knL:0.1+0.7*sube*Math.max(0,b),knR:0.2+0.6*Math.max(0,a)},-1.44*cae,0.16*b*cae);
    const T=introTronco(2,_mt);e.aho.preso={pos:{x:X,y:y-0.55,z:Z}};if(!introQuieto())return;
    if(u>0.35&&va>0.1&&Math.random()<0.4*INT.lento){puff(T.x+dx/d*0.6+(Math.random()-0.5)*0.7,y+0.05,T.z+dz/d*0.6+(Math.random()-0.5)*0.7,1,0xa8946c,1.1,0.6,2,0.5);}
    if(u>=0.42&&u-dt<0.42){introTierra(T.x,y,T.z,28,4,dx/d*1.5,dz/d*1.5);introGrieta(T.x,T.z,1.4);introHiere(i,1,0,0.8,0);}
    if(u>=INT_REVIENTA&&u-dt<INT_REVIENTA){introTierra(T.x,y,T.z,60,6.6);puff(T.x,y+0.2,T.z,14,0xa8946c,5,1.7,3,0.7);introGrieta(T.x,T.z,2.8);for(const m of [2.1,1.7,1.4])introGotea(i,m);for(const q of [[1,0.7,0],[-1,0.7,0],[0,0.7,1],[0,0.7,-1]])introHiere(i,1.4,...q);}
    if(va>0.5&&Math.random()<0.6*INT.lento)introTierra(T.x,y,T.z,2,2.4,dx/d,dz/d,0.7); // va dejando el surco
    if(va>0.3&&(c.rastro=(c.rastro||0)-dt)<=0){c.rastro=muerto?0.045:0.12;introGotea(i,muerto?0.95:0.45);} // y la sangre
    if(u<0.5&&Math.random()<0.6)puff(X,y+0.5,Z,3,0x5f9a92,3,3,9,0.6);
  },
  sudario(c,i,u,t,dt,Q,e,y0){
    introArmaCae(c,i,u,y0);if(!e||u>=INT_NADA){c.K.player.visible=false;if(e&&u<3.3&&introQuieto()&&Math.random()<0.45*INT.lento){const B=introBocaSud(e,_mt);SANGRE.salpica(B.x,B.y-0.5,B.z,Math.random()-0.5,-0.6,Math.random()-0.5,0.7,INT_ROJO);}return;} // lo que cae de esa boca
    const dx=Q.x-e.x,dz=Q.z-e.z,d=Math.hypot(dx,dz)||1,B=introBocaSud(e,_mt),alto=Math.max(y0+2.6,B.y-1.5),k=suave(u/0.85),s=suave((u-INT_TRAGA)/(INT_NADA-INT_TRAGA)),lejos=lerp(2.7,0.35,s); // frente a su cara, y después adentro
    const X=lerp(Q.x,B.x+dx/d*lejos,k),Z=lerp(Q.z,B.z+dz/d*lejos,k),y=lerp(y0,alto,k)+0.7*Math.sin(Math.PI*k)+0.9*s,q=suave((u-INT_QUIEBRA)/0.07),z=q*(1-suave((u-1.3)/0.15))*Math.sin(t*61),g=1-0.85*q; // q: lo quiebra
    introVuelca(c,X,y,Z,c.cara,dt,{shLX:lerp(1.55+0.6*Math.sin(t*15),0.25,q),shRX:lerp(1.5-0.6*Math.sin(t*13),0.35,q),elL:0.2+0.4*g*Math.sin(t*16)**2,elR:0.25+0.4*g*Math.sin(t*14)**2,shLZ:-0.4-0.2*q,shRZ:0.45+0.2*q,thLX:0.45+0.8*g*Math.sin(t*17),thRX:0.4-0.8*g*Math.sin(t*15+0.6),knL:0.7+0.5*g*Math.sin(t*17+1),knR:0.6-0.5*g*Math.sin(t*15),spRX:lerp(-0.2,0.95,q)+0.1*z,chRX:lerp(-0.1,0.7,q)+0.1*z,spRY:0.5*q,hdRX:lerp(0.2,0.85,q),hdRZ:0.45*q},0.25*k+0.55*s,0.12*g*Math.sin(t*12)+0.25*q); // se dobla para donde no se dobla nadie
    if(introQuieto()){if(u>=0.14&&u-dt<0.14)introTierra(Q.x,y0,Q.z,22,3.6,-dx/d*2,-dz/d*2);if(u>=INT_QUIEBRA&&u-dt<INT_QUIEBRA)for(const o of [[dx/d,0.3,dz/d],[0,-1,0],[-dz/d,0.4,dx/d]])introHiere(i,1.7,...o);if(u>INT_QUIEBRA&&Math.random()<0.7*INT.lento)introHiere(i,0.4,0,-1,0);if(u>=INT_NADA-0.06&&u-dt<INT_NADA-0.06)for(const o of [[dx/d,0.2,dz/d],[dx/d,-0.6,dz/d]])introHiere(i,2,...o);}
    e.sud.preso={pos:{x:X,y:y+0.2,z:Z}};
  }
};
// de dónde sale la cara del Sudario
const introBocaSud=(e,v)=>{const h=e.zm?.K?.h?.head;return h?h.getWorldPosition(v):v.set(e.x,INT.O.y+6,e.z);};
/* ---- sangre y suelo roto ---- */
const _mh=new THREE.Vector3(),INT_ROJO=0x8c0d10; // algo más viva que la de siempre: de noche, la otra no se distingue de la tierra
function introHiere(i,k,dx,dy,dz){if(!introQuieto())return;const p=introTronco(i,_mh);SANGRE.salpica(p.x,p.y,p.z,dx+(Math.random()-0.5)*0.5,dy,dz+(Math.random()-0.5)*0.5,k*1.6,INT_ROJO);if(k>=1)introGotea(i,0.7+0.5*k);}
// en la escena, las manchas no brillan y se ven rojas aun a contraluz; al terminar vuelven a ser las de siempre
function introSangreMate(on){for(const d of SANGRE._?.D||[]){const m=d.M.material;if(m.userData.seca===undefined)m.userData.seca=m.roughness;m.roughness=on?0.9:m.userData.seca;m.emissive.setHex(on?0x260203:0);}}
function introGotea(i,tam){introSangreMate(true);const p=introTronco(i,_mh),y=groundYAt(p.x,p.z,INT.O.y+0.6);SANGRE.gotea(p.x+(Math.random()-0.5)*0.4,y+0.4,p.z+(Math.random()-0.5)*0.4,tam*(0.8+0.5*Math.random()),INT_ROJO);}
// un tiro suyo, desde la boca del arma tal como quedó en la mano
function introTiroDe(c,x,y,z){const {K,s}=c;HUV.disparo({x:s.x,y:s.y,agacha:false,z:s.z,g:{visible:true,rotation:{y:s.face}},zm:{K}},x+(Math.random()-0.5)*0.6,y+(Math.random()-0.5)*0.6,z+(Math.random()-0.5)*0.6,c.arma,true);K.patada=1;INT.fogon=0.035;}
// el arma se le va de las manos y queda tirada donde cayó. La de Giuliano, con la luz que se le soltó del pecho: es lo único que queda de él. u: s desde que la suelta
const INT_GRAVEDAD=9;
// copia para mirar: comparte malla y material. Sin userData, que Three copia pasando todo a texto, fotos incluidas (era más de un segundo pegado por cada muerte)
function introCopia(o){const L=[];o.traverse(q=>{L.push([q,q.userData]);q.userData={};});try{return o.clone(true);}finally{for(const [q,u] of L)q.userData=u;}}
function introArmaCae(c,i,u,y0){
  const G=INT.g,K=c.K,F=G.fierros||(G.fierros=[]);let o=F[i];
  if(!o){
    if(!K.armaG)return;o=F[i]=new THREE.Group();const m=introCopia(K.armaG);K.armaG.updateWorldMatrix(true,false);m.position.set(0,0,0);m.quaternion.identity();m.scale.copy(K.armaG.getWorldScale(_mq));o.add(m);
    K.armaG.getWorldPosition(o.position);K.armaG.getWorldQuaternion(o.quaternion);o.de=o.position.clone();o.qa=o.quaternion.clone();o.qb=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,c.s.face+0.9+i,Math.PI/2,"YXZ"));o.piso=groundYAt(o.de.x,o.de.z,y0+0.5);o.cae=Math.sqrt(2*Math.max(0.2,o.de.y-o.piso)/INT_GRAVEDAD);
    if(i===3){o.luz=new THREE.Group();o.luz.add(glow(0xffc27a,1.1,1.1,0.8),glow(0xfff2dc,0.2,0.2,1));scene.add(o.luz);}scene.add(o);
  }
  o.visible=introQuieto()||Math.hypot(st.x-o.de.x,st.z-o.de.z)<70;
  const w=clamp(u/o.cae,0,1),q=u-o.cae,r=q>0&&q<0.29?0.09*Math.sin(q/0.29*Math.PI):0,a=INT.O.f,b=INT.O.l;if(introQuieto()&&q>=0&&!o.son){o.son=1;sfx("clava",{v:0.6});puff(o.position.x,o.piso+0.1,o.position.z,4,0xa8946c,1,0.8,2,0.6);}
  o.position.set(o.de.x+0.25*w*a[0],lerp(o.de.y,o.piso+0.05,w*w)+r,o.de.z+0.25*w*a[1]);o.quaternion.slerpQuaternions(o.qa,o.qb,suave(w));if(!o.luz)return;
  const v=clamp((u-0.1)/0.5,0,1),k=introFaroDe(u,INT_LUZ_FIN.sudario);o.luz.visible=k>0&&introQuieto();o.luz.position.set(o.de.x+(0.55*a[0]-0.3*b[0])*v,lerp(o.de.y,o.piso+0.09,v*v)+(u>0.6&&u<0.85?0.12*Math.sin((u-0.6)/0.25*Math.PI):0),o.de.z+(0.55*a[1]-0.3*b[1])*v);o.luz.children[0].material.opacity=0.8*k;o.luz.children[1].material.opacity=k;
}
function introGrieta(x,z,r){const G=INT.g,L=G.grietas||(G.grietas=[]);if(SIN_DIBUJO)return;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),introGrietaMat());m.position.set(x,groundYAt(x,z,INT.O.y+0.6)+0.045,z);m.rotation.y=Math.random()*6.28;m.scale.setScalar(r*2);m.renderOrder=-1;scene.add(m);L.push(m);}
let _grM=null;function introGrietaMat(){ // la marca del golpe: tierra hundida y rajas que salen del centro
  if(_grM)return _grM;const n=256,c=mkCanvas(n,n),x=c.getContext("2d"),R=aRand(4417),g=x.createRadialGradient(n/2,n/2,4,n/2,n/2,n*0.36);g.addColorStop(0,"rgba(18,13,9,.85)");g.addColorStop(0.55,"rgba(24,18,12,.5)");g.addColorStop(1,"rgba(24,18,12,0)");x.fillStyle=g;x.fillRect(0,0,n,n);x.lineCap="round";
  for(let i=0;i<13;i++){let a=i/13*6.283+R()*0.35,X=n/2,Y=n/2,w=4.5;const l=5+R()*5|0;for(let k=0;k<l;k++){a+=(R()-0.5)*0.75;const d=8+R()*9,X2=X+Math.cos(a)*d,Y2=Y+Math.sin(a)*d;x.strokeStyle="rgba(10,7,5,.9)";x.lineWidth=w;x.beginPath();x.moveTo(X,Y);x.lineTo(X2,Y2);x.stroke();X=X2;Y=Y2;w*=0.78;}}
  return _grM=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
}
function introMuertesFuera(){introSangreMate(false);const G=INT.g;if(G&&G.grietas){for(const m of G.grietas){scene.remove(m);m.geometry.dispose();}G.grietas=null;}if(G&&G.fierros){for(const o of G.fierros)if(o)scene.remove(o,...(o.luz?[o.luz]:[]));G.fierros=null;}INT.arco=null;introTierraFuera();}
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
  // Manuel: a ras, a su espalda, y el Ariete encima · por sobre su hombro, la cara y los fogonazos · el primer azote, de lado · el segundo, a ras y casi encima del lente · la mano que le pone en la cara y el puño que se cierra · desde abajo, lo lanza · el cuerpo cae delante
  {i:0,de:-1.6,abre:4,cam(u){const k=suave((u+1.5)/1.7);cineS(INT.O,lerp(-3.1,-3.6,k),lerp(5.15,4.85,k),0.32,_ic);cineS(INT.O,-8,3.4,lerp(2.3,3.2,k),_im).lerp(introTronco(0,_mt),0.42);return[lerp(52,56,k),0.05,0.01+introTiembla(u,0,0.06)];}},
  {i:0,de:0.21,abre:5,cam(u,k,e){introDelante(e,5.35-0.55*k,1.55-0.15*k,4.75,_ic);introDelante(e,1.35,-0.05,4.15,_im);return[44-3*k,0.06,0.012+(u>0.44?0.022:0)];}},
  {i:0,de:0.84,abre:3,cam(u,k,e){introDelante(e,5.2,4.6,0.55,_ic);introDelante(e,1.4,0,2.2,_im).lerp(introTronco(0,_mt),0.62);return[52-4*k,0.05,0.012+introTiembla(u,INT_AZOTES[0],0.16,0.4)];}},
  {i:0,de:1.6,abre:5,cam(u,k,e){introDelante(e,5.7,-0.9,0.22,_ic);introDelante(e,1.6,-0.2,1.7,_im).lerp(introTronco(0,_mt),0.55);return[58-5*k,-0.09,0.014+introTiembla(u,INT_AZOTES[1],0.2,0.45)];}},
  {i:0,de:2.32,abre:8,cam(u,k,e){const q=suave(k);introDelante(e,4.05-0.35*q,2.25-0.15*q,3.45,_ic);introCabeza(0,_im).y-=0.12;return[43-9*q,-0.05,0.007+introTiembla(u,INT_APRIETA,0.05,0.35)];}},
  {i:0,de:3.03,abre:3,cam(u){const k=suave((u-3)/0.3),v=suave((u-INT_SUELTA-0.05)/0.4);cineS(INT.O,-2.2,4.3,0.3,_ic);cineS(INT.O,-7,3.6,2.9,_im).lerp(introTronco(0,_mt),lerp(0.35,1,v));return[lerp(62,68,k),0.08,0.012];}},
  {i:0,de:INT_SUELTA+0.6,abre:5,cam(u){const q=u-INT_SUELTA-INT_VUELO;cineS(INT.O,lerp(1.75,1.5,suave(q/1.5)),lerp(4.55,4.4,suave(q/1.5)),lerp(0.2,1.25,suave((q-0.35)/0.9)),_ic);introTronco(0,_im).y+=lerp(0.55,0.12,suave(q/0.6));return[lerp(50,40,suave(q/1.6)),-0.04,0.004+introTiembla(q,0,0.12,0.4)];}},
  // Marín: corre a ayudarlo con el Tendido detrás · el cable lo bota y se lo lleva por el suelo · colgado, la corriente · de cerca · cae y queda echando humo
  {i:1,de:-1,abre:4,cam(u,k,e){const q=suave((u+1.1)/1.2);introLug("tendido",-3.6-0.4*q,-1.5,0.42,_ic);introTronco(1,_im).lerp(introAlto(e,4.2),0.33);return[44-4*q,0.05,0.016];}},
  {i:1,de:0.02,abre:5,cam(u,k,e){const q=suave(u/0.95);introLug("tendido",-1.6+1.5*q,0.85,0.24,_ic);introCabeza(1,_im).lerp(introAlto(e,5),0.1);return[54-4*q,-0.08,0.016+introTiembla(u,0.02,0.06)+introTiembla(u,0.3,0.1)];}},
  {i:1,de:0.97,abre:3,cam(u,k,e){const q=suave((u-0.95)/0.9);introLug("tendido",0.6,2.9,0.9,_ic);introTronco(1,_im).lerp(introAlto(e,6),0.1);return[56-14*q,-0.06,0.012+(u>INT_IZA?0.02:0)];}},
  {i:1,de:2.05,abre:7,cam(u,k,e){const P=introCabeza(1,_im),q=(u-2.05)/0.85,Q=introCaeEn("tendido"),cx=Math.cos(Q.a),sx=Math.sin(Q.a);_ic.set(P.x-cx*(1.75-0.3*q)-sx*0.75,P.y-0.15,P.z-sx*(1.75-0.3*q)+cx*0.75);P.y-=0.18;return[40-4*q,0.07,0.024];}},
  {i:1,de:INT_QUEMA,abre:4,cam(u,k,e){const q=suave((u-INT_QUEMA)/1.9);introLug("tendido",-0.2+0.35*q,1.9,0.2,_ic);introTronco(1,_im).y+=0.15;_im.lerp(introAlto(e,3.5),0.1*q);return[56-13*q,-0.03,0.005+introTiembla(u,INT_QUEMA+INT_CAIDO,0.12,0.4)];}},
  // Ariel: mira a cámara y no lo ve venir · lo aplasta contra el suelo · se lo llevan, arañando · lo levanta y lo revienta · el rastro
  {i:2,de:-1,abre:7,cam(u,k,e){introLug("ahogado",-2+0.15*k,0.75,1.35,_ic);introCabeza(2,_im).lerp(introAlto(e,2.6),0.22);return[40-3*k,-0.04,0.006];}},
  {i:2,de:0.05,abre:5,cam(u){const q=suave(u/0.8);introLug("ahogado",-2.5,0.15,0.16,_ic);introTronco(2,_im).lerp(introLug("ahogado",-1,0,0.18,_mw),0.55*q);return[50-5*q,0.06,0.01+introTiembla(u,0.05,0.05)+introTiembla(u,0.42,0.12,0.35)];}},
  {i:2,de:0.75,abre:5,cam(u){const q=suave((u-0.75)/1);introLug("ahogado",-1.9+1.9*q,-0.55,0.3,_ic);introCabeza(2,_im);return[44-4*q,0.03,0.016];}},
  {i:2,de:1.72,abre:3,cam(u,k,e){const P=introTronco(2,_im),r=e.g.rotation.y;_ic.set(e.x-Math.sin(r)*5.3+Math.cos(r)*2.6,INT.O.y+0.45,e.z-Math.cos(r)*5.3-Math.sin(r)*2.6);P.lerp(introAlto(e,2),0.15);return[54-4*k,-0.08,0.012+introTiembla(u,INT_REVIENTA,0.22,0.5)];}},
  {i:2,de:2.62,abre:4,cam(u){const q=suave((u-2.6)/1.4);introLug("ahogado",-0.3+2.4*q,-0.75,1.9-0.4*q,_ic);introTronco(2,_im).y+=0.1;_im.lerp(introLug("ahogado",3,0,0.1,_mw),0.45);return[50-8*q,0.03,0.005];}},
  // Giuliano: baja el arma y mira a Elisa · El Sudario lo recoge · arriba, frente a su cara, lo quiebra · se lo echa adentro · quedan su arma y su luz
  {i:3,de:-1.1,abre:8,cam(u,k,e){introLug("sudario",-1.75+0.2*k,0.42,1.45,_ic);introCabeza(3,_im).lerp(introAlto(e,4),0.08);return[34-3*k,0.03,0.004];}},
  {i:3,de:-0.02,abre:4,cam(u,k,e){introLug("sudario",-2.6,0.7,0.7,_ic);introTronco(3,_im).lerp(introAlto(e,4.4),0.3);return[54-4*k,-0.06,0.01+introTiembla(u,0,0.09)];}},
  {i:3,de:0.52,abre:6,clave:[-1.6,1.4,8.5,18],cam(u,k,e){const B=introBocaSud(e,_mt),r=e.g.rotation.y;introTronco(3,_im).lerp(B,0.35);_ic.set(B.x-Math.sin(r)*4.4-Math.cos(r)*2.9,B.y-1.5,B.z-Math.cos(r)*4.4+Math.sin(r)*2.9);return[46-7*suave(k),0.07,0.008+introTiembla(u,INT_QUIEBRA,0.09,0.35)];}},
  {i:3,de:INT_TRAGA-0.02,abre:4,clave:[-1.6,1.4,8.5,18],cam(u,k,e){const B=introBocaSud(e,_mt),r=e.g.rotation.y;_im.copy(B).lerp(introTronco(3,_mw),u<INT_NADA?0.4:0);_im.y-=0.4;_ic.set(e.x-Math.sin(r)*5.6-Math.cos(r)*1.6,INT.O.y+0.9,e.z-Math.cos(r)*5.6+Math.sin(r)*1.6);return[52-4*k,-0.05,0.01+introTiembla(u,INT_NADA-0.06,0.08)];}},
  {i:3,de:INT_NADA+0.3,abre:7,cam(u,k,e){const q=suave((u-2.4)/1.1),o=INT.g.fierros?.[3];introLug("sudario",-1.9+0.45*q,0.55,0.32-0.1*q,_ic);if(o)_im.copy(o.position);else introLug("sudario",0,0,0.1,_im);_im.y+=0.06;_im.lerp(introAlto(e,3),0.13);return[40-7*q,0.02,0.003];}}
];
/* ---- lo que se oye ---- */
const introGolpazo=(s,v=1)=>{sfx("plaf",{v});tone(74,24,0.6,"sine",0.6*v);tone(150,40,0.12,"triangle",0.3*v);_noiseBurst(0.35,240,"lowpass",0.7,0.4*v,60);st.shake=Math.max(st.shake||0,s);}; // el cuerpo contra el suelo
const introCruje=(n=3)=>{for(let k=0;k<n;k++)setTimeout(()=>{_noiseBurst(0.045,2100+500*Math.random(),"bandpass",3,0.42,700);tone(320,110,0.05,"square",0.07);},k*(38+40*Math.random()));}; // huesos
const introMojado=(v=1)=>{_noiseBurst(0.28,620,"bandpass",0.9,0.34*v,170);sfx("cut",{v:0.8*v});};
const introQueja=(v=1,f=300,d=0.42)=>{if(typeof tone!=="function")return;tone(f,f*0.52,d,"sawtooth",0.05*v);_noiseBurst(d*0.9,900,"bandpass",2.2,0.13*v,420);}; // el aire que se le va
const INT_MUERTE_SUENA={
  ariete:[[0,()=>{sfx("plaf",{v:0.8});sfx("ruge",{v:0.9});introQueja(0.8,340);st.shake=Math.max(st.shake||0,0.45);}],[0.86,()=>sfx("ruge",{v:1})],[INT_AZOTES[0],()=>{introGolpazo(0.85);introCruje(2);introMojado(0.7);}],[1.42,()=>introQueja(1,280)],[INT_AZOTES[1],()=>{introGolpazo(1);introCruje(4);introMojado(1);}],[INT_APRIETA,()=>{introCruje(6);introMojado(1);introQueja(0.7,240,0.3);introHiere(0,1.7,0,0.8,0);introHiere(0,1.4,0,-0.6,0);st.shake=Math.max(st.shake||0,0.35);}],[3.05,()=>{sfx("ruge",{v:1});_noiseBurst(0.8,700,"bandpass",0.6,0.16,200);}],[INT_SUELTA+INT_VUELO,p=>{introGolpazo(0.8);introCruje(3);puff(p.x,p.y+0.2,p.z,12,0xa8946c,4,1.7,3,0.7);introSangra(p,4);for(const m of [2.2,1.8,1.5])introGotea(0,m);}],[4.6,()=>sfx("chispa",{v:0.25})]],
  tendido:[[0,()=>{sfx("chispa",{v:0.7});sfx("plaf",{v:0.6});introQueja(0.9,360,0.3);st.shake=Math.max(st.shake||0,0.4);}],[0.3,()=>{introGolpazo(0.55,0.8);_noiseBurst(0.7,800,"bandpass",0.6,0.2,300);}],[0.7,()=>introQueja(0.8,320,0.5)],...[1.45,1.62,1.9,2.08,2.4,2.62,2.8].map((s,n)=>[s,()=>{sfx("chispa",{v:1});tone(120,92,0.2,"sawtooth",0.13);if(!(n%2))introQueja(1-0.12*n,390-26*n,0.3);flashK=Math.max(flashK,0.2);st.shake=Math.max(st.shake||0,0.25);}]),[INT_QUEMA+INT_CAIDO,()=>{introGolpazo(0.75);introCruje(3);}],[4.05,()=>sfx("chispa",{v:0.4})],[4.5,()=>sfx("chispa",{v:0.25})]],
  ahogado:[[0,()=>{sfx("chapoteo",{v:1});sfx("plaf",{v:0.7});st.shake=Math.max(st.shake||0,0.4);}],[0.42,()=>{introGolpazo(0.65,0.9);introQueja(1,330);}],[INT_JALA,()=>{sfx("ruge",{v:0.8});_noiseBurst(1,520,"bandpass",0.5,0.2,180);}],[1.15,()=>introQueja(1,350,0.5)],[INT_ALZA,()=>{sfx("ruge",{v:1});introQueja(0.8,400,0.35);}],[INT_REVIENTA,()=>{introGolpazo(1);introCruje(6);introMojado(1);}],[2.6,()=>_noiseBurst(1.5,420,"bandpass",0.5,0.18,150)],[3.2,()=>sfx("chapoteo",{v:0.7})]],
  sudario:[[0,()=>{sfx("plaf",{v:0.7});introQueja(0.8,320);_noiseBurst(0.7,900,"bandpass",0.6,0.2,160);st.shake=Math.max(st.shake||0,0.45);}],[INT_QUIEBRA,()=>{introCruje(7);introMojado(1);tone(80,30,0.4,"sine",0.4);st.shake=Math.max(st.shake||0,0.5);}],[INT_TRAGA,()=>_noiseBurst(0.9,260,"lowpass",0.6,0.3,70)],[INT_NADA-0.05,()=>{introMojado(1);introCruje(4);sfx("ruge",{v:0.6});}],[2.35,()=>introMojado(0.5)],[2.62,()=>sfx("chispa",{v:0.2})]]
};
function introSangra(p,n){for(let i=0;i<n;i++)SANGRE.salpica(p.x,p.y+0.5+i*0.2,p.z,Math.random()-0.5,0.4,Math.random()-0.5,1.8,INT_ROJO);}
/* ---- las manos que los agarran ---- la mano del jefe rodea el tronco del runner tal como quedó en este cuadro; si el brazo no llega, el cuerpo se acerca a la mano. Va después de mover a todos */
const INT_MANO={ariete:[-0.05,INT_SUELTA,{r:0.21,alto:0.55}],ahogado:[-0.12,4.1,{r:0.19,alto:0.62,s:1}],sudario:[-0.1,INT_NADA,{r:0.2,alto:0.45,s:1}]};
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
