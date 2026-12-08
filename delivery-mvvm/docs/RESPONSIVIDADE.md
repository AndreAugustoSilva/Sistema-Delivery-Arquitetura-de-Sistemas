# Responsividade — FomeJá 1.8.0

## Problema corrigido

A identidade visual `brand-refresh.css` define a coluna de conteúdo com `width: calc(100% - 226px)` e `margin-left: 226px` para acomodar a sidebar fixa no desktop. Em tablets e celulares, a sidebar passa a funcionar como drawer, mas esses valores continuavam ativos por causa da ordem de carregamento das folhas de estilo. Isso deixava uma faixa vazia à esquerda e comprimia o conteúdo. A nova folha `css/responsive.css` é carregada por último e remove esse recuo em viewports de até 820 px.

## Breakpoints

| Largura | Comportamento |
|---|---|
| Acima de 1150 px | Layout desktop completo com sidebar fixa. |
| 821–1150 px | Sidebar compacta e grades reduzidas. |
| Até 820 px | Sidebar vira drawer sobreposto; conteúdo principal ocupa 100% da viewport. |
| Até 620 px | Cabeçalho em duas linhas, checkout e páginas internas em uma coluna, filtros reorganizados. |
| Até 380 px | Ações do cabeçalho e cards compactados para telefones estreitos. |
| Até 340 px | Grade de produtos passa a uma coluna para preservar legibilidade e área de toque. |

## Decisões de UX

- Não comprimir a interface desktop inteira dentro de uma tela estreita; reorganizar a hierarquia.
- Manter busca em largura total no celular e ações principais em botões de toque.
- Preservar duas colunas de produtos em celulares comuns, aumentando a área útil sem sacrificar muito a descoberta.
- Em telas muito estreitas, usar uma coluna de produtos para evitar preços, descrições e botões excessivamente comprimidos.
- Menus laterais devem sobrepor o conteúdo, ter backdrop e permitir fechamento fora do drawer.
- Formulários, filtros, checkout, histórico e acompanhamento devem empilhar suas colunas, evitando rolagem horizontal.
- Respeitar `prefers-reduced-motion`.

## Como testar

Execute `npm test` para rodar a suíte de lógica e as verificações estruturais de responsividade.

A revisão visual automatizada desta versão utilizou Chromium headless com viewports de 1440, 820, 525, 430, 390, 375, 360 e 320 px em um layout representativo da página de catálogo com as folhas de estilo reais do projeto. Nos cenários avaliados, a coluna principal iniciou em x=0 em telas móveis e não houve overflow horizontal.
