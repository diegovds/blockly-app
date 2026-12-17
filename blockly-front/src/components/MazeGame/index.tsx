'use client'

import Link from 'next/link'
import { useIncrementExecutions } from '@/hooks/use-increment-executions'
import { postMazesIdPlaySessions } from '@/http/api'
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import toast from 'react-hot-toast'
import {
  FiArrowLeft,
  FiAward,
  FiCheckCircle,
  FiHelpCircle,
  FiPlay,
  FiRotateCcw,
  FiXCircle,
} from 'react-icons/fi'
import { NO_IMAGE_BACKGROUND } from '@/utils/level-preview'
import HowToPlayModal from './HowToPlayModal'
import {
  MAX_ANIMATION_LOG,
  findSolution,
  getStartDir,
} from '@/utils/maze-solver'

// ── Constants ─────────────────────────────────────────────────────────────────

const SQ = 50
const PEGMAN_FRAME_W = 49
const PEGMAN_FRAME_H = 51
const PEGMAN_SCALE = 1.18
const PEGMAN_OFFSET_X = 0
const PEGMAN_OFFSET_Y = -9
// Folga acima do labirinto na camada do personagem: na 1ª linha o pegman
// passa ~14px da borda de cima e o marcador 8px. Sem ela, ou o sprite era
// cortado, ou precisava ser empurrado para baixo, para fora da casa.
const FG_PAD = 16
const PEGMAN_NORMAL_FRAMES = [0, 4, 8, 12]
const PEGMAN_IMPACT_FRAMES = [16, 17, 18, 19, 20]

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

// N, E, S, W
const DIRS = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
]

type Level = number[][]
type LogEntry =
  | { t: 'move'; x: number; y: number; d: number }
  | { t: 'turn'; d: number }
  | { t: 'fail' }
  | { t: 'done' }

type RunState = { x: number; y: number; d: number }
type RunContext = {
  state: RunState
  log: LogEntry[]
  ticks: number
  finish: { x: number; y: number }
  pathAt: (x: number, y: number) => boolean
}

type PlaySession = {
  playToken: string
  expiresAt: string
}

const playSessionRequests = new Map<string, Promise<PlaySession>>()

function getPlaySession(mazeId: string) {
  const existingRequest = playSessionRequests.get(mazeId)
  if (existingRequest) return existingRequest

  const request = postMazesIdPlaySessions(mazeId).catch((error) => {
    playSessionRequests.delete(mazeId)
    throw error
  })

  playSessionRequests.set(mazeId, request)
  return request
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getWorkspaceCode(workspace: any, generator: any) {
  const manualCode = getMazeBlocksCode(workspace)
  if (manualCode.trim()) return manualCode

  const workspaceCode = generator.workspaceToCode(workspace)
  if (workspaceCode.trim()) return workspaceCode

  return workspace
    .getTopBlocks(false)
    .map((block: any) => {
      const code = generator.blockToCode(block)
      return Array.isArray(code) ? code[0] : code
    })
    .filter(Boolean)
    .join('\n')
}

function getMazeBlocksCode(workspace: any) {
  return workspace
    .getTopBlocks(true)
    .map((block: any) => getMazeBlockCode(block))
    .filter(Boolean)
    .join('\n')
}

function getMazeBlockCode(block: any): string {
  if (!block) return ''

  const current = getSingleMazeBlockCode(block)
  const next = block.getNextBlock?.()
  return `${current}${next ? getMazeBlockCode(next) : ''}`
}

function getStatementCode(block: any, inputName: string) {
  const code = getMazeBlockCode(block.getInputTargetBlock?.(inputName))
  if (!code) return ''
  return code
    .split('\n')
    .map((line) => (line ? '  ' + line : line))
    .join('\n')
}

function getPathCheckName(direction: string) {
  if (direction === 'L') return 'isPathLeft'
  if (direction === 'R') return 'isPathRight'
  return 'isPathForward'
}

function getSingleMazeBlockCode(block: any) {
  switch (block.type) {
    case 'maze_move':
      return 'moveForward();\n'
    case 'maze_turn':
      return block.getFieldValue('DIR') === 'L'
        ? 'turnLeft();\n'
        : 'turnRight();\n'
    case 'maze_if': {
      const fn = getPathCheckName(block.getFieldValue('DIR'))
      return `if (${fn}()) {\n${getStatementCode(block, 'DO')}}\n`
    }
    case 'maze_ifelse': {
      const fn = getPathCheckName(block.getFieldValue('DIR'))
      return `if (${fn}()) {\n${getStatementCode(block, 'DO')}} else {\n${getStatementCode(block, 'ELSE')}}\n`
    }
    case 'maze_forever':
      return `while (notDone()) {\n${getStatementCode(block, 'DO')}}\n`
    default:
      return ''
  }
}

function hasMazeBlocks(workspace: any) {
  const check = (blocks: any[]) =>
    blocks.some(
      (block: any) =>
        typeof block.type === 'string' && block.type.startsWith('maze_'),
    )
  return (
    check(workspace.getTopBlocks?.(false) ?? []) ||
    check(workspace.getAllBlocks?.(false) ?? [])
  )
}

function runMazeBlocks(workspace: any, context: RunContext) {
  const topBlocks = workspace
    .getTopBlocks(true)
    .filter((block: any) => block.type?.startsWith('maze_'))

  for (const block of topBlocks) {
    if (!runMazeSequence(block, context)) return false
    if (isAtFinish(context)) return true
  }

  return isAtFinish(context)
}

function runMazeSequence(block: any, context: RunContext): boolean {
  let current = block

  while (current) {
    if (!runMazeBlock(current, context)) return false
    current = current.getNextBlock?.()
  }

  return true
}

function runMazeBlock(block: any, context: RunContext): boolean {
  if (context.ticks-- <= 0) return false

  const { state, log } = context
  switch (block.type) {
    case 'maze_move': {
      const { dx, dy } = DIRS[state.d]
      const nx = state.x + dx
      const ny = state.y + dy
      if (!context.pathAt(nx, ny)) {
        log.push({ t: 'fail' })
        return false
      }
      state.x = nx
      state.y = ny
      log.push({ t: 'move', x: state.x, y: state.y, d: state.d })
      return true
    }
    case 'maze_turn':
      state.d =
        block.getFieldValue('DIR') === 'L'
          ? (state.d + 3) % 4
          : (state.d + 1) % 4
      log.push({ t: 'turn', d: state.d })
      return true
    case 'maze_if': {
      if (isPathForBlockDirection(block, context)) {
        return runMazeSequence(block.getInputTargetBlock?.('DO'), context)
      }
      return true
    }
    case 'maze_ifelse': {
      const inputName = isPathForBlockDirection(block, context) ? 'DO' : 'ELSE'
      return runMazeSequence(block.getInputTargetBlock?.(inputName), context)
    }
    case 'maze_forever': {
      const body = block.getInputTargetBlock?.('DO')
      if (!body) return false
      while (!isAtFinish(context)) {
        if (!runMazeSequence(body, context)) return false
        if (context.ticks <= 0) return false
      }
      return true
    }
    default:
      return true
  }
}

function isAtFinish({ state, finish }: RunContext) {
  return state.x === finish.x && state.y === finish.y
}

function isPathForBlockDirection(block: any, context: RunContext) {
  const offset =
    block.getFieldValue('DIR') === 'L'
      ? -1
      : block.getFieldValue('DIR') === 'R'
        ? 1
        : 0
  const dir = DIRS[(context.state.d + offset + 4) % 4]
  return context.pathAt(context.state.x + dir.dx, context.state.y + dir.dy)
}

function tileShape(level: Level, x: number, y: number, seed: number): string {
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

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  ctx.save()
  ctx.strokeStyle = 'rgba(34, 197, 94, 0.22)'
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

// ── Props ─────────────────────────────────────────────────────────────────────

interface Props {
  mazeId: string
  mazeName: string
  imageUrl: string
  levels: Level[]
  startLevelIndex: number
  backUrl: string
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function MazeGame({
  mazeId,
  mazeName,
  imageUrl,
  levels,
  startLevelIndex,
  backUrl,
}: Props) {
  const [levelIdx, setLevelIdx] = useState(startLevelIndex)
  const [status, setStatus] = useState<
    'idle' | 'running' | 'success' | 'fail' | 'complete'
  >('idle')
  const [editorReady, setEditorReady] = useState(false)
  const [imagesLoaded, setImagesLoaded] = useState(false)
  const [generatedCode, setGeneratedCode] = useState('')
  // Abaixo de lg, labirinto e blocos dividem a tela em abas
  const [mobileTab, setMobileTab] = useState<'maze' | 'blocks'>('maze')
  const [playToken, setPlayToken] = useState('')
  const [showHelp, setShowHelp] = useState(false)
  // Usar a solução automática em qualquer nível tira a conclusão das execuções
  const [usedSolution, setUsedSolution] = useState(false)
  const incrementExecutions = useIncrementExecutions()

  // DOM refs
  const bgRef = useRef<HTMLCanvasElement>(null)
  const fgRef = useRef<HTMLCanvasElement>(null)
  const editorRef = useRef<HTMLDivElement>(null)

  // Stable refs (no re-render on change)
  const workspaceRef = useRef<any>(null)
  const generatorRef = useRef<any>(null)
  const blocklyRef = useRef<any>(null)
  const imgs = useRef<{
    tiles: HTMLImageElement | null
    pegman: HTMLImageElement | null
    marker: HTMLImageElement | null
    bg: HTMLImageElement | null
  }>({ tiles: null, pegman: null, marker: null, bg: null })
  const pegman = useRef({ x: 0, y: 0, d: 1 })
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const shapes = useRef<string[][]>([])
  const completionReportedRef = useRef(false)

  const level = levels[levelIdx]
  const rows = level.length
  const cols = level[0].length
  const W = cols * SQ
  const H = rows * SQ

  useEffect(() => {
    document.documentElement.classList.add('app-fullscreen')
    return () => document.documentElement.classList.remove('app-fullscreen')
  }, [])

  useEffect(() => {
    let ignore = false

    getPlaySession(mazeId)
      .then((session) => {
        if (!ignore) setPlayToken(session.playToken)
      })
      .catch(() => {
        if (!ignore) {
          toast.error('Não foi possível iniciar a tentativa do jogo.')
        }
      })

    return () => {
      ignore = true
    }
  }, [mazeId])

  const startPos = useMemo(() => {
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) if (level[y][x] === 2) return { x, y }
    return { x: 0, y: 0 }
  }, [level, rows, cols])

  const finishPos = useMemo(() => {
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) if (level[y][x] === 3) return { x, y }
    return { x: cols - 1, y: rows - 1 }
  }, [level, rows, cols])

  const startDir = useMemo(
    () => getStartDir(level, startPos),
    [level, startPos],
  )

  // Pre-compute tile shapes deterministically
  useEffect(() => {
    shapes.current = level.map((row, y) =>
      row.map((_, x) => tileShape(level, x, y, (x * 17 + y * 31) % 5)),
    )
  }, [level])

  // ── Image loading ───────────────────────────────────────────────────────────

  useEffect(() => {
    setImagesLoaded(false)
    Promise.all([
      loadImg('/tiles.png'),
      loadImg('/game/maze/pegman.png'),
      loadImg('/marker.png'),
      // Sem imagem (labirintos do seed) ou com erro: drawBg usa o fundo liso
      imageUrl ? loadImg(imageUrl).catch(() => null) : Promise.resolve(null),
    ]).then(([t, p, m, b]) => {
      imgs.current = { tiles: t, pegman: p, marker: m, bg: b }
      setImagesLoaded(true)
    })
  }, [imageUrl])

  // ── Canvas drawing ──────────────────────────────────────────────────────────

  const drawBg = useCallback(() => {
    const ctx = bgRef.current?.getContext('2d')
    const { tiles, bg } = imgs.current
    if (!ctx || !tiles) return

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
        const s = shapes.current[y]?.[x] ?? 'null0'
        const [sc, sr] = SHAPES[s] ?? [4, 3]
        ctx.drawImage(tiles, sc * SQ, sr * SQ, SQ, SQ, x * SQ, y * SQ, SQ, SQ)
      }
    }

    // Grid drawn on canvas (not burned into the saved image)
    ctx.translate(0.5, 0.5)
    ctx.strokeStyle = 'rgba(34,197,94,0.45)'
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
  }, [W, H, rows, cols, level])

  const drawFg = useCallback(
    (
      px: number,
      py: number,
      pd: number,
      showScan = false,
      pegmanFrame = PEGMAN_NORMAL_FRAMES[pd] ?? 0,
    ) => {
      const ctx = fgRef.current?.getContext('2d')
      const { pegman: pImg, marker } = imgs.current
      if (!ctx) return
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
          finishPos.x * SQ + 15,
          finishPos.y * SQ - 8,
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
    },
    [W, H, finishPos],
  )

  // Redraw when images load or level changes
  useEffect(() => {
    if (!imagesLoaded) return
    pegman.current = { ...startPos, d: startDir }
    requestAnimationFrame(() => {
      drawBg()
      drawFg(startPos.x, startPos.y, startDir)
    })
  }, [levelIdx, imagesLoaded, startPos, startDir, drawBg, drawFg])

  // ── Blockly init (npm only — no CDN) ────────────────────────────────────────

  useEffect(() => {
    if (workspaceRef.current || !editorRef.current) return
    ;(async () => {
      const [BlocklyMod, { javascriptGenerator }] = await Promise.all([
        import('blockly'),
        import('blockly/javascript'),
      ])

      // Guard pós-await: Strict Mode pode ter disparado dois asyncs simultâneos
      if (workspaceRef.current || !editorRef.current) return

      const B: any = BlocklyMod.default ?? BlocklyMod
      blocklyRef.current = B
      generatorRef.current = javascriptGenerator
      const darkTheme = B.Theme.defineTheme('mazeDark', {
        base: B.Themes.Classic,
        componentStyles: {
          workspaceBackgroundColour: 'hsl(219,46%,10%)',
          toolboxBackgroundColour: 'hsl(219,24%,14%)',
          toolboxForegroundColour: 'hsl(42,28%,91%)',
          flyoutBackgroundColour: 'hsl(219,24%,14%)',
          flyoutForegroundColour: 'hsl(42,28%,91%)',
          flyoutOpacity: 1,
          scrollbarColour: 'hsl(219,18%,28%)',
          scrollbarOpacity: 0.8,
        },
      })

      // ── Block definitions ──
      const defs: Array<{
        type: string
        json: object
        gen: (b: any, g: any) => string
      }> = [
        {
          type: 'maze_move',
          json: {
            type: 'maze_move',
            message0: 'mover para frente',
            previousStatement: null,
            nextStatement: null,
            colour: 290,
          },
          gen: () => `moveForward();\n`,
        },
        {
          type: 'maze_turn',
          json: {
            type: 'maze_turn',
            message0: 'virar %1',
            args0: [
              {
                type: 'field_dropdown',
                name: 'DIR',
                options: [
                  ['⬅ esquerda', 'L'],
                  ['direita ➡', 'R'],
                ],
              },
            ],
            previousStatement: null,
            nextStatement: null,
            colour: 290,
          },
          gen: (b) =>
            b.getFieldValue('DIR') === 'L' ? `turnLeft();\n` : `turnRight();\n`,
        },
        {
          type: 'maze_if',
          json: {
            type: 'maze_if',
            message0: 'se caminho %1',
            message1: 'fazer %1',
            args0: [
              {
                type: 'field_dropdown',
                name: 'DIR',
                options: [
                  ['à frente', 'F'],
                  ['à esquerda', 'L'],
                  ['à direita', 'R'],
                ],
              },
            ],
            args1: [{ type: 'input_statement', name: 'DO' }],
            previousStatement: null,
            nextStatement: null,
            colour: 150,
          },
          gen: (b, g) => {
            const fn =
              b.getFieldValue('DIR') === 'F'
                ? 'isPathForward'
                : b.getFieldValue('DIR') === 'L'
                  ? 'isPathLeft'
                  : 'isPathRight'
            return `if (${fn}()) {\n${g.statementToCode(b, 'DO')}}\n`
          },
        },
        {
          type: 'maze_ifelse',
          json: {
            type: 'maze_ifelse',
            message0: 'se caminho %1',
            message1: 'fazer %1',
            message2: 'senão %1',
            args0: [
              {
                type: 'field_dropdown',
                name: 'DIR',
                options: [
                  ['à frente', 'F'],
                  ['à esquerda', 'L'],
                  ['à direita', 'R'],
                ],
              },
            ],
            args1: [{ type: 'input_statement', name: 'DO' }],
            args2: [{ type: 'input_statement', name: 'ELSE' }],
            previousStatement: null,
            nextStatement: null,
            colour: 150,
          },
          gen: (b, g) => {
            const fn =
              b.getFieldValue('DIR') === 'F'
                ? 'isPathForward'
                : b.getFieldValue('DIR') === 'L'
                  ? 'isPathLeft'
                  : 'isPathRight'
            return `if (${fn}()) {\n${g.statementToCode(b, 'DO')}} else {\n${g.statementToCode(b, 'ELSE')}}\n`
          },
        },
        {
          type: 'maze_forever',
          json: {
            type: 'maze_forever',
            message0: 'repetir até chegar',
            message1: 'fazer %1',
            args1: [{ type: 'input_statement', name: 'DO' }],
            previousStatement: null,
            colour: 120,
          },
          gen: (b, g) =>
            `while (notDone()) {\n${g.statementToCode(b, 'DO')}}\n`,
        },
      ]

      defs.forEach(({ type, json, gen }) => {
        B.Blocks[type] = {
          init() {
            ;(this as any).jsonInit(json)
          },
        }
        ;(javascriptGenerator as any).forBlock[type] = gen
      })

      // ── Toolbox ──
      const toolbox = {
        kind: 'categoryToolbox',
        contents: [
          {
            kind: 'category',
            name: 'Movimento',
            colour: '290',
            contents: [
              { kind: 'block', type: 'maze_move' },
              { kind: 'block', type: 'maze_turn', fields: { DIR: 'L' } },
              { kind: 'block', type: 'maze_turn', fields: { DIR: 'R' } },
            ],
          },
          {
            kind: 'category',
            name: 'Lógica',
            colour: '150',
            contents: [
              { kind: 'block', type: 'maze_if' },
              { kind: 'block', type: 'maze_ifelse' },
            ],
          },
          {
            kind: 'category',
            name: 'Repetição',
            colour: '120',
            contents: [{ kind: 'block', type: 'maze_forever' }],
          },
        ],
      }

      workspaceRef.current = B.inject(editorRef.current, {
        toolbox,
        theme: darkTheme,
        // Servido localmente: o padrão (blockly-demo.appspot.com) retorna 404 e quebra o sprite da lixeira
        media: '/blockly-media/',
        scrollbars: false,
        trashcan: true,
        move: { scrollbars: false, drag: true, wheel: true },
        zoom: {
          startScale: window.innerWidth < 640 ? 0.8 : 1.0,
          pinch: true,
        },
      })

      // Inject dark theme CSS — most reliable approach across Blockly versions
      const style = document.createElement('style')
      style.id = 'blockly-dark'
      style.textContent = `
        .blocklyMainBackground { fill: hsl(219,46%,10%) !important; }
        .blocklyToolbox,
        .blocklyToolboxDiv {
          background: hsl(219,24%,14%) !important;
          background-color: hsl(219,24%,14%) !important;
          border-right: 1px solid hsl(219,18%,24%) !important;
          color: hsl(42,28%,91%) !important;
        }
        .blocklyToolboxContents,
        .blocklyToolboxCategory,
        .blocklyTreeRoot,
        .blocklyTreeRow,
        .blocklyFlyout,
        .blocklyFlyout .blocklyWorkspace,
        .blocklyFlyout .blocklyBlockCanvas {
          background: hsl(219,24%,14%) !important;
          background-color: hsl(219,24%,14%) !important;
        }
        .blocklyTreeRow {
          transition: background 0.15s;
          color: hsl(120,12%,84%) !important;
        }
        .blocklyTreeRow:hover { background: rgba(214,163,12,0.12) !important; }
        .blocklySelected > .blocklyTreeRow { background: rgba(214,163,12,0.18) !important; }
        .blocklyTreeLabel {
          color: hsl(42,28%,91%) !important;
          font-family: var(--font-display), sans-serif !important;
          font-size: 12px !important;
          letter-spacing: 0.03em;
        }
        .blocklyFlyoutBackground,
        .blocklyToolboxBackground {
          fill: hsl(219,24%,14%) !important;
          fill-opacity: 1 !important;
          stroke: none !important;
          stroke-width: 0 !important;
          filter: none !important;
        }
        .blocklyFlyout { filter: none !important; box-shadow: none !important; }
        .blocklyFlyout > svg { overflow: hidden !important; }
        .blocklyScrollbarBackground { fill: transparent !important; stroke: none !important; }
        .blocklyScrollbarHandle { fill: rgba(255,255,255,0.12) !important; }
        .blocklyScrollbarHandle:hover { fill: rgba(255,255,255,0.25) !important; }
        .blocklyScrollbarVertical,
        .blocklyScrollbarHorizontal { display: none !important; }
        .blocklyTreeIcon { display: none !important; }
        .blocklyToolboxDiv .blocklyTreeLabel { padding: 4px 8px !important; }
      `
      document.head.appendChild(style)

      setEditorReady(true)
    })()
  }, [])

  useEffect(
    () => () => {
      workspaceRef.current?.dispose()
      workspaceRef.current = null
      document.getElementById('blockly-dark')?.remove()
    },
    [],
  )

  // ── Game execution ──────────────────────────────────────────────────────────

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const resetPegman = useCallback(() => {
    clearTimers()
    pegman.current = { ...startPos, d: startDir }
    drawFg(startPos.x, startPos.y, startDir)
  }, [startPos, startDir, drawFg])

  const handleReset = useCallback(() => {
    setStatus('idle')
    setGeneratedCode('')
    resetPegman()
  }, [resetPegman])

  const handleRun = useCallback(() => {
    const ws = workspaceRef.current
    const gen = generatorRef.current
    if (!ws || status === 'running') return

    if (!playToken) {
      toast.error('A tentativa do jogo ainda não está pronta.')
      return
    }

    if (!hasMazeBlocks(ws)) {
      ws.getToolbox?.()?.clearSelection?.()
      setMobileTab('blocks')
      toast.error(
        'Arraste um bloco para o espaço de trabalho antes de executar.',
      )
      return
    }

    const code = gen ? getWorkspaceCode(ws, gen) : getMazeBlocksCode(ws)
    setGeneratedCode(code.trim())
    // No celular a animação acontece na aba do labirinto
    setMobileTab('maze')
    setStatus('running')
    resetPegman()

    // Mutable state for execution
    const s = { x: startPos.x, y: startPos.y, d: startDir }
    const log: LogEntry[] = []

    const inBounds = (x: number, y: number) =>
      x >= 0 && y >= 0 && y < rows && x < cols
    const pathAt = (x: number, y: number) => inBounds(x, y) && level[y][x] !== 0
    const success = runMazeBlocks(ws, {
      state: s,
      log,
      ticks: 10_000,
      finish: finishPos,
      pathAt,
    })
    const outcome: 'success' | 'fail' = success ? 'success' : 'fail'

    if (success) {
      log.push({ t: 'done' })
    } else if (!log.some((entry) => entry.t === 'fail')) {
      log.push({ t: 'fail' })
    }

    // Cap animation to avoid blocking UI for long loops
    const MAX_ANIM = MAX_ANIMATION_LOG
    const animLog =
      log.length > MAX_ANIM
        ? [...log.slice(0, MAX_ANIM - 1), { t: 'fail' } as const]
        : log

    const DELAY = 420
    const SCAN_DELAY = 190
    let curX = startPos.x,
      curY = startPos.y,
      curD = startDir

    animLog.forEach((entry, i) => {
      timers.current.push(
        setTimeout(() => {
          if (entry.t === 'move') {
            drawFg(curX, curY, curD, true)
            const moveTimer = setTimeout(() => {
              curX = entry.x
              curY = entry.y
              curD = entry.d
              drawFg(curX, curY, curD)
            }, SCAN_DELAY)
            timers.current.push(moveTimer)
          } else if (entry.t === 'turn') {
            curD = entry.d
            drawFg(curX, curY, curD)
          } else if (entry.t === 'fail') {
            drawFg(curX, curY, curD, true)
            PEGMAN_IMPACT_FRAMES.forEach((frame, frameIndex) => {
              const impactTimer = setTimeout(
                () => drawFg(curX, curY, curD, false, frame),
                SCAN_DELAY + frameIndex * 90,
              )
              timers.current.push(impactTimer)
            })
            const failTimer = setTimeout(
              () => setStatus('fail'),
              SCAN_DELAY + PEGMAN_IMPACT_FRAMES.length * 90 + 120,
            )
            timers.current.push(failTimer)
          } else if (entry.t === 'done') {
            setTimeout(() => setStatus('success'), 200)
          }
        }, i * DELAY),
      )
    })

    if (
      outcome === 'fail' &&
      !animLog.find((e) => e.t === 'fail' || e.t === 'done')
    ) {
      timers.current.push(
        setTimeout(() => setStatus('fail'), animLog.length * DELAY + 300),
      )
    }
  }, [
    status,
    startPos,
    startDir,
    finishPos,
    rows,
    cols,
    level,
    resetPegman,
    drawFg,
    playToken,
  ])

  const handleNextLevel = useCallback(() => {
    if (levelIdx + 1 >= levels.length) {
      if (usedSolution) {
        // Não conta a execução, mas descarta a sessão para a próxima partida
        playSessionRequests.delete(mazeId)
      } else if (!completionReportedRef.current) {
        completionReportedRef.current = true
        incrementExecutions.mutate(
          { id: mazeId, playToken },
          {
            onSuccess: () => {
              playSessionRequests.delete(mazeId)
            },
            onError: () => {
              playSessionRequests.delete(mazeId)
              completionReportedRef.current = false
              toast.error('Não foi possível registrar a conclusão.')
            },
          },
        )
      }
      setStatus('complete')
      return
    }
    setLevelIdx((i) => i + 1)
    setStatus('idle')
    setGeneratedCode('')
    workspaceRef.current
      ?.getTopBlocks?.(false)
      ?.forEach((b: any) => b.dispose?.(false))
  }, [
    incrementExecutions,
    levelIdx,
    levels.length,
    mazeId,
    playToken,
    usedSolution,
  ])

  const handleShowSolution = useCallback(() => {
    const ws = workspaceRef.current
    const B = blocklyRef.current
    if (!ws || !B || status === 'running') return

    const solution = findSolution(level, startPos, startDir, finishPos)
    if (solution.kind === 'unreachable') {
      toast.error('Não foi possível encontrar um caminho até o fim.')
      return
    }
    if (solution.kind === 'too-long') {
      toast.error('A solução deste nível é longa demais para ser animada.')
      return
    }

    ws.clear()
    B.serialization.blocks.append({ ...solution.program, x: 24, y: 24 }, ws)
    // Traz os blocos para a vista: no celular a área é estreita e eles ficariam cortados
    ws.scrollCenter()

    setUsedSolution(true)
    setMobileTab('blocks')
    handleReset()
    toast.success('Solução montada. Clique em Executar para ver.')
  }, [status, level, startPos, startDir, finishPos, handleReset])

  // ── Render ──────────────────────────────────────────────────────────────────

  const busy = status === 'running'
  const canRun = editorReady && !busy && Boolean(playToken)

  return (
    <>
      <style>{`
        @keyframes overlay-in {
          from { opacity: 0; transform: scale(0.97) translateY(6px); }
          to   { opacity: 1; transform: scale(1)    translateY(0);    }
        }
      `}</style>

      <div
        className="fixed bottom-0 left-1/2 top-[72px] z-30 flex w-full max-w-[1600px] -translate-x-1/2 flex-col"
        style={{
          background: 'hsl(219,46%,7%)',
        }}
      >
        {/* ── Top bar ── */}
        <div
          className="flex h-[50px] shrink-0 items-center gap-0 border-b px-2 text-white sm:px-4"
          style={{ borderColor: 'rgba(255,255,255,0.07)' }}
        >
          <Link
            href={backUrl}
            prefetch={false}
            className="flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 font-mono text-[11px] text-white/40 transition hover:bg-white/[0.06] hover:text-white/80"
          >
            <FiArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">voltar</span>
          </Link>

          <div
            className="mx-1.5 h-4 w-px sm:mx-3"
            style={{ background: 'rgba(255,255,255,0.08)' }}
          />

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="min-w-0 max-w-[200px] truncate font-display text-sm font-semibold text-white/90">
                {mazeName}
              </span>
              <span
                className="shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px]"
                style={{
                  background: 'rgba(255,255,255,0.09)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.65)',
                }}
              >
                {levelIdx + 1} / {levels.length}
              </span>
            </div>
          </div>

          {/* Progress steps: no celular o "n / total" ao lado do nome basta */}
          <div className="mx-4 hidden shrink-0 items-center lg:flex">
            {levels.map((_, i) => {
              const isActive = i === levelIdx
              const isDone = i < levelIdx
              const isMany = levels.length > 8

              return (
                <div key={i} className="flex items-center">
                  {i > 0 && (
                    <div
                      className="transition-colors duration-200"
                      style={{
                        width: isMany ? 4 : 8,
                        height: 1,
                        background: isDone
                          ? 'hsl(var(--cat-loops) / 0.6)'
                          : 'rgba(255,255,255,0.12)',
                      }}
                    />
                  )}
                  {isMany ? (
                    <div
                      className="rounded-full transition-colors duration-200"
                      style={{
                        width: isActive ? 20 : isDone ? 6 : 5,
                        height: 4,
                        background: isActive
                          ? 'hsl(var(--cat-events))'
                          : isDone
                            ? 'hsl(var(--cat-loops) / 0.7)'
                            : 'rgba(255,255,255,0.2)',
                      }}
                    />
                  ) : (
                    <div
                      className="relative flex items-center justify-center rounded-full transition-colors duration-200"
                      style={{
                        width: 22,
                        height: 22,
                        background: isActive
                          ? 'hsl(var(--cat-events))'
                          : isDone
                            ? 'hsl(var(--cat-loops) / 0.25)'
                            : 'rgba(255,255,255,0.06)',
                        border: `1px solid ${
                          isActive
                            ? 'hsl(var(--cat-events))'
                            : isDone
                              ? 'hsl(var(--cat-loops) / 0.5)'
                              : 'rgba(255,255,255,0.15)'
                        }`,
                      }}
                    >
                      {isDone ? (
                        <svg
                          width="8"
                          height="8"
                          viewBox="0 0 10 10"
                          fill="none"
                          stroke="hsl(var(--cat-loops))"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="2,5 4,7 8,3" />
                        </svg>
                      ) : (
                        <span
                          style={{
                            fontFamily: 'var(--font-mono, monospace)',
                            fontSize: 11,
                            fontWeight: 600,
                            lineHeight: 1,
                            color: isActive
                              ? 'hsl(219,46%,7%)'
                              : 'rgba(255,255,255,0.45)',
                          }}
                        >
                          {i + 1}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="ml-2 flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              aria-label="Como jogar"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] transition-colors hover:bg-white/[0.06] hover:text-white/80"
              style={{
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.5)',
              }}
              title="Como jogar"
            >
              <FiHelpCircle className="h-3 w-3" />
              <span className="hidden sm:inline">Ajuda</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] transition"
              style={{
                border: '1px solid rgba(255,255,255,0.1)',
                color: busy
                  ? 'hsl(var(--cat-danger))'
                  : 'rgba(255,255,255,0.5)',
              }}
              title={busy ? 'Parar execução' : 'Resetar'}
              aria-label={busy ? 'Parar execução' : 'Resetar'}
            >
              <FiRotateCcw className="h-3 w-3" />
              <span className="hidden sm:inline">
                {busy ? 'Parar' : 'Resetar'}
              </span>
            </button>
            <button
              type="button"
              disabled={!canRun}
              onClick={handleRun}
              className="flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-white transition-[filter] hover:brightness-110 disabled:opacity-35"
              style={{
                background: 'hsl(var(--cat-loops))',
                boxShadow:
                  '0 2px 0 rgba(0,0,0,0.25), inset 0 -2px 0 rgba(0,0,0,0.18)',
              }}
            >
              <FiPlay className="h-3 w-3" />
              {busy ? 'Executando…' : !editorReady ? 'Carregando…' : 'Executar'}
            </button>
          </div>
        </div>

        {/* ── Abas (só no layout compacto) ── */}
        <div
          role="tablist"
          aria-label="Painéis do jogo"
          className="flex shrink-0 gap-1 border-b p-1.5 lg:hidden"
          style={{ borderColor: 'rgba(255,255,255,0.07)' }}
        >
          {(
            [
              ['maze', 'Labirinto'],
              ['blocks', 'Blocos'],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={mobileTab === tab}
              onClick={() => setMobileTab(tab)}
              className={`h-9 flex-1 rounded-lg text-sm font-medium transition-colors ${
                mobileTab === tab
                  ? 'bg-white/10 text-white'
                  : 'text-white/50 hover:text-white/80'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── Main split ── */}
        {/* No layout compacto os dois painéis ficam sobrepostos e o inativo só
            fica invisível: o Blockly continua com tamanho e não precisa de resize */}
        <div className="relative flex flex-1 overflow-hidden">
          {/* ── Canvas column ── */}
          <div
            className={`absolute inset-0 flex flex-col items-center justify-start overflow-y-auto p-4 lg:visible lg:static lg:min-w-[calc(var(--maze-w)+48px)] lg:shrink-0 lg:justify-center lg:overflow-visible lg:border-r lg:border-white/[0.06] lg:p-6 ${
              mobileTab === 'maze' ? '' : 'invisible'
            }`}
            // Tamanhos por breakpoint em CSS, não em JS: o primeiro render
            // (servidor) já sai certo no celular, sem abrir grande e encolher
            style={{ '--maze-w': `${W}px` } as CSSProperties}
          >
            {/* Canvas: reduz para caber na largura; no celular os overlays
                cobrem o painel inteiro, não só o canvas */}
            <div
              className="w-full max-w-[var(--maze-w)] shrink-0 rounded-xl lg:relative lg:w-[var(--maze-w)]"
              style={{
                aspectRatio: `${W} / ${H}`,
                boxShadow:
                  '0 0 0 1px rgba(255,255,255,0.07), 0 32px 64px -16px rgba(0,0,0,0.7)',
              }}
            >
              <div className="relative h-full w-full">
                <canvas
                  ref={bgRef}
                  width={W}
                  height={H}
                  className="absolute inset-0 block h-full w-full rounded-xl [image-rendering:auto] lg:[image-rendering:pixelated]"
                />
                {/* Personagem e marcador: mais alta que o labirinto (FG_PAD acima)
                    para o sprite da 1ª linha ficar inteiro e no centro da casa */}
                <canvas
                  ref={fgRef}
                  width={W}
                  height={H + FG_PAD}
                  className="pointer-events-none absolute left-0 block w-full [image-rendering:auto] lg:[image-rendering:pixelated]"
                  style={{
                    top: `${(-FG_PAD / H) * 100}%`,
                    height: `${((H + FG_PAD) / H) * 100}%`,
                  }}
                />
                {/* Carregando: só sobre o canvas, inclusive no celular */}
                {(!imagesLoaded || !editorReady) && status === 'idle' && (
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl"
                    style={{ background: 'rgba(10,17,32,0.75)' }}
                  >
                    <div
                      className="h-7 w-7 animate-spin rounded-full border-2"
                      style={{
                        borderColor: 'rgba(255,255,255,0.15)',
                        borderTopColor: 'rgba(255,255,255,0.7)',
                      }}
                    />
                    <p
                      className="font-mono text-[11px]"
                      style={{ color: 'rgba(255,255,255,0.4)' }}
                    >
                      carregando…
                    </p>
                  </div>
                )}
              </div>

              {/* ── SUCCESS overlay ── */}
              {status === 'success' && (
                <div
                  className="absolute inset-0 z-10 flex items-center justify-center p-6 lg:rounded-xl"
                  style={{
                    background: 'rgba(10,17,32,0.78)',
                    backdropFilter: 'blur(3px)',
                  }}
                >
                  <div
                    style={{
                      animation:
                        'overlay-in 0.22s cubic-bezier(0.2,0,0,1) both',
                      background: 'hsl(219,46%,11%)',
                      borderRadius: 18,
                      border: '1px solid rgba(255,255,255,0.09)',
                      borderTop: '3px solid hsl(125,32%,42%)',
                      boxShadow:
                        '0 2px 0 rgba(0,0,0,0.3), 0 28px 56px -12px rgba(0,0,0,0.7)',
                      padding: '28px 28px 24px',
                      width: '100%',
                      maxWidth: 420,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: '50%',
                        background: 'hsl(125,32%,42%,0.12)',
                        border: '1px solid hsl(125,32%,42%,0.25)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <FiCheckCircle
                        style={{
                          width: 26,
                          height: 26,
                          color: 'hsl(125,32%,52%)',
                        }}
                      />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p
                        style={{
                          fontFamily: 'var(--font-display,sans-serif)',
                          fontWeight: 600,
                          fontSize: 20,
                          color: 'rgba(255,255,255,0.92)',
                          margin: 0,
                          lineHeight: 1.2,
                        }}
                      >
                        {levelIdx + 1 < levels.length
                          ? `Nível ${levelIdx + 1} concluído`
                          : 'Todos os níveis concluídos'}
                      </p>
                      <p
                        style={{
                          fontFamily: 'var(--font-mono,monospace)',
                          fontSize: 12,
                          color: 'rgba(255,255,255,0.5)',
                          margin: '4px 0 0',
                        }}
                      >
                        {levelIdx + 1 < levels.length
                          ? `${levels.length - levelIdx - 1} nível(is) restante(s)`
                          : 'desafio completo'}
                      </p>
                    </div>
                    {generatedCode && (
                      <div
                        style={{
                          width: '100%',
                          borderRadius: 10,
                          border: '1px solid rgba(255,255,255,0.08)',
                          background: 'rgba(255,255,255,0.04)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '5px 12px',
                            borderBottom: '1px solid rgba(255,255,255,0.08)',
                            fontFamily: 'var(--font-mono,monospace)',
                            fontSize: 11,
                          }}
                        >
                          <span
                            style={{
                              color: 'hsl(125,32%,52%)',
                              fontWeight: 600,
                            }}
                          >
                            código gerado
                          </span>
                          <span style={{ color: 'rgba(255,255,255,0.35)' }}>
                            {generatedCode.trim().split('\n').length} linhas
                          </span>
                        </div>
                        <div
                          style={{
                            maxHeight: 400,
                            overflow: 'auto',
                            padding: '10px 12px',
                            fontFamily: 'var(--font-mono,monospace)',
                            fontSize: 11,
                            lineHeight: 1.6,
                          }}
                        >
                          {generatedCode
                            .trim()
                            .split('\n')
                            .map((line, i) => (
                              <div
                                key={i}
                                style={{
                                  display: 'grid',
                                  gridTemplateColumns: '24px 1fr',
                                  gap: 10,
                                }}
                              >
                                <span
                                  style={{
                                    color: 'rgba(255,255,255,0.25)',
                                    textAlign: 'right',
                                    userSelect: 'none',
                                  }}
                                >
                                  {i + 1}
                                </span>
                                <code
                                  style={{
                                    color: 'rgba(255,255,255,0.75)',
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                  }}
                                >
                                  {line || ' '}
                                </code>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                    <button
                      onClick={handleNextLevel}
                      style={{
                        width: '100%',
                        background: 'hsl(125,32%,42%)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 11,
                        padding: '11px 0',
                        fontFamily: 'var(--font-display,sans-serif)',
                        fontWeight: 600,
                        fontSize: 15,
                        cursor: 'pointer',
                        boxShadow:
                          '0 2px 0 rgba(14,22,38,0.18), inset 0 -2px 0 rgba(0,0,0,0.15)',
                      }}
                    >
                      {levelIdx + 1 < levels.length
                        ? 'Próximo nível →'
                        : '🏆 Ver resultados'}
                    </button>
                  </div>
                </div>
              )}

              {/* ── FAIL overlay ── */}
              {status === 'fail' && (
                <div
                  className="absolute inset-0 z-10 flex items-center justify-center p-6 lg:rounded-xl"
                  style={{
                    background: 'rgba(10,17,32,0.72)',
                    backdropFilter: 'blur(3px)',
                  }}
                >
                  <div
                    style={{
                      animation:
                        'overlay-in 0.22s cubic-bezier(0.2,0,0,1) both',
                      background: 'hsl(219,46%,11%)',
                      borderRadius: 18,
                      border: '1px solid rgba(255,255,255,0.09)',
                      borderTop: '3px solid hsl(5,55%,45%)',
                      boxShadow:
                        '0 2px 0 rgba(0,0,0,0.3), 0 28px 56px -12px rgba(0,0,0,0.7)',
                      padding: '28px 28px 24px',
                      width: '100%',
                      maxWidth: 340,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: '50%',
                        background: 'hsl(5,55%,45%,0.12)',
                        border: '1px solid hsl(5,55%,45%,0.25)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <FiXCircle
                        style={{
                          width: 26,
                          height: 26,
                          color: 'hsl(5,65%,60%)',
                        }}
                      />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p
                        style={{
                          fontFamily: 'var(--font-display,sans-serif)',
                          fontWeight: 600,
                          fontSize: 18,
                          color: 'rgba(255,255,255,0.92)',
                          margin: 0,
                        }}
                      >
                        Caminho bloqueado
                      </p>
                      <p
                        style={{
                          fontFamily: 'var(--font-mono,monospace)',
                          fontSize: 12,
                          color: 'rgba(255,255,255,0.5)',
                          margin: '4px 0 0',
                        }}
                      >
                        tente uma sequência diferente
                      </p>
                    </div>
                    <button
                      onClick={handleReset}
                      style={{
                        width: '100%',
                        background: 'hsl(5,55%,45%)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 11,
                        padding: '10px 0',
                        fontFamily: 'var(--font-display,sans-serif)',
                        fontWeight: 600,
                        fontSize: 14,
                        cursor: 'pointer',
                        boxShadow:
                          '0 2px 0 rgba(14,22,38,0.18), inset 0 -2px 0 rgba(0,0,0,0.15)',
                      }}
                    >
                      ↺ Tentar novamente
                    </button>
                  </div>
                </div>
              )}

              {/* ── COMPLETE overlay ── */}
              {status === 'complete' && (
                <div
                  className="absolute inset-0 z-10 flex items-center justify-center p-6 lg:rounded-xl"
                  style={{
                    background: 'rgba(10,17,32,0.82)',
                    backdropFilter: 'blur(4px)',
                  }}
                >
                  <div
                    style={{
                      animation:
                        'overlay-in 0.25s cubic-bezier(0.2,0,0,1) both',
                      background: 'hsl(219,46%,11%)',
                      borderRadius: 18,
                      border: '1px solid rgba(255,255,255,0.09)',
                      borderTop: '3px solid hsl(45,90%,44%)',
                      boxShadow:
                        '0 2px 0 rgba(0,0,0,0.3), 0 32px 64px -12px rgba(0,0,0,0.7)',
                      padding: '32px 28px 28px',
                      width: '100%',
                      maxWidth: 360,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 12,
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        background: 'hsl(45,90%,44%,0.12)',
                        border: '1px solid hsl(45,90%,44%,0.25)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <FiAward
                        style={{
                          width: 30,
                          height: 30,
                          color: 'hsl(45,90%,54%)',
                        }}
                      />
                    </div>
                    <p
                      style={{
                        fontFamily: 'var(--font-display,sans-serif)',
                        fontWeight: 600,
                        fontSize: 22,
                        color: 'rgba(255,255,255,0.92)',
                        margin: 0,
                        lineHeight: 1.2,
                      }}
                    >
                      Jogo concluído
                    </p>
                    <p
                      style={{
                        fontFamily: 'var(--font-mono,monospace)',
                        fontSize: 12,
                        color: 'rgba(255,255,255,0.5)',
                        margin: 0,
                      }}
                    >
                      {levels.length} {levels.length === 1 ? 'nível' : 'níveis'}{' '}
                      resolvidos
                    </p>
                    {usedSolution && (
                      <p
                        className="m-0 text-[12px] leading-relaxed"
                        style={{ color: 'rgba(255,255,255,0.5)' }}
                      >
                        Você usou a solução automática, então esta partida não
                        conta nas execuções do labirinto.
                      </p>
                    )}
                    <Link
                      href={backUrl}
                      prefetch={false}
                      style={{
                        display: 'block',
                        width: '100%',
                        background: 'rgba(255,255,255,0.1)',
                        color: 'rgba(255,255,255,0.88)',
                        borderRadius: 11,
                        padding: '11px 0',
                        fontFamily: 'var(--font-display,sans-serif)',
                        fontWeight: 600,
                        fontSize: 15,
                        textDecoration: 'none',
                        border: '1px solid rgba(255,255,255,0.12)',
                        marginTop: 8,
                        textAlign: 'center',
                      }}
                    >
                      ← Voltar ao jogo
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Legend */}
            <div
              className="mt-3 flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <span
                className="mr-2 font-mono text-[11px]"
                style={{ color: 'rgba(255,255,255,0.35)' }}
              >
                legenda
              </span>
              {[
                { src: 'sprite', label: 'início' },
                { src: 'tile', label: 'caminho' },
                { src: 'marker', label: 'fim' },
              ].map(({ src, label }, i, arr) => (
                <div key={label} className="flex items-center gap-1.5">
                  {src === 'tile' && (
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        backgroundImage: 'url(/tiles.png)',
                        backgroundPosition: '-40px -40px',
                        backgroundSize: '100px 80px',
                        imageRendering: 'pixelated',
                        borderRadius: 2,
                      }}
                    />
                  )}
                  {src === 'sprite' && (
                    <div
                      style={{
                        width: 16,
                        height: 18,
                        backgroundImage: 'url(/game/maze/pegman.png)',
                        backgroundPosition: '0 0',
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: 'auto 18px',
                        imageRendering: 'pixelated',
                      }}
                    />
                  )}
                  {src === 'marker' && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src="/marker.png"
                      alt=""
                      style={{
                        height: 16,
                        width: 9,
                        objectFit: 'contain',
                        imageRendering: 'pixelated',
                      }}
                    />
                  )}
                  <span
                    className="font-mono text-[11px] font-medium"
                    style={{ color: 'rgba(255,255,255,0.72)' }}
                  >
                    {label}
                  </span>
                  {i < arr.length - 1 && (
                    <span
                      className="mx-2 text-[11px]"
                      style={{ color: 'rgba(255,255,255,0.15)' }}
                    >
                      ·
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── Blockly column ── */}
          <div
            className={`absolute inset-0 flex flex-col overflow-hidden lg:visible lg:static lg:flex-1 ${
              mobileTab === 'blocks' ? '' : 'invisible'
            }`}
          >
            <div
              className="hidden shrink-0 items-center px-4 py-2.5 lg:flex"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
            >
              <span
                className="font-mono text-[11px]"
                style={{ color: 'rgba(255,255,255,0.25)' }}
              >
                // editor de blocos
              </span>
              <span
                className="ml-auto font-mono text-[11px]"
                style={{ color: 'rgba(255,255,255,0.2)' }}
              >
                {!editorReady
                  ? 'inicializando…'
                  : 'arraste blocos para programar'}
              </span>
            </div>
            <div className="relative flex-1">
              <div ref={editorRef} style={{ position: 'absolute', inset: 0 }} />
            </div>
          </div>
        </div>
      </div>

      {showHelp && (
        <HowToPlayModal
          onClose={() => setShowHelp(false)}
          onShowSolution={handleShowSolution}
          canShowSolution={editorReady && !busy}
        />
      )}
    </>
  )
}
