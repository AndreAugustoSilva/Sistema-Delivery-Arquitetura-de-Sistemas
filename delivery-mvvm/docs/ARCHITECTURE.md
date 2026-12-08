# Arquitetura — FomeJá com MVVM

## 1. Visão geral

O FomeJá é uma aplicação web de página única (SPA simples), executada no navegador. A arquitetura organiza o código em três responsabilidades principais:

- **Model:** representa os dados e regras de domínio.
- **ViewModel:** prepara os dados para a interface, recebe ações e mantém o estado de apresentação.
- **View:** renderiza a interface e encaminha eventos do usuário para a ViewModel.

`app.js` é a raiz de composição: instancia dependências, controla navegação e conecta os módulos. Ele não substitui as responsabilidades do Model ou da ViewModel.

## 2. Diagrama conceitual

```text
                    USUÁRIO
                       │
                       ▼
             ┌───────────────────┐
             │       VIEW        │
             │ HTML renderizado  │
             │ eventos e telas   │
             └─────────┬─────────┘
                       │ ações / estado observado
                       ▼
             ┌───────────────────┐
             │     VIEWMODEL     │
             │ estado de tela    │
             │ comandos e filtros│
             └─────────┬─────────┘
                       │ usa regras e entidades
                       ▼
             ┌───────────────────┐
             │       MODEL       │
             │ Produto, Carrinho│
             │ Cliente e Pedido  │
             └───────────────────┘
```

A View também observa as notificações da ViewModel. O fluxo de estado volta para a tela por meio do mecanismo `Observable`.

## 3. Organização dos arquivos

### Models (`src/models/`)

- `Produto.js`: atributos de produto e consulta de desconto.
- `Cliente.js`: dados e atualização de perfil.
- `Carrinho.js`: itens, quantidades, subtotal, desconto e total.
- `Pedido.js`: snapshot do pedido, modalidade e etapas de status.

Os Models não importam Views, não selecionam elementos HTML e não manipulam o DOM.

### ViewModels (`src/viewmodels/`)

- `BaseViewModel.js`: estado e publicação de mudanças.
- `AuthViewModel.js`: login/cadastro demonstrativo, sessão local e gerenciamento da lista de endereços salvos.
- `CardapioViewModel.js`: busca, categorias, filtros e ordenação.
- `CarrinhoViewModel.js`: comandos do carrinho e aplicação de cupons.
- `PedidoViewModel.js`: checkout, criação e acompanhamento automático com relógio acelerado.
- `ConfiguracoesViewModel.js`: preferências de aparência.

As ViewModels não devem montar HTML nem selecionar elementos pelo `document.querySelector`.

### Views (`src/views/`)

Cada View apresenta uma tela ou componente visual, escuta eventos e chama métodos da ViewModel. `BaseView.js` concentra o ciclo básico de renderização e inscrição nas notificações. `components.js` contém componentes visuais reutilizáveis, como cartões de produto.

### Core, data e utils

- `core/Observable.js`: implementação mínima de publicação/inscrição.
- `data/produtos.js`: catálogo fixo carregado como objetos `Produto`.
- `utils/storage.js`: formatação, escape de texto e acesso ao armazenamento local.

## 4. Como o Data Binding foi demonstrado

Este projeto usa um padrão simples de observação, escrito com JavaScript:

1. A View é montada e chama `viewModel.subscribe(...)`.
2. A ViewModel recebe uma ação e altera seu estado.
3. `BaseViewModel.setState(...)` chama `notify(...)`.
4. `Observable` executa os ouvintes inscritos.
5. A View atualiza sua representação visual.

Exemplo conceitual:

```javascript
// ViewModel
this.setState({ quantidade: 3 });

// View
this.unsubscribe = viewModel.subscribe(() => this.update());
```

Nos formulários, a View lê o valor digitado e chama um método da ViewModel. Isso representa o caminho de entrada da interface para o estado. O caminho de retorno é a notificação que atualiza o conteúdo visual.

> É uma implementação didática de Data Binding reativo. Não é um mecanismo nativo completo do HTML nem uma biblioteca externa.

## 5. Fluxo: adicionar produto ao carrinho

1. O usuário clica em “Adicionar ao carrinho” na `ProductView`.
2. A View chama `CarrinhoViewModel.adicionar(produto, quantidade)`.
3. A ViewModel delega a operação ao Model `Carrinho`.
4. O Model atualiza seus itens e calcula os valores.
5. A ViewModel publica um novo estado.
6. A View do carrinho, quando aberta, recebe a notificação e renderiza os novos dados.
7. O `app.js` atualiza o indicador de quantidade do carrinho.

## 6. Fluxo: finalizar pedido

- `FulfillmentView` chama `PedidoViewModel.definirModalidade(...)`.
- Para entrega, `AddressView` coleta endereço e chama `definirEndereco(...)`.
- `PaymentView` informa a modalidade de pagamento demonstrativa.
- `AddressView` permite escolher o endereço padrão, outro endereço salvo ou cadastrar um endereço novo. O `AuthViewModel` mantém a coleção `enderecos` e `enderecoPadraoId`. `PedidoViewModel.criarPedido(...)` solicita um resumo ao `CarrinhoViewModel`, cria um Model `Pedido`, salva o snapshot local e limpa o carrinho.
- `ConfirmationView` mostra a confirmação; `PedidoViewModel` atualiza automaticamente os estados com base no tempo decorrido. `PedidoView` apresenta o contador e uma animação ilustrativa do entregador. `DeliveryApp` observa o ViewModel e dispara uma notificação global quando uma entrega chega ao estado final.

## 7. Persistência e limites

`localStorage` é usado somente para manter dados locais de demonstração entre recargas do mesmo navegador. Não é um servidor, não é sincronizado entre integrantes e não garante segurança. O catálogo, comentários e avaliações permanecem estáticos no código.

## 8. Regras para contribuições

- Não colocar regras de preço ou desconto dentro de Views.
- Não manipular DOM dentro de Models ou ViewModels.
- Não duplicar o cálculo de subtotal e desconto: usar o Model `Carrinho`.
- Toda mudança de estado que precise refletir na tela deve notificar observadores.
- Usar imports/exports ES Modules e nomes consistentes.
- Atualizar a documentação quando uma decisão arquitetural mudar.


## 9. Endereços múltiplos e relógio de demonstração

O perfil mantém `enderecos` e `enderecoPadraoId`; `endereco` é preservado como alias compatível do endereço padrão. No checkout, endereços guardados podem ser escolhidos sem redigitação e um endereço temporário pode ser usado sem salvá-lo.

O relógio acelerado é responsabilidade de `PedidoViewModel`, não da View. O ViewModel registra início, duração real e minutos representados em cada pedido. A View recebe por Data Binding o progresso, minutos simulados restantes e posição do entregador. O `DeliveryApp` observa mudanças de status e apresenta a notificação global fora da tela de pedidos.

## Refinamentos da versão 1.3.0

- `PedidoViewModel` mantém o estado dos filtros de período e situação e fornece consultas ordenadas para o usuário atual. A View apenas apresenta as opções e encaminha a seleção.
- `src/utils/route.js` concentra a geometria do caminho demonstrativo e calcula coordenadas interpoladas por comprimento de segmento. `PedidoView` converte essas coordenadas em atributos do marcador SVG.
- `PedidoView.update()` atualiza somente os valores que mudam durante o temporizador quando a lista filtrada permanece igual. A estrutura inteira é renderizada novamente apenas quando a composição da lista muda.
- `CartDrawerView.update()` atualiza contagens, quantidades e totais sem substituir o painel quando os IDs dos itens permanecem os mesmos.
- Os ajustes de apresentação ficam isolados em `css/usability-fixes.css`, mantendo as regras de negócio fora da camada visual.


## Refinamentos da versão 1.4.0

- A rota ilustrativa foi simplificada para um segmento reto horizontal. Essa decisão reduz a complexidade da animação e impede que a interpolação de rotação/translação em cruzamentos faça o ícone parecer sair da via. O mapa continua sendo ilustrativo, sem GPS ou geocodificação.
- `PedidoViewModel` publica o progresso temporal em intervalos de 100 ms. A View usa o progresso contínuo total para preencher a barra de andamento, enquanto os marcadores das etapas continuam representando as mudanças discretas de status.
- `PedidoView` apresenta o pedido mais recente em formato detalhado; os pedidos anteriores são resumidos em elementos HTML `details/summary`, expandindo informações sob demanda.
- As Views atualizam o status dos itens históricos sem recriar a estrutura da lista a cada tick.

## Refinamentos da versão 1.5.0

- `getOrderTrackingState`, exportada por `PedidoViewModel`, centraliza os limites de tempo por modalidade e calcula em conjunto o índice de status e o percentual visual do stepper.
- A linha do stepper é mapeada por trechos entre quatro marcos igualmente espaçados. Os limites temporais de cada etapa (entrega: 22%, 62%, 100%; retirada: 25%, 70%, 100%) são convertidos para as posições 0%, 33,33%, 66,67% e 100% da linha.
- `PedidoView` recebe esse estado único por meio de `obterProgresso` e usa o mesmo percentual para a barra geral, a linha do stepper e o valor acessível `aria-valuenow`.
- Um marcador só recebe a classe `is-reached` quando o estado calculado confirma que a linha alcançou seu ponto. O marcador seguinte permanece pendente até a transição correspondente.
- Para pedidos criados por versões anteriores, o status persistido funciona como limite mínimo do progresso calculado, impedindo regressão após atualização e evitando que um marcador apareça à frente da linha.
- O CSS posiciona o trilho em 75% da largura do stepper, alinhando suas extremidades ao centro do primeiro e do último marcador. A transição de largura permanece curta e respeita `prefers-reduced-motion`.


## Refinamento visual da versão 1.5.1

- Rótulos que possuem a indicação `(opcional)` usam o elemento `.field-label__heading` para manter o texto auxiliar na mesma linha do nome do campo.
- A regra é aplicada nas Views de perfil e checkout. A alteração não modifica regras de validação, atributos `name`, persistência ou contratos dos ViewModels.


## Refinamento de interface da versão 1.6.0

- `UsuarioView` organiza a tela de conta em uma coluna principal (dados pessoais e lista de endereços) e uma coluna lateral (formulário de novo endereço).
- Em telas largas, `.account-sidebar` usa `position: sticky` para acompanhar a rolagem sem sair do fluxo do documento; abaixo do breakpoint responsivo, o formulário retorna ao fluxo normal.
- A coleção de endereços é apresentada dentro de `.address-book-panel`, que separa visualmente o agrupamento dos cartões. A grade usa duas colunas no desktop e uma coluna em telas pequenas.
- Os atributos `data-form` e `data-action` foram mantidos, portanto a interação continua sendo encaminhada pela View ao `AuthViewModel`. Não houve mudança nas regras de cadastro, remoção, persistência ou seleção do endereço padrão.
