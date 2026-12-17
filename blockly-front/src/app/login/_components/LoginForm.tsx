'use client'

import { AuthLayout } from '@/components/AuthLayout'
import { FormField } from '@/components/ui/form-field'
import { useLogin } from '@/hooks/use-login'
import { emailField, passwordField } from '@/lib/auth-schemas'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'

const loginSchema = z.object({
  email: emailField,
  password: passwordField,
})

type FormData = z.infer<typeof loginSchema>

export default function LoginForm() {
  const router = useRouter()
  const login = useLogin()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(loginSchema) })

  const onSubmit = (data: FormData) => {
    login.mutate(data, {
      onSuccess: () => {
        router.push('/dashboard')
        router.refresh()
      },
      onError: (err) => {
        toast.error(err.message || 'E-mail ou senha inválidos.')
      },
    })
  }

  return (
    <AuthLayout variant="login">
      <p className="font-mono text-xs text-ink-3">// entrar</p>
      <h1 className="mt-2 text-balance font-display text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
        Entre para criar e ver seus jogos
      </h1>
      <p className="mt-3 text-sm text-ink-3">
        Não tem conta?{' '}
        <Link
          href="/register"
          className="rounded font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion"
        >
          Criar conta
        </Link>
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-8 flex flex-col gap-4"
      >
        <FormField
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <FormField
          label="Senha"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <button
          type="submit"
          disabled={login.isPending}
          className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion disabled:opacity-60"
        >
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </AuthLayout>
  )
}
