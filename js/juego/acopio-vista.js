/* Metrorunners · js/juego/acopio-vista.js — a un lado del portón, donde PM-01 junta agua: una lona inclinada entre cuatro palos la lleva hasta un tambor. Con lluvia corre el chorro y el agua tiembla.
   Los muebles y los choques los pone cierreAcopio (js/mundo/cierre-pm01.js); aquí va lo que solo se ve. No suma luces. Números en CONFIG.volver.acopio. Solo navegador. Script clásico: va después de patio-vista.js. */
"use strict";
const ACO={g:null,chorro:null,agua:null,ondas:[]};
// el alto de la lona en (u,v) de 0 a 1: plano entre las puntas de los palos, vencido al medio y con un pliegue que baja hasta la punta por donde corre el agua
function acopioAlto(P,u,v){
  const h=lerp(lerp(P[0][2],P[1][2],u),lerp(P[3][2],P[2][2],u),v);return h-0.22*4*u*(1-u)*(0.35+0.65*v)*(1-0.5*v)-0.1*Math.exp(-((v-0.35-0.6*u)**2)*30)*Math.sin(Math.PI*u);
}
function acopioLona(P,piso){
  const N=30,K=16,pos=[],uv=[],ix=[];for(let j=0;j<=K;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/K,x=lerp(lerp(P[0][0],P[1][0],u),lerp(P[3][0],P[2][0],u),v),z=lerp(lerp(P[0][1],P[1][1],u),lerp(P[3][1],P[2][1],u),v);
    pos.push(x,piso+acopioAlto(P,u,v)+0.012*Math.sin(u*31+v*9)*Math.sin(Math.PI*u)-0.05*Math.max(0,v-0.94)/0.06*Math.sin(Math.PI*u),z);uv.push(u,1-v);if(i<N&&j<K){const a=j*(N+1)+i;ix.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2);}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const T=patioLonaTex("#94804e",0.45),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:T,emissive:0xffc58a,emissiveMap:T,emissiveIntensity:0.55,side:THREE.DoubleSide,roughness:0.95}));m.castShadow=m.receiveShadow=true;return m;
}
function acopioInstalar(){
  const C=CONFIG.volver.acopio,Y=PZM.YE,P=C.palos,g=ACO.g=new THREE.Group(),palo=new THREE.MeshStandardMaterial({map:guirnaldaPalo(),roughness:0.95}),soga=new THREE.MeshStandardMaterial({color:0x8d8468,roughness:1});g.name="acopio";g.add(acopioLona(P,Y));
  const cx=P.reduce((s,p)=>s+p[0],0)/4,cz=P.reduce((s,p)=>s+p[1],0)/4;
  P.forEach(([x,z,h],i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(0.08,h+0.45,0.08),palo);m.position.set(x,Y+(h+0.45)/2-0.35,z);m.rotation.set(0.012*(i%2?1:-1),i*0.7,0.015*(i>1?1:-1));m.castShadow=m.receiveShadow=true;g.add(m);
    const L=Math.hypot(x-cx,z-cz),a=new THREE.Vector3(x,Y+h,z),b=new THREE.Vector3(x+(x-cx)/L*0.95,Y,z+(z-cz)/L*0.95);if(i===2)return; // del lado del chorro no hay tirante: ahí va el tambor
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a,b),1,0.008,5),soga));const e=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.018,0.22,6),soga);e.position.copy(b).setY(Y+0.07);e.rotation.z=(x-cx)/L*0.4;g.add(e);});
  // el agua: del pico de la lona a la boca del tambor
  const [tx,tz,ty]=C.boca,[px,pz,ph]=P[2],A=new THREE.Vector3(lerp(px,tx,0.35),Y+ph-0.05,lerp(pz,tz,0.35)),B=new THREE.Vector3(tx,Y+ty,tz),cv=mkCanvas(32,256),c=cv.getContext("2d"),az=azarDe(91);
  for(let i=0;i<90;i++){c.fillStyle="rgba(214,226,232,"+(0.2+az()*0.6)+")";c.fillRect(az()*32,az()*256,1+az()*3,18+az()*90);}const t=ACO.tex=new THREE.CanvasTexture(cv);t.wrapT=THREE.RepeatWrapping;t.repeat.y=1.5;
  ACO.chorro=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A,new THREE.Vector3(tx,A.y-0.05,tz),B),14,0.028,8),new THREE.MeshStandardMaterial({map:t,emissive:0xffe2b8,emissiveMap:t,emissiveIntensity:0.55,transparent:true,depthWrite:false,roughness:0.15,color:0xdfe8ec}));ACO.chorro.geometry.attributes.uv.array.forEach((v,i,U)=>{if(i%2===0){const w=U[i+1];U[i+1]=v;U[i]=w;}});g.add(ACO.chorro);
  ACO.agua=new THREE.Mesh(new THREE.CircleGeometry(C.radio,28).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x1c2524,roughness:0.06,metalness:0.2}));ACO.agua.position.copy(B);g.add(ACO.agua);
  for(let i=0;i<3;i++){const o=new THREE.Mesh(new THREE.RingGeometry(0.86,1,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xbfd0d4,transparent:true,depthWrite:false}));o.position.copy(B).y+=0.004;g.add(o);ACO.ondas.push(o);}
  // un farol colgado del travesaño, con lo que alumbra pintado en la lona y el suelo
  const [fx,fy,fz]=C.farol,f=rubenFarol();f.userData.mancha.visible=false;f.traverse(o=>{o.castShadow=false;});f.position.set(fx,Y+fy,fz);g.add(f);portonAlambre(g,[fx,Y+fy+0.32,fz],[fx,Y+acopioAlto(P,...C.cuelga)-0.01,fz]);
  for(const [x,z,r,k] of C.suelo)g.add(portonCharco(x,Y+0.2,z,r,k));juntarGrupo(g,[ACO.chorro,ACO.agua,...ACO.ondas],true);scene.add(g);
}
function updAcopio(){
  const [x,z]=CONFIG.volver.acopio.boca,ver=ciclo.on&&CIERRE.on&&!st.pm&&Math.hypot(x-st.x,z-st.z)<110;if(ver&&!ACO.g&&ciclo.fuera)acopioInstalar();const g=ACO.g;if(!g)return;g.visible=ver;if(!ver)return;
  const k=AGUA.lluvia.value,t=performance.now()/1000;ACO.chorro.visible=k>0.05;ACO.chorro.material.opacity=k;ACO.tex.offset.y=t*2.6%1;
  ACO.ondas.forEach((o,i)=>{const q=(t*1.3+i/3)%1;o.scale.setScalar(0.02+q*CONFIG.volver.acopio.radio*0.95);o.material.opacity=0.35*(1-q)*k;});
}
