// Joga sem conta: os personagens ficam só neste aparelho. Não existe login nem senha aqui, e nada disso é guardado.
import { CLASSES } from '../../regras/classes.js';
import { erro, limparNome, lugaresDe, mesmoNome, problemaNoNome } from './regras.js';

const LISTA = 'rpg-web.personagens', PROGRESSO = 'rpg-web.jogador'; // PROGRESSO: a chave usada por regras/jogador.js
const caixa = (id) => `rpg-web.personagem.${id}.`;
const semConta = async () => { throw erro('sem-conta', 'Login e senha chegam quando o serviço de contas for ligado.'); };

export function criarServicoLocal(guarda = localStorage) {
  const mexer = (fazer) => { try { return fazer(); } catch (e) { if (e.codigo) throw e; throw erro('sem-acesso', 'Não consegui guardar neste aparelho. Confira se o navegador está em modo privado.'); } };
  const gravar = (lista) => guarda.setItem(LISTA, JSON.stringify(lista));
  function ler() {
    const texto = guarda.getItem(LISTA);
    if (texto) {
      try { const lista = JSON.parse(texto); if (Array.isArray(lista)) return lista; } catch { /* cai no conserto abaixo */ }
      guarda.setItem(`${LISTA}.estragado`, texto); // guardado para investigar; não some sem deixar cópia
      return [];
    }
    // Quem já jogava antes desta tela não perde o que fez: o progresso vira o primeiro personagem.
    const antigo = guarda.getItem(PROGRESSO); if (!antigo) return [];
    let j; try { j = JSON.parse(antigo); } catch { return []; }
    guarda.setItem(caixa('antigo') + PROGRESSO, antigo);
    const lista = [{ id: 'antigo', nome: limparNome(j.nome) || 'Aventureiro', sexo: 'm', cabelo: j.aparencia?.cabelo ?? null, cor: j.aparencia?.cor ?? null }];
    gravar(lista); return lista;
  }
  function comProgresso(p) { // nível e classe vêm do progresso salvo pelo jogo
    let j = null; try { j = JSON.parse(guarda.getItem(caixa(p.id) + PROGRESSO)); } catch { /* fica com o começo */ }
    return { ...p, nivel: Number.isInteger(j?.nivel) ? j.nivel : 1, classe: Object.hasOwn(CLASSES, j?.classe ?? '') ? j.classe : 'peregrino' };
  }
  return {
    local: true,
    entrar: semConta, criarConta: semConta, esqueci: semConta,
    async sair() {},
    async personagens() { return mexer(() => ler().map(comProgresso)); },
    async criarPersonagem({ nome, sexo, cabelo, cor }) {
      return mexer(() => {
        const lista = ler(), problema = problemaNoNome(nome, lista);
        if (problema) throw erro(lista.some((p) => mesmoNome(p.nome, nome)) ? 'nome-usado' : 'nome', problema);
        if (lista.length >= lugaresDe(CLASSES)) throw erro('cheio', 'Todos os lugares estão ocupados.');
        const p = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, nome: limparNome(nome), sexo, cabelo, cor };
        gravar([...lista, p]); return comProgresso(p);
      });
    },
    async apagarPersonagem(id) {
      return mexer(() => { gravar(ler().filter((p) => p.id !== id)); for (const chave of Object.keys(guarda)) if (chave.startsWith(caixa(id))) guarda.removeItem(chave); });
    },
    // Depósito para salvar() e abrir() de regras/jogador.js: cada personagem com o seu progresso.
    deposito: (id) => ({ ler: (chave) => guarda.getItem(caixa(id) + chave), gravar: (chave, texto) => guarda.setItem(caixa(id) + chave, texto) }),
  };
}
