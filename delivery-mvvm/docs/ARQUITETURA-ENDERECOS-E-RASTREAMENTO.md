# Endereços salvos e rastreamento automático — FomeJá

## 1. Endereços do cliente

O perfil agora mantém uma coleção `enderecos` e o identificador `enderecoPadraoId`. O campo legado `endereco` continua sendo atualizado como uma cópia do endereço padrão, para facilitar a compatibilidade com os pedidos existentes.

- `AuthViewModel.getAddresses()` consulta os endereços salvos.
- `AuthViewModel.getDefaultAddress()` retorna o endereço padrão.
- `AuthViewModel.addAddress()` cadastra outro endereço.
- `AuthViewModel.setDefaultAddress()` troca o endereço padrão.
- `AuthViewModel.removeAddress()` remove um endereço e escolhe outro padrão, se existir.
- `UsuarioView` apresenta o catálogo de endereços, permite definir o padrão e remover locais.
- `AddressView` seleciona o endereço padrão automaticamente, aceita outro endereço salvo ou permite cadastrar um novo durante o checkout.

Ao cadastrar um endereço no checkout, o usuário pode optar por salvá-lo no perfil e também pode marcá-lo como padrão. Se não salvar, o endereço será usado apenas naquele pedido.

## 2. Rastreamento acelerado

O `PedidoViewModel` grava no pedido:

- `simulacaoInicioEm`: instante em que a simulação começa.
- `simulacaoDuracaoMs`: duração real da simulação (15 segundos para entrega e 12 segundos para retirada por padrão).
- `simulacaoMinutosTotal`: minutos representados pelo relógio visual (35 para entrega e 20 para retirada).

Um temporizador do ViewModel atualiza as etapas de acordo com o tempo decorrido. O cálculo usa o relógio do sistema, então a simulação continua corretamente após recarregar a página ou voltar à aplicação.

Etapas da entrega:

1. Pedido confirmado.
2. Em preparo.
3. Saiu para entrega.
4. Entregue.

Etapas da retirada:

1. Pedido confirmado.
2. Em preparo.
3. Pronto para retirada.
4. Retirado.

`PedidoViewModel.obterProgresso()` fornece o progresso percentual, minutos simulados restantes e posição do entregador. A `PedidoView` apenas apresenta esses valores.

## 3. Notificação global

O `DeliveryApp` observa o `PedidoViewModel`. Quando identifica a transição de um pedido de entrega para o estado final, apresenta uma notificação global no `toast-root`, elemento que permanece no shell principal e não depende da tela “Meus pedidos”.

O identificador do último estado observado evita notificar novamente pedidos que já estavam concluídos quando a aplicação foi aberta.

## 4. Limitações didáticas

- A localização do entregador é uma animação ilustrativa, não GPS.
- A duração acelerada existe para demonstrações em sala de aula.
- Endereços e pedidos ficam no `localStorage` do navegador e não são sincronizados entre dispositivos.
- O projeto continua sem backend e sem banco de dados remoto.
