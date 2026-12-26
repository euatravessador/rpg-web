// O que os monstros largam: o item, a pedra ou a arma fica no chão por um tempo e vai para a mochila ao encostar.
import { icone as iconePedra } from '../itens/pedras.js';
import { icone as iconeArma } from '../armas/armas.js';
import { icone as iconeItem } from '../itens/itens.js';

const FICA = 60, PISCA = 6, PEGA = 1.1, TAM = { item: 0.62, pedra: 0.8, arma: 0.8 }; // segundos no chão; os últimos piscando; distância para pegar; lado do desenho
const CORES = { soul: '#ff96c8', esmeralda: '#6ef0a5' };

const FAZ = { item: (id) => iconeItem(id, 128), pedra: (id) => iconePedra(id, 128, 0.6), arma: (id) => iconeArma(id, 128) };

// As coisas são as de sortearQuedas: { tipo: 'item', 'pedra' ou 'arma', id, mais? }. pegar(coisa) é chamado ao encostar.
export function criarAchados(THREE, cena, pegar) {
  const desenhos = new Map(), anel = new THREE.RingGeometry(0.26, 0.42, 24).rotateX(-Math.PI / 2); let chao = [], tempo = 0;
  function desenho(tipo, id) { // uma textura por coisa, guardada
    if (!desenhos.has(id)) {
      const mapa = new THREE.CanvasTexture(FAZ[tipo](id)); mapa.colorSpace = THREE.SRGBColorSpace;
      desenhos.set(id, { figura: new THREE.SpriteMaterial({ map: mapa, toneMapped: false }), luz: new THREE.MeshBasicMaterial({ color: CORES[id] ?? '#fff3c4', transparent: true, opacity: tipo === 'item' ? 0.3 : 0.55, depthWrite: false, toneMapped: false }) });
    }
    return desenhos.get(id);
  }
  function tirar(a) { cena.remove(a.objeto); chao = chao.filter((b) => b !== a); }
  return {
    get todos() { return chao; },
    soltar({ tipo, id, mais, n }, x, z, y) {
      const d = desenho(tipo, id), objeto = new THREE.Group(), figura = new THREE.Sprite(d.figura), luz = new THREE.Mesh(anel, d.luz);
      figura.center.set(0.5, 0); figura.scale.setScalar(TAM[tipo]); figura.renderOrder = 2; luz.renderOrder = 1; luz.position.y = 0.05;
      objeto.add(luz, figura); objeto.position.set(x, y, z); cena.add(objeto); chao.push({ tipo, id, mais, n, x, z, objeto, figura, luz, idade: 0 });
    },
    atualizar(dt, jogador) {
      tempo += dt;
      for (const a of chao) {
        a.idade += dt;
        const pulo = Math.max(0, 1 - a.idade * 2.2); // sai do monstro num pulinho
        a.figura.position.y = 0.12 + 1.1 * Math.sin(pulo * Math.PI) + 0.06 * Math.sin(tempo * 3 + a.x);
        a.luz.scale.setScalar(1 + 0.15 * Math.sin(tempo * 4));
        a.objeto.visible = a.idade < FICA - PISCA || Math.sin(a.idade * 14) > -0.4;
        if (a.idade > FICA) tirar(a);
        else if (jogador && a.idade > 0.5 && Math.hypot(a.x - jogador.x, a.z - jogador.z) < PEGA) { tirar(a); pegar(a); }
      }
    },
    limpar() { chao.forEach(tirar); },
  };
}
