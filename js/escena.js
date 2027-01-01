// Escenario 3D: un solo lienzo para la ruta y para las lecciones. Las escenas de cada tema están en manipulables.js.
import * as T from '../lib/three.module.min.js';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { ESCENAS } from './manipulables.js';
import { V, mat, malla, cubo, C, uno, MINIS, ADORNOS } from './piezas.js';

const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
export function crearEscenario(canvas, etiquetas) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .8;
  const esc = new T.Scene(); esc.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; esc.environmentIntensity = .7;
  const AZUL = new T.Color(0x2b5cff), HONDO = new T.Color(0x1c3bb8); esc.background = AZUL;
  const sol = new T.DirectionalLight(0xffffff, 2.3); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0005; sol.shadow.normalBias = .04; esc.add(sol, sol.target);
  const piso = new T.Mesh(new T.PlaneGeometry(600, 600), new T.ShadowMaterial({ opacity: .26 })); piso.rotation.x = -Math.PI / 2; piso.position.y = -.01; piso.receiveShadow = true; esc.add(piso);
  // el piso es una hoja cuadriculada
  const cuadro1 = document.createElement('canvas'); cuadro1.width = cuadro1.height = 128; const cx = cuadro1.getContext('2d'); cx.fillStyle = '#000'; cx.fillRect(0, 0, 128, 128); cx.fillStyle = '#fff'; cx.fillRect(0, 0, 128, 4); cx.fillRect(0, 0, 4, 128);
  const papel = new T.CanvasTexture(cuadro1); papel.wrapS = papel.wrapT = T.RepeatWrapping; papel.repeat.set(300, 300); papel.anisotropy = 8;
  const hoja = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshBasicMaterial({ color: 0xffffff, alphaMap: papel, transparent: true, opacity: .2, depthWrite: false, toneMapped: false })); hoja.rotation.x = -Math.PI / 2; hoja.position.y = -.03; esc.add(hoja);
  const persp = new T.PerspectiveCamera(30, 1, .5, 400), orto = new T.OrthographicCamera(-1, 1, 1, -1, .1, 400);
  let cam = persp, W = 1, H = 1, raiz = new T.Group(), pulso = null, ruta = null, actual = null, vivo = false, marcas = []; esc.add(raiz);
  const caja = s => { Object.assign(sol.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 140 }); sol.shadow.camera.updateProjectionMatrix(); };
  function limpiar() { raiz.traverse(o => { if (o.geometry && !o.geometry.userData.fija) o.geometry.dispose(); }); esc.remove(raiz); raiz = new T.Group(); esc.add(raiz); etiquetas.innerHTML = ''; marcas = []; pulso = null; ruta = null; actual = null; }
  function marca(pos, html, cls = '') { const e = document.createElement('span'); e.className = 'marca ' + cls; e.innerHTML = html; etiquetas.append(e); const m = { e, pos, set(t) { if (e.innerHTML !== t) e.innerHTML = t; }, ver(v) { e.hidden = !v; }, quitar() { e.remove(); marcas = marcas.filter(x => x !== m); } }; marcas.push(m); return m; }

  // ---------- cámara que gira alrededor ----------
  const o = { th: 0, ph: .9, zoom: 1, c: V(0, 0, 0), h: V(8, 2, 8), d: 40, a: { th: 0, ph: .9, zoom: 1 }, casa: { th: 0, ph: .9, zoom: 1 } }, tmp = V(0, 0, 0);
  function poner(d) { persp.position.set(o.c.x + d * Math.sin(o.ph) * Math.sin(o.th), o.c.y + d * Math.cos(o.ph), o.c.z + d * Math.sin(o.ph) * Math.cos(o.th)); persp.lookAt(o.c); persp.updateMatrixWorld(); }
  function encuadrar() { // la distancia más corta a la que cabe toda la escena
    const g = { th: o.th, ph: o.ph }; Object.assign(o, o.casa); persp.aspect = W / H; persp.updateProjectionMatrix(); let lo = 4, hi = 260;
    for (let k = 0; k < 22; k++) { const d = (lo + hi) / 2; poner(d); let m = 0; for (let i = 0; i < 8; i++) { tmp.set(o.c.x + (i & 1 ? 1 : -1) * o.h.x, o.c.y + (i & 2 ? 1 : -1) * o.h.y, o.c.z + (i & 4 ? 1 : -1) * o.h.z).project(persp); m = Math.max(m, Math.abs(tmp.x), Math.abs(tmp.y), tmp.z > 1 ? 9 : 0); } m > .92 ? lo = d : hi = d; }
    o.d = hi; o.th = g.th; o.ph = g.ph;
  }
  const limites = () => { o.a.ph = Math.max(.05, Math.min(1.45, o.a.ph)); o.a.zoom = Math.max(.6, Math.min(2.6, o.a.zoom)); };
  const dedos = new Map(); let pinza = 0;
  canvas.addEventListener('pointerdown', e => { if (ruta) return; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { const [a, b] = [...dedos.values()]; pinza = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  canvas.addEventListener('pointermove', e => {
    const p = dedos.get(e.pointerId); if (!p) return; dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) { const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); o.a.zoom *= d / (pinza || d); pinza = d; } else { o.a.th -= (e.clientX - p[0]) * .008; o.a.ph -= (e.clientY - p[1]) * .006; } limites();
  });
  for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, e => dedos.delete(e.pointerId));
  canvas.addEventListener('wheel', e => { if (ruta) return; e.preventDefault(); o.a.zoom *= Math.exp(-e.deltaY * .0012); limites(); }, { passive: false });
  canvas.addEventListener('keydown', e => { const d = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.15], ArrowDown: [0, .15] }[e.key]; if (!d || ruta) return; e.preventDefault(); o.a.th += d[0]; o.a.ph += d[1]; limites(); });

  // ---------- piezas que se deslizan hasta su sitio ----------
  const moviles = new Set();
  // pone un destino; d es la espera en segundos y s el tamaño
  function mover(x, p, { s = 1, d = 0, ya = false } = {}) { const u = x.userData; u.p = p; u.s = s; u.d = d; if (ya || quieto) { x.position.copy(p); x.scale.setScalar(Math.max(s, .0001)); x.visible = s > 0; } else { if (s > 0) x.visible = true; moviles.add(x); } }
  function deslizar(dt) { const k = Math.min(1, dt * 9); for (const x of moviles) { const u = x.userData; if (u.d > 0) { u.d -= dt; continue; } x.position.lerp(u.p, k); const s = x.scale.x + (u.s - x.scale.x) * k; x.scale.setScalar(Math.max(s, .0001)); if (x.position.distanceToSquared(u.p) < 1e-5 && Math.abs(s - u.s) < .004) { x.position.copy(u.p); x.scale.setScalar(Math.max(u.s, .0001)); x.visible = u.s > 0; moviles.delete(x); } } }

  function mostrar(nombre, estado) {
    limpiar(); moviles.clear(); cam = persp; const x = ESCENAS[nombre]({ raiz, marca, mover, quieto, V }, estado); actual = x; x.poner(estado, true); pulso = x.pulso;
    o.c.copy(x.centro); o.h.copy(x.mitad); o.casa = { th: x.th ?? .35, ph: x.ph ?? .95, zoom: 1 }; Object.assign(o.a, o.casa); Object.assign(o, o.casa); caja(Math.max(x.mitad.x, x.mitad.z) + 8); encuadrar(); if (!quieto) { o.zoom = .84; o.th += .3; }
  }

  // ---------- la ruta ----------
  const INCL = .92;
  function camino(r) { // r: { nodos:[{x,y,icono,st}], px, w, heroe:{x,y,s}, hasta, adornos } en píxeles de la página
    limpiar(); moviles.clear(); cam = orto; const S = r.px, sn = Math.sin(INCL), P = (x, y) => V((x - r.w / 2) / S, 0, y / (S * sn)); ruta = { S, sn };
    const pts = r.nodos.map(n => P(n.x, n.y)), giran = [];
    pts.slice(1).forEach((b, i) => { const a = pts[i], dz = (b.z - a.z) / 2, hecho = i < r.hasta; // trazo de lápiz: punteado lo que falta
      const c = new T.CubicBezierCurve3(a.clone().setY(.2), V(a.x, .2, a.z + dz), V(b.x, .2, b.z - dz), b.clone().setY(.2));
      if (hecho) raiz.add(malla(new T.TubeGeometry(c, 40, .36, 10), mat(C.amarillo))); else for (let k = 1; k < 9; k++) { const t = malla(new T.SphereGeometry(.3, 14, 10), mat(0xa9bdff)); t.position.copy(c.getPoint(k / 9)); raiz.add(t); } });
    r.nodos.forEach((n, i) => { const g = new T.Group(); g.position.copy(pts[i]); const f = n.st === 'cerrado', b = cubo(5, 1, 5, mat(f ? 0x7f9cff : n.st === 'hecho' ? C.menta : n.st === 'ahora' ? C.coral : 0x7f9cff), .35), t = cubo(4.1, .3, 4.1, mat(f ? 0xc9d5ff : 0xffffff), .14); b.position.y = .5; t.position.y = 1.05; g.add(b, t); g.rotation.y = .2 * (i % 2 ? 1 : -1); raiz.add(g); giran.push({ g, n, i, z: pts[i].z }); });
    const U = uno(); U.scale.setScalar(r.heroe.s); U.position.copy(P(r.heroe.x, r.heroe.y)); raiz.add(U); U.rotation.x = -.36;
    (r.adornos || []).forEach((d, i) => { const g = new T.Group(), a = ADORNOS[d.tipo ?? i % ADORNOS.length](); g.add(a); g.scale.setScalar(d.s || 1); g.position.copy(P(d.x, d.y)); raiz.add(g); giran.push({ g, adorno: a, i, z: g.position.z }); });
    pulso = (dt, t) => { if (quieto) t = 0; U.userData.vivir(t); U.position.y = Math.abs(Math.sin(t * 2.2)) * .5; U.rotation.y = Math.sin(t * .8) * .3; const medio = orto.position.z - 120 * Math.cos(INCL), cerca = H / (S * sn) * .5 + 10;
      for (const s of giran) { s.g.visible = Math.abs(s.z - medio) < cerca; if (!s.g.visible) continue; if (s.adorno) { s.adorno.rotation.y = s.i * 1.3 + t * .25; continue; } if (!s.h) { s.h = new T.Group(); s.h.add(MINIS[s.n.icono]()); s.h.position.y = 3.1; s.h.rotation.x = -.35; s.g.add(s.h); } s.h.rotation.y = Math.sin(t * .9 + s.i) * .5; if (s.n.st === 'ahora') s.h.position.y = 3.3 + .3 * Math.sin(t * 3); } };
    caja(30); seguir();
  }
  function seguir() { if (!ruta) return; const { S, sn } = ruta, z = (scrollY + H / 2) / (S * sn), D = 120; Object.assign(orto, { left: -W / 2 / S, right: W / 2 / S, top: H / 2 / S, bottom: -H / 2 / S, far: 300 }); orto.position.set(0, D * Math.sin(INCL), z + D * Math.cos(INCL)); orto.lookAt(0, 0, z); orto.updateProjectionMatrix(); sol.target.position.set(0, 0, z); }
  function medir() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; R.setSize(W, H, false); if (!ruta) encuadrar(); }
  let antes = 0;
  function cuadro(ahora) {
    if (!vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.05, (ahora - antes) / 1000 || 0), t = ahora / 1000; antes = ahora; medir(); seguir(); deslizar(dt); pulso?.(dt, t); esc.background = ruta ? AZUL : HONDO;
    if (!ruta) { const k = quieto ? 1 : Math.min(1, dt * 12); for (const p of ['th', 'ph', 'zoom']) o[p] += (o.a[p] - o[p]) * k; poner(o.d / o.zoom); sol.target.position.copy(o.c); }
    sol.position.copy(sol.target.position).add(tmp.set(-14, 34, 12)); sol.target.updateMatrixWorld();
    for (const { e, pos } of marcas) { if (e.hidden) continue; tmp.copy(pos).project(cam); e.style.transform = `translate(${((tmp.x + 1) / 2 * W).toFixed(1)}px,${((1 - tmp.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)`; }
    R.render(esc, cam);
  }
  return { mostrar, camino, poner: s => actual?.poner(s, false), vista() { const arriba = o.a.ph < .15; Object.assign(o.a, arriba ? o.casa : { th: 0, ph: .06 }); }, zoom(k) { o.a.zoom *= k; limites(); }, prender() { if (!vivo) { vivo = true; requestAnimationFrame(cuadro); } }, apagar() { vivo = false; } };
}
