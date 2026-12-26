// Níveis, atributos e os números de combate de quem luta. Contas puras: nada aqui guarda estado.
import { ARMAS, CLASSES, TIPOS, forcaDaArma } from './classes.js';

export const NIVEL_MAXIMO = 99, ATRIBUTO_MAXIMO = 99;
export const ATRIBUTOS = ['forca', 'agilidade', 'vitalidade', 'inteligencia', 'destreza', 'sorte'];

// Números combinados em alguns níveis; entre dois deles, sobe em proporção constante. Exportada para teste e ajuste.
export const TABELAS = {
  //          nível: valor
  abates: { 1: 35, 7: 95, 15: 115, 22: 145, 29: 165, 50: 330, 75: 560, 98: 900 }, // monstros do próprio nível para subir
  vida: { 1: 42, 4: 53, 8: 100, 13: 190, 19: 390, 20: 660, 25: 1050, 30: 2000, 50: 9000, 60: 23500, 75: 42500, 99: 94000 }, // do monstro
  ritmo: { 1: 1.2, 30: 1.2, 99: 2 }, // do monstro: segundos entre golpes; os dos últimos mapas batem mais devagar e mais pesado
  // chefe: vezes a ficha de um monstro comum do nível dele
  vidaDeChefe: { 36: 12, 58: 13.5, 82: 20, 99: 43 },
  ataque: { 1: 4.3, 4: 7.7, 8: 13, 13: 26, 19: 49, 20: 70, 25: 95, 30: 150, 50: 470, 60: 800, 75: 1350, 99: 3000 }, // do monstro
};
export function entre(tabela, nivel) {
  const ns = Object.keys(tabela).map(Number); // chaves inteiras saem em ordem crescente
  const i = Math.max(0, ns.findLastIndex((n) => n <= nivel)), a = ns[i], b = ns[i + 1];
  return b && nivel > a ? tabela[a] * (tabela[b] / tabela[a]) ** ((nivel - a) / (b - a)) : tabela[a];
}

// ---- XP ----
export const xpDoMonstro = (nivel) => Math.round(5 * nivel ** 1.5 + 5);
// XP para sair deste nível; Infinity no nível máximo.
export const xpParaSubir = (nivel) => (nivel >= NIVEL_MAXIMO ? Infinity : Math.round(entre(TABELAS.abates, nivel) * xpDoMonstro(nivel)));
// Parte do XP que vale: inteira até 8 níveis abaixo do jogador, menos 12% por nível dali em diante, nunca menos de 4%.
export const parteDoXp = (nivelDoMonstro, nivelDoJogador) => Math.min(1, Math.max(0.04, 1 - 0.12 * (nivelDoJogador - nivelDoMonstro - 8)));

// ---- Pontos de atributo ----
export const pontosAoSubir = (nivel) => Math.floor(nivel / 5) + 3; // de nivel para nivel + 1
export const custoDoPonto = (valor) => Math.floor((valor - 1) / 10) + 2; // de valor para valor + 1
export function pontosTotais(nivel) {
  let soma = 48;
  for (let n = 1; n < nivel; n++) soma += pontosAoSubir(n);
  return soma;
}
export function pontosGastos(atributos) {
  let soma = 0;
  for (const a of ATRIBUTOS) for (let v = 1; v < atributos[a]; v++) soma += custoDoPonto(v);
  return soma;
}

// ---- Pontos de skill ----
// Do 11 ao 40, 1 a cada 2 níveis; do 41 ao 70, 1 por nível; do 71 ao 99, 36. No 99 dá 81: as 9 skills no 10.
export const pontosDeSkill = (nivel) => Math.min(15, Math.max(0, Math.floor((nivel - 10) / 2))) + Math.min(30, Math.max(0, nivel - 40)) + Math.floor(Math.max(0, nivel - 70) * 36 / 29);

// ---- Números de combate ----
export const ataqueDaArma = (arma, mais) => Math.round(arma.ataque * (1 + 0.05 * mais)); // +15 = 75% a mais

// Cada ponto rende um pouco, e cada dezena cheia (10, 20, 30...) rende um extra.
const ganho = (valor, ponto, dezena) => valor * ponto + Math.floor(valor / 10) * dezena;

// arma: item de ARMAS ou null (mãos vazias). Tudo é recalculado do zero, então tirar um item nunca deixa sobra.
export function calcularFicha({ nivel, classe, atributos: a, arma = null, mais = 0 }) {
  const c = CLASSES[classe], t = TIPOS[arma?.tipo ?? c.tipo], p = a[t.principal];
  const vidaMax = Math.round((70 + 12 * nivel + 0.5 * nivel ** 2) * c.vida * (1 + ganho(a.vitalidade, 0.008, 0.02)));
  const rapidez = 1 + ganho(a.agilidade, 0.006, 0.02); // golpe, tiro, soco e magia
  const inteligencia = 1 + ganho(a.inteligencia, 0.01, 0.02);
  return {
    nivel, classe, tipo: arma?.tipo ?? null, magico: !!t.magico,
    vidaMax, manaMax: Math.round((40 + 3 * nivel) * c.mana * inteligencia),
    regenVida: vidaMax * 0.0025 + a.vitalidade * 0.05, // por segundo, em luta
    regenMana: (2 + nivel * 0.1) * c.mana * inteligencia,
    ataque: Math.round(((arma ? ataqueDaArma(arma, mais) : 1) + 0.012 * nivel ** 2.55) * (1 + ganho(p, 0.012, 0.05)) + p + a[t.secundario] / 5),
    defesa: Math.round((nivel * 0.8 + ganho(a.vitalidade, 0.4, 1)) * c.defesa),
    acerto: nivel + ganho(a.destreza, 1, 1),
    esquiva: nivel + ganho(a.agilidade, 0.9, 1),
    critico: 1 + ganho(a.sorte, 0.3, 0.5) + t.critico, // em %
    golpe: c.golpe ?? t.golpe,
    intervalo: t.intervalo / rapidez, rapidez, // segundos entre ações e quantas vezes mais rápido que com agilidade 1
    encurta: Math.min(0.3, ganho(a.agilidade, 0.0025, 0.006)), // parte da recarga das skills que some
    andar: 1 + Math.min(0.2, ganho(a.agilidade, 0.0016, 0.005)), // vezes a velocidade de andar
    queda: 1 + ganho(a.sorte, 0.001, 0.005), // vezes a chance de cair item e arma
    alcance: t.alcance,
    potencia: arma?.id ? forcaDaArma(nivel, arma.id, c.tipo).potencia : 1, // rank abaixo do nível: menos dano
  };
}
export const velocidadeDeAndar = (ficha) => ficha.andar ?? 1;

// Monstro comum de um nível, para monstros usar como ponto de partida. Mesmo formato da ficha do jogador.
// Chefe leva `chefe: true`: prender e derrubar valem metade do tempo nele.
export function fichaDeMonstro(nivel) {
  return {
    nivel, classe: null, tipo: null, magico: false,
    vidaMax: Math.round(entre(TABELAS.vida, nivel)), manaMax: 0, regenVida: 0, regenMana: 0,
    ataque: Math.round(entre(TABELAS.ataque, nivel)), defesa: nivel, acerto: Math.round(3 + nivel * 1.5), esquiva: nivel, critico: 1,
    golpe: 1, intervalo: entre(TABELAS.ritmo, nivel), alcance: 1.4, xp: xpDoMonstro(nivel),
  };
}
// Chefe: golpes lentos e pesados, e vida para a luta durar mais a cada região.
export function fichaDeChefe(nivel) {
  const f = fichaDeMonstro(nivel);
  return { ...f, chefe: true, intervalo: 2.4, vidaMax: Math.round(f.vidaMax * entre(TABELAS.vidaDeChefe, nivel)), ataque: Math.round(f.ataque * 1.5), xp: f.xp * 15 };
}
