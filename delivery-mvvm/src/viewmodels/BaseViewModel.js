import Observable from '../core/Observable.js';

/** ViewModels herdam este comportamento para notificar as Views sobre mudanças. */
export default class BaseViewModel extends Observable {
  constructor(initialState = {}) {
    super();
    this.state = { ...initialState };
  }

  setState(patch) {
    this.state = { ...this.state, ...patch };
    this.notify(this.state);
  }
}
