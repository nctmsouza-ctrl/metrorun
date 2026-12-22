/* Metrorunners · js/juego/intro-cine.js — las tomas de la cinemática de «El filtro» (43 s). Tiempos en segundos de INT.t:
     0   desde mis ojos: Elisa me despierta       8   de lejos: ella conmigo, los otros cuatro sosteniendo la línea
     13  me saca el filtro muerto, me pone el suyo y la inyección      22  se para, deja su credencial y mira a los cinco
     26  cada jefe mata a uno de los cuatro (CONFIG.intro.caen, intro-cuadrilla.js)
     33  Elisa corre hacia ellos para que la sigan  36,6  La Hora Punta la bota y la devoran      40,4  de pie y solo: la cámara llega a donde se juega
   Las manos de Elisa llegan al punto exacto (introManos): nada flota ni se empuja el pecho. Dónde está ella desde que se para lo dice introElias (intro.js): ellas van al mismo punto
   en todos los PC. Lo que se siente en pantalla (párpados, sordera) está en intro-vista.js. Lo de cine: foco por toma (CINE_FX, postproceso.js), su bengala roja que alumbra
   (introLuz) y ceniza en el aire. Solo navegador. Script clásico. */
"use strict";
const INT_PARA=39.9,INT_PINCHA=19.2,INT_CAE=36.4; // me paro · entra la aguja · lo botan
const introNom=i=>{const q=INT_RUNNER[introElenco().cuatro[i]][0];return q[0]+q.slice(1).toLowerCase();};
const INT_CINE=[[3.2,"Eh. Eh, mírame. Respira."],[6.2,"Lo tengo. ¡Aguanten la línea!"],[9.2,"Tu filtro está muerto. Y ya nos olieron."],[13.2,"Toma el mío. A mí me queda aire para un rato."],[16.8,"Adrenalina. Esto va a doler."],[19.5,""],[20.1,"Por un rato no te vas a cansar. Úsalo."],[22.8,"Mi credencial. Dile a Rubén que te encontramos."],[25.8,()=>"¡"+introNom(0)+", encima!"],[27.3,()=>"¡"+introNom(0)+"!"],[28.3,()=>"¡"+introNom(1)+"! ¡No!"],[29.6,()=>"¡"+introNom(2)+", atrás! ¡Atrás!"],[31.3,()=>"¡"+introNom(3)+"!"],[33.2,"¡Acá! ¡Mírenme a mí!"],[35.9,""],[37.4,"¡No mires! ¡CORRE!"],[39.8,""]];
const INT_TOMAS=[26,28.1,29.9,31.6]; // cuándo parte la toma de cada uno de los cuatro
const _ic=new THREE.Vector3(),_im=new THREE.Vector3(),_iv=new THREE.Vector3();
// la bengala que él prende para que lo sigan: en su mano, y en el suelo cuando lo botan
function introBengala(){
  const g=new THREE.Group(),v=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,0.26,8),new THREE.MeshStandardMaterial({color:0x9c2f22,roughness:0.6})),l=glow(0xff4a2a,1.4,1.4,0.95),n=glow(0xffd0a0,0.35,0.35,1);
  v.rotation.x=Math.PI/2;l.position.z=n.position.z=0.15;g.add(v,l,n);g.userData.luz=l;g.visible=false;return g;
}
// ceniza y brasas que flotan alrededor de la cámara
function introCeniza(){
  const n=220,p=new Float32Array(n*3),c=new Float32Array(n*3),G=new THREE.BufferGeometry();
  for(let i=0;i<n;i++){p.set([(Math.random()-0.5)*24,Math.random()*9,(Math.random()-0.5)*24],i*3);const b=Math.random()<0.22;c.set(b?[1,0.45,0.15]:[0.55,0.52,0.48],i*3);}
  G.setAttribute("position",new THREE.BufferAttribute(p,3));G.setAttribute("color",new THREE.BufferAttribute(c,3));
  const m=new THREE.Points(G,new THREE.PointsMaterial({size:0.06,vertexColors:true,transparent:true,opacity:0.85,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));m.frustumCulled=false;m.visible=false;return m;
}
function introCenizaMueve(C,dt,t){
  const P=C.geometry.attributes.position,a=P.array;C.position.set(Math.floor(camera.position.x/24)*24,camera.position.y-3,Math.floor(camera.position.z/24)*24);
  for(let i=0;i<a.length;i+=3){a[i]+=(1.1+Math.sin(t*0.7+i))*dt;a[i+1]+=(Math.sin(t*1.3+i*0.37)*0.35-0.25)*dt;a[i+2]+=Math.cos(t*0.5+i)*0.4*dt;if(a[i]>12)a[i]-=24;if(a[i+1]<0)a[i+1]+=9;}
  P.needsUpdate=true;
}
// la luz roja de la bengala: se queda con una de las luces que se mueven (combate.js), para no cambiar cuántas hay
const INT_LUZ={on:false,x:0,y:0,z:0,k:0};
function introLuz(l){if(!INT_LUZ.on)return;l.position.set(INT_LUZ.x,INT_LUZ.y,INT_LUZ.z);l.color.setHex(0xff3d22);l.distance=24;l.decay=1.3;l.intensity=INT_LUZ.k*(2.6+0.9*Math.sin(tAmb*31)*Math.sin(tAmb*17.3));}
// el foco de cada toma: [desde s, foco (m, o "el" = la cara de él), abre]
const INT_FOCO=[[0,"el",9],[8,"el",4],[13,"el",9],[16.6,0.35,7],[INT_PINCHA,"el",10],[22,"el",6],[24.6,20,5],...INT_TOMAS.map((s,i)=>[s,i,6]),[33,"el",4],[INT_CAE+0.2,"el",6],[40.4,"yo",3],[41.6,"yo",0]];
const _jH=new THREE.Vector3(),_jC=new THREE.Vector3(),_jD=new THREE.Vector3(),_jD2=new THREE.Vector3(),_jU=new THREE.Vector3(),_jN=new THREE.Vector3(),_jP=new THREE.Vector3(),_jY=new THREE.Vector3(0,1,0);
function introJeringa(){
  const g=new THREE.Group(),m=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.35,metalness:0.1,...o}),cil=(r,h,y,M)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14),M);o.position.y=y;g.add(o);return o;};
  cil(0.016,0.1,0,m(0xcfe0dc,{transparent:true,opacity:0.45}));g.userData.liq=cil(0.013,0.08,-0.008,m(0xd8a23a,{emissive:0x6a4208}));g.userData.emb=cil(0.006,0.09,0.085,m(0xd8d8d2));cil(0.022,0.006,0.05,m(0xd8d8d2));cil(0.002,0.06,-0.08,m(0xe8eef0,{metalness:0.9}));cil(0.019,0.014,-0.048,m(0xa8322a));g.userData.tapa=cil(0.006,0.07,-0.085,m(0xe8a23a));
  g.visible=false;return g;
}
// los gestos de él, según la hora: {P: articulaciones, w: cuánto}. Arrodillado solo se inclina: las manos las pone introManos
function introGesto(t){
  const s=suave;
  if(t<22){ // sobre mí: se acerca a la cara para el filtro, se endereza para mostrar la aguja y cae con el peso al clavar
    const cara=s((t-12.8)/0.6)*(1-s((t-16.2)/0.6))+s((t-INT_PINCHA+0.16)/0.16)*(1-s((t-20.7)/0.5)),alza=s((t-16.9)/0.6)*(1-s((t-INT_PINCHA+0.16)/0.16)),mira=t>8&&t<13?Math.sin((t-8)/5*Math.PI):0,b=0.02*Math.sin(t*2.1);
    return{para:true,w:1,P:{spRX:-0.46-0.2*cara+0.28*alza+b,chRX:-0.4-0.2*cara+0.2*alza+b,hdRX:0.12+0.25*cara,hdRY:0.75*mira,hdRZ:0}};
  }
  if(t>=22.4&&t<25.4)return{w:s((t-22.4)/0.5)*(1-s((t-24.8)/0.6)),P:{shRX:1.25,elR:0.35,hdRX:0.2,spRX:-0.12}}; // me tiende la credencial
  if(t>=33.1&&t<INT_CAE)return{w:s((t-33.1)/0.3)*0.9,P:{shLX:2.75+0.35*Math.sin(t*11),elL:0.25,shLZ:-0.35}}; // brazo en alto: que lo sigan a él
  if(t>=INT_CAE){ // pelea en el suelo, y deja de moverse
    const k=1-s((t-39.2)/1.2),a=Math.sin(t*13),b=Math.sin(t*10.3+1);
    return{w:s((t-INT_CAE)/0.3)*k,P:{shLX:1.5+0.6*a,elL:0.8-0.5*b,shRX:1.4-0.6*b,elR:0.8+0.5*a,shLZ:-0.3+0.3*b,shRZ:0.3+0.3*a,thLX:0.7+0.5*b,knL:0.9+0.5*a,thRX:0.6-0.5*a,knR:0.9-0.5*b,hdRY:0.6*a,chRZ:0.15*b}};
  }
  return null;
}
// cuando me remece del hombro para que despierte (0 a 1, con signo)
const introRemece=t=>t>3&&t<5.6?Math.sin((t-3)*13)*Math.sin((t-3)/2.6*Math.PI):0;
// yo en el suelo: el cuerpo suelto que se mece cuando me remece; con la aguja, una bocanada y el cuerpo se arquea; después, despierto
function introYoGesto(t){
  const s=suave,r=introRemece(t),ag=t>INT_PINCHA?Math.exp(-(t-INT_PINCHA)*2.2):0,vivo=s((t-INT_PINCHA)/2),q=Math.sin(t*1.3),b=Math.sin(t*0.7+1),f=s((t-13)/0.4)*(1-s((t-16)/0.6));
  const br=0.035*Math.sin(t*(t>INT_PINCHA?3.2:1.6))+0.09*Math.max(0,Math.sin((t-15.9)*2.4))*s((t-15.9)/0.3)*(1-s((t-18.4)/0.6)); // con el filtro puesto, por fin entra aire
  return{w:1,P:{spRX:-0.38*ag+br,chRX:-0.3*ag+br,chRZ:0.07*r,hdRX:0.08-0.35*ag+0.2*vivo,hdRY:lerp(0.32*(1-f),0.12*q,vivo)+0.16*r,hdRZ:0.05*b,
    shLX:0.04+0.35*ag+0.12*vivo,shRX:-0.03+0.05*r+0.4*ag+0.25*vivo*s((t-23)/0.6),shLZ:-0.42-0.12*ag,shRZ:0.36+0.05*r+0.15*ag,elL:0.14+0.5*ag+0.2*vivo,elR:0.25+0.6*ag+0.5*vivo*s((t-23)/0.6),
    thLX:0.04+0.1*vivo*(1+b),thRX:0.16+0.25*ag+0.15*vivo,thLZ:-0.13,thRZ:0.16,knL:0.06+0.25*vivo*(1+b),knR:0.3+0.35*ag+0.2*vivo,anL:-0.35,anR:-0.3}};
}
/* ---- las manos de Elisa mientras está sobre mí ---- cada una va a un punto del mundo; lo que sostiene va pegado a ella
     0     me remece del hombro y me afirma la cara        8     dos dedos en el cuello
     13    una me saca el filtro muerto y lo bota; la otra se saca el suyo        13,9  lo trae a mi cara, lo toman las dos, un cuarto de vuelta y calza
     16,4  saca la jeringa del chaleco, la muestra, la clava y la saca            con la otra me afirma el hombro */
const _manR=new THREE.Vector3(),_manL=new THREE.Vector3(),_manC=new THREE.Vector3(),_manP=new THREE.Vector3(),_manH=new THREE.Vector3(),_manU=new THREE.Vector3(),_manE=new THREE.Vector3(),_manQ=new THREE.Quaternion(),_manQ2=new THREE.Quaternion(),_manZ=new THREE.Vector3(0,0,1);
function introManos(t,dt,E,tm,corte){
  const G=INT.g,F=G.filtro,V=G.viejo,M=INT.mano;F.visible=V.visible=false;if(t>=22){M.L=M.R=null;return;}
  const s=suave,K=E.K,w=(o,v)=>{o.updateWorldMatrix(true,false);return v.setFromMatrixPosition(o.matrixWorld);},de=(o,x,y,z,v)=>{o.updateWorldMatrix(true,false);return o.localToWorld(v.set(x,y,z));};
  const pecho=w(CUERPO.chest,_manC).clone(),hE=w(K.head,_manH).clone(),hombro=[CUERPO.armL.sh,CUERPO.armR.sh].map(o=>w(o,new THREE.Vector3())).sort((a,b)=>a.distanceTo(hE)-b.distanceTo(hE))[0];pecho.y+=0.13;hombro.y+=0.1;
  const yo=w(CUERPO.head,_manP).clone(),pov=tm===1||tm===3,cam3=(x,y,z,v)=>pov?camera.localToWorld(v.set(x,y,z)):v.copy(yo).add(_manU.set(0,0.13,0)); // mi cara: desde mis ojos, justo delante de la cámara
  const suCara=de(K.head,0,0.09,-0.178,_manE).clone(),chaleco=de(K.chest,0.09,0.02,-0.17,new THREE.Vector3()),r=introRemece(t);
  // la muñeca queda más atrás que los dedos, hacia su hombro: así toma las cosas con la mano y no con el antebrazo
  const atras=(izq,v,m)=>v.addScaledVector(_manU.subVectors(w(izq?K.armL.sh:K.armR.sh,_manH),v).normalize(),m);
  let kR=9,kL=9;const R=_manR,L=_manL;
  // en reposo: una en mi hombro (la del lado de los pies en el pecho) y otra en mi cara o mi cuello
  L.copy(hombro);L.x+=0.02*r;L.y+=0.025*Math.abs(r);
  if(t<8)cam3(0.17,-0.13,-0.24,R);else if(t<13)R.copy(yo).lerp(pecho,0.38).add(_manU.set(0,0.05,0));else R.copy(chaleco);
  F.visible=t<16.25; // hasta que me lo da, el filtro es el de su máscara, que viene con la rosca vacía
  if(t<13){F.position.copy(suCara);K.head.getWorldQuaternion(_manQ2);F.quaternion.copy(_manQ2).multiply(_manQ2.setFromAxisAngle(_manU.set(0,1,0),Math.PI));}
  if(t>=13&&t<16.4){
    const cara=cam3(0,-0.05,-0.19,new THREE.Vector3()),qC=_manQ.copy(camera.quaternion);if(!pov)qC.copy(K.head.getWorldQuaternion(_manQ2));
    // el muerto: la izquierda lo toma, lo gira y lo bota a un lado
    if(t<14.8){
      V.visible=true;const u=s((t-13.45)/0.55),cae=Math.max(0,t-14.05);V.position.copy(cara);
      if(pov)V.position.copy(camera.localToWorld(_manU.set(-0.34*u,-0.05-0.1*u,-0.19-0.16*u)));V.position.y-=4.9*cae*cae;V.quaternion.copy(camera.quaternion);V.rotateZ(-1.1*s((t-13.2)/0.35)-3*cae);V.rotateX(2*cae);
      if(cae<=0){atras(true,L.copy(V.position).add(_manU.set(-0.055,0,0).applyQuaternion(camera.quaternion)),0.08);kL=t<13.3?16:60;}
    }
    // el suyo
    const a=s((t-13.9)/1.15),gira=1.25*(1-s((t-15.2)/0.55)),b=s((t-15.85)/0.45);
    F.position.copy(suCara).lerp(cara,a);F.position.y+=0.1*Math.sin(a*Math.PI)*(1-a);if(pov)F.position.add(_manU.set(0,-0.07*b,0.045*b).applyQuaternion(camera.quaternion));
    K.head.getWorldQuaternion(_manQ2);F.quaternion.copy(_manQ2).multiply(_manQ2.setFromAxisAngle(_manU.set(0,1,0),Math.PI)).slerp(camera.quaternion,a);F.rotateZ(gira);
    const borde=(l,v)=>v.set(l*0.062,-0.015,0).applyAxisAngle(_manZ,gira*0.75).applyQuaternion(camera.quaternion).add(F.position);
    if(t<13.5)R.copy(suCara).add(_manU.set(0,-0.05,0));else{atras(false,borde(1,R),0.08);kR=60;}
    if(t>14.45){atras(true,borde(-1,L),0.08);kL=t>14.75?60:14;}
    if(t>16.05){R.copy(chaleco);kR=9;L.copy(hombro);kL=8;}
  }else if(t>=16.4){
    const alto=s((t-17)/0.7),lleva=s((t-18.6)/0.42),baja=clamp((t-INT_PINCHA+0.14)/0.14,0,1),saca=s((t-20.7)/0.4);
    R.copy(chaleco);const ve=cam3(0.13,0.0,-0.46,new THREE.Vector3());if(!pov)ve.copy(pecho).add(_manU.set(0,0.4,0));R.lerp(ve,alto);
    const arriba=_manU.copy(pecho).lerp(hE,0.45);arriba.y+=0.22;R.lerp(arriba,lleva);
    const puno=new THREE.Vector3().copy(pecho);puno.y+=0.13;R.lerp(puno,baja);if(saca>0)R.lerp(chaleco,saca);kR=t<17?9:60;
  }
  // cada mano se mueve, no salta (salvo en un corte de toma)
  if(!M.R||!M.L||corte){M.R=R.clone();M.L=L.clone();}
  M.R.lerp(R,1-Math.exp(-kR*dt));M.L.lerp(L,1-Math.exp(-kL*dt));
  const sale=1-s((t-21.4)/0.6);M.faltaR=introAlcanza(K,false,M.R,sale);M.faltaL=introAlcanza(K,true,M.L,sale);
}
const introToma=t=>t<8?1:t<13?2:t<22?3:t<26?4:t<33?8:t<INT_CAE+0.2?5:t<40.4?6:7; // 8: las muertes de los cuatro
function introMira(dt,antes=INT.t-dt){
  const t=INT.t,pasa=s=>t>=s&&antes<s,fx=-Math.sin(st.face),fz=-Math.cos(st.face),lx=Math.cos(st.face),lz=-Math.sin(st.face),G=introArma(),C=INT_.despierta,tm=introToma(t);
  const en=(v,f,l,y)=>v.set(IP.x+fx*f+lx*l,IP.y+y,IP.z+fz*f+lz*l),respira=Math.sin(t*1.7)*0.02,E=introCuerpo("el",introElenco().lider,2);
  const tiembla=k=>{_ic.x+=k*(Math.sin(t*7.3)+0.6*Math.sin(t*17.1));_ic.y+=k*(Math.sin(t*9.1)+0.6*Math.sin(t*21.7));_ic.z+=k*Math.sin(t*8.2+2);}; // cámara en mano
  // él
  const parado=t>=22,cae=t>=INT_CAE;let x=st.x+fx*1.05+lx*0.65,z=st.z+fz*1.05+lz*0.65,mira=Math.atan2(lx,lz),vel=0;
  const cerca=t>=13?0.3*(1-suave((t-16.5)/0.6)):0;E.K.rea=parado?null:{p:{x:st.x+fx*cerca,z:st.z+fz*cerca},face:st.face};E.K.tiende=cae;E.K.gesto=introGesto(t);
  const yo=t<INT_PARA?introYoGesto(t):null;CUERPO.gesto=yo;for(const o of otros.values())o.K.gesto=yo&&{w:0.7,P:yo.P};
  if(parado){
    const q=introElias(t),q2=introElias(t+0.12),k=suave((t-22)/1.1);x=lerp(x,q.x,k);z=lerp(z,q.z,k);vel=cae?0:Math.hypot(q2.x-q.x,q2.z-q.z)/0.12;
    const haciaMi=Math.atan2(x-st.x,z-st.z),haciaEllos=Math.atan2(fx,fz);mira=t<25.2?haciaMi:haciaEllos;if(cae)mira=E.s.face;
    if(t>25.6&&!E.arma){E.arma=true;vestirArma(E.K,"pistol");}E.K.llevaT=0;if(t>26&&!cae)E.s.aimT=0.2;
  }
  const y=groundYAt(x,z,st.y+0.5);introSuelta(E.K);if(E.K.gunM)E.K.gunM.scale.setScalar(t>25.6?1:1e-4);conPon(E,scene,x,y,z,mira,dt,vel);
  introCuadrilla(t,dt);
  // la bengala: la prende al pararse, la lleva en alto y queda en el suelo
  const B=G.bengala||(G.bengala=introBengala());if(B.parent!==scene)scene.add(B);B.visible=t>32.4;
  if(B.visible){if(!cae){E.K.armL.wr.updateWorldMatrix(true,false);B.position.setFromMatrixPosition(E.K.armL.wr.matrixWorld);B.rotation.set(-1.2,mira,0);}else if(!B.cae){B.cae=1;B.position.set(x-fx*1.1+lx*0.7,y+0.05,z-fz*1.1+lz*0.7);B.rotation.set(0,mira+1,0);}
    const k=0.85+0.25*Math.sin(t*37)*Math.sin(t*23);B.userData.luz.scale.setScalar(1.4*k);Object.assign(INT_LUZ,{on:true,x:B.position.x,y:B.position.y+0.3,z:B.position.z,k:clamp((t-32.4)/0.3,0,1)});
    if(Math.random()<0.5)puff(B.position.x,B.position.y+0.1,B.position.z,1,Math.random()<0.5?0xff8a5a:0x6a5a55,0.5,1.4,-1.5,1.1);if(pasa(32.5))sfx("chispa",{v:0.8});}
  else{INT_LUZ.on=false;B.cae=0;}
  const Ce=G.ceniza||(G.ceniza=introCeniza());if(Ce.parent!==scene)scene.add(Ce);Ce.visible=true;introCenizaMueve(Ce,dt,t);
  // la cámara
  let fov=cam.fov;player.visible=tm===2||tm>=6;
  if(tm===1||tm===3){ // desde mis ojos, tendido. Se sacude cuando me remece y con la aguja
    const rem=introRemece(t),a=tm===3?suave((t-13)/9):0;
    en(_ic,1.62,-0.08+0.025*rem,0.32+respira+0.012*Math.abs(rem));en(_im,1.05-0.25*a,0.62-0.2*a+0.05*rem,1.02+respira-0.08*a);fov=tm===1?lerp(58,50,suave(t/8)):t<INT_PINCHA?lerp(52,44,suave((t-16.6)/2.4)):lerp(78,54,suave((t-INT_PINCHA)/2.2));
    if(t>INT_PINCHA)tiembla(0.03*Math.max(0,1-(t-INT_PINCHA)/1.8));
  }else if(tm===2){const k=suave((t-8)/5);en(_ic,4.2-k*0.8,-2.2-k*1.3,0.55+k*0.55);en(_im,-0.8,0.4,1.0+k*0.75);fov=lerp(46,54,k);} // de lejos, girando: ellos dos, y lo que se acerca atrás
  else if(tm===4){const k=suave((t-22)/4);en(_ic,1.7-k*0.2,-0.5+k*0.2,0.45+k*0.75);en(_im,-6,0.3,1.9+k*1.1);fov=lerp(56,64,k);tiembla(0.006);} // me siento: él entre ellos y yo
  else if(tm===8){ // cada uno de los cuatro, con el jefe que lo mata encima; después del golpe la cámara sigue el cuerpo
    let i=0;while(i<3&&t>=INT_TOMAS[i+1])i++;const Q=introCaeEn(INT_JEFE_DE[i]),u=t-Q.t,ox=Math.cos(Q.a),oz=Math.sin(Q.a),l=i%2?1:-1,k=suave((t-INT_TOMAS[i])/1.8),g=groundYAt(Q.x,Q.z,0.5);
    _ic.set(Q.x-ox*(3.9-0.5*k)-oz*1.9*l,g+0.55+0.25*k,Q.z-oz*(3.9-0.5*k)+ox*1.9*l);_im.set(Q.x+ox*1.6,g+1.9,Q.z+oz*1.6);if(u>0.05)_im.lerp(introCuaDonde(i,_iv),0.55*suave(u/0.4));fov=lerp(60,55,k);tiembla(u>0&&u<0.6?0.06:0.014);
  }
  else if(tm===5){ // corre hacia ellos y la cámara detrás, a ras
    const k=suave((t-33)/1.2);_ic.set(x+fx*(3.1-0.5*k)-lx*1.5,y+0.95+0.25*k,z+fz*(3.1-0.5*k)-lz*1.5);_im.set(x-fx*7,y+2.1+0.6*k,z-fz*7);fov=66;tiembla(0.022);
  }else if(tm===6){ // a ras de suelo: lo botan y se lo llevan. Al final la cámara sube hasta ellos
    const k=suave((t-36.6)/3.8),u=suave((t-39)/1.4);_ic.set(x+fx*(2.6+0.6*k)-lx*(1.9-0.5*k),y+0.5+0.25*k,z+fz*(2.6+0.6*k)-lz*(1.9-0.5*k));_im.set(x-fx*2.2*u,y+0.45+2.4*u,z-fz*2.2*u);fov=lerp(50,60,u);tiembla(0.016);
  }else{const k=suave((t-40.4)/2.3);en(_ic,lerp(1.9,-4.1,k),lerp(1.5,0.5,k),lerp(1.1,2.15,k));en(_im,lerp(-0.2,7,k),0,lerp(1.2,1.25,k));fov=lerp(52,cam.fov,k);} // me paro, y la cámara gira hasta mi espalda
  if(tm!==7||t<42)_ic.y=Math.max(_ic.y,groundYAt(_ic.x,_ic.z,st.y+0.5)+0.18);
  camera.position.copy(_ic);camera.lookAt(_im);if(tm===1||tm===3)camera.rotateZ(0.16+Math.sin(t*0.8)*0.03);
  if(Math.abs(camera.fov-fov)>0.01){camera.fov=fov;camera.updateProjectionMatrix();}
  camera.updateMatrixWorld();
  // el foco de la toma
  let fo=INT_FOCO[0];for(const q of INT_FOCO)if(t>=q[0])fo=q;
  const corte=G.foco!==fo;G.foco=fo; // en un corte de toma el foco salta de una, como en cine; dentro de la toma se mueve suave
  const cara=fo[1]==="el"?E.K.head:fo[1]==="yo"?CUERPO.head:typeof fo[1]==="number"&&t<33&&t>=26?INT.g["cua"+fo[1]].K.chest:null,fd=cara?camera.position.distanceTo(cara.getWorldPosition(_iv)):fo[1];
  const despierta=t<13?2*Math.pow(1-clamp((t-1.6)/9,0,1),1.4):1; // al despertar todo cuesta enfocar, y se aclara de a poco
  CINE_FX.foco=corte?fd:lerp(CINE_FX.foco,fd,Math.min(1,(cara?8:3)*dt));CINE_FX.abre=corte?fo[2]*despierta:lerp(CINE_FX.abre,fo[2]*despierta,Math.min(1,4*dt));CINE_FX.on=Math.min(1,CINE_FX.on+dt*2)*(t>42?clamp(43-t,0,1):1);
  if(fpArma.g)fpArma.g.visible=false;
  const ct=INT.toma!==tm;INT.toma=tm;introManos(t,dt,E,tm,ct);
  intMascara.style.opacity=clamp((t-15.95)/0.3,0,1)*(tm===3||tm===4?1:0);
  // la jeringa: la muestra, la destapa el pulgar y la clava en el pecho
  const J=G.jeringa;J.visible=t>17.1&&t<21.4;
  if(J.visible){ // en su mano de verdad: la muestra con la aguja arriba, el pulgar bota la tapa, la alza y la baja de un golpe a mi pecho, empuja el émbolo y la saca
    E.K.armR.wr.updateWorldMatrix(true,false);const H=E.K.armR.wr.localToWorld(_jH.set(0,-0.06,0));CUERPO.chest.updateWorldMatrix(true,false);const C=_jC.setFromMatrixPosition(CUERPO.chest.matrixWorld);C.y+=0.06;
    const b=clamp((t-INT_PINCHA+0.14)/0.14,0,1)*(1-suave((t-20.7)/0.4)),c=suave((t-INT_PINCHA-0.15)/1.1),tapa=t>18.25;
    const d=_jD.subVectors(C,H).normalize(),arriba=_jU.set(0,1,0).lerp(_jD2.subVectors(camera.position,H).normalize(),0.35).normalize();
    const nd=_jN.copy(arriba).multiplyScalar(-1).lerp(d,clamp((t-18.6)/0.4,0,1)).normalize(); // -y es la aguja: primero apunta al cielo, después a mí
    J.quaternion.setFromUnitVectors(_jY.set(0,-1,0),nd);_jY.set(0,1,0);
    J.position.copy(H).addScaledVector(nd,0.05+0.03*b); // siempre en su puño, que baja a mi pecho (introManos) y la aguja entra
    if(t<18.25)J.position.addScaledVector(nd,0.006*Math.sin(t*40)*clamp((t-17.9)/0.3,0,1)); // golpecitos para sacar el aire
    J.userData.tapa.visible=!tapa;J.userData.emb.position.y=lerp(0.085,0.03,c);J.userData.liq.scale.y=Math.max(0.02,1-c);J.userData.liq.position.y=-0.008-0.04*c;
    if(pasa(18.25)){const p=J.localToWorld(_jP.set(0,-0.1,0));puff(p.x,p.y,p.z,6,0xd8a23a,0.15,1.2,-3,0.4);sfx("interact",{v:0.4});}
    if(pasa(18.5)){const p=J.localToWorld(_jP.set(0,-0.12,0));puff(p.x,p.y,p.z,4,0xe0b050,0.1,0.9,-4,0.3);} // un chorrito por la punta
    if(pasa(INT_PINCHA)){puff(C.x,C.y,C.z,5,0x5a0c0c,0.12,0.8,-3,0.4);st.shake=Math.max(st.shake||0,0.35);}
  }
  // abrir los ojos: negro, dos parpadeos y la vista que se aclara; un golpe de negro entre tomas
  let ojos=t<1.6?0:t<2.3?0.35*suave((t-1.6)/0.7):t<3?0.35*(1-suave((t-2.3)/0.7)):t<4.2?suave((t-3)/1.2):t>=5.6&&t<6?1-Math.sin((t-5.6)/0.4*Math.PI):1;
  for(const s of [8,13,22,40.4])ojos=Math.min(ojos,clamp(Math.abs(t-s)/0.22,0,1));
  introOjos(ojos);
  canvas.style.filter=""; // sin filtros encima: lo borroso al despertar lo hace el foco de la escena, parejo entre tomas
  introSordo(t<INT_PINCHA?1-0.25*clamp(t/INT_PINCHA,0,1):Math.max(0.01,0.75*(1-(t-INT_PINCHA)/0.7))); // la adrenalina devuelve el oído de golpe
  let f="";for(const [s,q] of INT_CINE)if(t>=s)f=typeof q==="function"?q():q;if(intDice.textContent!==f)intDice.textContent=f;
  introCred.hidden=!(t>23.2&&t<25.9);
  // sonido: el corazón se apura con la aguja
  if((INT.late-=dt)<=0){INT.late=t<INT_PINCHA?1.05:t<24?0.4:0.55;tone(58,38,0.16,"sine",t<INT_PINCHA?0.3:0.36);setTimeout(()=>tone(52,34,0.14,"sine",0.2),t<INT_PINCHA?210:120);}
  if(pasa(8.2))sfx("grunido",{v:0.8});if(pasa(13.45))sfx("interact",{v:0.5});if(pasa(15.75)){sfx("clava",{v:0.7});_noiseBurst(1.1,900,"bandpass",0.8,0.1,400);}
  if(pasa(INT_PINCHA)){sfx("clava",{v:1});flashK=0.8;_noiseBurst(0.9,500,"bandpass",0.7,0.14,2600);}
  if(pasa(22.6))sfx("ruge",{v:0.6});if(pasa(33.4))sfx("ruge",{v:0.9});
  if(t>26&&!cae&&(INT.tiro-=dt)<=0){INT.tiro=0.26;sfxArma("pistol","tiro",1,0.8);puff(x-fx*0.75,y+1.42,z-fz*0.75,5,0xffd28a,3,0.6,2,0.14);}
  if(pasa(INT_CAE)){sfx("plaf",{v:1});sfx("ruge",{v:1});puff(x,y+0.3,z,20,0x6a6056,4,2,3,1);}
  if(t>INT_CAE+0.5&&t<40.2){ // lo devoran
    if((INT.muerde=(INT.muerde||0)-dt)<=0){INT.muerde=0.2;puff(x+(Math.random()-0.5)*0.7,y+0.45,z+(Math.random()-0.5)*0.7,7,0x5a0c0c,2.4,2.8,9,0.55);if(Math.random()<0.55)sfx(Math.random()<0.5?"grunido":"cut",{v:0.6});}
    if(pasa(37.2)){tone(430,250,0.8,"sawtooth",0.05);}if(pasa(38.5)){tone(470,120,1.2,"sawtooth",0.06);}
  }
  if(pasa(40.3)){sfx("ruge",{v:1});INT.late=0.5;}
  const n=red.jugadores.length,v=INT.pidieron||0;
  const s=INT.voto?enRed&&n>1?"SALTANDO · "+v+" DE "+n:"":t>1?teclaVe("KeyE")+" · SALTAR LA ESCENA    MANTENER "+teclaVe("KeyE")+" · SALTAR TODO":"";if(intSalta.textContent!==s)intSalta.textContent=s;
}
