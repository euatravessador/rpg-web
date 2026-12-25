// Pancada simples de espada: um arco de aço curto na altura do peito. É também o golpe de quem ainda não tem classe.
import { efeito, golpe, grupo, estrela, cores, hex } from './mt-base.js';
const ACO = cores('#6d87a8', '#9db7cb', '#d3e1e4', '#fbf8ec'), TINTA = hex('#39486a');
export const { meta, create } = efeito({ name: 'Pancada de espada', duration: 0.45, size: [112, 96], origin: [56, 62], parada: [[0.07, 0.04]] }, (k) => {
  const g = { pl: k.deitado(17, 2, -0.18 * k.lado), R: 33, W: 9, a0: k.a - 1.35 * k.lado, vao: 2.5 * k.lado, t0: 0, varre: 0.09, segura: 0.04, some: 0.17, cor: ACO };
  const [x, y] = k.em(30, 0, 16);
  k.quando(0.07, () => k.solta(5, x, y + 16, 16, () => { const a = k.a + k.R.range(-1, 1), v = k.R.range(50, 110); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: k.R.range(20, 90), vida: k.R.range(0.18, 0.3), s: 3, c: ACO[3] }; }));
  return { frente(p, t) {
    grupo(p, TINTA, 1, (q) => { golpe(q, g, t); }); k.lascas(p, ACO[0]);
    if (t > 0.06 && t < 0.16) grupo(p, TINTA, 1, (q) => estrela(q, x, y, 9 * (1 - (t - 0.06) / 0.13), 5, 0.4, [ACO[2], ACO[3]]));
  } };
});
