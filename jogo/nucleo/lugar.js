// Um lugar do jogo: o mapa e o que só existe nele. O desenho fica guardado para a volta ser rápida;
// o que ocupa a placa de vídeo sai em `soltar` e o three.js manda de novo quando o lugar volta à cena.
import { criarCaminho } from './caminho.js';
import { criarTransparencia } from './camera.js';
import * as daFronteira from './moradores.js';
import { cidadePronta, regiaoDe } from './regioes.js';
import { criarBichos } from './bichos.js';
import { carregarMonstros } from '../monstros/corpos.js';
import { ESPECIES } from '../monstros/especies.js';

export const EM_OBRAS = 'Caminho em obras';
const VESTIR = 8000; // ms esperando as roupas dos moradores; depois a cidade abre e quem faltar aparece quando chegar
const PISO = 0.08; // o piso desenhado da ponte, do cais e dos portões fica até 0,1 acima de mapa.altura

// A altura do campo custa caro (ruído e trilhas) e cada bicho pergunta várias vezes por passo:
// guarda a cada meio quadradinho e mistura as quatro vizinhas. Na cidade não: escada e cais têm degrau.
function guardarAltura({ tamanho, altura }) {
  const L = tamanho * 2 + 1, tabela = new Float32Array(L * L).fill(NaN);
  const em = (i, j) => { const k = j * L + i; return Number.isNaN(tabela[k]) ? (tabela[k] = altura(Math.min(tamanho - 1e-3, i / 2), Math.min(tamanho - 1e-3, j / 2))) : tabela[k]; };
  return (x, z) => {
    const a = Math.min(L - 1.001, Math.max(0, x * 2)), b = Math.min(L - 1.001, Math.max(0, z * 2)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j;
    const p = em(i, j), q = em(i + 1, j), r = em(i, j + 1), s = em(i + 1, j + 1);
    if (Math.max(p, q, r, s) - Math.min(p, q, r, s) > 0.3) return altura(x, z); // beira de ponte: vale a conta certa
    return (p * (1 - u) + q * u) * (1 - v) + (r * (1 - u) + s * u) * v;
  };
}

// id: um mapa de regioes.js, em jogo/mapas/<id>/<id>.js, que exporta criar<Id>(THREE).
export async function criarLugar(THREE, id, bonecos) {
  const cidade = cidadePronta(id), modulo = regiaoDe(id) && await import(`../mapas/${id}/${id}.js`).catch((e) => { console.info('Mapa sem arquivo:', id, e.message); });
  if (!modulo) throw new Error(EM_OBRAS);
  const gente = cidade && (id === 'capital' ? daFronteira : await import(`../mapas/${id}/moradores.js`)), vestida = (l) => l.map((q) => ({ ...q, figura: q.id + cidade.traje }));
  const parados = cidade ? vestida(gente.PARADOS) : [], passeantes = cidade ? vestida(gente.PASSEANTES) : [];
  const roupas = Promise.race([bonecos.preparar([...new Set([...parados, ...passeantes].map((q) => q.figura))]), new Promise((r) => setTimeout(r, VESTIR))]);
  const mapa = await modulo[`criar${id[0].toUpperCase()}${id.slice(1)}`](THREE), grupo = new THREE.Group(), normal = new THREE.Vector3(), altura = cidade ? mapa.altura : guardarAltura(mapa);
  grupo.add(mapa.grupo);
  const lugar = {
    mapa, grupo,
    caminho: criarCaminho(mapa.tamanho, mapa.anda, parados), // morador parado ocupa o quadradinho
    vidro: criarTransparencia(THREE, mapa.obstrui),
    chao: (x, z) => altura(x, z) + PISO,
    // Põe um objeto no chão, inclinado como o chão: na ponte e na escada a sombra não entra no piso. Devolve a inclinação.
    assentar(o, x, z) {
      const f = 0.3, h = altura;
      o.position.set(x, lugar.chao(x, z), z);
      normal.set(h(x - f, z) - h(x + f, z), 2 * f, h(x, z - f) - h(x, z + f)).normalize();
      o.quaternion.setFromUnitVectors(o.up, normal);
      return normal;
    },
    // acabar: o lugar não volta; sem isso, fica guardado.
    soltar(renderer, acabar) {
      grupo.removeFromParent();
      const vistos = new Set(), larga = (t) => { if (t?.isTexture && !vistos.has(t)) { vistos.add(t); t.dispose(); } };
      grupo.traverse((o) => {
        o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose();
        for (const m of [o.material ?? []].flat()) {
          Object.values(m).forEach(larga);
          for (const u of Object.values(renderer.properties.get(m).uniforms ?? {})) larga(u?.value); // as do material e as que o mapa pôs em onBeforeCompile
          if (acabar) m.dispose();
        }
        if (o.isLight && o.shadow?.map) { o.shadow.dispose(); o.shadow.map = null; o.shadow.needsUpdate = true; }
      });
      lugar.bichos?.esconder(); if (acabar) lugar.bichos?.tirar();
    },
  };
  lugar.moradores = cidade ? daFronteira.criarMoradores({ parados, passeantes, cidade: mapa, bonecos, caminho: lugar.caminho, assentar: lugar.assentar }) : null;
  for (const m of lugar.moradores?.todos ?? []) grupo.add(m.objeto);
  if (mapa.covas?.some((c) => Object.hasOwn(ESPECIES, c.especie))) { lugar.bichos = criarBichos({ corpos: await carregarMonstros(THREE), lugar }); await lugar.bichos.pronto; }
  await roupas;
  return lugar;
}
