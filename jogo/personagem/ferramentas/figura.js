// Corpo próprio do RPG Web, feito por código. Medidas em pontos: 100 = do chão ao topo do cabelo.
// O boneco olha para +z; +x é a esquerda dele. `Figura` recebe uma pose e oferece as peças de roupa.
import * as THREE from 'three';
import { Malha, V, TAU, lerp, suave, tabela } from './malha.js';

export const M = { quadril: 41, cintura: 49, pescoco: 67, cranio: 82, ombro: 9.1, ombroY: 63, coxa: 18.4, canela: 18.2, tornozelo: 5, braco: 11.8, antebraco: 10.8 };
const TRONCO = { // y, largura, fundura
  homem: [[36, 7.4, 5.8], [41, 8.3, 6.3], [48.5, 6.3, 4.7], [57, 8.3, 5.8], [61.5, 9, 5.4], [64.8, 7.4, 4.3], [66.6, 3.6, 3.3], [70, 3, 3]],
  mulher: [[36, 7.6, 6.1], [41, 8.4, 6.5], [49.5, 5.1, 4.2], [57.5, 7, 5.9], [61.5, 7.6, 4.9], [64.8, 6.2, 3.9], [66.6, 3, 2.9], [70, 2.6, 2.6]],
};
const gira = (x, y, z, rx, ry, rz) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'))).multiply(new THREE.Matrix4().makeTranslation(-x, -y, -z));
const ponta = (v, e0, e1) => { let k = 1; if (v < e0) k = Math.sqrt(Math.max(0, 1 - ((e0 - v) / e0) ** 2)); if (v > 1 - e1) k = Math.min(k, Math.sqrt(Math.max(0, 1 - ((v - 1 + e1) / e1) ** 2))); return k; };

export class Figura {
  constructor(p, pose, id) {
    this.m = new Malha(); this.m.id = id; this.p = p; this.pose = pose; this.fem = !!p.feminino; this.escala = p.escala || 1;
    this.lT = p.forte ? 1.15 : 1; this.lB = p.forte ? 1.28 : this.fem ? 0.84 : 1; this.lP = p.forte ? 1.12 : this.fem ? 0.9 : 1; // largura de tronco, braço e perna
    const q = pose.quadril, c = pose.peito, h = pose.cabeca;
    this.Mq = new THREE.Matrix4().makeTranslation(q.x || 0, q.y || 0, q.z || 0).multiply(gira(0, M.quadril, 0, q.inclina || 0, q.gira || 0, q.tomba || 0));
    this.Mp = this.Mq.clone().multiply(new THREE.Matrix4().makeTranslation(0, c.sobe || 0, 0)).multiply(gira(0, M.cintura - 3, 0, c.inclina || 0, c.gira || 0, c.tomba || 0));
    this.Mc = this.Mp.clone().multiply(gira(0, 67.5, 0, h.inclina || 0, h.gira || 0, h.tomba || 0));
    this.Mc.multiply(new THREE.Matrix4().makeTranslation(0, 70, 0).scale(V(0.93, 1.07, 0.95)).multiply(new THREE.Matrix4().makeTranslation(0, -70, 0))); // cabeça alta e estreita
    this.pernas = [0, 1].map((i) => this.#perna(i, pose.pes[i])); this.bracos = [0, 1].map((i) => this.#braco(i, pose.bracos[i]));
  }
  #perna(i, pe) {
    const s = i ? -1 : 1, q = V(s * (this.fem ? 4 : 4.3), M.quadril - 1, 0).applyMatrix4(this.Mq);
    const F = new THREE.Matrix4().makeTranslation(pe.x, pe.y, pe.z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pe.bico || 0, pe.gira || 0, 0, 'YXZ')));
    const t = V(0, M.tornozelo, 0).applyMatrix4(F), d = V().subVectors(t, q), L = Math.min(d.length(), M.coxa + M.canela - 0.1); d.normalize();
    t.copy(q).addScaledVector(d, L);
    const k = (L * L + M.coxa ** 2 - M.canela ** 2) / (2 * L), h = Math.sqrt(Math.max(0, M.coxa ** 2 - k * k));
    const frente = V(Math.sin(pe.gira || 0) + s * 0.08, 0, Math.cos(pe.gira || 0)); frente.addScaledVector(d, -frente.dot(d)).normalize();
    return { s, q, t, j: q.clone().addScaledVector(d, k).addScaledVector(frente, h), F, frente };
  }
  #braco(i, b) {
    const s = i ? -1 : 1, larg = this.fem ? 0.84 : this.lT, R = new THREE.Matrix4().extractRotation(this.Mp);
    const o = V(s * M.ombro * larg, M.ombroY, -0.3).applyMatrix4(this.Mp);
    if (b.m || b.em) { // ação: a mão vai a um ponto e o cotovelo se ajeita; passar de 1 estica um pouco o braço, de propósito
      const T = M.braco + M.antebraco, d = b.em ? V(...b.em).sub(o) : V(...b.m).multiplyScalar(T), L = Math.min(d.length(), T * 1.12), k = Math.max(1, L / (T * 0.995)), A = M.braco * k, B = M.antebraco * k;
      d.normalize(); const cot = V(...(b.cot || [s * 0.6, -1, -0.4])); cot.addScaledVector(d, -cot.dot(d)).normalize();
      const x = Math.min(A, Math.max(-A, (L * L + A * A - B * B) / (2 * L))), h = o.clone().addScaledVector(d, L), e = o.clone().addScaledVector(d, x).addScaledVector(cot, Math.sqrt(A * A - x * x));
      return { s, o, e, h, d: V().subVectors(h, e).normalize(), cima: b.arma ? V(...b.arma).normalize() : V().subVectors(h, e).normalize(), frente: V().crossVectors(d, cot).multiplyScalar(-s).normalize(), punho: b.aberta ? 0 : b.forte || 1 };
    }
    const dir = (sw, ab) => V(s * Math.sin(ab), -Math.cos(ab) * Math.cos(sw), Math.cos(ab) * Math.sin(sw)).applyMatrix4(R);
    const e = o.clone().addScaledVector(dir(b.balanca, b.abre), M.braco), d = dir(b.balanca + b.dobra, b.abre - (b.dentro || 0)), h = e.clone().addScaledVector(d, M.antebraco);
    const cima = dir(b.balanca + b.dobra + Math.PI / 2, 0.12);
    return { s, o, e, h, d, cima, frente: V(0, 0, 1).applyMatrix4(R) };
  }
  // cano em volta de uma linha de pontos
  cano(pts, raio, op) {
    const curva = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : new THREE.LineCurve3(...pts), c = V(), t = V(), la = V(), fr = V(), ref = op.ref || V(0, 0, 1);
    return this.m.grade(op.nu || 16, op.nv || 20, (u, v, r) => {
      const x = lerp(op.v0 ?? 0, op.v1 ?? 1, v); curva.getPoint(x, c); curva.getTangent(x, t);
      la.crossVectors(t, ref).normalize(); fr.crossVectors(la, t).normalize();
      const q = raio(x, v, u), a = Array.isArray(q) ? q : [q, q], k = ponta(v, op.e0 ?? 0, op.e1 ?? 0);
      r.copy(c).addScaledVector(la, Math.cos(u * TAU) * a[0] * k).addScaledVector(fr, Math.sin(u * TAU) * a[1] * k);
    }, op);
  }
  bola(mundo, x, y, z, rx, ry, rz, op) {
    return this.m.grade(op.nu || 16, op.nv || 12, (u, v, r) => {
      const t = v * Math.PI; r.set(x + Math.sin(u * TAU) * Math.sin(t) * rx, y + Math.cos(t) * ry, z + Math.cos(u * TAU) * Math.sin(t) * rz).applyMatrix4(mundo);
    }, op);
  }
  dobrar(r) { // leva um ponto do tronco em repouso para a pose
    const k = suave(M.quadril + 1, M.cintura + 6, r.y), b = r.clone().applyMatrix4(this.Mp); return r.applyMatrix4(this.Mq).lerp(b, k);
  }
  raio(y) { const [a, b] = tabela(TRONCO[this.fem ? 'mulher' : 'homem'], y), g = (this.p.barriga || 0) * Math.exp(-(((y - 48) / 8) ** 2)); return [(a + g * 0.8) * this.lT, (b + g) * this.lT]; }
  // casca do tronco entre duas alturas; u = 0 é a frente, 0,25 a esquerda dele
  tronco(y0, y1, folga, op) {
    return this.m.grade(op.nu || 40, op.nv || 24, (u, v, r) => {
      const y = lerp(y1, y0, v), [a, b] = this.raio(y), g = folga * (op.reto ? 1 : ponta(v, op.e0 ?? 0, op.e1 ?? 0)), s = Math.sin(u * TAU), c = Math.cos(u * TAU);
      const busto = this.fem ? 1.1 * Math.exp(-(((y - 57.5) / 2.6) ** 2)) * Math.max(0, c) : 0;
      this.dobrar(r.set(s * (a + g), y + (op.queda ? op.queda(u, v) : 0), c * (b + g) + busto));
    }, op);
  }
  // saia ou aba: elipse que abraça as pernas; a barra atrasa um quadro
  saia(y1, y0, raio, op) {
    const antes = this.pose.antes ? new Figura(this.p, this.pose.antes, this.m.id) : this, em = (f, y) => f.pernas.map((p) => { const [a, b] = y > p.j.y ? [p.q, p.j] : [p.j, p.t], k = Math.min(1, Math.max(0, (a.y - y) / Math.max(0.1, a.y - b.y))); return a.clone().lerp(b, k); });
    const perto = (f, y) => { const a = em(f, y + 4), b = em(f, y - 4); return em(f, y).map((p, i) => p.multiplyScalar(2).add(a[i]).add(b[i]).multiplyScalar(0.25)); }; // média em volta: joelho não vira bico no pano
    const cheio = (x, k) => Math.sign(x) * Math.abs(x) ** lerp(1, 0.74, k), [a0, b0] = this.raio(y1);
    return this.m.grade(op.nu || 56, op.nv || 24, (u, v, r) => {
      const y = lerp(y1, y0, v), at = v * 0.6, A = perto(this, y), B = perto(antes, y), P = [...A, ...[0, 1].map((i) => A[i].clone().lerp(B[i], at))], g = 6 + (op.aperta || 0);
      const zs = P.map((p) => p.z), xs = P.map((p) => p.x), k = suave(0, 0.4, v);
      const rx = Math.max(lerp(a0 + 0.9, raio, v ** 0.8), k * ((Math.max(...xs) - Math.min(...xs)) / 2 + g)), rz = Math.max(lerp(b0 + 0.9, raio * 0.84, v ** 0.8), k * ((Math.max(...zs) - Math.min(...zs)) / 2 + g));
      const cx = k * (Math.max(...xs) + Math.min(...xs)) / 2, cz = k * (Math.max(...zs) + Math.min(...zs)) / 2, dob = 1 + 0.05 * v * Math.cos(u * TAU * (op.pregas || 7) + 1);
      r.set(cheio(Math.sin(u * TAU), k) * rx * dob, y, cheio(Math.cos(u * TAU), k) * rz * dob);
      if (this.pose.vento) { const w = this.pose.vento * v * v; r.x *= 1 + 0.45 * w; r.z *= 1 + 0.45 * w; r.y += w * (6 + 2 * Math.sin(u * TAU * 5)); } // magia levanta o pano
      const q = r.clone().applyMatrix4(this.Mq); r.x += cx; r.z += cz; r.lerp(q, 1 - k); 
    }, op);
  }
  cinto(y, alt, op) { return this.tronco(y - alt / 2, y + alt / 2, op.folga ?? 1.5, { tipo: 'couro', nv: 4, queda: (u) => (op.cai || 0) * Math.sin(u * TAU), ...op }); }
  // peça pequena encostada no tronco, no ângulo u
  enfeite(u, y, rx, ry, rz, folga, op) {
    const [a, b] = this.raio(y), c = this.dobrar(V(Math.sin(u * TAU) * (a + folga), y, Math.cos(u * TAU) * (b + folga)));
    const m = new THREE.Matrix4().makeRotationY(u * TAU).premultiply(new THREE.Matrix4().extractRotation(y > M.cintura ? this.Mp : this.Mq)).setPosition(c);
    return this.bola(m, 0, 0, 0, rx, ry, rz, op);
  }
  perna(i, folga, op) {
    const p = this.pernas[i], g = this.lP;
    return this.cano([p.q, p.q.clone().lerp(p.j, 0.55), p.j, p.j.clone().lerp(p.t, 0.45), p.t], (x) => { const [r] = tabela([[0, 5.2], [0.3, 4.8], [0.5, 3.8], [0.66, 3.8], [1, 2.5]], x); return r * g + folga * (op.solta ? 1 + 0.5 * Math.sin(x * Math.PI) : 1); }, { ref: p.frente, tipo: 'manga', nv: 28, ...op });
  }
  // pé comprido e cano; `alto` é até onde sobe na canela (0 a 1)
  bota(i, { mat, sola, punho, alto = 0.55, folga = 1, laco, listra, tipo = 'couro', tom = 0 }) {
    const p = this.pernas[i], F = p.F, tam = this.fem ? 1.08 : 1.24;
    const g = this.fem ? 1 : 1.12, c = p.t.clone().lerp(p.j, alto), base = V(0, 3.2, -0.6).applyMatrix4(F);
    this.cano([c, p.t.clone().lerp(p.j, alto * 0.5), p.t.clone(), base], (x) => lerp(3.6, 2.9, suave(0, 0.8, x)) * g + folga * 0.7, { ref: p.frente, mat: laco ? (u, v) => (v > 0.25 && v < 0.85 && Math.floor(v * 9) % 2 && u > 0.12 && u < 0.38 ? laco : mat) : mat, tipo, tom, nv: 18 });
    this.m.grade(18, 24, (u, v, r) => { // do calcanhar ao bico
      const [w, h] = tabela([[0, 2.7, 4.6], [0.25, 3.3, 5.8], [0.5, 3.5, 4.9], [0.78, 3.9, 3.7], [1, 3.1, 2.8]], v), k = ponta(v, 0.14, 0.2), a = u * TAU, sn = Math.sin(a), y = sn > 0 ? sn * h * k : 0;
      r.set(Math.cos(a) * w * k * (sn > 0 ? 1 : 0.94), y + (v > 0.8 ? (v - 0.8) * 2.5 : 0), lerp(-4.4, 11.4, v)).multiplyScalar(tam).applyMatrix4(F);
    }, { mat: (u, v) => (u > 0.5 || u < 0.045 || u > 0.455 ? sola : listra && v > 0.42 && v < 0.8 && Math.floor(v * 12) % 2 ? listra : mat), tipo, tom });
    if (punho) this.cano([c.clone().addScaledVector(V().subVectors(p.j, p.t).normalize(), 1.4), c.clone().addScaledVector(V().subVectors(p.t, p.j).normalize(), 2.2)], (x) => 4.3 * g + folga * 0.7 + 0.5 * (1 - x), { ref: p.frente, mat: punho, tipo: 'couro', nv: 5 });
  }
  // braço: v de 0 (ombro) a 1 (punho)
  braco(i, folga, op) {
    const b = this.bracos[i], g = this.lB;
    return this.cano([b.o, b.o.clone().lerp(b.e, 0.5), b.e, b.e.clone().lerp(b.h, 0.5), b.h], (x) => { const [r] = tabela([[0, 3.7], [0.2, 3.3], [0.5, 2.5], [0.68, 2.6], [1, 1.9]], x); return r * g + folga * (op.boca ? 1 + op.boca * suave(op.v0 ?? 0, op.v1 ?? 1, x) : 1); }, { ref: b.frente, tipo: 'manga', nv: 24, e0: (op.v0 ?? 0) === 0 ? 0.12 : 0, ...op });
  }
  mao(i, op) {
    const b = this.bracos[i], g = this.p.forte ? 1.2 : this.fem ? 0.86 : 1;
    if (b.punho) { const q = g * b.punho; return this.cano([b.h.clone().addScaledVector(b.d, -0.6), b.h.clone().addScaledVector(b.d, 4.6 * q)], (x) => lerp(2, 2.7, suave(0, 0.5, x)) * q, { ref: b.frente, tipo: 'pele', nv: 10, e0: 0.1, e1: 0.35, ...op }); } // mão fechada
    const a = b.h.clone().addScaledVector(b.d, -0.6), c = b.h.clone().addScaledVector(b.d, 5 * g).addScaledVector(b.frente, 0.5);
    this.cano([a, c], (x) => { const [r, f] = tabela([[0, 1.7, 1.7], [0.45, 1.9, 2.6], [1, 1.5, 2]], x); return [r * g, f * g]; }, { ref: b.frente, tipo: 'pele', nv: 10, e0: 0.1, e1: 0.4, ...op });
    const pol = b.h.clone().addScaledVector(b.d, 1.2).addScaledVector(b.frente, 1.8);
    this.cano([pol, pol.clone().addScaledVector(b.d, 2.6 * g).addScaledVector(b.frente, 0.7)], () => 0.95 * g, { ref: b.frente, tipo: 'pele', nv: 6, nu: 8, e0: 0.3, e1: 0.4, ...op });
  }
  // capa: folha que nasce nos ombros e atrasa em relação ao corpo
  capa(op) {
    const fa = (this.pose.fase - 0.125) * TAU, an = this.pose.andar ? 1 : 0, comp = op.comprimento || 44;
    return this.m.grade(40, 26, (u, v, r) => {
      const x = (u - 0.5) * 2, larg = lerp(8.6, op.barra || 13, v ** 0.8), cai = v * comp, onda = Math.sin(x * 7 + 0.6) * 0.9 * v + an * Math.sin(fa * 2 - v * 3 + x) * 1.3 * v;
      const tras = 6.4 + 2.6 * Math.sin(Math.min(1, v * 1.6) * Math.PI / 2) + v * (2 + an * 7) - x * x * lerp(3.4, 4.5, v);
      const y = 66 - cai * (1 - an * 0.035 * v) - x * x * 1.2 * (1 - v);
      r.set(x * larg + an * Math.sin(fa) * 1.6 * v, y, -tras - onda);
      const q = r.clone().applyMatrix4(this.Mp); r.applyMatrix4(this.Mq).lerp(q, 1 - suave(0, 0.8, v));
    }, { tipo: 'dobra', ...op });
  }
  // ---- cabeça: centro do crânio em (0, 82, 0); raios perto de 12 ----
  cranio(y, fi, folga = 1, r = V()) { // y local de -11,6 (queixo) a 12
    const k = Math.min(1, Math.abs(y) / (y < 0 ? 11.8 : 12)), s = Math.sqrt(1 - k * k), q = y < 0 ? 1 - 0.2 * k * k : 1;
    return r.set(Math.sin(fi) * s * 11.7 * q * folga, M.cranio + y * folga, Math.cos(fi) * s * 11.2 * (y < 0 ? 1 - 0.06 * k : 1) * folga + 0.4);
  }
  cabeca() {
    const m = this.m;
    this.rosto = m.grade(32, 24, (u, v, r) => { this.cranio(Math.cos(v * Math.PI) * 11.8, u * TAU, 1, r).applyMatrix4(this.Mc); }, { mat: 'pele', tipo: 'pele', tom: 0.05 });
    for (const s of [1, -1]) this.bola(this.Mc, s * 11.3, M.cranio - 3.4, -0.6, 1.3, 2.5, 1.7, { mat: 'pele', tipo: 'pele' });
    this.cano([V(0, 65, -0.4).applyMatrix4(this.Mp), V(0, 73, 0).applyMatrix4(this.Mc)], () => (this.fem ? 2.7 : 3.3), { mat: 'pele', tipo: 'pele', tom: -0.3, nv: 6 });
  }
  // Mecha deitada no crânio: sai do redemoinho (atrás do topo) e desce até `ate` (y local),
  // no ângulo fi. abre = quanto a ponta foge da cabeça; torce = desvio de fi na ponta.
  mecha({ fi, ate, larg = 4, volume = 1.14, abre = 0, torce = 0, de = 0, grosso = 0.5, tom = 0, solta = 1, mat = 'cabelo' }) {
    if (this.p.coberto) { volume = Math.min(volume, 1.1); abre *= 0.4; grosso *= 0.4; } // cabelo achatado debaixo de turbante ou véu
    const an = this.pose.andar ? 1 : 0, fa = (this.pose.fase - 0.125) * TAU, W = this.Mc, f = V(), t = V(), q = V(), la = V(), n = V();
    const topo = V(0, 11.6 * volume, -3.2), C = V(0, M.cranio, 0), F = fi * TAU;
    const pt = (v, r) => {
      const k = lerp(de, 1, v), a = F + torce * TAU * k * k, s = Math.sin(Math.min(1, k * 1.25) * Math.PI / 2), y = k < 0.8 ? lerp(12, Math.max(ate, -1), 1 - Math.cos(k / 0.8 * Math.PI / 2)) : lerp(Math.max(ate, -1), ate, (k - 0.8) / 0.2);
      const eq = Math.sqrt(Math.max(0.05, 1 - (Math.max(0, y) / 12) ** 2)), vol = volume + 0.05 * Math.sin(k * Math.PI);
      r.set(Math.sin(a) * 11.7 * eq * vol, 0, Math.cos(a) * 11.4 * eq * vol); r.multiplyScalar(lerp(1, 0.92, Math.max(0, -y) / 14) );
      r.y = y * (y > 0 ? vol : 1); r.lerp(topo, (1 - s) ** 1.6 * 0.9);
      const fuga = abre * k ** 3; r.x += Math.sin(a) * fuga; r.z += Math.cos(a) * fuga;
      const so = solta * suave(0.55, 1, k) * suave(4, -8, ate) * an; r.y += so * 1.1 * Math.sin(fa * 2 + 0.5); r.x += so * 1.1 * Math.sin(fa); r.z -= so * 1.4;
      if (this.pose.leva) { const l = this.pose.leva, g = solta * suave(0.35, 1, k), w = this.pose.vento * g; r.x += l[0] * g + Math.sin(a) * w * 2.5; r.y += l[1] * g + w * (7 + 2 * Math.sin(fi * 40)); r.z += l[2] * g + Math.cos(a) * w * 2.5; }
      return r.add(C);
    };
    return this.m.grade(10, 14, (u, v, r) => {
      pt(v, r); pt(Math.min(1, v + 0.03), q); pt(Math.max(0, v - 0.03), t); f.subVectors(q, t).normalize(); n.subVectors(r, C).normalize(); la.crossVectors(f, n).normalize(); n.crossVectors(la, f);
      const l = larg * Math.max(0.03, Math.min(1, 0.45 + v * 1.6) * Math.min(1, ((1 - v) * 2.1) ** 0.8));
      r.addScaledVector(la, Math.cos(u * TAU) * l).addScaledVector(n, Math.sin(u * TAU) * l * grosso).applyMatrix4(W);
    }, { mat, tipo: 'cabelo', tom, semente: fi * 7.3 });
  }
  // touca por baixo das mechas: fim(fi) = y local da borda
  touca(fim, volume = 1.08, op = {}) {
    return this.m.grade(48, 20, (u, v, r) => {
      const y1 = fim((u + 0.5) % 1 - 0.5), y = lerp(12, y1, 1 - Math.cos(v * Math.PI / 2)); this.cranio(Math.max(-9, y), u * TAU, volume, r); if (y < -9) r.y = M.cranio + y;
      if (op.pico) r.z -= op.pico * Math.max(0, -Math.cos(u * TAU)) * Math.exp(-(((y - 5) / 6) ** 2)); r.applyMatrix4(this.Mc);
    }, { mat: 'cabelo', tipo: 'cabelo', tom: -0.2, ...op });
  }
  // mecha solta (barba, trança, bigode): três pontos em volta do centro do crânio
  fio(a, b, c, larg, op = {}) {
    const an = this.pose.andar ? 1 : 0, fa = (this.pose.fase - 0.125) * TAU, q = [a, b, c].map((p, i) => V(p[0] + i * 0.5 * an * Math.sin(fa) * (op.solta ?? 1), p[1] + M.cranio + i * 0.4 * an * Math.sin(fa * 2) * (op.solta ?? 1), p[2]).applyMatrix4(this.Mc));
    return this.cano(q, (x) => { const l = larg * Math.max(0.05, Math.min(1, 0.6 + x * 1.5) * Math.min(1, ((1 - x) * 1.9) ** 0.8)); return [l, l * (op.grosso || 0.6)]; }, { mat: 'cabelo', tipo: 'cabelo', nu: 12, nv: 14, semente: a[0] + 0.7, ...op });
  }
  noTronco(x, y, z) { return this.dobrar(V(x, y, z)); } // ponto do tronco em repouso levado para a pose
  // barba e bigode; `comp` é quanto desce do queixo
  barba(comp, larg) {
    for (const s of [1, -1]) {
      this.fio([10.6 * s, -3, 4], [10.4 * s, -10, 7.6], [6.4 * s, -12 - comp * 0.45, 10.4], larg * 0.85);
      this.fio([6.4 * s, -7.6, 8.4], [6.2 * s, -13, 11.6], [3 * s, -12 - comp * 0.8, 11.6], larg, { tom: 0.05 });
    }
    this.fio([0, -8.6, 9.4], [0, -13.5, 13], [0, -12 - comp, 12.4], larg * 1.1, { tom: 0.08 });
    for (const s of [1, -1]) this.fio([0.1 * s, -6.6, 11.3], [3.2 * s, -6.6, 11.6], [6.4 * s, -10, 9.8], larg * 0.4, { tom: 0.12, solta: 0.3 });
  }
  // chapéu ou elmo torneado: perfil [t, raio, altura, recuo], de fora para o topo
  chapeu(perfil, op) {
    perfil = perfil.map(([t, r, y, z = 0]) => [t, r, y, z]);
    const G = this.Mc.clone().multiply(gira(0, M.cranio + 4, 0, op.inclina || 0, 0, op.tomba || 0));
    return this.m.grade(48, 36, (u, v, r) => {
      const [a, y, z] = tabela(perfil, v), o = op.onda ? op.onda * Math.sin(u * TAU * 3 + 1) * Math.max(0, 1 - v * 3) : 0;
      r.set(Math.sin(u * TAU) * a, M.cranio + y + o, Math.cos(u * TAU) * a + z).applyMatrix4(G);
    }, { ...op });
  }
  // manto em volta dos ombros, por cima dos braços; `raio` vale na barra comprida
  manto(y0, raio, op) {
    const an = this.pose.andar ? 1 : 0, fa = (this.pose.fase - 0.125) * TAU, L = (this.fem ? 0.86 : this.lT) * (op.largo || 1);
    return this.m.grade(56, 26, (u, v, r) => {
      const y = lerp(67.4, y0, v), s = Math.sin(u * TAU), c = Math.cos(u * TAU), k = 1 + 0.045 * suave(0.2, 1, v) * Math.cos(u * TAU * (op.pregas || 8) + 1);
      const [a] = tabela([[18, raio], [48, 16], [57, 15.4], [62, 13.8], [65, 10.8], [67.4, 5]], y), [b] = tabela([[18, raio * 0.9], [48, 10.6], [57, 9.4], [62, 8.6], [65, 7], [67.4, 4.6]], y);
      const baixo = suave(50, 18, y) * an, fundo = lerp(1, op.fundo || 1, suave(63, 54, y)); r.set(s * a * L * k + 1.2 * baixo * Math.sin(fa), y + (op.barra ? op.barra(u) * v : 0), c * b * L * k * fundo - baixo * (3 + 1.2 * Math.sin(fa * 2)) - 0.4);
      this.dobrar(r);
    }, { tipo: 'dobra', ...op });
  }
}
