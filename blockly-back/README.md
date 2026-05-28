# Back-end do My Blockly Maze

API da plataforma My Blockly Maze, feita com Fastify, TypeScript, Drizzle ORM e PostgreSQL. Ela cuida de cadastro, login, autenticação por JWT, CRUD de labirintos, upload de imagens e documentação OpenAPI.

Por padrão, a API roda em `http://localhost:3333`. A documentação fica em `http://localhost:3333/docs`.

## Stack

- Node.js
- TypeScript
- Fastify
- Drizzle ORM
- PostgreSQL
- Zod
- JWT
- Cloudinary ou armazenamento local para imagens
- Swagger/OpenAPI

## Antes de começar

Você precisa ter Node.js, npm e Docker instalados. O Docker é usado para subir o PostgreSQL local definido em `docker-compose.yml`.

Crie um arquivo `.env` na raiz de `blockly-back` com estas variáveis:

```env
PORT=3333
DATABASE_URL=postgresql://docker:docker@localhost:5432/blockly
JWT_SECRET_KEY=sua_chave_jwt
BASE_URL=http://localhost:3333
CORS_ORIGINS=http://localhost:3000,https://seu-front.vercel.app
STORAGE_DRIVER=local

# Use apenas se STORAGE_DRIVER=cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

`STORAGE_DRIVER` aceita `local` ou `cloudinary`. Em modo local, as imagens ficam disponíveis pela rota `/uploads`.

## Rodando localmente

Instale as dependências:

```bash
npm install
```

Suba o banco:

```bash
docker compose up -d
```

Rode as migrações:

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
npx drizzle-kit push
```

Se quiser popular o banco com dados iniciais:

```bash
npm run seed
```

Inicie a API:

```bash
npm run dev
```

Depois disso, acesse:

- API: `http://localhost:3333`
- Docs: `http://localhost:3333/docs`

## Scripts

- `npm run dev`: inicia o servidor em modo desenvolvimento.
- `npm run migrate`: aplica as migrações do Drizzle.
- `npm run seed`: cria dados iniciais.
- `npm run lint`: roda o ESLint.
- `npm run lint:fix`: corrige problemas simples de lint.

## Rotas principais

- `POST /users`: cria uma conta.
- `POST /users/login`: autentica o usuário e retorna um token JWT.
- `GET /users`: retorna o perfil do usuário autenticado.
- `PATCH /users`: atualiza o perfil. Requer autenticação.
- `DELETE /users`: remove a conta. Requer autenticação.
- `GET /mazes`: lista labirintos com paginação.
- `GET /mazes/search`: busca labirintos por nome ou código.
- `GET /mazes/:id`: busca um labirinto específico.
- `POST /mazes`: cria um labirinto. Requer autenticação.
- `PATCH /mazes/:id`: atualiza um labirinto. Requer autenticação.
- `DELETE /mazes/:id`: remove um labirinto. Requer autenticação.
- `POST /mazes/:id/play-sessions`: gera um token de sessão de jogo para o labirinto.

## Estrutura

```text
src/
  app.ts                 # Configuração do Fastify, plugins e Swagger
  server.ts              # Entrada do servidor
  config/                # Leitura e validação de variáveis de ambiente
  db/                    # Cliente, schema e migrações
  middlewares/           # Autenticação
  modules/               # Users e mazes
  routes/                # Registro das rotas
  scripts/               # Migração e seed
  utils/                 # Upload e erros da aplicação
```

## Front-end

O front-end fica em [`../blockly-front`](../blockly-front).
