/* Metrorunners · js/juego/bestia-marcha.js — cómo se mueven La Prometida y El Portón. Nada está grabado: cada mano se clava donde pisa y el cuerpo se acomoda encima.
   Frente hacia -z, metros. Los huesos en reposo no tienen giro, solo lugar (BES_HUESOS). Los cuerpos (medidas, ritmo, gestos) están en bestia-cuerpos.js.
   Hay dos maneras de usarla:
     la que manda    (servidor, o jugando solo) decide los pasos y avisa cada uno con avisa(nombre,...datos); con ciega:true no mueve dedos, pelo ni huesos de dibujo
     la que se ve    sigue a la otra: foto() dice dónde va, evento() repite cada paso y cada golpe un poco adelantado, y ella hace el resto (sigue:true)
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
(function(G){
const sat=x=>x<0?0:x>1?1:x,sua=x=>{x=sat(x);return x*x*(3-2*x);},su2=x=>{x=sat(x);return x*x*x*(x*(6*x-15)+10);},lerp=(a,b,t)=>a+(b-a)*t,PI=Math.PI,GR=PI/180;
const vuelta=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI;};
class Resorte{constructor(w,z=1,x=0){this.w=w;this.z=z;this.x=x;this.v=0;}
  // exacto para cualquier dt: no explota con cuadros largos
  a(t,dt){const w=this.w,z=this.z,d=this.x-t;if(z>=1){const c=this.v+w*d,e=Math.exp(-w*dt);this.x=t+(d+c*dt)*e;this.v=(this.v-w*c*dt)*e;}
    else{const q=w*Math.sqrt(1-z*z),e=Math.exp(-z*w*dt),B=(this.v+z*w*d)/q,c=Math.cos(q*dt),s=Math.sin(q*dt),n=e*(d*c+B*s);this.v=-z*w*n+e*q*(B*c-d*s);this.x=t+n;}return this.x;}}
// peso: cuánto más cae el pelo de la cabeza que lo demás (a este porte, con 9,8 se vería en cámara lenta) · aire: fuerza del viento en m/s², en el pelo de la cabeza y en el resto · cara: a cuántos metros de la piel resbala el mechón
const JUNTA=[.75,-.35]; // rad que se juntan pulgar e índice en la terraza
const PELO={peso:2.4,aire:4.6,resto:2.4,cara:.7};
// viento lento y con ráfagas, el mismo para todo el pelo: empuja el mechón entero, desde la raíz. d: atraso con que la ráfaga llega a cada parte del cuerpo
const viento=(t,d,o)=>{t-=d;const r=.72+.28*Math.sin(t*.17+.8);o.x=r*(.30+.80*Math.sin(t*.62)+.30*Math.sin(t*1.13+1.1));o.z=r*(.15+.60*Math.sin(t*.47+2.1)+.25*Math.sin(t*.97+.4));return o;};
class Bestia{
  constructor(T,huesos,D,o={}){
    this.T=T;this.D=D;this.suelo=o.suelo||(()=>0);this.alPisar=o.alPisar||null;this.libra=o.libra||null;this.tapa=o.tapa||this.suelo;this.ciega=!!o.ciega;this.sigue=!!o.sigue;this.avisa=o.avisa||null;this.F=null;const V=T.Vector3,Q=T.Quaternion;
    this.N={};this.H=D.H.map(([n,p,x],i)=>{this.N[n]=i;const b=huesos[n]||null;if(!b&&!o.ciega)throw Error("falta el hueso "+n);return{n,b,pa:p?this.N[p]:-1,r:new V(...x),o:new V(),P:new V(),Q:new Q()};});
    for(const h of this.H)h.o.copy(h.r).sub(h.pa>=0?this.H[h.pa].r:h.r);
    this.x=o.x||0;this.z=o.z||0;this.rumbo=o.rumbo||0;this.v=0;this.w=0;this.t=0;this.fase=0;this.anda=false;this.y=this.suelo(this.x,this.z);
    this.C=new V(...D.centro);this.R={};for(const k in D.res)this.R[k]=new Resorte(...D.res[k]);this.imp=[];
    const q=this.q=[];for(let i=0;i<14;i++)q.push(new Q());const v=this.u=[];for(let i=0;i<22;i++)v.push(new V());this.m=new T.Matrix4();this.e=new T.Euler();
    this.pat=D.patas.map((p,i)=>this._pata(p,i));this.cad=(o.ciega?[]:D.cadenas||[]).map(c=>this._cadena(c));this.cue=(D.cuello||[]).map(n=>this.N[n]);
    this.post={};this.base=null;this.tiro=null;this.sueno=false;this.hon=0;this.brio=1;this.br=1;this.lleva={lado:0,lar:0,tuerce:0,rol:0,baja:0};this.gestoA=null;this.gT=0;this.resto=0;this.primero=true;this.pose={};this._cuadro(0.0001,{});if(!this.ciega){this._cadenas(0,true);this._escribe();}
  }
  _r(n){return this.H[this.N[n]];}
  _pata(p,i){
    const V=this.T.Vector3,k=p.k,h0=this._r(k+"0"),h1=this._r(k+"1"),hm=this._r(k+"m"),nu=new V();for(const d of[2,3,4,5])nu.add(this._r(k+"d"+d+"1").r);nu.multiplyScalar(.25);
    const an=new V(nu.x,0,nu.z),a=h0.r.distanceTo(h1.r),b=h1.r.distanceTo(hm.r),ax=hm.r.clone().sub(h0.r).normalize(),po=h1.r.clone().sub(h0.r);po.addScaledVector(ax,-po.dot(ax)).normalize();
    const no=ax.clone().cross(po).normalize(),base=u=>{const y=no.clone().cross(u).normalize(),z=no;return new this.T.Matrix4().makeBasis(u,y,z).transpose();};
    const u=h1.r.clone().sub(h0.r).normalize(),d=hm.r.clone().sub(h1.r).normalize(),s=an.x>0?1:-1;
    const P={...p,hh:(k+'h') in this.N?this._r(k+'h'):null,hc:(k+'c') in this.N?this._r(k+'c'):null,piv:nu.y,co:p.corre||0,i,h0,h1,hm,s,a,b,L:a+b,an,wr:hm.r.clone().sub(an),po,m0:base(u),m1:base(d),dedos:[],pos:new V(),rum:this.rumbo,nor:new V(0,1,0),nb:new V(0,1,0),de:new V(),a_:new V(),rde:0,ra:0,aire:false,s_:0,dur:1,th:0,th0:0,car:1,tEst:0,prox:0,eje:null,mun:new V(),rod:new V(),falta:0,cu:0};
    for(let q=1;q<=5;q++){const F=[1,2,3].map(f=>this._r(k+"d"+q+f)),l=F[2].r.clone().sub(F[0].r);l.y=0;l.normalize();P.dedos.push({F,eje:new V(-l.z,0,l.x).multiplyScalar(-1),l:F[0].r.distanceTo(F[2].r)*1.5,ti:F[2].r.clone().addScaledVector(l,1.5).sub(an).setY(0),un:l.clone().multiplyScalar(this.D.mano*.35*(p.tam||1)).setY(.15-F[2].r.y),lt:F[0].r.distanceTo(F[2].r)+this.D.mano*.35*(p.tam||1),ab:q===1?0:(q-3.5)/1.5,q,x:0});}
    this._meta(P,0,P.pos);this.libra&&this.libra(P,P.pos);P.rum=this.rumbo;this._asienta(P);return P;
  }
  // dónde queda el lugar de descanso de una pata si el cuerpo sigue igual "ta" segundos
  _meta(P,ta,o){const r=this.rumbo+this.w*ta,rm=this.rumbo+this.w*ta*.5,d=this.v*ta,c=Math.cos(r),s=Math.sin(r),ab=P.abre||0,ve=sat(Math.abs(this.v)/this.D.paso.v),nx=P.an.x+P.s*ab*ve,nz=P.an.z+P.co*ve;P.nz=nz;
    o.set(this.x-Math.sin(rm)*d+nx*c+nz*s,0,this.z-Math.cos(rm)*d-nx*s+nz*c);o.y=this.suelo(o.x,o.z);return r+(P.gira||0);}
  // plano del suelo bajo la mano, de cuatro puntos: devuelve la altura y deja la inclinación en n
  _plano(x,z,n){const e=this.D.mano*.5,g=this.suelo,a=g(x+e,z),b=g(x-e,z),c=g(x,z+e),d=g(x,z-e);n.set(-(a-b)/(2*e),1,-(c-d)/(2*e));const l=Math.hypot(n.x,n.z),t=.45;if(l>t){n.x*=t/l;n.z*=t/l;}n.normalize();return Math.max(g(x,z),(a+b+c+d)/4);}
  _asienta(P){P.pos.y=this._plano(P.pos.x,P.pos.z,P.nb);P.nor.copy(P.nb);}
  // que nunca pise encima de otra mano: corre el blanco hacia afuera
  _aparta(P,o){const D=this.D.mano*this.D.lejos,c=Math.cos(this.rumbo),s=Math.sin(this.rumbo);for(let v=0;v<2;v++)for(const q of this.pat){if(q===P)continue;const A=q.aire?q.a_:q.pos,dx=o.x-A.x,dz=o.z-A.z,d=Math.hypot(dx,dz);if(d>=D)continue;const k=D-d;let ux=dx/(d+.01)*.5+P.s*c*(P.del?.35:.9)+(P.del?-s*.6:s*.35),uz=dz/(d+.01)*.5-P.s*s*(P.del?.35:.9)+(P.del?-c*.6:c*.35);const l=Math.hypot(ux,uz)||1;o.x+=ux/l*k*1.15;o.z+=uz/l*k*1.15;}this.libra&&this.libra(P,o);}
  // un empujón se reparte en un instante corto: el cuerpo pesa, nunca cambia de golpe
  _pulso(r,v,T=.14){if(r)this.imp.push({r,v:v/T,q:T});}
  pulsa(k,v,T){this._pulso(this.R[k],v,T);this.avisa&&this.avisa("u",k,v,T||.14);} // empujón que ordena la pelea: también lo ve el que mira
  empuja(t,f=1){const R=this.R;this._pulso(R.cabX,f*(t.cab||0));this._pulso(R.y,-f*(t.y||0),.2);this._pulso(R.rol,f*(t.lado||0),.2);this._pulso(R.pit,f*(t.pit||0),.2);}
  // recibe un golpe en un punto débil: el cuerpo se va hacia ese lado y la cabeza acusa
  golpe(zona){this.avisa&&this.avisa("g",zona);const P=this.pat.find(p=>zona.endsWith(p.k)),D=this.D.golpe;if(P){P.cede=1;this.empuja({y:D.y,lado:-P.s*D.lado,pit:(P.del?-1:1)*D.pit,cab:D.cab});}else this.empuja({y:D.y*.5,pit:D.pit*.8,cab:D.cab*1.6});this._pulso(this.R.boca,1.6);}
  gesto(n){const g=this.D.gestos[n];if(g&&(this.sigue||!this.pat.some(P=>P.man))){this.gestoA=n;this.gT=0;this.gM=g.mano&&!this.sigue?{...g.mano}:null;this.avisa&&this.avisa("q",n);}}
  mueve(dt,m={}){
    if(!(dt>0))return;dt=Math.min(dt,.25);let r=dt;while(r>1e-6){const h=Math.min(r,1/45);this._cuadro(h,m);r-=h;}
    if(this.ciega)return;this._cadenas(dt);this._escribe();
  }
  /* Manotazo a donde se le pida. M: {alto, sube:s hasta arriba, fija:s que queda quieta arriba ya sin seguir, cae:s de bajada, blanco:()=>({x,z}) mientras sigue, vel: m/s con que persigue,
     barre:{T, hacia:(P)=>({x,z}), arco:bool}|null, queda:s pegada al suelo, alFijar, alPegar, alBarrer, alSoltar}. La mano se puede tomar en el aire: parte desde donde esté */
  manotazo(k,M){const P=this.pat.find(p=>p.k===k);if(P.man)return false;P.man=Object.assign(M,{giro:M.giro||0,t:0,et:0});P.aire=true;P.s_=0;P.de.copy(P.pos);P.rde=P.ra=P.rum;P.th0=P.th;P.cu0=P.cu;P.ant=null;P.a_.copy(P.pos);const b=M.blanco();P.a_.x=lerp(P.pos.x,b.x,.35);P.a_.z=lerp(P.pos.z,b.z,.35);P.a_.y=this._plano(P.a_.x,P.a_.z,P.nb);this.avisa&&this.avisa("m",P,M);return true;}
  libre(k){const P=this.pat.find(p=>p.k===k);return !P.man&&!this.pat.some(q=>q!==P&&(q.man||q.aire&&q.del===P.del));}
  _golpea(P,dt){const M=P.man;M.t+=dt;const t=M.t,Tf=M.sube,Tc=Tf+M.fija,Tg=Tc+M.cae;P.car=t<Tc?Math.max(0,P.car-dt*3.2):Math.min(1,P.car+dt*(t>Tg?6:0));
    const ab=sua((t-(Tc-.5))/.42); // medio segundo antes de caer, los dedos se abren: esa es la seña
    if(t<Tc){const s=sat(t/Tf),e=su2(s);if(t<Tf){const b=M.blanco(),dx=b.x-P.a_.x,dz=b.z-P.a_.z,d=Math.hypot(dx,dz),h=Math.min(d,M.vel*dt*(.35+.65*s));if(d>1e-6){P.a_.x+=dx/d*h;P.a_.z+=dz/d*h;}this._recorta(P,P.a_);P.a_.y=this._plano(P.a_.x,P.a_.z,P.nb);}
      else if(!M.et){M.et=1;this.avisa&&this.avisa("f",P);M.alFijar&&M.alFijar(P,M);}
      const e2=M.sig=(M.sig||0)+((e>.02?1:0)-(M.sig||0))*(1-Math.exp(-dt*(1.2+5*s)));P.pos.x=lerp(P.de.x,P.a_.x,e*.0+e2*sua(s*1.6));P.pos.z=lerp(P.de.z,P.a_.z,e2*sua(s*1.6));
      P.pos.y=lerp(P.de.y,P.a_.y,e)+M.alto*e*(1+.10*sua((t-Tf)/Math.max(.05,M.fija)));P.th=lerp(P.th0,s<.35?40*GR*sua(s/.35):lerp(40*GR,-34*GR,sua((s-.35)/.65)),sua(s*4));P.cu=lerp(P.cu0*(1-s)+.42*Math.sin(PI*sat(s/.75)),0,0)+.18*s*(1-ab)-.34*ab;P.s_=.35*sua(s*3);P.nor.lerp(this.u[1].set(0,1,0),1-Math.exp(-dt*4)).normalize();
      M.x0=P.pos.x;M.z0=P.pos.z;M.y0=P.pos.y;M.g0=P.rum;}
    else if(t<Tg||M.et<2){const s=sat((t-Tc)/M.cae),e=Math.pow(s,2.1);P.pos.set(lerp(M.x0,P.a_.x,s),lerp(M.y0,P.a_.y,e),lerp(M.z0,P.a_.z,s));P.th=lerp(-34*GR,0,s);P.cu=-.34*(1-s*.6);P.s_=lerp(.35,1,s*s);P.nor.lerp(P.nb,s).normalize();
      if(s>=1){M.et=2;P.pos.copy(P.a_);P.s_=1;P.tEst=9;P.tal=0;P.th0=0;P.th=0;this._pulso(this.R.y,-6*(M.peso||1),.16);this._pulso(this.R.pit,-.10*(M.peso||1),.16);M.alPegar&&M.alPegar(P,M);if(M.barre)this._barreA(P,M,M.barre.hacia(P));}}
    else if(M.barre&&M.tb<M.barre.T+(M.barre.antes||0)){M.tb+=dt;const s=sat((M.tb-(M.barre.antes||0))/M.barre.T),e=s*s*(3-2*s);if(M.ce){const r=lerp(M.r0,M.r1,e),g=M.g1+M.dg*e;P.pos.x=M.ce.x+Math.sin(g)*r;P.pos.z=M.ce.z+Math.cos(g)*r;}else{P.pos.x=lerp(M.b0.x,M.b1.x,e);P.pos.z=lerp(M.b0.z,M.b1.z,e);}P.pos.y=this._plano(P.pos.x,P.pos.z,P.nb);P.a_.copy(P.pos);P.nor.lerp(P.nb,1-Math.exp(-dt*9)).normalize();P.cu=.24*Math.sin(PI*sat(s*1.02));M.va=s>0&&s<1;M.va&&M.alBarrer&&M.alBarrer(P,M,s);}
    else{M.va=false;if(M.et<3){M.et=3;M.tq=0;}M.tq+=dt;P.cu*=Math.exp(-dt*5);if(M.tq>=(M.queda||0)){P.aire=false;P.man=null;P.car=1;P.ant=null;P.tEst=9;P.ra=P.rum;P.tal=0;M.alSoltar&&M.alSoltar(P,M);}}
  }
  // la mano ya pegada va a barrer hasta h
  _barreA(P,M,h){M.b0={x:P.pos.x,z:P.pos.z};M.b1=h;M.tb=0;if(M.barre.arco){const c=M.barre.eje||P.h0.P;M.ce={x:c.x,z:c.z};M.r0=Math.hypot(P.pos.x-c.x,P.pos.z-c.z);M.r1=Math.hypot(h.x-c.x,h.z-c.z);M.g1=Math.atan2(P.pos.x-c.x,P.pos.z-c.z);M.dg=vuelta(Math.atan2(h.x-c.x,h.z-c.z)-M.g1);}this.avisa&&this.avisa("b",P,M);}
  // deja lo que estaba haciendo con las manos: las que iban en el aire bajan donde estén
  suelta(){let n=0;for(const P of this.pat)if(P.man){n++;const M=P.man;M.barre=null;if(M.et<2){M.sube=Math.min(M.sube,M.t);M.fija=0;M.queda=.3;M.alPegar=null;M.blanco=()=>({x:P.a_.x,z:P.a_.z});}}if(n&&this.avisa)this.avisa("s");}
  // hasta dónde llega: m en horizontal desde el hombro, bajando el cuerpo lo que aguanta
  tope(P){const v=P.h0.r.y-P.wr.y-this.D.baja*(P.del?1:.75);return Math.sqrt(Math.max(9,(P.L*.95)**2-v*v));}
  _recorta(P,o){const h=P.h0.P,c=Math.cos(P.rum),s=Math.sin(P.rum),wx=P.wr.x*c+P.wr.z*s,wz=-P.wr.x*s+P.wr.z*c,dx=o.x+wx-h.x,dz=o.z+wz-h.z,d=Math.hypot(dx,dz),m=P.tp||(P.tp=this.tope(P));if(d>m){o.x=h.x+dx/d*m-wx;o.z=h.z+dz/d*m-wz;return true;}return false;}
  // si en el camino hay algo más alto que la mano (un muro, un árbol, la columnata), la sube lo que falte
  _sobre(P,s,dt,y){let q=0;if(s>.05&&s<.88){const r=this.D.mano*.45,dx=P.a_.x-P.pos.x,dz=P.a_.z-P.pos.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;for(const[a,b]of[[0,0],[r,0],[r*1.9,0],[r*3,0],[r*1.4,r],[r*1.4,-r],[-r,0],[0,r],[0,-r]]){const x=P.pos.x+ux*a-uz*b,z=P.pos.z+uz*a+ux*b,h=this.tapa(x,z);if(h-this.suelo(x,z)>.9)q=Math.max(q,h+1.1-y);}}P.so=(P.so||0)+Math.max(-13*dt,Math.min(46*dt,q-(P.so||0)));return P.so*(1-sua((s-.8)/.2));}
  // cuánto tiene que bajar el hombro para que la mano llegue sin estirar el brazo entero
  _bajaPara(P,o){const h=P.h0.P,q=this.u[20].copy(P.wr).applyAxisAngle(this.u[21].set(0,1,0),P.rum).add(o),d=Math.hypot(q.x-h.x,q.z-h.z),v=Math.sqrt(Math.max(1,(P.L*.955)**2-d*d));return Math.max(0,h.y+this.lleva.baja+(this.bajaX||0)-q.y-v);}
  // el cuerpo acompaña a la mano que golpea: se corre, se echa encima y gira el pecho
  _acompana(dt){const L=this.lleva,o={lado:0,lar:0,tuerce:0,rol:0,baja:0};for(const P of this.pat){const M=P.man;if(!M)continue;const c=Math.cos(this.rumbo),s=Math.sin(this.rumbo),dx=P.a_.x-this.x,dz=P.a_.z-this.z,X=dx*c-dz*s-P.an.x,Z=dx*s+dz*c-P.an.z,Tc=M.sube+M.fija,k=sua(M.t/M.sube)*(M.et>=2?1:1);const ata=sua((M.t-Tc+.06)/.24);
      const ec=this.fija?.35:1; // afirmada en el techo apenas se echa encima: adelante está la torre
      o.lado+=Math.max(-10,Math.min(10,X*.36))*ec*k-P.s*3*(1-ata);o.lar+=Math.max(-15,Math.min(8,Z*(P.del?.45:.3)))*ec*lerp(.55,1,ata)*k+(P.del?2.5:-1)*(1-ata)*k;o.tuerce+=(P.del?1:0)*P.s*lerp(-9,9,ata)*k;o.rol+=P.s*lerp(-3,2.5,ata)*k;const an=Math.min(.62,Tc*.6);if(M.t>Tc-an)o.baja=Math.max(o.baja,Math.min(this.D.baja,this._bajaPara(P,P.a_)+.3)*sua((M.t-Tc+an)/(an+.02)));}
    const R=this.rL=this.rL||{lado:new Resorte(6),lar:new Resorte(6),tuerce:new Resorte(5),rol:new Resorte(5),baja:new Resorte(9)};for(const k in L){if(k==='baja')R[k].w=o.baja>R[k].x?11:3.2;L[k]=R[k].a(o[k],dt);}}
  _cuadro(dt,m){
    const D=this.D,S=D.paso,R=this.R,q=this.q,u=this.u,V=this.T.Vector3;this.t+=dt;const t=this.t;for(let i=this.imp.length-1;i>=0;i--){const p=this.imp[i],h=Math.min(dt,p.q);p.r.v+=p.v*h;p.q-=h;if(p.q<=1e-6)this.imp.splice(i,1);}
    // gesto en curso: mueve los blancos de los resortes
    let g={};if(this.gestoA){const G=D.gestos[this.gestoA];if(!(this.gM&&this.gT+dt>=this.gM.sube&&!this.libre(this.gM.k)))this.gT+=dt;if(this.gT>G.dura){this.gestoA=null;}else for(const k in G.c){const c=G.c[k];let i=0;while(i<c.length-1&&c[i+1][0]<=this.gT)i++;const a=c[i],b=c[Math.min(i+1,c.length-1)];g[k]=b[0]>a[0]?lerp(a[1],b[1],sua((this.gT-a[0])/(b[0]-a[0]))):a[1];}if(G.quieta)m={...m,avance:0,giro:0};}
    const po=this.post,Lv=this.lleva;this._acompana(dt);const gg=(k,d=0)=>(k==="boca"||k==="reza")?(k in g?g[k]:k in po?po[k]:d):(k in g?g[k]:d)+(po[k]||0)+(Lv[k]||0)+(this.base&&this.base[k]||0);this.g=g;
    this.br+=(this.brio-this.br)*(1-Math.exp(-dt*5));for(const k in D.res)if(k!=="cabX"&&k!=="suelo")R[k].w=D.res[k][0]*(k==="boca"?1+(this.br-1)*.5:this.br);
    // --- marcha: el cuerpo acelera con su peso
    if(this.sigue)this._sigue(dt);else{const va=(m.avance||0)*S.v,wa=(m.giro||0)*S.w,ac=(Math.abs(va)>Math.abs(this.v)?S.ac:S.fr)*dt*(m.prisa||1);this.v+=Math.max(-ac,Math.min(ac,va-this.v));const aw=S.aw*dt*(m.prisa||1);this.w+=Math.max(-aw,Math.min(aw,wa-this.w));if(!va&&Math.abs(this.v)<.02)this.v=0;if(!wa&&Math.abs(this.w)<.0005)this.w=0;}
    const ri=this.rumbo+this.w*dt*.5;this.x-=Math.sin(ri)*this.v*dt;this.z-=Math.cos(ri)*this.v*dt;this.rumbo+=this.w*dt;
    const act=Math.abs(this.v)+Math.abs(this.w)*S.radio,k=sat(act/S.v),T=lerp(S.T0,S.T1,k)*(S.corre?lerp(1,S.corre.T,sat((act/S.v-1)/(S.corre.k-1))):1),be=S.pisa,aire=(1-be)*T,est=be*T;let peor=0;
    for(const P of this.pat){this._meta(P,0,u[0]);P.err=Math.hypot(u[0].x-P.pos.x,u[0].z-P.pos.z);if(!P.aire)peor=Math.max(peor,P.err);}
    const quiere=this.sigue?!!(this.F&&this.F.anda):!this.clava&&!this.pat.some(P=>P.man&&!P.man.anda)&&!(this.gestoA&&D.gestos[this.gestoA].mano&&!this.pat.some(P=>P.aire))&&(act>.05||peor>S.tol||this.pat.some(P=>P.aire));
    if(quiere&&!this.anda&&!this.sigue){this.anda=true; // parte levantando la pata que más lo necesita
      let b=null,bv=-1e9;for(const P of this.pat){this._meta(P,est*.5,u[0]);const e=Math.hypot(u[0].x-P.pos.x,u[0].z-P.pos.z)+(P.del?0:.5);if(e>bv){bv=e;b=P;}}this.fase=((b.f+be)%1+1-.0001)%1;for(const P of this.pat)P.ant=null;}
    if(!quiere)this.anda=false;else this.anda=true;
    if(this.anda)this.fase=(this.fase+dt/T)%1;if(this.sigue&&this.F&&this.anda){this.F.fase=(this.F.fase+dt/T)%1;let d=this.F.fase-this.fase;d-=Math.round(d);this.fase=((this.fase+d*(1-Math.exp(-dt*6)))%1+1)%1;}
    let nAire=0;for(const P of this.pat)if(P.aire)nAire++;
    for(const P of this.pat){
      if(P.man){this._golpea(P,dt);continue;}
      const f=((this.fase-P.f)%1+1)%1,vol=f>=be; // f: 0 = recién pisó
      if(!this.sigue&&this.anda&&!P.aire&&vol&&P.ant===false&&nAire<S.max){const r=this._meta(P,aire+est*.5,u[0]);this._aparta(P,u[0]);if(Math.hypot(u[0].x-P.pos.x,u[0].z-P.pos.z)>S.min||Math.abs(vuelta(r-P.rum))>.06){P.aire=true;nAire++;P.s_=0;P.fi=null;P.dur=aire;P.de.copy(P.pos);P.rde=P.rum;P.th0=P.th;P.a_.copy(u[0]);P.ra=r;P.alto=this._alto(P);this.avisa&&this.avisa("p",P);}}
      P.ant=vol;
      if(P.aire){
        P.s_=Math.min(1,P.s_+dt/P.dur);const s=P.s_,fa=(1-s)*P.dur;
        if(this.sigue){if(P.sa){const z=Math.max(1-Math.exp(-dt*9),s>.72?Math.min(1,dt/Math.max(dt,(.97-s)*P.dur)):0);P.a_.x+=(P.sa.x-P.a_.x)*z;P.a_.z+=(P.sa.z-P.a_.z)*z;P.ra+=vuelta(P.sa.r-P.ra)*z;}}
        else if(s<.72){const r=this._meta(P,fa+est*.5,u[0]);this._aparta(P,u[0]);const z=1-Math.exp(-dt*6);P.a_.lerp(u[0],z);P.ra+=vuelta(r-P.ra)*z;} // corrige el blanco solo mientras va alto
        else if(this.libra){if(!P.fi){P.fi=(P.fj||(P.fj=new V()));this._alcanza(P,fa,P.fi.copy(P.a_));this.libra(P,P.fi);this.avisa&&this.avisa("f",P);}P.a_.lerp(P.fi,Math.min(1,dt/Math.max(dt,(.94-s)*P.dur)));}
        P.a_.y=this._plano(P.a_.x,P.a_.z,P.nb);const e=su2((s-S.salida)/(1-S.salida-S.llega));P.pos.lerpVectors(P.de,P.a_,e);
        const cu=S.curva,al=P.alto*(s<cu?su2(s/cu):S.cae?1-Math.pow((s-cu)/(1-cu),S.cae):1-su2((s-cu)/(1-cu)));P.pos.y=lerp(P.de.y,P.a_.y,su2(s*1.15))+al+this._sobre(P,s,dt,lerp(P.de.y,P.a_.y,su2(s*1.15))+al);P.rum=P.rde+vuelta(P.ra-P.rde)*e;
        // la mano: se despega por los dedos, cuelga y se abre antes de pisar
        const p1=S.cuelga*GR,p2=S.toca*GR;P.th=s<.3?lerp(P.th0,p1,sua(s/.3)):lerp(p1,p2,sua((s-.3)/.62));P.cu=Math.sin(PI*sat(s*1.05))*S.dedos*GR*sua(al/(this.D.mano*.35))-S.abanico*GR*Math.exp(-Math.pow((s-.88)/.10,2));
        P.nor.lerp(s<.5?u[1].set(0,1,0):P.nb,1-Math.exp(-dt*(s<.5?3:7))).normalize();P.car=Math.max(0,P.car-dt/(aire*.18));
        if(s>=1){P.aire=false;P.pos.copy(P.a_);P.rum=P.ra;P.tEst=0;P.th0=P.th;const fu=sat(act/S.v*.6+.4);this._pulso(R.y,-S.golpe*fu);this._pulso(R.rol,-P.s*S.golpeRol*fu);this.alPisar&&this.alPisar(P,fu);}
      }else{P.tEst+=dt;P.nor.lerp(P.nb,1-Math.exp(-dt*8)).normalize();P.car=Math.min(1,P.car+dt/(est*.16));const lle=P.th0*(1-sua(P.tEst/(S.apoya*T)));
        // al final del apoyo levanta el talón; sin marcha, vuelve a quedar plana
        const fi=this.anda&&P.ant!==null?sat((f/be-S.talon)/(1-S.talon))*(f<be?1:0):0,ob=S.sale*GR*fi*fi*sat(Math.abs(this.v)/S.v*1.3);if(P.tEst<S.apoya*T){P.th=lle;P.tal=0;}else{P.th0=0;P.tal=P.tal===undefined?0:P.tal;P.tal+=(ob-P.tal)*(1-Math.exp(-dt*12));P.th=P.tal;}
        P.cu*=Math.exp(-dt*6);}
    }
    if(this.gM&&!this.sigue&&this.gT>=this.gM.sube&&this.gestoA&&this.libre(this.gM.k)){const M=this.gM,P=this.pat.find(p=>p.k===M.k),c=Math.cos(this.rumbo),s=Math.sin(this.rumbo),X=P.an.x+M.lado*P.s,Z=P.an.z-M.ade,q={x:this.x+X*c+Z*s,z:this.z-X*s+Z*c};this.gM=null;this.libra&&this.libra(P,q);this.manotazo(M.k,{alto:M.alto,sube:M.arriba-M.sube,fija:M.cae-M.arriba,cae:M.pega-M.cae,vel:60,queda:.6,blanco:()=>q,alPegar:P=>this.alGolpear&&this.alGolpear(P.pos,1.9)});}
    // --- cuerpo sobre los apoyos
    const c=Math.cos(this.rumbo),s=Math.sin(this.rumbo);let sx=0,sz=0,sc=0,sy=0,yD=0,yT=0,nD=0,nT=0;const L={};
    for(const P of this.pat){const dx=P.pos.x-this.x,dz=P.pos.z-this.z,X=dx*c-dz*s,Z=dx*s+dz*c,w=P.car+.02;P.X=X;P.Z=Z;sx+=(X-P.an.x)*w;sz+=(Z-P.nz)*w;sy+=(P.aire?lerp(P.de.y,P.a_.y,P.s_):P.pos.y)*1;sc+=w;const y=P.aire?lerp(P.de.y,P.a_.y,su2(P.s_)):P.pos.y;if(P.del){yD+=y;nD++;}else{yT+=y;nT++;}L[(P.del?"D":"T")+(P.s>0?"R":"L")]=P;}
    let cx=0,cz=0,cw=0;for(const P of this.pat){cx+=P.an.x*P.car;cz+=P.an.z*P.car;cw+=P.car;}cx/=cw||1;cz/=cw||1;const nq=this.pat.length;
    const vi=1-k,ru=(a,b)=>Math.sin(t*a+b)*.6+Math.sin(t*a*1.73+b*2.1)*.4,Q=D.quieta,ti=k=>this.tiro?this.tiro[k]||0:0; // tiro: tirón de un balazo, sin pasar por los resortes: con ellos el golpe tardaba 10 cuadros en verse
    const lado=R.lado.a(sx/sc*S.sigue+cx*S.carga+ru(.23,1)*Q.lado*vi+gg("lado"),dt)+ti("lado"),lar=R.lar.a(sz/sc*S.sigue*.6+cz*S.carga*.6+gg("lar"),dt)+ti("lar");
    const gy=R.suelo.a(sy/nq,dt),dD=L.DR&&L.DL?(L.DR.Z-L.DL.Z)-(L.DR.an.z-L.DL.an.z):0,dT=(L.TR.Z-L.TL.Z)-(L.TR.an.z-L.TL.an.z),aD=2*L.DR.an.x,aT=2*L.TR.an.x;
    const yaD=R.yaD.a(-Math.atan2(dD,aD)*S.gira,dt),yaT=R.yaT.a(-Math.atan2(dT,aT)*S.gira,dt),roD=R.roD.a((L.DL.car-L.DR.car)*S.rola*GR,dt),roT=R.roT.a((L.TL.car-L.TR.car)*S.rola*GR,dt); // lado sin apoyo: cae
    const pi=R.pit.a(Math.atan2(yD/nD-yT/nT,D.largo)*.85+gg("pit")*GR+ru(.19,3)*.4*GR*vi,dt)+ti("pit")*GR,ro=R.rol.a(-this.w*S.inclina+gg("rol")*GR,dt)+ti("rol")*GR,res=Math.sin(t*2*PI/Q.aire+Math.sin(t*.31)*.6);this.res=res;const ho=this.hon+=((this.sueno?1:0)-this.hon)*(1-Math.exp(-dt*.7)); // ho: dormida respira mucho más hondo
    let hi=-1e9,lo=1e9;for(const P of this.pat){const Y=P.aire?P.a_.y:P.pos.y;hi=Math.max(hi,Y);lo=Math.min(lo,Y);}const des=(hi-lo)*S.terreno; // suelo disparejo: se agacha para alcanzar
    const bob=-S.bote*Math.cos(this.fase*4*PI+S.boteF)*k*(this.anda?1:0),y=R.y.a(-S.agacha*k-des-(gg("agacha"))+bob+res*Q.sube*(1+ho*1.5),dt)-ti("agacha");
    const F=this.H,ra=F[0];ra.P.set(this.x,gy,this.z);ra.Q.setFromAxisAngle(u[0].set(0,1,0),this.rumbo);
    const qb=q[0].setFromEuler(this.e.set(pi,0,ro,"YXZ")).premultiply(ra.Q);u[2].set(lado,y-this.baja_()-Lv.baja,lar).applyQuaternion(ra.Q);this.cen=this.cen||new V();this.cen.set(this.x+u[2].x,gy+this.C.y+u[2].y,this.z+u[2].z);
    // cadera y pecho giran al revés, el lomo reparte
    const ca=F[this.N.cadera],qa=q[1].setFromEuler(this.e.set(0,yaT*.8,roT,"YXZ")),qp=q[2].setFromEuler(this.e.set(gg("pecho")*GR+res*Q.pecho*(1+ho*1.6)*GR,yaD*.7+(gg("tuerce")+ti("tuerce"))*GR,roD,"YXZ"));
    const ql=q[3].copy(qa).slerp(qp,.5);qa.premultiply(qb);qp.premultiply(qb);ql.premultiply(qb);
    ca.Q.copy(qa);ca.P.copy(ca.r).sub(this.C);ca.P.applyQuaternion(qb).add(this.cen);this._pon("lomo",ql);this._pon("pecho",qp);
    for(const e of D.omo||[]){const P=this.pat.find(p=>p.k===e.pata),fz=(P.Z-P.nz)/P.L;this._pon(e.h,q[4].setFromEuler(this.e.set(-fz*e.k,0,P.s*(1-P.car)*e.sube*GR,"YXZ")).premultiply(qp));}
    this._patas(dt,qb);this._cuello(dt,m,gg,qp,k,ru,vi);D.extra&&D.extra(this,dt,m,gg,k);
  }
  baja_(){return this.bajaX||0;}
  _alto(P){let a=Math.max(P.de.y,P.a_.y),b=a;for(let i=1;i<9;i++)b=Math.max(b,this.tapa(lerp(P.de.x,P.a_.x,i/9),lerp(P.de.z,P.a_.z,i/9)));const l=Math.hypot(P.de.x-P.a_.x,P.de.z-P.a_.z);return this.D.paso.alza*lerp(.45,1,sat(l/12))*(P.alza||1)+(b-a)*1.2;}
  // el lugar donde va a pisar, dentro de lo que la pata da cuando llegue (fa: s que faltan)
  _alcanza(P,fa,o){const c=Math.cos(this.rumbo),s=Math.sin(this.rumbo),h=P.h0.P,x=h.x-s*this.v*fa,z=h.z-c*this.v*fa,dx=o.x-x,dz=o.z-z,l=Math.hypot(dx,dz)||1,y=h.y-this.suelo(o.x,o.z)-P.piv,m=Math.sqrt(Math.max(9,P.L*P.L*.9-y*y));if(l>m){o.x=x+dx/l*m;o.z=z+dz/l*m;}}
  _pon(n,Q){const h=typeof n==="number"?this.H[n]:this.H[this.N[n]],p=this.H[h.pa];h.Q.copy(Q);h.P.copy(h.o).applyQuaternion(p.Q).add(p.P);return h;}
  _patas(dt,qb){
    const u=this.u,q=this.q,T=this.T,up=u[0].set(0,1,0),S=this.D.paso;let pide=-1e3;
    for(const P of this.pat){const pa=this.H[P.h0.pa];P.h0.P.copy(P.h0.o).applyQuaternion(pa.Q).add(pa.P);
      // orientación de la mano: suelo, rumbo y talón
      const qs=q[5].setFromUnitVectors(up,P.nor),qy=q[6].setFromAxisAngle(up,P.rum);P.qm=(P.qm||new T.Quaternion()).copy(qs).multiply(qy);P.qt=(P.qt||new T.Quaternion()).setFromAxisAngle(u[3].set(1,0,0),-P.th).premultiply(P.qm);
      P.mun.copy(P.wr);P.mun.y-=P.piv;P.mun.applyQuaternion(P.qt);u[4].set(0,P.piv,0).applyQuaternion(P.qm);P.mun.add(u[4]).add(P.pos);
      const d=P.mun.distanceTo(P.h0.P),ex=d-P.L*S.estira;if(P.man)P.falta=Math.max(0,d-P.L*.9995);else pide=Math.max(pide,ex*1.1-(P.aire?S.suelta*sua(P.s_/.2)*(1-sua((P.s_-.5)/.4)):0));P.falta=Math.max(0,d-P.L*.9995);}pide=Math.min(pide,(S.hunde||30)-(this.bajaX||0)); // hunde: lo más que se agacha para que una pata alcance; en las chicas de City Point, 30 era echarse de guata
    // si una pata no alcanza, baja el cuerpo entero (continuo: sin saltos)
    this.rB=this.rB||new Resorte(S.sube,1);const b=this.bajaX||0,su=.8,me=b+pide;this.bajaX=this.rB.a(me>0?me*me/(me+su):0,dt);if(this.bajaX<0)this.bajaX=0;
    for(const P of this.pat){
      const h=u[5].copy(P.h0.P),w=P.mun,ax=u[6].copy(w).sub(h);let d=ax.length();ax.divideScalar(d);const mx=P.L*.9995;if(d>mx)d=mx;const mi=Math.abs(P.a-P.b)+.5;if(d<mi)d=mi;
      // la rodilla acompaña a la pierna: el plano se inclina con ella en vez de quedar fijo, así el muslo no gira sobre sí mismo
      const po=u[7].copy(P.po);po.x+=P.s*(P.fuera||0)*(1-P.car);{const g=q[7].copy(qb).invert(),l=u[9].copy(ax).applyQuaternion(g);if(!P.ax0)P.ax0=new T.Vector3().copy(P.hm.r).sub(P.h0.r).normalize();po.applyQuaternion(q[8].setFromUnitVectors(P.ax0,l));}po.applyQuaternion(qb);po.addScaledVector(ax,-po.dot(ax)).normalize();const x=(P.a*P.a-P.b*P.b+d*d)/(2*d),y=Math.sqrt(Math.max(0,P.a*P.a-x*x));
      const r=P.rod.copy(h).addScaledVector(ax,x).addScaledVector(po,y);const no=u[9].crossVectors(ax,po).normalize();this._hueso(P.h0,u[8].copy(r).sub(h),no,P.m0);P.h1.P.copy(r);P.fin=(P.fin||new T.Vector3()).copy(h).addScaledVector(ax,d);this._hueso(P.h1,u[8].copy(P.fin).sub(r),no,P.m1);
      P.hm.P.copy(P.fin);P.hm.Q.copy(P.qt);
      if(P.hh){P.hh.P.copy(P.h0.P);P.hh.Q.copy(this.H[P.h0.pa].Q).slerp(P.h0.Q,.5);P.hc.P.copy(P.h1.P);P.hc.Q.copy(P.h0.Q).slerp(P.h1.Q,.5);} // la carne de la cadera y de la rodilla gira la mitad
      if(this.alta)P.junta=(P.junta||0)+((P.del&&P.a_.y>this.alta?1:0)-(P.junta||0))*(1-Math.exp(-dt*5)); // en la terraza no cabe la mano abierta: el pulgar se junta con los dedos
      if(!this.ciega)for(const D of P.dedos){ // cada dedo busca su propio suelo; en el aire cuelga y se abre
        let ob=0;if(!P.aire){u[9].copy(D.ti).applyQuaternion(P.qm).add(P.pos);ob=Math.max(-.5,Math.min(.5,-(this.suelo(u[9].x,u[9].z)-u[9].y)/D.l));if(this.tam&&this.tam.P===P){const f=(this.t-this.tam.t)*3.2-(5-D.q)*.55;if(f>0&&f<PI)ob-=Math.sin(f)*.30;}}
        D.x+=(ob-D.x)*(1-Math.exp(-dt*9));if(this.fija){const y=P.aire?0:u[9].copy(D.ti).applyQuaternion(P.qm).add(P.pos).y-this.suelo(u[9].x,u[9].z),g=D.ga||0,e=u[10].copy(D.un).applyQuaternion(D.F[2].Q).add(D.F[2].P),h=P.aire?0:this.suelo(e.x,e.z)-e.y,m=sat((y-1.2)/3)*(D.q===1?.5:.62);
          D.ga=h>.45?Math.max(0,g-dt*.5):h>0&&m>g?g:g+(m-g)*(1-Math.exp(-dt*4));} // afirmada en una cornisa, el dedo que queda en el aire se cierra hasta tocarla y la agarra
        const cu=P.cu*(D.q===1?.5:1)+(D.ga||0),pla=P.th*(D.q===1?.6:1); // -θ: el dedo sigue apoyado mientras la palma se levanta
        const c0=P.aire?lerp(pla,pla*.25,sua(P.s_/.3))*(P.s_<.5?1:1):pla,c1=P.aire&&P.s_>.6?lerp(pla*.25,pla,sua((P.s_-.6)/.3)):c0;
        // si la uña quedara bajo el suelo, el dedo entero sube lo que falta
        for(let v=0,su=0;v<4;v++){const q1=q[7].setFromAxisAngle(D.eje,D.x+cu-su),qa=q[8].setFromAxisAngle(u[10].set(1,0,0),c1),ab=q[9].setFromAxisAngle(up,-P.s*D.ab*Math.max(0,-P.cu)*.55+(P.junta?P.s*P.junta*(D.q===1?JUNTA[0]:D.q===2?JUNTA[1]:0):0));
          const a=this._pon(D.F[0].i??(D.F[0].i=this.N[D.F[0].n]),q[10].copy(P.hm.Q).multiply(qa).multiply(ab).multiply(q1)),q2=q[7].setFromAxisAngle(D.eje,cu*.9);
          const b=this._pon(D.F[1].i??(D.F[1].i=this.N[D.F[1].n]),q[10].copy(a.Q).multiply(q2)),e=this._pon(D.F[2].i??(D.F[2].i=this.N[D.F[2].n]),q[10].copy(b.Q).multiply(q2));
          if(!P.aire&&P.th<.01)break;const y=u[9].copy(D.un).applyQuaternion(e.Q).add(e.P),de=this.suelo(y.x,y.z)-y.y;if(de<=0)break;su+=Math.min(.6,de/D.lt*1.15);}
      }
    }
    // sin caminar, a veces tamborilea con una mano
    if(!this.anda&&!this.ciega){if(!this.tam){this.tamE=(this.tamE??5)-dt;if(this.tamE<0){const f=this.pat.filter(p=>p.del);this.tam={P:f[Math.floor(this.t*7.3)%f.length],t:this.t};}}else if(this.t-this.tam.t>2.2){this.tam=null;this.tamE=4+((this.t*3.7)%6);}}else this.tam=null;
  }
  // no: normal del plano en que dobla la pierna. Se usa esa y no la rodilla, porque cuando el muslo pasa por el eje de la rodilla el hueso se daba vuelta entero
  _hueso(h,dir,no,m0){const u=this.u,x=u[11].copy(dir).normalize(),z=u[13].copy(no).addScaledVector(x,-no.dot(x)).normalize(),y=u[12].crossVectors(z,x);this.m.makeBasis(x,y,z).multiply(m0);h.Q.setFromRotationMatrix(this.m);}
  _cuello(dt,m,gg,qp,k,ru,vi){
    const D=this.D,C=D.cabeza,R=this.R,u=this.u,q=this.q,n=this.cue.length;let ya=ru(C.vel||.17,5)*C.vaga*vi*GR,pi=ru(.21,2)*C.vaga*.35*vi*GR;const cab=this.H[this.N.cabeza];
    if(m.mira&&cab.P.lengthSq()>0){u[14].set(m.mira.x,m.mira.y,m.mira.z).sub(cab.P);const r=Math.atan2(-u[14].x,-u[14].z),d=vuelta(r-this.rumbo);const su=sat((2.6-Math.abs(d))/.6);ya=Math.max(-C.maxY,Math.min(C.maxY,d))*su+ya*.25;pi=Math.max(-C.maxP,Math.min(C.maxP,Math.atan2(u[14].y,Math.hypot(u[14].x,u[14].z))-C.base*GR))*su+pi*.3;}
    ya+=this.w*C.antes; // mira hacia donde va a doblar
    ya=R.cabY.a(ya+gg("cabY")*GR,dt);pi=R.cabP.a(pi+gg("cabP")*GR,dt);let gol=R.cabX.a(0,dt);{const L=(C.golpe||1.2)*(1-(C.golpeAbierta||0)*sat(R.boca.x));gol=L*Math.tanh(gol/L);}const cu=R.cue.a(gg("cuello")*GR+k*C.anda*GR+Math.cos(this.fase*4*PI+C.fase)*C.bote*GR*k,dt)+(this.tiro?this.tiro.cuello*GR:0),ro=R.cabR.a((gg("cabR")+ru(.13,7)*C.ladea*vi)*GR,dt)+(this.tiro?this.tiro.cabR*GR:0);
    let p=qp;for(let i=0;i<n;i++){const f=(i+1)/n,w=C.w[i];const r=q[4].setFromEuler(this.e.set(cu*C.c[i]-gol*.12,ya*w*.62,0,"YXZ"));const h=this._pon(this.cue[i],q[11].copy(p).multiply(r));p=h.Q;}
    // la cabeza se mantiene nivelada aunque el cuerpo se mueva
    const niv=q[4].setFromEuler(this.e.set(pi+gol*.35,this.rumbo+ya,ro,"YXZ"));q[12].copy(p).slerp(niv,C.nivel);
    // la nuca tiene tope: la cabeza no gira más de lo que el cuello aguanta
    if(C.nuca){const an=2*Math.acos(Math.min(1,Math.abs(p.dot(q[12])))),t0=C.nuca*.55;this.nu=an;if(an>t0){const w=(t0+(C.nuca-t0)*Math.tanh((an-t0)/(C.nuca-t0)))/an;q[12].copy(q[5].copy(p).slerp(q[12],w));}}
    this._pon("cabeza",q[12]);
    const bo=R.boca.a(gg("boca",C.boca+(this.res||0)*C.bocaR+k*C.bocaR)+this.hon*.11*(this.res||0),dt);if(D.boca)D.boca(this,bo,cab);
  }
  // --- seguir a la que manda
  // lo que cambia todo el rato: dónde va el cuerpo, hacia dónde mira y a dónde lleva las manos que tiene en el aire
  foto(){const r=x=>Math.round(x*100)/100,p=[],L=[];for(const k in this.post)if(this.post[k])p.push(k,r(this.post[k]));for(const P of this.pat)if(P.aire)L.push(P.i,r(P.a_.x),r(P.a_.z),r(P.man?P.rum:P.ra));
    return[r(this.x),r(this.z),Math.round(this.rumbo*1000)/1000,r(this.v),Math.round(this.w*1000)/1000,r(this.fase),(this.anda?1:0)|(this.clava?2:0),r(this.brio),this.ojo?[r(this.ojo.x),r(this.ojo.y),r(this.ojo.z)]:0,p,L];}
  // y una vez, al empezar a verla: cómo está cada mano
  completa(){const r=x=>Math.round(x*100)/100;return this.pat.map(P=>[r(P.pos.x),r(P.pos.y),r(P.pos.z),r(P.rum),P.aire?1:0,r(P.s_),r(P.dur),r(P.de.x),r(P.de.z),r(P.a_.x),r(P.a_.z),r(P.ra)]);}
  // f: una foto · ad: s que la imagen va adelantada (lo que demora la red)
  pon(f,ad=0){const[x,z,ru,v,w,fa,b,br,ojo,p,L]=f,ri=ru+w*ad*.5;this.F={x:x-Math.sin(ri)*v*ad,z:z-Math.cos(ri)*v*ad,r:ru+w*ad,v,w,fase:fa,anda:!!(b&1)};this.clava=!!(b&2);this.brio=br;this.ojo=ojo?{x:ojo[0],y:ojo[1],z:ojo[2]}:null;
    for(const k in this.post)if(k==="boca"||k==="reza")delete this.post[k];else this.post[k]=0;for(let i=0;i<p.length;i+=2)this.post[p[i]]=p[i+1];
    for(let i=0;i<L.length;i+=4){const P=this.pat[L[i]];P.sa={x:L[i+1],z:L[i+2],r:L[i+3]};if(!P.aire&&!P.man&&P.tEst>.6)this._parte(P,P.sa.x,P.sa.z,P.sa.r,1.6,0);} // se perdió el aviso de ese paso
  }
  _sigue(dt){const F=this.F;if(!F)return;const r=F.r+F.w*dt*.5;F.x-=Math.sin(r)*F.v*dt;F.z-=Math.cos(r)*F.v*dt;F.r+=F.w*dt;const k=1-Math.exp(-dt*3.5),e=1-Math.exp(-dt*9);this.v+=(F.v-this.v)*e;this.w+=(F.w-this.w)*e;this.x+=(F.x-this.x)*k;this.z+=(F.z-this.z)*k;this.rumbo+=vuelta(F.r-this.rumbo)*k;}
  _parte(P,x,z,r,dur,edad){P.aire=true;P.man=null;P.dur=dur;P.s_=Math.min(.9,edad/dur);P.de.copy(P.pos);P.rde=P.rum;P.th0=P.th;P.a_.set(x,0,z);P.a_.y=this._plano(x,z,P.nb);P.ra=r;P.sa={x,z,r};P.alto=this._alto(P);}
  arma(L){L.forEach((q,i)=>{const P=this.pat[i];P.man=null;P.pos.set(q[0],q[1],q[2]);P.rum=P.rde=q[3];P.aire=!!q[4];P.s_=q[5];P.dur=q[6]||1;P.de.set(q[7],this.suelo(q[7],q[8]),q[8]);P.a_.set(q[9],this.suelo(q[9],q[10]),q[10]);P.ra=q[11];P.sa={x:q[9],z:q[10],r:q[11]};this._plano(P.pos.x,P.pos.z,P.nb);P.nor.copy(P.nb);if(P.aire){P.alto=this._alto(P);if(P.s_>=1)P.s_=.5;}P.car=P.aire?0:1;});}
  // repite lo que hizo la que manda, hace "edad" segundos. a: lo mismo que se le pasó a avisa, ya en números (besEscribe)
  evento(n,a,edad){const P=this.pat[a[0]];
    if(n==="p")this._parte(P,a[1],a[2],a[3],a[4],edad);
    else if(n==="m"){if(P.man)P.man=null;P.sa={x:a[8],z:a[9],r:P.rum};this.manotazo(P.k,{sube:a[1],fija:a[2],cae:a[3],alto:a[4],queda:a[5],peso:a[6],vel:70,barre:a[7]?{T:a[7][0],antes:a[7][1],arco:!!a[7][2],hacia:()=>({x:P.pos.x+.01,z:P.pos.z})}:null,blanco:()=>P.sa,alPegar:(q,M)=>this.alPegar&&this.alPegar(q,M)});P.man.t=edad;}
    else if(n==="f"){P.sa={x:a[1],z:a[2],r:P.man?P.rum:P.ra};if(P.man&&P.man.et<2){P.a_.x=a[1];P.a_.z=a[2];P.a_.y=this._plano(a[1],a[2],P.nb);}}
    else if(n==="b"){const M=P.man;if(!M||!M.barre)return;const t=M.tb;M.barre.eje=a[5]?{x:a[5],z:a[6]}:null;if(M.et>=2){P.pos.x=a[1];P.pos.z=a[2];this._barreA(P,M,{x:a[3],z:a[4]});M.tb=t||0;}else M.barre.hacia=()=>({x:a[3],z:a[4]});}
    else if(n==="s")this.suelta();else if(n==="g")this.golpe(a[0]);else if(n==="u")this._pulso(this.R[a[0]],a[1],a[2]);else if(n==="q")this.gesto(a[0]);}
  // --- pelo, crin y mortaja: cadenas con peso propio, chocan con las patas y el suelo
  _cadena(c){const V=this.T.Vector3,H=c.map(n=>this._r(n)),n=H.length,l=[],pa=this.H[H[0].pa],u=H[n-1].r.clone().sub(H[n-2].r);const p=H.map(h=>h.r.clone());p.push(H[n-1].r.clone().add(u));for(let i=0;i<n;i++)l.push(p[i].distanceTo(p[i+1]));
    return{H,pa,l,x:p.map(()=>new V()),a:p.map(()=>new V()),d:H.map((h,i)=>p[i+1].clone().sub(p[i]).normalize()),n,w:(H[0].r.x+H[0].r.z)*.022,aire:c[0].startsWith("pelo")?PELO.aire:PELO.resto,r:c[0].startsWith("velo")?1.5:c[0].startsWith("pelo")?.9:.6,pelo:c[0].startsWith("pelo"),cab:/^(pelo|crin)/.test(c[0]),fu:new V(Math.sign(H[0].r.x),0,0),ti:c[0].startsWith("pelo")?.0016:.003,ri:c[0].startsWith("velo")?.05:c[0].startsWith("pelo")?.05:.09,rz:new V()};}
  // saca un punto de la cabeza hacia el costado que le quede más cerca, con aire para el grosor del mechón
  _cara(x,cara){const v=this.u[17];for(const{k,h,o,q,d}of cara){if(x.distanceToSquared(o)>d)continue;v.copy(x).sub(h.P).applyQuaternion(q).add(h.r);const X=v.x-k.x,Z=v.z-k.z,r=Math.hypot(X,Z)||1e-3,R=besRadio(k,X,v.y,Z);if(R<.1||r>=R+PELO.cara)continue;const e=(R+PELO.cara-r)/r;v.x+=X*e;v.z+=Z*e;x.copy(v.sub(h.r).applyQuaternion(h.Q).add(h.P));}}
  _cadenas(dt,nueva){
    const u=this.u,q=this.q,h=1/60;this.resto=nueva?0:Math.min(this.resto+dt,.1);const N=Math.floor(this.resto/h+1e-6);this.resto-=N*h;
    const cap=[];for(const P of this.pat){cap.push([P.h0.P,P.h1.P,P.r0||2.0,1.4],[P.h1.P,P.hm.P,1.4,1.2]);}const cara=(this.D.cara||[]).map(k=>{const h=this._r(k.h);return{k,h,o:u[17].set(k.x,k.y+k.a/2,k.z).sub(h.r).applyQuaternion(h.Q).add(h.P).clone(),q:h.Q.clone().conjugate(),d:(k.a/2+1)**2+(k.max+1)**2};}); // el pelo además resbala por la cara: su forma está en bestias-cara.js
    for(const c of this.cad){const rz=u[14].copy(c.H[0].o).applyQuaternion(c.pa.Q).add(c.pa.P);
      if(nueva||c.rz.distanceToSquared(rz)>900){c.x[0].copy(rz);for(let i=0;i<c.n;i++)c.x[i+1].copy(c.d[i]).applyQuaternion(c.pa.Q).multiplyScalar(c.l[i]).add(c.x[i]);c.x.forEach((x,i)=>c.a[i].copy(x));c.rz.copy(rz);if(nueva){for(let k=0;k<1;k++);}}
      const r0=u[15].copy(c.rz);for(let k=1;k<=N;k++){c.x[0].lerpVectors(r0,rz,k/N);const{x:vx,z:vz}=viento(this.t+k*h,c.w,u[20]);
        for(let i=1;i<=c.n;i++){const x=c.x[i],a=c.a[i],dm=c.pelo?.986:.988,av=c.aire*(.6+.8*i/c.n)*h*h; // abajo pesa menos: se curva hacia donde sopla
          const dx=(x.x-a.x)*dm,dy=(x.y-a.y)*dm,dz=(x.z-a.z)*dm;a.copy(x);x.x+=dx+vx*av;x.y+=dy-9.8*(this.pesa||(c.pelo?PELO.peso:1))*h*h;x.z+=dz+vz*av;
          u[16].copy(c.d[i-1]).applyQuaternion(c.pa.Q).multiplyScalar(c.l[i-1]).add(c.x[i-1]);x.lerp(u[16],c.ti/i); // apenas: si tira más, la raíz queda clavada y el viento solo mueve las puntas
          if(!c.pelo&&c.fu.x){u[21].copy(c.fu).applyQuaternion(c.pa.Q);const e=u[18].subVectors(x,u[16]).dot(u[21]);if(e<0)x.addScaledVector(u[21],-e*.35);}} // el que cuelga de un costado no se mete en el cuerpo
        // largo y rigidez: cada corrección se reparte entre los dos puntos. Si la paga solo el de abajo, la cadena gana energía y las puntas latiguean
        for(let it=0;it<8;it++){
          if(it===2||it===7)for(let i=1;i<=c.n;i++){const x=c.x[i];if(c.cab)this._cara(x,cara);for(const[A,B,ra,rb]of cap){const e=u[17].subVectors(B,A),L=e.lengthSq(),f=sat(u[18].subVectors(x,A).dot(e)/L),R=lerp(ra,rb,f)+c.r;u[18].copy(A).addScaledVector(e,f);u[19].subVectors(x,u[18]);const d=u[19].length();if(d<R&&d>1e-4)x.addScaledVector(u[19],(R-d)/d*.6);}
            const g=this.suelo(x.x,x.z)+.35;if(x.y<g){x.y=g;c.a[i].x+=(x.x-c.a[i].x)*.3;c.a[i].z+=(x.z-c.a[i].z)*.3;}}
          for(let i=2;i<=c.n;i++){const o=c.x[i-2],x=c.x[i],m=c.l[i-2]+c.l[i-1],d=u[18].subVectors(x,o).length()||1;let k=0;if(d<m*.96)k=(m*.96-d)/d+(m*.04)/d*c.ri;else if(d<m)k=(m-d)/d*c.ri;if(k){if(i>2){o.addScaledVector(u[18],-k*.5);x.addScaledVector(u[18],k*.5);}else x.addScaledVector(u[18],k);}}
          for(let i=1;i<=c.n;i++){const p=c.x[i-1],x=c.x[i],d=u[18].subVectors(x,p).length()||1,k=(c.l[i-1]-d)/d;if(i>1){p.addScaledVector(u[18],-k*.5);x.addScaledVector(u[18],k*.5);}else x.addScaledVector(u[18],k);}
        }
        // lo que falte de largo lo paga el de abajo, y al de arriba se le descuenta de la velocidad
        for(let i=1;i<=c.n;i++){const p=c.x[i-1],x=c.x[i],d=u[18].subVectors(x,p).length()||1,k=c.l[i-1]/d-1;x.addScaledVector(u[18],k);if(i>1)c.a[i-1].addScaledVector(u[18],k*.9);}
        // ningún choque lanza un mechón: tope de avance por paso, y el tope también frena el envión
        for(let i=1;i<=c.n;i++){const x=c.x[i],o=c.a[i],d=u[18].subVectors(x,o).length(),tp=(.62+.02*i)*(this.pesa||1);if(d>tp)x.copy(o).addScaledVector(u[18],tp/d);if(d>.45*(this.pesa||1))o.lerp(x,.5);}
      }
      c.rz.copy(rz);if(!N){/* entre pasos la raíz igual sigue al cuerpo */}c.x[0].copy(rz);
      let base=c.pa;for(let i=0;i<c.n;i++){const d=u[17].subVectors(c.x[i+1],c.x[i]).normalize(),r=u[18].copy(c.d[i]).applyQuaternion(c.pa.Q),H=c.H[i];H.Q.setFromUnitVectors(r,d).multiply(c.pa.Q);H.P.copy(H.o).applyQuaternion(this.H[H.pa].Q).add(this.H[H.pa].P);}
    }
  }
  _escribe(){const q=this.q[13];for(const h of this.H){if(h.pa<0){h.b.position.copy(h.P);h.b.quaternion.copy(h.Q);continue;}const p=this.H[h.pa];q.copy(p.Q).conjugate();h.b.quaternion.copy(q).multiply(h.Q);if(h.pa===0||h.suelto)h.b.position.copy(h.P).sub(p.P).applyQuaternion(q);}}
}
G.Bestia=Bestia;G.BESTIA_M={sat,sua,su2,lerp,Resorte,GR};
})(typeof window!=="undefined"?window:globalThis);
