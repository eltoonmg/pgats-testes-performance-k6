# Testes de Performance com k6

## Sobre o projeto

Este projeto foi desenvolvido como parte dos estudos da Pós-Graduação em Automação de Testes de Software (PGATS), com o objetivo de aplicar conceitos de testes de performance utilizando o **k6**.

Foram desenvolvidos três cenários de teste, contemplando operações de cadastro e consulta de produtos e categorias em uma API de e-commerce.

Os testes utilizam diferentes estratégias de geração de carga, autenticação, massa de dados, validações e métricas para avaliar o comportamento da aplicação.

## Tecnologias utilizadas

- [k6](https://grafana.com/docs/k6/latest/)
- JavaScript
- Node.js
- API de e-commerce utilizada nos exercícios da pós-graduação

## API utilizada

Para a execução dos testes de performance, foi utilizada a API de e-commerce desenvolvida para fins de estudo e prática de testes de carga.

**Repositório da API:**

[API de eCommerce — ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api)

A API disponibiliza os endpoints utilizados nos cenários de cadastro e consulta de produtos, cadastro de categorias e autenticação de usuários.

A aplicação foi executada localmente, utilizando como endereço padrão:

```text
http://localhost:3000
```

## Organização dos testes

### 1. Cadastro de produtos — Data Driven Test

O primeiro teste realiza o cadastro de produtos utilizando uma massa de dados externa, armazenada em um arquivo JSON.

**Principais implementações:**

- Utilização de `SharedArray` para leitura e compartilhamento da massa de dados do arquivo `fixtures/produtos.json`.
- Utilização da função `setup()` para realizar a autenticação antes da execução dos testes.
- Reaproveitamento do token retornado pelo login para autenticar as requisições de cadastro.
- Utilização de `__ITER` para percorrer os produtos disponíveis na massa de dados.
- Modularização da operação de cadastro por meio do helper `cadastrarProduto.js`.
- Utilização de `check()` para validar se o cadastro retornou HTTP 201.
- Utilização de `sleep(1)` como Think Time entre as iterações.
- Configuração de 4 usuários virtuais durante 5 segundos.

**Conceitos aplicados:** Data Driven Test, SharedArray, setup, reaproveitamento de dados entre requisições, checks, Think Time e modularização.

### 2. Consulta de produtos — Ramp-up, Ramp-down e métricas customizadas

O segundo teste realiza consultas de produtos, aplicando uma estratégia de aumento, sustentação e redução gradual da carga.

**Configuração de carga (stages):**

| Etapa | Duração | Usuários virtuais |
|---|---:|---:|
| Ramp-up | 5 segundos | 0 até 100 |
| Sustentação | 10 segundos | 100 |
| Ramp-down | 5 segundos | 100 até 0 |

**Métricas customizadas:**

Foram utilizadas as seguintes métricas do k6:

- `Trend`: registra a duração das requisições de consulta de produtos.
- `Counter`: contabiliza a quantidade de requisições realizadas.
- `Rate`: calcula a proporção de requisições consideradas falhas.
- `Gauge`: registra o tamanho do corpo da última resposta.

**Validações e critérios de aceitação (Thresholds):**

- `p(95)<850`: exige que o percentil 95 da duração das requisições fique abaixo de 850 ms.
- `http_req_failed rate<0.01`: permite menos de 1% de requisições com falha.
- `checks rate>0.99`: exige que mais de 99% das verificações sejam aprovadas.

Também foi configurado `abortOnFail` para interromper antecipadamente o teste caso o threshold de duração seja ultrapassado, após o período definido em `delayAbortEval`.

**Outros conceitos aplicados:**

- `check()` para validar o retorno HTTP 200.
- `sleep(1)` como Think Time.
- Modularização da consulta por meio do helper `consultarProdutos.js`.

### 3. Cadastro de categorias — Modelos de carga e geração dinâmica de dados

O terceiro teste realiza o cadastro de categorias utilizando dados gerados dinamicamente, evitando a repetição dos nomes durante as execuções.

**Geração dinâmica de dados:**

Foi desenvolvida a classe `GeradorDados`, responsável por gerar nomes de categorias dinamicamente por meio do método `gerarNomeCategoria()`.

Essa estratégia permite criar dados diferentes para as operações de cadastro, evitando conflitos decorrentes de nomes repetidos.

**Autenticação:**

- Utilização da função `setup()` para realizar o login antes da execução.
- Extração do token de autenticação da resposta.
- Reaproveitamento do token nas requisições de cadastro de categorias.

**Modelos de aplicação de carga:**

Foram configurados dois modelos de carga:

**Modelo fechado — constant-vus**

- 50 usuários virtuais.
- Duração de 30 segundos.
- A carga é baseada na quantidade de usuários virtuais, que executam iterações continuamente.

**Modelo aberto — constant-arrival-rate**

- Taxa de 20 iterações por segundo.
- Duração de 30 segundos.
- 30 VUs pré-alocados.
- Limite máximo de 50 VUs.
- A carga é baseada na taxa de chegada de iterações, independentemente do tempo de resposta da aplicação.

**Validações e critérios de aceitação (Thresholds):**

- `avg<400`: duração média das requisições inferior a 400 ms.
- `p(95)<800`: percentil 95 inferior a 800 ms.
- `http_req_failed rate<0.01`: menos de 1% de requisições com falha.
- `checks rate>0.99`: mais de 99% de verificações aprovadas.
- `dropped_iterations count<1`: nenhuma iteração descartada.

Também foram utilizados `check()` para validar o status HTTP 201 e o tempo individual da requisição inferior ou igual a 400 ms, além de `sleep(1)` como Think Time.

**Modularização:**

- `criarCategoria.js`: responsável pela requisição de cadastro.
- `login.js`: responsável pela autenticação.
- `GeradorDados.js`: responsável pela geração dinâmica dos dados.

## Dashboard e relatório dos testes

O k6 disponibiliza um dashboard web que permite acompanhar informações da execução dos testes de performance em tempo real.

Para habilitar o dashboard e exportar o relatório em HTML, foi utilizado o seguinte comando no **PowerShell**:

```powershell
$env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_PERIOD="2s"; $env:K6_WEB_DASHBOARD_EXPORT="html-report.html"; k6 run testMetricas.js
```

**Descrição dos parâmetros:**

- `K6_WEB_DASHBOARD="true"`: habilita o dashboard web do k6.
- `K6_WEB_DASHBOARD_PERIOD="2s"`: define o intervalo de atualização das informações do dashboard em 2 segundos.
- `K6_WEB_DASHBOARD_EXPORT="html-report.html"`: define o nome do arquivo HTML que será exportado com o relatório da execução.
- `k6 run testMetricas.js`: executa o script de teste `testMetricas.js`.

Durante a execução, o dashboard permite acompanhar métricas como duração das requisições, quantidade de requisições, usuários virtuais, iterações e falhas.

Ao final, o arquivo `html-report.html` fica disponível na pasta de execução para consulta dos resultados.

## Mapeamento dos requisitos do exercício

A tabela abaixo relaciona cada conceito solicitado com sua implementação nos testes.

| Requisito | Onde foi aplicado |
|---|---|
| Ramp-up e Ramp-down (stages) | Teste 2 — `stages` |
| Think Time (`sleep`) | Testes 1, 2 e 3 |
| Checks | Testes 1, 2 e 3 |
| Thresholds | Testes 2 e 3 |
| Geração dinâmica de dados | Teste 3 — `GeradorDados.js` |
| Reaproveitamento de dados de outra request | Testes 1 e 3 — token de autenticação |
| Variáveis de ambiente | Teste 1 — declaração de `BASE_URL` (necessário garantir sua utilização efetiva) |
| SharedArray e massa externa | Teste 1 — `fixtures/produtos.json` |
| Função `setup()` | Testes 1 e 3 |
| Métricas customizadas | Teste 2 — Trend, Counter, Rate e Gauge |
| Modelo fechado | Teste 3 — `constant-vus` |
| Modelo aberto | Teste 3 — `constant-arrival-rate` |
| Modularização | Testes 1, 2 e 3 — helpers e módulos reutilizáveis |

## Execução dos testes

O projeto utiliza o k6 para execução dos scripts.

Para executar um teste individual:

```bash
k6 run nome-do-teste.js
```

Para configurar a URL da API por variável de ambiente:

```powershell
k6 run -e BASE_URL=http://localhost:3000 nome-do-teste.js
```

A URL padrão utilizada nos exercícios é:

```text
http://localhost:3000
```

## Considerações finais

O projeto permitiu praticar diferentes estratégias de execução de testes de performance com k6, incluindo modelos de carga fechado e aberto, geração dinâmica de dados, leitura de massa externa, autenticação, métricas customizadas e critérios de aceitação.

Os cenários foram organizados de forma modular, buscando facilitar a reutilização de funções e a manutenção dos scripts de teste.
