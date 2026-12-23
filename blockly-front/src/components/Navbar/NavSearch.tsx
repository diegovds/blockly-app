'use client'

import { Icon } from '@/components/ui/icon'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const searchSchema = z.object({
  q: z.string().trim().min(1),
})

type SearchForm = z.infer<typeof searchSchema>

export default function NavSearch({ onSearch }: { onSearch?: () => void }) {
  const router = useRouter()
  const { register, handleSubmit, reset } = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
    defaultValues: { q: '' },
  })

  const onSubmit = ({ q }: SearchForm) => {
    router.push(`/search?q=${encodeURIComponent(q)}`)
    reset({ q: '' })
    onSearch?.()
  }

  // suppressHydrationWarning (aqui e nos outros formulários): o Chrome do
  // iPhone põe atributos de preenchimento automático (__gcruniqueid) nos
  // formulários e campos antes de o React hidratar. Vale só para atributos
  // deste elemento; erros nos filhos continuam aparecendo
  return (
    <form
      suppressHydrationWarning
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="relative"
    >
      <Icon
        name="search"
        className="absolute top-1/2 left-3 -translate-y-1/2 text-white/65"
        size={16}
      />
      <input
        suppressHydrationWarning
        {...register('q')}
        aria-label="Buscar jogos"
        placeholder="Nome ou código do jogo"
        enterKeyHint="search"
        className="h-10 w-full rounded-lg border border-white/10 bg-white/10 px-10 text-base text-white outline-hidden transition-[border-color,background-color] placeholder:text-white/55 focus:border-white/25 focus:bg-white/15 sm:text-sm"
      />
      <button
        type="submit"
        className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-white/50 transition-colors hover:bg-white/15 hover:text-white/90"
        aria-label="Buscar"
      >
        <Icon name="arrowRight" size={14} />
      </button>
    </form>
  )
}
