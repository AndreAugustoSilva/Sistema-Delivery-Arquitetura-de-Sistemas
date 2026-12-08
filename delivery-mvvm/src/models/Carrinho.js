/** Entidade de domínio: Carrinho. Guarda itens e calcula os valores do pedido. */
export default class Carrinho {
  constructor() {
    this.itens = [];
    this.cupom = null;
  }

  adicionar(produto, quantidade = 1) {
    if (!produto?.disponivel) throw new Error('Este produto não está disponível.');
    const qtd = Math.max(1, Math.floor(Number(quantidade) || 1));
    const existente = this.itens.find((item) => item.produto.id === produto.id);
    if (existente) existente.quantidade += qtd;
    else this.itens.push({ produto, quantidade: qtd });
  }

  definirQuantidade(produtoId, quantidade) {
    const qtd = Math.floor(Number(quantidade));
    if (qtd <= 0) return this.remover(produtoId);
    const item = this.itens.find((entry) => entry.produto.id === String(produtoId));
    if (item) item.quantidade = qtd;
  }

  remover(produtoId) {
    this.itens = this.itens.filter((item) => item.produto.id !== String(produtoId));
  }

  limpar() {
    this.itens = [];
    this.cupom = null;
  }

  quantidadeTotal() {
    return this.itens.reduce((total, item) => total + item.quantidade, 0);
  }

  subtotal() {
    return this.itens.reduce((total, item) => total + item.produto.preco * item.quantidade, 0);
  }

  valorDesconto() {
    if (!this.cupom) return 0;
    if (this.cupom.tipo === 'percentual') {
      return Math.min(this.subtotal() * this.cupom.valor / 100, this.cupom.limite ?? Infinity);
    }
    return Math.min(this.cupom.valor, this.subtotal());
  }

  total(taxaEntrega = 0) {
    return Math.max(0, this.subtotal() - this.valorDesconto()) + taxaEntrega;
  }

  estaVazio() {
    return this.itens.length === 0;
  }

  snapshot() {
    return this.itens.map(({ produto, quantidade }) => ({
      id: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      imagem: produto.imagem,
      quantidade
    }));
  }
}
