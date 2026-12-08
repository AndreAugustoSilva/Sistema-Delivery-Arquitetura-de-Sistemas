import BaseView from './BaseView.js';
import { productCard, sectionHeading, emptyState } from './components.js';
import { escapeHTML } from '../utils/storage.js';
import { icon } from '../utils/icons.js';

export default class CategoryView extends BaseView {
  constructor({ catalogViewModel, cartViewModel, category = 'Salgados', search = '', ...options }) {
    super({ viewModel: catalogViewModel, ...options });
    this.catalogViewModel = catalogViewModel;
    this.cartViewModel = cartViewModel;
    this.category = category;
    this.search = search;
    this.catalogViewModel.definirCategoria(category === 'Resultados' ? 'Todas' : category);
    if (search) this.catalogViewModel.definirBusca(search);
  }

  render() {
    const isSearch = this.category === 'Resultados';
    const products = this.catalogViewModel.obterProdutos({ categoria: isSearch ? 'Todas' : this.category });
    const subcategories = isSearch ? ['Todas'] : this.catalogViewModel.obterSubcategorias(this.category);
    const currentSub = this.catalogViewModel.state.subcategoria;
    const title = isSearch ? 'Resultados da busca' : this.category;
    return `
      <div class="page-content category-page">
        <div class="category-hero category-hero--${isSearch ? 'search' : this.category.toLowerCase()}">
          <div><span class="eyebrow">ESCOLHA SEU PRÓXIMO FAVORITO</span><h1>${escapeHTML(title)}</h1><p>${isSearch ? `Encontramos opções para “${escapeHTML(this.search)}”.` : this.category === 'Salgados' ? 'Crocantes, quentinhos e cheios de sabor.' : this.category === 'Doces' ? 'Uma pausa doce muda qualquer dia.' : 'O par perfeito para acompanhar seu pedido.'}</p></div>
          <span class="category-hero__emoji">${icon(isSearch ? 'search' : this.category === 'Salgados' ? 'sandwich' : this.category === 'Doces' ? 'cake' : 'drink', '', 42)}</span>
        </div>
        <div class="catalog-toolbar">
          <div><strong>${products.length} opções</strong><span class="muted"> para sua fome</span></div>
          <label class="sort-control"><span>Ordenar por</span><select class="select" data-field="sort"><option value="relevancia" ${this.catalogViewModel.state.ordenacao === 'relevancia' ? 'selected' : ''}>Recomendados</option><option value="avaliacao" ${this.catalogViewModel.state.ordenacao === 'avaliacao' ? 'selected' : ''}>Melhor avaliação</option><option value="menor-preco" ${this.catalogViewModel.state.ordenacao === 'menor-preco' ? 'selected' : ''}>Menor preço</option><option value="maior-preco" ${this.catalogViewModel.state.ordenacao === 'maior-preco' ? 'selected' : ''}>Maior preço</option></select></label>
        </div>
        <div class="filter-row" aria-label="Filtros de produtos">
          <span class="filter-label">Filtros:</span>
          <button class="filter-chip ${this.catalogViewModel.state.filtro === 'todos' ? 'is-active' : ''}" data-filter="todos">Todos</button>
          <button class="filter-chip ${this.catalogViewModel.state.filtro === 'ofertas' ? 'is-active' : ''}" data-filter="ofertas">${icon('tag', '', 14)} Em oferta</button>
          <button class="filter-chip ${this.catalogViewModel.state.filtro === 'avaliacao' ? 'is-active' : ''}" data-filter="avaliacao">★ Nota 4,8+</button>
          <label class="subcat-select"><span>Tipo</span><select class="select" data-field="subcategory">${subcategories.map((subcategory) => `<option value="${escapeHTML(subcategory)}" ${currentSub === subcategory ? 'selected' : ''}>${escapeHTML(subcategory)}</option>`).join('')}</select></label>
        </div>
        ${products.length ? `<div class="product-grid">${products.map((product) => productCard(product)).join('')}</div>` : emptyState(icon('sandwich', '', 36), 'Nenhum item encontrado', 'Tente mudar os filtros ou buscar por outro nome.', '<button class="button button--secondary" data-action="clear-filters">Limpar filtros</button>')}
      </div>`;
  }

  handleClick(event) {
    const target = event.target.closest('[data-action], [data-filter]');
    if (!target) return;
    if (target.dataset.action === 'open-product') this.onNavigate('produto', { id: target.dataset.id });
    if (target.dataset.action === 'quick-add') {
      const product = this.catalogViewModel.obterPorId(target.dataset.id);
      if (product) {
        this.cartViewModel.adicionar(product);
        this.onToast(`${product.nome} adicionado ao carrinho.`);
      }
    }
    if (target.dataset.action === 'clear-filters') {
      this.catalogViewModel.definirFiltro('todos');
      this.catalogViewModel.definirSubcategoria('Todas');
      this.catalogViewModel.definirBusca('');
    }
    if (target.dataset.filter) this.catalogViewModel.definirFiltro(target.dataset.filter);
  }

  handleChange(event) {
    if (event.target.matches('[data-field="sort"]')) this.catalogViewModel.definirOrdenacao(event.target.value);
    if (event.target.matches('[data-field="subcategory"]')) this.catalogViewModel.definirSubcategoria(event.target.value);
  }
}
