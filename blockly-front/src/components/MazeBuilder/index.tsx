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
import { zodResolver } from '@hookform/resolvers/zod'
import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { BiImageAdd } from 'react-icons/bi'
import { FaRegCopy } from 'react-icons/fa'
import { z } from 'zod'
import InstructionsModal from './InstructionsModal'
import LevelsErrorModal from './LevelsErrorModal'
import RemoveLevelModal from './RemoveLevelModal'

type Props = {
  insertMaze: (
    name: string,
    image: File,
    preview: File,
    levels: unknown[],
  ) => void
  saving: boolean
  error: boolean
}

type FileError = 'notFound' | 'format' | undefined

// Folga acima do labirinto para o sprite da 1ª linha não ser cortado
const SPRITE_PAD = 16

// Na imagem salva não há folga: linhas transparentes no topo do pegman,
// até onde ele pode subir sem cortar a cabeça
const PEGMAN_TOP_GAP = 5

const mazeBuilderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'nome obrigatório')
    .max(24, 'máximo 24 caracteres'),
})

type MazeBuilderForm = z.infer<typeof mazeBuilderSchema>

export default function MazeBuilder({ insertMaze, saving, error }: Props) {
  const [levels, setLevels] = useState<number[][][]>([])
  const [currentLevel, setCurrentLevel] = useState(0)
  const [bgImage, setBgImage] = useState({ name: '', url: '' })
  const [fileError, setFileError] = useState<FileError>()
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
    defaultValues: { name: '' },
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
    ctx.strokeStyle = 'rgba(34,197,94,0.45)'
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
      bg.save()
      bg.font = '500 12px monospace'
      bg.fillStyle = 'rgba(255,255,255,0.18)'
      bg.textAlign = 'center'
      bg.textBaseline = 'middle'
      bg.fillText('adicione uma imagem de fundo', W / 2, H / 2)
      bg.restore()
    }
    if (error) drawTiles('main')
  }, [error, bgImage, drawGrid, drawTiles])

  const makeMatrix = () =>
    Array.from({ length: levelHeight }, () => Array(levelWidth).fill(0))

  const addLevel = (type: 'new' | 'copy') => {
    if (levels.length >= 10) return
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

  const initCanvas = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(undefined)
    const file = e.target.files?.[0]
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
          setError('name', { message: 'nome inválido' })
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
      void handleSubmit(onSave)(e)
    },
    [handleSubmit, onSave],
  )

  useEffect(() => {
    setLevelsError({ open: false, indexes: [], details: [] })
  }, [levels])

  return (
    <>
      {/* Full-screen dark container — mesma estrutura do MazeGame */}
      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="fixed bottom-0 left-1/2 top-[72px] z-30 flex w-full max-w-[1600px] -translate-x-1/2 flex-col"
        style={{
          background: 'hsl(219,46%,7%)',
        }}
      >
        {/* ── Top bar ── */}
        <div
          className="flex shrink-0 flex-wrap items-center gap-y-2 border-b px-3 py-2 text-white sm:px-4 lg:h-[50px] lg:flex-nowrap lg:py-0"
          style={{ borderColor: 'rgba(255,255,255,0.07)' }}
        >
          <div className="min-w-0 flex-1">
            <p
              className="hidden font-mono text-[11px] sm:block"
              style={{ color: 'rgba(255,255,255,0.3)' }}
            >
              // editor de labirinto
            </p>
            <span
              className="block truncate font-display text-sm font-semibold"
              style={{ color: 'rgba(255,255,255,0.88)' }}
            >
              Criar novo jogo
            </span>
          </div>

          {/* Level steps: no celular vão para a segunda linha da barra */}
          {levels.length > 0 && (
            <div className="order-last flex w-full items-center gap-1 overflow-x-auto lg:order-none lg:mx-4 lg:w-auto lg:shrink-0">
              {levels.map((_, i) => {
                const isActive = currentLevel === i && !saving
                const isError = levelsError.indexes.includes(i + 1)
                return (
                  <div key={i} className="flex items-center">
                    {i > 0 && (
                      <div
                        style={{
                          width: 6,
                          height: 1,
                          background: isError
                            ? 'hsl(var(--cat-danger)/0.4)'
                            : 'rgba(255,255,255,0.12)',
                        }}
                      />
                    )}
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setLevelsError({
                          open: false,
                          indexes: [],
                          details: [],
                        })
                        if (currentLevel !== i) {
                          setCurrentLevel(i)
                          refreshMain()
                        }
                      }}
                      title={`Nível ${i + 1}${isError ? ' — erro' : ''}`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-200 disabled:opacity-40 lg:h-[22px] lg:w-[22px]"
                      style={{
                        background: isActive
                          ? 'hsl(var(--cat-events))'
                          : isError
                            ? 'hsl(var(--cat-danger)/0.2)'
                            : 'rgba(255,255,255,0.06)',
                        border: `1px solid ${
                          isActive
                            ? 'hsl(var(--cat-events))'
                            : isError
                              ? 'hsl(var(--cat-danger)/0.6)'
                              : 'rgba(255,255,255,0.18)'
                        }`,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono,monospace)',
                          fontSize: 11,
                          fontWeight: 600,
                          lineHeight: 1,
                          color: isActive
                            ? 'hsl(219,46%,7%)'
                            : isError
                              ? 'hsl(var(--cat-danger))'
                              : 'rgba(255,255,255,0.5)',
                        }}
                      >
                        {i + 1}
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>
          )}

          <div className="ml-2 flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Level actions */}
            <div className="mr-1 flex items-center gap-1 sm:mr-2">
              <DarkLevelBtn
                disabled={saving || !bgImage.url}
                onClick={() => addLevel('new')}
                title={
                  !bgImage.url
                    ? 'Adicione uma imagem primeiro'
                    : 'Novo nível em branco'
                }
                danger={false}
              >
                +
              </DarkLevelBtn>
              <DarkLevelBtn
                disabled={saving || !bgImage.url}
                onClick={() => addLevel('copy')}
                title={
                  !bgImage.url
                    ? 'Adicione uma imagem primeiro'
                    : 'Duplicar último nível'
                }
                danger={false}
              >
                <FaRegCopy size={9} />
              </DarkLevelBtn>
              <DarkLevelBtn
                disabled={saving || !bgImage.url}
                onClick={() =>
                  levels.length > 1 ? setShowRemoveLevel(true) : null
                }
                title={
                  !bgImage.url
                    ? 'Adicione uma imagem primeiro'
                    : 'Remover último nível'
                }
                danger={true}
              >
                −
              </DarkLevelBtn>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => setShowInstructions(true)}
              aria-label="Como usar o editor"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] transition-colors hover:bg-white/[0.07]"
              style={{
                border: '1px solid rgba(255,255,255,0.18)',
                color: 'rgba(255,255,255,0.65)',
              }}
            >
              ?<span className="hidden sm:inline"> Ajuda</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-white transition-[filter] hover:brightness-110 disabled:opacity-35"
              style={{
                background: 'hsl(var(--cat-loops))',
                boxShadow:
                  '0 2px 0 rgba(0,0,0,0.25), inset 0 -2px 0 rgba(0,0,0,0.18)',
              }}
            >
              {saving ? (
                <span className="font-mono tracking-wide">salvando…</span>
              ) : (
                <>
                  <Icon name="save" className="h-3.5 w-3.5" />
                  Salvar
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── Main split ── */}
        {/* No celular canvas e controles empilham e a área inteira rola */}
        <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          {/* ── Canvas column: ocupa o espaço livre, com o canvas centralizado ── */}
          <div className="flex min-w-0 shrink-0 flex-col items-center p-4 lg:flex-1 lg:justify-center lg:p-6">
            {/* Canvas: reduz para caber na largura */}
            <div
              className="relative w-full rounded-xl"
              style={{
                maxWidth: dimensions.width,
                aspectRatio: `${dimensions.width} / ${dimensions.height}`,
                boxShadow:
                  '0 0 0 1px rgba(255,255,255,0.07), 0 32px 64px -16px rgba(0,0,0,0.7)',
              }}
            >
              <canvas
                ref={bgCanvas}
                width={dimensions.width}
                height={dimensions.height}
                className="absolute inset-0 h-full w-full rounded-xl [image-rendering:auto] lg:[image-rendering:pixelated]"
              />
              <canvas
                ref={mainCanvas}
                width={dimensions.width}
                height={dimensions.height}
                className="absolute inset-0 block h-full w-full cursor-crosshair rounded-xl [image-rendering:auto] lg:[image-rendering:pixelated]"
                // manipulation: sem atraso de toque duplo, rolagem continua
                style={{
                  touchAction: 'manipulation',
                }}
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
            </div>

            {/* Legend — pill igual ao MazeGame */}
            <div
              className="mt-3 flex flex-wrap items-center justify-center gap-1 rounded-lg px-3 py-1.5"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <span
                className="mr-2 font-mono text-[11px]"
                style={{ color: 'rgba(255,255,255,0.3)' }}
              >
                legenda
              </span>

              {[
                {
                  key: 'vazio',
                  content: (
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 3,
                        border: '1px dashed rgba(255,255,255,0.25)',
                        flexShrink: 0,
                      }}
                    />
                  ),
                },
                {
                  key: 'início',
                  content: (
                    <div
                      style={{
                        width: 16,
                        height: 18,
                        backgroundImage: `url(${pegmanSrc})`,
                        backgroundPosition: '0 center',
                        backgroundSize: 'auto 18px',
                        backgroundRepeat: 'no-repeat',
                        imageRendering: 'pixelated',
                        flexShrink: 0,
                      }}
                    />
                  ),
                },
                {
                  key: 'caminho',
                  content: (
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        backgroundImage: `url(${tilesSrc})`,
                        backgroundPosition: '-40px -40px',
                        backgroundSize: '100px 80px',
                        imageRendering: 'pixelated',
                        borderRadius: 2,
                        flexShrink: 0,
                      }}
                    />
                  ),
                },
                {
                  key: 'fim',
                  content: (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={markerSrc}
                      alt="fim"
                      width={9}
                      height={16}
                      style={{
                        imageRendering: 'pixelated',
                        display: 'block',
                        flexShrink: 0,
                      }}
                    />
                  ),
                },
              ].map(({ key, content }, i, arr) => (
                <div key={key} className="flex items-center gap-1.5">
                  {content}
                  <span
                    className="font-mono text-[11px] font-medium"
                    style={{ color: 'rgba(255,255,255,0.72)' }}
                  >
                    {key}
                  </span>
                  {i < arr.length - 1 && (
                    <span
                      className="mx-1.5 text-[11px]"
                      style={{ color: 'rgba(255,255,255,0.15)' }}
                    >
                      ·
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── Sidebar (controles) ── */}
          <div className="flex w-full shrink-0 flex-col border-t border-white/[0.06] lg:w-[320px] lg:border-l lg:border-t-0">
            <div
              className="flex items-center px-4 py-2.5"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
            >
              <span
                className="font-mono text-[11px]"
                style={{ color: 'rgba(255,255,255,0.25)' }}
              >
                // controles
              </span>
            </div>

            <div className="flex flex-col gap-4 px-5 py-5">
              {/* Nome */}
              <div className="space-y-1.5">
                <label
                  className="font-mono text-[11px]"
                  style={{ color: 'rgba(255,255,255,0.35)' }}
                >
                  nome do jogo
                </label>
                <input
                  disabled={saving}
                  type="text"
                  placeholder="meu labirinto"
                  className="w-full rounded-lg px-3 py-2 text-sm text-white outline-none transition disabled:opacity-40"
                  style={{
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                  {...register('name')}
                />
                {errors.name && (
                  <p className="font-mono text-[11px] text-blockly-danger">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Imagem */}
              <div className="space-y-1.5">
                <label
                  className="font-mono text-[11px]"
                  style={{ color: 'rgba(255,255,255,0.35)' }}
                >
                  imagem de fundo
                </label>
                {!saving ? (
                  <label
                    htmlFor="bgFile"
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-colors"
                    style={{ border: '1px dashed rgba(255,255,255,0.12)' }}
                  >
                    <BiImageAdd
                      style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}
                    />
                    <span
                      className="truncate font-mono text-[11px]"
                      style={{ color: 'rgba(255,255,255,0.4)' }}
                    >
                      {bgImage.name || 'escolher arquivo'}
                    </span>
                  </label>
                ) : (
                  <div
                    className="flex items-center gap-2 rounded-lg px-3 py-2 opacity-40"
                    style={{ border: '1px dashed rgba(255,255,255,0.08)' }}
                  >
                    <BiImageAdd
                      style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}
                    />
                    <span
                      className="truncate font-mono text-[11px]"
                      style={{ color: 'rgba(255,255,255,0.4)' }}
                    >
                      {bgImage.name}
                    </span>
                  </div>
                )}
                <input
                  disabled={saving}
                  type="file"
                  id="bgFile"
                  accept="image/*"
                  className="hidden"
                  onChange={initCanvas}
                />
                {fileError === 'notFound' && (
                  <p className="font-mono text-[11px] text-blockly-danger">
                    imagem obrigatória
                  </p>
                )}
                {fileError === 'format' && (
                  <p className="font-mono text-[11px] text-blockly-danger">
                    formato inválido
                  </p>
                )}
              </div>

              {/* Níveis */}
              {levels.length > 0 && (
                <div
                  className="rounded-xl px-4 py-3"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.07)',
                  }}
                >
                  <p
                    className="mb-1 font-mono text-[11px]"
                    style={{ color: 'rgba(255,255,255,0.25)' }}
                  >
                    níveis criados
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-semibold text-white">
                      {levels.length}
                    </span>
                    <span
                      className="font-mono text-[11px]"
                      style={{ color: 'rgba(255,255,255,0.3)' }}
                    >
                      de 10
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hidden images — refs para canvas drawImage, next/image não é compatível */}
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

function DarkLevelBtn({
  children,
  onClick,
  disabled,
  title,
  danger,
}: {
  children: React.ReactNode
  onClick: () => void
  disabled: boolean
  title: string
  danger: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      title={title}
      aria-label={title}
      className="flex h-8 w-8 items-center justify-center rounded-md text-xs transition-colors disabled:opacity-40 lg:h-6 lg:w-6"
      style={{
        border: '1px solid rgba(255,255,255,0.18)',
        color: danger ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.65)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = danger
          ? 'hsl(var(--cat-danger))'
          : 'rgba(255,255,255,0.95)'
        e.currentTarget.style.borderColor = danger
          ? 'hsl(var(--cat-danger) / 0.6)'
          : 'rgba(255,255,255,0.35)'
        e.currentTarget.style.background = danger
          ? 'hsl(var(--cat-danger) / 0.12)'
          : 'rgba(255,255,255,0.07)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = 'rgba(255,255,255,0.65)'
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'
        e.currentTarget.style.background = 'transparent'
      }}
    >
      {children}
    </button>
  )
}
