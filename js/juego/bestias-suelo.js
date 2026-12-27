/* Metrorunners · js/juego/bestias-suelo.js — el terreno del Templo visto por algo de 60 metros: dónde puede poner una mano, por dónde cabe el cuerpo y el anillo por el que rondan.
     piso      alto del suelo cada metro, con las terrazas y gradas donde cabe una mano
     pisable   muros, columnas, árboles y casas no: la mano busca el lugar libre más cercano (nunca pisa dentro de algo)
     tapa      lo más alto que hay ahí: para pasar por encima al dar el paso
     lejos     metros hasta lo que es más alto que las patas (el Templo): el cuerpo no se acerca
   Se calcula una vez, por partes, la primera vez que alguien se acerca (besSueloPaso). El mismo en el servidor y en cada navegador.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const BES_T={x0:-985,z0:-160,w:470,h:370,                  // el rectángulo que se mira, en metros (1 celda = 1 m)
  terraza:5.6,canto:1.1,muro:0.9,alto:19,salta:15,         // terraza: hasta qué alto es suelo donde pisar · canto: desnivel dentro de una mano · muro: desde qué alto estorba · alto: desde ahí es edificio · salta: tope de lo que pasa por encima
  mano:{zancuda:3.6,porton:5.2},                           // m libres alrededor del centro de la mano
  cuerpo:{zancuda:34,porton:45},cabeza:{zancuda:43,porton:46}, // m a los que se mantiene del Templo · dónde lleva la cabeza
  zona:{x0:-938,x1:-572,z0:-112,z1:152},                   // de aquí no sale el cuerpo
  ronda:{x0:-914,x1:-668,z0:-84,z1:131,r:62}};             // el anillo: rectángulo de esquinas redondas
const BES_S={paso:null,listo:false,G:null,A:null,B:null,L:null,C:{}};
const besI=(x,z)=>{const T=BES_T,i=Math.max(0,Math.min(T.w-1,Math.floor(x-T.x0))),j=Math.max(0,Math.min(T.h-1,Math.floor(z-T.z0)));return j*T.w+i;};
// avanza el cálculo unos ms; devuelve true cuando ya está
function besSueloPaso(ms=4){
  const S=BES_S;if(S.listo)return true;const t0=performance.now();S.paso=S.paso||besSueloCalcula();
  try{while(performance.now()-t0<ms)if(S.paso.next().done){S.paso=null;S.listo=true;return true;}}catch(e){S.paso=null;throw e;} // a medias no vale: parte de nuevo
  return false;
}
function* besSueloCalcula(){ // cada yield es un lugar donde puede quedar para el cuadro siguiente
  const S=BES_S,T=BES_T,n=T.w*T.h;S.G=new Float32Array(n);S.A=new Float32Array(n).fill(-99);
  for(let j=0;j<T.h;j++){ // el relieve, fila por fila
    const z=T.z0+j+0.5;for(let i=0;i<T.w;i++){const x=T.x0+i+0.5;S.G[j*T.w+i]=enHondo(x,z)?pisoHondo(x,z,1.1):0;}
    yield;
  }
  {
    let c=0;for(const b of qBoxesSurface(T.x0,T.x0+T.w,T.z0,T.z0+T.h,[])){if((++c&255)===0)yield;
      const i0=Math.max(0,Math.floor(b.x0-T.x0+0.15)),i1=Math.min(T.w-1,Math.floor(b.x1-T.x0-0.15)),j0=Math.max(0,Math.floor(b.z0-T.z0+0.15)),j1=Math.min(T.h-1,Math.floor(b.z1-T.z0-0.15)),piso=b.tag==="f"&&b.y1<=1.8;
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*T.w+i;if(piso){if(b.y1>S.G[k]&&b.y1-S.G[k]<2.2&&b.x1-b.x0>1.5&&b.z1-b.z0>1.5)S.G[k]=b.y1;}else if(b.y1>S.A[k])S.A[k]=b.y1;}
    }
    yield;
  }
  {
    const {G,A}=S,w=T.w,h=T.h,F=new Float32Array(n);S.B=new Uint8Array(n);
    for(let k=0;k<n;k++){const a=A[k]-G[k];F[k]=a>T.muro&&a<=T.terraza?A[k]:G[k];if(A[k]<G[k])A[k]=G[k];if(a>T.terraza)S.B[k]=1;}
    yield;
    // lo angosto y los cantos no sirven para apoyar una mano
    const O=S.B.slice();for(let j=0;j<h;j++){if((j&7)===0)yield;for(let i=0;i<w;i++){const k=j*w+i;if(O[k])continue;let mn=99,mx=-99;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const q=Math.min(h-1,Math.max(0,j+b))*w+Math.min(w-1,Math.max(0,i+a));if(O[q])continue;mn=Math.min(mn,F[q]);mx=Math.max(mx,F[q]);}if(mx-mn>T.canto)S.B[k]=1;}}
    S.G=F;yield;
  }
  S.L=(yield* besDistancia(k=>S.A[k]-S.G[k]>T.alto||S.A[k]>T.alto)).D;
  S.muro=(yield* besDistancia(i=>S.B[i]===1)).D;
  for(const k in T.mano){const r=T.mano[k],q=yield* besDistancia(i=>S.muro[i]>r);S.C[k]={dx:q.X,dz:q.Z};}
}
// distancia de cada celda a la más cercana que cumple, y cuál es (transformada de dos pasadas)
function* besDistancia(es){
  const {w,h}=BES_T,n=w*h,X=new Int16Array(n),Z=new Int16Array(n),D=new Float32Array(n),LE=9999;
  for(let k=0;k<n;k++)if(!es(k)){X[k]=LE;Z[k]=LE;}
  yield;
  const ve=(k,q,a,b)=>{const x=X[q]+a,z=Z[q]+b;if(X[q]!==LE&&(X[k]===LE||x*x+z*z<X[k]*X[k]+Z[k]*Z[k])){X[k]=x;Z[k]=z;}};
  for(let j=0;j<h;j++){if((j&7)===7)yield;for(let i=0;i<w;i++){const k=j*w+i;if(j){ve(k,k-w,0,-1);if(i)ve(k,k-w-1,-1,-1);if(i<w-1)ve(k,k-w+1,1,-1);}if(i)ve(k,k-1,-1,0);}for(let i=w-2;i>=0;i--)ve(j*w+i,j*w+i+1,1,0);}
  for(let j=h-1;j>=0;j--){if((j&7)===0)yield;for(let i=w-1;i>=0;i--){const k=j*w+i;if(j<h-1){ve(k,k+w,0,1);if(i)ve(k,k+w-1,-1,1);if(i<w-1)ve(k,k+w+1,1,1);}if(i<w-1)ve(k,k+1,1,0);}for(let i=1;i<w;i++)ve(j*w+i,j*w+i-1,-1,0);}
  for(let k=0;k<n;k++)D[k]=X[k]===LE?999:Math.hypot(X[k],Z[k]);return{D,X,Z};
}
// alto del suelo, parejo entre celda y celda: los dedos no tiritan
function besSuelo(x,z){
  const T=BES_T,G=BES_S.G;if(!BES_S.listo)return 0;const u=Math.max(0,Math.min(T.w-1.001,x-T.x0-0.5)),v=Math.max(0,Math.min(T.h-1.001,z-T.z0-0.5)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*T.w+i;
  return (G[k]*(1-a)+G[k+1]*a)*(1-b)+(G[k+T.w]*(1-a)+G[k+T.w+1]*a)*b;
}
const besTapa=(x,z)=>{if(!BES_S.listo)return 0;const k=besI(x,z),g=BES_S.G[k];return Math.min(BES_S.A[k],g+BES_T.salta);};
const besLejos=(x,z)=>BES_S.listo?BES_S.L[besI(x,z)]:999;
// corre el punto o {x,z} a un lugar libre para la mano: el más cercano, mejor hacia el cuerpo que hacia afuera (estirada no alcanza)
const besLibra=(q,b)=>(P,o)=>{
  const M=BES_S.muro,r=BES_T.mano[q],C=BES_S.C[q];if(!C||M[besI(o.x,o.z)]>r)return;
  const B=b.b;let ux=0,uz=0;if(B){ux=o.x-B.x;uz=o.z-B.z;const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;}
  let m=1e9,X=0,Z=0;for(let R=1;R<=24&&R<m;R+=1.5)for(let i=0,n=Math.ceil(R*3)+3;i<n;i++){const a=i/n*6.2832,x=Math.cos(a)*R,z=Math.sin(a)*R,c=R+5*Math.max(0,x*ux+z*uz);if(c<m&&M[besI(o.x+x,o.z+z)]>r){m=c;X=x;Z=z;}}
  if(m<1e9){o.x+=X;o.z+=Z;}else{const k=besI(o.x,o.z);o.x+=C.dx[k];o.z+=C.dz[k];}
};

/* ---- por dónde anda ---- */
const BES_RONDA=(()=>{ // puntos cada 2 m, en el sentido en que rondan: por el sur hacia el poniente, y por el norte de vuelta al frente
  const {x0,x1,z0,z1,r}=BES_T.ronda,L=[],arco=(cx,cz,a0)=>{for(let i=0;i<=24;i++){const a=a0+i/24*Math.PI/2;L.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r]);}};
  arco(x1-r,z1-r,0);arco(x0+r,z1-r,Math.PI/2);arco(x0+r,z0+r,Math.PI);arco(x1-r,z0+r,Math.PI*1.5);L.push(L[0]);
  const P=[];let falta=0;for(let i=1;i<L.length;i++){const [ax,az]=L[i-1],[bx,bz]=L[i],d=Math.hypot(bx-ax,bz-az);let u=falta;while(u<d){P.push([ax+(bx-ax)*u/d,az+(bz-az)*u/d]);u+=2;}falta=u-d;}
  return P;
})();
const BES_VUELTA=BES_RONDA.length*2; // m
const besEn=u=>BES_RONDA[((Math.round(u/2)%BES_RONDA.length)+BES_RONDA.length)%BES_RONDA.length];
function besCerca(x,z){let m=1e9,k=0;for(let i=0;i<BES_RONDA.length;i++){const q=BES_RONDA[i],d=(q[0]-x)**2+(q[1]-z)**2;if(d<m){m=d;k=i;}}return{u:k*2,d:Math.sqrt(m)};}
const besGiro=d=>{d%=BES_VUELTA;return d>BES_VUELTA/2?d-BES_VUELTA:d<-BES_VUELTA/2?d+BES_VUELTA:d;};
// el campo de la pelea (BestiaPelea.campo): el Templo no se atraviesa
const BES_CAMPO={
  lejos:besLejos,
  // ¿hay algo grande entre los dos puntos? Un muro bajo o un árbol no cuentan
  tapia(x,z,X,Z){const d=Math.hypot(X-x,Z-z),n=Math.floor(d/3);for(let i=1;i<n;i++){const k=besI(x+(X-x)*i/n,z+(Z-z)*i/n);if(BES_S.A[k]-BES_S.G[k]>7)return true;}return false;},
  cruza(x,z,X,Z,m=26){const d=Math.hypot(X-x,Z-z),n=Math.floor(d/6);for(let i=1;i<n;i++)if(besLejos(x+(X-x)*i/n,z+(Z-z)*i/n)<m&&d*(1-i/n)>m)return true;return false;},
  // hacia dónde caminar para llegar a j: derecho, o rodeando el Templo por el lado más corto
  meta(b,j){if(!this.cruza(b.x,b.z,j.x,j.z))return j;const a=besCerca(b.x,b.z).u,c=besCerca(j.x,j.z).u,s=besGiro(c-a),q=besEn(a+Math.sign(s)*Math.min(Math.abs(s),46));return{x:q[0],z:q[1]};},
  // no mete la cabeza en el Templo: frena, y si ya está encima, retrocede
  guia(P,m){const k=P.k,q=P.mun(0,-BES_T.cabeza[k]),d=besLejos(q.x,q.z);if(d<16&&m.avance>0)m.avance=d<7?-0.35:Math.min(m.avance,0.15*(d-7)/9);},
  // empuja el cuerpo hacia afuera, de a poco: las manos lo siguen caminando
  saca(P,dt){const b=P.b,D=BES_T.cuerpo[P.k],d=besLejos(b.x,b.z),Z=BES_T.zona;if(d<D){const e=5,gx=besLejos(b.x+e,b.z)-besLejos(b.x-e,b.z),gz=besLejos(b.x,b.z+e)-besLejos(b.x,b.z-e),l=Math.hypot(gx,gz);if(l>0.1){const v=Math.min(3.2,(D-d)*0.6)*dt;b.x+=gx/l*v;b.z+=gz/l*v;}}
    const s=2.5*dt;if(b.x<Z.x0)b.x+=s;if(b.x>Z.x1)b.x-=s;if(b.z<Z.z0)b.z+=s;if(b.z>Z.z1)b.z-=s;}
};
