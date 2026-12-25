// Campo dos Ipês, a saída sul. Interface combinada em docs/CONTRATOS.md, "Módulos da M1" e "Campo, monstros e telas de luta".
// O desenho comum está em ../comum/mapa.js; aqui fica só o que é deste campo: lajes, cactos, ruína e taboa.
import P, { RUINA, COLUNAS, naEntrada, riachoZ, riachoL } from './planta.js';
import * as Tex from '../capital/texturas.js';
import { montarMapa } from '../comum/mapa.js';

function serpente({ caixa, C }, id, x, y, z, s) { for (let k = 0; k < 9; k++) { const t = k / 8; caixa(id, x + Math.sin(t * 7) * s * 0.75, y + (0.5 - t) * s * 2.8, z, s * 0.36, s * 0.36, 0.02, C.ouro, 0, 0, t * 7); } }

const pecas = ({ C, lin, pedraCor, forma, bolinha, matriz, bloco, pedras, mist, galho, cilR }) => ({
  laje(q, y, id) { // lajes empilhadas e gastas, como nos chapadões
    let h = y - 0.15; for (let k = 0; k < 5; k++) { const w = 1.55 - k * 0.2 + ((q.v * (k + 2) * 9) % 1) * 0.35, e = 0.42 + 0.2 * ((q.v * (k + 5) * 5) % 1); forma(id, pedras[k & 3], matriz(q.x + Math.sin(q.r + k) * 0.16 * k, h + e * 0.45, q.z + Math.cos(q.r + k) * 0.16 * k, q.r + k * 1.1, w, e, w * 0.86), pedraCor(k % 2 ? C.laje : mist(C.laje, C.barro, 0.4), C.lajeE)); h += e * 0.92; }
    for (let k = 0; k < 3; k++) bloco(id, q.x + Math.sin(q.r + k * 2) * 1.6, y, q.z + Math.cos(q.r + k * 2) * 1.6, 0.26, k, k, C.laje, C.lajeE);
  },
  mandacaru(q, y, id) {
    const a = lin('#6d8f69'), b = lin('#93ad84'), cor = (x, h, z) => (Math.sin(Math.atan2(x, z) * 5) > 0 ? a : b), h = 1.5 + q.v * 0.8, tubo = (x, y0, z, l, r) => { forma(id, cilR, matriz(x, y0, z, 0, r, l, r), cor); forma(id, bolinha, matriz(x, y0 + l, z, 0, r, r, r), b); };
    tubo(q.x, y - 0.1, q.z, h, 0.21); for (const s of [1, -1]) { const x = q.x + Math.cos(q.r) * 0.48 * s, z = q.z + Math.sin(q.r) * 0.48 * s, b0 = y + h * (s > 0 ? 0.4 : 0.55); galho(id, [q.x, b0, q.z], [x, b0 + 0.1, z], 0.14, a); tubo(x, b0, z, h * 0.45, 0.14); }
    forma(id, bolinha, matriz(q.x, y + h + 0.16, q.z, 0, 0.1, 0.08, 0.1), C.pano);
  },
});

function enfeites(A) {
  const { THREE, C, forma, caixa, galho, bloco, cubo, cilR, bola, bolinha, matriz, vezes, mist, rnd, chamas } = A;
  const anel = new THREE.TorusGeometry(1, 0.34, 6, 14).rotateX(Math.PI / 2), bico = new THREE.OctahedronGeometry(1, 1);
  // ---- Ruína: roda de pedra quebrada, com arco na entrada ----
  {
    const { x, z, r } = RUINA, y0 = P.relevo(x, z), n = 44;
    const muro = (id, a, h0, h1, w, d, cor) => forma(id, cubo, matriz(x + Math.sin(a) * r, y0 + (h0 + h1) / 2, z + Math.cos(a) * r, a, w, h1 - h0, d), cor);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (naEntrada(px, pz)) continue;
      const id = `muro:${Math.floor(i / 7.4)}`, h = 0.7 + 2.6 * P.ruido(i / 3.1 + 5, 2), t = 0.95 + rnd() * 0.1, cor = vezes([0.6, 0.54, 0.48], t);
      muro(id, a, -0.4, 0.35, 1.45, 1.75, vezes(cor, 0.86)); muro(id, a, 0.35, h, 1.38, 1.25, cor); if (h > 1.4) muro(id, a, h, h + 0.22, 1.42, 1.5, vezes(cor, 1.12));
      if (rnd() < 0.5) { const e = r + (rnd() < 0.5 ? 1.35 : -1.35); caixa(id, x + Math.sin(a) * e, y0 - 0.1, z + Math.cos(a) * e, 0.7, 0.5, 0.6, vezes(cor, 1.05), rnd() * 3, 0.2); }
    }
    COLUNAS.forEach((c, i) => {
      const id = `muro:c${i >> 1}`, h = 0.8 + c.v * 2.4; caixa(id, c.x, y0 - 0.1, c.z, 1.25, 0.4, 1.25, [0.58, 0.53, 0.47]); forma(id, cilR, matriz(c.x, y0 + 0.3, c.z, i, 0.43, h, 0.43), [0.68, 0.62, 0.55]);
      if (c.v > 0.7) caixa(id, c.x, y0 + 0.3 + h, c.z, 1.15, 0.32, 1.15, [0.74, 0.68, 0.6]); else forma(id, cilR, matriz(c.x + 0.9, y0 + 0.36, c.z + 0.5, 1 + i, 0.4, 1.1, 0.4, Math.PI / 2), [0.62, 0.57, 0.5]);
    });
    // arco da porta: dois pilares com cabeça de cobra e a trave partida
    for (const s of [-1, 1]) {
      const pz = z + s * 3.1, px = x - r + 0.5, id = `muro:p${s}`;
      caixa(id, px, y0 - 0.2, pz, 1.7, 0.7, 1.7, [0.55, 0.5, 0.44]); caixa(id, px, y0 + 0.5, pz, 1.25, 2.9, 1.25, [0.66, 0.6, 0.53]); caixa(id, px, y0 + 3.4, pz, 1.6, 0.35, 1.6, [0.74, 0.68, 0.6]);
      caixa(id, px, y0 + 3.75, pz - s * 0.7, 0.95, 0.6, s > 0 ? 1.9 : 1.1, [0.62, 0.56, 0.5], 0, 0, 0);
      const a = `alto:cobra${s}`; const pele = (u, h, w) => (Math.sin(Math.atan2(u, w) * 9) > 0.2 ? C.escama : C.escamaE);
      [0.62, 0.5, 0.36].forEach((w, k) => forma(a, anel, matriz(px, y0 + 3.95 + k * 0.32, pz, k, w), pele));
      galho(a, [px, y0 + 4.5, pz], [px - 0.3, y0 + 5.3, pz], 0.24, C.escama);
      forma(a, bico, matriz(px - 0.62, y0 + 5.32, pz, 0, 0.62, 0.34, 0.42), (u) => mist(C.escama, C.escamaE, u < -0.2 ? 0 : 0.7));
      for (const e of [-1, 1]) { forma(a, bolinha, matriz(px - 0.6, y0 + 5.5, pz + e * 0.24, 0, 0.12), C.brasa); galho(a, [px - 0.3, y0 + 5.45, pz + e * 0.25], [px + 0.15, y0 + 5.75, pz + e * 0.45], 0.08, C.osso); }
      serpente(A, a, px, y0 + 2.1, pz + 0.66, 0.42);
    }
    chamas.push([x, y0 + 0.35, z, 1.5]); caixa('baixo:ruina', x, y0 - 0.1, z, 1.3, 0.3, 1.3, C.pedraE, 0.78); // fogo no centro da roda
    for (let k = 0; k < 9; k++) bloco('baixo:ruina', x + Math.sin(k * 0.7) * 0.95, y0, z + Math.cos(k * 0.7) * 0.95, 0.28, k, k, C.pedraE, C.queimada);
  }
}

function plantio({ rnd, planto, matriz, FLORES }) {
  for (let i = 0; i < 420; i++) { // taboa e aguapé na lagoa e no riacho
    const x = i < 330 ? 52 + rnd() * 28 : rnd() * 80, z = riachoZ(x) + (rnd() * 2 - 1) * (riachoL(x) + 1), a = P.naAgua(x, z);
    if (P.PONTES.some((p) => Math.abs(p.x - x) < 3)) continue;
    if (a > -0.1 && a < 0.75) planto('capim', matriz(x, P.AGUA - 0.1, z, rnd() * 6, 0.6, 1 + rnd() * 0.5, 0.6), [0.2, 0.3, 0.13], x, z);
    else if (a < -0.8 && i % 2) { const t = 0.22 + rnd() * 0.24; planto('folha', matriz(x, P.AGUA + 0.03, z, rnd() * 6, t, 1, t), [0.33, 0.45, 0.24], x, z); if (i % 5 === 0) planto('flor', matriz(x, P.AGUA - 0.08, z, 0, 0.9, 0.2, 0.9), FLORES[2], x, z); }
  }
}

const glslChao = `
        vec2 ru = vChao - vec2(${RUINA.x.toFixed(1)}, ${RUINA.z.toFixed(1)}); float rr = length(ru), an = atan(ru.y, ru.x);
        if (rr < 9.3) { // piso da ruína: pedra gasta, com a cobra enrolada até o fogo
          vec4 ped = texture2D(tPedra, vChao / ${Tex.LADO_PEDRA.toFixed(1)});
          float volta = abs(fract((rr - an * 0.255) / 1.6) - 0.5) * 1.6;
          vec3 piso = ped.rgb * vec3(0.72, 0.66, 0.62);
          piso = mix(piso, vec3(0.42, 0.22, 0.17), smoothstep(0.34, 0.26, volta) * smoothstep(1.2, 1.5, rr) * smoothstep(5.9, 5.6, rr) * 0.75);
          cor = mix(cor, piso, smoothstep(0.35, 0.6, ped.a - 0.35 * smoothstep(0.45, 0.7, mk.a) - 0.8 * smoothstep(8.2, 9.3, rr) + 0.1));
        }`;

export const criarCampo = async (THREE) => montarMapa(THREE, P, { pecas, enfeites, plantio, glslChao, marca: serpente, agua: { uv: (x, z) => [(z - riachoZ(x)) / 6, x / 6] } });
