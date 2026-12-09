import http from "k6/http";

const baseUrl = __ENV.BASE_URL || "http://localhost:3000";

function criarCategoria(nomeCategoria, token) {
  return http.post(
    `${baseUrl}/categories`,
    JSON.stringify({
      name: nomeCategoria,
    }),
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
}

export default criarCategoria;
