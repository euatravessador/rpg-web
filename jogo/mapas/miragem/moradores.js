// Moradores de Miragem: os mesmos da Fronteira, com fala do deserto. Mesmo formato de jogo/nucleo/moradores.js.
const S = 0, SE = Math.PI / 4, SO = -Math.PI / 4, L = Math.PI / 2, O = -Math.PI / 2;

export const PARADOS = [
  { id: 'guarda', nome: 'Bento', x: 28, z: 75, olha: SE, falas: ['Placa vermelha! No Vale das Tumbas é do nível 41 ao 47.', 'Porta de tumba aberta? Não entre. Alguém abriu por dentro.'] },
  { id: 'guarda', nome: 'Ramiro', x: 34, z: 75, olha: SO, falas: ['Aqui é a saída vermelha. Vá só depois do nível 41.', 'De noite as tumbas assobiam. Dizem que é o vento.'] },
  { id: 'guarda', nome: 'Elói', x: 39, z: 11, olha: S, falas: ['Placa verde: comece por aqui! Nas Dunas Douradas é do nível 31 ao 36.', 'Pise na crista da duna. No fundo a areia afunda.'] },
  { id: 'guarda', nome: 'Caio', x: 70, z: 34, olha: S, falas: ['Placa laranja: nos Rochedos do Vento é do nível 36 ao 42.', 'Tem trilha que só se alcança dando a volta por trás da pedra.'] },
  { id: 'guarda', nome: 'Otávio', x: 9, z: 43, olha: SE, falas: ['Está vendo o X na placa? Não vá! Lá é do nível 47 ao 52.', 'As pirâmides afundaram. O que morava nelas, não.'] },
  { id: 'cavaleiro', nome: 'Dom Valério', x: 59, z: 16, olha: SE, falas: ['O palácio só abre depois que o sol baixa.', 'Armadura no deserto vira panela. Uso um pano por cima.'] },
  { id: 'comerciante', nome: 'Zeca Trigueiro', x: 45, z: 55, olha: S, abre: 'loja', falas: ['Tâmara doce! Vinda no lombo do camelo.', 'Pode cheirar o tempero. Espirrar em cima, não.'] },
  { id: 'moradora', nome: 'Lila', x: 53, z: 55, olha: SO, falas: ['Pano claro por fora, sombra por dentro. É assim que se vive aqui.', 'Estes tapetes contam a história das dunas.'] },
  { id: 'sabio', nome: 'Mestre Anselmo', x: 18, z: 16, olha: S, falas: ['Este templo já foi uma pirâmide inteira. A areia levou o resto.', 'Os desenhos da pedra avisam: não acorde quem dorme no oeste.'] },
  { id: 'cacadora', nome: 'Capitã Iara', x: 43, z: 45, olha: S, abre: 'guia', falas: [], sozinha: ['Leve água antes de sair da cidade!', 'Placa verde: Dunas Douradas, para cima.', 'Placa laranja: Rochedos do Vento, à direita.', 'Placa vermelha: Vale das Tumbas, para baixo.', 'Placa com X: Pirâmides Soterradas. Não vá!', 'Toque em mim para saber mais.'] },
  { id: 'sabio', nome: 'Aprimorador', x: 46, z: 46, olha: SO, abre: 'aprimorador', falas: ['O calor daqui ajuda. A luz da arma acorda mais fácil.', 'Traga pedras e eu acordo a sua arma.'] },
  { id: 'mestre', nome: 'Mestre Tibério', x: 40, z: 43, olha: S, abre: 'classes', falas: ['A areia cobre os fracos. Escolha bem o seu caminho.', 'Vim atrás de quem quer aprender.'] },
  { id: 'teleporte', nome: 'Aurora', x: 38, z: 45, olha: SE, abre: 'teleporte', falas: ['A pé são muitos dias de areia. Comigo é um piscar.', 'Feche os olhos. Para qual cidade eu levo você?'] },
  { id: 'aprendiz', nome: 'Nina', x: 35, z: 42, olha: L, falas: ['Vi uma cidade dentro da água. Era a nossa, de ponta-cabeça!', 'Corri atrás de um lago nas dunas. Ele fugiu de mim!'] },
  { id: 'barbaro', nome: 'Torvaldo', x: 64, z: 43, olha: O, abre: 'bancada', falas: ['Aqui a forja nem precisa de fogo. Basta o meio-dia.', 'Areia na lâmina, serviço dobrado. Limpe antes de trazer.'] },
  { id: 'andarilho', nome: 'Sombra', x: 34, z: 53, olha: SE, falas: ['O camelo sabe o caminho. Eu só finjo que mando.', 'Deserto é assim: o perigo passa por baixo da areia.'] },
];

export const PASSEANTES = [
  { id: 'maga', nome: 'Serena', sai: 'Pátio do Templo', falas: ['O vento do norte muda as dunas de lugar toda noite.', 'O espelho d\'água guarda o céu. De noite dá para contar estrelas.'] },
  { id: 'moradora', nome: 'Rosália', rota: ['Rua Alta', 'Pátio do Palácio', 'Beco dos Tapetes', 'Portão Norte'], falas: ['Bom dia! Esqueci o pão no forno do telhado.', 'Subo esta escada todo dia. Já conheço cada degrau.'] },
  { id: 'aprendiz', nome: 'Dorinha', rota: ['Rua do Ferreiro', 'Ferraria', 'Portão Leste'], falas: ['Quando eu crescer, vou subir a pedra mais alta dos Rochedos!', 'Aposto que chego na sombra antes de você.'] },
  { id: 'cavaleiro', nome: 'Leandro', rota: ['Portão Sul', 'Caravançará', 'Rua do Poço'], falas: ['Ronda de rotina. Só areia, areia e areia.', 'Ontem achei um escorpião dentro da bota.'] },
  { id: 'andarilho', nome: 'Cinza', rota: ['Pátio do Templo', 'Rua Alta', 'Portão Norte'], falas: ['Só estou de passagem. A caravana sai amanhã. Ou depois.', 'Quem anda na sombra chega primeiro.'] },
  { id: 'comerciante', nome: 'Abílio', rota: ['Rua Baixa', 'Portão Oeste', 'Beco dos Jarros'], falas: ['Jarro bom não vaza. Este aqui vaza só um pouquinho.', 'Comprei um camelo. Ele não gostou de mim.'] },
];
