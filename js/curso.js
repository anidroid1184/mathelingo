// Contenido. En las preguntas la primera opción es la correcta: la app las mezcla.
// Pasos: '3d' (manipular piezas en el lienzo; el nombre viene de la primera versión), 'q' (opciones), 'gen' (ejercicio inventado), 'une' (parejas) y 'orden' (tocar la cuenta que va primero).
const q = (h, ops, por, pista) => ({ t: 'q', h, ops, por, pista }), gen = i => ({ t: 'gen', i });
const mas = (k, n, t) => ({ b: t || (n > 0 ? `+${n}` : `−${-n}`), f: s => ({ ...s, [k]: s[k] + n }) });
const N = n => String(n).replace('-', '−');

// ----- bloques: juntar diez y desarmar -----
const val = s => s.c * 100 + s.d * 10 + s.u, B = { c: 0, d: 0, u: 0 };
const quita = k => s => k === 'u' ? s.u ? { ...s, u: s.u - 1 } : s.d ? { ...s, d: s.d - 1, u: 9 } : s.c ? { c: s.c - 1, d: 9, u: 9 } : s : k === 'd' ? s.d ? { ...s, d: s.d - 1 } : s.c ? { ...s, c: s.c - 1, d: 9 } : s : s.c ? { ...s, c: s.c - 1 } : s;
const pon = k => s => s[k] >= (k === 'c' ? 9 : 10) ? s : { ...s, [k]: s[k] + 1 };
export const juntar = s => s.u >= 10 ? { ...s, u: s.u - 10, d: s.d + 1 } : s.d >= 10 && s.c < 9 ? { ...s, d: s.d - 10, c: s.c + 1 } : null;
const btn = (...l) => l.map(t => ({ b: t, f: { '+100': pon('c'), '+10': pon('d'), '+1': pon('u'), '−100': quita('c'), '−10': quita('d'), '−1': quita('u') }[t] }));
const bloques = (h, p, s, ctl, x) => ({ t: '3d', e: 'bloques', h, p, s: { ...B, ...s }, ctl: btn(...ctl), sigue: juntar, form: s => `${val(s)}`, ...x });
// ----- recta: la cuenta es desde dónde salió hasta dónde va -----
const recta = (h, p, s, ctl, x) => ({ t: '3d', e: 'recta', h, p, s, ctl: ctl.map(n => ({ b: n > 0 ? `+${n}` : N(n), f: s => s.x + n > s.max || s.x + n < s.min ? s : { ...s, x: s.x + n } })), form: s => s.x === s.x0 ? N(s.x) : `${N(s.x0)} ${s.x > s.x0 ? '+' : '−'} ${Math.abs(s.x - s.x0)} = ${N(s.x)}`, ...x });
// ----- balanza -----
const lado = ([x, u]) => [x ? (x > 1 ? x : '') + 'x' : '', u || !x ? u : ''].filter(t => t !== '').join(' + ');
const pesa = (s, k) => s[k][0] * s.x + s[k][1];
const bal = (k, i, n) => s => s[k][i] + n < 0 ? s : { ...s, [k]: s[k].map((v, j) => j === i ? v + n : v) };
const balanza = (h, p, s, ctl, x) => ({ t: '3d', e: 'balanza', h, p, s, ctl, form: s => { const a = pesa(s, 'izq'), b = pesa(s, 'der'); return `${lado(s.izq)} ${a === b ? '=' : a > b ? '&gt;' : '&lt;'} ${lado(s.der)}`; }, ok: s => pesa(s, 'izq') === pesa(s, 'der') && s.izq.join() === '1,0' && s.der[0] === 0, ...x });
const ambos = [{ b: '−1 a la izquierda', f: bal('izq', 1, -1) }, { b: '−1 a la derecha', f: bal('der', 1, -1) }];
const partir = n => ({ b: `Dividir los dos entre ${n}`, f: s => [...s.izq, ...s.der].every(v => v % n === 0) ? { ...s, izq: s.izq.map(v => v / n), der: s.der.map(v => v / n) } : { ...s, aviso: 'Así no quedan partes iguales. Primero deja las cajas solas.' } });

export const LECCIONES = [
{ id: 'contar', tema: 'valor', icono: 'bloques', n: 'Contar y agrupar', sub: 'De dónde salen los números y por qué el puesto de cada cifra importa.', uso: 'Un computador hace esto mismo, pero agrupa de a dos en lugar de a diez. Eso es el sistema binario.', pasos: [
  bloques('Todo empieza con uno', 'Cada cubo es una unidad. Con cubos puedes armar cualquier número.', {}, ['+1'], { meta: 'Pon 10 cubos y mira qué pasa.', ok: s => val(s) === 10, si: 'Diez unidades se juntan y forman una decena. Por eso escribimos 10: una decena y cero unidades.' }),
  bloques('Agrupar ahorra trabajo', 'Una barra verde es una decena: vale 10. Una placa roja es una centena: vale 100.', {}, ['+100', '+10', '+1', '−100', '−10', '−1'], { meta: 'Forma el número 34.', ok: s => val(s) === 34, si: '3 decenas y 4 unidades: 30 + 4 = 34.' }),
  q('En el número 34, ¿cuánto vale el 3?', ['30', '3', '34'], 'Está en el puesto de las decenas: son 3 grupos de diez.'),
  bloques('El cero guarda el puesto', 'Hay números que no tienen decenas sueltas. El cero avisa que ese puesto está vacío.', {}, ['+100', '+10', '+1', '−100', '−10', '−1'], { meta: 'Forma el número 203.', ok: s => val(s) === 203, si: '2 centenas, 0 decenas y 3 unidades. Sin el cero se leería 23.' }),
  gen(0), gen(1),
  q('¿Cuántas decenas completas hay en 250?', ['25', '5', '2'], '250 ÷ 10 = 25. Dos centenas son 20 decenas, más las 5 sueltas.')
] },
{ id: 'suma', tema: 'suma', icono: 'mas', n: 'Sumar', sub: 'Avanzar, juntar y el truco de completar diez.', uso: 'En un circuito en serie, las resistencias se suman: 100 Ω y 220 Ω son 320 Ω.', pasos: [
  recta('Sumar es avanzar', 'Este es Uno. Cada salto a la derecha suma 1.', { min: 0, max: 15, x: 4, x0: 4 }, [1, 2, 5, -1], { meta: 'Uno está en el 4. Llévalo a 4 + 7.', ok: s => s.x === 11, si: '4 + 7 = 11. Da igual si saltaste de a uno o de a cinco.' }),
  q('¿Cuánto es 7 + 4, si 4 + 7 es 11?', ['11', '3', '47'], 'El orden no cambia el total. Empieza siempre por el número mayor: das menos saltos.'),
  recta('Completa diez', 'El 10 es una buena parada. De 8 a 10 hay 2 saltos, y lo demás se cuenta fácil.', { min: 0, max: 15, x: 8, x0: 8 }, [1, 2, 3, -1], { meta: 'Haz 8 + 5: para en el 10 y luego sigue.', ok: s => s.x === 13, si: '8 + 2 = 10, y 10 + 3 = 13.' }),
  gen(0), gen(0),
  bloques('Cuando pasas de diez', 'Aquí está el 27. Al sumar 15, las unidades pasan de diez y se arma una decena nueva. Eso es "llevar una".', { d: 2, u: 7 }, ['+10', '+1', '−10', '−1'], { meta: 'Suma 15: una decena y cinco unidades.', ok: s => val(s) === 42, si: '27 + 15 = 42. Las 12 unidades se volvieron 1 decena y 2 unidades.' }),
  gen(1), gen(1)
] },
{ id: 'resta', tema: 'resta', icono: 'menos', n: 'Restar', sub: 'Quitar, desarmar una decena y medir distancias.', uso: 'Un LED rojo toma unos 2 V de una batería de 9 V. Para la resistencia quedan 9 − 2 = 7 V.', pasos: [
  recta('Restar es devolverse', 'Cada salto a la izquierda quita 1.', { min: 0, max: 15, x: 13, x0: 13 }, [-1, -3, -5, 1], { meta: 'Haz 13 − 8.', ok: s => s.x === 5, si: '13 − 3 = 10, y 10 − 5 = 5.' }),
  q('¿Cuál suma comprueba que 13 − 8 = 5?', ['5 + 8 = 13', '13 + 8 = 21', '13 + 5 = 18'], 'La resta deshace la suma. Lo que quitaste, más lo que quedó, da lo que había.'),
  gen(0), gen(0),
  bloques('Desarmar una decena', 'Hay 32 y debes quitar 5, pero solo hay 2 unidades sueltas. Toca −1 y mira la barra verde.', { d: 3, u: 2 }, ['−1', '+1'], { meta: 'Quita 5.', ok: s => val(s) === 27, si: 'Una decena se abrió en 10 unidades. Eso es "pedir prestado".' }),
  q('Mides 172 cm y tu amiga 165 cm. ¿Qué cuenta dice cuánto más alto eres?', ['172 − 165', '172 + 165', '165 − 172'], 'Restar también mide la distancia entre dos números: aquí, 7 cm.'),
  gen(1), gen(1)
] },
{ id: 'multiplicar', tema: 'mult', icono: 'por', n: 'Multiplicar', sub: 'Filas iguales, áreas y cómo partir una cuenta difícil.', uso: 'Una pantalla de 1920 × 1080 tiene más de dos millones de puntos. Son filas por columnas, igual que tus cubos.', pasos: [
  { t: '3d', e: 'arreglo', h: 'Filas iguales', p: 'Multiplicar es contar grupos iguales sin ir de uno en uno. 3 × 4 son 3 filas de 4.', s: { f: 3, c: 4, mf: 6, mc: 8 }, ctl: [{ k: 'f', l: 'Filas', min: 1, max: 6 }, { k: 'c', l: 'Columnas', min: 1, max: 8 }], form: s => `${s.f} × ${s.c} = ${s.f * s.c}`, meta: 'Arma un rectángulo de 30 cubos.', ok: s => s.f * s.c === 30, si: '5 × 6 o 6 × 5: los dos tienen 30 cubos.' },
  { t: '3d', e: 'arreglo', h: 'Girar no cambia nada', p: 'Toca girar. Los cubos son los mismos, solo los ves de otro lado.', s: { f: 3, c: 6, g: 0, mf: 6, mc: 6 }, ctl: [{ b: 'Girar', f: s => ({ ...s, f: s.c, c: s.f, g: s.g + 1 }) }], form: s => `${s.f} × ${s.c} = ${s.f * s.c}`, meta: 'Gira el rectángulo.', ok: s => s.g > 0, si: '3 × 6 = 6 × 3. Si te sabes una tabla, ya te sabes la otra.' },
  gen(0), gen(0),
  { t: '3d', e: 'arreglo', h: 'Parte lo difícil', p: '4 × 13 parece difícil. Corta el rectángulo en dos pedazos fáciles y suma.', s: { f: 4, c: 13, k: 5, mf: 4, mc: 13 }, ctl: [{ k: 'k', l: 'Dónde cortar', min: 1, max: 12 }], form: s => `${s.f} × ${s.k} + ${s.f} × ${s.c - s.k}<br>${s.f * s.k} + ${s.f * (s.c - s.k)} = ${s.f * s.c}`, meta: 'Corta para que el pedazo amarillo tenga 10 columnas.', ok: s => s.k === 10, si: '40 + 12 = 52. Este corte se llama propiedad distributiva y lo vas a usar en todo el álgebra.' },
  gen(1), gen(1),
  q('Multiplicas un número por 0. ¿Qué queda?', ['0', 'El mismo número', '1'], 'Cero filas de cualquier cosa son cero cubos. Por 1, en cambio, queda igual.')
] },
{ id: 'dividir', tema: 'div', icono: 'entre', n: 'Dividir', sub: 'Repartir por igual y qué hacer con lo que sobra.', uso: 'La ley de Ohm es una división: corriente = voltaje ÷ resistencia.', pasos: [
  { t: '3d', e: 'reparto', h: 'Repartir por igual', p: 'Dividir es repartir sin favoritos: todas las cajas reciben lo mismo.', s: { n: 12, g: 4 }, ctl: [{ k: 'g', l: 'Cajas', min: 1, max: 6 }], form: s => `${s.n} ÷ ${s.g} = ${Math.floor(s.n / s.g)}${s.n % s.g ? ` y sobran ${s.n % s.g}` : ''}`, meta: 'Reparte 12 bolas para que toquen 6 por caja.', ok: s => s.g === 2, si: '12 ÷ 2 = 6. Con menos cajas, toca más en cada una.' },
  { t: '3d', e: 'reparto', h: 'A veces sobra', p: 'Con 20 bolas no siempre alcanza para todas. Lo que queda afuera se llama residuo.', s: { n: 20, g: 6 }, ctl: [{ k: 'g', l: 'Cajas', min: 2, max: 6 }], form: s => `${s.n} ÷ ${s.g} = ${Math.floor(s.n / s.g)}${s.n % s.g ? ` y sobran ${s.n % s.g}` : ''}`, meta: 'Busca cuántas cajas hacen que no sobre nada y toquen 5 por caja.', ok: s => s.g === 4, si: '20 ÷ 4 = 5 exacto. Por eso 4 es un divisor de 20.' },
  gen(0), gen(0),
  q('¿Qué multiplicación comprueba que 42 ÷ 6 = 7?', ['7 × 6 = 42', '42 × 6 = 252', '7 + 6 = 13'], 'Dividir deshace la multiplicación.'),
  gen(1), gen(1),
  q('¿Cuánto es 5 ÷ 0?', ['No se puede', '0', '5'], 'Tendrías que buscar un número que por 0 dé 5, y no existe. Más adelante, en cálculo, vas a ver qué pasa cerca del cero.')
] },
{ id: 'negativos', tema: 'neg', icono: 'hielo', n: 'Números negativos', sub: 'Del otro lado del cero: frío, deudas y sótanos.', uso: 'Un termómetro, una cuenta en rojo y la polaridad de una batería usan números negativos.', pasos: [
  recta('Hay números antes del cero', 'Si estás en 3 y te devuelves 5, no te quedas en el cero: sigues de largo.', { min: -8, max: 8, cada: 2, x: 3, x0: 3 }, [-1, -2, 1], { meta: 'Haz 3 − 5.', ok: s => s.x === -2, si: '3 − 5 = −2. Como si la temperatura bajara a 2 grados bajo cero.' }),
  q('¿Cuál temperatura es más baja?', ['−10 °C', '−2 °C', '0 °C'], 'Más a la izquierda en la recta es menor: −10 está más lejos del cero.'),
  recta('Salir de una deuda', 'Debes 6 y te pagan 10.', { min: -8, max: 8, cada: 2, x: -6, x0: -6 }, [1, 2, 5, -1], { meta: 'Haz −6 + 10.', ok: s => s.x === 4, si: 'Los primeros 6 tapan la deuda y quedan 4.' }),
  gen(0), gen(1),
  { t: '3d', e: 'fichas', h: 'Un + y un − se anulan', p: 'Cada ficha verde vale 1 y cada roja vale −1. Juntas valen cero.', s: { p: 5, n: 3, z: 0, m: 5 }, ctl: [{ b: 'Anular una pareja', f: s => s.z < Math.min(s.p, s.n) ? { ...s, z: s.z + 1 } : s }], form: s => `5 + (−3)${s.z === 3 ? ' = 2' : ''}`, meta: 'Anula todas las parejas.', ok: s => s.z === 3, si: 'Quedan 2 verdes: 5 + (−3) = 2. Sumar un negativo es restar.' },
  { t: '3d', e: 'fichas', h: 'Quitar un negativo', p: 'Aquí hay 2 verdes, más 3 parejas que valen cero: en total, 2. Ahora quita fichas rojas.', s: { p: 5, n: 3, z: 0, m: 5 }, ctl: [{ b: 'Quitar una roja', f: s => s.n ? { ...s, n: s.n - 1 } : s }], form: s => `2 − (−${3 - s.n}) = ${s.p - s.n}`, meta: 'Quita las 3 rojas y mira el total.', ok: s => s.n === 0, si: '2 − (−3) = 5. Quitar deudas te deja con más: menos por menos se vuelve más.' },
  gen(2), gen(3), gen(3)
] },
{ id: 'fracciones', tema: 'frac', icono: 'torta', n: 'Fracciones', sub: 'Partes iguales de un todo y fracciones que valen lo mismo.', uso: 'Las llaves de mecánica vienen en fracciones de pulgada: 1/2, 3/8, 5/16.', pasos: [
  { t: '3d', e: 'torta', h: 'Partes iguales', p: 'El número de abajo dice en cuántas partes iguales se corta. El de arriba, cuántas tomas.', s: { a: 1, b: 2 }, ctl: [{ k: 'b', l: 'Partes en total (abajo)', min: 1, max: 12 }, { k: 'a', l: 'Partes que tomas (arriba)', min: 0, max: 12 }], tope: s => s.a > s.b ? { ...s, a: s.b } : s, form: s => `{${s.a}/${s.b}}`, meta: 'Arma {3/8} de torta.', ok: s => s.a === 3 && s.b === 8, si: '8 pedazos iguales, y tomas 3. Se lee "tres octavos".' },
  gen(2),
  { t: '3d', e: 'torta', h: 'Distintas, pero iguales', p: 'La torta roja es {1/2}. Corta la amarilla de otra forma y toma la misma cantidad.', s: { a: 1, b: 2, c: 1, d: 6 }, ctl: [{ k: 'd', l: 'Partes de la amarilla', min: 3, max: 12 }, { k: 'c', l: 'Partes que tomas', min: 0, max: 12 }], tope: s => s.c > s.d ? { ...s, c: s.d } : s, form: s => `{1/2} ${s.c * 2 === s.d ? '=' : s.c * 2 > s.d ? '&lt;' : '&gt;'} {${s.c}/${s.d}}`, meta: 'Consigue que las dos midan lo mismo.', ok: s => s.c * 2 === s.d, si: 'Son fracciones equivalentes. Si multiplicas arriba y abajo por lo mismo, el valor no cambia.' },
  gen(0), gen(0),
  { t: '3d', e: 'torta', h: 'Más de una torta', p: 'Una fracción puede pasar de 1. Solo necesitas otra torta cortada igual.', s: { a: 2, b: 4, w: 2 }, ctl: [{ k: 'a', l: 'Cuartos que tomas', min: 0, max: 8 }], form: s => `{${s.a}/4}${s.a >= 4 ? ` = ${s.a / 4 | 0}${s.a % 4 ? ` y {${s.a % 4}/4}` : ''}` : ''}`, meta: 'Toma 7 cuartos.', ok: s => s.a === 7, si: '{7/4} es una torta completa y {3/4} más. También es 7 ÷ 4: una fracción es una división.' },
  gen(1), gen(1)
] },
{ id: 'sumafrac', tema: 'sumafrac', icono: 'tortas', n: 'Cuentas con fracciones', sub: 'Sumar pedazos de distinto tamaño y tomar una parte de otra parte.', uso: 'Dos resistencias en paralelo se calculan sumando fracciones: 1/R₁ + 1/R₂.', pasos: [
  gen(0),
  q('¿Por qué {1/4} + {2/4} no es {3/8}?', ['Porque los pedazos siguen siendo cuartos', 'Porque 4 + 4 no es 8', 'Porque falta multiplicar'], 'Tienes 3 pedazos del mismo tamaño: {3/4}. El número de abajo es el nombre del pedazo y no se suma.'),
  { t: '3d', e: 'cortes', h: 'Pedazos de distinto tamaño', p: 'Un medio y un tercio no se pueden contar juntos porque no miden igual. Busca un corte que les sirva a los dos.', s: { p: [1, 2], q: [1, 3], n: 4 }, ctl: [{ k: 'n', l: 'Cortar en partes iguales', min: 2, max: 12 }], form: s => s.n % 6 ? `Con ${s.n}, los bordes no coinciden` : `{1/2} = {${s.n / 2}/${s.n}} y {1/3} = {${s.n / 3}/${s.n}}`, meta: 'Haz que los cortes caigan justo en los bordes de los dos colores.', ok: s => s.n % 6 === 0, si: 'Con 6 partes, {1/2} son 3 y {1/3} son 2. En total, {5/6}. El 6 es el denominador común.' },
  gen(1), gen(1),
  { t: '3d', e: 'arreglo', h: 'La mitad de un tercio', p: 'Multiplicar fracciones es tomar una parte de otra parte. El bloque completo tiene 2 filas y 3 columnas: 6 cubos.', s: { f: 2, c: 3, k: 0, mf: 2, mc: 3, fijo: 1 }, ctl: [{ b: 'Tomar {1/3}: una columna', f: s => s.c === 3 ? { ...s, c: 1 } : s }, { b: 'De eso, tomar {1/2}: una fila', f: s => s.c === 1 ? { ...s, f: 1 } : { ...s, aviso: 'Primero toma el tercio.' } }], form: s => s.f === 1 ? '{1/2} × {1/3} = {1/6}' : s.c === 1 ? 'Te quedan 2 de 6 cubos: {1/3}' : '6 de 6 cubos', meta: 'Toma la mitad de un tercio.', ok: s => s.f === 1 && s.c === 1, si: 'Quedó 1 cubo de 6. Arriba por arriba y abajo por abajo.' },
  gen(2), gen(2),
  q('¿Cuántos pedazos de {1/4} caben en 3 tortas?', ['12', '3', '{3/4}'], '3 ÷ {1/4} = 3 × 4 = 12. Dividir entre una fracción es multiplicar por la fracción volteada.')
] },
{ id: 'porcentajes', tema: 'porc', icono: 'porciento', n: 'Decimales y porcentajes', sub: 'Tres formas de escribir la misma parte.', uso: 'Una resistencia de 470 Ω con 5 % de tolerancia puede medir 23,5 Ω más o menos.', pasos: [
  { t: '3d', e: 'cien', h: 'De cada cien', p: 'La placa tiene 100 cuadritos. Por ciento quiere decir "de cada cien".', s: { n: 10 }, ctl: [{ k: 'n', l: 'Cuadritos', min: 0, max: 100 }], form: s => `${s.n} % = {${s.n}/100} = ${N(s.n / 100).replace('.', ',')}`, meta: 'Llena la cuarta parte de la placa.', ok: s => s.n === 25, si: '{1/4} = 25 % = 0,25. Son tres nombres para la misma cantidad.' },
  { t: 'une', h: 'Une los que valen lo mismo', pares: [['{1/2}', '50 %'], ['{3/4}', '0,75'], ['{1/10}', '10 %'], ['{1/5}', '0,2']], por: 'Cada pareja es la misma parte del todo, escrita de dos formas.' },
  gen(1), gen(1),
  { t: '3d', e: 'cien', h: 'Décimos y centésimos', p: 'Cada fila completa es un décimo: 0,1. Cada cuadrito es un centésimo: 0,01.', s: { n: 0 }, ctl: [{ b: '+0,1', f: s => s.n <= 90 ? { n: s.n + 10 } : s }, { b: '+0,01', f: s => s.n < 100 ? { n: s.n + 1 } : s }, { b: '−0,1', f: s => s.n >= 10 ? { n: s.n - 10 } : s }, { b: '−0,01', f: s => s.n ? { n: s.n - 1 } : s }], form: s => String(s.n / 100).replace('.', ','), meta: 'Arma 0,4. Después compáralo con 0,35.', ok: s => s.n === 40, si: '0,4 son 40 cuadritos y 0,35 son 35. Más cifras no quiere decir más grande.' },
  gen(2), gen(0), gen(0),
  q('Algo cuesta $ 80.000 y tiene 25 % de descuento. ¿Cuánto pagas?', ['$ 60.000', '$ 20.000', '$ 55.000'], 'El 25 % de 80.000 es 20.000. Eso es lo que te rebajan: pagas 80.000 − 20.000.')
] },
{ id: 'potencias', tema: 'pot', icono: 'potencia', n: 'Potencias y raíces', sub: 'Cuadrados y cubos de verdad, y cómo devolverse.', uso: 'La potencia que gasta una resistencia es R × I². Si duplicas la corriente, se calienta cuatro veces más.', pasos: [
  { t: '3d', e: 'potencia', h: 'Un número al cuadrado', p: '4² se lee "cuatro al cuadrado" porque forma un cuadrado: 4 filas de 4.', s: { n: 2, d: 2, mn: 8, md: 2 }, ctl: [{ k: 'n', l: 'Lado', min: 1, max: 8 }], form: s => `${s.n}² = ${s.n} × ${s.n} = ${s.n * s.n}`, meta: 'Arma 6².', ok: s => s.n === 6, si: '6² = 36. El 2 dice cuántas veces aparece el 6 en la multiplicación.' },
  { t: '3d', e: 'potencia', h: 'Un número al cubo', p: 'Con un 3 arriba el cuadrado crece hacia arriba y se vuelve un cubo.', s: { n: 3, d: 1, mn: 5, md: 3 }, ctl: [{ k: 'd', l: 'Exponente', min: 1, max: 3 }, { k: 'n', l: 'Base', min: 1, max: 5 }], form: s => `${s.n}${['', '', '²', '³'][s.d]} = ${Array(s.d).fill(s.n).join(' × ')}${s.d > 1 ? ' = ' + s.n ** s.d : ''}`, meta: 'Arma 4³.', ok: s => s.n === 4 && s.d === 3, si: '4 × 4 × 4 = 64. Las potencias crecen muy rápido.' },
  gen(0), gen(0),
  { t: '3d', e: 'potencia', h: 'La raíz se devuelve', p: '√49 pregunta: si tienes 49 cubos en un cuadrado, ¿cuánto mide el lado?', s: { n: 3, d: 2, mn: 8, md: 2 }, ctl: [{ k: 'n', l: 'Lado', min: 1, max: 8 }], form: s => `${s.n * s.n} ${s.n * s.n === 1 ? 'cubo' : 'cubos'}`, meta: 'Encuentra √49.', ok: s => s.n === 7, si: '√49 = 7, porque 7 × 7 = 49.' },
  gen(1), gen(1), gen(2),
  q('¿Cuánto es (−3)²?', ['9', '−9', '−6'], '(−3) × (−3) = 9. Un número negativo al cuadrado siempre queda positivo.')
] },
{ id: 'orden', tema: 'orden', icono: 'orden', n: 'Qué va primero', sub: 'El orden de las operaciones, para que todos lleguemos al mismo resultado.', uso: 'Los lenguajes de programación y las calculadoras científicas siguen este mismo orden.', pasos: [
  q('Una persona dice que 2 + 3 × 4 es 20 y otra dice que es 14. ¿Quién tiene razón?', ['La que dice 14', 'La que dice 20', 'Las dos'], '3 × 4 son tres filas de cuatro: 12 cubos. Con los 2 sueltos son 14. La multiplicación ya es un grupo armado.'),
  { t: 'orden', h: 'Toca la cuenta que va primero', p: 'Primero × y ÷. Después + y −.', x: '5 + 2 × 6 − 3', por: '5 + 12 − 3 = 14.' },
  { t: 'orden', h: 'Los paréntesis mandan', p: 'Lo que está dentro del paréntesis se resuelve antes que todo lo demás.', x: '( 8 − 2 ) × 3 + 4', por: '6 × 3 = 18, y 18 + 4 = 22.' },
  gen(0), gen(1),
  { t: 'orden', h: 'Con potencias', p: 'El orden completo: paréntesis, potencias, × y ÷, + y −. Si hay empate, de izquierda a derecha.', x: '2 × ( 7 − 4 ) ^ 2 ÷ 6', por: '(7 − 4) = 3, 3² = 9, 2 × 9 = 18, y 18 ÷ 6 = 3.' },
  gen(3), gen(2), gen(2)
] },
{ id: 'incognita', tema: 'incog', icono: 'balanza', n: 'La caja misteriosa', sub: 'Tu primera ecuación: aquí empieza el álgebra.', uso: 'Despejar R de V = I × R es exactamente lo que vas a hacer con esta balanza.', pasos: [
  balanza('¿Cuánto hay en la caja?', 'La balanza está en equilibrio: los dos lados pesan lo mismo. La caja x esconde un número.', { izq: [1, 3], der: [0, 8], x: 5 }, ambos, { meta: 'Deja la caja sola y la balanza equilibrada.', si: 'Quitaste 3 de cada lado: x = 5. Acabas de resolver x + 3 = 8.' }),
  q('¿Por qué hay que quitar lo mismo de los dos lados?', ['Para que siga en equilibrio', 'Para que quede más corto', 'Porque la caja pesa más'], 'El signo = es una balanza. Si tocas solo un lado, deja de ser verdad.'),
  gen(0), gen(3),
  balanza('Varias cajas iguales', 'Hay 3 cajas iguales y pesan 12 en total. 3x quiere decir 3 × x.', { izq: [3, 0], der: [0, 12], x: 4 }, [partir(2), partir(3), partir(4)], { meta: 'Encuentra cuánto pesa una sola caja.', si: '12 repartido en 3 cajas: x = 4.' }),
  gen(1),
  balanza('Dos pasos', 'Ahora hay de todo. Primero deja las cajas solas y después reparte.', { izq: [2, 3], der: [0, 11], x: 4 }, [...ambos, partir(2)], { meta: 'Resuelve 2x + 3 = 11.', si: '2x = 8, entonces x = 4. Comprueba: 2 × 4 + 3 = 11.' }),
  gen(2), gen(2),
  balanza('Cajas en los dos lados', 'También puedes quitar una caja, si la quitas de los dos lados.', { izq: [3, 1], der: [1, 7], x: 3 }, [...ambos, { b: '−x a la izquierda', f: bal('izq', 0, -1) }, { b: '−x a la derecha', f: bal('der', 0, -1) }, partir(2)], { meta: 'Resuelve 3x + 1 = x + 7.', si: 'x = 3. Comprueba: 3 × 3 + 1 = 10 y 3 + 7 = 10. Ya estás haciendo álgebra.' })
] },
{ id: 'examen', tema: null, icono: 'estrella', n: 'Examen del capítulo', sub: '12 preguntas, una de cada tema. Con 10 correctas apruebas. ¿Ya sabes todo esto? Preséntalo de una vez y sáltate el capítulo.', examen: 1, pasos: [] }
];

export const CAPITULOS = [
  { n: 'Números y operaciones', t: 'Contar, las cuatro operaciones, negativos, fracciones, potencias y la primera ecuación.', p: 'La base de todo lo demás.', listo: 1 },
  { n: 'Álgebra', t: 'Expresiones, ecuaciones, desigualdades, sistemas de ecuaciones, factorización y cuadráticas.', p: 'Despejar una fórmula y calcular circuitos con varias mallas.' },
  { n: 'Geometría', t: 'Ángulos, triángulos, Pitágoras, áreas, volúmenes y geometría en el plano cartesiano.', p: 'Diseñar piezas, planos y placas.' },
  { n: 'Estadística y probabilidad', t: 'Promedios, dispersión, gráficas, probabilidad, distribución normal y regresión.', p: 'Entender medidas, errores de sensores y datos.' },
  { n: 'Funciones y trigonometría', t: 'Gráficas, exponenciales, logaritmos, seno, coseno, vectores y números complejos.', p: 'Describir señales, ondas y corriente alterna.' },
  { n: 'Cálculo diferencial', t: 'Límites, derivadas, máximos y mínimos, razones de cambio.', p: 'Saber qué tan rápido cambia algo y encontrar lo óptimo.' },
  { n: 'Cálculo integral', t: 'Áreas bajo la curva, técnicas de integración, aplicaciones.', p: 'Pasar de potencia a energía, o de velocidad a distancia.' },
  { n: 'Cálculo avanzado', t: 'Sucesiones, series, Taylor, integrales impropias, coordenadas polares.', p: 'Así calcula una calculadora el seno.' },
  { n: 'Álgebra lineal', t: 'Matrices, determinantes, espacios vectoriales, valores propios.', p: 'Gráficos 3D, robótica e inteligencia artificial.' },
  { n: 'Cálculo multivariado', t: 'Superficies, derivadas parciales, gradiente, integrales dobles y triples, campos vectoriales.', p: 'Campos eléctricos y magnéticos, calor y fluidos.' },
  { n: 'Ecuaciones diferenciales', t: 'Primer y segundo orden, sistemas, transformada de Laplace.', p: 'La carga de un condensador, un resorte, el control de un motor.' },
  { n: 'Matemáticas para ingeniería', t: 'Fourier, variable compleja, métodos numéricos y ecuaciones en derivadas parciales.', p: 'Filtros, señales, simulación y control.' }
];
export const REGLAS = [
  ['Valor posicional', '347 = 3 × 100 + 4 × 10 + 7'], ['El orden no importa al sumar o multiplicar', 'a + b = b + a<br>a × b = b × a'], ['Distributiva', 'a × (b + c) = a × b + a × c'], ['Restar un negativo', 'a − (−b) = a + b'], ['Signos al multiplicar', '(−) × (−) = +<br>(−) × (+) = −'],
  ['Fracciones equivalentes', '{a/b} = {a×n/b×n}'], ['Sumar fracciones', '{a/b} + {c/b} = {a+c/b}'], ['Multiplicar fracciones', '{a/b} × {c/d} = {a×c/b×d}'], ['Dividir fracciones', '{a/b} ÷ {c/d} = {a/b} × {d/c}'], ['Porcentaje', 'p % de n = n × {p/100}'], ['Potencia y raíz', 'a² = a × a<br>√(a²) = a, si a no es negativo'], ['Orden', 'Paréntesis, potencias,<br>× y ÷, + y −'], ['Ecuación', 'Lo que hagas a un lado, hazlo al otro']
];
export const GLOSARIO = [
  ['Cociente', 'El resultado de una división. En 20 ÷ 4 = 5, el cociente es 5.'], ['Cuadrado de un número', 'El número multiplicado por sí mismo. 5² = 25.'], ['Decena', 'Un grupo de diez unidades.'], ['Denominador', 'El número de abajo en una fracción. Dice en cuántas partes iguales se cortó el todo.'], ['Denominador común', 'Un corte que les sirve a dos fracciones a la vez, para poder sumarlas.'], ['Divisor', 'Número que divide a otro sin que sobre nada. 4 es divisor de 20.'], ['Ecuación', 'Una igualdad con algo desconocido. Resolverla es encontrar qué valor la hace verdadera.'], ['Exponente', 'El número pequeño de arriba en una potencia. Dice cuántas veces se multiplica la base.'], ['Factor', 'Cada uno de los números que se multiplican.'], ['Fracción equivalente', 'Una fracción escrita distinto que vale lo mismo: {1/2} y {3/6}.'], ['Incógnita', 'El valor que no conoces. Casi siempre se llama x.'], ['Múltiplo', 'El resultado de multiplicar un número por un entero. 12 es múltiplo de 3.'], ['Numerador', 'El número de arriba en una fracción. Dice cuántas partes tomas.'], ['Número entero', 'Los de contar, el cero y los negativos: … −2, −1, 0, 1, 2 …'], ['Porcentaje', 'Una parte de cada cien.'], ['Producto', 'El resultado de una multiplicación.'], ['Raíz cuadrada', 'El número que, multiplicado por sí mismo, da el que tienes. √49 = 7.'], ['Residuo', 'Lo que sobra al dividir.']
];
export const FUENTES = [
  ['Ahora: números', [['Khan Academy en español', 'https://es.khanacademy.org/', 'Videos y ejercicios desde aritmética'], ['PhET: igualdad de fracciones', 'https://phet.colorado.edu/es/simulations/fractions-equality', 'Simulación de la Universidad de Colorado']]],
  ['Después: álgebra, funciones y estadística', [['Precálculo, 2.ª edición', 'https://openstax.org/books/prec%C3%A1lculo-2ed/pages/prefacio', 'Libro gratuito de OpenStax, en español'], ['Introducción a la estadística', 'https://openstax.org/books/introducci%C3%B3n-estad%C3%ADstica/pages/prefacio', 'Libro gratuito de OpenStax, en español']]],
  ['Más adelante: cálculo y ecuaciones diferenciales', [['Cálculo, volumen 1', 'https://openstax.org/books/c%C3%A1lculo-volumen-1/pages/prefacio', 'Libro gratuito de OpenStax, en español'], ['Cálculo, volumen 2', 'https://openstax.org/books/c%C3%A1lculo-volumen-2/pages/prefacio', 'Integrales y series. OpenStax, en español'], ['Ecuaciones diferenciales, 18.03SC', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/pages/syllabus/', 'Curso completo del MIT, en inglés']]]
];
