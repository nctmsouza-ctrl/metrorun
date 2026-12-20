/* Metrorunners · js/juego/compresores.js — los compresores de la calle que rellenan parte del filtro (CONFIG.aire.compresores): el aparato, su luz y usarlo con E.
   La regla de una vez por salida está en aire.js; en red la aplica el servidor (red-ciclo.js) y avisa con el suceso "compresor".
   No tienen choque, como los muebles de saqueo. Script clásico: el orden de carga de index.html importa. */
"use strict";
const COMPRESORES=[];
function compresorUsar(id){
  if(ciclo.aire.cartucho.seg>=filtroLleno()-1){toast("TU FILTRO ESTÁ LLENO","#83ffd7",true);return;}
  if(enRed)misionPide("aire","compresor",id);
  else if(compresorToma(ciclo.comp,id,st)){compresorListo(id);cicloGuardar();}
}
function compresorListo(id){
  ciclo.comp.add(id);compresorCarga(ciclo.aire);
  sfx("recoge");toast("FILTRO +"+Math.round(AIRE_.compresores.da*100)+" %","#83ffd7",true);
}
for(const q of AIRE_.compresores.puntos){
  const g=new THREE.Group(),hay=hasModel("prop_compresor"),geo=hay?glbGeometry("prop_compresor"):new THREE.BoxGeometry(1,0.8,0.65).translate(0,0.4,0);
  const m=new THREE.Mesh(geo,hay?matPiel(geo,false,1.5):new THREE.MeshStandardMaterial({color:0x8a6a2c,roughness:0.8}));
  const luz=glow(0x5dffa0,0.5,0.5,0.8);luz.position.set(0.3,0.95,0.2); // encendida: te queda aire ahí
  m.castShadow=m.receiveShadow=true;g.add(hay?conLOD(m):m,luz);
  g.position.set(q.x,q.y,q.z);g.rotation.y=q.giro;g.visible=false;scene.add(g);
  COMPRESORES.push({id:q.id,g,luz});
  USE.push({x:q.x,y:q.y,z:q.z,r:AIRE_.compresores.r,txt:"COMPRESOR · RECARGAR FILTRO",propia:true,si:()=>ciclo.on&&!red.duelo&&!ciclo.comp.has(q.id),fn:()=>compresorUsar(q.id)});
}
// un cuadro, en la superficie (lo llama updCiclo)
function updCompresores(){
  for(const c of COMPRESORES){
    c.g.visible=Math.hypot(c.g.position.x-st.x,c.g.position.z-st.z)<120;
    c.luz.visible=!ciclo.comp.has(c.id);
  }
}
