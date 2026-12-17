'use client'

import { AuthLayout } from '@/components/AuthLayout'
import { FormField } from '@/components/ui/form-field'
import { useRegister } from '@/hooks/use-register'
import { emailField, PASSWORD_MIN, passwordField } from '@/lib/auth-schemas'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'
import { PasswordStrength } from './PasswordStrength'

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Informe pelo menos 2 caracteres.'),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1, 'Repita a senha.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não são iguais.',
    path: ['confirmPassword'],
  })

type FormData = z.infer<typeof registerSchema>

export default function RegisterForm() {
  const router = useRouter()
  const createUser = useRegister()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })
  const password = watch('password')

  const onSubmit = ({ name, email, password }: FormData) => {
    createUser.mutate(
      { name, email, password },
      {
        onSuccess: ({ loggedIn }) => {
          if (loggedIn) {
            toast.success('Conta criada.')
            router.push('/dashboard')
            router.refresh()
          } else {
            toast.success('Conta criada. Entre com seu e-mail e senha.')
            router.push('/login')
          }
        },
        onError: (err) => {
          toast.error(err.message || 'Não foi possível criar a conta.')
        },
      },
    )
  }

  return (
    <AuthLayout variant="register">
      <p className="font-mono text-xs text-ink-3">// nova conta</p>
      <h1 className="mt-2 text-balance font-display text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
        Crie uma conta para publicar labirintos
      </h1>
      <p className="mt-3 text-sm text-ink-3">
        Já tem conta?{' '}
        <Link
          href="/login"
          className="rounded font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion"
        >
          Entrar
        </Link>
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-8 flex flex-col gap-4"
      >
        <FormField
          label="Nome"
          type="text"
          autoComplete="name"
          placeholder="Maria Silva"
          hint="Aparece nos jogos que você publicar."
          error={errors.name?.message}
          {...register('name')}
        />
        <FormField
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="flex flex-col gap-2">
          <FormField
            label="Senha"
            type="password"
            autoComplete="new-password"
            hint={`Pelo menos ${PASSWORD_MIN} caracteres.`}
            error={errors.password?.message}
            {...register('password')}
          />
          <PasswordStrength password={password} />
        </div>
        <FormField
          label="Confirmar senha"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <button
          type="submit"
          disabled={createUser.isPending}
          className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-lg bg-blockly-loops px-5 text-sm font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion disabled:opacity-60"
        >
          {createUser.isPending ? 'Criando…' : 'Criar conta'}
        </button>
      </form>
    </AuthLayout>
  )
}
