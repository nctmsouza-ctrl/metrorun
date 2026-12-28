/* Metrorunners · js/juego/personajes-armas2.js — las armas de la segunda tanda: fierros, revólver, .22, ballesta y lanzables.
   Se agregan a ARMAS3D (personajes-armas.js) con las mismas reglas: empuñadura (mano derecha) en el origen, cañón hacia -z, arriba +y.
   Aquí va la versión simple hecha por código, que es el respaldo; la buena es modelos/a_<id>.glb (tools/blender/armas_nuevas/).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
(()=>{
  const {M,INFO,IZQ,puno}=ARMAS3D,{N}=PR,F="#4c5157",F2="#6d737a",F3="#363a3f",MAD="#80593a",ROJO="#a8322a",AMA="#c99a2e";
  Object.assign(M,{
    machete(B){B.b(0,0,0.02,0.028,0.036,0.14,"#2b2e33",0.01).b(0,0.006,-0.28,0.004,0.05,0.46,F2,0.0015).b(0,0.014,-0.46,0.004,0.06,0.12,F2,0.0015);},
    hacha(B){B.c([0,0,0.24],[0,0,-0.52],0.017,0.016,AMA).b(0,-0.07,-0.48,0.022,0.13,0.1,ROJO,0.006).b(0,0.07,-0.48,0.018,0.1,0.03,ROJO,0.005).b(0,-0.145,-0.48,0.008,0.03,0.15,F2,0.002);},
    revolver(B){puno(B,N.leather2);B.b(0,0.045,-0.05,0.026,0.05,0.12,F2,0.008).c([0,0.044,-0.03],[0,0.044,-0.075],0.021,0.021,F).c([0,0.056,-0.1],[0,0.056,-0.2],0.009,0.0085,F2)
      .b(0,0.07,-0.19,0.004,0.01,0.014,F3,0.001).l([0,0.066,0.018],[0,0.078,0.034],0.004,0.004,F3);},
    carabina(B){B.b(0,-0.005,0.02,0.034,0.06,0.09,MAD,0.016,[-0.5,0,0]).t(0,0.012,-0.045,0.02,0.003,F3,"x").b(0,0.022,-0.16,0.036,0.042,0.36,MAD,0.015).b(0,-0.012,0.19,0.034,0.085,0.26,MAD,0.018,[0.14,0,0])
      .c([0,0.048,0.05],[0,0.048,-0.16],0.0145,0.0145,F).c([0,0.05,-0.16],[0,0.05,-0.62],0.0085,0.0075,F2).b(0,-0.012,-0.1,0.018,0.05,0.04,F3,0.004).b(0,0.066,-0.6,0.003,0.016,0.012,F3,0.001);},
    ballesta(B){puno(B,F3);B.b(0,0.028,-0.14,0.036,0.04,0.42,"#4b5140",0.012).b(0,0.01,0.19,0.034,0.09,0.24,"#4b5140",0.016,[0.1,0,0]).c([0,0.1,0.05],[0,0.1,-0.1],0.014,0.014,F3).b(0,0.075,-0.02,0.012,0.03,0.04,F3,0.003);
      for(const s of [-1,1])B.l([s*0.02,0.036,-0.36],[s*0.15,0.036,-0.34],0.011,0.009,F3).l([s*0.15,0.036,-0.34],[s*0.25,0.036,-0.25],0.009,0.006,F3);
      B.t(0,0.0,-0.42,0.045,0.006,F2,"z");},
    // lanzables: se toman del cuerpo y asoman del puño
    molotov(B){B.c([0,0,0.085],[0,0,-0.055],0.0285,0.0285,"#5f7a52").c([0,0,-0.055],[0,0,-0.1],0.0285,0.0145,"#5f7a52").c([0,0,-0.1],[0,0,-0.165],0.013,0.013,"#5f7a52").l([0,0,-0.16],[0.006,0.012,-0.22],0.012,0.014,N.white);},
    bengalaMano(B){B.c([0,0,0.1],[0,0,-0.15],0.0145,0.0145,ROJO).c([0,0,-0.15],[0,0,-0.18],0.0165,0.0165,"#24272b").c([0,0,0.1],[0,0,0.115],0.0155,0.0155,F3);},
  });
  // lanzable:true: objeto en la palma, se lanza con el brazo en alto
  Object.assign(INFO,{
    machete:{tipo:"golpe",boca:0.52,fp:[0.26,-0.26,-0.42]},hacha:{tipo:"golpe",boca:0.56,fp:[0.27,-0.3,-0.46]},
    revolver:{tipo:"una",boca:0.2,fp:[0.15,-0.15,-0.42],mira:[0,-0.086]},
    carabina:{tipo:"dos",boca:0.62,fp:[0.16,-0.17,-0.36],mira:[0,-0.0865,-0.26]},ballesta:{tipo:"dos",boca:0.44,fp:[0.16,-0.19,-0.4],mira:[0,-0.0985,-0.24]},
    molotov:{tipo:"golpe",lanzable:true,boca:0.2,fp:[0.25,-0.2,-0.46]},bengalaMano:{tipo:"golpe",lanzable:true,boca:0.18,fp:[0.25,-0.24,-0.46]}
  });
  Object.assign(IZQ,{carabina:[0,0.0,-0.27],ballesta:[0,0.004,-0.24]});
  // formato de agarre de personajes-agarre.js, si está
  if(ARMAS3D.AG){
    const D=ARMAS3D.AG_DEF&&ARMAS3D.AG_DEF.mano2;
    if(D)ARMAS3D.AG.hacha={...D};
    const una=ARMAS3D.AG_DEF&&ARMAS3D.AG_DEF.pistola;
    if(una)ARMAS3D.AG.revolver={...una,car:[-0.05,0.05,0.055]}; // el tambor abierto, no la empuñadura
    Object.assign(ARMAS3D.AG,{
      carabina:{porte:"largo",giro:-0.2,gat:[-0.013,-0.0645],c:[0,0.022,-0.27],atras:0.1,cul:[-0.012,0.315],car:[0,-0.04,-0.1],fp:[0.19,-0.19,-0.4,0.06,-0.04]},
      ballesta:{porte:"largo",gat:[0.003,-0.0565],c:[0,0.028,-0.27],atras:0.08,cul:[0.0,0.31],car:[0,0.055,-0.1],fp:[0.19,-0.2,-0.42,0.06,-0.04]}
    });
  }
  // virote: corto y grueso, con tres plumas; sirve para el que está puesto, el que vuela y el que queda clavado
  let gVirote=null;
  ARMAS3D.geoVirote=()=>{
    if(gVirote)return gVirote;
    const B=new PR.Obra({arma:[0,0,0]}),G={};
    B.en("arma").c([0,0,0],[0,0,-0.36],0.0048,0.0048,"#2b2e33").c([0,0,-0.36],[0,0,-0.4],0.0085,0.001,N.metal).c([0,0,0.004],[0,0,-0.012],0.006,0.006,"#d9682a");
    for(const a of [0.5,2.6,4.7])B.b(Math.sin(a)*0.011,Math.cos(a)*0.011,-0.045,0.0025,0.014,0.055,a<1?"#e4e6df":"#d9682a",0.001,[0,0,-a]);
    PR.mallas(B,null,G);return gVirote=G.arma;
  };
  // la ballesta lleva aparte la cuerda y el virote, que cambian al disparar y recargar
  const PALA=[0.262,0.036,-0.262],NUEZ=-0.075,SUELTA=-0.245,mCuerda=new THREE.MeshStandardMaterial({color:0x1c1d20,roughness:0.8}),gCuerda=new THREE.CylinderGeometry(0.0021,0.0021,1,8).translate(0,0.5,0),malla=ARMAS3D.malla;
  const EJE=new THREE.Vector3(0,1,0),dir=new THREE.Vector3();
  function jala(c,z){c.userData.z=z;for(const m of c.children){dir.set(0,0.054,z).sub(m.position);m.scale.y=dir.length();m.quaternion.setFromUnitVectors(EJE,dir.normalize());}}
  ARMAS3D.malla=id=>{
    const g=malla(id);
    if(id!=="ballesta")return g;
    const c=new THREE.Group(),v=new THREE.Mesh(ARMAS3D.geoVirote(),PR.mat);
    for(const s of [-1,1]){const m=new THREE.Mesh(gCuerda,mCuerda);m.position.set(s*PALA[0],PALA[1],PALA[2]);c.add(m);} // un cabo por pala, hasta la nuez
    v.position.set(0,0.0555,NUEZ);g.add(c,v);g.userData.ballesta=c;g.userData.virote=v;jala(c,NUEZ);
    return g;
  };
  ARMAS3D.tensar=(g,cargada,R=RV)=>{
    const c=g&&g.userData.ballesta;if(!c)return;
    const mia=g.userData.id===R.id,z=cargada?NUEZ:mia?lerp(SUELTA,NUEZ,R.cuerda)+(R===RV?RT.zumba.x*RCFG.cuerda:0):SUELTA;
    // mientras la tarjeta arma el programa del fierro no se dibuja el arma: la cuerda sola flotaba frente a las manos
    if(!c.userData.sale){let f=null;g.traverse(o=>{if(!f&&o.isMesh&&o.parent!==c&&o!==g.userData.virote)f=[].concat(o.material)[0];});c.userData.sale=PRUEBA||!f||PUERTA.ya.has(f);c.visible=c.userData.sale;}
    g.userData.virote.visible=c.visible&&(cargada||mia&&R.virote);
    if(c.userData.z!==z)jala(c,z);
  };
})();
