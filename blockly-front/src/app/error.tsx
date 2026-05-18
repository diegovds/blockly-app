'use client'

import Link from 'next/link'
import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="relative flex min-h-[calc(100vh-72px)] items-center justify-center overflow-hidden bg-background px-6">
      {/* 500 fantasma de fundo */}
      <span
        className="pointer-events-none absolute select-none font-mono font-bold leading-none text-ink"
        style={{ fontSize: 'clamp(140px, 28vw, 300px)', opacity: 0.04 }}
        aria-hidden
      >
        500
      </span>

      {/* Conteúdo */}
      <div className="relative z-10 max-w-[440px] text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>

        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink/35">
          // erro interno
        </p>
        <h1 className="font-display text-[40px] font-semibold leading-[1.1] tracking-tight text-ink">
          Algo deu errado
        </h1>
        <p className="mt-4 text-[14px] leading-relaxed text-ink/50">
          Ocorreu um erro inesperado. Tente novamente — se o problema persistir,
          volte ao início.
        </p>

        {error.message && (
          <p className="mt-3 rounded-lg border border-border bg-surface px-4 py-2.5 font-mono text-[11px] text-ink/40">
            {error.message}
          </p>
        )}

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button
            onClick={reset}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-white shadow-[0_2px_0_0_rgba(0,0,0,0.2),inset_0_-2px_0_rgba(0,0,0,0.15)] transition hover:-translate-y-0.5"
          >
            ↺ Tentar novamente
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-6 text-sm font-medium text-ink/60 transition hover:bg-surface-2"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </main>
  )
}
