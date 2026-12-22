# My Blockly Maze

Plataforma para criar e jogar labirintos programados com blocos. Quem cria desenha os níveis numa grade e publica o labirinto. Quem joga monta um programa com blocos do Blockly para levar o personagem do início ao fim.

O repositório tem dois projetos:

- [`blockly-back`](./blockly-back): API em Fastify com Drizzle ORM, PostgreSQL, login por JWT, upload de imagens e documentação OpenAPI.
- [`blockly-front`](./blockly-front): aplicação em Next.js com React, Tailwind CSS e Blockly. O cliente da API é gerado pelo Orval.

## Rodando o projeto completo

Você vai precisar de Node.js, npm e Docker. Use dois terminais.

No primeiro, suba o banco e a API:

```bash
cd blockly-back
npm install
docker compose up -d
npm run migrate
npm run dev
```

No segundo, o front:

```bash
cd blockly-front
npm install
npm run dev
```

Com a configuração padrão, o front abre em `http://localhost:3000`, a API responde em `http://localhost:3333` e a documentação das rotas fica em `http://localhost:3333/docs`.

Para ter dados de exemplo, rode `npm run seed` em `blockly-back`. Ele cria 25 labirintos de 5 autores, com imagens e um histórico de partidas para as estatísticas do painel. Para entrar como um deles, use `lucas@email.com` com a senha `blockly123` (ou a que estiver em `SEED_USER_PASSWORD`). Cuidado: o seed apaga todos os usuários e labirintos do banco antes de recriar, e as imagens deles no storage.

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

# Opcional: senha dos usuários criados pelo seed (padrão: blockly123)
SEED_USER_PASSWORD=
```

Front-end (`blockly-front/.env.local`):

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3333
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

O `NEXT_PUBLIC_SITE_URL` é o endereço do próprio site, usado nas imagens dos links compartilhados. Sem ele, vale o domínio de produção.

## No dia a dia

Mudou o schema do banco? Gere a migração com `npx drizzle-kit generate` em `blockly-back` e aplique com `npm run migrate`. Em produção, na Vercel, as migrações rodam sozinhas no deploy do back-end (`vercel-build`).

Mudou rotas, parâmetros ou respostas da API? Com a API rodando, regenere o cliente do front com `npx orval` em `blockly-front`. Mudanças só em mensagens de erro ou em regras de validação não exigem isso.

As regras que dizem se um nível pode ser concluído existem nos dois projetos: em `blockly-front/src/utils/maze-solver.ts` e em `blockly-back/src/utils/maze-solver.ts`. Se mudar uma, mude a outra. Os detalhes estão no [README do back-end](./blockly-back#validação-dos-níveis).

## Scripts

Back-end: `npm run dev`, `npm run migrate`, `npm run seed`, `npm run lint`.

Front-end: `npm run dev`, `npm run build`, `npm run lint`, `npx orval`.

## Estrutura

```text
blockly-app/
  blockly-back/          # API
  blockly-front/         # Interface web
  scripts/               # Captura de screenshots para portfólio (Playwright)
```

O script de `scripts/` tira as capturas do portfólio: as telas no desktop e composições de três telas do celular. Ele precisa do back-end, com o seed aplicado, e do front rodando, e entra como `lucas@email.com`. As instruções de uso estão no topo de `scripts/take-screenshots.js`.
