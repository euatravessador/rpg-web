// Os três níveis de gráficos. Mudam na hora, sem recarregar nada; o id é o mesmo de interface/configuracoes.js.
// nitidez: pontos desenhados por ponto da tela (o iPhone tem 3). minima: até onde ela desce sozinha se o aparelho não dá conta.
const NIVEIS = {
  bonito: { nitidez: 3, minima: 1.25 },
  equilibrado: { nitidez: 2, minima: 1.25 },
  leve: { nitidez: 1.25, minima: 1, simples: true }, // e sem a sombra do cenário, com menos capim, flor, folha solta, neve e poeira
};
const TETO = 3.6e6;  // pontos por quadro que o Bonito pode passar do Equilibrado: cabe um iPhone inteiro a 3, não um monitor
const PARTE = 0.4;   // da neve, da poeira e da fumaça que fica no Leve
const LENTO = 42, ESPERA = 3, DESCE = 0.25; // quadros por segundo, segundos seguidos abaixo disso, quanto a nitidez baixa por vez

export function criarQualidade(renderer) {
  let id = 'equilibrado', grupo = null, lento = 0, desceu = 0;
  const cheia = () => { // a nitidez do nível neste aparelho e neste tamanho de tela
    const n = NIVEIS[id].nitidez, { clientWidth: l, clientHeight: a } = renderer.domElement;
    return Math.min(devicePixelRatio || 1, n > 2 ? Math.max(2, Math.min(n, Math.sqrt(TETO / Math.max(1, l * a)))) : n);
  };
  function nitidez() { const n = Math.max(Math.min(cheia(), NIVEIS[id].minima), cheia() - desceu); if (n !== renderer.getPixelRatio()) renderer.setPixelRatio(n); }
  // O cenário já sabe se simplificar de longe (onBeforeRender das malhas de comum/mapa.js): no Leve ele acha sempre que está longe.
  function simplificar(o, sim) {
    if (o.isDirectionalLight && o.shadow) {
      if (o.castShadow === !sim) return;
      o.castShadow = !sim; if (sim && o.shadow.map) { o.shadow.dispose(); o.shadow.map = null; } else o.shadow.needsUpdate = true;
    } else if (o.isPoints) o.geometry.setDrawRange(0, sim ? Math.ceil(o.geometry.attributes.position.count * PARTE) : Infinity);
    else if (/^(flor|seixo):/.test(o.name)) o.visible = !sim;
    else if (o.isMesh && (o.userData.deLonge || Object.hasOwn(o, 'onBeforeRender'))) {
      const perto = o.userData.deLonge ??= o.onBeforeRender;
      o.onBeforeRender = sim ? (r, c, camera) => perto(r, c, { position: { y: 99 }, aspect: camera.aspect }) : perto;
    }
  }
  const arrumar = () => grupo?.traverse((o) => simplificar(o, !!NIVEIS[id].simples));
  return {
    get nivel() { return id; },
    mudar(novo) { if (!Object.hasOwn(NIVEIS, novo) || novo === id) return id; id = novo; lento = desceu = 0; nitidez(); arrumar(); return id; },
    lugar(g) { grupo = g; arrumar(); },  // outro mapa entrou na cena
    ajustar: nitidez,                    // a tela mudou de tamanho
    recomecar() { lento = 0; },
    // A cada segundo: o aparelho que não dá conta perde nitidez aos poucos.
    medir(fps) {
      lento = fps < LENTO ? lento + 1 : 0;
      if (lento >= ESPERA && renderer.getPixelRatio() > NIVEIS[id].minima) { desceu += DESCE; lento = 0; nitidez(); }
    },
  };
}
