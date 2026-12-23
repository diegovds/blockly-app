'use client'

import Link from 'next/link'
import { useBackLink } from '@/hooks/use-back-link'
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
import { getErrorMessage } from '@/lib/fetch-client'
import TileLegend from '@/components/TileLegend'
import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'
import { NO_IMAGE_BACKGROUND } from '@/utils/level-preview'
import HowToPlayModal from './HowToPlayModal'
import ResultCard, { GeneratedCode, resultActionClass } from './ResultCard'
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
// `id` é o bloco que gerou o passo, destacado no espaço de trabalho
// durante a animação. `check` é um bloco de lógica testando o caminho ou o
// de repetição começando uma volta: só destaca, não move o personagem.
type LogEntry =
  | { t: 'move'; x: number; y: number; d: number; id: string }
  | { t: 'turn'; d: number; id: string }
  | { t: 'check'; id: string }
  | { t: 'fail'; id?: string }
  | { t: 'done' }

type Speed = 1 | 2
const SPEED_KEY = 'maze-speed'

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
  // "← Jogo" e "Ver o jogo": se a página do jogo é a anterior, voltam como o
  // botão do navegador, sem empilhar uma entrada nova
  const onBack = useBackLink(backUrl)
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
  // A partida precisa de um token do back. Se a criação falha, o Executar
  // vira "Tentar de novo" em vez de ficar desabilitado sem explicação
  const [sessionFailed, setSessionFailed] = useState(false)
  const [sessionAttempt, setSessionAttempt] = useState(0)
  const [showHelp, setShowHelp] = useState(false)
  const [workspaceEmpty, setWorkspaceEmpty] = useState(true)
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

  // Velocidade da animação, lembrada entre visitas. O ref é o que a execução
  // lê a cada passo, para a troca valer no meio dela.
  const [speed, setSpeed] = useState<Speed>(1)
  const speedRef = useRef<Speed>(1)
  useEffect(() => {
    if (localStorage.getItem(SPEED_KEY) !== '2') return
    speedRef.current = 2
    setSpeed(2)
  }, [])
  const toggleSpeed = () => {
    const next: Speed = speed === 1 ? 2 : 1
    speedRef.current = next
    setSpeed(next)
    localStorage.setItem(SPEED_KEY, String(next))
  }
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
        if (ignore) return
        setPlayToken(session.playToken)
        setSessionFailed(false)
      })
      .catch((error) => {
        if (ignore) return
        setSessionFailed(true)
        toast.error(
          `Não foi possível começar a partida. ${getErrorMessage(error)}`,
          { id: 'play-session' },
        )
      })

    return () => {
      ignore = true
    }
  }, [mazeId, sessionAttempt])

  const retrySession = useCallback(() => {
    toast.dismiss('play-session')
    setSessionFailed(false)
    setSessionAttempt((n) => n + 1)
  }, [])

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
        /* Bloco que está rodando: contorno amarelo. Sem o filtro de relevo
           padrão, que clareia o bloco e o faz parecer desativado. */
        .blocklyHighlighted > .blocklyPath {
          stroke: hsl(var(--cat-events)) !important;
          stroke-width: 3px !important;
          filter: none !important;
        }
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

      // Dica da área vazia acompanha o número de blocos
      const ws = workspaceRef.current
      const syncEmpty = () =>
        setWorkspaceEmpty(ws.getAllBlocks(false).length === 0)
      ws.addChangeListener(syncEmpty)
      syncEmpty()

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
    workspaceRef.current?.highlightBlock?.(null)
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

    if (!playToken) return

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

    // Limita a animação para laços longos. Só movimentos e giros contam para
    // o limite: as verificações (check) não podem cortar uma solução que o
    // editor aceitou (MAX_ANIMATED_STEPS).
    const MAX_ANIM = MAX_ANIMATION_LOG
    let actions = 0
    const cut = log.findIndex(
      (e) => (e.t === 'move' || e.t === 'turn') && ++actions > MAX_ANIM - 1,
    )
    const animLog: LogEntry[] =
      cut === -1 ? log : [...log.slice(0, cut), { t: 'fail' }]

    // Durações em 1×; a velocidade (speedRef) divide cada uma na hora de
    // agendar, então trocar de 1× para 2× vale no meio da execução.
    const DELAY = 420
    // Verificação de lógica e repetição: mais curta, só para ver o fluxo
    const CHECK_DELAY = 200
    const SCAN_DELAY = 190
    const wait = (ms: number, fn: () => void) => {
      timers.current.push(setTimeout(fn, ms / speedRef.current))
    }
    let curX = startPos.x,
      curY = startPos.y,
      curD = startDir

    // Um passo agenda o seguinte, em vez de tudo de uma vez no início.
    const step = (i: number) => {
      const entry = animLog[i]
      if (!entry) {
        if (outcome === 'fail') wait(300, () => setStatus('fail'))
        return
      }

      // Destaca o bloco que está rodando, como o Blockly faz. Na falha, o
      // destaque fica no bloco que bateu até recomeçar; no fim, sai.
      if (entry.t !== 'done') ws.highlightBlock?.(entry.id ?? null)
      else ws.highlightBlock?.(null)

      if (entry.t === 'move') {
        drawFg(curX, curY, curD, true)
        wait(SCAN_DELAY, () => {
          curX = entry.x
          curY = entry.y
          curD = entry.d
          drawFg(curX, curY, curD)
        })
      } else if (entry.t === 'turn') {
        curD = entry.d
        drawFg(curX, curY, curD)
      } else if (entry.t === 'fail') {
        drawFg(curX, curY, curD, true)
        PEGMAN_IMPACT_FRAMES.forEach((frame, frameIndex) => {
          wait(SCAN_DELAY + frameIndex * 90, () =>
            drawFg(curX, curY, curD, false, frame),
          )
        })
        wait(SCAN_DELAY + PEGMAN_IMPACT_FRAMES.length * 90 + 120, () =>
          setStatus('fail'),
        )
        return
      } else if (entry.t === 'done') {
        wait(200, () => setStatus('success'))
        return
      }

      wait(entry.t === 'check' ? CHECK_DELAY : DELAY, () => step(i + 1))
    }
    step(0)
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
            onError: (error) => {
              playSessionRequests.delete(mazeId)
              completionReportedRef.current = false
              toast.error(
                `A partida não entrou nas estatísticas do jogo. ${getErrorMessage(error)}`,
              )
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

  const remaining = levels.length - levelIdx - 1

  return (
    <>
      <style>{`
        @keyframes result-in {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div
        data-fullscreen
        className="bleed-panel fixed bottom-0 left-1/2 top-[72px] z-30 flex w-full max-w-[1600px] -translate-x-1/2 flex-col"
        style={{ background: 'hsl(219,46%,7%)' }}
      >
        {/* ── Barra do topo ── */}
        <div className="bleed-rule flex h-14 shrink-0 items-center gap-1.5 border-b border-white/10 px-2 sm:gap-2 sm:px-4 md:px-9">
          <Link
            href={backUrl}
            onClick={onBack}
            prefetch={false}
            aria-label="Voltar para o jogo"
            className="flex h-9 shrink-0 items-center gap-2 rounded-lg px-2 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white/90 md:-ml-2"
          >
            <Icon name="arrowLeft" />
            <span className="hidden sm:inline">Jogo</span>
          </Link>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-white/10 sm:block"
          />

          <div className="flex min-w-0 flex-1 items-center gap-2 sm:pl-1">
            <h1 className="min-w-0 truncate font-display text-base font-medium text-white/90">
              {mazeName}
            </h1>
            {/* No desktop os números de nível ao lado já dizem isso */}
            <span className="shrink-0 font-mono text-xs tabular-nums text-white/45 lg:hidden">
              {levelIdx + 1}/{levels.length}
            </span>
          </div>

          {/* Progresso: concluídos com visto, atual em destaque */}
          <ol
            aria-label={`Nível ${levelIdx + 1} de ${levels.length}`}
            className="mx-4 hidden shrink-0 items-center gap-2 lg:flex"
          >
            {levels.map((_, i) => {
              const isActive = i === levelIdx
              const isDone = i < levelIdx
              return (
                <li
                  key={i}
                  aria-current={isActive ? 'step' : undefined}
                  className={cn(
                    'flex items-center justify-center rounded-full border font-mono text-xs font-medium tabular-nums transition-colors',
                    levels.length > 8 ? 'h-2 w-2' : 'h-7 w-7',
                    isActive
                      ? 'border-blockly-events bg-blockly-events text-ink'
                      : isDone
                        ? 'border-blockly-loops/50 bg-blockly-loops/20 text-blockly-loops'
                        : 'border-white/15 text-white/45',
                    levels.length > 8 && !isActive && !isDone && 'bg-white/15',
                  )}
                >
                  {levels.length <= 8 &&
                    (isDone ? <Icon name="circleCheck" size={14} /> : i + 1)}
                </li>
              )
            })}
          </ol>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              aria-label="Como jogar"
              title="Como jogar"
              className="flex h-9 w-9 items-center justify-center gap-2 rounded-lg border border-white/15 text-xs font-medium text-white/60 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white/90 sm:w-auto sm:px-3"
            >
              <Icon name="help" />
              <span className="hidden sm:inline">Ajuda</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label={busy ? 'Parar a execução' : 'Recomeçar o nível'}
              title={busy ? 'Parar a execução' : 'Recomeçar o nível'}
              className={cn(
                'flex h-9 w-9 items-center justify-center gap-2 rounded-lg border text-xs font-medium transition-colors sm:w-auto sm:px-3',
                busy
                  ? 'border-blockly-danger/60 text-blockly-danger hover:bg-blockly-danger/10'
                  : 'border-white/15 text-white/60 hover:border-white/30 hover:bg-white/5 hover:text-white/90',
              )}
            >
              <Icon name={busy ? 'square' : 'rotateCcw'} />
              <span className="hidden sm:inline">
                {busy ? 'Parar' : 'Recomeçar'}
              </span>
            </button>
            <button
              type="button"
              onClick={toggleSpeed}
              aria-label={`Velocidade ${speed}×. Mudar para ${speed === 1 ? 2 : 1}×.`}
              title={`Velocidade ${speed}×`}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-xs font-medium tabular-nums transition-colors sm:w-10',
                speed === 2
                  ? 'border-blockly-events/50 text-blockly-events hover:bg-blockly-events/10'
                  : 'border-white/15 text-white/60 hover:border-white/30 hover:bg-white/5 hover:text-white/90',
              )}
            >
              {speed}×
            </button>
            {sessionFailed ? (
              <button
                type="button"
                onClick={retrySession}
                className="flex h-9 items-center gap-2 rounded-lg border border-white/15 px-3 text-sm font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/5 sm:px-4"
              >
                <Icon name="rotateCcw" />
                Tentar de novo
              </button>
            ) : (
              <button
                type="button"
                disabled={!canRun}
                onClick={handleRun}
                className="flex h-9 items-center gap-2 rounded-lg bg-blockly-loops-on-ink px-3 text-sm font-medium text-white transition-[filter] hover:brightness-110 disabled:opacity-40 sm:px-4"
              >
                <Icon name="play" />
                {busy
                  ? 'Executando…'
                  : !editorReady || !playToken
                    ? 'Carregando…'
                    : 'Executar'}
              </button>
            )}
          </div>
        </div>

        {/* ── Abas (só no layout compacto) ── */}
        <div
          role="tablist"
          aria-label="Painéis do jogo"
          className="flex shrink-0 gap-1 border-b border-white/10 p-1.5 lg:hidden"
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
              className={cn(
                'h-9 flex-1 rounded-lg text-sm font-medium transition-colors',
                mobileTab === tab
                  ? 'bg-white/10 text-white/90'
                  : 'text-white/60 hover:text-white/90',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── Labirinto e blocos ── */}
        {/* No layout compacto os dois painéis ficam sobrepostos e o inativo só
            fica invisível: o Blockly continua com tamanho e não precisa de resize */}
        <div className="relative flex flex-1 overflow-hidden">
          {/* ── Coluna do labirinto ── */}
          <div
            className={cn(
              'absolute inset-0 flex flex-col items-center justify-start overflow-y-auto p-4 lg:visible lg:static lg:min-w-[calc(var(--maze-w)+60px)] lg:shrink-0 lg:justify-center lg:overflow-visible lg:border-r lg:border-white/10 lg:p-6',
              mobileTab !== 'maze' && 'invisible',
            )}
            // Tamanhos por breakpoint em CSS, não em JS: o primeiro render
            // (servidor) já sai certo no celular, sem abrir grande e encolher
            style={{ '--maze-w': `${W}px` } as CSSProperties}
          >
            {/* Canvas: reduz para caber na largura; no celular os resultados
                cobrem o painel inteiro, não só o canvas. A moldura (p-1.5)
                afasta o labirinto da borda: o arredondado não recorta as
                casas dos cantos. No desktop o canvas fica no tamanho exato */}
            <div className="w-full max-w-[calc(var(--maze-w)+12px)] shrink-0 rounded-xl bg-white/5 p-1.5 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_24px_48px_-16px_rgba(0,0,0,0.6)] lg:relative lg:w-[calc(var(--maze-w)+12px)]">
              <div
                className="relative w-full"
                style={{ aspectRatio: `${W} / ${H}` }}
              >
                <canvas
                  ref={bgRef}
                  width={W}
                  height={H}
                  className="absolute inset-0 block h-full w-full rounded-[6px] [image-rendering:auto] lg:[image-rendering:pixelated]"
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
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[6px] bg-[hsl(219_46%_7%/0.75)]">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-white/70" />
                    <p className="text-sm text-white/60">
                      Carregando o labirinto…
                    </p>
                  </div>
                )}
              </div>

              {status === 'success' && (
                <ResultCard
                  tone="success"
                  title={
                    levels.length === 1
                      ? 'Nível concluído'
                      : remaining > 0
                        ? `Nível ${levelIdx + 1} concluído`
                        : 'Todos os níveis concluídos'
                  }
                  description={
                    levels.length === 1
                      ? 'Você chegou ao fim do caminho.'
                      : remaining === 0
                        ? 'Você resolveu o último nível.'
                        : remaining === 1
                          ? 'Falta 1 nível.'
                          : `Faltam ${remaining} níveis.`
                  }
                  action={
                    <button
                      type="button"
                      autoFocus
                      onClick={handleNextLevel}
                      className={resultActionClass('primary')}
                    >
                      {remaining > 0 ? 'Próximo nível' : 'Ver resultado'}
                      <Icon name="arrowRight" />
                    </button>
                  }
                >
                  {generatedCode && <GeneratedCode code={generatedCode} />}
                </ResultCard>
              )}

              {status === 'fail' && (
                <ResultCard
                  tone="fail"
                  title="Ainda não chegou"
                  description="O personagem bateu numa parede ou parou antes do fim. Ajuste os blocos e tente de novo."
                  action={
                    <button
                      type="button"
                      autoFocus
                      onClick={handleReset}
                      className={resultActionClass('neutral')}
                    >
                      <Icon name="rotateCcw" />
                      Tentar de novo
                    </button>
                  }
                />
              )}

              {status === 'complete' && (
                <ResultCard
                  tone="complete"
                  title="Jogo concluído"
                  description={
                    <>
                      <p>
                        {levels.length === 1
                          ? 'Você resolveu o único nível deste jogo.'
                          : `Você resolveu os ${levels.length} níveis.`}
                      </p>
                      {usedSolution && (
                        <p className="mt-2 text-xs leading-relaxed text-white/45">
                          Você usou a solução automática, então esta partida não
                          conta nas jogadas do labirinto.
                        </p>
                      )}
                    </>
                  }
                  action={
                    <Link
                      href={backUrl}
                      onClick={onBack}
                      prefetch={false}
                      className={resultActionClass('primary')}
                    >
                      Ver o jogo
                    </Link>
                  }
                />
              )}
            </div>

            <TileLegend showEmpty={false} />
          </div>

          {/* ── Coluna dos blocos ── */}
          <div
            className={cn(
              'absolute inset-0 flex flex-col overflow-hidden lg:visible lg:static lg:flex-1',
              mobileTab !== 'blocks' && 'invisible',
            )}
          >
            <div className="hidden h-10 shrink-0 items-center border-b border-white/10 px-4 lg:flex">
              <span className="font-mono text-xs text-white/45">
                // editor de blocos
              </span>
              {!editorReady && (
                <span className="ml-auto text-xs text-white/45">
                  Carregando os blocos…
                </span>
              )}
            </div>
            <div className="relative flex-1">
              <div ref={editorRef} style={{ position: 'absolute', inset: 0 }} />
              {/* Dica da área vazia: some com o primeiro bloco. Começa depois
                  da caixa de categorias e não recebe toques */}
              {editorReady && workspaceEmpty && (
                <p className="pointer-events-none absolute inset-y-0 left-28 right-0 flex items-center justify-center px-6 text-center text-sm text-white/45">
                  Arraste um bloco de Movimento para começar.
                </p>
              )}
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
