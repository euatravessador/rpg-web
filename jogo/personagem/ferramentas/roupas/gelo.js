// Roupas do gelo (Alvorada Branca): pele, lã e casaco grosso. Branco e azul-claro, com vermelho e ocre para aparecer na neve.
import { V, TAU } from '../malha.js';
import { M } from '../figura.js';
import { frente, mestria, ombreiraDeMestre } from '../personagens.js';
import { perna, luva, capuz, tufos, veu, joia, zigue } from './pecas.js';

const COR = {
  pelo: '#f0e6d6', peloCinza: '#b7b3b6', branco: '#ece9e4', gelo: '#a9cbdc', azul: '#6b9cbc', marinho: '#4a6a90', vermelho: '#bd4a45', vinho: '#8c3a40', ocre: '#d09a48', creme: '#e2d2b2',
  camurca: '#b18a62', couro: '#87603f', bota: '#94704f', sola: '#54423a', prata: '#b4c0ca', cristal: ['#4a88b0', '#74b4d4', '#98d0e6', '#b8e4f0', '#d8f2f8', '#ffffff'],
};
// bota de pele com cano fofo
const botaDePele = (f, i, { mat = 'bota', cano = 'pelo', alto = 0.6 } = {}) => {
  f.bota(i, { mat, sola: 'sola', alto, folga: 1.8, laco: 'couro' });
  const p = f.pernas[i], c = p.t.clone().lerp(p.j, alto), d = p.j.clone().sub(p.t).normalize();
  f.cano([c.clone().addScaledVector(d, 2.4), c.clone().addScaledVector(d, -2.8)], (x, v, u) => 5.4 + 0.5 * Math.sin(u * TAU * 7), { ref: p.frente, mat: cano, tipo: 'cabelo', e0: 0.4, e1: 0.4, nv: 8, nu: 28 });
};
// punho de pele no fim da manga
const punho = (f, i, mat = 'pelo', de = 0.8, r = 1.9) => f.braco(i, r, { mat, tipo: 'cabelo', v0: de, v1: de + 0.13, e0: 0.35, e1: 0.35, nv: 8 });
// luva de lã, dedos juntos
const mitene = (f, i, mat, g = 1) => luva(f, i, { mat, tipo: 'pano', de: 0.84, folga: 0.5, g });
const gola = (f) => f.tronco(61.5, 69.4, 4, { mat: 'pelo', tipo: 'cabelo', e0: 0.5, e1: 0.5, nv: 12 });
// barra de pele em volta de uma saia: mesma saia, só o fim dela, mais gorda
const barra = (f, y1, y0, raio, op, mat = 'pelo', de = 0.9, abre = 0) => f.saia(y1, y0 - 1.4, raio + 1, { ...op, aperta: (op.aperta || 0) + 1, mat: (u, v) => (v < de || frente(u) < abre ? null : mat), tipo: 'cabelo', nv: 40 });
const cachecol = (f, mat, listra, { u = 0.1, comp = 12, folga = 3.4 } = {}) => {
  f.tronco(61.6, 69, folga, { mat: (x, v) => (listra && Math.abs(v - 0.5) < 0.12 ? listra : mat), tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 14 });
  const p = [62.5, 62.5 - comp * 0.5, 62.5 - comp].map((y, k) => { const [a, b] = f.raio(Math.max(47, y)), s = Math.sin(u * TAU), c = Math.cos(u * TAU); return f.noTronco(s * (a + folga + 1), y, c * (b + folga + 0.6 + k * 0.5)); });
  f.cano(p, () => [2.6, 1], { mat: (x, v) => (v > 0.88 || (listra && (v * 4) % 1 > 0.66) ? listra || mat : mat), tipo: 'pano', nv: 24, nu: 12, e1: 0.06 });
};
const losango = (u, v, n, c, h) => Math.abs(((u * n) % 1) - 0.5) * 2 + Math.abs(v - c) / h < 0.8; // bordado

export default {
  // Gorro alto de pele com chapa de prata, casaco comprido e capinha azul
  guarda: {
    cobre: 'capuz', cores: COR,
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'marinho', 'branco', 0.6); botaDePele(f, i);
        f.braco(i, 1.4, { mat: 'branco', v1: 0.84 }); punho(f, i); mitene(f, i, 'marinho');
      }
      f.tronco(46, 66, 1.2, { mat: 'branco' });
      const s = { tipo: 'dobra', aperta: 2.2, pregas: 7 };
      f.saia(49, 16, 13.4, { ...s, mat: (u) => (frente(u) < 0.02 ? 'marinho' : frente(u) < 0.055 ? 'azul' : 'branco') }); barra(f, 49, 16, 13.4, s);
      f.tronco(48, 62, 1.7, { mat: (u, v) => (frente(u) < 0.07 && (v * 5) % 1 < 0.3 ? 'prata' : frente(u) < 0.03 ? 'marinho' : null), tipo: 'metal', nv: 40, nu: 80 }); // alamares
      f.cinto(48.4, 5, { mat: 'vermelho', folga: 2.4, tipo: 'dobra' }); f.cinto(48.4, 1.8, { mat: 'couro', folga: 3 }); joia(f, 0, 48.4, 2.2, 3.4, 'prata');
      f.enfeite(-0.2, 43, 2.3, 2.9, 1.6, 4.8, { mat: 'couro', tipo: 'couro' });
      f.manto(54, 15, { mat: (u, v) => (v > 0.9 ? 'prata' : 'azul'), pregas: 7, largo: 1.08 }); gola(f);
    },
    chapeu(f) {
      f.chapeu([[0, 13, 2.6], [0.1, 15.4, 3.6], [0.35, 16, 7], [0.75, 15.2, 14.6], [0.88, 12.6, 17.4], [1, 0.1, 18.4]], { mat: 'peloCinza', tipo: 'cabelo', inclina: -0.13 });
      f.bola(f.Mc, 0, 93.2, 15.4, 3.6, 4, 1.6, { mat: 'prata', tipo: 'metal' }); f.bola(f.Mc, 0, 93.4, 16.4, 1.7, 2, 1.4, { mat: 'vermelho', tipo: 'metal' });
      for (const s of [1, -1]) f.bola(f.Mc, 12.6 * s, 78.6, -0.6, 2.8, 6, 4.4, { mat: 'peloCinza', tipo: 'cabelo', semente: s });
    },
  },
  // Couraça azulada e capa pesada com gola de pele que passa dos ombros
  cavaleiro: {
    cobre: '', cores: { ...COR, aco: ['#2c3850', '#56708c', '#84a0b8', '#acc4d4', '#d0e0e8', '#fafdfd'] },
    vestir(f) {
      f.capa({ mat: (u, v) => (v > 0.9 ? 'pelo' : v > 0.8 && v < 0.85 ? 'prata' : 'marinho'), comprimento: 50, barra: 16 });
      for (const i of [0, 1]) {
        perna(f, i, 'azul', 'branco', 0.45); botaDePele(f, i, { alto: 0.7 });
        f.braco(i, 1, { mat: 'gelo', v1: 0.7 }); luva(f, i, { mat: 'aco', punho: 'pelo', tipo: 'metal' });
      }
      const s = { tipo: 'dobra', aperta: 2.4 };
      f.saia(48.6, 26, 12, { ...s, mat: (u, v) => (frente(u) > 0.36 ? null : losango(u, v, 16, 0.7, 0.13) ? 'vermelho' : v > 0.52 && v < 0.56 ? 'azul' : 'branco'), nu: 112 }); barra(f, 48.6, 26, 12, s);
      f.tronco(47.6, 65.4, 1.6, { mat: (u, v) => (Math.abs(frente(u) - 0.17 + v * 0.14) < 0.014 || v < 0.07 ? 'prata' : 'aco'), tipo: 'metal', nu: 100 });
      f.enfeite(0, 57, 2.2, 3.2, 0.9, 1.8, { mat: 'cristal', tipo: 'metal' });
      f.cinto(48.2, 3.4, { mat: 'couro', folga: 2.4 }); joia(f, 0, 48.2, 2.2, 2.8, 'prata');
      f.manto(59.6, 15, { mat: 'pelo', tipo: 'cabelo', largo: 1.08 }); tufos(f, { y: 61.4, a: 18, b: 11.4, n: 28, outro: 'peloCinza' });
      joia(f, 0, 62.6, 2, 5, 'prata');
    },
    chapeu(f) {
      f.chapeu([[0, 12.8, 2.6], [0.3, 13.8, 3], [0.7, 13.8, 5.6], [1, 12.8, 6]], { mat: 'marinho', tipo: 'manga', inclina: -0.1 }); // faixa de lã
    },
  },
  // Gorro de abas, casacão ocre de tão grosso que fica redondo e três cachecóis
  comerciante: {
    cobre: 'capuz', cores: COR,
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'marinho', 'ocre', 0.45, 1); botaDePele(f, i, { alto: 0.4 });
        f.braco(i, 2.3, { mat: 'ocre', v1: 0.82 }); punho(f, i, 'pelo', 0.78, 2.8); mitene(f, i, 'vermelho');
      }
      f.tronco(46, 66, 2.6, { mat: 'ocre' });
      const s = { tipo: 'manga', aperta: 2.6 };
      f.saia(50, 26, 13.6, { ...s, mat: (u, v) => (losango(u, v, 14, 0.72, 0.12) ? 'vinho' : 'ocre'), nu: 98 }); barra(f, 50, 26, 13.6, s, 'pelo', 0.86);
      f.tronco(47, 64, 3.1, { mat: (u, v) => (frente(u) < 0.045 ? 'pelo' : null), tipo: 'cabelo', nu: 80 });
      f.cinto(47.6, 3.2, { mat: 'couro', folga: 3.8 }); joia(f, 0, 47.6, 2, 4.4, 'prata');
      f.tronco(44, 65, 3.6, { mat: (u, v) => { const x = (u + 0.5) % 1 - 0.5; return Math.abs(v - 0.42 - x * 2.1) < 0.06 && Math.abs(x) < 0.27 ? 'couro' : null; }, tipo: 'couro', nu: 72, nv: 40 });
      f.enfeite(0.25, 41, 4.4, 4.8, 2.6, 6, { mat: 'couro', tipo: 'couro' }); f.enfeite(0.25, 43, 4.5, 2.6, 2.8, 6.2, { mat: 'camurca', tipo: 'couro' });
      cachecol(f, 'azul', 'branco', { folga: 4.6, u: -0.1, comp: 15 }); f.tronco(64.6, 70, 3.6, { mat: 'vermelho', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 10 });
    },
    chapeu(f) {
      f.chapeu([[0, 12.6, 4], [0.2, 14.6, 5], [0.6, 13.4, 13], [0.82, 9, 16.6], [1, 0.1, 17.6]], { mat: 'camurca', tipo: 'couro', inclina: -0.14 });
      f.chapeu([[0, 12.8, 2.4], [0.2, 16.4, 3], [0.7, 16.6, 8.6], [1, 13.4, 9.6]], { mat: 'pelo', tipo: 'cabelo', inclina: -0.14 });
      for (const s of [1, -1]) { f.bola(f.Mc, 13.4 * s, 76.6, -0.4, 2.8, 8.4, 5.2, { mat: 'pelo', tipo: 'cabelo', semente: s }); f.fio([13.6 * s, -12, 0], [13.8 * s, -16, 1], [13 * s, -20, 1.6], 0.9, { mat: 'couro' }); } // abas soltas
    },
  },
  // Casaco vermelho rodado com bordado branco, xale claro e touca redonda de pele por cima do lenço
  moradora: {
    cobre: 'capuz', cores: COR,
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'branco', 'vermelho', 0.6, 0.4); botaDePele(f, i, { alto: 0.45 });
        f.braco(i, 1.2, { mat: (u, v) => (v > 0.74 && v < 0.8 ? 'branco' : 'vermelho'), v1: 0.84 }); punho(f, i); mitene(f, i, 'branco');
      }
      f.tronco(46, 66, 1, { mat: 'vermelho' });
      const s = { tipo: 'dobra', pregas: 9, aperta: 1.4 };
      f.saia(50, 13, 15, { ...s, mat: (u, v) => (losango(u, v, 18, 0.74, 0.09) || (v > 0.61 && v < 0.635) || (v > 0.845 && v < 0.87) ? 'branco' : frente(u) < 0.02 ? 'ocre' : 'vermelho'), nu: 126, nv: 60 }); barra(f, 50, 13, 15, s);
      f.cinto(49, 3, { mat: 'ocre', folga: 2 });
      f.manto(52, 15, { mat: (u, v) => { const x = Math.abs(((u * 40) % 1) - 0.5); return v > 0.9 && x < 0.2 ? null : v > 0.72 && v < 0.79 ? 'azul' : v > 0.62 && v < 0.66 ? 'vermelho' : 'branco'; }, pregas: 7, largo: 1.14, nu: 120, barra: (u) => -7 * Math.abs(Math.cos(u * TAU)) ** 3 });
      f.tronco(62.6, 68.4, 2, { mat: 'branco', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 10 }); joia(f, 0, 60.6, 2, 5, 'prata');
    },
    chapeu(f) {
      f.touca((x) => 6 - 23 * Math.min(1, Math.max(0, (Math.abs(x) - 0.17) / 0.1)) ** 1.5, 1.24, { mat: 'vermelho', tipo: 'dobra' });
      veu(f, { mat: (u, v) => (v > 0.82 || (v > 0.66 && v < 0.73) ? 'branco' : 'vermelho'), de: 2, ate: -15, abre: 0.78, folga: 0.8 });
      f.chapeu([[0, 12.8, 5], [0.2, 16, 5.6], [0.6, 15.6, 11.6], [0.8, 12.4, 14.6], [1, 0.1, 15.6]], { mat: (u, v) => (v > 0.82 ? 'vermelho' : 'pelo'), tipo: 'cabelo', inclina: -0.2 });
    },
  },
  // Bata branca até o chão, casaco azul de gola larga e gorro em cone com barra de pele
  sabio: {
    cores: { ...COR, livro: '#8c3a40' },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'branco', 'branco', 0.6, 0.2); f.bota(i, { mat: 'bota', sola: 'sola', alto: 0.3, folga: 1 });
        f.braco(i, 1.2, { mat: (u, v) => (v > 0.7 && v < 0.77 ? 'ocre' : 'azul'), v1: 0.9, boca: 2 }); punho(f, i, 'pelo', 0.84, 3.6); mitene(f, i, 'creme', 0.9);
      }
      f.tronco(44, 66.5, 1, { mat: 'branco' }); f.saia(49, 8, 13, { mat: (u, v) => (v > 0.88 && v < 0.92 ? 'ocre' : 'branco'), tipo: 'dobra', aperta: 1 });
      const s = { tipo: 'dobra', pregas: 9, aperta: 2.8 };
      f.saia(50, 9, 15, { ...s, mat: (u, v) => { const a = frente(u), g = 0.075 + 0.03 * v; return a < g ? null : a < g + 0.045 ? 'pelo' : zigue(u, v, 22, 0.76, 0.86) ? 'branco' : 'azul'; }, nu: 110 }); barra(f, 50, 9, 15, s, 'pelo', 0.92, 0.105);
      f.tronco(48, 65.6, 2, { mat: (u, v) => { const a = frente(u); return a < 0.07 ? null : a < 0.12 ? 'pelo' : 'azul'; } });
      f.cinto(48.6, 3.6, { mat: 'vermelho', folga: 3, tipo: 'dobra' });
      f.manto(57, 15.4, { mat: (u, v) => (frente(u) < 0.07 ? null : v > 0.7 ? 'pelo' : 'azul'), tipo: 'cabelo', largo: 1.06 });
      f.enfeite(0.22, 41.6, 3, 3.9, 1.4, 6.6, { mat: 'livro', tipo: 'couro' }); f.enfeite(0.22, 41.6, 0.8, 4, 1.6, 6.7, { mat: 'prata', tipo: 'metal' });
    },
    chapeu(f) {
      f.chapeu([[0, 13, 6], [0.2, 13.4, 8], [0.5, 10, 15], [0.78, 5.6, 21, -2], [0.93, 2.4, 24, -5], [1, 0.1, 24.4, -7]], { mat: (u, v) => (losango(u, v, 9, 0.36, 0.1) ? 'branco' : 'azul'), inclina: -0.14, nu: 90 });
      f.chapeu([[0, 12.8, 4], [0.25, 16.4, 4.6], [0.7, 16.4, 9], [1, 13, 10]], { mat: 'pelo', tipo: 'cabelo', inclina: -0.14 });
      f.bola(f.Mc, 0, 105.6, -9.6, 3, 3, 3, { mat: 'pelo', tipo: 'cabelo' });
    },
  },
  // Parca curta de capuz peludo, calça de camurça amarrada e aljava
  cacadora: {
    cobre: 'capuz', cores: { ...COR, pena: '#bd4a45' },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 1.1, { mat: (u, v) => (Math.abs(((v * 6 + u) % 1) - 0.5) < 0.1 ? 'couro' : 'camurca') }); botaDePele(f, i, { alto: 0.62 });
        f.braco(i, 1.4, { mat: (u, v) => (v > 0.5 && v < 0.6 ? 'vermelho' : v > 0.6 && v < 0.66 ? 'branco' : 'gelo'), v1: 0.84 }); punho(f, i); mitene(f, i, 'camurca');
      }
      f.tronco(46, 66, 1.6, { mat: 'gelo' });
      const s = { tipo: 'manga', aperta: 2.8 };
      f.saia(49.4, 31, 12, { ...s, mat: (u, v) => (v > 0.5 && v < 0.74 ? (losango(u, v, 14, 0.62, 0.13) ? 'branco' : 'vermelho') : 'gelo'), nu: 98 }); barra(f, 49.4, 31, 12, s, 'pelo', 0.84);
      f.cinto(48.6, 2.8, { mat: 'couro', folga: 2.7, cai: -0.8 }); f.enfeite(-0.2, 43.4, 2.2, 2.7, 1.6, 5.4, { mat: 'couro', tipo: 'couro' }); f.enfeite(0.2, 42.6, 1.2, 4.4, 1.1, 5.4, { mat: 'camurca', tipo: 'couro' });
      f.tronco(48, 64, 2, { mat: (u, v) => (frente(u) < 0.02 ? 'couro' : frente(u) < 0.06 && (v * 5) % 1 < 0.25 ? 'creme' : null), nu: 80, nv: 40 });
      f.tronco(61.6, 68.6, 3, { mat: 'gelo', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 12 });
      const A = (x, y, z) => f.noTronco(x, y, z);
      f.cano([A(-6, 46, -9.6), A(4.6, 62, -11)], () => 3, { mat: (u, v) => (v > 0.8 ? 'pelo' : 'camurca'), tipo: 'couro', e0: 0.12, nv: 14 });
      for (const [x, z] of [[4.8, -14.4], [7.4, -12], [9.6, -13.6]]) f.cano([A(x - 1.6, 61, z), A(x + 5, 73, z - 0.6)], () => 1.25, { mat: (u, v) => (v > 0.45 ? 'pena' : 'creme'), nv: 6, nu: 8, e1: 0.3 });
    },
    chapeu(f) { capuz(f, { mat: 'gelo', forro: 'camurca' }); veu(f, { mat: 'gelo', de: 1, ate: -15, abre: 0.8, folga: 1 }); },
  },
  // Bolinha de casaco azul, gorro de pompom e cachecol maior que ela
  aprendiz: {
    cobre: 'chapeu', cores: { ...COR, laco: COR.vermelho },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'camurca', 'azul', 0.38, 1.2); botaDePele(f, i, { alto: 0.5, mat: 'vermelho' });
        f.braco(i, 2.2, { mat: 'azul', v1: 0.84 }); punho(f, i, 'pelo', 0.78, 2.6); mitene(f, i, 'vermelho', 1.1);
      }
      f.tronco(46, 66, 2.4, { mat: (u, v) => (frente(u) < 0.02 ? 'marinho' : 'azul'), tipo: 'manga' });
      const s = { tipo: 'manga', aperta: 2 };
      f.saia(50, 31, 12.4, { ...s, mat: 'azul' }); barra(f, 50, 31, 12.4, s, 'pelo', 0.82);
      for (const y of [58, 53, 47]) f.enfeite(0.03, y, 1.5, 1.2, 0.9, y < 50 ? 4 : 2.8, { mat: 'ocre', tipo: 'couro' }); // botões
      cachecol(f, 'vermelho', 'branco', { folga: 4, comp: 19, u: 0.14 });
    },
    chapeu(f) {
      f.chapeu([[0, 13.4, 7], [0.3, 14.6, 10], [0.65, 11.4, 16.6], [1, 0.1, 19.4]], { mat: (u, v) => (losango(u, v, 10, 0.36, 0.14) ? 'branco' : 'vermelho'), tipo: 'manga', inclina: -0.14, nu: 80 });
      f.chapeu([[0, 12.8, 4], [0.25, 15.6, 4.6], [0.75, 15.6, 8.4], [1, 13, 9.2]], { mat: (u) => ((u * 26) % 1 < 0.3 ? 'creme' : 'branco'), tipo: 'manga', inclina: -0.14, nu: 104 });
      f.bola(f.Mc, 0, 104, -2.4, 4.4, 4.2, 4.4, { mat: 'branco', tipo: 'cabelo' });
    },
  },
  // Pele inteira de urso branco nas costas, com a cabeça de capuz
  barbaro: {
    cobre: 'capuz',
    cores: { ...COR, faixa: COR.pelo, focinho: '#4e4a52' },
    vestir(f) {
      const s = { tipo: 'dobra', aperta: 2 };
      for (const i of [0, 1]) {
        perna(f, i, 'camurca', 'couro', 0.45); botaDePele(f, i, { alto: 0.72 });
        f.braco(i, 1, { mat: 'azul', v1: 0.7 }); f.braco(i, 1.3, { mat: (u, v) => ((v * 4) % 1 > 0.7 ? 'camurca' : 'couro'), tipo: 'couro', v0: 0.62, v1: 1 }); luva(f, i, { mat: 'couro', punho: 'pelo', de: 0.62, g: 1.15 });
      }
      f.tronco(42, 66, 1, { mat: 'azul' });
      f.saia(48.4, 26, 12, { ...s, mat: (u, v) => (losango(u, v, 12, 0.66, 0.13) ? 'branco' : 'azul'), nu: 96 }); barra(f, 48.4, 26, 12, s, 'pelo', 0.88);
      f.saia(48, 21, 12, { mat: (u, v) => { const a = frente(u); return a > 0.11 ? null : a > 0.092 || v > 0.94 ? 'creme' : 'couro'; }, tipo: 'pano', aperta: 3.6, nu: 90 });
      f.cinto(48, 5, { mat: 'vermelho', folga: 2.4, tipo: 'dobra' }); f.cinto(48, 2.2, { mat: 'couro', folga: 3 }); f.enfeite(0, 48, 3, 2.7, 1, 3.4, { mat: 'prata', tipo: 'metal' });
      // pele do urso: lombo comprido atrás, patas cruzadas no peito
      f.manto(25, 17.6, { mat: (u) => (frente(u) < 0.29 ? null : 'pelo'), tipo: 'cabelo', pregas: 5, largo: 0.98, fundo: 1.35 });
      f.manto(58, 14.6, { mat: 'pelo', tipo: 'cabelo', largo: 1.04 }); tufos(f, { y: 60, a: 19, b: 12, n: 28, outro: 'peloCinza' });
    },
    chapeu(f) {
      f.chapeu([[0, 14.6, 4.8], [0.12, 16.4, 5.6], [0.5, 15.6, 11.6], [0.8, 10.4, 15.8], [1, 0.1, 17]], { mat: 'pelo', tipo: 'cabelo', inclina: -0.2 });
      veu(f, { mat: 'pelo', de: 7, ate: -22, abre: 0.72, folga: 4.8, barra: 1, tipo: 'cabelo' });
      f.bola(f.Mc, 0, 91.4, 17, 5.6, 4, 5, { mat: 'pelo', tipo: 'cabelo', tom: 0.1 }); f.bola(f.Mc, 0, 92.8, 21.6, 2.1, 1.5, 1.4, { mat: 'focinho' }); // focinho
      for (const s of [1, -1]) { f.bola(f.Mc, 6.4 * s, 96.4, 13.6, 1.4, 1.6, 1.2, { mat: 'focinho' }); f.bola(f.Mc, 11.4 * s, 98.6, 1.6, 3.8, 3.8, 2.4, { mat: 'pelo', tipo: 'cabelo', semente: s }); f.bola(f.Mc, 11.6 * s, 98.2, 3.4, 2.2, 2.4, 1.4, { mat: 'peloCinza' }); }
    },
  },
  // Parca comprida de caçador do gelo, em ponta arredondada na frente e atrás, com faixas bordadas
  andarilho: {
    cobre: 'capuz', cores: { ...COR, parca: '#c9ae86' },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'marinho', 'parca', 0.5); botaDePele(f, i, { alto: 0.66, mat: 'camurca' });
        f.braco(i, 1.6, { mat: (u, v) => (v > 0.3 && v < 0.38 ? 'vermelho' : v > 0.38 && v < 0.44 ? 'branco' : 'parca'), v1: 0.84 }); punho(f, i, 'peloCinza'); mitene(f, i, 'marinho');
      }
      f.tronco(46, 66, 1.6, { mat: 'parca' });
      const fim = (u) => 0.62 + 0.38 * Math.abs(Math.cos(u * TAU)) ** 1.4; // sobe dos lados
      f.saia(49.6, 15, 14, { mat: (u, v) => { const e = fim(u); return v > e ? null : v > e - 0.09 ? 'peloCinza' : v > e - 0.15 ? 'vermelho' : v > e - 0.21 ? ((u * 30) % 1 < 0.5 ? 'branco' : 'marinho') : 'parca'; }, tipo: 'dobra', aperta: 2.8, nu: 120, nv: 60 });
      f.tronco(56, 62, 2.2, { mat: (u, v) => (v < 0.3 || v > 0.75 ? 'vermelho' : (u * 26) % 1 < 0.5 ? 'branco' : 'marinho'), nu: 104 });
      f.cinto(48.4, 2.6, { mat: 'couro', folga: 2.8 }); f.enfeite(0.12, 43.6, 2.3, 2.9, 1.7, 5.4, { mat: 'couro', tipo: 'couro' });
      // trouxa enrolada nas costas
      const A = (x, y, z) => f.noTronco(x, y, z);
      f.cano([A(-13, 53, -12), A(13, 53, -12)], () => 4.4, { mat: (u, v) => (Math.abs(v - 0.25) < 0.05 || Math.abs(v - 0.75) < 0.05 ? 'couro' : v < 0.07 || v > 0.93 ? 'creme' : 'azul'), tipo: 'dobra', ref: V(0, 1, 0), e0: 0.08, e1: 0.08, nv: 40 });
      f.tronco(61.6, 69, 3.2, { mat: 'parca', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 12 });
    },
    chapeu: (f) => capuz(f, { mat: 'parca', forro: 'vermelho', pelo: 'peloCinza', grosso: 3.5, volume: 1.3, pico: 5 }),
  },
  // Coroa de cristais de gelo, vestido azul que clareia na barra, gola e punhos de pele
  maga: {
    cobre: '', cores: { ...COR, vestido: '#7fb0cc' },
    vestir(f) {
      f.capa({ mat: (u, v) => (v > 0.92 ? 'pelo' : losango(u, v, 6, 0.78, 0.09) ? 'cristal' : 'marinho'), comprimento: 52, barra: 16, nu: 60 });
      for (const i of [0, 1]) {
        perna(f, i, 'branco', 'vestido', 0.6, 0.2); f.bota(i, { mat: 'branco', sola: 'sola', punho: 'pelo', alto: 0.42, folga: 0.8 });
        f.braco(i, 0.9, { mat: 'vestido', v1: 0.88, boca: 3.4 }); punho(f, i, 'pelo', 0.8, 4.4); mitene(f, i, 'branco', 0.85);
      }
      f.tronco(46, 65.6, 0.9, { mat: 'vestido' });
      f.saia(50, 9, 14.6, { mat: (u, v) => { const l = 0.13 * Math.abs(((u * 9) % 1) - 0.5) * 2; return v > 0.95 ? 'cristal' : v > 0.8 - l ? 'branco' : v > 0.62 - l ? 'gelo' : 'vestido'; }, tipo: 'dobra', pregas: 9, aperta: 1.4, nu: 108, nv: 60 });
      f.tronco(48, 60, 1.4, { mat: (u, v) => (frente(u) < 0.03 ? 'branco' : Math.abs(frente(u) - 0.045) < 0.016 || v < 0.1 ? 'prata' : 'marinho'), nu: 90 });
      f.cinto(48.8, 2.6, { mat: 'prata', folga: 2, tipo: 'metal' }); joia(f, 0, 48.8, 2, 2.6, 'cristal');
      f.manto(59.4, 14, { mat: 'pelo', tipo: 'cabelo', largo: 1.04 }); joia(f, 0, 62, 2.1, 4.2, 'cristal');
    },
    chapeu(f) {
      f.chapeu([[0, 14, 4.6], [0.3, 15.4, 5], [0.7, 15.6, 7], [1, 14.2, 7.6]], { mat: 'prata', tipo: 'metal', inclina: -0.16 });
      for (const [a, h] of [[0, 14.6], [0.085, 9], [-0.085, 9], [0.17, 11.6], [-0.17, 11.6], [0.27, 7], [-0.27, 7]]) { // cristais retos
        const s = Math.sin(a * TAU) * 14.6, c = Math.cos(a * TAU) * 14.6, y = M.cranio + 7.6 + 2.2 * Math.cos(a * TAU);
        f.cano([V(s, y - 1, c), V(s * 1.06, y + h, c * 1.02)].map((p) => p.applyMatrix4(f.Mc)), (x) => 2.3 * (x < 0.6 ? 0.8 + x * 0.33 : (1 - x) * 2.45 + 0.02), { mat: 'cristal', tipo: 'metal', nu: 6, nv: 12 });
      }
    },
  },
  // Mesmo arco no cabelo, casaco azul-noite acinturado com pele branca e capinha
  teleporte: {
    cores: { ...COR, casaco: '#5279a8', noite: '#3f588a' },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'noite', 'casaco', 0.6, 0.4); botaDePele(f, i, { alto: 0.5, mat: 'branco' });
        f.braco(i, 0.9, { mat: 'casaco', v1: 0.84 }); punho(f, i, 'pelo', 0.78, 2.4); mitene(f, i, 'branco', 0.9);
      }
      f.tronco(46, 65.6, 1, { mat: 'casaco' });
      const s = { tipo: 'dobra', pregas: 8, aperta: 1.8 };
      f.saia(50, 13, 15, { ...s, mat: (u, v) => { const a = frente(u); return a < 0.03 ? 'branco' : a < 0.05 ? 'prata' : losango(u, v, 16, 0.76, 0.08) ? 'luz' : 'casaco'; }, nu: 112, nv: 60 }); barra(f, 50, 13, 15, s, 'pelo', 0.89);
      f.tronco(48, 62, 1.5, { mat: (u, v) => { const a = frente(u); return a < 0.03 ? 'branco' : a < 0.045 ? 'prata' : null; }, nu: 100 });
      f.cinto(49, 3, { mat: 'noite', folga: 2.2 }); joia(f, 0, 49, 2.1, 2.8, 'luz');
      f.manto(53, 14.8, { mat: (u, v) => (v > 0.8 ? 'pelo' : 'noite'), tipo: 'dobra', pregas: 5, largo: 1.04 }); f.tronco(62.4, 69, 3, { mat: 'pelo', tipo: 'cabelo', e0: 0.5, e1: 0.5, nv: 12 });
      joia(f, 0, 60.6, 2.4, 5, 'prata'); joia(f, 0, 60.6, 1.7, 5.8, 'luz');
    },
    chapeu(f) { for (const s of [1, -1]) f.bola(f.Mc, 13.2 * s, 79.6, -0.8, 2.8, 4.6, 4.4, { mat: 'pelo', tipo: 'cabelo', semente: s }); }, // protetor de orelha
  },
  // Casacão escuro forrado de pele, gola fofa e cachecol vinho
  mestre: {
    cores: { ...COR, casaco: '#525f78', vinho: '#a8413f', ouro: COR.ocre },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'camurca', 'casaco', 0.55); botaDePele(f, i, { alto: 0.6 });
        f.braco(i, 1.4, { mat: (u, v) => (v > 0.7 && v < 0.77 ? 'ocre' : 'casaco'), v1: 0.84 }); punho(f, i); mitene(f, i, 'vinho');
      }
      f.tronco(46, 66, 1.4, { mat: 'casaco' });
      const s = { tipo: 'dobra', aperta: 2.4, pregas: 8 };
      f.saia(49.4, 13, 14, { ...s, mat: (u, v) => { const a = frente(u); return a < 0.03 ? 'pelo' : a < 0.05 ? 'ocre' : losango(u, v, 16, 0.76, 0.08) ? 'ocre' : 'casaco'; }, nu: 112, nv: 60 }); barra(f, 49.4, 13, 14, s);
      f.cinto(48.4, 4.4, { mat: 'vinho', folga: 2.4, tipo: 'dobra' }); f.cinto(48.4, 1.6, { mat: 'couro', folga: 3 }); joia(f, 0, 48.4, 2.1, 3.4, 'prata');
      gola(f); cachecol(f, 'vinho', 'creme', { u: 0, comp: 10, folga: 2.8 });
      ombreiraDeMestre(f, 'prata', 'ocre'); mestria(f, { folga: 2.4, cinto: 6 });
    },
  },
};
