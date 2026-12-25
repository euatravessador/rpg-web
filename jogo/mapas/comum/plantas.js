// Plantas de folha comprida: coqueiro, samambaiaçu e tufos de folhas. A é o que montarMapa entrega às peças.
export function folhudas({ THREE, C, forma, galho, bolinha, matriz, mist }) {
  const fazFolha = (n) => { // folha arqueada, com nervura alta e pontas recortadas
    const pos = [], nor = [], ind = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = 0.32 * t - 0.95 * t * t, w = (i % 2 ? 0.19 : 0.11) * Math.sin(Math.PI * (0.16 + 0.82 * t)) + 0.012;
      pos.push(-w, y - w * 0.55, t + w * 0.4, 0, y, t, w, y - w * 0.55, t + w * 0.4); nor.push(-0.35, 0.85, 0.2, 0, 1, 0.1, 0.35, 0.85, 0.2);
      if (i) { const a = i * 3 - 3; ind.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ind); return g;
  }, folha = fazFolha(7), folhinha = fazFolha(4);
  const coroa = (id, x, y, z, r, n, l, [b, c], sobe = 0, miuda = false) => { for (let k = 0; k < n; k++) { const e = l * (0.85 + ((k * 7) % 4) * 0.08); forma(id, miuda ? folhinha : folha, matriz(x, y, z, r + k * 2.4, e, e * (0.75 + (k % 3) * 0.2), e, -sobe * (k % 3) * 0.3), (i, j, q) => mist(b, c, Math.min(1, q * 0.8 + (k % 3) * 0.14)), miuda && k > 1); } };
  return {
    coroa,
    coqueiro(id, q, y, cores, { h = 3.4 + q.v * 1.5, l = 1.9, pende = 0.9, n = 10, cocos = true, longe = false } = {}) {
      const p = (t) => [q.x + Math.sin(q.r) * pende * t * t, y - 0.15 + h * t, q.z + Math.cos(q.r) * pende * t * t], s = longe ? 2 : 4;
      for (let k = 0; k < s; k++) galho(id, p(k / s), p((k + 1) / s), 0.17 - k * 0.03 * (4 / s) * 0.7, (a, e) => mist(C.casca, C.cascaC, e < 0.2 ? 0 : 0.75));
      const [a, b, c] = p(1); coroa(id, a, b, c, q.r, longe ? 6 : n, l, cores, 1);
      if (cocos && !longe) for (let k = 0; k < 3; k++) forma(id, bolinha, matriz(a + Math.sin(k * 2.1) * 0.2, b - 0.16, c + Math.cos(k * 2.1) * 0.2, 0, 0.14), C.barroE);
    },
  };
}
