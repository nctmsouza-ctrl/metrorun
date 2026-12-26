/* Metrorunners · js/juego/bestia-lejos.js — El Portón dormido en el techo del Templo, visto desde cualquier parte de Maipú, todo el juego y hasta que lo vencen en «La señal».
   Es una figura liviana y quieta (solo respira). Cerca del Templo se cambia por el de verdad, que está en la misma postura (bestias-vista.js). En la intro no está.
     modelos/bestias/porton-lejos.bin   lo escribe tools/bestia-lejos.js
   Solo navegador. Script clásico: va después de bestias-vista.js. */
"use strict";
const BLE={espera:4,sube:.45,cada:6.4},BESL={g:null,pide:false,t:0,u:{value:0}}; // espera: s en la calle antes de bajarla · sube: m que se le hincha el lomo · cada: s por respiro, igual que el ronquido
const besLejosVa=()=>{const p=MISR.senal;return started&&MAIPU_REAL_ON&&!besPrueba()&&!introActiva(MISR.intro)&&(!p||p.fase<=SEN_F.porton&&p.muerta!=="porton");};
async function besLejosTrae(){
  BESL.pide=true;
  try{
    const B=await(await besBaja("modelos/bestias/porton-lejos.bin")).arrayBuffer(),d=new DataView(B),n=d.getUint32(0,true),m=d.getUint32(4,true),e=[0,1,2,3,4,5].map(i=>d.getFloat32(8+i*4,true)),q=new Uint16Array(B,32,n*3),P=new Float32Array(n*3),c=new Uint8Array(B,32+n*9+m*2,n*3),C=new Float32Array(n*3),g=new THREE.BufferGeometry();
    for(let i=0;i<n*3;i++){P[i]=e[i%3]+q[i]*e[3+i%3];C[i]=(c[i]/255)**2;}
    g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(new Int8Array(B,32+n*6+m*2,n*3),3,true));g.setAttribute("color",new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(B,32+n*6,m),1));g.computeBoundingSphere();
    const M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:0});tvNiebla(M,TV_NIEBLA);
    const f=M.onBeforeCompile,k=M.customProgramCacheKey;M.onBeforeCompile=(s,r)=>{f.call(M,s,r);s.uniforms.bAl=BESL.u;s.vertexShader="uniform float bAl;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ntransformed.y+=bAl*smoothstep(38.,66.,position.y);");};M.customProgramCacheKey=()=>"besLejos"+k.call(M);
    const o=new THREE.Mesh(g,M);o.name="porton_lejos";o.position.set(BES_ALTO.x,0,BES_ALTO.z);o.updateMatrix();o.matrixAutoUpdate=false;o.castShadow=o.receiveShadow=false;scene.add(o);await programas(o);BESL.g=o;
  }catch(e){console.warn("porton-lejos: "+e.message);}
}
// un cuadro (lo llama besCuadro)
function besLejosPaso(dt){
  const va=besLejosVa(),g=BESL.g;if(!g){if(va&&!BESL.pide&&!st.pm&&(BESL.t+=dt)>BLE.espera)besLejosTrae();return;}
  const V=BESM.porton&&BESM.porton.V;g.visible=va&&!(V&&V.m.gr.visible);if(g.visible)BESL.u.value=BLE.sube*Math.sin(performance.now()/1000*6.2832/BLE.cada);
}
