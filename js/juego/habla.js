/* Metrorunners · js/juego/habla.js — lo que hace el cuerpo mientras alguien habla. Lee K.habla, que llena voces.js en cada cuadro.
   - hablaPose(s,hv,K): manos, tronco y cabeza de Catalina, Nacho y los demás del refugio, sobre la animación de siempre (la llama poseCharacter). Un gesto por oración, y cada sílaba fuerte lo marca.
   - rubenHabla(...): Rubén tiene su propio esqueleto (ruben-vista.js): deja el caño quieto en la mano, mira a quien lo escucha y acompaña con la izquierda. Lleva máscara: lo que se mueve es la mandíbula debajo.
   Números en CONFIG.habla. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
// d: mano que manda (1 derecha, -1 izquierda). Ángulos de los huesos del juego: sh?X + adelante · shRZ/-shLZ + hacia afuera · el? doblado
const HABLA_G={
  nada:()=>({}),
  palma:d=>d>0?{shRX:0.52,shRZ:0.2,elR:1.35}:{shLX:0.52,shLZ:-0.2,elL:1.35},                 // una mano abierta al frente
  abre:()=>({shRX:0.5,shLX:0.5,shRZ:0.36,shLZ:-0.36,elR:1.3,elL:1.3,spRX:-0.03}),            // las dos, abiertas
  cuenta:d=>d>0?{shRX:0.7,shRZ:-0.12,elR:1.55,chRY:0.06}:{shLX:0.7,shLZ:0.12,elL:1.55,chRY:-0.06}, // la mano al frente, golpeando cada punto
  punta:d=>d>0?{shRX:1.12,shRZ:0.12,elR:0.55,chRY:0.14}:{shLX:1.12,shLZ:-0.12,elL:0.55,chRY:-0.14}, // señala
  pecho:d=>d>0?{shRX:0.3,shRZ:-0.4,elR:1.75}:{shLX:0.3,shLZ:0.4,elL:1.75},                   // la mano al pecho
  hombros:()=>({shRX:0.25,shLX:0.25,shRZ:0.42,shLZ:-0.42,elR:1.55,elL:1.55,hdRZ:0.1})        // se encoge de hombros
};
// en qué oración va, según lo que lleva dicho: los puntos cortan
function hablaOracion(H){
  if(H.de!==H.texto){H.de=H.texto;let a=0;H.cortes=[];const L=H.texto.length;for(const m of H.texto.matchAll(/[.!?…:]+\s/g)){const p=(m.index+m[0].length)/L;if(p-a>0.12){H.cortes.push(p);a=p;}}H.s0=vozClaveN(H.texto);}
  const p=clamp(H.t/Math.max(0.1,H.dura),0,1);let i=0;while(i<H.cortes.length&&p>=H.cortes[i])i++;return i;
}
const vozClaveN=t=>{let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return h;}; // la misma frase se dice siempre con los mismos gestos
function hablaPose(s,hv,K){
  const H=K.habla;if(!H||H.w<=0||K.caeW||s.sliding)return;
  const TJ=K.TJ,C=CONFIG.habla.gente,G=C[H.o]||C.otro,w=suave(H.w),t=H.t,n=hablaOracion(H),k=H.s0+n;
  const libre=!K.gesto&&!K.bulto&&!K.recargando&&!(K.golpeK>0)&&!s.camina&&hv<0.6; // con las manos ocupadas, solo la cabeza
  // cabeza y tronco: asiente con el golpe de voz y la ladea en cada oración
  TJ.hdRX-=w*G.cab*(H.g*1.5-0.15);TJ.hdRZ+=w*G.cab*0.7*((k%3)-1);TJ.hdRY+=w*G.cab*0.8*Math.sin(t*1.3+k);
  TJ.chRX-=w*G.golpe*0.22*H.g;
  if(!libre){H.m=null;return;}
  const q=G.usa[k%G.usa.length],d=G===C.medica||(k>>2)%3?1:-1,P=HABLA_G[q](d),u=w*G.amp,M=H.m||(H.m={});
  // el gesto entra y sale de a poco: la mano no salta de una oración a otra
  const f=0.13;for(const j in P)if(M[j]===undefined)M[j]=0;
  H.mw=(H.mw||0)+((q==="nada"?0:1)-(H.mw||0))*f*0.7;
  for(const j in M)M[j]+=((P[j]||0)-M[j])*f;
  const hayR=(P.elR||0)>0,hayL=(P.elL||0)>0;H.kr=(H.kr||0)+((hayR?1:0)-(H.kr||0))*f;H.kl=(H.kl||0)+((hayL?1:0)-(H.kl||0))*f;
  const b=G.golpe*H.g,mece=0.05*Math.sin(t*2.1+k);
  if(M.elR!==undefined){const x=u*H.kr;TJ.shRX=lerp(TJ.shRX,(M.shRX||0)+b+mece,x);TJ.shRZ=lerp(TJ.shRZ,(M.shRZ||0)+0.4*b,x);TJ.elR=lerp(TJ.elR,M.elR-1.1*b+mece,x);TJ.wrR=lerp(TJ.wrR,-0.25+0.9*b,x);}
  if(M.elL!==undefined){const x=u*H.kl;TJ.shLX=lerp(TJ.shLX,(M.shLX||0)+b-mece,x);TJ.shLZ=lerp(TJ.shLZ,(M.shLZ||0)-0.4*b,x);TJ.elL=lerp(TJ.elL,M.elL-1.1*b-mece,x);TJ.wrL=lerp(TJ.wrL,-0.25+0.9*b,x);}
  const dedos=q==="cuenta"?"pinza":q==="abre"||q==="palma"||q==="hombros"?"abierta":"";if(dedos)for(const [l,x] of [[1,hayR],[-1,hayL]])if(x)MANOS.pide(K,l,dedos,0.85*u,200);
  TJ.chRY+=(M.chRY||0)*u;TJ.spRX+=(M.spRX||0)*u;TJ.hdRZ+=(M.hdRZ||0)*u;
}

/* ---- Rubén ---- */
const RUBH={segura:new Set(["base","mira","abajo"]),w:0,q:new THREE.Quaternion(),
  // la izquierda acompaña a media altura; la derecha, con el caño, baja y espera cerca del pecho
  L:[[-0.2,1.1,-0.33],[1.25,-0.35,-0.5]],L2:[[-0.3,1.17,-0.3],[1.1,-0.6,-0.9]],R:[[0.2,1.07,-0.29],[1.3,0.4,0.55]]};
// cuánto corre su ciclo de fumar: si iba a media calada la termina, y con las manos libres se queda conversando
function rubenRitmo(){const H=RUBEN.habla;if(!H||!H.va)return 1;const S=RUBEN.estado(RUBEN.t);return!S.llega&&RUBH.segura.has(S.a)?0:1.5;}
function rubenHabla(dt,S,R0,L0,qR,qL,cab,pe){
  const H=RUBEN.habla;if(!H)return;
  const lib=!S.llega&&RUBH.segura.has(S.a),k=1-Math.exp(-5*dt);RUBH.w+=((H.va&&lib?1:0)-RUBH.w)*k;RUBH.c=(RUBH.c||0)+((H.va?1:0)-(RUBH.c||0))*k*0.7;
  const w=suave(clamp(RUBH.w,0,1)),c=suave(clamp(RUBH.c,0,1)),t=H.t||0;if(w<0.002&&c<0.002)return;
  const n=H.texto?hablaOracion(H):0,b=H.g*0.05,o=RUBH.o=(RUBH.o||0)+(((n%2)?1:0)-(RUBH.o||0))*k*0.7,A=RUBH.L,B=RUBH.L2;
  for(let i=0;i<3;i++){L0[i]=lerp(L0[i],lerp(A[0][i],B[0][i],o),w);R0[i]=lerp(R0[i],RUBH.R[0][i],w*0.8);}
  L0[1]+=w*(b*1.3+0.012*Math.sin(t*2.3));L0[0]-=w*(b*0.6);L0[2]-=w*(b*0.8+0.01*Math.sin(t*1.7));R0[1]+=w*b*0.35;
  const E=RUBH.e||(RUBH.e=new THREE.Euler(0,0,0,"YXZ")),m=i=>lerp(A[1][i],B[1][i],o);qL.slerp(RUBH.q.setFromEuler(E.set(m(0)-b*2,m(1),m(2))),w);
  // mira al que lo escucha, hasta donde da el cuello; el tronco acompaña
  const r=RUBEN.raiz,p=r.getWorldPosition(VOZ_V);let a=Math.atan2(p.x-st.x,p.z-st.z)-r.rotation.y;a-=Math.round(a/6.2832)*6.2832;a=clamp(a,-1.25,1.25);
  RUBH.a=(RUBH.a??a)+(a-(RUBH.a??a))*k;cab[1]=lerp(cab[1],RUBH.a*0.72,c);pe[1]=lerp(pe[1],RUBH.a*0.28,c);
  cab[0]=lerp(cab[0],-0.02,c)+c*(0.03-H.g*0.16);cab[2]+=c*0.05*Math.sin(t*0.9+n);pe[0]-=c*H.g*0.03;
}
// la mandíbula bajo la máscara: un solo molde con los vértices de la cara de la nariz abajo, corridos hacia abajo y adelante
function rubenBoca(m){
  const g=m.geometry,P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,D=new Float32Array(P.count*3),h=m.skeleton.bones.findIndex(b=>b.name==="head");let n=0;
  for(let i=0;i<P.count;i++){
    let w=0;for(let j=0;j<4;j++)if(I.getComponent(i,j)===h)w+=W.getComponent(i,j);if(w<0.5)continue;
    const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=suave(clamp((1.435-y)/0.05,0,1))*suave(clamp((-0.03-z)/0.06,0,1))*suave(clamp((0.12-Math.abs(x))/0.05,0,1))*w;
    if(k>0.01){D[i*3+1]=-0.013*k;D[i*3+2]=0.003*k;n++;}
  }
  if(!n)return;
  g.morphAttributes.position=[new THREE.BufferAttribute(D,3)];g.morphTargetsRelative=true;for(const q of g.userData.lodG||[]){q.morphAttributes.position=g.morphAttributes.position;q.morphTargetsRelative=true;}
  m.updateMorphTargets();RUBEN.boca=n;
}
