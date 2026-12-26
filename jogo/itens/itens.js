// Os itens de docs/features/itens/design.md: nome, para que servem e o ícone. Os números do efeito ficam em jogo/regras/.
import desenhos from './desenhos.js';
import { moldura, pintar } from '../armas/pintor.js';

const slug = (n) => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '-');
const LISTA = {
  'comida-vida': [['Caju', 'Fruta doce que recupera um pouco de vida.'], ['Goiaba', 'Madurinha, recupera um pouco de vida.'], ['Jabuticaba', 'Colhida no pé, recupera vida.'], ['Pão de Queijo', 'Quentinho, recupera uma boa parte da vida.'], ['Pamonha', 'Milho verde na palha, recupera bastante vida.'], ['Moqueca', 'Panela cheia, a comida que mais recupera vida.']],
  'comida-sp': [['Rapadura', 'Doce de cana que recupera um pouco de SP.'], ['Guaraná em Pó', 'Dá energia e recupera SP.'], ['Café Coado', 'Feito na hora, a bebida que mais recupera SP.']],
  frasco: [['Frasco de Vida Pequeno', 'Recupera vida na hora.'], ['Frasco de Vida Médio', 'Recupera bastante vida na hora.'], ['Frasco de Vida Grande', 'Recupera mais da metade da vida na hora.'], ['Frasco de SP Pequeno', 'Recupera SP na hora.'], ['Frasco de SP Médio', 'Recupera bastante SP na hora.'], ['Frasco de SP Grande', 'Recupera metade do SP na hora.']],
  uso: [['Pena de Retorno', 'Leva você de volta para a cidade.'], ['Pena do Vento', 'Leva você para um ponto qualquer do mapa.'], ['Fumo de Espantar', 'Por um tempo, os monstros bravos ignoram você.'], ['Isca de Cheiro', 'Chama os monstros de perto para junto de você.'], ['Pimenta Brava', 'Por um tempo, você ataca mais rápido.'], ['Óleo de Pedra', 'Por um tempo, sua defesa aumenta.'], ['Mel de Jataí', 'Recupera vida aos poucos, por um tempo.'], ['Chá de Boldo', 'Tira veneno e lentidão.'], ['Trevo da Sorte', 'Por um tempo, você acerta mais golpes críticos.'], ['Lamparina de Vaga-Lume', 'Por um tempo, os monstros soltam mais itens.']],
  material: [['Casca de Tatu', 'Placa dura do Tatu-Bolota.'], ['Papo Aceso', 'Ainda brilha. Usado para fazer a Lamparina de Vaga-Lume.'], ['Pinhão Dourado', 'Semente rara que a gralha guarda.'], ['Moeda Enferrujada', 'Moeda antiga que estava no Caranguejo-Baú.'], ['Pena Rubra', 'Dez delas fazem uma Pena do Vento.'], ['Coral Vivo', 'Pedaço de coral que crescia na tartaruga.'], ['Garra de Carcará', 'Curva e afiada.'], ['Crina de Guará', 'Tufo macio do lobo-guará.'], ['Lasca de Pedra Viva', 'Pedra que pulsa. Usada para fazer Óleo de Pedra.'], ['Capim Trançado', 'Fibra forte do Capim-Vivo.'], ['Fio de Cipó', 'Resistente como corda.'], ['Pelo de Onça', 'Pedaço de pelo pintado.']].map(([n, d], i) => [n, [1, 4, 8].includes(i) ? d : `${d} Serve para a bancada e para missões.`]),
  'material areia': [['Escama de Areia', 'Escama áspera do Pangolim-Areia.'], ['Orelha de Feneco', 'Macia e comprida, do Feneco-Orelhudo.'], ['Ferrão de Âmbar', 'Ponta da cauda do Escorpião-Âmbar.'], ['Pena Cinza', 'Pena larga do Abutre-Careca.'], ['Espinho de Lagarto', 'Duro e pontudo, do Lagarto-Espinhoso.'], ['Dente de Hiena', 'Caiu da risada da Hiena-Risonha.'], ['Caco de Jarro', 'Pedaço pintado do Jarro-Vivo.'], ['Atadura Antiga', 'Faixa velha do Gato-Múmia.'], ['Colar Gasto', 'Enfeite antigo do Chacal-Enfaixado.'], ['Osso de Camelo', 'Caveira do Camelo-Caveira.'], ['Couro de Crocodilo', 'Grosso e cheio de placas, do Crocodilo de Areia.']].map(([n, d]) => [n, `${d} Serve para a bancada.`]),
  chefe: [['Olho do Mapinguari', 'Só cai do Mapinguari. Prova de que você venceu o chefe da mata.']],
  'chefe areia': [['Ponta de Pirâmide', 'Só cai do Carrega-Pirâmide e ainda guarda a luz dele. Serve para a bancada.']],
  flecha: [['Flecha de Bambu', 'bambu'], ['Flecha de Ferro', 'ferro'], ['Flecha de Pena Rubra', 'pena rubra'], ['Flecha de Cipó', 'cipó'], ['Flecha de Trovoada', 'trovoada']].map(([n, d], i) => [n, `Munição do Arqueiro, rank ${'DCBAS'[i]}, de ${d}. Uma a cada tiro.`]),
  base: [['Frasco Vazio', 'Vidro limpo para fazer frascos e óleos na bancada.'], ['Semente de Ipê', 'Usada em receitas da bancada.'], ['Resina', 'Cola e queima bem. Usada em receitas da bancada.'], ['Pó de Osso', 'Osso moído para receitas da bancada.'], ['Tecido de Algodão', 'Pano firme para receitas da bancada.'], ['Carvão', 'Mantém o fogo da bancada aceso.']],
};
export const TIPOS = { 'comida-vida': 'Comida: vida', 'comida-sp': 'Comida: SP', frasco: 'Frascos', uso: 'Uso', material: 'Materiais', chefe: 'Do chefe', flecha: 'Flechas', base: 'Base da bancada' };
export const REGIOES = { mato: 'Materiais da floresta', areia: 'Materiais do deserto' }; // grupos de `material` e `chefe`, pelo campo `regiao`
export const ITENS = Object.entries(LISTA).flatMap(([grupo, l]) => { // na LISTA, 'material areia' = tipo e região; sem região é o mato
  const [tipo, regiao = 'mato'] = grupo.split(' '), deRegiao = tipo === 'material' || tipo === 'chefe';
  return l.map(([nome, descricao]) => ({ id: slug(nome), nome, tipo, descricao, ...(deRegiao && { regiao }) }));
});

const prontos = new Map();
export function icone(id, lado = 44) { // canvas quadrado novo a cada chamada; o desenho fica guardado
  const chave = `${id} ${lado}`;
  if (!prontos.has(chave)) {
    if (!Object.hasOwn(desenhos, id)) throw new Error(`Item desconhecido: ${id}`);
    const partes = desenhos[id](), m = moldura([partes], 0, 1, 0), t = Math.max(m.w, m.h), q = moldura([partes], 0, Math.min(lado / 44, (lado - 2) / t), 0); // cabe sempre, com o contorno
    const cheio = { ...q, w: lado, h: lado, ox: q.ox + Math.floor((lado - q.w) / 2), oy: q.oy + Math.floor((lado - q.h) / 2) };
    cheio.em = (x, y) => [x * q.c + cheio.ox, y * q.c + cheio.oy];
    prontos.set(chave, pintar(partes, cheio));
  }
  const c = document.createElement('canvas'); c.width = c.height = lado; c.getContext('2d').putImageData(prontos.get(chave), 0, 0); return c;
}
