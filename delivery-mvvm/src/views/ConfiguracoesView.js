import BaseView from './BaseView.js';
import { icon } from '../utils/icons.js';

export default class ConfiguracoesView extends BaseView {
  constructor({ settingsViewModel, onThemeChange, ...options }) {
    super({ viewModel: settingsViewModel, ...options });
    this.settingsViewModel = settingsViewModel;
    this.onThemeChange = onThemeChange;
  }

  render() {
    const settings = this.settingsViewModel.state;
    return `
      <div class="page-content settings-page">
        <div class="page-intro"><div><span class="eyebrow">PREFERÊNCIAS</span><h1>Configurações</h1><p>Personalize sua experiência no FomeJá.</p></div><span class="page-intro__emoji">${icon('settings', '', 27)}</span></div>
        <section class="settings-card"><div class="settings-card__heading"><span>${icon('settings', '', 20)}</span><div><strong>Aparência</strong><small>Escolha como prefere visualizar o aplicativo.</small></div></div>
          <div class="setting-row"><div><strong>Tema escuro</strong><small>Reduz o brilho da interface.</small></div><label class="switch"><input type="checkbox" data-setting="tema" ${settings.tema === 'escuro' ? 'checked' : ''}><span></span></label></div>
          <div class="setting-row"><div><strong>Alto contraste</strong><small>Realça textos e contornos para facilitar a leitura.</small></div><label class="switch"><input type="checkbox" data-setting="altoContraste" ${settings.altoContraste ? 'checked' : ''}><span></span></label></div>
        </section>
        <section class="settings-card"><div class="settings-card__heading"><span>${icon('info', '', 20)}</span><div><strong>Notificações</strong><small>Preferências ilustrativas de comunicação.</small></div></div>
          <div class="setting-row"><div><strong>Atualizações de pedido</strong><small>Exibir avisos nesta demonstração.</small></div><label class="switch"><input type="checkbox" data-setting="notificacoes" ${settings.notificacoes ? 'checked' : ''}><span></span></label></div>
        </section>
        <section class="settings-card settings-about"><div class="settings-card__heading"><span>${icon('info', '', 20)}</span><div><strong>Sobre o FomeJá</strong><small>Protótipo acadêmico para estudar arquitetura MVVM.</small></div></div><p>Versão 1.5.0 · HTML, CSS e JavaScript puro · Sem backend e sem banco de dados.</p><p class="muted">Pagamentos, entregas, avaliações e acompanhamento são simulações. Nenhuma transação ou solicitação real é realizada.</p></section>
      </div>`;
  }

  handleChange(event) {
    const setting = event.target.dataset.setting;
    if (!setting) return;
    const value = setting === 'tema' ? (event.target.checked ? 'escuro' : 'claro') : event.target.checked;
    this.settingsViewModel.atualizar({ [setting]: value });
    if (setting === 'tema' || setting === 'altoContraste') this.onThemeChange(this.settingsViewModel.state);
  }
}
