// Traduz dedos e mouse em pedidos do jogo.
// Um dedo: toque curto = tocar; segurar ou arrastar = seguir. Dois dedos: girar e pinçar.
// Mouse: esquerdo como um dedo, direito arrastando gira, roda aproxima.

const TREME = 12;       // px que o dedo pode mexer e ainda ser um toque
const SEGURA = 180;     // ms até virar "seguir"
const GIRO = 0.0065;    // radianos por px

export function ligarToque(el, { tocar, seguir, soltar, girar, aproximar }) {
  const dedos = new Map();
  let modo = null, relogio = 0; // null, 'espera', 'segue', 'dois', 'giro', 'nada'
  let antes = null;

  const par = () => {
    const [a, b] = [...dedos.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(20, Math.hypot(b.x - a.x, b.y - a.y)), a: Math.atan2(b.y - a.y, b.x - a.x) };
  };
  const comecaSeguir = () => {
    if (modo !== 'espera') return;
    const [d] = dedos.values(); modo = 'segue'; seguir(d.x, d.y);
  };

  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (e.pointerType === 'mouse' && dedos.size) return;
    try { el.setPointerCapture(e.pointerId); } catch { /* o ponteiro já saiu */ }
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    clearTimeout(relogio);
    if (e.pointerType === 'mouse' && (e.button === 2 || e.ctrlKey)) { modo = 'giro'; return; }
    if (dedos.size === 1) { modo = 'espera'; relogio = setTimeout(comecaSeguir, SEGURA); }
    else { if (modo === 'segue') soltar(true); modo = dedos.size === 2 ? 'dois' : 'nada'; if (modo === 'dois') antes = par(); }
  });

  el.addEventListener('pointermove', (e) => {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    const dx = e.clientX - d.x; d.x = e.clientX; d.y = e.clientY;
    if (modo === 'giro') girar(-dx * GIRO);
    else if (modo === 'espera') { if (Math.hypot(d.x - d.x0, d.y - d.y0) > TREME) { clearTimeout(relogio); comecaSeguir(); } }
    else if (modo === 'segue') seguir(d.x, d.y);
    else if (modo === 'dois') {
      const p = par(); let volta = p.a - antes.a;
      volta = Math.atan2(Math.sin(volta), Math.cos(volta));
      girar(volta - (p.x - antes.x) * GIRO); aproximar(antes.d / p.d); antes = p;
    }
  });

  const fim = (cancelado) => (e) => {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    dedos.delete(e.pointerId); clearTimeout(relogio);
    if (modo === 'espera' && !cancelado) tocar(d.x0, d.y0);
    if (modo === 'segue') soltar(false);
    modo = dedos.size ? 'nada' : null; // o dedo que sobrou de um gesto não move o boneco
  };
  el.addEventListener('pointerup', fim(false));
  el.addEventListener('pointercancel', fim(true));
  el.addEventListener('lostpointercapture', fim(true));
  addEventListener('blur', () => { clearTimeout(relogio); if (modo === 'segue') soltar(true); dedos.clear(); modo = null; });

  el.addEventListener('wheel', (e) => { e.preventDefault(); aproximar(Math.exp(Math.max(-100, Math.min(100, e.deltaY)) * 0.0016)); }, { passive: false });
  // o Safari ainda tenta dar zoom e abrir menu por conta própria
  for (const n of ['contextmenu', 'gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, (e) => e.preventDefault(), { passive: false });
  el.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
}
