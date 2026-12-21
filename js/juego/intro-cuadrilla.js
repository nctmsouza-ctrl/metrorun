/* Metrorunners · js/juego/intro-cuadrilla.js — los runners que salen a buscar al jugador en «El filtro»: Elías y otros cuatro, de las vocaciones que nadie juega.
   Sostienen la línea a tiros mientras él lo reanima, y cada jefe mata a uno: quién, dónde y cuándo está en CONFIG.intro.caen (introCaeEn, intro.js), igual para
   todos los PC; el jefe llega hasta ahí en introJefe. Al que le pegan vuela, y al caer su cuerpo queda suelto (personajes-ragdoll.js).
   También van aquí las manos que alcanzan un punto exacto (introAlcanza) y el tablero con sus credenciales en PM-01. Solo navegador. Script clásico. */
"use strict";
const INT_JEFE_DE=["ariete","tendido","ahogado","sudario"]; // al primero lo mata el Ariete, y así. A Elías, La Hora Punta
const INT_ES={ariete:e=>e.ari,tendido:e=>e.ten,ahogado:e=>e.aho,sudario:e=>e.sud};
const INT_LIDER="ELÍAS CÁRCAMO";
const INT_RUNNER={
  ingeniero:["TITO","TITO VERA","Dejó andando el compresor antes de salir. Sigue andando."],
  medica:["PAZ","PAZ LONCÓN","Siempre salía al final, por si alguien se quedaba atrás."],
  grafitera:["KIARA","KIARA SOTO","La flecha de la escotilla la pintó ella. Decía que alguien la iba a necesitar."],
  cantante:["ALEX","ALEX FUENTES","Cantaba por la radio cuando venía de vuelta. Así sabíamos que venía."],
  veterinario:["NIBALDO","NIBALDO REYES","Les tenía nombre a todas las ratas del túnel."],
  atleta:["RAI","RAI MUÑOZ","Nunca llegó segundo a la escotilla."]};
// quiénes vienen: las vocaciones que no eligió nadie. {lider, cuatro}. Se decide al partir la escena y no cambia
function introElenco(){
  if(INT.elenco)return INT.elenco;
  const hay=new Set(enRed?red.jugadores.map(j=>j.vocacion):[CUERPO.voc]),todas=Object.keys(INT_RUNNER),L=todas.filter(v=>!hay.has(v)),lider=!L.length||L.includes("atleta")?"atleta":L[0],R=L.filter(v=>v!==lider);
  for(const v of todas)if(R.length<4&&v!==lider&&!R.includes(v))R.push(v); // con muchos jugadores, se repite oficio
  return INT.elenco={lider,cuatro:R.slice(0,4)};
}

/* ---- una mano que llega a un punto del mundo ---- brazo de dos huesos, con el codo afuera y abajo. w: cuánto manda. Devuelve los m que le faltaron */
const _alV=Array.from({length:6},()=>new THREE.Vector3()),_alQ=Array.from({length:4},()=>new THREE.Quaternion()),_alX=new THREE.Vector3(1,0,0);
function introAlcanza(K,izq,T,w){
  if(w<=0)return 0;
  const A=izq?K.armL:K.armR,[d,v0,e,p,c]=_alV,[q0,qs,qe]=_alQ,L1=A.el.position.length(),L2=A.wr.position.length();
  K.chest.updateWorldMatrix(true,false);d.copy(T);K.chest.worldToLocal(d).sub(A.sh.position);
  const len=d.length(),D=clamp(len,0.09,(L1+L2)*0.998),g=Math.acos(clamp((D*D-L1*L1-L2*L2)/(2*L1*L2),-1,1));d.multiplyScalar(1/Math.max(len,1e-6));
  q0.setFromUnitVectors(v0.set(0,-(L1+L2*Math.cos(g)),-L2*Math.sin(g)).normalize(),d);
  e.set(0,-1,0).applyQuaternion(q0);e.addScaledVector(d,-e.dot(d));p.set(izq?-0.7:0.7,-0.6,0.35);p.addScaledVector(d,-p.dot(d));
  qs.setFromAxisAngle(d,Math.atan2(d.dot(c.crossVectors(e,p)),e.dot(p))).multiply(q0);qe.setFromAxisAngle(_alX,g);
  A.sh.quaternion.slerp(qs,w);A.el.quaternion.slerp(qe,w);A.wr.quaternion.slerp(qe.identity(),w);A.sh.updateWorldMatrix(true,true);
  return Math.max(0,len-D);
}
// la postura de siempre solo mueve un eje del codo y la muñeca: hay que devolver los otros a cero antes de cada cuadro
const introSuelta=K=>{for(const A of [K.armL,K.armR]){A.el.rotation.set(0,0,0);A.wr.rotation.set(0,0,0);}};

/* ---- los cuatro ---- */
const INT_FLAIL=(t,k)=>({shLX:1.6+0.9*Math.sin(t*17),shRX:1.4-0.9*Math.sin(t*15+1),shLZ:-0.9,shRZ:0.9,elL:0.5,elR:0.6,thLX:0.7*Math.sin(t*14),thRX:-0.6*Math.sin(t*13),knL:0.8,knR:1,spRX:0.35*k,chRX:0.3*k,hdRX:0.4*k});
// cómo muere cada uno: v: m/s hacia los jugadores, de costado y hacia arriba · tiembla: s que lo sostiene la corriente
const INT_MUERE={ariete:{v:[2.4,2.6,4.6]},tendido:{v:[0,0,0],tiembla:0.95},ahogado:{v:[2.2,-5,2.2]},sudario:{v:[1.5,7,3.4]}};
function introCuaUno(i){
  const voc=introElenco().cuatro[i],c=introCuerpo("cua"+i,voc,2);
  if(!c.listo){const a=armasDe(voc);c.arma=a.find(k=>CONFIG.armas[k].ranura==="principal")||a[0]||"pistol";vestirArma(c.K,c.arma);c.K.llevaT=1;c.listo=true;}
  return c;
}
// antes de partir, en negro: arma los cuerpos de a uno y espera a que el juego deje de trabarse. true: ya se puede empezar (a los 12 s, igual)
function introListos(){
  const L=INT.listo||(INT.listo={i:0,ok:0,de:performance.now(),a:0}),t=performance.now(),d=t-L.a;L.a=t;
  if(!enRed||red.jugadores.length!==L.n){L.n=enRed?red.jugadores.length:0;if(L.n){INT.elenco=null;L.i=0;}} // entró otro: puede cambiar quién viene
  if(L.i<5){if(L.i)introCuaUno(L.i-1);else introCuerpo("el",introElenco().lider,2);L.i++;return false;}
  const G=INT.g,van=[G.el,G.cua0,G.cua1,G.cua2,G.cua3].every(c=>c&&c.K.traje===c.K.trajeQ);L.ok=van&&d<120?L.ok+1:0;
  return L.ok>8||t-L.de>12000;
}
function introCuaPon(c,x,y,z,face,dt,vx=0,vz=0,vy=0){
  const {K,s}=c;if(K.player.parent!==scene)scene.add(K.player);K.player.visible=true;
  let d=face-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.face+=d*Math.min(1,9*dt);s.pface=s.face;
  Object.assign(s,{x,y,z,vx,vz,vy,onGround:!vy,camina:!vy&&Math.hypot(vx,vz)>0});animarCuerpo(s,K,Math.min(dt,0.1),{ix:0,iz:0},s,false);
}
const introCuaReset=()=>{const G=INT.g;if(G)for(let i=0;i<4;i++){const c=G["cua"+i];if(c){c.K.player.visible=false;c.s.inmovil=false;c.K.gesto=null;c.pega=false;c.dir=null;}}};
// dónde está el cuerpo del número i: para la cámara
function introCuaDonde(i,v){const c=INT.g&&INT.g["cua"+i];if(!c)return v;(c.s.inmovil?c.K.hips:c.K.chest).getWorldPosition(v);return v;}
function introCuadrilla(t,dt){
  for(let i=0;i<4;i++){
    const k=INT_JEFE_DE[i],c=introCuaUno(i),Q=introCaeEn(k),M=INT_MUERE[k],y0=groundYAt(Q.x,Q.z,0.5),u=t-Q.t,ax=-Math.cos(Q.a),az=-Math.sin(Q.a),e=enemies.find(INT_ES[k]),tb=M.tiembla||0;
    const mx=e?e.x:Q.x-ax*8,mz=e?e.z:Q.z-az*8,cara=Math.atan2(-(mx-Q.x),-(mz-Q.z)),K=c.K;
    if(u<0){ // sostiene la línea; al final retrocede un par de pasos sin dejar de tirar
      const r=0.9*(1-suave((u+3)/2.6)),vr=u>-3&&u<-0.4?0.35:0;K.gesto=null;c.s.inmovil=false;c.pega=false;
      introCuaPon(c,Q.x-ax*r,y0,Q.z-az*r,cara,dt,ax*vr,az*vr);c.s.aimT=0.3;K.alza=0.12;K.patada=(K.patada||0)*Math.exp(-14*dt);
      if(t>1.4&&(c.tiro=(c.tiro??0.3*i)-dt)<=0){ // ráfagas cortas, a lo que tenga más cerca
        c.n=(c.n||0)+1;c.tiro=c.n%4?0.17+0.05*i:0.7+Math.random()*0.6;
        const o=u<-4?enemies.reduce((m,q)=>q.isBoss||Math.abs(Math.atan2(Math.sin(Math.atan2(q.z-Q.z,q.x-Q.x)-Q.a),Math.cos(Math.atan2(q.z-Q.z,q.x-Q.x)-Q.a)))>0.7?m:!m||Math.hypot(q.x-Q.x,q.z-Q.z)<Math.hypot(m.x-Q.x,m.z-Q.z)?q:m,null)||e:e;
        if(o)HUV.disparo({x:c.s.x,y:y0,z:c.s.z,g:{visible:true,rotation:{y:c.s.face}},zm:{K}},o.x+(Math.random()-0.5),(o.y||0)+(o.air||0)+(o.isBoss?2.6:1.1),o.z+(Math.random()-0.5),c.arma,false);K.patada=1;
      }
      continue;
    }
    if(!c.pega&&INT.fase===INT_F.cine){c.pega=true;introCuaGolpe(k,Q.x,y0,Q.z,ax,az);}
    const w=u-tb,vx=ax*M.v[0]-az*M.v[1],vz=az*M.v[0]+ax*M.v[1],vuela=M.v[2]>0?0.36:0,fin=vuela?0.62:0,X=Q.x+vx*fin,Z=Q.z+vz*fin,piso=groundYAt(X,Z,y0+0.5);
    if(w<0&&INT.fase===INT_F.cine){ // la corriente lo levanta y lo sacude
      const h=0.55*Math.sin(Math.PI*clamp(u/tb,0,1));K.gesto={w:1,P:{...INT_FLAIL(t*2.4,1),shLZ:-1.3,shRZ:1.3,spRX:0.45}};c.s.aimT=0;introCuaPon(c,Q.x+0.05*Math.sin(t*61),y0+h,Q.z+0.05*Math.sin(t*53),c.s.face,dt,0,0,0.01);
      if(Math.random()<0.7)puff(Q.x+(Math.random()-0.5)*0.8,y0+h+0.3+Math.random()*1.5,Q.z+(Math.random()-0.5)*0.8,2,0x9ad8ff,2.4,1.2,2,0.18);
    }else if(w<vuela&&INT.fase===INT_F.cine){K.gesto={w:1,P:INT_FLAIL(t,1)};c.s.aimT=0;introCuaPon(c,Q.x+vx*w,y0+M.v[2]*w-6*w*w,Q.z+vz*w,c.s.face,dt,vx,vz,Math.max(0.01,M.v[2]-12*w));}
    else{ // cae suelto y ahí se queda
      K.gesto=null;if(!c.s.inmovil){c.s.inmovil=true;c.s.aimT=0;}
      const {s}=c;s.vx=s.vz=s.vy=0;s.onGround=true;if(Math.hypot(st.x-X,st.z-Z)>70){K.player.visible=false;continue;}
      K.player.visible=true;Object.assign(s,{x:X,y:piso,z:Z});animarCuerpo(s,K,Math.min(dt,0.1),{ix:0,iz:0},s,false);
    }
  }
}
// el golpe: lo que se ve y se oye
function introCuaGolpe(k,x,y,z,ax,az){
  const sangre=n=>{for(let i=0;i<n;i++)SANGRE.salpica(x,y+1.1+i*0.2,z,ax+(Math.random()-0.5),0.4,az+(Math.random()-0.5),1.3);};
  st.shake=Math.max(st.shake||0,0.5);sfx("plaf",{v:1});
  if(k==="ariete"){sfx("ruge",{v:1});puff(x,y+0.2,z,26,0x6a6056,6,3,4,1);sangre(3);}
  else if(k==="tendido"){for(let i=0;i<4;i++)setTimeout(()=>{if(INT.fase===INT_F.cine)sfx("chispa",{v:1});},i*210);flashK=Math.max(flashK,0.35);puff(x,y+1,z,24,0xbfe8ff,5,3,2,0.35);}
  else if(k==="ahogado"){sfx("chapoteo",{v:1});puff(x,y+0.6,z,40,0x5f9a92,6,6,9,0.9);puff(x,y+0.3,z,16,0xc8d6cc,4,4,7,0.7);sangre(2);}
  else{sfx("ruge",{v:0.9});puff(x,y+1,z,18,0x8f8a72,7,2,3,0.7);sangre(4);}
}

/* ---- en PM-01: el tablero con las credenciales de los que no volvieron ---- */
const introCaidos=()=>{const E=introElenco();return[[E.lider,INT_LIDER,"Salía a buscar gente aunque no le tocara. Con ustedes fueron once."],...E.cuatro.map(v=>[v,INT_RUNNER[v][1],INT_RUNNER[v][2]])];};
function introTablero(){
  const G=introArma(),T=INT_.tablero,cu=introElenco();if(G.tablero&&G.tableroDe===cu)return G.tablero;
  if(G.tablero){G.tablero.removeFromParent();G.tabTex.dispose();}
  const g=G.tablero=new THREE.Group(),cv=document.createElement("canvas"),C=cv.getContext("2d"),tex=G.tabTex=new THREE.CanvasTexture(cv);G.tableroDe=cu;cv.width=1024;cv.height=600;tex.anisotropy=8;
  const pinta=()=>{
    C.fillStyle="#3a342b";C.fillRect(0,0,1024,600);C.strokeStyle="#1d1a16";C.lineWidth=18;C.strokeRect(9,9,1006,582);
    C.fillStyle="#d9c9a0";C.font="700 54px sans-serif";C.textAlign="center";C.fillText("RUNNERS · PM-01",512,86);
    introCaidos().forEach(([voc,nom],i)=>{
      const x=40+i*159,y=150+(i%2)*14;C.save();C.translate(x+72,y);C.rotate((i%3-1)*0.035);C.strokeStyle="#8a2b22";C.lineWidth=7;C.beginPath();C.moveTo(-16,0);C.lineTo(0,-26);C.lineTo(16,0);C.stroke();
      C.fillStyle="#e4dcc6";C.fillRect(-70,0,140,300);C.fillStyle=vocInfo(voc).color;C.fillRect(-70,0,140,34);C.fillStyle="#1b1814";C.font="700 19px sans-serif";C.fillText(vocInfo(voc).nombre.toUpperCase(),0,24);
      const im=G["ret_"+voc];if(im&&im.complete&&im.naturalWidth){const q=Math.min(im.naturalWidth,im.naturalHeight);C.filter="grayscale(.7)";C.drawImage(im,(im.naturalWidth-q)/2,0,q,q,-60,46,120,120);C.filter="none";}else{C.fillStyle="#9a917c";C.fillRect(-60,46,120,120);}
      C.fillStyle="#1b1814";C.font="700 24px sans-serif";nom.split(" ").forEach((p,n)=>C.fillText(p,0,206+n*28));C.font="600 17px sans-serif";C.fillStyle="#8a2b22";C.fillText("NO VOLVIÓ",0,278);C.restore();
    });
    C.strokeStyle="#8a7f68";C.setLineDash([10,8]);C.lineWidth=4;C.strokeRect(846,150,140,300);C.setLineDash([]);C.fillStyle="#d9c9a0";C.font="700 40px sans-serif";C.fillText("TÚ",916,312);C.font="600 22px sans-serif";C.fillStyle="#b9aa86";C.fillText("Se buscan runners. Hablar con Rubén.",512,548);tex.needsUpdate=true;};
  for(const [voc] of introCaidos())if(!G["ret_"+voc]){const im=G["ret_"+voc]=new Image();im.onload=pinta;im.src=vocInfo(voc).icono;}
  pinta();
  const m=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85}),caja=(w,h,d,x,y,z,M)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;},fi=m(0x4b4a45);
  for(const x of [-0.82,0.82]){caja(0.05,1.95,0.05,x,0.975,0,fi);caja(0.05,0.04,0.55,x,0.02,0,fi);}
  caja(1.72,1.02,0.035,0,1.36,0,m(0x2a251e));const f=new THREE.Mesh(new THREE.PlaneGeometry(1.66,0.97),new THREE.MeshStandardMaterial({map:tex,roughness:0.9,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.18}));f.position.set(0,1.36,0.02);g.add(f);
  g.position.set(T.x,T.y,T.z);g.rotation.y=T.giro;escenas.metroScene.add(g);return g;
}
function introCredencial(){const L=introCaidos(),n=INT.cred=((INT.cred??-1)+1)%L.length;radio(L[n][2],L[n][2],"#d9c9a0",L[n][1]);}
