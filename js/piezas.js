// Piezas 3D que se repiten: cubos redondeados, la mascota y los iconos de la ruta. Todo se construye con código, sin modelos externos.
import * as T from '../lib/three.module.min.js';
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const C = { amarillo: 0xffcf24, coral: 0xff5748, menta: 0x25cf9a, crema: 0xfff3d6, blanco: 0xffffff, tinta: 0x101a3d, cielo: 0x8fb0ff };
const mats = {};
export const mat = c => mats[c] ||= new T.MeshStandardMaterial({ color: c, roughness: .42 });
export function malla(g, m) { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; }
const geos = {};
// Caja con bordes redondeados: cada vértice de la esquina se lleva a una esfera de radio r.
function cajaRedonda(w, h, d, r, n = 3) {
  const k = [w, h, d, r].join(); if (geos[k]) return geos[k];
  const s = n * 2 + 1, g = new T.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position, q = g.attributes.normal, t = g.attributes.uv, v = V(0, 0, 0), m = .5 / s, b = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)], g = a.map(Math.sign), nx = q.getX(i), ny = q.getY(i), nz = q.getZ(i); v.set(...a.map((x, j) => x - g[j] * m)).normalize(); p.setXYZ(i, g[0] * b[0] + v.x * r, g[1] * b[1] + v.y * r, g[2] * b[2] + v.z * r); q.setXYZ(i, v.x, v.y, v.z); const x = p.getX(i) / w, y = p.getY(i) / h, z = p.getZ(i) / d; t.setXY(i, .5 + (nx ? -nx * z : ny ? x : nz * x), .5 + (ny ? -ny * z : y)); }
  g.userData.fija = true; return geos[k] = g;
}
export const cubo = (w, h, d, m, r = .12) => malla(cajaRedonda(w, h, d, r), m);
export const en = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export const grupo = (...a) => { const g = new T.Group(); g.add(...a); return g; };
export const bola = (r, m) => malla(new T.SphereGeometry(r, 24, 18), m);
export const tubo = (pts, r, m, seg = 24) => malla(new T.TubeGeometry(new T.CatmullRomCurve3(pts), seg, r, 10), m);
// Cara con texto dibujado en un lienzo
const caras = {};
export function letrero(txt, fondo = '#ff5748', color = '#fff') { const k = txt + fondo; if (caras[k]) return caras[k]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, 128, 128); x.fillStyle = color; x.font = '800 96px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 64, 72); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return caras[k] = new T.MeshStandardMaterial({ map: t, roughness: .45 }); }

// Uno, la mascota: el cubo unidad. Todo lo que se cuenta en la app está hecho de Unos.
export function uno() {
  const g = new T.Group(), A = mat(C.amarillo), K = mat(C.tinta), B = mat(C.blanco), cuerpo = cubo(3, 3, 3, A, .42); cuerpo.position.y = 2.7; g.add(cuerpo);
  const cara = new T.Group(); cara.position.set(0, 2.9, 1.5); g.add(cara); const ojos = [-.62, .62].map(x => { const o = grupo(en(bola(.42, B), 0, 0, 0), en(bola(.22, K), .03, 0, .28)); o.scale.z = .7; o.position.set(x, .3, 0); cara.add(o); return o; });
  const boca = malla(new T.TorusGeometry(.42, .1, 10, 24, Math.PI), K); boca.rotation.z = Math.PI; boca.position.set(0, -.35, .03); cara.add(boca);
  const br = s => { const b = new T.Group(); b.position.set(s * 1.45, 2.6, 0); b.add(tubo([V(0, 0, 0), V(s * .6, s > 0 ? .25 : -.25, .1), V(s * 1, s > 0 ? 1 : -.8, .25)], .17, K), en(bola(.34, A), s * 1, s > 0 ? 1.1 : -.9, .25)); g.add(b); return b; }, d = br(1), iz = br(-1);
  for (const s of [-.7, .7]) g.add(tubo([V(s, 1.3, 0), V(s, .8, 0), V(s, .25, 0)], .19, K), en(Object.assign(bola(.42, mat(C.coral))), s, .26, .22));
  g.userData.vivir = t => { const p = t % 3.4 < .13 ? .1 : 1; ojos.forEach(o => o.scale.y = p); d.rotation.z = Math.sin(t * 5) * .22; iz.rotation.z = Math.sin(t * 2.2) * .1; }; return g;
}
const barra = (x, y, w, h, m) => en(cubo(w, h, .7, m, .16), x, y, 0), rot = (o, a) => { o.rotation.z = a; return o; };
const torta = (a, b, m, r = 1.5, h = .6) => { const s = new T.Shape(); s.moveTo(0, 0); s.absarc(0, 0, r, a, b); s.lineTo(0, 0); return malla(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 32 }), m); };
const parentesis = (x, s, m) => { const p = malla(new T.TorusGeometry(1.5, .24, 12, 30, 1.9), m); p.rotation.z = (s > 0 ? 0 : Math.PI) - .95; p.position.x = x; return p; };
export const MINIS = {
  bloques: () => grupo(en(cubo(1.2, 1.2, 1.2, mat(C.amarillo)), -.65, -.6, 0), en(cubo(1.2, 1.2, 1.2, mat(C.coral)), .65, -.6, 0), en(cubo(1.2, 1.2, 1.2, mat(C.menta)), 0, .62, 0)),
  mas: () => grupo(barra(0, 0, .8, 2.7, mat(C.menta)), barra(0, 0, 2.7, .79, mat(C.menta))),
  menos: () => grupo(barra(0, 0, 2.8, .85, mat(C.coral))),
  por: () => grupo(rot(barra(0, 0, .8, 3, mat(C.amarillo)), .78), rot(barra(0, 0, .8, 2.99, mat(C.amarillo)), -.78)),
  entre: () => grupo(barra(0, 0, 2.8, .65, mat(C.coral)), en(bola(.48, mat(C.coral)), 0, 1.1, 0), en(bola(.48, mat(C.coral)), 0, -1.1, 0)),
  hielo: () => grupo(en(cubo(.9, 3, .9, mat(0xe8eeff), .4), 0, .2, 0), en(bola(.8, mat(C.coral)), 0, -1.1, 0), en(cubo(.5, 1, 1, mat(C.coral), .1), 0, -.4, 0)),
  torta: () => grupo(torta(.5 * Math.PI, 2 * Math.PI, mat(C.amarillo)), en(torta(0, .5 * Math.PI, mat(C.coral)), .25, .25, .25)),
  tortas: () => grupo(en(torta(.5 * Math.PI, 1.5 * Math.PI, mat(C.coral), 1.3), -.3, 0, 0), en(torta(-.5 * Math.PI, .17 * Math.PI, mat(C.menta), 1.3), .2, 0, 0)),
  porciento: () => grupo(rot(barra(0, 0, .5, 3.1, mat(C.tinta)), -.6), ...[[-.9, .8], [.9, -.8]].map(([x, y]) => en(malla(new T.TorusGeometry(.5, .22, 12, 26), mat(C.coral)), x, y, 0))),
  potencia: () => { const g = new T.Group(); for (let i = 0; i < 27; i++) g.add(en(cubo(.8, .8, .8, mat([C.amarillo, C.coral, C.menta][(i / 9 | 0)])), (i % 3 - 1) * .84, ((i / 9 | 0) - 1) * .84, ((i / 3 | 0) % 3 - 1) * .84)); return g; },
  orden: () => grupo(parentesis(-.2, -1, mat(C.coral)), parentesis(.2, 1, mat(C.coral)), barra(0, 0, .45, 1.5, mat(C.menta)), barra(0, 0, 1.5, .44, mat(C.menta))),
  balanza: () => grupo(barra(0, -.3, .3, 2.6, mat(C.tinta)), rot(barra(0, .9, 3.4, .28, mat(C.tinta)), .12), en(cubo(1, 1, 1, letrero('x')), -1.35, .05, 0), en(cubo(.8, .8, .8, mat(C.amarillo)), 1.35, .5, 0), barra(0, -1.5, 1.6, .35, mat(C.tinta))),
  estrella: () => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .75 : 1.65, a = Math.PI / 2 + i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } return malla(new T.ExtrudeGeometry(s, { depth: .5, bevelSize: .1, bevelThickness: .12, bevelSegments: 3 }), mat(C.amarillo)); }
};
// Silla de montar z = x² − y²: lo que se estudia en cálculo multivariado, al final del camino.
function silla() { const g = new T.PlaneGeometry(9, 9, 40, 40), p = g.attributes.position, col = [], a = new T.Color(C.coral), b = new T.Color(C.amarillo), c = new T.Color(C.menta); for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 4.5, y = p.getY(i) / 4.5, z = x * x - y * y, k = z > 0 ? b.clone().lerp(a, z) : b.clone().lerp(c, -z); p.setZ(i, z * 2.4); col.push(k.r, k.g, k.b); } g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = malla(g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .5 })); m.rotation.x = -Math.PI / 2; m.position.y = 3.2; return grupo(m); }
export const ADORNOS = [
  () => en(malla(new T.ConeGeometry(1.6, 3.2, 40), mat(C.coral)), 0, 1.6, 0), () => en(malla(new T.TorusGeometry(1.3, .5, 18, 44), mat(C.menta)), 0, 1.8, 0), () => en(bola(1.5, mat(C.crema)), 0, 1.5, 0),
  () => en(malla(new T.CylinderGeometry(1.2, 1.2, 2.6, 40), mat(C.amarillo)), 0, 1.3, 0), () => en(malla(new T.ConeGeometry(2, 2.6, 4), mat(C.menta)), 0, 1.3, 0), () => en(malla(new T.IcosahedronGeometry(1.6), mat(C.coral)), 0, 1.5, 0), silla
];
