/* Metrorunners · js/juego/personajes-deltoides.js — el hombro se dobla como un hombro: la parte alta de la manga gira solo la mitad que el brazo.
   Antes giraba entera con él, como una pieza rígida, y al apuntar el borde de atrás se abría en punta y dejaba un hueco oscuro.
   Solo en las vocaciones de CONFIG.deltoides.gira: en las de manga ancha se probó y la inflaba.
   Son dos huesos de ayuda (shL2 y shR2) en el mismo lugar del hombro, que se acomodan solos. El reparto se hace al final, sobre una copia de los pesos: quien mide la malla
   por huesos (trajes, contextura, manos) ve la de siempre. En primera persona giran con el brazo, como antes (deltoidesEntero).
   Solo dibujo. Números en CONFIG.deltoides. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const DEL_=CONFIG.deltoides,_delQ=new THREE.Quaternion(),_delW=new WeakMap();
for(const l of ["L","R"])PR.ORI["sh"+l+"2"]=PR.ORI["sh"+l];
// el hueso de ayuda de un brazo (K.armL o K.armR)
function deltoides(A){
  if(A.sh2)return A.sh2;
  const h=A.sh2=new THREE.Group(),base=h.updateMatrix;h.userData.gira=1;
  h.updateMatrix=function(){
    this.position.copy(A.sh.position);
    if(this.userData.entero)this.quaternion.copy(A.sh.quaternion);
    else{const q=A.sh.quaternion,a=2*Math.acos(Math.min(1,Math.abs(q.w))),k=lerp(this.userData.gira,1,suave(clamp((a-DEL_.tope[0])/(DEL_.tope[1]-DEL_.tope[0]),0,1)));this.quaternion.copy(_delQ.identity()).slerp(q,k);} // casi de vuelta entera, gira con el brazo: a la mitad no se sabría por qué lado
    base.call(this);};
  A.sh.parent.add(h);return h;
}
const deltoidesEntero=K=>{for(const A of [K.armL,K.armR])deltoides(A).userData.entero=true;};
// al vestir a K como voc: deja listos sus dos huesos y devuelve la malla g, repartida si esa vocación lo usa
function deltoidesViste(K,voc,g){const u=DEL_.gira[voc];for(const A of [K.armL,K.armR])deltoides(A).userData.gira=u||1;return u?deltoidesPone(g):g;}
// reparte la malla g (cuerpo o piezas de un traje) entre el brazo y su hueso de ayuda. Una vez por malla
function deltoidesPone(g){
  const H=g.userData.huesos;if(!H||H.includes("shL2")||!H.includes("shL")&&!H.includes("shR"))return g;
  const s0=g.attributes.skinIndex,w0=g.attributes.skinWeight;let r=_delW.get(w0);
  if(!r){
    const s=s0.clone(),w=w0.clone(),I=s.array,W=w.array,P=g.attributes.position,y0=PR.ORI.shL[1],[a,b]=DEL_.alto,n=H.length;
    for(const [k,h] of ["shL","shR"].entries()){const j=H.indexOf(h);if(j<0)continue;
      for(let i=0;i<P.count;i++){const f=suave(clamp((P.getY(i)-y0-a)/(b-a),0,1));if(f<=0)continue;
        let e=-1,m=-1;for(let q=0;q<4;q++){const v=W[i*4+q];if(v>0&&I[i*4+q]===j)e=q;else if(m<0||v<W[i*4+m])m=q;}
        if(e<0)continue;const t=W[i*4+e],p=W instanceof Float32Array?t*f:Math.round(t*f);if(p<=0)continue;
        if(p>=t){I[i*4+e]=n+k;continue;}
        W[i*4+e]+=W[i*4+m]-p;I[i*4+m]=n+k;W[i*4+m]=p;}} // sin lugar libre, sale el hueso que menos pesaba y le deja lo suyo al brazo
    _delW.set(w0,r={s,w});}
  g.setAttribute("skinIndex",r.s);g.setAttribute("skinWeight",r.w);
  g.userData.huesos=[...H,"shL2","shR2"];g.userData.lodG=null;
  return g;
}
