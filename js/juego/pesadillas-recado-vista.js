/* Metrorunners · js/juego/pesadillas-recado-vista.js — el cuerpo de Los Recados. Las manos en el piso las mueve el motor de las bestias a escala chica, igual que a El Pliegue, El Tabique y El Ovillo.
   Lo propio: las piernas no pisan nunca. Van por encima de la espalda y sus dos manos acompañan a la cabeza haciéndole bocina; se sueltan de ahí para azotar, para colgar cuando queda sin aire y vuelven solas.
   Una de las tres lleva la luz en la garganta. Mientras se la pasan, la luz va por el aire a la altura de las bocas, alumbra el pasillo de verdad y antes deja brasas flotando por donde va a pasar.
   Las reglas (pesadillas-recado.js) dicen qué hace; acá se decide cómo se ve. Modelo: tools/blender/pesadillas/citypoint (RB, RH y hace_r). Solo navegador.
   Script clásico: va después de pesadillas-ovillo-vista.js. */
"use strict";
{
const{PLI,TabCuerpo,arma,sacude,tieso}=PLI_,E=PLI.E,T=PLI.T,{sat,sua,su2,lerp,Resorte}=BESTIA_M,V3=THREE.Vector3,Qt=THREE.Quaternion,G=Math.PI/180;
const pelos=Array.from({length:8},(_,i)=>Array.from({length:3},(_,k)=>"pelo"+i+"_"+k));
const cuerpo=H=>({nombre:"Los Recados",H,centro:[0,23,-4],largo:20,mano:8,lejos:0.6,baja:8,
  patas:[{k:"RT",f:0.5,abre:0,alza:0,tam:0.7,r0:5},{k:"RD",f:0,del:true,corre:3,fuera:0.35,r0:4},{k:"LT",f:0,abre:0,alza:0,tam:0.7,r0:5},{k:"LD",f:0.5,del:true,corre:3,fuera:0.35,r0:4}],
  paso:{v:9,w:1.1,ac:1e4,fr:1e4,aw:1e4,radio:9,T0:4.2,T1:3.5,corre:{k:3,T:0.66},pisa:0.56,max:1,min:0.6,tol:2.2,alza:5.5,salida:0.04,llega:0.08,curva:0.48,cae:2,suelta:2,cuelga:44,toca:8,dedos:24,abanico:18,apoya:0.08,talon:0.6,sale:36,sigue:0.5,carga:0.4,gira:0.4,rola:9,inclina:0.14,bote:1.3,boteF:0.7,agacha:1.5,estira:0.965,sube:11,terreno:0.5,golpe:1.7,golpeRol:0.06},
  res:{lado:[3,0.75],lar:[3.2,0.72],suelo:[4,1],yaD:[4,0.85],yaT:[4,0.85],roD:[3.2,0.65],roT:[3.2,0.65],pit:[3,0.62],rol:[2.8,0.6],y:[3.4,0.55],cabY:[2.8,0.8],cabP:[2.9,0.72],cabX:[3.4,0.35],cue:[3,0.66],cabR:[2,0.7],boca:[3.6,0.6]},
  quieta:{lado:0.9,aire:4.4,sube:0.7,pecho:2.4},omo:[{h:"omoR",pata:"RD",k:0.35,sube:8},{h:"omoL",pata:"LD",k:0.35,sube:8}],
  cuello:["cuello0","cuello1"],cabeza:{nuca:0.95,maxY:0.75,maxP:0.6,base:-4,vaga:14,antes:0.3,anda:-4,bote:3,fase:1.8,ladea:11,nivel:0.72,golpe:0.8,golpeAbierta:0.3,boca:0,bocaR:0,w:[0.42,0.46],c:[1,0.85]},
  cara:[],cadenas:pelos,golpe:{y:3,lado:0.09,pit:0.08,cab:1.6},gestos:{},extra:(b,dt)=>b.pi&&b.bocina(dt)});

const BOCA=[5.5,20.4,-14.6]; // dónde van las manos cuando hacen bocina (la escultura las trae más afuera, para que no se peguen)
const EX=new V3(1,0,0),EY=new V3(0,1,0),_a=new V3(),_b=new V3(),_c=new V3(),_n=new V3(),_d=new V3(),_p=new Qt(),_q=new Qt(),_r=new Qt(),_s=new Qt(),_m=new THREE.Matrix4();
// pit, baja, ade…: hacia dónde se echa el cuerpo · pie: null hace bocina; si no, a dónde van las piernas [afuera, arriba, atrás en largos de pierna, inclinación de la mano, giro, cuánto se cierra] · ab: cuánto abre la bocina · vu: cuánto va de la voltereta
const O0={pit:0,baja:0,ade:0,lado:0,rol:0,cue:0,tie:0,tuerce:0,pecho:0,cab:0,pie:null,ab:0,rap:4,mano:null,vu:0};
class RecCuerpo extends TabCuerpo{
  constructor(huesos,H,o){
    super(huesos,H,o,cuerpo(H));this.o={...O0};const cab=this._r("cabeza"),cad=this._r("cadera");
    this.pi=this.pat.filter(P=>!P.del).map(P=>{const F=[];for(let q=1;q<=5;q++){const f=[1,2,3].map(k=>this._r(P.k+"d"+q+k)),x=_a.copy(f[1].r).sub(f[0].r).normalize().clone(),y=_b.copy(f[2].r).sub(f[1].r).normalize().clone();F.push({f,eje:new V3().crossVectors(x,y).normalize(),an:x.angleTo(y),q});}
      return{P,F,ne:new V3(P.s*BOCA[0],BOCA[1],BOCA[2]).sub(cab.r),ax:P.hm.r.clone().sub(P.h0.r).normalize(),of:new V3(),v:new V3(),k:0,cu:0,ad:0,wh:new V3(),qf:new Qt(),cad};});
    this.cab=cab;this.hi=["luz","ca0","ca1","ca2","cn0","cn1","cn2"].map(n=>this._r(n));this.abre=new Resorte(3,0.6);
  }
  extremos(){ // las manos de adelante pisan o van a una postura; las piernas nunca buscan el suelo
    const O=this.o;for(const P of this.pat){const M=P.man;if(!P.del){if(!M){P.man={pose:1,anda:1,x:P.hm.P.clone(),v:new V3(),t:0};P.aire=true;}continue;}
      const q=O.mano;if(q){if(!M||!M.pose){P.man={pose:1,anda:1,x:P.hm.P.clone(),v:new V3(),t:0,k:null};P.aire=true;P.s_=0.5;}P.man.q=q;}
      else if(M&&M.pose){P.man=null;const c=Math.cos(this.rumbo),s=Math.sin(this.rumbo);this._parte(P,this.x+P.an.x*c+P.an.z*s,this.z-P.an.x*s+P.an.z*c,this.rumbo,0.7+(P.s>0?0:0.2),0);}}
  }
  _golpea(P,dt){
    if(P.del)return super._golpea(P,dt);const c=Math.cos(this.rumbo),s=Math.sin(this.rumbo);P.car=0;P.s_=0.5;P.aire=true;P.th=0;P.rum=this.rumbo;P.nor.set(0,1,0);
    P.pos.set(this.x+P.an.x*c+P.an.z*s,0,this.z-P.an.x*s+P.an.z*c);P.pos.y=this.suelo(P.pos.x,P.pos.z);P.a_.copy(P.pos);P.de.copy(P.pos);
  }
  _cuadro(dt,m){
    if(!this.pi)return Bestia.prototype._cuadro.call(this,dt,m);const O=this.o,P=this.post,S=this.D.paso,v=Math.abs(this.v),t=this.t;
    P.pit=O.pit;P.agacha=O.baja;P.lar=-O.ade;P.lado=O.lado;P.rol=O.rol;P.cuello=O.cue;P.tuerce=O.tuerce;P.pecho=O.pecho+(O.tie?Math.sin(t*27)*1.8*O.tie:0);P.cabP=O.cab+(O.tie?Math.sin(t*31)*2.4*O.tie:0);P.cabR=O.tie?Math.sin(t*23+1)*4*O.tie:0;
    // rápido va a saltos: menos tiempo en el suelo y el cuerpo rebota más
    const k=sat((v-10)/14);S.pisa=lerp(0.56,0.36,k);S.max=k>0.3?2:1;S.bote=lerp(1.3,3.2,k);
    for(const P of this.pat){if(!P.del||P.aire||P.man||P.mun.distanceTo(P.h0.P)<P.L*1.03)continue;const r=this._meta(P,0.35,this.u[0]);P.aire=true;P.s_=0;P.fi=null;P.dur=0.5;P.de.copy(P.pos);P.rde=P.rum;P.th0=P.th;P.a_.copy(this.u[0]);P.ra=r;P.alto=this._alto(P);P.ant=null;}
    Bestia.prototype._cuadro.call(this,dt,m);
  }
  bocina(dt){
    const O=this.o,cab=this.cab,ab=this.abre.a(O.ab,dt),r=this.rumbo,c=Math.cos(r),s=Math.sin(r),u=this.u;
    for(const L of this.pi){const P=L.P,e=P.s,h=P.h0.P;
      // dónde va la mano si hace bocina: pegada a la cabeza, como está esculpida
      const w=L.wh.copy(L.ne);w.x+=e*ab*2.4;w.z-=ab*1.2;w.y+=0.35*Math.sin(this.t*1.6+e);w.applyQuaternion(cab.Q).add(cab.P);
      let k=0;if(O.pie){const R=O.pie,d=this.D;k=1;_a.set(e*R[0]*P.L,R[1]*P.L,R[2]*P.L);_b.set(_a.x*c+_a.z*s,_a.y,-_a.x*s+_a.z*c).add(h);const pi=this.suelo(_b.x,_b.z)+(R[6]||2.5);if(_b.y<pi)_b.y=pi;_b.sub(w);
        _n.set(e*0.2,Math.cos(R[3]),Math.sin(R[3])).normalize();L.qf.setFromAxisAngle(EY,r).multiply(_q.setFromUnitVectors(EY,_n)).multiply(_p.setFromAxisAngle(EY,e*(R[4]||0)));}else _b.set(0,0,0);
      const q=O.rap;L.v.addScaledVector(_c.subVectors(_b,L.of),q*q*dt).multiplyScalar(Math.exp(-1.45*q*dt));L.of.addScaledVector(L.v,dt);L.k+=(k-L.k)*(1-Math.exp(-dt*q*0.9));L.cu+=((O.pie?O.pie[5]:0)-L.cu)*(1-Math.exp(-dt*q));L.ad+=((O.pie&&O.pie[7]||0)-L.ad)*(1-Math.exp(-dt*q*1.3));
      this._pierna(L,_d.copy(w).add(L.of),_s.copy(cab.Q).slerp(L.qf,sat(L.k)));
    }
    if(O.vu>0){ // voltereta: el anillo entero gira sobre su centro
      _r.setFromAxisAngle(_a.set(Math.cos(r),0,-Math.sin(r)),-2*Math.PI*O.vu);for(let i=1;i<this.H.length;i++){const h=this.H[i];if(h.pa<0)continue;h.P.sub(this.cen).applyQuaternion(_r).add(this.cen);h.Q.premultiply(_r);}
    }
    for(const h of this.hi)this._pon(h.i_??(h.i_=this.N[h.n]),this.H[h.pa].Q);
  }
  // la pierna alcanza ese punto; la rodilla se abre hacia donde está esculpida, girando con la cadera
  _pierna(L,w,Qm){
    const P=L.P,u=this.u,q=this.q,h=u[5].copy(P.h0.P),ax=u[6].copy(w).sub(h);let d=ax.length()||1;ax.divideScalar(d);d=Math.min(d,P.L*0.9985);d=Math.max(d,Math.abs(P.a-P.b)+2);
    const cq=L.cad.Q,po=u[7].copy(P.po),l=u[9].copy(ax).applyQuaternion(q[7].copy(cq).invert());po.applyQuaternion(q[8].setFromUnitVectors(L.ax,l)).applyQuaternion(cq);if(L.ad>0.01){const r=this.rumbo,c=Math.cos(r),s=Math.sin(r),x=P.s*0.45,z=-1;po.lerp(u[10].set(x*c+z*s,0.1,-x*s+z*c),L.ad);}po.addScaledVector(ax,-po.dot(ax)).normalize();
    const x=(P.a*P.a-P.b*P.b+d*d)/(2*d),y=Math.sqrt(Math.max(0,P.a*P.a-x*x)),r=P.rod.copy(h).addScaledVector(ax,x).addScaledVector(po,y),no=u[10].crossVectors(ax,po).normalize();
    this._hueso(P.h0,u[8].copy(r).sub(h),no,P.m0);P.h1.P.copy(r);P.fin=(P.fin||new V3()).copy(h).addScaledVector(ax,d);this._hueso(P.h1,u[8].copy(P.fin).sub(r),no,P.m1);P.hm.P.copy(P.fin);P.hm.Q.copy(Qm);
    if(P.hh){P.hh.P.copy(P.h0.P);P.hh.Q.copy(cq).slerp(P.h0.Q,0.5);P.hc.P.copy(P.h1.P);P.hc.Q.copy(P.h0.Q).slerp(P.h1.Q,0.5);}
    if(this.ciega)return;const la=0.05*Math.sin(this.t*2.3);
    for(const F of L.F){const a=-F.an*(1-L.cu)*sat(L.k)*0.9+la*Math.sin(F.q*1.7)+L.cu*0.4*sat(L.k);let Q=P.hm.Q;for(let i=0;i<3;i++){const b=F.f[i];this._pon(b.i_??(b.i_=this.N[b.n]),_q.copy(Q).multiply(_p.setFromAxisAngle(F.eje,a*(i?1:0.45))));Q=b.Q;}}
  }
}
// piernas: [afuera, arriba, atrás] en largos · inclinación, giro y cuánto se cierra la mano · alto mínimo sobre el piso · 1: la rodilla queda adelante
const ALZA=[0.24,0.56,-0.50,-0.7,0.1,0.15,2.5,1],AZOTE=[0.10,-0.60,-0.76,0,0,-0.1,2.2],CUELGA=[0.44,-0.34,-0.56,-0.5,0.3,0.5],SUELTA=[0.66,0.08,-0.42,-0.4,0.2,0.1],RINDE=[0.34,-0.74,-0.46,0.1,0.4,0.2,2.2];
const ENCOGE=[0.30,-0.62,-0.46,0.6,0.2,0.4];

/* ---- qué pide cada acción ---- */
function recPide_(e,a,m,B){
  const C=PES_T.recado,u=a.t,O=B.o;Object.assign(O,O0);
  switch(a.acc){
    case"pase":case"eco":{const Tm=a.acc==="eco"?C.eco:a.dura||C.pase,q=sua(u/(Tm*0.7));if(u<Tm){O.pit=17*q;O.ade=-5*q;O.cue=9*q;O.cab=5*q;O.ab=0.9*q;O.baja=2*q;O.tie=q*sat(u/Tm)*0.9;}else{const z=1-sat((u-Tm-0.18)/0.5);O.pit=-13*z;O.ade=8*z;O.cue=-8*z;O.ab=1.4*z+0.3;O.rap=8;}break;}
    case"lanza":{const z=1-sat((u-0.14)/0.34);O.pit=-13*z;O.ade=9*z;O.cue=-9*z;O.ab=1.5*z;O.rap=8;break;}
    case"aguarda":{const q=sua(u/0.35);O.pit=-5*q;O.baja=5*q;O.ade=3*q;O.cue=-3*q;O.ab=1.25*q+0.12*Math.sin(u*9);break;}
    case"espera":{const v=recViaje(a),q=sat((u-v.T)/0.12);if(u<v.T){O.pit=-6;O.baja=5;O.ade=4;O.ab=1.5;}else{O.pit=20*q;O.ade=-7*q;O.cue=12*q;O.cab=8*q;O.ab=0.1;O.rap=8;O.tie=q*0.6;}break;}
    case"jadea":{const q=sua(u/0.3)*(1-sua((u-C.jadea+0.35)/0.35)),b=Math.sin(u*7.2);O.baja=(6+1.6*b)*q;O.pit=(5+4*b)*q;O.cue=(6-3*b)*q;O.pecho=3*b*q;if(u<C.jadea-0.3)O.pie=CUELGA;O.rap=3.4;break;}
    case"atora":{const q=1-sua((u-C.atora+0.4)/0.4),f=Math.exp(-u*1.1);O.tie=(0.5+1.6*f)*q;O.cue=(14+6*Math.sin(u*11)*f)*q;O.pit=(9-5*Math.sin(u*5))*q;O.baja=6*q;O.rol=9*Math.sin(u*6)*f;if(u<C.atora-0.35)O.pie=u<0.7?SUELTA:CUELGA;O.rap=5;break;}
    case"latiga":{const Tm=a.dura||C.latiga,q=sua(u/(Tm*0.55));if(u<Tm-0.15){O.pit=9*q;O.ade=-6*q;O.baja=4*q;O.cue=3*q;O.pie=ALZA;O.rap=3.8;O.tie=0.5*sat(u/Tm-0.4);}else{O.pit=-66;O.pecho=30;O.ade=15;O.baja=5;O.cue=16;O.pie=AZOTE;O.rap=11;}break;}
    case"clavada":{const q=1-sua((u-C.clavada+0.45)/0.45);O.pit=-66*q;O.pecho=30*q;O.ade=15*q;O.baja=6*q;O.cue=14*q;if(u<C.clavada-0.42)O.pie=AZOTE;O.rap=u<0.3?11:4;O.tie=0.5*q*Math.exp(-u*3);O.rol=3*Math.sin(u*8)*q;break;}
    case"flecta":{const q=sua(u/(C.flecta*0.8));O.baja=8*q;O.pit=-9*q;O.ade=-6*q;O.tie=q*0.7;O.cue=8*q;break;}
    case"voltea":{const q=sat(u/C.voltea);O.vu=q<1?sua(q)*0.55+q*0.45:0;O.mano=q<0.86?ENCOGE:null;O.rap=9;O.pit=0;O.baja=-2;break;}
    case"entrega":{const q=sua(u/1.5);O.baja=9*q;O.pit=-7*q;O.cue=-16*q;O.cab=-12*q;O.pie=u>0.5?RINDE:null;O.rap=1.7;break;}
    default:if(e.prov>0){O.ab=REC_LUZ(a)?0.25:0.1;O.tie=0.12;}
  }
  if(e.stun>0.2&&a.acc==="anda"){O.baja=6;O.cue=-12;O.pie=CUELGA;}
}
/* ---- la luz ---- una fuente de verdad para la que esté más cerca de la cámara; halos y brasas por criatura */
const LUZ={x:0,y:-99,z:0,col:0xffa35c,k:0,in:1,off:true};if(!SIN_DIBUJO)LS.push(LUZ);
// más fuertes que el blanco, para que florezcan aunque el pasillo sea claro
const halo=(o=1,f=1.6)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff9a4a,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,fog:false}));s.material.color.multiplyScalar(f);s.visible=false;scene.add(s);return s;};
const NUC=new THREE.SphereGeometry(0.055,16,12),nucleo=()=>{const s=new THREE.Mesh(NUC,new THREE.MeshBasicMaterial({color:new THREE.Color(0xffd9a0).multiplyScalar(4),fog:false}));s.visible=false;scene.add(s);return s;};
const BRASAS=12,COLA=9;
function luces(m){return m.lu||(m.lu={h:halo(1,2.6),n:halo(1,3.4),o:nucleo(),c:Array.from({length:COLA},()=>halo()),b:Array.from({length:BRASAS},(_,i)=>{const s=halo();s.f=i/BRASAS;s.a=Math.random()*6.28;return s;}),p:[],k:0});}
function borra(m){const L=m.lu;if(!L)return;m.lu=null;for(const s of[L.h,L.n,L.o,...L.c,...L.b]){scene.remove(s);s.material.dispose();}if(LUZ.de===m){LUZ.off=true;LUZ.de=null;}}
const boca=(e,o)=>{const m=e.zm,h=m.K&&m.K.h;if(!h)return o.set(e.x,e.y+0.62,e.z);const r=e.g.rotation.y;o.setFromMatrixPosition(h.luz.matrixWorld);o.x-=Math.sin(r)*0.06;o.z-=Math.cos(r)*0.06;return o;};
const cerca=(x,z)=>Math.hypot(x-camera.position.x,z-camera.position.z);
function alumbra(e,x,y,z,k){const m=e.zm,d=cerca(x,z);if(LUZ.de&&LUZ.de!==m&&LUZ.t===performance.now()&&LUZ.d<d)return;Object.assign(LUZ,{de:m,d,t:performance.now(),x,y,z,k,off:false});for(const p of LP)if(p.src===LUZ)p.l.position.set(x,y,z);}
// brasas que flotan por la línea que va a cruzar la luz; se juntan y se apuran a medida que se acerca
function brasas(L,q,en,largo,t){for(const s of L.b){if(q<=0){s.visible=false;continue;}s.f=(s.f+t*(0.10+0.55*q)*4/Math.max(3,largo))%1;const p=en(s.f*largo);if(!p){s.visible=false;continue;}s.a+=t*3;const w=0.16*(1-q)+0.03;
  s.position.set(p[0]+Math.sin(s.a)*w,p[2]+Math.cos(s.a*1.3)*w,p[1]+Math.cos(s.a)*w);const o=Math.sin(Math.PI*s.f)*q;s.material.opacity=0.85*o;s.scale.setScalar(0.05+0.05*q);s.visible=o>0.02;}}
function luzPaso(e,a,m,dt){
  const C=PES_T.recado,L=luces(m),t=a.t,lleva=REC_LUZ(a),Tm=a.acc==="eco"?C.eco:a.dura||C.pase;let g=lleva?0.8+0.09*Math.sin(m.rel*5):0,ex=1,vuela=null;
  if(lleva&&a.acc==="pase")g=0.8+0.85*sua(t/Tm);if(a.acc==="eco"){g=t<Tm?0.8+0.95*sua(t/Tm):0;}
  if(a.acc==="jadea")g=1.15+0.25*Math.sin(t*7.2);if(a.acc==="atora")g=lleva?0.9+0.7*Math.random()*Math.exp(-t*0.6):0;
  if(a.acc==="espera"){const v=recViaje(a),u=t/v.T;if(u<1){const p=recLuzEn(e,v,u);vuela=[p[0],p[1]];}else g=1.7-0.8*sat((t-v.T)/C.recoge);}
  if(a.acc==="eco"&&t>=Tm){if(m.ecoN!==a.n){m.ecoN=a.n;m.eco=recEco(e,a.x[1]/100);m.ecoL=m.eco.reduce((s,q)=>s+q[4],0);}const l=(t-Tm)*C.ecoVel;if(l<m.ecoL){vuela=recEcoEn(m.eco,l);ex=1-0.55*l/m.ecoL;const i=m.eco.reduce((o,q)=>(o.s+=q[4],l>o.s?o.i++:0,o),{s:0,i:0}).i;if(m.ecoI!==undefined&&i>m.ecoI&&vuela){pesOye(e,"roce",1.3);puff(vuela[0],e.y+C.luzY,vuela[1],7,0xffa860,2.4,0.6,1.5,0.4);}m.ecoI=i;}else m.ecoI=undefined;}
  L.k+=(g-L.k)*(1-Math.exp(-dt*14));const b=m.K.h.luz;b.scale.setScalar(Math.max(0.001,Math.min(0.92,L.k))); // no asoma de los labios: lo que crece es el resplandor
  // halo de la garganta
  boca(e,_a);const s=L.k;L.h.visible=s>0.05;if(L.h.visible){L.h.position.copy(_a);L.h.scale.setScalar(0.46+0.75*Math.max(0,s-0.7));L.h.material.opacity=Math.min(0.95,0.62*s+0.3*Math.max(0,s-0.9));}
  // la que va por el aire, con su estela
  if(vuela){const y=e.y+C.luzY;L.p.unshift([vuela[0],y+0.03*Math.sin(m.rel*21),vuela[1]]);if(L.p.length>COLA+1)L.p.pop();if(m.sil!==a.n){m.sil=a.n;pesOye(e,"susurro",1.5);}}else if(L.p.length)L.p.pop();
  L.n.visible=L.o.visible=!!vuela;if(vuela){L.o.position.set(...L.p[0]);L.o.scale.setScalar(ex);L.n.position.set(...L.p[0]);L.n.scale.setScalar(0.62*ex);L.n.material.opacity=1;}
  L.c.forEach((c,i)=>{const p=L.p[Math.min(L.p.length-1,i)];c.visible=!!p&&L.p.length>i;if(c.visible){const f=1-i/COLA;c.position.set(...p);c.scale.setScalar((0.10+0.24*f)*ex);c.material.color.setHex(i<2?0xffe2b8:0xff8a3a).multiplyScalar(2);c.material.opacity=0.95*f*f;}});
  if(vuela)alumbra(e,vuela[0],e.y+C.luzY+0.1,vuela[1],2.6*ex);else if(s>0.3)alumbra(e,_a.x-Math.sin(e.g.rotation.y)*0.25,_a.y+0.1,_a.z-Math.cos(e.g.rotation.y)*0.25,1.5*s);else if(LUZ.de===m){LUZ.off=true;LUZ.de=null;}
  // por dónde va a pasar
  const y=e.y+C.luzY;let q=0,en=null,la=1;if(a.acc==="pase"&&t<Tm){const o=pareja(e);if(o){la=pesD(o,e);q=sat(t/Tm*1.15);en=d=>[lerp(e.x,o.x,d/la),lerp(e.z,o.z,d/la),y];}}
  else if(a.acc==="eco"&&t<Tm){const R=recEco(e,a.x[1]/100);la=Math.min(9,R.reduce((s,q)=>s+q[4],0));q=sat(t/Tm*1.15);en=d=>{const p=recEcoEn(R,d);return p&&[p[0],p[1],y];};}
  brasas(L,q,en,la,dt);
}
// en pantalla no se sabe a quién se la va a pasar, pero es la única que la está esperando, y mira para acá
const pareja=e=>{let b=null,n=1e9;for(const o of enemies)if(o.jx==="recado"&&o!==e&&o.pes.acc==="aguarda"){const d=pesD(o,e);if(d<n){n=d;b=o;}}return b;};

Object.assign(PES_POSE,{recado(e,a,m){m.rap=10;m.e_=e;}});
Object.assign(PES_FORMA,{recado(a,m,h,c,e){
  const dt=-Math.log(1-Math.min(0.9,c))/10;let B=m.cue;if(!B||m.cueR!==m.R){B=m.cue=arma(e,m,RecCuerpo);m.cueR=m.R;B.pesa=5;const pi=B.pinta;
    B.pinta=()=>{pi();const q=a_(e);for(let i=0;i<3;i++){const s=i===q?1:0.001;m.K.h["ca"+i].scale.setScalar(s);m.K.h["cn"+i].scale.setScalar(s);}};}
  m.rel=(m.rel||e.id)+dt;recPide_(e,a,m,B);B.extremos();const s=Math.sin(e.g.rotation.y),co=Math.cos(e.g.rotation.y),va=-(m.vx*s+m.vz*co),de=clamp(giroCorto(e.g.rotation.y-B.rumbo),-0.6,0.6),vu=a.acc==="voltea";
  if(m.gp>(m.gpA||0)+0.12)B.empuja({y:2*m.gp,lado:0.07*(m.gl||0),pit:0.05,cab:1.1});m.gpA=m.gp;
  const o=a.acc==="pase"?pareja(e):null,mi=o?{x:o.x,y:o.y-0.8,z:o.z}:vu||a.acc==="entrega"?null:pesMiraA(e,e.prov>0?26:7),mm={avance:0,giro:0,mira:mi?{x:mi.x*E,y:(mi.y+1.35)*E,z:mi.z*E}:null};
  if(dt>0){const D=B.D.paso;mm.avance=vu?0:va*E/T/D.v;mm.giro=de/Math.max(0.03,dt)*0.22/T/D.w;let q=Math.min(dt,0.1)*T;while(q>1e-5){const z=Math.min(q,0.1);B.mueve(z,mm);q-=z;}
    const k=1-Math.exp(-(vu?30:14)*dt);B.x+=(e.x*E-B.x)*k;B.z+=(e.z*E-B.z)*k;B.rumbo+=giroCorto(e.g.rotation.y-B.rumbo)*k;}
}});
const a_=e=>e.pes.x[0]&3;
Object.assign(PESP,{recado:{mancha:0.9,largoM:1,raiz:"raiz",pecho:"pecho",zanc:1,apoya:0.6,sube:0.1,peso:0,L:[],radio:1.3,debil:[[1,"ca",[0,-0.04,-0.07],0.17]],
  grosor:{cadera:0.14,lomo:0.12,pecho:0.16,cu:0.08,ca:0.11,cn:0.05,om:0.1,luz:0.03,RD:0.055,LD:0.055,RT:0.055,LT:0.055,p:0.02,raiz:0.05},piel:PESP.pliegue.piel}});

/* ---- lo que avisa el lugar ---- nada pintado, y poco polvo: son livianas, y en un pasillo oscurece todo. El azote se lee en las piernas alzadas */
function recAvisos(e,a,m){
  if(SIN_DIBUJO)return;
  if(a.acc==="clavada"&&m.claN!==a.n){m.claN=a.n;const r=e.g.rotation.y;for(let i=0;i<2;i++)puff(e.x-Math.sin(r)*(1.1+i*0.3),e.y+0.05,e.z-Math.cos(r)*(1.1+i*0.3),2,0xb0a692,2.6,0.4,1.4,0.3);pesOye(e,"topon",1.3);sacude(e,7,0.45);}
  if(m.vuA&&a.acc!=="voltea"){puff(e.x,e.y+0.05,e.z,2,0xb0a692,2,0.4,1.2,0.3);pesOye(e,"pisada",1.4);}m.vuA=a.acc==="voltea";
}
PES_SON.recado={pase:[["inhalan",1],["susurro",0.8]],aguarda:[["susurro",0.7]],espera:[["hoja",0.7]],jadea:[["grunido",0.6]],atora:[["cruje2",1],["grunido",1]],latiga:[["estirada",0.9],["cruje",0.7]],clavada:[["cruje",0.6]],flecta:[["doblez",1]],voltea:[["roce",1.4]],eco:[["inhalan",1.3],["cruje",0.6]],entrega:[["inhalan",0.5]]};

const anima=(e,dt)=>{const m=e.zm;if(enRed)recMide(e,PES_T.recado);pesAnima(e,dt);if(!m.K)return;luzPaso(e,e.pes,m,dt);recAvisos(e,e.pes,m);};
// la cabeza no se da vuelta al caer: cuello y cabeza van pegados al pecho, que se orienta por los hombros; el pelo cuelga suelto de donde nace
function cuelloDuro(V){if(!V||V.tieso)return;const C=V.cae,o=V.idx;V.nom.forEach((k,i)=>{if(/^(cuello.|c[an]\d?|luz)$/.test(k))C.x[i]=true;});
  const f=new Set(C.x.flatMap((x,i)=>x?[i,C.eje[i]?.[0]].filter(q=>q===i||q>=V.n):[]));C.L=C.L.filter(l=>!f.has(l[0])&&!f.has(l[1]));C.eje[o.pecho]=[o.omoR,o.omoL];tieso(V);
  V.nom.forEach((k,i)=>{if(/^p\d+_0$/.test(k))for(const j of[o.pecho,o.omoR,o.omoL])C.L.push([i,j,1]);});}
Object.assign(JEFX.recado,{anima,impacto(e,z){const m=e.zm,a=e.pes,d=REC_LUZ(a)||REC_ABIERTA.has(a.acc);m.gp=Math.min(1.2,(m.gp||0)+(z?0.5:d?0.25:0.08));m.gl=Math.random()*2-1;return"hit";},
  // la garganta, solo mientras lleva la luz o quedó abierta
  apunta:(e,...r)=>{const a=e.pes,z=pesApunta(e,...r);return z===1&&(REC_LUZ(a)||REC_ABIERTA.has(a.acc))?1:0;},
  cae:e=>{const m=e.zm;if(m.K&&m.lu){m.K.h.luz.scale.setScalar(0.001);boca(e,_a);puff(_a.x,_a.y,_a.z,8,0xffa860,1.6,0.8,1,0.6);}borra(m);cuelloDuro(m.K?.V);pesCae(e,0.5);},caidos(){},borra:e=>borra(e.zm),probar:pesProbar});
Object.assign(PLI_,{RecCuerpo});
}
