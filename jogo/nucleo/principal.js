// Junta cidade, bonecos, câmera e toque. Interfaces em docs/CONTRATOS.md.
import * as THREE from 'three';
import { criarCapital } from '../mapas/capital/capital.js';
import { carregarBonecos } from '../personagem/corpo/bonecos.js';
import { criarCaminho, seguirRota } from './caminho.js';
import { criarCamera, criarTransparencia } from './camera.js';
import { ligarToque } from './toque.js';
import { criarMoradores, PARADOS } from './moradores.js';
import { criarAvisos } from './avisos.js';
import { criarInterface } from '../interface/interface.js';
import { criarPoderes } from '../poderes/poderes.js';
import { SKILLS } from '../poderes/provisorios.js';

const aviso = window.__aviso;
const VELOCIDADE = 1 / 0.15;   // 150 ms por quadradinho
const ALTURA = 1.8;            // boneco, igual a bonecos.js
const PISO = 0.08;             // o piso desenhado da ponte, do cais e dos portões fica até 0,1 acima de cidade.altura
const PERTO = 2.3;             // distância para falar sem dar mais um passo
const CONVERSA = 6;            // segundos de balão
const ARQUIVOS = 79;           // modelos da cidade + folhas dos bonecos, só para a barra

const teste = window.__jogo = { pronto: false, jogador: { x: 0, z: 0, estado: 'parado' }, irPara() {}, area: '', moradores: [], fps: 0 };

function criarRenderer() {
  let r;
  try { r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { aviso.falha('Este navegador não consegue mostrar o jogo em 3D. Atualize o aparelho ou abra em outro navegador.', e); return null; }
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  document.getElementById('tela').append(r.domElement);
  return r;
}

function contarArquivos() {
  if (!window.PerformanceObserver) return () => {};
  let n = 0;
  const o = new PerformanceObserver((l) => {
    n += l.getEntries().filter((e) => /\/(modelos|folhas)\//.test(e.name)).length;
    aviso.progresso(0.05 + 0.75 * Math.min(1, n / ARQUIVOS));
  });
  try { o.observe({ type: 'resource', buffered: true }); } catch { /* navegador antigo: a barra anda por etapas */ }
  return () => o.disconnect();
}

function criarMarca() {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(0.27, 0.36, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }),
  );
  m.renderOrder = 1; m.visible = false;
  return m;
}

async function comecar() {
  const renderer = criarRenderer();
  if (!renderer) return;
  aviso.progresso(0.05, 'Carregando a cidade');
  const parar = contarArquivos();
  const [cidade, bonecos] = await Promise.all([criarCapital(THREE), carregarBonecos(THREE)]);
  parar(); aviso.progresso(0.85, 'Chamando os moradores');

  const cena = new THREE.Scene(); cena.background = new THREE.Color('#c6d3d9'); cena.add(cidade.grupo);
  const caminho = criarCaminho(cidade.tamanho, cidade.anda, PARADOS); // morador parado ocupa o quadradinho
  const vista = criarCamera(THREE), { camera } = vista;
  const vidro = criarTransparencia(THREE, cidade.obstrui);
  const avisos = criarAvisos(THREE, camera, ALTURA);
  // Põe um objeto no chão, inclinado como o chão: na ponte e na escada a sombra não entra no piso.
  const normal = new THREE.Vector3();
  function assentar(o, x, z) {
    const f = 0.3, h = cidade.altura;
    o.position.set(x, h(x, z) + PISO, z);
    normal.set(h(x - f, z) - h(x + f, z), 2 * f, h(x, z - f) - h(x, z + f)).normalize();
    o.quaternion.setFromUnitVectors(o.up, normal);
  }
  const moradores = criarMoradores({ cidade, bonecos, caminho, assentar });
  for (const m of moradores.todos) { cena.add(m.objeto); if (!m.anda) avisos.nomear(m); }

  const heroi = bonecos.criar('aventureiro'); cena.add(heroi.objeto);
  const eu = { x: cidade.inicio.x + 0.5, z: cidade.inicio.z + 0.5, estado: 'parado', rumo: 0, rota: [], conversa: null };
  assentar(heroi.objeto, eu.x, eu.z); vista.ir(heroi.objeto.position);
  const marca = criarMarca(); cena.add(marca);
  let area = '', noLimite = false, tempo = 0, dedo = null, esperaDedo = 0;

  // ---- Pedidos ----
  function marcar(p) {
    assentar(marca, p.x, p.z);
    marca.position.y += 0.05 + (1 - marca.up.dot(normal)) * 1.6; // na escada, passa por cima da quina dos degraus
    marca.visible = true;
  }
  function irPara(x, z, perto) {
    const alvo = caminho.livreMaisProximo(x, z, eu, perto), rota = alvo && caminho.achar(eu, alvo);
    if (!rota) return false;
    eu.conversa = null; eu.rota = rota;
    if (rota.length) marcar(alvo);
    return true;
  }
  function conversar(m) {
    const longe = Math.hypot(m.x - eu.x, m.z - eu.z);
    const rota = longe <= PERTO ? [] : caminho.achar(eu, m, 2.1);
    if (!rota) return;
    avisos.calar(); eu.rota = rota; eu.conversa = m; marca.visible = false;
    moradores.olharPara(m, null, 30); // espera o jogador chegar
  }
  function falar(m) {
    eu.rumo = Math.atan2(m.x - eu.x, m.z - eu.z); eu.conversa = null;
    moradores.olharPara(m, eu, CONVERSA); avisos.falar(m, moradores.frase(m), CONVERSA);
  }
  function largarConversa() { if (eu.conversa) { eu.conversa.atento = 0.01; eu.conversa = null; } }

  // ---- Toque ----
  const raio = new THREE.Raycaster(), ponta = new THREE.Vector2(), piso = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), onde = new THREE.Vector3();
  let larg = 1, alt = 1;
  function chaoEm(px, py) {
    raio.setFromCamera(ponta.set(px / larg * 2 - 1, 1 - py / alt * 2), camera);
    const [b] = raio.intersectObject(cidade.chao, false);
    const p = b ? b.point : raio.ray.intersectPlane(piso, onde), t = cidade.tamanho - 0.01;
    return p && { x: Math.min(t, Math.max(0, p.x)), z: Math.min(t, Math.max(0, p.z)) };
  }
  const peito = new THREE.Vector3();
  const escondido = (m) => vidro.escondido(camera, peito.copy(m.objeto.position).setY(m.objeto.position.y + 1));
  function moradorEm(px, py) {
    let melhor = null, perto = Infinity;
    for (const m of moradores.todos) {
      const pe = avisos.naTela(m, 0), topo = avisos.naTela(m, ALTURA), meia = Math.max(20, (pe.y - topo.y) * 0.3);
      if (pe.z > 1 || Math.abs(px - pe.x) > meia || py < topo.y - 6 || py > pe.y + 14) continue;
      const d = camera.position.distanceTo(m.objeto.position);
      if (d < perto && !escondido(m)) { perto = d; melhor = m; }
    }
    return melhor;
  }
  const perto = (m) => Math.hypot(m.x - eu.x, m.z - eu.z) <= PERTO;
  const toque = ligarToque(renderer.domElement, {
    ponto: (x, y) => controles.ponto(x, y),
    tocar(x, y) {
      const m = moradorEm(x, y);
      if (controles.direcao && !(m && perto(m))) return; // com o polegar no direcional, só fala com quem está ao lado
      largarConversa();
      if (m) return conversar(m);
      const p = chaoEm(x, y); if (p) irPara(p.x, p.z);
    },
    seguir(x, y) { if (!dedo) { largarConversa(); esperaDedo = 0; } dedo = { x, y }; },
    soltar(parar) { dedo = null; if (parar) irPara(eu.x, eu.z); },
    girar: vista.girar, aproximar: vista.aproximar,
  });

  // ---- Direcional e poderes ----
  const quem = { get x() { return eu.x; }, get z() { return eu.z; }, get rumo() { return eu.rumo; }, chao: (x, z) => cidade.altura(x, z) + PISO };
  const poderes = criarPoderes(THREE, cena, SKILLS);
  const controles = criarInterface({
    poderes, usar: (id) => poderes.usar(id, quem), falar: conversar,
    aoComecarAndar: () => { largarConversa(); eu.rota = []; }, aoSoltar: () => toque.largar(),
  });
  // Direção da tela virada para o mundo conforme a câmera. Devolve se o direcional está em uso.
  function seguirDirecional(dt) {
    const d = controles.direcao;
    if (!d) return false;
    if (eu.rota.length) eu.rota = [];
    eu.rumo = Math.atan2(d.x, d.y) + vista.giro;
    eu.estado = caminho.deslizar(eu, eu.rumo, VELOCIDADE * dt) > 1e-4 ? 'andando' : 'parado';
    return true;
  }
  function vizinho() { // morador mais perto, ao alcance da fala
    let melhor = null, d = PERTO;
    for (const m of moradores.todos) { const q = Math.hypot(m.x - eu.x, m.z - eu.z); if (q < d && m !== avisos.falante) { d = q; melhor = m; } }
    return melhor;
  }
  function seguirDedo(dt) { // refaz também com o dedo parado: a câmera anda e o chão debaixo dele muda
    if (!dedo || (esperaDedo -= dt) > 0) return;
    esperaDedo = 0.1;
    const p = chaoEm(dedo.x, dedo.y); if (p) irPara(p.x, p.z, 0.3);
  }

  // ---- Passo do jogo ----
  function passo(dt) {
    tempo += dt;
    if (!seguirDirecional(dt)) {
      seguirDedo(dt);
      const rumo = seguirRota(eu, eu.rota, VELOCIDADE * dt);
      if (rumo !== null) eu.rumo = rumo;
      eu.estado = eu.rota.length ? 'andando' : 'parado';
    }
    if (!eu.rota.length && eu.conversa) falar(eu.conversa);
    if (avisos.falante && Math.hypot(avisos.falante.x - eu.x, avisos.falante.z - eu.z) > 5) avisos.calar();

    assentar(heroi.objeto, eu.x, eu.z);
    vista.atualizar(dt, heroi.objeto.position);
    heroi.mostrar(eu.estado, eu.rumo, vista.giro); heroi.atualizar(dt, camera);
    moradores.atualizar(dt, camera, eu);
    vidro.atualizar(dt, camera, heroi.objeto.position, ALTURA);
    cidade.atualizar(dt); poderes.atualizar(dt); controles.atualizar(vizinho());

    if (marca.visible) {
      marca.material.opacity = Math.max(0, Math.min(0.85, marca.material.opacity + (eu.rota.length ? 6 : -5) * dt));
      const s = 1 + 0.08 * Math.sin(tempo * 7); marca.scale.set(s, 1, s);
      if (!eu.rota.length && marca.material.opacity === 0) marca.visible = false;
    }
    const agora = cidade.area(eu.x, eu.z);
    if (agora !== area) { area = agora; avisos.area(area); }
    const falta = Math.min(eu.x, eu.z, cidade.tamanho - eu.x, cidade.tamanho - eu.z); // até a borda do mapa
    if (!noLimite && falta < 1.6) { noLimite = true; avisos.limite(); } else if (falta > 4) noLimite = false;
    avisos.atualizar(dt, escondido, heroi);
  }

  // ---- Tela ----
  const tela = document.getElementById('tela');
  function ajustar() {
    larg = tela.clientWidth || 1; alt = tela.clientHeight || 1;
    renderer.setSize(larg, alt, false); vista.tamanho(larg, alt); avisos.tamanho(larg, alt);
  }
  new ResizeObserver(() => { ajustar(); if (teste.pronto) renderer.render(cena, camera); }).observe(tela);
  ajustar();

  Object.defineProperties(teste.jogador, { x: { get: () => eu.x }, z: { get: () => eu.z }, estado: { get: () => eu.estado } });
  Object.defineProperty(teste, 'area', { get: () => area });
  Object.defineProperty(teste, 'moradores', { get: () => moradores.todos.map((m) => ({ id: m.id, nome: m.nome, x: m.x, z: m.z, estado: m.estado, anda: m.anda, rumo: m.rumo, tela: avisos.naTela(m, ALTURA / 2) })) });
  Object.defineProperty(teste, 'camera', { get: () => ({ giro: vista.giro, distancia: vista.distancia }) });
  Object.defineProperty(teste, 'transparentes', { get: () => cidade.obstrui.filter((m) => m.material.transparent).map((m) => m.name) });
  Object.defineProperty(teste, 'tela', { get: () => ({ modo: controles.modo, girado: controles.girado, direcao: controles.direcao, lugares: controles.lugares, poderes: poderes.ativos, balao: avisos.falante?.nome ?? null }) });
  Object.assign(teste, {
    girar: vista.girar,
    irPara: (x, z) => { largarConversa(); return irPara(x, z); },
    pisa: caminho.cabe,
    naTela: (x, z) => { const p = onde.set(x, cidade.altura(x, z), z).project(camera); return { x: (p.x + 1) / 2 * larg, y: (1 - p.y) / 2 * alt }; },
    // Para testes: pausa o laço, adianta o relógio em passos de 1/60 s e desenha um quadro.
    pausar: (sim) => { travado = sim; ligar(); },
    avancar: (s, cada) => { for (let t = 0; t < s - 1e-9; t += 1 / 60) { passo(1 / 60); cada?.(); } },
    desenhar: () => { renderer.render(cena, camera); return { ...renderer.info.render }; },
  });

  // ---- Laço ----
  let travado = false, antes = 0, quadros = 0, soma = 0, lento = 0;
  function quadro(agora) {
    const real = antes ? (agora - antes) / 1000 : 1 / 60; antes = agora;
    try { passo(Math.min(0.1, Math.max(0, real))); renderer.render(cena, camera); }
    catch (e) { renderer.setAnimationLoop(null); aviso.falha('O jogo travou. Toque para abrir de novo.', e); return; }
    if (real > 0.25) return; // engasgo isolado não conta
    quadros++; soma += real;
    if (soma < 1) return;
    teste.fps = Math.round(quadros / soma); quadros = soma = 0;
    // aparelho que não dá conta: baixa a nitidez aos poucos
    lento = teste.fps < 42 ? lento + 1 : 0;
    if (lento >= 3 && renderer.getPixelRatio() > 1.25) { renderer.setPixelRatio(Math.max(1.25, renderer.getPixelRatio() - 0.25)); lento = 0; }
  }
  function ligar() {
    antes = 0; quadros = soma = lento = 0;
    renderer.setAnimationLoop(document.hidden || travado ? null : quadro);
  }
  document.addEventListener('visibilitychange', ligar);
  addEventListener('pageshow', ligar);
  renderer.domElement.addEventListener('webglcontextrestored', () => cena.traverse((o) => { if (o.isLight && o.shadow) o.shadow.needsUpdate = true; }));

  aviso.progresso(0.92, 'Acendendo as luzes');
  await new Promise((r) => setTimeout(r, 30)); // deixa a barra aparecer antes do trabalho pesado
  await renderer.compileAsync(cena, camera);
  passo(1 / 60); renderer.render(cena, camera);
  aviso.progresso(1); aviso.pronto(); teste.pronto = true;
  ligar();
}

comecar().catch((e) => aviso.falha('Não consegui carregar a cidade. Confira a internet e tente de novo.', e));
