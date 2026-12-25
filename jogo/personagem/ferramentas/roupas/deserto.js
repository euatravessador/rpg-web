// Roupas do deserto (Miragem): areia, branco, turquesa, terracota e latão. Formato em ../trajes.js.
import { V, TAU, lerp, suave } from '../malha.js';
import { M } from '../figura.js';
import { frente } from '../personagens.js';

const AREIA = '#d8bd8c', LINHO = '#efe5cf', TURQUESA = '#4f9c9c', PETROLEO = '#3b7076', TERRACOTA = '#b8664a', TIJOLO = '#8c4a3c', LATAO = '#d0a452', COURO = '#8a5c3e', SOLA = '#5a3d2e';

// Turbante: miolo redondo e duas voltas de pano cruzadas na testa. raio e alto em pontos do corpo.
function turbante(f, { mat, volta = mat, raio = 15, alto = 16, base = 3.4, cruza = 0.2, inclina = -0.13, grosso = 1 }) {
  f.chapeu([[0, 12.4, base], [0.16, raio, base + 2.4], [0.5, raio + 0.4, base + alto * 0.42], [0.8, raio * 0.66, base + alto * 0.86], [1, 0.1, base + alto]], { mat, tipo: 'manga', inclina });
  for (const s of [1, -1]) f.chapeu([[0, 12.6, base - 0.4], [0.3, raio + 0.9 * grosso, base + 0.8], [0.7, raio + 1.3 * grosso, base + 4.6 * grosso], [1, raio - 1.6, base + 6.4 * grosso]], { mat: volta, tipo: 'manga', inclina, tomba: s * cruza, tom: s > 0 ? 0.08 : -0.06 });
}
// Pano preso na cabeça que cai por trás e pelos lados. abre = quanto dá a volta (1 = até a orelha); y em pontos a partir do meio do crânio.
function veu(f, { mat, de = 9, ate = -30, abre = 1, folga = 1.2, barra = 0, ...op }) {
  const an = f.pose.andar ? 1 : 0, fa = (f.pose.fase - 0.125) * TAU, C = V(0, M.cranio, 0);
  return f.m.grade(44, 26, (u, v, r) => {
    const a = Math.PI + (u - 0.5) * Math.PI * 1.12 * abre, y = lerp(de, ate, v), eq = Math.sqrt(Math.max(0.05, 1 - (Math.max(0, y) / 13.4) ** 2)), solto = suave(-6, ate, y);
    const R = 12.6 * eq * 1.08 + folga + barra * solto + 0.7 * solto * Math.sin(u * TAU * 5);
    r.set(Math.sin(a) * R, y, Math.cos(a) * R * 0.98 - an * solto * (2.6 + 1.2 * Math.sin(fa * 2 - v * 3))).add(C); r.x += an * solto * Math.sin(fa);
    const q = r.clone().applyMatrix4(f.Mp); r.applyMatrix4(f.Mc).lerp(q, suave(-8, -20, y)); // em cima segue a cabeça, embaixo as costas
  }, { mat, tipo: 'dobra', ...op });
}
function sandalia(f, i, tira = 'couro') { f.perna(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.7 }); f.bota(i, { mat: 'pele', sola: 'sola', listra: tira, punho: tira, alto: 0.12, folga: -0.3, tipo: 'pele' }); }
// calça larga que junta no tornozelo
// de: onde a perna começa; 0.35 quando há saia por cima. sob e ate: cor da saia e até onde ela cobre a perna, para o
// joelho erguido virar uma dobra do pano e não uma mancha
function larga(f, mat, barra, fim = 0.86, de = 0, sob = mat, ate = 0) {
  for (const i of [0, 1]) f.perna(i, de ? 1.5 : 2.3, { mat: (u, v) => (v > 0.92 ? barra : lerp(de, fim, v) < ate ? sob : mat), v0: de, v1: fim, solta: 1, e0: de && 0.2, e1: 0.08 });
  f.saia(de ? 45.5 : 48, de ? 27 : 33, 9.6, { mat: (u) => (frente(u) > 0.16 && frente(u) < 0.28 ? mat : sob), tipo: 'dobra', aperta: 0.4 });
}
// faixa de pano na cintura com a ponta caída
function faixa(f, mat, { y = 48.4, alt = 4, u = 0.09, comp = 0.055, ate = 27, barra = mat } = {}) {
  f.cinto(y, alt, { mat, folga: 2.2, tipo: 'dobra', cai: 0.8 });
  f.saia(y, ate, 12, { mat: (x, v) => (Math.abs(((x - u + 0.5) % 1 + 1) % 1 - 0.5) > comp ? null : v > 0.9 ? barra : mat), tipo: 'dobra', aperta: 3.4 });
  f.enfeite(u, y, 2, 2.3, 1.2, 2.8, { mat });
}
const joia = (f, u, y, r, folga, mat = 'latao') => f.enfeite(u, y, r, r, 0.8, folga, { mat, tipo: 'metal' });
const pulseira = (f, i, v0, v1, mat = 'latao') => f.braco(i, 0.7, { mat, tipo: 'metal', v0, v1, nv: 5 });
const zigue = (u, v, n, v0, v1) => v > v0 && v < v1 && Math.abs(((u * n) % 1) - 0.5) * 2 > (v - v0) / (v1 - v0); // triângulos bordados

export default {
  // Couraça de escamas, capa clara e turbante em volta de um elmo de ponta
  guarda: {
    coberto: true,
    cores: { linho: LINHO, turquesa: TURQUESA, petroleo: PETROLEO, latao: LATAO, aco: '#b98d50', malha: '#86602f', calca: AREIA, couro: COURO, sola: SOLA, elmo: '#c3b189' },
    vestir(f) {
      f.capa({ mat: (u, v) => (v > 0.95 ? 'latao' : v > 0.87 && v < 0.91 ? 'turquesa' : 'linho'), comprimento: 46, barra: 14 });
      larga(f, 'calca', 'couro', 0.7, 0.35, 'aco', 0.45);
      for (const i of [0, 1]) {
        f.bota(i, { mat: 'couro', sola: 'sola', punho: 'latao', alto: 0.5, folga: 0.9, laco: 'latao' });
        f.braco(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.3 });
        f.braco(i, 1, { mat: (u, v) => (v > 0.84 ? 'latao' : 'turquesa'), v1: 0.42, boca: 0.8 });
        f.braco(i, 0.9, { mat: (u, v) => (v < 0.16 || v > 0.84 ? 'latao' : 'couro'), tipo: 'couro', v0: 0.64, v1: 1 });
        f.mao(i, { mat: 'pele' });
      }
      const escama = (u, v, nu, nv) => { const l = Math.floor(v * nv), x = (u * nu + (l % 2) / 2) % 1, y = v * nv - l; return y > 0.45 + 0.5 * Math.sqrt(Math.max(0, 1 - (2 * x - 1) ** 2)) || Math.abs(x - 0.5) > 0.44 ? 'malha' : 'aco'; };
      f.saia(48.4, 32, 11, { mat: (u, v) => ((frente(u) > 0.2 && frente(u) < 0.27) || frente(u) > 0.36 ? null : v > 0.93 ? 'couro' : escama(u, v, 22, 5)), tipo: 'metal', aperta: 2.4, tom: -0.1, nu: 132, nv: 40 });
      f.tronco(48, 65.4, 1.3, { mat: (u, v) => (v < 0.1 ? 'latao' : escama(u, v, 20, 6)), tipo: 'metal', tom: -0.1, nu: 120, nv: 48 });
      faixa(f, 'turquesa', { barra: 'latao', u: -0.12 }); joia(f, 0, 48.4, 1.9, 2.9);
      f.tronco(62.6, 68.6, 2.9, { mat: 'linho', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 12 });
      for (const u of [0.13, -0.13]) joia(f, u, 62.4, 1.5, 3);
    },
    chapeu(f) {
      veu(f, { mat: (u, v) => (v > 0.9 ? 'turquesa' : 'linho'), de: 4, ate: -19, abre: 0.86, folga: 1.6 });
      f.chapeu([[0, 12, 8], [0.4, 10.4, 15], [0.75, 4.4, 20.6], [0.9, 1.2, 23], [1, 0.1, 26]], { mat: (u, v) => (v > 0.76 ? 'latao' : 'elmo'), tipo: 'metal', inclina: -0.1 });
      turbante(f, { mat: 'linho', volta: 'linho', raio: 14.6, alto: 9, base: 3.2, inclina: -0.1 });
      f.bola(f.Mc, 0, 91.4, 15.6, 1.9, 2.3, 1.2, { mat: 'petroleo', tipo: 'metal' });
    },
  },
  // Nobre do deserto: pano de cabeça com cordão, manto num ombro só e peitoral de latão
  cavaleiro: {
    coberto: true,
    cores: { linho: LINHO, terracota: TERRACOTA, tijolo: TIJOLO, latao: LATAO, metal: ['#5a3a1c', '#8a6430', '#b48a44', '#d0a85c', '#e6c988', '#fbf0c8'], calca: '#e2d3b2', couro: COURO, sola: SOLA, turquesa: TURQUESA },
    vestir(f) {
      larga(f, 'calca', 'terracota', 0.66, 0.35);
      for (const i of [0, 1]) {
        f.bota(i, { mat: 'tijolo', sola: 'sola', punho: 'latao', alto: 0.6, folga: 1.1 });
        f.braco(i, 0.9, { mat: 'linho', v1: 0.7, boca: 0.8 });
        f.braco(i, 0.9, { mat: (u, v) => (Math.abs(v - 0.5) < 0.1 ? 'turquesa' : 'metal'), tipo: 'metal', v0: 0.64, v1: 1 });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(40, 66, 0.4, { mat: 'linho' });
      // casaca comprida aberta na frente
      f.saia(50, 15, 14, { mat: (u, v) => { const a = frente(u); return a < 0.06 + 0.07 * v ? null : v > 0.94 || a < 0.085 + 0.07 * v ? 'latao' : zigue(u, v, 26, 0.84, 0.92) ? 'linho' : 'terracota'; }, tipo: 'dobra', aperta: 3.2, pregas: 8 });
      f.tronco(47.6, 65, 1.2, { mat: (u, v) => (v > 0.55 ? 'terracota' : Math.abs(v - 0.5) < 0.05 ? 'latao' : 'metal'), tipo: 'metal' });
      joia(f, 0, 59.2, 2.4, 1.8, 'turquesa');
      faixa(f, 'tijolo', { u: 0.14, barra: 'latao', alt: 4.6 }); joia(f, 0, 48.4, 2.2, 3);
      // manto claro que cobre só o ombro esquerdo
      f.manto(43, 15.6, { mat: (u, v) => { const x = (u + 0.03) % 1; return x > 0.56 ? null : v > 0.93 || x < 0.025 ? 'latao' : 'linho'; }, pregas: 9, largo: 1.06, fundo: 1.35 });
      const b = f.bracos[1], d = b.e.clone().sub(b.o).normalize(); // ombreira no braço livre
      for (const [a, g] of [[4.6, 4.4], [1.4, 5]]) f.cano([b.o.clone().addScaledVector(d, a - 5), b.o.clone().addScaledVector(d, a + 2.4)], () => g, { ref: b.frente, mat: (u, v) => (v > 0.82 ? 'latao' : 'metal'), tipo: 'metal', e0: 0.55, nv: 12 });
      f.tronco(62.6, 68, 2.4, { mat: 'linho', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 10 }); joia(f, 0.13, 62.6, 1.8, 3.4);
    },
    chapeu(f) {
      veu(f, { mat: (u, v) => (v > 0.93 || Math.abs(u - 0.5) > 0.475 ? 'terracota' : 'linho'), de: 6, ate: -27, abre: 1.12, folga: 2.4, barra: 0.8 });
      f.chapeu([[0, 14.2, 4.6], [0.3, 14, 9], [0.7, 9.4, 14.2], [1, 0.1, 16]], { mat: 'linho', tipo: 'manga', inclina: -0.1 });
      for (const y of [5.2, 8]) f.chapeu([[0, 13.6, y], [0.3, 15.3, y + 0.4], [0.7, 15.3, y + 1.8], [1, 13.4, y + 2.4]], { mat: (u) => (y < 6 && frente(u) < 0.03 ? 'turquesa' : y < 6 ? 'latao' : 'tijolo'), tipo: 'couro', inclina: -0.1 });
    },
  },
  // Turbante enorme listrado com pena, colete bordado e calça bufante
  comerciante: {
    coberto: true,
    cores: { linho: LINHO, turquesa: TURQUESA, petroleo: PETROLEO, terracota: TERRACOTA, latao: LATAO, calca: '#e4cfa0', couro: COURO, sola: SOLA, pena: '#e9dcc0' },
    vestir(f) {
      larga(f, 'calca', 'latao', 0.84, 0.3);
      for (const i of [0, 1]) {
        sandalia(f, i);
        f.braco(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.5 });
        f.braco(i, 1.5, { mat: (u, v) => (v > 0.88 ? 'latao' : 'linho'), v1: 0.66, boca: 1.1 });
        pulseira(f, i, 0.88, 0.97); f.mao(i, { mat: 'pele' });
      }
      f.tronco(38, 66.4, 0.4, { mat: 'linho' });
      f.saia(47, 31, 12.6, { mat: (u, v) => { const a = frente(u); return a < 0.1 ? null : v > 0.9 || a < 0.125 ? 'latao' : zigue(u, v, 20, 0.6, 0.84) ? 'latao' : 'petroleo'; }, tipo: 'dobra', aperta: 3 });
      f.tronco(45, 65, 1.2, { mat: (u, v) => { const a = frente(u), g = 0.07 + 0.06 * (1 - v); return a < g ? null : a < g + 0.03 ? 'latao' : a < g + 0.07 && Math.floor(v * 12) % 2 ? 'terracota' : 'petroleo'; } });
      faixa(f, 'terracota', { y: 47.4, alt: 6, u: 0.13, barra: 'latao', ate: 25 });
      f.enfeite(-0.14, 42.6, 2.9, 3.3, 2, 4, { mat: 'couro', tipo: 'couro' }); joia(f, -0.14, 45, 1.2, 5);
      f.enfeite(0.26, 40.5, 3.8, 4.4, 2.2, 4.6, { mat: 'couro', tipo: 'couro' }); f.enfeite(0.26, 42.4, 3.9, 2.4, 2.4, 4.8, { mat: 'latao', tipo: 'couro' });
      for (const x of [-0.07, -0.035, 0, 0.035, 0.07]) joia(f, x, 62 - 22 * (0.075 - Math.abs(x)) , 1, 1.5); // cordão de moedas
    },
    chapeu(f) {
      turbante(f, { mat: (u, v) => (Math.floor(u * 12 + v * 2) % 2 ? 'turquesa' : 'linho'), volta: 'linho', raio: 17.4, alto: 16.5, base: 2.8, cruza: 0.24, inclina: -0.16, grosso: 1.1 });
      f.bola(f.Mc, 0, 92.4, 19, 2.5, 2.8, 1.4, { mat: 'terracota', tipo: 'metal' });
      f.fio([0, 11, 18.8], [4, 19, 17], [10, 20, 11], 2.7, { mat: 'pena', tipo: 'cabelo', solta: 0.4, grosso: 0.4 });
    },
  },
  // Vestido de terracota, xale e lenço leve com moedas na testa
  moradora: {
    coberto: true,
    cores: { linho: LINHO, turquesa: TURQUESA, petroleo: PETROLEO, terracota: TERRACOTA, tijolo: TIJOLO, latao: LATAO, couro: COURO, sola: SOLA, fita: LATAO },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.4 }); sandalia(f, i, 'latao');
        f.braco(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.5 });
        f.braco(i, 1, { mat: (u, v) => (v > 0.9 ? 'latao' : 'terracota'), v1: 0.8, boca: 2.6 });
        pulseira(f, i, 0.86, 0.93); f.mao(i, { mat: 'pele' });
      }
      f.tronco(56, 66.5, 0.05, { mat: 'pele', tipo: 'pele' });
      f.tronco(46, 65, 0.8, { mat: (u, v) => { const a = frente(u); return a < 0.1 * (1 - v * 2.4) ? null : a < 0.03 + 0.1 * Math.max(0, 1 - v * 2.4) ? 'latao' : 'terracota'; } });
      f.saia(50, 9, 14, { mat: (u, v) => (v > 0.95 ? 'latao' : v > 0.88 ? 'linho' : zigue(u, v, 24, 0.79, 0.88) ? 'linho' : frente(u) < 0.03 ? 'latao' : 'terracota'), tipo: 'dobra', pregas: 9, aperta: 0.9 });
      // xale amarrado no quadril, com franja de moedas
      f.saia(49.4, 28, 13, { mat: (u, v) => { const x = (u + 0.78) % 1, fim = 0.42 + 0.55 * Math.sin(x * Math.PI) ** 2; return v > fim ? null : v > fim - 0.13 ? (Math.floor(u * 44) % 2 ? 'latao' : 'petroleo') : 'turquesa'; }, tipo: 'dobra', aperta: 2 });
      f.enfeite(0.22, 47.4, 2.6, 2.4, 1.4, 2.6, { mat: 'turquesa' });
      f.tronco(61, 66.4, 0.9, { mat: (u, v) => (frente(u) > 0.2 ? null : v > 0.72 ? 'latao' : v > 0.35 && v < 0.55 ? 'turquesa' : null), tipo: 'metal', nv: 20 });
    },
    chapeu(f) {
      const borda = (x) => 8.6 - 26 * Math.min(1, Math.max(0, (Math.abs(x) - 0.13) / 0.13)) ** 1.5;
      f.touca(borda, 1.25, { mat: (u, v) => (v > 0.93 ? 'latao' : 'turquesa'), tipo: 'dobra', tom: 0.06, pico: 3 });
      veu(f, { mat: (u, v) => (v > 0.93 ? 'latao' : 'turquesa'), de: 2, ate: -32, abre: 0.8, folga: 2.2, barra: 0.4 });
      for (const x of [-0.12, -0.075, -0.026, 0.026, 0.075, 0.12]) { const p = f.cranio(6.4 - 26 * x * x, x * TAU, 1.25); f.bola(f.Mc, p.x, p.y, p.z, 1.15, 1.4, 0.8, { mat: 'latao', tipo: 'metal', nu: 8, nv: 6 }); }
    },
  },
  // Túnica comprida de linho, sobretudo sem manga e turbante baixo com ponta no ombro
  sabio: {
    coberto: true,
    cores: { linho: LINHO, areia: AREIA, turquesa: TURQUESA, petroleo: PETROLEO, latao: LATAO, terracota: TERRACOTA, couro: COURO, sola: SOLA, livro: '#9c5248' },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.2, { mat: 'linho' }); sandalia(f, i);
        f.braco(i, 1, { mat: (u, v) => (v > 0.93 ? 'latao' : v > 0.84 ? 'petroleo' : 'linho'), v1: 0.98, boca: 3.4 });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(44, 66.5, 0.9, { mat: 'linho' });
      f.saia(49, 6.5, 12.6, { mat: (u, v) => (v > 0.95 ? 'latao' : 'linho'), tipo: 'dobra', pregas: 9, aperta: 0.8 });
      f.cinto(48.6, 5, { mat: 'terracota', folga: 1.7, tipo: 'dobra' });
      // sobretudo aberto, com barra bordada de alto a baixo
      f.saia(50, 9, 15, { mat: (u, v) => { const a = frente(u), g = 0.1 + 0.03 * v; return a < g ? null : a < g + 0.035 || v > 0.94 ? 'latao' : zigue(u, v, 22, 0.82, 0.92) ? 'latao' : 'petroleo'; }, tipo: 'dobra', pregas: 9, aperta: 2.8 });
      f.tronco(48, 65.6, 1.9, { mat: (u, v) => { const a = frente(u); return a < 0.1 ? null : a < 0.135 ? 'latao' : 'petroleo'; } });
      f.manto(56, 14.6, { mat: (u, v) => (frente(u) < 0.1 ? null : v > 0.86 || frente(u) < 0.125 ? 'latao' : 'petroleo'), pregas: 6, largo: 1.08 });
      f.enfeite(0.22, 42, 3, 3.9, 1.4, 6, { mat: 'livro', tipo: 'couro' }); f.enfeite(0.22, 42, 0.8, 4, 1.6, 6.1, { mat: 'latao', tipo: 'metal' });
    },
    chapeu(f) {
      turbante(f, { mat: 'linho', volta: 'linho', raio: 16, alto: 16, base: 3.6, cruza: 0.13, grosso: 1.15 });
      f.bola(f.Mc, 0, 92.8, 17.4, 2, 2.2, 1.2, { mat: 'turquesa', tipo: 'metal' });
      f.fio([13, 3, -8], [17, -12, -6], [15.5, -31, -2], 3.8, { mat: 'linho', tipo: 'dobra', grosso: 0.35 }); // ponta solta
    },
  },
  // Batedora: lenço amarrado na cabeça, poncho curto de um lado, saiote de couro e faixas nas pernas
  cacadora: {
    coberto: true,
    cores: { linho: LINHO, areia: AREIA, turquesa: TURQUESA, terracota: TERRACOTA, tijolo: TIJOLO, latao: LATAO, couro: COURO, couroClaro: '#b98d5c', sola: SOLA, pena: TURQUESA },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.1, { mat: 'pele', tipo: 'pele' });
        f.perna(i, 0.7, { mat: (u, v) => (Math.floor(v * 7 + u) % 2 ? 'linho' : 'areia'), v0: 0.52, v1: 0.96 });
        sandalia(f, i);
        f.braco(i, 0, { mat: 'pele', tipo: 'pele' });
        f.braco(i, 0.6, { mat: (u, v) => (Math.floor(v * 6 + u) % 2 ? 'linho' : 'areia'), v0: 0.6, v1: 1 });
        f.mao(i, { mat: 'pele' });
      }
      pulseira(f, 1, 0.24, 0.32);
      f.tronco(44, 65, 0.4, { mat: 'linho' });
      f.saia(49, 31, 10.4, { mat: (u, v) => (v > 0.9 ? 'latao' : 'linho'), tipo: 'dobra', aperta: 1 });
      f.saia(49, 29, 11.2, { mat: (u, v) => { const x = (u * 11) % 1; return x < 0.16 || v > 0.94 ? null : v > 0.8 ? 'latao' : 'couro'; }, tipo: 'couro', aperta: 1.9, nu: 88 }); // tiras de couro
      f.tronco(47.5, 60, 1, { mat: (u, v) => (frente(u) < 0.03 && Math.floor(v * 9) % 2 ? 'linho' : v < 0.1 ? 'latao' : 'couro'), tipo: 'couro' });
      faixa(f, 'turquesa', { y: 48.2, alt: 3.2, u: -0.16, ate: 25, barra: 'latao' });
      f.manto(46, 14.6, { mat: (u, v) => { const x = (u + 0.06) % 1; return x > 0.58 ? null : v > 0.93 ? 'latao' : zigue(u, v, 20, 0.68, 0.86) ? 'linho' : 'terracota'; }, pregas: 7, largo: 1.08, barra: (u) => -5 * Math.sin(Math.min(1, ((u + 0.06) % 1) / 0.58) * Math.PI) });
      f.tronco(62, 69, 3.4, { mat: 'linho', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 12 });
      const A = (x, y, z) => f.noTronco(x, y, z); // aljava
      f.cano([A(-6, 47, -8.8), A(4.6, 66, -10)], () => 2.9, { mat: (u, v) => (v < 0.12 || v > 0.86 ? 'latao' : 'couro'), tipo: 'couro', e0: 0.12, nv: 14 });
      for (const [x, z] of [[4.8, -12.2], [7.4, -10.2], [9.6, -11.8]]) f.cano([A(x - 0.6, 65, z), A(x + 4.5, 75.5, z)], () => 1.25, { mat: (u, v) => (v > 0.4 ? 'pena' : 'linho'), nv: 6, nu: 8, e1: 0.3 });
    },
    chapeu(f) {
      f.chapeu([[0, 12.6, 3.6], [0.14, 14.3, 4.6], [0.45, 13.8, 9], [0.75, 9.6, 13.6], [1, 0.1, 15.4]], { mat: (u, v) => (v < 0.2 ? 'linho' : 'turquesa'), tipo: 'manga', inclina: -0.2 });
      f.bola(f.Mc, -3, 84.5, -15, 2.4, 2.2, 1.9, { mat: 'turquesa' }); // nó atrás, com duas pontas
      f.fio([-3, 2, -15.6], [-7, -6, -18.4], [-9, -18, -17], 2.4, { mat: 'turquesa', tipo: 'dobra', solta: 2 }); f.fio([-2, 2, -15.6], [-2, -8, -19], [-1, -22, -18], 2.2, { mat: 'turquesa', tipo: 'dobra', solta: 2, tom: 0.08 });
    },
  },
  // Gorrinho bordado, colete curto e calça bufante enorme
  aprendiz: {
    cores: { linho: LINHO, turquesa: TURQUESA, petroleo: PETROLEO, terracota: TERRACOTA, latao: LATAO, calca: '#d99b5c', couro: COURO, sola: SOLA },
    vestir(f) {
      larga(f, 'calca', 'terracota', 0.8);
      for (const i of [0, 1]) {
        sandalia(f, i);
        f.braco(i, 0, { mat: 'pele', tipo: 'pele' });
        f.braco(i, 1.2, { mat: (u, v) => (v > 0.8 ? 'latao' : 'linho'), v1: 0.36, boca: 1 });
        pulseira(f, i, 0.84, 0.94); f.mao(i, { mat: 'pele' });
      }
      f.tronco(46, 65.6, 0.5, { mat: 'linho' });
      f.tronco(53, 65.2, 1.4, { mat: (u, v) => { const a = frente(u), g = 0.06 + 0.06 * v; return a < g ? null : a < g + 0.03 || v > 0.88 ? 'latao' : zigue(u, v, 16, 0.5, 0.86) ? 'latao' : 'turquesa'; } });
      faixa(f, 'terracota', { y: 49, alt: 5, u: 0.12, barra: 'latao', ate: 30 });
      f.tronco(63.6, 67.2, 1.3, { mat: (u) => (Math.floor(u * 20) % 2 ? 'latao' : 'turquesa'), tipo: 'metal', e0: 0.5, e1: 0.5, nv: 8 });
      f.enfeite(-0.25, 42.5, 3.4, 3.8, 2, 5, { mat: 'couro', tipo: 'couro' }); f.enfeite(-0.25, 44.2, 3.5, 2.1, 2.2, 5.2, { mat: 'terracota', tipo: 'couro' });
    },
    chapeu(f) {
      f.chapeu([[0, 11.6, 9], [0.1, 13, 9.6], [0.6, 12, 16], [0.75, 10.4, 17.6], [1, 0.1, 18.4]], { mat: (u, v) => (v < 0.16 || (v > 0.62 && v < 0.72) ? 'latao' : zigue(u, v, 14, 0.18, 0.6) ? 'linho' : 'turquesa'), inclina: -0.1, tomba: -0.07, nu: 84 });
      f.fio([-1, 18, -1], [-9, 20, -5], [-14.5, 8, -7], 1.3, { mat: 'terracota', solta: 1.6 }); f.bola(f.Mc, -14.6, 89, -7, 1.9, 2.8, 1.9, { mat: 'latao' }); // borla
    },
  },
  // Ferreiro: peito nu com colar largo de contas, braçadeiras de latão e saiote comprido
  barbaro: {
    cores: { linho: LINHO, areia: AREIA, turquesa: TURQUESA, petroleo: PETROLEO, terracota: TERRACOTA, tijolo: TIJOLO, latao: LATAO, couro: COURO, sola: SOLA, faixa: LINHO },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.2, { mat: 'pele', tipo: 'pele', v0: 0.45 });
        f.bota(i, { mat: 'pele', sola: 'sola', listra: 'couro', punho: 'latao', laco: 'couro', alto: 0.56, folga: 0.2, tipo: 'pele' });
        f.braco(i, 0.2, { mat: 'pele', tipo: 'pele' });
        f.braco(i, 0.8, { mat: (u, v) => (Math.abs(v - 0.5) < 0.17 ? 'turquesa' : 'latao'), tipo: 'metal', v0: 0.24, v1: 0.35, nv: 6 });
        f.braco(i, 0.9, { mat: (u, v) => (v < 0.15 || v > 0.85 ? 'latao' : 'couro'), v0: 0.62, v1: 1, tipo: 'couro' });
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(47, 66, 0.2, { mat: 'pele', tipo: 'pele' });
      // saiote de linho e avental comprido
      f.saia(48, 19, 11.6, { mat: (u, v) => (v > 0.93 ? 'terracota' : v > 0.83 && v < 0.88 ? 'terracota' : 'linho'), tipo: 'dobra', aperta: 0.9, pregas: 10 });
      f.saia(48, 15, 12, { mat: (u, v) => { const a = frente(u); return a > 0.1 ? null : a > 0.08 || v > 0.93 ? 'latao' : zigue(u + 0.5, v, 28, 0.76, 0.88) ? 'latao' : 'couro'; }, tipo: 'dobra', aperta: 2.6 });
      f.tronco(47, 65, 0.9, { mat: (u, v) => { const x = (u + 0.5) % 1 - 0.5, b = Math.abs(x) > 0.25 ? (x > 0 ? 0.5 - x : -0.5 - x) : x; return Math.abs(v - 0.5 - b * 2) < 0.055 || Math.abs(v - 0.5 + b * 2) < 0.055 ? 'couro' : null; }, tipo: 'couro', nu: 72, nv: 48 }); // correias cruzadas
      f.cinto(48, 5, { mat: 'tijolo', folga: 2.2, tipo: 'dobra' }); f.cinto(48, 2, { mat: 'latao', folga: 2.7, tipo: 'metal' }); f.enfeite(0, 48, 3, 2.7, 0.9, 3.2, { mat: 'latao', tipo: 'metal' }); joia(f, 0, 48, 1.4, 4, 'turquesa');
      f.enfeite(0.2, 42.4, 2.5, 3.4, 1.8, 4.4, { mat: 'couro', tipo: 'couro' });
      f.manto(59, 14, { mat: (u, v) => (v > 0.9 ? 'latao' : v > 0.72 ? (Math.floor(u * 40) % 2 ? 'turquesa' : 'linho') : v > 0.62 ? 'latao' : v > 0.44 ? 'terracota' : v > 0.36 ? 'latao' : 'petroleo'), tipo: 'pano', largo: 0.98, pregas: 1, nu: 120 }); // colar largo
    },
  },
  // Viajante das dunas: manto em ponta, largo, e pano enrolado na cabeça e no pescoço
  andarilho: {
    coberto: true,
    cores: { linho: LINHO, areia: AREIA, anil: '#46708a', anilClaro: '#6b94a6', terracota: TERRACOTA, tijolo: TIJOLO, latao: LATAO, calca: '#c4ac84', couro: COURO, sola: SOLA },
    vestir(f) {
      larga(f, 'calca', 'couro', 0.8, 0.35, 'linho', 0.56);
      for (const i of [0, 1]) {
        sandalia(f, i);
        f.braco(i, 0.6, { mat: 'linho', v1: 0.86 }); f.braco(i, 0.5, { mat: (u, v) => (Math.floor(v * 5 + u) % 2 ? 'linho' : 'areia'), v0: 0.72, v1: 1 }); f.mao(i, { mat: 'pele' });
      }
      f.tronco(40, 66, 0.6, { mat: 'linho' }); f.saia(48, 25, 10.6, { mat: (u, v) => (v > 0.92 ? 'tijolo' : 'linho'), tipo: 'dobra', aperta: 3 });
      f.cinto(47.6, 3, { mat: 'couro', folga: 1.9 });
      // poncho em ponta na frente e atrás, com listras tecidas
      f.manto(53, 17, { mat: (u, v) => (v > 0.95 ? 'tijolo' : v > 0.8 && v < 0.86 ? 'anil' : v > 0.68 && v < 0.74 ? 'terracota' : 'areia'), pregas: 7, fundo: 1.4, largo: 1.06, barra: (u) => -23 * Math.abs(Math.cos(u * TAU)) ** 5 });
      f.tronco(61.5, 70, 4, { mat: 'anil', tipo: 'dobra', e0: 0.5, e1: 0.5, nv: 14 }); f.enfeite(0.1, 57.6, 2.4, 6, 1.1, 5.6, { mat: 'anil' });
      f.enfeite(-0.02, 60, 1.6, 1.9, 0.9, 6, { mat: 'latao', tipo: 'metal' });
    },
    chapeu(f) {
      f.touca((x) => 6 - 22 * Math.min(1, Math.max(0, (Math.abs(x) - 0.14) / 0.1)) ** 1.5, 1.16, { mat: 'anil', tipo: 'dobra' });
      veu(f, { mat: (u, v) => (v > 0.93 ? 'anilClaro' : 'anil'), de: 3, ate: -26, abre: 0.62, folga: 2, barra: 0.6 });
      turbante(f, { mat: 'anil', volta: 'anil', raio: 15.6, alto: 14.6, base: 3.8, cruza: 0.3, grosso: 1.2 });
    },
  },
  // Vestido branco justo, véu turquesa preso num diadema e gola larga de latão
  maga: {
    cores: { linho: '#f1e9da', turquesa: '#58a5a6', petroleo: PETROLEO, latao: LATAO, terracota: TERRACOTA, sola: SOLA, couro: COURO, gema: '#7fc0c4' },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.3 }); sandalia(f, i, 'latao');
        f.braco(i, 0, { mat: 'pele', tipo: 'pele' });
        f.braco(i, 0.7, { mat: (u, v) => (v > 0.92 || v < 0.1 ? 'latao' : 'turquesa'), v0: 0.36, v1: 0.94, boca: 5, tipo: 'dobra' }); // manga solta, presa no braço
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(56, 66.5, 0.05, { mat: 'pele', tipo: 'pele' });
      f.tronco(46, 61.6, 0.7, { mat: 'linho' });
      f.saia(50, 8, 12.4, { mat: (u, v) => { const x = (u + 0.92) % 1; return x < 0.05 * suave(0.35, 0.8, v) || x > 1 - 0.05 * suave(0.35, 0.8, v) ? null : v > 0.94 ? 'latao' : v > 0.86 && v < 0.9 ? 'turquesa' : 'linho'; }, tipo: 'dobra', pregas: 9, aperta: 0.6 });
      f.saia(49.6, 13, 13.4, { mat: (u, v) => { const a = frente(u); return a > 0.05 ? null : a > 0.036 || v > 0.95 ? 'latao' : Math.floor(v * 16) % 2 ? 'turquesa' : 'petroleo'; }, tipo: 'dobra', aperta: 1.8 }); // pano central bordado
      f.cinto(49, 3.4, { mat: 'latao', folga: 1.4, tipo: 'metal', cai: 0 }); joia(f, 0, 49, 1.8, 2, 'gema');
      f.manto(60.4, 13, { mat: (u, v) => (v > 0.88 ? 'latao' : v > 0.66 ? (Math.floor(u * 36) % 2 ? 'gema' : 'petroleo') : v > 0.55 ? 'latao' : v > 0.36 ? 'terracota' : 'latao'), tipo: 'pano', pregas: 1, nu: 108 });
    },
    chapeu(f) {
      veu(f, { mat: (u, v) => (v > 0.95 ? 'latao' : 'turquesa'), de: 11, ate: -48, abre: 0.74, folga: 4.6, barra: 1.4 });
      f.chapeu([[0, 14, 4.6], [0.3, 15.4, 5], [0.7, 15.6, 7.4], [1, 14.2, 8]], { mat: 'latao', tipo: 'metal', inclina: -0.16 });
      // sol de latão no alto da testa
      f.bola(f.Mc, 0, 94, 14.4, 4.6, 4.6, 1.2, { mat: 'latao', tipo: 'metal' }); f.bola(f.Mc, 0, 94, 15.2, 2.7, 2.7, 1.3, { mat: 'gema', tipo: 'metal' });
      for (const s of [1, -1]) f.fio([4 * s, 13, 14], [8.6 * s, 17, 12.6], [12 * s, 23, 9], 1.7, { mat: 'latao', tipo: 'metal', solta: 0 });
    },
  },
  // A mesma travessa de arco no cabelo; vestido de linho e azul, com véu fino
  teleporte: {
    cores: { linho: '#f1e9da', areia: AREIA, azul: '#4f86b4', noite: '#3c5580', latao: LATAO, terracota: TERRACOTA, sola: SOLA, prata: LATAO },
    vestir(f) {
      larga(f, 'linho', 'latao', 0.84, 0.35, 'azul', 0.56);
      for (const i of [0, 1]) {
        sandalia(f, i, 'latao');
        f.braco(i, 0, { mat: 'pele', tipo: 'pele' }); pulseira(f, i, 0.22, 0.3); pulseira(f, i, 0.84, 0.95);
        f.mao(i, { mat: 'pele' });
      }
      f.tronco(56, 66.5, 0.05, { mat: 'pele', tipo: 'pele' });
      f.tronco(46, 62, 0.8, { mat: (u, v) => { const a = frente(u); return v < 0.12 || a < 0.02 ? 'latao' : 'azul'; } });
      // túnica aberta dos lados, curta na frente e comprida atrás
      f.saia(49.6, 11, 13, { mat: (u, v) => { const a = frente(u), fim = 0.62 + 0.38 * suave(0.15, 0.4, a); return (a > 0.17 && a < 0.27) || v > fim ? null : v > fim - 0.035 ? 'luz' : v > fim - 0.08 || a > 0.15 && a < 0.29 ? 'latao' : 'azul'; }, tipo: 'dobra', pregas: 8, aperta: 3, nu: 100, nv: 60 });
      faixa(f, 'terracota', { y: 49, alt: 4, u: 0.16, barra: 'latao', ate: 26 }); joia(f, 0, 49, 2, 2.8, 'luz');
      f.manto(59.6, 13.4, { mat: (u, v) => (v > 0.88 || (v > 0.5 && v < 0.6) ? 'latao' : v > 0.6 && Math.floor(u * 30) % 3 === 0 ? 'luz' : 'noite'), tipo: 'pano', pregas: 1, nu: 90 });
      joia(f, 0, 60, 2, 3.4, 'luz');
    },
    chapeu(f) { veu(f, { mat: (u, v) => (v > 0.94 ? 'latao' : 'linho'), de: 3, ate: -44, abre: 0.6, folga: 4, barra: 1 }); },
  },
};
