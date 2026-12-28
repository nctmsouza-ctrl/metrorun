/* Metrorunners · js/juego/personajes-armas.js — modelos de las armas, con las mismas piezas redondeadas de personajes-redondos.js.
   Medidas reales en metros. Cada arma se dibuja con la empuñadura (mano derecha) en el origen, el cañón hacia -z y arriba +y.
   Los números del juego (daño, cargador, ruido…) están en CONFIG.armas; el disparo, en armas.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ARMAS3D=(()=>{
  const {N}=PR,F="#4c5157",F2="#6d737a",F3="#363a3f",MAD="#80593a",MAD2="#67462d",PI=Math.PI;
  // empuñadura inclinada y guardamonte, comunes a casi todas
  const puno=(B,col)=>B.b(0,-0.028,0.012,0.032,0.1,0.046,col,0.012,[-0.25,0,0]).t(0,0.018,-0.045,0.021,0.004,F3,"x");
  const M={
    tubo(B){B.c([0,0,0.16],[0,0,-0.56],0.017,0.017,F2).t(0,0,-0.56,0.017,0.006,F,"z").t(0,0,0.16,0.017,0.005,F,"z")
      .c([0,0,-0.46],[0,0,-0.55],0.026,0.026,F).c([0,0,0.12],[0,0,-0.06],0.021,0.021,N.leather2).s(0,0.02,-0.3,0.006,0.006,0.03,"#8a5a3c");},
    pistol(B){puno(B,F3);B.b(0,0.05,-0.055,0.03,0.036,0.19,F2,0.008).b(0,0.026,-0.05,0.028,0.02,0.16,F3,0.006)
      .c([0,0.052,-0.14],[0,0.052,-0.158],0.008,0.008,F3).b(0,0.071,-0.135,0.006,0.008,0.008,N.white,0.002).b(0,0.071,0.03,0.016,0.008,0.008,F3,0.002);},
    subfusil(B){puno(B,F3);B.b(0,0.055,-0.07,0.042,0.066,0.3,F,0.014).c([0,0.06,-0.21],[0,0.06,-0.34],0.013,0.012,F3)
      .b(0,-0.07,-0.13,0.026,0.2,0.04,F2,0.008,[0.12,0,0]).b(0,0.03,-0.2,0.04,0.05,0.09,F3,0.014)
      .c([0.014,0.06,0.07],[0.014,0.05,0.25],0.006,0.006,F2).c([-0.014,0.06,0.07],[-0.014,0.05,0.25],0.006,0.006,F2).b(0,0.02,0.255,0.034,0.1,0.016,F3,0.007)
      .b(0,0.096,-0.19,0.008,0.02,0.01,F3,0.002).b(0,0.094,0.02,0.02,0.016,0.012,F3,0.003);},
    bombeo(B){puno(B,MAD2);B.b(0,0.045,-0.06,0.04,0.062,0.22,F,0.014).c([0,0.062,-0.16],[0,0.062,-0.68],0.0135,0.0125,F2).c([0,0.032,-0.16],[0,0.032,-0.58],0.0135,0.0135,F3)
      .b(0,0.034,-0.36,0.046,0.044,0.17,MAD,0.016).b(0,0.005,0.2,0.038,0.07,0.26,MAD,0.018,[0.13,0,0]).b(0,-0.012,0.335,0.04,0.12,0.02,F3,0.008)
      .s(0,0.08,-0.67,0.004,0.004,0.004,N.white);},
    clavadora(B){puno(B,"#2f3338");B.b(0,0.07,-0.02,0.07,0.085,0.19,"#c99a2e",0.028).c([0,0.06,-0.1],[0,0.06,-0.21],0.034,0.026,F).c([0,0.05,-0.2],[0,0.05,-0.27],0.013,0.009,F2)
      .b(0,-0.05,-0.14,0.028,0.2,0.05,F2,0.008,[0.35,0,0]).c([0,0.085,0.07],[0,0.085,0.19],0.026,0.026,"#a8452f").s(0,0.085,0.19,0.026,0.026,0.012,"#a8452f")
      .b(0,-0.085,0.02,0.05,0.03,0.09,F3,0.01).b(0.037,0.075,-0.02,0.004,0.04,0.1,"#a67c1f",0.002);},
    fusil(B){puno(B,F3);B.b(0,0.055,-0.08,0.044,0.072,0.26,F,0.014).b(0,0.058,-0.32,0.046,0.052,0.24,"#5d6450",0.016).c([0,0.062,-0.42],[0,0.062,-0.62],0.0105,0.0095,F2)
      .c([0,0.062,-0.6],[0,0.062,-0.65],0.014,0.014,F3).b(0,-0.055,-0.13,0.028,0.15,0.06,F2,0.01,[0.22,0,0]).b(0,0.04,0.18,0.036,0.05,0.17,"#5d6450",0.014)
      .b(0,0.02,0.27,0.036,0.13,0.03,"#5d6450",0.012).b(0,0.104,-0.06,0.02,0.022,0.16,F3,0.006).b(0,0.104,-0.42,0.008,0.04,0.012,F3,0.003);},
    cerrojo(B){puno(B,MAD2);B.b(0,0.02,-0.16,0.042,0.05,0.4,MAD,0.018).c([0,0.052,0.05],[0,0.052,-0.2],0.018,0.018,F).c([0,0.054,-0.2],[0,0.054,-0.76],0.0125,0.0095,F2)
      .b(0,0.0,0.2,0.04,0.07,0.27,MAD,0.02,[0.12,0,0]).b(0,-0.014,0.335,0.04,0.12,0.02,F3,0.008).l([0.018,0.052,0.03],[0.058,0.03,0.045],0.005,0.005,F2).s(0.062,0.026,0.046,0.01,0.01,0.01,F3)
      .c([0,0.108,0.06],[0,0.108,-0.17],0.0145,0.0145,F3).c([0,0.108,-0.16],[0,0.108,-0.23],0.016,0.023,F3).c([0,0.108,0.05],[0,0.108,0.1],0.016,0.02,F3)
      .b(0,0.08,-0.1,0.014,0.03,0.018,F,0.003).b(0,0.08,0.01,0.014,0.03,0.018,F,0.003).s(0,0.108,-0.23,0.019,0.019,0.003,N.glass).b(0,-0.02,-0.06,0.03,0.04,0.07,F3,0.008);},
  };
  /* acero del taller nuevo: refleja el cielo de verdad. Y al apuntar la culata pasa pegada al ojo, más cerca que lo mínimo que dibuja la cámara (10 cm):
     el fondo entre 4 y 25 cm se aprieta para que quepa, y así no se ve cortada ni hueca. Lo demás del mundo no cambia.
     A 25 cm empalma sin quiebre con el fondo normal: con quiebre, la madera asomaba por encima de la venda de la escopeta */
  const yaTaller=new WeakSet(); // cada arma comparte su material: sin esto, cada vez que alguien la tomaba se le sumaba otra vez y la tarjeta lo preparaba de nuevo
  function delTaller(m){
    if(yaTaller.has(m))return;yaTaller.add(m);
    m.envMapIntensity=1.25;const antes=m.onBeforeCompile,llave=m.customProgramCacheKey;
    m.onBeforeCompile=function(s,r){antes.call(this,s,r);s.vertexShader=s.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
  if(gl_Position.w>0.0&&gl_Position.w<0.25&&projectionMatrix[3][3]==0.0){float s=1.0/gl_Position.w-4.0,b=projectionMatrix[3][2],z0=b*4.0-projectionMatrix[2][2];gl_Position.z=(z0+b*s/(1.0+s*(-21.0*b/(1.0+z0)-1.0)/21.0))*gl_Position.w;}`);};
    m.customProgramCacheKey=function(){return llave.call(this)+"|taller";};
  }
  /* cómo se lleva cada arma: dos = con las dos manos · boca: punta del cañón · fp: lugar en la vista en primera persona ·
     mira: [x, y] del arma al apuntar en primera persona: y = alto de sus miras con signo menos, así el punto de mira queda justo encima de ellas.
     Un tercer número dice a qué distancia del ojo queda la empuñadura al apuntar (z): así se mira por el aro y la culata queda en la cara */
  const INFO={
    tubo:{tipo:"golpe",boca:0.56,fp:[0.26,-0.26,-0.42]},pistol:{tipo:"una",boca:0.16,fp:[0.15,-0.15,-0.42],mira:[0,-0.081]},
    subfusil:{tipo:"dos",boca:0.34,fp:[0.15,-0.17,-0.4],mira:[0,-0.1125,-0.24]},bombeo:{tipo:"dos",boca:0.68,fp:[0.16,-0.17,-0.36],mira:[0,-0.0865,-0.24]},
    clavadora:{tipo:"dos",boca:0.27,fp:[0.17,-0.2,-0.42],mira:[0,-0.1375,-0.3]},fusil:{tipo:"dos",boca:0.65,fp:[0.16,-0.18,-0.36],mira:[0,-0.118,-0.24]},cerrojo:{tipo:"dos",boca:0.76,fp:[0.16,-0.17,-0.36],mira:[0,-0.14]}
  };
  /* Puntos de agarre de cada arma (en el arma: x derecha, y arriba, z hacia la culata; la empuñadura de la mano derecha es el origen).
     porte: cómo se lleva (AGARRE.PORTE, personajes-agarre.js) · and: de qué porte toma la postura de caminar (con el guardamano cerca, cruzada del todo, el codo izquierdo se quebraba) · c: centro de la barra que toma la mano izquierda (guardamano, corredera, tubo, puño) ·
     tomas: forma de tomarla (AGARRE.TOMAS) · atras: cuánto puede correrse esa mano hacia atrás sin salirse del apoyo · cul: [alto, largo] de la cantonera de la culata ·
     car: por dónde entra la munición (ahí va la mano izquierda al recargar) · giro: el arma girada dentro del puño (el tubo lo cruza; con culata, el antebrazo queda por debajo) · gat: dónde tiene el gatillo [y, z], si no es [0.008, -0.057] ·
     fp: primera persona [x, y, z, giro hacia el centro, ladeo] · dedI / dedD: cuánto se cierran (+) o abren (-) los dedos de la mano izquierda / derecha [nudillos, mitad del dedo] · dedG: el índice derecho rodea el mango (armas sin gatillo) */
  const AG={
    tubo:{porte:"golpe",giro:1.12,c:[0,0,-0.13],tomas:"barra",dedI:[0.3,0.55],dedD:[0.3,0.5],dedG:1.3,fp:[0.2,-0.2,-0.4,0,0]},
    pistol:{porte:"una",c:[-0.012,-0.05,-0.014],tomas:"apoyo",dedI:[-0.3,-0.15],car:[0,-0.125,0.03],fp:[0.1,-0.13,-0.46,0.03,0]},
    subfusil:{porte:"largo",and:"corto",dedI:[0.15,0.3],c:[-0.01,0.004,-0.22],cul:[0.022,0.255],car:[0,-0.19,-0.13],fp:[0.17,-0.2,-0.42,0.06,-0.04]},
    bombeo:{porte:"largo",giro:-0.2,c:[0,0.036,-0.36],atras:0.04,cul:[-0.012,0.33],car:[0,-0.012,-0.11],fp:[0.19,-0.2,-0.4,0.06,-0.04]},
    clavadora:{porte:"corto",gat:[0.013,-0.0555],dedI:[-0.25,-0.1],c:[-0.02,0.03,-0.175],car:[0,-0.13,-0.2],fp:[0.18,-0.21,-0.44,0.05,-0.03]},
    fusil:{porte:"largo",and:"corto",c:[0,0.054,-0.33],atras:0.08,cul:[0.03,0.285],car:[0,-0.15,-0.13],fp:[0.19,-0.2,-0.4,0.06,-0.04]},
    cerrojo:{porte:"largo",giro:-0.2,gat:[-0.012,-0.06],c:[0,0.024,-0.3],atras:0.15,cul:[-0.014,0.335],car:[0.02,0.02,-0.03],fp:[0.19,-0.19,-0.4,0.06,-0.04]},
  };
  /* Agarre por defecto para un arma que no declara el suyo (se asume el origen del modelo en la empuñadura, cañón o punta hacia -z, arriba +y).
     Se elige con CONFIG.armas[id].agarre (nombre de esta tabla, o un objeto con los mismos campos de AG), si no con INFO[id].tipo, si no con la ranura. */
  const AG_DEF={
    mano1:{porte:"suelta",giro:1.12,dedD:[0.3,0.5],dedG:1.3,fp:[0.2,-0.2,-0.4,0,0]},                                          // cuerpo a cuerpo a una mano
    mano2:{porte:"golpe",giro:1.12,c:[0,0,-0.2],tomas:"barra",dedI:[0.3,0.55],dedD:[0.3,0.5],dedG:1.3,fp:[0.2,-0.2,-0.4,0,0]},   // cuerpo a cuerpo a dos manos
    pistola:{porte:"una",c:[-0.012,-0.05,-0.014],tomas:"apoyo",dedI:[-0.3,-0.15],car:[0,-0.125,0.03],fp:[0.1,-0.13,-0.46,0.03,0]},
    larga:{porte:"largo",and:"corto",c:[0,0.03,-0.28],atras:0.08,cul:[0.01,0.3],car:[0,-0.1,-0.1],fp:[0.19,-0.2,-0.4,0.06,-0.04]},
    lanzable:{porte:"suelta",giro:1.12,dedD:[0.15,0.3],dedG:0.9,fp:[0.2,-0.2,-0.4,0,0]}
  };
  const AG_TIPO={golpe:"mano1",golpe1:"mano1",golpe2:"mano2",una:"pistola",pistola:"pistola",dos:"larga",larga:"larga",ballesta:"larga",lanzable:"lanzable",cuerpo:"mano1",secundaria:"pistola",principal:"larga"};
  // agarre de un arma: el declarado en AG o, si no tiene, el de su tipo (nunca falla)
  function agarre(id){
    if(AG[id])return AG[id];
    const a=(typeof CONFIG!=="undefined"&&CONFIG.armas[id])||{},t=a.agarre;
    if(t&&typeof t==="object")return AG[id]=Object.assign({},AG_DEF[AG_TIPO[t.tipo]||"larga"],t);
    if((INFO[id]&&INFO[id].lanzable)||a.lanzable)return AG[id]=AG_DEF.lanzable; // objeto en la palma, una mano
    return AG[id]=AG_DEF[t]||AG_DEF[AG_TIPO[t]]||AG_DEF[AG_TIPO[INFO[id]&&INFO[id].tipo]]||AG_DEF[AG_TIPO[a.tipo]]||AG_DEF[AG_TIPO[a.ranura]]||AG_DEF.mano1;
  }
  const GEO={};
  // armas modeladas en Blender (tools/blender/armas_nuevas/<id>.py → modelos/a_<id>.glb); si falta alguna, queda la armada por código de arriba
  const MATG=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.58,metalness:0.3,envMapIntensity:0.7});
  function geo(id){
    if(GEO[id])return GEO[id];
    if(hasModel("a_"+id)&&!/[?&]procedural/.test(location.search))
      try{const g=glbGeometry("a_"+id);g.userData.glb=true;return GEO[id]=g;}catch(e){console.warn("modelo a_"+id+" no se pudo usar: "+e.message);}
    const B=new PR.Obra({arma:[0,0,0]}),G={};
    B.en("arma");M[id](B);PR.mallas(B,null,G);
    return GEO[id]=G.arma;
  }
  function malla(id){
    const g=new THREE.Group(),G=geo(id),m=new THREE.Mesh(G,G.userData.glb?(G.userData.img&&G.userData.img.length>=3?matPiel(G,false):MATG):PR.mat); // con textura horneada o, en modelos viejos, color por vértice
    if(G.userData.extras?.taller)delTaller(m.material); // tools/blender/taller_armas.py
    m.castShadow=true;g.add(m);g.userData.id=id;
    return g;
  }
  // manos para la primera persona: guante y manga con los colores de la vocación; la izquierda solo en las armas largas
  const PIEL={atleta:["#2c2f34","#d9a27c"],ingeniero:["#6b4a30","#c99a2e"],medica:["#6f9fc4","#2f8f63"],veterinario:["#5d4330","#2c8a96"],grafitera:["#2b2e33","#3a3d44"],cantante:["#2b2e33","#5a3550"],vecina:["#4a4642","#566173"],trabajador:["#8a6a45","#6a6a4e"]},MANOS={};
  const IZQ={subfusil:[-0.03,-0.02,-0.2],bombeo:[0,0.012,-0.36],clavadora:[-0.035,0.02,-0.15],fusil:[0,0.03,-0.33],cerrojo:[0,0.0,-0.3]};
  /* manos y mangas modeladas en Blender (modelos/m_<vocación>.glb, tools/blender/personajes.py -- manos): los mismos antebrazos y guantes
     del personaje, con su textura horneada. Un solo modelo trae las dos manos; la izquierda parte en el índice extras.izq y viene 0,3 m a la izquierda. */
  const MFP={};
  function manosGLB(id,voc){
    const G=MFP[voc]||(MFP[voc]=(()=>{const g=glbGeometry("m_"+voc),n=g.userData.extras.izq,ix=g.index.array;
      const parte=a=>{const q=new THREE.BufferGeometry();for(const k of ["position","normal","uv","color"])q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(a,1));return q;};
      return {d:parte(ix.slice(0,n)),i:parte(ix.slice(n)),mat:matPiel(g,false,null,true)};})());
    const gr=new THREE.Group(),z=IZQ[id];gr.add(new THREE.Mesh(G.d,G.mat));
    if(z){const m=new THREE.Mesh(G.i,G.mat);m.position.set(z[0]+0.3,z[1],z[2]);gr.add(m);}
    return gr;
  }
  function manos(id,voc){
    if(hasModel("m_"+voc)&&!/[?&]procedural/.test(location.search))try{return manosGLB(id,voc);}catch(e){console.warn("manos m_"+voc+" no se pudieron usar: "+e.message);}
    const k=id+voc;
    if(!MANOS[k]){
      const B=new PR.Obra({arma:[0,0,0]}),G={},[g,m0]=PIEL[voc]||PIEL.veterinario,z=IZQ[id];
      // la tela clara se ve muy encendida tan cerca de la cámara: se apaga un poco para que calce con el abrigo del modelo
      const cm=new THREE.Color(m0),lum=cm.r*0.3+cm.g*0.59+cm.b*0.11,m="#"+cm.multiplyScalar(lum>0.3?0.7:0.92).getHexString();
      // manga: puño marcado y tres arrugas; guante: dedos que abrazan la empuñadura y pulgar
      const m2="#"+new THREE.Color(m).multiplyScalar(0.72).getHexString(),g2="#"+new THREE.Color(g).multiplyScalar(1.25).getHexString();
      const manga=(a,c,r0,r1)=>{B.l(a,c,r0,r1,m).s(a[0],a[1],a[2],r0*1.22,r0*1.22,r0*0.9,m2);
        for(const t of [0.22,0.45,0.7])B.s(lerp(a[0],c[0],t),lerp(a[1],c[1],t),lerp(a[2],c[2],t),lerp(r0,r1,t)*1.1,lerp(r0,r1,t)*1.1,0.022,t===0.45?m2:m);};
      B.en("arma").s(0.004,-0.03,0.014,0.034,0.046,0.04,g).b(0,-0.018,-0.026,0.046,0.052,0.03,g,0.014);
      for(let k=0;k<4;k++){const y=-0.002-k*0.019;B.l([0.022,y,-0.012],[0.002,y,-0.04],0.0105,0.0105,g).l([0.002,y,-0.04],[-0.021,y,-0.024],0.0105,0.0095,k%2?g:g2);}
      B.l([0.014,0.004,0.03],[-0.02,0.008,0.012],0.012,0.0105,g2);
      manga([0.008,-0.05,0.04],[0.07,-0.16,0.3],0.031,0.043);
      if(z){
        B.s(z[0]-0.004,z[1]-0.018,z[2],0.042,0.032,0.05,g);
        for(let k=0;k<4;k++){const w=z[2]-0.03+k*0.02;B.l([z[0]-0.034,z[1]-0.012,w],[z[0]-0.012,z[1]+0.024,w],0.0105,0.0105,g).l([z[0]-0.012,z[1]+0.024,w],[z[0]+0.02,z[1]+0.016,w],0.0105,0.0095,k%2?g:g2);}
        manga([z[0]-0.02,z[1]-0.045,z[2]+0.03],[z[0]-0.17,z[1]-0.22,z[2]+0.3],0.03,0.042);
      }
      PR.mallas(B,null,G);MANOS[k]=G.arma;
    }
    return new THREE.Mesh(MANOS[k],PR.mat);
  }
  return {INFO,AG,AG_DEF,agarre,IZQ,M,puno,geo,lista:id=>!!GEO[id],malla,manos,get ids(){return Object.keys(M);}}; // M: las que faltan las agrega personajes-armas2.js
})();
// armas con las que parte una vocación, la primera es la que lleva en la mano
const armasDe=voc=>Object.keys(CONFIG.armas).filter(id=>(CONFIG.armas[id].voc||[]).includes(voc));
// pone un arma en la mano derecha del cuerpo K
function vestirArma(K,id){
  if(esDePM(K.voc)){if(K.armaG)K.gunM.remove(K.armaG);K.arma=K.armaG=null;return K;} // la gente de PM-01 no anda armada
  if(SIN_DIBUJO||K.arma===id)return K;
  if(K.armaG)K.gunM.remove(K.armaG);
  K.arma=id;K.armaG=ARMAS3D.malla(id);K.gunM.add(K.armaG);
  trajeEspalda(K);
  return K;
}
