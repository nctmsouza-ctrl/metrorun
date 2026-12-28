/* Metrorunners · js/juego/golpes-metal.js — la bala contra el metal de una criatura grande (las puertas y el marco del pecho de La Hora Punta): saltan chispas hacia
   afuera según el arma y queda el hoyo, pegado a esa pieza. Son pocos cuadros repetidos con el mismo tipo de material que las manchas de sangre (efectos-sangre.js):
   ninguno nuevo que compilar, y no se mandan a dibujar si no hay hoyos. Medidas en CONFIG.golpes.metal. Solo dibujo. Script clásico: va después de golpes-motor.js. */
"use strict";
const METAL=(function(){
  if(SIN_DIBUJO)return{pega(){},upd(){}};
  const C=CONFIG.golpes.metal,al=(a,b)=>a+(b-a)*Math.random(),[_o,_d,_a,_b,_c,_n,_h,_p]=Array.from({length:8},()=>new THREE.Vector3()),_M=new THREE.Matrix4(),_I=new THREE.Matrix4(),_L=new THREE.Matrix4(),_nt=new THREE.Vector3(),_0=new THREE.Matrix4().makeScale(0,0,0),_q=new THREE.Quaternion(),_g=new THREE.Quaternion(),_s=new THREE.Vector3(),_Z=new THREE.Vector3(0,0,1),_R=new THREE.Ray();
  // el dibujo: hueco negro, labio de metal pelado que brilla, la plancha hundida alrededor y el tizne que deja la bala
  function dibujo(n){
    const r=aRand(8201),H=new Float32Array(n*n),c=mkCanvas(n,n),e=mkCanvas(n,n),X=c.getContext("2d"),Y=e.getContext("2d"),A=X.createImageData(n,n),B=Y.createImageData(n,n),f=[3,5,8,13].map(k=>[k,r()*6.283,0.1/Math.sqrt(k)]),ray=Array.from({length:9},()=>[r()*6.283,0.35+0.4*r(),0.02+0.03*r()]);
    const de=(i,j)=>{const x=(i+0.5)/n*2-1,y=(j+0.5)/n*2-1,a=Math.atan2(y,x);let d=Math.hypot(x,y);for(const [k,o,w] of f)d*=1+w*Math.sin(a*k+o);return[d,a];};
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const [d]=de(i,j);H[j*n+i]=d<0.2?-0.6:0.22*Math.exp(-(((d-0.25)/0.05)**2))-0.42*Math.max(0,1-d/0.62)**1.4;}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const [d,a]=de(i,j),o=(j*n+i)*4,q=(x,y)=>H[clamp(y,0,n-1)*n+clamp(x,0,n-1)],x=(q(i-1,j)-q(i+1,j))*n*0.05,y=(q(i,j+1)-q(i,j-1))*n*0.05,l=Math.hypot(x,y,1),hoyo=1-smooth(0.17,0.21,d),labio=Math.exp(-(((d-0.25)/0.045)**2))*(0.45+0.55*Math.sin(a*2+0.8)**2)*(0.6+0.4*Math.sin(a*7+Math.sin(a*3)*2));let raya=0;
      for(const [b,L,w] of ray){const g=Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));raya=Math.max(raya,(1-smooth(w*0.4,w,g*d/0.4))*(1-smooth(L*0.7,L,d))*(d>0.22?1:0));}
      const m=Math.max(labio,raya*0.75),v=(1-hoyo)*(16+m*150);A.data[o]=v+4;A.data[o+1]=v*0.96+3;A.data[o+2]=v*0.88+3;A.data[o+3]=255*clamp(Math.max(hoyo,m,0.95*Math.max(0,1-d/0.85)**1.1*(d>0.2?1:0)),0,1);
      const N=hoyo>0.5?[0,-0.95,0.31]:[x/l,y/l,1/l];for(let k=0;k<3;k++)B.data[o+k]=127.5+127.5*N[k];B.data[o+3]=255;} // el hueco mira de lado: de frente devolvía la luz y se veía gris
    X.putImageData(A,0,0);Y.putImageData(B,0,0);return[c,e].map(k=>new THREE.CanvasTexture(k));
  }
  // en el vidrio: un boquete de puntas y grietas quebradas que se abren desde ahí, unidas a tramos; con el hoyo del metal parecía un perno
  function trizado(n){
    const r=aRand(913),c=mkCanvas(n,n),x=c.getContext("2d"),e=mkCanvas(n,n),y=e.getContext("2d"),m=n/2;y.fillStyle="#8080ff";y.fillRect(0,0,n,n);x.lineJoin="round";
    const N=11,G=Array.from({length:N},(_,i)=>{const a=(i+0.75*r())/N*6.283,L=m*(0.42+0.52*r()*r()+(i%3?0:0.12)),P=[];let q=a;for(let d=m*0.1;d<L;d+=m*(0.07+0.07*r())){q+=(r()-0.5)*0.16;P.push([m+Math.cos(q)*d,m+Math.sin(q)*d,d]);}return P;});
    const raya=(P,w,col)=>{for(let i=1;i<P.length;i++){x.strokeStyle=col;x.lineWidth=Math.max(0.7,w*(1-0.7*i/P.length));x.beginPath();x.moveTo(P[i-1][0],P[i-1][1]);x.lineTo(P[i][0],P[i][1]);x.stroke();}};
    const g=x.createRadialGradient(m,m,0,m,m,m*0.45);g.addColorStop(0,"rgba(190,180,160,.55)");g.addColorStop(0.5,"rgba(150,140,120,.25)");g.addColorStop(1,"rgba(120,110,95,0)");x.fillStyle=g;x.fillRect(0,0,n,n); // molido alrededor
    for(const P of G)raya(P.map(p=>[p[0]+n*0.006,p[1]+n*0.008]),n*0.032,"rgba(12,8,5,.9)");for(const P of G)raya(P,n*0.02,"rgba(225,215,195,.95)");
    G.forEach((P,i)=>{const Q=G[(i+1)%N];for(let k=1;k<Math.min(P.length,Q.length)-1;k++)if(r()<0.36-0.05*k){raya([P[k],[(P[k][0]+Q[k][0])/2+(r()-0.5)*n*0.02,(P[k][1]+Q[k][1])/2+(r()-0.5)*n*0.02],Q[k]],n*0.012,"rgba(200,190,170,.8)");}});
    const B=G.map(P=>{const k=0.75+0.9*r();return[m+(P[0][0]-m)*k,m+(P[0][1]-m)*k];}),W2=[];B.forEach((p,i)=>{const q=B[(i+1)%N];W2.push(p,[m+((p[0]+q[0])/2-m)*0.62,m+((p[1]+q[1])/2-m)*0.62]);});
    x.fillStyle="#040303";x.strokeStyle="rgba(235,228,210,.9)";x.lineWidth=n*0.011;x.beginPath();W2.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.stroke();x.fill();
    return[c,e].map(k=>new THREE.CanvasTexture(k));
  }
  const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  const [W,Z]=[dibujo(128),trizado(256)].map(([map,normalMap])=>{const W=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map,normalMap,transparent:true,alphaTest:0.06,depthWrite:false,roughness:0.22,envMapIntensity:0.25,metalness:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),C.max);
  W.frustumCulled=false;W.visible=false;W.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<C.max;i++){W.setMatrixAt(i,_0);W.setColorAt(i,new THREE.Color(1,1,1));}scene.add(W);W.userData={L:[],i:0};return W;}); // Z: el vidrio

  const esVidrio=(U,v)=>{const Q=C.vidrio,x=U.getX(v),y=U.getY(v);return x>Q[0]&&x<Q[1]&&y>Q[2]&&y<Q[3];};
  // los triángulos de metal del modelo, una vez: los que cuelgan de una pieza dura y toman su color de la lámina de metal (la carne que rodea el marco cuelga del mismo hueso)
  function planchas(V){
    if(V.metal)return V.metal;const g=V.geo,I=g.index.array,S=g.attributes.skinIndex,w=g.attributes.skinWeight,U=g.attributes.uv,T={},Q=C.lamina,B=new Map();for(const h of C.piezas)if(V.idx[h]!==undefined)B.set(V.idx[h],T[V.idx[h]]=[]);
    const de=v=>{let m=0;for(let k=1;k<4;k++)if(w.getComponent(v,k)>w.getComponent(v,m))m=k;return S.getComponent(v,m);};
    for(let t=0;t<I.length;t+=3){const v=I[t],P=B.get(de(v));if(P&&U.getX(v)>Q[0]&&U.getY(v)>Q[1]&&U.getY(v)<Q[2])P.push(v,I[t+1],I[t+2]);}
    V.vidrio={};for(const i in T){const L=T[i],B=new THREE.Box3();for(const v of L)if(esVidrio(U,v))B.expandByPoint(_p.fromBufferAttribute(g.attributes.position,v));V.vidrio[i]=B;}
    return V.metal=T;
  }
  // dónde toca la plancha el rayo o,d (canto: dio en un tirador o de refilón, y ahí un hoyo quedaba de lado, flotando · vid: en el vidrio). Deja en _h el punto y en _n hacia dónde mira, en el lugar de reposo; devuelve el hueso, o -1
  let canto=false,vid=false;
  function toca(K,V,o,d){
    const T=planchas(V),P=V.geo.attributes.position;let mejor=1e9,hu=-1;
    for(const i in T){const p=V.ori[V.nom[i]];_M.copy(K.B[i].matrixWorld).multiply(_L.makeTranslation(-p[0],-p[1],-p[2]));const k=Math.hypot(_M.elements[0],_M.elements[1],_M.elements[2]);if(k<0.05)continue;_I.copy(_M).invert();_R.origin.copy(o).applyMatrix4(_I);_R.direction.copy(d).transformDirection(_I);
      const L=T[i];for(let t=0;t<L.length;t+=3){if(!_R.intersectTriangle(_a.fromBufferAttribute(P,L[t]),_b.fromBufferAttribute(P,L[t+1]),_c.fromBufferAttribute(P,L[t+2]),true,_p))continue;const l=_p.distanceTo(_R.origin)*k;if(l>=mejor)continue;_nt.crossVectors(_b.sub(_a),_c.sub(_a)).normalize();mejor=l;hu=+i;canto=Math.abs(_nt.dot(_R.direction))<C.canto;vid=[0,1,2].every(q=>esVidrio(V.geo.attributes.uv,L[t+q]));_h.copy(_p);_n.copy(_nt);}}
    return hu;
  }
  const escalaDe=B=>{const E=B.matrixWorld.elements;return Math.hypot(E[0],E[1],E[2])||1;};
  function chispas(x,y,z,nx,ny,nz,n,vel,grueso,vida){ // salen hacia afuera de la plancha, en abanico
    const i0=pIdx;puff(x,y,z,n,C.color,1,1,9,vida,CHISPA);if(efectosMudos)return;
    for(let i=0;i<n;i++){const p=parts[(i0+i)%PARTN],s=vel*al(0.35,1.15);p.tam*=grueso;p.vx=(nx*al(0.3,1)+al(-0.75,0.75))*s;p.vy=(ny+al(-0.5,0.9))*s;p.vz=(nz*al(0.3,1)+al(-0.75,0.75))*s;}
  }
  // e: la criatura · o,d: el tiro · he: tamaño de la herida del arma · perd: perdigones que le dieron.
  const _od=new THREE.Vector3(),_oo=new THREE.Vector3(),_w=new THREE.Vector3(),_nw=new THREE.Vector3();
  function pega(e,o,d,he,perd){
    const K=e.zm.K,V=K.V;_oo.copy(o).addScaledVector(d,-4);let hay=false;const n=perd>1?Math.min(perd,C.perdigones.max):1;
    for(let i=0;i<n;i++){
      _od.copy(d);const l=C.perdigones.abre*Math.sqrt(Math.random()),a=Math.random()*6.283,p=_w.copy(_oo);if(i){p.y+=Math.sin(a)*l;p.x-=d.z*Math.cos(a)*l;p.z+=d.x*Math.cos(a)*l;}
      const b=toca(K,V,p,_od);if(b<0){if(i)continue;_w.copy(o);_nw.copy(d).negate();}
      else{const B=K.B[b],q=V.ori[V.nom[b]];if(_n.dot(_R.direction.copy(_od).transformDirection(_I.copy(B.matrixWorld).invert()))>0)_n.negate();_w.copy(_h).sub(_c.fromArray(q)).applyMatrix4(B.matrixWorld);if(_w.distanceTo(p)>4+C.fondo){if(i)continue;_w.copy(o);_nw.copy(d).negate();} // se coló por la rendija hasta el fondo de la cabina
        else{_nw.copy(_n).transformDirection(B.matrixWorld);
          if(!canto){const D=(vid?Z:W).userData,k=escalaDe(B),x=V.vidrio[b];let t=n>1?al(...C.perdigones.tam):C.tam[0]+C.tam[1]*he;if(vid)t=Math.min(t*C.triza,3*k*Math.max(0.2/k,Math.min(_h.x-x.min.x,x.max.x-_h.x,_h.y-x.min.y,x.max.y-_h.y))); // las grietas no pasan al marco
            D.L[D.i]={e,B,V,p:_h.clone(),q:new THREE.Quaternion().setFromUnitVectors(_Z,_n).multiply(_g.setFromAxisAngle(_Z,Math.random()*6.283)),o:q,s:t,a:al(0.78,1.1)};D.i=(D.i+1)%C.max;}}}
      const F=n>1?C.chispa.perdigon:C.chispa.bala;chispas(_w.x,_w.y,_w.z,_nw.x,_nw.y,_nw.z,Math.round(F.n*(n>1?1:0.5+0.5*he)),F.vel*(n>1?1:0.6+0.4*he),F.grueso,F.vida);
      if(!hay)FXT.relampago(_w.x+_nw.x*0.12,_w.y+_nw.y*0.12,_w.z+_nw.z*0.12,0xffa04a,n>1?C.luz:C.luz*(0.5+0.4*he),0.1);hay=true;
    }
  }
  // cada cuadro, con los huesos ya en su sitio: el hoyo va con la plancha, también cuando el pecho se hincha (jefes-piel.js)
  function upd(){
    for(const M of [W,Z])mueve(M,M.userData.L);
  }
  function mueve(W,L){let hay=false,mira=false;
    for(let i=0;i<L.length;i++){const h=L[i];if(!h)continue;mira=true;if(!enemies.includes(h.e)){L[i]=null;W.setMatrixAt(i,_0);continue;}if(!h.e.g.visible){W.setMatrixAt(i,_0);continue;}hay=true;
      _p.copy(h.p);const pi=h.V.piel;if(pi){const c=pi.U.jPecho.value;_a.set(h.p.x-c.x,h.p.y-c.y,h.p.z-c.z).divideScalar(c.w);_p.addScaledVector(_a,2.3*pi.U.jB.value.y*Math.exp(-_a.lengthSq()));}
      const k=escalaDe(h.B);_p.x-=h.o[0];_p.y-=h.o[1];_p.z-=h.o[2];_p.addScaledVector(_a.set(0,0,1).applyQuaternion(h.q),0.012/k);
      W.setMatrixAt(i,_L.compose(_p,h.q,_s.set(h.s/k,h.s/k*h.a,1)).premultiply(h.B.matrixWorld));}
    if(mira)W.instanceMatrix.needsUpdate=true;W.visible=hay;
  }
  return{pega,upd,_:{W,Z}};
})();
