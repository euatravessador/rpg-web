// Os 9 lugares de skill (F1 a F9; o primeiro é o botão grande), o painel de Skills e o arrastar.
import { iconeSkill } from './icones.js';

export const LUGARES = 9;
const CHAVE = 'rpg-web.atalhos', VERSAO = 1;
const PUXA = 9;       // px até virar arrasto
const ALCANCE = 44;   // soltar a esta distância do centro de um botão já vale

function ler(skills) {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE));
    if (d?.versao === VERSAO && Array.isArray(d.lugares)) {
      const visto = new Set();
      return Array.from({ length: LUGARES }, (_, i) => { const id = d.lugares[i]; if (!skills.has(id) || visto.has(id)) return null; visto.add(id); return id; });
    }
  } catch { /* sem armazenamento: começa do padrão */ }
  return Array.from({ length: LUGARES }, (_, i) => [...skills.keys()][i < 3 ? i : LUGARES] ?? null); // três prontas, o resto livre
}

export function criarAtalhos({ skills, barra, painel, fantasma, dica, tirar, ponto, usar, resta, arrumando }) {
  const porId = new Map(skills.map((s) => [s.id, s])), lugares = ler(porId);
  const botoes = [], itens = [];
  let escolha = null;            // { id, lugar } tocada, esperando o destino (lugar null = veio do painel)
  let arrasto = null;            // { dedo, id, lugar, el, x0, y0, solto, alvo }

  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ versao: VERSAO, lugares })); } catch { /* navegação privada */ } };

  // ---- Peças ----
  for (let i = 0; i < LUGARES; i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'poder'; b.dataset.lugar = i;
    b.innerHTML = `<span class="arte"></span><i class="sombra"></i><b class="falta"></b><kbd>F${i + 1}</kbd>`;
    barra.append(b);
    botoes.push({ el: b, arte: b.firstChild, falta: b.querySelector('.falta'), grau: -1, seg: '' });
  }
  for (const s of skills) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'skill'; b.dataset.skill = s.id;
    b.innerHTML = `<span class="arte">${iconeSkill(s.icone)}</span><span class="nome"></span>`;
    const nome = b.lastChild; nome.textContent = s.nome;
    const r = document.createElement('small'); r.textContent = `Recarga ${s.recarga} s`; nome.append(r);
    painel.append(b); itens.push({ el: b, id: s.id });
  }
  function desenhar() {
    botoes.forEach((b, i) => {
      const s = porId.get(lugares[i]);
      b.arte.innerHTML = s ? iconeSkill(s.icone) : '';
      b.el.classList.toggle('vazio', !s); b.grau = -1;
      b.el.setAttribute('aria-label', `${i === 0 ? 'Botão principal' : `Botão ${i + 1}`}: ${s ? s.nome : 'vazio'}`);
    });
    for (const t of itens) t.el.classList.toggle('usada', lugares.includes(t.id));
    destacar();
  }
  function destacar() {
    botoes.forEach((b, i) => { b.el.classList.toggle('escolhido', !!escolha && escolha.lugar === i); b.el.classList.toggle('alvo', !!arrasto?.solto && arrasto.alvo === i); });
    for (const t of itens) t.el.classList.toggle('escolhido', !!escolha && escolha.lugar === null && escolha.id === t.id);
    barra.classList.toggle('esperando', !!escolha || !!arrasto?.solto);
    tirar.hidden = !(escolha && escolha.lugar !== null);
    dica.textContent = escolha ? `${porId.get(escolha.id).nome}: agora toque no botão` : 'Arraste para um botão, ou toque nela e depois no botão';
  }

  // ---- Mudanças ----
  function por(id, lugar) { // colocar num lugar; se já estava em outro, os dois trocam
    const antes = lugares.indexOf(id);
    if (antes >= 0) lugares[antes] = lugares[lugar];
    lugares[lugar] = id; escolha = null; guardar(); desenhar();
  }
  function esvaziar(lugar) { lugares[lugar] = null; escolha = null; guardar(); desenhar(); }

  function tocou(id, lugar) { // toque curto com o painel aberto
    if (lugar === null) escolha = escolha?.id === id && escolha.lugar === null ? null : { id, lugar: null };
    else if (escolha) { if (escolha.lugar === lugar) escolha = null; else return por(escolha.id, lugar); }
    else if (id) escolha = { id, lugar };
    destacar();
  }
  tirar.addEventListener('click', () => { if (escolha && escolha.lugar !== null) esvaziar(escolha.lugar); });

  // ---- Dedo e mouse ----
  function alvoEm(x, y) { // coordenadas do vidro
    let melhor = null, perto = ALCANCE;
    botoes.forEach((b, i) => {
      const r = b.el.getBoundingClientRect(); if (!r.width) return;
      const d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2);
      if (d < perto) { perto = d; melhor = i; }
    });
    return melhor;
  }
  function disparar(lugar) {
    const id = lugares[lugar], { el } = botoes[lugar];
    if (!id) return;
    const foi = usar(id, lugar), classe = foi ? 'usou' : 'negou';
    el.classList.remove('usou', 'negou'); void el.offsetWidth; el.classList.add(classe);
  }
  function soltar() { // larga tudo o que estiver preso (tela girou, janela perdeu o foco)
    if (arrasto) { arrasto = null; fantasma.hidden = true; }
    for (const b of botoes) b.el.classList.remove('aperta');
    escolha = null; destacar();
  }
  function desce(e) {
    const el = e.target.closest('.poder, .skill');
    if (!el || (e.pointerType === 'mouse' && e.button)) return;
    e.preventDefault();
    const lugar = el.dataset.lugar === undefined ? null : +el.dataset.lugar, id = lugar === null ? el.dataset.skill : lugares[lugar];
    el.classList.add('aperta');
    try { el.setPointerCapture(e.pointerId); } catch { /* já saiu */ }
    if (lugar !== null && !arrumando() && e.pointerType !== 'mouse') return disparar(lugar); // no toque sai na hora
    if (!arrasto) arrasto = { dedo: e.pointerId, id, lugar, el, x0: e.clientX, y0: e.clientY, solto: false, alvo: null };
  }
  function move(e) {
    const a = arrasto;
    if (!a || e.pointerId !== a.dedo) return;
    if (!a.solto) {
      if (!a.id || Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < PUXA) return;
      a.solto = true; escolha = null; fantasma.innerHTML = iconeSkill(porId.get(a.id).icone); fantasma.hidden = false; a.el.classList.add('saindo');
    }
    const p = ponto(e.clientX, e.clientY);
    fantasma.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
    a.alvo = alvoEm(e.clientX, e.clientY); destacar();
  }
  const sobe = (cancelado) => (e) => {
    const el = e.target.closest?.('.poder, .skill'); el?.classList.remove('aperta');
    const a = arrasto;
    if (!a || e.pointerId !== a.dedo) return;
    arrasto = null; fantasma.hidden = true; a.el.classList.remove('saindo');
    if (cancelado) return destacar();
    if (a.solto) {
      if (a.alvo !== null) { if (a.alvo !== a.lugar) por(a.id, a.alvo); else destacar(); }
      else if (a.lugar !== null) esvaziar(a.lugar); else destacar();
    } else if (a.lugar !== null && !arrumando()) disparar(a.lugar);
    else tocou(a.id, a.lugar);
  };
  for (const raiz of [barra, painel]) {
    raiz.addEventListener('pointerdown', desce); raiz.addEventListener('pointermove', move);
    raiz.addEventListener('pointerup', sobe(false)); raiz.addEventListener('pointercancel', sobe(true)); raiz.addEventListener('lostpointercapture', sobe(true));
    raiz.addEventListener('click', (e) => { // Enter ou espaço no teclado; dedo e mouse já foram tratados acima
      const el = e.detail === 0 && e.target.closest('.poder, .skill');
      if (!el) return;
      const lugar = el.dataset.lugar === undefined ? null : +el.dataset.lugar;
      if (lugar !== null && !arrumando()) disparar(lugar); else tocou(lugar === null ? el.dataset.skill : lugares[lugar], lugar);
    });
  }
  desenhar();

  return {
    disparar, soltar,
    get lugares() { return [...lugares]; },
    apertar(lugar, sim) { botoes[lugar].el.classList.toggle('aperta', sim); },
    // Sombra da recarga: só mexe na tela quando muda.
    atualizar() {
      botoes.forEach((b, i) => {
        const id = lugares[i], r = id ? resta(id) : { falta: 0, parte: 0 }, grau = Math.ceil(r.parte * 180), seg = r.falta > 0 ? String(Math.ceil(r.falta)) : '';
        if (grau !== b.grau) { b.grau = grau; b.el.style.setProperty('--resta', `${grau * 2}deg`); b.el.classList.toggle('recarrega', grau > 0); }
        if (seg !== b.seg) { b.seg = seg; b.falta.textContent = seg; }
      });
    },
  };
}
