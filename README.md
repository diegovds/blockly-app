# My Blockly Maze

Monorepo da plataforma My Blockly Maze. O projeto tem um back-end em Fastify e um front-end em Next.js para criar, publicar, buscar e jogar labirintos feitos com Blockly.

## Projetos

- [`blockly-back`](./blockly-back): API com Fastify, Drizzle ORM, PostgreSQL, autenticação JWT, upload de imagens e documentação OpenAPI.
- [`blockly-front`](./blockly-front): aplicação web com Next.js, React, Tailwind CSS, Blockly e cliente de API gerado pelo Orval.

## Rodando o projeto completo

Abra dois terminais: um para o back-end e outro para o front-end.

No back-end:

```bash
cd blockly-back
npm install
docker compose up -d
npx drizzle-kit generate
npx drizzle-kit migrate
npx drizzle-kit push
npm run dev
```

No front-end:

```bash
cd blockly-front
npm install
npm run dev
```

Com a configuração padrão:

- Front-end: `http://localhost:3000`
- Back-end: `http://localhost:3333`
- Documentação da API: `http://localhost:3333/docs`

## Variáveis de ambiente

Back-end (`blockly-back/.env`):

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

Front-end (`blockly-front/.env.local`):

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3333
```

## Fluxo de desenvolvimento

1. Suba o banco e a API em `blockly-back`.
2. Abra a documentação em `/docs` se quiser testar as rotas diretamente.
3. Rode o front em `blockly-front`.
4. Se mudar contratos da API, regenere o cliente do front com `npx orval`.

As rotas de perfil (`GET /users`, `PATCH /users` e `DELETE /users`) exigem token JWT no header `Authorization`.

## Scripts úteis

Back-end:

- `npm run dev`
- `npm run migrate`
- `npm run seed`
- `npm run lint`

Front-end:

- `npm run dev`
- `npm run build`
- `npm run lint`
- `npx orval`

## Estrutura geral

```text
blockly-app/
  blockly-back/          # API
  blockly-front/         # Interface web
```
