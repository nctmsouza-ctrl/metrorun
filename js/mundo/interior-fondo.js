/* Metrorunners · js/mundo/interior-fondo.js — la luz de la calle entra a un local por su frente y se va perdiendo hacia el fondo. Desde la vereda se ve primero lo de la
   entrada y el resto queda en penumbra, en vez de una pieza pareja y gris.
   Se pinta en los vértices recién puestos, sin geometría ni luces nuevas. El marco es el del local: frente en v=0, fondo en v=d. CONFIG.mundo.fondo.
   Lo usan los que arman interiores (bLocal en maipu-b-piezas.js). Script clásico. */
"use strict";
// antes de armar: hasta dónde llegaba cada lote. Después se le pasa a fondoPinta
function fondoMarca(){const M=new Map();if(!SIN_DIBUJO&&AS&&CONFIG.mundo.fondo)for(const k in AS.B)M.set(AS.B[k],AS.B[k].nv);return M;}
const FONDO_NO=/^(lamp|gfake|glass|mugre)$/;
function fondoPinta(M,w,d,y,h){
  const C=CONFIG.mundo.fondo;if(SIN_DIBUJO||!AS||!C)return;const [ox,oz]=FO,[ex,ez]=FE,[fx,fz]=FF,E=ex*ex+ez*ez||1,D=fx*fx+fz*fz||1,L=Math.max(C.largo,d*0.9);
  for(const k in AS.B){const B=AS.B[k];if(FONDO_NO.test(B.k))continue;const p=B.p.a,c=B.c.a;
    for(let i=(M.get(B)||0)*3,n=B.nv*3;i<n;i+=3){const X=p[i]-ox,Z=p[i+2]-oz,v=(X*fx+Z*fz)/D,u=(X*ex+Z*ez)/E;if(v<-0.05||u<-0.3||u>w+0.3)continue;
      const t=clamp(v/L,0,1),a=1-(1-C.queda)*Math.pow(t,C.cae),s=clamp((p[i+1]-y)/h,0,1),q=a*(1-C.cielo*s*s*(0.35+0.65*t));c[i]*=q*(1-0.06*t);c[i+1]*=q;c[i+2]*=q*(1+0.04*t);}}
}
