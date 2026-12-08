import assert from 'node:assert/strict';
import { produtos } from '../src/data/produtos.js';
import Carrinho from '../src/models/Carrinho.js';
import CardapioViewModel from '../src/viewmodels/CardapioViewModel.js';
import CarrinhoViewModel from '../src/viewmodels/CarrinhoViewModel.js';
import AuthViewModel from '../src/viewmodels/AuthViewModel.js';
import PedidoViewModel, { getOrderTrackingState } from '../src/viewmodels/PedidoViewModel.js';
import { AddressView } from '../src/views/CheckoutView.js';
import UsuarioView from '../src/views/UsuarioView.js';
import PedidoView from '../src/views/PedidoView.js';
import CartDrawerView from '../src/views/CartDrawerView.js';
import CategoryView from '../src/views/CategoryView.js';
import { DELIVERY_ROUTE_POINTS, getRoutePosition } from '../src/utils/route.js';

// Mock simples do localStorage para os testes Node.js.
const memory = new Map();
globalThis.localStorage = {
  getItem(key) { return memory.has(key) ? memory.get(key) : null; },
  setItem(key, value) { memory.set(key, String(value)); },
  removeItem(key) { memory.delete(key); }
};

assert.equal(produtos.length, 24, 'O catálogo 1.7.0 deve conter 24 produtos demonstrativos.');
assert.ok(produtos.every((produto) => produto.preco > 0), 'Todos os produtos devem ter preço positivo.');
assert.equal(new Set(produtos.map((produto) => produto.id)).size, produtos.length, 'Cada produto deve ter um identificador único.');
assert.equal(produtos.filter((produto) => produto.categoria === 'Salgados').length, 10, 'O catálogo deve conter 10 opções salgadas.');
assert.equal(produtos.filter((produto) => produto.categoria === 'Doces').length, 7, 'O catálogo deve conter 7 opções doces.');
assert.equal(produtos.filter((produto) => produto.categoria === 'Bebidas').length, 7, 'O catálogo deve conter 7 bebidas.');
assert.ok(produtos.every((produto) => produto.nome && produto.descricao && produto.subcategoria && produto.imagem), 'Todos os produtos precisam dos dados de apresentação.');

const catalogoVM = new CardapioViewModel(produtos);
assert.ok(catalogoVM.obterProdutos({ categoria: 'Doces' }).every((p) => p.categoria === 'Doces'));
assert.ok(catalogoVM.obterProdutos({ busca: 'pizza', categoria: 'Todas' }).length >= 1);
assert.ok(catalogoVM.obterProdutos({ busca: 'hot dog', categoria: 'Todas' }).some((p) => p.id === 'p13'));
assert.ok(catalogoVM.obterSubcategorias('Bebidas').includes('Chás gelados'));
assert.ok(catalogoVM.obterSubcategorias('Doces').includes('Donuts'));
assert.equal(catalogoVM.obterSecoesInicio().find((section) => section.titulo === 'Pastéis e salgados').produtos.length, 10, 'A seção inicial de salgados deve exibir todos os itens salgados, inclusive as novas subcategorias.');
assert.equal(catalogoVM.obterSecoesInicio().find((section) => section.titulo === 'Doces').produtos.length, 7);
assert.equal(catalogoVM.obterSecoesInicio().find((section) => section.titulo === 'Bebidas').produtos.length, 7);
assert.ok(catalogoVM.obterProdutos({ categoria: 'Salgados', subcategoria: 'Sanduíches' }).length >= 2);
assert.ok(catalogoVM.obterProdutos({ filtro: 'ofertas', categoria: 'Todas' }).every((p) => p.possuiDesconto()));

const cartModel = new Carrinho();
cartModel.adicionar(produtos[0], 2);
assert.equal(cartModel.quantidadeTotal(), 2);
assert.equal(cartModel.subtotal(), produtos[0].preco * 2);
cartModel.definirQuantidade(produtos[0].id, 1);
assert.equal(cartModel.quantidadeTotal(), 1);

const cartVM = new CarrinhoViewModel();
cartVM.adicionar(produtos[0], 2);
const coupon = cartVM.aplicarCupom('FOME10');
assert.equal(coupon.ok, true);
assert.ok(cartVM.state.desconto > 0);
assert.equal(cartVM.aplicarCupom('CODIGO-INVALIDO').ok, false);
const cartDrawer = new CartDrawerView({ cartViewModel: cartVM, onClose() {} });
const cartDrawerHtml = cartDrawer.render();
assert.ok(cartDrawerHtml.includes('data-cart-item-id'), 'O carrinho deve identificar os itens para atualizar quantidades sem reconstruir o drawer.');
assert.ok(cartDrawerHtml.includes('data-item-quantity'), 'A View deve expor o nó de quantidade para atualização incremental.');
assert.ok(cartDrawerHtml.includes('data-cart-total'), 'A View deve expor o total para atualização incremental.');
const categoryScreen = new CategoryView({ catalogViewModel: catalogoVM, cartViewModel: cartVM, category: 'Salgados' });
const categoryHtml = categoryScreen.render();
assert.ok(categoryHtml.includes('page-content category-page'), 'A página de categoria deve aplicar o contêiner de alinhamento.');
assert.ok(categoryHtml.includes('catalog-toolbar'), 'A página de categoria deve manter a barra de contagem e ordenação.');

const authVM = new AuthViewModel();
const login = await authVM.login('cliente@fomeja.com', 'fome123');
assert.equal(login.ok, true);
assert.equal(authVM.getAddresses().length, 0);
const homeAddress = authVM.addAddress({ apelido: 'Casa', rua: 'Rua das Flores, 10', bairro: 'Centro', cidade: 'Jaraguá do Sul', cep: '89250-000' }, { setDefault: true });
const workAddress = authVM.addAddress({ apelido: 'Trabalho', rua: 'Rua Industrial, 20', bairro: 'Vila Nova', cidade: 'Jaraguá do Sul', cep: '89259-000' });
assert.equal(authVM.getAddresses().length, 2);
assert.equal(authVM.getDefaultAddress().id, homeAddress.id);
assert.equal(authVM.setDefaultAddress(workAddress.id), true);
assert.equal(authVM.getDefaultAddress().id, workAddress.id);
assert.equal(authVM.removeAddress(workAddress.id), true);
assert.equal(authVM.getDefaultAddress().id, homeAddress.id, 'Ao remover o padrão, outro endereço deve assumir como padrão.');
authVM.logout();
const relogin = await authVM.login('cliente@fomeja.com', 'fome123');
assert.equal(relogin.ok, true);
assert.equal(authVM.getAddresses().length, 1, 'Endereços do perfil demo devem continuar salvos após logout e login.');
assert.equal(authVM.getDefaultAddress().rua, homeAddress.rua);

const ordersVM = new PedidoViewModel(cartVM, authVM);
ordersVM.definirModalidade('entrega');
ordersVM.definirEndereco(homeAddress);
const created = ordersVM.criarPedido({ pagamento: 'pix' });
assert.equal(created.ok, true);
assert.equal(created.pedido.modalidade, 'entrega');
assert.equal(created.pedido.endereco.id, homeAddress.id);
assert.equal(created.pedido.simulacaoDuracaoMs, 15000);
assert.equal(ordersVM.state.endereco, null, 'O próximo checkout deve iniciar sem endereço temporário herdado do pedido anterior.');
assert.equal(cartVM.state.quantidade, 0, 'O carrinho deve ser limpo após a criação do pedido.');

const addressScreen = new AddressView({ authViewModel: authVM, pedidoViewModel: ordersVM });
const addressHtml = addressScreen.render();
assert.ok(addressHtml.includes('Endereços salvos'), 'O checkout deve listar endereços salvos.');
assert.ok(addressHtml.includes('Usar este endereço'), 'O checkout deve permitir selecionar o endereço salvo.');
const newAddressScreen = new AddressView({ authViewModel: authVM, pedidoViewModel: ordersVM });
newAddressScreen.newAddressMode = true;
assert.ok(newAddressScreen.render().includes('field-label__heading'), 'O rótulo de Complemento no checkout deve manter (opcional) na mesma linha.')
const profileScreen = new UsuarioView({ authViewModel: authVM, pedidoViewModel: ordersVM });
const profileHtml = profileScreen.render();
assert.ok(profileHtml.includes('Meus endereços'), 'O perfil deve exibir a área de endereços.');
assert.ok(profileHtml.includes('class=\"account-layout\"'), 'O perfil deve agrupar a coluna principal e o formulário lateral em um layout de duas colunas.');
assert.ok(profileHtml.includes('class=\"account-main-column\"'), 'Dados pessoais e endereços devem permanecer na coluna principal.');
assert.ok(profileHtml.includes('class=\"account-sidebar\"'), 'O formulário para adicionar endereço deve ficar na coluna lateral.');
assert.ok(profileHtml.includes('class=\"address-book-panel\"'), 'Os endereços salvos devem ficar agrupados em um painel de fundo.');
assert.ok(profileHtml.includes('data-form=\"profile\"'), 'O formulário de dados pessoais deve manter seu identificador de evento.');
assert.ok(profileHtml.includes('data-form=\"profile-address\"'), 'O formulário lateral deve manter seu identificador de evento.');
assert.ok(profileHtml.includes('class=\"saved-address-grid\"'), 'O painel deve apresentar os endereços salvos em uma grade.');
const profileAlignmentCss = await (await import('node:fs/promises')).readFile(new URL('../css/usability-fixes.css', import.meta.url), 'utf8');
assert.match(profileAlignmentCss, /\.account-page\s*\{[^}]*max-width:\s*1240px/s, 'A página de perfil deve usar um contêiner centralizado e mais amplo.');
assert.match(profileAlignmentCss, /\.account-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) minmax\(330px, 390px\)/s, 'O perfil deve ter uma coluna principal e uma coluna lateral para o formulário.');
assert.match(profileAlignmentCss, /\.account-sidebar\s*\{[^}]*position:\s*sticky/s, 'O formulário de endereço deve acompanhar a rolagem em telas grandes.');
assert.match(profileAlignmentCss, /\.address-book-panel\s*\{[^}]*background:\s*var\(--surface-soft\)/s, 'A área de endereços deve ter um painel de fundo.');
assert.match(profileAlignmentCss, /\.address-book-panel \.saved-address-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s, 'Os endereços devem aparecer lado a lado em duas colunas no desktop.');
assert.ok((profileHtml.match(/field-label__heading/g) || []).length >= 3, 'Telefone, Complemento e Quem recebe? devem manter (opcional) ao lado do rótulo.');

function assertTwoColumnFieldsHaveUniformHeadings(markup, context) {
  const grids = [...markup.matchAll(/<div class="form-grid-two">([\s\S]*?)<\/div>/g)];
  assert.ok(grids.length > 0, `${context}: deve existir ao menos uma grade de formulário em duas colunas.`);
  for (const [index, match] of grids.entries()) {
    const labels = (match[1].match(/<label class="field-label">/g) || []).length;
    const headings = (match[1].match(/class="field-label__heading"/g) || []).length;
    assert.equal(headings, labels, `${context}: todos os campos da linha ${index + 1} precisam reservar a mesma linha de título.`);
  }
}

assertTwoColumnFieldsHaveUniformHeadings(profileHtml, 'Perfil');
assertTwoColumnFieldsHaveUniformHeadings(newAddressScreen.render(), 'Checkout');


const startedAt = Date.parse(created.pedido.simulacaoInicioEm);
ordersVM.atualizarSimulacoes(startedAt + 4_000);
assert.equal(ordersVM.obterPedido(created.pedido.id).statusIndex, 1, 'Após o início do preparo, o pedido deve avançar automaticamente.');
ordersVM.atualizarSimulacoes(startedAt + 10_000);
assert.equal(ordersVM.obterPedido(created.pedido.id).statusIndex, 2, 'Na segunda parte da simulação, o pedido deve sair para entrega.');
const progress = ordersVM.obterProgresso(ordersVM.obterPedido(created.pedido.id), startedAt + 10_000);
assert.ok(progress.progressoPercentual > 50);
assert.ok(progress.minutosRestantes < 35);
ordersVM.atualizarSimulacoes(startedAt + 15_000);
assert.equal(ordersVM.obterPedido(created.pedido.id).statusIndex, 3);
assert.equal(ordersVM.obterProgresso(ordersVM.obterPedido(created.pedido.id), startedAt + 15_000).concluido, true);
const ordersScreen = new PedidoView({ pedidoViewModel: ordersVM, authViewModel: authVM });
const ordersHtml = ordersScreen.render();
assert.ok(ordersHtml.includes('Acompanhamento automático ativado'));
assert.ok(ordersHtml.includes('Entrega concluída!'));
assert.ok(ordersHtml.includes('data-route-courier'), 'A tela deve renderizar o marcador do entregador no SVG do trajeto.');
assert.ok(ordersHtml.includes('M 42 116 L 278 116'), 'A rota deve ser uma linha horizontal contínua.');
assert.ok(ordersHtml.includes('data-status-filter="em-andamento"'), 'O histórico deve permitir filtrar pedidos em andamento.');
assert.ok(ordersHtml.includes('data-field="order-period"'), 'O histórico deve permitir filtrar por período.');
assert.equal(ordersVM.obterPedidosDoUsuario(authVM.state.currentUser.id, { status: 'concluidos', periodo: 'todos' }).length, 1, 'O filtro de concluídos deve retornar o pedido entregue.');
assert.equal(ordersVM.obterPedidosDoUsuario(authVM.state.currentUser.id, { status: 'em-andamento', periodo: 'todos' }).length, 0, 'O filtro de em andamento não deve retornar pedidos concluídos.');
assert.equal(ordersVM.obterPedidosDoUsuario(authVM.state.currentUser.id, { periodo: '7', status: 'todos' }).length, 1, 'O filtro dos últimos sete dias deve incluir o pedido recente.');
const olderOrder = { ...created.pedido, id: 'FJOLD0001', criadoEm: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(), statusIndex: 3, concluidoEm: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString() };
ordersVM.setState({ pedidos: [...ordersVM.state.pedidos, olderOrder] });
const historyHtml = ordersScreen.render();
assert.ok(historyHtml.includes('order-history-item__details'), 'O histórico compacto deve oferecer informações adicionais ao expandir.');
assert.ok(historyHtml.includes('data-history-order-id="FJOLD0001"'), 'Pedidos anteriores devem ser apresentados em linhas expansíveis.');
assert.equal(ordersVM.obterPedidosDoUsuario(authVM.state.currentUser.id, { periodo: '30', status: 'todos' }).length, 1, 'O filtro de 30 dias deve excluir pedidos mais antigos.');
assert.equal(ordersVM.obterPedidosDoUsuario(authVM.state.currentUser.id, { periodo: '90', status: 'todos' }).length, 2, 'O filtro de 90 dias deve incluir um pedido concluído há 45 dias.');
assert.equal(ordersVM.obterPedidosDoUsuario(authVM.state.currentUser.id, { periodo: 'todos', status: 'concluidos' }).length, 2, 'O histórico concluído deve incluir ambos os pedidos finalizados.');
assert.deepEqual(getRoutePosition(0), { x: 42, y: 116, angle: 0, progress: 0 });
assert.deepEqual(getRoutePosition(0.5), { x: 160, y: 116, angle: 0, progress: 0.5 }, 'O marcador deve seguir uma interpolação horizontal e linear.');
const routeEnd = getRoutePosition(1);
assert.equal(routeEnd.x, 278, 'O motoboy deve terminar no ponto final do trajeto.');
assert.equal(routeEnd.y, 116, 'O ponto final do trajeto deve estar alinhado à rua de destino.');
assert.equal(DELIVERY_ROUTE_POINTS.length, 2, 'O trajeto simplificado deve usar somente origem e destino.');
assert.ok(DELIVERY_ROUTE_POINTS.every((point) => point[1] === 116), 'Todos os pontos da rota devem permanecer sobre a mesma avenida.');

// A linha do stepper, os marcadores e o status usam os mesmos limites de tempo.
const beforePreparing = getOrderTrackingState(0.2199, 'entrega');
assert.equal(beforePreparing.statusIndex, 0, 'Antes do limite de preparo, somente a confirmação pode estar alcançada.');
assert.ok(beforePreparing.timelinePercentual < 100 / 3, 'Antes de Em preparo, a linha não pode chegar ao centro desse marcador.');
const atPreparing = getOrderTrackingState(0.22, 'entrega');
assert.equal(atPreparing.statusIndex, 1);
assert.ok(Math.abs(atPreparing.timelinePercentual - 100 / 3) < 0.01, 'No início de Em preparo, a linha deve alcançar exatamente seu marcador.');
const duringPreparing = getOrderTrackingState(0.40, 'entrega');
assert.equal(duringPreparing.statusIndex, 1);
assert.ok(duringPreparing.timelinePercentual > 100 / 3 && duringPreparing.timelinePercentual < 200 / 3, 'Durante o preparo, a linha deve avançar entre Em preparo e Saiu para entrega.');
const beforeDelivery = getOrderTrackingState(0.6199, 'entrega');
assert.equal(beforeDelivery.statusIndex, 1, 'Saiu para entrega não deve ser marcado antes de sua transição.');
assert.ok(beforeDelivery.timelinePercentual < 200 / 3, 'Antes da saída, a linha não pode alcançar o marcador Saiu para entrega.');
const atDelivery = getOrderTrackingState(0.62, 'entrega');
assert.equal(atDelivery.statusIndex, 2);
assert.ok(Math.abs(atDelivery.timelinePercentual - 200 / 3) < 0.01, 'Ao sair para entrega, a linha deve alcançar exatamente o marcador correspondente.');
const nearDelivered = getOrderTrackingState(0.99, 'entrega');
assert.equal(nearDelivered.statusIndex, 2);
assert.ok(nearDelivered.timelinePercentual > 200 / 3 && nearDelivered.timelinePercentual < 100, 'Perto da entrega, Saiu para entrega já está alcançado e Entregue ainda está pendente.');
const delivered = getOrderTrackingState(1, 'entrega');
assert.equal(delivered.statusIndex, 3);
assert.equal(delivered.timelinePercentual, 100, 'No momento da entrega, a linha deve alcançar o último marcador.');
const pickupPreparing = getOrderTrackingState(0.25, 'retirada');
assert.ok(Math.abs(pickupPreparing.timelinePercentual - 100 / 3) < 0.01, 'A retirada deve alinhar seu próprio marco de preparo.');
const pickupReady = getOrderTrackingState(0.70, 'retirada');
assert.ok(Math.abs(pickupReady.timelinePercentual - 200 / 3) < 0.01, 'A retirada deve alinhar seu próprio marco de pronto para retirada.');
const legacyTracking = getOrderTrackingState(0.10, 'entrega', 2);
assert.equal(legacyTracking.statusIndex, 2, 'Um status já persistido não deve regredir ao migrar pedidos antigos.');
assert.ok(legacyTracking.timelinePercentual >= 200 / 3, 'O marcador persistido nunca pode ficar à frente da linha visual.');
assert.equal(legacyTracking.progress, 0.62, 'O progresso temporal exibido deve respeitar o limite mínimo de um status legado salvo.');

// A View recebe o mesmo percentual para as duas barras e só colore marcos alcançados.
const stageStart = Date.now();
const inPreparingOrder = {
  ...created.pedido,
  id: 'FJ-SYNC-PREPARO',
  statusIndex: 1,
  simulacaoInicioEm: new Date(stageStart - 6_000).toISOString(),
  simulacaoDuracaoMs: 15_000,
  criadoEm: new Date(stageStart - 6_000).toISOString()
};
ordersVM.setState({ pedidos: [inPreparingOrder], agora: stageStart });
const preparingMarkup = ordersScreen.render();
assert.match(preparingMarkup, /class="tracking-line"[^>]*aria-valuenow="[\d.]+"/);
assert.match(preparingMarkup, /class="tracking-step is-reached is-current" data-step-index="1" aria-current="step"/);
assert.match(preparingMarkup, /class="tracking-step\s+" data-step-index="2"/);
const preparingViewProgress = ordersVM.obterProgresso(inPreparingOrder, stageStart);
assert.ok(Math.abs(preparingViewProgress.progressoPercentual - 48.333) < 0.01, 'Durante o preparo, as barras devem interpolar entre o segundo e o terceiro marco.');


// O pedido mais recente fica detalhado; pedidos anteriores ficam compactos e expansíveis.
const currentForLayout = {
  ...created.pedido,
  id: 'FJCURRENT1',
  statusIndex: 2,
  criadoEm: new Date().toISOString(),
  simulacaoInicioEm: new Date(Date.now() - 10_000).toISOString(),
  simulacaoDuracaoMs: 15_000
};
const pastForLayout = {
  ...olderOrder,
  id: 'FJPAST0001',
  statusIndex: 3
};
ordersVM.setState({ pedidos: [currentForLayout, pastForLayout], agora: Date.now() });
const layoutHtml = ordersScreen.render();
assert.ok(layoutHtml.includes('class="order-card " data-order-id="FJCURRENT1"'), 'O pedido mais recente deve manter a visualização detalhada.');
assert.ok(layoutHtml.includes('<details class="order-history-item" data-history-order-id="FJPAST0001">'), 'O pedido anterior deve ser compacto e expansível.');

// Um pedido em andamento vindo de uma versão antiga não deve regredir de etapa.
const legacyOrder = {
  id: 'legacy-1', modalidade: 'entrega', statusIndex: 1, criadoEm: new Date().toISOString(),
  itens: [], cliente: { id: 'demo-001' }, pagamento: {}, subtotal: 0, desconto: 0, taxaEntrega: 0, total: 0
};
memory.set('fomeja_orders', JSON.stringify([legacyOrder]));
const migratedOrdersVM = new PedidoViewModel(cartVM, authVM);
assert.equal(migratedOrdersVM.state.pedidos[0].statusIndex, 1);
const legacyStart = Date.parse(migratedOrdersVM.state.pedidos[0].simulacaoInicioEm);
migratedOrdersVM.atualizarSimulacoes(legacyStart + 1_000);
assert.equal(migratedOrdersVM.state.pedidos[0].statusIndex, 1, 'A migração não deve rebaixar um pedido salvo em andamento.');

console.log('✓ Testes de catálogo, filtros, carrinho, cupons, endereços múltiplos, histórico por período/status, rota SVG, renderização, checkout, temporizador e progressão automática passaram.');
