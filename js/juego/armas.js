/* Metrorunners · js/juego/armas.js — las armas en la mano: disparar, apuntar, cargador, recarga, cambio de arma, proyectiles y virotes
   que se recogen. Los lanzables y lo que dejan al caer están en lanzables.js. Los números están en CONFIG.armas y CONFIG.municion; los modelos, en personajes-armas.js; los sonidos, en audio.js.
   Qué armas y cuánta munición tienes lo guarda la mochila (js/backpack.js). Solo dispara el jugador de este PC: en red todavía no hay
   combate (lo llevará el servidor, ver ROADMAP "Etapas de red").
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
// el dardo curativo de la Médica es una habilidad, pero vuela y pega por el mismo camino que un tiro: se encuentra en ARMAS por su nombre y no sale al recorrerlas, así nadie lo recibe como arma
const DARDO="dardoMedica";Object.defineProperty(CONFIG.armas,DARDO,{value:CONFIG.habilidades.medica.tactica.dardo,enumerable:false});
const ARMAS=CONFIG.armas,MUNI=CONFIG.municion,CMB=CONFIG.combate,RANURAS=["principal","secundaria","cuerpo"];
// cd: s para el próximo disparo · rec: recarga en curso {t,dur} · ap: 0 a 1, cuánto se está apuntando
// golpe: s que faltan para que el golpe del tubo llegue · sprint: s desde el último sprint · disp: abanico actual (lo usa la mira)
const AR={id:"tubo",cd:0,rec:null,ap:0,apretado:false,pide:0,golpe:0,golpeT:0,prep:false,vuelve:0,antes:"tubo",sprint:9,disp:0,tiros:0,sinT:0,clava:0,atras:0,carga:0,serie:0,sinG:9,tipo:null,fuerte:0};
const vocMia=()=>prog.voc||"veterinario";
const vocDe=a=>a.voc||a.afin||[];
const afinDe=(j,a)=>vocDe(a).includes(j.prog.voc||"veterinario"); // ¿el arma a es de la vocación del jugador j?
const esAfin=a=>vocDe(a).includes(vocMia());
const armaInfo=()=>armaMia(AR.id);
const enMano=()=>typeof backpack!=="undefined"&&backpack?backpack:null;
// munición de las armas que lleva puestas, primero la que más le falta en proporción a lo que cabe
const munFalta=b=>[...new Set(RANURAS.map(r=>ARMAS[b.ranura(r)]?.mun).filter(Boolean))].sort((p,q)=>b.quantity(p)/MUNI[p].limite-b.quantity(q)/MUNI[q].limite);
const armaCargada=()=>{const b=enMano();return b?b.cargador(AR.id):0;};
const armaReserva=()=>{const b=enMano(),m=armaInfo().mun;return b&&m?b.quantity(m):0;};
// donde se puede pelear: en la superficie; en el refugio las armas van guardadas
const zonaCombate=()=>(typeof escenas==="undefined"||!escenas?.active||!!escenas.active.combat);

/* ---- tener en la mano, cambiar y recargar ---- */
function empunar(id,callado){
  if(!ARMAS[id])return;
  if(AR.id!==id&&!callado)sfxArma(id,"saca");
  if(AR.id!==id)AR.cd=Math.max(AR.cd,callado?0:0.3);
  if(!ARMAS[AR.id].lanza)AR.antes=AR.id; // a la que se vuelve cuando se acaban los lanzables
  AR.id=id;AR.rec=null;AR.prep=false;AR.vuelve=0;AR.golpe=AR.golpeT=0;AR.carga=AR.serie=0;AR.pide=0;AR.sinT=0;
  if(typeof armaCambia==="function")armaCambia(CUERPO,id);
}
function cambiarArma(todo){ // todo: también los lanzables (mando, que no tiene la tecla G)
  const b=enMano();if(!b)return;
  const L=[...RANURAS,...(todo?["lanzable","lanzable2"]:[])].map(r=>b.ranura(r)).filter(Boolean),i=armaInfo().lanza&&!todo?L.indexOf(AR.antes)-1:L.indexOf(AR.id);
  if(L.length>1)empunar(L[(i+1)%L.length]);
}
// sin balas en el cargador ni en la mochila: pasa sola a la otra arma de fuego si tiene, y si no, al fierro. false: no hay a cuál
function armaVacia(){
  const b=enMano(),a=armaInfo();if(!b||!a.mun||a.lanza||armaCargada()>0||b.quantity(a.mun))return false;
  const L=RANURAS.map(r=>b.ranura(r)).filter(id=>id&&id!==AR.id&&!armRota(ARMI,id)&&(!ARMAS[id].mun||b.cargador(id)>0||b.quantity(ARMAS[id].mun)>0));
  if(!L.length)return false;AR.sinT=0;empunar(L[0]);return true;
}
function recargar(){
  const a=armaInfo(),b=enMano();
  if(!b||!a.mun||AR.rec)return false;
  const hay=b.cargador(AR.id),tope=a.cap+(a.mas1&&hay>0?1:0);
  if(hay>=tope)return false;
  if(!b.quantity(a.mun)){toast("SIN "+MUNI[a.mun].nombre.toUpperCase()+" · X CAMBIA DE ARMA","#ffad95",true);return false;}
  AR.rec={t:0,dur:a.recarga,tope,conBala:!!a.mas1&&hay>0};
  sfxArma(AR.id,"recarga");recPaso(-1,0);
  return true;
}
// pasos de la recarga (CONFIG.armas[id].pasos) que caen entre t0 y t1
function recPaso(t0,t1){const P=armaInfo().pasos||[];for(let k=0;k<P.length;k++)if(P[k]>t0&&P[k]<=t1&&!(k===2&&AR.rec.conBala)){sfxPaso(AR.id,k);if(!SIN_DIBUJO)recGolpe(k);}}
// arma a punto (la comodidad del ingeniero): mientras dura, el cargador se rellena solo con lo que hay en la mochila
function armaPunto(a){
  const b=enMano();if(!b||!a.mun||a.modo==="solo")return; // la ballesta solo recarga más rápido (habRecarga)
  const n=Math.min(a.cap-b.cargador(AR.id),b.quantity(a.mun));if(n<=0)return;
  b.cargar(AR.id,n);AR.rec=null;AR.autoRec=AR.sinT=0;
}
function updRecarga(dt){
  const r=AR.rec,a=armaInfo(),b=enMano();
  if(!r||!b)return;
  const t0=r.t;r.t+=dt;recPaso(t0,r.t); // suena y se mueve cada paso al llegar a él: si la recarga se corta, lo que falta no suena
  if(r.t<r.dur)return;
  const falta=r.tope-b.cargador(AR.id),n=Math.min(a.modo==="uno"?(AR.id==="bombeo"&&esAfin(a)?2:1):falta,falta,b.quantity(a.mun));
  b.cargar(AR.id,n);
  if(a.modo==="uno"&&b.cargador(AR.id)<r.tope&&b.quantity(a.mun)){r.t=0;recPaso(-1,0);}
  else{AR.rec=null;if(a.modo==="uno")sfxArma(AR.id,"cierra");}
}

/* ---- puntería ---- */
// rayo contra los enemigos: cada uno es un cilindro. Devuelve el más cercano antes de "max", y si fue en la cabeza
const RAYO={e:null,t:0,cabeza:false,zona:0};
function rayoEnemigos(ox,oy,oz,dx,dy,dz,max,margen){
  RAYO.e=null;RAYO.t=max;RAYO.cabeza=false;
  const A=dx*dx+dz*dz;
  for(const e of RIVALES.length&&!ZR.ajeno?enemies.concat(RIVALES):enemies){ // en un duelo, también el otro jugador
    if(e.hp<=0)continue;
    if(e.caja){const t=rayoCaja(e,ox,oy,oz,dx,dy,dz,margen||0.06);if(t<0||t>=RAYO.t)continue;RAYO.e=e;RAYO.t=t;RAYO.zona=JEFX[e.jx].apunta(e,ox,oy,oz,dx,dy,dz);RAYO.cabeza=false;continue;} // cuerpo largo (pesadillas-grandes.js)
    if(e.ver){const q=JEFX[e.jx].rayo(e,ox,oy,oz,dx,dy,dz,RAYO.t);if(q){RAYO.e=e;RAYO.t=q.t;RAYO.zona=q.zona;RAYO.cabeza=false;}continue;} // las del Templo: patas, tronco y luces, no un cilindro (bestias.js)
    const r=(e.blanco||e.r)+(margen||0.06),cx=ox-e.x,cz=oz-e.z,y0=e.y+(e.air||0),y1=y0+e.h+0.1;
    if(e.aho){const t=ahoCara(e,ox,oy,oz,dx,dy,dz);if(t<RAYO.t){RAYO.e=e;RAYO.t=t;RAYO.zona=1;RAYO.cabeza=false;continue;}} // tirado, la cara le queda fuera del cilindro
    let t0=0,t1=max;
    if(A>1e-9){
      const B=cx*dx+cz*dz,C=cx*cx+cz*cz-r*r,D=B*B-A*C;
      if(D<0)continue;
      const s=Math.sqrt(D);t0=Math.max(0,(-B-s)/A);t1=(-B+s)/A;
    }else if(cx*cx+cz*cz>r*r)continue;
    if(Math.abs(dy)>1e-9){const a=(y0-oy)/dy,b=(y1-oy)/dy;t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));}
    else if(oy<y0||oy>y1)continue;
    if(t1<t0||t0>=RAYO.t)continue;
    RAYO.e=e;RAYO.t=t0;RAYO.zona=0;if(e.ari){RAYO.zona=arieteApunta(e,ox,oy,oz,dx,dy,dz);RAYO.cabeza=false;continue;}
    if(e.sud){RAYO.zona=sudarioApunta(e,ox,oy,oz,dx,dy,dz);RAYO.cabeza=false;continue;}
    if(e.jx){RAYO.zona=JEFX[e.jx].apunta(e,ox,oy,oz,dx,dy,dz);RAYO.cabeza=false;continue;}
    // la altura a la que pasa por el centro del cuerpo decide si es cabeza
    const tc=A>1e-9?clamp(-(cx*dx+cz*dz)/A,t0,t1):t0;
    RAYO.cabeza=oy+dy*tc>y0+e.h*0.8;
  }
  return RAYO;
}
const rayoMuro=(ox,oy,oz,dx,dy,dz,max)=>{
  const ex=ox+dx*max,ez=oz+dz*max;let L=qBoxes(Math.min(ox,ex)-0.3,Math.max(ox,ex)+0.3,Math.min(oz,ez)-0.3,Math.max(oz,ez)+0.3);
  if(L.some(b=>b.reja))L=L.filter(b=>!b.reja); // la parte calada de una cortina (torre-cortina.js) deja pasar las balas
  return rayHit(L,ox,oy,oz,dx,dy,dz,0,max);
};
// ¿hay un muro entre dos puntos?
function tapado(ox,oy,oz,x,y,z){
  const dx=x-ox,dy=y-oy,dz=z-oz,L=Math.hypot(dx,dy,dz)||1;
  return rayoMuro(ox,oy,oz,dx/L,dy/L,dz/L,L)<L-0.2;
}
const MIRA={d:[0,0,-1],dist:40};
// dirección desde el arma hacia lo que está justo bajo la mira de la pantalla
function apuntar(ox,oy,oz,alc,ayuda){
  camera.getWorldDirection(_d);
  const c=camera.position,lejos=Math.hypot(c.x-ox,c.z-oz),max=alc+lejos;
  const salto=lejos>0.4?lejos*0.8:0; // en tercera persona se saltan los primeros metros: lo que hay entre la cámara y el jugador
  const px=c.x+_d.x*salto,py=c.y+_d.y*salto,pz=c.z+_d.z*salto;
  let T=rayoMuro(px,py,pz,_d.x,_d.y,_d.z,max);
  if(_d.y<-1e-4&&!enHondo(px,pz)&&!enHondo(px-_d.x*py/_d.y,pz-_d.z*py/_d.y))T=Math.min(T,Math.max(0.5,-py/_d.y)); // el suelo de la calle no tiene caja
  const h=rayoEnemigos(px,py,pz,_d.x,_d.y,_d.z,T);
  if(h.e)T=h.t+0.05;
  let x=px+_d.x*T-ox,y=py+_d.y*T-oy,z=pz+_d.z*T-oz,l=Math.hypot(x,y,z)||1;
  x/=l;y/=l;z/=l;
  if(x*_d.x+y*_d.y+z*_d.z<0.2){x=_d.x;y=_d.y;z=_d.z;l=max;} // algo pegado a la cámara: se dispara derecho
  if(!h.e&&ayuda>0){
    let ba=ayuda;
    for(const e of enemies){
      const ex=e.x-ox,ey=e.y+(e.air||0)+e.h*0.55-oy,ez=e.z-oz,el=Math.hypot(ex,ey,ez);
      if(el>alc||el<0.6||comEnPaz(e))continue;
      const a=Math.acos(clamp((ex*_d.x+ey*_d.y+ez*_d.z)/el,-1,1));
      if(a<ba&&!tapado(ox,oy,oz,e.x,e.y+(e.air||0)+e.h*0.55,e.z)){ba=a;x=ex/el;y=ey/el;z=ez/el;l=el;}
    }
  }
  MIRA.d[0]=x;MIRA.d[1]=y;MIRA.d[2]=z;MIRA.dist=l;
  return MIRA;
}
// abanico actual: cadera o apuntando, más lo que empeora moverse y estar en el aire
function dispersion(a){
  const mov=clamp(Math.hypot(st.vx,st.vz)/P.runSpeed,0,1.4),aire=!st.onGround;
  let k=lerp(a.disp||0,a.apunta||0,AR.ap)+(a.mov||0)*mov;
  if(aire&&!(vocMia()==="atleta"&&esAfin(a)))k+=0.02+(a.mov||0)*0.6;
  if(st.sliding)k+=RCFG.abre.deslizar+(a.mov||0)*0.5; // al deslizarse: casi nada en las que se disparan bien corriendo
  return k+retroAbre(); // más lo que abre disparar seguido (retroceso.js)
}
function desviar(d,k){
  const a=simRnd()*6.283,r=k*Math.sqrt(simRnd()),u=Math.cos(a)*r,v=Math.sin(a)*r;
  const h=Math.hypot(d[0],d[2])||1,rx=-d[2]/h,rz=d[0]/h;
  const x=d[0]+rx*u-d[0]*d[1]/h*v,y=d[1]+h*v,z=d[2]+rz*u-d[2]*d[1]/h*v,l=Math.hypot(x,y,z);
  return [x/l,y/l,z/l];
}

/* ---- efectos: estela de bala, fogonazo, proyectiles ---- */
const ESTELAS=[],_esGeo=new THREE.BoxGeometry(0.018,0.018,1);
for(let i=0;i<14;i++){
  const m=new THREE.Mesh(_esGeo,new THREE.MeshBasicMaterial({color:0xffe2ad,transparent:true,opacity:0.7,depthWrite:false}));
  m.visible=false;m.frustumCulled=false;scene.add(m);ESTELAS.push({m,t:0});
}
let _es=0;
function estela(x,y,z,d,L,e=ESTELAS[_es++%ESTELAS.length],fin=null){ // fin: hasta dónde llegó, en las del arma propia, para volver a trazarla desde la boca (FXT.boca)
  e.fin=fin;if(L<1)return;
  const l=Math.min(L,14),c=L-l/2;
  e.m.position.set(x+d[0]*c,y+d[1]*c,z+d[2]*c);e.m.lookAt(x+d[0]*(c+9),y+d[1]*(c+9),z+d[2]*(c+9));
  e.m.scale.set(1,1,l);e.m.visible=true;e.t=0.06;
}
const fogon=glow(0xffa860,0.8,0.8,1);fogon.material.map=TX_FOGON;fogon.visible=false;scene.add(fogon);let fogonT=0,fogonD=1,fogonB=1;
const fogonBrilla=q=>Math.min(1,q*1.5)**1.5; // parte lleno y se apaga
const fogonDe=id=>CONFIG.fogonazo[id]||CONFIG.fogonazo.otra;
const _bp=new THREE.Vector3();
// punta del cañón en el mundo (solo para dibujar)
function bocaArma(){
  const L=ARMAS3D.INFO[AR.id].boca,fp=FP||AR.mira;
  if(fp&&fpArma.g)return fpArma.g.localToWorld(_bp.set(0,0.055,-L));
  if(CUERPO.armaG)return CUERPO.armaG.localToWorld(_bp.set(0,0.055,-L));
  return _bp.set(st.x,st.y+1.3,st.z);
}
/* proyectiles que vuelan (virote, clavo, dardo, lanzable) */
const VUELO=[];
const _clavoG=new THREE.CylinderGeometry(0.006,0.006,0.09,5).rotateX(Math.PI/2),_dardoG=new THREE.CylinderGeometry(0.014,0.004,0.16,6).rotateX(Math.PI/2);
const _clavoM=new THREE.MeshLambertMaterial({color:0xb8bec4}),_dardoM=new THREE.MeshLambertMaterial({color:0x3f9e74});
for(let i=0;i<40;i++){const m=new THREE.Mesh(_clavoG,_clavoM);m.visible=false;scene.add(m);VUELO.push({m,a:false,id:"",p:[0,0,0],v:[0,0,0],vida:0,dmg:0,g:0});}
// virote que vuela y queda clavado
const geoVuelo=()=>SIN_DIBUJO?_clavoG:ARMAS3D.geoVirote();
function lanzar(j,id,a,ox,oy,oz,d,dist,fuerza,dmg){
  const s=VUELO.find(q=>!q.a);if(!s)return;
  const v=a.vel*fuerza;
  s.a=true;s.j=j;s.id=id;s.dmg=dmg;s.g=a.caida||0;s.vida=a.alcance/v*1.6;
  s.p[0]=ox;s.p[1]=oy;s.p[2]=oz;
  // se apunta un poco más alto para que la caída termine justo en la mira
  s.v[0]=d[0]*v;s.v[1]=d[1]*v+0.5*s.g*Math.min(dist,a.alcance)/v;s.v[2]=d[2]*v;
  const m=s.m;
  s.giro=0;
  if(a.recupera){m.geometry=geoVuelo();m.material=PR.mat;}
  else if(a.lanza){s.giro=1;if(!SIN_DIBUJO){const q=ARMAS3D.malla(id).children[0];m.geometry=q.geometry;m.material=q.material;}}
  else if(id===DARDO){m.geometry=_dardoG;m.material=_dardoM;}
  else{m.geometry=_clavoG;m.material=_clavoM;}
  m.position.set(ox,oy,oz);m.visible=true;
}
/* virotes clavados que se pueden recoger */
const CLAVADAS=[];
function clavar(x,y,z,v,mun){
  if(CLAVADAS.length>=24)scene.remove(CLAVADAS.shift().m);
  const m=new THREE.Mesh(geoVuelo(),PR.mat),l=Math.hypot(...v)||1;
  const k=0.34;
  m.position.set(x-v[0]/l*k,y-v[1]/l*k,z-v[2]/l*k);m.lookAt(x-v[0],y-v[1],z-v[2]); // la punta del modelo va hacia -z
  scene.add(m);CLAVADAS.push({m,x,y,z,mun});
}
function updClavadas(){
  const b=enMano();if(!b)return;
  for(let i=CLAVADAS.length-1;i>=0;i--){
    const f=CLAVADAS[i];
    if(Math.hypot(f.x-st.x,f.z-st.z)>1.5||Math.abs(f.y-st.y-0.8)>2)continue;
    if(!b.add(f.mun,1))continue;
    scene.remove(f.m);CLAVADAS.splice(i,1);popup("+1 VIROTE",f.x,f.y+0.4,f.z,"#e8dcc0");sfx("recoge");
  }
}
// duerme, marca y daña a un enemigo con un proyectil o bala
// cab: los perdigones ya traen sumado lo de la cabeza; solo avisa que dio ahí
const HERIDA=new Map(Object.entries(CONFIG.golpes.herida).filter(([k])=>ARMAS[k]).map(([k,v])=>[ARMAS[k],v]));
let _clavaR=false; // el último impacto encontró cuerpo donde clavarse
function impacto(j,e,a,dmg,cabeza,kx,kz,x,y,z,zona,cab,ky=0,parte=1){
  if(a.marcaAfin&&afinDe(j,a)){e.pint=a.marcaAfin;e.pintCol=0x3fd0c0;}
  if(j.st.baT>0&&!a.duerme)balaPinta(e,x,y,z);
  if(cabeza&&!a.duerme)dmg*=CMB.cabeza;
  if(a.contraJefe&&cazQuien(e))dmg*=a.contraJefe;
  const suenio=a.duerme||0;
  if(suenio&&e.stun<=0)popup(e.isBoss?"ATURDIDO":"DORMIDO",e.x,e.y+e.h+1.1,e.z,"#bfe3d0");
  if(cabeza&&!a.duerme)popup("CABEZA",e.x,e.y+e.h+1.1,e.z,"#ffb98a");
  if(!SIN_DIBUJO&&!a.duerme){const c=enCabeza(e,cabeza||cab,zona);const da=GOLPE.da(e,x,y,z,kx,ky,kz,dmg,c,undefined,undefined,undefined,0,HERIDA.get(a),a.perdigones?Math.round(parte*a.perdigones):0),p=da||{x,y,z};_clavaR=!!da;SANGRE.tiro(e,p.x,p.y,p.z,kx,0,kz,c,zona,clamp(0.7+dmg/(a.mun?52:70),0.8,CONFIG.sangre.fuerte),a.perdigones?"perdigones":"bala");if(c&&j.local&&!ZR.ajeno)SANGRE.marca();if(!e.ari&&!(e.jx==="balon"&&zona))sfxPegaBala("carne",x,y,z);}
  if(e.ari&&!SIN_DIBUJO)FXT.chispa(x,y,z,zona>0);
  ZR.punto=[x,y,z];hitEnemy(e,dmg,kx,kz,a.empuje*parte,suenio||(a.aturde||0.12)*parte,j,zona);ZR.punto=null;
}
function updVuelo(dt){
  for(const s of VUELO){
    if(!s.a)continue;
    ZR.ajeno=enRed&&s.j!==players[0]; // lo lanzó otro: se ve, pero el daño lo avisa su PC
    s.vida-=dt;s.v[1]-=s.g*dt;
    const a=ARMAS[s.id],p=s.p,L=Math.hypot(...s.v)*dt||1e-6,d=s.v.map(c=>c*dt/L);
    const muro=rayoMuro(p[0],p[1],p[2],d[0],d[1],d[2],L+0.02),suelo=d[1]<0&&!enHondo(p[0],p[2])?(0.02-p[1])/d[1]:Infinity;
    const tope=Math.min(L,muro,suelo<0?0:suelo);
    const h=rayoEnemigos(p[0],p[1],p[2],d[0],d[1],d[2],tope,0.1);
    // dardo médico: cura al compañero que toca en vez de dañarlo
    let amigo=null;
    if(a.cura&&afinDe(s.j,a))for(const j of enRed?curables(s.j):players)if(j!==s.j){
      const t=clamp((j.st.x-p[0])*d[0]+(j.st.y+0.9-p[1])*d[1]+(j.st.z-p[2])*d[2],0,tope);
      if(Math.hypot(j.st.x-p[0]-d[0]*t,(j.st.y+0.9-p[1]-d[1]*t)*0.5,j.st.z-p[2]-d[2]*t)<0.5&&(!h.e||t<h.t))amigo=j;
    }
    if(amigo&&enRed){if(!ZR.ajeno)misionPide("cura","dardo",amigo.id);s.a=false;s.m.visible=false;continue;} // la vida la sube el servidor
    if(amigo){
      amigo.st.hp=Math.min(hpMax(amigo.prog),amigo.st.hp+a.cura);
      popup("+"+a.cura,amigo.st.x,amigo.st.y+2,amigo.st.z,"#7fdca8");s.a=false;s.m.visible=false;continue;
    }
    if(h.e&&h.e.rival){s.a=false;s.m.visible=false;continue;} // duelo: el daño lo pone el servidor
    if(h.e){
      const x=p[0]+d[0]*h.t,y=p[1]+d[1]*h.t,z=p[2]+d[2]*h.t,e=h.e;
      ZR.con=s.id;_clavaR=false;impacto(s.j,e,a,s.dmg,h.cabeza,s.v[0],s.v[2],x,y,z,h.zona,false,s.v[1]);
      if(a.zona)zonaCae(s,a,x,y,z,d,e);
      const vuelve=a.recupera&&simRnd()<a.recupera&&!ZR.ajeno,queda=!SIN_DIBUJO&&_clavaR&&(a.recupera||a.mun==="clavos")&&CLAVO.pone(e,s.id,s.v,vuelve?a.mun:"",s.m.geometry,s.m.material); // clavado en el cuerpo (clavado-vista.js)
      if(vuelve&&!queda)clavar(e.x,e.y+0.12,e.z,[d[0],-1.4,d[2]],a.mun);
      s.a=false;s.m.visible=false;continue;
    }
    if(tope<L){
      const x=p[0]+d[0]*tope,y=p[1]+d[1]*tope,z=p[2]+d[2]*tope;
      if(a.recupera&&simRnd()<a.recupera&&!ZR.ajeno)clavar(x,y,z,s.v,a.mun);
      if(a.zona){zonaCae(s,a,x,y,z,d);s.a=false;s.m.visible=false;continue;}
      puff(x,y,z,3,0xb0aa9c,1.6,1.2);
      if(Math.hypot(x-st.x,z-st.z)<18)sfx("clava");
      s.a=false;s.m.visible=false;continue;
    }
    for(let i=0;i<3;i++)p[i]+=d[i]*L;
    if((s.vida<=0&&!a.zona)||p[1]<-20){s.a=false;s.m.visible=false;continue;}
    s.m.position.set(p[0],p[1],p[2]);
    if(s.giro){s.giro+=dt*11;s.m.rotation.set(-s.giro,Math.atan2(-d[0],-d[2]),0,"YXZ");} // dando vueltas
    else s.m.lookAt(p[0]-d[0],p[1]-d[1],p[2]-d[2]);
  }
  ZR.ajeno=false;
}

/* ---- disparar ---- */
// gira el cuerpo hacia donde se dispara y lo deja así t segundos. En red viaja como parte del comando, para que el servidor haga lo mismo
function encarar(yaw,t){
  if(enRed){ZR.mira=Math.max(ZR.mira,t||0.1);return;}
  if(t)st.aimT=Math.max(st.aimT,t);
  st.face=yaw;
}
const danoArma=()=>dmgMul()*(enMano()?.ajuste||1)*(armRota(ARMI,AR.id)?TAL_.rotaDano:1);
/* ---- EL TIRO: único camino por el que un arma afecta al mundo (balas, perdigones, proyectiles y el golpe del tubo) ----
   No mira teclado, cámara, cargador ni cadencia: eso lo revisa antes quien llama (disparar, o el servidor en la etapa 2 de red).
   j: jugador que dispara (players) · id: clave de CONFIG.armas · dir: [x,y,z] unitario, sale desde el pecho de j
   op: mul multiplicador de daño · fuerza 0 a 1: cuánto del vuelo y del daño lleva un proyectil · abanico en radianes · dist: m hasta lo que está en la mira · derriba (tubo)
   Devuelve false si el jugador o el arma no valen. */
// m hasta el suelo de la calle, que no tiene caja. Ya bajo su nivel, o si cae en un hoyo, no hay: lo para el fondo (rayoMuro). Sin esto, las balas hacia abajo dentro del pozo del agua no le daban a nadie
const sueloTiro=(ox,oy,oz,d)=>{const t=d[1]<0?-oy/d[1]:-1;return t<0||enHondo(ox,oz)||enHondo(ox+d[0]*t,oz+d[2]*t)?Infinity:t;};
function dispararArma(j,id,dir,op={}){
  const a=j?.local&&ARMAS[id]?armaMia(id):ARMAS[id];
  if(!a||!j||j.st.hp<=0||!dir.every(Number.isFinite))return false;
  ZR.con=id;if(enRed)redTiro(id,dir,op);
  j.st.camT=0; // atacar corta el camuflaje
  if(j.local)armaGasta(id);
  if(a.ranura==="cuerpo"){tubazo(j,id,a,dir,op);return true;}
  const ox=j.st.x,oy=j.st.y+alturaTiro(j.st),oz=j.st.z,k=op.abanico||0,fuerza=op.fuerza??1,dmg=a.dano*(op.mul||1);
  const boca=j.local&&!SIN_DIBUJO?bocaArma():_bp.set(ox+dir[0]*0.5,oy+dir[1]*0.5,oz+dir[2]*0.5),bx=boca.x,by=boca.y,bz=boca.z;
  if(a.vel)lanzar(j,id,a,ox,oy,oz,desviar(dir,k),op.dist||a.alcance,0.45+0.55*fuerza,dmg*(0.35+0.65*fuerza));
  else{
    const suma=new Map(),d0=dir.slice(),lim=a.alcance;
    for(let i=0;i<(a.perdigones||1);i++){
      const d=desviar(d0,k),muro=rayoMuro(ox,oy,oz,d[0],d[1],d[2],lim),T=Math.min(lim,muro,sueloTiro(ox,oy,oz,d));
      const h=rayoEnemigos(ox,oy,oz,d[0],d[1],d[2],T),L=h.t,x=ox+d[0]*L,y=oy+d[1]*L,z=oz+d[2]*L;
      if(h.e&&h.e.rival); // duelo: el daño lo pone el servidor
      else if(h.e){ // los perdigones que dan en el mismo enemigo se suman en un solo golpe
        const s=suma.get(h.e)||{n:0,cab:0,d,x,y,z,zona:h.zona};s.n++;if(h.cabeza)s.cab++;suma.set(h.e,s);
      }else if(T<lim&&!SIN_DIBUJO)IMPACTO.bala(x,y,z,d,a,i);
      if(i<4){const ex=x-bx,ey=y-by,ez=z-bz,l=Math.hypot(ex,ey,ez)||1;estela(bx,by,bz,[ex/l,ey/l,ez/l],l,undefined,j.local?[x,y,z]:null);}
    }
    for(const [e,s] of suma){
      // escopeta: de lejos cada perdigón llega con menos fuerza
      const lejos=a.perdigones?clamp(1.25-Math.hypot(e.x-ox,e.z-oz)/lim,0.35,1):1,parte=a.perdigones?s.n/a.perdigones:1; // y empuja según cuántos dieron
      impacto(j,e,a,dmg*lejos*(s.n+s.cab*(CMB.cabeza-1)),false,s.d[0],s.d[2],s.x,s.y,s.z,s.zona,s.cab*2>s.n,s.d[1],parte);
      if(s.cab*2>s.n)popup("CABEZA",e.x,e.y+e.h+1.1,e.z,"#ffb98a");
    }
  }
  if(a.mun&&!a.vel){fogon.position.set(bx,by,bz);const f=fogonDe(id),A=j.local?AR.ap:0,q=CONFIG.fogonazo.apuntando;const e=f.tam*lerp(1,q.tam,A)*(0.85+0.3*Math.random())*(a.sordo?0.35:1);fogon.scale.set(e*(f.ancho||1),e,1);fogon.material.rotation=f.ancho?(Math.random()-0.5)*0.5+(Math.random()<0.5?Math.PI:0):Math.random()*6.283;fogon.material.opacity=fogonB=(f.brillo||1)*lerp(1,q.brillo,A);fogon.visible=true;fogonT=fogonD=f.dura;if(typeof FXT!=="undefined")FXT.tiro(a,bx,by,bz,dir,id,!!j.local);}
  else if(id===DARDO)puff(bx,by,bz,2,0xd5d9d6,0.8,0.5,2,0.2); // la clavadora no lleva: tan cerca del ojo la nube era un velo que tapaba a la criatura
  emitNoise(ox,oz,a.ruido,"shot");
  return true;
}
// aprieta el gatillo el jugador de este PC: revisa cargador y espera, apunta, y el tiro lo hace dispararArma
function disparar(){
  const a=armaInfo(),b=enMano();
  if(!b||!zonaCombate()||st.hp<=0)return false;
  if(a.lanza)return arrojar(a);
  if(!a.mun)return golpear(a);
  if(AR.cd>0)return false;
  if(armRota(ARMI,AR.id)){AR.cd=0.35;sfxArma(AR.id,"seco");toast("ARMA ROTA · REPÁRALA EN EL TALLER","#ffb347",true);return false;}
  const hay=b.cargador(AR.id);
  if(AR.rec){if(a.modo==="uno"&&hay>0)AR.rec=null;else return false;}
  if(hay<=0){
    if(a.modo!=="solo"||!b.quantity(a.mun))sfxArma(AR.id,"seco"); // clic de la recámara vacía
    if(!armaVacia()&&!recargar())AR.cd=0.35;
    return false;
  }
  b.gastar(AR.id);AR.tiros++;
  AR.cd=a.cad*(esAfin(a)&&a.cadAfin||1);
  const ox=st.x,oy=st.y+alturaTiro(st),oz=st.z;
  const m=apuntar(ox,oy,oz,a.alcance,AR.ap>0.5?0:CMB.ayudaPunteria),k=dispersion(a);
  encarar(Math.atan2(-m.d[0],-m.d[2]),0.45);K_ALZA=Math.asin(clamp(m.d[1],-1,1));
  dispararArma(players[0],AR.id,m.d,{mul:danoArma(),abanico:k,dist:m.dist});
  retroTiro(AR.id,a,1);sfxArma(AR.id,"tiro",1,1,a.sordo);
  if(b.cargador(AR.id)<=0&&b.quantity(a.mun))AR.autoRec=a.modo==="solo"?0.12:0.4;
  else if(b.cargador(AR.id)<=0)AR.sinT=CMB.sinBalas;
  return true;
}
let K_ALZA=0; // ángulo vertical del último disparo o de la mira: lo copia el cuerpo
/* lo que aprieta el jugador en este cuadro. inp.s1: gatillo · inp.ap: apuntar · inp.recarga · inp.cambia */
function armasEntrada(inp){
  if(montaEntrada(inp))return; // colgado de una criatura (montar-vista.js)
  if(CUERPO.bulto){AR.apunta=AR.apretado=AR.prep=false;AR.pide=AR.carga=0;AR.rec=null;return;} // las dos manos ocupadas (personajes-carga.js)
  const a=armaInfo(),gat=!!inp.s1,flanco=gat&&!AR.apretado;
  AR.apunta=!!inp.ap&&a.ranura!=="cuerpo"&&!a.lanza&&zonaCombate();
  if(inp.cambia)cambiarArma(inp.cambia===2);
  else if(inp.lanzable)empunarLanzable();
  else if(inp.recarga&&zonaCombate())recargar();
  else if(a.lanza)lanzableEntrada(gat,flanco,!!inp.ap);
  else if(a.ranura==="cuerpo"&&golpeCarga(!!inp.ap))AR.pide=0; // clic derecho sostenido: golpe cargado (cuerpo-cuerpo.js)
  else{
    // semiautomáticas: un disparo por clic (el clic se recuerda un instante si llegó antes de tiempo)
    if(flanco)AR.pide=0.16;
    if(a.auto||a.ranura==="cuerpo"?gat||AR.pide>0:AR.pide>0)if(disparar()||AR.rec)AR.pide=0;
  }
  if(flanco&&!zonaCombate()&&toastT<=0)toast("EN EL REFUGIO LAS ARMAS VAN GUARDADAS","#e8dcc0",true);
  AR.apretado=gat;
}
// la marca de pintura: una mancha pegada a la herida (golAn; si no hay, al pecho) que sigue al cuerpo, y unos hilos que le chorrean. Antes era una nube suelta sobre la cabeza que tapaba a la criatura y parecía un error
const _marcaV=new THREE.Vector3(),_marcaC=new THREE.Color(),MARCAS=[];
function pintaMarcas(dt){
  let n=0;partLuz(_marcaC);const lr=_marcaC.r,lg=_marcaC.g,lb=_marcaC.b;
  for(const e of enemies){if(!(e.pint>0)||e.hp<=0||n>=6||efectosMudos)continue;
    const C=camera.position,d=Math.hypot(C.x-e.x,C.z-e.z),m=e.zm,A=m&&m.golAn;if(d>120)continue;
    if(A&&A.b.parent)_marcaV.copy(A.r).applyMatrix4(A.b.matrixWorld);else _marcaV.set(e.x,e.y+(e.air||0)+e.h*0.6,e.z);
    const x=C.x-_marcaV.x,z=C.z-_marcaV.z,l=Math.hypot(x,z)||1,q=A?0.12:e.r,X=_marcaV.x+x/l*q,Z=_marcaV.z+z/l*q;
    let M=MARCAS[n++];if(!M){M=new THREE.Sprite(new THREE.SpriteMaterial({map:SANGRE._.D[0].blanca,transparent:true,depthWrite:false}));scene.add(M);MARCAS.push(M);}
    M.visible=true;M.position.set(X,_marcaV.y,Z);M.material.rotation=(e.id||0)*1.7;M.scale.setScalar(clamp(e.h*0.29,0.36,1.5)*(1+d/60));M.material.opacity=Math.min(0.92,e.pint*1.5);
    M.material.color.setHex(e.pintCol);M.material.color.r*=lr*0.75;M.material.color.g*=lg*0.75;M.material.color.b*=lb*0.75; // con la luz del lugar: entero brillaba como neón
    if(Math.random()<dt*5){const h=e.pintCol,c=[16,8,0].reduce((a,k)=>a|Math.round((h>>k&255)*0.62)<<k,0);puff(X+(Math.random()-0.5)*0.14,_marcaV.y-0.05,Z,1,c,0.08,0.05,6,0.7,SALPICA);const p=parts[(pIdx-1)%PARTN];p.tam*=0.5+0.7*Math.random()+d/16;p.vy=-0.8*Math.random();}
  }
  for(;n<MARCAS.length;n++)MARCAS[n].visible=false;
}
// cada cuadro, desde updCombat
function updArmas(dt){
  const a=armaInfo();
  AR.cd-=dt;AR.pide-=dt;AR.sprint=st.sprinting?0:AR.sprint+dt;
  retroAnda(dt); // la mira sube, vuelve y el arma se asienta (retroceso.js)
  if(st.puT>0)armaPunto(a);
  if(AR.autoRec>0){AR.autoRec-=dt;if(AR.autoRec<=0&&armaCargada()<=0&&!AR.rec)recargar();}
  if(AR.sinT>0&&(AR.sinT-=dt)<=0&&!CUERPO.bulto)armaVacia();
  updRecarga(dt*habRecarga());
  AR.clava-=dt;AR.atras=AR.clava>0?AR.atras+dt:AR.atras*Math.exp(-14*dt); // el fierro se queda un instante en lo que golpeó; la cadencia no cambia
  if(AR.golpe>0){AR.golpe-=dt;if(AR.golpe<=0&&a.lanza)soltarLanzable(a);else if(AR.golpe<=0&&a.ranura==="cuerpo")golpeCae();}
  AR.golpeT=Math.max(0,AR.golpeT-dt);updGolpe(dt,a);
  const cae=st.aimT>0&&!FP&&st.onGround&&st.flipDur<=0.5&&st.flipAxis===0&&st.flipDir>0; // cayó fuerte ya apuntando: no rueda (caeApuntando, personajes-desliza.js), así que no pierde la mira
  const ap=AR.apunta&&!AR.rec&&!st.sliding&&(st.flipT<=0||cae)&&started&&!paused;
  AR.ap+=((ap?1:0)-AR.ap)*Math.min(1,11*dt);if(AR.ap<0.002)AR.ap=0;
  AR.mira=!!a.mira&&AR.ap>0.75; // con la mira telescópica se ve desde el ojo
  AR.disp=a.mun?dispersion(a):0;
  if(ap){
    encarar(cam.yaw,0.12);
    K_ALZA=-cam.pitch*(FP||cam.pitch<0?1:0.9);
  }
  updVuelo(dt);updClavadas();updLanzable(dt,a);updZonas(dt);updArmarios(dt);if(!SIN_DIBUJO){updNoche(dt);updSuelo(dt);}
  for(const e of ESTELAS)if(e.t>0){e.t-=dt;e.m.material.opacity=Math.max(0,e.t/0.06)*0.7;if(e.t<=0)e.m.visible=false;}
  if(fogonT>0){fogonT-=dt;if(fogonT<=0)fogon.visible=false;else fogon.material.opacity=fogonB*fogonBrilla(fogonT/fogonD);} // se apaga, no desaparece: así no tapa lo que le pasó a la criatura
  if(typeof FXT!=="undefined"){FXT.upd(dt);SANGRE.upd(dt);if(!SIN_DIBUJO){GOLPE.upd(dt);FIERRO.upd(dt);}IMPACTO.upd(dt);} // llamarada, vainas, humo, chispas, sangre y marcas
  for(const e of enemies)if(e.pint>0)e.pint-=dt;
  if(!SIN_DIBUJO)pintaMarcas(dt);
  const C=CUERPO;
  C.alza=K_ALZA;C.patada=RT.tp.x;C.recargando=AR.rec?clamp(AR.rec.t/AR.rec.dur,0.001,1):0;C.golpeK=avanceGolpe();C.golpeArriba=AR.carga>0;C.golpeQ=a.lanza?null:AR.carga>0?PEG.remate:AR.tipo;recVista(dt);updGesto(dt);updPiezas();
}
// [munición, cuánta] que suelta el Ariete: para el arma principal, y nunca menos de unos cargadores enteros (con la cuenta de las criaturas, un subfusil recibía un tercio de lo que una escopeta).
// Con la principal ya surtida, de la que más falte
function jefeSuelta(b,C){
  const p=ARMAS[b.ranura("principal")],id=p?.mun&&b.quantity(p.mun)<MUNI[p.mun].limite/2?p.mun:munFalta(b)[0];if(!id)return[];
  const a=RANURAS.map(r=>ARMAS[b.ranura(r)]).find(a=>a?.mun===id);return[id,Math.max(MUNI[id].suelta*C.jefeBalas,(a?.cap||0)*C.jefeCargadores)];
}
// munición que deja un enemigo al morir: del calibre que más te falte, directo a la mochila. A veces, también algo que llevaba (arsenal.js)
function sueltaMunicion(e){
  const b=enMano();if(!b)return;
  sueltaEquipo(e,b);
  if(!e.isBoss&&simRnd()>CMB.sueltaProb)return;
  const id=munFalta(b)[0];if(!id)return;
  const n=b.add(id,e.isBoss?MUNI[id].suelta*4:hallaBalas(MUNI[id].suelta));
  if(n){recogido([MUNI[id].nombre+" ×"+n]);sfx("recoge");}
}
