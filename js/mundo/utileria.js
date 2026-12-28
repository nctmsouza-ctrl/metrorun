/* Metrorunners · js/mundo/utileria.js — objetos de verdad dentro de los locales: modelos escaneados de Poly Haven (CC0), alivianados y con una sola lámina para todos
   (tools/utileria, modelos/utileria.js). Reemplazan a los que estaban hechos de cajas y cilindros, en el mismo lugar y con el mismo choque.
   Quien arma un mueble llama a utPon en el marco del local y queda anotado en su edificio (AS.ut). El edificio los pone al terminar de armarse y los saca al alejarse
   (utEntra y utSale, arquitectura-unidades.js). En la tarjeta hay una malla por forma, con cupo fijo (repetidas.js). Solo dibujo. Script clásico. */
"use strict";
const UT={T:null,t:0,K:null,S:[],libre:[],usa:null,U:new Set(),fuera:0};
const utHay=()=>!!CONFIG.mundo.utileria&&(SIN_DIBUJO||typeof UTILERIA_GLB!=="undefined");
/* k: forma · (u,v): su lugar en el marco, y: piso donde apoya · g: giro desde el marco (0 mira hacia +z) · rx: tumbado hacia atrás · s: tamaño (número o [x,y,z]) · c: tono que multiplica la foto
   ab: con rx, cuánto se corre hacia abajo su centro, para girar por el medio y no por la base. Devuelve false si hay que dibujarlo como antes */
function utPon(k,u,y,v,o={}){
  if(!utHay())return false;if(SIN_DIBUJO||!AS)return true;const p=WP(u,y,v);(AS.ut||(AS.ut=[])).push({k,x:p[0],y:p[1],z:p[2],g:Math.atan2(FF[0],FF[1])+(o.g||0),rx:o.rx||0,ab:o.ab||0,s:o.s||1,c:o.c||null,luz:1});return true;
}
// mueble largo hecho de varios iguales, uno al lado del otro: de 0 a w, fondo f y alto a. t: medidas del modelo
function utFila(k,t,w,f,a,y,c){const n=Math.max(1,Math.round(w/(t[0]*0.95)));for(let i=0;i<n;i++)if(!utPon(k,(i+0.5)*w/n,y,f/2,{s:[w/n/t[0],a/t[1],f/t[2]],c}))return false;return true;}
// silla plástica: el color pedido, pero desteñido. Las que se pedían negras van blancas, que es como son
const utTono=c=>{const m=Math.max(c[0],c[1],c[2],0.05);if(m<0.28)return [0.9,0.88,0.8];const k=0.35+0.5*Math.sqrt(m);return [0,1,2].map(i=>k*(0.42+0.58*c[i]/m));};
// caja de cartón del porte pedido. Las muy chicas, muy grandes o aplastadas siguen como estaban
function utCaja(a0,b0,a1,b1,y0,y1,col){
  const w=a1-a0,d=b1-b0,h=y1-y0;if(Math.min(w,d,h)<0.2||Math.max(w,d,h)>0.95||h>1.6*Math.min(w,d))return false;
  const T=[0.387,0.342,0.516],gira=w>d,g=gira?Math.PI/2:0,q=col?(col[0]+col[1]+col[2])/3:0.3;return utPon("cartonph",(a0+a1)/2,y0,(b0+b1)/2,{g,s:[(gira?d:w)/T[0],h/T[1],(gira?w:d)/T[2]],c:[0.92,0.95,1.08].map(t=>t*clamp(0.55+q,0.6,1))});
}
// lo que cuelga del cielo de un local
const UT_VENT=new Set(["soda","almacen","peluqueria","bar","restaurante","panaderia","carnes","botilleria","pizza"]);
function utLocal(w,d,y,h,rubro){if(UT_VENT.has(rubro)&&w>2.6&&d>4&&h-y>2.7)utPon("ventilador",w/2,h-0.01,Math.min(2.55,d/2),{g:(FO[0]*3+FO[1])%3,s:0.9});}
// lo que quedó botado en el piso libre de cada local; bajo y blando, porque no choca. entra(k,x,z,y,g) dice si cabe
const UT_SUELTO={def:["bolsaph","cartonph"],almacen:["javaplas","cartonph","bolsaph"],botilleria:["javaplas","javaplas"],carnes:["javaplas","bolsaph"],panaderia:["javaplas","cartonph"],flores:["javaplas"],soda:["bolsaph","javaplas","bidonph"],restaurante:["bolsaph","javaplas"],pizza:["bolsaph"],medico:["botiquin","bolsaph"],farmacia:["botiquin","cartonph"],dental:["botiquin"],taller:["neumaticoph","bidonph"],ferreteria:["cartonph","cartonph"]},UT_JAVA=[[0.75,0.32,0.28],[0.35,0.55,0.75],[0.9,0.85,0.7],[0.45,0.6,0.42]];
function utSuelta(L,entra){
  if(!utHay()||SIN_DIBUJO)return;for(const l of L){const R=aRand(((l.o[0]*29+l.o[1]*61)|0)*2+7),Q=UT_SUELTO[l.rubro]||UT_SUELTO.def,n=l.w>6?3:2;
    for(let i=0;i<n;i++){const k=Q[i%Q.length];for(let q=0;q<16;q++){const lado=R()<0.7,u=lado?(R()<0.5?0.4+R()*0.35:l.w-0.4-R()*0.35):0.6+R()*(l.w-1.2),v=0.5+R()*Math.min(3.6,l.d-1.2),x=l.o[0]+u*l.e[0]+v*l.f[0],z=l.o[1]+u*l.e[1]+v*l.f[1],g=R()*6.2832;if(entra("ut_"+k,x,z,l.y,g)==null)continue;
      const cae=k==="neumaticoph",t=0.85+R()*0.3;(AS.ut||(AS.ut=[])).push({k,x,y:l.y+(cae?0.085:0),z,g,rx:cae?-Math.PI/2:0,ab:cae?0.309:0,s:k==="bolsaph"?0.75+R()*0.25:k==="cartonph"?0.8+R()*0.4:1,c:k==="javaplas"?UT_JAVA[R()*4|0]:[t,t,t],luz:fondoLuz(L,x,z,l.y)});break;}}}
}
function utFoto(n,color){
  const c=mkCanvas(2,2),x=c.getContext("2d");x.fillStyle=color?"#6b675e":n==="relieve"?"#8080ff":"#ffc000";x.fillRect(0,0,2,2);
  const t=new THREE.Texture(c);t.flipY=false;if(color)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;t.needsUpdate=true;const im=new Image();im.onload=()=>{t.dispose();t.image=im;t.needsUpdate=true;};im.src="img/tex/utileria/"+n+".webp";return t;
}
// cupo de cada forma: cuántas pueden estar armadas a la vez en los edificios cercanos
// las fotos oscuras se pierden en la penumbra de un local: se aclaran
const UT_CLARO={sillonpelo:1.7,botiquin:1.7,bolsaph:0.95,neumaticoph:1.5,ventilador:1.3,cajonera:1.2,cartonph:1.15,balongas:1.3,estanteph:2.3,escritorioph:1.35,mesaph:1.15};
const UT_CUPO={monobloc:200,cartonph:200,registradora:50,muebleph:140,mesaph:120,estanteph:180,escritorioph:60},UT_MAX=1100;
function utileriaArma(){
  if(SIN_DIBUJO||!utHay())return;
  const lee=(b,T)=>{const a=atob(b),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return new T(u.buffer);},K=UT.K=Object.keys(UTILERIA_GLB),G=[],cabe=K.map(k=>UT_CUPO[k]||40);
  for(const k of K){const o=UTILERIA_GLB[k],g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(lee(o.p,Int16Array),3,true));g.setAttribute("normal",new THREE.BufferAttribute(lee(o.n,Int8Array),3,true));g.setAttribute("uv",new THREE.BufferAttribute(lee(o.u,Uint16Array),2,true));g.setIndex(new THREE.BufferAttribute(lee(o.i,Uint16Array),1));G.push(g);UT.S.push(o.s);}
  const arm=utFoto("arm"),m=MATB.UTIL=new THREE.MeshStandardMaterial({map:utFoto("color",true),normalMap:utFoto("relieve"),roughnessMap:arm,metalnessMap:arm,roughness:1,metalness:0.35,envMapIntensity:0.7});m.userData.liso=true;
  UT.T=repetidas("utileria",m,G,cabe,UT_MAX);UT.usa=K.map(()=>0);UT.cabe=cabe;for(let i=UT_MAX-1;i>=0;i--)UT.libre.push(i);
  rptEntra(UT.T,new THREE.Sphere(new THREE.Vector3(0,0,0),1500));if(ASTAT.ut)utEntra({ut:ASTAT.ut,cer:true});
}
function utEntra(u){
  if(!UT.T||!u.ut||!u.ut.length)return;UT.U.add(u);UT.t=0;const M=new THREE.Matrix4(),N=new THREE.Matrix4(),e=new THREE.Euler(0,0,0,"YXZ"),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color();
  for(const a of u.ut){a.ve=false;a.i=-1;const n=a.f=UT.K.indexOf(a.k);if(UT.usa[n]>=UT.cabe[n]||!UT.libre.length){UT.fuera++;continue;}UT.usa[n]++;const i=a.i=UT.libre.pop(),z=UT.S[n],E=Array.isArray(a.s)?a.s:[a.s,a.s,a.s];
    M.compose(p.set(a.x,a.y+(u.rel?relEn(a.x,a.z):0),a.z),q.setFromEuler(e.set(a.rx,a.g,0)),s.set(E[0]*z,E[1]*z,E[2]*z));if(a.ab)M.multiply(N.makeTranslation(0,-a.ab/(E[1]*z),0));
    const l=a.luz*(UT_CLARO[a.k]||1),t=a.c||[1,1,1];rptPone(UT.T,i,M,c.setRGB(t[0]*l*0.92,t[1]*l*0.9,t[2]*l*0.85));}
}
function utSale(u){if(!UT.U.delete(u))return;for(const a of u.ut)if(a.i>=0){UT.T.g[a.i]=-1;UT.libre.push(a.i);UT.usa[a.f]--;}UT.T.sucio=true;u.ut=null;}
function utileriaPaso(dt){
  if(!UT.T||(UT.t-=dt)>0)return;UT.t=0.3;const V=CONFIG.mundo.utileria.ve,cx=camera.position.x,cz=camera.position.z;
  for(const u of UT.U)for(const a of u.ut){if(a.i<0)continue;const r=a.ve?V*1.06:V,x=a.x-cx,z=a.z-cz,v=!!u.cer&&x*x+z*z<r*r;if(v!==a.ve){a.ve=v;UT.T.g[a.i]=v?a.f:-1;UT.T.sucio=true;}}
}
