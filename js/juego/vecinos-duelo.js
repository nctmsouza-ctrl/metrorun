/* Metrorunners · js/juego/vecinos-duelo.js — cuando alguien de PM-01 muere: queda en su cama, tapado, con una vela al lado, y los que lo querían se quedan de pie junto a él.
   Después la cama queda hecha, la vela apagada, y en la mesa su tazón dado vuelta frente a una silla que nadie usa. Sin agonía y sin que nada cambie delante de quien mira.
   Quién murió y quién acompaña lo dice vecinos.js; los números, CONFIG.vecinosVista.duelo. Solo navegador. Script clásico: va después de vecinos-falta.js. */
"use strict";
const VED_=VEV_.duelo,VED={cama:{},tazon:{},vela:{},grave:{}}; // cama: id -> "" | "tapada" | "hecha" · tazon: puesto -> true · vela: id -> su vela · grave: id -> día en que se avisó
// ¿alguien vería el cambio? Cerca y dentro del cuadro
function vedSeVe(x,z){
  if(Math.hypot(camera.position.x-x,camera.position.z-z)>VED_.lejos)return false;
  const p=_vecV.set(x,VEV_.piso+0.5,z).project(camera);return p.z<1&&Math.abs(p.x)<1.3&&Math.abs(p.y)<1.5;
}
function vedVela(id){
  const q=VEC_.sitios.cama[VEC_.gente[id].cama],alto=q[4]>0.3,G=new THREE.Group(),[lado,largo]=VED_.vela,lata=_vobPon(G,new THREE.LatheGeometry([[0,0.003],[0.036,0],[0.038,0.004],[0.038,0.034],[0.0365,0.034],[0.0365,0.006],[0,0.006]].map(([a,b])=>new THREE.Vector2(a,b)),24),_vobM(0x8b9092,{metalness:0.55,roughness:0.45,side:THREE.DoubleSide}));
  const v=aniVela(0.075,VEC_.gente[id].cama);v.position.y=0.006;G.add(v);G.userData=v.userData;lata.castShadow=false;
  const [an,op]=VED_.charco,piso=G.userData.piso=new THREE.Mesh(new THREE.PlaneGeometry(an,an).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex,color:0xff8a38,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4}));piso.position.y=0.034;G.add(piso); // lo que alumbra en el suelo
  G.position.set(q[0]-Math.sin(q[2])*(0.49+lado),VEV_.piso,q[1]+q[5]*largo);G.name="vela_"+id;VOB.palo.parent.add(G);return VED.vela[id]=G;
}
// un cuadro, con alguien en la base. entra: recién llegó, y todo se pone como corresponde
function vedMueve(v,t,entra){
  for(const id in VEC_.gente){
    const p=v.g[id],i=VEC_.gente[id].cama,q=VEC_.sitios.cama[i],es=!p.muere?"":vecVela(v,id)?"tapada":"hecha",o=VECV.o[id];
    if(es!==(VED.cama[id]||"")&&(entra||!o||!o.K.player.visible&&!VED.cama[id]&&es!=="tapada"||!vedSeVe(q[0],q[1]))){
      VED.cama[id]=es;if(o&&es)o.K.player.visible=false;
      if(es==="tapada")vobFrazada(i,2,1,vecAlto(id));else vobFrazada(i,0,0,1);
      if(es&&!VED.vela[id])vedVela(id);if(VED.vela[id])VED.vela[id].visible=!!es;
    }
    const w=VED.vela[id];if(w&&w.visible){ // la llama dura lo que dura la pena
      const {f,l,fase,piso}=w.userData,on=!!p.muere&&v.dia-p.muere.dia<VEC_.duelo;f.visible=l.visible=piso.visible=on;
      if(on){const k=0.88+0.08*Math.sin(t*9+fase)+0.06*Math.sin(t*23+fase*2);f.scale.set(1,k,1);l.material.opacity=0.5*k;piso.material.opacity=VED_.charco[1]*k;}
    }
  }
  const L=vecSillas(v);
  VOB.tazon.forEach((T,k)=>{
    const si=L.includes(k);if(si===!!VED.tazon[k]||Object.values(VECV.o).some(o=>o.usa&&o.q?.[3]==="come"&&o.k===k)||!entra&&vedSeVe(T.position.x,T.position.z))return;
    VED.tazon[k]=si;vobSuelta(T);vobCucharaEn(k);if(si){T.rotation.set(Math.PI,0,0);T.position.y+=0.058;const c=VOB.cuchara[k];c.position.set(0.135,0.071,0.08);c.rotation.set(Math.PI/2,0,0.12);}
  });
}
// su cuerpo sigue quieto en la cama mientras alguien lo esté mirando: recién se tapa cuando nadie ve
const vedQuieto=(v,id)=>!!v.g[id].muere&&!VED.cama[id]&&!!VECV.o[id]?.K.player.visible;

/* ---- lo que se avisa ---- por radio si estás afuera; en persona si estás en la base */
function vedDe(id){return VED_.habla.find(o=>o!==id&&!VECV.v.g[o].muere&&vecEtapa(VECV.v.g[o])<3);}
function vecinosAviso(e){
  const v=VECV.v;if(!v||!Object.hasOwn(VEC_.gente,e.id))return;const de=vedDe(e.id),muere=e.que==="muere",N=VEC_.gente[e.id].nombre.split(" ")[0];if(!de)return;
  if(!muere){if(v.dia-(VED.grave[e.id]??-9)<VED_.repite)return;VED.grave[e.id]=v.dia;}
  const T=muere?VED_.muere[VEC_.gente[e.id].edad]||VED_.muere.otro:VED_.grave[e.causa==="aire"&&VEC_.gente[e.id].enfermo&&!oficioEsta("medica")?"pulmones":e.causa];
  radio("",T.replace("{N}",N),muere?"#d8cfae":"#ff5060",VEC_.gente[de].nombre.toUpperCase());
}
