/* Metrorunners · js/juego/torre-lejos-vista.js — la torre médica vista de lejos, desde el portón de PM-01 o la avenida: una baliza de techo a pilas, que late siempre, y las ventanas
   prendidas cuando la sala ya le devolvió la corriente (todas si la luz quedó en la torre; unas pocas si se fue a la avenida: luz-vista.js). De cerca se apagan y quedan las de verdad.
   No suma luces a la escena. Números en CONFIG.volver.torre. Solo navegador. Script clásico: va después de luz-vista.js. */
"use strict";
const TLJ={g:null,halo:null,nucleo:null,foco:null,vent:null,clave:""};
// las ventanas que miran a la plaza (norte y oriente), en coordenadas del juego: [x, y, z, hacia dónde: "n" o "e", piso, azar]
function torreVentanas(){
  const L=[],azar=azarDe(2606),e=q=>q+25,n=q=>12-q,cara=(a,b,fijo,lado)=>{const c=Math.max(1,Math.round((b-a)/1.9));for(let k=1;k<=PT.NF;k++)for(let i=0;i<c;i++){const u=a+(i+0.5)*(b-a)/c,y=ptY(k)+1.55;L.push(lado==="n"?[u,y,fijo-0.14,lado,k,azar()]:[fijo+0.14,y,u,lado,k,azar()]);}};
  cara(e(PT.W)+0.6,e(PT.X)-0.4,n(PT.N),"n");cara(e(PT.X)+0.4,e(PT.E)-0.4,n(PT.M),"n");cara(n(PT.N)+0.4,n(PT.M)-0.4,e(PT.X),"e");cara(n(PT.M)+0.4,n(PJ_NUCLEO[3])-0.4,e(PT.E),"e");
  return L;
}
// cuáles están prendidas: con la torre a oscuras, ninguna. Los pisos quemados casi no tienen con qué
const torrePrende=(v,como)=>como==="torre"?v[5]<(PT_ABRE[v[4]]?0.86:0.2):como==="avenida"?!!PT_ABRE[v[4]]&&v[5]<0.24:false;
function torrePinta(como){
  const pos=[],uv=[],col=[],ix=[],C=new THREE.Color();
  for(const v of TLJ.lista)if(torrePrende(v,como)){const [x,y,z,lado,,r]=v,w=0.72,h=0.95,b=pos.length/3;for(const [a,c] of [[-1,-1],[1,-1],[1,1],[-1,1]]){lado==="n"?pos.push(x-a*w,y+c*h,z):pos.push(x,y+c*h,z-a*w);uv.push(0.5+a*0.27,0.5+c*0.27);C.setHex(r*97%1<0.7?0xffc680:0xd8e4e0).multiplyScalar((0.55+r*53%1*0.6)*5);col.push(C.r,C.g,C.b);}ix.push(b,b+1,b+2,b,b+2,b+3);}
  const g=TLJ.vent.geometry;g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeBoundingSphere();TLJ.hay=ix.length/6;
}
function torreLejosInstalar(){ // una vez, al salir por primera vez
  const T=CONFIG.volver.torre,g=TLJ.g=new THREE.Group(),[x,y,z]=T.baliza,fierro=new THREE.MeshStandardMaterial({color:0x4b5052,roughness:0.7,metalness:0.5});g.name="torre_lejos";
  const palo=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.06,T.palo,8),fierro),caja=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.3,0.3),fierro);palo.position.set(x,y+T.palo/2,z);caja.position.set(x+0.3,y+0.15,z);
  const foco=TLJ.foco=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.13,0.26,12),new THREE.MeshBasicMaterial({color:0x5a0f08})),halo=TLJ.halo=glow(0xff3a20,T.halo,T.halo,0),nucleo=TLJ.nucleo=glow(0xff5030,T.halo*0.16,T.halo*0.16,0);foco.position.set(x,y+T.palo+0.13,z);halo.position.copy(foco.position);halo.material.fog=false;halo.material.color.multiplyScalar(1.6);nucleo.material.fog=false;nucleo.material.color.multiplyScalar(4);nucleo.position.copy(foco.position);
  TLJ.lista=torreVentanas();TLJ.vent=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({map:glowTex,vertexColors:true,side:THREE.DoubleSide,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  g.add(palo,caja,foco,halo,nucleo,TLJ.vent);torrePinta("");juntarGrupo(g,[foco,TLJ.vent],true);scene.add(g);
}
function updTorreLejos(){
  const ver=AVZ.on&&!st.pm&&!red.duelo;if(ver&&!TLJ.g)torreLejosInstalar();const g=TLJ.g;if(!g)return;g.visible=ver;if(!ver)return;
  const T=CONFIG.volver.torre,[x,,z]=T.baliza,como=avzGanada(AVZ.a)?AVZ.a.luz||"torre":"";if(como!==TLJ.clave){TLJ.clave=como;torrePinta(como);}
  const d=Math.hypot(x-st.x,z-st.z),cerca=clamp((d-T.cerca)/25,0,1),E=CICLO.estado,noche=1-0.8*E.dia*(1-E.tarde),t=performance.now()/1000%T.late,k=Math.max(0.12,Math.exp(-Math.pow((t-0.5)/0.32,2))); // late lento, sin cortes
  TLJ.vent.visible=TLJ.hay>0&&cerca>0;TLJ.vent.material.opacity=cerca*noche*T.vidrio;
  TLJ.foco.material.color.setRGB(0.35+2.4*k,0.05+0.3*k,0.03+0.12*k);TLJ.halo.material.opacity=k*noche*T.fuerza*0.7;TLJ.nucleo.material.opacity=k*T.fuerza;
}
