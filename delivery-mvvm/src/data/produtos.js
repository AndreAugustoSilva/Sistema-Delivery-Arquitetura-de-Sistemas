import Produto from '../models/Produto.js';

// Catálogo fixo de demonstração. As imagens são servidas pelo Unsplash.
const catalogo = [
  {
    id: 'p01', nome: 'Smash cheddar', descricao: 'Pão brioche tostado, dois smash burgers, cheddar cremoso, cebola caramelizada e molho da casa.', preco: 29.90, precoAnterior: 36.90,
    categoria: 'Salgados', subcategoria: 'Hambúrgueres', imagem: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=85', avaliacao: 4.9, totalAvaliacoes: 328,
    etiquetas: ['Mais pedido', 'Oferta'], destaque: true,
    avaliacoes: [
      { nome: 'Marina R.', nota: 5, texto: 'Pão macio e cheddar na medida. Chegou quentinho!' },
      { nome: 'Lucas A.', nota: 5, texto: 'Muito saboroso, virou meu favorito.' },
      { nome: 'Bia M.', nota: 4, texto: 'Bem servido e gostoso. Recomendaria.' }
    ]
  },
  {
    id: 'p02', nome: 'Pizza calabresa', descricao: 'Molho artesanal, muçarela, calabresa fatiada, cebola roxa e orégano.', preco: 42.90, precoAnterior: 49.90,
    categoria: 'Salgados', subcategoria: 'Pizzas', imagem: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=85', avaliacao: 4.8, totalAvaliacoes: 214,
    etiquetas: ['Oferta da casa'], destaque: true,
    avaliacoes: [{ nome: 'Carlos P.', nota: 5, texto: 'Massa ótima e recheio generoso.' }, { nome: 'Nina S.', nota: 4, texto: 'Muito boa, pediria novamente.' }]
  },
  {
    id: 'p03', nome: 'Pizza marguerita', descricao: 'Muçarela, tomate fresco, manjericão e um fio de azeite.', preco: 39.90,
    categoria: 'Salgados', subcategoria: 'Pizzas', imagem: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=900&q=85', avaliacao: 4.7, totalAvaliacoes: 156,
    etiquetas: ['Vegetariano'], destaque: true,
    avaliacoes: [{ nome: 'Ana C.', nota: 5, texto: 'Leve e muito saborosa.' }, { nome: 'Rafa T.', nota: 4, texto: 'Ingredientes fresquinhos.' }]
  },
  {
    id: 'p04', nome: 'Pastel de carne', descricao: 'Massa sequinha e crocante, recheada com carne temperada e azeitonas.', preco: 12.90,
    categoria: 'Salgados', subcategoria: 'Pastéis', imagem: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900&q=85', avaliacao: 4.8, totalAvaliacoes: 97,
    etiquetas: ['Crocante'], destaque: false,
    avaliacoes: [{ nome: 'João V.', nota: 5, texto: 'Bem recheado e crocante.' }, { nome: 'Lia F.', nota: 5, texto: 'Chegou perfeito!' }]
  },
  {
    id: 'p05', nome: 'Coxinha cremosa', descricao: 'Massa leve, frango desfiado bem temperado e toque cremoso de requeijão.', preco: 8.90,
    categoria: 'Salgados', subcategoria: 'Salgados', imagem: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=900&q=85', avaliacao: 4.9, totalAvaliacoes: 189,
    etiquetas: ['Queridinha'], destaque: true,
    avaliacoes: [{ nome: 'Duda L.', nota: 5, texto: 'A melhor coxinha que já pedi.' }, { nome: 'Pedro G.', nota: 5, texto: 'Recheio caprichado.' }]
  },
  {
    id: 'p06', nome: 'Batata rústica', descricao: 'Batatas douradas com páprica, alecrim e maionese especial da casa.', preco: 16.90,
    categoria: 'Salgados', subcategoria: 'Acompanhamentos', imagem: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=900&q=85', avaliacao: 4.6, totalAvaliacoes: 121,
    etiquetas: ['Para compartilhar'], destaque: false,
    avaliacoes: [{ nome: 'Gui N.', nota: 5, texto: 'Ótimo acompanhamento.' }, { nome: 'Malu R.', nota: 4, texto: 'Temperinho muito bom.' }]
  },
  {
    id: 'p07', nome: 'Brownie com chocolate', descricao: 'Brownie úmido de chocolate, casquinha fina e gotas de chocolate meio amargo.', preco: 13.90,
    categoria: 'Doces', subcategoria: 'Sobremesas', imagem: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=900&q=85', avaliacao: 4.9, totalAvaliacoes: 242,
    etiquetas: ['Doce favorito'], destaque: true,
    avaliacoes: [{ nome: 'Lara P.', nota: 5, texto: 'Chocolate de verdade, maravilhoso.' }, { nome: 'Ivo M.', nota: 5, texto: 'Perfeito para fechar o pedido.' }]
  },
  {
    id: 'p08', nome: 'Cheesecake de frutas', descricao: 'Base crocante, creme suave e cobertura de frutas vermelhas.', preco: 17.90,
    categoria: 'Doces', subcategoria: 'Sobremesas', imagem: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=900&q=85', avaliacao: 4.8, totalAvaliacoes: 86,
    etiquetas: ['Feito na casa'], destaque: false,
    avaliacoes: [{ nome: 'Cris A.', nota: 5, texto: 'Cremoso e nada enjoativo.' }, { nome: 'Breno K.', nota: 4, texto: 'Muito gostoso.' }]
  },
  {
    id: 'p09', nome: 'Churros bites', descricao: 'Mini churros com açúcar e canela, acompanhados de doce de leite.', preco: 14.90,
    categoria: 'Doces', subcategoria: 'Sobremesas', imagem: 'https://images.unsplash.com/photo-1624371414361-e670edf4898d?w=900&q=85', avaliacao: 4.7, totalAvaliacoes: 74,
    etiquetas: ['Novidade'], destaque: false,
    avaliacoes: [{ nome: 'Léo B.', nota: 5, texto: 'O doce de leite é excelente.' }]
  },
  {
    id: 'p10', nome: 'Milk-shake de chocolate', descricao: 'Sorvete cremoso batido com chocolate e finalizado com calda.', preco: 19.90,
    categoria: 'Bebidas', subcategoria: 'Milk-shakes', imagem: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=900&q=85', avaliacao: 4.8, totalAvaliacoes: 143,
    etiquetas: ['Geladinho'], destaque: true,
    avaliacoes: [{ nome: 'Mari E.', nota: 5, texto: 'Bem cremoso e na temperatura ideal.' }, { nome: 'Theo C.', nota: 4, texto: 'Muito bom!' }]
  },
  {
    id: 'p11', nome: 'Suco natural de laranja', descricao: 'Suco feito na hora, com laranjas selecionadas. 400 ml.', preco: 9.90,
    categoria: 'Bebidas', subcategoria: 'Sucos', imagem: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=900&q=85', avaliacao: 4.7, totalAvaliacoes: 91,
    etiquetas: ['Natural'], destaque: false,
    avaliacoes: [{ nome: 'Nando S.', nota: 5, texto: 'Fresco e bem geladinho.' }]
  },
  {
    id: 'p12', nome: 'Refrigerante cola', descricao: 'Lata 350 ml, servida bem gelada.', preco: 6.90,
    categoria: 'Bebidas', subcategoria: 'Refrigerantes', imagem: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=900&q=85', avaliacao: 4.5, totalAvaliacoes: 64,
    etiquetas: ['350 ml'], destaque: false,
    avaliacoes: [{ nome: 'Rui D.', nota: 5, texto: 'Chegou bem gelado.' }]
  }
];

export const produtos = catalogo.map((dados) => new Produto(dados));
export const categorias = ['Salgados', 'Doces', 'Bebidas'];
