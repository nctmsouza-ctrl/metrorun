/* Metrorunners · js/juego/jefe-sudario-anim.js — cómo se mueve el Sudario, en tres capas como el Ariete (jefe-ariete-anim.js):
   1. Guion: cada acción (e.sud.acc) es una lista de poses con su hora: anticipación, golpe y recuperación, fundida con lo que venía haciendo.
   2. Apoyos: camina lento y descoyuntado con los dos pies y los dos brazos, que usa de bastones. Lo apoyado no se mueve del suelo; brazos y piernas se
      resuelven hacia ahí (sudLlega), y los brazos se estiran más de lo que deberían.
   3. Resortes: la cabeza cambia de inclinación de golpe, y el pecho y la cadera acusan los tiros.
   Poses en la medida del modelo (1 = 5 m). Solo navegador. Script clásico: comparte el ámbito global con los demás js/. */
"use strict";
/* ca cadera [a la derecha, hacia abajo, adelante] · cr su giro · co columna · pe pecho · cu cuello · cb cabeza · mI y mD mano [hacia afuera, alto, adelante]
   pl manos apoyadas [I, D] · pI y pD pie [hacia afuera, adelante] · su pies sueltos · fa fauces abiertas · br bracitos estirados · hu hundido en la niebla. Giros con los signos de jefe-ariete-anim.js */
const SUD_N={ca:3,cr:3,co:3,pe:3,cu:3,cb:3,mI:3,mD:3,pl:2,pI:2,pD:2,su:1,fa:1,br:1,hu:1},SUD_I={};
let SUD_T=0;for(const k in SUD_N){SUD_I[k]=SUD_T;SUD_T+=SUD_N[k];}
const SUD_POSE={};
{
  // m: las dos manos por igual
  const D=(n,o,b)=>{const v=b?SUD_POSE[b].slice():new Float64Array(SUD_T);if(o.m){o.mI=o.mD=o.m;delete o.m;}for(const k in o){const q=o[k],i=SUD_I[k];if(Array.isArray(q))q.forEach((x,j)=>{v[i+j]=x;});else v[i]=q;}SUD_POSE[n]=v;};
  D("base",{ca:[0,0.1,0],cr:[-0.2,0,0],co:[-0.2,0,0],pe:[-0.22,0,0],cu:[0.05,0,0],cb:[0.08,0,0],m:[0.5,0.3,0.5],pl:[1,1],pI:[0.15,-0.06],pD:[0.15,-0.06],br:0.1});
  // niebla: se hunde agarrado del suelo y sale tirando de los brazos
  D("hunde",{hu:1,ca:[0,0.2,0],cr:[-0.1,0,0],pe:[0,0,0],cu:[0.3,0,0],m:[0.62,0.3,0.35]},"base");
  D("asoma",{hu:0.45,ca:[0,0.3,0.05],cr:[-0.45,0,0],co:[-0.4,0,0],pe:[-0.35,0,0],cu:[0.45,0,0],cb:[0.4,0,0],m:[0.6,0.3,0.45]},"base");
  D("yergue",{ca:[0,0.01,-0.02],cr:[0.02,0,0],co:[0.08,0,0],pe:[0.2,0,0],cu:[0.1,0,0],cb:[0.1,0,0],m:[0.8,0.75,0],pl:[0,0],br:0.8},"base");
  // mano larga
  D("rArma",{ca:[0.02,0.16,-0.1],cr:[-0.1,-0.3,0],co:[-0.1,-0.2,0],pe:[-0.05,-0.45,0],cu:[0,0.6,0],cb:[0,0.25,0.25],mD:[0.5,1.25,-0.6],pl:[1,0],pI:[0.16,0.2],pD:[0.17,-0.25]},"base");
  D("rArma2",{ca:[0.03,0.2,-0.15],pe:[0,-0.6,0],mD:[0.42,1.4,-0.8],cb:[0,0.3,0.4]},"rArma");
  D("rLanza",{ca:[0,0.24,0.18],cr:[-0.38,0.2,0],co:[-0.28,0.15,0],pe:[-0.3,0.35,0],cu:[0.35,-0.45,0],cb:[0.2,-0.2,0],mD:[0,0.3,2.2],pl:[1,0],pI:[0.16,0.28],pD:[0.17,-0.26]},"rArma");
  D("rTira",{ca:[0,0.14,-0.12],cr:[-0.1,-0.2,0],co:[-0.15,-0.1,0],pe:[-0.2,-0.3,0],cu:[-0.1,0.4,0],mD:[0.12,0.3,0.4],br:0.8},"rLanza");
  D("traga",{ca:[0,0.2,0],cr:[-0.3,0,0],co:[-0.32,0,0],pe:[-0.4,0,0],cu:[-0.3,0,0],cb:[-0.35,0,0.2],m:[0.3,0.3,0.42],pl:[0,0],br:1,pI:[0.18,0.02],pD:[0.18,0.02]},"base");
  D("traga2",{ca:[0,0.24,0.02],pe:[-0.48,0.08,0],cb:[-0.3,0.1,-0.25],m:[0.24,0.22,0.34]},"traga");
  // coro
  D("inhala",{ca:[0,0.03,-0.06],cr:[0.06,0,0],co:[0.14,0,0],pe:[0.36,0,0],cu:[0.2,0,0],cb:[0.2,0,0],m:[0.78,0.95,-0.05],pl:[0,0],fa:1,br:0.5},"base");
  D("inhala2",{ca:[0,0,-0.09],pe:[0.48,0,0],cu:[0.3,0,0],cb:[0.28,0,0],m:[0.72,1.2,-0.25]},"inhala");
  D("gAlto",{ca:[0,0.04,0.05],cr:[-0.08,0,0],co:[0,0,0],pe:[0.06,0,0],cu:[-0.2,0,0],cb:[-0.05,0,0],m:[0.75,0.6,-0.4]},"inhala");
  D("gBajo",{ca:[0,0.33,0.06],cr:[-0.5,0,0],co:[-0.35,0,0],pe:[-0.25,0,0],cu:[0.25,0,0],cb:[0.15,0,0],m:[0.7,0.3,0.4],pl:[1,1]},"inhala");
  // lágrimas: se tapa la cara con las dos manos, sacudiéndose, y al soltarlas echa la cabeza atrás
  D("llora",{ca:[0,0.12,-0.02],cr:[-0.12,0,0],co:[-0.12,0,0],pe:[-0.1,0,0],cu:[-0.35,0,0],cb:[-0.4,0,0.12],m:[0.2,1.22,0.85],pl:[0,0],fa:1,br:0.9},"base");
  D("llora2",{ca:[0,0.17,0],pe:[-0.16,0,0],cb:[-0.5,0,-0.14],m:[0.18,1.14,0.85]},"llora");
  D("llora3",{ca:[0,0.32,0.05],cr:[-0.24,0,0],co:[-0.24,0,0],pe:[-0.28,0,0],cu:[-0.4,0,0],cb:[-0.45,0,0.06],m:[0.14,0.9,0.95]},"llora2"); // el último sollozo la dobla entera
  D("lSuelta",{ca:[0,0.02,-0.05],cr:[0.05,0,0],co:[0.12,0,0],pe:[0.35,0,0],cu:[0.35,0,0],cb:[0.45,0,0],m:[0.95,1.3,0.1],pl:[0,0],br:0.5},"llora");
  D("agota",{ca:[0,0.24,0.04],cr:[-0.35,0,0],co:[-0.35,0,0],pe:[-0.4,0,0],cu:[-0.35,0,0],cb:[-0.3,0,0.15],m:[0.5,0.3,0.5],br:0},"base");
  // barrido de dedos: abre los brazos, baja y da la vuelta entera con los dedos a ras de piso
  D("bAbre",{ca:[0,0.1,-0.03],cr:[-0.05,0.25,0],co:[0,0.2,0],pe:[0.1,0.2,0],cu:[-0.1,-0.4,0],m:[0.95,1.05,-0.1],pl:[0,0],pI:[0.22,0.08],pD:[0.22,-0.1]},"base");
  D("bBaja",{ca:[0,0.4,0],cr:[-0.42,0.1,0],co:[-0.42,0.05,0],pe:[-0.35,0,0],cu:[0.4,0,0],cb:[0.35,0,0],m:[1.25,0.24,0]},"bAbre");
  D("bGira",{cr:[-0.42,0,0.06],co:[-0.42,0,0.04],pe:[-0.35,0,0],m:[1.38,0.24,0],su:1},"bBaja");
  // rendido: doblado sobre un papel que sostiene con las dos manos, y la cabeza que va de un renglón al otro
  D("lee",{ca:[0,0.2,-0.02],cr:[-0.24,0,0],co:[-0.24,0,0],pe:[-0.2,0,0],cu:[-0.02,0,0],cb:[-0.16,-0.2,0.12],m:[0.12,0.66,0.92],pl:[0,0],pI:[0.16,0.02],pD:[0.16,-0.1],br:0.55},"base");
  D("lee2",{cu:[-0.06,0,0],cb:[-0.22,0.22,-0.08],ca:[0.01,0.22,-0.02]},"lee");
  // recibir
  D("dolor",{ca:[0.05,0.16,-0.12],cr:[0.12,0.2,0.1],co:[0.2,0.15,0.08],pe:[0.35,0.2,0.1],cu:[0.3,0,0.2],cb:[0.35,-0.3,0.4],m:[0.12,1.5,0.4],pl:[0,0],br:0.6},"base");
  D("dolor2",{ca:[-0.04,0.24,0.02],cr:[-0.3,-0.15,-0.06],co:[-0.3,-0.1,0],pe:[-0.35,-0.15,-0.1],cu:[-0.2,0,-0.2],cb:[-0.3,0.3,-0.4],m:[0.1,1.15,0.5]},"dolor");
  // caer: de rodillas, se pliega y por dentro ya no queda nada (hu: el cuerpo se va abajo del piso y la tela, no)
  D("xCae",{ca:[0.03,0.42,0.04],cr:[-0.25,0.1,0.08],co:[-0.3,0,0],pe:[-0.35,0,0],cu:[-0.4,0,0.2],cb:[-0.4,0,0.3],m:[0.45,0.3,0.45],pl:[1,1],pI:[0.18,-0.2],pD:[0.18,-0.2],su:1},"base");
  D("xVacio",{ca:[0,0.5,0.1],cr:[-0.6,0,0],co:[-0.5,0,0],pe:[-0.4,0,0],cu:[-0.5,0,0],cb:[-0.4,0,0],m:[0.5,0.3,0.3],pl:[0,0],hu:0.39,br:0},"xCae");
}
const SUD_TRAS={
  mano:[[0,"rLanza"],[0.16,"rLanza"],[0.5,"agota"],[1.3,"base"]],
  traga:[[0,"traga"],[0.15,"yergue","f"],[0.45,"yergue"],[1.2,"base"]],
  gira:[[0,"bGira"],[0.12,"bBaja","f"],[0.5,"agota"],[1.1,"base"]]
};
// [poses con hora, segundos, s en que se funde]
function sudGuion(a,bajo,llora){
  const t=a.t,S=SUD.salta,G=llora?"lSuelta":bajo?"gBajo":"gAlto";
  switch(a.acc){
    case"nace":return[[[0,"hunde"],[0.5,"hunde"],[1.7,"asoma"],[2,"asoma"],[2.7,"yergue","f"],[3,"yergue"],[3.4,"base"]],t,0.02];
    case"disuelve":return[[[0,"base"],[0.3,"agota","f"],[S.disuelve,"hunde","g"]],t,0.15];
    case"oculto":return[[[0,"hunde"]],t,0.02];
    case"surge":return[[[0,"hunde"],[0.15,"hunde"],[0.75,"asoma","f"],[1.1,"yergue","f"],[1.5,"base"]],t,0.02];
    case"recoge":{const T=SUD.mano.aviso;return[[[0,"base"],[T*0.5,"rArma","f"],[T*0.84,"rArma2"],[T*0.99,"rLanza","g"]],t,0.12];}
    case"arrastra":return[[[0,"rLanza"],[0.12,"rLanza"],[SUD.mano.arrastra,"rTira"]],t,0.06];
    case"traga":return[[[0,"rTira"],[0.35,"traga","f"],[1.2,"traga2"],[2.1,"traga"],[3,"traga2"],[3.6,"traga"]],t,0.08];
    case"inhala":if(llora){const T=SUD.coro.aviso;return[[[0,"base"],[0.34,"llora","f"],[T*0.42,"llora2"],[T*0.54,"llora"],[T*0.9,"llora3","f"],[T,G,"g"]],t,0.15];}
      return[[[0,"base"],[0.45,"inhala","f"],[SUD.coro.aviso*0.9,"inhala2"],[SUD.coro.aviso,G,"g"]],t,0.15];
    case"grita":return[[[0,G]],t,0.1];
    case"barre":{const T=SUD.dedos.aviso;return[[[0,"base"],[T*0.5,"bAbre","f"],[T*0.97,"bBaja","g"]],t,0.12];}
    case"gira":return[[[0,"bBaja"],[0.12,"bGira"]],t,0.05];
    case"duele":return[[[0,"dolor"],[0.28,"dolor"],[0.6,"dolor2"],[SUD.duele,"base"]],t,0.1];
    case"lee":{const u=t%5;return[t<2?[[0,"hunde"],[0.5,"asoma","f"],[1.2,"agota"],[2,"lee"]]:[[0,"lee"],[2.2,"lee2"],[4,"lee2"],[5,"lee"]],t<2?t:u,0.1];}
    case"seva":return[[[0,"base"],[0.8,"agota"],[SUD.seva,"hunde"]],t,0.3];
    case"recupera":return[a.antes==="grita"?[[0,G],[0.35,"agota"],[0.7,"agota"],[1.2,"base"]]:SUD_TRAS[a.antes]||[[0,"base"]],t,0.1];
    case"muere":return[[[0,"dolor"],[0.5,"dolor"],[1,"dolor2"],[1.5,"xCae","g"],[1.9,"xCae"],[2.7,"xVacio","g"]],t,0.12];
  }
  return[[[0,"base"]],t,0.35];
}
function sudMuestra(L,t,o){
  let i=0;while(i<L.length&&t>=L[i][0])i++;
  const q=SUD_POSE[L[Math.min(i,L.length-1)][1]];if(!i||i===L.length){o.set(q);return;}
  const p=SUD_POSE[L[i-1][1]],k=ARI_PASO[L[i][2]||"s"]((t-L[i-1][0])/(L[i][0]-L[i-1][0]));
  for(let n=0;n<SUD_T;n++)o[n]=p[n]+(q[n]-p[n])*k;
}

/* ---- apoyos ---- pie I, pie D, mano I, mano D, en metros del mundo. La marcha: largo del ciclo, parte del ciclo apoyado, cuándo le toca a cada uno y cuánto sube ---- */
const SUD_PASO={largo:6.2,duty:0.7,fase:[0,0.5,0.8,0.3],alto:[0.55,0.55,1.5,1.5]};
// rápido no camina: galopa en cuatro patas, primero las dos manos y después los dos pies
const SUD_CORRE={paso:0.74,duty:0.4,fase:[0,0.13,0.5,0.62],alto:[1.3,1.3,1.9,1.9]};
// si va por el aire, y en qué parte del salto (0 parte, 0.5 arriba, 1 cae): sale de cómo sube y baja, así vale también en el navegador de un amigo
function jefVuelo(e,dt){
  const m=e.zm,y=e.air||0,q=m.vo||(m.vo={y,v:0,v0:1,on:false,u:0});q.v+=((y-q.y)/Math.max(dt,1e-3)-q.v)*(1-Math.exp(-25*dt));q.y=y;
  const on=y>0.4&&(Math.abs(q.v)>1.2||q.on)&&y-cuerpoSuelo(e.x,e.z,y,0.3,1.5)>0.5;if(on&&!q.on)q.v0=1;q.on=on;if(on){q.v0=Math.max(q.v0,Math.abs(q.v));q.u=clamp(0.5-0.5*q.v/q.v0,0,1);}return q;
}
function sudApoyos(e,dt,P,v,al,ry){
  const m=e.zm,s=e.sc,I=SUD_I,c=Math.cos(ry),n=Math.sin(ry),r=m.cor,Q=SUD_CORRE,mez=(a,b)=>a.map((x,i)=>lerp(x,b[i],r)),largo=lerp(SUD_PASO.largo,Math.max(SUD_PASO.largo,v*Q.paso),r),duty=lerp(SUD_PASO.duty,Q.duty,r),fase=r?mez(SUD_PASO.fase,Q.fase):SUD_PASO.fase,alto=r?mez(SUD_PASO.alto,Q.alto):SUD_PASO.alto,aire=m.vo.on,marcha=e.sud.acc==="anda"&&v>0.4&&!aire;
  const casa=i=>{const k=I[["pI","pD","mI","mD"][i]],x=P[k]*(i%2?1:-1)*s,f=P[k+(i>1?2:1)]*s;return[e.x+c*x-n*f,e.z-n*x-c*f];};
  if(!m.ap||Math.hypot(m.ap[0].x-e.x,m.ap[0].z-e.z)>14)m.ap=[0,1,2,3].map(i=>{const h=casa(i);return{x:h[0],z:h[1],y:0,on:true,u:0,u0:0,de:h,T:0.5,alto:0.4,err:0};});
  const F=m.ap;
  if(!marcha&&m.marcha)for(const f of F)if(!f.on){f.de=[f.x,f.z];f.u=0;f.T=0.35;f.alto=0.3;}
  m.marcha=marcha;if(marcha)m.fase=(m.fase+v*dt/largo)%1;
  F.forEach((f,i)=>{
    const h=casa(i);let y=0;
    if(aire&&e.sud.acc==="anda"){ // las piernas empujan y quedan atrás, los brazos se estiran; al caer, las manos buscan dónde y los pies vienen debajo
      const u=m.vo.u,at=s*(i<2?lerp(-1.05,0.3,ariSuave((u-0.35)/0.6)):lerp(0.25,0.1,u)),k=1-Math.exp(-13*dt);y=s*(i<2?lerp(0.12,0.3,Math.sin(u*Math.PI)):lerp(0.75,-0.05,ariSuave((u-0.3)/0.7)));
      f.x+=(h[0]-n*at-f.x)*k;f.z+=(h[1]-c*at-f.z)*k;f.x+=(e.x-m.ax0)*(1-k);f.z+=(e.z-m.az0)*(1-k);f.y+=(y-f.y)*k;f.on=false;f.de=[f.x,f.z];f.u=f.u0=0;f.err=0;return;
    }
    if(i<2?P[I.su]>0.5:P[I.pl+i-2]<0.5){const k=1-Math.exp(-22*dt);f.x+=(h[0]-f.x)*k;f.z+=(h[1]-f.z)*k;f.y*=1-k;f.on=true;return;} // suelto: va donde dice la pose
    if(marcha){
      const ph=(m.fase+fase[i])%1;
      if(ph<duty){if(!f.on){f.on=true;sudPisa(e,f,i);}}
      else{
        if(f.on){f.on=false;f.de=[f.x,f.z];f.u0=Math.min(0.8,(ph-duty)/(1-duty));}
        const u=clamp(((ph-duty)/(1-duty)-f.u0)/(1-f.u0),0,1),k=ariSuave(clamp(u*1.5-0.3,0,1)),lej=duty*largo/2; // se queda colgando y cae de golpe
        f.x=lerp(f.de[0],h[0]+Math.cos(al)*lej,k);f.z=lerp(f.de[1],h[1]+Math.sin(al)*lej,k);y=alto[i]*Math.sin(Math.PI*Math.pow(u,0.75));
      }
    }else if(!f.on){
      f.u=Math.min(1,f.u+dt/f.T);const k=ariSuave(f.u);f.x=lerp(f.de[0],h[0],k);f.z=lerp(f.de[1],h[1],k);y=f.alto*Math.sin(Math.PI*f.u);if(f.u>=1){f.on=true;sudPisa(e,f,i,0.6);}
    }
    f.y+=(y-f.y)*(1-Math.exp(-28*dt));f.err=Math.hypot(h[0]-f.x,h[1]-f.z);
  });
  if(!marcha&&F.every(f=>f.on)){ // quieto o girando: de a uno va a donde le toca
    let b=null;F.forEach((f,i)=>{if((i<2?P[I.su]<0.5:P[I.pl+i-2]>0.5)&&f.err>0.7&&(!b||f.err>b.err))b=f;});
    if(b){b.on=false;b.u=0;b.de=[b.x,b.z];b.T=clamp(0.55-b.err*0.08,0.22,0.5);b.alto=clamp(b.err*0.3,0.3,1);}
  }
}
function sudPisa(e,f,i,k=1){
  if(e.sud.acc==="oculto")return;
  arieteOye(i<2?"pisada":"plastico",f.x,f.z,(i<2?0.7:0.6)*k);if(i<2){ariRetumba(e,0.22*k,24);ariEmpuje(e.zm,"peso",0.35*k);}if(!charcoPie(f.x,e.y,f.z,0,0,0.9+0.7*k,0.4))puff(f.x,0.15,f.z,i<2?6:4,0x7d847a,2,0.8);
}

/* ---- un brazo o una pierna hasta su punto ---- p, q: lugar y giro del hueso padre; T: a dónde llega la punta; polo: hacia dónde dobla; max: cuánto se puede estirar;
   gira: giro que debe tener la punta (w 1) o seguir al brazo (w 0). Todo en el espacio del cuerpo ---- */
const [_s1,_s2,_s3,_s4,_s5,_sP,_sC,_sT,_sPo]=Array.from({length:9},()=>new THREE.Vector3()),[_sq,_sq2,_sq3,_SI,_sQh,_sQc,_sG]=Array.from({length:7},()=>new THREE.Quaternion()),_sE=new THREE.Euler();
function sudLlega(p,q,g1,g2,g3,T,polo,max,gira,w){
  const a=g2.userData.p,b=g3.userData.p,L0=a.length()+b.length();_sq.copy(q).invert();
  const t=_s1.copy(g1.position).applyQuaternion(q).add(p).sub(T).negate().applyQuaternion(_sq),d0=t.length()||1e-4,k=clamp(d0/(L0*0.985),1,max),u=Math.min(k,1.25);
  g1.scale.set(u,k,u);const la=_s2.copy(a).multiply(g1.scale).length(),lb=_s3.copy(b).multiply(g1.scale).length(),d=clamp(d0,Math.abs(la-lb)+0.03,(la+lb)*0.998);
  t.divideScalar(d0);const n=_s4.copy(polo).applyQuaternion(_sq);n.addScaledVector(t,-n.dot(t));if(n.lengthSq()<1e-6)n.set(0,0,1);n.normalize();
  const ca=clamp((la*la+d*d-lb*lb)/(2*la*d),-1,1),B=_s3.copy(t).multiplyScalar(la*ca).addScaledVector(n,la*Math.sqrt(1-ca*ca));
  g1.quaternion.setFromUnitVectors(_s2.normalize(),_s5.copy(B).normalize());
  const r=_s5.copy(t).multiplyScalar(d).sub(B).applyQuaternion(_sq2.copy(g1.quaternion).invert()).divide(g1.scale).normalize();
  g2.quaternion.setFromUnitVectors(_s2.copy(b).normalize(),r);g3.scale.set(1/u,1/Math.min(k,1.5),1/u);
  g3.quaternion.copy(_sq3.copy(q).multiply(g1.quaternion).multiply(g2.quaternion).invert().multiply(gira)).slerp(_SI,1-w);
}
const sudPresoEn=q=>q===players[0]?st:q.pos||q.st;

function sudMueve(e,dt){
  const a=e.sud,m=e.zm,K=m.K,h=K.h,I=SUD_I,R=m.res,s=e.sc,t=performance.now()/1000,raiz=K.player;
  if(!m.pose){for(const k of ["pose","sob","sue","P"])m[k]=new Float64Array(SUD_T);Object.assign(m,{n:-99,ax:e.x,az:e.z,va:0,fase:0,mar:0,ladea:0,hl:1,pw:[1,1],boca:0,mira:0});}
  raiz.visible=a.acc!=="oculto";
  // lo que de verdad se movió
  const dx=e.x-m.ax,dz=e.z-m.az,dd=Math.hypot(dx,dz),salta=dd>4;m.ax0=m.ax;m.az0=m.az;m.ax=e.x;m.az=e.z;if(salta)m.ap=null;m.va+=((salta?0:dd/Math.max(dt,1e-4))-m.va)*(1-Math.exp(-10*dt));
  if(!salta&&dd>1e-4)m.al=Math.atan2(dz,dx);
  // guion
  const grito=a.acc==="inhala"||a.acc==="grita"?ZA.lista.find(q=>q.alto!=null&&q.ang!=null):null;if(grito)m.bajo=!grito.alto;
  if(a.acc==="inhala")m.llora=!grito; // las lágrimas parten sin rayo: en red también se sabe así
  const [L,tt,T]=sudGuion(a,m.bajo,m.llora),S=m.sue,P=m.P;sudMuestra(L,tt,S);
  if(m.n!==a.n||m.llo!==m.llora){m.llo=m.llora;for(let i=0;i<SUD_T;i++)m.sob[i]=m.n===-99?0:m.pose[i]-S[i];m.n=a.n;m.ts=0;m.T=T;}
  m.ts+=dt;const w=1-ariSuave(m.ts/m.T);for(let i=0;i<SUD_T;i++)P[i]=m.pose[i]=S[i]+m.sob[i]*w;
  // el barrido da una vuelta entera, calzado con las barras de ZA.dedos
  raiz.rotation.y=a.acc==="gira"?-ariSuave(a.t/SUD.dedos.dura)*6.2832:0;const ry=e.g.rotation.y+raiz.rotation.y,cr=Math.cos(ry),sr=Math.sin(ry);
  const VO=jefVuelo(e,dt),antes=m.volo;m.volo=VO.on;if(antes&&!VO.on){ariEmpuje(m,"peso",2.2);if(!SIN_DIBUJO)arieteOye("pisada",e.x,e.z,1.3);}
  m.cor=(m.cor||0)+((a.acc==="anda"?VO.on?1:clamp((m.va-4)/4,0,1):0)-(m.cor||0))*(1-Math.exp(-6*dt));if(m.cor<0.002)m.cor=0;
  if(m.cor){const r=m.cor,su=VO.on?1-VO.u:0.4,f0=m.fase*6.2832,do_=VO.on?0.25-0.5*VO.u:Math.sin(f0-0.6); // se tira hacia adelante, baja la cadera y el espinazo se recoge y se estira con cada tranco
    P[I.ca+1]+=r*(VO.on?0.05:0.2+0.05*do_);P[I.cr]-=r*(0.62-0.3*su+0.1*do_);P[I.co]-=r*(0.22-0.26*do_);P[I.pe]-=r*(0.05-0.22*do_);P[I.cu]+=r*0.42;P[I.cb]+=r*0.36;
    for(const k of [I.mI,I.mD]){P[k]-=0.1*r;P[k+2]+=0.5*r;}P[I.pI]+=0.05*r;P[I.pD]+=0.05*r;P[I.pI+1]-=0.1*r;P[I.pD+1]-=0.1*r;}
  sudApoyos(e,dt,P,m.va,m.al||0,ry);
  // paso descoyuntado: la cadera cae hacia el pie que carga y el pecho llega tarde
  m.mar+=((m.marcha?1:0)-m.mar)*(1-Math.exp(-5*dt));const g=m.mar*(1-0.8*m.cor),fa=m.fase*6.2832,ci=Math.cos(fa-2.2),si=Math.sin(fa-2.2);
  P[I.ca]-=0.06*g*ci;P[I.ca+1]+=0.035*g*(1+Math.cos(2*fa+0.6));P[I.cr+2]+=0.09*g*ci;P[I.cr+1]+=0.14*g*si;P[I.co+2]-=0.13*g*Math.cos(fa-2.9);P[I.pe+2]+=0.1*g*Math.cos(fa-3.6);P[I.pe+1]-=0.2*g*Math.sin(fa-2.8);
  // respira por todas las máscaras; la cabeza cambia de lado de golpe
  const vivo=a.acc==="muere"?0:1,re=Math.sin(t*1.7)*vivo;P[I.pe]+=re*0.03;P[I.co]+=re*0.015;P[I.ca+1]-=re*0.006;
  if((m.hl-=dt)<0){m.hl=1.2+Math.random()*2.6;m.ladea=vivo*(Math.random()<0.25?0:(Math.random()<0.5?-1:1)*(0.25+Math.random()*0.4));if(m.ladea&&a.acc==="anda")arieteOye("plastico",e.x,e.z,0.4);}
  const lad=ariResorte(R.lad,m.ladea,3.4,0.42,dt),cab=ariResorte(R.cab,0,3,0.22,dt),pec=ariResorte(R.pec,0,2.6,0.3,dt),peso=ariResorte(R.peso,0,2.4,0.35,dt);
  P[I.cb+2]+=lad+cab*0.5;P[I.cu+2]+=lad*0.35;P[I.cb+1]+=cab*0.3;P[I.pe]+=pec*0.5;P[I.co]+=pec*0.3;P[I.ca+1]+=clamp(peso,-0.05,0.1);
  // mira: al grito lo sigue el cuerpo entero; andando, la cabeza busca al jugador de este PC
  let mira=0;if(grito)mira=clamp(ariGiro(ry,-grito.ang-Math.PI/2),-1.3,1.3);else if(a.acc==="anda"){const q=ariGiro(ry,Math.atan2(-(st.x-e.x),-(st.z-e.z)));mira=Math.abs(q)<1.8?clamp(q,-0.9,0.9):0;}
  m.mira+=(mira-m.mira)*(1-Math.exp(-(grito?14:3)*dt));const mk=grito?[0.3,0.35,0.35]:[0,0.15,0.6];P[I.co+1]+=m.mira*mk[0];P[I.pe+1]+=m.mira*mk[1];P[I.cb+1]+=m.mira*mk[2];
  const ti=a.acc==="inhala"&&a.t>0.6?0.6:a.acc==="grita"?1:a.acc==="traga"?0.5:0;if(ti){P[I.pe+1]+=Math.sin(t*43)*0.02*ti;P[I.cb+2]+=Math.sin(t*51)*0.06*ti;P[I.cb]+=Math.sin(t*37)*0.04*ti;}

  GOLPE.flaquea(e,dt,P,I,"sudario");
  // al esqueleto
  const hu=P[I.hu]*2.15;raiz.position.y=-hu;
  for(const [k,n] of [["cr","hips"],["co","spine"],["pe","chest"],["cu","neck"],["cb","head"]])h[n].rotation.set(P[I[k]],P[I[k]+1],P[I[k]+2]);
  const H=h.hips.position.set(P[I.ca],0.98-P[I.ca+1],0.02-P[I.ca+2]),F=m.ap,qh=_sQh.copy(h.hips.quaternion);
  const local=(f,y)=>{const X=(f.x-e.x)/s,Z=(f.z-e.z)/s;return _sT.set(X*cr-Z*sr,y+f.y/s,X*sr+Z*cr);}; // del mundo al cuerpo, sin contar lo hundido
  let baja=H.y;for(let i=0;i<2;i++){const q=local(F[i],0.12),j=_s1.copy(h[i?"thR":"thL"].position).applyQuaternion(qh),A=q.x-H.x-j.x,B=q.z-H.z-j.z;baja=Math.min(baja,q.y+Math.sqrt(Math.max(0.05,0.8-A*A-B*B))-j.y);}
  H.y=Math.max(baja,H.y-0.2); // baja hasta que las dos piernas alcancen; hundido, las piernas se van con él
  for(let i=0;i<2;i++){const l=i?"R":"L";sudLlega(H,qh,h["th"+l],h["kn"+l],h["an"+l],local(F[i],0.12),_sPo.set(i?0.25:-0.25,0,-1),1.06,_sG.setFromEuler(_sE.set(-clamp(F[i].y/s*2,0,0.6),0,0)),1);}
  const C=_sC.copy(h.spine.position).applyQuaternion(qh).add(H),qc=_sQc.copy(qh).multiply(h.spine.quaternion);C.add(_s1.copy(h.chest.position).applyQuaternion(qc));qc.multiply(h.chest.quaternion);
  const preso=(a.acc==="arrastra"||a.acc==="traga")&&a.preso&&sudPresoEn(a.preso);
  for(let i=0;i<2;i++){
    const l=i?"R":"L",k=I[i?"mD":"mI"],lado=i?1:-1,pw=m.pw[i]+=((P[I.pl+i]>0.5?1:0)-m.pw[i])*(1-Math.exp(-11*dt));
    _sP.copy(local(F[2+i],(K.manoAlto||K.mano*0.92)+hu));_sT.set(P[k]*lado,P[k+1],-P[k+2]).lerp(_sP,pw); // la mano apoyada no se hunde: es de donde tira para salir
    if(preso&&(i||a.acc==="traga")){const X=(preso.x-e.x)/s,Z=(preso.z-e.z)/s;_sP.set(X*cr-Z*sr+(a.acc==="traga"?lado*0.1:0),preso.y/s+0.3,X*sr+Z*cr+0.06);_sT.lerp(_sP,a.acc==="traga"?0.75:1);} // va donde va su presa
    sudLlega(C,qc,h["sh"+l],h["el"+l],h["wr"+l],_sT,_sPo.set(lado*0.9,a.acc==="inhala"&&m.llora?-0.9:0.25,0.55),a.acc==="recoge"||a.acc==="arrastra"||a.antes==="mano"?2.4:1.55,K.manoGira?K.manoGira[lado]:_sG.setFromEuler(_sE.set(0.12,lado*-0.2,0)),pw);
    // bracitos: tiritan recogidos y se estiran hacia lo que tiene debajo
    const b=P[I.br],tb=Math.sin(t*(3+i)+i)*0.08+(b>0.7?Math.sin(t*23+i*2)*0.07:0);h["bs"+l].rotation.set(b*1.1+tb,lado*-0.25*b,lado*0.3*b);h["be"+l].rotation.set(b*0.35+tb*1.5,0,0);h["bw"+l].rotation.x=tb*2-0.2*b;
  }
  // fauces: las dos filas de dientes se abren y adentro se enciende
  m.boca+=(P[I.fa]-m.boca)*(1-Math.exp(-12*dt));const bo=m.boca,tr=bo>0.1?Math.sin(t*31)*0.04:0;
  for(const [n,l] of [["fL",-1],["fR",1]]){h[n].rotation.y=l*(-0.9*bo+tr);h[n].position.x=h[n].userData.p.x+l*0.05*bo;}
  K.boca.material.opacity=bo*(0.5+0.12*Math.sin(t*19));K.boca.visible=bo>0.02;
}
