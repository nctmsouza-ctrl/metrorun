// Metrorunners · tools/tester/torre.js — la torre médica completa jugada por el bot novato: bitácora, dos baterías, fusibles, accesos, palanca y el final. Dos guiones para mesa.js:
//   (echo "const RAIZ='$PWD';"; cat tools/tester/torre.js) | curl --data-binary @- http://127.0.0.1:7001/     deja armados los pasos (la mesa se abre con ?prueba=real&solo&intro=no&hora=23.5)
//   y después, las veces que haga falta, uno que corra PASOS[TORRE.i++][1]() en la página. En TORRE queda lo que pasó: L (relato), g y d (golpes y daño), cae (caídas), T (segundos de juego).
for(const f of ['pies','nav'])await p.addScriptTag({path:RAIZ+'/tools/tester/'+f+'.js'});
return await p.evaluate(async()=>{for(const i of ['irSolo'])$(i)&&$(i).click();await corre(1);window.MANO=NOVATO;{const f=TESTER.camino3;TESTER.camino3=(a,b,c)=>f(a,b,c,60000);}TESTER.modo='nada';prog.lvl=7;st.hp=hpMax();
const C=AVZ.C,A=()=>AVZ.a;ponerEn(st,2,.2,16,0);await corre(1);
window.TORRE={T:0,i:0,L:[],g:0,d:0,cae:0,F:0};let ant=st.hp,ola=0,jefe=0,fase=0;const di=(...x)=>TORRE.L.push([Math.round(TORRE.T),...x].join(' '));window.diTB=di;
const rr=radio;radio=function(t,f,...q){di('R:',(f||t).slice(0,70));return rr(t,f,...q);};
window.cadaCuadro=()=>{TORRE.T+=1/30;const x=st.hp-ant;if(x<-1){TORRE.g++;TORRE.d-=x;}ant=st.hp;if(A().nOla!==ola){ola=A().nOla;di('oleada',ola,'vida',Math.round(st.hp));}if(!!A().jefe!==!!jefe){jefe=!!A().jefe;di(jefe?'llega Ariete':'sin Ariete',A().vencido);}if(A().fase!==fase){fase=A().fase;di('fase',fase);}
 if(st.inmovil&&!TORRE.F){TORRE.F=1;TORRE.cae++;di('CAE en',st.x|0,st.y|0,st.z|0);}else if(!st.inmovil)TORRE.F=0;};
window.juegaMJ=async()=>{await corre(.2);let k=0;while(MJ.g&&k++<60){const w=A().trabajos.get(0);if(!w)break;const g=w.juego,q=g.tipo==='letras'?g.sec[g.n]:g.tipo==='cables'?g.bornes.indexOf(g.n):mjEnMarca(g)?0:-1;if(q>=0){avanzadaTecla(A(),players[0],q);await corre(g.tipo==='diales'?.2:.5);}else await corre(.04);if(st.inmovil)break;}await corre(.3);};
window.irTB=async(x,y,z,r=1,n=4)=>{let v;const via=async()=>{for(const q of st.y<4&&y>5?[[-25.9,5.4,63.7],[-22.6,5.4,62.2],[-21.9,5.4,60.4]]:st.y>5&&y<4?[[-21.9,5.4,60.4],[-22.6,5.4,62.2],[-26,5.4,62.4],[-25.9,5.4,63.7]]:[]){const w=await viaja(...q,{s:40,r:.6,corre:true,pelea:!A().cargas.has(0)});if(w.fin!=='llegué'){diTB('via',w.fin,w.pos.join(),'a',q.join());if(w.fin==='caído')break;}}};await via();for(let k=0;k<n;k++){v=await viaja(x,y,z,{s:12,r,corre:true,pelea:!A().cargas.has(0)});if(v.fin==='llegué'||v.fin==='caído')break;}return v.fin;};
window.usaTB=async re=>{for(let k=0;k<4;k++){if(useCur&&re.test(useCur.txt)){TESTER.toque('KeyE');await corre(.25);return 1;}await corre(.3);}di('no veo',re.source,'hay',useCur&&useCur.txt);return 0;};
const b=q=>()=>avzBateria(A(),C.baterias[q]);
window.PASOS=[];const pa=(n,f)=>PASOS.push([n,f]);
pa('bitacora',async()=>{const v=await irTB(C.bitacora.x-1.2,.17,C.bitacora.z,1.2);return [v,await usaTB(/BIT/)];});
for(const i of [0,1]){pa('subir b'+i,async()=>{const p=b(i)();return [await irTB(p.x,p.y,p.z,1.3,8),await usaTB(/LEVANTAR/)];});pa('bajar b'+i,async()=>{return [0,await irTB(C.tablero.x,.17,C.tablero.z-1,1.2,8),await usaTB(/INSTALAR/),await juegaMJ()];});}
for(const q of C.fusibles)pa('fus '+q.id,async()=>{return [await irTB(q.x,C.techo,q.z,1.3,8),await usaTB(/FUSIBLE/),await juegaMJ()];});
for(const q of C.accesos)pa('acc '+q.id,async()=>{return [await irTB(q.x-1.8,.17,q.z+(q.id==='sur'?1.8:0),1.2,6),await usaTB(/ACCESO/),await juegaMJ()];});
pa('palanca',async()=>[await irTB(C.tablero.x,.17,C.tablero.z-1,1.2,8),await usaTB(/PALANCA/),await juegaMJ()]);
for(let i=0;i<6;i++)pa('final'+i,async()=>{const t=C.tablero;let m=0;for(let k=0;k<5&&!st.inmovil;k++){await viaja(t.x,.17,t.z-1.5,{s:4,r:-1,corre:false,pelea:true});m=Math.max(m,enemies.filter(e=>e.hp>0&&!e.ari&&Math.abs(e.y-st.y)<3&&Math.hypot(e.x-st.x,e.z-st.z)<9).length);}
 const roto=A().accesos.filter(c=>c.vida<=0).length;return ['cerca',m,'rotos',roto,'arr',A().arranque|0,'fase',A().fase,'golpes',TORRE.g,'ola',A().nOla,A().asc];});
return [st.x,st.y,st.z,prog.lvl,A().fase,PASOS.length];});
