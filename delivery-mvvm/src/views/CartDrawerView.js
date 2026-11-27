import BaseView from './BaseView.js';
import { escapeHTML, formatCurrency } from '../utils/storage.js';
import { emptyState } from './components.js';
import { icon } from '../utils/icons.js';

export default class CartDrawerView extends BaseView {
  constructor({ cartViewModel, onClose, ...options }) {
    super({ viewModel: cartViewModel, ...options });
    this.cartViewModel = cartViewModel;
    this.onClose = onClose;
    this.couponMessage = '';
    this.couponError = false;
  }

  update() {
    if (!this.container?.querySelector('.cart-drawer')) {
      super.update();
      return;
    }

    const state = this.cartViewModel.state;
    const renderedIds = [...this.container.querySelectorAll('[data-cart-item-id]')].map((node) => node.dataset.cartItemId);
    const currentIds = state.itens.map((item) => String(item.id));
    if (renderedIds.join('|') !== currentIds.join('|') || !state.itens.length) {
      super.update();
      return;
    }

    // Alterações de quantidade não substituem o drawer: evitam piscar, perder scroll ou interromper foco.
    this.container.querySelectorAll('[data-cart-item-id]').forEach((node) => {
      const item = state.itens.find((entry) => String(entry.id) === node.dataset.cartItemId);
      const quantity = node.querySelector('[data-item-quantity]');
      if (item && quantity) quantity.textContent = String(item.quantidade);
    });
    const setText = (selector, value) => {
      const node = this.container.querySelector(selector);
      if (node) node.textContent = value;
    };
    setText('[data-cart-quantity]', String(state.quantidade));
    setText('[data-cart-subtotal]', formatCurrency(state.subtotal));
    setText('[data-cart-discount]', `− ${formatCurrency(state.desconto)}`);
    setText('[data-cart-fee]', formatCurrency(state.taxaEntrega));
    setText('[data-cart-total]', formatCurrency(state.total));
    const couponNote = this.container.querySelector('[data-coupon-note]');
    if (couponNote) {
      couponNote.textContent = this.couponMessage || (state.cupom ? `${state.cupom.codigo} aplicado com sucesso.` : 'Experimente FOME10 ou BEMVINDO5.');
      couponNote.classList.toggle('form-error', this.couponError);
      couponNote.classList.toggle('form-success', !this.couponError);
    }
  }

  render() {
    const state = this.cartViewModel.state;
    return `
      <div class="drawer-backdrop" data-action="backdrop-close">
        <aside class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <div class="drawer-header"><div><span class="eyebrow">SEU PEDIDO</span><h2 id="cart-title">Meu carrinho <span class="count-pill" data-cart-quantity>${state.quantidade}</span></h2></div><button class="icon-button close-button" data-action="close-cart" aria-label="Fechar carrinho">×</button></div>
          ${state.itens.length ? `
            <div class="drawer-items">${state.itens.map((item) => `<article class="drawer-item" data-cart-item-id="${escapeHTML(item.id)}"><img src="${escapeHTML(item.imagem)}" alt="" onerror="this.src='assets/food-placeholder.svg'"><div class="drawer-item__info"><strong>${escapeHTML(item.nome)}</strong><span>${formatCurrency(item.preco)}</span><div class="mini-quantity"><button data-action="decrease" data-id="${escapeHTML(item.id)}" aria-label="Diminuir">−</button><b data-item-quantity>${item.quantidade}</b><button data-action="increase" data-id="${escapeHTML(item.id)}" aria-label="Aumentar">+</button></div></div><button class="remove-item" data-action="remove" data-id="${escapeHTML(item.id)}" aria-label="Remover ${escapeHTML(item.nome)}">×</button></article>`).join('')}</div>
            <div class="coupon-box"><label for="coupon-code">Tem um cupom?</label><form data-form="coupon"><div class="coupon-input"><input id="coupon-code" class="input" name="codigo" placeholder="Ex.: FOME10" value="${state.cupom ? escapeHTML(state.cupom.codigo) : ''}"><button class="button button--outline" type="submit">Aplicar</button></div></form><small data-coupon-note class="${this.couponError ? 'form-error' : 'form-success'}">${escapeHTML(this.couponMessage || (state.cupom ? `${state.cupom.codigo} aplicado com sucesso.` : 'Experimente FOME10 ou BEMVINDO5.'))}</small></div>
            <div class="cart-summary"><div><span>Subtotal</span><strong data-cart-subtotal>${formatCurrency(state.subtotal)}</strong></div><div><span>Desconto</span><strong class="discount-text" data-cart-discount>− ${formatCurrency(state.desconto)}</strong></div><div><span>Entrega estimada</span><strong data-cart-fee>${formatCurrency(state.taxaEntrega)}</strong></div><div class="cart-total"><span>Total estimado</span><strong data-cart-total>${formatCurrency(state.total)}</strong></div></div>
            <p class="cart-disclaimer">A taxa será zerada se você escolher retirar no local.</p>
            <button class="button button--primary button--wide" data-action="checkout">Continuar pedido <span>→</span></button>
          ` : `${emptyState(icon('bag', '', 40), 'Seu carrinho está esperando', 'Adicione algo gostoso do cardápio para começar.', '<button class="button button--primary" data-action="browse">Explorar cardápio</button>')}`}
        </aside>
      </div>`;
  }

  handleClick(event) {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'close-cart' || (action === 'backdrop-close' && target === event.target)) this.onClose();
    if (action === 'browse') { this.onClose(); this.onNavigate('home'); }
    if (action === 'decrease' || action === 'increase') {
      const item = this.cartViewModel.state.itens.find((entry) => entry.id === target.dataset.id);
      if (item) this.cartViewModel.definirQuantidade(item.id, item.quantidade + (action === 'increase' ? 1 : -1));
    }
    if (action === 'remove') this.cartViewModel.remover(target.dataset.id);
    if (action === 'checkout') {
      if (this.cartViewModel.state.itens.length) { this.onClose(); this.onNavigate('checkout-modalidade'); }
    }
  }

  handleSubmit(event) {
    const form = event.target.closest('[data-form="coupon"]');
    if (!form) return;
    event.preventDefault();
    const result = this.cartViewModel.aplicarCupom(new FormData(form).get('codigo'));
    this.couponMessage = result.mensagem;
    this.couponError = !result.ok;
    this.update();
  }
}
