'use client'

import { useAutoAnimate } from '@formkit/auto-animate/react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react'
import { BiImageAdd } from 'react-icons/bi'
import { FaRegCopy } from 'react-icons/fa'
import { Button } from '@/components/ui/button'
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
  insertMaze: (name: string, image: File, levels: unknown[]) => void
  saving: boolean
  error: boolean
}

type FileError = 'notFound' | 'format' | undefined
type NameError = 'notFound' | 'startSpace' | undefined

export default function MazeBuilder({ insertMaze, saving, error }: Props) {
  const [animParent] = useAutoAnimate({ duration: 300 })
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
    ctx.strokeStyle = '#f00'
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
    const newLevels = type === 'new' ? [...levels, makeMatrix()] : [...levels, JSON.parse(JSON.stringify(levels[levels.length - 1]))]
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
    if (!bg) return
    const dataUrl = bg.toDataURL()
    const blob = dataURLToBlob(dataUrl)
    const imageFile = new File([blob], bgImage.name)
    insertMaze(gameName, imageFile, levels)
  }

  useEffect(() => { setLevelsError({ open: false, indexes: levelCheck([...levels]) }) }, [levels])

  return (
    <>
      <motion.div className="flex flex-col gap-4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap" ref={animParent}>
            <span className="text-sm font-medium">{levels.length === 1 ? 'Nível' : 'Níveis'}:</span>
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
            <Button size="sm" variant="outline" disabled={saving} onClick={() => addLevel('new')} title="Novo nível">+</Button>
            <Button size="sm" variant="outline" disabled={saving} onClick={() => addLevel('copy')} title="Copiar último nível"><FaRegCopy /></Button>
            <Button size="sm" variant="outline" disabled={saving} onClick={() => levels.length === 1 ? null : setShowRemoveLevel(true)} title="Remover último nível">−</Button>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={saving} onClick={() => setShowInstructions(true)}>Ajuda</Button>
            <Button size="sm" disabled={saving} onClick={clickSave}>{saving ? 'Aguarde...' : 'Salvar'}</Button>
          </div>
        </div>

        {/* Editor */}
        <div className="flex gap-6">
          <div className="relative">
            <canvas ref={bgCanvas} width={dimensions.width} height={dimensions.height} className="absolute inset-0" style={{ imageRendering: 'pixelated' }} />
            <canvas ref={mainCanvas} width={dimensions.width} height={dimensions.height} className="relative border rounded-md cursor-crosshair" style={{ imageRendering: 'pixelated', display: bgImage.url ? 'block' : 'block', background: bgImage.url ? 'transparent' : '#e5e7eb' }} />
          </div>

          <div className="flex flex-col gap-4 min-w-[200px]">
            <div className="space-y-1">
              <label className="text-sm font-medium">Nome do jogo</label>
              <input
                disabled={saving}
                type="text"
                maxLength={24}
                placeholder="Nome do jogo"
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                onChange={(e) => { setGameName(e.target.value); setNameError(undefined) }}
              />
              {nameError === 'notFound' && <p className="text-destructive text-xs">Nome obrigatório</p>}
              {nameError === 'startSpace' && <p className="text-destructive text-xs">Não pode iniciar com espaço</p>}
            </div>

            <div className="space-y-1">
              {!saving ? (
                <label htmlFor="bgFile" className="flex items-center gap-2 border rounded-md px-3 py-2 text-sm cursor-pointer hover:bg-muted transition-colors">
                  <BiImageAdd />
                  Imagem de fundo
                </label>
              ) : (
                <div className="flex items-center gap-2 border rounded-md px-3 py-2 text-sm opacity-50">
                  <BiImageAdd />
                  Imagem de fundo
                </div>
              )}
              <input disabled={saving} type="file" id="bgFile" accept="image/*" className="hidden" onChange={initCanvas} />
              {bgImage.name && <p className="text-xs text-muted-foreground truncate">{bgImage.name}</p>}
              {fileError === 'notFound' && <p className="text-destructive text-xs">Imagem obrigatória</p>}
              {fileError === 'format' && <p className="text-destructive text-xs">Formato inválido</p>}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Hidden tile images */}
      <img ref={tilesImg} src={tilesSrc} alt="" className="hidden" />
      <img ref={pegmanImg} src={pegmanSrc} alt="" className="hidden" />
      <img ref={markerImg} src={markerSrc} alt="" className="hidden" />

      <AnimatePresence>
        {showInstructions && <InstructionsModal onClose={() => setShowInstructions(false)} />}
        {showRemoveLevel && <RemoveLevelModal onClose={() => setShowRemoveLevel(false)} onConfirm={() => { removeLevel(); setShowRemoveLevel(false) }} />}
        {levelsError.open && <LevelsErrorModal indexes={levelsError.indexes} onClose={() => setLevelsError({ open: false, indexes: levelsError.indexes })} onGoTo={(i) => { setCurrentLevel(i - 1); refreshMain(); setLevelsError({ open: false, indexes: levelsError.indexes }) }} />}
      </AnimatePresence>
    </>
  )
}
