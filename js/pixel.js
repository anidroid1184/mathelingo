// Dibujo en pixel art: paleta, sprites escritos como texto y figuras hechas punto por punto.
export const C = { tinta: '#1d1a2f', noche: '#25224a', punto: '#3a3670', papel: '#fffaf0', ama: '#ffc83a', ama2: '#d98e1f', rojo: '#ee5a48', rojo2: '#b23240', verde: '#4cc07a', verde2: '#25855c', cielo: '#7fb4f0', cielo2: '#4b76c8', gris: '#b9bdd0', gris2: '#7f84a3', blanco: '#ffffff' };
const COL = { k: C.tinta, y: C.ama, o: C.ama2, r: C.rojo, R: C.rojo2, g: C.verde, G: C.verde2, b: C.cielo, B: C.cielo2, w: C.blanco, s: C.gris, S: C.gris2, n: '#8a5a35', N: '#5f3b25' };
const filas = t => t.trim().split('\n').map(f => f.trim());
// Uno, la mascota: el cubo unidad
const cabeza = (ojos, boca) => `
..kkkkkkkkkkkk..
.kyyyyyyyyyyyyk.
.kywwyyyyyyyyok.
.kyyyyyyyyyyyok.
${ojos}
.kyyyyyyyyyyyok.
${boca}
.kyyyyyyyyyyyok.
.koooooooooooo k.
..kkkkkkkkkkkk..`.replace(/ /g, '');
const OJOS = '.kyykkyyyykkyok.\n.kyykkyyyykkyok.', CERRADOS = '.kyyyyyyyyyyyok.\n.kyykkyyyykkyok.', FELIZ = '.kyykkyyyykkyok.\n.kykyykyykyykok.', RISA = '.kyyykyyyykyyok.\n.kyyyykkkkyyyok.', SERIO = '.kyyyyykkyyyyok.\n.kyyyykyykyyyok.', GRITO = '.kyyykkkkkkyyok.\n.kyyyykrrkyyyok.';
const P1 = '\n...kk......kk...\n...krk.....krk..', P2 = '\n...krk....kk....\n..........krk...', P3 = '\n....kk.....krk..\n....krk.........';
export const UNO = { normal: filas(cabeza(OJOS, RISA) + P1), parpadeo: filas(cabeza(CERRADOS, RISA) + P1), paso1: filas(cabeza(OJOS, RISA) + P2), paso2: filas(cabeza(OJOS, RISA) + P3), feliz: filas(cabeza(FELIZ, GRITO) + P1), triste: filas(cabeza(OJOS, SERIO) + P1) };
const S = {
  arbol: '...kkkk...\n..kggggk..\n.kgwggggk.\nkgggggGggk\nkggggGGggk\nkgGggggGGk\n.kGGggGGk.\n..kkkkkk..\n....nN....\n....nN....', pino: '....kk....\n...kwwk...\n..kwwwwk..\n...kggk...\n..kwwggk..\n.kwwgggGk.\n..kggGGk..\n.kwggggGk.\nkwgggGGGGk\n.kkknNkkk.\n....nN....',
  cactus: '...kk....\n..kggk...\n..kgGk.k.\nk.kgGkkgk\ngkkgGkgGk\nkggggggk.\n.kkkgGk..\n..kgGk...\n..kgGk...', roca: '...kkk...\n..kswsk..\n.ksssSSk.\nkssSsSSSk\nkSSSSSSSk\n.kkkkkkk.', flor: '.r.\nryr\n.r.\n.g.', barco: '......k......\n......kw.....\n......kww....\n......kwww...\n......kwwww..\n......krrrrr.\n......k......\nknnnnnnnnnnnk\n.knnnnnnnnNk.\n..kkkkkkkkk..',
  flag: 'kggg\nkggggg\nkggg\nk\nk\nk', castillo: '.........kR..........\n.........kRRR........\n.........kR..........\nk.k.k...kkk...k.k.k..\nksksk..ksssk..ksksk..\nksssk.ksssssk.ksssk..\nkskSkkksskSskkkskSk..\nkssSksskskSksskssSk..\nkssSkssssssSsskssSk..\nkssSksssNNsSsskssSk..\nkssSkssNnnNSsskssSk..\nkssSkssNnnNSsskssSk..\nkkkkkkkkkkkkkkkkkkk..',
  balanza: '..........k..........\n.kkkkkkkkkwkkkkkkkkk.\n..k.k.....w.....k.k..\n..k.k.....w.....k.k..\n.k.r.k....w....k.y.k.\n.krrrk....w....kyyyk.\nkkkkkkk...w...kkkkkkk\n.kwwwk....w....kwwwk.\n..........w..........\n.......kkkwkkk.......\n......kooooooook.....\n......kkkkkkkkkk.....', copo: '....w....\n.w..w..w.\n..w.w.w..\n...www...\nwwwwwwwww\n...www...\n..w.w.w..\n.w..w..w.\n....w....'
};
export const SP = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, filas(v)]));
// Dibuja un sprite con la esquina en x, y. 'm' lo agranda en puntos enteros.
export function sprite(g, s, x, y, m = 1) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < s.length; j++) for (let i = 0; i < s[j].length; i++) { const c = COL[s[j][i]]; if (c) { g.fillStyle = c; g.fillRect(x + i * m, y + j * m, m, m); } } }
// El mismo sprite como SVG, para usarlo dentro de la página
export const svg = (s, cls = '') => `<svg class="px ${cls}" viewBox="0 0 ${s[0].length} ${s.length}" shape-rendering="crispEdges" aria-hidden="true">${s.map((f, j) => [...f.matchAll(/([a-zA-Z])\1*/g)].map(m => `<path fill="${COL[m[1]]}" d="M${m.index} ${j}h${m[0].length}v1h-${m[0].length}z"/>`).join('')).join('')}</svg>`;
export const caja = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
// Cubito con luz arriba a la izquierda y sombra abajo a la derecha
export function bloque(g, x, y, w, h, c, s, luz = true) { x = Math.round(x); y = Math.round(y); caja(g, x, y, w, h, s); caja(g, x, y, w - 1, h - 1, c); if (luz && w > 5 && h > 5) { caja(g, x + 1, y + 1, 2, 1, '#fff'); caja(g, x + 1, y + 2, 1, 1, '#fff'); } }
export function linea(g, x0, y0, x1, y1, c, t = 1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); g.fillStyle = c; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t); }
// Torta de radio r: color(ángulo de 0 a 1 desde arriba, en sentido del reloj) decide cada punto
export function torta(g, cx, cy, r, color) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + .3) continue; g.fillStyle = d > r - 1.2 ? C.tinta : color((Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1, d); g.fillRect(cx + x, cy + y, 1, 1); } }
// Números y signos de 3 × 5 puntos
const T = { 0: '757', x: '', '+': ['...', '.1.', '111', '.1.', '...'], '−': ['...', '...', '111', '...', '...'], '×': ['...', '1.1', '.1.', '1.1', '...'], '÷': ['.1.', '...', '111', '...', '.1.'], '%': ['1.1', '..1', '.1.', '1..', '1.1'], '(': ['.1.', '1..', '1..', '1..', '.1.'], ')': ['.1.', '..1', '..1', '..1', '.1.'] }; T.x = T['×']; delete T[0];
export function signo(g, t, x, y, m, c) { T[t].forEach((f, j) => [...f].forEach((p, i) => p === '1' && caja(g, x + i * m, y + j * m, m, m, c))); }
