/* Metrorunners · js/juego/personajes-armas2.js — las trece armas de la segunda tanda: golpe, revólver, bengalas, .22, ballesta y lanzables.
   Se agregan a ARMAS3D (personajes-armas.js) con las mismas reglas: empuñadura (mano derecha) en el origen, cañón hacia -z, arriba +y.
   Aquí va la versión simple hecha por código, que es el respaldo; la buena es modelos/a_<id>.glb (tools/blender/armas2.py).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
(()=>{
  const {M,INFO,IZQ,puno}=ARMAS3D,{N}=PR,F="#4c5157",F2="#6d737a",F3="#363a3f",MAD="#80593a",ROJO="#a8322a",AMA="#c99a2e";
  Object.assign(M,{
    machete(B){B.b(0,0,0.02,0.028,0.036,0.14,"#2b2e33",0.01).b(0,0.006,-0.28,0.004,0.05,0.46,F2,0.0015).b(0,0.014,-0.46,0.004,0.06,0.12,F2,0.0015);},
    baston(B){B.c([0,0,0.1],[0,0,-0.1],0.0165,0.0165,"#24272b").c([0,0,-0.1],[0,0,-0.28],0.011,0.011,F3).c([0,0,-0.28],[0,0,-0.44],0.008,0.008,F2).s(0,0,-0.445,0.012,0.012,0.012,F3);},
    hacha(B){B.c([0,0,0.24],[0,0,-0.52],0.017,0.016,AMA).b(0,-0.07,-0.48,0.022,0.13,0.1,ROJO,0.006).b(0,0.07,-0.48,0.018,0.1,0.03,ROJO,0.005).b(0,-0.145,-0.48,0.008,0.03,0.15,F2,0.002);},
    barra(B){B.c([0,0,0.3],[0,0,-0.56],0.0155,0.0155,F).b(0,-0.01,-0.6,0.05,0.016,0.1,F2,0.004).c([0,0,-0.5],[0,0.11,-0.5],0.014,0.003,F2).b(0,0,0.34,0.04,0.014,0.1,F2,0.004);},
    almadena(B){B.c([0,0,0.26],[0,0,-0.56],0.0175,0.0165,MAD).b(0,0,-0.54,0.07,0.19,0.07,F,0.012);},
    revolver(B){puno(B,N.leather2);B.b(0,0.045,-0.05,0.026,0.05,0.12,F2,0.008).c([0,0.044,-0.03],[0,0.044,-0.075],0.021,0.021,F).c([0,0.056,-0.1],[0,0.056,-0.2],0.009,0.0085,F2)
      .b(0,0.07,-0.19,0.004,0.01,0.014,F3,0.001).l([0,0.066,0.018],[0,0.078,0.034],0.004,0.004,F3);},
    pistBengala(B){puno(B,"#24272b");B.c([0,0.05,0.02],[0,0.05,-0.17],0.019,0.018,"#d9682a").b(0,0.028,-0.04,0.028,0.03,0.11,"#d9682a",0.008).t(0,0.05,-0.17,0.0165,0.004,F3,"z");},
    carabina(B){B.b(0,-0.005,0.02,0.034,0.06,0.09,MAD,0.016,[-0.5,0,0]).t(0,0.012,-0.045,0.02,0.003,F3,"x").b(0,0.022,-0.16,0.036,0.042,0.36,MAD,0.015).b(0,-0.012,0.19,0.034,0.085,0.26,MAD,0.018,[0.14,0,0])
      .c([0,0.048,0.05],[0,0.048,-0.16],0.0145,0.0145,F).c([0,0.05,-0.16],[0,0.05,-0.62],0.0085,0.0075,F2).b(0,-0.012,-0.1,0.018,0.05,0.04,F3,0.004).b(0,0.066,-0.6,0.003,0.016,0.012,F3,0.001);},
    ballesta(B){puno(B,F3);B.b(0,0.028,-0.14,0.036,0.04,0.42,"#4b5140",0.012).b(0,0.01,0.19,0.034,0.09,0.24,"#4b5140",0.016,[0.1,0,0]).c([0,0.1,0.05],[0,0.1,-0.1],0.014,0.014,F3).b(0,0.075,-0.02,0.012,0.03,0.04,F3,0.003);
      for(const s of [-1,1])B.l([s*0.02,0.036,-0.36],[s*0.15,0.036,-0.34],0.011,0.009,F3).l([s*0.15,0.036,-0.34],[s*0.25,0.036,-0.25],0.009,0.006,F3);
      B.t(0,0.0,-0.42,0.045,0.006,F2,"z");},
    // lanzables: se toman del cuerpo y asoman del puño
    molotov(B){B.c([0,0,0.085],[0,0,-0.055],0.0285,0.0285,"#5f7a52").c([0,0,-0.055],[0,0,-0.1],0.0285,0.0145,"#5f7a52").c([0,0,-0.1],[0,0,-0.165],0.013,0.013,"#5f7a52").l([0,0,-0.16],[0.006,0.012,-0.22],0.012,0.014,N.white);},
    bengalaMano(B){B.c([0,0,0.1],[0,0,-0.15],0.0145,0.0145,ROJO).c([0,0,-0.15],[0,0,-0.18],0.0165,0.0165,"#24272b").c([0,0,0.1],[0,0,0.115],0.0155,0.0155,F3);},
    fuegos(B){B.c([0,0,0.08],[0,0,-0.16],0.024,0.024,"#b8433a").c([0,0,-0.06],[0,0,-0.1],0.0245,0.0245,AMA).l([0,0,-0.16],[0.01,0.01,-0.21],0.003,0.003,N.rope);},
    humo(B){B.c([0,0,0.06],[0,0,-0.07],0.026,0.026,"#5d6450").c([0,0,-0.07],[0,0,-0.1],0.013,0.013,F3).b(0.018,0,-0.05,0.006,0.016,0.11,F2,0.002).t(-0.018,0,-0.1,0.012,0.002,F2,"x");}
  });
  // lanzable:true: objeto en la palma, se lanza con el brazo en alto
  Object.assign(INFO,{
    machete:{tipo:"golpe",boca:0.52,fp:[0.26,-0.26,-0.42]},baston:{tipo:"golpe",boca:0.45,fp:[0.26,-0.26,-0.42]},hacha:{tipo:"golpe",boca:0.56,fp:[0.27,-0.3,-0.46]},
    barra:{tipo:"golpe",boca:0.65,fp:[0.27,-0.3,-0.46]},almadena:{tipo:"golpe",boca:0.58,fp:[0.27,-0.32,-0.46]},
    revolver:{tipo:"una",boca:0.2,fp:[0.15,-0.15,-0.42],mira:[0,-0.086]},pistBengala:{tipo:"una",boca:0.17,fp:[0.15,-0.15,-0.42],mira:[0,-0.084]},
    carabina:{tipo:"dos",boca:0.62,fp:[0.16,-0.17,-0.36],mira:[0,-0.114]},ballesta:{tipo:"dos",boca:0.44,fp:[0.16,-0.19,-0.4],mira:[0,-0.125]},
    molotov:{tipo:"golpe",lanzable:true,boca:0.2,fp:[0.25,-0.2,-0.46]},bengalaMano:{tipo:"golpe",lanzable:true,boca:0.18,fp:[0.25,-0.24,-0.46]},
    fuegos:{tipo:"golpe",lanzable:true,boca:0.18,fp:[0.25,-0.24,-0.46]},humo:{tipo:"golpe",lanzable:true,boca:0.1,fp:[0.25,-0.22,-0.44]}
  });
  Object.assign(IZQ,{carabina:[0,0.0,-0.27],ballesta:[0,0.004,-0.24]});
  // formato de agarre de personajes-agarre.js, si está
  if(ARMAS3D.AG){
    const D=ARMAS3D.AG_DEF&&ARMAS3D.AG_DEF.mano2;
    if(D)for(const id of ["hacha","barra","almadena"])ARMAS3D.AG[id]={...D};
    const una=ARMAS3D.AG_DEF&&ARMAS3D.AG_DEF.pistola;
    if(una){ARMAS3D.AG.revolver={...una,car:[-0.035,0.04,0.03]};ARMAS3D.AG.pistBengala={...una,car:[0,0.03,0.05]};} // el tambor abierto y la recámara, no la empuñadura
    Object.assign(ARMAS3D.AG,{
      carabina:{porte:"largo",giro:-0.2,gat:[-0.028,-0.066],c:[0,0.022,-0.27],atras:0.1,cul:[-0.012,0.315],car:[0,-0.04,-0.1],fp:[0.19,-0.19,-0.4,0.06,-0.04]},
      ballesta:{porte:"largo",giro:-0.2,c:[0,0.028,-0.24],atras:0.08,cul:[0.0,0.31],car:[0,0.055,-0.1],fp:[0.19,-0.2,-0.42,0.06,-0.04]}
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
  const PALA=[0.262,0.036,-0.262],NUEZ=-0.075,SUELTA=-0.245,mCuerda=new THREE.LineBasicMaterial({color:0x1c1d20}),malla=ARMAS3D.malla,tensar=ARMAS3D.tensar;
  ARMAS3D.malla=id=>{
    const g=malla(id);
    if(id!=="ballesta")return g;
    const lg=new THREE.BufferGeometry();lg.setAttribute("position",new THREE.Float32BufferAttribute([-PALA[0],PALA[1],PALA[2],0,0.054,NUEZ,PALA[0],PALA[1],PALA[2]],3));
    const c=new THREE.Line(lg,mCuerda),v=new THREE.Mesh(ARMAS3D.geoVirote(),PR.mat);
    c.frustumCulled=false;v.position.set(0,0.0555,NUEZ);g.add(c,v);g.userData.ballesta=c;g.userData.virote=v;
    return g;
  };
  ARMAS3D.tensar=(g,tension,cargada)=>{
    const c=g&&g.userData.ballesta;if(!c)return tensar(g,tension,cargada);
    const mia=g.userData.id===RV.id,z=cargada?NUEZ:mia?lerp(SUELTA,NUEZ,RV.cuerda):SUELTA,P=c.geometry.attributes.position;
    g.userData.virote.visible=cargada||mia&&RV.virote;
    if(P.getZ(1)!==z){P.setZ(1,z);P.needsUpdate=true;}
  };
})();
