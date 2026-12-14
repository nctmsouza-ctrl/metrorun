/* Metrorunners · js/juego/ruben-vista.js — Rubén Balacera, el guía por radio: de pie junto a la estación de radio de PM-01, fumando.
   Es una estatua: el modelo ya viene en su postura (modelos/trajes/npc_ruben.js, tools/blender/npc/ruben.py) y no se animan sus huesos; lo único que se mueve es el humo.
   El archivo se pide la primera vez que alguien está en la base. Lo ubica metro-estaciones.js (pone) y lo mueve metro-base.js (mueve).
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const RUBEN={raiz:null,pide:null,humo:[],brasa:null,t:0,
  HUMO:{n:8,vida:3.6,sube:0.2,ancho:[0.025,0.26],op:0.2}, // bocanadas a la vez, segundos que dura cada una, metros por segundo, tamaño al nacer y al deshacerse
  pone(grupo,x,y,z,giro){const r=this.raiz=new THREE.Group();r.position.set(x,y,z);r.rotation.y=giro;r.name="ruben";grupo.add(r);},
  trae(){
    return this.pide||(this.pide=_trajeArchivo("npc_ruben").then(()=>{
      const g=glbGeometry("npc_ruben"),e=g.userData.extras,iv=e.cristal;let mt=matPiel(g);
      if(iv!=null&&iv<g.index.count){g.addGroup(0,iv,0);g.addGroup(iv,g.index.count-iv,1);mt=[mt,matCristal(g)];} // lentes de vidrio, como los jugadores
      return g.userData.lista.then(()=>{ // entra ya pintado
        const m=new THREE.Mesh(g,mt);m.castShadow=m.receiveShadow=true;this.raiz.add(conLOD(m));
        this.fuma(e.humo);});
    }).catch(e=>console.warn("rubén: "+e.message)));
  },
  fuma(p){ // p: la punta encendida, en coordenadas del modelo
    const hoja=(map,color,o)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,color,transparent:true,opacity:0,depthWrite:false,...o}));s.position.set(...p);this.raiz.add(s);return s;};
    for(let i=0;i<this.HUMO.n;i++){const s=hoja(smokeTex,0xa9adab);s.userData.f=i/this.HUMO.n;this.humo.push(s);}
    this.brasa=hoja(glowTex,0xff6a24,{blending:THREE.AdditiveBlending});this.brasa.scale.setScalar(0.05);this.punta=p;
  },
  mueve(dt){
    if(!this.raiz)return;
    if(!this.pide)this.trae();
    if(!this.brasa)return;
    const H=this.HUMO,p=this.punta,t=this.t+=dt;
    for(const s of this.humo){
      const q=(t/H.vida+s.userData.f)%1,a=s.userData.f*19+Math.floor(t/H.vida+s.userData.f)*2.4; // cada bocanada toma otro camino
      s.position.set(p[0]+Math.sin(a+q*5)*0.07*q,p[1]+q*H.vida*H.sube,p[2]+Math.cos(a*1.3+q*4)*0.07*q);
      s.scale.setScalar(H.ancho[0]+(H.ancho[1]-H.ancho[0])*q);
      s.material.rotation=a+q;s.material.opacity=H.op*Math.min(1,q*10)*(1-q)*(1-q);
    }
    this.brasa.material.opacity=0.4+0.25*Math.sin(t*1.7)+0.1*Math.sin(t*5.3);
  }
};
