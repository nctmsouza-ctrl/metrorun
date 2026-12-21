/* Metrorunners · js/juego/cuerpos.js — el cuerpo de las criaturas en 3D: pisan lo que tengan debajo (calle, escalón, mueble bajo o techo), caen con gravedad,
   saltan huecos y, si quedan metidas en una caja, salen por el lado más corto. Lo que cambia con el tamaño está en CONFIG.cuerpos.
   Lo usan moveEnemy (combate.js) y las rutas (pesadillas-ruta.js). Los cuatro jefes de jefe-*.js tienen su propia regla de choque (ariTopa).
   Corre igual solo y en el servidor. No se usa Rapier: con las 310 mil cajas del mapa real pesa 430 MB y 40 ms por cuadro. Script clásico: va después de combate.js. */
"use strict";
const CUE=CONFIG.cuerpos;
// tamaño de la criatura y sus medidas; se saca una vez
function cuerpoClase(e){
  if(e.cc)return e.cc;
  const k=e.jx||e.variant,t=CONFIG.pesadillas.tipos[k],n=!e.pes&&e.isBoss?"jefe":t&&t.grande?"grande":(e.h||1.8)<1.2?"chica":"humana";
  e.cc={n,...CUE.clases[n],baja_:CUE.bajan.includes(k)};e.paso=e.cc.paso;return e.cc;
}
const cuerpoPie=e=>Math.min(0.35,(e.r||0.4)*0.5); // medio ancho de lo que apoya: en un borde cae cuando ya va medio cuerpo afuera
// lo más alto que se pisa en (x,z) sin subir más de "sube" sobre y
function cuerpoSuelo(x,z,y,k,sube){
  let s=groundYAt(x,z,y);const tope=y+sube;
  for(const b of qBoxes(x-k,x+k,z-k,z+k))if(b.y1<=tope&&b.y1>s&&b.x1>x-k&&b.x0<x+k&&b.z1>z-k&&b.z0<z+k)s=b.y1;
  return s;
}
// después de moverse: queda parada en lo que pisa, o cae
function cuerpoCae(e,dt){
  const c=cuerpoClase(e),k=cuerpoPie(e);let vy=e.vy||0;
  if(vy<=0){
    const s=cuerpoSuelo(e.x,e.z,e.y,k,c.paso);
    if(e.y-s<=(e.enSuelo===false?0.02:c.paso)){e.y+=clamp(s-e.y,-CUE.sube*dt,CUE.sube*dt);e.vy=0;e.enSuelo=true;e.vuelo=null;e.descuelga=false;return;} // los escalones se suben y bajan pisando, sin tirón
  }
  e.enSuelo=false;vy=Math.max(e.descuelga?-CUE.descuelga:-30,vy-CUE.gravedad*dt);
  if(vy>0)for(const b of qBoxes(e.x-k,e.x+k,e.z-k,e.z+k))if(b.tag!=="f"&&b.y0>=e.y+e.h-0.1&&b.y0<e.y+e.h+vy*dt&&b.x1>e.x-k&&b.x0<e.x+k&&b.z1>e.z-k&&b.z0<e.z+k){vy=0;break;}
  const y=e.y+vy*dt,s=vy<=0?cuerpoSuelo(e.x,e.z,e.y,k,0.02):-1e9;
  e.vy=vy;e.y=Math.max(s,y);
  if(vy<=0&&y<=s){e.vy=0;e.enSuelo=true;e.vuelo=null;e.descuelga=false;}
  else cuerpoSale(e);
}
// metida en una caja: sale por el lado más corto, si ese lado está libre
function cuerpoSale(e){
  const b=eOverlap(e,e.x,e.z);if(!b||b.pu)return false;const r=e.r+0.01;
  const L=[[b.x0-r,e.z],[b.x1+r,e.z],[e.x,b.z0-r],[e.x,b.z1+r]].map(q=>[...q,Math.hypot(q[0]-e.x,q[1]-e.z)]).sort((p,q)=>p[2]-q[2]);
  for(const [x,z,d] of L)if(d<=e.r*2+0.1&&!eOverlap(e,x,z)){e.x=x;e.z=z;return true;}
  return false;
}
// salta hasta (x,z,y) en arco; mientras vuela no cambia de rumbo
function cuerpoSalta(e,x,z,y,vel){
  const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz),sube=Math.max(0,y-e.y),T=Math.max(d/Math.max(vel*1.25,4),2*Math.sqrt(2*(sube+0.35)/CUE.gravedad));
  e.vy=(y-e.y)/T+CUE.gravedad*T/2;e.vuelo=[dx/T,dz/T];e.enSuelo=false;
}
// cuánto girar para no chocar con otra que va adelante: la rodea por el lado que quede libre. Las pesadas casi no se desvían
function cuerpoEsquiva(e,ang,x,z){
  if(e.air||e.enSuelo===false)return 0;const c=Math.cos(ang),s=Math.sin(ang),meta=Math.hypot(x-e.x,z-e.z);let g=0,peor=0;
  for(const o of enemies){
    if(o===e||o.air)continue;const dx=o.x-e.x,dz=o.z-e.z,m=e.r+o.r+CUE.esquiva;if(dx>m||dx<-m||dz>m||dz<-m)continue;
    const d=Math.hypot(dx,dz);if(d>=m||d>meta||o.y>e.y+e.h||e.y>o.y+o.h)continue;
    const f=dx*c+dz*s,l=dz*c-dx*s;if(f<=0||Math.abs(l)>(e.r+o.r)*1.05)continue;
    const p=(m-d)/m*(1.25-cuerpoClase(e).pesa);if(p>peor){peor=p;g=(Math.abs(l)<0.05?(e.id%2?1:-1):l>0?-1:1)*Math.min(1.1,0.35+p*1.6);}
  }
  if(!g)return 0;const q=e.r+0.7,libre=a=>pesRecta(e,e.x,e.z,e.x+Math.cos(ang+a)*q,e.z+Math.sin(ang+a)*q);
  return libre(g)?g:libre(-g)?-g:0;
}
