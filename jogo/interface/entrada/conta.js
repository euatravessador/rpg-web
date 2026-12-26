// Entrar, criar conta e esqueci a senha.
import { el } from '../janela.js';
import { EXIGENCIAS, NOME_DO_JOGO, problemaNaSenha, problemaNoEmail, problemaNoLogin } from './regras.js';
import { botao, botaoIcone, campo, esperar, icone, recado, textoDoErro } from './pecas.js';

// REGRAS_IPHONE: o iPhone sugere senha forte de 20 letras; com isto ele sugere uma que cabe nas nossas exigências.
const REGRAS_IPHONE = 'minlength: 8; maxlength: 12; required: lower; required: upper; required: digit;';

// Formulário que confere, espera o serviço e mostra o erro no campo certo. conferir(): [campo, problema] de cada um.
function formulario({ classe, campos, conferir, acao, espera, enviar, onde }) {
  const form = document.createElement('form'), geral = recado(), b = botao(acao, null, 'principal'); form.className = classe; form.noValidate = true; b.type = 'submit';
  form.append(...campos.map((c) => c.raiz), geral, b);
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); geral.textContent = '';
    let primeiro = null; for (const [c, problema] of conferir()) { c.erro(problema); if (problema) primeiro ??= c; }
    if (primeiro) return primeiro.input.focus();
    try { await esperar(form, b, espera, enviar); } catch (e) { const texto = textoDoErro(e), c = onde?.[e?.codigo]; if (c) { c.erro(texto); c.input.focus(); } else geral.textContent = texto; }
  });
  return { form, geral, b };
}
const folha = (titulo, voltar, ...dentro) => {
  const f = el('folha', '', 'section'), topo = document.createElement('header'); f.setAttribute('aria-label', titulo);
  if (voltar) topo.append(botaoIcone('voltar', 'Voltar', voltar, 'seta')); topo.append(el('', titulo, 'h2')); f.append(topo, ...dentro); return f;
};

export function telaEntrar({ servico, ir, login = '', aviso = '' }) {
  const tela = el('tela entrar'), marca = el('marca', '', 'h1'); marca.append(el('', NOME_DO_JOGO, 'span')); marca.firstChild.dataset.nome = NOME_DO_JOGO;
  if (servico.local) {
    const f = el('folha sozinha', '', 'section');
    f.append(botao('Jogar neste aparelho', () => ir('escolher'), 'principal'),
      el('explica', servico.temporario ? 'Este navegador não deixa guardar nada. Dá para jogar, mas seus personagens somem quando você fechar esta página. Confira se ele está no modo privado.' : 'Login e senha chegam quando o serviço de contas for ligado. Até lá, seus personagens ficam guardados só neste aparelho e somem se os dados do navegador forem apagados.', 'p'));
    tela.append(marca, f); return tela;
  }
  const quem = campo({ rotulo: 'Login', nome: 'login', autocomplete: 'username', enterkeyhint: 'next', value: login });
  const senha = campo({ rotulo: 'Senha', nome: 'senha', tipo: 'password', autocomplete: 'current-password', enterkeyhint: 'go' });
  const { form, geral } = formulario({
    classe: 'dados', campos: [quem, senha], acao: 'Entrar', espera: 'Entrando…', onde: { 'senha-errada': senha, 'login-desconhecido': quem },
    conferir: () => [[quem, quem.valor ? '' : 'Escreva o seu login.'], [senha, senha.valor ? '' : 'Escreva a sua senha.']],
    enviar: async () => { await servico.entrar(quem.valor, senha.valor); ir('escolher'); },
  });
  geral.textContent = aviso; geral.classList.toggle('bom', !!aviso); form.addEventListener('submit', () => geral.classList.remove('bom'), true);
  const f = el('folha sozinha', '', 'section'), outras = el('outras');
  outras.append(botao('Criar conta', () => ir('criar-conta'), 'claro'), botao('Esqueci a senha', () => ir('esqueci', { login: quem.valor }), 'claro'));
  f.append(form, outras); tela.append(marca, f); return tela;
}

export function telaCriarConta({ servico, ir }) {
  const tela = el('tela conta');
  const quem = campo({ rotulo: 'Login', nome: 'login', autocomplete: 'username', enterkeyhint: 'next', placeholder: '3 a 16 letras ou números' });
  const email = campo({ rotulo: 'E-mail', nome: 'email', tipo: 'email', inputmode: 'email', autocomplete: 'email', enterkeyhint: 'next', placeholder: 'nome@site.com' });
  const senha = campo({ rotulo: 'Senha', nome: 'senha', tipo: 'password', autocomplete: 'new-password', passwordrules: REGRAS_IPHONE, enterkeyhint: 'next' });
  const deNovo = campo({ rotulo: 'Senha de novo', nome: 'senha-de-novo', tipo: 'password', autocomplete: 'new-password', passwordrules: REGRAS_IPHONE, enterkeyhint: 'go' });
  const { form, geral } = formulario({
    classe: 'dados', campos: [quem, email, senha, deNovo], acao: 'Criar conta', espera: 'Criando…', onde: { 'login-usado': quem, 'email-usado': email },
    conferir: () => { const s = problemaNaSenha(senha.valor, senha.valor); return [[quem, problemaNoLogin(quem.valor)], [email, problemaNoEmail(email.valor)], [senha, s], [deNovo, s || senha.valor === deNovo.valor ? '' : 'As duas senhas estão diferentes.']]; },
    enviar: async () => { await servico.criarConta({ login: quem.valor, email: email.valor, senha: senha.valor }); ir('escolher'); },
  });
  const lista = el('exigencias', '', 'ul'); lista.setAttribute('aria-label', 'O que a senha precisa ter');
  const itens = EXIGENCIAS.map(([texto]) => { const li = el('', '', 'li'); li.append(icone('certo', 'marca-certa'), el('', texto, 'span'), el('so-leitor', '', 'i')); lista.append(li); return li; });
  const marcar = () => EXIGENCIAS.forEach(([, vale], i) => { const ok = vale(senha.valor, deNovo.valor); itens[i].classList.toggle('ok', ok); itens[i].lastChild.textContent = ok ? ', certo' : ', falta'; });
  senha.input.addEventListener('input', marcar); deNovo.input.addEventListener('input', marcar); marcar();
  form.insertBefore(lista, geral);
  tela.append(folha('Criar conta', () => ir('entrar'), form)); return tela;
}

export function telaEsqueci({ servico, ir, login = '' }) {
  const tela = el('tela esqueci'), quem = campo({ rotulo: 'Login ou e-mail', nome: 'login', autocomplete: 'username', enterkeyhint: 'send', value: login });
  const { form } = formulario({
    classe: 'dados', campos: [quem], acao: 'Mandar o link', espera: 'Mandando…',
    conferir: () => [[quem, quem.valor ? '' : 'Escreva o login ou o e-mail da conta.']],
    enviar: async () => { await servico.esqueci(quem.valor); ir('entrar', { login: quem.valor, aviso: 'Se essa conta existir, o link para criar outra senha chega no e-mail dela.' }); },
  });
  form.prepend(el('explica', 'Mandamos um link para o e-mail da conta. Por ele você cria outra senha.', 'p'));
  tela.append(folha('Esqueci a senha', () => ir('entrar'), form)); return tela;
}
