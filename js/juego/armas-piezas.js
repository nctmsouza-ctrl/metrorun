/* Metrorunners · js/juego/armas-piezas.js — las piezas de las armas que se mueven solas: corredera, martillo, tambor, guardamano de la bombeo, manija del cerrojo y palancas.
   Los modelos de Blender traen cada pieza como un bulto aparte dentro de la misma malla: aquí se reconocen por el lugar de su centro (PIEZAS) y se separan en su
   propia malla, con la misma textura. Los tiempos siguen a los sonidos de audio.js (TONOS). Solo dibujo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de retroceso.js). */
"use strict";
/* por arma: [nombre, ¿el centro (x, y, z) del bulto es de esta pieza?]. Coordenadas del arma: empuñadura en el origen, cañón hacia -z, arriba +y */
const PIEZAS={
  pistol:[["corredera",(x,y,z)=>y>0.0495&&z>-0.145&&z<0.037&&!(y>0.06&&y<0.065&&Math.abs(x)<0.005)],["martillo",(x,y,z)=>z>0.045&&y>0.045]],
  revolver:[["tambor",(x,y,z)=>Math.hypot(x,y-0.047)<0.0235&&z<-0.018&&z>-0.0755],["martillo",(x,y,z)=>z>0.028&&y>0.055]],
  bombeo:[["guardamano",(x,y,z)=>z<-0.22&&z>-0.43&&y>0.032&&y<0.0365&&z!==-0.37],["perno",(x,y,z)=>x>0.0198&&y>0.045&&z<-0.04&&z>-0.065]],
  cerrojo:[["manija",(x,y,z)=>(x>0.03&&z>0.02&&z<0.06)||(x<0.001&&y>0.058&&y<0.066&&z>0.06&&z<0.09)]],
  fusil:[["palanca",(x,y,z)=>x>0.026&&y>0.066&&z<-0.1&&z>-0.14]],
  subfusil:[["palanca",(x,y,z)=>x>0.026&&y>0.066&&z<-0.08&&z>-0.12]],
  carabina:[["palanca",(x,y,z)=>x>0.017&&y>0.05&&y<0.056&&z<-0.08&&z>-0.09]],
  clavadora:[["punta",(x,y,z)=>z<-0.255]]
};
const PAL_PEGA={subfusil:0.0055,carabina:0.0025}; // cuánto se acerca la palanca al arma en el lado izquierdo (m): ahí el costado cae más hacia adentro y quedaba en el aire
const PZ={geo:{},BOMBEO:0.085,CERROJO:0.078,bombeo:0,mano:new THREE.Vector3(),vacia:0};
if(!SIN_DIBUJO)(()=>{
  // separa los bultos de una malla por el centro de su caja; los triángulos que quedan forman el arma fija
  function separa(id,g0){
    const P=g0.attributes.position,n=P.count,T=g0.index?g0.index.array:Uint32Array.from({length:n},(_,i)=>i),f=new Int32Array(n).map((_,i)=>i),vistos=new Map();
    const raiz=x=>{while(f[x]!==x)x=f[x]=f[f[x]];return x;};
    for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*2e4)+","+Math.round(P.getY(i)*2e4)+","+Math.round(P.getZ(i)*2e4),j=vistos.get(k);if(j===undefined)vistos.set(k,i);else f[raiz(i)]=raiz(j);}
    for(let i=0;i<T.length;i+=3){f[raiz(T[i])]=raiz(T[i+1]);f[raiz(T[i+1])]=raiz(T[i+2]);}
    const X=g0.userData.extras&&g0.userData.extras.piezas,Q=X?Object.entries(X).map(([k,C])=>[k,(x,y,z)=>C.some(c=>Math.hypot(c[0]-x,c[1]-y,c[2]-z)<8e-4)]):PIEZAS[id],caja=new Map(); // los modelos nuevos (taller_armas.py) dicen ellos mismos el centro de cada bulto que se mueve
    for(const v of T){const r=raiz(v);let c=caja.get(r);if(!c)caja.set(r,c=[9,9,9,-9,-9,-9]);const q=[P.getX(v),P.getY(v),P.getZ(v)];for(let k=0;k<3;k++){c[k]=Math.min(c[k],q[k]);c[k+3]=Math.max(c[k+3],q[k]);}}
    const de=new Map();for(const [r,c] of caja){const i=Q.findIndex(p=>p[1]((c[0]+c[3])/2,(c[1]+c[4])/2,(c[2]+c[5])/2));de.set(r,i);}
    const L=[[],...Q.map(()=>[])];for(let i=0;i<T.length;i+=3)L[de.get(raiz(T[i]))+1].push(T[i],T[i+1],T[i+2]);
    const hace=ix=>{const g=new THREE.BufferGeometry();for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setIndex(new THREE.BufferAttribute(new (n>65535?Uint32Array:Uint16Array)(ix),1));g.userData=g0.userData;return g;};
    return {base:hace(L[0]),piezas:Q.map((p,i)=>L[i+1].length?[p[0],hace(L[i+1])]:null).filter(Boolean)};
  }
  // lo que queda a la vista cuando la pieza se corre: cañón de la pistola, cuerpo del cerrojo
  const mFierro=new THREE.MeshStandardMaterial({color:0x74797f,roughness:0.34,metalness:0.75,envMapIntensity:0.9});
  const DENTRO={pistol:()=>new THREE.CylinderGeometry(0.0078,0.0078,0.15,14).rotateX(Math.PI/2).translate(0,0.054,-0.078),cerrojo:()=>new THREE.CylinderGeometry(0.0095,0.0095,0.13,14).rotateX(Math.PI/2).translate(0,0.052,0.005)};
  const malla=ARMAS3D.malla,conPiezas=(id,g)=>(PIEZAS[id]||g.userData.extras?.piezas)&&g.userData.glb,parte=(id,g)=>PZ.geo[id]||(PZ.geo[id]=separa(id,g));
  ARMAS3D.abre=id=>{const g=ARMAS3D.geo(id);if(conPiezas(id,g))parte(id,g);};
  ARMAS3D.malla=id=>{
    const g=malla(id),m=g.children[0];if(!conPiezas(id,m.geometry))return g; // las armas de respaldo, por código, no traen piezas sueltas
    const G=parte(id,m.geometry);if(!G.piezas.length)return g;
    m.geometry=G.base;g.userData.piezas={};
    for(const [k,q] of G.piezas){const p=new THREE.Mesh(q,m.material);p.castShadow=true;if(k==="palanca"){p.scale.x=-1;p.position.x=PAL_PEGA[id]||0;}g.add(p);g.userData.piezas[k]=p;} // la palanca pasa al lado izquierdo: ahí la alcanza la mano que recarga, sin cruzar el brazo por encima del arma
    if(DENTRO[id]){const c=new THREE.Mesh(G.dentro||(G.dentro=DENTRO[id]()),mFierro);g.add(c);if(id==="cerrojo"){g.userData.piezas.cuerpo=c;c.visible=false;}}
    return g;
  };
})();
const _suave=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
// gira una pieza alrededor de un eje que pasa por (a, b): eje z -> (x, y) · eje x -> (y, z)
function _giraZ(m,an,px,py){const c=Math.cos(an),s=Math.sin(an);m.rotation.z=an;m.position.x=px-(px*c-py*s);m.position.y=py-(px*s+py*c);}
function _giraX(m,an,py,pz){const c=Math.cos(an),s=Math.sin(an);m.rotation.x=an;m.position.y=py-(py*c-pz*s);m.position.z=pz-(py*s+pz*c);}
/* momento del cerrojo, 0 a 1 en cada tramo: sube la manija, atrás, adelante, baja. Los tiempos son los del sonido (0,52 · 0,66 · 0,84 s); con cadencia más corta se apuran */
const _cerr={gira:0,atras:0};
function cerrojoEn(t){
  const k=Math.min(1,ARMAS.cerrojo.cad*(esAfin(ARMAS.cerrojo)&&ARMAS.cerrojo.cadAfin||1)/1.1);t/=k;
  _cerr.gira=_suave((t-0.46)/0.1)*(1-_suave((t-0.9)/0.1));_cerr.atras=_suave((t-0.56)/0.12)*(1-_suave((t-0.74)/0.14));return _cerr;
}
// cuánto está la mano derecha en la manija t s después del tiro
const cerrojoMano=t=>{t/=Math.min(1,ARMAS.cerrojo.cad*(esAfin(ARMAS.cerrojo)&&ARMAS.cerrojo.cadAfin||1)/1.1);return _suave((t-0.3)/0.15)*(1-_suave((t-1.0)/0.18));};
function cerrojoPone(p,gira,atras){if(p.manija){_giraZ(p.manija,1.08*gira,0,0.052);p.manija.position.z=PZ.CERROJO*atras;}if(p.cuerpo){p.cuerpo.visible=atras>0.02;p.cuerpo.position.z=PZ.CERROJO*atras;}}
// la bolita de la manija, en el arma, donde la dejó cerrojoPone
function bolitaCerrojo(m,o){const a=m.rotation.z,x=0.06,y=-0.025;return o.set(x*Math.cos(a)-y*Math.sin(a),0.052+x*Math.sin(a)+y*Math.cos(a),0.042+m.position.z);}
const bombeoEn=t=>_suave((t-0.33)/0.12)*(1-_suave((t-0.5)/0.12)); // la bomba, atrás y adelante
// y además abierto mientras entran las balas
function cerrojoYa(t){const c=cerrojoEn(t);if(AR.id==="cerrojo"){c.gira=Math.max(c.gira,_suave(RV.abre*2));c.atras=Math.max(c.atras,_suave(RV.abre*2-1));}return c;}
const VAINA_TARDA={bombeo:()=>0.43,cerrojo:()=>0.65*Math.min(1,ARMAS.cerrojo.cad*(esAfin(ARMAS.cerrojo)&&ARMAS.cerrojo.cadAfin||1)/1.1)}; // s hasta que el arma abierta bota el casquillo (efectos-tiro.js)
// avance de la pieza que se mueve con cada tiro: atrás muy rápido, adelante algo más lento
const _vaiven=(t,dur)=>t<dur*0.3?_suave(t/(dur*0.3)):1-_suave((t-dur*0.3)/(dur*0.7));
// cada cuadro, para el arma del cuerpo y la de la vista
function piezasMueve(g){
  const p=g&&g.userData.piezas;if(!p)return;
  const id=g.userData.id,t=RT.id===id?RT.desde:9;
  if(id==="pistol"){
    // vacía, la corredera queda atrás hasta que se recarga
    const abierta=armaCargada()<=0&&AR.id===id&&(!AR.rec||AR.rec.t<ARMAS.pistol.pasos[2]),v=Math.max(abierta?0.92:0,_vaiven(t,0.085));
    if(p.corredera)p.corredera.position.z=0.036*v;if(p.martillo)_giraX(p.martillo,0.75*Math.max(abierta?1:0,t<9?1-_suave((t-0.4)/0.1):0),0.045,0.045);
  }else if(id==="revolver"){
    if(p.tambor)_giraZ(p.tambor,-(Math.PI/3)*(_suave((t-0.1)/0.16)),0,0.047);
    if(p.martillo)_giraX(p.martillo,0.62*_suave((t-0.08)/0.16)*(1-_suave((t-0.34)/0.08)),0.05,0.028);
  }else if(id==="bombeo"){
    if(p.guardamano)p.guardamano.position.z=PZ.bombeo;if(p.perno)p.perno.position.z=PZ.bombeo*0.75;
  }else if(id==="cerrojo"){
    const c=cerrojoYa(t);cerrojoPone(p,c.gira,c.atras);
  }else if(id==="fusil"||id==="subfusil"||id==="carabina"){
    if(p.palanca)p.palanca.position.z=(id==="carabina"?0.034:0.052)*_vaiven(t,Math.min(0.085,ARMAS[id].cad*0.9));
  }else if(id==="clavadora"){if(p.punta)p.punta.position.z=0.014*_vaiven(t,0.1);}
}
// una vez por cuadro (desde updArmas): dónde va la bombeo y las piezas del arma propia
function updPiezas(){
  if(SIN_DIBUJO)return;
  const t=RT.id==="bombeo"&&AR.id==="bombeo"?RT.desde:9;
  PZ.bombeo=PZ.BOMBEO*Math.max(RV.bomba,bombeoEn(t));
  CUERPO.carga=RT.id===AR.id&&(AR.id==="bombeo"&&t<CARGA_.bombeo||AR.id==="cerrojo"&&RT.desde<CARGA_.cerrojo); // sigue al hombro hasta terminar de cargar
  for(const g of [CUERPO.armaG,fpArma.g]){piezasMueve(g);recPiezas(g,RV,AR.rec);} // y las de la recarga (armas-recarga.js)
}
/* la mano izquierda acompaña al guardamano: el punto de apoyo se corre solo mientras se acomoda el cuerpo de este PC */
const _apoyoZ=()=>ARMAS3D.AG&&ARMAS3D.AG.bombeo;
function conBombeo(fn){const A=_apoyoZ();if(!A||!PZ.bombeo)return fn();const z=A.c[2];A.c[2]=z+PZ.bombeo;try{return fn();}finally{A.c[2]=z;}}
// el arma acusa la carga: se ladea y cabecea al abrir y al cerrar
function cargaVista(g,q){
  if(PZ.bombeo&&AR.id==="bombeo"){const v=PZ.bombeo/PZ.BOMBEO*q;g.rotation.z+=0.07*v;g.rotation.x+=0.035*v;g.position.y-=0.008*v;g.position.z+=0.012*v;}
  if(AR.id==="cerrojo"&&RT.id==="cerrojo"&&RT.desde<1.4){const c=cerrojoEn(RT.desde),v=c.gira*q;g.rotation.z+=0.13*v;g.rotation.x+=0.02*v+0.03*c.atras*q;g.position.x-=0.012*v;g.position.z+=0.014*c.atras*q;}
}
/* primera persona: la mano derecha deja la empuñadura, toma la manija, la levanta, la trae, la empuja y vuelve. El brazo entero se traslada (el hombro no se ve) */
const _mD=new THREE.Vector3(),_mE=new THREE.Vector3(),_mP=new THREE.Vector3(),_mQ=new THREE.Vector3();
function manoCerrojo(g){
  const K=fpBrazos.K;if(!K||AR.id!=="cerrojo")return;const tira=RT.id==="cerrojo"&&RT.desde<1.4?RT.desde:9;
  const c=cerrojoYa(tira),w=Math.max(cerrojoMano(tira),_suave(RV.der||0));
  if(w<=0)return;
  const an=1.08*c.gira,x=0.06,y=-0.025; // la bolita de la manija respecto del eje del cerrojo
  _mE.set(x*Math.cos(an)-y*Math.sin(an),0.052+x*Math.sin(an)+y*Math.cos(an),0.042+PZ.CERROJO*c.atras);
  const R=K.mano&&K.mano.R,sh=K.armR.sh;
  if(!R){sh.position.add(_mE.add(_mD.set(0.017,0.005,0.02)).multiplyScalar(w).applyQuaternion(g.quaternion));return;}
  // el pulgar y el índice la pellizcan: se mide dónde quedan sus yemas y se lleva ese punto a la bolita. Los dedos se cierran mientras la mano va, no al llegar: el cerrojo ya iba atrás con la mano abierta
  MANOS.pide(K,1,"bala",Math.min(1,w*5));g.updateWorldMatrix(true,false);sh.updateWorldMatrix(true,true);
  _mD.set(0,0,0);for(const f of [0,1])_mD.add(_mP.setFromMatrixPosition(R.b[f*3+2].matrixWorld)).add(_mP.sub(_mQ.setFromMatrixPosition(R.b[f*3+1].matrixWorld)).multiplyScalar(0.8));
  _mD.multiplyScalar(0.5);_mE.applyMatrix4(g.matrixWorld);sh.parent.worldToLocal(_mE);sh.parent.worldToLocal(_mD);sh.position.addScaledVector(_mE.sub(_mD),w);
}
