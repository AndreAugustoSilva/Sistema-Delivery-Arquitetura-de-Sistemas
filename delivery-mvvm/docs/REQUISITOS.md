# Requisitos do sistema — FomeJá

## 1. Objetivo

Construir um protótipo de delivery para demonstrar o padrão arquitetural MVVM usando HTML, CSS e JavaScript puro. O produto será executado localmente no navegador, sem backend e sem banco de dados remoto.

## 2. Perfis e atores

- **Cliente:** usuário que acessa o catálogo, monta o carrinho, escolhe entrega ou retirada e acompanha pedidos simulados.
- **Equipe de desenvolvimento:** mantém os dados estáticos, implementa e testa a demonstração.

Não existe painel administrativo nem integração com restaurante real nesta versão.

## 3. Requisitos funcionais

| ID | Requisito | Critério de aceite |
|---|---|---|
| RF01 | Login demonstrativo | O usuário entra com a conta padrão ou uma conta cadastrada localmente. |
| RF02 | Cadastro | O formulário valida nome, e-mail, senha e aviso de demonstração. |
| RF03 | Página inicial | A página exibe banners horizontais e seções do catálogo. |
| RF04 | Categorias | O usuário navega entre Salgados, Doces e Bebidas. |
| RF05 | Busca | O catálogo pode ser filtrado pelo nome, descrição e subcategoria. |
| RF06 | Filtros | O catálogo oferece filtros de oferta e avaliação, subcategoria e ordenação. |
| RF07 | Detalhe do produto | A tela mostra imagem, descrição, preço, quantidade e avaliações fictícias. |
| RF08 | Carrinho | O usuário adiciona, remove e altera a quantidade de itens. |
| RF09 | Cupom | O usuário pode aplicar os cupons demonstrativos divulgados na interface. |
| RF10 | Modalidade | O usuário escolhe entrega ou retirada no local. |
| RF11 | Endereços | O perfil permite salvar vários endereços e definir um padrão; no checkout, o cliente escolhe um salvo ou cadastra outro. |
| RF12 | Pagamento | O usuário escolhe Pix ou cartão demonstrativo. Nenhuma transação real ocorre. |
| RF13 | Confirmação | O sistema gera um identificador e resumo local do pedido. |
| RF14 | Meus pedidos | O cliente visualiza histórico, modalidade, total, endereço usado e etapas. |
| RF15 | Acompanhamento automático | O status, o contador acelerado e a animação ilustrativa do entregador avançam automaticamente. |
| RF16 | Perfil | O cliente pode atualizar nome e telefone, gerenciar endereços salvos e definir o endereço padrão. |
| RF17 | Configurações | O cliente pode alternar tema, alto contraste e preferência de notificações. |
| RF18 | Logout | O usuário encerra a sessão local e retorna à tela de login. |
| RF19 | Notificação global | Ao concluir uma entrega, o sistema apresenta uma notificação mesmo que o cliente esteja em outra tela. |

## 4. Requisitos não funcionais

- **RNF01 — Arquitetura:** separar Model, ViewModel e View.
- **RNF02 — Tecnologia:** usar HTML5, CSS3 e JavaScript ES Modules, sem framework de interface.
- **RNF03 — Responsividade:** permitir uso em telas grandes, tablets e celulares.
- **RNF04 — Usabilidade:** aplicar as dez heurísticas de Nielsen como referência de interface.
- **RNF05 — Acessibilidade:** usar rótulos, foco visível, botões com nomes acessíveis e suporte a movimento reduzido.
- **RNF06 — Persistência:** manter somente dados demonstrativos no armazenamento local do navegador.
- **RNF07 — Segurança:** informar claramente que não se trata de autenticação ou pagamento real.
- **RNF08 — Manutenibilidade:** manter arquivos pequenos, nomes claros e responsabilidades explícitas.

## 5. Fora do escopo

- API ou backend.
- Banco de dados remoto.
- Login seguro, recuperação de senha ou verificação de e-mail.
- Pagamento, Pix, cartão ou estorno real.
- Geolocalização, mapa ou rastreamento GPS.
- Integração com restaurantes, entregadores ou notificações externas.
- Avaliações enviadas por usuários reais.

## 6. Regras de negócio demonstrativas

- Taxa de entrega ilustrativa: R$ 6,90.
- Retirada no local: taxa R$ 0,00.
- Cupom `FOME10`: 10% de desconto, limitado a R$ 15,00.
- Cupom `BEMVINDO5`: R$ 5,00 de desconto.
- Cupom `DOCE15`: 15% de desconto, limitado a R$ 12,00.
- O desconto nunca pode deixar o valor dos produtos negativo.
- Status de entrega: Pedido confirmado → Em preparo → Saiu para entrega → Entregue.
- Status de retirada: Pedido confirmado → Em preparo → Pronto para retirada → Retirado.
- O relógio representa 35 minutos em 15 segundos reais na entrega e 20 minutos em 12 segundos reais na retirada (configuração demonstrativa).
- A animação do entregador é ilustrativa e não utiliza GPS.
