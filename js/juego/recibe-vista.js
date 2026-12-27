/* Metrorunners · js/juego/recibe-vista.js — quién te espera al volver: uno de los que viven en PM-01 (OFI_) está en la compuerta, al lado de un farol, te dice algo de cómo llegaste
   y después se va caminando a su puesto. Dónde se para, su camino y sus frases, en CONFIG.volver.recibe. Cada pantalla ve su propia vuelta, como con la mirada (oficioDonde).
   Solo navegador. Script clásico: va después de racha-vista.js. */
"use strict";
const RCB_=CONFIG.volver.recibe;
const RECV={}; // quién espera -> {va, i, t, x, z, dice, saluda} · va: s que le quedan ahí · i: tramo del camino · t: última hora vista, en s · dice: lo que falta decir · saluda: s hasta levantar la mano
const RES_=CONFIG.volver.reservas,RESV={}; // lo guardado que se ve en la tarima, por mueble
const datoPremio=()=>backpack.items[Object.keys(datoDe(ciclo.alijo).da)[0]].name; // la primera cosa del dato es la que se nombra
// cambia solo cuando no se está mirando: nada aparece de golpe
function updReservas(){
  if(!ciclo.fuera&&Math.hypot(st.x-RES_.hay[2][1],st.z-RES_.z)<RES_.lejos)return;
  const A=ciclo.alijo.stock;for(const [id,,n,L] of RES_.hay)if(RESV[id])RESV[id].visible=Object.keys(A).reduce((t,k)=>t+(L.includes(k)||L[0]==="balas"&&CONFIG.municion[k]?A[k]:0),0)>=n;
}
const recibePuede=o=>oficioEsta(o)&&!(o==="mecanico"&&linNachoFuera());
function recibeInstalar(){const [x,y,z]=RCB_.farol,f=rubenFarol();f.position.set(x,y,z);f.name="farol_entrada";escenas.metroScene.add(f);
  // de afuera entra frío por la junta de la compuerta; las reservas y la gente, en luz tibia. Resplandores pintados, sin sumar luces
  for(const [c,w,h,k,p,r] of RCB_.luces){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:glowTex,color:c,transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4}));m.position.set(...p);m.rotation.set(...r);m.material.color.multiplyScalar(2*k);m.name="luz_entrada";escenas.metroScene.add(m);}
  for(const [id,rx] of RES_.hay)if(hasModel("prop_"+id)){const m=RESV[id]=new THREE.Mesh(...muebleGLB("prop_"+id));m.position.set(rx,RES_.y,RES_.z);m.rotation.y=Math.PI;m.name="reserva_"+id;m.castShadow=m.receiveShadow=true;m.visible=false;escenas.metroScene.add(conLOD(m));}
  const ia=escenas.get("metro-pm01").interactables.find(q=>q.id==="salir"),txt=ia?.txt;if(ia)Object.defineProperty(ia,"txt",{get:()=>SAL.t>0&&datoHay()>=0?"COMPUERTA · Salir por: "+datoPremio():txt}); // mientras dura el cierre, la puerta nombra el premio
} // una vez, al crear las escenas
// lo que dice: primero lo que se te nota (herido, infectado), después lo que lograste y lo que traes
function recibeFrase(o,d){
  const q=OFI_[o],F=RCB_.quienes[o],de=L=>L[prog.sal.n%L.length];
  if(q.infectado&&st.inf>0)return q.infectado;
  if(q.herido&&st.hp<hpMax()*0.5)return q.herido;
  if(d.sube&&d.r>=RCB_.racha)return de(F.racha).replace("%",d.r);
  if(d.trae.length)return de(F.trae).replace("%",backpack.items[d.trae[0][0]].name.toLowerCase());
  return de(F.vuelve);
}
// d: lo mismo que muestra el cierre (salidaCierra). Se turnan los que ya viven en la base
function recibeLlega(d){
  const L=Object.keys(RCB_.quienes).filter(recibePuede);for(const o in RECV)delete RECV[o];
  const n=prog.sal.n%(L.length||1),sube=prog.lvl>d.lvl;
  [...L.slice(n),...L.slice(0,n)].slice(0,sube?2:1).forEach((o,k)=>{const [x,z]=k?RCB_.sitio2:RCB_.sitio; // si se subió de nivel, vienen los dos; habla uno solo
    RECV[o]={va:RCB_.espera+k,i:0,t:0,x,z,dice:k?"":recibeFrase(o,d),saluda:RCB_.habla+k*0.7};OFIV.dicho.add(o);}); // ya se saludaron
}
// un paso del que recibe; r: dónde estaría por su ronda, que es donde termina
function recibePaso(o,t,r){
  const R=RECV[o];if(!R)return r;
  if(ciclo.fuera){delete RECV[o];return r;}
  const dt=clamp(t-(R.t||t),0,0.1);R.t=t;
  if(R.va>0){
    const V=OFIV[o]?.K.vivo;if(V){V.ve=true;V.tM=1;if(R.saluda!=null&&(R.saluda-=dt)<0){R.saluda=null;Object.assign(V,{g:"saluda",u:0,d:RCB_.saluda,l:1});}} // no te quita la vista de encima, y al hablar levanta la mano (personajes-reposo.js)
    if(R.dice&&R.va<RCB_.espera-RCB_.habla){oficioDice(o,R.dice,true);R.dice="";}
    R.va=!R.dice&&Math.hypot(st.x-R.x,st.z-R.z)>RCB_.lejos?0:R.va-dt;
    return{x:R.x,z:R.z,face:Math.atan2(R.x-st.x,R.z-st.z),vel:0};
  }
  const C=RCB_.quienes[o].camino,[x,z]=C[R.i]||[r.x,r.z],dx=x-R.x,dz=z-R.z,d=Math.hypot(dx,dz),p=RCB_.vel*dt;
  if(d<=Math.max(p,0.02)){R.x=x;R.z=z;if(R.i++>=C.length){delete RECV[o];return r;}}
  else{R.x+=dx/d*p;R.z+=dz/d*p;}
  return{x:R.x,z:R.z,face:d>0.02?Math.atan2(-dx,-dz):r.face,vel:RCB_.vel};
}
