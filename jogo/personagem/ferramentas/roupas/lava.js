// Roupas da lava (Cinzal): ferro claro o bastante para aparecer no chão escuro, cobre, ferrugem, couro grosso e brasa.
import { V, TAU, suave } from '../malha.js';
import { M } from '../figura.js';
import { frente, faixaNaTesta, mestria, ombreiraDeMestre } from '../personagens.js';
import { perna, ombreira, luva, oculos, mascara, veu, joia, zigue } from './pecas.js';

const FERRO = ['#29262c', '#4b4851', '#6d6974', '#8d8993', '#aeaab0', '#e2dad0'];
const COR = {
  ferro: FERRO, cobre: '#c98350', ferrugem: '#a9573a', cinza: '#a59d9d', cinzaClaro: '#cdc3b8', grafite: '#6f6871', couro: '#8a5a40', couroClaro: '#b5835a', sola: '#4a3a38', bota: '#6b4c40', pano: '#dccbb0',
  luz: ['#a8401c', '#d8622a', '#ee8436', '#f9a848', '#fdce70', '#fff4c4'], // brasa: não perde a cor como os panos
};
const { luz: _, ...SEM_BRASA } = COR; // a mulher do teleporte guarda a luz azul dela
// rachadura acesa que desce em zigue-zague pelo metal, no ângulo u0
const fenda = (u, v, u0, larg = 0.012, n = 3) => Math.abs((((u - u0 + 0.5) % 1) + 1) % 1 - 0.5 - 0.022 * (Math.abs(((v * n) % 1) - 0.5) * 4 - 1)) < larg;
const botaDeFerro = (f, i, alto = 0.62) => f.bota(i, { mat: 'ferro', sola: 'sola', punho: 'cobre', alto, folga: 1.2, tipo: 'metal', tom: -0.15, listra: 'grafite' });
const joelheira = (f, i) => { const p = f.pernas[i], j = p.j.clone().addScaledVector(p.frente, 0.5); f.cano([j.clone().setY(p.j.y + 2.8), j.clone().setY(p.j.y - 2.8)], () => 4.9, { ref: p.frente, mat: 'cobre', tipo: 'metal', e0: 0.5, e1: 0.5, nv: 8 }); };
const queimada = (u) => 0.92 + 0.08 * Math.sin(u * 61) * Math.sin(u * 23); // barra roída pela fagulha

export default {
  // Placas inteiras e elmo de crista acesa com protetor de nuca
  guarda: {
    cobre: 'capuz', cores: COR,
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'grafite', 'ferro', 0.5); joelheira(f, i); botaDeFerro(f, i, 0.7);
        f.braco(i, 0.7, { mat: (u, v) => (Math.floor(v * 20) % 2 ? 'grafite' : 'cinza') }); luva(f, i, { mat: 'ferro', punho: 'cobre', tipo: 'metal' });
        ombreira(f, i, { r: 6.2, laminas: 3 });
      }
      f.saia(48, 27, 10.4, { mat: (u, v) => (v > 0.92 ? 'cobre' : 'ferrugem'), tipo: 'dobra', aperta: 1.6 });
      // saiote de lâminas
      f.saia(48.4, 32, 11.4, { mat: (u, v) => ((u * 10 + 0.5) % 1 < 0.1 ? null : (v * 3) % 1 > 0.8 ? 'cobre' : 'ferro'), tipo: 'metal', aperta: 2.6, nu: 100 });
      f.tronco(47, 65.6, 1.5, { mat: (u, v) => (frente(u) < 0.2 && (fenda(u, v, 0.055) || fenda(u, v, -0.075)) && v > 0.18 && v < 0.75 ? 'luz' : v < 0.08 || Math.abs(v - 0.8) < 0.03 ? 'cobre' : 'ferro'), tipo: 'metal', nu: 160, nv: 48 });
      f.cinto(48.4, 3.4, { mat: 'couro', folga: 2.4 }); joia(f, 0, 48.4, 2.3, 2.7, 'cobre');
      f.tronco(63.4, 69, 2.6, { mat: (u, v) => (v < 0.2 ? 'cobre' : 'ferro'), tipo: 'metal', nv: 10 });
    },
    chapeu(f) {
      f.chapeu([[0, 15.6, 1.4, -2.4], [0.2, 14.6, 3.2, -1], [0.3, 14.2, 5], [0.55, 13.6, 10], [0.75, 10.6, 14.4], [0.9, 5.6, 16.8], [1, 0.1, 17.4]], { mat: (u, v) => (v < 0.05 || (v > 0.24 && v < 0.33) ? 'cobre' : 'ferro'), tipo: 'metal', inclina: -0.12 });
      veu(f, { mat: (u, v) => ((v * 3) % 1 > 0.78 ? 'cobre' : 'ferro'), de: 2, ate: -15, abre: 0.8, folga: 1.6, barra: 2, tipo: 'metal' }); // protetor de nuca em lâminas
      const c = [[12.6, 14.2], [17.6, 8], [19.6, 0], [17.4, -8.6], [11, -14.6]].map(([y, z]) => V(0, M.cranio + y + 0.6, z - 0.6).applyMatrix4(f.Mc)); // crista
      f.cano(c, (x) => [1.7, 1.2 + 2.6 * Math.sin(x * Math.PI)], { ref: V(1, 0, 0), mat: 'luz', tipo: 'metal', nv: 24, nu: 12, e0: 0.1, e1: 0.1 });
      f.cano(c, (x) => [2.4, 0.6 + 1.5 * Math.sin(x * Math.PI)], { ref: V(1, 0, 0), mat: 'cobre', tipo: 'metal', nv: 24, nu: 12, e0: 0.1, e1: 0.1 });
    },
  },
  // Cabelo à mostra, gola alta de ferro atrás da cabeça, uma ombreira enorme e capa curta de placas
  cavaleiro: {
    cores: COR,
    vestir(f) {
      f.capa({ mat: (u, v) => (v > queimada(u) ? null : v > 0.86 ? 'luz' : v > 0.8 ? 'cobre' : 'ferrugem'), comprimento: 40, barra: 14 });
      for (const i of [0, 1]) {
        perna(f, i, 'grafite', 'ferrugem', 0.5); joelheira(f, i); botaDeFerro(f, i, 0.74);
        f.braco(i, 0.6, { mat: 'grafite' }); luva(f, i, { mat: 'ferro', punho: 'cobre', tipo: 'metal' });
      }
      ombreira(f, 1, { r: 5 }); ombreira(f, 0, { r: 8, laminas: 3, borda: 'luz' });
      f.saia(48.4, 24, 11, { mat: (u, v) => { const a = frente(u); return a > 0.15 ? null : a > 0.125 || v > 0.92 ? 'cobre' : 'ferrugem'; }, tipo: 'dobra', aperta: 3 });
      f.saia(48, 36, 11, { mat: (u, v) => { const a = frente(u); return a < 0.13 || a > 0.35 ? null : v > 0.86 || Math.abs(v - 0.5) < 0.06 ? 'cobre' : 'ferro'; }, tipo: 'metal', aperta: 2.6 });
      f.tronco(47.4, 65.6, 1.4, { mat: (u, v) => (frente(u) < 0.016 && v > 0.15 && v < 0.7 ? 'luz' : Math.abs(frente(u) - 0.19 + v * 0.16) < 0.016 || v < 0.06 ? 'cobre' : 'ferro'), tipo: 'metal', nu: 100 });
      f.cinto(48.2, 3, { mat: 'couro', folga: 2.2 }); joia(f, 0, 48.2, 2.2, 2.6, 'luz');
      f.tronco(63.6, 68, 2.2, { mat: 'cobre', tipo: 'metal', nv: 8 });
      f.tronco(62.6, 75.5, 8.6, { mat: (u, v) => { const a = frente(u); return a < 0.19 ? null : v < 0.12 || a < 0.21 ? 'cobre' : 'ferro'; }, tipo: 'metal', reto: 1, nv: 16, nu: 80 }); // gola alta, aberta na frente
    },
  },
  // Avental de couro com frascos de brasa e chapéu largo de cobre contra cinza que cai
  comerciante: {
    cobre: 'capuz', cores: { ...COR, camisa: COR.cinzaClaro, calca: '#7d7470', lenco: '#dc9550' },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'calca', 'couro', 0.56, 1.2); f.bota(i, { mat: 'bota', sola: 'sola', punho: 'cobre', alto: 0.5, folga: 1.4 });
        f.braco(i, 1.1, { mat: 'camisa', v1: 0.74, boca: 0.3 }); luva(f, i, { mat: 'couro', punho: 'couroClaro' });
      }
      f.tronco(38, 66.4, 0.5, { mat: 'camisa' });
      f.saia(47, 31, 12, { mat: (u, v) => (frente(u) < 0.12 ? null : v > 0.88 ? 'cobre' : 'ferrugem'), tipo: 'dobra', aperta: 2 });
      f.tronco(45, 65, 1.1, { mat: (u, v) => (frente(u) < 0.14 ? null : frente(u) < 0.16 ? 'cobre' : 'ferrugem') });
      f.saia(47.4, 21, 12.4, { mat: (u, v) => { const a = frente(u); return a > 0.17 ? null : a > 0.15 || v > 0.93 ? 'couroClaro' : zigue(u + 0.5, v, 22, 0.8, 0.9) ? 'luz' : 'couro'; }, tipo: 'pano', aperta: 3.2 });
      f.tronco(46, 60, 1.6, { mat: (u, v) => { const a = frente(u); return a > 0.13 ? null : a > 0.115 || v < 0.08 ? 'couroClaro' : 'couro'; }, tipo: 'couro' });
      f.cinto(47.4, 3.2, { mat: 'couroClaro', folga: 2.2 }); joia(f, 0, 47.4, 1.8, 2.6, 'cobre');
      for (const u of [-0.14, 0.13, 0.22]) { f.enfeite(u, 42.4, 1.7, 2.9, 1.4, 4.4, { mat: 'luz', tipo: 'metal' }); f.enfeite(u, 45.4, 1.3, 1.1, 1.1, 4.4, { mat: 'cobre', tipo: 'metal' }); }
      f.enfeite(0.3, 40, 4, 4.6, 2.3, 4.6, { mat: 'couro', tipo: 'couro' });
      f.tronco(62.4, 68, 2.6, { mat: 'lenco', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 10 }); f.enfeite(0.08, 59.4, 1.8, 4, 1, 2.8, { mat: 'lenco' });
    },
    chapeu(f) {
      f.chapeu([[0, 21, 0.6], [0.06, 21.2, 1.4], [0.35, 16, 5.4], [0.45, 13.4, 7.4], [0.6, 12.4, 12], [0.8, 8.4, 15], [1, 0.1, 15.8]], { mat: (u, v) => (v < 0.09 ? 'ferro' : v > 0.42 && v < 0.52 ? 'couro' : (u * 8 + 0.06) % 1 < 0.1 && v < 0.42 ? 'ferro' : 'cobre'), tipo: 'metal', inclina: -0.17, nu: 96 });
    },
  },
  // Vestido cinza, corpete de cobre, avental curto de couro, lenço na cabeça e máscara no pescoço
  moradora: {
    cobre: 'capuz', cores: { ...COR, vestido: '#b3a6a2', lenco: COR.ferrugem },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.2, { mat: 'couro' }); f.bota(i, { mat: 'bota', sola: 'sola', punho: 'cobre', alto: 0.5, folga: 0.9 });
        f.braco(i, 0.9, { mat: 'vestido', v1: 0.6, boca: 0.5 }); luva(f, i, { mat: 'couro', punho: 'couroClaro', de: 0.5 });
      }
      f.tronco(44, 65.6, 0.5, { mat: 'vestido' });
      f.saia(50, 12, 14.4, { mat: (u, v) => (v > 0.94 ? 'cobre' : v > 0.84 && v < 0.88 ? 'luz' : v > 0.88 ? 'ferrugem' : 'vestido'), tipo: 'dobra', pregas: 8, aperta: 1.2 });
      f.saia(49.8, 25, 13.6, { mat: (u, v) => { const a = frente(u), l = 0.17 - 0.1 * suave(0.7, 1, v); return a > l ? null : a > l - 0.02 || v > 0.94 ? 'couroClaro' : 'couro'; }, tipo: 'pano', aperta: 2.2, nu: 90 });
      f.tronco(48, 59.6, 1.1, { mat: (u, v) => (frente(u) < 0.03 ? (Math.floor(v * 8) % 2 ? 'couro' : 'ferro') : v < 0.12 || v > 0.88 || Math.abs(frente(u) - 0.14) < 0.012 ? 'ferro' : 'cobre'), tipo: 'metal', nu: 90 });
      f.cinto(48.8, 2.4, { mat: 'couroClaro', folga: 2 }); f.enfeite(-0.22, 43.4, 2.4, 2.9, 1.6, 3.6, { mat: 'couro', tipo: 'couro' });
      f.manto(58.6, 13.4, { mat: (u, v) => (v > 0.86 ? 'cobre' : 'lenco'), pregas: 7 }); mascara(f, { y: 60.4, folga: 4.4 });
    },
    chapeu(f) {
      f.touca((x) => (Math.abs(x) < 0.2 ? 6.4 : Math.abs(x) < 0.28 ? 0.5 : -6), 1.25, { mat: (u, v) => (v > 0.9 ? 'cobre' : 'lenco'), tipo: 'dobra', tom: 0.06, pico: 2 });
      f.bola(f.Mc, 0, 74.6, -13, 2.6, 2.2, 2, { mat: 'lenco' }); for (const s of [1, -1]) f.fio([1.4 * s, -7, -13.4], [5 * s, -11, -15.6], [6.4 * s, -19, -14.6], 2.4, { mat: 'lenco', tipo: 'dobra', solta: 1.6 }); // nó e pontas
    },
  },
  // Mestre das forjas: óculos na careca, bata comprida, gola redonda de ferro e lampião de brasa
  sabio: {
    cobre: '', cores: { ...COR, bata: '#8f8488', sobre: COR.ferrugem },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'bata', 'sobre', 0.6, 0.2); f.bota(i, { mat: 'bota', sola: 'sola', alto: 0.3, folga: 0.8 });
        f.braco(i, 1, { mat: (u, v) => (v > 0.9 ? 'cobre' : 'bata'), v1: 0.72, boca: 2.2 }); luva(f, i, { mat: 'couro', punho: 'cobre', de: 0.7, folga: 0.7 });
      }
      f.tronco(44, 66.5, 0.9, { mat: 'bata' });
      f.saia(49, 7, 13.6, { mat: (u, v) => (v > 0.95 ? 'cobre' : v > 0.84 && v < 0.89 ? 'luz' : 'bata'), tipo: 'dobra', pregas: 9, aperta: 1.4 });
      // casulo de couro grosso com chapas na frente
      f.saia(49.4, 13, 14, { mat: (u, v) => { const a = frente(u); return a > 0.13 ? null : a > 0.11 || v > 0.95 ? 'cobre' : (v * 6) % 1 > 0.72 && a < 0.09 ? 'ferro' : 'sobre'; }, tipo: 'pano', aperta: 2.6, nu: 90, nv: 48 });
      f.cinto(48.6, 4, { mat: 'couro', folga: 1.9 }); joia(f, 0, 48.6, 2.2, 2.6, 'cobre');
      f.manto(57, 15, { mat: (u, v) => (v > 0.86 || v < 0.2 ? 'cobre' : (u * 12) % 1 < 0.08 ? 'grafite' : 'ferro'), tipo: 'metal', pregas: 1, nu: 96, largo: 1.06 });
      f.enfeite(-0.22, 41, 2.8, 3.6, 2.2, 5.4, { mat: 'luz', tipo: 'metal' }); for (const y of [37.4, 44.8]) f.enfeite(-0.22, y, 3.1, 1.1, 2.6, 5.4, { mat: 'ferro', tipo: 'metal' }); // lampião
    },
    chapeu: (f) => oculos(f, { y: 6.6, R: 13.4 }),
  },
  // Óculos na testa, manto curto de barra queimada, uma ombreira e calça de couro com joelheiras
  cacadora: {
    cobre: '', cores: { ...COR, pena: '#e08a3c', manto: '#a9573a', camisa: COR.cinzaClaro },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'couro', 'couro', 0, 0.3); joelheira(f, i); f.bota(i, { mat: 'bota', sola: 'sola', punho: 'couroClaro', alto: 0.7, folga: 0.9, laco: 'couroClaro' });
        f.braco(i, 0.5, { mat: 'camisa' }); luva(f, i, { mat: 'couro', punho: 'cobre', g: 0.9 });
      }
      f.tronco(47, 66, 0.4, { mat: 'camisa' });
      f.saia(49, 33, 10.6, { mat: (u, v) => (frente(u) > 0.05 && frente(u) < 0.09 ? null : v > 0.88 ? 'cobre' : 'grafite'), tipo: 'pano', aperta: 1.8 });
      f.tronco(47.5, 61, 1.1, { mat: (u, v) => (v < 0.1 || Math.abs(v - 0.55) < 0.05 ? 'cobre' : Math.abs(frente(u) - 0.1) < 0.012 ? 'couroClaro' : 'couro'), tipo: 'couro' });
      f.cinto(48, 2.8, { mat: 'couroClaro', folga: 2, cai: -1 }); f.enfeite(0.2, 42.6, 1.4, 4, 1.2, 4, { mat: 'ferro', tipo: 'metal' }); f.enfeite(-0.2, 43.4, 2.2, 2.7, 1.6, 3.8, { mat: 'couro', tipo: 'couro' });
      ombreira(f, 1, { r: 5.4, laminas: 2 });
      f.manto(47, 14.6, { mat: (u, v) => { const x = (u + 0.06) % 1, fim = 0.86 + 0.14 * Math.abs(Math.sin(u * 40)); return x > 0.6 || v > fim ? null : v > fim - 0.07 ? 'luz' : 'manto'; }, pregas: 7, largo: 1.08, nu: 90 });
      f.tronco(61.6, 69.4, 3.8, { mat: 'manto', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 12 });
      const A = (x, y, z) => f.noTronco(x, y, z); // aljava de cobre
      f.cano([A(-6, 47, -8.8), A(4.6, 66, -10)], () => 3, { mat: (u, v) => (v < 0.14 || v > 0.84 ? 'ferro' : 'cobre'), tipo: 'metal', e0: 0.12, nv: 14 });
      for (const [x, z] of [[4.8, -12.2], [7.4, -10.2], [9.6, -11.8]]) f.cano([A(x - 0.6, 65, z), A(x + 4.5, 75.5, z)], () => 1.25, { mat: (u, v) => (v > 0.4 ? 'pena' : 'pano'), nv: 6, nu: 8, e1: 0.3 });
    },
    chapeu: (f) => oculos(f, { y: 6.8, R: 14.6 }),
  },
  // Ajudante de forja: jardineira, luvas e botas maiores que ela, óculos no cabelo
  aprendiz: {
    cobre: '', cores: { ...COR, macacao: '#c07a48', camisa: COR.cinzaClaro, lenco: '#a9573a' },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 1.5, { mat: 'macacao', solta: 0.7, v1: 0.72 }); f.bota(i, { mat: 'bota', sola: 'sola', punho: 'ferro', alto: 0.55, folga: 2.4 });
        f.braco(i, 1, { mat: 'camisa', v1: 0.6, boca: 0.4 }); luva(f, i, { mat: 'couro', punho: 'couroClaro', de: 0.56, folga: 1.9, g: 1.3 });
      }
      f.tronco(46, 66, 0.5, { mat: 'camisa' }); f.saia(48.5, 34, 9.6, { mat: 'macacao', tipo: 'dobra', aperta: 0.6 });
      f.tronco(47, 66, 1.2, { mat: (u, v) => { const a = frente(u), alca = Math.abs(a - 0.1) < 0.026 || Math.abs(a - 0.4) < 0.026; return v > 0.42 && a < 0.14 ? 'macacao' : v > 0.7 ? 'macacao' : alca ? 'couroClaro' : null; }, nu: 90 });
      for (const u of [0.1, -0.1]) joia(f, u, 58, 1.2, 1.9, 'cobre');
      f.enfeite(0, 53.4, 3, 2.4, 0.8, 1.6, { mat: 'couro', tipo: 'couro' }); f.enfeite(0.03, 55.6, 0.7, 2, 0.6, 2.4, { mat: 'ferro', tipo: 'metal' }); // bolso com ferramenta
      f.cinto(47.8, 2.8, { mat: 'couro', folga: 1.8 }); joia(f, 0, 47.8, 1.6, 2.2, 'cobre'); f.enfeite(-0.25, 43, 3, 3.6, 1.9, 4.2, { mat: 'couro', tipo: 'couro' });
      f.tronco(62.8, 67.8, 2.2, { mat: 'lenco', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 10 }); f.enfeite(0, 60.6, 2.4, 2.8, 1, 2.2, { mat: 'lenco' });
    },
    chapeu: (f) => oculos(f, { y: 8, R: 15.2 }),
  },
  // Ferreiro da lava: ombreiras de placa enormes, peitoral de correias, manoplas e avental até o chão
  barbaro: {
    cobre: '', chapeu: faixaNaTesta, cores: { ...COR, faixa: COR.cobre },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'grafite', 'couro', 0.55); botaDeFerro(f, i, 0.66);
        f.braco(i, 0.2, { mat: 'pele', tipo: 'pele' }); luva(f, i, { mat: 'ferro', punho: 'luz', tipo: 'metal', de: 0.52, folga: 1.7, g: 1.35 });
        ombreira(f, i, { r: 8.6, laminas: 3 });
      }
      f.tronco(46, 66, 0.2, { mat: 'pele', tipo: 'pele' });
      f.saia(48, 32, 11, { mat: (u, v) => (v > 0.88 ? 'cobre' : 'grafite'), tipo: 'pano', aperta: 1.4 });
      f.saia(48.4, 13, 12, { mat: (u, v) => { const a = frente(u); return a > 0.17 ? null : a > 0.15 ? 'couroClaro' : v > 0.95 ? 'luz' : v > 0.9 ? 'ferro' : 'couro'; }, tipo: 'pano', aperta: 3, nu: 90 });
      f.tronco(50, 63.6, 1.4, { mat: (u, v) => { const a = frente(u); return a < 0.17 ? (v < 0.1 || v > 0.9 || a > 0.15 ? 'cobre' : fenda(u, v, 0, 0.014) ? 'luz' : 'ferro') : Math.abs(v - 0.35) < 0.1 || Math.abs(v - 0.8) < 0.1 ? 'couro' : null; }, tipo: 'metal', nu: 160, nv: 40 });
      f.cinto(48, 4.6, { mat: 'couro', folga: 2.4 }); joia(f, 0, 48, 3, 3.2, 'cobre'); joia(f, 0, 48, 1.6, 4, 'luz');
      f.enfeite(0.22, 41.6, 1.3, 5.4, 1.2, 4.8, { mat: 'couroClaro', tipo: 'couro' }); f.enfeite(0.22, 46.4, 3.4, 2, 1.9, 5, { mat: 'ferro', tipo: 'metal' }); // martelo no cinto
      f.tronco(63, 68, 3, { mat: 'cobre', tipo: 'metal', nv: 10 });
    },
  },
  // Capuz à prova de fagulha, casaco comprido com a barra em brasa, máscara no pescoço e tubo de ar nas costas
  andarilho: {
    cobre: 'capuz', cores: { ...COR, manto: '#8c7f86', forro: COR.ferrugem },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'couro'); f.bota(i, { mat: 'bota', sola: 'sola', punho: 'couroClaro', alto: 0.55, folga: 1.2, laco: 'couroClaro' });
        f.braco(i, 1, { mat: 'manto', v1: 0.8 }); luva(f, i, { mat: 'couro', punho: 'couroClaro' });
      }
      f.tronco(44, 66, 0.8, { mat: 'manto' });
      f.saia(49, 11, 13.6, { mat: (u, v) => { const a = frente(u), fim = queimada(u); return a < 0.02 + 0.07 * v || v > fim ? null : v > fim - 0.035 ? 'luz' : v > fim - 0.1 ? 'forro' : 'manto'; }, tipo: 'dobra', aperta: 2.4, pregas: 9, nu: 120, nv: 48 });
      f.cinto(48.2, 3, { mat: 'couro', folga: 2 }); joia(f, 0, 48.2, 1.9, 2.4, 'cobre'); f.enfeite(0.13, 43.4, 2.2, 2.8, 1.7, 4, { mat: 'couro', tipo: 'couro' });
      const A = (x, y, z) => f.noTronco(x, y, z); // tubo de ar
      f.cano([A(-5, 48, -11.4), A(-5, 63, -11.4)], () => 4.2, { mat: (u, v) => (v < 0.16 || v > 0.84 || Math.abs(v - 0.5) < 0.06 ? 'ferro' : 'cobre'), tipo: 'metal', e0: 0.25, e1: 0.25, nv: 20 });
      f.cano([A(5, 48, -11.4), A(5, 63, -11.4)], () => 4.2, { mat: (u, v) => (v < 0.16 || v > 0.84 || Math.abs(v - 0.5) < 0.06 ? 'ferro' : 'cobre'), tipo: 'metal', e0: 0.25, e1: 0.25, nv: 20 });
      f.manto(54, 14.6, { mat: (u, v) => (frente(u) > 0.4 ? null : v > 0.88 ? 'cobre' : 'forro'), tipo: 'couro', pregas: 6, largo: 1.05 });
      f.tronco(62, 69, 3.4, { mat: 'forro', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 12 }); mascara(f, { y: 60.4, folga: 5 });
    },
    chapeu(f) {
      f.touca((x) => 6.6 - 22 * Math.min(1, Math.max(0, (Math.abs(x) - 0.15) / 0.1)) ** 1.5, 1.27, { mat: (u, v) => (v > 0.95 ? 'cobre' : v > 0.88 ? 'forro' : 'manto'), tipo: 'dobra', tom: 0.06, pico: 2 });
    },
  },
  // Coroa de labaredas em cobre, ombros em ponta e vestido que acende de baixo para cima
  maga: {
    cobre: '', cores: { ...COR, vestido: '#8f4438', carvao: '#7b7078' },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'carvao', 'vestido', 0.6, 0.2); f.bota(i, { mat: 'bota', sola: 'sola', punho: 'cobre', alto: 0.42, folga: 0.6 });
        f.braco(i, 0.5, { mat: (u, v) => (v > 0.9 ? 'cobre' : 'vestido'), v1: 0.7 }); luva(f, i, { mat: 'carvao', punho: 'cobre', g: 0.8, folga: 0.6, tipo: 'metal' });
        const b = f.bracos[i], d = b.e.clone().sub(b.o).normalize(); // ombro em ponta
        f.cano([b.o.clone().addScaledVector(d, 4), b.o.clone().addScaledVector(d, -1), b.o.clone().add(V(b.s * 8.5, 5.5, 0))], (x) => 4.8 * Math.max(0.05, 1 - x ** 2.2), { ref: b.frente, mat: (u, v) => (v < 0.14 ? 'cobre' : 'ferro'), tipo: 'metal', nv: 16 });
      }
      f.tronco(46, 65.6, 0.6, { mat: 'vestido' });
      // barra em língua de fogo: brasa, ferrugem e pano
      f.saia(50, 9, 14, { mat: (u, v) => { const l = 0.1 * Math.abs(((u * 11) % 1) - 0.5) * 2; return v > 0.95 - l * 0.4 ? 'luz' : v > 0.83 - l ? 'ferrugem' : 'vestido'; }, tipo: 'dobra', pregas: 9, aperta: 1.1, nu: 110, nv: 60 });
      f.saia(49.6, 20, 14, { mat: (u, v) => { const a = frente(u); return a < 0.14 + 0.05 * v || v > 0.55 + 0.45 * Math.abs(Math.cos(u * TAU * 3.5)) ? null : a < 0.165 + 0.05 * v ? 'cobre' : 'carvao'; }, tipo: 'metal', aperta: 2.2, nu: 110 }); // pétalas de escória
      f.tronco(48, 60, 1.1, { mat: (u, v) => (frente(u) < 0.024 ? 'luz' : v < 0.12 || Math.abs(frente(u) - 0.05) < 0.02 ? 'cobre' : 'ferro'), tipo: 'metal', nu: 90 });
      f.cinto(48.8, 2.4, { mat: 'cobre', folga: 1.7, tipo: 'metal' }); joia(f, 0, 48.8, 1.9, 2.2, 'luz');
      f.tronco(62.6, 69, 1.7, { mat: (u, v) => (v < 0.2 ? 'cobre' : 'ferro'), tipo: 'metal', nv: 10 }); joia(f, 0, 63.4, 1.7, 2.6, 'luz');
    },
    chapeu(f) {
      f.chapeu([[0, 14, 4.6], [0.3, 15.4, 5], [0.7, 15.6, 7.8], [1, 14.2, 8.4]], { mat: 'cobre', tipo: 'metal', inclina: -0.16 });
      for (const [a, h] of [[0, 15], [0.13, 11], [-0.13, 11], [0.27, 8], [-0.27, 8]]) { const s = Math.sin(a * TAU) * 14.6, c = Math.cos(a * TAU) * 14.6, y = 9.4 + 2.2 * Math.cos(a * TAU); for (const [m, g, k] of [['cobre', 2.7, 1], ['luz', 1.7, 0.7]]) f.fio([s, y - 1.5, c], [s * 1.02 + 0.8, y + h * 0.45 * k, c + (m === 'luz' ? 1.6 : 0)], [s * 0.94, y + h * k, c * 0.9 + (m === 'luz' ? 1 : 0)], g, { mat: m, tipo: 'metal', solta: 0 }); }
      f.bola(f.Mc, 0, 93.4, 15.8, 2.4, 2.6, 1.3, { mat: 'luz', tipo: 'metal' });
    },
  },
  // A travessa em ferro e cobre; casaco cinza com saia de lâminas e a mesma luz azul
  teleporte: {
    cores: { ...SEM_BRASA, casaco: '#5a6f95', noite: '#454f74', prata: COR.cobre, brasa: '#e07c38' },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'noite', 'casaco', 0.5); f.bota(i, { mat: 'ferro', sola: 'sola', punho: 'cobre', alto: 0.7, folga: 0.7, tipo: 'metal', tom: -0.15, listra: 'grafite' });
        f.braco(i, 0.6, { mat: 'casaco' }); luva(f, i, { mat: 'ferro', punho: 'luz', tipo: 'metal', g: 0.85, folga: 0.9 }); ombreira(f, i, { r: 4.9 });
      }
      f.tronco(46, 65.6, 0.8, { mat: 'casaco' });
      f.saia(50, 22, 12.4, { mat: (u, v) => (v > 0.94 ? 'brasa' : v > 0.88 ? 'cobre' : 'casaco'), tipo: 'dobra', pregas: 8, aperta: 1.2 });
      // saia de lâminas compridas, aberta na frente, com ponta acesa
      f.saia(49.6, 12, 14, { mat: (u, v) => { const a = frente(u), x = (u * 9) % 1, fim = 1 - 0.16 * Math.abs(x - 0.5) * 2; return a < 0.1 || x < 0.07 || v > fim ? null : v > fim - 0.05 ? 'luz' : x < 0.17 || x > 0.9 ? 'cobre' : 'ferro'; }, tipo: 'metal', aperta: 3, nu: 144, nv: 60 });
      f.tronco(47.6, 59, 1.3, { mat: (u, v) => (v < 0.13 ? 'cobre' : frente(u) < 0.022 ? 'luz' : 'ferro'), tipo: 'metal', nu: 90 });
      f.cinto(49, 3, { mat: 'couro', folga: 2 }); joia(f, 0, 49, 2, 2.4, 'luz');
      f.tronco(62.4, 69, 2.2, { mat: (u, v) => (v < 0.2 ? 'cobre' : 'noite'), nv: 10 }); joia(f, 0, 62.6, 2.6, 2.6, 'cobre'); joia(f, 0, 62.6, 1.8, 3.4, 'luz');
      f.enfeite(-0.23, 42.4, 2, 3, 1.6, 5.4, { mat: 'luz', tipo: 'metal' }); f.enfeite(-0.23, 45.6, 1.6, 1.1, 1.4, 5.4, { mat: 'ferro', tipo: 'metal' });
    },
  },
  // Couraça e casaco de couro grosso com a barra em brasa
  mestre: {
    cores: { ...COR, casaco: '#7a6672', vinho: '#ab4538', ouro: COR.cobre },
    vestir(f) {
      for (const i of [0, 1]) {
        perna(f, i, 'grafite', 'casaco', 0.5); botaDeFerro(f, i, 0.72);
        f.braco(i, 0.9, { mat: 'casaco', v1: 0.7 }); luva(f, i, { mat: 'couro', punho: 'cobre' });
      }
      f.tronco(44, 65.8, 0.6, { mat: 'grafite' });
      f.saia(49.4, 12, 13.6, { mat: (u, v) => { const a = frente(u), g = 0.03 + 0.08 * v, fim = queimada(u); return a < g || v > fim ? null : v > fim - 0.045 ? 'luz' : a < g + 0.018 ? 'cobre' : a < g + 0.05 || v > fim - 0.12 ? 'vinho' : 'casaco'; }, tipo: 'dobra', aperta: 2.8, pregas: 8, nu: 120, nv: 60 });
      f.tronco(47.6, 65.6, 1.4, { mat: (u, v) => (frente(u) < 0.014 && v > 0.12 && v < 0.85 ? 'luz' : v < 0.07 || Math.abs(frente(u) - 0.2) < 0.012 ? 'cobre' : frente(u) < 0.2 ? 'ferro' : 'casaco'), tipo: 'metal', nu: 120 });
      f.cinto(48.4, 4, { mat: 'couro', folga: 2.2 }); joia(f, 0, 48.4, 2.3, 2.7, 'cobre'); joia(f, 0, 48.4, 1.3, 3.5, 'luz');
      f.tronco(63, 70.4, 3, { mat: (u, v) => { const a = frente(u); return a < 0.1 ? null : v < 0.16 || a < 0.125 ? 'cobre' : 'vinho'; }, nv: 14, nu: 80 });
      ombreiraDeMestre(f, 'ferro', 'luz'); mestria(f, { cinto: 5.2 });
    },
  },
};
