# FomeJá 1.8.0 — Delivery demonstrativo com MVVM

Aplicação web educacional de delivery, inspirada em marketplaces de comida, construída com **HTML5, CSS3 e JavaScript puro (Vanilla JS)**. O objetivo principal é demonstrar a separação de responsabilidades do padrão arquitetural **MVVM (Model–View–ViewModel)**.

> **Atenção:** este é um protótipo acadêmico. Não existe backend, banco de dados remoto, autenticação segura, gateway de pagamento, restaurante real ou serviço de entrega. Não informe senhas, endereços ou dados de cartão reais.

## Como executar

O projeto usa módulos JavaScript ES (`import`/`export`), então deve ser aberto por um servidor HTTP local, não diretamente pelo endereço `file://`.

### Opção 1 — Node.js (sem dependências)

1. Instale o Node.js, caso ainda não tenha.
2. Abra a pasta `DELIVERY-MVVM` no terminal.
3. Execute:

```bash
npm run serve
```

4. Acesse `http://localhost:5500` no navegador.

O `server.js` serve arquivos estáticos. Ele não é um backend da aplicação e não processa pedidos.

### Opção 2 — VS Code + Live Server

1. Abra a pasta `DELIVERY-MVVM` no VS Code.
2. Instale a extensão **Live Server** (caso ainda não tenha).
3. Clique com o botão direito em `index.html`.
4. Escolha **Open with Live Server**.

## Acesso demonstrativo

- **E-mail:** `cliente@fomeja.com`
- **Senha:** `fome123`

Também é possível criar uma conta demonstrativa pela tela inicial. Os cadastros, preferências e pedidos são guardados no `localStorage` do próprio navegador. Isso não é um banco de dados compartilhado: os dados não são sincronizados entre computadores ou integrantes.

## Atualização 1.6.0

A tela de perfil foi reorganizada em um layout centralizado de duas colunas em telas grandes. Dados pessoais e endereços salvos ficam na coluna principal; o formulário “Adicionar novo endereço” ocupa a coluna lateral e acompanha a rolagem com comportamento `sticky`. Os endereços salvos agora ficam agrupados em um painel com fundo próprio e são exibidos lado a lado no desktop. Em telas menores, as colunas empilham e os cartões passam a ocupar uma coluna. A atualização altera apenas a View `UsuarioView` e o CSS, preservando a comunicação e as regras de negócio do `AuthViewModel`.

## Atualização 1.5.3

Os ícones de perfil e localização na página da conta agora compartilham o mesmo eixo horizontal: os dois cabeçalhos usam largura máxima de 900 px, e os ícones têm caixas fixas de 54 × 54 px com SVGs de 25 × 25 px. O ajuste é responsivo e restrito ao CSS.

## Atualização 1.5.2

Os títulos dos campos em formulários de duas colunas usam agora uma linha de altura fixa e compartilhada, garantindo que os inputs vizinhos comecem exatamente na mesma posição, mesmo quando um rótulo inclui “(opcional)”. Aplicado ao perfil e ao checkout.

## Atualização 1.8.0 — responsividade mobile

A versão 1.8 corrige a reserva indevida de 226 px que deixava uma faixa vazia à esquerda em celulares: quando a sidebar se transforma em drawer (até 820 px), a coluna principal ocupa 100% da tela. O cabeçalho móvel passa a usar duas linhas, os filtros e banners se reorganizam, as grades de produtos usam duas colunas (uma em telas muito estreitas), e checkout, perfil, histórico e formulários empilham seus conteúdos. O menu móvel também ganhou um backdrop para fechar ao tocar fora. As regras estão centralizadas em `css/responsive.css`, carregado por último para neutralizar overrides anteriores.

Para validar os breakpoints e a estrutura responsiva, execute `npm test`; a suíte inclui `tests/responsive.test.js`.

## Atualização 1.7.0 — catálogo ampliado

O catálogo demonstrativo foi ampliado de 12 para 24 produtos, sem alterar o fluxo de compra ou a arquitetura MVVM. A seção inicial “Pastéis e salgados” agora inclui todas as subcategorias salgadas de forma dinâmica, inclusive sanduíches e porções. A categoria **Salgados** agora tem 10 opções, incluindo hot dog, sanduíche de frango crocante, bolinhas de queijo e anéis de cebola. **Doces** tem 7 opções, com donut, cookie, sorvete e churros. **Bebidas** tem 7 opções, com limonada, chá gelado, chá tailandês e refrigerante de laranja. Cada novo item tem preço, descrição, subcategoria, imagem, etiquetas, avaliação e comentários fictícios. As subcategorias são derivadas do catálogo pelo `CardapioViewModel`, então os filtros e a ordenação continuam funcionando sem mudanças nas Views.

## Funcionalidades incluídas

- Login demonstrativo e cadastro local.
- Página inicial com banners promocionais horizontais e seções de produtos.
- Catálogo com 24 produtos demonstrativos: 10 salgados, 7 doces e 7 bebidas; busca, filtros e subcategorias dinâmicas.
- Busca, filtros, subcategorias e ordenação.
- Detalhe do produto, quantidade e avaliações fictícias.
- Carrinho lateral com alteração de quantidade e remoção de itens.
- Cupons demonstrativos: `FOME10`, `BEMVINDO5` e `DOCE15`.
- Checkout com entrega ou retirada.
- Perfil com vários endereços salvos e um endereço padrão.
- Checkout com seleção de endereço salvo ou cadastro de um endereço alternativo.
- Pagamento Pix ou cartão **simulado** (cartão pede somente nome e quatro dígitos fictícios).
- Confirmação e histórico de pedidos.
- Acompanhamento automático: 35 minutos simulados em 15 segundos reais na entrega, com mapa esquemático com uma avenida reta, marcador do entregador limitado ao eixo da via e movimento atualizado continuamente; notificação global ao concluir.
- Histórico com filtros por situação (todos, em andamento e concluídos) e por período (7, 14, 30, 90 dias ou todo o histórico).
- Atualização incremental do carrinho para que mudanças de quantidade não reconstruam o painel nem provoquem piscadas.
- Perfil com gerenciamento de endereços, configurações, tema escuro e alto contraste.

## Estrutura do projeto

```text
DELIVERY-MVVM/
├── index.html
├── css/
│   ├── style.css
│   ├── brand-refresh.css
│   └── usability-fixes.css
├── assets/
│   ├── favicon.svg
│   └── food-placeholder.svg
├── CHANGELOG.md
├── docs/
│   ├── ARQUITETURA-ENDERECOS-E-RASTREAMENTO.md
│   ├── ARCHITECTURE.md
│   ├── HEURISTICAS-NIELSEN.md
│   ├── GUIA-VISUAL.md
│   ├── REQUISITOS.md
│   └── TRABALHO-EM-EQUIPE.md
└── src/
    ├── app.js
    ├── core/
    │   └── Observable.js
    ├── data/
    │   └── produtos.js
    ├── models/
    │   ├── Carrinho.js
    │   ├── Cliente.js
    │   ├── Pedido.js
    │   └── Produto.js
    ├── utils/
    │   ├── storage.js
    │   └── icons.js
    ├── viewmodels/
    │   ├── AuthViewModel.js
    │   ├── BaseViewModel.js
    │   ├── CardapioViewModel.js
    │   ├── CarrinhoViewModel.js
    │   ├── ConfiguracoesViewModel.js
    │   └── PedidoViewModel.js
    └── views/
        ├── AddressView / CheckoutView (em CheckoutView.js)
        ├── BaseView.js
        ├── CartDrawerView.js
        ├── CategoryView.js
        ├── ConfirmationView.js
        ├── ConfiguracoesView.js
        ├── HomeView.js
        ├── LoginView.js
        ├── PedidoView.js
        ├── ProductView.js
        ├── UsuarioView.js
        └── components.js
```

## Tecnologias

- HTML5: estrutura semântica das telas.
- CSS3: identidade visual fast-food, responsividade, componentes e temas.
- Ícones SVG locais: conjunto vetorial consistente, sem dependência de biblioteca de ícones.
- JavaScript ES Modules: modelos, ViewModels, Views e inicialização.
- `localStorage`: persistência local e limitada de demonstração, sem servidor ou banco de dados.
- Git/GitHub: versionamento e colaboração.

## Limitações intencionais

1. O login/cadastro é somente uma simulação executada no navegador. Um hash local de senha não transforma a aplicação em um sistema seguro.
2. Os pagamentos são sempre fictícios. Nenhuma cobrança é feita.
3. O acompanhamento não consulta GPS nem entregadores; o progresso e a posição do entregador são simulados automaticamente.
4. O catálogo e as avaliações são dados estáticos escritos em `src/data/produtos.js`.
5. As imagens principais carregam de URLs do Unsplash. Uma imagem local de fallback é exibida se alguma URL falhar.
6. Cada navegador mantém seu próprio estado local. Não existe sincronização em tempo real entre os três integrantes.

## Documentação complementar

- `docs/REQUISITOS.md`: escopo funcional e não funcional.
- `docs/ARCHITECTURE.md`: decisões arquiteturais e fluxo MVVM/Data Binding.
- `docs/ARQUITETURA-ENDERECOS-E-RASTREAMENTO.md`: implementação de endereços múltiplos, contador acelerado e notificações.
- `docs/HEURISTICAS-NIELSEN.md`: relação entre as heurísticas de Nielsen e as decisões de interface.
- `docs/GUIA-VISUAL.md`: direção de arte, paleta, tipografia e padrões dos componentes.
- `docs/TRABALHO-EM-EQUIPE.md`: organização sugerida para três integrantes e Git.

## Testes da lógica

O projeto inclui testes básicos sem dependências externas para validar catálogo, filtros, carrinho, cupons, endereços múltiplos, login demonstrativo e progressão automática de pedidos:

```bash
npm test
```

Os testes usam um `localStorage` simulado em memória e não abrem o navegador.


## Endereços e acompanhamento

No perfil, cadastre vários endereços e marque um deles como padrão. Ao escolher entrega no checkout, o padrão já aparece selecionado; também é possível escolher outro local ou cadastrar um novo. O endereço novo pode ser salvo no perfil ou usado somente no pedido atual.

O rastreamento é automático: 35 minutos simulados passam em aproximadamente 15 segundos reais para entregas; retiradas usam 20 minutos simulados em aproximadamente 12 segundos reais. No mapa ilustrativo, o marcador percorre uma única avenida horizontal em linha reta, com interpolação contínua entre a loja e o destino. A simplificação evita saltos do ícone em curvas e não pretende representar uma navegação geográfica real. Ao concluir uma entrega, o aplicativo exibe uma notificação global, mesmo que o cliente esteja em outra tela. Não há GPS nem serviço de entrega real.

Na tela **Meus pedidos**, a pessoa pode separar pedidos em andamento e concluídos e filtrar o histórico pelos últimos 7, 14, 30 ou 90 dias, ou consultar todo o histórico. O carrinho preserva seu painel e atualiza quantidades e valores sem reconstruí-lo quando um item existente é incrementado ou decrementado.


## Identidade visual — versão 1.2.0

A versão 1.2.0 introduz uma direção visual voltada a delivery de fast food: cores mais diretas, tipografia condensada para títulos, interface compacta, cards de produtos com fotografia em destaque, botões de ação claros e ícones SVG de traço consistente. A ideia é ser acessível, rápida e comercial, sem aparência de restaurante premium ou de dashboard genérico.

- `css/brand-refresh.css`: camada de redesign visual sobre os estilos de base.
- `css/usability-fixes.css`: refinamentos de alinhamento, filtros do histórico, mapa de rota e estabilidade visual do carrinho.
- `src/utils/icons.js`: pequenos ícones SVG usados na navegação, catálogo, checkout, conta e rastreamento.
- `src/utils/route.js`: geometria e interpolação linear da posição do entregador em uma avenida ilustrativa.
- A estrutura Model–View–ViewModel e a lógica de pedidos, endereços e carrinho foram preservadas.


## Usabilidade — versão 1.3.0

- O histórico de pedidos pode ser filtrado por situação e intervalo de datas, com ordenação dos pedidos mais recentes primeiro.
- O mapa de entrega representa uma malha de ruas e calcula a posição do entregador ao longo dos segmentos do caminho. É uma ilustração, não uma rota geográfica real.
- O carrinho aplica atualizações pontuais de quantidade e preço para evitar piscadas e preservar a posição de rolagem.
- A página de categoria alinha a contagem e os filtros ao recuo interno do banner.


## Usabilidade — versão 1.4.0

- O mapa de rastreamento usa uma única avenida horizontal ilustrativa. A posição do entregador é interpolada entre origem e destino no mesmo eixo, sem curvas ou mudanças de rotação que possam deslocar o marcador visualmente para fora da rota.
- O relógio do `PedidoViewModel` publica atualizações a cada 100 ms. O marcador, a barra de andamento e o medidor de tempo usam transições curtas e lineares para reduzir a sensação de saltos.
- A tela **Meus pedidos** mantém o pedido mais recente em formato detalhado. Pedidos anteriores aparecem em linhas compactas e podem ser expandidos nativamente para consultar itens, endereço/retirada, pagamento e valores.
- As linhas de histórico usam o elemento HTML `details/summary`, mantendo acesso por teclado e dispensando lógica de expansão personalizada.


## Acompanhamento sincronizado — versão 1.5.0

- As duas barras de progresso e os marcadores das etapas usam o mesmo percentual visual, calculado pelo `PedidoViewModel`.
- A linha é mapeada entre os centros dos quatro marcos. Em entregas, os marcadores são alcançados aos 0%, 22%, 62% e 100% do tempo; em retiradas, aos 0%, 25%, 70% e 100%.
- Antes de a linha alcançar um marcador, ele permanece neutro. Ao cruzá-lo, passa a mostrar a confirmação da etapa.
- O status textual, os marcadores e a progressão visual são derivados da mesma função, evitando que uma bolinha fique ativa antes da linha chegar.
- Pedidos já existentes preservam a etapa salva: o valor persistido é usado como limite mínimo para a representação visual, sem regressões após atualização.
- O trilho do stepper foi dimensionado para terminar exatamente no centro dos marcadores das extremidades.


## Refinamento de formulários — versão 1.5.1

- Os textos auxiliares `(opcional)` agora ficam na mesma linha do rótulo do campo, por meio do wrapper visual `.field-label__heading`.
- Aplicado ao telefone, complemento e pessoa que recebe no perfil, além do complemento no formulário de endereço do checkout.
- Em grades com duas colunas, o título e a indicação opcional ocupam a mesma linha, mantendo o alinhamento vertical com os campos vizinhos, como CEP e Complemento.
- Alteração restrita à apresentação das Views e CSS; nomes dos campos, validações, dados enviados e lógica dos ViewModels permanecem inalterados.


## Novidade da versão 1.6.0

A tela de perfil foi reorganizada em duas colunas: dados pessoais e endereços salvos ficam na área principal, enquanto o formulário para adicionar um endereço permanece em uma coluna lateral com comportamento sticky em telas grandes. Os endereços salvos aparecem agrupados em um painel de fundo e lado a lado no desktop; em telas pequenas, o layout empilha os componentes. A camada de apresentação foi atualizada sem alterar as regras de negócio do `AuthViewModel`.
