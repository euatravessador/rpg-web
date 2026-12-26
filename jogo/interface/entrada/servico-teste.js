// Serviço de mentira, só para a página de teste e a conferência: tudo na memória, some ao recarregar.
import { CLASSES } from '../../regras/classes.js';
import { erro, limparNome, lugaresDe, mesmoNome } from './regras.js';

export function criarServicoTeste({ espera = 250, personagens = [], quebrar = () => false } = {}) {
  const contas = new Map(); let lista = [...personagens], n = 0;
  const demora = async (o) => { await new Promise((r) => setTimeout(r, espera)); if (quebrar(o)) throw erro('sem-rede', 'Sem internet agora. Confira a conexão e tente de novo.'); };
  return {
    async entrar(login, senha) { await demora('entrar'); if (contas.get(login)?.senha !== senha) throw erro('senha-errada', 'Login ou senha não confere.'); },
    async criarConta({ login, email, senha }) { await demora('criarConta'); if (contas.has(login) || login === 'aurora') throw erro('login-usado', 'Esse login já existe. Escolha outro.'); contas.set(login, { email, senha }); },
    async esqueci() { await demora('esqueci'); },
    async sair() { await demora('sair'); },
    async personagens() { await demora('personagens'); return lista; },
    async criarPersonagem(p) {
      await demora('criarPersonagem'); if (lista.length >= lugaresDe(CLASSES)) throw erro('cheio', 'Todos os lugares estão ocupados.'); if (lista.some((q) => mesmoNome(q.nome, p.nome))) throw erro('nome-usado', 'Você já tem um personagem com esse nome.');
      const novo = { ...p, id: `t${++n}`, nome: limparNome(p.nome), classe: 'peregrino', nivel: 1 }; lista = [...lista, novo]; return novo;
    },
    async apagarPersonagem(id) { await demora('apagarPersonagem'); lista = lista.filter((p) => p.id !== id); },
  };
}
