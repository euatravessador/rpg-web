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
  return {
    conferir,
    get modo() { return modo; },
    get girado() { return girado; },
    girar(sim) { girado = sim; conferir(); },
    // Do ponto do vidro para o ponto do jogo (só muda com a página girada).
    ponto: (x, y) => (girado ? { x: y, y: larg - x } : { x, y }),
  };
}
