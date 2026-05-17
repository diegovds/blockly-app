'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Script from 'next/script'
import Link from 'next/link'
import { FiPlay, FiRotateCcw, FiArrowLeft, FiCheckCircle, FiXCircle, FiAward } from 'react-icons/fi'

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
  const [editorReady, setEditorReady] = useState(false)   // Blockly + workspace init done
  const [interpreterReady, setInterpreterReady] = useState(false)
  const [interpreterError, setInterpreterError] = useState(false)
  const [imagesLoaded, setImagesLoaded] = useState(false)
  const [generatedCode, setGeneratedCode] = useState('')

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

    // Dark fill prevents transparent-canvas white bleed-through
    ctx.fillStyle = 'hsl(120,35%,4%)'
    ctx.fillRect(0, 0, W, H)

    // Background image at full opacity
    if (bg) ctx.drawImage(bg, 0, 0, W, H)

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
    if (pImg) {
      ctx.drawImage(pImg, 0, 0, PEGMAN_FRAME_W, PEGMAN_FRAME_H, px * SQ + 1, py * SQ - 7, PEGMAN_FRAME_W, PEGMAN_FRAME_H)
    }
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

    // Animate log
    const DELAY = 220
    let curX = startPos.x, curY = startPos.y, curD = startDir

    log.forEach((entry, i) => {
      timers.current.push(setTimeout(() => {
        if (entry.t === 'move') { curX = entry.x; curY = entry.y; curD = entry.d; drawFg(curX, curY, curD) }
        else if (entry.t === 'turn') { curD = entry.d; drawFg(curX, curY, curD) }
        else if (entry.t === 'fail') { setTimeout(() => setStatus('fail'), 200) }
        else if (entry.t === 'done') { setTimeout(() => setStatus('success'), 200) }
      }, i * DELAY))
    })

    if (outcome === 'fail' && !log.find(e => e.t === 'fail' || e.t === 'done')) {
      timers.current.push(setTimeout(() => setStatus('fail'), log.length * DELAY + 300))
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
              disabled={busy}
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/65 transition-all hover:border-white/35 hover:text-white disabled:opacity-40"
            >
              <FiRotateCcw className="w-3 h-3" /> Resetar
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
              {status === 'success' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 rounded-sm p-5">
                  <FiCheckCircle className="w-12 h-12 text-primary" style={{ filter: 'drop-shadow(0 0 16px hsl(142 76% 42% / 0.8))' }} />
                  <p className="font-display font-bold text-xl text-primary text-glow text-center">
                    {levelIdx + 1 < levels.length ? `Nível ${levelIdx + 1} concluído!` : 'Todos os níveis completos!'}
                  </p>
                  {generatedCode && (
                    <div className="w-full max-w-[min(92%,460px)] overflow-hidden rounded border border-primary/35 bg-background/95 text-left shadow-[0_0_24px_hsl(142_76%_42%_/_0.16)]">
                      <div className="flex items-center justify-between border-b border-primary/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest">
                        <span className="text-primary">JavaScript gerado</span>
                        <span className="text-muted-foreground">{generatedCode.split('\n').length} linhas</span>
                      </div>
                      <div className="max-h-36 overflow-auto p-3 font-mono text-[11px] leading-relaxed">
                        {generatedCode.split('\n').map((line, index) => (
                          <div key={`${index}-${line}`} className="grid grid-cols-[2ch_1fr] gap-3">
                            <span className="select-none text-right text-primary/45">{index + 1}</span>
                            <code className="whitespace-pre-wrap break-words text-foreground">{line || ' '}</code>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <button onClick={handleNextLevel} className="glow-btn rounded border border-primary/60 bg-primary/15 px-6 py-2 font-semibold text-primary hover:bg-primary/25 transition-all">
                    {levelIdx + 1 < levels.length ? 'Próximo nível →' : '🏆 Voltar'}
                  </button>
                </div>
              )}

              {status === 'fail' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/80 rounded-sm">
                  <FiXCircle className="w-12 h-12 text-destructive" style={{ filter: 'drop-shadow(0 0 16px hsl(0 72% 51% / 0.7))' }} />
                  <p className="font-display font-bold text-xl text-destructive">Caminho bloqueado!</p>
                  <button onClick={handleReset} className="rounded border border-destructive/50 bg-destructive/10 px-6 py-2 font-semibold text-destructive hover:bg-destructive/20 transition-all">
                    ↺ Tentar novamente
                  </button>
                </div>
              )}

              {status === 'complete' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/85 rounded-sm">
                  <FiAward className="w-16 h-16 text-primary text-glow" />
                  <p className="font-display font-bold text-2xl text-primary text-glow">Jogo concluído!</p>
                  <p className="font-mono text-sm text-muted-foreground">Todos os {levels.length} níveis completos</p>
                  <Link href={backUrl} className="glow-btn mt-2 rounded border border-primary/60 bg-primary/15 px-8 py-2.5 font-semibold text-primary hover:bg-primary/25 transition-all">
                    ← Voltar ao jogo
                  </Link>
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
