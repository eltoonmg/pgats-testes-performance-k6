import http from "k6/http";

const baseUrl = __ENV.BASE_URL || "http://localhost:3000";

function consultarProdutos() {
  return http.get(
    `${baseUrl}/products`,
    {
      headers: {
        "Content-Type": "application/json"
      },
    },
  );
}

export default consultarProdutos;
