// Tela do Aprimorador: arma de um lado, pedra do outro, chance de sucesso, OK e a cena do resultado.
// Só mostra: quem decide é `avaliar` e `aprimorar` de regras/aprimorar.js, recebidos prontos.
import { ARMAS, icone as iconeArma } from '../armas/armas.js';
import desenhos from '../armas/desenhos.js';
import { moldura, pincel, pintar } from '../armas/pintor.js';
import { icone as iconePedra, pronto as pedrasProntas } from '../itens/pedras.js';
import { iconeTela } from './icones.js';

const NOMES = { bless: 'Bless', soul: 'Soul', esmeralda: 'Esmeralda' }, COR_PEDRA = { bless: [176, 156, 205], soul: [255, 150, 200], esmeralda: [110, 240, 165] };
const nomeArma = new Map(ARMAS.map((a) => [a.id, a.nome]));
const MAXIMO = 15, PUXA = 9, FPS = 30;
const DURA = { certo: 1.7, falha: 1.9 }, VIRA = { certo: 0.55, falha: 1.15 }; // segundos da cena e o instante em que a arma muda
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const tela = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const corta = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---- Arma com o brilho aprovado em docs/esbocos/brilho-de-arma.html: as mesmas contas, sobre a arte do jogo ----
const BRILHO = [...Array(5).fill([0, 0, 0, 0]), [165, 195, 240, 0.15], [140, 190, 255, 0.28], [105, 170, 255, 0.45], [70, 140, 255, 0.6], [38, 105, 255, 0.76], [14, 68, 255, 0.9], [0, 36, 255, 1], [120, 6, 4, 0.6], [190, 6, 4, 0.85], [255, 10, 8, 1], [255, 20, 10, 1]];
const GIRO = { espada: -0.785, cajado: -0.785, adaga: -0.785, arco: 0.35, pistola: -0.2, soqueira: 0 }; // o mesmo de armas.js

function criarVitrine(canvas, altura = 0.5) { // altura: onde fica o meio da arma; a lacuna deixa espaço para o nome
  const x = canvas.getContext('2d'); let id = null, px = 0, A = null, halos = new Map(), mistura = null;
  function preparar(novo) {
    const lado = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 3)); if (!lado || (novo === id && lado === px)) return;
    id = novo; px = canvas.width = canvas.height = lado; halos = new Map(); mistura = tela(px); A = null; if (!id) return;
    const d = desenhos[id], partes = d.partes(0), giro = GIRO[d.tipo], f = Math.max(1, Math.round(px / 130)), justa = moldura([partes], giro, 1, 0), reta = moldura([partes], 0, 1, 0);
    const escala = Math.min(d.tipo === 'soqueira' ? 2.4 : 9, px * 0.66 / f / Math.max(justa.w, justa.h)), q = moldura([partes], giro, escala, d.ef ? 14 : 2), m = moldura([partes], giro, escala, 0);
    const pinta = (p) => { const c = tela(q.w, q.h); c.getContext('2d').putImageData(pintar(p, q), 0, 0); return c; };
    const forma = pinta(partes.filter((p) => p.m !== 'corda')), borda = tela(q.w, q.h), y = borda.getContext('2d'); // borda: só o ponto de fora, para a membrana
    y.drawImage(forma, 0, 0); y.globalCompositeOperation = 'destination-out';
    const dentro = tela(q.w, q.h), z = dentro.getContext('2d'); z.drawImage(forma, 0, 0); z.globalCompositeOperation = 'destination-in'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) z.drawImage(forma, a, b); y.drawImage(dentro, 0, 0);
    const X = Math.round(px / 2 - (m.w / 2 - m.ox + q.ox) * f), Y = Math.round(px * altura - (m.h / 2 - m.oy + q.oy) * f), c = q.em(...d.centro);
    A = { d, q, f, X, Y, w: q.w * f, h: q.h * f, base: pinta(partes), forma, borda, giro, centro: [X + c[0] * f, Y + c[1] * f], s: Math.max(reta.w, reta.h) * escala * f / 238 };
  }
  const poe = (c, img) => { c.imageSmoothingEnabled = false; c.drawImage(img, A.X, A.Y, A.w, A.h); };
  function halo(n, cor, chave) { // sombra borrada da silhueta engrossada, uma vez por nível
    if (halos.has(chave)) return halos.get(chave);
    const h = tela(px), c = h.getContext('2d'), k = BRILHO[n][3], F = px * 3; c.globalCompositeOperation = 'lighter';
    const passa = (blur, a, larg) => {
      const g = tela(px), y = g.getContext('2d'); for (let i = 0; i < 12; i++) { y.setTransform(1, 0, 0, 1, Math.cos(i * 0.5236) * larg / 2 * A.s, Math.sin(i * 0.5236) * larg / 2 * A.s); poe(y, A.forma); }
      c.save(); c.shadowColor = rgba(cor, a); c.shadowBlur = blur * A.s; c.shadowOffsetX = F; c.drawImage(g, -F, 0); c.restore();
    };
    passa(16 + 22 * k, k, 4 + 16 * k); passa(10 + 8 * k, k, 2 + 8 * k); if (n >= 8) passa(12, 0.8 * k, 8);
    if (n >= 10) { const e = n === 12 ? 0.4 : n === 13 ? 0.7 : 0.95; passa(34, e, 26); passa(5, e, 9); }
    halos.set(chave, h); return h;
  }
  function desenhar(n, t, forca = 1) { // forca: 1 = brilho inteiro, 0 = apagado
    if (!px) return;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    const fundo = x.createRadialGradient(px / 2, px * 0.46, 0, px / 2, px / 2, px * 0.72); fundo.addColorStop(0, '#2c3956'); fundo.addColorStop(1, '#161e33'); x.fillStyle = fundo; x.fillRect(0, 0, px, px);
    if (!A) return;
    let [r, g, b, k] = BRILHO[n]; const s = A.s, onda = (Math.sin(t * 2.2) + 1) / 2; if (n === 15) { r = 255; g = 10 + 135 * onda; b = 8 + 40 * onda; }
    const cor = [r, g, b], pu = n >= 14 ? 0.82 + 0.18 * Math.sin(t * 4) : n >= 9 ? 0.94 + 0.06 * Math.sin(t * 2.5) : 1, aceso = k > 0 && forca > 0;
    if (aceso) { x.globalCompositeOperation = 'lighter';
      if (n === 15) { x.globalAlpha = pu * forca * (1 - onda); x.drawImage(halo(15, [255, 10, 8], 'a'), 0, 0); x.globalAlpha = pu * forca * onda; x.drawImage(halo(15, [255, 145, 48], 'b'), 0, 0); }
      else { x.globalAlpha = pu * forca; x.drawImage(halo(n, cor, n), 0, 0); } }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; poe(x, A.base);
    if (A.d.ef) { x.save(); x.translate(A.X, A.Y); x.scale(A.f, A.f); A.d.ef(pincel(x, A.q, 0), Math.floor(t * 12) % 24 / 24); x.restore(); x.globalAlpha = 1; }
    if (!aceso) return;
    const y = mistura.getContext('2d'); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, px, px); // luz de dentro, só onde há arma
    y.fillStyle = rgba(cor, 0.18 + 0.42 * k); y.fillRect(0, 0, px, px);
    y.save(); y.translate(px / 2, px * altura); y.rotate(A.d.tipo === 'arco' ? A.giro + 1.571 : A.giro); y.scale(s, s); const o = ((t * 0.45) % 1.5) * 300 - 190, gr = y.createLinearGradient(o, 0, o + 70, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${0.15 + 0.55 * k})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); y.fillStyle = gr; y.fillRect(o, -300, 70, 600); y.restore();
    y.globalCompositeOperation = 'destination-in'; poe(y, A.forma);
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = forca; x.drawImage(mistura, 0, 0);
    if (n >= 10) { y.globalCompositeOperation = 'source-over'; y.fillStyle = rgba(cor, 0.75 * pu); y.fillRect(0, 0, px, px); y.globalCompositeOperation = 'destination-in'; poe(y, A.borda); x.drawImage(mistura, 0, 0); }
    if (n >= 9) { x.setTransform(s, 0, 0, s, ...A.centro);
      const R = (n - 7) * 6 * pu, q = x.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, `rgba(255,255,255,${0.45 + 0.06 * (n - 9)})`); q.addColorStop(0.35, rgba(cor, 0.5)); q.addColorStop(1, rgba(cor, 0)); x.fillStyle = q; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
      if (n >= 13) for (let i = 0; i < 14; i++) { const a = i * 2.399 + t * 0.12 + A.giro, e = (26 + (i * 37) % 30) * (n - 10) / 3 * (0.8 + 0.2 * Math.sin(t * 3 + i)); raio(x, a, 0, e, 2, [255, 255, 255], 0.7, cor); }
      if (n === 15) { x.setTransform(s, 0, 0, s, px / 2, px / 2); for (let i = 0; i < 26; i++) { const f = (t * 0.35 + i * 0.137) % 1, a = i * 2.399, q2 = 40 + (i * 53) % 95; x.fillStyle = `rgba(255,${190 + i},120,${Math.sin(f * 3.14)})`; x.beginPath(); x.arc(Math.cos(a) * q2, Math.sin(a) * q2 * 0.75 - f * 34, 1.2 + i % 3 * 0.5, 0, 7); x.fill(); } }
    }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
  }
  return { preparar, desenhar };
}
function raio(x, a, de, ate, larg, cor, forca, fim = cor) { // triângulo de luz que some na ponta
  const c = Math.cos(a), s = Math.sin(a), q = x.createLinearGradient(c * de, s * de, c * ate, s * ate); q.addColorStop(0, rgba(cor, forca)); q.addColorStop(1, rgba(fim, 0)); x.fillStyle = q;
  x.beginPath(); x.moveTo(c * de - s * larg, s * de + c * larg); x.lineTo(c * ate, s * ate); x.lineTo(c * de + s * larg, s * de - c * larg); x.fill();
}

const MOLDE = `
<section class="oficina" tabindex="-1">
  <header><h2>Aprimorador</h2><button class="fechar" type="button" aria-label="Fechar">${iconeTela('fechar')}</button></header>
  <div class="mesa">
    <div class="banca">
      <button class="lacuna" type="button" data-tipo="arma"><canvas></canvas><span class="falta">Arma</span><span class="nome"></span></button>
      <i class="soma"></i>
      <button class="lacuna" type="button" data-tipo="pedra"><canvas></canvas><span class="falta">Pedra</span><span class="nome"></span></button>
      <canvas class="cena" aria-hidden="true"></canvas>
    </div>
    <div class="passo"><canvas></canvas><b></b><i></i><b></b><canvas></canvas><p>Arraste a arma e a pedra para os lugares, ou toque nelas</p></div>
  </div>
  <div class="escolha">
    <div class="veredito" role="status"><b></b><p></p></div>
    <button class="confirmar" type="button">OK</button>
    <div class="mochila"><div class="pedras" role="group" aria-label="Pedras"></div><div class="armas" role="group" aria-label="Armas"></div></div>
  </div>
</section>
<div class="levado" aria-hidden="true" hidden></div>`;

// jogador(): o jogador salvo, com `itens` e `pedras`. avaliar(item, pedra). aprimorar(n, pedra): já gasta, muda e salva.
// ponto: o de tela.js. aoFechar: opcional.
export function criarAprimorador({ jogador, avaliar, aprimorar, ponto, aoFechar }) {
  const raiz = document.createElement('div'); raiz.id = 'aprimorador'; raiz.hidden = true; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', 'Aprimorador'); raiz.innerHTML = MOLDE;
  document.body.append(raiz);
  const q = (s) => raiz.querySelector(s), [lacArma, lacPedra] = raiz.querySelectorAll('.lacuna'), passo = q('.passo'), [cAntes, cDepois] = passo.querySelectorAll('canvas'), [bAntes, bDepois] = passo.querySelectorAll('b');
  const veredito = q('.veredito'), ok = q('.confirmar'), levado = q('.levado'), cena = q('.cena'), banca = q('.banca'), cPedra = lacPedra.firstChild;
  const vArma = criarVitrine(lacArma.firstChild, 0.45), vAntes = criarVitrine(cAntes), vDepois = criarVitrine(cDepois), miniaturas = new Map();
  let arma = null, pedra = null;   // n do item e id da pedra nas lacunas
  let fase = 'fechado';            // escolha | cena | resultado
  let caso = null;                 // { subiu, de, mais, texto, pedra, t0, virou }
  let arrasto = null, arrastou = false, quadro = 0, ultimo = 0;

  const itemDe = (n) => jogador().itens.find((i) => i.n === n && nomeArma.has(i.id)) ?? null;
  const quantas = (id) => jogador().pedras?.[id] ?? 0;
  const nivelNaTela = (item) => (fase === 'cena' && !caso.virou && item.n === arma ? caso.de : item.mais);

  // ---- Mochila ----
  function celula(tipo, chave, desenho, etiqueta, rotulo) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'peca'; b.dataset[tipo] = chave; b.setAttribute('aria-label', rotulo);
    const c = tela(desenho.width); c.getContext('2d').drawImage(desenho, 0, 0); b.append(c); const e = document.createElement('small'); e.textContent = etiqueta; b.append(e); return b;
  }
  function mochila() {
    q('.pedras').replaceChildren(...Object.keys(NOMES).map((id) => {
      const b = celula('pedra', id, iconePedra(id, 96, 0.6), `x${quantas(id)}`, `${NOMES[id]}, ${quantas(id)}`), s = document.createElement('span'); s.textContent = NOMES[id]; b.append(s); b.disabled = !quantas(id); return b;
    }));
    q('.armas').replaceChildren(...jogador().itens.filter((i) => nomeArma.has(i.id)).map((i) => {
      if (!miniaturas.has(i.id)) miniaturas.set(i.id, iconeArma(i.id, 104));
      const n = nivelNaTela(i), b = celula('arma', i.n, miniaturas.get(i.id), `+${n}`, `${nomeArma.get(i.id)} +${n}`); b.dataset.cor = n >= 12 ? 'vermelho' : n >= 5 ? 'azul' : ''; return b;
    }));
  }

  // ---- Tudo que é texto e botão ----
  function atualizar() {
    const item = itemDe(arma); if (!item) arma = null; if (pedra && fase === 'escolha' && !quantas(pedra)) pedra = null;
    const conta = item && pedra && fase === 'escolha' ? avaliar({ ...item }, pedra) : null, n = item ? nivelNaTela(item) : 0;
    raiz.dataset.fase = fase; raiz.dataset.fim = fase === 'resultado' ? (caso.subiu ? 'certo' : 'falha') : '';
    lacArma.classList.toggle('cheia', !!item); lacPedra.classList.toggle('cheia', !!pedra);
    lacArma.lastChild.textContent = item ? `${nomeArma.get(item.id)} +${n}` : ''; lacPedra.lastChild.textContent = pedra ? (fase === 'escolha' ? `${NOMES[pedra]} x${quantas(pedra)}` : NOMES[pedra]) : '';
    lacArma.setAttribute('aria-label', item ? `Tirar ${nomeArma.get(item.id)}` : 'Lugar da arma'); lacPedra.setAttribute('aria-label', pedra ? `Tirar ${NOMES[pedra]}` : 'Lugar da pedra');

    // de que nível para que nível
    const de = fase === 'escolha' ? n : caso?.de, para = fase === 'resultado' ? caso.mais : de + 1;
    passo.classList.toggle('vazio', !item || de >= MAXIMO && fase === 'escolha'); passo.classList.toggle('fosco', !!conta && !conta.pode);
    passo.lastElementChild.textContent = item ? 'Esta arma já está no nível mais alto' : 'Arraste a arma e a pedra para os lugares, ou toque nelas';
    if (item) { bAntes.textContent = `+${de}`; bDepois.textContent = `+${Math.min(MAXIMO, para)}`; passo.dataset.de = de; passo.dataset.para = Math.min(MAXIMO, para); }

    const [titulo, frase, tom] = fase === 'cena' ? ['Aprimorando', '', 'calmo']
      : fase === 'resultado' ? (caso.subiu ? ['Deu certo!', `${nomeArma.get(item.id)} agora é +${caso.mais}`, 'certo'] : ['A pedra quebrou', 'A arma voltou para +0. Ela continua com você.', 'falha'])
        : conta?.pode ? [`${conta.chance}% de chance de sucesso`, conta.volta ? 'Se falhar, a arma volta para +0. Você não perde o item.' : '', conta.volta ? 'risco' : 'certo']
          : conta ? ['Esta pedra não serve', conta.texto, 'nao']
            : [item ? 'Agora escolha a pedra' : pedra ? 'Agora escolha a arma' : 'Escolha a arma e a pedra', '', 'calmo'];
    veredito.dataset.tom = tom; veredito.firstChild.textContent = titulo; veredito.lastChild.textContent = frase; veredito.lastChild.hidden = !frase;
    ok.textContent = fase === 'resultado' ? 'Continuar' : 'OK'; ok.disabled = fase === 'cena' || (fase === 'escolha' && !conta?.pode);
    for (const b of raiz.querySelectorAll('.peca')) b.classList.toggle('posta', b.dataset.arma ? +b.dataset.arma === arma : b.dataset.pedra === pedra);
    ultimo = 0; // desenha já
  }
  function por(tipo, chave) { if (fase !== 'escolha') return; if (tipo === 'arma') arma = +chave; else if (quantas(chave)) pedra = chave; atualizar(); }

  // ---- OK: a conta é feita uma vez só, na hora; a cena apenas conta o que aconteceu ----
  let livre = 0; // antes deste instante o botão não aceita outro toque
  function confirmar() {
    if (performance.now() < livre) return;
    if (fase === 'resultado') { fase = 'escolha'; caso = null; livre = performance.now() + 450; mochila(); return atualizar(); }
    const item = itemDe(arma); if (fase !== 'escolha' || !item || !pedra || !avaliar({ ...item }, pedra).pode) return;
    fase = 'cena'; // trava antes de chamar as regras
    let r; try { r = aprimorar(arma, pedra); } catch (e) { fase = 'escolha'; atualizar(); throw e; }
    if (!r.ok) { fase = 'escolha'; atualizar(); veredito.dataset.tom = 'nao'; veredito.firstChild.textContent = 'Não foi possível'; veredito.lastChild.textContent = r.texto; veredito.lastChild.hidden = false; return; }
    caso = { ...r, pedra, t0: performance.now(), virou: false, imagem: iconePedra(pedra, 192, 0.6) }; mochila(); atualizar();
    document.dispatchEvent(new CustomEvent('aprimorar-comecou', { detail: { pedra } }));
  }
  ok.addEventListener('click', confirmar);
  function virar() { caso.virou = true; mochila(); atualizar(); document.dispatchEvent(new CustomEvent(caso.subiu ? 'arma-evoluiu' : 'aprimorar-falhou', { detail: { n: arma, de: caso.de, mais: caso.mais } })); }
  function acabar() { fase = 'resultado'; livre = performance.now() + 450; cena.width = cena.width; atualizar(); }

  // ---- Cena ----
  const LASCAS = [0.2, 1.35, 2.3, 3.5, 4.4, 5.5]; // ângulos das rachaduras
  function desenharCena(T) {
    const f = Math.min(devicePixelRatio || 1, 2), w = banca.clientWidth, h = banca.clientHeight, x = cena.getContext('2d'); if (cena.width !== Math.round(w * f) || cena.height !== Math.round(h * f)) { cena.width = Math.round(w * f); cena.height = Math.round(h * f); }
    x.setTransform(f, 0, 0, f, 0, 0); x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = false;
    const meio = (l) => [l.offsetLeft + l.offsetWidth / 2, l.offsetTop + l.offsetHeight * 0.455], [ax, ay] = meio(lacArma), [px, py] = meio(lacPedra), L = lacPedra.offsetWidth * 0.632, cor = COR_PEDRA[caso.pedra];
    if (caso.subiu) {
      const luz = caso.mais >= 5 ? BRILHO[caso.mais].slice(0, 3).map((v) => v + (255 - v) * 0.18) : [255, 214, 130];
      if (T < VIRA.certo) { // a pedra voa até a arma
        const k = corta((T - 0.08) / (VIRA.certo - 0.08)), e = k * k, X = px + (ax - px) * e, Y = py + (ay - py) * e - Math.sin(k * 3.14) * h * 0.2, lado = L * (1 - e * 0.55);
        x.globalCompositeOperation = 'lighter'; for (let i = 1; i < 9; i++) { const k2 = corta(k - i * 0.045), e2 = k2 * k2; x.fillStyle = rgba(cor, 0.4 * (1 - i / 9) * k); x.beginPath(); x.arc(px + (ax - px) * e2, py + (ay - py) * e2 - Math.sin(k2 * 3.14) * h * 0.2, lado * 0.3 * (1 - i / 11), 0, 7); x.fill(); }
        x.globalCompositeOperation = 'source-over'; x.drawImage(caso.imagem, X - lado / 2, Y - lado / 2, lado, lado); return;
      }
      const k = corta((T - VIRA.certo) / (DURA.certo - VIRA.certo)), abre = 1 - (1 - k) ** 3, R = lacArma.offsetWidth;
      x.translate(ax, ay); x.globalCompositeOperation = 'lighter';
      const g = x.createRadialGradient(0, 0, 0, 0, 0, R * (0.4 + abre * 0.5)), a = (1 - k) ** 2; g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.35, rgba(luz, a * 0.85)); g.addColorStop(1, rgba(luz, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
      for (let i = 0; i < 16; i++) raio(x, i * 0.3927 + 0.2, 0, R * (0.45 + (i % 3) * 0.16) * (0.4 + abre), 6 * (1 - k), [255, 250, 235], 0.9 * (1 - k), luz);
      x.globalCompositeOperation = 'source-over'; for (const [atraso, larg] of [[0, 5], [0.16, 2.5]]) { const j = corta((k - atraso) / (1 - atraso)); if (j > 0 && j < 1) { x.strokeStyle = rgba(luz, 1 - j); x.lineWidth = larg * (1 - j) + 0.5; x.beginPath(); x.arc(0, 0, R * (0.2 + 0.62 * (1 - (1 - j) ** 3)), 0, 7); x.stroke(); } }
      for (let i = 0; i < 26; i++) { const an = i * 2.399, d = R * (0.2 + abre * (0.35 + (i * 37 % 40) / 90)), s = (i % 3 + 2) * (1 - k * 0.6); x.fillStyle = i % 3 ? rgba(luz, 1 - k) : `rgba(255,250,230,${1 - k})`; x.fillRect(Math.round(Math.cos(an) * d - s / 2), Math.round(Math.sin(an) * d + k * k * 26 - s / 2), s, s); }
      return;
    }
    // falha: treme, racha e cai em pedaços; o brilho da arma apaga em seguida
    const treme = T < 0.5 ? Math.sin(T * 70) * 2.6 * corta(T * 4) : 0, racha = corta((T - 0.12) / 0.34), q2 = Math.max(0, T - 0.5), some = 1 - corta((T - 1.1) / 0.6);
    x.globalAlpha = some;
    LASCAS.forEach((a, i) => { const b = LASCAS[(i + 1) % 6] + (i === 5 ? 6.2832 : 0), m = (a + b) / 2, r = L;
      x.save(); x.translate(px + treme + Math.cos(m) * (q2 * 34 + racha * 1.5), py + Math.sin(m) * (q2 * 24 + racha * 1.5) + q2 * q2 * 95); x.rotate(q2 * (i % 2 ? 1.5 : -1.2)); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(m) * r, Math.sin(m) * r); x.lineTo(Math.cos(b) * r, Math.sin(b) * r); x.closePath(); x.clip();
      x.drawImage(caso.imagem, -L / 2, -L / 2, L, L); x.restore();
      if (T < 0.55) for (const [larg, c] of [[4.5, '#1b1526'], [1.6, '#fff4e0']]) { x.strokeStyle = c; x.lineWidth = larg; x.lineJoin = 'bevel'; x.beginPath(); x.moveTo(px + treme, py); for (let j = 1; j <= 3; j++) { const d = L * [0.17, 0.11, 0.15][i % 3] * j * racha, z = a + (j === 3 ? 0 : (j + i) % 2 ? 0.3 : -0.26) / j; x.lineTo(px + treme + Math.cos(z) * d, py + Math.sin(z) * d); } x.stroke(); } });
    if (q2 > 0) for (let i = 0; i < 22; i++) { const an = i * 2.399, v = 40 + (i * 53) % 70, s = 2 + i % 3; x.fillStyle = rgba(cor, some); x.fillRect(Math.round(px + Math.cos(an) * v * q2), Math.round(py + Math.sin(an) * v * q2 + q2 * q2 * 110), s, s); }
    const fumo = corta((T - VIRA.falha) / 0.7); // sopro de cinza na arma
    if (fumo > 0 && fumo < 1) for (let i = 0; i < 14; i++) { const an = i * 2.399, d = lacArma.offsetWidth * (0.1 + fumo * 0.3); x.globalAlpha = 0.4 * (1 - fumo); x.fillStyle = i % 2 ? '#aeb4c0' : '#7f8797'; x.beginPath(); x.arc(ax + Math.cos(an) * d, ay + Math.sin(an) * d * 0.8 - fumo * 22, 7 + i % 4 * 3, 0, 7); x.fill(); }
    x.globalAlpha = 1;
  }

  // ---- Relógio: só roda com a tela aberta ----
  let chavePedra = '';
  function desenhar(agora) {
    const t = calmo.matches ? 0.9 : agora / 1000, item = itemDe(arma); let forca = 1;
    if (fase === 'cena') {
      const tipo = caso.subiu ? 'certo' : 'falha', T = (agora - caso.t0) / 1000;
      if (!caso.virou && T >= VIRA[tipo]) virar();
      if (T >= DURA[tipo]) acabar(); else { desenharCena(T); if (!caso.subiu && !caso.virou && T > 0.45) forca = corta(1 - (T - 0.45) / 0.6) * (0.7 + 0.3 * Math.sin(T * 40)); }
    }
    vArma.preparar(item?.id ?? null); vArma.desenhar(item ? nivelNaTela(item) : 0, t, forca);
    if (item && !passo.classList.contains('vazio')) { vAntes.preparar(item.id); vAntes.desenhar(+passo.dataset.de, t); vDepois.preparar(item.id); vDepois.desenhar(+passo.dataset.para, t); }
    const mostra = pedra && fase === 'escolha' ? pedra : null, chave = `${mostra} ${mostra === 'bless' ? 0 : Math.floor(t * 12)}`; // na cena a pedra é desenhada por cima
    if (chave !== chavePedra) { chavePedra = chave; const x = cPedra.getContext('2d'); if (cPedra.width !== 228) cPedra.width = cPedra.height = 228; x.clearRect(0, 0, 228, 228);
      if (mostra) { const c = COR_PEDRA[mostra], g = x.createRadialGradient(114, 106, 26, 114, 106, 112), a = { bless: 0, soul: 0.22 + 0.05 * Math.sin(t * 1.3), esmeralda: 0.62 + 0.14 * Math.sin(t * 2) }[mostra]; g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(0, 0, 228, 228); x.drawImage(iconePedra(mostra, 144, t), 42, 32); } }
  }
  pedrasProntas.then(() => { chavePedra = null; if (fase === 'escolha') mochila(); });
  function girar(agora) { if (fase === 'fechado') return; quadro = requestAnimationFrame(girar); if (agora - ultimo < 1000 / FPS - 2) return; ultimo = agora; desenhar(agora); }

  // ---- Tocar e arrastar ----
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('.peca, .lacuna'); if (!b || arrastou || fase !== 'escolha') return;
    if (b.dataset.arma) por('arma', b.dataset.arma); else if (b.dataset.pedra) por('pedra', b.dataset.pedra); else { if (b === lacArma) arma = null; else pedra = null; atualizar(); }
  });
  const alvo = (tipo) => (tipo === 'arma' ? lacArma : lacPedra);
  const sobre = (e, tipo) => { const r = alvo(tipo).getBoundingClientRect(), m = 24; return e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m; };
  function largar() { if (!arrasto) return; arrasto.el.classList.remove('saindo'); alvo(arrasto.tipo).classList.remove('alvo', 'dentro'); levado.hidden = true; arrasto = null; }
  raiz.addEventListener('pointerdown', (e) => {
    if (arrasto) return; arrastou = false; const el = e.target.closest('.peca'); if (!el || el.disabled || fase !== 'escolha' || (e.pointerType === 'mouse' && e.button)) return;
    const tipo = el.dataset.arma ? 'arma' : 'pedra'; arrasto = { dedo: e.pointerId, el, tipo, chave: el.dataset[tipo], x: e.clientX, y: e.clientY, solto: false };
  });
  raiz.addEventListener('pointermove', (e) => {
    const a = arrasto; if (!a || e.pointerId !== a.dedo) return;
    if (!a.solto) { if (Math.hypot(e.clientX - a.x, e.clientY - a.y) < PUXA) return; a.solto = arrastou = true; try { a.el.setPointerCapture(a.dedo); } catch { /* já saiu */ }
      const o = a.el.firstChild, c = tela(o.width); c.getContext('2d').drawImage(o, 0, 0); levado.replaceChildren(c); levado.hidden = false; a.el.classList.add('saindo'); alvo(a.tipo).classList.add('alvo'); }
    const p = ponto(e.clientX, e.clientY); levado.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; alvo(a.tipo).classList.toggle('dentro', sobre(e, a.tipo));
  });
  raiz.addEventListener('pointerup', (e) => { const a = arrasto; if (!a || e.pointerId !== a.dedo) return; const vale = a.solto && sobre(e, a.tipo); largar(); if (vale) por(a.tipo, a.chave); });
  raiz.addEventListener('pointercancel', (e) => { if (e.pointerId === arrasto?.dedo) largar(); }); addEventListener('blur', largar);

  function abrir() { if (fase !== 'fechado') return; fase = 'escolha'; arma = pedra = caso = null; raiz.hidden = false; mochila(); atualizar(); quadro = requestAnimationFrame(girar); q('.oficina').focus({ preventScroll: true }); }
  function fechar() { if (fase === 'fechado') return; largar(); fase = 'fechado'; cancelAnimationFrame(quadro); cena.width = cena.width; raiz.hidden = true; aoFechar?.(); } // fechar no meio da cena não muda o resultado, que já foi salvo
  q('.fechar').addEventListener('click', fechar);
  raiz.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') fechar(); }); // F1 a F9 não soltam poder com a tela aberta
  return { abrir, fechar, get aberto() { return fase !== 'fechado'; }, get fase() { return fase; } };
}
