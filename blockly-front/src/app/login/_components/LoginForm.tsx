'use client'

import { BlockChip } from '@/components/ui/block-chip'
import { useLogin } from '@/hooks/use-login'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'

// Constraints espelhando o schema do back (@minLength, @pattern do Orval)
const loginSchema = z.object({
  email: z
    .string()
    .regex(
      /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+\-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/,
      'Informe um e-mail válido.',
    ),
  password: z.string().min(6, 'Use pelo menos 6 caracteres.'),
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

  const onSubmit = async (data: FormData) => {
    login.mutate(data, {
      onSuccess: () => {
        toast.success('Acesso liberado.')
        router.push('/dashboard')
        router.refresh()
      },
      onError: (err) => {
        toast.error(err.message || 'Credenciais invalidas.')
      },
    })
  }

  return (
    <section className="grid min-h-[calc(100vh-72px)] overflow-hidden bg-background lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:block">
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:32px_32px]" />

        <div className="relative max-w-[380px]">
          <BlockChip color="events" className="text-ink">
            quando começar
          </BlockChip>
          <h1 className="mt-5 font-display text-[42px] font-semibold leading-[1.05] text-white">
            Programe a saída do labirinto.
          </h1>
          <p className="mt-3 text-[15px] leading-6 text-white/70">
            Crie, jogue e compartilhe desafios de lógica com blocos. Sem
            instalação.
          </p>
        </div>

        <div className="absolute bottom-9 left-12 flex flex-col gap-1">
          <BlockChip color="loops" size="lg">
            repetir até chegar
          </BlockChip>
          <div className="pl-[18px]">
            <BlockChip color="events" size="lg">
              se caminho à frente
            </BlockChip>
          </div>
          <div className="pl-9">
            <BlockChip color="funcs" size="lg">
              mover para frente
            </BlockChip>
          </div>
          <div className="pl-[18px]">
            <BlockChip color="events" size="lg">
              senão
            </BlockChip>
          </div>
          <div className="pl-9">
            <BlockChip color="funcs" size="lg">
              virar direita ➡
            </BlockChip>
          </div>
        </div>
      </aside>

      <div className="grid place-items-center p-8 lg:p-12">
        <div className="w-full max-w-[380px]">
          <div className="mb-2 font-mono text-xs uppercase tracking-[0.14em] text-ink-3">
            BEM-VINDO DE VOLTA
          </div>
          <h2 className="font-display text-3xl font-semibold text-ink">
            Entrar na sua conta
          </h2>
          <p className="mb-7 mt-1 text-sm text-ink-3">
            Não tem conta?{' '}
            <Link
              href="/register"
              className="font-semibold text-blockly-motion hover:underline"
            >
              Cadastre-se grátis
            </Link>
            .
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <label className="mb-3.5 block">
              <div className="mb-1.5 text-[13px] font-medium text-ink-2">
                E-mail
              </div>
              <input
                type="email"
                placeholder="john@email.com"
                className="font-ui h-[42px] w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-ink outline-none placeholder:text-ink-3/70 focus:border-blockly-motion"
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1 font-mono text-xs text-blockly-danger">
                  {errors.email.message}
                </p>
              )}
            </label>

            <label className="mb-2 block">
              <div className="mb-1.5 flex justify-between text-[13px] font-medium text-ink-2">
                <span>Senha</span>
              </div>
              <input
                type="password"
                placeholder="********"
                className="font-ui h-[42px] w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-ink outline-none placeholder:text-ink-3/70 focus:border-blockly-motion"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1 font-mono text-xs text-blockly-danger">
                  {errors.password.message}
                </p>
              )}
            </label>

            <button
              type="submit"
              disabled={login.isPending}
              className="mb-6 mt-2 inline-flex h-12 w-full items-center justify-center rounded-lg bg-blockly-motion px-5 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {login.isPending ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
