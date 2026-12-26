// Começar de novo: dois passos, com o segundo botão em outro lugar e travado por um instante, para um toque repetido não apagar nada.
import { nomeDaClasse } from '../regras/jogador.js';
import { criarJanela } from './janela.js';

const TRAVA = 1200; // ms até o "Sim" aceitar toque

// jogador(): o de agora. naoAbriu: o progresso guardado não abriu; valor ou função, lida a cada vez que a tela abre. apagar(): recomeça e devolve uma promessa de { ok, texto }.
export function criarRecomecar({ jogador, naoAbriu, apagar, texto }) { // texto: troca a explicação do que vai embora
  let relogio = 0;
  const janela = criarJanela({ id: 'recomecar', titulo: 'Começar de novo', aoFechar: () => clearTimeout(relogio), montar: () => passo(false), miolo: `
    <p class="diz"></p><p class="recado" role="status"></p>
    <div class="um"><button class="botao" type="button">Quero começar de novo</button></div>
    <div class="dois"><button class="botao sim" type="button">Sim, apagar tudo</button><button class="botao claro" type="button">Não, voltar</button></div>` });
  const { q } = janela, sim = q('.sim');
  function passo(dois) {
    const j = jogador(), armas = j.itens.length; clearTimeout(relogio);
    q('.um').hidden = dois; q('.dois').hidden = !dois; q('.recado').textContent = '';
    q('.diz').textContent = dois ? 'Tem certeza? Não dá para desfazer.' : (typeof naoAbriu === 'function' ? naoAbriu() : naoAbriu) ? 'Seu progresso guardado não abriu. Começando de novo, o jogo volta a salvar neste aparelho.'
      : texto ?? `Você volta ao nível 1. Vão embora: ${nomeDaClasse(j)} nível ${j.nivel}, ${armas} ${armas === 1 ? 'arma' : 'armas'} e todas as pedras.`;
    sim.disabled = dois; if (dois) relogio = setTimeout(() => { sim.disabled = false; }, TRAVA);
  }
  q('.um .botao').addEventListener('click', () => passo(true));
  q('.claro').addEventListener('click', janela.fechar);
  sim.addEventListener('click', async () => { sim.disabled = true; const r = await apagar(); if (!r.ok) { q('.recado').textContent = r.texto; sim.disabled = false; } });
  return janela;
}
