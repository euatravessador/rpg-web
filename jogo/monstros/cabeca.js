// A cabeça dos monstros: sem desenho e sem three.js. O relógio e a sorte vêm de fora, para repetir a mesma cena.
//   const b = criarBicho('tatu-bolota', cova, Math.random, mapa.anda);
//   a cada quadro: passar(b.lutador, agora); const q = pensar(b, { jogador: { x, z, lutador }, dt, agora, anda, outros });
//   if (q.mover) ({ x: b.x, z: b.z } = q.mover);  if (q.atacar) atacar(b.lutador, jogador.lutador, agora, sorte);
import { criarLutador, podeAgir, ritmoDeAndar, valorDoEstado } from '../regras/luta.js';
import { ESPECIES, fichaDaEspecie } from './especies.js';

const CORRENTE = 11;    // além do raio da cova, até onde persegue
const CURA = 0.25;      // parte da vida por segundo enquanto volta
const GOLPE = 0.45;     // segundos de pés plantados ao bater
const PASSEIO = 0.4;    // parte da velocidade ao passear
const CANSA = 4;        // segundos sem sair do lugar até desistir
const JOGADOR = 0.35;   // raio do jogador
const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const casa = (cova) => ({ x: cova.x + 0.5, z: cova.z + 0.5 }); // cova vem em quadradinho, como os pontos do mapa

function lugar(cova, sorte, anda) {
  const c = casa(cova);
  for (let i = 0; i < 12; i++) {
    const a = sorte() * Math.PI * 2, r = Math.sqrt(sorte()) * cova.raio, p = { x: c.x + Math.sin(a) * r, z: c.z + Math.cos(a) * r };
    if (anda(p.x, p.z)) return p;
  }
  return c;
}

// estado: 'passeia', 'persegue', 'volta' ou 'morto'
export function criarBicho(especie, cova, sorte, anda = () => true) {
  const e = typeof especie === 'string' ? ESPECIES[especie] : especie;
  return { especie: e, cova, sorte, ...lugar(cova, sorte, anda), rumo: sorte() * Math.PI * 2, estado: 'passeia', lutador: criarLutador(fichaDaEspecie(e)), destino: null, espera: sorte() * 4, plantado: 0, calmo: 0, travado: 0, menor: Infinity, desvio: 1, visto: 0, lado: sorte() * Math.PI * 2 };
}

// Um passo para (dx, dz) já com desvio: se a frente está fechada, acompanha a beira sempre pelo mesmo lado.
function passo(b, dx, dz, quanto, anda) {
  const a = Math.atan2(dx, dz);
  for (const d of [0, 0.5, 1, 1.5, 2, 2.4, -0.5, -1, -1.5, -2, -2.4]) {
    const v = b.desvio < 0 ? -d : d, p = { x: b.x + Math.sin(a + v) * quanto, z: b.z + Math.cos(a + v) * quanto };
    if (anda(p.x, p.z)) { if (v) b.desvio = Math.sign(v); return p; } // guarda o lado, para não ficar indo e vindo na quina
  }
  return null;
}
function ir(b, alvo, vel, dt, anda) {
  const d = longe(b, alvo); if (d < 1e-3 || !(vel > 0)) return null;
  const p = passo(b, alvo.x - b.x, alvo.z - b.z, Math.min(d, vel * dt), anda);
  if (p && d < b.menor - 0.05) { b.travado = 0; b.menor = d; } else b.travado += dt; // só conta avanço de verdade
  return p;
}
function mudar(b, estado) { b.estado = estado; b.destino = null; b.travado = 0; b.menor = Infinity; b.visto = b.lutador.ultimaLuta; }

// Empurrão para fora dos vizinhos, para a turma se espalhar em volta do jogador.
function folga(b, outros) {
  let x = 0, z = 0;
  for (const o of outros) {
    if (o === b || o.estado === 'morto') continue;
    const min = (b.especie.corpo + o.especie.corpo) * 1.05; let dx = b.x - o.x, dz = b.z - o.z, d = Math.hypot(dx, dz);
    if (d >= min) continue;
    if (d < 0.02) { dx = Math.sin(b.lado); dz = Math.cos(b.lado); d = 1; x += dx; z += dz; continue; } // no mesmo ponto: cada um sai para o seu lado
    const k = (min - d) / min; x += dx / d * k; z += dz / d * k;
  }
  return { x, z };
}

// Devolve { mover: lugar novo já livre ou null, atacar, rumo, estado, renasceu }.
// jogador: { x, z, lutador }; outros: os bichos por perto (pode ter o próprio), para não empilhar.
export function pensar(b, { jogador, dt, agora, anda, outros = [] }) {
  const e = b.especie, l = b.lutador, quer = (mais) => ({ mover: null, atacar: false, rumo: b.rumo, estado: b.estado, renasceu: false, ...mais });
  if (l.vida <= 0) {
    if (b.estado !== 'morto') { b.estado = 'morto'; b.renasce = agora + e.voltaEm; }
    if (agora < b.renasce) return quer();
    b.lutador = criarLutador(fichaDaEspecie(e), agora); Object.assign(b, lugar(b.cova, b.sorte, anda), { calmo: 0, espera: agora + 1 + b.sorte() * 3, plantado: 0 }); mudar(b, 'passeia');
    return quer({ renasceu: true });
  }
  const c = casa(b.cova), some = !jogador || jogador.lutador.vida <= 0 || valorDoEstado(jogador.lutador, 'invisivel', agora), dj = jogador ? longe(b, jogador) : Infinity;
  const dentro = !some && longe(jogador, c) < b.cova.raio + CORRENTE, vel = e.velocidade * ritmoDeAndar(l, agora);

  if (b.estado !== 'persegue') {
    const apanhou = l.ultimaLuta > b.visto; b.visto = l.ultimaLuta;
    if (dentro && (apanhou || (e.bravo && b.estado === 'passeia' && agora >= b.calmo && dj <= e.visao))) mudar(b, 'persegue');
  } else if (some || longe(b, c) > b.cova.raio + CORRENTE || dj > Math.max(e.visao * 2, CORRENTE) || b.travado > CANSA) { if (b.travado > CANSA) b.calmo = agora + 8; mudar(b, 'volta'); } // não alcança: só volta a olhar depois, ou se apanhar

  if (b.estado === 'persegue') {
    const f = folga(b, outros), forca = Math.hypot(f.x, f.z), alcance = l.ficha.alcance, perto = dj <= alcance * 0.92;
    if (agora >= b.plantado && dj > 1e-3) b.rumo = Math.atan2(jogador.x - b.x, jogador.z - b.z);
    if (dj <= alcance && podeAgir(l, agora)) { b.plantado = agora + (e.chefe ? GOLPE * 2 : GOLPE); b.travado = 0; b.menor = Infinity; return quer({ atacar: true }); }
    if (agora < b.plantado || !(vel > 0)) return quer();
    if (!perto) { // corre para o jogador, abrindo espaço dos vizinhos
      const ux = (jogador.x - b.x) / dj, uz = (jogador.z - b.z) / dj;
      return quer({ mover: ir(b, { x: b.x + (ux + f.x * 1.6) * dj, z: b.z + (uz + f.z * 1.6) * dj }, vel, dt, anda) });
    }
    b.travado = 0;
    if (dj < e.corpo + JOGADOR) return quer({ mover: passo(b, dj > 1e-3 ? b.x - jogador.x : Math.sin(b.lado), dj > 1e-3 ? b.z - jogador.z : Math.cos(b.lado), Math.min(vel * dt, 0.05), anda) }); // não fica em cima do jogador
    if (forca < 0.12) return quer();
    // já alcança: só escorrega em volta do jogador até sobrar espaço
    const tx = -(b.z - jogador.z) / dj, tz = (b.x - jogador.x) / dj, s = Math.sign(tx * f.x + tz * f.z) || Math.sign(Math.sin(b.lado)) || 1, q = Math.min(vel * dt * 0.6, forca);
    const p = { x: b.x + tx * s * q, z: b.z + tz * s * q };
    return quer({ mover: anda(p.x, p.z) ? p : null });
  }

  if (b.estado === 'volta') {
    l.vida = Math.min(l.ficha.vidaMax, l.vida + l.ficha.vidaMax * CURA * dt);
    if (longe(b, c) <= Math.max(0.6, b.cova.raio * 0.6)) { mudar(b, 'passeia'); b.espera = agora + 1 + b.sorte() * 2; return quer(); }
    if (b.travado > CANSA) { b.travado = 0; b.menor = Infinity; return quer({ mover: c }); } // preso atrás de algo: reaparece na cova
    const p = ir(b, c, vel * 1.2, dt, anda); if (p) b.rumo = Math.atan2(p.x - b.x, p.z - b.z);
    return quer({ mover: p });
  }

  // passeia: anda um pouco, para um pouco
  l.vida = Math.min(l.ficha.vidaMax, l.vida + l.ficha.vidaMax * CURA * dt * (agora - l.ultimaLuta > 3 ? 1 : 0));
  if (!b.destino) { if (agora < b.espera) return quer(); b.destino = lugar(b.cova, b.sorte, anda); b.travado = 0; b.menor = Infinity; }
  if (longe(b, b.destino) < 0.05 || b.travado > 1) { b.destino = null; b.espera = agora + 1.5 + b.sorte() * 4; return quer(); }
  const p = ir(b, b.destino, vel * PASSEIO, dt, anda); if (p) b.rumo = Math.atan2(p.x - b.x, p.z - b.z);
  return quer({ mover: p });
}
