'use client'

import { Icon } from '@/components/ui/icon'
import { useLevelPreview } from '@/hooks/use-level-preview'
import type { GetMazesId200 } from '@/http/api'
import { parseLevels } from '@/utils/level-preview'
import copyToClipboard from 'copy-to-clipboard'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'

dayjs.locale('pt-br')

type Props = { maze: GetMazesId200 }

const BG = 'hsl(219,46%,7%)'
const SURFACE = 'hsl(219,46%,11%)'
const BORDER = 'rgba(255,255,255,0.07)'

export default function MazeDetailClient({ maze }: Props) {
  const router = useRouter()
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  const levels = useMemo(() => parseLevels(maze.levels), [maze.levels])
  const levelCount = Math.max(levels.length, 1)
  const imageSrc = maze.previewUrl || maze.imageUrl
  // Sem imagem (como nos labirintos do seed) ou com erro: desenha o 1º nível
  const needsLevelPreview = !imageSrc || imgError
  const levelPreview = useLevelPreview(maze.levels, needsLevelPreview)
  const loading = needsLevelPreview
    ? levelPreview.status === 'idle' || levelPreview.status === 'loading'
    : !imgLoaded

  useEffect(() => {
    const img = imgRef.current
    if (!img) return
    if (img.complete) {
      if (img.naturalWidth === 0) setImgError(true)
      else setImgLoaded(true)
    }
  }, [])

  const handlePlay = () => {
    router.push(`/play/${maze.id}`)
  }

  const handleCopy = () => {
    copyToClipboard(`${window.location.origin}/mazes/${maze.id}`)
    toast.success('Link copiado!')
  }

  const pipCount = Math.min(levelCount, 20)
  const extraLevels = levelCount > 20 ? levelCount - 20 : 0

  return (
    <main
      className="min-h-[calc(100vh-72px)] px-6 py-7 lg:px-9"
      style={{ background: BG }}
    >
      {/* Breadcrumb */}
      <div className="mb-7">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors"
          style={{ color: 'rgba(255,255,255,0.28)' }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = 'rgba(255,255,255,0.65)')
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = 'rgba(255,255,255,0.28)')
          }
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          Início
        </Link>
      </div>

      <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-start lg:justify-center lg:gap-10">
        {/* ── Coluna esquerda: imagem + meta ── */}
        <div className="flex flex-col gap-3">
          {/* Wrapper w-fit: terminal + meta terão a mesma largura */}
          <div className="flex w-fit max-w-full flex-col gap-3">
            {/* Terminal frame */}
            <div
              className="w-full overflow-hidden rounded-xl"
              style={{ border: `1px solid ${BORDER}`, background: SURFACE }}
            >
              {/* Barra de título estilo terminal */}
              <div
                className="flex h-9 items-center gap-2 px-4"
                style={{ borderBottom: `1px solid ${BORDER}` }}
              >
                <div className="flex gap-1.5">
                  <div
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.1)' }}
                  />
                  <div
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.1)' }}
                  />
                  <div
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.1)' }}
                  />
                </div>
                <span
                  className="ml-2 font-mono text-[10px] uppercase tracking-[0.14em]"
                  style={{ color: 'rgba(255,255,255,0.2)' }}
                >
                  maze.preview
                </span>
                <span
                  className="ml-auto rounded px-1.5 py-0.5 font-mono text-[9px]"
                  style={{
                    background: 'hsl(var(--cat-funcs)/0.15)',
                    color: 'hsl(var(--cat-funcs))',
                    border: '1px solid hsl(var(--cat-funcs)/0.25)',
                  }}
                >
                  #{maze.code}
                </span>
              </div>

              {/* Imagem */}
              <div className="p-4">
                <div className="relative aspect-[7/6] w-[min(560px,calc(100vw-5rem))] overflow-hidden rounded-lg">
                  {loading && (
                    <div className="absolute inset-0 grid place-items-center">
                      <div
                        className="h-7 w-7 animate-spin rounded-full border-2"
                        style={{
                          borderColor: 'rgba(255,255,255,0.08)',
                          borderTopColor: 'rgba(255,255,255,0.4)',
                        }}
                      />
                    </div>
                  )}
                  {needsLevelPreview && levelPreview.status === 'ready' && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={levelPreview.src}
                      alt={maze.name}
                      className="block h-auto w-full"
                    />
                  )}
                  {needsLevelPreview &&
                    levelPreview.status === 'unavailable' && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src="/maze-default.svg"
                        alt="sem imagem de fundo"
                        className="block h-full w-full object-contain"
                      />
                    )}
                  {!needsLevelPreview && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      ref={imgRef}
                      src={imageSrc}
                      alt={maze.name}
                      className={`block h-auto w-full transition-opacity duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
                      onLoad={() => setImgLoaded(true)}
                      onError={() => {
                        setImgLoaded(true)
                        setImgError(true)
                      }}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Meta em estilo comentário de código */}
            <div
              className="flex w-full flex-wrap items-center gap-x-5 gap-y-1.5 rounded-lg px-4 py-3"
              style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
            >
              <span
                className="font-mono text-[11px]"
                style={{ color: 'rgba(255,255,255,0.28)' }}
              >
                <span style={{ color: 'rgba(255,255,255,0.18)' }}>// </span>
                por{' '}
                <span
                  style={{ color: 'hsl(var(--cat-events))', fontWeight: 600 }}
                >
                  {maze.user?.name ?? 'Anônimo'}
                </span>
              </span>
              <span
                className="font-mono text-[11px]"
                style={{ color: 'rgba(255,255,255,0.18)' }}
              >
                {dayjs(maze.createdAt).format('DD/MM/YYYY')}
              </span>
            </div>
          </div>
          {/* fim wrapper w-fit */}
        </div>

        {/* ── Coluna direita: info + CTAs ── */}
        <div className="flex w-full shrink-0 flex-col gap-5 lg:w-[280px]">
          {/* Título */}
          <div>
            <h1
              className="font-display text-[28px] font-semibold leading-tight tracking-tight"
              style={{ color: 'rgba(255,255,255,0.92)' }}
            >
              {maze.name}
            </h1>
          </div>

          {/* Stats */}
          <div className="flex flex-col gap-2">
            <TerminalStat
              key_="jogadas"
              value={String(maze.executions)}
              color="hsl(var(--cat-loops))"
            />
          </div>

          {/* Level pips */}
          <div
            className="rounded-lg p-3.5"
            style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
          >
            <p
              className="mb-2.5 font-mono text-[9px] uppercase tracking-[0.14em]"
              style={{ color: 'rgba(255,255,255,0.2)' }}
            >
              níveis incluídos
            </p>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: pipCount }).map((_, i) => (
                <div
                  key={i}
                  className="grid h-5 w-5 place-items-center rounded"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.09)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono,monospace)',
                      fontSize: 7,
                      fontWeight: 700,
                      color: 'hsl(var(--cat-events))',
                    }}
                  >
                    {i + 1}
                  </span>
                </div>
              ))}
              {extraLevels > 0 && (
                <span
                  className="ml-1 self-center font-mono text-[10px]"
                  style={{ color: 'rgba(255,255,255,0.25)' }}
                >
                  +{extraLevels}
                </span>
              )}
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={handlePlay}
              className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl font-semibold text-white transition hover:-translate-y-0.5 active:translate-y-0"
              style={{
                background: 'hsl(var(--cat-loops))',
                boxShadow:
                  '0 2px 0 rgba(0,0,0,0.35), inset 0 -2px 0 rgba(0,0,0,0.22)',
                fontSize: 14,
              }}
            >
              <Icon name="play" className="h-4 w-4" />
              Jogar agora
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium transition"
              style={{
                border: `1px solid ${BORDER}`,
                color: 'rgba(255,255,255,0.4)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
                e.currentTarget.style.color = 'rgba(255,255,255,0.7)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.color = 'rgba(255,255,255,0.4)'
              }}
            >
              <Icon name="copy" className="h-3.5 w-3.5" />
              Copiar link
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

function TerminalStat({
  key_,
  value,
  color,
}: {
  key_: string
  value: string
  color: string
}) {
  return (
    <div
      className="flex items-center justify-between rounded-lg px-4 py-2.5"
      style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
    >
      <span
        className="font-mono text-[11px] uppercase tracking-[0.1em]"
        style={{ color: 'rgba(255,255,255,0.28)' }}
      >
        <span style={{ color: 'rgba(255,255,255,0.15)' }}>//</span> {key_}
      </span>
      <span
        className="font-display text-[22px] font-semibold leading-none"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  )
}
