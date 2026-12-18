import path from 'path'
import sharp, { type OverlayOptions } from 'sharp'
import type { Level } from './maps.js'

const SQUARE = 50
const ASSETS = path.join(__dirname, 'assets')

// Posição de cada formato de casa no tiles.png (coluna, linha). Cópia da
// tabela do front (blockly-front/src/utils/mazeBuilderUtilities.ts)
const SHAPES: Record<string, [number, number]> = {
  '10010': [4, 0], // becos sem saída
  '10100': [3, 3],
  '11000': [0, 1],
  '10001': [0, 2],
  '11010': [4, 1], // vertical
  '10101': [3, 2], // horizontal
  '10011': [0, 0], // curvas
  '10110': [2, 0],
  '11100': [4, 2],
  '11001': [2, 3],
  '11011': [1, 1], // junções
  '10111': [1, 0],
  '11110': [2, 1],
  '11101': [1, 2],
  '11111': [2, 2], // cruzamento
  null0: [4, 3],
}

/** Cena SVG em PNG, no tamanho do labirinto */
export function renderBackground(svg: string) {
  return sharp(Buffer.from(svg)).png().toBuffer()
}

const crops = new Map<string, Promise<Buffer>>()

function crop(
  file: string,
  left: number,
  top: number,
  width: number,
  height: number,
) {
  const key = `${file}:${left}:${top}:${width}:${height}`
  let buffer = crops.get(key)
  if (!buffer) {
    buffer = sharp(path.join(ASSETS, file))
      .extract({ left, top, width, height })
      .png()
      .toBuffer()
    crops.set(key, buffer)
  }
  return buffer
}

/**
 * Preview do card: o fundo com o caminho do primeiro nível, o personagem e o
 * marcador de chegada, como o editor monta ao salvar um jogo
 */
export async function renderPreview(background: Buffer, level: Level) {
  const height = level.length
  const width = level[0].length
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height || level[y][x] === 0 ? '0' : '1'

  const layers: OverlayOptions[] = []
  const pieces: OverlayOptions[] = []

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (level[y][x] === 0) continue

      let shape = `${at(x, y)}${at(x, y - 1)}${at(x - 1, y)}${at(x, y + 1)}${at(x + 1, y)}`
      if (shape === '10000') shape = '11111'
      const [column, row] = SHAPES[shape] ?? SHAPES.null0
      layers.push({
        input: await crop(
          'tiles.png',
          column * SQUARE,
          row * SQUARE,
          SQUARE,
          SQUARE,
        ),
        left: x * SQUARE,
        top: y * SQUARE,
      })

      // O sharp não aceita posição negativa: na primeira linha, o personagem
      // e o marcador encostam no topo em vez de passar um pouco dele
      if (level[y][x] === 2) {
        pieces.push({
          input: await crop('pegman.png', 0, 0, SQUARE, SQUARE),
          left: x * SQUARE + 1,
          top: Math.max(0, y * SQUARE - 8),
        })
      }
      if (level[y][x] === 3) {
        pieces.push({
          input: await crop('marker.png', 0, 0, 20, 34),
          left: x * SQUARE + 15,
          top: Math.max(0, y * SQUARE - 8),
        })
      }
    }
  }

  return sharp(background)
    .composite([...layers, ...pieces])
    .png()
    .toBuffer()
}
