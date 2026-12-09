import http from "k6/http";
import { sleep, check } from "k6";
import consultarProdutos from "./helpers/requests/consultarProdutos.js";
import { Trend, Counter, Rate, Gauge } from 'k6/metrics'

const getProdutosDuration = new Trend('get_Produtos_duration')
const getProdutosReqs = new Counter('get_Produtos_reqs')
const getProdutosFailed = new Rate('get_Produtos_failed')
const getProdutossLastBodyLength = new Gauge('get_Produtos_last_body_length')

export const options = {
  stages: [
    { duration: "5s", target: 100 },
    { duration: "10s", target: 100 },
    { duration: "5s", target: 0 },
  ],

  thresholds: {
     http_req_duration: [
      {
        threshold: "p(95)<850",
        abortOnFail: true,
        delayAbortEval: "10s",
      },
    ],
    http_req_failed: ["rate<0.01"],
    checks: ["rate>0.99"],
  }
};

export default function () {
  let res = consultarProdutos();
  check(res, { "status is 200": (res) => res.status === 200 });
  sleep(1);
  getProdutosDuration.add(res.timings.duration)
  getProdutosReqs.add(1)
  getProdutosFailed.add(res.status < 200 || res.status >= 400)
  getProdutossLastBodyLength.add(res.body.length)
}
