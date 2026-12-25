// Direcional do polegar esquerdo: base fixa, 8 direções. A direção sai em relação à tela (x para a direita, y para baixo).
const RAIO = 42;     // até onde o botão do meio acompanha o dedo
const MORTO = 11;    // perto do centro ainda não anda
const FOLGA = 0.12;  // quanto precisa passar da divisa para trocar de direção, em radianos
const OITAVO = Math.PI / 4;

export function criarDirecional(el, ponto, aoComecar) {
  const base = el.querySelector('.base'), pino = el.querySelector('.pino');
  let dedo = null, cx = 0, cy = 0, lado = null, direcao = null;

  function mover(e) {
    const p = ponto(e.clientX, e.clientY), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy), k = Math.min(1, RAIO / (d || 1));
    pino.style.transform = `translate(${(dx * k).toFixed(1)}px,${(dy * k).toFixed(1)}px)`;
    if (d < MORTO) { lado = null; direcao = null; delete base.dataset.lado; return; }
    const a = Math.atan2(dy, dx), novo = (Math.round(a / OITAVO) + 8) % 8;
    if (lado !== null) { const dif = a - lado * OITAVO; if (Math.abs(Math.atan2(Math.sin(dif), Math.cos(dif))) < OITAVO / 2 + FOLGA) return; }
    lado = novo; direcao = { x: Math.cos(lado * OITAVO), y: Math.sin(lado * OITAVO) }; base.dataset.lado = lado;
  }
  function soltar() {
    if (dedo !== null) { const d = dedo; dedo = null; try { el.releasePointerCapture(d); } catch { /* já saiu */ } }
    lado = null; direcao = null; delete base.dataset.lado; pino.style.transform = ''; el.classList.remove('usando');
  }
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (dedo !== null) return;
    const r = base.getBoundingClientRect(), c = ponto(r.left + r.width / 2, r.top + r.height / 2);
    cx = c.x; cy = c.y; dedo = e.pointerId; el.classList.add('usando');
    try { el.setPointerCapture(dedo); } catch { /* já saiu */ }
    aoComecar(); mover(e);
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerId === dedo) mover(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, (e) => { if (e.pointerId === dedo) soltar(); });
  return { soltar, get direcao() { return direcao; } };
}
