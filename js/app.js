import { LECCIONES, CAPITULOS } from './curso.js';
import { TEMAS, ejercicio, semilla, leer, igual } from './generador.js';
import { partir, puede, hacer, esOp } from './orden.js';
import { PAGINAS } from './paginas.js';
import { son } from './sonido.js';

const $ = i => document.getElementById(i), LLAVE = 'mathelingo-1', quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
// {3/4} se dibuja como fracción
export const fx = t => String(t).replace(/\{([^/{}]+)\/([^{}]+)\}/g, (_, a, b) => `<span class="fr" role="img" aria-label="${a} sobre ${b}"><i>${a}</i><i>${b}</i></span>`);
const mezclar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ---------- avance, guardado en este navegador ----------
const esObj = x => !!x && typeof x === 'object' && !Array.isArray(x), pos = x => Number.isFinite(x) && x > 0 ? Math.min(Math.round(x), 1e7) : 0;
function limpio(s) {
  if (!esObj(s) || !esObj(s.hecho) || !Array.isArray(s.dias)) return null;
  return { hecho: Object.fromEntries(Object.keys(s.hecho).filter(k => LECCIONES.some(l => l.id === k)).map(k => [k, 1])), dias: [...new Set(s.dias.filter(d => /^\d{4}-\d\d-\d\d$/.test(d)))].slice(-800), xp: pos(s.xp), mejor: pos(s.mejor), examen: Math.min(12, pos(s.examen)), mudo: !!s.mudo, reto: typeof s.reto === 'string' ? s.reto.slice(0, 10) : '',
    temas: Object.fromEntries(Object.keys(TEMAS).map(k => [k, (Array.isArray(s.temas?.[k]) ? s.temas[k] : []).map(x => x ? 1 : 0).slice(-10)])) };
}
const leerAvance = () => { try { return limpio(JSON.parse(localStorage.getItem(LLAVE))); } catch (e) { return null; } };
const P = leerAvance() || limpio({ hecho: {}, dias: [] }); son.mudo = P.mudo;
const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(P)); } catch (e) {} };
const racha = () => { const s = new Set(P.dias), d = new Date(); let n = 0; if (!s.has(dia(d))) d.setDate(d.getDate() - 1); while (s.has(dia(d))) { n++; d.setDate(d.getDate() - 1); } return n; };
const anota = (tema, bien) => { if (!tema) return; P.temas[tema] = [...P.temas[tema], bien ? 1 : 0].slice(-10); if (bien) P.xp += 2; guardar(); };
// dominio: aciertos al primer intento en los últimos 10, contando como si siempre fueran al menos 5
export const dominio = l => l.length ? Math.round(l.reduce((a, b) => a + b, 0) / Math.max(5, l.length) * 100) : 0;

const UNO = (m = '') => `<svg class="uno ${m}" viewBox="0 0 120 130" aria-hidden="true"><path d="M44 96v22M76 96v22" stroke="#101a3d" stroke-width="7" stroke-linecap="round"/><path d="${m === 'yay' ? 'M26 62Q8 50 8 30M94 62Q112 50 112 30' : m === 'no' ? 'M26 66Q12 78 14 94M94 66Q108 78 106 94' : 'M26 66Q12 74 12 90M94 62Q110 54 112 34'}" stroke="#101a3d" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="42" cy="121" rx="12" ry="8" fill="#ff5748"/><ellipse cx="78" cy="121" rx="12" ry="8" fill="#ff5748"/><rect x="22" y="20" width="76" height="80" rx="17" fill="#ffcf24"/><path d="M22 84v-1q38 12 76 0a17 17 0 0 1-17 17H39a17 17 0 0 1-17-16z" fill="#f0ad00"/><circle cx="45" cy="52" r="10" fill="#fff"/><circle cx="75" cy="52" r="10" fill="#fff"/>${m === 'yay' ? '<path d="M38 53q7-9 14 0M68 53q7-9 14 0" stroke="#101a3d" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M47 67q13 17 26 0z" fill="#101a3d"/>' : `<circle cx="46" cy="53" r="5.500" fill="#101a3d"/><circle cx="74" cy="53" r="5.500" fill="#101a3d"/><path d="${m === 'no' ? 'M50 76q10-9 20 0' : 'M49 70q11 10 22 0'}" stroke="#101a3d" stroke-width="5" fill="none" stroke-linecap="round"/>`}</svg>`;

let E = null; // escenario 3D; si no carga, el resto de la app sigue sirviendo
// ---------- la ruta ----------
const actual = () => LECCIONES.findIndex(l => !P.hecho[l.id]);
function dibujarRuta() {
  const c = actual(), W = document.documentElement.clientWidth, g = W >= 900, px = g ? 30 : Math.max(16.5, W / 21), amp = Math.min(W * .25, 220), paso = g ? 245 : 190, top = g ? 690 : Math.max(590, W * .4 + 410), r = racha();
  $('racha').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z" fill="#ffcf24"/></svg>${r} ${r === 1 ? 'día' : 'días'}`; $('xp').textContent = `${P.xp} XP`;
  const l = LECCIONES[c]; $('seguir').textContent = !l ? 'Practicar' : c || P.xp ? 'Continuar' : 'Empezar'; $('seguir').onclick = () => ir(l ? l.id : 'practica'); if (c > 0 || !l) $('lema').textContent = l ? `Sigue: ${l.n}.` : 'Terminaste el capítulo 1. Mantén lo aprendido en Práctica mientras llega Álgebra.';
  const nodos = LECCIONES.map((l, i) => ({ l, x: W / 2 + (i === LECCIONES.length - 1 ? 0 : (i % 2 ? 1 : -1) * amp), y: top + i * paso, icono: l.icono, st: P.hecho[l.id] ? 'hecho' : i === c ? 'ahora' : 'cerrado' })), fin = top + (LECCIONES.length - 1) * paso;
  const alto = fin + (g ? 560 : 430); $('ruta').style.height = alto + 'px'; const off = $('ruta').offsetTop;
  $('nodos').innerHTML = `<h2 class="cap" style="top:${top - (g ? 175 : 150)}px"><b>Capítulo 1</b>${CAPITULOS[0].n}<small>${Object.keys(P.hecho).length} de ${LECCIONES.length}</small></h2>` + nodos.map((n, i) => `<button class="nodo ${n.st}" style="left:${n.x}px;top:${n.y - 4.6 * px}px;height:${7.6 * px + 40}px"><span>${n.l.n}</span></button>`).join('') + `<p class="meta" style="top:${fin + (g ? 400 : 320)}px">Así se ve una función de dos variables. Hasta allá vamos.</p>`;
  $('nodos').querySelectorAll('.nodo').forEach((b, i) => b.onclick = () => ficha(nodos[i]));
  const ad = nodos.slice(0, -1).map((n, i) => g ? { x: W / 2 + (i % 2 ? -1 : 1) * Math.min(W * .4, 400 + (i % 3) * 60), y: n.y + off + 20, s: 1.35, tipo: i % 6 } : { x: W / 2 + (i % 2 ? -1 : 1) * W * .36, y: n.y + off + 10, s: .85, tipo: i % 6 });
  E?.camino({ nodos: nodos.map(n => ({ ...n, y: n.y + off })), px, w: W, heroe: { x: g ? W / 2 + 270 : W * .74, y: off + (g ? 470 : 405), s: g ? 2.1 : 1.25 }, hasta: c < 0 ? 99 : c, adornos: [...ad, { x: W / 2, y: off + fin + (g ? 320 : 250), s: g ? 1.25 : 1, tipo: 6 }] });
}
$('caps').innerHTML = CAPITULOS.map((c, i) => `<li class="${c.listo ? 'listo' : ''}"><b>${i + 1}</b><div><h3>${c.n}</h3><p>${c.t}</p><small>${c.p}</small></div><em>${c.listo ? 'Disponible' : i === 1 ? 'Sigue' : 'Después'}</em></li>`).join('');
$('vermapa').onclick = () => { $('mapa').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); $('mapa').focus({ preventScroll: true }); };
function ficha(n) { const l = n.l; ventana(l.n, `<p>${l.sub}</p>${l.uso ? `<p class="uso"><b>Dónde se usa</b>${l.uso}</p>` : ''}${n.st === 'cerrado' && !l.examen ? '<p class="nota">Es mejor hacer antes las lecciones anteriores, pero puedes entrar.</p>' : ''}<button class="ir" id="entrar">${l.examen ? 'Presentar el examen' : n.st === 'hecho' ? 'Repasar' : 'Entrar'}</button>`, (v, c) => { $('entrar').onclick = () => { c(); ir(l.id); }; $('entrar').focus(); }); }
function ventana(t, html, hacerlo) { const de = document.activeElement, cerrar = () => { $('ventana').hidden = true; de?.focus?.({ preventScroll: true }); }; $('vt').textContent = t; $('vc').innerHTML = html; $('ventana').hidden = false; $('vx').onclick = cerrar; $('vx').focus(); hacerlo?.($('vc'), cerrar); }
$('ventana').onclick = e => { if (e.target === $('ventana')) $('vx').onclick(); };

// ---------- navegación ----------
let L = null, pasos = [], en = 0, S = {}, yInicio = 0, bienes = 0, total = 0, notas = [], reloj = 0, primera = true;
export const paso = () => pasos[en]; // lo usan las pruebas en el navegador
const ir = id => { if (location.hash.slice(1) === id) navegar(); else location.hash = id; };
const casa = () => ir(L?.de || '');
function practica(id) { // lecciones que se arman en el momento
  const de = 'practica', k = id.slice(8);
  if (id === 'reto') { const r = semilla(dia()), t = Object.keys(TEMAS); return { id, de, n: 'Reto del día', reto: 1, pasos: Array.from({ length: 8 }, (_, i) => ({ t: 'gen', tema: t[Math.floor(r() * t.length)], r })) }; }
  if (id === 'rayo') return { id, de, n: 'Relámpago', pasos: [{ t: 'rayo' }] };
  if (id === 'flojos') { const t = Object.keys(TEMAS).filter(k => P.temas[k].length).sort((a, b) => dominio(P.temas[a]) - dominio(P.temas[b])).slice(0, 3); return { id, de, n: 'Lo que más te cuesta', pasos: Array.from({ length: 8 }, (_, i) => ({ t: 'gen', tema: t[i % t.length] || 'suma' })) }; }
  return id.startsWith('repasar-') && TEMAS[k] ? { id, de, n: TEMAS[k].n, pasos: Array.from({ length: 8 }, (_, i) => ({ t: 'gen', tema: k, i })) } : null;
}
function navegar() {
  const id = location.hash.slice(1), l = LECCIONES.find(l => l.id === id) || practica(id), p = !l && PAGINAS[id]; clearInterval(reloj); $('ventana').hidden = true;
  if (l) {
    if (!L) yInicio = scrollY; L = l; en = bienes = total = 0; notas = [];
    pasos = l.examen ? Object.keys(TEMAS).map(t => ({ t: 'gen', tema: t, examen: 1 })) : [...l.pasos]; pasos = pasos.map(p => p.t === 'gen' ? nuevo(p) : p);
    document.body.className = 'en-clase'; $('inicio').hidden = $('pagina').hidden = $('nav').hidden = true; $('clase').hidden = false; dibujar();
  } else {
    L = null; $('clase').hidden = true; $('nav').hidden = false; $('inicio').hidden = !!p; $('pagina').hidden = !p; document.body.className = p ? 'en-pagina' : 'en-ruta';
    for (const a of $('nav').children) a.getAttribute('href').slice(1) === (p ? id : '') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    if (p) { E?.apagar(); p($('pagina'), { P, fx, dominio, racha, dia, UNO, guardar, limpio, ventana, navegar, son }); scrollTo(0, 0); } else { acomodar(); dibujarRuta(); E?.prender(); scrollTo(0, yInicio); }
  }
  document.title = (L?.n || (p ? { practica: 'Práctica', biblioteca: 'Biblioteca', perfil: 'Perfil' }[id] : '')) + (L || p ? ' · ' : '') + 'Mathelingo'; if (!primera && p) $('pagina').querySelector('h1').focus(); primera = false;
}
const nuevo = p => { const tema = p.tema || L.tema; return { ...ejercicio(tema, p.r || Math.random, p.i), examen: p.examen }; };
function acomodar() { const g = $('gl'); if (!L) { g.style.cssText = ''; return; } const r = $('vista').getBoundingClientRect(); g.style.cssText = r.width && pasos[en]?.t === '3d' ? `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;right:auto;bottom:auto` : 'visibility:hidden'; }
new ResizeObserver(acomodar).observe($('vista')); let ancho = innerWidth; addEventListener('resize', () => { acomodar(); if (!L && innerWidth !== ancho && !$('inicio').hidden) dibujarRuta(); ancho = innerWidth; });
addEventListener('hashchange', navegar); $('salir').onclick = casa; $('varriba').onclick = () => E?.vista(); $('vmas').onclick = () => E?.zoom(1.25); $('vmenos').onclick = () => E?.zoom(.8);

// ---------- lección ----------
function pie(k = '', t = '', h) { $('pie').className = 'pie ' + k; $('aviso').innerHTML = k ? `<b>${h || { bien: '¡Correcto!', mal: 'No es así', pista: 'Casi. Una pista:' }[k]}</b>${fx(t)}` : ''; }
function boton(t, si, f = avanzar) { $('sigue').textContent = t; $('sigue').disabled = !si; $('sigue').onclick = f; }
const avanzar = () => { clearTimeout(S.t); en++; en >= pasos.length ? cierre() : dibujar(); };
function bien(t, h) { S.listo = 1; son.bien(); pie('bien', t, h); $('saltar').hidden = true; boton('Continuar', true); try { navigator.vibrate?.(25); } catch (e) {} if (L && document.activeElement?.tagName !== 'INPUT') $('sigue').focus({ preventScroll: true }); }
// Resultado de una pregunta. Lo que falla vuelve al final de la lección, con otros números si es un ejercicio inventado.
function califica(p, ok, otra) {
  total++; if (ok && !S.fallo) bienes++; anota(p.tema || L.tema, ok && !S.fallo); notas.push({ tema: p.tema, ok: ok && !S.fallo });
  if (ok) return bien(p.por); S.listo = 1; son.mal(); pie('mal', p.por, otra); boton('Continuar', true); $('saltar').hidden = true; $('sigue').focus({ preventScroll: true });
  if (!p.examen && !p.vuelta) pasos.push({ ...(p.gen === undefined ? p : ejercicio(p.tema, Math.random, p.gen)), vuelta: 1 });
}
function dibujar() {
  clearTimeout(S.t); const p = pasos[en]; S = {}; document.body.classList.toggle('plano', p.t !== '3d'); pie(); const k = en / pasos.length * 100; document.querySelector('.avance i').style.width = k + '%'; document.querySelector('.avance').setAttribute('aria-valuenow', Math.round(k));
  $('pie').hidden = p.t === 'rayo'; $('saltar').hidden = p.t !== '3d' && p.t !== 'une' && p.t !== 'orden'; $('saltar').onclick = avanzar; $('panel').className = 'corre'; PASO[p.t](p); acomodar(); $('panel').scrollTop = 0; if (p.t !== 'num') $('panel').querySelector('h2')?.focus({ preventScroll: true });
}
const titulo = (p, h = p.h) => `${p.vuelta ? '<p class="otra">Otra oportunidad</p>' : ''}${p.examen ? `<p class="otra">${TEMAS[p.tema].n}</p>` : ''}<h2 tabindex="-1">${fx(h)}</h2>${p.p ? `<p>${fx(p.p)}</p>` : ''}${p.sub ? `<p>${p.sub}</p>` : ''}`;
const cuenta = h => h.length < 26 ? ' gr' : '';
const PASO = {
  '3d'(p) {
    let s = { ...p.s }; const caja = i => $('c' + i);
    $('panel').innerHTML = titulo(p) + `<p class="forma" id="forma" aria-live="polite"></p><p class="objetivo">${fx(p.meta)}</p><div class="ctl">${p.ctl.map((c, i) => c.f ? `<button id="c${i}">${fx(c.b)}</button>` : `<label><span>${fx(c.l)}<output id="o${i}"></output></span><input type="range" id="c${i}" min="${c.min}" max="${c.max}"></label>`).join('')}</div>${E ? '' : '<p class="nota">Este navegador no puede mostrar la escena 3D, pero los controles funcionan.</p>'}`;
    const ver = () => { $('forma').innerHTML = fx(p.form(s)); p.ctl.forEach((c, i) => { if (!c.f) { $('o' + i).textContent = s[c.k]; caja(i).value = s[c.k]; } }); };
    const poner = z => { const { aviso, ...n } = z; if (S.listo && aviso) return; if (aviso) { son.mal(); return pie('pista', aviso, 'Espera'); } s = p.tope ? p.tope(n) : n; if (!S.listo) pie(); ver(); E?.poner(s); clearTimeout(S.t);
      const sig = p.sigue?.(s); if (sig) { S.t = setTimeout(() => { son.junta(); poner(sig); }, 620); return; } if (!S.listo && p.ok(s)) S.t = setTimeout(() => bien(p.si, '¡Eso es!'), p.e === 'recta' ? 900 : 450); };
    p.ctl.forEach((c, i) => caja(i)[c.f ? 'onclick' : 'oninput'] = () => { const sig = S.listo ? null : p.sigue?.(s); if (sig) s = sig; son.toque(); poner(c.f ? c.f(s) : { ...s, [c.k]: +caja(i).value }); });
    ver(); boton('Continuar', false); acomodar(); E?.mostrar(p.e, s); E?.prender();
  },
  q(p) {
    const o = mezclar(p.ops); $('panel').innerHTML = `<div class="pregunta">${UNO()}<div>${titulo(p)}</div></div><div class="ops">${o.map(t => `<button>${fx(t)}</button>`).join('')}</div>`; let el = -1; const B = [...$('panel').querySelectorAll('.ops button')]; boton('Comprobar', false);
    B.forEach((b, i) => b.onclick = () => { if (S.listo) return; el = i; son.toque(); B.forEach((x, j) => x.setAttribute('aria-pressed', i === j)); boton('Comprobar', true, () => { const ok = o[el] === p.ops[0]; B.forEach((x, j) => { x.disabled = true; x.removeAttribute('aria-pressed'); if (o[j] === p.ops[0]) x.classList.add('bien'); else if (j === el) x.classList.add('mal'); }); cara(ok); califica(p, ok); }); });
  },
  num(p) {
    $('panel').innerHTML = `<div class="pregunta${cuenta(p.h)}">${UNO()}<div>${titulo(p)}</div></div><output class="casilla" id="casilla" aria-live="polite"></output>${teclas(p.txt)}`; let v = ''; const c = $('casilla'), ver = () => { c.innerHTML = v ? fx(/^\d+\/\d+$/.test(v) ? `{${v}}` : v) : '<span>?</span>'; boton('Comprobar', !Number.isNaN(leer(v)), probar); };
    const probar = () => { if (S.listo || Number.isNaN(leer(v))) return; const ok = igual(leer(v), p.a); c.classList.remove('mal'); c.offsetWidth; c.classList.add(ok ? 'bien' : 'mal'); cara(ok);
      if (ok || S.fallo || p.examen) { califica(p, ok, `Era ${fx(p.txt ? `{${p.txt}}` : String(p.a).replace('.', ',').replace('-', '−'))}`); $('panel').querySelectorAll('.teclas button').forEach(b => b.disabled = true); } else { S.fallo = 1; son.mal(); pie('pista', p.pista); v = ''; S.t = setTimeout(() => { c.classList.remove('mal'); if (!v) ver(); }, 700); $('sigue').disabled = true; } };
    S.tecla = k => { if (S.listo) return; if (k === '⌫') v = v.slice(0, -1); else if (v.length < 9 && (k !== '−' || !v) && !(/[,/]/.test(k) && /[,/]/.test(v)) && !(/[,/]/.test(k) && !/\d$/.test(v))) v += k; c.classList.remove('mal'); ver(); }; S.probar = probar; enchufar(); ver();
  },
  une(p) {
    const A = mezclar(p.pares.map((x, i) => [x[0], i])), B = mezclar(p.pares.map((x, i) => [x[1], i])); $('panel').innerHTML = titulo(p) + `<div class="une">${A.map((a, k) => [a, B[k]].map(([t, i], l) => `<button data-i="${i}" data-l="${l}">${fx(t)}</button>`).join('')).join('')}</div>`; let sel = null, n = 0, malas = 0; boton('Continuar', false);
    $('panel').querySelectorAll('.une button').forEach(b => b.onclick = () => { son.toque(); if (!sel || sel.dataset.l === b.dataset.l) { sel?.setAttribute('aria-pressed', false); sel = b; b.setAttribute('aria-pressed', true); return; } const ok = sel.dataset.i === b.dataset.i, par = [sel, b]; sel.setAttribute('aria-pressed', false); sel = null; if (ok) { par.forEach(x => { x.classList.add('bien'); x.disabled = true; }); if (++n === p.pares.length) { anota(L.tema, malas < 2); bien(p.por); } } else { malas++; son.mal(); par.forEach(x => { x.classList.add('mal'); setTimeout(() => x.classList.remove('mal'), 500); }); } });
  },
  orden(p) {
    let e = partir(p.x), malas = 0; const hist = []; $('panel').innerHTML = `<div class="pregunta">${UNO()}<div>${titulo(p)}</div></div><div id="expr"></div>`; boton('Continuar', false);
    const ver = () => { const pot = i => e[i - 1] === '^'; $('expr').innerHTML = hist.map(h => `<p class="ya">${h}</p>`).join('') + `<p class="expr">${e.map((t, i) => t === '^' ? '' : pot(i) ? `<button class="pot" data-i="${i - 1}" aria-label="elevado a ${t}">${t}</button>` : esOp(e, i) ? `<button data-i="${i}">${t}</button>` : `<span>${t}</span>`).join('')}</p>`;
      $('expr').querySelectorAll('button').forEach(b => b.onclick = () => { const i = +b.dataset.i, no = puede(e, i); if (no) { malas++; son.mal(); cara(false); b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 500); return pie('pista', no, 'Todavía no'); } son.junta(); pie(); hist.push(e.join(' ').replace(/ \^ 2/g, '²').replace(/\( /g, '(').replace(/ \)/g, ')')); e = hacer(e, i); ver(); if (e.length === 1) { anota('orden', !malas); cara(true); bien(p.por); } else $('expr').querySelector('button')?.focus(); }); }; ver();
  },
  rayo() {
    let t = 60, pts = 0, v = '', e; const fin = Date.now() + 6e4; $('panel').innerHTML = '<div class="marcador"><b id="seg">60</b><div class="avance"><i id="tt" style="width:100%"></i></div><b id="pts">0</b></div><h2 id="rh" tabindex="-1"></h2><output class="casilla" id="casilla"></output><p id="rm" aria-live="polite"></p>' + teclas();
    const otro = () => { const k = ['suma', 'resta', 'mult', 'div', 'neg', 'orden'][Math.random() * 6 | 0]; e = ejercicio(k, Math.random, 0); $('rh').innerHTML = fx(e.h); v = ''; ver(); }, ver = () => $('casilla').innerHTML = v || '<span>?</span>';
    S.tecla = k => { if (k === '⌫') v = v.slice(0, -1); else if (k !== ',' && v.length < 5 && (k !== '−' || !v)) v += k; ver(); if (igual(leer(v), e.a)) { pts++; P.xp++; son.bien(); $('pts').textContent = pts; $('rm').textContent = ''; otro(); } }; S.probar = () => { son.mal(); $('rm').textContent = `${e.h} = ${String(e.a).replace('-', '−')}`; otro(); }; enchufar(); const b = document.createElement('button'); b.textContent = 'Pasar'; b.onclick = () => S.probar(); $('panel').append(b); otro();
    clearInterval(reloj); reloj = setInterval(() => { t = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); $('seg').textContent = t; $('tt').style.width = t / .6 + '%'; if (!t) { clearInterval(reloj); S = {}; const rec = pts > P.mejor; P.mejor = Math.max(pts, P.mejor); $('pie').hidden = false; cierre({ h: rec ? '¡Nuevo récord!' : 'Se acabó el tiempo', p: `Hiciste ${pts} ${pts === 1 ? 'punto' : 'puntos'}. Tu récord es ${P.mejor}.`, x: pts }); } }, 200);
  }
};
const teclas = f => `<div class="teclas">${['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', ',', '0', ...(f ? ['/'] : [])].map(k => `<button ${{ '⌫': 'aria-label="Borrar"', '−': 'aria-label="Menos"', ',': 'aria-label="Coma"', '/': 'aria-label="Raya de fracción"' }[k] || ''} data-k="${k}">${k}</button>`).join('')}</div>${f ? '<p class="nota">Escribe la fracción con la raya: 3/4.</p>' : ''}`;
const enchufar = () => $('panel').querySelectorAll('.teclas button').forEach(b => b.onclick = () => { son.toque(); S.tecla(b.dataset.k); });
const cara = ok => { const u = $('panel').querySelector('.uno'); if (u) u.outerHTML = UNO(ok ? 'yay' : 'no'); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ventana').hidden) return $('vx').onclick(); if (!L || !S.tecla || e.ctrlKey || e.metaKey || e.altKey) return; const k = { Backspace: '⌫', '-': '−', '.': ',' }[e.key] || e.key; if (/^[\d,−/⌫]$/.test(k)) { e.preventDefault(); S.tecla(k); } else if (e.key === 'Enter' && !S.listo && !e.target.closest?.('button:not([data-k]):not(#sigue)')) { e.preventDefault(); S.probar(); } });

// ---------- final ----------
function cierre(rayo) {
  S = {}; clearInterval(reloj); pie(); document.body.classList.add('plano'); acomodar(); const ex = L.examen, paso = !ex || bienes >= 10, era = P.hecho[L.id]; if (!P.dias.includes(dia())) P.dias.push(dia());
  if (!rayo) { if (LECCIONES.includes(L) && paso) { if (ex) LECCIONES.forEach(l => P.hecho[l.id] = 1); else P.hecho[L.id] = 1; P.xp += era ? 5 : 20; } if (ex) P.examen = Math.max(P.examen, bienes); if (L.reto && P.reto !== dia()) { P.reto = dia(); P.xp += 30; } } guardar(); if (paso) { son.gana(); confeti(); }
  const pct = total ? Math.round(bienes / total * 100) : 100, sig = LECCIONES[actual()]; document.querySelector('.avance i').style.width = '100%'; $('saltar').hidden = true;
  $('panel').className = 'corre fin'; $('panel').innerHTML = UNO(paso ? 'yay' : 'no') + (rayo ? `<h2 tabindex="-1">${rayo.h}</h2><p>${rayo.p}</p>` : ex ? `<h2 tabindex="-1">${paso ? '¡Capítulo aprobado!' : 'Todavía no'}</h2><p>${bienes} de 12 correctas.${paso ? ' Ya tienes la base para Álgebra.' : ' Necesitas 10. Repasa lo que está en rojo y vuelve cuando quieras.'}</p><ul class="notas">${notas.map(n => `<li class="${n.ok ? 'bien' : 'mal'}"><b>${n.ok ? 'Bien' : 'Mal'}</b>${TEMAS[n.tema].n}${n.ok ? '' : `<a href="#${LECCIONES.find(l => l.tema === n.tema).id}">Repasar</a>`}</li>`).join('')}</ul>` : `<h2 tabindex="-1">${L.de ? '¡Práctica terminada!' : '¡Lección completa!'}</h2><p class="pct"><b>${pct} %</b>al primer intento</p>${L.uso ? `<p class="uso"><b>Dónde se usa</b>${L.uso}</p>` : ''}`);
  const seguir = !rayo && !L.de && !ex && sig; boton(seguir ? `Seguir: ${sig.n}` : 'Listo', true, () => seguir ? ir(sig.id) : casa()); $('panel').querySelector('h2').focus({ preventScroll: true }); $('panel').scrollTop = 0;
}
function confeti() {
  if (quieto) return; const c = document.createElement('canvas'), W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d'); c.className = 'confeti'; document.body.append(c); let t0 = 0;
  const ps = Array.from({ length: 80 }, (_, i) => ({ x: W / 2, y: H * .42, a: (Math.random() - .5) * W * 1.6, b: -H * (.5 + Math.random() * .8), r: Math.random() * 6, s: '+−×÷=√%'[i % 7], c: ['#ffcf24', '#ff5748', '#25cf9a', '#2b5cff'][i % 4] }));
  requestAnimationFrame(function f(t) { t0 ||= t; const k = (t - t0) / 1000; x.clearRect(0, 0, W, H); if (k > 2.4) return c.remove(); x.globalAlpha = Math.min(1, (2.4 - k) * 2); x.font = '800 30px "Baloo 2"'; for (const p of ps) { x.save(); x.translate(p.x + p.a * k * .5, p.y + p.b * k + H * .75 * k * k); x.rotate(p.r + k * 4); x.fillStyle = p.c; x.fillText(p.s, 0, 0); x.restore(); } requestAnimationFrame(f); });
}
// ---------- arranque ----------
navegar();
Promise.all([import('./escena.js'), document.fonts?.load('800 96px "Baloo 2"').catch(() => {})]).then(([m]) => { E = m.crearEscenario($('gl'), $('marcas')); if (!L && $('pagina').hidden) { dibujarRuta(); E.prender(); } else if (L && pasos[en]?.t === '3d') dibujar(); }).catch(e => { console.error(e); document.body.classList.add('sin3d'); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
