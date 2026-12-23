'use client'

import { Icon } from '@/components/ui/icon'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const searchSchema = z.object({ q: z.string().trim().min(1) })

type SearchForm = z.infer<typeof searchSchema>

/**
 * Campo de busca da própria página, para telas sem a busca da navbar
 * (ela só aparece a partir de lg). Vem preenchido com o termo atual.
 */
export default function SearchField({ q }: { q: string }) {
  const router = useRouter()
  const { register, handleSubmit } = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
    defaultValues: { q },
  })

  const onSubmit = ({ q: next }: SearchForm) =>
    router.push(`/search?q=${encodeURIComponent(next)}`)

  return (
    <form
      suppressHydrationWarning
      role="search"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="relative mb-6 lg:hidden"
    >
      <Icon
        name="search"
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3"
      />
      <input
        suppressHydrationWarning
        {...register('q')}
        type="search"
        // Sem termo, quem chegou aqui (pela lupa da navbar) quer digitar
        autoFocus={!q}
        aria-label="Buscar jogos"
        placeholder="Nome ou código do jogo"
        enterKeyHint="search"
        className="h-11 w-full rounded-lg border border-border bg-surface pr-12 pl-10 text-base text-ink outline-hidden transition-[border-color,box-shadow] placeholder:text-ink-3 focus-visible:border-ink/30 focus-visible:ring-4 focus-visible:ring-ink/5 sm:text-sm"
      />
      <button
        type="submit"
        aria-label="Buscar"
        className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
      >
        <Icon name="arrowRight" />
      </button>
    </form>
  )
}
