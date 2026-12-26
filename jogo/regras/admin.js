// O personagem de teste do dono: nível máximo, tudo na mochila e troca de classe a qualquer hora.
import { ARMAS, ATAQUE, BICHINHOS, CLASSES, FLECHAS, SKILLS, SKILL_MAXIMA, TIPOS, armaDe } from './classes.js';
import { MAIS_MAXIMO, PEDRAS } from './aprimorar.js';
import { LUGARES, criarJogador, ganharArma, gastarPonto } from './jogador.js';
import { PRECOS } from './itens.js';
import { ATRIBUTOS, NIVEL_MAXIMO } from './progresso.js';

export const PATACAS_DO_ADMIN = 9999999, CADA_ITEM = 999, CADA_FLECHA = 99999;

// Não dá para pôr 99 em tudo: o atributo da classe vai ao máximo, o resto se divide entre agilidade e vitalidade, e a sobra nos outros.
function atributosNoMaximo(j) {
  j.atributos = Object.fromEntries(ATRIBUTOS.map((a) => [a, 1]));
  const t = TIPOS[CLASSES[j.classe].tipo];
  while (gastarPonto(j, t.principal).ok);
  for (const grupo of [['agilidade', 'vitalidade'], ATRIBUTOS]) while (grupo.toSorted((a, b) => j.atributos[a] - j.atributos[b]).some((a) => gastarPonto(j, a).ok));
}

export function criarAdministrador(dados = {}) {
  const j = criarJogador(dados);
  Object.assign(j, { admin: true, nivel: NIVEL_MAXIMO, patacas: PATACAS_DO_ADMIN, itens: [] });
  for (const id in ARMAS) ganharArma(j, id, MAIS_MAXIMO);
  j.arma = j.itens.find((i) => i.id === armaDe('espada', 5).id).n;
  for (const id in PRECOS) j.mochila[id] = Object.hasOwn(FLECHAS, id) ? CADA_FLECHA : CADA_ITEM;
  for (const id in PEDRAS) j.pedras[id] = CADA_ITEM;
  for (const id in BICHINHOS) j.bichinhos[id] = MAIS_MAXIMO;
  atributosNoMaximo(j);
  return j;
}

// Qualquer classe, a qualquer hora, já avançada, com as 9 skills no 10 e a melhor arma dela.
export function trocarClasseLivre(j, classe) {
  if (!j.admin) return { ok: false, motivo: 'nao-pode', texto: 'Só o administrador troca de classe assim' };
  if (!Object.hasOwn(CLASSES, classe)) return { ok: false, motivo: 'desconhecida', texto: 'Essa classe não existe' };
  const { tipo, nome, avancada } = CLASSES[classe], id = armaDe(tipo, 5).id;
  Object.assign(j, { classe, avancada: classe !== 'peregrino', skills: Object.fromEntries(Object.values(SKILLS).filter((s) => s.classe === classe).map((s) => [s.id, SKILL_MAXIMA])) });
  const item = j.itens.filter((i) => i.id === id).sort((a, b) => b.mais - a.mais)[0] ?? ganharArma(j, id, MAIS_MAXIMO);
  j.arma = item.n;
  j.bichinho = Object.keys(j.bichinhos).find((b) => BICHINHOS[b].classe === classe) ?? null;
  j.atalhos = [ATAQUE, ...Array(LUGARES - 1).fill(null)]; // os da classe de antes não servem
  atributosNoMaximo(j);
  return { ok: true, texto: `Agora você é ${avancada ?? nome}` };
}
