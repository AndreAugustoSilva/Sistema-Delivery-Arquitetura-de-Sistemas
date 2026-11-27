import BaseView from './BaseView.js';
import { escapeHTML } from '../utils/storage.js';

export default class LoginView extends BaseView {
  constructor(options) {
    super(options);
    this.mode = 'login';
    this.localError = '';
  }

  render() {
    const registering = this.mode === 'register';
    const error = this.localError || this.viewModel.state.error;
    return `
      <main class="auth-screen">
        <section class="auth-visual" aria-label="Bem-vindo ao FomeJá">
          <div class="auth-brand"><span class="brand-mark">fj</span><span>Fome<span>Já</span></span></div>
          <div class="auth-visual__content">
            <span class="eyebrow eyebrow--light">SEU PRÓXIMO FAVORITO ESTÁ AQUI</span>
            <h1>A fome bateu?<br><em>A gente resolve.</em></h1>
            <p>Comida gostosa, ofertas quentinhas e aquele pedido que chega para melhorar o seu dia.</p>
            <div class="auth-food-card">
              <img src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&q=85" alt="Hambúrguer artesanal" onerror="this.src='assets/food-placeholder.svg'">
              <div><strong>Smash cheddar</strong><span>O queridinho da galera <b>★ 4,9</b></span></div>
              <span class="auth-food-price">R$ 29,90</span>
            </div>
          </div>
          <div class="auth-visual__footer"><span>Seu delivery de fast food, sem complicação.</span><span>HAMBÚRGUER · PIZZA · SOBREMESA</span></div>
        </section>

        <section class="auth-panel">
          <div class="auth-panel__top"><span class="auth-mobile-brand"><span class="brand-mark">fj</span> FomeJá</span><span class="secure-note">● Ambiente demonstrativo</span></div>
          <div class="auth-card">
            <span class="eyebrow">${registering ? 'VAMOS COMEÇAR?' : 'BOM TER VOCÊ POR AQUI'}</span>
            <h2>${registering ? 'Crie sua conta' : 'Entre na sua conta'}</h2>
            <p class="auth-lead">${registering ? 'Cadastre-se para descobrir seus próximos favoritos.' : 'Acesse para pedir suas comidas favoritas.'}</p>
            ${error ? `<div class="alert alert--error" role="alert">${escapeHTML(error)}</div>` : ''}
            <form data-form="auth" novalidate>
              ${registering ? `<label class="field-label">Seu nome<input class="input" name="nome" type="text" placeholder="Como podemos te chamar?" autocomplete="name" required minlength="2"></label>` : ''}
              <label class="field-label">E-mail<input class="input" name="email" type="email" placeholder="voce@email.com" autocomplete="email" required value="${registering ? '' : 'cliente@fomeja.com'}"></label>
              <label class="field-label">Senha<input class="input" name="senha" type="password" placeholder="${registering ? 'Pelo menos 6 caracteres' : 'Digite sua senha'}" autocomplete="${registering ? 'new-password' : 'current-password'}" required minlength="6" value="${registering ? '' : 'fome123'}"></label>
              ${registering ? `<label class="check-line"><input type="checkbox" name="termos" required><span>Estou ciente de que esta é uma demonstração acadêmica.</span></label>` : `<div class="auth-options"><span>Conta de demonstração</span><button type="button" class="text-button" data-action="fill-demo">Preencher acesso</button></div>`}
              <button class="button button--primary button--wide" type="submit">${registering ? 'Criar minha conta' : 'Entrar'} <span aria-hidden="true">→</span></button>
            </form>
            <p class="auth-switch">${registering ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'} <button type="button" class="text-button" data-action="toggle-auth">${registering ? 'Entrar' : 'Cadastre-se'}</button></p>
            <div class="demo-hint"><strong>✦ Acesso para demonstração</strong><span>E-mail: cliente@fomeja.com</span><span>Senha: fome123</span></div>
            <p class="auth-disclaimer">Projeto educacional sem autenticação, pagamento ou processamento de dados reais.</p>
          </div>
        </section>
      </main>`;
  }

  handleClick(event) {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'toggle-auth') {
      this.mode = this.mode === 'login' ? 'register' : 'login';
      this.localError = '';
      this.viewModel.setState({ error: '' });
    }
    if (action === 'fill-demo') this.update();
  }

  async handleSubmit(event) {
    const form = event.target.closest('[data-form="auth"]');
    if (!form) return;
    event.preventDefault();
    const data = new FormData(form);
    let result;
    if (this.mode === 'register') {
      if (!data.get('termos')) {
        this.localError = 'Marque a confirmação de que está usando uma demonstração acadêmica.';
        this.update();
        return;
      }
      result = await this.viewModel.register({ nome: data.get('nome'), email: data.get('email'), senha: data.get('senha') });
    } else {
      result = await this.viewModel.login(data.get('email'), data.get('senha'));
    }
    if (result.ok) this.onNavigate('home');
    else {
      this.localError = result.error || result.erro || 'Não foi possível concluir. Tente novamente.';
      this.update();
    }
  }
}
