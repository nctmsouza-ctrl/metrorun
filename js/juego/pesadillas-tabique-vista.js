/* Metrorunners · js/juego/pesadillas-tabique-vista.js — el cuerpo de El Tabique. Lo mueve el motor de las bestias a escala chica, igual que a El Pliegue (de ahí salen el armado, la piel y los avisos).
   Lo propio: se cuelga de los muros. Cada mano busca con un rayo dónde agarrarse, se clava ahí con la palma plana y no se mueve hasta que el cuerpo la deja atrás; los pies siguen caminando solos.
   Si a un lado no hay muro (una puerta, un recodo), esa mano se adelanta y tantea. En lo abierto baja a cuatro manos.
   Las reglas (pesadillas-tabique.js) dicen qué hace; acá se decide cómo se ve. Modelo: tools/blender/pesadillas/citypoint (TB, TH y hace_t). Solo navegador.
   Script clásico: va después de pesadillas-pliegue-vista.js. */
"use strict";
{
const{PLI,arma,piel,avisa}=PLI_,E=PLI.E,T=PLI.T,{sat,sua,su2,lerp,Resorte}=BESTIA_M,V3=THREE.Vector3,Qt=THREE.Quaternion;
const TAB={agarra:[1.72,1.42],ava:[0.5,0.16],atras:0.34,alcanza:1.62,paso:0.27,roza:1.5}; // m: alto de cada mano en el muro (derecha, izquierda: disparejo) · cuánto adelante la pone andando y quieto · cuánto la deja atrás · hasta dónde llega · s que demora en cambiarla · alto al salir disparado
const CARA=/*datos*/{h:"cabeza",x:0,z:-33.8,y:40.5,a:15,max:9,m:"lpaUj4d+dGpjX15bWFVVU1JQTk5QVVphcZCxtLSzvsLCwb6ysrKskHFiW1RQTk5RUlRUVlleXl9janN9h4+UlqqqpqCWin5xaWViXFlWVVRTUlBQU1hfaH+zt7e2s8HDxMTDsrKysq5/aWBZU1BQUlNUVVZZXl9naXF9i5ahp6q2trSupZaHeGplY15ZVlVUU1NSUlVcY26EtLe3tsnKysnGxsWysrKug25jXFVSUlNTVFVXWV5iZ2p4h5elr7W2vr68t66ij31tZWNeWVdVVFVVVFVZYWhxhLS3t7bMzc3KyMjHsrKysYRyaGFaVlVVVFRVV1leYmdtfY+irre8vsLCwLuzqJeBcGVfXllXVlZXV1haXmZtdISvr7rAzNPW1tbIx7+5srGEdW1lX1pYV1dWVldZXV9lcYGXp7O7wMLDw8K9tamZg3FnYFtZWFhYWVpcX2Rrc3mErq/Dw8zV2NnZysfDw7KwhHlya2RfXFpZWFhYWVxgZ3GCmqm1vcLDw8PCvbWpmYNxZ2FdW1paWlxdX2JpcXh/iamrw8PD1djZ2crExMOto4l/eHFpYl9dXFtaWltdYWdxg5qptb3Cw8PDwr21qZmDcWdiX11cXF1eX2FlbXd+hI6ao8PDw9Lo6OjPxMTDpJqPhH53bWViX15dXFxdX2JncYOaqbW9wsPCwsC8tKiXgnFnYmBeXV5fYGFlbXV8goqTn6u1ur7U6Ojo1L66taugk4qCfHZtZWFfX15dXl9iZ3GDl6i0vMDCvr68t6+ikX5vZ2JgX15fYGFkfn5+f4aOmKWyuLy+1Ojo6NS+vLiypZiOhn9+fn5kYWBfX19gYmdvfpCir7e8vre3tbCnmId4bWZiYF9gYWFif39/f4OJkZyrtbq9vtHm5ubSvry5taqckYmDf39/f2JhYWBfYGJmbHiHl6avtbesrKqjmIp7cWplYmFhYmNjf4CAf4CEi5OerLW8vr/K3+Dgyr+/vLWsnZKLhH9/gIB/Y2NiYWFiZWlxfIqXo6msl5eVjoR6cmtnZGNjZGVmZoKDg3+AhYyUn621vMTEyNjZ2cjExLy1raCUjIWAf4KCgmZlZWRjY2Rma3J6hIyVl39/fXlzb2pnZWRkZWZnaGmFhYSCgoaNlKCtt8TIycnS0tLJycnEt62glI2GgoKEhYVpaGhmZGRkZWhqb3R5fX5vb29ta2lnZmZmZWZoaWtshYaGhoaHjZSgrb7S1dfX19bX19fV0b2toJSNh4WFhoaFbGtpaGZmZmZnZ2lrbW9vbW1sa2pqaWhoZ2doaWttboWHh4eGh42Unq2+09rc3NvY29zc29O+rp+TjYeGh4eHhW5ta2loZ2doaGhpamtsbW5ubm1sa2pqaWhoaWpsbnByh4eHhoeMk56t"+
"vtPa3Nzb2Nvc3NvTvq6ek4yHhoeHh3JwbmxqaWhoaWpqa2xsbW5ubm5tbGxramppaGlqbG5xc3V5fIGGi5Kdrb3R2tzc29jb3Nzaz7ytnZOLhoF8eHVzcG5samloaWpqa2xsbW5ubm5ubWxsa2pqaWhpamxucXN2eXyAhYuTnqy8ydTY2NjY2NnZ1Mm8rJ6Ti4WAfHh1c3BubGppaWlqamtsbG1ubm1tbWxsa2tqamloaWlrbnFzdnh8f4SLk56su8fQ1tfY2NjY1tDHu6yek4uEf3x4dXNwbmtqaGlpamprbGxsbW1sbGtra2tramlpaGhpa21wc3V4e3+Ei5Oeq7rGz9TW19fX19TPxrmrnpOKg397d3VycG1qaWhoaWlqamtra2xsamppaGlpaWhoaGdnaGptb3J0d3p+g4qSnaq4xMzT1dXV1dXTzcS3qp2SioN+end0cW9saWdnZ2hoaWlpaWlpamdnZmZmZmZmZmZlZWZoa21wc3Z5fYKJkZuotcHJ0NLT09PS0MnAtaebkYmCfXl2c3Bta2hmZWVlZmZmZmZmZmdjY2JiY2NkZGNjYmNkZWhrbnB0d3uBh4+YpLG8xMrNzs7OzsrFu7CjmI6HgHx3dHBua2hmZGNiYmNjY2NjYmJjXV1dXV5fYGBfXl9gYWNlZ2ptcHR4fYOLlJ+rtr7Ex8jIyMfEvrarn5SKg314dHBtamhlY2FgX15fX19fXl1dXVZVVlZXWFlaWllaW11eYWNmaGtvc3h+ho+ZpK+2u7/BwcG/urauo5mOhn54c25raGZjYV5cW1paWVlZWFhXVlZLS0xNT1BRUlJTVFVWWFpcX2FkaGxxd36HkJqjq7C0t7e2tK+qo5qQhn53cWtnZGFfXVpYVlVUU1JSUVBPTkxLPT0/QEJDRUdISktMTU9RU1VYW15jaG50fISMlZyhpKanp6Sgm5WNg3x0bWdiXlpYVVNRT01MS0pJR0ZEQkA/PSwsLS4vMjM1ODo8PkBCREZIS05SVlpfZWxzeoGHjI+RkZGOi4eAenJrZV9aVlFOS0lGRUJAPjw6ODUzMi8uLiwTExQUFBUVFxgaHB8jJiksMDM3Oz9CR0xTWV9lam5wcnJycG5qY15ZUkxIRD87NjMwLCklIR4cGhkXFxUUExMTAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="};{const s=atob(CARA.m);CARA.m=Uint8Array.from(s,q=>q.charCodeAt(0));}
const pelos=Array.from({length:8},(_,i)=>Array.from({length:5},(_,k)=>"pelo"+i+"_"+k));
const cuerpo=H=>({nombre:"El Tabique",H,centro:[0,42,0],largo:47,mano:10,lejos:0.9,baja:13,
  patas:[{k:"RT",f:0,abre:0.6,alza:0.7,tam:0.75,r0:6},{k:"RD",f:0.56,del:true,corre:3,fuera:0.3,r0:8},{k:"LT",f:0.5,abre:0.6,alza:0.7,tam:0.75,r0:6},{k:"LD",f:0.06,del:true,corre:3,fuera:0.3,r0:8}],
  paso:{v:15,w:0.8,ac:1e4,fr:1e4,aw:1e4,radio:18,T0:6.2,T1:4.2,corre:{k:3,T:0.5},pisa:0.56,max:3,min:0.9,tol:3.4,alza:6.5,salida:0.04,llega:0.08,curva:0.5,cae:2.4,suelta:2.5,cuelga:46,toca:8,dedos:22,abanico:18,apoya:0.07,talon:0.62,sale:34,sigue:0.42,carga:0.3,gira:0.42,rola:7,inclina:0.1,bote:1.5,boteF:0.7,agacha:2,estira:0.965,sube:9,terreno:0.5,hunde:9,golpe:2.6,golpeRol:0.06},
  res:{lado:[1.9,0.8],lar:[2.3,0.75],suelo:[3,1],yaD:[3.4,0.85],yaT:[3.4,0.85],roD:[2.6,0.65],roT:[2.6,0.65],pit:[2.3,0.66],rol:[2.1,0.62],y:[2.6,0.58],cabY:[2.3,0.8],cabP:[2.4,0.75],cabX:[3.2,0.35],cue:[2.4,0.7],cabR:[1.6,0.75],boca:[3.6,0.6]},
  quieta:{lado:1.3,aire:7.5,sube:0.7,pecho:2},omo:[{h:"omoR",pata:"RD",k:0.45,sube:6},{h:"omoL",pata:"LD",k:0.45,sube:6}],
  cuello:["cuello0","cuello1","cuello2"],cabeza:{nuca:0.95,maxY:1,maxP:0.8,base:-6,vaga:16,antes:0.3,anda:-4,bote:2.2,fase:1.8,ladea:8,nivel:0.8,golpe:0.7,golpeAbierta:0.3,boca:0,bocaR:0,w:[0.28,0.33,0.39],c:[1,0.9,0.8]},
  cara:[CARA],cadenas:pelos,golpe:{y:3,lado:0.08,pit:0.07,cab:1.6},gestos:{}});

const EY=new V3(0,1,0),_a=new V3(),_b=new V3(),_c=new V3(),_n=new V3(),_d=new V3(),_p=new Qt(),_q=new Qt();
const A0={par:0,baja:0,ade:0,lado:0,rol:0,cue:0,tie:0,tuerce:0,alza:0,rap:3.4,pies:null};
class TabCuerpo extends Bestia{
  constructor(huesos,H,o,D=cuerpo(H)){super(THREE,huesos,D,o);this.o={...A0,mano:[null,null]};this.par=new Resorte(2.3,0.74);}
  _cuadro(dt,m){
    if(!this.o)return super._cuadro(dt,m);const O=this.o,P=this.post,p=this.pa=this.par.a(O.par,dt),q=Math.max(0,p);
    P.pit=56*p-O.ade*0.5;P.agacha=-17*q+O.baja-O.alza;P.lar=18*q-O.ade;P.lado=O.lado;P.rol=O.rol;P.cuello=-10*q+O.cue;P.tuerce=O.tuerce;P.cabP=O.tie?Math.sin(this.t*31)*1.8*O.tie:0;P.cabR=O.tie?Math.sin(this.t*23+1)*3*O.tie:0;P.pecho=O.tie?Math.sin(this.t*27)*1.6*O.tie:0;
    // el pie que quedó muy atrás da el paso ya: no arrastra el cuerpo
    let n=0;for(const P of this.pat)if(P.aire&&!P.man)n++;for(const P of this.pat){if(P.aire||P.man||n>2||P.mun.distanceTo(P.h0.P)<P.L*(n?1:0.92))continue;n++;const r=this._meta(P,0.9,this.u[0]);P.aire=true;P.s_=0;P.fi=null;P.dur=0.9;P.de.copy(P.pos);P.rde=P.rum;P.th0=P.th;P.a_.copy(this.u[0]);P.ra=r;P.alto=this._alto(P);P.ant=null;}
    super._cuadro(dt,m);
  }
  // qué hace cada mano y cada pie: null pisa · "muro" se agarra · "roza" resbala por el muro · {p,n,t} golpea ahí en t s · [..] va a esa postura, atrasada por su peso
  extremos(){
    const O=this.o;for(const P of this.pat){const q=P.del?O.mano[P.s>0?0:1]:O.pies,M=P.man;
      if(q){if(!M||!M.pose){P.man={pose:1,anda:P.del?1:0,x:P.hm.P.clone(),v:new V3(),t:0,k:null};P.aire=true;P.s_=0.5;}else M.anda=P.del?1:0;P.man.q=q;}
      else if(M&&M.pose){P.man=null;const c=Math.cos(this.rumbo),s=Math.sin(this.rumbo);this._parte(P,this.x+P.an.x*c+P.an.z*s,this.z-P.an.x*s+P.an.z*c,this.rumbo,1.5+(P.s>0?0:0.35),0);}}
  }
  // rayo desde el hombro hacia su lado, "ade" más adelante. Deja en o el punto del muro y en n hacia dónde mira; false si no hay
  _muro(P,ade,alto,o,n){
    const r=this.rumbo,c=Math.cos(r),s=Math.sin(r),x=(this.cen.x-s*ade*E)/E,z=(this.cen.z-c*ade*E)/E,y=this.suelo(this.x,this.z)/E+alto;let lx=c*P.s,lz=-s*P.s;if(Math.abs(lx)>Math.abs(lz)){lx=Math.sign(lx);lz=0;}else{lx=0;lz=Math.sign(lz);}
    if(pointInBox(x,y,z,0.02))return false;const d=rayoMuro(x,y,z,lx,0,lz,TAB.alcanza);if(!(d<TAB.alcanza-0.01)||d<0.25)return false;
    o.set(x+lx*d,y,z+lz*d).multiplyScalar(E);n.set(-lx,0,-lz);return true;
  }
  _palma(P,nx,k){ // palma contra la superficie de normal nx, dedos arriba y adelante
    P.nor.lerp(nx,k).normalize();const r=this.rumbo;_d.set(-Math.sin(r)*0.62,0.78,-Math.cos(r)*0.62).applyQuaternion(_p.setFromUnitVectors(EY,P.nor).conjugate());P.rum+=giroCorto(Math.atan2(-_d.x,-_d.z)-P.rum)*k;P.th*=1-k;P.car=Math.max(0,P.car-k);P.a_.set(P.pos.x,this.suelo(P.pos.x,P.pos.z),P.pos.z);P.de.y=P.a_.y;P.s_=0.5;}
  _golpea(P,dt){
    const M=P.man;if(!M.pose)return super._golpea(P,dt);M.t+=dt;const q=M.q;
    if(Array.isArray(q))return this._postura(P,M,q,dt);
    if(q==="roza"){if(this._muro(P,0.42,TAB.roza,_a,_n)){const k=1-Math.exp(-dt*5);P.pos.lerp(_a,k);this._palma(P,_n,k);P.cu+=(-0.12-P.cu)*k;M.x.copy(P.hm.P);M.v.set(0,0,0);M.k=null;M.toca=1;return;}M.toca=0;return this._postura(P,M,TANTEA,dt);}
    const K=M.k,g=typeof q==="object",v=this.v,and=Math.abs(v)>1.5;
    if(K&&K.t<1){K.t=Math.min(1,K.t+dt/K.dur);const e=K.g?K.t*K.t:su2(K.t),b=Math.sin(Math.PI*K.t);P.pos.lerpVectors(K.p0,K.p,e).addScaledVector(K.n,b*(K.g?5:9));P.pos.y+=b*(K.g?0:4);this._palma(P,K.n,1-Math.exp(-dt*(K.g?9:5)));P.cu+=(((K.t>0.7?-0.22:0.28*b))-P.cu)*(1-Math.exp(-dt*7));M.x.copy(P.hm.P);M.v.set(0,0,0);if(K.t>=1&&this.alAgarrar)this.alAgarrar(P,K);return;}
    if(g&&M.g!==q.id){M.g=q.id;M.k={p:q.p.clone(),n:q.n.clone(),p0:P.pos.clone(),t:0,dur:q.t*T,g:1};return;}
    let hay=!!K;if(K){const S=P.h0.P,r=this.rumbo,al=-(K.p.x-S.x)*Math.sin(r)-(K.p.z-S.z)*Math.cos(r),otra=this.pat.find(o=>o.del&&o!==P),libre=!otra.man||!otra.man.k||otra.man.k.t>=1,d=K.p.distanceTo(S);
      const lejos=d>P.L*1.04+4,mal=al<-TAB.atras*E||al>30&&!K.g||!and&&!K.g&&this.quieto>5&&Math.abs(al-TAB.ava[1]*E)>14||lejos;if(!g&&mal&&(libre||al<-26||lejos))hay=false;}
    if(!hay){const A=and?(v>0?TAB.ava[0]:-0.25):TAB.ava[1],alto=TAB.agarra[P.s>0?0:1]+0.12*Math.sin(this.t*1.7+P.s);M.k=null;
      for(const d of[0,0.22,-0.2,0.45])if(this._muro(P,A+d,alto,_a,_n)){M.k={p:_a.clone(),n:_n.clone(),p0:P.pos.clone(),t:0,dur:TAB.paso*T*(and?1:1.5)};break;}
      if(!M.k)return this._postura(P,M,TANTEA,dt);return;}
    P.pos.copy(K.p);this._palma(P,K.n,1-Math.exp(-dt*8));P.cu+=(-0.06-P.cu)*(1-Math.exp(-dt*5));M.x.copy(P.hm.P);M.v.set(0,0,0);
  }
  _postura(P,M,R,dt){ // R: [afuera, arriba, atrás] en largos del brazo, y para la mano: inclinación, giro y cuánto se cierra
    M.k=null;const e=P.s,r=this.rumbo,c=Math.cos(r),s=Math.sin(r),tr=1+0.03*Math.sin(this.t*1.3+e);_a.set(e*R[0]*P.L,R[1]*P.L*tr,R[2]*P.L*tr);_b.set(_a.x*c+_a.z*s,_a.y,-_a.x*s+_a.z*c).add(P.h0.P);const pi=this.suelo(_b.x,_b.z)+3;if(_b.y<pi)_b.y=pi;
    const w=this.o.rap;M.v.addScaledVector(_c.subVectors(_b,M.x),w*w*dt).multiplyScalar(Math.exp(-1.5*w*dt));M.x.addScaledVector(M.v,dt);
    const to=R[3];_n.set(e*0.25,Math.cos(to),Math.sin(to));_b.set(_n.x*c+_n.z*s,_n.y,-_n.x*s+_n.z*c).normalize();const k=1-Math.exp(-dt*5);P.nor.lerp(_b,k).normalize();P.rum+=giroCorto(r+e*(R[4]||0)-P.rum)*k;P.th=lerp(P.th,0,k);P.cu+=((R[5]??0.2)+0.07*Math.sin(this.t*2.1+e*1.4)-P.cu)*(1-Math.exp(-dt*4.5));P.car=Math.max(0,P.car-dt*3);
    _p.setFromUnitVectors(EY,P.nor).multiply(_q.setFromAxisAngle(EY,P.rum));P.pos.copy(P.wr).applyQuaternion(_p).negate().add(M.x);P.a_.copy(P.pos);P.a_.y=P.de.y=this.suelo(P.pos.x,P.pos.z);P.s_=0.5;
  }
  _escribe(){if(this.pinta)this.pinta();}
}
// posturas de mano
const TANTEA=[0.38,-0.38,-0.66,-0.5,0.2,-0.05],RECOGE=[0.16,-0.42,-0.30,-1.1,-0.2,0.1],EMPUJA=[0.12,-0.08,-0.99,-1.35,0,-0.2],ALTA=[0.50,0.62,0.28,0.5,0.3,0.1],ABIERTA=[0.62,0.52,0.02,-0.4,0.35,-0.15],CAEN=[0.34,-0.40,-0.80,-0.25,0.1,-0.2],BOTADA=[0.46,-0.30,-0.78,0.05,0.35,0.12],PIES=[0.18,-0.52,0.70,0.9,0,0.3];
/* ---- qué pide cada acción ---- */
const punto={R:{id:0,p:new V3(),n:new V3(),t:0.16},L:{id:0,p:new V3(),n:new V3(),t:0.16}};
function tabPide(e,a,m,B){
  const C=PES_T.tabique,u=a.t,O=B.o,w=a.x[1]&1,G=w?["muro","muro"]:[null,null];Object.assign(O,A0);O.mano=G;if(w){O.par=0.8;O.ade=2;}
  switch(a.acc){
    case"empellon":{const q=u<C.empellon-0.1,z=sat((u-C.empellon-0.12)/0.3);O.par=w?0.85:0.7;O.ade=q?-7*sua(u/0.5):15*(1-z);O.baja=q?3:0;O.cue=q?6:-6;O.mano=u<0.12?G:z>0.6?G:q?[RECOGE,RECOGE]:[EMPUJA,EMPUJA];O.rap=q?3:9;O.tie=q?sat(u-0.4):0;break;}
    case"manotea":{const l=a.x[0]?0:1,Tm=a.x[1]&2?C.otra:(a.dura||C.manotea),s=l?-1:1,q=sua(u/(Tm*0.55));O.mano=["muro","muro"];
      if(u<Tm-0.16){O.mano[l]=ALTA;O.rap=a.x[1]&2?6:3.6;O.par=0.95;O.ade=-7*q;O.lado=-s*5*q;O.rol=-s*8*q;O.tuerce=-s*16*q;O.cue=4*q;O.tie=q*0.5;m.maN=0;}
      else{O.par=0.62;O.ade=15;O.baja=6;O.lado=s*2;O.rol=s*5;O.tuerce=s*20;const P=B.pat.find(p=>p.del&&p.s===s),g=punto[l?"L":"R"];
        if(m.maN!==a.n){m.maN=a.n;g.id=a.n;m.maP=B._muro(P,1.62,1.12,g.p,g.n)||B._muro(P,1.2,1.12,g.p,g.n);}O.mano[l]=m.maP?g:EMPUJA;O.rap=9;}break;}
    case"embiste":{const q=sua(u/0.7);O.par=w?0.72:0.1;O.ade=-17*q;O.baja=7*q;O.tie=q*0.9;O.cue=-4*q;break;}
    case"arrasa":if(w){O.par=0.34;O.alza=9;O.ade=8;O.mano=["roza","roza"];O.pies=PIES;O.rap=6;O.cue=5;}else{O.ade=7;O.baja=3;O.cue=4;}break;
    case"recupera":{const q=1-sat(u/0.6);O.par=w?0.6:0.05;O.ade=-9*q;O.baja=8*q+3;O.cue=-6;O.rol=2.5*Math.sin(u*3);break;}
    case"tumba":{const Tm=a.dura||C.tumba,q=sua(u/(Tm*0.6)),c=u>Tm-0.24;O.par=c?-0.6:0.95+0.14*q;O.ade=c?10:-5*q;O.baja=c?24:-2*q;O.mano=u<0.18?G:c?[CAEN,CAEN]:[ABIERTA,ABIERTA];O.rap=c?9:2.8;O.cue=c?8:10*q;O.tie=c?0:q*0.5;O.rol=c?0:2*Math.sin(u*4);break;}
    case"dolida":case"tumbado":{const z=a.acc==="dolida"?sat(u/0.3):1;O.par=-0.74*z;O.baja=26*z+0.7*Math.sin(u*2.6);O.ade=2;O.mano=[BOTADA,BOTADA];O.rap=5;O.cue=a.acc==="dolida"&&u<0.4?14:9+3*Math.sin(u*2.2);O.rol=(a.acc==="dolida"?(a.x[0]?6:-6)*(1-sat(u-0.4)):0)+2.4*Math.sin(u*1.9);O.tie=0.5*Math.exp(-u*1.4);break;}
    case"levanta":{const q=sua(u/(C.levanta*0.8));O.par=(w?0.8*q:0)-0.68*(1-q);O.baja=25*(1-q);O.ade=3*(1-q);O.mano=q>0.45?G:[BOTADA,BOTADA];O.tie=0.5*(1-q);break;}
  }
  if(e.stun>0.2&&a.acc==="anda"){O.baja=6;O.cue=-10;}
}
Object.assign(PES_POSE,{tabique(e,a,m){m.rap=10;m.e_=e;}});
Object.assign(PES_FORMA,{tabique(a,m,h,c,e){
  const dt=-Math.log(1-Math.min(0.9,c))/10;let B=m.cue;if(!B||m.cueR!==m.R){B=m.cue=arma(e,m,TabCuerpo);m.cueR=m.R;B.pesa=5;
    B.alAgarrar=(P,K)=>{const x=K.p.x/E,y=K.p.y/E,z=K.p.z/E;puff(x+K.n.x*0.05,y,z+K.n.z*0.05,K.g?18:4,0x9a9284,K.g?3:1.1,K.g?1.1:0.5,K.g?2:1,0.7);pesOye(e,K.g?"topon":"pisada",K.g?1.3:0.55);if(K.g)sacude(e,11,0.5);};}
  tabPide(e,a,m,B);B.extremos();const s=Math.sin(e.g.rotation.y),co=Math.cos(e.g.rotation.y),va=-(m.vx*s+m.vz*co),de=clamp(giroCorto(e.g.rotation.y-B.rumbo),-0.6,0.6);B.quieto=Math.abs(va)<0.15?(B.quieto||0)+dt*T:0;
  if(m.gp>(m.gpA||0)+0.12)B.empuja({y:1.6*m.gp,lado:0.04*(m.gl||0),pit:0.03,cab:1});m.gpA=m.gp;
  const mi=a.acc==="arrasa"?null:pesMiraA(e,e.prov>0?26:7),mm={avance:0,giro:0,mira:mi?{x:mi.x*E,y:(mi.y+1.5)*E,z:mi.z*E}:null};
  if(dt>0){const D=B.D.paso,vuela=a.acc==="arrasa"&&a.x[1]&1;mm.avance=vuela?0:va*E/T/D.v;mm.giro=de/Math.max(0.03,dt)*0.22/T/D.w;let q=Math.min(dt,0.1)*T;while(q>1e-5){const z=Math.min(q,0.1);B.mueve(z,mm);q-=z;}
    const k=1-Math.exp(-(vuela?30:14)*dt);B.x+=(e.x*E-B.x)*k;B.z+=(e.z*E-B.z)*k;B.rumbo+=giroCorto(e.g.rotation.y-B.rumbo)*k;
    if(vuela&&(m.ras=(m.ras||0)-dt)<=0){m.ras=0.045;for(const P of B.pat)if(P.man&&P.man.toca)puff(P.pos.x/E,P.pos.y/E,P.pos.z/E,3,0xb0a692,1.8,0.6,1.6,0.5);if((m.rasN=(m.rasN||0)+1)%4===0)pesOye(e,"arrastre",1);}}
}});
function sacude(e,r,k){const d=Math.hypot(st.x-e.x,st.z-e.z);if(d<r)st.shake=Math.max(st.shake||0,k*(1-d/r));}

Object.assign(PESP,{tabique:{mancha:1.4,largoM:1.2,raiz:"raiz",pecho:"pecho",zanc:1.2,apoya:0.6,sube:0.1,peso:0,L:[],radio:2.1,debil:[[1,"pecho",[0,0.23,0.06],0.27],[1,"lomo",[0,0.18,0.06],0.23],[2,"ca",[0,0.02,-0.08],0.19],[3,"RDm",[0,0.02,0],0.2],[3,"LDm",[0,0.02,0],0.2]],
  grosor:{cadera:0.22,lomo:0.24,pecho:0.33,cu:0.13,ca:0.13,om:0.22,RD:0.13,LD:0.13,RT:0.1,LT:0.1,p:0.03,raiz:0.05},piel:PESP.pliegue.piel}});

/* ---- lo que avisa el lugar ---- nada pintado: salta polvo donde va a pegar, y del cielo raso cae yeso cuando tira de los muros */
function tabAvisos(e,a,m){
  const C=PES_T.tabique;if(m.avN===a.n||SIN_DIBUJO)return;const an=t=>[-Math.min(t,pliLibre(e,-1,t)),Math.min(t,pliLibre(e,1,t))];
  if(a.acc==="manotea"){const Tm=a.x[1]&2?C.otra:(a.dura||C.manotea);if(a.t<Tm*0.4)return;const[i,d]=an(1.25);avisa(e,m,a,Tm-a.t,0.3,C.palma,a.x[0]?0.14:i,a.x[0]?d:-0.14,"manotea",Tm);}
  else if(a.acc==="empellon"&&a.t>0.35){const[i,d]=an(1.15),Tm=a.dura||C.empellon;avisa(e,m,a,Tm-a.t,0.3,C.llega,i,d,"empellon",Tm);}
  else if(a.acc==="tumba"&&a.t>=(a.dura||C.tumba)*0.6){const[i,d]=an(1.15),Tm=a.dura||C.tumba;avisa(e,m,a,Tm-a.t,0.3,C.caida+C.cae*0.26,i,d,"tumba",Tm-0.03);}
  else if(a.acc==="embiste"&&a.t>=0.25){const Tm=a.dura||C.embiste,g=CP_FRENTE(e),L=Math.min(14,rayoMuro(e.x,e.y+1,e.z,Math.cos(g),0,Math.sin(g),14)),[i,d]=an(1.15);if(L>1.5)avisa(e,m,a,Math.max(0.3,Tm-a.t),0.6,L,i,d,"arrasa",0.5,a.x[1]&1?{cae:1}:{});}
}
PES_SON.tabique={empellon:[["cruje2",1],["grunido",0.8]],manotea:[["cruje",0.9],["ataca",0.7]],embiste:[["cruje2",1.6],["estirada",0.8]],arrasa:[["ruge",1],["derrumbe",0.6]],recupera:[["arrastre",1.1]],tumba:[["cruje2",1.7],["inhalan",0.6]],tumbado:[["derrumbe",1.5]],dolida:[["derrumbe",1.1],["grunido",1.2]],levanta:[["cruje2",0.9]]};

const anima=(e,dt)=>{if(enRed)tabMide(e,PES_T.tabique);const m=e.zm,a=e.pes;pesAnima(e,dt);if(!m.K)return;tabAvisos(e,a,m);
  const cae=a.acc==="tumbado"||a.acc==="dolida"&&a.t>0.28;if(cae&&m.golN!==a.n){m.golN=a.n;const r=e.g.rotation.y,x=-Math.sin(r),z=-Math.cos(r);for(let i=0;i<5;i++)for(const l of[-0.6,0.6])puff(e.x+x*(i*0.45-0.6)+z*l,e.y+0.08,e.z+z*(i*0.45-0.6)-x*l,6,0x8c8478,3.2,0.9,2,1);sacude(e,16,0.85);}};
// muerto el tronco no se arruga: cadera, lomo, pecho, hombros y cuello quedan amarrados todos con todos, y el pecho tapiado le hace bulto
function tieso(V){if(!V||V.tieso)return;V.tieso=1;const C=V.cae,I=V.nom.map((k,i)=>/^(cadera|lomo|pecho|omo.|cuello0|[RL][DT]0)$/.test(k)?i:-1).filter(i=>i>=0&&!C.x[i]);
  for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++)C.L.push([I[i],I[j],1]);V.gr=Array.from(V.gr);for(const[k,g]of[["cadera",0.2],["lomo",0.24],["pecho",0.36],["cuello0",0.2],["ca",0.13]])if(V.idx[k]!==undefined)V.gr[V.idx[k]]=g;}
const delante=(e,x,z)=>pesRel(e,x,z)[0]>0;
Object.assign(JEFX.tabique,{anima,impacto(e,z){e.zm.gp=Math.min(1,(e.zm.gp||0)+(z?0.4:0.1));e.zm.gl=Math.random()*2-1;return z||tabBotado(e.pes)||!delante(e,st.x,st.z)?"hit":"clang";},
  // de frente: la cara y las manos que lo sujetan. El lomo, solo por detrás o botado
  apunta:(e,...r)=>{const z=pesApunta(e,...r),b=tabBotado(e.pes),f=delante(e,r[0],r[2]);return z===1?(b||!f?1:0):z===3?(tabMuro(e)&&!b?3:0):z===2?(f||b?2:0):0;},cae:e=>{tieso(e.zm.K?.V);pesCae(e,0.45);},caidos(){},probar:pesProbar});
Object.assign(PLI_,{TAB,TabCuerpo,TAB_A0:A0,sacude,tieso});
}
