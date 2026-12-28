/* Metrorunners · js/mundo/calzada-quebrada.js — la calzada que nadie repara: baches con el asfalto partido en costras sueltas y ladeadas, la base de ripio a la vista al medio, gravilla corrida
   alrededor y grietas largas con maleza en hilera. El suelo es un plano, así que el hoyo se logra al revés: la orilla sube 2 a 4 cm y el fondo queda a ras. Solo dibujo, sin choque.
   Usa quebCorta y quebSolo (veredas-quebradas.js). CONFIG.mundo.calzadaQuebrada. Script clásico. */
"use strict";
const CALQ=[]; // lo puesto: [x, z, medio largo]
const calqCalle=(x,z)=>losaEn(x,z)<0.05&&!avFuera(x,z)&&!enHoyo(CONFIG.cityPoint.hoyo,x,z)&&!enHoyo(PZM.hoyo,x,z)&&Math.abs(comSuelo(x,z))<0.012;
// a menos de d de una raya, flecha o cruce pintado
const calqPintura=(x,z,d)=>PINTADO.some(P=>{for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i],u=b[0]-a[0],v=b[2]-a[2],t=clamp(((x-a[0])*u+(z-a[2])*v)/(u*u+v*v||1),0,1);if(Math.hypot(a[0]+u*t-x,a[2]+v*t-z)<d)return true;}return false;});
// un bache: rx, rz, medio largo y medio ancho; g: giro
function calqBache(x,z,rx,rz,g,R){
  const r=(a,b)=>a+(b-a)*R(),C=Math.cos(g),S=Math.sin(g),en=(a,b)=>[x+a*C-b*S,z+a*S+b*C],m=23,f=R()*6.283,O=[];
  for(let i=0;i<m;i++){const a=i/m*6.2832+r(-0.09,0.09),k=0.84+0.1*Math.sin(a*2+f)+0.07*Math.sin(a*5+f*3)+r(-0.09,0.07);O.push([Math.cos(a)*rx*k,Math.sin(a)*rz*k]);}
  // el ripio de la base, pintado más oscuro hacia la orilla, donde le hace sombra la costra
  const c0=pzCol(dimc(0x8a7a68,r(0.62,0.82))),c1=c0.map(q=>q*0.26),y0=0.012;
 
  for(let i=0;i<m;i++){const p=O[i],q=O[(i+1)%m],a=en(p[0],p[1]),b=en(q[0],q[1]),a1=en(p[0]*0.5,p[1]*0.5),b1=en(q[0]*0.5,q[1]*0.5);
    pzQ("VR_TIE",[b[0],y0,b[1]],[a[0],y0,a[1]],[a1[0],y0,a1[1]],[b1[0],y0,b1[1]],0,null,[c1,c1,c0,c0]);pzP("VR_TIE",[[b1[0],y0,b1[1]],[a1[0],y0,a1[1]],[x,y0,z]],0,null,[c0,c0,c0]);}
  // costras: más chicas que las del hormigón; al centro no queda ninguna
  const n=Math.round(clamp(rx*rz*17,12,34)),P=[...Array(n)].map((_,i)=>{const a=i*2.4+r(-0.4,0.4),k=Math.sqrt((i+0.4)/n)*0.95;return [Math.cos(a)*rx*k,Math.sin(a)*rz*k];}),hx=r(-0.25,0.25),hz=r(-0.25,0.25),ho=r(0.32,0.55),v0=r(0.9,1.05);
  P.forEach((s,i)=>{const k=Math.hypot(s[0]/rx-hx,s[1]/rz-hz);if(k<ho||k<ho+0.2&&R()<0.4)return;
    let A=O;P.forEach((o,j)=>{if(j!==i&&A.length){const dx=o[0]-s[0],dz=o[1]-s[1],l=Math.hypot(dx,dz);A=quebCorta(A,(s[0]+o[0])/2-dx/l*0.007,(s[1]+o[1])/2-dz/l*0.007,dx/l,dz/l);}});if(A.length<3)return;
    const B=[];A.forEach((p,e)=>{const q=A[(e+1)%A.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);B.push(p);if(l>0.12){const t=r(0.3,0.7),h=r(0.004,0.024),a=p[0]+(q[0]-p[0])*t,b=p[1]+(q[1]-p[1])*t,L=Math.hypot(a-s[0],b-s[1])||1;B.push([a-(a-s[0])/L*h,b-(b-s[1])/L*h]);}});
    // sube hacia el hoyo y muere a ras del pavimento por fuera
    const d=Math.min(1,Math.hypot(s[0]/rx,s[1]/rz)),iv=r(-0.05,0.05),iw=r(-0.05,0.05),H=p=>{const e=Math.min(1,Math.hypot(p[0]/rx,p[1]/rz));return clamp(0.053*(1-e*e*0.8)+(p[0]-s[0])*iv*(1-d)+(p[1]-s[1])*iw*(1-d),0.008,0.055);};
    const v=v0*r(0.88,1.08),c=pzCol(CONFIG.mundo.calzadaQuebrada.color).map(q=>q*v),b=[0.2,0.19,0.18].map(q=>q*v),b1=b.map(q=>q*0.4),D=B.map(p=>{const q=en(p[0],p[1]);return [q[0],H(p),q[1]];}),N=D.length;
    pzP("PZ_ASF",[...D].reverse(),c);for(let e=0;e<N;e++){const p=D[e],q=D[(e+1)%N];pzQ("PZ_ASF",q,p,[p[0],0.002,p[2]],[q[0],0.002,q[2]],0,null,[b,b,b1,b1]);}});
  // gravilla: apretada en el hoyo, suelta afuera
  const cx=hx*rx,cz=hz*rz,G=Math.round(clamp(rx*rz*38,14,44));
  for(let i=0;i<G;i++){const a=R()*6.283,k=i<G*0.55?Math.sqrt(R())*0.62:0.5+Math.pow(R(),1.6)*1.1,q=en(cx*(k<0.7?1:0)+Math.cos(a)*rx*k,cz*(k<0.7?1:0)+Math.sin(a)*rz*k),w=r(0.007,0.02)+(R()<0.09?r(0.01,0.03):0);const e=R()*6.283,c=pzCol(R()<0.3?0x47474a:0x7d766a).map(h=>h*r(0.7,1.1)),d=c.map(h=>h*0.5),T=[0,2.1,4.2].map(h=>[q[0]+Math.cos(e+h)*w*1.3,0.008,q[1]+Math.sin(e+h)*w*1.3]),U=[q[0]+r(-0.4,0.4)*w,0.01+w*r(0.8,1.3),q[1]+r(-0.4,0.4)*w];
    for(let h=0;h<3;h++)pzP("PZ_HOR",[T[(h+1)%3],T[h],U],0,null,[d,d,c]);}
  pzMancha(1,x,0.004,z,rx*2.9,rz*2.9,-g,0x15130f);
  for(let i=0,e=R()<0.7?2+(R()*4|0):0;i<e;i++){const a=R()*6.283,k=r(0.55,0.95),q=en(Math.cos(a)*rx*k,Math.sin(a)*rz*k);pzMata(q[0],0.01,q[1],r(0.16,0.36),r(0.1,0.26),R()<0.55?0x9aa06a:0xb8ad78);}
  return en;
}
// grieta abierta: cinta de tierra oscura con el canto comido y matas en hilera, que serpentea hacia g
function calqGrieta(x,z,g,L,R){const r=(a,b)=>a+(b-a)*R(),n=Math.max(5,Math.round(L/0.17)),I=[],D=[],c=pzCol(0x100d0a);let G=g;
  for(let i=0;i<=n;i++){if(!calqCalle(x,z))break;const w=(0.004+R()*R()*0.026)*(1-i/n*0.8)+0.002,a=-Math.sin(G),b=Math.cos(G);I.push([x+a*w,0.012,z+b*w]);D.push([x-a*w,0.012,z-b*w]);if(R()<0.3&&i<n*0.9)pzMata(x,0.004,z,r(0.08,0.2),r(0.05,0.17)*(1-i/n*0.5),R()<0.6?0x93a068:0xb8ad78);
    G+=(R()-0.5)*1.7;G+=(g-G)*0.28;x+=Math.cos(G)*L/n;z+=Math.sin(G)*L/n;}
  for(let i=0;i+1<I.length;i++)pzQ("VR_TIE",I[i],I[i+1],D[i+1],D[i],c);}
function calzadaQuebrada(){const Q=CONFIG.mundo.calzadaQuebrada;if(SIN_DIBUJO||!Q)return;const R=aRand(9147),r=(a,b)=>a+(b-a)*R(),az=PZM.R;
  for(const [w,,P] of MAIPU_LEJOS.calles){const m=w/20;let t=r(4,Q.cada);
    for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az0=P[i+1]/10,L=Math.hypot(P[i+2]/10-ax,P[i+3]/10-az0);if(L<0.5)continue;const u=(P[i+2]/10-ax)/L,v=(P[i+3]/10-az0)/L,g0=Math.atan2(v,u);
      for(;t<L;t+=Q.cada*r(0.5,1.5)*(Math.hypot(ax+u*t+20,az0+v*t+40)<330?1:Q.lejos))for(let k=0;k<4;k++){const o=(R()<0.5?1:-1)*m*(R()<0.6?r(0.45,0.8):r(0,0.45)),q=t+r(-4,4),x=ax+u*q-v*o,z=az0+v*q+u*o,rx=r(0.55,1.35),rz=rx*r(0.5,0.85),g=g0+r(-0.4,0.4);
        if(CALQ.some(h=>Math.hypot(h[0]-x,h[1]-z)<7)||CDET.charcos.some(h=>Math.hypot(h[0]-x,h[1]-z)<rx+1.6)||CDET.puntos.some(h=>Math.hypot(h[0]-x,h[1]-z)<rx+1.1)||VR_PARCHES.some(h=>Math.hypot(h[0]-x,h[1]-z)<rx+h[2])||ECALLE.puestas.some(h=>Math.hypot(h.x-x,h.z-z)<rx+3)||calqPintura(x,z,rx+0.1)||!quebSolo(x,z,0,rx*1.1))continue;
        let ok=calqCalle(x,z);for(let j=0;j<10&&ok;j++){const a=j*0.6283,p=Math.cos(a)*rx*1.15,s=Math.sin(a)*rz*1.15;ok=calqCalle(x+p*Math.cos(g)-s*Math.sin(g),z+p*Math.sin(g)+s*Math.cos(g));}if(!ok)continue;
        CALQ.push([x,z,rx]);const W=aRand((Math.abs(x*61+z*23)*10|0)+1),e=(a,b)=>a+(b-a)*W();PZM.R=W; // azar propio: retocar uno no mueve los demás
        const en=calqBache(x,z,rx,rz,g,W);for(const a of [e(-0.4,0.4),3.14+e(-0.4,0.4),e(1,2)]){const p=en(Math.cos(a)*rx*0.8,Math.sin(a)*rz*0.8);calqGrieta(p[0],p[1],g+a,e(1.2,4.2),W);}break;}
      t-=L;}}
  PZM.R=az;}
