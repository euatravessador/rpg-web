# Conta e personagem

**Status:** idea · **Updated:** 2026-12-25 · [GDD](../../GDD.md)

O jogador cria a conta, dá nome ao personagem, escolhe cabelo e cor, e encontra tudo salvo quando volta.

## Regras
1. **Criar conta:** login, senha e e-mail. **Entrar:** login e senha.
2. **Senha:** no máximo 12 caracteres, com letra maiúscula, letras e pelo menos 2 números. Mínimo de 6 [ASSUMPTION]: o dono disse 4 letras e depois 2 letras.
3. **Criar personagem:** nome, modelo do cabelo e cor do cabelo. O corpo é sempre o mesmo.
4. **O que se salva:** nome, aparência, nível, classe, itens e atalhos.
5. **E-mail de boas-vindas** com o nome do jogo e o login. A senha não vai no e-mail: para quem esquecer, há um link para criar outra.
6. **Onde fica:** serviço de contas com banco de dados, no nome do dono. Senha só guardada embaralhada, que nem o dono nem a equipe leem.

Não usamos GitHub nem Google Drive para isso: o jogo roda no aparelho do jogador, e para gravar lá ele precisaria carregar a chave do dono, que qualquer pessoa conseguiria copiar.

## Open questions
- Qual serviço de contas, a decidir com o dono.

## History
- 2026-12-25: criado a partir do pedido do dono.
