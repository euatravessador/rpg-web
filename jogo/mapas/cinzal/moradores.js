// Moradores de Cinzal: os mesmos da Fronteira, com fala de lava e um pé atrás com quem chega. Mesmo formato de jogo/nucleo/moradores.js.
const S = 0, SE = Math.PI / 4, SO = -Math.PI / 4, L = Math.PI / 2, O = -Math.PI / 2;

export const PARADOS = [
  { id: 'guarda', nome: 'Bento', x: 28, z: 75, olha: SE, falas: ['Placa vermelha! Nos Rios de Brasa é do nível 64 ao 70.', 'Ande só pelo metal. Se a ponte estalar, corra.'] },
  { id: 'guarda', nome: 'Ramiro', x: 34, z: 75, olha: SO, falas: ['Saída vermelha. Só depois do nível 64. E eu anoto quem passa.', 'O rio lá embaixo muda de lugar. O mapa de ontem já não serve.'] },
  { id: 'guarda', nome: 'Elói', x: 36, z: 11, olha: S, falas: ['Placa verde: no Campo de Fuligem é do nível 54 ao 59. Comece por ele.', 'A fuligem guarda pegada. Eu sei quem saiu e quem voltou.'] },
  { id: 'guarda', nome: 'Caio', x: 70, z: 34, olha: S, falas: ['Placa laranja: no Morro das Fumarolas é do nível 59 ao 65.', 'O chão assobia antes de soltar vapor. Ouviu? Saia de cima.'] },
  { id: 'guarda', nome: 'Otávio', x: 10, z: 44, olha: SE, falas: ['Viu o X? Não vá! Na Boca do Vulcão é do nível 70 ao 76.', 'Tem gente que jura ter visto olhos dentro da cratera. Eu acredito.'] },
  { id: 'cavaleiro', nome: 'Dom Valério', x: 66, z: 32, olha: SO, falas: ['O quartel não recebe visita. Diga logo o que quer.', 'Aqui armadura esquenta. Quem reclama, dorme do lado de fora.'] },
  { id: 'comerciante', nome: 'Zeca Trigueiro', x: 44, z: 59, olha: S, abre: 'loja', falas: ['Carvão, óleo e água fresca. A água é a mais cara.', 'De onde veio esse minério? Melhor você não perguntar.'] },
  { id: 'moradora', nome: 'Lila', x: 50, z: 58, olha: SO, falas: ['Este avental aguenta faísca. Sua roupa, não sei não.', 'Lavo a janela de manhã. De tarde já está cinza.'] },
  { id: 'sabio', nome: 'Mestre Anselmo', x: 20, z: 24, olha: S, falas: ['O vulcão respira. Ultimamente, mais rápido.', 'Este altar já estava aqui antes da cidade. Ninguém sabe quem fez.'] },
  { id: 'cacadora', nome: 'Capitã Iara', x: 43, z: 47, olha: S, abre: 'guia', falas: [], sozinha: ['Fique longe da lava. Ela não perdoa.', 'Placa verde: Campo de Fuligem, para cima.', 'Placa laranja: Morro das Fumarolas, à direita.', 'Placa vermelha: Rios de Brasa, para baixo.', 'Placa com X: Boca do Vulcão. Não vá!', 'Toque em mim para saber mais.'] },
  { id: 'sabio', nome: 'Aprimorador', x: 46, z: 46, olha: SO, abre: 'aprimorador', falas: ['Fogo daqui não falta. Falta quem saiba usar.', 'Traga pedras e eu acordo a sua arma. Sem perguntas.'] },
  { id: 'mestre', nome: 'Mestre Tibério', x: 40, z: 44, olha: S, abre: 'classes', falas: ['Ferro se prova no fogo. Aprendiz também.', 'Mostre do que é feito.'] },
  { id: 'teleporte', nome: 'Aurora', x: 38, z: 46, olha: SE, abre: 'teleporte', falas: ['Quer sair daqui? Eu entendo. Escolha a cidade.', 'Fale baixo. Nem todos gostam de quem vai e volta.'] },
  { id: 'aprendiz', nome: 'Nina', x: 39, z: 42, olha: L, falas: ['Assei um pão na grade da lava! Ficou meio cinza.', 'Se jogar uma pedra na lava, ela afunda devagarinho.'] },
  { id: 'barbaro', nome: 'Torvaldo', x: 62, z: 57, olha: O, abre: 'bancada', falas: ['Esta é a Grande Forja. Toque em nada.', 'Meu fogo vem direto da montanha. E o seu, vem de onde?'] },
  { id: 'andarilho', nome: 'Sombra', x: 35, z: 54, olha: SE, falas: ['Muita gente chega a Cinzal fugindo. E você?', 'À noite a lava ilumina tudo. Difícil esconder alguma coisa.'] },
];

export const PASSEANTES = [
  { id: 'maga', nome: 'Serena', sai: 'Altar da Montanha', falas: ['A cinza cai em desenho. Hoje caiu um olho.', 'Sinto o calor subir pelos pés. A montanha está acordada.'] },
  { id: 'moradora', nome: 'Rosália', rota: ['Portão Norte', 'Ponte de Cima', 'Ponte do Norte', 'Altar da Montanha'], falas: ['Bom dia. Se é que dá para ver o dia.', 'Varri a porta três vezes. A fuligem ganhou.'] },
  { id: 'aprendiz', nome: 'Dorinha', rota: ['Pátio da Forja', 'Beco da Fornalha', 'Portão Leste'], falas: ['Quando eu crescer, vou ter um martelo maior que eu!', 'Contei sete fumarolas daqui do muro. Uma piscou.'] },
  { id: 'cavaleiro', nome: 'Leandro', rota: ['Portão Sul', 'Rua do Carvão', 'Vila das Chaminés'], falas: ['Ronda. Mostre as mãos. Está bem, pode ir.', 'Pise na chapa, não na pedra. A pedra está quente.'] },
  { id: 'andarilho', nome: 'Cinza', rota: ['Altar da Montanha', 'Portão Norte', 'Ponte do Norte'], falas: ['Me chamo Cinza. Aqui ninguém acha graça.', 'Quem anda devagar escuta a rocha rachar.'] },
  { id: 'comerciante', nome: 'Abílio', rota: ['Ponte do Oeste', 'Portão Oeste', 'Vila das Chaminés'], falas: ['Vendo lanterna que nunca apaga. Também nunca esfria.', 'Você não me viu aqui. Quer comprar uma corrente?'] },
];
