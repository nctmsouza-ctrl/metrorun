/* Metrorunners · js/juego/bestia-techo.js — El Portón en el techo del Templo: dónde se afirma, cómo duerme, cómo despierta y con qué pelea contra los que están en el mirador («La señal»).
   No camina: abraza la torre por detrás, con las manos de adelante agarradas de lo alto de las dos alas (se le ven desde la explanada) y las de atrás en el techo de la cabecera. La cara queda a la altura del mirador, a 12 m del borde. Los de arriba tienen dos terrazas y la sala entre medio.
   Duerme mal (suena): respira hondo, cambia el peso, vuelve a agarrarse, tirita, y cada tanto se incorpora, se asoma por un costado de la torre y se deja caer.
     zarpazo   una mano a la terraza donde estás: se corre a lo largo, o se entra a la sala
     asoma     mete el cráneo por encima del borde y se queda un rato con el rostro afuera
     abrazo    una mano en cada terraza: solo sirve la sala, y ahí brotan huesos del piso
     inhala    igual que abajo, pero siempre termina soplando la terraza · rezo: igual que abajo, también adentro
   Los números, en BES.porton.techo. Mismo archivo para el que manda y para el que se ve (besSube). Script clásico: va después de bestias-suelo.js. */
"use strict";
const BES_ALTO={x:-845,z:30,rumbo:-Math.PI/2,piso:59.4,borde:-803,ancho:[8,52],                 // piso del mirador · desde qué x y entre qué z cuenta como mirador
  manos:{RD:[-794,55.6,-.12],LD:[-794,4.4,.12],RT:[-849,44,0],LT:[-849,16,0]},alcanza:{del:57,tras:0},r:3, // dónde se afirma y cuánto gira cada mano · m que alcanza cada brazo desde ahí · m que ocupa una mano apoyada arriba
  base:{pit:-6,lar:8,agacha:11},                                                                 // con las manos tan altas el cuerpo queda empinado: esto lo devuelve a su lugar, y todo lo demás se suma encima
  terraza:{x:[-795.6,-781.5],z:[[15,21],[39,45]],orilla:2.2},                                               // norte y sur · m que la mano se carga hacia la orilla, para no meterse en la linterna
  duerme:{agacha:8,pit:-4,lar:9,cuello:-10,cabP:-12,boca:.24},
  // su sueño: s de descanso entre una cosa y otra · qué hace y cuán seguido · al asomarse: hasta dónde se estira y hacia dónde mira (rad, hacia afuera)
  sueno:{quieto:[3,7],vuelve:{alto:9,sube:2.2,fija:.4,cae:.6,vel:16,queda:.3,peso:.45},hace:{acomoda:3,agarra:3,tirita:1.6,asoma:2.4,bosteza:1.6},asoma:{post:{agacha:-1,pit:-6,cuello:-2,cabP:-5,lado:22,tuerce:20,rol:6,lar:-11,boca:.3},mira:[.5,.15,.75]}}};
BES.porton.techo={zarpa:{sube:[1.2,1.1,1.0],fija:[.75,.62,.5],alto:20,r:5.6,x:[-792.5,-785.5]},asoma:{aviso:1.5,r:8.5,dano:46,queda:[3.4,3,2.6],lado:12,lar:-4,mira:.18},
  abrazo:{sube:1.7,fija:.9,r:8.6,queda:4.2,pulsos:4,cada:.75,aviso:1.05,rezo:2.6,dano:20},onda:{v:13,alto:1.2,dano:22,max:15,r0:4,espera:.4}};
// 0: en la sala o afuera del mirador · -1: terraza norte · 1: terraza sur
function besTerraza(x,z){const T=BES_ALTO.terraza;if(x<T.x[0]-1||x>T.x[1])return 0;return z>T.z[0][0]-1&&z<T.z[0][1]?-1:z>T.z[1][0]&&z<T.z[1][1]+1?1:0;}
// lo más alto que hay en cada punto, parejo: los techos de la nave y de las alas, y el piso del mirador
function besTecha(x,z){
  const A=BES_ALTO;if(!BES_S.listo)return 0;if(x>A.borde&&z>A.ancho[0]&&z<A.ancho[1])return A.piso;
  const T=BES_T,u=clamp(x-T.x0-0.5,0,T.w-1.001),v=clamp(z-T.z0-0.5,0,T.h-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*T.w+i,f=k=>Math.max(BES_S.G[k],BES_S.A[k]);
  return(f(k)*(1-a)+f(k+1)*a)*(1-b)+(f(k+T.w)*(1-a)+f(k+T.w+1)*a)*b;
}
const besAgarra=(P,o)=>{const m=BES_ALTO.manos[P.k];o.x=m[0];o.z=m[1];};
// deja a la bestia b (recién hecha con suelo besTecha) afirmada arriba
function besSube(b){
  const A=BES_ALTO,c=Math.cos(A.rumbo),s=Math.sin(A.rumbo);b.fija=true;b.alta=A.piso-2;b.base=A.base;b.tope=P=>P.del?A.alcanza.del:A.alcanza.tras;
  for(const P of b.pat){const [x,z,g]=A.manos[P.k],dx=x-A.x,dz=z-A.z;P.tp=b.tope(P);P.an.x=dx*c-dz*s;P.an.z=dx*s+dz*c;P.pos.set(x,0,z);P.gira=g;P.rum=P.rde=P.ra=A.rumbo+g;b._asienta(P);}
  return b;
}
const BES_CAMPO_ALTO={lejos:()=>999,tapia:()=>false,cruza:()=>false,meta:(b,j)=>j,guia(){},saca(){}};
{
const hip=Math.hypot;
Object.assign(BestiaPelea.prototype,{
  // dormido: echado sobre la nave, con el cráneo casi cerrado
  acuesta(){const b=this.b;this.duerme=b.sueno=true;b.clava=true;this._echa({},.5);this.at="duerme";this.g=this.suena();},
  _echa(o,br){const p=this.b.post;delete p.reza;this.post({lado:0,rol:0,tuerce:0,cabR:0,pecho:0,...BES_ALTO.duerme,...o},br);},
  // duerme mal. Nunca termina: descansa un rato y hace algo, sin repetir lo último
  *suena(){const S=BES_ALTO.sueno,az=(a,b)=>a+(b-a)*this.az();let ult="",s=1;const b=this.b;
    for(const P of b.pat){const [x,z]=BES_ALTO.manos[P.k];if(Math.hypot(P.pos.x-x,P.pos.z-z)<3)continue;yield* this.hasta(()=>b.libre(P.k),6);if(b.manotazo(P.k,{...S.vuelve,blanco:()=>({x,z})}))yield* this.hasta(()=>!P.man,7);} // si se vuelve a echar tras pelear, primero se agarra
    while(true){this._echa({cabR:az(-5,5),lado:az(-1.5,1.5),rol:az(-1.5,1.5)},.6);this.cabY=az(-.3,.3);yield* this.esp(az(...S.quieto));
      const L=Object.keys(S.hace).filter(k=>k!==ult);let q=this.az()*L.reduce((t,k)=>t+S.hace[k],0);for(const k of L){ult=k;if((q-=S.hace[k])<0)break;}s=-s;yield* this["_su_"+ult](s,az);}},
  // cambia el peso de un lado al otro, con todo el lomo
  *_su_acomoda(s){this._echa({lado:s*6,rol:s*3,tuerce:-s*5,agacha:4,lar:9,cabR:s*4},.9);this.cabY=-s*.25;yield* this.esp(3.4);this._echa({lado:-s*5,rol:-s*3,tuerce:s*4,agacha:7,lar:9,cabR:-s*4},.9);this.cabY=s*.2;yield* this.esp(3);this.b.pulsa("y",-1.6,.3);this.emite("huele",{});yield* this.esp(1.4);},
  // suelta una mano, la levanta y se vuelve a agarrar un poco más allá
  *_su_agarra(s,az){const b=this.b,P=b.pat.find(p=>p.k===(s>0?"RD":"LD")),m=BES_ALTO.manos[P.k],q={x:m[0]+az(-2,.6),z:m[1]+s*az(-.4,.3)};if(!b.libre(P.k))return;this._echa({agacha:6,rol:-s*3,lado:-s*3,cabR:-s*6},.9);this.cabY=-s*.4;yield* this.esp(1.2);
    if(b.manotazo(P.k,{alto:11,sube:2.6,fija:.7,cae:.62,vel:6,queda:.4,peso:.45,blanco:()=>q}))yield* this.hasta(()=>!P.man,7);yield* this.esp(.8);},
  // un mal sueño: tirita entero y los brazos chicos rezan
  *_su_tirita(s){this.emite("reza",{});this._echa({reza:1,agacha:7,cuello:-6,boca:.42},1.3);for(let i=0;i<7;i++){this.b.pulsa("rol",(i%2?-1:1)*.05,.12);this.b.pulsa("cabX",(i%2?-.5:.5),.12);yield* this.esp(.34);}yield* this.esp(1.4);},
  // se incorpora a medias, saca la cabeza por un costado de la torre, mira y se deja caer. Primero al lado y después adelante: la torre queda entre medio
  *_su_asoma(s){const A=BES_ALTO.sueno.asoma,q={...A.post,lado:s*A.post.lado,tuerce:-s*A.post.tuerce,rol:s*A.post.rol};this.emite("nota",{});this._echa({agacha:3,pit:0,cuello:0,boca:.3},.9);yield* this.esp(1.8);this._echa({...q,lar:4},.85);this.cabY=0;yield* this.esp(3);this.post({lar:q.lar},.85);this.cabY=s*A.mira[0];yield* this.esp(3);
    this.emite("abre",{});this.b.post.boca=.7;for(const k of [1,2]){this.cabY=s*A.mira[k];yield* this.esp(2.4);}this.b.post.boca=.24;this.cabY=0;this.post({lar:6},.9);yield* this.esp(2.6);
    this._echa({agacha:1,lado:s*4,lar:9},.8);yield* this.esp(3);this._echa({agacha:9,lar:9.5,cabP:-10},1.7);yield* this.esp(.9);this.b.pulsa("y",-3,.2);this.emite("tierra",{x:this.b.x,z:this.b.z,f:.7});yield* this.esp(1.6);},
  // estira el cuello y abre el cráneo hacia el cielo
  *_su_bosteza(s){this._echa({agacha:2,pit:2,cuello:6,cabP:10,boca:.17},.8);this.cabY=0;yield* this.esp(2.2);this.emite("abre",{});this._echa({agacha:0,pit:4,cuello:16,cabP:22,boca:1.02,reza:.8,cabR:s*5},.9);yield* this.esp(1.2);this.emite("nota",{});yield* this.esp(2.8);this._echa({agacha:8},.8);yield* this.esp(2);},
  *amanece(){const b=this.b;b.suelta();b.sueno=this.duerme=false;delete b.post.reza;this.limpia();this.cabY=null;b.clava=true;b.brio=.7;this.emite("nota",{});yield* this.esp(1.3);this.emite("tiembla",{T:2.4});this.post({agacha:15,pit:-5,cuello:-12,cabP:-16,boca:.1},.8);yield* this.esp(2);
    this.post({agacha:3,pit:0,cuello:4,cabP:0,boca:.2},1);this.emite("tierra",{x:b.x,z:b.z,f:1.2});yield* this.esp(1.8);yield* this.ruge(true);},
  _pesoAlto(j){const f=this.fase,t=besTerraza(j.x,j.z)&&!j.cubierto,W=t?{zarpazo:3,inhala:1.5,rezo:.9,asoma:[.7,1.6,1.9][f-1]}:{rezo:2};if(f>1)W.abrazo=t?1.3:1;
    for(const k in W)W[k]*=(k===this.ult&&k!=="rezo"?k==="zarpazo"?.45:.08:1)/(1+(this.cansa[k]||0));return W;},
  // a dónde va la mano: a lo largo de la terraza, siempre centrada en ella
  _aTerraza(j,t,le){const Z=BES_ALTO.terraza.z[t<0?0:1],X=this.C.techo.zarpa.x,q=j&&j.hp>0?this.lleva(j,le):{x:(X[0]+X[1])/2};return{x:Math.max(X[0],Math.min(X[1],q.x)),z:(Z[0]+Z[1])/2+t*BES_ALTO.terraza.orilla};},
  *zarpazo(j){const C=this.C.techo.zarpa,b=this.b;let t=besTerraza(j.x,j.z);if(!t)return;b.brio=2;this.mira=j;const re=this.varia("zarpazo",this.fase>1?["seca","onda","doble"]:["seca","onda"]);
    for(let i=0,n=re==="doble"?2:1;i<n;i++){const P=b.pat.find(p=>p.k===(t<0?"LD":"RD"));yield* this.hasta(()=>b.libre(P.k),3);if(!b.libre(P.k))return;const a=t;
      const M=this.mano(P,j,{sube:this.de(C.sube)*(i?.8:1),fija:this.de(C.fija),alto:C.alto,r:C.r,queda:.6,blanco:()=>this._aTerraza(j,a,.25),alPegar:re==="onda"?P=>this.anillo(P.pos.x,P.pos.z,{...this.C.techo.onda,que:"onda"}):null});
      if(!M)return;yield* this.hasta(()=>M.et>=2);if(i+1<n){t=besTerraza(j.x,j.z)||t;}yield* this.hasta(()=>P.man!==M);}},
  *asoma(j){const C=this.C.techo.asoma,b=this.b,t=besTerraza(j.x,j.z);if(!t)return;const q=this._aTerraza(j,t,.2);b.clava=true;this.mira=j;this.emite("abre",{});this.cabY=t*C.mira;this.post({agacha:-1,cuello:12,cabP:14,lado:t*C.lado,lar:4,boca:.12},1.8); // la cabeza derecha: si sigue al jugador, una hoja del cráneo se mete en la linterna
    this.circulo(q.x-1.5,q.z,C.r,C.aviso,C.dano,{que:"cuerpo",clase:"cuerpoAlto",empuja:12});yield* this.esp(C.aviso-.35);this.post({agacha:-1,cuello:-5,cabP:-4,lado:t*C.lado,lar:C.lar,boca:.2},4);yield* this.esp(.35);this.emite("tierra",{x:q.x,z:q.z,f:1.4});b.pulsa("y",-2,.16);
    this.post({agacha:-1,cuello:-4,cabP:0,lado:t*C.lado,lar:C.lar,boca:1.07,reza:1},2.2);this.caida=true;yield* this.esp(this.de(C.queda));this.caida=false;delete b.post.reza;this.post({agacha:-2,cuello:2,cabP:6,lado:t*C.lado,lar:6},2.4);yield* this.esp(.55);this.post({boca:.12},2.4);yield* this.esp(.55);this.limpia();b.brio=1.8;yield* this.esp(.4);}, // sale abierta y recién atrás se cierra
  *abrazo(){const C=this.C.techo.abrazo,b=this.b;yield* this.hasta(()=>!b.pat.some(P=>P.aire),4);b.brio=1.8;b.clava=true;this.emite("abre",{});this.post({lar:-1.5});const L=[];
    for(const [k,t] of [["LD",-1],["RD",1]]){const P=b.pat.find(p=>p.k===k);L.push([P,this.mano(P,this.obj,{sube:C.sube,fija:C.fija+(t>0?.25:0),alto:18,r:C.r,queda:C.queda,blanco:()=>this._aTerraza(null,t,0)})]);}
    yield* this.hasta(()=>L.every(([,M])=>!M||M.et>=2));this.post({agacha:3,cuello:6,cabP:4,boca:1.06,reza:1},2);
    for(let i=0;i<C.pulsos;i++){for(const q of this.vivos()){const p=this.lleva(q,C.aviso*(i%2?.7:0));this.circulo(p.x,p.z,C.rezo,C.aviso,C.dano,{que:"rezo",clase:"rezo",y:q.piso});}yield* this.esp(C.cada);}
    yield* this.hasta(()=>L.every(([P,M])=>P.man!==M||!M),6);this.limpia();}
});
}
