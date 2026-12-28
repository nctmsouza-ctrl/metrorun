/* Metrorunners · js/juego/jefe-tendido-marcha.js — cómo pisa, trepa y salta el Tendido: esqueleto, apoyos, hombros que deslizan y dedos que se agarran.
   Los antebrazos son dos postes con su cruceta en el codo, y el cuerpo cuelga entre ellos: el codo va siempre más alto que el hombro (TEN_POLO); en la pared se abre hacia los lados.
   Cuatro extremidades de trepador: 0 pierna derecha, 1 brazo derecho, 2 pierna izquierda, 3 brazo izquierdo. Cada mano queda clavada donde pisó (en el mundo) y se
   pega a la superficie en que anda: calle, techo, fachada o borde. Al caminar mueve de a una, casi en diagonal; mientras más rápido, más se acerca al trote.
   Cada extremidad se resuelve con la IK del Sudario (sudLlega), pero antes el omóplato o la cadera se corren hacia la mano, para que llegue con el cuerpo y no solo con el brazo.
   La muñeca se despega primero del talón, los dedos se cierran en el aire y se abren justo antes de agarrar.
   Lo usa jefe-tendido-vista.js. Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
// huesos en reposo, en las coordenadas del juego (frente = -z): [padre, x, y, z]. Salen de tools/blender/jefes/tendido-huesos.json
const TEN_HUESOS={
  cuerpo:[null,0,1.55,0.225],tra:["cuerpo",0,1.34,0.55],de:["cuerpo",0,1.625,-0.075],cuello:["de",0,1.951,-0.597],cabeza:["cuello",0,2.069,-0.868],melR0:["cabeza",0.095,2.199,-0.983],
  melR1:["melR0",0.11,1.909,-1.083],melR2:["melR1",0.125,1.594,-1.113],melR3:["melR2",0.14,1.269,-1.128],melL0:["cabeza",-0.095,2.199,-0.983],melL1:["melL0",-0.11,1.909,-1.083],
  melL2:["melL1",-0.125,1.594,-1.113],melL3:["melL2",-0.14,1.269,-1.128],pel0:["cabeza",0,2.119,-0.738],pel1:["pel0",0,1.769,-0.648],pel2:["pel1",0,1.419,-0.588]},TEN_ORI={};
// pierna y brazo derechos (los izquierdos son su espejo): omóplato o cadera, hombro, codo, muñeca, centro de la mano en el suelo y dos huesos por dedo
const TEN_EXT=[
  {e:[0.12,1.21,0.69],f:[0.275,1.112,0.715],t:[0.8,1.375,0.125],m:[0.75,0.23,1.275],pie:[0.885,0,0.859],padre:"tra",
   d:[[[0.714,0.176,1.178],[0.613,0.151,1.183]],[[0.76,0.115,1.019],[0.753,0.143,0.914]],[[0.826,0.124,1.039],[0.876,0.149,0.911]],[[0.87,0.129,1.07],[0.952,0.148,0.98]],[[0.909,0.127,1.111],[0.99,0.125,1.075]]]},
  {e:[0.21,1.75,-0.275],f:[0.466,1.765,-0.413],t:[0.975,2.625,-0.125],m:[1.175,0.27,-0.75],pie:[1.229,0,-1.283],padre:"de",
   d:[[[1.107,0.204,-0.856],[0.988,0.175,-0.825]],[[1.121,0.13,-1.059],[1.085,0.167,-1.181]],[[1.204,0.141,-1.052],[1.231,0.173,-1.218]],[[1.266,0.147,-1.026],[1.339,0.172,-1.155]],[[1.322,0.145,-0.987],[1.41,0.144,-1.052]]]}];
const TEN_PIE=[],TEN_EJE=[],TEN_POLO=[],TEN_LARGO=[];
for(let k=0;k<4;k++){
  const q=TEN_EXT[k&1],s=k<2?1:-1,E=v=>[s*v[0],v[1],v[2]],V=v=>new THREE.Vector3(...E(v)),arr=new THREE.Vector3(0,1,0);
  Object.assign(TEN_HUESOS,{["e"+k]:[q.padre,...E(q.e)],["f"+k]:["e"+k,...E(q.f)],["t"+k]:["f"+k,...E(q.t)],["m"+k]:["t"+k,...E(q.m)]});
  TEN_PIE[k]=E(q.pie);TEN_EJE[k]=q.d.map(([a,b],i)=>{const n="d"+k+(i+1);TEN_HUESOS[n+"a"]=["m"+k,...E(a)];TEN_HUESOS[n+"b"]=[n+"a",...E(b)];return V(b).sub(V(a)).setY(0).normalize().cross(arr).negate();}); // girar en + cierra el dedo
  const h=V(q.f),c=V(q.t).sub(h),r=V(q.m).sub(h),L=r.length();r.normalize();TEN_POLO[k]=c.clone().addScaledVector(r,-c.dot(r)).normalize(); // hacia dónde dobla el codo
  TEN_LARGO[k]=c.length()+V(q.m).distanceTo(V(q.t))+V(q.m).distanceTo(V(q.pie));
}
for(const [n,s] of [["cap0",1],["cap1",-1]])TEN_HUESOS[n]=["t"+(s>0?1:3),s*1.445,2.639,-0.006]; // los compañeros, colgados de la punta de cada cruceta
for(const h in TEN_HUESOS)TEN_ORI[h]=TEN_HUESOS[h].slice(1);
const TEN_ANDA={anda:1,nace:1,desciende:1,baja:1,pie:1,trepa:1,sube:1,corona:1}; // acciones en que marcha: también por la fachada y al doblar el borde
const tenCurva=(u,X,Y)=>{let i=1;while(i<X.length-1&&u>X[i])i++;return lerp(Y[i-1],Y[i],ariSuave(clamp((u-X[i-1])/(X[i]-X[i-1]),0,1)));};

// derrumbado: hasta dónde se le abren las manos, por extremidad [ancho, largo]. Cae sobre el brazo izquierdo, que le queda doblado debajo; el derecho queda estirado
const TEN_YACE=[[1.35,1.3],[2.05,1.55],[1.62,1.42],[2,0.35]],TEN_YACE_T=[0.55,0.25,0.75,0]; // y cuándo cede cada una

/* ---- dónde se apoya ---- */
// punto de la superficie más cercano a P donde puede apoyarse (techo, fachada o calle) y su normal
const _tN=new THREE.Vector3();
function tenPega(a,P,n){
  const T=tenTechos(),t=a.tr?T[a.tr.k]:a.sup!==0?T[a.k]:null;
  if(!t&&a.sup===1){ // un techo cualquiera (la intro): pisa lo que haya y, si la pata queda afuera, se agarra del borde
    for(let i=0;i<6;i++){const s=cuerpoSuelo(P.x,P.z,a.yb,0.2,1.5);if(s>a.yb-2){P.y=s;break;}P.x=lerp(P.x,a.xb,0.25);P.z=lerp(P.z,a.zb,0.25);P.y=a.yb;}
    n.set(0,1,0);return P;
  }
  if(!t){P.y=groundYAt(P.x,P.z);n.set(0,1,0);return P;}
  const dentro=P.x>t.x0&&P.x<t.x1&&P.z>t.z0&&P.z<t.z1;
  // al pie del muro, a un brazo de él: si no, la muñeca se mete en la pared
  if(!dentro&&P.y<0.6){const cx=P.x-clamp(P.x,t.x0,t.x1),cz=P.z-clamp(P.z,t.z0,t.z1),l=Math.hypot(cx,cz);if(l>1e-4&&l<2.4){P.x+=cx/l*(2.4-l);P.z+=cz/l*(2.4-l);}P.y=groundYAt(P.x,P.z);n.set(0,1,0);return P;}
  if(dentro){
    const d=[P.x-t.x0,t.x1-P.x,P.z-t.z0,t.z1-P.z,P.y>=t.y-0.3?0:t.y-P.y];let m=4;for(let i=0;i<4;i++)if(d[i]<d[m])m=i;
    if(m===4){P.y=t.y;n.set(0,1,0);}else if(m===0){P.x=t.x0;n.set(-1,0,0);}else if(m===1){P.x=t.x1;n.set(1,0,0);}else if(m===2){P.z=t.z0;n.set(0,0,-1);}else{P.z=t.z1;n.set(0,0,1);}
    return P;
  }
  const cx=clamp(P.x,t.x0,t.x1),cz=clamp(P.z,t.z0,t.z1),cy=clamp(P.y,0,t.y);
  n.set(P.x-cx,P.y>t.y?Math.min(P.y-t.y,0.6):0,P.z-cz);if(n.lengthSq()<1e-6)n.set(0,1,0);n.normalize();
  P.set(cx,cy,cz);return P;
}
const [_tH,_tA,_tB,_tC,_tT,_tPo,_tR,_tD,_tE]=Array.from({length:9},()=>new THREE.Vector3()),[_tG,_tQ,_tF,_tU]=Array.from({length:4},()=>new THREE.Quaternion()),_tX=new THREE.Vector3(1,0,0),_tMi=new THREE.Matrix4(),_tMe=new THREE.Matrix4();
// apoyos en el mundo: {p lugar, n normal, on agarrada, de/dn de dónde salió, u avance, T, alto, ta talón levantado, ci dedos cerrados}
function tenPies(e,dt,v,K){
  const a=e.ten,m=e.zm,raiz=K.player,s=TEN.esc,vuela=a.sup===3||a.acc==="vuela"||a.acc==="cae"||a.acc==="derriba",muerto=a.acc==="muere",muro=a.sup===2;
  raiz.updateMatrixWorld(true);
  const casa=(k,o)=>{const q=TEN_PIE[k],ancho=muro?(k&1?1.2:1.15):1,largo=muro&&k&1?2:1,y=muerto?Math.max(m.de?m.de.yace:0,ariSuave((a.t-TEN_YACE_T[k])/0.9)):(m.yace||0),Y=TEN_YACE[k];o.set(q[0]*lerp(ancho,Y[0],y),0,q[2]*lerp(largo,Y[1],y));raiz.localToWorld(o);return o;};
  if(!m.ap){m.ap=[];for(let k=0;k<4;k++){const p=casa(k,new THREE.Vector3()),n=new THREE.Vector3();tenPega(a,p,n);m.ap.push({p,n,on:true,de:p.clone(),dn:n.clone(),obj:p.clone(),u:1,T:0.3,alto:0,ta:0,ci:0,err:0});}}
  const F=m.ap,marcha=TEN_ANDA[a.acc]&&v>0.6&&!vuela,ra=clamp((v-3)/6,0,1),ga=clamp((v-7)/4,0,1),largo=Math.max(4.4,v*0.92),duty=lerp(lerp(0.7,0.57,ra),0.42,ga); // ga: a toda carrera galopa, los dos brazos casi juntos y después las dos piernas
  if(marcha)m.fase=((m.fase||0)+v*dt/largo)%1;
  m.vuela=vuela;const est=ZA.lista.filter(q=>q.estaca===e);
  for(let k=0;k<4;k++){
    const f=F[k],h=casa(k,_tH),del=k&1,lado=k<2?1:-1;let ta=0,ci=muro?0.12:0;
    if(del&&!vuela){ // los brazos: la estacada, los postes y el pisotón
      const q=est.find(q=>q.o.pata<0||q.o.pata===k);let g=null;
      if(q){_tB.set(q.o.x,q.o.y||0,q.o.z);if(q.o.pata<0)_tB.addScaledVector(_tC.set(1,0,0).transformDirection(raiz.matrixWorld),lado*1.6);g=q.t/q.o.wind;}
      else if(!muro&&(a.acc==="postes"||a.acc==="pisa"||a.acc==="latigo"&&k===1)){const la=a.acc==="latigo";_tB.set(TEN_PIE[k][0]*(la?1:0.8),0,TEN_PIE[k][2]*1.12);raiz.localToWorld(_tB);tenPega(a,_tB,_tN);g=a.t/(la?TEN.latigazo.aviso:a.acc==="pisa"?TEN.descarga.aviso:TEN.postes.junta+TEN.postes.cae);}
      if(g!==null&&g<1.6){
        if(!f.alza){f.alza=true;f.de.copy(f.p);}
        const w=ariSuave(g/0.55),z=clamp((g-0.8)/0.2,0,1),al=(q?1.5:a.acc==="latigo"?1.25:1.85)*s*(1-z*z);
        f.p.lerpVectors(f.de,_tB,w);f.p.y=lerp(f.de.y,_tB.y+al,w)+(g>0.55&&g<0.8?Math.sin(a.t*60)*0.04:0);f.n.set(0,1,0);f.on=false;f.u=1;
        if(g>=1&&!f.clava){f.clava=true;ariRetumba(e,a.acc==="postes"?0.6:0.35,30);ariEmpuje(m,"peso",1.6);}if(g<1)f.clava=false;
        f.ta=g>=1?0:0.75*w*(1-z)-0.2*z*(1-z)*4;f.ci=g>=1?0:tenCurva(g,[0,0.3,0.6,0.95,1],[0,0.9,-0.5,-0.55,0]);f.err=0;f.obj.copy(_tB);continue;
      }
    }
    if(f.alza&&(m.laT??9)<0.15&&!muro){f.alza=f.clava=false;f.on=true;f.u=1;f.n.set(0,1,0);f.p.y=tenPega(a,_tB.copy(f.p),_tN).y;ariRetumba(e,0.3,26);ariEmpuje(m,"peso",1.4);} // la mano que lanzó el cable queda plantada: de ahí tira
    if(f.alza){f.alza=f.clava=false;f.de.copy(f.p);f.dn.copy(f.n);f.u=0;f.T=0.4;f.alto=0.9;f.on=false;}
    if(vuela){ // en el aire: las piernas empujan y quedan atrás, los brazos se estiran buscando dónde agarrarse; al final baja todo
      const vi=a.acc==="anda"&&!a.tr,u=vi?m.vo.u:clamp(a.t/(a.T||1),0,1),q=TEN_PIE[k],cae=a.acc!=="vuela"&&!vi; // vi: el salto de la intro, que no trae su hora
      if(cae)_tA.set(q[0]*(1.05+0.1*Math.sin(a.t*9+k*2)),0.7+0.25*Math.sin(a.t*7+k*1.7),q[2]*0.85);
      else if(del)_tA.set(q[0]*tenCurva(u,[0,0.35,1],[1,0.62,0.9]),tenCurva(u,[0,0.35,0.75,1],[0.5,1.35,1.2,0.15]),q[2]*tenCurva(u,[0,0.35,1],[1,1.5,1.25]));
      else _tA.set(q[0]*tenCurva(u,[0,0.3,0.7,1],[1,0.7,0.75,1]),tenCurva(u,[0,0.25,0.65,1],[0.05,0.75,0.6,0.1]),q[2]*tenCurva(u,[0,0.25,0.65,1],[1.15,1.75,0.5,0.8]));
      raiz.localToWorld(_tA);f.suelta=f.cae=0;if(!f.vuela){f.vuela=true;f.k=0;}f.k=Math.min(1,f.k+dt/0.16);f.p.lerp(_tA,f.k<1?1-Math.exp(-16*dt):1-Math.exp(-26*dt));
      f.n.copy(_tN.set(0,1,0).transformDirection(raiz.matrixWorld));f.on=false;f.u=1;f.obj.copy(f.p);f.err=0;
      ta=del?tenCurva(u,[0,0.3,0.7,1],[0.6,0.5,-0.35,-0.1]):tenCurva(u,[0,0.25,0.7,1],[0.9,1.2,0.3,0]);ci=cae?-0.3+0.4*Math.sin(a.t*11+k):tenCurva(u,[0,0.2,0.5,0.95,1],[0.2,0.7,-0.5,-0.55,0.1]);
      f.ta+=(ta-f.ta)*(1-Math.exp(-18*dt));f.ci+=(ci-f.ci)*(1-Math.exp(-18*dt));continue;
    }
    if(f.vuela){f.vuela=false;f.de.copy(f.p);f.dn.copy(f.n);f.u=0;f.T=del?0.09:0.15;f.alto=0;f.on=false;if(marcha){m.fase=0.5;f.suelta=0.001;f.cae=1;}} // al caer: primero las manos
    let obj=tenPega(a,_tB.copy(h).addScaledVector(m.vel,marcha?largo*duty*0.46/Math.max(v,0.1):0),_tN);
    // si quedó más lejos de lo que alcanza (colgando del borde), se acerca al hombro y se vuelve a pegar
    K.h["f"+k].getWorldPosition(_tC);const L=TEN_LARGO[k]*s*0.95,dL=obj.distanceTo(_tC);
    if(dL>L)obj=tenPega(a,_tB.sub(_tC).multiplyScalar(L/dL).add(_tC),_tN);
    if(f.on&&!f.suelta&&!muerto&&f.p.distanceTo(_tC)>L*1.12){f.suelta=0.001;f.de.copy(f.p);f.dn.copy(f.n);} // el cuerpo se fue y esa mano no alcanza: se despega y alcanza al cuerpo (si no, la pata queda estirada, pegada al muro)
    if(f.suelta){
      f.suelta+=dt/(f.cae?(del?0.12:0.22):0.24);const u=Math.min(1,f.suelta),k2=ariSuave(u);f.on=false;f.p.lerpVectors(f.de,obj,k2);f.n.copy(f.dn).lerp(_tN,k2).normalize();f.p.addScaledVector(f.n,Math.sin(Math.PI*u)*(f.cae?0:0.8));
      ta=tenCurva(u,[0,0.3,0.8,1],[0.3,0.9,-0.2,0]);ci=tenCurva(u,[0,0.35,0.78,1],[0.1,0.7,-0.4,0]);if(u>=1){f.suelta=f.cae=0;f.on=true;f.u=1;f.p.copy(obj);tenPisa(e,f,k,0.6);}
    }else if(marcha){
      const ph=(m.fase+[0,lerp(lerp(0.25,0.46,ra),0.5,ga),lerp(0.5,0.12,ga),lerp(lerp(0.75,0.96,ra),0.62,ga)][k])%1;
      if(ph<duty){if(!f.on){f.on=true;f.p.copy(obj);f.n.copy(_tN);tenPisa(e,f,k);}ta=0.5*ariSuave((ph/duty-0.72)/0.28);ci+=0.25*ta;}
      else{
        if(f.on){f.on=false;f.de.copy(f.p);f.dn.copy(f.n);}
        const u=(ph-duty)/(1-duty),k2=ariSuave(u),vn=Math.max(0,(m.venA||0)*lado);f.p.lerpVectors(f.de,obj,k2);f.n.copy(f.dn).lerp(_tN,k2).normalize();f.p.addScaledVector(f.n,Math.pow(Math.sin(Math.PI*Math.pow(u,0.8)),1.15)*(del?0.46:0.32)*(1-0.85*vn)*s); // vn: cuánto se le venció ese lado; la mano que iba en el aire baja a sostenerlo
        f.p.addScaledVector(_tC.set(lado,0,0).transformDirection(raiz.matrixWorld),Math.sin(Math.PI*u)*((muro?0.22:0.1)+(del?vn*CONFIG.golpes.jefeCede.vence.tendido.abre:0))*s); // el codo pasa por afuera
        ta=tenCurva(u,[0,0.3,0.8,1],[0.5,1,-0.28,0]);ci=tenCurva(u,[0,0.35,0.78,1],[0.15,0.85,-0.45,0.05]);
      }
    }else if(!f.on){
      f.u=Math.min(1,f.u+dt/f.T);const k2=ariSuave(f.u);f.p.lerpVectors(f.de,obj,k2);f.n.copy(f.dn).lerp(_tN,k2).normalize();f.p.addScaledVector(f.n,Math.sin(Math.PI*f.u)*f.alto);
      const w=clamp(f.alto/0.9,0,1);ta=w*tenCurva(f.u,[0,0.3,0.8,1],[0.2,0.85,-0.2,0]);ci=w*tenCurva(f.u,[0,0.35,0.78,1],[0.1,0.7,-0.4,0]);
      if(f.u>=1){f.on=true;f.p.copy(obj);if(f.alto>0.2)tenPisa(e,f,k,0.6);}
    }else if(muerto){f.p.lerp(obj,1-Math.exp(-6*dt));f.n.lerp(_tN,1-Math.exp(-6*dt)).normalize();ci=1.1*ariSuave((a.t-2-k*0.3)/1.8);}
    else if(a.acc==="agacha"||a.acc==="acecha"||a.acc==="latigo")ci+=0.22;
    else if(a.acc==="chispazo"||a.acc==="derribado")ci+=0.3+0.25*Math.sin(a.t*31+k*2);
    else ci+=0.05*Math.sin(a.t*0.9+k*1.9);
    const r=1-Math.exp(-(f.on?14:30)*dt);f.ta+=(ta-f.ta)*r;f.ci+=(ci-f.ci)*r;
    f.err=f.p.distanceTo(obj);f.obj.copy(obj);
  }
  // quieto, girando o recién agarrado del muro: la mano más lejos de su lugar da un paso, de a una
  if(!marcha&&!vuela&&!muerto&&!F.some(f=>!f.on)){
    let b=-1;F.forEach((f,k)=>{if(f.err>0.3*s&&(b<0||f.err>F[b].err))b=k;});
    if(b>=0){const pon=q=>{const f=F[q];f.on=false;f.u=0;f.de.copy(f.p);f.dn.copy(f.n);f.T=clamp(0.24+f.err*0.025,0.24,0.5);f.alto=clamp(f.err*0.35,0.5,2);};pon(b);const o=3-b;if(F[o].err>0.45*s)pon(o);}
  }
}
function tenPisa(e,f,k,v=1){if(f.n.y>0.7)charcoPie(f.p.x,f.p.y,f.p.z,0,0,1.3+0.8*v,0.3);
  ariEmpuje(e.zm,"peso",(k&1?0.55:0.35)*v);
  const d=Math.hypot(st.x-f.p.x,st.z-f.p.z,st.y-f.p.y);if(d>70)return;
  const q=v*clamp(1.2-d/70,0,1);audDesde({x:f.p.x,y:f.p.y,z:f.p.z},()=>{sfx("pisada",{v:q*(k&1?0.75:0.55),jefe:1});if(k&1)sfx("madera",{v:q*0.45});});
  if(f.n.y>0.7)puff(f.p.x,f.p.y+0.15,f.p.z,5,0x6a6a62,2,0.8);else if(Math.random()<0.6)puff(f.p.x,f.p.y,f.p.z,4,0x8a8578,1.5,0.7);
  if(d<24)ariRetumba(e,0.14*v,22);
}

/* ---- de los apoyos al esqueleto ---- C: hueso cuerpo ya puesto; pared 0 a 1 ---- */
function tenMiembros(e,dt,K,pared){
  const m=e.zm,h=K.h,raiz=K.player,blando=1-Math.exp(-12*dt);
  _tMi.copy(raiz.matrixWorld).invert();
  // el omóplato y la cadera se corren hacia la mano y suben con la que carga
  for(let k=0;k<4;k++){
    const f=m.ap[k],b=h["e"+k],p=b.userData.p,q=TEN_PIE[k];_tT.copy(f.p).applyMatrix4(_tMi);
    const c=f.cor=f.cor||new THREE.Vector3(),ab=f.on?1:0;_tA.set(clamp((_tT.x-q[0])*0.12,-0.06,0.06),clamp(_tT.y*0.13,-0.05,0.17)+0.035*ab,clamp((_tT.z-q[2])*0.2,-0.17,0.17));c.lerp(_tA,blando);
    b.position.copy(p).add(c);b.rotation.set(0,(k<2?1:-1)*c.z*0.8,(k<2?1:-1)*(c.y-0.03)*1.2);
  }
  raiz.updateMatrixWorld(true);
  for(let k=0;k<4;k++){
    const f=m.ap[k],o=TEN_ORI["m"+k],q=TEN_PIE[k],lado=k<2?1:-1;
    _tT.copy(f.p).applyMatrix4(_tMi);_tR.copy(f.n).transformDirection(_tMi);
    _tG.setFromUnitVectors(_tD.set(0,1,0),_tR);if(f.ta)_tG.multiply(_tF.setFromAxisAngle(_tX,-f.ta)); // la mano gira sobre su punta: el talón se despega solo
    _tA.set(o[0]-q[0],o[1]-q[1],o[2]-q[2]).applyQuaternion(_tG).add(_tT);
    const ya=m.yace||0,br=k&1;_tPo.copy(TEN_POLO[k]);_tPo.x+=lado*0.1;if(br)_tPo.lerp(_tD.set(lado,0.5,-0.15),pared).lerp(_tD.set(lado*0.6,0.1,k===1?0.8:0.55),ya*0.95);else{_tPo.x+=lado*(0.05+0.5*pared+0.5*ya);_tPo.y+=0.12*(1-pared)-0.75*ya;}_tPo.normalize(); // los codos de los brazos: arriba; en la pared y al derrumbarse, hacia afuera
    _tMe.multiplyMatrices(_tMi,h["e"+k].matrixWorld).decompose(_tE,_tU,_tD);
    sudLlega(_tE,_tU,h["f"+k],h["t"+k],h["m"+k],_tA,_tPo,1.12,_tG,1);
    for(let d=0;d<5;d++){const n="d"+k+(d+1),x=TEN_EJE[k][d],g=d?1:0.7;h[n+"a"].quaternion.setFromAxisAngle(x,f.ci*0.75*g);h[n+"b"].quaternion.setFromAxisAngle(x,f.ci*(f.ci>0?1.05:0.55)*g);}
  }
}
