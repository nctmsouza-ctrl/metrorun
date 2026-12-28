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
// un cuadro (lo llama updSalida)
function updMesa(){
  const T=RCB_.mesa.taza;
  TAZA.forEach((B,k)=>{
    const o=Object.keys(RECV).find(q=>RECV[q].k===k),R=RECV[o],K=OFIV[o]?.K,t=(R?.guia?0:R?.mesa||0)-T.desde[RCJ.o===o?0:1],n=Math.floor(t/T.cada),dura=T.va.reduce((x,y)=>x+y);
    if(!K||!R.mesa||R.guia||t<0||n*T.cada+dura+1>RCB_.mesa.queda-T.desde[0]||K.bulto&&K.bulto!==B){if(!B.suelta||B.toma)tazaDeja(B);if(B.K?.bulto===B)cargarBulto(B.K,null);B.K=null;return;}
    B.K=K;const y=t-n*T.cada<dura+1?tazaSorbo(K,B,t-n*T.cada):null,V=K.vivo;if(V&&y!=null)Object.assign(V,{ve:false,tx:0,ty:y,tM:0.3});
  });
}
