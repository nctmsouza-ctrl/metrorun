/* Metrorunners · js/mundo/fachadas.js — lo que junta un edificio de verdad por fuera: bajadas de agua, equipos de aire, tableros con su cañería, rejillas, faroles muertos
   y cables en los muros; estanques, antenas, parabólicas, ventilaciones y condensadores en los techos. Dónde va cada cosa lo buscó tools/fachadas-lugares.js mirando el mapa
   armado (fachadas-*-datos.js). Todo va en una sola malla repetida, como los árboles. Solo dibujo: nada choca. CONFIG.mundo.fachadas. Script clásico. */
"use strict";
const FACH={L:[],m:null,t:0};
/* ---- piezas: el muro queda en z = 0 y la cosa sale hacia +z; en el techo, el suelo es y = 0 ---- */
function fachPieza(){const G={p:[],n:[],u:[],c:[],i:[],k:0};
  G.pt=(p,n,u,v,c)=>{G.p.push(...p);G.n.push(...n);G.u.push(u,v);G.c.push(...c);return G.k++;};
  G.cara=(a,b,c,d,n,t)=>{const w=V3.dis(a,b),h=V3.dis(b,c),i=G.pt(a,n,0,0,t);G.pt(b,n,w,0,t);G.pt(c,n,w,h,t);G.pt(d,n,0,h,t);G.i.push(i,i+1,i+2,i,i+2,i+3);};
  // caja; sin: caras que no se ven ("zyx" en minúscula la de atrás, en mayúscula la de adelante). Los cantos de abajo, más oscuros
  G.caja=(x0,y0,z0,x1,y1,z1,col,sin="")=>{const c=C3(col),o=cmul(c,0.62),F=(k,a,b,d,e,n,t=c)=>{if(!sin.includes(k))G.cara(a,b,d,e,n,t);};
    F("Z",[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]);F("z",[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],o);F("X",[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]);F("x",[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]);
    F("Y",[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]);F("y",[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],o);};
  // tubo por puntos [x,y,z,radio]; tapa: cierra la punta
  G.tubo=(P,K,col,tapa)=>{const c=C3(col);let ant=null,L=0,u=null;P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],t=V3.uni(V3.res(b,a));if(!u)u=V3.uni(V3.cruz(t,Math.abs(t[1])<0.9?[0,1,0]:[1,0,0]));const w=V3.uni(V3.cruz(t,u));u=V3.cruz(w,t);if(i)L+=V3.dis(p,a);const f=[];
      for(let k=0;k<=K;k++){const g=k/K*6.28319,q=Math.cos(g),s=Math.sin(g),n=[0,1,2].map(e=>u[e]*q+w[e]*s);f.push(G.pt([0,1,2].map(e=>p[e]+n[e]*p[3]),n,k/K*Math.max(0.2,p[3]*6.28),L,c));}
      if(ant)for(let k=0;k<K;k++)G.i.push(ant[k],f[k+1],ant[k+1],ant[k],f[k],f[k+1]);ant=f;
      if(tapa&&i===P.length-1){const m=G.pt([p[0],p[1],p[2]],t,0,0,c),r=[];for(let k=0;k<=K;k++){const g=k/K*6.28319,q=Math.cos(g),s=Math.sin(g);r.push(G.pt([0,1,2].map(e=>p[e]+(u[e]*q+w[e]*s)*p[3]),t,q*p[3],s*p[3],c));}for(let k=0;k<K;k++)G.i.push(m,r[k],r[k+1]);}});};
  return G;}
// rejilla de ventilador: hueco oscuro, aspas y anillos; mira hacia +z o hacia arriba
function fachAspas(G,x,y,z,r,arriba){const T=(a,b,d)=>arriba?[x+a,y+d,z-b]:[x+a,y+b,z+d],n=arriba?[0,1,0]:[0,0,1],neg=C3(0x0b0c0d),fi=C3(0x25282a),anillo=(r0,r1,d,c)=>{const K=14;let q=null;for(let k=0;k<=K;k++){const g=k/K*6.28319,s=[r0,r1].map(e=>G.pt(T(Math.cos(g)*e,Math.sin(g)*e,d),n,e,g,c));if(q)G.i.push(q[0],q[1],s[1],q[0],s[1],s[0]);q=s;}};
  anillo(0,r,0.004,neg);for(let i=0;i<4;i++){const g=i*1.5708+0.4,a=[Math.cos(g),Math.sin(g)],b=[-a[1],a[0]];G.cara(T(a[0]*0.03,a[1]*0.03,0.008),T(a[0]*r*0.9-b[0]*r*0.2,a[1]*r*0.9-b[1]*r*0.2,0.008),T(a[0]*r*0.85+b[0]*r*0.3,a[1]*r*0.85+b[1]*r*0.3,0.008),T(b[0]*0.05,b[1]*0.05,0.008),n,fi);}
  for(const e of [0.35,0.62,0.86,1])anillo(r*e-0.006,r*e+0.006,0.02,C3(0x8c8f8c));}
const FACH_G={
  // equipo de aire partido: caja gastada en dos ménsulas, con la cañería forrada que baja y vuelve al muro
  clima:[G=>{G.caja(-0.42,-0.28,0.1,0.42,0.3,0.4,0xb9b6a8);G.caja(-0.43,0.29,0.09,0.43,0.315,0.41,0xa8a598);fachAspas(G,-0.12,0.01,0.402,0.23);for(let i=0;i<6;i++)G.caja(0.2,-0.2+i*0.07,0.4,0.37,-0.17+i*0.07,0.408,0x77766e,"zxX");
    for(const x of [-0.3,0.3]){G.caja(x-0.015,-0.32,0,x+0.015,-0.28,0.42,0x5c5a55);G.caja(x-0.015,-0.62,0,x+0.015,-0.28,0.025,0x5c5a55,"z");G.tubo([[x,-0.6,0.02,0.01],[x,-0.32,0.34,0.01]],4,0x5c5a55);}
    G.tubo([[0.42,-0.12,0.24,0.025],[0.5,-0.13,0.22,0.025],[0.53,-0.24,0.12,0.025],[0.53,-0.5,0.045,0.025],[0.52,-1.25,0.04,0.025],[0.5,-1.36,0.0,0.025]],6,0x9a978c);G.tubo([[0.36,-0.28,0.2,0.009],[0.37,-0.45,0.17,0.009],[0.33,-0.9,0.11,0.009],[0.35,-1.02,0.13,0.009]],4,0x34373a);},
  // sin tapa y con una ménsula vencida
  G=>{G.caja(-0.4,-0.3,0.1,0.4,0.26,0.38,0x8f8c80,"Z");G.caja(-0.38,-0.28,0.1,0.38,0.24,0.2,0x2a2c2d,"zxXyY");for(let i=0;i<9;i++)G.caja(-0.36+i*0.08,-0.26,0.2,-0.34+i*0.08,0.22,0.26,0x6d6a5e,"zyY");fachAspas(G,0,-0.02,0.3,0.19);G.caja(0.18,-0.26,0.2,0.36,0.1,0.34,0x4a4c4a,"z");
    for(const x of [-0.3,0.3]){G.caja(x-0.015,-0.34,0,x+0.015,-0.3,0.4,0x4f4a42);G.caja(x-0.015,-0.62,0,x+0.015,-0.3,0.025,0x4f4a42,"z");}G.tubo([[0.4,-0.1,0.2,0.022],[0.52,-0.2,0.14,0.022],[0.5,-0.6,0.18,0.02],[0.56,-0.8,0.3,0.018]],5,0x8a8678);}],
  // tablero con medidor y cañería eléctrica hacia arriba
  tablero:[G=>{G.caja(-0.22,-0.34,0,0.22,0.34,0.15,0x8b8f8c,"z");G.caja(-0.2,-0.32,0.15,0.2,0.32,0.158,0x979b97,"z");G.caja(0.13,-0.05,0.158,0.16,0.06,0.18,0x2c2e2f,"z");G.caja(-0.13,0.08,0.158,0.07,0.24,0.166,0x16191a,"z");G.tubo([[-0.1,0.34,0.05,0.022],[-0.1,1.7,0.05,0.022],[-0.1,1.76,0.0,0.022]],6,0x8d9090);G.tubo([[0.08,0.34,0.05,0.016],[0.08,0.9,0.05,0.016],[0.2,1.1,0.05,0.016],[0.2,1.55,0.05,0.016]],5,0x6f7272);for(const y of [0.6,1.2])G.caja(-0.14,y,0,-0.06,y+0.03,0.08,0x55585a,"z");},
  // puerta abierta y tripas afuera
  G=>{G.caja(-0.22,-0.34,0,0.22,0.34,0.02,0x3a3c3b,"z");for(const [a,b,c,d] of [[-0.22,-0.34,-0.2,0.34],[0.2,-0.34,0.22,0.34],[-0.2,0.32,0.2,0.34],[-0.2,-0.34,0.2,-0.32]])G.caja(a,b,0,c,d,0.15,0x7f8380,"z");G.caja(-0.22,-0.34,0.15,-0.205,0.33,0.55,0x858985);for(let i=0;i<4;i++)G.caja(-0.13+i*0.07,0.02,0.02,-0.08+i*0.07,0.16,0.08,[0x1c1e1f,0x8a2f26,0x1c1e1f,0x2e4a68][i],"z");
    for(const [x,q,c] of [[-0.08,0.1,0x7a2a22],[0,-0.06,0x23262a],[0.07,0.05,0x9a8a3a],[0.02,0.14,0x2c4a66]])G.tubo([[x,0.02,0.06,0.007],[x+q*0.3,-0.15,0.14,0.007],[x+q,-0.4,0.17,0.007],[x+q*1.3,-0.52-q,0.12,0.007]],4,c);G.tubo([[-0.1,0.34,0.05,0.022],[-0.1,1.7,0.05,0.022],[-0.1,1.76,0.0,0.022]],6,0x8d9090);}],
  rejilla:[G=>{G.caja(-0.26,-0.22,0,0.26,0.22,0.012,0x101112,"z");for(const [a,b,c,d] of [[-0.29,-0.25,-0.25,0.25],[0.25,-0.25,0.29,0.25],[-0.25,0.21,0.25,0.25],[-0.25,-0.25,0.25,-0.21]])G.caja(a,b,0,c,d,0.045,0x84857f,"z");for(let i=0;i<7;i++){const y=-0.19+i*0.058,c=C3(0x74756f);if(i===4)continue;G.cara([-0.25,y,0.04],[0.25,y,0.04],[0.25,y+0.04,0.012],[-0.25,y+0.04,0.012],[0,0.57,0.82],c);}}],
  // farol de brazo con la pantalla vencida
  farol:[G=>{G.caja(-0.06,-0.1,0,0.06,0.1,0.03,0x3b3e3f,"z");G.tubo([[0,0,0.03,0.018],[0,0.14,0.16,0.018],[0,0.19,0.36,0.018],[0.01,0.12,0.5,0.018]],6,0x44484a);G.tubo([[0.01,0.12,0.5,0.03],[0.012,0.08,0.505,0.06],[0.02,0.03,0.52,0.17],[0.022,0.02,0.523,0.172]],12,0x5d6a62);G.tubo([[0.012,0.09,0.505,0.03],[0.02,0.0,0.52,0.035],[0.022,-0.04,0.525,0.018]],7,0xa9a594,true);}],
  // atado de cables con sus grapas; mide 1 de largo y se estira. Cuelga distinto entre grapa y grapa
  cable:[0,1].map(v=>G=>{const N=[4,5][v],q=[[0,0,0.004,0x17191b],[0.035,0.02,0.0035,0x1d2023],[-0.03,0.035,0.0045,0x202020],[-0.055,0.01,0.003,0x8b8a80]];
    q.forEach(([dy,dz,r,c],j)=>{const P=[];for(let i=0;i<=N*3;i++){const t=i/(N*3),f=(i%3)/3,s=4*f*(1-f)*(0.05+0.07*Math.abs(Math.sin(Math.floor(i/3)*2.3+j*1.7+v)));P.push([t-0.5,dy-s,0.03+dz+s*0.3,r+0.003]);}if(j===2){const e=P[P.length-1];P.push([0.503,e[1]-0.25,0.05,r+0.003],[0.505,e[1]-0.75-v*0.4,0.07,r+0.003]);}G.tubo(P,4,c);});
    for(let i=0;i<=N;i++)G.caja(i/N-0.503,-0.07,0,i/N-0.497,0.05,0.065,0x6a6c6a,"z");}),
  // bajada de aguas: embudo arriba, abrazaderas y codo abajo; un modelo por alto
  bajada:[3,4.5,7,11].map(h=>G=>{const c=0x8a8b84;G.tubo([[0,0.06,0.2,0.05],[0,0.09,0.11,0.05],[0,0.2,0.075,0.05],[0,h-0.3,0.075,0.05]],8,c);G.caja(-0.12,h-0.3,0.01,0.12,h-0.08,0.2,c);for(let y=0.7;y<h-0.4;y+=1.5)G.caja(-0.075,y,0,0.075,y+0.035,0.135,0x5f615d,"z");if(h>4)G.tubo([[0,h*0.52,0.075,0.058],[0,h*0.52+0.12,0.075,0.058]],8,0x7b7c75);}),
  // estanque de agua en su torre de fierro
  estanque:[0,1].map(v=>G=>{const a=[0.9,1.7][v],c=0x9a9a96;for(const [x,z] of [[-0.42,-0.42],[0.42,-0.42],[-0.42,0.42],[0.42,0.42]])G.caja(x-0.03,0,z-0.03,x+0.03,a,z+0.03,0x5f5a52);for(const z of [-0.42,0.42]){G.tubo([[-0.42,0.1,z,0.014],[0.42,a-0.1,z,0.014]],4,0x5f5a52);G.tubo([[z,a-0.1,-0.42,0.014],[z,0.1,0.42,0.014]],4,0x5f5a52);}G.caja(-0.52,a,-0.52,0.52,a+0.05,0.52,0x6b655b);
    const P=[[0,a+0.05,0,0.5]];for(let i=0;i<4;i++){const y=a+0.1+i*0.27;P.push([0,y,0,0.52],[0,y+0.2,0,0.52],[0,y+0.225,0,0.495],[0,y+0.25,0,0.495]);}P.push([0,a+1.22,0,0.5],[0,a+1.36,0,0.32],[0,a+1.4,0,0.2],[0,a+1.46,0,0.2]);G.tubo(P,16,c,true);G.tubo([[0.5,a+0.2,0,0.02],[0.64,a+0.18,0,0.02],[0.66,0.05,0,0.02],[0.9,0.03,0.1,0.02]],5,0x74756f);}),
  // antena de televisión: el mástil con vientos y las varillas, algunas dobladas
  antena:[0,1].map(v=>G=>{const h=[2.6,3.6][v];G.tubo([[0,0,0,0.02],[0.01,h*0.6,0,0.018],[0.04+v*0.08,h,0,0.016]],5,0x7d7f7c);const x=0.04+v*0.08,y=h-0.15;G.tubo([[x,y,-0.55,0.012],[x,y+0.04,0.75,0.012]],4,0x8b8d8a);for(let i=0;i<8;i++){const z=-0.5+i*0.17,l=0.48-i*0.034,d=(i===2+v*3)?0.22:(i===6?-0.12:0.01);G.tubo([[x-l,y+0.02-d*0.4,z,0.006],[x,y+0.02,z,0.006],[x+l,y+0.02-d,z+d*0.4,0.006]],3,0x9a9c98);}
    for(const [a,b] of [[1.1,0.5],[-0.9,0.8],[0.1,-1.2]])G.tubo([[0.01,h*0.62,0,0.004],[a,0.02,b,0.004]],3,0x55585a);G.caja(-0.12,0,-0.12,0.12,0.06,0.12,0x77736a);if(v)G.tubo([[x,y-0.1,0,0.005],[0.09,h*0.5,0.03,0.005],[0.03,0.3,0.05,0.005],[0.5,0.02,0.5,0.005]],3,0x1b1d1f);}),
  parabola:[G=>{G.tubo([[0,0,0,0.025],[0,0.75,0,0.025]],6,0x7a7c79);G.caja(-0.15,0,-0.15,0.15,0.03,0.15,0x67635b);const c=[0,0.82,0.06],e=V3.uni([0.25,0.5,0.83]),u=V3.uni(V3.cruz([0,1,0],e)),w=V3.cruz(e,u),A=C3(0xa9aaa4),B=C3(0x6e706c);
    for(const cara of [1,-1]){let q=null;for(let i=0;i<=4;i++){const r=i/4*0.42,f=[];for(let k=0;k<=16;k++){const g=k/16*6.28319,a=Math.cos(g)*r,b=Math.sin(g)*r,d=r*r*0.55+(cara>0?0.004:0),n=V3.uni([0,1,2].map(j=>(e[j]-(u[j]*a+w[j]*b)*1.1)*cara));f.push(G.pt([0,1,2].map(j=>c[j]+u[j]*a+w[j]*b+e[j]*d),n,a+0.5,b+0.5,cara>0?A:B));}if(q)for(let k=0;k<16;k++)cara>0?G.i.push(q[k],f[k],f[k+1],q[k],f[k+1],q[k+1]):G.i.push(q[k],f[k+1],f[k],q[k],q[k+1],f[k+1]);q=f;}}
    const p=V3.mas(c,e,0.46);G.tubo([[...V3.mas(V3.mas(c,w,-0.36),e,0.06),0.009],[...p,0.009]],4,0x6e706c);G.caja(p[0]-0.03,p[1]-0.03,p[2]-0.03,p[0]+0.03,p[1]+0.03,p[2]+0.05,0x8e8f88);}],
  // ducto con sombrero, y el eólico que gira con el viento (aquí, trabado)
  hongo:[G=>{G.caja(-0.2,0,-0.2,0.2,0.05,0.2,0x6d6a62);G.tubo([[0,0.04,0,0.1],[0,0.62,0,0.1]],10,0x8f918c);G.tubo([[0,0.7,0,0.24],[0,0.72,0,0.24],[0,0.84,0,0.03]],12,0x84867f,true);for(const a of [0,2.1,4.2])G.tubo([[Math.cos(a)*0.1,0.55,Math.sin(a)*0.1,0.007],[Math.cos(a)*0.17,0.74,Math.sin(a)*0.17,0.007]],3,0x6d6f6a);},
    G=>{G.tubo([[0,0,0,0.17],[0,0.3,0,0.17]],12,0x8f918c);const P=[];for(let i=0;i<=6;i++){const t=i/6;P.push([0,0.3+t*0.36,0,0.17+0.1*Math.sin(t*3.14)]);}G.tubo(P,14,0x7e807b,true);for(let k=0;k<14;k++){const a=k/14*6.283,Q=[];for(let i=0;i<=4;i++){const t=i/4,r=0.18+0.105*Math.sin(t*3.14),g=a+t*0.5;Q.push([Math.cos(g)*r,0.31+t*0.34,Math.sin(g)*r,0.008]);}G.tubo(Q,3,0xa3a59f);}}],
  motor:[G=>{G.caja(-0.62,0,-0.4,-0.5,0.1,0.4,0x6d6a62);G.caja(0.5,0,-0.4,0.62,0.1,0.4,0x6d6a62);G.caja(-0.6,0.1,-0.42,0.6,0.95,0.42,0xa3a196);for(let i=0;i<8;i++)for(const z of [-0.426,0.42])G.caja(-0.54,0.2+i*0.085,z,0.54,0.225+i*0.085,z+0.006,0x4b4c48);fachAspas(G,0,0.952,0,0.34,true);G.tubo([[0.6,0.3,0.1,0.03],[0.85,0.3,0.1,0.03],[0.92,0.2,0.1,0.03],[0.92,0.04,0.1,0.03],[1.5,0.04,0.25,0.03]],6,0x8f8c80);}]
};
const FACH_K={e:"estanque",a:"antena",p:"parabola",h:"hongo",m:"motor",b:"bajada",c:"clima",t:"tablero",r:"rejilla",f:"farol",l:"cable"},FACH_TECHO="eaphm";
// tonos en que se pinta cada cosa (multiplican los de la pieza)
const FACH_TONO={estanque:[[.16,.17,.18],[.34,.5,.66],[.95,.93,.86],[.2,.22,.22]],bajada:[[1,1,.96],[.5,.5,.48],[.95,.86,.74],[.62,.7,.72]],def:[[1,1,1],[.86,.84,.78],[.72,.7,.65]]};
function fachadasArma(){
  if(SIN_DIBUJO)return;const T=FACH_MUROS+FACH_TECHOS,num=(i,n)=>parseInt(T.substr(i,n),36),R=aRand(6121),formas={};let nv=0,ni=0;
  for(const k in FACH_G)formas[k]=FACH_G[k].map(f=>{const G=fachPieza();f(G);nv+=G.k;ni+=G.i.length;return G;});
  const N=T.length/16,m=FACH.m=new THREE.BatchedMesh(N,nv,ni,loteMaterial(MATB.PZ_MET)),id={};
  for(const k in formas)id[k]=formas[k].map(G=>{const q=new THREE.BufferGeometry();for(const [n,a,s] of [["position",G.p,3],["normal",G.n,3],["uv",G.u,2],["color",G.c,3]])q.setAttribute(n,new THREE.Float32BufferAttribute(a,s));q.setIndex(G.i);return m.addGeometry(q);});
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,"YXZ"),p=new THREE.Vector3(),s=new THREE.Vector3(),col=new THREE.Color();
  for(let i=0;i<T.length;i+=16){const c=T[i],k=FACH_K[c],x=num(i+1,4)/100-500,z=num(i+5,4)/100-600,y=num(i+9,3)/100-5,g=num(i+12,2)/1295*6.28319,l=num(i+14,2)/10,te=FACH_TECHO.includes(c);if(c!=="b"&&!te&&marqTapa(x,y,z))continue;
    let v=R()*id[k].length|0,sx=1,sy=1,lad=0;if(k==="bajada"){const H=[3,4.5,7,11];v=0;for(let j=1;j<4;j++)if(Math.abs(H[j]-l)<Math.abs(H[v]-l))v=j;sy=l/H[v];}else if(k==="cable")sx=l*(R()<0.5?-1:1);else if(k==="antena")lad=(R()-0.5)*(R()<0.25?0.5:0.1);else if(k==="clima"||k==="farol"||k==="rejilla")lad=R()<0.2?(R()-0.5)*0.16:0;
    if(sx<0){sx=-sx;} // sin espejar: dejaría las caras al revés
    const j=m.addInstance(id[k][v]),giro=te?g+(R()*4|0)*1.5708+(k==="estanque"||k==="motor"?0:R()):g;m.setMatrixAt(j,M.compose(p.set(x,y,z),q.setFromEuler(e.set(0,giro,lad)),s.set(sx,sy,1)));
    const t=FACH_TONO[k]||FACH_TONO.def,w=t[R()*t.length|0],b=0.82+R()*0.25;m.setColorAt(j,col.setRGB(w[0]*b,w[1]*b,w[2]*b));m.setVisibleAt(j,false);FACH.L.push([j,x,z,te?1:0,false]);}
  m.sortObjects=false;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;m.name="fachadas";m.computeBoundingSphere();m.geometry.boundingSphere=m.boundingSphere.clone();scene.add(m);BATM.push(m);fachadasPaso(1);
}
// solo se dibuja lo que está cerca: los techos se ven de más lejos, porque dan la silueta
function fachadasPaso(dt){
  if(!FACH.m||(FACH.t-=dt)>0)return;FACH.t=0.35;const V=CONFIG.mundo.fachadas.ve,cx=camera.position.x,cz=camera.position.z;
  for(const a of FACH.L){const r=V[a[3]]*(a[4]?1.06:1),x=a[1]-cx,z=a[2]-cz,v=x*x+z*z<r*r;if(v!==a[4]){a[4]=v;FACH.m.setVisibleAt(a[0],v);}}
}
/* cosas repetidas por toda la ciudad (muebles de las escenas, montones de basura): una sola malla por material, en vez de una por cuadro de mapa y por cosa.
   P: [[geometría, [[x,y,z,giro,tamaño,color]…]]…]. Se dibuja lo que está a menos de ve metros y a la vista. El material va aparte del que usan las mallas sueltas:
   si lo comparten, Three vuelve a buscar el programa cada vez que pasa de una clase de malla a la otra */
const REPET={L:[],t:0};
function loteMaterial(b,g){const c=b.clone(),pasa=()=>{for(const k of ["map","normalMap","roughnessMap","metalnessMap","roughness","metalness","vertexColors"])c[k]=b[k];c.needsUpdate=true;};
  c.onBeforeCompile=b.onBeforeCompile;c.customProgramCacheKey=b.customProgramCacheKey;c.alphaToCoverage=b.alphaToCoverage;if(g&&g.userData.lista)g.userData.lista.then(pasa);return c;}
function repetidosArma(nombre,mat,P,ve,sombra){
  let N=0,nv=0,ni=0;for(const [g,L] of P){N+=L.length;nv+=g.attributes.position.count;ni+=g.index.count;}
  const m=new THREE.BatchedMesh(N,nv,ni,mat),M=new THREE.Matrix4(),q=new THREE.Quaternion(),EJ=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),e=new THREE.Vector3(),I=[];
  for(const [g,L] of P){const id=m.addGeometry(g);for(const [x,y,z,a,s,c] of L){const j=m.addInstance(id);m.setMatrixAt(j,M.compose(p.set(x,y,z),q.setFromAxisAngle(EJ,a),e.set(s,s,s)));if(c)m.setColorAt(j,c);m.setVisibleAt(j,false);I.push([j,x,z,false]);}}
  m.sortObjects=false;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=!!sombra;m.matrixAutoUpdate=false;m.name=nombre;m.computeBoundingSphere();m.geometry.boundingSphere=m.boundingSphere.clone();
  scene.add(m);BATM.push(m);REPET.L.push({m,I,ve});REPET.t=0;return m;}
function repetidosPaso(dt){
  if((REPET.t-=dt)>0)return;REPET.t=0.3;const cx=camera.position.x,cz=camera.position.z;
  for(const {m,I,ve} of REPET.L)for(const a of I){const r=a[3]?ve*1.05:ve,x=a[1]-cx,z=a[2]-cz,v=x*x+z*z<r*r;if(v!==a[3]){a[3]=v;m.setVisibleAt(a[0],v);}}
}
