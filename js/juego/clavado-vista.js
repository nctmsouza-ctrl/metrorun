/* Metrorunners · js/juego/clavado-vista.js — lo que queda clavado en el cuerpo: el virote de la ballesta y los clavos de la clavadora siguen al hueso donde entraron,
   tiritan al pegar y se van con el muerto. Un virote que se puede recoger se saca del cuerpo acercándose; si la criatura sigue viva, a los pocos segundos se suelta y cae.
   Solo se ve: el daño ya lo puso impacto (armas.js). El servidor no lo carga. Script clásico: va después de golpes-vista.js y pesadillas-vista.js. */
"use strict";
const CLAVO=(function(){
  const C=CONFIG.golpes.clavado,L=[],_A=new THREE.Matrix4(),_B=new THREE.Matrix4(),_R=new THREE.Matrix4(),_E=new THREE.Euler(),_v=new THREE.Vector3(),_w=new THREE.Vector3(),RES=GOLPE._.RES,
    gClavo=new THREE.CylinderGeometry(0.01,0.004,0.09,6).rotateX(Math.PI/2),mClavo=new THREE.MeshLambertMaterial({color:0x6b655f}); // con cabeza y de fierro oscuro: el que vuela es claro y en la piel pálida no se veía
  const az=()=>Math.random()*2-1;
  // recién después de GOLPE.da, que deja en RES el hueso y el punto. id: el arma · v: hacia dónde volaba · mun: munición que devuelve, o "" si se quebró. false: no hay dónde clavarlo
  function pone(e,id,v,mun,geo,mat){
    const m=e.zm,b=m&&(e.pes?m.K?.B?.[RES.i]:m.golM?.skeleton.bones[RES.i]);if(!b)return false;
    const T=C[id]||C.clavadora,l=Math.hypot(...v)||1,g=id==="clavadora"?new THREE.Mesh(gClavo,mClavo):new THREE.Mesh(geo,mat);
    _v.set(v[0]/l+az()*T.chueco,v[1]/l+(az()-0.35)*T.chueco,v[2]/l+az()*T.chueco).normalize(); // chueco: derecho hacia quien disparó, se veía de punta y parecía un lunar
    b.updateWorldMatrix(true,false);g.position.copy(RES.w).lerp(_w.setFromMatrixPosition(b.matrixWorld),Math.min(0.3,0.06/Math.max(0.01,RES.w.distanceTo(_w)))).addScaledVector(_v,-T.sale); // un poco hacia el hueso: la piel se corre al doblarse y la punta quedaba afuera
    g.lookAt(_w.copy(g.position).sub(_v));g.scale.set(T.grosor,T.grosor,T.largo*(mun||!T.quiebra?1:T.quiebra));g.updateMatrix();
    const q={g,e,b,l:new THREE.Matrix4().copy(b.matrixWorld).invert().multiply(g.matrix),t:0,mun,T,c:null,i:e.pes?RES.i:-1,o:e.pes?m.K.V.ori[m.K.V.nom[RES.i]]:null,f:Math.random()*6};
    g.matrixAutoUpdate=false;scene.add(g);L.push(q);
    let n=0;for(let i=L.length-1;i>=0;i--)if(L[i].e===e&&++n>C.porCuerpo){saca(i);break;}
    if(L.length>C.total)saca(0);return true;
  }
  function saca(i){const q=L[i];scene.remove(q.g);L.splice(i,1);return q;}
  // el virote que se suelta no se pierde: cae al suelo, donde se recoge como siempre
  function suelta(i){const q=saca(i);if(q.mun){const p=q.g.matrix.elements;clavar(p[12],pesSueloDe(p[12],p[13],p[14])+0.12,p[14],[q.g.matrix.elements[8]*-1,-1.4,-q.g.matrix.elements[10]],q.mun);}}
  // murió: desde ahora lo llevan los huesos de su cuerpo caído (pesCae)
  function muere(e,c){for(const q of L)if(q.e===e&&!q.c)q.c=c;}
  const enEscena=b=>{let r=b;while(r.parent)r=r.parent;return r===scene;};
  function anda(dt){
    const mochila=enMano();
    for(let i=L.length-1;i>=0;i--){
      const q=L[i],vivo=!q.c&&enemies.includes(q.e);q.t+=dt;
      if(q.c?!PESV.caidos.includes(q.c)||q.c.hunde>0:!vivo&&(q.e.pes||!enEscena(q.b))||vivo&&q.mun&&q.t>C.sujeta){suelta(i);continue;}
      const sin=q.c?q.c.sin?.has(q.i):q.e.zm.K?.sin?.has?.(q.i);if(sin){suelta(i);continue;}
      const M=q.g.matrix,k=q.T.tirita*Math.exp(-q.t*9);
      if(q.c){const D=q.c.D,o=q.i*16,E=_A.elements;for(let j=0;j<16;j++)E[j]=(j&3)===3?(j===15?1:0):D[o+j];_A.multiply(_B.makeTranslation(q.o[0],q.o[1],q.o[2]));}
      else{q.b.updateWorldMatrix(true,false);_A.copy(q.b.matrixWorld);}
      M.multiplyMatrices(_A,q.l);if(k>0.003)M.multiply(_R.makeRotationFromEuler(_E.set(Math.sin(q.t*95+q.f)*k,Math.cos(q.t*83+q.f)*k,0))); // la cola vibra; la punta está adentro
      q.g.matrixWorldNeedsUpdate=true;q.g.visible=q.c?true:q.e.g.visible!==false;
      if(q.mun&&q.t>0.6&&mochila&&Math.hypot(M.elements[12]-st.x,M.elements[14]-st.z)<1.5&&Math.abs(M.elements[13]-st.y-0.8)<2&&mochila.add(q.mun,1)){saca(i);popup("+1 VIROTE",M.elements[12],M.elements[13]+0.4,M.elements[14],"#e8dcc0");sfx("recoge");}
    }
  }
  return {pone,muere,anda,L};
})();
