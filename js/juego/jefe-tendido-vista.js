/* Metrorunners · js/juego/jefe-tendido-vista.js — el Tendido en pantalla: cuerpo, ocho patas que se agarran de techos, fachadas y bordes, luces, rayos, sonido y caída.
   Las reglas están en jefe-tendido.js; aquí solo se dibuja lo que dicen e.ten (acción, superficie, fachada, bornes) y la posición que llega.
   El cuerpo es modelos/trajes/t_tendido.js (tools/blender/jefes/tendido.py), con esqueleto propio y 3,6 veces más grande.
   Patas: cada pie queda clavado donde pisó (en el mundo) y se pega a la superficie del edificio en que anda: arriba del techo, en la fachada o colgando
   del borde. Camina en dos tetrápodos alternados (como las arañas) y cada pata se resuelve con la misma IK del Sudario (sudLlega).
   El pelo, las mantas y los envueltos cuelgan derecho aunque ande por la pared (tenCuelga); cuando se carga, la estática levanta el pelo, se le
   encienden los helechos de la piel y la chispa trepa por los cuernos.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const TEN_PIEL={grano:4,hondo:0.0028,mojado:0.3,sangre:0x2c0c06,pecho:[0,2.08,-0.34,0.24,0.014]}; // acabado (jefes-piel.js)
const TENV={pide:null,geo:null,caidos:[],fx:[]};
// huesos en reposo, en las coordenadas del juego (frente = -z): [padre, x, y, z]. Los mismos de tools/blender/jefes/tendido.py
const TEN_HUESOS={cuerpo:[null,0,1.75,0.02],cintura:["cuerpo",0,1.8,-0.22],pecho:["cintura",0,2.06,-0.31],cuello:["pecho",0,2.4,-0.36],cabeza:["cuello",0,2.52,-0.43],
  x_c0:["cabeza",0,2.54,-0.43],x_m0:["x_c0",0,2.551,-0.46],cap0:["cuerpo",0.16,1.4,0.1],cap1:["cuerpo",-0.17,1.36,-0.03],cap2:["cuerpo",0,1.42,0.27]},TEN_ORI={};
// por pata (0 a 3 a la derecha, de atrás hacia adelante; 4 a 7 igual a la izquierda): cadera, rodilla, tobillo y punta del pie
const TEN_PATAS=[[0.118,1.63,0.263,0.39,2.13,0.82,0.71,0.42,1.456,0.85,0,1.744],[0.247,1.63,0.13,0.868,2.33,0.406,1.571,0.36,0.7,1.9,0,0.846],
  [0.26,1.63,-0.054,0.913,2.41,-0.242,1.634,0.4,-0.469,1.961,0,-0.562],[0.166,1.63,-0.193,0.548,2.65,-0.681,0.954,0.62,-1.221,1.114,0,-1.426]];
const TEN_PIE=[];
for(let k=0;k<8;k++){const q=TEN_PATAS[k%4],s=k<4?1:-1,yk=k===5?2.26:k===7?2.58:q[4];
  TEN_HUESOS["f"+k]=["cuerpo",s*q[0],q[1],q[2]];TEN_HUESOS["t"+k]=["f"+k,s*q[3],yk,q[5]];TEN_HUESOS["m"+k]=["t"+k,s*q[6],q[7],q[8]];TEN_PIE[k]=[s*q[9],q[10],q[11]];}
for(const [l,s] of [["R",1],["L",-1]]){ // brazos, pelo (mel) y mantas (vel)
  Object.assign(TEN_HUESOS,{["sh"+l]:["pecho",s*0.25,2.31,-0.32],["el"+l]:["sh"+l,s*0.61,2.33,-0.37],["wr"+l]:["el"+l,s*0.97,2.39,-0.36],
    ["mel"+l+0]:["cabeza",s*0.09,2.74,-0.56],["mel"+l+1]:["mel"+l+0,s*0.1,2.44,-0.65],["mel"+l+2]:["mel"+l+1,s*0.11,2.14,-0.67],
    ["vel"+l+0]:["pecho",s*0.6,2.38,-0.2],["vel"+l+1]:["vel"+l+0,s*0.62,2.04,-0.08],["vel"+l+2]:["vel"+l+1,s*0.66,1.66,0.06]});}
for(const h in TEN_HUESOS)TEN_ORI[h]=TEN_HUESOS[h].slice(1);
const TEN_GRUPO=[0,1,0,1,1,0,1,0]; // dos tetrápodos: mientras cuatro patas pisan, las otras cuatro avanzan
const TEN_CUERNO=[[0.093,2.84,-0.507],[0.123,2.968,-0.497],[0.193,3.108,-0.477],[0.303,3.218,-0.457],[0.473,3.268,-0.437]]; // por donde trepa la chispa (el izquierdo, en espejo)
const TEN_LARGO=TEN_PATAS.map(q=>Math.hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2])+Math.hypot(q[6]-q[3],q[7]-q[4],q[8]-q[5])+Math.hypot(q[9]-q[6],q[10]-q[7],q[11]-q[8]));

function tendidoTrae(){
  return TENV.pide||(TENV.pide=_trajeArchivo("t_tendido").then(()=>{
    const g=glbGeometry("t_tendido"),mt=matPiel(g,undefined,undefined,undefined,true);jefePiel(mt,TEN_PIEL);
    return Promise.resolve(g.userData.lista).then(()=>{
      TENV.geo=g;const q=new THREE.Group(),m=new THREE.SkinnedMesh(g,mt);q.visible=false;
      m.bind(new THREE.Skeleton(g.userData.huesos.map(()=>new THREE.Bone())),new THREE.Matrix4());q.add(m);scene.add(q);
      return compilarEn(scene,q).then(()=>{});});
  }).catch(e=>{TENV.pide=null;console.warn("tendido: "+e.message);throw e;}));
}
const tenBrillo=(col,op)=>new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
function tendidoViste(zm){
  scene.add(zm.g);zm.res={};for(const k of ["cab","cue","peso","gol"])zm.res[k]={x:0,v:0};
  tendidoTrae().then(()=>{
    const g=TENV.geo,u=g.userData,{raiz,h,o}=jefxEsqueleto(TEN_HUESOS,TEN_ORI);
    const m=new THREE.SkinnedMesh(g,matPiel(g));
    m.bind(new THREE.Skeleton(u.huesos.map(n=>h[n]),u.huesos.map(n=>new THREE.Matrix4().makeTranslation(-o[n][0],-o[n][1],-o[n][2]))),new THREE.Matrix4());
    zm.piel=jefePiel(m.material);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;raiz.add(conLOD(m));
    tenLuces(zm,raiz,h);
  }).catch(()=>{}); // sin el archivo quedan las marcas y el sonido
}
// esqueleto de grupos: cada hueso en su lugar de reposo relativo al padre (userData.p, lo usa sudLlega)
function jefxEsqueleto(HU,ORI){
  const raiz=new THREE.Group(),h={},o={};raiz.rotation.order="YXZ";
  for(const n in HU){const pa=HU[n][0],x=ORI[n],b=h[n]=new THREE.Group(),a=pa?o[pa]:[0,0,0];o[n]=x;b.position.set(x[0]-a[0],x[1]-a[1],x[2]-a[2]);(pa?h[pa]:raiz).add(b);b.userData.p=b.position.clone();}
  return{raiz,h,o};
}
function tenLuces(zm,raiz,h){
  // los tres bornes de loza, la chispa de los cuernos y el cable del latigazo
  const bor=TEN_BORNES.map(p=>{const s=tenBrillo(0x9ad8ff,0);s.position.set(p[0],p[1]+0.06-TEN_ORI.cuerpo[1],p[2]-TEN_ORI.cuerpo[2]);s.scale.setScalar(0.28);h.cuerpo.add(s);return s;});
  const arco=tenHilo(9,0xd8f0ff,true),halo=tenBrillo(0x9ad8ff,0),lat=tenHilo(36,0x0c0b0e,false,10);scene.add(lat);h.cabeza.add(arco,halo);
  zm.g.add(raiz);zm.K={player:raiz,h,bor,arco,halo,lat};
}
// un hilo con grosor que se vuelve a tender cada cuadro: rayos, chispa de los cuernos y cable. pon(P, r): n puntos · lados: cuántas caras tiene alrededor; con más de 4 recibe la luz
function tenHilo(n,col,luz,lados=4){
  const g=new THREE.BufferGeometry(),A=new Float32Array(n*lados*3),N=lados>4?new Float32Array(n*lados*3):null,I=[];for(let i=0;i<n-1;i++)for(let k=0;k<lados;k++){const a=i*lados+k,b=i*lados+(k+1)%lados;I.push(a,b,a+lados,b,b+lados,a+lados);}
  g.setAttribute("position",new THREE.BufferAttribute(A,3));if(N)g.setAttribute("normal",new THREE.BufferAttribute(N,3));g.setIndex(I);
  const m=new THREE.Mesh(g,N?new THREE.MeshStandardMaterial({color:col,roughness:0.42,metalness:0.1,side:THREE.DoubleSide}):new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,...(luz?{transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}:{})}));m.frustumCulled=false;m.visible=false;
  const T=new THREE.Vector3(),U=new THREE.Vector3(),W=new THREE.Vector3();
  m.pon=(P,r)=>{for(let i=0;i<n;i++){T.subVectors(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)]);U.set(T.z,0,-T.x);if(U.lengthSq()<1e-8)U.set(1,0,0);U.normalize();W.crossVectors(T,U).normalize();
    for(let k=0;k<lados;k++){const v=k/lados*6.2832,c=Math.cos(v),d=Math.sin(v),q=(i*lados+k)*3,x=U.x*c+W.x*d,y=U.y*c+W.y*d,z=U.z*c+W.z*d;A[q]=P[i].x+x*r;A[q+1]=P[i].y+y*r;A[q+2]=P[i].z+z*r;if(N){N[q]=x;N[q+1]=y;N[q+2]=z;}}}g.attributes.position.needsUpdate=true;if(N)g.attributes.normal.needsUpdate=true;m.visible=true;};
  return m;
}

/* ---- sonido ---- */
function tenOye(e,k,v=1,o){const B=tenBase(e),q=v*clamp(1.2-Math.hypot(st.x-B.x,st.z-B.z,(st.y-B.y)*0.5)/95,0,1);if(q>0.03)sfx(k,{v:q,en:B,...o});}
function tendidoSuena(e){
  switch(e.ten.acc){
    case"nace":tenOye(e,"zumbido",1.6,{d:2});tenOye(e,"madera",1.4);tenOye(e,"escombro",0.6);break;
    case"agacha":tenOye(e,"madera",1.2);tenOye(e,"zumbido",0.8,{d:0.6});break;
    case"vuela":tenOye(e,"chispa",0.6);break;
    case"aterriza":tenOye(e,"pisada",2);tenOye(e,"escombro",1);tenOye(e,"madera",1.6);ariRetumba(e,0.4,40);break;
    case"desciende":case"trepa":tenOye(e,"madera",1.3);tenOye(e,"escombro",0.4);break;
    case"corona":tenOye(e,"madera",1.2);tenOye(e,"escombro",0.5);break;
    case"latigo":tenOye(e,"zumbido",1.2,{d:1});tenOye(e,"chispa",0.6);break;
    case"iza":tenOye(e,"chispa",1.4);tenOye(e,"madera",1);break;
    case"muerde":tenOye(e,"ruge",0.8);break;
    case"salta":tenOye(e,"zumbido",1.5,{d:1.4});tenOye(e,"madera",1);break;
    case"rebota":tenOye(e,"madera",1.6);tenOye(e,"chispa",1);break;
    case"vivo":tenOye(e,"chispa",1.8);tenOye(e,"martillazo",0.6);break;
    case"postes":tenOye(e,"trepachispa",2,{d:TEN.postes.junta+TEN.postes.cae});tenOye(e,"madera",1.6);tenOye(e,"ruge",0.5);break;
    case"estaca":tenOye(e,"madera",1.6);tenOye(e,"ruge",0.5);break;
    case"cae":tenOye(e,"chispa",0.8);break;
    case"golpe":tenOye(e,"martillazo",1.6);tenOye(e,"escombro",1.6);tenOye(e,"chispa",1.2);ariRetumba(e,0.7,45);break;
    case"carga":case"rueda":tenOye(e,"trepachispa",2,{d:TEN.arco.aviso});tenOye(e,"zumbido",1.4,{d:1.3});break;
    case"pisa":tenOye(e,"zumbido",1.4,{d:0.9});tenOye(e,"madera",1.4);break;
    case"descarga":tenOye(e,"chispa",2);tenOye(e,"pisada",1.6);ariRetumba(e,0.5,30);break;
    case"chispazo":tenOye(e,"chispa",2);tenOye(e,"ruge",0.6);break;
    case"derriba":tenOye(e,"chispa",2);tenOye(e,"madera",1.6);break;
    case"derribado":tenOye(e,"martillazo",2);tenOye(e,"escombro",2);ariRetumba(e,0.8,50);break;
    case"seva":tenOye(e,"zumbido",1.2,{d:2});break;
  }
}
const _tiD=new THREE.Vector3();
function tendidoImpacto(e,zona){
  const p=e.ten.parte;camera.getWorldDirection(_tiD);
  const B=tenBase(e),y=e.ten.sup===2?B.y:B.y+TEN_CUERPO*TEN.esc,x=e.x,z=e.z;
  if(p==="borne"){puff(x,y+1.6,z,8,0xcfeaff,5,3,12,0.3);tenOye(e,"chispa",1);ariEmpuje(e.zm,"cue",0.8);return"clang";}
  if(p==="cabeza"){const c=tenCarga(e.ten)>0.5,K=e.zm.K;if(K)K.h.cabeza.getWorldPosition(_tiD);else _tiD.set(x,y+2.6,z);puff(_tiD.x,_tiD.y,_tiD.z,c?14:5,c?0x8a1a12:0x2a2426,c?5:3,3,10,0.4);if(c)tenOye(e,"chispa",0.8);ariEmpuje(e.zm,"cab",c?3:1);return"hit";}
  if(p==="vientre"){puff(x,y-1,z,8,0x3a1a12,3,2,10,0.4);ariEmpuje(e.zm,"cue",1);return"hit";}
  if(p==="fuego")return"hit";
  puff(x,y,z,3,0x8a8a80,2,1,4,0.3);return p==="pata"?"hit":"clang";
}
// un borne reventado: chispazo, humo y se apaga su luz
function tendidoRevienta(e,i){
  const K=e.zm.K,B=tenBase(e),y=e.ten.sup===2?B.y:B.y+2.4*TEN.esc;
  puff(e.x,y,e.z,30,0xcfeaff,8,5,14,0.4);puff(e.x,y,e.z,20,0x3a3a3a,5,3,10,1.4);ariEmpuje(e.zm,"cue",3);
  tenOye(e,"chispa",2.4);tenOye(e,"clang",1.5);tenOye(e,"pistonazo",1);
  if(K)K.bor[i].visible=false;
}
// rayo desde los bornes hasta el círculo
function tendidoRayo(e,p){
  const K=e.zm.K,o=new THREE.Vector3();if(K)K.halo.getWorldPosition(o);else o.set(e.x,(e.air||0)+11,e.z);
  for(let r=0;r<3;r++){const P=[],n=16;for(let i=0;i<n;i++){const u=i/(n-1),j=i&&i<n-1?Math.sin(u*Math.PI)*(r?1.5:0.7):0;P.push(new THREE.Vector3(lerp(o.x,p.x,u)+simRR(-1,1)*j,lerp(o.y,p.y+0.2,u)+Math.sin(u*Math.PI)*1.5+simRR(-1,1)*j*0.6,lerp(o.z,p.z,u)+simRR(-1,1)*j));}
    const L=tenHilo(n,r?0x3a78c8:0xb8e0ff,true);L.pon(P,r?0.03:0.08);scene.add(L);TENV.fx.push({L,t:0,T:0.2+r*0.09});}
  puff(p.x,p.y+0.4,p.z,22,0xcfeaff,7,4,12,0.3);puff(p.x,p.y+0.2,p.z,10,0x404040,3,2,6,1);
  const v=clamp(1.2-Math.hypot(st.x-p.x,st.z-p.z)/70,0,1);if(v>0.03){sfx("chispa",{v:v*2});sfx("thunder",{v});}
  const d=Math.hypot(st.x-p.x,st.z-p.z);if(d<14)st.shake=Math.max(st.shake||0,0.35*(1-d/14));
}

/* ---- pies ---- */
// punto de la superficie más cercano a P donde puede apoyarse (techo, fachada o calle) y su normal
const _tN=new THREE.Vector3();
function tenPega(a,P,n){
  const T=tenTechos(),t=a.tr?T[a.tr.k]:a.sup!==0?T[a.k]:null;
  if(!t&&a.sup===1){ // un techo cualquiera (la intro): pisa lo que haya y, si la pata queda afuera, se agarra del borde
    for(let i=0;i<6;i++){const s=cuerpoSuelo(P.x,P.z,a.yb,0.2,1.5);if(s>a.yb-2){P.y=s;break;}P.x=lerp(P.x,a.xb,0.25);P.z=lerp(P.z,a.zb,0.25);P.y=a.yb;}
    n.set(0,1,0);return P;
  }
  if(!t){P.y=groundYAt(P.x,P.z);n.set(0,1,0);return P;}
  const dentro=P.x>t.x0&&P.x<t.x1&&P.z>t.z0&&P.z<t.z1;
  if(!dentro&&P.y<0.6){P.y=groundYAt(P.x,P.z);n.set(0,1,0);return P;}
  if(dentro){
    const d=[P.x-t.x0,t.x1-P.x,P.z-t.z0,t.z1-P.z,P.y>=t.y-0.3?0:t.y-P.y];let m=4;for(let i=0;i<4;i++)if(d[i]<d[m])m=i;
    if(m===4){P.y=t.y;n.set(0,1,0);}else if(m===0){P.x=t.x0;n.set(-1,0,0);}else if(m===1){P.x=t.x1;n.set(1,0,0);}else if(m===2){P.z=t.z0;n.set(0,0,-1);}else{P.z=t.z1;n.set(0,0,1);}
    return P;
  }
  const cx=clamp(P.x,t.x0,t.x1),cz=clamp(P.z,t.z0,t.z1),cy=clamp(P.y,0,t.y);
  n.set(P.x-cx,P.y>t.y?Math.min(P.y-t.y,0.6):0,P.z-cz);if(n.lengthSq()<1e-6)n.set(0,1,0);n.normalize();
  P.set(cx,cy,cz);return P;
}
const [_tH,_tA,_tB,_tC,_tT,_tPo,_tR,_tD,_tE]=Array.from({length:9},()=>new THREE.Vector3()),_tG=new THREE.Quaternion(),_tQ=new THREE.Quaternion();
// pies en el mundo: {p, n, on, de, u, T, alto}
function tenPies(e,dt,v,K){
  const a=e.ten,m=e.zm,raiz=K.player,s=TEN.esc,vuela=a.sup===3||a.acc==="vuela"||a.acc==="cae"||a.acc==="derriba",muerto=a.acc==="muere";
  raiz.updateMatrixWorld(true);
  const casa=(k,o)=>{const q=TEN_PIE[k];o.set(q[0],0,q[2]);raiz.localToWorld(o);return o;};
  if(!m.ap){m.ap=[];for(let k=0;k<8;k++){const p=casa(k,new THREE.Vector3()),n=new THREE.Vector3();tenPega(a,p,n);m.ap.push({p,n,on:true,de:p.clone(),dn:n.clone(),u:1,T:0.3,alto:0});}}
  const F=m.ap,marcha=a.acc==="anda"&&v>0.6&&!vuela,largo=Math.max(4.2,v*0.9)*1.0,duty=0.58;
  if(marcha)m.fase=((m.fase||0)+v*dt/largo)%1;
  m.vuela=vuela;const est=ZA.lista.filter(q=>q.estaca===e);
  for(let k=0;k<8;k++){
    const f=F[k],h=casa(k,_tH);
    if(k%4===3&&!vuela){ // las de adelante: la estacada, los postes y el pisotón
      const q=est.find(q=>q.o.pata<0||q.o.pata===k),lado=k<4?1:-1;let g=null;
      if(q){_tB.set(q.o.x,q.o.y||0,q.o.z);if(q.o.pata<0)_tB.addScaledVector(_tC.set(1,0,0).transformDirection(raiz.matrixWorld),lado*1.1);g=q.t/q.o.wind;}
      else if(a.sup!==2&&(a.acc==="postes"||a.acc==="pisa")){_tB.set(TEN_PIE[k][0]*0.8,0,TEN_PIE[k][2]*1.15);raiz.localToWorld(_tB);tenPega(a,_tB,_tN);g=a.t/(a.acc==="pisa"?TEN.descarga.aviso:TEN.postes.junta+TEN.postes.cae);}
      if(g!==null&&g<1.6){
        if(!f.alza){f.alza=true;(f.de=f.de||new THREE.Vector3()).copy(f.p);}
        const w=ariSuave(g/0.55),baja=clamp((g-0.8)/0.2,0,1),al=(q?1.25:1.55)*s*(1-baja*baja);
        f.p.lerpVectors(f.de,_tB,w);f.p.y=lerp(f.de.y,_tB.y+al,w)+(g>0.55&&g<0.8?Math.sin(a.t*60)*0.04:0);f.n.set(0,1,0);f.on=false;f.u=1;
        if(g>=1&&!f.clava){f.clava=true;ariRetumba(e,a.acc==="postes"?0.6:0.35,30);}if(g<1)f.clava=false;
        f.err=0;f.obj=f.obj||new THREE.Vector3();f.obj.copy(_tB);continue;
      }
    }
    if(f.alza){f.alza=f.clava=false;f.de.copy(f.p);f.dn.copy(f.n);f.u=0;f.T=0.35;f.alto=0.8;f.on=false;}
    if(vuela){ // en el aire: patas recogidas hacia el cuerpo, adelante las de adelante
      const q=TEN_PIE[k];_tA.set(q[0]*0.62,0.55,q[2]*0.75);raiz.localToWorld(_tA);f.p.lerp(_tA,1-Math.exp(-14*dt));f.n.set(0,1,0);f.on=false;f.u=1;f.vuela=true;continue;
    }
    if(f.vuela){f.vuela=false;f.de.copy(f.p);f.u=0;f.T=0.12+k%4*0.02;f.alto=0;f.on=false;} // al caer: cada pata busca suelo
    let obj=tenPega(a,_tB.copy(h).addScaledVector(m.vel,marcha?largo*duty*0.45/Math.max(v,0.1):0),_tN);
    // si quedó más lejos de lo que alcanza la pata (colgando del borde), se acerca a la cadera y se vuelve a pegar
    K.h["f"+k].getWorldPosition(_tC);const L=TEN_LARGO[k%4]*s*0.92,dL=obj.distanceTo(_tC);
    if(dL>L)obj=tenPega(a,_tB.sub(_tC).multiplyScalar(L/dL).add(_tC),_tN);
    if(marcha){
      const ph=(m.fase+TEN_GRUPO[k]*0.5+(k%4)*0.04)%1;
      if(ph<duty){if(!f.on){f.on=true;f.p.copy(obj);f.n.copy(_tN);tenPisa(e,f,k);}}
      else{
        if(f.on){f.on=false;f.de.copy(f.p);f.dn.copy(f.n);}
        const u=(ph-duty)/(1-duty),k2=ariSuave(u);f.p.lerpVectors(f.de,obj,k2);f.n.copy(f.dn).lerp(_tN,k2).normalize();f.p.addScaledVector(f.n,Math.sin(Math.PI*u)*0.42*s);
      }
    }else if(!f.on){
      f.u=Math.min(1,f.u+dt/f.T);const k2=ariSuave(f.u);f.p.lerpVectors(f.de,obj,k2);f.n.copy(_tN);f.p.addScaledVector(_tN,Math.sin(Math.PI*f.u)*f.alto);
      if(f.u>=1){f.on=true;f.p.copy(obj);if(f.alto>0.2)tenPisa(e,f,k,0.6);}
    }
    f.err=f.p.distanceTo(obj);f.obj=f.obj||new THREE.Vector3();f.obj.copy(obj);
  }
  // quieto, girando o en la fachada: la pata más lejos de su lugar da un paso (dos a la vez, una de cada grupo)
  if(!marcha&&!vuela&&!muerto){
    const libres=[0,1].map(g=>!F.some((f,k)=>TEN_GRUPO[k]===g&&!f.on));
    for(const g of [0,1]){if(!libres[g]||F.some((f,k)=>TEN_GRUPO[k]!==g&&!f.on))continue;let b=-1;F.forEach((f,k)=>{if(TEN_GRUPO[k]===g&&f.on&&f.err>0.32*s&&(b<0||f.err>F[b].err))b=k;});
      if(b>=0){const f=F[b];f.on=false;f.u=0;f.de.copy(f.p);f.T=clamp(0.22+f.err*0.02,0.22,0.45);f.alto=clamp(f.err*0.35,0.4,2.2);}}
  }
}
function tenPisa(e,f,k,v=1){if(f.n.y>0.7)charcoPie(f.p.x,f.p.y,f.p.z,0,0,0.9+0.6*v,0.3);
  const d=Math.hypot(st.x-f.p.x,st.z-f.p.z,st.y-f.p.y);if(d>70)return;
  const q=v*clamp(1.2-d/70,0,1);if(k%2===0)sfx("madera",{v:q*0.8});if(k===3||k===4)sfx("pisada",{v:q*0.6,jefe:1});
  if(f.n.y>0.7&&Math.random()<0.5)puff(f.p.x,f.p.y+0.15,f.p.z,3,0x6a6a62,1.5,0.6);
  if(k===1&&d<20)ariRetumba(e,0.12*v,20);
}

/* ---- cada cuadro ---- */
const _tW=new THREE.Vector3(),_tL=new THREE.Vector3(),_tM=new THREE.Matrix4();
function tendidoAnima(e,dt){
  const a=e.ten,m=e.zm,K=m.K;if(enRed)a.t+=dt;
  if(!K)return;
  const h=K.h,raiz=K.player,s=TEN.esc,R=m.res,t=performance.now()/1000,vivo=a.acc!=="muere";
  if(!m.vel){m.vel=new THREE.Vector3();m.B0=null;m.lev=0;m.trem=0;}
  // apoyo y velocidad de verdad
  const B=tenBase(e);a.xb=B.x;a.yb=B.y;a.zb=B.z;
  if(m.B0){_tW.set(B.x-m.B0.x,B.y-m.B0.y,B.z-m.B0.z);if(_tW.length()>8)_tW.set(0,0,0);m.vel.lerp(_tW.divideScalar(Math.max(dt,1e-4)),1-Math.exp(-8*dt));}else m.B0={};
  if(m.piel)m.piel.mueve(e,vivo?Math.sin(t*2.1):-0.5,1+3*tenCarga(a)*(0.7+0.3*Math.sin(t*37)));
  Object.assign(m.B0,B);const v=Math.hypot(m.vel.x,m.vel.y,m.vel.z);
  // la raíz: sobre el apoyo, inclinada según la superficie (en la fachada mira hacia arriba o hacia abajo)
  const p=tenInclina(a);e.g.updateMatrixWorld(true);_tM.copy(e.g.matrixWorld).invert();_tL.set(B.x,B.y,B.z).applyMatrix4(_tM);
  raiz.position.copy(_tL);raiz.rotation.set(p,0,0);
  // cuerpo: alto según dónde anda y qué hace
  const pared=Math.abs(Math.sin(p)),u=clamp(a.t/(a.T||1),0,1);
  let baja=pared*(1.75-TEN_PEGADO)*0.95,cab=0,cue=0,ade=0,pec=0,ala=0,boca=0; // pec, cab, cue: + se echa hacia atrás · ala: 0 a 1, cuánto se abren las mantas
  const gp=a.t/(TEN.postes.junta+TEN.postes.cae);
  switch(a.acc){
    case"agacha":{const k=ariSuave(a.t/TEN.salto.agacha);baja+=0.55*k;cue=-0.25*k;pec=-0.3*k;ala=0.3*k;break;}
    case"vuela":baja+=-0.1;cue=0.2*Math.sin(Math.PI*u)-0.1;pec=0.3*Math.sin(Math.PI*u);ala=1;break;
    case"aterriza":{const k=Math.exp(-a.t*6)*Math.cos(a.t*12);baja+=0.6*Math.max(0,k);cue=0.15*k;pec=-0.4*k;break;}
    case"salta":case"rebota":{const k=ariSuave(a.t/(a.acc==="salta"?TEN.desplome:TEN.rebote).aviso);baja+=0.5*k;cue=-0.2*k;pec=0.35*k;cab=-0.5*k;ala=0.6*k;break;}
    case"cae":cue=0.25;pec=0.3;cab=-0.4;ala=1;baja-=0.2;boca=1;break;
    case"golpe":{const k=Math.max(0,1-a.t/1.1);baja+=0.85*k;cue=-0.1*k;pec=-0.45*k;break;}
    case"latigo":{const k=a.t/TEN.latigazo.aviso,w=ariSuave(k/0.8),z=clamp((k-0.88)/0.12,0,1);pec=0.55*w-0.9*z;cab=0.6*w-0.9*z;cue=0.1*w;ade=0.12*w-0.25*z;break;}
    case"vivo":{const k=Math.max(0,1-a.t/0.7);pec=-0.4*k;cab=-0.35*k;ade=-0.12*k;break;}
    case"iza":pec=0.35;cab=0.2;boca=0.5;ala=0.3;break;
    case"muerde":pec=-0.15;cab=-0.15+Math.sin(t*22)*0.12;boca=0.6+0.4*Math.sin(t*18);break;
    case"carga":case"rueda":{const k=ariSuave(a.t/0.9);baja-=0.3*k;pec=0.4*k;cab=0.35*k;ala=0.45*k;boca=k;m.trem=0.012;break;}
    case"arco":{const k=Math.max(0,1-a.t/0.6);baja-=0.2*k;pec=0.25*k+Math.sin(a.t*30)*0.03;cab=0.2*k;ala=0.4*k;boca=k;break;}
    case"postes":{const k=ariSuave(gp/0.6),z=clamp((gp-0.82)/0.18,0,1);baja-=0.35*k*(1-z);baja+=0.35*z*Math.exp(-Math.max(0,gp-1)*3);cue=0.22*k*(1-z);pec=0.45*k*(1-z)-0.35*z;cab=0.3*k*(1-z)-0.2*z;ala=0.8*k*(1-0.6*z);boca=k;m.trem=0.01;break;}
    case"estaca":pec=-0.25+Math.sin(a.t*10.5)*0.08;cab=0.1;baja+=0.12;break;
    case"pisa":{const k=ariSuave(a.t/TEN.descarga.aviso);cue=0.2*k;pec=0.3*k;baja-=0.2*k;ala=0.4*k;break;}
    case"descarga":{const k=Math.max(0,1-a.t*1.5);baja+=0.3*k;cue=-0.08*k;pec=-0.3*k;break;}
    case"chispazo":m.trem=0.05;baja+=0.25;pec=Math.sin(t*23)*0.12-0.1;cab=Math.sin(t*31)*0.25;boca=1;break;
    case"derribado":baja+=0.8;m.trem=a.t<TEN.derribado-1?0.03:0;pec=-0.5;cab=-0.4;break;
    case"muere":{const k=ariSuave(a.t/1.6);baja+=1.0*k;pec=-0.6*k;cab=-0.5*k;break;}
    case"seva":baja+=0.4*u;break;
  }
  if(!["carga","rueda","postes","chispazo","derribado"].includes(a.acc))m.trem*=Math.exp(-6*dt);
  m.baja=m.baja??baja;m.baja+=(baja-m.baja)*(1-Math.exp(-9*dt));
  // marcha: sube y baja dos veces por ciclo y se mece de lado
  const g=(a.acc==="anda"&&v>0.6)?1:0;m.mar=(m.mar||0)+(g-(m.mar||0))*(1-Math.exp(-5*dt));const fa=(m.fase||0)*6.2832;
  const peso=ariResorte(R.peso,0,2.2,0.4,dt),cueR=ariResorte(R.cue,0,2.6,0.3,dt),cabR=ariResorte(R.cab,0,3,0.25,dt);
  const C=h.cuerpo,c0=TEN_ORI.cuerpo,trx=m.trem?(Math.random()-0.5)*m.trem:0;
  C.position.set(c0[0]+Math.sin(fa)*0.03*m.mar+trx,c0[1]-m.baja+Math.abs(Math.sin(fa*2))*0.05*m.mar+peso*0.1+Math.sin(t*1.3)*0.015*vivo,c0[2]+ade);
  C.rotation.set(cue+cueR*0.2+Math.sin(fa*2)*0.03*m.mar+trx,Math.sin(fa)*0.04*m.mar,Math.sin(fa)*0.05*m.mar+trx*0.5);
  // patas
  tenPies(e,dt,v,K);
  raiz.updateMatrixWorld(true);
  const qc=_tQ.copy(C.quaternion),pc=C.position;
  for(let k=0;k<8;k++){
    const f=m.ap[k];
    // tobillo: sobre la punta, con la inclinación del reposo y el largo exacto del pie (así la punta cae justo donde pisa)
    _tT.copy(f.p);raiz.worldToLocal(_tT);_tE.set(TEN_ORI["m"+k][0]-TEN_PIE[k][0],TEN_ORI["m"+k][1]-TEN_PIE[k][1],TEN_ORI["m"+k][2]-TEN_PIE[k][2]);
    _tR.copy(f.n).transformDirection(_tM.copy(raiz.matrixWorld).invert());_tD.copy(_tE).normalize();_tG.setFromUnitVectors(_tW.set(0,1,0),_tR);_tD.applyQuaternion(_tG);
    _tA.copy(_tT).addScaledVector(_tD,_tE.length());
    const lado=k<4?1:-1;_tPo.set(lado*0.55,1,0).normalize();
    _tD.copy(_tT).sub(_tA).normalize();_tE.set(TEN_PIE[k][0]-TEN_ORI["m"+k][0],TEN_PIE[k][1]-TEN_ORI["m"+k][1],TEN_PIE[k][2]-TEN_ORI["m"+k][2]).normalize();_tG.setFromUnitVectors(_tE,_tD);
    sudLlega(pc,qc,h["f"+k],h["t"+k],h["m"+k],_tA,_tPo,1.18,_tG,1);
  }
  // torso y cabeza: se echan con el ataque y miran al jugador de este PC
  const sua=(k,x,v)=>m[k]=(m[k]??x)+(x-(m[k]??x))*(1-Math.exp(-v*dt));
  let mY=0,mX=0;if(vivo&&a.acc!=="derribado"){h.cuerpo.updateMatrixWorld(true);_tR.set(st.x,st.y+1.2,st.z);h.cuerpo.worldToLocal(_tR);_tR.x-=TEN_ORI.cuello[0];_tR.y-=TEN_ORI.cuello[1]-TEN_ORI.cuerpo[1];_tR.z-=TEN_ORI.cuello[2]-TEN_ORI.cuerpo[2];
    const yaw=Math.atan2(-_tR.x,-_tR.z);if(Math.abs(yaw)<2){mY=clamp(yaw,-1.1,1.1);mX=clamp(Math.atan2(_tR.y,Math.hypot(_tR.x,_tR.z)),-0.8,0.5);}}
  sua("mY",mY,4);sua("mX",mX,4);
  const pe=sua("pec",pec,a.acc==="latigo"?22:9),ca2=sua("cab",cab,a.acc==="latigo"?22:10),al=sua("ala",ala,5),bo=sua("boca",boca,10),res=Math.sin(t*1.6)*0.02*vivo,cg=sua("cg",vivo?tenCarga(a):0,7);
  h.cintura.rotation.set(pe*0.35+res*0.5,m.mY*0.12,-Math.sin(fa)*0.04*m.mar);h.pecho.rotation.set(pe*0.65+res+cueR*0.1,m.mY*0.2,-Math.sin(fa)*0.05*m.mar);
  h.cuello.rotation.set(m.mX*0.35+ca2*0.4+0.12,m.mY*0.35,Math.sin(t*0.7)*0.06*vivo);h.cabeza.rotation.set(m.mX*0.4+ca2*0.6-cabR*0.3,m.mY*0.35,Math.sin(t*0.45)*0.12*vivo+cabR*0.1);
  h.x_m0.rotation.x=-0.32*bo;
  // brazos amarrados: se tensan con la carga y las manos tiritan
  for(const [l,i] of [["R",1],["L",-1]]){const ten=Math.max(cg,a.acc==="muerde"?0.6:0),tb=Math.sin(t*(2.1+i*0.2)+i)*0.04*vivo;h["sh"+l].rotation.set(0,i*(0.1*ten+tb*0.5),i*(0.06*ten));h["el"+l].rotation.set(0,i*(-0.16*ten-tb),0);h["wr"+l].rotation.set(Math.sin(t*27+i)*0.12*ten+tb,0,i*(-0.3+0.7*ten+Math.sin(t*1.3+i)*0.1*vivo));}
  // lo que cuelga: el aire lo lleva hacia atrás y la caída lo levanta
  _tL.copy(m.vel).applyQuaternion(_tQ.copy(e.g.quaternion).invert());
  const atras=sua("atras",clamp(-_tL.z*0.05,-0.5,0.9),4),lad=sua("lad",clamp(_tL.x*0.05,-0.6,0.6),4),sue=sua("sue",clamp(-m.vel.y*0.07,-0.3,1.7),6);
  raiz.updateMatrixWorld(true);
  for(const [l,i] of [["R",1],["L",-1]]){
    const on=Math.sin(t*1.7+i)*0.05,pp=cg*(1+0.1*Math.sin(t*9+i)),H=h["mel"+l+0];
    tenCuelga(e,H,0.25*pp-atras*0.5-sue*0.3+on*0.5,i*(0.04+1.25*pp+Math.max(0,sue)*0.5)-lad*0.6);
    h["mel"+l+1].rotation.set(0.15*pp-atras*0.35+on,0,i*(0.42*pp+Math.max(0,sue)*0.35)-lad*0.3+Math.sin(t*2.3+i)*0.04);h["mel"+l+2].rotation.set(-atras*0.35+on*1.4,0,i*(0.5*pp+Math.max(0,sue)*0.35)-lad*0.3+Math.sin(t*(2.1+6*cg)+i*2)*(0.06+0.12*cg));
    const V=h["vel"+l+0],fl=Math.sin(t*(3+al*6)+i*0.6)*(0.04+0.12*Math.max(al,Math.min(1,v/8)));
    tenCuelga(e,V,-0.06-atras*0.8-al*0.75-Math.max(0,sue)*0.6+fl,i*al*0.25-lad*0.4);h["vel"+l+1].rotation.set(-atras*0.35-al*0.35+fl*1.2,0,i*al*0.12);h["vel"+l+2].rotation.set(-atras*0.3-al*0.25+Math.sin(t*(3+al*6)-1+i)*0.12,0,0);
  }
  // los envueltos se mecen; si el cuerpo baja, quedan tendidos
  const echa=clamp((m.baja-0.35)/0.45,0,1)*(1-pared);
  for(let i=0;i<3;i++)tenCuelga(e,h["cap"+i],(i===2?-1.35:i?1.35:1.2)*echa-atras*0.7+Math.sin(t*(1.1+i*0.17)+i*2)*0.08*vivo+(a.acc==="chispazo"?Math.sin(t*30+i)*0.2:0),-lad*0.7+Math.sin(t*(0.9+i*0.2)+i)*0.07*vivo);
  // luces: helechos de la piel, bornes y la chispa que trepa por los cuernos
  const apag=a.acc==="derribado"||a.acc==="chispazo"||!vivo,br=TENV.geo&&TENV.geo.userData.mat&&TENV.geo.userData.mat.userData.br;
  if(br)br.value=!vivo?0:apag?(Math.random()<0.15?1.5:0.1):0.45+0.15*Math.sin(t*1.6)+cg*(2.4+Math.random()*0.8);
  K.bor.forEach((b,i)=>{b.material.opacity=(a.bornes&1<<i)&&vivo?0.12+cg*(0.6+0.3*Math.random()):0;b.scale.setScalar(0.28+cg*0.25);});
  const sal=vivo&&!apag&&(cg>0.5||Math.random()<0.02||m.sal>0);K.arco.visible=false;K.halo.material.opacity=0;
  if(sal){
    if(!(m.sal>0))m.sal=1;m.sal-=dt*(cg>0.5?1.6:2.2);const c=clamp(1-m.sal,0,1)*(TEN_CUERNO.length-1.001),i=c|0,f=c-i,A=TEN_CUERNO[i],Z=TEN_CUERNO[i+1],o=TEN_ORI.cabeza,x=lerp(A[0],Z[0],f),y=lerp(A[1],Z[1],f)-o[1],z=lerp(A[2],Z[2],f)-o[2];
    for(let k=0;k<9;k++){const q=k/8,j=k&&k<8?0.035:0;(TENV.P9=TENV.P9||Array.from({length:9},()=>new THREE.Vector3()))[k].set(lerp(-x,x,q)+(Math.random()-0.5)*j,y+Math.sin(q*Math.PI)*x*0.45+(Math.random()-0.5)*j*1.6,z+(Math.random()-0.5)*j);}
    K.arco.pon(TENV.P9,0.007+0.004*Math.random());K.halo.position.set(0,y+x*0.3,z);K.halo.scale.setScalar(0.35+x*1.6);K.halo.material.opacity=0.25+0.45*cg*Math.random();
  }
  if(cg>0.5&&Math.random()<0.2*cg){K.bor[(Math.random()*3)|0].getWorldPosition(_tW);puff(_tW.x,_tW.y,_tW.z,2,0xcfeaff,3,2,12,0.15);}
  if((a.acc==="chispazo"||a.acc==="derribado"&&Math.random()<0.3)&&Math.random()<0.4){h.cuerpo.getWorldPosition(_tW);puff(_tW.x+simRR(-2,2),_tW.y+simRR(0,3),_tW.z+simRR(-2,2),3,0xcfeaff,4,3,12,0.15);}
  tenLatigo(e,K,t);
  // zumbido de fondo: más fuerte cerca
  if((m.hum=(m.hum??0)-dt)<0&&vivo){m.hum=1.1;const d=Math.hypot(st.x-B.x,st.z-B.z,st.y-B.y);if(d<55){const v=clamp(1-d/55,0,1);sfx("zumbido",{v:v*0.8,d:1.2});if((m.arr=(m.arr||0)+1)%7===3&&a.acc==="anda")sfx("arrullo",{v});}}
}
// cuelga derecho hacia el suelo, mire donde mire el cuerpo, con un vaivén (x, z) de más
const _tcQ=new THREE.Quaternion(),_tcE=new THREE.Euler(),_tcG=new THREE.Quaternion(),_tcY=new THREE.Vector3(0,1,0);
function tenCuelga(e,h,x,z){h.parent.getWorldQuaternion(_tcQ).invert();h.quaternion.copy(_tcQ).multiply(_tcG.setFromAxisAngle(_tcY,e.g.rotation.y)).multiply(_tcG.setFromEuler(_tcE.set(x,0,z)));h.updateMatrixWorld(true);}
// el cable: enrollado sobre la cabeza mientras apunta; después, tirante hasta la presa o hasta donde cayó
const _tlP=Array.from({length:36},()=>new THREE.Vector3()),_tlA=new THREE.Vector3(),_tlB=new THREE.Vector3();
function tenLatigo(e,K,t){
  const a=e.ten,L=K.lat,n=36;L.visible=false;if(!["latigo","iza","muerde","vivo"].includes(a.acc))return;
  K.h.cabeza.localToWorld(_tlA.set(0,0.2,-0.02));
  if(a.acc==="latigo"){
    const k=ariSuave(a.t/TEN.latigazo.aviso),ry=e.g.rotation.y;
    for(let i=0;i<n;i++){const q=i/(n-1),g=q*9+t*(6+10*k),R=2.6*q*k;_tlP[i].set(_tlA.x+Math.cos(g)*R+Math.sin(ry)*q*2*k,_tlA.y+q*3.4*k+0.2*Math.sin(g*1.3),_tlA.z+Math.sin(g)*R+Math.cos(ry)*q*2*k);}
  }else{
    let f=1;if(a.acc==="vivo"){const q=ZA.lista.filter(q=>q.vivo===e).pop();if(!q||a.t>0.45)return;f=clamp(a.t/0.08,0,1)*(1-clamp((a.t-0.2)/0.25,0,1));_tlB.copy(q.fin);}
    else{if(!a.preso)return;const p=sudPresoEn(a.preso);_tlB.set(p.x,p.y+1.1,p.z);}
    const da=a.acc==="vivo"?0:19,m=n-da; // da: los últimos puntos le dan la vuelta al cuerpo
    for(let i=0;i<m;i++){const q=i/(m-1)*f;_tlP[i].lerpVectors(_tlA,_tlB,q);_tlP[i].y+=Math.sin(q*Math.PI)*(a.acc==="vivo"?2:-0.4);_tlP[i].x+=Math.sin(t*40+i)*0.04*Math.sin(q*Math.PI);}
    if(da){const b=Math.atan2(_tlA.z-_tlB.z,_tlA.x-_tlB.x);for(let i=0;i<=da;i++){const q=i/da,g=b+q*8.8;_tlP[m-1+i].set(_tlB.x+Math.cos(g)*0.23,_tlB.y+0.12-0.3*q,_tlB.z+Math.sin(g)*0.23);}}
  }
  L.pon(_tlP,0.04);
}
function tendidoBorra(e){scene.remove(e.g);const K=e.zm.K;if(K){scene.remove(K.lat);K.lat.geometry.dispose();K.lat.material.dispose();}}

/* ---- caer ---- las patas se pliegan, se apaga y al rato se hunde ---- */
function tendidoCae(e){
  const a=e.ten,m=e.zm;if(m.cae)return;m.cae=true;e.g.visible=true;scene.add(e.g);
  a.antes=a.acc;a.acc="muere";a.t=0;a.n=-9;a.preso=null;a.presoId=0;e.hp=0;if(a.sup===3)a.sup=a.tr?a.tr.sup:0;a.tr=null;
  for(const [k,v] of [["muereGigante",1.3],["chispa",2.4],["martillazo",1.6],["escombro",1.6]])arieteOye(k,e.x,e.z,v);TENV.caidos.push({e,t:0});
}
function tendidoCaidos(dt){
  for(const q of TENV.fx.slice()){q.t+=dt;q.L.material.opacity=Math.max(0,1-q.t/q.T)*(Math.random()<0.3?0.4:1);if(q.t>q.T){scene.remove(q.L);q.L.geometry.dispose();q.L.material.dispose();TENV.fx.splice(TENV.fx.indexOf(q),1);}}
  for(const c of TENV.caidos.slice()){
    const e=c.e,ta=c.t;c.t+=dt;
    if(c.t>16){TENV.caidos.splice(TENV.caidos.indexOf(c),1);tendidoBorra(e);continue;}
    if(ta<1.6&&c.t>=1.6){arieteOye("pisada",e.x,e.z,2);ariRetumba(e,0.5,45);puff(e.x,(e.air||0)+0.4,e.z,40,0x6a6a62,8,2);}
    if(c.t>11)e.air=(e.air||0)-dt*0.25,e.g.position.y=e.air;
    e.ten.t=c.t-(enRed?dt:0);tendidoAnima(e,dt);
  }
}

/* ---- probarlo sin esperar la noche: ?jefe=tendido. En las azoteas del poniente, de noche; lo que pase ahí no se guarda ---- */
function tendidoProbar(){
  if(enRed||!started)return;
  AVZ.prueba="tendido";CICLO.sincroniza(0,1);tendidoTrae().catch(()=>{});
  for(const e of enemies.slice())if(e.ten)removeEnemy(e);TEN_SOLO.ya=false;TEN_SOLO.t=0;
  st.hp=hpMax();st.en=enMax();st.invuln=2;
  const {x,y,z}=TEN.pruebaEn,b=enMano();respawnAt(x,y,z,Math.PI);
  if(b){darBotin(b,ARI.prueba);for(const id in CONFIG.municion)if(Object.values(ARMAS).some(w=>w.mun===id&&b.quantity(Object.keys(ARMAS).find(k=>ARMAS[k]===w))>0))darBotin(b,{[id]:CONFIG.municion[id].limite});}
}
// se pide al oscurecer, para que aparezca entero y sin pegar el juego
function tendidoPrecarga(){if(started&&!TENV.pide&&(jefePide()==="tendido"||CICLO.en(CICLO.ahora()).noche>0.35))tendidoTrae().catch(()=>{});}
Object.assign(JEFX.tendido,{anima:tendidoAnima,impacto:tendidoImpacto,cae:tendidoCae,caidos:dt=>{tendidoCaidos(dt);tendidoPrecarga();},borra:tendidoBorra,probar:tendidoProbar});
