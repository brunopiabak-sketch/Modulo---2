# Front-end — Blog dos Professores (Fase 03)

Interface em React do blog. Alunos leem, buscam e comentam as aulas;
professores entram na área restrita para escrever, editar e excluir posts.
Consome a API Node.js que está na raiz deste repositório.

Para subir tudo junto (banco, API e front) veja o [README principal](../README.md).

## Tecnologias

- **React 19** com componentes funcionais e hooks, empacotado com **Vite**
- **React Router 7** para as rotas públicas e protegidas
- **Styled Components** para estilização, com um tema compartilhado
- **Context API** para a sessão do professor (`AuthContext`) e os avisos (`ToastContext`)
- **Formik + Yup** nos formulários de login, post e comentário
- **Fraunces** e **Public Sans** como fontes, servidas pelo próprio build (`@fontsource`)
- **nginx** para servir o build em produção e repassar `/api` para a API

## Rodando em desenvolvimento

Precisa do Node.js 22.12+ e da API rodando na porta 3000.

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

O Vite repassa `/api/*` para `http://localhost:3000/*`, então o front sempre
chama caminhos relativos e não precisa de CORS.

| Script | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção em `dist/` |
| `npm run preview` | serve o build localmente |

Variáveis opcionais (`.env.example`): `VITE_API_URL` (padrão `/api`) e
`VITE_PROXY_TARGET` (destino do proxy no `npm run dev`).

## Estrutura

```
src/
  main.jsx              providers: Router, Theme, Toast, Auth
  App.jsx               rotas
  services/             chamadas à API (api.js, posts.js, comments.js, auth.js)
  contexts/             AuthContext e ToastContext
  hooks/                useApi, useDebounce, useAutosize, usePageTitle
  pages/                uma página por rota
  components/           Header, UserMenu, PostItem, PostEditor, CommentSection,
                        ConfirmDialog, SearchField, ReadingProgress, Avatar...
  components/ui/        Button, TextField, Feedback (Alert, Skeleton, EmptyState)
  styles/               theme.js e GlobalStyle.js
  utils/format.js       datas, tempo de leitura, resumo e busca sem acento
```

## Rotas

| Rota | Página | Acesso |
|---|---|---|
| `/` e `/?q=termo` | lista de aulas com busca | público |
| `/posts/:id` | leitura da aula e comentários | público |
| `/login` | login do professor | público |
| `/painel` | lista de posts com editar e excluir | professor |
| `/painel/novo` | escrever post | professor |
| `/painel/editar/:id` | editar post | professor |

As rotas do painel ficam dentro de `<ProtectedRoute />`. Quem não está logado
vai para o login e, depois de entrar, volta para a página que tentou abrir.

## Como funciona

**API.** Tudo passa por `services/api.js`: monta a URL, envia o token no
header `Authorization`, converte erros em `ApiError` com mensagem em
português e, se uma requisição autenticada receber 401, encerra a sessão.

**Sessão.** O `AuthContext` guarda o token no `localStorage`. Ao abrir o app,
o token salvo é validado com `GET /auth/me`; enquanto isso as rotas
protegidas mostram "Verificando sua sessão". O logout e a navegação para a
home acontecem na mesma transição (`startTransition`), para a rota protegida
não mandar o usuário para o login no meio do caminho.

**Busca.** O termo vai para a URL (`/?q=`) depois de 300 ms sem digitar, o
que permite compartilhar a busca e usar o botão voltar. A requisição anterior
é cancelada com `AbortController`. O termo aparece grifado nos resultados,
inclusive quando digitado sem acento ("agua" grifa "água"). A tecla `/`
leva direto ao campo de busca.

**Formulários.** Formik controla estado e envio; Yup valida. Depois de uma
tentativa de envio com erro, o foco vai para o primeiro campo inválido.

**Feedback.** Ações concluídas (publicar, salvar, excluir, comentar, copiar
link) aparecem como avisos temporários no canto da tela. Carregamentos usam
*skeletons* no formato do conteúdo.

## Design

A identidade parte da ideia de um caderno escolar: fundo cor de papel, texto
em tinta escura, verde-lousa como cor principal e amarelo marca-texto para
destaques (logo, termos buscados, seleção de texto). Os títulos usam
Fraunces, uma serifada com cara editorial; o texto usa Public Sans, criada
para serviços públicos e muito legível em telas pequenas.

- **Home:** coluna lateral fixa com título, busca e contagem; lista editorial
  com a aula mais recente em destaque. Sem grade de cards.
- **Leitura:** largura confortável (~68 caracteres por linha), barra de
  progresso no topo, autor com avatar, tempo de leitura e botão para
  compartilhar o link.
- **Comentários:** campo compacto que cresce ao receber foco; o nome do aluno
  fica salvo para o próximo comentário; o novo comentário entra destacado.
- **Editor:** página limpa, sem caixas: título grande, conteúdo que cresce
  conforme o texto, contagem de palavras e barra de ações fixa no rodapé.
  `Ctrl + Enter` salva e a página avisa antes de fechar com alterações.
- **Painel:** lista com filtro por título ou autor; excluir pede confirmação.

### Responsividade

Mobile first, com quebras em 560, 800 e 1040 px. No celular o botão
"Escrever" vira só ícone, o painel empilha as ações, o diálogo de confirmação
abre como folha na parte de baixo e o atalho `/` some.

### Acessibilidade

- HTML semântico, link "Pular para o conteúdo" e título da aba por página
- Contraste AA nas combinações de cor do tema
- Campos com rótulo, `aria-invalid` e mensagem de erro associada
- Avisos em região `aria-live`; erros com `role="alert"`
- Diálogo com foco inicial em "Cancelar", `Esc` para fechar, foco preso no
  diálogo e o resto da página `inert`
- Animações desligadas quando o sistema pede `prefers-reduced-motion`

## Docker

O `Dockerfile` gera o build com Node e serve com nginx. O arquivo
`nginx/default.conf.template` repassa `/api/*` para `${API_URL}` (padrão
`http://api:3000`) e devolve o `index.html` para qualquer rota do React Router.

```bash
docker build -t blog-web ./frontend
docker run -p 8081:80 -e API_URL=http://host.docker.internal:3000 blog-web
```
