'use client'

import { Icon } from '@/components/ui/icon'
import { useBackLink } from '@/hooks/use-back-link'
import { useLastList } from '@/hooks/use-last-list'
import Link from 'next/link'

/**
 * Volta para a lista de onde veio (home, busca ou painel), na mesma página.
 * Se ela é a página anterior, volta como o botão do navegador
 */
export function BackToList() {
  const back = useLastList()
  const onClick = useBackLink(back.href)

  return (
    <Link
      href={back.href}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded text-sm text-white/60 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 focus-visible:outline-solid"
    >
      <Icon name="arrowLeft" className="h-4 w-4" />
      {back.label}
    </Link>
  )
}
