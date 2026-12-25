// O jogador que se salva: só dados simples. O que dá para calcular (pontos livres, vida, ataque) não é guardado.
import { ARMAS, ATAQUE, CLASSES, NIVEL_DA_ESCOLHA, SKILLS, armaDe } from './classes.js';
import { MAIS_MAXIMO, PEDRAS } from './aprimorar.js';
import { ATRIBUTOS, ATRIBUTO_MAXIMO, NIVEL_MAXIMO, calcularFicha, custoDoPonto, pontosGastos, pontosTotais, xpParaSubir } from './progresso.js';

export const VERSAO = 1, LUGARES = 9, NOME_MAXIMO = 16;
const CHAVE = 'rpg-web.jogador';
const ok = { ok: true }, nao = (motivo, texto) => ({ ok: false, motivo, texto });
const tem = (tabela, id) => typeof id === 'string' && Object.hasOwn(tabela, id);
const zerados = () => Object.fromEntries(ATRIBUTOS.map((a) => [a, 1]));
const contarPedras = (salvas) => Object.fromEntries(Object.keys(PEDRAS).map((id) => [id, inteiro(salvas?.[id], 0, Number.MAX_SAFE_INTEGER) ? salvas[id] : 0]));
const limparNome = (nome) => (typeof nome === 'string' ? [...nome.replace(/\p{C}/gu, '').trim()].slice(0, NOME_MAXIMO).join('') : '');

// itens: [{ n, id, mais }], com n único por jogador; `arma` guarda o n do item na mão. pedras: { id: quantidade }.
export function criarJogador({ nome, cabelo, cor }) {
  return {
    versao: VERSAO, nome: limparNome(nome) || 'Aventureiro', aparencia: { cabelo, cor },
    nivel: 1, xp: 0, classe: 'peregrino', atributos: zerados(),
    itens: [{ n: 1, id: 'espada-de-treino', mais: 0 }], arma: 1,
    pedras: contarPedras(),
    atalhos: [ATAQUE, ...Array(LUGARES - 1).fill(null)],
  };
}

export const armaNaMao = (j) => j.itens.find((i) => i.n === j.arma) ?? null;
export function fichaDoJogador(j) {
  const item = armaNaMao(j);
  return calcularFicha({ ...j, arma: item && ARMAS[item.id], mais: item?.mais });
}
export const pontosLivres = (j) => pontosTotais(j.nivel) - pontosGastos(j.atributos);
export const skillsAbertas = (j) => Object.values(SKILLS).filter((s) => s.classe === j.classe && s.nivel <= j.nivel);

// Devolve quantos níveis subiu, os pontos ganhos e as skills que abriram.
export function ganharXp(j, xp) {
  if (!(xp > 0 && Number.isFinite(xp))) return { subiu: 0, pontos: 0, skills: [] };
  const antes = j.nivel, livres = pontosLivres(j), abertas = skillsAbertas(j);
  j.xp += Math.round(xp);
  while (j.xp >= xpParaSubir(j.nivel)) j.xp -= xpParaSubir(j.nivel++);
  if (j.nivel === NIVEL_MAXIMO) j.xp = 0;
  return { subiu: j.nivel - antes, pontos: pontosLivres(j) - livres, skills: skillsAbertas(j).filter((s) => !abertas.includes(s)) };
}

export function gastarPonto(j, atributo) {
  if (!ATRIBUTOS.includes(atributo)) return nao('desconhecido', 'Esse atributo não existe');
  if (j.atributos[atributo] >= ATRIBUTO_MAXIMO) return nao('maximo', 'Já está no máximo');
  if (pontosLivres(j) < custoDoPonto(j.atributos[atributo])) return nao('pontos', 'Faltam pontos');
  j.atributos[atributo]++;
  return ok;
}

export function ganharArma(j, id, mais = 0) {
  if (!tem(ARMAS, id)) throw new Error(`arma desconhecida: ${id}`);
  const item = { n: Math.max(0, ...j.itens.map((i) => i.n)) + 1, id, mais };
  j.itens.push(item);
  return item;
}

export function equipar(j, n) {
  const item = j.itens.find((i) => i.n === n), arma = item && tem(ARMAS, item.id) && ARMAS[item.id];
  if (!arma) return nao('item', 'Você não tem essa arma');
  if (arma.tipo !== CLASSES[j.classe].tipo) return nao('classe', `${CLASSES[j.classe].nome} não usa ${arma.tipo}`);
  if (arma.nivel > j.nivel) return nao('nivel', `Precisa do nível ${arma.nivel}`);
  j.arma = n;
  return ok;
}

export function escolherClasse(j, classe) {
  if (!tem(CLASSES, classe) || classe === 'peregrino') return nao('desconhecida', 'Essa classe não existe');
  if (j.classe !== 'peregrino') return nao('ja-escolheu', `Você já é ${CLASSES[j.classe].nome}`);
  if (j.nivel < NIVEL_DA_ESCOLHA) return nao('nivel', `Abre no nível ${NIVEL_DA_ESCOLHA}`);
  j.classe = classe;
  const inicial = armaDe(CLASSES[classe].tipo, 1).id, item = j.itens.find((i) => i.id === inicial) ?? ganharArma(j, inicial);
  if (ARMAS[armaNaMao(j)?.id]?.tipo !== CLASSES[classe].tipo) j.arma = item.n; // Montante continua com a espada que já usa
  return ok;
}

// ---- Salvar e abrir ----
// Depósito: { ler(chave), gravar(chave, texto) }, direto ou com promessa. Hoje é o aparelho; depois, o servidor.
const noAparelho = { ler: (chave) => localStorage.getItem(chave), gravar: (chave, texto) => localStorage.setItem(chave, texto) };

// MIGRACOES[v] recebe o dado da versão v e devolve o da versão v + 1.
export const MIGRACOES = {};

const inteiro = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const palavra = (v) => typeof v === 'string' && /^[\w#-]{1,32}$/.test(v);

// Texto salvo -> jogador conferido. Dano no miolo (nível, classe, xp) lança erro; o resto é consertado.
function lerJogador(texto) {
  let d = JSON.parse(texto);
  if (!inteiro(d?.versao, 0, Infinity)) throw new Error('sem versão');
  if (d.versao > VERSAO) throw Object.assign(new Error('versão nova'), { motivo: 'versao-nova' });
  while (d.versao < VERSAO) d = { ...MIGRACOES[d.versao](d), versao: d.versao + 1 };
  if (!limparNome(d.nome) || !inteiro(d.nivel, 1, NIVEL_MAXIMO) || !tem(CLASSES, d.classe) || !inteiro(d.xp, 0, Infinity) || !Array.isArray(d.itens)
    || (d.classe !== 'peregrino' && d.nivel < NIVEL_DA_ESCOLHA)) throw new Error('dado estragado');

  const j = { ...d, nome: limparNome(d.nome) };
  if (j.xp >= xpParaSubir(j.nivel)) j.xp = xpParaSubir(j.nivel) - 1; // a tabela de XP mudou
  if (j.nivel === NIVEL_MAXIMO) j.xp = 0;
  j.aparencia = { cabelo: palavra(d.aparencia?.cabelo) ? d.aparencia.cabelo : null, cor: palavra(d.aparencia?.cor) ? d.aparencia.cor : null };
  j.atributos = Object.fromEntries(ATRIBUTOS.map((a) => [a, d.atributos?.[a]]));
  if (!ATRIBUTOS.every((a) => inteiro(j.atributos[a], 1, ATRIBUTO_MAXIMO)) || pontosLivres(j) < 0) j.atributos = zerados(); // devolve os pontos
  j.pedras = contarPedras(d.pedras); // quem salvou antes das pedras começa com zero
  const vistos = new Set();
  j.itens = d.itens.filter((i) => inteiro(i?.n, 1, Number.MAX_SAFE_INTEGER - 1) && palavra(i.id) && !vistos.has(i.n) && vistos.add(i.n))
    .map((i) => (tem(ARMAS, i.id) && !inteiro(i.mais, 0, MAIS_MAXIMO) ? { ...i, mais: 0 } : i));
  if (!equipar(j, d.arma).ok) {
    j.arma = null;
    if (!j.itens.some((i) => equipar(j, i.n).ok)) equipar(j, ganharArma(j, armaDe(CLASSES[j.classe].tipo, 1).id).n);
  }
  const usados = new Set();
  j.atalhos = Array.from({ length: LUGARES }, (_, i) => {
    const id = d.atalhos?.[i];
    return (id === ATAQUE || tem(SKILLS, id)) && !usados.has(id) && usados.add(id) ? id : null;
  });
  return j;
}

const tentar = (texto) => { try { return { jogador: lerJogador(texto) }; } catch (e) { return { motivo: e.motivo ?? 'estragado' }; } };

// { ok: true } ou { ok: false, motivo }. A cópia anterior boa fica em `.copia`; nunca grava por cima de uma versão mais nova.
export async function salvar(j, deposito = noAparelho) {
  const texto = JSON.stringify(j); // antes de qualquer espera: é o retrato deste instante
  try {
    const antigo = await deposito.ler(CHAVE);
    if (antigo) {
      const lido = tentar(antigo);
      if (lido.motivo === 'versao-nova') return nao('versao-nova', 'Atualize a página para continuar');
      if (lido.jogador) await deposito.gravar(`${CHAVE}.copia`, antigo);
    }
    await deposito.gravar(CHAVE, texto);
    return ok;
  } catch { return nao('sem-acesso', 'Não deu para salvar neste aparelho'); }
}

// O jogador pediu para começar do zero: troca o progresso por `j` mesmo se for de versão nova ou estragado. O que havia fica em `.antigo`.
export async function recomecar(j, deposito = noAparelho) {
  try {
    const antigo = await deposito.ler(CHAVE);
    if (antigo) await deposito.gravar(`${CHAVE}.antigo`, antigo);
    for (const chave of [CHAVE, `${CHAVE}.copia`]) await deposito.gravar(chave, JSON.stringify(j));
    return ok;
  } catch { return nao('sem-acesso', 'Não deu para salvar neste aparelho'); }
}

// { jogador, motivo }: motivo null (tudo certo), 'copia' (o principal estragou e a cópia anterior abriu),
// e, com jogador null: 'vazio' (primeira vez), 'estragado', 'versao-nova' ou 'sem-acesso'.
export async function abrir(deposito = noAparelho) {
  try {
    const texto = await deposito.ler(CHAVE), copia = await deposito.ler(`${CHAVE}.copia`);
    if (!texto && !copia) return { jogador: null, motivo: 'vazio' };
    const principal = texto ? tentar(texto) : { motivo: 'estragado' };
    if (principal.jogador) return { jogador: principal.jogador, motivo: null };
    if (principal.motivo === 'versao-nova') return { jogador: null, motivo: 'versao-nova' };
    if (texto) try { await deposito.gravar(`${CHAVE}.estragado`, texto); } catch { /* só para investigar depois */ }
    const reserva = copia ? tentar(copia) : {};
    return reserva.jogador ? { jogador: reserva.jogador, motivo: 'copia' } : { jogador: null, motivo: 'estragado' };
  } catch { return { jogador: null, motivo: 'sem-acesso' }; }
}
