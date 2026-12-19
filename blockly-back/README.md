# Back-end do My Blockly Maze

API da plataforma My Blockly Maze, feita com Fastify, TypeScript, Drizzle ORM e PostgreSQL. Cuida de contas, login com JWT, labirintos, upload de imagens e da contagem de partidas concluídas.

Por padrão, a API roda em `http://localhost:3333`, com a documentação em `http://localhost:3333/docs`.

## Stack

- Node.js e TypeScript
- Fastify, com Swagger/OpenAPI
- Drizzle ORM e PostgreSQL
- Zod
- JWT
- Cloudinary ou disco local para as imagens

## Antes de começar

Você precisa de Node.js, npm e Docker. O Docker sobe o PostgreSQL definido em `docker-compose.yml`.

Crie um arquivo `.env` na raiz de `blockly-back`:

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

`STORAGE_DRIVER` aceita `local` ou `cloudinary`. No modo local, as imagens são servidas pela rota `/uploads`.

## Rodando localmente

```bash
npm install
docker compose up -d   # sobe o banco
npm run migrate        # aplica as migrações de src/db/migrations
npm run dev
```

Se você mudar o schema em `src/db/schema`, gere uma migração nova com `npx drizzle-kit generate` e aplique com `npm run migrate`. Na Vercel, o `vercel-build` aplica as migrações pendentes a cada deploy.

## Seed

`npm run seed` recria o banco com dados de exemplo: 5 autores e 25 labirintos, criados em datas diferentes e com números de jogadas variados. As imagens de fundo e as miniaturas são desenhadas pelo próprio script (`src/scripts/seed/`) e enviadas para o storage configurado, o Cloudinary ou a pasta `uploads/`.

Cada jogada concluída ganha a partida correspondente em `play_sessions`, e cada labirinto ganha também algumas partidas abandonadas, para o painel ter tentativas e taxa de conclusão. Os números vêm de um gerador com semente fixa (mulberry32), então duas execuções dão o mesmo resultado.

Os autores entram com a senha `blockly123`, ou com a de `SEED_USER_PASSWORD`. O e-mail de um deles é `lucas@email.com`; os outros estão em `src/scripts/seed/games.ts`.

O seed apaga todos os usuários e labirintos antes de recriar, e as imagens desses labirintos no storage. Com `STORAGE_DRIVER=cloudinary`, isso mexe na conta real do Cloudinary. Confira o `DATABASE_URL` antes de rodar.

## Scripts

- `npm run dev`: inicia a API em modo desenvolvimento, recarregando a cada mudança.
- `npm run migrate`: aplica as migrações pendentes.
- `npm run seed`: apaga o banco e recria os dados de exemplo (veja [Seed](#seed)).
- `npm run lint`: roda o ESLint.
- `npm run lint:fix`: corrige o que o ESLint consegue resolver sozinho.

## Rotas

Contas:

- `POST /users`: cria uma conta.
- `POST /users/login`: autentica e devolve um token JWT.
- `GET /users`, `PATCH /users` e `DELETE /users`: perfil do usuário logado, com os labirintos dele paginados. Exigem o token no header `Authorization`.
- `GET /users/stats`: estatísticas do painel do usuário logado. Devolve os totais (labirintos, jogadas concluídas, tentativas e taxa de conclusão), as jogadas concluídas por dia nos últimos 30 dias e os 5 labirintos mais jogados, com a miniatura de cada um. Os dias seguem o fuso de São Paulo. Exige token.

As rotas que exigem token respondem `401` se o token for inválido ou se a conta dele não existir mais, por exemplo depois de um seed. O front usa esse `401` para encerrar a sessão.

Labirintos:

- `GET /mazes`: lista paginada.
- `GET /mazes/search`: busca por nome ou código.
- `GET /mazes/:id`: um labirinto.
- `POST /mazes`: cria um labirinto. Exige token.
- `PATCH /mazes/:id`: edita um labirinto. Exige token.
- `DELETE /mazes/:id`: remove um labirinto. Exige token.

Partidas:

- `POST /mazes/:id/play-sessions`: abre uma partida e devolve um `playToken`. Cada partida aberta conta como uma tentativa nas estatísticas.
- `POST /mazes/:id/executions`: registra que a partida chegou ao fim. Recebe o `playToken` no corpo. Cada token vale uma vez e expira.

O front não registra a conclusão quando o jogador usa a solução automática em algum nível.

## Validação dos níveis

Criar e editar labirintos passa pela mesma validação, em `src/modules/mazes/mazes.schema.ts`. Cada nível é uma grade de 12 linhas por 14 colunas, e cada célula vale `0` (parede), `1` (caminho), `2` (início) ou `3` (fim).

Um nível só é aceito se tiver pelo menos um caminho, exatamente um início e exatamente um fim. E precisa dar para concluí-lo no jogo:

- o caminho tem que ligar o início ao fim;
- o menor trajeto possível tem que caber em 149 passos, contando cada "mover" e cada "virar".

O limite vem da animação do jogo, que mostra no máximo 150 entradas de log, sendo a última a de chegada. Nenhum programa faz o personagem andar menos que o menor trajeto, com ou sem blocos de repetição. Então, se esse trajeto passa de 149, o nível é impossível. O cálculo fica em `src/utils/maze-solver.ts` e é uma cópia das regras de `blockly-front/src/utils/maze-solver.ts`. Mudou uma, mude a outra.

Quando a validação falha, a API responde `400` com uma mensagem que o front mostra para o usuário, como `Nível 3: o caminho não liga o início ao fim.` Erros de formato, que o front nunca gera, voltam como `Dados do labirinto inválidos.`

## Estrutura

```text
src/
  app.ts                 # Fastify, plugins e Swagger
  server.ts              # Entrada do servidor
  config/                # Variáveis de ambiente, validadas com Zod
  db/                    # Cliente, schema e migrações
  middlewares/           # Autenticação
  modules/               # users e mazes (rotas, controller, service, repository, schema)
  routes/                # Registro das rotas
  scripts/               # Migração e seed (seed/ tem os autores, mapas, cenas e partidas)
  utils/                 # Upload, erros e validação dos níveis
api/
  serverless.ts          # Adaptador para a Vercel
```

## Front-end

O front-end fica em [`../blockly-front`](../blockly-front).
