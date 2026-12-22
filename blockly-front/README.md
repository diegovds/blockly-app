# Front-end do My Blockly Maze

Interface web da plataforma My Blockly Maze, feita com Next.js 16, React, TypeScript e Tailwind CSS. Pelo navegador, o usuário cria conta, desenha labirintos, publica, busca os de outras pessoas e joga.

O front consome a API de `blockly-back`. Na configuração local, espera a API em `http://localhost:3333`.

## Stack

- Next.js 16 (App Router), React e TypeScript
- Tailwind CSS e ícones do Lucide
- Blockly, no editor de blocos do jogo
- TanStack Query para dados da API, com o cliente gerado pelo Orval
- React Hook Form e Zod nos formulários

## Rodando localmente

Crie um `.env.local` na raiz de `blockly-front`:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3333
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

O `NEXT_PUBLIC_SITE_URL` é o endereço do próprio site, usado nas imagens dos links compartilhados. Sem ele, vale o domínio de produção.

Deixe a API rodando (veja [`../blockly-back`](../blockly-back)) e então:

```bash
npm install
npm run dev
```

O front abre em `http://localhost:3000`. Todas as páginas funcionam no celular, inclusive o editor e o jogo: neles, a área do labirinto e o painel de blocos ficam um embaixo do outro.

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
- `/dashboard`: estatísticas e labirintos do usuário logado.
- `/mazes/create`: editor de labirintos.
- `/mazes/[id]`: detalhes de um labirinto.
- `/play/[id]`: o jogo.
- `/about`: sobre a plataforma.

## Painel

O `/dashboard` abre com as estatísticas dos labirintos do usuário (`GET /users/stats`): jogadas concluídas, tentativas e taxa de conclusão; um gráfico das jogadas por dia nos últimos 30 dias; e os 5 mais jogados, com uma barra proporcional às jogadas. O gráfico é um SVG feito à mão, sem biblioteca, com tooltip ao passar o mouse e uma tabela escondida para leitores de tela. A linha do gráfico e as barras animam ao aparecer, e as animações somem com "reduzir movimento" ligado no sistema.

Quem ainda não publicou nada vê só o convite para criar o primeiro jogo, sem painel zerado. Os componentes ficam em `src/app/dashboard/_components`.

## Navegação

A página das listas (home, painel e busca) fica na URL, como `?page=2`. Abrir um labirinto e voltar reabre a lista na mesma página e na mesma altura. Os links "← voltar" do app, como o "← Meus jogos", fazem o mesmo que o botão de voltar do navegador quando o destino é a página anterior, sem empilhar uma entrada nova no histórico (`src/lib/nav-history.ts` e `src/hooks/use-back-link.ts`). Já as navegações para frente sempre abrem a página no topo (`src/components/ScrollToTop.tsx`).

Cada rota com dados tem o próprio `loading.tsx`, com um esqueleto que repete o layout da página. Títulos e textos fixos aparecem prontos; só o que vem da API vira esqueleto.

Se o token guardado no cookie deixar de valer, por exemplo porque a conta foi apagada, o front limpa a sessão e a navbar volta ao estado de deslogado.

## Editor de labirintos

Fica em `src/components/MazeBuilder`. Cada nível é uma grade de 12 por 14 casas. O clique esquerdo avança o tipo da casa (vazio, início, caminho, fim) e o direito volta; no celular, o toque faz o papel do clique esquerdo. O botão "Ajuda" explica os controles.

Ao salvar, o editor confere cada nível antes de enviar. Precisa haver um início, um fim e caminho, o caminho precisa ligar os dois, e o trajeto mais curto precisa caber em 149 passos. Esse é o limite da animação do jogo. Os níveis com problema aparecem num modal, e clicar num deles leva até o nível. A API repete as mesmas checagens, e se ela recusar, a mensagem dela aparece num aviso.

## Jogo

Fica em `src/components/MazeGame`. O jogador arrasta blocos de movimento ("mover para frente", "virar"), de lógica ("se caminho", "se caminho… senão") e de repetição ("repetir até chegar"), e clica em Executar. Durante a execução, o bloco que está rodando fica destacado na área de trabalho, e a velocidade pode ser 1× ou 2×. A escolha fica salva no navegador.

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
