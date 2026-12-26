/* Metrorunners · js/juego/intro-prologo.js — las cuatro ideas grandes de la cinemática de «El filtro» que no son gestos ni cosas en la mano:
     prólogo      el dron de Rubén baja entre los cinco gigantes, buscándome, y me alumbra; los cinco runners llegan corriendo y uno me salta por encima
     la aguja     el mundo se congela y la cámara da la vuelta entera a la batalla
     las luces    cada runner lleva una al pecho y se apaga cuando cae; queda todo en silencio hasta que Elisa prende su bengala
     el título    yo de pie frente a los cinco
   La hora de la escena se frena sola en esos momentos (introHora, en intro.js; CONFIG.intro.reloj). Solo navegador. Script clásico: va después de intro-luz.js y antes de intro-cine.js. */
"use strict";
const INT_ABRE=-2.3; // hora en que la vista pasa a mis ojos
// curva suave por puntos [hora, a, b, c...]: pasa por todos sin quiebres
function introCurva(L,t){
  if(t<=L[0][0])return L[0].slice(1);const u=L.length-1;if(t>=L[u][0])return L[u].slice(1);
  let i=0;while(t>=L[i+1][0])i++;const p=L[i],q=L[i+1],d=q[0]-p[0],k=(t-p[0])/d,k2=k*k,k3=k2*k,ta=(n,c)=>n<=0||n>=u?(L[Math.min(u,n+1)][c]-L[Math.max(0,n-1)][c])/(L[Math.min(u,n+1)][0]-L[Math.max(0,n-1)][0]):(L[n+1][c]-L[n-1][c])/(L[n+1][0]-L[n-1][0]);
  return p.slice(1).map((v,n)=>{const c=n+1;return(2*k3-3*k2+1)*v+(k3-2*k2+k)*d*ta(i,c)+(3*k2-2*k3)*q[c]+(k3-k2)*d*ta(i+1,c);});
}
/* ---- el dron que me busca ---- [hora, m hacia la huida, al costado, alto]. Queda encima mío y se va cuando llegan los runners */
const INT_CAIDA=[[-10.5,-57,-9,30],[-9.2,-44,-8,17],[-8.0,-31,-5,10.5],[-6.9,-16,2.5,7.5],[-5.9,-3,1.5,4.2],[-5.0,3.2,-2.5,2.7],[-2.2,3.6,-2.9,2.6],[0.3,9,-8,13]];
const introCaida=(t,v)=>cineS(INT.O,...introCurva(INT_CAIDA,t),v);
// el cuerpo del dron (intro-dron.js) sobre esa ruta: alumbra adelante mientras busca y después a mí. Quien lo mueve en la huida es dronVuela
const _cdA=new THREE.Vector3(),_cdB=new THREE.Vector3();
function introDronBusca(t,dt){
  const D=DRON,v=t<0.3;if(D.on||!v&&!D.busco)return;const g=dronArma();if(!v){D.busco=false;g.visible=false;dronCalla();return;}
  D.busco=g.visible=true;const p=introCaida(t,_cdA),m=introCaida(t+0.7,_cdB);m.y-=4;m.lerp(cineS(INT.O,0.85,0.05,0.2,_iv),suave((t+6.6)/1.2));
  D.v.copy(p).sub(D.p).clampLength(0,1);D.p.copy(p);D.t+=dt;g.position.copy(p);
  const x=m.x-p.x,z=m.z-p.z;D.yaw=Math.atan2(-x,-z);g.rotation.set(-0.16*(1-suave((t+6)/1)),D.yaw,0.05*Math.sin(t*2.3),"YXZ");D.cabeza.rotation.set(clamp(Math.atan2(m.y-p.y,Math.hypot(x,z)),-1.4,0.3),0,0);dronLuces(dt);dronSuena(dt);
}
/* ---- los que llegan ---- por dónde pasa cada uno hasta quedar en su puesto. mid: [hora en que pasa a mi lado, m al costado] · salta: por encima mío */
const INT_LLEGAN=[{de:[33,-1.9],mid:[-0.55,-1.3]},{de:[31,0.7],mid:[-0.2,0],salta:1.25},{de:[36,-3.4],mid:[0.3,-2.5]},{de:[35,2.6],mid:[0.55,1.75]}],INT_EN_PUESTO=2;
function introLlega(i,t,x,z){ // {x, z, y: alto del salto, vy}; x, z: su puesto
  const Q=INT_LLEGAN[i],O=INT.O,f=(x-O.x)*O.f[0]+(z-O.z)*O.f[1],l=(x-O.x)*O.l[0]+(z-O.z)*O.l[1],L=[[-5.6,...Q.de],[Q.mid[0],1,Q.mid[1]],[INT_EN_PUESTO,f,l]],p=introCurva(L,t);
  const w=Math.max(0,Math.min(1,(t-Q.mid[0]+0.42)/0.84)),y=Q.salta?Q.salta*4*w*(1-w):0,vy=Q.salta&&w>0&&w<1?Q.salta*4*(1-2*w)/0.84:0;
  return{x:O.x+O.f[0]*p[0]+O.l[0]*p[1],z:O.z+O.f[1]*p[0]+O.l[1]*p[1],y,vy};
}
// Elisa cierra la fila: viene al último, contando que no falte nadie, y llega hasta donde se tira de rodillas (CT.llega)
const introLlegaElla=t=>{const p=introCurva([[-5.6,41,0.6],[-1.6,18,1.2],[CT.llega,1.15,2.9]],t),O=INT.O;return{x:O.x+O.f[0]*p[0]+O.l[0]*p[1],z:O.z+O.f[1]*p[0]+O.l[1]*p[1]};};
/* ---- la luz que lleva cada uno ---- k: 0 apagada, 1 prendida */
function introFaro(K,k){
  let o=K.faroE;introCharco(K,k);if(!(k>0.01)){if(o)o.visible=false;return;}
  if(!o){o=K.faroE=new THREE.Group();o.position.set(0.1,0.23,-0.4);o.userData={a:glow(0xffc27a,0.75,0.75,0.8),b:glow(0xfff2dc,0.13,0.13,1)};o.add(o.userData.a,o.userData.b);K.chest.add(o);}
  o.visible=true;o.userData.a.material.opacity=0.75*k;o.userData.b.material.opacity=k;
}
// al que le pegan le parpadea medio segundo y se le apaga para siempre
const introFaroDe=(t,cae)=>{const u=t-cae;return u<0?0.9+0.1*Math.sin(t*23+cae):u>0.65?0:Math.sin(u*70)*Math.sin(u*31)>0.1?0.8*(1-u):0.06;};
function introFaros(t){for(let i=0;i<4;i++){const c=INT.g["cua"+i];if(c)introFaro(c.K,i===3&&t>INT_.caen.sudario.t?0:introFaroDe(t,INT_.caen[INT_JEFE_DE[i]].t+INT_LUZ_FIN[INT_JEFE_DE[i]]));}introFaro(INT.g.el.K,introFaroDe(t,INT_.caen.horapunta.t));}
function introFarosFuera(){const G=INT.g;if(G)for(const k of ["el","cua0","cua1","cua2","cua3"])if(G[k])introFaro(G[k].K,0);}
/* ---- la aguja: el mundo quieto ---- u: 0 a 1, cuánto va del congelado; fuera de él, -1 */
const INT_HIELO=[INT_.reloj.lentos[1][0],INT_.reloj.lentos[1][1]].map(introT);
const introHielo=()=>INT.fase===INT_F.cine&&INT.T>=INT_HIELO[0]&&INT.T<INT_HIELO[1]?(INT.T-INT_HIELO[0])/(INT_HIELO[1]-INT_HIELO[0]):-1;
// quietos de verdad: mientras dura, cada hueso queda como estaba en el último cuadro antes de congelarse
function introCongela(k,K,t){
  const G=INT.g,h=introHielo()>=0;if(!h){if(t>18.8&&t<INT_.reloj.lentos[1][0])G[k]={q:ragFoto(K),y:K.hips.position.clone()};else G[k]=null;return;}
  const F=G[k]||(G[k]={q:ragFoto(K),y:K.hips.position.clone()});ragGrupos(K).forEach((g,i)=>g.quaternion.copy(F.q[i]));K.hips.position.copy(F.y);
}
// los fogonazos y las balas de los cuatro, detenidos en el aire
function introBalas(){
  const G=INT.g,u=introHielo();if(u<0){if(G.balas)G.balas.visible=false;return;}
  let B=G.balas;
  if(!B){
    B=G.balas=new THREE.Group();B.visible=false;const M=new THREE.MeshBasicMaterial({color:0xffd58a,fog:false}),E=new THREE.MeshBasicMaterial({color:0xffb060,transparent:true,opacity:0.7,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),g=new THREE.CylinderGeometry(0.045,0.045,0.35,6),e=new THREE.CylinderGeometry(0.06,0.006,4.5,6);g.rotateX(Math.PI/2);e.rotateX(Math.PI/2);e.translate(0,0,2.4);
    for(let i=0;i<4;i++){const q=new THREE.Group();q.add(glow(0xff7a28,6.5,6.5,1),glow(0xfff0c8,1.6,1.6,1));q.children.forEach(s=>s.material.depthTest=false); // de espaldas se ve el resplandor alrededor del cuerpo
      for(let n=0;n<3;n++){const b=new THREE.Group();b.add(new THREE.Mesh(g,M),new THREE.Mesh(e,E));b.position.z=-(3.4+n*3.9);q.add(b);}B.add(q);}
    scene.add(B);
  }
  if(!B.visible){B.visible=true;B.children.forEach((q,i)=>{const K=G["cua"+i].K,I=ARMAS3D.INFO[K.arma];K.player.updateMatrixWorld(true);if(!I||!K.armaG){q.visible=false;return;}q.visible=true;K.armaG.localToWorld(q.position.set(0,0.055,-I.boca-0.08));K.armaG.getWorldQuaternion(q.quaternion);q.rotateX(0.13);});}
}
// la vuelta entera alrededor de los dos: parte donde estaba la toma anterior y termina donde empieza la que sigue
function introVuelta(){
  const u0=introHielo(),u=u0<0?1:suave(clamp(u0/0.94,0,1)),m=Math.sin(Math.PI*u),a=-1.9+Math.PI*2*u,r=lerp(1.25,1.95,u)+1.9*m;
  cineS(INT.O,1.14+Math.cos(a)*r,0.2+Math.sin(a)*r,lerp(0.3,0.36,u)+1.25*m*m,_ic);cineS(INT.O,1.14-0.35*m,0.24,lerp(0.62,0.44,u)+0.42*m,_im);
  return[lerp(46,43,u)+17*m,-0.05*(1-u)+0.09*m,0.002];
}
// el resplandor que los recorta cuando llegan: la tormenta encendida detrás de ellos
function introContraluz(t){
  const G=INT.g,v=t>-4.7&&t<INT_ABRE;let o=G.contra;INT_CIELO.fuego=v?1:0;if(!v){if(o)o.visible=false;return;}
  INT_CIELO.dir.set(INT.O.f[0],0.06,INT.O.f[1]);
  if(!o){o=G.contra=new THREE.Group();for(const [w,h,op,c] of [[60,26,1,0xd0300f],[34,13,1,0xff4a1c],[13,5,0.9,0xffb070]]){const g=glow(c,w,h,op);g.renderOrder=-1;o.add(g);}scene.add(o);}
  o.visible=true;cineS(INT.O,34,0.6,2.2,o.position);o.children.forEach((g,i)=>{g.material.opacity=[1,1,0.9][i]*(0.9+0.1*Math.sin(t*(11+i*5)));});
}
// el halo de la corriente que atraviesa a Marín
function introHalo(){
  const G=INT.g,q=INT.arco;let o=G.halo;if(!q){if(o)o.visible=false;return;}
  if(!o){o=G.halo=new THREE.Group();o.add(glow(0x5fb8ff,8,8,1),glow(0xe8f6ff,2.4,3,1));scene.add(o);}
  o.visible=true;o.position.set(q.x,q.y,q.z);o.scale.setScalar(q.s||1);o.children[0].material.color.setHex(q.col||0x5fb8ff);o.children[0].material.opacity=0.95*q.k;o.children[1].material.opacity=0.7*q.k;
}
/* ---- las tomas del prólogo ---- */
function introCaeCam(t){ // detrás del dron, hasta que me encuentra
  const k=suave((t+6.5)/1.25);introCaida(t-0.62,_ic);_ic.y+=1.5;introCaida(t+0.55,_im);
  if(k>0){_ic.lerp(cineS(INT.O,3.3,-1.9,1.5,_iv),k);_im.lerp(cineS(INT.O,0.85,0.05,0.2,_iv),k);}
  return[lerp(64,46,k),0.16*Math.sin((t+10.5)*0.9)*(1-k),0.03*(1-k)+0.004];
}
function introCorrenCam(t){ // a ras de la arena, de frente a los que llegan
  const k=clamp((t+4.7)/(4.7+INT_ABRE),0,1);cineS(INT.O,11.5-1.2*k,0.35-0.5*k,0.34,_ic);cineS(INT.O,24,-0.1+0.5*k,1.35,_im);return[36-4*k,0.03-0.05*k,0.012];
}
/* ---- el título ---- */
const introTit=document.createElement("b");introTit.className="titulo";introTit.textContent="METRORUNNERS";introEl.append(introTit);
const INT_TIT=INT_.reloj.lentos[INT_.reloj.lentos.length-1].slice(0,2).map(introT);
function introTitulo(){
  const u=INT.fase===INT_F.cine?INT.T-INT_TIT[0]:-1,d=INT_TIT[1]-INT_TIT[0],k=u<0.12?0:clamp((u-0.12)/0.1,0,1)*(1-suave((u-d+0.1)/0.45));
  introTit.style.opacity=k;if(k>0){introTit.style.letterSpacing=(0.16+0.035*u)+"em";introTit.style.transform="translate(-50%,-50%) scale("+(1+0.35*Math.exp(-(u-0.12)*16)+0.012*u)+")";}
}
/* ---- lo que se oye ---- todo hecho con los tonos del juego: un golpe de bronces bajos, tambores y el pito que queda en los oídos */
function introBronce(v=1,f=41){for(const [m,k,w] of [[1,0.3,"sawtooth"],[1.498,0.14,"sawtooth"],[2,0.12,"square"],[0.5,0.42,"sine"]])tone(f*m,f*m*0.94,2.6,w,0.34*k*v);_noiseBurst(1.6,240,"lowpass",0.7,0.2*v,60);}
const INT_TAMBOR=[-5.2,-4.7,-4.42,-4.2,-3.9,-3.6,-3.42,-3.25,-3.05,-2.9,-2.72,-2.55];
function introPrologoSuena(t,pasa){
  for(const k of INT_JEFE_DE)for(const [q,f] of INT_MUERTE_SUENA[k])if(q<0&&pasa(INT_.caen[k].t+q))f(); // lo que se oye justo antes de que caiga cada uno
  if(pasa(-10.35)){introBronce(0.7);_noiseBurst(3.5,900,"bandpass",0.5,0.12,300);}
  for(const [s,q] of [[-9.0,"ruge"],[-7.7,"grunido"],[-7.0,"ruge"]])if(pasa(s))sfx(q,{v:0.7});
  if(pasa(-5.1)){tone(1500,1500,0.07,"square",0.03);setTimeout(()=>tone(1500,1500,0.07,"square",0.03),130);}
  INT_TAMBOR.forEach((s,i)=>{if(pasa(s)){tone(i%3?74:96,i%3?38:44,0.24,"sine",0.42);_noiseBurst(0.09,1200,"bandpass",0.8,0.1,300);}});
  for(const s of [-1.35,-0.95,-0.72,-0.35,0.1,0.35,0.7])if(pasa(s))sfx("step",{v:1,sprint:1});
  if(pasa(INT_.reloj.lentos[1][0]+0.03)){tone(2350,2310,3.9,"sine",0.03);tone(3520,3490,3.2,"sine",0.012);tone(40,30,1.2,"sine",0.5);setTimeout(()=>{if(introHielo()>0)tone(56,36,0.3,"sine",0.55);},1700);setTimeout(()=>{if(introHielo()>0)tone(56,36,0.3,"sine",0.6);},3000);}
  if(pasa(19.275)){introBronce(0.8,49);sfx("ruge",{v:0.8});}
  if(pasa(52.55))introBronce(0.55,55);
  if(pasa(61.07)){introBronce(1.15,36.7);st.shake=Math.max(st.shake||0,0.35);}
}
