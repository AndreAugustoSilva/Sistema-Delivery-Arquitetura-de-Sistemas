import BaseView from './BaseView.js';
import { productCard, sectionHeading } from './components.js';
import { icon } from '../utils/icons.js';

export default class HomeView extends BaseView {
  constructor({ catalogViewModel, cartViewModel, ...options }) {
    super({ viewModel: catalogViewModel, ...options });
    this.catalogViewModel = catalogViewModel;
    this.cartViewModel = cartViewModel;
  }

  render() {
    const sections = this.catalogViewModel.obterSecoesInicio();
    const categories = [
      { nome: 'Salgados', icon: 'sandwich', hint: 'Pizzas, pastéis e mais' },
      { nome: 'Doces', icon: 'cake', hint: 'Um docinho sempre cai bem' },
      { nome: 'Bebidas', icon: 'drink', hint: 'Para acompanhar' }
    ];
    return `
      <div class="page-content home-page">
        <section class="welcome-row"><div><span class="eyebrow">BEM-VINDO AO SEU NOVO APPETITE</span><h1>O que vai matar sua fome hoje?</h1><p>Escolha seu favorito. O resto fica com a gente.</p></div><div class="welcome-sticker">${icon('flame', '', 27)}<small>DEU FOME?</small></div></section>

        <section class="promo-carousel" aria-label="Ofertas em destaque">
          <div class="promo-track" id="promo-track">
            <article class="promo-section promo-section--one">
              <div class="promo-section__head"><div><span class="eyebrow eyebrow--light">OFERTAS QUE DÃO ÁGUA NA BOCA</span><h2>Seu próximo desejo<br>está a um clique.</h2><p>Descontos fresquinhos para deixar o pedido ainda melhor.</p><button class="button button--light" data-nav="Salgados">Ver ofertas <span>→</span></button></div><div class="promo-art"><img src="https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&q=85" alt="Hambúrguer artesanal com queijo" onerror="this.src='assets/food-placeholder.svg'"><span class="promo-sticker">BORA<br>COMER!</span></div></div>
            </article>
            <article class="promo-section promo-section--two">
              <div class="promo-section__head"><div><span class="eyebrow eyebrow--light">NOITE DE PIZZA?</span><h2>Uma fatia de<br>felicidade resolve.</h2><p>Escolha sua pizza favorita e transforme a fome em comemoração.</p><button class="button button--light" data-nav="Salgados">Ver pizzas <span>→</span></button></div><div class="promo-art"><img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=85" alt="Pizza recém-assada" onerror="this.src='assets/food-placeholder.svg'"><span class="promo-sticker">HOJE É<br>DIA DE PIZZA</span></div></div>
            </article>
            <article class="promo-section promo-section--three">
              <div class="promo-section__head"><div><span class="eyebrow eyebrow--light">UM FINAL FELIZ</span><h2>Deixe espaço<br>para a sobremesa.</h2><p>Doces feitos para dar aquele toque especial ao seu dia.</p><button class="button button--light" data-nav="Doces">Quero um doce <span>→</span></button></div><div class="promo-art"><img src="https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=85" alt="Brownie de chocolate" onerror="this.src='assets/food-placeholder.svg'"><span class="promo-sticker">DOCE<br>MOMENTO</span></div></div>
            </article>
          </div>
          <div class="promo-carousel__controls"><span>DESLIZE PARA DESCOBRIR MAIS</span><div><button class="round-control" data-action="promo-prev" aria-label="Banner anterior">‹</button><button class="round-control" data-action="promo-next" aria-label="Próximo banner">›</button></div></div>
        </section>

        <section class="category-shortcuts">
          ${sectionHeading('Explore por categoria', 'Tem opção para todo tipo de fome.')}
          <div class="category-tiles">${categories.map((category) => `<button class="category-tile category-tile--${category.nome.toLowerCase()}" data-nav="${category.nome}"><span class="category-tile__emoji">${icon(category.icon, '', 27)}</span><span><strong>${category.nome}</strong><small>${category.hint}</small></span><span class="tile-arrow">↗</span></button>`).join('')}</div>
        </section>

        ${sections.map((section, index) => `
          <section class="product-section">
            ${sectionHeading(section.titulo, section.subtitulo, `<button class="text-button" data-section-nav="${index}">Ver todos <span>→</span></button>`)}
            <div class="product-grid product-grid--home">${section.produtos.map((product) => productCard(product, true)).join('')}</div>
          </section>`).join('')}

        <section class="app-promise"><div class="promise-emoji">${icon('flame', '', 23)}</div><div><strong>Com fome não se brinca.</strong><p>Escolha com calma, acompanhe seu pedido e aproveite cada mordida.</p></div><span class="promise-spark">${icon('arrowRight', '', 22)}</span></section>
      </div>`;
  }

  handleClick(event) {
    const target = event.target.closest('[data-action], [data-section-nav], [data-nav]');
    if (!target) return;
    if (target.dataset.action === 'open-product') this.onNavigate('produto', { id: target.dataset.id });
    if (target.dataset.nav) this.onNavigate('categoria', { categoria: target.dataset.nav });
    if (target.dataset.action === 'quick-add') {
      const product = this.catalogViewModel.obterPorId(target.dataset.id);
      if (product) {
        this.cartViewModel.adicionar(product, 1);
        this.onToast(`${product.nome} adicionado ao carrinho.`);
      }
    }
    if (target.dataset.action === 'promo-next' || target.dataset.action === 'promo-prev') {
      const track = this.container.querySelector('#promo-track');
      if (track) track.scrollBy({ left: (target.dataset.action === 'promo-next' ? 1 : -1) * track.clientWidth, behavior: 'smooth' });
    }
    if (target.dataset.sectionNav !== undefined) {
      const section = Number(target.dataset.sectionNav);
      const destination = ['Salgados', 'Salgados', 'Salgados', 'Doces', 'Bebidas'][section] || 'Salgados';
      this.onNavigate('categoria', { categoria: destination });
    }
  }
}
