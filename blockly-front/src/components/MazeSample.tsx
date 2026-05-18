function makeMaze(n: number, seed = 0) {
  const grid = Array.from({ length: n }, () => Array(n).fill(0))
  let randomSeed = (seed * 9301 + 49297) % 233280
  const rand = () => {
    randomSeed = (randomSeed * 9301 + 49297) % 233280
    return randomSeed / 233280
  }

  let x = Math.floor(rand() * (n - 2)) + 1
  let y = Math.floor(rand() * (n - 2)) + 1
  const sx = x
  const sy = y

  for (let step = 0; step < n * 2; step++) {
    if (x >= 0 && y >= 0 && x < n && y < n) grid[y][x] = 1
    const dir = Math.floor(rand() * 4)
    if (dir === 0) x = Math.min(n - 1, x + 1)
    if (dir === 1) x = Math.max(0, x - 1)
    if (dir === 2) y = Math.min(n - 1, y + 1)
    if (dir === 3) y = Math.max(0, y - 1)
  }

  grid[sy][sx] = 2
  grid[y][x] = 3
  return grid
}

type Props = {
  size?: number
  cells?: number
  seed?: number
  variant?: 'ink' | 'sun'
  className?: string
}

export default function MazeSample({
  size = 120,
  cells = 8,
  seed = 0,
  variant = 'ink',
  className,
}: Props) {
  const grid = makeMaze(cells, seed)
  const cellSize = size / cells
  const background =
    variant === 'sun' ? 'hsl(var(--cat-events) / 0.18)' : '#dbd5c2'

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      aria-hidden="true"
    >
      <rect width={size} height={size} fill={background} />
      {grid.map((row, y) =>
        row.map((value, x) => {
          if (value === 0) return null
          const fill =
            value === 2
              ? 'hsl(var(--cat-loops))'
              : value === 3
                ? 'hsl(var(--cat-danger))'
                : 'hsl(var(--cat-events))'
          return (
            <rect
              key={`${x}-${y}`}
              x={x * cellSize}
              y={y * cellSize}
              width={cellSize}
              height={cellSize}
              fill={fill}
            />
          )
        }),
      )}
      {Array.from({ length: cells + 1 }).map((_, i) => (
        <g key={i}>
          <line
            x1={0}
            y1={i * cellSize}
            x2={size}
            y2={i * cellSize}
            stroke="rgba(14,22,38,0.08)"
            strokeWidth="0.5"
          />
          <line
            x1={i * cellSize}
            y1={0}
            x2={i * cellSize}
            y2={size}
            stroke="rgba(14,22,38,0.08)"
            strokeWidth="0.5"
          />
        </g>
      ))}
    </svg>
  )
}
