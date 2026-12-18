// Celular: lista de uma coluna. Do sm para cima: a grade de cards. Igual na
// home, no painel e na busca, e nos skeletons de cada uma
export const MAZE_GRID =
  'grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] sm:gap-5'

/** Espelha o MazeCard compacto: imagem, nome, autor e meta */
export function MazeGridSkeleton({ count }: { count: number }) {
  return (
    <div className={MAZE_GRID} aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="maze-card flex animate-pulse flex-row sm:flex-col"
        >
          <div className="aspect-[4/3] w-28 shrink-0 bg-surface-2 sm:w-auto" />
          <div className="flex flex-1 flex-col gap-2 p-3.5">
            <div className="h-4 w-3/4 rounded bg-surface-2" />
            <div className="h-3 w-1/2 rounded bg-surface-2" />
            <div className="h-3 w-1/3 rounded bg-surface-2" />
          </div>
        </div>
      ))}
    </div>
  )
}
