'use client'

import { Icon } from '@/components/ui/icon'
import { useLastList } from '@/hooks/use-last-list'
import Link from 'next/link'

/** Volta para a lista de onde veio (home, busca ou painel), na mesma página */
export function BackToList() {
  const back = useLastList()

  return (
    <Link
      href={back.href}
      className="inline-flex items-center gap-1.5 rounded text-sm text-white/60 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
    >
      <Icon name="arrowLeft" className="h-4 w-4" />
      {back.label}
    </Link>
  )
}
