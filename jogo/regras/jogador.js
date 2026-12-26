// O jogador que se salva: só dados simples. O que dá para calcular (pontos livres, vida, ataque) não é guardado.
import { EFEITOS } from './itens.js';
import { ARMAS, ATAQUE, BICHINHOS, CLASSES, FLECHAS, NIVEL_DA_AVANCADA, NIVEL_DA_ESCOLHA, SKILLS, SKILL_MAXIMA, armaDe, skillNoNivel, valorDoBichinho } from './classes.js';
import { MAIS_MAXIMO, PEDRAS } from './aprimorar.js';
import { ATRIBUTOS, ATRIBUTO_MAXIMO, NIVEL_MAXIMO, calcularFicha, custoDoPonto, parteDoXp, pontosDeSkill, pontosGastos, pontosTotais, xpParaSubir } from './progresso.js';

export const FLECHAS_DE_PRESENTE = 500;
export const VERSAO = 4, LUGARES = 9, NOME_MAXIMO = 16;
const CHAVE = 'rpg-web.jogador';
const ok = { ok: true }, nao = (motivo, texto) => ({ ok: false, motivo, texto });
const tem = (tabela, id) => typeof id === 'string' && Object.hasOwn(tabela, id);
const zerados = () => Object.fromEntries(ATRIBUTOS.map((a) => [a, 1]));
const contarPedras = (salvas) => Object.fromEntries(Object.keys(PEDRAS).map((id) => [id, inteiro(salvas?.[id], 0, Number.MAX_SAFE_INTEGER) ? salvas[id] : 0]));
const autoLimpo = (a) => Object.fromEntries([['vida', 50], ['sp', 30]].map(([k, porcento]) => [k, { ligado: a?.[k]?.ligado === true, porcento: inteiro(a?.[k]?.porcento, 1, 99) ? a[k].porcento : porcento, item: palavra(a?.[k]?.item) ? a[k].item : null }]));
const limparNome = (nome) => (typeof nome === 'string' ? [...nome.replace(/\p{C}/gu, '').trim()].slice(0, NOME_MAXIMO).join('') : '');

// itens: [{ n, id, mais }], com n único por jogador; `arma` guarda o n do item na mão. pedras: { id: quantidade }.
// mochila: { id: quantidade }, sem zeros. auto: uso sozinho de itens; item null = o mais fraco que sirva.
// bichinhos: { id: mais }; bichinho: o que está ao lado, ou null. admin: personagem de teste do dono (admin.js).
// skills: { id: nível }, só das que passaram do 1. avancada: já evoluiu no Mestre das Classes.
// sexo: 'm' ou 'f'; qualquer outra coisa vira 'm', como quem salvou antes de existir a escolha.
const sexoDe = (v) => (v === 'f' ? 'f' : 'm');
export function criarJogador({ nome, sexo, cabelo, cor }) {
  return {
    versao: VERSAO, nome: limparNome(nome) || 'Aventureiro', aparencia: { sexo: sexoDe(sexo), cabelo, cor },
    nivel: 1, xp: 0, classe: 'peregrino', avancada: false, skills: {}, atributos: zerados(),
    itens: [{ n: 1, id: 'espada-de-treino', mais: 0 }], arma: 1,
    pedras: contarPedras(), mochila: {}, patacas: 0, auto: autoLimpo(),
    atalhos: [ATAQUE, ...Array(LUGARES - 1).fill(null)],
    bichinhos: {}, bichinho: null, admin: false,
  };
}

export const armaNaMao = (j) => j.itens.find((i) => i.n === j.arma) ?? null;
export function fichaDoJogador(j) {
  const item = armaNaMao(j), b = j.bichinho;
  const f = { ...calcularFicha({ ...j, arma: item && ARMAS[item.id], mais: item?.mais }), avancada: ehAvancado(j), skills: j.skills,
    bichinho: b ? { id: b, mais: j.bichinhos[b], valor: valorDoBichinho(b, j.bichinhos[b]) } : null };
  if (f.tipo === 'arco') f.aljava = j.mochila; // a própria mochila: cada tiro gasta dela
  return f;
}
export const pontosLivres = (j) => pontosTotais(j.nivel) - pontosGastos(j.atributos);
// ---- Classe avançada e nível das skills ----
export const ehAvancado = (j) => j.avancada && j.nivel >= NIVEL_DA_AVANCADA;
const aberta = (j, s) => s.classe === j.classe && s.nivel <= j.nivel && (s.nivel < NIVEL_DA_AVANCADA || ehAvancado(j));
export const skillsAbertas = (j) => Object.values(SKILLS).filter((s) => aberta(j, s));
export const nomeDaClasse = (j) => CLASSES[j.classe][ehAvancado(j) ? 'avancada' : 'nome'];
export const podeEscolherClasse = (j) => j.classe === 'peregrino' && j.nivel >= NIVEL_DA_ESCOLHA;
export const podeEvoluir = (j) => j.classe !== 'peregrino' && j.nivel >= NIVEL_DA_AVANCADA && !j.avancada;
export const nivelDaSkill = (j, id) => (tem(SKILLS, id) && aberta(j, SKILLS[id]) ? j.skills[id] ?? 1 : 0); // 0 = fechada
const gastosEmSkill = (skills) => Object.values(skills).reduce((s, n) => s + n - 1, 0);
export const pontosDeSkillLivres = (j) => (j.classe === 'peregrino' ? 0 : pontosDeSkill(j.nivel) - gastosEmSkill(j.skills));
export function subirSkill(j, id) {
  const n = nivelDaSkill(j, id);
  if (!n) return nao('fechada', 'Você ainda não tem essa skill');
  if (n >= SKILL_MAXIMA) return nao('maximo', 'Já está no máximo');
  if (pontosDeSkillLivres(j) < 1) return nao('pontos', 'Faltam pontos de skill');
  j.skills[id] = n + 1;
  return { ok: true, nivel: n + 1, texto: `${SKILLS[id].nome} subiu para o nível ${n + 1}` };
}
// O que muda no próximo nível, pronto para a tela: [{ nome, de, para }], com texto. [] se a skill está fechada ou no máximo.
const virgula = (v, casas = 0) => String(+v.toFixed(casas)).replace('.', ','), porCento = (v) => `${virgula(v * 100)}%`, segundos = (v) => `${virgula(v, 1)} s`;
const FORCA = { lentidao: 'Lentidão', veneno: 'Veneno por segundo', forca: 'Ataque a mais', redoma: 'Vida que segura', casca: 'Dano a menos', muralha: 'Defesa a mais', abre: 'Defesa tirada do alvo', mira: 'Crítico a mais', folhas: 'Esquiva a mais', marca: 'Dano a mais no alvo', pressa: 'Velocidade de ataque', passada: 'Velocidade de andar' };
const TEMPO = { atordoa: 'Atordoa por', derruba: 'Derruba por', preso: 'Prende por', invisivel: 'Invisível por' };
export function previaDaSkill(j, id) {
  const n = nivelDaSkill(j, id);
  if (!n || n >= SKILL_MAXIMA) return [];
  const [a, b] = [n, n + 1].map((v) => skillNoNivel(id, v)), linhas = [];
  if (a.dano) linhas.push([a.golpes > 1 ? 'Dano somado' : 'Dano', porCento(a.dano * a.golpes), porCento(b.dano * b.golpes)]);
  if (a.cura) linhas.push(['Cura da sua vida', `${virgula(a.cura * 100, 1)}%`, `${virgula(b.cura * 100, 1)}%`]);
  a.estados?.forEach((e, i) => { const f = b.estados[i]; if (FORCA[e.id]) linhas.push([FORCA[e.id], `${virgula(e.valor * 100, 1)}%`, `${virgula(f.valor * 100, 1)}%`]); linhas.push([TEMPO[e.id] ?? (a.estados.length > 1 ? `Duração de ${FORCA[e.id].toLowerCase()}` : 'Duração'), segundos(e.dura), segundos(f.dura)]); });
  return linhas.filter(([, de, para]) => de !== para).map(([nome, de, para]) => ({ nome, de, para }));
}

// Devolve quantos níveis subiu, os pontos de atributo e de skill ganhos e dois avisos, que só vêm no nível em que passam a valer:
// podeEscolher (primeira classe) e podeEvoluir (avançada). As skills abrem com a classe, não com o nível.
// nivelDoMonstro: quando vem, monstro muito abaixo do jogador rende menos.
export function ganharXp(j, xp, nivelDoMonstro = null) {
  if (nivelDoMonstro !== null) xp = Math.max(1, xp * parteDoXp(nivelDoMonstro, j.nivel));
  if (!(xp > 0 && Number.isFinite(xp))) return { subiu: 0, pontos: 0, pontosDeSkill: 0, podeEscolher: false, podeEvoluir: false, skills: [] };
  const antes = j.nivel, livres = pontosLivres(j), deSkill = pontosDeSkillLivres(j), avisos = [podeEscolherClasse(j), podeEvoluir(j)];
  j.xp += Math.round(xp);
  while (j.xp >= xpParaSubir(j.nivel)) j.xp -= xpParaSubir(j.nivel++);
  if (j.nivel === NIVEL_MAXIMO) j.xp = 0;
  return { subiu: j.nivel - antes, pontos: pontosLivres(j) - livres, pontosDeSkill: pontosDeSkillLivres(j) - deSkill, podeEscolher: !avisos[0] && podeEscolherClasse(j), podeEvoluir: !avisos[1] && podeEvoluir(j), skills: [] };
}

export function gastarPonto(j, atributo) {
  if (!ATRIBUTOS.includes(atributo)) return nao('desconhecido', 'Esse atributo não existe');
  if (j.atributos[atributo] >= ATRIBUTO_MAXIMO) return nao('maximo', 'Já está no máximo');
  if (pontosLivres(j) < custoDoPonto(j.atributos[atributo])) return nao('pontos', 'Faltam pontos');
  j.atributos[atributo]++;
  return ok;
}

// O que muda ao pôr +1: [{ nome, de, para }], já arredondado como vai na tela, só com o que mudou. [] no máximo.
const NA_TELA = [['Ataque', (f) => f.ataque], ['Vida', (f) => f.vidaMax], ['SP', (f) => f.manaMax], ['Defesa', (f) => f.defesa], ['Acerto', (f) => f.acerto], ['Esquiva', (f) => f.esquiva, 1],
  ['Crítico (%)', (f) => f.critico, 1], ['Golpes por minuto', (f) => 60 / f.intervalo, 1], ['Recarga das skills (%)', (f) => -100 * f.encurta, 1], ['Velocidade de andar (%)', (f) => 100 * f.andar, 1],
  ['SP por segundo', (f) => f.regenMana, 2], ['Vida por segundo', (f) => f.regenVida, 1], ['Sorte de achar itens (%)', (f) => 100 * f.queda, 1]];
export function previa(j, atributo) {
  if (!ATRIBUTOS.includes(atributo) || j.atributos[atributo] >= ATRIBUTO_MAXIMO) return [];
  const antes = fichaDoJogador(j), depois = fichaDoJogador({ ...j, atributos: { ...j.atributos, [atributo]: j.atributos[atributo] + 1 } });
  return NA_TELA.map(([nome, ver, casas = 0]) => ({ nome, de: +ver(antes).toFixed(casas), para: +ver(depois).toFixed(casas) })).filter((l) => l.de !== l.para);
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
  j.classe = classe; j.avancada = false; j.skills = {};
  const inicial = armaDe(CLASSES[classe].tipo, 1).id, item = j.itens.find((i) => i.id === inicial) ?? ganharArma(j, inicial);
  if (ARMAS[armaNaMao(j)?.id]?.tipo !== CLASSES[classe].tipo) j.arma = item.n; // Montante continua com a espada que já usa
  if (CLASSES[classe].tipo === 'arco') { const id = Object.keys(FLECHAS)[0]; j.mochila[id] = (j.mochila[id] ?? 0) + FLECHAS_DE_PRESENTE; }
  return ok;
}

// Mestre das Classes, no 70: devolve { ok: true, nome, skills }, as duas que abriram.
export function evoluirClasse(j) {
  if (j.classe === 'peregrino') return nao('sem-classe', 'Escolha uma classe primeiro');
  if (j.avancada) return nao('ja-evoluiu', `Você já é ${CLASSES[j.classe].avancada}`);
  if (j.nivel < NIVEL_DA_AVANCADA) return nao('nivel', `Volte no nível ${NIVEL_DA_AVANCADA} para virar ${CLASSES[j.classe].avancada}`);
  j.avancada = true;
  return { ok: true, nome: nomeDaClasse(j), skills: skillsAbertas(j).filter((s) => s.nivel === NIVEL_DA_AVANCADA) };
}

// ---- Salvar e abrir ----
// Depósito: { ler(chave), gravar(chave, texto) }, direto ou com promessa. Hoje é o aparelho; depois, o servidor.
const noAparelho = { ler: (chave) => localStorage.getItem(chave), gravar: (chave, texto) => localStorage.setItem(chave, texto) };

// MIGRACOES[v] recebe o dado da versão v e devolve o da versão v + 1.
export const MIGRACOES = {
  1: (d) => d, // mochila, patacas e uso automático nasceram na 2; lerJogador preenche o que falta
  // Pontos de skill saem do nível: quem já joga recebe todos. Do 70 em diante a skill guardada já estava aberta, então já entra evoluído.
  2: (d) => ({ ...d, skills: {}, avancada: d.classe !== 'peregrino' && d.nivel >= NIVEL_DA_AVANCADA }),
  // Bichinhos e flechas nasceram na 4: quem já era Arqueiro ganha o primeiro maço.
  3: (d) => ({ ...d, bichinhos: {}, bichinho: null, admin: false, ...(CLASSES[d.classe]?.tipo === 'arco' && { mochila: { ...d.mochila, [Object.keys(FLECHAS)[0]]: FLECHAS_DE_PRESENTE } }) }),
};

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
  j.aparencia = { sexo: sexoDe(d.aparencia?.sexo), cabelo: palavra(d.aparencia?.cabelo) ? d.aparencia.cabelo : null, cor: palavra(d.aparencia?.cor) ? d.aparencia.cor : null };
  j.atributos = Object.fromEntries(ATRIBUTOS.map((a) => [a, d.atributos?.[a]]));
  if (!ATRIBUTOS.every((a) => inteiro(j.atributos[a], 1, ATRIBUTO_MAXIMO)) || pontosLivres(j) < 0) j.atributos = zerados(); // devolve os pontos
  j.avancada = d.avancada === true && j.classe !== 'peregrino' && j.nivel >= NIVEL_DA_AVANCADA;
  j.skills = Object.fromEntries(Object.entries(d.skills ?? {}).filter(([id, n]) => tem(SKILLS, id) && aberta(j, SKILLS[id]) && inteiro(n, 2, SKILL_MAXIMA)));
  if (pontosDeSkillLivres(j) < 0) j.skills = {}; // devolve os pontos
  j.pedras = contarPedras(d.pedras); // quem salvou antes das pedras começa com zero
  j.mochila = Object.fromEntries(Object.entries(d.mochila ?? {}).filter(([id, n]) => palavra(id) && inteiro(n, 1, Number.MAX_SAFE_INTEGER)));
  j.patacas = inteiro(d.patacas, 0, Number.MAX_SAFE_INTEGER) ? d.patacas : 0;
  j.auto = autoLimpo(d.auto);
  j.admin = d.admin === true;
  j.bichinhos = Object.fromEntries(Object.entries(d.bichinhos ?? {}).filter(([id, n]) => tem(BICHINHOS, id) && inteiro(n, 0, MAIS_MAXIMO)));
  j.bichinho = tem(j.bichinhos, d.bichinho) && (j.admin || BICHINHOS[d.bichinho].classe === j.classe) ? d.bichinho : null;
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
    return (id === ATAQUE || tem(SKILLS, id) || tem(EFEITOS, id)) && !usados.has(id) && usados.add(id) ? id : null;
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
