'use client'

import type { GetMazes200Meta } from '@/http/api'

type PaginationMeta = GetMazes200Meta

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
  if (!meta || meta.totalPages <= 1) return null

  const previousPage = Math.max(1, meta.page - 1)
  const nextPage = Math.min(meta.totalPages, meta.page + 1)

  return (
    <div className="mt-6 flex items-center justify-center gap-3">
      <button
        type="button"
        disabled={isLoading || meta.page <= 1}
        onClick={() => onPageChange(previousPage)}
        className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-ink transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Anterior
      </button>
      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
        {meta.page} / {meta.totalPages}
      </span>
      <button
        type="button"
        disabled={isLoading || meta.page >= meta.totalPages}
        onClick={() => onPageChange(nextPage)}
        className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-surface px-3 text-xs font-semibold text-ink transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
      >
        Proxima
      </button>
    </div>
  )
}
