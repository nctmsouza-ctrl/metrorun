/* Metrorunners · js/juego/bestia-lejos.js — El Portón dormido en el techo del Templo, visto desde cualquier parte de Maipú, todo el juego y hasta que lo vencen en «La señal».
   Es una figura liviana que hace en grande lo mismo que el de verdad (bestia-techo.js): respira, se mece y cada tanto se incorpora y se asoma por un costado de la torre. Las manos no se sueltan.
   Cada punto trae cuánto lo mueven el cuerpo y la cabeza; el resto son tres números por cuadro. Cerca del Templo se cambia por el de verdad (bestias-vista.js). En la intro no está.
     modelos/bestias/porton-lejos.bin   lo escribe tools/bestia-lejos.js
   Solo navegador. Script clásico: va después de bestias-vista.js. */
"use strict";
// espera: s en la calle antes de bajarla · sube: m que se le hincha el lomo · cada: s por respiro · asoma: cada cuántos s · va: m que se corre [adelante, arriba, al lado] · cab: y la cabeza además · cuello: dónde dobla · gira: rad
const BLE={espera:4,sube:1.5,cada:6.4,asoma:44,va:[19,11,23],cab:12,cuello:[8,56,0],gira:.5},BESL={g:null,pide:false,t:0,u:{value:0},va:{value:new THREE.Vector3()},cab:{value:new THREE.Vector4()}};
const besLejosVa=()=>{const p=MISR.senal;return started&&MAIPU_REAL_ON&&!besPrueba()&&!introActiva(MISR.intro)&&(!p||p.fase<=SEN_F.porton&&p.muerta!=="porton");};
async function besLejosTrae(){
  BESL.pide=true;
  try{
    const B=await(await besBaja("modelos/bestias/porton-lejos.bin")).arrayBuffer(),d=new DataView(B),n=d.getUint32(0,true),m=d.getUint32(4,true),e=[0,1,2,3,4,5].map(i=>d.getFloat32(8+i*4,true)),q=new Uint16Array(B,32,n*3),P=new Float32Array(n*3),c=new Uint8Array(B,32+n*9+m*2,n*3),C=new Float32Array(n*3),g=new THREE.BufferGeometry();
    for(let i=0;i<n*3;i++){P[i]=e[i%3]+q[i]*e[3+i%3];C[i]=(c[i]/255)**2;}
    g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(new Int8Array(B,32+n*6+m*2,n*3),3,true));g.setAttribute("color",new THREE.BufferAttribute(C,3));g.setAttribute("mueve",new THREE.BufferAttribute(new Uint8Array(B,32+n*12+m*2,n*2),2,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(B,32+n*6,m),1));g.computeBoundingSphere();g.boundingSphere.radius+=35;
    const M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:0});tvNiebla(M,TV_NIEBLA);
    const f=M.onBeforeCompile,k=M.customProgramCacheKey;M.onBeforeCompile=(s,r)=>{f.call(M,s,r);s.uniforms.bAl=BESL.u;s.uniforms.bVa=BESL.va;s.uniforms.bCab=BESL.cab;s.vertexShader="attribute vec2 mueve;uniform float bAl;uniform vec3 bVa;uniform vec4 bCab;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
{vec3 c=vec3(${BLE.cuello.map(v=>v.toFixed(1)).join()}),q=transformed-c;float a=bCab.x*mueve.x,b=bCab.y*mueve.x;q.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*q.xy;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;
transformed=c+q+bVa*mueve.y+vec3(0.,0.,bCab.z*mueve.x);transformed.y+=bAl*mueve.y*smoothstep(30.,62.,position.y);}`);};M.customProgramCacheKey=()=>"besLejos"+k.call(M);
    const o=new THREE.Mesh(g,M);o.name="porton_lejos";o.position.set(BES_ALTO.x,0,BES_ALTO.z);o.updateMatrix();o.matrixAutoUpdate=false;o.castShadow=o.receiveShadow=false;scene.add(o);await programas(o);BESL.g=o;
  }catch(e){console.warn("porton-lejos: "+e.message);}
}
// un cuadro (lo llama besCuadro)
function besLejosPaso(dt){
  const va=besLejosVa(),g=BESL.g;if(!g){if(va&&!BESL.pide&&!st.pm&&(BESL.t+=dt)>BLE.espera)besLejosTrae();return;}
  const V=BESM.porton&&BESM.porton.V;g.visible=va&&!(V&&V.m.gr.visible);if(!g.visible)return;
  const t=performance.now()/1000,C=BLE.asoma,n=Math.floor(t/C),u=t-n*C,s=n%2?1:-1,sua=BESTIA_M.sua,en=(a,b,c,d)=>sua((u-a)/(b-a))*(1-sua((u-c)/(d-c))),e=en(20,25,33,38),f=en(24,28,31,34); // e: al lado · f: adelante, ya pasada la torre
  BESL.u.value=BLE.sube*Math.sin(t*6.2832/BLE.cada);BESL.va.value.set(f*BLE.va[0]+Math.sin(t*.29),e*BLE.va[1]+.8*Math.sin(t*.41),s*e*BLE.va[2]+(1-e)*(2.6*Math.sin(t*.23)+1.2*Math.sin(t*.51)));
  BESL.cab.value.set((1-e)*.16*Math.sin(t*.19)+s*f*BLE.gira*Math.sin(t*.8),.10*e+.04*Math.sin(t*.33),s*e*BLE.cab,0);
}
