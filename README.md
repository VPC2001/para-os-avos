# Para os Avós

[Abrir a surpresa](https://vpc2001.github.io/para-os-avos/)

O ficheiro `index.html` contém o site completo e funciona sem internet. É também a página que o GitHub Pages publica a partir da raiz do ramo `main`.

## Editar e publicar

1. Edita a dedicatória em `src/pagina.html`, os estilos em `src/estilo.css` ou a animação em `src/surpresa.js`.
2. Abre `src/pagina.html` no navegador para pré-visualizar as alterações.
3. Na raiz do projeto, executa `node gerar.mjs` com o Node.js instalado. O comando recria `index.html` sem dependências externas.
4. Testa o novo `index.html` e envia-o para o ramo `main` juntamente com os ficheiros que alteraste.

Guarda as alterações nos ficheiros de origem. Cada execução do gerador substitui o `index.html`.

As ilustrações estão em `src/imagens/` e os tipos de letra e respetivas licenças em `src/tipos/`.
