import {
  dimensions,
  markerSrc,
  pegmanSrc,
  shapes,
  squareSize,
  tilesSrc,
} from './mazeBuilderUtilities'

export type Level = number[][]

/** Fundo de labirintos sem imagem, no preview e no jogo */
export const NO_IMAGE_BACKGROUND = 'hsl(219, 46%, 10%)'

/** Os níveis chegam da API como `unknown`: array ou string JSON */
export function parseLevels(levels: unknown): Level[] {
  const value =
    typeof levels === 'string'
      ? (() => {
          try {
            return JSON.parse(levels)
          } catch {
            return []
          }
        })()
      : levels
  return Array.isArray(value) ? (value as Level[]) : []
}

const images = new Map<string, Promise<HTMLImageElement>>()

function loadImage(src: string) {
  let image = images.get(src)
  if (!image) {
    image = new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = src
    })
    images.set(src, image)
  }
  return image
}

/**
 * full: 700 x 600, o tamanho do nível, para a página de detalhes.
 * card: 800 x 600 (4:3, a proporção do card), com o nível reduzido e
 * centralizado: object-cover não recorta nada, e o selo do código no canto
 * do card não cobre o personagem quando ele está na primeira linha.
 */
export type PreviewFrame = 'full' | 'card'

const FRAMES: Record<PreviewFrame, { width: number; scale: number }> = {
  full: { width: dimensions.width, scale: 1 },
  card: { width: (dimensions.height * 4) / 3, scale: 0.75 },
}

// Um mesmo nível aparece em vários cards e páginas: desenha uma vez só
const previews = new Map<string, Promise<string>>()

/**
 * Desenha o nível como o preview que o editor gera ao salvar: tiles do
 * caminho, personagem no início e marcador no fim. No lugar da imagem de
 * fundo, que estes labirintos não têm, usa o fundo escuro com a grade do jogo.
 * Retorna um data URL PNG.
 */
export function renderLevelPreview(
  level: Level,
  frame: PreviewFrame = 'full',
): Promise<string> {
  const key = `${frame}:${JSON.stringify(level)}`
  let preview = previews.get(key)
  if (!preview) {
    preview = draw(level, frame)
    previews.set(key, preview)
    preview.catch(() => previews.delete(key))
  }
  return preview
}

async function draw(level: Level, frame: PreviewFrame) {
  const [tiles, pegman, marker] = await Promise.all([
    loadImage(tilesSrc),
    loadImage(pegmanSrc),
    loadImage(markerSrc),
  ])

  const { height } = dimensions
  const { width, scale } = FRAMES[frame]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = NO_IMAGE_BACKGROUND
  ctx.fillRect(0, 0, width, height)

  // Centraliza o nível na escala do frame
  const offsetX = (width - dimensions.width * scale) / 2
  const offsetY = (height - dimensions.height * scale) / 2
  ctx.translate(offsetX, offsetY)
  ctx.scale(scale, scale)

  // A grade usa as mesmas coordenadas dos tiles, então continua alinhada
  // com eles e cobre a folga em volta do nível
  const left = -Math.ceil(offsetX / scale / squareSize) * squareSize
  const top = -Math.ceil(offsetY / scale / squareSize) * squareSize
  const right = dimensions.width - left
  const bottom = dimensions.height - top
  ctx.strokeStyle = 'rgba(34, 197, 94, 0.22)'
  ctx.lineWidth = 1 / scale
  for (let x = left; x <= right; x += squareSize) {
    ctx.beginPath()
    ctx.moveTo(x, top)
    ctx.lineTo(x, bottom)
    ctx.stroke()
  }
  for (let y = top; y <= bottom; y += squareSize) {
    ctx.beginPath()
    ctx.moveTo(left, y)
    ctx.lineTo(right, y)
    ctx.stroke()
  }

  const rows = level.length
  const cols = level[0]?.length ?? 0
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= cols || y >= rows || level[y][x] === 0 ? '0' : '1'

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cell = level[y][x]
      if (cell === 0) continue

      let shape = `${at(x, y)}${at(x, y - 1)}${at(x - 1, y)}${at(x, y + 1)}${at(x + 1, y)}`
      if (shape === '10000') shape = '11111'
      const [left, top] = shapes[shape as keyof typeof shapes] ?? shapes.null0
      ctx.drawImage(
        tiles,
        left * squareSize,
        top * squareSize,
        squareSize,
        squareSize,
        x * squareSize,
        y * squareSize,
        squareSize,
        squareSize,
      )
    }
  }

  // Personagem e marcador por cima dos tiles, como no editor
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (level[y][x] === 2) {
        ctx.drawImage(
          pegman,
          0,
          0,
          50,
          50,
          x * squareSize + 1.5,
          // Na 1ª linha o sprite sairia pelo topo da imagem
          Math.max(offsetY > 0 ? -8 : 0, y * squareSize - 8),
          50,
          50,
        )
      } else if (level[y][x] === 3) {
        ctx.drawImage(
          marker,
          0,
          0,
          20,
          34,
          x * squareSize + 15,
          Math.max(offsetY > 0 ? -8 : 0, y * squareSize - 8),
          20,
          34,
        )
      }
    }
  }

  return canvas.toDataURL('image/png')
}
