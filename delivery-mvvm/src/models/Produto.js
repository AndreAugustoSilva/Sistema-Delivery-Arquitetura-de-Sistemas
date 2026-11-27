/** Entidade de domínio: Produto. Não conhece HTML nem elementos da interface. */
export default class Produto {
  constructor({ id, nome, descricao, preco, precoAnterior = null, categoria, subcategoria, imagem, avaliacao = 0, totalAvaliacoes = 0, etiquetas = [], destaque = false, disponivel = true, avaliacoes = [] }) {
    if (!id || !nome || !Number.isFinite(Number(preco))) {
      throw new Error('Produto precisa de id, nome e preço válido.');
    }

    this.id = String(id);
    this.nome = nome;
    this.descricao = descricao;
    this.preco = Number(preco);
    this.precoAnterior = precoAnterior === null ? null : Number(precoAnterior);
    this.categoria = categoria;
    this.subcategoria = subcategoria;
    this.imagem = imagem;
    this.avaliacao = Number(avaliacao);
    this.totalAvaliacoes = Number(totalAvaliacoes);
    this.etiquetas = [...etiquetas];
    this.destaque = Boolean(destaque);
    this.disponivel = Boolean(disponivel);
    this.avaliacoes = [...avaliacoes];
  }

  possuiDesconto() {
    return this.precoAnterior !== null && this.precoAnterior > this.preco;
  }

  percentualDesconto() {
    if (!this.possuiDesconto()) return 0;
    return Math.round((1 - this.preco / this.precoAnterior) * 100);
  }
}
