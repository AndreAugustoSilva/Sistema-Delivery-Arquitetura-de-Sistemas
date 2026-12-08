import BaseViewModel from './BaseViewModel.js';
import { Storage, makeId } from '../utils/storage.js';

const USERS_KEY = 'fomeja_registered_users';
const SESSION_KEY = 'fomeja_session';
const DEMO_PROFILE_KEY = 'fomeja_demo_profile';

async function hashPassword(password) {
  // Hash local apenas para evitar salvar a senha em texto puro. Isso NÃO é autenticação segura.
  if (globalThis.crypto?.subtle && globalThis.TextEncoder) {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }
  // Fallback didático para ambientes sem Web Crypto. Nunca usar em produção.
  let hash = 2166136261;
  for (const char of password) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return `demo-${(hash >>> 0).toString(16)}`;
}

function normalizeUser(user) {
  if (!user) return null;
  const legacyAddress = user.endereco && user.endereco.rua ? user.endereco : null;
  const source = Array.isArray(user.enderecos) && user.enderecos.length
    ? user.enderecos
    : (legacyAddress ? [{ ...legacyAddress, apelido: legacyAddress.apelido || 'Endereço principal' }] : []);
  const enderecos = source.map((address, index) => ({
    ...address,
    id: address.id || `address-${user.id || 'user'}-${index + 1}`,
    apelido: address.apelido || (index === 0 ? 'Endereço principal' : `Endereço ${index + 1}`)
  }));
  const requestedDefault = user.enderecoPadraoId || legacyAddress?.id;
  const defaultAddress = enderecos.find((address) => address.id === requestedDefault) || enderecos[0] || null;
  return {
    ...user,
    enderecos,
    enderecoPadraoId: defaultAddress?.id || null,
    // Mantém `endereco` como alias do padrão para compatibilidade com versões anteriores.
    endereco: defaultAddress ? { ...defaultAddress } : null
  };
}

export default class AuthViewModel extends BaseViewModel {
  constructor() {
    const session = normalizeUser(Storage.get(SESSION_KEY, null));
    super({ currentUser: session, isAuthenticated: Boolean(session), error: '' });
    if (session) {
      Storage.set(SESSION_KEY, session);
      if (session.id === 'demo-001' && !Storage.get(DEMO_PROFILE_KEY, null)) {
        Storage.set(DEMO_PROFILE_KEY, session);
      }
    }
  }

  async login(email, password) {
    const normalizedEmail = String(email).trim().toLowerCase();
    if (normalizedEmail === 'cliente@fomeja.com' && password === 'fome123') {
      const demoProfile = Storage.get(DEMO_PROFILE_KEY, {
        id: 'demo-001', nome: 'Cliente FomeJá', email: normalizedEmail, telefone: '',
        endereco: null, enderecos: [], enderecoPadraoId: null
      });
      return this.startSession({ ...demoProfile, id: 'demo-001', email: normalizedEmail });
    }

    const users = Storage.get(USERS_KEY, []);
    const user = users.find((entry) => entry.email === normalizedEmail);
    if (!user || user.passwordHash !== await hashPassword(password)) {
      this.setState({ error: 'E-mail ou senha não conferem. Confira os dados e tente novamente.' });
      return { ok: false, error: this.state.error };
    }

    const { passwordHash, ...safeUser } = user;
    return this.startSession(safeUser);
  }

  async register({ nome, email, senha }) {
    const normalizedEmail = String(email).trim().toLowerCase();
    if (String(nome).trim().length < 2) return this.fail('Informe seu nome completo.');
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) return this.fail('Informe um e-mail válido.');
    if (String(senha).length < 6) return this.fail('A senha precisa ter pelo menos 6 caracteres.');

    const users = Storage.get(USERS_KEY, []);
    if (users.some((entry) => entry.email === normalizedEmail) || normalizedEmail === 'cliente@fomeja.com') {
      return this.fail('Já existe uma conta cadastrada com esse e-mail.');
    }

    const user = {
      id: makeId('user'), nome: String(nome).trim(), email: normalizedEmail,
      telefone: '', endereco: null, enderecos: [], enderecoPadraoId: null,
      passwordHash: await hashPassword(senha)
    };
    users.push(user);
    Storage.set(USERS_KEY, users);
    const { passwordHash, ...safeUser } = user;
    return this.startSession(safeUser);
  }

  startSession(user) {
    const normalized = normalizeUser(user);
    Storage.set(SESSION_KEY, normalized);
    this.setState({ currentUser: normalized, isAuthenticated: true, error: '' });
    return { ok: true, user: normalized };
  }

  fail(error) {
    this.setState({ error });
    return { ok: false, error };
  }

  updateProfile(patch) {
    if (!this.state.currentUser) return null;
    const updated = normalizeUser({ ...this.state.currentUser, ...patch });
    Storage.set(SESSION_KEY, updated);
    if (updated.id === 'demo-001') {
      Storage.set(DEMO_PROFILE_KEY, updated);
    } else {
      const users = Storage.get(USERS_KEY, []);
      const index = users.findIndex((entry) => entry.id === updated.id);
      if (index >= 0) {
        users[index] = { ...users[index], ...updated, passwordHash: users[index].passwordHash };
        Storage.set(USERS_KEY, users);
      }
    }
    this.setState({ currentUser: updated });
    return updated;
  }

  getAddresses() {
    return this.state.currentUser?.enderecos || [];
  }

  getDefaultAddress() {
    const user = this.state.currentUser;
    if (!user) return null;
    return user.enderecos?.find((address) => address.id === user.enderecoPadraoId) || user.enderecos?.[0] || null;
  }

  addAddress(address, { setDefault = false } = {}) {
    const user = this.state.currentUser;
    if (!user) return null;
    const enderecos = [...this.getAddresses()];
    const created = {
      ...address,
      id: address.id || makeId('address'),
      apelido: String(address.apelido || '').trim() || `Endereço ${enderecos.length + 1}`
    };
    enderecos.push(created);
    const shouldBeDefault = setDefault || !user.enderecoPadraoId;
    this.updateProfile({
      enderecos,
      enderecoPadraoId: shouldBeDefault ? created.id : user.enderecoPadraoId,
      endereco: shouldBeDefault ? created : this.getDefaultAddress()
    });
    return created;
  }

  setDefaultAddress(addressId) {
    const address = this.getAddresses().find((item) => item.id === addressId);
    if (!address) return false;
    this.updateProfile({ enderecoPadraoId: address.id, endereco: address });
    return true;
  }

  removeAddress(addressId) {
    const user = this.state.currentUser;
    if (!user) return false;
    const enderecos = this.getAddresses().filter((item) => item.id !== addressId);
    if (enderecos.length === this.getAddresses().length) return false;
    const nextDefault = enderecos.find((item) => item.id === user.enderecoPadraoId) || enderecos[0] || null;
    this.updateProfile({ enderecos, enderecoPadraoId: nextDefault?.id || null, endereco: nextDefault });
    return true;
  }

  logout() {
    Storage.remove(SESSION_KEY);
    this.setState({ currentUser: null, isAuthenticated: false, error: '' });
  }
}
