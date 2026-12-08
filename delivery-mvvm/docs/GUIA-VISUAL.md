# Guia visual — FomeJá 1.2.0

## Direção

**Delivery fast-food contemporâneo:** rápido, acessível, apetitoso e comercial. A interface deve lembrar um aplicativo de pedido de comida do dia a dia, não um restaurante fine dining nem um dashboard corporativo.

## Princípios

- A comida é o principal elemento visual: priorizar imagens de produtos grandes e bem recortadas.
- O preço e a ação de adicionar ao carrinho precisam ser encontrados rapidamente.
- Usar vermelho para ação principal e amarelo para ofertas e chamadas pontuais.
- Manter grandes áreas neutras para leitura e descanso visual.
- Evitar gradientes decorativos, glassmorphism, sombras exageradas e excesso de cartões arredondados.
- Usar ícones SVG vetoriais de traço uniforme; emojis não devem substituir ícones funcionais.
- Preservar alvos de toque confortáveis, estados de foco, feedback e responsividade.

## Paleta

| Token | Cor | Uso |
|---|---|---|
| `--primary` | `#E8462B` | Ações principais, preço promocional e seleção ativa |
| `--primary-dark` | `#C93620` | Hover/ênfase da ação principal |
| `--yellow` | `#FFD24A` | Ofertas, chamadas e destaques pontuais |
| `--bg` | `#F5F4F0` | Fundo geral |
| `--surface` | `#FFFFFF` | Cards e superfícies |
| `--text` | `#252321` | Texto principal |
| `--muted` | `#6D6964` | Texto auxiliar |
| `--green` | `#27845C` | Confirmações e estados positivos |

## Tipografia

- **Inter:** corpo, formulários, descrições, preços e navegação.
- **Barlow Condensed:** títulos, chamadas promocionais e hierarquia de seção.
- As fontes externas têm fallbacks de sistema para manter o conteúdo legível caso não carreguem.

## Componentes

- **Product card:** imagem no topo, nome e avaliação logo abaixo, preço em destaque e botão de adição no mesmo eixo visual.
- **Promo banner:** bloco de cor sólida, chamada curta, CTA claro e foto retangular do produto.
- **Category tile:** superfície branca, ícone vetorial em bloco de cor suave e rótulo direto.
- **Checkout:** cartões de escolha simples e resumo do pedido visível; total e ação de continuar precisam ter prioridade.
- **Navigation:** ícones de uma mesma família, estado ativo facilmente reconhecível e nomes explícitos.

## Movimento

Usar microinterações curtas apenas quando ajudam a compreender uma ação: hover discreto, confirmação de item adicionado, abertura do carrinho e progresso do pedido. Respeitar `prefers-reduced-motion`.

## Arquivos

- `css/style.css`: estilos-base e componentes originais.
- `css/brand-refresh.css`: camada de identidade visual FomeJá 1.2.0.
- `src/utils/icons.js`: ícones SVG locais utilizados pelas Views.

A camada visual não deve conter regras de negócio nem acessar Models ou ViewModels. Alterações de layout ficam nas Views/CSS; mudanças de comportamento devem continuar nas camadas próprias da arquitetura MVVM.
