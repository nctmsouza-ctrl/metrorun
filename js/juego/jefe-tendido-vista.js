/* Metrorunners · js/juego/jefe-tendido-vista.js — el Tendido en pantalla: cuerpo, ocho patas que se agarran de techos, fachadas y bordes, luces, rayos, sonido y caída.
   Las reglas están en jefe-tendido.js; aquí solo se dibuja lo que dicen e.ten (acción, superficie, fachada, bornes) y la posición que llega.
   El cuerpo es modelos/trajes/t_tendido.js (tools/blender/jefes/tendido), con esqueleto propio y 3,6 veces más grande.
   Patas: cada pie queda clavado donde pisó (en el mundo) y se pega a la superficie del edificio en que anda: arriba del techo, en la fachada o colgando
   del borde. Camina en dos tetrápodos alternados (como las arañas) y cada pata se resuelve con la misma IK del Sudario (sudLlega).
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const TENV={pide:null,geo:null,caidos:[],fx:[]};
// huesos en reposo, en las coordenadas del juego (frente = -z): [padre, x, y, z]. Los mismos de tools/blender/jefes/tendido/tendido.py
const TEN_HUESOS={cuerpo:[null,0,1.75,0.02],cuello:["cuerpo",0,2.08,-0.3],cabeza:["cuello",0,1.92,-0.66],liniero:["cabeza",0,1.64,-0.7]},TEN_ORI={};
// por pata (0 a 3 a la derecha, de atrás hacia adelante; 4 a 7 igual a la izquierda): cadera, rodilla, tobillo y punta del pie
const TEN_PATAS=[[0.118,1.63,0.263,0.39,2.13,0.82,0.71,0.42,1.456,0.85,0,1.744],[0.247,1.63,0.13,0.868,2.33,0.406,1.571,0.36,0.7,1.9,0,0.846],
  [0.26,1.63,-0.054,0.913,2.41,-0.242,1.634,0.4,-0.469,1.961,0,-0.562],[0.166,1.63,-0.193,0.548,2.65,-0.681,0.954,0.62,-1.221,1.114,0,-1.426]];
const TEN_PIE=[];
for(let k=0;k<8;k++){const q=TEN_PATAS[k%4],s=k<4?1:-1,yk=k===5?2.26:k===7?2.58:q[4];
  TEN_HUESOS["f"+k]=["cuerpo",s*q[0],q[1],q[2]];TEN_HUESOS["t"+k]=["f"+k,s*q[3],yk,q[5]];TEN_HUESOS["m"+k]=["t"+k,s*q[6],q[7],q[8]];TEN_PIE[k]=[s*q[9],q[10],q[11]];}
for(const [l,s] of [["R",1],["L",-1]]){TEN_HUESOS["ps"+l]=["cuerpo",s*0.15,1.55,-0.3];TEN_HUESOS["pe"+l]=["ps"+l,s*0.32,1.46,-0.6];TEN_HUESOS["pw"+l]=["pe"+l,s*0.24,1.24,-0.86];}
for(const h in TEN_HUESOS)TEN_ORI[h]=TEN_HUESOS[h].slice(1);
const TEN_GRUPO=[0,1,0,1,1,0,1,0];
const TEN_LARGO=TEN_PATAS.map(q=>Math.hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2])+Math.hypot(q[6]-q[3],q[7]-q[4],q[8]-q[5])+Math.hypot(q[9]-q[6],q[10]-q[7],q[11]-q[8])); // cadera → punta // dos tetrápodos: mientras cuatro patas pisan, las otras cuatro avanzan

function tendidoTrae(){
  return TENV.pide||(TENV.pide=_trajeArchivo("t_tendido").then(()=>{
    const g=glbGeometry("t_tendido"),mt=matPiel(g,undefined,undefined,undefined,true);
    return Promise.resolve(g.userData.lista).then(()=>{
      TENV.geo=g;const q=new THREE.Group(),m=new THREE.SkinnedMesh(g,mt);q.visible=false;
      m.bind(new THREE.Skeleton(g.userData.huesos.map(()=>new THREE.Bone())),new THREE.Matrix4());q.add(m);scene.add(q);
      const rt=renderer.getRenderTarget();renderer.setRenderTarget(rtS);renderer.compile(scene,camera);renderer.setRenderTarget(rt);});
  }).catch(e=>{TENV.pide=null;console.warn("tendido: "+e.message);throw e;}));
}
const tenBrillo=(col,op)=>new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
function tendidoViste(zm){
  scene.add(zm.g);zm.res={};for(const k of ["cab","cue","peso","gol"])zm.res[k]={x:0,v:0};
  tendidoTrae().then(()=>{
    const g=TENV.geo,u=g.userData,{raiz,h,o}=jefxEsqueleto(TEN_HUESOS,TEN_ORI);
    const m=new THREE.SkinnedMesh(g,matPiel(g));
    m.bind(new THREE.Skeleton(u.huesos.map(n=>h[n]),u.huesos.map(n=>new THREE.Matrix4().makeTranslation(-o[n][0],-o[n][1],-o[n][2]))),new THREE.Matrix4());
    m.frustumCulled=false;m.castShadow=m.receiveShadow=true;raiz.add(conLOD(m));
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
    // luces: los focos de trabajo de la cabeza y los tres bornes de loza
    const ojo=tenBrillo(0xfff0c8,0.5);ojo.position.set(0,1.95-TEN_ORI.cabeza[1],-0.8-TEN_ORI.cabeza[2]);ojo.scale.set(0.5,0.35,1);h.cabeza.add(ojo);
    const bor=TEN_BORNES.map(p=>{const s=tenBrillo(0x9ad8ff,0);s.position.set(p[0],p[1]+0.06-TEN_ORI.cuerpo[1],p[2]-TEN_ORI.cuerpo[2]);s.scale.setScalar(0.28);h.cuerpo.add(s);return s;});
    zm.g.add(raiz);zm.K={player:raiz,h,ojo,bor};
}

/* ---- sonido ---- */
function tenOye(e,k,v=1,o){const B=tenBase(e),q=v*clamp(1.2-Math.hypot(st.x-B.x,st.z-B.z,(st.y-B.y)*0.5)/95,0,1);if(q>0.03)sfx(k,{v:q,...o});}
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
    case"cae":tenOye(e,"chispa",0.8);break;
    case"golpe":tenOye(e,"martillazo",1.6);tenOye(e,"escombro",1.6);tenOye(e,"chispa",1.2);ariRetumba(e,0.7,45);break;
    case"carga":tenOye(e,"zumbido",2,{d:1.3});break;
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
  if(p==="cabeza"){puff(x,y,z,6,0x6a2a1a,3,2,10,0.35);ariEmpuje(e.zm,"cab",2);return"hit";}
  if(p==="vientre"){puff(x,y-1,z,8,0x3a1a12,3,2,10,0.4);ariEmpuje(e.zm,"cue",1);return"hit";}
  if(p==="fuego")return"hit";
  puff(x,y,z,3,0x8a8a80,2,1,4,0.3);return p==="pata"?"hit":"clang";
}
// un borne reventado: chispazo, humo y se apaga su luz
function tendidoRevienta(e,i){
  const K=e.zm.K,B=tenBase(e),y=e.ten.sup===2?B.y:B.y+2.2*TEN.esc;
  puff(e.x,y,e.z,30,0xcfeaff,8,5,14,0.4);puff(e.x,y,e.z,20,0x3a3a3a,5,3,10,1.4);ariEmpuje(e.zm,"cue",3);
  tenOye(e,"chispa",2.4);tenOye(e,"clang",1.5);tenOye(e,"pistonazo",1);
  if(K)K.bor[i].visible=false;
}
// rayo desde los bornes hasta el círculo
const TEN_RMAT=new THREE.LineBasicMaterial({color:0xd8f0ff,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
function tendidoRayo(e,p){
  const K=e.zm.K,o=new THREE.Vector3();if(K)K.h.cuerpo.localToWorld(o.set(0,2.3-TEN_ORI.cuerpo[1],-0.08));else o.set(e.x,(e.air||0)+8,e.z);
  for(let r=0;r<2;r++){const P=[],n=14;for(let i=0;i<=n;i++){const u=i/n,j=i&&i<n?(1-Math.abs(u-0.5)*1.4)*2.2:0;P.push(new THREE.Vector3(lerp(o.x,p.x,u)+simRR(-1,1)*j,lerp(o.y,p.y+0.2,u)+Math.sin(u*Math.PI)*3+simRR(-1,1)*j,lerp(o.z,p.z,u)+simRR(-1,1)*j));}
    const L=new THREE.Line(new THREE.BufferGeometry().setFromPoints(P),TEN_RMAT.clone());scene.add(L);TENV.fx.push({L,t:0,T:0.22+r*0.08});}
  puff(p.x,p.y+0.4,p.z,22,0xcfeaff,7,4,12,0.3);puff(p.x,p.y+0.2,p.z,10,0x404040,3,2,6,1);
  const v=clamp(1.2-Math.hypot(st.x-p.x,st.z-p.z)/70,0,1);if(v>0.03){sfx("chispa",{v:v*2});sfx("thunder",{v});}
  const d=Math.hypot(st.x-p.x,st.z-p.z);if(d<14)st.shake=Math.max(st.shake||0,0.35*(1-d/14));
}

/* ---- pies ---- */
// punto de la superficie más cercano a P donde puede apoyarse (techo, fachada o calle) y su normal
const _tN=new THREE.Vector3();
function tenPega(a,P,n){
  const T=tenTechos(),t=a.tr?T[a.tr.k]:a.sup!==0?T[a.k]:null;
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
  m.vuela=vuela;
  for(let k=0;k<8;k++){
    const f=F[k],h=casa(k,_tH);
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
function tenPisa(e,f,k,v=1){
  const d=Math.hypot(st.x-f.p.x,st.z-f.p.z,st.y-f.p.y);if(d>70)return;
  const q=v*clamp(1.2-d/70,0,1);if(k%2===0)sfx("madera",{v:q*0.8});if(k===3||k===4)sfx("pisada",{v:q*0.6});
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
  const B=tenBase(e);
  if(m.B0){_tW.set(B.x-m.B0.x,B.y-m.B0.y,B.z-m.B0.z);if(_tW.length()>8)_tW.set(0,0,0);m.vel.lerp(_tW.divideScalar(Math.max(dt,1e-4)),1-Math.exp(-8*dt));}else m.B0={};
  Object.assign(m.B0,B);const v=Math.hypot(m.vel.x,m.vel.y,m.vel.z);
  // la raíz: sobre el apoyo, inclinada según la superficie (en la fachada mira hacia arriba o hacia abajo)
  const p=tenInclina(a);e.g.updateMatrixWorld(true);_tM.copy(e.g.matrixWorld).invert();_tL.set(B.x,B.y,B.z).applyMatrix4(_tM);
  raiz.position.copy(_tL);raiz.rotation.set(p,0,0);
  // cuerpo: alto según dónde anda y qué hace
  const pared=Math.abs(Math.sin(p)),u=clamp(a.t/(a.T||1),0,1);
  let baja=pared*(1.75-TEN_PEGADO)*0.95,cab=0,cue=0,ade=0;
  switch(a.acc){
    case"agacha":{const k=ariSuave(a.t/TEN.salto.agacha);baja+=0.55*k;cue=-0.25*k;break;}
    case"vuela":baja+=-0.1;cue=0.2*Math.sin(Math.PI*u)-0.1;break;
    case"aterriza":{const k=Math.exp(-a.t*6)*Math.cos(a.t*12);baja+=0.6*Math.max(0,k);cue=0.15*k;break;}
    case"salta":{const k=ariSuave(a.t/TEN.desplome.aviso);baja+=0.5*k;cue=-0.35*k;cab=-0.3*k;break;}
    case"cae":cue=0.35;baja-=0.2;break;
    case"golpe":{const k=Math.max(0,1-a.t/1.1);baja+=0.85*k;cue=-0.2*k;break;}
    case"latigo":{const k=ariSuave(a.t/TEN.latigazo.aviso);cue=-0.3*k;cab=-0.4*k;ade=-0.15*k;break;}
    case"iza":cue=0.2;cab=0.3;ade=0.15;break;
    case"muerde":cue=0.12;cab=0.25+Math.sin(t*22)*0.1;break;
    case"carga":baja-=0.15*ariSuave(a.t/TEN.arco.aviso);m.trem=0.03;break;
    case"arco":baja-=0.15;cue=-0.1+Math.sin(a.t*30)*0.03;break;
    case"pisa":{const k=ariSuave(a.t/TEN.descarga.aviso);cue=-0.45*k;baja-=0.25*k;break;}
    case"descarga":{const k=Math.max(0,1-a.t*3);baja+=0.4*(1-k);cue=0.1*(1-k);break;}
    case"chispazo":m.trem=0.06;baja+=0.25;break;
    case"derribado":baja+=0.95;m.trem=a.t<TEN.derribado-1?0.05:0;cue=0.1;break;
    case"muere":{const k=ariSuave(a.t/1.6);baja+=1.25*k;cue=0.2*k;break;}
    case"seva":baja+=0.4*u;break;
  }
  if(!["carga","chispazo","derribado"].includes(a.acc))m.trem*=Math.exp(-6*dt);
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
  // cabeza: mira al jugador de este PC; el liniero muerde y tirita
  let mY=0,mX=0;if(vivo&&a.acc!=="derribado"){h.cuerpo.updateMatrixWorld(true);_tR.set(st.x,st.y+1.2,st.z);h.cuerpo.worldToLocal(_tR);_tR.x-=TEN_ORI.cuello[0];_tR.y-=TEN_ORI.cuello[1]-TEN_ORI.cuerpo[1];_tR.z-=TEN_ORI.cuello[2]-TEN_ORI.cuerpo[2];
    const yaw=Math.atan2(-_tR.x,-_tR.z);if(Math.abs(yaw)<2){mY=clamp(yaw,-1,1);mX=clamp(Math.atan2(_tR.y,Math.hypot(_tR.x,_tR.z)),-0.7,0.5);}}
  m.mY=(m.mY||0)+(mY-(m.mY||0))*(1-Math.exp(-4*dt));m.mX=(m.mX||0)+(mX-(m.mX||0))*(1-Math.exp(-4*dt));
  const sacude=a.acc==="chispazo"||a.acc==="derribado"?Math.sin(t*27)*0.15:0;
  h.cuello.rotation.set(-m.mX*0.35+cab*0.4,m.mY*0.4,sacude);h.cabeza.rotation.set(-m.mX*0.5+cab*0.6+cabR*0.3,m.mY*0.6,sacude*0.6+cabR*0.1);
  h.liniero.rotation.set(a.acc==="muerde"?Math.sin(t*18)*0.25:Math.sin(t*0.9)*0.05,a.acc==="muerde"?Math.sin(t*13)*0.2:0,0);
  // pedipalpos (las manos con guantes): tiritan; izando, se estiran hacia la presa
  const ag=a.acc==="iza"||a.acc==="muerde"?1:0;m.ag=(m.ag||0)+(ag-(m.ag||0))*(1-Math.exp(-8*dt));
  for(const [l,i] of [["R",1],["L",-1]]){const tb=Math.sin(t*(2.2+i*0.3)+i)*0.08*vivo;h["ps"+l].rotation.set(-0.5*m.ag+tb,i*-0.3*m.ag,0);h["pe"+l].rotation.set(0.6*m.ag+tb*1.4,0,i*0.2*m.ag);h["pw"+l].rotation.set(-0.8*m.ag+Math.sin(t*9+i)*0.1*m.ag,0,0);}
  // luces
  const caza=["acecha","latigo","iza","muerde","salta","cae"].includes(a.acc)?1:0,apag=a.acc==="derribado"||a.acc==="chispazo"||!vivo;
  K.ojo.material.opacity=apag?(Math.random()<0.1?0.4:0):0.45+0.5*caza+0.05*Math.sin(t*50);
  const ca=a.acc==="carga"?clamp(a.t/TEN.arco.aviso,0,1):a.acc==="arco"?1-a.t:a.acc==="pisa"?0.6:0;
  K.bor.forEach((b,i)=>{b.material.opacity=(a.bornes&1<<i)&&vivo?0.12+ca*(0.7+0.3*Math.random()):0;b.scale.setScalar(0.28+ca*0.25);});
  if(ca>0.3&&Math.random()<ca*0.3){const c=K.bor[(Math.random()*3)|0];c.getWorldPosition(_tW);puff(_tW.x,_tW.y,_tW.z,2,0xcfeaff,3,2,12,0.15);}
  if(a.acc==="chispazo"||a.acc==="derribado"&&Math.random()<0.3){h.cuerpo.getWorldPosition(_tW);if(Math.random()<0.4)puff(_tW.x+simRR(-2,2),_tW.y+simRR(0,3),_tW.z+simRR(-2,2),3,0xcfeaff,4,3,12,0.15);}
  // zumbido de fondo: más fuerte cerca
  if((m.hum=(m.hum??0)-dt)<0&&vivo){m.hum=1.1;const d=Math.hypot(st.x-B.x,st.z-B.z,st.y-B.y);if(d<55)sfx("zumbido",{v:clamp(1-d/55,0,1)*0.8,d:1.2});}
}
function tendidoBorra(e){scene.remove(e.g);}

/* ---- caer ---- las patas se pliegan, se apaga y al rato se hunde ---- */
function tendidoCae(e){
  const a=e.ten,m=e.zm;if(m.cae)return;m.cae=true;e.g.visible=true;scene.add(e.g);
  a.antes=a.acc;a.acc="muere";a.t=0;a.n=-9;a.preso=null;a.presoId=0;e.hp=0;if(a.sup===3)a.sup=a.tr?a.tr.sup:0;a.tr=null;
  for(const [k,v] of [["chispa",2.4],["martillazo",1.6],["escombro",1.6]])arieteOye(k,e.x,e.z,v);TENV.caidos.push({e,t:0});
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
