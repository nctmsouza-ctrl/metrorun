/* Metrorunners · js/juego/pesadillas-horapunta-vista.js — cómo se ve, se mueve y suena La Hora Punta (reglas en pesadillas-horapunta.js).
   Además de la postura: la ola de gente que barre la calle, el viento que corre hacia ella, el brillo de sus tres luces y el temblor del suelo.
   Usa el dibujo en lote de pesadillas-vista.js. Solo navegador. Script clásico. */
"use strict";
PESP.horapunta={mancha:4.6,largoM:1,raiz:"base",pecho:"tr2",zanc:4,apoya:0.6,sube:0,peso:0,L:[["shL","elL","wrL",null,[-1,0.5,0.7]],["shR","elR","wrR",null,[1,0.5,0.7]]],
  debil:[[1,"lu0",[0,0,-0.05],0.42],[2,"lu1",[0,0,-0.05],0.42],[3,"lu2",[0,0,-0.05],0.46]],
  grosor:{base:0.9,tr0:1.5,tr1:1.4,tr2:1.3,tr3:1.2,cr1:0.9,cr2:0.6,cab:0.7,lab:0.5,lu0:0.3,lu1:0.3,lu2:0.3,sh:0.7,el:0.55,wr:0.45,de:0.25,f:0.5,g:0.5}};
for(const b of ["sh","el","wr","de"])for(const l of ["L","R"])PESP.horapunta.grosor[b+l]=PESP.horapunta.grosor[b];

PES_POSE.horapunta=(e,a,m,g,t,u,k,f)=>{
  const C=PES_T.horapunta,tr=["tr0","tr1","tr2","tr3"],dobla=(v,w=v)=>{for(const b of tr)g(b,v);g("cr1",w);g("cr2",w);},tiemble=v=>{m.o[0]+=Math.sin(t*47)*v;g("tr2",0,0,Math.sin(t*39)*v*0.5);};
  // en reposo: marea lenta, la gente que se asoma y braceos sueltos
  tr.forEach((b,i)=>g(b,Math.sin(t*0.9-i*0.7)*0.03,Math.sin(t*0.5-i*0.5)*0.04,Math.sin(t*0.7-i*0.8)*(0.03+0.02*k)));g("cr1",Math.sin(t*0.9-3)*0.06);g("cr2",Math.sin(t*0.9-3.8)*0.1,Math.sin(t*0.6)*0.08);g("lab",-0.06-0.05*Math.sin(t*1.1));
  for(let i=0;i<10;i++){const q=t*(1.6+i*0.13)+i*2.1;g("g"+i,Math.sin(q)*0.22,Math.sin(q*0.7)*0.25,Math.sin(q*1.2)*0.18);g("xa"+i,Math.sin(q*1.7)*0.35,Math.sin(q*1.1+1)*0.3,Math.sin(q*1.4)*0.25);g("xb"+i,Math.sin(q*1.5+2)*0.35,Math.sin(q*1.2)*0.3,Math.sin(q*1.6+1)*0.25);}
  for(let i=0;i<6;i++){const q=(k>0.05?f*1.2:t*0.8)+i*1.05;g("fa"+i,Math.sin(q)*(0.05+0.1*k),Math.cos(q)*(0.05+0.16*k));}
  m.o[1]=Math.sin(t*0.9)*0.06+Math.abs(Math.sin(f))*0.12*k;
  let L=[0.35*k,-3.6,2.4+0.8*Math.sin(f),-3.2-1.2*Math.cos(f)],R=[0.35*k,3.6,2.4-0.8*Math.sin(f),-3.2+1.2*Math.cos(f)];
  switch(a.acc){
    case"sale":case"hunde":{const q=a.acc==="sale"?1-_ps((u-0.5)/(C.sale-1)):_ps(u/(C.hunde-0.6));m.o[1]=-13.5*q;if(a.acc==="sale"&&u<0.2)m.oc[1]=m.o[1];m.rap=20;tiemble(0.06);dobla(0.08*Math.sin(t*2));L=[1-q*0.4,-4.6,1.2+9*q,-2.6];R=[1-q*0.4,4.6,1.2+9*q,-2.6];break;} // se iza con los brazos
    case"trueno":{const q=_ps(u/(C.trueno*0.6)),w=_ps((u-C.trueno*0.8)/(C.trueno*0.2));dobla(0.11*q-0.05*w,0.2*q);g("lab",-0.75*q);m.o[2]+=0.9*q;m.o[1]+=0.5*q;tiemble(0.05*q);L=[q,-5.4,7.5+1.5*q,0.6];R=[q,5.4,7.5+1.5*q,0.6];for(let i=0;i<10;i++)g("g"+i,0.4*q);m.rap=8;break;}
    case"ola":{const q=_ps(u/0.28);dobla(-0.15*q,-0.28*q);g("lab",-0.6);m.o[2]-=1.5*q;m.o[1]-=1.1*q;L=[1,-3.9,1.5,-5.2];R=[1,3.9,1.5,-5.2];m.rap=13;break;}
    case"resaca":{const q=1-_ps((u-C.resaca+1)/1),r=Math.sin(t*2.3);dobla((-0.13+0.015*r)*q,-0.1*q);g("lab",(-0.85+0.08*r)*q);m.o[2]-=1.4*q;m.o[1]-=(1.2+0.12*r)*q;L=[q,-3.7,1.4,-4.6];R=[q,3.7,1.4,-4.6];m.rap=7;break;}
    case"alza":case"manotazo":{const [l,p,q,h]=horLugar(a.x[0]),s=l?1:-1,w=a.acc==="alza"?_ps(u/(C.alza*0.7)):1,pega=a.acc==="manotazo";
      const M=pega?[1,q,h+1.9,-p+0.9]:[w,lerp(s*4,q,0.35),11.5,1.6];if(l)R=M;else L=M;
      g("tr1",pega?-0.17:0.07*w,-s*(pega?0.12:-0.16)*w);g("tr2",pega?-0.2:0.08*w,-s*(pega?0.1:-0.14)*w);g("tr3",pega?-0.1:0);m.o[2]-=pega?1.3:-0.4*w;m.o[1]-=pega?0.5:0;g("lab",-0.3);g("de"+(l?"R":"L"),pega?-0.35:0.55*w);m.rap=pega?30:8;if(!pega)tiemble(0.02*w);break;}
    case"vomita":{const q=_ps(u/0.6),w=_ps((u-C.vomita*0.6)/0.15);dobla(0.08*q-0.2*w,0.1);g("lab",-0.5*q-0.5*w);m.o[1]-=0.6*w;for(const b of tr)g(b,0,0,Math.sin(t*16)*0.02);L=[q,-4.4,2,-3];R=[q,4.4,2,-3];m.rap=12;break;}
    case"sacude":{const q=_ps(u/C.sacude),w=1-_ps((u-C.sacude-0.1)/0.4);tr.forEach((b,i)=>g(b,0,Math.sin(t*(9+q*12)-i)*0.1*q*w,Math.sin(t*(11+q*12)-i*0.8)*0.08*q*w));for(let i=0;i<10;i++)g("g"+i,Math.sin(t*30+i)*0.4*q);L=[q,-5,6,-1];R=[q,5,6,-1];m.rap=24;break;}
  }
  m.man[0]=L;m.man[1]=R;
};
PES_FORMA.horapunta=(a,m,h,c,e)=>{
  if(!m.bri)m.bri=[0,1,2].map(i=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:horaHalo(),color:0xffd394,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.3}));s.position.z=-0.25;h["lu"+i].add(s);return s;});
  const ab=HOR_ABRE.includes(a.acc),t=performance.now()/1000;m.bk=(m.bk||0)+((ab?1:0.28)-(m.bk||0))*c;
  for(let i=0;i<3;i++){const v=!!(a.x[1]&1<<i),o=h["lu"+i];if(!v&&o.scale.x>0.5&&m.yaL)horaRompe(e,o);o.scale.setScalar(v?1:0.001);m.bri[i].material.opacity=m.bk*(0.85+0.15*Math.sin(t*23+i*5)*Math.sin(t*3.1+i));m.bri[i].scale.setScalar(1.7+1.5*m.bk);}m.yaL=1;
};
let _hoH=null;const horaHalo=()=>{if(_hoH)return _hoH;const c=mkCanvas(64,64),x=c.getContext("2d"),d=x.createRadialGradient(32,32,1,32,32,31);d.addColorStop(0,"rgba(255,255,255,1)");d.addColorStop(0.25,"rgba(255,255,255,.4)");d.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=d;x.fillRect(0,0,64,64);return _hoH=new THREE.CanvasTexture(c);};
const _hoV=new THREE.Vector3();
function horaRompe(e,o){o.updateWorldMatrix(true,false);_hoV.setFromMatrixPosition(o.matrixWorld);puff(_hoV.x,_hoV.y,_hoV.z,40,0xffd9a0,7,3,9,0.7);puff(_hoV.x,_hoV.y,_hoV.z,20,0x9fb0b4,5,3,11,1);pesOye(e,"luzrota",1.6);st.shake=Math.max(st.shake||0,0.35);}

/* ---- la ola: gente rodando una encima de otra ---- se calcula del tiempo de la acción, así todos la ven en el mismo lugar */
const HOLA={n:104,m:null,e:null};
function horaGente(){ // una persona de pocos triángulos: ropa clara (la tiñe cada copia) y piel
  const P=[],N=[],K=[],pon=(g,x,y,z,rx,rz,c)=>{g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);g=g.toNonIndexed();for(const v of g.attributes.position.array)P.push(v);for(const v of g.attributes.normal.array)N.push(v);for(let i=0;i<g.attributes.position.count;i++)K.push(...c);};
  const ropa=[1,1,1],piel=[0.95,0.72,0.6],osc=[0.42,0.4,0.42];
  pon(new THREE.CylinderGeometry(0.24,0.18,0.62,7),0,0.25,0,0,0,ropa);pon(new THREE.SphereGeometry(0.15,7,6),0,0.72,-0.03,0,0,piel);
  for(const s of [-1,1]){pon(new THREE.CylinderGeometry(0.055,0.075,0.62,5),s*0.36,0.72,-0.12,-0.4,-s*0.55,ropa);pon(new THREE.CylinderGeometry(0.03,0.055,0.36,5),s*0.56,1.1,-0.28,-0.4,-s*0.35,piel);pon(new THREE.CylinderGeometry(0.08,0.11,0.75,6),s*0.13,-0.4,0.05,0.25*s,s*0.12,osc);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("color",new THREE.Float32BufferAttribute(K,3));return g;
}
function horaOlaArma(){
  const M=HOLA.m=new THREE.InstancedMesh(horaGente(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.85,metalness:0}),HOLA.n),c=new THREE.Color(),T=[0x4c5a68,0x6e5230,0x44584c,0x66403a,0x7d7564,0x3a4160,0x5a5759,0x54415c];
  for(let i=0;i<HOLA.n;i++)M.setColorAt(i,c.setHex(T[i%8]).multiplyScalar(0.2+Math.random()*0.16));M.castShadow=M.receiveShadow=true;M.frustumCulled=false;for(let i=0;i<HOLA.n;i++)M.setMatrixAt(i,_hoM.makeScale(0,0,0));scene.add(M); // el primer cuadro se dibuja vacía: queda compilada antes de pelear
  HVI.m=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2,0.28),new THREE.MeshBasicMaterial({color:0x6e6656,side:THREE.DoubleSide}),HVI.n);HVI.m.frustumCulled=false;for(let i=0;i<HVI.n;i++)HVI.m.setMatrixAt(i,_hoM);scene.add(HVI.m);
}
const _hoM=new THREE.Matrix4(),_hoQ=new THREE.Quaternion(),_hoE=new THREE.Euler(0,0,0,"YXZ"),_hoS=new THREE.Vector3(),_hoA=i=>(Math.sin(i*127.1)*43758.5%1+1)%1;
function horaOla(e,dt){
  const a=e.pes,C=PES_T.horapunta,M=HOLA.m,[f,w]=horOla(C,a.t),r=e.g.rotation.y,fin=clamp((C.olaLargo+2-f)/5,0,1),na=Math.min(1,a.t/0.3)*fin,col=26,n4=HOLA.n/col;
  for(let i=0;i<HOLA.n;i++){
    const q=i%col,o=i/col|0,u=_hoA(i),lado=((q+0.5)/col*2-1)*w+(u-0.5)*0.5,atras=o*0.85+_hoA(i+50)*0.6,[x,z]=horMundo(e,f-0.3-atras,lado);
    const alto=[0.25,1,1.15,0.45][o%4]*(0.8+0.3*Math.sin(a.t*9+i))*(0.55+0.45*Math.sqrt(Math.max(0,1-(lado/w)**2)));
    _hoE.set(-a.t*(5+u*4)-u*6,r+(u-0.5)*1.4,(_hoA(i+9)-0.5)*1.6);M.setMatrixAt(i,_hoM.compose(_hoV.set(x,groundYAt(x,z,e.y)+0.35+alto*na,z),_hoQ.setFromEuler(_hoE),_hoS.setScalar(1.25*na+0.001)));
  }
  M.instanceMatrix.needsUpdate=true;M.visible=na>0.02;
  for(let i=0;i<3;i++){const [x,z]=horMundo(e,f+0.4,(Math.random()*2-1)*w);puff(x,groundYAt(x,z,e.y)+0.3,z,2,0x6a6056,3,2.4,1,1);}
  const [p,q]=pesRel(e,st.x,st.z),c=Math.max(Math.abs(p-f),Math.abs(q)-w,0);st.shake=Math.max(st.shake||0,0.5*clamp(1-c/16,0,1)*na);
}
// cada cuadro, aunque ella quede a la espalda: ola, viento que corre hacia su boca, temblor y murmullo
function horaCuadro(dt){
  if(!started)return;if(!HOLA.m){horaOlaArma();return;}let hay=false;
  for(const e of enemies){
    if(e.jx!=="horapunta"||e.g.visible===false||!(dt>0))continue;const a=e.pes,d=Math.hypot(st.x-e.x,st.z-e.z),m=e.zm,t=performance.now()/1000;
    if(a.acc==="ola"){hay=true;horaOla(e,dt);}
    if(a.acc==="trueno"){st.shake=Math.max(st.shake||0,0.22*clamp(1.2-d/60,0,1)*Math.min(1,a.t));
      for(let i=0;i<3;i++){const g=e.g.rotation.y+(Math.random()-0.5)*1.3,r=7+Math.random()*20,x=e.x-Math.sin(g)*r,z=e.z-Math.cos(g)*r,y=groundYAt(x,z,e.y)+0.3+Math.random()*2.5;horaViento(x,y,z,e);}}
    if(a.acc==="sale"||a.acc==="hunde"){st.shake=Math.max(st.shake||0,0.3*clamp(1.2-d/70,0,1));for(let i=0;i<3;i++){const g=Math.random()*6.28,r=2+Math.random()*2.6;puff(e.x+Math.cos(g)*r,e.y+0.3,e.z+Math.sin(g)*r,3,Math.random()<0.5?0x5c544b:0x3b3631,4,4,2,1.6);}}
    if(a.acc==="manotazo"&&a.t>=PES_T.horapunta.pega&&m.golpeN!==a.n){m.golpeN=a.n;const [,p,q,h]=horLugar(a.x[0]),[x,z]=horMundo(e,p,q);puff(x,e.y+h+0.3,z,50,0x6a6056,9,4,3,1.3);arieteOye("boom",x,z,1.6);st.shake=Math.max(st.shake||0,0.8*clamp(1.2-Math.hypot(st.x-x,st.z-z)/22,0,1));}
    if(t>(m.murT||0)){m.murT=t+1.7;pesOye(e,"multitud",m.va>0.4?1:0.75);}
  }
  if(!hay)HOLA.m.visible=false;horaHojas(dt);
}
// papeles y polvo arrastrados por el viento del túnel
const HVI={n:90,i:0,m:null,L:[]};
function horaViento(x,y,z,e){HVI.L[HVI.i++%HVI.n]={x,y,z,ex:e.x,ey:e.y+6.5,ez:e.z,t:1.3,g:Math.random()*6};}
function horaHojas(dt){
  if(!HVI.L.length){HVI.m.visible=false;return;}
  let vivo=false;for(let i=0;i<HVI.n;i++){const h=HVI.L[i];if(!h||h.t<=0){HVI.m.setMatrixAt(i,_hoM.makeScale(0,0,0));continue;}vivo=true;h.t-=dt;h.g+=dt*9;const k=1-Math.exp(-(1.9-h.t)*1.9*dt);h.x+=(h.ex-h.x)*k;h.y+=(h.ey-h.y)*k;h.z+=(h.ez-h.z)*k;
    _hoE.set(h.g,h.g*0.7,h.g*1.3);HVI.m.setMatrixAt(i,_hoM.compose(_hoV.set(h.x,h.y,h.z),_hoQ.setFromEuler(_hoE),_hoS.setScalar(Math.min(1,h.t*3))));}
  HVI.m.instanceMatrix.needsUpdate=true;HVI.m.visible=vivo;
}

/* ---- sonido ---- */
Object.assign(PES_SFX,{
  tren:v=>{tone(38,52,2,"sawtooth",0.06*v);tone(76,98,2,"square",0.018*v);_noiseBurst(2,130,"lowpass",1,0.22*v,420);for(let i=0;i<10;i++)_pgT(i*(190-i*9),()=>{_noiseBurst(0.06,900,"bandpass",2,0.07*v,500);tone(120,70,0.06,"square",0.03*v);});},
  viento:v=>{_noiseBurst(2,350,"bandpass",1.4,0.16*v,1500);},
  rompe:v=>{_noiseBurst(2.4,900,"lowpass",0.8,0.26*v,160);tone(60,34,1.2,"sawtooth",0.07*v);for(let i=0;i<9;i++)_pgT(i*150,()=>{const p=260+Math.random()*380;tone(p,p*0.7,0.35,"sawtooth",0.014*v);});},
  multitud:v=>{_noiseBurst(1.6,520,"bandpass",1.3,0.028*v,420);for(let i=0;i<7;i++)_pgT(Math.random()*1500,()=>{const p=130+Math.random()*190;tone(p,p*(0.85+Math.random()*0.2),0.16+Math.random()*0.2,"triangle",0.011*v);});},
  fierros:v=>{tone(210,95,1.1,"sawtooth",0.03*v);tone(317,160,1,"square",0.012*v);_noiseBurst(1.1,600,"bandpass",4,0.07*v,1500);},
  clamor:v=>{for(let i=0;i<8;i++){const p=220+Math.random()*300;tone(p,p*1.5,0.9,"sawtooth",0.012*v);}_noiseBurst(1,1100,"bandpass",1.5,0.08*v,2100);},
  luzrota:v=>{_noiseBurst(0.3,5200,"highpass",1,0.16*v,2600);tone(1900,300,0.4,"triangle",0.04*v);_pgT(120,()=>PES_SFX.clamor(v));}
});
PES_SON.horapunta={sale:[["tren",1.5],["clamor",1]],hunde:[["tren",1.2]],trueno:[["tren",2],["viento",1.8]],ola:[["rompe",2.2],["clamor",1.4]],resaca:[["multitud",2],["fierros",0.7]],alza:[["fierros",1.9],["clamor",0.8]],manotazo:[["latigo",1.5]],vomita:[["puertas",1.6],["multitud",1.6]],sacude:[["fierros",1.5],["clamor",1.6]]};
// a las luces solo se les puede dar con el hueco abierto o colgado de ella; las rotas ya no cuentan
function horaApunta(e,...r){const a=e.pes,z=pesApunta(e,...r);return z&&a.x[1]&1<<z-1&&(HOR_ABRE.includes(a.acc)||st.agT>0&&Math.hypot(st.x-e.x,st.z-e.z)<5)?z:0;}
Object.assign(JEFX.horapunta,{anima:pesAnima,apunta:horaApunta,cae:e=>pesCae(e,0.3),caidos:horaCuadro,probar:pesProbar,
  impacto:(e,z)=>{e.zm.gp=Math.min(0.2,(e.zm.gp||0)+(z?0.1:0.02));e.zm.gl=Math.random()*2-1;return z?"clang":"hit";}});
