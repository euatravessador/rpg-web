// Nome do jogo e o que vale para conta e personagem. Sem desenho: o serviço de contas pode usar as mesmas conferências.
export const NOME_DO_JOGO = 'RPG Web'; // o dono ainda vai decidir; as telas só leem daqui

export const erro = (codigo, texto) => Object.assign(new Error(texto), { codigo, texto });

// As exigências da senha, na ordem em que aparecem.
export const EXIGENCIAS = [
  ['De 8 a 12 caracteres', (s) => { const n = [...s].length; return n >= 8 && n <= 12; }],
  ['Pelo menos 2 letras', (s) => (s.match(/\p{L}/gu) ?? []).length >= 2],
  ['Uma letra maiúscula', (s) => /\p{Lu}/u.test(s)],
  ['Tem número', (s) => /\d/.test(s)],
  ['As duas senhas iguais', (s, deNovo) => s !== '' && s === deNovo],
];

// Cada uma devolve a mensagem do problema, ou '' se está certo.
export const problemaNoLogin = (t) => (/^[a-z0-9._-]{3,16}$/i.test(t) ? '' : 'O login tem de 3 a 16 letras ou números, sem espaço e sem acento.');
export const problemaNoEmail = (t) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t) ? '' : 'Confira o e-mail. Exemplo: nome@site.com');
export const problemaNaSenha = (s, deNovo) => { const falta = EXIGENCIAS.find(([, vale]) => !vale(s, deNovo)); return falta ? `Falta na senha: ${falta[0].toLowerCase()}.` : ''; };

export const limparNome = (t) => String(t ?? '').normalize('NFC').trim();
export const mesmoNome = (a, b) => limparNome(a).toLocaleLowerCase('pt-BR') === limparNome(b).toLocaleLowerCase('pt-BR');
export function problemaNoNome(nome, personagens = []) {
  const n = limparNome(nome);
  if (!n) return 'Escreva o nome do personagem.';
  if (!/^\p{L}+$/u.test(n)) return 'Use só letras no nome, sem espaço nem número.';
  if ([...n].length < 3 || [...n].length > 14) return 'O nome tem de 3 a 14 letras.';
  return personagens.some((p) => mesmoNome(p.nome, n)) ? 'Você já tem um personagem com esse nome.' : '';
}

export const SEXOS = [['m', 'Homem'], ['f', 'Mulher']]; // o id é o mesmo de `sexo` na lista de cabelos

// Um lugar para cada classe que se escolhe; Desocupado é só o começo.
export const lugaresDe = (classes) => Object.keys(classes).filter((id) => id !== 'peregrino').length;
