/* Metrorunners · js/juego/recibe-caja.js — quien te recibe carga en un cajón lo mejor que trajiste: lo mira, te mira, lo deja en la mesa del comedor y ahí queda hasta que sales.
   La postura es la de llevar bultos (personajes-carga.js); quién espera y por dónde se va, en recibe-vista.js; números, en CONFIG.volver.recibe.caja.
   Solo navegador. Script clásico: va después de recibe-vista.js. */
"use strict";
const RCJ={o:null,L:[],puesto:null,clave:""}; // o: quién la lleva · L: [id, cuántos] · puesto: el bulto, con su malla y sus asas
// cajón de tablas con dos asas de cuerda, la base en el origen
function recibeCajon(){
  const [w,h,d]=RCB_.caja.mide,g=new THREE.Group(),m=pcMat(0x9a7448),n=pcMat(0x7d5c38),e=0.014,alto=h/2-0.006;
  pcCaja(g,w-0.01,e,d-0.01,0,e/2,0,n);
  for(let i=0;i<2;i++){const y=0.004+alto/2+i*(alto+0.008);for(const s of [-1,1]){pcCaja(g,w,alto,e,0,y,s*(d-e)/2,i?m:n);pcCaja(g,e,alto,d-2*e,s*(w-e)/2,y,0,i?n:m);}}
  for(const s of [-1,1])for(const z of [-1,1])pcCaja(g,0.026,h-0.006,0.026,s*(w/2-e-0.013),h/2,z*(d/2-e-0.013),n);
  const asa=new THREE.TorusGeometry(0.055,0.011,8,18,Math.PI);asa.scale(1,0.75,1);
  for(const s of [-1,1]){const o=pcPone(g,asa,pcMat(0xb79a68,1),s*(w/2+0.012),h*0.62,0,0,Math.PI/2,0);o.rotation.z=0;o.scale.y=1;}
  return g;
}
// las cosas, paradas y apoyadas en el fondo; las largas, atravesadas sobre el borde. Devuelve null mientras algún modelo no esté abierto
function recibeLlena(L){
  const [w,h,d]=RCB_.caja.mide,ids=L.flatMap(([id,n])=>Array(Math.min(n,RCB_.caja.iguales)).fill(id)).slice(0,RCB_.caja.cosas);sueloArchivo();
  if(!ids.map(id=>sueloMalla(sueloModelo(id))).every(Boolean))return null;
  const g=recibeCajon(),caben=[],come=ids.indexOf("conservas");
  if(come>=0){ // la comida, entera y al medio, asomada: es lo que todos miran. Lo demás no cabe
    const m=sueloModelo("conservas"),geo=SUV.geo[m],s=geo.boundingBox.getSize(new THREE.Vector3()),o=new THREE.Mesh(geo,sueloMalla(m).material),k=Math.min((w-0.04)/s.x,(d-0.03)/s.z,1.3);
    o.scale.setScalar(k);o.position.y=Math.max(0.016,h*1.35-s.y*k)-geo.boundingBox.min.y*k;o.castShadow=o.receiveShadow=true;o.userData.id="conservas";g.add(o);return g;
  }
  const n=ids.length,cols=Math.ceil(n/2);
  for(const id of ids){
    const geo=SUV.geo[sueloModelo(id)],s=geo.boundingBox.getSize(new THREE.Vector3()),o=new THREE.Mesh(geo,sueloMalla(sueloModelo(id)).material);o.castShadow=o.receiveShadow=true;o.userData.id=id;
    if(Math.max(s.x,s.z)>w){o.scale.setScalar(Math.min(1,w*1.5/Math.max(s.x,s.z)));if(s.z>s.x)o.rotation.y=Math.PI/2;o.position.set(0,h-geo.boundingBox.min.y*o.scale.y,0);g.add(o);continue;}
    caben.push([o,s,geo]);
  }
  caben.forEach(([o,s,geo],i)=>{
    const fila=n>2?i%2:0,filas=n>2?2:1,c=n>2?i>>1:i,cs=n>2?cols:n,cw=(w-0.05)/cs,cd=(d-0.05)/filas,k=Math.min(1.5,cw*1.08/s.x,cd*1.15/s.z,h*1.7/s.y),y=Math.max(0.014,h*1.12-s.y*k); // asoman del borde aunque sean bajas
    o.scale.setScalar(k);o.rotation.y=(i%2?-0.22:0.16);o.position.set((c-(cs-1)/2)*cw,y-geo.boundingBox.min.y*k,(fila-(filas-1)/2)*cd);g.add(o);
  });
  return g;
}
const recibeCarga=(o,L)=>{recibeSuelta();if(L.length)Object.assign(RCJ,{o,L});};
function recibeSuelta(){const K=OFIV[RCJ.o]?.K;if(K&&RCJ.puesto&&K.bulto===RCJ.puesto)cargarBulto(K,null);RCJ.puesto?.malla.parent?.remove(RCJ.puesto.malla);Object.assign(RCJ,{o:null,L:[],puesto:null});}
// un cuadro (lo llama updSalida): se la pone en las manos apenas están los modelos; si no alcanzó a dejarla, la guarda cuando no lo miras
function updCaja(){
  const K=OFIV[RCJ.o]?.K;if(!K)return;
  if(!RCJ.puesto){const m=recibeLlena(RCJ.L);if(!m)return;const [w,h]=RCB_.caja.mide;RCJ.puesto={malla:m,asa:[w/2+0.018,h*0.62+0.04,0],radio:0.011,sube:new THREE.Vector3(),vuelca:0};cargarBulto(K,RCJ.puesto);}
  const B=RCJ.puesto,R=RECV[RCJ.o];recibeMuestra(R?.va>0?RCB_.espera-R.va:1e9);
  if(ciclo.fuera)return recibeSuelta();
  if(B.suelta){if(K.bulto===B&&K.bultoW<0.02)cargarBulto(K,null);return;} // queda en la mesa hasta que sales
  if(R)return recibeDeja(K,R.mesa||0);
  const p=K.player.position,x=p.x-st.x,z=p.z-st.z,d=Math.hypot(x,z);if(d>RCB_.caja.lejos||-(x*Math.sin(cam.yaw)+z*Math.cos(cam.yaw))<0)recibeSuelta();
}
// la baja a la mesa del comedor y la suelta. t: s que lleva parado ahí
function recibeDeja(K,t){
  const M=RCB_.mesa,B=RCJ.puesto,[de,dura]=M.baja;if(t<=de)return;
  B.donde=B.donde||new THREE.Vector3(...M.caja);B.baja=suave(clamp((t-de)/dura,0,1));if(t>de+dura+0.15&&K.bulto===B)cargaSuelta(K,escenas.metroScene);
}
// la levanta, la inclina hacia ti con un par de sacudidas cortas y la vuelve a bajar. t: s desde que llegaste
function recibeMuestra(t){
  const [de,a]=RCB_.caja.muestra,[y,z,g]=RCB_.caja.alza,s=suave(clamp((t-de)/0.5,0,1))*suave(clamp((a-t)/0.6,0,1)),w=Math.sin(clamp((t-de-0.55)/0.9,0,1)*Math.PI*4);
  RCJ.puesto.sube.set(0,(y+0.014*w)*s,z*s);RCJ.puesto.vuelca=(g+0.05*w)*s;
}
// mientras espera, baja la vista un momento a lo que trae y vuelve a mirarte (si te le paras al frente, no te la quita: reposoVive)
function recibeMiraCaja(V,va){const [de,a]=RCB_.caja.mira,t=RCB_.espera-va;V.ve=!(t>de&&t<a);if(!V.ve){V.tx=0;V.ty=-0.5;}}
