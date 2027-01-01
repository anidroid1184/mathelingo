// El mundo: una isla de pixel art con las lecciones como lugares y Uno caminando entre ellas.
import { C, SP, UNO, sprite, caja, bloque, torta, signo } from './pixel.js';
import { semilla } from './generador.js';
const SUELO = { prado: ['#7cc566', '#68b154'], huerto: ['#4fa860', '#419552'], nieve: ['#eef4fb', '#cfdcee'], arena: ['#f0cf84', '#e0b866'], roca: ['#a99bb8', '#9485a6'] };
const ZONAS = ['prado', 'prado', 'prado', 'huerto', 'huerto', 'nieve', 'arena', 'arena', 'arena', 'roca', 'roca', 'prado', 'prado'];
const ADORNO = { prado: ['arbol', 'flor', 'flor'], huerto: ['arbol', 'arbol'], nieve: ['pino', 'pino'], arena: ['cactus', 'roca'], roca: ['roca', 'roca'] };
const signoPiedra = (t, c, s) => g => { for (let k = 3; k >= 0; k--) { signo(g, t, 2 + k, 4 - 2 + k, 6, k === 3 ? C.tinta : k ? s : c); } };
// Cada lugar se dibuja en una caja de 24 × 32 puntos, apoyado abajo
const LUGAR = {
  bloques: g => [[1, 20, C.rojo, C.rojo2], [12, 20, C.cielo, C.cielo2], [6, 9, C.ama, C.ama2]].forEach(([x, y, c, s]) => { caja(g, x - 1, y - 1, 13, 13, C.tinta); bloque(g, x, y, 11, 11, c, s); }),
  mas: signoPiedra('+', C.verde, C.verde2), menos: signoPiedra('−', C.rojo, C.rojo2), por: signoPiedra('×', C.ama, C.ama2), entre: signoPiedra('÷', C.cielo, C.cielo2), porciento: signoPiedra('%', C.verde, C.verde2),
  hielo: g => { caja(g, 8, 2, 9, 30, C.tinta); caja(g, 9, 3, 7, 28, C.blanco); caja(g, 12, 6, 2, 18, C.gris); caja(g, 12, 17, 2, 8, C.rojo); caja(g, 10, 24, 5, 6, C.rojo); [6, 10, 14, 18].forEach(y => caja(g, 15, y, 1, 1, C.tinta)); sprite(g, SP.copo, 0, 1); },
  torta: g => torta(g, 12, 19, 11, a => a < .25 ? C.noche : a % .25 < .02 ? C.ama2 : C.ama), tortas: g => { torta(g, 8, 23, 8, a => a < .5 ? C.rojo : C.papel); torta(g, 15, 10, 8, a => a < .33 ? C.verde : C.papel); },
  potencia: g => { for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) { caja(g, c * 8 - 1, 7 + f * 8, 9, 9, C.tinta); bloque(g, c * 8, 8 + f * 8, 7, 7, [C.ama, C.rojo, C.verde][f], [C.ama2, C.rojo2, C.verde2][f]); } },
  orden: g => { [['(', 0], [')', 14]].forEach(([t, x]) => { signo(g, t, x + 1, 9, 4, C.tinta); signo(g, t, x - 1, 7, 4, C.papel); }); signo(g, '+', 8, 14, 3, C.ama); }, balanza: g => sprite(g, SP.balanza, 1, 19), estrella: g => sprite(g, SP.castillo, 1, 19)
};
export function crearMapa(w, h, iconos) {
  const ancho = w > h * 1.15, cols = ancho ? 5 : 3, n = iconos.length, rows = Math.ceil(n / cols), my = 12, cw = (w - 16) / cols, ch = (h - my * 2) / rows;
  const N = iconos.map((ic, i) => { const f = i / cols | 0, k = i % cols, c = f % 2 ? cols - 1 - k : k; return { x: Math.round(8 + cw * (c + .5) + 10), y: Math.round(my + ch * (f + 1) - 9), ic, zona: ZONAS[i] }; });
  const r = semilla('isla'), red = Array.from({ length: 64 * 64 }, () => r()), ruido = (x, y, t) => { x /= t; y /= t; const a = x | 0, b = y | 0, u = x - a, v = y - b, q = (i, j) => red[(j & 63) * 64 + (i & 63)]; return (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v; };
  const seg = (p, a, b) => { const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y); return Math.hypot(p[0] - Math.max(x0, Math.min(x1, p[0])), (p[1] - Math.max(y0, Math.min(y1, p[1])))); };
  const fondo = document.createElement('canvas'); fondo.width = w; fondo.height = h; const g = fondo.getContext('2d'), tierra = new Uint8Array(w * h), R = Math.max(Math.min(cw * .62, 36), ch * .5 + 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let d = 1e9; for (let i = 0; i < n; i++) d = Math.min(d, seg([x, y + 12], N[i], N[Math.min(n - 1, i + 1)]), Math.hypot(x - N[i].x + 14, (y - N[i].y + 14))); tierra[y * w + x] = d + (ruido(x, y, 9) - .5) * 16 < R && x > 2 && y > 2 && x < w - 3 && y < h - 4 ? 1 : 0; }
  const es = (x, y) => x >= 0 && y >= 0 && x < w && y < h && tierra[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let c; if (es(x, y)) { let z = 0, d = 1e9; const vx = x + (ruido(x, y, 7) - .5) * 20, vy = y + (ruido(y + 40, x, 7) - .5) * 20; N.forEach((m, i) => { const e = Math.hypot(vx - m.x + 10, (vy - m.y + 8) * 1.2); if (e < d) { d = e; z = i; } }); const s = SUELO[N[z].zona]; c = s[ruido(x, y + 90, 5) > .6 ? 1 : 0]; if (!es(x, y + 1) || !es(x, y + 2)) c = '#8d6a45'; } else c = es(x, y - 1) || es(x, y - 2) || es(x, y - 3) ? '#5e4630' : [[1, 0], [-1, 0], [0, 1], [2, 0], [-2, 0], [0, -5], [0, 2]].some(([a, b]) => es(x + a, y + b)) ? '#bfe6f2' : ruido(x, y, 14) > .62 ? '#3f86c6' : '#3a7dbd';
    g.fillStyle = c; g.fillRect(x, y, 1, 1);
  }
  const lado = (g, a, b, c, t, pte) => { const d = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)), dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y); for (let i = 0; i <= d; i++) if (!pte || i % 8 === 4) caja(g, a.x + dx * i - (t >> 1), a.y + dy * i - (t >> 1), t, t, c); };
  // adornos lejos de los caminos y de los lugares
  const puestos = []; for (let k = 0; k < 900 && puestos.length < w * h / 1500; k++) { const x = 4 + r() * (w - 20) | 0, y = 4 + r() * (h - 18) | 0, cx = x + 5, cy = y + 10; if (!es(cx, cy + 4) || !es(x, cy) || !es(x + 10, cy)) continue; let z = 0, d = 1e9, mal = false; N.forEach((m, i) => { const e = Math.hypot(cx - m.x, cy - m.y); if (e < d) { d = e; z = i; } if (cx > m.x - 36 && cx < m.x + 15 && cy > m.y - 38 && cy < m.y + 8) mal = true; if (i && seg([cx, cy], N[i - 1], m) < 9) mal = true; }); if (mal || puestos.some(p => Math.hypot(p.x - x, p.y - y) < 11)) continue; const t = ADORNO[N[z].zona]; puestos.push({ x, y, s: SP[t[r() * t.length | 0]] }); }
  puestos.sort((a, b) => a.y + a.s.length - b.y - b.s.length).forEach(p => sprite(g, p.s, p.x, p.y));
  const caminos = document.createElement('canvas'); caminos.width = w; caminos.height = h; const k = caminos.getContext('2d');
  const luces = Array.from({ length: w * h / 420 | 0 }, () => ({ x: r() * w | 0, y: r() * h | 0, f: r() * 9 })).filter(l => !es(l.x, l.y) && !es(l.x + 5, l.y) && !es(l.x, l.y - 4));
  // el barco espera en el agua libre más amplia
  let barco = null; for (let y = 12; y < h - 14; y += 4) for (let x = 4; x < w - 18; x += 4) { let libre = true; for (let j = -2; j < 13 && libre; j += 3) for (let i = -2; i < 16; i += 3) if (es(x + i, y + j)) { libre = false; break; } if (libre && (!barco || x + y > barco.x + barco.y)) barco = { x, y }; }
  let estado = [], sel = 0, cola = [], pos = null, mira = 0;
  return {
    nodos: N, estado(e) { estado = e; k.clearRect(0, 0, w, h); for (let i = 1; i < n; i++) { const ya = e[i - 1] === 'hecho'; lado(k, N[i - 1], N[i], '#6e5137', ya ? 7 : 5, !ya); lado(k, N[i - 1], N[i], ya ? '#ffe9b0' : '#fff3cf', ya ? 5 : 3, !ya); } },
    ir(i, ya) { if (ya || !pos) { sel = i; cola = []; pos = { x: N[i].x, y: N[i].y }; } else { cola = []; const d = Math.sign(i - sel); for (let j = sel; j !== i; j += d) cola.push(j + d); if (!d) cola = []; if (!cola.length) cola = [i]; } },
    dibuja(g, t, dt) {
      g.drawImage(fondo, 0, 0); for (const l of luces) { const f = (t * .6 + l.f) % 9; if (f < 1.6) caja(g, l.x, l.y, f < .4 || f > 1.2 ? 2 : 5, 1, '#a8d8ee'); } if (barco) sprite(g, SP.barco, barco.x, barco.y + Math.round(Math.sin(t * 1.5)));
      g.drawImage(caminos, 0, 0);
      N.forEach((m, i) => { g.save(); g.translate(m.x - 32, m.y - 36); caja(g, 1, 32, 23, 2, 'rgb(29 26 47/.28)'); LUGAR[m.ic](g); g.restore(); const e = estado[i], late = e === 'ahora' && t % 1 < .5 ? 1 : 0; caja(g, m.x - 6 - late, m.y - 5 - late, 13 + late * 2, 10 + late * 2, C.tinta); caja(g, m.x - 5 - late, m.y - 4 - late, 11 + late * 2, 8 + late * 2, e === 'hecho' ? C.verde : e === 'ahora' ? C.ama : C.gris); if (e === 'hecho') sprite(g, SP.flag, m.x + 2, m.y - 13); });
      if (cola.length) { const m = N[cola[0]], v = dt * (cola.length > 2 ? 190 : 95), dx = m.x - pos.x, dy = m.y - pos.y; if (Math.abs(dx) > .1) { pos.x += Math.sign(dx) * Math.min(v, Math.abs(dx)); } else if (Math.abs(dy) > .1) pos.y += Math.sign(dy) * Math.min(v, Math.abs(dy)); if (Math.abs(dx) + Math.abs(dy) < .2) { sel = cola.shift(); } }
      const anda = cola.length, s = anda ? (t * 8 % 2 < 1 ? UNO.paso1 : UNO.paso2) : t % 3.6 < .14 ? UNO.parpadeo : UNO.normal, y = pos.y - 15 - (anda ? (t * 8 % 2 < 1 ? 1 : 0) : t % 1.2 < .6 ? 1 : 0); caja(g, pos.x - 6, pos.y - 1, 12, 2, 'rgb(29 26 47/.35)'); sprite(g, s, pos.x - 8, y);
    }
  };
}
// Portadas de los capítulos: pequeñas gráficas de lo que se aprende en cada uno
export function portada(i) {
  const W = 56, H = 34, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), fondo = ['#25224a', '#7a2f4d', '#1f6a5b', '#2f4f96', '#5b3a86', '#8a4a1f', '#1f5f7a', '#4b2f7a', '#2e5e3a', '#7a2f2f', '#24406e', '#3a3a4a'][i]; caja(g, 0, 0, W, H, fondo); for (let y = 5; y < H; y += 6) for (let x = 4; x < W; x += 6) caja(g, x, y, 1, 1, 'rgb(255 255 255/.22)');
  const curva = (f, col, t = 2) => { let a = null; for (let x = 2; x < W - 2; x++) { const y = Math.round(f(x)); if (y > 0 && y < H - 1) { const d = a === null ? 1 : Math.min(9, Math.abs(y - a)); caja(g, x, a !== null && a < y ? y - d + 1 : y, 1, Math.max(t, d), col); } a = y; } }, ejes = () => { caja(g, 6, 3, 1, 28, C.blanco); caja(g, 3, 28, 50, 1, C.blanco); };
  [() => [[10, 19, C.rojo, C.rojo2], [22, 19, C.verde, C.verde2], [34, 19, C.cielo, C.cielo2], [16, 7, C.ama, C.ama2], [28, 7, C.rojo, C.rojo2]].forEach(a => bloque(g, a[0], a[1], 11, 11, a[2], a[3])),
    () => { caja(g, 9, 8, 18, 18, C.tinta); bloque(g, 10, 9, 16, 16, C.rojo, C.rojo2); signo(g, '×', 14, 10, 3, C.blanco); caja(g, 31, 14, 8, 2, C.blanco); caja(g, 31, 19, 8, 2, C.blanco); [0, 1, 2].forEach(k => bloque(g, 43, 6 + k * 8, 7, 7, C.ama, C.ama2)); },
    () => { for (let y = 0; y < 22; y++) caja(g, 10, 6 + y, 1 + y * 1.5, 1, y % 22 ? C.ama : C.ama2); caja(g, 10, 24, 4, 1, C.tinta); caja(g, 13, 24, 1, 4, C.tinta); torta(g, 44, 14, 8, () => C.cielo); },
    () => { ejes(); [4, 9, 16, 21, 15, 8, 3].forEach((h, k) => caja(g, 10 + k * 6, 28 - h, 5, h, k === 3 ? C.ama : C.cielo)); }, () => { caja(g, 2, 17, 52, 1, C.blanco); curva(x => 16 - 11 * Math.sin(x / 7.5), C.ama); curva(x => 16 - 11 * Math.cos(x / 7.5), C.rojo, 1); },
    () => { ejes(); curva(x => 27 - ((x - 6) / 9.6) ** 2, C.ama); curva(x => 27 - ((30 - 6) / 9.6) ** 2 - (x - 30) * .52, C.rojo, 1); caja(g, 29, 19, 4, 4, C.blanco); },
    () => { ejes(); const f = x => 14 - 7 * Math.sin((x - 6) / 8); for (let x = 12; x < 44; x++) caja(g, x, f(x), 1, 28 - f(x), x % 4 ? '#3f97b5' : '#57b4d1'); curva(f, C.ama); }, () => { for (let a = 0; a < 21; a += .05) caja(g, 28 + a * .75 * Math.cos(a), 17 + a * .7 * Math.sin(a), 2, 2, a > 14 ? C.ama : a > 7 ? C.rojo : C.verde); },
    () => { caja(g, 12, 5, 2, 24, C.blanco); caja(g, 12, 5, 5, 2, C.blanco); caja(g, 12, 27, 5, 2, C.blanco); caja(g, 42, 5, 2, 24, C.blanco); caja(g, 39, 5, 5, 2, C.blanco); caja(g, 39, 27, 5, 2, C.blanco); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) bloque(g, 18 + x * 7, 8 + y * 7, 6, 6, x === y ? C.ama : C.verde, x === y ? C.ama2 : C.verde2); },
    () => { for (let k = -5; k <= 5; k++) { for (let t = -5; t <= 5; t += .1) { const u = k / 5, v = t / 5, p = (x, y, c) => caja(g, 28 + (x - y) * 15, 17 + (x + y) * 7 - (x * x - y * y) * 8, 1, 1, c); p(u, v, u * u - v * v > 0 ? C.ama : C.verde); p(v, u, v * v - u * u > 0 ? C.rojo : C.cielo); } } },
    () => { for (let y = 4; y < 33; y += 6) for (let x = 5; x < 54; x += 6) { const m = Math.cos((x - 4) / 9), d = Math.hypot(1, m); for (let t = -2; t <= 2; t++) caja(g, x + t / d, y - t * m / d, 1, 1, C.cielo); } curva(x => 17 - 9 * Math.sin((x - 4) / 9), C.ama); },
    () => { curva(x => (x - 4) % 24 < 12 ? 8 : 25, '#8d8da6', 1); curva(x => 17 - 10.500 * (Math.sin((x - 4) * Math.PI / 12) + Math.sin((x - 4) * Math.PI / 4) / 3 + Math.sin((x - 4) * 5 * Math.PI / 12) / 5), C.ama); }][i]();
  return c.toDataURL();
}
