// Socador (id `ferrabras`): soqueira. Formato das partes no topo de poderes.js.
const acerta = (atraso, r, mais) => ({ nome: 'mt-acerta', onde: 'a-frente', distancia: 1.42, atraso, acerto: true, luz: 0.4, opcoes: { r }, ...mais });
const LUZ = ['#7a4a34', '#dfb063', '#fdf1c8', '#fffdf2'];
export default {
  'ataque-soqueira': [{ nome: 'fb-ataque', segue: true, luz: 0.4 }, acerta(0.07, 10)],
  'murro-em-serie': [{ nome: 'fb-murro-em-serie', luz: 0.4 }, acerta(0.1, 11), acerta(0.265, 11), acerta(0.43, 11), acerta(0.675, 21, { treme: 0.5 })],
  'gancho': [
    { nome: 'fb-gancho', luz: 0.4 },
    acerta(0.19, 17, { treme: 0.45, opcoes: { r: 17, cor: ['#28443f', '#6b9a80', '#e2ecc8', '#fffbf0'] } }),
    { nome: 'fb-tonto', onde: 'no-alvo', segue: 'alvo', atraso: 0.45, luz: 0.4 },
  ],
  'punho-em-brasa': [{ nome: 'fb-punho-em-brasa', luz: 0.4 }, acerta(0.27, 24, { treme: 0.6, opcoes: { r: 24, pontas: 9, cor: ['#4a1f2a', '#d86d42', '#fbe3a4', '#fffaf0'] } })],
  'sangue-quente': [{ nome: 'fb-sangue-quente', segue: true, dura: 15, acerto: true, treme: 0.2, luz: 0.4 }, { silhueta: '#c4524a', atraso: 0.15, dura: 14.8, grossura: 2 }],
  'casca-grossa': [{ nome: 'fb-casca-grossa', segue: true, luz: 0.4 }, { silhueta: '#aaa594', atraso: 1.5, dura: 10.5, grossura: 3 }],
  'rasteira': [
    { nome: 'fb-rasteira', luz: 0.4 },
    acerta(0.13, 12, { treme: 0.3 }),
    { nome: 'fb-tombo', onde: 'no-alvo', segue: 'alvo', atraso: 0.16, luz: 0.4 },
  ],
  'onda-de-choque': [{ nome: 'fb-onda-de-choque', luz: 0.4 }, acerta(0.27, 14, { treme: 0.7, opcoes: { r: 14, cor: ['#24464f', '#6a9c9c', '#dfeeda', '#fffdf4'] } })],
  'mil-murros': [{ nome: 'fb-mil-murros', luz: 0.4 }, ...Array.from({ length: 9 }, (_, i) => acerta(0.18 + i * 0.09, 9 + i % 3 * 2, { opcoes: { r: 9 + i % 3 * 2, cor: LUZ } })), acerta(1.2, 13, { treme: 0.9, distancia: 2.2, opcoes: { r: 13, pontas: 9, cor: LUZ } })],
  // Titã: Punho da Montanha. O chão treme desde o começo; acertos em 1,08 (o murro) e 1,4 s (a onda de pedras).
  'punho-da-montanha': [
    { nome: 'av-punho', onde: 'no-alvo', luz: 0.4 }, ...[0.05, 0.17, 0.29, 0.42].map((atraso, i) => ({ onde: 'no-alvo', atraso, treme: 0.18 + i * 0.1 })),
    { onde: 'no-alvo', atraso: 1.08, acerto: true, treme: 1 }, { onde: 'no-alvo', atraso: 1.4, acerto: true, treme: 0.5 },
  ],
};
