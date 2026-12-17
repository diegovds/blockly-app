import { getUsers } from '@/http/api'
import { keepPreviousData, queryOptions } from '@tanstack/react-query'

/**
 * Jogos por página no dashboard. A sessão (lib/auth) busca o perfil com o
 * mesmo limite, e o dashboard põe esse resultado no cache como a página 1.
 */
export const PROFILE_PAGE_LIMIT = 10

/** Mesma chave no servidor (dado da sessão) e no cliente (useProfile). */
export function profileQueryOptions(page = 1, limit = PROFILE_PAGE_LIMIT) {
  return queryOptions({
    queryKey: ['profile', page, limit],
    queryFn: () => getUsers({ page, limit }),
    staleTime: 30_000,
    // Ao trocar de página, o cabeçalho continua com os dados da anterior
    placeholderData: keepPreviousData,
  })
}
