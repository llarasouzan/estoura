# Estoura!

Um cartão de Ano-Novo para as amigas. Você segura a garrafa até ela estourar, e as bolhas de champanhe sobem e formam a nossa foto.

**[Abrir o Estoura!](https://llarasouzan.github.io/estoura/)**

![Foto de quatro amigas ao lado de "Feliz 2027", com bandeirinhas caindo](docs/estoura.jpg)

## Como funciona

1. **A garrafa:** segure o botão ou sacuda a garrafa até a rolha voar.
2. **Os brindes:** toque nas quatro taças. A foto chega perto de uma amiga de cada vez, com um brinde para cada uma.
3. **Feliz 2027:** mude o recado, copie o link para mandar no grupo ou salve uma imagem no tamanho do story.

O relógio mostra quanto falta para a virada. Se a garrafa ainda estiver fechada à meia-noite, ela estoura sozinha.

O recado vai dentro do próprio link, então quem tiver o link consegue ler. A imagem do story é montada no aparelho.

## Como rodar

Você precisa do [Node.js](https://nodejs.org) 20 ou mais novo e de internet, porque Bootstrap, ícones e fontes vêm de CDNs. Não há nada para instalar.

```sh
npm start
```

Abra <http://localhost:4176>. Para rodar os testes, use `npm test`.

## Tecnologias

- **Bootstrap 5.3**: formulário, botões e avisos, com tema próprio.
- **WebGL 2**: mais de 40 mil bolhas que viram a foto, sem biblioteca gráfica.
- **Canvas 2D**: bandeirinhas e imagem do story.
- **Web Audio API**: rolha, taças e a valsa da despedida (*Auld Lang Syne*) sintetizadas.
- **JavaScript puro** em módulos ES, sem etapa de build.

## Estrutura

```
index.html        página e componentes Bootstrap
css/estoura.css   tema e layout
js/app.js         os atos, controles e relógio
js/bubbles.js     bolhas que formam a foto
js/party.js       bolhinhas e bandeirinhas do fundo
js/brinde.js      regras: brindes, recado, link e contagem
js/story.js       imagem para o story
js/sound.js       sons
assets/           foto e ícone
test/             testes automáticos
```

Veja os detalhes em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Licença

O código usa a licença [MIT](LICENSE). A foto não faz parte dela: é pessoal e não pode ser reutilizada.
