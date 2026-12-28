/* Metrorunners · js/mundo/veredas-radier.js — veredas de hormigón corrido, en paños de 3 a 5 m. Antes se pintaban con el hormigón de los muros (agujeros de moldaje, sin mugre) y de cerca
   eran una explanada blanca y lisa. orPlano (maipu-oriente-base.js) le pasa aquí cada paño que va a ras de la vereda. No trae imágenes propias: usa la de los pastelones de cemento
   (PZ_HOR) y las trizaduras de la calzada. Solo dibujo. Script clásico. */
"use strict";
const RAD={n:0,on:CONFIG.mundo.radier||typeof location!=="undefined"&&/[?&]radier\b/.test(location.search)};
const RAD_GL=`float fw=length(fwidth(vrM));float g=vrN(vrM*.12+15.)*.55+vrN(vrM*.55+9.)*.3+vrN(vrM*2.3)*.15;
diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vUv*.41+.23).rgb*diffuse*vColor.rgb,.4);diffuseColor.rgb*=mix(1.12,.62,smoothstep(.36,.7,g));
// escobillado y arena, solo de cerca
diffuseColor.rgb*=1.+(vrN(vec2(vrM.x*4.,vrM.y*95.))-.5)*.2*(1.-smoothstep(.003,.012,fw))+(vrN(vrM*70.)-.5)*.3*(1.-smoothstep(.004,.016,fw));
// barro que dejó el agua, y musgo donde no da el sol
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.24,.175)*(.55+.6*vrN(vrM*7.)),smoothstep(.52,.74,vrN(vrM*.19+70.)*.62+vrN(vrM*1.3+3.)*.26+vrN(vrM*6.)*.12)*.72);
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.77,.56),smoothstep(.6,.8,vrN(vrM*.31+40.)*.7+vrN(vrM*3.7)*.3)*.45);
// trizaduras de foto: largas en casi todos los paños, en malla donde cedió el suelo
vec3 t1=texture2D(uTriz,vrM*.19).rgb,t2=texture2D(uTriz,vec2(vrM.y,-vrM.x)*.12+.37).rgb;
float ma=smoothstep(.5,.6,vrN(vrM*.16+90.)),gr=clamp(t1.r*ma*1.4+smoothstep(.2,.7,t2.g)*smoothstep(.34,.5,vrN(vrM*.1+50.)),0.,1.);
// donde está partido se soltó la capa de arriba: queda la gravilla, hundida, con el canto en sombra
float sq=vrN(vrM*.42+130.)*.6+vrN(vrM*1.9+11.)*.27+vrN(vrM*7.)*.13+ma*.03+(vrN(vrM*16.)-.5)*.045+(vrN(vrM*41.)-.5)*.03,sf=smoothstep(.7,.706,sq),sb=smoothstep(.694,.701,sq)-smoothstep(.703,.72,sq);
float pi=mix(vrN(vrM*71.)*.55+vrN(vrM*163.)*.45,.52,smoothstep(.004,.016,fw));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.2,.175,.14),vec3(.4,.37,.32),smoothstep(.4,.7,pi))*(.7+.5*vrN(vrM*3.)),sf*.93);
float sw=smoothstep(.6,.7,sq)*(1.-sf);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(.62,1.08,smoothstep(.35,.7,pi+.1*vrN(vrM*29.))),sw*.85);// alrededor, la superficie ya gastada: se le ve la arena antes de soltarse
diffuseColor.rgb*=1.-.32*max(sb,0.);diffuseColor.rgb*=1.-.74*gr*(1.-sf);
float pz=vrN(vrM*.21+140.)*.55+vrN(vrM*.75+33.)*.3+vrN(vrM*2.7+9.)*.15+sf*.03+gr*.02,pl=smoothstep(.994,.9992,dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz));
vrAg=smoothstep(VR_AGUA,VR_AGUA+.03,pz)*pl;float hum=smoothstep(VR_AGUA-.12,VR_AGUA,pz)*pl;diffuseColor.rgb*=1.-.38*hum-.2*vrAg;
vrMoja=hum*.4-.1*(1.-hum);vrInc=sf*(vec2(vrN(vrM*38.),vrN(vrM*38.+31.))-.5)*.5;`;
function radMaterial(){if(!RAD.on)return; // lo llama pzMateriales, antes de que PZ_HOR reciba su propio desgaste
  const b=MATB.PZ_HOR,m=b.clone();MATB.VR_RAD=vrSombrea(m,{VR_M:PZ_ESC.VR_RAD.toFixed(2),VR_AGUA:CONFIG.mundo.reflejo.vereda.toFixed(3)},RAD_GL);
}
PZ_ESC.VR_RAD=3;
// true si el paño quedó puesto aquí. P: sus cuatro puntas en el mundo; y: su alto; col: el tono que traía
function radPano(P,y,col){
  if(!RAD.on||y<0.155||y>0.18)return false;const a=Math.hypot(P[1][0]-P[0][0],P[1][2]-P[0][2]),b=Math.hypot(P[3][0]-P[0][0],P[3][2]-P[0][2]);if(Math.min(a,b)<1.8)return false;if(SIN_DIBUJO)return true;
  RAD.n++;const R=aRand((Math.abs(P[0][0]*31+P[0][2]*77)|0)+3),k=[col[0]*0.92,col[1]*0.9,col[2]*0.85],c=[(P[0][0]+P[2][0])/2,(P[0][2]+P[2][2])/2];
  // las esquinas comidas: cada punta se parte en dos o tres quiebres
  const Q=[];for(let i=0;i<4;i++){const o=P[i],p=P[(i+3)%4],n=P[(i+1)%4],lp=Math.hypot(p[0]-o[0],p[2]-o[2]),ln=Math.hypot(n[0]-o[0],n[2]-o[2]),r=R()<0.4?0.12+R()*0.4:0.02,s=r*(0.5+R()*0.8),A=[o[0]+(p[0]-o[0])/lp*r,o[2]+(p[2]-o[2])/lp*r],B=[o[0]+(n[0]-o[0])/ln*s,o[2]+(n[2]-o[2])/ln*s];
    Q.push(A);if(r>0.1)Q.push([lerp((A[0]+B[0])/2,o[0],0.3),lerp((A[1]+B[1])/2,o[2],0.3)]);Q.push(B);}
  // debajo, tierra: asoma en las juntas y en las esquinas que faltan
  pzPiso("VR_TIE",P.map(p=>{const dx=p[0]-c[0],dz=p[2]-c[1],l=Math.hypot(dx,dz);return [p[0]+dx/l*0.05,p[2]+dz/l*0.05];}),y-0.006,0x5a4c3a);
  pzPiso("VR_RAD",Q,y,k);
  // maleza en la junta, de vez en cuando. Con el azar del paño: pzMata gasta el de la plaza, y el servidor no pasa por aquí
  const az=PZM.R;PZM.R=R;for(let i=0;i<4;i++)if(R()<0.22){const o=P[i],n=P[(i+1)%4],t=R();pzMata(lerp(o[0],n[0],t),y-0.01,lerp(o[2],n[2],t),0.2+R()*0.35,0.1+R()*0.24,R()<0.5?0xa8a878:0x93a074);}
  PZM.R=az;return true;
}
