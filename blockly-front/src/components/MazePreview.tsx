'use client'

import { useEffect, useRef } from 'react'

const SQ = 46

const SHAPES: Record<string, [number, number]> = {
  10010: [4, 0],
  10100: [3, 3],
  11000: [0, 1],
  10001: [0, 2],
  11010: [4, 1],
  10101: [3, 2],
  10011: [0, 0],
  10110: [2, 0],
  11100: [4, 2],
  11001: [2, 3],
  11011: [1, 1],
  10111: [1, 0],
  11110: [2, 1],
  11101: [1, 2],
  11111: [2, 2],
  null0: [4, 3],
  null1: [3, 0],
  null2: [3, 1],
  null3: [0, 3],
  null4: [1, 3],
}

// Labirinto demo: 8 cols × 7 rows. 0 = parede, 1 = caminho, 2 = personagem,
// 3 = fim.
const DEMO_MAZE = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [0, 2, 1, 1, 0, 0, 0, 0],
  [0, 0, 0, 1, 0, 0, 0, 0],
  [0, 0, 0, 1, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 1, 0, 0],
  [0, 0, 0, 0, 0, 1, 3, 0],
  [0, 0, 0, 0, 0, 0, 0, 0],
]

function tileCode(maze: number[][], x: number, y: number) {
  const ROWS = maze.length
  const COLS = maze[0].length
  const g = (tx: number, ty: number) =>
    tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS
      ? '0'
      : maze[ty][tx] === 0
        ? '0'
        : '1'
  const self = g(x, y)
  if (self === '0')
    return (x + y) % 3 === 0 ? 'null0' : `null${((x * 3 + y * 7) % 4) + 1}`
  const code = `${g(x, y)}${g(x, y - 1)}${g(x - 1, y)}${g(x, y + 1)}${g(x + 1, y)}`
  return code === '10000' ? '11111' : code
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = () => res(img)
    img.src = src
  })
}

export default function MazePreview({
  className,
  maze = DEMO_MAZE,
}: {
  className?: string
  maze?: number[][]
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ROWS = maze.length
  const COLS = maze[0].length
  const W = COLS * SQ
  const H = ROWS * SQ

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false

    Promise.all([
      loadImg('/tiles.png'),
      loadImg('/pegman.png'),
      loadImg('/marker.png'),
    ]).then(([tiles, pegman, marker]) => {
      // Fundo sandy checker
      ctx.fillStyle = 'hsl(42,28%,86%)'
      ctx.fillRect(0, 0, W, H)
      for (let cy = 0; cy < ROWS; cy++) {
        for (let cx = 0; cx < COLS; cx++) {
          if ((cx + cy) % 2 === 0) {
            ctx.fillStyle = 'rgba(14,22,38,0.05)'
            ctx.fillRect(cx * SQ, cy * SQ, SQ, SQ)
          }
        }
      }

      // Tiles
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const code = tileCode(maze, x, y)
          const [sc, sr] = SHAPES[code] ?? [4, 3]
          ctx.drawImage(tiles, sc * 50, sr * 50, 50, 50, x * SQ, y * SQ, SQ, SQ)
          if (maze[y][x] === 2) {
            // Quadro 4: virado para leste, a direção em que o jogo o põe
            // neste nível (o caminho sai para a direita)
            ctx.drawImage(
              pegman,
              4 * 49,
              0,
              49,
              51,
              x * SQ + 1,
              y * SQ - Math.round(SQ * 0.15),
              SQ,
              Math.round(SQ * 1.1),
            )
          }
          if (maze[y][x] === 3) {
            ctx.drawImage(
              marker,
              0,
              0,
              20,
              34,
              x * SQ + Math.round(SQ * 0.3),
              y * SQ - Math.round(SQ * 0.1),
              Math.round(SQ * 0.43),
              Math.round(SQ * 0.73),
            )
          }
        }
      }

      // Grid sutil
      ctx.strokeStyle = 'rgba(34,197,94,0.3)'
      ctx.lineWidth = 0.5
      ctx.translate(0.5, 0.5)
      for (let i = SQ; i < W; i += SQ) {
        ctx.beginPath()
        ctx.moveTo(i, 0)
        ctx.lineTo(i, H)
        ctx.stroke()
      }
      for (let i = SQ; i < H; i += SQ) {
        ctx.beginPath()
        ctx.moveTo(0, i)
        ctx.lineTo(W, i)
        ctx.stroke()
      }
    })
  }, [maze, ROWS, COLS, W, H])

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      className={className}
      style={{ imageRendering: 'pixelated', display: 'block' }}
      aria-hidden
    />
  )
}
