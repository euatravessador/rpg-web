// Espadeiro (id `montante`): espada de duas mãos. Formato das partes no topo de poderes.js.
// `ataque-espada` é também o golpe de quem ainda não tem classe.
const acerta = (atraso, r, mais) => ({ nome: 'mt-acerta', onde: 'a-frente', distancia: 1.42, atraso, acerto: true, luz: 0.4, opcoes: { r }, ...mais });
const ACO = ['#2c3a5e', '#7894b4', '#d9e6e3', '#fffaf0'];
export default {
  'ataque-espada': [{ nome: 'mt-ataque', segue: true, luz: 0.4 }, acerta(0.07, 9, { opcoes: { r: 9, pontas: 5, cor: ACO } })],
  'corte-partido': [{ nome: 'mt-corte-partido', luz: 0.4 }, acerta(0.26, 20, { treme: 0.5 })],
  'meia-lua': [{ nome: 'mt-meia-lua', luz: 0.4 }, acerta(0.17, 14, { treme: 0.25, opcoes: { r: 14, cor: ACO } })],
  'giro-de-lamina': [{ nome: 'mt-giro', segue: true, luz: 0.4 }, acerta(0.2, 13, { treme: 0.25, opcoes: { r: 13, cor: ACO } })],
  'investida': [{ nome: 'mt-investida', segue: true, luz: 0.4 }, acerta(0.3, 19, { distancia: 2.4, treme: 0.45, opcoes: { r: 19, cor: ['#27325c', '#6480b4', '#dbe6e4', '#fffaf0'] } })],
  'brado-de-guerra': [{ nome: 'mt-brado', segue: true, treme: 0.2, luz: 0.4 }, { silhueta: '#bf5c4c', atraso: 0.2, dura: 1.8, grossura: 2 }],
  'muralha': [{ nome: 'mt-muralha', segue: true, dura: 12, acerto: true, luz: 0.4 }, { silhueta: '#dcae5e', atraso: 0.45, dura: 11.5, grossura: 6 }],
  'quebra-guarda': [
    { nome: 'mt-ataque', atraso: 0.16, segue: true, luz: 0.4 },
    { nome: 'mt-quebra-guarda', onde: 'no-alvo', segue: 'alvo', dura: 8, luz: 0.4 },
    acerta(0.24, 11, { onde: 'no-alvo', distancia: 0, treme: 0.4 }),
  ],
  'racha-chao': [{ nome: 'mt-racha-chao', luz: 0.4 }, acerta(0.24, 16, { distancia: 1.8, treme: 0.9, opcoes: { r: 16, cor: ['#3a2a32', '#c06a44', '#e9b069', '#fbe6b4'] } })],
  // Marechal: Sentença do Rei. Acertos em 0,68 (a espada crava) e 1,18 s (a onda de ouro).
  'sentenca-do-rei': [
    { nome: 'av-sentenca', onde: 'no-alvo', luz: 0.4 },
    { onde: 'no-alvo', atraso: 0.68, acerto: true, treme: 1 }, { onde: 'no-alvo', atraso: 1.18, acerto: true, treme: 0.35 },
  ],
};
