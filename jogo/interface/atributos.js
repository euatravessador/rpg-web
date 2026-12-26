// Atributos: experimenta os pontos na tela, mostra o que muda e só gasta ao confirmar.
import { CLASSES, TIPOS } from '../regras/classes.js';
import { ATRIBUTOS, ATRIBUTO_MAXIMO, custoDoPonto, pontosGastos } from '../regras/progresso.js';
import { fichaDoJogador, pontosLivres, previa } from '../regras/jogador.js';
import { segurar } from './bolsa.js';
import { conta, criarJanela, el } from './janela.js';

const TEXTO = {
  forca: ['Força', 'Aumenta o dano de espada, soqueira e adaga.'], agilidade: ['Agilidade', 'Bate, atira e conjura mais rápido, desvia mais e anda um pouco mais rápido.'], vitalidade: ['Vitalidade', 'Dá mais vida e mais defesa.'],
  inteligencia: ['Inteligência', 'Aumenta o dano do cajado e dá mais SP.'], destreza: ['Destreza', 'Aumenta o dano de pistola e arco e faz errar menos.'], sorte: ['Sorte', 'Dá mais golpes críticos e faz cair mais itens.'],
};
const TEMPO = [['Vida', (f) => conta(f.vidaMax)], ['SP', (f) => conta(f.manaMax)], ['Ataque', (f) => conta(f.ataque)], ['Defesa', (f) => conta(f.defesa)], ['Crítico', (f) => `${conta(f.critico)}%`], ['Golpes por min', (f) => numero(+(60 / f.intervalo).toFixed(1))]];
const CURTO = { 'Golpes por minuto': 'Golpes/min', 'Recarga das skills (%)': 'Recarga (%)', 'Velocidade de andar (%)': 'Andar (%)', 'Sorte de achar itens (%)': 'Achar itens (%)', 'SP por segundo': 'SP por seg', 'Vida por segundo': 'Vida por seg' };
const numero = (n) => n.toLocaleString('pt-BR');

// jogador(): o jogador salvo. gastar(atributo): soma 1, salva e devolve { ok, texto }; roda uma vez por ponto ao confirmar.
export function criarAtributos({ jogador, gastar }) {
  const janela = criarJanela({ id: 'atributos', titulo: 'Atributos', montar, antesDeFechar: () => { if (!pendente()) return true; q('.sair').hidden = false; return false; }, aoFechar: () => { mais = {}; }, miolo: `
    <p class="livres" role="status"><b></b><span></span></p><div class="rola lista"></div><div class="ficha"></div>
    <div class="dupla fim"><button class="botao claro desfazer" type="button">Desfazer</button><button class="botao confirma" type="button"></button></div>
    <div class="sair" role="alertdialog" aria-label="Pontos sem confirmar" hidden><div class="folha"><h3>Ficar com esses pontos?</h3><p>Você ainda não confirmou.</p><div class="dupla"><button class="botao claro" type="button">Desfazer</button><button class="botao" type="button">Confirmar</button></div></div></div>` });
  const { q } = janela; let mais = {}; // o que o jogador está experimentando: { atributo: quantos }
  const pendente = () => Object.values(mais).some(Boolean);
  const teste = () => { const j = jogador(); return { ...j, atributos: Object.fromEntries(ATRIBUTOS.map((a) => [a, j.atributos[a] + (mais[a] ?? 0)])) }; };
  function quanto(t, a, ate) { // quantos dá para pôr, até `ate`, e quanto custam
    let n = 0, custa = 0; const v = t.atributos[a], livres = pontosLivres(t); while (n < ate && v + n < ATRIBUTO_MAXIMO && custa + custoDoPonto(v + n) <= livres) custa += custoDoPonto(v + n++); return { n, custa };
  }
  function somar(a, ate) { const { n } = quanto(teste(), a, ate); if (n) { mais[a] = (mais[a] ?? 0) + n; montar(); } }
  const linhas = Object.fromEntries(ATRIBUTOS.map((a) => {
    const linha = el('linha'), texto = el('texto'), nome = el('nome'), valor = el('valor', '', 'b'), menos = el('botao claro menos', '−', 'button'), soma = el('botao somar', '', 'button'), custo = el('custo', '', 'small'), bom = el('bom', 'Da sua classe', 'em'), muda = el('muda', '', 'small'), cinco = el('botao claro somar', '', 'button'), custo5 = el('custo', '', 'small'), botoes = el('botoes');
    nome.append(el('', TEXTO[a][0], 'span'), bom); texto.append(nome, el('faz', TEXTO[a][1], 'small')); soma.append(el('', '+1', 'b'), custo); cinco.append(el('', '+5', 'b'), custo5); botoes.append(menos, soma, cinco); linha.append(valor, texto, muda, botoes); q('.lista').append(linha); menos.setAttribute('aria-label', `Tirar um de ${TEXTO[a][0]}`);
    segurar(soma, () => somar(a, 1)); segurar(cinco, () => somar(a, 5));
    segurar(menos, () => { if (mais[a]) { mais[a]--; montar(); } });
    return [a, { valor, menos, soma, custo, cinco, custo5, bom, muda }];
  }));
  function montar() {
    const j = jogador(), t = teste(), livres = pontosLivres(t), antes = fichaDoJogador(j), f = fichaDoJogador(t), tipo = TIPOS[CLASSES[j.classe].tipo]; q('.sair').hidden = true;
    q('.livres b').textContent = conta(livres); q('.livres span').textContent = livres === 1 ? 'ponto livre' : 'pontos livres'; q('.livres').classList.toggle('zero', !livres);
    for (const a of ATRIBUTOS) {
      const v = t.atributos[a], custo = custoDoPonto(v), cheio = v >= ATRIBUTO_MAXIMO, l = linhas[a];
      l.valor.textContent = v; l.valor.classList.toggle('subiu', !!mais[a]); l.custo.textContent = cheio ? 'máximo' : `${custo} ${custo === 1 ? 'ponto' : 'pontos'}`; l.soma.disabled = cheio || livres < custo; l.menos.hidden = !mais[a]; l.bom.hidden = a !== tipo.principal;
      l.soma.setAttribute('aria-label', cheio ? `${TEXTO[a][0]} no máximo` : `Aumentar ${TEXTO[a][0]}, custa ${custo} pontos`);
      const c = quanto(t, a, 5); l.cinco.disabled = c.n < 2; l.cinco.firstChild.textContent = `+${c.n < 2 ? 5 : c.n}`; l.custo5.textContent = c.n < 2 ? cheio ? 'máximo' : 'faltam' : `${c.custa} pontos`; l.cinco.setAttribute('aria-label', `Aumentar ${c.n < 2 ? 5 : c.n} de ${TEXTO[a][0]}, custa ${c.custa} pontos`);
      const muda = previa(t, a); l.muda.replaceChildren(...(!muda.length && !cheio ? [el('nada', 'Não muda nada na sua classe', 'span')] : []), ...muda.map((m) => { const s = el('', `${(CURTO[m.nome] ?? m.nome).replace(' (%)', '')} `, 'span'), u = m.nome.endsWith('(%)') ? '%' : ''; s.append(el('', `${numero(m.de)}${u} → ${numero(m.para)}${u}`, 'b')); return s; }));
    }
    q('.ficha').replaceChildren(...TEMPO.map(([n, ver]) => { const d = el('dado'), de = ver(antes), para = ver(f); d.append(el('', n, 'span'), el('', de === para ? de : `${de} → ${para}`, 'b')); d.classList.toggle('subiu', de !== para); return d; }));
    const gasta = pontosGastos(t.atributos) - pontosGastos(j.atributos); q('.confirma').textContent = gasta ? `Confirmar ${conta(gasta)} pontos` : 'Confirmar'; q('.confirma').disabled = q('.desfazer').disabled = !gasta;
  }
  function confirmar() { for (const a of ATRIBUTOS) for (let i = mais[a] ?? 0; i > 0 && gastar(a).ok; i--); mais = {}; montar(); }
  const desfazer = () => { mais = {}; montar(); };
  q('.desfazer').addEventListener('click', desfazer); q('.confirma').addEventListener('click', confirmar);
  const [nao, sim] = q('.sair').querySelectorAll('button'); nao.addEventListener('click', () => { desfazer(); janela.fechar(); }); sim.addEventListener('click', () => { confirmar(); janela.fechar(); });
  return janela;
}
