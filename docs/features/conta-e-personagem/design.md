# Conta e personagem

**Status:** designed · **Updated:** 2026-12-26 · [GDD](../../GDD.md)

O jogador cria a conta, escolhe ou cria um personagem e encontra tudo salvo quando volta.

## Conta
1. **Entrar:** login e senha. **Criar conta:** login, e-mail, senha e senha de novo.
2. **Senha:** 8 a 12 caracteres [ASSUMPTION: o dono não disse o mínimo], pelo menos 2 letras, uma delas maiúscula, e números. Aparece em pontinhos, com um olho para mostrar.
3. **E-mail de boas-vindas** com o nome do jogo e o login, sem a senha. Quem esquecer recebe um link para criar outra.
4. **Onde fica:** serviço de contas com banco de dados, no nome do dono. Senha só guardada embaralhada, que nem o dono nem a equipe leem. Não usamos GitHub nem Google Drive: o jogo roda no aparelho do jogador, e para gravar lá ele precisaria carregar a chave do dono, que qualquer pessoa conseguiria copiar.

## Personagens
5. Depois de entrar vem a tela de **escolher personagem**, no espírito do Ragnarok. Cabem tantos personagens quantas classes existirem: hoje 6.
6. **Criar:** nome, homem ou mulher, modelo de cabelo e cor do cabelo. Só isso varia. Cada personagem salva nível, classe, itens e atalhos próprios.
7. Homem e mulher têm **o mesmo rosto, orelha, olho e pescoço**. A mulher tem cintura mais fina, busto e quadril um pouco maiores, e a mesma roupa mais justa. Cada um tem os seus cabelos; as cores são as mesmas.
8. Todos os moradores usam a **mesma base de cabeça** do jogador, com cabelos dessa coleção, fixos e em cores discretas: castanho, loiro, preto e, às vezes, branco.
9. As armaduras futuras são feitas sempre para os dois corpos.

## Aparência
Arte do dono, feita por ele, em `docs/referencias/personagem/`. O rosto que vale é o de `rosto-de-lado.png` e `corpo-homem.png`; dos catálogos só se copia o cabelo.

- **Cabelos:** 32 masculinos e 32 femininos, com os nomes dos catálogos. Eles trazem frente, lado e costas; as diagonais são recriadas.
- **Cores (10, iguais para os dois):** Castanho Natural, Loiro Dourado, Preto Azulado, Cinza Claro, Rosa Lavanda, Roxo Acinzentado, Verde Esmeralda, Ruivo Intenso, Branco (na arte, "Platinado") e Cinza Escuro. Os tons são os de `cores-homem.png` e `cores-mulher.png`, que também mostram o rosto certo.

## Open questions
- Serviço de contas: Firebase, do Google, é a sugestão. Falta o dono criar no nome dele.
- A página do Claude não deixa o jogo falar com um serviço de fora. Para o login valer, o jogo precisa ir para uma hospedagem própria, como a do Firebase.

## History
- 2026-12-26: silhueta nova do rosto, homem e mulher, 64 cabelos, 8 cores, tela de escolher personagem.
- 2026-12-25: criado a partir do pedido do dono.
