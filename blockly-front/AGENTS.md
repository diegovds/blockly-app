<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

## Regras de implementação

- **Fidelidade visual obrigatória**: os mocks são pixel-perfect. Reproduza fontes, tamanhos, pesos, cores e espaçamentos exatos do `.jsx` de referência — não invente valores.
- **Responsivo, não duplicado**: uma única árvore de componentes com classes Tailwind responsivas. **Nunca** crie dois blocos separados (`{/* MOBILE */}` / `{/* DESKTOP */}`) para a mesma tela — use breakpoints inline.
- **Desacoplamento obrigatório**: extraia cada bloco de UI com responsabilidade própria para seu próprio arquivo em `_components/` dentro da pasta da página ou do componente pai. A `page.tsx` deve ser fina — apenas composição. Exemplos: `_components/stat-card.tsx`, `_components/slot-row.tsx`, `_components/bar-chart.tsx`.
- **Hooks para lógica de dados**: toda lógica de fetch, mutação e estado derivado vive em hooks (`src/hooks/use-*.ts`). Componentes só consomem hooks, nunca chamam `fetch` diretamente.
- **Skeleton**: sempre implemente skeleton onde dados estão sendo carregados no `client`. Regras obrigatórias:
  - **Espelhe a estrutura real**: o skeleton deve replicar o layout interno do componente — placeholders para cada bloco de conteúdo (título, endereço, preço, etc.) com alturas e proporções equivalentes às do dado real. Nunca use um `div` vazio com altura fixa arbitrária.
  - **Chrome estático sempre visível**: cabeçalhos, títulos de página e elementos que não dependem de dados da API devem ser renderizados normalmente durante o carregamento — nunca esqueletizados. O skeleton cobre apenas a seção de dados dinâmicos.
  - **Suspense fallback consistente**: quando a page usa `<Suspense>`, o `fallback` deve seguir as mesmas regras acima — header estático real + skeleton só nos dados.
- **Server Components por padrão**: marque `'use client'` apenas onde há `useState`, `useEffect`, hooks de navegação ou event handlers no próprio componente.
- **Componentes existentes primeiro**: sempre use os primitivos de `src/components/` antes de criar HTML inline.
- **Tokens via CSS custom properties**: use classes Tailwind (`bg-accent`, `text-ink-3`, etc.) geradas pelo `@theme inline` em `globals.css`. Evite hardcode de cores hex no TSX.
- **`next/image`** no lugar de `<ImageSlot>` quando houver imagem real; `<ImageSlot>` é apenas placeholder de desenvolvimento.
- **Ícones**: use `<Icon name="..." />` de `src/components/ui/icon.tsx` (wrapper lucide-react). Os nomes mapeiam diretamente do protótipo.
- **Formulários**: sempre usar React Hook Form, Zod e React Hook Form Resolvers.
- **Idioma**: sempre use PT-BR na interface, com pontuação completa.
- **Tanstack Query**: sempre use o tanstack query quando for viável, inclusive os hooks.
- **Orval**: use as funções geradas pelo orval e confirme a validação dos campos com base nos types que o orval gera, incluindo incluindo length dos campos.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
