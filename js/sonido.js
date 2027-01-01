// Sonidos hechos en el momento, sin archivos. El navegador solo deja sonar después de un toque.
let ac = null, mudo = false;
const despertar = () => { if (mudo) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} };
if (typeof window !== 'undefined') { addEventListener('pointerdown', despertar, { capture: true, passive: true }); addEventListener('keydown', despertar, { capture: true }); }
function nota(f, en, dura, vol = .08, tipo = 'triangle', hasta) {
  if (mudo || !ac || ac.state !== 'running') return;
  const t = ac.currentTime + en, o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dura);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dura + .02);
}
export const son = {
  get mudo() { return mudo; }, set mudo(v) { mudo = !!v; },
  toque() { nota(520, 0, .06, .05); }, salto(i = 0) { nota(420 + i * 24, 0, .09, .06, 'triangle', 620 + i * 24); },
  junta() { nota(392, 0, .1); nota(523, .07, .1); nota(784, .14, .2); },
  bien() { nota(660, 0, .12); nota(880, .09, .22); }, mal() { nota(260, 0, .18, .07, 'triangle', 180); },
  gana() { [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .1, .3)); }
};
