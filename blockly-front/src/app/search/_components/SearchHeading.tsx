type Props = { q: string; status?: string }

/** Rótulo, termo buscado e uma linha de status (contagem, "Buscando…") */
export function SearchHeading({ q, status }: Props) {
  return (
    <header className="mb-8">
      <p className="mb-1 font-mono text-xs text-ink-3">// busca</p>
      <h1 className="font-display text-[28px] leading-tight font-semibold wrap-break-word text-ink">
        {q ? `"${q}"` : 'Buscar jogos'}
      </h1>
      <p className="mt-1 text-sm text-ink-3 tabular-nums">
        {status ??
          'Digite o nome do jogo ou o código de 6 caracteres que aparece em cada um.'}
      </p>
    </header>
  )
}
