import http from 'k6/http';
import { sleep, check } from 'k6';
import criarCategoria from './helpers/requests/criarCategoria.js';
import GeradorDados from './helpers/dataGenerator/GeradorDados.js';
import  realizarLogin  from './helpers/requests/login.js';

export function setup() {
  let resLogin = realizarLogin("admin@ecommerce.local", "123456")
   let token = resLogin.json('token');
  return  { token } ;
}

export const options = {
 scenarios: {
    modelo_fechado: {
      executor: "constant-vus",
      vus: 50,
      duration: "30s",
    },

    modelo_aberto: {
      executor: "constant-arrival-rate",
      rate: 20,
      timeUnit: "1s",
      duration: "30s",
      preAllocatedVUs: 30,
      maxVUs: 50,
    },
  },
  
  thresholds: {
    http_req_duration: ["avg<400", "p(95)<800"],
    http_req_failed: ["rate<0.01"],
    checks: ["rate>0.99"],
    dropped_iterations: ["count<1"],
  },
};

export default function(data) {
  const nomeCategoria  = GeradorDados.gerarNomeCategoria();

  let res = criarCategoria(nomeCategoria , data.token);

  check(res, { "O status deve ser 201": (res) => res.status === 201 ,  
                "tempo abaixo de 400ms": (res) => res.timings.duration <= 400,});
  sleep(1);
}
