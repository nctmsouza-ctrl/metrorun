/* Metrorunners · js/juego/estanque-agua.js — cómo se ve el agua de la Cámara de Bombeo: más oscura donde es honda, con espuma y costra contra lo que toca, olas que se agitan en la pelea,
   anillos alrededor de quien está adentro y el remolino sobre el desagüe abierto. El sombreador sabe la forma del pozo (js/mundo/estanque.js): si cambian las medidas, cambian aquí.
   Solo navegador. Script clásico: va antes de estanque-vista.js. */
"use strict";
const EVA={u:null};
const EVA_GL=`varying vec3 vAg;uniform vec2 uO;uniform float uT,uOla,uCielo;uniform vec3 uR;uniform vec4 uB,uY;
float eH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float eN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eH(i),eH(i+vec2(1,0)),f.x),mix(eH(i+vec2(0,1)),eH(i+vec2(1,1)),f.x),f.y);}
float eC(vec2 p,vec4 r){vec2 q=abs(p-(r.xy+r.zw)*.5)-(r.zw-r.xy)*.5;return length(max(q,0.))+min(max(q.x,q.y),0.);}
vec2 eAnillo(vec2 p,vec4 b){vec2 d=p-b.xy;float r=length(d);return d/max(r,.1)*sin(r*(6.5-b.z)-uT*6.)*exp(-max(0.,r-b.z)*.75)*b.w*smoothstep(0.,b.z,r);}
// x: cuánta agua hay debajo · y: m hasta lo primero que asoma
vec2 eFondo(vec2 p,float y){bool A=p.x<22.;vec2 L=A?vec2(2.,18.):vec2(26.,42.);float pis=p.x>L.x&&p.x<L.y&&p.y>4.&&p.y<23.5?1.:0.,h=y+mix(4.,9.,pis),d;
d=min(min(p.x-.5,43.5-p.x),min(p.y-.5,23.5-p.y));if(y<-4.)d=min(min(p.x-L.x,L.y-p.x),min(p.y-4.,23.5-p.y));
if(y<-3.44)d=min(d,eC(p,vec4(A?6.:34.,11.,A?10.:38.,15.)));d=min(d,eC(p,vec4(A?10.:26.,11.9,A?18.:34.,14.1)));
float s=A?(p.x-10.35)/7.65:(33.65-p.x)/7.65,e=y-mix(-9.,-4.,clamp(s,0.,1.));
if(p.y>22.&&s>0.){h=min(h,max(e,0.));d=min(d,max(e,0.)*1.1);}else if(s>0.&&e<0.)d=min(d,22.-p.y);
return vec2(h,max(d,0.));}
`;
function evaMaterial(olas){
  const V=(...a)=>({value:a.length===3?new THREE.Vector3(...a):a.length===4?new THREE.Vector4(...a):new THREE.Vector2(...a)}),U=EVA.u||(EVA.u={uO:V(EQ_.hoyo.x0,EQ_.hoyo.z0),uT:{value:0},uOla:{value:0},uCielo:{value:1},uR:V(EQ_.desague.u,21.7,0),uB:V(0,0,2,0),uY:V(0,0,0.4,0)});
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.06,metalness:0.1,transparent:true,normalMap:olas,envMapIntensity:1.6,depthWrite:false});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader="varying vec3 vAg;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvAg=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader=EVA_GL+s.fragmentShader.replace("#include <map_fragment>",`vec2 eP=vAg.xz-uO,eD=eFondo(eP,vAg.y),eQ=eP-uR.xy;float eRr=length(eQ),eLe=length(vViewPosition);
float eCo=max(.12,abs(normalize(vViewPosition).y*viewMatrix[1].y+dot(normalize(vViewPosition).xz,viewMatrix[1].xz))),eK=1.-exp(-eD.x/eCo*.5);
float eNu=eN(eP*1.3+uT*.05)*.6+eN(eP*4.1-uT*.09)*.4,eFi=eN(eP*11.3+vec2(uT*.13,0.))*.5+eN(eP*27.+uT*.2)*.3+eN(eP*61.)*.2,eBu=mix(smoothstep(.38,.62,eFi),.5,smoothstep(14.,34.,eLe)),eF=smoothstep(.3,.0,eD.y+(eNu-.5)*.42)*(.25+.75*eBu)*smoothstep(.1,.6,eD.x);
float eNa=smoothstep(.56,.72,eN(eP*.42+vec2(uT*.012,3.))*.62+eNu*.4)*(1.-uOla*.7); // nata que flota
float eG=uR.z*exp(-max(0.,eRr-.5)*.42),eE=eG*smoothstep(.35,.95,.5+.5*sin(atan(eQ.y,eQ.x)*4.+log(eRr+.25)*7.+uT*6.5)+(eNu-.5)*.7);
eF=max(eF,max(eE*.85,uOla*.5*smoothstep(.6,.82,eN(eP*.9+uT*vec2(.22,-.17))*.5+eNu*.55)*smoothstep(.25,.85,eN(vec2(eP.x*.8+eP.y*2.6,eP.y*.7-eP.x*.5)+uT*.3)+.25))*(.3+.7*eBu));
float eBr=length(eP-uB.xy);eF=max(eF,uB.w*smoothstep(.55,.0,abs(eBr-uB.z))*smoothstep(.35,.7,eNu+.1)*(.35+.65*eBu));
vec3 eCl=mix(vec3(.085,.1,.06),vec3(.008,.026,.022),eK);eCl=mix(eCl,vec3(.1,.12,.05),eNa*.55);eCl=mix(eCl,vec3(.44,.46,.39),eF*.8);
diffuseColor=vec4(eCl,clamp(max(mix(.3,.975,eK)+eNa*.25,eF*.9),0.,1.)*smoothstep(0.,.05,eD.x));`)
    .replace("#include <roughnessmap_fragment>","float roughnessFactor=mix(mix(.1,.42,eNa),.8,eF);")
    .replace("#include <normal_fragment_maps>",`{vec2 eS=(texture2D(normalMap,eP*.085+uT*vec2(.011,.017)).xy*2.-1.)*.3+(texture2D(normalMap,eP.yx*.27-uT*vec2(.021,.013)).xy*2.-1.)*.38+(texture2D(normalMap,mat2(.8,.6,-.6,.8)*eP*.83+uT*vec2(.05,-.03)).xy*2.-1.)*.3*(1.-smoothstep(8.,26.,eLe));eS*=mix(.55,1.9,uOla)*(1.-.6*smoothstep(15.,45.,eLe));
eS+=eAnillo(eP,uB)*.5+eAnillo(eP,uY)*.35;eS+=vec2(-eQ.y,eQ.x)/max(eRr,.2)*eG*.35-eQ/max(eRr,.2)*eG*.3;normal=normalize((viewMatrix*vec4(normalize(vec3(eS.x,1.,eS.y)),0.)).xyz);}`);};
  return m;
}
// un cuadro. olas: 0 quieta, 1 revuelta · rem: fuerza del remolino · z: quien se mueve adentro
function evaPaso(dt,olas,rem,z){
  const U=EVA.u;if(!U)return;U.uT.value=(U.uT.value+dt)%2000;U.uOla.value+=(olas-U.uOla.value)*(1-Math.exp(-0.9*dt));U.uR.value.z=rem;
  const B=U.uB.value;if(z){B.x=z.u;B.y=z.v;B.z=z.r;}B.w+=((z?z.k:0)-B.w)*(1-Math.exp(-3*dt));
  const h=enPozo(st.x,st.z)?estanqueAguaEn(EV.e,st.x,st.y,st.z):null,Y=U.uY.value;Y.x=st.x-EQ_.hoyo.x0;Y.y=st.z-EQ_.hoyo.z0;Y.w+=((h!==null&&h-st.y>0.1&&h-st.y<2.2?0.35+Math.min(0.65,Math.hypot(st.vx,st.vz)*0.2):0)-Y.w)*(1-Math.exp(-5*dt));
}
