# Etapa: classes, armas e skills

Pedido do dono em 25/12/2026. Plano em [classes](../features/classes/design.md).

| # | Tarefa | Agente | Depende de | Como saber que ficou pronta | Situação |
|---|---|---|---|---|---|
| 1 | 30 armas e mostruário | armas | nada | 5 por tipo, da simples à trabalhada, legíveis no tamanho do jogo | pronta, falta o dono aprovar |
| 2 | Movimentos de espada, magia, tiro, flecha, soco e adaga | movimentacao | nada | lê bem em 8 direções; a mão aponta para o alvo | pronta, falta o dono aprovar |
| 3 | Efeitos de Tempestário, Bacamarteiro e Ventaneiro | poderes | nada | cada skill se reconhece sem ler o nome | pronta, falta o dono aprovar |
| 4 | Efeitos de Montante, Ferrabrás e Vulto | poderes | motor de efeitos da 3 | idem | pronta, falta o dono aprovar |
| 5 | Regras: níveis, classes, dano, progresso | regras-do-jogo | nada | testes passam; do nível 1 ao 20 | pronta, falta o dono aprovar |
| 6 | Mostrar armas, movimentos e skills ao dono | diretor | 1 a 4 | o dono aprova | a fazer |
| 7 | Juntar no jogo: arma na ação, ataque, escolha de classe | integrador, interface | 5 e 6 | joga no iPhone | a fazer |
| 8 | Campo de treino com monstros, para subir de nível | mapas, monstros | 7 | do nível 1 ao 20 jogando | a fazer |
| 9 | Criar personagem: nome, cabelo e cor | personagem, interface | 6 | aparência salva no aparelho | a fazer |
| 10 | Conta e login | a definir | serviço escolhido pelo dono | entra de outro aparelho e acha tudo | a fazer |
| 11 | Pedras Bless, Soul e Esmeralda, NPC Aprimorador e tela das duas lacunas | regras-do-jogo, npcs-e-missoes, interface | regras e desenho já; ligar no jogo, 7 | arma vai do +0 ao +15 com as cores aprovadas | fazendo |

## Notas para a tarefa 7
- **Ação:** `heroi.preparar(tipo)` ao equipar; `heroi.agir(estado, velocidade)` devolve os instantes do golpe. Folha própria por movimento, baixada só quando usada.
- **Arma:** todo quadro, `a.por(encaixe, camera, opcoes)`. Arco usa `mao2` e `puxar(k)`; soqueira usa as duas mãos; guardada é `costas` com `{ costas: true }`.
- **Efeito:** `poderes.usar(id, quem, alvos, aoAcertar)`; `tocar` é o mesmo sem recarga. `aoAcertar` dá a hora do dano, mas também dispara em algumas vantagens, que não causam dano. `aquecer(ids)` na escolha da classe. `quem.figura` é preciso para a silhueta.
- **Passo Sombrio:** esconder o boneco em 0,10 s e mostrar atrás do alvo em 0,75 s. **Investida:** parar em 0,30 s, a 2,4 unidades ou menos. **Rasteira:** alvo tomba em 0,40 s.
- **Falta no motor:** `segue: 'alvo'`, para veneno, Marca da Sombra e Quebra-Guarda andarem com o monstro.
- **Interface:** atalhos passam para `j.atalhos`; faltam os ícones das 48 skills.
- Testar no iPhone primeiro: Brado de Guerra, Boca de Canhão, Queda do Céu, Flecha-Furacão.
