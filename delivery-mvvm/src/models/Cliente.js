/** Entidade de domínio: Cliente. Endereços podem ser salvos e um deles marcado como padrão. */
export default class Cliente {
  constructor({ id = null, nome, email, telefone = '', endereco = null, enderecos = [], enderecoPadraoId = null }) {
    this.id = id;
    this.nome = nome;
    this.email = email;
    this.telefone = telefone;
    this.enderecos = Array.isArray(enderecos) ? enderecos : (endereco ? [endereco] : []);
    this.enderecoPadraoId = enderecoPadraoId || this.enderecos[0]?.id || null;
    this.endereco = this.enderecos.find((item) => item.id === this.enderecoPadraoId) || this.enderecos[0] || null;
  }

  atualizarPerfil({ nome, telefone, enderecos, enderecoPadraoId }) {
    if (nome?.trim()) this.nome = nome.trim();
    if (telefone !== undefined) this.telefone = telefone.trim();
    if (enderecos !== undefined) this.enderecos = [...enderecos];
    if (enderecoPadraoId !== undefined) this.enderecoPadraoId = enderecoPadraoId;
    this.endereco = this.enderecos.find((item) => item.id === this.enderecoPadraoId) || this.enderecos[0] || null;
  }
}
