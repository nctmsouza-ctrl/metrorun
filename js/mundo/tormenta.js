/* Metrorunners · js/mundo/tormenta.js — tormenta de polvo y arena alrededor del Templo Votivo.
   Cerca del recinto, la niebla se vuelve ocre y espesa, la lluvia se apaga y el viento arrastra arena fina y velos de polvo.
   Corre después de CICLO.aplicar (bucle.js): parte de la niebla que dejó la hora y la tiñe. Los números están en CONFIG.tormenta.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const TORMENTA=(function(){
  const C=CONFIG.tormenta||{zona:{x0:-960,x1:-560,z0:-170,z1:200},borde:90,densidad:0.03,granos:1400,velos:46};
  const Z=C.zona,col=a=>new THREE.Color(a[0],a[1],a[2]);
  const DIA=col(C.colorDia||[0.62,0.50,0.33]),NOCHE=col(C.colorNoche||[0.15,0.11,0.075]),tmp=new THREE.Color();
  let k=0,t=0;
  // cuánto se está dentro de la tormenta (0 a 1): sube suave en los últimos metros del borde
  function cuanto(x,z){
    const d=Math.max(Z.x0-x,x-Z.x1,Z.z0-z,z-Z.z1);
    if(d>=0)return Math.max(0,1-d/C.borde);
    return 1;
  }
  function puntito(n,suave){
    const c=document.createElement("canvas");c.width=c.height=n;const g=c.getContext("2d"),r=n/2;
    const gr=g.createRadialGradient(r,r,0,r,r,r);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(suave,"rgba(255,255,255,.45)");gr.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=gr;g.fillRect(0,0,n,n);const tx=new THREE.CanvasTexture(c);return tx;
  }
  function nube(n,tam,mapa,op){
    const P=new Float32Array(n*3),S=[];
    for(let i=0;i<n;i++)S.push([Math.random()*2-1,Math.random(),Math.random()*2-1,0.7+Math.random()*0.6]);
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));
    const m=new THREE.PointsMaterial({size:tam,map:mapa,color:0xc7a878,transparent:true,opacity:0,depthWrite:false,sizeAttenuation:true,fog:true});
    const o=new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=3;scene.add(o);
    return {o,P,S,g,m,op};
  }
  const GR=nube(C.granos,0.09,puntito(16,0.4),0.75),VE=nube(C.velos,16,puntito(64,0.25),0.13);
  function mueve(N,ancho,alto,vel,dt,x0,y0,z0){
    const w=C.viento||[1,0,0.32];
    for(let i=0;i<N.S.length;i++){const s=N.S[i];
      s[0]+=w[0]*vel*s[3]*dt/ancho;s[2]+=w[2]*vel*s[3]*dt/ancho;s[1]+=Math.sin(t*1.7+i)*0.04*dt;
      if(s[0]>1)s[0]-=2;if(s[0]<-1)s[0]+=2;if(s[2]>1)s[2]-=2;if(s[2]<-1)s[2]+=2;if(s[1]>1)s[1]-=1;if(s[1]<0)s[1]+=1;
      N.P[i*3]=x0+s[0]*ancho;N.P[i*3+1]=y0+s[1]*alto+Math.sin(t*3+i*1.3)*0.15;N.P[i*3+2]=z0+s[2]*ancho;}
    N.g.attributes.position.needsUpdate=true;
  }
  function aplicar(dt){
    t+=dt;
    const afuera=typeof escenas==="undefined"||!escenas?.active||!!escenas.active.weather;
    const ci=typeof luzInt==="number"?luzInt:0;
    const objetivo=afuera?cuanto(st.x,st.z)*(1-ci):0;
    k+=(objetivo-k)*Math.min(1,dt*0.9);
    if(k<0.004){GR.o.visible=VE.o.visible=false;return;}
    const E=typeof CICLO!=="undefined"?CICLO.estado:{dia:0,tarde:0};
    tmp.copy(NOCHE).lerp(DIA,E.dia);if(E.tarde)tmp.lerp(_arenaTarde,E.tarde*0.5);
    introNiebla(tmp,dt); // la noche de «El filtro» (intro-cielo.js)
    scene.fog.color.lerp(tmp,0.85*k);scene.background.copy(scene.fog.color);
    const dens=Math.max(scene.fog.density,lerp(scene.fog.density,C.densidad,k));
    scene.fog.density=dens;if(typeof GFU!=="undefined")GFU.fogD.value=dens;
    ambL.color.lerp(tmp,0.35*k);hemiL.color.lerp(tmp,0.4*k);sunL.intensity*=(1-0.55*k)*(1-0.7*CINE_FX.on); // el sol se apaga detrás del polvo
    const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
    GR.o.visible=VE.o.visible=true;
    mueve(GR,24,9,C.velGranos||11,dt,cx,cy-3,cz);
    mueve(VE,70,14,C.velVelos||7,dt,cx,cy-5,cz);
    const luz=0.35+0.65*E.dia;
    GR.m.opacity=GR.op*k;GR.m.color.copy(tmp).multiplyScalar(1.5*luz+0.35);
    VE.m.opacity=VE.op*k;VE.m.color.copy(tmp).multiplyScalar(1.15);
  }
  const _arenaTarde=new THREE.Color(0.55,0.30,0.16);
  return {aplicar,get k(){return k;},cuanto};
})();
