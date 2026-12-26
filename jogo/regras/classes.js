// Classes, armas e skills: só dados, iguais às tabelas de docs/features/classes/design.md.
// O visual de cada skill vem de jogo/poderes, pelo mesmo id.

export const ATAQUE = 'ataque'; // id do ataque simples nos atalhos
export const NIVEL_DA_ESCOLHA = 10, NIVEL_DA_AVANCADA = 70, SKILL_MAXIMA = 10;

// vida, defesa e mana multiplicam a base de cada nível (progresso.js). duelo: parte do dano que passa quando o alvo é outro jogador,
// por nível: cada classe fica forte numa hora diferente. Entre dois níveis, sobe ou desce aos poucos.
// golpe: só do Desocupado, que ainda não tem skill; as outras usam o da arma, em TIPOS.
export const CLASSES = {
  peregrino: { id: 'peregrino', nome: 'Desocupado', tipo: 'espada', vida: 1, defesa: 1, mana: 1, duelo: { 10: 0.3 }, golpe: 1.3 },
  montante: { id: 'montante', nome: 'Espadeiro', avancada: 'Marechal', tipo: 'espada', vida: 1.37, defesa: 1.12, mana: 1, duelo: { 20: 0.332, 30: 0.328, 50: 0.325, 75: 0.308, 99: 0.301 } },
  tempestario: { id: 'tempestario', nome: 'Feiticeiro', avancada: 'Arquimago', tipo: 'cajado', vida: 1.06, defesa: 0.83, mana: 1.3, duelo: { 20: 0.309, 30: 0.32, 50: 0.324, 75: 0.379, 99: 0.37 } },
  bacamarteiro: { id: 'bacamarteiro', nome: 'Pistoleiro', avancada: 'Xerife', tipo: 'pistola', vida: 1.172, defesa: 0.8, mana: 1, duelo: { 20: 0.368, 30: 0.367, 50: 0.359, 75: 0.336, 99: 0.337 } },
  ventaneiro: { id: 'ventaneiro', nome: 'Arqueiro', avancada: 'Sentinela', tipo: 'arco', vida: 1.13, defesa: 0.83, mana: 1, duelo: { 20: 0.347, 30: 0.343, 50: 0.334, 75: 0.348, 99: 0.34 } },
  ferrabras: { id: 'ferrabras', nome: 'Socador', avancada: 'Titã', tipo: 'soqueira', vida: 1.13, defesa: 1.02, mana: 1, duelo: { 20: 0.344, 30: 0.327, 50: 0.34, 75: 0.337, 99: 0.352 } },
  vulto: { id: 'vulto', nome: 'Lâmina', avancada: 'Espectro', tipo: 'adaga', vida: 1.47, defesa: 0.87, mana: 1, duelo: { 20: 0.3, 30: 0.311, 50: 0.314, 75: 0.292, 99: 0.3 } },
};

// intervalo: segundos entre golpes com atributo 1. golpe: dano do ataque simples, em vezes o ataque.
// principal e secundario somam no ataque; quem acelera todas é a agilidade. Mágico não erra e não dá crítico.
export const TIPOS = {
  espada: { intervalo: 1.05, alcance: 1.6, golpe: 1, critico: 0, principal: 'forca', secundario: 'destreza' },
  cajado: { duasMaos: true, intervalo: 1.2, alcance: 7, golpe: 0.95, critico: 0, principal: 'inteligencia', secundario: 'destreza', magico: true },
  pistola: { intervalo: 1, alcance: 6, golpe: 0.75, critico: 5, principal: 'destreza', secundario: 'sorte' },
  arco: { duasMaos: true, intervalo: 1.05, alcance: 7, golpe: 1.3, critico: 0, principal: 'destreza', secundario: 'forca' },
  soqueira: { intervalo: 0.85, alcance: 1.4, golpe: 0.85, critico: 0, principal: 'forca', secundario: 'destreza' },
  adaga: { intervalo: 0.8, alcance: 1.4, golpe: 0.45, critico: 10, principal: 'forca', secundario: 'agilidade' },
};

export const duasMaos = (tipo) => !!TIPOS[tipo]?.duasMaos;

export const RANKS = ['D', 'C', 'B', 'A', 'S']; // o rank de cada degrau
const DEGRAUS = [{ nivel: NIVEL_DA_ESCOLHA, ataque: 5 }, { nivel: 20, ataque: 24 }, { nivel: 30, ataque: 55 }, { nivel: 42, ataque: 180 }, { nivel: 55, ataque: 420 }];
const NOMES = {
  espada: ['Espada de Treino', 'Lâmina de Ferro', 'Espada do Ipê', 'Corta-Névoa', 'Aurora Partida'],
  cajado: ['Galho Torto', 'Bastão de Âmbar', 'Cajado da Maré', 'Vara do Trovão', 'Olho da Tormenta'],
  pistola: ['Garrucha Velha', 'Pederneira de Latão', 'Canela-Seca', 'Dragonete', 'Estrondo Real'],
  arco: ['Arco de Bambu', 'Arco de Caça', 'Asa de Gavião', 'Arco do Cipó', 'Voz do Vento'],
  soqueira: ['Faixas de Couro', 'Soqueira de Ferro', 'Garra de Onça', 'Punho de Basalto', 'Mão de Trovoada'],
  adaga: ['Faca de Trilha', 'Adaga de Ferro', 'Espinho de Mandacaru', 'Meia-Noite', 'Beijo de Cobra'],
};
const idDe = (nome) => nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ /g, '-');

// { 'espada-de-treino': { id, nome, tipo, degrau, nivel, ataque }, ... }
export const ARMAS = Object.fromEntries(Object.entries(NOMES).flatMap(([tipo, nomes]) => nomes.map((nome, i) => {
  const id = idDe(nome);
  return [id, { id, nome, tipo, degrau: i + 1, rank: RANKS[i], ...DEGRAUS[i], ...(tipo === 'espada' && i === 0 && { nivel: 1 }) }];
})));
export const armaDe = (tipo, degrau) => Object.values(ARMAS).find((a) => a.tipo === tipo && a.degrau === degrau);

// ---- Rank e nível ----
// Cada nível pede um rank. Quem usa um rank abaixo do seu causa menos dano; arma de outra classe, menos ainda.
export const degrauDoNivel = (nivel) => Math.max(1, DEGRAUS.filter((d) => d.nivel <= nivel).length);
const POTENCIA = [1, 0.8, 0.65, 0.55, 0.45]; // por ranks abaixo do que o nível pede
export function forcaDaArma(nivel, id, tipoDaClasse = ARMAS[id].tipo) {
  const a = ARMAS[id], ideal = degrauDoNivel(nivel);
  return { rank: a.rank, ideal: RANKS[ideal - 1], potencia: a.tipo === tipoDaClasse ? POTENCIA[Math.max(0, ideal - a.degrau)] : POTENCIA.at(-1) };
}

// ---- Flechas ----
// Uma por golpe ou skill de dano do Arqueiro. A do rank do nível vale 1; as de baixo, menos; sem nenhuma, SEM_FLECHA.
export const SEM_FLECHA = 0.6, FLECHA_CAI = { chance: 0.2, n: 15 };
const FATOR_DA_FLECHA = [1, 0.9, 0.82, 0.76, 0.7];
export const FLECHAS = Object.fromEntries(['Flecha de Bambu', 'Flecha de Ferro', 'Flecha de Pena Rubra', 'Flecha de Cipó', 'Flecha de Trovoada'].map((nome, i) => {
  const id = idDe(nome);
  return [id, { id, nome, degrau: i + 1, rank: RANKS[i], nivel: DEGRAUS[i].nivel, lote: 100, compra: [10, 20, 40, 80, 150][i] }];
}));
export const flechaDoNivel = (nivel) => Object.values(FLECHAS)[degrauDoNivel(nivel) - 1].id;
export function flechaEmUso(mochila, nivel) {
  const f = Object.values(FLECHAS).findLast((x) => x.nivel <= nivel && mochila[x.id] > 0);
  return f ? { id: f.id, fator: FATOR_DA_FLECHA[degrauDoNivel(nivel) - f.degrau], quantas: mochila[f.id] } : { id: null, fator: SEM_FLECHA, quantas: 0 };
}

// ---- Bichinhos ----
// de e ate: o valor no +0 e no +15 (o que ele é está em luta.js).
const B = (id, nome, classe, de, ate) => [id, { id, nome, classe, de, ate }];
export const BICHINHOS = Object.fromEntries([
  B('galo-de-guerra', 'Galo de Guerra', 'montante', 0.06, 0.25), // ataque a mais por 8 s, a cada 30
  B('coruja-lume', 'Coruja-Lume', 'tempestario', 0.02, 0.08), // SP de volta por monstro derrotado
  B('mico-polvora', 'Mico Pólvora', 'bacamarteiro', 0.6, 2.2), // bomba a cada 8 s, em vezes o ataque
  B('falcao-do-vento', 'Falcão do Vento', 'ventaneiro', 0.15, 0.45), // chance de deixar lento por 2 s
  B('besouro-tambor', 'Besouro-Tambor', 'ferrabras', 0.01, 0.05), // velocidade a mais por soco seguido, até 5
  B('gato-fumaca', 'Gato-Fumaça', 'vulto', 2, 5), // segundos escondido abaixo de 25% de vida, a cada 120 s
]);
export const valorDoBichinho = (id, mais) => BICHINHOS[id].de + (BICHINHOS[id].ate - BICHINHOS[id].de) * mais / 15;

// Skill: { id, nome, classe, nivel, recarga (s), mana, alvo, golpes, dano (cada golpe, em vezes o ataque), alcance, raio, limite, estados }
// alvo: um | frente (cone) | volta (em volta de si) | area (em volta do alvo) | linha | salta (de um para o outro) | si
// raio: da área, meia largura da linha ou distância do salto. limite: máximo de monstros. Skill com dano 0 no alvo não erra. Medidas em quadradinhos.
// move: 'frente' ou 'atras', onde o boneco para junto do alvo. cura: parte da vida máxima.
// nivel: 10 abre com a classe, 70 com a avançada. Os números são os da skill no nível 10; nos outros, skillNoNivel.
// momentos: segundos, na velocidade 1, em que o efeito das skills da avançada deve anunciar cada golpe. Só o visual usa.
// estados: { id, dura (s), valor }, no alvo ou, com alvo 'si', em quem usa:
//   atordoa · lentidao (parte do ritmo perdida) · veneno (por segundo, em vezes o ataque) · forca (ataque a mais)
//   redoma (parte da vida que segura) · casca (parte do dano que some) · invisivel · preso (não anda, mas ataca) · derruba
//   muralha (defesa a mais) · abre (defesa a menos) · mira (crítico a mais) · folhas (esquiva a mais) · marca (dano recebido a mais)
//   pressa (velocidade de ataque a mais) · passada (velocidade de andar a mais)
const S = (classe, id, nome, nivel, recarga, mana, alvo, dano, resto) => ({ id, nome, classe, nivel, recarga, mana, alvo, golpes: 1, dano, limite: { um: 1, si: 1, salta: 3, linha: 99 }[alvo] ?? 4, ...resto });
const est = (id, dura, valor = 1) => ({ estados: [{ id, dura, valor }] });

export const SKILLS = Object.fromEntries([
  S('montante', 'corte-partido', 'Corte Partido', 10, 3, 6, 'um', 2.2, { alcance: 1.8 }),
  S('montante', 'meia-lua', 'Meia-Lua', 10, 5, 7, 'frente', 1.8, { alcance: 2.5 }),
  S('montante', 'giro-de-lamina', 'Giro de Lâmina', 10, 6, 9, 'volta', 1.9, { alcance: 2.5 }),
  S('montante', 'investida', 'Investida', 10, 8, 8, 'um', 2, { alcance: 6, move: 'frente' }),
  S('montante', 'brado-de-guerra', 'Brado de Guerra', 10, 40, 15, 'si', 0, { alcance: 0, ...est('forca', 15, 0.2) }),
  S('montante', 'racha-chao', 'Racha-Chão', 70, 13, 18, 'frente', 2.45, { alcance: 4 }),
  S('montante', 'sentenca-do-rei', 'Sentença do Rei', 70, 40, 40, 'area', 2.85, { alcance: 6, raio: 3, limite: 6, momentos: [1.1] }),
  S('montante', 'muralha', 'Muralha', 10, 69, 30, 'si', 0, { alcance: 0, ...est('muralha', 12, 1) }),
  S('montante', 'quebra-guarda', 'Quebra-Guarda', 10, 15, 20, 'um', 1.2, { alcance: 1.8, ...est('abre', 7, 0.3) }),

  S('tempestario', 'brasa-viva', 'Brasa Viva', 10, 2, 6, 'um', 2, { alcance: 7 }),
  S('tempestario', 'folego-novo', 'Fôlego Novo', 10, 28, 15, 'si', 0, { alcance: 0, cura: 0.17 }),
  S('tempestario', 'espinho-de-pedra', 'Espinho de Pedra', 10, 5, 9, 'area', 1.8, { alcance: 7, raio: 1.5 }),
  S('tempestario', 'coroa-de-gelo', 'Coroa de Gelo', 10, 10, 12, 'volta', 1.8, { alcance: 3, ...est('lentidao', 2.5, 0.5) }),
  S('tempestario', 'vendaval', 'Vendaval', 10, 11, 15, 'area', 2.2, { alcance: 7, raio: 2 }),
  S('tempestario', 'redoma-dourada', 'Redoma Dourada', 10, 56, 20, 'si', 0, { alcance: 0, ...est('redoma', 5, 0.4) }),
  S('tempestario', 'raio-partido', 'Raio Partido', 10, 7, 14, 'um', 2.3, { alcance: 8 }),
  S('tempestario', 'queda-do-ceu', 'Queda do Céu', 70, 16, 28, 'area', 2.45, { alcance: 8, raio: 3 }),
  S('tempestario', 'quatro-elementos', 'Quatro Elementos', 70, 40, 45, 'area', 0.71, { alcance: 8, raio: 3, limite: 6, golpes: 4, momentos: [0.8, 0.95, 1.1, 1.25] }),

  S('bacamarteiro', 'tiro-certeiro', 'Tiro Certeiro', 10, 3, 6, 'um', 2, { alcance: 6.5 }),
  S('bacamarteiro', 'tiro-triplo', 'Tiro Triplo', 10, 5, 8, 'um', 0.7, { alcance: 6, golpes: 3 }),
  S('bacamarteiro', 'ricochete', 'Ricochete', 10, 9, 9, 'salta', 1.6, { alcance: 7, raio: 3 }),
  S('bacamarteiro', 'chumbo-grosso', 'Chumbo Grosso', 10, 6, 10, 'frente', 2, { alcance: 4 }),
  S('bacamarteiro', 'barril-de-polvora', 'Barril de Pólvora', 10, 13, 15, 'area', 2.3, { alcance: 6, raio: 2 }),
  S('bacamarteiro', 'boca-de-canhao', 'Boca de Canhão', 70, 21, 22, 'area', 2.45, { alcance: 8, raio: 2 }),
  S('bacamarteiro', 'navio-fantasma', 'Navio Fantasma', 70, 40, 40, 'area', 0.57, { alcance: 8, raio: 3, limite: 6, golpes: 5, momentos: [0.8, 0.9, 1, 1.1, 1.2] }),
  S('bacamarteiro', 'mira-firme', 'Mira Firme', 10, 50, 28, 'si', 0, { alcance: 0, ...est('mira', 16, 0.25) }),
  S('bacamarteiro', 'bala-de-rede', 'Bala de Rede', 10, 20, 20, 'um', 0.8, { alcance: 8, ...est('preso', 3) }),

  S('ventaneiro', 'flechada-dupla', 'Flechada Dupla', 10, 3, 6, 'um', 1.1, { alcance: 7, golpes: 2 }),
  S('ventaneiro', 'leque-de-flechas', 'Leque de Flechas', 10, 5, 7, 'frente', 1.6, { alcance: 6 }),
  S('ventaneiro', 'flecha-de-vento', 'Flecha de Vento', 10, 6, 8, 'um', 2.2, { alcance: 8 }),
  S('ventaneiro', 'passo-de-brisa', 'Passo de Brisa', 10, 59, 12, 'si', 0, { alcance: 0, estados: [{ id: 'pressa', dura: 11, valor: 0.25 }, { id: 'passada', dura: 19, valor: 0.25 }] }),
  S('ventaneiro', 'chuva-de-flechas', 'Chuva de Flechas', 10, 9, 15, 'area', 2.3, { alcance: 8, raio: 2.5 }),
  S('ventaneiro', 'flecha-furacao', 'Flecha-Furacão', 70, 17, 22, 'linha', 2.45, { alcance: 9, raio: 1 }),
  S('ventaneiro', 'ipe-gigante', 'Ipê Gigante', 70, 40, 40, 'area', 0.95, { alcance: 9, raio: 3, limite: 6, golpes: 3, momentos: [0.7, 0.95, 1.2] }),
  S('ventaneiro', 'manto-de-folhas', 'Manto de Folhas', 10, 78, 28, 'si', 0, { alcance: 0, ...est('folhas', 12, 0.25) }),
  S('ventaneiro', 'flecha-raiz', 'Flecha-Raiz', 10, 15, 20, 'um', 1, { alcance: 8, ...est('preso', 2.5) }),

  S('ferrabras', 'murro-em-serie', 'Murro em Série', 10, 3, 6, 'um', 0.55, { alcance: 1.6, golpes: 4 }),
  S('ferrabras', 'gancho', 'Gancho', 10, 6, 8, 'um', 2, { alcance: 1.6, ...est('atordoa', 1) }),
  S('ferrabras', 'punho-em-brasa', 'Punho em Brasa', 10, 6, 8, 'um', 2.2, { alcance: 1.6 }),
  S('ferrabras', 'casca-grossa', 'Casca Grossa', 10, 28, 14, 'si', 0, { alcance: 0, ...est('casca', 9, 0.2) }),
  S('ferrabras', 'onda-de-choque', 'Onda de Choque', 10, 7, 14, 'frente', 2.2, { alcance: 4 }),
  S('ferrabras', 'mil-murros', 'Mil Murros', 70, 16, 20, 'um', 0.24, { alcance: 1.6, golpes: 10 }),
  S('ferrabras', 'punho-da-montanha', 'Punho da Montanha', 70, 40, 40, 'area', 2.85, { alcance: 4, raio: 3, limite: 6, momentos: [1.1] }),
  S('ferrabras', 'sangue-quente', 'Sangue Quente', 10, 63, 28, 'si', 0, { alcance: 0, ...est('pressa', 10, 0.45) }),
  S('ferrabras', 'rasteira', 'Rasteira', 10, 12, 20, 'um', 1.2, { alcance: 1.6, ...est('derruba', 1.5) }),

  S('vulto', 'corte-duplo', 'Corte Duplo', 10, 3, 5, 'um', 1.1, { alcance: 1.6, golpes: 2 }),
  S('vulto', 'lamina-de-veneno', 'Lâmina de Veneno', 10, 5, 8, 'um', 1.4, { alcance: 1.6, ...est('veneno', 6, 0.07) }),
  S('vulto', 'passo-sombrio', 'Passo Sombrio', 10, 7, 8, 'um', 2, { alcance: 6, move: 'atras' }),
  S('vulto', 'leque-de-adagas', 'Leque de Adagas', 10, 9, 10, 'frente', 1.8, { alcance: 5 }),
  S('vulto', 'cortina-de-fumaca', 'Cortina de Fumaça', 10, 27, 14, 'si', 0, { alcance: 0, ...est('invisivel', 6) }),
  S('vulto', 'danca-do-vulto', 'Dança do Vulto', 70, 17, 20, 'volta', 0.4, { alcance: 2.5, golpes: 6 }),
  S('vulto', 'noite-sem-lua', 'Noite Sem Lua', 70, 40, 40, 'volta', 0.48, { alcance: 4, limite: 6, golpes: 6, momentos: [0.7, 0.8, 0.9, 1, 1.1, 1.2] }),
  S('vulto', 'ligeireza', 'Ligeireza', 10, 79, 28, 'si', 0, { alcance: 0, estados: [{ id: 'pressa', dura: 11, valor: 0.45 }, { id: 'passada', dura: 15, valor: 0.3 }] }),
  S('vulto', 'marca-da-sombra', 'Marca da Sombra', 10, 25, 20, 'um', 0, { alcance: 6, ...est('marca', 6, 0.25) }),
].map((s) => [s.id, s]));

// ---- Nível da skill, de 1 a 10 ----
// No 1: 65% do dano e da cura e 75% da força e da duração do efeito. Sobe em linha reta até os números de SKILLS, no 10.
const FRACA = 0.65, EFEITO_FRACO = 0.75, SO_DURA = ['atordoa', 'derruba', 'preso', 'invisivel']; // estes não têm força, só duração
const casas = (v, n) => +v.toFixed(n);
export function skillNoNivel(id, nivel = 1) {
  const s = SKILLS[id], sobe = (de) => de + (1 - de) * (nivel - 1) / (SKILL_MAXIMA - 1);
  if (nivel >= SKILL_MAXIMA) return s;
  return { ...s, dano: casas(s.dano * sobe(FRACA), 3), ...(s.cura && { cura: casas(s.cura * sobe(FRACA), 3) }),
    ...(s.estados && { estados: s.estados.map((e) => ({ ...e, dura: casas(e.dura * sobe(EFEITO_FRACO), 1), valor: SO_DURA.includes(e.id) ? e.valor : casas(e.valor * sobe(EFEITO_FRACO), 3) })) }) };
}
