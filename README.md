# Blog API — Tech Challenge Fase 02

API REST para a aplicação de blogging usada por professores da rede pública
para publicar aulas. Back-end em Node.js/Express com persistência em
PostgreSQL. Sem autenticação (fora do escopo desta fase).

## Arquitetura

```
src/
  config/
    db.js            # pool de conexão com o Postgres (pg)
    migrate.js        # aplica db/init.sql no banco configurado
  repositories/
    posts.repository.js  # acesso a dados (SQL) da entidade post
  controllers/
    posts.controller.js  # regras de validação e orquestração das rotas
  routes/
    posts.routes.js   # definição dos endpoints REST
  app.js               # configuração do Express (middlewares, rotas, erros)
  server.js            # ponto de entrada, sobe o servidor HTTP
db/
  init.sql             # DDL da tabela posts
tests/
  posts.test.js                     # testes unitários do controller (repository mockado)
  integration/
    posts.repository.test.js        # testes de integração do repository contra um Postgres real
```

Camadas: **rotas → controller → repository → banco**. O controller não
conhece SQL; o repository não conhece HTTP. Isso permite testar o
controller mockando o repository, sem precisar de um banco real nos testes.

## Modelo de dados

Tabela única `posts`, sem relacionamentos e sem autenticação/autores como
entidade separada (autor é apenas um campo de texto):

| Coluna     | Tipo         | Descrição                  |
|------------|--------------|-----------------------------|
| id         | SERIAL PK    | identificador do post        |
| title      | VARCHAR(255) | título do post                |
| content    | TEXT         | conteúdo completo             |
| author     | VARCHAR(255) | nome do autor (texto livre)   |
| created_at | TIMESTAMP    | data de criação               |
| updated_at | TIMESTAMP    | data da última edição         |

## Endpoints

| Método | Rota            | Descrição                                              |
|--------|-----------------|----------------------------------------------------------|
| GET    | `/posts`        | Lista todos os posts (mais recentes primeiro)              |
| GET    | `/posts/search?q=termo` | Busca posts cujo título ou conteúdo contenham o termo |
| GET    | `/posts/:id`    | Retorna um post específico                                |
| POST   | `/posts`        | Cria um post (`title`, `content`, `author` no body)         |
| PUT    | `/posts/:id`    | Atualiza um post existente (`title`, `content`, `author`)   |
| DELETE | `/posts/:id`    | Remove um post                                              |
| GET    | `/health`       | Health check                                                |

Todos os campos `title`, `content` e `author` são obrigatórios em
`POST`/`PUT`; a ausência de qualquer um retorna `400`. IDs inexistentes
retornam `404`.

### Documentação interativa (Swagger)

Com a API rodando, a documentação OpenAPI fica disponível em:

- `http://localhost:3000/api-docs` — Swagger UI, com todos os endpoints,
  schemas (`Post`, `PostInput`) e a opção de executar requisições direto
  pelo navegador.
- `http://localhost:3000/api-docs.json` — a especificação OpenAPI 3.0 crua,
  útil para importar em outras ferramentas (Postman, Insomnia, etc.).

A especificação é gerada a partir de comentários JSDoc em
`src/routes/posts.routes.js` (`swagger-jsdoc`), então rota e documentação
nunca ficam dessincronizadas.

### Exemplos

```bash
# criar post
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Aula de Frações","content":"Hoje vamos aprender...","author":"Prof. Ana"}'

# buscar
curl "http://localhost:3000/posts/search?q=fra%C3%A7%C3%B5es"
```

## Rodando localmente

### Com Docker (recomendado)

O `Dockerfile` é multi-stage, com um estágio `development` (hot-reload via
`nodemon`) e um estágio `production` (imagem enxuta, a mesma publicada pelo
CI/CD). Isso garante que o container rodado em produção é essencialmente o
mesmo testado em desenvolvimento — só muda o que é instalado (`devDependencies`)
e o comando de start.

```bash
docker compose up --build
```

`docker-compose.override.yml` é carregado automaticamente junto com
`docker-compose.yml` e usa o estágio `development`, montando `./src` como
volume — qualquer alteração em `src/` reinicia o servidor via `nodemon` sem
precisar rebuildar a imagem. Sobe a API em `http://localhost:3000` e o
Postgres em `localhost:5433`, já aplicando `db/init.sql` na primeira
inicialização do container do banco.

Para rodar a imagem de **produção** localmente (a mesma que vai para o
registry no CI/CD), ignore o override:

```bash
docker compose -f docker-compose.yml up --build
```

### Sem Docker

Pré-requisitos: Node.js 20+, Postgres rodando localmente.

```bash
cp .env.example .env   # ajuste as credenciais se necessário
npm install
npm run migrate        # cria a tabela posts
npm run dev             # inicia com nodemon
```

## Testes

### Unitários

```bash
npm test
```

Executa os testes unitários (Jest + Supertest) e gera relatório de
cobertura. O repository é mockado (`jest.mock`), então os testes não
dependem de um banco de dados real. O limiar mínimo de cobertura
(`jest.config.js`) é 20%, conforme exigido pelo desafio.

### Integração (repository + Postgres real)

```bash
docker compose up -d db     # sobe apenas o banco (exposto em localhost:5433)
PGHOST=localhost PGPORT=5433 PGUSER=blog PGPASSWORD=blog PGDATABASE=blogdb npm run migrate
PGHOST=localhost PGPORT=5433 PGUSER=blog PGPASSWORD=blog PGDATABASE=blogdb npm run test:integration
```

Esses testes rodam as queries SQL do `posts.repository.js` de verdade
(criação, edição, exclusão e busca), cobrindo a lógica que os testes
unitários do controller não alcançam por mockarem o repository.

> O banco do `docker-compose.yml` é exposto na porta **5433** do host (não
> 5432) para não colidir com uma instância local de Postgres que já esteja
> rodando na máquina. A comunicação interna entre os serviços `api` e `db`
> continua na porta 5432 padrão, só a porta publicada no host muda.

## CI/CD

`.github/workflows/ci.yml` roda em push/PR para `main` com três jobs:

1. **unit-test**: instala dependências e executa `npm test` (com cobertura).
2. **integration-test**: sobe um Postgres como *service container*, aplica
   a migração e executa `npm run test:integration` contra o banco real.
3. **docker-build-push**: (somente em push para `main`, após os dois jobs
   de teste passarem) builda a imagem Docker e publica em
   `ghcr.io/<owner>/<repo>` com as tags `latest` e o SHA do commit,
   usando o `GITHUB_TOKEN` padrão do Actions (sem necessidade de secrets
   adicionais). Esse é o passo de deploy automatizado exigido pelo
   desafio — a imagem publicada fica pronta para ser puxada por qualquer
   ambiente (`docker pull ghcr.io/<owner>/<repo>:latest`).

## Desafios e decisões da equipe

- Optamos por **PostgreSQL** com SQL puro via `pg` (sem ORM) para manter o
  modelo de dados mínimo e explícito, já que o desafio pede apenas uma
  entidade (post).
- A busca (`/posts/search`) usa `ILIKE` para casar termos no título ou
  conteúdo de forma case-insensitive.
- A rota `/posts/search` é registrada antes de `/posts/:id` para evitar que
  o Express interprete `search` como um `:id`.
- Autenticação/autorização (professor vs. aluno) não foi implementada
  nesta fase, conforme escopo definido para este back-end; todos os
  endpoints estão publicamente acessíveis.
