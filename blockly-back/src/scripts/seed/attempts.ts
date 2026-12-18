import { createHash } from 'node:crypto'
import type { playSessions } from '../../db/schema/index.js'

type SessionRow = typeof playSessions.$inferInsert

const MINUTE = 60 * 1000
const SESSION_TTL = 30 * MINUTE

/**
 * Gerador pseudoaleatório com semente (mulberry32): o seed dá o mesmo
 * resultado sempre, e sementes vizinhas (1, 2, 3…) já começam diferentes
 */
function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

/**
 * Tentativas de um jogo, como se gente de verdade tivesse jogado desde que
 * ele foi publicado: uma tentativa concluída para cada jogada do contador
 * (executions) e mais algumas abandonadas, com taxa de conclusão entre 45%
 * e 85%. As datas pesam mais para o fim, como num jogo que segue sendo
 * descoberto, e nenhuma passa de agora.
 */
export function attemptsFor(input: {
  mazeId: string
  createdAt: Date
  executions: number
  seed: number
}): SessionRow[] {
  const next = random(input.seed)
  const start = input.createdAt.getTime()
  const span = Math.max(Date.now() - start - SESSION_TTL, 0)
  const completionRate = 0.45 + next() * 0.4
  const attempts = Math.round(input.executions / completionRate)

  return Array.from({ length: attempts }, (_, index) => {
    // u^0.6 puxa as datas para perto de hoje
    const openedAt = new Date(start + span * next() ** 0.6)
    const completed = index < input.executions
    const usedAt = completed
      ? new Date(openedAt.getTime() + (1 + next() * 20) * MINUTE)
      : null

    return {
      mazeId: input.mazeId,
      // O token em si não existe: só precisa ser um hash único
      tokenHash: createHash('sha256')
        .update(`seed:${input.mazeId}:${index}`)
        .digest('hex'),
      createdAt: openedAt,
      expiresAt: new Date(openedAt.getTime() + SESSION_TTL),
      usedAt,
    }
  })
}
