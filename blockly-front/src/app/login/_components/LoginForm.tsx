'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import type { PostUsersLoginBody } from '@/http/api'
import { BlockChip } from '@/components/ui/block-chip'
import { useLogin } from '@/hooks/use-login'

type FormData = PostUsersLoginBody

export default function LoginForm() {
  const router = useRouter()
  const login = useLogin()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>()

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
            quando comecar
          </BlockChip>
          <h1 className="mt-5 font-display text-[42px] font-semibold leading-[1.05] text-white">
            Programe a saida do labirinto.
          </h1>
          <p className="mt-3 text-[15px] leading-6 text-white/70">
            Crie, jogue e compartilhe desafios de logica com blocos. Sem
            instalacao.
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
            Nao tem conta?{' '}
            <Link
              href="/register"
              className="font-semibold text-blockly-motion hover:underline"
            >
              Cadastre-se gratis
            </Link>
            .
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <label className="mb-3.5 block">
              <div className="mb-1.5 text-[13px] font-medium text-ink-2">
                E-mail
              </div>
              <input
                type="email"
                placeholder="voce@email.com"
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
                <span className="text-xs font-semibold text-blockly-motion">
                  Esqueci minha senha
                </span>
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

            <label className="mb-6 mt-2 flex items-center gap-2 text-[13px] text-ink-2">
              <input
                type="checkbox"
                defaultChecked
                className="accent-blockly-motion"
              />
              Manter-me conectado
            </label>

            <button
              type="submit"
              disabled={login.isPending}
              className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-blockly-motion px-5 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {login.isPending ? 'Entrando...' : 'Entrar'}
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-ink-3">
              <div className="h-px flex-1 bg-border" />
              <span>ou</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <button
              type="button"
              className="h-10 w-full rounded-lg border border-ink-2 bg-transparent text-sm font-semibold text-ink-2 transition hover:bg-surface-2"
            >
              Entrar com Google
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
