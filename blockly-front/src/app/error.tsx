'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { Icon } from '@/components/ui/icon'
import {
  SystemMessage,
  primaryActionClass,
  secondaryActionClass,
} from './_components/SystemMessage'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <SystemMessage
      label="// erro interno"
      title="Algo deu errado"
      description={
        <>
          <p>
            Não foi possível carregar esta página. Tente de novo. Se continuar,
            volte ao início.
          </p>
          {/* A mensagem do erro não vai para a tela: em produção o Next a
              troca por um texto genérico, e em desenvolvimento ela pode
              expor detalhes internos. O digest serve para achar o log. */}
          {error.digest && (
            <p className="mt-3 font-mono text-xs text-ink-3">
              código: {error.digest}
            </p>
          )}
        </>
      }
    >
      <button type="button" onClick={reset} className={primaryActionClass}>
        <Icon name="rotateCcw" />
        Tentar de novo
      </button>
      <Link href="/" className={secondaryActionClass}>
        Voltar ao início
      </Link>
    </SystemMessage>
  )
}
