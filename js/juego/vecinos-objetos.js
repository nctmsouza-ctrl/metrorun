/* Metrorunners · js/juego/vecinos-objetos.js — las cosas que usa la gente de PM-01 y que se mueven: colchones y frazadas, tazones y cucharas, naipes, costura, la olla, las conservas,
   y las aspas y la rueda del ventilador. Siempre están en su lugar: cuando alguien las usa (vecinos-poses.js) pasan a su mano y después vuelven. Solo navegador.
   Script clásico: va después de recibe-mesa.js (usa su tazón) y de rescates-escena.js (la lana de la frazada). */
"use strict";
const VOB={listo:false,frazada:[],tazon:[],cuchara:[],naipes:[],ropa:[],aguja:[],aspas:null,rueda:null,palo:null,lata:null,sopa:[],caldo:null,tapa:null,guiso:null,pan:null,vel:0,giro:0};
const _vobM=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.7,...o});
function _vobPon(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o;}
// una cuchara o un cucharón: el mango nace en el origen y va hacia -y; la punta queda a l
function vobCuchara(l,m,r=0.016){
  const g=new THREE.Group();_vobPon(g,new THREE.CylinderGeometry(0.0035,0.0045,l,8),m,0,-l/2,0).scale.z=0.55;
  const c=_vobPon(g,new THREE.SphereGeometry(r,14,8,0,Math.PI*2,Math.PI/2,Math.PI/2),m,0,-l,0);c.scale.set(0.8,0.5,1.25);c.rotation.x=Math.PI/2;g.userData.l=l;return g;
}
function vecObjetos(){
  if(VOB.listo)return;VOB.listo=true;
  const S=escenas.metroScene,F=VEV_.piso,G=new THREE.Group();G.name="vecinos_cosas";S.add(G);
  // colchones en el piso y una frazada por cama
  const lana=reseFrazada(),mapa=lana.material.map,tela=_vobM(0x6f6a5c,{roughness:0.96}),funda=_vobM(0xb7b09d,{roughness:0.95}),[ca,cl,ch]=VEV_.colchon;
  const redonda=(a,h,l,r)=>{const s=new THREE.Shape(),x=a/2-r,z=l/2-r;s.absarc(x,z,r,0,Math.PI/2);s.absarc(-x,z,r,Math.PI/2,Math.PI);s.absarc(-x,-z,r,Math.PI,Math.PI*1.5);s.absarc(x,-z,r,Math.PI*1.5,Math.PI*2);
    const g=new THREE.ExtrudeGeometry(s,{depth:h-0.05,bevelThickness:0.025,bevelSize:0.022,bevelSegments:3,curveSegments:6});g.rotateX(-Math.PI/2);g.translate(0,0.025,0);return g;};
  const gc=redonda(ca-0.044,ch,cl-0.044,0.06),ga=vobAlmohada(),tono=[0xffffff,0xd8b49a,0xa9b7c4,0xc7c29a,0xb9a7a0,0x9fb3a2,0xd9c7b2,0xaeb6c9,0xc9a58c,0xb4b4a4];
  VEC_.sitios.cama.forEach((q,i)=>{
    if(q[4]<0.3){_vobPon(G,gc,tela,q[0],F,q[1]);_vobPon(G,ga,funda,q[0],F+ch-0.012,q[1]+q[5]*0.7,0,0.06*(i%3-1),0);}
    const g=new THREE.PlaneGeometry(1,1,24,44),m=new THREE.MeshStandardMaterial({map:mapa,color:tono[i],roughness:0.95,side:THREE.DoubleSide}),o=_vobPon(G,g,m,q[0],F+q[4],q[1]);
    o.rotation.y=q[5]>0?Math.PI:0;VOB.frazada[i]=o;vobFrazada(i,0,0,1);
  });
  // el tazón y la cuchara de cada puesto
  const lata=_vobM(0xa9b0b4,{metalness:0.6,roughness:0.4}),caldo=_vobM(0x6b4422,{roughness:0.25}),loza=[0xd8d2c0,0xb9c4bb,0x8fa3ad,0xc9a25e].map(c=>_vobM(c,{roughness:0.42,side:THREE.DoubleSide}));
  const perfil=new THREE.LatheGeometry([[0,0.004],[0.032,0],[0.036,0.006],[0.06,0.03],[0.07,0.058],[0.066,0.058],[0.056,0.03],[0.03,0.01],[0,0.009]].map(([x,y])=>new THREE.Vector2(x,y)),32),sopa=new THREE.CircleGeometry(0.06,28);sopa.rotateX(-Math.PI/2);
  VEV_.platos.forEach(([x,z],i)=>{
    const t=new THREE.Group();_vobPon(t,perfil,loza[i%4]);(VOB.sopa[i]=_vobPon(t,sopa,caldo,0,0.04,0)).castShadow=false;t.position.set(x,F+0.84,z);t.userData.de=t.position.clone();G.add(t);VOB.tazon[i]=t;
    VOB.cuchara[i]=vobCuchara(0.17,lata);G.add(VOB.cuchara[i]);vobCucharaEn(i);
  });
  // una mano de naipes por puesto, boca abajo sobre el carrete, a la orilla
  const papel=_vobM(0xffffff,{roughness:0.6,vertexColors:true}),gn=new THREE.BoxGeometry(0.058,0.0007,0.086);gn.translate(0,0,-0.05); // el dorso rojo va en los vértices: cada carta es una sola orden de dibujo
  {const c=new Float32Array(72),D=new THREE.Color(0x7d352b),B=new THREE.Color(0xe8e0ca);for(let i=0;i<24;i++)(i>=12&&i<16?D:B).toArray(c,i*3);gn.setAttribute("color",new THREE.BufferAttribute(c,3));gn.clearGroups();}
  VEC_.sitios.cartas.forEach((q,i)=>{
    const g=new THREE.Group(),a=Math.atan2(46.35-q[0],-77.3-q[1]);for(let k=0;k<4;k++){const c=_vobPon(g,gn,papel,0,k*0.0009,0);c.castShadow=false;}
    g.position.set(46.35-Math.sin(a)*0.36,F+0.607,-77.3-Math.cos(a)*0.36);g.rotation.y=q[2];g.userData={de:g.position.clone(),ry:q[2]};G.add(g);VOB.naipes[i]=g;
  });
  // la prenda que se está zurciendo, y su aguja
  [0x4f6470,0x7a3f35].forEach((c,i)=>{
    const o=_vobPon(G,new THREE.PlaneGeometry(1,1,18,18),new THREE.MeshStandardMaterial({color:c,roughness:0.97,side:THREE.DoubleSide,map:mapa}));o.material.map=null;VOB.ropa[i]=o;
    const n=_vobPon(G,new THREE.CylinderGeometry(0.0009,0.0003,0.05,6),lata),h=new THREE.Line(new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(18,3)),new THREE.LineBasicMaterial({color:0xe6dfca}));
    h.frustumCulled=false;G.add(h);VOB.aguja[i]={n,h};n.visible=h.visible=false;vobRopa(i,0);
  });
  // la olla en la mesa, con su cucharón de palo; y la conserva que revisan
  {const [x,y,z]=VEV_.olla,h=_vobM(0x30383b,{metalness:0.35,roughness:0.5,side:THREE.DoubleSide});
    _vobPon(G,new THREE.LatheGeometry([[0,0.004],[0.11,0],[0.125,0.012],[0.13,0.13],[0.137,0.134],[0.126,0.13],[0.12,0.015],[0,0.012]].map(([a,b])=>new THREE.Vector2(a,b)),36),h,x,y,z);
    for(const s of[-1,1])_vobPon(G,new THREE.TorusGeometry(0.03,0.006,8,16,Math.PI),h,x+s*0.13,y+0.095,z,0,0,-s*Math.PI/2);
    const c=new THREE.CircleGeometry(0.124,30);c.rotateX(-Math.PI/2);VOB.caldo=_vobPon(G,c,caldo,x,y+0.088,z);VOB.palo=vobCuchara(0.27,_vobM(0x8a6238,{roughness:0.85}),0.026);G.add(VOB.palo);vobPalo();}
  {const o=VOB.lata=new THREE.Group(),m=_vobM(0x9a4a32,{roughness:0.55});_vobPon(o,new THREE.CylinderGeometry(0.037,0.037,0.082,24),m,0,0.05,0);for(const y of[0.007,0.093])_vobPon(o,new THREE.CylinderGeometry(0.039,0.039,0.012,24),lata,0,y,0);
    o.position.set(...VEV_.lata);o.userData.de=o.position.clone();G.add(o);}
  // lo que gira del ventilador
  {const [x,z]=VEV_.ventilador,A=_vobM(0x4c5450,{metalness:0.4}),B=_vobM(0x8a9296,{metalness:0.6,roughness:0.4}),y=F+1.02,p=VOB.aspas=new THREE.Group(),r=VOB.rueda=new THREE.Group();p.position.set(x,y,z);r.position.set(...VEV_.rueda);G.add(p,r);
    for(let i=0;i<6;i++){const o=_vobPon(p,new THREE.BoxGeometry(0.2,0.42,0.012),B);o.rotation.z=i*Math.PI/3;o.translateY(0.31);o.rotateY(0.55);}
    const cil=(q,a,l,m,cz,n=24)=>_vobPon(q,new THREE.CylinderGeometry(a,a,l,n),m,0,0,cz,Math.PI/2);cil(p,0.09,0.3,A,0.03);cil(p,0.016,0.5,B,0.3);cil(p,0.075,0.04,A,0.44);
    const O=_vobM(0x7a2a1c,{metalness:0.35,roughness:0.6});_vobPon(r,new THREE.TorusGeometry(0.3,0.022,10,40),O);for(let i=0;i<4;i++)_vobPon(r,new THREE.BoxGeometry(0.58,0.03,0.02),O,0,0,0,0,0,i*Math.PI/4);
    _vobPon(r,new THREE.BoxGeometry(0.26,0.035,0.02),B,0.12,0,0.06);const m=cil(r,0.017,0.17,_vobM(0x6b4a2c,{roughness:0.8}),0.15,14);m.position.x=0.24;
    const [rx,ry]=VEV_.rueda,co=_vobM(0x1b1a18,{roughness:0.9});for(const s of[-1,1]){const a=[rx,ry+s*0.31],b=[x,y+s*0.077],l=Math.hypot(b[0]-a[0],b[1]-a[1]);_vobPon(G,new THREE.BoxGeometry(l,0.006,0.034),co,(a[0]+b[0])/2,(a[1]+b[1])/2,VEV_.rueda[2],0,0,Math.atan2(b[1]-a[1],b[0]-a[0]));}}
  mesaPuesta(G,loza,caldo);
  // lo quieto, y las piezas de cada cosa que se mueve entera, en una sola malla por material
  const mueve=[...VOB.frazada,...VOB.tazon,...VOB.cuchara,...VOB.naipes,...VOB.ropa,...VOB.aguja.map(a=>a.n),VOB.palo,VOB.lata,VOB.aspas,VOB.rueda,VOB.caldo,VOB.tapa,VOB.guiso,VOB.pan];
  juntarGrupo(G,mueve);for(const o of[...VOB.cuchara,VOB.palo,VOB.lata,VOB.aspas,VOB.rueda,VOB.tapa,VOB.pan])juntarGrupo(o,[]);
}
// la mesa puesta: un plato y un vaso por persona, la olla grande con su tapa y el pan sobre la tabla (metro-zonas.js). El pan, la tapa y el guiso cambian con la comida que queda: mesaSegun
function mesaPuesta(G,loza,caldo){
  const y=VEV_.olla[1],[ox,oz]=VEV_.mesaOlla,torno=(L,n)=>new THREE.LatheGeometry(L.map(([a,b])=>new THREE.Vector2(a,b)),n),
    plato=torno([[0,0.003],[0.062,0.002],[0.068,0.005],[0.108,0.017],[0.114,0.0195],[0.116,0.0215],[0.112,0.0225],[0.07,0.012],[0.064,0.009],[0,0.009]],44),
    vaso=torno([[0,0.002],[0.031,0],[0.034,0.003],[0.037,0.08],[0.039,0.083],[0.0375,0.086],[0.0345,0.082],[0.0315,0.008],[0,0.006]],32),asa=new THREE.TorusGeometry(0.021,0.0045,8,18,Math.PI);
  VEV_.platos.forEach(([x,z],i)=>{const s=Math.sign(+(z-oz).toFixed(2)),a=i*1.3;_vobPon(G,plato,loza[i%4],x,y,z);_vobPon(G,vaso,loza[i%4],x+0.2,y,z-s*0.1);_vobPon(G,asa,loza[i%4],x+0.2+0.036*Math.cos(a),y+0.045,z-s*0.1-0.036*Math.sin(a),0,a,-Math.PI/2);});
  const zinc=_vobM(0x7c848a,{metalness:0.45,roughness:0.42,side:THREE.DoubleSide}),negro=_vobM(0x23282c,{roughness:0.6});
  _vobPon(G,torno([[0,0.004],[0.132,0],[0.146,0.008],[0.15,0.022],[0.15,0.196],[0.156,0.2],[0.156,0.204],[0.145,0.2],[0.144,0.024],[0.136,0.012],[0,0.01]],48),zinc,ox,y,oz);
  for(const s of[-1,1])_vobPon(G,new THREE.TorusGeometry(0.034,0.007,8,18,Math.PI),zinc,ox,y+0.15,oz+s*0.148,0,Math.PI/2,s*Math.PI/2);
  const g=new THREE.CircleGeometry(0.143,36);g.rotateX(-Math.PI/2);VOB.guiso=_vobPon(G,g,caldo,ox,y+0.15,oz);
  const t=VOB.tapa=new THREE.Group();_vobPon(t,torno([[0.154,0],[0.157,0.003],[0.15,0.01],[0.11,0.022],[0.05,0.031],[0,0.033]],48),zinc);_vobPon(t,torno([[0.012,0.03],[0.009,0.042],[0.02,0.05],[0.021,0.057],[0.012,0.063],[0,0.064]],20),negro);G.add(t);
  // marraquetas: dos panes pegados, cada uno partido al medio
  const p=VOB.pan=new THREE.Group(),miga=_vobM(0x9a5f2a,{roughness:0.95}),raja=_vobM(0xcf9f63,{roughness:1}),bola=new THREE.SphereGeometry(1,22,14);p.position.set(ox-1.75,y+0.036,oz+0.02);p.rotation.y=0.3;G.add(p);
  for(const [x,z,r] of[[-0.09,-0.03,0.1],[0.085,0.015,-0.25]]){const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=r;p.add(q);for(const a of[-1,1])for(const b of[-1,1])_vobPon(q,bola,miga,a*0.037,0.026,b*0.03).scale.set(0.045,0.032,0.036);_vobPon(q,bola,raja,0,0.034,0).scale.set(0.066,0.02,0.009);}
}
// dias: para cuántos alcanza la comida. Si falta, la olla queda abierta y con un resto en el fondo, o con nada, y no hay pan
function mesaSegun(dias){
  const y=VEV_.olla[1],[x,z]=VEV_.mesaOlla,falta=dias<VOL_.gente.pocos;VOB.pan.visible=!falta;VOB.guiso.visible=dias>0;VOB.guiso.position.y=y+(falta?lerp(0.014,0.05,dias/VOL_.gente.pocos):0.158);
  if(falta){VOB.tapa.position.set(x-0.3,y+0.006,z+0.1);VOB.tapa.rotation.set(0,0.4,0);}else{VOB.tapa.position.set(x-0.035,y+0.214,z+0.02);VOB.tapa.rotation.set(0.05,0.3,0.1);} // corrida, para que salga el vapor
}
// la almohada: blanda, más baja en las puntas y hundida donde va la cabeza
function vobAlmohada(){
  const g=new THREE.SphereGeometry(1,44,28),p=g.attributes.position,e=(v,k)=>Math.sign(v)*Math.abs(v)**k;
  for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getZ(i)),y=p.getY(i),c=r?p.getX(i)/r:0,s=r?p.getZ(i)/r:0,x=0.24*e(c,0.45)*r**0.55,z=0.155*e(s,0.45)*r**0.55;
    p.setXYZ(i,x,0.05+0.052*e(y,0.8)-(y>0?0.05*Math.exp(-((x/0.11)**2)-(z/0.1)**2)*Math.min(1,y*2):0)+(y>0?0.004*Math.sin(x*31+z*17):0),z);}
  g.computeVertexNormals();return g;
}
/* la frazada de la cama i. sube: 0 doblada a los pies, 1 hasta el pecho, 2 sobre la cara · cuerpo: cuánto hay alguien debajo · al: su alto. En su marco la cabeza queda hacia -z */
const VOB_BULTO=[[-0.95,0.08,0.05],[-0.86,0.11,0.15],[-0.76,0.13,0.235],[-0.68,0.13,0.25],[-0.6,0.24,0.25],[-0.32,0.36,0.29],[-0.12,0.37,0.33],[0.05,0.37,0.33],[0.2,0.35,0.32],[0.38,0.29,0.33],[0.52,0.27,0.31],[0.62,0.24,0.31],[0.72,0.24,0.4],[0.85,0.24,0.41],[0.93,0.14,0.06],[1.2,0.05,0]];
// tapado entero y de espaldas: cabeza sobre la almohada, pecho, caderas, rodillas y la punta de los pies. Más bajo que quien duerme, que dobla las piernas y se pone la mano en la guata
const VOB_TAPADO=[[-1,0.13,0.07],[-0.93,0.1,0.15],[-0.84,0.075,0.25],[-0.76,0.08,0.245],[-0.68,0.1,0.175],[-0.6,0.19,0.185],[-0.45,0.21,0.225],[-0.25,0.2,0.2],[-0.05,0.19,0.18],[0.12,0.175,0.17],[0.35,0.14,0.135],[0.5,0.13,0.135],[0.7,0.11,0.1],[0.8,0.1,0.13],[0.88,0.1,0.215],[0.93,0.1,0.18],[1,0.09,0.03],[1.2,0.05,0]];
const vobSube=al=>Math.max(0,1-al)*0.68; // m que se corre hacia la almohada el que es más bajo, para que la cabeza le quede encima
function vobFrazada(i,sube,cuerpo,al){
  const o=VOB.frazada[i],k=sube+cuerpo*10+al*100;if(!o||Math.abs((o.k??-1)-k)<0.002)return;o.k=k;
  const p=o.geometry.attributes.position,q=VEC_.sitios.cama[i],piso=q[4]<0.3,mitad=(piso?VEV_.colchon[0]:0.98)/2,an=(piso?0.96:0.94),e=vobSube(al),fin=Math.max(0.84,0.95*al-e)*(piso?1:1.03),tapa=sube>1,z0=tapa?-0.99*al-e:lerp(fin-0.36,-0.28*al-e,sube),N=24,M=44,B=tapa?VOB_TAPADO:VOB_BULTO;
  for(let j=0;j<=M;j++)for(let c=0;c<=N;c++){
    const f=j/M,z=z0+(fin-z0)*f,x=(c/N-0.5)*an,Z=(z+e)/al;let n=1;while(n<B.length-1&&Z>B[n][0])n++;
    const a=B[n-1],b=B[n],t=suave(clamp((Z-a[0])/(b[0]-a[0]),0,1)),w=lerp(a[1],b[1],t)*al,h=lerp(a[2],b[2],t)*al*cuerpo*(1-0.22*Math.min(1,Math.abs(x)/w)**2),d=Math.max(0,Math.abs(x)-w);
    const pliegue=tapa?0.011*Math.sin(x*34+z*7+1.4*Math.sin(z*5+i))*suave(clamp(d/0.09,0,1))-0.022*Math.exp(-((x/0.045)**2))*clamp((Z-0.1)/0.2,0,1)*clamp((0.95-Z)/0.1,0,1):Math.max(0,1-sube)*(0.035+0.03*Math.sin(f*Math.PI*5+0.4*Math.sin(x*9)))*Math.sin(Math.PI*clamp(f*1.02,0,1))**0.4;
    let y=0.02+h*Math.exp(-d*d*(tapa?95:70))+pliegue+0.005*Math.sin(x*29+z*15+i)+0.006*Math.sin(z*23-x*11+i*2)+(j<2?0.012:0);
    if(tapa){const [pw,pz,pl,ph]=piso?[0.27,-0.7,0.18,0.125]:[0.31,-0.66,0.26,0.115];y=Math.max(y,ph*(1-suave(clamp((Math.abs(x)-pw)/0.06,0,1)))*(1-suave(clamp((Math.abs(z-pz)-pl)/0.05,0,1))));} // la almohada por debajo
    if(Math.abs(x)>mitad)y=Math.max(y-(Math.abs(x)-mitad)*(piso?1.6:1),-q[4]+0.036); // por el lado cae, hasta el piso
    p.setXYZ(j*(N+1)+c,x,y,z);
  }
  p.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();
}
// la prenda i: k 0, doblada sobre la mesa; 1, abierta en la falda de quien la cose. p: [x, y, z, giro] de la falda
function vobRopa(i,k,p){
  const o=VOB.ropa[i],[mx,mz]=VEV_.costura[i],g=VEC_.sitios.costura[i][2],e=suave(k),A=o.geometry.attributes.position;
  if(o.k!==k){o.k=k;const an=lerp(0.24,0.42,e),la=lerp(0.19,0.5,e);
    for(let j=0;j<=18;j++)for(let c=0;c<=18;c++){
      const u=c/18-0.5,v=j/18-0.5,x=u*an,z=v*la,doblez=(1-e)*(0.03+0.012*Math.sin(v*9)*Math.cos(u*4))*Math.min(1,(0.5-Math.abs(u))*9,(0.5-Math.abs(v))*9),muslo=0.045*Math.cos(Math.min(1.57,Math.abs(Math.abs(x)-0.09)*14))-0.55*Math.max(0,Math.abs(x)-0.15)-0.9*Math.max(0,-z-0.17);
      A.setXYZ(j*19+c,x,0.006+doblez+e*(muslo+0.007*Math.sin(x*41+z*19)+0.006*Math.sin(z*37-x*23)),z);}
    A.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();}
  const y0=VEV_.piso+0.825;if(p&&k>0){o.position.set(lerp(mx,p[0],e),lerp(y0,p[1],e)+0.09*Math.sin(Math.PI*e),lerp(mz,p[2],e));o.rotation.y=p[3];}else{o.position.set(mx,y0,mz);o.rotation.y=g;}
}
// la cuchara, apoyada en su tazón
function vobCucharaEn(i){const c=VOB.cuchara[i],t=VOB.tazon[i];if(c.parent!==t){t.add(c);}c.position.set(0.075,0.115,0.02);c.rotation.set(0.1,0.3,-0.85);}
function vobPalo(){const [x,y,z]=VEV_.olla;VOB.palo.position.set(x+0.16,y+0.225,z+0.09);VOB.palo.rotation.set(0.35,0,-0.6);}
// lo que está sin nadie vuelve solo a su lugar (por si quien lo usaba se fue de golpe: al cargar otra partida)
function vobSuelta(o){o.position.copy(o.userData.de);o.rotation.set(0,o.userData.ry||0,0);}
// de lejos, lo que cabe en una mano no se ve y sí cuesta: se apaga
function vobLejos(){
  if(!VOB.listo||(VOB.cu=(VOB.cu||0)+1)%12)return;
  const c=camera.position,L=[...VOB.tazon,...VOB.naipes,VOB.palo,VOB.lata];for(const o of L)o.visible=Math.hypot(o.position.x-c.x,o.position.z-c.z)<11;
  VOB.cuchara.forEach((o,i)=>{o.visible=VOB.tazon[i].visible;});
}
// aspas: giran con quien da vueltas a la rueda, o solas cuando la base tiene corriente
function vobVentilador(dt,fuerza){
  if(!VOB.listo)return;VOB.vel+=(fuerza-VOB.vel)*(1-Math.exp(-dt*(fuerza>VOB.vel?0.9:0.5)));VOB.aspas.rotation.z-=dt*VOB.vel*14;
}
// el elástico del alfiletero de Sonia: el cojín ya viene en su malla; sin esto parecía pegado a la muñeca
function vobElastico(K){
  let m=null;K.player.traverse(q=>{if(!m&&q.isSkinnedMesh)m=q;});const E=VEV_.elastico,i=m?m.geometry.userData.huesos.indexOf("elL"):-1;if(i<0)return;
  const [a,l,r]=E.mide,g=new THREE.LatheGeometry([[r,-l/2],[r+0.0016,-l/2+0.001],[r+0.0021,0],[r+0.0016,l/2-0.001],[r,l/2]].map(([x,y])=>new THREE.Vector2(x,y)),28),G=new THREE.Group();
  g.scale(a,1,1);G.applyMatrix4(m.skeleton.boneInverses[i]);const b=_vobPon(new THREE.Group(),g,_vobM(E.color,{roughness:0.9}),...E.en);G.add(b);m.skeleton.bones[i].add(G);
}
