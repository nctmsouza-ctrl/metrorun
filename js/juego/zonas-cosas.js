/* Metrorunners · js/juego/zonas-cosas.js — lo que se usa al defender una pieza, modelado aquí mismo: la antena que se gira, el tambor grande con su bomba de manivela, y la mesa y el
   manómetro del esterilizador. Están en su lugar desde siempre (junto, en config-piezas.js) y se mueven con lo que pasa en zonas-modos.js: cada E gira la antena un rumbo, la manivela
   da vueltas mientras alguien bombea y la aguja sigue a la presión. Usa las piezas y los materiales de pendientes-cosas.js. Medidas en metros, con la base en y=0 y el frente hacia +z.
   Solo dibujo. Script clásico: va después de encargos-cosas.js. */
"use strict";
const ZCO={L:null,aguja:0,v:0,ve:70}; // L: lo que está puesto, {m, paso, s, g, gira(k)} · aguja: dónde va la del manómetro, de 0 a 1 · ve: m desde los que se arma y se ve
const zcCurva=(g,P,r,mat,n=28)=>pcPone(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p))),n,r,7),mat,0,0,0);
// antena de techo sobre un trípode, con su barra para girarla. Devuelve lo que gira
function zcAntena(g){
  const f=pcMat(0x9a9f9e,0.55,0.3),al=pcMat(0xd6d8d2,0.45,0.35),n=pcMat(0x1f2022,0.7),go=pcMat(0x2a2624,0.9);
  ecSombra(g,0.5,0.5);
  for(let i=0;i<3;i++){const a=i*2.094+0.5,x=Math.sin(a),z=Math.cos(a);const o=pcTubo(g,0.013,0.74,x*0.15,0.34,z*0.15,f);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-x*0.3,0.67,-z*0.3).normalize());pcTubo(g,0.022,0.02,x*0.3,0.012,z*0.3,go);
    const t=pcTubo(g,0.006,0.2,x*0.1,0.3,z*0.1,f);t.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(x,0.05,z).normalize());}
  pcTubo(g,0.024,0.98,0,0.6,0,f);pcTubo(g,0.034,0.06,0,0.67,0,n);pcTubo(g,0.034,0.05,0,1.08,0,n);pcTubo(g,0.008,0.07,0.045,1.08,0,al,0,0,1.57); // el collarín y su perilla
  const G=new THREE.Group();g.add(G);
  pcTubo(G,0.018,0.8,0,1.42,0,al);pcTubo(G,0.014,0.42,0,1.2,0,f,0,0,1.57);pcTubo(G,0.03,0.05,0,1.2,0,n);for(const s of [-1,1]){pcTubo(G,0.022,0.12,s*0.165,1.2,0,pcMat(0xa8792c,0.85),0,0,1.57);pcTubo(G,0.026,0.012,s*0.228,1.2,0,n,0,0,1.57);} // la barra de donde se toma
  const y=1.72;pcCaja(G,0.03,0.03,1.06,0,y-0.004,0.1,al);pcCaja(G,0.05,0.06,0.06,0,y-0.02,0,n);
  [[-0.4,0.62],[-0.12,0.48],[0.06,0.46],[0.22,0.44],[0.38,0.42],[0.52,0.4],[0.61,0.38]].forEach(([z,w],i)=>{
    pcTubo(G,0.011,w,0,y+0.014,z,al,0,0,1.57,10);pcCaja(G,0.03,0.018,0.022,0,y+0.012,z,n);for(const s of [-1,1])pcTubo(G,0.0135,0.014,s*w/2,y+0.014,z,go,0,0,1.57,8);
    if(i===1){pcTubo(G,0.011,w,0,y+0.064,z,al,0,0,1.57,10);for(const s of [-1,1]){const c=pcPone(G,new THREE.TorusGeometry(0.025,0.011,8,10,Math.PI),al,s*w/2,y+0.039,z,0,0,-s*1.57);c.castShadow=false;}pcCaja(G,0.07,0.05,0.045,0,y-0.03,z,n);}
  });
  for(const k of [-0.1,0.1])pcTubo(G,0.0095,0.62,0,y+0.014+k,-0.41,al,0,0,1.57,8);pcCaja(G,0.016,0.24,0.016,0,y+0.012,-0.415,al); // el reflector
  zcCurva(G,[[0,y-0.05,-0.12],[0.03,y-0.16,-0.06],[0.025,1.5,0.01],[0.024,1.3,0.02]],0.005,go);
  return G;
}
// el cable de la antena a la repetidora, por el suelo. x: dónde está la repetidora vista desde el trípode
function zcCable(g,x){zcCurva(g,[[0.026,1.12,0.01],[0.05,0.95,0.03],[0.03,0.5,0.05],[0.06,0.1,0.09],[0.02,0.012,0.22],[x*0.35,0.012,0.34],[x*0.6,0.012,0.22],[x*0.72,0.05,0.06],[x*0.8,0.26,0.02]],0.0065,pcMat(0x17181a,0.75),60);}
// un tambor de doscientos litros con su bomba de manivela, y la manguera hasta el tambor chico. x: dónde está el chico. Devuelve la manivela
function zcBomba(g,x){
  const p=pcMat(0x3f5a4c,0.6,0.25),b=pcMat(0x2f4439,0.62,0.3),f=pcMat(0x8d8f8c,0.45,0.65),r=pcMat(0x74342a,0.66,0.2),n=pcMat(0x1b1b1c,0.7),v=pcMat(0xa9aba6,0.42,0.55),b2=pcMat(0x5f2a22,0.72,0.15),m=pcMat(0x6b4a2c,0.8),R=0.285,H=0.87;
  ecSombra(g,0.6,0.6);
  pcTubo(g,R,H-0.02,0,H/2,0,p,0,1.1,0,40);for(const y of [0.012,H*0.34,H*0.67,H-0.008]){const o=pcPone(g,new THREE.TorusGeometry(R+0.002,0.011,8,44),b,0,y,0,1.5708);o.castShadow=false;}
  pcTubo(g,R-0.012,0.006,0,H-0.012,0,b,0,0,0,40);pcTubo(g,0.022,0.018,-0.05,H+0.002,-0.17,f);
  // el rótulo pintado con plantilla, sobre la curva
  const l=pcPone(g,new THREE.CylinderGeometry(R+0.0025,R+0.0025,0.24,24,1,true,-0.72,1.44),pcCara(720,420,(c,w,h)=>{c.clearRect(0,0,w,h);c.textAlign="center";pcLetra(c,"BENCINA",w/2,190,170,"#d8d2bd",PC_IMP,w-30);pcLetra(c,"INFLAMABLE · 200 L",w/2,290,66,"#d8d2bd",PC_IMP,w-60);
    c.globalCompositeOperation="destination-out";for(let i=0;i<420;i++){c.globalAlpha=0.25+(i%5)*0.15;c.fillRect((i*197)%w,(i*113)%h,2+i%9,1+i%4);}},{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),0,H*0.505,0);l.castShadow=false;
  // la bomba: el tubo que baja, el cuerpo redondo, la salida y la manivela de frente
  // de fundición: el cuerpo redondo con su cuello y sus nervios, la tapa apernada y el eje al medio
  const y=H+0.29,z=0.02;pcTubo(g,0.05,0.03,0,H+0.008,z,f,0,0,0,8);pcTubo(g,0.03,0.2,0,H+0.1,z,f);pcTubo(g,0.042,0.03,0,H+0.17,z,f,0,0,0,8);
  pcTubo(g,0.096,0.1,0,y,z,b2,1.5708,0,0,32);pcCaja(g,0.075,0.09,0.085,0,y-0.09,z,b2);pcCaja(g,0.09,0.07,0.08,Math.sign(x)*0.075,y+0.03,z,b2);
  for(const k of [-1,1])pcPone(g,new THREE.TorusGeometry(0.097,0.011,8,36),r,0,y,z+k*0.047);pcTubo(g,0.094,0.012,0,y,z+0.052,r,1.5708,0,0,32);pcTubo(g,0.05,0.03,0,y,z+0.062,r,1.5708,0,0,24);
  for(let i=0;i<8;i++){const a=i*0.7854+0.39,X=Math.cos(a),Y=Math.sin(a);pcTubo(g,0.0085,0.014,X*0.081,y+Y*0.081,z+0.063,f,1.5708,0,0,6);const v=pcCaja(g,0.011,0.03,0.012,X*0.062,y+Y*0.062,z+0.061,r,0,0,a-1.5708);v.castShadow=false;}
  const s=Math.sign(x)||-1;pcTubo(g,0.02,0.1,s*0.125,y+0.03,z,f,0,0,1.5708);pcTubo(g,0.027,0.03,s*0.165,y+0.03,z,n,0,0,1.5708);
  zcCurva(g,[[s*0.17,y+0.03,z],[s*0.27,y+0.035,z],[s*0.36,y-0.04,z+0.02],[x*0.72,0.86,0.04],[x*0.9,0.74,0.03],[x-s*0.07,0.66,0.02],[x-s*0.07,0.56,0.02]],0.0165,n,48);
  const G=new THREE.Group();G.position.set(0,y,z+0.078);g.add(G); // la manivela: el cubo con su tuerca, el brazo que se afina, el contrapeso y el mango de madera
  pcTubo(G,0.03,0.05,0,0,0.022,v,1.5708);pcTubo(G,0.016,0.02,0,0,0.054,f,1.5708,0,0,6);pcPone(G,new THREE.CylinderGeometry(0.013,0.021,0.2,14),v,0,0.115,0.026);pcTubo(G,0.022,0.034,0,0.215,0.03,v,1.5708);pcPone(G,new THREE.CylinderGeometry(0.03,0.018,0.05,14),v,0,-0.045,0.026);
  pcTubo(G,0.009,0.15,0,0.215,0.1,f,1.5708);pcPone(G,new THREE.CylinderGeometry(0.021,0.027,0.115,18),m,0,0.215,0.11,1.5708);pcTubo(G,0.013,0.01,0,0.215,0.174,f,1.5708);
  return G;
}
// mesa de acero de la clínica, para que el esterilizador quede a la vista. h: su alto
function zcMesa(g,h){
  const a=pcMat(0x9aa2a4,0.42,0.6),o=pcMat(0x71797b,0.5,0.55);ecSombra(g,0.74,0.54);
  pcCaja(g,0.8,0.026,0.6,0,h-0.013,0,a);pcCaja(g,0.74,0.05,0.54,0,h-0.05,0,o);pcCaja(g,0.72,0.018,0.52,0,0.22,0,a);
  for(const x of [-0.36,0.36])for(const z of [-0.26,0.26]){pcTubo(g,0.0155,h-0.04,x,(h-0.04)/2,z,o);pcTubo(g,0.02,0.022,x,0.011,z,pcMat(0x1f2022,0.8));}
  pcCaja(g,0.24,0.07,0.17,-0.17,0.264,0.03,pcMat(0xb9b8ae,0.95),0,0.2,0);pcCaja(g,0.235,0.05,0.165,-0.165,0.324,0.032,pcMat(0xa9b3ae,0.95),0,0.13,0);
}
// el manómetro del esterilizador, arriba y de frente; en las manos va acostado, para no tapar la vista en primera persona. Devuelve la aguja: va de -2,2 a 2,2 rad, y el rojo empieza donde se puede botar
const ZC_ARCO=2.2;
let _zcCara=null;
function zcManometro(g,manos){
  const f=pcMat(0xa58b52,0.38,0.75),n=pcMat(0x232425,0.6,0.3),R=0.082,G=new THREE.Group();G.position.set(0.02,manos?0.475:0.55,0.12);G.rotation.x=manos?-1.4:-0.22;
  if(!manos)pcTubo(g,0.014,0.13,0.02,0.475,0.1,f);pcTubo(g,0.024,0.026,0.02,0.44,0.1,f);g.add(G);
  // la válvula por donde bota
  pcTubo(g,0.017,0.09,-0.17,0.465,0.06,f);pcTubo(g,0.028,0.018,-0.17,0.512,0.06,f);pcCaja(g,0.11,0.012,0.02,-0.2,0.528,0.06,pcMat(0x9c3326,0.55,0.2),0,0,-0.12);
  pcTubo(G,R,0.045,0,0,-0.014,n,1.5708,0,0,36);pcPone(G,new THREE.TorusGeometry(R,0.0085,10,44),f,0,0,0.01);
  _zcCara=_zcCara||pcCara(512,512,(c,w)=>{const m=w/2,A=v=>-Math.PI/2-ZC_ARCO+2*ZC_ARCO*v;c.fillStyle="#ece6d4";c.fillRect(0,0,w,w);
    const q=c.createRadialGradient(m,m,m*0.3,m,m,m);q.addColorStop(0,"rgba(90,66,36,0)");q.addColorStop(1,"rgba(90,66,36,.34)");c.fillStyle=q;c.fillRect(0,0,w,w);
    c.lineWidth=46;c.strokeStyle="#b4281c";c.beginPath();c.arc(m,m,196,A(ZMO_.presion.bota),A(1));c.stroke();c.strokeStyle="#56705a";c.beginPath();c.arc(m,m,196,A(0),A(ZMO_.presion.bota)-0.03);c.lineWidth=16;c.stroke();
    c.strokeStyle="#1c1a17";for(let i=0;i<=20;i++){const a=A(i/20),l=i%5?22:44;c.lineWidth=i%5?5:10;c.beginPath();c.moveTo(m+Math.cos(a)*220,m+Math.sin(a)*220);c.lineTo(m+Math.cos(a)*(220-l),m+Math.sin(a)*(220-l));c.stroke();}
    c.textAlign="center";for(let i=0;i<=4;i++){const a=A(i/4);pcLetra(c,String(i),m+Math.cos(a)*136,m+Math.sin(a)*136+18,54,"#1c1a17",PC_IMP);}pcLetra(c,"kg/cm²",m,w*0.76,44,"#4a4438",PC_IMP);},{emissive:0xffffff,emissiveIntensity:0.12});
  if(!_zcCara.emissiveMap)_zcCara.emissiveMap=_zcCara.map;
  const d=pcPone(G,new THREE.CircleGeometry(R-0.004,40),_zcCara,0,0,0.0095);d.castShadow=false;
  const N=new THREE.Group();N.position.z=0.0135;G.add(N);const k=pcMat(0x14110f,0.5);pcCaja(N,0.007,0.078,0.002,0,0.027,0,k);pcCaja(N,0.013,0.022,0.002,0,-0.018,0,k);pcTubo(N,0.0095,0.006,0,0,0.001,f,1.5708);
  N.rotation.z=ZC_ARCO;g.userData.aguja=N;return N;
}
const ZC_HACE={antena:(g,q)=>{const G=zcAntena(g);zcCable(g,-q.a);return G;},bomba:(g,q)=>zcBomba(g,-q.a),mesa:(g,q)=>{zcMesa(g,q.caja[1]);return null;}};
function zcInstalar(){
  ZCO.L=[];for(const z in ZON_.misiones)ZON_.misiones[z].forEach((M,i)=>M.pasos.forEach((s,paso)=>{if(s.junto)ZCO.L.push({m:z+":"+i,paso,s,g:null,v:0,a:0});}));
}
// un cuadro (lo llama updModos)
function updCosasZona(dt,p){
  if(!ZCO.L)zcInstalar();
  updVivas(dt,p);
  for(const o of ZCO.L){
    const s=o.s,ve=!st.pm&&Math.hypot(s.x-st.x,s.z-st.z)<ZCO.ve;
    if(!o.g){if(!ve)continue;const J=s.junto,[x,z]=zmJunto(s);o.g=new THREE.Group();o.gira=ZC_HACE[J.que](o.g,J);o.g.position.set(x,s.y,z);o.g.rotation.y=s.giro;scene.add(o.g);}
    o.g.visible=ve;if(!ve)continue;
    const q=o.m===p.m&&o.paso===p.paso&&p.on?p.q:null;
    if(s.modo==="gira"){ // siempre hacia el mismo lado, un rumbo por cada E
      const n=ZMO_.gira.rumbos;if(q)o.a+=((q.v-o.a%n)%n+n)%n;o.v+=(o.a-o.v)*Math.min(1,dt*7);o.gira.rotation.y=-o.v/n*6.2832;
    }else if(s.modo==="mano"){o.v+=((q&&q.u?5.2:0)-o.v)*Math.min(1,dt*5);o.a=(o.a+o.v*dt)%6.2832;o.gira.rotation.z=-o.a;} // con peso: parte y se detiene de a poco
    else if(s.modo==="presion"){
      const N=ZONV.g[o.m+":"+o.paso]?.g.userData.aguja,v=q?q.v:0;if(!N)continue;
      if(ZCO.v-v>0.3)puff(s.x,s.y+(s.sobre||0)+0.56,s.z,16,0xe8ecec,0.55,1.5,-0.6,0.8,POLVO); // la botaron, o reventó
      ZCO.v=v;ZCO.aguja+=(v-ZCO.aguja)*Math.min(1,dt*9);
      N.rotation.z=ZC_ARCO-2*ZC_ARCO*clamp(ZCO.aguja+(v>0.82?Math.sin(performance.now()/22)*0.012:0),0,1.02); // cerca del tope tiembla
    }
  }
}
