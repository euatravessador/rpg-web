// Usa os poderes: confere a recarga e desenha o efeito em volta ou à frente do boneco.
// Cada efeito do pixelfx é pintado em duas texturas pequenas (atrás e na frente do boneco), criadas só no primeiro uso.
import { createFrame, clearFrame, createFx } from './pixelfx/core/fx.js';
import { stockActor } from './pixelfx/core/actor.js';

const ESCALA = 1.8 / 38;     // unidades do mundo por ponto do efeito: 38 pontos = altura do boneco
const PASSO = 1 / 30;        // o efeito é redesenhado 30 vezes por segundo
const ADIANTE = 2.6;         // distância dos poderes "a-frente"
const EFEITOS = {
  'spin-slash': () => import('./pixelfx/fx/melee/spin-slash.js'),
  'frost-nova': () => import('./pixelfx/fx/ice/frost-nova.js'),
  'heal': () => import('./pixelfx/fx/holy/heal.js'),
  'divine-shield': () => import('./pixelfx/fx/holy/divine-shield.js'),
  'leaf-storm': () => import('./pixelfx/fx/nature/leaf-storm.js'),
  'earth-spike': () => import('./pixelfx/fx/nature/earth-spike.js'),
};

const VERTICE = `
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 pe = modelViewMatrix * vec4(0., 0., 0., 1.);
  vec4 p = vec4(pe.xyz + vec3(position.xy, 0.), 1.);
  gl_Position = projectionMatrix * p;
  // Profundidade: do pé para cima, a de um plano em pé; do pé para baixo, a do chão. Assim não afunda no piso.
  vec3 cima = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
  vec3 frente = normalize(vec3(0., -cima.z, max(cima.y, .25)));
  vec3 base = pe.xyz + frente * .35 + cima * .08, plano = position.y < 0. ? cima : frente;
  vec4 q = projectionMatrix * vec4(p.xyz * (dot(base, plano) / min(dot(p.xyz, plano), -1e-3)), 1.);
  gl_Position.z = clamp(q.z / q.w, -1., 1.) * gl_Position.w;
}`;
const FRAGMENTO = `
uniform sampler2D mapa; varying vec2 vUv;
void main() {
  vec2 tam = vec2(textureSize(mapa, 0)), pt = vUv * tam, larg = max(fwidth(pt), 1e-4), meio = floor(pt - .5) + .5;
  gl_FragColor = texture2D(mapa, (meio + clamp((pt - meio - .5) / min(larg, 1.) + .5, 0., 1.)) / tam);
}`;

// Cor por cima e luz somada, em alfa pré-multiplicado. A luz também cobre um pouco, senão some no piso claro.
function juntar(q, px, luz) {
  const C = q.color, L = q.light;
  for (let i = 0; i < C.length; i++) {
    const c = C[i], l = L[i];
    if (!c && !l) { px[i] = 0; continue; }
    const a = (c >>> 24) / 255, k = luz * (1 - a * 0.4);
    const lr = (l & 255) * k, lg = ((l >>> 8) & 255) * k, lb = ((l >>> 16) & 255) * k;
    const r = Math.min(255, (c & 255) * a + lr), g = Math.min(255, ((c >>> 8) & 255) * a + lg), b = Math.min(255, ((c >>> 16) & 255) * a + lb);
    const f = Math.min(255, a * 255 + Math.max(lr, lg, lb) * 0.7);
    px[i] = (f << 24) | (b << 16) | (g << 8) | r;
  }
}

export function criarPoderes(THREE, cena, skills) {
  const lista = new Map(skills.map((s) => [s.id, s])), prontos = new Map(), ativos = new Set(), recargas = new Map();
  const ator = { ...stockActor(2), pixels: null }; // só o contorno: o boneco da biblioteca não é desenhado

  function material(mapa) {
    return new THREE.ShaderMaterial({
      uniforms: { mapa: { value: mapa } }, vertexShader: VERTICE, fragmentShader: FRAGMENTO, transparent: true, depthWrite: false, toneMapped: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    });
  }
  // Compila o desenho junto com a cidade, para o primeiro poder não engasgar.
  const ensaio = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material(new THREE.DataTexture(new Uint8Array(4), 1, 1)));
  ensaio.visible = false; cena.add(ensaio);

  function camada(w, h, ox, oy, ordem) {
    const quadro = createFrame(w, h, -ox, -oy), px = new Uint32Array(w * h);
    const mapa = new THREE.DataTexture(new Uint8Array(px.buffer), w, h);
    mapa.magFilter = mapa.minFilter = THREE.LinearFilter;
    // três fileiras de pontos: topo, pé (y = 0) e base
    const e = -ox * ESCALA, d = (w - ox) * ESCALA, topo = oy * ESCALA, base = (oy - h) * ESCALA, v = oy / h;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([e, topo, 0, d, topo, 0, e, 0, 0, d, 0, 0, e, base, 0, d, base, 0], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, v, 1, v, 0, 1, 1, 1], 2));
    geo.setIndex([0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3]);
    const malha = new THREE.Mesh(geo, material(mapa));
    malha.renderOrder = ordem; malha.frustumCulled = false; malha.visible = false; cena.add(malha);
    return { quadro, px, mapa, malha };
  }

  async function preparar(s) {
    const mod = await EFEITOS[s.efeito.nome](), [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin;
    return { mod, atras: camada(w, h, ox, oy, 1.5), frente: camada(w, h, ox, oy, 2.5) };
  }
  function pintar(a) {
    for (const [nome, c] of [['back', a.p.atras], ['front', a.p.frente]]) {
      clearFrame(c.quadro); a.fx.draw(c.quadro, nome); juntar(c.quadro, c.px, a.s.efeito.luz ?? 1);
      c.mapa.needsUpdate = true; c.malha.visible = true;
    }
  }
  function apagar(a) { a.p.atras.malha.visible = a.p.frente.malha.visible = false; ativos.delete(a); }

  return {
    skills,
    // quem: {x, z, rumo, chao(x, z) -> altura}. Devolve false se ainda está recarregando.
    usar(id, quem) {
      const s = lista.get(id);
      if (!s || recargas.get(id) > 0) return false;
      recargas.set(id, s.recarga);
      const longe = s.efeito.onde === 'a-frente' ? ADIANTE : 0;
      const lugar = { x: quem.x + Math.sin(quem.rumo) * longe, z: quem.z + Math.cos(quem.rumo) * longe };
      if (!prontos.has(id)) prontos.set(id, preparar(s));
      prontos.get(id).then((p) => {
        for (const a of ativos) if (a.s === s) apagar(a);
        const a = { s, p, quem, lugar, sobra: 0, fx: createFx(p.mod, { actor: ator, ...s.efeito.opcoes }) };
        ativos.add(a); por(a); pintar(a);
      }).catch((e) => { prontos.delete(id); console.error('Poder sem efeito:', id, e); }); // o jogo segue sem o desenho
      return true;
    },
    resta: (id) => Math.max(0, recargas.get(id) || 0),
    recarga: (id) => lista.get(id)?.recarga || 1,
    get ativos() { return [...ativos].map((a) => a.s.id); },
    atualizar(dt) {
      for (const [id, r] of recargas) if (r > 0) recargas.set(id, r - dt);
      for (const a of ativos) {
        por(a); a.sobra += dt;
        const n = Math.floor(a.sobra / PASSO);
        if (!n) continue;
        a.sobra -= n * PASSO; a.fx.update(n * PASSO);
        if (a.s.efeito.dura && a.fx.t >= a.s.efeito.dura) a.fx.stop();
        if (a.fx.done()) apagar(a); else pintar(a);
      }
    },
  };
  function por(a) {
    const l = a.s.efeito.segue ? a.quem : a.lugar, y = a.quem.chao(l.x, l.z);
    a.p.atras.malha.position.set(l.x, y, l.z); a.p.frente.malha.position.set(l.x, y, l.z);
  }
}
