// Os 9 lugares de skill e item (F1 a F9; o primeiro é o botão grande), os 2 botões rápidos de Vida e SP, o painel e o arrastar.
import { ARMAS, ATAQUE, CLASSES, NIVEL_DA_ESCOLHA, SKILLS, skillNoNivel } from '../regras/classes.js';
import { LUGARES, armaNaMao, fichaDoJogador, nivelDaSkill } from '../regras/jogador.js';
import { recargaDaSkill } from '../regras/luta.js';
import { EFEITOS, quantos } from '../regras/itens.js';
import { ITEM, NOME_AUTO, cabe, daVez, desenhoDoItem, meus, paraQue, usavel } from './bolsa.js';
import { iconeSkill } from './icones.js';
import { descrever } from './textos.js';

export { LUGARES };
const APAGA = ['mana', 'arma', 'classe', 'nivel']; // motivos de `pode` que deixam o botão apagado
const PUXA = 9;       // px até virar arrasto
const RAPIDOS = Object.keys(NOME_AUTO); // lugares 9 e 10: o item vem de j.auto, o mesmo do uso automático
const ALCANCE = 44;   // soltar a esta distância do centro de um botão já vale

// jogador(): o jogador salvo; os lugares são j.atalhos. pode(id): o de podeUsar. resta(id): segundos de recarga. guardar(): salva o jogador. usarItem(id) -> bool.
export function criarAtalhos({ jogador, usarItem, barra, rapidos, painel, fantasma, dica, tirar, ponto, usar, pode, resta, guardar, arrumando }) {
  const botoes = []; let itens = [], vendo = 'skills', abertas = new Set(), tipo = 'espada', retrato = '';
  let escolha = null;            // { id, lugar } tocada, esperando o destino (lugar null = veio do painel)
  let arrasto = null;            // { dedo, id, lugar, el, x0, y0, solto, alvo }

  const nome = (id) => (id === ATAQUE ? 'Ataque simples' : (SKILLS[id] ?? ITEM[id]).nome);
  const noLugar = (i) => { if (i >= LUGARES) return daVez(jogador(), RAPIDOS[i - LUGARES]); const id = jogador().atalhos[i]; return abertas.has(id) || (usarItem && usavel(id)) ? id : null; };
  function desenho(onde, id) { if (id && usavel(id)) onde.replaceChildren(desenhoDoItem(id, 104)); else onde.innerHTML = id ? iconeSkill(id, tipo) : ''; onde.classList.toggle('de-item', usavel(id)); } // skill de outra classe ou ainda fechada conta como vazio

  // ---- Peças ----
  for (let i = 0; i < LUGARES + (usarItem ? RAPIDOS.length : 0); i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'poder'; b.dataset.lugar = i;
    b.innerHTML = `<span class="arte"></span><i class="sombra"></i><b class="falta"></b><em class="quantos"></em>${i < LUGARES ? `<kbd>F${i + 1}</kbd>` : ''}`;
    if (i < LUGARES) barra.append(b); else { b.classList.add('rapido', RAPIDOS[i - LUGARES]); rapidos.append(b); }
    botoes.push({ el: b, arte: b.firstChild, falta: b.querySelector('.falta'), quantos: b.querySelector('.quantos'), grau: -1, seg: '' });
  }
  // No celular, os lugares 7 e 8 ficam numa segunda página; o botão grande continua nas duas.
  const virar = document.createElement('button'); virar.type = 'button'; virar.id = 'virar-pagina'; barra.append(virar);
  function pagina(dois) { barra.classList.toggle('pagina-2', dois); virar.textContent = dois ? '2/2' : '1/2'; virar.setAttribute('aria-label', dois ? 'Voltar à primeira página de botões' : 'Ver a segunda página de botões'); }
  virar.addEventListener('click', () => pagina(!barra.classList.contains('pagina-2'))); pagina(false);
  function linhaDeItem(id) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'skill'; b.dataset.skill = id; b.innerHTML = '<span class="arte"></span><span class="nome"><b></b><small></small></span><span class="custo"></span>';
    desenho(b.firstChild, id); b.querySelector('b').textContent = nome(id); b.querySelector('small').textContent = paraQue(id, true); b.lastChild.textContent = `x${cabe(quantos(jogador(), id))}`; painel.append(b); itens.push({ el: b, id });
  }
  function linha(s) {
    const aberta = abertas.has(s.id), b = document.createElement('button');
    b.type = 'button'; b.className = aberta ? 'skill' : 'skill fechada'; b.disabled = !aberta;
    if (aberta) b.dataset.skill = s.id;
    b.innerHTML = `<span class="arte">${iconeSkill(s.id, tipo)}</span><span class="nome"><b></b><small></small></span><span class="custo"></span>`;
    b.querySelector('b').textContent = nome(s.id); b.querySelector('small').textContent = s.faz;
    b.querySelector('.custo').textContent = aberta ? s.mana ? `SP ${s.mana}` : '' : `Nv ${s.nivel}`;
    painel.append(b); if (aberta) itens.push({ el: b, id: s.id });
  }
  function desenhar() {
    const j = jogador(), daClasse = Object.values(SKILLS).filter((s) => s.classe === j.classe).sort((a, b) => a.nivel - b.nivel);
    tipo = ARMAS[armaNaMao(j)?.id]?.tipo ?? CLASSES[j.classe].tipo; abertas = new Set([ATAQUE, ...daClasse.filter((s) => nivelDaSkill(j, s.id)).map((s) => s.id)]);
    itens = []; painel.replaceChildren();
    if (vendo === 'itens') { const l = meus(j, 'usar'); for (const id of l) linhaDeItem(id); if (!l.length) { const p = document.createElement('p'); p.textContent = 'Você não tem item de usar. Os monstros soltam comida, e a loja vende frascos.'; painel.append(p); } }
    else { linha({ id: ATAQUE, faz: 'Golpe da arma, sem gastar SP' }); for (const s of daClasse) linha({ ...s, faz: descrever(skillNoNivel(s.id, nivelDaSkill(j, s.id) || 1)) });
    if (!daClasse.length) { const p = document.createElement('p'); p.textContent = `As skills chegam com a classe. No nível ${NIVEL_DA_ESCOLHA}, fale com o Mestre das Classes.`; painel.append(p); } }
    botoes.forEach((b, i) => {
      const id = noLugar(i);
      desenho(b.arte, id);
      b.el.classList.toggle('vazio', !id); b.grau = -1;
      b.el.setAttribute('aria-label', `${i === 0 ? 'Botão principal' : i < LUGARES ? `Botão ${i + 1}` : `Recuperar ${NOME_AUTO[RAPIDOS[i - LUGARES]]}`}: ${id ? nome(id) : 'vazio'}`);
    });
    for (const t of itens) t.el.classList.toggle('usada', j.atalhos.includes(t.id));
    virar.hidden = abertas.size < 2 && !j.atalhos.slice(1).some(Boolean) && !arrumando(); if (virar.hidden) pagina(false);
    destacar();
  }
  // Classe, nível, arma ou atalhos mudaram por fora: refaz.
  function conferir() { const j = jogador(), novo = `${j.classe} ${j.avancada} ${j.nivel} ${j.arma} ${Object.values(j.skills)} ${j.atalhos} ${botoes.length > LUGARES && RAPIDOS.map((t) => daVez(j, t))} ${arrumando()}`; if (novo === retrato) return; retrato = novo; escolha = null; desenhar(); }

  function destacar() {
    botoes.forEach((b, i) => { b.el.classList.toggle('escolhido', !!escolha && escolha.lugar === i); b.el.classList.toggle('alvo', !!arrasto?.solto && arrasto.alvo === i); });
    for (const t of itens) t.el.classList.toggle('escolhido', !!escolha && escolha.lugar === null && escolha.id === t.id);
    for (const c of [barra, rapidos]) c.classList.toggle('esperando', !!escolha || !!arrasto?.solto);
    tirar.hidden = !(escolha && escolha.lugar !== null);
    dica.textContent = escolha ? `${nome(escolha.id)}: agora toque no botão` : 'Arraste para um botão, ou toque nela e depois no botão';
  }

  // ---- Mudanças ----
  function por(id, lugar) { // colocar num lugar; se já estava em outro, os dois trocam
    if (lugar >= LUGARES) { const t = RAPIDOS[lugar - LUGARES]; escolha = null; if (EFEITOS[id]?.[t]) { jogador().auto[t].item = id; guardar(); conferir(); } destacar(); if (!EFEITOS[id]?.[t]) dica.textContent = `Aqui só cabe o que recupera ${t === 'vida' ? 'vida' : 'SP'}`; return; }
    const lugares = jogador().atalhos, antes = lugares.indexOf(id);
    if (antes >= 0) lugares[antes] = lugares[lugar];
    lugares[lugar] = id; escolha = null; guardar(); conferir();
  }
  function esvaziar(lugar) { if (lugar >= LUGARES) jogador().auto[RAPIDOS[lugar - LUGARES]].item = null; else jogador().atalhos[lugar] = null; escolha = null; guardar(); conferir(); }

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
    const id = noLugar(lugar), { el } = botoes[lugar];
    if (!id) return;
    const foi = usavel(id) ? usarItem(id) : usar(id, lugar), classe = foi ? 'usou' : 'negou';
    el.classList.remove('usou', 'negou'); void el.offsetWidth; el.classList.add(classe);
  }
  function soltar() { // larga tudo o que estiver preso (tela girou, janela perdeu o foco)
    if (arrasto) { arrasto = null; fantasma.hidden = true; }
    for (const b of botoes) b.el.classList.remove('aperta');
    escolha = null; destacar();
  }
  function desce(e) {
    const el = e.target.closest('.poder, .skill');
    if (!el || el.disabled || (e.pointerType === 'mouse' && e.button)) return;
    const lugar = el.dataset.lugar === undefined ? null : +el.dataset.lugar, id = lugar === null ? el.dataset.skill : noLugar(lugar);
    const rola = lugar === null && e.pointerType !== 'mouse' && !e.target.closest('.arte'); // no texto o dedo rola a lista; pelo desenho, arrasta
    if (!rola) e.preventDefault();
    el.classList.add('aperta');
    if (!rola) try { el.setPointerCapture(e.pointerId); } catch { /* já saiu */ }
    if (lugar !== null && !arrumando() && e.pointerType !== 'mouse') return disparar(lugar); // no toque sai na hora
    if (!arrasto) arrasto = { dedo: e.pointerId, id, lugar, el, x0: e.clientX, y0: e.clientY, solto: false, alvo: null, rola };
  }
  function move(e) {
    const a = arrasto;
    if (!a || e.pointerId !== a.dedo) return;
    if (!a.solto) {
      if (!a.id || a.rola || Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < PUXA) return;
      a.solto = true; escolha = null; desenho(fantasma, a.id); fantasma.hidden = false; a.el.classList.add('saindo');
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
    if (cancelado || (a.rola && Math.hypot(e.clientX - a.x0, e.clientY - a.y0) > PUXA)) return destacar();
    if (a.solto) {
      if (a.alvo !== null) { if (a.alvo !== a.lugar) por(a.id, a.alvo); else destacar(); }
      else if (a.lugar !== null) esvaziar(a.lugar); else destacar();
    } else if (a.lugar !== null && !arrumando()) disparar(a.lugar);
    else tocou(a.id, a.lugar);
  };
  for (const raiz of [barra, rapidos, painel]) {
    raiz.addEventListener('pointerdown', desce); raiz.addEventListener('pointermove', move);
    raiz.addEventListener('pointerup', sobe(false)); raiz.addEventListener('pointercancel', sobe(true)); raiz.addEventListener('lostpointercapture', sobe(true));
    raiz.addEventListener('click', (e) => { // Enter ou espaço no teclado; dedo e mouse já foram tratados acima
      const el = e.detail === 0 && e.target.closest('.poder, .skill');
      if (!el) return;
      const lugar = el.dataset.lugar === undefined ? null : +el.dataset.lugar;
      if (lugar !== null && !arrumando()) disparar(lugar); else tocou(lugar === null ? el.dataset.skill : noLugar(lugar), lugar);
    });
  }
  conferir();

  return {
    disparar, soltar,
    mostrar(qual) { vendo = qual; escolha = null; desenhar(); }, // 'skills' ou 'itens'
    escolher(id) { conferir(); escolha = { id, lugar: null }; destacar(); painel.querySelector('.escolhido')?.scrollIntoView({ block: 'nearest' }); }, // espera o toque no botão
    get lugares() { return botoes.slice(0, LUGARES).map((_, i) => noLugar(i)); },
    // Põe skills recém-abertas nos botões livres, sem mexer nos que o jogador já arrumou.
    encaixar(ids) { const l = jogador().atalhos; for (const id of ids) if (!l.includes(id)) { const i = l.findIndex((v, n) => n > 0 && (!v || (SKILLS[v] && SKILLS[v].classe !== jogador().classe))); if (i > 0) l[i] = id; } guardar(); conferir(); },
    apertar(lugar, sim) { botoes[lugar].el.classList.toggle('aperta', sim); },
    // A cada quadro: recarga e botão apagado. Só mexe na tela quando muda.
    atualizar() {
      conferir();
      botoes.forEach((b, i) => {
        const id = noLugar(i), item = usavel(id), falta = id ? resta(item ? 'item' : id) : 0;
        if (SKILLS[id] && (falta > (b.antes ?? 0) || b.de !== id)) { b.de = id; b.total = recargaDaSkill(fichaDoJogador(jogador()), id); } b.antes = falta; // a recarga inteira, já com a agilidade
        const parte = item ? Math.min(1, falta) : id && SKILLS[id] ? Math.min(1, falta / b.total) : 0, grau = Math.ceil(parte * 180), tem = item ? quantos(jogador(), id) : 0, seg = parte > 0 && !item ? String(Math.ceil(falta)) : '';
        const apagado = !!id && (item ? !tem : APAGA.includes(pode(id).motivo)), n = item ? cabe(tem) : '';
        if (n !== b.n) { b.n = n; b.quantos.textContent = n; }
        if (grau !== b.grau) { b.grau = grau; b.el.style.setProperty('--resta', `${grau * 2}deg`); b.el.classList.toggle('recarrega', grau > 0); }
        if (seg !== b.seg) { b.seg = seg; b.falta.textContent = seg; }
        if (apagado !== b.apagado) { b.apagado = apagado; b.el.classList.toggle('apagado', apagado); }
      });
    },
  };
}
