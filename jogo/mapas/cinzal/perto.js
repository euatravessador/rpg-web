// Distância até a mais próxima de muitas linhas, sem olhar todas: cada pedaço do mapa guarda só as que podem ganhar ali. O resultado é exato.
// linhas: [a, b, meia largura]. Devolve (x, z) => distância até a beira, negativa em cima da linha.
export function maisPerto(linhas, lado = 3) {
  const conta = (x, z, [a, b, w]) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), u = x - a[0] - dx * t, v = z - a[1] - dz * t;
    return Math.sqrt(u * u + v * v) - w;
  };
  const guarda = new Map(), folga = lado * Math.SQRT2 + 1e-6;
  return (x, z) => {
    const i = Math.floor(x / lado), j = Math.floor(z / lado), k = (j + 500) * 1000 + i + 500; let l = guarda.get(k);
    if (!l) { const d = linhas.map((s) => conta((i + 0.5) * lado, (j + 0.5) * lado, s)), m = Math.min(...d) + folga; guarda.set(k, l = linhas.filter((_, n) => d[n] <= m)); }
    let m = Infinity; for (const s of l) { const d = conta(x, z, s); if (d < m) m = d; }
    return m;
  };
}
