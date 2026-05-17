'use client'

import Link from 'next/link'
import Script from 'next/script'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FiArrowLeft, FiAward, FiCheckCircle, FiPlay, FiRotateCcw, FiXCircle } from 'react-icons/fi'

// ── Constants ─────────────────────────────────────────────────────────────────

const SQ = 50
const PEGMAN_FRAME_W = 49
const PEGMAN_FRAME_H = 51

const SHAPES: Record<string, [number, number]> = {
  10010: [4, 0], 10100: [3, 3], 11000: [0, 1], 10001: [0, 2],
  11010: [4, 1], 10101: [3, 2], 10011: [0, 0], 10110: [2, 0],
  11100: [4, 2], 11001: [2, 3], 11011: [1, 1], 10111: [1, 0],
  11110: [2, 1], 11101: [1, 2], 11111: [2, 2],
  null0: [4, 3], null1: [3, 0], null2: [3, 1], null3: [0, 3], null4: [1, 3],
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

// ── Helpers ───────────────────────────────────────────────────────────────────

function tileShape(level: Level, x: number, y: number, seed: number): string {
  const R = level.length, C = level[0].length
  const g = (tx: number, ty: number) =>
    tx < 0 || ty < 0 || tx >= C || ty >= R ? '0' : level[ty][tx] === 0 ? '0' : '1'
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

function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number) {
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

export default function MazeGame({ mazeId, mazeName, imageUrl, levels, startLevelIndex, backUrl }: Props) {
  const [levelIdx, setLevelIdx] = useState(startLevelIndex)
  const [status, setStatus] = useState<'idle' | 'running' | 'success' | 'fail' | 'complete'>('idle')
  const [editorReady, setEditorReady] = useState(false)
  const [interpreterReady, setInterpreterReady] = useState(false)
  const [interpreterError, setInterpreterError] = useState(false)
  const [imagesLoaded, setImagesLoaded] = useState(false)
  const [generatedCode, setGeneratedCode] = useState('')
  const [isMobile, setIsMobile] = useState(false)

  // DOM refs
  const bgRef = useRef<HTMLCanvasElement>(null)
  const fgRef = useRef<HTMLCanvasElement>(null)
  const editorRef = useRef<HTMLDivElement>(null)

  // Stable refs (no re-render on change)
  const workspaceRef = useRef<any>(null)
  const generatorRef = useRef<any>(null)
  const imgs = useRef<{ tiles: HTMLImageElement | null; pegman: HTMLImageElement | null; marker: HTMLImageElement | null; bg: HTMLImageElement | null }>
    ({ tiles: null, pegman: null, marker: null, bg: null })
  const pegman = useRef({ x: 0, y: 0, d: 1 })
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const shapes = useRef<string[][]>([])

  const level = levels[levelIdx]
  const rows = level.length
  const cols = level[0].length
  const W = cols * SQ
  const H = rows * SQ

  const startPos = useMemo(() => {
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++)
        if (level[y][x] === 2) return { x, y }
    return { x: 0, y: 0 }
  }, [level, rows, cols])

  const finishPos = useMemo(() => {
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++)
        if (level[y][x] === 3) return { x, y }
    return { x: cols - 1, y: rows - 1 }
  }, [level, rows, cols])

  const startDir = useMemo(() => {
    const inBounds = (x: number, y: number) => x >= 0 && y >= 0 && y < rows && x < cols
    const pathAt = (x: number, y: number) => inBounds(x, y) && level[y][x] !== 0
    const preferredDirs = [1, 2, 3, 0]

    return preferredDirs.find((dir) => {
      const { dx, dy } = DIRS[dir]
      return pathAt(startPos.x + dx, startPos.y + dy)
    }) ?? 1
  }, [level, rows, cols, startPos])

  // Mobile detection
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  // Pre-compute tile shapes deterministically
  useEffect(() => {
    shapes.current = level.map((row, y) => row.map((_, x) => tileShape(level, x, y, (x * 17 + y * 31) % 5)))
  }, [level])

  // ── Image loading ───────────────────────────────────────────────────────────

  useEffect(() => {
    setImagesLoaded(false)
    Promise.all([
      loadImg('/tiles.png'),
      loadImg('/pegman.png'),
      loadImg('/marker.png'),
      loadImg(imageUrl).catch(() => null),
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
      // Default background: sandy base + subtle checker pattern
      ctx.fillStyle = 'hsl(42,28%,88%)'
      ctx.fillRect(0, 0, W, H)

      const cell = SQ
      for (let cy = 0; cy < rows; cy++) {
        for (let cx2 = 0; cx2 < cols; cx2++) {
          if ((cx2 + cy) % 2 === 0) {
            ctx.fillStyle = 'rgba(14,22,38,0.04)'
            ctx.fillRect(cx2 * cell, cy * cell, cell, cell)
          }
        }
      }

      // Subtle "no image" label in center
      ctx.save()
      ctx.font = '500 12px var(--font-mono, monospace)'
      ctx.fillStyle = 'rgba(14,22,38,0.22)'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('sem imagem de fundo', W / 2, H / 2)
      ctx.restore()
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
    for (let i = SQ; i <= W; i += SQ) { ctx.moveTo(i, 0); ctx.lineTo(i, H) }
    for (let i = SQ; i <= H; i += SQ) { ctx.moveTo(0, i); ctx.lineTo(W, i) }
    ctx.stroke()
    ctx.translate(-0.5, -0.5)

  }, [W, H, rows, cols, level])

  const drawFg = useCallback((px: number, py: number, pd: number) => {
    const ctx = fgRef.current?.getContext('2d')
    const { pegman: pImg, marker } = imgs.current
    if (!ctx) return
    ctx.clearRect(0, 0, W, H)
    drawGrid(ctx, W, H)
    if (marker) {
      ctx.drawImage(marker, 0, 0, 20, 34, finishPos.x * SQ + 15, finishPos.y * SQ - 8, 20, 34)
    }
    // Draw pegman at position (original orientation, sprite handles its own facing)
    if (pImg) {
      ctx.drawImage(pImg, 0, 0, PEGMAN_FRAME_W, PEGMAN_FRAME_H, px * SQ + 1, py * SQ - 7, PEGMAN_FRAME_W, PEGMAN_FRAME_H)
    }

    // Direction indicator: yellow triangle pointing where pegman will move next
    // d=0 N, d=1 E, d=2 S, d=3 W
    const cx = px * SQ + SQ / 2
    const cy = py * SQ + SQ / 2
    const R = 20 // distance from center to arrow tip
    const B = 11  // half-width of arrow base

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(pd * Math.PI / 2)
    ctx.beginPath()
    ctx.moveTo(0, -(R + B))
    ctx.lineTo(-B, -R + B)
    ctx.lineTo(B, -R + B)
    ctx.closePath()
    ctx.fillStyle = 'rgba(220, 38, 38, 0.95)'
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
    ctx.lineWidth = 2.5
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }, [W, H, finishPos])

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

      const B: any = BlocklyMod.default ?? BlocklyMod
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
      const defs: Array<{ type: string; json: object; gen: (b: any, g: any) => string }> = [
        {
          type: 'maze_move',
          json: { type: 'maze_move', message0: 'mover para frente', previousStatement: null, nextStatement: null, colour: 290 },
          gen: () => `moveForward();\n`,
        },
        {
          type: 'maze_turn',
          json: {
            type: 'maze_turn', message0: 'virar %1',
            args0: [{ type: 'field_dropdown', name: 'DIR', options: [['⬅ esquerda', 'L'], ['direita ➡', 'R']] }],
            previousStatement: null, nextStatement: null, colour: 290,
          },
          gen: (b) => b.getFieldValue('DIR') === 'L' ? `turnLeft();\n` : `turnRight();\n`,
        },
        {
          type: 'maze_if',
          json: {
            type: 'maze_if', message0: 'se caminho %1', message1: 'fazer %1',
            args0: [{ type: 'field_dropdown', name: 'DIR', options: [['à frente', 'F'], ['à esquerda', 'L'], ['à direita', 'R']] }],
            args1: [{ type: 'input_statement', name: 'DO' }],
            previousStatement: null, nextStatement: null, colour: 150,
          },
          gen: (b, g) => {
            const fn = b.getFieldValue('DIR') === 'F' ? 'isPathForward' : b.getFieldValue('DIR') === 'L' ? 'isPathLeft' : 'isPathRight'
            return `if (${fn}()) {\n${g.statementToCode(b, 'DO')}}\n`
          },
        },
        {
          type: 'maze_ifelse',
          json: {
            type: 'maze_ifelse', message0: 'se caminho %1', message1: 'fazer %1', message2: 'senão %1',
            args0: [{ type: 'field_dropdown', name: 'DIR', options: [['à frente', 'F'], ['à esquerda', 'L'], ['à direita', 'R']] }],
            args1: [{ type: 'input_statement', name: 'DO' }],
            args2: [{ type: 'input_statement', name: 'ELSE' }],
            previousStatement: null, nextStatement: null, colour: 150,
          },
          gen: (b, g) => {
            const fn = b.getFieldValue('DIR') === 'F' ? 'isPathForward' : b.getFieldValue('DIR') === 'L' ? 'isPathLeft' : 'isPathRight'
            return `if (${fn}()) {\n${g.statementToCode(b, 'DO')}} else {\n${g.statementToCode(b, 'ELSE')}}\n`
          },
        },
        {
          type: 'maze_forever',
          json: {
            type: 'maze_forever', message0: 'repetir até chegar', message1: 'fazer %1',
            args1: [{ type: 'input_statement', name: 'DO' }],
            previousStatement: null, colour: 120,
          },
          gen: (b, g) => `while (notDone()) {\n${g.statementToCode(b, 'DO')}}\n`,
        },
      ]

      defs.forEach(({ type, json, gen }) => {
        B.Blocks[type] = { init() { (this as any).jsonInit(json) } }
        ;(javascriptGenerator as any).forBlock[type] = gen
      })

      // ── Toolbox ──
      const toolbox = {
        kind: 'categoryToolbox',
        contents: [
          {
            kind: 'category', name: 'Movimento', colour: '290',
            contents: [
              { kind: 'block', type: 'maze_move' },
              { kind: 'block', type: 'maze_turn', fields: { DIR: 'L' } },
              { kind: 'block', type: 'maze_turn', fields: { DIR: 'R' } },
            ],
          },
          {
            kind: 'category', name: 'Lógica', colour: '150',
            contents: [
              { kind: 'block', type: 'maze_if' },
              { kind: 'block', type: 'maze_ifelse' },
            ],
          },
          {
            kind: 'category', name: 'Repetição', colour: '120',
            contents: [{ kind: 'block', type: 'maze_forever' }],
          },
        ],
      }

      workspaceRef.current = B.inject(editorRef.current, {
        toolbox,
        theme: darkTheme,
        scrollbars: true,
        trashcan: true,
        zoom: { startScale: 1.0 },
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
        }
        .blocklyScrollbarBackground { fill: hsl(219,18%,18%) !important; }
        .blocklyScrollbarHandle { fill: hsl(219,18%,30%) !important; }
        .blocklyScrollbarHandle:hover { fill: hsl(45,90%,44%,0.75) !important; }
        .blocklyTreeIcon { display: none !important; }
        .blocklyToolboxDiv .blocklyTreeLabel { padding: 4px 8px !important; }
      `
      document.head.appendChild(style)

      setEditorReady(true)
    })()
  }, [])

  useEffect(() => () => {
    workspaceRef.current?.dispose()
    document.getElementById('blockly-dark')?.remove()
  }, [])

  useEffect(() => {
    if ((window as any).Interpreter) {
      setInterpreterReady(true)
      setInterpreterError(false)
      return
    }

    const timer = window.setInterval(() => {
      if (!(window as any).Interpreter) return
      setInterpreterReady(true)
      setInterpreterError(false)
      window.clearInterval(timer)
    }, 100)

    return () => window.clearInterval(timer)
  }, [])

  // ── Game execution ──────────────────────────────────────────────────────────

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }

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
    if (!ws || !gen || !interpreterReady || status === 'running') return

    const code = gen.workspaceToCode(ws)
    if (!code.trim()) return

    setGeneratedCode(code.trim())
    setStatus('running')
    resetPegman()

    // Mutable state for execution
    const s = { x: startPos.x, y: startPos.y, d: startDir }
    const log: LogEntry[] = []

    const inBounds = (x: number, y: number) => x >= 0 && y >= 0 && y < rows && x < cols
    const pathAt = (x: number, y: number) => inBounds(x, y) && level[y][x] !== 0
    const pathDir = (offset: number) => {
      const dir = DIRS[(s.d + offset + 4) % 4]
      return pathAt(s.x + dir.dx, s.y + dir.dy)
    }

    const Interp = (window as any).Interpreter
    if (!Interp) {
      setInterpreterReady(false)
      setInterpreterError(true)
      setStatus('idle')
      return
    }

    const interp = new Interp(code, (i: any, scope: any) => {
      const fn = (f: Function) => i.createNativeFunction(f)

      i.setProperty(scope, 'moveForward', fn(() => {
        const { dx, dy } = DIRS[s.d]
        const nx = s.x + dx, ny = s.y + dy
        if (!pathAt(nx, ny)) { log.push({ t: 'fail' }); throw false }
        s.x = nx; s.y = ny
        log.push({ t: 'move', x: s.x, y: s.y, d: s.d })
      }))
      i.setProperty(scope, 'turnLeft', fn(() => { s.d = (s.d + 3) % 4; log.push({ t: 'turn', d: s.d }) }))
      i.setProperty(scope, 'turnRight', fn(() => { s.d = (s.d + 1) % 4; log.push({ t: 'turn', d: s.d }) }))
      i.setProperty(scope, 'isPathForward', fn(() => pathDir(0)))
      i.setProperty(scope, 'isPathLeft', fn(() => pathDir(-1)))
      i.setProperty(scope, 'isPathRight', fn(() => pathDir(1)))
      i.setProperty(scope, 'notDone', fn(() => s.x !== finishPos.x || s.y !== finishPos.y))
    })

    let ticks = 10_000
    let outcome: 'success' | 'fail' = 'fail'
    try {
      while (interp.step()) { if (--ticks <= 0) break }
      if (s.x === finishPos.x && s.y === finishPos.y) { outcome = 'success'; log.push({ t: 'done' }) }
    } catch { /* fail already logged */ }

    // Cap animation to avoid blocking UI for long loops
    const MAX_ANIM = 150
    const animLog = log.length > MAX_ANIM
      ? [...log.slice(0, MAX_ANIM - 1), { t: 'fail' } as const]
      : log

    const DELAY = 220
    let curX = startPos.x, curY = startPos.y, curD = startDir

    animLog.forEach((entry, i) => {
      timers.current.push(setTimeout(() => {
        if (entry.t === 'move') { curX = entry.x; curY = entry.y; curD = entry.d; drawFg(curX, curY, curD) }
        else if (entry.t === 'turn') { curD = entry.d; drawFg(curX, curY, curD) }
        else if (entry.t === 'fail') { setTimeout(() => setStatus('fail'), 200) }
        else if (entry.t === 'done') { setTimeout(() => setStatus('success'), 200) }
      }, i * DELAY))
    })

    if (outcome === 'fail' && !animLog.find(e => e.t === 'fail' || e.t === 'done')) {
      timers.current.push(setTimeout(() => setStatus('fail'), animLog.length * DELAY + 300))
    }
  }, [status, interpreterReady, startPos, startDir, finishPos, rows, cols, level, resetPegman, drawFg])

  const handleNextLevel = useCallback(() => {
    if (levelIdx + 1 >= levels.length) { setStatus('complete'); return }
    setLevelIdx(i => i + 1)
    setStatus('idle')
    setGeneratedCode('')
    workspaceRef.current?.clear()
  }, [levelIdx, levels.length])

  // ── Render ──────────────────────────────────────────────────────────────────

  const busy = status === 'running'
  const canRun = editorReady && interpreterReady && !interpreterError && !busy

  // Block mobile
  if (isMobile) {
    return (
      <main className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-background px-6">
        <div className="max-w-sm rounded-xl border border-border bg-surface p-8 text-center shadow-[0_1px_0_0_hsl(var(--border)),0_8px_24px_-16px_hsl(var(--ink)/0.2)]">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-xl bg-ink text-white">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
            </svg>
          </div>
          <h1 className="font-display text-xl font-semibold text-ink">Abra no computador</h1>
          <p className="mt-2 text-sm leading-6 text-ink-3">
            O jogo usa um editor de blocos e canvas interativo que precisam de uma tela maior para funcionar corretamente.
          </p>
          <Link href={backUrl} className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-ink-2 px-4 text-sm font-semibold text-ink-2 hover:bg-surface-2">
            ← Voltar
          </Link>
        </div>
      </main>
    )
  }

  return (
    <>
      <Script
        src="/game/third-party/JS-Interpreter/compiled.js"
        onLoad={() => {
          const loaded = Boolean((window as any).Interpreter)
          setInterpreterReady(loaded)
          setInterpreterError(!loaded)
        }}
        onError={() => {
          setInterpreterReady(false)
          setInterpreterError(true)
        }}
        strategy="afterInteractive"
      />

      {/* Fixed below navbar — bypasses main's py-8 px-6 */}
      <div className="fixed left-0 right-0 bottom-0 z-30 flex flex-col bg-background" style={{ top: '72px' }}>

        {/* ── Top bar ── */}
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-white/10 bg-ink px-5 text-white">
          <Link href={backUrl} className="flex shrink-0 items-center gap-1.5 font-mono text-xs text-white/65 transition-colors hover:text-blockly-events">
            <FiArrowLeft className="w-3.5 h-3.5" /> Voltar
          </Link>
          <div className="h-4 w-px bg-white/15" />
          <span className="max-w-[220px] truncate font-display text-sm font-semibold text-blockly-events">{mazeName}</span>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-white/55">
            Nível {levelIdx + 1}/{levels.length}
          </span>
          <div className="flex gap-1 shrink-0">
            {levels.map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full transition-all" style={{
                background: i === levelIdx ? 'hsl(var(--cat-events))' : i < levelIdx ? 'hsl(var(--cat-loops))' : 'rgba(255,255,255,0.18)',
                boxShadow: i === levelIdx ? '0 0 6px hsl(var(--cat-events) / 0.7)' : undefined,
              }} />
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2 shrink-0">
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/65 transition-all hover:border-white/35 hover:text-white"
              title={busy ? 'Parar execução' : 'Resetar'}
            >
              <FiRotateCcw className="w-3 h-3" /> {busy ? 'Parar' : 'Resetar'}
            </button>
            <button
              disabled={!canRun}
              onClick={handleRun}
              className="flex items-center gap-1.5 rounded-lg bg-blockly-loops px-4 py-1.5 text-xs font-semibold text-white shadow-[0_2px_0_0_rgb(0_0_0_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition-all hover:-translate-y-0.5 disabled:opacity-40"
            >
              <FiPlay className="w-3 h-3" />
              {busy ? 'Executando...' : interpreterError ? 'Erro' : !editorReady || !interpreterReady ? 'Carregando...' : 'Executar'}
            </button>
          </div>
        </div>

        {/* ── Main split ── */}
        <div className="flex flex-1 overflow-hidden">

          {/* Canvas column */}
          <div className="flex shrink-0 flex-col items-center justify-center border-r border-border bg-background p-5" style={{ minWidth: W + 40 }}>
            <div className="relative overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_0_0_hsl(var(--border))]" style={{ width: W, height: H }}>
              <canvas ref={bgRef} width={W} height={H} className="absolute inset-0 block" style={{ imageRendering: 'pixelated' }} />
              <canvas ref={fgRef} width={W} height={H} className="absolute inset-0 block" style={{ imageRendering: 'pixelated' }} />

              {/* Overlays */}
              {/* ── SUCCESS ── */}
              {status === 'success' && (
                <div
                  className="absolute inset-0 z-10 flex items-center justify-center p-6"
                  style={{ background: 'rgba(14,22,38,0.72)', backdropFilter: 'blur(2px)' }}
                >
                  <div style={{
                    background: '#ffffff',
                    borderRadius: 16,
                    border: '1px solid hsl(46 21% 87%)',
                    boxShadow: '0 2px 0 0 rgba(14,22,38,0.14), 0 24px 48px -16px rgba(14,22,38,0.4)',
                    padding: '28px 32px',
                    width: '100%',
                    maxWidth: 440,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 16,
                  }}>
                    {/* Icon */}
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'hsl(125 32% 42% / 0.12)', display: 'grid', placeItems: 'center' }}>
                      <FiCheckCircle style={{ width: 28, height: 28, color: 'hsl(125,32%,42%)' }} />
                    </div>
                    {/* Title */}
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontFamily: 'var(--font-display, Outfit, sans-serif)', fontWeight: 700, fontSize: 20, color: 'hsl(219,46%,10%)', margin: 0, lineHeight: 1.2 }}>
                        {levelIdx + 1 < levels.length ? `Nível ${levelIdx + 1} concluído!` : 'Todos os níveis completos!'}
                      </p>
                      <p style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: 11, color: 'hsl(219,11%,48%)', margin: '4px 0 0', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        {levelIdx + 1 < levels.length ? `${levels.length - levelIdx - 1} nível(is) restante(s)` : 'desafio completo'}
                      </p>
                    </div>
                    {/* Code preview */}
                    {generatedCode && (
                      <div style={{ width: '100%', borderRadius: 8, border: '1px solid hsl(46 21% 87%)', background: 'hsl(60 33% 97%)', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 12px', borderBottom: '1px solid hsl(46 21% 87%)', fontFamily: 'var(--font-mono, monospace)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                          <span style={{ color: 'hsl(125,32%,42%)', fontWeight: 600 }}>código gerado</span>
                          <span style={{ color: 'hsl(219,11%,48%)' }}>{generatedCode.trim().split('\n').length} linhas</span>
                        </div>
                        <div style={{ maxHeight: 110, overflow: 'auto', padding: '10px 12px', fontFamily: 'var(--font-mono, monospace)', fontSize: 11, lineHeight: 1.65 }}>
                          {generatedCode.trim().split('\n').map((line, i) => (
                            <div key={i} style={{ display: 'grid', gridTemplateColumns: '2ch 1fr', gap: 10 }}>
                              <span style={{ color: 'hsl(219,11%,70%)', textAlign: 'right', userSelect: 'none' }}>{i + 1}</span>
                              <code style={{ color: 'hsl(219,46%,10%)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{line || ' '}</code>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* CTA */}
                    <button
                      onClick={handleNextLevel}
                      style={{
                        width: '100%',
                        background: 'hsl(125,32%,42%)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 10,
                        padding: '11px 0',
                        fontFamily: 'var(--font-display, Outfit, sans-serif)',
                        fontWeight: 700,
                        fontSize: 15,
                        cursor: 'pointer',
                        boxShadow: '0 2px 0 0 rgba(14,22,38,0.18), inset 0 -2px 0 rgba(0,0,0,0.15)',
                        transition: 'opacity 0.15s, transform 0.15s',
                        letterSpacing: 0,
                      }}
                      onMouseOver={e => (e.currentTarget.style.opacity = '0.92')}
                      onMouseOut={e => (e.currentTarget.style.opacity = '1')}
                    >
                      {levelIdx + 1 < levels.length ? 'Próximo nível →' : '🏆 Ver resultados'}
                    </button>
                  </div>
                </div>
              )}

              {/* ── FAIL ── */}
              {status === 'fail' && (
                <div
                  className="absolute inset-0 z-10 flex items-center justify-center p-6"
                  style={{ background: 'rgba(14,22,38,0.65)', backdropFilter: 'blur(2px)' }}
                >
                  <div style={{
                    background: '#ffffff',
                    borderRadius: 16,
                    border: '1px solid hsl(46 21% 87%)',
                    borderTop: '3px solid hsl(5,55%,45%)',
                    boxShadow: '0 2px 0 0 rgba(14,22,38,0.14), 0 24px 48px -16px rgba(14,22,38,0.4)',
                    padding: '28px 32px',
                    width: '100%',
                    maxWidth: 360,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                  }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'hsl(5 55% 45% / 0.1)', display: 'grid', placeItems: 'center' }}>
                      <FiXCircle style={{ width: 28, height: 28, color: 'hsl(5,55%,45%)' }} />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontFamily: 'var(--font-display, Outfit, sans-serif)', fontWeight: 700, fontSize: 18, color: 'hsl(219,46%,10%)', margin: 0 }}>
                        Caminho bloqueado!
                      </p>
                      <p style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: 11, color: 'hsl(219,11%,48%)', margin: '4px 0 0', letterSpacing: '0.05em' }}>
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
                        borderRadius: 10,
                        padding: '10px 0',
                        fontFamily: 'var(--font-display, Outfit, sans-serif)',
                        fontWeight: 700,
                        fontSize: 14,
                        cursor: 'pointer',
                        boxShadow: '0 2px 0 0 rgba(14,22,38,0.18), inset 0 -2px 0 rgba(0,0,0,0.15)',
                      }}
                    >
                      ↺ Tentar novamente
                    </button>
                  </div>
                </div>
              )}

              {/* ── COMPLETE ── */}
              {status === 'complete' && (
                <div
                  className="absolute inset-0 z-10 flex items-center justify-center p-6"
                  style={{ background: 'rgba(14,22,38,0.78)', backdropFilter: 'blur(3px)' }}
                >
                  <div style={{
                    background: '#ffffff',
                    borderRadius: 16,
                    border: '1px solid hsl(46 21% 87%)',
                    boxShadow: '0 2px 0 0 rgba(14,22,38,0.14), 0 32px 56px -16px rgba(14,22,38,0.5)',
                    padding: '36px 32px',
                    width: '100%',
                    maxWidth: 380,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 12,
                    textAlign: 'center',
                  }}>
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'hsl(45 90% 44% / 0.12)', display: 'grid', placeItems: 'center', marginBottom: 4 }}>
                      <FiAward style={{ width: 34, height: 34, color: 'hsl(45,90%,44%)' }} />
                    </div>
                    <p style={{ fontFamily: 'var(--font-display, Outfit, sans-serif)', fontWeight: 700, fontSize: 22, color: 'hsl(219,46%,10%)', margin: 0, lineHeight: 1.2 }}>
                      Jogo concluído!
                    </p>
                    <p style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: 12, color: 'hsl(219,11%,48%)', margin: 0, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      {levels.length} {levels.length === 1 ? 'nível' : 'níveis'} resolvidos
                    </p>
                    <Link
                      href={backUrl}
                      style={{
                        display: 'block',
                        width: '100%',
                        background: 'hsl(219,12%,12%)',
                        color: '#fff',
                        borderRadius: 10,
                        padding: '11px 0',
                        fontFamily: 'var(--font-display, Outfit, sans-serif)',
                        fontWeight: 700,
                        fontSize: 15,
                        textDecoration: 'none',
                        boxShadow: '0 2px 0 0 rgba(14,22,38,0.18), inset 0 -2px 0 rgba(0,0,0,0.15)',
                        marginTop: 8,
                        textAlign: 'center',
                      }}
                    >
                      ← Voltar ao jogo
                    </Link>
                  </div>
                </div>
              )}

              {/* Loading */}
              {(!imagesLoaded || !editorReady) && status === 'idle' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80">
                  <div className="w-7 h-7 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                  <p className="font-mono text-xs text-muted-foreground">carregando...</p>
                </div>
              )}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-3">
              <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">legenda:</span>
              <div className="flex items-center gap-1.5">
                <div style={{ width: 18, height: 18, backgroundImage: 'url(/tiles.png)', backgroundPosition: '-40px -40px', backgroundSize: '100px 80px', imageRendering: 'pixelated', borderRadius: 2 }} />
                <span className="font-mono text-[10px] text-muted-foreground">caminho <span className="text-primary/50">(1)</span></span>
              </div>
              <div className="flex items-center gap-1.5">
                <div
                  aria-hidden="true"
                  style={{
                    width: 20,
                    height: 22,
                    backgroundImage: 'url(/pegman.png)',
                    backgroundPosition: '0 0',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: 'auto 22px',
                    imageRendering: 'pixelated',
                  }}
                />
                <span className="font-mono text-[10px] text-muted-foreground">início <span className="text-primary/50">(2)</span></span>
              </div>
              <div className="flex items-center gap-1.5">
                {/* eslint-disable-next-line */}
                <img src="/marker.png" alt="" style={{ height: 18, width: 10, objectFit: 'contain', imageRendering: 'pixelated' }} />
                <span className="font-mono text-[10px] text-muted-foreground">fim <span className="text-primary/50">(3)</span></span>
              </div>
            </div>
          </div>

          {/* Blockly column */}
          <div className="flex flex-col flex-1 overflow-hidden">
            <div className="flex shrink-0 items-center gap-3 border-b border-border bg-surface px-4 py-2">
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-ink-3">// editor de blocos</span>
              {!editorReady && <span className="font-mono text-[10px] text-ink-3">inicializando...</span>}
              {editorReady && (
                <span className="ml-auto font-mono text-[10px] text-ink-3">
                  {interpreterError ? 'interpretador indisponível' : 'arraste blocos para programar o personagem'}
                </span>
              )}
            </div>
            {/* Blockly needs a positioned container with explicit dimensions */}
            <div className="relative flex-1">
              <div
                ref={editorRef}
                style={{ position: 'absolute', inset: 0 }}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
