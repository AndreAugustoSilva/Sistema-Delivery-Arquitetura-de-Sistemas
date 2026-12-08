import BaseViewModel from './BaseViewModel.js';
import { Storage } from '../utils/storage.js';

const KEY = 'fomeja_settings';

export default class ConfiguracoesViewModel extends BaseViewModel {
  constructor() {
    super(Storage.get(KEY, { tema: 'claro', altoContraste: false, notificacoes: true }));
  }

  atualizar(patch) {
    const next = { ...this.state, ...patch };
    Storage.set(KEY, next);
    this.setState(next);
  }
}
