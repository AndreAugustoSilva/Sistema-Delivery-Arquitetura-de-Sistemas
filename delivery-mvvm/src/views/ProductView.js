import BaseView from './BaseView.js';
import { formatCurrency, escapeHTML } from '../utils/storage.js';
import { stars, emptyState } from './components.js';
import { icon } from '../utils/icons.js';

export default class ProductView extends BaseView {
  constructor({ product, cartViewModel, ...options }) {
    super(options);
    this.product = product;
    this.cartViewModel = cartViewModel;
    this.quantity = 1;
  }

  render() {
    if (!this.product) return `<div class="page-content">${emptyState(icon('search', '', 36), 'Produto não encontrado', 'Este item não está mais no cardápio.', '<button class="button button--primary" data-action="back">Voltar ao início</button>')}</div>`;
    const product = this.product;
    return `
      <div class="page-content product-detail-page">
        <button class="back-link" data-action="back">← Voltar ao cardápio</button>
        <div class="product-detail-layout">
          <div class="product-detail-image-wrap"><img class="product-detail-image" src="${escapeHTML(product.imagem)}" alt="${escapeHTML(product.nome)}" onerror="this.src='assets/food-placeholder.svg'"><span class="image-note">Feito na medida da sua fome</span></div>
          <div class="product-detail-info">
            <div class="product-tags">${product.etiquetas.map((tag) => `<span class="product-tag">${escapeHTML(tag)}</span>`).join('')}</div>
            <span class="eyebrow">${escapeHTML(product.subcategoria.toUpperCase())}</span>
            <h1>${escapeHTML(product.nome)}</h1>
            <div class="detail-rating">${stars(product.avaliacao)} <strong>${product.avaliacao.toFixed(1)}</strong> <span class="muted">(${product.totalAvaliacoes} avaliações)</span></div>
            <p class="product-detail-description">${escapeHTML(product.descricao)}</p>
            <div class="detail-price">${formatCurrency(product.preco)} ${product.precoAnterior ? `<del>${formatCurrency(product.precoAnterior)}</del>` : ''}</div>
            <div class="quantity-control"><span>Quantidade</span><div><button data-action="quantity-minus" aria-label="Diminuir quantidade">−</button><strong>${this.quantity}</strong><button data-action="quantity-plus" aria-label="Aumentar quantidade">+</button></div></div>
            <button class="button button--primary button--wide detail-add" data-action="add-to-cart">Adicionar ao carrinho <span>· ${formatCurrency(product.preco * this.quantity)}</span></button>
            <div class="delivery-promise"><span>${icon('bike', '', 23)}</span><div><strong>Entrega estimada: 35–50 min</strong><small>O prazo é ilustrativo nesta demonstração.</small></div></div>
          </div>
        </div>
        <section class="reviews-section">
          <div class="section-heading"><div><h2>Quem pediu, avaliou</h2><p>Opiniões fictícias para demonstração da tela.</p></div><div class="review-summary"><strong>${product.avaliacao.toFixed(1)}</strong>${stars(product.avaliacao)}</div></div>
          <div class="review-grid">${product.avaliacoes.map((review) => `<article class="review-card"><div class="review-card__top"><strong>${escapeHTML(review.nome)}</strong>${stars(review.nota)}</div><p>${escapeHTML(review.texto)}</p><span class="review-verified">✓ Pedido demonstrativo</span></article>`).join('')}</div>
        </section>
      </div>`;
  }

  handleClick(event) {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'back') this.onNavigate('home');
    if (action === 'quantity-minus') this.quantity = Math.max(1, this.quantity - 1);
    if (action === 'quantity-plus') this.quantity = Math.min(99, this.quantity + 1);
    if (action === 'add-to-cart' && this.product) {
      this.cartViewModel.adicionar(this.product, this.quantity);
      this.onToast(`${this.quantity} × ${this.product.nome} adicionado ao carrinho.`);
      this.onNavigate('home');
    }
    if (['quantity-minus', 'quantity-plus'].includes(action)) this.update();
  }
}
