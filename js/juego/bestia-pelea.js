/* Metrorunners · js/juego/bestia-pelea.js — reglas de la pelea contra La Prometida y El Portón, las dos que rondan el Templo. No dibuja nada: mueve a la bestia (bestia-marcha.js),
   lleva los peligros en H y avisa todo con emite(nombre,datos). Los ataques, uno por uno, en bestia-ataques.js; dónde rondan y cómo se conectan con el juego, en bestias.js.
     peligros   cada uno sabe responder toca(x,y,z,ta): ¿pega ahí dentro de ta segundos? El dibujo, los daños y las pruebas miran lo mismo
     codos      se rompen a balazos: la botan y queda el pecho a la vista (corazón o vientre). La boca y el rostro valen caro, pero solo abiertos; ahí también se le corta el ataque
     fases      a 66 % y 33 %: descansan menos, encadenan más y cambian los remates
     techo      al que se mete bajo techo o se sube a algo alto solo lo alcanza lo que brota de su piso (el pelo y el rezo)
   Los daños son a nivel 1. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const BES_COMUN={fases:[.66,.33],
  descansa:[1.35,.9,.55],cadena:[.25,.55,.75],seguidos:[1,2,3],expuesto:1.7, // s entre ataques · probabilidad de seguir sin descansar · cuántos seguidos · s de descanso tras una cadena
  mult:{cuerpo:.22,mano:.5,codo:1.5,nuca:3,corazon:2.6,boca:3.6,rostro:3.6,vientre:2.2,lomo:3},tapado:.5,caida:1.4}; // mult: cuánto entra según dónde le den · caida: y cuánto más mientras está en el suelo
const BES={
zancuda:{nombre:"LA PROMETIDA",descansa:[1.0,.65,.35],cadena:[.4,.65,.85],vida:9000,codo:.08,mano:4.6,pisada:4.2,danoPisada:20,cae:5.4,
  clavada:{sube:[1.05,.98,.9],fija:[[.6],[.52,.82],[.5,.68,1.05]],cae:.24,alto:25,lleva:[0,.16,.24],vel:15,dano:42,empuja:13},
  barre:{antes:.42,T:1.0,ancho:4.4,alto:1.7,gira:78,dano:30},
  rosario:{n:[4,5,7],sube:[.72,.6,.6,.85,.55,.6,.9],fija:.4,dano:32,r:3.7,lleva:[0,.08,.16]},
  grito:{carga:1.55,v:25,alto:1.25,dano:32,entre:[[0],[0,.95],[0,.62,1.5]],corta:.022,max:115},
  bocado:{baja:1.15,fija:.42,T:1.05,gira:62,r:7,alto:4,dano:48},
  pelo:{olas:[3,4,5],entre:.62,aviso:1.0,r:2.5,n:9,dano:24},
  mirada:{aviso:1.25,dura:[0,2.2,3],quieto:1.1,dano:48},
  mide:{pasa:32,lejos:62,alcance:125}},
porton:{nombre:"EL PORTÓN",vida:10500,codo:.06,mano:6.8,pisada:6.5,danoPisada:22,cae:7,
  clavada:{sube:[1.35,1.25,1.12],fija:[[.78],[.66,1.0],[.62,.82,1.2]],cae:.32,alto:30,lleva:[0,.12,.2],vel:15,dano:44,empuja:18},
  onda:{v:21,alto:1.25,dano:26,max:80},
  grietas:{n:[5,6,8],largo:46,ancho:2.6,aviso:.85,dano:30},
  rastrillo:{antes:.5,T:1.05,ancho:8,alto:3.4,m:30,dano:34},
  portazo:{abre:1.25,lejos:40,v:[14.5,16.5,18.5],largo:84,hueco:[8.5,7.5,6.5],corre:[9,13,16],grosor:1.6,dano:38,alto:7},
  inhala:{carga:1.1,dura:3.6,tira:[7.4,8.2,8.9],r:8.5,dano:52,corta:.03,cono:.27,largo:95,aviso:1.15,danoSopla:34},
  rezo:{pulsos:[5,7,9],cada:.52,aviso:.95,r:3.6,dano:18},
  desplome:{tiembla:1.35,cae:.5,r:27,dano:60,queda:2.4,v:24},
  procesion:{pasos:[0,5,7],v:19,max:30,dano:20},
  mide:{pasa:40,lejos:72,alcance:125}}};
// cómo cae: [s desde lo anterior, postura, brío]. Lo repite el que la dibuja, porque muerta ya no la lleva nadie
const BES_MUERE={zancuda:[[0,{pit:6,cuello:18,cabP:20,boca:1.05,agacha:-1},2.2],[1.9,{agacha:44,pit:-17,rol:7,cuello:5,cabP:2,boca:.8,cabR:14},1.1]],
  porton:[[0,{pit:6,cuello:18,cabP:20,boca:1.05,agacha:-1},2.2],[1.9,{agacha:4,pit:-20,rol:-4,boca:.9},1.8],[.6,{agacha:26,pit:-16,rol:-6,cuello:-7,cabP:-5,boca:.5,cabR:-8},1.1]]};
{
const {sat,sua,lerp,GR}=BESTIA_M,PI=Math.PI,hip=Math.hypot,vuelta=a=>Math.atan2(Math.sin(a),Math.cos(a));
class BestiaPelea{
  // b: la Bestia que manda (ciega) · k: "zancuda" o "porton" · o: {js: jugadores (BesJugador), max: vida, azar, emite(n,datos), campo: por dónde puede andar (BES_CAMPO)}
  constructor(b,k,o){this.T=THREE;this.b=b;this.k=k;this.C=BES[k];this.js=o.js;this.az=o.azar||Math.random;this.emite=o.emite||(()=>{});this.luz=BES_HUESOS[k].luz;this.campo=o.campo||null;
    this.max=this.vida=o.max||this.C.vida;this.fase=1;this.t=0;this.H=[];this.nH=0;this.g=null;this.at="";this.ult="";this.seg=0;this.descanso=1.2;this.m={};this.vars={};this.fin=false;this.v3=new THREE.Vector3();this.carga=0;this.apaga=0;this.cansa={};
    this.calmo=null; // si está, no pelea: calmo(dt) dice por dónde camina (bestias.js)
    this.codos={};for(const n in this.luz)if(n.startsWith("codo"))this.codos[n]={v:this.max*this.C.codo,roto:false};b.alPisar=P=>this._pisa(P);}
  // --- lugares
  punto(h,p,o=this.v3){const e=this.b._r(h);return o.set(p[0],p[1],p[2]).sub(e.r).applyQuaternion(e.Q).add(e.P);}
  zona(n,o){const l=this.luz[n];return this.punto(l.hueso,l.p,o);}
  loc(x,z){const c=Math.cos(this.b.rumbo),s=Math.sin(this.b.rumbo),dx=x-this.b.x,dz=z-this.b.z;return{x:dx*c-dz*s,z:dx*s+dz*c};}
  mun(X,Z){const c=Math.cos(this.b.rumbo),s=Math.sin(this.b.rumbo);return{x:this.b.x+X*c+Z*s,z:this.b.z-X*s+Z*c};}
  dist(j){return hip(j.x-this.b.x,j.z-this.b.z);}
  ang(j){const l=this.loc(j.x,j.z);return Math.atan2(l.x,-l.z);} // 0 adelante, + a su derecha
  vivos(){return this.js.filter(j=>j.hp>0);}
  varia(k,L){let L2=L.filter(x=>x!==this.vars[k]);if(!L2.length)L2=L;return this.vars[k]=L2[(this.az()*L2.length)|0];}
  de(L){return Array.isArray(L)?L[this.fase-1]:L;}
  lleva(j,s){const v=hip(j.vx,j.vz),k=v>13?13/v:1;return{x:j.x+j.vx*k*s,z:j.z+j.vz*k*s};}
  // --- daños a la gente
  // al que está bajo techo o subido a algo alto solo lo alcanza lo que brota de su propio piso (o.piso)
  hiere(j,d,o={}){if(j.hp<=0||j.inv>0||this.fin||!o.piso&&j.cubierto)return false;const x=o.x??this.b.x,z=o.z??this.b.z;if(o.tapia&&this.campo&&this.campo.tapia(x,z,j.x,j.z))return false;const dx=j.x-x,dz=j.z-z,l=hip(dx,dz)||1,e=o.empuja||6;
    if(!j.duele(this,d,x,z))return false;j.vx+=dx/l*e;j.vz+=dz/l*e;j.vy=Math.max(j.vy,o.sube??5);j.suelo=false;this.emite("hiere",{j,d,que:o.que});return true;}
  pon(h){h.t=0;h.id=++this.nH;h.ya=new Set();this.H.push(h);if(h.ver)this.emite("peligro",h);return h;} // h.ver: lo que necesita saber el que lo dibuja (bestias-marcas.js)
  _golpea(h,j,d,o){if(h.ya.has(j))return;if(this.hiere(j,d,{x:h.x,z:h.z,que:h.que,...o}))h.ya.add(j);}
  // anillo que corre por el suelo: se salta
  anillo(x,z,o){const P=this;return this.pon({tipo:"anillo",ver:["a",x,z,o.r0||3,o.v,o.max,o.alto,o.espera||0,o.que==="grito"?1:0],x,z,r:o.r0||3,v:o.v,max:o.max,alto:o.alto,que:o.que,g:1.1,espera:o.espera||0,paso(dt){if(this.t<this.espera)return true;if(!this.va){this.va=true;o.alSalir&&o.alSalir();}this.r+=this.v*dt;for(const j of P.js)if(this.toca(j.x,j.y,j.z,0))P._golpea(this,j,o.dano,{empuja:7,sube:7,tapia:true});return this.r<this.max;},toca(X,Y,Z,ta){const e=Math.max(0,this.espera-this.t);if(ta<e)return false;const r=this.r+this.v*(ta-e);return r<this.max&&Y<this.alto&&Math.abs(hip(X-this.x,Z-this.z)-r)<this.g+this.v/90;}});}
  // círculo que avisa y pega una vez
  circulo(x,z,r,aviso,dano,o={}){const P=this,y=o.y,en=j=>(y===undefined||Math.abs(j.piso-y)<2.5)&&j.y<(o.alto||6);return this.pon({tipo:"circulo",ver:["c",x,z,r,aviso,o.clase||"",y??-99],x,z,r,aviso,que:o.que,clase:o.clase,paso(dt){if(this.t<this.aviso)return true;for(const j of P.js)if(en(j)&&hip(j.x-x,j.z-z)<r)P._golpea(this,j,dano,{empuja:o.empuja??6,piso:y!==undefined});P.emite("cae",this);return false;},toca(X,Y,Z,ta){const f=this.aviso-this.t;return Math.abs(ta-f)<.04&&Y<(o.alto||6)&&hip(X-x,Z-z)<r;}});}
  // grieta recta que revienta
  grieta(x,z,a,o){const P=this,dx=Math.sin(a),dz=Math.cos(a);return this.pon({tipo:"grieta",ver:["g",x,z,a,o.largo,o.ancho,o.aviso],x,z,a,largo:o.largo,ancho:o.ancho,aviso:o.aviso,que:o.que,en(X,Z){const u=(X-x)*dx+(Z-z)*dz,w=Math.abs((X-x)*dz-(Z-z)*dx);return u>0&&u<o.largo&&w<o.ancho*.5+.3;},paso(){if(this.t<this.aviso)return true;for(const j of P.js)if(j.y<4&&this.en(j.x,j.z))P._golpea(this,j,o.dano,{empuja:4,sube:9,tapia:true});P.emite("revienta",this);return false;},toca(X,Y,Z,ta){return Math.abs(ta-(this.aviso-this.t))<.04&&Y<4&&this.en(X,Z);}});}
  // hoja de puerta que avanza: se pasa por el postigo. n: hacia dónde va
  puerta(x,z,a,o){const P=this,nx=Math.sin(a),nz=Math.cos(a);return this.pon({tipo:"puerta",ver:["d",x,z,a,o.v,o.fin,o.largo,o.hueco,o.centro,o.g,o.espera||0],x,z,a,u:0,v:o.v,fin:o.fin,largo:o.largo,hueco:o.hueco,centro:o.centro,g:o.g,alto:o.alto,espera:o.espera||0,que:o.que,
    paso(dt){if(this.t<this.espera)return true;const a0=this.u;this.u=Math.min(this.fin,this.u+this.v*dt);for(const j of P.js){const l=this.lado(j.x,j.z);if(j.y<this.alto&&l.w<this.largo/2&&Math.abs(l.h)>this.hueco/2-.3&&l.u>a0-this.g/2-.35&&l.u<this.u+this.g/2+.35)P._golpea(this,j,o.dano,{x:j.x-nx,z:j.z-nz,empuja:15,sube:6});}if(this.u>=this.fin){P.emite("cierra",this);return false;}return true;},
    lado(X,Z){const dx=X-x,dz=Z-z,q=dx*nz-dz*nx;return{u:dx*nx+dz*nz,w:Math.abs(q),h:q-this.centro};},
    toca(X,Y,Z,ta){const u=this.u+this.v*Math.max(0,ta-Math.max(0,this.espera-this.t));if(u>=this.fin+this.v*.03)return false;const l=this.lado(X,Z);return Y<this.alto&&l.w<this.largo/2+.3&&Math.abs(l.h)>this.hueco/2-.4&&Math.abs(l.u-u)<this.g/2+.45+this.v/110;}});}
  // --- la mano
  _elige(j,L){let b=null,bd=1e9;for(const k of L){if(!this.b.libre(k))continue;const P=this.b.pat.find(p=>p.k===k);if(P.manco)continue;const d=hip(j.x-P.h0.P.x,j.z-P.h0.P.z)+(P.del?0:6);if(d<bd){bd=d;b=P;}}return b;}
  alcanza(P,j,m=3){return hip(j.x-P.h0.P.x,j.z-P.h0.P.z)<this.b.tope(P)+m;}
  mano(P,j,o){const C=this.C.clavada,self=this,b=this.b,r=o.r||this.C.mano,le=o.lleva??this.de(C.lleva);let M;
    const h=this.pon({tipo:"mano",ver:["m",P.i,r],P,r,que:"mano",get x(){return P.a_.x;},get z(){return P.a_.z;},cae:()=>M.sube+M.fija+M.cae-M.t,get fijo(){return M.et>=1;},get sube(){return sat(M.t/(M.sube+M.fija));},paso(){return P.man===M&&M.et<2;},toca(X,Y,Z,ta){return M.et<2&&Math.abs(ta-this.cae())<.05&&Y<5&&hip(X-P.a_.x,Z-P.a_.z)<r;}});
    M={alto:o.alto??C.alto,sube:o.sube,fija:o.fija,cae:C.cae,vel:C.vel,queda:o.queda??.45,blanco:o.blanco||(()=>j.hp>0?this.lleva(j,(o.fija+C.cae)*le):{x:P.a_.x,z:P.a_.z}),barre:o.barre,peso:o.peso,
      alPegar:(P)=>{for(const q of self.js)if(q.y<5&&hip(q.x-P.pos.x,q.z-P.pos.z)<r)self._golpea(h,q,o.dano??C.dano,{x:P.pos.x,z:P.pos.z,empuja:C.empuja,sube:8});o.alPegar&&o.alPegar(P);if(o.barre)self._barrido(P,P.man,o.ba);}};
    if(!b.manotazo(P.k,M)){this.H.pop();this.emite("quita",{id:h.id});return null;}return M;}
  _barrido(P,M,ba){const self=this,B=M.barre,b=this.b;const en=t=>{const s=sat((t-(B.antes||0))/B.T),e=s*s*(3-2*s);if(M.ce){const r=lerp(M.r0,M.r1,e),g=M.g1+M.dg*e;return{x:M.ce.x+Math.sin(g)*r,z:M.ce.z+Math.cos(g)*r,on:s>0&&s<1};}return{x:lerp(M.b0.x,M.b1.x,e),z:lerp(M.b0.z,M.b1.z,e),on:s>0&&s<1};};
    this.pon({tipo:"barrido",ver:["b",P.i,ba.ancho],P,en,M,B,ancho:ba.ancho,alto:ba.alto,que:"barrido",get x(){return P.pos.x;},get z(){return P.pos.z;},paso(){if(P.man!==M)return false;if(M.tb===undefined||M.et>=3)return M.et<3;const p=en(M.tb);if(p.on){const a=this.ant||p;for(const j of self.js){const dx=p.x-a.x,dz=p.z-a.z,l=dx*dx+dz*dz,f=l>1e-6?sat(((j.x-a.x)*dx+(j.z-a.z)*dz)/l):0;if(j.y<ba.alto&&hip(j.x-a.x-dx*f,j.z-a.z-dz*f)<ba.ancho)self._golpea(this,j,ba.dano,{x:p.x-dx*20,z:p.z-dz*20,empuja:16,sube:9});}this.ant=p;}return M.tb<B.T+(B.antes||0);},
      toca(X,Y,Z,ta){const p=en((M.tb||0)+ta);return p.on&&Y<ba.alto&&hip(X-p.x,Z-p.z)<ba.ancho+.6;}});}
  _pisa(P){const C=this.C,o=C.procesion,pr=this.at==="procesion";for(const j of this.js)if(j.y<3&&hip(j.x-P.pos.x,j.z-P.pos.z)<C.pisada)this.hiere(j,C.danoPisada,{x:P.pos.x,z:P.pos.z,empuja:9,que:"pisada"});if(pr){this.nPasos++;this.anillo(P.pos.x,P.pos.z,{v:o.v,max:o.max,alto:1.2,dano:o.dano,r0:5,espera:.35,que:"onda"});}}
  // --- espera
  *esp(s){const f=this.t+s-1e-6;while(this.t<f)yield;}
  *hasta(c,max=8){const f=this.t+max;while(!c()&&this.t<f)yield;}
  post(o,br){Object.assign(this.b.post,o);if(br)this.b.brio=br;}
  limpia(){const p=this.b.post;for(const k in p)if(k==="boca"||k==="reza")delete p[k];else p[k]=0;this.b.brio=1.4;this.b.clava=false;this.apaga=0;this.carga=0;this.mira=null;if(!this.duerme)this.cabY=null;}
  // --- vida, partes y caídas. zona: nombre de la luz, o "cuerpo"
  dano(zona,d,j){if(this.fin||this.duerme||this.vida<=0)return 0;const b=this.b,cd=this.codos[zona],m=this.vale(zona);
    let r=d*m;this.vida=Math.max(0,this.vida-r);
    if(cd&&!cd.roto){cd.v-=r;if(cd.v<=0){cd.roto=true;this.emite("rompe",{zona});b.golpe(zona);this._bota(zona.slice(4));}}
    if((zona==="boca"||zona==="rostro")&&this.carga>0&&m>1){this.carga-=r;if(this.carga<=0){this.emite("corta",{zona});b.golpe(zona);this._bota(null);}}
    const f=this.vida<=0?4:this.vida<=this.max*BES_COMUN.fases[1]?3:this.vida<=this.max*BES_COMUN.fases[0]?2:1;if(f>this.fase&&f<4){this.fase=f;this.cambia=true;}
    if(this.vida<=0&&!this.fin){this.fin=true;this._borra();this.at="muere";this.b.suelta();this.g=this.muere();this.emite("vence",{});}
    return r;}
  // cuánto entra ahí ahora: el corazón y el vientre van tapados mientras está de pie; la boca, cerrada, casi no
  vale(z){const M=BES_COMUN.mult,c=this.codos[z];let m=M.cuerpo;if(c)m=c.roto?M.cuerpo:M.codo;else if(z==="boca"||z==="rostro")m=this.b.R.boca.x>.55?M[z]:.6;else if(z==="corazon"||z==="vientre"||z==="lomo"||z==="nuca")m=this.caida?M[z]:BES_COMUN.tapado;else if(M[z])m=M[z];return m*(this.caida?BES_COMUN.caida:1);}
  _borra(menos){this.H=menos?this.H.filter(h=>h.tipo===menos):[];this.emite("quita",{menos:menos?1:0});}
  _bota(k){if(this.fin)return;this.b.suelta();this._borra("anillo");this.seg=0;this.at=k?"cae":"atora";this.g=k?this.cae(k):this.atora();}
  *cae(k){const Z=this.k==="zancuda",P=this.b.pat.find(p=>p.k===k),s=P.s,d=P.del?1:-1;this.limpia();this.caida=true;this.emite("derriba",{});this.b.clava=true;this.post(Z?{agacha:25,pit:-11*d,rol:-s*8,lado:s*5,cuello:-9,cabP:-6,boca:.7}:{agacha:P.del?19:14,pit:P.del?-9:-3,rol:-s*9,lado:s*6,cuello:-10,cabP:-8,boca:.62},2.7);
    yield* this.esp(.55);this.b.pulsa("y",-5,.16);this.emite("tierra",{x:this.b.x,z:this.b.z,f:1.6});yield* this.esp(this.C.cae);this.caida=false;this.limpia();this.b.brio=1.8;yield* this.esp(.9);}
  *atora(){this.limpia();this.caida=true;this.post(this.k==="zancuda"?{agacha:14,cuello:14,cabP:16,pit:-8,boca:.95}:{agacha:9,cuello:12,cabP:12,pit:-6,boca:1},2.6);yield* this.esp(3.4);this.caida=false;this.limpia();yield* this.esp(.6);}
  *muere(){this.limpia();this.b.clava=true;for(const[t,o,br]of BES_MUERE[this.k]){yield* this.esp(t);this.post(o,br);}while(true)yield;}
  // vuelve a su ronda: suelta todo y se endereza
  aquieta(){this.b.suelta();this._borra();this.cola=null;this.g=null;this.at="";this.caida=false;this.cambia=false;this.seg=0;this.cabY=null;this.m={};this.limpia();this.b.brio=1;}
  // --- qué ataque toca
  _peso(j){if(this.arriba)return this._pesoAlto(j);const d=this.dist(j),a=Math.abs(this.ang(j)),f=this.fase,lej=d>this.C.mide.lejos,P=this._elige(j,["RD","LD","RT","LT"]),al=P&&this.alcanza(P,j,3),W={},C=this.campo;
    if(j.cubierto){W[this.k==="zancuda"?"pelo":"rezo"]=1;return W;}
    const cerca=!C||C.lejos(j.x,j.z)>9; // pegado al Templo: ahí no mete la cabeza
    if(this.k==="zancuda"){if(al)W.clavada=3;if(al&&d<48)W.rosario=[.9,1.7,2.2][f-1];W.grito=lej?2:1.1;W.pelo=lej?2.4:[.7,1.1,1.3][f-1];const l=this.loc(j.x,j.z);if(cerca&&l.z<-14&&d>25&&d<48&&a<.85)W.bocado=1.7;if(f>1&&d<56)W.mirada=[0,1.1,1.5][f-1];}
    else{if(al)W.clavada=3.2;W.portazo=lej?2.4:[1,1.5,1.7][f-1];if(cerca&&a<.9&&d>28)W.inhala=lej?2.6:1.3;W.rezo=lej?1.8:1;if(d<25)W.desplome=[2.4,3,3.4][f-1];if(f>1&&d>34)W.procesion=1.4;}
    for(const k in W){W[k]*=1/(1+(this.cansa[k]||0));if(k===this.ult)W[k]*=k==="clavada"?.45:.08;}return W;}
  _nuevo(){const L=this.vivos().filter(j=>this.dist(j)<this.C.mide.alcance);if(!L.length)return;const j=L[(this.az()*L.length)|0],W=this.solo?{[this.solo]:1}:this._peso(j);let s=0;for(const k in W)s+=W[k];if(!s)return;let r=this.az()*s,k=null;for(const n in W){k=n;if((r-=W[n])<0)break;}for(const n in this.cansa)this.cansa[n]*=.7;this.cansa[k]=(this.cansa[k]||0)+1;this.ult=this.at=k;this.obj=j;this.m={};this.emite("ataque",{k});this.g=this[k](j);}
  _camina(dt){const L=this.vivos();if(!L.length){this.m={};return;}let j=this.obj;if(!j||!L.includes(j))j=this.obj=L.reduce((a,b)=>this.dist(b)<this.dist(a)?b:a);if(this.arriba){this.mira=j;this.m={};return;}const q=this.campo?this.campo.meta(this.b,j):j,d=q===j?this.dist(j):99,a=this.ang(q),C=this.C.mide;this.mira=j;const gi=Math.max(-1.7,Math.min(1.7,-a*2.2));let av=d>C.lejos?1.7:d>C.pasa?1:d<14?.7:0;if(Math.abs(a)>1.2)av*=.35;if(d<C.pasa&&Math.abs(a)>.5)av=Math.max(av,.3);this.m={avance:av,giro:Math.abs(a)>.1?gi:0,prisa:3};}
  cuadro(dt){this.dt=dt;this.t+=dt;const b=this.b;
    if(this.cola&&this.cola.length)for(let i=this.cola.length-1;i>=0;i--)if(this.t>=this.cola[i].t){const f=this.cola[i].f;this.cola.splice(i,1);if(!this.fin)f();}
    if(this.cambia&&!this.caida&&!this.fin&&!b.pat.some(P=>P.man&&P.man.et<2)){this.cambia=false;this.b.suelta();this.at="ruge";this.seg=0;this.g=this.ruge();}
    if(this.g){const r=this.g.next();if(r.done){this.g=null;this.at="";const cad=this.seg<this.de(BES_COMUN.seguidos)&&this.az()<this.de(this.C.cadena||BES_COMUN.cadena);if(cad){this.seg++;this.descanso=.18;}else{this.descanso=this.seg?BES_COMUN.expuesto:this.de(this.C.descansa||BES_COMUN.descansa);this.seg=0;}this.m={};if(!this.caida)this.limpia();if(this.calmo)this.b.brio=1;}}
    else if(this.calmo)this.m=this.calmo(dt)||{};
    else{this._camina(dt);this.descanso-=dt;if(this.descanso<=0&&!this.fin)this._nuevo();}
    const m={...this.m};if(this.cabY!==undefined&&this.cabY!==null){b.post.cabY=this.cabY/GR;}else{b.post.cabY=0;if(this.mira)m.mira={x:this.mira.x,y:(this.mira.py??this.mira.y)+1.2,z:this.mira.z};}
    b.ojo=m.mira||null;if(this.campo&&!this.fin)this.campo.guia(this,m);b.mueve(dt,m);if(this.campo&&!this.fin)this.campo.saca(this,dt);
    for(let i=0;i<this.H.length;i++){const h=this.H[i];h.t+=dt;if(!h.paso(dt)){const k=this.H.indexOf(h);if(k>=0){this.H.splice(k,1);if(k<=i)i--;}}}
  }
  tiro(o,d,max){return besTiro(this,o,d,max);}
}
globalThis.BestiaPelea=BestiaPelea;
}
{const {sat}=BESTIA_M,hip=Math.hypot;
// A qué le pega un tiro: rayo contra las luces, y si no, contra patas y tronco (abajo son las manos: ahí llega la escopeta). p: la pelea, o lo que se ve de ella (bestias-vista.js). Devuelve {zona,t}
function besTiro(p,o,d,max=95){let mj=null,mt=max;const A=THREE.Vector3;for(const n in p.luz){if(p.codos[n]&&p.codos[n].roto)continue;const q=p.zona(n),dx=q.x-o.x,dy=q.y-o.y,dz=q.z-o.z,t=dx*d.x+dy*d.y+dz*d.z;if(t<0||t>max)continue;const r=hip(dx-d.x*t,dy-d.y*t,dz-d.z*t);if(r<p.luz[n].r*1.35+.25){if(!mj||t<mt){mj=n;mt=t;}}}
    if(mj&&["nuca","lomo"].includes(mj)&&o.y<p.zona(mj).y-6&&!p.caida)mj=null; // el lomo no se ve desde abajo
    if(mj)return{zona:mj,t:mt};let ct=max;const Z=p.k==="zancuda",b=p.b,cap=(a,c,r)=>{const ux=c.x-a.x,uy=c.y-a.y,uz=c.z-a.z,wx=o.x-a.x,wy=o.y-a.y,wz=o.z-a.z,B=d.x*ux+d.y*uy+d.z*uz,Cc=ux*ux+uy*uy+uz*uz,D=d.x*wx+d.y*wy+d.z*wz,E=ux*wx+uy*wy+uz*wz,den=Cc-B*B;let s=den>1e-6?sat((E-B*D)/den):0;const t=Math.max(0,B*s-D),px=wx+d.x*t-ux*s,py=wy+d.y*t-uy*s,pz=wz+d.z*t-uz*s;if(hip(px,py,pz)<r&&t<ct)ct=t;};
    for(const P of b.pat){const k=Z?1:P.tam||1.25;cap(P.h0.P,P.h1.P,2.1*k*(Z?.8:1.6));cap(P.h1.P,P.fin,1.4*k*(Z?.8:1.5));}const pe=b._r("pecho").P,c=b._r("cadera").P,h=b._r("cabeza").P;cap(pe,c,Z?5:12);cap(pe,h,Z?3:5);cap(h,p.zona(Z?"boca":"rostro",new A()),Z?3.5:6);return ct<max?{zona:o.y+d.y*ct<b.y+13?"mano":"cuerpo",t:ct}:null;}

globalThis.besTiro=besTiro;}
