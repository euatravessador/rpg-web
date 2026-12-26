// Lutas de mentira, para medir tempo, vida perdida e XP por hora. Só os testes usam.
import { CLASSES, NIVEL_DA_AVANCADA, NIVEL_DA_ESCOLHA, armaDe, flechaDoNivel } from './classes.js';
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
const degrau = (nivel) => (nivel >= 55 ? 5 : nivel >= 42 ? 4 : nivel >= 30 ? 3 : nivel >= 20 ? 2 : 1);
// Um jogador do nível, com a melhor arma que ele já pode usar. Do 50 em diante ela vem melhorada, como no jogo de verdade.
export function pronto(classe, nivel, mais = nivel >= 99 ? 7 : nivel >= 75 ? 5 : nivel >= 50 ? 3 : 0, jeito = 'equilibrado') {
  const j = ate(novo(), nivel);
  if (classe !== 'peregrino') { J.escolherClasse(j, classe); J.equipar(j, J.ganharArma(j, armaDe(CLASSES[classe].tipo, degrau(nivel)).id, mais).n); }
  if (classe !== 'peregrino') {
    if (nivel >= NIVEL_DA_AVANCADA) J.evoluirClasse(j);
    const { skills, umaPorVez } = JEITOS[jeito], fila = skills(J.skillsAbertas(j));
    while (J.pontosDeSkillLivres(j)) J.subirSkill(j, (umaPorVez ? fila.find((s) => J.nivelDaSkill(j, s.id) < 10) : fila.toSorted((a, b) => J.nivelDaSkill(j, a.id) - J.nivelDaSkill(j, b.id))[0]).id);
  }
  if (classe === 'ventaneiro') j.mochila[flechaDoNivel(nivel)] = 1e9; // aljava cheia da flecha do nível
  return distribuir(j, JEITOS[jeito].pesos(PESOS[classe]));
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
  const classes = nivel < NIVEL_DA_ESCOLHA ? ['peregrino'] : SEIS, conta = { xp: 0, seg: 0, perdida: 0, luta: 0, vezes: 0 };
  for (const c of classes) { const j = pronto(c, nivel); for (const e of perto) {
    const r = media(j, fichaDaEspecie(e), n);
    conta.xp += P.xpDoMonstro(e.nivel) * P.parteDoXp(e.nivel, nivel); conta.seg += r.segundos + Math.max(8, 5 + r.perdida / 5); conta.perdida += r.perdida; conta.luta += r.segundos; conta.vezes++;
  } }
  return { mapa: mapa.nome, minutos: P.xpParaSubir(nivel) / conta.xp * conta.seg / 60, luta: conta.luta / conta.vezes, perdida: conta.perdida / conta.vezes, especies: perto.length };
}

// ---- Várias distribuições de pontos ----
// Além da equilibrada (PESOS): quem prefere vida e quem prefere velocidade.
export const JEITOS = {
  equilibrado: { pesos: (p) => p, skills: (l) => l }, // pontos de skill por igual
  duro: { pesos: (p) => ({ ...p, vitalidade: 3, agilidade: 1 }), skills: (l) => l.filter((s) => s.alvo === 'si').concat(l.filter((s) => s.alvo !== 'si')), umaPorVez: true }, // vantagens primeiro
  ligeiro: { pesos: (p) => ({ ...p, vitalidade: 1, agilidade: 3 }), skills: (l) => l.toSorted((a, b) => b.dano * b.golpes - a.dano * a.golpes), umaPorVez: true }, // a mais forte até o 10, depois a próxima
};

// ---- Duelo ----
// Dois jogadores começam a 10 quadradinhos, sem poções. Cada um chega à distância da sua arma, liga vantagens, se defende
// quando apanha e usa a skill mais forte que alcança; quem luta de longe foge de quem está preso, caído ou lento. Devolve 0 ou 1.
const ANDA = 6.7, PLANTADO = 0.35, PROTEGE = ['redoma', 'casca', 'muralha', 'folhas'], SEGURA = ['preso', 'derruba', 'lentidao', 'atordoa'];
export function duelar(ja, jb, sorte, max = 120) {
  const quem = [ja, jb].map((j, i) => ({ l: L.criarLutador(J.fichaDoJogador(j)), skills: J.skillsAbertas(j).sort((a, b) => ordem(b) - ordem(a)), x: 0, z: i * 10, preso: 0 }));
  const passo = 0.05, longeDe = quem.map((q) => q.l.ficha.alcance > 3);
  let t = 0;
  for (; t < max && quem.every((q) => q.l.vida > 0); t += passo) {
    for (const q of quem) L.passar(q.l, t);
    const primeiro = sorte() < 0.5 ? 0 : 1;
    for (const i of [primeiro, 1 - primeiro]) {
      const eu = quem[i], ele = quem[1 - i], l = eu.l, m = ele.l, tem = (x, id) => L.valorDoEstado(x, id, t);
      if (l.vida <= 0 || m.vida <= 0) continue;
      const longe = Math.abs(eu.z - ele.z), vejo = !tem(m, 'invisivel'), parte = l.vida / l.ficha.vidaMax;
      if (L.podeAgir(l, t)) {
        const s = eu.skills.find((s) => {
          if (!L.podeUsar(l, s.id, t).ok) return false;
          const e = s.estados?.[0].id;
          if (s.cura) return parte < 0.65;
          if (e === 'invisivel') return parte < 0.8 && longe > 2;
          if (PROTEGE.includes(e)) return parte < 0.85 && longe <= m.ficha.alcance + 2;
          if (s.alvo === 'si') return longe <= l.ficha.alcance + 2;
          if (!vejo || !L.alvosDaSkill(s.id, eu, [ele], ele).length) return false;
          return e !== 'preso' || (longe <= 4 && !longeDe[1 - i]);
        });
        const age = s ? L.usarSkill(l, s.id, s.alvo === 'si' ? [] : [m], t, sorte).ok : vejo && longe <= l.ficha.alcance && !!L.atacar(l, m, t, sorte);
        if (age) {
          eu.preso = t + PLANTADO / Math.max(0.5, L.velocidadeDaAcao(l, t));
          if (s?.move) eu.z = ele.z + Math.sign(eu.z - ele.z) * Math.min(longe, 1.2);
        }
      }
      if (t < eu.preso) continue;
      const anda = ANDA * passo * L.ritmoDeAndar(l, t), rumo = Math.sign(eu.z - ele.z) || (i ? 1 : -1), foge = longeDe[i] && !longeDe[1 - i] && SEGURA.some((e) => tem(m, e)) && longe < l.ficha.alcance - 0.5;
      if (foge) eu.z += rumo * anda; else if (vejo && longe > l.ficha.alcance * 0.95) eu.z -= rumo * Math.min(anda, longe - l.ficha.alcance * 0.95);
    }
  }
  const [a, b] = quem.map((q) => q.l.vida / q.l.ficha.vidaMax);
  return { ganhou: a === b ? (sorte() < 0.5 ? 0 : 1) : a > b ? 0 : 1, segundos: t };
}
// Todas contra todas, com cada par de distribuições. Devolve { taxa[a][b]: parte das vitórias de a sobre b, geral[a], segundos }.
export function torneio(nivel, vezes, s = 1) {
  const sorte = semente(s), jeitos = Object.keys(JEITOS), gente = Object.fromEntries(SEIS.map((c) => [c, jeitos.map((k) => pronto(c, nivel, undefined, k))]));
  const taxa = Object.fromEntries(SEIS.map((c) => [c, {}])); let segundos = 0, n = 0;
  SEIS.forEach((a, i) => SEIS.slice(i + 1).forEach((b) => {
    let ganhas = 0, lutas = 0;
    for (const x of gente[a]) for (const y of gente[b]) for (let k = 0; k < vezes; k++) { const r = duelar(x, y, sorte); ganhas += r.ganhou === 0; lutas++; segundos += r.segundos; n++; }
    taxa[a][b] = ganhas / lutas; taxa[b][a] = 1 - ganhas / lutas;
  }));
  return { taxa, geral: Object.fromEntries(SEIS.map((c) => [c, Object.values(taxa[c]).reduce((x, y) => x + y, 0) / 5])), segundos: segundos / n };
}
