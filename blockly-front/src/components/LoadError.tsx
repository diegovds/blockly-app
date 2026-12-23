'use client'

import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'

type Props = {
  title: string
  /** Mensagem do erro (já traduzida pelo customFetch) */
  description?: string
  onRetry: () => void
  retrying?: boolean
  className?: string
}

/**
 * Falha ao carregar uma lista ou um painel. Fica no lugar do conteúdo para
 * que um erro da API nunca pareça um estado vazio ("nenhum jogo").
 */
export function LoadError({
  title,
  description,
  onRetry,
  retrying = false,
  className,
}: Props) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col gap-4 rounded-xl border border-dashed border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div>
        <p className="text-sm font-medium text-ink">{title}</p>
        {description && (
          <p className="mt-1 text-sm leading-6 text-ink-3">{description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion focus-visible:outline-solid disabled:opacity-60"
      >
        <Icon name="rotateCcw" />
        {retrying ? 'Tentando…' : 'Tentar de novo'}
      </button>
    </div>
  )
}
