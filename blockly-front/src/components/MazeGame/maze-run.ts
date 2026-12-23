/**
 * Interpretador dos blocos do labirinto: roda a pilha do espaço de trabalho
 * e registra cada passo (com o id do bloco) para a animação.
 */
import { DIRS } from './maze-canvas'

// `id` é o bloco que gerou o passo, destacado no espaço de trabalho
// durante a animação. `check` é um bloco de lógica testando o caminho ou o
// de repetição começando uma volta: só destaca, não move o personagem.
export type LogEntry =
  | { t: 'move'; x: number; y: number; d: number; id: string }
  | { t: 'turn'; d: number; id: string }
  | { t: 'check'; id: string }
  | { t: 'fail'; id?: string }
  | { t: 'done' }

export type RunState = { x: number; y: number; d: number }
export type RunContext = {
  state: RunState
  log: LogEntry[]
  ticks: number
  finish: { x: number; y: number }
  pathAt: (x: number, y: number) => boolean
}

export function runMazeBlocks(workspace: any, context: RunContext) {
  const topBlocks = workspace
    .getTopBlocks(true)
    .filter((block: any) => block.type?.startsWith('maze_'))

  for (const block of topBlocks) {
    if (!runMazeSequence(block, context)) return false
    if (isAtFinish(context)) return true
  }

  return isAtFinish(context)
}

export function runMazeSequence(block: any, context: RunContext): boolean {
  let current = block

  while (current) {
    if (!runMazeBlock(current, context)) return false
    current = current.getNextBlock?.()
  }

  return true
}

export function runMazeBlock(block: any, context: RunContext): boolean {
  if (context.ticks-- <= 0) return false

  const { state, log } = context
  switch (block.type) {
    case 'maze_move': {
      const { dx, dy } = DIRS[state.d]
      const nx = state.x + dx
      const ny = state.y + dy
      if (!context.pathAt(nx, ny)) {
        log.push({ t: 'fail', id: block.id })
        return false
      }
      state.x = nx
      state.y = ny
      log.push({ t: 'move', x: state.x, y: state.y, d: state.d, id: block.id })
      return true
    }
    case 'maze_turn':
      state.d =
        block.getFieldValue('DIR') === 'L'
          ? (state.d + 3) % 4
          : (state.d + 1) % 4
      log.push({ t: 'turn', d: state.d, id: block.id })
      return true
    case 'maze_if': {
      log.push({ t: 'check', id: block.id })
      if (isPathForBlockDirection(block, context)) {
        return runMazeSequence(block.getInputTargetBlock?.('DO'), context)
      }
      return true
    }
    case 'maze_ifelse': {
      log.push({ t: 'check', id: block.id })
      const inputName = isPathForBlockDirection(block, context) ? 'DO' : 'ELSE'
      return runMazeSequence(block.getInputTargetBlock?.(inputName), context)
    }
    case 'maze_forever': {
      const body = block.getInputTargetBlock?.('DO')
      if (!body) return false
      while (!isAtFinish(context)) {
        log.push({ t: 'check', id: block.id })
        if (!runMazeSequence(body, context)) return false
        if (context.ticks <= 0) return false
      }
      return true
    }
    default:
      return true
  }
}

export function isAtFinish({ state, finish }: RunContext) {
  return state.x === finish.x && state.y === finish.y
}

export function isPathForBlockDirection(block: any, context: RunContext) {
  const offset =
    block.getFieldValue('DIR') === 'L'
      ? -1
      : block.getFieldValue('DIR') === 'R'
        ? 1
        : 0
  const dir = DIRS[(context.state.d + offset + 4) % 4]
  return context.pathAt(context.state.x + dir.dx, context.state.y + dir.dy)
}
