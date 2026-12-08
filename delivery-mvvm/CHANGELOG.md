## Versão 1.8.0 — revisão responsiva para celulares e tablets

### Layout e navegação
- Corrigido o principal problema observado em telas estreitas: o override visual anterior mantinha `width: calc(100% - 226px)` e `margin-left: 226px` na coluna principal mesmo quando a sidebar virava um drawer móvel. Até 820 px, a coluna principal agora ocupa 100% da viewport e não reserva espaço para a sidebar fechada.
- A sidebar móvel agora tem largura limitada à viewport e pode ser fechada por um backdrop acessível, sem ocupar espaço no fluxo da página.
- Cabeçalho móvel organizado em duas linhas: marca e ações na primeira, busca ocupando toda a largura na segunda.

### Componentes responsivos
- Banner promocional, heros de categoria, filtros, ordenação e subcategoria ajustados para empilhar sem sobreposição.
- Cards de produtos usam duas colunas em celulares comuns e uma coluna em telas de até 340 px, preservando leitura de preço e botão de adicionar.
- Checkout, detalhes de produto, avaliações, perfil, histórico e rastreamento passam a usar uma única coluna em telas estreitas.
- Formulários, carrinho lateral, rodapé, estatísticas e filtros de pedidos receberam regras explícitas para evitar overflow e conteúdo comprimido.
- `min-width: 0` foi aplicado aos contêineres de layout que precisam encolher dentro de grids e flexboxes.

### Verificações
- Adicionado `tests/responsive.test.js` para conferir carregamento da folha responsiva, breakpoints, largura total da coluna principal, menu móvel e grades de produtos.
- Testes de lógica e de responsividade executados.
- Folhas CSS carregadas em Chromium headless para conferir parsing e layout de catálogo representativo em 1440, 820, 525, 430, 390, 375, 360 e 320 px; sem overflow horizontal nos cenários avaliados.

# Changelog — FomeJá

## Versão 1.7.0 — ampliação do catálogo

- Catálogo ampliado de 12 para 24 produtos demonstrativos.
- Salgados: adicionados hot dog clássico, sanduíche de frango crocante, bolinhas de queijo e anéis de cebola.
- Doces: adicionados donut confeitado, cookie de chocolate, sorvete na casquinha e churros com doce de leite.
- Bebidas: adicionadas limonada gelada, chá gelado de limão, chá tailandês cremoso e refrigerante de laranja.
- Cada novo produto possui descrição, preço, subcategoria, imagem, avaliação e comentários de demonstração.
- As subcategorias continuam sendo calculadas a partir dos dados do catálogo; não foi necessário alterar o `CardapioViewModel` nem as Views.
- Testes ampliados para conferir quantidade por categoria, identificadores únicos, campos essenciais e filtros das novas subcategorias.

## Versão 1.6.0 — perfil em duas colunas e livro de endereços

### Interface e experiência
- A página de perfil agora usa um contêiner centralizado e uma grade de duas colunas em telas maiores.
- Dados pessoais e endereços salvos ficam na coluna principal; o formulário “Adicionar novo endereço” fica na coluna direita.
- O formulário lateral usa `position: sticky` para permanecer visível durante a rolagem sem sobrepor o conteúdo; em telas menores, volta ao fluxo normal.
- A seção “Meus endereços” ganhou um painel de fundo próprio para agrupar os cartões.
- Os cartões de endereço são organizados lado a lado em duas colunas no desktop e empilhados em telas pequenas.
- O layout dos indicadores da conta e dos cabeçalhos respeita a mesma largura centralizada.

### Arquitetura
- A alteração está concentrada na View `UsuarioView` e nos estilos de apresentação.
- Os mesmos atributos `data-form` e `data-action` foram preservados; a comunicação com `AuthViewModel` e as regras de cadastro, remoção e endereço padrão não foram alteradas.

### Verificações
- Testes de renderização da página de perfil atualizados.
- Testes automatizados de lógica e sintaxe dos módulos executados.
- Verificação de layout responsivo por regras CSS (desktop, tablet e celular).

## Versão 1.5.3 — alinhamento dos ícones de perfil e endereços

### Interface e consistência
- O cabeçalho principal da página de perfil agora compartilha a mesma largura máxima (900 px) da seção “Meus endereços”.
- Os ícones de perfil e localização usam a mesma caixa fixa de 54 × 54 px e o mesmo tamanho vetorial de 25 × 25 px.
- O alinhamento à direita dos dois ícones passa a seguir o mesmo eixo, mantendo o comportamento responsivo.
- Ajuste restrito à camada CSS; Views, ViewModels, Models e regras de negócio foram preservados.

### Verificações
- Testes de lógica executados.
- Verificações automatizadas de presença das regras de alinhamento dos cabeçalhos executadas.

# Histórico de alterações — FomeJá

## Versão 1.5.2 — alinhamento estrutural dos campos em duas colunas

### Interface e consistência
- Corrigida a diferença vertical entre os campos CEP e Complemento: todos os títulos das linhas de formulário em duas colunas agora usam o mesmo wrapper de rótulo.
- A grade do rótulo reserva uma altura idêntica e fixa para o título, seguida por um espaçamento único até o input; o texto “(opcional)” não altera a posição do campo.
- Aplicado no formulário de endereços do perfil e no formulário de endereço do checkout, incluindo Bairro, Cidade e CEP.
- A correção atua na estrutura das Views e no CSS, sem alterar validações ou regras de negócio.

### Verificações
- Acrescentadas verificações de renderização para garantir que todos os campos em duas colunas emitam o wrapper de título.
- Sintaxe JavaScript e suíte de testes verificadas.

## Versão 1.5.1 — alinhamento dos rótulos de formulário

### Interface e consistência
- A indicação `(opcional)` agora aparece ao lado do nome do campo, em vez de ocupar uma linha separada.
- Ajustado nos campos Telefone, Complemento e Quem recebe? do perfil, e Complemento do checkout.
- Criado o wrapper visual `.field-label__heading`, com alinhamento pela linha de base e espaçamento consistente.
- Mantidos os atributos dos campos, validações e regras de negócio.

### Verificações
- Incluídos testes de renderização para confirmar o wrapper de rótulo nos formulários de perfil e checkout.
- Sintaxe dos módulos JavaScript verificada.

## Versão 1.5.0 — sincronização do acompanhamento

### Progresso e etapas
- Criada a função `getOrderTrackingState` no `PedidoViewModel` para transformar o tempo da simulação em um único estado de acompanhamento.
- O status atual e a barra do stepper agora usam os mesmos limites de transição: entregas em 22%, 62% e 100%; retiradas em 25%, 70% e 100%.
- O progresso visual é mapeado entre os centros dos quatro marcadores. Antes de atingir um marco, seu círculo permanece pendente; quando a linha chega ao círculo, ele passa a indicar etapa alcançada.
- A barra geral, o stepper, os marcadores e os textos de status passam a derivar do mesmo percentual normalizado, eliminando a divergência entre a linha e as bolinhas.
- O status salvo de pedidos legados estabelece um limite mínimo para o progresso visual, evitando que uma etapa persistida apareça à frente da linha.
- O progresso da retirada usa os mesmos cálculos, respeitando seus tempos de transição próprios.
- Ajustado o trilho para alinhar geometricamente o início e o fim da linha aos centros do primeiro e do último marcador.
- Mantida a transição suave e o respeito à preferência por movimento reduzido.

### Testes
- Acrescentados testes antes, exatamente no momento e depois de cada marco de entrega e retirada.
- Verificado que o marcador seguinte permanece pendente até a linha alcançá-lo e que os marcos anteriores ficam concluídos.
- Verificada a compatibilidade visual de pedidos antigos com status já persistido.

## Versão 1.1.0

### Endereços
- O perfil agora aceita vários endereços salvos.
- O usuário pode definir e trocar o endereço padrão.
- O usuário pode remover endereços; se remover o padrão, outro endereço passa a ser padrão automaticamente.
- O checkout seleciona o endereço padrão por padrão e permite escolher outro endereço salvo.
- O checkout aceita um endereço novo, com opção de salvá-lo no perfil e/ou marcá-lo como padrão.
- Endereços adicionados ao perfil permanecem salvos após sair e entrar novamente na conta demonstrativa.

### Acompanhamento
- A progressão dos pedidos passou a ser automática.
- Uma entrega representa 35 minutos simulados em 15 segundos reais.
- Uma retirada representa 20 minutos simulados em 12 segundos reais.
- O contador, o progresso visual e as etapas são calculados a partir do relógio do sistema.
- O ícone do entregador se desloca do restaurante até a casa ilustrada.
- Uma notificação global é apresentada quando a entrega chega ao estado “Entregue”, independentemente da tela aberta.
- Pedidos já em andamento de versões anteriores são migrados sem regredir de etapa.

### Verificações
- Testes de lógica ampliados para endereços múltiplos, persistência de perfil, renderização das telas e temporizador.
- Sintaxe de todos os módulos JavaScript verificada.


## Versão 1.2.0 — Fast-food visual refresh

### Identidade visual
- Redirecionamento visual para um produto de delivery fast-food, menos sofisticado e mais direto/comercial.
- Nova paleta: vermelho tomate, amarelo de destaque, fundos neutros e texto escuro.
- Tipografia Inter para leitura e Barlow Condensed para títulos e chamadas.
- Cards de produtos e checkout com hierarquia mais clara, fotografia em destaque e menos efeitos decorativos.
- Bordas mais firmes, cantos menos arredondados e sombras reduzidas.
- Substituição de emojis em áreas principais por ícones SVG locais e consistentes.
- Ajustes de responsividade e respeito à preferência por movimento reduzido.

### Arquitetura
- A lógica dos Models e ViewModels foi preservada; alterações concentradas nas Views, CSS e conjunto de ícones.
- Novo arquivo `src/utils/icons.js` para centralizar ícones vetoriais.
- Nova camada `css/brand-refresh.css` para isolar o redesign sem apagar os estilos-base.

### Verificações
- Sintaxe dos módulos JavaScript validada.
- Testes automatizados de lógica executados com sucesso.

## Versão 1.3.0 — usabilidade e acompanhamento de pedidos

### Rastreamento de entrega
- Substituído o mapa abstrato por uma malha urbana ilustrativa com quadras, ruas horizontais/verticais e um percurso ortogonal com curvas nos cruzamentos.
- O marcador do entregador é calculado por distância ao longo dos segmentos do percurso; ele permanece sobre a rota e muda de direção nos cruzamentos, sem atravessar a tela em linha reta.
- O mapa continua sendo uma simulação local: não utiliza GPS, geocodificação ou rotas reais.

### Carrinho
- A View do carrinho agora atualiza quantidade e valores diretamente no DOM quando os produtos permanecem os mesmos.
- Alterar unidades não substitui o drawer inteiro, evitando piscadas, perda de rolagem e interrupções desnecessárias.
- Mudanças estruturais (adicionar/remover um produto diferente ou esvaziar o carrinho) continuam atualizando a estrutura do painel.

### Histórico de pedidos
- Adicionados filtros de situação: Todos, Em andamento e Concluídos.
- Adicionados filtros de período: últimos 7, 14, 30 e 90 dias, além de Todo o histórico.
- Pedidos são ordenados dos mais recentes para os mais antigos.
- A tela diferencia ausência total de pedidos de uma busca sem resultados dentro dos filtros.
- O temporizador atualiza apenas os elementos variáveis dos cards já renderizados, evitando reconstruir a página a cada tick.

### Alinhamento e interface
- Alinhados o texto da contagem de produtos, os filtros e os controles de ordenação com o eixo interno do banner de categoria.
- Criado `css/usability-fixes.css` para isolar os refinamentos de usabilidade e responsividade.

### Verificações
- Testes de filtros por período e situação, geometria da rota, renderização do histórico, carrinho e demais regras existentes aprovados com `npm test`.
- Sintaxe dos módulos JavaScript verificada.


## Versão 1.4.0 — rota linear e histórico compacto

### Rastreamento
- Simplificado o trajeto ilustrativo para uma única avenida horizontal entre loja e destino.
- O entregador é interpolado apenas no eixo horizontal, sem mudanças de ângulo ou segmentos ortogonais; permanece sobre a linha durante todo o deslocamento.
- A ViewModel atualiza o relógio demonstrativo a cada 100 ms. O marcador, a barra geral do pedido e a barra de andamento recebem transições curtas e lineares.
- O entregador permanece visível no destino quando o pedido é concluído.

### Histórico de pedidos
- O pedido mais recente do usuário permanece em cartão detalhado.
- Pedidos anteriores passam a ser apresentados em linhas compactas com situação, data, modalidade, itens resumidos e valor total.
- Cada linha usa `details/summary` para expandir informações de itens, endereço ou retirada, forma de pagamento e resumo dos valores.
- A situação dos pedidos anteriores continua sendo atualizada sem reconstruir toda a lista.

### Arquitetura e qualidade
- `src/utils/route.js` centraliza a geometria da rota linear.
- `PedidoView` continua responsável apenas pela representação visual; a simulação temporal permanece em `PedidoViewModel`.
- Acrescentados testes para interpolação horizontal e hierarquia entre pedido atual e histórico compacto.
