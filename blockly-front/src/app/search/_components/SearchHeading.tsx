type Props = { q: string; status?: string }

/** Rótulo, termo buscado e uma linha de status (contagem, "Buscando…") */
export function SearchHeading({ q, status }: Props) {
  return (
    <header className="mb-8">
      <p className="mb-1 font-mono text-xs text-ink-3">// busca</p>
      <h1 className="break-words font-display text-[28px] font-semibold leading-tight text-ink">
        {q ? `"${q}"` : 'Buscar jogos'}
      </h1>
      <p className="mt-1 text-sm tabular-nums text-ink-3">
        {status ??
          'Digite o nome do jogo ou o código de 6 caracteres que aparece em cada um.'}
      </p>
    </header>
  )
}
