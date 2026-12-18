'use client'

import { recordVisit } from '@/lib/nav-history'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Registra cada endereço visitado nesta aba (lib/nav-history), inclusive as
 * trocas de página das listas (pushState) e o voltar/avançar do navegador.
 * Não renderiza nada.
 */
export function NavHistoryTracker() {
  const pathname = usePathname()
  const query = useSearchParams().toString()

  useEffect(() => {
    recordVisit(pathname + (query ? `?${query}` : ''))
  }, [pathname, query])

  return null
}
