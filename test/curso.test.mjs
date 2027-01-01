import test from 'node:test'; import assert from 'node:assert/strict';
import { TEMAS, ejercicio, semilla, leer, igual } from '../js/generador.js';
import { LECCIONES, juntar } from '../js/curso.js';
import { partir, puede, hacer, esOp } from '../js/orden.js';

test('los ejercicios inventados tienen la respuesta correcta', () => {
  for (const [k, t] of Object.entries(TEMAS)) t.g.forEach((_, i) => { for (let n = 0; n < 400; n++) { const e = ejercicio(k, semilla(k + i + '-' + n), i), v = eval(e.x);
    if (e.ops) { assert.equal(v, true, e.h + e.ops); assert.equal(new Set(e.ops).size, e.ops.length); assert.ok(e.ops.length > 1); } else { assert.ok(igual(v, e.a), `${k} ${e.h}: ${e.a} y ${v}`); assert.ok(!/NaN|undefined/.test(e.h + e.por + e.pista)); if (e.txt) assert.ok(igual(leer(e.txt), v)); } } });
});
test('cada cifra por la que se pregunta aparece una sola vez', () => { for (let n = 0; n < 500; n++) { const e = ejercicio('valor', semilla(n), 0), [, a, d] = /número (\d+).*el (\d)\?/.exec(e.h); assert.equal([...a].filter(x => x === d).length, 1, e.h); } });
test('leer respuestas', () => { assert.equal(leer('−3'), -3); assert.equal(leer('0,5'), .5); assert.equal(leer('3/4'), .75); for (const x of ['', '3/0', '1,2,3', '−', '5/']) assert.ok(Number.isNaN(leer(x))); });
test('las metas de las piezas se pueden cumplir y no vienen cumplidas', () => {
  for (const l of LECCIONES) for (const p of l.pasos.filter(p => p.t === '3d')) { const fin = s => { let n; while (p.sigue && (n = p.sigue(s))) s = n; return p.tope ? p.tope(s) : s; }, vistos = new Set(); let cola = [fin(p.s)], ok = false; assert.ok(!p.ok(p.s), p.h);
    while (cola.length && !ok && vistos.size < 60000) { const sig = []; for (const s of cola) { if (p.ok(s)) { ok = true; break; } const hijos = p.ctl.flatMap(c => c.f ? [c.f(s)] : Array.from({ length: c.max - c.min + 1 }, (_, i) => ({ ...s, [c.k]: c.min + i }))); for (const h of hijos) { const { aviso, ...z } = fin(h), k = JSON.stringify(z); if (!vistos.has(k)) { vistos.add(k); sig.push(z); } } } cola = sig; }
    assert.ok(ok, `${l.id}: ${p.h}`); }
});
test('las balanzas arrancan en equilibrio', () => { for (const p of LECCIONES.flatMap(l => l.pasos).filter(p => p.e === 'balanza')) { const { izq, der, x } = p.s; assert.equal(izq[0] * x + izq[1], der[0] * x + der[1]); } });
test('orden: cualquier camino permitido da el mismo resultado', () => {
  for (const [x, r] of [['5 + 2 × 6 − 3', '14'], ['( 8 − 2 ) × 3 + 4', '22'], ['2 × ( 7 − 4 ) ^ 2 ÷ 6', '3'], ['10 − 4 − 3', '3'], ['12 ÷ 3 × 2', '8']]) { const baja = e => { const o = e.map((_, i) => i).filter(i => esOp(e, i)); if (!o.length) return assert.equal(e.join(' '), r, x); const ya = o.filter(i => !puede(e, i)); assert.ok(ya.length, 'sin salida: ' + e.join(' ')); ya.forEach(i => baja(hacer(e, i))); }; baja(partir(x)); }
  assert.ok(puede(partir('2 + 3 × 4'), 1)); assert.ok(puede(partir('10 − 4 − 3'), 3)); assert.ok(puede(partir('10 − 4 + 3'), 3));
});
test('lecciones completas', () => { const ids = LECCIONES.map(l => l.id); assert.equal(new Set(ids).size, ids.length); for (const l of LECCIONES) for (const p of l.pasos) { if (p.t === 'gen') assert.ok(TEMAS[l.tema].g[p.i]); if (p.t === 'q') { assert.equal(p.ops.length, 3); assert.ok(p.por); } } assert.deepEqual(juntar({ c: 0, d: 9, u: 10 }), { c: 0, d: 10, u: 0 }); });
