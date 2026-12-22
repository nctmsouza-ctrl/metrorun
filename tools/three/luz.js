// Cuentas de luz en espacio lineal. Los colores del juego (código, vértices y fotos) se siguen escribiendo como se ven en pantalla (sRGB):
// el sombreado los pasa a luz real justo antes de alumbrar, suma y mezcla en lineal, y js/core/postproceso.js los devuelve a pantalla.
// Las fuerzas de las luces también se escriben como siempre: "1" deja un color tal como se escribió.
export const LUZ = { relleno: 1, sol: 1, punto: 1, foco: 1 }; // cuánto de la luz pareja, del sol o la luna, de ampolletas y fuegos, y de haces (linterna); se cambian en CONFIG.mundo.luzLineal

const lin = v => v <= 0.04045 ? Math.max(0, v) / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const canal = (c, f) => { c.r = f(c.r, 0); c.g = f(c.g, 1); c.b = f(c.b, 2); };
// s: el estado de luces de Three ya sumado. Cada luz queda con la fuerza que, sobre la luz pareja del lugar, deja la misma claridad que antes en lo que le da de frente
export function luzLineal(s, nHemi, nDir, nPunto, nFoco) {
  const A = s.ambient, B = [A[0], A[1], A[2]], M = [...B]; // M: luz pareja con el promedio de cielo y suelo
  for (let i = 0; i < nHemi; i++) { const h = s.hemi[i];
    canal(h.skyColor, (v, k) => { M[k] += v / 2; return (lin(B[k] + v) - lin(B[k])) * LUZ.relleno; });
    canal(h.groundColor, (v, k) => { M[k] += v / 2; return (lin(B[k] + v) - lin(B[k])) * LUZ.relleno; }); }
  for (let k = 0; k < 3; k++) A[k] = lin(B[k]) * LUZ.relleno;
  const sobre = q => (v, k) => (lin(M[k] + v) - lin(M[k])) * q;
  for (let i = 0; i < nDir; i++) canal(s.directional[i].color, sobre(LUZ.sol));
  for (let i = 0; i < nPunto; i++) canal(s.point[i].color, sobre(LUZ.punto));
  for (let i = 0; i < nFoco; i++) canal(s.spot[i].color, sobre(LUZ.foco));
}

// cvLin: de color de pantalla a luz · cvGam: al revés · cvAlfa: la transparencia que, mezclando en lineal, tapa lo mismo que se ve al mezclar colores de pantalla (a: opacidad, c: color de lo que tapa)
export const GLSL = `vec3 cvLin(vec3 c){c=max(c,0.);return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}
vec3 cvGam(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));}
float cvAlfa(float a,vec3 c){a=clamp(a,0.,1.);return mix(1.-pow(1.-a,2.2),pow(a,2.2),clamp(dot(c,vec3(.3,.59,.11)),0.,1.));}
`;
