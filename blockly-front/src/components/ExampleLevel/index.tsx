'use client'

import {
  defineMazeTheme,
  injectBlocklyDarkCss,
  registerMazeBlocks,
  removeBlocklyDarkCss,
} from '@/components/MazeGame/maze-blocks'
import {
  drawBoard,
  drawPieces,
  FG_PAD,
  type Level,
  loadImg,
  SQ,
  tileShape,
} from '@/components/MazeGame/maze-canvas'
import { type LogEntry, runMazeBlocks } from '@/components/MazeGame/maze-run'
import { getStartDir } from '@/utils/maze-solver'
import { useEffect, useRef, useState } from 'react'

// 0 = parede, 1 = caminho, 2 = início, 3 = chegada
const LEVEL: Level = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [0, 2, 1, 1, 0, 0, 0, 0],
  [0, 0, 0, 1, 0, 0, 0, 0],
  [0, 0, 0, 1, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 1, 0, 0],
  [0, 0, 0, 0, 0, 1, 3, 0],
  [0, 0, 0, 0, 0, 0, 0, 0],
]
const ROWS = LEVEL.length
const COLS = LEVEL[0].length
const W = COLS * SQ
const H = ROWS * SQ

const find = (value: number) => {
  const y = LEVEL.findIndex((row) => row.includes(value))
  return { x: LEVEL[y].indexOf(value), y }
}
const START = find(2)
const FINISH = find(3)
const START_DIR = getStartDir(LEVEL, START)
const SHAPES = LEVEL.map((row, y) =>
  row.map((_, x) => tileShape(LEVEL, x, y, (x * 17 + y * 31) % 5)),
)

// A solução de exemplo: anda enquanto há caminho à frente; se não há, vira
// para onde houver caminho
const SOLUTION = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'maze_forever',
        x: 16,
        y: 16,
        inputs: {
          DO: {
            block: {
              type: 'maze_ifelse',
              fields: { DIR: 'F' },
              inputs: {
                DO: { block: { type: 'maze_move' } },
                ELSE: {
                  block: {
                    type: 'maze_ifelse',
                    fields: { DIR: 'R' },
                    inputs: {
                      DO: {
                        block: { type: 'maze_turn', fields: { DIR: 'R' } },
                      },
                      ELSE: {
                        block: { type: 'maze_turn', fields: { DIR: 'L' } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    ],
  },
}

// Escala máxima dos blocos (a do jogo no desktop é 1) e a folga em volta
const MAX_SCALE = 0.95
const FIT_PAD = 12

// Os tempos da página de jogar em 1×
const DELAY = 420
const CHECK_DELAY = 200
const SCAN_DELAY = 190
// Pausas da demo: antes de começar e na chegada, antes de recomeçar
const START_DELAY = 900
const FINISH_DELAY = 1800

type Images = {
  tiles: HTMLImageElement
  pegman: HTMLImageElement
  marker: HTMLImageElement
  bg: HTMLImageElement | null
}

/**
 * O jogo de verdade, rodando sozinho: o mesmo labirinto, o mesmo Blockly
 * (somente leitura) e a mesma animação da página de jogar, com o bloco em
 * execução destacado. Repete enquanto está na tela; com movimento reduzido,
 * fica parado no início.
 */
export function ExampleLevel() {
  const figureRef = useRef<HTMLElement>(null)
  const bgRef = useRef<HTMLCanvasElement>(null)
  const fgRef = useRef<HTMLCanvasElement>(null)
  const editorRef = useRef<HTMLDivElement>(null)
  const [images, setImages] = useState<Images | null>(null)
  const [workspace, setWorkspace] = useState<any>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let ignore = false
    Promise.all([
      loadImg('/tiles.png'),
      loadImg('/game/maze/pegman.png'),
      loadImg('/marker.png'),
      loadImg('/about-maze-bg.png').catch(() => null),
    ]).then(([tiles, pegman, marker, bg]) => {
      if (!ignore) setImages({ tiles, pegman, marker, bg })
    })
    return () => {
      ignore = true
    }
  }, [])

  // Labirinto e personagem no início, assim que as imagens chegam
  useEffect(() => {
    if (!images) return
    const bg = bgRef.current?.getContext('2d')
    const fg = fgRef.current?.getContext('2d')
    if (!bg || !fg) return
    drawBoard(bg, { level: LEVEL, shapes: SHAPES, ...images })
    drawPieces(fg, {
      W,
      H,
      finish: FINISH,
      pegman: images.pegman,
      marker: images.marker,
      x: START.x,
      y: START.y,
      dir: START_DIR,
    })
  }, [images])

  // Blockly com os blocos do jogo, sem toolbox e sem edição
  useEffect(() => {
    let disposed = false
    let observer: ResizeObserver | null = null
    let ws: any = null
    ;(async () => {
      const [BlocklyMod, { javascriptGenerator }] = await Promise.all([
        import('blockly'),
        import('blockly/javascript'),
      ])
      if (disposed || !editorRef.current) return
      const B: any = BlocklyMod.default ?? BlocklyMod
      registerMazeBlocks(B, javascriptGenerator)
      injectBlocklyDarkCss()
      ws = B.inject(editorRef.current, {
        readOnly: true,
        theme: defineMazeTheme(B),
        media: '/blockly-media/',
        scrollbars: false,
        trashcan: false,
        move: { scrollbars: false, drag: false, wheel: false },
        zoom: { startScale: 0.9, controls: false, wheel: false },
      })
      B.serialization.workspaces.load(SOLUTION, ws)

      // Sem arrastar, o Blockly não centraliza nem ajusta o zoom sozinho
      // (scrollCenter e zoomToFit exigem um espaço móvel): a escala cabe a
      // pilha na caixa, até a do jogo no desktop, e o translate a centraliza
      const editor = editorRef.current
      const fit = () => {
        B.svgResize(ws)
        ws.setScale(1)
        const box = ws.getBlocksBoundingBox()
        const width = box.right - box.left
        const height = box.bottom - box.top
        const scale = Math.min(
          MAX_SCALE,
          (editor.clientWidth - FIT_PAD * 2) / width,
          (editor.clientHeight - FIT_PAD * 2) / height,
        )
        ws.setScale(scale)
        ws.translate(
          (editor.clientWidth - width * scale) / 2 - box.left * scale,
          (editor.clientHeight - height * scale) / 2 - box.top * scale,
        )
      }
      fit()
      observer = new ResizeObserver(fit)
      observer.observe(editor)
      setWorkspace(ws)
    })()
    return () => {
      disposed = true
      observer?.disconnect()
      if (ws) {
        ws.dispose()
        removeBlocklyDarkCss()
      }
    }
  }, [])

  useEffect(() => {
    const el = figureRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.3 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // A execução, com o interpretador e os tempos da página de jogar
  useEffect(() => {
    if (!images || !workspace || !visible) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const fg = fgRef.current?.getContext('2d')
    if (!fg) return

    const state = { x: START.x, y: START.y, d: START_DIR }
    const log: LogEntry[] = []
    runMazeBlocks(workspace, {
      state,
      log,
      ticks: 10_000,
      finish: FINISH,
      pathAt: (x, y) => (LEVEL[y]?.[x] ?? 0) !== 0,
    })

    const timers: ReturnType<typeof setTimeout>[] = []
    const wait = (ms: number, fn: () => void) => {
      timers.push(setTimeout(fn, ms))
    }
    let cur = { x: START.x, y: START.y, d: START_DIR }
    const draw = (showScan = false) =>
      drawPieces(fg, {
        W,
        H,
        finish: FINISH,
        pegman: images.pegman,
        marker: images.marker,
        x: cur.x,
        y: cur.y,
        dir: cur.d,
        showScan,
      })

    const restart = () => {
      workspace.highlightBlock(null)
      cur = { x: START.x, y: START.y, d: START_DIR }
      draw()
      wait(START_DELAY, () => step(0))
    }

    const step = (i: number) => {
      const entry = log[i]
      if (!entry) {
        // Chegou: o destaque sai, uma pausa no fim e tudo recomeça
        workspace.highlightBlock(null)
        wait(FINISH_DELAY, restart)
        return
      }
      if (entry.t !== 'done' && entry.t !== 'fail') {
        workspace.highlightBlock(entry.id)
      }
      if (entry.t === 'move') {
        draw(true)
        wait(SCAN_DELAY, () => {
          cur = { x: entry.x, y: entry.y, d: entry.d }
          draw()
        })
      } else if (entry.t === 'turn') {
        cur = { ...cur, d: entry.d }
        draw()
      }
      wait(entry.t === 'check' ? CHECK_DELAY : DELAY, () => step(i + 1))
    }

    restart()
    return () => {
      timers.forEach(clearTimeout)
      workspace.highlightBlock(null)
    }
  }, [images, workspace, visible])

  return (
    <figure
      ref={figureRef}
      className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
    >
      <figcaption className="mb-4 font-mono text-xs text-white/60">
        // um nível e uma solução
      </figcaption>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
        {/* Mesma montagem da página de jogar: o fundo e, por cima, a camada
            do personagem, mais alta (FG_PAD) para o sprite da 1ª linha */}
        <div
          className="relative w-full max-w-[400px] shrink-0 lg:w-[400px]"
          style={{ aspectRatio: `${W} / ${H}` }}
          aria-hidden
        >
          <canvas
            ref={bgRef}
            width={W}
            height={H}
            className="absolute inset-0 block h-full w-full rounded-[6px] [image-rendering:auto] lg:[image-rendering:pixelated]"
          />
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
        </div>
        <div
          ref={editorRef}
          aria-label="Blocos da solução: repetir até chegar; se há caminho à frente, mover para frente; senão, se há caminho à direita, virar à direita; senão, virar à esquerda."
          role="img"
          className="h-[260px] w-full max-w-[400px] shrink-0 overflow-hidden rounded-[6px] lg:h-auto lg:w-[300px] lg:max-w-none [&_.blocklyMainBackground]:[stroke:none]"
        />
      </div>
    </figure>
  )
}
