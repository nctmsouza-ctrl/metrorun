/* Metrorunners · js/juego/vestidor.js — los trajes colgados en PM-01 (CONFIG.vestidor; el mueble está en metro-zonas.js). Cada uno se ve con la ropa que ese traje ya ganó y en el cuerpo de quien mira;
   el que llevas puesto deja su gancho vacío. Se piden de a uno cuando estás cerca. Con E se abre la ventana (vocacion-ruben.js) en el que tienes al frente.
   Son las mismas mallas del personaje en reposo, sin la cabeza ni las manos del cuerpo. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const VESTIDOR=(()=>{
  const V=CONFIG.vestidor,L=new Map(),HOMBRO=1.34,QUITA=/^(head|neck|hair|jaw|wr[LR]|d[LR])/; // HOMBRO: m hasta donde se apoya la percha · L: vocación -> {c: lo que cuelga, g: grupo}
  let raiz=null,ocupa=false,t=0,hechos=0;
  const codigo=v=>{const p=prog.trajes[v],m=trajeDeNivel(p?.lvl||1),n=p?.traje?clamp(p.traje,1,m):m;return trajeCodigo(n,tonoDe(v,n,p?.tonos||[]),figuraOtro(v,prog.sexo));};
  // copia de la malla sin los triángulos que cuelgan de esos huesos
  function vacia(g,quita){
    const o=new THREE.BufferGeometry(),H=g.userData.huesos,va=new Set(H.map((h,i)=>quita.test(h)?i:-1).filter(i=>i>=0)),I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array;
    const es=i=>{let s=0,q=0;for(let k=0;k<4;k++){const w=W[i*4+k];s+=w;if(va.has(I[i*4+k]))q+=w;}return q>s/2;};
    for(const k in g.attributes)if(k!=="skinIndex"&&k!=="skinWeight"&&k!=="cvTela")o.setAttribute(k,g.attributes[k]);
    const ix=g.userData.lods?.[0]?.ix||g.index,a=ix.array,q=[];for(let i=0;i<a.length;i+=3)if(!(es(a[i])&&es(a[i+1])&&es(a[i+2])))q.push(a[i],a[i+1],a[i+2]); // con la versión liviana basta: nadie los ve de más cerca que un metro
    o.setIndex(q);o.computeBoundingSphere();return o;
  }
  function percha(g,alto){ // el gancho de madera y su fierro; va también cuando está vacío
    const M=new THREE.MeshStandardMaterial({color:0x7a5a38,roughness:.8}),F=new THREE.MeshStandardMaterial({color:0xa9b0b4,roughness:.4,metalness:.7});
    for(const s of[-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.21,.028,.03),M);b.position.set(s*.095,alto-.13,0);b.rotation.z=-s*.32;g.add(b);}
    const f=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.12,6),F);f.position.y=alto-.045;g.add(f);
    const h=new THREE.Mesh(new THREE.TorusGeometry(.026,.006,6,12,Math.PI*1.3),F);h.position.y=alto+.012;h.rotation.z=-.5;g.add(h);
  }
  function limpia(q){for(const m of q.ropa){q.g.remove(m);m.geometry.dispose();}q.ropa=[];}
  function cuelga(v,cod){
    const q=L.get(v);limpia(q);q.c=cod;if(!cod)return;
    const n=trajeNivel(cod)+(trajeOtro(cod)?TRAJE_OTRO:0),c=trajeClave(v,n),ton=trajeTono(cod),e=TRAJE.piezas[c].userData.extras.cuerpo?.alto||1;
    for(const g of [TRAJE.geo[c],TRAJE.piezas[c]]){const m=new THREE.Mesh(vacia(g,QUITA),matTono(g,v,ton));m.scale.setScalar(e);m.position.y=V.alto-.1-HOMBRO*e;m.castShadow=m.receiveShadow=true;m.name="vestidor_"+v;q.g.add(m);q.ropa.push(m);}
  }
  // pone al día un traje por vez; los que no han cambiado no se tocan
  function pinta(){
    if(!raiz||ocupa)return;
    for(const v of V.orden){const q=L.get(v),c=v===prog.voc?0:codigo(v);if(q.c===c||q.mal===c&&c)continue;
      if(!c){cuelga(v,0);continue;}
      ocupa=true;
      trajeCarga(v,trajeNivel(c)+(trajeOtro(c)?TRAJE_OTRO:0)).then(()=>{ocupa=false;if((v===prog.voc?0:codigo(v))===c){cuelga(v,c);hechos++;}},()=>{ocupa=false;q.mal=c;});
      return;}
  }
  function instala(){
    const e=escenas.get("metro-pm01");
    e.interactables.push({x:V.x-.9,y:V.y+.3,z:V.z+V.paso*(V.orden.length-1)/2,r:V.r+.6,height:2.4,propia:true,get txt(){return esSobreviviente(prog.voc)?"VESTIDOR · BUSCAR TU TRAJE":"VESTIDOR · CAMBIARTE DE TRAJE";},si:()=>(trajeHay(prog.voc)||esSobreviviente(prog.voc)&&(!recAhi()||INT.p.lleg===INT_LL.traje))&&!red.duelo&&st.x>V.x-V.r,fn:()=>OFICIO.abrir(V.orden[clamp(Math.round((st.z-V.z)/V.paso),0,V.orden.length-1)])});
    raiz=new THREE.Group();raiz.name="vestidor";e.scene.add(raiz);
    V.orden.forEach((v,i)=>{const g=new THREE.Group();g.position.set(V.x,V.y,V.z+V.paso*i);g.rotation.y=Math.PI/2;percha(g,V.alto);raiz.add(g);L.set(v,{c:0,g,ropa:[]});});
  }
  function upd(dt){if((t-=dt)>0||!started||escenas.current==="superficie"||Math.abs(st.y-V.y)>3||Math.hypot(st.x-V.x,st.z-V.z)>V.carga)return;t=0.5;pinta();}
  return {instala,pinta,upd,L,get listos(){return V.orden.every(v=>L.get(v).c===(v===prog.voc?0:codigo(v)));}};
})();
function vestidorInstalar(){VESTIDOR.instala();}
