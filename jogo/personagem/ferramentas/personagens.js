// Receita de cada boneco: cores (contorno e tons saem de cada uma, ver rampa em pintura.js) e o que se desenha,
// nesta ordem: `vestir` (roupa), `cabelo` (cabelo e barba) e `chapeu`. Os dois últimos são opcionais.
// A roupa de outra região troca `vestir` e `chapeu` e herda corpo, rosto e cabelo: ver trajes.js.
import { M } from './figura.js';
import { V, TAU, suave } from './malha.js';
const PELE = ['#5a2f2c', '#a8685a', '#d4937a', '#ecb798', '#f8d2b4', '#ffe6cd'];
const PELE_MORENA = ['#4a2a22', '#8a5540', '#ae7254', '#c98e6b', '#dba683', '#f0c6a4'];
const PELE_ESCURA = ['#3a221e', '#643f32', '#805341', '#9b6950', '#b38062', '#d0a180'];
const PELE_ROSADA = ['#5e302c', '#ad6c60', '#d6957f', '#edb89e', '#f8d0b8', '#ffe5d3'];
export const frente = (u) => Math.abs((u + 0.5) % 1 - 0.5); // 0 na frente, 0,5 atrás

export const PERSONAGENS = [
  {
    id: 'aventureiro', nome: 'Aventureiro', contorno: 0.74,
    cores: {
      pele: PELE, olhos: ['#2a1a22', '#33324a', '#3f4f70', '#5a7595', '#8fa9bd', '#f4f1ea'], cabelo: ['#351b1a', '#592e25', '#7a4230', '#9a5a3c', '#b8784d', '#e0ae7c'],
      faixa: '#b8473e', camisa: '#e6dac0', colete: '#3f6d9e', barra: '#c9a861', calca: '#b8a07e', couro: '#8c5c3a', bota: '#7d5136', sola: '#4e362c', punho: '#b08656', metal: '#e0c070',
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
      // tufos no alto, em redemoinho, para o topo não ficar liso
      for (let i = 0; i < 8; i++) { const x = -0.3 + i * 0.115; c.push({ fi: x, ate: 7.4 + 1.2 * Math.sin(i * 2.7), larg: 3.1, volume: 1.25 + 0.03 * Math.cos(i * 1.9), abre: 3.2 + 1.2 * Math.sin(i * 1.4), torce: 0.09, grosso: 0.75, tom: i % 2 ? 0.14 : -0.02 }); }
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
    },
    cabelo(f) {
      // cabelo repartido, preso num nó baixo, com mechas soltas no rosto
      f.touca((x) => (Math.abs(x) < 0.2 ? 5.5 : Math.abs(x) < 0.28 ? -3 : -8.5), 1.07);
      const c = [];
      for (let i = 0; i < 12; i++) { const x = 0.23 + i * 0.049; c.push({ fi: x, ate: -7.2, larg: 3.3, volume: 1.11, abre: -1.4, torce: (0.5 - x) * 0.45, tom: i % 2 ? 0.08 : 0 }); }
      for (const s of [1, -1]) c.push({ fi: 0.24 * s, ate: -14.5, larg: 2.5, volume: 1.12, abre: 0.6, torce: -0.02 * s, tom: 0.08, fina: 1 }, { fi: 0.17 * s, ate: 0.4, larg: 3, volume: 1.13, abre: 1.4, torce: 0.03 * s }, { fi: 0.10 * s, ate: 2, larg: 3.1, volume: 1.14, abre: 1, torce: 0.045 * s, tom: 0.05 }, { fi: 0.035 * s, ate: 3.2, larg: 2.9, volume: 1.14, abre: 1, torce: 0.045 * s });
      for (const m of c) if (!m.fina || !f.p.semMechas) f.mecha(m); // debaixo de lenço curto, da mecha fina só sobraria a ponta solta
      if (f.p.coberto) return; // o nó fica por baixo do véu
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
    },
    cabelo(f) {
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
  {
    id: 'maga', nome: 'Maga', feminino: true,
    cores: {
      pele: PELE_ROSADA, olhos: ['#2a1a2a', '#4a3558', '#664a76', '#87689a', '#b59cc4', '#f6f0f2'], cabelo: ['#4a2a34', '#84525c', '#a87078', '#c68f92', '#dcaea9', '#f4d6c8'],
      manto: '#776a9c', escuro: '#574d74', barra: '#d8b878', vestido: '#d9cbd6', meia: '#efe4d4', bota: '#6d5068', sola: '#43323e', gema: '#7fb0b4', couro: '#8c6248',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.2, { mat: 'meia' });
        f.bota(i, { mat: 'bota', sola: 'sola', punho: 'barra', alto: 0.42, folga: 0.6 });
        f.braco(i, 0.8, { mat: (u, v) => (v > 0.93 ? 'barra' : v > 0.5 ? 'manto' : 'vestido'), v1: 0.96, boca: 2.2 });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(46, 66, 0.5, { mat: 'vestido' });
      f.saia(50, 23, 12.5, { mat: (u, v) => (v > 0.92 ? 'barra' : frente(u) < 0.1 ? 'vestido' : 'manto'), tipo: 'dobra', pregas: 9, aperta: 0.8 });
      f.saia(49.6, 31, 13.6, { mat: (u, v) => { const a = frente(u), fim = 0.45 + 0.55 * Math.abs(Math.cos(u * TAU * 2.5)); return a < 0.09 || v > fim ? null : v > fim - 0.1 ? 'barra' : 'escuro'; }, tipo: 'dobra', aperta: 1.6 });
      f.tronco(48, 58, 1, { mat: (u, v) => (frente(u) < 0.025 ? 'barra' : 'escuro') });
      f.cinto(48.8, 2.2, { mat: 'couro', folga: 1.5, cai: 0.8 }); f.enfeite(0, 48.8, 1.5, 1.5, 0.8, 1.8, { mat: 'barra', tipo: 'metal' });
      f.enfeite(0.22, 42.5, 2, 2.6, 1.6, 3.6, { mat: 'couro', tipo: 'couro' });
      f.manto(55.5, 14, { mat: (u, v) => (v > 0.84 ? 'barra' : 'manto'), pregas: 6 });
      f.enfeite(0, 63.6, 1.5, 1.6, 1, 2.6, { mat: 'gema', tipo: 'metal' });
    },
    cabelo(f) {
      // cabelo comprido e ondulado que desce pelas costas
      f.touca((x) => (Math.abs(x) < 0.2 ? 5 : Math.abs(x) < 0.28 ? -4 : -13), 1.07);
      for (let i = 0; i < 9; i++) { const x = 0.27 + i * 0.0575; f.mecha({ fi: x, ate: -25 + 3 * Math.sin(i * 2.2), larg: 4.4, volume: 1.12, abre: 3.6 + 1.4 * Math.sin(i * 1.9), torce: 0.05 * Math.sin(i * 2.6), tom: i % 2 ? 0.1 : 0 }); }
      for (const s of [1, -1]) { f.mecha({ fi: 0.235 * s, ate: -19, larg: 3.1, volume: 1.13, abre: 1.6, torce: -0.025 * s, tom: 0.08 }); f.mecha({ fi: 0.17 * s, ate: -1.2, larg: 3, volume: 1.12, abre: 1.8, torce: 0.03 * s }); f.mecha({ fi: 0.09 * s, ate: 1.2, larg: 3.2, volume: 1.12, abre: 1.4, torce: 0.03 * s, tom: 0.06 }); }
      f.mecha({ fi: 0.01, ate: 0.6, larg: 2.8, volume: 1.13, abre: 1.4, torce: -0.03 });
    },
    chapeu(f) {
      f.chapeu([[0, 20.5, 3.4], [0.3, 15, 6.2], [0.45, 14.2, 9], [0.62, 10.8, 14], [0.8, 6.4, 18.6, -2], [0.92, 3.4, 20.6, -6], [1, 0.1, 18.6, -11.5]], { mat: (u, v) => (v < 0.05 || (v > 0.31 && v < 0.41) ? 'barra' : 'manto'), inclina: -0.13, tomba: 0.05, onda: 0.9 });
      f.bola(f.Mc, 8, 92.6, 12.6, 2, 2, 1.3, { mat: 'gema', tipo: 'metal' });
    },
  },
  {
    id: 'cacadora', nome: 'Caçadora', feminino: true,
    cores: {
      pele: PELE_MORENA, olhos: ['#241c1a', '#36452e', '#4c6040', '#6c8256', '#a5b488', '#f3f0e4'], cabelo: ['#38201a', '#5c2e22', '#7a3f2c', '#97563c', '#b37252', '#d8a47c'],
      verde: '#6f8a5c', verdeEscuro: '#52694a', camisa: '#e4d8bc', couro: '#8a5d40', couroClaro: '#b48a5e', calca: '#75604e', bota: '#6e4a36', sola: '#42302a', pelo: '#d9ccb4', pena: '#b9604a',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.2, { mat: (u, v) => (v < 0.34 ? 'couro' : 'calca') });
        f.bota(i, { mat: 'bota', sola: 'sola', punho: 'pelo', alto: 0.92, folga: 0.7, laco: 'couroClaro' });
        f.braco(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.3 });
        f.braco(i, 0.6, { mat: 'camisa', v1: 0.4, boca: 0.5 });
        f.braco(i, 0.6, { mat: (u, v) => (v < 0.12 || v > 0.88 || Math.floor(v * 7) % 3 === 1 ? 'couroClaro' : 'couro'), v0: 0.62, v1: 1, tipo: 'couro' });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(40, 66, 0.4, { mat: 'camisa' });
      f.saia(49, 32, 10.6, { mat: (u, v) => { const a = frente(u); return a > 0.045 && a < 0.09 ? null : v > 0.86 ? 'couroClaro' : 'verde'; }, tipo: 'dobra', aperta: 1.6 });
      f.tronco(47.5, 60.5, 1, { mat: (u, v) => (frente(u) < 0.03 && Math.floor(v * 9) % 2 ? 'camisa' : v < 0.1 ? 'couroClaro' : 'couro'), tipo: 'couro' });
      f.cinto(48, 2.6, { mat: 'couroClaro', folga: 1.8, cai: -1 });
      f.enfeite(-0.2, 43.5, 1.8, 2.4, 1.4, 3.6, { mat: 'couro', tipo: 'couro' }); f.enfeite(0.2, 42.5, 1.1, 4.4, 1, 3.8, { mat: 'couro', tipo: 'couro' });
      // capuz caído nas costas e manto curto de um lado só
      f.manto(52, 14, { mat: (u, v) => { const lado = (u + 0.06) % 1; return lado > 0.58 ? null : v > 0.86 ? 'verdeEscuro' : 'verde'; }, pregas: 7, largo: 1.08 });
      f.tronco(62.5, 68, 3.2, { mat: 'pelo', e0: 0.5, e1: 0.5, nv: 10 });
      // aljava com penas
      const A = (x, y, z) => f.noTronco(x, y, z);
      f.cano([A(-6, 47, -8.4), A(4.6, 66, -9.2)], () => 2.9, { mat: (u, v) => (v < 0.12 || v > 0.86 ? 'couroClaro' : 'couro'), tipo: 'couro', e0: 0.12, nv: 14 });
      for (const [x, z] of [[4.8, -11.4], [7.4, -9.4], [9.6, -11]]) f.cano([A(x - 0.6, 65, z), A(x + 4.5, 75.5, z)], () => 1.25, { mat: (u, v) => (v > 0.4 ? 'pena' : 'camisa'), nv: 6, nu: 8, e1: 0.3 });
    },
    cabelo(f) {
      // franja para o lado e trança que cai na frente do ombro
      f.touca((x) => (Math.abs(x) < 0.2 ? 5 : Math.abs(x) < 0.28 ? -3 : -8.5), 1.07);
      for (let i = 0; i < 11; i++) { const x = 0.25 + i * 0.05; f.mecha({ fi: x, ate: -8.4, larg: 3.5, volume: 1.12, abre: 0.4, torce: (0.3 - x) * 0.35, tom: i % 2 ? 0.1 : 0 }); }
      for (const [fi, ate, torce] of [[0.17, 0, 0.03], [0.1, 2.4, 0.06], [0.03, 3.2, 0.07], [-0.03, 3, -0.05], [-0.1, 1, -0.07], [-0.17, -1.5, -0.03], [-0.24, -7, 0]]) f.mecha({ fi, ate, larg: 3.1, volume: 1.15, abre: 2, torce, tom: fi === 0.03 ? 0.08 : 0 });
      const an = f.pose.andar ? Math.sin((f.pose.fase - 0.125) * TAU) : 0;
      for (let i = 0; i < 6; i++) { const t = i / 5; f.bola(f.Mc, 11.6 - 1.2 * t + an * t, 72.5 - i * 4.1, 1 + 6.4 * Math.sin(t * 1.6), 3.1 - t * 0.9, 2.9, 2.7 - t * 0.6, { mat: 'cabelo', tipo: 'cabelo', tom: i % 2 ? 0.12 : -0.05, semente: i }); }
      f.bola(f.Mc, 10.4 + an, 49.5, 7.6, 1.7, 1.3, 1.7, { mat: 'pena' }); f.fio([10.4 + an, -34, 7.4], [10.6 + an, -37, 7.8], [10 + an, -40, 7.2], 1.8);
    },
  },
  {
    id: 'guarda', nome: 'Guarda da cidade', escala: 1.03,
    cores: {
      pele: PELE_MORENA, olhos: ['#241a18', '#3c2c24', '#574036', '#79604e', '#a89078', '#f3eee4'], cabelo: ['#2e201e', '#4a342c', '#62463a', '#7c5c4a', '#98765e', '#c0a084'],
      aco: ['#33343c', '#62666f', '#8a8f96', '#aeb3b6', '#cfd2d0', '#f4f3ea'], ferro: '#a3a8ac', azul: '#5c7596', azulEscuro: '#465a78', creme: '#e6dcc4', ouro: '#c9a55c', malha: '#858a92', couro: '#7c573e', bota: '#5e4638', sola: '#3a2e2a', calca: '#6b6470',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.5, { mat: 'calca' });
        f.bota(i, { mat: 'bota', sola: 'sola', punho: 'couro', alto: 0.6, folga: 1.2 });
        const p = f.pernas[i]; f.cano([p.j.clone().lerp(p.t, 0.12).addScaledVector(p.frente, 1.6), p.j.clone().lerp(p.t, 0.8).addScaledVector(p.frente, 1.2)], (x) => 4.2 - x * 0.7, { ref: p.frente, mat: (u, v) => (u > 0.02 && u < 0.48 ? (v < 0.1 ? 'ouro' : 'aco') : null), tipo: 'metal', nv: 12 });
        f.braco(i, 0.7, { mat: (u, v) => (Math.floor(v * 22) % 2 ? 'malha' : 'aco'), tom: -0.15 });
        f.braco(i, 1, { mat: 'couro', tipo: 'couro', v0: 0.66, v1: 1 });
        f.mao(i, { mat: 'couro', tipo: 'couro' });
        const b = f.bracos[i], d = b.e.clone().sub(b.o).normalize();
        f.cano([b.o.clone().addScaledVector(d, -2), b.o.clone().addScaledVector(d, 6)], () => 4.6, { ref: b.frente, mat: (u, v) => (v > 0.84 ? 'creme' : 'azul'), e0: 0.55, nv: 12 });
      }
      f.saia(48, 30.5, 10, { mat: (u, v) => (Math.floor(v * 16) % 2 ? 'malha' : 'aco'), tipo: 'pano', tom: -0.15, aperta: 0.6 });
      // túnica da cidade, metade azul e metade creme, aberta dos lados
      f.saia(48.4, 24, 11, { mat: (u, v) => { const a = frente(u); return a > 0.17 && a < 0.33 ? null : v > 0.92 || (a > 0.15 && a < 0.35) ? 'ouro' : (u % 1 < 0.5) !== (a > 0.25) ? 'creme' : 'azul'; }, tipo: 'dobra', aperta: 3 });
      f.tronco(47, 65.6, 1.2, { mat: (u, v) => ((u % 1 < 0.5) !== (frente(u) > 0.25) ? 'creme' : 'azul') });
      f.enfeite(0, 58, 2.7, 3.2, 0.6, 1.2, { mat: 'azulEscuro' }); f.enfeite(0, 58.2, 1.4, 1.9, 0.7, 1.7, { mat: 'ouro', tipo: 'metal' }); // brasão: um lampião
      f.tronco(63.4, 68.4, 1.9, { mat: 'aco', tipo: 'metal', e1: 0.4, nv: 10 });
      f.cinto(48.2, 3.2, { mat: 'couro', folga: 2 }); f.enfeite(0, 48.2, 2, 1.9, 0.8, 2.3, { mat: 'ouro', tipo: 'metal' }); f.enfeite(-0.2, 44, 2.1, 2.6, 1.5, 3.4, { mat: 'couro', tipo: 'couro' });
    },
    cabelo(f) {
      // cabelo curto e bigode
      f.touca((x) => (Math.abs(x) < 0.21 ? 4 : Math.abs(x) < 0.29 ? -4 : -8), 1.05);
      for (const s of [1, -1]) f.fio([0.2 * s, -7.2, 11], [2.6 * s, -6.8, 11], [5 * s, -8.6, 9.4], 1.15, { solta: 0 });
    },
    chapeu(f) {
      f.chapeu([[0, 17.4, 2.2], [0.3, 13.8, 4.6], [0.38, 13.6, 6], [0.5, 13.2, 9], [0.62, 12, 11.8], [0.74, 10, 14.2], [0.87, 6.4, 16.4], [1, 0.1, 17.4]], { mat: (u, v) => (v < 0.05 || (v > 0.33 && v < 0.41) ? 'ouro' : v > 0.41 && frente(u) < 0.022 ? 'ouro' : 'ferro'), tipo: 'metal', inclina: -0.1, tom: -0.1 });
      for (const s of [1, -1]) f.fio([10.6 * s, 2, 3], [11 * s, -6, 4], [2 * s, -12.4, 7.6], 0.9, { mat: 'couro', tipo: 'couro', solta: 0 });
    },
  },
  {
    id: 'andarilho', nome: 'Andarilho encapuzado',
    cores: {
      pele: PELE_MORENA, olhos: ['#2a1c18', '#6a4a24', '#8e6630', '#b48a48', '#d6b880', '#f4efe2'], cabelo: ['#4c464e', '#84808a', '#a5a2a8', '#c2bfc0', '#dad7d2', '#f3f0e8'],
      manto: '#7d6470', forro: '#5a4854', remendo: '#a08a78', cachecol: '#a9604e', roupa: '#8a8474', calca: '#6a625e', faixa: '#c2b190', bota: '#66503f', sola: '#3e322c', couro: '#7d5b42',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.5, { mat: 'calca', solta: 0.6 });
        f.perna(i, 1, { mat: (u, v) => (Math.floor(v * 9 + u * 1.2) % 2 ? 'faixa' : 'remendo'), v0: 0.6, v1: 0.92 });
        f.bota(i, { mat: 'bota', sola: 'sola', alto: 0.3, folga: 0.8 });
        f.braco(i, 0.6, { mat: 'roupa', v1: 0.8 }); f.braco(i, 0.5, { mat: (u, v) => (Math.floor(v * 5 + u) % 2 ? 'faixa' : 'remendo'), v0: 0.72, v1: 1 });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(40, 66, 0.6, { mat: 'roupa' }); f.saia(48, 31, 9.8, { mat: 'roupa', tipo: 'dobra', aperta: 0.4 });
      f.cinto(47.6, 3, { mat: 'couro', folga: 1.7 }); f.enfeite(0.1, 43.6, 2, 2.6, 1.5, 3.4, { mat: 'couro', tipo: 'couro' });
      // manto comprido e gasto, aberto na frente, com barra desfiada
      f.manto(15, 17.5, { mat: (u, v) => { const a = frente(u), fim = 0.93 + 0.07 * Math.sin(u * 61) * Math.sin(u * 23); return a < 0.05 + 0.085 * v || v > fim ? null : (u > 0.62 && u < 0.7 && v > 0.55 && v < 0.68) || (u > 0.3 && u < 0.35 && v > 0.7 && v < 0.82) ? 'remendo' : v > fim - 0.05 ? 'forro' : 'manto'; }, pregas: 9 });
      f.tronco(62, 69.5, 3.6, { mat: 'cachecol', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 12 });
      f.enfeite(0.07, 58, 2, 6, 1, 3.4, { mat: 'cachecol', tipo: 'pano' });
      f.touca((x) => 6.6 - 22 * Math.min(1, Math.max(0, (Math.abs(x) - 0.09) / 0.13)) ** 1.5, 1.25, { mat: (u, v) => (v > 0.95 ? 'remendo' : v > 0.88 && frente(u) < 0.3 ? 'forro' : 'manto'), tipo: 'dobra', tom: 0.06, pico: 5 });
    },
    cabelo(f) {
      f.touca((x) => (Math.abs(x) < 0.2 ? 5 : -4), 1.05);
      for (const [fi, ate, torce] of [[0.14, -2.4, 0.02], [0.08, 0, 0.03], [0.015, 0.8, -0.04], [-0.05, -0.4, -0.05], [-0.12, -3.4, -0.04]]) f.mecha({ fi, ate, larg: 2.9, volume: 1.11, abre: 1.6, torce });
    },
  },
  {
    id: 'barbaro', nome: 'Bárbaro', forte: true, escala: 1.05,
    cores: {
      pele: PELE_MORENA, olhos: ['#241c1e', '#34444e', '#4a6070', '#6c8696', '#a2b4bc', '#f3f0e8'], cabelo: ['#4a2018', '#833c28', '#a65238', '#c36e4a', '#d88f66', '#f0bf94'],
      pelo: '#8f7460', peloClaro: '#b89c80', avental: '#8d5c42', costura: '#d0a874', calca: '#77705f', couro: '#6c4a38', bota: '#6a4b3a', sola: '#3e2f2a', metal: '#b9b4a8', faixa: '#5f7f94',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.6, { mat: 'calca', solta: 0.8 });
        f.bota(i, { mat: 'bota', sola: 'sola', punho: 'peloClaro', alto: 0.66, folga: 1.6, laco: 'costura' });
        f.braco(i, 0.2, { mat: 'pele', tipo: 'pele' });
        f.braco(i, 0.9, { mat: (u, v) => (v < 0.13 || v > 0.87 ? 'metal' : 'couro'), v0: 0.64, v1: 1, tipo: 'couro' });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(40, 66, 0.2, { mat: 'pele', tipo: 'pele' });
      f.saia(48, 33, 10.8, { mat: (u, v) => (frente(u) < 0.13 ? null : v > 0.8 - 0.1 * Math.sin(u * 80) ? 'peloClaro' : 'pelo'), tipo: 'cabelo', aperta: 0.8 });
      // avental de forja sobre o peito
      f.saia(48, 23, 11, { mat: (u, v) => { const a = frente(u); return a > 0.155 ? null : a > 0.135 || v > 0.92 ? 'costura' : 'avental'; }, tipo: 'dobra', aperta: 2.8 });
      f.tronco(47, 61.5, 1.1, { mat: (u, v) => { const a = frente(u), l = 0.11 + 0.1 * v; return a > l ? null : a > l - 0.02 || v < 0.07 ? 'costura' : 'avental'; }, tipo: 'couro' });
      f.cinto(48, 4, { mat: 'couro', folga: 2.2 }); f.enfeite(0, 48, 2.7, 2.4, 0.9, 2.8, { mat: 'metal', tipo: 'metal' }); f.enfeite(0.2, 43, 2.5, 3.2, 1.8, 4, { mat: 'couro', tipo: 'couro' });
      // pele grossa nos ombros, em tufos
      f.manto(58.5, 14, { mat: 'pelo', tipo: 'cabelo', largo: 1.02 });
      for (let i = 0; i < 26; i++) { const u = i / 26, [a, b] = [16.2 * 1.12, 10 * 1.12], y = 61.5 - (i % 2) * 2.4, s = Math.sin(u * TAU), c = Math.cos(u * TAU), p = (k, d) => f.noTronco(s * a * k, y - d, c * b * k); f.cano([p(0.84, -3.4), p(1, 0), p(1.04, 5)], (x) => 2.5 * Math.max(0.05, 1 - x * x), { mat: i % 3 ? 'pelo' : 'peloClaro', tipo: 'cabelo', nu: 10, nv: 8, semente: i }); }
    },
    cabelo(f) {
      // juba e barba
      f.touca((x) => (Math.abs(x) < 0.2 ? 6.5 : Math.abs(x) < 0.27 ? -3 : -12), 1.08);
      for (let i = 0; i < 9; i++) { const x = 0.27 + i * 0.0575; f.mecha({ fi: x, ate: -16 + 3 * Math.sin(i * 2.4), larg: 4.6, volume: 1.14, abre: 6 + 2 * Math.sin(i * 1.7), torce: 0.05 * Math.sin(i * 2.9) }); }
      for (let i = 0; i < 8; i++) { const x = 0.27 + i * 0.066; f.mecha({ fi: x, ate: -5 + 2 * Math.cos(i * 2), larg: 4.4, volume: 1.23, abre: 5.5, torce: 0.04 * Math.cos(i * 2.3), tom: 0.1 }); }
      for (const [fi, ate, torce] of [[0.22, -4, 0.04], [0.14, 4, 0.07], [0.05, 6, 0.08], [-0.04, 6, -0.08], [-0.13, 4, -0.07], [-0.22, -4, -0.04]]) f.mecha({ fi, ate, larg: 3.6, volume: 1.2, abre: 3.6, torce });
      f.chapeu([[0, 12.7, 2.4], [1, 12.6, 5.2]], { mat: 'faixa', inclina: -0.16 });
      f.barba(9.5, 4.6);
    },
  },
  {
    id: 'comerciante', nome: 'Comerciante', barriga: 3.4,
    cores: {
      pele: PELE_ROSADA, olhos: ['#241a18', '#40302a', '#5c463a', '#7e6652', '#ac947a', '#f5efe4'], cabelo: ['#33221c', '#573b2c', '#74523c', '#90694e', '#ab8464', '#d2ae8a'],
      palha: '#dcc288', fita: '#a9574a', camisa: '#efe4cc', colete: '#c08a4c', barra: '#8e5b3a', avental: '#8fa07c', listra: '#dfd6bc', calca: '#7a7f68', couro: '#85583c', bota: '#7a553e', sola: '#453229', metal: '#d8bc78',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.7, { mat: 'calca', solta: 1, v1: 0.8 }); f.perna(i, 0.2, { mat: 'camisa', v0: 0.7 });
        f.bota(i, { mat: 'bota', sola: 'sola', alto: 0.26, folga: 0.9 });
        f.braco(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.5 });
        f.braco(i, 1.1, { mat: (u, v) => (v > 0.86 ? 'listra' : 'camisa'), v1: 0.68, boca: 0.6 });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(38, 66.4, 0.4, { mat: 'camisa' });
      f.saia(47, 34, 12, { mat: (u, v) => (frente(u) < 0.06 ? null : v > 0.85 ? 'barra' : 'colete'), tipo: 'dobra', aperta: 0.8 });
      f.tronco(45, 65, 1.1, { mat: (u, v) => { const a = frente(u), g = 0.06 + 0.05 * (1 - v); return a < g ? null : a < g + 0.022 ? 'barra' : 'colete'; } });
      f.saia(47.4, 25, 12, { mat: (u, v) => { const a = frente(u); return a > 0.15 ? null : v > 0.93 ? 'barra' : Math.floor((u + 0.5) % 1 * 26) % 2 ? 'avental' : 'listra'; }, tipo: 'dobra', aperta: 2 });
      f.cinto(47.4, 3, { mat: 'couro', folga: 1.6, cai: 0 }); f.enfeite(-0.13, 43, 2.7, 3, 2, 3.4, { mat: 'couro', tipo: 'couro' }); f.enfeite(-0.13, 45.4, 1.2, 0.9, 1, 4, { mat: 'metal', tipo: 'metal' });
      f.enfeite(0, 64.4, 2.6, 1.3, 1, 1.6, { mat: 'fita' }); // laço no colarinho
      // alça e bolsa a tiracolo
      f.tronco(44, 65, 1.9, { mat: (u, v) => { const x = (u + 0.5) % 1 - 0.5; return Math.abs(v - 0.42 - x * 2.1) < 0.06 && Math.abs(x) < 0.27 ? 'barra' : null; }, tipo: 'couro' });
      f.enfeite(0.25, 41, 4, 4.4, 2.2, 3.8, { mat: 'couro', tipo: 'couro' }); f.enfeite(0.25, 42.8, 4.1, 2.4, 2.4, 4, { mat: 'barra', tipo: 'couro' });
    },
    cabelo(f) {
      // cabelo curto, costeleta, bigode cheio
      f.touca((x) => (Math.abs(x) < 0.2 ? 4 : Math.abs(x) < 0.29 ? -5 : -9), 1.06);
      for (let i = 0; i < 9; i++) { const x = 0.26 + i * 0.06; f.mecha({ fi: x, ate: -8.5 + Math.sin(i * 2), larg: 3.6, volume: 1.09, abre: 1.8 }); }
      for (const s of [1, -1]) f.fio([0.1 * s, -6.9, 11.3], [3.4 * s, -6.4, 11.4], [6.6 * s, -8, 8.8], 1.6, { solta: 0, tom: 0.05 });
    },
    chapeu(f) {
      f.chapeu([[0, 20.5, 1.6], [0.4, 15, 4.8], [0.46, 14.8, 6], [0.66, 13.6, 11.4], [0.84, 8.6, 14], [1, 0.1, 14.6]], { mat: (u, v) => (v > 0.44 && v < 0.56 ? 'fita' : 'palha'), tipo: 'manga', inclina: -0.17, tomba: -0.05, onda: 0.5 });
    },
  },
  {
    id: 'sabio', nome: 'Sábio',
    cores: {
      pele: PELE_ROSADA, olhos: ['#2a2426', '#3e4654', '#566274', '#788798', '#a9b4bd', '#f5f1e8'], cabelo: ['#6b6464', '#a29a98', '#c0b9b4', '#d8d2ca', '#ebe6db', '#faf7ee'],
      toga: '#6f9490', escuro: '#50706f', estola: '#e6dcc0', ouro: '#c8a55e', sobre: '#8a6a58', bota: '#75563f', sola: '#43342c', couro: '#7e5a42', livro: '#9c5248',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.2, { mat: 'escuro' }); f.bota(i, { mat: 'bota', sola: 'sola', alto: 0.2, folga: 0.4 });
        f.braco(i, 1, { mat: (u, v) => (v > 0.9 ? 'ouro' : v > 0.8 ? 'escuro' : 'toga'), v1: 0.98, boca: 2.8 });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(44, 66.5, 0.9, { mat: 'toga' });
      f.saia(49, 6.5, 13.8, { mat: (u, v) => (v > 0.95 ? 'ouro' : v > 0.88 ? 'escuro' : 'toga'), tipo: 'dobra', pregas: 9, aperta: 1.4 });
      f.cinto(48.6, 3, { mat: 'sobre', folga: 1.8, tipo: 'pano' });
      // estola clara que desce pelos dois lados da frente
      f.saia(49.4, 15, 13.6, { mat: (u, v) => { const a = frente(u); return a < 0.045 || a > 0.115 ? null : v > 0.94 || (v > 0.8 && v < 0.84) ? 'ouro' : 'estola'; }, tipo: 'dobra', pregas: 9, aperta: 2.2 });
      f.tronco(47, 66, 1.7, { mat: (u, v) => { const a = frente(u); return a < 0.045 || a > 0.125 ? null : 'estola'; } });
      f.manto(58, 14, { mat: (u, v) => (frente(u) < 0.1 ? null : v > 0.8 ? 'ouro' : 'escuro'), pregas: 6 });
      f.enfeite(0.22, 42, 3, 3.9, 1.4, 5.4, { mat: 'livro', tipo: 'couro' }); f.enfeite(0.22, 42, 0.8, 4, 1.6, 5.5, { mat: 'ouro', tipo: 'metal' });
    },
    cabelo(f) {
      // calvo em cima, cabelo branco dos lados, sobrancelhas e barba comprida
      for (let i = 0; i < 11; i++) { const x = 0.235 + i * 0.053, s = Math.sin(x * TAU), c = Math.cos(x * TAU); f.fio([s * 10.9, 3.6, c * 10.6], [s * 14.4, -3.6, c * 13.6], [s * 15, -14 + 1.6 * Math.sin(i * 2), c * 14.4], 3.6, { tom: i % 2 ? 0.08 : 0 }); }
      for (const s of [1, -1]) f.fio([2.2 * s, 1.4, 11.6], [5.4 * s, 2.2, 11], [8.8 * s, -0.6, 9.4], 1, { solta: 0 });
      f.barba(23, 4.2);
    },
  },
  {
    id: 'aprendiz', nome: 'Aprendiz', feminino: true, escala: 0.9,
    cores: {
      pele: PELE_ESCURA, olhos: ['#201616', '#38241e', '#553a2c', '#7a5840', '#ab8764', '#f7f1e6'], cabelo: ['#241c24', '#352a34', '#463945', '#594a56', '#74626c', '#a08c8e'],
      jaqueta: '#d2a650', barra: '#8d6238', camisa: '#efe6d2', calca: '#647d98', meia: '#ece0ca', bota: '#a2604c', sola: '#4a3430', laco: '#dcb256', couro: '#86593e', lenco: '#7d9c86',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.2, { mat: 'meia', v0: 0.4 }); f.perna(i, 1.5, { mat: (u, v) => (v > 0.88 ? 'barra' : 'calca'), v1: 0.58, solta: 0.7 });
        f.bota(i, { mat: 'bota', sola: 'sola', punho: 'laco', alto: 0.28, folga: 0.8 });
        f.braco(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.5 });
        f.braco(i, 1, { mat: (u, v) => (v > 0.86 ? 'camisa' : 'jaqueta'), v1: 0.72, boca: 0.7 });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(47, 66, 0.5, { mat: 'camisa' }); f.saia(48.5, 35.5, 9.4, { mat: 'calca', tipo: 'dobra', aperta: 0.3 });
      f.tronco(50, 65.4, 1.3, { mat: (u, v) => { const a = frente(u); return a < 0.06 ? null : a < 0.085 || v > 0.9 ? 'barra' : 'jaqueta'; } });
      f.cinto(48.4, 2.4, { mat: 'couro', folga: 1.4 });
      f.tronco(63.6, 67.6, 1.7, { mat: 'lenco', e0: 0.5, e1: 0.5, nv: 10 }); f.enfeite(0, 61.6, 1.8, 2.6, 1, 1.8, { mat: 'lenco' });
      f.enfeite(-0.25, 42.5, 3.6, 4, 2, 3.2, { mat: 'couro', tipo: 'couro' }); f.enfeite(-0.25, 44.2, 3.7, 2.2, 2.2, 3.4, { mat: 'barra', tipo: 'couro' });
    },
    cabelo(f) {
      // cabelo cheio e redondo na altura do queixo, com cachos na ponta e laço
      f.touca((x) => (Math.abs(x) < 0.2 ? 5 : Math.abs(x) < 0.27 ? -4 : -9), 1.1);
      for (let i = 0; i < 12; i++) { const x = 0.235 + i * 0.0482; f.mecha({ fi: x, ate: -10.5 + 0.8 * Math.sin(i * 2), larg: 3.9, volume: 1.2, abre: 1.8, torce: 0.02 * Math.sin(i * 3), tom: i % 2 ? 0.1 : 0, grosso: 0.8 }); }
      for (let i = 0; i < 13; i++) { const x = (0.215 + i * 0.0475) * TAU; f.bola(f.Mc, Math.sin(x) * 14.2, 71.6 + (i % 2) * 1.6, Math.cos(x) * 13.8, 3.1, 3, 3, { mat: 'cabelo', tipo: 'cabelo', semente: i, tom: i % 2 ? 0.1 : -0.02, nu: 10, nv: 8 }); }
      for (const [fi, ate, torce] of [[0.17, 0.6, 0.02], [0.105, 1.6, 0.02], [0.04, 2, 0.015], [-0.03, 2, -0.015], [-0.1, 1.6, -0.02], [-0.165, 0.6, -0.02]]) f.mecha({ fi, ate, larg: 3.3, volume: 1.17, abre: 1.4, torce, grosso: 0.7 });
    },
    chapeu(f) {
      for (const s of [1, -1]) f.bola(f.Mc, 7.4 + 3.2 * s, 95.6 - 1.4 * s, 4, 3.4, 2.4, 1.7, { mat: 'laco' });
      f.bola(f.Mc, 7.4, 95.6, 5, 1.4, 1.5, 1.4, { mat: 'barra' });
    },
  },
  {
    id: 'teleporte', nome: 'Mulher do teleporte', feminino: true,
    cores: {
      pele: PELE_MORENA, olhos: ['#1c2238', '#2f5478', '#3f78a4', '#5fa4cc', '#a6d6ea', '#f6f6f2'], cabelo: ['#1c1a2c', '#2c2c48', '#3c4060', '#50587c', '#6c789c', '#a0b0cc'],
      azul: '#46608f', noite: '#34406a', creme: '#ece2d0', bruma: '#a9bcd6', prata: ['#3c4258', '#6a748c', '#98a4b6', '#bcc6d2', '#dce2e6', '#fbf9f0'], bota: '#4c4664', sola: '#322c40',
      luz: ['#2a6a9c', '#46a0d0', '#62c0e4', '#86d8f0', '#b4ecf8', '#f0fdff'], // brilho azul: não perde a cor como os panos
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.2, { mat: 'bruma' });
        f.bota(i, { mat: 'bota', sola: 'sola', punho: 'prata', alto: 0.62, folga: 0.6 });
        f.braco(i, 0.6, { mat: (u, v) => (v > 0.9 ? 'prata' : 'azul'), v1: 0.7 });
        f.braco(i, 0.9, { mat: (u, v) => (v < 0.14 ? 'prata' : v > 0.86 ? 'luz' : 'noite'), v0: 0.66, v1: 1, boca: 0.8 });
        f.mao(i, { mat: 'creme', tipo: 'pano' }); // luvas
      }
      // saia azul-clara por dentro e casaca que abre na frente e desce em duas pontas atrás
      f.saia(50, 17, 12.6, { mat: (u, v) => (frente(u) > 0.24 && v < 0.6 ? null : v > 0.94 ? 'prata' : v > 0.84 && v < 0.88 ? 'luz' : 'bruma'), tipo: 'dobra', pregas: 10, aperta: 0.6 });
      f.saia(50, 8, 14, { mat: (u, v) => { const a = frente(u), fim = 0.5 + 0.5 * suave(0.08, 0.42, a) - 0.16 * suave(0.42, 0.5, a), b = 0.02 + 0.09 * v; return a < b || v > fim ? null : v > fim - 0.03 ? 'luz' : v > fim - 0.075 || a < b + 0.022 ? 'prata' : 'azul'; }, tipo: 'dobra', pregas: 8, aperta: 1.8, nu: 100, nv: 60 });
      f.tronco(47, 65.6, 0.9, { mat: (u, v) => { const a = frente(u), g = 0.09 * (1 - v); return a < g ? 'bruma' : a < g + 0.025 ? 'prata' : 'azul'; } });
      f.cinto(49.2, 3, { mat: 'noite', folga: 1.5 }); f.enfeite(0, 49.2, 1.9, 1.9, 0.9, 1.9, { mat: 'luz', tipo: 'metal' });
      // capinha de um ombro a outro, em pétalas
      f.manto(54, 14.2, { mat: (u, v) => { const fim = 0.7 + 0.3 * Math.abs(Math.cos(u * TAU * 2)); return frente(u) < 0.045 || v > fim ? null : v > fim - 0.07 ? 'prata' : 'noite'; }, pregas: 4, nu: 80 });
      f.tronco(63.8, 68.6, 1.1, { mat: (u, v) => (v < 0.25 ? 'prata' : 'noite'), nv: 10 });
      f.enfeite(0, 62.8, 2.1, 2.5, 1.1, 3, { mat: 'luz', tipo: 'metal' }); f.enfeite(0, 62.8, 2.9, 3.3, 0.6, 2.6, { mat: 'prata', tipo: 'metal' });
      // bolsinha de cristais: dela sai a luz do teleporte
      f.enfeite(-0.23, 42, 2.4, 3, 1.7, 5, { mat: 'noite' }); f.enfeite(-0.23, 45, 1.5, 1.7, 1.2, 5.2, { mat: 'luz', tipo: 'metal' });
    },
    cabelo(f) {
      // franja repartida, mechas longas na frente e coque alto preso por uma travessa em arco com três cristais
      f.touca((x) => (Math.abs(x) < 0.2 ? 5.5 : Math.abs(x) < 0.28 ? -3 : -8), 1.07);
      for (let i = 0; i < 12; i++) { const x = 0.23 + i * 0.049; f.mecha({ fi: x, ate: -6.4, larg: 3.3, volume: 1.11, abre: -1, torce: (0.5 - x) * 0.3, tom: i % 2 ? 0.08 : 0 }); }
      for (const s of [1, -1]) for (const [fi, ate, larg, abre, torce] of [[0.235, -21, 2.7, 1.2, -0.03], [0.18, -4, 2.8, 1.8, 0.03], [0.11, 0.8, 3.1, 1.4, 0.045], [0.04, 2.6, 2.9, 1, 0.05]]) f.mecha({ fi: fi * s, ate, larg, volume: 1.13, abre, torce: torce * s });
      f.bola(f.Mc, 0, 96.6, -7, 6.4, 5.4, 6, { mat: 'cabelo', tipo: 'cabelo' }); f.bola(f.Mc, 1.6, 99.6, -8, 4, 3.4, 4, { mat: 'cabelo', tipo: 'cabelo', semente: 2, tom: 0.1 });
      const arco = (a, r = 12.4) => [Math.sin(a) * r, 92.4 - M.cranio + Math.cos(a) * r, -7.6]; // encostado no coque
      const p = [-1.75, -0.9, 0, 0.9, 1.75].map((a) => { const [x, y, z] = arco(a); return V(x, y + M.cranio, z).applyMatrix4(f.Mc); });
      f.cano(p, () => 1.15, { mat: 'prata', tipo: 'metal', nv: 30, nu: 10 });
      for (const a of [-0.8, 0, 0.8]) { const [x, y, z] = arco(a, 13); f.bola(f.Mc, x, y + M.cranio, z, a ? 1.7 : 2.2, a ? 2.1 : 2.8, 1.7, { mat: 'luz', tipo: 'metal' }); }
    },
  },
];
