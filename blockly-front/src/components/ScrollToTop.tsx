'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

/**
 * Leva a página ao topo a cada troca de rota. O Next já faz isso, mas falha
 * em algumas rotas com loading.tsx (indo para o início ou para o painel, a
 * página abria na altura da anterior). O voltar e o avançar do navegador
 * ficam de fora: neles o Next restaura a posição salva. Não renderiza nada.
 */
export function ScrollToTop() {
  const pathname = usePathname()
  // Rota de destino do último voltar/avançar. Guardar a rota, e não um
  // booleano, evita que um voltar entre páginas da mesma lista (só muda a
  // query) deixe a marca acesa para a próxima navegação comum
  const historyTarget = useRef<string | null>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    const onPopState = () => {
      historyTarget.current = window.location.pathname
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const fromHistory = historyTarget.current === pathname
    historyTarget.current = null
    if (fromHistory) return
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
