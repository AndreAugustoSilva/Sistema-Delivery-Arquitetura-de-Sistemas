import { produtos } from './data/produtos.js';
import AuthViewModel from './viewmodels/AuthViewModel.js';
import CardapioViewModel from './viewmodels/CardapioViewModel.js';
import CarrinhoViewModel from './viewmodels/CarrinhoViewModel.js';
import PedidoViewModel from './viewmodels/PedidoViewModel.js';
import ConfiguracoesViewModel from './viewmodels/ConfiguracoesViewModel.js';
import LoginView from './views/LoginView.js';
import HomeView from './views/HomeView.js';
import CategoryView from './views/CategoryView.js';
import ProductView from './views/ProductView.js';
import CartDrawerView from './views/CartDrawerView.js';
import { FulfillmentView, AddressView, PaymentView } from './views/CheckoutView.js';
import PedidoView from './views/PedidoView.js';
import UsuarioView from './views/UsuarioView.js';
import ConfiguracoesView from './views/ConfiguracoesView.js';
import ConfirmationView from './views/ConfirmationView.js';
import { Storage, escapeHTML } from './utils/storage.js';
import { icon } from './utils/icons.js';

class DeliveryApp {
  constructor(root) {
    this.root = root;
    this.authVM = new AuthViewModel();
    this.catalogVM = new CardapioViewModel(produtos);
    this.cartVM = new CarrinhoViewModel();
    this.pedidoVM = new PedidoViewModel(this.cartVM, this.authVM);
    this.lastOrderStatuses = new Map(this.pedidoVM.state.pedidos.map((order) => [order.id, Number(order.statusIndex || 0)]));
    this.pedidoVM.subscribe((state) => this.handleOrderStatusNotifications(state.pedidos));
    this.settingsVM = new ConfiguracoesViewModel();
    this.currentView = null;
    this.drawerView = null;
    this.route = 'home';
    this.params = {};
    this.toastTimer = null;

    this.root.addEventListener('click', (event) => this.handleGlobalClick(event));
    this.root.addEventListener('submit', (event) => this.handleGlobalSubmit(event));
    this.cartVM.subscribe((state) => this.updateCartBadge(state.quantidade));
    this.applyTheme(this.settingsVM.state);
  }

  start() {
    if (this.authVM.state.isAuthenticated) this.renderShell();
    else this.renderLogin();
  }

  renderLogin() {
    this.currentView?.unmount();
    this.drawerView?.unmount();
    this.drawerView = null;
    this.root.innerHTML = '';
    this.currentView = new LoginView({
      viewModel: this.authVM,
      onNavigate: (route, params) => this.navigate(route, params),
      onToast: (message) => this.showToast(message)
    });
    this.currentView.mount(this.root);
  }

  renderShell() {
    this.currentView?.unmount();
    this.root.innerHTML = `
      <div class="app-shell">
        <aside class="sidebar" id="sidebar">
          <button class="sidebar-brand" data-app-nav="home" aria-label="Ir para o início"><span class="brand-mark">fj</span><span>Fome<span>Já</span></span></button>
          <div class="sidebar-caption">MENU PRINCIPAL</div>
          <nav class="side-navigation" aria-label="Navegação principal">
            <button class="side-link" data-app-nav="home"><span class="side-icon">${icon('home')}</span><span>Início</span></button>
            <div class="side-divider"></div>
            <span class="side-group-label">CATEGORIAS</span>
            <button class="side-link" data-app-nav="Salgados"><span class="side-icon">${icon('sandwich')}</span><span>Salgados</span></button>
            <button class="side-link" data-app-nav="Doces"><span class="side-icon">${icon('cake')}</span><span>Doces</span></button>
            <button class="side-link" data-app-nav="Bebidas"><span class="side-icon">${icon('drink')}</span><span>Bebidas</span></button>
            <div class="side-divider"></div>
            <span class="side-group-label">SUA CONTA</span>
            <button class="side-link" data-app-nav="usuario"><span class="side-icon">${icon('user')}</span><span>Usuário</span></button>
            <button class="side-link" data-app-nav="configuracoes"><span class="side-icon">${icon('settings')}</span><span>Configurações</span></button>
          </nav>
          <div class="sidebar-bottom">
            <div class="sidebar-help"><span class="sidebar-help__icon">${icon('flame', '', 21)}</span><div><strong>Deu fome?</strong><small>Seu próximo pedido está pertinho.</small></div></div>
            <button class="side-link side-link--logout" data-app-action="logout"><span class="side-icon">${icon('logout')}</span><span>Sair da conta</span></button>
            <div class="sidebar-version">FomeJá · versão demonstrativa 1.8</div>
          </div>
        </aside>

        <button class="sidebar-backdrop" data-app-action="mobile-menu-close" aria-label="Fechar menu"></button>
        <div class="main-column">
          <header class="topbar">
            <div class="topbar-mobile-brand"><button class="icon-button mobile-menu" data-app-action="mobile-menu" aria-label="Abrir menu">${icon('menu')}</button><span class="brand-mark">fj</span> FomeJá</div>
            <form class="global-search" data-app-search role="search"><span>${icon('search')}</span><input type="search" name="q" placeholder="Busque por pizza, pastel, doce..." aria-label="Buscar produtos"><kbd>↵</kbd></form>
            <div class="topbar-actions"><button class="orders-shortcut" data-app-nav="pedidos"><span>${icon('orders')}</span><span>Meus pedidos</span></button><button class="cart-top-button" data-app-action="cart" aria-label="Abrir carrinho"><span class="cart-symbol">${icon('bag')}</span><span class="cart-top-label">Carrinho</span><b id="cart-badge">0</b></button><button class="avatar-button" data-app-nav="usuario" aria-label="Minha conta">${escapeHTML((this.authVM.state.currentUser?.nome || 'C').slice(0, 1).toUpperCase())}</button></div>
          </header>
          <main class="main-content" id="route-view" tabindex="-1"></main>
          <footer class="app-footer"><span>Feito para matar a fome. <b>FomeJá</b></span><span>Projeto acadêmico · MVVM com JavaScript puro</span></footer>
        </div>
        <div id="modal-root"></div>
        <div id="toast-root" aria-live="polite" aria-atomic="true"></div>
      </div>`;
    this.updateCartBadge(this.cartVM.state.quantidade);
    this.renderRoute();
  }

  navigate(route, params = {}) {
    if (!this.authVM.state.isAuthenticated && route !== 'login') {
      this.renderLogin();
      return;
    }
    if (!document.querySelector('.app-shell') && route !== 'login') this.renderShell();
    if (route === 'login') { this.authVM.logout(); this.renderLogin(); return; }
    this.route = route;
    this.params = params;
    this.drawerView?.unmount();
    this.drawerView = null;
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) modalRoot.innerHTML = '';
    this.renderRoute();
    this.updateNavigation();
    if (params.openCart) this.openCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  renderRoute() {
    const container = document.getElementById('route-view');
    if (!container) return;
    this.currentView?.unmount();
    const common = {
      onNavigate: (route, params) => this.navigate(route, params),
      onToast: (message) => this.showToast(message)
    };
    let view;
    switch (this.route) {
      case 'home':
        view = new HomeView({ catalogViewModel: this.catalogVM, cartViewModel: this.cartVM, ...common });
        break;
      case 'categoria':
        view = new CategoryView({ catalogViewModel: this.catalogVM, cartViewModel: this.cartVM, category: this.params.categoria || 'Salgados', ...common });
        break;
      case 'resultados':
        view = new CategoryView({ catalogViewModel: this.catalogVM, cartViewModel: this.cartVM, category: 'Resultados', search: this.params.query || '', ...common });
        break;
      case 'produto':
        view = new ProductView({ product: this.catalogVM.obterPorId(this.params.id), cartViewModel: this.cartVM, ...common });
        break;
      case 'checkout-modalidade':
        view = new FulfillmentView({ cartViewModel: this.cartVM, pedidoViewModel: this.pedidoVM, ...common });
        break;
      case 'checkout-endereco':
        view = new AddressView({ authViewModel: this.authVM, pedidoViewModel: this.pedidoVM, ...common });
        break;
      case 'checkout-pagamento':
        view = new PaymentView({ cartViewModel: this.cartVM, pedidoViewModel: this.pedidoVM, ...common });
        break;
      case 'pedido-confirmado':
        view = new ConfirmationView({ order: this.pedidoVM.obterPedido(this.params.id), ...common });
        break;
      case 'pedidos':
        view = new PedidoView({ pedidoViewModel: this.pedidoVM, authViewModel: this.authVM, ...common });
        break;
      case 'usuario':
        view = new UsuarioView({ authViewModel: this.authVM, pedidoViewModel: this.pedidoVM, ...common });
        break;
      case 'configuracoes':
        view = new ConfiguracoesView({ settingsViewModel: this.settingsVM, onThemeChange: (settings) => this.applyTheme(settings), ...common });
        break;
      default:
        view = new HomeView({ catalogViewModel: this.catalogVM, cartViewModel: this.cartVM, ...common });
        this.route = 'home';
    }
    this.currentView = view;
    view.mount(container);
    const titles = {
      home: 'Início', categoria: this.params.categoria || 'Cardápio', resultados: 'Busca', produto: 'Detalhes do produto',
      'checkout-modalidade': 'Recebimento', 'checkout-endereco': 'Endereço', 'checkout-pagamento': 'Pagamento',
      'pedido-confirmado': 'Pedido confirmado', pedidos: 'Meus pedidos', usuario: 'Minha conta', configuracoes: 'Configurações'
    };
    const title = document.querySelector('.main-content');
    if (title) title.setAttribute('aria-label', titles[this.route] || 'FomeJá');
  }

  updateNavigation() {
    const active = this.route === 'categoria' ? this.params.categoria : this.route;
    document.querySelectorAll('[data-app-nav]').forEach((button) => {
      const item = button.dataset.appNav;
      const selected = item === active || (item === 'home' && this.route === 'home');
      button.classList.toggle('is-active', selected);
      if (selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }

  updateCartBadge(quantity) {
    const badge = document.getElementById('cart-badge');
    if (badge) {
      badge.textContent = String(quantity);
      badge.classList.toggle('is-empty', quantity === 0);
      badge.setAttribute('aria-label', `${quantity} itens no carrinho`);
    }
  }

  openCart() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    this.drawerView?.unmount();
    this.drawerView = new CartDrawerView({
      cartViewModel: this.cartVM,
      onClose: () => { this.drawerView?.unmount(); this.drawerView = null; },
      onNavigate: (route, params) => this.navigate(route, params),
      onToast: (message) => this.showToast(message)
    });
    this.drawerView.mount(modalRoot);
  }

  handleOrderStatusNotifications(orders) {
    for (const order of orders) {
      const currentStatus = Number(order.statusIndex || 0);
      const previousStatus = this.lastOrderStatuses.get(order.id);
      if (previousStatus === undefined) {
        this.lastOrderStatuses.set(order.id, currentStatus);
        continue;
      }
      if (order.modalidade === 'entrega' && previousStatus < 3 && currentStatus >= 3) {
        this.showToast(`Pedido #${order.id} entregue! Bom apetite!`);
      }
      this.lastOrderStatuses.set(order.id, currentStatus);
    }
  }

  showToast(message) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    root.innerHTML = `<div class="toast-message toast-message--notification"><span>✓</span>${escapeHTML(message)}</div>`;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { root.innerHTML = ''; }, 4500);
  }

  applyTheme(settings) {
    document.body.dataset.theme = settings.tema || 'claro';
    document.body.classList.toggle('high-contrast', Boolean(settings.altoContraste));
  }

  handleGlobalClick(event) {
    const nav = event.target.closest('[data-app-nav]');
    if (nav) {
      const destination = nav.dataset.appNav;
      if (['Salgados', 'Doces', 'Bebidas'].includes(destination)) this.navigate('categoria', { categoria: destination });
      else this.navigate(destination);
      document.getElementById('sidebar')?.classList.remove('sidebar--open');
      return;
    }
    const action = event.target.closest('[data-app-action]')?.dataset.appAction;
    if (action === 'cart') this.openCart();
    if (action === 'logout') {
      this.authVM.logout();
      this.cartVM.limpar();
      this.renderLogin();
    }
    if (action === 'mobile-menu') document.getElementById('sidebar')?.classList.toggle('sidebar--open');
    if (action === 'mobile-menu-close') document.getElementById('sidebar')?.classList.remove('sidebar--open');
  }

  handleGlobalSubmit(event) {
    const form = event.target.closest('[data-app-search]');
    if (!form) return;
    event.preventDefault();
    const query = new FormData(form).get('q')?.toString().trim() || '';
    this.navigate('resultados', { query });
  }
}

const root = document.getElementById('app');
const app = new DeliveryApp(root);
app.start();
