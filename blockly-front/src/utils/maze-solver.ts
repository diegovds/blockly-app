export type SolveAction = 'move' | 'L' | 'R'

type Point = { x: number; y: number }

/** Bloco no formato de serialização do Blockly (`serialization.blocks`) */
export type BlockState = {
  type: string
  fields?: Record<string, string>
  inputs?: Record<string, { block: BlockState }>
  next?: { block: BlockState }
}

type Maze = {
  level: number[][]
  start: Point
  startDir: number
  finish: Point
}

// N, L, S, O — mesma ordem de DIRS no MazeGame
const DIRS = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
]

// Limites do MazeGame: ticks da execução e entradas que a animação mostra.
// O log ganha uma entrada "done" no fim, então cabem 149 passos, não 150
const MAX_TICKS = 10_000
export const MAX_ANIMATION_LOG = 150
export const MAX_ANIMATED_STEPS = MAX_ANIMATION_LOG - 1

/** Direção inicial do personagem: a primeira com caminho, na ordem L, S, O, N */
export function getStartDir(level: number[][], start: Point): number {
  const rows = level.length
  const cols = level[0]?.length ?? 0
  const pathAt = (x: number, y: number) =>
    x >= 0 && y >= 0 && y < rows && x < cols && level[y][x] !== 0

  return (
    [1, 2, 3, 0].find((dir) =>
      pathAt(start.x + DIRS[dir].dx, start.y + DIRS[dir].dy),
    ) ?? 1
  )
}

function findTile(level: number[][], value: number): Point | null {
  for (let y = 0; y < level.length; y++)
    for (let x = 0; x < level[y].length; x++)
      if (level[y][x] === value) return { x, y }
  return null
}

export type LevelSolvability =
  | { kind: 'ok'; steps: number }
  | { kind: 'unreachable' }
  | { kind: 'too-long'; steps: number }

/**
 * Se o nível pode ser concluído no jogo. Nenhum programa anda menos que a
 * menor sequência de "mover" e "virar", então ela é o mínimo de passos.
 * Supõe um início (2) e um fim (3) no nível.
 */
export function checkLevelSolvable(level: number[][]): LevelSolvability {
  const start = findTile(level, 2)
  const finish = findTile(level, 3)
  if (!start || !finish) return { kind: 'unreachable' }

  const actions = solveMaze(level, start, getStartDir(level, start), finish)
  if (!actions) return { kind: 'unreachable' }
  if (actions.length > MAX_ANIMATED_STEPS)
    return { kind: 'too-long', steps: actions.length }
  return { kind: 'ok', steps: actions.length }
}

// ── Blocos ───────────────────────────────────────────────────────────────────

const move = (): BlockState => ({ type: 'maze_move' })
const turn = (dir: 'L' | 'R'): BlockState => ({
  type: 'maze_turn',
  fields: { DIR: dir },
})

/** Encadeia blocos um embaixo do outro */
function chain(blocks: BlockState[]): BlockState | undefined {
  let head: BlockState | undefined
  for (let i = blocks.length - 1; i >= 0; i--) {
    head = head ? { ...blocks[i], next: { block: head } } : blocks[i]
  }
  return head
}

const forever = (body: BlockState[]): BlockState => ({
  type: 'maze_forever',
  inputs: { DO: { block: chain(body)! } },
})

const ifElse = (
  dir: 'F' | 'L' | 'R',
  then: BlockState[],
  otherwise: BlockState[],
): BlockState => ({
  type: 'maze_ifelse',
  fields: { DIR: dir },
  inputs: {
    DO: { block: chain(then)! },
    ELSE: { block: chain(otherwise)! },
  },
})

type Dir = 'F' | 'L' | 'R'

/**
 * Programas candidatos com repetição e lógica, do mais simples ao mais geral
 * (no empate de movimentos, vence o que vem antes). Seguir a parede resolve
 * todo labirinto sem ciclos, mas entra nos becos do caminho; os programas por
 * prioridade de direção evitam becos que a parede não evita. Qualquer um pode
 * andar em círculos, então cada candidato é simulado antes de ser usado.
 */
function candidatePrograms(): BlockState[] {
  const followWall = (hand: 'L' | 'R') => {
    const other = hand === 'L' ? 'R' : 'L'
    return forever([
      ifElse(
        hand,
        [turn(hand), move()],
        [ifElse('F', [move()], [turn(other)])],
      ),
    ])
  }

  // Tenta as direções na ordem dada: a primeira com caminho leva um passo
  // (virar e mover, ou só mover se for em frente); sem nenhuma, é um beco e
  // o personagem dá meia-volta
  const byPriority = ([first, second, third]: [Dir, Dir, Dir]) => {
    const step = (dir: Dir) => (dir === 'F' ? [move()] : [turn(dir), move()])
    return forever([
      ifElse(first, step(first), [
        ifElse(second, step(second), [
          ifElse(third, step(third), [turn('R'), turn('R')]),
        ]),
      ]),
    ])
  }
  const orders: Array<[Dir, Dir, Dir]> = [
    ['F', 'L', 'R'],
    ['F', 'R', 'L'],
    ['L', 'F', 'R'],
    ['R', 'F', 'L'],
    ['L', 'R', 'F'],
    ['R', 'L', 'F'],
  ]

  return [
    forever([move()]),
    followWall('R'),
    followWall('L'),
    ...orders.map(byPriority),
  ]
}

// ── Simulação (mesmas regras do runMazeBlock do MazeGame) ────────────────────

function simulate(program: BlockState, maze: Maze) {
  const { level, finish } = maze
  const rows = level.length
  const cols = level[0]?.length ?? 0
  const pathAt = (x: number, y: number) =>
    x >= 0 && y >= 0 && y < rows && x < cols && level[y][x] !== 0

  const s = { x: maze.start.x, y: maze.start.y, d: maze.startDir }
  let ticks = MAX_TICKS
  let steps = 0
  let moves = 0
  const atFinish = () => s.x === finish.x && s.y === finish.y

  const pathTo = (dir: string | undefined) => {
    const offset = dir === 'L' ? -1 : dir === 'R' ? 1 : 0
    const { dx, dy } = DIRS[(s.d + offset + 4) % 4]
    return pathAt(s.x + dx, s.y + dy)
  }

  const runSequence = (block: BlockState | undefined): boolean => {
    for (let b = block; b; b = b.next?.block) {
      if (!runBlock(b)) return false
    }
    return true
  }

  const runBlock = (b: BlockState): boolean => {
    if (ticks-- <= 0) return false
    switch (b.type) {
      case 'maze_move': {
        const { dx, dy } = DIRS[s.d]
        if (!pathAt(s.x + dx, s.y + dy)) return false
        s.x += dx
        s.y += dy
        steps++
        moves++
        return true
      }
      case 'maze_turn':
        s.d = b.fields?.DIR === 'L' ? (s.d + 3) % 4 : (s.d + 1) % 4
        steps++
        return true
      case 'maze_if':
        return pathTo(b.fields?.DIR) ? runSequence(b.inputs?.DO?.block) : true
      case 'maze_ifelse':
        return runSequence(
          pathTo(b.fields?.DIR) ? b.inputs?.DO?.block : b.inputs?.ELSE?.block,
        )
      case 'maze_forever': {
        const body = b.inputs?.DO?.block
        if (!body) return false
        while (!atFinish()) {
          if (!runSequence(body)) return false
          if (ticks <= 0) return false
        }
        return true
      }
      default:
        return true
    }
  }

  const ok = runSequence(program) && atFinish()
  return { ok: ok && steps <= MAX_ANIMATED_STEPS, steps, moves }
}

// ── Solução linear ───────────────────────────────────────────────────────────

/**
 * Menor sequência de "mover" e "virar" do início ao fim. Busca em largura
 * sobre (x, y, direção). Retorna null se o fim for inalcançável.
 */
export function solveMaze(
  level: number[][],
  start: Point,
  startDir: number,
  finish: Point,
): SolveAction[] | null {
  const rows = level.length
  const cols = level[0]?.length ?? 0
  const pathAt = (x: number, y: number) =>
    x >= 0 && y >= 0 && y < rows && x < cols && level[y][x] !== 0

  const key = (x: number, y: number, d: number) => (y * cols + x) * 4 + d
  const prev = new Map<number, { from: number; action: SolveAction }>()
  const startKey = key(start.x, start.y, startDir)
  const seen = new Set([startKey])
  const queue: Array<[number, number, number]> = [[start.x, start.y, startDir]]

  for (let head = 0; head < queue.length; head++) {
    const [x, y, d] = queue[head]
    const current = key(x, y, d)

    if (x === finish.x && y === finish.y) {
      const actions: SolveAction[] = []
      for (let k = current; k !== startKey; ) {
        const step = prev.get(k)!
        actions.push(step.action)
        k = step.from
      }
      return actions.reverse()
    }

    const { dx, dy } = DIRS[d]
    const next: Array<[number, number, number, SolveAction]> = [
      [x + dx, y + dy, d, 'move'],
      [x, y, (d + 3) % 4, 'L'],
      [x, y, (d + 1) % 4, 'R'],
    ]

    for (const [nx, ny, nd, action] of next) {
      if (action === 'move' && !pathAt(nx, ny)) continue
      const k = key(nx, ny, nd)
      if (seen.has(k)) continue
      seen.add(k)
      prev.set(k, { from: current, action })
      queue.push([nx, ny, nd])
    }
  }

  return null
}

// ── Ponto de entrada ─────────────────────────────────────────────────────────

export type MazeSolution =
  | { kind: 'loop' | 'linear'; program: BlockState }
  | { kind: 'too-long' }
  | { kind: 'unreachable' }

/**
 * Escolhe a solução a mostrar: o programa com repetição e lógica que chega
 * ao fim com menos movimentos (sem entrar em becos quando há como evitar;
 * no empate, o mais simples). Se nenhum servir, a sequência linear mais curta
 */
export function findSolution(
  level: number[][],
  start: Point,
  startDir: number,
  finish: Point,
): MazeSolution {
  const maze = { level, start, startDir, finish }

  const linear = solveMaze(level, start, startDir, finish)
  if (!linear || linear.length === 0) return { kind: 'unreachable' }

  let best: { program: BlockState; moves: number } | null = null
  for (const program of candidatePrograms()) {
    const result = simulate(program, maze)
    // Estritamente menor: no empate, fica o candidato anterior (mais simples)
    if (result.ok && (!best || result.moves < best.moves)) {
      best = { program, moves: result.moves }
    }
  }
  if (best) return { kind: 'loop', program: best.program }

  const program = chain(linear.map((a) => (a === 'move' ? move() : turn(a))))!
  if (!simulate(program, maze).ok) return { kind: 'too-long' }
  return { kind: 'linear', program }
}
