// Mesmas regras do jogo no front (blockly-front/src/utils/maze-solver.ts).
// Se mudar o limite da animação ou a direção inicial lá, mude aqui também.

type Point = { x: number; y: number }

// N, L, S, O
const DIRS = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
]

// A animação do jogo mostra até 150 entradas de log, e a última é "done",
// então um nível precisa ser concluído em até 149 passos (mover ou virar)
export const MAX_SOLUTION_STEPS = 149

export type LevelSolvability =
  | { kind: 'ok'; steps: number }
  | { kind: 'unreachable' }
  | { kind: 'too-long'; steps: number }

function findTile(level: number[][], value: number): Point | null {
  for (let y = 0; y < level.length; y++) {
    for (let x = 0; x < level[y].length; x++) {
      if (level[y][x] === value) return { x, y }
    }
  }
  return null
}

/**
 * Menor número de passos (cada mover ou virar conta 1) do início ao fim.
 * Nenhum programa do jogo anda menos que isso, com ou sem repetição.
 * Busca em largura sobre (x, y, direção). Retorna null se o fim é inalcançável.
 */
function shortestSteps(level: number[][], start: Point, finish: Point) {
  const rows = level.length
  const cols = level[0]?.length ?? 0
  const pathAt = (x: number, y: number) =>
    x >= 0 && y >= 0 && y < rows && x < cols && level[y][x] !== 0

  // Direção inicial: a primeira com caminho, na ordem L, S, O, N
  const startDir =
    [1, 2, 3, 0].find((d) =>
      pathAt(start.x + DIRS[d].dx, start.y + DIRS[d].dy),
    ) ?? 1

  const key = (x: number, y: number, d: number) => (y * cols + x) * 4 + d
  const dist = new Map([[key(start.x, start.y, startDir), 0]])
  const queue: Array<[number, number, number]> = [[start.x, start.y, startDir]]

  for (let head = 0; head < queue.length; head++) {
    const [x, y, d] = queue[head]
    const steps = dist.get(key(x, y, d))!
    if (x === finish.x && y === finish.y) return steps

    const { dx, dy } = DIRS[d]
    const next: Array<[number, number, number]> = [
      [x, y, (d + 3) % 4],
      [x, y, (d + 1) % 4],
    ]
    if (pathAt(x + dx, y + dy)) next.push([x + dx, y + dy, d])

    for (const [nx, ny, nd] of next) {
      const k = key(nx, ny, nd)
      if (dist.has(k)) continue
      dist.set(k, steps + 1)
      queue.push([nx, ny, nd])
    }
  }

  return null
}

/** Se o nível pode ser concluído no jogo. Supõe um início (2) e um fim (3) */
export function checkLevelSolvable(level: number[][]): LevelSolvability {
  const start = findTile(level, 2)
  const finish = findTile(level, 3)
  if (!start || !finish) return { kind: 'unreachable' }

  const steps = shortestSteps(level, start, finish)
  if (steps === null) return { kind: 'unreachable' }
  if (steps > MAX_SOLUTION_STEPS) return { kind: 'too-long', steps }
  return { kind: 'ok', steps }
}
