---
name: balance-check
description: Confere o equilíbrio do RPG Web: dano, tempo de luta, XP, patacas, quedas e preços. Use ao mudar número em jogo/regras ou jogo/monstros, ou quando o jogo parecer fácil, difícil ou lento demais.
---

# Conferir o equilíbrio

Adaptada de Donchitos/Claude-Code-Game-Studios (MIT): só o método, com os arquivos deste projeto.

1. **Dados.** Leia os números no código: `jogo/regras/`, `jogo/monstros/especies.js`, `jogo/itens/`. Anote cada arquivo lido.
2. **Alvos.** Estão em `docs/features/niveis-e-atributos/design.md`, `itens/design.md`, `regioes/design.md` e `classes/design.md`. Valor sem alvo escrito não é aprovado nem reprovado: liste como "sem alvo".
3. **Conta.** Rode simulação, não estime. Faltou dado? Escreva "não avaliado" e diga o que faltou. Nunca invente.
   - **Luta:** dano por segundo e tempo de luta de cada classe por nível; alguma opção melhor em tudo; alguma defesa que deixa imortal.
   - **Progresso:** horas por nível; trecho parado; salto de poder; atalho que pula mapas.
   - **Dinheiro:** o que entra e o que sai por hora; loja e bancada que viram lucro sem fim; item que ninguém compraria.
   - **Quedas:** tempo esperado para cada item, no caso comum e no azarado; item inútil.
4. **Resultado.** Tabela com valor, alvo e diferença, do pior para o melhor, com a correção sugerida. Situação: crítico (uma opção domina, trava o progresso ou dinheiro sem fim), atenção, não avaliado ou bom.
5. **Depois de corrigir,** rode tudo de novo: um ajuste muda os outros. Atualize o alvo no `design.md` só se o dono aprovou.
