/**
 * Pequeno mecanismo de observação para demonstrar Data Binding com JavaScript puro.
 * A ViewModel publica mudanças e as Views inscritas reagem a elas.
 */
export default class Observable {
  constructor() {
    this.listeners = new Set();
  }

  subscribe(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('O observador precisa ser uma função.');
    }
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(payload) {
    this.listeners.forEach((listener) => listener(payload));
  }
}
