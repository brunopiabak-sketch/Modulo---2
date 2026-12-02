# Blog dos Professores — Tech Challenge (Fases 02 e 03)

Aplicação de blogging para professores e professoras da rede pública
publicarem suas aulas. Alunos leem, buscam e comentam os posts; docentes
autenticados criam, editam e excluem postagens.

| Fase | Entrega | Onde está |
|---|---|---|
| 02 | API REST em Node.js/Express + PostgreSQL, Docker e CI/CD | raiz do repositório (`src/`, `db/`, `tests/`) |
| 03 | Interface em React, login de professores e comentários | [`frontend/`](frontend/README.md) e autenticação/comentários na API |

## Arquitetura

```
 Navegador (React)
        │   /          arquivos estáticos
        │   /api/*     proxy
        ▼
 ┌─────────────────┐        ┌──────────────────────┐        ┌──────────────────┐
 │ web  (nginx:80) │──/api─►│ api (Node/Express)   │──SQL──►│ db (PostgreSQL)  │
 │ host: 8081      │        │ host: 3000           │        │ host: 5433       │
 └─────────────────┘        └──────────────────────┘        └──────────────────┘
```

- **web**: build do React servido pelo nginx. `/api/posts` é repassado para
  `http://api:3000/posts`, então front e API ficam na mesma origem e não é
  preciso configurar CORS.
- **api**: Express em camadas **rotas → controller → repository → banco**,
  com JWT nas rotas de escrita.
- **db**: PostgreSQL 16. `db/init.sql` (tabelas) e `db/seed.sql` (dados de
  exemplo) rodam na primeira vez que o volume é criado.

## Como rodar

### Com Docker (recomendado)

```bash
docker compose up --build
```

| Serviço | Endereço |
|---|---|
| Front-end | http://localhost:8081 |
| API | http://localhost:3000 |
| Swagger | http://localhost:3000/api-docs |
| PostgreSQL | `localhost:5433` (usuário, senha e banco: `blog`) |

**Login de demonstração:** `professor@escola.com` / `professor123`
(criado pelo `db/seed.sql`, junto com 5 aulas e alguns comentários).

- Para usar outra porta no front: `WEB_PORT=3001 docker compose up`.
- O `docker-compose.override.yml` roda a API em modo desenvolvimento (nodemon
  com `./src` montado). Para a imagem de produção:
  `docker compose -f docker-compose.yml up --build`.
- Se você já tinha o banco da fase 02, o `init.sql` não roda de novo. Para
  recriar tudo: `docker compose down -v` (apaga os dados). Para manter os
  posts: `docker compose exec api npm run migrate && docker compose exec api npm run seed`.

### Sem Docker

Precisa de Node.js 20+ para a API, Node.js 22.12+ para o front e um PostgreSQL.

```bash
# API
cp .env.example .env     # ajuste o Postgres e o JWT_SECRET
npm install
npm run migrate
npm run seed
npm run dev              # http://localhost:3000

# Front-end (outro terminal)
cd frontend
npm install
npm run dev              # http://localhost:5173
```

### Cadastrar professores

```bash
npm run user:create -- --name "Prof. Ana Lima" --email ana@escola.com --password senhaSegura
# com Docker:
docker compose exec api npm run user:create -- --name "Prof. Ana Lima" --email ana@escola.com --password senhaSegura
```

## Guia de uso

### Alunos (sem login)

1. A página inicial lista as aulas, da mais recente para a mais antiga, com
   título, autor, data e um resumo.
2. A busca filtra enquanto você digita, procurando no título e no conteúdo,
   sem diferenciar acentos ou maiúsculas. O termo fica na URL (`/?q=frações`).
3. Clique em uma aula para ler o conteúdo completo.
4. No fim da aula dá para deixar uma dúvida ou comentário, só com o nome.

### Professores

1. **Área do professor** → entrar com e-mail e senha.
2. **Painel** (`/painel`): todos os posts, com filtro, **Editar** e **Excluir**
   (a exclusão pede confirmação e apaga os comentários do post).
3. **Escrever**: título, autor (já vem com o nome do professor) e conteúdo.
   Uma linha em branco separa parágrafos; `Ctrl + Enter` publica.
4. **Editar**: abre o post com os dados atuais. Também há um botão "Editar"
   na própria página da aula.
5. Logado, o professor pode remover comentários na página da aula.
6. **Sair** fica no menu do avatar. A sessão expira em 8 horas.

O painel, a criação e a edição só abrem para quem está logado. Quem tenta
acessar essas páginas vai para o login e volta para onde estava.

## Front-end

React 19 + Vite, React Router, Styled Components, Context API, Formik + Yup.
Responsivo e acessível, com identidade visual própria (papel, verde-lousa e
marca-texto). Detalhes de estrutura, rotas, design e decisões em
**[frontend/README.md](frontend/README.md)**.

## Back-end (API)

### Estrutura

```
src/
  app.js                       Express: CORS, JSON, Swagger, rotas e erros
  server.js                    sobe o servidor
  config/                      conexão (db.js), Swagger, migrate e seed
  routes/                      posts, comments e auth (com a documentação OpenAPI)
  controllers/                 validação e respostas HTTP
  repositories/                SQL puro, sem ORM
  middlewares/auth.js          exige "Authorization: Bearer <token>"
  services/token.service.js    gera e valida o JWT
  utils/                       hash de senha (scrypt) e validação de id
  scripts/create-user.js       cadastro de professores pela linha de comando
db/
  init.sql                     tabelas
  seed.sql                     dados de demonstração
```

### Modelo de dados

| Tabela | Colunas |
|---|---|
| `posts` | `id`, `title`, `content`, `author`, `created_at`, `updated_at` |
| `users` | `id`, `name`, `email` (único), `password_hash`, `created_at` |
| `comments` | `id`, `post_id` → `posts.id` (apagado junto com o post), `author`, `content`, `created_at` |

### Endpoints

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/auth/login` | público | recebe `email` e `password`, devolve `{ token, user }` |
| GET | `/auth/me` | professor | dados do dono do token |
| GET | `/posts` | público | lista todos os posts |
| GET | `/posts/search?q=termo` | público | busca no título ou conteúdo |
| GET | `/posts/:id` | público | post completo |
| POST | `/posts` | **professor** | cria post (`title`, `content`, `author`) |
| PUT | `/posts/:id` | **professor** | edita post |
| DELETE | `/posts/:id` | **professor** | exclui post e comentários |
| GET | `/posts/:id/comments` | público | comentários do post |
| POST | `/posts/:id/comments` | público | novo comentário (`author`, `content`) |
| DELETE | `/posts/:id/comments/:commentId` | **professor** | remove comentário |
| GET | `/health` | público | health check |

Erros voltam como `{ "error": "mensagem" }`: `400` dados inválidos, `401` sem
token ou credenciais erradas, `404` não encontrado.

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"professor@escola.com","password":"professor123"}' | jq -r .token)

curl -X POST http://localhost:3000/posts \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Aula de Frações","content":"Hoje vamos aprender...","author":"Prof. Ana"}'

curl "http://localhost:3000/posts/search?q=fracoes"
```

A documentação interativa fica no Swagger (`/api-docs`, botão *Authorize*
para o token). Também há uma coleção do Postman em `postman/`; rode o request
"Login" primeiro para salvar o token.

### Variáveis de ambiente

| Variável | Uso |
|---|---|
| `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` | conexão com o banco |
| `JWT_SECRET` | segredo do token (obrigatório com `NODE_ENV=production`) |
| `JWT_EXPIRES_IN` | validade do token (padrão `8h`) |
| `CORS_ORIGIN` | origens liberadas, separadas por vírgula (vazio libera todas) |

## Testes

```bash
npm test                    # unitários com cobertura (mínimo de 20%)
npm run test:integration    # repository contra um PostgreSQL real
```

Os unitários testam as rotas de posts com o repository mockado, incluindo o
bloqueio sem token. Os de integração rodam o SQL de verdade. Localmente dá
para usar o banco do Docker, de preferência em uma base separada, porque os
testes apagam os posts:

```bash
docker compose exec db psql -U blog -d blogdb -c "CREATE DATABASE blogtest"
PGHOST=localhost PGPORT=5433 PGUSER=blog PGPASSWORD=blog PGDATABASE=blogtest npm run migrate
PGHOST=localhost PGPORT=5433 PGUSER=blog PGPASSWORD=blog PGDATABASE=blogtest npm run test:integration
```

## CI/CD

`.github/workflows/ci.yml` roda em push e pull request para `main`:

1. **unit-test**: testes unitários da API.
2. **integration-test**: sobe um PostgreSQL, aplica a migração e roda os testes de integração.
3. **frontend-build**: instala e gera o build do front-end.
4. **docker-build-push**: só em push para `main` e depois dos anteriores;
   publica no GitHub Container Registry as imagens `ghcr.io/<owner>/<repo>`
   (API) e `ghcr.io/<owner>/<repo>-web` (front), com as tags `latest` e o SHA
   do commit.

## Decisões e desafios

### Fase 02

- PostgreSQL com SQL puro (`pg`), sem ORM, já que o modelo é pequeno.
- `/posts/search` é registrada antes de `/posts/:id` para o Express não
  tratar `search` como id.

### Fase 03

- **Login também na API.** Esconder botões no React não impede ninguém de
  chamar `DELETE /posts/1` direto. Por isso a API passou a exigir token nas
  rotas de escrita, e o front só acompanha essa regra.
- **scrypt** (nativo do Node) para as senhas, evitando dependências com
  compilação nativa na imagem Alpine.
- **Token no `localStorage`**: simples e funciona bem com o proxy. O risco é
  XSS; o React escapa todo conteúdo e o token expira em 8 horas.
- **Proxy `/api`** no nginx e no Vite, para o front nunca depender da URL da
  API nem de CORS.
- **Busca sem acento**: alunos digitam "fracoes" em vez de "frações" e o
  `ILIKE` não encontrava. Usei a extensão `unaccent` do Postgres.
- **Logout em página protegida**: ao sair estando no painel, a rota protegida
  percebia o logout antes da navegação e mandava para o login. Resolvi
  aplicando as duas mudanças juntas com `startTransition`.
- **Comentários sem login**: os alunos não têm conta. Para evitar abuso há
  limite de tamanho e o professor pode remover comentários.
- **Visual próprio**: em vez de um template genérico, segui a ideia de
  caderno escolar (papel, verde-lousa e marca-texto), com tipografia
  editorial e foco em leitura confortável no celular.

<!--
Relato: como foi desenvolver o projeto sozinho, como organizei o trabalho
entre as fases, aprendizados e dificuldades durante o desenvolvimento.
-->
