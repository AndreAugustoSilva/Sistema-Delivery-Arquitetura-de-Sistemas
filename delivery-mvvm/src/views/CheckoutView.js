import BaseView from './BaseView.js';
import { escapeHTML, formatCurrency } from '../utils/storage.js';
import { icon } from '../utils/icons.js';

export class FulfillmentView extends BaseView {
  constructor({ cartViewModel, pedidoViewModel, ...options }) {
    super(options);
    this.cartViewModel = cartViewModel;
    this.pedidoViewModel = pedidoViewModel;
    this.mode = pedidoViewModel.state.modalidade || 'entrega';
  }

  render() {
    const summary = this.cartViewModel.obterResumo(this.mode);
    return `
      <div class="page-content checkout-page">
        <button class="back-link" data-action="back-cart">← Voltar ao carrinho</button>
        <div class="checkout-heading"><span class="eyebrow">ETAPA 1 DE 3</span><h1>Como você quer receber?</h1><p>Escolha a opção mais prática para você.</p></div>
        <div class="checkout-layout">
          <div class="checkout-main">
            <div class="choice-grid">
              <button class="choice-card ${this.mode === 'entrega' ? 'is-selected' : ''}" data-mode="entrega"><span class="choice-icon">${icon('bike', '', 25)}</span><span><strong>Receber em casa</strong><small>Levamos até você · 35–50 min</small></span><span class="choice-radio"></span></button>
              <button class="choice-card ${this.mode === 'retirada' ? 'is-selected' : ''}" data-mode="retirada"><span class="choice-icon">${icon('store', '', 25)}</span><span><strong>Retirar no local</strong><small>Busque seu pedido · 20–30 min</small></span><span class="choice-radio"></span></button>
            </div>
            <div class="checkout-info-note">${icon('info', '', 16)} <span>Os tempos são estimativas ilustrativas. O sistema não envia pedidos reais.</span></div>
            <button class="button button--primary" data-action="continue">Continuar <span>→</span></button>
          </div>
          <aside class="checkout-summary"><h3>Resumo do pedido</h3><div class="summary-line"><span>${summary.quantidade} item(ns)</span><strong>${formatCurrency(summary.subtotal)}</strong></div><div class="summary-line"><span>Desconto</span><strong class="discount-text">− ${formatCurrency(summary.desconto)}</strong></div><div class="summary-line"><span>${this.mode === 'entrega' ? 'Entrega' : 'Retirada'}</span><strong>${this.mode === 'entrega' ? formatCurrency(6.90) : 'Grátis'}</strong></div><div class="summary-total"><span>Total</span><strong>${formatCurrency(summary.total)}</strong></div></aside>
        </div>
      </div>`;
  }

  handleClick(event) {
    const target = event.target.closest('[data-action], [data-mode]');
    if (!target) return;
    if (target.dataset.mode) { this.mode = target.dataset.mode; this.update(); }
    if (target.dataset.action === 'back-cart') this.onNavigate('home', { openCart: true });
    if (target.dataset.action === 'continue') {
      this.pedidoViewModel.definirModalidade(this.mode);
      this.onNavigate(this.mode === 'entrega' ? 'checkout-endereco' : 'checkout-pagamento');
    }
  }
}

export class AddressView extends BaseView {
  constructor({ authViewModel, pedidoViewModel, ...options }) {
    super(options);
    this.authViewModel = authViewModel;
    this.pedidoViewModel = pedidoViewModel;
    const addresses = this.authViewModel.getAddresses();
    const defaultAddress = this.authViewModel.getDefaultAddress();
    const currentAddress = this.pedidoViewModel.state.endereco;
    const currentIsSaved = currentAddress && addresses.some((address) => address.id === currentAddress.id);
    this.temporaryAddress = currentAddress && !currentIsSaved ? currentAddress : null;
    this.selectedAddressId = (currentIsSaved ? currentAddress.id : defaultAddress?.id) || null;
    this.newAddressMode = Boolean(this.temporaryAddress) || !this.selectedAddressId || addresses.length === 0;
  }

  render() {
    const user = this.authViewModel.state.currentUser || {};
    const addresses = this.authViewModel.getAddresses();
    const selectedAddress = addresses.find((address) => address.id === this.selectedAddressId);
    const draft = this.temporaryAddress || {};
    return `
      <div class="page-content checkout-page">
        <button class="back-link" data-action="back">← Voltar</button>
        <div class="checkout-heading"><span class="eyebrow">ETAPA 2 DE 3</span><h1>Onde vamos entregar?</h1><p>Escolha um endereço salvo ou informe um novo local para este pedido.</p></div>

        ${addresses.length ? `
          <section class="checkout-addresses">
            <div class="form-section-title"><span>${icon('house', '', 20)}</span><div><strong>Endereços salvos</strong><small>Seu endereço padrão aparece selecionado automaticamente.</small></div></div>
            <div class="checkout-address-list">${addresses.map((address) => `
              <label class="checkout-address-option ${address.id === this.selectedAddressId && !this.newAddressMode ? 'is-selected' : ''}">
                <input type="radio" name="savedAddress" value="${escapeHTML(address.id)}" ${address.id === this.selectedAddressId && !this.newAddressMode ? 'checked' : ''}>
                <span class="checkout-address-option__icon">${address.id === user.enderecoPadraoId ? icon('house', '', 18) : icon('pin', '', 18)}</span>
                <span class="checkout-address-option__body"><strong>${escapeHTML(address.apelido || 'Endereço salvo')} ${address.id === user.enderecoPadraoId ? '<em>Padrão</em>' : ''}</strong><small>${escapeHTML([address.rua, address.complemento, address.bairro, address.cidade, address.cep].filter(Boolean).join(' · '))}</small>${address.recebedor ? `<small>Recebe: ${escapeHTML(address.recebedor)}</small>` : ''}</span>
                <span class="choice-radio"></span>
              </label>`).join('')}
            </div>
          </section>` : `<div class="address-empty-state address-empty-state--checkout"><span>${icon('pin', '', 22)}</span><div><strong>Você ainda não tem endereços salvos</strong><small>Cadastre um endereço agora. Você poderá salvá-lo no seu perfil para os próximos pedidos.</small></div></div>`}

        <div class="address-checkout-actions">
          ${addresses.length && !this.newAddressMode ? `<button class="button button--outline" data-action="new-address">＋ Cadastrar outro endereço</button><button class="button button--primary" data-action="use-saved-address" ${selectedAddress ? '' : 'disabled'}>Usar este endereço <span>→</span></button>` : ''}
        </div>

        ${this.newAddressMode ? `
          <form class="form-card address-form address-form--checkout" data-form="address">
            <div class="form-section-title"><span>${icon('plus', '', 20)}</span><div><strong>${addresses.length ? 'Cadastrar outro endereço' : 'Cadastrar endereço de entrega'}</strong><small>Informe o local em que este pedido deverá ser entregue.</small></div></div>
            ${addresses.length ? `<button class="text-button address-back-to-saved" type="button" data-action="saved-addresses">← Escolher um endereço salvo</button>` : ''}
            <label class="field-label">Apelido do endereço<input class="input" name="apelido" placeholder="Ex.: Casa, Trabalho, Faculdade" value="${escapeHTML(draft.apelido || 'Outro endereço')}"></label>
            <label class="field-label">Rua e número<input class="input" name="rua" placeholder="Ex.: Rua das Flores, 120" value="${escapeHTML(draft.rua || '')}" required></label>
            <div class="form-grid-two"><label class="field-label"><span class="field-label__heading">Bairro</span><input class="input" name="bairro" placeholder="Seu bairro" value="${escapeHTML(draft.bairro || '')}" required></label><label class="field-label"><span class="field-label__heading">Complemento <span class="optional">(opcional)</span></span><input class="input" name="complemento" placeholder="Apto, bloco, referência" value="${escapeHTML(draft.complemento || '')}"></label></div>
            <div class="form-grid-two"><label class="field-label"><span class="field-label__heading">Cidade</span><input class="input" name="cidade" placeholder="Sua cidade" value="${escapeHTML(draft.cidade || '')}" required></label><label class="field-label"><span class="field-label__heading">CEP</span><input class="input" name="cep" placeholder="00000-000" value="${escapeHTML(draft.cep || '')}" inputmode="numeric" required></label></div>
            <label class="field-label">Quem recebe?<input class="input" name="recebedor" value="${escapeHTML(draft.recebedor || user.nome || '')}" placeholder="Nome de quem vai receber" required></label>
            <label class="check-row"><input type="checkbox" name="salvarPerfil" checked><span>Salvar este endereço no meu perfil</span></label>
            <label class="check-row"><input type="checkbox" name="definirPadrao" ${addresses.length ? '' : 'checked'}><span>Definir também como meu endereço padrão</span></label>
            <button class="button button--primary" type="submit">Continuar para pagamento <span>→</span></button>
          </form>` : ''}
        <p class="privacy-note">${icon('lock', '', 13)} Ambiente demonstrativo: use endereços fictícios ou de teste. Os endereços salvos ficam apenas neste navegador.</p>
      </div>`;
  }

  handleClick(event) {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'back') this.onNavigate('checkout-modalidade');
    if (action === 'new-address') {
      this.newAddressMode = true;
      this.update();
    }
    if (action === 'saved-addresses') {
      this.newAddressMode = false;
      this.update();
    }
    if (action === 'use-saved-address') {
      const address = this.authViewModel.getAddresses().find((item) => item.id === this.selectedAddressId);
      if (!address) {
        this.onToast('Selecione um endereço salvo para continuar.');
        return;
      }
      this.pedidoViewModel.definirEndereco(address);
      this.onNavigate('checkout-pagamento');
    }
  }

  handleChange(event) {
    if (event.target.name === 'savedAddress') {
      this.selectedAddressId = event.target.value;
      this.newAddressMode = false;
      this.update();
    }
  }

  handleSubmit(event) {
    const form = event.target.closest('[data-form="address"]');
    if (!form) return;
    event.preventDefault();
    const data = new FormData(form);
    const formValues = Object.fromEntries(data.entries());
    this.temporaryAddress = { ...formValues };
    const { salvarPerfil: _save, definirPadrao: _default, ...address } = formValues;
    if (!String(address.rua || '').trim() || !String(address.bairro || '').trim() || !String(address.cidade || '').trim() || !String(address.cep || '').trim() || !String(address.recebedor || '').trim()) {
      this.onToast('Preencha rua, bairro, cidade, CEP e nome de quem recebe.');
      return;
    }

    let orderAddress = { ...address, id: `temporary-${Date.now()}` };
    const saveToProfile = data.get('salvarPerfil') === 'on';
    if (saveToProfile) {
      const isFirstAddress = this.authViewModel.getAddresses().length === 0;
      orderAddress = this.authViewModel.addAddress(address, {
        setDefault: data.get('definirPadrao') === 'on' || isFirstAddress
      });
    }
    this.pedidoViewModel.definirEndereco(orderAddress);
    this.onNavigate('checkout-pagamento');
  }
}

export class PaymentView extends BaseView {
  constructor({ cartViewModel, pedidoViewModel, ...options }) {
    super(options);
    this.cartViewModel = cartViewModel;
    this.pedidoViewModel = pedidoViewModel;
    this.method = 'pix';
    this.error = '';
  }

  render() {
    const summary = this.cartViewModel.obterResumo(this.pedidoViewModel.state.modalidade);
    const pickup = this.pedidoViewModel.state.modalidade === 'retirada';
    return `
      <div class="page-content checkout-page">
        <button class="back-link" data-action="back">← ${pickup ? 'Voltar à modalidade' : 'Voltar ao endereço'}</button>
        <div class="checkout-heading"><span class="eyebrow">${pickup ? 'ETAPA 2 DE 2' : 'ETAPA 3 DE 3'}</span><h1>Como prefere pagar?</h1><p>Escolha uma forma de pagamento para concluir a simulação.</p></div>
        ${this.error ? `<div class="alert alert--error">${escapeHTML(this.error)}</div>` : ''}
        <div class="checkout-layout">
          <div class="checkout-main">
            <div class="payment-options">
              <button class="payment-option ${this.method === 'pix' ? 'is-selected' : ''}" data-method="pix"><span class="payment-icon payment-icon--pix">◇</span><span><strong>Pix</strong><small>Confirmação simulada imediata</small></span><span class="choice-radio"></span></button>
              <button class="payment-option ${this.method === 'cartao' ? 'is-selected' : ''}" data-method="cartao"><span class="payment-icon">${icon('card', '', 22)}</span><span><strong>Cartão</strong><small>Crédito ou débito · simulação</small></span><span class="choice-radio"></span></button>
            </div>
            ${this.method === 'pix' ? `<div class="pix-demo"><div class="pix-symbol">◇</div><div><strong>Pagamento via Pix demonstrativo</strong><p>Ao confirmar, o sistema registrará um Pix fictício como aprovado. Nenhuma cobrança será realizada.</p><span class="pix-code">FOMEJA-PIX-${Date.now().toString().slice(-6)}</span></div></div>` : `<div class="form-card card-demo"><div class="form-section-title"><span>${icon('card', '', 20)}</span><div><strong>Cartão demonstrativo</strong><small>Informe apenas um nome e os 4 últimos dígitos fictícios.</small></div></div><label class="field-label">Nome no cartão<input class="input" name="nomeCartao" data-field="card-name" placeholder="NOME DE DEMONSTRAÇÃO"></label><label class="field-label">Últimos 4 dígitos<input class="input" name="finalCartao" data-field="card-last4" maxlength="4" inputmode="numeric" placeholder="1234"></label><p class="privacy-note">Não informe número completo, validade ou código de segurança de um cartão real.</p></div>`}
            <button class="button button--primary" data-action="pay">Confirmar pagamento simulado <span>→</span></button>
            <p class="payment-footnote">🔐 Ambiente acadêmico: não há integração com bancos, adquirentes ou serviços de pagamento.</p>
          </div>
          <aside class="checkout-summary"><h3>Resumo do pedido</h3><div class="summary-line"><span>${summary.quantidade} item(ns)</span><strong>${formatCurrency(summary.subtotal)}</strong></div><div class="summary-line"><span>Desconto</span><strong class="discount-text">− ${formatCurrency(summary.desconto)}</strong></div><div class="summary-line"><span>${pickup ? 'Retirada' : 'Entrega'}</span><strong>${pickup ? 'Grátis' : formatCurrency(6.90)}</strong></div><div class="summary-total"><span>Total</span><strong>${formatCurrency(summary.total)}</strong></div></aside>
        </div>
      </div>`;
  }

  handleClick(event) {
    const target = event.target.closest('[data-action], [data-method]');
    if (!target) return;
    if (target.dataset.method) { this.method = target.dataset.method; this.error = ''; this.update(); }
    if (target.dataset.action === 'back') this.onNavigate(this.pedidoViewModel.state.modalidade === 'entrega' ? 'checkout-endereco' : 'checkout-modalidade');
    if (target.dataset.action === 'pay') this.finalizar();
  }

  finalizar() {
    let nomeCartao = '';
    let finalCartao = '';
    if (this.method === 'cartao') {
      nomeCartao = this.container.querySelector('[data-field="card-name"]')?.value.trim() || '';
      finalCartao = this.container.querySelector('[data-field="card-last4"]')?.value.trim() || '';
      if (!nomeCartao || !/^\d{4}$/.test(finalCartao)) {
        this.error = 'Preencha o nome e quatro dígitos fictícios para continuar.';
        this.update();
        return;
      }
    }
    const result = this.pedidoViewModel.criarPedido({ pagamento: this.method, nomeCartao, finalCartao });
    if (!result.ok) { this.error = result.erro; this.update(); return; }
    this.onNavigate('pedido-confirmado', { id: result.pedido.id });
  }
}
