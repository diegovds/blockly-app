import { type GetMazesId200, getMazesId } from '@/http/api'
import { HttpError } from '@/lib/fetch-client'
import { cache } from 'react'

export type MazeResult =
  | { status: 'found'; maze: GetMazesId200 }
  | { status: 'missing' }
  | { status: 'unavailable' }

/**
 * Jogo para as páginas /mazes/:id e /play/:id. O cache do React faz
 * generateMetadata e a página dividirem a mesma resposta (uma ida ao back por
 * acesso). Só 404 (jogo apagado) e 400 (id que não é UUID) contam como "não
 * existe"; back fora do ar ou 5xx é outra coisa, e a página não pode dizer
 * que um jogo que existe sumiu.
 */
export const getMaze = cache(async (id: string): Promise<MazeResult> => {
  try {
    const maze = await getMazesId(id, { cache: 'no-store' })
    return { status: 'found', maze }
  } catch (error) {
    if (
      error instanceof HttpError &&
      (error.status === 404 || error.status === 400)
    ) {
      return { status: 'missing' }
    }
    return { status: 'unavailable' }
  }
})
