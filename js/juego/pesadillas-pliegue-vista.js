/* Metrorunners · js/juego/pesadillas-pliegue-vista.js — el cuerpo de El Pliegue: lo mueve el mismo motor de La Prometida y El Portón (bestia-marcha.js), a su porte.
   Nada está grabado: cada mano se clava donde pisa, el cuerpo cuelga de resortes y el pelo pesa. Las reglas (pesadillas-pliegue.js) dicen qué hace; acá se decide cómo se ve.
     abanico   diez varillas que nacen del espinazo con piel plegada entre ellas. Cerrado es su caparazón; parado y abierto tapa el pasillo; se cierra hacia adelante como un libro
     tamaño    el motor piensa en bestias de 60 m: aquí todo va en unidades de 1/PLI.E metros y con el tiempo apurado PLI.T veces, así pesa como algo de su porte
   Modelo: tools/blender/pesadillas/citypoint (PG, GH, GA y hace_g). Solo navegador. Script clásico: va después de pesadillas-citypoint-vista.js. */
"use strict";
{
const PLI={E:40,T:5.6,NB:5,claro:1.75,
  // varillas: ángulo desde la cabeza hacia afuera, abiertas · cerradas: hacia dónde apunta cada una [afuera, arriba, atrás] y hacia dónde mira su piel
  ang:[15,41,67,93,119],
  cerrada:[[[0.05,-0.42,0.9],[0.1,-0.9,-0.42]],[[0.14,-0.5,0.86],[-0.25,-0.86,-0.42]],[[0.2,-0.58,0.79],[-0.55,-0.72,-0.38]],[[0.25,-0.62,0.74],[-0.8,-0.5,-0.2]],[[0.26,-0.7,0.66],[-0.93,-0.3,0]]]};
const G=Math.PI/180,{sat,sua,su2,lerp,Resorte}=BESTIA_M,V3=THREE.Vector3,Qt=THREE.Quaternion;
const CARA=/*datos*/{h:"cabeza",x:0,z:-34.6,y:41.5,a:18.5,max:8,m:"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHR0cHBoYGBYWFRUUEhMTExMRERITFBQVFx4hJSctOzw8PDstKSUhHhgVFBQTExISEhISEhQVFhYXFxcYGRobHUxMS0hFQD07OjApJyUkJCQkJSYnKCorLjM1OT0/Q0ZHR0dFQz87OTUzLisqKCcmJSUkJCQmKCouOzs+QENIS0xsbGllX1hTT05OQzIvLS0sLC0uLy8wMTM1OTw+QkNHSElJR0c/Pjw4NTMxMC8vLS0sLC0tLzJETU1PU1hfZWlsg4OBenNpYl9cV0k9NDIyMTExMjIyMTEzNTk8PkJDR0hJSUdHPz48ODUzMTIyMjIxMTExMjQ7SVddXmJqc3uBg5iYlo6FenFoXlhOQTs5ODY2NjY2NjEwMDE3OT5BQRoZSEhHRz09NzY1MjEyNjY2NjY2ODk7QU5YXmhxeoWOlZisrKmgk4h6a2VbUkdBPjw8PDw9Pj9AQD8QDw4ODg0NeHh4cw0NDQ4PED9AQD8+PTw8PD0+QUhSW2VseIiToKmswMC9sqGPfnFqYFhRSkVDQ0JDQ0RGSExQVFpkbG96foCAgH56cGtkWlVQTEhFRENDQ0NERktSWWBqc36PobC8wNLSzsKxnIl7cWliW1ZRTUpKSkpLTVBTV11kanV6g4yPj46Mg3l1amRdV1NQTUxKSkpLTVFXXWJqcXyKm7HCz9Lb29fNvaaShHpxamRfWlZTUVFRUlNWWl9ka3J6gYOMmZmZjIOBenJrZF9aVlRSUVFRU1ZaX2RrcnqEkqa8zdfb3NzZz7+rmIuAeHFqZGBcWFZWV1hZXF9la3F6gIWGn7CwsJ+GhIB6cWtlX1xZWFdWVlhcYGRqcXmBi5iswNDZ3Nzc2c+/rJqOhHt0bmhjYWFhXVtcXmBkanJ5gIWIiqGwsLChioeFgXpyamRhXlxbXWFhYWNobXR7hY6brMDQ2dzc3NjPv6yajoV7dW5oaWlpZmJfXmBkho2UmZubnqG1u7u6spubmpeUeW9oZGBfX2JmaWlpaG51fIWOm6zAz9jc19fTyryqmo6Fe3Vuamxsa2xvdnh7gIaNlJmcoaiptbu7urKqqJ+XlZCJgnx4dXNtaWpsbGpudXyFjpqqvMvT1svLyMCxpJaMg3t0bm1ubmtsb3Z4e4CGjJSZnKKrt7y8trOwsKyil5WQiYJ8eHVzbWpqbm5tbnR7g4yXo7K/yMu7u7iupZuRiIB4cWxtbm5ra21xdHV5foSMlaCrtr29vbq/v7+6"+
"saidlIuDfXl2cW1qa25ubWxyeICIkJqlsbi7pqaknpiRiYJ6dG5pbW5ubmxra3BydXuDjJWgq7a9vb26v7+/urGonZSLg315dnBtbW5ubm1qbnR6gomRmJ6kppebnJyYjoR9dnBsZ2Vubm5sa2tvcXR5gYmVoKqxtri4uLm6ureupJmPh4B7eHZwbW1ubm5kaGxxdn2EjpicnJuWm5ycmI6EfHVva2dlYmBpaWdlam5zeH+JlaCqsba4uLi4uLeyqqGWi4B4c29rZ2dpaWBiZGdrb3V7hI6YnJyblJqbm5aMgnlzbmpnZWJgX2BjZWpucnd+h5GcpayytLS0tLSzsKiflIl/eHJva2ZjYV9gYmRnam5zeYKMlpubmo2NjY2JhH13cWxoZWNiYF9fYGNma3B2fYeRnKWssLKzs7Oxrqmgl4yCeXJtaWVjYF9fYGJkZmhtcXd9hImNjY2IiIeFgn55c25qZ2RiYV9eXV9jZmtwdXuDjJafpq2wsLCvraumnpaMgnlybWhkYV5dXl9hY2Rnam90eX6ChIaIg4OCgH16dnFtaGViYF9eXVxeYGJmam50e4SMlp6kqKioqKejnpePhnx1bmllYl9dXF1eX2BiZWhtcXZ7fYCCg319e3l4dXJtaGViX11cW1pZWltdX2NnbXR9h5CXnJ+hoaGfnJeQhn11bmhjYF1bWllZW1xeX2JlaG1xdnh5e31zc3JycG5qZmJfXFpZV1ZVVFVWWFpeYmdud36HjpKWmJiYlpKNh352bmliXlpYVlVUVVZXWVtdYGNma25xcnJzZWVlZWVjYF1aV1VTUVBOTU1OTlBTVlpfZWtyeH6Dh4mJiYeDfXhya2VfWlZTUE5NTU1OUFFTVVhbXmFkZGVlZVBRU1NTU1FPTUxKR0ZEQ0NCQkNFR0lNUFVZX2RpbG5xcXBubGlkYFlVUExKR0ZEQkJCRERGR0pMTVBRU1NTU1E0NDU1NTU1NDQzMzIxMDAwLzAxMjI0NTc7PUFDRkhKTExMS0pGREI+PDg2NTMyMTAvMDAxMjIzMzM1NTU1NTU0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="};{const s=atob(CARA.m);CARA.m=Uint8Array.from(s,q=>q.charCodeAt(0));}
const pelos=[];for(let i=0;i<10;i++)pelos.push(Array.from({length:6},(_,k)=>"pelo"+i+"_"+k));
const cuerpo=H=>({nombre:"El Pliegue",H,centro:[0,42,0],largo:51,mano:7.6,lejos:0.9,baja:13,
  patas:[{k:"RT",f:0,abre:0.5,alza:0.8,tam:0.75,r0:4.6},{k:"RD",f:0.56,del:true,corre:4,fuera:0.3,r0:5},{k:"LT",f:0.5,abre:0.5,alza:0.8,tam:0.75,r0:4.6},{k:"LD",f:0.06,del:true,corre:4,fuera:0.3,r0:5}],
  paso:{v:15,w:0.9,ac:1e4,fr:1e4,aw:1e4,radio:16,T0:5.4,T1:3.7,corre:{k:2.6,T:0.5},pisa:0.52,max:3,min:0.9,tol:3.4,alza:7.5,salida:0.04,llega:0.08,curva:0.46,cae:2,suelta:2.5,cuelga:52,toca:8,dedos:26,abanico:20,apoya:0.07,talon:0.62,sale:38,sigue:0.42,carga:0.26,gira:0.42,rola:5,inclina:0.1,bote:1.1,boteF:0.7,agacha:3,estira:0.965,sube:9,terreno:0.5,golpe:1.7,golpeRol:0.045},
  res:{lado:[2.2,0.85],lar:[2.6,0.8],suelo:[3,1],yaD:[4,0.9],yaT:[4,0.9],roD:[3,0.7],roT:[3,0.7],pit:[2.5,0.68],rol:[2.4,0.65],y:[2.9,0.6],cabY:[2.6,0.8],cabP:[2.8,0.75],cabX:[3.4,0.35],cue:[2.6,0.7],cabR:[1.8,0.75],boca:[3.6,0.6]},
  quieta:{lado:1.1,aire:6.5,sube:0.5,pecho:1.6},omo:[{h:"omoR",pata:"RD",k:0.5,sube:5},{h:"omoL",pata:"LD",k:0.5,sube:5}],
  cuello:["cuello0","cuello1","cuello2"],cabeza:{nuca:0.9,maxY:1.1,maxP:0.8,base:-6,vaga:20,antes:0.3,anda:-5,bote:2.6,fase:1.8,ladea:9,nivel:0.8,golpe:0.8,golpeAbierta:0.3,boca:0.42,bocaR:0.05,w:[0.28,0.33,0.39],c:[1,0.9,0.8]},
  boca(b,x,cab){b._pon("quijada",b.q[4].setFromAxisAngle(b.u[0].set(1,0,0),-(x-0.62)*0.85).premultiply(cab.Q));}, // 0,62: como está esculpida
  cara:[CARA],cadenas:pelos,golpe:{y:3,lado:0.08,pit:0.07,cab:1.6},gestos:{},extra:(b,dt)=>b.fan&&b.abanico(dt)});

const EY=new V3(0,1,0),EZ=new V3(0,0,1),_a=new V3(),_b=new V3(),_c=new V3(),_n=new V3(),_p=new Qt(),_q=new Qt(),_r=new Qt(),_m=new THREE.Matrix4(),_s=new V3();
// marco del abanico en el cuerpo en reposo: hacia la cabeza y hacia el vientre
const FV=new V3(0,0.418,-0.908),FW=new V3(0,-0.908,-0.418);
const marco=(q,d,n)=>{_a.copy(d).normalize();_b.copy(n).addScaledVector(_a,-_a.dot(n)).normalize();return q.setFromRotationMatrix(_m.makeBasis(_a,_b,_c.crossVectors(_a,_b)));};
const VAR=[];for(const s of[1,-1])for(let i=0;i<PLI.NB;i++){
  const g=PLI.ang[i]*G,d=new V3(Math.sin(g)*s,0,0).addScaledVector(FV,Math.cos(g)),A=marco(new Qt(),d,FW),[c,n]=PLI.cerrada[i],B=marco(new Qt(),new V3(c[0]*s,c[1],c[2]),new V3(n[0]*s,n[1],n[2]));
  VAR.push({s,i,l:s>0?"R":"L",d,eje:new V3().crossVectors(d,FW).normalize(),cerrada:B.multiply(A.invert())});}

class PliCuerpo extends Bestia{
  constructor(huesos,H,o){super(THREE,huesos,cuerpo(H),o);
    this.fan=VAR.map(v=>({v,h:this._r("f"+v.l+v.i),g:this._r("g"+v.l+v.i),ab:new Resorte(3.4-v.i*0.16,0.62),ci:new Resorte(4.2-v.i*0.15,0.6),li:0,la:new V3(),ve:0}));
    this.o={par:0,ab:[0,0],cie:0,man:null,boca:0.42,baja:0,ade:0,lado:0,rol:0,cue:0,tie:0};this.par=new Resorte(2.7,0.72);}
  // lo que pide cada acción pasa por los resortes del motor: nunca hay un salto entre dos posturas
  _cuadro(dt,m){
    if(!this.fan)return super._cuadro(dt,m);const O=this.o,P=this.post,p=this.pa=this.par.a(O.par,dt),q=Math.max(0,p);
    P.pit=58*p-O.ade*0.5;P.agacha=-20*q+O.baja;P.lar=19*q-O.ade;P.lado=O.lado;P.rol=O.rol;P.cuello=-9*q+O.cue;P.boca=O.boca;P.cabP=O.tie?Math.sin(this.t*31)*2.2*O.tie:0;P.cabR=O.tie?Math.sin(this.t*23+1)*4*O.tie:0;P.pecho=O.tie?Math.sin(this.t*27)*1.3*O.tie:0;
    // una mano que quedó muy atrás (arrancó de golpe, la empujaron) no arrastra el cuerpo al suelo: da el paso ya
    let n=0;for(const P of this.pat)if(P.aire)n++;if(q<0.5)for(const P of this.pat){if(P.aire||P.man||n>2||P.mun.distanceTo(P.h0.P)<P.L*1.0)continue;n++;const r=this._meta(P,0.9,this.u[0]);P.aire=true;P.s_=0;P.fi=null;P.dur=0.8;P.de.copy(P.pos);P.rde=P.rum;P.th0=P.th;P.a_.copy(this.u[0]);P.ra=r;P.alto=this._alto(P);P.ant=null;}
    super._cuadro(dt,m);
  }
  // parado, las manos quedan libres: van a donde pide la postura, atrasadas por su peso
  libres(si){for(const P of this.pat)if(P.del){const M=P.man;if(si){if(M&&M.pose)continue;P.man={pose:1,x:P.hm.P.clone(),v:new V3(),t:0};P.aire=true;P.s_=0.5;}
    else if(M&&M.pose){P.man=null;const c=Math.cos(this.rumbo),s=Math.sin(this.rumbo);this._parte(P,this.x+P.an.x*c+P.an.z*s,this.z-P.an.x*s+P.an.z*c,this.rumbo,1.5+(P.s>0?0:0.35),0);}}}
  _golpea(P,dt){
    const M=P.man;if(!M.pose)return super._golpea(P,dt);M.t+=dt;const R=this.o.man||[0.4,-0.72,-0.42,0],e=P.s,r=this.rumbo,c=Math.cos(r),s=Math.sin(r),tr=1+0.03*Math.sin(this.t*1.3+e);
    _a.set(e*R[0]*P.L,R[1]*P.L*tr,R[2]*P.L*tr);_b.set(_a.x*c+_a.z*s,_a.y,-_a.x*s+_a.z*c).add(P.h0.P);const w=(this.o.rapMan||3.6);M.v.addScaledVector(_c.subVectors(_b,M.x),w*w*dt).multiplyScalar(Math.exp(-1.5*w*dt));M.x.addScaledVector(M.v,dt);
    const to=R[3];_n.set(e*0.25,Math.cos(to),Math.sin(to));_b.set(_n.x*c+_n.z*s,_n.y,-_n.x*s+_n.z*c).normalize();P.nor.lerp(_b,1-Math.exp(-dt*5)).normalize();P.rum+=(giroCorto(r+e*(R[4]||0)-P.rum))*(1-Math.exp(-dt*5));P.th=lerp(P.th,0,1-Math.exp(-dt*5));P.cu+=((R[5]??0.2)+0.09*Math.sin(this.t*2.1+e*1.4)-P.cu)*(1-Math.exp(-dt*4.5));P.car=Math.max(0,P.car-dt*3);
    _p.setFromUnitVectors(EY,P.nor).multiply(_q.setFromAxisAngle(EY,P.rum));P.pos.copy(P.wr).applyQuaternion(_p).negate().add(M.x);P.a_.copy(P.pos);P.a_.y=P.de.y=this.suelo(P.pos.x,P.pos.z);P.s_=0.5;
  }
  abanico(dt){
    const O=this.o;
    for(const f of this.fan){const v=f.v,ab=O.ab[v.s>0?0:1],pa=this.H[f.h.pa],at=1-v.i*0.03;
      const a=f.ab.a(ab*at+0.012*Math.sin(this.t*0.9+v.i*0.7)+(this.res||0)*0.02,dt),ci=f.ci.a(O.cie+f.li*0.9,dt),q=_p.copy(v.cerrada).slerp(_r.identity(),Math.min(1.06,Math.max(-0.04,a)));
      // al frenar o doblar, las puntas llegan después
      const h=f.h;_a.copy(h.o).applyQuaternion(pa.Q).add(pa.P);if(!f.ya){f.la.copy(_a);f.ya=1;}const vx=dt>0?_b.subVectors(_a,f.la).divideScalar(dt):_b.set(0,0,0);f.la.copy(_a);_c.copy(v.d).applyQuaternion(q).applyQuaternion(pa.Q);_n.copy(v.eje).applyQuaternion(q).applyQuaternion(pa.Q);const lag=clamp(_s.crossVectors(_c,vx).dot(_n)*0.006,-0.22,0.22);f.ve+=(lag-f.ve)*(1-Math.exp(-dt*4));
      q.multiply(_q.setFromAxisAngle(v.eje,ci*1.05*(0.62+0.09*v.i)+0.06*a-f.ve)); // ci: cuánto se cierra hacia adelante
      this._pon(h.i??(h.i=this.N[h.n]),_r.copy(pa.Q).multiply(q));
      this._pon(f.g.i??(f.g.i=this.N[f.g.n]),_q.setFromAxisAngle(v.eje,ci*0.55-(1-Math.min(1,Math.max(0,a)))*0.10-f.ve*1.4+(O.tie?0.03*O.tie*Math.sin(this.t*37+v.i*2):0)).premultiply(_r));
    }
  }
  _escribe(){if(this.pinta)this.pinta();}
}
const nombre=n=>n==="ca"?"cabeza":n==="xq"?"quijada":/^x[RL][DT]/.test(n)?n.slice(1):n[0]==="p"&&n[2]==="_"?"pelo"+n.slice(1):n;
function arma(e,m,Cuerpo=PliCuerpo,E=PLI.E){
  const K=m.K,HU=K.V.HU,H=[],hu={};for(const k of K.V.nom){const n=nombre(k);H.push([n,HU[k][0]?nombre(HU[k][0]):null,HU[k].slice(1).map(x=>x*E)]);hu[n]=K.h[k];}
  const B=new Cuerpo(hu,H,{x:e.x*E,z:e.z*E,rumbo:e.g.rotation.y,suelo:()=>e.y*E,alPisar:(P,f)=>{if(pesSeVe(e.x,e.z,18)<24)pesOye(e,"pisada",(P.del?0.5:0.32)*(0.5+f));}});
  B.pesa=4; // al bajar de golpe, el pelo no se le para
  B.pinta=()=>{const s=e.sc||1;for(const h of B.H){const b=h.b;if(h.pa<0){const c=Math.cos(e.g.rotation.y),q=Math.sin(e.g.rotation.y),dx=h.P.x/E-e.x,dz=h.P.z/E-e.z;b.position.set((dx*c-dz*q)/s,(h.P.y/E-e.y)/s,(dx*q+dz*c)/s);b.quaternion.setFromAxisAngle(EY,B.rumbo-e.g.rotation.y);continue;}
    const p=B.H[h.pa];_q.copy(p.Q).conjugate();b.quaternion.copy(_q).multiply(h.Q);if(h.pa===0||h.suelto)b.position.copy(h.P).sub(p.P).applyQuaternion(_q).divideScalar(E);else b.position.copy(b.userData.p);}};
  return B;
}
window.PLI_={PLI,PliCuerpo,arma,VAR};
/* ---- qué pide cada acción ---- */
const A0={par:0,ab:[0,0],cie:0,man:null,boca:0.42,baja:0,ade:0,lado:0,rol:0,cue:0,tie:0,rapMan:3.6};
const LISTA=[0.52,0.10,-0.52,0.75,-0.25,-0.22],COLGADA=[0.30,-0.80,-0.30,-0.9,0.1,0.35],JUNTA=[0.10,-0.18,-0.86,0.35,0.35,0.3];
function pide(e,a,m,B){
  const C=PES_T.pliegue,u=a.t,O=B.o;Object.assign(O,A0);O.ab=[0,0];const lado=a.x[0]&1;
  switch(a.acc){
    case"zarpa":{const T=C.zarpa*C.ritmo[a.x[1]];O.boca=0.75;const q=sat((u-0.05)/0.3);O.par=u<T-0.13?(a.x[1]===1?0.42:0.3)*q:-0.06;O.ade=u<T-0.13?-4:9;O.rol=(lado?-1:1)*(u<T-0.13?-6:5);O.ab=u<T-0.13?[0.10,0.10]:[0.02,0.02];O.cue=u<T-0.13?5:-3;break;}
    case"abre":{const q=u/C.abre;O.tie=q>0.55?(q-0.55)*1.4:0;O.par=q<0.22?-0.10:1;O.baja=q<0.22?6:0;O.ab=q<0.30?[0,0]:[1,1];O.cie=q>0.35?-0.16*sat((q-0.35)*2):0;O.man=LISTA;O.boca=q<0.3?0.2:0.98;O.cue=q>0.4?3:0;break;}
    case"cierra":{O.par=0.72;O.ab=[1,1];O.cie=1.18;O.man=JUNTA;O.rapMan=7;O.boca=u<0.22?1:0.1;O.ade=11;O.baja=5;break;}
    case"expuesto":{const q=u/C.expuesto;O.par=0.9;O.ab=[0.8,0.8];O.cie=0.12+0.05*Math.sin(u*5);O.man=COLGADA;O.boca=0.7+0.12*Math.sin(u*6);O.cue=-5;O.rol=2.5*Math.sin(u*2.1);break;}
    case"dolida":{const z=C.dolida-u<0.35;O.par=z?0:0.62;O.ab=[0.5,0.38];O.cie=-0.12;O.boca=0.9;O.baja=u<0.25?-2:z?4:9;O.cue=u<0.3?16:-9;O.rol=u<0.35?7:3+2*Math.sin(u*1.9);O.tie=0.6*Math.exp(-u*1.6);O.man=COLGADA;break;}
    case"raspa":case"corre":{const s=lado?1:-1,q=a.acc==="corre"?1:sua(u/(C.raspa*0.7));O.ab=lado?[0.04,0.74*q]:[0.74*q,0.04];O.baja=a.acc==="corre"?4:9*q;O.ade=a.acc==="corre"?6:-9*q;O.rol=s*5*q;O.boca=a.acc==="corre"?0.95:0.3;O.tie=a.acc==="raspa"?q*0.7:0;O.cue=-6*q;break;}
    case"derrapa":{O.ab=[0.2,0.2];O.baja=7;O.ade=-7;O.boca=0.6;break;}
    default:O.boca=e.prov>0?0.52:0.36;if(e.prov>0)O.ab=[0.03,0.03];
  }
  if(e.stun>0.2&&a.acc==="anda"){O.baja=6;O.cue=-10;}
}
Object.assign(PES_POSE,{pliegue(e,a,m){m.rap=10;m.e_=e;}});
Object.assign(PES_FORMA,{pliegue(a,m,h,c,e){
  const E=PLI.E,T=PLI.T,dt=-Math.log(1-Math.min(0.9,c))/10;let B=m.cue;if(!B||m.cueR!==m.R){B=m.cue=arma(e,m);m.cueR=m.R;}
  pide(e,a,m,B);const C=PES_T.pliegue,s=Math.sin(e.g.rotation.y),co=Math.cos(e.g.rotation.y),va=-(m.vx*s+m.vz*co),de=clamp(giroCorto(e.g.rotation.y-B.rumbo),-0.6,0.6);
  // manos: libres si está parado; si no, zarpazos que caen justo cuando las reglas dicen
  B.libres(B.o.par>0.5);
  if(a.acc==="zarpa"&&m.zar!==a.n){m.zar=a.n;const k=(a.x[0]&1?"L":"R")+"D",P=B.pat.find(p=>p.k===k);if(!P.man){const o=pesMiraA(e,7),pp={x:0,z:0},D=C.zarpa*C.ritmo[a.x[1]];B.manotazo(k,{alto:a.x[1]===1?50:42,sube:0.42*T,fija:(D-0.55)*T,cae:0.13*T,queda:0.22*T,vel:60,peso:0.9,blanco:()=>{const r=e.g.rotation.y,d=o?clamp(Math.hypot(o.x-e.x,o.z-e.z)-0.12,1,C.llega-0.15):1.35;pp.x=(e.x-Math.sin(r)*d)*E+Math.cos(r)*P.s*2.5;pp.z=(e.z-Math.cos(r)*d)*E-Math.sin(r)*P.s*2.5;return pp;},alPegar:()=>{pesOye(e,"martillazo",0.5);puff(pp.x/E,e.y+0.08,pp.z/E,9,0x8c8478,2,0.7,1.6,0.7);}});}}
  if(a.acc!=="zarpa"&&m.zar&&B.pat.some(P=>P.man&&!P.man.pose&&P.man.et<2)){B.suelta();m.zar=0;}
  // la golpearon: el cuerpo acusa
  if(m.gp>(m.gpA||0)+0.12)B.empuja({y:2.4*m.gp,lado:0.05*(m.gl||0),pit:B.pa>0.5?0.07:0.03,cab:1.1});m.gpA=m.gp;
  const mi=a.acc==="corre"?null:pesMiraA(e,e.prov>0?26:7),mm={avance:0,giro:0,mira:mi?{x:mi.x*E,y:(mi.y+1.5)*E,z:mi.z*E}:null};
  if(dt>0){const D=B.D.paso;mm.avance=va*E/T/D.v;mm.giro=de/Math.max(0.03,dt)*0.22/T/D.w;let q=Math.min(dt,0.1)*T;while(q>1e-5){const z=Math.min(q,0.1);B.mueve(z,mm);q-=z;}
    const k=1-Math.exp(-14*dt);B.x+=(e.x*E-B.x)*k;B.z+=(e.z*E-B.z)*k;B.rumbo+=giroCorto(e.g.rotation.y-B.rumbo)*k;roce(e,a,m,B,dt);}
}});
// donde una varilla toca muro o cielo raso no lo cruza: se dobla hacia adelante, y raspa
function roce(e,a,m,B,dt){
  const E=PLI.E,PU=m.K.V.PU;let n=0;for(const f of B.fan){const t=f.t_||(f.t_=new V3().fromArray(PU["g"+f.v.l+f.v.i]).multiplyScalar(E).sub(f.g.r));if(f.ab.x<0.25){f.li=Math.max(0,f.li-dt*3);continue;}
    _a.copy(t).applyQuaternion(f.g.Q).add(f.g.P).divideScalar(E);const d=pointInBox(_a.x,_a.y,_a.z,0.03);f.li=d?Math.min(1.1,f.li+dt*7):Math.max(0,f.li-dt*0.8);if(d&&Math.random()<dt*(a.acc==="corre"?22:5)&&n++<2){puff(_a.x,_a.y,_a.z,3,a.acc==="corre"?0xc8b8a0:0x8c8478,1.4,0.5,1.2,0.5);}}
  if(n&&a.acc==="corre"&&(m.ras=(m.ras||0)-dt)<=0){m.ras=0.16;pesOye(e,"arrastre",0.9);}
}

/* ---- piel ---- el mismo detalle que las bestias grandes: piel, carne o hueso según el azul del mapa. Aquí el modelo viene en metros */
function piel(mt){
  const antes=mt.onBeforeCompile;mt.side=THREE.DoubleSide;mt.shadowSide=THREE.BackSide;mt.onBeforeCompile=sh=>{besConDetalle(sh,{esc:PLI.E,k:0.75});
    sh.vertexShader=sh.vertexShader.replace("mat3(skinMatrix)","mat3(pesM)");
    // rojo: hasta 0,24 es sombra propia; más arriba, luz. El pelo (azul 0,25) no lleva detalle y mira hacia afuera por las dos caras
    sh.fragmentShader=sh.fragmentShader.replace("smoothstep(.12,.75,texture2D(metalnessMap,vMetalnessMapUv).r)","smoothstep(.12,.75,texture2D(roughnessMap,vUv).r*4.18)").replaceAll("texture2D(metalnessMap,vMetalnessMapUv)","texture2D(roughnessMap,vUv)")
      .replace("#include <roughnessmap_fragment>",`{float az=texture2D(roughnessMap,vUv).b;if(abs(az-.25)<.06&&texture2D(roughnessMap,vUv).r<.5)diffuseColor.rgb=vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.,.95,.9);else diffuseColor.rgb=min(vec3(.86),diffuseColor.rgb*${PLI.claro.toFixed(2)});}\n#include <roughnessmap_fragment>`) // pálida: que la linterna la encuentre
      // la linterna se modera con lo que está cerca (CONFIG.linterna.cerca); a esta hay que verle la cara justo ahí
      .replace("#include <aomap_fragment>","{float ce=mix(2.4,1.,smoothstep(1.,3.6,length(vViewPosition)));reflectedLight.directDiffuse*=ce;reflectedLight.directSpecular*=ce;}\n#include <aomap_fragment>")
      .replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\nmetalnessFactor=0.;totalEmissiveRadiance+=diffuseColor.rgb*max(0.,texture2D(roughnessMap,vUv).r-.3)*vec3(1.,.72,.5);").replace("#include <normal_fragment_begin>","#include <normal_fragment_begin>\nif(abs(texture2D(roughnessMap,vUv).b-.25)<.06)normal*=faceDirection;").replace("#include <lights_physical_fragment>","#include <lights_physical_fragment>\nif(abs(texture2D(roughnessMap,vUv).b-.25)<.06){material.roughness=max(material.roughness,.62);material.specularColorBlended*=.35;material.specularF90*=.2;}");
    antes(sh);};mt.customProgramCacheKey=()=>"pesPli";
}
Object.assign(PESP,{pliegue:{mancha:1,largoM:1.5,raiz:"raiz",pecho:"pecho",zanc:1.2,apoya:0.6,sube:0.1,peso:0,L:[],radio:1.9,debil:[[1,"pecho",[0,-0.27,-0.24],0.24],[2,"ca",[0,0.03,-0.07],0.19]],
  grosor:{cadera:0.2,lomo:0.2,pecho:0.26,cu:0.11,ca:0.13,om:0.16,RD:0.1,LD:0.1,RT:0.09,LT:0.09,f:0.05,g:0.03,p:0.03,raiz:0.05},piel:{comun:true,viste:piel,espera:()=>{if(!SIN_DIBUJO&&!PLI.cal){avpCalienta(PLI.cal=new THREE.Group());scene.add(PLI.cal);}return _isHttp?besDetalle():null;}}}});

/* ---- lo que se mueve donde va a pegar ---- nada pintado: el piso avisa con avisos-piso.js, sin trizarse (bajo techo solo salta polvo y gravilla). Cubre lo que alcanza de verdad, de muro a muro.
   abre: hasta donde llega el salto. raspa: el pasillo entero, menos el hueco del lado cerrado. */
function avisa(e,m,a,dura,l0,l1,w0,w1,sig=a.acc==="abre"?"cierra":"corre",tp=a.acc==="abre"?PES_T.pliegue.pega:1e9,mas){ // l: m hacia adelante · w: m hacia su derecha · sig: la acción en que cae el golpe, a los tp s
  const g=CP_FRENTE(e),c=Math.cos(g),s=Math.sin(g),w=(w0+w1)/2,n=a.n,S=avpBanda({x:e.x+c*l0-s*w,z:e.z+s*l0+c*w,y:e.y,a:g,len:l1-l0,w:(w1-w0)/2,grieta:0,luz:0,...mas});const a0=a.acc;let k=0,ac=a0;
  // vive mientras dure lo que anuncia: si la quiebran, muere o se va, se apaga sola
  ZA._.add({step(dt){const p=e.pes;if(e.dead||!enemies.includes(e))return false;if(p.acc!==ac){if(ac!==a0||p.acc!==sig)return false;ac=p.acc;}
    k=Math.min(1,k+dt/dura);S.paso(k);if(ac===sig&&p.t>=tp){S.pega();return false;}return true;},end(){S.fin();}});m.avN=n;
}
Object.assign(PLI_,{avisa,piel});
function zona(e,a,m){
  const C=PES_T.pliegue;if(m.avN===a.n||SIN_DIBUJO)return;const lados=t=>[-Math.min(t,pliLibre(e,-1,t)),Math.min(t,pliLibre(e,1,t))];
  if(a.acc==="abre"&&a.t>=C.fija){const[i,d]=lados(C.ancho);avisa(e,m,a,pesDura(a,C,"abre")+C.pega-C.fija,0,C.abanico+C.avanza*(pesDura(a,C,"abre")-0.25-Math.max(C.fija,C.abre*0.5)),i,d);}
  if(a.acc==="raspa"&&a.t>=pesDura(a,C,"raspa")-0.5){const l=a.x[0]?-1:1,q=pliLibre(e,l,C.ala),g=CP_FRENTE(e),L=Math.min(16,rayoMuro(e.x,e.y+1,e.z,Math.cos(g),0,Math.sin(g),16));if(L>1.5)avisa(e,m,a,0.5,0.6,L,l>0?-C.hueco:-q,l>0?q:C.hueco);}
}
function alPegar(e){const C=PES_T.pliegue,r=e.g.rotation.y,fx=-Math.sin(r),fz=-Math.cos(r);for(let i=0;i<5;i++)for(const l of[-0.8,0,0.8])puff(e.x+fx*(0.5+i*0.35)+Math.cos(r)*l,e.y+0.1,e.z+fz*(0.5+i*0.35)-Math.sin(r)*l,4,0x8c8478,2.6,0.8,1.6,0.8);
  const d=Math.hypot(st.x-e.x,st.z-e.z);if(d<12)st.shake=Math.max(st.shake||0,0.6*(1-d/12));}

/* ---- sonido ---- papel grueso, hueso y muro raspado; nada agudo */
PES_SFX.portazo=v=>{_noiseBurst(0.36,520,"lowpass",0.8,0.42*v,110);tone(78,30,0.34,"sine",0.24*v);for(let i=0;i<5;i++)audLuego(()=>{if(!paused)_noiseBurst(0.05,900+i*140,"bandpass",2,0.08*v,420);},30+i*28);};
PES_SON.pliegue={zarpa:[["ataca",0.7],["cruje",0.6]],abre:[["estirada",1.6],["ruge",0.7]],cierra:[["hoja",1.3],["portazo",1.4]],expuesto:[["inhalan",0.7]],dolida:[["grunido",1.2],["estirada",0.7]],raspa:[["arrastre",1.3],["grunido",0.8]],corre:[["ruge",0.8],["arrastre",1]],derrapa:[["arrastre",1.1]]};

const anima=(e,dt)=>{if(enRed)pliMide(e,PES_T.pliegue);const m=e.zm,a=e.pes;pesAnima(e,dt);if(!m.K)return;zona(e,a,m);if(a.acc==="cierra"&&a.t>=PES_T.pliegue.pega&&m.peN!==a.n){m.peN=a.n;alPegar(e);}};
Object.assign(JEFX.pliegue,{anima,impacto(e,z){e.zm.gp=Math.min(1.3,(e.zm.gp||0)+(z?0.45:0.14));e.zm.gl=Math.random()*2-1;return z||pliArriba(e.pes)?"hit":"clang";},
  apunta:(e,...r)=>{const z=pesApunta(e,...r);return z===1&&(!pliArriba(e.pes)||pesRel(e,r[0],r[2])[0]<0)?0:z;},cae:e=>pesCae(e,0.6),caidos(){},probar:pesProbar});
}
