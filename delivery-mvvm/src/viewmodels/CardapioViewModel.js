import BaseViewModel from './BaseViewModel.js';

export default class CardapioViewModel extends BaseViewModel {
  constructor(produtos) {
    super({ busca: '', categoria: 'Todas', subcategoria: 'Todas', ordenacao: 'relevancia', filtro: 'todos' });
    this.produtos = produtos;
  }

  definirBusca(busca) {
    this.setState({ busca });
  }

  definirCategoria(categoria) {
    this.setState({ categoria, subcategoria: 'Todas', filtro: 'todos', busca: '' });
  }

  definirSubcategoria(subcategoria) {
    this.setState({ subcategoria });
  }

  definirOrdenacao(ordenacao) {
    this.setState({ ordenacao });
  }

  definirFiltro(filtro) {
    this.setState({ filtro });
  }

  obterPorId(id) {
    return this.produtos.find((produto) => produto.id === String(id)) ?? null;
  }

  obterProdutos({ categoria = this.state.categoria, subcategoria = this.state.subcategoria, busca = this.state.busca, filtro = this.state.filtro, ordenacao = this.state.ordenacao } = {}) {
    let lista = [...this.produtos];
    const termo = busca.trim().toLocaleLowerCase('pt-BR');

    if (categoria && categoria !== 'Todas') lista = lista.filter((produto) => produto.categoria === categoria);
    if (subcategoria && subcategoria !== 'Todas') lista = lista.filter((produto) => produto.subcategoria === subcategoria);
    if (termo) lista = lista.filter((produto) => `${produto.nome} ${produto.descricao} ${produto.subcategoria}`.toLocaleLowerCase('pt-BR').includes(termo));
    if (filtro === 'ofertas') lista = lista.filter((produto) => produto.possuiDesconto());
    if (filtro === 'avaliacao') lista = lista.filter((produto) => produto.avaliacao >= 4.8);

    if (ordenacao === 'menor-preco') lista.sort((a, b) => a.preco - b.preco);
    if (ordenacao === 'maior-preco') lista.sort((a, b) => b.preco - a.preco);
    if (ordenacao === 'avaliacao') lista.sort((a, b) => b.avaliacao - a.avaliacao);
    if (ordenacao === 'relevancia') lista.sort((a, b) => Number(b.destaque) - Number(a.destaque));
    return lista;
  }

  obterDestaques() {
    return this.produtos.filter((produto) => produto.destaque);
  }

  obterSecoesInicio() {
    return [
      { titulo: 'Ofertas do dia', subtitulo: 'Achados deliciosos com preço especial', produtos: this.produtos.filter((p) => p.possuiDesconto()) },
      { titulo: 'Pizzas', subtitulo: 'Para dividir — ou não', produtos: this.produtos.filter((p) => p.subcategoria === 'Pizzas') },
      { titulo: 'Pastéis e salgados', subtitulo: 'Crocância que dá vontade', produtos: this.produtos.filter((p) => ['Pastéis', 'Salgados', 'Acompanhamentos'].includes(p.subcategoria)) },
      { titulo: 'Doces', subtitulo: 'Um final feliz para a fome', produtos: this.produtos.filter((p) => p.categoria === 'Doces') },
      { titulo: 'Bebidas', subtitulo: 'A combinação perfeita', produtos: this.produtos.filter((p) => p.categoria === 'Bebidas') }
    ];
  }

  obterSubcategorias(categoria) {
    return ['Todas', ...new Set(this.produtos.filter((p) => p.categoria === categoria).map((p) => p.subcategoria))];
  }
}
