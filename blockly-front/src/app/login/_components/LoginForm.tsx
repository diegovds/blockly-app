'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'
import { BlockChip } from '@/components/ui/block-chip'

const loginSchema = z.object({
  email: z.email('Informe um e-mail valido.'),
  password: z.string().min(1, 'Senha obrigatoria.'),
})

type FormData = z.infer<typeof loginSchema>

export default function LoginForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormData>()

  const onSubmit = async (data: FormData) => {
    const parsed = loginSchema.safeParse(data)
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field === 'email' || field === 'password') {
          setError(field, { message: issue.message })
        }
      })
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })
      if (!res.ok) throw new Error((await res.json()).message)
      toast.success('Acesso liberado.')
      router.push('/dashboard')
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Credenciais invalidas.')
    } finally {
      setLoading(false)
    }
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
            Crie, jogue e compartilhe desafios de logica com blocos. Sem instalacao.
          </p>
        </div>

        <div className="absolute bottom-9 left-12 flex flex-col gap-1">
          <BlockChip color="motion" size="lg">
            avancar
          </BlockChip>
          <div className="pl-[18px]">
            <BlockChip color="loops" size="lg">
              repetir 4 vezes
            </BlockChip>
          </div>
          <div className="pl-9">
            <BlockChip color="funcs" size="lg">
              virar a direita
            </BlockChip>
          </div>
          <div className="pl-[18px]">
            <BlockChip color="motion" size="lg">
              avancar
            </BlockChip>
          </div>
        </div>
      </aside>

      <div className="grid place-items-center p-8 lg:p-12">
        <div className="w-full max-w-[380px]">
          <div className="mb-2 font-mono text-xs uppercase tracking-[0.14em] text-ink-3">
            BEM-VINDO DE VOLTA
          </div>
          <h2 className="font-display text-3xl font-semibold text-ink">Entrar na sua conta</h2>
          <p className="mb-7 mt-1 text-sm text-ink-3">
            Nao tem conta?{' '}
            <Link href="/register" className="font-semibold text-blockly-motion hover:underline">
              Cadastre-se gratis
            </Link>
            .
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <label className="mb-3.5 block">
              <div className="mb-1.5 text-[13px] font-medium text-ink-2">E-mail</div>
              <input
                type="email"
                placeholder="voce@email.com"
                className="h-[42px] w-full rounded-lg border border-border bg-surface px-3.5 font-ui text-sm text-ink outline-none placeholder:text-ink-3/70 focus:border-blockly-motion"
                {...register('email')}
              />
              {errors.email && <p className="mt-1 font-mono text-xs text-blockly-danger">{errors.email.message}</p>}
            </label>

            <label className="mb-2 block">
              <div className="mb-1.5 flex justify-between text-[13px] font-medium text-ink-2">
                <span>Senha</span>
                <span className="text-xs font-semibold text-blockly-motion">Esqueci minha senha</span>
              </div>
              <input
                type="password"
                placeholder="********"
                className="h-[42px] w-full rounded-lg border border-border bg-surface px-3.5 font-ui text-sm text-ink outline-none placeholder:text-ink-3/70 focus:border-blockly-motion"
                {...register('password')}
              />
              {errors.password && <p className="mt-1 font-mono text-xs text-blockly-danger">{errors.password.message}</p>}
            </label>

            <label className="mb-6 mt-2 flex items-center gap-2 text-[13px] text-ink-2">
              <input type="checkbox" defaultChecked className="accent-blockly-motion" />
              Manter-me conectado
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-blockly-motion px-5 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {loading ? 'Entrando...' : 'Entrar'}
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
