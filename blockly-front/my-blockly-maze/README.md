# CODING AGENTS: READ THIS FIRST

This is a **handoff bundle** from Claude Design (claude.ai/design).

A user mocked up designs in HTML/CSS/JS using an AI design tool, then exported this bundle so a coding agent can implement the designs for real.

## What you should do — IMPORTANT

**Read `my-blockly-maze/project/My Blockly Maze - Wireframes.html` in full.** The user had this file open when they triggered the handoff, so it's almost certainly the primary design they want built. Read it top to bottom — don't skim. Then **follow its imports**: open every file it pulls in (shared components, CSS, scripts) so you understand how the pieces fit together before you start implementing.

**If anything is ambiguous, ask the user to confirm before you start implementing.** It's much cheaper to clarify scope up front than to build the wrong thing.

## About the design files

The design medium is **HTML/CSS/JS** — these are prototypes, not production code. Your job is to **recreate them pixel-perfectly** in whatever technology makes sense for the target codebase (React, Vue, native, whatever fits). Match the visual output; don't copy the prototype's internal structure unless it happens to fit.

**Don't render these files in a browser or take screenshots unless the user asks you to.** Everything you need — dimensions, colors, layout rules — is spelled out in the source. Read the HTML and CSS directly; a screenshot won't tell you anything they don't.

## Bundle contents

- `my-blockly-maze/README.md` — this file
- `my-blockly-maze/project/` — the `my blockly maze` project files (HTML prototypes, assets, components)

## Regras de implementação

- **Fidelidade visual obrigatória**: os mocks são pixel-perfect. Reproduza fontes, tamanhos, pesos, cores e espaçamentos exatos do `.jsx` de referência — não invente valores.
- **Responsivo, não duplicado**: uma única árvore de componentes com classes Tailwind responsivas. **Nunca** crie dois blocos separados (`{/* MOBILE */}` / `{/* DESKTOP */}`) para a mesma tela — use breakpoints inline.
- **Desacoplamento obrigatório**: extraia cada bloco de UI com responsabilidade própria para seu próprio arquivo em `_components/` dentro da pasta da página ou do componente pai. A `page.tsx` deve ser fina — apenas composição. Exemplos: `_components/stat-card.tsx`, `_components/slot-row.tsx`, `_components/bar-chart.tsx`.
- **Hooks para lógica de dados**: toda lógica de fetch, mutação e estado derivado vive em hooks (`src/hooks/use-*.ts`). Componentes só consomem hooks, nunca chamam `fetch` diretamente.
- **Skeleton**: sempre implemente skeleton onde dados estão sendo carregados no `client`. Regras obrigatórias:
  - **Espelhe a estrutura real**: o skeleton deve replicar o layout interno do componente — placeholders para cada bloco de conteúdo (título, endereço, preço, etc.) com alturas e proporções equivalentes às do dado real. Nunca use um `div` vazio com altura fixa arbitrária.
  - **Chrome estático sempre visível**: cabeçalhos, títulos de página e elementos que não dependem de dados da API devem ser renderizados normalmente durante o carregamento — nunca esqueletizados. O skeleton cobre apenas a seção de dados dinâmicos.
  - **`animate-pulse` no container raiz**: aplique a classe uma única vez no elemento que envolve todos os placeholders, nunca em cada elemento filho individualmente.
  - **`bg-surface-2`** para todos os blocos placeholder, sem exceção.
  - **Suspense fallback consistente**: quando a page usa `<Suspense>`, o `fallback` deve seguir as mesmas regras acima — header estático real + skeleton só nos dados.
- **Server Components por padrão**: marque `'use client'` apenas onde há `useState`, `useEffect`, hooks de navegação ou event handlers no próprio componente.
- **Componentes existentes primeiro**: sempre use os primitivos de `src/components/` (`Btn`, `Pill`, `Tag`, `Field`, `Avatar`, `Icon`, etc.) antes de criar HTML inline.
- **Tokens via CSS custom properties**: use classes Tailwind (`bg-accent`, `text-ink-3`, etc.) geradas pelo `@theme inline` em `globals.css`. Evite hardcode de cores hex no TSX.
- **`next/image`** no lugar de `<ImageSlot>` quando houver imagem real; `<ImageSlot>` é apenas placeholder de desenvolvimento.
- **Ícones**: use `<Icon name="..." />` de `src/components/ui/icon.tsx` (wrapper lucide-react). Os nomes mapeiam diretamente do protótipo.
- **Formulários**: sempre usar React Hook Form, Zod e React Hook Form Resolvers.
- **Idioma**: sempre use PT-BR na interface, com pontuação completa.
- **Tanstack Query**: sempre use o tanstack query quando for viável, inclusive os hooks