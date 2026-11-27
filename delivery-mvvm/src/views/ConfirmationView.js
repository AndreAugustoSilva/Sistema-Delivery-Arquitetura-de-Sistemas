import BaseView from './BaseView.js';
import { formatCurrency, escapeHTML } from '../utils/storage.js';
import { icon } from '../utils/icons.js';

export default class ConfirmationView extends BaseView {
  constructor({ order, ...options }) {
    super(options);
    this.order = order;
  }

  render() {
    if (!this.order) return `<div class="page-content"><div class="empty-state"><div class="empty-state__emoji">${icon('receipt', '', 38)}</div><h3>Pedido não encontrado</h3><p>Volte ao cardápio para fazer um novo pedido demonstrativo.</p><button class="button button--primary" data-action="home">Ir ao início</button></div></div>`;
    const pickup = this.order.modalidade === 'retirada';
    return `
      <div class="page-content confirmation-page">
        <div class="confirmation-card"><div class="confirmation-check">✓</div><span class="eyebrow">TUDO CERTO POR AQUI</span><h1>Pedido confirmado!</h1><p>Seu pedido demonstrativo foi registrado. Agora é só acompanhar cada etapa.</p><div class="confirmation-code">PEDIDO <strong>#${escapeHTML(this.order.id)}</strong></div>
          <div class="confirmation-details"><div><span>Modalidade</span><strong>${pickup ? 'Retirada no local' : 'Entrega em casa'}</strong></div><div><span>Previsão</span><strong>${escapeHTML(this.order.previsaoMinutos)}</strong></div><div><span>Pagamento</span><strong>${this.order.pagamento.metodo === 'pix' ? 'Pix (simulado)' : 'Cartão (simulado)'}</strong></div><div><span>Total</span><strong>${formatCurrency(this.order.total)}</strong></div></div>
          <div class="confirmation-note">${pickup ? 'Você verá quando o pedido estiver pronto para retirada.' : 'O acompanhamento é automático: o tempo de demonstração é acelerado e o entregador se move até o endereço escolhido.'}</div>
          <button class="button button--primary button--wide" data-action="orders">Acompanhar meu pedido <span>→</span></button>
          <button class="text-button confirmation-home" data-action="home">Voltar ao início</button>
        </div>
      </div>`;
  }

  handleClick(event) {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'orders') this.onNavigate('pedidos');
    if (action === 'home') this.onNavigate('home');
  }
}
