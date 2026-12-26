// Joga sem conta: os personagens ficam só neste aparelho. Não existe login nem senha aqui, e nada disso é guardado.
import { CLASSES } from '../../regras/classes.js';
import { erro, limparNome, lugaresDe, mesmoNome, problemaNoNome } from './regras.js';

const PROGRESSO = 'rpg-web.jogador'; // a chave usada por regras/jogador.js
const semConta = async () => { throw erro('sem-conta', 'Login e senha chegam quando o serviço de contas for ligado.'); };

// Navegador que não deixa gravar: os personagens ficam na memória e somem ao fechar a página. Começa com o que ainda der para ler.
function naMemoria() {
  const m = Object.create({ temporario: true, getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; }, setItem(k, v) { this[k] = String(v); }, removeItem(k) { delete this[k]; } });
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('rpg-web.')) m[k] = localStorage.getItem(k); } catch { /* nem ler deixa */ }
  return m;
}
function noAparelho() {
  try { localStorage.setItem('rpg-web.teste', '1'); localStorage.removeItem('rpg-web.teste'); return localStorage; } catch { return naMemoria(); }
}

// base: começo das chaves. O administrador usa outra, para os dois progressos nunca se misturarem.
export function criarServicoLocal(guarda = noAparelho(), base = 'rpg-web') {
  const LISTA = `${base}.personagens`, caixa = (id) => `${base}.personagem.${id}.`;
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
    const antigos = [`${base}.jogador`, `${base}.jogador.copia`].map((k) => [k, guarda.getItem(k)]).filter(([, t]) => t); // a cópia vai junto, para o caso de o principal não abrir
    const j = antigos.map(([, t]) => { try { return JSON.parse(t); } catch { return null; } }).find(Boolean); if (!j) return [];
    for (const [k, t] of antigos) guarda.setItem(caixa('antigo') + k.replace(`${base}.jogador`, PROGRESSO), t);
    const lista = [{ id: 'antigo', nome: limparNome(j.nome) || 'Aventureiro', sexo: 'm', cabelo: j.aparencia?.cabelo ?? null, cor: j.aparencia?.cor ?? null }];
    gravar(lista); return lista;
  }
  function comProgresso(p) { // nível e classe vêm do progresso salvo pelo jogo
    let j = null; try { j = JSON.parse(guarda.getItem(caixa(p.id) + PROGRESSO)); } catch { /* fica com o começo */ }
    return { ...p, nivel: Number.isInteger(j?.nivel) ? j.nivel : 1, classe: Object.hasOwn(CLASSES, j?.classe ?? '') ? j.classe : 'peregrino' };
  }
  return {
    local: true, temporario: !!guarda.temporario,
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
