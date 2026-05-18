'use client'

import { useMemo, useState } from 'react'
import type { InputHTMLAttributes } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { postUsers } from '@/http/api'
import MazeSample from '@/components/MazeSample'

const registerSchema = z
  .object({
    name: z.string().min(2, 'Informe pelo menos 2 caracteres.'),
    email: z.email('Informe um e-mail valido.'),
    password: z.string().min(8, 'Use pelo menos 8 caracteres.'),
    confirmPassword: z.string().min(1, 'Confirme sua senha.'),
    terms: z.boolean().refine(Boolean, 'Aceite os termos para continuar.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas precisam ser iguais.',
    path: ['confirmPassword'],
  })

type FormData = z.infer<typeof registerSchema>

export default function RegisterForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      terms: true,
    },
  })

  const password = watch('password')
  const strength = useMemo(() => {
    let score = 0
    if (password.length >= 8) score += 1
    if (/[A-Za-z]/.test(password) && /\d/.test(password)) score += 1
    if (password.length >= 12) score += 1
    return score
  }, [password])

  const onSubmit = async (data: FormData) => {
    const parsed = registerSchema.safeParse(data)
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof FormData | undefined
        if (field) setError(field, { message: issue.message })
      })
      return
    }

    setLoading(true)
    try {
      await postUsers({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      })
      toast.success('Conta criada. Faca login.')
      router.push('/login')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao criar conta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="grid min-h-[calc(100vh-72px)] overflow-hidden bg-background lg:grid-cols-[1fr_1.1fr]">
      <div className="grid place-items-center p-8 lg:p-12">
        <div className="w-full max-w-[400px]">
          <div className="mb-2 font-mono text-xs uppercase tracking-[0.14em] text-ink-3">
            NOVA CONTA · GRATIS
          </div>
          <h1 className="font-display text-3xl font-semibold text-ink">
            Comece a criar labirintos
          </h1>
          <p className="mb-7 mt-1 text-sm text-ink-3">
            Ja tem conta?{' '}
            <Link
              href="/login"
              className="font-semibold text-blockly-motion hover:underline"
            >
              Entrar
            </Link>
            .
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Field
              label="Nome de usuario"
              error={errors.name?.message}
              inputProps={{
                type: 'text',
                placeholder: 'diego_v',
                autoComplete: 'username',
                ...register('name'),
              }}
            />
            <Field
              label="E-mail"
              error={errors.email?.message}
              inputProps={{
                type: 'email',
                placeholder: 'voce@email.com',
                autoComplete: 'email',
                ...register('email'),
              }}
            />
            <Field
              label="Senha"
              error={errors.password?.message}
              inputProps={{
                type: 'password',
                placeholder: 'minimo 8 caracteres',
                autoComplete: 'new-password',
                ...register('password'),
              }}
            />
            <PasswordStrength strength={strength} />
            <Field
              label="Confirmar senha"
              error={errors.confirmPassword?.message}
              inputProps={{
                type: 'password',
                placeholder: 'repita a senha',
                autoComplete: 'new-password',
                ...register('confirmPassword'),
              }}
            />

            <label className="mb-5 mt-3 flex items-start gap-2.5 text-xs leading-5 text-ink-3">
              <input
                type="checkbox"
                className="mt-0.5 accent-blockly-motion"
                {...register('terms')}
              />
              <span>
                Concordo com os{' '}
                <a className="text-blockly-motion">termos de uso</a> e a{' '}
                <a className="text-blockly-motion">politica de privacidade</a>.
              </span>
            </label>
            {errors.terms?.message && (
              <p className="-mt-3 mb-3 font-mono text-xs text-blockly-danger">
                {errors.terms.message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {loading ? 'Criando...' : 'Criar minha conta'}
            </button>
          </form>
        </div>
      </div>

      <aside className="relative hidden place-items-center overflow-hidden bg-blockly-events p-12 lg:grid">
        <div className="absolute inset-0 opacity-[0.18] [background-image:linear-gradient(hsl(var(--ink))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--ink))_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative max-w-[340px] text-center text-ink">
          <div className="mb-5 inline-block">
            <MazeSample size={200} cells={10} seed={3} />
          </div>
          <h2 className="font-display text-[22px] font-semibold leading-tight">
            Criar e tao facil quanto encaixar.
          </h2>
          <p className="mt-2 text-[13px] leading-6 text-ink/85">
            Suba uma imagem, desenhe o caminho na grade e compartilhe um link.
            Seus jogos ficam na sua conta para sempre.
          </p>
        </div>
      </aside>
    </section>
  )
}

function Field({
  label,
  error,
  inputProps,
}: {
  label: string
  error?: string
  inputProps: InputHTMLAttributes<HTMLInputElement>
}) {
  return (
    <label className="mb-3.5 block">
      <div className="mb-1.5 text-[13px] font-medium text-ink-2">{label}</div>
      <input
        className="font-ui h-[42px] w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-ink outline-none placeholder:text-ink-3/70 focus:border-blockly-motion"
        {...inputProps}
      />
      {error && (
        <p className="mt-1 font-mono text-xs text-blockly-danger">{error}</p>
      )}
    </label>
  )
}

function PasswordStrength({ strength }: { strength: number }) {
  return (
    <div className="-mt-1.5 mb-3 flex gap-1">
      {[0, 1, 2, 3].map((index) => (
        <div
          key={index}
          className={`h-1 flex-1 rounded-full ${
            index < strength
              ? index < 2
                ? 'bg-blockly-loops'
                : 'bg-blockly-events'
              : 'bg-border'
          }`}
        />
      ))}
    </div>
  )
}
