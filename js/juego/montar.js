/* Metrorunners · js/juego/montar.js — montarse en una criatura grande. Por ahora solo El Ahogado: se sube por la cola, se trepa la espina y se queda colgado de los caños de la bomba que lleva en la espalda.
     subir      E detrás de él. Caben dos, uno a cada lado de la bomba
     pegar      clic: el fierro contra la bomba. Es su parte débil (jefe-ahogado.js): rota, revienta y bota a todos
     corcoveo   cada pocos segundos se tensa (aviso) y se sacude: el que no se aferra (Shift, gasta estamina) sale volando. Al cuarto intento, si todavía lleva a alguien, se mete bajo el agua
     la mano    después del primer corcoveo también puede echar un brazo atrás y agarrar al que va de ese lado: lo pasa por encima y lo lanza adelante. Shift no salva: hay que cambiarse de lado (A o D) o saltar
   soltarse   Espacio, cuando se quiera
   Los que van arriba no cuentan como blanco: si no hay nadie más, corre a tontas tratando de botarlos.
   Corre igual jugando solo y en el servidor, que es el que mueve al jugador (st.agT, como el puño del Ariete). e.aho.mon: [{j, id, l: lado -1 o 1, t: s arriba, n: golpes, f: 1 aferrado, 2 en la mano, c: s desde que cambió de lado, g: s en la mano, dx, dz: de dónde partió}].
   El cuerpo, la cámara y el sonido están en montar-vista.js. Script clásico: va después de jefe-ahogado-agua.js. */
"use strict";
CONFIG.montar={
  sube:1.25,            // s que demora en llegar arriba
  llega:2.9,            // m a los que se puede tomar
  cada:[3.2,5],primera:2.6, // s entre corcoveos, y hasta el primero
  tensa:0.75,sacude:1.5,gracia:0.18, // s de aviso, de sacudida y lo que tarda en botar al que no se aferra
  gasta:27,vuelve:6,    // estamina por s aferrado en la sacudida, y la que recupera colgado
  mano:{aviso:1.1,lleva:0.6,queda:0.7,cruza:0.42,pasa:0.2,toca:0.6,dano:14,lanza:[13,6],tumba:1.1}, // s de aviso, s que lo lleva por el aire y s que queda después · s que demora en cambiarse de lado, y a los cuántos ya no está donde estaba · probabilidad después de un corcoveo · daño y m/s (adelante, arriba) · s que queda en el suelo
  veces:4,              // intentos seguidos con alguien encima antes de hundirse
  pega:{cada:0.62,cae:0.27,fuerza:2.1}, // s entre golpes, s hasta que cae, y cuánto pega según el arma cuerpo a cuerpo que lleva
  bota:{lado:7,arriba:8,dano:7},salta:{lado:5.5,arriba:7.5},espera:2.5, // m/s al salir despedido y al soltarse · s antes de poder subirse de nuevo
  vaga:7                // m/s con que corre cuando solo le quedan los que lleva encima
};
const MON_=CONFIG.montar,MONTA_SUBE=89006,MONTA_PEGA=89007,MON_MANO={manoI:-1,manoD:1}; // MON_MANO: qué lado barre cada mano
// por dónde pasa el cuerpo (los pies), en metros desde la criatura, mirando a -z: [cuánto del camino, x por lado, y, z]
const MON_RUTA=[[0.34,0.1,1.75,3.75],[0.52,0.2,1.8,3.3],[1,0.34,2.95,2.86]];
const montaNo=["bajo","asoma","sale","hunde","bucea","seva","ahoga","arrastra","revienta","sacude","manoI","manoD","yace"];
const montaDe=j=>{for(const e of j.sala?j.sala.mundo.enemigos:enemies)if(e.aho&&e.aho.mon)for(const m of e.aho.mon)if(m.j===j)return m;return null;};
// (x,z) del mundo en el marco de e, y de vuelta
const montaLocal=(e,x,z)=>{const c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y),dx=x-e.x,dz=z-e.z;return[dx*c-dz*s,dx*s+dz*c];};
const montaMundo=(e,x,z)=>{const c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y);return[e.x+x*c+z*s,e.z-x*s+z*c];};
// ¿puede subirse ahora? devuelve el lado (-1, 1) o 0
function montaPuede(e,j){
  const a=e.aho,s=j.st;if(!a||e.hp<=0||a.fin||a.huye||ahoOculto(e)||ahoQuieto(e)||montaNo.includes(a.acc)||s.hp<=0||s.inmovil||s.pm||s.agT>0||s.trF>0||s.tiZ>0||s.gaF>0||s.monE>0||Math.abs(s.y-e.y)>3.5||habLibre(j)||misionCarga(j))return 0;
  const [x,z]=montaLocal(e,s.x,s.z);if(z<1.6||z>7.5||Math.abs(x)>MON_.llega)return 0;
  const L=a.mon||[],l=x<0?-1:1;return!L.some(m=>m.l===l)?l:!L.some(m=>m.l===-l)?-l:0;
}
const montaDonde=j=>enemies.find(e=>e.aho&&montaPuede(e,j));
// dónde van los pies a los t segundos: del suelo a la cola, y por la espina hasta la bomba
function montaPunto(e,m,o){
  const u=clamp(m.t/MON_.sube,0,1);let x=m.dx,y=m.dy,z=m.dz,k0=0;
  for(const [k,a,b,c] of MON_RUTA){const X=a*m.l;if(u>=k){x=X;y=b;z=c;k0=k;continue;}const q=(u-k0)/(k-k0),f=q*q*(3-2*q);x=lerp(x,X,f);y=lerp(y,b,f)+(k0?0:Math.sin(Math.PI*f)*0.35);z=lerp(z,c,f);break;}
  if(m.c<MON_.mano.cruza){const q=m.c/MON_.mano.cruza,f=q*q*(3-2*q);x*=2*f-1;z+=0.12*Math.sin(Math.PI*f);} // se pasa al otro lado de la bomba
  if(m.f===2){const [X,Y,Z]=montaMano(m);x=lerp(x,X,Math.min(1,m.g*8));y=lerp(y,Y,Math.min(1,m.g*8));z=lerp(z,Z,Math.min(1,m.g*8));}
  [o.x,o.z]=montaMundo(e,x,z);o.y=e.y+y;return o;
}
// en la mano: de la espalda hacia atrás, por encima del hombro con el brazo largo, hasta adelante de la cara. Más cerca del hombro el brazo no da para doblarse y la mano lo suelta
const montaMano=m=>{const u=clamp(m.g/MON_.mano.lleva,0,1),q=u*u*(2.6-1.6*u),r=1-q,A=[0.34*m.l,2.95,2.86],B=[1.2*m.l,10,5.6],D=[3.4*m.l,3.6,-0.2],C=[2.3*m.l,3,-3];return A.map((v,i)=>r*r*r*v+3*q*r*r*B[i]+3*q*q*r*D[i]+q*q*q*C[i]);};
// que no quede metido en un muro: se acerca al centro de la criatura, que siempre cabe
function montaLibre(e,s){const x=s.x,z=s.z;for(let k=0;k<=1.001;k+=0.1){s.x=lerp(x,e.x,k);s.z=lerp(z,e.z,k);if(solCabe(s.x,s.y,s.z))return;}}
function montaSuelta(e,m,fuerza){
  const a=e.aho,j=m.j,s=j.st,l=m.l,B=fuerza?MON_.bota:MON_.salta,c=Math.cos(e.g.rotation.y),n=Math.sin(e.g.rotation.y);a.mon=a.mon.filter(q=>q!==m);
  Object.assign(s,{agT:0,zafa:false,monE:MON_.espera,vx:(l*c+n*0.7)*B.lado,vz:(-l*n+c*0.7)*B.lado,vy:B.arriba,rising:false,onGround:false,aferra:false,monX:0}); // hacia su lado y hacia atrás, lejos de las manos
  if(fuerza==="lanza")Object.assign(s,{vx:-n*MON_.mano.lanza[0],vz:-c*MON_.mano.lanza[0],vy:MON_.mano.lanza[1],monCae:2.5});montaLibre(e,s);
  s.invuln=Math.max(s.invuln||0,0.5);if(fuerza){s.shake=Math.max(s.shake||0,0.6);s.invuln=0;hurt(ariDano(e,fuerza==="lanza"?MON_.mano.dano:B.dano),j);s.invuln=Math.max(s.invuln,0.8);}
}
const montaBota=e=>{for(const m of (e.aho.mon||[]).slice())montaSuelta(e,m,true);};
// cada paso de la criatura
function montaPaso(e,dt){
  const a=e.aho;
  for(const j of players){
    const s=j.st;if(s.monE>0)s.monE-=dt;if(s.monCae>0&&(s.monCae-=dt)>0&&s.onGround){s.monCae=0;if(!s.inmovil&&s.hp>0)pesBota(j,MON_.mano.tumba);} // lo lanzaron: rueda por el suelo
    if(j.monPide){j.monPide=false;const l=montaPuede(e,j);if(l){const [dx,dz]=montaLocal(e,s.x,s.z);if(!a.mon||!a.mon.length){a.monT=MON_.primera;a.monN=0;a.monA=null;}(a.mon||(a.mon=[])).push({j,id:j.id??1,l,t:0,n:0,pg:9,cae:0,f:0,c:9,g:0,dx,dy:s.y-e.y,dz});s.zafa=false;s.sliding=false;s.dashT=0;}}
  }
  if(!a.mon||!a.mon.length)return;
  if(ahoOculto(e)||ahoQuieto(e)||a.fin||(a.acc==="hunde"||a.acc==="bucea"||a.acc==="seva")&&a.t>0.3||a.acc==="revienta"){montaBota(e);return;}
  const sac=a.acc==="sacude"&&a.t>MON_.tensa&&a.t<MON_.tensa+MON_.sacude;
  const mano=MON_MANO[a.acc]&&!a.toma&&a.t>=MON_.mano.aviso?MON_MANO[a.acc]:0;if(mano)a.toma=true; // el instante en que cierra la mano
  for(const m of a.mon.slice()){
    const j=m.j,s=j.st;if(!players.includes(j)||s.hp<=0||s.inmovil||s.pm||habLibre(j)){a.mon=a.mon.filter(q=>q!==m);if(players.includes(j))s.agT=0;continue;}
    m.t+=dt;m.pg+=dt;m.c+=dt;const arriba=m.t>=MON_.sube;
    if(m.f===2){m.g+=dt;s.zafa=false;j.monPega=false;if(m.g>=MON_.mano.lleva){montaPunto(e,m,s);montaSuelta(e,m,"lanza");continue;}montaPunto(e,m,s);s.vx=s.vy=s.vz=0;s.agT=0.12;s.onGround=false;s.face=e.g.rotation.y;continue;}
    if(s.zafa&&m.t>0.3){montaSuelta(e,m,false);continue;}s.zafa=false;
    m.f=s.aferra&&s.sta>0?1:0;
    if(s.monX===-m.l&&arriba&&!sac&&m.c>=MON_.mano.cruza&&!a.mon.some(q=>q!==m)){m.l=-m.l;m.c=m.cae=0;m.pg=9;} // aunque esté a medio golpe: lo deja
    if(mano&&m.c>=MON_.mano.pasa&&m.l===mano||mano&&m.c<MON_.mano.pasa&&m.l===-mano){m.l=mano;m.c=9;m.f=2;m.g=m.cae=0;s.shake=Math.max(s.shake||0,0.6);montaPunto(e,m,s);s.vx=s.vy=s.vz=0;s.agT=0.12;continue;}
    if(sac){if(m.f)s.sta=Math.max(0,s.sta-MON_.gasta*dt);if(!m.f&&(m.mal=(m.mal||0)+dt)>MON_.gracia){montaSuelta(e,m,true);continue;}}
    else{m.mal=0;s.sta=Math.min(100,s.sta+MON_.vuelve*dt);}
    if(j.monPega&&arriba&&!m.f&&!sac&&m.c>=MON_.mano.cruza&&m.pg>=MON_.pega.cada){m.pg=0;m.n++;m.cae=1;}j.monPega=false;
    if(m.cae&&m.pg>=MON_.pega.cae){m.cae=0;const w=ARMAS[j.arma],d=Math.max(ARMAS.tubo.dano,w&&w.ranura==="cuerpo"?w.dano:0)*MON_.pega.fuerza*(1+CJ_.danoPorNivel*(j.prog.lvl-1));hitEnemy(e,d,0,0,0.5,0,j,2);if(!a.mon.includes(m))continue;if(e.hp<=0)return;}
    montaPunto(e,m,s);s.vx=s.vy=s.vz=0;s.agT=0.12;s.onGround=false;s.face=e.g.rotation.y;
  }
}
// ¿a quién persigue? los que lleva encima no cuentan
const montado=(e,j)=>!!e.aho.mon&&e.aho.mon.some(m=>m.j===j);
// mientras anda: le toca corcovear; o corre sin rumbo si no hay a quién atacar. Devuelve la rapidez, o -1 si cambió de acción
function montaAnda(e,dt,hay){
  const a=e.aho;if(!a.mon||!a.mon.length)return 0;
  if((a.monT-=dt)<=0){a.monN++;a.pausa=Math.max(a.pausa,0.5);a.toma=false;
    const L=a.mon.filter(m=>m.t>=MON_.sube),va=L.length&&a.monA==="sacude"&&(a.monN===2||simRnd()<MON_.mano.toca);a.monA=va?L[Math.floor(simRnd()*L.length)].l>0?"manoD":"manoI":"sacude";ahoPoner(e,a.monA);return-1;} // parte siempre con un corcoveo y sigue con la mano: así se aprenden de a una
  if(hay)return 0;
  const {zona:Z}=ahoLugar(e);if(!a.vaga||(a.vagaT-=dt)<=0||Math.hypot(a.vaga.x-e.x,a.vaga.z-e.z)<3){const g=e.g.rotation.y+simRR(-1.5,1.5);a.vagaT=2.5;a.vaga={x:clamp(e.x-Math.sin(g)*14,Z.x0+4,Z.x1-4),z:clamp(e.z-Math.cos(g)*14,Z.z0+4,Z.z1-4)};}
  return ariCamina(e,a.vaga.x,a.vaga.z,MON_.vaga,dt)||0.01;
}
// red: [id, lado, golpes, aferrado] de cada uno que va arriba. El PC lleva su propio reloj. pre: el golpe propio ya se está viendo
function montaRecibe(e,L){
  const a=e.aho,V=a.mon||[];
  a.mon=L.map(([id,l,n,f])=>{let m=V.find(q=>q.id===id);if(!m){const j=id===red.id?players[0]:null,o=j?st:(otros.get(id)||{}).pos||e,[dx,dz]=montaLocal(e,o.x,o.z);m={j,id,t:0,n,pg:9,dx,dy:clamp((o.y??e.y)-e.y,-1,3),dz};}else if(m.n!==n){m.n=n;if(m.pre)m.pre=false;else m.pg=0;}if(m.c===undefined)m.c=9;if(m.l!==undefined&&m.l!==l&&f!==2){m.c=0;m.pg=9;m.pre=false;}if(f===2&&m.f!==2){m.g=0;m.c=9;}m.l=l;m.f=f;return m;});
}
AHO_ACC.push("sacude","manoI","manoD");
// después de cada intento: vuelve a andar, o se hunde si ya probó todo
function montaSigue(e){
  const a=e.aho;if(!a.mon||!a.mon.length){ahoPoner(e,"recupera");return 0;}
  if(a.monN>=MON_.veces){ahoPoner(e,"hunde");return 0;}
  a.monT=simRR(...MON_.cada)*(a.furia?0.8:1);a.seg=0;ahoPoner(e,"anda");return 0;
}
AHO_SIGUE.sacude=e=>e.aho.t<MON_.tensa+MON_.sacude?0:montaSigue(e);
AHO_SIGUE.manoI=AHO_SIGUE.manoD=e=>e.aho.t<MON_.mano.aviso+MON_.mano.lleva+MON_.mano.queda?0:montaSigue(e);
