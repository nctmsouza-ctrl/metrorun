/* Metrorunners · js/juego/cuerpos-solidos.js — las criaturas grandes ocupan lugar: nadie las atraviesa. Cada una es un grupo de cápsulas de pie (SOL_.formas) y el paso del jugador (fisica.js) termina en solAparta.
   Corre igual en el servidor y en el PC de cada uno, para que la predicción acierte. En red el PC ve a las criaturas atrasadas: cada comando dice de qué momento es lo que estaba viendo (c[6])
   y el servidor busca ahí, en solHist, dónde estaba. Así chocar con una que camina no da tirones.
   Tres reglas: lo que avanza el jugador nunca lo mete más adentro · si es la criatura la que se le viene encima, lo corre a lo más SOL_.corre m/s, sin lanzarlo · apretado contra un muro, el cuerpo cede y puede salir caminando.
   Script clásico: va antes de red-enemigos.js. */
"use strict";
CONFIG.solidos={
  corre:6,cae:10,   // m/s con que lo saca: en el suelo, y si le cayó encima (resbala)
  hondo:0.35,       // m: más adentro que esto ya no le cierra el paso al que quiere salir
  atras:0.7,        // s de historia
  // cápsulas en metros, mirando a -z: [x, z, x2, z2, radio, desde, hasta]. libre: acciones en que no estorba, y desde qué segundo (está abajo, agarra o pasa por encima; esas ya golpean)
  formas:{
    ariete:{p:[[-0.35,-0.2,0.35,-0.2,1,0,6.2]]},
    sudario:{p:[[0,-0.3,0,2.6,1.25,0,8.4],[-2.6,-3.2,-2.6,-3.2,0.55,0,3.5],[2.6,-3.2,2.6,-3.2,0.55,0,3.5]],libre:{oculto:0,disuelve:0.6,surge:0}},
    tendido:{p:[[-4.4,-3.7,-4.4,-3.7,0.6,0,6],[4.4,-3.7,4.4,-3.7,0.6,0,6],[-2.8,3.8,-2.8,3.8,0.6,0,6],[2.8,3.8,2.8,3.8,0.6,0,6]]},
    ahogado:{p:[[0,1.7,0,1.9,1.2,0,5],[0,2.4,0,5.2,0.95,0,1.7],[-3.45,-2.1,-3.35,2.2,0.4,0,4],[3.45,-2.1,3.35,2.2,0.4,0,4]]},
    horapunta:{p:[[0,-0.3,0,0.3,2.55,0,11]],libre:{sale:0,hunde:0}},
    camilla:{p:[[0,-1.55,0,1.55,1.05,0,3]]},
    tabique:{p:[[-0.64,0,0.64,0,0.42,0,2.3]],libre:{arrasa:0,tumba:PES_T.tabique.tumba*0.7}},
    abrazo:{p:[[-0.26,0,0.26,0,0.5,0,2.3]],libre:{agarra:0,aprieta:0,avanza:0}},
    cortina:{p:[[0,0,0,0,0.38,0,2.2]],libre:{vuela:0,cierra:0}},
    pliegue:{p:[[0,-0.2,0,0.5,0.42,0,1.5]]},
    ovillo:{p:[[0,0,0,0,0.45,0,1.7]]},
    apretados:{p:[[0,0,0,0,0.65,0,2]]},
    balon:{p:[[0,0,0,0,0.85,0,2]],libre:{abraza:0,aplasta:0}},
    sirena:{p:[[0,0,0,0,0.35,0,2.5]]}
  }
};
const SOL_=CONFIG.solidos;
for(const k in SOL_.formas){const F=SOL_.formas[k];F.lejos=Math.max(...F.p.map(q=>Math.max(Math.hypot(q[0],q[1]),Math.hypot(q[2],q[3]))+q[4]));}
const solHace=e=>e.ari||e.sud||e.ten||e.aho||e.pes||{};
// la forma de e ahora, o null si ahora no estorba
function solForma(e){
  const F=e.hp>0&&SOL_.formas[e.jx||e.variant];if(!F)return null;
  const a=solHace(e);if(F.libre&&a.t>=F.libre[a.acc]||e.ten&&e.ten.sup>1||e.aho&&ahoOculto(e))return null;return F;
}
/* ---- dónde estaba ---- las dos puntas guardan lo mismo que viaja en redVer, así que calculan igual */
function solAnota(e,t,x,z,r,y){
  const H=e.solHist||(e.solHist=[]);H.push([t,x,z,r,y]);while(H.length>2&&H[1][0]<t-SOL_.atras-0.3)H.shift();
}
function solGuarda(L,t){for(const e of L)if(SOL_.formas[e.jx||e.variant])solAnota(e,t,Math.round(e.x*50)/50,Math.round(e.z*50)/50,Math.round(e.g.rotation.y*50)/50,Math.round((e.air||0)*20)/20+Math.round(e.y*50)/50);}
const _solP=[0,0,0,0];
function solDonde(e,t){
  const H=e.solHist;if(!t||!H||!H.length){_solP[0]=e.x;_solP[1]=e.z;_solP[2]=e.g.rotation.y;_solP[3]=e.y+(e.air||0);return _solP;}
  let i=H.length-1;while(i>0&&H[i][0]>t)i--;
  const a=H[i],b=H[i+1]||a,u=a===b?0:clamp((t-a[0])/(b[0]-a[0]||1),0,1);let r=b[3]-a[3];while(r>Math.PI)r-=6.2832;while(r<-Math.PI)r+=6.2832;
  _solP[0]=lerp(a[1],b[1],u);_solP[1]=lerp(a[2],b[2],u);_solP[2]=a[3]+r*u;_solP[3]=lerp(a[4],b[4],u);return _solP;
}
/* ---- choque ---- */
// cuánto se mete (x,z) en la cápsula q de una criatura puesta en P; deja en _solN hacia dónde sale
const _solN=[0,0];
function solHonda(q,P,x,z,rad){
  const c=Math.cos(P[2]),s=Math.sin(P[2]),dx=x-P[0],dz=z-P[1],a=dx*c-dz*s,b=dx*s+dz*c,ux=q[2]-q[0],uz=q[3]-q[1],l=ux*ux+uz*uz,u=l?clamp(((a-q[0])*ux+(b-q[1])*uz)/l,0,1):0;
  let nx=a-q[0]-ux*u,nz=b-q[1]-uz*u;const d=Math.hypot(nx,nz);if(d<1e-4){nx=uz?1:0;nz=uz?0:1;}else{nx/=d;nz/=d;}
  _solN[0]=nx*c+nz*s;_solN[1]=nz*c-nx*s;return rad-d;
}
// ¿cabe parado ahí? (sin contar lo que se sube de un paso)
const solCabe=(x,y,z)=>!qBoxes(x-R,x+R,z-R,z+R).some(b=>overlaps(b,x,y+STEP,z,H-STEP-0.05));
const solQuieto=j=>j.sala?introActiva(j.sala.mundo.mis.intro):typeof INT!=="undefined"&&introActiva(INT.p); // en la huida van pegadas a la gente: ahí no estorban
// al final de cada paso de j, que partió en (x0,z0) y quiere ir hacia (wx,wz)
function solAparta(j,x0,z0,wx,wz,dt){
  const s=j.st;if(s.pm||s.trF>0||s.tiZ>0||s.agT>0||solQuieto(j))return;
  const L=j.sala?j.sala.mundo.enemigos:enemies,quiere=Math.hypot(wx,wz)>0.1&&!s.inmovil;
  for(const e of L){
    const ex=e.x-s.x,ez=e.z-s.z;if(ex*ex+ez*ez>400)continue;const F=solForma(e);if(!F)continue;
    const P=solDonde(e,j.solT),m=F.lejos+R+0.2;if((P[0]-s.x)**2+(P[1]-s.z)**2>m*m)continue;
    for(let v=0;v<2;v++){let toca=false;
      for(const q of F.p){
        const alto=s.y-P[3];if(alto>=q[6]||alto+H<=q[5])continue;
        const k=q[6]>1.5?Math.max(0,alto-(q[6]-1)):0,rad=q[4]*Math.sqrt(1-k*k)+R,D0=solHonda(q,P,x0,z0,rad),D=solHonda(q,P,s.x,s.z,rad);if(D<=0)continue;
        const tope=(s.onGround?SOL_.corre:SOL_.cae)*dt,falta=D-Math.max(0,D0-tope);if(falta<=1e-5)continue;
        let px=_solN[0]*falta,pz=_solN[1]*falta;const nx=_solN[0],nz=_solN[1];
        if(D0>SOL_.hondo&&quiere){const g=(px*wx+pz*wz)/(wx*wx+wz*wz);if(g<0){px-=wx*g;pz-=wz*g;}}
        if(solCabe(s.x+px,s.y,s.z+pz)){s.x+=px;s.z+=pz;toca=true;const vn=s.vx*nx+s.vz*nz;if(vn<0&&D0<=SOL_.hondo){s.vx-=nx*vn;s.vz-=nz*vn;}}
        else if(D0<0.05&&solCabe(x0,s.y,z0)){s.x=x0;s.z=z0;s.vx=s.vz=0;return;} // entre el cuerpo y un muro no pasa
      }
      if(!toca)break;
    }
  }
}
