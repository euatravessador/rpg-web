// Toca os poderes: desenha as partes de cada skill em volta, à frente, no alvo ou voando até ele.
// Cada parte é pintada em texturas pequenas (atrás e na frente do boneco), reaproveitadas de um poder para o outro.
//
// PARTE (as listas ficam em efeitos/<classe>.js; todos os campos menos `nome` são opcionais):
//   nome       'fire/fireball' = pixelfx/fx/fire/fireball.js; 'flecha' = efeitos/fx/flecha.js (nosso, mesmo formato)
//   atraso     segundos até começar
//   onde       'em-volta' (padrão), 'a-frente', 'no-alvo' ou 'projetil'
//   distancia  unidades do boneco no rumo do alvo (padrão 2,6 em 'a-frente', 0,6 em 'projetil', 0 nos outros)
//   angulo     graus a partir do rumo; em 'projetil' abre o leque
//   altura     unidades acima do pé, medidas no corpo do boneco (peito = 0,95)
//   alvo, de   número do alvo na lista de alvos; `de` faz o projétil sair de outro alvo (ricochete)
//   velocidade unidades por segundo; `arco` = altura extra no meio do voo; `alcance` = distância fixa em vez de parar no alvo
//   aoChegar   partes no fim do voo; `aoPassar` = partes ao cruzar o alvo, quando `alcance` vai além dele
//   some       o projétil se apaga aos poucos no fim, em vez de sumir na hora; `sombra` = raio da sombra no chão (0 tira)
//   vira       'gira' (aponta para o rumo na tela) ou 'espelha' (direita ou esquerda); `deitado` = desenhado no chão, em perspectiva
//   escala, segue (true acompanha o boneco; 'alvo' acompanha o alvo e acaba quando ele cai), dura (s, para o que se repete), luz (0 a 1), opcoes (do pixelfx)
//              todo efeito recebe em `o.rumo` a direção vista da câmera, em radianos: 0 = para a câmera, π/2 = direita da tela
//   silhueta   no lugar de `nome`: cor de um contorno que segue o corpo por `dura` segundos, com `grossura`; pede quem.figura (malha do boneco)
//   contorno   cor escura em volta das formas cheias, para ler no piso claro
//   sem `nome`  não desenha nada: só `acerto` e `treme`, para o efeito que tem mais de um golpe
//   acerto     chama aoAcertar(id, ponto, alvo do projétil) quando a parte começa (no projétil, quando chega ou cruza o alvo); treme = 0 a 1, em `tremor`
import { createFrame, clearFrame, createFx } from './pixelfx/core/fx.js';
import { stockActor } from './pixelfx/core/actor.js';
import { GLSL_CABELO } from '../personagem/corpo/bonecos.js';

const ESCALA = 1.8 / 38;     // unidades do mundo por ponto do efeito: 38 pontos = altura do boneco
const PASSO = 1 / 30;        // o efeito é redesenhado 30 vezes por segundo
const ADIANTE = 2.6;         // distância dos poderes "a-frente"
const MIRA = 5;              // sem alvo, mira esta distância à frente
const CLASSES = ['tempestario', 'bacamarteiro', 'ventaneiro', 'montante', 'ferrabras', 'vulto'];
const modulos = new Map();
function modulo(nome) {
  if (!modulos.has(nome)) modulos.set(nome, import(nome.includes('/') ? `./pixelfx/fx/${nome}.js` : `./efeitos/fx/${nome}.js`).catch((e) => { modulos.delete(nome); throw e; }));
  return modulos.get(nome);
}
const todas = (partes) => partes.flatMap((p) => [p, ...todas(p.aoChegar || []), ...todas(p.aoPassar || [])]);

const VERTICE = `
uniform vec3 rumo; uniform float modo, altura, escala; varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 pe = modelViewMatrix * vec4(0., 0., 0., 1.);
  vec2 q = position.xy * escala;
  if (modo > 2.5) { // deitado no chão
    vec3 m = (modelMatrix * vec4(0., 0., 0., 1.)).xyz + rumo * q.x + vec3(rumo.z, 0., -rumo.x) * q.y + vec3(0., altura + .03, 0.);
    gl_Position = projectionMatrix * viewMatrix * vec4(m, 1.);
    gl_Position.z -= .0012 * gl_Position.w;
    return;
  }
  vec3 d = (viewMatrix * vec4(rumo, 0.)).xyz;
  vec2 s = vec2(pe.x * d.z - d.x * pe.z, pe.y * d.z - d.y * pe.z); // direção do rumo na tela
  float lado = s.x < -.001 ? -1. : 1.;
  if (modo > 1.5) q.x *= lado;
  else if (modo > .5) { s = normalize(s); q = vec2(q.x * clamp(length(d.xy), .7, 1.), q.y * lado); q = vec2(q.x * s.x - q.y * s.y, q.x * s.y + q.y * s.x); }
  q.y += altura;
  vec4 p = vec4(pe.xyz + vec3(q, 0.), 1.);
  gl_Position = projectionMatrix * p;
  // Profundidade: do pé para cima, a de um plano em pé; do pé para baixo, a do chão. Assim não afunda no piso.
  vec3 cima = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
  vec3 frente = normalize(vec3(0., -cima.z, max(cima.y, .25)));
  vec3 base = pe.xyz + frente * .42 + cima * .08, plano = q.y < 0. ? cima : frente;
  vec4 z = projectionMatrix * vec4(p.xyz * (dot(base, plano) / min(dot(p.xyz, plano), -1e-3)), 1.);
  gl_Position.z = clamp(z.z / z.w, -1., 1.) * gl_Position.w;
}`;
const FRAGMENTO = `
uniform sampler2D mapa; varying vec2 vUv;
void main() {
  vec2 tam = vec2(textureSize(mapa, 0)), pt = vUv * tam, larg = max(fwidth(pt), 1e-4), meio = floor(pt - .5) + .5;
  gl_FragColor = texture2D(mapa, (meio + clamp((pt - meio - .5) / min(larg, 1.) + .5, 0., 1.)) / tam);
}`;

// Contorno que segue o corpo: a figura do boneco, já com cabelo, inchada, numa cor só, por trás dele. Mesma posição e profundidade de bonecos.js.
const VERTICE_CORPO = `
varying vec2 vUv;
void main() {
  vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p;
  vec3 pe = (modelViewMatrix * vec4(0., 0., 0., 1.)).xyz, cima = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), frente = normalize(vec3(0., -cima.z, max(cima.y, .25)));
  vec4 q = projectionMatrix * vec4(p.xyz * (dot(pe + frente * .35, frente) / min(dot(p.xyz, frente), -1e-3)), 1.);
  gl_Position.z = clamp(q.z / q.w, -1., 1.) * gl_Position.w;
}`;
const FRAGMENTO_CORPO = `${GLSL_CABELO}
uniform sampler2D mapa; uniform vec3 cor; uniform float grossura, forca; varying vec2 vUv;
void main() {
  vec2 pt = vUv * vec2(textureSize(mapa, 0)); float perto = 0., longe = 0.;
  for (int i = 0; i < 16; i++) { float a = float(i) * .3927; vec2 d = vec2(cos(a), sin(a)); perto = max(perto, pontoVestido(mapa, ivec2(floor(pt + d * grossura))).a); longe = max(longe, pontoVestido(mapa, ivec2(floor(pt + d * (grossura + 2.)))).a); }
  vec3 c = mix(cor * .5, mix(cor, vec3(1.), .25), step(.5, perto)); float a = step(.5, longe) * forca;
  gl_FragColor = vec4(c * a, a);
}`;

// Cor por cima e luz somada, em alfa pré-multiplicado. A luz também cobre um pouco, senão some no piso claro.
// Devolve false se o quadro saiu vazio. `borda` contorna só forma com 2 pontos ou mais, para não sujar faísca nem pontilhado.
const cheio = (c) => (c >>> 24) > 150;
function juntar(q, px, luz, borda) {
  const C = q.color, L = q.light, w = q.w, n = C.length;
  let algo = 0;
  for (let i = 0; i < n; i++) {
    const c = C[i], l = L[i];
    if (borda && (c >>> 24) < 60 && ((cheio(C[i + w]) && cheio(C[i + 2 * w])) || (cheio(C[i - w]) && cheio(C[i - 2 * w]))
      || (cheio(C[i + 1]) && cheio(C[i + 2])) || (cheio(C[i - 1]) && cheio(C[i - 2])))) { px[i] = borda; algo = 1; continue; }
    if (!c && !l) { px[i] = 0; continue; }
    algo = 1;
    const a = (c >>> 24) / 255, k = luz * (1 - a * 0.4);
    const lr = (l & 255) * k, lg = ((l >>> 8) & 255) * k, lb = ((l >>> 16) & 255) * k;
    const r = Math.min(255, (c & 255) * a + lr), g = Math.min(255, ((c >>> 8) & 255) * a + lg), b = Math.min(255, ((c >>> 16) & 255) * a + lb);
    const f = Math.min(255, a * 255 + Math.max(lr, lg, lb) * 0.7);
    px[i] = (f << 24) | (b << 16) | (g << 8) | r;
  }
  return algo > 0;
}
const corDaBorda = (h) => { const v = parseInt(h.slice(1), 16), k = 0.88; return ((255 * k) << 24) | (((v & 255) * k) << 16) | ((((v >> 8) & 255) * k) << 8) | ((v >> 16) * k); };

export function criarPoderes(THREE, cena) {
  const prontos = new Map(); // id -> { partes, mods, tempos } já baixado
  const ativos = new Set(), fila = new Set(), livres = new Map(), sombras = [], silhuetas = new Set();
  const ator = { ...stockActor(2), pixels: null }; // só o contorno: o boneco da biblioteca não é desenhado
  let tremor = 0, efeitos = null, giroCam = 0;
  const antes = cena.onBeforeRender; // guarda o giro da câmera, para o efeito saber o rumo visto na tela
  cena.onBeforeRender = (r, c, camera, ...resto) => { antes.call(cena, r, c, camera, ...resto); const e = camera.matrixWorld.elements; giroCam = Math.atan2(e[8], e[10]); };
  const lerClasses = () => efeitos ??= Promise.all(CLASSES.map((c) => import(`./efeitos/${c}.js`).then((m) => m.default, (e) => { console.warn('Classe sem efeitos:', c, e); return {}; }))).then((l) => Object.assign({}, ...l));

  function material(mapa) {
    return new THREE.ShaderMaterial({
      uniforms: { mapa: { value: mapa }, rumo: { value: new THREE.Vector3(1, 0, 0) }, modo: { value: 0 }, altura: { value: 0 }, escala: { value: 1 } },
      vertexShader: VERTICE, fragmentShader: FRAGMENTO, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    });
  }
  // Compila o desenho junto com a cidade, para o primeiro poder não engasgar.
  const ensaio = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material(new THREE.DataTexture(new Uint8Array(4), 1, 1)));
  ensaio.visible = false; cena.add(ensaio);
  const geoSombra = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
  const matSombra = new THREE.MeshBasicMaterial({ color: '#2e2c32', transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });

  function camada(w, h, ox, oy) {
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
    malha.frustumCulled = false; malha.visible = false; cena.add(malha);
    return { quadro, px, mapa, malha };
  }
  // Um par de camadas do tamanho pedido: o que outro poder já largou, ou um novo.
  function pegar(meta) {
    const chave = [...meta.size, ...meta.origin].join();
    if (!livres.has(chave)) livres.set(chave, []);
    const p = livres.get(chave).pop() || { chave, atras: camada(...meta.size, ...meta.origin), frente: camada(...meta.size, ...meta.origin) };
    return p;
  }

  function pintar(a) {
    for (const [nome, c] of [['back', a.p.atras], ['front', a.p.frente]]) {
      clearFrame(c.quadro); a.fx.draw(c.quadro, nome);
      const algo = juntar(c.quadro, c.px, a.parte.luz ?? 1, a.borda);
      if (algo) c.mapa.needsUpdate = true;
      c.malha.visible = algo;
    }
  }
  function apagar(a) {
    a.p.atras.malha.visible = a.p.frente.malha.visible = false; livres.get(a.p.chave).push(a.p);
    if (a.sombra) { a.sombra.visible = false; sombras.push(a.sombra); }
    ativos.delete(a);
  }
  const andar = (p, r, d) => ({ x: p.x + Math.sin(r) * d, z: p.z + Math.cos(r) * d });
  const rumoDe = (a, b, senao) => (Math.hypot(b.x - a.x, b.z - a.z) > 0.05 ? Math.atan2(b.x - a.x, b.z - a.z) : senao);
  const entre = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);

  // Começa uma parte. `ponto` = onde o projétil parou, quando ela vem de aoChegar.
  function comecar(parte, u, ponto) { // parte com defeito não pode parar o jogo
    try { iniciar(parte, u, ponto); } catch (e) { console.error('Parte com defeito:', u.id, parte.nome, e); }
  }
  function iniciar(parte, u, ponto) {
    if (parte.segue === 'alvo' && (u.semEstado || !u.alvos[0] || u.alvos[0].fora)) return;
    if (parte.silhueta) return contornar(parte, u);
    const giro = (parte.angulo || 0) * Math.PI / 180, voa = parte.onde === 'projetil';
    const alvo = u.alvos[parte.alvo ?? 0];
    let rumo = u.rumo + giro, lugar = u.quem, fim = null;
    if (parte.onde === 'a-frente') lugar = andar(u.quem, rumo, parte.distancia ?? ADIANTE);
    else if (parte.onde === 'no-alvo') lugar = ponto || (parte.distancia ? andar(alvo || u.mira, rumo, parte.distancia) : { x: (alvo || u.mira).x, z: (alvo || u.mira).z });
    else if (voa) {
      const de = parte.de === undefined ? u.quem : ponto || u.alvos[parte.de] || u.mira;
      if (parte.alvo && alvo) fim = alvo;                                                   // outro alvo da lista
      else if (parte.alcance || giro || (parte.alvo && !alvo)) fim = andar(de, rumo, parte.alcance || entre(de, u.mira) || 3);
      else fim = alvo || u.mira;
      rumo = rumoDe(de, fim, rumo); lugar = andar(de, rumo, parte.distancia ?? (parte.de === undefined ? 0.6 : 0));
    } else lugar = parte.distancia ? andar(u.quem, rumo, parte.distancia) : { x: u.quem.x, z: u.quem.z };
    if (parte.treme) tremor = Math.max(tremor, parte.treme);
    if (parte.acerto && !voa) u.aoAcertar?.(u.id, lugar);
    if (!parte.nome) return;
    const mod = u.mods.get(parte.nome), p = pegar(mod.meta);
    const a = { parte, u, p, lugar, rumo, sobra: 0, t: 0, borda: parte.contorno ? corDaBorda(parte.contorno) : 0,
      fx: createFx(mod, { actor: ator, rumo: rumo - giroCam, ...parte.opcoes }), ini: lugar, fim, quemVai: parte.segue === 'alvo' ? alvo : parte.segue ? u.quem : null, passou: false, altura: parte.altura || 0 };
    for (const c of [p.atras, p.frente]) {
      const v = c.malha.material.uniforms;
      v.modo.value = parte.deitado ? 3 : parte.vira === 'gira' ? 1 : parte.vira === 'espelha' ? 2 : 0;
      v.escala.value = parte.escala || 1;
      c.malha.renderOrder = parte.deitado ? 1.2 : c === p.atras ? 1.5 : 2.5;
    }
    if (voa && parte.sombra !== 0) {
      a.sombra = sombras.pop() || new THREE.Mesh(geoSombra, matSombra);
      a.sombra.renderOrder = 1; a.sombra.scale.setScalar(parte.sombra || 0.24); a.sombra.visible = true; cena.add(a.sombra);
    }
    ativos.add(a); por(a); pintar(a);
  }

  function contornar(parte, u) {
    const f = u.quem.figura; if (!f) return;
    const m = new THREE.Mesh(f.geometry, new THREE.ShaderMaterial({
      uniforms: { ...f.userData.cabelo, mapa: { value: f.material.map }, cor: { value: new THREE.Vector3(...[1, 3, 5].map((i) => parseInt(parte.silhueta.slice(i, i + 2), 16) / 255)) }, grossura: { value: 1 }, forca: { value: 0 } },
      vertexShader: VERTICE_CORPO, fragmentShader: FRAGMENTO_CORPO, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    }));
    m.renderOrder = 1.9; f.add(m); silhuetas.add({ parte, u, m, f, t: 0 });
  }
  function largar(s) { s.f.remove(s.m); s.m.material.dispose(); silhuetas.delete(s); }

  function por(a) {
    const l = a.quemVai || a.lugar, y = a.u.quem.chao(l.x, l.z);
    for (const c of [a.p.atras, a.p.frente]) {
      const v = c.malha.material.uniforms;
      c.malha.position.set(l.x, y, l.z); v.altura.value = a.altura;
      if (a.parte.deitado && !a.parte.vira) v.rumo.value.set(1, 0, 0); else v.rumo.value.set(Math.sin(a.rumo), 0, Math.cos(a.rumo));
    }
    a.sombra?.position.set(l.x, y + 0.04, l.z);
  }
  // Leva o projétil adiante; alvo que anda é seguido. Devolve true quando chegou.
  function voar(a, dt) {
    const { parte, u } = a, total = Math.max(0.01, entre(a.ini, a.fim)), k = Math.min(1, (a.voo = (a.voo || 0) + dt * (parte.velocidade || 18)) / total);
    a.lugar = { x: a.ini.x + (a.fim.x - a.ini.x) * k, z: a.ini.z + (a.fim.z - a.ini.z) * k };
    a.rumo = rumoDe(a.ini, a.fim, a.rumo); a.altura = (parte.altura || 0) + (parte.arco || 0) * 4 * k * (1 - k);
    if (!a.passou && parte.aoPassar && (k === 1 || a.voo >= entre(a.ini, u.mira))) {
      a.passou = true; if (parte.acerto) u.aoAcertar?.(u.id, u.mira);
      marcar(parte.aoPassar, u, { x: u.mira.x, z: u.mira.z });
    }
    if (k < 1) return false;
    if (parte.acerto && !parte.aoPassar && (!parte.alvo || u.alvos[parte.alvo])) u.aoAcertar?.(u.id, a.lugar, u.alvos.includes(a.fim) ? a.fim : null);
    marcar(parte.aoChegar || [], u, a.lugar);
    return true;
  }
  function marcar(partes, u, ponto) {
    for (const parte of partes) if (parte.atraso) fila.add({ parte, u, ponto, falta: parte.atraso }); else comecar(parte, u, ponto);
  }

  async function preparar(id) {
    if (prontos.has(id)) return prontos.get(id);
    const partes = (await lerClasses())[id];
    if (!partes) throw new Error('sem partes');
    const nomes = [...new Set(todas(partes).map((p) => p.nome).filter(Boolean))], ms = await Promise.all(nomes.map(modulo));
    const p = { partes, mods: new Map(nomes.map((n, i) => [n, ms[i]])), tempos: partes.filter((q) => q.acerto || todas([q]).some((r) => r.acerto)).map((q) => q.atraso || 0).sort((a, b) => a - b) };
    prontos.set(id, p); return p;
  }
  const daqui = (id, quem) => (a) => a.u.id === id && a.u.quem === quem;
  // Tira o que acompanha o boneco: a vantagem acabou antes da hora ou começou de novo.
  function parar(id, quem) {
    const e = daqui(id, quem);
    for (const a of ativos) if (e(a) && a.parte.segue === true) apagar(a);
    for (const s of silhuetas) if (e(s)) largar(s);
    for (const f of fila) if (e(f) && (f.parte.segue === true || f.parte.silhueta)) fila.delete(f);
  }
  // quem: {x, z, rumo, chao(x, z) -> altura}. alvo: {x, z}, uma lista deles (o primeiro é o principal) ou nada; `fora: true` = já caiu.
  // semEstado: a skill não pegou no alvo, então o que ficaria preso nele não aparece.
  // velocidade: 2 = o poder inteiro na metade do tempo, golpes também. Só o que dura junto com uma vantagem ou um estado fica no tempo normal.
  function tocar(id, quem, alvo, aoAcertar, semEstado, velocidade = 1) {
    const alvos = alvo ? [alvo].flat() : [], mira = alvos[0] || andar(quem, quem.rumo, MIRA);
    const ja = ({ partes, mods }) => { parar(id, quem); marcar(partes, { id, quem, alvos, mira, mods, aoAcertar, semEstado, velocidade, rumo: rumoDe(quem, mira, quem.rumo) }); };
    if (prontos.has(id)) ja(prontos.get(id)); // no mesmo quadro
    else preparar(id).then(ja).catch((e) => console.error('Poder sem efeito:', id, e)); // o jogo segue sem o desenho
  }

  return {
    tocar, parar,
    aquecer: (ids) => Promise.allSettled(ids.map(preparar)), // baixa antes os efeitos da classe escolhida
    tempos: (id) => prontos.get(id)?.tempos ?? [], // segundos em que cada golpe sai na velocidade 1, para casar com o movimento da arma
    limpar() { for (const a of ativos) if (a.parte.segue !== true) apagar(a); for (const f of fila) if (f.parte.segue !== true && !f.parte.silhueta) fila.delete(f); tremor = 0; }, // trocou de mapa: fica só o que acompanha o boneco
    get ativos() { return [...new Set([...ativos, ...fila, ...silhuetas].map((a) => a.u.id))]; },
    get tremor() { return tremor; }, // 0 a 1, para a câmera
    atualizar(dt) {
      tremor = tremor < 0.02 ? 0 : tremor * Math.exp(-dt * 7);
      for (const f of fila) if ((f.falta -= dt * f.u.velocidade) <= 1e-6) { fila.delete(f); comecar(f.parte, f.u, f.ponto); }
      for (const s of silhuetas) { // entra inchada, respira e se apaga no fim
        s.t += dt; const v = s.m.material.uniforms, falta = s.parte.dura - s.t; if (falta <= 0) { largar(s); continue; }
        v.mapa.value = s.f.material.map; v.grossura.value = (s.parte.grossura || 3) * (1 + 2.5 * Math.exp(-s.t * 9)) + Math.sin(s.t * 5) * 0.6;
        v.forca.value = Math.min(1, s.t * 8, falta < 1.2 ? 0.35 + 0.65 * Math.abs(Math.sin(falta * 9)) * Math.min(1, falta * 3) : 1);
      }
      for (const a of ativos) {
        if (a.quemVai?.fora) { a.lugar = { x: a.quemVai.x, z: a.quemVai.z }; a.quemVai = null; a.fx.stop(); }
        const k = a.u.velocidade; if (a.fim && voar(a, dt * k)) { a.fim = null; if (a.parte.some) a.fx.stop(); else { apagar(a); continue; } }
        por(a); a.sobra += dt;
        const n = Math.floor(a.sobra / PASSO + 1e-6);
        if (!n) continue;
        a.sobra -= n * PASSO; a.fx.update(n * PASSO * (a.parte.segue === 'alvo' || (a.parte.segue && a.parte.dura) ? 1 : k));
        if (a.parte.dura && a.fx.t >= a.parte.dura) a.fx.stop();
        if (!a.fim && a.fx.done()) apagar(a); else pintar(a);
      }
    },
  };
}
