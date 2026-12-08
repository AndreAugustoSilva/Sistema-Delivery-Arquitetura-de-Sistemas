import BaseView from './BaseView.js';
import Pedido from '../models/Pedido.js';
import { escapeHTML, formatCurrency } from '../utils/storage.js';
import { emptyState } from './components.js';
import { icon } from '../utils/icons.js';
import { DELIVERY_ROUTE_PATH, getRoutePosition } from '../utils/route.js';

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Data não informada';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function routeMap(order, tracking) {
  const position = getRoutePosition(tracking.routeProgress);
  const courierVisible = tracking.statusIndex >= 2;
  return `
    <svg class="route-map-svg" viewBox="0 0 320 145" role="img" aria-label="Mapa ilustrativo: entregador percorre uma avenida reta entre a loja e o endereço de entrega">
      <defs>
        <pattern id="route-map-grain-${escapeHTML(order.id)}" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".55" fill="#d8d0c3" opacity=".32"/></pattern>
      </defs>
      <rect width="320" height="145" fill="#eeeae0"/>
      <rect width="320" height="145" fill="url(#route-map-grain-${escapeHTML(order.id)})"/>
      <g class="route-map-blocks">
        <rect x="5" y="5" width="28" height="21" rx="3"/><rect x="51" y="5" width="19" height="21" rx="3"/>
        <rect x="85" y="5" width="66" height="21" rx="3"/><rect x="168" y="5" width="54" height="21" rx="3"/><rect x="240" y="5" width="37" height="21" rx="3"/><rect x="286" y="5" width="28" height="21" rx="3"/>
        <rect x="5" y="43" width="27" height="25" rx="3"/><rect x="86" y="43" width="65" height="25" rx="3"/><rect x="168" y="43" width="54" height="25" rx="3"/><rect x="240" y="43" width="37" height="25" rx="3"/>
        <rect x="5" y="88" width="27" height="22" rx="3"/><rect x="51" y="88" width="19" height="22" rx="3"/><rect x="85" y="88" width="66" height="22" rx="3"/><rect x="168" y="88" width="54" height="22" rx="3"/><rect x="240" y="88" width="37" height="22" rx="3"/><rect x="286" y="88" width="28" height="22" rx="3"/>
      </g>
      <g class="route-map-roads" fill="none" stroke-linecap="round">
        <path d="M42 0V145 M76 0V145 M158 0V145 M230 0V145 M294 0V145 M0 34H320 M0 76H320 M0 116H320" stroke="#fff" stroke-width="17"/>
        <path d="M42 0V145 M76 0V145 M158 0V145 M230 0V145 M294 0V145 M0 34H320 M0 76H320 M0 116H320" stroke="#d5d1c8" stroke-width="10"/>
        <path d="M42 0V145 M76 0V145 M158 0V145 M230 0V145 M294 0V145 M0 34H320 M0 76H320 M0 116H320" stroke="#e5e1d8" stroke-width="1" stroke-dasharray="2 5"/>
      </g>
      <path d="${DELIVERY_ROUTE_PATH}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
      <path d="${DELIVERY_ROUTE_PATH}" class="route-line" fill="none" stroke="#ed4b32" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="7 5"/>
      <g transform="translate(42 116)" class="route-location route-location--store"><circle r="10"/><path d="M-5 -1L0 -5L5 -1V5H-3V0H1V5H5V-1"/></g>
      <g transform="translate(278 116)" class="route-location route-location--home"><circle r="10"/><path d="M-5 -1L0 -5L5 -1V5H1V1H-1V5H-5Z"/></g>
      <g class="route-courier" data-route-courier transform="translate(${position.x} ${position.y})" opacity="${courierVisible ? '1' : '0'}">
        <circle r="10.5" fill="#ed4b32" stroke="#fff" stroke-width="2.4"/>
        <g fill="none" stroke="#fff" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="-5.6" cy="3.8" r="2.2"/><circle cx="5.8" cy="3.8" r="2.2"/>
          <path d="M-5.6 3.8L-2 -1.8L2.5 3.8H5.8L2.8 -2.5M-2 -1.8H2.8M-2 -1.8L-3.5 -4.4"/>
          <circle cx="-3.8" cy="-6" r="1.3" fill="#fff" stroke="none"/>
        </g>
      </g>
      <g class="route-map-labels"><text x="10" y="99">LOJA</text><text x="270" y="99">VOCÊ</text></g>
    </svg>`;
}

function renderSteps(order, tracking) {
  return order.etapas().map((step, index) => {
    const reached = index <= tracking.statusIndex;
    const current = index === tracking.statusIndex;
    return `<div class="tracking-step ${reached ? 'is-reached' : ''} ${current ? 'is-current' : ''}" data-step-index="${index}" ${current ? 'aria-current="step"' : ''}>
      <span aria-hidden="true">${reached ? '✓' : '○'}</span><small>${escapeHTML(step)}</small>
    </div>`;
  }).join('');
}

export default class PedidoView extends BaseView {
  constructor({ pedidoViewModel, authViewModel, ...options }) {
    super({ viewModel: pedidoViewModel, ...options });
    this.pedidoViewModel = pedidoViewModel;
    this.authViewModel = authViewModel;
  }

  getOrders() {
    const user = this.authViewModel.state.currentUser;
    return user ? this.pedidoViewModel.obterPedidosDoUsuario(user.id) : [];
  }

  update() {
    if (!this.container?.querySelector('.orders-page')) {
      super.update();
      return;
    }

    const user = this.authViewModel.state.currentUser;
    const allOrders = user ? this.pedidoViewModel.obterPedidosDoUsuario(user.id, { periodo: 'todos', status: 'todos' }) : [];
    const filtered = this.getOrders();
    const signature = filtered.map((order) => order.id).join('|');
    const emptyKind = allOrders.length ? 'filtered-empty' : 'no-orders';
    const results = this.container.querySelector('.orders-results');

    if (!results || results.dataset.signature !== signature || results.dataset.emptyKind !== emptyKind) {
      super.update();
      return;
    }

    // O relógio atualiza apenas os elementos variáveis. Os cards e o mapa não são reconstruídos a cada 250 ms.
    const summary = user ? this.pedidoViewModel.obterResumoPedidosDoUsuario(user.id) : { todos: 0, emAndamento: 0, concluidos: 0 };
    const statusCounts = { todos: summary.todos, 'em-andamento': summary.emAndamento, concluidos: summary.concluidos };
    this.container.querySelectorAll('[data-status-filter]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.statusFilter === this.pedidoViewModel.state.filtroStatus);
      button.setAttribute('aria-pressed', String(button.dataset.statusFilter === this.pedidoViewModel.state.filtroStatus));
      const badge = button.querySelector('span');
      if (badge) badge.textContent = String(statusCounts[button.dataset.statusFilter] ?? 0);
    });
    const period = this.container.querySelector('[data-field="order-period"]');
    if (period && period.value !== this.pedidoViewModel.state.filtroPeriodo) period.value = this.pedidoViewModel.state.filtroPeriodo;
    const count = this.container.querySelector('[data-orders-count]');
    if (count) count.textContent = `${filtered.length} ${filtered.length === 1 ? 'pedido' : 'pedidos'}`;

    const now = this.pedidoViewModel.state.agora || Date.now();
    for (const raw of filtered) {
      this.updateOrderCard(raw, now);
      this.updateHistoryItem(raw);
    }
  }

  updateOrderCard(raw, now) {
    const card = this.container.querySelector(`[data-order-id="${CSS.escape(raw.id)}"]`);
    if (!card) return;
    const order = new Pedido(raw);
    const tracking = this.pedidoViewModel.obterProgresso(raw, now);
    const isDelivery = order.modalidade === 'entrega';
    const isDone = tracking.concluido;
    const currentStatus = order.etapas()[tracking.statusIndex] || order.statusAtual();

    card.classList.toggle('order-card--complete', isDone);
    const status = card.querySelector('[data-order-status]');
    if (status) {
      status.textContent = currentStatus;
      status.classList.toggle('status-pill--done', isDone);
      status.classList.toggle('status-pill--active', !isDone);
    }

    const remaining = card.querySelector('[data-order-remaining]');
    if (remaining) remaining.textContent = isDone ? (isDelivery ? 'Entregue' : 'Pronto para retirada') : `${tracking.minutosRestantes} min`;
    const remainingNote = card.querySelector('[data-order-remaining-note]');
    if (remainingNote) remainingNote.textContent = isDone ? (isDelivery ? 'Seu pedido chegou. Bom apetite!' : 'Seu pedido foi retirado.') : `Previsão original: ${order.previsaoMinutos}`;
    const meter = card.querySelector('[data-order-meter]');
    if (meter) meter.style.width = `${tracking.progressoPercentual}%`;
    const percent = card.querySelector('[data-order-percent]');
    if (percent) percent.textContent = `${Math.round(tracking.progressoPercentual)}% concluído`;
    const trackingProgress = card.querySelector('.tracking-progress');
    if (trackingProgress) {
      trackingProgress.style.width = `${tracking.progressoPercentual}%`;
      trackingProgress.parentElement?.setAttribute('aria-valuenow', String(tracking.progressoPercentual));
    }
    if (meter?.parentElement) meter.parentElement.setAttribute('aria-valuenow', String(tracking.progressoPercentual));
    card.querySelectorAll('[data-step-index]').forEach((step) => {
      const index = Number(step.dataset.stepIndex);
      const reached = index <= tracking.statusIndex;
      const current = index === tracking.statusIndex;
      step.classList.toggle('is-reached', reached);
      step.classList.toggle('is-current', current);
      if (current) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
      const marker = step.querySelector('span');
      if (marker) marker.textContent = reached ? '✓' : '○';
    });

    if (isDelivery) {
      const routePosition = getRoutePosition(tracking.routeProgress);
      const courier = card.querySelector('[data-route-courier]');
      if (courier) {
        courier.setAttribute('transform', `translate(${routePosition.x} ${routePosition.y})`);
        courier.setAttribute('opacity', tracking.statusIndex >= 2 ? '1' : '0');
      }
      const routeHeading = card.querySelector('[data-route-heading]');
      if (routeHeading) routeHeading.textContent = isDone ? 'Entrega concluída!' : (tracking.statusIndex >= 2 ? 'Entregador a caminho' : 'Preparando sua entrega');
      const routeDetail = card.querySelector('[data-route-detail]');
      if (routeDetail) routeDetail.textContent = isDone ? 'O entregador chegou ao destino.' : (tracking.statusIndex >= 2 ? `Trajeto até ${order.endereco?.bairro || order.endereco?.cidade || 'seu endereço'}.` : 'O entregador sairá assim que o pedido estiver pronto.');
    } else {
      const pickupHeading = card.querySelector('[data-pickup-heading]');
      if (pickupHeading) pickupHeading.textContent = isDone ? 'Retirada concluída!' : (tracking.statusIndex >= 2 ? 'Pedido pronto para retirada' : 'Aguardando preparo');
      const pickupDetail = card.querySelector('[data-pickup-detail]');
      if (pickupDetail) pickupDetail.textContent = isDone ? 'Obrigado por escolher o FomeJá.' : `Apresente o código ${order.id} quando o pedido estiver pronto.`;
    }

    const footerStatus = card.querySelector('[data-order-footer-status]');
    if (footerStatus) {
      footerStatus.textContent = isDone ? 'Finalizado' : 'Previsão informada';
      footerStatus.nextElementSibling.textContent = isDone ? 'Concluído' : order.previsaoMinutos;
    }
    const note = card.querySelector('[data-order-note]');
    if (note) note.textContent = isDone ? 'Esta é uma simulação acadêmica; nenhuma entrega real foi solicitada.' : 'A contagem e as etapas avançam automaticamente, mesmo quando você navega para outra tela.';
  }

  renderOrderCard(raw, now) {
    const order = new Pedido(raw);
    const tracking = this.pedidoViewModel.obterProgresso(raw, now);
    const isDelivery = order.modalidade === 'entrega';
    const isDone = tracking.concluido;
    const currentStatus = order.etapas()[tracking.statusIndex] || order.statusAtual();
    const remainingLabel = isDone ? (isDelivery ? 'Entregue' : 'Pronto para retirada') : `${tracking.minutosRestantes} min`;
    return `<article class="order-card ${isDone ? 'order-card--complete' : ''}" data-order-id="${escapeHTML(order.id)}">
      <div class="order-card__header"><div><span class="eyebrow">PEDIDO #${escapeHTML(order.id)}</span><h3>${isDelivery ? 'Entrega no endereço' : 'Retirada no local'}</h3><small>${formatDate(order.criadoEm)}</small></div><span class="status-pill ${isDone ? 'status-pill--done' : 'status-pill--active'}" data-order-status>${escapeHTML(currentStatus)}</span></div>
      <div class="order-items-preview">${order.itens.map((item) => `<span>${item.quantidade}× ${escapeHTML(item.nome)}</span>`).join(' · ')}</div>
      <div class="order-countdown ${isDone ? 'order-countdown--done' : ''}">
        <div class="order-countdown__copy"><span class="eyebrow">${isDone ? 'ETAPA CONCLUÍDA' : 'TEMPO SIMULADO RESTANTE'}</span><strong data-order-remaining>${remainingLabel}</strong><small data-order-remaining-note>${isDone ? (isDelivery ? 'Seu pedido chegou. Bom apetite!' : 'Seu pedido foi retirado.') : `Previsão original: ${escapeHTML(order.previsaoMinutos)}`}</small></div>
        <div class="order-countdown__meter" role="progressbar" aria-label="Progresso do pedido" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${tracking.progressoPercentual}"><span data-order-meter style="width:${tracking.progressoPercentual}%"></span></div>
        <small class="order-countdown__percent" data-order-percent>${Math.round(tracking.progressoPercentual)}% concluído</small>
      </div>
      <div class="order-tracking">
        <div class="tracking-line" role="progressbar" aria-label="Etapas do pedido" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${tracking.progressoPercentual}"><span class="tracking-progress" style="width:${tracking.progressoPercentual}%"></span></div>
        <div class="tracking-steps">${renderSteps(order, tracking)}</div>
      </div>
      ${isDelivery ? `<div class="route-preview route-preview--live">
        <div class="route-map-frame">${routeMap(order, tracking)}</div>
        <div class="route-copy"><strong data-route-heading>${isDone ? 'Entrega concluída!' : (tracking.statusIndex >= 2 ? 'Entregador a caminho' : 'Preparando sua entrega')}</strong><small>Restaurante → ${escapeHTML(order.endereco?.bairro || order.endereco?.cidade || 'Seu endereço')}</small><small class="muted" data-route-detail>${isDone ? 'O entregador chegou ao destino.' : (tracking.statusIndex >= 2 ? 'Trajeto pelas ruas até o endereço informado.' : 'O entregador sairá assim que o pedido estiver pronto.')}</small></div>
      </div>` : `<div class="pickup-preview"><span>${isDone ? icon('check', '', 21) : icon('clock', '', 21)}</span><div><strong data-pickup-heading>${isDone ? 'Retirada concluída!' : (tracking.statusIndex >= 2 ? 'Pedido pronto para retirada' : 'Aguardando preparo')}</strong><small data-pickup-detail>${isDone ? 'Obrigado por escolher o FomeJá.' : `Apresente o código ${escapeHTML(order.id)} quando o pedido estiver pronto.`}</small></div></div>`}
      <div class="order-card__footer"><div><span class="muted" data-order-footer-status>${isDone ? 'Finalizado' : 'Previsão informada'}</span><strong>${isDone ? 'Concluído' : escapeHTML(order.previsaoMinutos)}</strong></div><div><span class="muted">Total</span><strong>${formatCurrency(order.total)}</strong></div><div><span class="muted">Pagamento</span><strong>${order.pagamento?.metodo === 'pix' ? 'Pix simulado' : 'Cartão simulado'}</strong></div></div>
      <p class="demo-inline-note" data-order-note>${isDone ? 'Esta é uma simulação acadêmica; nenhuma entrega real foi solicitada.' : 'A contagem e as etapas avançam automaticamente, mesmo quando você navega para outra tela.'}</p>
    </article>`;
  }

  renderHistoryItem(raw) {
    const order = new Pedido(raw);
    const isDelivery = order.modalidade === 'entrega';
    const isDone = order.estaConcluido();
    const itemList = (order.itens || []).map((item) => `
      <li><span><b>${Number(item.quantidade) || 1}×</b> ${escapeHTML(item.nome)}</span><strong>${formatCurrency((Number(item.preco) || 0) * (Number(item.quantidade) || 1))}</strong></li>
    `).join('');
    const preview = (order.itens || []).slice(0, 2).map((item) => `${Number(item.quantidade) || 1}× ${escapeHTML(item.nome)}`).join(' · ');
    const extraItems = Math.max(0, (order.itens || []).length - 2);
    const paymentLabel = order.pagamento?.metodo === 'pix' ? 'Pix (simulação)' : 'Cartão (simulação)';
    const receivingDetail = isDelivery
      ? [order.endereco?.rua, order.endereco?.bairro, order.endereco?.cidade].filter(Boolean).map(escapeHTML).join(', ')
      : 'Retirada no balcão da loja';

    return `<details class="order-history-item" data-history-order-id="${escapeHTML(order.id)}">
      <summary class="order-history-item__summary">
        <span class="order-history-item__main">
          <span class="order-history-item__title"><strong>Pedido #${escapeHTML(order.id)}</strong><small>${isDelivery ? 'Entrega' : 'Retirada'} · ${formatDate(order.criadoEm)}</small></span>
          <small class="order-history-item__preview">${preview || 'Itens do pedido'}${extraItems ? ` · +${extraItems} ${extraItems === 1 ? 'item' : 'itens'}` : ''}</small>
        </span>
        <span class="order-history-item__meta">
          <span class="status-pill ${isDone ? 'status-pill--done' : 'status-pill--active'}" data-history-status>${escapeHTML(order.statusAtual())}</span>
          <strong>${formatCurrency(order.total)}</strong>
        </span>
        <span class="order-history-item__chevron" aria-hidden="true"></span>
      </summary>
      <div class="order-history-item__details">
        <section class="order-history-detail-block">
          <strong>Itens do pedido</strong>
          <ul class="order-history-items">${itemList || '<li>Itens não disponíveis</li>'}</ul>
        </section>
        <section class="order-history-detail-block">
          <strong>${isDelivery ? 'Endereço de entrega' : 'Recebimento'}</strong>
          <p>${receivingDetail || 'Endereço não informado'}</p>
        </section>
        <section class="order-history-detail-block">
          <strong>Pagamento</strong>
          <p>${paymentLabel} · ${escapeHTML(order.pagamento?.status || 'Status não informado')}</p>
        </section>
        <section class="order-history-detail-block order-history-detail-block--totals">
          <strong>Resumo de valores</strong>
          <dl>
            <div><dt>Subtotal</dt><dd>${formatCurrency(order.subtotal)}</dd></div>
            ${Number(order.desconto) > 0 ? `<div><dt>Desconto</dt><dd>− ${formatCurrency(order.desconto)}</dd></div>` : ''}
            ${isDelivery ? `<div><dt>Taxa de entrega</dt><dd>${formatCurrency(order.taxaEntrega)}</dd></div>` : ''}
            <div class="order-history-total"><dt>Total pago (simulado)</dt><dd>${formatCurrency(order.total)}</dd></div>
          </dl>
        </section>
      </div>
    </details>`;
  }

  updateHistoryItem(raw) {
    const item = this.container.querySelector(`[data-history-order-id="${CSS.escape(raw.id)}"]`);
    if (!item) return;
    const order = new Pedido(raw);
    const status = item.querySelector('[data-history-status]');
    if (status) {
      status.textContent = order.statusAtual();
      status.classList.toggle('status-pill--done', order.estaConcluido());
      status.classList.toggle('status-pill--active', !order.estaConcluido());
    }
  }

  render() {
    const user = this.authViewModel.state.currentUser;
    const now = this.pedidoViewModel.state.agora || Date.now();
    const allOrders = user ? this.pedidoViewModel.obterPedidosDoUsuario(user.id, { periodo: 'todos', status: 'todos' }) : [];
    const orders = this.getOrders();
    const summary = user ? this.pedidoViewModel.obterResumoPedidosDoUsuario(user.id) : { todos: 0, emAndamento: 0, concluidos: 0 };
    const signature = orders.map((order) => order.id).join('|');
    const currentOrderId = allOrders[0]?.id || null;
    const emptyKind = allOrders.length ? 'filtered-empty' : 'no-orders';
    return `
      <div class="page-content orders-page">
        <div class="page-intro"><div><span class="eyebrow">SEU HISTÓRICO</span><h1>Meus pedidos</h1><p>Acompanhe pedidos em andamento e consulte suas compras anteriores.</p></div><span class="page-intro__emoji">${icon('bike', '', 27)}</span></div>
        <div class="orders-live-note"><span class="orders-live-pulse"></span><div><strong>Acompanhamento automático ativado</strong><small>O tempo é acelerado para demonstração. O entregador percorre uma avenida ilustrativa em linha reta até o destino.</small></div></div>
        <section class="orders-toolbar" aria-label="Filtros do histórico de pedidos">
          <div class="orders-status-filters" role="group" aria-label="Filtrar por situação">
            <button type="button" class="orders-filter-tab ${this.pedidoViewModel.state.filtroStatus === 'todos' ? 'is-active' : ''}" data-status-filter="todos" aria-pressed="${this.pedidoViewModel.state.filtroStatus === 'todos'}">Todos <span>${summary.todos}</span></button>
            <button type="button" class="orders-filter-tab ${this.pedidoViewModel.state.filtroStatus === 'em-andamento' ? 'is-active' : ''}" data-status-filter="em-andamento" aria-pressed="${this.pedidoViewModel.state.filtroStatus === 'em-andamento'}">Em andamento <span>${summary.emAndamento}</span></button>
            <button type="button" class="orders-filter-tab ${this.pedidoViewModel.state.filtroStatus === 'concluidos' ? 'is-active' : ''}" data-status-filter="concluidos" aria-pressed="${this.pedidoViewModel.state.filtroStatus === 'concluidos'}">Concluídos <span>${summary.concluidos}</span></button>
          </div>
          <label class="orders-period-filter"><span>Período</span><select class="select" data-field="order-period" aria-label="Filtrar pedidos por período">
            <option value="7" ${this.pedidoViewModel.state.filtroPeriodo === '7' ? 'selected' : ''}>Últimos 7 dias</option>
            <option value="14" ${this.pedidoViewModel.state.filtroPeriodo === '14' ? 'selected' : ''}>Últimos 14 dias</option>
            <option value="30" ${this.pedidoViewModel.state.filtroPeriodo === '30' ? 'selected' : ''}>Últimos 30 dias</option>
            <option value="90" ${this.pedidoViewModel.state.filtroPeriodo === '90' ? 'selected' : ''}>Últimos 3 meses</option>
            <option value="todos" ${this.pedidoViewModel.state.filtroPeriodo === 'todos' ? 'selected' : ''}>Todo o histórico</option>
          </select></label>
        </section>
        <div class="orders-results" data-signature="${escapeHTML(signature)}" data-empty-kind="${emptyKind}">
          <div class="orders-results__heading"><strong data-orders-count>${orders.length} ${orders.length === 1 ? 'pedido' : 'pedidos'}</strong><span>Mais recentes primeiro</span></div>
          ${orders.length ? `<div class="orders-list">${orders.map((order) => order.id === currentOrderId ? this.renderOrderCard(order, now) : this.renderHistoryItem(order)).join('')}</div>` : (allOrders.length ? emptyState(icon('filter', '', 38), 'Nenhum pedido neste filtro', 'Altere o período ou a situação para consultar outras compras.', '<button class="button button--secondary" data-action="clear-filters">Limpar filtros</button>') : emptyState(icon('receipt', '', 38), 'Seus pedidos aparecerão aqui', 'Faça seu primeiro pedido demonstrativo e acompanhe o andamento automático por esta tela.', '<button class="button button--primary" data-action="browse">Explorar cardápio</button>'))}
        </div>
      </div>`;
  }

  handleClick(event) {
    const target = event.target.closest('[data-action], [data-status-filter]');
    if (!target) return;
    if (target.dataset.action === 'browse') this.onNavigate('home');
    if (target.dataset.action === 'clear-filters') this.pedidoViewModel.limparFiltros();
    if (target.dataset.statusFilter) this.pedidoViewModel.definirFiltroStatus(target.dataset.statusFilter);
  }

  handleChange(event) {
    if (event.target.matches('[data-field="order-period"]')) this.pedidoViewModel.definirFiltroPeriodo(event.target.value);
  }
}
