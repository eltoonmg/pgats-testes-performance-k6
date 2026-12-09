export default class GeradorDados {

  static gerarNomeCategoria() {
    const categorias = [
      "Eletrônicos",
      "Informática",
      "Acessórios",
      "Periféricos",
      "Móveis",
      "Esportes",
      "Livros"
    ];

    const categoria =
      categorias[Math.floor(Math.random() * categorias.length)];

    return `${categoria}-${Math.floor(Math.random() * 100000)}`;
  }
}