// O corpo do boneco e a mochila em casas. Só leitura: quem muda é equipar (jogador.js) e ativarBichinho (bichinhos.js).
import { ARMAS, duasMaos } from './classes.js';
import { armaNaMao } from './jogador.js';

// Armadura e asa ainda não têm item: os lugares ficam vazios.
export function equipamento(j) {
  const arma = armaNaMao(j);
  return {
    cabeca: null, armadura: null, calca: null, bota: null,
    maoDireita: arma, maoEsquerda: arma && duasMaos(ARMAS[arma.id].tipo) ? { ...arma, segunda: true } : null,
    asa: null, bichinho: j.bichinho ? { id: j.bichinho, mais: j.bichinhos[j.bichinho] } : null,
  };
}

// O que está guardado, uma casa por coisa igual (mesmo id e mesmo +): [{ tipo, id, mais, n, ns }].
export function casas(j) {
  const armas = new Map();
  for (const i of j.itens) {
    if (i.n === j.arma || !Object.hasOwn(ARMAS, i.id)) continue;
    const chave = `${i.id} ${i.mais}`, casa = armas.get(chave) ?? { tipo: 'arma', id: i.id, mais: i.mais, n: 0, ns: [] };
    casa.n++; casa.ns.push(i.n); armas.set(chave, casa);
  }
  const pilha = (tipo, de) => Object.entries(de).filter(([, n]) => n > 0).map(([id, n]) => ({ tipo, id, mais: 0, n }));
  const bichos = Object.entries(j.bichinhos).filter(([id]) => id !== j.bichinho).map(([id, mais]) => ({ tipo: 'bichinho', id, mais, n: 1 }));
  return [...armas.values(), ...bichos, ...pilha('item', j.mochila), ...pilha('pedra', j.pedras)];
}
