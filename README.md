# Para os Avós

[Abrir a surpresa](https://vpc2001.github.io/para-os-avos/)

O ficheiro `index.html` contém o site completo e funciona sem internet. É também a página que o GitHub Pages publica a partir da raiz do ramo `main`.

## Editar e publicar

1. Edita a dedicatória em `src/pagina.html`, os estilos em `src/estilo.css` e `src/opcoes.css` ou as interações em `src/surpresa.js`. A cena 3D está em `src/rio.js`.
2. Abre `src/pagina.html` no navegador para pré-visualizar as alterações.
3. Na raiz do projeto, executa `node gerar.mjs` com o Node.js instalado. O comando recria `index.html` sem dependências externas.
4. Testa o novo `index.html` e envia-o para o ramo `main` juntamente com os ficheiros que alteraste.

Guarda as alterações nos ficheiros de origem. Cada execução do gerador substitui o `index.html`.

As ilustrações estão em `src/imagens/` e os tipos de letra e respetivas licenças em `src/tipos/`.

## Três formas de abrir o presente

O endereço principal abre o menu. Também podes partilhar cada opção diretamente.

- [Abrir o presente](https://vpc2001.github.io/para-os-avos/#presente)
- [Subir a bordo](https://vpc2001.github.io/para-os-avos/#barco)
- [Seguir as estrelas](https://vpc2001.github.io/para-os-avos/#estrelas)

O barco usa o Three.js r160, incluído com a licença MIT em `src/vendor/`. Sem WebGL, a ilustração acompanha a mensagem. Com movimento reduzido, a viagem começa em pausa e a revelação aparece logo.
