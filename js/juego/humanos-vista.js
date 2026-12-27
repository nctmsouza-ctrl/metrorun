/* Metrorunners · js/juego/humanos-vista.js — cómo se ve y se oye la gente de las comunidades (las reglas están en humanos.js).
   Cuerpo: el mismo de los jugadores (crearCuerpo, piel de Blender, traje y arma), movido por animarCuerpo como un jugador más: camina, corre,
   se agacha detrás de los sacos y levanta el arma al pelear. Al caer queda tendido unos segundos.
   Tiros: llamarada en la boca, trazadora, el estampido del arma (más bajo de lejos), el chasquido de la bala que pasa cerca y el polvo donde pega.
   Voces: cuando se avisan algo se oye la radio (clic y una frase entrecortada), sin letreros.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const HUV=(function(){
  if(SIN_DIBUJO)return null;
  const CAIDOS=[],_inp={ix:0,iz:1};
  // trazadoras y llamaradas: pocas a la vez, de una reserva
  const TR=[],FL=[];
  const mT=new THREE.LineBasicMaterial({color:0xffd59a,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
  for(let i=0;i<20;i++){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(6),3));const l=new THREE.Line(g,mT);l.frustumCulled=false;l.visible=false;scene.add(l);TR.push({l,t:0,T:0,a:[0,0,0],b:[0,0,0]});}
  for(let i=0;i<10;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffb060,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));s.visible=false;scene.add(s);FL.push({s,t:0});}
  let it=0,iF=0,cupo=1; // cupo: cuerpos que quedan por armar en este cuadro
  function upd(dt){cupo=1;
    for(const q of TR){if(!q.l.visible)continue;q.t+=dt;const u=q.t/q.T;if(u>=1){q.l.visible=false;continue;}
      const P=q.l.geometry.attributes.position.array,u0=Math.max(0,u-0.35),u1=Math.min(1,u+0.05);
      for(let k=0;k<3;k++){P[k]=q.a[k]+(q.b[k]-q.a[k])*u0;P[3+k]=q.a[k]+(q.b[k]-q.a[k])*u1;}
      q.l.geometry.attributes.position.needsUpdate=true;}
    for(const f of FL){if(!f.s.visible)continue;f.t-=dt;if(f.t<=0)f.s.visible=false;}
    for(let i=CAIDOS.length-1;i>=0;i--){const c=CAIDOS[i];c.t+=dt;
      if(c.t<6)animarCuerpo(c.s,c.K,dt,{ix:0,iz:0},c.pos,false);
      if(c.t>9){c.pos.y-=dt*0.4;c.K.player.position.y=c.pos.y;}
      if(c.t>11){scene.remove(c.K.player);CAIDOS.splice(i,1);}}
  }
  // boca del arma: la punta del cañón que se ve en sus manos; sin cuerpo armado todavía, adelante y a la derecha del pecho
  const _bh=new THREE.Vector3();
  function boca(e){
    const K=e.zm&&e.zm.K,I=K&&K.armaG&&ARMAS3D.INFO[K.arma];
    if(I&&K.player.visible&&K.gunM.visible){K.armaG.updateWorldMatrix(true,false);K.armaG.localToWorld(_bh.set(0,0.055,-I.boca));return [_bh.x,_bh.y,_bh.z];}
    const r=e.g.rotation.y,fx=-Math.sin(r),fz=-Math.cos(r),y=e.y+(e.agacha?1.08:1.42);return [e.x+fx*0.62-fz*0.16,y,e.z+fz*0.62+fx*0.16];}
  const oye=(x,z,alc)=>clamp(1.1-Math.hypot(x-camera.position.x,z-camera.position.z)/alc,0,1);
  function disparo(e,x,y,z,arma,pega){
    if(!e||!e.g)return;
    if(e.zm){const m=e.zm;m.tiro=0.8;m.pat=1;m.alza=Math.atan2(y-(e.y+(e.agacha?1.05:1.45)),Math.hypot(x-e.x,z-e.z)||1);} // sostiene el arma arriba, con el alza del tiro y su patada
    const a=boca(e),v=oye(e.x,e.z,arma==="cerrojo"?260:180);
    if(v>0.02)audDesde(e,()=>sfxArma(HUM_SFX[arma]||arma,"tiro",1,v*0.85));
    if(!e.g.visible&&!(e.zm&&e.zm.K&&e.zm.K.player.visible))return;
    const f=FL[iF++%FL.length];f.s.position.set(a[0],a[1],a[2]);f.s.scale.setScalar(arma==="bombeo"?0.9:0.6+Math.random()*0.25);f.t=0.045;f.s.visible=true;
    const d=Math.hypot(x-a[0],y-a[1],z-a[2]);
    if(arma!=="bombeo"||Math.random()<0.5){const q=TR[it++%TR.length];q.a=a;q.b=[x,y,z];q.t=0;q.T=Math.max(0.03,d/340);q.l.visible=true;}
    if(!pega)puff(x,y,z,3,0x8a8070,1.3,0.9);
    else if(!FP||Math.hypot(x-st.x,z-st.z)>1.2)SANGRE.salpica(x,y,z,x-a[0],y-a[1],z-a[2],0.7);
    // la bala pasa cerca: chasquido
    if(!pega&&Math.hypot(e.x-st.x,e.z-st.z)>8){
      const dx=x-a[0],dy=y-a[1],dz=z-a[2],L=d||1,px=st.x-a[0],py=st.y+1.4-a[1],pz=st.z-a[2],t=clamp((px*dx+py*dy+pz*dz)/(L*L),0,1);
      const m=Math.hypot(px-dx*t,py-dy*t,pz-dz*t);
      if(m<2.6){_noiseBurst(0.05,3600,"bandpass",2.2,0.06*(1-m/2.6),1800);tone(2600,800,0.07,"sine",0.018);}
    }
  }
  // radio: clic, frase cortada en sílabas de ruido con forma de voz, y clic de soltar
  const voz=(e,tipo)=>{if(e)audDesde(e,()=>vozSuena(e,tipo));};
  function vozSuena(e,tipo){
    const v=oye(e.x,e.z,70);if(v<0.05||typeof AC==="undefined"||!AC)return;
    const silabas=tipo==="contacto"?5:tipo==="caido"?4:3,base=150+Math.random()*60;
    tone(1900,1900,0.03,"square",0.012*v);
    for(let i=0;i<silabas;i++)audLuego(()=>{
      const f=700+Math.random()*900;_noiseBurst(0.07+Math.random()*0.07,f,"bandpass",3.5,0.05*v,f*(0.8+Math.random()*0.4));
      tone(base*(0.9+Math.random()*0.25),base*(0.85+Math.random()*0.2),0.09,"sawtooth",0.008*v);
    },60+i*(95+Math.random()*50));
    audLuego(()=>{_noiseBurst(0.12,2400,"highpass",0.7,0.02*v,2400);tone(1500,1500,0.025,"square",0.01*v);},80+silabas*130);
  }
  // ¿cabe en la imagen? (con 3 m de margen)
  const _hvP=new THREE.Vector3();
  function enVista(x,y,z){_hvP.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);const l=-_hvP.z+3,t=1/camera.projectionMatrix.elements[5];return l>0&&Math.abs(_hvP.y)<l*t+3&&Math.abs(_hvP.x)<l*t*camera.aspect+3;}
  // cuerpo: se arma la primera vez que se dibuja, cuando ya se sabe quién es
  function anima(e,dt,speed){
    const m=e.zm,h=e.hu;if(!h)return;
    if(!m.K){ // un cuerpo por cuadro: cuando despierta una comunidad se armaban quince de una vez y el juego se detenía. El que está cerca no espera
      if(--cupo<0&&Math.hypot(e.x-camera.position.x,e.z-camera.position.z)>CONFIG.humanos.armaYa)return;
      const K=m.K=iniciarPose(crearCuerpo(h.cuerpo));
      vestirArma(K,HUM_ARMA3D[h.arma]||h.arma);trajePone(K,1);K.llevaT=1;
      K.player.cvCuerpo=e;scene.add(K.player);m.s=nuevoEstado();m.pos={x:e.x,y:e.y+(e.air||0),z:e.z};m.px=e.x;m.pz=e.z;m.n=0;
    }
    const K=m.K,s=m.s,p=m.pos,d=Math.hypot(e.x-camera.position.x,e.z-camera.position.z);
    K.player.visible=e.g.visible!==false;
    const ivx=dt>0?(e.x-m.px)/dt:0,ivz=dt>0?(e.z-m.pz)/dt:0;m.px=e.x;m.pz=e.z;
    const k=Math.min(1,10*dt);s.vx+=(clamp(ivx,-9,9)-s.vx)*k;s.vz+=(clamp(ivz,-9,9)-s.vz)*k;
    // lejos cambia de pose uno de cada dos cuadros (de cada cuatro a más de 160 m, donde mide unos 11 puntos de alto), pero avanza en todos; fuera de la vista y a más de 30 m (donde tampoco se ve su sombra), uno de cada cuatro
    m.sin=(m.sin||0)+dt;const cada=d>30&&!enVista(e.x,e.y+1,e.z)||d>160?4:d>95?2:1;if(m.n++%cada){const q=K.player.position;q.x+=e.x-p.x;q.y+=e.y+(e.air||0)-p.y;q.z+=e.z-p.z;p.x=e.x;p.y=e.y+(e.air||0);p.z=e.z;return;}const pasa=Math.min(m.sin,d>95?0.2:0.1);m.sin=0;
    s.x=p.x=e.x;s.y=p.y=e.y+(e.air||0);s.z=p.z=e.z;s.onGround=true;s.face=e.g.rotation.y; // misma convención que el jugador: mira hacia (-sen, -cos)
    const hv=Math.hypot(s.vx,s.vz);
    s.sigilo=!!e.agacha;s.camina=hv<2.4&&!e.agacha;
    // brazosArma (personajes-anim.js) levanta el arma solo si aimT>0: lo dice e.apunta (humanos.js) o un tiro recién hecho
    m.tiro=Math.max(0,(m.tiro||0)-pasa);m.pat=(m.pat||0)*Math.exp(-14*pasa);
    s.aimT=m.tiro>0||e.apunta?0.3:0;
    K.alza=(K.alza||0)+((s.aimT?clamp(m.alza||0,-0.7,0.7):0)-(K.alza||0))*k;K.patada=m.pat;
    if(e.flash>0)s.invuln=0.1;
    _inp.iz=hv>0.4?1:0;
    animarCuerpo(s,K,pasa,_inp,p,false);
  }
  function cae(e){
    const m=e.zm;if(!m||!m.K)return;
    m.K.player.cvCuerpo=null;m.K.player.cvAusente=false;m.s.inmovil=true;m.s.arrastra=false;m.s.vx=m.s.vz=0;CAIDOS.push({K:m.K,s:m.s,pos:{...m.pos},t:0});m.K=null;
    if(CAIDOS.length>16){const c=CAIDOS.shift();scene.remove(c.K.player);}
  }
  function borra(e){const m=e.zm;if(m&&m.K){scene.remove(m.K.player);m.K=null;}}
  return {upd,disparo,voz,anima,cae,borra};
})();
// el modelo 3D y el sonido de cada arma de las comunidades
const HUM_ARMA3D={fusil:"fusil",subfusil:"subfusil",bombeo:"bombeo",cerrojo:"cerrojo",pistol:"pistol"};
const HUM_SFX={fusil:"fusil",subfusil:"subfusil",bombeo:"bombeo",cerrojo:"cerrojo",pistol:"pistol"};
if(HUV){
  Object.assign(JEFX.humano,{anima:HUV.anima,cae:HUV.cae,caidos:HUV.upd,borra:HUV.borra,impacto:()=>"hit"});
  ZA.disparo=HUV.disparo;ZA.voz=HUV.voz;
}
