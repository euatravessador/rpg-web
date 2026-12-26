// Configurações, no botão Menu: som, gráficos e o que se usa de vez em quando. Os ajustes são do aparelho, não do personagem.
import { iconeTela } from './icones.js';
import { comIcone, criarChave, criarJanela, criarTrilho, el } from './janela.js';

const CHAVE = 'rpg-web.ajustes';
export const SONS = { geral: 'Geral', musica: 'Música', ambiente: 'Ambiente', bichos: 'Bichos', golpes: 'Golpes e magias' };
export const GRAFICOS = { bonito: ['Bonito', 'Mais nítido'], equilibrado: ['Equilibrado', 'Bom em todos'], leve: ['Leve', 'Celular fraco'] };

// { som: { geral: { volume: 0 a 100, mudo }, musica, ambiente, bichos, golpes }, graficos: 'bonito' | 'equilibrado' | 'leve' }. O mudo do geral cala tudo.
export function lerAjustes() {
  let d = null; try { d = JSON.parse(localStorage.getItem(CHAVE)); } catch { /* sem acesso ou estragado: vale o padrão */ }
  const volume = (v) => (Number.isInteger(v) && v >= 0 && v <= 100 ? v : 80);
  return { som: Object.fromEntries(Object.keys(SONS).map((id) => [id, { volume: volume(d?.som?.[id]?.volume), mudo: d?.som?.[id]?.mudo === true }])), graficos: Object.hasOwn(GRAFICOS, d?.graficos) ? d.graficos : 'equilibrado' };
}
// Volume final de um tipo de som, de 0 a 1, já com o geral e os mudos.
export const volumeDe = ({ som }, tipo) => (som.geral.mudo || som[tipo].mudo ? 0 : som.geral.volume * (tipo === 'geral' ? 100 : som[tipo].volume) / 1e4);

// aoMudar(ajustes): a cada mudança, também com o dedo ainda no trilho. acoes: [{ nome, icone, abrir, visivel?(), provisorio? }]. ponto: o de tela.js.
export function criarConfiguracoes({ aoMudar, acoes, ponto }) {
  const ajustes = lerAjustes(), janela = criarJanela({ id: 'configuracoes', titulo: 'Configurações', montar, miolo: `<div class="rola">
    <section class="som"><div class="topo"><h3>Som</h3><span>Deixar tudo mudo</span></div><p class="diz">Os sons chegam na próxima etapa.</p></section>
    <div class="resto"><section><h3>Gráficos</h3><div class="graficos" role="radiogroup" aria-label="Gráficos"></div></section><section><h3>Jogo</h3><div class="acoes"></div></section></div></div>` });
  const { q } = janela, { som } = ajustes;
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(ajustes)); } catch { /* sem acesso: vale até fechar a página */ } };
  const mudou = () => { montar(); aoMudar?.(ajustes); };
  const trocarMudo = (id) => { som[id].mudo = !som[id].mudo; guardar(); mudou(); };
  const tudo = criarChave('Deixar tudo mudo', () => trocarMudo('geral')); q('.som .topo').append(tudo.el);
  const linhas = Object.entries(SONS).map(([id, nome]) => {
    const linha = el('volume'), mudo = el('mudo', '', 'button'), n = el('n', '', 'b');
    const trilho = criarTrilho({ menor: 0, maior: 100, passo: 5, rotulo: `Volume: ${nome}`, ponto, aoMudar(v) { som[id].volume = v; if (v) som[id].mudo = false; mudou(); }, aoSoltar: guardar });
    mudo.addEventListener('click', () => trocarMudo(id)); linha.append(mudo, el('nome', nome, 'span'), trilho.el, n); q('.som').append(linha);
    return () => {
      const calado = som[id].mudo || !som[id].volume; trilho.por(som[id].volume); n.textContent = som[id].mudo ? 'mudo' : som[id].volume; linha.classList.toggle('calado', calado || som.geral.mudo);
      mudo.innerHTML = iconeTela(calado ? 'mudo' : 'som'); mudo.setAttribute('aria-pressed', som[id].mudo); mudo.setAttribute('aria-label', `Deixar mudo: ${nome}`);
    };
  });
  const niveis = Object.entries(GRAFICOS).map(([id, [nome, diz]]) => {
    const b = el('nivel', '', 'button'); b.append(el('', nome, 'b'), el('', diz, 'small')); b.setAttribute('role', 'radio'); q('.graficos').append(b);
    b.addEventListener('click', () => { if (ajustes.graficos === id) return; ajustes.graficos = id; guardar(); mudou(); }); return () => b.setAttribute('aria-checked', ajustes.graficos === id);
  });
  const botoes = acoes.map((a) => {
    const b = comIcone('acao', iconeTela(a.icone), 'button'), t = el('', a.nome, 'span'); b.type = 'button'; if (a.provisorio) t.append(el('', 'provisório', 'small')); b.append(t); q('.acoes').append(b);
    b.addEventListener('click', () => { janela.fechar(); a.abrir(); }); return () => { b.hidden = !(a.visivel?.() ?? true); };
  });
  function montar() { tudo.por(som.geral.mudo); for (const f of [...linhas, ...niveis, ...botoes]) f(); }
  return Object.assign(janela, { ajustes });
}
