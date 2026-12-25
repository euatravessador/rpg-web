// Peças e materiais dos esboços de cenário das regiões 2, 3 e 4. Não é mapa jogável: só o pedaço que a câmera vê.
// Eixos do jogo: leste = +x, sul = +z, 1 unidade = 1 quadradinho. A cena vai de -36 a 36, com o centro em (0, 0).
import * as Tex from '../../../jogo/mapas/capital/texturas.js';
import { sorteio, ruido } from '../../../jogo/mapas/capital/planta.js';
import { faixa, s01 } from '../../../jogo/mapas/comum/planta.js';
export { ruido, faixa, s01 };

const LADO = 72, M = LADO / 2;
export const mist = (a, b, t) => { t = Math.min(1, Math.max(0, t)); return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t); };
export const vezes = (a, k) => a.map((v) => v * k);
const canal = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const lin = (h) => [1, 3, 5].map((i) => canal(parseInt(h.slice(i, i + 2), 16) / 255));
const RUIDO = `float h2(vec2 p) { return fract(sin(dot(p, vec2(12.71, 31.17))) * 4375.5); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { return vn(p) * 0.55 + vn(p * 2.1 + 7.0) * 0.3 + vn(p * 4.3 + 3.0) * 0.15; }`;

// D: { altura(x,z), cor(x,z) => [r,g,b], mapa(x,z) => { brilho, pedra, onda, gelo }, barranco, luz, faz(A) }
export function montarCena(THREE, D) {
  const grupo = new THREE.Group(), tempo = { value: 0 }, foco = { value: new THREE.Vector3() }, rnd = sorteio(D.semente || 7), altura = D.altura || (() => 0), brilhoEm = (x, z) => D.mapa?.(x, z).brilho || 0;
  const texGrama = Tex.grama(THREE), texPedra = Tex.pedra(THREE), texAgua = Tex.agua(THREE);

  // ---- Massa: tudo que é sólido vira uma malha por material ----
  const massas = {}, massa = (id) => (massas[id] ||= { pos: [], nor: [], cor: [], uv: [], brasa: [], vento: [], ind: [] });
  const V = new THREE.Vector3(), N = new THREE.Vector3(), NM = new THREE.Matrix3(), base = new THREE.Matrix4(), T = new THREE.Matrix4();
  const matriz = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
  function local(x, y, z, ry, faz, e = 1, rx = 0, rz = 0) { const antes = base.clone(); base.multiply(matriz(x, y, z, ry, e, e, e, rx, rz)); faz(); base.copy(antes); } // desenha com a origem noutro lugar
  // cor: [r,g,b] ou (X, Y, Z, ny, y local) => cor. id: 'solido', 'luz' (acesa) ou 'pano' (balança)
  function forma(geo, m, cor, id = 'solido', vento = null) {
    const a = massa(id), p = geo.attributes.position, n = geo.attributes.normal, b = a.pos.length / 3; T.multiplyMatrices(base, m); NM.getNormalMatrix(T);
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i).applyMatrix4(T); N.fromBufferAttribute(n, i).applyMatrix3(NM).normalize();
      const c = typeof cor === 'function' ? cor(V.x, V.y, V.z, N.y, p.getY(i)) : cor, chao = V.y - altura(V.x, V.z), pe = id === 'luz' ? 1 : (0.7 + 0.3 * Math.min(1, Math.max(0, chao) / 0.9)) * (0.95 + 0.1 * ruido(V.x * 1.3 + 40, V.z * 1.3 + V.y * 1.7 + 40));
      a.pos.push(V.x, V.y, V.z); a.nor.push(N.x, N.y, N.z); a.cor.push(c[0] * pe, c[1] * pe, c[2] * pe);
      a.brasa.push(id === 'luz' ? 0 : brilhoEm(V.x, V.z) * Math.max(0, 1 - Math.max(0, chao) / 5) * (1 - 0.75 * Math.max(0, N.y)));
      const ax = Math.abs(N.x), ay = Math.abs(N.y), az = Math.abs(N.z); a.uv.push(...(ay > ax && ay > az ? [V.x, V.z] : ax > az ? [V.z, V.y] : [V.x, V.y])); if (id === 'pano') a.vento.push(vento ? vento(p.getX(i), p.getY(i)) : 0);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) a.ind.push(b + geo.index.getX(i)); else for (let i = 0; i < p.count; i++) a.ind.push(b + i);
  }

  // ---- Formas ----
  const guarda = new Map(), feita = (k, f) => { if (!guarda.has(k)) guarda.set(k, f()); return guarda.get(k); };
  // Caixa de canto arredondado, como barro ou neve socada. Medidas finais, base em y.
  const macia = (w, h, d, r = 0.12, fina = false) => feita(`m${w.toFixed(2)},${h.toFixed(2)},${d.toFixed(2)},${r},${fina}`, () => {
    r = Math.min(r, w / 2, h / 2, d / 2); const s = fina ? 3 : 5, g = new THREE.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position, n = g.attributes.normal, pos = (v, L) => { const k = Math.round((v + 0.5) * s), a = L / 2; return (fina ? [-a, -a + r, a - r, a] : [-a, -a + r * 0.35, -a + r, a - r, a - r * 0.35, a])[k]; };
    for (let i = 0; i < p.count; i++) { const q = [pos(p.getX(i), w), pos(p.getY(i), h), pos(p.getZ(i), d)], c = [w, h, d].map((L, k) => Math.max(-(L / 2 - r), Math.min(L / 2 - r, q[k]))); V.set(q[0] - c[0], q[1] - c[1], q[2] - c[2]).normalize(); p.setXYZ(i, c[0] + V.x * r, c[1] + V.y * r + h / 2, c[2] + V.z * r); n.setXYZ(i, V.x, V.y, V.z); }
    return g;
  });
  const cubo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const tubo = (n, topo = 1) => feita(`t${n},${topo}`, () => { const g = new THREE.CylinderGeometry(topo, 1, 1, n).translate(0, 0.5, 0); if (n > 8) return g; const q = g.toNonIndexed(); q.computeVertexNormals(); return q; });
  const bola = feita('bola', () => new THREE.SphereGeometry(1, 14, 10)), meia = new THREE.SphereGeometry(1, 18, 8, 0, 6.2832, 0, 1.5708), anel = (g = 0.2) => feita(`a${g}`, () => new THREE.TorusGeometry(1, g, 6, 28).rotateX(Math.PI / 2));
  const pedras = Array.from({ length: 6 }, (_, k) => { // rocha facetada, com topo gasto
    const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const f = 0.7 + 0.55 * ruido(V.x * 1.5 + 9 * k + 20, V.z * 1.5 + V.y * 2.1 + 20); p.setXYZ(i, V.x * f, Math.min(0.7 + 0.12 * (k % 3), V.y * f), V.z * f); }
    g.computeVertexNormals(); return g;
  });
  const caixa = (x, y, z, w, h, d, cor, ry = 0, r = 0.08, rx = 0, rz = 0) => forma(macia(w, h, d, r, w < 1.2 && d < 1.2), matriz(x, y, z, ry, 1, 1, 1, rx, rz), cor);
  const quina = (x, y, z, w, h, d, cor, ry = 0, rx = 0, rz = 0, id) => forma(cubo, matriz(x, y, z, ry, w, h, d, rx, rz), cor, id);
  const CIMA = new THREE.Vector3(0, 1, 0);
  function vara(a, b, r, cor, n = 7, topo = 0.8, id) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); forma(tubo(n, topo), new THREE.Matrix4().compose(new THREE.Vector3(...a), new THREE.Quaternion().setFromUnitVectors(CIMA, d.divideScalar(l)), new THREE.Vector3(r, l, r)), cor, id); }
  // cor de pedra: escura no pé e clara no topo; camadas = faixas deitadas de arenito
  const corPedra = ([a, b], camadas = 0) => (X, Y, Z, ny) => { const c = mist(a, b, 0.35 + 0.5 * Math.max(0, ny) + 0.05 * Y); return camadas ? vezes(c, 0.86 + 0.26 * ruido(3, Y * camadas + 0.25 * ruido(X / 3, Z / 3) + 50)) : c; };
  function rocha(x, z, s, cores, { alto = 1, camadas = 0, y = null, r = rnd() * 6.3, k = Math.floor(rnd() * 6), mudas = 0 } = {}) {
    const c = corPedra(cores, camadas); forma(pedras[k], matriz(x, (y ?? altura(x, z)) + s * alto * 0.28, z, r, s, s * alto, s * 0.9), c);
    for (let i = 0; i < mudas; i++) { const a = r + i * 2.3, d = s * (0.85 + 0.3 * rnd()), t = s * (0.18 + 0.2 * rnd()), u = x + Math.sin(a) * d, w = z + Math.cos(a) * d; forma(pedras[(k + i + 1) % 6], matriz(u, (y ?? altura(u, w)) + t * 0.2, w, a, t, t * 0.85, t), c); }
  }
  // Paredão: blocos de camada empilhados ao longo de uma linha [[x, z], ...]; a face olha para o sul
  function paredao(linha, h, cores, { camadas = 2.4, fundo = 2.6, passo = 1.7, base: b0 = null, falha = () => false } = {}) {
    const s = faixa(linha, 0).s, c = corPedra(cores, camadas); let anda = 0;
    for (let i = 0; i < s.length - 1; i++) { const [a, b] = [s[i], s[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); anda += l; if (anda < passo) continue; anda = 0; const x = a[0], z = a[1], ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); if (falha(x, z)) continue;
      const H = typeof h === 'function' ? h(x, z) : h, y0 = b0 ?? altura(x, z + 1.2) - 0.4, n = Math.max(2, Math.round(H / 1.5)); let y = y0;
      for (let k = 0; k < n; k++) { const e = (H + 0.4) / n * (0.85 + 0.3 * rnd()), rec = k * 0.16; caixa(x + (rnd() - 0.5) * 0.5, y, z - fundo / 2 - rec + (rnd() - 0.5) * 0.5, passo * (1.35 + rnd() * 0.35), e, fundo, c, ry + (rnd() - 0.5) * 0.16, 0.3); y += e * 0.97; }
      if (rnd() < 0.55) rocha(x + rnd(), z + 0.7 + rnd() * 0.8, 0.5 + rnd() * 0.7, cores, { camadas, alto: 0.8 }); }
  }
  // Pano preso em cima: largura w e queda h, a partir de (x, y, z)
  const panoGeo = feita('pano', () => new THREE.PlaneGeometry(1, 1, 6, 6).translate(0, -0.5, 0));
  const pano = (x, y, z, w, h, cor, ry = 0, rx = 0, rasgo = 0, forca = 1) => { const g = rasgo ? panoGeo.clone() : panoGeo; if (rasgo) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = -p.getY(i); if (v > 0.6) p.setY(i, -v + rasgo * ruido(p.getX(i) * 9 + x * 3, z) * (v - 0.4)); } } forma(g, matriz(x, y, z, ry, w, h, 1, rx), cor, 'pano', (a, b) => -b * forca); };
  const bandeira = (x, z, h, cor, { w = 0.95, l = 1.7, rasgo = 0, haste = lin('#7b6350'), rz = 0, y = altura(x, z), marca = null } = {}) => local(x, y, z, 0, () => { vara([0, -0.2, 0], [Math.sin(rz) * h, h, 0], 0.09, haste); const a = Math.sin(rz) * h * 0.97; vara([a - w * 0.6, h - 0.15, 0.02], [a + w * 0.6, h - 0.15 - rz * 0.5, 0.02], 0.05, haste); pano(a, h - 0.17, 0.05, w, l, marca ? (X, Y, Z, ny, v) => (v < -0.35 && v > -0.65 ? marca : cor) : cor, 0, 0, rasgo); });
  // Fogo: línguas em cone que balançam
  const chama = (x, y, z, e = 1, cores = [[1, 0.62, 0.16], [0.8, 0.16, 0.04]]) => { for (let k = 0; k < 5; k++) { const a = k * 1.4, d = k ? 0.2 * e : 0, h = e * (k ? 0.75 : 1.25); forma(tubo(7, 0.02), matriz(x + Math.sin(a) * d, y, z + Math.cos(a) * d, a, 0.2 * e, h, 0.2 * e), (X, Y) => mist(cores[0], cores[1], (Y - y) / h), 'fogo', null); } };

  // ---- Texturas do chão: cor pintada no processador, detalhe na placa ----
  const mapas = (() => {
    const R = 576, cor = new Uint8Array(R * R * 4), aux = new Uint8Array(R * R * 4), b = (v) => 255 * Math.min(1, Math.max(0, v)), raiz = (v) => Math.sqrt(Math.max(0, v));
    for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) { const x = (i + 0.5) / R * LADO - M, z = (j + 0.5) / R * LADO - M, k = (j * R + i) * 4, c = D.cor(x, z), m = D.mapa?.(x, z) || {}; cor[k] = b(raiz(c[0])); cor[k + 1] = b(raiz(c[1])); cor[k + 2] = b(raiz(c[2])); cor[k + 3] = 255; aux[k] = b(m.brilho || 0); aux[k + 1] = b(m.pedra || 0); aux[k + 2] = b(m.onda || 0); aux[k + 3] = b(m.gelo || 0); }
    return [cor, aux].map((d) => { const t = new THREE.DataTexture(d, R, R); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; });
  })();
  const barr = D.barranco || [0.3, 0.25, 0.2];
  function terreno() {
    const n = 180, pos = [], ind = [], g = new THREE.BufferGeometry();
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i / n * LADO - M, z = j / n * LADO - M; pos.push(x, altura(x, z), z); if (i < n && j < n) { const a = j * (n + 1) + i, c = a + n + 1; ind.push(a, c, a + 1, a + 1, c, c + 1); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial(); mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { tCor: { value: mapas[0] }, tAux: { value: mapas[1] }, tGrama: { value: texGrama }, tPedra: { value: texPedra }, tAgua: { value: texAgua }, uTempo: tempo });
      s.vertexShader = 'varying vec3 vP; varying vec3 vN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = position; vN = normal;');
      s.fragmentShader = 'varying vec3 vP; varying vec3 vN; uniform float uTempo; uniform sampler2D tCor, tAux, tGrama, tPedra, tAgua;\n' + s.fragmentShader.replace('#include <map_fragment>', `
        vec2 u = (vP.xz + ${M.toFixed(1)}) / ${LADO.toFixed(1)}; vec3 cor = texture2D(tCor, u).rgb; cor *= cor; vec4 ax = texture2D(tAux, u);
        float g1 = texture2D(tGrama, vP.xz / 6.0).a, g2 = texture2D(tGrama, vec2(vP.z - vP.x * 0.6, vP.x + vP.z * 0.6) / 15.0).a;
        cor *= 0.82 + 0.2 * g1 + 0.16 * g2;
        float dobra = sin((vP.z * 0.9 + vP.x * 0.4) * 4.2 + g2 * 9.0 + sin(vP.x * 0.5) * 1.6); cor *= 1.0 + 0.075 * dobra * ax.b; // areia ou neve penteada pelo vento
        vec4 ped = texture2D(tPedra, vP.xz / 5.5); float solta = smoothstep(0.35, 0.62, ax.g + (g1 - 0.5) * 0.55);
        cor = mix(cor, cor * (0.62 + 0.5 * dot(ped.rgb, vec3(0.45))) * mix(0.62, 1.12, ped.a), solta);
        float trinca = smoothstep(0.60, 0.74, texture2D(tAgua, vP.xz / 11.0 + 0.012 * sin(vP.zx * 1.9)).r); cor = mix(cor, mix(cor * 1.02, vec3(0.80, 0.90, 0.95), trinca * 0.75), ax.a);
        cor = mix(cor, vec3(${barr.map((v) => v.toFixed(3)).join(',')}) * (0.75 + 0.5 * texture2D(tGrama, vec2(vP.x + vP.z, vP.y * 2.5) / 7.0).a), smoothstep(0.80, 0.62, vN.y) * ${(D.forcaBarranco ?? 1).toFixed(2)});
        diffuseColor.rgb *= cor;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.26, 0.05) * ax.r * ax.r * (0.62 + 0.06 * sin(uTempo * 2.1 + vP.x * 0.4));'); };
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = true; grupo.add(m);
  }

  // ---- Líquidos: plano no nível y; o chão mergulha por baixo ----
  const lavaGLSL = `${RUIDO}
    vec3 lava(vec2 p, float t) { vec2 w = vec2(fbm(p * 0.5 + t * 0.05), fbm(p * 0.5 + 9.0 - t * 0.04)); float a = 1.0 - abs(2.0 * fbm(p * 0.55 + w * 1.3) - 1.0), b = 1.0 - abs(2.0 * fbm(p * 1.3 - w * 0.9 + 4.0) - 1.0);
      float q = smoothstep(0.72, 0.99, a) * 0.85 + smoothstep(0.82, 1.0, b) * 0.35 + 0.22 * fbm(p * 0.3 - t * 0.06);
      return mix(mix(vec3(0.20, 0.035, 0.02), vec3(0.86, 0.17, 0.025), smoothstep(0.08, 0.42, q)), vec3(1.0, 0.62, 0.16), smoothstep(0.42, 1.0, q)); }`;
  function lava(y, corre = [0.25, 0.1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(LADO, LADO).rotateX(-Math.PI / 2).translate(0, y, 0), new THREE.ShaderMaterial({ uniforms: { t: tempo, tAux: { value: mapas[1] } }, vertexShader: 'varying vec2 v; void main() { v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 v; uniform float t; uniform sampler2D tAux; ${lavaGLSL} void main() { gl_FragColor = vec4(lava(v + t * vec2(${corre.map((q) => q.toFixed(3)).join(',')}), t) * (0.92 + 0.08 * sin(t * 1.7 + v.x * 0.3)), 1.0);\n#include <colorspace_fragment>\n}` })); grupo.add(m);
  }
  // Queda: cai de (x, y0, z0) até (x, y1, z1), com largura w. tipo: 'lava', 'areia' ou 'gelo'
  function queda(tipo, x, z0, y0, z1, y1, w, ry = 0) {
    const g = new THREE.PlaneGeometry(1, 1, 10, 18), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const c = 0.5 - p.getY(i), t = Math.max(0, c - 0.22) / 0.78, u = p.getX(i); p.setXYZ(i, u * w * (1 + t * 0.25), y0 + (y1 - y0) * t ** 1.7, z0 - Math.max(0, 0.22 - c) * 10 + (z1 - z0) * Math.sqrt(t) + Math.cos(u * 3) * 0.3); }
    const frag = { lava: `${lavaGLSL} void main() { vec2 q = vec2(v.x * ${w.toFixed(1)}, v.y * 6.0 + t * 0.85); vec3 c = lava(q * vec2(1.6, 0.5), t * 0.3) * 1.12 + vec3(0.28, 0.07, 0.01); gl_FragColor = vec4(c, 1.0);`, areia: `${RUIDO} void main() { float k = vn(vec2(v.x * ${(w * 4).toFixed(1)}, v.y * 3.0 + t * 1.6)), n = vn(vec2(v.x * ${(w * 11).toFixed(1)}, v.y * 5.0 + t * 2.4)); gl_FragColor = vec4(mix(vec3(0.40, 0.22, 0.11), vec3(0.70, 0.46, 0.25), k * 0.6 + n * 0.4), smoothstep(0.0, 0.14, v.x) * smoothstep(1.0, 0.86, v.x) * (0.6 + 0.4 * n));` }[tipo];
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: tipo !== 'lava', side: THREE.DoubleSide, uniforms: { t: tempo }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 v; uniform float t; ${frag}\n#include <colorspace_fragment>\n}` }));
    m.position.set(x, 0, 0); m.rotation.y = ry; m.renderOrder = 1; grupo.add(m);
  }
  function agua(y, escura, clara) {
    const mat = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.85 }), f = (a) => a.map((v) => v.toFixed(3)).join(','); mat.onBeforeCompile = (s) => { s.uniforms.uTempo = tempo; s.uniforms.tAgua = { value: texAgua }; s.vertexShader = 'varying vec2 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vQ = position.xz;');
      s.fragmentShader = 'varying vec2 vQ; uniform float uTempo; uniform sampler2D tAgua;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 q = vQ / 9.0 + 0.03 * sin(vQ.yx * 1.3 + uTempo * 0.7); float a = texture2D(tAgua, q, 1.5).r, b = texture2D(tAgua, q.yx * 1.4 + uTempo * 0.012, 2.0).r; diffuseColor.rgb = mix(vec3(${f(escura)}), vec3(${f(clara)}), smoothstep(0.24, 0.5, a * b) * 0.8 + 0.2 * a);`); };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(LADO, LADO).rotateX(-Math.PI / 2).translate(0, y, 0), mat); m.receiveShadow = true; m.renderOrder = 1; grupo.add(m);
  }

  // ---- Ar: véu rente ao chão e partículas soltas ----
  function veu({ cor, forca = 0.5, escala = [9, 3], corre = [2, 0.4], alto = 0.5, corte = 0.45 }) {
    const n = 60, g = new THREE.PlaneGeometry(LADO, LADO, n, n).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, altura(p.getX(i), p.getZ(i)) + alto);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tempo }, vertexShader: 'varying vec2 v; void main() { v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 v; uniform float t; ${RUIDO} void main() { vec2 q = (v - t * vec2(${corre.map((k) => k.toFixed(2)).join(',')})) / vec2(${escala.map((k) => k.toFixed(2)).join(',')}); q += 0.5 * vec2(vn(v * 0.12), vn(v * 0.12 + 5.0)); float k = fbm(q); gl_FragColor = vec4(${cor.map((k) => k.toFixed(3)).join(',')}, smoothstep(${corte.toFixed(2)}, ${(corte + 0.35).toFixed(2)}, k) * ${forca.toFixed(2)});\n#include <colorspace_fragment>\n}` })); m.renderOrder = 3; grupo.add(m);
  }
  // Pontos num bloco de 34 x 12 x 40 que acompanha a câmera. vel: unidades por segundo
  function pontos({ n = 300, cor, vel = [0, -2, 0], tam = 60, balanco = 0.5, forca = 0.9, pisca = 0 }) {
    const p = [], r = sorteio(n); for (let i = 0; i < n; i++) p.push(r() * 34, r() * 12, r() * 40); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const f = (a) => a.map((v) => v.toFixed(3)).join(','), m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tempo, foco }, vertexShader: `uniform float t; uniform vec3 foco; varying float a; void main() { float s = fract(position.x * 7.3 + position.z * 3.1); vec3 B = vec3(34.0, 12.0, 40.0), o = foco - vec3(17.0, 1.0, 26.0); vec3 p = position + t * vec3(${f(vel)}) * (0.7 + 0.6 * s); p.xz += ${balanco.toFixed(2)} * vec2(sin(t * 1.3 + s * 40.0), cos(t + s * 60.0)); p = o + mod(p - o, B); a = smoothstep(0.0, 2.0, p.y - o.y) * smoothstep(12.0, 9.0, p.y - o.y) * mix(1.0, 0.5 + 0.5 * sin(t * 5.0 + s * 90.0), ${pisca.toFixed(1)}); vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = ${tam.toFixed(1)} * (0.6 + 0.8 * s) / -q.z * 10.0; }`,
      fragmentShader: `varying float a; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(${f(cor)}, smoothstep(1.0, 0.25, r) * a * ${forca.toFixed(2)});\n#include <colorspace_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = 4; grupo.add(m);
  }
  // Fumaça que sobe de um ponto
  function fumaca(lista, cor, forca = 0.4) {
    const p = [], q = []; for (const [x, y, z, e = 1] of lista) for (let i = 0; i < 9; i++) { p.push(x, y, z); q.push(i / 9 + rnd() * 0.05, e); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tempo }, vertexShader: 'attribute vec2 q; uniform float t; varying float k; void main() { k = fract(q.x + t * 0.13); vec3 p = position + vec3(k * k * 1.6 + 0.3 * sin(k * 7.0 + q.x * 30.0), k * 4.6, 0.0) * q.y; vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = (500.0 + 1700.0 * k) * q.y / -m.z; }',
      fragmentShader: `varying float k; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(${cor.map((v) => v.toFixed(3)).join(',')}, smoothstep(1.0, 0.0, r) * smoothstep(0.0, 0.15, k) * (1.0 - k) * ${forca.toFixed(2)});\n#include <colorspace_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = 3; grupo.add(m);
  }

  const A = { THREE, rnd, altura, local, forma, matriz, macia, caixa, quina, vara, tubo, bola, meia, anel, pedras, rocha, corPedra, paredao, pano, bandeira, chama, lava, queda, agua, veu, pontos, fumaca, grupo, tempo };
  terreno(); D.faz(A);

  const pintado = (s) => { // pincelada leve por cima da cor, e o calor da lava por perto
    s.uniforms.tGrama = { value: texGrama }; s.vertexShader = 'attribute float brasa; attribute vec2 uvm; varying float vB; varying vec2 vU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB = brasa; vU = uvm;');
    s.fragmentShader = 'varying float vB; varying vec2 vU; uniform sampler2D tGrama;\n' + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= 0.86 + 0.26 * texture2D(tGrama, vU / 4.0).a;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.25, 0.05) * vB * 0.55;');
  };
  for (const [id, a] of Object.entries(massas)) {
    const g = new THREE.BufferGeometry(); for (const [n, k, t] of [['position', 'pos', 3], ['normal', 'nor', 3], ['color', 'cor', 3], ['brasa', 'brasa', 1], ['uvm', 'uv', 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a[k], t)); g.setIndex(a.ind);
    let mat;
    if (id === 'fogo') mat = new THREE.ShaderMaterial({ uniforms: { t: tempo }, vertexShader: 'attribute vec3 color; varying vec3 c; uniform float t; void main() { c = color; float k = 1.0 - smoothstep(0.1, 0.62, color.g); vec3 p = position; p.x += k * 0.16 * sin(t * 7.0 + p.z * 2.0); p.y += k * 0.2 * sin(t * 9.0 + p.x * 3.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }', fragmentShader: 'varying vec3 c; void main() { gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}' });
    else if (id === 'luz') mat = new THREE.MeshBasicMaterial({ vertexColors: true });
    else { mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: id === 'pano' ? THREE.DoubleSide : THREE.FrontSide }); mat.onBeforeCompile = (s) => { pintado(s); if (id === 'pano') { s.uniforms.uTempo = tempo; s.vertexShader = 'attribute float vento; uniform float uTempo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float on = sin(uTempo * 2.6 + position.x * 1.4 + position.y * 2.2 + position.z); transformed.z += vento * 0.16 * on; transformed.x += vento * 0.08 * cos(uTempo * 1.9 + position.y * 2.0);'); } }; mat.customProgramCacheKey = () => id; }
    if (id === 'pano') g.setAttribute('vento', new THREE.Float32BufferAttribute(a.vento, 1));
    const m = new THREE.Mesh(g, mat); m.castShadow = id === 'solido' || id === 'pano'; m.receiveShadow = m.castShadow; m.frustumCulled = false; grupo.add(m);
  }

  const L = { ceu: '#f6f7f8', chao: '#d6cec0', forca: 2.6, sol: '#fff6ea', brilho: 1.55, de: [-30, 50, 26], sombra: 0.62, ...D.luz }; // a mesma luz da floresta, com o tom do lugar
  grupo.add(new THREE.HemisphereLight(L.ceu, L.chao, L.forca)); const sol = new THREE.DirectionalLight(L.sol, L.brilho); sol.position.set(...L.de); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.intensity = L.sombra; sol.shadow.radius = 3;
  Object.assign(sol.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 5, far: 140 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.06; sol.shadow.autoUpdate = false; sol.shadow.needsUpdate = true; grupo.add(sol, sol.target);
  return { grupo, altura, atualizar(dt, x, y, z) { tempo.value += dt; foco.value.set(x, y, z); } };
}
