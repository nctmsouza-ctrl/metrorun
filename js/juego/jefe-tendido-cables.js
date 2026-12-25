/* Metrorunners · js/juego/jefe-tendido-cables.js — los cables del Tendido: le nacen de la carne como tendones y de ellos cuelga su cuerpo.
   Tres clases: los tendones, de cada codo y antebrazo al lomo; la línea tendida entre las dos crucetas; y los que le sostienen la cabeza. Además, puntas cortadas que cuelgan sueltas.
   Cada cable tiene un largo fijo: si sus puntas se separan se tensa solo y si se juntan hace panza, así que al echarse atrás antes de un salto se ve cómo se estiran todos.
   Se mecen con el movimiento (un resorte por cable) y cuando se carga les corre la corriente por encima (tenCorriente).
   Todos van en una sola malla, que se vuelve a tender cada cuadro en el espacio del cuerpo. Las raíces salen de tools/blender/jefes/tendido-huesos.json.
   Lo usa jefe-tendido-vista.js. Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const TENC={n:15,lados:5,frec:9,freno:2.6}; // puntos por cable, caras alrededor y resorte con que se mecen
// raíces en el codo y el antebrazo derechos, y adónde llega cada una en el lomo (el otro lado es el espejo)
const TEN_RAIZ=[[0.705,2.388,-0.012],[0.699,2.43,-0.103],[0.773,2.424,-0.003],[0.71,2.277,-0.1],[0.782,2.139,-0.067],[0.754,2.016,-0.181],[0.78,1.836,-0.123],[0.793,1.737,-0.258]],
  TEN_LOMO=[[0.296,1.974,-0.033],[0.464,1.871,-0.042],[0.284,1.851,0.088],[0.452,1.685,0.1],[0.275,1.647,0.269],[0.427,1.473,0.377],[0.293,1.437,0.662],[0.454,1.305,0.843]];
const TEN_LOZA=[-0.42,0,0.42].map((x,i)=>[0.975+0.98*x-0.008,2.71+0.039*x+(i===1?0.31:0.18),-0.1+0.196*x]); // dónde se amarra la línea en los tres aisladores de la cruceta derecha
const TEN_CABLES=[]; // [hueso, punto, hueso, punto o null si cuelga suelta, holgura, grosor, largo si cuelga suelta]
{
  const hueso=p=>p[2]<0.05?"de":p[2]<0.5?"cuerpo":"tra",m=(s,p)=>[s*p[0],p[1],p[2]];
  for(const s of [1,-1]){
    const b=s>0?"t1":"t3";
    TEN_RAIZ.forEach((p,i)=>TEN_CABLES.push([b,m(s,p),hueso(TEN_LOMO[i]),m(s,TEN_LOMO[i]),1.015+0.02*((i*7+(s>0?0:3))%5),i%3?0.0135:0.018]));
    TEN_CABLES.push([b,m(s,[0.80,2.55,-0.16]),"cabeza",m(s,[0.075,2.19,-0.80]),1.02,0.012],[b,m(s,[0.84,2.50,-0.05]),"cabeza",m(s,[0.10,2.10,-0.76]),1.05,0.010]);
    TEN_CABLES.push([b,m(s,TEN_LOZA[2]),b,null,0,0.0135,s>0?0.85:1.3],[b,m(s,TEN_LOZA[0]),b,null,0,0.012,s>0?0.6:0.42]);
  }
  for(let i=0;i<3;i++)TEN_CABLES.push(["t1",TEN_LOZA[i],"t3",m(-1,TEN_LOZA[i]),1.05+0.035*i,0.017]);
}
const _tcA=new THREE.Vector3(),_tcB=new THREE.Vector3(),_tcM=new THREE.Vector3(),_tcD=new THREE.Vector3(),_tcT=new THREE.Vector3(),_tcU=new THREE.Vector3(),_tcV=new THREE.Vector3(),_tcI=new THREE.Matrix4();
function tenCablesHaz(raiz){
  const n=TENC.n,l=TENC.lados,N=TEN_CABLES.length,g=new THREE.BufferGeometry(),I=[];
  for(let c=0;c<N;c++)for(let i=0;i<n-1;i++)for(let k=0;k<l;k++){const o=c*n*l,a=o+i*l+k,b=o+i*l+(k+1)%l;I.push(a,a+l,b,b,a+l,b+l);}
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(N*n*l*3),3));g.setAttribute("normal",new THREE.BufferAttribute(new Float32Array(N*n*l*3),3));g.setIndex(I);
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x121014,roughness:0.46,metalness:0.08}));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;raiz.add(m);
  const cos=[],sen=[];for(let k=0;k<l;k++){cos.push(Math.cos(k/l*6.2832));sen.push(Math.sin(k/l*6.2832));}
  return{m,cos,sen,C:TEN_CABLES.map(([ha,a,hb,b,holg,r,largo])=>{ // en reposo: el largo que tiene, con su holgura
    const L=b?Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])*holg:largo,de=(h,p)=>new THREE.Vector3(p[0]-TEN_ORI[h][0],p[1]-TEN_ORI[h][1],p[2]-TEN_ORI[h][2]);
    return{ha,hb,a:de(ha,a),b:b?de(hb,b):null,L,r,p:new THREE.Vector3(),v:new THREE.Vector3(),ya:false,P:Array.from({length:n},()=>new THREE.Vector3())};})};
}
// tiende todos: K.cab de tenCablesHaz. tirita: 0 a 1, cuánto les vibra la corriente
function tenCables(K,dt,tirita){
  const Q=K.cab,raiz=K.player,s=raiz.matrixWorld.getMaxScaleOnAxis(),n=TENC.n,l=TENC.lados,A=Q.m.geometry.attributes.position,B=Q.m.geometry.attributes.normal,X=A.array,Y=B.array;
  _tcI.copy(raiz.matrixWorld).invert();let o=0;const pasos=dt>0.034?2:1,h=Math.min(dt,0.1)/pasos;
  for(const c of Q.C){
    // las puntas y el medio, en el mundo: el medio va a su lugar con un resorte, y la gravedad es la de verdad aunque ande por la pared
    K.h[c.ha].localToWorld(_tcA.copy(c.a));let panza=0;
    if(c.b){K.h[c.hb].localToWorld(_tcB.copy(c.b));const d=_tcA.distanceTo(_tcB)/s,f=c.L-d;panza=f>0?Math.min(Math.sqrt(0.375*d*f)+f*0.3,0.62*c.L):0;_tcM.addVectors(_tcA,_tcB).multiplyScalar(0.5);_tcM.y-=panza*s;}
    else{_tcM.copy(_tcA);_tcM.y-=c.L*s;}
    if(!c.ya||c.p.distanceToSquared(_tcM)>(6*s)*(6*s)){c.ya=true;c.p.copy(_tcM);c.v.set(0,0,0);}
    const w=c.b?TENC.frec*(1+1.2/(0.12+panza*4)):TENC.frec*0.42/Math.sqrt(c.L);
    for(let i=0;i<pasos;i++){_tcD.subVectors(_tcM,c.p).multiplyScalar(Math.min(w*w,900)*h);c.v.add(_tcD).multiplyScalar(Math.exp(-TENC.freno*(c.b?1:0.35)*h));c.p.addScaledVector(c.v,h);}
    if(!c.b)c.p.sub(_tcA).setLength(c.L*s).add(_tcA);else{_tcD.subVectors(c.p,_tcM);const x=(0.05+panza*0.8)*s,q=_tcD.length();if(q>x)c.p.addScaledVector(_tcD,x/q-1);}
    _tcA.applyMatrix4(_tcI);if(c.b)_tcB.applyMatrix4(_tcI);_tcM.copy(c.p).applyMatrix4(_tcI);
    if(c.b)_tcM.multiplyScalar(2).addScaledVector(_tcA,-0.5).addScaledVector(_tcB,-0.5); // el punto de control que hace pasar la curva por el medio
    for(let i=0;i<n;i++){const u=i/(n-1),P=c.P[i];
      if(c.b)P.set(0,0,0).addScaledVector(_tcA,(1-u)*(1-u)).addScaledVector(_tcM,2*u*(1-u)).addScaledVector(_tcB,u*u);
      else P.lerpVectors(_tcA,_tcM,u).x+=Math.sin(u*5+c.L*9)*0.02*u; // la punta cortada queda torcida
      if(tirita&&i&&i<n-1){P.x+=(Math.random()-0.5)*0.012*tirita;P.y+=(Math.random()-0.5)*0.012*tirita;}}
    for(let i=0;i<n;i++){
      _tcT.subVectors(c.P[Math.min(n-1,i+1)],c.P[Math.max(0,i-1)]);if(_tcT.lengthSq()<1e-10)_tcT.set(0,1,0);_tcT.normalize();_tcU.set(_tcT.z,0,-_tcT.x);if(_tcU.lengthSq()<1e-4)_tcU.set(1,0,0);_tcU.normalize();_tcV.crossVectors(_tcT,_tcU);const P=c.P[i];
      for(let k=0;k<l;k++,o+=3){const x=_tcU.x*Q.cos[k]+_tcV.x*Q.sen[k],y=_tcU.y*Q.cos[k]+_tcV.y*Q.sen[k],z=_tcU.z*Q.cos[k]+_tcV.z*Q.sen[k];X[o]=P.x+x*c.r;X[o+1]=P.y+y*c.r;X[o+2]=P.z+z*c.r;Y[o]=x;Y[o+1]=y;Y[o+2]=z;}
    }
  }
  A.needsUpdate=B.needsUpdate=true;
}
// la corriente que corre por los cables hacia el cuerpo: unos pocos hilos de luz que cambian de cable. cg: 0 a 1, cuánto está cargado
function tenCorriente(K,cg,dt){
  const C=K.cab.C,n=TENC.n;
  for(const L of K.cor){
    if((L.t=(L.t||0)-dt)>0){if(!L.visible)continue;}else{L.visible=false;L.t=0.05+Math.random()*(cg>0.3?0.1:0.7);if(Math.random()>0.08+cg*0.9)continue;L.c=C[Math.random()*C.length|0];L.t=0.08+Math.random()*0.12;}
    const g=()=>(Math.random()-0.5)*0.035;for(let i=0;i<n;i++){const P=L.c.P[i],q=i&&i<n-1?1:0;K.corP[i].set(P.x+g()*q,P.y+g()*q,P.z+g()*q);}
    L.pon(K.corP,0.005+0.006*Math.random());
  }
}
// el arco que salta de una cruceta a la otra por encima de la cabeza, y su resplandor (de ahí salen los rayos: tendidoRayo). k: 0 a 1, cuánto subió
function tenArco(K,k,cg){
  const s=TEN_LOZA[0],P=K.arcP,n=P.length,r=K.player,p=(b,x)=>_tcI.copy(r.matrixWorld).invert()&&K.h[b].localToWorld(x).applyMatrix4(_tcI),o=(b,q,e)=>[q[0]*e-TEN_ORI[b][0],q[1]+0.05-TEN_ORI[b][1],q[2]-TEN_ORI[b][2]];
  p("t1",_tcA.set(...o("t1",s,1)));p("t3",_tcB.set(...o("t3",s,-1)));let h=0,z=0;const d=_tcA.distanceTo(_tcB);
  for(let i=0;i<n;i++){const u=i/(n-1),q=i&&i<n-1?1:0;h=(h+(Math.random()-0.5)*0.12)*0.85;z=(z+(Math.random()-0.5)*0.12)*0.85;P[i].lerpVectors(_tcA,_tcB,u);P[i].y+=(Math.sin(u*Math.PI)*0.45*k*d+h)*q;P[i].z+=z*q;}
  K.arco.pon(P,0.008+0.007*Math.random());K.halo.position.addVectors(_tcA,_tcB).multiplyScalar(0.5);K.halo.position.y+=0.42*k*d;K.halo.scale.setScalar(0.7+1.3*k);K.halo.material.opacity=0.25+0.45*cg*Math.random();
}
