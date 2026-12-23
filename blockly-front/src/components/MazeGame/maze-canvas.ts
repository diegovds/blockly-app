/**
 * Desenho do labirinto da página de jogar, compartilhado com a demo da
 * página Sobre: mesmo tamanho de casa, mesmos tiles, mesmo personagem.
 */
import { NO_IMAGE_BACKGROUND } from '@/utils/level-preview'

export const SQ = 50
export const PEGMAN_FRAME_W = 49
export const PEGMAN_FRAME_H = 51
export const PEGMAN_SCALE = 1.18
export const PEGMAN_OFFSET_X = 0
export const PEGMAN_OFFSET_Y = -9
// Folga acima do labirinto na camada do personagem: na 1ª linha o pegman
// passa ~14px da borda de cima e o marcador 8px. Sem ela, ou o sprite era
// cortado, ou precisava ser empurrado para baixo, para fora da casa.
export const FG_PAD = 16
export const PEGMAN_NORMAL_FRAMES = [0, 4, 8, 12]
export const PEGMAN_IMPACT_FRAMES = [16, 17, 18, 19, 20]

export const SHAPES: Record<string, [number, number]> = {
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

// N, E, S, W
export const DIRS = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
]

export type Level = number[][]

export function tileShape(
  level: Level,
  x: number,
  y: number,
  seed: number,
): string {
  const R = level.length,
    C = level[0].length
  const g = (tx: number, ty: number) =>
    tx < 0 || ty < 0 || tx >= C || ty >= R
      ? '0'
      : level[ty][tx] === 0
        ? '0'
        : '1'
  if (g(x, y) === '0') return seed % 5 === 0 ? 'null0' : `null${(seed % 4) + 1}`
  const code = `${g(x, y)}${g(x, y - 1)}${g(x - 1, y)}${g(x, y + 1)}${g(x + 1, y)}`
  return code === '10000' ? '11111' : code
}

export function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })
}

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  ctx.save()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.lineWidth = 1

  for (let x = 0.5; x <= width; x += SQ) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }

  for (let y = 0.5; y <= height; y += SQ) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }

  ctx.restore()
}

/** Fundo (imagem ou cor lisa), tiles do caminho e a grade */
export function drawBoard(
  ctx: CanvasRenderingContext2D,
  {
    level,
    shapes,
    tiles,
    bg,
  }: {
    level: Level
    shapes: string[][]
    tiles: HTMLImageElement
    bg: HTMLImageElement | null
  },
) {
  const rows = level.length
  const cols = level[0].length
  const W = cols * SQ
  const H = rows * SQ
  if (bg) {
    // Background image loaded — draw normally
    ctx.drawImage(bg, 0, 0, W, H)
  } else {
    // Sem imagem: fundo liso, o mesmo do preview dos cards. A grade vem abaixo
    ctx.fillStyle = NO_IMAGE_BACKGROUND
    ctx.fillRect(0, 0, W, H)
  }

  // Draw only non-empty tiles (0 = wall/empty → let background image show through)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (level[y][x] === 0) continue // skip — background shows
      const s = shapes[y]?.[x] ?? 'null0'
      const [sc, sr] = SHAPES[s] ?? [4, 3]
      ctx.drawImage(tiles, sc * SQ, sr * SQ, SQ, SQ, x * SQ, y * SQ, SQ, SQ)
    }
  }

  // Grid drawn on canvas (not burned into the saved image)
  ctx.translate(0.5, 0.5)
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = SQ; i <= W; i += SQ) {
    ctx.moveTo(i, 0)
    ctx.lineTo(i, H)
  }
  for (let i = SQ; i <= H; i += SQ) {
    ctx.moveTo(0, i)
    ctx.lineTo(W, i)
  }
  ctx.stroke()
  ctx.translate(-0.5, -0.5)
}

/** Camada de cima: grade, marcador de chegada, personagem e o feixe que testa o caminho */
export function drawPieces(
  ctx: CanvasRenderingContext2D,
  {
    W,
    H,
    finish,
    pegman: pImg,
    marker,
    x: px,
    y: py,
    dir: pd,
    showScan = false,
    frame: pegmanFrame = PEGMAN_NORMAL_FRAMES[pd] ?? 0,
  }: {
    W: number
    H: number
    finish: { x: number; y: number }
    pegman: HTMLImageElement | null
    marker: HTMLImageElement | null
    x: number
    y: number
    dir: number
    showScan?: boolean
    frame?: number
  },
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, W, H + FG_PAD)
  ctx.translate(0, FG_PAD)
  drawGrid(ctx, W, H)
  if (marker) {
    ctx.drawImage(
      marker,
      0,
      0,
      20,
      34,
      finish.x * SQ + 15,
      finish.y * SQ - 8,
      20,
      34,
    )
  }
  // Draw pegman from the original Blockly Maze sprite sheet.
  if (pImg) {
    const pegmanW = PEGMAN_FRAME_W * PEGMAN_SCALE
    const pegmanH = PEGMAN_FRAME_H * PEGMAN_SCALE
    ctx.drawImage(
      pImg,
      pegmanFrame * PEGMAN_FRAME_W,
      0,
      PEGMAN_FRAME_W,
      PEGMAN_FRAME_H,
      px * SQ + SQ / 2 - pegmanW / 2 + PEGMAN_OFFSET_X,
      py * SQ + SQ / 2 - pegmanH / 2 + PEGMAN_OFFSET_Y,
      pegmanW,
      pegmanH,
    )
  }

  const cx = px * SQ + SQ / 2
  const cy = py * SQ + SQ / 2

  if (showScan) {
    const angle = ((pd - 1) * Math.PI) / 2

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(angle)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    const beam = ctx.createLinearGradient(8, 0, SQ + 18, 0)
    beam.addColorStop(0, 'rgba(153, 239, 86, 0.58)')
    beam.addColorStop(0.48, 'rgba(112, 210, 73, 0.28)')
    beam.addColorStop(1, 'rgba(112, 210, 73, 0)')

    ctx.beginPath()
    ctx.moveTo(8, -12)
    ctx.lineTo(SQ + 18, -24)
    ctx.lineTo(SQ + 18, 24)
    ctx.lineTo(8, 12)
    ctx.closePath()
    ctx.fillStyle = beam
    ctx.fill()

    ctx.strokeStyle = 'rgba(190, 255, 107, 0.64)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.shadowColor = 'rgba(153, 239, 86, 0.95)'
    ctx.shadowBlur = 12
    ;[18, 32, 46].forEach((x, index) => {
      ctx.beginPath()
      ctx.arc(x, 0, 9 + index * 3.5, -0.78, 0.78)
      ctx.strokeStyle = `rgba(211, 255, 126, ${1 - index * 0.2})`
      ctx.lineWidth = 3.5 - index * 0.45
      ctx.stroke()
    })
    ctx.restore()
  }
}
