// Qué cuenta se puede hacer primero en una expresión sin cambiar el resultado.
const F = { '+': 1, '−': 1, '×': 2, '÷': 2, '^': 3 };
export const partir = t => t.split(' ');
const num = t => /^−?\d+$/.test(t), val = t => +t.replace('−', '-');
export const esOp = (e, i) => e[i] in F;
export function cierra(e) { // quita paréntesis que solo guardan un número
  for (let i = 0; i + 2 < e.length; i++) if (e[i] === '(' && num(e[i + 1]) && e[i + 2] === ')') return cierra([...e.slice(0, i), e[i + 1], ...e.slice(i + 3)]); return e;
}
export function puede(e, i) { // '' si se puede; si no, la razón
  const o = e[i]; if (!num(e[i - 1] || '') || !num(e[i + 1] || '')) return 'Ahí hay un paréntesis pendiente. Resuélvelo primero.';
  let d = 0; for (let k = 0; k < i; k++) d += e[k] === '(' ? 1 : e[k] === ')' ? -1 : 0; if (!d && e.includes('(')) return 'Empieza por lo que está dentro del paréntesis.';
  const a = e[i - 2], b = e[i + 2]; if (F[b] > F[o] || F[a] > F[o]) return F[b] === 3 || F[a] === 3 ? 'La potencia va primero.' : 'La multiplicación y la división van antes que la suma y la resta.';
  if (F[a] === F[o] && !(a === o && (o === '+' || o === '×')) && !(a === '+' && o === '−')) return 'Tienen la misma fuerza: ve de izquierda a derecha.';
  return '';
}
export function hacer(e, i) { const a = val(e[i - 1]), b = val(e[i + 1]), r = { '+': a + b, '−': a - b, '×': a * b, '÷': a / b, '^': a ** b }[e[i]]; return cierra([...e.slice(0, i - 1), String(r).replace('-', '−'), ...e.slice(i + 2)]); }
