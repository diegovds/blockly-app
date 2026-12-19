// Celular: lista de uma coluna. Do sm para cima: a grade de cards. Igual na
// home, no painel e na busca, e nos skeletons de cada uma
export const MAZE_GRID =
  'grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] sm:gap-5'

const BAR = 'rounded bg-surface-2'

/**
 * Espelha o MazeCard compacto: imagem 7:6 e as três linhas de texto, cada
 * barra dentro de uma caixa com a altura da linha real (título com 15px
 * leading-snug e duas linhas reservadas do sm para cima; meta com 12px).
 */
export function MazeGridSkeleton({ count }: { count: number }) {
  return (
    <div className={MAZE_GRID} aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="maze-card flex animate-pulse flex-row sm:flex-col"
        >
          <div className="my-4 ml-4 aspect-[7/6] w-28 shrink-0 self-start rounded bg-surface-2 sm:m-0 sm:w-auto sm:self-stretch sm:rounded-none" />
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 py-4 pl-3 pr-4 sm:justify-start sm:p-3.5">
            <div className="sm:min-h-10">
              <div className="flex h-[20.625px] items-center">
                <div className={`h-4 w-3/4 ${BAR}`} />
              </div>
            </div>
            <div className="flex h-4 items-center">
              <div className={`h-3 w-1/2 ${BAR}`} />
            </div>
            <div className="flex h-4 items-center">
              <div className={`h-3 w-1/3 ${BAR}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
