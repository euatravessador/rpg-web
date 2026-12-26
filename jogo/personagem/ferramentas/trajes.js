// Roupas de cada região. Um morador é a mesma pessoa em toda cidade: o traje troca `vestir`, `chapeu` e as cores da
// roupa; corpo, rosto e cabelo vêm da figura de base em personagens.js. Id do boneco: `<figura>-<regiao>`.
// Região nova: criar roupas/<regiao>.js com `export default { guarda: { cores, vestir, chapeu, cobre }, ... }` e pôr em TRAJES.
import { PERSONAGENS } from './personagens.js';
import deserto from './roupas/deserto.js';
import lava from './roupas/lava.js';
import gelo from './roupas/gelo.js';
const TRAJES = { deserto, lava, gelo };

const vestida = (regiao, id, t) => {
  const base = PERSONAGENS.find((p) => p.id === id); if (!base) throw new Error(`Traje sem figura: ${id}-${regiao}`);
  return { ...base, chapeu: undefined, cobre: undefined, ...t, id: `${id}-${regiao}`, traje: true, cores: { ...base.cores, ...t.cores } };
};
export const TODOS = [...PERSONAGENS, ...Object.entries(TRAJES).flatMap(([regiao, r]) => Object.entries(r).map(([id, t]) => vestida(regiao, id, t)))];
