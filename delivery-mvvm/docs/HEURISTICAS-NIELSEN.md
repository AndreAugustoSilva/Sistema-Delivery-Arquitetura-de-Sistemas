# Heurísticas de usabilidade de Nielsen no FomeJá

As dez heurísticas de Jakob Nielsen foram usadas como princípios de avaliação e orientação do front-end. Elas não significam que a interface esteja formalmente certificada; são critérios para revisar e melhorar a experiência.

| Heurística | Como aparece no protótipo |
|---|---|
| 1. Visibilidade do status do sistema | Badge de quantidade do carrinho, mensagens de confirmação, status do pedido e etapas de progresso. |
| 2. Correspondência entre o sistema e o mundo real | Termos familiares como cardápio, carrinho, entrega, retirada, cupom e avaliação; ícones e categorias de alimentos. |
| 3. Controle e liberdade do usuário | Voltar entre etapas, fechar o carrinho, remover itens, alterar quantidades e sair da conta. |
| 4. Consistência e padrões | Botões, cores, cartões, rótulos, filtros e estados seguem padrões visuais repetidos. |
| 5. Prevenção de erros | Campos obrigatórios, validação de e-mail/senha/endereço, limite de quantidade e aviso de pagamento demonstrativo. |
| 6. Reconhecimento em vez de memorização | Categorias visíveis, nomes e imagens dos produtos, cupons de exemplo e resumo do pedido durante o checkout. |
| 7. Flexibilidade e eficiência de uso | Busca, filtros rápidos, ordenação, atalhos de adicionar ao carrinho e acesso direto a Meus pedidos. |
| 8. Estética e design minimalista | Hierarquia visual, conteúdo agrupado, espaços em branco e foco em informações relevantes para cada etapa. |
| 9. Ajudar a reconhecer, diagnosticar e recuperar erros | Mensagens junto ao formulário, cupom inválido explicado e estado vazio com ação para voltar ao cardápio. |
| 10. Ajuda e documentação | Textos curtos de orientação, acesso demonstrativo visível e avisos claros sobre simulações e limitações. |

## Acessibilidade complementar

- Rótulos próximos aos campos e nomes acessíveis em botões com ícones.
- Foco visível para navegação por teclado.
- Uso de `aria-label`, `aria-live` e estrutura semântica em pontos relevantes.
- Contraste alto opcional e tema escuro.
- Preferência `prefers-reduced-motion` respeitada no CSS.
- Mensagens de erro sem depender somente de cor.

## Roteiro breve de avaliação com usuários

1. Peça a alguém para entrar com a conta demonstrativa.
2. Peça para encontrar uma pizza, abrir seus detalhes e ler uma avaliação.
3. Peça para adicionar dois itens ao carrinho e remover um.
4. Peça para aplicar o cupom `FOME10`.
5. Peça para simular retirada no local e pagamento Pix.
6. Peça para localizar o pedido e avançar uma etapa do acompanhamento.

Observe onde a pessoa hesita, interpreta um rótulo de maneira diferente ou não encontra uma ação. Registre a dificuldade e priorize a correção.


## Aplicação visual na versão 1.2.0

O redesign fast-food reforça as heurísticas sem tentar transformar a interface em uma experiência de restaurante sofisticado:

1. **Visibilidade do status do sistema:** o carrinho mostra a quantidade de itens; o checkout indica as etapas; pedidos exibem contador e progresso.
2. **Correspondência com o mundo real:** nomes cotidianos, fotos de comida, preços em reais, categorias familiares e opções diretas de entrega/retirada.
3. **Controle e liberdade:** voltar entre etapas, editar quantidades, remover itens, trocar endereços e fechar o carrinho.
4. **Consistência e padrões:** ícones SVG de mesma família visual, botões com comportamento previsível, escalas tipográficas e cores de ação consistentes.
5. **Prevenção de erros:** validação de formulários, estados vazios, confirmação antes do pagamento simulado e instrução para não inserir dados bancários reais.
6. **Reconhecimento em vez de memorização:** fotografias, categorias visíveis, rótulos explícitos e resumo do pedido durante o checkout.
7. **Flexibilidade e eficiência:** busca, filtros, ordenação, adição rápida e endereços salvos.
8. **Estética e design minimalista:** remover gradientes decorativos, sombras fortes e emojis usados como ícones; dar prioridade à comida, ao preço e à ação principal.
9. **Ajudar a reconhecer e corrigir erros:** mensagens próximas aos formulários e indicação do que precisa ser preenchido.
10. **Ajuda e documentação:** textos curtos de orientação e documentação acadêmica sobre o funcionamento demonstrativo.

A direção visual usa uma paleta direta de vermelho tomate, amarelo e fundos neutros, tipografia condensada para chamadas e tipografia sem serifa para leitura. O objetivo é comunicar agilidade, apetite e oferta, mantendo legibilidade e acessibilidade.

## Melhorias de usabilidade na versão 1.3.0

- **Visibilidade do status do sistema:** o histórico apresenta situação, progresso, previsão e trajeto do pedido; filtros deixam visível a quantidade de pedidos em cada situação.
- **Controle e liberdade do usuário:** a pessoa pode alternar entre todos, em andamento e concluídos, além de escolher um intervalo de histórico sem perder os pedidos armazenados.
- **Consistência e padrões:** os filtros e seus estados selecionados seguem os mesmos padrões visuais do catálogo.
- **Prevenção de erros e estabilidade:** alterações de quantidade no carrinho não substituem o painel inteiro, preservando contexto, foco e rolagem.
- **Reconhecimento em vez de memorização:** o mapa identifica visualmente loja, trajeto e destino, enquanto os filtros usam intervalos escritos em linguagem direta.
- **Correspondência com o mundo real:** a rota ilustrativa segue uma malha de ruas com curvas em cruzamentos, em vez de deslocar o entregador em uma linha arbitrária.

> O mapa de rota é uma simulação de interface e não representa ruas reais, GPS ou navegação.


## Melhorias de usabilidade na versão 1.4.0

- **Visibilidade do status do sistema:** o marcador de entrega e as barras de andamento são atualizados em pequenos intervalos, com transições lineares curtas.
- **Correspondência com o mundo real:** o entregador acompanha uma única avenida reta, permanecendo sobre a linha ilustrada entre a loja e o destino. A interface deixa claro que se trata de uma simulação.
- **Estética e design minimalista:** o pedido mais recente mantém o nível de detalhe necessário ao acompanhamento; compras anteriores são resumidas para reduzir a altura e a densidade da página.
- **Reconhecimento em vez de memorização:** cada pedido anterior mostra situação, data, modalidade, resumo dos itens e valor antes de ser expandido.
- **Controle e liberdade:** cada compra anterior pode ser expandida ou recolhida pelo próprio usuário para consultar dados adicionais, usando o comportamento nativo de `details/summary`.
