/** Classe base das Views: renderiza HTML e encaminha eventos às ViewModels. */
export default class BaseView {
  constructor({ viewModel = null, onNavigate = () => {}, onToast = () => {} } = {}) {
    this.viewModel = viewModel;
    this.onNavigate = onNavigate;
    this.onToast = onToast;
    this.container = null;
    this.unsubscribe = null;
    this._click = (event) => this.handleClick(event);
    this._input = (event) => this.handleInput(event);
    this._change = (event) => this.handleChange(event);
    this._submit = (event) => this.handleSubmit(event);
  }

  mount(container) {
    this.container = container;
    container.addEventListener('click', this._click);
    container.addEventListener('input', this._input);
    container.addEventListener('change', this._change);
    container.addEventListener('submit', this._submit);
    if (this.viewModel?.subscribe) this.unsubscribe = this.viewModel.subscribe(() => this.update());
    this.update();
  }

  update() {
    if (!this.container) return;
    const focused = this.container.querySelector('[data-focus-key]:focus');
    const focusKey = focused?.dataset.focusKey;
    const start = focused?.selectionStart;
    const end = focused?.selectionEnd;
    this.container.innerHTML = this.render();
    if (focusKey) {
      const next = this.container.querySelector(`[data-focus-key="${CSS.escape(focusKey)}"]`);
      if (next) {
        next.focus({ preventScroll: true });
        if (typeof start === 'number' && typeof end === 'number' && next.setSelectionRange) next.setSelectionRange(start, end);
      }
    }
    this.afterRender();
  }

  render() { return ''; }
  afterRender() {}
  handleClick() {}
  handleInput() {}
  handleChange() {}
  handleSubmit() {}

  unmount() {
    if (!this.container) return;
    this.unsubscribe?.();
    this.container.removeEventListener('click', this._click);
    this.container.removeEventListener('input', this._input);
    this.container.removeEventListener('change', this._change);
    this.container.removeEventListener('submit', this._submit);
    this.container.innerHTML = '';
    this.container = null;
  }
}
