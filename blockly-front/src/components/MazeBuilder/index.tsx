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
  levelsBackgroundColor,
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
      <main className="min-h-[calc(100vh-72px)] bg-background px-6 py-7 lg:px-9">
      <div className="flex flex-col gap-5 animate-fade-up">

        {/* Header */}
        <div>
          <p className="mb-1 font-mono text-xs uppercase tracking-[0.12em] text-ink-3">// editor de labirinto</p>
          <h1 className="font-display text-3xl font-semibold text-ink">Criar novo jogo</h1>
          <p className="mt-1 text-sm text-ink-3">Configure a imagem, desenhe os niveis e publique o desafio.</p>
        </div>

        {/* Main layout: canvas column + sidebar */}
        <div className="flex gap-6 items-start">

          {/* Left: level bar + canvas + legend */}
          <div className="flex flex-col gap-0 min-w-0">

            {/* Level controls — fused above canvas */}
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-t-xl border border-b-0 border-border bg-surface flex-wrap"
              style={{ width: dimensions.width }}
            >
              <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest shrink-0">
                níveis:
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {levels.map((_, i) => (
                  <button
                    key={i}
                    disabled={saving}
                    className={levelsBackgroundColor(currentLevel, i, saving, levelsError.indexes)}
                    onClick={() => { if (currentLevel !== i) { setCurrentLevel(i); refreshMain() } }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 ml-1">
                <button
                  disabled={saving}
                  onClick={() => addLevel('new')}
                  title="Novo nível em branco"
                  className="w-6 h-6 rounded border border-border text-ink-3 hover:text-blockly-motion hover:border-blockly-motion transition-colors text-xs disabled:opacity-40"
                >+</button>
                <button
                  disabled={saving}
                  onClick={() => addLevel('copy')}
                  title="Copiar último nível"
                  className="w-6 h-6 flex items-center justify-center rounded border border-border text-ink-3 hover:text-blockly-motion hover:border-blockly-motion transition-colors text-[10px] disabled:opacity-40"
                ><FaRegCopy /></button>
                <button
                  disabled={saving}
                  onClick={() => levels.length > 1 ? setShowRemoveLevel(true) : null}
                  title="Remover último nível"
                  className="w-6 h-6 rounded border border-border text-ink-3 hover:text-blockly-danger hover:border-blockly-danger transition-colors text-xs disabled:opacity-40"
                >−</button>
              </div>
            </div>

            {/* Canvas */}
            <div
              className="relative border border-border overflow-hidden bg-surface"
              style={{ width: dimensions.width, height: dimensions.height }}
            >
              <canvas
                ref={bgCanvas}
                width={dimensions.width}
                height={dimensions.height}
                className="absolute inset-0"
                style={{ imageRendering: 'pixelated' }}
              />
              <canvas
                ref={mainCanvas}
                width={dimensions.width}
                height={dimensions.height}
                className="relative cursor-crosshair block"
                style={{
                  imageRendering: 'pixelated',
                  background: bgImage.url ? 'transparent' : 'hsl(var(--surface-2))',
                }}
              />
              {!bgImage.url && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none gap-2">
                  <BiImageAdd className="text-3xl text-muted-foreground/30" />
                  <p className="font-mono text-xs text-muted-foreground/40">
                    adicione uma imagem de fundo para começar
                  </p>
                </div>
              )}
            </div>

            {/* Legend — fused below canvas */}
            <div
              className="flex items-center gap-5 px-3 py-2.5 rounded-b-xl border border-t border-border bg-surface"
              style={{ width: dimensions.width }}
            >
              <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest shrink-0">
                legenda:
              </span>

              {/* 0 — vazio: tile de fundo (sem caminho) */}
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded border border-dashed border-muted-foreground/30 bg-muted/20" />
                <span className="font-mono text-[10px] text-muted-foreground">
                  vazio <span className="text-primary/50">(0)</span>
                </span>
              </div>

              {/* 1 — caminho: tile [2,2] do sprite sheet via background-image */}
              <div className="flex items-center gap-1.5">
                <div
                  style={{
                    width: 20,
                    height: 20,
                    backgroundImage: `url(${tilesSrc})`,
                    backgroundPosition: '-40px -40px',
                    backgroundSize: '100px 80px',
                    imageRendering: 'pixelated',
                    borderRadius: 2,
                    border: '1px solid rgba(255,255,255,0.1)',
                    flexShrink: 0,
                  }}
                />
                <span className="font-mono text-[10px] text-muted-foreground">
                  caminho <span className="text-primary/50">(1)</span>
                </span>
              </div>

              {/* 2 — início: primeiro frame do sprite sheet do pegman */}
              <div className="flex items-center gap-1.5">
                <div
                  style={{
                    width: 20,
                    height: 20,
                    overflow: 'hidden',
                    backgroundImage: `url(${pegmanSrc})`,
                    backgroundPosition: '0 center',
                    backgroundSize: 'auto 20px',
                    backgroundRepeat: 'no-repeat',
                    imageRendering: 'pixelated',
                    flexShrink: 0,
                  }}
                />
                <span className="font-mono text-[10px] text-muted-foreground">
                  início <span className="text-primary/50">(2)</span>
                </span>
              </div>

              {/* 3 — fim: marker.png real */}
              <div className="flex items-center gap-1.5">
                {/* eslint-disable-next-line */}
                <img
                  src={markerSrc}
                  alt="fim"
                  width={12}
                  height={20}
                  style={{ imageRendering: 'pixelated', display: 'block', flexShrink: 0 }}
                />
                <span className="font-mono text-[10px] text-muted-foreground">
                  fim <span className="text-primary/50">(3)</span>
                </span>
              </div>
              <span className="ml-auto font-mono text-[10px] text-muted-foreground/40 shrink-0">
                🖱 btn esq avança · btn dir volta
              </span>
            </div>
          </div>

          {/* Sidebar */}
            <div className="flex flex-col gap-3 w-64 shrink-0">
            {/* Nome */}
            <div className="panel space-y-2">
              <label className="font-mono text-[10px] text-muted-foreground tracking-widest uppercase">
                nome do jogo
              </label>
              <input
                disabled={saving}
                type="text"
                maxLength={24}
                placeholder="meu labirinto"
                className="input-field text-sm"
                onChange={(e) => { setGameName(e.target.value); setNameError(undefined) }}
              />
              {nameError === 'notFound' && <p className="font-mono text-xs text-destructive">nome obrigatório</p>}
              {nameError === 'startSpace' && <p className="font-mono text-xs text-destructive">não pode iniciar com espaço</p>}
            </div>

            {/* Imagem */}
            <div className="panel space-y-2">
              <label className="font-mono text-[10px] text-muted-foreground tracking-widest uppercase">
                imagem de fundo
              </label>
              {!saving ? (
                <label
                  htmlFor="bgFile"
                  className="flex items-center gap-2 rounded border border-dashed border-border px-3 py-2 text-sm text-ink-3 cursor-pointer hover:border-blockly-motion hover:text-blockly-motion transition-all"
                >
                  <BiImageAdd className="text-base shrink-0" />
                  <span className="truncate text-xs">{bgImage.name || 'escolher arquivo'}</span>
                </label>
              ) : (
                <div className="flex items-center gap-2 rounded border border-dashed border-border px-3 py-2 text-sm text-muted-foreground/50">
                  <BiImageAdd className="text-base shrink-0" />
                  <span className="truncate text-xs">{bgImage.name || 'escolher arquivo'}</span>
                </div>
              )}
              <input disabled={saving} type="file" id="bgFile" accept="image/*" className="hidden" onChange={initCanvas} />
              {fileError === 'notFound' && <p className="font-mono text-xs text-destructive">imagem obrigatória</p>}
              {fileError === 'format' && <p className="font-mono text-xs text-destructive">formato inválido</p>}
            </div>

            {/* Divider */}
            <div className="h-px bg-border/50 mx-1" />

            {/* Actions */}
            <button
              disabled={saving}
              onClick={clickSave}
              className="w-full rounded-lg bg-blockly-loops py-3 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5 disabled:opacity-40"
            >
              {saving ? <span className="font-mono text-xs">salvando...</span> : '▣ Salvar jogo'}
            </button>
            <button
              disabled={saving}
              onClick={() => setShowInstructions(true)}
              className="w-full py-2 rounded-lg border border-border text-xs text-ink-3 hover:text-ink hover:border-blockly-motion transition-colors disabled:opacity-40"
            >
              ? Ajuda
            </button>
          </div>
        </div>
      </div>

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
