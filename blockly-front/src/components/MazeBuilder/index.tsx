'use client'

import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react'
import { BiImageAdd } from 'react-icons/bi'
import { FaRegCopy } from 'react-icons/fa'
import {
  dataURLToBlob,
  dimensions,
  imageFileVerification,
  levelCheck,
  levelHeight,
  levelWidth,
  markerSrc,
  pegmanSrc,
  shapes,
  squareSize,
  tilesSrc,
} from '@/utils/mazeBuilderUtilities'
import InstructionsModal from './InstructionsModal'
import RemoveLevelModal from './RemoveLevelModal'
import LevelsErrorModal from './LevelsErrorModal'

type Props = {
  insertMaze: (name: string, image: File, preview: File, levels: unknown[]) => void
  saving: boolean
  error: boolean
}

type FileError = 'notFound' | 'format' | undefined
type NameError = 'notFound' | 'startSpace' | undefined

export default function MazeBuilder({ insertMaze, saving, error }: Props) {
  const [levels, setLevels] = useState<number[][][]>([])
  const [currentLevel, setCurrentLevel] = useState(0)
  const [bgImage, setBgImage] = useState({ name: '', url: '' })
  const [gameName, setGameName] = useState('')
  const [nameError, setNameError] = useState<NameError>()
  const [fileError, setFileError] = useState<FileError>()
  const [showInstructions, setShowInstructions] = useState(false)
  const [showRemoveLevel, setShowRemoveLevel] = useState(false)
  const [levelsError, setLevelsError] = useState<{ open: boolean; indexes: number[] }>({ open: false, indexes: [] })

  const markerImg = useRef<HTMLImageElement>(null)
  const pegmanImg = useRef<HTMLImageElement>(null)
  const tilesImg = useRef<HTMLImageElement>(null)
  const bgCanvas = useRef<HTMLCanvasElement>(null)
  const mainCanvas = useRef<HTMLCanvasElement>(null)

  const bgCtx = () => bgCanvas.current?.getContext('2d')
  const mainCtx = () => mainCanvas.current?.getContext('2d')

  const drawTiles = useCallback((which: 'main' | 'bg') => {
    const ctx = which === 'main' ? mainCtx() : bgCtx()
    const matrix = levels[which === 'main' ? currentLevel : 0]
    if (!ctx || !matrix || !tilesImg.current || !pegmanImg.current || !markerImg.current) return

    const normalize = (x: number, y: number) => {
      if (x < 0 || x >= levelWidth || y < 0 || y >= levelHeight) return '0'
      return matrix[y][x] === 0 ? '0' : '1'
    }

    for (let x = 0; x < levelWidth; x++) {
      for (let y = 0; y < levelHeight; y++) {
        let shape = normalize(x, y) + normalize(x, y - 1) + normalize(x - 1, y) + normalize(x, y + 1) + normalize(x + 1, y)
        if (shape === '10000') shape = '11111'
        if (!shapes[shape as keyof typeof shapes]) {
          shape = shape === '00000' && Math.random() > 0.3 ? 'null0' : `null${Math.floor(1 + Math.random() * 4)}`
        }
        const [left, top] = shapes[shape as keyof typeof shapes]
        ctx.drawImage(tilesImg.current, left * squareSize, top * squareSize, squareSize, squareSize, x * squareSize, y * squareSize, squareSize, squareSize)
        if (matrix[y][x] === 2) ctx.drawImage(pegmanImg.current, 0, 0, 50, 50, x * squareSize + 1.5, y * squareSize - 8, 50, 50)
        if (matrix[y][x] === 3) ctx.drawImage(markerImg.current, 0, 0, 20, 34, x * squareSize + 15, y * squareSize - 8, 20, 34)
      }
    }
  }, [levels, currentLevel])

  const drawGrid = useCallback(() => {
    const ctx = mainCtx()
    if (!ctx) return
    ctx.translate(0.5, 0.5)
    ctx.lineWidth = 1
    ctx.strokeStyle = 'rgba(34,197,94,0.45)'
    ctx.beginPath()
    for (let i = squareSize; i <= dimensions.width; i += squareSize) { ctx.moveTo(i, 0); ctx.lineTo(i, dimensions.height) }
    for (let i = squareSize; i <= dimensions.height; i += squareSize) { ctx.moveTo(0, i); ctx.lineTo(dimensions.width, i) }
    ctx.stroke()
    ctx.translate(-0.5, -0.5)
  }, [])

  const refreshMain = useCallback(() => {
    mainCtx()?.clearRect(0, 0, dimensions.width, dimensions.height)
    drawGrid()
  }, [drawGrid])

  useEffect(() => { if (levels.length) drawTiles('main') }, [levels, drawTiles])

  useEffect(() => {
    const bg = bgCtx()
    const main = mainCtx()
    if (bg) bg.imageSmoothingEnabled = false
    if (main) main.imageSmoothingEnabled = false
    if (bgImage.url) {
      const img = new Image()
      img.src = bgImage.url
      img.onload = () => bg?.drawImage(img, 0, 0, dimensions.width, dimensions.height)
      drawGrid()
    }
    if (error) drawTiles('main')
  }, [error, bgImage, drawGrid, drawTiles])

  const makeMatrix = () => Array.from({ length: levelHeight }, () => Array(levelWidth).fill(0))

  const addLevel = (type: 'new' | 'copy') => {
    if (levels.length >= 10) return
    const newLevels = type === 'new'
      ? [...levels, makeMatrix()]
      : [...levels, JSON.parse(JSON.stringify(levels[levels.length - 1]))]
    setLevels(newLevels)
    setCurrentLevel(newLevels.length - 1)
    refreshMain()
  }

  const removeLevel = () => {
    if (levels.length <= 1) return
    const next = levels.slice(0, -1)
    setLevels(next)
    setCurrentLevel(next.length - 1)
    refreshMain()
  }

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!mainCanvas.current || mainCanvas.current !== e.target || !levels.length) return
      mainCanvas.current.oncontextmenu = () => false
      const newLevels = [...levels]
      const matrix = [...levels[currentLevel].map((r) => [...r])]
      const rect = mainCanvas.current.getBoundingClientRect()
      const x = Math.floor((e.clientX - rect.left) / 50)
      const y = Math.floor((e.clientY - rect.top) / 50)
      if (e.button === 2) { matrix[y][x] = matrix[y][x] - 1; if (matrix[y][x] < 0) matrix[y][x] = 3 }
      else { matrix[y][x] = matrix[y][x] + 1; if (matrix[y][x] > 3) matrix[y][x] = 0 }
      newLevels[currentLevel] = matrix
      setLevels(newLevels)
      refreshMain()
    }
    window.addEventListener('mouseup', handler)
    return () => window.removeEventListener('mouseup', handler)
  }, [currentLevel, levels, refreshMain])

  const initCanvas = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(undefined)
    const file = e.target.files?.[0]
    if (!file) return
    if (!imageFileVerification(file.type)) { setFileError('format'); return }
    setBgImage({ name: file.name, url: URL.createObjectURL(file) })
    if (levels.length === 0) { setLevels([makeMatrix()]); setCurrentLevel(0) }
    else { setLevels([makeMatrix()]); setCurrentLevel(0); refreshMain() }
  }

  const clickSave = () => {
    const errors = levelCheck([...levels])
    let ok = true
    if (errors.length > 0) { setLevelsError({ open: true, indexes: errors }); ok = false }
    if (!gameName || gameName[0] === ' ') { setNameError(gameName?.[0] === ' ' ? 'startSpace' : 'notFound'); ok = false }
    if (!bgImage.url) { setFileError('notFound'); ok = false }
    if (!ok) return
    const bg = bgCanvas.current
    const main = mainCanvas.current
    if (!bg || !main) return

    // image: background only (no grid)
    const imageFile = new File([dataURLToBlob(bg.toDataURL())], bgImage.name)

    // preview: background + level[0] tiles + grid (composited)
    const comp = document.createElement('canvas')
    comp.width = dimensions.width
    comp.height = dimensions.height
    const ctx = comp.getContext('2d')!
    ctx.drawImage(bg, 0, 0)

    // Draw level[0] tiles
    const lvl = levels[0]
    if (lvl && tilesImg.current) {
      const norm = (x: number, y: number) => {
        if (x < 0 || x >= levelWidth || y < 0 || y >= levelHeight) return '0'
        return lvl[y][x] === 0 ? '0' : '1'
      }
      for (let x = 0; x < levelWidth; x++) {
        for (let y = 0; y < levelHeight; y++) {
          if (lvl[y][x] === 0) continue
          let shape = `${norm(x,y)}${norm(x,y-1)}${norm(x-1,y)}${norm(x,y+1)}${norm(x+1,y)}`
          if (shape === '10000') shape = '11111'
          if (!shapes[shape as keyof typeof shapes]) shape = 'null0'
          const [left, top] = shapes[shape as keyof typeof shapes]
          ctx.drawImage(tilesImg.current, left * squareSize, top * squareSize, squareSize, squareSize, x * squareSize, y * squareSize, squareSize, squareSize)
        }
      }
    }

    // Draw pegman (start) and marker (finish) — no grid
    if (lvl) {
      for (let x = 0; x < levelWidth; x++) {
        for (let y = 0; y < levelHeight; y++) {
          if (lvl[y][x] === 2 && pegmanImg.current) {
            ctx.drawImage(pegmanImg.current, 0, 0, 50, 50, x * squareSize + 1.5, y * squareSize - 8, 50, 50)
          }
          if (lvl[y][x] === 3 && markerImg.current) {
            ctx.drawImage(markerImg.current, 0, 0, 20, 34, x * squareSize + 15, y * squareSize - 8, 20, 34)
          }
        }
      }
    }

    const previewFile = new File([dataURLToBlob(comp.toDataURL())], `preview_${bgImage.name}`)
    insertMaze(gameName, imageFile, previewFile, levels)
  }

  useEffect(() => { setLevelsError({ open: false, indexes: levelCheck([...levels]) }) }, [levels])

  return (
    <>
      <main className="min-h-[calc(100vh-72px)] bg-background px-6 py-6 lg:px-9">
        <div className="flex flex-col items-center gap-5 animate-fade-up">

          {/* Page header */}
          <div className="w-fit self-start">
            <p className="mb-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/35">// editor de labirinto</p>
            <h1 className="font-display text-3xl font-semibold text-ink">Criar novo jogo</h1>
            <p className="mt-1 text-sm text-ink/45">Configure a imagem, desenhe os níveis e publique o desafio.</p>
          </div>

          {/* Editor card */}
          <div className="w-fit overflow-hidden rounded-2xl border border-border shadow-[0_1px_0_0_hsl(var(--border)),0_12px_40px_-8px_hsl(var(--ink)/0.10)]">
          <div className="flex items-stretch">

          {/* ── Canvas column ── */}
          <div className="flex flex-col min-w-0">

            {/* Level bar */}
            <div
              className="flex items-center gap-2 px-3 py-2 border-b border-border bg-surface flex-wrap"
              style={{ width: dimensions.width }}
            >
              <span className="font-mono text-[9px] text-ink/30 uppercase tracking-[0.16em] shrink-0">níveis</span>

              <div className="flex items-center gap-1 flex-wrap">
                {levels.map((_, i) => {
                  const isActive = currentLevel === i && !saving
                  const isError = levelsError.indexes.includes(i + 1)
                  return (
                    <button
                      key={i}
                      disabled={saving}
                      onClick={() => { if (currentLevel !== i) { setCurrentLevel(i); refreshMain() } }}
                      className={`h-6 min-w-[24px] px-2 rounded-md font-mono text-[11px] font-semibold transition-all disabled:opacity-40 ${
                        isActive
                          ? 'bg-ink text-white shadow-[0_1px_0_rgb(0_0_0_/_0.2)]'
                          : isError
                          ? 'bg-blockly-danger/12 text-blockly-danger border border-blockly-danger/25'
                          : 'text-ink-3 hover:bg-surface-2 hover:text-ink'
                      }`}
                    >
                      {i + 1}
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center gap-1 ml-auto">
                <LevelBtn disabled={saving} onClick={() => addLevel('new')} title="Novo nível em branco" color="motion">+</LevelBtn>
                <LevelBtn disabled={saving} onClick={() => addLevel('copy')} title="Duplicar último nível" color="motion"><FaRegCopy size={9} /></LevelBtn>
                <LevelBtn disabled={saving} onClick={() => levels.length > 1 ? setShowRemoveLevel(true) : null} title="Remover último nível" color="danger">−</LevelBtn>
              </div>
            </div>

            {/* Canvas */}
            <div
              className="relative border border-border overflow-hidden"
              style={{ width: dimensions.width, height: dimensions.height }}
            >
              <canvas ref={bgCanvas} width={dimensions.width} height={dimensions.height} className="absolute inset-0" style={{ imageRendering: 'pixelated' }} />
              <canvas ref={mainCanvas} width={dimensions.width} height={dimensions.height} className="relative cursor-crosshair block" style={{ imageRendering: 'pixelated' }} />
            </div>

            {/* Legend */}
            <div
              className="flex items-center gap-4 px-3 py-2 border-t border-border bg-surface"
              style={{ width: dimensions.width }}
            >
              <span className="font-mono text-[9px] text-ink/30 uppercase tracking-[0.16em] shrink-0">legenda</span>

              <LegendItem label="vazio">
                <div className="w-[18px] h-[18px] rounded-sm border border-dashed border-ink/20 bg-ink/4" />
              </LegendItem>

              <LegendItem label="início">
                <div style={{ width: 18, height: 18, overflow: 'hidden', backgroundImage: `url(${pegmanSrc})`, backgroundPosition: '0 center', backgroundSize: 'auto 18px', backgroundRepeat: 'no-repeat', imageRendering: 'pixelated', flexShrink: 0 }} />
              </LegendItem>

              <LegendItem label="caminho">
                <div style={{ width: 18, height: 18, backgroundImage: `url(${tilesSrc})`, backgroundPosition: '-40px -40px', backgroundSize: '100px 80px', imageRendering: 'pixelated', borderRadius: 2, flexShrink: 0 }} />
              </LegendItem>

              <LegendItem label="fim">
                {/* eslint-disable-next-line */}
                <img src={markerSrc} alt="fim" width={11} height={18} style={{ imageRendering: 'pixelated', display: 'block', flexShrink: 0 }} />
              </LegendItem>

              <span className="ml-auto font-mono text-[9px] text-ink/25 shrink-0">
                🖱 esq avança · dir volta
              </span>
            </div>
          </div>

          {/* ── Dark sidebar ── */}
          <div className="w-[260px] shrink-0 bg-ink border-l border-white/[0.07] flex flex-col">

            {/* Fields */}
            <div className="flex flex-col gap-4 px-5 py-5">

              {/* Nome */}
              <div className="space-y-1.5">
                <label className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">nome do jogo</label>
                <input
                  disabled={saving}
                  type="text"
                  maxLength={24}
                  placeholder="meu labirinto"
                  className="w-full rounded-lg bg-white/[0.07] border border-white/[0.1] px-3 py-2 text-sm text-white placeholder:text-white/25 outline-none focus:border-blockly-motion/50 transition disabled:opacity-40"
                  onChange={(e) => { setGameName(e.target.value); setNameError(undefined) }}
                />
                {nameError === 'notFound' && <p className="font-mono text-[10px] text-blockly-danger">nome obrigatório</p>}
                {nameError === 'startSpace' && <p className="font-mono text-[10px] text-blockly-danger">não pode iniciar com espaço</p>}
              </div>

              {/* Imagem */}
              <div className="space-y-1.5">
                <label className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">imagem de fundo</label>
                {!saving ? (
                  <label
                    htmlFor="bgFile"
                    className="flex items-center gap-2 rounded-lg border border-dashed border-white/[0.12] px-3 py-2 cursor-pointer hover:border-blockly-motion/50 hover:bg-white/[0.04] transition-all"
                  >
                    <BiImageAdd className="text-white/35 shrink-0" />
                    <span className="truncate font-mono text-[11px] text-white/40">{bgImage.name || 'escolher arquivo'}</span>
                  </label>
                ) : (
                  <div className="flex items-center gap-2 rounded-lg border border-dashed border-white/[0.08] px-3 py-2 opacity-40">
                    <BiImageAdd className="text-white/35 shrink-0" />
                    <span className="truncate font-mono text-[11px] text-white/40">{bgImage.name || 'escolher arquivo'}</span>
                  </div>
                )}
                <input disabled={saving} type="file" id="bgFile" accept="image/*" className="hidden" onChange={initCanvas} />
                {fileError === 'notFound' && <p className="font-mono text-[10px] text-blockly-danger">imagem obrigatória</p>}
                {fileError === 'format' && <p className="font-mono text-[10px] text-blockly-danger">formato inválido</p>}
              </div>

              {/* Level counter */}
              {levels.length > 0 && (
                <div className="rounded-xl bg-white/[0.05] border border-white/[0.07] px-4 py-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25 mb-1">níveis criados</p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-semibold text-white">{levels.length}</span>
                    <span className="font-mono text-[10px] text-white/30">de 10</span>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="mt-auto flex flex-col gap-2 border-t border-white/[0.07] px-5 py-4">
              <button
                disabled={saving}
                onClick={clickSave}
                className="w-full rounded-xl bg-blockly-loops py-3 text-sm font-semibold text-white shadow-[0_2px_0_rgb(0_0_0_/_0.25),inset_0_-2px_0_rgb(0_0_0_/_0.18)] transition hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-40"
              >
                {saving
                  ? <span className="font-mono text-xs tracking-wide">salvando...</span>
                  : <span className="flex items-center justify-center gap-2">▣ Salvar jogo</span>
                }
              </button>
              <button
                disabled={saving}
                onClick={() => setShowInstructions(true)}
                className="w-full rounded-xl border border-white/[0.12] py-2 text-xs text-white/35 hover:text-white/65 hover:border-white/25 transition disabled:opacity-40"
              >
                ? Ajuda
              </button>
            </div>
          </div>
          </div>{/* flex items-stretch */}
          </div>{/* card */}
        </div>{/* flex flex-col gap-5 */}

        {/* Hidden images */}
        <img ref={tilesImg} src={tilesSrc} alt="" className="hidden" />
        <img ref={pegmanImg} src={pegmanSrc} alt="" className="hidden" />
        <img ref={markerImg} src={markerSrc} alt="" className="hidden" />

        {showInstructions && <InstructionsModal onClose={() => setShowInstructions(false)} />}
        {showRemoveLevel && <RemoveLevelModal onClose={() => setShowRemoveLevel(false)} onConfirm={() => { removeLevel(); setShowRemoveLevel(false) }} />}
        {levelsError.open && (
          <LevelsErrorModal
            indexes={levelsError.indexes}
            onClose={() => setLevelsError({ open: false, indexes: levelsError.indexes })}
            onGoTo={(i) => { setCurrentLevel(i - 1); refreshMain(); setLevelsError({ open: false, indexes: levelsError.indexes }) }}
          />
        )}
      </main>
    </>
  )
}

function LevelBtn({
  children,
  onClick,
  disabled,
  title,
  color,
}: {
  children: React.ReactNode
  onClick: () => void
  disabled: boolean
  title: string
  color: 'motion' | 'danger'
}) {
  const hover = color === 'danger'
    ? 'hover:text-blockly-danger hover:border-blockly-danger/50'
    : 'hover:text-blockly-motion hover:border-blockly-motion/50'
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      title={title}
      className={`flex h-6 w-6 items-center justify-center rounded-md border border-border text-ink-3 transition-colors text-xs disabled:opacity-40 ${hover}`}
    >
      {children}
    </button>
  )
}

function LegendItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      {children}
      <span className="font-mono text-[9px] text-ink/40">{label}</span>
    </div>
  )
}
