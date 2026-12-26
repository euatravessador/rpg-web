# Equipe de agentes

```
dono → diretor → especialistas → integrador → testador → diretor → dono
                       ↑________ devolve se ficou ruim ________|
```

- **Diretor:** o Claude da conversa, seguindo a skill `diretor`. Recebe o pedido, divide, delega, revisa e devolve. Não faz nenhuma das funções abaixo.
- **Integrador:** faz as partes de agentes diferentes se encaixarem, pelas regras de [CONTRATOS](CONTRATOS.md).
- **Testador:** joga e aponta defeitos. Não conserta.

| Agente | Função | Pasta |
|---|---|---|
| `personagem` | corpo e silhueta | `jogo/personagem/corpo/` |
| `movimentacao` | andar, atacar, segurar a arma | `jogo/personagem/movimento/` |
| `armas` | armas e brilho por nível | `jogo/equipamentos/armas/` |
| `roupas-e-asas` | roupas, chapéus, capas, asas | `jogo/equipamentos/roupas/` |
| `poderes` | visual das skills | `jogo/poderes/` |
| `sons` | efeitos, ambiente, música | `jogo/sons/` |
| `mapas` | cidades, campos, masmorras | `jogo/mapas/` |
| `monstros` | inimigos e chefes | `jogo/criaturas/monstros/` |
| `npcs-e-missoes` | lojas, conversas, missões | `jogo/criaturas/npcs/` |
| `regras-do-jogo` | níveis, dano, classes, itens, progresso salvo | `jogo/regras/` |
| `interface` | botões, mochila, menus | `jogo/interface/` |
| `integrador` | junta tudo | `jogo/nucleo/` |
| `testador` | joga e relata | só lê |

Um agente de servidor entra na M5, quando o jogo for para o online.

## Skills adicionadas pelo Find Skills

| Skill | Para quê | Origem (MIT) |
|---|---|---|
| `find-skills` | procurar skills novas | vercel-labs/skills `cf40f6e` |
| `threejs-postprocessing`, `threejs-shaders` | brilho e membrana da arma | CloudAI-X/threejs-skills `9dd1234` |
| `threejs-textures`, `threejs-interaction`, `threejs-performance` | bonecos, toque e desempenho | CloudAI-X/threejs-skills `9dd1234` |
| `dispatching-parallel-agents` | dividir trabalho entre agentes | obra/superpowers `522986d` |

## Instaladas a pedido do dono

| Skill | O que é | Origem |
|---|---|---|
| `pixelfx` | repositório com 244 efeitos visuais em pixel art e uma skill para criar outros; biblioteca em `bibliotecas/pixelfx/` | patch-gg/pixelfx `5294518` (MIT) |
| `sons-do-jogo` | skill nossa: 881 sons livres em `bibliotecas/sons/` e busca no Openverse | [CREDITOS](CREDITOS.md) (CC0) |

## Avaliada e não instalada

- **Plandex** (plandex-ai/plandex `e2d7720`, MIT, avaliado em 25/12/2026): não é skill, é outro programa de IA para terminal. Precisa de servidor próprio ligado e de chave de IA, e está sem atualização desde 03/10/2025. Ficamos com o método: plano escrito por tarefa, mudanças separadas até a aprovação e revisão antes de juntar. Está na skill `diretor` e em `docs/etapas/`.

- **Lista do Dev Aprender** (devaprender-listas.netlify.app/skills12, vista em 26/12/2026): 5 programas, nenhuma skill. Terrain3D e Voxel Tools são só para Godot. Jolt Physics e Recast resolvem o que o jogo não tem ou já faz de modo simples. **Effekseer** foi instalado a pedido do dono em `bibliotecas/effekseer/`.
- **Prints do dono de 26/12/2026:** `Coding-Solo/godot-mcp` e `Natfii/UnrealClaude` só servem para Godot e Unreal. `NVIDIA/Audio2Face-3D` move rosto 3D pela voz; os nossos bonecos são desenhos 2D. `ace-step/ACE-Step-1.5` (MIT) cria música por IA, mas precisa baixar modelos do Hugging Face, bloqueado na nuvem, e de placa de vídeo; ver se roda no computador do dono quando chegar a etapa de música. `awesome-gamedev-agent-skills` já estava instalado. Do `obra/superpowers` e do `Claude-Code-Game-Studios` entrou só o que não repete o que temos.

Antes de instalar outra: ler o conteúdo, conferir licença e origem, e anotar aqui.
| `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt` | escrever só o código necessário e achar sobra no que já existe | DietrichGebert/ponytail `c018488` (MIT); só as skills, sem o painel de custos, que não aparece na nuvem |
| `systematic-debugging`, `verification-before-completion` | achar a causa do defeito antes de corrigir; só dizer que está pronto com prova | obra/superpowers `522986d` (MIT). O exame apontou risco alto num exemplo de assinatura de aplicativo da Apple: li, é só texto de exemplo, e tirei junto com os dois programas de apoio |
| `balance-check` | conferir dano, XP, dinheiro e quedas | Donchitos/Claude-Code-Game-Studios `abc0de7` (MIT), reescrita para os nossos arquivos |
| `effekseer` | programa e 74 efeitos de partículas para navegador, em `bibliotecas/effekseer/`. **Não usar:** em 26/12 o dono viu e preferiu os poderes antigos, em pixel e opacos | effekseer/Effekseer 1.80.8 (MIT; efeitos CC0) |
| `skill-inspector` | examina uma skill antes de instalar; comando em `ferramentas/conferir-skill.sh` | NVIDIA/SkillSpector `c41a67a` (Apache 2.0) |

Exame de 25/12 nas skills ativas: nenhum código malicioso encontrado. Os alertas altos vieram de arquivos grandes lidos em parte, de texto de exemplo e de um instalador citado em `pixelfx` (`curl ... | sh`), que não usamos: não rode.
