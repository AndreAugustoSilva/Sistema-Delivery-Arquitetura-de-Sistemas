# Trabalho em equipe — três integrantes

## 1. Regra principal

O repositório GitHub é a fonte oficial do código. Os chats de IA podem ajudar a implementar e revisar módulos, mas não compartilham automaticamente o contexto entre si. Antes de pedir código a qualquer IA, forneça este documento e `ARCHITECTURE.md`.

## 2. Divisão sugerida

| Integrante | Foco principal | Arquivos principais |
|---|---|---|
| 1 | Catálogo e navegação | `CardapioViewModel.js`, `HomeView.js`, `CategoryView.js`, `ProductView.js` |
| 2 | Carrinho e cupons | `Carrinho.js`, `CarrinhoViewModel.js`, `CartDrawerView.js` |
| 3 | Checkout e pedidos | `Pedido.js`, `PedidoViewModel.js`, `CheckoutView.js`, `PedidoView.js`, `ConfirmationView.js` |

Autenticação, perfil, configurações, estilos e integração devem ser revisados em conjunto ou atribuídos explicitamente no quadro de tarefas.

## 3. Git: fluxo recomendado

Cada pessoa trabalha numa branch própria/por funcionalidade, sem editar diretamente `main`.

```bash
git switch main
git pull origin main
git switch -c feature/nome-da-funcionalidade
# editar e testar os arquivos

git add .
git commit -m "feat: descrever a funcionalidade"
git push -u origin feature/nome-da-funcionalidade
```

Depois, abrir um Pull Request no GitHub, pedir revisão de outro integrante e integrar na `main` somente depois de testar.

## 4. Convenção de commits

- `feat:` nova funcionalidade.
- `fix:` correção de erro.
- `refactor:` reorganização sem mudar o comportamento esperado.
- `docs:` documentação.
- `style:` ajustes de CSS/formatacão sem mudança de lógica.
- `test:` criação ou ajuste de testes/roteiros de validação.

## 5. Evitar conflitos

- Não deixar duas pessoas alterarem o mesmo arquivo ao mesmo tempo sem combinar.
- Definir contratos de métodos e dados antes do desenvolvimento paralelo.
- Avisar o grupo quando uma assinatura de método ou formato de objeto mudar.
- Fazer `git pull` antes de começar e resolver conflitos com o grupo, não escolhendo versões às cegas.
- Uma pessoa atua como integradora, mas todos revisam os Pull Requests.

## 6. Checklist de revisão de Pull Request

- [ ] A funcionalidade atende ao requisito combinado?
- [ ] A View não contém regra de negócio?
- [ ] A ViewModel não manipula diretamente o DOM?
- [ ] O Model não depende de HTML ou CSS?
- [ ] Os nomes e formatos dos dados seguem `ARCHITECTURE.md`?
- [ ] O fluxo continua funcionando após a integração?
- [ ] O README/documentação foi atualizado quando necessário?
