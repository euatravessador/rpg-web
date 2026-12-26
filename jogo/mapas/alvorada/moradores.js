// Moradores de Alvorada Branca: os mesmos da Fronteira, com fala de frio e da guerra perdida. Mesmo formato de jogo/nucleo/moradores.js.
const S = 0, SE = Math.PI / 4, SO = -Math.PI / 4, L = Math.PI / 2;

export const PARADOS = [
  { id: 'guarda', nome: 'Bento', x: 28, z: 75, olha: SE, falas: ['Placa vermelha! Nas Trincheiras Geladas é do nível 88 ao 94.', 'Os iglus lá embaixo eram nossos. Perdemos todos numa noite só.'] },
  { id: 'guarda', nome: 'Ramiro', x: 34, z: 75, olha: SO, falas: ['Saída vermelha. Só depois do nível 88.', 'Se achar uma lança fincada na neve, deixe lá. É de um amigo.'] },
  { id: 'guarda', nome: 'Elói', x: 36, z: 11, olha: S, falas: ['Placa verde: no Campo da Nevasca é do nível 78 ao 83. Comece por aqui.', 'Quando o vento apagar o caminho, siga as tochas azuis.'] },
  { id: 'guarda', nome: 'Caio', x: 70, z: 34, olha: S, falas: ['Placa laranja: na Geleira Partida é do nível 83 ao 89.', 'O gelo estala antes de abrir. Estalou? Pule para trás.'] },
  { id: 'guarda', nome: 'Otávio', x: 10, z: 44, olha: SE, falas: ['Viu o X? Não vá! No Abismo Branco é do nível 94 ao 99.', 'A Boiúna de Gelo dorme no fundo do abismo. Eu ouvi ela respirar.'] },
  { id: 'cavaleiro', nome: 'Dom Valério', x: 55, z: 18, olha: SE, falas: ['Este salão já teve cem guerreiros. Hoje somos onze.', 'A guerra acabou, mas os bichos não ficaram sabendo.'] },
  { id: 'comerciante', nome: 'Zeca Trigueiro', x: 44, z: 62, olha: S, abre: 'loja', falas: ['Peixe seco, peixe salgado e peixe congelado. Escolha!', 'Compre um agasalho. Orgulho não esquenta ninguém.'] },
  { id: 'moradora', nome: 'Lila', x: 51, z: 61, olha: SO, falas: ['Pele por dentro, lã por fora. Assim o vento desiste.', 'Costurei esta capa para meu irmão. Ele não voltou da trincheira.'] },
  { id: 'sabio', nome: 'Mestre Anselmo', x: 18, z: 22, olha: S, falas: ['Cada pedra deste círculo guarda o nome de uma batalha.', 'A luz colorida do céu dança para quem partiu.'] },
  { id: 'cacadora', nome: 'Capitã Iara', x: 43, z: 51, olha: S, abre: 'guia', falas: [], sozinha: ['Os bichos daqui estão feridos. Ferido, ataca primeiro!', 'Placa verde: Campo da Nevasca, para cima.', 'Placa laranja: Geleira Partida, à direita.', 'Placa vermelha: Trincheiras Geladas, para baixo.', 'Placa com X: Abismo Branco. Não vá!', 'Toque em mim para saber mais.'] },
  { id: 'sabio', nome: 'Aprimorador', x: 46, z: 50, olha: SO, abre: 'aprimorador', falas: ['Aço frio quebra. Deixe eu acordar a luz dele primeiro.', 'Traga pedras e eu aqueço a sua arma por dentro.'] },
  { id: 'mestre', nome: 'Mestre Tibério', x: 40, z: 48, olha: S, abre: 'classes', falas: ['No frio só dura quem sabe o que é.', 'Já formei muitos. Alguns ainda voltam.'] },
  { id: 'teleporte', nome: 'Aurora', x: 38, z: 51, olha: SE, abre: 'teleporte', falas: ['Eu nasci aqui. A luz do céu me deu o nome.', 'Está com frio? Escolha uma cidade mais quente. Eu levo você.'] },
  { id: 'aprendiz', nome: 'Nina', x: 37, z: 42, olha: L, falas: ['Dá para andar no lago! Só não corra. Eu corri.', 'Tem um barco preso no gelo desde antes de eu nascer.'] },
  { id: 'barbaro', nome: 'Torvaldo', x: 63, z: 48, olha: SO, abre: 'bancada', falas: ['Minha forja é o lugar mais quente da cidade. Todo mundo vem visitar.', 'Vi uma foca sem um braço derrubar três soldados. Não ria.'] },
  { id: 'andarilho', nome: 'Sombra', x: 34, z: 56, olha: SE, falas: ['Lá fora tem iglu com a sopa ainda na mesa. Congelada.', 'A neve apaga pegada depressa. É bom e é ruim.'] },
];

export const PASSEANTES = [
  { id: 'maga', nome: 'Serena', sai: 'Círculo das Pedras', falas: ['Olhe o lago: a aurora fica guardada embaixo do gelo.', 'Cada floco cai num lugar só dele. Já cada pessoa...'] },
  { id: 'moradora', nome: 'Rosália', rota: ['Pátio do Salão', 'Escadaria do Salão', 'Portão Leste', 'Margem do Nascente'], falas: ['Bom dia! Meu pão congelou no caminho.', 'Tirei a neve da porta. Já caiu outra.'] },
  { id: 'aprendiz', nome: 'Dorinha', rota: ['Vila do Nascente', 'Margem do Nascente', 'Portão Leste'], falas: ['Quando eu crescer, vou domar um urso polar!', 'Fiz um boneco de neve. Ele é o capitão da guarda.'] },
  { id: 'cavaleiro', nome: 'Leandro', rota: ['Portão Sul', 'Rua dos Peixes', 'Vila do Poente'], falas: ['Ronda. Ninguém dorme antes de eu passar.', 'Minha armadura range. Não é medo, é gelo.'] },
  { id: 'andarilho', nome: 'Cinza', rota: ['Círculo das Pedras', 'Portão Norte', 'Vila dos Iglus'], falas: ['Só estou de passagem. A neve fechou a estrada. De novo.', 'Quem anda devagar escuta o gelo falar.'] },
  { id: 'comerciante', nome: 'Abílio', rota: ['Margem do Poente', 'Portão Oeste', 'Vila do Poente'], falas: ['Vendo gelo! Está bem, foi uma ideia ruim.', 'Troco este trenó por qualquer coisa que faça fogo.'] },
];
