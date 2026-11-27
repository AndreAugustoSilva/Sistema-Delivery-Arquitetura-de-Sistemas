/** Entidade de domínio: Pedido. O progresso temporal é acelerado para demonstração. */
export default class Pedido {
  constructor({
    id, cliente, itens, modalidade, endereco = null, pagamento, subtotal, desconto,
    taxaEntrega, total, statusIndex = 0, criadoEm = new Date().toISOString(),
    previsaoMinutos, simulacaoInicioEm = criadoEm, simulacaoDuracaoMs = 15000,
    simulacaoMinutosTotal = 35, concluidoEm = null
  }) {
    this.id = id;
    this.cliente = cliente;
    this.itens = itens;
    this.modalidade = modalidade;
    this.endereco = endereco;
    this.pagamento = pagamento;
    this.subtotal = subtotal;
    this.desconto = desconto;
    this.taxaEntrega = taxaEntrega;
    this.total = total;
    this.statusIndex = statusIndex;
    this.criadoEm = criadoEm;
    this.previsaoMinutos = previsaoMinutos;
    this.simulacaoInicioEm = simulacaoInicioEm;
    this.simulacaoDuracaoMs = simulacaoDuracaoMs;
    this.simulacaoMinutosTotal = simulacaoMinutosTotal;
    this.concluidoEm = concluidoEm;
  }

  etapas() {
    return this.modalidade === 'retirada'
      ? ['Pedido confirmado', 'Em preparo', 'Pronto para retirada', 'Retirado']
      : ['Pedido confirmado', 'Em preparo', 'Saiu para entrega', 'Entregue'];
  }

  statusAtual() {
    return this.etapas()[this.statusIndex] ?? this.etapas()[0];
  }

  estaConcluido() {
    return this.statusIndex >= this.etapas().length - 1;
  }

  toJSON() {
    return {
      id: this.id,
      cliente: this.cliente,
      itens: this.itens,
      modalidade: this.modalidade,
      endereco: this.endereco,
      pagamento: this.pagamento,
      subtotal: this.subtotal,
      desconto: this.desconto,
      taxaEntrega: this.taxaEntrega,
      total: this.total,
      statusIndex: this.statusIndex,
      criadoEm: this.criadoEm,
      previsaoMinutos: this.previsaoMinutos,
      simulacaoInicioEm: this.simulacaoInicioEm,
      simulacaoDuracaoMs: this.simulacaoDuracaoMs,
      simulacaoMinutosTotal: this.simulacaoMinutosTotal,
      concluidoEm: this.concluidoEm
    };
  }
}
