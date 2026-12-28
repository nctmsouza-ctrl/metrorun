/* Metrorunners · js/juego/pesadillas-cortina-vista.js — el cuerpo de La Cortina. No camina, así que no usa el motor de las bestias: flota, y todo lo que cuelga de ella pesa de verdad.
     velo      una tela de 15 x 6 puntos que se simula entera (inercia, peso, choque con su cuerpo, el piso y los muros). Las puntas van en sus manos; el borde de arriba sigue una curva entre ellas
     hebras    de la cintura para abajo: ocho tiras de piel que llegan tarde a todo lo que hace
     brazos    cada mano va donde pide la postura, con resorte; el codo se acomoda solo
   Las reglas (pesadillas-cortina.js) dicen qué hace; acá se decide cómo se ve. Modelo: tools/blender/pesadillas/citypoint (LC, EH y hace_l). En metros, frente hacia -z. Solo navegador.
   Script clásico: va después de pesadillas-ovillo-vista.js. */
"use strict";
{
const{arma,piel,sacude,tieso}=PLI_,{sat,sua,su2,lerp,Resorte}=BESTIA_M,V3=THREE.Vector3,Qt=THREE.Quaternion,PI=Math.PI;
const NC=15,NR=6,NP=NC*NR,EY=new V3(0,1,0),[_a,_b,_c,_d,_e,_f]=Array.from({length:6},()=>new V3()),[_p,_q,_r]=Array.from({length:3},()=>new Qt()),_m=new THREE.Matrix4(),_eu=new THREE.Euler();
// postura · manos: [derecha, izquierda] y cada una [afuera, arriba, atrás] desde el eje del cuerpo (m) · aro: [ancho, fondo] de la curva de arriba, por la del modelo · baja: cuánto se baja esa curva · vu: giro en el aire
const O0={pit:0,sube:0,ade:0,lado:0,rol:0,tuerce:0,cue:0,cab:0,ladea:0,manos:null,rap:6,aro:[0.68,0.85],baja:0.2,vu:0,tie:0,junta:0,suelto:0,alto:0};
const base=(o,x,y)=>{_e.copy(y).normalize();_d.copy(x).addScaledVector(_e,-x.dot(_e)).normalize();return o.setFromRotationMatrix(_m.makeBasis(_d,_e,_f.crossVectors(_d,_e)));};
class CorCuerpo{
  constructor(huesos,H,o){
    this.N={};this.H=H.map(([n,p,x],i)=>{this.N[n]=i;return{n,b:huesos[n],pa:p?this.N[p]:-1,r:new V3(...x),o:new V3(),P:new V3(),Q:new Qt()};});for(const h of this.H)h.o.copy(h.r).sub(h.pa>=0?this.H[h.pa].r:h.r);
    Object.assign(this,{x:o.x,z:o.z,ru:o.rumbo,rumbo:o.rumbo,suelo:o.suelo,t:Math.random()*9,o:{...O0},vx:0,vz:0,mira:null,yaw:0,pic:0,vuA:0,cab:this._r("cabeza"),pecho:this._r("pecho"),cad:this._r("cadera")});
    this.R={};for(const[k,w,z]of[["pit",7,0.7],["sube",6,0.8],["ade",7,0.75],["lado",7,0.75],["rol",6,0.6],["tuerce",8,0.75],["cue",8,0.6],["cab",8,0.6],["ladea",3,0.7],["ax",7,0.8],["az",7,0.8],["baja",7,0.8],["iy",4,0.6],["ip",4,0.45],["ir",4,0.45],["junta",9,0.9]])this.R[k]=new Resorte(w,z);this.R.ax.x=0.62;this.R.az.x=0.8;this.R.baja.x=0.2;
    this.br=["R","L"].map((l,i)=>{const k=l+"D",s=i?-1:1,h0=this._r(k+"0"),h1=this._r(k+"1"),hm=this._r(k+"m"),a=h0.r.distanceTo(h1.r),b=h1.r.distanceTo(hm.r),ax=hm.r.clone().sub(h0.r).normalize(),po=h1.r.clone().sub(h0.r);po.addScaledVector(ax,-po.dot(ax)).normalize();
      const no=ax.clone().cross(po).normalize(),ba=u=>new THREE.Matrix4().makeBasis(u,no.clone().cross(u).normalize(),no).transpose(),de=[];for(let q=1;q<=5;q++)for(let f=1;f<=3;f++)de.push(this._r(k+"d"+q+f));
      return{s,h0,h1,hm,hh:this._r(k+"h"),hc:this._r(k+"c"),om:this._r("omo"+l),de,a,b,L:a+b,ax,po,m0:ba(h1.r.clone().sub(h0.r).normalize()),m1:ba(hm.r.clone().sub(h1.r).normalize()),x:hm.r.clone(),v:new V3(),g:new V3()};});
    // hebras: tres puntos que cuelgan de cada una
    this.he=Array.from({length:8},(_,i)=>{const h=[0,1,2].map(q=>this._r(`b${i}_${q}`)),pu=h[2].r.clone().add(h[2].r.clone().sub(h[1].r).setY(0).multiplyScalar(2)).setY(0.03),R=[h[0].r,h[1].r,h[2].r,pu];return{h,R,l:[0,1,2].map(q=>R[q].distanceTo(R[q+1])),d:[0,1,2].map(q=>R[q+1].clone().sub(R[q]).normalize()),p:R.map(r=>r.clone()),q:R.map(r=>r.clone())};});
    // velo
    this.ve=[];for(let i=0;i<NC;i++)for(let q=0;q<NR;q++){const h=this._r(`v${i}_${q}`);h.suelto=true;this.ve.push(h);}
    this.p=new Float64Array(NP*3);this.q=new Float64Array(NP*3);
    const R=this.ve.map(h=>h.r),d=(a,b)=>R[a].distanceTo(R[b]),L=this.U=[];
    for(let i=0;i<NC;i++)for(let q=0;q<NR;q++){const a=i*NR+q;
      if(i<NC-1)L.push([a,a+NR,d(a,a+NR),0.32,1.22]);if(q<NR-1&&i<NC-1){L.push([a,a+NR+1,d(a,a+NR+1),0.7,1.2]);L.push([a+1,a+NR,d(a+1,a+NR),0.7,1.2]);}
      if(i<NC-2)L.push([a,a+2*NR,d(a,a+2*NR),0.38,3]);if(q<NR-2)L.push([a,a+2,d(a,a+2),0.55,3]);}
    for(let q=0;q<NR-1;q++)for(let i=0;i<NC;i++){const a=i*NR+q;L.push([a,a+1,d(a,a+1),0.97,1.02]);}
    this.vb=this.ve.map((h,a)=>{const i=a/NR|0,q=a%NR,x=R[Math.min(NC-1,i+1)*NR+q].clone().sub(R[Math.max(0,i-1)*NR+q]),y=R[i*NR+Math.max(0,q-1)].clone().sub(R[i*NR+Math.min(NR-1,q+1)]);return base(new Qt(),x,y).invert();});
    this.cu=this.br.map((b,i)=>this.ve[i?(NC-1)*NR:0].r.clone().sub(b.hm.r)); // dónde agarra cada mano
    this.nace=true;
  }
  _r(n){return this.H[this.N[n]];}
  _pon(h,Q){const p=this.H[h.pa];h.P.copy(h.o).applyQuaternion(p.Q).add(p.P);h.Q.copy(Q);return h;}
  empuja(t){const R=this.R;R.iy.v-=(t.y||0);R.ip.v+=(t.pit||0);R.ir.v+=(t.lado||0);}
  mueve(dt,m){
    if(!(dt>0))return;this.t+=dt;const O=this.o,R=this.R,t=this.t,r=k=>R[k].a(O[k],dt),r0=(k)=>R[k].a(0,dt);
    const G=this.tiro,GP=Math.PI/180,pit=r("pit")+r0("ip")-(G?G.pit*GP:0),sube=r("sube")+r0("iy")-(G?G.agacha/40:0),ade=r("ade")-(G?G.lar/40:0),lado=r("lado")+(G?G.lado/40:0),rol=r("rol")+r0("ir")+(G?G.rol*GP:0),tu=r("tuerce")+(G?G.tuerce*GP:0),cue=r("cue")+(G?G.cuello*GP:0),cab=r("cab"),lad=r("ladea")+(G?G.cabR*GP:0),aro=[R.ax.a(O.aro[0],dt),R.az.a(O.aro[1],dt)],baja=r("baja");
    this.rumbo=this.ru+O.vu;const wr=giroCorto(this.rumbo-(this.ruA??this.rumbo))/dt;this.ruA=this.rumbo;
    const y0=this.suelo(this.x,this.z),fl=0.075+0.035*Math.sin(t*1.25)+sube,co=Math.cos(this.rumbo),si=Math.sin(this.rumbo),al=(x,y,z,o)=>o.set(x*co+z*si,y,-x*si+z*co);
    const ra=this.H[0],yaw=ra.Q.setFromAxisAngle(EY,this.rumbo);al(lado+0.02*Math.sin(t*0.9),y0,-ade,ra.P);ra.P.x+=this.x;ra.P.z+=this.z;
    // espalda: se dobla repartida, y respira
    const re=Math.sin(t*1.7),tb=O.tie?Math.sin(t*41)*0.012*O.tie:0,do_=(p,y,z)=>_q.setFromEuler(_eu.set(-p,y,z,"YXZ")).premultiply(yaw);
    this._pon(this.cad,do_(pit*0.28,tu*0.2,rol*0.35)).P.y+=fl;this._pon(this._r("lomo"),do_(pit*0.62,tu*0.55,rol*0.7));const pe=this._pon(this.pecho,do_(pit+0.018*re+tb,tu,rol));
    this._pon(this._r("luz"),pe.Q);
    // cabeza: mira a su presa con todo el cuello
    let my=0,mp=0;const c=this.cab;if(this.mira&&c.P.lengthSq()>0){const dx=this.mira.x-c.P.x,dy=this.mira.y-c.P.y,dz=this.mira.z-c.P.z;my=clamp(giroCorto(Math.atan2(-dx,-dz)-this.rumbo),-1.15,1.15);mp=clamp(Math.atan2(dy,Math.hypot(dx,dz)),-0.6,0.4);if(Math.abs(wr)>4)my=clamp(my,-0.7,0.7);}
    const kk=1-Math.exp(-dt*5);this.yaw+=(my-this.yaw)*kk;this.pic+=(mp-this.pic)*kk;
    const cu=(f,p,z)=>_q.setFromEuler(_eu.set(-pit*(1-f)+this.pic*f-cue*p-cab*f+tb*2*f,tu*(1-f)+this.yaw*f,rol*(1-f)+(lad+0.05*Math.sin(t*0.7))*f,"YXZ")).premultiply(yaw);
    this._pon(this._r("cuello0"),cu(0.3,0.6));this._pon(this._r("cuello1"),cu(0.65,1));this._pon(c,cu(1,0));
    // brazos
    for(const B of this.br){const M=O.manos&&O.manos[B.s>0?0:1],w=O.rap;if(M)_a.set(B.s*M[0]+0.012*Math.sin(t*1.9+B.s),M[1]+0.012*Math.sin(t*1.5+B.s*2),M[2]);else _a.copy(B.hm.r);
      B.v.addScaledVector(_b.subVectors(_a,B.x),w*w*dt).multiplyScalar(Math.exp(-1.5*w*dt));B.x.addScaledVector(B.v,dt);
      this._pon(B.om,_p.copy(pe.Q));_c.copy(B.h0.o).applyQuaternion(B.om.Q).add(B.om.P);al(B.x.x,B.x.y+fl-0.075,B.x.z,_a);_a.x+=ra.P.x;_a.z+=ra.P.z;_a.y+=y0;
      const y=Math.min(_a.y,y0+2.86);_a.y=y;const ax=_b.subVectors(_a,_c);let d=ax.length()||1;ax.divideScalar(d);d=Math.min(d,B.L*0.997);d=Math.max(d,0.16);
      // el codo: como está esculpido si la mano va arriba; hacia afuera y abajo si va al frente
      const ar=sua((ax.y+0.1)/0.7);_d.set(B.s*0.06,-0.98,-0.1).applyQuaternion(pe.Q);_e.copy(B.po).applyQuaternion(pe.Q);const po=_d.lerp(_e,ar);po.addScaledVector(ax,-po.dot(ax)).normalize();
      const x=(B.a*B.a-B.b*B.b+d*d)/(2*d),h=Math.sqrt(Math.max(0,B.a*B.a-x*x)),no=_e.crossVectors(ax,po).normalize();B.h0.P.copy(_c);B.h1.P.copy(_c).addScaledVector(ax,x).addScaledVector(po,h);B.hm.P.copy(_c).addScaledVector(ax,d);
      const hu=(H,u,m0)=>{_f.copy(u).normalize();_a.crossVectors(no,_f);H.Q.setFromRotationMatrix(_m.makeBasis(_f,_a,no).multiply(m0));};hu(B.h0,_c.subVectors(B.h1.P,B.h0.P),B.m0);hu(B.h1,_c.subVectors(B.hm.P,B.h1.P),B.m1);
      B.hm.Q.copy(B.h1.Q);B.hh.P.copy(B.h0.P);B.hh.Q.copy(B.om.Q).slerp(B.h0.Q,0.5);B.hc.P.copy(B.h1.P);B.hc.Q.copy(B.h0.Q).slerp(B.h1.Q,0.5);for(const f of B.de)this._pon(f,B.hm.Q);
      B.g.copy(this.cu[B.s>0?0:1]).applyQuaternion(B.hm.Q).add(B.hm.P);}
    // el borde de arriba: la curva del modelo, estrechada y llevada por las manos
    const T=this.T||(this.T=Array.from({length:NC},()=>new V3()));for(let i=0;i<NC;i++){const v=this.ve[i*NR].r;al(v.x*aro[0],v.y-baja+fl-0.075,v.z>0?v.z*aro[1]:v.z*aro[1],T[i]);T[i].x+=ra.P.x;T[i].z+=ra.P.z;T[i].y+=y0;}
    const dR=_a.subVectors(this.br[0].g,T[0]),dL=_b.subVectors(this.br[1].g,T[NC-1]);for(let i=0;i<NC;i++){const u=i/(NC-1),a=Math.pow(sat(1-u*1.9),1.15),b=Math.pow(sat(1-(1-u)*1.9),1.15);T[i].addScaledVector(dR,a).addScaledVector(dL,b);}
    // para tirarlo junta toda la tela entre las dos manos
    const ju=this.R.junta.a(O.junta,dt);if(ju>0.01)for(let i=0;i<NC;i++){const u=i/(NC-1);_c.copy(this.br[0].g).lerp(this.br[1].g,u);_c.y-=0.10*Math.sin(PI*u);T[i].lerp(_c,Math.min(1,ju));}
    if(this.nace||Math.hypot(this.x-this.xA,this.z-this.zA)>1.6){this.nace=false;this._posa(T,y0,al,ra,aro);}if(this.xA!==undefined){const k=1-Math.exp(-dt*9);this.vx+=(clamp((this.x-this.xA)/dt,-12,12)-this.vx)*k;this.vz+=(clamp((this.z-this.zA)/dt,-12,12)-this.vz)*k;}this.xA=this.x;this.zA=this.z;
    let q=Math.min(dt,0.1);const n=Math.max(1,Math.ceil(q/(1/75)));for(let i=1;i<=n;i++)this._tela(q/n,T,i/n,y0,pe);
    this._huesos();this._hebras(Math.min(dt,0.05),y0,al,ra);this.Ta=this.Ta||T.map(v=>v.clone());T.forEach((v,i)=>this.Ta[i].copy(v));
    if(this.pinta)this.pinta();
  }
  // tela colgando quieta bajo su borde
  _posa(T,y0,al,ra,aro){for(let i=0;i<NC;i++)for(let q=0;q<NR;q++){const a=(i*NR+q)*3,r=this.ve[i*NR+q].r,s=this.ve[i*NR].r;al((r.x-s.x)*aro[0],0,(r.z-s.z)*aro[1],_c);this.p[a]=T[i].x+_c.x;this.p[a+1]=Math.max(y0+0.02,T[i].y-(s.y-r.y));this.p[a+2]=T[i].z+_c.z;}this.q.set(this.p);this.Ta=T.map(v=>v.clone());}
  _tela(h,T,f,y0,pe){
    const p=this.p,q=this.q,O=this.o,A=this.Ta,ar=Math.exp(-h*(O.suelto?0.7:1.7)),ai=(1-ar)*h*0.72,ax=this.vx*ai,az=this.vz*ai,t=this.t,cx=Math.cos(t*0.6)*0.25,cz=Math.sin(t*0.47)*0.25;
    for(let a=0;a<NP;a++){const o=a*3,vx=(p[o]-q[o])*ar,vy=(p[o+1]-q[o+1])*(O.suelto?Math.exp(-h*9):ar),vz=(p[o+2]-q[o+2])*ar;q[o]=p[o];q[o+1]=p[o+1];q[o+2]=p[o+2];const w=Math.sin(t*1.9+(a/NR|0)*0.8+a%NR*0.5);if(O.suelto){const k=a%NR/(NR-1),dx=p[o]-this.x,dz=p[o+2]-this.z,d=Math.hypot(dx,dz)||1,g=70*O.suelto*k*h*h;p[o]+=dx/d*g;p[o+2]+=dz/d*g;if(O.alto)p[o+1]+=(clamp((y0+O.alto-p[o+1])*150*k,-90,90)+7.6)*h*h;}p[o]+=vx+ax+(cx+w*0.3)*h*h;p[o+1]+=vy-7.6*h*h;p[o+2]+=vz+az+(cz+w*0.24)*h*h;}
    const top=k=>{for(let i=0;i<NC;i++){const o=i*NR*3,s=i===0||i===NC-1?1:k,B=A[i],D=T[i];p[o]+=(lerp(B.x,D.x,f)-p[o])*s;p[o+1]+=(lerp(B.y,D.y,f)-p[o+1])*s;p[o+2]+=(lerp(B.z,D.z,f)-p[o+2])*s;}};top(0.6);
    // con qué choca: cuello, tronco y hebras (se ensanchan hacia abajo), y la cabeza
    const S=this.S||(this.S=[]);const c0=this.H[0].P,ca=this.cad.P,pc=pe.P,cb=this.cab.P;S[0]=[c0.x,y0+0.05,c0.z,ca.x,ca.y,ca.z,0.33,0.19];S[1]=[ca.x,ca.y,ca.z,pc.x,pc.y+0.1,pc.z,0.19,0.23];S[2]=[pc.x,pc.y+0.18,pc.z,cb.x,cb.y+0.08,cb.z,0.12,0.15];let n=3;
    for(const B of this.br)S[n++]=[B.h0.P.x,B.h0.P.y,B.h0.P.z,B.h1.P.x,B.h1.P.y,B.h1.P.z,0.085,0.07];
    for(let v=0;v<7;v++){
      for(const[a,b,l,mi,ma]of this.U){const i=a*3,j=b*3,x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6,L=d<l*mi?l*mi:d>l*ma?l*ma:0;if(!L)continue;const pa=a%NR===0,pb=b%NR===0,wa=pa?0.12:1,wb=pb?0.12:1,g=(d-L)/d/(wa+wb);p[i]+=x*g*wa;p[i+1]+=y*g*wa;p[i+2]+=z*g*wa;p[j]-=x*g*wb;p[j+1]-=y*g*wb;p[j+2]-=z*g*wb;}
      if(v%2===0)for(let a=0;a<NP;a++)this._choca(a*3,S,y0,a%NR===0);
      top(v===6?0.5:0.25);
    }
    for(let a=0;a<NP;a++){const o=a*3;if(a%NR&&pointInBox(p[o],p[o+1]+0.05,p[o+2],0.07)){if(!pointInBox(p[o],p[o+1]+0.05,q[o+2],0.07))p[o+2]=q[o+2];else if(!pointInBox(q[o],p[o+1]+0.05,p[o+2],0.07))p[o]=q[o];else{p[o]=q[o];p[o+2]=q[o+2];}}}
  }
  _choca(o,S,y0,al){
    const p=this.p;for(const[x0,y,z0,x1,y1,z1,ra,rb]of S){const dx=x1-x0,dy=y1-y,dz=z1-z0,u=clamp(((p[o]-x0)*dx+(p[o+1]-y)*dy+(p[o+2]-z0)*dz)/(dx*dx+dy*dy+dz*dz||1),0,1),r=ra+(rb-ra)*u,a=p[o]-x0-dx*u,b=p[o+1]-y-dy*u,c=p[o+2]-z0-dz*u,d2=a*a+b*b+c*c;if(d2>=r*r)continue;const d=Math.sqrt(d2)||1e-4,k=(r-d)/d;p[o]+=a*k;p[o+1]+=al?0:b*k;p[o+2]+=c*k;}
    const s=y0+0.05;if(p[o+1]<s){p[o+1]=s;this.q[o]+=(p[o]-this.q[o])*0.06;this.q[o+2]+=(p[o+2]-this.q[o+2])*0.06;}
  }
  _huesos(){
    const p=this.p,V=(i,q,o)=>{const a=(i*NR+q)*3;return o.set(p[a],p[a+1],p[a+2]);};
    for(let i=0;i<NC;i++)for(let q=0;q<NR;q++){const h=this.ve[i*NR+q];V(i,q,h.P);V(Math.min(NC-1,i+1),q,_a).sub(V(Math.max(0,i-1),q,_b));V(i,Math.max(0,q-1),_b).sub(V(i,Math.min(NR-1,q+1),_c));h.Q.copy(base(_q,_a,_b)).multiply(this.vb[i*NR+q]);}
  }
  _hebras(dt,y0,al,ra){
    const n=Math.max(1,Math.ceil(dt*75)),h=dt/n,Q=ra.Q,qc=this.cad.Q;
    for(const H of this.he){const{p,q,R,l}=H;_a.copy(H.h[0].o).applyQuaternion(qc).add(this.cad.P);if(!H.ya||p[0].distanceTo(_a)>1.2){H.ya=1;for(let i=0;i<4;i++){p[i].copy(R[i]).sub(R[0]).applyQuaternion(Q).add(_a);q[i].copy(p[i]);}}
      for(let s=0;s<n;s++){p[0].copy(_a);for(let i=1;i<4;i++){_b.subVectors(p[i],q[i]).multiplyScalar(Math.exp(-h*2.6));q[i].copy(p[i]);p[i].add(_b);p[i].y-=5*h*h;_c.copy(R[i]).sub(R[0]).applyQuaternion(Q).add(_a);_c.x+=0.02*Math.sin(this.t*1.4+R[i].x*20+i);p[i].lerp(_c,1-Math.exp(-h*(9-2.1*i)));}
        for(let v=0;v<3;v++)for(let i=1;i<4;i++){_b.subVectors(p[i],p[i-1]);const d=_b.length()||1;p[i].copy(p[i-1]).addScaledVector(_b,l[i-1]/d);if(p[i].y<y0+0.02)p[i].y=y0+0.02;}}
      for(let i=0;i<3;i++){const b=H.h[i];b.suelto=true;b.P.copy(p[i]);_b.subVectors(p[i+1],p[i]).normalize().applyQuaternion(_p.copy(Q).invert());b.Q.setFromUnitVectors(H.d[i],_b).premultiply(Q);}}
  }
}
/* ---- el velo deja pasar la luz ---- por detrás se le ve la silueta, y en el pecho la luz encendida. Los puntos del cuerpo salen de sus propios huesos, así sirve para varias a la vez */
function viste(mt){
  piel(mt);const antes=mt.onBeforeCompile,V=PESV.L.cortina;mt.onBeforeCompile=sh=>{antes(sh);
    const g=k=>(+k).toFixed(4),en=(h,o)=>{const i=V.nom.indexOf(h),p=V.ori[h];return`(pesHueso(${i}.)*vec4(${g(p[0]+(o?.[0]||0))},${g(p[1]+(o?.[1]||0))},${g(p[2]+(o?.[2]||0))},1.)).xyz`;};
    const va="varying vec3 corP,corA,corB,corC;varying vec4 corL;\n";
    sh.vertexShader=va+sh.vertexShader.replace("#include <project_vertex>",`corA=${en("raiz")};corB=${en("cadera")};corC=${en("ca",[0,0.12,-0.05])};corL=vec4(${en("luz")},length(pesHueso(${V.nom.indexOf("luz")}.)[0].xyz));
// el ruedo que arrastra queda sobre el piso, no debajo
if(uv.x>.5&&uv.y>.5&&corL.w>.01){float h=transformed.y-corA.y;if(h<.045)transformed.y=corA.y+.012+.033*exp((h-.045)*22.);}corP=transformed;
#include <project_vertex>`);
    sh.fragmentShader=va+sh.fragmentShader
      .replace("#include <lights_physical_pars_fragment>",`#include <lights_physical_pars_fragment>
float corV=0.;
void corDirecta(const in IncidentLight l,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 c,const in PhysicalMaterial m,inout ReflectedLight r){RE_Direct_Physical(l,p,n,v,c,m,r);if(corV>.5){float d=dot(n,l.direction);r.directDiffuse+=l.color*BRDF_Lambert(m.diffuseColor)*(.24*saturate(.55-d*.8))*vec3(1.,.74,.60);}}
#undef RE_Direct
#define RE_Direct corDirecta
// cuánto se acerca la mirada al tramo a-b, y a qué distancia por detrás de la tela
vec2 corTramo(vec3 o,vec3 d,vec3 a,vec3 b){vec3 u=b-a,w=o-a;float B=dot(d,u),C=dot(u,u),D=dot(d,w),E=dot(u,w),k=C-B*B,s=clamp((E-B*D)/max(k,1e-4),0.,1.);vec3 q=a+u*s-o;float t=dot(q,d);return vec2(length(q-d*t),t);}`)
      .replace("#include <map_fragment>","#include <map_fragment>\ncorV=step(.5,vUv.x)*step(.5,vUv.y);")
      // las hebras, sin tanto contraste entre el lomo y la zanja: que se lean como piel y no como rayas
      .replace("#include <normal_fragment_begin>","{float hb=(1.-corV)*(1.-smoothstep(-.35,.10,corP.y-corB.y));vec3 c=diffuseColor.rgb;float lu=dot(c,vec3(.3,.59,.11));diffuseColor.rgb=mix(c,mix(vec3(.33,.16,.14),vec3(.62,.52,.46),smoothstep(.0,.6,lu)),hb*.68)*mix(1.,.8,corV);}\n#include <normal_fragment_begin>").replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\nif(corV>.5)normal=normalize(mix(normal,normalize(vNormal)*faceDirection,.6));")
      .replace("#include <aomap_fragment>",`if(corV>.5){vec3 d=normalize(corP-cameraPosition);vec2 a=corTramo(corP,d,corB,corC-vec3(0.,.1,0.)),b=corTramo(corP,d,corA,corB);float ca=length(corC-corP-d*dot(corC-corP,d));
        float s=max((1.-smoothstep(.06,.20+.25*max(0.,a.y),a.x))*smoothstep(.0,.06,a.y),(1.-smoothstep(.08,.26+.25*max(0.,b.y),b.x))*smoothstep(.0,.06,b.y));s=max(s,(1.-smoothstep(.08,.17,ca))*step(0.,dot(corC-corP,d)));
        reflectedLight.directDiffuse*=1.-.62*s;reflectedLight.indirectDiffuse*=1.-.62*s;
        vec3 L=corL.xyz-corP;float t=dot(L,d),r=length(L-d*t),q=dot(L,L),de=smoothstep(-.05,.05,t),lu=dot(texture2D(map,vUv).rgb,vec3(.6,.3,.1));
        totalEmissiveRadiance+=corL.w*vec3(1.,.42,.13)*(.35+1.3*lu)*(de*(1.15*exp(-r*r*95.)+.42*exp(-r*7.5))+.030/(q+.05));}
        else if(texture2D(roughnessMap,vUv).r>.5){float f=saturate(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance=corL.w*mix(vec3(.75,.16,.03),vec3(1.9,1.05,.42),f*f*f);reflectedLight.directDiffuse*=0.;reflectedLight.directSpecular*=.2;}
        else{vec3 L=corL.xyz-corP;float q=dot(L,L),h=1.-smoothstep(.08,.22,texture2D(roughnessMap,vUv).r);totalEmissiveRadiance+=corL.w*vec3(1.,.40,.12)*(2.2*h*exp(-q*85.)+.22*exp(-q*28.));}
#include <aomap_fragment>`);
  };mt.customProgramCacheKey=()=>"pesCor";
}
/* ---- qué pide cada acción ---- */
const par=(x,y,z)=>[[x,y,z],[x,y,z]],CIERRA=par(0.07,1.76,-0.25),ABRE=par(0.80,2.28,-0.16),CUELGA=par(0.44,1.42,-0.2);
function corPide_(e,a,m,B){
  const C=PES_T.cortina,u=a.t,O=B.o;Object.assign(O,O0);const l=a.x[0]?1:-1,va=clamp(-(m.vx*Math.sin(e.g.rotation.y)+m.vz*Math.cos(e.g.rotation.y)),-3,10);
  O.manos=CIERRA;O.pit=0.05+va*0.055;O.cue=-0.05;
  switch(a.acc){
    case"barre":case"aspa":{
      const T=a.dura||C[a.acc],q=su2(u/(T*0.7)),v=u-T,ba=a.acc==="barre",w=v<0?0:1;O.vu=l*(v<0?-C.abre*q:corVuelta(v));
      // las dos manos al costado de donde va a tirar: el velo queda atrás, junto
      const x=ba?0.60:0.72,y=ba?0.72:v<0?2.36:1.92,ma=[l*x,y,-0.10],mb=[l*0.30,y+0.05,-0.42],co=p=>[p[0],p[1],p[2]];const D=l>0?ma:mb,I=l>0?mb:ma;O.manos=[co(D),[-I[0],I[1],I[2]]];O.aro=[0.42,0.5];O.baja=ba?1.15:-0.02;O.rap=v<0?7:14;O.junta=1;O.suelto=v<0?0.7*sua((u/T-0.25)/0.3):v<C.vuelta?1:0;O.alto=ba?0.3:1.48;
      O.pit=ba?(v<0?0.85*q:0.68):(v<0?-0.16*q:0.06);O.sube=ba?-0.2*q:0.09*q;O.rol=-l*(v<0?0.10*q:0.16);O.tie=v<0?sat(u/T-0.5)*0.8:0;O.cue=ba?-0.6*q:0.1;O.tuerce=l*(v<0?-0.35*q:0.3);break;}
    case"tiende":{const T=a.dura||C.tiende,q=su2(u/(T*0.6));O.manos=u<T-0.22?ABRE:par(0.86,2.2,0.05);O.aro=[0.95,1.05];O.baja=0.02;O.pit=-0.22*q;O.ade=-0.16*q;O.sube=0.1*q;O.cab=-0.12*q;O.tie=sat(u/T-0.35)*1.4;O.rap=5.5;break;}
    case"vuela":{O.manos=par(0.82,1.95,-0.42);O.aro=[0.95,1.1];O.baja=0.12;O.pit=0.5;O.cue=-0.5;O.rap=9;break;}
    case"cierra":{const z=sua((u-C.cierra+0.4)/0.4);O.manos=par(0.16+0.0*z,1.42+0.15*z,-0.62+0.2*z);O.aro=[0.7,0.9];O.baja=0.32;O.pit=0.42*(1-z);O.cue=0.25*(1-z);O.rap=13;O.tie=(1-z)*1.2;O.rol=0.08*Math.sin(u*9)*(1-z);break;}
    case"enreda":{const z=sua((u-C.enreda+0.5)/0.5),f=Math.exp(-u*0.7)*(1-z);O.manos=[[0.52+0.10*Math.sin(u*7.1),1.72+0.22*Math.sin(u*5.3),-0.32],[0.36+0.12*Math.sin(u*6.1+2),2.02+0.18*Math.sin(u*6.7+1),-0.2]];O.aro=[0.75,0.9];O.baja=0.2;O.pit=0.34*f+0.12;O.rol=0.2*Math.sin(u*4.4)*f;O.tuerce=0.45*Math.sin(u*3.7)*f;O.cue=0.2*f;O.ladea=0.3*Math.sin(u*3);O.rap=6;O.tie=0.6*f;break;}
    case"expuesto":{const b=Math.sin(u*6.4);O.manos=CUELGA;O.aro=[0.8,0.95];O.baja=0.62;O.pit=0.24+0.05*b;O.sube=-0.05;O.cue=0.22-0.06*b;O.rap=4.5;break;}
    case"dolida":{const f=Math.exp(-u*1.3);O.manos=[[0.55,1.25,-0.05],[0.12,1.55,-0.26]];O.aro=[0.8,0.95];O.baja=0.6;O.pit=u<0.25?-0.4:0.45;O.cue=u<0.25?-0.5:0.35;O.rol=0.2*Math.sin(u*8)*f;O.sube=-0.08;O.tie=1.6*f;O.rap=7;break;}
    case"atiende":{const q=sua(u/1.6);O.manos=par(lerp(0.075,0.62,q),lerp(1.63,1.5,q),lerp(-0.33,-0.2,q));O.aro=[lerp(0.62,0.95,q),1];O.baja=lerp(0.3,0.5,q);O.pit=-0.03;O.cue=0.02;O.ladea=0.24*q;O.rap=3;break;}
    case"recupera":{O.rap=8;break;}
  }
  if(e.stun>0.2&&a.acc==="anda"){O.manos=CUELGA;O.aro=[0.8,0.95];O.baja=0.6;O.pit=0.4;O.cue=0.3;}
  if(m.muestra){O.manos=null;O.aro=[1,1];O.baja=0;}
}
Object.assign(PES_POSE,{cortina(e,a,m){m.rap=10;m.e_=e;}});
Object.assign(PES_FORMA,{cortina(a,m,h,c,e){
  const dt=-Math.log(1-Math.min(0.9,c))/10;let B=m.cue;if(!B||m.cueR!==m.R){B=m.cue=arma(e,m,CorCuerpo,1);m.cueR=m.R;}
  corPide_(e,a,m,B);if(m.golMo){const g=m.golMo,O=B.o,r=Math.PI/180;O.pit-=g.pit*r*1.6;O.rol+=g.rol*r*1.4;O.lado+=g.lado/40;O.ade-=g.lar/40;O.tuerce+=g.tuerce*r;O.cue+=g.cuello*r;O.ladea+=g.cabR*r;}
  if(m.golTi&&a.acc==="anda"&&B.o.manos){const G=m.golTi,C=CONFIG.golpes.motor.tiro.velo,O=B.o; // el balazo le suelta las manos con que se cierra el velo
    O.manos=O.manos.map((M,i)=>{const su=(i?-1:1)===G.s,q=Math.min(1,G.suelta*C.abre)*(su?1:0.65*G.gr);return M.map((v,j)=>lerp(v,C.mano[j]+(j===1?su?0.3:-0.2:0),q));});O.rap=C.rap;}
  if(m.gp>(m.gpA||0)+0.1)B.empuja({y:0.5*m.gp,pit:-1.6*m.gp,lado:1.2*(m.gl||0)*m.gp});m.gpA=m.gp;
  const mi=pesMiraA(e,e.prov>0?26:7);B.mira=mi?{x:mi.x,y:mi.y+1.5,z:mi.z}:null;if(dt>0){B.x=e.x;B.z=e.z;B.ru=e.g.rotation.y;B.mueve(dt);}
}});
Object.assign(PESP,{cortina:{mancha:0.8,largoM:1,raiz:"raiz",pecho:"pecho",zanc:1,apoya:0,sube:0,peso:0,L:[],radio:2,debil:[[1,"luz",[0,0.02,-0.06],0.17],[2,"ca",[0,0.09,-0.06],0.15]],
  grosor:{cadera:0.13,lomo:0.13,pecho:0.16,cu:0.07,ca:0.1,om:0.09,luz:0.05,RD:0.05,LD:0.05,b:0.03,v:0.012,raiz:0.03},piel:{...PESP.pliegue.piel,viste}}});
PES_SON.cortina={barre:[["roce",1.4],["estirada",0.8]],aspa:[["roce",1.4],["inhalan",1]],tiende:[["estirada",1.5],["inhalan",1.2]],vuela:[["hoja",1.3],["ruge",0.7]],cierra:[["hoja",1.2],["portazo",0.7]],enreda:[["roce",1.5],["cruje2",0.8]],expuesto:[["inhalan",0.8]],dolida:[["grunido",1.1],["cruje2",0.9]],atiende:[["susurro",0.9]]};
/* ---- la luz del pecho ---- una fuente de verdad, para la que esté más cerca de la cámara */
const LUZ={x:0,y:-99,z:0,col:0xff9a52,k:0,in:1,off:true};if(!SIN_DIBUJO)LS.push(LUZ);
const apaga=m=>{if(LUZ.de===m){LUZ.off=true;LUZ.de=null;}};
function luzPaso(e,a,m,dt){
  const C=PES_T.cortina,u=a.t;m.rel=(m.rel||e.id)+dt;let g=0.72+0.10*Math.sin(m.rel*2.6);
  if(a.acc==="tiende")g=0.8+0.75*sua(u/(a.dura||C.tiende));else if(a.acc==="vuela")g=1.5;else if(a.acc==="dolida")g=0.5+0.9*Math.random()*Math.exp(-u);else if(a.acc==="atiende")g=1+0.1*Math.sin(u*2);else if(a.acc==="expuesto"||a.acc==="enreda")g=1.05+0.2*Math.sin(u*6.4);else if(COR_GIRO.has(a.acc))g=1.1;
  luzDe(e,m,g,dt,corAbierta(a)?0.35:0.5,corAbierta(a)?1.5:0.8);
}
// g: cuánto brilla · q: m que va adelante del pecho · k: cuánto alumbra alrededor
function luzDe(e,m,g,dt,q,k){
  m.lu=(m.lu??0.7)+(g-(m.lu??0.7))*(1-Math.exp(-dt*12));const b=m.K.h.luz;b.scale.setScalar(m.lu);const d=Math.hypot(e.x-camera.position.x,e.z-camera.position.z),t=performance.now();if(LUZ.de&&LUZ.de!==m&&t-LUZ.t<300&&LUZ.d<d)return;
  _a.setFromMatrixPosition(b.matrixWorld);const r=e.g.rotation.y;Object.assign(LUZ,{de:m,d,t,x:_a.x-Math.sin(r)*q,y:_a.y+0.1,z:_a.z-Math.cos(r)*q,k:k*m.lu,off:false});for(const p of LP)if(p.src===LUZ)p.l.position.set(LUZ.x,LUZ.y,LUZ.z);
}
// muerta, el velo cae encima de ella y la tapa: sin chocar con el cuerpo, lo atravesaba y quedaba un trapo aplastado en el suelo. Lo usa pesPasoCaido
function tapa(V){
  if(!V||V.tela)return;const T=CONFIG.golpes.cae.velo,i=k=>V.idx[k];V.gr=Array.from(V.gr);
  V.tela={p:V.nom.map((n,j)=>/^v\d/.test(n)?j:-1).filter(j=>j>=0),s:[["cadera","pecho",T.tronco],["pecho","ca",T.cuello]].map(([a,b,r])=>[i(a),i(b),r]).filter(q=>q[0]!==undefined&&q[1]!==undefined)};
  for(const j of V.tela.p)V.gr[j]=T.piso;
}
// el velo suena cuando pasa
function avisos(e,a,m){
  if(COR_GIRO.has(a.acc)&&a.t>(a.dura||PES_T.cortina[a.acc])&&m.giN!==a.n){m.giN=a.n;pesOye(e,"latigazo",1.5);sacude(e,6,0.25);}
}
PES_SFX.latigazo=v=>{_noiseBurst(0.34,420,"bandpass",0.9,0.34*v,1500);tone(88,40,0.3,"sine",0.12*v);audLuego(()=>{if(!paused)_noiseBurst(0.26,1300,"bandpass",1,0.2*v,260);},170);};
const anima=(e,dt)=>{const m=e.zm,a=e.pes;if(enRed)corMide(e,PES_T.cortina);pesAnima(e,dt);if(!m.K)return;luzPaso(e,a,m,dt);avisos(e,a,m);};
Object.assign(JEFX.cortina,{anima,impacto(e,z){const m=e.zm;m.gp=Math.min(1.2,(m.gp||0)+(z===1?0.5:0.12));m.gl=Math.random()*2-1;return z||corAbierta(e.pes)?"hit":"plaf";},
  apunta:(e,...r)=>{const z=pesApunta(e,...r);return z===1&&(!corAbierta(e.pes)||pesRel(e,r[0],r[2])[0]<0)?0:z;},cae:e=>{apaga(e.zm);const h=e.zm.K?.h;if(h){h.luz.scale.setScalar(0.001);e.g.updateMatrixWorld(true);}tieso(e.zm.K?.V);tapa(e.zm.K?.V);pesCae(e,0.5);},caidos(){},borra:e=>apaga(e.zm),probar:pesProbar});
Object.assign(PLI_,{CorCuerpo,luzDe,apagaLuz:apaga});
}
