/* Metrorunners · js/mundo/marquesinas.js — lo que cubre la vereda delante de los locales: losas de hormigón que salen del muro, mordidas y con los fierros a la vista, y aleros de zinc sobre pies de fierro.
   Van donde el muro está limpio a 3 m de alto (los tramos «c» de remates-datos.js) y bajo los letreros de los locales (marqLetrero). Chocan igual en el servidor: quedan sobre la cabeza y se puede caer encima.
   Va antes de los edificios, que avisan sus letreros; se arma antes que fachadasArma, que no pone climas ni tableros donde hay una. CONFIG.mundo.marquesinas. Script clásico. */
"use strict";
const MARQ={L:[],F:[],T:[]};
// un toldo o alero que ya trae el edificio (medidas del edificio): ahí no va otro techo
function marqToldo(u,v,y){const p=WP(u,y,v);if(y<5)MARQ.T.push([p[0],p[2]]);}
// un letrero de local, avisado por quien lo arma: dos puntas y un punto hacia la calle (x,z del mundo) y el alto de abajo. Debajo va su techo
function marqLetrero(a,b,f,y,h){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<2.2||h>2.2)return;const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;MARQ.F.push([x,z,y,Math.atan2(f[0]-x,f[1]-z),L]);}
// L: {x,z,y,g,l,d,b,al}: centro en el muro, alto de abajo, giro, largo, vuelo, azar del edificio, alto sobre la vereda y si es de un local
function marquesinas(){
  const C=CONFIG.mundo.marquesinas;if(!C)return;const num=(i,n)=>parseInt(REMATES.substr(i,n),36),T=MARQ.F.map(q=>[...q,1]);
  for(let i=0;i<REMATES.length;i+=18)if(REMATES[i]==="c")T.push([num(i+1,4)/100-500,num(i+5,4)/100-600,num(i+9,3)/100-4.9,num(i+12,3)/46655*6.28319,num(i+15,3)/100,0]);
  for(const [x,z,y0,g,L,local] of T){
    // bajo un letrero cuelga a la altura del dintel, para que desde la calle se lea entero
    const nx=Math.sin(g),nz=Math.cos(g),su=comSuelo(x+nx*0.6,z+nz*0.6),y=local?Math.min(y0-0.32,Math.max(su+2.4,y0-0.55)):y0,al=y-su;if(al<2.35||al>4.6||!local&&L<C.minimo)continue;
    // decide el edificio: todo su frente lleva lo mismo
    const b=Math.abs(Math.sin(Math.floor(x/16)*37.7+Math.floor(z/16)*91.3)*24634.6)%1,parte=C.parte[local];if(b>parte)continue;
    const R=aRand(Math.round(Math.abs(x*71+z*37))+11),V=C.vuelo[local],d=V[0]+(V[1]-V[0])*(b*7.3%1),n=Math.ceil(L/C.largo),w=L/n;
    for(let k=0;k<n;k++){const l=w-(local?0.06:n>1?0.5:0.3),e=-L/2+w*(k+0.5),q={x:x+nz*e,z:z-nx*e,y,g,l,d,b:b/parte,al,local};const s=R();
      if(!marqCabe(q)||s<(local||marqAbierto(q)?C.falta:C.ciego)||MARQ.L.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<(o.l+l)/2-0.1&&Math.abs(o.y-y)<1.5))continue;MARQ.L.push(q);marqChoca(q);if(!SIN_DIBUJO)(q.b<C.zinc?marqZinc:marqLosa)(q,aRand(Math.round(Math.abs(q.x*31+q.z*17))+5));}}
}
const marqP=(q,e,o)=>[q.x+Math.cos(q.g)*e+Math.sin(q.g)*o,q.z-Math.sin(q.g)*e+Math.cos(q.g)*o];
// aire libre delante del muro, de un metro bajo la losa a medio metro sobre ella
function marqCabe(q){for(const [x,z] of MARQ.T){const u=x-q.x,v=z-q.z;if(Math.abs(u*Math.cos(q.g)-v*Math.sin(q.g))<q.l/2+0.4&&Math.abs(u*Math.sin(q.g)+v*Math.cos(q.g))<2.2)return false;}
  for(let e=-q.l/2;e<=q.l/2+0.01;e+=q.l/Math.ceil(q.l/0.6))for(const o of [0.35,0.7,q.d,q.d+0.25]){const [a,c]=marqP(q,e,o);for(const b of qBoxes(a-0.08,a+0.08,c-0.08,c+0.08))if(b.x1>a-0.08&&b.x0<a+0.08&&b.z1>c-0.08&&b.z0<c+0.08&&b.y1>q.y-1&&b.y0<q.y+0.5)return false;}
  // cielo encima: si hay techo, es el muro de adentro de un local
  for(const e of [-q.l/3,0,q.l/3])for(const o of [0.6,1.6])if(marqHay(...marqP(q,e,o),q.y+0.3,q.y+14))return false;
  for(const e of [-q.l/3,0,q.l/3])for(const o of [2,3,4])if(marqHay(...marqP(q,e,o),q.y-1.6,q.y-0.6))return false;return true;}
// con vereda por delante (4 m) no es un callejón; y si detrás hay puerta o vitrina, ahí se justifica
const marqHay=(a,c,y0,y1)=>qBoxes(a-0.05,a+0.05,c-0.05,c+0.05).some(b=>b.x1>a-0.05&&b.x0<a+0.05&&b.z1>c-0.05&&b.z0<c+0.05&&b.y1>y0&&b.y0<y1);
function marqAbierto(q){let v=0,n=0;for(let e=-q.l/2+0.3;e<q.l/2;e+=0.5){n++;if([-0.12,-0.3].every(o=>!marqHay(...marqP(q,e,o),q.y-1.9,q.y-1.4)))v++;}return v/n>0.2;}
function marqChoca(q){const s=Math.abs(Math.sin(q.g)),c=Math.abs(Math.cos(q.g));
  if(Math.min(s,c)<0.05){const [a,b]=marqP(q,0,q.d/2);pzChoca(a,q.y,b,c*q.l+s*q.d,0.16,s*q.l+c*q.d);return;}
  const n=Math.ceil(q.l/(q.d*0.7)),t=q.d*0.8;for(let i=0;i<n;i++){const [a,b]=marqP(q,((i+0.5)/n-0.5)*(q.l-t),q.d/2);pzChoca(a,q.y,b,t,0.16,t);}}
// ¿tapa este punto del muro? para no colgar un clima dentro de la losa
const marqTapa=(x,y,z)=>MARQ.L.some(q=>Math.abs(q.x-x)<q.l&&Math.abs(q.z-z)<q.l&&y>q.y-0.8&&y<q.y+0.7&&Math.abs((x-q.x)*Math.cos(q.g)-(z-q.z)*Math.sin(q.g))<q.l/2+0.5&&Math.abs((x-q.x)*Math.sin(q.g)+(z-q.z)*Math.cos(q.g))<q.d);
const MARQ_GRIS=[0x9a9488,0x857f73,0x8f8a80,0x777268],MARQ_ZINC=[0x7d7a74,0x6d5a4c,0x74807f,0x80604a];
// viga donde se apoya: en un local, el muro de atrás es puro vidrio
function marqViga(q,mat,c){if(!q.local)return;const [a,b]=marqP(q,0,0.03);pzCaja(mat,a,q.y-0.06,b,q.l,0.32,0.12,q.g,c,{});}
function marqLosa(q,R){marqViga(q,"PZ_HOR",dimc(MARQ_GRIS[q.b*41%4|0],0.8));
  const c=pzCol(MARQ_GRIS[q.b*41%4|0]),t=(k)=>c.map(v=>v*k),n=Math.ceil(q.l/0.28),T=(e,o,h)=>{const [a,b]=marqP(q,e,o);return[a,q.y+h,b];},F=[],W=[];
  // mordidas: pedazos del borde que se cayeron
  const M=[];for(let i=0,k=Math.max(1,Math.round(q.l/4.5));i<k;i++)if(R()<0.75)M.push([(R()-0.5)*q.l*1.05,0.35+R()*0.75,q.d*(0.3+R()*0.4)]);
  for(let i=0;i<=n;i++){const e=(i/n-0.5)*q.l;let d=q.d;for(const [a,w,h] of M){const u=Math.abs(e-a)/w;if(u<1)d=Math.min(d,q.d-h*Math.pow(1-u,0.45)*(0.8+R()*0.35));}F.push([e,Math.max(0.22,d),d<q.d-0.03]);W.push(0.82+R()*0.3);}
  for(let i=0;i<n;i++){const [a,p,r]=F[i],[b,s,u]=F[i+1],v=W[i],w=W[i+1],roto=r||u,al=roto?0:0.13;
    // arriba con mugre junto al muro; abajo más oscuro hacia el muro y manchado de humedad
    pzQ("PZ_HOR",T(a,p,0.16),T(b,s,0.16),T(b,0,0.19),T(a,0,0.19),0,null,[t(0.8*v),t(0.8*w),t(0.42*w),t(0.42*v)]);
    pzQ("PZ_HOR",T(a,0,-0.03),T(b,0,-0.03),T(b,s,0),T(a,p,0),0,null,[t(0.5*v),t(0.5*w),t(0.74*w),t(0.74*v)]);
    // canto: entero, con goterón; roto, áspero y más claro
    pzQ("PZ_HOR",T(a,p,-al),T(b,s,-al),T(b,s,0.16),T(a,p,0.16),0,null,roto?[t(1.05*w),t(0.95*v),t(1.15*v),t(1.1*w)]:[t(0.7*v),t(0.7*w),t(1.2*w),t(1.2*v)]);
    if(al)pzQ("PZ_HOR",T(b,s-0.07,-al),T(a,p-0.07,-al),T(a,p-0.07,0),T(b,s-0.07,0),t(0.5)),pzQ("PZ_HOR",T(a,p-0.07,-al),T(b,s-0.07,-al),T(b,s,-al),T(a,p,-al),t(0.5));}
  for(const [i,m] of [[0,-1],[n,1]]){const [e,p]=F[i],A=[T(e,p,-0.03),T(e,0,-0.03),T(e,0,0.19),T(e,p,0.16)];pzP("PZ_HOR",m<0?A.reverse():A,t(0.8));}
  // fierros de la losa: siguen hasta donde llegaba el hormigón, vencidos
  for(const [a,w,h] of M){for(let e=a-w*0.8;e<a+w*0.8;e+=0.15+R()*0.05){if(Math.abs(e)>q.l/2-0.05)continue;const i=Math.round((e/q.l+0.5)*n),p=F[i][1],g=Math.max(0,q.d-p-0.02)*(0.5+R()*0.6);if(g<0.06)continue;const s=(R()-0.5)*0.12,y=R()*0.16;
      const A=T(e,p-0.08,0.07),B=T(e+s*0.4,p+g*0.55,0.06-y*0.25),D=T(e+s,p+g,0.05-y);pzBarra("PZ_MET",A,B,0.009,0x6a3f28,5);pzBarra("PZ_MET",B,D,0.009,0x5a3322,5);}
    // lo que se cayó sigue abajo
    if(Math.abs(a)<q.l/2){const [x,z]=marqP(q,a,q.d*0.8),y=comSuelo(x,z);if(Math.abs(q.y-q.al-y)<0.2){pzMancha(1,x,y+0.003,z,w*2.2+0.6,1.5,q.g,0x5f5a50);for(let i=0;i<9+h*14;i++){const k=0.03+R()*R()*0.17,[X,Z]=marqP(q,a+(R()-0.5)*w*1.9,q.d*0.8+(R()-0.5)*1.1);debrisChunk(R,X,y-0.01,Z,k,k*0.7,k*0.8,dimc(MARQ_GRIS[q.b*41%4|0],0.7+R()*0.4));}}}}
}
function marqZinc(q,R){marqViga(q,"PZ_MET",dimc(0x4a453f,0.9));
  const o=MARQ_ZINC[q.b*97%4|0],T=(e,p,h)=>{const [a,b]=marqP(q,e,p);return[a,q.y+h,b];},H=p=>0.3-0.2*p/q.d,fi=dimc(0x3a3632,0.9),n=Math.max(2,Math.round(q.l/1.6));
  // marco: pies desde el muro cada metro y medio, dos costaneras
  for(let i=0;i<=n;i++){const e=(i/n-0.5)*(q.l-0.1);pzBarra("PZ_MET",T(e,0,H(0)-0.05),T(e,q.d,H(q.d)-0.05),0.026,fi);pzBarra("PZ_MET",T(e,0.01,-0.42),T(e,q.d*0.72,H(q.d*0.72)-0.06),0.018,fi);}
  for(const p of [q.d*0.45,q.d-0.03])pzBarra("PZ_MET",T(-q.l/2,p,H(p)-0.025),T(q.l/2,p,H(p)-0.025),0.022,fi);
  // canaleta del borde, el canto que se lee desde la calzada
  {const c=dimc([0xa39c8e,0x8d8578,0x9aa09a][q.b*53%3|0],0.95),z=H(q.d)-0.1,[a,b]=marqP(q,0,q.d+0.1);pzCaja("PZ_MET",a,q.y+z-0.04,b,q.l-0.04,0.13,0.1,q.g,c,{});}
  // planchas acanaladas de 0,85 m: algunas faltan, otras cuelgan
  const m=Math.max(1,Math.round(q.l/0.85)),w=q.l/m;for(let k=0;k<m;k++){const s=R();if(s<0.1)continue;const cae=s>0.88?0.12+R()*0.2:0,largo=q.d+0.08+R()*0.05,v=0.75+R()*0.4,c=pzCol(o).map(a=>a*v),ox=[c[0]*0.62,c[1]*0.45,c[2]*0.34],N=Math.round(w/0.07),e0=-q.l/2+w*k,y=k%2*0.006;
    const P=(i,p)=>T(e0+w*i/N,p,H(p)+(i%2?0.016:-0.008)+y-(p>q.d*0.5?cae*(i/N):0)),r=[0.02,q.d*0.5,largo];
    for(let i=0;i<N;i++)for(let j=0;j<2;j++){const a=P(i,r[j+1]),b=P(i+1,r[j+1]),d=P(i+1,r[j]),f=P(i,r[j]),z=i%2?1:0.72,A=j?ox:c,B=j?c:ox;pzQ("PZ_MET",a,b,d,f,0,null,[A,A,B,B].map(l=>l.map(g=>g*z)));pzQ("PZ_MET",f,d,b,a,0,null,[B,B,A,A].map(l=>l.map(g=>g*z*0.6)));}}
}
