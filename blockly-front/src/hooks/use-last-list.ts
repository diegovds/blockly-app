'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useSyncExternalStore } from 'react'

const KEY = 'last-list'

export type LastList = { href: string; label: string }

const HOME: LastList = { href: '/', label: 'Jogos' }

/**
 * Guarda a lista em que a pessoa está (home, busca ou painel), com a página
 * e o termo da URL, para o "voltar" da página do jogo levar de volta a ela.
 * Fica na sessionStorage: vale só para esta aba.
 */
export function useRememberList(label: string) {
  const query = useSearchParams().toString()

  useEffect(() => {
    const href = window.location.pathname + (query ? `?${query}` : '')
    sessionStorage.setItem(KEY, JSON.stringify({ href, label }))
  }, [label, query])
}

/**
 * A última lista visitada nesta aba. No servidor e na hidratação é a home;
 * logo depois o React lê a sessionStorage (useSyncExternalStore).
 */
export function useLastList(): LastList {
  const saved = useSyncExternalStore(
    noSubscribe,
    () => sessionStorage.getItem(KEY),
    () => null,
  )

  return useMemo(() => {
    try {
      const list = JSON.parse(saved ?? 'null')
      if (typeof list?.href === 'string' && typeof list?.label === 'string') {
        return list as LastList
      }
    } catch {
      // Valor inválido: fica a home
    }
    return HOME
  }, [saved])
}

// A lista muda em outra página, não enquanto esta está aberta
const noSubscribe = () => () => {}
