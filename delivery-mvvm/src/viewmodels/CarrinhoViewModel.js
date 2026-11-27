import BaseViewModel from './BaseViewModel.js';
import Carrinho from '../models/Carrinho.js';

const CUPONS = {
  FOME10: { codigo: 'FOME10', tipo: 'percentual', valor: 10, limite: 15, descricao: '10% de desconto (até R$ 15)' },
  BEMVINDO5: { codigo: 'BEMVINDO5', tipo: 'fixo', valor: 5, descricao: 'R$ 5 de desconto' },
  DOCE15: { codigo: 'DOCE15', tipo: 'percentual', valor: 15, limite: 12, descricao: '15% de desconto (até R$ 12)' }
};

export default class CarrinhoViewModel extends BaseViewModel {
  constructor() {
    super({ itens: [], quantidade: 0, subtotal: 0, desconto: 0, cupom: null, taxaEntrega: 6.90, total: 0, mensagem: '' });
    this.carrinho = new Carrinho();
    this.publicarEstado();
  }

  adicionar(produto, quantidade = 1) {
    this.carrinho.adicionar(produto, quantidade);
    this.publicarEstado(`${produto.nome} adicionado ao carrinho.`);
  }

  definirQuantidade(produtoId, quantidade) {
    this.carrinho.definirQuantidade(produtoId, quantidade);
    this.publicarEstado();
  }

  remover(produtoId) {
    this.carrinho.remover(produtoId);
    this.publicarEstado('Produto removido do carrinho.');
  }

  aplicarCupom(codigo) {
    const cupom = CUPONS[String(codigo).trim().toUpperCase()];
    if (!cupom) return { ok: false, mensagem: 'Cupom não encontrado. Confira o código.' };
    if (this.carrinho.estaVazio()) return { ok: false, mensagem: 'Adicione produtos antes de aplicar um cupom.' };
    this.carrinho.cupom = cupom;
    this.publicarEstado(`Cupom ${cupom.codigo} aplicado!`);
    return { ok: true, mensagem: `${cupom.descricao} aplicado.` };
  }

  removerCupom() {
    this.carrinho.cupom = null;
    this.publicarEstado('Cupom removido.');
  }

  limpar() {
    this.carrinho.limpar();
    this.publicarEstado();
  }

  obterResumo(modalidade = 'entrega') {
    const taxaEntrega = modalidade === 'entrega' ? 6.90 : 0;
    return {
      itens: this.carrinho.snapshot(),
      quantidade: this.carrinho.quantidadeTotal(),
      subtotal: this.carrinho.subtotal(),
      desconto: this.carrinho.valorDesconto(),
      cupom: this.carrinho.cupom,
      taxaEntrega,
      total: this.carrinho.total(taxaEntrega)
    };
  }

  publicarEstado(mensagem = '') {
    this.setState({ ...this.obterResumo('entrega'), mensagem });
  }
}
