/* Metrorunners · js/juego/recibe-mesa.js — mientras se quedan en el comedor (recibe-vista.js), cada tanto estiran la mano, toman su tazón, beben un sorbo y lo dejan donde estaba.
   La mano es la de llevar bultos, con una sola (personajes-carga.js); números, en CONFIG.volver.recibe.mesa.taza. Solo navegador. Script clásico: va después de recibe-caja.js. */
"use strict";
const TAZA=[]; // el tazón de cada sitio: el bulto, con su malla
// de lata enlozada, con el asa hacia afuera y té adentro. La base en el origen
function tazaMalla(){
  const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xd8d2c0,roughness:0.42,side:THREE.DoubleSide}),b=new THREE.MeshStandardMaterial({color:0x2c4660,roughness:0.5}),pon=(geo,q,x=0,y=0)=>{const o=new THREE.Mesh(geo,q);o.position.set(x,y,0);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  pon(new THREE.LatheGeometry([[0,0.002],[0.033,0],[0.036,0.004],[0.037,0.082]].map(([x,y])=>new THREE.Vector2(x,y)),28),m);
  pon(new THREE.TorusGeometry(0.037,0.0022,8,32),b,0,0.082).rotation.x=Math.PI/2;
  pon(new THREE.CircleGeometry(0.0345,24),new THREE.MeshStandardMaterial({color:0x3a2110,roughness:0.2}),0,0.066).rotation.x=-Math.PI/2;
  pon(new THREE.TorusGeometry(0.02,0.004,8,20,Math.PI),b,0.036,0.043).rotation.z=-Math.PI/2;
  return g;
}
function mesaInstalar(){const T=RCB_.mesa.taza;T.sitios.forEach((p,i)=>{const malla=tazaMalla();juntarGrupo(malla,[],true);malla.position.set(...p);malla.rotation.y=RCB_.mesa.mira+Math.PI;malla.name="taza_"+i;escenas.metroScene.add(malla);
  TAZA[i]={malla,una:1,parada:true,asa:[0,0.043,0],radio:0.037,cede:0.7,vuelca:0,suelta:true,toma:false,baja:1,p:new THREE.Vector3(),de:new THREE.Vector3(),donde:new THREE.Vector3(...p)};});}
// vuelve a su lugar en la mesa y la mano queda libre
function tazaDeja(B){B.suelta=true;B.toma=false;B.baja=1;B.vuelca=0;escenas.metroScene.add(B.malla);B.malla.position.copy(B.donde);B.malla.rotation.set(0,RCB_.mesa.mira+Math.PI,0);}
// un sorbo. t: s desde que empieza. Devuelve hacia dónde va la vista (rad, + arriba), o null si terminó
function tazaSorbo(K,B,t){
  const [a,b,c,d]=RCB_.mesa.taza.va,fin=a+b+c+d,s=suave(clamp((t-a)/b,0,1))*(1-suave(clamp((t-a-b-c)/d,0,1))),v=suave(clamp((t-a-b*0.8)/0.45,0,1))*(1-suave(clamp((t-a-b-c+0.4)/0.45,0,1)));
  if(t>=fin){if(!B.suelta)tazaDeja(B);if(K.bulto===B&&K.bultoW<0.02)cargarBulto(K,null);return K.bulto===B?-0.3:null;}
  if(!K.bulto){B.toma=true;cargarBulto(K,B);}
  if(t>a&&B.suelta){B.suelta=false;K.chest.attach(B.malla);}
  K.chest.updateWorldMatrix(true,false);K.head.updateWorldMatrix(true,false);
  K.chest.worldToLocal(K.head.localToWorld(B.de.set(...RCB_.mesa.taza.boca)));B.baja=1-s;B.vuelca=RCB_.mesa.taza.vuelca*v;
  return lerp(-0.45,0.16,s);
}
// las conservas que trajiste, abiertas al lado de cada tazón: una por persona que come. Se ponen apenas parte el cajón, mientras no miras la mesa de cerca
const LATAS=[];
function lataMalla(color,cerrada){
  const g=new THREE.Group(),zinc=new THREE.MeshStandardMaterial({color:0xc4cacc,metalness:0.15,roughness:0.5,side:THREE.DoubleSide}),pon=(geo,m,y,x=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,0);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  pon(new THREE.LatheGeometry([[0,0.002],[0.041,0],[0.043,0.004],[0.041,0.008],[0.041,0.104],[0.043,0.108],[0.041,0.112]].map(([x,y])=>new THREE.Vector2(x,y)),28),zinc,0);
  pon(new THREE.CylinderGeometry(0.0418,0.0418,0.08,28,1,true),new THREE.MeshStandardMaterial({color,roughness:0.6}),0.056);
  pon(new THREE.CylinderGeometry(0.0421,0.0421,0.026,28,1,true),new THREE.MeshStandardMaterial({color:0xe6dcc0,roughness:0.7}),0.06);
  if(cerrada){pon(new THREE.CircleGeometry(0.0405,28),zinc,0.108).rotation.x=-Math.PI/2;return g;}
  pon(new THREE.CircleGeometry(0.04,28),new THREE.MeshStandardMaterial({color:0xb9702c,roughness:0.25}),0.095).rotation.x=-Math.PI/2;
  const t=pon(new THREE.CylinderGeometry(0.039,0.039,0.0015,28),new THREE.MeshStandardMaterial({color:0x767d80,metalness:0.4,roughness:0.55}),0.132,-0.066);t.rotation.z=0.75; // la tapa, doblada hacia atrás
  return g;
}
function updLatas(){
  const m=RCA.mesa,L=RCB_.mesa.latas,hay=m&&!ciclo.fuera&&RCJ.L.some(([id])=>id==="conservas"),v=VECV.v;
  if(ciclo.fuera)for(const o of LATAS)if(o)o.visible=false;if(!hay)return; // quedan ahí hasta que sales
  if(!VOB.listo)return;
  const x=RCB_.mesa.caja[0]-st.x,z=RCB_.mesa.caja[2]-st.z,d=Math.hypot(x,z);if(d<L.lejos&&-(x*Math.sin(cam.yaw)+z*Math.cos(cam.yaw))>0)return;
  for(const k of [...m.pone,...vecVivos(v).filter(id=>v.g[id].en==="mesa").map(id=>v.g[id].k)]){ // las sillas que se van a ocupar y las que ya lo están
    const t=VOB.tazon[k];if(!t)continue;
    if(!LATAS[k]){LATAS[k]=lataMalla(L.color[k%L.color.length]);const o=lataMalla(L.color[(k+1)%L.color.length],true);o.position.set(...L.otra);LATAS[k].add(o);LATAS[k].scale.setScalar(L.talla);juntarGrupo(LATAS[k],[],true);escenas.metroScene.add(LATAS[k]);}
    const p=t.userData.de,q=L.medio,a=q[0]-p.x,b=q[1]-p.z,h=Math.hypot(a,b);
    LATAS[k].position.set(p.x+(a*L.sep[0]-b*L.sep[1])/h,RCB_.mesa.caja[1],p.z+(b*L.sep[0]+a*L.sep[1])/h);LATAS[k].rotation.y=k*0.5;LATAS[k].visible=true;
  }
}
// un cuadro (lo llama updSalida)
function updMesa(){
  updLatas();
  const T=RCB_.mesa.taza;
  TAZA.forEach((B,k)=>{
    const o=Object.keys(RECV).find(q=>RECV[q].k===k),R=RECV[o],K=OFIV[o]?.K,t=(R?.guia?0:R?.mesa||0)-T.desde[RCJ.o===o?0:1],n=Math.floor(t/T.cada),dura=T.va.reduce((x,y)=>x+y);
    if(!K||!R.mesa||R.guia||t<0||n*T.cada+dura+1>RCB_.mesa.queda-T.desde[0]||K.bulto&&K.bulto!==B){if(!B.suelta||B.toma)tazaDeja(B);if(B.K?.bulto===B)cargarBulto(B.K,null);B.K=null;return;}
    B.K=K;const y=t-n*T.cada<dura+1?tazaSorbo(K,B,t-n*T.cada):null,V=K.vivo;if(V&&y!=null)Object.assign(V,{ve:false,tx:0,ty:y,tM:0.3});
  });
}
