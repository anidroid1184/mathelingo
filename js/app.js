import { LECCIONES } from './curso.js';
import { TEMAS, ejercicio, semilla, leer, igual } from './generador.js';
import { partir, puede, hacer, esOp } from './orden.js';
import { PAGINAS } from './paginas.js';
import { son } from './sonido.js';
import { UNO as CARAS, svg } from './pixel.js';
import { crearLienzo } from './lienzo.js';

const $ = i => document.getElementById(i), LLAVE = 'mathelingo-1', quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
// {3/4} se dibuja como fracción y 4² con el 2 en alto: la letra de puntos no trae esos signos
export const fx = t => String(t).replace(/\{([^/{}]+)\/([^{}]+)\}/g, (_, a, b) => `<span class="fr" role="img" aria-label="${a} sobre ${b}"><i>${a}</i><i>${b}</i></span>`).replace(/[²³⁴⁵]/g, c => `<sup>${{ '²': 2, '³': 3, '⁴': 4, '⁵': 5 }[c]}</sup>`);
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

const UNO = (m = 'normal') => svg(CARAS[m], 'uno ' + m);

const E = crearLienzo($('lienzo'), $('marcas'), pos => { $('nodos').querySelectorAll('button').forEach((b, i) => { const [x, y, k] = pos[i], a = Math.max(44, 46 * k), h = Math.max(44, 42 * k); b.style.cssText = `left:${x - 10 * k - a / 2}px;top:${y - 15 * k - h / 2}px;width:${a}px;height:${h}px`; }); });
// ---------- el mapa ----------
const actual = () => LECCIONES.findIndex(l => !P.hecho[l.id]);
let sel = null;
$('logo').innerHTML = UNO(); $('nodos').innerHTML = LECCIONES.map((l, i) => `<button aria-label="${l.examen ? '' : `Lección ${i + 1}: `}${l.n}"></button>`).join('');
$('nodos').querySelectorAll('button').forEach((b, i) => b.onclick = () => { if (i === sel) return ir(LECCIONES[i].id); elegir(i); }); $('ant').onclick = () => elegir(sel - 1); $('sig').onclick = () => elegir(sel + 1);
function elegir(i) { if (i < 0 || i >= LECCIONES.length) return; son.salto(); sel = i; E.elegir(i); verFicha(); }
function verFicha() {
  const l = LECCIONES[sel], c = actual(), nueva = !P.xp && !Object.keys(P.hecho).length && !sel; $('fdonde').textContent = l.examen ? 'Castillo final' : `Lección ${sel + 1} de ${LECCIONES.length - 1}`;
  $('fich').innerHTML = `${nueva ? '<p class="hola"><b>Matemáticas desde cero.</b> Recorre el mapa con Uno y aprende moviendo piezas, de contar hasta las ecuaciones diferenciales.</p>' : ''}<h1>${l.n}</h1><p>${l.sub}</p>${l.uso ? `<p class="uso"><b>Dónde se usa</b> ${l.uso}</p>` : ''}${P.hecho[l.id] ? '<p class="sello">Completada</p>' : c >= 0 && sel > c && !l.examen ? '<p class="nota">Es mejor hacer antes las anteriores, pero puedes entrar.</p>' : ''}`;
  $('entrar').textContent = l.examen ? 'Presentar examen' : P.hecho[l.id] ? 'Repasar' : 'Entrar'; $('entrar').onclick = () => ir(l.id); $('ant').disabled = !sel; $('sig').disabled = sel === LECCIONES.length - 1; $('nodos').querySelectorAll('button').forEach((b, i) => i === sel ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
}
function dibujarMapa() {
  const c = actual(); sel = c < 0 ? LECCIONES.length - 1 : c; const r = racha(); $('van').innerHTML = `${Object.keys(P.hecho).length} de ${LECCIONES.length}${r ? `<i> · Racha: ${r} ${r === 1 ? 'día' : 'días'}</i>` : ''}`;
  E.mundo($('tierra'), { iconos: LECCIONES.map(l => l.icono), estado: LECCIONES.map((l, i) => P.hecho[l.id] ? 'hecho' : i === c ? 'ahora' : 'luego'), sel }); verFicha();
}
function ventana(t, html, hacerlo) { const de = document.activeElement, cerrar = () => { $('ventana').hidden = true; de?.focus?.({ preventScroll: true }); }; $('vt').textContent = t; $('vc').innerHTML = html; $('ventana').hidden = false; $('vx').onclick = cerrar; $('vx').focus(); hacerlo?.($('vc'), cerrar); }
$('ventana').onclick = e => { if (e.target === $('ventana')) $('vx').onclick(); };

// ---------- navegación ----------
let L = null, pasos = [], en = 0, S = {}, bienes = 0, total = 0, notas = [], reloj = 0, primera = true;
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
    L = l; en = bienes = total = 0; notas = [];
    pasos = l.examen ? Object.keys(TEMAS).map(t => ({ t: 'gen', tema: t, examen: 1 })) : [...l.pasos]; pasos = pasos.map(p => p.t === 'gen' ? nuevo(p) : p);
    document.body.className = 'en-clase'; $('tema').textContent = l.n; $('inicio').hidden = $('pagina').hidden = $('cab').hidden = true; $('clase').hidden = false; dibujar();
  } else {
    L = null; $('clase').hidden = true; $('cab').hidden = false; $('inicio').hidden = !!p; $('pagina').hidden = !p; document.body.className = p ? 'en-pagina' : 'en-mapa';
    for (const a of $('nav').children) a.getAttribute('href').slice(1) === (p ? id : '') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    if (p) { E.apagar(); p($('pagina'), { P, fx, dominio, racha, dia, UNO, guardar, limpio, ventana, navegar, son }); scrollTo(0, 0); } else { dibujarMapa(); E.prender(); scrollTo(0, 0); }
  }
  document.title = (L?.n || (p ? { mundos: 'Mundos', practica: 'Práctica', biblioteca: 'Biblioteca', perfil: 'Perfil' }[id] : '')) + (L || p ? ' · ' : '') + 'Mathelingo'; if (!primera && p) $('pagina').querySelector('h1').focus(); primera = false;
}
const nuevo = p => { const tema = p.tema || L.tema; return { ...ejercicio(tema, p.r || Math.random, p.i), examen: p.examen }; };
addEventListener('hashchange', navegar); $('salir').onclick = casa;

// ---------- lección ----------
function pie(k = '', t = '', h) { $('pie').className = 'dialogo ' + k; $('retrato').innerHTML = k ? UNO({ bien: 'feliz', mal: 'triste', pista: 'triste' }[k]) : ''; $('aviso').innerHTML = k ? `<b>${h || { bien: '¡Correcto!', mal: 'No es así', pista: 'Casi. Una pista:' }[k]}</b>${fx(t)}` : ''; }
function boton(t, si, f = avanzar) { $('sigue').textContent = t; $('sigue').disabled = !si; $('sigue').onclick = f; }
const avanzar = () => { clearTimeout(S.t); en++; en >= pasos.length ? cierre() : dibujar(); };
function bien(t, h) { S.listo = 1; son.bien(); pie('bien', t, h); $('saltar').hidden = true; boton('Continuar', true); try { navigator.vibrate?.(25); } catch (e) {} if (L && document.activeElement?.tagName !== 'INPUT') $('sigue').focus({ preventScroll: true }); }
// Resultado de una pregunta. Lo que falla vuelve al final de la lección, con otros números si es un ejercicio inventado.
function califica(p, ok, otra) {
  total++; if (ok && !S.fallo) bienes++; anota(p.tema || L.tema, ok && !S.fallo); notas.push({ tema: p.tema, ok: ok && !S.fallo });
  if (ok) return bien(p.por); S.listo = 1; son.mal(); pie('mal', p.por, otra); boton('Continuar', true); $('saltar').hidden = true; $('sigue').focus({ preventScroll: true });
  if (!p.examen && !p.vuelta) pasos.push({ ...(p.gen === undefined ? p : ejercicio(p.tema, Math.random, p.gen)), vuelta: 1 });
}
const avance = () => { $('avance').innerHTML = pasos.map((_, i) => `<i class="${i < en ? 'ya' : i === en ? 'hoy' : ''}"></i>`).join(''); $('avance').setAttribute('aria-valuenow', Math.round(en / pasos.length * 100)); };
function dibujar() {
  clearTimeout(S.t); const p = pasos[en]; S = {}; document.body.classList.toggle('plano', p.t !== '3d'); pie(); avance();
  $('pie').hidden = p.t === 'rayo'; $('saltar').hidden = p.t !== '3d' && p.t !== 'une' && p.t !== 'orden'; $('saltar').onclick = avanzar; $('panel').className = 'corre'; p.t === '3d' ? E.prender() : E.apagar(); PASO[p.t](p); $('panel').scrollTop = 0; if (p.t !== 'num') $('panel').querySelector('h2')?.focus({ preventScroll: true });
}
const titulo = (p, h = p.h) => `${p.vuelta ? '<p class="otra">Otra oportunidad</p>' : ''}${p.examen ? `<p class="otra">${TEMAS[p.tema].n}</p>` : ''}<h2 tabindex="-1">${fx(h)}</h2>${p.p ? `<p>${fx(p.p)}</p>` : ''}${p.sub ? `<p>${p.sub}</p>` : ''}`;
const cuenta = h => h.length < 26 ? ' gr' : '';
const PASO = {
  '3d'(p) {
    let s = { ...p.s }; const caja = i => $('c' + i);
    $('panel').innerHTML = titulo(p) + `<p class="forma" id="forma" aria-live="polite"></p><p class="objetivo">${fx(p.meta)}</p><div class="ctl">${p.ctl.map((c, i) => c.f ? `<button id="c${i}">${fx(c.b)}</button>` : `<label><span>${fx(c.l)}<output id="o${i}"></output></span><input type="range" id="c${i}" min="${c.min}" max="${c.max}"></label>`).join('')}</div>`;
    const ver = () => { $('forma').innerHTML = fx(p.form(s)); p.ctl.forEach((c, i) => { if (!c.f) { $('o' + i).textContent = s[c.k]; caja(i).value = s[c.k]; } }); };
    const poner = z => { const { aviso, ...n } = z; if (S.listo && aviso) return; if (aviso) { son.mal(); return pie('pista', aviso, 'Espera'); } s = p.tope ? p.tope(n) : n; if (!S.listo) pie(); ver(); E.poner(s); clearTimeout(S.t);
      const sig = p.sigue?.(s); if (sig) { S.t = setTimeout(() => { son.junta(); poner(sig); }, 620); return; } if (!S.listo && p.ok(s)) S.t = setTimeout(() => bien(p.si, '¡Eso es!'), p.e === 'recta' ? 900 : 450); };
    p.ctl.forEach((c, i) => caja(i)[c.f ? 'onclick' : 'oninput'] = () => { const sig = S.listo ? null : p.sigue?.(s); if (sig) s = sig; son.toque(); poner(c.f ? c.f(s) : { ...s, [c.k]: +caja(i).value }); });
    ver(); boton('Continuar', false); E.mostrar(p.e, s, $('vista'));
  },
  q(p) {
    const o = mezclar(p.ops); $('panel').innerHTML = `<div class="pregunta">${titulo(p)}</div><div class="ops">${o.map(t => `<button>${fx(t)}</button>`).join('')}</div>`; let el = -1; const B = [...$('panel').querySelectorAll('.ops button')]; boton('Comprobar', false);
    B.forEach((b, i) => b.onclick = () => { if (S.listo) return; el = i; son.toque(); B.forEach((x, j) => x.setAttribute('aria-pressed', i === j)); boton('Comprobar', true, () => { const ok = o[el] === p.ops[0]; B.forEach((x, j) => { x.disabled = true; x.removeAttribute('aria-pressed'); if (o[j] === p.ops[0]) x.classList.add('bien'); else if (j === el) x.classList.add('mal'); }); califica(p, ok); }); });
  },
  num(p) {
    $('panel').innerHTML = `<div class="pregunta${cuenta(p.h)}">${titulo(p)}</div><output class="casilla" id="casilla" aria-live="polite"></output>${teclas(p.txt)}`; let v = ''; const c = $('casilla'), ver = () => { c.innerHTML = v ? fx(/^\d+\/\d+$/.test(v) ? `{${v}}` : v) : '<span>?</span>'; boton('Comprobar', !Number.isNaN(leer(v)), probar); };
    const probar = () => { if (S.listo || Number.isNaN(leer(v))) return; const ok = igual(leer(v), p.a); c.classList.remove('mal'); c.offsetWidth; c.classList.add(ok ? 'bien' : 'mal');
      if (ok || S.fallo || p.examen) { califica(p, ok, `Era ${fx(p.txt ? `{${p.txt}}` : String(p.a).replace('.', ',').replace('-', '−'))}`); $('panel').querySelectorAll('.teclas button').forEach(b => b.disabled = true); } else { S.fallo = 1; son.mal(); pie('pista', p.pista); v = ''; S.t = setTimeout(() => { c.classList.remove('mal'); if (!v) ver(); }, 700); $('sigue').disabled = true; } };
    S.tecla = k => { if (S.listo) return; if (k === '⌫') v = v.slice(0, -1); else if (v.length < 9 && (k !== '−' || !v) && !(/[,/]/.test(k) && /[,/]/.test(v)) && !(/[,/]/.test(k) && !/\d$/.test(v))) v += k; c.classList.remove('mal'); ver(); }; S.probar = probar; enchufar(); ver();
  },
  une(p) {
    const A = mezclar(p.pares.map((x, i) => [x[0], i])), B = mezclar(p.pares.map((x, i) => [x[1], i])); $('panel').innerHTML = titulo(p) + `<div class="une">${A.map((a, k) => [a, B[k]].map(([t, i], l) => `<button data-i="${i}" data-l="${l}">${fx(t)}</button>`).join('')).join('')}</div>`; let sel = null, n = 0, malas = 0; boton('Continuar', false);
    $('panel').querySelectorAll('.une button').forEach(b => b.onclick = () => { son.toque(); if (!sel || sel.dataset.l === b.dataset.l) { sel?.setAttribute('aria-pressed', false); sel = b; b.setAttribute('aria-pressed', true); return; } const ok = sel.dataset.i === b.dataset.i, par = [sel, b]; sel.setAttribute('aria-pressed', false); sel = null; if (ok) { par.forEach(x => { x.classList.add('bien'); x.disabled = true; }); if (++n === p.pares.length) { anota(L.tema, malas < 2); bien(p.por); } } else { malas++; son.mal(); par.forEach(x => { x.classList.add('mal'); setTimeout(() => x.classList.remove('mal'), 500); }); } });
  },
  orden(p) {
    let e = partir(p.x), malas = 0; const hist = []; $('panel').innerHTML = `<div class="pregunta">${titulo(p)}</div><div id="expr"></div>`; boton('Continuar', false);
    const ver = () => { const pot = i => e[i - 1] === '^'; $('expr').innerHTML = hist.map(h => `<p class="ya">${h}</p>`).join('') + `<p class="expr">${e.map((t, i) => t === '^' ? '' : pot(i) ? `<button class="pot" data-i="${i - 1}" aria-label="elevado a ${t}">${t}</button>` : esOp(e, i) ? `<button data-i="${i}">${t}</button>` : `<span>${t}</span>`).join('')}</p>`;
      $('expr').querySelectorAll('button').forEach(b => b.onclick = () => { const i = +b.dataset.i, no = puede(e, i); if (no) { malas++; son.mal(); b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 500); return pie('pista', no, 'Todavía no'); } son.junta(); pie(); hist.push(e.join(' ').replace(/ \^ 2/g, '²').replace(/\( /g, '(').replace(/ \)/g, ')')); e = hacer(e, i); ver(); if (e.length === 1) { anota('orden', !malas); bien(p.por); } else $('expr').querySelector('button')?.focus(); }); }; ver();
  },
  rayo() {
    let t = 60, pts = 0, v = '', e; const fin = Date.now() + 6e4; $('panel').innerHTML = '<div class="marcador"><b id="seg">60</b><div class="barrita"><i id="tt" style="width:100%"></i></div><b id="pts">0</b></div><h2 id="rh" tabindex="-1"></h2><output class="casilla" id="casilla"></output><p id="rm" aria-live="polite"></p>' + teclas();
    const otro = () => { const k = ['suma', 'resta', 'mult', 'div', 'neg', 'orden'][Math.random() * 6 | 0]; e = ejercicio(k, Math.random, 0); $('rh').innerHTML = fx(e.h); v = ''; ver(); }, ver = () => $('casilla').innerHTML = v || '<span>?</span>';
    S.tecla = k => { if (k === '⌫') v = v.slice(0, -1); else if (k !== ',' && v.length < 5 && (k !== '−' || !v)) v += k; ver(); if (igual(leer(v), e.a)) { pts++; P.xp++; son.bien(); $('pts').textContent = pts; $('rm').textContent = ''; otro(); } }; S.probar = () => { son.mal(); $('rm').textContent = `${e.h} = ${String(e.a).replace('-', '−')}`; otro(); }; enchufar(); const b = document.createElement('button'); b.textContent = 'Pasar'; b.onclick = () => S.probar(); $('panel').append(b); otro();
    clearInterval(reloj); reloj = setInterval(() => { t = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); $('seg').textContent = t; $('tt').style.width = t / .6 + '%'; if (!t) { clearInterval(reloj); S = {}; const rec = pts > P.mejor; P.mejor = Math.max(pts, P.mejor); $('pie').hidden = false; cierre({ h: rec ? '¡Nuevo récord!' : 'Se acabó el tiempo', p: `Hiciste ${pts} ${pts === 1 ? 'punto' : 'puntos'}. Tu récord es ${P.mejor}.`, x: pts }); } }, 200);
  }
};
const teclas = f => `<div class="teclas">${['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', ',', '0', ...(f ? ['/'] : [])].map(k => `<button ${{ '⌫': 'aria-label="Borrar"', '−': 'aria-label="Menos"', ',': 'aria-label="Coma"', '/': 'aria-label="Raya de fracción"' }[k] || ''} data-k="${k}">${k}</button>`).join('')}</div>${f ? '<p class="nota">Escribe la fracción con la raya: 3/4.</p>' : ''}`;
const enchufar = () => $('panel').querySelectorAll('.teclas button').forEach(b => b.onclick = () => { son.toque(); S.tecla(b.dataset.k); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ventana').hidden) return $('vx').onclick(); if (!$('inicio').hidden && $('ventana').hidden && /^Arrow/.test(e.key)) { e.preventDefault(); return elegir(sel + (/Right|Down/.test(e.key) ? 1 : -1)); } if (!L || !S.tecla || e.ctrlKey || e.metaKey || e.altKey) return; const k = { Backspace: '⌫', '-': '−', '.': ',' }[e.key] || e.key; if (/^[\d,−/⌫]$/.test(k)) { e.preventDefault(); S.tecla(k); } else if (e.key === 'Enter' && !S.listo && !e.target.closest?.('button:not([data-k]):not(#sigue)')) { e.preventDefault(); S.probar(); } });

// ---------- final ----------
function cierre(rayo) {
  S = {}; clearInterval(reloj); pie(); document.body.classList.add('plano'); E.apagar(); const ex = L.examen, paso = !ex || bienes >= 10, era = P.hecho[L.id]; if (!P.dias.includes(dia())) P.dias.push(dia());
  if (!rayo) { if (LECCIONES.includes(L) && paso) { if (ex) LECCIONES.forEach(l => P.hecho[l.id] = 1); else P.hecho[L.id] = 1; P.xp += era ? 5 : 20; } if (ex) P.examen = Math.max(P.examen, bienes); if (L.reto && P.reto !== dia()) { P.reto = dia(); P.xp += 30; } } guardar(); if (paso) { son.gana(); confeti(); }
  const pct = total ? Math.round(bienes / total * 100) : 100, sig = LECCIONES[actual()]; en = pasos.length; avance(); $('saltar').hidden = true;
  $('panel').className = 'corre fin'; $('panel').innerHTML = UNO(paso ? 'feliz' : 'triste') + (rayo ? `<h2 tabindex="-1">${rayo.h}</h2><p>${rayo.p}</p>` : ex ? `<h2 tabindex="-1">${paso ? '¡Capítulo aprobado!' : 'Todavía no'}</h2><p>${bienes} de 12 correctas.${paso ? ' Ya tienes la base para Álgebra.' : ' Necesitas 10. Repasa lo que está en rojo y vuelve cuando quieras.'}</p><ul class="notas">${notas.map(n => `<li class="${n.ok ? 'bien' : 'mal'}"><b>${n.ok ? 'Bien' : 'Mal'}</b>${TEMAS[n.tema].n}${n.ok ? '' : `<a href="#${LECCIONES.find(l => l.tema === n.tema).id}">Repasar</a>`}</li>`).join('')}</ul>` : `<h2 tabindex="-1">${L.de ? '¡Práctica terminada!' : '¡Lección completa!'}</h2><p class="pct"><b>${pct} %</b>al primer intento</p>${L.uso ? `<p class="uso"><b>Dónde se usa</b>${L.uso}</p>` : ''}`);
  const seguir = !rayo && !L.de && !ex && sig; boton(seguir ? `Seguir: ${sig.n}` : 'Listo', true, () => seguir ? ir(sig.id) : casa()); $('panel').querySelector('h2').focus({ preventScroll: true }); $('panel').scrollTop = 0;
}
function confeti() {
  if (quieto) return; const c = document.createElement('canvas'), W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d'); c.className = 'confeti'; document.body.append(c); let t0 = 0;
  const ps = Array.from({ length: 80 }, (_, i) => ({ x: W / 2, y: H * .42, a: (Math.random() - .5) * W * 1.6, b: -H * (.5 + Math.random() * .8), r: Math.random() * 6, s: '+−×÷=√%'[i % 7], c: ['#ffc83a', '#ee5a48', '#4cc07a', '#7fb4f0'][i % 4] }));
  requestAnimationFrame(function f(t) { t0 ||= t; const k = (t - t0) / 1000; x.clearRect(0, 0, W, H); if (k > 2.4) return c.remove(); x.globalAlpha = Math.min(1, (2.4 - k) * 2); x.font = '400 34px "Jersey 15"'; for (const p of ps) { x.save(); x.translate(p.x + p.a * k * .5, p.y + p.b * k + H * .75 * k * k); x.rotate(p.r + k * 4); x.fillStyle = p.c; x.fillText(p.s, 0, 0); x.restore(); } requestAnimationFrame(f); });
}
// ---------- arranque ----------
navegar();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
