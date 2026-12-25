// Classes, armas e skills: só dados, iguais às tabelas de docs/features/classes/design.md.
// O visual de cada skill vem de jogo/poderes, pelo mesmo id.

export const ATAQUE = 'ataque'; // id do ataque simples nos atalhos
export const NIVEL_DA_ESCOLHA = 20;

// vida, defesa e mana multiplicam a base de cada nível (progresso.js).
export const CLASSES = {
  peregrino: { id: 'peregrino', nome: 'Zé Ruela Desocupado', tipo: 'espada', vida: 1, defesa: 1, mana: 1 },
  montante: { id: 'montante', nome: 'Espadeiro', tipo: 'espada', vida: 1.35, defesa: 1.3, mana: 1 },
  tempestario: { id: 'tempestario', nome: 'Macumbinha', tipo: 'cajado', vida: 0.95, defesa: 1, mana: 1.3 },
  bacamarteiro: { id: 'bacamarteiro', nome: 'Pistoleiro', tipo: 'pistola', vida: 1.09, defesa: 1, mana: 1 },
  ventaneiro: { id: 'ventaneiro', nome: 'Arqueiro', tipo: 'arco', vida: 1.05, defesa: 1, mana: 1 },
  ferrabras: { id: 'ferrabras', nome: 'Socador', tipo: 'soqueira', vida: 1.07, defesa: 1.15, mana: 1 },
  vulto: { id: 'vulto', nome: 'Lâmina', tipo: 'adaga', vida: 1.2, defesa: 1, mana: 1 },
};

// intervalo: segundos entre golpes com atributo 1. golpe: dano do ataque simples, em vezes o ataque.
// principal e secundario somam no ataque; ritmo é o atributo que acelera. Mágico não erra e não dá crítico.
export const TIPOS = {
  espada: { intervalo: 1.05, alcance: 1.6, golpe: 1.3, critico: 0, principal: 'forca', secundario: 'destreza', ritmo: 'agilidade' },
  cajado: { intervalo: 1.2, alcance: 7, golpe: 0.9, critico: 0, principal: 'inteligencia', secundario: 'destreza', ritmo: 'destreza', magico: true },
  pistola: { intervalo: 1, alcance: 7, golpe: 0.8, critico: 5, principal: 'destreza', secundario: 'sorte', ritmo: 'agilidade' },
  arco: { intervalo: 1, alcance: 7.5, golpe: 1.05, critico: 0, principal: 'destreza', secundario: 'forca', ritmo: 'agilidade' },
  soqueira: { intervalo: 0.85, alcance: 1.4, golpe: 0.8, critico: 0, principal: 'forca', secundario: 'destreza', ritmo: 'agilidade' },
  adaga: { intervalo: 0.8, alcance: 1.4, golpe: 0.45, critico: 10, principal: 'forca', secundario: 'agilidade', ritmo: 'agilidade' },
};

const DEGRAUS = [{ nivel: 20, ataque: 12 }, { nivel: 20, ataque: 28 }, { nivel: 30, ataque: 52 }, { nivel: 42, ataque: 84 }, { nivel: 55, ataque: 125 }];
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
  return [id, { id, nome, tipo, degrau: i + 1, ...DEGRAUS[i], ...(tipo === 'espada' && i === 0 && { nivel: 1 }) }];
})));
export const armaDe = (tipo, degrau) => Object.values(ARMAS).find((a) => a.tipo === tipo && a.degrau === degrau);

// Skill: { id, nome, classe, nivel, recarga (s), mana, alvo, golpes, dano (cada golpe, em vezes o ataque), alcance, raio, limite, estados }
// alvo: um | frente (cone) | volta (em volta de si) | area (em volta do alvo) | linha | salta (de um para o outro) | si
// raio: da área, meia largura da linha ou distância do salto. limite: máximo de monstros. Skill com dano 0 no alvo não erra. Medidas em quadradinhos.
// move: 'frente' ou 'atras', onde o boneco para junto do alvo. cura: parte da vida máxima.
// estados: { id, dura (s), valor }, no alvo ou, com alvo 'si', em quem usa:
//   atordoa · lentidao (parte do ritmo perdida) · veneno (por segundo, em vezes o ataque) · forca (ataque a mais)
//   redoma (parte da vida que segura) · casca (parte do dano que some) · invisivel · preso (não anda, mas ataca) · derruba
//   muralha (defesa a mais) · abre (defesa a menos) · mira (crítico a mais) · folhas (esquiva a mais) · marca (dano recebido a mais)
//   pressa (velocidade de ataque a mais) · passada (velocidade de andar a mais)
const S = (classe, id, nome, nivel, recarga, mana, alvo, dano, resto) => ({ id, nome, classe, nivel, recarga, mana, alvo, golpes: 1, dano, limite: { um: 1, si: 1, salta: 3, linha: 99 }[alvo] ?? 4, ...resto });
const est = (id, dura, valor = 1) => ({ estados: [{ id, dura, valor }] });

export const SKILLS = Object.fromEntries([
  S('montante', 'corte-partido', 'Corte Partido', 20, 3, 6, 'um', 2.2, { alcance: 1.8 }),
  S('montante', 'meia-lua', 'Meia-Lua', 20, 5, 7, 'frente', 1.6, { alcance: 2.5 }),
  S('montante', 'giro-de-lamina', 'Giro de Lâmina', 25, 6, 9, 'volta', 1.8, { alcance: 2.5 }),
  S('montante', 'investida', 'Investida', 30, 8, 8, 'um', 2, { alcance: 6, move: 'frente' }),
  S('montante', 'brado-de-guerra', 'Brado de Guerra', 35, 40, 15, 'si', 0, { alcance: 0, ...est('forca', 20, 0.2) }),
  S('montante', 'racha-chao', 'Racha-Chão', 40, 14, 18, 'frente', 3, { alcance: 4 }),
  S('montante', 'muralha', 'Muralha', 28, 60, 30, 'si', 0, { alcance: 0, ...est('muralha', 12, 1) }),
  S('montante', 'quebra-guarda', 'Quebra-Guarda', 33, 14, 20, 'um', 1.2, { alcance: 1.8, ...est('abre', 8, 0.3) }),

  S('tempestario', 'brasa-viva', 'Brasa Viva', 20, 2, 6, 'um', 2, { alcance: 7 }),
  S('tempestario', 'folego-novo', 'Fôlego Novo', 20, 12, 15, 'si', 0, { alcance: 0, cura: 0.25 }),
  S('tempestario', 'espinho-de-pedra', 'Espinho de Pedra', 24, 5, 9, 'area', 1.8, { alcance: 7, raio: 1.5 }),
  S('tempestario', 'coroa-de-gelo', 'Coroa de Gelo', 28, 9, 12, 'volta', 1.8, { alcance: 3, ...est('lentidao', 3, 0.5) }),
  S('tempestario', 'vendaval', 'Vendaval', 32, 10, 15, 'area', 2.4, { alcance: 7, raio: 2 }),
  S('tempestario', 'redoma-dourada', 'Redoma Dourada', 36, 25, 20, 'si', 0, { alcance: 0, ...est('redoma', 5, 0.3) }),
  S('tempestario', 'raio-partido', 'Raio Partido', 40, 8, 14, 'um', 3.2, { alcance: 8 }),
  S('tempestario', 'queda-do-ceu', 'Queda do Céu', 45, 20, 28, 'area', 4, { alcance: 8, raio: 3 }),

  S('bacamarteiro', 'tiro-certeiro', 'Tiro Certeiro', 20, 3, 6, 'um', 2, { alcance: 8 }),
  S('bacamarteiro', 'tiro-triplo', 'Tiro Triplo', 20, 5, 8, 'um', 0.8, { alcance: 7, golpes: 3 }),
  S('bacamarteiro', 'ricochete', 'Ricochete', 25, 7, 9, 'salta', 1.4, { alcance: 7, raio: 3 }),
  S('bacamarteiro', 'chumbo-grosso', 'Chumbo Grosso', 30, 8, 10, 'frente', 2, { alcance: 4 }),
  S('bacamarteiro', 'barril-de-polvora', 'Barril de Pólvora', 35, 12, 15, 'area', 2.6, { alcance: 6, raio: 2 }),
  S('bacamarteiro', 'boca-de-canhao', 'Boca de Canhão', 40, 18, 22, 'area', 4, { alcance: 8, raio: 2 }),
  S('bacamarteiro', 'mira-firme', 'Mira Firme', 28, 60, 28, 'si', 0, { alcance: 0, ...est('mira', 15, 0.3) }),
  S('bacamarteiro', 'bala-de-rede', 'Bala de Rede', 33, 14, 20, 'um', 0.8, { alcance: 8, ...est('preso', 3) }),

  S('ventaneiro', 'flechada-dupla', 'Flechada Dupla', 20, 3, 6, 'um', 1.1, { alcance: 8, golpes: 2 }),
  S('ventaneiro', 'leque-de-flechas', 'Leque de Flechas', 20, 5, 7, 'frente', 1.3, { alcance: 7 }),
  S('ventaneiro', 'flecha-de-vento', 'Flecha de Vento', 25, 6, 8, 'um', 2.2, { alcance: 8 }),
  S('ventaneiro', 'passo-de-brisa', 'Passo de Brisa', 30, 60, 12, 'si', 0, { alcance: 0, estados: [{ id: 'pressa', dura: 15, valor: 0.25 }, { id: 'passada', dura: 15, valor: 0.25 }] }),
  S('ventaneiro', 'chuva-de-flechas', 'Chuva de Flechas', 35, 12, 15, 'area', 2.6, { alcance: 8, raio: 2.5 }),
  S('ventaneiro', 'flecha-furacao', 'Flecha-Furacão', 40, 18, 22, 'linha', 3.8, { alcance: 9, raio: 1 }),
  S('ventaneiro', 'manto-de-folhas', 'Manto de Folhas', 28, 60, 28, 'si', 0, { alcance: 0, ...est('folhas', 12, 0.4) }),
  S('ventaneiro', 'flecha-raiz', 'Flecha-Raiz', 33, 14, 20, 'um', 1, { alcance: 8, ...est('preso', 3) }),

  S('ferrabras', 'murro-em-serie', 'Murro em Série', 20, 3, 6, 'um', 0.6, { alcance: 1.6, golpes: 4 }),
  S('ferrabras', 'gancho', 'Gancho', 20, 6, 8, 'um', 2, { alcance: 1.6, ...est('atordoa', 1) }),
  S('ferrabras', 'punho-em-brasa', 'Punho em Brasa', 25, 6, 8, 'um', 2.4, { alcance: 1.6 }),
  S('ferrabras', 'casca-grossa', 'Casca Grossa', 30, 30, 14, 'si', 0, { alcance: 0, ...est('casca', 12, 0.3) }),
  S('ferrabras', 'onda-de-choque', 'Onda de Choque', 35, 10, 14, 'frente', 2.4, { alcance: 4 }),
  S('ferrabras', 'mil-murros', 'Mil Murros', 40, 16, 20, 'um', 0.42, { alcance: 1.6, golpes: 10 }),
  S('ferrabras', 'sangue-quente', 'Sangue Quente', 28, 60, 28, 'si', 0, { alcance: 0, ...est('pressa', 15, 0.5) }),
  S('ferrabras', 'rasteira', 'Rasteira', 33, 14, 20, 'um', 1.2, { alcance: 1.6, ...est('derruba', 2) }),

  S('vulto', 'corte-duplo', 'Corte Duplo', 20, 2, 5, 'um', 1.1, { alcance: 1.6, golpes: 2 }),
  S('vulto', 'lamina-de-veneno', 'Lâmina de Veneno', 20, 7, 8, 'um', 1.4, { alcance: 1.6, ...est('veneno', 6, 0.2) }),
  S('vulto', 'passo-sombrio', 'Passo Sombrio', 25, 8, 8, 'um', 2, { alcance: 6, move: 'atras' }),
  S('vulto', 'leque-de-adagas', 'Leque de Adagas', 30, 8, 10, 'frente', 1.7, { alcance: 5 }),
  S('vulto', 'cortina-de-fumaca', 'Cortina de Fumaça', 35, 30, 14, 'si', 0, { alcance: 0, ...est('invisivel', 6) }),
  S('vulto', 'danca-do-vulto', 'Dança do Vulto', 40, 16, 20, 'volta', 0.65, { alcance: 2.5, golpes: 6 }),
  S('vulto', 'ligeireza', 'Ligeireza', 28, 60, 28, 'si', 0, { alcance: 0, estados: [{ id: 'pressa', dura: 15, valor: 0.6 }, { id: 'passada', dura: 15, valor: 0.3 }] }),
  S('vulto', 'marca-da-sombra', 'Marca da Sombra', 33, 18, 20, 'um', 0, { alcance: 6, ...est('marca', 8, 0.25) }),
].map((s) => [s.id, s]));
