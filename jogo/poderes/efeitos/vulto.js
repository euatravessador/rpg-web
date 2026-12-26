// Lâmina (id `vulto`): adaga. Formato das partes no topo de poderes.js.
const ROSA = ['#221a35', '#c98aa4', '#f0cfd2', '#fffaf4'], CONTATO = { onde: 'a-frente', distancia: 1.42 };
const acerta = (atraso, r, mais) => ({ nome: 'mt-acerta', onde: 'no-alvo', atraso, acerto: true, luz: 0.4, opcoes: { r, pontas: 6, cor: ROSA }, ...mais });
const voa = (angulo) => ({ nome: 'vu-adaga', onde: 'projetil', angulo, atraso: 0.07, alcance: 4.6, altura: 0.8, velocidade: 17, sombra: 0.16, luz: 0.4, acerto: !angulo, aoChegar: [{ nome: 'vu-crava', onde: 'no-alvo', altura: 0.2, luz: 0.4 }] });
export default {
  'ataque-adaga': [{ nome: 'vu-ataque', segue: true, luz: 0.4 }, acerta(0.05, 7, CONTATO)],
  'corte-duplo': [{ nome: 'vu-corte-duplo', luz: 0.4 }, acerta(0.1, 9, CONTATO), acerta(0.27, 15, { ...CONTATO, treme: 0.25 })],
  'lamina-de-veneno': [
    { nome: 'vu-lamina-de-veneno', luz: 0.4 },
    acerta(0.15, 13, { ...CONTATO, opcoes: { r: 13, cor: ['#2a3a2c', '#7a9a44', '#dfeaa0', '#fdfde8'] } }),
    { nome: 'vu-veneno', onde: 'no-alvo', segue: 'alvo', atraso: 0.4, dura: 6, luz: 0.4 },
  ],
  'passo-sombrio': [ // o boneco some em 0,10 s e reaparece em 0,36 s, a 1,1 unidade atrás do alvo
    { nome: 'vu-some', luz: 0.4 },
    { nome: 'vu-surge', onde: 'no-alvo', atraso: 0.22, luz: 0.4 },
    acerta(0.4, 17, { treme: 0.35 }),
  ],
  'leque-de-adagas': [{ nome: 'vu-leque', luz: 0.4 }, ...[-28, -14, 0, 14, 28].map(voa)],
  'ligeireza': [{ nome: 'vu-ligeireza', segue: true, dura: 15, acerto: true, luz: 0.4 }, { silhueta: '#8f97c4', atraso: 0.2, dura: 14.8, grossura: 1.5 }],
  'marca-da-sombra': [{ nome: 'vu-marca', onde: 'no-alvo', segue: 'alvo', dura: 8, luz: 0.4 }, acerta(0.3, 10, { treme: 0.15 })],
  'cortina-de-fumaca': [{ nome: 'vu-cortina', segue: true, acerto: true, treme: 0.15, luz: 0.4 }],
  'danca-do-vulto': [{ nome: 'vu-danca', luz: 0.4 }, ...[0.24, 0.38, 0.52, 0.66, 0.8, 1].map((h, i) => acerta(h, i === 5 ? 18 : 10, { ...CONTATO, treme: i === 5 ? 0.45 : 0 }))],
  // Espectro: Noite Sem Lua. Seis golpes, de 0,7 a 1,2 s; o último é a cruz e estala em todos os pegos.
  'noite-sem-lua': [
    { nome: 'av-noite', luz: 0.4 }, { silhueta: '#a08fbe', atraso: 0.15, dura: 1.6, grossura: 1 },
    ...[0.7, 0.8, 0.9, 1, 1.1].map((atraso, alvo) => acerta(atraso, 10, { alvo })),
    acerta(1.2, 18, { alvo: 0, treme: 0.6 }), ...[1, 2, 3, 4, 5].map((alvo) => acerta(1.2, 15, { alvo, acerto: false })),
  ],
};
