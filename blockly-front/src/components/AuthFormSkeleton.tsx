import { AuthIntro, type LOGIN_INTRO } from '@/components/AuthIntro'
import { AuthLayout } from '@/components/AuthLayout'

type Field = { label: string; hint?: string; placeholder?: string }

type Props = {
  variant: 'login' | 'register'
  intro: typeof LOGIN_INTRO
  fields: Field[]
  submitLabel: string
  /** Texto para leitores de tela enquanto carrega */
  status: string
}

/**
 * Skeleton do login e do cadastro. O formulário não depende de dados (o
 * servidor só confere a sessão), então tudo é o real: cartão, labirinto,
 * cabeçalho, rótulos, campos vazios e botão. Só não aceita interação, para
 * nada digitado se perder quando o formulário de verdade chegar.
 */
export function AuthFormSkeleton({
  variant,
  intro,
  fields,
  submitLabel,
  status,
}: Props) {
  return (
    <div role="status" aria-label={status} className="flex flex-1 flex-col">
      <AuthLayout variant={variant}>
        <AuthIntro {...intro} />

        <div aria-hidden className="mt-8 flex flex-col gap-4">
          {fields.map((field) => (
            <div key={field.label} className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink-2">
                {field.label}
              </span>
              <div className="flex h-11 w-full items-center rounded-lg border border-ink/15 bg-surface px-3.5 text-sm text-ink-3">
                {field.placeholder}
              </div>
              {field.hint && <p className="text-xs text-ink-3">{field.hint}</p>}
            </div>
          ))}
          <div className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white">
            {submitLabel}
          </div>
        </div>
      </AuthLayout>
    </div>
  )
}
