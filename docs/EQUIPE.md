# Equipe de agentes

O Claude da conversa é o coordenador: divide o trabalho, junta as partes, passa pelo testador e salva no GitHub.

| Agente | O que faz | Pasta |
|---|---|---|
| `armas-e-roupas` | armas, roupas, asas e o brilho de +0 a +15 | `jogo/equipamentos/` |
| `personagem-e-movimento` | corpo, poses, caminhada, encaixe da arma | `jogo/personagem/` |
| `mapas` | cidades, campos, masmorras, portais | `jogo/mapas/` |
| `monstros-e-npcs` | criaturas, comportamento, conversas | `jogo/criaturas/` |
| `regras-do-jogo` | níveis, dano, skills, itens, progresso salvo | `jogo/regras/` |
| `interface` | botões, mochila, janelas | `jogo/interface/` |
| `testador` | joga e aponta defeitos | só lê |

## Como trabalham
1. Tarefas que não dependem uma da outra rodam ao mesmo tempo. As que dependem entram em fila.
2. O corpo vem antes das armas e roupas, porque elas usam os pontos de encaixe dele.
3. Cada agente mexe só na própria pasta.
4. Vários agentes juntos gastam mais do limite de uso. Tarefa pequena fica com o coordenador.

## Skills adicionadas pelo Find Skills

| Skill | Para quê | Origem (MIT) |
|---|---|---|
| `find-skills` | procurar skills novas | vercel-labs/skills `cf40f6e` |
| `threejs-postprocessing`, `threejs-shaders` | brilho e membrana da arma | CloudAI-X/threejs-skills `9dd1234` |
| `threejs-textures`, `threejs-interaction`, `threejs-performance` | bonecos, toque e desempenho | CloudAI-X/threejs-skills `9dd1234` |
| `dispatching-parallel-agents` | dividir trabalho entre agentes | obra/superpowers `522986d` |

Antes de instalar outra: ler o conteúdo, conferir licença e origem, e anotar aqui.
