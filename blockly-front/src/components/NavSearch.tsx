'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Icon } from '@/components/ui/icon'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const searchSchema = z.object({
  q: z.string().trim().min(1),
})

type SearchForm = z.infer<typeof searchSchema>

export default function NavSearch() {
  const router = useRouter()
  const { register, handleSubmit, reset } = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
    defaultValues: { q: '' },
  })

  const onSubmit = ({ q }: SearchForm) => {
    router.push(`/search?q=${encodeURIComponent(q)}`)
    reset({ q: '' })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="relative">
      <Icon
        name="search"
        className="absolute left-3 top-1/2 -translate-y-1/2 text-white/65"
        size={16}
      />
      <input
        {...register('q')}
        placeholder="Buscar por nome ou código..."
        className="h-10 w-full rounded-[10px] border border-white/10 bg-white/10 px-10 text-sm text-white outline-none transition placeholder:text-white/55 focus:border-white/25 focus:bg-white/15"
      />
      <kbd className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white/65 lg:block">
        Ctrl K
      </kbd>
    </form>
  )
}
