import { escapeHTML, formatCurrency } from '../utils/storage.js';

export function productCard(product, compact = false) {
  const tags = product.etiquetas.slice(0, 1).map((tag) => `<span class="product-tag">${escapeHTML(tag)}</span>`).join('');
  return `
    <article class="product-card ${compact ? 'product-card--compact' : ''}">
      <button class="product-card__image-button" data-action="open-product" data-id="${escapeHTML(product.id)}" aria-label="Ver ${escapeHTML(product.nome)}">
        <img class="product-card__image" src="${escapeHTML(product.imagem)}" alt="${escapeHTML(product.nome)}" loading="lazy" onerror="this.src='assets/food-placeholder.svg'">
        ${tags}
        ${product.possuiDesconto() ? `<span class="discount-badge">-${product.percentualDesconto()}%</span>` : ''}
      </button>
      <div class="product-card__body">
        <div class="product-card__rating"><span aria-hidden="true">★</span> ${product.avaliacao.toFixed(1)} <span class="muted">(${product.totalAvaliacoes})</span></div>
        <button class="product-card__title" data-action="open-product" data-id="${escapeHTML(product.id)}">${escapeHTML(product.nome)}</button>
        <p class="product-card__description">${escapeHTML(product.descricao)}</p>
        <div class="product-card__bottom">
          <div class="price-stack">
            <strong>${formatCurrency(product.preco)}</strong>
            ${product.precoAnterior ? `<del>${formatCurrency(product.precoAnterior)}</del>` : ''}
          </div>
          <button class="icon-button add-button" data-action="quick-add" data-id="${escapeHTML(product.id)}" aria-label="Adicionar ${escapeHTML(product.nome)} ao carrinho" title="Adicionar ao carrinho">+</button>
        </div>
      </div>
    </article>`;
}

export function sectionHeading(title, subtitle = '', action = '') {
  return `<div class="section-heading"><div><h2>${escapeHTML(title)}</h2>${subtitle ? `<p>${escapeHTML(subtitle)}</p>` : ''}</div>${action}</div>`;
}

export function emptyState(emoji, title, text, button = '') {
  return `<div class="empty-state"><div class="empty-state__emoji">${emoji}</div><h3>${escapeHTML(title)}</h3><p>${escapeHTML(text)}</p>${button}</div>`;
}

export function stars(rating) {
  const rounded = Math.round(rating);
  return `<span class="stars" aria-label="${rating} de 5 estrelas">${'★'.repeat(rounded)}${'☆'.repeat(5 - rounded)}</span>`;
}
