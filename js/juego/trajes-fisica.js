/* Metrorunners · js/juego/trajes-fisica.js — lo que cuelga de los trajes: capas, cintas, cadenas, lazos, mangueras, faldones.
   Cada cosa es una cadena corta de huesos que se mueve como péndulo (Verlet): conserva algo de su velocidad, cae, la empuja el viento, vuelve de a
   poco a su forma, no se dobla más que su tope y no atraviesa el cuerpo (cápsulas). Los números de cada una vienen con el traje
   (tools/blender/trajes/piezas.py, cuelga). Solo dibujo: no toca reglas ni red, y por eso no usa el azar de las reglas.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const _tv=new THREE.Vector3(),_tu=new THREE.Vector3(),_tw=new THREE.Vector3(),_tq=new THREE.Quaternion(),_tq2=new THREE.Quaternion(),_te=new THREE.Vector3();
/* cápsulas del cuerpo: [hueso a, punto, hueso b, punto, radio] con los puntos respecto de cada hueso (m) */
const TRAJE_CAPS=[["hips",[0,-0.02,0],"chest",[0,0.14,0],0.165],["chest",[0,0.2,0],"head",[0,0.16,0],0.1],["thL",[0,0,0],"knL",[0,0,0],0.095],["thR",[0,0,0],"knR",[0,0,0],0.095],["knL",[0,0,0],"anL",[0,0,0],0.075],["knR",[0,0,0],"anR",[0,0,0],0.075]];
function trajeCadenas(cad){
  return {t:0,acc:0,listo:false,caps:TRAJE_CAPS.map(()=>new Float64Array(7)),L:cad.map(c=>{const X=c.q.x,n=X.length;
    return {...c,n,r:X.map(x=>new THREE.Vector3(x[0]-c.po[0],x[1]-c.po[1],x[2]-c.po[2])),fr:c.fo?new THREE.Vector3(X[n-1][0]-c.fo[0],X[n-1][1]-c.fo[1],X[n-1][2]-c.fo[2]):null,
      d:X.slice(1).map((x,i)=>new THREE.Vector3(x[0]-X[i][0],x[1]-X[i][1],x[2]-X[i][2])),P:new Float64Array(n*3),A:new Float64Array(n*3),R:new Float64Array(n*3)};})};
}
function _trajeEn(o,g,v){_tv.copy(v).applyMatrix4(g.matrixWorld);o[0]=_tv.x;o[1]=_tv.y;o[2]=_tv.z;}
const _tf=[0,0,0];
// un cuadro. pos: donde está parado el personaje (suelo)
function trajeFisica(K,dt){
  const C=K.cuelga;if(!C||!K.player.visible||!(dt>0))return;
  if(K!==CUERPO&&typeof camera!=="undefined"&&K.player.parent===scene&&K.player.position.distanceToSquared(camera.position)>CONFIG.trajes.lejos**2){if(C.listo){C.listo=false;for(const c of C.L)for(const g of c.G)g.quaternion.set(0,0,0,1);}return;}
  K.player.updateMatrixWorld(true);
  const G=C.gr||(C.gr=PR.grupos(K)),piso=K.player.matrixWorld.elements[13]+0.015,an=K.M?K.M.f:1;
  TRAJE_CAPS.forEach(([a,pa,b,pb,r],i)=>{const c=C.caps[i];_trajeEn(_tf,G[a],_te.set(...pa));c[0]=_tf[0];c[1]=_tf[1];c[2]=_tf[2];_trajeEn(_tf,G[b],_te.set(...pb));c[3]=_tf[0];c[4]=_tf[1];c[5]=_tf[2];c[6]=r*(i?1:1.04*an);});
  let salto=!C.listo;
  for(const c of C.L){for(let i=0;i<c.n;i++){_tv.copy(c.r[i]).applyMatrix4(c.p.matrixWorld);c.R[i*3]=_tv.x;c.R[i*3+1]=_tv.y;c.R[i*3+2]=_tv.z;}
    if(Math.hypot(c.R[0]-c.P[0],c.R[1]-c.P[1],c.R[2]-c.P[2])>1.5)salto=true;} // reaparición o ascensor: se acomoda de una vez
  if(salto){for(const c of C.L){c.P.set(c.R);c.A.set(c.R);}C.listo=true;C.acc=0;}
  C.acc=Math.min(C.acc+dt,0.05);const h=1/60,N=Math.floor(C.acc/h+1e-6);C.acc-=N*h;
  for(let s=0;s<N;s++){C.t+=h;for(const c of C.L)_trajePaso(c,C,h,(s+1)/N,piso);}
  for(const c of C.L)_trajeGira(c);
}
function _trajePaso(c,C,h,u,piso){
  const {P,A,R,n,q}=c,vi=q.v*(CONFIG.trajes.viento||0),w=vi*(0.6+0.4*Math.sin(C.t*1.7)+0.3*Math.sin(C.t*4.3+q.x[0][0]*9));
  const fin=c.f?(_trajeEn(_tf,c.f,c.fr),1):0;
  P[0]+=(R[0]-P[0])*u;P[1]+=(R[1]-P[1])*u;P[2]+=(R[2]-P[2])*u;
  for(let i=1;i<n;i++){const k=i*3;
    for(let j=0;j<3;j++){const v=(P[k+j]-A[k+j])*q.a;A[k+j]=P[k+j];P[k+j]+=clamp(v,-0.25,0.25);}
    P[k+1]-=9.8*q.g*h*h;P[k]+=w*0.8*h*h;P[k+2]+=w*0.6*Math.cos(C.t*0.9+i)*h*h;
    // vuelve a su forma: lo que falta respecto de donde estaría si fuera rígida
    const f=q.r*(1.2-i/n);for(let j=0;j<3;j++)P[k+j]+=(R[k+j]-P[k+j])*f;}
  for(let it=0;it<3;it++){
    if(fin){const k=(n-1)*3;P[k]=_tf[0];P[k+1]=_tf[1];P[k+2]=_tf[2];
      for(let i=n-2;i>0;i--)_trajeLargo(P,i*3,(i+1)*3,c.d[i].length());}
    for(let i=1;i<n;i++){const k=i*3;
      if(q.c)for(const b of C.caps){ // afuera del cuerpo
        const ax=b[3]-b[0],ay=b[4]-b[1],az=b[5]-b[2],t=clamp(((P[k]-b[0])*ax+(P[k+1]-b[1])*ay+(P[k+2]-b[2])*az)/(ax*ax+ay*ay+az*az+1e-9),0,1),x=P[k]-b[0]-ax*t,y=P[k+1]-b[1]-ay*t,z=P[k+2]-b[2]-az*t,l=Math.hypot(x,y,z);
        if(l<b[6]&&l>1e-5){const e=(b[6]-l)/l;P[k]+=x*e;P[k+1]+=y*e;P[k+2]+=z*e;}}
      if(P[k+1]<piso)P[k+1]=piso;
      _trajeLargo(P,k,k-3,c.d[i-1].length());
      // tope de giro respecto de su forma
      _tu.set(R[k]-R[k-3],R[k+1]-R[k-2],R[k+2]-R[k-1]);const L=_tu.length();_tu.divideScalar(L||1);_tv.set(P[k]-P[k-3],P[k+1]-P[k-2],P[k+2]-P[k-1]).normalize();
      const a=Math.acos(clamp(_tu.dot(_tv),-1,1));if(a>q.t){_tw.crossVectors(_tu,_tv);if(_tw.lengthSq()>1e-9){_tu.applyAxisAngle(_tw.normalize(),q.t).multiplyScalar(c.d[i-1].length());P[k]=P[k-3]+_tu.x;P[k+1]=P[k-2]+_tu.y;P[k+2]=P[k-1]+_tu.z;}}}
  }
}
// deja el punto k a la distancia L del punto o
function _trajeLargo(P,k,o,L){const x=P[k]-P[o],y=P[k+1]-P[o+1],z=P[k+2]-P[o+2],l=Math.hypot(x,y,z)||1e-6,e=L/l;P[k]=P[o]+x*e;P[k+1]=P[o+1]+y*e;P[k+2]=P[o+2]+z*e;}
function _trajeGira(c){
  c.p.getWorldQuaternion(_tq);
  for(let i=0;i<c.n-1;i++){const k=i*3,P=c.P;
    _tv.set(P[k+3]-P[k],P[k+4]-P[k+1],P[k+5]-P[k+2]).applyQuaternion(_tq2.copy(_tq).invert()).normalize();
    c.G[i].quaternion.setFromUnitVectors(_tu.copy(c.d[i]).normalize(),_tv);_tq.multiply(c.G[i].quaternion);}
}
