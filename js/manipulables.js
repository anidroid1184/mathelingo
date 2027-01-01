// Una escena por idea. Cada una recibe el estado (números) y mueve sus piezas hasta mostrarlo.
// Devuelven: centro y mitad (lo que debe caber en cámara), poner(estado) y, si se animan solas, pulso(dt, t).
import * as T from '../lib/three.module.min.js';
import { C, mat, malla, cubo, en, grupo, bola, letrero, uno } from './piezas.js';
const fmt = n => String(n).replace('-', '−');

// Bloques de base diez: unidades, decenas y centenas
function bloques({ raiz, marca, mover, V }) {
  const hacer = (n, f) => Array.from({ length: n }, () => { const x = f(); x.visible = false; x.scale.setScalar(.0001); raiz.add(x); return x; }), fila = (n, m) => { const g = new T.Group(); for (let i = 0; i < n; i++) g.add(en(cubo(.98, .98, .98, m, .1), 0, 0, (i - (n - 1) / 2))); return g; };
  const U = hacer(10, () => cubo(.98, .98, .98, mat(C.amarillo), .1)), D = hacer(10, () => fila(10, mat(C.menta))), c = hacer(9, () => { const g = new T.Group(), b = cubo(9.98, .98, 9.98, mat(C.coral), .1), l = new T.GridHelper(10, 10, 0xffffff, 0xffffff); l.material.transparent = true; l.material.opacity = .55; l.position.y = .5; g.add(b, l); return g; });
  const m = [marca(V(-9.5, 0, 7), '', 'gr'), marca(V(3.2, 0, 7), '', 'gr'), marca(V(11.5, 0, 7), '', 'gr')];
  return { centro: V(0, .6, .8), mitad: V(14.6, 1.6, 6.4), th: 0, ph: .62, poner(s, ya) {
    U.forEach((x, i) => mover(x, V(11.5, .5, 4.5 - i), { s: i < s.u ? 1 : 0, ya })); D.forEach((x, i) => mover(x, V(-1.6 + i * 1.12, .5, 0), { s: i < s.d ? 1 : 0, ya })); c.forEach((x, i) => mover(x, V(-9.5 + i * .12, .5 + i, 0), { s: i < s.c ? 1 : 0, ya }));
    m[0].set(`<b>${s.c}</b>${s.c === 1 ? 'centena' : 'centenas'}`); m[1].set(`<b>${s.d}</b>${s.d === 1 ? 'decena' : 'decenas'}`); m[2].set(`<b>${s.u}</b>${s.u === 1 ? 'unidad' : 'unidades'}`); } };
}
// Recta numérica: Uno salta de número en número
function recta({ raiz, marca, mover, quieto, V }, { min, max, cada = 1 }) {
  const mid = (min + max) / 2, X = n => n - mid, L = max - min; raiz.add(en(cubo(L + 2, .4, 2.2, mat(C.crema), .18), 0, .2, 0));
  for (let n = min; n <= max; n++) { const g = n % 5 === 0; raiz.add(en(cubo(g ? .16 : .09, .1, g ? 1.9 : 1.1, mat(n === 0 ? C.coral : C.tinta), .03), X(n), .42, g ? 0 : .4)); if (n % cada === 0) marca(V(X(n), .2, 2), fmt(n), n === 0 ? 'num cero' : 'num'); }
  const U = uno(); U.scale.setScalar(.62); raiz.add(U); let x = null, meta = 0, a = 0, k = 1, cola = [], arcos = [];
  const arco = (p, q) => { const d = Math.abs(q - p), c = new T.QuadraticBezierCurve3(V(X(p), .5, -.5), V((X(p) + X(q)) / 2, 1.4 + d * 1.4, -.5), V(X(q), .5, -.5)); const t = malla(new T.TubeGeometry(c, 20, .1, 8), mat(q > p ? C.menta : C.coral)); raiz.add(t); arcos.push(t); while (arcos.length > 14) { const v = arcos.shift(); raiz.remove(v); v.geometry.dispose(); } };
  const aqui = marca(V(0, 0, 0), '', 'aqui');
  return { centro: V(0, 1.5, 0), mitad: V(L / 2 + 1.2, 2, 2), th: 0, ph: 1.12, poner(s, ya) { if (ya || quieto) { x = a = meta = s.x; cola = []; k = 1; } else { const d = Math.sign(s.x - meta); for (let n = meta; n !== s.x; n += d) cola.push(n + d); meta = s.x; } aqui.set(fmt(s.x)); },
    pulso(dt, t) { U.userData.vivir(t); if (k >= 1 && cola.length) { a = x; x = cola.shift(); k = 0; arco(a, x); } k = Math.min(1, k + dt * (cola.length > 3 ? 7 : 3.6)); const e = k * k * (3 - 2 * k), px = X(a) + (X(x) - X(a)) * e; U.position.set(px, .42 + Math.sin(Math.PI * k) * 1.3, 0); U.rotation.y += ((k < 1 ? Math.sign(x - a) * .9 : 0) - U.rotation.y) * Math.min(1, dt * 9); aqui.pos.set(px, U.position.y + 3.7, 0); } };
}
// Arreglo de filas por columnas; k es dónde se parte en dos grupos
function arreglo({ raiz, marca, mover, V }, { mf = 6, mc = 8 }) {
  const P = []; for (let i = 0; i < mf * mc; i++) { const a = cubo(.94, .94, .94, mat(C.amarillo)), b = cubo(.94, .94, .94, mat(C.menta)), g = grupo(a, b); g.userData.dos = [a, b]; g.visible = false; g.scale.setScalar(.0001); raiz.add(g); P.push(g); }
  const F = marca(V(0, 0, 0), '', 'gr'), K = marca(V(0, 0, 0), '', 'gr'), Q = marca(V(0, 0, 0), '', 'gr verde');
  return { centro: V(0, .3, .4), mitad: V(mc / 2 + 1.6, .6, mf / 2 + 1.5), th: .2, ph: .6, poner(s, ya) {
    const k = s.k && s.k < s.c ? s.k : 0, h = k ? 1 : 0, x = c => c - (s.c - 1 + h) / 2 + (k && c >= k ? h : 0), z = f => f - (s.f - 1) / 2;
    P.forEach((p, i) => { const f = i / mc | 0, c = i % mc, si = f < s.f && c < s.c, v = k && c >= k; p.userData.dos[0].visible = !v; p.userData.dos[1].visible = !!v; mover(p, V(x(c), .47, z(f)), { s: si ? 1 : 0, ya, d: ya ? 0 : (f + c) * .012 }); });
    F.pos.set(x(0) - 1.3, .4, 0); F.set(`<b>${s.f}</b>`); const a = k || s.c; K.pos.set((x(0) + x(a - 1)) / 2, .2, s.f / 2 + .8); K.set(`<b>${a}</b>`); Q.ver(!!k); if (k) { Q.pos.set((x(k) + x(s.c - 1)) / 2, .2, s.f / 2 + .8); Q.set(`<b>${s.c - k}</b>`); } } };
}
// Repartir n bolas en g cajas; lo que sobra queda adelante
function reparto({ raiz, marca, mover, V }, { mn = 30, mg = 6 }) {
  const B = Array.from({ length: mn }, () => { const b = bola(.46, mat(C.amarillo)); b.visible = false; b.scale.setScalar(.0001); raiz.add(b); return b; }), rojo = mat(C.coral), am = mat(C.amarillo);
  const J = Array.from({ length: mg }, () => { const w = mat(C.blanco), g = grupo(en(cubo(3.4, .3, 3.4, w), 0, .15, 0), en(cubo(3.4, 1, .25, w, .1), 0, .5, 1.6), en(cubo(3.4, 1, .25, w, .1), 0, .5, -1.6), en(cubo(.25, 1, 3.4, w, .1), 1.6, .5, 0), en(cubo(.25, 1, 3.4, w, .1), -1.6, .5, 0)); g.visible = false; g.scale.setScalar(.0001); raiz.add(g); return { g, m: marca(V(0, 0, 0), '', 'num') }; }), S = marca(V(0, 0, 0), '', 'gr');
  const col = Math.min(mg, 3), pos = (j, g) => { const f = j / col | 0, en = Math.min(col, g - f * col); return [(j % col - (en - 1) / 2) * 4, f * 5 - (g > col ? 4.6 : 2)]; };
  return { centro: V(0, .6, .6), mitad: V(6.4, 1.2, 6.4), th: .1, ph: .7, poner(s, ya) {
    const q = Math.floor(s.n / s.g), r = s.n % s.g; J.forEach((j, i) => { const [x, z] = pos(i, s.g); j.m.ver(i < s.g); j.m.set(String(q)); j.m.pos.set(x, .1, z + 2.1); mover(j.g, V(x, 0, z), { s: i < s.g ? 1 : 0, ya }); });
    B.forEach((b, i) => { const si = i < s.n, da = i < q * s.g; let p; if (da || !si) { const [x, z] = pos(i % s.g, s.g), e = (i / s.g | 0); p = V(x + (e % 3 - 1) * .96, .78 + (e / 9 | 0) * .9, z + ((e / 3 | 0) % 3 - 1) * .96); } else p = V((i - q * s.g - (r - 1) / 2) * 1.15, .46, 6); b.material = si && !da ? rojo : am; mover(b, p, { s: si ? 1 : 0, ya, d: ya ? 0 : i * .02 }); });
    S.ver(r > 0); S.pos.set(0, 1.5, 6.3); S.set(`sobran <b>${r}</b>`); } };
}
// Fichas de +1 y −1. z: cuántos pares ya se anularon
function fichas({ raiz, mover, V }, { m = 8 }) {
  const ficha = (t, f, c) => { const d = malla(new T.CylinderGeometry(.62, .62, .34, 36), [mat(f), letrero(t, c), mat(f)]); d.rotation.y = Math.PI / 2; const g = grupo(d); g.visible = false; g.scale.setScalar(.0001); raiz.add(g); return g; };
  const P = Array.from({ length: m }, () => ficha('+', C.menta, '#12966d')), N = Array.from({ length: m }, () => ficha('−', C.coral, '#d93a2c')), x = i => (i - (m - 1) / 2) * 1.5;
  raiz.add(en(cubo(m * 1.5 + .6, .3, 4, mat(C.crema), .14), 0, .15, 0));
  return { centro: V(0, .6, 0), mitad: V(m * .75 + .5, .9, 2.2), th: 0, ph: .5, poner(s, ya) { P.forEach((g, i) => mover(g, i < s.z ? V(x(i), 2.6, 0) : V(x(i), .48, -.95), { s: i < s.p && i >= s.z ? 1 : 0, ya, d: ya ? 0 : i < s.z ? i * .1 : 0 })); N.forEach((g, i) => mover(g, i < s.z ? V(x(i), 2.6, 0) : V(x(i), .48, .95), { s: i < s.n && i >= s.z ? 1 : 0, ya, d: ya ? 0 : i < s.z ? i * .1 : 0 })); } };
}
const sector = (a, b, r, h, m, sep = 0) => { const s = new T.Shape(), d = (a + b) / 2, q = b - a > 6.2; if (q) s.absarc(0, 0, r, 0, Math.PI * 2); else { s.moveTo(0, 0); s.absarc(0, 0, r, a, b); s.lineTo(0, 0); } const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .04, bevelThickness: .05, bevelSegments: 2, curveSegments: Math.max(6, Math.ceil((b - a) * 12)) }); g.rotateX(-Math.PI / 2); const x = malla(g, m); if (!q) x.position.set(Math.cos(d) * sep, 0, -Math.sin(d) * sep); return x; };
// Tortas: a de b partes. Con c y d aparece una segunda torta para comparar.
function torta({ raiz, marca, V }, e0) {
  const dos = e0.c !== undefined, varias = e0.w || 1, n = dos ? 2 : varias, R = 3, X = i => (i - (n - 1) / 2) * 7.2, G = Array.from({ length: n }, (_, i) => { raiz.add(en(malla(new T.CylinderGeometry(R + .35, R + .35, .2, 64), mat(C.blanco)), X(i), .1, 0)); const g = en(new T.Group(), X(i), .25, 0); raiz.add(g); return g; }), M = dos ? [0, 1].map(i => marca(V(X(i), .1, R + .9), '', 'gr')) : []; let clave = '';
  const llenar = (g, a, b, c) => { while (g.children.length) { const x = g.children[0]; x.geometry.dispose(); g.remove(x); } for (let i = 0; i < b; i++) { const t = 2 * Math.PI / b, si = i < a, x = sector(Math.PI / 2 - (i + 1) * t, Math.PI / 2 - i * t, R, si ? .8 : .25, mat(si ? c : C.cielo), b > 1 ? .07 : 0); x.userData.y = si ? .18 : 0; x.position.y = x.userData.y + (si ? .5 : 0); g.add(x); } };
  return { centro: V(0, .5, .3), mitad: V(n * 3.6, .6, 3.9), th: 0, ph: .6, poner(s) { const k = [s.a, s.b, s.c, s.d].join(); if (k === clave) return; clave = k; if (dos) { llenar(G[0], s.a, s.b, C.coral); llenar(G[1], s.c, s.d, C.amarillo); M[0].set(`<b>${s.a}/${s.b}</b>`); M[1].set(`<b>${s.c}/${s.d}</b>`); } else G.forEach((g, i) => llenar(g, Math.max(0, Math.min(s.b, s.a - i * s.b)), s.b, C.coral)); },
    pulso(dt) { for (const g of G) for (const x of g.children) x.position.y += (x.userData.y - x.position.y) * Math.min(1, dt * 7); } };
}
// Dos fracciones de la misma torta y n cortes iguales encima
function cortes({ raiz, marca, V }, { p, q }) {
  const R = 3.2, t = 2 * Math.PI, A = p[0] / p[1], B = q[0] / q[1], i0 = Math.PI / 2; raiz.add(en(malla(new T.CylinderGeometry(R + .35, R + .35, .2, 64), mat(C.blanco)), 0, .1, 0), en(sector(0, t, R, .2, mat(C.cielo)), 0, .25, 0), en(sector(i0 - A * t, i0, R, .5, mat(C.coral)), 0, .3, 0), en(sector(i0 - (A + B) * t, i0 - A * t, R, .5, mat(C.amarillo)), 0, .3, 0));
  const lado = (a, txt) => marca(V(Math.cos(a) * (R + 1.1), .5, -Math.sin(a) * (R + 1.1)), txt, 'gr'); lado(i0 - A * Math.PI, `<b>${p.join('/')}</b>`); lado(i0 - (2 * A + B) * Math.PI, `<b>${q.join('/')}</b>`);
  const L = Array.from({ length: 12 }, () => { const b = en(cubo(R, .16, .12, mat(C.tinta), .04), R / 2, 0, 0), g = en(grupo(b), 0, .95, 0); raiz.add(g); return g; }); 
  return { centro: V(0, .4, 0), mitad: V(4.7, .7, 4.2), th: 0, ph: .45, poner(s, ya) { L.forEach((g, i) => { g.visible = s.n > 1 && i < s.n; g.userData.a = i0 - i * t / s.n; if (ya) g.rotation.y = g.userData.a; }); }, pulso(dt) { L.forEach(g => { g.rotation.y += (g.userData.a - g.rotation.y) * Math.min(1, dt * 10); }); } };
}
// Placa de cien cuadritos
function cien({ raiz, mover, V }) {
  const P = Array.from({ length: 100 }, (_, i) => { const a = cubo(.9, .5, .9, mat(C.cielo), .1), b = cubo(.9, .9, .9, mat(C.amarillo), .1), g = grupo(a, b); g.userData.dos = [a, b]; g.position.set(i % 10 - 4.5, .3, (i / 10 | 0) - 4.5); raiz.add(g); return g; }); raiz.add(en(cubo(10.6, .2, 10.6, mat(C.blanco), .09), 0, 0, 0));
  return { centro: V(0, .3, 0), mitad: V(5.3, .7, 5.3), th: .25, ph: .65, poner(s, ya) { P.forEach((g, i) => { const si = i < s.n; g.userData.dos[0].visible = !si; g.userData.dos[1].visible = si; mover(g, V(i % 10 - 4.5, si ? .6 : .3, (i / 10 | 0) - 4.5), { ya }); }); } };
}
// n cubos en línea, en cuadrado o en cubo
function potencia({ raiz, mover, V }, { mn = 5, md = 3 }) {
  const P = Array.from({ length: mn ** md }, (_, i) => { const x = cubo(.95, .95, .95, mat([C.amarillo, C.coral, C.menta, C.crema, C.cielo][(i / mn / mn | 0) % 5])); x.visible = false; x.scale.setScalar(.0001); raiz.add(x); return x; });
  return { centro: V(0, md > 2 ? mn / 2 - .5 : .4, 0), mitad: V(mn / 2 + .8, md > 2 ? mn / 2 : .6, mn / 2 + .8), th: .55, ph: md > 2 ? 1 : .6, poner(s, ya) { P.forEach((x, i) => { const a = i % mn, b = (i / mn | 0) % mn, c = i / mn / mn | 0, m = (s.n - 1) / 2; mover(x, V(a - m, .5 + c, b - m), { s: a < s.n && b < (s.d > 1 ? s.n : 1) && c < (s.d > 2 ? s.n : 1) ? 1 : 0, ya, d: ya ? 0 : b * .05 + c * .12 }); }); } };
}
// Balanza: izq y der son [cajas, unidades]; x es lo que esconde cada caja
function balanza({ raiz, marca, mover, V }, { x: oculto }) {
  const K = mat(C.tinta), B = mat(C.blanco), A = 5.2, alto = 6.2; raiz.add(en(cubo(5, .5, 2.6, K, .2), 0, .25, 0), en(cubo(.5, alto, .5, K, .15), 0, alto / 2, 0)); const viga = en(grupo(cubo(A * 2 + .6, .36, .5, B, .15), en(bola(.45, mat(C.coral)), 0, 0, .1)), 0, alto, 0); raiz.add(viga);
  const plato = s => { const g = new T.Group(); g.add(en(malla(new T.CylinderGeometry(3.1, 2.7, .35, 48), B), 0, 0, 0)); for (const a of [.5, 2.6, 4.7]) { const r = V(Math.cos(a) * 2.9, .1, Math.sin(a) * 2.9); g.add(malla(new T.TubeGeometry(new T.LineCurve3(r, V(0, 4.2, 0)), 1, .05, 6), K)); } raiz.add(g); const caja = () => { const c = cubo(1.5, 1.5, 1.5, letrero('x'), .14); c.visible = false; c.scale.setScalar(.0001); g.add(c); return c; }, u = () => { const c = cubo(.8, .8, .8, mat(C.amarillo)); c.visible = false; c.scale.setScalar(.0001); g.add(c); return c; }; return { g, s, X: Array.from({ length: 4 }, caja), U: Array.from({ length: 24 }, u) }; }, P = [plato(-1), plato(1)];
  let ang = 0, meta = 0; const sitio = i => V((i % 4 - 1.5) * .88, .6 + (i / 8 | 0) * .84, ((i / 4 | 0) % 2) * .88 + .35);
  return { centro: V(0, 3.6, 0), mitad: V(8.4, 3.5, 2), th: .1, ph: 1.28, poner(s, ya) { const L = s.izq, D = s.der, d = (L[0] - D[0]) * oculto + L[1] - D[1]; meta = Math.max(-.24, Math.min(.24, d * .06)); if (ya) ang = meta; [L, D].forEach(([nx, nu], j) => { P[j].X.forEach((c, i) => mover(c, V((i - (nx - 1) / 2) * 1.55, .95, nu ? -.95 : 0), { s: i < nx ? 1 : 0, ya })); P[j].U.forEach((c, i) => { const p = sitio(i); if (!nx) p.z -= .8; mover(c, p, { s: i < nu ? 1 : 0, ya, d: ya ? 0 : i * .01 }); }); }); },
    pulso(dt) { ang += (meta - ang) * Math.min(1, dt * 4); viga.rotation.z = ang; for (const p of P) p.g.position.set(p.s * A * Math.cos(ang), alto - 4.2 + p.s * A * Math.sin(ang), 0); } };
}
export const ESCENAS = { bloques, recta, arreglo, reparto, fichas, torta, cortes, cien, potencia, balanza };
