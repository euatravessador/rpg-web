// Trincheiras Geladas, a saída de baixo de Alvorada Branca: valas, barricadas, lanças e uma aldeia de iglus que ficou para trás.
import P, { VALAS, vala } from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor } from '../comum/areia.js';
import { tema } from '../comum/gelo.js';

const MAD = cor('#8a664c'), MADE = cor('#5c4437');
function enfeites({ em, P, mist, rnd }) { // tábuas que seguram a parede das valas, nas duas beiras
  for (const v of VALAS) for (let i = 1; i < v.s.length - 1; i++) { const [x, z] = v.s[i], [a, b] = v.s[i + 1], h = Math.hypot(a - x, b - z) || 1, dx = (a - x) / h, dz = (b - z) / h; for (const s of [-1, 1]) {
    const X = x - dz * s * 2.55, Z = z + dx * s * 2.55; if (vala(X, Z) < -0.4 || P.altura(x, z) > -1 || (s < 0 ? i % 5 === 3 : i % 4 === 1)) continue; const y = P.altura(x, z), g = em(`baixo:vala${x < 40 ? 0 : 1}`, X, y, Z, Math.atan2(-dz, dx)); for (let k = 0; k < 3; k++) g.reta(0, 0.1 + k * 0.42, 0, h * 1.02, 0.36, 0.09, mist(MADE, MAD, rnd()), 0, 0, (rnd() - 0.5) * 0.04); g.vara([0, -0.1, -s * 0.1], [0.03, 1.6 + rnd() * 0.3, -s * 0.12], 0.085, MADE); } }
}
export const criarTrincheira = async (THREE) => montarMapa(THREE, P, tema({ flocos: 260, vento: { corre: [1.5, 0.8], forca: 0.3 } }, { semente: 101, cela: 20, enfeites, chao: { trilha: [0.315, 0.315, 0.36] }, luz: { ceu: 0xe0e6f0, chao: 0x8494ad, sol: 0xffe6cc } }));
