// Lutas de mentira, para medir tempo, vida perdida e XP por hora. Só os testes usam.
import { CLASSES, armaDe } from './classes.js';
import * as P from './progresso.js';
import * as L from './luta.js';
import * as J from './jogador.js';
import { usarAutomatico } from './itens.js';
import { ESPECIES, fichaDaEspecie } from '../monstros/especies.js';

export const SEIS = Object.keys(CLASSES).slice(1);
export const semente = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
export const novo = () => J.criarJogador({ nome: ' Zé ', cabelo: 'curto', cor: 'castanho' });
export const ate = (j, nivel) => { while (j.nivel < nivel) J.ganharXp(j, P.xpParaSubir(j.nivel) - j.xp); return j; };

// Gasta os pontos sempre no atributo mais atrasado em relação ao peso.
export function distribuir(j, pesos) {
  for (;;) {
    const a = Object.keys(pesos).sort((x, y) => j.atributos[x] / pesos[x] - j.atributos[y] / pesos[y]).find((x) => J.gastarPonto(j, x).ok);
    if (!a) return j;
  }
}
export const PESOS = {
  peregrino: { forca: 3, agilidade: 2, vitalidade: 1.5, destreza: 1 },
  montante: { forca: 3, agilidade: 1.5, vitalidade: 2, destreza: 1 },
  tempestario: { inteligencia: 3, agilidade: 2, vitalidade: 1.5, destreza: 1 },
  bacamarteiro: { destreza: 3, agilidade: 2, vitalidade: 1.5, sorte: 1 },
  ventaneiro: { destreza: 3, agilidade: 2, vitalidade: 1.5, forca: 1 },
  ferrabras: { forca: 3, agilidade: 2, vitalidade: 1.5, destreza: 1 },
  vulto: { forca: 3, agilidade: 2, vitalidade: 1, sorte: 1, destreza: 1 },
};
const degrau = (nivel) => (nivel >= 55 ? 5 : nivel >= 42 ? 4 : nivel >= 30 ? 3 : 2);
// Um jogador do nível, com a melhor arma que ele já pode usar. Do 50 em diante ela vem melhorada, como no jogo de verdade.
export function pronto(classe, nivel, mais = nivel >= 99 ? 7 : nivel >= 75 ? 5 : nivel >= 50 ? 3 : 0) {
  const j = ate(novo(), nivel);
  if (classe !== 'peregrino') { J.escolherClasse(j, classe); J.equipar(j, J.ganharArma(j, armaDe(CLASSES[classe].tipo, degrau(nivel)).id, mais).n); }
  return distribuir(j, PESOS[classe]);
}

// Uma luta a partir do instante t0. Um monstro começa a 8 quadradinhos e se aproxima; quatro já começam em volta.
// O jogador liga vantagens e enfraquecimentos assim que pode e depois usa a skill mais forte que alcança.
const ENFRAQUECE = ['abre', 'marca'];
const ordem = (s) => (s.alvo === 'si' || s.estados?.some((e) => ENFRAQUECE.includes(e.id)) ? 100 : s.dano * s.golpes);
export function lutar(j, eu, skills, fm, t0, sorte, quantos = 1, max = 300) {
  const passo = 0.05, aqui = { x: 0, z: 0 };
  const ms = Array.from({ length: quantos }, (_, i) => ({ ...L.criarLutador(fm, t0), longe: quantos > 1 ? 1.2 : 8, rumo: i * Math.PI / 2 }));
  let perdida = 0, quedas = 0, frascos = 0, t = t0;
  for (; ms.some((m) => m.vida > 0) && t < t0 + max; t += passo) {
    L.passar(eu, t);
    if (usarAutomatico(j, eu, t)) frascos++;
    for (const m of ms) {
      L.passar(m, t);
      if (m.longe > eu.ficha.alcance) m.longe -= 4 * passo * L.ritmoDeAndar(eu, t);
      if (m.longe > m.ficha.alcance) m.longe -= 2.5 * passo * L.ritmoDeAndar(m, t);
      m.x = Math.sin(m.rumo) * m.longe; m.z = Math.cos(m.rumo) * m.longe;
    }
    const vivos = ms.filter((m) => m.vida > 0), m = vivos[0];
    if (!m) break;
    if (L.podeAgir(eu, t)) {
      const alvos = (s) => L.alvosDaSkill(s.id, aqui, vivos, m);
      const s = skills.find((s) => {
        if (s.id === 'cortina-de-fumaca' || !L.podeUsar(eu, s.id, t).ok) return false;
        if (s.cura || s.id === 'redoma-dourada') return eu.vida < eu.ficha.vidaMax * 0.6;
        if (s.estados?.[0].id === 'preso' && m.longe < 2) return false; // prender só ajuda quem está longe
        return s.alvo === 'si' ? m.longe <= eu.ficha.alcance + 2 : alvos(s).length > 0;
      });
      if (s) { const r = L.usarSkill(eu, s.id, alvos(s), t, sorte); if (!r.ok) throw new Error(r.texto); perdida -= r.cura; } // vida perdida já descontada a cura
      else if (m.longe <= eu.ficha.alcance) L.atacar(eu, m, t, sorte);
    }
    for (const m of vivos) if (m.longe <= m.ficha.alcance) perdida += L.atacar(m, eu, t, sorte)?.dano ?? 0;
    if (eu.vida <= 0) { eu.vida = eu.ficha.vidaMax; quedas++; } // cai e levanta: a luta vai até o fim para `perdida` contar tudo
  }
  return { segundos: t - t0, perdida: perdida / eu.ficha.vidaMax * 100, quedas, frascos, fim: t };
}
// Média de n lutas em sequência com a mesma pessoa, para a recarga longa pesar como pesa no jogo.
export function media(j, fm, n, { pausa = 8, quantos = 1, s = 7, max } = {}) {
  const sorte = semente(s), soma = { segundos: 0, perdida: 0, quedas: 0, frascos: 0 }, eu = L.criarLutador(J.fichaDoJogador(j));
  const skills = J.skillsAbertas(j).sort((a, b) => ordem(b) - ordem(a));
  for (let i = 0, t = 0; i < n; i++) { const r = lutar(j, eu, skills, fm, t, sorte, quantos, max); for (const k in soma) soma[k] += r[k] / n; t = r.fim + pausa; }
  return soma;
}
export const comVida = (fm, vezes) => ({ ...fm, vidaMax: Math.round(fm.vidaMax * vezes) });

// Os quatro mapas do mato, com o nível até onde vale a pena ficar em cada um.
export const MAPAS = [
  { nome: 'verde', ate: 8, especies: ['tatu-bolota', 'sapo-lanterna', 'gralha-do-pinhao'] },
  { nome: 'laranja', ate: 16, especies: ['gralha-do-pinhao', 'caranguejo-bau', 'guara-rubro', 'tartaruga-coral'] },
  { nome: 'vermelho', ate: 23, especies: ['guara-rubro', 'tartaruga-coral', 'carcara-ligeiro', 'lobo-guara', 'calango-de-pedra'] },
  { nome: 'proibido', ate: 30, especies: ['calango-de-pedra', 'capim-vivo', 'aranha-cipo', 'onca-musgo'] },
];
// Minutos para passar do nível, caçando no mapa certo as espécies perto do nível (de 5 abaixo a 3 acima):
// a luta medida, 8 s até o próximo monstro e descanso até a vida encher.
export function minutosDoNivel(nivel, n = 40) {
  const mapa = MAPAS.find((m) => nivel < m.ate), perto = mapa.especies.map((id) => ESPECIES[id]).filter((e) => e.nivel >= nivel - 5 && e.nivel <= nivel + 3);
  const classes = nivel < 20 ? ['peregrino'] : SEIS, conta = { xp: 0, seg: 0, perdida: 0, luta: 0, vezes: 0 };
  for (const c of classes) { const j = pronto(c, nivel); for (const e of perto) {
    const r = media(j, fichaDaEspecie(e), n);
    conta.xp += P.xpDoMonstro(e.nivel) * P.parteDoXp(e.nivel, nivel); conta.seg += r.segundos + Math.max(8, 5 + r.perdida / 5); conta.perdida += r.perdida; conta.luta += r.segundos; conta.vezes++;
  } }
  return { mapa: mapa.nome, minutos: P.xpParaSubir(nivel) / conta.xp * conta.seg / 60, luta: conta.luta / conta.vezes, perdida: conta.perdida / conta.vezes, especies: perto.length };
}
