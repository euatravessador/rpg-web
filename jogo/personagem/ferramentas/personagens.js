// Receita de cada boneco: cores (contorno e tons saem de cada uma, ver rampa em pintura.js) e o que se desenha,
// nesta ordem: `vestir` (roupa), `barba` e `chapeu`. Os dois últimos são opcionais. O rosto é um só, de cabelos/cabeca.py.
// `fio` é [cabelo, cor] da coleção de ../corpo/aparencia.js; morador usa só castanho, loiro, preto e às vezes branco.
// `mechas`: cor dos fios mais claros, para cabelo grisalho.
// `cobre`: o que a cobertura faz com o cabelo. 'chapeu' corta acima da aba (é o padrão de quem tem `chapeu` feito com f.chapeu);
// 'capuz' deixa só a franja, dentro da cabeça.
// A roupa de outra região troca `vestir` e `chapeu` e herda corpo, barba e cabelo: ver trajes.js.
import { M } from './figura.js';
import { V, TAU, suave } from './malha.js';
// A perna troca de cor na coxa (moradora, bárbaro, maga) para o joelho erguido virar dobra do pano de cima, e não mancha.
const PELE = ['#4a2822', '#8a4a3a', '#ae5f48', '#da8666', '#eba47f', '#f6c6a2', '#fad3b3', '#ffe6cf']; // a mesma de cabelos/cabeca.py
const PELE_MORENA = ['#4a2a22', '#8a5540', '#ae7254', '#c98e6b', '#dba683', '#f0c6a4'];
const PELE_ESCURA = ['#3a221e', '#643f32', '#805341', '#9b6950', '#b38062', '#d0a180'];
const PELE_ROSADA = ['#5e302c', '#ad6c60', '#d6957f', '#edb89e', '#f8d0b8', '#ffe5d3'];
export const frente = (u) => Math.abs((u + 0.5) % 1 - 0.5); // 0 na frente, 0,5 atrás

// O jogador: homem e mulher vestem a mesma roupa. Sem cabelo na folha; ver "Cabelo por cima" em corpo/bonecos.js.
const AVENTURA = {
  jogador: true, contorno: 0.8,
  cores: { pele: PELE, faixa: '#c04444', camisa: '#efe2c8', colete: '#4468a8', barra: '#d6a260', calca: '#c49c82', couro: '#80503a', bota: '#9c6042', sola: '#55362c', punho: '#d09860', metal: '#ecc478' },
  vestir(f) {
    const fem = f.fem;
    for (const i of [0, 1]) {
      f.perna(i, fem ? 0.35 : 0.6, { mat: 'calca', tipo: 'pano', solta: fem ? 0 : 1 });
      f.bota(i, { mat: 'bota', sola: 'sola', punho: 'punho', alto: 0.62, folga: fem ? 0.9 : 1.3 });
      if (fem) { // tira com fivela na canela, do lado de fora
        const p = f.pernas[i], c = (k) => p.t.clone().lerp(p.j, k), rumo = V(i ? -0.9 : 0.9, 0, 0.45).transformDirection(p.F), q = c(0.3);
        f.cano([c(0.37), c(0.23)], () => 3.8, { ref: p.frente, mat: 'punho', tipo: 'couro', nv: 3 });
        for (const [r, d, mat] of [[2.3, 2.6, 'metal'], [1.1, 4.3, 'couro']]) { const o = q.clone().addScaledVector(rumo, d); f.bola(new f.Mp.constructor(), o.x, o.y, o.z, r, r, r, { mat, tipo: 'pano', tom: mat === 'metal' ? 0.25 : -0.2 }); }
      }
      f.braco(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.4 });
      f.braco(i, 0.7, { mat: 'camisa', tipo: 'pano', v1: fem ? 0.44 : 0.52, boca: fem ? 0.5 : 0.3, e1: fem ? 0.3 : 0.12 });
      f.braco(i, 0.7, { mat: 'couro', v0: 0.72, v1: 0.98, tipo: 'couro' });
      f.mao(i, { mat: 'pele' });
    }
    f.tronco(38, 66, fem ? 0.9 : 0.4, { mat: (u, v) => (v > 0.62 && (fem || frente(u) > 0.08) ? null : 'camisa') });
    // colete aberto no peito, com barra clara
    f.saia(48, 34.5, fem ? 9.9 : 9.4, { mat: (u, v) => (!fem && Math.abs(u - 0.5) > 0.48 ? null : v > 0.84 ? 'barra' : 'colete'), aperta: fem ? 1 : 0.6, tipo: 'pano' });
    f.tronco(47, 65, 1.1, { mat: (u, v) => { const a = frente(u), g = fem ? 0.03 + 0.12 * (1 - suave(0.3, 0.66, v)) : 0.035 + 0.10 * (1 - v) ** 1.5; return a < g ? null : a < g + 0.022 ? 'barra' : 'colete'; } });
    f.tronco(62.6, 68, 2.1, { mat: 'faixa', e0: 0.5, e1: 0.5, nv: 12, tom: -0.16 }); // lenço no pescoço
    f.enfeite(0.02, 62.2, 2.6, 2.4, 1.4, 1.9, { mat: 'faixa', tom: -0.1 });
    f.cinto(fem ? 48.6 : 47.8, 3.4, { mat: 'punho', folga: fem ? 1.3 : 1.9 });
    f.enfeite(0, fem ? 48.6 : 47.8, 1.7, 1.7, 0.6, fem ? 1.3 : 1.8, { mat: 'metal', tipo: 'metal' });
  },
};

// Barba cheia em volta do queixo, de orelha a orelha, com mechas por cima: `comp` é quanto passa do queixo e `ponta` a largura que sobra embaixo.
function barbaCheia(f, comp, ponta, { abre = 1.45, larg = 2, rente = 1, meio = 'cabelo' } = {}) { // meio: cor dos fios do queixo
  const an = f.pose.andar ? Math.sin((f.pose.fase - 0.125) * TAU) : 0, cima = (a) => -7.2 + 5 * a ** 3, baixo = (a) => -8.6 + 4.2 * a ** 3 - (comp + 2.6) * (1 - a ** 1.8);
  const ponto = (a, y, sai) => { // a de -1 (orelha) a 1; y a partir do meio do crânio
    const t = Math.max(0, (-9 - y) / (comp + 3)), R = 12 - 2.4 * t + sai, fi = a * abre;
    return [Math.sin(fi) * R * rente * (1 - (1 - ponta) * suave(-0.1, 1, t)) + an * t * 0.8, y, Math.cos(fi) * R];
  };
  f.m.grade(44, 20, (u, v, r) => { const a = u * 2 - 1, c = cima(Math.abs(a)), [x, y, z] = ponto(a, c + (baixo(Math.abs(a)) - c) * v, 0); r.set(x, M.cranio + y, z).applyMatrix4(f.Mc); }, { mat: 'cabelo', tipo: 'cabelo', tom: -0.02 });
  [-0.84, 0.84, -0.6, 0.6, -0.36, 0.36, -0.13, 0.13].forEach((a, k) => {
    const c = cima(Math.abs(a)) - 0.6, b = baixo(Math.abs(a)) - 1.6 - (k % 3) * 0.5;
    f.fio(ponto(a, c, 0.2), ponto(a, (c + b) / 2, 0.9), ponto(a * 0.9, b, 0.4), larg, { mat: Math.abs(a) < 0.5 ? meio : 'cabelo', tom: k % 4 < 2 ? 0.2 : 0.34, solta: 0 });
  });
}
// bigode: larg de cada lado do nariz, `cai` = quanto a ponta desce
const bigode = (f, larg, grosso, cai, tom = 0.02, sai = 0) => { for (const s of [1, -1]) f.fio([0.1 * s, -6.5, 10 + sai], [larg * 0.55 * s, -6.6, 9.8 + sai], [larg * s, -6.6 - cai, 8.6 + sai], grosso, { solta: 0, tom }); };
// O Mestre das Classes leva em toda cidade: seis insígnias no peito, uma de cada arma, emblema nas costas, livro e pergaminhos no cinto e uma ombreira só.
export const INSIGNIAS = { i1: '#d2453c', i2: '#4a86d0', i3: '#f0e6c8', i4: '#4fa85a', i5: '#e07a2c', i6: '#9a68c4' };
export function mestria(f, { folga = 1.6, cinto = 4.6 } = {}) {
  const peca = (u, y, r, k, mat) => f.enfeite(u, y, r, r, 0.7, k, { mat, tipo: 'pano', nu: 12, nv: 8 });
  [[61.4, 0.07], [57, 0.08], [52.6, 0.09]].forEach(([y, u], k) => [u, -u].forEach((x, j) => { peca(x, y, 2.2, folga, 'ouro'); peca(x, y, 1.6, folga + 0.8, `i${k * 2 + j + 1}`); }));
  peca(0.5, 58, 4, folga, 'ouro'); peca(0.5, 58, 3, folga + 0.6, 'vinho'); f.enfeite(0.5, 58, 0.8, 3, 0.5, folga + 1.4, { mat: 'ouro' }); f.enfeite(0.5, 58, 2.2, 0.8, 0.5, folga + 1.4, { mat: 'ouro' });
  f.enfeite(0.23, 42.2, 3, 3.8, 1.5, cinto, { mat: 'vinho', tipo: 'couro' }); f.enfeite(0.23, 42.2, 0.8, 3.9, 1.6, cinto + 0.2, { mat: 'ouro' }); // livro
  for (const [u, y] of [[-0.2, 41.6], [-0.27, 43]]) { f.enfeite(u, y, 1.5, 5.6, 1.5, cinto, { mat: 'papel' }); f.enfeite(u, y, 1.7, 0.9, 1.7, cinto + 0.1, { mat: 'vinho' }); }
}
export function ombreiraDeMestre(f, mat, borda) { // no braço direito, em três lâminas
  const b = f.bracos[1], d = b.e.clone().sub(b.o).normalize();
  for (let k = 2; k >= 0; k--) f.cano([b.o.clone().addScaledVector(d, k * 2.7 - 3.2), b.o.clone().addScaledVector(d, k * 2.7 + 2.8)].map((p) => p.add(V(-1.6, 0.4, 0).transformDirection(f.Mp).multiplyScalar(1.6))), () => 5.6 - k * 0.4, { ref: b.frente, mat: (u, v) => (v > 0.76 ? borda : mat), tipo: 'metal', e0: 0.55, nv: 12 });
}
// faixa de pano na testa, por cima do cabelo
export const faixaNaTesta = (f) => f.chapeu([[0, 12.8, 1.2], [0.3, 13.6, 1.6], [0.7, 13.6, 4], [1, 12.8, 4.4]], { mat: 'faixa', inclina: -0.14 });

export const PERSONAGENS = [
  { ...AVENTURA, id: 'aventureiro', nome: 'Aventureiro' },
  { ...AVENTURA, id: 'aventureira', nome: 'Aventureira', feminino: true },
  {
    id: 'moradora', nome: 'Moradora', feminino: true,
    fio: ['tranca-coroa', 'castanho'],
    cores: {
      pele: PELE,
      blusa: '#efe3cb', vestido: '#ad5f5a', barra: '#d9b98c', avental: '#eadfc9', corpete: '#86564a', fita: '#c98a4a', bota: '#7a4d3a', sola: '#4a3029', meia: '#d8c7ac', punho: '#a67856', metal: '#d8b468',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.3, { mat: (u, v) => (v < 0.6 && u > 0.06 && u < 0.44 ? 'avental' : 'meia') });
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
  },
  {
    id: 'cavaleiro', nome: 'Cavaleiro',
    fio: ['longo-ondulado', 'loiro'],
    cores: {
      pele: PELE,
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
  },
  {
    id: 'maga', nome: 'Maga', feminino: true,
    fio: ['ondulado-com-franja', 'loiro'],
    cores: {
      pele: PELE_ROSADA,
      manto: '#776a9c', escuro: '#574d74', barra: '#d8b878', vestido: '#d9cbd6', meia: '#efe4d4', bota: '#6d5068', sola: '#43323e', gema: '#7fb0b4', couro: '#8c6248',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.2, { mat: (u, v) => (v < 0.5 && u > 0.06 && u < 0.44 ? 'vestido' : 'meia') });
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
    chapeu(f) {
      f.chapeu([[0, 20.5, 3.4], [0.3, 15, 6.2], [0.45, 14.2, 9], [0.62, 10.8, 14], [0.8, 6.4, 18.6, -2], [0.92, 3.4, 20.6, -6], [1, 0.1, 18.6, -11.5]], { mat: (u, v) => (v < 0.05 || (v > 0.31 && v < 0.41) ? 'barra' : 'manto'), inclina: -0.13, tomba: 0.05, onda: 0.9 });
      f.bola(f.Mc, 8, 92.6, 12.6, 2, 2, 1.3, { mat: 'gema', tipo: 'metal' });
    },
  },
  {
    id: 'cacadora', nome: 'Caçadora', feminino: true,
    fio: ['tranca-lateral', 'castanho'],
    cores: {
      pele: PELE_MORENA,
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
      f.tronco(47, 66, 0.4, { mat: 'camisa' });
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
  },
  {
    id: 'guarda', nome: 'Guarda da cidade',
    fio: ['curto-classico', 'castanho'],
    cores: {
      pele: PELE_MORENA,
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
    barba(f) {
      bigode(f, 6, 1.1, 1.4);
    },
    chapeu(f) {
      f.chapeu([[0, 17.4, 2.2], [0.3, 13.8, 4.6], [0.38, 13.6, 6], [0.5, 13.2, 9], [0.62, 12, 11.8], [0.74, 10, 14.2], [0.87, 6.4, 16.4], [1, 0.1, 17.4]], { mat: (u, v) => (v < 0.05 || (v > 0.33 && v < 0.41) ? 'ouro' : v > 0.41 && frente(u) < 0.022 ? 'ouro' : 'ferro'), tipo: 'metal', inclina: -0.1, tom: -0.1 });
      for (const s of [1, -1]) f.fio([10.6 * s, 2, 3], [11 * s, -6, 4], [2 * s, -12.4, 7.6], 0.9, { mat: 'couro', tipo: 'couro', solta: 0 });
    },
  },
  {
    id: 'andarilho', nome: 'Andarilho encapuzado',
    fio: ['franja-desfiada', 'preto'], cobre: 'capuz',
    cores: {
      pele: PELE_MORENA,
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
      f.touca((x) => 6.6 - 22 * Math.min(1, Math.max(0, (Math.abs(x) - 0.14) / 0.1)) ** 1.5, 1.25, { mat: (u, v) => (v > 0.95 ? 'remendo' : v > 0.88 && frente(u) < 0.3 ? 'forro' : 'manto'), tipo: 'dobra', tom: 0.06, pico: 5 });
    },
  },
  {
    id: 'barbaro', nome: 'Bárbaro',
    fio: ['cabeludo-selvagem', 'castanho'],
    cores: {
      pele: PELE_MORENA,
      pelo: '#8f7460', peloClaro: '#b89c80', avental: '#8d5c42', costura: '#d0a874', calca: '#77705f', couro: '#6c4a38', bota: '#6a4b3a', sola: '#3e2f2a', metal: '#b9b4a8', faixa: '#5f7f94',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.6, { mat: (u, v) => (v < 0.55 && u > 0.06 && u < 0.44 ? 'avental' : 'calca'), solta: 0.8 });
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
    barba(f) {
      barbaCheia(f, 9, 0.7); bigode(f, 9.4, 1.7, 1.8, 0.42, 2.2);
    },
    cobre: '', chapeu: faixaNaTesta,
  },
  {
    id: 'comerciante', nome: 'Comerciante',
    fio: ['cacheado-volumoso', 'castanho'],
    cores: {
      pele: PELE_ROSADA,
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
    barba(f) {
      bigode(f, 7, 1.5, -0.4);
    },
    chapeu(f) {
      f.chapeu([[0, 20.5, 1.6], [0.4, 15, 4.8], [0.46, 14.8, 6], [0.66, 13.6, 11.4], [0.84, 8.6, 14], [1, 0.1, 14.6]], { mat: (u, v) => (v > 0.44 && v < 0.56 ? 'fita' : 'palha'), tipo: 'manga', inclina: -0.17, tomba: -0.05, onda: 0.5 });
    },
  },
  {
    id: 'sabio', nome: 'Sábio',
    fio: ['longo-liso', 'branco'],
    cores: {
      pele: PELE_ROSADA,
      toga: '#6f9490', escuro: '#50706f', estola: '#e6dcc0', ouro: '#c8a55e', sobre: '#8a6a58', bota: '#75563f', sola: '#43342c', couro: '#7e5a42', livro: '#9c5248',
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.2, { mat: 'toga' }); f.bota(i, { mat: 'bota', sola: 'sola', alto: 0.2, folga: 0.4 });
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
    barba(f) {
      barbaCheia(f, 17, 0.2); bigode(f, 8, 1.4, 5, 0.42, 2.2);
    },
  },
  {
    id: 'aprendiz', nome: 'Aprendiz', feminino: true, escala: 0.9,
    fio: ['cachos-em-camadas', 'preto'], cobre: '',
    cores: {
      pele: PELE_ESCURA,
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
    chapeu(f) {
      for (const s of [1, -1]) f.bola(f.Mc, 7.4 + 3.2 * s, 93.6 - 1.8 * s, 8.4, 3.4, 2.4, 1.7, { mat: 'laco' });
      f.bola(f.Mc, 7.4, 93.6, 9.4, 1.4, 1.5, 1.4, { mat: 'barra' });
    },
  },
  {
    id: 'teleporte', nome: 'Mulher do teleporte', feminino: true,
    fio: ['coque-alto', 'preto'],
    cores: {
      pele: PELE_MORENA,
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
    barba(f) { // travessa em arco com três cristais, presa atrás do coque: está nela em toda cidade
      const arco = (a, r = 12) => [Math.sin(a) * r, 88.5 + Math.cos(a) * r, -7.6];
      f.cano([-1.5, -0.8, 0, 0.8, 1.5].map((a) => V(...arco(a)).applyMatrix4(f.Mc)), () => 1.15, { mat: 'prata', tipo: 'metal', nv: 30, nu: 10 });
      for (const a of [-0.8, 0, 0.8]) f.bola(f.Mc, ...arco(a, 13), a ? 1.7 : 2.2, a ? 2.1 : 2.8, 1.7, { mat: 'luz', tipo: 'metal' });
    },
  },
  {
    id: 'mestre', nome: 'Mestre das Classes',
    fio: ['topete-alto', 'preto'], mechas: 'cinza-claro',
    cores: {
      pele: PELE,
      casaco: '#4d4a5c', vinho: '#96383f', camisa: '#e6dcc8', ouro: '#d6a94e', calca: '#665c5e', couro: '#7d5238', couroClaro: '#ad7c4c', bota: '#5b4238', sola: '#352a2a', papel: '#efe2c0', grisalho: '#7b7078', ...INSIGNIAS,
    },
    vestir(f) {
      for (const i of [0, 1]) {
        f.perna(i, 0.5, { mat: (u, v) => (v < 0.5 && u > 0.06 && u < 0.44 ? 'casaco' : 'calca') });
        f.bota(i, { mat: 'bota', sola: 'sola', punho: 'ouro', alto: 0.72, folga: 1.1 });
        f.braco(i, 0.9, { mat: (u, v) => (v > 0.92 ? 'ouro' : v > 0.76 ? 'vinho' : 'casaco'), v1: 0.86, boca: 0.5 });
        f.mao(i, { mat: 'couro', tipo: 'couro' });
      }
      f.tronco(44, 66, 0.5, { mat: 'camisa' });
      // casaco comprido, aberto na frente, com forro vinho e barra dourada
      f.saia(49.4, 12, 13.4, { mat: (u, v) => { const a = frente(u), g = 0.02 + 0.075 * v; return a < g ? null : v > 0.95 || a < g + 0.016 ? 'ouro' : a < g + 0.05 ? 'vinho' : 'casaco'; }, tipo: 'dobra', aperta: 2.4, pregas: 8, nu: 110, nv: 48 });
      f.tronco(47.6, 65.6, 1.3, { mat: (u, v) => { const a = frente(u), g = 0.05 * (1 - v); return a < g ? null : a < g + 0.02 ? 'ouro' : 'casaco'; }, nu: 100 });
      f.cinto(48.6, 4, { mat: 'vinho', folga: 1.9, tipo: 'dobra' }); f.cinto(48.6, 1.6, { mat: 'couroClaro', folga: 2.5 }); f.enfeite(0, 48.6, 2.1, 2, 0.8, 2.8, { mat: 'ouro', tipo: 'metal' });
      f.tronco(63, 70.4, 2.6, { mat: (u, v) => { const a = frente(u); return a < 0.1 ? null : v < 0.16 || a < 0.125 ? 'ouro' : 'vinho'; }, nv: 14, nu: 80 }); // gola alta
      ombreiraDeMestre(f, 'casaco', 'ouro'); mestria(f);
    },
    barba(f) { barbaCheia(f, 0.4, 0.85, { abre: 1.2, larg: 1.3, rente: 0.76, meio: 'grisalho' }); bigode(f, 5.4, 1, 1.4, 0.1, 1.8); }, // aparada, rente ao queixo
  },
];
