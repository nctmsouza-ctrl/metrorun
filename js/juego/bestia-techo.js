/* Metrorunners · js/juego/bestia-techo.js — El Portón en el techo del Templo: dónde se afirma, cómo duerme, cómo despierta y con qué pelea contra los que están en el mirador («La señal»).
   No camina: queda a horcajadas de la nave, con las manos de adelante en las terrazas bajas y la cara a la altura del mirador, a 12 m del borde. Los de arriba tienen dos terrazas y la sala entre medio.
     zarpazo   una mano a la terraza donde estás: se corre a lo largo, o se entra a la sala
     asoma     mete el cráneo por encima del borde y se queda un rato con el rostro afuera
     abrazo    una mano en cada terraza: solo sirve la sala, y ahí brotan huesos del piso
     inhala    igual que abajo, pero siempre termina soplando la terraza · rezo: igual que abajo, también adentro
   Los números, en BES.porton.techo. Mismo archivo para el que manda y para el que se ve (besSube). Script clásico: va después de bestias-suelo.js. */
"use strict";
const BES_ALTO={x:-845,z:30,rumbo:-Math.PI/2,piso:59.4,borde:-803,ancho:[8,52],                 // piso del mirador · desde qué x y entre qué z cuenta como mirador
  manos:{RD:[-826,57],LD:[-826,3],RT:[-870,46],LT:[-870,14]},alcanza:{del:57,tras:0},r:3,        // dónde se afirma · m que alcanza cada brazo desde ahí · m que ocupa una mano apoyada arriba
  terraza:{x:[-795.6,-781.5],z:[[15,21],[39,45]]},                                               // norte y sur
  duerme:{agacha:10,pit:-3,cuello:-4,cabP:-7,boca:.15}};
BES.porton.techo={zarpa:{sube:[1.2,1.1,1.0],fija:[.75,.62,.5],alto:20,r:5.6,x:[-792.5,-785.5]},asoma:{aviso:1.5,r:8.5,dano:46,queda:[3.4,3,2.6],lado:11,lar:-7},
  abrazo:{sube:1.7,fija:.9,r:8.6,queda:4.2,pulsos:4,cada:.75,aviso:1.05,rezo:2.6,dano:20},onda:{v:13,alto:1.2,dano:22,max:15,r0:4,espera:.4}};
// 0: en la sala o afuera del mirador · -1: terraza norte · 1: terraza sur
function besTerraza(x,z){const T=BES_ALTO.terraza;if(x<T.x[0]-1||x>T.x[1])return 0;return z>T.z[0][0]-1&&z<T.z[0][1]?-1:z>T.z[1][0]&&z<T.z[1][1]+1?1:0;}
// lo más alto que hay en cada punto, parejo: los techos de la nave y el piso del mirador
function besTecha(x,z){
  const A=BES_ALTO;if(!BES_S.listo)return 0;if(x>A.borde)return z>A.ancho[0]&&z<A.ancho[1]?A.piso:besSuelo(x,z);
  const T=BES_T,u=clamp(x-T.x0-0.5,0,T.w-1.001),v=clamp(z-T.z0-0.5,0,T.h-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*T.w+i,f=k=>Math.max(BES_S.G[k],BES_S.A[k]);
  return(f(k)*(1-a)+f(k+1)*a)*(1-b)+(f(k+T.w)*(1-a)+f(k+T.w+1)*a)*b;
}
const besAgarra=(P,o)=>{const m=BES_ALTO.manos[P.k];o.x=m[0];o.z=m[1];};
// deja a la bestia b (recién hecha con suelo besTecha) afirmada arriba
function besSube(b){
  const A=BES_ALTO,c=Math.cos(A.rumbo),s=Math.sin(A.rumbo);b.fija=true;b.tope=P=>P.del?A.alcanza.del:A.alcanza.tras;
  for(const P of b.pat){const [x,z]=A.manos[P.k],dx=x-A.x,dz=z-A.z;P.tp=b.tope(P);P.an.x=dx*c-dz*s;P.an.z=dx*s+dz*c;P.pos.set(x,0,z);P.rum=P.rde=P.ra=A.rumbo;b._asienta(P);}
  return b;
}
const BES_CAMPO_ALTO={lejos:()=>999,tapia:()=>false,cruza:()=>false,meta:(b,j)=>j,guia(){},saca(){}};
{
const hip=Math.hypot;
Object.assign(BestiaPelea.prototype,{
  // dormido: tirado sobre la nave, con el cráneo cerrado. Lo mueve solo la respiración
  acuesta(){this.duerme=true;this.b.clava=true;this.b.brio=.5;Object.assign(this.b.post,BES_ALTO.duerme);},
  *amanece(){const b=this.b;this.duerme=false;b.clava=true;b.brio=.7;this.emite("nota",{});yield* this.esp(1.3);this.emite("tiembla",{T:2.4});this.post({agacha:15,pit:-5,cuello:-12,cabP:-16,boca:.1},.8);yield* this.esp(2);
    this.post({agacha:3,pit:0,cuello:4,cabP:0,boca:.2},1);this.emite("tierra",{x:b.x,z:b.z,f:1.2});yield* this.esp(1.8);yield* this.ruge(true);},
  _pesoAlto(j){const f=this.fase,t=besTerraza(j.x,j.z)&&!j.cubierto,W=t?{zarpazo:3,inhala:1.5,rezo:.9,asoma:[.7,1.6,1.9][f-1]}:{rezo:2};if(f>1)W.abrazo=t?1.3:1;
    for(const k in W)W[k]*=(k===this.ult&&k!=="rezo"?k==="zarpazo"?.45:.08:1)/(1+(this.cansa[k]||0));return W;},
  // a dónde va la mano: a lo largo de la terraza, siempre centrada en ella
  _aTerraza(j,t,le){const Z=BES_ALTO.terraza.z[t<0?0:1],X=this.C.techo.zarpa.x,q=j&&j.hp>0?this.lleva(j,le):{x:(X[0]+X[1])/2};return{x:Math.max(X[0],Math.min(X[1],q.x)),z:(Z[0]+Z[1])/2};},
  *zarpazo(j){const C=this.C.techo.zarpa,b=this.b;let t=besTerraza(j.x,j.z);if(!t)return;b.brio=2;this.mira=j;const re=this.varia("zarpazo",this.fase>1?["seca","onda","doble"]:["seca","onda"]);
    for(let i=0,n=re==="doble"?2:1;i<n;i++){const P=b.pat.find(p=>p.k===(t<0?"LD":"RD"));yield* this.hasta(()=>b.libre(P.k),3);if(!b.libre(P.k))return;const a=t;
      const M=this.mano(P,j,{sube:this.de(C.sube)*(i?.8:1),fija:this.de(C.fija),alto:C.alto,r:C.r,queda:.6,blanco:()=>this._aTerraza(j,a,.25),alPegar:re==="onda"?P=>this.anillo(P.pos.x,P.pos.z,{...this.C.techo.onda,que:"onda"}):null});
      if(!M)return;yield* this.hasta(()=>M.et>=2);if(i+1<n){t=besTerraza(j.x,j.z)||t;}yield* this.hasta(()=>P.man!==M);}},
  *asoma(j){const C=this.C.techo.asoma,b=this.b,t=besTerraza(j.x,j.z);if(!t)return;const q=this._aTerraza(j,t,.2);b.clava=true;this.mira=j;this.emite("abre",{});this.post({agacha:-1,cuello:12,cabP:14,lado:t*C.lado,lar:4,boca:.12},1.8);
    this.circulo(q.x-1.5,q.z,C.r,C.aviso,C.dano,{que:"cuerpo",clase:"cuerpoAlto",empuja:12});yield* this.esp(C.aviso-.35);this.post({agacha:2,cuello:-7,cabP:-6,lado:t*C.lado,lar:C.lar,boca:.2},4);yield* this.esp(.35);this.emite("tierra",{x:q.x,z:q.z,f:1.4});b.pulsa("y",-2,.16);
    this.post({agacha:2,cuello:-4,cabP:0,lado:t*C.lado,lar:C.lar,boca:1.07,reza:1},2.2);this.caida=true;yield* this.esp(this.de(C.queda));this.caida=false;this.limpia();b.brio=1.8;yield* this.esp(.9);},
  *abrazo(){const C=this.C.techo.abrazo,b=this.b;yield* this.hasta(()=>!b.pat.some(P=>P.aire),4);b.brio=1.8;b.clava=true;this.emite("abre",{});const L=[];
    for(const [k,t] of [["LD",-1],["RD",1]]){const P=b.pat.find(p=>p.k===k);L.push([P,this.mano(P,this.obj,{sube:C.sube,fija:C.fija+(t>0?.25:0),alto:18,r:C.r,queda:C.queda,blanco:()=>this._aTerraza(null,t,0)})]);}
    yield* this.hasta(()=>L.every(([,M])=>!M||M.et>=2));this.post({agacha:3,cuello:6,cabP:4,boca:1.06,reza:1},2);
    for(let i=0;i<C.pulsos;i++){for(const q of this.vivos()){const p=this.lleva(q,C.aviso*(i%2?.7:0));this.circulo(p.x,p.z,C.rezo,C.aviso,C.dano,{que:"rezo",clase:"rezo",y:q.piso});}yield* this.esp(C.cada);}
    yield* this.hasta(()=>L.every(([P,M])=>P.man!==M||!M),6);this.limpia();}
});
}
