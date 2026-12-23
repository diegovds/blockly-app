'use client'

import { AuthIntro, LOGIN_INTRO } from '@/components/AuthIntro'
import { AuthLayout } from '@/components/AuthLayout'
import { FormField } from '@/components/ui/form-field'
import { useLogin } from '@/hooks/use-login'
import { emailField, passwordField } from '@/lib/auth-schemas'
import { getErrorMessage } from '@/lib/fetch-client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'

const loginSchema = z.object({
  email: emailField,
  password: passwordField,
})

type FormData = z.infer<typeof loginSchema>

export default function LoginForm({ nextPath }: { nextPath: string }) {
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
        router.push(nextPath)
        router.refresh()
      },
      onError: (err) => {
        toast.error(getErrorMessage(err, 'Não foi possível entrar.'))
      },
    })
  }

  return (
    <AuthLayout variant="login">
      <AuthIntro {...LOGIN_INTRO} />

      <form
        suppressHydrationWarning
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
          className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion focus-visible:outline-solid disabled:opacity-60"
        >
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </AuthLayout>
  )
}
