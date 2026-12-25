/* Metrorunners · js/juego/avisos-piso-pieles.js — cómo reacciona el piso según quién va a pegar. Se elige con la opción "piel" de las señales de avisos-piso.js.
     losa     se triza y salta gravilla (la de siempre)          agua    el suelo se moja desde el medio, burbujea y salpica
     rasgo    uñas que van abriendo surcos en el pavimento        niebla  una bruma espesa que se junta a ras de piso
   Cada piel es un dibujo del piso más lo que salta (piedra: tamaño, 0 ninguna · gota: agua en vez de piedra), el color del polvo del borde y el sonido de adentro.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const AVP_AGUA=`// burbujas: una por celda, crece y revienta. x: canto · y: brillo de arriba
vec2 bub(vec2 p,float v){vec2 n=floor(p),o=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=n+vec2(i,j);float h=h1(b+3.1),u=fract(uT*v*(.6+h)+h*7.),R=(.10+.26*h)*smoothstep(0.,.75,u)*step(u,.93)*step(1.-k*.75,h1(b+floor(uT*v*(.6+h)+h*7.)));vec2 d=p-b-.5-(h2(b)-.5)*.5;float l=length(d);if(R>.03){o.x=max(o.x,smoothstep(.035,.0,abs(l-R))+.18*step(l,R));o.y=max(o.y,smoothstep(.06,.0,length(d-vec2(-.35,.35)*R)));}}return o;}
void main(){float d=dentro();if(d<-.45)discard;vec2 p=vW+sem;float n=no(p*1.3),n2=no(p*4.7),n3=no(p*13.),r=q<.5||q>1.5?length(vL):vL.x,av=r/len;
float D=d+(n-.5)*.62+(n2-.5)*.16,en=smoothstep(-.02,.07,D),va=smoothstep(k*1.35+.02,k*1.35-.20,av+(n-.5)*.5+(n2-.5)*.16);
vec2 w1=vec2(no(p*1.9+vec2(uT*.9,0.)),no(p*1.9+vec2(5.,uT*.8)))-.5;float mo=no(p*2.6+w1*1.6+uT*.5)*.62+no(p*6.3-w1-uT*.9)*.38,on=sin(r*6.-uT*11.+n*7.+w1.x*5.);
vec2 bu=(bub(p*2.1,.9)+bub(p*4.3+9.,1.3)*.8)*va*en;
float ori=smoothstep(.20,.0,abs(D-.07))*smoothstep(0.,.10,k)*step(.40,n2+.25*n3)*(.35+.65*n3);
float cr=smoothstep(.055,.0,abs(mo-.52-.05*on*k))*va*en*(.14+.34*k);
vec3 c=mix(vec3(.030,.034,.027),vec3(.12,.135,.115)*(uLuz*.9+.10),mo);c=mix(c,vec3(.50,.53,.47)*(uLuz*.85+.10),clamp(ori*.75+bu.x*.5+cr*.28,0.,1.));
float a=max(va*en*(.62+.24*k),max(ori*.62,smoothstep(-.35,.1,D)*(1.-va)*.18*smoothstep(0.,.2,k)));if(cae>.5)a=max(a,en*smoothstep(.0,mix(.9,.14,k),1.-av)*(.15+.45*k));
vec3 br=(uLuz*.6+.04)*(cr*.30+bu.y*.9);float a2=.8*f;a*=f;`;
const AVP_RASGO=`void main(){float d=dentro();if(d<-.45)discard;vec2 p=vW+sem;bool re=q<.5||q>1.5;float n=no(p*1.7),n2=no(p*7.),n3=no(p*23.),t=re?length(vL):vL.y+20.,s=re?atan(vL.y,vL.x)*t:vL.x,av=(re?t:s)/len;
float D=d+(n-.5)*.42,en=smoothstep(-.02,.1,D),ep=smoothstep(-.30,.55,d+(n-.5)*1.1);
// zarpazos de cuatro uñas: M, el grupo; dentro de él, surcos finos y picados
float gz=re?1.25:.88,gt=t/gz+(no(vec2(s*.22,5.))-.5)*.9,G=floor(gt),u=fract(gt),lg=re?3.4:4.6,sg=s/lg+h1(vec2(G,9.1))*7.,S=floor(sg),v=fract(sg),h=h1(vec2(G,S));
float q1=u*6.-1.,id=floor(q1),g=abs(fract(q1)-.5+(no(vec2(s*3.1,id*4.+G))-.5)*.30)*gz/6.,dd=h1(vec2(id,G+S*3.));
float va=smoothstep(k*1.5+.03,k*1.5-.05,av+h*.34),ta=smoothstep(.02+.12*dd,.16+.12*dd,v)*smoothstep(.98-.2*dd,.72-.2*dd,v),on=step(0.,q1)*step(q1,4.)*step(re?.30:.12,h)*va*en*ta;
float w=(.006+.022*k)*(.45+.8*dd)*(.35+1.2*n3)*on,co=smoothstep(w+.007,w*.5,g)*step(.002,w),ce=smoothstep(w+.055,w,g)*step(.002,w)*(.25+1.1*n3);
float bo=smoothstep(.045,.01,abs(D-.06))*smoothstep(0.,.12,k)*step(.42,n2)*.8;
float pol=ep*(.12+.22*k)*(.30+1.*n)*(.5+.5*va)+on*.12*k;vec3 c=vec3(.74,.71,.64)*(.70+.55*n2)*(uLuz*.9+.17);float a=max(pol,ce*.80);
c=mix(c,vec3(.030,.027,.024),max(co*.9,bo));a=max(a,max(co*.9,bo*.85));vec3 br=luz*0.;float a2=0.;a*=f;`;
const AVP_NIEBLA=`void main(){float d=dentro();if(d<-.45)discard;vec2 p=vW+sem;float n=no(p*.8+vec2(uT*.35,uT*.2)),n2=no(p*2.1-vec2(uT*.5,-uT*.3)),n3=no(p*5.2+vec2(uT*.8,0.)),g=n*.5+n2*.33+n3*.17;
float D=d+(g-.5)*.9,en=smoothstep(-.12,.35,D),ori=smoothstep(.55,.0,abs(D-.2));vec3 c=vec3(.70,.72,.63)*(uLuz*.85+.15)*(.50+.75*g);
float a=en*(.10+.62*k)*smoothstep(.22,.72,g+.22*k)+ori*(.18+.45*k)*smoothstep(0.,.12,k)*(.4+g),a2=0.;vec3 br=luz*0.;a=min(a,.86)*f;`;
const AVP_PIEL={
  losa:{piso:()=>AVP_PISO,piedra:1,puff:AVPQ.polvo,borde:[.70,.65,.57],son:"cruje"},
  agua:{piso:()=>AVP_AGUA,piedra:.62,gota:1,alto:.62,puff:0xb4bdb0,borde:[.56,.60,.54],son:"burbujas"},
  rasgo:{piso:()=>AVP_RASGO,piedra:.7,puff:AVPQ.polvo,borde:[.72,.69,.61],son:"cruje"},
  niebla:{piso:()=>AVP_NIEBLA,piedra:0,puff:0xb9bba6,borde:[.74,.76,.66],alto:.5,son:""}
};
// un grito o un chorro: aire sucio que corre a lo largo, en vez de un tubo de luz. on: 0 apunta, 1 sale (ZA.rayo)
const avpSoplo=col=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),uT:{value:0},on:{value:0},la:{value:17},uLuz:{value:new THREE.Color(.5,.5,.5)},col:{value:new THREE.Color(col)}},
  vertexShader:"varying vec3 vP,vN,vV;\n#include <fog_pars_vertex>\nvoid main(){vP=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);vV=normalize(-mvPosition.xyz);vN=normalize(normalMatrix*vec3(0.,normal.yz));gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}",
  fragmentShader:THREE.LUZ_GLSL+`uniform float uT,on,la;uniform vec3 col,uLuz;varying vec3 vP,vN,vV;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),w=fract(p);w=w*w*(3.-2.*w);return mix(mix(h1(i),h1(i+vec2(1,0)),w.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),w.x),w.y);}
#include <fog_pars_fragment>
void main(){float l=(vP.x+.5)*la;float n=no(vec2(l*.9-uT*16.+vP.z*1.7,vP.y*3.4+7.))*.55+no(vec2(l*2.7-uT*27.+vP.y*2.,vP.z*6.5+3.))*.45,c=abs(dot(normalize(vN),normalize(vV)));
float a=smoothstep(.05,.95,c)*smoothstep(.22,.78,n+.12*on)*mix(.16,.78,on)*smoothstep(0.,1.2,l)*smoothstep(la,la*.8,l);vec3 q=col*(uLuz*.9+.22)*(.65+.7*n);gl_FragColor=vec4(cvLin(q),1.);
#include <fog_fragment>
gl_FragColor.a=cvAlfa(a,q);}`});
// la piel de cada criatura, para los ataques que comparten todas (jefe-fases.js)
const avpDe=e=>e.aho?{piel:"agua"}:e.sud?{piel:"agua",cae:1}:e.ten?{chispa:1,luz:AVPQ.fria}:{};
const avpDeSuelo=e=>e.aho?{piel:"agua"}:e.sud?{piel:"niebla"}:{chispa:1,luz:AVPQ.fria};
