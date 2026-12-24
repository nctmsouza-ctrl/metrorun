/* Metrorunners · js/juego/cuerpos.js — el cuerpo de las criaturas en 3D: pisan lo que tengan debajo (calle, escalón, mueble bajo o techo), caen con gravedad,
   saltan huecos y, si quedan metidas en una caja, salen por el lado más corto. Lo que cambia con el tamaño está en CONFIG.cuerpos.
   Lo usan moveEnemy (combate.js) y las rutas (pesadillas-ruta.js). Los cuatro jefes de jefe-*.js tienen su propia regla de choque (ariTopa) y siguen el piso con cuerpoJefe. Si la presa está arriba, trepan (cuerpoArriba, cuerpoSube).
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
  else cuerpoSale(e,dt);
}
// metida en una caja: sale por el lado más corto, si ese lado está libre
function cuerpoSale(e,dt){
  const b=eOverlap(e,e.x,e.z);if(!b||b.pu)return false;const r=e.r+0.01;
  const L=[[b.x0-r,e.z],[b.x1+r,e.z],[e.x,b.z0-r],[e.x,b.z1+r]].map(q=>[...q,Math.hypot(q[0]-e.x,q[1]-e.z)]).sort((p,q)=>p[2]-q[2]);
  for(const [x,z,d] of L)if(d<=e.r*2+0.1&&!eOverlap(e,x,z)){const q=Math.min(1,14*dt/(d||1));e.x+=(x-e.x)*q;e.z+=(z-e.z)*q;return true;} // de a poco, sin tirón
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

/* ---- trepar tras alguien que está arriba ---- */
const CUE_VIAS=new Map(); // lugar de la presa y tipo de criatura → por qué muros se llega: {L:[[xPie,zPie,yPie,xTope,zTope,yTope]...],i,t}
// busca desde la presa hacia afuera hasta la calle, dos direcciones por paso para no cargar al servidor. null: todavía buscando
function cuerpoVias(e,x,z,y){
  const k=(e.jx||e.variant)+"@"+Math.round(x/2)+","+Math.round(z/2)+","+Math.round(y),ya=performance.now();let V=CUE_VIAS.get(k);
  if(!V||ya-V.t>9000){if(CUE_VIAS.size>60)CUE_VIAS.clear();CUE_VIAS.set(k,V={L:[],i:0,t:ya,x,z,y});}
  const C=cuerpoClase(e),pie=cuerpoPie(e);
  for(let n=0;V.i<16&&n<2&&RUT.gasto<RUT.tope;n++){
    const t0=performance.now(),g=V.i++*Math.PI/8,c=Math.cos(g),s=Math.sin(g);let h=V.y;
    for(let d=0.4;d<30;d+=0.4){
      const px=V.x+c*d,pz=V.z+s*d,q=cuerpoSuelo(px,pz,h,pie,1.5); // un parapeto se pasa por encima
      if(q<h-C.paso){
        if(q-groundYAt(px,pz,q)>0.3){h=q;continue;} // otro techo más abajo: se sigue desde ahí
        if(h-q>C.trepa)break;
        for(let m=0;m<=0.8;m+=0.2){ // el pie del muro, corrido hacia afuera si hay cornisa
          const r=d+e.r+m,fx=V.x+c*r,fz=V.z+s*r,w=e.r*0.9;if(eOverlap({r:e.r,h:e.h,y:q,paso:C.paso},fx,fz))continue;
          if(qBoxes(fx-w,fx+w,fz-w,fz+w).some(b=>b.tag!=="f"&&b.y1>q+C.paso&&b.y0<h+e.h&&b.x1>fx-w&&b.x0<fx+w&&b.z1>fz-w&&b.z0<fz+w))continue;
          for(let a=Math.max(0,d-0.4-pie),j=0;j<5&&a>=0;j++,a-=0.35)if(!eOverlap({r:e.r,h:e.h,y:h,paso:C.paso},V.x+c*a,V.z+s*a)){V.L.push([fx,fz,q,V.x+c*a,V.z+s*a,h]);break;} // arriba tiene que caber entera
          break;
        }
        break;
      }
      if(d>0.8&&eOverlap({r:pie,h:e.h,y:q,paso:C.paso},px,pz))break;
      h=q;
    }
    RUT.gasto+=performance.now()-t0;
  }
  return V.i<16?null:V.L;
}
// la presa está arriba: mira un rato, elige un muro, va hasta su pie y trepa. null: no puede, que siga como siempre
function cuerpoArriba(e,x,z,y,salta,vel,dt){
  const C=cuerpoClase(e),T=CUE.trepan;
  if(!C.trepa||y===undefined||y<e.y+C.paso+0.5||e.air||T.noSaben.includes(e.jx)||y>9&&MAIPU_REAL_ON&&ptSuelo(x,z,y)!==null){if(!salta)e.via=null;return null;}
  if(salta&&!e.via)return null;
  const v=e.via||(e.via={esp:T.espera*(0.7+(e.id%5)*0.15),w:null,t:0,no:[]});if((v.esp-=dt)>0)return null;
  if(!v.w||(v.t+=dt)>9||Math.hypot(v.x-x,v.z-z)>5||Math.abs(v.y-y)>1.5){
    if(v.w&&v.t>9)v.no.push(v.w[0]+v.w[1]);v.w=null;const L=cuerpoVias(e,x,z,y);if(!L)return null;
    if(enemies.reduce((n,o)=>n+(o!==e&&o.via&&o.via.w&&Math.hypot(o.via.x-x,o.via.z-z)<6?1:0),0)>=T.aLaVez){v.esp=1;return null;}
    let m=1e9;for(const w of L){if(Math.abs(w[2]-e.y)>1||v.no.includes(w[0]+w[1]))continue;let c=Math.hypot(w[0]-e.x,w[1]-e.z)+Math.hypot(w[0]-x,w[1]-z)*0.6+w[5]-w[2];for(const o of enemies)if(o!==e&&o.via&&o.via.w===w)c+=9;if(c<m){m=c;v.w=w;}}
    if(!v.w){v.esp=2.5;return null;}v.t=0;v.x=x;v.z=z;v.y=y;
  }
  const w=v.w,d=Math.hypot(w[0]-e.x,w[1]-e.z);
  if(d<0.7&&e.enSuelo!==false&&!enemies.some(o=>o!==e&&o.esc&&o.y<e.y+e.h+0.3&&Math.hypot(o.x-e.x,o.z-e.z)<e.r+o.r)){e.esc={w,x:e.x,z:e.z};e.pes.v=0;pesPoner(e,"sube");return 0;}
  return d<0.35?pesQuieta(e,dt):pesCamina(e,w[0],w[1],vel,dt);
}
// en el muro: sube pegada, pasa el borde y queda parada. Un empujón fuerte o un aturdimiento la bota
function cuerpoSube(e,a,dt){
  const E=e.esc;if(!E||e.stun>CUE.trepan.aturde||Math.hypot(e.kx,e.kz)>CUE.trepan.bota){e.esc=null;e.via=null;e.enSuelo=false;e.vy=0;pesListo(e);return pesQuieta(e,dt);}
  const w=E.w,C=cuerpoClase(e),ang=Math.atan2(w[4]-w[1],w[3]-w[0]);ariEncara(e,ang,9,dt);e.vy=0;e.enSuelo=false;e.kx=e.kz=0;
  if(e.y<w[5]-0.01){const k=1-Math.exp(-10*dt);e.x+=(w[0]-e.x)*k;e.z+=(w[1]-e.z)*k;e.y=Math.min(w[5],e.y+C.sube*dt);return C.sube;}
  const dx=w[3]-e.x,dz=w[4]-e.z,d=Math.hypot(dx,dz),q=C.sube*1.3*dt;
  if(d>q){e.x+=dx/d*q;e.z+=dz/d*q;return C.sube;}
  e.x=w[3];e.z=w[4];e.esc=e.via=null;e.enSuelo=false;if(a.R){a.R.L=null;a.R.t=0;a.R.tope=false;}pesListo(e);return 0;
}
/* ---- los jefes ---- en la calle siguen el piso (vereda, plaza hundida) con gravedad; saltando o en una azotea manda e.air, que es altura desde y=0 */
function cuerpoJefe(e,dt,vuela){
  if(CIERRE.on)cierreEcha(e);
  if(vuela||e.air>0.5){e.y=0;e.vy=0;return;}
  e.air=0;const s=groundYAt(e.x,e.z);
  if(e.y-s<=1.2){e.y+=clamp(s-e.y,-CUE.sube*dt,CUE.sube*dt);e.vy=0;return;}
  e.vy=Math.max(-30,(e.vy||0)-CUE.gravedad*dt);e.y=Math.max(s,e.y+e.vy*dt);
}
