# Front-end do My Blockly Maze

Interface web da plataforma My Blockly Maze, feita com Next.js 16, React, TypeScript e Tailwind CSS. Pelo navegador, o usuário cria conta, desenha labirintos, publica, busca os de outras pessoas e joga.

O front consome a API de `blockly-back`. Na configuração local, espera a API em `http://localhost:3333`.

## Stack

- Next.js 16 (App Router), React e TypeScript
- Tailwind CSS, Radix UI e ícones do Lucide e do React Icons
- Blockly, no editor de blocos do jogo
- TanStack Query para dados da API, com o cliente gerado pelo Orval
- React Hook Form e Zod nos formulários

## Rodando localmente

Crie um `.env.local` na raiz de `blockly-front`:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3333
```

Deixe a API rodando (veja [`../blockly-back`](../blockly-back)) e então:

```bash
npm install
npm run dev
```

O front abre em `http://localhost:3000`. O editor pede uma tela de pelo menos 1115px de largura, e o jogo, 1024px. Em telas menores, aparece um aviso no lugar do editor.

## Cliente da API

`src/http/api.ts` é gerado pelo Orval a partir do OpenAPI do back-end. Não edite esse arquivo à mão. Para regenerar, a API precisa estar no ar e respondendo em `/docs/json`:

```bash
npx orval
```

Só é preciso regenerar quando rotas, parâmetros ou respostas mudam. O `customFetch` em `src/lib/fetch-client.ts` é escrito à mão: ele adiciona o token e transforma respostas de erro em `HttpError`, com o status e a mensagem da API.

## Scripts

- `npm run dev`: inicia o Next.js em desenvolvimento.
- `npm run build`: gera a build de produção.
- `npm run start`: roda a build de produção.
- `npm run lint`: roda o ESLint.
- `npm run lint:fix`: corrige o que o ESLint consegue resolver sozinho.

## Páginas

- `/`: labirintos publicados, com busca.
- `/search`: resultados da busca.
- `/login` e `/register`: entrar e criar conta.
- `/dashboard`: labirintos do usuário logado.
- `/mazes/create`: editor de labirintos.
- `/mazes/[id]`: detalhes de um labirinto.
- `/play/[id]`: o jogo.
- `/about`: sobre a plataforma.

## Editor de labirintos

Fica em `src/components/MazeBuilder`. Cada nível é uma grade de 12 por 14 casas. O clique esquerdo avança o tipo da casa (vazio, início, caminho, fim) e o direito volta. O botão "Ajuda" explica os controles.

Ao salvar, o editor confere cada nível antes de enviar. Precisa haver um início, um fim e caminho, o caminho precisa ligar os dois, e o trajeto mais curto precisa caber em 149 passos. Esse é o limite da animação do jogo. Os níveis com problema aparecem num modal, e clicar num deles leva até o nível. A API repete as mesmas checagens, e se ela recusar, a mensagem dela aparece num aviso.

## Jogo

Fica em `src/components/MazeGame`. O jogador arrasta blocos de movimento ("mover para frente", "virar"), de lógica ("se caminho", "se caminho… senão") e de repetição ("repetir até chegar"), e clica em Executar.

O botão "Ajuda" abre um modal com o passo a passo e os blocos. O mesmo modal tem o botão "Ver solução", que monta na área de trabalho um programa que resolve o nível atual. Ele tenta primeiro um programa com repetição: seguir em frente ou seguir a parede da direita ou da esquerda. Se nenhum funcionar no nível, usa a sequência mais curta de "mover" e "virar". Quem usa a solução em algum nível termina o labirinto sem que a partida conte nas execuções.

O cálculo está em `src/utils/maze-solver.ts`. O back-end tem uma cópia das mesmas regras em `blockly-back/src/utils/maze-solver.ts`, para validar os níveis. Se mudar o limite de passos ou a direção inicial do personagem, atualize os dois arquivos.

## Mídia do Blockly

O Blockly busca ícones, cursores e sons, como o sprite da lixeira, num endereço externo que hoje responde 404. Por isso esses arquivos ficam em `public/blockly-media`, e o jogo aponta para eles com a opção `media`. Ao atualizar o pacote `blockly`, copie de novo a pasta `node_modules/blockly/media` para `public/blockly-media`.

## Estrutura

```text
src/
  app/                   # Rotas do App Router
  components/            # Componentes compartilhados, editor (MazeBuilder) e jogo (MazeGame)
  actions/               # Server actions de autenticação e sessão
  hooks/                 # Hooks do TanStack Query (use-*.ts)
  http/                  # Cliente da API gerado pelo Orval
  lib/                   # fetch customizado, env e utilidades
  providers/             # Providers do React, como o QueryClient
  schemas/               # Schemas Zod do labirinto e dos níveis
  utils/                 # Helpers do editor e cálculo de solução dos labirintos
public/
  blockly-media/         # Mídia do Blockly servida localmente
  game/                  # Imagens e sons do jogo
```

## Back-end

O back-end fica em [`../blockly-back`](../blockly-back).
