// Em que tela o jogo está: 'computador', 'em-pe' ou 'deitado'. A classe vai no <html> e o CSS faz o resto.
// "Deitar a tela" gira a página inteira 90 graus para quem está com a rotação do aparelho travada.
const raiz = document.documentElement;

export function criarTela(aoMudar) {
  const dedo = matchMedia('(hover: none) and (pointer: coarse)');
  let modo = '', girado = false, larg = 1, alt = 1;

  function conferir() {
    const l = raiz.clientWidth, a = raiz.clientHeight, celular = dedo.matches && navigator.maxTouchPoints > 0;
    if (!l || !a) return;
    if (!celular || l > a) girado = false; // virou de verdade: não precisa mais girar por conta própria
    const novo = !celular ? 'computador' : l > a || girado ? 'deitado' : 'em-pe', mudou = novo !== modo || raiz.classList.contains('girado') !== girado;
    larg = l; alt = a; modo = novo;
    raiz.style.setProperty('--tela-l', `${l}px`); raiz.style.setProperty('--tela-a', `${a}px`);
    if (!mudou) return;
    raiz.classList.remove('computador', 'em-pe', 'deitado'); raiz.classList.add(modo); raiz.classList.toggle('girado', girado);
    aoMudar(modo);
  }
  addEventListener('resize', conferir); addEventListener('orientationchange', conferir);
  dedo.addEventListener('change', conferir);
  const ponto = (x, y) => (girado ? { x: y, y: larg - x } : { x, y });

  // Com a página girada o navegador não rola as listas pelo dedo: rola aqui, com um pouco de embalo.
  let rolo = null;
  document.addEventListener('pointerdown', (e) => {
    rolo = null; const lista = girado && e.pointerType === 'touch' && !e.target.closest('.skill .arte, .trilho') && e.target.closest('.rola, .lista, .ficha-item, #menu');
    if (lista) rolo = { lista, dedo: e.pointerId, y: ponto(e.clientX, e.clientY).y, t: e.timeStamp, v: 0, andou: 0 };
  }, true);
  document.addEventListener('pointermove', (e) => {
    const r = rolo; if (!r || e.pointerId !== r.dedo) return;
    const y = ponto(e.clientX, e.clientY).y, d = r.y - y; r.andou += Math.abs(d); r.lista.scrollTop += d; r.v = d / Math.max(1, e.timeStamp - r.t); r.y = y; r.t = e.timeStamp;
  }, true);
  document.addEventListener('pointerup', (e) => {
    const r = rolo; if (!r || e.pointerId !== r.dedo) return;
    if (r.andou < 9 || e.timeStamp - r.t > 60) { rolo = null; return; }
    let antes = performance.now(); r.dedo = null;
    requestAnimationFrame(function embalo(t) { if (rolo !== r) return; const dt = Math.max(0, t - antes); antes = t; r.lista.scrollTop += r.v * dt; r.v *= 0.996 ** dt; if (Math.abs(r.v) > 0.02) requestAnimationFrame(embalo); else rolo = null; });
  }, true);

  return {
    conferir,
    get modo() { return modo; },
    get girado() { return girado; },
    girar(sim) { girado = sim; conferir(); },
    // Do ponto do vidro para o ponto do jogo (só muda com a página girada).
    ponto,
  };
}
