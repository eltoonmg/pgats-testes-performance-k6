import http from "k6/http";

const baseUrl = __ENV.BASE_URL || "http://localhost:3000";

function cadastrarProdutos(nomeProduto, descricaoProduto, categoriaProduto,precoProduto,qtdStock, token) {
  return http.post(
    `${baseUrl}/products`,
    JSON.stringify({
      name: nomeProduto,
      description: descricaoProduto,
      categoryId: categoriaProduto,
      price: precoProduto,
      stock: qtdStock,
    }),
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
}

export default cadastrarProdutos;
