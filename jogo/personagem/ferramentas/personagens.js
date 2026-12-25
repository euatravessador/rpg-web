// Receita de cada boneco: cores (contorno e tons saem de cada uma, ver rampa em pintura.js) e roupa.
// Os outros 8 bonecos ainda usam as folhas antigas; o gerador deles está no git (commit 74bb990).
const PELE = ['#5a2f2c', '#a8685a', '#d4937a', '#ecb798', '#f8d2b4', '#ffe6cd'];
const TAU = Math.PI * 2;

export const PERSONAGENS = [
  {
    id: 'aventureiro', nome: 'Aventureiro',
    cores: {
      pele: PELE, olhos: ['#2a1a22', '#33324a', '#3f4f70', '#5a7595', '#8fa9bd', '#f4f1ea'], cabelo: ['#351b1a', '#592e25', '#7a4230', '#9a5a3c', '#b8784d', '#e0ae7c'],
      faixa: '#b8473e', camisa: '#e6dac0', colete: '#5b7a9c', barra: '#c9a861', calca: '#b8a07e', couro: '#8c5c3a', bota: '#7d5136', sola: '#4e362c', punho: '#b08656', metal: '#e0c070',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.5, { mat: 'calca', solta: 1 });
        f.bota(i, { mat: 'bota', sola: 'sola', punho: 'punho', alto: 0.62, folga: 1.2, laco: 'punho' });
        f.braco(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.4 });
        f.braco(i, 0.9, { mat: (u, v) => (v > 0.88 ? 'barra' : 'camisa'), v1: 0.56, boca: 0.5 });
        f.braco(i, 0.5, { mat: (u, v) => (v < 0.16 || v > 0.86 ? 'punho' : 'couro'), v0: 0.7, v1: 1, tipo: 'couro' });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(38, 66, 0.4, { mat: 'camisa' });
      // colete aberto no peito, com barra clara
      f.saia(48, 34.5, 9.6, { mat: (u, v) => (Math.abs(u - 0.5) > 0.47 ? null : v > 0.84 || Math.abs(u - 0.5) > 0.44 ? 'barra' : 'colete'), aperta: 0.2, tipo: 'dobra' });
      f.tronco(47, 65, 1.1, { mat: (u, v) => { const a = Math.abs((u + 0.5) % 1 - 0.5), g = 0.035 + 0.10 * (1 - v) ** 1.5; return a < g ? null : a < g + 0.03 ? 'barra' : 'colete'; } });
      f.tronco(64.2, 67.6, 1.5, { mat: 'faixa', e0: 0.5, e1: 0.5, nv: 10 }); // lenço no pescoço
      f.enfeite(0.03, 63, 2.1, 2.6, 1.2, 1.2, { mat: 'faixa' });
      f.cinto(48, 3, { mat: 'couro', folga: 1.9 }); f.cinto(45, 2.2, { mat: 'punho', folga: 2.4, cai: 1.6 });
      f.enfeite(0, 48, 1.7, 1.7, 0.8, 2, { mat: 'metal', tipo: 'metal' });
      f.enfeite(0.24, 43, 2.6, 3, 1.7, 2.6, { mat: 'couro', tipo: 'couro' }); f.enfeite(0.24, 44.6, 2.7, 1.5, 1.9, 2.8, { mat: 'punho', tipo: 'couro' });
      // cabelo curto e solto, repartido de lado, com a faixa na testa
      f.touca((x) => (Math.abs(x) < 0.21 ? 5 : Math.abs(x) < 0.29 ? -2 : -8), 1.07);
      const c = [];
      for (let i = 0; i < 9; i++) { const x = 0.28 + i * 0.055; c.push({ fi: x, ate: -9.5 + 2.6 * Math.sin(i * 2.3), larg: 4, volume: 1.1, abre: 3.6 + 1.6 * Math.sin(i * 1.7), torce: 0.05 * Math.sin(i * 2.9) }); }
      for (let i = 0; i < 7; i++) { const x = 0.29 + i * 0.07; c.push({ fi: x, ate: -2.5 + 2 * Math.cos(i * 2.1), larg: 4.2, volume: 1.2, abre: 4.4 + 1.4 * Math.cos(i * 1.3), torce: 0.05 * Math.cos(i * 2), tom: 0.1 }); }
      c.push({ fi: 0.235, ate: -6, larg: 2.8, volume: 1.12, abre: 2.4 }, { fi: -0.235, ate: -6.5, larg: 2.8, volume: 1.12, abre: 2.4 });
      c.push({ fi: 0.14, ate: 1.8, larg: 3.2, volume: 1.15, abre: 3, torce: 0.03 }, { fi: 0.06, ate: 2.8, larg: 2.9, volume: 1.17, abre: 1.8, torce: 0.015 }, { fi: -0.015, ate: 1.6, larg: 3, volume: 1.17, abre: 2, torce: -0.02, tom: 0.1 }, { fi: -0.08, ate: 2.6, larg: 2.9, volume: 1.16, abre: 1.8, torce: -0.03 }, { fi: -0.15, ate: 1.4, larg: 3, volume: 1.14, abre: 3, torce: -0.03 });
      c.push({ fi: 0.61, ate: 5, larg: 3.8, volume: 1.24, abre: 5, tom: 0.1 }, { fi: 0.45, ate: 4, larg: 3.8, volume: 1.24, abre: 5, tom: 0.1 }, { fi: 0.76, ate: 6.5, larg: 3.4, volume: 1.24, abre: 4.4, tom: 0.1 }, { fi: 0.27, ate: 5, larg: 3.4, volume: 1.24, abre: 4, tom: 0.1 });
      for (const m of c) f.mecha(m);
    },
  },
  {
    id: 'moradora', nome: 'Moradora', feminino: true,
    cores: {
      pele: PELE, olhos: ['#2c1818', '#4a2a24', '#6a4030', '#8f6040', '#b98a5e', '#f6f0e6'], cabelo: ['#2e1a1c', '#54302a', '#744636', '#956146', '#b4805a', '#ddb489'],
      blusa: '#efe3cb', vestido: '#ad5f5a', barra: '#d9b98c', avental: '#eadfc9', corpete: '#86564a', fita: '#c98a4a', bota: '#7a4d3a', sola: '#4a3029', meia: '#d8c7ac', punho: '#a67856', metal: '#d8b468',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.3, { mat: 'meia' });
        f.bota(i, { mat: 'bota', sola: 'sola', punho: 'punho', alto: 0.5, folga: 0.7, laco: 'punho' });
        f.braco(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.4 });
        f.braco(i, 0.9, { mat: (u, v) => (v > 0.88 ? 'barra' : 'blusa'), v1: 0.64, boca: 0.7 });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(44, 65, 0.4, { mat: (u, v) => { const a = Math.abs((u + 0.5) % 1 - 0.5); return a < 0.1 * (1 - v * 3) ? null : 'blusa'; } });
      f.tronco(56, 66.5, 0.05, { mat: 'pele', tipo: 'pele' });
      f.saia(50, 14, 14.5, { mat: (u, v) => (v > 0.93 ? 'barra' : v > 0.8 && v < 0.835 ? 'barra' : 'vestido'), tipo: 'dobra', pregas: 8, aperta: 1.2 });
      f.saia(49.6, 21, 14.2, { mat: (u, v) => { const a = Math.abs((u + 0.5) % 1 - 0.5); return a > 0.15 + 0.02 * Math.sin(v * 3) ? null : v > 0.92 ? 'barra' : 'avental'; }, tipo: 'dobra', pregas: 8, aperta: 1.9 });
      // corpete com amarração
      f.tronco(48, 61, 1, { mat: (u, v) => { const a = Math.abs((u + 0.5) % 1 - 0.5); return a < 0.03 ? (Math.floor(v * 9) % 2 ? 'fita' : 'blusa') : 'corpete'; } });
      f.cinto(48.8, 2.2, { mat: 'fita', folga: 1.6, tipo: 'pano' });
      f.enfeite(0.5, 48, 3.6, 2, 1.2, 2, { mat: 'avental' }); f.enfeite(0.46, 43, 1.3, 4.6, 0.7, 3.4, { mat: 'avental' }); f.enfeite(0.54, 42.4, 1.3, 5, 0.7, 3.4, { mat: 'avental' });
      f.enfeite(-0.23, 43.5, 2.2, 2.7, 1.5, 3, { mat: 'punho', tipo: 'couro' });
      f.enfeite(0, 62.6, 0.9, 1.1, 0.6, 0.6, { mat: 'metal', tipo: 'metal' });
      // cabelo repartido, preso num nó baixo, com mechas soltas no rosto
      f.touca((x) => (Math.abs(x) < 0.2 ? 5.5 : Math.abs(x) < 0.28 ? -3 : -8.5), 1.07);
      const c = [];
      for (let i = 0; i < 12; i++) { const x = 0.23 + i * 0.049; c.push({ fi: x, ate: -7.2, larg: 3.3, volume: 1.11, abre: -1.4, torce: (0.5 - x) * 0.45, tom: i % 2 ? 0.08 : 0 }); }
      for (const s of [1, -1]) c.push({ fi: 0.24 * s, ate: -14.5, larg: 2.5, volume: 1.12, abre: 0.6, torce: -0.02 * s, tom: 0.08 }, { fi: 0.17 * s, ate: 0.4, larg: 3, volume: 1.13, abre: 1.4, torce: 0.03 * s }, { fi: 0.10 * s, ate: 2, larg: 3.1, volume: 1.14, abre: 1, torce: 0.045 * s, tom: 0.05 }, { fi: 0.035 * s, ate: 3.2, larg: 2.9, volume: 1.14, abre: 1, torce: 0.045 * s });
      for (const m of c) f.mecha(m);
      f.bola(f.Mc, 0, 76.5, -14, 5.4, 5, 4.6, { mat: 'cabelo', tipo: 'cabelo' });
      f.bola(f.Mc, 1.8, 77.5, -15.6, 3.6, 3.8, 3.6, { mat: 'cabelo', tipo: 'cabelo', semente: 2, tom: 0.1 });
      for (const s of [1, -1]) f.bola(f.Mc, 3.6 * s, 81.5, -13.2, 2.9, 1.7, 1.4, { mat: 'fita' });
    },
  },
  {
    id: 'cavaleiro', nome: 'Cavaleiro',
    cores: {
      pele: PELE, olhos: ['#241c22', '#2f4038', '#446050', '#648870', '#9fb8a0', '#f3f1ea'], cabelo: ['#4a2f1c', '#8a5e34', '#b58645', '#d6ab61', '#ecca86', '#fbebbf'],
      aco: ['#2c2d3e', '#555a74', '#838ba3', '#abb4c4', '#d0d6dc', '#f7f5ea'], ouro: '#d2a652', capa: '#ab4a4c', forro: '#6d2c3a', tabardo: '#dccdb0', malha: '#6d7080', calca: '#5d5a70', couro: '#7a5038', sola: '#3f3034',
    },
    vestir(f) {
      f.capa({ mat: (u, v) => (v > 0.94 ? 'ouro' : 'capa'), comprimento: 45, barra: 12.5 });
      for (const i of [0, 1]) {
        f.perna(i, 0.4, { mat: 'calca' });
        f.bota(i, { mat: 'aco', sola: 'sola', punho: 'ouro', alto: 0.74, folga: 1.1, tipo: 'metal', tom: -0.28, listra: 'malha' });
        const p = f.pernas[i]; f.cano([p.j.clone().addScaledVector(p.frente, 0.5).setY(p.j.y + 2.6), p.j.clone().addScaledVector(p.frente, 0.5).setY(p.j.y - 2.6)], () => 4.9, { ref: p.frente, mat: 'aco', tipo: 'metal', e0: 0.5, e1: 0.5, nv: 8 });
        f.braco(i, 0.5, { mat: 'malha' });
        f.braco(i, 0.9, { mat: (u, v) => (v < 0.14 || v > 0.9 ? 'ouro' : 'aco'), tipo: 'metal', v0: 0.62, v1: 1 });
        f.mao(i, { mat: 'couro', tipo: 'couro' });
        const b = f.bracos[i], d = b.e.clone().sub(b.o).normalize(); // ombreira pequena em duas lâminas
        f.cano([b.o.clone().addScaledVector(d, -2.4), b.o.clone().addScaledVector(d, 5.4)], (x) => 4.7 - x * 0.3, { ref: b.frente, mat: (u, v) => (v > 0.85 ? 'ouro' : 'aco'), tipo: 'metal', e0: 0.55, nv: 12 });
      }
      f.tronco(38, 66, 0.4, { mat: 'malha' });
      f.saia(48, 31, 9.4, { mat: (u, v) => { const a = Math.abs((u + 0.5) % 1 - 0.5); return a > 0.13 ? null : v > 0.9 || a > 0.11 ? 'ouro' : 'tabardo'; }, tipo: 'dobra', aperta: 3 });
      f.saia(48, 38.5, 9.6, { mat: (u, v) => { const a = Math.abs((u + 0.5) % 1 - 0.5); return a > 0.12 && a < 0.38 ? (v > 0.86 ? 'ouro' : 'aco') : null; }, tipo: 'metal', aperta: 1.2 });
      f.tronco(49, 65.2, 1.2, { mat: (u, v) => { const a = Math.abs((u + 0.5) % 1 - 0.5); return v > 0.62 && Math.floor(v * 14) % 3 === 0 ? 'malha' : v < 0.5 && Math.abs(a - 0.2 + v * 0.16) < 0.014 ? 'ouro' : 'aco'; }, tipo: 'metal', tom: -0.1 });
      f.tronco(64, 67.8, 1.3, { mat: (u, v) => (v < 0.35 ? 'ouro' : 'aco'), tipo: 'metal', nv: 8 });
      f.enfeite(0, 58.5, 1.5, 2.6, 0.7, 1.4, { mat: 'ouro', tipo: 'metal' }); f.enfeite(0, 59.4, 2.8, 0.8, 0.6, 1.4, { mat: 'ouro', tipo: 'metal' });
      f.cinto(48.4, 3, { mat: 'couro', folga: 1.8 }); f.enfeite(0, 48.4, 1.9, 1.8, 0.8, 2, { mat: 'ouro', tipo: 'metal' });
      f.enfeite(0.2, 44, 2.1, 2.7, 1.5, 3, { mat: 'couro', tipo: 'couro' });
      for (const u of [0.13, -0.13]) f.enfeite(u, 62.8, 1.5, 1.5, 0.8, 2, { mat: 'ouro', tipo: 'metal' }); // presilhas da capa
      // cabelo até a nuca, jogado para trás, com topete para o lado
      f.touca((x) => (Math.abs(x) < 0.21 ? 6 : Math.abs(x) < 0.29 ? -3 : -10), 1.07);
      const c = [];
      for (let i = 0; i < 8; i++) { const x = 0.265 + i * 0.067; c.push({ fi: x, ate: -12.5 + 2.4 * Math.sin(i * 2), larg: 4.9, volume: 1.12, abre: 2.4 + 2 * Math.abs(Math.sin(i * 1.3)), torce: (0.5 - x) * 0.12 }); }
      for (let i = 0; i < 7; i++) { const x = 0.29 + i * 0.07; c.push({ fi: x, ate: -6 + 1.2 * Math.cos(i * 2.4), larg: 3.6, volume: 1.17, abre: 2.4, torce: (0.5 - x) * 0.15, tom: 0.1 }); }
      for (const s of [1, -1]) c.push({ fi: 0.245 * s, ate: -9.5, larg: 2.9, volume: 1.14, abre: 2.2, torce: 0.02 * s });
      c.push({ fi: 0.16, ate: 1.2, larg: 3.2, volume: 1.17, abre: 3.4, torce: 0.03 }, { fi: 0.075, ate: 3.6, larg: 3, volume: 1.19, abre: 2.2, torce: 0.05, tom: 0.08 }, { fi: 0.02, ate: 3, larg: 3, volume: 1.2, abre: 2, torce: -0.05, tom: 0.08 }, { fi: -0.045, ate: 3, larg: 3.2, volume: 1.19, abre: 2.4, torce: -0.06 }, { fi: -0.12, ate: 1.8, larg: 3.2, volume: 1.17, abre: 3.2, torce: -0.05 });
      for (const m of c) f.mecha(m);
    },
  },
];
