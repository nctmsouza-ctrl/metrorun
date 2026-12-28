/* Metrorunners · js/juego/pesadillas-gente.js — la gente de La Hora Punta: diez pasajeros de cuerpo entero (modelo t_p_gente) repetidos por cientos.
   Van pegados a los huesos de la ola (puestos en pesadillas-horapunta-gente.js) y cada uno mueve cuello, hombros y codos por su cuenta; también son los que
   ruedan cuando rompe. Usa el dibujo en lote de pesadillas-vista.js: una fila de huesos por persona. Solo navegador. Script clásico. */
"use strict";
const GENTE={max:480,n:10,V:null,ola:[],puestos:null,
  ropa:[[0.95,1,1.08],[1.1,0.96,0.8],[0.75,0.8,0.86],[0.9,0.72,0.68],[0.78,0.92,0.8],[1.15,1.1,1],[0.62,0.62,0.66]],
  manto:[[0.82,0.68,0.76],[0.95,0.8,0.8],[0.68,0.6,0.74]],palida:[[1.4,1.22,1.32],[1.2,1.04,1.16],[1.55,1.38,1.46],[1.28,1.08,1.14]]}; // los que lleva encima: la mayoría cenicientos como ella, el resto en la sombra
PESP.gente={max:GENTE.max,radio:1.25};
// el modelo trae a los diez en fila: se parte en diez mallas por nivel de detalle, que comparten textura y huesos
function genteTrae(){
  return pesTrae("gente").then(()=>{
    const V=PESV.L.gente;if(!V.listo||GENTE.V)return;const at=V.geo.attributes.skinIndex,M=[];
    for(const m0 of V.mallas){
      const ix=m0.geometry.index.array,T=Array.from({length:GENTE.n},()=>[]);for(let i=0;i<ix.length;i+=3)T[+V.nom[at.getX(ix[i])].slice(1)].push(ix[i],ix[i+1],ix[i+2]);
      for(const t of T){const q=new THREE.InstancedBufferGeometry();for(const a in m0.geometry.attributes)if(a!=="pesFila")q.setAttribute(a,m0.geometry.attributes[a]);q.setIndex(t);
        const f=new THREE.InstancedBufferAttribute(new Float32Array(GENTE.max),1);f.setUsage(THREE.DynamicDrawUsage);q.setAttribute("pesFila",f);q.instanceCount=0;
        const m=new THREE.Mesh(q,V.mt);m.frustumCulled=false;m.castShadow=m0.castShadow;m.receiveShadow=true;m.customDepthMaterial=m0.customDepthMaterial;m.visible=false;m.userData.fila=f;scene.add(m);M.push(m);}
      scene.remove(m0);
    }
    horaHombro();V.mallas=M;V.per=Array.from({length:GENTE.n},(_,p)=>["c","h","l","i","r","d"].map((b,j)=>{const o=V.ori[b+p],pa=j?V.ori[["c","c","c","l","c","r"][j]+p]:o;return{i:V.idx[b+p],o,v:new THREE.Vector3(o[0]-pa[0],o[1]-pa[1],o[2]-pa[2])};}));GENTE.V=V;
  });
}
// la punta interior de los hombros de La Hora Punta asomaba como dos bolas pálidas dentro de la caja de las luces: se la mete detrás del marco
function horaHombro(){
  const V=PESV.L.horapunta;if(!V?.listo||V.hombro)return;V.hombro=1;const P=V.geo.attributes.position,S=V.geo.attributes.skinIndex,b=V.idx.tr2;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(S.getX(i)===b&&Math.abs(x)<1.55&&y>6.8&&y<8.6&&z>-0.9&&z<0.85)P.setXYZ(i,Math.sign(x)*Math.max(Math.abs(x),1.32),y,Math.max(z,0.15));}
  P.needsUpdate=true;
}
const [_geM,_geA,_geB,_geC,_geD]=Array.from({length:5},()=>new THREE.Matrix4()),_geE=new THREE.Euler(),_geV=new THREE.Vector3();
// una persona: M es dónde va su cintura; f, su desfase; q, cuánta fuerza pone
function genteUna(p,M,f,t,q,d,T=GENTE.ropa,su=0){ // su: el susto, 0 a 1: se encoge y tirita
  const V=GENTE.V;if(V.usa>=GENTE.max)return;const L=CONFIG.mundo.lodPantalla,s=V.radio*camera.projectionMatrix.elements[5]/Math.max(d,0.01);let k=0;while(k<2&&s<L[k])k++;
  const D=V.tex.image.data,o=V.usa*(V.n*16+GOLPE_N*4),H=V.per[p],R=T[(f*7.3|0)%T.length],to=0.35+0.65*((f*3.17)%1);
  const pon=(j,N)=>{const a=o+H[j].i*16;pesHuesoEn(D,a,N.elements,H[j].o);D[a+3]=R[0];D[a+7]=R[1];D[a+11]=R[2];D[a+15]=to;},gira=(N,pa,j,x,y,z)=>{N.makeRotationFromEuler(_geE.set(x*q,y*q,z*q)).setPosition(H[j].v);N.premultiply(pa);pon(j,N);};
  const w=t*(1.3+(f*1.7)%1.1)+f*6.3,S=Math.sin;pon(0,M);
  const z=su&&S(t*47+f*5)*0.13*su;gira(_geB,M,1,S(w*0.8)*0.2+0.75*su,z+S(w*0.55+1)*0.45,S(w*0.7+2)*0.18);
  gira(_geC,M,2,S(w*1.1)*0.42+0.7*su,S(w*0.9+1)*0.3,S(w*1.3+2)*0.28);gira(_geD,_geC,3,0.16+S(w*1.6)*0.36+1.1*su,S(w*1.2)*0.2,0);
  gira(_geC,M,4,S(w*1.2+3)*0.42+0.7*su,S(w*0.8+2)*0.3,S(w*1.1)*0.28);gira(_geD,_geC,5,0.16+S(w*1.5+2)*0.36+1.1*su,S(w*1.3+1)*0.2,0);
  const m=V.mallas[k*GENTE.n+p];m.userData.fila.array[m.geometry.instanceCount++]=V.usa++ +0.1648;
}
// un golpe en la ola lo sienten los que están cerca, y les llega un poco después mientras más lejos
function genteSusto(e,t){
  const g=GENTE.susto,G=CONFIG.golpes.gente;if(!g)return 0;const d=Math.hypot(e[12]-g.x,e[13]-g.y,e[14]-g.z),u=t-g.t-d*G.llega;if(d>G.radio||u<0||u>G.dura)return 0;
  return G.fuerza*g.k*(1-0.6*d/G.radio)*Math.min(1,u/0.07)*(1-ariSuave((u-0.25)/(G.dura-0.25)));
}
// la ola ya escribió sus huesos en la fila (viva o cayendo): cada persona sigue a los dos que más la llevan
function genteEnOla(Vo,D,o){
  if(!GENTE.V)return;
  const P=GENTE.puestos||(GENTE.puestos=HORA_GENTE.map(([p,a,w,b,x,y,z,qx,qy,qz,qw,k,nx,ny,nz,pal],i)=>({p,w,T:pal?GENTE.palida:GENTE.manto,a:Vo.idx[a]*16,b:Vo.idx[b]*16,f:(i*0.618034%1)*9+0.1,n:[nx,ny,nz],q:/^(sh|el)/.test(a)?0.4:0.75,M:new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(qx,qy,qz,qw),new THREE.Vector3(k,k,k))})));
  const c=camera.position,t=performance.now()/1000,E=_geA.elements;
  for(const s of P){
    const a=o+s.a,b=o+s.b,w=s.w,u=1-w;for(let i=0;i<16;i++)E[i]=(i&3)===3?(i===15?1:0):D[a+i]*w+D[b+i]*u;
    _geM.multiplyMatrices(_geA,s.M);const e=_geM.elements,x=c.x-e[12],y=c.y-e[13],z=c.z-e[14],d=Math.hypot(x,y,z),n=s.n;
    if((E[0]*n[0]+E[4]*n[1]+E[8]*n[2])*x+(E[1]*n[0]+E[5]*n[1]+E[9]*n[2])*y+(E[2]*n[0]+E[6]*n[1]+E[10]*n[2])*z<-0.45*d)continue; // del otro lado de la ola no se ve
    if(d>4&&-x*PESV.dir.x-z*PESV.dir.z<-2)continue;const su=genteSusto(e,t);
    if(su>0){const g=GENTE.susto,G=CONFIG.golpes.gente,X=e[12]-g.x,Y=e[13]-g.y,Z=e[14]-g.z,l=G.empuja*su/(Math.hypot(X,Y,Z)||1);e[12]+=X*l;e[13]+=Y*l;e[14]+=Z*l;_geM.multiply(_geB.makeRotationX(-G.dobla*su*s.q));} // se aparta de donde entró y se le dobla la cintura
    genteUna(s.p,_geM,s.f,t,s.q,d,s.T,su);
  }
}
PESV.extra=()=>{if(!GENTE.V)return;const t=performance.now()/1000,c=camera.position;GENTE.ola.forEach((M,i)=>{const e=M.elements;genteUna(i%GENTE.n,M,(i*0.618034%1)*9+0.1,t*2.4,1.5,Math.hypot(e[12]-c.x,e[13]-c.y,e[14]-c.z));});};
