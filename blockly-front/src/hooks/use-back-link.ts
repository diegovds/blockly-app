'use client'

import { previousEntry } from '@/lib/nav-history'
import { useRouter } from 'next/navigation'
import { useCallback, type MouseEvent } from 'react'

/**
 * onClick para um link de "voltar". Se o destino é a página anterior desta
 * aba, volta de fato, como o botão do navegador: o histórico não ganha uma
 * entrada nova, e o voltar do navegador depois continua no caminho certo.
 * Senão (link aberto direto, outra origem), o link navega normalmente.
 */
export function useBackLink(href: string) {
  const router = useRouter()

  return useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      // Ctrl/Cmd/Shift ou botão do meio: abrir em outra aba, como link
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return
      if (previousEntry() === href) {
        e.preventDefault()
        router.back()
      }
    },
    [href, router],
  )
}
