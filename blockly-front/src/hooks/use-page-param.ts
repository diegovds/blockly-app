'use client'

import { markNextAsReplace } from '@/lib/nav-history'
import { parsePage } from '@/lib/page-param'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect } from 'react'

function urlWith(key: string, page: number) {
  const params = new URLSearchParams(window.location.search)
  if (page > 1) params.set(key, String(page))
  else params.delete(key)
  const query = params.toString()
  return query ? `?${query}` : window.location.pathname
}

/**
 * Página de uma lista guardada na URL (?page=2), e não no estado: ao abrir
 * um jogo e voltar, a lista reabre na mesma página. A troca usa pushState,
 * que o Next sincroniza com o useSearchParams sem ir ao servidor; o voltar
 * do navegador também passa pelas páginas.
 */
export function usePageParam(key = 'page') {
  const page = parsePage(useSearchParams().get(key))

  const setPage = useCallback(
    (next: number) => window.history.pushState(null, '', urlWith(key, next)),
    [key],
  )

  return [page, setPage] as const
}

/**
 * Troca uma página que não existe mais (o último jogo dela foi excluído, ou
 * a URL foi editada) pela última. Fica separado porque o total só vem com
 * os dados, que dependem da página.
 */
export function useClampPage(
  key: string,
  page: number,
  totalPages: number | undefined,
) {
  useEffect(() => {
    if (totalPages && page > totalPages) {
      markNextAsReplace()
      window.history.replaceState(null, '', urlWith(key, totalPages))
    }
  }, [key, page, totalPages])
}
