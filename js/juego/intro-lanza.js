/* Metrorunners · js/juego/intro-lanza.js — lo que tiran los jefes en la huida: sale de su mano, gira, vuela en arco, deja rastro y se rompe al caer.
     roca     un bloque de hormigón con fierros, que se parte en pedazos     puerta   hojas de tren que se clavan en la calle
     agua     goterones que se estiran y revientan en una columna            chispa   una bola eléctrica que baja un rayo donde cae
   Es solo dibujo: el golpe y la marca los pone ZA.racimo con el mismo tiempo (intro-jefes.js). En red lo repite cada navegador (ZA_RED). Script clásico. */
"use strict";
const LANZA={};
function lanzaArma(){ // formas y materiales compartidos: no se botan
  if(LANZA.roca)return;
  const M=(c,r,m,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),deforma=(g,k)=>{ // mueve igual los vértices repetidos: no se abren grietas
    const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+k*Math.sin(x*9.1+y*5.3+z*7.7);p.setXYZ(i,x*f,y*f*0.85,z*f);}g.computeVertexNormals();return g;};
  Object.assign(LANZA,{roca:deforma(new THREE.IcosahedronGeometry(0.95,1),0.2),trozo:deforma(new THREE.IcosahedronGeometry(0.3,0),0.25),vara:new THREE.CylinderGeometry(0.03,0.03,1.5,6),caja:new THREE.BoxGeometry(1,1,1),gota:new THREE.SphereGeometry(0.5,12,9),
    columna:new THREE.CylinderGeometry(0.55,1,1,16,1,true).translate(0,0.5,0),hormigon:M(0x7d766b,0.95,0,{flatShading:true}),fierro:M(0x6b3d26,0.8,0.5),lata:M(0x98a3a6,0.45,0.7),franja:M(0xa8322a,0.6,0.3),vidrio:M(0x10181b,0.15,0.2),
    agua:M(0x4f7f78,0.08,0.1,{transparent:true,opacity:0.8}),espuma:new THREE.MeshBasicMaterial({color:0xc8d6cc,transparent:true,opacity:0.45,depthWrite:false,side:THREE.DoubleSide}),rayo:new THREE.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false})});
}
const lanzaMalla=(g,m,s=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=s;return o;};
const LANZA_HACE={
  roca(){const g=new THREE.Group();g.add(lanzaMalla(LANZA.roca,LANZA.hormigon));for(let i=0;i<3;i++){const v=lanzaMalla(LANZA.vara,LANZA.fierro);v.position.set(0.5-i*0.45,0.5,0.2*i);v.rotation.set(0.5*i,0,0.5-i*0.6);g.add(v);}return g;},
  puerta(){const g=new THREE.Group(),p=(w,h,d,y,m)=>{const o=lanzaMalla(LANZA.caja,m);o.scale.set(w,h,d);o.position.y=y;g.add(o);};p(1.2,2.7,0.1,0,LANZA.lata);p(0.8,0.95,0.13,0.6,LANZA.vidrio);p(1.21,0.22,0.12,-0.35,LANZA.franja);return g;},
  agua(){const g=new THREE.Group();g.add(lanzaMalla(LANZA.gota,LANZA.agua));return g;},
  chispa(){const g=new THREE.Group();g.add(glow(0x9ad8ff,2.2,2.2,0.95));for(let i=0;i<5;i++)g.add(lanzaMalla(LANZA.caja,LANZA.rayo,false));return g;}
};
// para que nada se trabe la primera vez: se preparan durante la cinemática, bajo el suelo
function lanzaPrepara(){lanzaArma();const g=new THREE.Group(),C=INT_.despierta;for(const k in LANZA_HACE)g.add(LANZA_HACE[k]());g.add(lanzaMalla(LANZA.columna,LANZA.espuma,false));g.position.set(C.x,-30,C.z);scene.add(g);compilarEn(scene);setTimeout(()=>scene.remove(g),4000);}
const _laA=new THREE.Vector3(),_laB=new THREE.Vector3(),_laQ=new THREE.Quaternion(),_laY=new THREE.Vector3(0,1,0);
// de dónde sale: la mano, la boca o el halo de quien lo tira
function lanzaMano(e,v){
  const K=e.zm&&e.zm.K,o=!K?null:e.ari?K.armL&&K.armL.wr:e.aho?K.h&&K.h.head:e.ten?K.halo:e.pes&&K.h?K.h[horLugar(e.pes.x[0])[0]?"wrR":"wrL"]:null;
  if(o)o.getWorldPosition(v);else v.set(e.x,(e.y||0)+(e.air||0)+(e.bes?34:4),e.z);return v;
}
// una vara de luz entre dos puntos del mismo grupo
function lanzaTramo(o,a,b,w){o.position.copy(a).add(b).multiplyScalar(0.5);_laB.copy(b).sub(a);const l=_laB.length()||0.01;o.quaternion.copy(_laQ.setFromUnitVectors(_laY,_laB.divideScalar(l)));o.scale.set(w,l,w);}
const LANZA_VUELA={
  roca(q,dt){q.g.rotation.x+=5.5*dt;q.g.rotation.z+=3.1*dt;if((q.r-=dt)<=0){q.r=0.035;puff(q.g.position.x,q.g.position.y,q.g.position.z,2,0x8d867a,0.8,0.4,3,0.7);}},
  puerta(q,dt){q.g.rotation.y+=2.2*dt;q.g.rotation.x+=(6+q.i)*dt;if((q.r-=dt)<=0){q.r=0.06;puff(q.g.position.x,q.g.position.y,q.g.position.z,1,0x6a6056,0.6,0.3,3,0.6);}},
  agua(q,dt,v){const b=1+0.14*Math.sin(q.t*26+q.i),l=1+Math.min(1.1,v.length()*0.035);q.g.quaternion.setFromUnitVectors(_laY,_laB.copy(v).normalize());q.g.scale.set(0.95*b/Math.sqrt(l),0.95*l,0.95/b/Math.sqrt(l));if((q.r-=dt)<=0){q.r=0.05;puff(q.g.position.x,q.g.position.y,q.g.position.z,1,0x8fb0a8,0.7,0.1,9,0.5);}},
  chispa(q){const L=q.g.children;L[0].scale.setScalar(2+0.7*Math.random());for(let i=1;i<L.length;i++){_laA.set(Math.random()-0.5,Math.random()-0.5,Math.random()-0.5).multiplyScalar(2.6);lanzaTramo(L[i],new THREE.Vector3(),_laA,0.035);}if(Math.random()<0.4)puff(q.g.position.x,q.g.position.y,q.g.position.z,1,0x9ad8ff,2,1,6,0.35);}
};
const lanzaTiembla=(x,z,k,r)=>{st.shake=Math.max(st.shake||0,k*clamp(1.2-Math.hypot(st.x-x,st.z-z)/r,0,1));};
// al caer: arma lo que queda y devuelve cuántos segundos dura
const LANZA_CAE={
  roca(q,p){
    q.g.visible=false;puff(p.x,p.y+0.4,p.z,34,0x8d867a,7,4,4,1.2);lanzaTiembla(p.x,p.z,0.6,22);
    for(let i=0;i<9;i++){const o=lanzaMalla(LANZA.trozo,LANZA.hormigon),a=i*0.7+Math.random(),s=3+Math.random()*4.5;o.position.set(p.x,p.y+0.5,p.z);o.scale.setScalar(0.6+Math.random()*1.1);q.mas.push({o,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:3.5+Math.random()*4,g:4+Math.random()*8});scene.add(o);}
    return 1.8;},
  puerta(q,p){ // queda clavada, vibrando
    q.g.position.set(p.x,p.y+0.95,p.z);q.in=0.25+Math.random()*0.35;q.g.rotation.set(q.in,q.i*2.1,0.2*(q.i-1));puff(p.x,p.y+0.3,p.z,20,0x6a6056,5,3,3,1);puff(p.x,p.y+0.5,p.z,10,0xffc070,7,4,9,0.4);arieteOye("clang",p.x,p.z,0.8);lanzaTiembla(p.x,p.z,0.5,24);return 2.4;},
  agua(q,p){
    q.g.visible=false;puff(p.x,p.y+0.4,p.z,16,0xc8d6cc,4,7,10,0.8);
    for(const [m,w] of [[LANZA.agua,0.9],[LANZA.espuma,0.6]]){const o=lanzaMalla(LANZA.columna,m,false);o.position.set(p.x,p.y,p.z);o.scale.setScalar(0.01);q.mas.push({o,col:w});scene.add(o);}
    return 0.8;},
  chispa(q,p){puff(p.x,p.y+0.4,p.z,24,0x9ad8ff,8,5,8,0.5);lanzaTiembla(p.x,p.z,0.35,16);q.g.position.set(p.x,p.y,p.z);q.g.children[0].position.y=0.4;return 0.32;}
};
const LANZA_QUEDA={
  roca(q,p,t,dt){for(const f of q.mas){if(f.o.position.y>p.y+0.12||f.vy>0){f.vy-=20*dt;f.o.position.x+=f.vx*dt;f.o.position.z+=f.vz*dt;f.o.position.y=Math.max(p.y+0.12,f.o.position.y+f.vy*dt);f.o.rotation.x+=f.g*dt;f.o.rotation.y+=f.g*0.6*dt;if(f.o.position.y<=p.y+0.121&&f.vy<-3){f.vy*=-0.35;f.vx*=0.5;f.vz*=0.5;f.g*=0.5;}}else f.vy=0;if(t>1.3)f.o.scale.multiplyScalar(Math.max(0,1-7*dt));}},
  puerta(q,p,t,dt){q.g.rotation.x=q.in+0.12*Math.exp(-5*t)*Math.sin(t*42);if(t>1.9)q.g.position.y-=5*dt;},
  agua(q,p,t){const h=4.6*Math.min(1,t/0.1)*Math.max(0.02,1-Math.max(0,t-0.22)/0.55);for(const f of q.mas)f.o.scale.set(f.col*(0.8+t),h*(f.col<0.7?1.2:1),f.col*(0.8+t));},
  chispa(q,p,t){ // el rayo baja quebrado desde 13 m, y cada cuadro por otro lado
    const L=q.g.children;L[0].scale.setScalar(Math.max(0.01,6*(1-t/0.32)));let a=new THREE.Vector3();
    for(let i=1;i<L.length;i++){const b=new THREE.Vector3(i<L.length-1?(Math.random()-0.5)*2.6:(Math.random()-0.5)*4,i*2.6,(Math.random()-0.5)*2.6);lanzaTramo(L[i],a,b,0.1*(1-t/0.4));a=b;}}
};
// o: {L: dónde cae cada una, t: segundos hasta que pega, suelta: a los cuántos sale de la mano, tipo, arco: m de más en lo alto}
ZA.lanza=(e,o)=>{
  if(SIN_DIBUJO||!LANZA_HACE[o.tipo])return null;lanzaArma();
  const P=o.L.map((p,i)=>{const g=LANZA_HACE[o.tipo]();g.visible=false;g.rotation.set(Math.random()*3,Math.random()*3,0);scene.add(g);return{p,g,i,r:0,t:0,mas:[],de:new THREE.Vector3(),sale:Math.min(o.suelta+(i%4)*0.05,o.t-0.3),fin:0};}),v=new THREE.Vector3();
  return ZA._.add({step(dt){
    let vivo=false;
    for(const q of P){
      const t=this.t;q.t=t;
      if(t<q.sale){if(!enemies.includes(e))return false;vivo=true;lanzaMano(e,q.de);if(o.tipo==="chispa"||o.tipo==="puerta"){q.g.visible=true;q.g.position.copy(q.de);q.g.scale.setScalar(clamp(t/q.sale,0.05,1));if(o.tipo==="chispa"){LANZA_VUELA.chispa(q);}}continue;}
      if(!q.fin){
        if(!q.ya){q.ya=true;q.g.visible=true;q.g.scale.setScalar(1);}
        const k=Math.min(1,(t-q.sale)/(o.t-q.sale)),y=lerp(q.de.y,q.p.y+0.3,k)+o.arco*4*k*(1-k);
        v.set(lerp(q.de.x,q.p.x,k),y,lerp(q.de.z,q.p.z,k)).sub(q.g.position).divideScalar(Math.max(dt,1e-3));q.g.position.addScaledVector(v,Math.max(dt,1e-3));LANZA_VUELA[o.tipo](q,dt,v);
        if(k>=1){q.cayo=t;q.fin=t+LANZA_CAE[o.tipo](q,q.p);}
        vivo=true;continue;
      }
      if(t<q.fin){vivo=true;LANZA_QUEDA[o.tipo](q,q.p,t-q.cayo,dt);}
      else if(q.g.parent){scene.remove(q.g);for(const f of q.mas)scene.remove(f.o);}
    }
    return vivo;
  },end(){for(const q of P){scene.remove(q.g);for(const f of q.mas)scene.remove(f.o);}}});
};
