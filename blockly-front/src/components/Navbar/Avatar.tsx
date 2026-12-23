import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'

/** Iniciais do primeiro e do último nome: "Lucas Martins" vira "LM" */
function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  const letters =
    words.length === 1
      ? words[0].slice(0, 2)
      : words[0][0] + words[words.length - 1][0]
  return letters.toUpperCase()
}

/** Círculo neutro com as iniciais, para não disputar cor com o logo */
export function Avatar({
  name,
  className,
}: {
  /** null: nome desconhecido (back fora do ar com um token antigo) */
  name: string | null
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 font-display text-xs font-semibold text-white ring-1 ring-white/15 ring-inset',
        className,
      )}
    >
      {name ? initials(name) : <Icon name="user" />}
    </span>
  )
}
