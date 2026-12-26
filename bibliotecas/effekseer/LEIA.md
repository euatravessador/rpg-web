# Effekseer para navegador

**Fora de uso:** o dono viu em 26/12/2026 e preferiu os poderes antigos, em pixel e opacos. Não colocar no jogo sem ele pedir.

Efeitos de partículas em 3D. Versão 1.80.8, conferida pelo SHA256 (`cf52e634…`, WebGL) em 26/12/2026.

- **Programa:** `effekseer.min.js` e `effekseer.wasm` (1,6 MB), licença MIT.
- **Efeitos:** 74 prontos em `efeitos/`, licença CC0. Autores nas pastas: AndrewFM, NextSoft, Pierre, Suzuki, Tktk, Hanmado. Os `.efk` foram convertidos dos `.efkproj` com o editor oficial.
- **Testado:** os 74 abrem com o nosso three.js r187 em Chrome simulado. Falta testar no iPhone.
- **Como usar:** `exemplo.html` (copiado de um teste, os caminhos precisam de ajuste). Desenhe depois da cena e chame `renderer.resetState()`.
- **Bons para o nosso estilo:** Barrior01, Barrior02, Barrior03, Aura01, MagicHeal2, MagicTornade, MagicWater, MagicMeteo, FeatherBomb, ToonWater, ToonHit, Light. Os de Pierre costumam estourar o branco.
- Copie para `jogo/` só os arquivos usados e baixe o programa só quando um efeito for aparecer.
