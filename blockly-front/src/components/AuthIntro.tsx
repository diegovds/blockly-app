import Link from 'next/link'

type Props = {
  /** Linha mono acima do título, como "// entrar" */
  eyebrow: string
  title: string
  /** Pergunta antes do link, como "Não tem conta?" */
  prompt: string
  linkLabel: string
  href: string
}

/**
 * Cabeçalho do cartão de login e cadastro. Usado pelos formulários e pelos
 * skeletons (loading.tsx), para o texto nunca sair diferente entre os dois.
 */
export function AuthIntro({ eyebrow, title, prompt, linkLabel, href }: Props) {
  return (
    <>
      <p className="font-mono text-xs text-ink-3">{eyebrow}</p>
      <h1 className="mt-2 font-display text-2xl leading-tight font-semibold tracking-tight text-balance text-ink sm:text-3xl sm:leading-9">
        {title}
      </h1>
      <p className="mt-3 text-sm text-ink-3">
        {prompt}{' '}
        <Link
          href={href}
          className="rounded font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion focus-visible:outline-solid"
        >
          {linkLabel}
        </Link>
      </p>
    </>
  )
}

export const LOGIN_INTRO: Props = {
  eyebrow: '// entrar',
  title: 'Entre para criar e ver seus jogos',
  prompt: 'Não tem conta?',
  linkLabel: 'Criar conta',
  href: '/register',
}

export const REGISTER_INTRO: Props = {
  eyebrow: '// nova conta',
  title: 'Crie uma conta para publicar labirintos',
  prompt: 'Já tem conta?',
  linkLabel: 'Entrar',
  href: '/login',
}
