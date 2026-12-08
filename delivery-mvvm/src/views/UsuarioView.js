import BaseView from './BaseView.js';
import { escapeHTML } from '../utils/storage.js';
import { icon } from '../utils/icons.js';

function addressText(address) {
  return [address.rua, address.complemento, address.bairro, address.cidade, address.cep].filter(Boolean).join(' · ');
}

export default class UsuarioView extends BaseView {
  constructor({ authViewModel, pedidoViewModel, ...options }) {
    super(options);
    this.authViewModel = authViewModel;
    this.pedidoViewModel = pedidoViewModel;
    this.message = '';
    this.addressMessage = '';
  }

  render() {
    const user = this.authViewModel.state.currentUser || {};
    const addresses = this.authViewModel.getAddresses();
    const defaultId = user.enderecoPadraoId;
    const orders = this.pedidoViewModel.state.pedidos.filter((order) => order.cliente?.id === user.id).length;
    return `
      <div class="page-content account-page">
        <div class="page-intro"><div><span class="eyebrow">SUA CONTA</span><h1>Olá, ${escapeHTML((user.nome || 'pessoa').split(' ')[0])}!</h1><p>Gerencie seus dados e os endereços usados nos pedidos.</p></div><span class="page-intro__emoji">${icon('user', '', 27)}</span></div>
        <div class="account-stats"><div><span>${icon('receipt')}</span><strong>${orders}</strong><small>Pedidos feitos</small></div><div><span>${icon('flame')}</span><strong>FomeJá</strong><small>Clube do bom apetite</small></div><div><span>${icon('pin')}</span><strong>${addresses.length}</strong><small>Endereços salvos</small></div></div>

        <div class="account-layout">
          <div class="account-main-column">
            <form class="form-card account-form" data-form="profile">
              <div class="form-section-title"><span>${icon('user', '', 20)}</span><div><strong>Dados pessoais</strong><small>Atualize as informações exibidas nesta demonstração.</small></div></div>
              ${this.message ? `<div class="alert alert--success">${escapeHTML(this.message)}</div>` : ''}
              <label class="field-label">Nome<input class="input" name="nome" value="${escapeHTML(user.nome || '')}" required></label>
              <label class="field-label">E-mail<input class="input" value="${escapeHTML(user.email || '')}" disabled><small class="field-hint">O e-mail de acesso não pode ser alterado nesta demonstração.</small></label>
              <label class="field-label"><span class="field-label__heading">Telefone <span class="optional">(opcional)</span></span><input class="input" name="telefone" value="${escapeHTML(user.telefone || '')}" placeholder="(00) 00000-0000"></label>
              <button class="button button--primary" type="submit">Salvar dados pessoais</button>
            </form>

            <section class="address-book-section">
              <div class="address-book-heading"><div><span class="eyebrow">SEUS LOCAIS</span><h2>Meus endereços</h2><p>Defina um endereço padrão ou mantenha outros locais salvos para usar no checkout.</p></div><span class="page-intro__emoji">${icon('pin', '', 25)}</span></div>
              ${this.addressMessage ? `<div class="alert alert--success">${escapeHTML(this.addressMessage)}</div>` : ''}
              <div class="address-book-panel">
                ${addresses.length ? `<div class="saved-address-grid">${addresses.map((address) => `
                  <article class="saved-address-card ${address.id === defaultId ? 'is-default' : ''}">
                    <div class="saved-address-card__top"><span class="saved-address-icon">${address.id === defaultId ? icon('house', '', 19) : icon('pin', '', 19)}</span><div><strong>${escapeHTML(address.apelido)}</strong>${address.id === defaultId ? '<span class="default-address-badge">Padrão</span>' : ''}</div></div>
                    <p>${escapeHTML(addressText(address))}</p>
                    ${address.recebedor ? `<small>Recebe: ${escapeHTML(address.recebedor)}</small>` : ''}
                    <div class="saved-address-actions">
                      ${address.id !== defaultId ? `<button class="text-button" type="button" data-action="set-default-address" data-id="${escapeHTML(address.id)}">Definir como padrão</button>` : '<span class="muted">Usado automaticamente no checkout</span>'}
                      <button class="text-button text-button--danger" type="button" data-action="remove-address" data-id="${escapeHTML(address.id)}">Remover</button>
                    </div>
                  </article>`).join('')}</div>` : `<div class="address-empty-state"><span>${icon('house', '', 25)}</span><div><strong>Nenhum endereço salvo ainda</strong><small>Cadastre seu endereço principal para agilizar os próximos pedidos.</small></div></div>`}
              </div>
            </section>
          </div>

          <aside class="account-sidebar" aria-label="Adicionar endereço">
            <form class="form-card account-form address-add-form" data-form="profile-address">
              <div class="form-section-title"><span>${icon('plus', '', 20)}</span><div><strong>Adicionar novo endereço</strong><small>Você poderá escolher este local em qualquer pedido futuro.</small></div></div>
              <label class="field-label">Apelido do endereço<input class="input" name="apelido" placeholder="Ex.: Casa, Trabalho, Faculdade" required></label>
              <label class="field-label">Rua e número<input class="input" name="rua" placeholder="Rua, número" required></label>
              <div class="form-grid-two"><label class="field-label"><span class="field-label__heading">Bairro</span><input class="input" name="bairro" placeholder="Bairro" required></label><label class="field-label"><span class="field-label__heading">Cidade</span><input class="input" name="cidade" placeholder="Cidade" required></label></div>
              <div class="form-grid-two"><label class="field-label"><span class="field-label__heading">CEP</span><input class="input" name="cep" placeholder="00000-000" inputmode="numeric" required></label><label class="field-label"><span class="field-label__heading">Complemento <span class="optional">(opcional)</span></span><input class="input" name="complemento" placeholder="Apto, bloco ou referência"></label></div>
              <label class="field-label"><span class="field-label__heading">Quem recebe? <span class="optional">(opcional)</span></span><input class="input" name="recebedor" placeholder="Nome de quem recebe"></label>
              <label class="check-row"><input type="checkbox" name="definirPadrao" ${addresses.length ? '' : 'checked'}><span>Definir este como meu endereço padrão</span></label>
              <button class="button button--primary" type="submit">Salvar novo endereço</button>
            </form>
          </aside>
        </div>
        <p class="privacy-note account-privacy-note">Os dados ficam somente no armazenamento local deste navegador. Não use informações pessoais reais.</p>
      </div>`;
  }

  handleClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const id = button.dataset.id;
    if (button.dataset.action === 'set-default-address') {
      this.authViewModel.setDefaultAddress(id);
      this.addressMessage = 'Endereço padrão atualizado.';
      this.update();
    }
    if (button.dataset.action === 'remove-address') {
      this.authViewModel.removeAddress(id);
      this.addressMessage = 'Endereço removido. O próximo endereço disponível foi definido como padrão, se houver.';
      this.update();
    }
  }

  handleSubmit(event) {
    const profileForm = event.target.closest('[data-form="profile"]');
    if (profileForm) {
      event.preventDefault();
      const data = new FormData(profileForm);
      this.authViewModel.updateProfile({ nome: data.get('nome').trim(), telefone: data.get('telefone').trim() });
      this.message = 'Dados pessoais atualizados com sucesso!';
      this.update();
      return;
    }

    const addressForm = event.target.closest('[data-form="profile-address"]');
    if (!addressForm) return;
    event.preventDefault();
    const data = new FormData(addressForm);
    const values = Object.fromEntries(data.entries());
    const { definirPadrao: _default, ...address } = values;
    if (!address.rua.trim() || !address.bairro.trim() || !address.cidade.trim() || !address.cep.trim()) {
      this.onToast('Preencha rua, bairro, cidade e CEP.');
      return;
    }
    const created = this.authViewModel.addAddress(address, {
      setDefault: data.get('definirPadrao') === 'on' || this.authViewModel.getAddresses().length === 0
    });
    if (created) {
      this.addressMessage = `Endereço “${created.apelido}” salvo com sucesso.`;
      this.update();
    }
  }
}
