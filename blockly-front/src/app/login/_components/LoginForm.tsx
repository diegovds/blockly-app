'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import toast from 'react-hot-toast'

type FormData = { email: string; password: string }

export default function LoginForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>()

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error((await res.json()).message)
      toast.success('Acesso liberado.')
      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || 'Credenciais inválidas')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="panel w-full max-w-md animate-fade-up">
      {/* Header */}
      <div className="mb-8">
        <p className="tag-mono mb-2">// acesso ao sistema</p>
        <h1 className="font-display font-bold text-2xl">Entrar</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1.5">
          <label className="font-mono text-xs text-muted-foreground tracking-wider uppercase">
            e-mail
          </label>
          <input
            type="email"
            className="input-field"
            placeholder="seu@email.com"
            {...register('email', { required: 'E-mail obrigatório' })}
          />
          {errors.email && (
            <p className="font-mono text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-muted-foreground tracking-wider uppercase">
            senha
          </label>
          <input
            type="password"
            className="input-field"
            placeholder="••••••••"
            {...register('password', { required: 'Senha obrigatória' })}
          />
          {errors.password && (
            <p className="font-mono text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="glow-btn w-full rounded border border-primary/50 bg-primary/10 py-2.5 font-semibold text-primary hover:bg-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
        >
          {loading ? (
            <span className="font-mono text-sm">autenticando...</span>
          ) : (
            'Entrar'
          )}
        </button>

        <p className="text-center text-sm text-muted-foreground">
          Não tem conta?{' '}
          <Link href="/register" className="text-primary hover:underline font-medium">
            Cadastre-se
          </Link>
        </p>
      </form>
    </div>
  )
}
