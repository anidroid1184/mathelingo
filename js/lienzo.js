// El lienzo de puntos grandes: elige cuánto mide cada punto según la pantalla y dibuja el mapa o la escena de la lección.
import { C, caja } from './pixel.js';
import { ESCENAS } from './escenas.js';
import { crearMapa } from './mapa.js';
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
export function crearLienzo(canvas, marcasEl, alMedir) {
  const g = canvas.getContext('2d'); let W = 0, H = 0, k = 1, ox = 0, oy = 0, esc = null, mapa = null, datos = null, vivo = false, antes = 0, marcas = [];
  const dpr = () => devicePixelRatio || 1;
  function marca(x, y, html = '', cls = '') { const e = document.createElement('span'); e.className = 'marca ' + cls; e.innerHTML = html; marcasEl.append(e); const m = { x, y, e, set(t) { if (e.innerHTML !== t) e.innerHTML = t; }, ver(v) { e.hidden = !v; }, mover(x, y) { m.x = x; m.y = y; } }; marcas.push(m); return m; }
  function medir(fuerza) { // el punto siempre mide un número entero de pixeles de la pantalla
    const c = canvas.parentElement, cw = c.clientWidth * dpr(), ch = c.clientHeight * dpr(); if (!cw || !ch || (!fuerza && cw === W && ch === H)) return false; W = cw; H = ch;
    if (esc) k = Math.max(1, Math.floor(Math.min(cw / (esc.w + 8), ch / (esc.h + 6), 6 * dpr()))); else { const a = cw > ch * 1.15; k = Math.max(1, Math.floor(a ? Math.min(cw / 270, ch / 170) : Math.min(cw / 180, ch / 205))); }
    canvas.width = Math.ceil(cw / k); canvas.height = Math.ceil(ch / k); canvas.style.width = canvas.width * k / dpr() + 'px'; canvas.style.height = canvas.height * k / dpr() + 'px'; g.imageSmoothingEnabled = false;
    if (esc) { ox = Math.round((canvas.width - esc.w) / 2); oy = Math.round((canvas.height - esc.h) / 2); } else if (datos) { const w = Math.floor(cw / k), h = Math.floor(ch / k); mapa = crearMapa(w, h, datos.iconos); mapa.estado(datos.estado); mapa.ir(datos.sel, true); alMedir(mapa.nodos.map(n => [n.x * k / dpr(), n.y * k / dpr(), k / dpr()])); } return true;
  }
  function cuadro(ahora) {
    if (!vivo) return; requestAnimationFrame(cuadro); const dt = quieto ? 1 : Math.min(.05, (ahora - antes) / 1000 || 0), t = quieto ? 1 : ahora / 1000; antes = ahora; medir(); if (!W) return;
    if (esc) { caja(g, 0, 0, canvas.width, canvas.height, C.noche); for (let y = oy % 8; y < canvas.height; y += 8) for (let x = ox % 8; x < canvas.width; x += 8) caja(g, x, y, 1, 1, C.punto); g.save(); g.translate(ox, oy); esc.dibuja(g, t, dt); g.restore(); for (const m of marcas) if (!m.e.hidden) m.e.style.transform = `translate(${((m.x + ox) * k / dpr()).toFixed(1)}px,${((m.y + oy) * k / dpr()).toFixed(1)}px) translate(-50%,-50%)`; } else mapa?.dibuja(g, t, dt);
  }
  const limpiar = () => { marcasEl.innerHTML = ''; marcas = []; esc = null; mapa = null; };
  return {
    mostrar(nombre, s, caja) { limpiar(); caja.prepend(canvas); esc = ESCENAS[nombre]({ marca, quieto }, s); esc.poner(s, true); medir(true); }, poner(s) { esc?.poner(s, false); },
    mundo(caja, d) { limpiar(); caja.prepend(canvas); datos = d; medir(true); }, elegir(i) { datos.sel = i; mapa?.ir(i, quieto); },
    prender() { if (!vivo) { vivo = true; requestAnimationFrame(cuadro); } }, apagar() { vivo = false; }
  };
}
