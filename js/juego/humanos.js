/* Metrorunners · js/juego/humanos.js — la gente armada de las comunidades (reglas). Corre igual jugando solo y en el servidor (dentro de redEnMundo).
   Cada comunidad (maipu-comunidades.js) tiene guardias en sus puestos y patrullas de 4 a 6 que hacen la ronda por las calles de alrededor.
   Son enemigos del jugador, de los infectados y de las otras comunidades. Piensan en grupo:
     contacto   el que ve a alguien avisa (voz y radio); el resto del grupo y las patrullas cercanas de la comunidad acuden
     cobertura  cada uno busca dónde agacharse sin que lo vean y desde dónde asomarse a disparar; se mueven de a pocos mientras los otros cubren
     flanqueo   los flanqueadores rodean al blanco por el costado mientras el resto lo fija con fuego
     búsqueda   si lo pierden de vista, el líder y un flanqueador van a donde lo vieron por última vez; los demás esperan
     retirada   el herido grave se repliega a curarse; si el grupo pierde a casi todos, vuelve al refugio a defenderse
   Fallan más si el blanco corre, si están lejos, si se mueven o si les están disparando. Se mueven por una grilla de 2 m alrededor de
   su refugio (nunca entran a la zona segura). Son un "jefe común" de la tabla JEFX: mismo motor, red y tiros que cualquier enemigo.
   El dibujo, el sonido y los tiros que se ven están en humanos-vista.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const HU=CONFIG.humanos;
const HUM_SOLO={};
function humW(){if(redMundo)return redMundo.hum||(redMundo.hum={t:0,c:[]});if(!HUM_SOLO.c){HUM_SOLO.t=0;HUM_SOLO.c=[];}return HUM_SOLO;}
const humAfuera=f=>Math.atan2(-Math.cos(f),-Math.sin(f)); // giro (como e.g.rotation.y) para mirar en la dirección f del plano
const HUM_ZOMBI={id:0,npc:true,st:{x:0,y:0,z:0}}; // el que pega cuando un infectado muerde a un humano (no da XP a nadie)
const humRR=(a,b)=>a+(b-a)*simRnd();
const humPick=L=>L[(simRnd()*L.length)|0];

/* ================= Navegación: grilla de 2 m alrededor de cada refugio ================= */
const HN_C=1,HN_R=200,HNAV=[]; // 1 m: con 2 m un muro delgado caía entre dos centros y la ruta lo atravesaba
function navDe(ci){
  let n=HNAV[ci];
  if(!n){const C=COMUNIDADES[ci].cfg,N=HN_R*2/HN_C|0;n=HNAV[ci]={ox:C.x-HN_R,oz:C.z-HN_R,N,b:new Uint8Array(N*N),fila:0,listo:false,g:null,f:null,s:null,k:0};}
  return n;
}
// margen de 0,55 m (más de media celda): así hasta una reja de 6 cm tapa al menos un centro de celda
function navCeldaLibre(x,z,y){
  for(const b of qBoxes(x-0.6,x+0.6,z-0.6,z+0.6))if(!b.sinNav&&b.tag!=="f"&&b.y1>y+0.3&&b.y0<y+1.8&&x>b.x0-0.55&&x<b.x1+0.55&&z>b.z0-0.55&&z<b.z1+0.55)return false;
  return true;
}
// arma unas filas por vez: en el servidor no se nota
function navConstruir(n,ms){
  const t0=performance.now();
  while(n.fila<n.N&&performance.now()-t0<ms){
    const j=n.fila++;
    for(let i=0;i<n.N;i++){const x=n.ox+(i+0.5)*HN_C,z=n.oz+(j+0.5)*HN_C,y=groundYAt(x,z);n.b[j*n.N+i]=navCeldaLibre(x,z,y)&&!inSafe(x,z)?0:1;}
  }
  if(n.fila>=n.N&&!n.listo){n.listo=true;const L=n.N*n.N;n.g=new Float32Array(L);n.f=new Int32Array(L);n.s=new Uint32Array(L);navComp(n);}
}
// n.z: a qué zona pertenece cada celda libre. Entre dos zonas no hay camino (una diagonal exige libres sus dos vecinas, así que basta mirar 4 lados)
function navComp(n){
  const N=n.N,L=N*N,Z=n.z=new Int32Array(L),Q=new Int32Array(L);let k=0;
  for(let o=0;o<L;o++){if(n.b[o]||Z[o])continue;let a=0,b=1;Q[0]=o;Z[o]=++k;
    while(a<b){const c=Q[a++],i=c%N;
      if(i>0&&!n.b[c-1]&&!Z[c-1]){Z[c-1]=k;Q[b++]=c-1;}if(i<N-1&&!n.b[c+1]&&!Z[c+1]){Z[c+1]=k;Q[b++]=c+1;}
      if(c>=N&&!n.b[c-N]&&!Z[c-N]){Z[c-N]=k;Q[b++]=c-N;}if(c<L-N&&!n.b[c+N]&&!Z[c+N]){Z[c+N]=k;Q[b++]=c+N;}}}
}
// la celda de la zona z más cercana a b, medida como avanza la ruta: por anillos, hasta que ninguno más lejano pueda ganar
function navZona(n,b,z){
  const N=n.N,bi=b%N,bj=(b/N)|0;let m=-1,mh=Infinity;
  for(let r=1;r<N&&r<mh;r++)for(let dj=-r;dj<=r;dj++){const j=bj+dj;if(j<0||j>=N)continue;
    for(let di=-r;di<=r;di+=Math.abs(dj)===r?1:2*r){const i=bi+di;if(i<0||i>=N||n.z[j*N+i]!==z)continue;const p=Math.abs(di),q=Math.abs(dj),h=Math.max(p,q)+0.414*Math.min(p,q);if(h<mh){mh=h;m=j*N+i;}}}
  return m;
}
const navI=(n,x,z)=>{const i=Math.floor((x-n.ox)/HN_C),j=Math.floor((z-n.oz)/HN_C);return i<0||j<0||i>=n.N||j>=n.N?-1:j*n.N+i;};
const navP=(n,c)=>({x:n.ox+((c%n.N)+0.5)*HN_C,z:n.oz+(((c/n.N)|0)+0.5)*HN_C});
const navLibre=(n,x,z)=>{const c=navI(n,x,z);return c>=0&&!n.b[c];};
function navCerca(n,x,z,rad=4,mismoLado){
  rad=Math.round(rad*2/HN_C);
  const c=navI(n,x,z);if(c>=0&&!n.b[c])return c;
  const y=mismoLado?groundYAt(x,z)+0.9:0;
  const vale=k=>{if(!mismoLado)return true;const p=navP(n,k);return !tapado(x,y,z,p.x,y,p.z);}; // no elegir la celda del otro lado del muro
  const i0=Math.floor((x-n.ox)/HN_C),j0=Math.floor((z-n.oz)/HN_C);
  for(let r=1;r<=rad;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){
    if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const i=i0+di,j=j0+dj;if(i<0||j<0||i>=n.N||j>=n.N)continue;const k=j*n.N+i;if(!n.b[k]&&vale(k))return k;}
  return -1;
}
// ¿se puede ir en línea recta de (x0,z0) a (x1,z1) sin pisar una celda tapada?
function navLinea(n,x0,z0,x1,z1){
  const L=Math.hypot(x1-x0,z1-z0),k=Math.max(1,Math.ceil(L/0.7));
  for(let i=0;i<=k;i++){const t=i/k;if(!navLibre(n,x0+(x1-x0)*t,z0+(z1-z0)*t))return false;}
  return true;
}
// A* de 8 vecinos, sin cortar esquinas; devuelve la ruta ya estirada (solo los quiebres)
const NAV_V=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
const NAV_MAX=40000,NAV_H={c:new Int32Array(NAV_MAX*8+8),f:new Float64Array(NAV_MAX*8+8)}; // celdas que revisa una ruta como mucho
function navRuta(n,x0,z0,x1,z1){
  if(!n.listo)return null;
  const a=navCerca(n,x0,z0,4,true);let b=navCerca(n,x1,z1,6);if(a<0||b<0)return null;
  const pb=navP(n,b);
  if(navLinea(n,x0,z0,pb.x,pb.z))return [pb];
  if(n.z[a]!==n.z[b])b=navZona(n,b,n.z[a]); // no hay camino hasta allá: va directo a lo más cerca que se puede, en vez de revisar toda la zona para llegar a lo mismo
  const N=n.N,G=n.g,F=n.f,S=n.s,st=++n.k*2,bi=b%N,bj=(b/N)|0;
  const heur=c=>{const di=Math.abs(c%N-bi),dj=Math.abs(((c/N)|0)-bj);return Math.max(di,dj)+0.414*Math.min(di,dj);};
  // montón en dos arreglos planos (prioridad y celda): sin crear un objeto por celda, que era lo que trababa el cuadro
  const HC=NAV_H.c,HF=NAV_H.f;let nh=0;
  const push=(c,f)=>{let i=nh++;while(i>0){const p=(i-1)>>1;if(HF[p]<=f)break;HF[i]=HF[p];HC[i]=HC[p];i=p;}HF[i]=f;HC[i]=c;};
  const pop=()=>{const t=HC[0];if(--nh){const f=HF[nh],c=HC[nh];let i=0;for(;;){const a=2*i+1,b=a+1;let m=i,mf=f;if(a<nh&&HF[a]<mf){m=a;mf=HF[a];}if(b<nh&&HF[b]<mf)m=b;if(m===i)break;HF[i]=HF[m];HC[i]=HC[m];i=m;}HF[i]=f;HC[i]=c;}return t;};
  G[a]=0;S[a]=st;F[a]=-1;push(a,heur(a));let best=a,bh=heur(a),it=0;
  while(nh&&it++<NAV_MAX){
    const c=pop();if(S[c]===st+1)continue;S[c]=st+1;
    if(c===b){best=b;break;}
    const h=heur(c);if(h<bh){bh=h;best=c;}
    const ci=c%N,cj=(c/N)|0;
    for(const [di,dj,w] of NAV_V){
      const i=ci+di,j=cj+dj;if(i<0||j<0||i>=N||j>=N)continue;const k=j*N+i;if(n.b[k]||S[k]===st+1)continue;
      if(di&&dj&&(n.b[cj*N+i]||n.b[j*N+ci]))continue;
      const g=G[c]+w;if(S[k]===st&&G[k]<=g)continue;
      G[k]=g;S[k]=st;F[k]=c;push(k,g+heur(k));
    }
  }
  const P=[];for(let c=best;c>=0&&c!==a;c=F[c])P.push(navP(n,c));P.reverse();
  if(!navLibre(n,x0,z0))P.unshift(navP(n,a)); // parte pegado a un muro: primero a su celda libre, sin cruzarlo
  // estira: se salta los puntos que se ven en línea recta
  const R=[];let px=x0,pz=z0,i=0;
  if(!navLibre(n,x0,z0)&&P.length){R.push(P[0]);px=P[0].x;pz=P[0].z;i=1;}
  while(i<P.length){let k=i;while(k+1<P.length&&navLinea(n,px,pz,P[k+1].x,P[k+1].z))k++;R.push(P[k]);px=P[k].x;pz=P[k].z;i=k+1;}
  return R.length?R:null;
}

/* ================= Comunidades: aparecen, se guardan y reponen a sus caídos ================= */
const HUM_FORM=[[0,0],[-2.6,-2.8],[2.6,-2.8],[-3.6,-6],[3.6,-6],[0,-8.5]]; // patrulla en cuña: lateral, atrás (m), respecto del líder
function humComunidad(W,ci){
  let c=W.c[ci];if(c)return c;
  const K=COMUNIDADES[ci],C=K.cfg,R=aRand(7100+ci*131),gr=[],sl=[];
  if(C.mision)return W.c[ci]={ci,act:false,gr,sl}; // Los Topos: los pone y los saca la misión (conductor.js)
  gr.push({tipo:"guardia",est:"calma",obj:null,ult:null,ultT:-99,vozT:0,n:K.puestos.length,ruta:null});
  K.puestos.forEach((p,i)=>sl.push({g:0,i,puesto:p,e:null,t:0}));
  C.patrullas.forEach((m,pi)=>{
    const g={tipo:"patrulla",est:"calma",obj:null,ult:null,ultT:-99,vozT:0,n:m,ruta:null,wp:0,pausa:0,sentido:pi%2?-1:1,a0:R()*6.283};
    gr.push(g);for(let i=0;i<m;i++)sl.push({g:gr.length-1,i,puesto:null,e:null,t:0});
  });
  // de noche: el escuadrón veterano, que hace la ronda más lejos, y los heridos del evento (noche.js), que salen una sola vez
  const E=NOC.escuadron,m=E.gente[0]+((R()*(E.gente[1]-E.gente[0]+1))|0),r0=Math.min(C.ronda[1]+E.ronda,E.maxRonda-12);
  gr.push({tipo:"patrulla",noche:true,est:"calma",obj:null,ult:null,ultT:-99,vozT:0,n:m,ruta:null,wp:0,pausa:0,sentido:1,a0:R()*6.283,ronda:[r0,E.maxRonda]});
  for(let i=0;i<m;i++)sl.push({g:gr.length-1,i,puesto:null,e:null,t:0});
  gr.push({tipo:"guardia",unica:true,est:"calma",obj:null,ult:null,ultT:-99,vozT:0,n:NOC.eventos.herido.gente,ruta:null});
  for(let i=0;i<NOC.eventos.herido.gente;i++)sl.push({g:gr.length-1,i,puesto:{x:C.x,z:C.z,f:i*2.1},e:null,t:Infinity});
  return W.c[ci]={ci,act:false,gr,sl};
}
// ronda de una patrulla: seis puntos libres alrededor del refugio, en el anillo de C.ronda
function humRonda(n,C,g){
  const P=[],A=g.ronda||C.ronda;
  for(let k=0;k<6;k++){
    const a=g.a0+g.sentido*k*1.047,r=A[0]+(A[1]-A[0])*(0.5+0.5*Math.sin(g.a0*3+k*1.7));
    const c=navCerca(n,clamp(C.x+Math.cos(a)*r,WX0+12,WX1-12),clamp(C.z+Math.sin(a)*r,WZ0+12,WZ1-12),8);if(c>=0)P.push(navP(n,c));
  }
  return P.length>=3?P:null;
}
const humCodigo=(ci,arma,cuerpo,g)=>ci+"|"+arma+"|"+cuerpo+(g.noche?"|v":g.unica?"|h":""); // v: veterano · h: herido de la noche
// quién va en cada puesto: el que sigue en la lista de su comunidad, así nadie se repite en una patrulla ni en la guardia (CONFIG.gente)
// el líder (el primero de la lista) está siempre en el puesto 0 de la guardia y en ninguna otra parte; si lo mataron, ahí va el último de la lista
const humCuerpo=(id,g,i)=>{
  const L=Object.keys(CONFIG.gente[id]);if(!FAMA.gente[id])return L[(i+g*6)%L.length];
  if(!g)return!i&&comMemoria().lid?.[id]?.muerto?L[L.length-1]:L[i%L.length];
  return L[1+(i+g*6)%(L.length-1)];
};
function humAparece(c,s,T){
  const K=COMUNIDADES[c.ci],C=K.cfg,g=c.gr[s.g],n=navDe(c.ci);
  let x,z;
  if(s.puesto){x=s.puesto.x;z=s.puesto.z;}
  else{const p=g.ruta[g.wp%g.ruta.length],o=HUM_FORM[s.i%HUM_FORM.length];const q=navCerca(n,p.x+o[0],p.z+o[1],5);if(q<0)return;const pp=navP(n,q);x=pp.x;z=pp.z;}
  const arma=s.puesto&&s.i%3===1&&C.armas.includes("cerrojo")?"cerrojo":humPick(g.noche?NOC.escuadron.armas:C.armas);
  const e=spawnZombieAt("humano",x,z,{lvl:C.lvl+((simRnd()*3)|0)-1+(g.noche?NOC.escuadron.nivel:0),bossName:humCodigo(c.ci,arma,humCuerpo(C.id,s.g,s.i),g)});
  if(!e)return;
  if(g.unica){e.hp=Math.round(e.max*NOC.eventos.herido.vida);s.t=Infinity;}
  const h=e.hu;h.c=c;h.s=s;h.g=g;h.rol=s.puesto?(arma==="cerrojo"?"tirador":"guardia"):s.i===0?"lider":s.i%2?"flanco":"fuego";
  if(s.puesto)e.g.rotation.y=humAfuera(s.puesto.f); // mira hacia afuera
  s.e=e;
}
function humanosNoche(dt){
  if(!COMUNIDADES.length)return;
  const W=humW();W.t+=dt;const T=W.t;comReloj(W,dt);dlgPaso(W,dt);
  for(let ci=0;ci<COMUNIDADES.length;ci++){
    const C=COMUNIDADES[ci].cfg,d=distJugadores(C.x,C.z),n=navDe(ci);
    if(!n.listo){if(d<HU.dormir+150)navConstruir(n,redMundo?2:3);continue;}
    const c=humComunidad(W,ci);
    for(const g of c.gr)if(g.tipo==="patrulla"&&!g.ruta)g.ruta=humRonda(n,C,g);
    if(C.mision){ // sin ronda ni reemplazos: solo se anota quién queda
      for(const s of c.sl)if(s.e&&(!enemies.includes(s.e)||s.e.hp<=0)){const g=c.gr[s.g];humVoz(humVivoDe(g),"caido",T);g.perdidos=(g.perdidos||0)+1;s.e=null;}
      humGrupos(c,T);continue;
    }
    if(!c.act&&d<HU.activar){c.act=true;for(const s of c.sl){s.e=null;s.t=c.gr[s.g].unica?Infinity:0;}}
    else if(c.act&&d>HU.dormir){c.act=false;for(const s of c.sl){if(s.e&&enemies.includes(s.e))removeEnemy(s.e);s.e=null;}for(const g of c.gr){g.est="calma";g.obj=null;}continue;}
    if(!c.act)continue;
    nocheRecoge(c,n,C);
    for(const s of c.sl){
      if(s.e&&(!enemies.includes(s.e)||s.e.hp<=0)){ // cayó: los suyos lo notan
        const g=c.gr[s.g];humVoz(humVivoDe(g),"caido",T);g.perdidos=(g.perdidos||0)+1;
        s.e=null;s.t=g.noche||g.unica?Infinity:T+humRR(...HU.respawn);continue;
      }
      if(!s.e&&T>=s.t&&(c.gr[s.g].ruta||s.puesto)&&!(c.gr[s.g].noche&&NOC.k<0.5)){
        const p=s.puesto||c.gr[s.g].ruta[c.gr[s.g].wp%c.gr[s.g].ruta.length];
        if(s.t===0&&!c.gr[s.g].noche||distJugadores(p.x,p.z)>70)humAparece(c,s,T); // al despertar aparecen todos; después, nadie aparece a la vista
      }
    }
    humGrupos(c,T);comPaso(c,T,dt);
  }
}
// cómo está cada grupo: quiénes quedan, cuántos se mueven y si sigue en combate
function humGrupos(c,T){
    for(const g of c.gr){
      const gi=c.gr.indexOf(g);g.vivos=c.sl.filter(s=>s.g===gi&&s.e).map(s=>s.e);
      g.mueven=g.vivos.filter(q=>q.hu.mo==="ir").length;
      if(g.est!=="calma"&&T-g.ultT>(g.est==="combate"?22:18)){g.est="calma";g.obj=null;g.perdidos=0;g.corre=false;}
      else if(g.est==="combate"&&T-g.ultT>6)g.est="busca";
    }
}
const humVivoDe=g=>g&&g.vivos&&g.vivos.find(e=>e.hp>0)||null;

/* ================= Blancos ================= */
const humVivo=o=>!!o&&(o.npc?!!o.humano&&o.humano.hp>0&&enemies.includes(o.humano):o.st?players.includes(o)&&o.st.hp>0&&!jugadorOculto(o):o.hp>0&&enemies.includes(o));
function humSt(o){
  if(o.st)return o.st;
  const s=o.pst||(o.pst={x:0,y:0,z:0,vx:0,vz:0,sigilo:false});s.x=o.x;s.y=o.y;s.z=o.z;s.vx=o.vx||0;s.vz=o.vz||0;return s;
}
// a quién ve e ahora: jugadores, infectados y gente de otras comunidades. El más amenazante: el más cerca, con preferencia por el que ya tenía
function humMira(e,h){
  let best=null,bk=Infinity;const V=HU.vision,cur=h.g.obj,paz=COMUNIDADES[h.ci].cfg.paz,suya=comPaz(h.ci,h.heri); // paz(j): a ese no lo atacan (Los Topos, topos.js) · suya: a ningún jugador (comunidades.js)
  const prueba=(o,st,mul)=>{
    const d=Math.hypot(st.x-e.x,st.z-e.z);if(d>V*mul)return;
    const ve=d<5||enemyCanSee(e,d,st);if(!ve)return;
    const k=d*(o===cur?0.7:1)*(o.st&&!o.npc?0.9:1);if(k<bk){bk=k;best=o;}
  };
  if(!suya)for(const j of players)if(!jugadorOculto(j)&&!(paz&&paz(j)))prueba(j,j.st,1);
  for(const o of enemies){
    if(o===e||o.hp<=0)continue;
    if(o.hu){if(o.hu.ci!==h.ci)prueba(o.px,o.px.st,0.9);}
    else if(Math.abs(o.x-e.x)<V*0.6&&Math.abs(o.z-e.z)<V*0.6)prueba(o,humSt(o),0.6);
  }
  return best;
}
// el grupo sabe de o: dónde está y desde cuándo. Si recién empieza el combate, el que lo vio avisa y la radio llama a los demás
function humContacto(e,h,o,T){
  const g=h.g,st=humSt(o),nuevo=g.est!=="combate";
  g.obj=o;g.ult={x:st.x,y:st.y,z:st.z};g.ultT=T;
  if(nuevo){
    g.est="combate";humVoz(e,"contacto",T);
    for(const q of g.vivos||[])if(q.hu)q.hu.reac=Math.max(q.hu.reac,T+humRR(...HU.reaccion));
    // radio: las otras patrullas de la comunidad que estén cerca vienen a ver
    for(const g2 of h.c.gr)if(g2!==g&&g2.est==="calma"&&g2.vivos&&g2.vivos.some(q=>Math.hypot(q.x-st.x,q.z-st.z)<HU.alcanceRadio)){g2.est="alerta";g2.ult={...g.ult};g2.ultT=T;g2.radio=T+humRR(1,2.2);}
  }
}

/* ================= Disparo ================= */
function humDispara(e,h,o,T,mov){
  const A=HU.armas[h.arma],st=humSt(o);
  if(h.recT>T)return false;
  if(h.balas<=0){h.recT=T+A.recarga*humRR(0.9,1.15);h.balas=A.cargador;if(simRnd()<0.5)humVoz(e,"recarga",T);h.agacha=true;return false;}
  if(T<h.reac||T<h.sig)return false;
  if(h.raf<=0){if(T<h.pausa)return false;h.raf=Math.round(humRR(A.rafaga[0],A.rafaga[1]+0.49));}
  const dx=st.x-e.x,dz=st.z-e.z,d=Math.hypot(dx,dz)||1;
  if(d>A.alcance)return false;
  e.g.rotation.y=Math.atan2(-dx,-dz);
  const oy=e.y+(h.agacha?1.05:1.45),ty=st.y+(st.sigilo?0.75:1.2),tap=tapado(e.x,oy,e.z,st.x,ty,st.z);
  if(tap&&h.raf>=Math.round(A.rafaga[1]))return false; // no gasta una ráfaga entera contra el muro
  h.raf--;h.balas--;h.sig=T+A.cad*humRR(0.9,1.2);if(h.raf<=0)h.pausa=T+(A.cad>0.5?humRR(0.2,0.6):humRR(0.4,1.2));
  const rango=d<A.ideal[0]?1.1:d<=A.ideal[1]?1:clamp(1-(d-A.ideal[1])/(A.alcance-A.ideal[1]),0.12,1);
  const vel=clamp(1.15-Math.hypot(st.vx||0,st.vz||0)/11,0.28,1.1);
  const p=HU.acierto*rango*vel*(h.vet?NOC.escuadron.punteria:1)*(h.supr>T?0.45:1)*(mov?0.5:1)*(st.sigilo?0.8:1)*(h.raf<A.rafaga[0]-1?0.85:1)*(1+0.03*(e.lvl-8));
  const dano=A.dano*(1+HU.danoPorNivel*(e.lvl-1));
  let total=0;for(let k=0;k<(A.perd||1);k++)if(!tap&&simRnd()<p*(A.perd?0.75:1))total+=dano;
  const pega=total>0;
  if(pega){
    if(o.st&&!o.npc){danoDe(e);hurt(total,o);}
    else hitEnemy(o.npc?o.humano:o,total,dx,dz,1.5,0.1,e.px);
  }
  // dónde se ve que pega: en el cuerpo, en el muro de por medio o cerca del blanco
  let ex=st.x,ey=ty,ez=st.z;
  if(!pega){const s=humRR(0.5,1.6)*(d/25+0.4),a=humRR(0,6.283);ex+=Math.cos(a)*s;ez+=Math.sin(a)*s;ey+=humRR(-0.8,0.9);}
  if(tap){const L=Math.hypot(ex-e.x,ey-oy,ez-e.z)||1,t=rayoMuro(e.x,oy,e.z,(ex-e.x)/L,(ey-oy)/L,(ez-e.z)/L,L);ex=e.x+(ex-e.x)*t/L;ey=oy+(ey-oy)*t/L;ez=e.z+(ez-e.z)*t/L;}
  ZA.disparo(e,red2(ex),red2(ey),red2(ez),h.arma,pega?1:0);
  emitNoise(e.x,e.z,h.arma==="cerrojo"?70:50,"shot");
  e.zm.atk=0.3;h.tiroT=T;
  return true;
}
// voz y radio: lo que se oye cuando se hablan (no más de una cada 2,5 s por grupo)
function humVoz(e,tipo,T){
  if(!e||!e.hu)return;const g=e.hu.g;if(T-g.vozT<2.5&&tipo!=="contacto")return;g.vozT=T;
  ZA.voz(e,tipo);
}

/* ================= Cobertura ================= */
// el mejor lugar cerca de e para pelear contra el blanco st: escondido agachado, y que al pararse lo vea
function humCubre(e,h,st,modo){
  const n=navDe(h.ci),A=HU.armas[h.arma],mid=(A.ideal[0]+A.ideal[1])/2,C=COMUNIDADES[h.ci].cfg,g=h.g;
  let cx=0,cz=0,m=0;for(const q of g.vivos||[]){cx+=q.x;cz+=q.z;m++;}if(m){cx/=m;cz/=m;}else{cx=e.x;cz=e.z;}
  const eje=Math.atan2(cz-st.z,cx-st.x);
  let best=null,bk=-1e9;
  const prueba=(x,z,extra)=>{
    const c=navCerca(n,x,z,1);if(c<0)return;const p=navP(n,c),y=groundYAt(p.x,p.z);
    if(Math.hypot(p.x-C.x,p.z-C.z)>HN_R-8)return;
    const dT=Math.hypot(p.x-st.x,p.z-st.z);if(dT<4)return;
    const bajo=tapado(st.x,st.y+1.5,st.z,p.x,y+0.95,p.z),alto=!tapado(p.x,y+1.5,p.z,st.x,st.y+1.2,st.z);
    if(!bajo&&!alto)return;
    let k=(bajo?4:0)+(alto?3:-2.5)-Math.abs(dT-mid)/mid*3-Math.hypot(p.x-e.x,p.z-e.z)*0.12+extra;
    for(const q of g.vivos||[])if(q!==e&&q.hu&&q.hu.cub&&Math.hypot(q.hu.cub.x-p.x,q.hu.cub.z-p.z)<3.5)k-=4;
    if(h.veta&&Math.hypot(h.veta.x-p.x,h.veta.z-p.z)<2.5)k-=10; // ahí se trabó la otra vez
    if(modo==="flanco"){let a=Math.abs(Math.atan2(p.z-st.z,p.x-st.x)-eje);if(a>Math.PI)a=6.283-a;k+=clamp(a-0.7,0,1.7)*3;}
    if(modo==="repliega")k+=dT*0.18-Math.hypot(p.x-C.x,p.z-C.z)*0.05;
    if(k>bk){bk=k;best={x:p.x,z:p.z};}
  };
  for(let i=0;i<20;i++){const a=i/20*6.283,r=[4,7,11,15][i%4]*(modo==="repliega"?1.4:1);prueba(e.x+Math.cos(a)*r,e.z+Math.sin(a)*r,0);}
  if(modo==="flanco")for(const s of [-1,1])for(const da of [1.2,1.6]){const a=eje+s*da;prueba(st.x+Math.cos(a)*mid,st.z+Math.sin(a)*mid,1);}
  if(h.s.puesto&&h.g.tipo==="guardia")prueba(h.s.puesto.x,h.s.puesto.z,h.s.puesto.saco?2.5:1); // su parapeto, si sirve
  return best;
}

/* ================= Movimiento ================= */
function humIr(e,h,x,z,vel,dt,T){
  const n=navDe(h.ci);
  if(!h.ruta||!h.meta||Math.hypot(h.meta.x-x,h.meta.z-z)>1.5||T>h.rutaT){h.meta={x,z};h.ruta=navRuta(n,e.x,e.z,x,z)||[{x,z}];h.rutaT=T+4;}
  while(h.ruta.length){ // suelta el punto al llegar; el de una esquina, solo si desde aquí ya se ve el siguiente
    const d0=Math.hypot(h.ruta[0].x-e.x,h.ruta[0].z-e.z);
    if(h.ruta.length===1?d0<0.6:d0<0.45||d0<1.3&&navLinea(n,e.x,e.z,h.ruta[1].x,h.ruta[1].z))h.ruta.shift();else break;}
  const p=h.ruta[0];
  if(!p){h.vx=h.vz=0;return true;}
  const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||1;
  const v=h.ruta.length===1?Math.min(vel,d*2.5):vel;
  h.vx=dx/d*v;h.vz=dz/d*v;
  // roza una esquina o un saco: gira un poco el paso hacia donde sí se puede
  if(v>0.3){const pa=0.25;if(eOverlap(e,e.x+h.vx/v*pa,e.z+h.vz/v*pa)){
    for(const a of [0.5,-0.5,1,-1,1.4,-1.4]){const c=Math.cos(a),s=Math.sin(a),ux=(dx*c-dz*s)/d,uz=(dx*s+dz*c)/d;
      if(!eOverlap(e,e.x+ux*pa,e.z+uz*pa)){h.vx=ux*v;h.vz=uz*v;break;}}}}
  // trabado: recalcula
  if(T>h.trabaT){if(Math.hypot(e.x-h.tx,e.z-h.tz)<0.4&&v>0.5){h.ruta=null;h.atasco=(h.atasco||0)+1;}else h.atasco=0;h.tx=e.x;h.tz=e.z;h.trabaT=T+1.2;}
  return false;
}
function humMirarA(e,x,z,dt){const r=Math.atan2(-(x-e.x),-(z-e.z));let d=r-e.g.rotation.y;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;e.g.rotation.y+=d*Math.min(1,8*dt);}

/* ================= El que piensa ================= */
function humanoPiensa(e,dt){
  const h=e.hu;if(!h.g){h.vx=h.vz=0;return;} // en el navegador
  const W=humW(),T=W.t,g=h.g,C=COMUNIDADES[h.ci].cfg,V=HU.vel;
  e.flash-=dt;e.cool-=dt;
  h.vx=h.vz=0;let mov=false;
  // percibe cada 0,25 s; el ruido de un tiro o de una pelea lo hace venir
  if(T>h.mirT){
    h.mirT=T+0.25+simRnd()*0.08;
    const o=humMira(e,h);
    if(o){h.veT=T;h.visto=o;humContacto(e,h,o,T);}
    else if(g.est==="calma"||g.est==="alerta")for(const N of NOISES){if(Math.hypot(N.x-e.x,N.z-e.z)<N.r*HU.oido){g.est="alerta";g.ult={x:N.x,y:e.y,z:N.z};g.ultT=T;break;}}
    if(h.visto&&!humVivo(h.visto))h.visto=null;
    if(g.obj&&!humVivo(g.obj)){g.obj=null;if(g.est==="combate"){g.est="alerta";g.ultT=T-10;}}
  }
  // le dispararon cerca: se agacha y apunta peor un rato
  for(const N of NOISES)if(N.type==="shot"&&Math.hypot(N.x-e.x,N.z-e.z)<N.r&&g.est==="combate"&&N!==h.ruidoVisto){h.ruidoVisto=N;if(Math.hypot(N.x-e.x,N.z-e.z)>3)h.supr=Math.max(h.supr,T+0.6);}
  const herido=e.hp<e.max*HU.retirada;
  if(g.est==="combate"&&g.obj){
    const o=g.obj,st=humSt(o),d=Math.hypot(st.x-e.x,st.z-e.z),veo=T-h.veT<0.4&&h.visto===o;
    // un infectado encima: retrocede disparando
    if(!o.st&&d<4.5){
      const ux=(e.x-st.x)/(d||1),uz=(e.z-st.z)/(d||1);
      if(navLibre(navDe(h.ci),e.x+ux*1.2,e.z+uz*1.2)){h.vx=ux*V.cauto;h.vz=uz*V.cauto;mov=true;}
      h.agacha=false;humDispara(e,h,o,T,true);
    }else{
      if(herido&&!h.curado&&h.mo!=="repliega"&&h.mo!=="cura"){h.mo="repliega";h.cub=humCubre(e,h,st,"repliega");humVoz(e,"herido",T);}
      if(g.perdidos>=Math.ceil(g.n*0.6)&&g.tipo==="patrulla"&&!g.vuelve){g.vuelve=true;humVoz(e,"repliegue",T);}
      if(g.vuelve&&h.mo!=="cura"){h.cub=null;h.mo="vuelve";}
      switch(h.mo){
        case "vuelve":{ // al refugio: pelea desde los puestos
          const p=COMUNIDADES[h.ci].puestos[h.s.i%Math.max(1,COMUNIDADES[h.ci].puestos.length)]||C;
          mov=!humIr(e,h,p.x+1.5*Math.cos(h.s.i),p.z+1.5*Math.sin(h.s.i),V.corre,dt,T);
          if(veo&&!mov)humDispara(e,h,o,T,false);
          if(!mov&&Math.hypot(e.x-C.x,e.z-C.z)<C.r*1.4){h.mo="cubre";h.cub={x:e.x,z:e.z};h.fT=T+1;}
          break;}
        case "repliega":
          if(!h.cub)h.cub=humCubre(e,h,st,"repliega")||{x:C.x,z:C.z};
          mov=!humIr(e,h,h.cub.x,h.cub.z,V.corre,dt,T);
          if(!mov){h.mo="cura";h.fT=T+humRR(6,10);}
          break;
        case "cura":
          h.agacha=true;e.hp=Math.min(e.max,e.hp+e.max*HU.cura*dt);
          if(veo&&!tapado(e.x,e.y+1.05,e.z,st.x,st.y+1.2,st.z))humDispara(e,h,o,T,false); // lo encontraron: se defiende
          if(T>h.fT||e.hp>e.max*0.75){h.curado=e.hp<e.max*0.6;h.mo=null;h.cub=null;}
          break;
        case "ir":
          h.agacha=false;
          mov=!humIr(e,h,h.cub.x,h.cub.z,V.corre,dt,T);
          if(veo&&h.arma!=="cerrojo"&&h.arma!=="bombeo")humDispara(e,h,o,T,true);
          if(h.atasco>2){h.veta={x:h.cub.x,z:h.cub.z};h.cub={x:e.x,z:e.z};}
          if(!mov||h.atasco>2){h.mo="cubre";h.fT=T+humRR(0.6,1.4);h.atasco=0;g.mueven=Math.max(0,(g.mueven||1)-1);}
          break;
        case "cubre":
          h.agacha=true;
          if(h.balas<HU.armas[h.arma].cargador*0.4&&h.recT<T){h.balas=0;humDispara(e,h,o,T,false);} // recarga escondido
          if(T>h.fT&&h.recT<T){h.mo="asoma";h.fT=T+humRR(1.3,3)*(h.arma==="cerrojo"?1.6:1);}
          if(!tapado(st.x,st.y+1.5,st.z,e.x,e.y+0.95,e.z)&&d<45){h.mo=null;} // lo están viendo aunque esté agachado: se mueve
          break;
        case "asoma":
          h.agacha=false;
          if(veo)humDispara(e,h,o,T,false);
          else humMirarA(e,g.ult.x,g.ult.z,dt);
          if(T>h.fT){h.ciclos=(h.ciclos||0)+1;h.mo=h.ciclos>=h.maxC||T-h.veT>3?null:"cubre";h.fT=T+humRR(0.8,2);}
          break;
        default:{ // elige dónde ir; no se mueven más de la mitad a la vez
          const quieren=g.n>2?Math.ceil((g.vivos||[]).length/2):9;
          if((g.mueven||0)>=quieren&&h.cub){h.mo="asoma";h.fT=T+humRR(0.8,1.6);break;}
          const modo=h.rol==="flanco"&&g.vivos&&g.vivos.length>2?"flanco":"fuego";
          let c;
          if(T-h.veT>5&&(h.rol==="lider"||h.rol==="flanco")){ // lo perdieron: el líder y un flanqueador van a ver, sin pararse encima
            const dx=e.x-g.ult.x,dz=e.z-g.ult.z,L=Math.hypot(dx,dz)||1,q=Math.min(L,7);c={x:g.ult.x+dx/L*q,z:g.ult.z+dz/L*q};
          }else c=humCubre(e,h,st,modo);
          h.ciclos=0;h.maxC=Math.round(humRR(2,4));
          if(c){h.cub=c;h.mo="ir";g.mueven=(g.mueven||0)+1;if(modo==="flanco"&&simRnd()<0.6)humVoz(e,"flanco",T);}
          else{h.mo="asoma";h.fT=T+1.5;}
        }
      }
      if(!mov&&h.mo!=="asoma"&&veo)humMirarA(e,st.x,st.z,dt);
    }
    e.prov=1;
  }else{
    h.agacha=false;h.mo=null;h.cub=null;h.curado=false;
    const com=comActua(e,h,dt,T);
    if(com!==null){mov=com;e.prov=0;} // levanta a un caído o mira a quien no va a atacar (comunidades.js)
    else if(g.est==="busca"||g.est==="alerta"){
      if(g.radio&&T<g.radio){/* recibiendo la radio */}
      else if(g.ult){
        const lider=h.rol==="lider"||h.rol==="flanco"||g.tipo==="patrulla",o=HUM_FORM[h.s.i%HUM_FORM.length];
        if(lider){mov=!humIr(e,h,g.ult.x+o[0]*1.4,g.ult.z+o[1]*0.6,g.corre?V.corre:V.cauto,dt,T);if(!mov)humMirarA(e,g.ult.x+Math.sin(T*0.7+h.s.i)*20,g.ult.z+Math.cos(T*0.7)*20,dt);}
        else if(h.s.puesto)humMirarA(e,g.ult.x,g.ult.z,dt);
      }
      e.prov=0.5;
    }else{
      e.prov=0;g.vuelve=false;
      if(h.s.puesto){ // guardia: a su puesto, mirando hacia afuera
        const p=h.s.puesto;mov=!humIr(e,h,p.x,p.z,V.camina,dt,T);
        if(!mov){const f=humAfuera(p.f)+Math.sin(T*0.25+h.s.i*1.7)*0.65;let df=f-e.g.rotation.y;while(df>Math.PI)df-=6.283;while(df<-Math.PI)df+=6.283;e.g.rotation.y+=df*Math.min(1,1.5*dt);}
      }else if(g.ruta){ // patrulla: el líder sigue la ronda; los demás, la cuña
        const lider=humVivoDe(g);
        if(lider===e){
          if(T<g.pausa){humMirarA(e,e.x+Math.sin(T*0.5)*10,e.z+Math.cos(T*0.5)*10,dt);}
          else{const p=g.ruta[g.wp%g.ruta.length];if(humIr(e,h,p.x,p.z,V.camina,dt,T)||h.atasco>3){g.wp++;g.pausa=T+humRR(2.5,6);h.atasco=0;}else mov=true;}
        }else if(lider){
          const r=lider.g.rotation.y,fx=-Math.sin(r),fz=-Math.cos(r),o=HUM_FORM[Math.min(Math.max(1,g.vivos.indexOf(e)),HUM_FORM.length-1)];
          const x=lider.x-fz*o[0]+fx*o[1],z=lider.z+fx*o[0]+fz*o[1],dd=Math.hypot(x-e.x,z-e.z);
          if(dd>1.6){mov=!humIr(e,h,x,z,dd>7?V.cauto:V.camina*1.08,dt,T);}
          else humMirarA(e,e.x+fx*10+Math.sin(T*0.4+h.s.i)*6*fz,e.z+fz*10-Math.sin(T*0.4+h.s.i)*6*fx,dt);
        }
      }
    }
  }
  // un paso del cuerpo
  e.vx=h.vx+e.kx;e.vz=h.vz+e.kz;e.kx*=Math.max(0,1-7*dt);e.kz*=Math.max(0,1-7*dt);
  if(e.stun>0){e.stun-=dt;e.vx=e.kx;e.vz=e.kz;}
  moveEnemy(e,dt);
  const v=Math.hypot(h.vx,h.vz);
  if(v>0.3&&!(g.est==="combate"&&T-h.veT<0.6))humMirarA(e,e.x+h.vx,e.z+h.vz,dt);
  e.g.position.set(e.x,e.y,e.z);
  e.h=h.agacha?1.2:1.8;
  e.agacha=h.agacha;e.apunta=g.est==="combate"?v<3.2||T-h.veT<0.6&&h.arma!=="cerrojo"&&h.arma!=="bombeo":!!h.comAp; // corriendo sin ver a nadie, el arma baja
  if(e.zm)zAnimate(e,dt,v);
  const s=e.px.st;s.x=e.x;s.y=e.y;s.z=e.z;s.vx=e.vx;s.vz=e.vz;s.hp=e.hp;s.sigilo=h.agacha;
  if(!SIN_DIBUJO)dibujarEnemigo(e);
}

/* ================= Tabla JEFX ================= */
function humanoModeloDatos(){const g=new THREE.Group();g.rotation.order="YXZ";return {g,v:"humano",jx:"humano",atk:0,J:{},legs:[],arms:[]};}
function humanoPrepara(e){
  const [ci,arma,cuerpo,tipo]=String(e.name||"0|fusil|osvaldo").split("|"),vet=tipo==="v",lvMul=1+HU.vidaPorNivel*(e.lvl-1);
  Object.assign(e,{jx:"humano",r:0.38,h:1.8,blanco:0.42,kbRes:0.35,xpMul:2.2*(vet?NOC.escuadron.xp:1),announced:true,vision:HU.vision,fov:HU.fov,speed:HU.vel.corre,name:e.name});
  e.hp=e.max=Math.round(HU.vida*lvMul*(vet?NOC.escuadron.vida:1));
  e.hu={vet,heri:tipo==="h",ci:+ci||0,arma:HU.armas[arma]?arma:"fusil",cuerpo:esGente(cuerpo)?cuerpo:"osvaldo",c:null,s:null,g:null,rol:"fuego",
    mo:null,cub:null,ruta:null,meta:null,rutaT:0,trabaT:0,tx:e.x,tz:e.z,vx:0,vz:0,mirT:0,veT:-99,visto:null,reac:0,sig:0,raf:0,pausa:0,
    balas:(HU.armas[arma]||HU.armas.fusil).cargador,recT:0,supr:0,agacha:false,fT:0,ciclos:0,maxC:3,tiroT:-9};
  e.px={id:-(1e6+e.id),npc:true,humano:e,st:{x:e.x,y:e.y,z:e.z,vx:0,vz:0,vy:0,hp:e.hp,invuln:0,dashT:0,sigilo:false,pm:false}};
}
function humanoGolpe(e,dmg,kb,zona,j){
  const h=e.hu,W=humW();
  if(zona===1)dmg*=CONFIG.combate.cabeza||2;
  if(h&&h.g&&j){
    const G=COMUNIDADES[h.ci].cfg.golpeado;if(j.st&&!j.npc){if(G)G(e,j);if(!comGolpe(e,dmg,j))return dmg;} // un roce de alguien conocido: no responden
    h.supr=W.t+1.6;
    if(humVivo(j)&&(h.g.est!=="combate"||!h.g.obj||!humVivo(h.g.obj)))humContacto(e,h,j,W.t); // le dispararon: sabe de dónde
    else if(j===h.g.obj){h.g.ultT=W.t;const s=humSt(j);h.g.ult={x:s.x,y:s.y,z:s.z};}
    if(h.mo==="asoma")h.mo="cubre",h.fT=W.t+humRR(0.8,1.6);
  }
  return dmg;
}
// ¿el rayo pasa por la cabeza? 1 = cabeza
function humanoApunta(e,ox,oy,oz,dx,dy,dz){
  const A=dx*dx+dz*dz,cx=ox-e.x,cz=oz-e.z,t=A>1e-9?-(cx*dx+cz*dz)/A:0,y=oy+dy*Math.max(0,t);
  return y>e.y+e.h*0.82*(CONFIG.contextura[e.hu?.cuerpo]?.alto||1)?1:0; // la cabeza de un alto está más arriba
}
Object.assign(JEFX.humano={},{comun:true,prepara:humanoPrepara,piensa:humanoPiensa,golpe:humanoGolpe,apunta:humanoApunta,parte:()=>0,noche:humanosNoche,
  modelo:()=>humanoModeloDatos(),oculto:()=>false,pruebaEn:null,
  // las de dibujo las pone humanos-vista.js; en el servidor no hacen nada
  anima(){},impacto:()=>"hit",cae(){},caidos(){},borra(){},probar(){}});
// tiros y voces: el servidor los anota (ZA_RED) y cada navegador los repite; aquí, sin dibujo
if(!ZA.disparo)ZA.disparo=()=>{};
if(!ZA.voz)ZA.voz=()=>{};
