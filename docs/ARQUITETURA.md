# Arquitetura

## Atos

`app.js` guarda o ato atual em `body[data-act]`: `bottle`, `forming`, `photo` ou `end`. O CSS mostra cada tela a partir desse valor.

## Pressão

Segurar o botão ou arrastar a garrafa soma pressão, de 0 a 1. Soltar faz a pressão cair devagar. Ao chegar em 1, `pop()` estoura a garrafa.

## Da bolha à foto

`Bubbles` reduz a foto a uma grade de 170 colunas e cria um ponto para cada célula, com posição, cor e três números aleatórios. O shader de vértices calcula tudo a partir do tempo: primeiro o jato que sai do gargalo, depois a mistura até a célula da foto. Nada é simulado na CPU.

Quando o último ponto chega, a imagem de verdade aparece por cima e a camada de bolhas some. Sem WebGL 2, a foto só aparece aos poucos.

## Zoom dos brindes

`TOASTS` guarda o nome e a posição de cada rosto, de 0 a 1. `focus()` calcula o deslocamento que o centraliza sem deixar borda vazia. Para trocar a foto, troque `assets/amigas.jpg` e essas posições.

## Link

O recado vai depois de `#recado=`, parte do endereço que o navegador não envia ao servidor. `cleanNote()` limita a 90 caracteres, e o texto entra na página sempre com `textContent`.

## Privacidade

A página pede aos buscadores para não ser indexada, e a foto foi salva sem os metadados originais. Mesmo assim, o site e o repositório são públicos.

## Acessibilidade

Tudo funciona por teclado, e os brindes são anunciados para leitores de tela. Com movimento reduzido, a garrafa não treme e a foto aparece sem as bolhas.
