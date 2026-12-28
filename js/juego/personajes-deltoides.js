/* Metrorunners · js/juego/personajes-deltoides.js — el hombro se dobla como un hombro: la parte alta de la manga gira solo la mitad que el brazo.
   Antes giraba entera con él, como una pieza rígida, y al apuntar el borde de atrás se abría en punta y dejaba un hueco oscuro.
   Las láminas de la hombrera van todas juntas en su propio hueso (shL3 y shR3), en todos menos la atleta (sueltas): cada una giraba distinto y, al apuntar, se abrían como persiana y la de arriba quedaba mirando a la espalda.
   La tela, solo en las vocaciones de CONFIG.deltoides.gira. En el veterinario se probó dos veces y le hacía una bola. En la médica, las piezas del brazo suben con él sin darse vuelta (enteras).
   Son huesos de ayuda (shL2 y shR2, la tela) en el mismo lugar del hombro, que se acomodan solos. El reparto se hace al final, sobre una copia de los pesos: quien mide la malla
   por huesos (trajes, contextura, manos) ve la de siempre. En primera persona giran con el brazo, como antes (deltoidesEntero).
   Solo dibujo. Números en CONFIG.deltoides. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const DEL_=CONFIG.deltoides,_delQ=new THREE.Quaternion(),_delS=new THREE.Quaternion(),_delT=new THREE.Quaternion(),_delW=new WeakMap();
for(const l of ["L","R"])PR.ORI["sh"+l+"2"]=PR.ORI["sh"+l+"3"]=PR.ORI["sh"+l];
// los huesos de ayuda de un brazo (K.armL o K.armR): el de la tela, que devuelve, y el de la hombrera
function deltoides(A){if(!A.sh2){A.sh2=_delHueso(A);A.sh3=_delHueso(A);A.sh3.userData.gira=DEL_.hombrera;}return A.sh2;}
function _delHueso(A){
  const h=new THREE.Group(),base=h.updateMatrix;h.userData.gira=1;
  h.updateMatrix=function(){
    this.position.copy(A.sh.position);
    if(this.userData.entero)this.quaternion.copy(A.sh.quaternion);
    else{const q=A.sh.quaternion,a=2*Math.acos(Math.min(1,Math.abs(q.w))),t=suave(clamp((a-DEL_.tope[0])/(DEL_.tope[1]-DEL_.tope[0]),0,1)),g=this.userData.gira,l=Math.hypot(q.y,q.w);
      // lo que el brazo se levanta y lo que gira sobre sí mismo, por separado: el hombro acompaña lo primero y casi nada lo segundo (al cruzar el brazo por delante, la hombrera se iba a la espalda)
      if(g<1&&l>1e-4){_delT.set(0,q.y/l,0,q.w/l);_delS.copy(q).multiply(_delQ.copy(_delT).invert());this.quaternion.identity().slerp(_delS,g).multiply(_delQ.identity().slerp(_delT,DEL_.tuerce)).slerp(q,t);}
      else this.quaternion.copy(q);} // casi de vuelta entera, gira con el brazo: a la mitad no se sabría por qué lado
    base.call(this);};
  A.sh.parent.add(h);return h;
}
const deltoidesEntero=K=>{for(const A of [K.armL,K.armR])deltoides(A).userData.entero=A.sh3.userData.entero=true;};
// al vestir a K como voc: deja listos sus dos huesos y devuelve la malla g, repartida
function deltoidesViste(K,voc,g){const u=DEL_.gira[voc];for(const A of [K.armL,K.armR])deltoides(A).userData.gira=u||1;if(!u&&cuerpoEntero(voc))return g; // la gente no lleva hombreras, y su cuerpo se comparte con quien no tiene estos huesos
  return deltoidesPone(g,!!u,DEL_.enteras.includes(voc),DEL_.sueltas.includes(voc));}
// reparte la malla g (cuerpo o piezas de un traje) entre el brazo y sus huesos de ayuda. Una vez por malla
// Una pieza dura que cabe entera en el hombro es una lámina de la hombrera y gira con las demás; si está bajo DEL_.correa es la correa que abraza el brazo, y se queda con él. tela: la manga gira a medias, según su altura
function deltoidesPone(g,tela,enteras,sueltas){
  const H=g.userData.huesos;if(!H||H.includes("shL2")||!H.includes("shL")&&!H.includes("shR"))return g;
  const s0=g.attributes.skinIndex,w0=g.attributes.skinWeight;let r=_delW.get(w0);
  if(!r){
    const s=s0.clone(),w=w0.clone(),I=s.array,W=w.array,P=g.attributes.position,y0=PR.ORI.shL[1],[a,b]=DEL_.alto,n=H.length,R=_trajePartes(g),pz=new Map();
    for(const i of new Set(g.index.array)){const y=P.getY(i),q=pz.get(R(i));if(!q)pz.set(R(i),[y,y]);else{if(y<q[0])q[0]=y;if(y>q[1])q[1]=y;}}
    const pesoDe=(i,j)=>{let v=0;for(let q=0;q<4;q++)if(I[i*4+q]===j)v+=W[i*4+q];return v;},uno=W instanceof Float32Array?1:255;
    for(const h of ["shL","shR"]){const j=H.indexOf(h);if(j>=0)for(const i of new Set(g.index.array)){const q=pz.get(R(i)),v=pesoDe(i,j)/uno;if(v>0){q[2]=Math.min(q[2]??1,v);q[3]=Math.max(q[3]??0,v);}}} // la que reparte distinto sus puntos es tela (la costura de la sisa), no una pieza dura
    for(const [k,h] of ["shL","shR"].entries()){const j=H.indexOf(h);if(j<0)continue;
      for(let i=0;i<P.count;i++){const q0=pz.get(R(i)),dura=q0&&q0[0]>y0+DEL_.pieza&&q0[3]-q0[2]<0.1;const ent=enteras&&q0&&(dura||q0[2]>0.95);const placa=dura&&!sueltas&&q0[1]>y0+DEL_.correa,vara=!dura&&!ent&&!sueltas&&q0&&q0[2]>0.95&&q0[1]>y0+DEL_.pieza&&q0[1]<y0; // vara: un fierro del brazo que termina bajo la hombrera (ingeniero 4): su punta va con ella, si no la atravesaba
        if(!placa&&!ent&&!vara&&(dura&&!sueltas||!tela))continue;
        const f=ent||placa?1:suave(clamp(vara?(P.getY(i)-y0-DEL_.pieza)/0.08:((dura?lerp(q0[1],q0[0],0.3):P.getY(i))-y0-a)/(b-a),0,1)),n2=n+k+(placa||vara?2:0);if(f<=0)continue;
        let e=-1,m=-1;for(let q=0;q<4;q++){const v=W[i*4+q];if(v>0&&I[i*4+q]===j)e=q;else if(m<0||v<W[i*4+m])m=q;}
        if(e<0)continue;const t=W[i*4+e],p=W instanceof Float32Array?t*f:Math.round(t*f);if(p<=0)continue;
        if(p>=t){I[i*4+e]=n2;continue;}
        W[i*4+e]+=W[i*4+m]-p;I[i*4+m]=n2;W[i*4+m]=p;}} // sin lugar libre, sale el hueso que menos pesaba y le deja lo suyo al brazo
    _delW.set(w0,r={s,w});}
  g.setAttribute("skinIndex",r.s);g.setAttribute("skinWeight",r.w);
  g.userData.huesos=[...H,"shL2","shR2","shL3","shR3"];g.userData.lodG=null;
  return g;
}
