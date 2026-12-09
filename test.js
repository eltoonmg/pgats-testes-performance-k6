import http from 'k6/http';
import { sleep, check } from 'k6';
import  realizarLogin  from './helpers/requests/login.js';
import { SharedArray } from 'k6/data';
import cadastrarProdutos from './helpers/requests/cadastrarProduto.js';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000'

const produtos = new SharedArray('produtos', function () {
  return JSON.parse(open('./fixtures/produtos.json'));
});

export const options = {
  vus: 4,
  duration: '5s',
};

export function setup() {
  let resLogin = realizarLogin("admin@ecommerce.local", "123456")
   let token = resLogin.json('token');
  return  { token } ;
}

export default function(data) {
   const produto = produtos[__ITER % produtos.length];

  let res = cadastrarProdutos(
    produto.name,
    produto.description,
    produto.categoryId,
    produto.price,
    produto.stock,
    data.token
  );

  console.log(res)
  check(res, {
    "status is 201": (res) => res.status === 201
  });
  sleep(1);
}
