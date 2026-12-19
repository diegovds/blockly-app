'use client'

import type { GetMazes200Meta } from '@/http/api'
import { useRef } from 'react'

type PaginationMeta = GetMazes200Meta

// Altura da navbar fixa mais um respiro acima do início da lista
const LIST_TOP_OFFSET = 72 + 24

type Props = {
  meta?: PaginationMeta
  isLoading?: boolean
  onPageChange: (page: number) => void
}

export function PaginationControls({
  meta,
  isLoading = false,
  onPageChange,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)

  if (!meta || meta.totalPages <= 1) return null

  // Os botões ficam no fim da lista: trocar de página sem rolar deixaria a
  // pessoa olhando para os últimos cards da página nova. Rola até o início
  // da seção da lista, se ele estiver acima da tela.
  const goTo = (page: number) => {
    onPageChange(page)
    const list = ref.current?.closest('section')
    if (!list) return
    const top =
      list.getBoundingClientRect().top + window.scrollY - LIST_TOP_OFFSET
    if (top < window.scrollY) window.scrollTo({ top, behavior: 'instant' })
  }

  const previousPage = Math.max(1, meta.page - 1)
  const nextPage = Math.min(meta.totalPages, meta.page + 1)

  return (
    <div ref={ref} className="mt-6 flex items-center justify-center gap-3">
      <button
        type="button"
        disabled={isLoading || meta.page <= 1}
        onClick={() => goTo(previousPage)}
        className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-ink transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Anterior
      </button>
      <span className="font-mono text-[11px] text-ink-3">
        {meta.page} / {meta.totalPages}
      </span>
      <button
        type="button"
        disabled={isLoading || meta.page >= meta.totalPages}
        onClick={() => goTo(nextPage)}
        className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-ink transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Próxima
      </button>
    </div>
  )
}
