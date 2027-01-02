/* Metrorunners · js/juego/pesadillas-ruta.js — por dónde caminan las Pesadillas: si la línea recta está libre van derecho; si no, buscan camino alrededor
   de muros, rejas y esquinas (A* en celdas de 0,4 m, solo lo que haga falta mirar). Si no hay por dónde, acechan cerca en vez de empujar la pared.
   Cada paso se calculan pocas rutas (RUT.porPaso) y una búsqueda larga sigue en el paso siguiente, para no cargar al servidor. También la usan los jefes (ariCamina). Corre igual solo y en el servidor. En altura (un techo, una losa) la ruta sabe qué se pisa en cada celda: no se sale del borde si la caída es mucha, salta huecos hasta otro techo y, si la presa quedó
   abajo, la que sabe se descuelga por la fachada (CONFIG.cuerpos). Script clásico: va después de pesadillas.js. */
"use strict";
const RUT={c:0.4,R:110,max:30000,pasea:3000,vuelta:20,porPaso:2,ms:4,tope:4,fichas:2,gasto:0,viejo:0,cel:new Map(),en:null,pide:null,turno:null,reloj:0,quieta:6,fin:0}; // en: la búsqueda larga que sigue en el próximo paso · R: celdas a cada lado · max: celdas que revisa una ruta · pasea: las que revisa quien solo da una vuelta por su nido (rutCorta: meta a menos de "vuelta" m; si está encerrada, miraba las 30.000 para nada y le quitaba el turno a la que caza) · viejo: cada 8 s olvida las celdas (las puertas cambian)
RUT.N=RUT.R*2+1;RUT.g=new Float32Array(RUT.N*RUT.N);RUT.f=new Int32Array(RUT.N*RUT.N);RUT.s=new Uint32Array(RUT.N*RUT.N);RUT.k=0;RUT.hf=new Float32Array(RUT.max*8+9);RUT.hk=new Int32Array(RUT.max*8+9);
const RUT_V=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function pesRutaPaso(dt){RUT.tope=RUT.ms*clamp(dt*30,0.25,1); // con más cuadros por segundo, menos tiempo en cada uno
  RUT.fichas=RUT.porPaso;RUT.gasto=0;RUT.reloj+=dt;if((RUT.viejo+=dt)>8){RUT.viejo=0;RUT.cel.clear();}
  const q=RUT.en;if(q){if(q.w===redMundo)rutSigue(q);else if(++q.n>120)RUT.en=null;} // la sala que la pidió ya no corre: se suelta
  const p=RUT.pide;if(p&&!RUT.en&&RUT.gasto<RUT.tope){if(p.w===redMundo){RUT.pide=null;RUT.fichas--;rutSigue(p);}else if(++p.n>120)RUT.pide=null;}
  const t=RUT.turno;if(t&&!RUT.en&&RUT.gasto<RUT.tope){if(t.w===redMundo){RUT.turno=null;if(t.e.hp>0&&t.e.enSuelo!==false&&enemies.includes(t.e))rutParte(t.e,t.R,t.x,t.z);}else if(++t.n>120)RUT.turno=null;}}
// la búsqueda está ocupada: queda anotada la que lleva más rato esperando, y la que caza pasa antes que la que pasea.
// Sin turno la tomaba cualquiera, y con el computador cargado la mitad de una oleada se quedaba parada donde nació
const rutPasea=e=>!!e.pes&&!(e.prov>0)&&!(e.alert>0)&&!e.ret;
// va a un punto cualquiera cerca de su nido (wander); los que van lejos (una manada, una ronda) o tras un ruido, un perro o una misión buscan entero
const rutCorta=(e,x,z)=>rutPasea(e)&&e.state==="wander"&&x===e.tx&&z===e.tz&&!(e.perT>0)&&Math.hypot(x-e.x,z-e.z)<RUT.vuelta;
function rutTurno(e,R,x,z){
  if(R.pidio===undefined)R.pidio=RUT.reloj;const va=rutPasea(e)?1:0,t=RUT.turno;
  if(!t||t.e===e||va<t.va||va===t.va&&R.pidio<t.R.pidio)RUT.turno={e,R,x,z,va,w:redMundo,n:0};
}
// mientras espera: si otra igual va hacia la misma presa y desde aquí se llega derecho a su camino, la sigue
function rutSigueA(e,R,x,z){
  if(!(e.prov>0)||!e.pes||e.evita||rutArriba(e))return false;
  for(const o of enemies){
    const q=o!==e&&o.jx===e.jx&&o.prov>0&&o.r>=e.r&&o.pes&&o.pes.R;if(!q||!q.L||!q.L.length||q.tope||Math.hypot(q.x-x,q.z-z)>1||Math.hypot(o.x-e.x,o.z-e.z)>14||rutArriba(o))continue;
    for(let i=Math.min(q.L.length,4)-1;i>=0;i--)if(pesRecta(e,e.x,e.z,q.L[i][0],q.L[i][1])){R.L=q.L.slice(i);R.tope=false;R.vence=2.5;R.x=q.x;R.z=q.z;R.corta=false;R.pidio=undefined;if(RUT.turno&&RUT.turno.e===e)RUT.turno=null;return true;}
  }
  return false;
}
function rutParte(e,R,x,z){RUT.fichas--;R.pidio=undefined;R.x=x;R.z=z;R.corta=rutCorta(e,x,z);rutSigue({e,R,w:redMundo,n:0,it:rutBusca(e,x,z)});}
// el que huye pide la suya aparte y va primero: si no, con muchas criaturas cerca ellas se gastan todas las rutas del paso y nunca le toca. R: {L,busca}
function rutPide(e,x,z,R){R.busca=true;RUT.pide={e,R,w:redMundo,n:0,it:(function*(){const v=yield*rutTraza(e,x,z);R.busca=false;return v;})()};}
// avanza una búsqueda sin pasarse del tiempo del paso; si no alcanza, queda para el siguiente
// si con su ancho no hay por dónde y la presa está cerca, prueba de lado (PES.angosto). Antes, cualquier pieza con puerta de una hoja era un refugio perfecto
function* rutBusca(e,x,z){
  const v=yield*rutTraza(e,x,z),Q=PES.angosto;if(!v||v.llega||!e.pes||!e.pes.k||e.prov<=0||e.r<=Q.r||rutArriba(e)||!Q.cuales.includes(e.pes.k)||Math.hypot(x-e.x,z-e.z)>Q.desde)return v;
  const w=yield*rutTraza(Object.create(e,{r:{value:Q.r}}),x,z);if(!w||!w.llega||e.hp<=0)return v;
  e.pes.ancho||(e.pes.ancho=e.r);e.pes.flacaT=Q.dura;e.r=Q.r;return w;
}
// pasó la puerta: vuelve a su ancho apenas cabe
function rutEnsancha(e,dt){
  const a=e.pes;if((a.flacaT-=dt)>0)return;
  if(eOverlap(Object.create(e,{r:{value:a.ancho}}),e.x,e.z)){a.flacaT=0.3;return;}
  e.r=a.ancho;a.ancho=0;if(a.R){a.R.L=null;a.R.t=0;}
}
function rutSigue(q){
  const t0=performance.now();RUT.fin=t0+RUT.tope-RUT.gasto;const r=q.it.next();RUT.gasto+=performance.now()-t0;q.n=0;
  if(!r.done){RUT.en=q;return;}
  RUT.en=null;const {e,R}=q,v=r.value;if(e.hp<=0)return;
  if(v){R.L=v.L;R.tope=!v.llega;R.vence=v.llega?2.5:5;}else{R.L=null;if(!rutJefe(e))pesLibra(e,eOverlap(e,e.x,e.z)?4:0.6);}
}
const rutJefe=e=>!e.pes;
// los jefes chocan con su propia regla, redonda (ariTopa); los demás, con eOverlap
// cajas que pueden tapar un trozo de 4 × 4 m: se buscan una vez y sirven para sus 100 celdas
function rutCajas(e,M,ix,iz){
  const cx=Math.floor(ix/10),cz=Math.floor(iz/10),k=-1-((cx+2048)*4096+cz+2048);let L=M.get(k);if(L)return L;
  const r=e.r+0.2,x0=cx*10*RUT.c-r,x1=(cx+1)*10*RUT.c+r,z0=cz*10*RUT.c-r,z1=(cz+1)*10*RUT.c+r,pisa=e.pisa??ARI.pisa;L=[];
  for(const b of qMob(x0,x1,z0,z1))if(b.tag!=="f"&&b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1&&(!rutJefe(e)||b.y1>pisa&&b.y0<e.h))L.push(b);
  M.set(k,L);return L;
}
// ¿anda arriba de algo? (los pisos de la torre médica no: tienen su propia regla)
const rutArriba=e=>!!e.pes&&e.y>1.2&&!(e.y>9&&MAIPU_REAL_ON&&ptSuelo(e.x,e.z,e.y)!==null);
const rutTipo=e=>(e.jx||e.variant)+e.r+(e.y>1.2?"@"+Math.round(e.y):e.y<-1.5?"s"+Math.round(e.y/2):""); // bajo tierra, otras celdas: si no, valían las que miró una igual en la calle, justo encima
// 0 libre · 1 puerta cerrada (la echa abajo si está cazando) · 2 tapado · 3 hueco: en altura, una caída más larga de lo que se tira
function pesCelda(e,M,ix,iz){
  const k=(ix+8192)*16384+iz+8192;let v=M.get(k);if(v!==undefined)return v;
  const x=(ix+0.5)*RUT.c,z=(iz+0.5)*RUT.c,r=e.r+0.03,C=cuerpoClase(e);let y=null;v=0;
  if(M.alt){y=cuerpoSuelo(x,z,M.y,cuerpoPie(e),C.paso*3);M.alt.set(k,y);if(y<M.y-C.baja){M.set(k,3);return 3;}}
  if((x<WX0+4||x>WX1-4||z<WZ0+4||z>WZ1-4)&&!enTunel(x,z))v=2;
  else if(rutJefe(e)){
    if(x<WX0+7||x>WX1-7||z<WZ0+7||z>WZ1-7||ariPozo(e,x,z))v=2;
    else{const q=(e.r+0.05)**2;for(const b of rutCajas(e,M,ix,iz)){const dx=x-clamp(x,b.x0,b.x1),dz=z-clamp(z,b.z0,b.z1);if(dx*dx+dz*dz<q){v=2;break;}}}
  }
  else if(!M.alt&&e.y>9&&(y=groundYAt(x,z,e.y))<9)v=2; // no salirse del piso de la torre
  else{
    const L=rutCajas(e,M,ix,iz);v=rutCabe(e,L,x,z);
    if(v===2&&L.length&&!M.alt)for(const [a,b] of RUT_LADO){ // una puerta más angosta que la celda: si en ese sentido ninguna vecina cabe, se prueba corrido
      if(rutCabe(e,L,x+a,z+b)<2&&rutCabe(e,L,x+a*2.86,z+b*2.86)===2&&rutCabe(e,L,x-a*2.86,z-b*2.86)===2){v=rutCabe(e,L,x+a,z+b);(M.corre||(M.corre=new Map())).set(k,[a,b]);break;}
    }
  }
  M.set(k,v);return v;
}
// ¿cabe parada en (x,z)? 0 sí · 1 hay una puerta cerrada · 2 no
const RUT_LADO=[[0.14,0],[-0.14,0],[0,0.14],[0,-0.14]]; // 2,86 veces esto es una celda
function rutCabe(e,L,x,z){
  const r=e.r+0.03,p=cuerpoClase(e).paso-0.08;let y=null,v=0;
  for(const b of L){if(!(x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1))continue;if(y===null)y=groundYAt(x,z,e.y);if(!(y+e.h>b.y0+0.25&&y+p<b.y1))continue;if(b.pu)v=1;else return 2;}
  return v;
}
// ¿cabe caminando derecho de (x0,z0) a (x1,z1)? Exacto: el tramo contra cada caja agrandada por su radio
function pesRecta(e,x0,z0,x1,z1){
  const dx=x1-x0,dz=z1-z0,r=e.r-0.01,paso=cuerpoClase(e).paso-0.08; // la ruta no cuenta con escalones justos
  if(rutJefe(e)){const n=Math.ceil(Math.hypot(dx,dz)/0.3);for(let i=1;i<=n;i++)if(ariTopa(e,x0+dx*i/n,z0+dz*i/n))return false;return true;}
  for(const b of qMob(Math.min(x0,x1)-r,Math.max(x0,x1)+r,Math.min(z0,z1)-r,Math.max(z0,z1)+r)){
    if(b.tag==="f"||e.y+e.h<=b.y0+0.25||e.y+paso>=b.y1||b.pu&&e.prov>0)continue;
    let a=0,c=1;
    if(Math.abs(dx)<1e-6){if(x0<=b.x0-r||x0>=b.x1+r)continue;}else{let p=(b.x0-r-x0)/dx,q=(b.x1+r-x0)/dx;if(p>q)[p,q]=[q,p];a=Math.max(a,p);c=Math.min(c,q);}
    if(Math.abs(dz)<1e-6){if(z0<=b.z0-r||z0>=b.z1+r)continue;}else{let p=(b.z0-r-z0)/dz,q=(b.z1+r-z0)/dz;if(p>q)[p,q]=[q,p];a=Math.max(a,p);c=Math.min(c,q);}
    if(a<c)return false;
  }
  if(rutArriba(e)){ // sin salirse del borde
    const n=Math.ceil(Math.hypot(dx,dz)/0.5),k=cuerpoPie(e),C=e.cc;let y=e.y;
    for(let i=1;i<=n;i++){const s=cuerpoSuelo(x0+dx*i/n,z0+dz*i/n,y,k,C.paso);if(s<y-C.baja)return false;y=s;}
  }
  return true;
}
// ¿llega derecho hasta alcanzar lo que está en (x,z)? La presa puede estar pegada a un muro donde el cuerpo no cabe: basta quedar al lado y sin pared de por medio
function pesDerecho(e,x,z){
  const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz)||1,l=Math.min(d,30),k=Math.max(0,d>30?l:d-e.r-0.55)/d;
  return pesRecta(e,e.x,e.z,e.x+dx*k,e.z+dz*k)&&(d>30||!tapado(e.x+dx*k,e.y+0.9,e.z+dz*k,x,e.y+0.9,z));
}
// camino a (x,z): quiebres [[x,z]...] y si llega. El borde de la ventana cuenta como salida cuando la meta queda más lejos
// De una vez y con tablas propias: puede haber una búsqueda larga a medias (RUT.en) y compartirlas la dejaría dando vueltas para siempre
let RUT_YA=null;
function pesTraza(e,x,z,tope=0){ // tope: celdas que revisa a lo más
  const n=RUT.N*RUT.N,m=RUT.max*8+9,{g,f,s,k,hf,hk,fin}=RUT;RUT_YA||(RUT_YA={g:new Float32Array(n),f:new Int32Array(n),s:new Uint32Array(n),k:0,hf:new Float32Array(m),hk:new Int32Array(m)});
  const max=RUT.max;Object.assign(RUT,RUT_YA,{fin:Infinity,max:tope||max});
  try{return rutTraza(e,x,z).next().value;}finally{RUT_YA.k=RUT.k;Object.assign(RUT,{g,f,s,k,hf,hk,fin,max});}
}
function* rutTraza(e,x,z){
  const {c,R,N,g:G,f:F,s:S}=RUT,tipo=rutTipo(e);let M=RUT.cel.get(tipo);if(!M)RUT.cel.set(tipo,M=rutMapa(e));const alt=M.alt,CC=cuerpoClase(e),ev=e.evita; // evita: a quién rodea sin acercarse (pesadillas-tactica.js)
  const ox=Math.floor(e.x/c)-R,oz=Math.floor(e.z/c)-R,gi=Math.floor(x/c)-ox,gj=Math.floor(z/c)-oz,fuera=gi<0||gj<0||gi>=N||gj>=N,pu=e.prov>0,al=Math.max(4,Math.ceil((e.r+1.2)/c)); // al: a cuántas celdas de una presa arrimada al muro se da por llegado
  const cel=(i,j)=>{const v=pesCelda(e,M,ox+i,oz+j);return v===1&&!pu?2:v;},px=i=>(ox+i+0.5)*c,pz=j=>(oz+j+0.5)*c;
  const metaTapada=!fuera&&cel(gi,gj)>=2,heur=(i,j)=>{const a=Math.abs(i-gi),b=Math.abs(j-gj);return Math.max(a,b)+0.414*Math.min(a,b);};
  const llega=(i,j)=>fuera?!i||!j||i===N-1||j===N-1:metaTapada?Math.abs(i-gi)<=al&&Math.abs(j-gj)<=al&&!tapado(px(i),e.y+0.9,pz(j),x,e.y+0.9,z):i===gi&&j===gj;
  let si=R,sj=R;
  if(cel(R,R)>=2){let m=9;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const d=Math.hypot(i,j);if(d<m&&cel(R+i,R+j)<2&&pesRecta(e,e.x,e.z,px(R+i),pz(R+j))){m=d;si=R+i;sj=R+j;}}if(m===9)return null;}
  const st=++RUT.k*2,A=RUT.hf,K=RUT.hk;let hn=0; // montón: A costo · K celda
  const pone=(f,k)=>{let i=hn++;while(i){const p=(i-1)>>1;if(A[p]<=f)break;A[i]=A[p];K[i]=K[p];i=p;}A[i]=f;K[i]=k;},
    saca=()=>{const r=K[0],f=A[--hn],k=K[hn];let i=0;for(;;){let a=2*i+1;if(a>=hn)break;if(a+1<hn&&A[a+1]<A[a])a++;if(A[a]>=f)break;A[i]=A[a];K[i]=K[a];i=a;}A[i]=f;K[i]=k;return r;};
  const sube=(i,j)=>alt.get((ox+i+8192)*16384+oz+j+8192),SAL=alt?new Set():null; // SAL: celdas a las que se llega de un salto
  const a0=sj*N+si;G[a0]=0;F[a0]=-1;S[a0]=st;pone(heur(si,sj),a0);let fin=-1,mej=a0,mh=heur(si,sj),n=0;const max=rutCorta(e,x,z)?Math.min(RUT.pasea,RUT.max):RUT.max;
  while(hn&&n++<max){
    if(!(n&127)&&performance.now()>RUT.fin)yield;
    const k=saca();if(S[k]===st+1)continue;S[k]=st+1;const i=k%N,j=k/N|0,h=heur(i,j);
    if(llega(i,j)){fin=k;break;}if(h<mh){mh=h;mej=k;}
    for(const [di,dj,w] of RUT_V){
      const p=i+di,q=j+dj;if(p<0||q<0||p>=N||q>=N)continue;const o=q*N+p;if(S[o]===st+1)continue;const v=cel(p,q);
      if(v===3){ // hueco: ¿hay dónde caer al otro lado?
        const y=sube(i,j);
        for(let m=2;m*w*c<=CC.salta+0.4;m++){
          const a=i+di*m,b=j+dj*m;if(a<0||b<0||a>=N||b>=N)break;const u=cel(a,b);if(u===3)continue;if(u)break;
          const o2=b*N+a,g=G[k]+w*m+5,s=sube(a,b);if(s>y+CC.paso*1.5||s<y-CC.baja||S[o2]===st+1||S[o2]===st&&G[o2]<=g)break;
          G[o2]=g;S[o2]=st;F[o2]=k;SAL.add(o2);pone(g+heur(a,b),o2);break;
        }
        continue;
      }
      if(v===2||di&&dj&&(cel(p,j)>=2||cel(i,q)>=2))continue;
      if(alt){const s=sube(p,q)-sube(i,j);if(s>CC.paso||s<-CC.baja)continue;}
      const g=G[k]+w+v*6+(ev&&(px(p)-ev.x)**2+(pz(q)-ev.z)**2<ev.r*ev.r?w*TAC_.flanco.peso:0);if(S[o]===st&&G[o]<=g)continue;G[o]=g;S[o]=st;F[o]=k;if(SAL)SAL.delete(o);pone(g+heur(p,q),o);
    }
  }
  const P=[],Q=M.corre;for(let k=fin<0?mej:fin;k>=0;k=F[k]){const i=k%N,j=k/N|0,q=Q&&Q.get((ox+i+8192)*16384+oz+j+8192);P.push(SAL&&SAL.has(k)?[px(i),pz(j),sube(i,j)]:q?[px(i)+q[0],pz(j)+q[1]]:[px(i),pz(j)]);}P.reverse(); // con tercer número: se llega saltando, a esa altura
  const L=[];let ax=e.x,az=e.z,i=0; // solo los quiebres
  while(i<P.length){let k=i;while(k+1<P.length&&P[k+1].length<3&&!tacCruza(e,ax,az,P[k+1][0],P[k+1][1])&&pesRecta(e,ax,az,P[k+1][0],P[k+1][1]))k++;L.push(P[k]);[ax,az]=P[k];i=k+1;}
  return{L,llega:fin>=0};
}
function rutMapa(e){const M=new Map();if(rutArriba(e)){M.y=Math.round(e.y*4)/4;M.alt=new Map();}return M;}
// arriba y sin camino: ¿por qué borde se descuelga hacia (x,z)? Punto afuera del borde, con calle libre abajo
function rutBorde(e,x,z){
  const g=Math.atan2(z-e.z,x-e.x),C=cuerpoClase(e),k=cuerpoPie(e);
  for(const f of [0,0.5,-0.5,1,-1,1.6,-1.6])for(let d=0.5;d<=e.r*2+2.5;d+=0.4){
    const px=e.x+Math.cos(g+f)*d,pz=e.z+Math.sin(g+f)*d,s=cuerpoSuelo(px,pz,e.y,k,C.paso);
    if(eOverlap(e,px,pz))break;if(s>=e.y-C.baja)continue;
    const ax=px+Math.cos(g+f)*(e.r+0.3),az=pz+Math.sin(g+f)*(e.r+0.3);if(!eOverlap({r:e.r,h:e.h,y:cuerpoSuelo(ax,az,s,k,C.paso),paso:C.paso},ax,az))return[ax,az];break;
  }
  return null;
}
const _rum=[0,0,0]; // x, z y si hay que llegar justo a ese punto
// a qué punto caminar ahora para terminar en (x,z). Deja en a.R.tope si no hay por dónde llegar
function pesRumbo(e,x,z,dt){
  const a=e.pes||e.ari||e.sud||e.ten||e.aho,R=a.R||(a.R={t:0,L:null,x,z,vence:0,tope:false,ace:0});_rum[0]=x;_rum[1]=z;_rum[2]=0;R.t-=dt;R.vence-=dt;
  if(e.pes&&e.enSuelo===false&&!e.air){R.vuela=true;if(R.sale){_rum[0]=R.sale[0];_rum[1]=R.sale[1];}return _rum;} // en el aire no piensa
  if(R.vuela){R.vuela=false;R.sale=null;R.L=null;R.t=0;R.tope=false;}
  if(R.sale){if((R.salT-=dt)>0){_rum[0]=R.sale[0];_rum[1]=R.sale[1];return _rum;}R.sale=null;}
  if(R.t<=0){
    R.t=0.18+(e.id%5)*0.02;
    if(!tacCruza(e,e.x,e.z,x,z)&&pesDerecho(e,x,z)){R.L=null;R.tope=false;}
    else{
      const movio=Math.hypot(R.x-x,R.z-z);
      const quiere=!R.L||R.corta&&!rutCorta(e,x,z)||R.vence<=0&&(movio>1||R.vence<-RUT.quieta)||!R.tope&&movio>1.2+Math.hypot(x-e.x,z-e.z)*0.1; // si la presa no se movió, la ruta que tiene sigue sirviendo. La de un paseo no sirve apenas algo le llama la atención
      if(quiere&&!RUT.en&&RUT.fichas>0&&RUT.gasto<RUT.tope&&!(RUT.turno&&RUT.turno.w===redMundo))rutParte(e,R,x,z);
      else{
        if(quiere&&!rutSigueA(e,R,x,z))rutTurno(e,R,x,z);
        if(R.L&&R.L.length>1&&R.L[0].length<3&&R.L[1].length<3&&!tacCruza(e,e.x,e.z,R.L[1][0],R.L[1][1])&&pesRecta(e,e.x,e.z,R.L[1][0],R.L[1][1]))R.L.shift();
      }
    }
  }
  if(!R.L)return _rum;
  for(let d;R.L.length&&(d=Math.hypot(R.L[0][0]-e.x,R.L[0][1]-e.z))<0.3;){
    const q=R.L[1];if(e.pes&&d>0.05&&q&&q.length<3&&!pesRecta(e,e.x,e.z,q[0],q[1])){_rum[0]=R.L[0][0];_rum[1]=R.L[0][1];_rum[2]=1;return _rum;} // la esquina todavía estorba: hay que pisar el quiebre justo
    R.L.shift();if(!R.L.length&&!R.tope){R.L=null;R.t=0;return _rum;}}
  if(R.L.length&&R.L[0].length>2){const q=R.L[0];cuerpoSalta(e,q[0],q[1],q[2],PES_T[e.pes.k].vel);R.sale=q;R.vuela=true;_rum[0]=q[0];_rum[1]=q[1];return _rum;}
  if(!R.L.length&&e.pes&&cuerpoClase(e).baja_&&rutArriba(e)&&e.prov>0){const q=rutBorde(e,x,z);if(q){R.sale=q;R.salT=2.5;e.descuelga=true;_rum[0]=q[0];_rum[1]=q[1];return _rum;}}
  if(!R.L.length&&!e.pes)return _rum; // un jefe sin paso empuja hacia la presa: su propia IA decide saltar, golpear o volver
  if(!R.L.length){ // hasta aquí se puede: ronda buscando la pasada, no se queda contra el muro
    if((R.ace-=dt)<=0){R.ace=simRR(0.6,1.8);for(let i=0;i<6;i++){const g=simRnd()*6.283,r=simRR(2,5),q=[e.x+Math.cos(g)*r,e.z+Math.sin(g)*r];if(pesRecta(e,e.x,e.z,q[0],q[1])){R.L.push(q);break;}}}
    if(!R.L.length){_rum[0]=e.x;_rum[1]=e.z;return _rum;}
  }
  _rum[0]=R.L[0][0];_rum[1]=R.L[0][1];return _rum;
}
