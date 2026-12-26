/* Metrorunners · js/juego/ruben-vista.js — Rubén Balacera, el guía por radio: de pie junto a la estación de radio de PM-01, siempre en movimiento.
   Repite un ciclo de fumar: caladas por la válvula de la máscara (la brasa se aviva), bota el humo por los filtros, golpea la ceniza y mira alrededor;
   al terminarse el caño tira la colilla, saca otro del banano y lo prende, y vuelve a empezar.
   El modelo (modelos/trajes/npc_ruben.js, tools/blender/npc/ruben_detalle.py con CV_ANIMADO=1) es una malla con pesos para los huesos del juego en reposo:
   aquí se arman esos huesos, se ponen las posturas del ciclo (brazos por IK de dos huesos: la mano va a un punto y con un giro exacto) y se mezclan suave.
   El caño y el encendedor se hacen aquí (van en la mano, no en la malla). El humo sale de la punta del caño y, al botar la calada, de la máscara.
   El archivo se pide la primera vez que alguien está en la base. Lo ubica metro-estaciones.js / metro-real.js (pone) y lo mueve metro-base.js (mueve).
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const RUBEN={raiz:null,pide:null,t:0,h:null,listo:false,
  HUMO:{n:26,vida:3.8,sube:0.15,ancho:[0.008,0.17],op:0.16}, // hilo de humo de la punta: bocanadas a la vez, segundos, m/s, tamaño al nacer y al deshacerse
  BOTA:{n:24,vida:2.8,ancho:[0.035,0.5],op:0.26},           // humo que bota por la máscara después de cada calada
  PADRE:{spine:"hips",chest:"spine",neck:"chest",head:"neck",hair:"head",pack:"chest",ant:"pack",arcoE:"pack",coat:"hips",kit:"hips",
    shL:"chest",elL:"shL",wrL:"elL",shR:"chest",elR:"shR",wrR:"elR",thL:"hips",knL:"thL",anL:"knL",toL:"anL",thR:"hips",knR:"thR",anR:"knR",toR:"anR"},
  pone(grupo,x,y,z,giro){const r=this.raiz=new THREE.Group();r.position.set(x,y,z);r.rotation.y=giro;r.name="ruben";grupo.add(r);},
  trae(){
    return this.pide||(this.pide=_trajeArchivo("npc_ruben").then(()=>{
      const g=glbGeometry("npc_ruben"),e=g.userData.extras||{},iv=e.cristal,H=g.userData.huesos,ori=this.ori=typeof trajeOri==="function"?trajeOri(e.cuerpo||null):h=>PR.ORI[h];
      // esqueleto: un grupo por hueso, en su origen de reposo y colgando de su padre
      const B=this.h={};
      for(const n of H){const q=new THREE.Group();q.name=n;B[n]=q;}
      for(const n of H){const p=this.PADRE[n],o=ori(n);if(p&&B[p]){const po=ori(p);B[n].position.set(o[0]-po[0],o[1]-po[1],o[2]-po[2]);B[p].add(B[n]);}else{B[n].position.set(...o);this.raiz.add(B[n]);}}
      let mt=matPiel(g);
      if(iv!=null&&iv<g.index.count){g.addGroup(0,iv,0);g.addGroup(iv,g.index.count-iv,1);mt=[mt,matCristal(g)];} // lentes de vidrio, como los jugadores
      const m=new THREE.SkinnedMesh(g,mt);
      m.bind(new THREE.Skeleton(H.map(h=>B[h]),H.map(h=>new THREE.Matrix4().makeTranslation(-ori(h)[0],-ori(h)[1],-ori(h)[2]))),new THREE.Matrix4());
      m.frustumCulled=false;m.castShadow=m.receiveShadow=true;this.malla=m;
      this.largo={a:B.elR.position.length(),b:B.wrR.position.length()};
      this.cosas();this.ajusta();
      return Promise.all([g.userData.lista,tramaPone(g,undefined,true)]).then(()=>{this.raiz.add(typeof conLOD==="function"?conLOD(m):m);rubenBoca(m);this.listo=true;this.pose(0);});
    }).catch(e=>console.warn("rubén: "+e.message)));
  },

  /* ---------- el caño, el papel y el encendedor ---------- */
  cosas(){
    const B=this.h,C=this.C={};
    // papel de arroz: casi blanco, con fibras, la costura engomada a lo largo y algo arrugado; boquilla de cartón enrollado
    const cv=document.createElement("canvas");cv.width=256;cv.height=64;const x=cv.getContext("2d");
    x.fillStyle="#efebe0";x.fillRect(0,0,256,64);
    for(let i=0;i<900;i++){x.fillStyle=`rgba(${150+Math.random()*60|0},${140+Math.random()*50|0},${120+Math.random()*40|0},${0.06+Math.random()*0.08})`;x.fillRect(Math.random()*256,Math.random()*64,1+Math.random()*7,1);}
    x.fillStyle="rgba(120,104,80,0.32)";x.fillRect(0,40,256,3);x.fillStyle="rgba(255,255,250,0.55)";x.fillRect(0,43,256,2); // costura engomada
    for(let i=0;i<7;i++){x.strokeStyle="rgba(110,95,70,0.12)";x.beginPath();const a=Math.random()*256;x.moveTo(a,0);x.lineTo(a+(Math.random()-0.5)*40,64);x.stroke();} // arrugas
    const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
    const papel=new THREE.MeshStandardMaterial({map:tx,roughness:0.85,metalness:0,side:THREE.DoubleSide});
    const carton=new THREE.MeshStandardMaterial({color:0xc9b48e,roughness:0.95});
    // perfil del caño: cono de punta de cartón a punta encendida (eje +y local), 7,5 cm
    const L=0.075,perfil=[];for(let i=0;i<=14;i++){const t=i/14;perfil.push(new THREE.Vector2(0.0034+0.0024*Math.pow(t,0.8)+0.0003*Math.sin(t*19),t*L));}
    const cuerpo=new THREE.Mesh(new THREE.LatheGeometry(perfil,14),papel);
    const boq=new THREE.Mesh(new THREE.CylinderGeometry(0.0036,0.0035,0.016,12,1,true),carton);boq.position.y=0.008;
    const boqF=new THREE.Mesh(new THREE.CircleGeometry(0.0035,12),new THREE.MeshStandardMaterial({color:0x8a7650,roughness:1}));boqF.rotation.x=Math.PI/2;boqF.position.y=0.0002;
    const cola=new THREE.Mesh(new THREE.ConeGeometry(0.0055,0.008,10,1,true),papel);cola.position.y=L+0.004;cola.rotation.x=Math.PI; // punta torcida (sin prender)
    const ceniza=new THREE.Mesh(new THREE.CylinderGeometry(0.0052,0.0058,0.007,12),new THREE.MeshStandardMaterial({color:0x8d8a84,roughness:1}));ceniza.position.y=L+0.0035;
    const brasa=new THREE.Mesh(new THREE.CylinderGeometry(0.0059,0.0059,0.002,12),new THREE.MeshBasicMaterial({color:0xff5a1a}));brasa.position.y=L+0.0005;
    const quema=new THREE.Group();quema.add(cuerpo,cola,ceniza,brasa); // lo que se va consumiendo (se acorta desde la punta)
    const cano=C.cano=new THREE.Group();cano.add(boq,boqF,quema);C.quema=quema;C.cola=cola;C.ceniza=ceniza;C.brasa=brasa;C.L=L;
    C.punta=new THREE.Object3D();C.punta.position.y=L+0.008;quema.add(C.punta);
    // va en la mano derecha, entre el índice y el medio (lugar ajustado con tools/visor-ruben.html)
    cano.position.set(...this.MANO.pos);cano.rotation.set(...this.MANO.rot);B.wrR.add(cano);
    // la colilla que tira: cae al piso con la brasa apagándose
    const col=C.colilla=new THREE.Group();col.add(new THREE.Mesh(new THREE.CylinderGeometry(0.0042,0.0036,0.032,8),papel));
    const cb=new THREE.Mesh(new THREE.SphereGeometry(0.0045,8,6),new THREE.MeshBasicMaterial({color:0xff5a1a,transparent:true}));cb.position.y=0.016;col.add(cb);C.colB=cb;
    col.visible=false;col.userData={v:new THREE.Vector3(),w:0,t:0};this.raiz.add(col);
    // encendedor en la mano izquierda, con su llama
    const enc=C.enc=new THREE.Group();
    const cu=new THREE.Mesh(new THREE.BoxGeometry(0.013,0.05,0.022),new THREE.MeshStandardMaterial({color:0xb3261e,roughness:0.35}));
    const tapa=new THREE.Mesh(new THREE.BoxGeometry(0.0135,0.01,0.0225),new THREE.MeshStandardMaterial({color:0x9aa0a6,metalness:0.9,roughness:0.3}));tapa.position.y=0.03;
    enc.add(cu,tapa);enc.position.set(...this.MANOI.pos);enc.rotation.set(...this.MANOI.rot);B.wrL.add(enc);
    const tex=typeof glowTex!=="undefined"?glowTex:null;
    const llama=C.llama=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:0xffa040,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
    llama.scale.set(0.025,0.045,1);llama.position.set(0,0.052,0);enc.add(llama);
    C.brillo=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:0xff6a24,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));C.brillo.scale.setScalar(0.04);C.punta.add(C.brillo);
    // humo: hilo de la punta (en el mundo, para que no siga a la mano) y bocanadas por la máscara
    const humo=(n,col)=>{const a=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:typeof smokeTex!=="undefined"?smokeTex:null,color:col,transparent:true,opacity:0,depthWrite:false}));
      s.userData={vivo:0,v:new THREE.Vector3(),p:new THREE.Vector3(),g:Math.random()*6};this.raiz.add(s);a.push(s);}return a;};
    C.hilo=humo(this.HUMO.n,0xa9adab);C.bota=humo(this.BOTA.n,0xb4b8b6);C.ih=0;C.ib=0;C.tHilo=0;
  },
  MANO:{pos:[-0.006,-0.108,-0.035],rot:[0,0,-1.72]},  // caño entre el índice y el medio, a la altura de la segunda falange: la boquilla del lado de la palma, la punta sale por el dorso (coordenadas de la muñeca; la mano de fumador está en ruben_detalle.py)
  MANOI:{pos:[0.006,-0.078,-0.022],rot:[-Math.PI/2,0,0]}, // encendedor en el puño izquierdo, la tapa hacia el lado del pulgar
  BOCA:[0.03,1.398,-0.165],                            // válvula de la máscara, en reposo: ahí llega la boquilla (fuma por la máscara)

  // las posturas que tocan la boca se calculan desde dónde tiene que quedar el caño, no a ojo
  ajusta(){
    const C=this.C,P=this.P,V=THREE.Vector3,eu=(r)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0],r[1],r[2],"YXZ"));
    const base=(a,b,A,Bv)=>{ // giro que lleva el par local (a,b) al par (A,B)
      const f=(x,y)=>{x=x.clone().normalize();y=y.clone().addScaledVector(x,-y.dot(x)).normalize();return new THREE.Matrix4().makeBasis(x,y,new V().crossVectors(x,y));};
      const e=new THREE.Euler().setFromRotationMatrix(f(A,Bv).multiply(f(a,b).transpose()),"YXZ");return [e.x,e.y,e.z];};
    const en=(q,y)=>new V(0,y,0).applyQuaternion(C.cano.quaternion).add(C.cano.position).applyQuaternion(q);
    const espejo=v=>new V(-v.x,v.y,v.z),eEsp=r=>[r[0],-r[1],-r[2]],boca=new V(...this.BOCA);
    // calada: palma hacia la cara, dedos arriba y adentro, la boquilla en la válvula; el caño apunta afuera
    const rB=base(new V(1,0,0),new V(0,-1,0),new V(0.6,0,-0.8),new V(-0.35,0.93,0));const qB=eu(rB);
    P.boca.R=[boca.clone().sub(en(qB,0)).toArray(),rB];
    // prende: la misma mano, y el encendedor bajo la punta con los dedos hacia arriba
    const punta=boca.clone().add(en(qB,C.L+0.008).sub(en(qB,0)));
    const rL=base(new V(0,-1,0),new V(0,0,-1),new V(0.55,0.05,-0.83),new V(0,1,0)),qL=eu(rL), // puño con el pulgar arriba, los dedos hacia el caño
      llama=new V(0,0.052,0).applyEuler(C.enc.rotation).add(C.enc.position).applyQuaternion(qL);
    P.prende.R=[P.boca.R[0].map((x,i)=>x+[0.005,-0.02,-0.03][i]),rB];P.prende.L=[punta.clone().add(new V(0.004,-0.03,-0.035)).sub(llama).toArray(),rL];
  },

  /* ---------- el ciclo ---------- */
  // fases: [nombre, segundos]. Cada postura: R/L = muñeca [x,y,z] y giro de la mano [rx,ry,rz] (en coordenadas de Rubén: y arriba, frente -z, +x su derecha),
  // cab/pecho/cad = giros [rx,ry,rz] (cad además corrimiento de cadera [dx,dy,dz])
  P:{
    base:  {R:[[0.15,1.08,-0.27],[1.25,0.35,0.5]],L:[[-0.22,0.93,-0.12],[0.2,0.2,-1.3]],cab:[0.12,0.25,0],pecho:[0.03,0.05,0],cad:[0,0.03,0,0,0,0]},
    mira:  {R:[[0.18,1.02,-0.24],[1.3,0.45,0.6]],L:[[-0.22,0.93,-0.12],[0.2,0.2,-1.3]],cab:[0.02,-0.4,0],pecho:[0,-0.12,0],cad:[0,-0.06,0,0.01,0,0]},
    bolsa: {R:[[-0.04,0.97,-0.3],[1.35,-0.5,0.25]],L:[[-0.22,0.93,-0.12],[0.2,0.2,-1.3]],cab:[0.35,-0.15,0],pecho:[0.1,-0.15,0],cad:[0,-0.05,0,0,0,0]},
    prende:{poloL:[-0.3,0.25,-0.4],R:[[0.06,1.3,-0.24],[0.55,-0.25,0.35]],L:[[0.0,1.29,-0.27],[0.3,0.4,-0.9]],cab:[0.12,-0.05,0],pecho:[0.03,-0.05,0],cad:[0,0,0,0,0,0]},
    boca:  {R:[[0.07,1.3,-0.2],[0.55,-0.3,0.35]],L:[[-0.22,0.93,-0.12],[0.2,0.2,-1.3]],cab:[-0.06,0.05,0],pecho:[-0.03,0.04,0],cad:[0,0.02,0,0,0,0]},
    abajo: {R:[[0.17,1.04,-0.25],[1.3,0.4,0.55]],L:[[-0.22,0.93,-0.12],[0.2,0.2,-1.3]],cab:[-0.12,0.4,0],pecho:[-0.05,0.08,0],cad:[0,0.05,0,0,0,0]},
    tira:  {R:[[0.32,1.05,-0.2],[1.3,0.9,0.4]],L:[[-0.22,0.93,-0.12],[0.2,0.2,-1.3]],cab:[0.15,0.55,0],pecho:[0,0.2,0],cad:[0,0.1,0,0,0,0]},
  },
  // secuencia: [postura, segundos de viaje hasta ella, segundos que se queda, qué pasa]. El caño se prende al final (11) y se consume de 0 a 8.
  CICLO:[["base",1.0,1.4,"fuma"],["boca",0.9,1.4,"calada"],["abajo",1.0,2.6,"bota"],["base",0.9,1.6,"ceniza"],["boca",0.9,1.3,"calada"],["abajo",1.0,2.6,"bota"],
    ["mira",1.2,2.2,"fuma"],["boca",1.0,1.5,"calada"],["abajo",1.0,2.6,"bota"],["tira",0.6,0.5,"tira"],["bolsa",1.0,0.7,"saca"],["prende",0.9,1.9,"prende"]],
  ENCIENDE:11,TIRA:9,
  POLO_L:[-0.6,0.7,0.35], // hacia dónde apunta el codo izquierdo (se mezcla entre posturas para que el codo no salte)

  estado(t){ // postura mezclada y lo que pasa en el instante t del ciclo
    const C=this.CICLO,tot=C.reduce((a,c)=>a+c[1]+c[2],0);t%=tot;let prev=C[C.length-1][0];
    for(let i=0;i<C.length;i++){const [p,v,q,ev]=C[i];
      if(t<v){const k=t/v;return {a:prev,b:p,k:k*k*k*(k*(k*6-15)+10),ev:ev,llega:true,u:k,i};} // entrada y salida suaves
      t-=v;if(t<q)return {a:p,b:p,k:1,ev:ev,llega:false,u:t/q,dur:q,i};t-=q;prev=p;}
    return {a:prev,b:prev,k:1,ev:"nada",llega:false,u:0,i:0};
  },
  pose(dt){
    if(!this.listo)return;
    const t=this.t,S=this.estado(t),A=this.P[S.a],Bp=this.P[S.b],k=S.k,B=this.h,C=this.C;
    const mz=(a,b)=>a.map((x,i)=>x+(b[i]-x)*k),br=Math.sin(t*1.25); // respiración
    const R0=mz(A.R[0],Bp.R[0]),L0=mz(A.L[0],Bp.L[0]),cab=mz(A.cab,Bp.cab),pe=mz(A.pecho,Bp.pecho),cd=mz(A.cad,Bp.cad);
    // giro de las manos: por cuaternión (camino corto), nunca mezclando ángulos sueltos; los gestos se suman como giros chicos
    const _=this._m||(this._m={qa:new THREE.Quaternion(),qb:new THREE.Quaternion(),qR:new THREE.Quaternion(),qL:new THREE.Quaternion(),eu:new THREE.Euler(0,0,0,"YXZ"),g:new THREE.Quaternion()});
    const gira=(ra,rb,out)=>{_.qa.setFromEuler(_.eu.set(ra[0],ra[1],ra[2]));_.qb.setFromEuler(_.eu.set(rb[0],rb[1],rb[2]));return out.copy(_.qa).slerp(_.qb,k);};
    gira(A.R[1],Bp.R[1],_.qR);gira(A.L[1],Bp.L[1],_.qL);
    // en los viajes la mano no va en línea recta: hace un arco hacia afuera y adelante, y el codo acompaña
    if(S.llega&&S.a!==S.b){const w=Math.sin(Math.PI*S.k);R0[0]+=0.035*w;R0[2]-=0.03*w;}
    // movimiento propio de cada momento
    const q=S.llega?0:S.u;
    if(S.ev==="prende"&&!S.llega){L0[1]+=0.004*Math.sin(q*40);cab[0]+=0.06;}
    if(S.ev==="calada"&&!S.llega){pe[0]-=0.05*Math.sin(q*Math.PI);cab[0]-=0.04*Math.sin(q*Math.PI);} // aspira: sube el pecho
    if(S.ev==="ceniza"&&!S.llega){const w=Math.max(0,Math.sin(q*S.dur*11))*(q<0.6);_.qR.multiply(_.g.setFromAxisAngle(new THREE.Vector3(0,0,1),-0.22*w));R0[1]+=0.006*w;} // golpecitos con el pulgar para botar la ceniza
    if(S.ev==="bota"&&!S.llega){cab[0]+=0.05*Math.sin(Math.min(1,q*2.5)*Math.PI);}
    cab[1]+=0.06*Math.sin(t*0.37);cab[0]+=0.02*Math.sin(t*0.53); // mira alrededor
    rubenHabla(dt,S,R0,L0,_.qR,_.qL,cab,pe); // conversando (habla.js)
    const anda=typeof rubenVerdad==="function"?rubenVerdad(dt,R0,L0,_.qR,_.qL,cab,pe):0; // frente al casillero de Kim (conductor-boca-vista.js)
    const fin=typeof rubenFinal==="function"?rubenFinal(dt,R0,L0,_.qR,_.qL,cab,pe):0,pasos=Math.max(anda,fin); // la última escena (senal-final.js)
    if(this.malla.morphTargetInfluences)this.malla.morphTargetInfluences[0]=this.habla?this.habla.a:0;
    // torso y cabeza
    const o=this.ori("hips");B.hips.position.set(o[0]+cd[3]+0.008*Math.sin(t*0.3),o[1]+cd[4]+0.002*br,o[2]+cd[5]);
    B.hips.rotation.set(cd[0],cd[1]+0.03*Math.sin(t*0.3),cd[2]+0.015*Math.sin(t*0.3));
    B.spine.rotation.set(pe[0]*0.4+0.01*br,pe[1]*0.4,pe[2]*0.4);B.chest.rotation.set(pe[0]*0.6+0.015*br,pe[1]*0.6,pe[2]*0.6);
    B.neck.rotation.set(cab[0]*0.35,cab[1]*0.35,cab[2]*0.35);B.head.rotation.set(cab[0]*0.65,cab[1]*0.65,cab[2]*0.65);
    // piernas plantadas, abiertas, puntas afuera; compensan el giro de la cadera
    for(const [n,s] of [["L",-1],["R",1]]){B["th"+n].rotation.set(0.02,-s*0.18-cd[1],s*0.09);B["kn"+n].rotation.set(0.04,0,0);if(pasos){const q=Math.max(0,s*Math.sin(pasos*9.4))*pasos;B["th"+n].rotation.x+=0.42*q;B["kn"+n].rotation.x-=0.7*q;}B["an"+n].rotation.set(-0.06,s*0.18,-s*0.09);}
    // brazos por IK
    this.raiz.updateMatrixWorld(true);
    this.ik(B.shR,B.elR,B.wrR,R0,_.qR,[0.4,0.25,-0.3]);
    this.ik(B.shL,B.elL,B.wrL,L0,_.qL,mz(A.poloL||this.POLO_L,Bp.poloL||this.POLO_L));
    this.cosasFase(S,q,dt);
  },
  // brazo de dos huesos como uno de verdad: el codo solo se dobla (bisagra), el giro del antebrazo (pronación) lo absorbe el codo en parte
  // y la muñeca solo se dobla lo que falta, con tope; así no hay torsión de "caramelo" ni vueltas de 180°
  ik(sh,el,wr,pos,qMano,polo){
    const r=this.raiz,V=THREE.Vector3,Q=THREE.Quaternion,_=this._||(this._={s:new V(),t:new V(),p:new V(),d:new V(),e:new V(),u:new V(),a:new V(),b:new V(),h:new V(),z:new V(),
      q:new Q(),q2:new Q(),qr:new Q(),qs:new Q(),qe:new Q(),tw:new Q(),m:new THREE.Matrix4(),y:new V(0,1,0),x:new V(1,0,0)});
    const la=el.position.length(),lb=wr.position.length();
    sh.quaternion.identity();el.quaternion.identity();wr.quaternion.identity();sh.updateMatrixWorld(true);
    const S=_.s.setFromMatrixPosition(sh.matrixWorld),T=r.localToWorld(_.t.set(...pos)),P=r.localToWorld(_.p.set(...polo));
    const D=_.d.subVectors(T,S),dl=Math.min(D.length(),(la+lb)*0.999);D.normalize();
    const ca=(la*la+dl*dl-lb*lb)/(2*la*dl),sa=Math.sqrt(Math.max(0,1-ca*ca));
    const U=_.u.subVectors(P,S);U.addScaledVector(D,-U.dot(D)).normalize();
    const E=_.e.copy(S).addScaledVector(D,la*ca).addScaledVector(U,la*sa); // codo
    const A=_.a.subVectors(E,S).normalize(),Bv=_.b.copy(S).addScaledVector(D,dl).sub(E).normalize(); // brazo y antebrazo
    // eje de la bisagra del codo: perpendicular al plano del brazo (si está estirado, lo da el polo)
    const H=_.h.crossVectors(U,D).normalize(); // siempre del mismo lado (lo fija el polo), aunque el brazo esté casi estirado
    // hombro: -y del hueso hacia el codo y +x en la bisagra (el codo dobla girando en +x)
    const Z=_.z.crossVectors(H,_.u.copy(A).negate());
    _.m.makeBasis(H,_.u,Z);_.qs.setFromRotationMatrix(_.m);
    sh.parent.getWorldQuaternion(_.q).invert();sh.quaternion.copy(_.q).multiply(_.qs);
    // codo: dobla el ángulo entre brazo y antebrazo
    const flex=Math.acos(Math.max(-1,Math.min(1,A.dot(Bv))));_.qe.setFromAxisAngle(_.x,flex);
    // giro que le falta a la mano respecto del antebrazo; su parte de giro sobre el eje del antebrazo se reparte al codo
    const qmW=_.qr.copy(r.getWorldQuaternion(_.q2)).multiply(qMano);
    const qFa=_.q.copy(_.qs).multiply(_.qe);                  // antebrazo en el mundo, sin giro
    const rel=_.q2.copy(qFa).invert().multiply(qmW);          // mano respecto del antebrazo
    const pr=new V(rel.x,rel.y,rel.z).dot(_.y);_.tw.set(0,pr,0,rel.w);if(_.tw.lengthSq()<1e-9)_.tw.identity();else _.tw.normalize();
    if(_.tw.w<0){_.tw.x=-_.tw.x;_.tw.y=-_.tw.y;_.tw.z=-_.tw.z;_.tw.w=-_.tw.w;}
    let ang=2*Math.atan2(_.tw.y,_.tw.w);const ud=el.userData;               // giro en (-π, π]; se sigue de cuadro a cuadro para que no salte de un lado al otro
    if(ud.tw!=null){while(ang-ud.tw>Math.PI)ang-=2*Math.PI;while(ang-ud.tw<-Math.PI)ang+=2*Math.PI;}ud.tw=ang;
    const pron=Math.max(-1.6,Math.min(1.6,ang*0.65));       // el antebrazo gira hasta ~90°
    el.quaternion.copy(_.qe).multiply(_.tw.setFromAxisAngle(_.y,pron));
    // muñeca: lo que queda, con tope de ~45° de doblez (más allá la mano sigue al antebrazo)
    const qEl=_.q.copy(_.qs).multiply(el.quaternion);const w=_.q2.copy(qEl).invert().multiply(qmW);
    if(w.w<0){w.x=-w.x;w.y=-w.y;w.z=-w.z;w.w=-w.w;}
    const wa=2*Math.acos(Math.min(1,w.w)),tope=0.8;if(wa>tope)w.slerp(_.tw.identity(),1-tope/wa);
    wr.quaternion.copy(w);
  },

  /* ---------- lo que pasa con el caño en cada momento ---------- */
  cosasFase(S,q,dt){
    const C=this.C,ev=S.ev,E=this.ENCIENDE,T=this.TIRA,cic=this.CICLO;
    // prendido desde la mitad de "prende" hasta que lo tira; se consume parejo, un poco más en cada calada
    const prendido=(S.i===E&&!S.llega&&S.u>0.55)||S.i<T||(S.i===T&&S.llega);
    if(!this._fin){let a=0;for(let i=0;i<T;i++)a+=cic[i][1]+cic[i][2];this._fin=a;}
    let pasado=0;for(let i=0;i<Math.min(S.i,T);i++)pasado+=cic[i][1]+cic[i][2];
    if(S.i<T)pasado+=S.llega?S.u*cic[S.i][1]:cic[S.i][1]+S.u*cic[S.i][2];else pasado=this._fin;
    const consumo=S.i>=T+1?0:Math.min(1,pasado/this._fin);
    C.quema.scale.y=1-0.62*consumo;
    C.cano.visible=!(S.i===T&&!S.llega)&&!(S.i===T+1&&(S.llega||q<0.45)); // sin caño entre que tira la colilla y saca otro del banano
    C.cola.visible=!prendido;C.ceniza.visible=prendido;C.brasa.visible=prendido;
    if(!this._tap){let a=0;for(let i=0;i<3;i++)a+=cic[i][1]+cic[i][2];this._tap=a+cic[3][1]+0.35*cic[3][2];}
    const fz=pasado<this._tap?pasado/this._tap:(pasado-this._tap)/(this._fin-this._tap);
    C.ceniza.scale.y=0.5+1.6*fz; // la ceniza crece y se cae cuando la golpea
    C.enc.visible=S.i===E;
    const fuego=S.i===E&&!S.llega&&q>0.12&&q<0.7;C.llama.material.opacity=fuego?0.8+0.2*Math.sin(this.t*40):0;C.llama.scale.set(0.02+0.004*Math.sin(this.t*23),0.042+0.01*Math.sin(this.t*31),1);
    const aspira=ev==="calada"&&!S.llega?Math.sin(Math.min(1,q*1.3)*Math.PI*0.5)*(q<0.85?1:(1-q)/0.15):(S.i===E&&!S.llega&&q>0.45&&q<0.8?0.8:0);
    const vivo=prendido?0.55+0.45*aspira+0.08*Math.sin(this.t*2.3)+0.05*Math.sin(this.t*7.1):0;
    C.brillo.material.opacity=vivo*0.9;C.brillo.scale.setScalar(0.022+0.035*aspira);
    C.brasa.material.color.setRGB(1,0.25+0.45*aspira,0.06+0.15*aspira);
    // la colilla: sale volando de la mano al soltarla y cae
    const cu=C.colilla.userData;
    if(S.i===T&&!S.llega&&q>0.2&&!cu.t){const p=C.punta.getWorldPosition(new THREE.Vector3());this.raiz.worldToLocal(p);C.colilla.position.copy(p);
      cu.v.set(0.6,0.9,-0.4);cu.t=1e-4;cu.w=Math.random()*6;C.colilla.visible=true;C.colilla.scale.y=1;}
    if(cu.t){cu.t+=dt;const c=C.colilla,piso=0.012;
      if(c.position.y>piso){cu.v.y-=9.8*dt;c.position.addScaledVector(cu.v,dt);c.rotation.x+=dt*9;c.rotation.z+=dt*5;if(c.position.y<=piso){c.position.y=piso;c.rotation.set(Math.PI/2,cu.w,0);}}
      C.colB.material.opacity=Math.max(0,1-cu.t/6)*(0.7+0.3*Math.sin(this.t*3));
      if(cu.t>14){cu.t=0;c.visible=false;}}
    this.humos(prendido,ev==="bota"&&!S.llega?q:-1,aspira,dt);
  },
  humos(prendido,bota,aspira,dt){
    const C=this.C,r=this.raiz,H=this.HUMO,O=this.BOTA,p=C.punta.getWorldPosition(new THREE.Vector3());r.worldToLocal(p);
    if(prendido&&aspira<0.3){C.tHilo-=dt*(bota>=0?1.6:1);if(C.tHilo<=0){C.tHilo=H.vida/H.n;const s=C.hilo[C.ih++%H.n];s.userData.vivo=1e-4;s.userData.p.copy(p);s.userData.g=Math.random()*6;}}
    for(const s of C.hilo){const u=s.userData;if(!u.vivo){s.material.opacity=0;continue;}u.vivo+=dt/H.vida;if(u.vivo>=1){u.vivo=0;s.material.opacity=0;continue;}
      const k=u.vivo,ond=Math.sin(this.t*0.7+u.g)*0.5+0.5;s.position.set(u.p.x+Math.sin(u.g+k*6+this.t*0.9)*0.06*k*k+0.03*k*ond,u.p.y+k*H.vida*H.sube*(1+0.4*k),u.p.z+Math.cos(u.g*1.3+k*5+this.t*0.6)*0.06*k*k);
      s.scale.setScalar(H.ancho[0]+(H.ancho[1]-H.ancho[0])*k);s.material.rotation=u.g+k;s.material.opacity=H.op*Math.min(1,k*8)*(1-k)*(1-k);}
    // al botar: bocanadas por los filtros de la máscara, hacia adelante y abajo, que suben
    const fuerza=bota>=0&&bota<0.5?Math.sin(bota/0.5*Math.PI):0;
    if(fuerza>0.05&&Math.random()<dt*34*fuerza){const s=C.bota[C.ib++%O.n],u=s.userData,h=this.h.head,lado=Math.random()<0.5?-1:1;
      const m=h.localToWorld(new THREE.Vector3(lado*0.062,0.075,-0.12));r.worldToLocal(m);u.p.copy(m);u.vivo=1e-4;u.g=Math.random()*6;
      u.v.set(lado*(0.12+Math.random()*0.12),-0.06+Math.random()*0.05,-0.3-Math.random()*0.2).multiplyScalar(0.6+0.6*fuerza);const q=new THREE.Quaternion();h.getWorldQuaternion(q);const q2=new THREE.Quaternion();r.getWorldQuaternion(q2);u.v.applyQuaternion(q2.invert().multiply(q));}
    for(const s of C.bota){const u=s.userData;if(!u.vivo){s.material.opacity=0;continue;}u.vivo+=dt/O.vida;if(u.vivo>=1){u.vivo=0;s.material.opacity=0;continue;}
      const k=u.vivo;u.p.addScaledVector(u.v,dt*(1-k));u.p.y+=dt*0.08*k;s.position.copy(u.p);
      s.scale.setScalar(O.ancho[0]+(O.ancho[1]-O.ancho[0])*Math.sqrt(k));s.material.rotation=u.g+k*1.5;s.material.opacity=O.op*Math.min(1,k*10)*(1-k)*(1-k);}
  },
  mueve(dt){
    if(!this.raiz)return;
    if(!this.pide)this.trae();
    if(!this.listo)return;
    this.t+=Math.min(dt,0.1)*rubenRitmo();this.pose(Math.min(dt,0.1));
  }
};
