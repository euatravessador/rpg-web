// Por onde andar: só contas, sem three.js, para testar fora do navegador.
// Posições em unidades do mundo; o quadradinho (x, z) vai de x a x + 1 e tem centro em x + 0.5.

const CORPO = 0.28; // meia largura do boneco no chão
const RETA = 1, QUINA = Math.SQRT2;

export function criarCaminho(tamanho, anda, fechados = []) {
  const N = tamanho, livre = new Uint8Array(N * N);
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) livre[z * N + x] = anda(x, z) ? 1 : 0;
  for (const p of fechados) livre[Math.floor(p.z) * N + Math.floor(p.x)] = 0;

  const pisa = (x, z) => x >= 0 && z >= 0 && x < N && z < N && livre[z * N + x] === 1;
  const passaDiagonal = (x, z, i, j) => pisa(x + i, z + j) && (!i || !j || (pisa(x + i, z) && pisa(x, z + j)));

  // cada região ligada recebe um número: "alcançável" = mesma região
  const regiao = new Int16Array(N * N);
  for (let s = 0, n = 0; s < N * N; s++) {
    if (!livre[s] || regiao[s]) continue;
    const fila = [s]; regiao[s] = ++n;
    while (fila.length) {
      const k = fila.pop(), x = k % N, z = (k - x) / N;
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = (z + j) * N + x + i;
        if (pisa(x + i, z + j) && !regiao[q]) { regiao[q] = n; fila.push(q); }
      }
    }
  }

  const cabe = (x, z, c = CORPO) => pisa(Math.floor(x - c), Math.floor(z - c)) && pisa(Math.floor(x + c), Math.floor(z - c))
    && pisa(Math.floor(x - c), Math.floor(z + c)) && pisa(Math.floor(x + c), Math.floor(z + c));

  function retaLivre(a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.05);
    for (let k = 0; k <= n; k++) { const t = n ? k / n : 0; if (!cabe(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false; }
    return true;
  }

  // Centro do quadradinho livre mais próximo de (x, z) que se alcança saindo de "de".
  // perto: quanto pesa também estar perto de quem anda (evita atravessar o rio por causa de um dedo na água).
  function livreMaisProximo(x, z, de, perto = 0.01) {
    const r = regiao[Math.floor(de.z) * N + Math.floor(de.x)];
    let melhor = null, nota = Infinity;
    if (pisa(Math.floor(x), Math.floor(z)) && regiao[Math.floor(z) * N + Math.floor(x)] === r) return { x: Math.floor(x) + 0.5, z: Math.floor(z) + 0.5 };
    for (let k = 0; k < N * N; k++) {
      if (!livre[k] || regiao[k] !== r) continue;
      const cx = (k % N) + 0.5, cz = Math.floor(k / N) + 0.5, q = Math.hypot(cx - x, cz - z);
      if (q >= nota) continue;
      const n = q + perto * Math.hypot(cx - de.x, cz - de.z);
      if (n < nota) { nota = n; melhor = { x: cx, z: cz }; }
    }
    return melhor;
  }

  // A* de 8 lados, sem cortar quina.
  const custo = new Float32Array(N * N), pai = new Int32Array(N * N), visto = new Int32Array(N * N);
  let vez = 0, monte = [], notas = [];
  function entra(k, f) {
    let i = monte.length; monte.push(k); notas.push(f);
    while (i) { const p = (i - 1) >> 1; if (notas[p] <= f) break; monte[i] = monte[p]; notas[i] = notas[p]; i = p; }
    monte[i] = k; notas[i] = f;
  }
  function sai() {
    const topo = monte[0], k = monte.pop(), f = notas.pop(), n = monte.length;
    if (n) {
      let i = 0;
      for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && notas[c + 1] < notas[c]) c++; if (notas[c] >= f) break; monte[i] = monte[c]; notas[i] = notas[c]; i = c; }
      monte[i] = k; notas[i] = f;
    }
    return topo;
  }
  // Devolve os pontos a seguir (sem o de partida), já alisados; [] se já está lá; null se não há caminho.
  // folga > 0: basta chegar a essa distância do alvo, sem pisar nele.
  function achar(de, ate, folga = 0) {
    const ax = Math.floor(ate.x), az = Math.floor(ate.z), sx = Math.floor(de.x), sz = Math.floor(de.z);
    if (!pisa(sx, sz) || (!folga && !pisa(ax, az))) return null;
    const falta = (x, z) => { const a = Math.abs(x - ax), b = Math.abs(z - az); return Math.max(0, Math.max(a, b) + (QUINA - 1) * Math.min(a, b) - folga * 1.1); };
    const chegou = (x, z) => (folga ? (x !== ax || z !== az) && Math.hypot(x - ax, z - az) <= folga : x === ax && z === az);
    vez++; monte = []; notas = [];
    const s = sz * N + sx; custo[s] = 0; pai[s] = -1; visto[s] = vez; entra(s, falta(sx, sz));
    let fim = -1;
    while (monte.length) {
      const k = sai(), x = k % N, z = (k - x) / N;
      if (visto[k] === -vez) continue;
      visto[k] = -vez;
      if (chegou(x, z)) { fim = k; break; }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        if ((!i && !j) || !passaDiagonal(x, z, i, j)) continue;
        const q = (z + j) * N + x + i, c = custo[k] + (i && j ? QUINA : RETA);
        if (visto[q] === -vez || (visto[q] === vez && custo[q] <= c)) continue;
        visto[q] = vez; custo[q] = c; pai[q] = k; entra(q, c + falta(x + i, z + j));
      }
    }
    if (fim < 0) return null;
    const bruto = [];
    for (let k = fim; k >= 0; k = pai[k]) bruto.push({ x: (k % N) + 0.5, z: Math.floor(k / N) + 0.5 });
    bruto.push({ x: de.x, z: de.z }); bruto.reverse();
    const liso = [];
    for (let i = 0; i < bruto.length - 1;) { // estica a linha: pula até o ponto mais longe que se vê
      let j = i + 1;
      for (let k = Math.min(bruto.length - 1, i + 40); k > j; k--) if (retaLivre(bruto[i], bruto[k])) { j = k; break; }
      if (Math.hypot(bruto[j].x - bruto[i].x, bruto[j].z - bruto[i].z) > 1e-3) liso.push(bruto[j]);
      i = j;
    }
    return liso;
  }

  // Anda em linha reta sem entrar em parede: escorrega ao longo dela e contorna a quina que só pega o ombro.
  // Muda pos; devolve quanto andou.
  function deslizar(pos, rumo, distancia) {
    const c = cabe(pos.x, pos.z) ? CORPO : 0.02; // no meio de uma rota ele pode estar rente demais à quina
    const x0 = pos.x, z0 = pos.z, n = Math.max(1, Math.ceil(distancia / 0.05)), p = distancia / n;
    const dx = Math.sin(rumo) * p, dz = Math.cos(rumo) * p;
    const tenta = (i, j) => { if (Math.hypot(i, j) < p * 0.05 || !cabe(pos.x + i, pos.z + j, c)) return false; pos.x += i; pos.z += j; return true; };
    const quina = () => {
      for (const lado of [1, -1]) for (let o = 0.1; o <= 0.45; o += 0.1) {
        const i = -dz / p * lado, j = dx / p * lado;
        if (!cabe(pos.x + i * o, pos.z + j * o, c)) break;
        if (cabe(pos.x + i * o + dx / p * 0.15, pos.z + j * o + dz / p * 0.15, c)) return tenta(i * p, j * p);
      }
      return false;
    };
    for (let k = 0; k < n; k++) if (!tenta(dx, dz) && !tenta(dx, 0) && !tenta(0, dz) && !quina()) break;
    return Math.hypot(pos.x - x0, pos.z - z0);
  }

  return { pisa, cabe, retaLivre, livreMaisProximo, achar, deslizar };
}

// Anda por uma lista de pontos com velocidade constante. Muda pos e rota; devolve o rumo (radianos) ou null se não andou.
export function seguirRota(pos, rota, distancia) {
  let rumo = null;
  while (rota.length && distancia > 0) {
    const dx = rota[0].x - pos.x, dz = rota[0].z - pos.z, d = Math.hypot(dx, dz);
    if (d > 1e-4) rumo = Math.atan2(dx, dz);
    if (d <= distancia) { pos.x = rota[0].x; pos.z = rota[0].z; rota.shift(); distancia -= d; }
    else { pos.x += (dx / d) * distancia; pos.z += (dz / d) * distancia; distancia = 0; }
  }
  return rumo;
}
