/* Metrorunners · js/juego/jefe-tendido-vista.js — el Tendido en pantalla: cuerpo, luces, rayos, sonido y caída. Cómo pisa y trepa está en jefe-tendido-marcha.js.
   Las reglas están en jefe-tendido.js; aquí solo se dibuja lo que dicen e.ten (acción, superficie, fachada, bornes) y la posición que llega.
   Un hombre enorme cuelga entre dos postes, que son sus antebrazos. Son dos mallas con un mismo esqueleto, 3,6 veces más grande: la carne (t_tendido_carne) y lo duro
   (t_tendido: crucetas, loza, peldaños y los dos compañeros envueltos). Los cables que lo sostienen los tiende jefe-tendido-cables.js.
   El pelo y los envueltos cuelgan derecho aunque ande por la pared (tenCuelga); cuando se carga, la estática levanta el pelo, se le encienden las marcas de rayo de la
   piel y la descarga que lleva entre las costillas, la corriente corre por los cables y un arco salta de una cruceta a la otra.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const TEN_PIEL={grano:4,hondo:0.0028,mojado:0.3,carne:0.35,sangre:0x2c0c06,pecho:[0,1.62,-0.42,0.24,0.012]}; // acabado (jefes-piel.js)
const TEN_LUZ=[0,1.292,0.012]; // la descarga
const TENV={pide:null,geo:null,caidos:[],fx:[],quema:[]};
// dos archivos con el mismo esqueleto: la carne (tools/blender/jefes/tendido-carne) y lo duro: crucetas, loza, peldaños y envueltos (tools/blender/jefes/tendido.py)
const TEN_MALLAS=["t_tendido_carne","t_tendido"];
function tendidoTrae(){
  return TENV.pide||(TENV.pide=Promise.all(TEN_MALLAS.map(_trajeArchivo)).then(()=>{
    const L=TEN_MALLAS.map(n=>glbGeometry(n)),M=L.map(g=>{const mt=matPiel(g,undefined,undefined,undefined,true);jefePiel(mt,TEN_PIEL);duermeCuida(g,"tendido");return mt;});
    return Promise.all(L.map(g=>g.userData.lista)).then(()=>{
      const q=new THREE.Group();q.visible=false;TENV.geo=L;
      L.forEach((g,i)=>{const m=new THREE.SkinnedMesh(g,M[i]);m.bind(new THREE.Skeleton(g.userData.huesos.map(()=>new THREE.Bone())),new THREE.Matrix4());q.add(m);});scene.add(q);
      return prepara(q);});
  }).catch(e=>{TENV.pide=null;console.warn("tendido: "+e.message);throw e;}));
}
const tenBrillo=(col,op)=>new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
function tendidoViste(zm){
  scene.add(zm.g);zm.res={};for(const k of ["cab","cue","peso","gol"])zm.res[k]={x:0,v:0};
  tendidoTrae().then(()=>{
    const {raiz,h,o}=jefxEsqueleto(TEN_HUESOS,TEN_ORI),P=[];
    for(const g of TENV.geo){
      const u=g.userData,m=new THREE.SkinnedMesh(g,matPiel(g));
      m.bind(new THREE.Skeleton(u.huesos.map(n=>h[n]),u.huesos.map(n=>new THREE.Matrix4().makeTranslation(-o[n][0],-o[n][1],-o[n][2]))),new THREE.Matrix4());
      P.push(jefePiel(m.material));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;raiz.add(conLOD(m));
    }
    zm.piel={...P[0],mueve:(...q)=>P.forEach(p=>p.mueve(...q))}; // las marcas de los tiros van en la carne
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
  // los tres bornes de loza del espinazo y el cable del latigazo
  const bor=TEN_BORNES.map(([x,y,z,b])=>{const s=tenBrillo(0x9ad8ff,0),o=TEN_ORI[b];s.position.set(x-o[0],y+0.03-o[1],z+0.02-o[2]);s.scale.setScalar(0.28);h[b].add(s);return s;});
  const arco=tenHilo(18,0xd8f0ff,true),halo=tenBrillo(0x9ad8ff,0),lat=tenHilo(36,0x0c0b0e,false,10);scene.add(lat);raiz.add(arco,halo);
  // la descarga que lleva entre las costillas abiertas
  const pan=tenBrillo(0x6fc0ff,0);pan.position.set(0,TEN_LUZ[1]-TEN_ORI.cuerpo[1],TEN_LUZ[2]-TEN_ORI.cuerpo[2]);h.cuerpo.add(pan);
  const chi=[0,1].map(()=>{const c=tenHilo(8,0xbfe4ff,true);h.cuerpo.add(c);return c;}),cor=[0,1,2,3].map(()=>{const c=tenHilo(TENC.n,0xbfe4ff,true);raiz.add(c);return c;}),pts=n=>Array.from({length:n},()=>new THREE.Vector3());
  zm.g.add(raiz);zm.K={player:raiz,h,bor,arco,halo,lat,pan,chi,cor,corP:pts(TENC.n),arcP:pts(18),cab:tenCablesHaz(raiz)};
}
// un hilo con grosor que se vuelve a tender cada cuadro: rayos, la corriente de la cruceta y cable. pon(P, r): n puntos · lados: cuántas caras tiene alrededor; con más de 4 recibe la luz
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
    case"duda":tenOye(e,"madera",0.7);break;
    case"sostiene":tenOye(e,"madera",1.4);tenOye(e,"cruje",0.8);break;
    case"tendido":tenOye(e,"martillazo",1.4);tenOye(e,"madera",1.6);ariRetumba(e,0.5,40);break;
  }
}
const _tiD=new THREE.Vector3();
function tendidoImpacto(e,zona){
  const p=e.ten.parte;camera.getWorldDirection(_tiD);
  const B=tenBase(e),y=e.ten.sup===2?B.y:B.y+TEN_CUERPO*TEN.esc,x=e.x,z=e.z;
  if(p==="borne"){puff(x,y+1.6,z,8,0xcfeaff,5,3,12,0.3);tenOye(e,"chispa",1);ariEmpuje(e.zm,"cue",0.8);return"clang";}
  if(p==="cabeza"){const c=tenCarga(e.ten)>0.5,K=e.zm.K;if(K)K.h.cabeza.getWorldPosition(_tiD);else _tiD.set(x,y+2.6,z);puff(_tiD.x,_tiD.y,_tiD.z,c?14:5,c?0x8a1a12:0x2a2426,c?5:3,3,10,0.4);if(c)tenOye(e,"chispa",0.8);ariEmpuje(e.zm,"cab",c?3:1);return"hit";}
  if(p==="vientre"){ariEmpuje(e.zm,"cue",1);return"hit";} // en la carne va solo la sangre (efectos-sangre.js): la nube salía del centro del cuerpo, no de la herida
  if(p==="fuego"||p==="pata")return"hit";
  puff(x,y,z,3,0x8a8a80,2,1,4,0.3);return"clang";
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
    const L=tenHilo(n,r?0x7f9fc4:0xd4e6f6,true);L.pon(P,r?0.035:0.09);scene.add(L);TENV.fx.push({L,t:0,T:r?0.2+r*0.05:0.3});}
  puff(p.x,p.y+0.4,p.z,22,0xffe0b0,7,4,12,0.3,CHISPA);puff(p.x,p.y+0.2,p.z,10,0x6a6258,5,2,6,1);FXT.relampago(p.x,p.y+0.7,p.z,0xcfe4ff,3.4,0.3);tendidoQuema(p);
  const v=clamp(1.2-Math.hypot(st.x-p.x,st.z-p.z)/70,0,1);if(v>0.03){sfx("chispa",{v:v*2,en:p});sfx("rayo",{v,en:p});}
  const d=Math.hypot(st.x-p.x,st.z-p.z);if(d<14)st.shake=Math.max(st.shake||0,0.35*(1-d/14));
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
  const pared=Math.abs(Math.sin(p)),VO=jefVuelo(e,dt),vi=a.acc==="anda"&&a.sup===3&&!a.tr,u=vi?VO.u:clamp(a.t/(a.T||1),0,1);if(m.volo&&!vi&&a.acc==="anda"){ariEmpuje(m,"peso",2.4);ariEmpuje(m,"cue",-1.5);}m.volo=vi;
  let baja=pared*0.8,cab=0,cue=0,ade=0,pec=0,rol=0,yace=0; // pec, cab, cue: + se echa hacia atrás · yace: 0 a 1, cuánto se le derrumban las extremidades
  const gp=a.t/(TEN.postes.junta+TEN.postes.cae);
  switch(vi?"vuela":a.acc){
    case"agacha":{ // se echa atrás y sienta la cadera: los tendones que van de los codos al lomo se estiran, como una honda
      const k=ariSuave(a.t/TEN.salto.agacha);baja+=0.18*k;ade=0.24*k;cue=0.34*k;pec=0.3*k;break;}
    case"vuela":baja+=-0.1;cue=0.2*Math.sin(Math.PI*u)-0.1;pec=0.3*Math.sin(Math.PI*u);break;
    case"aterriza":{const k=Math.exp(-a.t*6)*Math.cos(a.t*12);baja+=0.6*Math.max(0,k);cue=0.15*k;pec=-0.4*k;break;}
    case"salta":case"rebota":{const k=ariSuave(a.t/(a.acc==="salta"?TEN.desplome:TEN.rebote).aviso);baja+=0.5*k;cue=-0.2*k;pec=0.35*k;cab=-0.5*k;break;}
    case"cae":cue=0.25;pec=0.3;cab=-0.4;baja-=0.2;break;
    case"golpe":{const k=Math.max(0,1-a.t/1.1);baja+=0.68*k;cue=-0.1*k;pec=-0.45*k;break;}
    case"latigo":{const k=a.t/TEN.latigazo.aviso,w=ariSuave(k/0.8),z=clamp((k-0.88)/0.12,0,1);pec=0.55*w-0.9*z;cab=0.6*w-0.9*z;cue=0.1*w;ade=0.12*w-0.25*z;baja+=(pared>0.5?0:1)*(-0.26*w+0.7*z);rol=0.36*w-0.75*z;break;} // se empina y se ladea, y descarga todo el cuerpo con el cable
    case"vivo":{const k=Math.max(0,1-a.t/0.7);pec=-0.4*k;cab=-0.35*k;ade=-0.12*k;break;}
    case"iza":{const k=ariSuave(a.t/0.2),z=Math.sin(a.t*9)*k;pec=0.6*k+0.3*z;cab=0.35*k+0.18*z;ade=0.26*k+0.1*z;rol=-0.2*k+0.12*z;baja+=(pared>0.5?0:0.28)*k;break;} // recoge el cable a tirones
    case"muerde":{const z=Math.sin(a.t*5.5);pec=-0.24+0.16*z;cab=-0.15+Math.sin(t*22)*0.12;rol=0.14*Math.sin(a.t*2.7);baja+=0.16+0.08*z;break;}
    case"carga":case"rueda":{const k=ariSuave(a.t/0.9);baja-=0.3*k;pec=0.4*k;cab=0.35*k;m.trem=0.012;break;}
    case"arco":{const k=Math.max(0,1-a.t/0.6);baja-=0.2*k;pec=0.25*k+Math.sin(a.t*30)*0.03;cab=0.2*k;break;}
    case"postes":{const k=ariSuave(gp/0.6),z=clamp((gp-0.82)/0.18,0,1);baja-=0.35*k*(1-z);baja+=0.35*z*Math.exp(-Math.max(0,gp-1)*3);cue=0.22*k*(1-z);pec=0.45*k*(1-z)-0.35*z;cab=0.3*k*(1-z)-0.2*z;m.trem=0.01;break;}
    case"estaca":pec=-0.25+Math.sin(a.t*10.5)*0.08;cab=0.1;baja+=0.12;break;
    case"pisa":{const k=ariSuave(a.t/TEN.descarga.aviso);cue=0.2*k;pec=0.3*k;baja-=0.2*k;break;}
    case"descarga":{const k=Math.max(0,1-a.t*1.5);baja+=0.3*k;cue=-0.08*k;pec=-0.3*k;break;}
    case"chispazo":if(jefFlaquea(a)){ // lo vencieron a fierrazos: un brazo se le dobla, cae sobre ese lado con la cabeza a la altura de uno y se levanta empujando
        const l=a.n&1?1:-1,k=ariSuave(a.t/0.26),z=ariSuave((a.t-1.05)/0.65),w=k*(1-z);yace=0;baja+=0.85*w;rol=0.2*l*w;cue=-0.16*w;pec=-0.35*w;cab=(-0.35+0.12*Math.sin(a.t*8))*w;m.trem=0.012*w;break;}
      m.trem=0.05;baja+=0.25;pec=Math.sin(t*23)*0.12-0.1;cab=Math.sin(t*31)*0.25;break;
    case"derribado":{const k=ariSuave(a.t/0.25),z=ariSuave((a.t-TEN.derribado+0.9)/0.9);yace=0.6*k*(1-z);baja+=0.98*k*(1-0.6*z);rol=0.16*k*(1-z);cue=-0.12*Math.exp(-a.t*3)-0.1*k*(1-z);}m.trem=a.t<TEN.derribado-1?0.03:0;pec=-0.25;cab=-0.4;break;
    case"muere":{ // cede el brazo izquierdo, el cuerpo se va sobre él, rebota, y al final se le va la cabeza
      const k=ariSuave(a.t/1.05),re=a.t>1?Math.exp(-(a.t-1)*5)*Math.sin((a.t-1)*14)*0.07:0;
      const D=m.de||(m.de={baja:m.baja||0,yace:m.yace||0,rol:m.rol||0,pec:m.pec||0,cab:m.cab||0});
      if(D.yace>0.5){const q=Math.sin(Math.PI*Math.sqrt(clamp(a.t/0.7,0,1)))*1.3*(m.rem||0.7),z=ariSuave((a.t-0.3)/0.9);yace=lerp(D.yace,1,k);baja+=lerp(D.baja,1.13,k)-0.2*q;rol=lerp(D.rol,0.17,k);cue=lerp(-0.14,-0.2,k)+0.1*q;ade=-0.1*k;pec=lerp(D.pec,-0.25,k)+0.4*q;cab=lerp(D.cab,-0.8,z)+0.6*q;break;} // el último golpe lo recibe ya botado (caceria-final.js): lo sacude y ahí se queda. Antes se volvía a parar para caerse
      yace=k;baja+=(1.13*k-re)*(1-pared);rol=0.42*Math.sin(Math.PI*clamp(a.t/1.6,0,1))*k+0.17*k;cue=-0.16*Math.sin(Math.PI*clamp(a.t/1.2,0,1))-0.2*k;ade=-0.1*k;pec=-0.25*ariSuave((a.t-0.5)/0.9);cab=-0.8*ariSuave((a.t-0.9)/1.0);break;}
    case"seva":baja+=0.4*u;break;
    // «La línea» (linea.js): mira el interruptor, quieto; sostiene las dos puntas con el cuerpo colgando; y, relevado, queda tendido
    case"duda":{const k=ariSuave(a.t/0.35);baja+=0.12*k;pec=0.12*k;cab=0.25*k;m.trem=0;break;}
    case"sostiene":{const k=ariSuave(a.t/0.9),ya=(LIN.p.fase===LIN_F.cuelga?LIN.p.av:0)*k;baja+=0.42*k+0.22*ya;pec=0.18*k+0.02*Math.sin(t*1.3);cab=(-0.55+0.05*Math.sin(t*0.8))*k;cue=-0.08*k;m.trem=LIN.luzT>=0?0.03:0.006;break;}
    case"tendido":{const k=ariSuave(a.t/1.3);yace=0.8*k;baja+=1.05*k;rol=0.14*k;cue=-0.14*k;pec=-0.2*k+0.012*Math.sin(t*0.9)*k;cab=-0.6*ariSuave((a.t-0.6)/1);m.trem=0;break;}
  }
  // después de soltar el cable, el cuerpo termina de caer con él y se recoge
  m.laT=a.acc==="latigo"?0:(m.laT??9)+dt;if(a.acc==="recupera"&&m.laT<0.9){const k=1-ariSuave(m.laT/0.9),q=pared>0.5?0:1;pec=-0.42*k;cab=-0.5*k;ade=-0.16*k;baja+=0.55*k*q;rol=-0.42*k;}
  if(!["carga","rueda","postes","chispazo","derribado"].includes(a.acc))m.trem*=Math.exp(-6*dt);
  const sua=(k,x,v)=>m[k]=(m[k]??x)+(x-(m[k]??x))*(1-Math.exp(-v*dt));
  m.baja=m.baja??baja;m.baja+=(baja-m.baja)*(1-Math.exp(-9*dt));
  // el cuerpo carga su peso: baja con cada mano que cae, se va sobre el lado que sostiene y el espinazo culebrea
  const g=TEN_ANDA[a.acc]&&v>0.6?1:0;m.mar=(m.mar||0)+(g-(m.mar||0))*(1-Math.exp(-5*dt));const fa=(m.fase||0)*6.2832,cul=m.mar*lerp(1,1.9,pared);
  const peso=ariResorte(R.peso,0,2.2,0.4,dt),cueR=ariResorte(R.cue,0,2.6,0.3,dt),cabR=ariResorte(R.cab,0,3,0.25,dt);
  let car=0,ele=0;if(m.ap)for(let k=1;k<4;k+=2)if(m.ap[k].alza){car-=k<2?1:-1;ele++;}m.car=(m.car||0)+(car-(m.car||0))*(1-Math.exp(-7*dt));
  const ve=pared>0.3?0:GOLPE.vence(e,dt),VE=CONFIG.golpes.jefeCede.vence.tendido,vl=ve&&m.venL; // el tiro fuerte le vence un brazo
  const C=h.cuerpo,c0=TEN_ORI.cuerpo,trx=m.trem?(Math.random()-0.5)*m.trem:0;
  C.position.set(c0[0]+Math.sin(fa+0.6)*0.06*m.mar+m.car*0.07+trx+vl*VE.corre,c0[1]-m.baja-ve*VE.baja-Math.max(0,Math.cos(fa*2-0.9))*0.045*m.mar-peso*0.09+Math.sin(t*1.3)*0.015*vivo,c0[2]+ade);const ro=sua("rol",rol,8);sua("yace",yace,9);
  m.venA=vl;C.rotation.set(cue-ve*VE.clava+cueR*0.2+Math.sin(fa*2)*0.03*m.mar+trx,Math.sin(fa)*0.05*cul,Math.sin(fa+0.6)*0.05*m.mar-m.car*0.08+trx*0.5+ro-vl*VE.ladea);
  const enc=sua("enc",a.acc==="agacha"?ariSuave(a.t/TEN.salto.agacha):a.acc==="vuela"?-Math.sin(Math.PI*Math.min(1,u*1.6))*0.8:0,14); // el lomo se encoge antes del salto y se estira en el aire
  const pe=sua("pec",pec,a.acc==="latigo"?22:9);h.de.rotation.set(pe*0.55-0.16*enc-0.04*Math.sin(fa*2+1)*m.mar+cueR*0.1,-Math.sin(fa+0.5)*0.11*cul+(m.mY||0)*0.14-vl*VE.gira,Math.sin(fa)*0.05*cul-vl*VE.hombro);h.tra.rotation.set(0.24*enc+0.05*Math.sin(fa*2)*m.mar,Math.sin(fa-0.5)*0.13*cul,-Math.sin(fa)*0.05*cul);
  tenPies(e,dt,v,K);
  tenMiembros(e,dt,K,pared);
  // torso y cabeza: se echan con el ataque y miran al jugador de este PC
  let mY=0,mX=0;if(vivo&&a.acc!=="derribado"&&a.acc!=="tendido"&&a.acc!=="sostiene"){h.cuerpo.updateMatrixWorld(true);if(a.acc==="duda")_tR.set(LIN_.interruptor.x,1.2,LIN_.interruptor.z);else _tR.set(st.x,st.y+1.2,st.z);h.cuerpo.worldToLocal(_tR);_tR.x-=TEN_ORI.cuello[0];_tR.y-=TEN_ORI.cuello[1]-TEN_ORI.cuerpo[1];_tR.z-=TEN_ORI.cuello[2]-TEN_ORI.cuerpo[2];
    const yaw=Math.atan2(-_tR.x,-_tR.z);if(Math.abs(yaw)<2){mY=clamp(yaw,-1.1,1.1);mX=clamp(Math.atan2(_tR.y,Math.hypot(_tR.x,_tR.z)),-0.8,0.5);}}
  sua("mY",mY,4);sua("mX",mX,4);
  const ca2=sua("cab",cab,a.acc==="latigo"?22:10),cg=sua("cg",vivo?tenCarga(a):0,7);
  h.cuello.rotation.set(m.mX*0.35+ca2*0.4+0.12,m.mY*0.35,Math.sin(t*0.7)*0.06*vivo);h.cabeza.rotation.set(m.mX*0.4+ca2*0.6-cabR*0.3-ve*VE.cabeza*0.5,m.mY*0.35-vl*VE.cabeza*0.5,Math.sin(t*0.45)*0.12*vivo+cabR*0.1-vl*VE.cabeza);
  // lo que cuelga: el aire lo lleva hacia atrás y la caída lo levanta
  _tL.copy(m.vel).applyQuaternion(_tQ.copy(e.g.quaternion).invert());
  const atras=sua("atras",clamp(-_tL.z*0.05,-0.5,0.9),4),lad=sua("lad",clamp(_tL.x*0.05,-0.6,0.6),4),sue=sua("sue",clamp(-m.vel.y*0.07,-0.3,1.7),6);
  raiz.updateMatrixWorld(true);
  for(const [l,i] of [["R",1],["L",-1]]){
    const on=Math.sin(t*1.7+i)*0.04,pp=cg*(1+0.1*Math.sin(t*9+i)),su=Math.max(0,sue),H=h["mel"+l+0];
    tenCuelga(e,H,0.25*pp-atras*0.4-su*0.3+on*0.5,i*(0.03+0.5*pp+su*0.4)-lad*0.5);
    for(let j=1;j<4;j++)h["mel"+l+j].rotation.set(0.1*pp-atras*0.22+on*(0.8+j*0.4),0,i*(0.2*pp+su*0.25)-lad*0.2+Math.sin(t*(2.1+5*cg)+i-j*0.7)*(0.03+0.08*cg));
  }
  tenCuelga(e,h.pel0,-atras*0.5-Math.max(0,sue)*0.5-0.9*cg,-lad*0.5);h.pel1.rotation.set(-atras*0.3-0.3*cg+Math.sin(t*1.5)*0.03,0,Math.sin(t*1.2)*0.04);h.pel2.rotation.set(-atras*0.3-0.3*cg+Math.sin(t*1.5-0.7)*0.05,0,Math.sin(t*1.2-0.7)*0.06);
  // los envueltos se mecen; si se derrumba, quedan tendidos
  const echa=clamp(((m.yace||0)-0.35)/0.45,0,1)*(1-pared);
  for(let i=0;i<2;i++)tenCuelga(e,h["cap"+i],(i?1.35:1.2)*echa-atras*0.7+Math.sin(t*(1.1+i*0.17)+i*2)*0.08*vivo+(a.acc==="chispazo"?Math.sin(t*30+i)*0.2:0),-lad*0.7+Math.sin(t*(0.9+i*0.2)+i)*0.07*vivo);
  // luces: helechos de la piel, bornes, descarga y corriente
  const apag=a.acc==="derribado"||a.acc==="chispazo"||!vivo,li=typeof linTenLuz==="function"?linTenLuz(a):null,luz=!vivo?0:li!==null?li*(0.85+0.15*Math.random()):apag?(Math.random()<0.15?1.5:0.1):0.45+0.15*Math.sin(t*1.6)+cg*(2.4+Math.random()*0.8);
  for(const g of TENV.geo||[]){const b=g.userData.mat&&g.userData.mat.userData.br;if(b)b.value=luz;}
  K.pan.material.opacity=clamp(0.22+luz*0.34,0,0.95)*vivo;K.pan.scale.setScalar(1.15+0.3*Math.min(luz,2.5)+0.05*Math.sin(t*23));
  tenChispas(K,luz,dt);
  K.bor.forEach((b,i)=>{b.material.opacity=(a.bornes&1<<i)&&vivo?0.12+cg*(0.6+0.3*Math.random()):0;b.scale.setScalar(0.28+cg*0.25);});
  // los cables y la corriente que les corre; de vez en cuando, y siempre que se carga, el arco sube entre las dos crucetas
  tenCables(K,dt,apag&&vivo?1:cg*0.7);tenCorriente(K,apag&&vivo?0.6:vivo?cg:0,dt);
  const sal=vivo&&!apag&&(li===null||li>1)&&(a.acc==="sostiene"&&LIN.luzT>=0||cg>0.5||Math.random()<0.006||m.sal>0);K.arco.visible=false;K.halo.material.opacity=0;
  if(sal){if(!(m.sal>0))m.sal=1;m.sal-=dt*(cg>0.5?1.6:2.2);tenArco(K,clamp(1-m.sal,0,1),cg);}
  if(cg>0.5&&Math.random()<0.2*cg){K.bor[(Math.random()*3)|0].getWorldPosition(_tW);puff(_tW.x,_tW.y,_tW.z,2,0xcfeaff,3,2,12,0.15);}
  if((a.acc==="chispazo"||a.acc==="derribado"&&Math.random()<0.3)&&Math.random()<0.4){h.cuerpo.getWorldPosition(_tW);puff(_tW.x+simRR(-2,2),_tW.y+simRR(0,3),_tW.z+simRR(-2,2),3,0xcfeaff,4,3,12,0.15);}
  tenLatigo(e,K,t);
  // zumbido de fondo: más fuerte cerca
  if((m.hum=(m.hum??0)-dt)<0&&vivo){m.hum=1.1;const d=Math.hypot(st.x-B.x,st.z-B.z,st.y-B.y);if(d<55){const v=clamp(1-d/55,0,1);sfx("zumbido",{v:v*0.8,d:1.2,en:e});if((m.arr=(m.arr||0)+1)%7===3&&a.acc==="anda")sfx("arrullo",{v,en:e});}}
}
// los hilos de corriente que saltan de la descarga a las costillas; más seguido mientras más cargado
const _chP=Array.from({length:8},()=>new THREE.Vector3());
function tenChispas(K,luz,dt){
  for(const c of K.chi){
    if((c.t=(c.t||0)-dt)>0)continue;
    if(luz<0.2||Math.random()>0.25+0.3*luz){c.visible=false;c.t=0.04+Math.random()*0.12;continue;}
    const s=Math.random()<0.5?-1:1,o=TEN_ORI.cuerpo,x=s*(0.16+Math.random()*0.2),y=TEN_LUZ[1]-0.16+Math.random()*0.36-o[1],z=TEN_LUZ[2]-0.34+Math.random()*0.4-o[2],y0=TEN_LUZ[1]-o[1],z0=TEN_LUZ[2]-o[2];c.t=0.035+Math.random()*0.05;
    for(let i=0;i<8;i++){const u=i/7,j=i&&i<7?0.055:0;_chP[i].set(x*u+(Math.random()-0.5)*j,lerp(y0,y,u)+(Math.random()-0.5)*j,lerp(z0,z,u)+(Math.random()-0.5)*j);}
    c.pon(_chP,0.0035+0.004*Math.random());
  }
}
// cuelga derecho hacia el suelo, mire donde mire el cuerpo, con un vaivén (x, z) de más
const _tcQ=new THREE.Quaternion(),_tcE=new THREE.Euler(),_tcG=new THREE.Quaternion(),_tcY=new THREE.Vector3(0,1,0);
function tenCuelga(e,h,x,z){h.parent.getWorldQuaternion(_tcQ).invert();h.quaternion.copy(_tcQ).multiply(_tcG.setFromAxisAngle(_tcY,e.g.rotation.y)).multiply(_tcG.setFromEuler(_tcE.set(x,0,z)));h.updateMatrixWorld(true);}
// el cable: lo levanta detrás de la cabeza, lo lanza por arriba con la punta atrasada y cae estirado sobre el aviso; después, tirante hasta la presa, o en el suelo mientras lo recoge
const _tlP=Array.from({length:36},()=>new THREE.Vector3()),_tlA=new THREE.Vector3(),_tlB=new THREE.Vector3();
function tenLatigo(e,K,t){
  const a=e.ten,m0=e.zm,L=K.lat,n=36,C=TEN.latigazo,cae=a.acc==="recupera"&&m0.laz&&m0.laT<0.75;L.visible=false;if(!cae&&!["latigo","iza","muerde","vivo"].includes(a.acc))return;
  K.h.cabeza.localToWorld(_tlA.set(0,0.2,-0.02));
  if(a.acc==="latigo"){
    const q=ZA.lista.find(q=>q.cable===e)?.o;if(q)m0.laz=q;const o=m0.laz||{a:Math.PI/2-e.g.rotation.y,len:14,y:0},k=clamp(a.t/C.aviso,0,1);
    // cada tramo gira con atraso respecto del anterior: la raíz ya va para adelante y la punta todavía sube por atrás
    const D=lerp(3.5,Math.hypot(o.len,_tlA.y-(o.y||0)),ariSuave((k-0.1)/0.75)),h=D/(n-1),c=Math.cos(o.a),d=Math.sin(o.a),fin=-Math.asin(clamp((_tlA.y-(o.y||0)-0.1)/D,0,0.98)),w=clamp((k-0.6)/0.4,0,1);_tlP[0].copy(_tlA);
    for(let i=1;i<n;i++){const u=i/(n-1),g=ariSuave(w*(1+0.9*(1-w))*1.9-0.9*u*(2-w)*(1-w*w)),at=2.3+0.9*u+0.35*Math.sin(u*7-a.t*9)*(1-w),an=lerp(at,fin,g),r=Math.cos(an)*h,P=_tlP[i-1];
      _tlP[i].set(P.x+c*r-d*Math.sin(u*6-a.t*7)*0.1*h*(1-g),Math.max((o.y||0)+0.06,P.y+Math.sin(an)*h),P.z+d*r+c*Math.sin(u*6-a.t*7)*0.1*h*(1-g));}
  }else if(cae){ // falló: el cable queda en el suelo, culebrea y se lo va tragando
    const o=m0.laz,k=m0.laT/0.75,D=o.len*(1-k*k*0.92),c=Math.cos(o.a),d=Math.sin(o.a),y=(o.y||0)+0.07,h=_tlA.y-y;
    for(let i=0;i<n;i++){const u=i/(n-1),b=Math.max(0,1-u*D/Math.max(1.5,o.len*lerp(0.9,0.3,Math.min(1,k*3)))),z=Math.sin(u*13+k*10)*0.55*u*Math.min(1,k*4)*(1-k*0.5);_tlP[i].set(_tlA.x+c*u*D-d*z,y+h*b*b,_tlA.z+d*u*D+c*z);}
  }else{
    let f=1;if(a.acc==="vivo"){const q=ZA.lista.filter(q=>q.vivo===e).pop();if(!q||a.t>0.45)return;f=clamp(a.t/0.08,0,1)*(1-clamp((a.t-0.2)/0.25,0,1));_tlB.copy(q.fin);}
    else{if(!a.preso)return;const p=sudPresoEn(a.preso);_tlB.set(p.x,p.y+1.1,p.z);}
    const da=a.acc==="vivo"?0:19,m=n-da; // da: los últimos puntos le dan la vuelta al cuerpo
    for(let i=0;i<m;i++){const q=i/(m-1)*f;_tlP[i].lerpVectors(_tlA,_tlB,q);_tlP[i].y+=Math.sin(q*Math.PI)*(a.acc==="vivo"?2:-0.4);_tlP[i].x+=Math.sin(t*40+i)*0.04*Math.sin(q*Math.PI);}
    if(da){const b=Math.atan2(_tlA.z-_tlB.z,_tlA.x-_tlB.x);for(let i=0;i<=da;i++){const q=i/da,g=b+q*8.8;_tlP[m-1+i].set(_tlB.x+Math.cos(g)*0.23,_tlB.y+0.12-0.3*q,_tlB.z+Math.sin(g)*0.23);}}
  }
  L.pon(_tlP,a.acc==="latigo"||cae?0.075:0.04);
}
function tendidoBorra(e){scene.remove(e.g);const K=e.zm.K;if(K){scene.remove(K.lat);K.lat.geometry.dispose();K.lat.material.dispose();}}

/* ---- caer ---- las patas se pliegan, se apaga y al rato se hunde ---- */
function tendidoCae(e){
  const a=e.ten,m=e.zm;if(m.cae)return;m.cae=true;e.g.visible=true;scene.add(e.g);
  a.antes=a.acc;a.acc="muere";a.t=0;a.n=-9;a.preso=null;a.presoId=0;e.hp=0;a.tr=null;const alto=a.sup>1&&tenDespena(e);
  for(const [k,v] of [["muereGigante",1.3],["chispa",2.4],["martillazo",1.6],["escombro",1.6]])arieteOye(k,e.x,e.z,v);TENV.caidos.push({e,t:0,alto});
}
// muerto en la fachada o en el aire: se suelta y cae hasta el techo o la calle que tiene debajo
function tenDespena(e){
  const a=e.ten,B=a.B={...tenBase(e)},T=tenTechos(),muro=a.sup===2,n=muro?TEN_N[a.lado]:[0,0],x=B.x+n[0]*(TEN.radio+1),z=B.z+n[1]*(TEN.radio+1),t=T.find(t=>x>t.x0&&x<t.x1&&z>t.z0&&z<t.z1&&t.y<B.y+1),y=t?t.y:0;
  tenTramo(e,"derriba",{a:{x,y,z},T:0.35+Math.sqrt(Math.max(0,B.y-y)/9.8),sup:t?1:0,alto:0.6,k:t?t.i:a.k});a.acc="derriba";a.antes=muro?"sube":"vuela";return true;
}
// lo que deja el rayo (sin luz propia ni del cielo: mirado a ras, el reflejo lo aclaraba): el suelo negro con las ramas de la corriente, que humea un rato y se borra solo
const tenChamusca=()=>cjCalco("chamusca",(k,R)=>{ // borde roto, ceniza clara al centro y las ramas de la corriente
  const bl=(n,r0,r1,c,t0,t1)=>{for(let i=0;i<n;i++){const a=R()*6.283,d=r0+(r1-r0)*R(),s=t0+(t1-t0)*R(),x=256+Math.cos(a)*d,y=256+Math.sin(a)*d;k.fillStyle=c;k.beginPath();for(let q=0;q<7;q++){const g=q/7*6.283,l=s*(0.55+0.7*R());k.lineTo(x+Math.cos(g)*l,y+Math.sin(g)*l);}k.fill();}};
  bl(90,60,165,"rgba(44,34,27,.34)",14,44);bl(48,10,115,"rgba(15,12,11,.42)",12,34);bl(170,110,215,"rgba(20,16,14,.6)",2,9);
  k.strokeStyle="rgba(9,7,7,.9)";k.lineCap="round";const rama=(x,y,a,l,w)=>{for(let q=0;q<l;q++){a+=(R()-0.5)*0.9;k.lineWidth=w*=0.88;k.beginPath();k.moveTo(x,y);x+=Math.cos(a)*18;y+=Math.sin(a)*18;k.lineTo(x,y);k.stroke();if(R()<0.38&&l>3)rama(x,y,a+(R()<0.5?-0.8:0.8),l-q-2,w*0.75);}};
  for(let i=0;i<10;i++){const a=i/10*6.283+R()*0.5;rama(256+Math.cos(a)*50,256+Math.sin(a)*50,a,9,13);}
  bl(60,0,70,"rgba(150,140,128,.3)",3,13);bl(40,0,55,"rgba(6,5,5,.75)",4,15);
});
function tendidoQuema(p){
  if(TENV.quema.length>=12)tendidoQuemaFuera(TENV.quema[0]);
  const m=new THREE.MeshBasicMaterial({map:tenChamusca().map,color:0x8a8178,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),r=clamp((p.r||2.4)*0.85,1.2,2.8),o=cjPiso(m,p.x,p.z,r,Math.random()*6.283);o.position.y=p.y+0.03;o.renderOrder=1;o.name="quema";scene.add(o);TENV.quema.push({o,m,r,t:0,h:0});
}
function tendidoQuemaFuera(q){scene.remove(q.o);q.m.dispose();TENV.quema.splice(TENV.quema.indexOf(q),1);}
function tendidoCaidos(dt){
  for(const q of TENV.quema.slice()){q.t+=dt;if(q.t>28){tendidoQuemaFuera(q);continue;}q.m.opacity=0.9*clamp((28-q.t)/6,0,1);
    if(q.t<3.5&&(q.h-=dt)<=0){q.h=0.14+q.t*0.08;const a=Math.random()*6.283,d=q.r*0.45*Math.random(),P=q.o.position;puff(P.x+Math.cos(a)*d,P.y+0.05,P.z+Math.sin(a)*d,1,0x55504a,0.5,0.9,-1.1,0.7,POLVO);}}
  for(const q of TENV.fx.slice()){q.t+=dt;q.L.material.opacity=Math.max(0,1-q.t/q.T)*(Math.random()<0.3?0.4:1);if(q.t>q.T){scene.remove(q.L);q.L.geometry.dispose();q.L.material.dispose();TENV.fx.splice(TENV.fx.indexOf(q),1);}}
  for(const c of TENV.caidos.slice()){
    const e=c.e,ta=c.t;c.t+=dt;
    if(c.alto){e.ten.t=c.t;const ya=tenAvanzaTramo(e);tenCuerpo(e);e.ten.t=c.t-(enRed?dt:0);GOLPE.repone(e);tendidoAnima(e,dt);GOLPE.empuja(e,dt);if(ya){c.alto=false;c.t=0;e.ten.acc="muere";e.ten.t=0;arieteOye("escombro",e.x,e.z,1.6);ariRetumba(e,0.6,45);}continue;}
    if(c.t>16){TENV.caidos.splice(TENV.caidos.indexOf(c),1);tendidoBorra(e);continue;}
    const G=e.zm.de&&e.zm.de.yace>0.5?0.75:1;if(ta<G&&c.t>=G){arieteOye("pisada",e.x,e.z,2);ariRetumba(e,0.5,45);puff(e.x,(e.air||0)+0.4,e.z,40,0x6a6a62,8,2);}
    if(c.t>11)e.air=(e.air||0)-dt*0.25,e.g.position.y=e.air;
    e.ten.t=c.t-(enRed?dt:0);GOLPE.repone(e);tendidoAnima(e,dt);GOLPE.empuja(e,dt);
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
