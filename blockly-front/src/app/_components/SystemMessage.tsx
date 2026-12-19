import type { ReactNode } from 'react'

export const primaryActionClass =
  'inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white transition-[filter] hover:brightness-110 sm:w-auto'

export const secondaryActionClass =
  'inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-ink/20 px-5 text-sm font-semibold text-ink transition-colors hover:border-ink/35 hover:bg-surface-2 sm:w-auto'

/**
 * Tela de sistema (404, erro): rótulo mono, título, texto e ações,
 * centralizados na área abaixo da navbar.
 */
export function SystemMessage({
  label,
  title,
  description,
  visual,
  children,
}: {
  label: string
  title: string
  description: ReactNode
  visual?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex min-h-[calc(100dvh-72px)] items-center justify-center bg-background px-4 py-12 sm:px-6">
      <div className="w-full max-w-[440px] text-center">
        {visual && <div className="mb-8 flex justify-center">{visual}</div>}
        <p className="mb-3 font-mono text-xs text-ink-3">{label}</p>
        <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        <div className="mt-3 text-sm leading-6 text-ink-2">{description}</div>
        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {children}
        </div>
      </div>
    </div>
  )
}
