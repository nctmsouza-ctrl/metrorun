/* Metrorunners · js/juego/vecinos-falta.js — lo que se nota cuando a la gente de PM-01 le falta algo, sin barras ni números: la despensa que baja, los bidones que se vacían, el caldo ralo,
   el ventilador que chirría; y en las personas, el paso lento, la espalda caída, la tos y lo que dicen al pasar. Las cuentas son de vecinos.js; los números de aquí, CONFIG.vecinosVista.falta.
   Solo navegador. Script clásico: va después de vecinos-poses.js y antes de vecinos-vista.js. */
"use strict";
const VEF_=VEV_.falta,VEF={latas:null,agua:[],visto:"",porc:1,dicho:{},calla:4,vez:0};

/* ---- las cosas ---- */
function vefArma(){
  const G=VOB.palo.parent,F=VEV_.piso,[x,z]=VEF_.cajon,D=new THREE.Object3D();
  // una lata por ración sobre el cajón: de a quince por capa. Ninguna quedó derecha
  const n=VEF_.latas,cuerpo=_vobM(0xffffff,{roughness:0.55}),borde=VOB.lata.children[1].material,g=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.037,0.037,0.082,20),cuerpo,n),h=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.039,0.039,0.012,20),borde,n*2),C=new THREE.Color(),tono=[0x9a4a32,0x9a4a32,0x3f5f4a,0xb08a3a,0x59616b];
  for(let i=0;i<n;i++){
    const c=i%15,s=i*12.9898,a=Math.sin(s)*0.5,X=x+(c%5-2)*0.089+0.004*Math.sin(s*2.1),Z=z+((c-c%5)/5-1)*0.09+0.004*Math.cos(s*1.7),Y=F+0.342+Math.floor(i/15)*0.099;
    D.rotation.set(0,a*6,0);D.position.set(X,Y+0.05,Z);D.updateMatrix();g.setMatrixAt(i,D.matrix);g.setColorAt(i,C.set(tono[(i*7+Math.floor(i/4))%5]));
    for(const k of[0,1]){D.position.y=Y+0.007+k*0.086;D.updateMatrix();h.setMatrixAt(i*2+k,D.matrix);}
  }
  for(const o of[g,h]){o.castShadow=o.receiveShadow=true;o.name="vecinos_latas";G.add(o);}VEF.latas=[g,h];
  // los bidones del agua de todos: el plástico deja ver hasta dónde llega
  const pl=new THREE.LatheGeometry([[0,0],[0.115,0],[0.128,0.014],[0.128,0.12],[0.122,0.13],[0.128,0.14],[0.128,0.27],[0.116,0.31],[0.05,0.345],[0.036,0.35],[0.036,0.385]].map(([a,b])=>new THREE.Vector2(a,b)),32),
    mp=_vobM(0xa9c6d2,{transparent:true,opacity:0.34,roughness:0.28,side:THREE.DoubleSide,depthWrite:false}),ma=_vobM(0x3d7188,{roughness:0.12}),mt=_vobM(0x2c4f7a,{roughness:0.6}),gt=new THREE.CylinderGeometry(0.041,0.041,0.035,20),ga=new THREE.CylinderGeometry(0.12,0.118,1,28);ga.translate(0,0.5,0);
  VEF_.bidones.forEach(([X,Z],i)=>{const b=new THREE.Group();b.position.set(X,F+0.13,Z);b.rotation.y=i;const a=_vobPon(b,ga,ma,0,0.006,0),p=_vobPon(b,pl,mp);a.castShadow=false;p.renderOrder=2;_vobPon(b,gt,mt,0,0.395,0);G.add(b);VEF.agua[i]=a;});
}
// deja cada cosa en el nivel que toca; solo trabaja cuando algo cambió
function vefCosas(v){
  if(!VEF.latas)vefArma();
  const k=[Math.ceil(v.comida),Math.round(v.agua*4),vecVivos(v).length].join();if(k===VEF.visto)return;VEF.visto=k;
  const n=clamp(Math.ceil(v.comida),0,VEF_.latas);VEF.latas[0].count=n;VEF.latas[1].count=n*2;for(const o of VEF.latas)o.visible=n>0;
  VEF.agua.forEach((a,i)=>{const c=VEC_.agua/VEF.agua.length,q=clamp(v.agua/c-i,0,1);a.visible=q>0.02;a.scale.y=Math.max(0.01,q*0.29);});
  // cuánto sirve Norma: con poca comida, el caldo llega más abajo
  const dias=v.comida/Math.max(1,vecVivos(v).length),q=clamp(dias/VOL_.gente.pocos,0,1),s=VEF.porc=v.comida<=0?0:lerp(VEF_.poco,1,clamp(v.comida/VEF_.sobra,0,1));
  for(const o of VOB.sopa){const c=Math.min(s,q);o.visible=s>0;o.position.y=lerp(0.013,0.042,c);o.scale.setScalar(lerp(0.52,1,c));}
  VOB.caldo.visible=s>0;VOB.caldo.position.y=VEV_.olla[1]+lerp(0.014,0.09,Math.min(s,q));VOB.caldo.scale.setScalar(lerp(0.93,1,s));mesaSegun(dias);
}
// el ventilador con la correa gastada: gira más lento, se bambolea y chirría en cada vuelta
function vefVentilador(dt,v,fuerza){
  const g=clamp((VEC_.gastada-v.fan)/VEC_.gastada,0,1);vobVentilador(dt,fuerza*(1-0.55*g));
  const A=VOB.aspas,a=A.rotation.z,w=g*Math.min(1,VOB.vel*2);A.position.x=VEV_.ventilador[0]+0.012*w*Math.sin(a);A.rotation.x=0.05*w*Math.sin(a*0.5);A.rotation.y=0.05*w*Math.cos(a);
  const n=Math.floor(-a/(Math.PI*2));if(n!==VEF.vez){VEF.vez=n;if(w>0.12)audEn({x:VEV_.ventilador[0],y:VEV_.piso+1,z:VEV_.ventilador[1]},VEF_.chirrido,q=>{_noiseBurst(0.16,2300+300*Math.random(),"bandpass",16,0.09*q*w,1750);});}
}

/* ---- las personas ---- */
const vefPulmon=p=>VEC_.etapas.filter(e=>p.d[2]>=e).length; // cuánto tose: lo que daña es el aire
// lo que le pasa, de a poco: e es su etapa y tos, si está tosiendo {t, n: cuántas, va: las que ya sonaron}
function vefSiente(o,p,dt){
  const e=vecEtapa(p),n=vefPulmon(p);o.e=o.e==null?e:o.e+clamp(e-o.e,-dt*0.25,dt*0.25);
  o.vac=clamp((o.vac||0)+(VEF.porc>0?-dt:dt)*0.5,0,1);o.ham=clamp((o.ham||0)+(RCM.hambre?dt:-dt)*0.3,0,1);o.pena=clamp((o.pena||0)+(p.pena>0?dt:-dt)*0.2,0,1);
  if(o.tos){
    const T=o.tos;T.t+=dt;const k=Math.floor((T.t-VEF_.sube)/VEF_.cada);
    if(k>=T.va&&k<T.n){T.va=k+1;const f=VEF_.voz[o.edad],u=0.85+0.3*Math.random();audEn({x:o.x,y:VEV_.piso+1.3,z:o.z},VEF_.oye,q=>{_noiseBurst(0.13,f*u,"bandpass",1.2,0.12*q,f*0.45);_noiseBurst(0.22,f*2.6*u,"bandpass",0.8,0.035*q,f*1.3);});}
    if(T.t>VEF_.sube+T.n*VEF_.cada+0.75)o.tos=null;
  }else if(n&&(o.tf=(o.tf??2+Math.random()*VEF_.tos[n])-dt)<=0&&!o.salta&&o.u%1===0&&o.a%1===0){o.tos={t:0,n:2+Math.floor(Math.random()*(1+n)),va:0};o.tf=VEF_.tos[n]*(0.6+0.8*Math.random());}
}
const vefTose=o=>{const T=o.tos;if(!T)return[0,0];const fin=VEF_.sube+T.n*VEF_.cada,x=T.t-VEF_.sube,f=x%VEF_.cada;return[_vpS(0,VEF_.sube,T.t)*(1-_vpS(fin+0.1,fin+0.7,T.t)),x>0&&T.t<fin?Math.min(1,f/0.06)*Math.exp(-Math.max(0,f-0.06)*7):0];}; // [cuánto está en eso, el golpe de cada tos]
// el tronco: antes de poner las manos, para que lleguen igual a donde van
function vefTronco(o){
  const K=o.K,[w0,g0]=vefTose(o),k=vefLibre(o)?1:0.25,w=w0*k,g=g0*k,de=1-suave(o.a),c=Math.max(lerp(0,VEF_.encorva,clamp((o.e||0)/3,0,1)),VEF_.hambre*(o.ham||0),VED_.pena*(o.pena||0))*de;
  K.spine.rotation.x-=c*0.45+0.03*w*de;K.chest.rotation.x-=c*0.55+0.07*w*de+0.13*g*(0.4+0.6*de);K.neck.rotation.x-=c*0.35;K.player.updateMatrixWorld(true);
}
const VEF_LIBRE=["sentado","mira","vigila"],vefLibre=o=>o.a<=0&&!o.salta&&(o.fase!=="hace"||VEF_LIBRE.includes(o.q[3])||o.m<=0&&o.u>=1); // tiene la derecha desocupada
// la cabeza y, si la tiene desocupada, el puño a la boca; con las manos ocupadas o acostado tose hacia el hombro
function vefCara(o){
  vefGuata(o);
  const K=o.K,H=K.head,[w,g]=vefTose(o);if(w<=0)return;
  const libre=vefLibre(o),l=libre?0:1;
  H.rotation.y=lerp(H.rotation.y,l?0.8:0,w*(l?1:0.7));H.rotation.x-=(l?0.12:0.08)*w+0.14*g;H.updateMatrixWorld(true);
  if(!libre)return;
  const a=o.face,s=Math.sin(a),c=Math.cos(a),d=(v,fw,r,y)=>v.set(-s*fw+c*r,y,-c*fw-s*r).normalize(),B=H.localToWorld(_vpv[6].set(-0.02,0.1,-0.138));
  vpoMano(o,1,B,d(_vpv[3],0.3,-0.86,0.42),d(_vpv[4],0.42,-0.1,-0.9),"puno",w,1,[0.3,-0.95,0.1]);
}

// con hambre, cada tanto, la mano a la guata y la mirada al suelo. Cada uno a su ritmo, y solo con la derecha desocupada
function vefGuata(o){
  const G=VEF_.guata,t=(o.t+o.sem*7)%G.cada,w=(o.ham||0)*_vpS(0,0.8,t)*(1-_vpS(G.dura-0.8,G.dura,t));if(w<0.01||!vefLibre(o)||o.tos||RCA.vec?.id===o.id||o.cha)return;
  const K=o.K,a=o.face,s=Math.sin(a),c=Math.cos(a),d=(v,fw,r,y)=>v.set(-s*fw+c*r,y,-c*fw-s*r).normalize(),B=K.chest.localToWorld(_vpv[6].set(0.02,G.alto+0.012*Math.sin(t*3),G.saca));
  K.head.rotation.x-=0.22*w;K.head.updateMatrixWorld(true);vpoMano(o,1,B,d(_vpv[3],0.1,-1,0.1),d(_vpv[4],-1,-0.1,0),"palma",w,0.8,[0.5,-0.85,0]);
}

/* ---- lo que dicen ---- al pasar cerca, y no más de una vez cada medio día del juego */
function vefDice(v,dt){
  if((VEF.calla-=dt)>0||RADIO.va||charlaMuda()||introLlegando()||paused&&!enRed||Math.abs(st.y-VEV_.piso)>1.5)return;VEF.calla=0.7;
  const murio=id=>!!v.g[id].muere&&v.dia-v.g[id].muere.dia<VEC_.duelo,falta={
    abrio:v.abrio!=null&&v.dia-v.abrio<0.35,nada:v.comida<=0,poco:v.comida>0&&v.comida<VEC_.abre&&!(v.dia-v.abrio<0.35),
    agua:v.agua<VEF_.seca&&!ciclo.alijo.agua,correa:v.fan<VEC_.gastada*0.75,aire:v.aire<0.5,
    silla:vecMuertos(v).some(murio),papa:!v.g.moises.muere&&vefPulmon(v.g.moises)>0&&!oficioEsta("medica"),alivio:!!v.g.moises.sano};
  for(const q of VEF_.frases){
    const mu=q.si.startsWith("murio:")?q.si.slice(6):"",ya=mu?q.de+q.si:q.si;if(!(mu?murio(mu):falta[q.si])||v.dia-(VEF.dicho[ya]??-9)<(q.una?1e9:VEF_.repite))continue;
    const o=VECV.o[q.de];if(!o||!o.listo||!o.K.player.visible||o.a>0||o.salta||o.tos||Math.hypot(st.x-o.x,st.z-o.z)>VEF_.oido)continue;
    VEF.dicho[ya]=v.dia;VEF.calla=VEF_.entre;const L=q.dice,N=VEC_.gente[q.de].nombre.toUpperCase();radio("",L[Math.floor(Math.random()*L.length)],"#d8cfae",N);return;
  }
}
// quién de ellos habla (voces.js y radio.js): lo dice en persona, con su boca
function vecinoDe(quien){const id=Object.keys(VEC_.gente).find(k=>VEC_.gente[k].nombre.toUpperCase()===quien),o=id&&VECV.o[id];return o&&o.listo&&o.K.player.visible&&enMetro(players[0])?o:null;}

/* ---- arreglar el ventilador ---- con lo que haya en el alijo (la cuenta la saca vecArregla, aquí o en el servidor) */
function vecinosInstalar(){
  const [x,z]=VEF_.usa,pieza=Object.entries(VEC_.correa).map(([id,n])=>n+" "+backpack.items[id].name.toUpperCase()).join(" + ");
  escenas.get("metro-pm01").interactables.push({x,y:VEV_.piso+0.3,z,r:1.7,height:2.5,propia:true,
    get txt(){return vecCorrea(VECV.v,ciclo.alijo)?"ARREGLAR EL VENTILADOR   ·   "+pieza+" DEL ALIJO":"VENTILADOR GASTADO   ·   FALTA "+pieza+" EN EL ALIJO";},
    si:()=>!!VECV.v&&VECV.v.fan<VEC_.gastada,fn(){if(!vecCorrea(VECV.v,ciclo.alijo))return;if(enRed)misionPide("vecinos","correa");else if(vecArregla(VECV.v,ciclo.alijo)){vecinosSuceso();cicloGuardar();}}});
}
function vecinosSuceso(){sfxEn("recoge",{x:VEF_.usa[0],y:VEV_.piso+1,z:VEF_.usa[1]},20);toast("LA CORREA QUEDÓ FIRME · EL AIRE CIRCULA","#83ffd7");inventario.refrescar();}
