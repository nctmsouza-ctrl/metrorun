/* Metrorunners · js/juego/depurar-fisica.js — F4: vista de depuración de la física. Muestra encima del juego, alrededor de uno:
     cajas de choque   naranja: muro o mueble · verde: suelo que se pisa · azul: puerta cerrada (las abiertas no chocan y no salen)
     criaturas         un cilindro con su radio y alto: blanco anda, rojo caza, magenta trabada (no avanza aunque quiere), amarillo en el aire
     rutas             línea amarilla con los quiebres que va a seguir; punteada roja si no llega (tope)
     pisable           puntos de la grilla de la criatura más cercana: verde libre, rojo tapado, azul puerta, amarillo hueco (caída larga)
   Arriba a la izquierda, lo que piensa la más cercana. Jugando solo se ve todo; en red, las rutas las piensa el servidor y solo se ven cajas y cuerpos.
   Solo dibujo: no cambia nada del juego. Script clásico: va después de bucle.js. */
"use strict";
(function(){
  if(typeof document==="undefined"||!document.body||typeof THREE==="undefined")return;
  const LEJOS=28,TOPE=4000,CEL=0.4,VE=9; // m alrededor · cajas máximas · celda de la grilla · m de grilla a cada lado
  let on=false,nc=0,grupo=null,cajas=null,cuerpos=null,rutas=null,pisa=null,caja=null,id=0,ox=1e9,oz=1e9,tCajas=0;
  const mat=c=>new THREE.LineBasicMaterial({color:c,transparent:true,opacity:0.85,depthTest:false,vertexColors:c===undefined});
  // aristas de una caja en el arreglo P (12 segmentos)
  function arista(P,C,x0,y0,z0,x1,y1,z1,c){
    const v=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]];
    for(const [a,b] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]){P.push(...v[a],...v[b]);C.push(c.r,c.g,c.b,c.r,c.g,c.b);}
  }
  const COL={muro:new THREE.Color(0xff8a2a),suelo:new THREE.Color(0x4ee06a),cerrada:new THREE.Color(0x2a5cff),
    anda:new THREE.Color(0xffffff),caza:new THREE.Color(0xff3030),traba:new THREE.Color(0xff30ff),aire:new THREE.Color(0xffe040),
    ruta:new THREE.Color(0xffd030),tope:new THREE.Color(0xff3030),libre:new THREE.Color(0x40ff70),tapado:new THREE.Color(0xff3a3a),puerta:new THREE.Color(0x3a7aff),jug:new THREE.Color(0x40e0ff)};
  function lineas(P,C){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));return g;}
  function cambia(obj,g){obj.geometry.dispose();obj.geometry=g;}
  function nuevo(tipo){const o=tipo==="p"?new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({size:5,sizeAttenuation:false,vertexColors:true,depthTest:false,transparent:true})):new THREE.LineSegments(new THREE.BufferGeometry(),mat());o.renderOrder=9999;o.frustumCulled=false;grupo.add(o);return o;}
  // cajas cercanas: se rehacen cada medio segundo o al moverse 3 m
  function verCajas(x,z,t){
    if(t-tCajas<500&&Math.hypot(x-ox,z-oz)<3)return;tCajas=t;ox=x;oz=z;
    const P=[],C=[];let n=0;
    for(const b of qBoxesSurface(x-LEJOS,x+LEJOS,z-LEJOS,z+LEJOS,[])){ // las puertas abiertas no salen: no chocan
      if(n++>TOPE)break;
      const c=b.pu?COL.cerrada:b.tag==="f"?COL.suelo:COL.muro;
      arista(P,C,b.x0,b.y0,b.z0,b.x1,b.y1,b.z1,c);
    }
    cambia(cajas,lineas(P,C));
  }
  // cilindro de 10 lados con el radio y el alto del cuerpo
  function cilindro(P,C,x,y,z,r,h,c){
    for(let i=0;i<10;i++){const a=i/10*6.283,b=(i+1)/10*6.283,ax=x+Math.cos(a)*r,az=z+Math.sin(a)*r,bx=x+Math.cos(b)*r,bz=z+Math.sin(b)*r;
      P.push(ax,y,az,bx,y,bz,ax,y+h,az,bx,y+h,bz);C.push(c.r,c.g,c.b,c.r,c.g,c.b,c.r,c.g,c.b,c.r,c.g,c.b);if(i%3===0){P.push(ax,y,az,ax,y+h,az);C.push(c.r,c.g,c.b,c.r,c.g,c.b);}}
  }
  const estado=e=>e.pes||e.ari||e.sud||e.ten||e.aho||null;
  function verCuerpos(x,z){
    const P=[],C=[],Q=[],D=[];
    for(const j of players){const s=j.st;cilindro(P,C,s.x,s.y,s.z,R,H,COL.jug);}
    for(const e of enemies){
      if(Math.hypot(e.x-x,e.z-z)>LEJOS*2)continue;
      const a=estado(e),y=e.y+(e.air||0),r=e.r||0.4,h=e.h||1.8;
      const c=(e.air||0)>0.3?COL.aire:a&&a.traba>0.1?COL.traba:e.state==="chase"||e.state==="investigate"?COL.caza:COL.anda;
      cilindro(P,C,e.x,y,e.z,r,h,c);
      const L=a&&a.R&&a.R.L;if(!L||!L.length)continue;
      let px=e.x,pz=e.z;const k=a.R.tope?COL.tope:COL.ruta,yy=y+0.15;
      for(const q of L){Q.push(px,yy,pz,q[0],yy,q[1]);D.push(k.r,k.g,k.b,k.r,k.g,k.b);px=q[0];pz=q[1];}
    }
    cambia(cuerpos,lineas(P,C));cambia(rutas,lineas(Q,D));
  }
  // la grilla con la que la más cercana busca camino (la misma que usa pesadillas-ruta.js)
  function verPisa(e){
    if(!e||enRed||typeof pesCelda!=="function"){cambia(pisa,new THREE.BufferGeometry());return;}
    const tipo=rutTipo(e);let M=RUT.cel.get(tipo);if(!M)RUT.cel.set(tipo,M=rutMapa(e));
    const P=[],C=[],i0=Math.floor(e.x/CEL),j0=Math.floor(e.z/CEL),n=Math.round(VE/CEL),y=e.y+0.06;
    for(let i=-n;i<=n;i+=1)for(let j=-n;j<=n;j+=1){
      const v=pesCelda(e,M,i0+i,j0+j),c=v===0?COL.libre:v===1?COL.puerta:v===3?COL.aire:COL.tapado;
      P.push((i0+i+0.5)*CEL,v===0?cuerpoSuelo((i0+i+0.5)*CEL,(j0+j+0.5)*CEL,e.y,cuerpoPie(e),cuerpoClase(e).paso)+0.06:y,(j0+j+0.5)*CEL);C.push(c.r,c.g,c.b);
    }
    cambia(pisa,lineas(P,C));
  }
  function texto(e,s){
    if(!e){caja.textContent="F4 · física\nsin criaturas cerca";return;}
    const a=estado(e)||{},Rr=a.R||{},f=n=>(+n||0).toFixed(2);
    caja.textContent=["F4 · física · "+enemies.length+" criaturas"+(enRed?" (en red: rutas en el servidor)":""),
      (e.jx||e.variant)+" #"+e.id+" · "+(e.state||"")+" · "+(a.acc||""),
      "pos "+f(e.x)+" "+f(e.y)+" "+f(e.z)+" · aire "+f(e.air)+" · pisa "+f(cuerpoSuelo(e.x,e.z,e.y,cuerpoPie(e),cuerpoClase(e).paso))+(e.enSuelo===false?" · EN EL AIRE":"")+" · "+cuerpoClase(e).n,
      "radio "+f(e.r)+" · alto "+f(e.h)+" · vel "+f(a.v)+" · trabada "+f(a.traba),
      "ruta "+(Rr.L?Rr.L.length+" quiebres":"derecho")+(Rr.tope?" · NO LLEGA":"")+" · a "+f(Math.hypot(e.x-s.x,e.z-s.z))+" m de ti",
      "choca con: "+((typeof eOverlap==="function"&&e.r&&eOverlap(e,e.x,e.z))?"¡METIDA EN UNA CAJA!":"nada")].join("\n");
  }
  function cuadro(t){
    id=requestAnimationFrame(cuadro);
    if(!players||!players[0]||!scene)return;
    const s=players[0].st;verCajas(s.x,s.z,t);verCuerpos(s.x,s.z);
    let e=null,m=1e9;for(const q of enemies){const d=Math.hypot(q.x-s.x,q.z-s.z);if(d<m){m=d;e=q;}}
    if(!(nc++%3))verPisa(m<LEJOS*2?e:null);texto(m<LEJOS*2?e:null,s);
  }
  function poner(si){
    if(si===on)return;on=si;
    if(si){
      grupo=new THREE.Group();grupo.name="depurarFisica";cajas=nuevo();cuerpos=nuevo();rutas=nuevo();pisa=nuevo("p");scene.add(grupo);
      caja=document.createElement("pre");caja.id="depurarFisica";
      caja.style.cssText="position:fixed;top:6px;left:8px;z-index:9999;pointer-events:none;margin:0;padding:4px 8px;background:rgba(0,0,0,.55);color:#e6ece8;font:12px/1.4 Consolas,monospace";
      document.body.appendChild(caja);ox=oz=1e9;id=requestAnimationFrame(cuadro);
    }else{
      cancelAnimationFrame(id);scene.remove(grupo);grupo.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});grupo=null;caja.remove();caja=null;
    }
  }
  addEventListener("keydown",e=>{if(e.code!=="F4")return;e.preventDefault();if(!e.repeat)poner(!on);});
  window.depurarFisica=poner; // para las pruebas
})();
