// Junta mapas, bonecos, luta, telas e toque. Interfaces em docs/CONTRATOS.md.
import * as THREE from 'three';
import { CABELOS, CORES, carregarBonecos } from '../personagem/corpo/bonecos.js';
import { mostrarRetrato } from '../personagem/corpo/retrato.js';
import { criarArmas } from '../armas/armas.js';
import { criarPoderes } from '../poderes/poderes.js';
import { carregarCompanheiros } from '../bichinhos/companheiro.js';
import { ativarBichinho } from '../regras/bichinhos.js';
import { criarAdministrador, trocarClasseLivre } from '../regras/admin.js';
import { ARMAS, ATAQUE, CLASSES, NIVEL_DA_ESCOLHA, armaDe } from '../regras/classes.js';
import { PEDRAS, aprimorar, avaliar } from '../regras/aprimorar.js';
import { ATRIBUTOS, xpParaSubir } from '../regras/progresso.js';
import { EFEITOS, comprar, fabricar, guardar as porNaMochila, usarAutomatico, usarItem, vender, venderArma } from '../regras/itens.js';
import { abrir, criarJogador, equipar, escolherClasse, evoluirClasse, ganharArma, ganharXp, gastarPonto, podeEscolherClasse, podeEvoluir, pontosDeSkillLivres, pontosLivres, recomecar, salvar, skillsAbertas, subirSkill } from '../regras/jogador.js';
import { criarInterface } from '../interface/interface.js';
import { criarPlacar } from '../interface/placar.js';
import { criarMochila } from '../interface/mochila.js';
import { criarAtributos } from '../interface/atributos.js';
import { criarMestre } from '../interface/mestre.js';
import { criarSkills } from '../interface/skills.js';
import { criarLoja } from '../interface/loja.js';
import { criarBancada } from '../interface/bancada.js';
import { criarAutomatico } from '../interface/automatico.js';
import { lerAjustes } from '../interface/configuracoes.js';
import { criarAprimorador } from '../interface/aprimorador.js';
import { criarGuia } from '../interface/guia.js';
import { criarRecomecar } from '../interface/recomecar.js';
import { criarViagem } from '../interface/viagem.js';
import { criarModoTeste } from '../interface/modo-teste.js';
import { criarAvisosDeLuta, numero } from '../interface/luta.js';
import { pegou } from '../interface/ganhos.js';
import { criarEntrada } from '../interface/entrada/entrada.js';
import { erro } from '../interface/entrada/regras.js';
import { criarServicoLocal } from '../interface/entrada/servico-local.js';
import { seguirRota } from './caminho.js';
import { criarCamera } from './camera.js';
import { ligarToque } from './toque.js';
import { criarAvisos } from './avisos.js';
import { EM_OBRAS, criarLugar } from './lugar.js';
import { REGIOES, cidadePronta, nomeDoMapa, regiaoDe } from './regioes.js';
import { criarCombate } from './combate.js';
import { criarAchados } from './achados.js';
import { criarQualidade } from './qualidade.js';

const aviso = window.__aviso;
const VELOCIDADE = 1 / 0.15;   // 150 ms por quadradinho
const ALTURA = 1.8;            // boneco, igual a bonecos.js
const PERTO = 2.3;             // distância para falar sem dar mais um passo
const CONVERSA = 6;            // segundos de balão
const VESTIR = 8000;           // ms esperando corpo e cabelo do personagem; depois o jogo abre e eles aparecem quando chegarem
const SALVA = 5;               // segundos entre uma gravação e outra enquanto só o XP ou a mochila muda
const ISCA = 10;               // até onde o cheiro da isca chega
const VENTO = 15, SOSSEGO = 9; // a Pena do Vento leva pelo menos até aqui, e longe de monstro e de portão
const SEM_PROGRESSO = {        // o progresso existe e não abriu: joga sem gravar por cima
  estragado: 'Seu progresso guardado não abriu e o jogo não está salvando. No Menu, toque em Começar de novo.',
  'versao-nova': 'Seu progresso é de uma versão mais nova. Atualize a página; até lá o jogo não salva.',
  'sem-acesso': 'Este navegador não deixa guardar o progresso. Dá para jogar, mas nada fica salvo.',
};
const ARQUIVOS = 79;           // modelos da cidade + folhas dos bonecos, só para a barra

// Modo administrador: só a página /admin liga, com window.__admin. Progresso em chaves próprias.
const ADMIN = window.__admin === true, novoJogador = ADMIN ? criarAdministrador : criarJogador;

const teste = window.__jogo = { pronto: false, jogador: { x: 0, z: 0, estado: 'parado' }, irPara() {}, area: '', moradores: [], fps: 0 };

function criarRenderer() {
  let r;
  try { r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { aviso.falha('Este navegador não consegue mostrar o jogo em 3D. Atualize o aparelho ou abra em outro navegador.', e); return null; }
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

function criarMarca(color = '#fff3c4') {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(0.27, 0.36, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }),
  );
  m.renderOrder = 1; m.visible = false;
  return m;
}

// A entrada vem primeiro; a cidade só é montada quando alguém toca em Jogar, uma vez, e serve a todos os personagens.
function comecar() {
  const renderer = criarRenderer();
  if (!renderer) return;
  const qualidade = criarQualidade(renderer); teste.graficos = qualidade;
  qualidade.mudar(lerAjustes().graficos);
  const servico = ADMIN ? criarServicoLocal(undefined, 'rpg-web.admin') : criarServicoLocal(); let companheiros = null, baixando = carregarBonecos(THREE), jogarCom = null, primeira = true;
  baixando.catch(() => {}); // sem rede agora: tenta de novo no Jogar
  const entrada = criarEntrada({ servico, cabelos: CABELOS, cores: CORES, classes: CLASSES, mostrar: mostrarRetrato, async aoJogar(p) {
    let parar;
    if (primeira) { aviso.abrir('Carregando a cidade'); parar = contarArquivos(); }
    try {
      const bonecos = await baixando.catch(() => (baixando = carregarBonecos(THREE)));
      companheiros ??= await carregarCompanheiros(THREE).catch((e) => { console.error(e); return null; }); // sem eles o jogo abre assim mesmo
      jogarCom ??= criarMundo({ companheiros, renderer, qualidade, bonecos, servico, entrada, aparencia: { sexo: p.sexo, cabelo: p.cabelo, cor: p.cor } });
      await jogarCom(p); primeira = false;
    } catch (e) { console.error(e); throw erro('sem-mundo', 'Não consegui carregar a cidade. Confira a internet e tente de novo.'); }
    finally { parar?.(); aviso.pronto(); }
  } });
  // O administrador já encontra um personagem pronto.
  async function preparar() {
    if (!ADMIN || (await servico.personagens()).length) return;
    const p = await servico.criarPersonagem({ nome: 'Admin', sexo: 'm', cabelo: null, cor: null });
    await salvar(criarAdministrador(p), servico.deposito(p.id));
  }
  preparar().catch(console.error).finally(() => { aviso.pronto(); entrada.abrir(); });
}

// Monta o jogo ainda sem mapa e sem personagem. Devolve jogarCom(personagem), que abre o progresso dele e põe os dois na cena.
function criarMundo({ companheiros, renderer, qualidade, bonecos, servico, entrada, aparencia }) {
  const lugares = new Map(); let lugar = null;
  const cena = new THREE.Scene(); cena.background = new THREE.Color('#c6d3d9');
  const vista = criarCamera(THREE), { camera } = vista;
  const avisos = criarAvisos(THREE, camera, ALTURA);

  // ---- Jogador ----
  let j = criarJogador({}), deposito = null, naoSalva = null; // deposito: onde este personagem salva; null = ninguém jogando
  let sujo = 0, reclamou = false;
  function depois() { sujo ||= tempo + SALVA; } // salva daqui a pouco
  async function guardar() { // devolve false só quando tentou e não deu
    sujo = 0; if (naoSalva || !deposito) return true;
    if (lugar && !eu.caido) j.onde = { mapa: lugar.mapa.id, x: eu.x, z: eu.z }; // para voltar onde parou
    const r = await salvar(j, deposito); if (!r.ok && !reclamou) { reclamou = true; avisos.avisar(r.texto, 'risco', 6); }
    return r.ok;
  }
  const heroi = bonecos.criar('aventureiro', aparencia), figura = heroi.objeto.getObjectByName('figura'); cena.add(heroi.objeto);
  const eu = { x: 0, z: 0, estado: 'parado', rumo: 0, rota: [], conversa: null, corrida: null, caido: false };
  const marca = criarMarca(), mira = criarMarca('#ff6a4a'); cena.add(marca, mira);
  let area = '', tempo = 0, dedo = null, esperaDedo = 0, trocando = false, naPorta = null, tombo = 0, testando = false;

  // ---- Luta ----
  const poderes = criarPoderes(THREE, cena);
  const achados = criarAchados(THREE, cena, ({ tipo, id, mais, n }) => {
    pegou(id, n);
    if (tipo === 'item') { porNaMochila(j, id, n); depois(); return; }
    if (tipo === 'pedra') j.pedras[id]++; else ganharArma(j, id, mais);
    avisos.avisar(tipo === 'pedra' ? `+1 ${PEDRAS[id].nome}` : `Você achou: ${ARMAS[id].nome}${mais ? ` +${mais}` : ''}`, 'achado', 4); guardar();
  });
  const combate = criarCombate({
    eu, jogador: () => j, heroi, armas: criarArmas(THREE), poderes, camera, lugar: () => lugar, direcional: () => !!controles.direcao, naTela: avisos.naTela, avisar: avisos.avisar,
    aoMatar: ganhar, aoLargar: (coisa, x, z) => achados.soltar(coisa, x, z, lugar.chao(x, z)), aoCair: () => { marca.visible = false; avisosDeLuta.cair(); },
  });
  const encaixarSkills = () => controles.encaixar(skillsAbertas(j).map((s) => s.id)); // já salva
  function ganhar(xp, nivelDoMonstro) {
    const r = ganharXp(j, xp, nivelDoMonstro);
    if (!r.subiu) return depois();
    combate.mudou(); combate.descansar(); encaixarSkills(); avisosDeLuta.subiu(j.nivel, r); // o aviso já manda ir ao Mestre; nada abre sozinho
  }

  // ---- Itens ----
  const semCaber = { // por que a ação do item não cabe aqui; o item só é gasto se couber
    cidade: () => lugar.mapa.id === regiao().cidade && 'Você já está na cidade',
    'ao-acaso': () => lugar.mapa.id === regiao().cidade && 'O vento só leva você fora da cidade',
    isca: () => !combate.porPerto(ISCA).length && 'Nenhum monstro por perto',
  };
  const acoes = { cidade: () => trocarMapa(regiao().cidade), 'ao-acaso': soprar, isca: () => combate.atrair(ISCA) };
  function soprar() { // Pena do Vento: um lugar qualquer do mesmo pedaço de chão
    const { caminho, mapa } = lugar, longeDe = (p, l) => Math.min(99, ...l.map((q) => Math.hypot(q.x - p.x, q.z - p.z))); let onde = null, melhor = -1;
    for (let i = 0; i < 40 && melhor < SOSSEGO; i++) {
      const p = caminho.livreMaisProximo(Math.random() * mapa.tamanho, Math.random() * mapa.tamanho, eu);
      const nota = p && longeDe(p, [eu]) >= VENTO ? longeDe(p, [...mapa.portais, ...(lugar.bichos?.todos ?? []).filter(lugar.bichos?.vivo)]) : -1;
      if (nota > melhor) { melhor = nota; onde = p; }
    }
    if (!onde) return;
    largarTudo(); Object.assign(eu, onde, { corrida: null }); marca.visible = false; lugar.assentar(heroi.objeto, eu.x, eu.z); vista.ir(heroi.objeto.position);
  }
  function mostrarUso(vida, sp) { // o que voltou, em cima da cabeça
    for (const [n, tipo] of [[vida, 'cura'], [sp, 'sp']]) if (n >= 1) { const p = avisos.naTela(heroi, 1.8); numero(p.x, p.y, Math.round(n), tipo); }
  }
  // Um item da mochila, pela mochila, por um atalho ou por um botão. Devolve { ok, texto, vida, sp, acao? }; sem ok, nada foi gasto.
  function usar(id) {
    const acao = EFEITOS[id]?.acao, motivo = trocando ? 'Espere um instante' : acao && semCaber[acao]();
    const r = motivo ? { ok: false, motivo: 'nao-cabe', texto: motivo } : usarItem(j, eu.lutador, id, combate.agora);
    if (!r.ok) { avisos.avisar(r.texto); return r; }
    if (r.vida || r.sp) mostrarUso(r.vida, r.sp); else avisos.avisar(r.texto);
    if (acao) acoes[acao](); else if (EFEITOS[id].estado?.id === 'fumo') combate.espantar();
    guardar(); return r;
  }
  function usarSozinho() {
    const l = eu.lutador, { vida, mana } = l; if (eu.caido || !usarAutomatico(j, l, combate.agora)) return;
    mostrarUso(l.vida - vida, l.mana - mana); depois();
  }

  // ---- Telas ----
  const mudar = (fazer) => (...a) => { const r = fazer(...a); if (r?.ok ?? true) { combate.mudou(); guardar(); } return r; };
  const mochila = criarMochila({ jogador: () => j, equipar: mudar((n) => equipar(j, n)), usar, atalho: (id) => controles.porNoAtalho(id), chamar: mudar((id) => ativarBichinho(j, id)) });
  const atributos = criarAtributos({ jogador: () => j, gastar: mudar((a) => gastarPonto(j, a)) });
  const abriu = (r) => { if (r.ok) encaixarSkills(); return r; }; // classe nova ou avançada: as skills vão para os botões livres
  const mestre = criarMestre({ jogador: () => j, escolher: mudar((id) => abriu(escolherClasse(j, id))), evoluir: mudar(() => abriu(evoluirClasse(j))),
    livre: ADMIN ? mudar((id) => { const r = abriu(trocarClasseLivre(j, id)); if (r.ok) combate.em(0, combate.descansar); return r; }) : null });
  const skills = criarSkills({ jogador: () => j, subir: mudar((id) => subirSkill(j, id)), atalho: (id) => controles.porNoAtalho(id) });
  const loja = criarLoja({ jogador: () => j, comprar: mudar((id, n) => comprar(j, id, n)), vender: mudar((id, n) => vender(j, id, n)), venderArma: mudar((n) => venderArma(j, n)) });
  const bancada = criarBancada({ jogador: () => j, fabricar: mudar((r, vezes) => fabricar(j, r, vezes)) });
  const automatico = criarAutomatico({ jogador: () => j, guardar, ponto: (x, y) => controles.ponto(x, y) });
  const aprimorador = criarAprimorador({ jogador: () => j, avaliar, aprimorar: mudar((n, pedra) => aprimorar(j, n, pedra, Math.random)), ponto: (x, y) => controles.ponto(x, y) });
  const regiao = () => regiaoDe(lugar.mapa.id), guia = criarGuia({ regiao });
  const viagem = criarViagem({ regioes: REGIOES, aqui: () => regiao().cidade, nivel: () => j.nivel, livre: () => testando, viajar: (cidade) => trocarMapa(cidade) });
  const abrirDe = { aprimorador: () => aprimorador.abrir(), guia: guia.abrir, teleporte: viagem.abrir, classes: mestre.abrir, loja: loja.abrir, bancada: bancada.abrir };
  let recomeco = null;
  function criarRecomeco(p) { // um por personagem: o texto depende de o progresso dele ter aberto
    recomeco?.raiz.remove();
    recomeco = criarRecomecar({ jogador: () => j, naoAbriu: !!naoSalva, texto: ADMIN ? 'O administrador volta como novo: nível máximo, sem classe e com tudo na mochila.' : undefined, async apagar() {
      const d = deposito; deposito = null; // daqui em diante o progresso velho não pode ser gravado por cima
      const r = await recomecar(novoJogador({ nome: j.nome, ...j.aparencia }), d);
      if (r.ok) await jogarCom(p).catch(() => location.reload()); else deposito = d;
      return r;
    } });
  }
  // PROVISÓRIO: Modo teste
  function irAoNivel(n) {
    Object.assign(j, { nivel: 1, xp: 0, avancada: false, skills: {}, atributos: Object.fromEntries(ATRIBUTOS.map((a) => [a, 1])) }); while (j.nivel < n) ganharXp(j, xpParaSubir(j.nivel));
    if (n < NIVEL_DA_ESCOLHA) j.classe = 'peregrino'; // classe abaixo do 10 é um progresso que não abre de novo
    if (!equipar(j, j.arma).ok) j.itens.some((i) => equipar(j, i.n).ok); // a arma da mão pede nível ou classe que ele já não tem
  }
  const modoTeste = criarModoTeste({
    nivel: mudar((n) => { irAoNivel(n); encaixarSkills(); combate.mudou(); combate.descansar(); }),
    classe: mudar((id) => {
      if (id !== 'peregrino' && j.nivel < NIVEL_DA_ESCOLHA) irAoNivel(NIVEL_DA_ESCOLHA);
      j.classe = 'peregrino'; if (id !== 'peregrino') escolherClasse(j, id); else equipar(j, j.itens.find((i) => i.id === 'espada-de-treino').n);
      encaixarSkills(); combate.mudou(); combate.descansar();
    }),
    pedras: mudar(() => { for (const id in j.pedras) j.pedras[id] += 20; }),
    armas: mudar(() => { for (let d = 1; d <= 5; d++) { const { id } = armaDe(CLASSES[j.classe].tipo, d); if (!j.itens.some((i) => i.id === id)) ganharArma(j, id); } }),
  });
  const avisosDeLuta = criarAvisosDeLuta({ voltar: () => { combate.levantar(); trocarMapa(regiao().cidade); } });
  const telas = [mochila, atributos, skills, mestre, loja, bancada, automatico, aprimorador, guia, viagem, modoTeste, entrada];
  const telaAberta = () => !!recomeco?.aberto || controles.aberto || telas.some((t) => t.aberto); // controles.aberto: Configurações

  // ---- Mapas ----
  const cortina = document.getElementById('troca');
  async function fecharCortina(nome) {
    trocando = true; toque.largar();
    cortina.firstElementChild.textContent = nome ?? ''; cortina.hidden = false; void cortina.offsetWidth; cortina.classList.add('cheia');
    await new Promise((r) => setTimeout(r, 230)); // a cortina fecha antes do trabalho pesado
  }
  function abrirCortina() { trocando = false; cortina.classList.remove('cheia'); setTimeout(() => { if (!trocando) cortina.hidden = true; }, 220); }
  async function abrirLugar(id) {
    if (!lugares.has(id)) lugares.set(id, await criarLugar(THREE, id, bonecos));
    for (const [k, l] of lugares) if (![regiaoDe(id).cidade, id, lugar?.mapa.id].includes(k)) { l.soltar(renderer, true); lugares.delete(k); } // guarda só a cidade da região e os dois últimos
    return lugares.get(id);
  }
  function entrar(novo, onde) { // põe o lugar na cena e o jogador nele
    if (novo !== lugar) lugar?.soltar(renderer);
    achados.limpar(); combate.limpar();
    lugar = novo; cena.add(lugar.grupo); qualidade.lugar(lugar.grupo);
    if (j.cidade !== regiao().cidade) { j.cidade = regiao().cidade; guardar(); } // é aqui que o jogo reabre
    avisos.esquecer(); for (const m of lugar.moradores?.todos ?? []) if (!m.anda) { avisos.nomear(m); if (m.sozinha) avisos.guiar(m); }
    Object.assign(eu, { x: onde.x + 0.5, z: onde.z + 0.5, rota: [], conversa: null }); marca.visible = false; area = ''; dedo = null;
    lugar.assentar(heroi.objeto, eu.x, eu.z); vista.ir(heroi.objeto.position);
  }
  async function trocarMapa(id, chega) {
    if (trocando) return;
    await fecharCortina(nomeDoMapa(id));
    try {
      const novo = await abrirLugar(id); entrar(novo, chega ?? novo.mapa.inicio);
      await renderer.compileAsync(cena, camera);
    } catch (e) {
      if (e.message !== EM_OBRAS) console.error(e);
      avisos.avisar(e.message === EM_OBRAS ? EM_OBRAS : 'Não consegui abrir o caminho. Confira a internet e tente de novo.', 'risco', 5);
    }
    abrirCortina(); passo(1 / 60); renderer.render(cena, camera); ligar();
  }

  // ---- Personagens ----
  // O mundo é um só: entra outro progresso, o boneco troca de roupa e a luta começa do zero. Se falhar, nada mudou.
  async function jogarCom(p) {
    const d = servico.deposito(p.id), salvo = await abrir(d), novo = salvo.jogador ?? novoJogador(p), cidade = cidadePronta(novo.cidade)?.cidade ?? 'capital';
    await fecharCortina(nomeDoMapa(cidade));
    try {
      const onde = await abrirLugar(cidade).catch((e) => { if (cidade === 'capital') throw e; console.error(e); return abrirLugar('capital'); }); // cidade com problema não prende o jogador fora do jogo
      aviso.progresso(0.85, 'Chamando os moradores');
      await Promise.race([heroi.vestir(novo.aparencia), new Promise((r) => setTimeout(r, VESTIR))]);
      j = novo; deposito = d; naoSalva = SEM_PROGRESSO[salvo.motivo]; sujo = 0; reclamou = testando = false; criarRecomeco(p);
      Object.assign(eu, { rumo: 0, estado: 'parado' }); naPorta = null; combate.levantar(); combate.mudou();
      entrar(onde, onde.mapa.inicio);
      await voltarAOnde(novo.onde);
      aviso.progresso(0.92, 'Acendendo as luzes'); await new Promise((r) => setTimeout(r, 30)); // deixa a barra aparecer antes do trabalho pesado
      await renderer.compileAsync(cena, camera);
    } finally { abrirCortina(); }
    passo(1 / 60); renderer.render(cena, camera); aviso.progresso(1); teste.pronto = true; ligar();
    const recado = naoSalva ?? (servico.temporario && SEM_PROGRESSO['sem-acesso']);
    if (recado) avisos.avisar(recado, 'risco', 12); else if (salvo.motivo === 'copia') avisos.avisar('Abri a cópia anterior do seu progresso.', 'recado', 6);
    else if (podeEscolherClasse(j) || podeEvoluir(j)) avisos.avisar(`Você já pode ${podeEvoluir(j) ? 'evoluir de classe' : 'escolher sua classe'}. Procure o Mestre Tibério.`, 'recado', 6);
  }
  // Reabre no mapa e no ponto onde parou. Se não der, fica na entrada da cidade.
  async function voltarAOnde(p) {
    if (!(typeof p?.mapa === 'string' && Number.isFinite(p.x) && Number.isFinite(p.z))) return;
    try {
      if (p.mapa !== lugar.mapa.id) { const outro = await abrirLugar(p.mapa); entrar(outro, outro.mapa.inicio); }
      const livre = lugar.caminho.livreMaisProximo(p.x, p.z, lugar.mapa.inicio);
      if (livre) { Object.assign(eu, { x: livre.x, z: livre.z }); lugar.assentar(heroi.objeto, eu.x, eu.z); vista.ir(heroi.objeto.position); }
    } catch (e) { console.error(e); }
  }
  async function trocarDePersonagem() {
    if (trocando) return;
    const avisado = reclamou; if (!(await guardar()) && !avisado) return; // não salvou: avisa e fica; no segundo toque sai assim mesmo
    deposito = null; teste.pronto = false;
    document.getElementById('voltar').click(); // desfaz o "Deitar a tela" e fecha menu e painel
    entrada.abrir('escolher');
  }

  // ---- Pedidos ----
  function marcar(p) {
    const normal = lugar.assentar(marca, p.x, p.z);
    marca.position.y += 0.05 + (1 - marca.up.dot(normal)) * 1.6; // na escada, passa por cima da quina dos degraus
    marca.visible = true;
  }
  function irPara(x, z, perto) {
    if (eu.caido) return false;
    const { caminho } = lugar, alvo = caminho.livreMaisProximo(x, z, eu, perto), rota = alvo && caminho.achar(eu, alvo);
    if (!rota) return false;
    eu.conversa = null; combate.parar(); eu.rota = rota;
    if (rota.length) marcar(alvo);
    return true;
  }
  function conversar(m) {
    const longe = Math.hypot(m.x - eu.x, m.z - eu.z);
    const rota = longe <= PERTO ? [] : lugar.caminho.achar(eu, m, 2.1);
    if (!rota) return;
    avisos.calar(); combate.parar(); eu.rota = rota; eu.conversa = m; marca.visible = false;
    lugar.moradores.olharPara(m, null, 30); // espera o jogador chegar
  }
  function falar(m) {
    const { moradores } = lugar;
    eu.rumo = Math.atan2(m.x - eu.x, m.z - eu.z); eu.conversa = null;
    if (m.sozinha) { moradores.olharPara(m, eu, CONVERSA); return abrirDe[m.abre](); } // já está falando: vai direto para a explicação
    moradores.olharPara(m, eu, CONVERSA); avisos.falar(m, moradores.frase(m), CONVERSA);
    if (m.abre) combate.em(1.1, () => { if (avisos.falante === m) abrirDe[m.abre](); }); // dá tempo de ler a fala
  }
  function largarConversa() { if (eu.conversa) { eu.conversa.atento = 0.01; eu.conversa = null; } }
  function largarTudo() { largarConversa(); combate.parar(); eu.rota = []; }

  // ---- Toque ----
  const raio = new THREE.Raycaster(), ponta = new THREE.Vector2(), piso = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), onde = new THREE.Vector3();
  let larg = 1, alt = 1;
  function chaoEm(px, py) {
    raio.setFromCamera(ponta.set(px / larg * 2 - 1, 1 - py / alt * 2), camera);
    const [b] = raio.intersectObject(lugar.mapa.chao, false);
    const p = b ? b.point : raio.ray.intersectPlane(piso, onde), t = lugar.mapa.tamanho - 0.01;
    return p && { x: Math.min(t, Math.max(0, p.x)), z: Math.min(t, Math.max(0, p.z)) };
  }
  const peito = new THREE.Vector3();
  const escondido = (m) => lugar.vidro.escondido(camera, peito.copy(m.objeto.position).setY(m.objeto.position.y + 1));
  // Quem da lista está debaixo do dedo, o mais perto da câmera primeiro.
  function noDedo(lista, px, py, altura, tapa) {
    let melhor = null, perto = Infinity;
    for (const m of lista) {
      const pe = avisos.naTela(m, 0), topo = avisos.naTela(m, altura(m)), meia = Math.max(22, (pe.y - topo.y) * 0.35);
      if (pe.z > 1 || Math.abs(px - pe.x) > meia || py < Math.min(topo.y, pe.y - 36) - 6 || py > pe.y + 14) continue;
      const d = camera.position.distanceTo(m.objeto.position);
      if (d < perto && !tapa(m)) { perto = d; melhor = m; }
    }
    return melhor;
  }
  const perto = (m) => Math.hypot(m.x - eu.x, m.z - eu.z) <= PERTO;
  const toque = ligarToque(renderer.domElement, {
    ponto: (x, y) => controles.ponto(x, y),
    tocar(x, y) {
      if (eu.caido || trocando) return;
      const { moradores, bichos } = lugar, b = bichos && noDedo(bichos.todos.filter((q) => q.perto && bichos.vivo(q)), x, y, (q) => q.corpo.alturaNaTela, () => false);
      if (b) { largarConversa(); return combate.mandar(b); } // com o polegar no direcional só marca e bate se alcançar
      const m = moradores && noDedo(moradores.todos, x, y, () => ALTURA, escondido);
      if (controles.direcao && !(m && perto(m))) return; // com o polegar no direcional, só fala com quem está ao lado
      largarConversa();
      if (m) return conversar(m);
      const a = noDedo(achados.todos, x, y, () => 0.9, () => false), p = a ?? chaoEm(x, y); if (p) irPara(p.x, p.z);
    },
    seguir(x, y) { if (!dedo) { largarConversa(); esperaDedo = 0; } dedo = { x, y }; },
    soltar(parar) { dedo = null; if (parar) irPara(eu.x, eu.z); },
    girar: vista.girar, aproximar: vista.aproximar,
  });

  // ---- Botões ----
  const controles = criarInterface({
    jogador: () => j, usar: (id) => { largarConversa(); marca.visible = false; return combate.pedir(id); }, pode: combate.pode, resta: combate.resta, guardar, falar: conversar,
    aoComecarAndar: largarTudo, aoSoltar: () => toque.largar(), usarItem: (id) => usar(id).ok,
    aoMudar: (a) => { qualidade.mudar(a.graficos); if (teste.pronto) renderer.render(cena, camera); },
    borda: [
      { nome: 'Mochila', icone: 'mochila', abrir: mochila.abrir, marca: () => mochila.novidade },
      { nome: 'Skills', icone: 'livro', abrir: skills.abrir, marca: () => pontosDeSkillLivres(j) > 0 },
      { nome: 'Person.', icone: 'pessoa', abrir: atributos.abrir, marca: () => pontosLivres(j) > 0, retrato: mostrarRetrato },
    ],
    menu: [
      { nome: 'Uso automático', icone: 'automatico', abrir: automatico.abrir },
      { nome: 'Trocar de personagem', icone: 'troca', abrir: trocarDePersonagem },
      ...(ADMIN ? [{ nome: 'Modo teste', icone: 'teste', abrir: () => { testando = true; modoTeste.abrir(); }, provisorio: true }] : []), { nome: 'Começar de novo', icone: 'recomecar', abrir: () => recomeco.abrir() },
    ],
  });
  document.getElementById('balao-guia').addEventListener('click', () => { const m = lugar.moradores?.todos.find((q) => q.sozinha); if (m && !eu.caido) conversar(m); });
  const placar = criarPlacar();
  // Direção da tela virada para o mundo conforme a câmera. Devolve se o direcional está em uso.
  function seguirDirecional(anda) {
    const d = controles.direcao;
    if (!d) return false;
    eu.rota = [];
    if (!anda) { eu.estado = 'parado'; return true; }
    eu.rumo = Math.atan2(d.x, d.y) + vista.giro;
    eu.estado = lugar.caminho.deslizar(eu, eu.rumo, anda) > 1e-4 ? 'andando' : 'parado';
    return true;
  }
  function vizinho() { // morador mais perto, ao alcance da fala
    let melhor = null, d = PERTO;
    for (const m of lugar.moradores?.todos ?? []) { const q = Math.hypot(m.x - eu.x, m.z - eu.z); if (q < d && m !== avisos.falante) { d = q; melhor = m; } }
    return melhor;
  }
  function seguirDedo(dt) { // refaz também com o dedo parado: a câmera anda e o chão debaixo dele muda
    if (!dedo || (esperaDedo -= dt) > 0) return;
    esperaDedo = 0.1;
    const p = chaoEm(dedo.x, dedo.y); if (p) irPara(p.x, p.z, 0.3);
  }
  function andar(dt) {
    if (eu.caido) { eu.estado = 'parado'; return; }
    if (eu.corrida) { // Investida
      const c = eu.corrida, k = Math.min(1, (c.t += dt) / c.dura);
      eu.x = c.de.x + (c.ate.x - c.de.x) * k; eu.z = c.de.z + (c.ate.z - c.de.z) * k; eu.estado = 'andando'; if (k === 1) eu.corrida = null;
      return;
    }
    const anda = VELOCIDADE * combate.ritmo() * dt;
    if (seguirDirecional(anda)) return;
    seguirDedo(dt);
    const rumo = anda ? seguirRota(eu, eu.rota, anda) : null;
    if (rumo !== null) eu.rumo = rumo;
    eu.estado = rumo !== null && eu.rota.length ? 'andando' : 'parado';
  }

  // ---- Bichinho ao lado ----
  let companheiro = null, usouBicho = 0;
  function seguirBichinho(dt) {
    if (!companheiros) return;
    const id = j.bichinho;
    if ((companheiro?.id ?? null) !== id) { companheiro?.soltar(); companheiro = id ? companheiros.criar(id, { mais: j.bichinhos[id] }) : null; if (companheiro) cena.add(companheiro.objeto); }
    if (!companheiro) return;
    companheiro.nivel(j.bichinhos[id]);
    const r = eu.lutador.recargas.bichinho ?? 0; if (r > usouBicho) companheiro.habilidade(); usouBicho = r; // a recarga dele andou: agiu agora
    const { y } = heroi.objeto.position; companheiro.atualizar(dt, camera, { x: eu.x, y, z: eu.z, rumo: eu.rumo }, vista.giro);
  }

  // ---- Passo do jogo ----
  function passo(dt) {
    if (trocando) return;
    tempo += dt;
    combate.pensar(dt); usarSozinho(); andar(dt);
    if (!eu.rota.length && eu.conversa) falar(eu.conversa);
    if (avisos.falante && Math.hypot(avisos.falante.x - eu.x, avisos.falante.z - eu.z) > 5) avisos.calar();
    const { mapa, moradores } = lugar, porta = eu.caido ? null : mapa.portais.find((p) => Math.hypot(p.x + 0.5 - eu.x, p.z + 0.5 - eu.z) < 1.1);
    if (!porta) naPorta = null; else if (porta !== naPorta) { naPorta = porta; eu.rota = []; trocarMapa(porta.para, porta.chega); return; } // caminho fechado: só chama de novo depois de sair dela

    lugar.assentar(heroi.objeto, eu.x, eu.z);
    vista.atualizar(dt, heroi.objeto.position, poderes.tremor);
    heroi.mostrar(eu.estado, eu.rumo, vista.giro); heroi.atualizar(dt, camera);
    tombo = eu.caido ? Math.min(1, tombo + dt * 3) : 0; if (tombo) figura.rotateZ(-1.45 * tombo * tombo); // caiu: deita
    seguirBichinho(dt);
    combate.desenhar(dt, 12 + vista.distancia * 0.6); achados.atualizar(dt, eu.caido ? null : eu);
    moradores?.atualizar(dt, camera, eu);
    lugar.vidro.atualizar(dt, camera, heroi.objeto.position, ALTURA);
    mapa.atualizar(dt); controles.atualizar(vizinho()); placar.mostrar(j, combate.noPlacar(), combate.agora);
    if (sujo && tempo > sujo) guardar();

    if (marca.visible) {
      marca.material.opacity = Math.max(0, Math.min(0.85, marca.material.opacity + (eu.rota.length && !combate.ordem ? 6 : -5) * dt));
      const s = 1 + 0.08 * Math.sin(tempo * 7); marca.scale.set(s, 1, s);
      if (!eu.rota.length && marca.material.opacity === 0) marca.visible = false;
    }
    const { alvo } = combate; mira.visible = !!alvo && !alvo.fora;
    if (mira.visible) { lugar.assentar(mira, alvo.x, alvo.z); mira.position.y += 0.05; mira.material.opacity = 0.8; mira.scale.setScalar(alvo.especie.corpo * 2.4 + 0.1 * Math.sin(tempo * 6)); }
    const agora = mapa.area(eu.x, eu.z);
    if (agora !== area) { area = agora; avisos.area(area); }
    avisos.atualizar(dt, escondido, heroi);
    avisos.falarSozinho(dt, eu, [...(moradores?.todos ?? []), { x: eu.x, z: eu.z, objeto: heroi.objeto }], controles.modo === 'em-pe' ? 108 : 6);
  }

  // ---- Tela ----
  const tela = document.getElementById('tela');
  function ajustar() {
    larg = tela.clientWidth || 1; alt = tela.clientHeight || 1;
    renderer.setSize(larg, alt, false); qualidade.ajustar(); vista.tamanho(larg, alt); avisos.tamanho(larg, alt);
  }
  new ResizeObserver(() => { ajustar(); if (teste.pronto) renderer.render(cena, camera); }).observe(tela);
  ajustar();

  Object.defineProperties(teste.jogador, { x: { get: () => eu.x }, z: { get: () => eu.z }, estado: { get: () => eu.estado }, rumo: { get: () => eu.rumo }, caido: { get: () => eu.caido }, salvo: { get: () => j }, lutador: { get: () => eu.lutador } });
  const ler = (nome, get) => Object.defineProperty(teste, nome, { get });
  ler('area', () => area);
  ler('mapa', () => lugar?.mapa.id);
  ler('aparencia', () => heroi.aparencia);
  ler('bichinho', () => companheiro && { id: companheiro.id, forma: companheiro.forma, visivel: companheiro.objeto.getObjectByName('figura').visible });
  ler('trocando', () => trocando);
  ler('moradores', () => (lugar.moradores?.todos ?? []).map((m) => ({ id: m.id, nome: m.nome, x: m.x, z: m.z, estado: m.estado, anda: m.anda, rumo: m.rumo, tela: avisos.naTela(m, ALTURA / 2) })));
  ler('monstros', () => (lugar.bichos?.todos ?? []).map((b) => ({ id: b.especie.id, x: b.x, z: b.z, vida: b.lutador.vida, estado: b.estado, estados: b.lutador.estados, fora: b.fora, perto: b.perto, tela: b.perto ? avisos.naTela(b, b.corpo.alturaNaTela / 2) : null, bicho: b })));
  ler('alvo', () => combate.alvo);
  ler('achados', () => achados.todos.map(({ tipo, id, x, z }) => ({ tipo, id, x, z })));
  ler('camera', () => ({ giro: vista.giro, distancia: vista.distancia }));
  ler('transparentes', () => lugar.mapa.obstrui.filter((m) => m.material.transparent).map((m) => m.name));
  ler('tela', () => ({ modo: controles.modo, girado: controles.girado, direcao: controles.direcao, lugares: controles.lugares, poderes: poderes.ativos, balao: avisos.falante?.nome ?? null, aberta: telaAberta() }));
  ler('memoria', () => ({ ...renderer.info.memory, programas: renderer.info.programs.length }));
  Object.assign(teste, {
    girar: vista.girar, aproximar: vista.aproximar,
    irPara: (x, z) => { largarConversa(); return irPara(x, z); },
    irParaMapa: trocarMapa,
    por: (x, z) => { Object.assign(eu, { x, z, rota: [] }); lugar.assentar(heroi.objeto, x, z); vista.ir(heroi.objeto.position); }, // sem andar
    usar: combate.pedir, atacar: combate.mandar, usarItem: usar, largar: (tipo, id, mais) => achados.soltar({ tipo, id, mais }, eu.x + 2, eu.z, lugar.chao(eu.x + 2, eu.z)), ganhar,
    nivel: (n, classe) => { irAoNivel(n); j.classe = 'peregrino'; if (classe) escolherClasse(j, classe); encaixarSkills(); combate.mudou(); combate.descansar(); },
    pisa: (...a) => lugar.caminho.cabe(...a),
    naTela: (x, z) => { const p = onde.set(x, lugar.mapa.altura(x, z), z).project(camera); return { x: (p.x + 1) / 2 * larg, y: (1 - p.y) / 2 * alt }; },
    // Para testes: pausa o laço, adianta o relógio em passos de 1/60 s e desenha um quadro.
    pausar: (sim) => { travado = sim; ligar(); },
    avancar: (s, cada) => { for (let t = 0; t < s - 1e-9; t += 1 / 60) { if (!telaAberta()) passo(1 / 60); cada?.(); } },
    desenhar: () => { renderer.render(cena, camera); return { ...renderer.info.render }; },
  });

  // ---- Laço ----
  let travado = false, antes = 0, quadros = 0, soma = 0;
  function quadro(agora) {
    const real = antes ? (agora - antes) / 1000 : 1 / 60; antes = agora;
    if (trocando || telaAberta()) return; // com uma tela por cima o mundo espera, e a placa de vídeo fica para ela
    try { passo(Math.min(0.1, Math.max(0, real))); if (trocando) return; renderer.render(cena, camera); }
    catch (e) { renderer.setAnimationLoop(null); aviso.falha('O jogo travou. Toque para abrir de novo.', e); return; }
    if (real > 0.25) return; // engasgo isolado não conta
    quadros++; soma += real;
    if (soma < 1) return;
    teste.fps = Math.round(quadros / soma); quadros = soma = 0; qualidade.medir(teste.fps);
  }
  function ligar() {
    antes = 0; quadros = soma = 0; qualidade.recomecar();
    renderer.setAnimationLoop(document.hidden || travado ? null : quadro);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) guardar(); ligar(); });
  addEventListener('pagehide', () => guardar()); // fechou a aba
  setInterval(() => { if (deposito && !trocando && !document.hidden) guardar(); }, 3000); // guarda o ponto onde está
  addEventListener('pageshow', ligar);
  renderer.domElement.addEventListener('webglcontextrestored', () => cena.traverse((o) => { if (o.isLight && o.shadow) o.shadow.needsUpdate = true; }));

  return jogarCom;
}

try { comecar(); } catch (e) { aviso.falha('Não consegui abrir o jogo. Atualize a página e tente de novo.', e); }
