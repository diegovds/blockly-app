'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import Link from 'next/link'
import { registerUser } from '@/lib/api'
import toast from 'react-hot-toast'

type FormData = { name: string; email: string; password: string }

export default function RegisterForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>()

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      await registerUser(data.name, data.email, data.password)
      toast.success('Conta criada! Faça login.')
      router.push('/login')
    } catch (err: any) {
      toast.error(err.message || 'Erro ao criar conta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="panel w-full max-w-md animate-fade-up">
      <div className="mb-8">
        <p className="tag-mono mb-2">// novo usuário</p>
        <h1 className="font-display font-bold text-2xl">Criar conta</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {[
          { id: 'name', label: 'nome', type: 'text', placeholder: 'Seu nome', rules: { required: 'Nome obrigatório', minLength: { value: 2, message: 'Mínimo 2 caracteres' } } },
          { id: 'email', label: 'e-mail', type: 'email', placeholder: 'seu@email.com', rules: { required: 'E-mail obrigatório' } },
          { id: 'password', label: 'senha', type: 'password', placeholder: '••••••••', rules: { required: 'Senha obrigatória', minLength: { value: 6, message: 'Mínimo 6 caracteres' } } },
        ].map(({ id, label, type, placeholder, rules }) => (
          <div key={id} className="space-y-1.5">
            <label className="font-mono text-xs text-muted-foreground tracking-wider uppercase">
              {label}
            </label>
            <input
              type={type}
              className="input-field"
              placeholder={placeholder}
              {...register(id as any, rules)}
            />
            {errors[id as keyof typeof errors] && (
              <p className="font-mono text-xs text-destructive">
                {errors[id as keyof typeof errors]?.message as string}
              </p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="glow-btn w-full rounded border border-primary/50 bg-primary/10 py-2.5 font-semibold text-primary hover:bg-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
        >
          {loading ? <span className="font-mono text-sm">criando conta...</span> : 'Criar conta'}
        </button>

        <p className="text-center text-sm text-muted-foreground">
          Já tem conta?{' '}
          <Link href="/login" className="text-primary hover:underline font-medium">
            Entrar
          </Link>
        </p>
      </form>
    </div>
  )
}
