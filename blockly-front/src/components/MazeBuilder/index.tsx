'use client'

import { Icon } from '@/components/ui/icon'
import { createMazeSchema } from '@/schemas/maze'
import {
  dataURLToBlob,
  dimensions,
  getLevelIssues,
  imageFileVerification,
  levelHeight,
  levelWidth,
  markerSrc,
  pegmanSrc,
  shapes,
  squareSize,
  tilesSrc,
  type LevelIssue,
} from '@/utils/mazeBuilderUtilities'
import type { MazeDraft } from '@/lib/maze-draft'
import { cn } from '@/lib/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  ChangeEvent,
  DragEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import InstructionsModal from './InstructionsModal'
import LevelPanel, { MAX_LEVELS } from './LevelPanel'
import LevelsErrorModal from './LevelsErrorModal'
import RemoveLevelModal from './RemoveLevelModal'
import TileLegend from '@/components/TileLegend'

type Props = {
  insertMaze: (
    name: string,
    image: File,
    preview: File,
    levels: unknown[],
  ) => void
  saving: boolean
  error: boolean
  /** Nome já preenchido, como o termo vindo da busca */
  defaultName?: string
  /** Jogo de uma tentativa de salvar que falhou, para continuar dele */
  initialDraft?: MazeDraft
}

type FileError = 'notFound' | 'format' | undefined

// Folga acima do labirinto para o sprite da 1ª linha não ser cortado
const SPRITE_PAD = 16

// Na imagem salva não há folga: linhas transparentes no topo do pegman,
// até onde ele pode subir sem cortar a cabeça
const PEGMAN_TOP_GAP = 5

const FILE_ERRORS = {
  notFound: 'Escolha uma imagem de fundo.',
  format: 'Escolha um arquivo de imagem, como PNG ou JPG.',
} as const

const mazeBuilderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Dê um nome ao jogo.')
    .max(24, 'Use no máximo 24 caracteres.'),
})

type MazeBuilderForm = z.infer<typeof mazeBuilderSchema>

export default function MazeBuilder({
  insertMaze,
  saving,
  error,
  defaultName = '',
  initialDraft,
}: Props) {
  const [levels, setLevels] = useState<number[][][]>(initialDraft?.levels ?? [])
  const [currentLevel, setCurrentLevel] = useState(0)
  const [bgImage, setBgImage] = useState(
    initialDraft?.image ?? { name: '', url: '' },
  )
  const [fileError, setFileError] = useState<FileError>()
  const [dragOver, setDragOver] = useState(false)
  const [showInstructions, setShowInstructions] = useState(false)
  const [showRemoveLevel, setShowRemoveLevel] = useState(false)
  const [levelsError, setLevelsError] = useState<{
    open: boolean
    indexes: number[]
    details: LevelIssue[]
  }>({ open: false, indexes: [], details: [] })
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<MazeBuilderForm>({
    resolver: zodResolver(mazeBuilderSchema),
    defaultValues: { name: initialDraft?.name ?? defaultName },
  })

  useEffect(() => {
    document.documentElement.classList.add('app-fullscreen')
    return () => document.documentElement.classList.remove('app-fullscreen')
  }, [])

  const markerImg = useRef<HTMLImageElement>(null)
  const pegmanImg = useRef<HTMLImageElement>(null)
  const tilesImg = useRef<HTMLImageElement>(null)
  const bgCanvas = useRef<HTMLCanvasElement>(null)
  const mainCanvas = useRef<HTMLCanvasElement>(null)
  const spriteCanvas = useRef<HTMLCanvasElement>(null)

  const bgCtx = () => bgCanvas.current?.getContext('2d')
  const mainCtx = () => mainCanvas.current?.getContext('2d')

  const drawTiles = useCallback(
    (which: 'main' | 'bg') => {
      const ctx = which === 'main' ? mainCtx() : bgCtx()
      const matrix = levels[which === 'main' ? currentLevel : 0]
      if (
        !ctx ||
        !matrix ||
        !tilesImg.current ||
        !pegmanImg.current ||
        !markerImg.current
      )
        return

      const normalize = (x: number, y: number) => {
        if (x < 0 || x >= levelWidth || y < 0 || y >= levelHeight) return '0'
        return matrix[y][x] === 0 ? '0' : '1'
      }

      for (let x = 0; x < levelWidth; x++) {
        for (let y = 0; y < levelHeight; y++) {
          let shape =
            normalize(x, y) +
            normalize(x, y - 1) +
            normalize(x - 1, y) +
            normalize(x, y + 1) +
            normalize(x + 1, y)
          if (shape === '10000') shape = '11111'
          if (!shapes[shape as keyof typeof shapes]) {
            shape =
              shape === '00000' && Math.random() > 0.3
                ? 'null0'
                : `null${Math.floor(1 + Math.random() * 4)}`
          }
          const [left, top] = shapes[shape as keyof typeof shapes]
          ctx.drawImage(
            tilesImg.current,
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

      // Personagem e marcador em canvas próprio, com folga em cima: na 1ª
      // linha o sprite passa da borda do labirinto e fica no centro da casa
      const sprites = spriteCanvas.current?.getContext('2d')
      if (!sprites) return
      sprites.setTransform(1, 0, 0, 1, 0, 0)
      sprites.clearRect(0, 0, dimensions.width, dimensions.height + SPRITE_PAD)
      sprites.translate(0, SPRITE_PAD)
      for (let x = 0; x < levelWidth; x++) {
        for (let y = 0; y < levelHeight; y++) {
          if (matrix[y][x] === 2)
            sprites.drawImage(
              pegmanImg.current,
              0,
              0,
              50,
              50,
              x * squareSize + 1.5,
              y * squareSize - 8,
              50,
              50,
            )
          if (matrix[y][x] === 3)
            sprites.drawImage(
              markerImg.current,
              0,
              0,
              20,
              34,
              x * squareSize + 15,
              y * squareSize - 8,
              20,
              34,
            )
        }
      }
    },
    [levels, currentLevel],
  )

  const drawGrid = useCallback(() => {
    const ctx = mainCtx()
    if (!ctx) return
    ctx.translate(0.5, 0.5)
    ctx.lineWidth = 1
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'
    ctx.beginPath()
    for (let i = squareSize; i <= dimensions.width; i += squareSize) {
      ctx.moveTo(i, 0)
      ctx.lineTo(i, dimensions.height)
    }
    for (let i = squareSize; i <= dimensions.height; i += squareSize) {
      ctx.moveTo(0, i)
      ctx.lineTo(dimensions.width, i)
    }
    ctx.stroke()
    ctx.translate(-0.5, -0.5)
  }, [])

  const refreshMain = useCallback(() => {
    mainCtx()?.clearRect(0, 0, dimensions.width, dimensions.height)
    drawGrid()
  }, [drawGrid])

  useEffect(() => {
    if (!levels.length) return
    mainCtx()?.clearRect(0, 0, dimensions.width, dimensions.height)
    drawGrid()
    drawTiles('main')
  }, [currentLevel, levels, drawGrid, drawTiles])

  useEffect(() => {
    const bg = bgCtx()
    const main = mainCtx()
    if (bg) bg.imageSmoothingEnabled = false
    if (main) main.imageSmoothingEnabled = false
    if (bgImage.url) {
      const img = new Image()
      img.src = bgImage.url
      img.onload = () =>
        bg?.drawImage(img, 0, 0, dimensions.width, dimensions.height)
      drawGrid()
    } else if (bg) {
      const W = dimensions.width
      const H = dimensions.height
      bg.fillStyle = 'hsl(219,46%,10%)'
      bg.fillRect(0, 0, W, H)
      for (let cy = 0; cy < levelHeight; cy++) {
        for (let cx2 = 0; cx2 < levelWidth; cx2++) {
          if ((cx2 + cy) % 2 === 0) {
            bg.fillStyle = 'rgba(255,255,255,0.03)'
            bg.fillRect(
              cx2 * squareSize,
              cy * squareSize,
              squareSize,
              squareSize,
            )
          }
        }
      }
    }
    if (error) drawTiles('main')
  }, [error, bgImage, drawGrid, drawTiles])

  const makeMatrix = () =>
    Array.from({ length: levelHeight }, () => Array(levelWidth).fill(0))

  const addLevel = (type: 'new' | 'copy') => {
    if (levels.length >= MAX_LEVELS) return
    const newLevels =
      type === 'new'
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

  // pointerup cobre mouse e toque. O canvas pode estar reduzido na tela
  // (celular), então a posição é convertida para a escala de 700 x 600.
  // Um arraste que vira rolagem gera pointercancel, não pointerup.
  useEffect(() => {
    const handler = (e: PointerEvent) => {
      if (
        !mainCanvas.current ||
        mainCanvas.current !== e.target ||
        !levels.length
      )
        return
      mainCanvas.current.oncontextmenu = () => false
      const newLevels = [...levels]
      const matrix = [...levels[currentLevel].map((r) => [...r])]
      const rect = mainCanvas.current.getBoundingClientRect()
      const scale = dimensions.width / rect.width
      const x = Math.floor(((e.clientX - rect.left) * scale) / squareSize)
      const y = Math.floor(((e.clientY - rect.top) * scale) / squareSize)
      if (x < 0 || y < 0 || x >= levelWidth || y >= levelHeight) return
      if (e.button === 2) {
        matrix[y][x] = matrix[y][x] - 1
        if (matrix[y][x] < 0) matrix[y][x] = 3
      } else {
        matrix[y][x] = matrix[y][x] + 1
        if (matrix[y][x] > 3) matrix[y][x] = 0
      }
      newLevels[currentLevel] = matrix
      setLevels(newLevels)
      refreshMain()
    }
    window.addEventListener('pointerup', handler)
    return () => window.removeEventListener('pointerup', handler)
  }, [currentLevel, levels, refreshMain])

  const loadBackground = (file: File | undefined) => {
    setFileError(undefined)
    if (!file) return
    if (!imageFileVerification(file.type)) {
      setFileError('format')
      return
    }
    setBgImage({ name: file.name, url: URL.createObjectURL(file) })
    if (levels.length === 0) {
      setLevels([makeMatrix()])
      setCurrentLevel(0)
    } else {
      setLevels([makeMatrix()])
      setCurrentLevel(0)
      refreshMain()
    }
  }

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) =>
    loadBackground(e.target.files?.[0])

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    if (!saving) loadBackground(e.dataTransfer.files[0])
  }

  const selectLevel = (i: number) => {
    setLevelsError({ open: false, indexes: [], details: [] })
    if (currentLevel !== i) {
      setCurrentLevel(i)
      refreshMain()
    }
  }

  const onSave = useCallback(
    async (data: MazeBuilderForm) => {
      const levelIssues = getLevelIssues([...levels])
      const levelErrors = levelIssues.map(({ index }) => index)
      let ok = true
      if (levelErrors.length > 0) {
        setLevelsError({
          open: true,
          indexes: levelErrors,
          details: levelIssues,
        })
        ok = false
      }
      if (!bgImage.url) {
        setFileError('notFound')
        ok = false
      }
      if (!ok) return
      const bg = bgCanvas.current
      const main = mainCanvas.current
      if (!bg || !main) return

      const imageBlob = dataURLToBlob(bg.toDataURL())
      const imageFile = new File([imageBlob], bgImage.name, {
        type: imageBlob.type,
      })

      const comp = document.createElement('canvas')
      comp.width = dimensions.width
      comp.height = dimensions.height
      const ctx = comp.getContext('2d')!
      ctx.drawImage(bg, 0, 0)

      const lvl = levels[0]
      if (lvl && tilesImg.current) {
        const norm = (x: number, y: number) => {
          if (x < 0 || x >= levelWidth || y < 0 || y >= levelHeight) return '0'
          return lvl[y][x] === 0 ? '0' : '1'
        }
        for (let x = 0; x < levelWidth; x++) {
          for (let y = 0; y < levelHeight; y++) {
            if (lvl[y][x] === 0) continue
            let shape = `${norm(x, y)}${norm(x, y - 1)}${norm(x - 1, y)}${norm(x, y + 1)}${norm(x + 1, y)}`
            if (shape === '10000') shape = '11111'
            if (!shapes[shape as keyof typeof shapes]) shape = 'null0'
            const [left, top] = shapes[shape as keyof typeof shapes]
            ctx.drawImage(
              tilesImg.current,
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
      }

      if (lvl) {
        for (let x = 0; x < levelWidth; x++) {
          for (let y = 0; y < levelHeight; y++) {
            if (lvl[y][x] === 2 && pegmanImg.current) {
              ctx.drawImage(
                pegmanImg.current,
                0,
                0,
                50,
                50,
                x * squareSize + 1.5,
                Math.max(-PEGMAN_TOP_GAP, y * squareSize - 8),
                50,
                50,
              )
            }
            if (lvl[y][x] === 3 && markerImg.current) {
              ctx.drawImage(
                markerImg.current,
                0,
                0,
                20,
                34,
                x * squareSize + 15,
                Math.max(0, y * squareSize - 8),
                20,
                34,
              )
            }
          }
        }
      }

      const previewBlob = dataURLToBlob(comp.toDataURL())
      const previewFile = new File([previewBlob], `preview_${bgImage.name}`, {
        type: previewBlob.type,
      })

      const parsed = createMazeSchema.safeParse({
        name: data.name,
        image: imageFile,
        preview: previewFile,
        levels,
      })

      if (!parsed.success) {
        const invalidLevels = levels
          .map((level, index) => ({ index, level }))
          .filter(
            ({ level }) =>
              !createMazeSchema.shape.levels.element.safeParse(level).success,
          )
          .map(({ index }) => index + 1)

        if (invalidLevels.length > 0) {
          const invalidLevelIssues = getLevelIssues([...levels]).filter(
            ({ index }) => invalidLevels.includes(index),
          )
          setLevelsError({
            open: true,
            indexes: invalidLevels,
            details: invalidLevelIssues,
          })
        }
        if (parsed.error.issues.some((issue) => issue.path[0] === 'name')) {
          setError('name', { message: 'Nome inválido.' })
        }
        if (
          parsed.error.issues.some(
            (issue) => issue.path[0] === 'image' || issue.path[0] === 'preview',
          )
        ) {
          setFileError('format')
        }
        return
      }

      insertMaze(data.name, imageFile, previewFile, levels)
    },
    [levels, bgImage, insertMaze, setError, setLevelsError, setFileError],
  )

  const handleFormSubmit = useCallback(
    (e: React.BaseSyntheticEvent) => {
      // Marca a imagem faltando junto com o nome, que o zod valida antes
      if (!bgImage.url) setFileError('notFound')
      void handleSubmit(onSave)(e)
    },
    [handleSubmit, onSave, bgImage.url],
  )

  useEffect(() => {
    setLevelsError({ open: false, indexes: [], details: [] })
  }, [levels])

  const nameError = errors.name?.message
  const fileMessage = fileError
    ? FILE_ERRORS[fileError]
    : bgImage.url
      ? 'Trocar a imagem recomeça os níveis.'
      : undefined

  return (
    <>
      {/* Tela cheia escura, mesma estrutura do MazeGame */}
      <form
        suppressHydrationWarning
        onSubmit={handleFormSubmit}
        noValidate
        data-fullscreen
        className="bleed-panel fixed top-[72px] bottom-0 left-1/2 z-30 flex w-full max-w-[1600px] -translate-x-1/2 flex-col"
        style={{ background: 'hsl(219,46%,7%)' }}
      >
        {/* ── Barra do topo ── */}
        <div className="bleed-rule flex shrink-0 items-center gap-2 border-b border-white/10 px-4 py-2 md:px-9 lg:h-14 lg:py-0">
          <div className="min-w-0 flex-1">
            <p className="hidden font-mono text-xs text-white/45 sm:block">
              // editor de labirinto
            </p>
            <h1 className="truncate font-display text-base font-medium text-white/90">
              Novo jogo
            </h1>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => setShowInstructions(true)}
            aria-label="Como usar o editor"
            className="flex h-9 items-center gap-2 rounded-lg border border-white/15 px-3 text-xs font-medium text-white/60 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white/90 disabled:opacity-40"
          >
            <Icon name="help" />
            <span className="hidden sm:inline">Ajuda</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex h-9 items-center gap-2 rounded-lg bg-blockly-loops-on-ink px-4 text-sm font-medium text-white transition-[filter] hover:brightness-110 disabled:opacity-40"
          >
            <Icon name="save" />
            {saving ? 'Salvando…' : 'Salvar'}
          </button>
        </div>

        {/* ── Canvas e painel ── */}
        {/* No celular canvas e painel empilham e a área inteira rola */}
        <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          {/* Coluna do canvas: ocupa o espaço livre, com o canvas centralizado */}
          <div className="flex min-w-0 shrink-0 flex-col items-center p-4 lg:flex-1 lg:justify-center lg:p-6">
            {/* Canvas: reduz para caber na largura. A moldura (p-1.5) afasta
                o labirinto da borda: o arredondado não esconde as casas dos
                cantos, onde também se desenha */}
            <div
              className="w-full rounded-xl bg-white/5 p-1.5 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_24px_48px_-16px_rgba(0,0,0,0.6)]"
              style={{ maxWidth: dimensions.width + 12 }}
            >
              <div
                className="relative w-full"
                style={{
                  aspectRatio: `${dimensions.width} / ${dimensions.height}`,
                }}
              >
                <canvas
                  ref={bgCanvas}
                  width={dimensions.width}
                  height={dimensions.height}
                  className="absolute inset-0 h-full w-full rounded-[6px] [image-rendering:auto] lg:[image-rendering:pixelated]"
                />
                <canvas
                  ref={mainCanvas}
                  width={dimensions.width}
                  height={dimensions.height}
                  className="absolute inset-0 block h-full w-full cursor-crosshair rounded-[6px] [image-rendering:auto] lg:[image-rendering:pixelated]"
                  // manipulation: sem atraso de toque duplo, rolagem continua
                  style={{ touchAction: 'manipulation' }}
                />
                {/* Personagem e marcador: mais alto que o labirinto (SPRITE_PAD
                  acima) e sem receber toques, que vão para o canvas de baixo */}
                <canvas
                  ref={spriteCanvas}
                  width={dimensions.width}
                  height={dimensions.height + SPRITE_PAD}
                  className="pointer-events-none absolute left-0 block w-full [image-rendering:auto] lg:[image-rendering:pixelated]"
                  style={{
                    top: `${(-SPRITE_PAD / dimensions.height) * 100}%`,
                    height: `${((dimensions.height + SPRITE_PAD) / dimensions.height) * 100}%`,
                  }}
                />

                {/* Sem imagem, o canvas inteiro escolhe o arquivo */}
                {!bgImage.url && (
                  <label
                    htmlFor="bgFile"
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragOver(true)
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={onDrop}
                    className={cn(
                      'absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[6px] border border-dashed px-6 text-center transition-colors',
                      dragOver
                        ? 'border-blockly-loops bg-blockly-loops/10'
                        : fileError
                          ? 'border-blockly-danger'
                          : 'border-white/15 hover:bg-white/3',
                    )}
                  >
                    <span className="mb-1 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/60">
                      <Icon name="imagePlus" size={18} />
                    </span>
                    <span className="text-sm font-medium text-white/90">
                      Escolha uma imagem de fundo
                    </span>
                    <span className="text-xs text-white/60">
                      PNG ou JPG. O labirinto é desenhado por cima dela.
                    </span>
                  </label>
                )}
              </div>
            </div>

            <TileLegend />
          </div>

          {/* ── Painel ── */}
          <div className="flex w-full shrink-0 flex-col gap-8 border-t border-white/10 p-4 pb-8 lg:w-[320px] lg:overflow-y-auto lg:border-t-0 lg:border-l lg:p-5">
            <section
              aria-labelledby="game-title"
              className="flex flex-col gap-4"
            >
              <h2 id="game-title" className="text-sm font-medium text-white/90">
                Jogo
              </h2>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="maze-name"
                  className="text-xs font-medium text-white/60"
                >
                  Nome do jogo
                </label>
                <input
                  suppressHydrationWarning
                  id="maze-name"
                  disabled={saving}
                  type="text"
                  placeholder="Ex.: Caminho até a lua"
                  aria-invalid={nameError ? true : undefined}
                  aria-describedby={nameError ? 'maze-name-error' : undefined}
                  className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-base text-white/90 outline-hidden transition-[border-color,box-shadow] placeholder:text-white/40 focus-visible:border-white/30 focus-visible:ring-4 focus-visible:ring-white/10 disabled:opacity-40 aria-invalid:border-blockly-danger sm:text-sm"
                  {...register('name')}
                />
                {nameError && (
                  <p
                    id="maze-name-error"
                    className="text-xs text-blockly-danger"
                  >
                    {nameError}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <span
                  id="bg-label"
                  className="text-xs font-medium text-white/60"
                >
                  Imagem de fundo
                </span>
                <label
                  className={cn(
                    'flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed px-3 text-xs text-white/60 transition-[color,border-color,box-shadow] focus-within:border-white/30 focus-within:ring-4 focus-within:ring-white/10 hover:border-white/30 hover:text-white/90',
                    fileError ? 'border-blockly-danger' : 'border-white/15',
                    saving && 'pointer-events-none opacity-40',
                  )}
                >
                  <Icon name="imagePlus" />
                  <span className="flex-1 truncate">
                    {bgImage.name || 'Escolher imagem'}
                  </span>
                  {bgImage.name && (
                    <span className="shrink-0 text-white/45">Trocar</span>
                  )}
                  <input
                    disabled={saving}
                    type="file"
                    id="bgFile"
                    accept="image/*"
                    aria-labelledby="bg-label"
                    aria-invalid={fileError ? true : undefined}
                    aria-describedby={fileMessage ? 'bg-message' : undefined}
                    className="sr-only"
                    onChange={onFileChange}
                  />
                </label>
                {fileMessage && (
                  <p
                    id="bg-message"
                    className={cn(
                      'text-xs',
                      fileError ? 'text-blockly-danger' : 'text-white/45',
                    )}
                  >
                    {fileMessage}
                  </p>
                )}
              </div>
            </section>

            {/* No celular os níveis vêm logo abaixo do canvas */}
            <div className="order-first lg:order-0">
              <LevelPanel
                count={levels.length}
                current={currentLevel}
                errorIndexes={levelsError.indexes}
                saving={saving}
                hasImage={!!bgImage.url}
                onSelect={selectLevel}
                onAdd={() => addLevel('new')}
                onCopy={() => addLevel('copy')}
                onRemove={() => levels.length > 1 && setShowRemoveLevel(true)}
              />
            </div>
          </div>
        </div>

        {/* Imagens ocultas: refs para o drawImage do canvas, next/image não serve */}
        {/* eslint-disable @next/next/no-img-element */}
        <img ref={tilesImg} src={tilesSrc} alt="" className="hidden" />
        <img ref={pegmanImg} src={pegmanSrc} alt="" className="hidden" />
        <img ref={markerImg} src={markerSrc} alt="" className="hidden" />
        {/* eslint-enable @next/next/no-img-element */}

        {showInstructions && (
          <InstructionsModal onClose={() => setShowInstructions(false)} />
        )}
        {showRemoveLevel && (
          <RemoveLevelModal
            level={levels.length}
            onClose={() => setShowRemoveLevel(false)}
            onConfirm={() => {
              removeLevel()
              setShowRemoveLevel(false)
            }}
          />
        )}
        {levelsError.open && (
          <LevelsErrorModal
            indexes={levelsError.indexes}
            details={levelsError.details}
            onClose={() =>
              setLevelsError({ open: false, indexes: [], details: [] })
            }
            onGoTo={(i) => {
              setCurrentLevel(i - 1)
              setLevelsError({ open: false, indexes: [], details: [] })
            }}
          />
        )}
      </form>
    </>
  )
}
