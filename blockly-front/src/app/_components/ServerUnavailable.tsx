'use client'

import { Icon } from '@/components/ui/icon'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import {
  SystemMessage,
  primaryActionClass,
  secondaryActionClass,
} from './SystemMessage'

const COPY = {
  // Dashboard e criação: a página depende do back para abrir
  page: {
    title: 'Servidor indisponível',
    description:
      'O servidor não respondeu agora. Você continua conectado e seus jogos estão salvos. Tente de novo em instantes.',
  },
  // Páginas abertas a qualquer visitante (detalhes do jogo, jogar): sem
  // falar de sessão, que o visitante pode nem ter
  public: {
    title: 'Servidor indisponível',
    description:
      'O servidor não respondeu agora, então o jogo não pôde ser carregado. Tente de novo em instantes.',
  },
  // Login e cadastro com um cookie de sessão: entrar de novo não resolveria
  signedIn: {
    title: 'Você já está conectado',
    description:
      'O servidor não respondeu agora, mas a sua sessão continua ativa. Não precisa entrar de novo: tente em instantes.',
  },
} as const

/**
 * Há um token, mas o back está fora do ar (sem resposta ou 5xx). Não dá para
 * saber se a sessão vale, então ela não é encerrada e ninguém vai para o login.
 * "Tentar de novo" refaz a página no servidor, que pergunta ao back outra vez.
 */
export function ServerUnavailable({
  variant = 'page',
}: {
  variant?: keyof typeof COPY
}) {
  const router = useRouter()
  const [retrying, startRetry] = useTransition()
  const copy = COPY[variant]

  return (
    <SystemMessage
      label="// servidor fora do ar"
      title={copy.title}
      description={<p>{copy.description}</p>}
    >
      <button
        type="button"
        disabled={retrying}
        onClick={() => startRetry(() => router.refresh())}
        className={`${primaryActionClass} disabled:opacity-60`}
      >
        <Icon name="rotateCcw" />
        {retrying ? 'Tentando…' : 'Tentar de novo'}
      </button>
      <Link href="/" className={secondaryActionClass}>
        Voltar ao início
      </Link>
    </SystemMessage>
  )
}
