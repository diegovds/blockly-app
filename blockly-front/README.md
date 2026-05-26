# Front-end do My Blockly Maze

Interface web da plataforma My Blockly Maze, construída com Next.js, React, TypeScript e Tailwind CSS. O usuário pode criar conta, fazer login, montar labirintos com Blockly, publicar desafios, buscar labirintos e jogar pelo navegador.

O front consome a API do projeto em `blockly-back`. Com a configuração local padrão, ele espera o back-end em `http://localhost:3333`.

## Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Blockly
- React Hook Form
- Zod
- TanStack React Query
- Orval
- Radix UI
- Lucide React

## Antes de começar

Crie um arquivo `.env.local` na raiz de `blockly-front`:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3333
```

Antes de iniciar o front, deixe a API rodando. Veja as instruções em [`../blockly-back`](../blockly-back).

## Rodando localmente

Instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse `http://localhost:3000`.

## Cliente da API

O arquivo `src/http/api.ts` é gerado pelo Orval a partir da documentação OpenAPI do back-end. Para regenerar esse cliente, a API precisa estar rodando e expondo `http://localhost:3333/docs/json`.

```bash
npx orval
```

## Scripts

- `npm run dev`: inicia o Next.js em desenvolvimento.
- `npm run build`: gera a build de produção.
- `npm run start`: roda a build de produção.
- `npm run lint`: roda o ESLint.
- `npm run lint:fix`: corrige problemas simples de lint.

## Páginas principais

- `/`: listagem e busca inicial de labirintos.
- `/search`: resultados de busca.
- `/login`: entrada do usuário.
- `/register`: criação de conta.
- `/dashboard`: labirintos do usuário autenticado.
- `/mazes/create`: criação de labirinto com o editor Blockly.
- `/mazes/[id]`: detalhes de um labirinto.
- `/play/[id]`: execução do labirinto.
- `/about`: informações sobre a plataforma.

## Estrutura

```text
src/
  app/                   # Rotas do App Router
  components/            # Componentes compartilhados e editor/jogo
  actions/               # Ações de autenticação e sessão
  http/                  # Cliente gerado da API
  lib/                   # Helpers, fetch customizado e utilidades
```

## Back-end

O back-end fica em [`../blockly-back`](../blockly-back).
