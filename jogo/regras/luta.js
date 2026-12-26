// Contas de combate. `agora` é o relógio do jogo em segundos e `sorte` é uma função que devolve de 0 a 1:
// os dois vêm de fora, para o servidor e os testes repetirem a mesma luta.
import { CLASSES, NIVEL_DA_AVANCADA, NIVEL_DA_ESCOLHA, SKILLS, skillNoNivel } from './classes.js';
import { velocidadeDeAndar } from './progresso.js';

const DEFESA_QUE_CORTA_METADE = 100, CRITICO = 1.6, VARIA = 0.1;
const CALMA = 5, DESCANSO = 0.05; // depois de 5 s sem luta, recupera mais 5% da vida e da mana por segundo
const TETO_DE_RAPIDEZ = 2.5; // atributo, skill e item juntos nunca passam disto
const POR_NIVEL = 0.04, CORTE_MAXIMO = 0.7; // dano que o jogador perde a cada nível que o monstro tem acima dele
const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

export const criarLutador = (ficha, agora = 0) => ({ ficha, vida: ficha.vidaMax, mana: ficha.manaMax, estados: {}, recargas: {}, livre: 0, relogio: agora, ultimaLuta: agora });

// Subiu de nível ou trocou de arma: a vida e a mana ficam como estavam, até o novo máximo.
export function trocarFicha(l, ficha) {
  l.ficha = ficha; l.vida = Math.min(l.vida, ficha.vidaMax); l.mana = Math.min(l.mana, ficha.manaMax);
}

// ---- Estados ----
export const valorDoEstado = (l, id, agora) => (l.estados[id]?.ate > agora ? l.estados[id].valor : 0);
// O mesmo estado não soma: renova, a não ser que o que está valendo seja mais forte.
export function porEstado(l, { id, dura, valor }, agora, ataque) {
  if ((l.ficha.chefe || l.ficha.classe) && (id === 'preso' || id === 'derruba')) dura /= 2; // chefe e jogador se soltam na metade do tempo
  if (id === 'redoma') valor = Math.round(l.ficha.vidaMax * valor);
  if (id === 'veneno') valor = Math.max(1, Math.round(ataque * valor));
  if (valorDoEstado(l, id, agora) > valor) return;
  l.estados[id] = { ate: agora + dura, valor, ...(id === 'veneno' && { proximo: agora + 1 }) };
}

// Multiplicam a velocidade de atacar e a de andar.
export const caido = (l, agora) => !!(valorDoEstado(l, 'atordoa', agora) || valorDoEstado(l, 'derruba', agora));
export const ritmoDeAtaque = (l, agora) => (caido(l, agora) ? 0 : Math.min(TETO_DE_RAPIDEZ / (l.ficha.rapidez ?? 1), 1 + valorDoEstado(l, 'pressa', agora) + valorDoEstado(l, 'pimenta', agora)) * (1 - valorDoEstado(l, 'lentidao', agora)));
// Quantas vezes mais rápido que alguém com agilidade 1: de 1 a 2,5, igual para golpe, tiro, soco e magia (menos que 1 com lentidão, 0 atordoado).
// O movimento do boneco e o efeito tocam nesta velocidade.
export const velocidadeDaAcao = (l, agora) => (l.ficha.rapidez ?? 1) * ritmoDeAtaque(l, agora);
// Segundos entre o começo desta ação (golpe ou skill) e o começo da próxima. O movimento inteiro cabe aqui dentro.
export const tempoDaAcao = (l, agora) => l.ficha.intervalo / ritmoDeAtaque(l, agora);
export const ritmoDeAndar = (l, agora) => (caido(l, agora) || valorDoEstado(l, 'preso', agora) ? 0 : velocidadeDeAndar(l.ficha) * (1 + valorDoEstado(l, 'passada', agora)) * (1 - valorDoEstado(l, 'lentidao', agora)));
export const podeAgir = (l, agora) => l.vida > 0 && agora >= l.livre && !caido(l, agora);

// Chamar a cada quadro: recupera vida e mana, aplica o veneno. Devolve o dano de cada segundo de veneno.
export function passar(l, agora) {
  const danos = [], v = l.estados.veneno;
  while (v && l.vida > 0 && v.proximo <= Math.min(agora, v.ate + 1e-6)) {
    const dano = Math.min(l.vida, Math.round(v.valor * (1 + valorDoEstado(l, 'marca', v.proximo))));
    l.vida -= dano; danos.push(dano); v.proximo += 1; l.ultimaLuta = agora;
  }
  const dt = agora - l.relogio, descanso = agora - l.ultimaLuta > CALMA ? DESCANSO : 0;
  const mel = valorDoEstado(l, 'mel', agora);
  l.relogio = agora;
  for (const id in l.estados) if (l.estados[id].ate <= agora) delete l.estados[id];
  if (l.vida > 0) {
    l.vida = Math.min(l.ficha.vidaMax, l.vida + (l.ficha.regenVida + l.ficha.vidaMax * (descanso + mel)) * dt);
    l.mana = Math.min(l.ficha.manaMax, l.mana + (l.ficha.regenMana + l.ficha.manaMax * descanso) * dt);
  }
  return danos;
}

// ---- Um golpe ----
// Parte do dano do jogador que passa num monstro mais forte. Monstro mais fraco não rende dano a mais, e monstro não sofre corte.
const emDuelo = ({ classe, nivel }) => { const [a, b] = CLASSES[classe].duelo; return a + (b - a) * limitar((nivel - 20) / 55, 0, 1); };
// Entre jogadores vale ainda o `duelo` da classe: sem ele, duas ou três skills acabariam a luta.
export const parteDoDano = (de, em) => (de.classe ? (1 - limitar((em.nivel - de.nivel) * POR_NIVEL, 0, CORTE_MAXIMO)) * (em.classe ? emDuelo(de) : 1) : 1);
// Em %, entre duas fichas. folhas: 0,4 tira 40 pontos. Entre jogadores a diferença pesa um quarto, para ninguém ficar intocável, e a magia só erra quem tem folhas.
export const chanceDeAcerto = (de, em, folhas = 0) => (de.magico ? 100 - (de.classe ? folhas * 100 : 0) : Math.max(5, limitar(80 + (de.acerto - em.esquiva) * (de.classe && em.classe ? 0.25 : 1), 5, 95) - folhas * 100));

// Tira a vida do alvo e devolve { alvo, dano, critico, errou, segurou } (segurou = parte que a redoma pegou).
export function golpear(de, em, vezes, agora, sorte) {
  de.ultimaLuta = em.ultimaLuta = agora;
  const f = de.ficha, critico = !f.magico && sorte() * 100 < f.critico + (valorDoEstado(de, 'mira', agora) + valorDoEstado(de, 'trevo', agora)) * 100; // crítico nunca erra
  if (!critico && sorte() * 100 >= chanceDeAcerto(f, em.ficha, valorDoEstado(em, 'folhas', agora))) return { alvo: em, dano: 0, critico: false, errou: true, segurou: 0 };
  const defesa = em.ficha.defesa * (1 + valorDoEstado(em, 'muralha', agora) + valorDoEstado(em, 'oleo', agora)) * (1 - valorDoEstado(em, 'abre', agora));
  let dano = Math.max(1, Math.round(f.ataque * parteDoDano(f, em.ficha) * (1 + valorDoEstado(de, 'forca', agora)) * vezes * (critico ? CRITICO : 1)
    * (1 + (sorte() * 2 - 1) * VARIA) * (DEFESA_QUE_CORTA_METADE / (DEFESA_QUE_CORTA_METADE + defesa))
    * (1 - valorDoEstado(em, 'casca', agora)) * (1 + valorDoEstado(em, 'marca', agora))));
  const segurou = Math.min(dano, valorDoEstado(em, 'redoma', agora));
  if (segurou && !(em.estados.redoma.valor -= segurou)) delete em.estados.redoma;
  dano = Math.min(dano - segurou, em.vida);
  em.vida -= dano;
  return { alvo: em, dano, critico, errou: false, segurou };
}

function gastarTempo(l, agora) {
  l.livre = agora + tempoDaAcao(l, agora);
  delete l.estados.invisivel; // agir revela
}

// Ataque simples, de jogador ou de monstro. null = ainda não pode bater.
export function atacar(de, em, agora, sorte) {
  if (!podeAgir(de, agora) || em.vida <= 0) return null;
  const golpe = golpear(de, em, de.ficha.golpe, agora, sorte);
  gastarTempo(de, agora);
  return golpe;
}

// ---- Skills ----
export const recargaDaSkill = (ficha, id) => SKILLS[id].recarga * (1 - (ficha.encurta ?? 0)); // em segundos, já com a agilidade
const nao = (motivo, texto) => ({ ok: false, motivo, texto });

// { ok: true } ou { ok: false, motivo, texto }, com o texto pronto para mostrar ao jogador.
export function podeUsar(l, id, agora) {
  const s = Object.hasOwn(SKILLS, id) ? SKILLS[id] : null, f = l.ficha;
  if (!s) return nao('desconhecida', 'Essa skill não existe');
  if (l.vida <= 0) return nao('caido', 'Você está caído');
  if (f.classe !== s.classe) return nao('classe', f.classe === 'peregrino' ? `Escolha uma classe no nível ${NIVEL_DA_ESCOLHA}` : `Só ${CLASSES[s.classe].nome} usa essa skill`);
  if (f.nivel < s.nivel) return nao('nivel', `Abre no nível ${s.nivel}`);
  if (s.nivel >= NIVEL_DA_AVANCADA && !f.avancada) return nao('avancada', `Fale com o Mestre das Classes e vire ${CLASSES[s.classe].avancada}`);
  if (f.tipo !== CLASSES[s.classe].tipo) return nao('arma', `Precisa de ${CLASSES[s.classe].tipo} na mão`);
  if (l.recargas[id] > agora) return nao('recarga', `Falta ${Math.ceil(l.recargas[id] - agora)} s`);
  if (l.mana < s.mana) return nao('mana', 'SP insuficiente');
  if (!podeAgir(l, agora)) return nao('ocupado', caido(l, agora) ? 'Você está atordoado' : 'Espere o golpe terminar');
  if (s.move && valorDoEstado(l, 'preso', agora)) return nao('preso', 'Você está preso');
  return { ok: true };
}

// Quem a skill pega, do mais perto ao mais longe, com o alvo tocado sempre primeiro.
// quem, alvo e monstros têm { x, z }; rumo em radianos (0 = +z, π/2 = +x) só vale sem alvo tocado.
const ABERTURA = Math.PI / 3; // cone de 120 graus à frente
export function alvosDaSkill(id, quem, monstros, alvo = null, rumo = 0) {
  const s = SKILLS[id], longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  if (s.alvo === 'si') return [];
  if (['um', 'area', 'salta'].includes(s.alvo) && (!alvo || longe(quem, alvo) > s.alcance)) return [];
  if (s.alvo === 'um') return [alvo];
  if (s.alvo === 'salta') {
    const pegos = [alvo];
    while (pegos.length < s.limite) {
      const daqui = pegos.at(-1), d = (m) => longe(daqui, m);
      const outro = monstros.filter((m) => !pegos.includes(m) && d(m) <= s.raio).sort((a, b) => d(a) - d(b))[0];
      if (!outro) break;
      pegos.push(outro);
    }
    return pegos;
  }
  const centro = s.alvo === 'area' ? alvo : quem, alcance = s.alvo === 'area' ? s.raio : s.alcance;
  if (alvo) rumo = Math.atan2(alvo.x - quem.x, alvo.z - quem.z);
  const pega = (m) => {
    const d = longe(centro, m);
    if (d > alcance) return false;
    if (d === 0 || s.alvo === 'area' || s.alvo === 'volta') return true;
    const desvio = Math.atan2(m.x - quem.x, m.z - quem.z) - rumo;
    if (s.alvo === 'linha') return Math.cos(desvio) >= 0 && Math.abs(Math.sin(desvio)) * d <= s.raio;
    return Math.cos(desvio) >= Math.cos(ABERTURA);
  };
  return monstros.filter(pega).sort((a, b) => (b === alvo) - (a === alvo) || longe(centro, a) - longe(centro, b)).slice(0, s.limite);
}

// alvos: lutadores já escolhidos (vazio em skill de si mesmo). Gasta mana e recarga só quando sai.
// Devolve { ok: true, golpes, cura } ou o motivo de podeUsar.
export function usarSkill(l, id, alvos, agora, sorte) {
  const pode = podeUsar(l, id, agora);
  if (!pode.ok) return pode;
  const s = skillNoNivel(id, l.ficha.skills?.[id]), golpes = [];
  const vivos = s.alvo === 'si' ? [] : alvos.filter((a) => a.vida > 0).slice(0, s.limite);
  if (s.alvo !== 'si' && !vivos.length) return nao('sem-alvo', 'Nenhum alvo no alcance');
  l.mana -= s.mana; l.recargas[id] = agora + recargaDaSkill(l.ficha, id);
  gastarTempo(l, agora);
  for (const alvo of vivos) {
    let acertou = !s.dano;
    l.ultimaLuta = alvo.ultimaLuta = agora;
    for (let i = 0; s.dano && i < s.golpes && alvo.vida > 0; i++) {
      const g = golpear(l, alvo, s.dano, agora, sorte);
      golpes.push(g); acertou ||= !g.errou;
    }
    if (acertou && alvo.vida > 0) for (const e of s.estados ?? []) porEstado(alvo, e, agora, l.ficha.ataque * parteDoDano(l.ficha, alvo.ficha));
  }
  let cura = 0;
  if (s.alvo === 'si') {
    for (const e of s.estados ?? []) porEstado(l, e, agora, l.ficha.ataque);
    cura = Math.min(l.ficha.vidaMax - l.vida, Math.round(l.ficha.vidaMax * (s.cura ?? 0)));
    l.vida += cura;
  }
  return { ok: true, golpes, cura };
}
