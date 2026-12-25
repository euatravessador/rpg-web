// Vale das Tumbas, a saída de baixo de Miragem: garganta de pedra bege com portas de tumba talhadas, reis quebrados, colunas e buracos na rocha.
import P, { PORTAS } from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor, estojo, tema } from '../comum/areia.js';

const T = { areia: cor('#bfa67b'), pedra: [cor('#7d6a50'), cor('#c2ab86')], pedra2: [cor('#8d795c'), cor('#cfba94')], bloco: [cor('#8f7f66'), cor('#cdbb99')], vento: { corre: [1.2, 1.4], forca: 0.34 } };
const ESC = cor('#40332a'), OURO = cor('#cfa85c'), TURQ = cor('#5f9490'), TELHA = cor('#b06a52');

const pecas = ({ C, vezes, mist, pedras, matriz, P: Pl }, em) => ({
  buraco(q, y, id) { // boca que entra no chão, com escada e moldura
    const g = em(id, q.x, y, q.z, q.r > 3 ? 0.25 : -0.2), t = (x, a) => mist(T.bloco[0], T.bloco[1], Math.min(0.95, 0.5 + a * 0.4)); g.reta(0, 0.03, -0.1, 1.9, 0.04, 2.1, vezes(ESC, 0.55)); for (let k = 0; k < 4; k++) g.reta(0, 0.05, 0.75 - k * 0.45, 1.9, 0.05, 0.4, vezes(T.bloco[0], 0.95 - k * 0.24));
    for (const s of [-1, 1]) g.bloco(s * 1.2, -0.2, -0.1, 0.55, 0.65, 2.7, t, 0, 0.1); g.bloco(0, -0.2, -1.35, 2.9, 1.15, 0.6, t, 0, 0.1); g.reta(0, 0.1, -1.03, 1.6, 0.6, 0.06, vezes(ESC, 0.6)); g.reta(0, 0.72, -1.03, 0.7, 0.2, 0.05, OURO); g.bloco(1.6, -0.1, 1.25, 1.5, 0.3, 1.1, t, 0.5, 0.1, 0.1, 0.12);
  },
});
function enfeites(A) { // fachadas talhadas nos dois paredões, viradas para o sul
  const em = estojo(A), { P: Pl, vezes, mist } = A;
  PORTAS.forEach(([x, z0], n) => {
    const q = Pl.ALTOS.find((a) => a.d(x, z0 - 6) < 0); let z = z0 - 6; while (Math.max(q.d(x - 2.4, z), q.d(x, z), q.d(x + 2.4, z)) < 1) z += 0.1;
    const g = em(`alto:porta-${n}`, x, 0, z, 0), h = Math.min(4.9, q.h + 0.4), t = (a, b) => mist(T.bloco[0], T.bloco[1], Math.min(1, 0.5 + b * 0.16)), f = vezes(T.bloco[0], 0.7), v = n % 3;
    g.bloco(0, -0.3, -0.9, 6, h, 2.1, t, 0, 0.12); g.bloco(0, h - 0.45, -0.3, 6.6, 0.55, 1.5, t, 0, 0.12); if (h > 4.5) g.bloco(0, h, -0.6, 4.2, 0.6, 1.1, t, 0, 0.12);
    g.reta(0, 0, 0.14, 1.9, 2.75, 0.1, vezes(ESC, 0.55)); if (v !== 1) g.bloco(-0.35, 0, 0.1, 1.2, 2.5, 0.35, vezes(T.bloco[0], 0.9), 0.12, 0.08); // porta aberta uma fresta
    for (const s of [-1, 1]) { g.bloco(s * 1.2, -0.2, 0.2, 0.5, 3.1, 0.5, t, 0, 0.08); g.tubo(s * 2.3, -0.1, 0.25, 0.36, h - 0.5, (a, b) => ((b * 6) % 1 > 0.8 ? f : t(a, b)), 0.92, 10); for (const [y, c] of [[h * 0.3, TURQ], [h * 0.72, TELHA]]) g.tubo(s * 2.3, y, 0.25, 0.38, 0.18, c, 1, 10); }
    g.bloco(0, 2.75, 0.25, 3, 0.5, 0.55, t, 0, 0.08); g.tubo(0, h - 0.17, 0.4, 0.26, 0.12, OURO, 1, 14, 0, Math.PI / 2); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) g.reta(s * (0.45 + k * 0.32), h - 0.3 + 0.03 * k, 0.45, 0.32, 0.12, 0.06, k % 2 ? TURQ : OURO, 0, 0, s * 0.12); // sol com asas
    for (let k = 0; k < 5; k++) g.reta((k - 2) * 0.55, 2.86, 0.54, 0.22, 0.26, 0.05, f); g.bloco(0, -0.22, 0.75, 3.2, 0.3, 0.7, t, 0, 0.08);
  });
}
export const criarTumbas = async (THREE) => montarMapa(THREE, P, tema(T, { semente: 97, cela: 20, pecas, enfeites, baixas: ['buraco'], chao: { trilha: [0.56, 0.43, 0.27] }, luz: { ceu: 0xf3efe8, chao: 0xb8a283, de: [-16, 50, 72], sol: 0xffe9cc, brilho: 2, forca: 2 } }));
