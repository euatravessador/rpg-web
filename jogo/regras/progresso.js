// Níveis, atributos e os números de combate de quem luta. Contas puras: nada aqui guarda estado.
import { CLASSES, TIPOS } from './classes.js';

export const NIVEL_MAXIMO = 99, ATRIBUTO_MAXIMO = 99;
export const ATRIBUTOS = ['forca', 'agilidade', 'vitalidade', 'inteligencia', 'destreza', 'sorte'];

// ---- XP ----
// Quantos monstros do próprio nível pedem cada nível: poucos no começo, centenas perto do 99.
const abates = (nivel) => 4 + 0.45 * nivel + 0.0007 * nivel ** 3;
export const xpDoMonstro = (nivel) => Math.round(5 * nivel ** 1.5 + 5);
// XP para sair deste nível; Infinity no nível máximo.
export const xpParaSubir = (nivel) => (nivel >= NIVEL_MAXIMO ? Infinity : Math.round(abates(nivel) * xpDoMonstro(nivel)));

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

// ---- Números de combate ----
export const ataqueDaArma = (arma, mais) => Math.round(arma.ataque * (1 + 0.05 * mais)); // +15 = 75% a mais

// arma: item de ARMAS ou null (mãos vazias). Tudo é recalculado do zero, então tirar um item nunca deixa sobra.
export function calcularFicha({ nivel, classe, atributos: a, arma = null, mais = 0 }) {
  const c = CLASSES[classe], t = TIPOS[arma?.tipo ?? c.tipo];
  const p = a[t.principal];
  return {
    nivel, classe, tipo: arma?.tipo ?? null, magico: !!t.magico,
    vidaMax: Math.round((60 + 14 * nivel) * c.vida * (1 + a.vitalidade / 100)),
    manaMax: Math.round((40 + 3 * nivel) * c.mana * (1 + a.inteligencia / 100)),
    regenVida: 0.5 + nivel * 0.05 + a.vitalidade * 0.05, // por segundo, em luta
    regenMana: (2 + nivel * 0.06) * c.mana * (1 + a.inteligencia / 100),
    ataque: Math.round((arma ? ataqueDaArma(arma, mais) : 2) + p + (p / 10) ** 2 + a[t.secundario] / 5 + nivel),
    defesa: Math.round((nivel * 0.8 + a.vitalidade * 0.5) * c.defesa),
    acerto: nivel + a.destreza,
    esquiva: nivel + a.agilidade,
    critico: 1 + a.sorte * 0.3 + t.critico, // em %
    golpe: t.golpe,
    intervalo: t.intervalo / (1 + a[t.ritmo] / 150),
    alcance: t.alcance,
  };
}

// Monstro comum de um nível, para monstros usar como ponto de partida. Mesmo formato da ficha do jogador.
// Chefe leva `chefe: true`: prender e derrubar valem metade do tempo nele.
export function fichaDeMonstro(nivel) {
  return {
    nivel, classe: null, tipo: null, magico: false,
    vidaMax: Math.round(30 + 9 * nivel + 0.75 * nivel ** 2), manaMax: 0, regenVida: 0, regenMana: 0,
    ataque: Math.round(5 + nivel + 0.018 * nivel ** 2), defesa: nivel, acerto: Math.round(15 + nivel * 1.5), esquiva: nivel, critico: 1,
    golpe: 1, intervalo: 1.2, alcance: 1.4, xp: xpDoMonstro(nivel),
  };
}
